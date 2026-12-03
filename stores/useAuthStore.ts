import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User } from "@/features/auth/types/auth.types";

interface AuthState {
  user: User | null;
  token: string | null;
  setAuth: (user: User | null) => void;
  setToken: (token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      setAuth: (user: User | null) => set({ user }),
      setToken: (token: string) => set({ token }),
      logout: () => set({ user: null, token: null }),
    }),
    {
      name: "take_five_auth",
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
);
