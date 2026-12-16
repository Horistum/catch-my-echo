// Copyright (c) 2026 Milan Kucera.
// Horistum — All rights reserved.
// SPDX-License-Identifier: LicenseRef-Horistum-Proprietary

import {drawActor} from './props.js';

// Keyframes use fractions of the scene duration and room tiles. The first and
// last key define an actor's time on stage. Turns are measured in revolutions.
export const at=(beat,x,y,{size=1,sx=size,sy=size,turn=0,alpha=1}={})=>
  ({beat,x,y,sx,sy,turn,alpha});
export const track=(actor,...keys)=>({actor,keys});
export const scene=(duration,...tracks)=>({duration,tracks});

export function drawStory(c,story,beat) {
  for(const {actor,keys} of story.tracks){
    const first=keys[0],last=keys[keys.length-1];
    if(beat<first.beat || beat>last.beat)continue;
    let i=1;
    while(i<keys.length-1 && beat>keys[i].beat)i++;
    const a=keys[i-1],b=keys[i],u=(beat-a.beat)/(b.beat-a.beat);
    const eased=u*u*(3-2*u);
    const mix=(from,to)=>from+(to-from)*eased;
    c.save();
    c.globalAlpha*=mix(a.alpha,b.alpha);
    c.translate(mix(a.x,b.x),mix(a.y,b.y));
    c.rotate(mix(a.turn,b.turn)*2*Math.PI);
    c.scale(mix(a.sx,b.sx),mix(a.sy,b.sy));
    drawActor(c,actor,(beat-first.beat)/(last.beat-first.beat));
    c.restore();
  }
}
export const hold=(actor,x,y,options)=>track(actor,at(0,x,y,options),at(1,x,y,options));
