import { Image } from "expo-image";
import { Link } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { ARCHIVE } from "../archive-room";
import { categoryFor } from "../categories";
import { expeditionDate, placeDate, type Expedition, type ExploredPlace } from "../expedition";

/**
 * The small parts every Explore screen is built from.
 *
 * Kept together because they are one vocabulary rather than five components:
 * a card, a chip, a stat and a rule, all drawn in the archive's brass. Splitting
 * them across five files would make the room's visual language five imports
 * instead of one.
 */

/** A label in the archive's register: small, spaced, brass. */
export function Eyebrow({ children }: { children: string }) {
  return (
    <Text
      style={{
        fontSize: 10,
        letterSpacing: 1.6,
        textTransform: "uppercase",
        fontWeight: "700",
        color: ARCHIVE.accent,
      }}
    >
      {children}
    </Text>
  );
}

export function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <View style={{ flexGrow: 1, flexBasis: "28%", gap: 2 }}>
      <Text style={{ fontSize: 21, fontWeight: "700", color: ARCHIVE.accent }}>{value}</Text>
      <Text
        style={{
          fontSize: 9.5,
          letterSpacing: 1.1,
          textTransform: "uppercase",
          color: ARCHIVE.textMuted,
        }}
      >
        {label}
      </Text>
    </View>
  );
}

export function Chip({ label, tone = "muted" }: { label: string; tone?: "muted" | "accent" }) {
  return (
    <View
      style={{
        paddingHorizontal: 9,
        paddingVertical: 4,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: tone === "accent" ? ARCHIVE.accent : ARCHIVE.border,
        backgroundColor: tone === "accent" ? ARCHIVE.accentSubtle : "transparent",
      }}
    >
      <Text
        style={{
          fontSize: 11,
          color: tone === "accent" ? ARCHIVE.accent : ARCHIVE.textMuted,
        }}
      >
        {label}
      </Text>
    </View>
  );
}

export function Card({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href as never} asChild>
      <Pressable
        accessibilityRole="link"
        style={{
          borderRadius: 16,
          borderWidth: 1,
          borderColor: ARCHIVE.border,
          backgroundColor: ARCHIVE.surface,
          overflow: "hidden",
        }}
      >
        {children}
      </Pressable>
    </Link>
  );
}

/**
 * An expedition, as a card.
 *
 * The number leads — `007` in brass — because the archive is a chronology
 * before it is a list, and the number is the one thing that says so at a
 * glance.
 */
export function ExpeditionCard({ expedition }: { expedition: Expedition }) {
  const category = expedition.category ? categoryFor(expedition.category) : undefined;

  return (
    <Card href={`/travel/explore/expeditions/${expedition.slug}`}>
      {expedition.coverImage ? (
        <Image
          source={{ uri: expedition.coverImage }}
          style={{ width: "100%", aspectRatio: 16 / 9 }}
          contentFit="cover"
          transition={200}
        />
      ) : null}

      <View style={{ padding: 15, gap: 7 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Text style={{ fontSize: 11, fontWeight: "700", letterSpacing: 1.4, color: ARCHIVE.accent }}>
            {expedition.number}
          </Text>
          <Text style={{ fontSize: 11, color: ARCHIVE.textMuted }}>
            {expeditionDate(expedition)}
          </Text>
        </View>

        <Text style={{ fontSize: 17, fontWeight: "700", color: ARCHIVE.textPrimary }}>
          {expedition.title}
        </Text>

        <Text style={{ fontSize: 12.5, color: ARCHIVE.textSecondary }}>
          {expedition.destination}
          {expedition.country ? `, ${expedition.country}` : ""}
        </Text>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 3 }}>
          {category ? <Chip label={category.label} tone="accent" /> : null}
          {expedition.days ? <Chip label={`${expedition.days} days`} /> : null}
          {expedition.distanceKm ? <Chip label={`${expedition.distanceKm} km`} /> : null}
          {expedition.places.length > 0 ? (
            <Chip label={`${expedition.places.length} stops`} />
          ) : null}
        </View>
      </View>
    </Card>
  );
}

/** A place, as a row. Smaller than an expedition because there are more of them. */
export function PlaceRow({ place }: { place: ExploredPlace }) {
  const planned = place.status === "WISHLIST";

  return (
    <Card href={`/travel/explore/places/${place.slug}`}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 14 }}>
        {place.coverImage ? (
          <Image
            source={{ uri: place.coverImage }}
            style={{ width: 52, height: 52, borderRadius: 10 }}
            contentFit="cover"
            transition={180}
          />
        ) : (
          <View
            style={{
              width: 52,
              height: 52,
              borderRadius: 10,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: ARCHIVE.surfaceElevated,
              borderWidth: 1,
              borderColor: ARCHIVE.border,
            }}
          >
            <Text style={{ fontSize: 16, color: ARCHIVE.accent }}>
              {place.name.slice(0, 1).toUpperCase()}
            </Text>
          </View>
        )}

        <View style={{ flex: 1, gap: 3 }}>
          <Text numberOfLines={1} style={{ fontSize: 15, fontWeight: "700", color: ARCHIVE.textPrimary }}>
            {place.name}
          </Text>
          <Text numberOfLines={1} style={{ fontSize: 12, color: ARCHIVE.textMuted }}>
            {[place.city, place.country].filter(Boolean).join(", ")}
          </Text>
          <Text style={{ fontSize: 11, color: planned ? ARCHIVE.warning : ARCHIVE.textMuted }}>
            {planned ? "On the list" : placeDate(place)}
          </Text>
        </View>
      </View>
    </Card>
  );
}

/** The hairline between sections, with the archive's own ornament. */
export function Rule() {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginVertical: 4 }}>
      <View style={{ flex: 1, height: 1, backgroundColor: ARCHIVE.border }} />
      <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: ARCHIVE.accent, opacity: 0.6 }} />
      <View style={{ flex: 1, height: 1, backgroundColor: ARCHIVE.border }} />
    </View>
  );
}
