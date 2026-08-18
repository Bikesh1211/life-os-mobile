import { useMemo } from "react";
import { Text, View } from "react-native";
import Svg, { Circle, G, Line, Path, Text as SvgText } from "react-native-svg";

import { ARCHIVE, ARCHIVE_EXPEDITION, ARCHIVE_TERRAIN } from "../archive-room";
import type { ExploredPlace } from "../expedition";

/**
 * Where you have been, plotted.
 *
 * Not a map tile service, and deliberately not: a tile layer would be a network
 * dependency, an API key and somebody else's cartography inside a room whose
 * whole character is hand-drawn. This is an equirectangular projection of the
 * coordinates the archive already holds, on a graticule — which is what a field
 * journal's map actually looks like, and it costs one SVG.
 *
 * The projection is the honest one for the job. Equirectangular distorts area
 * badly near the poles and nobody's travels are plotted for area; what matters
 * is that two places a hundred kilometres apart land near each other, and at
 * this scale they do.
 */

const W = 360;
const H = 190;

function project(lat: number, lon: number) {
  return {
    x: ((lon + 180) / 360) * W,
    y: ((90 - lat) / 180) * H,
  };
}

export function ExpeditionMap({
  places,
  route = false,
  height = 190,
}: {
  places: ExploredPlace[];
  /** Draw a line through them in order — an expedition rather than a scatter. */
  route?: boolean;
  height?: number;
}) {
  const plotted = useMemo(
    () =>
      places
        .filter(
          (p): p is ExploredPlace & { latitude: number; longitude: number } =>
            typeof p.latitude === "number" && typeof p.longitude === "number",
        )
        .map((p) => ({ ...p, ...project(p.latitude, p.longitude) })),
    [places],
  );

  if (plotted.length === 0) {
    return (
      <View
        style={{
          padding: 20,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: ARCHIVE.border,
          backgroundColor: ARCHIVE.surface,
        }}
      >
        <Text style={{ fontSize: 12.5, lineHeight: 18, color: ARCHIVE.textMuted }}>
          No coordinates recorded yet. A place with a latitude and a longitude appears on the map
          the moment it has them.
        </Text>
      </View>
    );
  }

  /* The frame is cropped to what is actually plotted, with a margin, so an
     archive of one country is not three-quarters empty ocean. */
  const pad = 26;
  const xs = plotted.map((p) => p.x);
  const ys = plotted.map((p) => p.y);
  const minX = Math.max(0, Math.min(...xs) - pad);
  const maxX = Math.min(W, Math.max(...xs) + pad);
  const minY = Math.max(0, Math.min(...ys) - pad);
  const maxY = Math.min(H, Math.max(...ys) + pad);
  const boxW = Math.max(maxX - minX, 40);
  const boxH = Math.max(maxY - minY, 24);

  const line =
    route && plotted.length > 1
      ? plotted.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(" ")
      : undefined;

  return (
    <View
      style={{
        height,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: ARCHIVE.border,
        backgroundColor: ARCHIVE.surface,
        overflow: "hidden",
      }}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox={`${minX} ${minY} ${boxW} ${boxH}`}
        preserveAspectRatio="xMidYMid meet"
      >
        {/* The graticule: ten degrees of longitude and latitude. */}
        <G opacity={0.5}>
          {Array.from({ length: 37 }, (_, i) => (i * W) / 36).map((x) => (
            <Line
              key={`v${x}`}
              x1={x}
              y1={0}
              x2={x}
              y2={H}
              stroke={ARCHIVE_TERRAIN}
              strokeWidth={0.25}
            />
          ))}
          {Array.from({ length: 19 }, (_, i) => (i * H) / 18).map((y) => (
            <Line
              key={`h${y}`}
              x1={0}
              y1={y}
              x2={W}
              y2={y}
              stroke={ARCHIVE_TERRAIN}
              strokeWidth={0.25}
            />
          ))}
          {/* The equator, drawn heavier — the one line on a map that is a fact
              rather than a convenience. */}
          <Line x1={0} y1={H / 2} x2={W} y2={H / 2} stroke={ARCHIVE.accent} strokeWidth={0.4} opacity={0.5} />
        </G>

        {line ? (
          <Path
            d={line}
            fill="none"
            stroke={ARCHIVE_EXPEDITION}
            strokeWidth={0.9}
            strokeDasharray="3 2"
            opacity={0.85}
          />
        ) : null}

        {plotted.map((p) => (
          <G key={p.id}>
            <Circle
              cx={p.x}
              cy={p.y}
              r={2.4}
              fill={p.status === "WISHLIST" ? "none" : ARCHIVE.accent}
              stroke={p.status === "WISHLIST" ? ARCHIVE.warning : ARCHIVE.accent}
              strokeWidth={0.8}
            />
            {plotted.length <= 12 ? (
              <SvgText
                x={p.x + 4}
                y={p.y + 2}
                fontSize={4}
                fill={ARCHIVE.textSecondary}
                opacity={0.85}
              >
                {p.name}
              </SvgText>
            ) : null}
          </G>
        ))}
      </Svg>
    </View>
  );
}
