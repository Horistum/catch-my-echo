// Copyright (c) 2026 Milan Kucera.
// Horistum — All rights reserved.
// SPDX-License-Identifier: LicenseRef-Horistum-Proprietary

import test from 'node:test';
import assert from 'node:assert/strict';
import {rooms} from '../app/src/main/assets/rooms.js';
import {roomCopy} from '../app/src/main/assets/roomtext.js';
import {Campaign} from '../app/src/main/assets/progress.js';
import {Game} from '../app/src/main/assets/engine.js';

test('migration, persistent hints, full-run loss, and best times independent of unlocks',()=>{
  const c=new Campaign(rooms,null,{crossing:12,relay:9},2);
  assert.equal(c.unlocked,2);assert.equal(c.index,2);
  for(let i=0;i<5;i++)c.reveal();
  assert.equal(c.hintsUsed,3);c.visit(0);assert.equal(c.hintsUsed,0);c.visit(2);
  const restored=new Campaign(rooms,c.snapshot());assert.equal(restored.hintsUsed,3);
  restored.win(8,12);assert.ok(restored.visit(3));assert.equal(restored.hintsUsed,0);
  for(let i=0;i<3;i++){restored.lose('gap');assert.equal(restored.index,3);restored.beginAttempt();}
  restored.lose('gap');assert.ok(restored.offer);assert.ok(restored.restartRun());assert.equal(restored.index,0);assert.equal(restored.hintsUsed,0);
  assert.equal(restored.visit(1),false);assert.equal(restored.best.pulse,8);
  const after=new Campaign(rooms,restored.snapshot(),{relay:1},2);
  assert.equal(after.loss,'gap');assert.equal(after.unlocked,0);
  after.win(14,11);assert.equal(after.best.crossing,12);assert.equal(after.unlocked,1);
});

test('the campaign has 33 distinct layouts and 99 distinct clues per language',()=>{
  assert.equal(rooms.length,33);
  assert.equal(new Set(rooms.map(r=>r.id)).size,33);
  for(const lang of ['cs','en']) {
    const seen=new Set();
    for(const room of rooms) {
      const {title,hints}=roomCopy(room,lang);
      assert.ok(title.length);assert.equal(hints.length,3);
      hints.forEach(h=>{assert.ok(h.length>15);seen.add(h);});
      assert.ok(room.spawn && room.exit,room.id);
    }
    assert.equal(seen.size,99);
  }
});

