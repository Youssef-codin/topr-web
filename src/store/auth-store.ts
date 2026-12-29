import { create } from 'zustand';

/** `unavailable` means portl could not be asked, so it is not known whether the user is signed in. */
export type SessionStatus = 'signed-in' | 'signed-out' | 'unavailable';

interface AuthState {
  status: SessionStatus;
  accessToken: string | null;
  signedIn: (accessToken: string) => void;
  signedOut: () => void;
  unavailable: () => void;
}

export const useAuthStore = create<AuthState>()((set) => ({
  status: 'signed-out',
  accessToken: null,
  signedIn: (accessToken) => set({ status: 'signed-in', accessToken }),
  signedOut: () => set({ status: 'signed-out', accessToken: null }),
  unavailable: () => set({ status: 'unavailable', accessToken: null }),
}));
