import { create } from "zustand";

type AppShellState = {
  drawerOpen: boolean;
  toggleDrawer: () => void;
  closeDrawer: () => void;
  setDrawerOpen: (v: boolean) => void;
};

export const useAppShellStore = create<AppShellState>((set) => ({
  drawerOpen: false,
  toggleDrawer: () => set((s) => ({ drawerOpen: !s.drawerOpen })),
  closeDrawer: () => set({ drawerOpen: false }),
  setDrawerOpen: (v) => set({ drawerOpen: v }),
}));