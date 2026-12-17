# Nakshly

Homes for sale and rent across India, on a map, with price history and a comparable-sales estimate on every listing.

Live demo: [nakshly.vercel.app](https://nakshly.vercel.app)

![Map search for homes in Mumbai, with price pins and a list of demo listings](docs/search.png)

Anything marked **Demo** — listings, agents, projects, price charts — is generated sample data. It is not a real home or a registered sale.

## Quickstart

```bash
npm install
npm run dev
```

Open http://localhost:3000. The first request creates an embedded Postgres database in `./.data` and loads the demo set.

| Email | Password | |
| --- | --- | --- |
| demo@nakshly.dev | nakshly-demo | Buyer |
| agent@nakshly.dev | nakshly-demo | Agent |
| admin@nakshly.dev | nakshly-admin | Admin at `/admin` |

Set `SEED_ADMIN_PASSWORD` and `SEED_DEMO_PASSWORD` before seeding any public database. See `.env.example`.

## How it works

`/buy`, `/rent` and `/sold` are a split list and a Leaflet map. Dragging the map narrows the search. When a view is crowded, nearby homes collapse into a count; zoom in for prices.

The Nakshly Estimate (`src/lib/estimate.ts`) adjusts nearby transactions for size, floor, age, furnishing, facing and parking, then returns a weighted median and a range. Stamp duty, EMI and affordability are in `src/lib/finance.ts`.

Locally the database is PGlite. Production is Postgres (`DATABASE_URL`) on Vercel. Photos go to Vercel Blob when `BLOB_READ_WRITE_TOKEN` is set, otherwise to disk.

```bash
npm test
npm run lint && npm run typecheck && npm run build
```

GitHub Actions runs those checks on pull requests.

## Limits

- The public site and a fresh local database contain demo data only.
- Map tiles default to the public OpenStreetMap server, which is not for production traffic. Set `NEXT_PUBLIC_MAP_TILE_URL`.
- Estimates, stamp duty and yields are indicative, not appraisals or legal advice.
- No phone OTP, ownership checks, or email alerts yet.
