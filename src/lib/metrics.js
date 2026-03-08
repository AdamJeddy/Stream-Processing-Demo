import { formatClockTime } from "./streamEngine";

export function computeEventRate(events, nowIso = new Date().toISOString()) {
  const now = new Date(nowIso).getTime();
  const tenSecAgo = now - 10_000;

  const last10s = events.filter((event) => {
    const processingTime = new Date(event.processing_time).getTime();
    return processingTime >= tenSecAgo;
  }).length;

  return {
    total: events.length,
    last10s,
  };
}

export function computeTrendingProducts(events, nowIso = new Date().toISOString()) {
  const now = new Date(nowIso).getTime();
  const thirtySecAgo = now - 30_000;

  const counts = new Map();

  for (const event of events) {
    if (!["product_view", "add_to_cart", "purchase"].includes(event.event_type)) {
      continue;
    }

    const processingTime = new Date(event.processing_time).getTime();
    if (processingTime < thirtySecAgo) {
      continue;
    }

    const product = event.fields?.product;
    if (!product) {
      continue;
    }

    counts.set(product, (counts.get(product) || 0) + 1);
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([product, count]) => ({ product, count }));
}

export function summarizeLateEvent(event, thresholdMs = 3000) {
  const eventTime = new Date(event.event_time).getTime();
  const processingTime = new Date(event.processing_time).getTime();
  const delayMs = processingTime - eventTime;

  if (delayMs <= thresholdMs) {
    return null;
  }

  return {
    message: "LATE EVENT DETECTED",
    event_time: formatClockTime(event.event_time),
    processing_time: formatClockTime(event.processing_time),
    delay_ms: delayMs,
  };
}
