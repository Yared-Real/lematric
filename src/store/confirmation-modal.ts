"use client";

import { create } from "zustand";

export type ConfirmationModalOptions = {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "default" | "destructive";
  onConfirm: () => Promise<void> | void;
};

type ConfirmationModalState = {
  isOpen: boolean;
  isLoading: boolean;
  options: ConfirmationModalOptions | null;
  open: (options: ConfirmationModalOptions) => void;
  close: () => void;
  confirm: () => Promise<void>;
};

export const useConfirmationModal = create<ConfirmationModalState>((set, get) => ({
  isOpen: false,
  isLoading: false,
  options: null,
  open: (options) => set({ isOpen: true, isLoading: false, options }),
  close: () => {
    if (get().isLoading) return;
    set({ isOpen: false, options: null });
  },
  confirm: async () => {
    const { options, isLoading } = get();
    if (!options || isLoading) return;

    set({ isLoading: true });
    try {
      await options.onConfirm();
      set({ isOpen: false, isLoading: false, options: null });
    } catch {
      set({ isLoading: false });
    }
  },
}));
