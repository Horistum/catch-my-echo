// Copyright (c) 2026 Milan Kucera.
// Horistum — All rights reserved.
// SPDX-License-Identifier: LicenseRef-Horistum-Proprietary

import {targets} from './targets.js';

export function roomScore(id, distance, seconds) {
  const [routeTarget,timeTarget]=targets[id];
  if(!Number.isFinite(distance) || distance<=0 || !Number.isFinite(seconds) || seconds<=0)
    throw new RangeError('A finished run requires positive distance and time.');
  const points=Math.round(500*(routeTarget/distance + timeTarget/seconds));
  return {points,distance,seconds};
}
