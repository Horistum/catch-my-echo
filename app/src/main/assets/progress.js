const VERSION = 1;
export const HINT_LIMIT = 3;

export class Campaign {
  constructor(rooms, snapshot, legacyBest, legacyIndex) {
    this.rooms = rooms;
    this.best = {};
    const migrating = snapshot?.version !== VERSION;
    const scores = migrating ? legacyBest : snapshot.best;
    for (const {id} of rooms) {
      if (Number.isFinite(scores?.[id]) && scores[id] > 0) this.best[id] = scores[id];
    }
    if (migrating) {
      let next = 0;
      while (next < rooms.length-1 && this.best[rooms[next].id]) next++;
      this.unlocked = next;
    } else {
      this.unlocked = this.valid(snapshot.unlocked, rooms.length-1);
    }
    this.index = this.valid(migrating ? legacyIndex : snapshot.index, this.unlocked);
    this.used = {};
    for (const {id} of rooms.slice(0,this.unlocked+1)) {
      this.used[id] = this.valid(migrating ? 0 : snapshot.used?.[id], HINT_LIMIT);
    }
    this.loss = !migrating && this.index===0 && ['gap','hazard'].includes(snapshot.loss) ? snapshot.loss : '';
  }
  valid(value, max) { return Number.isInteger(value) && value>=0 && value<=max ? value : 0; }
  get room() { return this.rooms[this.index]; }
  get hintsUsed() { return this.used[this.room.id] || 0; }
  reveal() { this.used[this.room.id] = Math.min(HINT_LIMIT, this.hintsUsed+1); }
  visit(index) {
    if (!Number.isInteger(index) || index<0 || index>this.unlocked) return false;
    this.index=index;
    this.loss='';
    return true;
  }
  win(seconds) {
    this.best[this.room.id]=Math.min(this.best[this.room.id] || Infinity,seconds);
    this.unlocked=Math.max(this.unlocked,Math.min(this.rooms.length-1,this.index+1));
  }
  lose(reason) {
    this.index=0; this.unlocked=0; this.used={}; this.loss=reason;
  }
  snapshot() {
    return {version:VERSION,index:this.index,unlocked:this.unlocked,used:this.used,best:this.best,loss:this.loss};
  }
}
