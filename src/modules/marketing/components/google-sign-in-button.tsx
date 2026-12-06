"use client";

import { signIn } from "next-auth/react";
import { FcGoogle } from "react-icons/fc";

export function GoogleSignInButton() {
  return (
    <button
      type="button"
      onClick={() => void signIn("google")}
      className="flex min-h-16 w-full items-center justify-center gap-3 rounded-xl bg-step-lime px-6 py-4 text-base font-semibold text-exam-ink shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-soft-moss active:translate-y-0 sm:text-lg"
    >
      <FcGoogle size={32} />
      <span>Continue with Google</span>
    </button>
  );
}
