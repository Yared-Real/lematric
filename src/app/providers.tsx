"use client";

import { ConfirmationModal } from "@/components/custom/confirmation-modal";
import { Toaster } from "@/components/ui/sonner";
import { SessionProvider } from "next-auth/react";
import { TRPCProvider } from "@/trpc/client";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <TRPCProvider>
        {children}
        <ConfirmationModal />
        <Toaster position="bottom-right" richColors />
      </TRPCProvider>
    </SessionProvider>
  );
}
