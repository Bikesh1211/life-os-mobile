import { Image } from "expo-image";
import { Link, useLocalSearchParams } from "expo-router";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ARCHIVE } from "@/modules/travel/explore/archive-room";
import { categoryFor } from "@/modules/travel/explore/categories";
import { ArchiveChrome } from "@/modules/travel/explore/components/ArchiveChrome";
import { ExpeditionMap } from "@/modules/travel/explore/components/ExpeditionMap";
import { Chip, Eyebrow, PlaceRow, Rule } from "@/modules/travel/explore/components/pieces";
import { expeditionDate } from "@/modules/travel/explore/expedition";
import { useExpedition } from "@/modules/travel/explore/queries";

/**
 * One expedition, read as a field record.
 *
 * The sections are the ones a journal actually keeps — the route, the party,
 * what was learned, what to do again, and the observations that were not prose.
 * Each is omitted entirely when it is empty: a heading with nothing under it is
 * an interface implying you failed to fill something in.
 */

function Section({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <View style={{ gap: 8 }}>
      <Eyebrow>{title}</Eyebrow>
      {items.map((item, i) => (
        <View key={i} style={{ flexDirection: "row", gap: 10 }}>
          <View
            style={{
              width: 4,
              height: 4,
              borderRadius: 2,
              backgroundColor: ARCHIVE.accent,
              marginTop: 8,
            }}
          />
          <Text style={{ flex: 1, fontSize: 13.5, lineHeight: 21, color: ARCHIVE.textSecondary }}>
            {item}
          </Text>
        </View>
      ))}
    </View>
  );
}

export default function ExpeditionScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const insets = useSafeAreaInsets();
  const { expedition, isLoading } = useExpedition(slug);

  if (isLoading) {
    return (
      <ArchiveChrome>
        <View style={{ paddingVertical: 64, alignItems: "center" }}>
          <ActivityIndicator color={ARCHIVE.accent} />
        </View>
      </ArchiveChrome>
    );
  }

  if (!expedition) {
    return (
      <ArchiveChrome>
        <View style={{ padding: 24 }}>
          <Text style={{ fontSize: 15, color: ARCHIVE.textSecondary }}>
            No expedition in the archive goes by that name.
          </Text>
        </View>
      </ArchiveChrome>
    );
  }

  const category = expedition.category ? categoryFor(expedition.category) : undefined;

  return (
    <ArchiveChrome eyebrow={`Expedition ${expedition.number}`}>
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 96, gap: 18 }}
        showsVerticalScrollIndicator={false}
      >
        {expedition.coverImage ? (
          <Image
            source={{ uri: expedition.coverImage }}
            style={{ width: "100%", aspectRatio: 16 / 9, borderRadius: 14 }}
            contentFit="cover"
            transition={220}
          />
        ) : null}

        <View style={{ gap: 8 }}>
          <Text
            style={{
              fontSize: 27,
              lineHeight: 33,
              fontWeight: "700",
              color: ARCHIVE.textPrimary,
              letterSpacing: -0.5,
            }}
          >
            {expedition.title}
          </Text>
          <Text style={{ fontSize: 14, color: ARCHIVE.textSecondary }}>
            {expedition.destination}
            {expedition.country ? `, ${expedition.country}` : ""}
          </Text>
          <Text style={{ fontSize: 12, color: ARCHIVE.textMuted }}>
            {expeditionDate(expedition)}
          </Text>

          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
            {category ? <Chip label={category.label} tone="accent" /> : null}
            {expedition.days ? <Chip label={`${expedition.days} days`} /> : null}
            {expedition.distanceKm ? <Chip label={`${expedition.distanceKm} km`} /> : null}
            {expedition.elevationM ? <Chip label={`${expedition.elevationM} m`} /> : null}
            {expedition.difficulty ? <Chip label={expedition.difficulty} /> : null}
            {expedition.transportation ? <Chip label={expedition.transportation} /> : null}
          </View>
        </View>

        {expedition.description ? (
          <Text style={{ fontSize: 14.5, lineHeight: 24, color: ARCHIVE.textSecondary }}>
            {expedition.description}
          </Text>
        ) : null}

        {expedition.storyHref ? (
          <Link href={expedition.storyHref as never} asChild>
            <Pressable
              accessibilityRole="link"
              style={{
                paddingVertical: 13,
                borderRadius: 12,
                alignItems: "center",
                backgroundColor: ARCHIVE.accent,
              }}
            >
              <Text style={{ fontSize: 14.5, fontWeight: "700", color: ARCHIVE.accentContrast }}>
                Read the story
              </Text>
            </Pressable>
          </Link>
        ) : null}

        {expedition.places.length > 0 ? (
          <View style={{ gap: 12 }}>
            <Rule />
            <Eyebrow>The route</Eyebrow>
            <ExpeditionMap places={expedition.places} route height={200} />
            {expedition.places.map((place) => (
              <PlaceRow key={place.id} place={place} />
            ))}
          </View>
        ) : null}

        {expedition.companions.length > 0 ? (
          <View style={{ gap: 8 }}>
            <Rule />
            <Eyebrow>The party</Eyebrow>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
              {expedition.companions.map((name) => (
                <Chip key={name} label={name} />
              ))}
            </View>
          </View>
        ) : null}

        {expedition.highlights.length +
          expedition.lessons.length +
          expedition.tips.length +
          expedition.fieldNotes.length >
        0 ? (
          <Rule />
        ) : null}

        <Section title="The moment" items={expedition.highlights} />
        <Section title="What it taught" items={expedition.lessons} />
        <Section title="If you go" items={expedition.tips} />
        <Section title="Field notes" items={expedition.fieldNotes} />

        {expedition.gallery.length > 0 ? (
          <View style={{ gap: 10 }}>
            <Rule />
            <Eyebrow>Photographs</Eyebrow>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {expedition.gallery.map((src) => (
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
      </ScrollView>
    </ArchiveChrome>
  );
}
