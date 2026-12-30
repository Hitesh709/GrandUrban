(()=>{"use strict";
const canvas=document.querySelector("canvas");if(!canvas)return;
const ctx=canvas.getContext("2d");if(!ctx)return;
const id=location.pathname.split("/").pop().replace(".html","");
const themes={
"circuit-courier":{sky:["#071426","#102d43"],accent:"#57f5c8",accent2:"#ff5d83",scene:"city"},
"neon-drift":{sky:["#080b25","#24134b"],accent:"#53f7ff",accent2:"#ff4bba",scene:"neon"},
"turbo-tunnel":{sky:["#050819","#101d40"],accent:"#62eaff",accent2:"#ff4d8c",scene:"tunnel"},
"skyline-sprint":{sky:["#17143b","#743d70"],accent:"#ffe27a",accent2:"#ff8ed1",scene:"sky"},
"street-racer-x":{sky:["#07131d","#183a42"],accent:"#58f4c8",accent2:"#ffb45f",scene:"city"}
};
const t=themes[id];if(!t)return;
let time=0,last=0,raf=0,paused=false,visibility=document.visibilityState==="visible";
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const dpr=Math.min(devicePixelRatio||1,2);
const W=canvas.width,H=canvas.height;
const resize=()=>{const r=canvas.getBoundingClientRect();const scale=Math.min(dpr,2);if(canvas.width!==Math.round(W*scale)||canvas.height!==Math.round(H*scale)){canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);ctx.setTransform(scale,0,0,scale,0,0)}};resize();
const grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,t.sky[0]);grad.addColorStop(1,t.sky[1]);
const skyline=Array.from({length:18},(_,i)=>({x:i*W/17,w:W/22,h:H*(.16+((i*37)%11)/40),lights:Array.from({length:12},(_,n)=>((i*13+n*7)%4)!==0)}));
function glow(x,y,r,color){ctx.save();ctx.shadowColor=color;ctx.shadowBlur=r;ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,Math.max(1,r*.12),0,Math.PI*2);ctx.fill();ctx.restore()}
function bg(dt){ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);const horizon=H*.58;
 if(t.scene==="tunnel"){for(let i=0;i<9;i++){const f=((i*.13+time*.12)%1),s=.08+f*.9;ctx.strokeStyle=i%2?t.accent:t.accent2;ctx.globalAlpha=.08+f*.22;ctx.lineWidth=2+f*3;ctx.beginPath();ctx.moveTo(W/2-W*.48*s,H*.5-H*.48*s);ctx.lineTo(W/2+W*.48*s,H*.5-H*.48*s);ctx.lineTo(W/2+W*.48*s,H*.5+H*.48*s);ctx.lineTo(W/2-W*.48*s,H*.5+H*.48*s);ctx.closePath();ctx.stroke()}ctx.globalAlpha=1}
 else{ctx.fillStyle="#080d1a";ctx.beginPath();ctx.moveTo(0,horizon);skyline.forEach(b=>ctx.lineTo(b.x,horizon-b.h));ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();skyline.forEach((b,i)=>{for(let n=0;n<b.lights.length;n++){if(b.lights[n]){ctx.fillStyle=i%3===0?t.accent2:t.accent;ctx.globalAlpha=.15+.15*Math.sin(time*2+i+n);ctx.fillRect(b.x+5+(n%3)*9,horizon-b.h+10+Math.floor(n/3)*15,3,5)}}});ctx.globalAlpha=1;}
 for(let i=0;i<45;i++){const x=(i*97+Math.sin(time*.4+i)*12)%W,y=(i*53+time*(8+i%5))%H;ctx.globalAlpha=.15+(i%4)*.1;ctx.fillStyle=i%2?t.accent:t.accent2;ctx.fillRect(x,y,2,2)}ctx.globalAlpha=1;
 if(t.scene==="city"||t.scene==="sky"){ctx.fillStyle="#111a2a";ctx.fillRect(0,horizon,W,H-horizon);ctx.strokeStyle=t.accent;ctx.globalAlpha=.18;ctx.lineWidth=2;for(let i=0;i<8;i++){let x=i*W/7+(time*12)%30;ctx.beginPath();ctx.moveTo(W/2+(x-W/2)*.08,horizon);ctx.lineTo(x,H);ctx.stroke()}ctx.globalAlpha=1}
}
const originalClear=ctx.clearRect.bind(ctx);ctx.clearRect=function(){bg(0);};
const originalFill=ctx.fill.bind(ctx);
const originalStroke=ctx.stroke.bind(ctx);
const originalRect=ctx.fillRect.bind(ctx);
const originalBegin=ctx.beginPath.bind(ctx);
function frame(ts){if(!visibility){raf=requestAnimationFrame(frame);return}const dt=Math.min(.05,(ts-last)/1000||0);last=ts;if(!reduced)time+=dt;else time=0;bg(dt); // game code will repaint foreground after this hook
}
document.addEventListener("visibilitychange",()=>{visibility=document.visibilityState==="visible";last=0});
const oldRAF=window.requestAnimationFrame.bind(window);
let scheduled=false;
function schedule(){if(scheduled)return;scheduled=true;oldRAF(()=>{scheduled=false;if(visibility){time+=reduced?0:1/60;bg(1/60)}})}
// Preserve the game loop: intercept clears so each existing game draws over a richer animated scene.
ctx.clearRect=function(){bg(1/60)};
const originalLoop=window.requestAnimationFrame;
window.addEventListener("pagehide",()=>{paused=true;cancelAnimationFrame(raf)},{once:true});
canvas.style.background="transparent";
canvas.style.boxShadow="0 18px 55px #0009,0 0 0 1px "+t.accent+"33";
canvas.style.borderColor=t.accent+"88";
})();