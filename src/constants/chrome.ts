import { useSafeAreaInsets } from "react-native-safe-area-context";

export const NAVBAR_HEIGHT = 56;
export const BOTTOM_NAV_HEIGHT = 68;

export function useChromeInsets() {
  const insets = useSafeAreaInsets();
  return {
    contentTop: insets.top + NAVBAR_HEIGHT,
    contentBottom: BOTTOM_NAV_HEIGHT + insets.bottom,
  };
}
