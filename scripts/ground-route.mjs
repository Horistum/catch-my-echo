// Copyright (c) 2026 Milan Kucera.
// Horistum — All rights reserved.
// SPDX-License-Identifier: LicenseRef-Horistum-Proprietary

// Shortest walking route on an eight-neighbour, quarter-tile grid. It supplies
// alternative corridors to the full-physics optimizer; only winning replays count.
import {RADIUS} from '../app/src/main/assets/engine.js';
import {WIDTH,HEIGHT} from '../app/src/main/assets/rooms.js';
import {contains,touchesRect} from '../app/src/main/assets/geometry.js';

export function groundRoute(room,start,end,locked) {
  const scale=4, width=WIDTH*scale, height=HEIGHT*scale;
  const position=id=>[(id%width+.5)/scale,(Math.floor(id/width)+.5)/scale];
  const index=point=>Math.floor(point.y*scale)*width+Math.floor(point.x*scale);
  const cells=Array.from({length:width*height},(_,i)=>{
    const [x,y]=position(i),p={x,y};
    return x>=RADIUS && x<=WIDTH-RADIUS && y>=RADIUS && y<=HEIGHT-RADIUS
      && !locked.some(rect=>touchesRect(rect,p,RADIUS))
      && !room.gaps.some(gap=>contains(gap,p));
  });
  const source=index(start),goal=index(end);
  if(!cells[source] || !cells[goal])return null;
  const dist=new Float64Array(cells.length).fill(Infinity);
  const prev=new Int32Array(cells.length).fill(-1);
  dist[source]=0;
  const open=new Set([source]);
  while(open.size) {
    let id=-1,cost=Infinity;
    for(const cell of open) {
      const h=Math.hypot(cell%width-goal%width,Math.floor(cell/width)-Math.floor(goal/width));
      if(dist[cell]+h<cost){id=cell;cost=dist[cell]+h;}
    }
    if(id===goal)break;
    open.delete(id);
    for(const dx of [-1,0,1]) for(const dy of [-1,0,1]) {
      const x=id%width+dx, y=Math.floor(id/width)+dy;
      if(x<0 || x>=width || y<0 || y>=height)continue;
      const next=y*width+x;
      if(!cells[next] || !cells[id+dx] || !cells[id+dy*width])continue;
      const distance=dist[id]+Math.hypot(dx,dy);
      if(distance>=dist[next])continue;
      prev[next]=id;dist[next]=distance;open.add(next);
    }
  }
  if(source!==goal && prev[goal]===-1)return null;
  const chain=[];
  for(let i=goal;i!==source;i=prev[i])chain.push(i);
  chain.reverse();
  const corners=[];
  let last=source,heading=0;
  for(const cell of chain){
    if(heading && cell-last!==heading)corners.push(position(last));
    heading=cell-last;last=cell;
  }
  return corners;
}
