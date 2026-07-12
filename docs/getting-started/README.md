# Getting Started

## Prerequisites

- **Node.js** 26+ (uses `--experimental-strip-types` and ESM)
- **PostgreSQL** (local or remote)
- **npm** 10+

## Installation

```bash
git clone <repo-url>
cd Ts.ExpressJS
npm install
```

## Environment Setup

```bash
cp .env.example .env
```

Edit `.env` with your database credentials:

```
PORT=5000
DATABASE_URL="postgresql://user:password@localhost:5432/mydb"
```

## Database Setup

```bash
# Create initial migration
npx prisma migrate dev --name init

# Generate Prisma client
npx prisma generate
```

## Run

```bash
# Development (tsc --watch + node --watch)
npm run dev

# Production
npm run build
npm start
```

## Verify

```bash
# Root endpoint
curl http://localhost:3000/
# → {"data":{"message":"Ts.ExpressJS API is running"},"message":"success","timestamp":"...","path":"/"}

# Recursive module routes
curl http://localhost:3000/profile
curl http://localhost:3000/profile/edit
curl http://localhost:3000/profile/edit/advanced
curl http://localhost:3000/profile/edit/advanced/sections
curl http://localhost:3000/profile/settings
```

## Project Structure

```
src/
├── main.ts                    # Entry point
└── app/
    ├── app.module.ts          # Root module
    ├── app.controller.ts      # Root controller
    ├── app.service.ts         # Root service
    ├── core/                  # Framework kernel
    ├── config/                # Config & database
    ├── shared/                # Utilities & decorators
    └── modules/               # Feature modules
```

See [Project Structure](../reference/project-structure.md) for the full annotated tree.

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development with hot-reload |
| `npm run build` | Compile TypeScript |
| `npm start` | Run production build |
| `npm run typecheck` | Type-check without emitting |
| `npm run module:create -- <name>` | Scaffold a new module |
| `npm run page:create -- <module> <page>` | Add nested page |
| `npx prisma generate` | Regenerate Prisma client |
| `npx prisma migrate dev` | Run migrations |
