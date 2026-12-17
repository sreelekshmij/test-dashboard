# Operations Dashboard

A MERN dashboard for reviewing daily usage across eight services.

## Structure

- `api/src/config` — environment, database connection and service catalog
- `api/src/models` — MongoDB schemas
- `api/src/services` — normalization and reporting
- `api/src/controllers`, `routes`, `validations` — HTTP endpoints and input checks
- `api/src/middleware` — centralized error responses
- `api/src/data` — synthetic sample data and seed command
- `frontend/` — React and Vite dashboard

## Run locally

Use Node.js 22.12 or newer and a local MongoDB instance or a hosted MongoDB database.

Install dependencies from the project root:

```bash
npm ci --prefix api
npm ci --prefix frontend
cp api/.env.example api/.env
```

Set `MONGODB_URI` in `api/.env` to your database connection string. Keep credentials in the ignored `.env` file.

For an empty development database, optionally add the synthetic sample data:

```bash
npm run seed --prefix api
```

Start both servers with one command:

```bash
npm run dev
```

Open http://localhost:5173. The API listens on port 5000. Stop any existing instances using these ports before starting both servers. For separate terminals, run `npm run dev --prefix api` and `npm run dev --prefix frontend`.

For alternate ports, set `PORT` for the API and `FRONTEND_PORT` and `API_PROXY_TARGET` for Vite. Update `CLIENT_URL` in the API environment when changing the frontend origin.

## Dashboard

The overview shows total requests, error rate, weighted average latency, daily traffic, and a service comparison. Filter by service, search service names, or apply a UTC date range. The reliability insight highlights an error-rate increase across two complete seven-day windows. Service table columns can be sorted. Error-rate colors use bands below 1%, 1% to below 2%, and 2% or higher.

The frontend uses React Router, Axios, Yup and React Hot Toast. Its source is organized into routes, pages, components, services, hooks, utilities and validations.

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

## How it works

The API reads daily service records from MongoDB and returns a summary, daily totals, per-service metrics and an optional reliability insight. The React page requests this report through the Vite API proxy and updates it when filters change.

The seed normalizes source rows before insertion. It rejects invalid counts and dates, keeps the last valid duplicate, and leaves missing days absent. Latency is weighted by request count so low-volume days do not receive the same weight as high-volume days.

## Checks

Run these commands from the project root.

```bash
npm test
npm run build
```

The tests cover normalization, query validation, weighted metrics, the sample insight, date-range validation and display formatting. The dashboard was also checked in a browser against Atlas, including service filtering, date validation and reset.

## One thing I would change

I would add an importer for the actual usage dataset once its format is available. It would reuse the existing normalization rules and report rejected or duplicate rows, so an operations lead could verify data quality before reviewing the dashboard.

## Deploy on Render

The included `render.yaml` defines one free Node web service. Express serves the built React app and the API from the same origin.

1. In Render, create a Blueprint from this repository on `main`.
2. Supply `MONGODB_URI` as a secret when prompted. Use a database containing the sample records or seed a development database locally first.
3. In Atlas Network Access, allow the service’s outbound IP ranges shown in Render’s Connect menu. See [Render’s Atlas guide](https://render.com/docs/connect-to-mongodb-atlas).
4. After deployment, open the Render URL and check `/api/health`.

The free instance is intended for a demo and can sleep when idle. The dashboard and read endpoints are public. Use a dedicated, least-privilege database user and only non-sensitive demo data.
