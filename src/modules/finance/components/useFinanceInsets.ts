import { useSafeAreaInsets } from "react-native-safe-area-context";

import { TAB_STRIP_TOTAL_HEIGHT } from "@/modules/finance/components/TabStrip";

export const FINANCE_CONTENT_PADDING = 16;

export const FINANCE_BOTTOM_GAP = 92;

export function useFinanceInsets() {
  const insets = useSafeAreaInsets();
  return {
    contentTop: insets.top + TAB_STRIP_TOTAL_HEIGHT + FINANCE_CONTENT_PADDING,
    contentBottom: FINANCE_BOTTOM_GAP + insets.bottom,
  };
}