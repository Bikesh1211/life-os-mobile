import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useChromeInsets } from "@/constants/chrome";
import { TAB_STRIP_TOTAL_HEIGHT } from "@/modules/finance/components/TabStrip";

export const FINANCE_CONTENT_PADDING = 16;

export const FINANCE_BOTTOM_GAP = 92;

export function useFinanceInsets() {
  const insets = useSafeAreaInsets();
  const { contentBottom } = useChromeInsets();
  return {
    contentTop: TAB_STRIP_TOTAL_HEIGHT + FINANCE_CONTENT_PADDING,
    contentBottom: Math.max(contentBottom + 16, FINANCE_BOTTOM_GAP + insets.bottom),
  };
}