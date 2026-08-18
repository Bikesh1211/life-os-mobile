import type { ReactNode } from "react";
import { useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Defs, G, Line, Path, RadialGradient, Rect, Stop } from "react-native-svg";

import { ARCHIVE, ARCHIVE_TERRAIN } from "../archive-room";

/**
 * The archive itself: lamp-light on a field desk, and the rail across the top.
 *
 * Every screen under `/travel/explore` is wrapped in this. The rail says THE
 * ADVENTURE ARCHIVE in brass before you have read a word — the same
 * announcement the reading room makes, and the model the whole cinematic system
 * was built from.
 */

/** Contours and a bearing, drawn faintly behind the desk. */
function FieldDesk() {
  const contours = [
    "M -20 90 Q 90 40 200 96 T 420 88",
    "M -20 140 Q 100 92 210 146 T 420 138",
    "M -20 196 Q 110 150 220 202 T 420 190",
  ];

  return (
    <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: 0, height: 380 }}>
      <Svg width="100%" height="100%" viewBox="0 0 400 380" preserveAspectRatio="xMidYMin slice">
        <Defs>
          <RadialGradient id="lamp" gradientUnits="userSpaceOnUse" cx={80} cy={-30} rx={320} ry={320}>
            <Stop offset="0" stopColor={ARCHIVE.accent} stopOpacity={0.15} />
            <Stop offset="0.7" stopColor={ARCHIVE.accent} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width={400} height={380} fill="url(#lamp)" />

        <G opacity={0.5}>
          {contours.map((d, i) => (
            <Path
              key={i}
              d={d}
              fill="none"
              stroke={i % 2 === 0 ? ARCHIVE.accent : ARCHIVE_TERRAIN}
              strokeWidth={i % 2 === 0 ? 1.1 : 0.8}
              opacity={i % 2 === 0 ? 0.4 : 0.5}
            />
          ))}
        </G>

        {/* A bearing in the corner, half off the edge — the map continues. */}
        <G opacity={0.35}>
          <Circle cx={352} cy={72} r={54} fill="none" stroke={ARCHIVE.accent} strokeWidth={1} />
          <Circle cx={352} cy={72} r={38} fill="none" stroke={ARCHIVE.accent} strokeWidth={0.7} opacity={0.6} />
          <Line x1={352} y1={18} x2={352} y2={126} stroke={ARCHIVE.accent} strokeWidth={0.7} />
          <Line x1={298} y1={72} x2={406} y2={72} stroke={ARCHIVE.accent} strokeWidth={0.7} />
        </G>
      </Svg>
    </View>
  );
}

export function ArchiveChrome({
  eyebrow = "The Adventure Archive",
  children,
}: {
  eyebrow?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={{ flex: 1, backgroundColor: ARCHIVE.background }}>
      <FieldDesk />

      <View
        style={{
          paddingTop: insets.top + 8,
          paddingHorizontal: 16,
          paddingBottom: 10,
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          borderBottomWidth: 1,
          borderBottomColor: ARCHIVE.border,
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
            backgroundColor: ARCHIVE.surfaceElevated,
            borderWidth: 1,
            borderColor: ARCHIVE.border,
          }}
        >
          <ChevronLeft size={19} color={ARCHIVE.accent} />
        </Pressable>

        <View style={{ width: 3, height: 14, borderRadius: 2, backgroundColor: ARCHIVE.accent }} />

        <Text
          numberOfLines={1}
          style={{
            flex: 1,
            fontSize: 11.5,
            fontWeight: "700",
            letterSpacing: 2,
            textTransform: "uppercase",
            color: ARCHIVE.accent,
          }}
        >
          {eyebrow}
        </Text>
      </View>

      {children}
    </View>
  );
}
