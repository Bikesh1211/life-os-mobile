import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Modal,
  PanResponder,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useBookData } from "../hooks/useBookData";
import { useReaderSettings } from "../hooks/useReaderSettings";
import { READER_THEMES, THEME_ORDER } from "../reader";
import { BookPage } from "./BookPage";
import { BookToolbar } from "./BookToolbar";
import { ReaderSettingsSheet } from "./ReaderSettingsSheet";
import { SearchOverlay } from "./SearchOverlay";

/** How far a page slides in from as it turns. */
const SLIDE_DISTANCE = 90;
/** Horizontal travel that commits a swipe to a page turn. */
const SWIPE_THRESHOLD = 55;

type Props = {
  visible: boolean;
  onClose: () => void;
};

export function BookView({ visible, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { settings, update } = useReaderSettings();
  const {
    pages,
    loading,
    loadingMore,
    hasMoreYears,
    error,
    jumpToDate,
    prefetchAround,
  } = useBookData(settings.sortOrder);

  const [pageIndex, setPageIndex] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [bookmarked, setBookmarked] = useState<Set<string>>(() => new Set());

  const colors = READER_THEMES[settings.theme];
  const totalPages = pages.length;

  const turn = useMemo(() => new Animated.Value(0), []);
  const drag = useMemo(() => new Animated.Value(0), []);

  // Flipping the sort order rebuilds the book, so start again at page one.
  const [lastSort, setLastSort] = useState(settings.sortOrder);
  if (lastSort !== settings.sortOrder) {
    setLastSort(settings.sortOrder);
    setPageIndex(0);
  }

  // Pages arrive as years load, so the raw index can briefly overshoot.
  const safeIndex = totalPages === 0 ? 0 : Math.min(pageIndex, totalPages - 1);

  const paginate = useCallback(
    (direction: number) => {
      const next = safeIndex + direction;
      if (next < 0 || next >= totalPages) return;

      setPageIndex(next);
      prefetchAround(next);

      turn.setValue(direction);
      drag.setValue(0);
      Animated.spring(turn, {
        toValue: 0,
        useNativeDriver: true,
        stiffness: 350,
        damping: 35,
        mass: 1,
      }).start();
    },
    [safeIndex, totalPages, prefetchAround, turn, drag],
  );

  // Swiping is the mobile stand-in for the web reader's arrow keys. The
  // horizontal-dominance check lets vertical drags fall through to the page's
  // own scroll view.
  const responder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_e, g) =>
          Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
        onPanResponderMove: (_e, g) => drag.setValue(g.dx * 0.35),
        onPanResponderRelease: (_e, g) => {
          const committed =
            g.dx <= -SWIPE_THRESHOLD ? 1 : g.dx >= SWIPE_THRESHOLD ? -1 : 0;
          if (committed !== 0) {
            paginate(committed);
            return;
          }
          Animated.spring(drag, {
            toValue: 0,
            useNativeDriver: true,
            stiffness: 300,
            damping: 30,
          }).start();
        },
        onPanResponderTerminate: () => {
          Animated.spring(drag, {
            toValue: 0,
            useNativeDriver: true,
            stiffness: 300,
            damping: 30,
          }).start();
        },
      }),
    [drag, paginate],
  );

  useEffect(() => {
    turn.setValue(0);
    drag.setValue(0);
  }, [settings.sortOrder, turn, drag]);

  // Landing near the end of what is built pulls the next year in, so the book
  // keeps growing ahead of the reader instead of dead-ending on its last page.
  useEffect(() => {
    prefetchAround(safeIndex);
  }, [safeIndex, prefetchAround]);

  const currentPage = pages[safeIndex];
  const dateLabel = currentPage?.type === "entry" ? currentPage.dateLabel : "";

  const hasBookmark =
    currentPage?.type === "entry" &&
    currentPage.entries.some((e) => bookmarked.has(e.id));

  const toggleBookmark = useCallback(() => {
    if (currentPage?.type !== "entry") return;
    const ids = currentPage.entries.map((e) => e.id);
    setBookmarked((prev) => {
      const next = new Set(prev);
      if (ids.some((id) => next.has(id))) ids.forEach((id) => next.delete(id));
      else ids.forEach((id) => next.add(id));
      return next;
    });
  }, [currentPage]);

  const cycleTheme = useCallback(() => {
    const idx = THEME_ORDER.indexOf(settings.theme);
    update("theme", THEME_ORDER[(idx + 1) % THEME_ORDER.length]);
  }, [settings.theme, update]);

  const toggleSort = useCallback(() => {
    update("sortOrder", settings.sortOrder === "asc" ? "desc" : "asc");
  }, [settings.sortOrder, update]);

  const handleJumpToDate = useCallback(
    (date: string) => {
      const idx = jumpToDate(date);
      if (idx < 0) return;
      setPageIndex(idx);
      prefetchAround(idx);
      turn.setValue(0);
      drag.setValue(0);
    },
    [jumpToDate, prefetchAround, turn, drag],
  );

  const translateX = Animated.add(
    turn.interpolate({
      inputRange: [-1, 0, 1],
      outputRange: [-SLIDE_DISTANCE, 0, SLIDE_DISTANCE],
    }),
    drag,
  );
  const opacity = turn.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: [0, 1, 0],
  });

  return (
    <Modal
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View
        style={{
          flex: 1,
          backgroundColor: colors.bg,
          paddingTop: insets.top,
        }}
      >
        {loading ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
            <ActivityIndicator size="small" color={colors.muted} />
          </View>
        ) : error ? (
          <View
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              paddingHorizontal: 32,
            }}
          >
            <Text style={{ fontSize: 14, color: "#ef4444", textAlign: "center" }}>
              {error}
            </Text>
          </View>
        ) : (
          <Animated.View
            style={{ flex: 1, transform: [{ translateX }], opacity }}
            {...responder.panHandlers}
          >
            <BookPage
              key={safeIndex}
              page={currentPage ?? { type: "empty" }}
              theme={settings.theme}
              fontSize={settings.fontSize}
              lineHeight={settings.lineHeight}
              fontId={settings.fontId}
              pageWidth={settings.pageWidth}
            />
          </Animated.View>
        )}

        <BookToolbar
          currentPage={safeIndex}
          totalPages={totalPages}
          dateLabel={dateLabel}
          sortOrder={settings.sortOrder}
          hasBookmark={hasBookmark}
          loadingMore={loadingMore}
          hasMoreYears={hasMoreYears}
          theme={settings.theme}
          onPrev={() => paginate(-1)}
          onNext={() => paginate(1)}
          onToggleSearch={() => setSearchOpen((v) => !v)}
          onToggleSort={toggleSort}
          onToggleTheme={cycleTheme}
          onOpenSettings={() => setSettingsOpen(true)}
          onToggleBookmark={toggleBookmark}
          onClose={onClose}
        />
      </View>

      {/* Sits outside the safe-area padding so its backdrop covers the screen. */}
      <SearchOverlay
        visible={searchOpen}
        onClose={() => setSearchOpen(false)}
        pages={pages}
        onJumpToDate={handleJumpToDate}
        theme={settings.theme}
      />

      <ReaderSettingsSheet
        visible={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onChange={update}
      />
    </Modal>
  );
}
