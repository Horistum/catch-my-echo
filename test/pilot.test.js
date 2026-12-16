// Copyright (c) 2026 Milan Kucera.
// Horistum — All rights reserved.
// SPDX-License-Identifier: LicenseRef-Horistum-Proprietary

import test from 'node:test';
import assert from 'node:assert/strict';
import {rooms} from '../app/src/main/assets/rooms.js';
import {Campaign} from '../app/src/main/assets/progress.js';
import {normalizeNickname} from '../app/src/main/assets/players.js';
import {playPilotAd} from '../app/src/main/assets/rewarded.js';

const restore=c=>new Campaign(rooms,JSON.parse(JSON.stringify(c.snapshot())));
test('claimed guest score, spelling variants, independent personal bests and older unsigned saves',()=>{
  let c=new Campaign(rooms);
  c.win(3,8);
  const old=c.snapshot();old.version=2;delete old.book;
  const legacy=new Campaign(rooms,old);
  assert.ok(legacy.totalPoints>0);assert.equal(legacy.book.pending,null);
  assert.ok(legacy.book.select('Old player',true));assert.deepEqual(legacy.book.ranking(),[]);

  const first=c.totalPoints;
  assert.ok(c.book.select('  Říční   kapr  ',true));
  assert.equal(c.book.active,'Říční kapr');assert.equal(c.book.pending,null);
  assert.ok(c.book.select('ŘÍČNÍ KAPR'));c.win(9,24);
  assert.equal(c.book.players.size,1);assert.equal(c.book.ranking()[0].total,first);
  c.book.select('Tečka_2',true);assert.equal(c.book.ranking().length,1);
  c.win(2,7);assert.ok(c.visit(1));c.win(7,22);
  c=restore(c);
  assert.equal(c.book.active,'Tečka_2');
  const [a,b]=c.book.ranking();
  assert.equal(a.name,c.book.active);assert.equal(a.total,a.results.crossing.best.points+a.results.relay.best.points);
  assert.equal(b.total,first);assert.ok(b.results.crossing.last.points<first);
  assert.ok(c.totalPoints>=a.total);
  c.book.active='';c.win(8,28);assert.equal(restore(c).book.pending.id,'relay');
  assert.equal(c.book.select('!bad',true),false);assert.ok(c.book.pending);
  assert.ok(c.book.select('Third',false));assert.equal(c.book.ranking().length,2);
});
test('nickname validation supports Czech, canonical equivalents and a 20-character limit',()=>{
  assert.equal(normalizeNickname('Z\u030cluty'),'Žluty');
  for(const name of ['A'.repeat(21),'_x','<x>','A\u200bB','',null])assert.equal(normalizeNickname(name),'');
  assert.equal(normalizeNickname('Ř'.repeat(20)),'Ř'.repeat(20));
});
test('pending ad, consumed free retries and earned bonus survive restart without duplicating a grant',()=>{
  let c=new Campaign(rooms,{version:2,index:2,unlocked:3,best:{relay:7}});
  c.book.select('Milan');c.win(5,9);c.reveal();
  for(let n=0;n<3;n++){c.lose('gap');assert.equal(c.offer,false);assert.equal(c.beginAttempt(),true);}
  c.lose('hazard');c=restore(c);
  assert.equal(c.index,2);assert.equal(c.unlocked,3);assert.equal(c.hintsUsed,1);
  assert.equal(c.beginAttempt(),false);assert.equal(c.visit(0),false);
  assert.equal(c.acceptReward(),true);assert.equal(c.acceptReward(),false);
  c=restore(c);assert.equal(c.bonusReady,true);assert.equal(c.retriesLeft,0);
  assert.equal(c.beginAttempt(),true);assert.equal(c.bonusReady,false);
  c.lose('gap');assert.equal(c.offer,true);assert.ok(c.restartRun());c=restore(c);
  assert.equal(c.index,0);assert.equal(c.unlocked,0);assert.equal(c.hintsUsed,0);
  assert.equal(c.retriesLeft,3);assert.equal(c.best.relay,7);
  assert.ok(c.book.ranking()[0].total>0);assert.equal(c.acceptReward(),false);
});
test('media error, cancel, gap in played ranges and hidden playback never reward',async t=>{
  const fetchReal=globalThis.fetch;
  globalThis.fetch=async()=>new Response(new Blob(['fixture']));
  globalThis.document={hidden:false};
  t.after(()=>{globalThis.fetch=fetchReal;delete globalThis.document;});
  for(const scenario of ['error','cancel','skipped','hidden','complete']){
    class Video extends EventTarget{play(){} pause(){} load(){} removeAttribute(){}}
    const video=new Video();video.duration=7;
    video.played={length:scenario==='skipped'?2:1,start:()=>0,end:()=>7};
    let rewarded=0,errors=0;
    const stop=playPilotAd(video,{onProgress(){},onComplete(){rewarded++;},onError(){errors++;}});
    await new Promise(resolve=>setImmediate(resolve));
    document.hidden=scenario==='hidden';
    if(scenario==='cancel')stop();
    video.dispatchEvent(new Event(scenario==='error'?'error':'ended'));
    video.dispatchEvent(new Event('ended'));stop();
    assert.equal(rewarded,Number(scenario==='complete'),scenario);
    assert.equal(errors,Number(['error','skipped','hidden'].includes(scenario)),scenario);
  }
});
