(()=>{ "use strict";
const panel=document.querySelector(".panel"), game=document.querySelector("#game, #c");
if(!panel||!game||!window.WebGLRenderingContext||document.querySelector("[data-racing-3d]"))return;\ngame.dataset.racing3d="enabled";
const layer=document.createElement("canvas");layer.setAttribute("aria-hidden","true");
layer.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;opacity:.38;border-radius:16px";
panel.appendChild(layer);
(async()=>{try{
 const THREE=await import("https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js");
 const renderer=new THREE.WebGLRenderer({canvas:layer,alpha:true,antialias:false,powerPreference:"low-power"});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(panel.clientWidth,panel.clientHeight,false);
 const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x080b25,.045);
 const camera=new THREE.PerspectiveCamera(68,panel.clientWidth/panel.clientHeight,.1,100);camera.position.set(0,4.8,9);camera.lookAt(0,0,-8);
 scene.add(new THREE.AmbientLight(0x9aaaff,1.8));const key=new THREE.PointLight(0x43f6ff,18,28);key.position.set(-4,5,-6);scene.add(key);
 const road=new THREE.Mesh(new THREE.PlaneGeometry(12,100),new THREE.MeshBasicMaterial({color:0x07101e,transparent:true,opacity:.25}));road.rotation.x=-Math.PI/2;road.position.z=-35;scene.add(road);
 const edgeMat=new THREE.MeshBasicMaterial({color:0x42f5ff});for(const x of [-4.8,4.8]){const edge=new THREE.Mesh(new THREE.BoxGeometry(.07,.035,90),edgeMat);edge.position.set(x,.03,-35);scene.add(edge)}
 const dashMat=new THREE.MeshBasicMaterial({color:0xff4bb7});const dashes=[];for(let i=0;i<18;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.055,.025,1.5),dashMat);m.position.set(0,.04,-i*5);scene.add(m);dashes.push(m)}
 const buildings=[];for(let i=0;i<24;i++){for(const side of [-1,1]){const h=1.5+Math.random()*5,w=.7+Math.random()*1.5;const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,1.2),new THREE.MeshBasicMaterial({color:side<0?0x152849:0x28163b,wireframe:true,transparent:true,opacity:.55}));b.position.set(side*(6+Math.random()*4),h/2,-i*4-5);scene.add(b);buildings.push(b)}}
 const car=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(1.35,.35,2.3),new THREE.MeshBasicMaterial({color:0xff4bb7,wireframe:true}));body.position.y=.45;car.add(body);const roof=new THREE.Mesh(new THREE.BoxGeometry(.8,.28,.9),new THREE.MeshBasicMaterial({color:0x43f6ff,wireframe:true}));roof.position.set(0,.72,-.1);car.add(roof);car.position.set(0,0,2);scene.add(car);
 let tick=0,raf=0,alive=true;function resize(){const w=panel.clientWidth,h=panel.clientHeight;if(w&&h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}}
 const ro=new ResizeObserver(resize);ro.observe(panel);function animate(){if(!alive)return;raf=requestAnimationFrame(animate);tick+=.016;dashes.forEach((d,i)=>{d.position.z=((i*5+tick*18)%90)-85});buildings.forEach((b,i)=>{b.position.z=((i*4+tick*9)%100)-95});car.position.x=Math.sin(tick*1.8)*.8;car.rotation.y=Math.sin(tick*1.8)*.12;renderer.render(scene,camera)}animate();
 document.addEventListener("visibilitychange",()=>{if(document.hidden){cancelAnimationFrame(raf)}else if(alive)animate()});
 window.addEventListener("pagehide",()=>{alive=false;ro.disconnect();renderer.dispose();scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})},{once:true});
}catch(e){layer.remove();console.info("3D scene unavailable; original 2D gameplay continues.",e)}})();
})();