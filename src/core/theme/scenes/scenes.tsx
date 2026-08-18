import type { ReactNode } from "react";

import {
  BlueprintGrid,
  Circuitry,
  Compass,
  Contours,
  Curtain,
  DossierMarks,
  Equations,
  GothicArches,
  MarketChart,
  NodeNetwork,
  Orbits,
  PaperLines,
  Racks,
  Rain,
  Ridgeline,
  RingRopes,
  Shelves,
  Skyline,
  SoundWaves,
  StarField,
  SurveyMarks,
} from "./elements";

/**
 * The environments.
 *
 * A scene is a *place*, assembled from the element library: what is in the
 * room, where the light comes from, and what the air is like. Nineteen of them
 * cover the whole application, mapped to contexts in `contexts.ts`.
 *
 * Each returns three things — the drawing, the light, and how much dust is in
 * the air. Splitting the light out matters: it is the half that carries the
 * atmosphere and the half that costs nothing, so on a small screen the drawing
 * is dropped and the light is kept.
 */

/** A soft pool of light at a point in the scene. */
export interface SceneLight {
  /** Position, as a fraction of the scene box. */
  x: number;
  y: number;
  /** Radius, as a fraction of the scene's width. */
  r: number;
  /** Strength, 0–1, of the scene accent at the centre. */
  strength: number;
  /** Wide rather than round — a lamp overhead rather than a lamp beside you. */
  wide?: boolean;
}

export interface Scene {
  art: ReactNode;
  light: SceneLight[];
  /** Motes of dust in the beam. Zero for rooms with no beam. */
  dust: number;
}

/** `rem` on the web, as a fraction of the 1000-unit scene width. */
const pool = (x: number, y: number, rem: number, strength: number, wide = false): SceneLight => ({
  x,
  y,
  r: rem / 64,
  strength: strength / 100,
  wide,
});

export const SCENES: Record<string, () => Scene> = {
  /* ── A magical private library ─────────────────────────────────────── */
  library: () => ({
    art: <Shelves />,
    light: [pool(0.14, -0.06, 58, 16)],
    dust: 26,
  }),

  /* ── An enormous old library at night ──────────────────────────────── */
  reading: () => ({
    art: <Shelves opacity={0.42} />,
    light: [pool(0.5, -0.1, 52, 13), pool(0.86, 0.7, 34, 8)],
    dust: 18,
  }),

  /* ── An explorer's field journal ───────────────────────────────────── */
  expedition: () => ({
    art: (
      <>
        <Ridgeline />
        <Contours />
        <SurveyMarks />
        <Compass />
      </>
    ),
    light: [pool(0.18, -0.08, 50, 14), pool(0.88, 0.16, 30, 9)],
    dust: 0,
  }),

  /* ── A classified mission dossier ──────────────────────────────────── */
  dossier: () => ({
    art: (
      <>
        <BlueprintGrid opacity={0.6} />
        <DossierMarks />
      </>
    ),
    light: [pool(0.5, -0.12, 60, 11, true)],
    dust: 0,
  }),

  /* ── A high-tech engineering bench ─────────────────────────────────── */
  workshop: () => ({
    art: (
      <>
        <BlueprintGrid step={64} opacity={0.3} />
        <Circuitry />
      </>
    ),
    light: [pool(0.22, -0.08, 46, 13), pool(0.82, 0.84, 36, 9)],
    dust: 0,
  }),

  /* ── A gothic cloister under moonlight ─────────────────────────────── */
  nightfall: () => ({
    art: <GothicArches />,
    light: [pool(0.82, -0.06, 44, 15), pool(0.2, 0.88, 38, 7)],
    dust: 16,
  }),

  /* ── A dark luxury interior ────────────────────────────────────────── */
  continental: () => ({
    art: <BlueprintGrid step={110} opacity={0.22} />,
    light: [pool(0.5, 0, 48, 10, true)],
    dust: 0,
  }),

  /* ── A private Wall Street office ──────────────────────────────────── */
  exchange: () => ({
    art: (
      <>
        <MarketChart />
        <Skyline />
      </>
    ),
    light: [pool(0.5, -0.1, 56, 12, true), pool(0.12, 0.78, 34, 7)],
    dust: 0,
  }),

  /* ── Spacetime ─────────────────────────────────────────────────────── */
  spacetime: () => ({
    art: (
      <>
        <StarField />
        <Orbits />
      </>
    ),
    light: [pool(0.5, 0.22, 60, 13), pool(0.84, -0.06, 30, 8)],
    dust: 0,
  }),

  /* ── A cosmic mixtape ──────────────────────────────────────────────── */
  cosmos: () => ({
    art: (
      <>
        <StarField count={34} opacity={0.5} />
        <SoundWaves />
      </>
    ),
    light: [pool(0.28, 0.08, 46, 15), pool(0.78, 0.72, 40, 11)],
    dust: 0,
  }),

  /* ── A private cinema ──────────────────────────────────────────────── */
  cinema: () => ({
    art: <Curtain />,
    light: [pool(0.5, 0.42, 54, 14, true)],
    dust: 12,
  }),

  /* ── A digital knowledge network ───────────────────────────────────── */
  construct: () => ({
    art: <NodeNetwork />,
    light: [pool(0.5, -0.1, 56, 12, true)],
    dust: 0,
  }),

  /* ── A training room ───────────────────────────────────────────────── */
  gym: () => ({
    art: (
      <>
        <RingRopes />
        <BlueprintGrid step={96} opacity={0.18} />
      </>
    ),
    light: [pool(0.5, -0.14, 50, 12, true)],
    dust: 0,
  }),

  /* ── A cinematic city, after rain ──────────────────────────────────── */
  offworld: () => ({
    art: (
      <>
        <Skyline opacity={0.4} />
        <Rain />
      </>
    ),
    light: [pool(0.74, 0.18, 36, 15), pool(0.2, 0.44, 30, 10)],
    dust: 0,
  }),

  /* ── A box of photographs ──────────────────────────────────────────── */
  keepsake: () => ({
    art: <PaperLines />,
    light: [pool(0.22, -0.06, 46, 13)],
    dust: 14,
  }),

  /* ── An observatory, and the working that led here ─────────────────── */
  observatory: () => ({
    art: (
      <>
        <Equations />
        <StarField count={24} opacity={0.4} />
      </>
    ),
    light: [pool(0.18, -0.06, 44, 12), pool(0.8, 0.2, 30, 8)],
    dust: 0,
  }),

  /* ── A desk with papers on it ──────────────────────────────────────── */
  desk: () => ({
    art: (
      <>
        <PaperLines opacity={0.32} />
        <NodeNetwork count={14} opacity={0.26} />
      </>
    ),
    light: [pool(0.26, -0.04, 44, 12)],
    dust: 10,
  }),

  /* ── A fashion studio ──────────────────────────────────────────────── */
  atelier: () => ({
    art: <Racks />,
    light: [pool(0.5, -0.08, 52, 11, true)],
    dust: 0,
  }),

  /* ── Dark glass ────────────────────────────────────────────────────── */
  glass: () => ({
    art: <BlueprintGrid step={140} opacity={0.2} />,
    light: [pool(0.5, -0.14, 46, 9, true)],
    dust: 0,
  }),
};

export type SceneId = keyof typeof SCENES;
