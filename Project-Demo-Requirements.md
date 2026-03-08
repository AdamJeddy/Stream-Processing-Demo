# Project Demo Requirements

## Runtime Requirements

- Node.js 18 or newer
- npm 9 or newer

## Functional Requirements

- Render a React single-page app using Vite.
- Allow selecting an active `user_id`.
- Generate stream events for:
  - `product_view`
  - `search_query`
  - `add_to_cart`
  - `purchase`
- For each user action, emit follow-up events:
  - `feature_update`
  - `recommendation_update`
- Maintain in-memory user profile fields:
  - `recent_product_views`
  - `recent_searches`
  - `cart_items`
  - `interest_category`
- Compute and display recommendations per active user.
- Show a live event log with processing timestamps.
- Show live metrics:
  - events processed in last 10 seconds and total
  - top trending products in last 15 seconds

## Quality Requirements

- `npm run build` must succeed with no errors.
- Repository must ignore generated/local-only files (`node_modules`, `dist`, `.venv`, `__pycache__`, logs, `.env`).
- README must contain setup and run instructions.
