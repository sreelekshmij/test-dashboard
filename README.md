# Operations Dashboard

Initial MERN project setup for an operations usage dashboard.

## Structure

- `api/` — Express API
- `frontend/` — React and Vite application

## Run locally

Use Node.js 22.12 or newer.

In one terminal:

```bash
cd api
npm ci
cp .env.example .env
npm run dev
```

In another terminal:

```bash
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173. The Vite development server proxies `/api` to the API on port 5000. If you change the API port, update the proxy in `frontend/vite.config.js` as well.

The health endpoint is available at http://localhost:5000/api/health. The dashboard currently displays the API connection status. MongoDB and usage data integration are pending.
