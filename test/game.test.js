// Copyright (c) 2026 Milan Kucera.
// Horistum — All rights reserved.
// SPDX-License-Identifier: LicenseRef-Horistum-Proprietary

import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, DT, MAX_TICKS, RADIUS, stickVector } from '../app/src/main/assets/engine.js';
import { rooms } from '../app/src/main/assets/rooms.js';
import { wallEntry, circleEntry, boxEntry } from '../app/src/main/assets/geometry.js';

function run(g,ticks,x=0,y=0) {
  for(let i=0;i<ticks;i++) g.step(x,y);
}
function moveTo(g,x,y,speed=1) {
  for(let i=0;i<300;i++) {
    const dx=x-g.dot.x,dy=y-g.dot.y,length=Math.hypot(dx,dy);
    if(length<.045 || !['play','record'].includes(g.mode))break;
    const amount=Math.min(speed,length*2.2);
    g.step(dx/length*amount,dy/length*amount);
  }
  run(g,12);
}
function jumpTake(g) {
  g.record();run(g,60);run(g,32,0,-1);run(g,25);
  assert.equal(g.mode,'record');assert.ok(g.dot.y>5 && g.dot.y<5.5);
  g.finish();g.play();moveTo(g,4.6,5.13);
  // Remain at the lip until the replay catches the live dot.
  for(let i=0;i<140&&!g.caught;i++)g.step();
  assert.ok(g.caught);run(g,20);assert.equal(g.mode,'play');assert.ok(g.dot.y<4.2);
}
test('thumb dead zone, saturation, direction and braking',()=>{
  assert.deepEqual(stickVector(6,0),{x:0,y:0});
  assert.deepEqual(stickVector(0,-100),{x:0,y:-1});
  assert.equal(stickVector(23,0).x,.5);
  const g=new Game();g.record();run(g,12,1,1);assert.ok(Math.abs(Math.hypot(g.dot.vx,g.dot.vy)-4)<1e-8);
  const old={...g.dot};run(g,12);assert.equal(g.dot.vx,0);assert.ok(Math.hypot(g.dot.x-old.x,g.dot.y-old.y)<.26);
});
test('recording timeout, exact waits, spawn immunity, disappearing echo and playback retry',()=>{
  const g=new Game();g.record();run(g,MAX_TICKS+10);
  assert.equal(g.mode,'ready');assert.equal(g.tape.length,MAX_TICKS);
  g.play();run(g,MAX_TICKS);assert.equal(g.echo,null);assert.equal(g.caught,false);
  run(g,70,0,-1);assert.equal(g.mode,'failed');assert.equal(g.tape.length,MAX_TICKS);g.play();assert.equal(g.mode,'play');assert.equal(g.tick,0);assert.equal(g.distance,0);
});
test('first room can be completed on foot and a failed recording clears the take',()=>{
  const g=new Game();g.record();run(g,90,0,-1);assert.equal(g.mode,'failed');assert.equal(g.tape.length,0);
  g.record();run(g,1);g.finish();g.play();
  moveTo(g,.8,7.45);moveTo(g,.8,1.25);moveTo(g,4.6,1.25);assert.equal(g.mode,'won');
});
test('recorded input solves the optional echo shortcuts in rooms one and three',()=>{
  for(const room of [rooms[0],rooms[2]]){
    const g=new Game(room);jumpTake(g);
    if(room.hazards.length){
      // Approach the far left of the patrol, outside its swept reach.
      moveTo(g,.55,3.77);moveTo(g,.55,1.25);
    }
    moveTo(g,4.6,1.25);assert.equal(g.mode,'won');
  }
});
test('room three can be walked with an idle recording across patrol phases and imprecise thumb drags',()=>{
  const room=rooms.find(room=>room.id==='pulse');
  const cycle=Math.round(room.hazards[0].period/DT);
  for(const drag of [23,32,55]){
    const across=stickVector(drag,0);
    for(const sideways of [1.35,2.1,3.8]){
      for(const drift of [-.07,0,.07]){
        const up=stickVector(drag*drift,-drag);
        for(let delay=0;delay<cycle;delay+=12){
          const g=new Game(room);g.record();run(g,20);g.finish();g.play();
          run(g,Math.round(sideways/(4*across.x*DT)),across.x,0);
          run(g,delay+15);
          run(g,Math.ceil(8/(-4*up.y*DT)),up.x,up.y);
          run(g,20);
          run(g,Math.ceil(5/(4*across.x*DT)),-across.x,0);
          assert.equal(g.mode,'won',JSON.stringify({drag,sideways,drift,delay}));
          assert.equal(g.caught,false);
        }
      }
    }
  }
});
test('a recorded wait opens the linked door and it closes after the echo disappears',()=>{
  const g=new Game(rooms[1]);g.record();moveTo(g,1.66,7.05);run(g,150);g.finish();g.play();
  run(g,80);assert.equal(g.plate,true);assert.equal(g.door,true);
  moveTo(g,4.6,4.56);run(g,220);assert.equal(g.plate,false);assert.equal(g.door,true);
  moveTo(g,4.6,3);assert.equal(g.door,false);moveTo(g,4.6,1.25);assert.equal(g.mode,'won');
});
test('closing wall slides, corners and sweep of a moving circle',()=>{
  const g=new Game(rooms[1]);g.record();run(g,120,0,-1);
  assert.ok(Math.abs(g.dot.y-(4.73+RADIUS))<1e-6);
  const oldX=g.dot.x;run(g,8,1,-1);assert.ok(g.dot.x>oldX);assert.ok(g.dot.y>=4.73+RADIUS-1e-7);
  const corner=wallEntry({x:1,y:1,w:1,h:1},{x:0,y:0},2,2,.2);
  assert.ok(corner.t<.5 && corner.nx<0 && corner.ny<0);
  assert.ok(Math.abs(circleEntry(-2,0,4,0,.4)-.4)<1e-8);
  assert.equal(boxEntry({x:0,y:0,w:1,h:1},{x:0,y:0},-1,0),Infinity);
});
test('failed landing, airborne hazard contact and pause freeze',()=>{
  const g=new Game({...rooms[0],gaps:[{x:0,y:4,w:8,h:1.1}]});
  g.record();run(g,1);g.finish();g.play();
  Object.assign(g.dot,{x:4,y:5.3,vx:0,vy:-4});g.air=true;g.lock=.30;
  g.paused=true;run(g,45);assert.equal(g.tick,0);assert.equal(g.lock,.30);g.paused=false;
  run(g,18);assert.equal(g.mode,'failed');assert.equal(g.reason,'gap');
  const h=new Game(rooms[2]);h.record();run(h,1);h.finish();h.play();
  Object.assign(h.dot,{x:1.1,y:2.85,vx:0,vy:-4});h.air=true;h.lock=18*DT;
  h.step();assert.equal(h.reason,'hazard');
});
