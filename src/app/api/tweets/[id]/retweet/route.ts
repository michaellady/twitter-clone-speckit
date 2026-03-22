import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: tweetId } = await params;

    const tweet = await prisma.tweet.findUnique({ where: { id: tweetId } });
    if (!tweet) {
      return NextResponse.json({ error: "Tweet not found" }, { status: 404 });
    }

    if (tweet.authorId === session.user.id) {
      return NextResponse.json(
        { error: "Cannot retweet own tweet" },
        { status: 400 }
      );
    }

    const existing = await prisma.retweet.findUnique({
      where: { userId_tweetId: { userId: session.user.id, tweetId } },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Already retweeted" },
        { status: 409 }
      );
    }

    await prisma.$transaction([
      prisma.retweet.create({
        data: { userId: session.user.id, tweetId },
      }),
      prisma.tweet.update({
        where: { id: tweetId },
        data: { retweetCount: { increment: 1 } },
      }),
    ]);

    const updated = await prisma.tweet.findUnique({
      where: { id: tweetId },
      select: { retweetCount: true },
    });

    return NextResponse.json({ retweetCount: updated?.retweetCount ?? 0 });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: tweetId } = await params;

    const existing = await prisma.retweet.findUnique({
      where: { userId_tweetId: { userId: session.user.id, tweetId } },
    });

    if (!existing) {
      return NextResponse.json({ error: "Not retweeted" }, { status: 404 });
    }

    await prisma.$transaction([
      prisma.retweet.delete({
        where: { userId_tweetId: { userId: session.user.id, tweetId } },
      }),
      prisma.tweet.update({
        where: { id: tweetId },
        data: { retweetCount: { decrement: 1 } },
      }),
    ]);

    const updated = await prisma.tweet.findUnique({
      where: { id: tweetId },
      select: { retweetCount: true },
    });

    return NextResponse.json({ retweetCount: updated?.retweetCount ?? 0 });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
