import {roomScore} from './scoring.js';

const VERSION = 2;
export const HINT_LIMIT = 3;
export const RETRY_LIMIT = 3;

function bounded(value,max) {
  return Number.isInteger(value) && value>=0 && value<=max ? value : 0;
}
function savedResult(value) {
  if (!value || !Number.isSafeInteger(value.points) || value.points<0) return null;
  if (![value.distance,value.seconds].every(n=>Number.isFinite(n) && n>0)) return null;
  return {points:value.points,distance:value.distance,seconds:value.seconds};
}

export class Campaign {
  constructor(rooms, snapshot, legacyBest, legacyIndex) {
    this.rooms = rooms;
    this.best = {};
    this.results = {};
    const hasCampaign = snapshot?.version===1 || snapshot?.version===VERSION;
    const times = hasCampaign ? snapshot.best : legacyBest;
    for (const {id} of rooms) {
      if (Number.isFinite(times?.[id]) && times[id]>0) this.best[id]=times[id];
      const record=snapshot?.results?.[id];
      const best=savedResult(record?.best), last=savedResult(record?.last);
      if(best && last)this.results[id]={best,last};
    }
    if (hasCampaign) this.unlocked=bounded(snapshot.unlocked,rooms.length-1);
    else {
      this.unlocked=0;
      while(this.unlocked<rooms.length-1 && this.best[rooms[this.unlocked].id])this.unlocked++;
    }
    this.index=bounded(hasCampaign ? snapshot.index : legacyIndex,this.unlocked);
    this.used={};
    this.retriesUsed={};
    for(const {id} of rooms.slice(0,this.unlocked+1)){
      this.used[id]=bounded(snapshot?.used?.[id],HINT_LIMIT);
      this.retriesUsed[id]=bounded(snapshot?.retriesUsed?.[id],RETRY_LIMIT);
    }
    this.loss=hasCampaign && ['gap','hazard'].includes(snapshot.loss) ? snapshot.loss : '';
    this.restarted=Boolean(this.loss && this.index===0 && (snapshot.version===1 || snapshot.restarted));
  }
  get room() { return this.rooms[this.index]; }
  get hintsUsed() { return this.used[this.room.id] || 0; }
  get retriesLeft() { return RETRY_LIMIT-(this.retriesUsed[this.room.id] || 0); }
  get totalPoints() { return Object.values(this.results).reduce((sum,r)=>sum+r.best.points,0); }
  reveal() { this.used[this.room.id]=Math.min(HINT_LIMIT,this.hintsUsed+1); }
  beginAttempt() { this.loss=''; this.restarted=false; }
  visit(index) {
    if(!Number.isInteger(index) || index<0 || index>this.unlocked)return false;
    this.index=index;this.beginAttempt();
    return true;
  }
  win(seconds,distance) {
    const id=this.room.id, last=roomScore(id,distance,seconds);
    const previous=this.results[id]?.best;
    const improved=!previous || last.points>previous.points ||
      (last.points===previous.points && last.seconds<previous.seconds);
    this.results[id]={last,best:improved ? last : previous};
    this.best[id]=Math.min(this.best[id] || Infinity,seconds);
    this.unlocked=Math.max(this.unlocked,Math.min(this.rooms.length-1,this.index+1));
  }
  lose(reason) {
    this.loss=reason;
    this.restarted=this.retriesLeft===0;
    if(this.restarted){
      this.index=0;this.unlocked=0;this.used={};this.retriesUsed={};
    } else {
      this.retriesUsed[this.room.id]=(this.retriesUsed[this.room.id] || 0)+1;
    }
  }
  snapshot() {
    return {version:VERSION,index:this.index,unlocked:this.unlocked,used:this.used,
      best:this.best,results:this.results,retriesUsed:this.retriesUsed,loss:this.loss,restarted:this.restarted};
  }
}
