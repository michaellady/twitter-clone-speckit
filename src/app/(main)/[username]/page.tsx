import { notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import FollowButton from "@/components/FollowButton";
import Timeline from "@/components/Timeline";

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const session = await auth();
  const { username } = await params;

  const user = await prisma.user.findUnique({
    where: { username },
    select: {
      id: true,
      username: true,
      displayName: true,
      bio: true,
      profileImage: true,
      createdAt: true,
      _count: { select: { followers: true, following: true, tweets: true } },
    },
  });

  if (!user) notFound();

  const isOwnProfile = session?.user?.id === user.id;

  let isFollowing = false;
  if (session?.user?.id && !isOwnProfile) {
    const follow = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: session.user.id,
          followingId: user.id,
        },
      },
    });
    isFollowing = !!follow;
  }

  const tweets = await prisma.tweet.findMany({
    where: { authorId: user.id },
    orderBy: { createdAt: "desc" },
    take: 21,
    include: {
      author: {
        select: {
          id: true,
          username: true,
          displayName: true,
          profileImage: true,
        },
      },
      likes: session?.user?.id
        ? { where: { userId: session.user.id }, select: { id: true } }
        : false,
      retweets: session?.user?.id
        ? { where: { userId: session.user.id }, select: { id: true } }
        : false,
    },
  });

  const hasMore = tweets.length > 20;
  const sliced = hasMore ? tweets.slice(0, 20) : tweets;

  const tweetData = sliced.map((t) => ({
    id: t.id,
    content: t.content,
    author: t.author,
    createdAt: t.createdAt.toISOString(),
    likeCount: t.likeCount,
    retweetCount: t.retweetCount,
    isLiked: Array.isArray(t.likes) ? t.likes.length > 0 : false,
    isRetweeted: Array.isArray(t.retweets) ? t.retweets.length > 0 : false,
    retweetedBy: null,
  }));

  const joinedDate = new Date(user.createdAt).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div>
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 px-4 py-3 backdrop-blur dark:border-gray-800 dark:bg-black/80">
        <h1 className="text-xl font-bold">{user.displayName}</h1>
        <p className="text-sm text-gray-500">{user._count.tweets} tweets</p>
      </header>

      {/* Profile header */}
      <div className="border-b border-gray-200 px-4 pb-4 dark:border-gray-800">
        <div className="h-32 bg-gray-200 dark:bg-gray-800" />
        <div className="-mt-16 flex items-end justify-between">
          <div className="ml-4 h-32 w-32 overflow-hidden rounded-full border-4 border-white bg-gray-200 dark:border-black">
            {user.profileImage ? (
              <img
                src={user.profileImage}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-3xl font-bold text-gray-500">
                {user.displayName[0]?.toUpperCase()}
              </div>
            )}
          </div>
          <div className="mt-16 pt-2">
            {isOwnProfile ? (
              <Link
                href="/settings"
                className="rounded-full border border-gray-300 px-4 py-1.5 text-sm font-bold transition-colors hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-900"
              >
                Edit profile
              </Link>
            ) : (
              <FollowButton userId={user.id} initialFollowing={isFollowing} />
            )}
          </div>
        </div>

        <div className="mt-3">
          <h2 className="text-xl font-bold">{user.displayName}</h2>
          <p className="text-gray-500">@{user.username}</p>
          {user.bio && <p className="mt-2">{user.bio}</p>}
          <p className="mt-2 text-sm text-gray-500">Joined {joinedDate}</p>
          <div className="mt-2 flex gap-4 text-sm">
            <span>
              <strong>{user._count.following}</strong>{" "}
              <span className="text-gray-500">Following</span>
            </span>
            <span>
              <strong>{user._count.followers}</strong>{" "}
              <span className="text-gray-500">Followers</span>
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-800">
        <div className="flex-1 py-3 text-center font-bold">
          <span className="border-b-2 border-sky-500 pb-3">Tweets</span>
        </div>
        <Link
          href={`/${user.username}/likes`}
          className="flex-1 py-3 text-center text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-950"
        >
          Likes
        </Link>
      </div>

      <Timeline
        initialTweets={tweetData}
        initialCursor={hasMore ? sliced[sliced.length - 1].createdAt.toISOString() : null}
        endpoint={`/api/users/${user.username}/tweets`}
      />
    </div>
  );
}
