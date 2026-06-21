import { Search, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";

import { useMoviesSearch } from "../queries";
import type { MovieMedia } from "../types";
import { MoviePoster } from "./MoviePoster";

type MediaPickerSheetProps = {
  visible: boolean;
  onClose: () => void;
  onPick: (media: MovieMedia) => void;
  initialQuery?: string;
};

export function MediaPickerSheet({
  visible,
  onClose,
  onPick,
  initialQuery = "",
}: MediaPickerSheetProps) {
  const [query, setQuery] = useState(initialQuery);
  const [type, setType] = useState<"all" | "movie" | "tv">("all");
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const search = useMoviesSearch(query, type);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset search query when picker opens
    if (visible) setQuery(initialQuery);
  }, [visible, initialQuery]);

  const cardBg = isDark ? "#14141f" : "#ffffff";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "#ffffff";
  const fieldBorder = isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "flex-end",
          }}
        >
          <Pressable
            accessibilityLabel="Dismiss"
            onPress={onClose}
            style={{ flex: 1 }}
          />
          <View
            style={{
              backgroundColor: cardBg,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              paddingTop: 8,
              maxHeight: "88%",
            }}
          >
            <View style={{ alignItems: "center", paddingVertical: 8 }}>
              <View
                style={{
                  width: 36,
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: muted,
                  opacity: 0.4,
                }}
              />
            </View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingHorizontal: 20,
                paddingVertical: 8,
              }}
            >
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "700",
                  color: fg,
                }}
              >
                Pick a movie or show
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close"
                onPress={onClose}
                hitSlop={8}
                style={{
                  padding: 6,
                  borderRadius: 999,
                  backgroundColor: isDark
                    ? "rgba(255,255,255,0.05)"
                    : "rgba(0,0,0,0.04)",
                }}
              >
                <X size={18} color={muted} />
              </Pressable>
            </View>

            <View
              style={{
                flexDirection: "row",
                gap: 6,
                paddingHorizontal: 20,
                paddingBottom: 8,
              }}
            >
              {(["all", "movie", "tv"] as const).map((t) => {
                const active = t === type;
                return (
                  <Pressable
                    key={t}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => setType(t)}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 5,
                      borderRadius: 999,
                      backgroundColor: active
                        ? isDark
                          ? "rgba(96,165,250,0.18)"
                          : "rgba(37,99,235,0.10)"
                        : isDark
                          ? "rgba(255,255,255,0.06)"
                          : "rgba(0,0,0,0.05)",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: "600",
                        color: active
                          ? isDark
                            ? "#60a5fa"
                            : "#2563eb"
                          : muted,
                      }}
                    >
                      {t === "all" ? "All" : t === "movie" ? "Movies" : "TV Shows"}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                  backgroundColor: fieldBg,
                  borderWidth: 1,
                  borderColor: fieldBorder,
                  borderRadius: 10,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                }}
              >
                <Search size={14} color={muted} />
                <TextInput
                  accessibilityLabel="Search movies or TV"
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Search by title…"
                  placeholderTextColor={muted}
                  autoFocus
                  returnKeyType="search"
                  style={{
                    flex: 1,
                    fontSize: 14,
                    color: fg,
                    padding: 0,
                  }}
                />
              </View>
            </View>

            <ScrollView
              contentContainerStyle={{ padding: 20, gap: 8, paddingTop: 4 }}
              keyboardShouldPersistTaps="handled"
            >
              {search.isLoading ? (
                <View
                  style={{
                    paddingVertical: 32,
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <ActivityIndicator size="small" color={muted} />
                  <Text style={{ fontSize: 12, color: muted }}>Searching…</Text>
                </View>
              ) : query.length < 2 ? (
                <Text
                  style={{
                    textAlign: "center",
                    color: muted,
                    fontSize: 13,
                    paddingVertical: 32,
                  }}
                >
                  Type at least 2 characters to search.
                </Text>
              ) : (search.data?.media.length ?? 0) === 0 ? (
                <Text
                  style={{
                    textAlign: "center",
                    color: muted,
                    fontSize: 13,
                    paddingVertical: 32,
                  }}
                >
                  No results.
                </Text>
              ) : (
                search.data?.media.map((m) => (
                  <Pressable
                    key={m.id}
                    accessibilityRole="button"
                    accessibilityLabel={`Select ${m.title}`}
                    onPress={() => {
                      onPick(m);
                      onClose();
                    }}
                    style={({ pressed }) => ({
                      flexDirection: "row",
                      gap: 10,
                      padding: 8,
                      borderRadius: 10,
                      backgroundColor: pressed
                        ? isDark
                          ? "rgba(255,255,255,0.04)"
                          : "rgba(0,0,0,0.03)"
                        : "transparent",
                    })}
                  >
                    <MoviePoster
                      posterPath={m.posterPath}
                      title={m.title}
                      size="sm"
                    />
                    <View style={{ flex: 1, minWidth: 0, justifyContent: "center" }}>
                      <Text
                        numberOfLines={1}
                        style={{
                          fontSize: 13,
                          fontWeight: "700",
                          color: fg,
                        }}
                      >
                        {m.title}
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={{
                          fontSize: 11,
                          color: muted,
                          fontWeight: "500",
                        }}
                      >
                        {m.mediaType === "tv" ? "TV Show" : "Movie"}
                      </Text>
                    </View>
                  </Pressable>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
