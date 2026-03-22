"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function TweetComposer() {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const remaining = 280 - content.length;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim() || loading) return;

    setLoading(true);
    setError("");

    const res = await fetch("/api/tweets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: content.trim() }),
    });

    setLoading(false);

    if (res.ok) {
      setContent("");
      router.refresh();
    } else {
      const data = await res.json();
      setError(data.error || "Failed to post tweet");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="border-b border-gray-200 p-4 dark:border-gray-800">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="What's happening?"
        maxLength={280}
        rows={3}
        className="w-full resize-none bg-transparent text-lg outline-none placeholder:text-gray-500"
      />
      {error && (
        <p className="mt-1 text-sm text-red-500">{error}</p>
      )}
      <div className="mt-2 flex items-center justify-between">
        <span
          className={`text-sm ${
            remaining < 0
              ? "text-red-500"
              : remaining < 20
                ? "text-yellow-500"
                : "text-gray-400"
          }`}
        >
          {remaining}
        </span>
        <button
          type="submit"
          disabled={!content.trim() || remaining < 0 || loading}
          className="rounded-full bg-sky-500 px-5 py-2 font-bold text-white transition-colors hover:bg-sky-600 disabled:opacity-50"
        >
          {loading ? "Posting..." : "Tweet"}
        </button>
      </div>
    </form>
  );
}
