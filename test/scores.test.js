// Copyright (c) 2026 Milan Kucera.
// Horistum — All rights reserved.
// SPDX-License-Identifier: LicenseRef-Horistum-Proprietary

import test from 'node:test';
import assert from 'node:assert/strict';
import {rooms} from '../app/src/main/assets/rooms.js';
import {Game,DT} from '../app/src/main/assets/engine.js';
import {Campaign} from '../app/src/main/assets/progress.js';
import {targets} from '../app/src/main/assets/targets.js';
import {roomScore} from '../app/src/main/assets/scoring.js';
import {readRoutes,replay} from '../scripts/score-routes.mjs';

const routes=readRoutes();
for(const room of rooms)test('verify both scoring benchmarks for '+room.id,()=>{
  const distance=replay(room,routes[room.id].distance);
  const speed=replay(room,routes[room.id].seconds);
  assert.ok(distance && speed);
  const [d,t]=targets[room.id];
  assert.ok(Math.abs(distance.distance-d)<.000006);
  assert.ok(Math.abs(speed.seconds-t)<.000006);
  assert.ok(d<=speed.distance+.000006 && t<=distance.seconds+.000006);
  assert.equal(roomScore(room.id,d,t).points,1000);
});

test('score penalizes distance and time independently and rewards beating a benchmark',()=>{
  const [d,t]=targets.crossing;
  const score=(distance,time)=>roomScore('crossing',distance,time).points;
  assert.equal(score(d,t*2),750);
  assert.equal(score(d*2,t),750);
  assert.equal(score(d*2,t*2),500);
  assert.ok(score(d*.95,t)>1000);
});

test('measure exact swept distance to the beacon and count playback waits only',()=>{
  const room={...rooms[0],walls:[],gaps:[],exit:{x:3.53,y:2,r:.42},spawn:{x:2,y:2}};
  const g=new Game(room);g.record();
  for(let i=0;i<70;i++)g.step(1,0);
  g.finish();g.play();
  for(let i=0;i<60;i++)g.step();
  assert.equal(g.distance,0);
  g.paused=true;for(let i=0;i<120;i++)g.step(1,0);
  assert.equal(g.tick,60);g.paused=false;
  while(g.mode==='play' && g.tick<200)g.step(1,0);
  assert.equal(g.mode,'won');assert.ok(Math.abs(g.distance-1.11)<1e-7);
  assert.ok(g.finishTime>g.tick*DT && g.finishTime<(g.tick+1)*DT);
});

test('legacy campaign, per-room retries, last and best scores survive restarts without farming',()=>{
  const old={version:1,index:2,unlocked:2,used:{pulse:2},best:{pulse:6},loss:''};
  let c=new Campaign(rooms,old);assert.equal(c.best.pulse,6);assert.equal(c.totalPoints,0);
  c.win(3,8);const best=c.results.pulse.best;
  c.win(7,16);assert.equal(c.results.pulse.best.points,best.points);
  assert.ok(c.results.pulse.last.points<best.points);assert.equal(c.totalPoints,best.points);
  for(let left=2;left>=0;left--){
    c.lose('gap');assert.equal(c.index,2);assert.equal(c.retriesLeft,left);
    c=new Campaign(rooms,JSON.parse(JSON.stringify(c.snapshot())));
    assert.equal(c.loss,'gap');assert.ok(!c.restarted);assert.equal(c.retriesLeft,left);
    c.visit(1);assert.equal(c.retriesLeft,3);c.visit(2);assert.equal(c.retriesLeft,left);
    assert.equal(c.hintsUsed,2);
  }
  c.lose('hazard');assert.ok(c.offer);assert.ok(c.restartRun());assert.ok(c.restarted);assert.equal(c.index,0);assert.equal(c.unlocked,0);
  assert.equal(c.totalPoints,best.points);assert.equal(c.best.pulse,3);
  assert.equal(c.retriesLeft,3);
});
