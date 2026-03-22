import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { paginationSchema } from "@/lib/validators";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const parsed = paginationSchema.safeParse({
      cursor: searchParams.get("cursor") || undefined,
      limit: searchParams.get("limit") || 20,
    });

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
    }

    const { cursor, limit } = parsed.data;

    const following = await prisma.follow.findMany({
      where: { followerId: session.user.id },
      select: { followingId: true },
    });

    const followingIds = following.map((f) => f.followingId);
    followingIds.push(session.user.id);

    const tweets = await prisma.tweet.findMany({
      where: {
        authorId: { in: followingIds },
        ...(cursor ? { createdAt: { lt: new Date(cursor) } } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: limit + 1,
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

    const hasMore = tweets.length > limit;
    const sliced = hasMore ? tweets.slice(0, limit) : tweets;

    // Also fetch retweets from followed users
    const retweets = await prisma.retweet.findMany({
      where: {
        userId: { in: followingIds },
        ...(cursor ? { createdAt: { lt: new Date(cursor) } } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: limit,
      include: {
        user: {
          select: { id: true, username: true, displayName: true },
        },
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
            likes: {
              where: { userId: session.user.id },
              select: { id: true },
            },
            retweets: {
              where: { userId: session.user.id },
              select: { id: true },
            },
          },
        },
      },
    });

    // Merge tweets and retweets, sorted by time
    type TimelineItem = {
      sortDate: Date;
      tweet: (typeof sliced)[0];
      retweetedBy?: { id: string; username: string; displayName: string } | null;
    };

    const timeline: TimelineItem[] = sliced.map((t) => ({
      sortDate: t.createdAt,
      tweet: t,
      retweetedBy: null,
    }));

    const seenTweetIds = new Set(sliced.map((t) => t.id));

    for (const rt of retweets) {
      if (!seenTweetIds.has(rt.tweet.id)) {
        seenTweetIds.add(rt.tweet.id);
        timeline.push({
          sortDate: rt.createdAt,
          tweet: rt.tweet as (typeof sliced)[0],
          retweetedBy: rt.user,
        });
      }
    }

    timeline.sort((a, b) => b.sortDate.getTime() - a.sortDate.getTime());
    const finalTimeline = timeline.slice(0, limit);

    const data = finalTimeline.map((item) => ({
      id: item.tweet.id,
      content: item.tweet.content,
      author: item.tweet.author,
      createdAt: item.tweet.createdAt.toISOString(),
      likeCount: item.tweet.likeCount,
      retweetCount: item.tweet.retweetCount,
      isLiked: item.tweet.likes.length > 0,
      isRetweeted: item.tweet.retweets.length > 0,
      retweetedBy: item.retweetedBy || null,
    }));

    const nextCursor =
      hasMore || retweets.length > 0
        ? finalTimeline[finalTimeline.length - 1]?.sortDate.toISOString() ?? null
        : null;

    return NextResponse.json({ tweets: data, nextCursor });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
