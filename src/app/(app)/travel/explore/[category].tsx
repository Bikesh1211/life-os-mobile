import { useMemo } from "react";
import { useLocalSearchParams } from "expo-router";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ARCHIVE } from "@/modules/travel/explore/archive-room";
import { categoryForSegment } from "@/modules/travel/explore/categories";
import { ArchiveChrome } from "@/modules/travel/explore/components/ArchiveChrome";
import { ExpeditionMap } from "@/modules/travel/explore/components/ExpeditionMap";
import {
  Eyebrow,
  ExpeditionCard,
  PlaceRow,
  Rule,
} from "@/modules/travel/explore/components/pieces";
import { useArchive } from "@/modules/travel/explore/queries";

/**
 * One kind of outing.
 *
 * Both halves of the archive are filtered, not just one: an ascent is an
 * expedition *and* the places it reached, and a screen that showed only trips
 * would drop every mountain somebody walked up on a trip filed as something
 * else.
 */
export default function CategoryScreen() {
  const { category: segment } = useLocalSearchParams<{ category: string }>();
  const insets = useSafeAreaInsets();
  const { archive, isLoading } = useArchive();

  const category = categoryForSegment(segment ?? "");

  const expeditions = useMemo(
    () => (category ? archive.expeditions.filter((e) => e.category === category.key) : []),
    [archive, category],
  );
  const places = useMemo(
    () => (category ? archive.places.filter((p) => p.category === category.key) : []),
    [archive, category],
  );

  if (!category) {
    return (
      <ArchiveChrome>
        <View style={{ padding: 24 }}>
          <Text style={{ fontSize: 15, color: ARCHIVE.textSecondary }}>
            The archive keeps no such category.
          </Text>
        </View>
      </ArchiveChrome>
    );
  }

  const Icon = category.icon;
  const empty = expeditions.length === 0 && places.length === 0;

  return (
    <ArchiveChrome eyebrow={category.label}>
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 96, gap: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ gap: 8, paddingTop: 4 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <Icon size={24} color={ARCHIVE.accent} />
            <Text
              style={{
                fontSize: 26,
                fontWeight: "700",
                color: ARCHIVE.textPrimary,
                letterSpacing: -0.4,
              }}
            >
              {category.label}
            </Text>
          </View>
          <Text style={{ fontSize: 13, lineHeight: 19, color: ARCHIVE.textSecondary }}>
            {category.blurb}
          </Text>
        </View>

        {isLoading ? (
          <View style={{ paddingVertical: 48, alignItems: "center" }}>
            <ActivityIndicator color={ARCHIVE.accent} />
          </View>
        ) : null}

        {!isLoading && empty ? (
          <View
            style={{
              padding: 22,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: ARCHIVE.border,
              backgroundColor: ARCHIVE.surface,
            }}
          >
            <Text style={{ fontSize: 14, color: ARCHIVE.textMuted }}>{category.empty}</Text>
          </View>
        ) : null}

        {places.length > 0 ? <ExpeditionMap places={places} /> : null}

        {expeditions.length > 0 ? (
          <View style={{ gap: 12 }}>
            <Eyebrow>Expeditions</Eyebrow>
            {expeditions.map((expedition) => (
              <ExpeditionCard key={expedition.id} expedition={expedition} />
            ))}
          </View>
        ) : null}

        {places.length > 0 ? (
          <View style={{ gap: 10 }}>
            {expeditions.length > 0 ? <Rule /> : null}
            <Eyebrow>Places</Eyebrow>
            {places.map((place) => (
              <PlaceRow key={place.id} place={place} />
            ))}
          </View>
        ) : null}
      </ScrollView>
    </ArchiveChrome>
  );
}
