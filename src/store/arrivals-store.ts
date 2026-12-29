import { create } from 'zustand';

interface ArrivalsState {
  /** Transfers that just came in, which the lists highlight. */
  ids: string[];
  show: (ids: string[]) => void;
  clear: () => void;
}

export const useArrivalsStore = create<ArrivalsState>()((set) => ({
  ids: [],
  show: (ids) => set({ ids }),
  clear: () => set({ ids: [] }),
}));

export const useJustArrived = (transferId: string) =>
  useArrivalsStore((state) => state.ids.includes(transferId));
