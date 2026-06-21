import { Library, Music2, Search, Trash2 } from "lucide-react-native";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useChromeInsets } from "@/constants/chrome";
import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { MusicTabStrip } from "@/modules/music/components/MusicTabStrip";
import { TrackRow } from "@/modules/music/components/TrackRow";
import {
  useMusicLibrary,
  useMusicTracks,
  useRemoveMusicLibrary,
} from "@/modules/music/queries";
import { formatRelativeTime } from "@/modules/music/utils";

export default function MusicLibrary() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();
  const [search, setSearch] = useState("");

  const library = useMusicLibrary();
  const tracks = useMusicTracks();
  const remove = useRemoveMusicLibrary();

  const items = useMemo(() => {
    const lib = library.data ?? [];
    const trackList = tracks.data ?? [];
    const trackMap = new Map(trackList.map((t) => [t.id, t]));
    const q = search.trim().toLowerCase();
    return lib
      .map((entry) => ({
        entry,
        track: trackMap.get(entry.trackId),
      }))
      .filter((row) => {
        if (!row.track) return false;
        if (!q) return true;
        return row.track.title.toLowerCase().includes(q);
      });
  }, [library.data, tracks.data, search]);

  const bg = isDark ? "#0a0a15" : "#f9fafb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const accent = isDark ? "#22c55e" : "#16a34a";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "#ffffff";
  const fieldBorder = isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb";

  const handleRemove = (trackId: string) => {
    Alert.alert("Remove from library?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: () => remove.mutate(trackId) },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: contentTop - 8,
          paddingBottom: contentBottom + 16,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={library.isRefetching && !library.isLoading}
            onRefresh={() => library.refetch()}
            tintColor={muted}
          />
        }
        {...scroll}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 20,
            paddingBottom: 8,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 24, fontWeight: "800", color: fg, letterSpacing: -0.3 }}>
              Library
            </Text>
            <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
              {items.length} saved track{items.length !== 1 ? "s" : ""}
            </Text>
          </View>
        </View>

        <MusicTabStrip />

        <View style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 8 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              paddingHorizontal: 12,
              paddingVertical: 10,
              borderRadius: 12,
              backgroundColor: fieldBg,
              borderWidth: 1,
              borderColor: fieldBorder,
            }}
          >
            <Search size={14} color={muted} />
            <TextInput
              accessibilityLabel="Search library"
              value={search}
              onChangeText={setSearch}
              placeholder="Search your library…"
              placeholderTextColor={muted}
              style={{ flex: 1, fontSize: 14, color: fg, padding: 0 }}
              returnKeyType="search"
            />
          </View>
        </View>

        <View style={{ paddingHorizontal: 16, gap: 12 }}>
          {library.isLoading ? (
            <View
              style={{
                padding: 32,
                alignItems: "center",
                gap: 8,
                backgroundColor: cardBg,
                borderRadius: 12,
              }}
            >
              <ActivityIndicator size="small" color={muted} />
              <Text style={{ fontSize: 13, color: muted }}>Loading…</Text>
            </View>
          ) : items.length === 0 ? (
            <View
              style={{
                padding: 32,
                alignItems: "center",
                gap: 8,
                backgroundColor: cardBg,
                borderRadius: 12,
              }}
            >
              <Library size={32} color={muted} strokeWidth={1.5} />
              <Text style={{ fontSize: 14, fontWeight: "700", color: fg }}>
                No tracks saved
              </Text>
              <Text style={{ fontSize: 12, color: muted, textAlign: "center" }}>
                Add tracks to your library from the Tracks or Explore tabs.
              </Text>
            </View>
          ) : (
            items.map(({ entry, track }) => (
              track ? (
                <View key={entry.id} style={{ gap: 4 }}>
                  <TrackRow
                    track={track}
                    coverUrl={null}
                    rightAction={
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Remove from library"
                        onPress={() => handleRemove(track.id)}
                        hitSlop={6}
                        style={{ padding: 4 }}
                      >
                        <Trash2 size={14} color="#ef4444" />
                      </Pressable>
                    }
                  />
                  <Text style={{ fontSize: 10, color: muted, paddingHorizontal: 4 }}>
                    Added {formatRelativeTime(entry.addedAt)}
                  </Text>
                </View>
              ) : null
            ))
          )}
        </View>
      </ScrollView>

      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: insets.top,
          backgroundColor: bg,
        }}
      />
    </View>
  );
}
