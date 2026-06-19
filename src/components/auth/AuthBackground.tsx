import { useEffect } from "react";
import { Dimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

const { width, height } = Dimensions.get("window");
const LONG = Math.max(width, height);

type BlobProps = {
  size: number;
  color: string;
  opacity: number;
  startX: number;
  startY: number;
  duration: number;
  reverse?: boolean;
};

function Blob({
  size,
  color,
  opacity,
  startX,
  startY,
  duration,
  reverse = false,
}: BlobProps) {
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withRepeat(
      withTiming(1, {
        duration,
        easing: Easing.inOut(Easing.quad),
      }),
      -1,
      reverse,
    );
  }, [duration, reverse, t]);

  const animatedStyle = useAnimatedStyle(() => {
    const phase = t.value;
    const tx = Math.sin(phase * Math.PI * 2) * 40;
    const ty = Math.cos(phase * Math.PI * 2) * -30;
    const scale = 1 + Math.sin(phase * Math.PI * 2) * 0.05;
    return {
      transform: [
        { translateX: tx },
        { translateY: ty },
        { scale },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        {
          pointerEvents: "none",
        },
        {
          position: "absolute",
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          opacity,
          left: startX,
          top: startY,
        },
        animatedStyle,
      ]}
    />
  );
}

function GridOverlay({ isDark }: { isDark: boolean }) {
  const lineColor = isDark ? "rgba(255, 255, 255, 0.025)" : "rgba(0, 0, 0, 0.04)";
  const spacing = 48;
  const verticals = Math.ceil(width / spacing) + 1;
  const horizontals = Math.ceil(height / spacing) + 1;

  return (
    <View
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
      }}
    >
      {Array.from({ length: verticals }).map((_, i) => (
        <View
          key={`v-${i}`}
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: i * spacing,
            width: 1,
            backgroundColor: lineColor,
          }}
        />
      ))}
      {Array.from({ length: horizontals }).map((_, i) => (
        <View
          key={`h-${i}`}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: i * spacing,
            height: 1,
            backgroundColor: lineColor,
          }}
        />
      ))}
    </View>
  );
}

export function AuthBackground({ isDark }: { isDark: boolean }) {
  const gradientColors = isDark
    ? ["#070714", "#0a0a24", "#15082e", "#0a0a24", "#070714"]
    : ["#f0f4ff", "#e8eeff", "#f5f0ff", "#e8eeff", "#f0f4ff"];

  return (
    <View
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: gradientColors[2],
      }}
    >
      <View
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: isDark ? "#0a0a15" : "#f5f5fa",
          opacity: 0.4,
          pointerEvents: "none",
        }}
      />

      <Blob
        size={Math.min(LONG * 0.9, 500)}
        color={isDark ? "#6366f1" : "#818cf8"}
        opacity={isDark ? 0.12 : 0.18}
        startX={width - Math.min(LONG * 0.9, 500) + 100}
        startY={-150}
        duration={25000}
      />
      <Blob
        size={Math.min(LONG * 0.7, 350)}
        color={isDark ? "#8b5cf6" : "#a78bfa"}
        opacity={isDark ? 0.1 : 0.15}
        startX={-80}
        startY={height - Math.min(LONG * 0.7, 350) + 80}
        duration={20000}
        reverse
      />
      <Blob
        size={Math.min(LONG * 0.5, 250)}
        color={isDark ? "#3b82f6" : "#93c5fd"}
        opacity={isDark ? 0.08 : 0.12}
        startX={width * 0.6}
        startY={height * 0.4}
        duration={22000}
      />

      <GridOverlay isDark={isDark} />
    </View>
  );
}