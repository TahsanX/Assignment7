import { create } from "zustand";
import type { SessionUser } from "@/lib/types";

interface UiState {
  user: SessionUser | null;
  mobileNavOpen: boolean;
  setUser: (user: SessionUser | null) => void;
  setMobileNavOpen: (open: boolean) => void;
}

/** Global client state: the signed-in user (hydrated from the server layout) and shell UI flags. */
export const useSessionStore = create<UiState>((set) => ({
  user: null,
  mobileNavOpen: false,
  setUser: (user) => set({ user }),
  setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),
}));
