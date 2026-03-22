import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { searchSchema } from "@/lib/validators";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const parsed = searchSchema.safeParse({
      q: searchParams.get("q") || "",
      limit: searchParams.get("limit") || 10,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { q, limit } = parsed.data;

    const users = await prisma.user.findMany({
      where: {
        OR: [
          { username: { contains: q, mode: "insensitive" } },
          { displayName: { contains: q, mode: "insensitive" } },
        ],
        NOT: { id: session.user.id },
      },
      take: limit,
      select: {
        id: true,
        username: true,
        displayName: true,
        profileImage: true,
        bio: true,
        followers: {
          where: { followerId: session.user.id },
          select: { id: true },
        },
      },
    });

    const data = users.map((u) => ({
      id: u.id,
      username: u.username,
      displayName: u.displayName,
      profileImage: u.profileImage,
      bio: u.bio,
      isFollowing: u.followers.length > 0,
    }));

    return NextResponse.json({ users: data });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
