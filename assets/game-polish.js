/* GrandUrban shared game polish kit v1
   Safe progressive enhancement for existing canvas game pages. */
(()=>{'use strict';
const style=document.createElement('style');style.textContent=`
:root{color-scheme:dark;--gu-cyan:#67e8f9;--gu-violet:#a78bfa;--gu-panel:#0b1526}
body{background:radial-gradient(ellipse at 15% 5%,#163454 0,transparent 42%),radial-gradient(ellipse at 85% 90%,#28204b 0,transparent 40%),#070b16!important;color:#eef7ff!important}
canvas{border:1px solid #365578!important;border-radius:15px!important;box-shadow:0 0 0 1px #ffffff08,inset 0 0 40px #67e8f912,0 18px 50px #0008;image-rendering:auto;max-width:100%}
button{transition:transform .15s ease,filter .15s ease,box-shadow .15s ease!important;border:1px solid #ffffff30!important;box-shadow:0 5px 18px #0005}
button:hover{filter:brightness(1.13);transform:translateY(-1px)}button:active{transform:translateY(1px)}
h1{letter-spacing:-.03em;text-shadow:0 0 20px #67e8f933}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
`;document.head.appendChild(style);
document.querySelectorAll('canvas').forEach(c=>{c.setAttribute('aria-label',c.getAttribute('aria-label')||'GrandUrban game canvas');});
const hud=document.createElement('div');hud.id='gu-quality-hud';hud.style.cssText='display:flex;gap:8px;flex-wrap:wrap;margin:8px 0;color:#c9ddf5;font:12px system-ui';
[['🎮','GrandUrban'],['✨','Arcade polish'],['📱','Touch ready']].forEach(([icon,label])=>{const e=document.createElement('span');e.textContent=icon+' '+label;e.style.cssText='padding:6px 10px;border:1px solid #2b4564;background:#101b2d;border-radius:8px';hud.appendChild(e)});
const first=document.querySelector('canvas');if(first&&first.parentElement)first.parentElement.insertBefore(hud,first);
})();