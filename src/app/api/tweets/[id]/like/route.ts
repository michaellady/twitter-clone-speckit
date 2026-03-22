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

    const existing = await prisma.like.findUnique({
      where: { userId_tweetId: { userId: session.user.id, tweetId } },
    });

    if (existing) {
      return NextResponse.json({ error: "Already liked" }, { status: 409 });
    }

    await prisma.$transaction([
      prisma.like.create({
        data: { userId: session.user.id, tweetId },
      }),
      prisma.tweet.update({
        where: { id: tweetId },
        data: { likeCount: { increment: 1 } },
      }),
    ]);

    const tweet = await prisma.tweet.findUnique({
      where: { id: tweetId },
      select: { likeCount: true },
    });

    return NextResponse.json({ likeCount: tweet?.likeCount ?? 0 });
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

    const existing = await prisma.like.findUnique({
      where: { userId_tweetId: { userId: session.user.id, tweetId } },
    });

    if (!existing) {
      return NextResponse.json({ error: "Not liked" }, { status: 404 });
    }

    await prisma.$transaction([
      prisma.like.delete({
        where: { userId_tweetId: { userId: session.user.id, tweetId } },
      }),
      prisma.tweet.update({
        where: { id: tweetId },
        data: { likeCount: { decrement: 1 } },
      }),
    ]);

    const tweet = await prisma.tweet.findUnique({
      where: { id: tweetId },
      select: { likeCount: true },
    });

    return NextResponse.json({ likeCount: tweet?.likeCount ?? 0 });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
