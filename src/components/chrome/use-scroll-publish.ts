import { useCallback } from "react";
import type { NativeScrollEvent, NativeSyntheticEvent } from "react-native";

import {
  hasScrollSubscribers,
  useScrollStore,
} from "@/core/stores/scroll-store";

/**
 * Scroll props shared by every scrollable screen.
 *
 * The handler short-circuits while nothing reads the published offset, which
 * is the normal case — that keeps a per-frame native→JS callback off 60
 * screens without changing how any of them are written. As soon as a consumer
 * calls `acquireScrollSubscription`, publishing resumes automatically.
 */
export function useScrollPublish() {
  const setScrollY = useScrollStore((s) => s.setScrollY);

  const onScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (!hasScrollSubscribers()) return;
      setScrollY(e.nativeEvent.contentOffset.y);
    },
    [setScrollY],
  );

  // 16ms would deliver an event every frame; 100ms is well inside what any
  // show/hide-on-scroll chrome needs and costs a sixth of the bridge traffic.
  return { onScroll, scrollEventThrottle: 100 };
}
