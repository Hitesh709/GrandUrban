/* GrandUrban shared game polish kit v2 — richer arcade presentation + touch accessibility */
(()=>{'use strict';
const style=document.createElement('style');style.textContent=`
:root{color-scheme:dark;--gu-cyan:#67e8f9;--gu-violet:#a78bfa;--gu-panel:#0b1526}
body{background:radial-gradient(ellipse at 15% 5%,#163454 0,transparent 42%),radial-gradient(ellipse at 85% 90%,#28204b 0,transparent 40%),#070b16!important;color:#eef7ff!important}
canvas{border:1px solid #365578!important;border-radius:18px!important;box-shadow:0 0 0 1px #ffffff08,inset 0 0 45px #67e8f91b,0 18px 50px #0008;image-rendering:auto;max-width:100%;background-image:radial-gradient(#ffffff0c 1px,transparent 1px);background-size:18px 18px}
button{transition:transform .15s ease,filter .15s ease,box-shadow .15s ease!important;border:1px solid #ffffff30!important;box-shadow:0 5px 18px #0005;min-height:44px}
button:hover{filter:brightness(1.13);transform:translateY(-1px)}button:active{transform:translateY(1px)}
h1{letter-spacing:-.03em;text-shadow:0 0 20px #67e8f933}
.hud{box-shadow:0 8px 24px #0003;border:1px solid #345273!important;background:linear-gradient(110deg,#101b2d,#152640)!important;border-radius:14px!important}
.gu-upgrade{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 14px;color:#c9ddf5;font:12px system-ui}
.gu-upgrade span{padding:7px 10px;border:1px solid #2b4564;background:linear-gradient(135deg,#101b2d,#192941);border-radius:9px}
.gu-upgrade strong{color:#67e8f9}
@media(max-width:520px){body{padding:12px!important}.gu-upgrade span{font-size:11px}canvas{touch-action:manipulation}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
`;document.head.appendChild(style);
document.querySelectorAll('canvas').forEach(c=>{c.setAttribute('aria-label',c.getAttribute('aria-label')||'GrandUrban game canvas');});
const hud=document.createElement('div');hud.className='gu-upgrade';hud.innerHTML='<span>🎮 <strong>GrandUrban</strong> Arcade</span><span>✨ Enhanced visual polish</span><span>📱 Mobile-friendly controls</span>';// Optional synthesized arcade sound feedback with mute toggle.
let guSound=true,guAudio=null;try{guSound=localStorage.getItem('guSound')!=='off'}catch{}
const guSoundBtn=document.createElement('button');guSoundBtn.type='button';guSoundBtn.textContent=guSound?'🔊 Sound ON':'🔇 Sound OFF';guSoundBtn.setAttribute('aria-pressed',String(guSound));guSoundBtn.style.cssText='margin:0 0 12px;padding:9px 12px;border-radius:10px;background:#152640;color:#dff8ff;border:1px solid #365578;font-weight:700;cursor:pointer';
const guCanvas=document.querySelector('canvas');if(guCanvas&&guCanvas.parentElement)guCanvas.parentElement.insertBefore(guSoundBtn,guCanvas);
function guBlip(freq){if(!guSound)return;try{guAudio=guAudio||new(window.AudioContext||window.webkitAudioContext)();if(guAudio.state==='suspended')guAudio.resume();const o=guAudio.createOscillator(),g=guAudio.createGain();o.type='sine';o.frequency.value=freq||440;g.gain.setValueAtTime(.04,guAudio.currentTime);g.gain.exponentialRampToValueAtTime(.001,guAudio.currentTime+.09);o.connect(g);g.connect(guAudio.destination);o.start();o.stop(guAudio.currentTime+.1)}catch{}}
guSoundBtn.addEventListener('click',()=>{guSound=!guSound;guSoundBtn.textContent=guSound?'🔊 Sound ON':'🔇 Sound OFF';guSoundBtn.setAttribute('aria-pressed',String(guSound));try{localStorage.setItem('guSound',guSound?'on':'off')}catch{}if(guSound)guBlip(620)});
document.querySelectorAll('button').forEach(b=>{if(b!==guSoundBtn)b.addEventListener('click',()=>guBlip(380+Math.random()*360),{passive:true})});
const first=document.querySelector('canvas');if(first&&first.parentElement)first.parentElement.insertBefore(hud,first);

// Shared high-score persistence: works with each standalone game's existing score/best HUD.
const guScore=document.querySelector('#score'),guBest=document.querySelector('#best');
if(guScore&&guBest){
  const guSlug=(document.title.split('|')[0]||'game').trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g);
  const guKey='grandUrbanBest:'+guSlug;
  let guRecord=0;
  try{guRecord=Math.max(0,Number(localStorage.getItem(guKey))||0,Number(guBest.textContent)||0)}catch{}
  guBest.textContent=guRecord;
  let guLast=Number(guScore.textContent)||0;
  const guSave=()=>{
    const guNow=Number(guScore.textContent)||0;
    if(guNow>guRecord){guRecord=guNow;guBest.textContent=guRecord;try{localStorage.setItem(guKey,String(guRecord))}catch{}}
    guLast=guNow;
  };
  guSave();
  new MutationObserver(guSave).observe(guScore,{childList:true,characterData:true,subtree:true});
  window.addEventListener('pagehide',guSave);
}
})();