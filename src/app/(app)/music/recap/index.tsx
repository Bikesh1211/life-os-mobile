import {
  Disc3,
  Mic2,
  Music2,
  Sparkles,
  Star,
} from "lucide-react-native";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useChromeInsets } from "@/constants/chrome";
import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { MusicTabStrip } from "@/modules/music/components/MusicTabStrip";
import { AlbumArt } from "@/modules/music/components/AlbumArt";
import { useMusicRecap } from "@/modules/music/queries";
import { formatMinutes } from "@/modules/music/utils";

export default function MusicRecap() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();
  const recap = useMusicRecap();

  const bg = isDark ? "#0a0a15" : "#f9fafb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const accent = isDark ? "#60a5fa" : "#2563eb";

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
            refreshing={recap.isRefetching && !recap.isLoading}
            onRefresh={() => recap.refetch()}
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
              Recap
            </Text>
            <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
              Your listening at a glance
            </Text>
          </View>
        </View>

        <MusicTabStrip />

        <View style={{ paddingHorizontal: 16, paddingTop: 12, gap: 12 }}>
          {recap.isLoading ? (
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
          ) : recap.data ? (
            <>
              <View
                style={{
                  padding: 18,
                  backgroundColor: cardBg,
                  borderRadius: 16,
                  borderWidth: 1,
                  borderColor: border,
                  alignItems: "center",
                }}
              >
                <Sparkles size={20} color={accent} />
                <Text
                  style={{
                    fontSize: 11,
                    color: muted,
                    fontWeight: "700",
                    textTransform: "uppercase",
                    letterSpacing: 0.6,
                    marginTop: 6,
                    includeFontPadding: false,
                  }}
                >
                  Total listening time
                </Text>
                <Text
                  style={{
                    fontSize: 36,
                    fontWeight: "800",
                    color: fg,
                    marginTop: 6,
                  }}
                >
                  {formatMinutes(recap.data.totalMinutes)}
                </Text>
                <Text
                  style={{
                    fontSize: 11,
                    color: muted,
                    marginTop: 4,
                  }}
                >
                  {recap.data.periodStart} → {recap.data.periodEnd}
                </Text>
              </View>

              {recap.data.topTracks.length > 0 ? (
                <View>
                  <Text
                    style={{
                      fontSize: 11,
                      color: muted,
                      fontWeight: "700",
                      textTransform: "uppercase",
                      letterSpacing: 0.6,
                      marginBottom: 6,
                      includeFontPadding: false,
                    }}
                  >
                    Top tracks
                  </Text>
                  <View style={{ gap: 12 }}>
                    {recap.data.topTracks.slice(0, 5).map((t, i) => (
                      <View
                        key={t.id}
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
                        <View
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: 14,
                            backgroundColor: isDark ? `${accent}22` : "rgba(37,99,235,0.12)",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Text style={{ fontSize: 14, fontWeight: "800", color: accent }}>
                            {i + 1}
                          </Text>
                        </View>
                        <AlbumArt url={null} title={t.title} size="md" />
                        <View style={{ flex: 1, justifyContent: "center" }}>
                          <Text
                            numberOfLines={1}
                            style={{ fontSize: 13, fontWeight: "700", color: fg }}
                          >
                            {t.title}
                          </Text>
                          <Text
                            numberOfLines={1}
                            style={{ fontSize: 11, color: muted }}
                          >
                            {t.playCount} plays
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              ) : null}

              {recap.data.topArtists.length > 0 ? (
                <View>
                  <Text
                    style={{
                      fontSize: 11,
                      color: muted,
                      fontWeight: "700",
                      textTransform: "uppercase",
                      letterSpacing: 0.6,
                      marginBottom: 6,
                      includeFontPadding: false,
                    }}
                  >
                    Top artists
                  </Text>
                  <View style={{ gap: 12 }}>
                    {recap.data.topArtists.slice(0, 5).map((a, i) => (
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
                        <View
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: 14,
                            backgroundColor: isDark ? `${accent}22` : "rgba(37,99,235,0.12)",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Text style={{ fontSize: 14, fontWeight: "800", color: accent }}>
                            {i + 1}
                          </Text>
                        </View>
                        <AlbumArt url={a.imageUrl} title={a.name} size="md" />
                        <View style={{ flex: 1, justifyContent: "center" }}>
                          <Text
                            numberOfLines={1}
                            style={{ fontSize: 13, fontWeight: "700", color: fg }}
                          >
                            {a.name}
                          </Text>
                          <Text
                            numberOfLines={1}
                            style={{ fontSize: 11, color: muted }}
                          >
                            {a.playCount} plays
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              ) : null}

              {recap.data.topGenres.length > 0 ? (
                <View
                  style={{
                    padding: 14,
                    backgroundColor: cardBg,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: border,
                    gap: 8,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      color: muted,
                      fontWeight: "700",
                      textTransform: "uppercase",
                      letterSpacing: 0.6,
                      includeFontPadding: false,
                    }}
                  >
                    Top genres
                  </Text>
                  {recap.data.topGenres.slice(0, 8).map((g) => (
                    <View
                      key={g.genre}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <Text
                        numberOfLines={1}
                        style={{ flex: 1, fontSize: 13, color: fg, textTransform: "capitalize" }}
                      >
                        {g.genre}
                      </Text>
                      <View
                        style={{
                          width: 80,
                          height: 6,
                          borderRadius: 3,
                          backgroundColor: isDark ? "rgba(255,255,255,0.06)" : "#f3f4f6",
                          overflow: "hidden",
                        }}
                      >
                        <View
                          style={{
                            height: "100%",
                            width: `${Math.min(100, (g.count / (recap.data.topGenres[0]?.count ?? 1)) * 100)}%`,
                            backgroundColor: accent,
                          }}
                        />
                      </View>
                      <Text style={{ fontSize: 11, color: muted, fontWeight: "700", minWidth: 32, textAlign: "right" }}>
                        {g.count}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : null}

              {recap.data.topMoods.length > 0 ? (
                <View
                  style={{
                    padding: 14,
                    backgroundColor: cardBg,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: border,
                    gap: 8,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      color: muted,
                      fontWeight: "700",
                      textTransform: "uppercase",
                      letterSpacing: 0.6,
                      includeFontPadding: false,
                    }}
                  >
                    Top moods
                  </Text>
                  {recap.data.topMoods.slice(0, 6).map((m) => (
                    <View
                      key={m.mood}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <Text
                        numberOfLines={1}
                        style={{ flex: 1, fontSize: 13, color: fg, textTransform: "capitalize" }}
                      >
                        {m.mood}
                      </Text>
                      <Text style={{ fontSize: 12, color: muted, fontWeight: "700" }}>
                        {m.count}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : null}
            </>
          ) : (
            <View
              style={{
                padding: 32,
                alignItems: "center",
                gap: 8,
                backgroundColor: cardBg,
                borderRadius: 12,
              }}
            >
              <Text style={{ fontSize: 14, fontWeight: "700", color: fg }}>
                No recap data
              </Text>
            </View>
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

const _d = Disc3;
const _m = Mic2;
const _t = Music2;
const _s = Star;
