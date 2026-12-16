// Copyright (c) 2026 Milan Kucera.
// Horistum — All rights reserved.
// SPDX-License-Identifier: LicenseRef-Horistum-Proprietary

import {extraRooms} from './layouts.js';
export const WIDTH = 8;
export const HEIGHT = 9;

const spawn = { x: 4.6, y: 7.45 };
const exit = { x: 4.6, y: 1.25, r: 0.44 };

export const rooms = [
  {
    id: 'crossing', spawn, exit,
    walls: [], gaps: [{ x: 1.55, y: 4.2, w: 6.45, h: 0.8 }], hazards: []
  },
  {
    id: 'relay', spawn, exit,
    walls: [{ x: 0, y: 4.35, w: 3.7, h: 0.38 }, { x: 5.5, y: 4.35, w: 2.5, h: 0.38 }],
    door: { x: 3.7, y: 4.35, w: 1.8, h: 0.38 },
    plate: { x: 1.15, y: 6.55, w: 1.05, h: 1.05 }, gaps: [], hazards: []
  },
  {
    id: 'pulse', spawn,
    // The wider beacon can be reached along the top wall. Its southern edge
    // stays at y=1.69 so the existing straight echo shortcut keeps its target.
    exit: { x: exit.x, y: 0.9, r: 0.79 },
    walls: [], gaps: [{ x: 0, y: 4.2, w: 5.2, h: 0.8 }],
    pathArrow: { x: 6.6, y: 4.6 },
    hazards: [{ x1: 1.1, x2: 4.5, y: 2.85, period: 4.8, r: 0.30 }]
  },
  ...extraRooms
];

export function hazardPosition(hazard, time) {
  const phase = time / hazard.period % 1;
  const travel = (1 - Math.cos(phase * 2 * Math.PI)) / 2;
  return { x: hazard.x1 + (hazard.x2 - hazard.x1) * travel, y: hazard.y };
}
