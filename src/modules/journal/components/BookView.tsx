import { useCallback, useState } from "react";
import {
  Modal,
  Pressable,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BookPage, READER_THEMES, type ReaderTheme } from "./BookPage";
import { BookToolbar } from "./BookToolbar";
import { SearchOverlay } from "./SearchOverlay";
import { useBookData } from "../hooks/useBookData";
import type { JournalEntry } from "../types";

const THEME_ORDER: ReaderTheme[] = ["light", "sepia", "dark", "oled", "paper", "cream"];

type Props = {
  visible: boolean;
  onClose: () => void;
  entries: JournalEntry[];
};

export function BookView({ visible, onClose, entries }: Props) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const insets = useSafeAreaInsets();

  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [pageIndex, setPageIndex] = useState(0);
  const [theme, setTheme] = useState<ReaderTheme>("sepia");
  const [fontSize] = useState(16);
  const [lineHeight] = useState(1.8);
  const [searchOpen, setSearchOpen] = useState(false);
  const [bookmarkedPages, setBookmarkedPages] = useState<Set<string>>(new Set());

  const { pages, jumpToDate } = useBookData(entries, sortOrder);
  const totalPages = pages.length;

  const currentPage = pages[pageIndex];
  const dateLabel = currentPage?.type === "entry" ? currentPage.dateLabel : "";

  const paginate = useCallback((direction: number) => {
    setPageIndex((prev) => {
      const next = prev + direction;
      if (next < 0 || next >= totalPages) return prev;
      return next;
    });
  }, [totalPages]);

  const cycleTheme = useCallback(() => {
    setTheme((prev) => {
      const idx = THEME_ORDER.indexOf(prev);
      return THEME_ORDER[(idx + 1) % THEME_ORDER.length];
    });
  }, []);

  const toggleSort = useCallback(() => {
    setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    setPageIndex(0);
  }, []);

  const toggleBookmark = useCallback(() => {
    if (!currentPage || currentPage.type !== "entry") return;
    setBookmarkedPages((prev) => {
      const next = new Set(prev);
      const key = currentPage.date;
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, [currentPage]);

  const handleJumpToDate = useCallback(
    (date: string) => {
      const idx = jumpToDate(date);
      if (idx >= 0) setPageIndex(idx);
    },
    [jumpToDate],
  );

  const colors = READER_THEMES[theme];

  return (
    <Modal visible={visible} animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
        <BookPage
          page={currentPage ?? { type: "empty" }}
          theme={theme}
          fontSize={fontSize}
          lineHeight={lineHeight}
        />
        <BookToolbar
          currentPage={pageIndex}
          totalPages={totalPages}
          dateLabel={dateLabel}
          sortOrder={sortOrder}
          hasBookmark={currentPage?.type === "entry" && bookmarkedPages.has(currentPage.date)}
          onPrev={() => paginate(-1)}
          onNext={() => paginate(1)}
          onToggleSearch={() => setSearchOpen((v) => !v)}
          onToggleSort={toggleSort}
          onToggleTheme={cycleTheme}
          onToggleBookmark={toggleBookmark}
          onClose={onClose}
        />
      </View>

      <SearchOverlay
        visible={searchOpen}
        onClose={() => setSearchOpen(false)}
        pages={pages.filter((p): p is { type: "entry"; date: string; dateLabel: string; entries: JournalEntry[] } =>
          p.type === "entry"
        )}
        onJumpToDate={handleJumpToDate}
      />
    </Modal>
  );
}