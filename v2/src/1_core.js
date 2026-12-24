'use strict';
/* ===== จำลองเหตุการณ์เครือข่าย v2 : แกนหลัก ===== */
const $=id=>document.getElementById(id);
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const stage=$('stage');
const R=new THREE.WebGLRenderer({antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;stage.appendChild(R.domElement);
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(40,1,0.1,900);
const HOME={p:V(60,54,74),t:V(1,0,-3)};cam.position.copy(HOME.p);
const ctl=new THREE.OrbitControls(cam,R.domElement);ctl.target.copy(HOME.t);ctl.enableDamping=true;ctl.dampingFactor=0.08;ctl.maxPolarAngle=Math.PI*0.47;ctl.minDistance=2;ctl.maxDistance=300;ctl.update();
{const c=document.createElement('canvas');c.width=16;c.height=512;const g=c.getContext('2d');const gr=g.createLinearGradient(0,0,0,512);gr.addColorStop(0,'#5d9fe0');gr.addColorStop(0.55,'#a9cff0');gr.addColorStop(1,'#e8f1f8');g.fillStyle=gr;g.fillRect(0,0,16,512);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;scene.background=t;}
scene.fog=new THREE.Fog(0xdbe8f3,180,420);
const hemi=new THREE.HemisphereLight(0xe3f0ff,0x7a8a62,0.62);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff0d8,1.55);sun.position.set(70,110,55);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-95,right:95,top:80,bottom:-80,near:10,far:320});sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;scene.add(sun);scene.add(sun.target);
function resize(){const w=stage.clientWidth,h=stage.clientHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
new ResizeObserver(resize).observe(stage);resize();

/* ---- วัสดุ ---- */
const MC={};
function M(c,o){const k=c+JSON.stringify(o||{});if(MC[k])return MC[k];return MC[k]=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8,metalness:0},o||{}));}
function tex(draw,w,h,rx,ry){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||1,ry||1);t.anisotropy=4;return t;}
function noise(g,w,h,base,vars,n,sz){g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){g.fillStyle=vars[i%vars.length];const s=Math.random()*sz+1;g.globalAlpha=Math.random()*0.35+0.1;g.fillRect(Math.random()*w,Math.random()*h,s,s);}g.globalAlpha=1;}
const TX={
grass:tex((g,w,h)=>noise(g,w,h,'#6f9a4c',['#5e8a3f','#80aa58','#678f45','#8db560'],5000,3),256,256,60,60),
asph:tex((g,w,h)=>noise(g,w,h,'#4a4e55',['#3e4248','#585c63','#52565c'],3000,2),256,256,20,2),
pave:tex((g,w,h)=>{g.fillStyle='#d9d3c7';g.fillRect(0,0,w,h);g.strokeStyle='#bfb7a8';g.lineWidth=2;for(let x=0;x<=w;x+=32)for(let y=0;y<=h;y+=16){g.strokeRect(x+((y/16)%2)*16,y,32,16);}},128,128,1,1),
tile:tex((g,w,h)=>{g.fillStyle='#e9e6df';g.fillRect(0,0,w,h);g.strokeStyle='#cfcac0';g.lineWidth=1.5;for(let x=0;x<=w;x+=32){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();g.beginPath();g.moveTo(0,x);g.lineTo(w,x);g.stroke();}},128,128,1,1),
wood:tex((g,w,h)=>{g.fillStyle='#a77b4f';g.fillRect(0,0,w,h);for(let i=0;i<40;i++){g.strokeStyle=i%2?'#946a42':'#b58a5d';g.lineWidth=1+Math.random()*2;g.beginPath();g.moveTo(0,i*6.4+Math.random()*3);g.lineTo(w,i*6.4+Math.random()*3);g.stroke();}},256,256,1,1),
conc:tex((g,w,h)=>noise(g,w,h,'#e4e1db',['#d7d3cb','#efece6','#dcd8d0'],2500,3),256,256,4,4)};
function tm(t,rx,ry,o){const c=t.clone();c.needsUpdate=true;c.repeat.set(rx,ry);return new THREE.MeshStandardMaterial(Object.assign({map:c,roughness:.85},o||{}));}
const MAT={
wall:M(0xf2efe9,{roughness:.9}),wall2:M(0xe2ddd3,{roughness:.9}),frame:M(0x3a4048,{roughness:.45,metalness:.3}),dark:M(0x23272d,{roughness:.5,metalness:.2}),
glass:new THREE.MeshStandardMaterial({color:0x8fb8d8,roughness:.05,metalness:.35,transparent:true,opacity:.38,depthWrite:false}),
slab:M(0xd8d4cc,{roughness:.85}),col:M(0xe9e5de,{roughness:.8}),wood:M(0xa77b4f,{roughness:.6}),steel:M(0xc8cdd3,{roughness:.3,metalness:.75}),
white:M(0xffffff,{roughness:.5}),board:M(0xfafafa,{roughness:.25}),green:M(0x3f8f3a,{roughness:.9}),leaf:M(0x4f9a44,{roughness:.85}),leaf2:M(0x6aa84f,{roughness:.85}),trunk:M(0x6b4a2f,{roughness:.9}),
roof:M(0x9aa3ad,{roughness:.7,metalness:.2}),tileRoof:M(0xb5583a,{roughness:.75}),chairB:M(0x2f5d8a,{roughness:.6}),screen:M(0x14304a,{emissive:0x2a6fb8,emissiveIntensity:.55,roughness:.3})};
const SH=o=>{o.castShadow=true;o.receiveShadow=true;return o;};
function box(w,h,d,m,x,y,z,p,ns){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);if(!ns)SH(o);(p||scene).add(o);return o;}
function cyl(rt,rb,h,m,x,y,z,p,seg){const o=SH(new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg||14),m));o.position.set(x,y,z);(p||scene).add(o);return o;}
function grp(p,x,y,z){const g=new THREE.Group();g.position.set(x||0,y||0,z||0);(p||scene).add(g);return g;}

