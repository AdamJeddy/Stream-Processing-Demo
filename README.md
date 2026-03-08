# Stream Processing Demo (Web App)

A local React + Vite demo for demoing real-time stream processing.

## What this demonstrates

- User actions generate streaming events instantly
- Simulated stream processor updates in-memory features
- Recommendations recalculate in real time
- Two synchronized views:
  - Ecommerce Demo Interface (left)
  - Streaming Event Log (right)
- Windowed and rate metrics:
  - Trending products (last 30 seconds)
  - Events processed (last 10 seconds + total)

## Requirements

- Node.js 18+
- npm

## Run locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start development server:

   ```bash
   npm run dev
   ```

3. Open the URL shown by Vite (usually `http://localhost:5173`).

## Build check

```bash
npm run build
npm run preview
```

## Lecture walkthrough (suggested)

1. Choose a user ID in the top controls.
2. Click **View Laptop**.
3. In the event log, show:
   - `EVENT: product_view`
   - `EVENT: feature_update`
   - `EVENT: recommendation_update`
4. Show updated recommendations in the left panel.
5. Trigger **Search**, **Add to Cart**, and **Checkout** to show continuous stream updates.
6. Highlight live metrics as the event stream grows.
