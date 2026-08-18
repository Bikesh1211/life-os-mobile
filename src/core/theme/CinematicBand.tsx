import { Text, View } from "react-native";

import { useResolvedTheme } from "./runtime";

/**
 * The band that tells you which room you are in.
 *
 * This is the single element that does most of the work, and the reading room
 * is why I know that: walking into the Library feels like a different place
 * before you have read a word, because the rail at the top says THE ADVENTURE
 * ARCHIVE and is drawn in that room's gold. A palette alone never does that —
 * it changes how a screen looks, not what it announces itself to be.
 *
 * So every feature gets the same courtesy: its cinematic name, a line in its
 * own voice, and the film it comes from, drawn in its own accent above the
 * screen. Four pieces of text, one hairline, no artwork.
 *
 * It renders only when the context owns the palette. Under `tint` the app is
 * still Life OS with a colour on it, and announcing "THE MISSION" over an
 * ordinary task list would be the interface making a promise the rest of the
 * screen does not keep.
 */
export function CinematicBand() {
  const { context, contextIsRoom, tokens } = useResolvedTheme();

  if (!context || !contextIsRoom) return null;

  return (
    <View
      accessible
      accessibilityRole="header"
      accessibilityLabel={`${context.title} — ${context.inspiration}`}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingHorizontal: 16,
        paddingBottom: 8,
        borderBottomWidth: 1,
        borderBottomColor: tokens.border,
      }}
    >
      <View
        style={{
          width: 3,
          height: 13,
          borderRadius: 2,
          backgroundColor: tokens.accent,
        }}
      />

      <Text
        numberOfLines={1}
        style={{
          fontSize: 11,
          fontWeight: "700",
          letterSpacing: 1.6,
          textTransform: "uppercase",
          color: tokens.accent,
        }}
      >
        {context.title}
      </Text>

      <Text
        numberOfLines={1}
        style={{
          flex: 1,
          fontSize: 12,
          fontStyle: "italic",
          color: tokens.textMuted,
        }}
      >
        {context.tagline}
      </Text>
    </View>
  );
}
