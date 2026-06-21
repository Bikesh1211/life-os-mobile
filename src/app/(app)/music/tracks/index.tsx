import { Music2, Search } from "lucide-react-native";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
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
  useAddMusicLibrary,
  useMusicArtists,
  useMusicLibrary,
  useMusicTracks,
} from "@/modules/music/queries";
import { AlbumArt } from "@/modules/music/components/AlbumArt";

export default function MusicTracks() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();
  const [search, setSearch] = useState("");

  const tracks = useMusicTracks();
  const artists = useMusicArtists();
  const library = useMusicLibrary();
  const addLibrary = useAddMusicLibrary();

  const libraryTrackIds = useMemo(
    () => new Set((library.data ?? []).map((e) => e.trackId)),
    [library.data],
  );

  const artistMap = useMemo(
    () => new Map((artists.data ?? []).map((a) => [a.id, a])),
    [artists.data],
  );

  const filtered = useMemo(() => {
    const list = tracks.data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((t) => t.title.toLowerCase().includes(q));
  }, [tracks.data, search]);

  const bg = isDark ? "#0a0a15" : "#f9fafb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const accent = isDark ? "#60a5fa" : "#2563eb";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "#ffffff";
  const fieldBorder = isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb";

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
            refreshing={tracks.isRefetching && !tracks.isLoading}
            onRefresh={() => tracks.refetch()}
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
              Tracks
            </Text>
            <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
              {filtered.length} saved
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
              accessibilityLabel="Search tracks"
              value={search}
              onChangeText={setSearch}
              placeholder="Search tracks…"
              placeholderTextColor={muted}
              style={{ flex: 1, fontSize: 14, color: fg, padding: 0 }}
              returnKeyType="search"
            />
          </View>
        </View>

        <View style={{ paddingHorizontal: 16, gap: 12 }}>
          {tracks.isLoading ? (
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
          ) : filtered.length === 0 ? (
            <View
              style={{
                padding: 32,
                alignItems: "center",
                gap: 8,
                backgroundColor: cardBg,
                borderRadius: 12,
              }}
            >
              <Music2 size={32} color={muted} strokeWidth={1.5} />
              <Text style={{ fontSize: 14, fontWeight: "700", color: fg }}>
                {search ? "No matches" : "No tracks yet"}
              </Text>
              <Text style={{ fontSize: 12, color: muted, textAlign: "center" }}>
                {search
                  ? "Try a different keyword."
                  : "Save tracks from Explore or Search."}
              </Text>
            </View>
          ) : (
            filtered.map((t) => {
              const artist = artistMap.get(t.artistId);
              const inLibrary = libraryTrackIds.has(t.id);
              return (
                <TrackRow
                  key={t.id}
                  track={t}
                  artistName={artist?.name}
                  coverUrl={null}
                  rightAction={
                    inLibrary ? (
                      <View
                        style={{
                          paddingHorizontal: 8,
                          paddingVertical: 4,
                          borderRadius: 6,
                          backgroundColor: isDark
                            ? "rgba(34,197,94,0.15)"
                            : "rgba(22,163,74,0.10)",
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 10,
                            fontWeight: "700",
                            color: "#22c55e",
                            includeFontPadding: false,
                          }}
                        >
                          ✓ In Library
                        </Text>
                      </View>
                    ) : (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Add ${t.title} to library`}
                        onPress={() => addLibrary.mutate(t.id)}
                        hitSlop={6}
                        style={{
                          paddingHorizontal: 10,
                          paddingVertical: 5,
                          borderRadius: 6,
                          backgroundColor: isDark
                            ? `${accent}22`
                            : "rgba(37,99,235,0.10)",
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 11,
                            fontWeight: "700",
                            color: accent,
                            includeFontPadding: false,
                          }}
                        >
                          + Library
                        </Text>
                      </Pressable>
                    )
                  }
                />
              );
            })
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

const _a = AlbumArt;
