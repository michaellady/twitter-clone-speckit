# Research: Twitter Clone

**Branch**: `001-twitter-clone` | **Date**: 2026-03-22

## Technology Stack

### Decision: Next.js Full-Stack Application
- **Rationale**: Next.js provides server-side rendering, API routes, and a React frontend in a single project. This simplifies deployment, eliminates CORS issues, and provides excellent developer experience for a social media app with SEO needs (public profiles).
- **Alternatives considered**:
  - Separate React SPA + Express API: More operational complexity, CORS management, two deployments
  - Ruby on Rails: Excellent for rapid prototyping but smaller ecosystem for real-time features
  - Django + HTMX: Good option but less interactive feel for a social feed

### Decision: PostgreSQL for Storage
- **Rationale**: Relational data model fits perfectly (users, tweets, follows, likes are all relationships). Excellent support for full-text search (user search feature). Mature, reliable, and free.
- **Alternatives considered**:
  - MongoDB: Flexible schema but follow/like relationships are inherently relational
  - SQLite: Simpler setup but limited concurrent write performance for a social app

### Decision: Prisma ORM
- **Rationale**: Type-safe database client for TypeScript, excellent migration tooling, auto-generated types from schema. Reduces boilerplate and prevents SQL injection.
- **Alternatives considered**:
  - Drizzle ORM: Lighter weight but less mature migration story
  - Raw SQL with pg: Maximum control but more error-prone, no type safety

### Decision: NextAuth.js for Authentication
- **Rationale**: Built specifically for Next.js, supports credential-based auth (email/password) out of the box, handles session management securely.
- **Alternatives considered**:
  - Custom JWT implementation: More control but security risks from hand-rolling auth
  - Clerk/Auth0: External dependency and cost for a clone project

### Decision: Tailwind CSS for Styling
- **Rationale**: Utility-first CSS enables rapid UI development, consistent design system, excellent responsive design support. No context switching between files.
- **Alternatives considered**:
  - CSS Modules: More traditional but slower iteration
  - styled-components: Runtime overhead, less performant with SSR

### Decision: TypeScript
- **Rationale**: Type safety across the full stack (frontend + API + database types from Prisma). Catches bugs at compile time. Industry standard for modern web development.

## Testing Strategy

### Decision: Vitest + Playwright
- **Rationale**: Vitest for unit/integration tests (fast, compatible with Vite/Next.js ecosystem). Playwright for end-to-end tests of critical user flows.
- **Alternatives considered**:
  - Jest: Slower, more configuration needed for ESM/TypeScript
  - Cypress: Good but Playwright has better multi-browser support and is faster

## Key Design Decisions

### Timeline Generation
- **Decision**: Query-time fan-out (pull model)
- **Rationale**: For the scale of this project (not millions of users), querying followed users' tweets at read time is simpler and adequate. Fan-out-on-write adds complexity that isn't justified.
- **Alternatives considered**: Fan-out-on-write (pre-compute timelines) — better at Twitter's scale but massive over-engineering here.

### Pagination
- **Decision**: Cursor-based pagination
- **Rationale**: More reliable than offset pagination for chronological feeds where new items are constantly added. Prevents duplicate/missing items when scrolling.

### Image Uploads (Profile Pictures)
- **Decision**: Local file storage with `/public/uploads/`
- **Rationale**: Simplest approach for a clone project. No external service dependencies.
- **Alternatives considered**: S3/Cloudflare R2 — better for production but adds complexity and cost.
