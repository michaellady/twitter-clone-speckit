"use client";

import { useState } from "react";

export default function LikeButton({
  tweetId,
  initialCount,
  initialLiked,
}: {
  tweetId: string;
  initialCount: number;
  initialLiked: boolean;
}) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    if (loading) return;
    setLoading(true);

    // Optimistic update
    setLiked(!liked);
    setCount(liked ? count - 1 : count + 1);

    const res = await fetch(`/api/tweets/${tweetId}/like`, {
      method: liked ? "DELETE" : "POST",
    });

    if (res.ok) {
      const data = await res.json();
      setCount(data.likeCount);
    } else {
      // Revert on error
      setLiked(liked);
      setCount(count);
    }

    setLoading(false);
  }

  return (
    <button
      onClick={toggle}
      className={`flex items-center gap-1.5 text-sm transition-colors ${
        liked
          ? "text-pink-500"
          : "text-gray-500 hover:text-pink-500"
      }`}
    >
      {liked ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" /></svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" /></svg>
      )}
      {count > 0 && <span>{count}</span>}
    </button>
  );
}
