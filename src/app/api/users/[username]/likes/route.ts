import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { paginationSchema } from "@/lib/validators";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const session = await auth();
    const { username } = await params;

    const user = await prisma.user.findUnique({
      where: { username },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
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

    const likes = await prisma.like.findMany({
      where: {
        userId: user.id,
        ...(cursor ? { createdAt: { lt: new Date(cursor) } } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: limit + 1,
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

    const hasMore = likes.length > limit;
    const sliced = hasMore ? likes.slice(0, limit) : likes;

    const tweets = sliced.map((l) => ({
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
    }));

    return NextResponse.json({
      tweets,
      nextCursor: hasMore
        ? sliced[sliced.length - 1].createdAt.toISOString()
        : null,
    });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
