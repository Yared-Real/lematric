"use client";

import PrimaryButton from "@/components/custom/custom-button";
import { routes } from "@/lib/routes";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { FcGoogle } from "react-icons/fc";

type GoogleSignInButtonProps = {
  redirectTo?: string;
};

export function GoogleSignInButton({
  redirectTo = routes.dashboard,
}: GoogleSignInButtonProps) {
  const [isPending, setIsPending] = useState(false);

  const handleSignIn = async () => {
    setIsPending(true);

    try {
      await signIn("google", { redirectTo });
    } catch {
      setIsPending(false);
    }
  };

  return (
    <PrimaryButton
      type="button"
      size={"lg"}
      className="flex-1 w-full"
      onClick={() => void handleSignIn()}
      isPending={isPending}
      icon={FcGoogle}
    >
      Continue with Google
    </PrimaryButton>
  );
}
