import { notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Timeline from "@/components/Timeline";

export default async function LikesPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const session = await auth();
  const { username } = await params;

  const user = await prisma.user.findUnique({
    where: { username },
    select: { id: true, username: true, displayName: true },
  });

  if (!user) notFound();

  const likes = await prisma.like.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 21,
    include: {
      tweet: {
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
      },
    },
  });

  const hasMore = likes.length > 20;
  const sliced = hasMore ? likes.slice(0, 20) : likes;

  const tweetData = sliced.map((l) => ({
    id: l.tweet.id,
    content: l.tweet.content,
    author: l.tweet.author,
    createdAt: l.tweet.createdAt.toISOString(),
    likeCount: l.tweet.likeCount,
    retweetCount: l.tweet.retweetCount,
    isLiked: Array.isArray(l.tweet.likes) ? l.tweet.likes.length > 0 : false,
    isRetweeted: Array.isArray(l.tweet.retweets)
      ? l.tweet.retweets.length > 0
      : false,
    retweetedBy: null,
  }));

  return (
    <div>
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 px-4 py-3 backdrop-blur dark:border-gray-800 dark:bg-black/80">
        <h1 className="text-xl font-bold">{user.displayName}</h1>
        <p className="text-sm text-gray-500">@{user.username}</p>
      </header>

      <div className="flex border-b border-gray-200 dark:border-gray-800">
        <Link
          href={`/${user.username}`}
          className="flex-1 py-3 text-center text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-950"
        >
          Tweets
        </Link>
        <div className="flex-1 py-3 text-center font-bold">
          <span className="border-b-2 border-sky-500 pb-3">Likes</span>
        </div>
      </div>

      <Timeline
        initialTweets={tweetData}
        initialCursor={
          hasMore
            ? sliced[sliced.length - 1].createdAt.toISOString()
            : null
        }
        endpoint={`/api/users/${user.username}/likes`}
      />
    </div>
  );
}
