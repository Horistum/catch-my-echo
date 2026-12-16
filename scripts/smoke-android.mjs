// Copyright (c) 2026 Milan Kucera.
// Horistum — All rights reserved.
// SPDX-License-Identifier: LicenseRef-Horistum-Proprietary

// Exercise the installed APK through its debug WebView and Android lifecycle.
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
const adb=(...args)=>execFileSync('adb',args,{encoding:'utf8'}).trim();
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
let inspectState=async()=>'';
async function until(read,description) {
  for(let i=0;i<100;i++){const value=await read();if(value)return value;await wait(150);}
  const state=await inspectState().catch(()=>null);
  throw Error('Timed out waiting for '+description+' '+JSON.stringify(state));
}
const pkg='com.horistum.catchmyecho';
adb('install','-r','build/catch-my-echo-0.6.0-debug.apk');
adb('shell','am','force-stop',pkg);
const launch=()=>adb('shell','am','start','-W','-n',pkg+'/.GameActivity');
launch();
let socket,port;
async function attach(){
  const pid=adb('shell','pidof',pkg);
  port=adb('forward','tcp:0','localabstract:webview_devtools_remote_'+pid);
  const tab=await until(async()=>{
    try{return (await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(t=>t.url==='https://game.local/index.html');}catch{return null;}
  },'local game page');
  socket=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
  let id=0;
  const pending=new Map();
  socket.onmessage=event=>{
    const response=JSON.parse(event.data);const callback=pending.get(response.id);
    if(callback){pending.delete(response.id);callback(response);}
  };
  return async function cdp(method,params){
    const seq=++id;
    const p=new Promise(resolve=>pending.set(seq,resolve));
    socket.send(JSON.stringify({id:seq,method,params}));
    const reply=await p;
    if(reply.error)throw Error(reply.error.message);return reply.result;
  }
}
try{
  let cdp=await attach();
  async function evaluate(expression,awaitPromise=false){
    const result=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise});
    if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    return result.result.value;
  }
  inspectState=()=>evaluate(`({
    mode:document.querySelector('#mode')?.textContent,
    clock:document.querySelector('#clock')?.textContent,
    dialog:!document.querySelector('#veil')?.hidden && document.querySelector('#dialogTitle')?.textContent,
    primary:document.querySelector('#primary')?.textContent
  })`);
  const mode=()=>evaluate("document.querySelector('#mode')?.textContent");
  async function tapSelector(selector){
    const {x,y}=await evaluate("(()=>{const r=document.querySelector('"+selector+"');r.scrollIntoView({block:'nearest'});const box=r.getBoundingClientRect();return {x:box.x+box.width/2,y:box.y+box.height/2};})()");
    await cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    await cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }
  const tap=id=>tapSelector('#'+id);
  async function playRecording(){
    await until(()=>evaluate(`document.querySelector('#mode').textContent==='Route saved' ||
      (document.querySelector('#mode').textContent==='Recording' &&
       parseFloat(document.querySelector('#clock').textContent)>=.1 && !document.querySelector('#primary').disabled)`),
      'recorded movement');
    if(await mode()==='Recording')await tap('primary');
    await until(async()=>['Route saved','Playback'].includes(await mode()),'sealed take');
    if(await mode()==='Route saved')await tap('primary');
    await until(async()=>await mode()==='Playback','playback');
  }
  await until(async()=>await mode()==='Survey','first room');
  // Exercise every bundled drawing in this WebView, including props shown for
  // only part of a gag. Each cartoon must move, be distinct and settle.
  const cartoonCount=await evaluate(`(async()=>{
    const {drawEnding,endings,endingDuration}=await import('./endings.js');
    const canvas=document.createElement('canvas');canvas.width=96;canvas.height=108;
    const ctx=canvas.getContext('2d');const signatures=new Set();
    function frame(id,fraction){
      ctx.setTransform(12,0,0,12,0,0);ctx.clearRect(0,0,8,9);
      drawEnding(ctx,id,fraction*endingDuration(id),{x:4,y:4});
      return canvas.toDataURL();
    }
    for(const id of [...endings.won,...endings.failed]){
      const frames=Array.from({length:15},(_,i)=>frame(id,i/14));
      if(new Set(frames).size<5 || frames.at(-1)!==frame(id,2))throw Error('Invalid frames: '+id);
      signatures.add([frames[4],frames[8],frames[11]].join('|'));
    }
    return signatures.size;
  })()`,true);
  assert.equal(cartoonCount,50);
  await tap('primary');await until(async()=>await mode()==='Recording','recording');
  const {x,y}=await evaluate("(()=>{const r=document.querySelector('canvas').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height*.7};})()");
  await cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  await cdp('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+45,y}]});
  await wait(220);
  await cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await playRecording();
  adb('shell','input','keyevent','KEYCODE_HOME');await wait(400);launch();
  await until(()=>evaluate("!document.querySelector('#veil').hidden"),'resume sheet');
  const clock=await evaluate("document.querySelector('#clock').textContent");await wait(300);
  assert.equal(await evaluate("document.querySelector('#clock').textContent"),clock);
  await tap('close');
  adb('shell','input','keyevent','KEYCODE_BACK');
  await until(()=>evaluate("document.querySelector('#dialogTitle').textContent==='Paused' && !document.querySelector('#veil').hidden"),'system Back');
  await tap('close');
  // Open room 3 with a returning 0.1 player's saved scores.
  await evaluate("localStorage.removeItem('campaign'); localStorage.setItem('best', JSON.stringify({crossing:10,relay:11})); localStorage.setItem('room','2')");
  await wait(1200);
  socket.close();adb('forward','--remove','tcp:'+port);
  adb('shell','am','force-stop',pkg);launch();
  cdp=await attach();
  await until(()=>evaluate("document.querySelector('#roomName')?.textContent==='Pulse Run'"),'legacy progress migration');
  await tap('tips');
  for(let i=1;i<=3;i++){
    await tapSelector('#dialogContent button');
    assert.equal(await evaluate("document.querySelectorAll('#dialogContent p').length"),i);
  }
  assert.equal(await evaluate("document.querySelectorAll('#dialogContent button').length"),0);
  await tap('close');await tap('tips');
  assert.equal(await evaluate("document.querySelectorAll('#dialogContent p').length"),3);
  await tap('close');
  const saved=()=>evaluate("JSON.parse(localStorage.campaign)");
  const motion=value=>cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value}]});
  const boardImage=()=>evaluate(`(()=>{
    const sample=document.createElement('canvas');
    sample.width=96;sample.height=108;
    sample.getContext('2d').drawImage(document.querySelector('#field'),0,0,96,108);
    return sample.toDataURL();
  })()`);
  async function checkMovingOutcome(){
    const initial=await boardImage();
    await until(async()=>await boardImage()!==initial,'animated result frames');
  }
  await motion('no-preference');
  async function dragUntilFall(){
    await cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    await cdp('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-55}]});
    await until(async()=>await mode()==='Try again','fall in room 3');
    await cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }
  for(let failure=1;failure<=4;failure++){
    await tap('primary');
    await until(async()=>await mode()==='Recording','next recording');
    await dragUntilFall();
    if(failure===1)await checkMovingOutcome();
    if(failure===2){
      const still=await boardImage();await wait(300);assert.equal(await boardImage(),still);
      await motion('no-preference');
    }
    if(failure===1)await motion('reduce');
    assert.equal(await evaluate("document.querySelector('#roomName').textContent"),'Pulse Run');
    assert.equal((await saved()).offer,failure===4);
    const seen=await evaluate("JSON.parse(localStorage.endingHistory).failed.seen");
    assert.equal(new Set(seen).size,failure);
    assert.equal(await evaluate("document.querySelector('#retries').textContent"),'Retries '+Math.max(0,3-failure)+'/3');
  }
  const history=await evaluate("localStorage.endingHistory");
  await wait(1200);socket.close();adb('forward','--remove','tcp:'+port);
  adb('shell','am','force-stop',pkg);launch();cdp=await attach();
  await until(()=>evaluate("document.querySelector('#roomName')?.textContent==='Pulse Run'"),'restored room after four failures');
  assert.equal(await evaluate("localStorage.endingHistory"),history);
  await motion('no-preference');
  // Cancel a playing ad, then watch it to completion. The reward stays in room 3.
  await tap('primary');
  await until(()=>evaluate("document.querySelector('#rewardVideo')?.currentTime>0.15"),'moving ad');
  await tap('close');assert.equal((await saved()).offer,true);
  await tap('primary');
  await until(async()=>(await saved()).bonusReady,'completed rewarded video');
  assert.equal((await saved()).used.pulse,3);assert.equal((await saved()).index,2);
  // A stationary recording and three ordinary touch drags clear room 3.
  await tap('primary');await playRecording();
  await until(async()=>await mode()==='Playback','right bank playback');
  async function drag(dx,dy,ms){
    await cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    await cdp('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx,y:y+dy}]});
    await wait(ms);
    await cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await wait(180);
  }
  await drag(56,0,1350);await drag(-2,-56,2450);await drag(-56,0,1450);
  await until(async()=>await mode()==='Room cleared','room 3 right bank without an echo jump');
  assert.equal((await saved()).unlocked,3);assert.ok((await saved()).results.pulse.best.points>0);
  // Replay down the middle to exercise the campaign restart after the bonus.
  await tap('secondary');await until(async()=>await mode()==='Playback','room 3 replay');
  await dragUntilFall();assert.equal((await saved()).offer,true);
  await tap('secondary');
  const state=await evaluate("JSON.parse(localStorage.getItem('campaign'))");
  assert.equal(state.index,0);assert.equal(state.unlocked,0);assert.equal(state.best.relay,11);
  await tap('menu');
  assert.equal(await evaluate("document.querySelectorAll('.roomrow').length"),33);
  assert.equal(await evaluate("document.querySelectorAll('.roomrow:disabled').length"),32);
  await tap('close');

  // Take the left bank, using the outer walls as repeatable stopping points.
  await tap('primary');await playRecording();
  await until(async()=>await mode()==='Playback','score run');
  async function move(key,ms){
    await cdp('Input.dispatchKeyEvent',{type:'keyDown',key,code:key});
    await wait(ms);
    await cdp('Input.dispatchKeyEvent',{type:'keyUp',key,code:key});
    await wait(200);
  }
  await move('ArrowLeft',1600);await move('ArrowUp',2400);
  await move('ArrowDown',275);await move('ArrowRight',1550);
  await until(async()=>await mode()==='Room cleared','score screen');
  const score=await evaluate("JSON.parse(localStorage.campaign).results.crossing");
  assert.ok(score.last.points>0 && score.last.distance>0 && score.last.seconds>0);
  assert.equal(score.last.points,score.best.points);
  assert.equal(await evaluate("document.querySelector('#points').textContent"),score.best.points+' pts');
  await checkMovingOutcome();
  assert.deepEqual((await saved()).results.crossing,score);
  await tap('signResult');
  await cdp('Input.insertText',{text:'River Echo'});
  await tap('claimNickname');
  await until(()=>evaluate("document.querySelector('#dialogTitle').textContent==='Scores'"),'signed scores');
  assert.equal(await evaluate("document.querySelector('#dialogContent li strong').textContent"),'River Echo');
  assert.equal((await saved()).book.players[0].results.crossing.best.points,score.best.points);
  await tap('close');await tap('menu');await tap('openScores');
  assert.equal(await evaluate("document.querySelectorAll('.score-entry').length"),3);
  console.log('APK passed all 50 distinct cartoons, restored rotation, the room 3 walking route, animated win and loss, reduced motion, touch, lifecycle, hints, retries, ad cancellation, full rewarded playback, restart and signed scores.');
}finally{
  socket?.close();
  adb('forward','--remove','tcp:'+port);
}
