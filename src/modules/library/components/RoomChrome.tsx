import type { ReactNode } from "react";
import { useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Defs, RadialGradient, Rect, Stop } from "react-native-svg";

import { ROOM, ROOM_CANDLE } from "../room";

/**
 * The room itself: its ground, its light, and the rail across the top.
 *
 * Every screen under `/library` is wrapped in this, which is what makes them
 * one place rather than four screens that happen to share a palette. The rail
 * says THE LIBRARY in gold before you have read a word — that announcement is
 * most of what walking into a room feels like, and it is the thing the whole
 * cinematic system was built to give every other feature.
 */

/** Candlelight overhead, and dust in the beam. Drawn once, behind everything. */
function Candlelight() {
  return (
    <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: 0, height: 420 }}>
      <Svg width="100%" height="100%" viewBox="0 0 400 420" preserveAspectRatio="xMidYMin slice">
        <Defs>
          <RadialGradient id="candle" gradientUnits="userSpaceOnUse" cx={70} cy={-20} rx={340} ry={340}>
            <Stop offset="0" stopColor={ROOM_CANDLE} stopOpacity={0.16} />
            <Stop offset="0.7" stopColor={ROOM_CANDLE} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width={400} height={420} fill="url(#candle)" />
        {[
          [58, 96, 1.6],
          [128, 52, 1.1],
          [212, 140, 1.4],
          [301, 74, 1],
          [166, 232, 1.3],
          [268, 296, 1.1],
          [88, 318, 1.5],
        ].map(([x, y, r], i) => (
          <Circle key={i} cx={x} cy={y} r={r} fill={ROOM.accent} opacity={0.28} />
        ))}
      </Svg>
    </View>
  );
}

export function RoomChrome({
  eyebrow = "The Library",
  children,
}: {
  eyebrow?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={{ flex: 1, backgroundColor: ROOM.background }}>
      <Candlelight />

      <View
        style={{
          paddingTop: insets.top + 8,
          paddingHorizontal: 16,
          paddingBottom: 10,
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          borderBottomWidth: 1,
          borderBottomColor: ROOM.border,
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() => router.back()}
          hitSlop={8}
          style={{
            width: 34,
            height: 34,
            borderRadius: 999,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: ROOM.surfaceElevated,
            borderWidth: 1,
            borderColor: ROOM.border,
          }}
        >
          <ChevronLeft size={19} color={ROOM.accent} />
        </Pressable>

        <View style={{ width: 3, height: 14, borderRadius: 2, backgroundColor: ROOM.accent }} />

        <Text
          numberOfLines={1}
          style={{
            flex: 1,
            fontSize: 11.5,
            fontWeight: "700",
            letterSpacing: 2,
            textTransform: "uppercase",
            color: ROOM.accent,
          }}
        >
          {eyebrow}
        </Text>
      </View>

      {children}
    </View>
  );
}
