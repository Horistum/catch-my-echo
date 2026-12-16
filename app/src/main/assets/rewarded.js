// Copyright (c) 2026 Milan Kucera.
// Horistum — All rights reserved.
// SPDX-License-Identifier: LicenseRef-Horistum-Proprietary

// The APK contains a short house ad. A local blob provides seekable media in the
// WebView, including devices whose asset response does not implement byte ranges.
export function playPilotAd(video,{onProgress,onComplete,onError}) {
  const controller=new AbortController();
  const options={signal:controller.signal};
  let url,timeout,closed=false;

  function stop() {
    if(closed)return;
    closed=true;clearTimeout(timeout);controller.abort();
    video.pause();video.removeAttribute('src');video.load();
    if(url)URL.revokeObjectURL(url);
  }
  function failed() {
    if(closed)return;
    stop();onError();
  }
  function watchdog() {
    clearTimeout(timeout);
    timeout=setTimeout(failed,12000);
  }
  video.muted=true;
  video.playsInline=true;
  video.disableRemotePlayback=true;
  video.addEventListener('contextmenu',event=>event.preventDefault(),options);
  video.disablePictureInPicture=true;
  video.addEventListener('timeupdate',()=>{
    if(!Number.isFinite(video.duration))return;
    watchdog();onProgress(Math.ceil(Math.max(0,video.duration-video.currentTime)));
  },options);
  video.addEventListener('error',failed,options);
  video.addEventListener('ended',()=>{
    // Only uninterrupted, visible playback can award the attempt. Never infer
    // completion from wall-clock time or from the modal being closed.
    const ranges=video.played;
    const complete=!document.hidden && Number.isFinite(video.duration) && video.duration>0 &&
      ranges.length===1 && ranges.start(0)<.25 && ranges.end(0)>=video.duration-.25;
    if(!complete){failed();return;}
    stop();onComplete();
  },options);
  watchdog();
  (async()=>{
    const response=await fetch('./pilot.webm',options);
    if(!response.ok)throw Error('Pilot video unavailable');
    const blob=await response.blob();
    if(closed)return;
    url=URL.createObjectURL(blob);
    video.src=url;
    await video.play();
  })().catch(failed);
  return stop;
}
