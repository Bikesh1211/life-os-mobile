import { useRouter } from "expo-router";
import { Clock, CornerDownLeft, Search, X } from "lucide-react-native";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";

import {
  AVAILABLE_NAV_ITEMS,
  type FlatNavItem,
} from "@/core/navigation/registry";
import { searchNavItems } from "@/core/navigation/search";
import { useRecentRoutes } from "@/core/navigation/useRecentRoutes";
import { useAppShellStore } from "@/core/stores/app-shell-store";

type Row =
  | { kind: "header"; key: string; label: string }
  | { kind: "item"; key: string; item: FlatNavItem; matches: number[] };

export function CommandPalette() {
  const [query, setQuery] = useState("");
  const router = useRouter();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const spotlightOpen = useAppShellStore((s) => s.spotlightOpen);
  const closeSpotlight = useAppShellStore((s) => s.closeSpotlight);
  const closeDrawer = useAppShellStore((s) => s.closeDrawer);
  const inputRef = useRef<TextInput>(null);
  const { recents, remember } = useRecentRoutes();

  useEffect(() => {
    if (!spotlightOpen) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 100);
    return () => clearTimeout(timer);
  }, [spotlightOpen]);

  const bg = isDark ? "#14141f" : "#ffffff";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const hoverBg = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";
  const divider = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";
  const accent = "#3b82f6";
  const highlight = isDark ? "rgba(59,130,246,0.28)" : "rgba(59,130,246,0.18)";

  const rows = useMemo<Row[]>(() => {
    const trimmed = query.trim();

    if (!trimmed) {
      // Nothing typed yet: lead with where you have actually been.
      const recentItems = recents
        .map((route) => AVAILABLE_NAV_ITEMS.find((i) => i.route === route))
        .filter((i): i is FlatNavItem => i !== undefined);
      const recentRoutes = new Set(recentItems.map((i) => i.route));
      const rest = AVAILABLE_NAV_ITEMS.filter(
        (i) => !recentRoutes.has(i.route),
      );

      const out: Row[] = [];
      if (recentItems.length > 0) {
        out.push({ kind: "header", key: "h-recent", label: "Recent" });
        for (const item of recentItems) {
          out.push({ kind: "item", key: `r-${item.id}`, item, matches: [] });
        }
        out.push({ kind: "header", key: "h-all", label: "All pages" });
      }
      for (const item of rest) {
        out.push({ kind: "item", key: item.id, item, matches: [] });
      }
      return out;
    }

    return searchNavItems(AVAILABLE_NAV_ITEMS, trimmed).map((hit) => ({
      kind: "item" as const,
      key: hit.item.id,
      item: hit.item,
      matches: hit.matches,
    }));
  }, [query, recents]);

  const firstItem = useMemo(
    () => rows.find((row): row is Extract<Row, { kind: "item" }> => row.kind === "item"),
    [rows],
  );

  const close = useCallback(() => {
    closeSpotlight();
    setQuery("");
  }, [closeSpotlight]);

  const handleSelect = useCallback(
    (item: FlatNavItem) => {
      remember(item.route);
      close();
      closeDrawer();
      router.navigate(item.route as never);
    },
    [close, closeDrawer, router, remember],
  );

  const itemCount = rows.filter((r) => r.kind === "item").length;

  return (
    <Modal
      visible={spotlightOpen}
      transparent
      animationType="fade"
      onRequestClose={close}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <Pressable
          accessibilityLabel="Dismiss search"
          onPress={close}
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "flex-start",
            paddingTop: 80,
            paddingHorizontal: 16,
          }}
        >
          <Pressable
            onPress={() => {}}
            style={{
              backgroundColor: bg,
              borderRadius: 16,
              maxHeight: "72%",
              minHeight: 200,
              overflow: "hidden",
              boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
              elevation: 16,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingHorizontal: 16,
                paddingVertical: 12,
                borderBottomWidth: 1,
                borderBottomColor: divider,
                gap: 10,
              }}
            >
              <Search size={18} color={muted} />
              <TextInput
                ref={inputRef}
                accessibilityLabel="Search pages"
                value={query}
                onChangeText={setQuery}
                placeholder="Search pages…"
                placeholderTextColor={muted}
                returnKeyType="go"
                autoCapitalize="none"
                autoCorrect={false}
                onSubmitEditing={() => {
                  if (firstItem) handleSelect(firstItem.item);
                }}
                style={{ flex: 1, fontSize: 16, color: fg, padding: 0 }}
                selectionColor={accent}
              />
              {query.length > 0 ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Clear search"
                  onPress={() => setQuery("")}
                  hitSlop={8}
                  style={{ padding: 2 }}
                >
                  <X size={15} color={muted} />
                </Pressable>
              ) : null}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close search"
                onPress={close}
                style={{
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  borderRadius: 6,
                  backgroundColor: isDark
                    ? "rgba(255,255,255,0.06)"
                    : "rgba(0,0,0,0.05)",
                }}
              >
                <Text style={{ fontSize: 11, fontWeight: "600", color: muted }}>
                  ESC
                </Text>
              </Pressable>
            </View>

            {itemCount === 0 ? (
              <View style={{ padding: 32, alignItems: "center", gap: 6 }}>
                <Text style={{ fontSize: 14, color: fg, fontWeight: "600" }}>
                  No results
                </Text>
                <Text
                  style={{ fontSize: 12, color: muted, textAlign: "center" }}
                >
                  Nothing matches “{query.trim()}”.
                </Text>
              </View>
            ) : (
              <FlatList
                data={rows}
                keyExtractor={(row) => row.key}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ paddingVertical: 4 }}
                renderItem={({ item: row }) =>
                  row.kind === "header" ? (
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 5,
                        paddingHorizontal: 16,
                        paddingTop: 12,
                        paddingBottom: 4,
                      }}
                    >
                      {row.label === "Recent" ? (
                        <Clock size={11} color={muted} />
                      ) : null}
                      <Text
                        style={{
                          fontSize: 10,
                          fontWeight: "700",
                          letterSpacing: 1,
                          textTransform: "uppercase",
                          color: muted,
                        }}
                      >
                        {row.label}
                      </Text>
                    </View>
                  ) : (
                    <ResultRow
                      item={row.item}
                      matches={row.matches}
                      isFirst={firstItem?.key === row.key && query.trim().length > 0}
                      onPress={() => handleSelect(row.item)}
                      fg={fg}
                      muted={muted}
                      hoverBg={hoverBg}
                      highlight={highlight}
                      accent={accent}
                      isDark={isDark}
                    />
                  )
                }
              />
            )}
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function ResultRow({
  item,
  matches,
  isFirst,
  onPress,
  fg,
  muted,
  hoverBg,
  highlight,
  accent,
  isDark,
}: {
  item: FlatNavItem;
  matches: number[];
  isFirst: boolean;
  onPress: () => void;
  fg: string;
  muted: string;
  hoverBg: string;
  highlight: string;
  accent: string;
  isDark: boolean;
}) {
  const matchSet = new Set(matches);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.label}. ${item.description}`}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: 16,
        paddingVertical: 10,
        backgroundColor: pressed ? hoverBg : "transparent",
      })}
    >
      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          backgroundColor: isDark
            ? "rgba(255,255,255,0.05)"
            : "rgba(0,0,0,0.04)",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {item.icon({ size: 16, color: muted })}
      </View>

      <View style={{ flex: 1, minWidth: 0 }}>
        <Text numberOfLines={1} style={{ fontSize: 14, fontWeight: "600", color: fg }}>
          {matchSet.size === 0
            ? item.label
            : item.label.split("").map((char, index) => (
                <Text
                  key={`${item.id}-${index}`}
                  style={
                    matchSet.has(index)
                      ? { color: accent, backgroundColor: highlight }
                      : undefined
                  }
                >
                  {char}
                </Text>
              ))}
        </Text>
        <Text numberOfLines={1} style={{ fontSize: 11, color: muted, marginTop: 1 }}>
          {item.description}
        </Text>
      </View>

      {isFirst ? <CornerDownLeft size={13} color={muted} /> : null}
    </Pressable>
  );
}
