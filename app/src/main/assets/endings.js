// Copyright (c) 2026 Milan Kucera.
// Horistum — All rights reserved.
// SPDX-License-Identifier: LicenseRef-Horistum-Proprietary

// The ending uses its own clock and draws in room coordinates. Nothing here
// advances a game tick or changes the live dot, recording, or saved result.
import {oval,curve,sparkle,hero} from './cast.js';
import {wins} from './wins.js';
import {losses} from './losses.js';
import {drawStory} from './storyboard.js';
import {WIDTH,HEIGHT} from './rooms.js';

const lime='#dcfa87', coral='#ff9d90', violet='#c5b5ff', ink='#252a36';
const originals={
  mallet:{duration:2,draw:(c,t)=>hammerWin(c,t*2.55/2)},
  duet:{duration:1.85,draw:(c,t)=>echoWin(c,t*2.25/1.85)},
  gap:{duration:1.55,draw:gapFall},hazard:{duration:1.65,draw:dizzy}
};
export const endings={
  won:['mallet','duet',...Object.keys(wins)],
  failed:['gap','hazard',...Object.keys(losses)]
};
const stories={...wins,...losses};
export function endingDuration(kind){return (originals[kind]||stories[kind]).duration;}
const tau=2*Math.PI;
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
function ramp(t,start,end) {
  const x=clamp((t-start)/(end-start),0,1);
  return x*x*(3-2*x);
}
const hop=(t,start,end)=>Math.sin(Math.PI*clamp((t-start)/(end-start),0,1));

function mallet(c,t) {
  if(t<.67||t>1.91)return;
  // Sit overhead for a beat, then accelerate into the squash.
  const strike=clamp((t-1.02)/.23,0,1);
  const retract=ramp(t,1.39,1.91);
  const y=-2.72-.65*(1-ramp(t,.67,.91))+2.28*strike*strike-2.8*retract;
  c.save();c.globalAlpha=ramp(t,.67,.82)*(1-retract);
  c.translate(.1,y);c.rotate(-.30*(1-strike)-.3*retract);
  c.lineJoin='round';c.lineCap='round';
  c.beginPath();c.moveTo(.23,-.27);c.lineTo(1.40,-1.24);
  c.strokeStyle=ink;c.lineWidth=.25;c.stroke();
  c.strokeStyle='#edbc82';c.lineWidth=.16;c.stroke();
  c.fillStyle='#ed8775';c.strokeStyle=ink;c.lineWidth=.055;
  c.fillRect(-.57,-.26,1.12,.52);c.strokeRect(-.57,-.26,1.12,.52);
  c.fillStyle='#ffcf99';c.fillRect(-.63,-.31,.16,.62);c.fillRect(.45,-.31,.16,.62);
  curve(c,-.38,-.16,-.02,-.16,.33,-.16,.044,'#ffbca0');
  c.restore();
}
function chips(c,t) {
  const p=clamp((t-1.25)/.66,0,1);
  if(p===0||p===1)return;
  c.save();c.globalAlpha=1-ramp(p,.5,1);
  for(let i=0;i<8;i++){
    const a=(i+.5)*Math.PI/8, speed=1.15+.28*(i%3);
    const x=Math.cos(a)*speed*p*1.35;
    const y=-.12-Math.sin(a)*speed*p*2.15+1.5*p*p;
    c.save();c.translate(x,y);c.rotate(p*5*(i%2?1:-1));c.fillStyle=i%3?lime:'#fff0af';
    c.beginPath();c.moveTo(-.09,-.055);c.lineTo(.11,-.03);c.lineTo(.03,.085);c.closePath();c.fill();c.restore();
  }
  c.restore();
}
function hammerWin(c,t) {
  const leap=hop(t,.13,.70), grow=ramp(t,.06,.64)*(1-ramp(t,1.81,2.1));
  const squash=ramp(t,1.20,1.25)*(1-ramp(t,1.45,1.81));
  hero(c,0,-.52*leap-.27*hop(t,1.71,2.14),1+.33*grow+.65*squash,1+.32*grow-1.12*squash,'happy');
  mallet(c,t);chips(c,t);
}
function echoWin(c,t) {
  const meet=ramp(t,.12,.65)*(1-ramp(t,1.45,1.98));
  const leap=hop(t,.65,1.37), x=2.15-1.49*meet, y=-.47-.62*leap;
  hero(c,-.44*meet,-.62*leap,1+.12*leap,1+.12*leap,'happy');
  if(meet>0){
    c.save();c.globalAlpha=meet;c.beginPath();c.arc(x,y,.49,0,tau);
    c.strokeStyle=violet;c.lineWidth=.085;c.stroke();
    for(const eye of [-.15,.15])curve(c,x+eye-.055,y,x+eye,y-.13,x+eye+.055,y,.035,violet);
    curve(c,x-.09,y+.12,x,y+.23,x+.10,y+.12,.035,violet);c.restore();
  }
  const glint=hop(t,.73,1.37);
  if(glint>0)sparkle(c,.12,-1.15-.72*leap,.25*glint,'#ffdb98');
}
function gapFall(c,t) {
  const sink=ramp(t,.31,.98), shrink=1-.94*sink;
  oval(c,0,.025,.66-.16*sink,.09+.025*sink,'#11131e');
  if(sink<1)hero(c,.14*Math.sin(t*16)*sink,-.2*hop(t,0,.36)+.04*sink,shrink,shrink,'surprised',sink*2.1);
  const peek=ramp(t,1.08,1.32);
  if(peek>0)for(const eye of [-.12,.12]){
    oval(c,eye,-.075*peek,.07,.095*peek,'#ffdcba');
    oval(c,eye+.015,-.065*peek,.025,.045*peek,ink);
  }
}
function dizzy(c,t) {
  const spin=ramp(t,0,.58), wobble=Math.sin(t*18)*(1-ramp(t,.35,1.22));
  hero(c,.10*wobble,-.36*hop(t,0,.58),1,1,'surprised',tau*spin+.15*wobble);
  for(let i=0;i<3;i++){
    const a=i*tau/3+5*ramp(t,0,1.40);
    sparkle(c,.61*Math.cos(a),-1.25+.15*Math.sin(a),.12,'#ffda80');
  }
}

export function drawEnding(c,kind,elapsed,dot) {
  const end=endingDuration(kind);
  const t=clamp(elapsed,0,end);
  const focus=ramp(t,0,.32)*(1-ramp(t,end-.4,end));
  // Bring edge and corner finishes far enough into the board to see the gag.
  const x=dot.x+(clamp(dot.x,2.2,WIDTH-2.2)-dot.x)*focus;
  const foot=dot.y+.20, y=foot+(clamp(foot,4.0,HEIGHT-.65)-foot)*focus;
  const scale=.38+.78*focus;
  c.save();
  if(focus>0){
    c.fillStyle='rgba(15,16,27,'+(.34*focus)+')';c.fillRect(0,0,WIDTH,HEIGHT);
  }
  c.translate(x,y);c.scale(scale,scale);
  if(kind!=='gap')oval(c,0,.025,.56,.08,'#151823');
  if(originals[kind])originals[kind].draw(c,t);
  else drawStory(c,stories[kind],t/end);
  c.restore();
}
