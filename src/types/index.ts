export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  bio: string | null;
  profileImage: string | null;
  createdAt: string;
  followerCount: number;
  followingCount: number;
  tweetCount: number;
  isFollowing: boolean;
}

export interface TweetData {
  id: string;
  content: string;
  author: {
    id: string;
    username: string;
    displayName: string;
    profileImage: string | null;
  };
  createdAt: string;
  likeCount: number;
  retweetCount: number;
  isLiked: boolean;
  isRetweeted: boolean;
  retweetedBy?: {
    id: string;
    username: string;
    displayName: string;
  } | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  nextCursor: string | null;
}

export interface UserSearchResult {
  id: string;
  username: string;
  displayName: string;
  profileImage: string | null;
  bio: string | null;
  isFollowing: boolean;
}

export interface ApiError {
  error: string;
}
