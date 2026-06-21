import { create } from "zustand";

type ScrollStore = {
  scrollY: number;
  setScrollY: (y: number) => void;
  reset: () => void;
};

export const useScrollStore = create<ScrollStore>((set) => ({
  scrollY: 0,
  setScrollY: (y) => set({ scrollY: y }),
  reset: () => set({ scrollY: 0 }),
}));
