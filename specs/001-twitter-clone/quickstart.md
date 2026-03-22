# Quickstart: Twitter Clone

**Branch**: `001-twitter-clone` | **Date**: 2026-03-22

## Prerequisites

- Node.js 18+
- PostgreSQL 14+ (or Docker)
- npm or pnpm

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Set up environment
cp .env.example .env
# Edit .env with your database URL and NextAuth secret

# 3. Start PostgreSQL (if using Docker)
docker run --name twitter-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=twitter_clone -p 5432:5432 -d postgres:16

# 4. Run database migrations
npx prisma migrate dev

# 5. Seed sample data (optional)
npx prisma db seed

# 6. Start development server
npm run dev
```

App runs at `http://localhost:3000`.

## Environment Variables

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/twitter_clone"
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
```

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (auth)/             # Login/register pages
│   ├── (main)/             # Authenticated layout
│   │   ├── home/           # Home timeline
│   │   ├── [username]/     # User profile
│   │   └── search/         # User search
│   └── api/                # API routes
│       ├── auth/           # NextAuth + registration
│       ├── tweets/         # Tweet CRUD, timeline
│       ├── users/          # Profile, follow/unfollow
│       └── search/         # User search
├── components/             # Reusable UI components
│   ├── Tweet.tsx           # Tweet card
│   ├── TweetComposer.tsx   # New tweet form
│   ├── Timeline.tsx        # Infinite scroll feed
│   ├── UserCard.tsx        # User profile card
│   └── Layout.tsx          # App shell / navigation
├── lib/                    # Shared utilities
│   ├── prisma.ts           # Prisma client singleton
│   ├── auth.ts             # NextAuth config
│   └── validators.ts       # Input validation
└── types/                  # TypeScript type definitions

prisma/
├── schema.prisma           # Database schema
├── migrations/             # Migration history
└── seed.ts                 # Sample data seeder

tests/
├── unit/                   # Unit tests (vitest)
├── integration/            # API route tests
└── e2e/                    # Playwright end-to-end tests
```

## Key Commands

```bash
npm run dev          # Start dev server
npm run build        # Production build
npm run test         # Run unit + integration tests
npm run test:e2e     # Run Playwright e2e tests
npx prisma studio    # Visual database browser
npx prisma migrate dev --name <name>  # Create migration
```
