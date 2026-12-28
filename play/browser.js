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
  function play(id) {
    if(!engaged || document.hidden || paused || muted) return;
    const player=audio[id];
    if(id!=='music') player.currentTime=0;
    player.play().catch(()=>{});
  }
  function update() {
    if(muted || paused || document.hidden) Object.values(audio).forEach(a=>a.pause());
    else play('music');
  }
  for(const name of ['pointerdown','keydown']) window.addEventListener(name,()=>{
    engaged=true;
    if(audio.music.paused) update();
  },{passive:true});
  document.addEventListener('visibilitychange',update);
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
    if(event!=='break'||!ready||paused||document.hidden) return;
    const resume=()=>{paused=false;update();};
    try {window.adBreak({type:'next',name:'table-round-end',beforeAd:()=>{paused=true;update();},afterAd:resume,adBreakDone:resume});}
    catch {resume();}
  };
})();
