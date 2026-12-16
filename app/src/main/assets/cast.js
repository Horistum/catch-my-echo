// Copyright (c) 2026 Milan Kucera.
// Horistum — All rights reserved.
// SPDX-License-Identifier: LicenseRef-Horistum-Proprietary

const lime='#dcfa87', coral='#ff9d90', ink='#252a36';
const tau=2*Math.PI;
export function oval(c,x,y,rx,ry,fill) {
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fillStyle=fill;c.fill();
}
export function curve(c,x,y,cx,cy,ex,ey,width,color) {
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(cx,cy,ex,ey);
  c.lineCap='round';c.lineWidth=width;c.strokeStyle=color;c.stroke();
}
export function sparkle(c,x,y,r,color) {
  c.save();c.translate(x,y);c.beginPath();
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4, length=i%2?r*.30:r;
    c.lineTo(Math.cos(a)*length,Math.sin(a)*length);
  }
  c.closePath();c.fillStyle=color;c.fill();c.restore();
}

// The origin is at the character's feet so squash and stretch hold the floor.
export function hero(c,x,feet,sx,sy,face,angle=0) {
  c.save();c.translate(x,feet-.54*sy);c.rotate(angle);c.scale(sx,sy);
  const happy=face==='happy', color=happy?lime:coral;
  oval(c,0,0,.54,.54,color);
  curve(c,-.37,-.24,-.29,-.39,-.13,-.42,.045,'#ffffffaa');
  for(const eye of [-.18,.18]){
    if(happy)curve(c,eye-.066,-.03,eye,-.20,eye+.066,-.03,.047,ink);
    else oval(c,eye,-.07,.06,.10,ink);
  }
  if(happy){
    curve(c,-.13,.14,0,.34,.15,.12,.045,ink);
    for(const x of [-.32,.32])oval(c,x,.08,.08,.038,'#a5cb6a');
  }else oval(c,.01,.17,.065,.09,ink);
  c.restore();
}
