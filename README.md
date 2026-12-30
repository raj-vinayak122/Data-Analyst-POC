# Conversational Data Analyst

A chat application that answers banking questions from a local SQLite database. A keyword parser chooses an allow-listed intent. The server runs the fixed SQL for that intent and returns text plus a table, KPI, bar chart, or line chart.

## Architecture

The repository is an npm workspace with two packages.

- `client` is a Vite + React + TypeScript chat interface. It proxies `/api` to the API.
- `server` is an Express + TypeScript API. `POST /api/chat` validates the question, maps it to an intent, and executes one fixed SQL statement with `node:sqlite`.
- The database file is created at `server/data/banking.sqlite` and is not committed.

```text
question -> Zod -> keyword intent -> allow-listed SQL -> SQLite -> text / KPI / table / chart
```

The user question is never concatenated into SQL. An unknown question returns HTTP 422 and does not touch the database. Unexpected failures return a generic HTTP 500.

## Assumptions

- The banking data is synthetic and amounts are New Zealand dollars.
- Customer segments are `RETAIL`, `SME`, and `CORPORATE`.
- Application statuses are `APPROVED`, `REJECTED`, and `PENDING`.
- The parser understands a fixed set of phrasings. The suggestion buttons use those phrasings.
- Node.js 22.5 or newer is required because the API uses the built-in `node:sqlite` module.

## How to run

```bash
cp .env.example .env
npm install
npm run seed
npm run dev
```

Open http://localhost:5173. The API listens on port 3001.

Other commands:

```bash
npm run typecheck
npm test
npm run build
```

## Supported questions

- Show monthly onboarding applications by customer segment.
- Which branches have the highest rejection rate?
- Compare retail and SME onboarding volumes.
- Show the top five customers by transaction value.
- Show application volume by branch.
- How many onboarding applications are there in total?
- What is the total transaction value?
- What is the average transaction value?
- Which month had the highest transaction value?
- Show the monthly transaction count.

## Data model

- `branches` — branch name and city.
- `customers` — customer name, segment, and home branch.
- `onboarding_applications` — status and submitted date, linked to a customer and branch.
- `transactions` — amount and transaction date, linked to a customer and branch.

`npm run seed` creates the tables and inserts rows only when `customers` is empty. The schema lives in `server/src/schema.ts` and the rows live in `server/src/seed.ts`.

## Completed functionality

- Chat transcript, ten suggestion questions, a 500-character composer, and a loading state.
- Intent routing, query execution, and structured JSON responses.
- Text answers, an expandable data table, KPI cards, and Recharts bar and line charts.
- Copy answer, copy CSV data, and copy a visualisation summary.
- Invalid questions return 400. Unsupported questions return 422. Technical errors return a generic 500.
- Automated tests cover the example questions, one rejected question, and a top-customers query against a temporary SQLite file.

## Known limitations

- Paraphrases outside the keyword rules return 422.
- The chart copy action copies a text summary of the chart, not an image.
- There is no login, tenancy, or row-level access control.
- SQLite is a single local file and is unsuitable for concurrent writers.
- Filters such as a user-supplied date range are not accepted.

## How this would be productionised

- Keep the allow-list. Replace the keyword parser with a model that may return only an intent name from that list. Reject every other model response before any SQL runs.
- Move to PostgreSQL, with migrations instead of `CREATE TABLE IF NOT EXISTS`, and with a connection pool.
- Add authentication, authorisation, request logging, rate limits, and timeouts.
- If questions gain parameters, bind those values. Do not interpolate them into SQL text.
- Publish the API and the static client separately, and restrict CORS to the deployed origin.

## AI tools and decisions

This repository was implemented in Cursor with Grok. The architectural choices recorded for the exercise are SQLite for a self-contained relational database, one fixed SQL statement per intent, and a mocked keyword parser instead of executing SQL written by a model.
