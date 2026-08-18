import { useEffect, useMemo, useState } from "react";
import { AccessibilityInfo, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withRepeat,
  withTiming,
  cancelAnimation,
} from "react-native-reanimated";
import Svg, {
  Defs,
  G,
  Line,
  LinearGradient,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";

import { SCENE_FOR } from "./contexts";
import { useResolvedTheme } from "./runtime";
import { useThemeStore } from "./store";
import { DustGroup, SceneInkProvider, dustGroups } from "./scenes/elements";
import { VIEW_H, VIEW_W, scatter } from "./scenes/random";
import { SCENES } from "./scenes/scenes";

/**
 * The cinematic environment behind every screen.
 *
 * The layer stack, back to front:
 *
 *   1  the light      where the lamp is
 *   2  the drawing    the scene — shelves, ridgelines, a skyline
 *   3  the grain      the theme's own texture, under `full` atmosphere only
 *   4  the wash       a gradient to the ground colour, so prose always wins
 *
 * One absolutely-positioned view behind the whole app, painted once. It never
 * repaints on scroll, never re-mounts on navigation — the scene swaps inside it
 * — and holds no image, so a route change costs a re-render of some SVG paths
 * and nothing else.
 *
 * Three things are deliberately absent: canvas, a particle engine, and any
 * animation loop. The only motion in the entire system is a slow opacity drift
 * on dust, and it stops when the reader asks for stillness.
 */

const OPACITY: Record<string, number> = {
  minimal: 0.3,
  balanced: 0.62,
  cinematic: 1,
};

const AnimatedG = Animated.createAnimatedComponent(G);

/** Whether the reader — or their phone — has asked for stillness. */
function useStill(): boolean {
  const motion = useThemeStore((s) => s.motion);
  const ambient = useThemeStore((s) => s.ambient);
  const [systemReduced, setSystemReduced] = useState(false);

  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => alive && setSystemReduced(value))
      .catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setSystemReduced);
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);

  if (ambient === "off") return true;
  if (motion === "reduced") return true;
  if (motion === "full") return false;
  return systemReduced;
}

/**
 * One band of dust, drifting.
 *
 * The whole group's opacity is animated rather than each mote's, which is the
 * one concession this makes to the web version: twenty-six independently timed
 * circles is twenty-six driven values on the UI thread for an effect nobody
 * looks at directly.
 */
