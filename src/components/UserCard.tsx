"use client";

import Link from "next/link";
import FollowButton from "./FollowButton";
import type { UserSearchResult } from "@/types";

export default function UserCard({ user }: { user: UserSearchResult }) {
  return (
    <div className="flex items-center gap-3 border-b border-gray-200 px-4 py-3 transition-colors hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-950">
      <Link href={`/${user.username}`} className="shrink-0">
        <div className="h-12 w-12 overflow-hidden rounded-full bg-gray-200">
          {user.profileImage ? (
            <img
              src={user.profileImage}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center font-bold text-gray-500">
              {user.displayName[0]?.toUpperCase()}
            </div>
          )}
        </div>
      </Link>
      <div className="min-w-0 flex-1">
        <Link href={`/${user.username}`} className="font-bold hover:underline">
          {user.displayName}
        </Link>
        <p className="text-sm text-gray-500">@{user.username}</p>
        {user.bio && (
          <p className="mt-0.5 text-sm text-gray-600 dark:text-gray-400">
            {user.bio}
          </p>
        )}
      </div>
      <FollowButton userId={user.id} initialFollowing={user.isFollowing} />
    </div>
  );
}
