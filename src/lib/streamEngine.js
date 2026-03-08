export const PRODUCT_CATALOG = {
  running_shoes: { name: "Running Shoes", category: "footwear" },
  gaming_laptop: { name: "Gaming Laptop", category: "electronics" },
  headphones: { name: "Headphones", category: "electronics" },
  laptop_accessories: { name: "Laptop Accessories", category: "electronics" },
};

export const DEFAULT_RECOMMENDATIONS = [
  "gaming_laptop_pro",
  "wireless_headphones",
  "running_shoes_pro",
];

export function createEmptyProfile() {
  return {
    recent_product_views: [],
    recent_searches: [],
    cart_items: [],
    interest_category: "unknown",
  };
}

export function nowIsoMs() {
  return new Date().toISOString();
}

export function formatClockTime(isoMs) {
  const date = new Date(isoMs);
  return date.toLocaleTimeString("en-GB", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function createEvent(event_type, user_id, fields = {}) {
  return {
    event_type,
    user_id,
    fields,
    event_time: nowIsoMs(),
    processing_time: nowIsoMs(),
  };
}

export function formatEventLogLine(event) {
  const base = `${formatClockTime(event.processing_time)} EVENT: ${event.event_type} user_id: ${event.user_id}`;
  const entries = Object.entries(event.fields || {});
  if (!entries.length) {
    return base;
  }

  const suffix = entries.map(([key, value]) => `${key}: ${String(value)}`).join(" ");
  return `${base} ${suffix}`;
}

export function normalizeProductToSlug(rawText) {
  return rawText.trim().toLowerCase().replaceAll(" ", "_");
}

function inferFromSearchTerm(searchTerm) {
  const query = searchTerm.toLowerCase();
  if (query.includes("shoe") || query.includes("footwear")) {
    return "footwear";
  }
  if (query.includes("laptop") || query.includes("headphone") || query.includes("electronic")) {
    return "electronics";
  }
  return "unknown";
}

export function inferInterestCategory(profile) {
  if (profile.recent_product_views.length) {
    const mostRecent = profile.recent_product_views[profile.recent_product_views.length - 1];
    if (PRODUCT_CATALOG[mostRecent]) {
      return PRODUCT_CATALOG[mostRecent].category;
    }
  }

  if (profile.recent_searches.length) {
    return inferFromSearchTerm(profile.recent_searches[profile.recent_searches.length - 1]);
  }

  if (profile.cart_items.length) {
    const latestCartItem = profile.cart_items[profile.cart_items.length - 1];
    if (PRODUCT_CATALOG[latestCartItem]) {
      return PRODUCT_CATALOG[latestCartItem].category;
    }
  }

  return "unknown";
}

export function computeRecommendations(profile) {
  const candidates = [];

  if (profile.interest_category === "electronics") {
    candidates.push("gaming_laptop_pro", "wireless_headphones");
  } else if (profile.interest_category === "footwear") {
    candidates.push("running_shoes_pro", "sports_socks");
  }

  const latestSearchWithLaptop = [...profile.recent_searches]
    .reverse()
    .find((query) => query.toLowerCase().includes("laptop"));

  if (latestSearchWithLaptop) {
    candidates.unshift("laptop_accessory_bundle");
  }

  candidates.push(...DEFAULT_RECOMMENDATIONS);

  const unique = [];
  const seen = new Set();
  for (const candidate of candidates) {
    if (!seen.has(candidate)) {
      unique.push(candidate);
      seen.add(candidate);
    }
  }

  return unique.slice(0, 3);
}

function updateProfileFromAction(profile, event_type, fields) {
  if (event_type === "product_view" && fields.product) {
    profile.recent_product_views = [...profile.recent_product_views, fields.product].slice(-8);
  }

  if (event_type === "search_query" && fields.query) {
    profile.recent_searches = [...profile.recent_searches, fields.query].slice(-8);
  }

  if (event_type === "add_to_cart" && fields.product) {
    profile.cart_items = [...profile.cart_items, fields.product];
  }

  if (event_type === "purchase" && fields.product) {
    const nextCart = [...profile.cart_items];
    const idx = nextCart.indexOf(fields.product);
    if (idx >= 0) {
      nextCart.splice(idx, 1);
    }
    profile.cart_items = nextCart;
  }

  profile.interest_category = inferInterestCategory(profile);
  return profile;
}

export function processUserAction({ eventType, userId, fields, userProfiles, recommendationsByUser }) {
  const nextProfiles = { ...userProfiles };
  const currentProfile = nextProfiles[userId] ? { ...nextProfiles[userId] } : createEmptyProfile();

  const generatedEvents = [];

  const userEvent = createEvent(eventType, userId, fields);
  generatedEvents.push(userEvent);

  const updatedProfile = updateProfileFromAction(currentProfile, eventType, fields);
  nextProfiles[userId] = updatedProfile;

  const featureEvent = createEvent("feature_update", userId, {
    interest_category: updatedProfile.interest_category,
  });
  generatedEvents.push(featureEvent);

  const nextRecommendationsByUser = { ...recommendationsByUser };
  const recomputed = computeRecommendations(updatedProfile);
  nextRecommendationsByUser[userId] = recomputed;

  const recommendationEvent = createEvent("recommendation_update", userId, {
    top_product: recomputed[0],
  });
  generatedEvents.push(recommendationEvent);

  return {
    generatedEvents,
    userProfiles: nextProfiles,
    recommendationsByUser: nextRecommendationsByUser,
  };
}
