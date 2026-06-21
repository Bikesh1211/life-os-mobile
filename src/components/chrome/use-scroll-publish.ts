import { useCallback } from "react";
import type { NativeScrollEvent, NativeSyntheticEvent } from "react-native";

import { useScrollStore } from "@/core/stores/scroll-store";

export function useScrollPublish() {
  const setScrollY = useScrollStore((s) => s.setScrollY);

  return {
    onScroll: useCallback(
      (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        setScrollY(e.nativeEvent.contentOffset.y);
      },
      [setScrollY],
    ),
    scrollEventThrottle: 16,
  };
}