// Exercise the real campaign with directional inputs. Routes list the intermediate
// locations a player aims at, in world coordinates, rather than moving the dot.
function ticks(g,n,x=0,y=0){for(let i=0;i<n;i++)g.step(x,y);}
function drive(g,x,y){
  for(let i=0;i<170;i++){
    if(g.mode==='won')return;
    assert.ok(['record','play'].includes(g.mode),g.room.id+' '+g.reason+' at '+x+','+y);
    const dx=x-g.dot.x,dy=y-g.dot.y,dist=Math.hypot(dx,dy);
    if(dist<.09 && !g.air)return;
    const scale=Math.min(1,dist*3)/Math.max(.0001,dist);
    g.step(dx*scale,dy*scale);
  }
  assert.fail(g.room.id+' could not reach '+x+','+y+' at '+g.dot.x.toFixed(2)+','+g.dot.y.toFixed(2));
}
const routes={
  switchback:[[.55,7.5],[.55,5.5],[7.45,5.5],[7.45,1.4]],
  springwell:[],sidewind:[[6.5,8.5],[.5,8.5],[.5,1.5]],hairline:[[7.5,6.5],[7.5,4.6],[4.5,4.6],[4.5,2.3]],
  slingshot:[],sluice:[],undertow:[[4.5,6.4],[5.6,5.5],[5.6,1.5]],
  braid:[[.6,7.5],[.6,5.5],[7.4,5.5],[7.4,3.5],[.6,3.5],[.6,1.5]],
  smugglers:[[7.5,7.5],[7.5,1.5],[6.5,1.5],[6.5,2.5],[2.5,2.5]],
  corkscrew:[],counterweight:[],eddy:[[.45,7.5],[.45,1.5]],
  paperwall:[[1.5,6.5],[.5,6.5],[.5,3.5],[3.5,3.5],[3.5,1.5]],
  ferry:[],pinwheel:[[.55,7.5],[.55,1.5]],
  crosscurrent:[[.45,7.5],[.45,.6],[6.5,.6]], latch:[],
  seam:[[.55,7.5],[.55,4.5],[4.5,4.5],[6.5,4.5],[6.5,1.5]],
  longarc:[],foothills:[[1.5,5.5],[3.6,5.5],[3.6,4.6],[6.7,3.5],[6.7,1.5]],
  splitlock:[[1.5,7.5],[1.5,5.5],[1.5,4.5],[6.5,4.5],[6.5,2.5]],
  ripple:[],sidestep:[],vault:[[3.5,4.5],[6.6,4.5],[7.4,3.5],[7.4,1.4]],
  turnstile:[],weir:[],glassbridge:[[6.5,7.5],[6.5,6.5],[6.5,5.5],[3.40,5.5],[3.40,3.5],[4.5,3.25],[4.5,1.45]],
  centrifuge:[[.45,7.5],[.45,1.5]],lastlock:[],afterglow:[]
};
const plateApproach={
  counterweight:[[6.5,7.7],[1.5,7.7]], latch:[], sluice:[], turnstile:[], lastlock:[]
};
const springRoutes={
  springwell:[[3.5,6.5]],slingshot:[[1.65,1.5]],corkscrew:[[4.5,8.5]],
  ferry:[[6.6,7.5],[6.6,4.5],[5.85,4.5]],ripple:[[1.5,7.5],[1.5,5.5]],
  sidestep:[[6.5,6.5],[7.5,6.5],[7.5,2.5],[5.45,2.5]],
  weir:[[6.5,6.5],[5.5,6.5],[5.5,5.25]]
};
function spring(g,index){
  const p=g.room.pads[index],cx=p.x+p.w/2,cy=p.y+p.h/2;
  for(let i=0;i<120&&!g.air;i++){
    const dx=cx-g.dot.x,dy=cy-g.dot.y,d=Math.hypot(dx,dy)||1;
    g.step(dx/d,dy/d);
  }
  assert.ok(g.air,g.room.id+' launch');
  ticks(g,27);
  assert.equal(g.mode,'play',g.room.id+' landing '+g.reason+' '+g.dot.x+' '+g.dot.y);
}
for(const room of rooms.slice(3))test('finish '+room.id+' with live input',()=>{
  const g=new Game(room);g.record();
  if(Object.hasOwn(plateApproach,room.id)){
    for(const p of plateApproach[room.id])drive(g,...p);
    drive(g,room.plate.x+.4,room.plate.y+.4);
    while(g.mode==='record')g.step();
    g.play();
    const x=room.door.x+.5,y=room.door.y;
    if(room.id==='latch')drive(g,5.5,7.5);
    if(room.id==='counterweight')drive(g,x,7.5);
    drive(g,x,y+1.50);
    while(!g.door&&g.tick<350)g.step();
    assert.ok(g.door);
    drive(g,x,y-.55);
    if(room.id==='lastlock')drive(g,x,.65);
  }else if(room.id==='longarc'||room.id==='afterglow'){
    const horizontal=room.id==='longarc';
    ticks(g,80);ticks(g,horizontal?34:22,horizontal?1:0,horizontal?0:-1);
    ticks(g,14);g.finish();g.play();ticks(g,horizontal?36:23,horizontal?1:0,horizontal?0:-1);
    ticks(g,110);assert.ok(g.caught);assert.equal(g.mode,'play',room.id+' jump');
    if(!horizontal){drive(g,.5,4.5);drive(g,.5,.55);drive(g,5.5,.55);}
  }else{
    ticks(g,1);g.finish();g.play();
    if(Object.hasOwn(springRoutes,room.id)){
      for(const p of springRoutes[room.id])drive(g,...p);
      spring(g,room.id==='corkscrew'?1:0);
      if(room.id==='corkscrew'){drive(g,7.45,5.45);drive(g,7.45,1.5);}
      if(room.id==='ripple'){drive(g,.52,2.6);drive(g,.52,.65);drive(g,2.5,.65);}
      if(room.id==='weir'){drive(g,7.5,2.95);drive(g,7.5,.55);drive(g,1.5,.55);}
      if(room.id==='ferry'){drive(g,7.0,2.6);drive(g,7.0,1.5);}
    }
  }
  for(const p of routes[room.id])drive(g,...p);
  drive(g,room.exit.x,room.exit.y);
  assert.equal(g.mode,'won',room.id);
});

test('gravity pulls a stationary dot and the hidden latch is local to one take',()=>{
  const g=new Game(rooms.find(r=>r.id==='sidewind'));g.record();
  g.dot.x=2.2;g.dot.y=4.3;ticks(g,12);assert.ok(g.dot.x>2.3);assert.equal(g.dot.y,4.3);
  const s=new Game(rooms.find(r=>r.id==='hairline'));s.record();
  drive(s,7.5,6.5);assert.equal(s.secretOpen,true);
  s.finish();s.play();assert.equal(s.secretOpen,false);
});
