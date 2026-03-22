"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function FollowButton({
  userId,
  initialFollowing,
}: {
  userId: string;
  initialFollowing: boolean;
}) {
  const router = useRouter();
  const [following, setFollowing] = useState(initialFollowing);
  const [loading, setLoading] = useState(false);
  const [hover, setHover] = useState(false);

  async function toggle() {
    if (loading) return;
    setLoading(true);

    const res = await fetch("/api/follow", {
      method: following ? "DELETE" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });

    if (res.ok) {
      setFollowing(!following);
      router.refresh();
    }

    setLoading(false);
  }

  if (following) {
    return (
      <button
        onClick={toggle}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        disabled={loading}
        className={`rounded-full border px-4 py-1.5 text-sm font-bold transition-colors ${
          hover
            ? "border-red-300 bg-red-50 text-red-600 dark:border-red-800 dark:bg-red-950 dark:text-red-400"
            : "border-gray-300 dark:border-gray-600"
        }`}
      >
        {hover ? "Unfollow" : "Following"}
      </button>
    );
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className="rounded-full bg-gray-900 px-4 py-1.5 text-sm font-bold text-white transition-colors hover:bg-gray-700 dark:bg-white dark:text-black dark:hover:bg-gray-200"
    >
      Follow
    </button>
  );
}
