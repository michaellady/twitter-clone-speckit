import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import Sidebar from "@/components/Sidebar";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-5xl">
      <Sidebar />
      <main className="flex-1 border-r border-gray-200 dark:border-gray-800">
        {children}
      </main>
    </div>
  );
}
