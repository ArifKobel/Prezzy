# Development

## Setup

```bash
pnpm install
pnpm run db:up      # starts Postgres via docker compose
pnpm run db:push    # creates the tables
pnpm run dev        # web on :3000, api on :3001
```

Environment files: `apps/api/.env` (database url, jwt secret, port, web origin) and `apps/web/.env` (`VITE_API_URL`). Both ship with working defaults for local development, see the `.env.example` files.

## Testing

- `pnpm run test` - unit tests (editor core), API integration tests against a real Postgres, and browser tests via Playwright
- `pnpm -F web test` / `pnpm -F api test` - just one side; the API tests need the Postgres container running
- `pnpm run lint` - Biome
- `pnpm run check-types` - type checking across the workspace

## Scripts

- `pnpm run dev` - run web and api in dev mode
- `pnpm run dev:web` / `pnpm run dev:api` - only one of them
- `pnpm run db:up` / `pnpm run db:down` - start or stop the Postgres container
- `pnpm run db:push` - sync the Drizzle schema to the database
- `pnpm run build` - build all packages
