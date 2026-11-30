import {Game,DT,MAX_TICKS,stickVector} from './engine.js';
import {rooms} from './rooms.js';
import {texts} from './strings.js';
import {roomCopy} from './roomtext.js';
import {targets} from './targets.js';
import {Campaign,HINT_LIMIT,RETRY_LIMIT} from './progress.js';
import {paint} from './render.js';

const $=id=>document.getElementById(id);
const canvas=$('field');
function read(key){try{return localStorage.getItem(key);}catch{return null;}}
function save(key,value){try{localStorage.setItem(key,value);}catch{/* Play still works when storage is unavailable. */}}
let lang=read('language') || (navigator.language.toLowerCase().startsWith('cs')?'cs':'en');
if(!texts[lang]) lang='en';
function readObject(key) { try{return JSON.parse(read(key));}catch{return null;} }
const campaign=new Campaign(rooms,readObject('campaign'),readObject('best'),Number(read('room')));
const persist=()=>save('campaign',JSON.stringify(campaign.snapshot()));
let text=texts[lang], index=campaign.index, game=new Game(campaign.room);
persist();
let dialog='', stick=null, previous=null, carry=0, dirty=true;
const keys=new Set();
function clearInput(){stick=null;keys.clear();dirty=true;}
const active=()=>game.mode==='record'||game.mode==='play';
function loadRoom(i) {
  if (!campaign.visit(i)) return;
  index=i; persist();
  game=new Game(campaign.room);closeSheet();refresh();
}
function handleFailure(reason) {
  campaign.lose(reason);
  index=campaign.index;
  if(campaign.restarted)game=new Game(campaign.room);
  persist();
}
function primary(){
  clearInput(); previous=null; carry=0;
  switch(game.mode){
    case 'survey':
    case 'failed':
      campaign.beginAttempt();persist();
      if(game.mode==='failed' && game.tape.length)game.play();
      else game.record();
      break;
    case 'record':game.finish();break;
    case 'ready':game.play();break;
    case 'play':openSheet('pause');break;
    case 'won':if(index<rooms.length-1)loadRoom(index+1);else game.play();break;
  }
  refresh();
}
function secondary(){
  if(game.mode==='won'&&index<rooms.length-1){game.play();}
  else {campaign.beginAttempt();game.survey();persist();}
  clearInput();previous=null;carry=0;refresh();
}
function refresh() {
  document.documentElement.lang=lang;
  $('chapter').textContent=text.chapter+' '+String(index+1).padStart(2,'0')+' / '+rooms.length;
  const info=roomCopy(game.room,lang);
  $('roomName').textContent=info.title;$('menu').setAttribute('aria-label',text.menu);
  $('help').setAttribute('aria-label',text.help);canvas.setAttribute('aria-label',info.title);
  $('tips').textContent=text.tips+' · '+(HINT_LIMIT-campaign.hintsUsed)+'/3';
  $('mode').textContent=text.states[game.mode];
  const record=game.mode==='record';
  $('lamp').style.background=record?'#ff907f':game.mode==='play'?'#dcfa87':'#b6a4ff';
  const hints={survey:text.survey[index] || text.genericSurvey,record:text.recordHint,ready:text.readyHint,play:text.active[index] || text.genericPlay,won:text.won};
  let hint=hints[game.mode]||'';
  if(campaign.loss)hint=text[campaign.loss]+' '+(campaign.restarted?text.runEnded:campaign.retriesLeft===0?text.lastTry:text.retryHint);
  $('retries').textContent=text.retries+' '+campaign.retriesLeft+'/'+RETRY_LIMIT;
  const result=campaign.results[game.room.id];
  $('result').hidden=game.mode!=='won';
  if(game.mode==='won' && result){
    const [distance,time]=targets[game.room.id];
    const number=n=>n.toLocaleString(lang,{minimumFractionDigits:2,maximumFractionDigits:2});
    $('points').textContent=result.last.points+' '+text.pts;
    $('scoreBest').textContent=text.best+' '+result.best.points+' '+text.pts;
    $('routeResult').textContent=text.route+' '+number(result.last.distance)+' / '+number(distance)+' '+text.tiles;
    $('paceResult').textContent=text.time+' '+number(result.last.seconds)+' / '+number(time)+' s';
    hint=text.scoreLegend;
  }
  $('hint').textContent=hint;
  const labels={survey:text.record,record:text.finish,ready:text.play,play:text.pause,failed:text.retry,won:index<rooms.length-1?text.next:text.replay};
  $('primary').textContent=campaign.restarted?text.startOver:game.mode==='failed' && !game.tape.length?text.retryRecord:labels[game.mode];$('primary').disabled=record&&!game.tape.length;
  $('secondary').hidden=!['play','failed','ready','won'].includes(game.mode) || (game.mode==='failed' && !game.tape.length);
  $('secondary').textContent=game.mode==='won'&&index<rooms.length-1?text.replay:text.restart;
  updateClock();dirty=true;
}
function updateClock(){
  const n=game.mode==='ready'?game.tape.length:game.tick;
  $('clock').textContent=(game.mode==='won'?game.finishTime:n*DT).toFixed(1)+' s';
  const limit=game.mode==='record'?MAX_TICKS:game.tape.length||MAX_TICKS;
  $('meter').style.width=Math.min(100,n/limit*100)+'%';
}
function openSheet(type){
  dialog=type;game.paused=true;clearInput();previous=null;carry=0;
  const content=$('dialogContent');content.replaceChildren();
  $('dialogTitle').textContent=type==='scores'?text.scores:type==='tips'?text.tips:type==='help'?text.help:type==='pause'?text.pauseTitle:text.menu;
  $('close').textContent=active()?text.resume:text.back;
  const addButton=(title,fn)=>{const b=document.createElement('button');b.className='setting';b.textContent=title;b.onclick=fn;content.append(b);return b;};
  if(type==='tips'){
    const used=campaign.hintsUsed;
    for(const hint of roomCopy(game.room,lang).hints.slice(0,used)){
      const p=document.createElement('p');p.textContent=hint;content.append(p);
    }
    if(used<HINT_LIMIT)addButton(text.showTip+' '+(used+1)+' / '+HINT_LIMIT,()=>{
      campaign.reveal();persist();refresh();openSheet('tips');
    });
  } else if(type==='scores') {
    const total=document.createElement('p');total.textContent=text.total+' '+campaign.totalPoints+' '+text.pts;content.append(total);
    for(const r of rooms){
      const entry=campaign.results[r.id];
      if(!entry)continue;
      const row=document.createElement('article');row.className='score-entry';
      const name=document.createElement('strong');name.textContent=roomCopy(r,lang).title;
      const points=document.createElement('b');points.textContent=text.best+' '+entry.best.points+' '+text.pts;
      const last=document.createElement('small');
      last.textContent=text.last+' '+entry.last.points+' '+text.pts+' · '+entry.last.distance.toFixed(2)+' '+text.tiles+' · '+entry.last.seconds.toFixed(2)+' s';
      row.append(name,points,last);content.append(row);
    }
    if(!Object.keys(campaign.results).length){const p=document.createElement('p');p.textContent=text.noScores;content.append(p);}
  } else if(type==='help')for(const line of text.guide){const p=document.createElement('p');p.textContent=line;content.append(p);}
  else {
    if(type==='pause'){addButton(text.help,()=>openSheet('help'));addButton(text.menu,()=>openSheet('menu'));}
    else{
      addButton(text.language,()=>{lang=lang==='cs'?'en':'cs';save('language',lang);text=texts[lang];refresh();openSheet('menu');});
      addButton(text.help,()=>openSheet('help'));
      addButton(text.scores+' · '+campaign.totalPoints+' '+text.pts,()=>openSheet('scores'));
      rooms.forEach((r,i)=>{
        const b=addButton('',()=>loadRoom(i));b.className='roomrow';b.disabled=i>campaign.unlocked;
        const num=document.createElement('small');num.textContent=String(i+1).padStart(2,'0');
        const state=document.createElement('span');
        const personal=campaign.results[r.id]?.best;
        const details=[];
        if(b.disabled)details.push(text.locked);
        if(personal)details.push(personal.points+' '+text.pts);
        if(Number.isFinite(campaign.best[r.id]))details.push(campaign.best[r.id].toFixed(2)+' s');
        state.textContent=details.join(' · ');
        b.append(num,document.createTextNode(roomCopy(r,lang).title),state);
      });
      if(window.EchoHost)addButton(text.quit,()=>window.EchoHost.closeGame());
    }
  }
  $('veil').hidden=false;$('close').focus();
}
function closeSheet(){dialog='';$('veil').hidden=true;game.paused=false;clearInput();previous=null;carry=0;}
$('primary').onclick=primary;$('secondary').onclick=secondary;
$('tips').onclick=()=>openSheet('tips');
$('help').onclick=()=>openSheet('help');$('menu').onclick=()=>openSheet('menu');$('close').onclick=closeSheet;
canvas.addEventListener('pointerdown',e=>{
  if(stick||!active()||game.paused||e.button!==0)return;
  const box=canvas.getBoundingClientRect();
  stick={id:e.pointerId,x:e.clientX-box.left,y:e.clientY-box.top,startX:e.clientX,startY:e.clientY,v:{x:0,y:0}};
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove',e=>{if(stick?.id===e.pointerId)stick.v=stickVector(e.clientX-stick.startX,e.clientY-stick.startY);});
for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>{if(stick?.id===e.pointerId){stick=null;dirty=true;}});
window.echoPause=()=>{if(active()&&!dialog)openSheet('pause');else clearInput();};
window.echoBack=()=>{if(dialog)closeSheet();else openSheet(active()?'pause':'menu');};
window.addEventListener('blur',window.echoPause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)window.echoPause();});
window.addEventListener('resize',()=>{dirty=true;});
document.addEventListener('keydown',e=>{
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){if(active()&&!dialog){keys.add(e.key);e.preventDefault();}}
  if(e.key==='Escape'&&!e.repeat)window.echoBack();
});
document.addEventListener('keyup',e=>keys.delete(e.key));
function frame(time){
  if(active()&&!game.paused){
    if(previous!==null)carry+=(time-previous)/1000;
    previous=time;
    const x=stick?stick.v.x:Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
    const y=stick?stick.v.y:Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp'));
    const mode=game.mode;
    while(carry+1e-9>=DT&&mode===game.mode){game.step(x,y);carry-=DT;}
    if(game.mode!==mode) {
      clearInput();carry=0;previous=null;
      if(game.mode==='won') {
        campaign.win(game.finishTime,game.distance);persist();
      }else if(game.reason){
        handleFailure(game.reason);
      }
      refresh();
    }else{
      $('primary').disabled=game.mode==='record'&&!game.tape.length;
      updateClock();
    }
    dirty=true;
  } else previous=null;
  if(dirty){paint(canvas,game,text,stick);dirty=false;}
  requestAnimationFrame(frame);
}
refresh();requestAnimationFrame(frame);
