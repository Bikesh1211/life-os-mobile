import { useMemo } from "react";
import { Image } from "expo-image";
import { Link, useLocalSearchParams } from "expo-router";
import { ExternalLink, Star } from "lucide-react-native";
import { ActivityIndicator, Linking, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ARCHIVE } from "@/modules/travel/explore/archive-room";
import { categoryFor } from "@/modules/travel/explore/categories";
import { ArchiveChrome } from "@/modules/travel/explore/components/ArchiveChrome";
import { ExpeditionMap } from "@/modules/travel/explore/components/ExpeditionMap";
import { Chip, Eyebrow, PlaceRow, Rule } from "@/modules/travel/explore/components/pieces";
import { nearbyPlaces, placeDate } from "@/modules/travel/explore/expedition";
import { usePlace } from "@/modules/travel/explore/queries";

/**
 * One place.
 *
 * A visited place and a planned one are the same record at two moments, so this
 * is one screen rather than two: the planning fields — why it was wanted, which
 * season, what it would cost — stay visible after it has been reached, because
 * throwing them away at the moment it comes true would be the archive losing
 * the only part of a plan worth keeping.
 */
export default function PlaceScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const insets = useSafeAreaInsets();
  const { place, archive, isLoading } = usePlace(slug);

  const nearby = useMemo(
    () => (place ? nearbyPlaces(place, archive.places, 3) : []),
    [place, archive.places],
  );

  if (isLoading) {
    return (
      <ArchiveChrome>
        <View style={{ paddingVertical: 64, alignItems: "center" }}>
          <ActivityIndicator color={ARCHIVE.accent} />
        </View>
      </ArchiveChrome>
    );
  }

  if (!place) {
    return (
      <ArchiveChrome>
        <View style={{ padding: 24 }}>
          <Text style={{ fontSize: 15, color: ARCHIVE.textSecondary }}>
            No place in the archive goes by that name.
          </Text>
        </View>
      </ArchiveChrome>
    );
  }

  const planned = place.status === "WISHLIST";
  const category = place.category ? categoryFor(place.category) : undefined;

  return (
    <ArchiveChrome eyebrow={planned ? "On the list" : "Visited"}>
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 96, gap: 18 }}
        showsVerticalScrollIndicator={false}
      >
        {place.coverImage ? (
          <Image
            source={{ uri: place.coverImage }}
            style={{ width: "100%", aspectRatio: 16 / 9, borderRadius: 14 }}
            contentFit="cover"
            transition={220}
          />
        ) : null}

        <View style={{ gap: 8 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Text
              style={{
                flex: 1,
                fontSize: 26,
                lineHeight: 32,
                fontWeight: "700",
                color: ARCHIVE.textPrimary,
                letterSpacing: -0.5,
              }}
            >
              {place.name}
            </Text>
            {place.isFavorite ? <Star size={19} color={ARCHIVE.accent} fill={ARCHIVE.accent} /> : null}
          </View>

          <Text style={{ fontSize: 14, color: ARCHIVE.textSecondary }}>
            {[place.city, place.country].filter(Boolean).join(", ")}
          </Text>

          <Text style={{ fontSize: 12, color: planned ? ARCHIVE.warning : ARCHIVE.textMuted }}>
            {planned ? "Not reached yet" : placeDate(place)}
          </Text>

          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
            {category ? <Chip label={category.label} tone="accent" /> : null}
            {place.elevation ? <Chip label={`${place.elevation} m`} /> : null}
            {place.rating ? <Chip label={`${place.rating}/5`} /> : null}
            {place.difficulty ? <Chip label={place.difficulty} /> : null}
            {place.priority ? <Chip label={place.priority} /> : null}
            {place.bestSeason ? <Chip label={place.bestSeason} /> : null}
            {place.plannedYear ? <Chip label={String(place.plannedYear)} /> : null}
            {place.tags.map((tag) => (
              <Chip key={tag} label={tag} />
            ))}
          </View>
        </View>

        {place.description ? (
          <Text style={{ fontSize: 14.5, lineHeight: 24, color: ARCHIVE.textSecondary }}>
            {place.description}
          </Text>
        ) : null}

        {place.why ? (
          <View style={{ gap: 8 }}>
            <Eyebrow>Why here</Eyebrow>
            <Text
              style={{
                fontSize: 14,
                lineHeight: 23,
                fontStyle: "italic",
                color: ARCHIVE.textPrimary,
                paddingLeft: 12,
                borderLeftWidth: 2,
                borderLeftColor: ARCHIVE.borderStrong,
              }}
            >
              {place.why}
            </Text>
          </View>
        ) : null}

        {place.companions.length > 0 ? (
          <View style={{ gap: 8 }}>
            <Eyebrow>With</Eyebrow>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
              {place.companions.map((name) => (
                <Chip key={name} label={name} />
              ))}
            </View>
          </View>
        ) : null}

        {typeof place.latitude === "number" && typeof place.longitude === "number" ? (
          <View style={{ gap: 10 }}>
            <Rule />
            <Eyebrow>Where</Eyebrow>
            <ExpeditionMap places={[place]} height={170} />
            {place.mapsUrl ? (
              <Pressable
                accessibilityRole="link"
                onPress={() => Linking.openURL(place.mapsUrl!).catch(() => undefined)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 7,
                  paddingVertical: 11,
                  borderRadius: 11,
                  borderWidth: 1,
                  borderColor: ARCHIVE.border,
                }}
              >
                <ExternalLink size={15} color={ARCHIVE.accent} />
                <Text style={{ fontSize: 13, fontWeight: "600", color: ARCHIVE.accent }}>
                  Open in maps
                </Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}

        {place.tripSlug ? (
          <View style={{ gap: 10 }}>
            <Rule />
            <Eyebrow>Reached on</Eyebrow>
            <Link href={`/travel/explore/expeditions/${place.tripSlug}` as never} asChild>
              <Pressable
                accessibilityRole="link"
                style={{
                  padding: 14,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: ARCHIVE.border,
                  backgroundColor: ARCHIVE.surface,
                }}
              >
                <Text style={{ fontSize: 14, fontWeight: "700", color: ARCHIVE.textPrimary }}>
                  {place.tripTitle}
                </Text>
              </Pressable>
            </Link>
          </View>
        ) : null}

        {place.gallery.length > 0 ? (
          <View style={{ gap: 10 }}>
            <Rule />
            <Eyebrow>Photographs</Eyebrow>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {place.gallery.map((src) => (
                <Image
                  key={src}
                  source={{ uri: src }}
                  style={{ width: "48%", aspectRatio: 1, borderRadius: 10 }}
                  contentFit="cover"
                  transition={180}
                />
              ))}
            </View>
          </View>
        ) : null}

        {nearby.length > 0 ? (
          <View style={{ gap: 10 }}>
            <Rule />
            <Eyebrow>Nearby</Eyebrow>
            {nearby.map(({ place: other, km }) => (
              <View key={other.id} style={{ gap: 4 }}>
                <PlaceRow place={other} />
                <Text style={{ fontSize: 11, color: ARCHIVE.textMuted, paddingLeft: 4 }}>
                  {km < 1 ? "Under a kilometre away" : `${Math.round(km)} km away`}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </ArchiveChrome>
  );
}
