// Copyright (c) 2026 Milan Kucera.
// Horistum — All rights reserved.
// SPDX-License-Identifier: LicenseRef-Horistum-Proprietary

import {endings} from './endings.js';

// Keep the last half-deck off limits even across the shuffle boundary.
export class EndingDeck {
  constructor(saved={}) {
    this.history={};
    for(const [pool,ids] of Object.entries(endings)){
      const clean=list=>[...new Set((Array.isArray(list)?list:[]).filter(id=>ids.includes(id)))];
      this.history[pool]={
        seen:clean(saved?.[pool]?.seen),
        recent:clean(saved?.[pool]?.recent).slice(-Math.floor(ids.length/2))
      };
    }
  }

  next(mode,reason,random=Math.random) {
    if(mode!=='won' && !(mode==='failed' && ['gap','hazard'].includes(reason)))return null;
    const ids=endings[mode], bag=this.history[mode];
    if(bag.seen.length===ids.length)bag.seen=[];
    const unseen=ids.filter(id=>!bag.seen.includes(id));
    const eligible=unseen.filter(id=>!bag.recent.includes(id));
    // A repaired save may contain a recent history inconsistent with its cycle.
    const options=eligible.length?eligible:unseen;
    const pick=options[Math.floor(random()*options.length)];
    bag.seen.push(pick);
    bag.recent=[...bag.recent,pick].slice(-Math.floor(ids.length/2));
    return pick;
  }
}
