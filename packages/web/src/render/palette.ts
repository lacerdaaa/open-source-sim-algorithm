import type { Zone } from '@city-sim/engine';

export const COLORS = {
  background: 0x1b1d23,
  grass: 0x7fb35a,
  grassAlt: 0x77ab53,
  grassLocked: 0x3a4a35,
  gridLine: 0x5f8f45,
  road: 0x4a4d55,
  roadBroken: 0x7a4a3a,
  roadMarking: 0xe8d9a8,
  highway: 0x34363c,
  chunkBorder: 0xffffff,
  hover: 0xffffff,
  previewOk: 0x7fd3ff,
  previewBad: 0xff6b6b,
  buyable: 0xffd166,
  smoke: 0xd6d3cc,
} as const;

/** Top, left and right face colors per sector, plus the painted-but-empty lot color. */
export const ZONE_COLORS: Record<Zone, { top: number; left: number; right: number; lot: number }> = {
  R: { top: 0xa6d672, left: 0x6fa34a, right: 0x4f7d33, lot: 0xcfe3a8 },
  C: { top: 0x8cc2f0, left: 0x4b8fd1, right: 0x2f6aa3, lot: 0xb3d4f2 },
  I: { top: 0xf2b45a, left: 0xc98a2c, right: 0x93621a, lot: 0xeccb93 },
};

/** Building height in pixels per density level. */
export const HEIGHT_PER_DENSITY: Record<Zone, number> = { R: 9, C: 15, I: 8 };

/** Preview tint per tool. */
export const TOOL_COLORS = {
  inspect: 0xffffff,
  road: 0x9aa0ab,
  R: ZONE_COLORS.R.top,
  C: ZONE_COLORS.C.top,
  I: ZONE_COLORS.I.top,
  bulldoze: 0xff6b6b,
  land: 0xffd166,
} as const;
