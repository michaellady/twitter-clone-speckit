import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import SearchBar from "@/components/SearchBar";
import UserCard from "@/components/UserCard";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) return null;

  const { q } = await searchParams;

  let users: {
    id: string;
    username: string;
    displayName: string;
    profileImage: string | null;
    bio: string;
    isFollowing: boolean;
  }[] = [];

  if (q && q.trim()) {
    const results = await prisma.user.findMany({
      where: {
        OR: [
          { username: { contains: q, mode: "insensitive" } },
          { displayName: { contains: q, mode: "insensitive" } },
        ],
        NOT: { id: session.user.id },
      },
      take: 20,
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

    users = results.map((u) => ({
      id: u.id,
      username: u.username,
      displayName: u.displayName,
      profileImage: u.profileImage,
      bio: u.bio,
      isFollowing: u.followers.length > 0,
    }));
  }

  return (
    <div>
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 px-4 py-3 backdrop-blur dark:border-gray-800 dark:bg-black/80">
        <h1 className="text-xl font-bold">Search</h1>
      </header>

      <SearchBar />

      {q && users.length === 0 && (
        <div className="p-8 text-center text-gray-500">
          <p className="text-lg">No results found</p>
          <p className="mt-1 text-sm">
            Try searching for a different username or name
          </p>
        </div>
      )}

      {users.map((user) => (
        <UserCard key={user.id} user={user} />
      ))}
    </div>
  );
}
