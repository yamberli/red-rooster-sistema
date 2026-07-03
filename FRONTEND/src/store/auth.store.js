import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set) => ({
      user:        null,
      accessToken: null,

      login:  (user, accessToken) => set({ user, accessToken }),
      logout: ()                  => set({ user: null, accessToken: null }),
    }),
    {
      name:       'rr-auth',
      partialize: (s) => ({ user: s.user, accessToken: s.accessToken }),
    }
  )
);

export const useUser   = () => useAuthStore((s) => s.user);
export const useIsAuth = () => useAuthStore((s) => !!s.accessToken);
export const useIsAdmin = () => useAuthStore((s) => s.user?.rol === 'admin');
