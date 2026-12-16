// Copyright (c) 2026 Milan Kucera.
// Horistum — All rights reserved.
// SPDX-License-Identifier: LicenseRef-Horistum-Proprietary

import {WIDTH, HEIGHT, hazardPosition} from './rooms.js';
import {drawEnding} from './endings.js';
import {DT,RADIUS} from './engine.js';

const lime='#dcfa87', violet='#b6a4ff', coral='#ff907f';
const TAU=Math.PI*2;
function circle(ctx,x,y,r,fill,stroke,width=.035) {
  ctx.beginPath(); ctx.arc(x,y,r,0,TAU);
  if (fill) {ctx.fillStyle=fill;ctx.fill();}
  if (stroke) {ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke();}
}
function line(ctx,points,color,width=.03,dash=[]) {
  ctx.beginPath(); points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.strokeStyle=color; ctx.lineWidth=width; ctx.setLineDash(dash); ctx.stroke(); ctx.setLineDash([]);
}
function label(ctx, str,x,y,color) {
  ctx.font='bold .18px monospace'; ctx.textAlign='center';ctx.fillStyle=color;
  ctx.fillText(str.toUpperCase(),x,y);
}
function drawFloor(c) {
  const wash=c.createLinearGradient(0,0,WIDTH,HEIGHT);
  wash.addColorStop(0,'#2a2b3e');wash.addColorStop(.55,'#212635');wash.addColorStop(1,'#252738');
  c.fillStyle=wash;c.fillRect(0,0,WIDTH,HEIGHT);
  c.strokeStyle='#3a3e50';c.lineWidth=.012;c.beginPath();
  for(let x=.5;x<WIDTH;x++) {c.moveTo(x,0);c.lineTo(x,HEIGHT);}
  for(let y=.5;y<HEIGHT;y++) {c.moveTo(0,y);c.lineTo(WIDTH,y);}
  c.stroke();
  for(let x=.5;x<WIDTH;x++) for(let y=.5;y<HEIGHT;y++) {
    c.fillStyle='#565a6d';c.fillRect(x-.028,y-.028,.056,.056);
  }
  // Survey markings at the perimeter make the field scale readable on a phone.
  for(let y=.5;y<HEIGHT;y+=.25) {
    const w=(y%.5===0)?.12:.06;
    c.fillStyle='#75798e';c.fillRect(.04,y,w,.018);c.fillRect(WIDTH-.04-w,y,w,.018);
  }
  for(const [x,y,sx,sy] of [[0,0,1,1],[WIDTH,0,-1,1],[0,HEIGHT,1,-1],[WIDTH,HEIGHT,-1,-1]])
    line(c,[[x+sx*.32,y+sy*.12],[x+sx*.12,y+sy*.12],[x+sx*.12,y+sy*.32]],'#a9acbd',.035);
}
function drawGap(c,g) {
  c.save();c.beginPath();c.rect(g.x,g.y,g.w,g.h);c.clip();
  c.fillStyle='#11121b';c.fillRect(g.x,g.y,g.w,g.h);
  for(let x=g.x-g.h;x<g.x+g.w;x+=.25)
    line(c,[[x,g.y+g.h],[x+g.h,g.y]],'#303041',.022);
  c.restore();
  for(const y of [g.y,g.y+g.h]) {
    line(c,[[g.x,y],[g.x+g.w,y]],'#9a88ca',.05);
    line(c,[[g.x,y],[g.x+g.w,y]],'#dbccff',.05,[.09,.5]);
  }
}
function drawBeacon(c,room,text,enabled) {
  const {x,y,r}=room.exit;
  const color=enabled?lime:'#a1ae91';
  for(const ring of [.68,.85,1.03]) {
    c.beginPath();c.arc(x,y,ring,Math.PI*.1,Math.PI*.76);c.strokeStyle='#59634f';c.lineWidth=.014;c.stroke();
    c.beginPath();c.arc(x,y,ring,Math.PI*1.1,Math.PI*1.76);c.stroke();
  }
  circle(c,x,y,r,'#364237',color,.045);
  line(c,[[x-.20,y+.03],[x,y-.17],[x+.20,y+.03]],color,.055);
  line(c,[[x-.15,y+.16],[x,y+.02],[x+.15,y+.16]],color,.038);
  label(c,text.exit,x,y+.76,color);
}
function drawRoute(c,g) {
  if (g.mode!=='ready' && g.mode!=='play' && g.mode!=='failed') return;
  if (!g.tape.length) return;
  const path=[g.room.spawn], waits=[];
  let still=0, stride=0;
  for(const f of g.tape) {
    for(const p of f.slice(1)) {
      const prev=path[path.length-1], distance=Math.hypot(p.x-prev.x,p.y-prev.y);
      if(distance<.00001) still+=p.t-f[0].t;
      else {
        if(still>.45) waits.push({...prev,seconds:still});
        still=0;stride+=distance;
        if(stride>=1.4) {
          const a=Math.atan2(p.y-prev.y,p.x-prev.x);
          c.save();c.translate(p.x,p.y);c.rotate(a);
          line(c,[[-.15,-.09],[0,0],[-.15,.09]],violet,.035);c.restore();stride=0;
        }
      }
      path.push(p);
    }
  }
  if(still>.45) waits.push({...path[path.length-1],seconds:still});
  line(c,path.map(p=>[p.x,p.y]),'#b2a1ed',.035,[.09,.11]);
  for (const p of waits) label(c,p.seconds.toFixed(1)+' s',p.x+.4,p.y+.38,violet);
}
function drawSpecialFloor(c,g) {
  const room = g.room;
  for (const tile of room.gravity || []) {
    c.fillStyle = '#244451';
    c.fillRect(tile.x,tile.y,tile.w,tile.h);
    c.save();
    c.translate(tile.x+.5,tile.y+.5);
    c.rotate(Math.atan2(tile.dy,tile.dx));
    for (const offset of [-.20,.14])
      line(c,[[offset-.10,-.13],[offset+.03,0],[offset-.10,.13]],'#8bdfdf',.045);
    c.restore();
  }
  for (const pad of room.pads || []) {
    const x=pad.x+pad.w/2, y=pad.y+pad.h/2;
    circle(c,x,y,.36,'#4e3529','#f1a46c',.04);
    c.save(); c.translate(x,y); c.rotate(Math.atan2(pad.dy,pad.dx));
    line(c,[[-.20,0],[.19,0],[.03,-.16]],'#ffc38c',.065);
    line(c,[[.19,0],[.03,.16]],'#ffc38c',.065); c.restore();
  }
  if (room.trigger) {
    const t=room.trigger;
    const color=g.secretOpen?'#efc589':'#858098';
    circle(c,t.x,t.y,.22,null,color,.025);
    line(c,[[t.x-.11,t.y],[t.x+.11,t.y]],color,.035);
    line(c,[[t.x,t.y-.11],[t.x,t.y+.11]],color,.035);
    for (const w of room.secretWalls) {
      if (!g.secretOpen) {
        c.fillStyle='#464657';c.fillRect(w.x,w.y,w.w,w.h);
        line(c,[[w.x,w.y+w.h],[w.x+w.w,w.y+w.h]],'#868397',.05);
        line(c,[[w.x+.40,w.y+.05],[w.x+.50,w.y+.38],[w.x+.43,w.y+.52],[w.x+.58,w.y+.9]],'#69677c',.025);
      } else {
        line(c,[[w.x+.04,w.y+.08],[w.x+.04,w.y+.92]],'#dab98c',.045,[.10,.10]);
        line(c,[[w.x+.96,w.y+.08],[w.x+.96,w.y+.92]],'#dab98c',.045,[.10,.10]);
      }
    }
  }
}
function drawDot(c,g) {
  const d=g.dot, lift=g.air?.24*Math.sin(Math.PI*Math.max(0,Math.min(1,g.lock/(g.padFlight ? .40 : .30)))):0;
  circle(c,d.x,d.y+.08,RADIUS+.03,'#141720');
  const glow=c.createRadialGradient(d.x,d.y-lift,.12,d.x,d.y-lift,.53);
  glow.addColorStop(0,'#dcfa8745');glow.addColorStop(1,'#dcfa8700');circle(c,d.x,d.y-lift,.53,glow);
  circle(c,d.x,d.y-lift,RADIUS,lime);
  // Two small eyes keep the hero readable even at rest.
  const ex=Math.max(-.04,Math.min(.04,d.vx*.014)),ey=Math.max(-.04,Math.min(.04,d.vy*.014));
  for(const off of [-.072,.072])circle(c,d.x+off+ex,d.y-lift-.035+ey,.032,'#263127');
}
export function paint(canvas,g,text,stick,ending=null) {
  const c=canvas.getContext('2d');
  const width=canvas.clientWidth,height=canvas.clientHeight,dpr=Math.min(window.devicePixelRatio||1,3);
  if(!width||!height) return;
  const w=Math.round(width*dpr), h=Math.round(height*dpr);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  c.setTransform(dpr,0,0,dpr,0,0);
  c.fillStyle='#191b28';c.fillRect(0,0,width,height);
  const scale=Math.min((width-10)/WIDTH,(height-10)/HEIGHT);
  if(scale<=0)return;
  c.save(); c.translate((width-WIDTH*scale)/2,(height-HEIGHT*scale)/2);c.scale(scale,scale);
  c.save();c.beginPath();c.rect(0,0,WIDTH,HEIGHT);c.clip();
  drawFloor(c);
  const room=g.room;
  for(const gap of room.gaps)drawGap(c,gap);
  if(room.pathArrow) {
    const {x,y}=room.pathArrow;
    for(const offset of [-.12,.12])
      line(c,[[x-.23,y+offset+.10],[x,y+offset-.10],[x+.23,y+offset+.10]],'#b2c8a4',.055);
  }
  drawSpecialFloor(c,g);
  for(const wall of room.walls){c.fillStyle='#464657';c.fillRect(wall.x,wall.y,wall.w,wall.h);line(c,[[wall.x,wall.y+wall.h],[wall.x+wall.w,wall.y+wall.h]],'#868397',.05);}
  if(room.plate){
    const p=room.plate,d=room.door,cx=p.x+p.w/2,cy=p.y+p.h/2;
    line(c,[[cx,cy],[cx,d.y+.18],[d.x+d.w/2,d.y+.18]],g.plate?lime:'#81739f',.035,[.15,.10]);
    c.fillStyle=g.plate?'#596840':'#423957';c.fillRect(p.x,p.y,p.w,p.h);
    line(c,[[cx,cy-.30],[cx+.30,cy],[cx,cy+.30],[cx-.30,cy],[cx,cy-.30]],g.plate?lime:violet,.065);
    label(c,text.plate,cx,cy+.8,violet);
    if(!g.door){c.fillStyle=violet;c.fillRect(d.x,d.y,d.w,d.h);for(let i=.18;i<d.w;i+=.25)line(c,[[d.x+i,d.y+.05],[d.x+i-.12,d.y+d.h-.05]],'#594e74',.06);}
    else for(const x of [d.x,d.x+d.w-.11]){c.fillStyle=g.plate?lime:coral;c.fillRect(x,d.y,.11,d.h);}
  }
  drawBeacon(c,room,text,['play','won'].includes(g.mode));
  for(const h of room.hazards) {
    const p=hazardPosition(h,g.tick*DT);
    line(c,[[h.x1,h.y],[h.x2,h.y]],'#be706e',.028,[.10,.11]);
    line(c,[[h.x1+.20,h.y-.09],[h.x1+.32,h.y],[h.x1+.20,h.y+.09]],coral,.034);
    circle(c,p.x,p.y,h.r,'#f69584',coral);
    line(c,[[p.x-.13,p.y-.13],[p.x+.13,p.y+.13]],'#512b33',.06);
    line(c,[[p.x+.13,p.y-.13],[p.x-.13,p.y+.13]],'#512b33',.06);
  }
  const spawn=room.spawn;
  circle(c,spawn.x,spawn.y,.34,null,'#78816c',.025);
  if(g.mode==='survey')label(c,text.start,spawn.x,spawn.y+.64,'#afbb9a');
  drawRoute(c,g);
  if(g.echo)circle(c,g.echo.x,g.echo.y,RADIUS,null,violet,.075);
  if(ending)drawEnding(c,ending.kind,ending.elapsed,g.dot);
  else drawDot(c,g);
  c.restore();c.restore();
  if(stick){circle(c,stick.x,stick.y,39,null,'#e1e0f34d',1.5);circle(c,stick.x+stick.v.x*32,stick.y+stick.v.y*32,9,'#f2f0ff55');}
}
