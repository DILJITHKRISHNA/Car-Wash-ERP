# Car Wash ERP — API

NestJS backend for the Car Wash ERP, built against the tech stack and
architecture in `CarWash-ERP-Complete-Build-Blueprint.docx` (§2–§3).

**Status:** Phase 0 (repo scaffold, Docker, Auth + RBAC + Branch setup).
Everything else in the module list (`customers`, `vehicles`, `jobs`,
`billing`, …) lands in later phases per the blueprint's build order (§15).

## Stack

NestJS · Prisma + PostgreSQL · JWT (access + refresh) · Redis (BullMQ,
wired but unused until Phase 2+) · class-validator · Docker.

## Local setup

1. Start Postgres (and Redis) from the repo root:

   ```bash
   docker compose up -d postgres redis
   ```

   Postgres is exposed on host port **5433** (not 5432) and Redis on
   **6380** (not 6379) to avoid clashing with any locally-installed
   instances. Adjust `docker-compose.yml` / `.env` if those ports are
   free on your machine and you'd rather use the defaults.

2. Install dependencies and copy the env file:

   ```bash
   cd backend
   npm install
   cp .env.example .env   # already present with dev defaults in this repo
   ```

3. Run migrations and seed the first branch + login:

   ```bash
   npm run prisma:migrate
   npm run prisma:seed
   ```

   Seeds one branch ("Main Branch") and one `OWNER` user. Default login:
   phone `9999999999`, password `ChangeMe123!` (override via
   `SEED_OWNER_PHONE` / `SEED_OWNER_PASSWORD` before seeding).

4. Start the API:

   ```bash
   npm run start:dev
   ```

   Runs on `http://localhost:4000/api/v1`. Health check: `GET /health`.

## Auth

- `POST /auth/login` — `{ phone, password }` → `{ user, accessToken }`,
  sets an httpOnly `refresh_token` cookie scoped to `/api/v1/auth`.
- `POST /auth/refresh` — reads the refresh cookie, rotates it, returns a
  new access token.
- `POST /auth/logout` — revokes the stored refresh token, clears the
  cookie. Requires a valid access token.
- `GET /auth/me` — returns the current user from the access token.

Every route requires a valid access token by default; opt out with the
`@Public()` decorator. Restrict a route to specific roles with
`@Roles(Role.OWNER, ...)` — `OWNER` always passes. Every login, refresh,
logout, and branch mutation writes an `AuditLog` row.

## Scripts

| Script | What it does |
|---|---|
| `npm run start:dev` | Dev server with watch mode |
| `npm run build` | Compile to `dist/` |
| `npm run prisma:migrate` | `prisma migrate dev` |
| `npm run prisma:seed` | Run `prisma/seed.ts` |
| `npm run prisma:studio` | Open Prisma Studio |
| `npm test` | Unit tests |

## Docker

```bash
docker compose up -d --build
```

Builds and runs `postgres`, `redis`, and `api` together. Run migrations
against the containerized database before or after first boot:

```bash
DATABASE_URL="postgresql://carwash:carwash_password@localhost:5433/car_wash_erp?schema=public" \
  npx prisma migrate deploy
```

(Blueprint §13 treats migrations as a release step run before the new API
container starts — wire this into CI/CD rather than the container's
entrypoint once that pipeline exists.)
