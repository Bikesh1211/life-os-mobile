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

/**
 * Whether anything is currently reading `scrollY`.
 *
 * Sixty screens spread `useScrollPublish()` onto their ScrollView, and the
 * handler it returns crosses the native bridge on every scroll frame. Today
 * nothing subscribes to the published value, so that traffic buys nothing —
 * this lets the publisher stay dormant until a consumer actually appears.
 */
export function hasScrollSubscribers(): boolean {
  return subscriberCount > 0;
}

let subscriberCount = 0;

/** Call from a component that intends to read `scrollY`. */
export function acquireScrollSubscription(): () => void {
  subscriberCount += 1;
  return () => {
    subscriberCount -= 1;
  };
}
