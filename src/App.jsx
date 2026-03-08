import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_RECOMMENDATIONS,
  formatEventLogLine,
  normalizeProductToSlug,
  processUserAction,
} from "./lib/streamEngine";
import { computeEventRate, computeTrendingProducts } from "./lib/metrics";

const PRODUCT_VIEW_ACTIONS = [
  { label: "View Running Shoes", product: "running_shoes" },
  { label: "View Laptop", product: "gaming_laptop" },
  { label: "View Headphones", product: "headphones" },
];

const CART_OPTIONS = [
  "Gaming Laptop",
  "Running Shoes",
  "Headphones",
  "Laptop Accessories",
];

function App() {
  const [activeUserId, setActiveUserId] = useState(102);
  const [eventLog, setEventLog] = useState([]);
  const [userProfiles, setUserProfiles] = useState({});
  const [recommendationsByUser, setRecommendationsByUser] = useState({
    102: DEFAULT_RECOMMENDATIONS,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [cartSelectionLabel, setCartSelectionLabel] = useState(CART_OPTIONS[0]);
  const [clockTick, setClockTick] = useState(Date.now());

  const logRef = useRef(null);
  const userProfilesRef = useRef(userProfiles);
  const recommendationsRef = useRef(recommendationsByUser);

  useEffect(() => {
    userProfilesRef.current = userProfiles;
  }, [userProfiles]);

  useEffect(() => {
    recommendationsRef.current = recommendationsByUser;
  }, [recommendationsByUser]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClockTick(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [eventLog]);

  const currentProfile = userProfiles[activeUserId] || {
    recent_product_views: [],
    recent_searches: [],
    cart_items: [],
    interest_category: "unknown",
  };

  const currentRecommendations =
    recommendationsByUser[activeUserId] || DEFAULT_RECOMMENDATIONS;

  const metrics = useMemo(() => {
    return {
      eventRate: computeEventRate(eventLog, new Date(clockTick).toISOString()),
      trending: computeTrendingProducts(eventLog, new Date(clockTick).toISOString()),
    };
  }, [eventLog, clockTick]);

  function applyAction(eventType, fields) {
    const baseProfiles = userProfilesRef.current;
    const baseRecommendations = recommendationsRef.current;

    const result = processUserAction({
      eventType,
      userId: activeUserId,
      fields,
      userProfiles: baseProfiles,
      recommendationsByUser: baseRecommendations,
    });

    userProfilesRef.current = result.userProfiles;
    recommendationsRef.current = result.recommendationsByUser;
    setUserProfiles(result.userProfiles);
    setRecommendationsByUser(result.recommendationsByUser);
    setEventLog((prev) => [...prev, ...result.generatedEvents]);
  }

  function applyActionSequence(sequence) {
    let profilesSnapshot = userProfilesRef.current;
    let recommendationsSnapshot = recommendationsRef.current;
    const combinedEvents = [];

    for (const step of sequence) {
      const result = processUserAction({
        eventType: step.eventType,
        userId: activeUserId,
        fields: step.fields,
        userProfiles: profilesSnapshot,
        recommendationsByUser: recommendationsSnapshot,
      });

      profilesSnapshot = result.userProfiles;
      recommendationsSnapshot = result.recommendationsByUser;
      combinedEvents.push(...result.generatedEvents);
    }

    userProfilesRef.current = profilesSnapshot;
    recommendationsRef.current = recommendationsSnapshot;
    setUserProfiles(profilesSnapshot);
    setRecommendationsByUser(recommendationsSnapshot);
    setEventLog((prev) => [...prev, ...combinedEvents]);
  }

  function handleSearch() {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      return;
    }
    applyAction("search_query", { query: trimmed });
  }

  function handleAddToCart() {
    applyAction("add_to_cart", {
      product: normalizeProductToSlug(cartSelectionLabel),
    });
  }

  function handleCheckout() {
    if (!currentProfile.cart_items.length) {
      return;
    }

    const purchaseSequence = currentProfile.cart_items.map((product) => ({
      eventType: "purchase",
      fields: { product },
    }));
    applyActionSequence(purchaseSequence);
  }

  function clearCurrentUser() {
    setUserProfiles((prev) => {
      const next = { ...prev };
      next[activeUserId] = {
        recent_product_views: [],
        recent_searches: [],
        cart_items: [],
        interest_category: "unknown",
      };
      return next;
    });

    setRecommendationsByUser((prev) => ({
      ...prev,
      [activeUserId]: DEFAULT_RECOMMENDATIONS,
    }));
  }

  function clearAll() {
    setEventLog([]);
    setUserProfiles({});
    setRecommendationsByUser({ [activeUserId]: DEFAULT_RECOMMENDATIONS });
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>Stream Processing Demo — Real-Time Ecommerce Event Pipeline</h1>
        <p>User Action → Event Generated → Feature Update → Recommendation Update</p>
      </header>

      <section className="control-bar">
        <label>
          User ID
          <input
            type="number"
            min={1}
            max={9999}
            value={activeUserId}
            onChange={(event) =>
              setActiveUserId(Math.max(1, Number(event.target.value || 1)))
            }
          />
        </label>
        <button onClick={clearCurrentUser}>Clear current user state</button>
        <button className="danger" onClick={clearAll}>
          Clear all users + event log
        </button>
      </section>

      <main className="two-panel-layout">
        <section className="panel left-panel">
          <h2>Ecommerce Demo Interface</h2>

          <div className="card-block">
            <h3>Products</h3>
            <div className="button-grid">
              {PRODUCT_VIEW_ACTIONS.map((item) => (
                <button
                  key={item.product}
                  onClick={() => applyAction("product_view", { product: item.product })}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="card-block">
            <h3>Search</h3>
            <div className="row">
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="gaming laptop"
              />
              <button onClick={handleSearch}>Search</button>
            </div>
          </div>

          <div className="card-block">
            <h3>Cart</h3>
            <div className="row">
              <select
                value={cartSelectionLabel}
                onChange={(event) => setCartSelectionLabel(event.target.value)}
              >
                {CART_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <button onClick={handleAddToCart}>Add to Cart</button>
              <button onClick={handleCheckout}>Checkout</button>
            </div>
            <p className="muted">
              Current cart: {currentProfile.cart_items.length ? currentProfile.cart_items.join(", ") : "(empty)"}
            </p>
          </div>

          <div className="card-block">
            <h3>Recommended Products</h3>
            <ul className="recommendation-list">
              {currentRecommendations.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="metrics-grid">
            <div className="metric-card">
              <h4>Events Processed</h4>
              <p>Last 10 seconds: {metrics.eventRate.last10s}</p>
              <p>Total events: {metrics.eventRate.total}</p>
            </div>

            <div className="metric-card">
              <h4>Trending Products (Last 15 seconds)</h4>
              {metrics.trending.length ? (
                <ol>
                  {metrics.trending.map((item) => (
                    <li key={item.product}>
                      {item.product} ({item.count})
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="muted">No product events in the active window.</p>
              )}
            </div>
          </div>
        </section>

        <section className="panel right-panel">
          <h2>Streaming Event Log</h2>
          <div className="log-window" ref={logRef}>
            {eventLog.length === 0 ? (
              <p className="muted">No events yet.</p>
            ) : (
              eventLog.map((event, idx) => (
                <p key={`${event.processing_time}-${idx}`}>{formatEventLogLine(event)}</p>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