/* ---- ป้าย ---- */
const LABELS=[];
function label(text,o){o=o||{};const fs=o.fs||44,pad=18;const c=document.createElement('canvas');const g=c.getContext('2d');g.font=(o.w||600)+' '+fs+'px Anuphan, sans-serif';const tw=Math.ceil(g.measureText(text).width);c.width=tw+pad*2;c.height=fs+pad*1.4;
const g2=c.getContext('2d');g2.font=(o.w||600)+' '+fs+'px Anuphan, sans-serif';g2.fillStyle=o.bg||'rgba(10,42,102,.92)';const r=Math.min(22,c.height/2);g2.beginPath();g2.moveTo(r,0);g2.arcTo(c.width,0,c.width,c.height,r);g2.arcTo(c.width,c.height,0,c.height,r);g2.arcTo(0,c.height,0,0,r);g2.arcTo(0,0,c.width,0,r);g2.fill();
g2.fillStyle=o.fg||'#fff';g2.textBaseline='middle';g2.textAlign='center';g2.fillText(text,c.width/2,c.height/2+2);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.minFilter=THREE.LinearFilter;
const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:o.dt===true,transparent:true,sizeAttenuation:!o.screen}));if(o.screen){const hh=0.034*(o.s||1);s.scale.set(hh*c.width/c.height,hh,1);}else{const sc=(o.s||1)*0.016;s.scale.set(c.width*sc,c.height*sc,1);}s.renderOrder=o.ro||10;s.userData.kind=o.kind||'lab';LABELS.push(s);(o.p||scene).add(s);if(o.pos)s.position.copy(o.pos);return s;}

/* ---- ผนังที่ซ่อนเมื่อบังกล้อง ---- */
const CUTW=[];
function cutWall(mesh,nx,nz){mesh.material=mesh.material.clone();mesh.userData.cut={n:V(nx,0,nz),fade:false};CUTW.push(mesh);return mesh;}
function wallBox(w,h,d,m,x,y,z,p,nx,nz){const o=box(w,h,d,m,x,y,z,p);if(nx!==undefined)cutWall(o,nx,nz);return o;}

/* ---- เวลา ---- */
let T=0;const clockEl=$('clock');let simMin=8*60;
function logE(t,cls){const li=document.createElement('li');const tm_=document.createElement('time');const h=Math.floor(simMin/60)%24,m=Math.floor(simMin%60);tm_.textContent=String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');li.appendChild(tm_);const s=document.createElement('span');s.textContent=t;if(cls)s.className=cls;li.appendChild(s);const L=$('log');L.insertBefore(li,L.firstChild);while(L.children.length>80)L.lastChild.remove();}
