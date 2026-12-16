// Copyright (c) 2026 Milan Kucera.
// Horistum — All rights reserved.
// SPDX-License-Identifier: LicenseRef-Horistum-Proprietary

import { WIDTH, HEIGHT, rooms, hazardPosition } from './rooms.js';
import { contains, touchesRect, circleEntry, boxEntry, wallEntry } from './geometry.js';

export const DT = 1 / 60, RADIUS = 0.2, MAX_TICKS = 360;
const EPS = 1e-9;
const bounds = [
  {x:-1,y:-1,w:1,h:HEIGHT+2}, {x:WIDTH,y:-1,w:1,h:HEIGHT+2},
  {x:-1,y:-1,w:WIDTH+2,h:1}, {x:-1,y:HEIGHT,w:WIDTH+2,h:1}
];

export function stickVector(dx, dy) {
  const length = Math.hypot(dx,dy);
  const amount = Math.min(1, Math.max(0,(length-6)/34));
  return length ? { x: dx/length*amount, y: dy/length*amount } : {x:0,y:0};
}

export class Game {
  constructor(room = rooms[0]) {
    this.room = room;
    this.survey();
  }
  reset(mode) {
    this.mode = mode;
    this.tick = 0;
    this.distance = 0;
    this.finishTime = 0;
    this.dot = {...this.room.spawn, vx:0, vy:0};
    this.echo = null;
    this.armed = false;
    this.caught = false;
    this.air = false;
    this.padFlight = false;
    this.lastPad = null;
    this.secretOpen = false;
    this.lock = 0;
    this.plate = false;
    this.door = false;
    this.paused = false;
    this.reason = '';
  }
  survey() { this.tape = []; this.reset('survey'); }
  record() { this.tape = []; this.reset('record'); }
  finish() { if (this.mode === 'record' && this.tape.length) this.reset('ready'); }
  play() {
    if (!this.tape.length) return;
    this.reset('play');
    this.echo = {...this.room.spawn};
  }
  fail(reason) {
    if (this.mode === 'record') this.tape = [];
    this.mode = 'failed';
    this.reason = reason;
  }
  steer(x, y) {
    const length = Math.hypot(x,y);
    const scale = 4/Math.max(1,length);
    const dx = x*scale-this.dot.vx, dy = y*scale-this.dot.vy;
    const dv = Math.hypot(dx,dy);
    if (!dv) return;
    const k = Math.min(1, (length ? 24 : 32)*DT/dv);
    this.dot.vx += dx*k;
    this.dot.vy += dy*k;
  }
  applyFloor(x,y) {
    const {pads=[], gravity=[], trigger} = this.room;
    const dot = this.dot;
    const pad = pads.find(tile => contains(tile,dot));
    if (!this.air && trigger && Math.hypot(dot.x-trigger.x,dot.y-trigger.y)<=trigger.r) this.secretOpen = true;
    if (pad && pad !== this.lastPad && !this.air) {
      // A pad near the gap must carry the dot over one tile even from its far edge.
      dot.vx = pad.dx*5;
      dot.vy = pad.dy*5;
      this.air = true;
      this.padFlight = true;
      this.lock = 0.40;
    }
    this.lastPad = pad;
    if (this.lock > EPS) return;
    const field = gravity.find(tile => contains(tile,dot));
    if (!field) { this.steer(x,y); return; }

    // Gravity keeps accelerating a released dot. Steering can overcome the pull.
    const length = Math.hypot(x,y);
    const drag = Math.exp(-3.5*DT);
    const thrust = 18/Math.max(1,length);
    dot.vx = dot.vx*drag + (thrust*x + 8*field.dx)*DT;
    dot.vy = dot.vy*drag + (thrust*y + 8*field.dy)*DT;
    const cap = Math.max(1,Math.hypot(dot.vx,dot.vy)/4);
    dot.vx /= cap;
    dot.vy /= cap;
  }
  step(x=0, y=0) {
    if (this.paused || !['record','play'].includes(this.mode)) return;
    this.applyFloor(x,y);
    const recording = this.mode === 'record';
    const frame = recording ? null : this.tape[this.tick];
    const path = [{t:0, x:this.dot.x, y:this.dot.y}];
    const solids = bounds.concat(this.room.walls);
    if (this.room.door && !this.door) solids.push(this.room.door);
    if (!this.secretOpen && this.room.secretWalls) solids.push(...this.room.secretWalls);
    const hazards = this.room.hazards.map(h => {
      const a = hazardPosition(h, this.tick*DT), b = hazardPosition(h, (this.tick+1)*DT);
      return { ...a, vx:(b.x-a.x)/DT, vy:(b.y-a.y)/DT, r:h.r };
    });
    // Split at every recorded turn so a wall slide replays along its original path.
    const stops = frame || [{t:0},{t:DT}];
    for (let i=1; i<stops.length; i++) {
      const a=stops[i-1], b=stops[i], duration=b.t-a.t;
      if (duration < EPS) continue;
      const echo = frame ? {x:a.x,y:a.y,vx:(b.x-a.x)/duration,vy:(b.y-a.y)/duration} : null;
      this.advance(a.t,b.t,echo,solids,hazards,path);
      if (this.mode !== (recording ? 'record' : 'play')) return;
    }
    if (recording) this.tape.push(path);
    this.tick++;
    this.echo = frame && this.tick < this.tape.length ? frame[frame.length-1] : null;
    const plate = this.room.plate;
    this.plate = Boolean(plate && ((!this.air && contains(plate,this.dot)) || (this.echo && contains(plate,this.echo))));
    this.door = this.plate || Boolean(this.door && touchesRect(this.room.door,this.dot,RADIUS));
    if (recording && this.tick === MAX_TICKS) this.finish();
  }
  advance(start,end,echo,solids,hazards,path) {
    let now=start;
    const d=this.dot;
    while (end-now > EPS) {
      const dt = Math.min(end-now, this.lock > EPS ? this.lock : Infinity);
      const dx=d.vx*dt, dy=d.vy*dt;
      let event=null, fraction=1;
      const offer = (t,type,data) => {
        if (Number.isFinite(t) && t <= 1 && (!event || t < fraction-EPS)) {
          event={type,data}; fraction=t;
        }
      };
      for (const solid of solids) {
        const hit=wallEntry(solid,d,dx,dy,RADIUS);
        if (hit) offer(hit.t,'wall',hit);
      }
      for (const h of hazards) {
        offer(circleEntry(d.x-h.x-h.vx*now,d.y-h.y-h.vy*now, dx-h.vx*dt,dy-h.vy*dt,RADIUS+h.r),'hazard');
      }
      if (echo && !this.caught) {
        const rx=d.x-echo.x-echo.vx*(now-start), ry=d.y-echo.y-echo.vy*(now-start);
        if (Math.hypot(rx,ry) > 2*RADIUS+EPS) this.armed=true;
        if (this.armed) offer(circleEntry(rx,ry,dx-echo.vx*dt,dy-echo.vy*dt,2*RADIUS),'echo',echo);
      }
      if (!this.air) {
        for (const gap of this.room.gaps) offer(boxEntry(gap,d,dx,dy),'gap');
        const exit=this.room.exit;
        if (this.mode==='play') offer(circleEntry(d.x-exit.x,d.y-exit.y,dx,dy,exit.r),'exit');
      }
      const elapsed=dt*fraction;
      now+=elapsed; d.x+=d.vx*elapsed; d.y+=d.vy*elapsed;
      if (this.mode==='play') this.distance += Math.hypot(dx,dy)*fraction;
      if (this.mode==='record' && elapsed>EPS) path.push({t:now,x:d.x,y:d.y});
      if (this.lock>0) {
        this.lock=Math.max(0,this.lock-elapsed);
        if (this.lock<EPS) { this.lock=0; this.air=false; }
      }
      if (event) {
        if (event.type==='hazard' || event.type==='gap') { this.fail(event.type); return; }
        if (event.type==='exit') { this.finishTime=this.tick*DT+now; this.mode='won'; return; }
        if (event.type==='wall') {
          const {nx,ny}=event.data;
          const inward=d.vx*nx+d.vy*ny;
          d.vx-=inward*nx; d.vy-=inward*ny;
          // Roundoff on a tangent must not repeatedly hit the same face at time zero.
          d.x+=nx*EPS; d.y+=ny*EPS;
          this.lock=0; this.air=false;
        } else {
          this.armed=false;
          if (Math.hypot(echo.vx,echo.vy)>EPS) {
            this.padFlight=false;
            this.caught=true; d.vx=echo.vx; d.vy=echo.vy;
            this.air=Math.hypot(d.vx,d.vy)>=3-EPS;
            this.lock=this.air ? 0.30 : 0.10;
          }
        }
      }
      // A flight ending exactly on a tick boundary must still test its landing.
      if (!this.air && this.room.gaps.some(g => d.x>g.x+EPS && d.x<g.x+g.w-EPS && d.y>g.y+EPS && d.y<g.y+g.h-EPS)) {
        this.fail('gap'); return;
      }
    }
  }
}
