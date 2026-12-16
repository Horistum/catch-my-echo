// Copyright (c) 2026 Milan Kucera.
// Horistum — All rights reserved.
// SPDX-License-Identifier: LicenseRef-Horistum-Proprietary

import {hero,oval,curve,sparkle} from './cast.js';

const ink='#272b38', cream='#fff1be', gold='#ffc56d', red='#ef887b', mint='#abdfbe', blue='#91cde2', purple='#c6b5f9', wood='#cf9875';
const shape=(path,fill,stroke=ink,width=2)=>({path,fill,stroke,width});
const line=(path,color=ink,width=2)=>shape(path,null,color,width);
const art={
  hammer:[shape('M-3 -1 L24 -26 Q27 -27 28 -23 L4 3Z',wood),shape('M-20 -6H15V8H-20Z',red),shape('M-21 -8H-16V10H-21Z M11 -8H16V10H11Z',cream)],
  hat:[shape('M-15 -19H15L12 4H-12Z','#574977'),shape('M-13 0H13V5H-13Z',red),shape('M-24 5Q0 1 24 5Q21 12 -21 10Z',purple)],
  ears:[shape('M-8 12Q-25 -22 -12 -24Q-5 -23 -3 8 M2 10Q4 -27 14 -24Q23 -17 8 12',cream),line('M-11 -15L-6 2 M12 -16L7 2',red,3)],
  umbrella:[shape('M-27 1Q-22 -19 0 -21Q22 -18 27 1Q17 -5 13 3Q4 -5 0 3Q-7 -4 -13 3Q-20 -4 -27 1Z',red),line('M0 -21V19Q1 28 9 23',cream,3)],
  spring:[line('M-12 17L13 12L-13 6L13 0L-13 -6L13 -12L-10 -16',cream,3.8)],
  crown:[shape('M-21 -14L-9 -5L0 -20L10 -5L22 -15L16 10H-16Z',gold),line('M-14 4H14',cream,3)],
  pin:[shape('M-5 -17Q0 -25 5 -17Q7 -12 3 -6Q2 -1 8 9Q14 23 0 24Q-14 23 -8 9Q-2 -2 -3 -6Q-8 -13 -5 -17Z',cream),line('M-4 -5H4 M-4 -2H4',red,2.4)],
  bubble:[shape('M0 -21A21 21 0 1 0 .1 -21Z','#9edff34d',blue,2.3),line('M-13 -7Q-12 -14 -5 -16',cream,3)],
  pan:[shape('M10 0L30 -11L32 -7L12 5Z',wood),shape('M-25 -3Q-5 -10 17 -4Q12 14 -10 12Q-22 10 -25 -3Z','#8997b5'),line('M-22 -2Q-4 3 14 -4',cream)],
  mic:[shape('M-4 -1H5V20H-4Z',wood),shape('M-10 -12Q-10 -25 0 -25Q11 -25 11 -12V-5Q10 3 0 4Q-10 2 -10 -5Z',purple),line('M-6 -17H7 M-7 -12H7 M-7 -7H7',ink)],
  note:[shape('M-8 -8L14 -15V9Q9 20 1 15Q-3 8 9 6V-7L-4 -3V16Q-10 25 -17 19Q-20 13 -8 11Z',gold)],
  magnet:[shape('M-19 -17H-8V2Q0 17 8 2V-17H19V3Q18 23 0 24Q-19 22 -19 3Z',red),shape('M-19 -18H-8V-10H-19Z M8 -18H19V-10H8Z',cream)],
  bottle:[shape('M-7 -22H7V-11Q8 -6 15 -2V21Q0 26 -15 21V-2Q-8 -6 -7 -11Z',mint),shape('M-12 2H12V15H-12Z',cream),line('M-10 -22H10',gold,4)],
  cork:[shape('M-9 -9Q0 -13 9 -9L7 9Q0 13 -7 9Z',wood),line('M-6 -4L-1 -5 M1 5L4 3',ink,1.4)],
  camera:[shape('M-22 -12H-8L-5 -18H6L10 -12H22V15H-22Z',blue),shape('M0 -8A10 10 0 1 0 .1 -8Z',ink),shape('M0 -4A6 6 0 1 0 .1 -4Z',purple),line('M12 -7H17',cream,3)],
  trophy:[shape('M-14 -14H-23Q-23 4 -11 2 M14 -14H23Q23 4 11 2',null,gold,3),shape('M-15 -19H15Q15 0 3 6V14L12 18V21H-12V18L-3 14V6Q-15 1 -15 -19Z',gold),line('M-10 -12Q-10 -4 -5 -2',cream,2)],
  banana:[shape('M-23 -7Q-1 16 22 -12L21 -5Q15 16 -5 16Q-20 15 -23 -7Z',gold),line('M18 -8L22 -13 M-22 -6L-24 -9',wood,3)],
  plank:[shape('M-29 -3H29V4H-29Z',wood),line('M-23 -1L10 -1',cream,1)],
  pivot:[shape('M-11 12L0 -8L11 12Z',blue)],
  drum:[shape('M-20 -12Q0 -18 20 -12V13Q0 21 -20 13Z',red),line('M-18 -9L-10 11L0 -9L9 11L18 -9',cream,2.5),line('M-20 -11Q0 -7 20 -11 M-20 13Q0 17 20 13',gold,3)],
  frame:[shape('M-22 -26H22V26H-22Z M-17 -21V21H17V-21Z',wood),line('M8 -15L14 -20 M9 -9L16 -16',blue,2)],
  cannon:[shape('M-23 -10L19 -15L21 6L-21 7Z',purple),shape('M-8 5A9 9 0 1 0 -7.9 5Z',gold),line('M15 -15L17 6',cream,4)],
  toaster:[shape('M-24 -11Q-20 -18 -13 -18H16Q23 -17 23 -10V15H-24Z',red),line('M-17 -13H15 M24 -3H30',ink,3),line('M-18 17H-11 M11 17H18',cream,3)],
  toast:[shape('M-13 -8Q-21 -15 -13 -21Q0 -28 13 -21Q21 -16 13 -8V16H-13Z',gold),line('M-8 6L6 -6 M0 10L8 2',wood,2)],
  ribbon:[shape('M-26 -10Q-9 -8 0 0Q9 -9 26 -10L21 10L2 4L-21 10Z',red),shape('M-4 -4H4V5H-4Z',gold)],
  door:[shape('M-16 -23H16V22H-16Z',wood),shape('M-11 -16H11V2H-11Z',blue),line('M6 9H10',gold,3)],
  zipper:[shape('M-5 -26H5V26H-5Z',ink),line('M-6 -22L4 -19L-5 -15L4 -11L-5 -7L4 -3L-5 1L4 5L-5 9L4 13L-5 17L4 21',cream,2)],
  tab:[shape('M-6 -9H6L8 5Q0 14 -8 5Z',gold),line('M-2 2H2',ink,3)],
  boot:[shape('M-12 -15H3V1Q18 -1 21 8V13H-13Z',wood),line('M-12 11H20 M-8 -7H0 M-8 -2H0',cream,2)],
  chute:[shape('M-25 -4Q-21 -26 0 -26Q20 -25 25 -4Q17 -10 12 -4Q6 -8 0 -4Q-7 -9 -12 -4Q-20 -10 -25 -4Z',mint),line('M-24 -4L0 19L24 -4 M-12 -4L0 19L12 -4',cream,1.6)],
  glove:[shape('M-16 9Q-26 -1 -17 -11Q-15 -18 -7 -14Q1 -22 8 -14Q17 -16 18 -8Q26 -1 18 7L10 15H-10Z',red),shape('M-11 13H11V21H-11Z',cream)],
  jelly:[shape('M-25 16L-17 -10Q-13 -21 -8 -15Q-1 -22 4 -16Q12 -22 18 -10L25 16Q4 24 -25 16Z','#e9a1d384',purple),line('M-12 10L-8 -6 M11 10L8 -6',cream,2)],
  broom:[shape('M-3 -24H2V3H-3Z',wood),shape('M-8 -1H7L18 20Q0 25 -18 20Z',gold),line('M-5 6L-10 17 M1 6V19 M5 7L9 17',wood)],
  dustpan:[shape('M-24 6L5 2L17 -7L23 10L-19 15Z',blue),line('M16 -5L28 -20',cream,3)],
  stamp:[shape('M-4 -3V-11Q-16 -22 0 -24Q15 -23 5 -11V-3L17 2V9H-17V2Z',wood),shape('M-20 9H20V15H-20Z',purple)],
  paper:[shape('M-18 -22H10L18 -14V21H-18Z',cream),line('M10 -21V-13H17 M-12 12H11',wood,2)],
  alarm:[shape('M0 -15A17 17 0 1 0 .1 -15Z',red),shape('M0 -11A13 13 0 1 0 .1 -11Z',cream),line('M0 -7V2L7 6 M-13 17L-17 22 M12 17L16 22 M-20 -13L-13 -20 M13 -20L20 -13',ink,3)],
  ice:[shape('M-27 4L-18 -5L1 -8L25 -3L29 3L12 9H-14Z',blue),line('M-16 -1L-5 -4 M2 2L14 -2',cream,2)],
  box:[shape('M-19 -7H19V19H-19Z',red),shape('M-4 -7H4V19H-4Z',gold)],
  lid:[shape('M-22 -4H22V4H-22Z',gold),line('M-2 -4Q-16 -19 -15 -8Q-15 -4 0 -3Q16 -18 14 -7Q12 -3 0 -3',red,3)],
  timer:[shape('M-15 -20H15Q15 -8 2 0Q16 9 15 20H-15Q-16 10 -2 0Q-16 -8 -15 -20Z','#a7dced44',blue),line('M-20 -21H20 M-20 21H20',wood,4),shape('M-11 17L0 9L11 17Z',gold)],
  accordion:[shape('M-20 -13L-13 -9L-7 -14L0 -9L7 -14L14 -9L20 -13V14L14 10L7 15L0 10L-7 15L-13 10L-20 14Z',red),line('M-13 -8V10 M-7 -12V13 M0 -8V10 M7 -12V13 M14 -8V10',cream),shape('M-25 -16H-19V17H-25Z M19 -16H25V17H19Z',purple)],
  boomerang:[shape('M-21 -18Q-7 -7 0 0Q12 -6 25 -8L22 -2L0 11Q-14 1 -24 -15Z',gold),line('M-17 -10L-13 -12 M15 -4L17 1',red,3)],
  pipe:[shape('M-14 -10H14V24H-14Z',mint),shape('M-19 -17H19V-6H-19Z',mint),line('M-15 -14H15',ink,3)],
  hook:[line('M0 -29V9Q0 23 -11 20Q-19 18 -15 8L-10 13',cream,3)],
  shell:[shape('M-20 12Q-24 -10 -7 -17Q11 -24 20 -5Q26 10 15 15Z',gold),line('M12 9Q22 -4 8 -11Q-6 -16 -12 -3Q-13 7 -3 9Q8 10 8 0Q7 -4 2 -3',wood,3)],
  rug:[shape('M-24 -10H25V12H-24Z',purple),line('M-19 -6H19V8H-19Z M-26 -9L-29 -10 M-26 0H-30 M-26 10L-29 12',cream,2)],
  slot:[shape('M-22 -23H22V22H-22Z',blue),shape('M-14 -13H14V-7H-14Z M-15 5H15V17H-15Z',ink),line('M-10 -18H3',cream,2)],
  coin:[shape('M0 -13A13 13 0 1 0 .1 -13Z',gold),line('M0 -7V7 M-4 -4L0 -7',cream,2.4)]
};

