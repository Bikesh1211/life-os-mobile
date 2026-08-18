import { useMemo, useState } from "react";
import { Image } from "expo-image";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ARCHIVE } from "@/modules/travel/explore/archive-room";
import { ArchiveChrome } from "@/modules/travel/explore/components/ArchiveChrome";
import { Eyebrow } from "@/modules/travel/explore/components/pieces";
import { useArchive } from "@/modules/travel/explore/queries";

/**
 * Every photograph the archive holds.
 *
 * Gathered from three places — a trip's own gallery, a place's, and the album —
 * and de-duplicated by source, which `collectPhotos` already does. A grid of
 * three because two is a scrapbook and four is a contact sheet.
 */
export default function GalleryScreen() {
  const insets = useSafeAreaInsets();
  const { archive, isLoading } = useArchive();
  const [album, setAlbum] = useState<string | undefined>();

  const albums = useMemo(() => {
    const set = new Set<string>();
    for (const photo of archive.photos) if (photo.category) set.add(photo.category);
    return [...set].sort();
  }, [archive.photos]);

  const shown = useMemo(
    () => (album ? archive.photos.filter((p) => p.category === album) : archive.photos),
    [archive.photos, album],
  );

  return (
    <ArchiveChrome eyebrow="The gallery">
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 96, gap: 14 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ gap: 6, paddingTop: 4 }}>
          <Text
            style={{
              fontSize: 26,
              fontWeight: "700",
              color: ARCHIVE.textPrimary,
              letterSpacing: -0.4,
            }}
          >
            Photographs
          </Text>
          <Text style={{ fontSize: 13, color: ARCHIVE.textMuted }}>
            {archive.photos.length} in the archive
          </Text>
        </View>

        {albums.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8 }}
          >
            {[undefined, ...albums].map((value, i) => {
              const active = album === value;
              return (
                <Pressable
                  key={value ?? `all-${i}`}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setAlbum(value)}
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: 999,
                    borderWidth: 1,
                    borderColor: active ? ARCHIVE.accent : ARCHIVE.border,
                    backgroundColor: active ? ARCHIVE.accentSubtle : "transparent",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      color: active ? ARCHIVE.accent : ARCHIVE.textMuted,
                    }}
                  >
                    {value ?? "All"}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : null}

        {isLoading ? (
          <View style={{ paddingVertical: 48, alignItems: "center" }}>
            <ActivityIndicator color={ARCHIVE.accent} />
          </View>
        ) : null}

        {!isLoading && shown.length === 0 ? (
          <View
            style={{
              padding: 22,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: ARCHIVE.border,
              backgroundColor: ARCHIVE.surface,
            }}
          >
            <Text style={{ fontSize: 14, color: ARCHIVE.textMuted }}>
              No photographs filed yet. Anything with an image URL — a trip cover, a place cover,
              the album — appears here.
            </Text>
          </View>
        ) : null}

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {shown.map((photo, i) => (
            <View key={`${photo.src}-${i}`} style={{ width: "32%" }}>
              <Image
                source={{ uri: photo.src }}
                style={{ width: "100%", aspectRatio: 1, borderRadius: 8 }}
                contentFit="cover"
                transition={180}
                accessibilityLabel={photo.title ?? photo.location ?? "Photograph"}
              />
            </View>
          ))}
        </View>

        {shown.length > 0 ? (
          <View style={{ gap: 6, marginTop: 8 }}>
            <Eyebrow>Most recent</Eyebrow>
            {shown.slice(0, 5).map((photo, i) => (
              <Text key={i} style={{ fontSize: 12, color: ARCHIVE.textMuted }}>
                {[photo.title, photo.location].filter(Boolean).join(" · ") || "Untitled"}
              </Text>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </ArchiveChrome>
  );
}
