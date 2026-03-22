# Data Model: Twitter Clone

**Branch**: `001-twitter-clone` | **Date**: 2026-03-22

## Entities

### User

| Field | Type | Constraints |
| ----- | ---- | ----------- |
| id | UUID | Primary key, auto-generated |
| username | String | Unique, 1-30 chars, alphanumeric + underscores only |
| email | String | Unique, valid email format |
| passwordHash | String | Bcrypt hashed, never exposed |
| displayName | String | 1-50 chars |
| bio | String | 0-160 chars, default empty |
| profileImage | String | URL/path to image, nullable |
| createdAt | DateTime | Auto-set on creation |
| updatedAt | DateTime | Auto-updated on modification |

### Tweet

| Field | Type | Constraints |
| ----- | ---- | ----------- |
| id | UUID | Primary key, auto-generated |
| content | String | 1-280 chars |
| authorId | UUID | Foreign key → User.id, required |
| createdAt | DateTime | Auto-set on creation |
| likeCount | Integer | Default 0, denormalized counter |
| retweetCount | Integer | Default 0, denormalized counter |

### Follow

| Field | Type | Constraints |
| ----- | ---- | ----------- |
| id | UUID | Primary key, auto-generated |
| followerId | UUID | Foreign key → User.id |
| followingId | UUID | Foreign key → User.id |
| createdAt | DateTime | Auto-set on creation |

**Unique constraint**: (followerId, followingId)
**Check constraint**: followerId != followingId (prevent self-follow)

### Like

| Field | Type | Constraints |
| ----- | ---- | ----------- |
| id | UUID | Primary key, auto-generated |
| userId | UUID | Foreign key → User.id |
| tweetId | UUID | Foreign key → Tweet.id |
| createdAt | DateTime | Auto-set on creation |

**Unique constraint**: (userId, tweetId) — one like per user per tweet

### Retweet

| Field | Type | Constraints |
| ----- | ---- | ----------- |
| id | UUID | Primary key, auto-generated |
| userId | UUID | Foreign key → User.id |
| tweetId | UUID | Foreign key → Tweet.id |
| createdAt | DateTime | Auto-set on creation |

**Unique constraint**: (userId, tweetId) — one retweet per user per tweet

## Relationships

```
User 1 ──── * Tweet        (author)
User * ──── * User         (follows, via Follow join table)
User * ──── * Tweet        (likes, via Like join table)
User * ──── * Tweet        (retweets, via Retweet join table)
```

## Indexes

| Table | Columns | Purpose |
| ----- | ------- | ------- |
| Tweet | authorId, createdAt DESC | Profile page: user's tweets by date |
| Tweet | createdAt DESC | Timeline queries |
| Follow | followerId | "Who am I following?" queries |
| Follow | followingId | "Who follows me?" / follower count |
| Like | tweetId | Like count validation |
| Like | userId, createdAt DESC | User's liked tweets page |
| Retweet | tweetId | Retweet count validation |
| Retweet | userId | User's retweets |
| User | username | Login and profile lookup |
| User | email | Login and uniqueness check |

## Cascade Deletes

- When a User is deleted: delete all their Tweets, Follows, Likes, Retweets
- When a Tweet is deleted: delete all Likes and Retweets on that tweet, update denormalized counts