const tau=2*Math.PI;
function echo(c,chomp,p){
  const bite=chomp?.13+.58*(.5+.5*Math.cos(p*tau*2)):0;
  c.beginPath();c.arc(0,0,.53,Math.PI+bite,Math.PI+tau-bite);
  if(chomp){c.lineTo(0,.01);c.closePath();c.fillStyle='#504366';c.fill();}
  c.strokeStyle=purple;c.lineWidth=.075;c.stroke();
  if(chomp)oval(c,-.09,-.25,.056,.073,cream);
  else{
    for(const x of [-.16,.16])curve(c,x-.05,-.02,x,-.15,x+.06,-.02,.04,purple);
    curve(c,-.1,.12,0,.23,.1,.12,.038,purple);
  }
}
function crumbs(c,p){
  c.globalAlpha*=Math.sin(Math.PI*p);
  for(let i=0;i<9;i++){
    const a=i*tau/9, d=.13+p*(.53+(i%3)*.17);
    sparkle(c,Math.cos(a)*d,Math.sin(a)*d+p*p*.28,.08*(1-.35*p),i%2?mint:cream);
  }
}
export function drawActor(c,id,progress){
  if(id==='dot'||id==='oops'){hero(c,0,.54,1,1,id==='dot'?'happy':'surprised');return;}
  if(id==='echo'||id==='chomp'){echo(c,id==='chomp',progress);return;}
  if(id==='crumbs'){crumbs(c,progress);return;}
  if(id==='star'){sparkle(c,0,0,.43,gold);return;}
  if(id==='string'){curve(c,0,-.52,.12,.02,0,.52,.034,cream);return;}
  if(id==='ball'){oval(c,0,0,.25,.25,red);oval(c,-.06,-.08,.059,.044,cream);return;}
  c.scale(1/40,1/40);c.lineJoin='round';c.lineCap='round';
  for(const part of art[id]){
    part.outline??=new Path2D(part.path);
    if(part.fill){c.fillStyle=part.fill;c.fill(part.outline);}
    c.strokeStyle=part.stroke;c.lineWidth=part.width;c.stroke(part.outline);
  }
}
