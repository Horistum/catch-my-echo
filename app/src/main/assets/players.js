// Copyright (c) 2026 Milan Kucera.
// Horistum — All rights reserved.
// SPDX-License-Identifier: LicenseRef-Horistum-Proprietary

export function normalizeNickname(value) {
  if(typeof value !== 'string') return '';
  const name=value.normalize('NFKC').trim().replace(/ +/g,' ');
  if(Array.from(name).length>20 || !/^[\p{L}\p{N}][\p{L}\p{M}\p{N} _.\-]*$/u.test(name)) return '';
  return name;
}

export function savedResult(value) {
  if(!value || !Number.isSafeInteger(value.points) || value.points<0) return null;
  if(![value.distance,value.seconds].every(n=>Number.isFinite(n) && n>0)) return null;
  return {points:value.points,distance:value.distance,seconds:value.seconds};
}

export function recordResult(table,id,last) {
  const prior=table[id]?.best;
  const better=!prior || last.points>prior.points || (last.points===prior.points && last.seconds<prior.seconds);
  table[id]={best:better?last:prior,last};
}

export class ScoreBook {
  constructor(rooms,snapshot) {
    this.players=new Map();
    for(const entry of Array.isArray(snapshot?.players)?snapshot.players:[]) {
      const name=normalizeNickname(entry?.name);
      if(!name || this.players.has(name.toLowerCase())) continue;
      const results={};
      for(const {id} of rooms) {
        const best=savedResult(entry.results?.[id]?.best), last=savedResult(entry.results?.[id]?.last);
        if(best && last)results[id]={best,last};
      }
      this.players.set(name.toLowerCase(),{name,results});
    }
    const key=normalizeNickname(snapshot?.active).toLowerCase();
    this.active=this.players.get(key)?.name || '';
    const pending=snapshot?.pending, result=savedResult(pending?.result);
    this.pending=result && rooms.some(room=>room.id===pending.id) ? {id:pending.id,result} : null;
  }

  select(value,claimPending=false) {
    const name=normalizeNickname(value);
    if(!name) return false;
    const key=name.toLowerCase();
    if(!this.players.has(key))this.players.set(key,{name,results:{}});
    const player=this.players.get(key);
    this.active=player.name;
    if(claimPending && this.pending) {
      recordResult(player.results,this.pending.id,this.pending.result);
      this.pending=null;
    }
    return true;
  }

  finish(id,result) {
    const player=this.players.get(this.active.toLowerCase());
    if(player) {
      recordResult(player.results,id,result);
      this.pending=null;
    } else {
      this.pending={id,result};
    }
  }

  ranking() {
    return Array.from(this.players.values(),player=>({
      ...player,total:Object.values(player.results).reduce((sum,r)=>sum+r.best.points,0)
    })).filter(player=>Object.keys(player.results).length)
      .sort((a,b)=>b.total-a.total || a.name.localeCompare(b.name));
  }

  snapshot() {
    return {active:this.active,pending:this.pending,players:[...this.players.values()]};
  }
}
