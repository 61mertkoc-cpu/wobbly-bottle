'use strict';
(() => {
  const splash = document.getElementById('loader');
  window.addEventListener('flutter-first-frame', () => splash.remove(), {once:true});
  setTimeout(() => {
    if (!splash.isConnected) return;
    const retry = document.createElement('a');
    retry.textContent = 'Yeniden dene / Reload';
    retry.href = location.href;
    splash.append(retry);
  }, 22000);
  const audio = {};
  let muted=false, engaged=false, paused=false, ready=false;
  function sound(id, name, volume, loop=false) {
    const player = new Audio();
    player.preload='none';
    player.src='assets/assets/'+name+'.mp3';
    player.volume=volume;
    player.loop=loop;
    audio[id]=player;
  }
  sound('music','bgm_party',0.21,true);
  sound('click','btn_click',0.55);
  sound('card','sound_card',0.7);
  let away=false, frozen=false, blurred=!document.hasFocus();
  function foreground() {
    return !away && !frozen && !blurred && !document.hidden && document.hasFocus();
  }
  function audible() {
    return engaged && !muted && !paused && foreground();
  }
  // A delayed play event must not restart sound after switching tabs.
  for(const player of Object.values(audio)) {
    player.addEventListener('playing',()=>{ if(!audible()) player.pause(); });
  }
  function play(id) {
    if(!audible()) return;
    const player=audio[id];
    if(id==='music' && !player.paused) return;
    if(id!=='music') player.currentTime=0;
    player.play().catch(()=>{});
  }
  function update() {
    if(!audible()) Object.values(audio).forEach(a=>a.pause());
    else play('music');
  }
  function refocus() {
    blurred=!document.hasFocus();
    update();
  }
  for(const name of ['pointerdown','keydown']) window.addEventListener(name,()=>{
    engaged=true;
    refocus();
  },{passive:true});
  window.addEventListener('blur',()=>{blurred=true;update();});
  window.addEventListener('focus',refocus);
  window.addEventListener('pagehide',()=>{away=true;update();});
  window.addEventListener('pageshow',()=>{away=false;refocus();});
  document.addEventListener('freeze',()=>{frozen=true;update();});
  document.addEventListener('resume',()=>{frozen=false;refocus();});
  document.addEventListener('visibilitychange',refocus);
  // The publisher can call this only after site approval and consent management.
  window.wbEnableAds = function(client) {
    if(!/^ca-pub-\d{16}$/.test(client) || location.protocol!=='https:' || window.adBreak) return;
    window.adsbygoogle=window.adsbygoogle||[];
    window.adBreak=window.adConfig=cfg=>window.adsbygoogle.push(cfg);
    const s=document.createElement('script');
    s.async=true; s.crossOrigin='anonymous';
    s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+client;
    s.dataset.adClient=client;
    s.dataset.adFrequencyHint='180s';
    document.head.append(s);
    window.adConfig({preloadAdBreaks:'on',onReady:()=>{ready=true;}});
  };
  window.wbAction=function(event) {
    if(event==='mute'||event==='unmute'){ muted=event==='mute';update();return; }
    if(event==='click'||event==='card'){ play(event);return; }
    if(event!=='break'||!ready||paused||!foreground()) return;
    const resume=()=>{paused=false;update();};
    try {window.adBreak({type:'next',name:'table-round-end',beforeAd:()=>{paused=true;update();},afterAd:resume,adBreakDone:resume});}
    catch {resume();}
  };
})();
