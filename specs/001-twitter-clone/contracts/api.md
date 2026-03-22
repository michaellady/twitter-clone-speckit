# API Contracts: Twitter Clone

**Branch**: `001-twitter-clone` | **Date**: 2026-03-22

All endpoints are Next.js API routes under `/api/`. Authentication via NextAuth session cookies.

## Authentication

### POST /api/auth/register
Create a new user account.

**Request Body**:
```json
{ "username": "string", "email": "string", "password": "string" }
```

**Responses**:
- `201`: `{ "user": { "id", "username", "displayName" } }`
- `400`: `{ "error": "Username already taken" | "Email already registered" | "Invalid input" }`

### NextAuth Routes (managed by NextAuth.js)
- `POST /api/auth/signin` — Login with credentials
- `POST /api/auth/signout` — End session
- `GET /api/auth/session` — Get current session

## Tweets

### GET /api/tweets/timeline
Get home timeline (tweets from followed users). Requires auth.

**Query Params**: `cursor` (optional, tweet ID for pagination), `limit` (default 20, max 50)

**Response** `200`:
```json
{
  "tweets": [{ "id", "content", "author": { "id", "username", "displayName", "profileImage" }, "createdAt", "likeCount", "retweetCount", "isLiked", "isRetweeted" }],
  "nextCursor": "string | null"
}
```

### POST /api/tweets
Create a new tweet. Requires auth.

**Request Body**: `{ "content": "string (1-280 chars)" }`

**Responses**:
- `201`: `{ "tweet": { "id", "content", "author", "createdAt", "likeCount": 0, "retweetCount": 0 } }`
- `400`: `{ "error": "Content must be 1-280 characters" }`

### DELETE /api/tweets/:id
Delete own tweet. Requires auth.

**Responses**:
- `204`: No content
- `403`: `{ "error": "Not authorized" }`
- `404`: `{ "error": "Tweet not found" }`

## Likes

### POST /api/tweets/:id/like
Like a tweet. Requires auth.

**Responses**:
- `200`: `{ "likeCount": number }`
- `409`: `{ "error": "Already liked" }`

### DELETE /api/tweets/:id/like
Unlike a tweet. Requires auth.

**Responses**:
- `200`: `{ "likeCount": number }`
- `404`: `{ "error": "Not liked" }`

## Retweets

### POST /api/tweets/:id/retweet
Retweet a tweet. Requires auth.

**Responses**:
- `200`: `{ "retweetCount": number }`
- `400`: `{ "error": "Cannot retweet own tweet" }`
- `409`: `{ "error": "Already retweeted" }`

### DELETE /api/tweets/:id/retweet
Undo retweet. Requires auth.

**Responses**:
- `200`: `{ "retweetCount": number }`
- `404`: `{ "error": "Not retweeted" }`

## Follows

### POST /api/users/:id/follow
Follow a user. Requires auth.

**Responses**:
- `200`: `{ "following": true }`
- `400`: `{ "error": "Cannot follow yourself" }`
- `409`: `{ "error": "Already following" }`

### DELETE /api/users/:id/follow
Unfollow a user. Requires auth.

**Responses**:
- `200`: `{ "following": false }`
- `404`: `{ "error": "Not following" }`

## Users

### GET /api/users/:username
Get user profile.

**Response** `200`:
```json
{
  "user": { "id", "username", "displayName", "bio", "profileImage", "createdAt", "followerCount", "followingCount", "tweetCount", "isFollowing" }
}
```

### GET /api/users/:username/tweets
Get user's tweets.

**Query Params**: `cursor`, `limit` (default 20)

**Response** `200`: Same shape as timeline response.

### GET /api/users/:username/likes
Get user's liked tweets.

**Query Params**: `cursor`, `limit` (default 20)

**Response** `200`: Same shape as timeline response.

### PATCH /api/users/me
Update own profile. Requires auth.

**Request Body**: `{ "displayName?": "string", "bio?": "string (0-160)" }`

**Responses**:
- `200`: `{ "user": { updated fields } }`
- `400`: `{ "error": "Bio must be 160 characters or fewer" }`

### POST /api/users/me/avatar
Upload profile picture. Requires auth. Multipart form data.

**Responses**:
- `200`: `{ "profileImage": "url" }`
- `400`: `{ "error": "Invalid image" }`

## Search

### GET /api/search/users
Search users by username or display name.

**Query Params**: `q` (search query, required), `limit` (default 10)

**Response** `200`:
```json
{
  "users": [{ "id", "username", "displayName", "profileImage", "bio", "isFollowing" }]
}
```
