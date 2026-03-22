# Implementation Plan: Twitter Clone

**Branch**: `001-twitter-clone` | **Date**: 2026-03-22 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-twitter-clone/spec.md`

## Summary

Build a Twitter clone — a social media platform supporting user registration, short-form posting (280 chars), follow relationships, personalized timelines, likes, retweets, user search, and profile management. Implemented as a full-stack Next.js application with PostgreSQL storage, Prisma ORM, NextAuth.js authentication, and Tailwind CSS styling.

## Technical Context

**Language/Version**: TypeScript 5.x, Node.js 18+
**Primary Dependencies**: Next.js 14 (App Router), Prisma ORM, NextAuth.js, Tailwind CSS
**Storage**: PostgreSQL 16
**Testing**: Vitest (unit/integration), Playwright (e2e)
**Target Platform**: Web (modern desktop + mobile browsers)
**Project Type**: Web application (full-stack)
**Performance Goals**: Timeline loads < 2 seconds, like/retweet actions reflect < 1 second
**Constraints**: Cursor-based pagination, 280 char tweet limit, 160 char bio limit
**Scale/Scope**: Single-user deployment, up to 500 follows per user, 10k tweets per user

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution not yet defined (template placeholders only). No gates to evaluate. Proceeding with standard best practices: type safety, test coverage, input validation, secure auth.

## Project Structure

### Documentation (this feature)

```text
specs/001-twitter-clone/
├── plan.md              # This file
├── research.md          # Technology decisions and rationale
├── data-model.md        # Entity definitions, relationships, indexes
├── quickstart.md        # Setup and run instructions
├── contracts/
│   └── api.md           # REST API contract definitions
├── checklists/
│   └── requirements.md  # Spec quality validation
└── tasks.md             # Task breakdown (created by /speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (main)/
│   │   ├── layout.tsx
│   │   ├── home/page.tsx
│   │   ├── [username]/page.tsx
│   │   ├── [username]/likes/page.tsx
│   │   └── search/page.tsx
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts
│   │   ├── auth/register/route.ts
│   │   ├── tweets/route.ts
│   │   ├── tweets/timeline/route.ts
│   │   ├── tweets/[id]/route.ts
│   │   ├── tweets/[id]/like/route.ts
│   │   ├── tweets/[id]/retweet/route.ts
│   │   ├── users/[username]/route.ts
│   │   ├── users/[username]/tweets/route.ts
│   │   ├── users/[username]/likes/route.ts
│   │   ├── users/[id]/follow/route.ts
│   │   ├── users/me/route.ts
│   │   ├── users/me/avatar/route.ts
│   │   └── search/users/route.ts
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── Tweet.tsx
│   ├── TweetComposer.tsx
│   ├── Timeline.tsx
│   ├── UserCard.tsx
│   ├── FollowButton.tsx
│   ├── LikeButton.tsx
│   ├── RetweetButton.tsx
│   ├── SearchBar.tsx
│   ├── Sidebar.tsx
│   └── Layout.tsx
├── lib/
│   ├── prisma.ts
│   ├── auth.ts
│   └── validators.ts
└── types/
    └── index.ts

prisma/
├── schema.prisma
├── migrations/
└── seed.ts

tests/
├── unit/
├── integration/
└── e2e/
```

**Structure Decision**: Full-stack Next.js web application using App Router with route groups for auth vs. authenticated layouts. API routes colocated under `src/app/api/`. Shared components in `src/components/`, utilities in `src/lib/`.

## Complexity Tracking

No constitution violations to justify. Standard web application architecture with no unnecessary abstractions.
