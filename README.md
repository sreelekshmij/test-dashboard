# Operations Dashboard

A MERN dashboard for reviewing 30 days of usage across eight services.

## Run locally

Use Node.js 22.12 or newer and a MongoDB database. From the project root, install dependencies and create the API environment file.

```bash
npm ci --prefix api
npm ci --prefix frontend
cp api/.env.example api/.env
```

Set `MONGODB_URI` in `api/.env`. Keep credentials in this ignored file.

Import the supplied data into your development database once.

```bash
npm run seed --prefix api
```

This command upserts records into `service_usage` by service, date and region. Re-running it updates matching records and leaves other records untouched.

Start both servers with one command.

```bash
npm run dev
```

Open http://localhost:5173. The API listens on port 5000. Stop existing instances using these ports first. For separate terminals, run `npm run dev --prefix api` and `npm run dev --prefix frontend`.

For alternate ports, set `PORT` for the API and `FRONTEND_PORT` and `API_PROXY_TARGET` for Vite. Update `CLIENT_URL` in the API environment when changing the frontend origin.

## Dashboard and API

The overview shows requests, error rate, reported cost, daily traffic and a service comparison. Filter by service, search service names, or apply an inclusive UTC date range. The service table is sortable. Error-rate colors use bands below 1%, 1% to below 2%, and 2% or higher.

- `GET /api/health` checks database readiness.
- `GET /api/services` lists service IDs and names.
- `GET /api/usage` returns summary, daily totals, per-service metrics and an optional insight.

Usage accepts `service`, `from`, `to` and `search`. For example

```bash
curl 'http://localhost:5000/api/usage?service=payments-api&from=2026-10-01&to=2026-10-30'
```

Error rate is total errors divided by requests, expressed as a percentage. Weighted p95 is the request-weighted mean of reported daily regional p95 values. A global p95 cannot be recovered from these aggregates. Missing p95 values are excluded from that calculation. Reported cost excludes missing or invalid amounts. The insight compares error rates across the latest two complete seven-day windows and flags increases of at least 0.5 percentage points.

## Data handling

The original assignment file is in `api/src/data/service-usage.json`. It contains 241 rows. Normalization trims and lowercases service IDs, validates dates and counts, and keeps the first valid row per service/date/region.

- Two duplicate keys were found. One has conflicting values on October 19 for Payments. The first row is retained pending confirmation from the data owner.
- Two missing p95 values remain null.
- One negative cost is treated as unknown and excluded from cost totals.
- Web Gateway has no record for October 19. No zero-volume record is fabricated.

The import produces 239 records and reports quality counts. The previous synthetic `usages` collection is unused by this version and is left untouched.

## How it works

The API reads normalized daily regional records from MongoDB and computes the report. The React page uses Axios to request it through the Vite proxy in development. React Router, Yup and React Hot Toast handle routing, date validation and notifications.

The API is organized into configuration, models, services, controllers, routes, validations and error middleware under `api/src`. The frontend uses routes, pages, components, hooks, services, utilities and validations under `frontend/src`.

## Checks

```bash
npm test
npm run build
```

Tests cover normalization, duplicate conflicts, missing metrics, reporting and validation. The production server serves the built frontend and API together with `npm start` after building.

## One thing I would change

I would confirm the conflicting Payments record with the data owner and record the resolution in an import audit trail. The current first-row policy is deterministic, but the file does not establish which conflicting value is correct.

## Deploy on Render

`render.yaml` defines one free Node web service. Create a Blueprint from this repository on `main` and supply `MONGODB_URI` as a secret. Import the data into that database before opening the dashboard. In Atlas Network Access, allow the service’s outbound IP ranges shown in Render’s Connect menu. See [Render’s Atlas guide](https://render.com/docs/connect-to-mongodb-atlas).

The free instance is intended for a demo and can sleep when idle. The dashboard and read endpoints are public. Use a dedicated, least-privilege database user and only non-sensitive demo data.
