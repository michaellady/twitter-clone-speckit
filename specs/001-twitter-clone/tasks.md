# Tasks: Twitter Clone

**Input**: Design documents from `/specs/001-twitter-clone/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Not explicitly requested. Test tasks omitted.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [ ] T001 Initialize Next.js 14 project with TypeScript and App Router in project root
- [ ] T002 Install dependencies: prisma, @prisma/client, next-auth, tailwindcss, bcryptjs, zod
- [ ] T003 [P] Configure Tailwind CSS with tailwind.config.ts and src/app/globals.css
- [ ] T004 [P] Create .env.example with DATABASE_URL, NEXTAUTH_SECRET, NEXTAUTH_URL
- [ ] T005 [P] Create TypeScript types for API responses in src/types/index.ts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**CRITICAL**: No user story work can begin until this phase is complete

- [ ] T006 Create Prisma schema with User, Tweet, Follow, Like, Retweet models in prisma/schema.prisma
- [ ] T007 Run initial Prisma migration and generate client
- [ ] T008 Create Prisma client singleton in src/lib/prisma.ts
- [ ] T009 Configure NextAuth.js with credentials provider in src/lib/auth.ts
- [ ] T010 Create NextAuth API route in src/app/api/auth/[...nextauth]/route.ts
- [ ] T011 [P] Create input validation schemas with Zod in src/lib/validators.ts
- [ ] T012 [P] Create root layout with Tailwind and auth session provider in src/app/layout.tsx
- [ ] T013 [P] Create Sidebar navigation component in src/components/Sidebar.tsx

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - User Registration and Authentication (Priority: P1) MVP

**Goal**: Users can register, log in, log out, and access the platform with a secure session.

**Independent Test**: Register a new account, log out, log back in, verify session persists across page loads.

### Implementation for User Story 1

- [ ] T014 [US1] Create registration API route with password hashing in src/app/api/auth/register/route.ts
- [ ] T015 [US1] Create registration page with form validation in src/app/(auth)/register/page.tsx
- [ ] T016 [US1] Create login page with credentials form in src/app/(auth)/login/page.tsx
- [ ] T017 [US1] Create authenticated layout with session guard in src/app/(main)/layout.tsx
- [ ] T018 [US1] Create landing/redirect page in src/app/page.tsx (redirect to /home if logged in, /login if not)

**Checkpoint**: Users can register, log in, log out. Auth system is fully functional.

---

## Phase 4: User Story 2 - Composing and Viewing Tweets (Priority: P1) MVP

**Goal**: Users can compose tweets (280 chars), view them on profiles, and delete their own tweets.

**Independent Test**: Log in, compose a tweet, see it on profile page, delete it, verify it's gone.

### Implementation for User Story 2

- [ ] T019 [US2] Create tweet POST endpoint in src/app/api/tweets/route.ts
- [ ] T020 [US2] Create tweet DELETE endpoint in src/app/api/tweets/[id]/route.ts
- [ ] T021 [US2] Create TweetComposer component with character counter in src/components/TweetComposer.tsx
- [ ] T022 [US2] Create Tweet display component with author info and actions in src/components/Tweet.tsx
- [ ] T023 [US2] Create user profile page showing tweets in src/app/(main)/[username]/page.tsx
- [ ] T024 [US2] Create user profile GET endpoint in src/app/api/users/[username]/route.ts
- [ ] T025 [US2] Create user tweets GET endpoint with cursor pagination in src/app/api/users/[username]/tweets/route.ts

**Checkpoint**: Users can post and view tweets. Profile pages display tweets in reverse chronological order.

---

## Phase 5: User Story 3 - Following Users and Home Timeline (Priority: P1) MVP

**Goal**: Users can follow/unfollow others and see a personalized timeline of tweets from followed users.

**Independent Test**: Follow a user who has posted tweets, verify those tweets appear on home timeline, unfollow and verify they disappear.

### Implementation for User Story 3

- [ ] T026 [US3] Create follow POST endpoint in src/app/api/users/[id]/follow/route.ts
- [ ] T027 [US3] Create unfollow DELETE endpoint in src/app/api/users/[id]/follow/route.ts
- [ ] T028 [US3] Create FollowButton component in src/components/FollowButton.tsx
- [ ] T029 [US3] Create timeline GET endpoint with cursor pagination (fan-out-on-read) in src/app/api/tweets/timeline/route.ts
- [ ] T030 [US3] Create Timeline component with infinite scroll in src/components/Timeline.tsx
- [ ] T031 [US3] Create home timeline page in src/app/(main)/home/page.tsx
- [ ] T032 [US3] Add follower/following counts to user profile endpoint in src/app/api/users/[username]/route.ts

**Checkpoint**: Full core loop functional - register, post, follow, read timeline.

---

## Phase 6: User Story 4 - Liking Tweets (Priority: P2)

**Goal**: Users can like/unlike tweets with real-time count updates and view their liked tweets.

**Independent Test**: Like a tweet, verify count increments and heart fills, unlike it, verify count decrements. Visit likes page, verify liked tweets appear.

### Implementation for User Story 4

- [ ] T033 [P] [US4] Create like POST endpoint in src/app/api/tweets/[id]/like/route.ts
- [ ] T034 [P] [US4] Create unlike DELETE endpoint in src/app/api/tweets/[id]/like/route.ts
- [ ] T035 [US4] Create LikeButton component with optimistic update in src/components/LikeButton.tsx
- [ ] T036 [US4] Create user likes GET endpoint in src/app/api/users/[username]/likes/route.ts
- [ ] T037 [US4] Create user likes page in src/app/(main)/[username]/likes/page.tsx
- [ ] T038 [US4] Add isLiked flag to tweet queries in timeline and profile endpoints

**Checkpoint**: Like system works. Users see like counts and can browse their liked tweets.

---

## Phase 7: User Story 5 - Retweeting (Priority: P2)

**Goal**: Users can retweet/undo retweet with proper attribution on timelines.

**Independent Test**: Retweet a post, verify it appears on profile with "Retweeted by" label, undo retweet, verify it's removed.

### Implementation for User Story 5

- [ ] T039 [P] [US5] Create retweet POST endpoint in src/app/api/tweets/[id]/retweet/route.ts
- [ ] T040 [P] [US5] Create undo retweet DELETE endpoint in src/app/api/tweets/[id]/retweet/route.ts
- [ ] T041 [US5] Create RetweetButton component with optimistic update in src/components/RetweetButton.tsx
- [ ] T042 [US5] Update Timeline component to render retweets with "Retweeted by" attribution in src/components/Timeline.tsx
- [ ] T043 [US5] Include retweets in timeline and profile queries with proper ordering
- [ ] T044 [US5] Add isRetweeted flag to tweet queries in timeline and profile endpoints

**Checkpoint**: Retweet system works. Retweets appear on profile and in followers' timelines.

---

## Phase 8: User Story 6 - User Search and Discovery (Priority: P3)

**Goal**: Users can search for other users by username or display name.

**Independent Test**: Search for a known username, verify correct profile appears in results, click through to profile page.

### Implementation for User Story 6

- [ ] T045 [US6] Create user search GET endpoint with text matching in src/app/api/search/users/route.ts
- [ ] T046 [US6] Create SearchBar component in src/components/SearchBar.tsx
- [ ] T047 [US6] Create UserCard component for search results in src/components/UserCard.tsx
- [ ] T048 [US6] Create search results page in src/app/(main)/search/page.tsx

**Checkpoint**: Users can discover and navigate to other users via search.

---

## Phase 9: User Story 7 - User Profile Management (Priority: P3)

**Goal**: Users can edit their display name, bio, and profile picture.

**Independent Test**: Update display name and bio, verify changes appear on public profile. Upload new profile picture, verify it displays next to tweets.

### Implementation for User Story 7

- [ ] T049 [US7] Create profile update PATCH endpoint in src/app/api/users/me/route.ts
- [ ] T050 [US7] Create avatar upload POST endpoint in src/app/api/users/me/avatar/route.ts
- [ ] T051 [US7] Create profile settings/edit page in src/app/(main)/settings/page.tsx
- [ ] T052 [US7] Add edit profile button to own profile page linking to settings

**Checkpoint**: Users can personalize their presence on the platform.

---

## Phase 10: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T053 Create seed script with sample users, tweets, and relationships in prisma/seed.ts
- [ ] T054 [P] Add loading states and skeleton loaders to Timeline, Profile, and Search pages
- [ ] T055 [P] Add empty states (no tweets, no followers, no search results) across all pages
- [ ] T056 [P] Add responsive mobile layout to Sidebar and all page components
- [ ] T057 Add suggested users to follow on empty home timeline in src/app/(main)/home/page.tsx
- [ ] T058 Validate all API routes return proper error responses per contracts/api.md
- [ ] T059 Run quickstart.md validation - verify setup instructions work end-to-end

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - start immediately
- **Foundational (Phase 2)**: Depends on Setup - BLOCKS all user stories
- **US1 Auth (Phase 3)**: Depends on Foundational
- **US2 Tweets (Phase 4)**: Depends on US1 (needs auth)
- **US3 Timeline (Phase 5)**: Depends on US2 (needs tweets to display)
- **US4 Likes (Phase 6)**: Depends on US2 (needs tweets to like)
- **US5 Retweets (Phase 7)**: Depends on US2 (needs tweets to retweet)
- **US6 Search (Phase 8)**: Depends on Foundational (only needs users)
- **US7 Profile Mgmt (Phase 9)**: Depends on US1 (needs auth and profile page)
- **Polish (Phase 10)**: Depends on all desired stories complete

### User Story Dependencies

- **US1 (Auth)**: Can start after Foundational - No story dependencies
- **US2 (Tweets)**: Depends on US1 - needs authenticated users
- **US3 (Timeline)**: Depends on US2 - needs tweets and follows
- **US4 (Likes)**: Depends on US2 - needs tweets to like. Can parallel with US3, US5
- **US5 (Retweets)**: Depends on US2 - needs tweets to retweet. Can parallel with US3, US4
- **US6 (Search)**: Depends on Foundational only. Can parallel with US2+
- **US7 (Profile Mgmt)**: Depends on US1. Can parallel with US2+

### Parallel Opportunities

```
After Phase 2 (Foundational):
  US1 (Auth) ──────────────┐
                            ├──→ US2 (Tweets) ──┬──→ US3 (Timeline)
  US6 (Search) ────────────┤                    ├──→ US4 (Likes)     [parallel]
  US7 (Profile Mgmt) ──────┘                    └──→ US5 (Retweets)  [parallel]
```

---

## Implementation Strategy

### MVP First (User Stories 1-3)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: US1 - Auth
4. Complete Phase 4: US2 - Tweets
5. Complete Phase 5: US3 - Timeline
6. **STOP and VALIDATE**: Core loop works - register, post, follow, read
7. Deploy/demo if ready

### Incremental Delivery

1. Setup + Foundational → Foundation ready
2. US1 (Auth) → Users can register and log in (MVP foundation)
3. US2 (Tweets) → Users can post and view tweets (MVP content)
4. US3 (Timeline) → Personalized feed works (MVP complete!)
5. US4 (Likes) + US5 (Retweets) → Social engagement features
6. US6 (Search) + US7 (Profile) → Discovery and personalization
7. Polish → Production-ready

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Total tasks: 59
