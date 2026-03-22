"use client";

import { useState } from "react";

export default function RetweetButton({
  tweetId,
  initialCount,
  initialRetweeted,
  isOwnTweet,
}: {
  tweetId: string;
  initialCount: number;
  initialRetweeted: boolean;
  isOwnTweet: boolean;
}) {
  const [retweeted, setRetweeted] = useState(initialRetweeted);
  const [count, setCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    if (loading || isOwnTweet) return;
    setLoading(true);

    setRetweeted(!retweeted);
    setCount(retweeted ? count - 1 : count + 1);

    const res = await fetch(`/api/tweets/${tweetId}/retweet`, {
      method: retweeted ? "DELETE" : "POST",
    });

    if (res.ok) {
      const data = await res.json();
      setCount(data.retweetCount);
    } else {
      setRetweeted(retweeted);
      setCount(count);
    }

    setLoading(false);
  }

  return (
    <button
      onClick={toggle}
      disabled={isOwnTweet}
      className={`flex items-center gap-1.5 text-sm transition-colors ${
        retweeted
          ? "text-green-500"
          : isOwnTweet
            ? "cursor-not-allowed text-gray-300"
            : "text-gray-500 hover:text-green-500"
      }`}
      title={isOwnTweet ? "Cannot retweet own tweet" : retweeted ? "Undo retweet" : "Retweet"}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={retweeted ? "2.5" : "2"}>
        <path d="M17 1l4 4-4 4" />
        <path d="M3 11V9a4 4 0 014-4h14" />
        <path d="M7 23l-4-4 4-4" />
        <path d="M21 13v2a4 4 0 01-4 4H3" />
      </svg>
      {count > 0 && <span>{count}</span>}
    </button>
  );
}
