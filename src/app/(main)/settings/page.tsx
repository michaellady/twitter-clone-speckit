"use client";

import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const { data: session, update } = useSession();
  const router = useRouter();

  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [profileLoaded, setProfileLoaded] = useState(false);

  useEffect(() => {
    if (session?.user && !profileLoaded) {
      // Fetch current profile data
      fetch(`/api/users/me`)
        .catch(() => null);

      // We'll load via the username endpoint since /me doesn't have GET
      // Use session data as initial values
      setDisplayName(session.user.name || "");
      setProfileLoaded(true);
    }
  }, [session, profileLoaded]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const res = await fetch("/api/users/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ displayName, bio }),
    });

    if (res.ok) {
      setMessage("Profile updated!");
      await update({ name: displayName });
      router.refresh();
    } else {
      const data = await res.json();
      setMessage(data.error || "Failed to update profile");
    }

    setLoading(false);
  }

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setAvatarLoading(true);
    setMessage("");

    const formData = new FormData();
    formData.append("avatar", file);

    const res = await fetch("/api/users/me/avatar", {
      method: "POST",
      body: formData,
    });

    if (res.ok) {
      setMessage("Profile picture updated!");
      await update();
      router.refresh();
    } else {
      const data = await res.json();
      setMessage(data.error || "Failed to upload avatar");
    }

    setAvatarLoading(false);
  }

  return (
    <div>
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 px-4 py-3 backdrop-blur dark:border-gray-800 dark:bg-black/80">
        <h1 className="text-xl font-bold">Settings</h1>
      </header>

      <div className="p-6">
        <form onSubmit={handleSave} className="max-w-md space-y-5">
          <h2 className="text-lg font-bold">Edit Profile</h2>

          {message && (
            <div
              className={`rounded-lg p-3 text-sm ${
                message.includes("updated") || message.includes("Updated")
                  ? "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-400"
                  : "bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400"
              }`}
            >
              {message}
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium">
              Profile Picture
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm transition-colors hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-900">
              {avatarLoading ? "Uploading..." : "Choose image"}
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
                disabled={avatarLoading}
              />
            </label>
          </div>

          <div>
            <label htmlFor="displayName" className="mb-1 block text-sm font-medium">
              Display Name
            </label>
            <input
              id="displayName"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={50}
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 dark:border-gray-700 dark:bg-gray-900"
            />
          </div>

          <div>
            <label htmlFor="bio" className="mb-1 block text-sm font-medium">
              Bio
            </label>
            <textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={160}
              rows={3}
              className="w-full resize-none rounded-lg border border-gray-300 px-4 py-2.5 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 dark:border-gray-700 dark:bg-gray-900"
            />
            <p className="mt-1 text-right text-sm text-gray-400">
              {160 - bio.length} characters remaining
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-sky-500 px-6 py-2.5 font-bold text-white transition-colors hover:bg-sky-600 disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save"}
          </button>
        </form>
      </div>
    </div>
  );
}
