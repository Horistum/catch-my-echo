// Copyright (c) 2026 Milan Kucera.
// Horistum — All rights reserved.
// SPDX-License-Identifier: LicenseRef-Horistum-Proprietary

import test from 'node:test';
import assert from 'node:assert/strict';
import {endings,endingDuration} from '../app/src/main/assets/endings.js';
import {EndingDeck} from '../app/src/main/assets/endingdeck.js';
import {wins} from '../app/src/main/assets/wins.js';
import {losses} from '../app/src/main/assets/losses.js';

test('50 distinct short cartoons have valid keyframes and a stable ending',()=>{
  const ids=[...endings.won,...endings.failed];
  assert.equal(endings.won.length,25);assert.equal(endings.failed.length,25);
  assert.equal(new Set(ids).size,50);
  for(const id of ids)assert.ok(endingDuration(id)>=1.5 && endingDuration(id)<=2,id);
  for(const [id,story] of Object.entries({...wins,...losses})){
    assert.ok(story.tracks.length>=2,id);
    assert.ok(story.tracks.some(({keys})=>keys.at(-1).beat===1),id);
    for(const {keys} of story.tracks){
      assert.ok(keys.length>=2,id);
      let previous=-1;
      for(const key of keys){
        assert.ok(Object.values(key).every(Number.isFinite),id);
        assert.ok(key.beat>previous && key.beat>=0 && key.beat<=1,id);
        assert.ok(key.alpha>=0 && key.alpha<=1,id);
        previous=key.beat;
      }
    }
  }
});

test('each result pool exhausts 25, remembers progress and avoids 12 recent gags across cycles',()=>{
  for(let seed=1;seed<=16;seed++){
    let state=seed;
    const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/2**32;};
    let deck=new EndingDeck(null);
    const played={won:[],failed:[]};
    for(let i=0;i<500;i++){
      const mode=i%2?'won':'failed', history=played[mode];
      const id=deck.next(mode,i%4?'gap':'hazard',random);
      assert.ok(endings[mode].includes(id));assert.ok(!history.slice(-12).includes(id));
      history.push(id);
      if(history.length%25===0)assert.equal(new Set(history.slice(-25)).size,25);
      deck=new EndingDeck(JSON.parse(JSON.stringify(deck.history)));
    }
  }
});

test('ignores non-terminal events and repairs an incomplete or obsolete save',()=>{
  const deck=new EndingDeck({won:{seen:['sidestep','sidestep','obsolete'],recent:'bad'},failed:'bad'});
  assert.deepEqual(deck.history.won,{seen:['sidestep'],recent:[]});
  const before=JSON.stringify(deck.history);
  for(const [mode,reason] of [['record',''],['ready',''],['play',''],['failed','other']]){
    assert.equal(deck.next(mode,reason),null);
  }
  assert.equal(JSON.stringify(deck.history),before);
  assert.notEqual(deck.next('won','',()=>0),'sidestep');
});
