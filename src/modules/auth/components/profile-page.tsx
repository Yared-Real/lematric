"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Button from "@/components/custom/custom-button";
import { useProfile, useSession } from "@/modules/auth/hooks";
import { routes } from "@/lib/routes";
import { ArrowLeft, LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { useState, type FormEvent } from "react";

export function ProfilePage() {
  const { isAdmin } = useSession();
  const {
    profile,
    isLoading,
    isError,
    updateProfile,
    isUpdating,
    updateError,
    resetUpdate,
  } = useProfile();
  const [name, setName] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const displayName = name ?? profile?.name ?? "";

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaved(false);
    void updateProfile({ name: displayName.trim() }).then(
      () => setIsSaved(true),
      () => setIsSaved(false),
    );
  };

  const backHref = isAdmin ? routes.admin : routes.dashboard;
  const backLabel = isAdmin ? "Admin dashboard" : "My programs";
  const initials =
    profile?.name
      ?.split(" ")
      .map((part) => part[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() ||
    profile?.email[0]?.toUpperCase() ||
    "U";

  return (
    <main className="min-h-screen bg-study-paper">
      <header className="border-b border-divider">
        <div className="mx-auto flex h-[4.5rem] max-w-5xl items-center px-5 sm:px-8">
          <Button variant="ghost" size="sm" asChild className="gap-2 px-2">
            <Link href={backHref}>
              <ArrowLeft aria-hidden="true" />
              <span>{backLabel}</span>
            </Link>
          </Button>
        </div>
      </header>

      <section className="mx-auto max-w-2xl px-5 py-8 sm:px-8 sm:py-10">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-soft-moss">
          Your account
        </p>
        <h1 className="text-4xl leading-tight sm:text-5xl">Account settings</h1>
        <p className="mt-3 text-lg text-muted-text">
          Update the name shown in Lematric.
        </p>

        {isLoading ? (
          <div
            className="mt-7 space-y-7 animate-pulse"
            aria-label="Loading account settings"
            aria-busy="true"
          >
            <div className="h-36 rounded-2xl border border-divider bg-quiet-mist/50" />
            <div className="h-40 rounded-2xl bg-quiet-mist/70" />
          </div>
        ) : isError || !profile ? (
          <p
            className="mt-7 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
            role="alert"
          >
            We couldn’t load your account settings. Refresh the page and try again.
          </p>
        ) : (
          <div className="mt-7 space-y-7">
            <section
              className="rounded-2xl border border-divider p-5 sm:p-6"
              aria-label="Google account"
            >
              <div className="flex items-center gap-3">
                <Avatar className="size-11">
                  <AvatarImage
                    src={profile.avatarUrl ?? undefined}
                    alt={profile.name ?? "Your Google profile photo"}
                    referrerPolicy="no-referrer"
                  />
                  <AvatarFallback className="bg-quiet-mist text-soft-moss">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <span className="rounded-md bg-quiet-mist px-3 py-2 text-sm font-semibold uppercase text-soft-moss">
                  Google account
                </span>
              </div>
              <p className="mt-4 text-lg text-muted-text">
                Your profile photo comes from Google.
              </p>
              <p className="mt-3 break-all text-lg font-semibold">
                {profile.email}
              </p>
            </section>

            <form className="space-y-5" onSubmit={handleSave}>
              <div className="space-y-2">
                <label htmlFor="display-name" className="font-semibold">
                  Display name
                </label>
                <input
                  id="display-name"
                  name="name"
                  autoComplete="name"
                  maxLength={80}
                  value={displayName}
                  onChange={(event) => {
                    setName(event.target.value);
                    setIsSaved(false);
                    resetUpdate();
                  }}
                  className="h-[4.25rem] w-full rounded-xl border border-divider bg-transparent px-4 text-lg outline-none transition-shadow placeholder:text-muted-text focus-visible:ring-2 focus-visible:ring-soft-moss"
                  required
                  aria-describedby={updateError ? "profile-save-error" : undefined}
                />
              </div>

              <Button
                type="submit"
                size="lg"
                className="h-[4.25rem] w-full text-lg"
                disabled={
                  isUpdating ||
                  !displayName.trim() ||
                  displayName.trim() === (profile.name ?? "")
                }
              >
                {isUpdating ? "Saving…" : "Save name"}
              </Button>

              {updateError ? (
                <p
                  id="profile-save-error"
                  className="-mt-2 text-sm text-destructive"
                  role="alert"
                >
                  We couldn’t save your name. Try again.
                </p>
              ) : isSaved ? (
                <p className="-mt-2 text-sm font-semibold text-soft-moss" role="status">
                  Your display name has been saved.
                </p>
              ) : null}
            </form>

            <section className="rounded-2xl bg-quiet-mist p-5 sm:p-6">
              <h2 className="text-2xl">Session</h2>
              <p className="mt-2 text-lg text-muted-text">
                You can sign back in with Google.
              </p>
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="mt-4 h-[4.25rem] w-full border-divider bg-study-paper text-lg hover:bg-study-paper/70"
                onClick={() => signOut({ redirectTo: routes.signIn })}
              >
                <LogOut aria-hidden="true" />
                Sign out
              </Button>
            </section>
          </div>
        )}
      </section>
    </main>
  );
}
