// Copyright (c) 2026 Milan Kucera.
// Horistum — All rights reserved.
// SPDX-License-Identifier: LicenseRef-Horistum-Proprietary

// Controller for replaying candidate scoring routes using the real 60 Hz engine.
import {groundRoute} from './ground-route.mjs';
import {Game} from '../app/src/main/assets/engine.js';
import {rooms} from '../app/src/main/assets/rooms.js';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

const routeFile = new URL('./score-routes.json',import.meta.url);
const targetsFile = new URL('../app/src/main/assets/targets.js',import.meta.url);
const metricNames = ['distance','seconds'];
const active = g => g.mode==='record' || g.mode==='play';

function ticks(g,n,x=0,y=0) {
  for(let i=0;i<n && active(g);i++) g.step(x,y);
}

function drive(g,[x,y],targetPad=false) {
  // Stop early if we hit a wall for a sustained period; gated waypoints
  // may have to wait for the echo and have a longer timeout.
  const limit=g.room.door ? 450 : 160;
  for(let i=0;i<limit && active(g);i++) {
    const dx=x-g.dot.x,dy=y-g.dot.y,d=Math.hypot(dx,dy);
    if(targetPad && g.air) {
      while(g.air && active(g)) g.step();
      return active(g);
    }
    if(!targetPad && d<.09 && !g.air) return true;
    const scale=Math.min(3,1/Math.max(.001,d));
    g.step(dx*scale,dy*scale);
  }
  return g.mode==='won';
}

// A route stores the input strategy, including the recording, never game positions
// to restore. Replays can fail when a layout or a physics constant changes.
export function replay(room,route) {
  const g=new Game(room);
  g.record();
  if(route.jump) {
    const [dx,dy,delay,recordTicks,playTicks]=route.jump;
    ticks(g,delay); ticks(g,recordTicks,dx,dy); ticks(g,14);
    if(g.mode!=='record') return null;
    g.finish(); g.play();
    ticks(g,playTicks,dx,dy);
    for(let i=0;i<180 && !g.caught && active(g);i++) g.step();
    if(!g.caught) return null;
    while(g.air && active(g)) g.step();
  } else if(route.plate) {
    const plate=room.plate;
    for(const point of [...route.plate,[plate.x+plate.w/2,plate.y+plate.h/2]]) {
      if(!drive(g,point)) return null;
    }
    while(g.mode==='record') g.step();
    if(g.mode!=='ready') return null;
    g.play();
  } else {
    ticks(g,1); g.finish(); g.play();
  }
  for(const step of [...route.path,[room.exit.x,room.exit.y]]) {
    if(g.mode==='won') break;
    if(typeof step==='number') {
      const pad=room.pads[step];
      if(!drive(g,[pad.x+pad.w/2,pad.y+pad.h/2],true)) return null;
    } else if(!drive(g,step)) return null;
  }
  return g.mode==='won' ? {distance:g.distance,seconds:g.finishTime} : null;
}

export function readRoutes() { return JSON.parse(readFileSync(routeFile,'utf8')); }

function optimize(room,initial,metric) {
  let seed=733+room.id.length;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
  let best=initial, value=replay(room,best)?.[metric] ?? Infinity;
  function consider(route) {
    const next=replay(room,route)?.[metric] ?? Infinity;
    if(next+1e-7<value) {best=route;value=next;}
  }
  consider({...initial,path:[]});
  const walls=room.walls.concat(room.door && !initial.plate ? [room.door] : []);
  const solid=walls.concat(room.secretWalls || []);
  const corridor=groundRoute(room,room.spawn,room.exit,solid);
  if(corridor)consider({...initial,path:corridor});
  if(room.trigger){
    const first=groundRoute(room,room.spawn,room.trigger,solid);
    const second=groundRoute(room,room.trigger,room.exit,walls);
    if(first && second)consider({...initial,path:[...first,[room.trigger.x,room.trigger.y],...second]});
  }
  for(let n=0;n<180;n++) {
    const c=structuredClone(best);
    const i=Math.floor(random()*c.path.length);
    if(c.jump && random()<.25) {
      const j=2+Math.floor(random()*3);
      c.jump[j]=Math.max(1,c.jump[j]+Math.round((random()-.55)*(j===2?20:6)));
    } else if(c.path.length && random()<.27) c.path.splice(i,1);
    else if(Array.isArray(c.path[i])) {
      const axis=random()<.5?0:1;
      const shift=(random()-.5)*(n<90?2.4:.6);
      c.path[i][axis]=Math.max(.22,Math.min(axis===0?7.78:8.78,Math.round((c.path[i][axis]+shift)*100)/100));
    } else continue;
    consider(c);
  }
  if(!Number.isFinite(value)) throw Error('No complete route for '+room.id);
  return best;
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const routes=readRoutes();
  const rows=[];
  for(const room of rooms) {
    const entry=routes[room.id];
    if(process.argv.includes('--optimize')) {
      const candidates=metricNames.map(metric=>optimize(room,entry[metric],metric));
      const results=candidates.map(candidate=>replay(room,candidate));
      for(const metric of metricNames)entry[metric]=candidates[results[1][metric]<results[0][metric]?1:0];
    }
    const values=metricNames.map(metric=>{
      const result=replay(room,entry[metric]);
      if(!result)throw Error('Unfinished '+room.id+' '+metric+' reference');
      return Number(result[metric].toFixed(5));
    });
    rows.push('  '+room.id+': ['+values.join(', ')+']');
  }
  if(process.argv.includes('--optimize')) {
    const entries=Object.entries(routes).map(([id,route])=>'  '+JSON.stringify(id)+': '+JSON.stringify(route));
    writeFileSync(routeFile,'{\n'+entries.join(',\n')+'\n}\n');
  }
  writeFileSync(targetsFile,'// Generated by scripts/score-routes.mjs. Each pair is [tiles, seconds].\nexport const targets = {\n'+rows.join(',\n')+'\n};\n');
}
