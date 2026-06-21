import { Disc3, Search } from "lucide-react-native";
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
import { AlbumArt } from "@/modules/music/components/AlbumArt";
import {
  useMusicAlbums,
  useMusicArtists,
} from "@/modules/music/queries";
import { formatReleaseYear } from "@/modules/music/utils";

export default function MusicAlbums() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();
  const [search, setSearch] = useState("");

  const albums = useMusicAlbums();
  const artists = useMusicArtists();

  const artistMap = useMemo(
    () => new Map((artists.data ?? []).map((a) => [a.id, a])),
    [artists.data],
  );

  const filtered = useMemo(() => {
    const list = albums.data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((a) => a.title.toLowerCase().includes(q));
  }, [albums.data, search]);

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
            refreshing={albums.isRefetching && !albums.isLoading}
            onRefresh={() => albums.refetch()}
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
              Albums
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
              accessibilityLabel="Search albums"
              value={search}
              onChangeText={setSearch}
              placeholder="Search albums…"
              placeholderTextColor={muted}
              style={{ flex: 1, fontSize: 14, color: fg, padding: 0 }}
              returnKeyType="search"
            />
          </View>
        </View>

        <View style={{ paddingHorizontal: 16, gap: 12 }}>
          {albums.isLoading ? (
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
              <Disc3 size={32} color={muted} strokeWidth={1.5} />
              <Text style={{ fontSize: 14, fontWeight: "700", color: fg }}>
                {search ? "No matches" : "No albums saved"}
              </Text>
            </View>
          ) : (
            filtered.map((a) => {
              const artist = artistMap.get(a.artistId);
              return (
                <View
                  key={a.id}
                  style={{
                    flexDirection: "row",
                    gap: 12,
                    padding: 12,
                    borderRadius: 12,
                    backgroundColor: cardBg,
                    borderWidth: 1,
                    borderColor: border,
                  }}
                >
                  <AlbumArt url={a.coverArtUrl} title={a.title} size="lg" />
                  <View style={{ flex: 1, minWidth: 0, gap: 4, justifyContent: "center" }}>
                    <Text
                      numberOfLines={2}
                      style={{ fontSize: 14, fontWeight: "700", color: fg }}
                    >
                      {a.title}
                    </Text>
                    <Text numberOfLines={1} style={{ fontSize: 11, color: muted, fontWeight: "500" }}>
                      {artist?.name ?? "Unknown artist"} · {formatReleaseYear(a.releaseDate)}
                    </Text>
                    {a.totalTracks ? (
                      <Text style={{ fontSize: 11, color: accent, fontWeight: "700" }}>
                        {a.totalTracks} tracks
                      </Text>
                    ) : null}
                  </View>
                </View>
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
