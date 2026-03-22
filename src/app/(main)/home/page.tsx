import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import TweetComposer from "@/components/TweetComposer";
import Timeline from "@/components/Timeline";

export default async function HomePage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const following = await prisma.follow.findMany({
    where: { followerId: session.user.id },
    select: { followingId: true },
  });

  const followingIds = following.map((f) => f.followingId);
  followingIds.push(session.user.id);

  const tweets = await prisma.tweet.findMany({
    where: { authorId: { in: followingIds } },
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
      likes: {
        where: { userId: session.user.id },
        select: { id: true },
      },
      retweets: {
        where: { userId: session.user.id },
        select: { id: true },
      },
    },
  });

  const hasMore = tweets.length > 20;
  const sliced = hasMore ? tweets.slice(0, 20) : tweets;

  const data = sliced.map((t) => ({
    id: t.id,
    content: t.content,
    author: t.author,
    createdAt: t.createdAt.toISOString(),
    likeCount: t.likeCount,
    retweetCount: t.retweetCount,
    isLiked: t.likes.length > 0,
    isRetweeted: t.retweets.length > 0,
    retweetedBy: null,
  }));

  const nextCursor = hasMore
    ? sliced[sliced.length - 1].createdAt.toISOString()
    : null;

  // Suggested users if timeline is empty
  let suggestedUsers: { id: string; username: string; displayName: string; profileImage: string | null }[] = [];
  if (data.length === 0) {
    suggestedUsers = await prisma.user.findMany({
      where: { id: { not: session.user.id } },
      take: 5,
      select: { id: true, username: true, displayName: true, profileImage: true },
    });
  }

  return (
    <div>
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 px-4 py-3 backdrop-blur dark:border-gray-800 dark:bg-black/80">
        <h1 className="text-xl font-bold">Home</h1>
      </header>

      <TweetComposer />

      {data.length === 0 && suggestedUsers.length > 0 ? (
        <div className="p-8 text-center">
          <p className="text-lg text-gray-500">Your timeline is empty</p>
          <p className="mt-1 text-sm text-gray-400">
            Follow some users to see their tweets here
          </p>
          <div className="mt-6 space-y-3">
            {suggestedUsers.map((user) => (
              <a
                key={user.id}
                href={`/${user.username}`}
                className="flex items-center gap-3 rounded-lg border border-gray-200 p-3 transition-colors hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-950"
              >
                <div className="h-10 w-10 overflow-hidden rounded-full bg-gray-200">
                  {user.profileImage ? (
                    <img src={user.profileImage} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-sm font-bold text-gray-500">
                      {user.displayName[0]?.toUpperCase()}
                    </div>
                  )}
                </div>
                <div>
                  <p className="font-bold">{user.displayName}</p>
                  <p className="text-sm text-gray-500">@{user.username}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      ) : (
        <Timeline
          initialTweets={data}
          initialCursor={nextCursor}
          endpoint="/api/tweets/timeline"
        />
      )}
    </div>
  );
}