function DriftingDust({
  motes,
  delay,
  duration,
  still,
}: {
  motes: { x: number; y: number; r: number }[];
  delay: number;
  duration: number;
  still: boolean;
}) {
  const drift = useSharedValue(still ? 0.7 : 0.35);

  useEffect(() => {
    if (still) {
      cancelAnimation(drift);
      drift.value = 0.7;
      return;
    }
    drift.value = withRepeat(
      withTiming(1, { duration, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
    return () => cancelAnimation(drift);
  }, [still, duration, delay, drift]);

  const props = useAnimatedProps(() => ({ opacity: drift.value }));

  return (
    <AnimatedG animatedProps={props}>
      <DustGroup motes={motes} />
    </AnimatedG>
  );
}

/** The grain that makes a surface read as paper rather than as a fill. */
const GRAIN = scatter(20260911, 80, (rand, i) => ({
  x: -200 + i * 18 + rand() * 8,
  emphasis: i % 3 === 0,
}));

export function CinematicBackground() {
  const { context, tokens, atmosphere, contextIsRoom } = useResolvedTheme();
  const contextMode = useThemeStore((s) => s.contextMode);
  const intensity = useThemeStore((s) => s.intensity);
  const depth = useThemeStore((s) => s.depth);
  const still = useStill();
  const { width } = useWindowDimensions();

  /* A phone in portrait gets the light and the wash but not the drawing. The
     scene is the expensive half and the half that reads as clutter at 390
     points — the light is what actually carries the atmosphere, and it costs
     nothing. Anything tablet-width can afford the room it is standing in. */
  const compact = width < 700;

  const scene = useMemo(() => {
    if (!context) return undefined;
    return SCENES[SCENE_FOR[context.id] ?? "glass"]?.();
  }, [context]);

  const dust = useMemo(() => (scene?.dust ? dustGroups(scene.dust) : []), [scene]);

  if (!context || !scene || contextMode === "off") return null;

  const base = OPACITY[intensity] ?? OPACITY.balanced;
  const opacity = compact ? base * 0.55 : base;
  const accent = tokens.accent;
  const ink = tokens.textPrimary;
  const textured = depth === "full";

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity }]}>
      <Svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="xMidYMid slice"
      >
        <Defs>
          {scene.light.map((l, i) => (
            <RadialGradient
              key={`l${i}`}
              id={`light${i}`}
              gradientUnits="userSpaceOnUse"
              cx={l.x * VIEW_W}
              cy={l.y * VIEW_H}
              rx={l.r * VIEW_W * (l.wide ? 1.25 : 1)}
              ry={l.r * VIEW_W * (l.wide ? 0.55 : 1)}
            >
              <Stop offset="0" stopColor={accent} stopOpacity={l.strength} />
              <Stop offset="0.68" stopColor={accent} stopOpacity={0} />
            </RadialGradient>
          ))}

          {/* The readability wash. Always the last word: whatever the scene
              does, body copy sits on the ground colour. */}
          <LinearGradient id="wash" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={tokens.background} stopOpacity={0.4} />
            <Stop offset="0.48" stopColor={tokens.background} stopOpacity={0.66} />
            <Stop offset="1" stopColor={tokens.background} stopOpacity={0.86} />
          </LinearGradient>

          {/* Metal's vignette: the corners pulled down, so hard surfaces read
              as lit from one place rather than evenly flooded. */}
          <RadialGradient
            id="vignette"
            gradientUnits="userSpaceOnUse"
            cx={VIEW_W / 2}
            cy={VIEW_H / 2}
            rx={VIEW_W * 0.7}
            ry={VIEW_H * 1.1}
          >
            <Stop offset="0.42" stopColor="#000000" stopOpacity={0} />
            <Stop offset="1" stopColor="#000000" stopOpacity={0.42} />
          </RadialGradient>
        </Defs>

        {/* 1 — the light */}
        {scene.light.map((_, i) => (
          <Rect key={`f${i}`} x={0} y={0} width={VIEW_W} height={VIEW_H} fill={`url(#light${i})`} />
        ))}

        <SceneInkProvider value={{ ink, accent }}>
          {/* 2 — the drawing */}
          {!compact && scene.art}

          {/* 3 — the air */}
          {dust.map((motes, i) => (
            <DriftingDust
              key={i}
              motes={motes}
              delay={i * 3}
              duration={9000 + i * 2600}
              still={still}
            />
          ))}
        </SceneInkProvider>

        {/* 4 — the theme's own texture, when the reader asked for it */}
        {textured && atmosphere.family === "paper" && (
          <G opacity={Math.min(0.5, atmosphere.grain * 14)}>
            {GRAIN.map((g, i) => (
              <Line
                key={i}
                x1={g.x}
                y1={0}
                x2={g.x + VIEW_H * 0.75}
                y2={VIEW_H}
                stroke={ink}
                strokeWidth={g.emphasis ? 1.1 : 0.6}
                opacity={g.emphasis ? 0.4 : 0.22}
              />
            ))}
          </G>
        )}
        {textured && atmosphere.family === "metal" && (
          <Rect x={0} y={0} width={VIEW_W} height={VIEW_H} fill="url(#vignette)" />
        )}

        {/* 5 — the wash */}
        <Rect x={0} y={0} width={VIEW_W} height={VIEW_H} fill="url(#wash)" />
      </Svg>

      {/* A room announces itself at its edge as well as behind it: one hairline
          in the context's own accent, only when the palette actually entered
          the room. Under `tint` the application is still Life OS with a colour
          on it, and a rule claiming otherwise would be overselling. */}
      {contextIsRoom && (
        <View
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            height: 2,
            backgroundColor: accent,
            opacity: 0.5,
          }}
        />
      )}
    </View>
  );
}
