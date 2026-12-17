# Operations Dashboard

A MERN dashboard for reviewing daily usage across eight services.

## Structure

- `api/src/config` — environment, database connection and service catalog
- `api/src/models` — MongoDB schemas
- `api/src/services` — normalization and reporting
- `api/src/controllers`, `routes`, `validations` — HTTP endpoints and input checks
- `api/src/middleware` — centralized error responses
- `api/src/data` — synthetic sample data and seed command
- `frontend/` — React and Vite starter

## Run locally

Use Node.js 22.12 or newer and a local MongoDB instance or a hosted MongoDB database.

In the API terminal:

```bash
cd api
npm ci
cp .env.example .env
```

Set `MONGODB_URI` in `api/.env` to your database connection string. The example uses a local MongoDB instance on port 27017. Keep credentials in the ignored `.env` file.

Seed a development database, then start the API:

```bash
npm run seed
npm run dev
```

In a second terminal:

```bash
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173. The Vite server proxies `/api` to port 5000. The frontend currently displays the API connection status.

## API

| Endpoint | Description |
| --- | --- |
| `GET /api/health` | API and database readiness |
| `GET /api/services` | Service IDs and names |
| `GET /api/usage` | Summary, daily totals, per-service metrics and an optional insight |

Usage accepts `service` (a service ID), `from` and `to` (inclusive UTC dates in YYYY-MM-DD format), and `search` (service name or ID). Example

```bash
curl 'http://localhost:5000/api/usage?service=payments&from=2026-12-01&to=2026-12-16'
```

Error rate is a percentage. Average latency is weighted by request count. Rates and latency are null when there are no requests. An insight identifies the largest error-rate increase of at least 0.5 percentage points across the latest two complete seven-day windows. Missing days prevent a comparison for that service.

## Sample data and handling

No source dataset was supplied. `npm run seed` generates synthetic records for the last 30 completed UTC days and inserts missing service/day records into the configured database. Existing records are preserved. Use a development database for the sample. Running the seed on later dates adds new days.

The sample includes inconsistent service casing and whitespace, numeric strings, a duplicate, invalid dates, a negative count and one missing day. Normalization maps service names to IDs, converts numeric strings, rejects invalid records and keeps the last valid duplicate. Missing days remain absent. Seed output reports rejected and duplicate counts.

## Checks

```bash
cd api
npm test
```

The tests cover normalization, validation, weighted metrics and the sample insight.
