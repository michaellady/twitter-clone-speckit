"use client";

import { useState, useEffect, useCallback } from "react";
import Tweet from "./Tweet";
import type { TweetData } from "@/types";

export default function Timeline({
  initialTweets,
  initialCursor,
  endpoint,
}: {
  initialTweets: TweetData[];
  initialCursor: string | null;
  endpoint: string;
}) {
  const [tweets, setTweets] = useState(initialTweets);
  const [cursor, setCursor] = useState(initialCursor);
  const [loading, setLoading] = useState(false);

  // Update when initialTweets change (e.g. router.refresh)
  useEffect(() => {
    setTweets(initialTweets);
    setCursor(initialCursor);
  }, [initialTweets, initialCursor]);

  const loadMore = useCallback(async () => {
    if (loading || !cursor) return;
    setLoading(true);

    const separator = endpoint.includes("?") ? "&" : "?";
    const res = await fetch(`${endpoint}${separator}cursor=${encodeURIComponent(cursor)}`);

    if (res.ok) {
      const data = await res.json();
      setTweets((prev) => [...prev, ...data.tweets]);
      setCursor(data.nextCursor);
    }

    setLoading(false);
  }, [cursor, endpoint, loading]);

  // Infinite scroll
  useEffect(() => {
    function handleScroll() {
      if (
        window.innerHeight + window.scrollY >=
        document.body.offsetHeight - 500
      ) {
        loadMore();
      }
    }

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [loadMore]);

  if (tweets.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500">
        <p className="text-lg">No tweets yet</p>
        <p className="mt-1 text-sm">Be the first to tweet!</p>
      </div>
    );
  }

  return (
    <div>
      {tweets.map((tweet) => (
        <Tweet key={`${tweet.id}-${tweet.retweetedBy?.id || ""}`} tweet={tweet} />
      ))}
      {loading && (
        <div className="p-4 text-center text-gray-500">Loading...</div>
      )}
      {!cursor && tweets.length > 0 && (
        <div className="p-4 text-center text-sm text-gray-400">
          You&apos;ve reached the end
        </div>
      )}
    </div>
  );
}
