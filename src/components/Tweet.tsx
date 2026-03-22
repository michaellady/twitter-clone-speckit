"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import type { TweetData } from "@/types";
import LikeButton from "./LikeButton";
import RetweetButton from "./RetweetButton";

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d`;
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export default function Tweet({ tweet }: { tweet: TweetData }) {
  const { data: session } = useSession();
  const router = useRouter();
  const isOwn = session?.user?.id === tweet.author.id;

  async function handleDelete() {
    if (!confirm("Delete this tweet?")) return;
    const res = await fetch(`/api/tweets/${tweet.id}`, { method: "DELETE" });
    if (res.ok) router.refresh();
  }

  return (
    <article className="border-b border-gray-200 px-4 py-3 transition-colors hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-950">
      {tweet.retweetedBy && (
        <div className="mb-1 flex items-center gap-2 pl-10 text-sm text-gray-500">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 1l4 4-4 4" /><path d="M3 11V9a4 4 0 014-4h14" /><path d="M7 23l-4-4 4-4" /><path d="M21 13v2a4 4 0 01-4 4H3" /></svg>
          <span>{tweet.retweetedBy.displayName} retweeted</span>
        </div>
      )}
      <div className="flex gap-3">
        <Link href={`/${tweet.author.username}`} className="shrink-0">
          <div className="h-10 w-10 overflow-hidden rounded-full bg-gray-200">
            {tweet.author.profileImage ? (
              <img
                src={tweet.author.profileImage}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-sm font-bold text-gray-500">
                {tweet.author.displayName[0]?.toUpperCase()}
              </div>
            )}
          </div>
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <Link
              href={`/${tweet.author.username}`}
              className="truncate font-bold hover:underline"
            >
              {tweet.author.displayName}
            </Link>
            <Link
              href={`/${tweet.author.username}`}
              className="truncate text-gray-500"
            >
              @{tweet.author.username}
            </Link>
            <span className="text-gray-500">·</span>
            <span className="text-sm text-gray-500">
              {timeAgo(tweet.createdAt)}
            </span>
            {isOwn && (
              <button
                onClick={handleDelete}
                className="ml-auto text-gray-400 hover:text-red-500"
                title="Delete tweet"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18" /><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" /></svg>
              </button>
            )}
          </div>
          <p className="mt-1 whitespace-pre-wrap break-words">{tweet.content}</p>
          <div className="mt-2 flex gap-6">
            <LikeButton
              tweetId={tweet.id}
              initialCount={tweet.likeCount}
              initialLiked={tweet.isLiked}
            />
            <RetweetButton
              tweetId={tweet.id}
              initialCount={tweet.retweetCount}
              initialRetweeted={tweet.isRetweeted}
              isOwnTweet={isOwn}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
