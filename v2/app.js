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
/* ===== ผังวิทยาลัยและอาคาร ===== */
const FH=3.6,NF=4;
const BLD={},ROOMS={},PICKS=[];
const pickMat=new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false});
function pickBox(w,h,d,x,y,z,p,ud){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),pickMat);o.position.set(x,y,z);o.userData=ud;(p||scene).add(o);PICKS.push(o);return o;}
function addRoom(key,name,bld,floor,x0,x1,z0,z1,g,kind,h){ROOMS[key]={key,name,bld,floor,x0,x1,z0,z1,g,kind,h:h||FH,cx:(x0+x1)/2,cz:(z0+z1)/2};pickBox(x1-x0-0.3,(h||FH)-0.4,z1-z0-0.3,(x0+x1)/2,((h||FH))/2,(z0+z1)/2,g,{kind:'room',key});}
function addBld(key,name,x0,x1,z0,z1,h,g,roof){BLD[key]={key,name,x0,x1,z0,z1,h,g,roof,cx:(x0+x1)/2,cz:(z0+z1)/2};BLD[key].pick=pickBox(x1-x0+0.6,h+0.6,z1-z0+0.6,(x0+x1)/2,h/2,(z0+z1)/2,scene,{kind:'bld',key});
BLD[key].lab=label(name,{pos:V((x0+x1)/2,h+2.2,(z0+z1)/2),s:1,screen:true,bg:'rgba(10,42,102,.94)',ro:20});}

/* ---- พื้นดิน ถนน ทางเดิน ---- */
{const g=SH(new THREE.Mesh(new THREE.PlaneGeometry(420,420),new THREE.MeshStandardMaterial({map:TX.grass,roughness:.95})));g.rotation.x=-Math.PI/2;g.position.y=-0.02;g.castShadow=false;scene.add(g);}
const paveM=(w,d)=>tm(TX.pave,w/2,d/2,{roughness:.9});
function slabG(w,d,m,x,z,y){const o=box(w,0.06,d,m,x,(y||0)+0.01,z);o.castShadow=false;return o;}
slabG(160,7,tm(TX.asph,40,2),0,43.5,-0.01);for(let x=-76;x<=76;x+=6)box(2.6,0.02,0.18,M(0xf4f4f4),x,0.05,43.5,scene,1);
slabG(160,2.2,paveM(160,2.2),0,38.9);
slabG(56,9,paveM(56,9),0,-11.5);                       // ลานหน้าอาคารเรียน
slabG(4,25,paveM(4,25),0,1.5);                          // ทางเดินกลาง
[-19.5,19.5].forEach(x=>slabG(3.4,52,paveM(3.4,52),x,12));// ทางเดินข้าง
slabG(10,3.4,paveM(10,3.4),24.5,-12.2);slabG(10,3.4,paveM(10,3.4),-30.5,-12.2); // ไปอาคาร Server / หอประชุม
slabG(10,3.4,paveM(10,3.4),25.5,11);slabG(8,3.4,paveM(8,3.4),-24.5,15);
slabG(26,22,tm(TX.asph,6,5),-40,16,-0.005);for(let i=0;i<9;i++){box(0.12,0.02,4.6,M(0xf4f4f4),-51+i*2.8,0.04,9.5,scene,1);box(0.12,0.02,4.6,M(0xf4f4f4),-51+i*2.8,0.04,22.5,scene,1);}
/* รั้วและประตู */
for(let x=-78;x<=78;x+=2.5){if(Math.abs(x)<4)continue;box(0.08,1.6,0.08,MAT.frame,x,0.8,37.6);}box(152,0.06,0.05,MAT.frame,0,1.5,37.6,scene,1);box(152,0.06,0.05,MAT.frame,0,0.7,37.6,scene,1);
[-4.2,4.2].forEach(x=>{box(0.9,2.6,0.9,MAT.wall2,x,1.3,37.6);box(1.1,0.2,1.1,MAT.frame,x,2.7,37.6);});
{const gh=grp(scene,8,0,35.5);box(3,2.6,2.4,MAT.wall,0,1.3,0,gh);box(3.4,0.2,2.8,MAT.frame,0,2.7,0,gh);box(2.2,1,0.05,MAT.glass,0,1.6,1.22,gh,1);label('ป้อมยาม',{pos:V(8,3.6,35.5),screen:true,s:0.87,bg:'rgba(60,64,72,.9)',ro:12});}
/* ต้นไม้ */
function tree(x,z,s){s=s||1;const g=grp(scene,x,0,z);cyl(0.12*s,0.18*s,2.2*s,MAT.trunk,0,1.1*s,0,g,8);const m=Math.random()<.5?MAT.leaf:MAT.leaf2;
[[0,2.9,0,1.25],[0.55,2.5,0.3,0.85],[-0.5,2.6,-0.25,0.9],[0.1,3.5,-0.1,0.8]].forEach(([a,b,c,r])=>{const l=SH(new THREE.Mesh(new THREE.IcosahedronGeometry(r*s,1),m));l.position.set(a*s,b*s,c*s);g.add(l);});return g;}
[[-60,-36],[-50,-38],[-30,-38],[-12,-37],[8,-37],[28,-37],[54,-36],[60,-20],[60,0],[60,20],[-62,-20],[-62,0],[-62,30],[-26,-6],[26,-6],[-26,4],[26,26],[-24,32],[12,35],[-12,35],[24,35],[50,26],[54,8],[-14,10],[14,10],[-30,32],[40,30],[-58,12]].forEach(([x,z])=>tree(x,z,0.9+Math.random()*0.35));
for(let z=-8;z<=34;z+=7){[-22,22].forEach(x=>{const g=grp(scene,x,0,z);cyl(0.05,0.07,4,MAT.frame,0,2,0,g,8);box(0.7,0.12,0.25,MAT.frame,0.25,4,0,g);box(0.5,0.05,0.18,M(0xfff3d6,{emissive:0xffe6a8,emissiveIntensity:.9}),0.35,3.93,0,g,1);});}
function bench(x,z,r,p){const g=grp(p||scene,x,0,z);g.rotation.y=r||0;box(1.8,0.06,0.45,MAT.wood,0,0.45,0,g);box(1.8,0.4,0.06,MAT.wood,0,0.72,-0.2,g);[-0.8,0.8].forEach(o=>box(0.06,0.45,0.42,MAT.frame,o,0.22,0,g));return g;}
[[-10,-9],[-6,-9],[6,-9],[10,-9]].forEach(([x,z])=>bench(x,z,Math.PI));

/* ===== อาคารเรียน 4 ชั้น ===== */
const MB={x0:-24,x1:24,z0:-30,z1:-16,zc:-18.6,rx:[-20,-10,0,10,20]};
const MBG=grp(scene);const FG=[null];
for(let k=1;k<=NF;k++){FG[k]=grp(MBG,0,(k-1)*FH,0);FG[k].userData.base=(k-1)*FH;}
const ROOFG=grp(MBG,0,NF*FH,0);
const ROOMTYPE={1:'canteen',2:'class',3:'lab',4:'lab'};
for(let k=1;k<=NF;k++){const g=FG[k],H=FH-0.3;
 box(48.8,0.3,14.8,MAT.slab,0,-0.15,-23,g);
 const fl=box(40,0.03,11.3,tm(TX.tile,20,6),0,0.015,-24.3,g);fl.castShadow=false;
 const cf=box(48,0.03,2.5,tm(TX.pave,24,1.2),0,0.015,-17.3,g);cf.castShadow=false;
 [-24,-20,-10,0,10,20,24].forEach(x=>[-30,-18.6,-16].forEach(z=>{if(k===1&&z===-18.6&&Math.abs(x)<20)return;box(0.45,H,0.45,MAT.col,x,H/2,z,g);}));
 box(48.8,0.45,0.35,MAT.slab,0,H-0.05,-16,g);box(48.8,0.45,0.3,MAT.slab,0,H-0.05,-30,g);
 /* ผนังด้านเหนือ: กระจกเต็มช่องพร้อมกรอบ */
 for(let b=0;b<4;b++){const x0=-20+b*10;const sp=wallBox(10,0.9,0.25,MAT.wall2,x0+5,0.45,-30,g,0,-1);
  const gl=box(9.6,2.0,0.06,MAT.glass,x0+5,1.95,-30,g,1);cutWall(gl,0,-1);wallBox(10,H-2.95,0.25,MAT.wall2,x0+5,2.95+(H-2.95)/2,-30,g,0,-1);
  for(let i=0;i<=8;i++){const mu=box(0.06,2.0,0.12,MAT.frame,x0+0.2+i*1.2,1.95,-30.05,g);cutWall(mu,0,-1);}
  const sill=box(10,0.08,0.4,MAT.frame,x0+5,0.92,-30.15,g);cutWall(sill,0,-1);}
 /* แกนบันได ปลายอาคาร */
 [-1,1].forEach(sd=>{const xo=sd*24;wallBox(0.25,H,14,MAT.wall,xo,H/2,-23,g,sd,0);wallBox(4,H,0.25,MAT.wall,sd*22,H/2,-30,g,0,-1);
  const vg=box(0.06,H-1,1.4,MAT.glass,xo+sd*0.13,H/2,-20.5,g,1);cutWall(vg,sd,0);});
 /* ผนังกั้นแกนบันไดกับห้อง */
 [-20,20].forEach(x=>box(0.2,H,11.4,MAT.wall,x,H/2,-24.3,g));
 /* ห้อง IDF ในแกนตะวันออก */
 box(4,H,0.2,MAT.wall,22,H/2,-25.5,g);
 addRoom('idf'+k,'ห้อง IDF ชั้น '+k,'MB',k,20.1,23.9,-29.9,-25.6,g,'idf');
 /* ราวกันตกระเบียง */
 if(k>1){const rg=box(48,1.0,0.04,MAT.glass,0,0.55,-16.05,g,1);box(48,0.06,0.1,MAT.steel,0,1.08,-16.05,g);}
 if(k>1){/* แบ่งห้อง */
  [-10,0,10].forEach(x=>box(0.2,H,11.4,MAT.wall,x,H/2,-24.3,g));
  for(let b=0;b<4;b++){const x0=-20+b*10,x1=x0+10;
   wallBox(1.0,H,0.2,MAT.wall,x0+0.6,H/2,MB.zc,g,0,1);                       // ข้างประตู
   wallBox(1.1,H-2.2,0.2,MAT.wall,x0+1.65,2.2+(H-2.2)/2,MB.zc,g,0,1);          // เหนือประตู
   wallBox(7.8,1.0,0.2,MAT.wall,x0+6.1,0.5,MB.zc,g,0,1);wallBox(7.8,H-2.3,0.2,MAT.wall,x0+6.1,2.3+(H-2.3)/2,MB.zc,g,0,1);
   const wg=box(7.8,1.3,0.05,MAT.glass,x0+6.1,1.65,MB.zc,g,1);cutWall(wg,0,1);
   const dr=box(1.0,2.1,0.05,M(0x8a5a35,{roughness:.6}),x0+1.65,1.05,MB.zc+0.3,g);dr.rotation.y=-1.0;dr.position.x+=0.3;cutWall(dr,0,1);
   const nm=k===2?(200+b+1)+'':('คอม '+(k*100+b+1));addRoom('r'+k+b,(k===2?'ห้องเรียน ':'ห้อง')+nm,'MB',k,x0,x1,-30,MB.zc,g,ROOMTYPE[k]);
   label(k===2?'ห้อง '+(200+b+1):'ห้องคอม '+(k*100+b+1),{p:g,pos:V(x0+5,H+0.05,MB.zc+0.6),screen:true,s:0.72,bg:'rgba(20,33,61,.85)',ro:9,kind:'roomlab'});}}
 else{addRoom('canteen','โรงอาหาร','MB',1,-20,20,-30,-16,g,'canteen');label('โรงอาหาร',{p:g,pos:V(0,H+0.05,-15.6),screen:true,s:0.87,bg:'rgba(20,33,61,.85)',ro:9,kind:'roomlab'});}
 /* บันได (ทั้งสองแกน) */
 const stair=(x,zA,dir)=>{const n=12,rise=FH/2/n,run=0.42;for(let i=0;i<n;i++){box(1.5,rise,run,MAT.slab,x-0.85,rise*(i+0.5),zA+dir*(i+0.5)*run,g);}
  box(3.4,0.2,1.6,MAT.slab,x,FH/2-0.1,zA+dir*(n*run+0.8),g);for(let i=0;i<n;i++){box(1.5,rise,run,MAT.slab,x+0.85,FH/2+rise*(i+0.5),zA+dir*(n*run-(i+0.5)*run),g);}
  box(0.05,1,n*run,MAT.steel,x,FH/2+0.5,zA+dir*n*run/2,g);};
 stair(-22,-29.6,1);stair(22,-17,-1);
}
/* หลังคา + ดาดฟ้า */
{const g=ROOFG;box(48.8,0.35,14.8,MAT.slab,0,0.17,-23,g);[[-24.3,0],[24.3,0]].forEach(([x])=>box(0.25,1.1,14.8,MAT.wall2,x,0.9,-23,g));box(48.8,1.1,0.25,MAT.wall2,0,0.9,-30.3,g);box(48.8,1.1,0.25,MAT.wall2,0,0.9,-15.7,g);
 for(let i=0;i<6;i++){const p=grp(g,-16+i*5.2,1.1,-26);p.rotation.x=-0.3;box(4.6,0.06,2.4,M(0x1f3a5c,{metalness:.5,roughness:.2}),0,0,0,p);}
 [8,10.5,13].forEach(x=>{box(1.6,1.1,0.8,MAT.white,x,0.9,-19,g);cyl(0.32,0.32,0.04,MAT.dark,x,1.46,-19,g,18);});
 cyl(1,1,1.8,M(0x3a6ea5,{roughness:.4}),19,1.6,-27,g,20);box(4.4,2.9,4,MAT.wall,22,1.45,-21,g);}
addBld('MB','อาคารเรียน 4 ชั้น',-24.4,24.4,-30.4,-15.6,NF*FH+1.2,MBG,ROOFG);

/* ===== อาคาร Server และห้อง NOC ===== */
const SBG=grp(scene);
{const g=SBG,H=4.4;box(14.4,0.3,12.4,MAT.slab,41,0.15,-24,g);const rf=box(13.6,0.04,11.6,M(0x8e98a3,{roughness:.5}),37.9,0.32,-24,g);rf.castShadow=false;
 wallBox(14.4,H,0.25,MAT.wall,41,H/2+0.3,-30,g,0,-1);wallBox(0.25,H,12,MAT.wall,34,H/2+0.3,-24,g,-1,0);wallBox(0.25,H,12,MAT.wall,48,H/2+0.3,-24,g,1,0);
 [[35.2,37],[39,42],[42.5,47.6]].forEach(([a,b])=>{const gl=box(b-a,H-0.6,0.06,MAT.glass,(a+b)/2,H/2,-18,g,1);cutWall(gl,0,1);});
 wallBox(14.4,0.6,0.3,MAT.frame,41,H+0.0,-18,g,0,1);[34,37.2,42,48].forEach(x=>{const c=box(0.3,H,0.3,MAT.frame,x,H/2+0.3,-18,g);cutWall(c,0,1);});
 box(0.15,H,12,MAT.glass,42,H/2+0.3,-24,g,1);
 const rf2=grp(scene,0,0,0);box(14.8,0.35,12.8,MAT.slab,41,H+0.5,-24,rf2);box(14.8,0.7,0.2,MAT.wall2,41,H+1.0,-17.7,rf2);
 [50,51.6].forEach(z=>{box(1.2,1.0,1.2,MAT.white,49.4,0.5,-27+z-50,g);});
 addRoom('srv','ห้อง Server','SB',1,34.2,42,-29.8,-18.2,g,'srv',H);addRoom('noc','ห้อง NOC','SB',1,42,47.8,-29.8,-18.2,g,'noc',H);
 addBld('SB','อาคาร Server · NOC',34,48,-30,-18,H+0.7,SBG,rf2);}

/* ===== หอประชุม ===== */
const AUG=grp(scene);
{const g=AUG,H=7.5;box(18.4,0.3,18.4,MAT.slab,-43,0.15,-23,g);
 const bm=M(0xcfa98a,{roughness:.9});wallBox(18,H,0.3,bm,-43,H/2,-32,g,0,-1);wallBox(0.3,H,18,bm,-52,H/2,-23,g,-1,0);wallBox(0.3,H,18,bm,-34,H/2,-23,g,1,0);
 wallBox(7,H,0.3,bm,-48.5,H/2,-14,g,0,1);wallBox(7,H,0.3,bm,-37.5,H/2,-14,g,0,1);wallBox(4,H-3,0.3,bm,-43,3+(H-3)/2,-14,g,0,1);
 [-44.5,-41.5].forEach(x=>{const d=box(1.4,2.8,0.06,MAT.glass,x,1.5,-13.9,g,1);cutWall(d,0,1);});
 box(8,0.25,3,MAT.frame,-43,3.3,-12.6,g);[-46.6,-39.4].forEach(x=>cyl(0.1,0.1,3.2,MAT.steel,x,1.6,-11.3,g,10));
 box(16,1,4,M(0x6b4a33,{roughness:.6}),-43,0.5,-29.8,g);box(11,4.5,0.08,MAT.board,-43,4.2,-31.8,g);
 for(let r_=0;r_<7;r_++){const z=-25+r_*1.35,y=0.3+r_*0.32;box(16,0.32,1.35,M(0x9d8d7c),-43,y-0.16,z,g);for(let s=0;s<12;s++){if(s===6)continue;const x=-50+s*1.25;box(0.5,0.08,0.45,MAT.chairB,x,y+0.42,z,g);box(0.5,0.5,0.06,MAT.chairB,x,y+0.68,z+0.22,g);}}
 const rf=grp(scene);{const t1=box(19.2,0.3,10.2,MAT.roof,-43,H+1.1,-27.6,rf);t1.rotation.x=0.22;const t2=box(19.2,0.3,10.2,MAT.roof,-43,H+1.1,-18.4,rf);t2.rotation.x=-0.22;}
 addRoom('aud','หอประชุม','AU',1,-51.8,-34.2,-31.8,-14.2,g,'aud',H);addBld('AU','หอประชุม',-52,-34,-32,-14,H+2.4,AUG,rf);}

/* ===== อาคารห้องเรียนอาหาร ===== */
const CKG=grp(scene);
{const g=CKG,H=4.2;box(18.4,0.3,14.4,MAT.slab,39,0.15,11,g);const fl=box(17.8,0.03,13.8,tm(TX.tile,9,7),39,0.31,11,g);fl.castShadow=false;
 wallBox(18,H,0.25,MAT.wall,39,H/2+0.3,4,g,0,-1);wallBox(0.25,H,14,MAT.wall,48,H/2+0.3,11,g,1,0);
 [[30.2,36],[37.6,47.8]].forEach(([a,b])=>{const gl=box(b-a,H-0.5,0.06,MAT.glass,(a+b)/2,H/2+0.3,18,g,1);cutWall(gl,0,1);});
 [[4.2,9.6],[12.4,17.8]].forEach(([a,b])=>{const gl=box(0.06,H-0.5,b-a,MAT.glass,30,H/2+0.3,(a+b)/2,g,1);cutWall(gl,-1,0);});
 [30,48].forEach(x=>[4,18].forEach(z=>box(0.3,H,0.3,MAT.frame,x,H/2+0.3,z,g)));wallBox(18,0.5,0.3,MAT.frame,39,H+0.3,18,g,0,1);wallBox(0.3,0.5,14,MAT.frame,30,H+0.3,11,g,-1,0);
 box(14,0.95,0.7,MAT.steel,39,0.78,4.6,g);box(14,1.3,0.05,M(0xffffff,{roughness:.2}),39,1.9,4.15,g);box(8,0.55,1,MAT.steel,39,3.6,4.8,g);
 const rf=grp(scene);box(18.8,0.35,14.8,MAT.slab,39,H+0.5,11,rf);
 addRoom('cook','ห้องเรียนอาหาร','CK',1,30.2,47.8,4.2,17.8,g,'cook',H);addBld('CK','อาคารเรียนอาหาร',30,48,4,18,H+0.7,CKG,rf);}

/* ===== ศาลาโถงกลางแจ้ง ===== */
const SAG=grp(scene);
{const g=SAG;box(18.6,0.45,10.6,M(0xd6cfc2),0,0.22,1,g);const fl=box(18,0.03,10,tm(TX.wood,6,4),0,0.46,1,g);fl.castShadow=false;
 [-8.6,-2.9,2.9,8.6].forEach(x=>[-3.6,5.6].forEach(z=>cyl(0.22,0.25,4,MAT.white,x,2.45,z,g,14)));
 const rf=grp(scene);const a=box(20,0.25,6.4,MAT.tileRoof,0,5.3,-1.1,rf);a.rotation.x=0.42;const b=box(20,0.25,6.4,MAT.tileRoof,0,5.3,3.1,rf);b.rotation.x=-0.42;box(20.2,0.3,0.3,MAT.wood,0,6.5,1,rf);
 [[-5,-0.5],[0,-0.5],[5,-0.5],[-5,2.6],[0,2.6],[5,2.6]].forEach(([x,z])=>{box(2.6,0.06,0.9,MAT.wood,x,1.18,z,g);[-1.1,1.1].forEach(o=>box(0.08,0.72,0.8,MAT.frame,x+o,0.82,z,g));[-0.62,0.62].forEach(o=>box(2.6,0.06,0.3,MAT.wood,x,0.9,z+o,g));});
 addRoom('sala','โถงกลางแจ้ง (ศาลา)','SA',1,-9,9,-4,6,g,'sala',4.5);addBld('SA','โถงกลางแจ้ง',-9.3,9.3,-4.3,6.3,6.8,SAG,rf);}

/* ===== สนามบาส ===== */
const CTG=grp(scene);
{const g=CTG;const c=document.createElement('canvas');c.width=1400;c.height=760;const q=c.getContext('2d');q.fillStyle='#2f7fb5';q.fillRect(0,0,1400,760);q.fillStyle='#d9773a';q.fillRect(60,60,1280,640);q.strokeStyle='#fff';q.lineWidth=7;q.strokeRect(60,60,1280,640);q.beginPath();q.moveTo(700,60);q.lineTo(700,700);q.stroke();q.beginPath();q.arc(700,380,85,0,7);q.stroke();
 [[60,1],[1340,-1]].forEach(([x,s])=>{q.strokeRect(s>0?x:x-270,280,270,200);q.beginPath();q.arc(x+s*270,380,85,0,7);q.stroke();q.beginPath();q.arc(x+s*55,380,330,s>0?-Math.PI/2:Math.PI/2,s>0?Math.PI/2:Math.PI*1.5);q.stroke();});
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;const pl=SH(new THREE.Mesh(new THREE.PlaneGeometry(30,16.3),new THREE.MeshStandardMaterial({map:t,roughness:.75})));pl.rotation.x=-Math.PI/2;pl.position.set(0,0.04,23.5);pl.castShadow=false;g.add(pl);
 [[-14.6,1],[14.6,-1]].forEach(([x,s])=>{cyl(0.1,0.12,3.4,MAT.steel,x-s*0.6,1.7,23.5,g,10);box(1.2,0.12,0.12,MAT.steel,x,3.3,23.5,g);box(0.06,1.05,1.8,MAT.white,x+s*0.5,3.45,23.5,g);const rim=new THREE.Mesh(new THREE.TorusGeometry(0.23,0.02,8,20),M(0xff5a1f));rim.rotation.x=Math.PI/2;rim.position.set(x+s*0.78,3.05,23.5);g.add(rim);});
 for(let i=0;i<3;i++)box(20,0.4,0.9,M(0xa9b2bc),0,0.2+i*0.4,14.4-i*0.9,g);
 [[-15.6,15],[15.6,15],[-15.6,32],[15.6,32]].forEach(([x,z])=>{cyl(0.1,0.13,8,MAT.frame,x,4,z,g,10);box(1.4,0.3,0.6,MAT.frame,x,8,z,g);});
 addRoom('court','สนามบาส','CT',1,-15,15,15.4,31.6,g,'court',4);addBld('CT','สนามบาส',-15.5,15.5,13.5,32,4.5,CTG,null);}

/* ลานจอดรถ */
{const cols=[0xb3121f,0xe8eaed,0x2b2f36,0x1f5fa8,0x9aa3ad,0xf2f2f2,0x3c6e47,0x8a1c1c];for(let i=0;i<8;i++){const g=grp(scene,-50.6+i*2.8+1.4,0,i%2?22.6:9.4);g.rotation.y=i%2?Math.PI:0;const pm=M(cols[i],{metalness:.55,roughness:.3});box(1.75,0.6,4.2,pm,0,0.62,0,g);box(1.55,0.55,2.1,MAT.glass,0,1.18,0.2,g);box(1.58,0.06,1.9,pm,0,1.47,0.25,g);[[-0.8,-1.3],[0.8,-1.3],[-0.8,1.3],[0.8,1.3]].forEach(([x,z])=>{const w=cyl(0.36,0.36,0.25,MAT.dark,x,0.36,z,g,16);w.rotation.z=Math.PI/2;});}
 label('ลานจอดรถ',{pos:V(-40,3,16),screen:true,s:1.16,bg:'rgba(60,64,72,.9)',ro:12});}
/* ===== คนที่มีโครงกระดูก (SkinnedMesh + Skeleton) ===== */
const BJ={hips:[null,0,0.95,0],spine:['hips',0,1.08,0],chest:['spine',0,1.28,0],neck:['chest',0,1.47,0],head:['neck',0,1.57,0],
lSh:['chest',0.07,1.42,0],lUA:['lSh',0.19,1.41,0],lFA:['lUA',0.215,1.13,0.0],lHand:['lFA',0.228,0.88,0.01],
rSh:['chest',-0.07,1.42,0],rUA:['rSh',-0.19,1.41,0],rFA:['rUA',-0.215,1.13,0.0],rHand:['rFA',-0.228,0.88,0.01],
lTh:['hips',0.095,0.93,0],lSn:['lTh',0.1,0.5,0.015],lFt:['lSn',0.1,0.085,0],rTh:['hips',-0.095,0.93,0],rSn:['rTh',-0.1,0.5,0.015],rFt:['rSn',-0.1,0.085,0]};
const BN=Object.keys(BJ),BI={};BN.forEach((n,i)=>BI[n]=i);
const PEOPLE=[];
const personMat=new THREE.MeshStandardMaterial({vertexColors:true,skinning:true,roughness:.68,metalness:0,transparent:false,side:THREE.DoubleSide});const GEOC={};
const SKIN=[0xf1c9a5,0xe0ac7e,0xc68a5c,0xa86b45,0xf6d5b8],HAIR=[0x1b1410,0x2b1d14,0x3b2a1e,0x0e0e10,0x5a3d26];
function buildPerson(o){
 const gk=[o.skin,o.shirt,o.pants,o.shoe,o.hair,o.fem,o.skirt,o.hat,o.apron,o.longSleeve,o.tuck].join('|');let geo=GEOC[gk];
 if(!geo){
 const pos=[],nrm=[],col=[],si=[],sw=[],idx=[];const tmpC=new THREE.Color();
 function push(p,n,c,ws){pos.push(p.x,p.y,p.z);nrm.push(n.x,n.y,n.z);tmpC.setHex(c);col.push(tmpC.r,tmpC.g,tmpC.b);const a=[0,0,0,0],b=[0,0,0,0];ws.slice(0,4).forEach((w,i)=>{a[i]=BI[w[0]];b[i]=w[1];});si.push(...a);sw.push(...b);}
 function addGeo(geo,mx,c,bone){geo=geo.index?geo.toNonIndexed():geo;geo.applyMatrix4(mx);const P=geo.attributes.position,N=geo.attributes.normal,base=pos.length/3;const p=V(0,0,0),n=V(0,0,0);for(let i=0;i<P.count;i++){p.fromBufferAttribute(P,i);n.fromBufferAttribute(N,i);push(p,n,typeof c==='function'?c(p):c,typeof bone==='function'?bone(p):[[bone,1]]);idx.push(base+i);}}
 /* แขนขา/ลำตัวต่อเนื่อง: ห่วงตามแนวจุด พร้อมน้ำหนักกระดูกแบบผสมที่ข้อต่อ */
 function limb(pts,rad,bones,colFn,seg){seg=Math.min(seg||8,9);const rings=[];const sub=3;
  for(let s=0;s<pts.length-1;s++){const a=pts[s],b=pts[s+1];const dir=V().subVectors(b,a).normalize();for(let k=0;k<=sub;k++){if(s>0&&k===0)continue;const f=k/sub;const c=V().lerpVectors(a,b,f);const r0=rad[s],r1=rad[s+1];const rx=(Array.isArray(r0)?r0[0]:r0)*(1-f)+(Array.isArray(r1)?r1[0]:r1)*f,rz=(Array.isArray(r0)?r0[1]:r0)*(1-f)+(Array.isArray(r1)?r1[1]:r1)*f;
   let ws=[[bones[s],1]];if(f<0.3&&s>0){const w=0.5+f/0.6;ws=[[bones[s],w],[bones[s-1],1-w]];}else if(f>0.7&&s<pts.length-2){const w=0.5+(1-f)/0.6;ws=[[bones[s],w],[bones[s+1],1-w]];}rings.push({c,dir,rx,rz,ws,t:(s+f)/(pts.length-1)});}}
  const ring0=rings.map(R_=>{const up=Math.abs(R_.dir.y)>0.9?V(1,0,0):V(0,1,0);const u=V().crossVectors(R_.dir,up).normalize(),v=V().crossVectors(u,R_.dir).normalize();const ptsR=[];for(let i=0;i<seg;i++){const a=i/seg*Math.PI*2;const off=V().addScaledVector(Math.abs(R_.dir.y)>0.9?V(1,0,0):u,Math.cos(a)*R_.rx).addScaledVector(Math.abs(R_.dir.y)>0.9?V(0,0,1):v,Math.sin(a)*R_.rz);ptsR.push({p:V().addVectors(R_.c,off),n:off.clone().normalize()});}return ptsR;});
  for(let r_=0;r_<rings.length-1;r_++)for(let i=0;i<seg;i++){const i2=(i+1)%seg;const quad=[[r_,i],[r_+1,i],[r_+1,i2],[r_,i],[r_+1,i2],[r_,i2]];quad.forEach(([rr,ii])=>{const q=ring0[rr][ii];push(q.p,q.n,colFn(rings[rr].t,q.p),rings[rr].ws);idx.push(pos.length/3-1);});}
  [0,rings.length-1].forEach(e=>{const R_=rings[e];const n=e?R_.dir.clone():R_.dir.clone().negate();for(let i=0;i<seg;i++){const i2=(i+1)%seg;[[R_.c],[ring0[e][e?i:i2].p],[ring0[e][e?i2:i].p]].forEach(([p])=>{push(p,n,colFn(R_.t,p),R_.ws);idx.push(pos.length/3-1);});}});}
 const sk=o.skin,shirt=o.shirt,pants=o.pants,shoe=o.shoe||0x1f1f22,hair=o.hair,fem=o.fem;
 const I=new THREE.Matrix4();const tr=(x,y,z,sx,sy,sz)=>new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion(),V(sx||1,sy||1,sz||1));
 /* ลำตัว */
 limb([V(0,0.84,0),V(0,0.97,0),V(0,1.1,0),V(0,1.27,0),V(0,1.41,0),V(0,1.47,0)],[[0.16,0.11],[0.165,0.115],[0.145,0.1],[0.17,0.115],[0.18,0.105],[0.07,0.065]],['hips','hips','spine','chest','chest','neck'],(t,p)=>p.y<(o.tuck?1.0:0.97)?pants:p.y>1.45?sk:shirt,10);
 limb([V(0,1.45,0.005),V(0,1.58,0.01)],[0.047,0.044],['neck','neck'],()=>sk,10);
 addGeo(new THREE.SphereGeometry(0.105,12,9),tr(0,1.665,0.012,0.92,1.12,1.02),sk,'head');
 addGeo(new THREE.SphereGeometry(0.112,12,6,0,Math.PI*2,0,Math.PI*0.52),tr(0,1.675,-0.004,0.95,1.1,1.05),hair,'head');
 if(fem){addGeo(new THREE.CylinderGeometry(0.1,0.115,0.26,12,1,true,Math.PI*0.6,Math.PI*1.8),tr(0,1.6,-0.005),hair,'head');}
 [-1,1].forEach(sd=>{addGeo(new THREE.SphereGeometry(0.014,8,6),tr(sd*0.036,1.68,0.097),0x1a1a1a,'head');addGeo(new THREE.SphereGeometry(0.02,8,6),tr(sd*0.1,1.665,0.0,0.5,1,0.8),sk,'head');});
 addGeo(new THREE.ConeGeometry(0.014,0.035,8),new THREE.Matrix4().compose(V(0,1.65,0.112),new THREE.Quaternion().setFromAxisAngle(V(1,0,0),Math.PI/2),V(1,1,1)),sk,'head');
 /* แขน */
 [['l',1],['r',-1]].forEach(([s,sd])=>{const P=n=>V(BJ[s+n][1],BJ[s+n][2],BJ[s+n][3]);
  addGeo(new THREE.SphereGeometry(0.06,8,6),tr(sd*0.185,1.405,0),shirt,s+'UA');
  limb([V(sd*0.19,1.43,0),P('FA'),P('Hand')],[0.054,0.042,0.034],[s+'UA',s+'FA'],(t,p)=>t<(o.longSleeve?0.95:0.28)?shirt:sk,10);
  addGeo(new THREE.SphereGeometry(0.042,7,5),tr(sd*0.232,0.825,0.012,0.72,1.25,1.0),sk,s+'Hand');
  /* ขา */
  const legCol=fem&&o.skirt?sk:pants;limb([V(sd*0.095,0.95,0),P('Sn'),P('Ft')],[0.078,0.056,0.041],[s+'Th',s+'Sn'],()=>legCol,10);
  addGeo(new THREE.BoxGeometry(0.088,0.065,0.24),tr(sd*0.1,0.035,0.045),shoe,s+'Ft');});
 if(fem&&o.skirt)addGeo(new THREE.CylinderGeometry(0.165,0.245,0.44,16,2,true),tr(0,0.74,0),pants,'hips');
 if(o.hat)addGeo(new THREE.CylinderGeometry(0.11,0.1,0.2,14),tr(0,1.83,0),0xffffff,'head');
 if(o.apron)addGeo(new THREE.BoxGeometry(0.3,0.55,0.02),tr(0,1.0,0.125),0xf4f4f4,'spine');
 geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nrm,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));GEOC[gk]=geo;}
 const mesh=new THREE.SkinnedMesh(geo,personMat);mesh.castShadow=true;mesh.frustumCulled=false;
 const bones={},arr=[];BN.forEach(n=>{const b=new THREE.Bone();b.name=n;bones[n]=b;arr.push(b);});
 BN.forEach(n=>{const [par,x,y,z]=BJ[n];if(par){const pj=BJ[par];bones[n].position.set(x-pj[1],y-pj[2],z-pj[3]);bones[par].add(bones[n]);}else bones[n].position.set(x,y,z);});
 mesh.add(bones.hips);mesh.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(arr));
 const root=new THREE.Group();root.add(mesh);(o.p||scene).add(root);root.position.copy(o.pos||V(0,0,0));root.rotation.y=o.rot||0;
 const P={root,mesh,b:bones,ph:Math.random()*6.28,o,helper:null,mode:'idle',t:Math.random()*10};PEOPLE.push(P);return P;}
function rnd(a,b){return a+Math.random()*(b-a);}
function pick(a){return a[Math.floor(Math.random()*a.length)];}
function student(p,pos,rot,extra){const fem=Math.random()<0.5;return buildPerson(Object.assign({p,pos,rot,fem,skin:pick(SKIN),hair:pick(HAIR),shirt:0xf7f7f5,pants:fem?0x1d2433:0x22324f,skirt:fem,tuck:true},extra||{}));}
function adult(p,pos,rot,shirt,extra){const fem=Math.random()<0.45;return buildPerson(Object.assign({p,pos,rot,fem,skin:pick(SKIN),hair:pick(HAIR),shirt,pants:pick([0x2b2f36,0x3a3a40,0x4a3b2c]),skirt:fem&&Math.random()<0.5,longSleeve:Math.random()<0.5},extra||{}));}
/* ---- ท่าทาง ---- */
function zero(P){BN.forEach(n=>P.b[n].rotation.set(0,0,0));P.b.hips.position.y=0.95;}
function poseWalk(P,ph,amp){const b=P.b,s=Math.sin(ph),c=Math.cos(ph);zero(P);
 const thL=-0.44*s*amp,thR=0.44*s*amp;b.lTh.rotation.x=thL;b.rTh.rotation.x=thR;
 const kL=amp*(1.0*Math.pow(Math.max(0,c),1.6)+0.12*Math.max(0,-c))+0.04,kR=amp*(1.0*Math.pow(Math.max(0,-c),1.6)+0.12*Math.max(0,c))+0.04;b.lSn.rotation.x=kL;b.rSn.rotation.x=kR;
 b.lFt.rotation.x=-(thL+kL)*0.75+0.12*amp*Math.max(0,s);b.rFt.rotation.x=-(thR+kR)*0.75+0.12*amp*Math.max(0,-s);
 b.hips.position.y=0.95-0.012*amp+0.02*amp*Math.cos(2*ph);b.hips.rotation.y=0.08*s*amp;b.hips.rotation.z=0.035*s*amp;
 b.spine.rotation.y=-0.05*s*amp;b.chest.rotation.y=-0.07*s*amp;b.spine.rotation.x=0.04*amp;b.neck.rotation.y=0.06*s*amp;
 b.lUA.rotation.x=0.36*s*amp;b.rUA.rotation.x=-0.36*s*amp;b.lUA.rotation.z=0.07;b.rUA.rotation.z=-0.07;
 b.lFA.rotation.x=-0.2-0.32*amp*Math.max(0,-s);b.rFA.rotation.x=-0.2-0.32*amp*Math.max(0,s);}
function poseIdle(P,t){zero(P);const b=P.b;b.chest.rotation.x=0.02*Math.sin(t*1.6);b.lUA.rotation.z=0.06;b.rUA.rotation.z=-0.06;b.lFA.rotation.x=-0.12;b.rFA.rotation.x=-0.12;b.head.rotation.y=0.25*Math.sin(t*0.37+P.ph);b.hips.rotation.y=0.03*Math.sin(t*0.5);}
function posePhone(P,t){poseIdle(P,t);const b=P.b;b.rUA.rotation.x=-0.45;b.rUA.rotation.z=0.1;b.rFA.rotation.x=-1.35;b.rHand.rotation.x=0.2;b.head.rotation.x=0.35;b.head.rotation.y=0;}
function poseSit(P,t,type){zero(P);const b=P.b;b.hips.position.y=0.53;b.lTh.rotation.x=-1.5;b.rTh.rotation.x=-1.5;b.lSn.rotation.x=1.45;b.rSn.rotation.x=1.45;b.lFt.rotation.x=0.05;b.rFt.rotation.x=0.05;
 b.spine.rotation.x=0.08;b.lUA.rotation.x=-0.45;b.rUA.rotation.x=-0.45;b.lUA.rotation.z=0.12;b.rUA.rotation.z=-0.12;b.lFA.rotation.x=-0.95;b.rFA.rotation.x=-0.95;
 if(type==='type'){b.lHand.rotation.x=0.15*Math.sin(t*9);b.rHand.rotation.x=0.15*Math.sin(t*8+1);}b.head.rotation.x=0.12;b.head.rotation.y=0.08*Math.sin(t*0.4+P.ph);}
function poseTeach(P,t){poseIdle(P,t);const b=P.b;const w=Math.sin(t*0.9);b.rUA.rotation.x=-0.9-0.3*w;b.rUA.rotation.z=-0.25;b.rFA.rotation.x=-0.5;b.head.rotation.y=0.4*Math.sin(t*0.3);}
function poseCook(P,t){poseIdle(P,t);const b=P.b;b.spine.rotation.x=0.15;b.lUA.rotation.x=-0.6;b.rUA.rotation.x=-0.7+0.2*Math.sin(t*4+P.ph);b.lFA.rotation.x=-0.8;b.rFA.rotation.x=-0.9;b.head.rotation.x=0.3;}
function posePlay(P,ph,amp){poseWalk(P,ph,amp*1.4);P.b.spine.rotation.x=0.12;}
/* ---- โครงกระดูก ---- */
let showBones=false;
function setBones(on){showBones=on;PEOPLE.forEach(P=>{if(on&&!P.helper){P.helper=new THREE.SkeletonHelper(P.mesh);P.helper.material.linewidth=2;P.helper.material.color.setHex(0xff3355);scene.add(P.helper);}if(P.helper)P.helper.visible=on&&isShown(P.root);});personMat.transparent=on;personMat.opacity=on?0.35:1;personMat.depthWrite=!on;personMat.needsUpdate=true;}
function isShown(o){while(o){if(!o.visible)return false;o=o.parent;}return true;}
/* ---- คนเดิน ---- */
const WALKERS=[];
const NAV={A:V(0,0,-12),B:V(-26,0,-12),C:V(26,0,-12),D:V(0,0,8),E:V(-19.5,0,15),F:V(19.5,0,11),G:V(30,0,11),H:V(-34,0,-12),I:V(-43,0,-10.5),J:V(36,0,-12),K:V(39,0,-16.6),L:V(-19.5,0,36),M:V(19.5,0,36),N:V(0,0,13.2),O:V(-28,0,15),P:V(0,0,-17.2),Q:V(-19.5,0,-8),S:V(19.5,0,-8)};
const NAVE=[['A','B'],['A','C'],['A','P'],['A','D'],['B','H'],['H','I'],['C','J'],['J','K'],['B','Q'],['Q','E'],['C','S'],['S','F'],['F','G'],['E','O'],['D','N'],['E','L'],['F','M'],['N','E'],['N','F'],['L','M']];
const NADJ={};Object.keys(NAV).forEach(k=>NADJ[k]=[]);NAVE.forEach(([a,b])=>{NADJ[a].push(b);NADJ[b].push(a);});
function navPath(a,b){const prev={[a]:null},q=[a];while(q.length){const c=q.shift();if(c===b)break;NADJ[c].forEach(n=>{if(!(n in prev)){prev[n]=c;q.push(n);}});}const out=[];let c=b;while(c){out.unshift(c);c=prev[c];}return out;}
function addWalker(P,cfg){const w=Object.assign({P,path:[],speed:rnd(1.05,1.45),wait:rnd(0,4),phone:Math.random()<0.25,node:cfg.start},cfg);WALKERS.push(w);return w;}
function walkerNext(w){if(w.kind==='out'){const keys=Object.keys(NAV).filter(k=>k!==w.node);const to=pick(keys);const ks=navPath(w.node,to);w.path=ks.slice(1).map(k=>NAV[k].clone().add(V(rnd(-0.9,0.9),0,rnd(-0.9,0.9))));w.node=to;if(to==='P')w.path.push(V(rnd(-17,17),0,rnd(-26,-20)));}
 else if(w.kind==='corr'){const x=rnd(-22,22);w.path=[V(x,0,-17.3)];if(Math.random()<0.35){const b=Math.floor(rnd(0,4));const dx=-20+b*10+1.65;w.path=[V(dx,0,-17.3),V(dx,0,-20.5),V(dx+rnd(1,6),0,rnd(-27,-21))];w.back=[V(dx,0,-20.5),V(dx,0,-17.3)];}}
 else if(w.kind==='court'){w.path=[V(rnd(-12,12),0,rnd(17.5,29.5))];}}
function updWalker(w,dt){const P=w.P;if(w.wait>0){w.wait-=dt;if(w.kind==='court')posePlay(P,P.ph+=dt*9,0.2);else if(w.phone)posePhone(P,T);else poseIdle(P,T);if(w.wait<=0&&!w.path.length){if(w.back){w.path=w.back;w.back=null;}else walkerNext(w);}return;}
 if(!w.path.length){w.wait=w.kind==='court'?rnd(0.3,1.2):rnd(2,8);return;}
 const tgt=w.path[0],p=P.root.position;const dx=tgt.x-p.x,dz=tgt.z-p.z,d=Math.hypot(dx,dz);const sp=w.kind==='court'?w.speed*2.1:w.speed;
 if(d<0.15){w.path.shift();if(!w.path.length)w.wait=w.kind==='court'?rnd(0.2,1):rnd(2,9);return;}
 const want=Math.atan2(dx,dz);let da=want-P.root.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));P.root.rotation.y+=da*Math.min(1,dt*7);
 const st=Math.min(d,sp*dt);p.x+=Math.sin(P.root.rotation.y)*st;p.z+=Math.cos(P.root.rotation.y)*st;
 P.ph+=sp/1.38*Math.PI*2*dt;if(w.kind==='court')posePlay(P,P.ph,1);else{poseWalk(P,P.ph,Math.min(1,sp/1.3));if(w.phone){const b=P.b;b.rUA.rotation.x=-0.4;b.rFA.rotation.x=-1.3;b.head.rotation.x=0.3;}}}
/* ===== ภายในห้อง อุปกรณ์เครือข่าย กล้อง และคน ===== */
const CLICK=[],DEV=[],APS=[],CAMS=[],LINKS=[],IDF=[null];const NET={};
const ledG=M(0x22dd66,{emissive:0x22dd66,emissiveIntensity:1.3}),ledB=M(0x3aa0ff,{emissive:0x3aa0ff,emissiveIntensity:1.2}),ledR=M(0xff2a2a,{emissive:0xff2a2a,emissiveIntensity:1.5}),ledO=M(0xffa21f,{emissive:0xffa21f,emissiveIntensity:1.3});
function hit(w,h,d,x,y,z,p,ud){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),pickMat);o.position.set(x,y,z);o.userData=ud;(p||scene).add(o);CLICK.push(o);return o;}
const NAMES_F=['กัญญา','ณิชา','พิมพ์ชนก','ศิริพร','ธนพร','วรรณา','สุภาวดี','อรอุมา','ปวีณา','ชลธิชา'],NAMES_M=['ธนากร','ภัทรพล','กิตติศักดิ์','ณัฐวุฒิ','ศุภชัย','วีรภัทร','อนุชา','ปิยะ','สุรเชษฐ์','ชยพล'],SUR=['แก้วประเสริฐ','ทองดี','ศรีสุข','บุญมา','จันทร์เพ็ญ','วงศ์ใหญ่','สายทอง','พรหมมา'];
let ipN=20;const mac=()=>Array.from({length:6},(_,i)=>i?Math.floor(Math.random()*256).toString(16).padStart(2,'0').toUpperCase():'3C').join(':');
function rack(p,x,z,units,label_,ud,h){const g=grp(p,x,0,z);h=h||2.0;box(0.62,h,0.9,MAT.dark,0,h/2,0,g);box(0.56,h-0.1,0.02,M(0x14171b,{roughness:.3,metalness:.5}),0,h/2,0.46,g);
 const leds=[];units.forEach((u,i)=>{const y=0.25+i*0.28;box(0.52,0.2,0.04,M(u.c||0x2d333b,{metalness:.5,roughness:.35}),0,y,0.47,g);for(let q=0;q<6;q++)leds.push(box(0.025,0.025,0.02,u.led||ledG,-0.2+q*0.05,y+0.04,0.495,g,1));});
 if(ud){const hb=hit(0.8,h+0.2,1.1,x,h/2,z,p,ud);}return {g,leds};}
/* --- เส้นทางสาย --- */
function linkPath(pts,parent,kind,id,ud){const path=new THREE.CurvePath();for(let i=0;i<pts.length-1;i++)path.add(new THREE.LineCurve3(pts[i],pts[i+1]));
 const col={fiber:0xf2c200,lan:0x2f7df6,poe:0xff8a1f}[kind];const r={fiber:0.06,lan:0.045,poe:0.035}[kind];const segs=Math.max(8,Math.round(path.getLength()*3));
 const mesh=new THREE.Mesh(new THREE.TubeGeometry(path,segs,r,6,false),new THREE.MeshStandardMaterial({color:col,roughness:.5,emissive:col,emissiveIntensity:.18}));mesh.castShadow=false;(parent||scene).add(mesh);
 const L={id,kind,path,mesh,parent:parent||scene,len:path.getLength(),pk:[],ud,ok:true};if(ud){mesh.userData=Object.assign({},ud);CLICK.push(mesh);}
 const n=Math.max(1,Math.min(5,Math.round(L.len/8)));for(let i=0;i<n*2;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(kind==='fiber'?0.13:0.1,8,6),new THREE.MeshBasicMaterial({color:0x22c55e}));m.userData.t=i/(n*2);m.userData.dir=i%2?1:-1;L.parent.add(m);L.pk.push(m);}
 LINKS.push(L);return L;}

/* ===== ห้อง Server / NOC ===== */
{const g=SBG;
 NET.isp1R=rack(g,36,-28.6,[{c:0x30343b},{c:0x30343b}],'',{kind:'isp',i:1});
 NET.coreR=rack(g,37.3,-28.6,[{c:0x7a1f2b,led:ledG},{c:0x7a1f2b},{c:0x1f3a5c,led:ledB},{c:0x1f3a5c,led:ledB}],'',null);
 hit(0.8,0.7,1.1,37.3,0.45,-28.6,g,{kind:'fw'});hit(0.8,0.7,1.1,37.3,1.2,-28.6,g,{kind:'core'});
 NET.upsR=rack(g,38.6,-28.6,[{c:0x2b2f36,led:ledO},{c:0x2b2f36,led:ledO},{c:0x2b2f36,led:ledO}],'',{kind:'ups'});
 rack(g,39.9,-28.6,[{c:0x30343b},{c:0x30343b},{c:0x30343b},{c:0x30343b},{c:0x30343b}],'',null);
 [[40.8,-26],[40.8,-21.8]].forEach(([x,z])=>{box(0.9,2.1,1.2,MAT.white,x,1.35,z,g);box(0.7,0.9,0.02,MAT.dark,x-0.46,1.6,z,g);});
 label('Firewall',{p:g,pos:V(37.3,3.0,-28.1),screen:true,s:0.65,bg:'rgba(200,16,46,.9)',kind:'devlab'});label('Core Switch',{p:g,pos:V(37.3,2.62,-28.1),screen:true,s:0.61,bg:'rgba(60,64,72,.92)',kind:'devlab'});label('ISP',{p:g,pos:V(36,2.62,-28.1),screen:true,s:0.61,bg:'rgba(60,64,72,.92)',kind:'devlab'});label('UPS',{p:g,pos:V(38.6,2.62,-28.1),screen:true,s:0.61,bg:'rgba(22,128,61,.92)',kind:'devlab'});
 /* NOC */
 box(3.4,0.06,0.8,MAT.wood,44.6,1.05,-24.5,g);[-1,0,1].forEach(o=>{box(0.6,0.36,0.03,MAT.dark,44.6+o*0.75,1.36,-24.75,g);box(0.56,0.32,0.01,MAT.screen,44.6+o*0.75,1.36,-24.73,g);});
 for(let r_=0;r_<2;r_++)for(let c_=0;c_<3;c_++){box(1.3,0.75,0.05,MAT.dark,43.4+c_*1.35,1.6+r_*0.8,-29.75,g);box(1.24,0.7,0.01,M(0x274b6b,{emissive:0x3b7fc0,emissiveIntensity:.6}),43.4+c_*1.35,1.6+r_*0.8,-29.72,g);}
 NET.nvrR=rack(g,47.1,-28.6,[{c:0x30343b,led:ledB},{c:0x30343b,led:ledB},{c:0x2a3a4a,led:ledG},{c:0x2a3a4a,led:ledG}],'',{kind:'nvr'});
 label('NVR · WLC',{p:g,pos:V(47.1,2.62,-28.1),screen:true,s:0.61,bg:'rgba(60,64,72,.92)',kind:'devlab'});label('Video Wall',{p:g,pos:V(44.75,3.4,-29.5),screen:true,s:0.61,bg:'rgba(60,64,72,.92)',kind:'devlab'});
 const op=adult(g,V(44.6,0.3,-23.6),Math.PI,0x0a2a66);op.sit=true;}
/* สาย ISP */
NET.isp1=linkPath([V(62,0.05,40),V(62,0.05,-24),V(48.4,0.6,-24),V(36,1.2,-28.1)],scene,'fiber','isp1',{kind:'isp',i:1});
NET.isp2=linkPath([V(36,0.05,-46),V(36,0.05,-31),V(36,0.9,-29.2)],scene,'fiber','isp2',{kind:'isp',i:2});
label('ISP หลัก',{pos:V(62,2.2,30),screen:true,s:0.87,bg:'rgba(242,194,0,.95)',fg:'#14213d',kind:'devlab'});label('ISP สำรอง',{pos:V(36,2.2,-44),screen:true,s:0.87,bg:'rgba(242,194,0,.95)',fg:'#14213d',kind:'devlab'});

/* ===== ตู้ IDF ทุกชั้น + backbone ===== */
NET.trench=linkPath([V(37.3,1.6,-28.1),V(34.6,0.4,-28.1),V(34.6,0.08,-31),V(23.7,0.08,-31),V(23.7,0.08,-29.6)],scene,'fiber','bb0',{kind:'core'});
for(let k=1;k<=NF;k++){const g=FG[k];const r_=rack(g,22.9,-28.9,[{c:0x2d333b},{c:0x2d333b},{c:0x6b2d2d,led:ledO}],'',{kind:'idf',k});IDF[k]={k,leds:r_.leds,g};
 IDF[k].riser=linkPath([V(23.7,0,-29.6),V(23.7,1.2,-29.6),V(23.3,1.2,-28.9)],g,'fiber','riser'+k,{kind:'idf',k});
 if(k<NF){const rz=linkPath([V(23.75,0,-29.65),V(23.75,FH,-29.65)],g,'fiber','up'+k,null);}
 label('IDF ชั้น '+k,{p:g,pos:V(22.9,2.55,-28.4),screen:true,s:0.58,bg:'rgba(107,45,45,.92)',kind:'devlab'});}
/* ===== AP ===== */
function makeAP(name,room,p,x,y,z,lanPts,loc,outdoor){const g=grp(p,x,y,z);const body=cyl(0.2,0.22,0.06,MAT.white,0,0,0,g,20);const led=box(0.05,0.02,0.05,ledG,0,-0.035,0.12,g,1);
 if(outdoor){box(0.18,0.32,0.1,MAT.white,0,-0.2,0,g);}
 const ring=new THREE.Mesh(new THREE.RingGeometry(0.85,1,40),new THREE.MeshBasicMaterial({color:0x38bdf8,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=-y+0.05;g.add(ring);
 const i=APS.length;const hb=hit(0.6,0.4,0.6,x,y,z,p,{kind:'ap',i});
 const lb=label('AP '+name,{p,pos:V(x,y+0.55,z),screen:true,s:0.55,bg:'rgba(22,128,61,.92)',kind:'aplab'});
 const lan=linkPath(lanPts,p,'lan','lan'+i,{kind:'cable',i});
 const A={i,name,room,p,g,pos:V(x,y,z),led,ring,lb,lan,loc,floor:ROOMS[room]?ROOMS[room].floor:1,bld:ROOMS[room]?ROOMS[room].bld:'',up:true,load:0};APS.push(A);return A;}
for(let k=1;k<=NF;k++){const g=FG[k],y=FH-0.42;
 if(k===1){[-10,10].forEach((x,j)=>makeAP('โรงอาหาร '+(j+1),'canteen',g,x,y,-23,[V(22.6,2.1,-28.5),V(22.6,y,-28.5),V(21.5,y,-17.6),V(x,y,-17.6),V(x,y,-23)],'โรงอาหาร ชั้น 1'));}
 else for(let b=0;b<4;b++){const x=-15+b*10,nm=String(k*100+b+1);makeAP(nm,'r'+k+b,g,x,y,-24.3,[V(22.6,2.1,-28.5),V(22.6,y,-28.5),V(21.5,y,-17.6),V(x+3.4,y,-17.6),V(x+3.4,y,-20),V(x,y,-24.3)],(k===2?'ห้องเรียน ':'ห้องคอม ')+nm+' ชั้น '+k);}}
/* อาคารอื่น: สวิตช์ปลายทาง + AP */
function edge(name,p,x,z,bbPts,ud){const r_=rack(p,x,z,[{c:0x2d333b},{c:0x6b2d2d,led:ledO}],'',ud,1.3);const L=linkPath(bbPts,scene,'fiber','bb_'+name,ud);label('สวิตช์ '+name,{p,pos:V(x,1.9,z+0.4),screen:true,s:0.52,bg:'rgba(107,45,45,.92)',kind:'devlab'});return {leds:r_.leds,link:L};}
NET.edgeAU=edge('หอประชุม',AUG,-51.2,-15.4,[V(34.6,0.08,-31),V(34.6,0.08,-33.5),V(-53,0.08,-33.5),V(-53,0.08,-15.4),V(-51.2,0.9,-15.4)],{kind:'edge',e:'AU'});
NET.edgeCK=edge('ห้องเรียนอาหาร',CKG,47.2,5.2,[V(48.4,0.08,-18.5),V(52,0.08,-18.5),V(52,0.08,5.2),V(47.2,0.9,5.2)],{kind:'edge',e:'CK'});
NET.edgeOUT=edge('ภายนอก',scene,11.5,8.5,[V(34.6,0.08,-17.5),V(26,0.08,-17.5),V(26,0.08,8.5),V(11.5,0.9,8.5)],{kind:'edge',e:'OUT'});
makeAP('หอประชุม','aud',AUG,-43,6.7,-21,[V(-51.2,1.1,-15.4),V(-51.2,6.7,-15.4),V(-43,6.7,-15.4),V(-43,6.7,-21)],'หอประชุม');
makeAP('ห้องเรียนอาหาร','cook',CKG,39,4.25,11.5,[V(47.2,1.1,5.2),V(47.2,4.25,5.2),V(39,4.25,5.2),V(39,4.25,11.5)],'อาคารเรียนอาหาร');
makeAP('ศาลา','sala',SAG,0,4.15,1,[V(11.5,1.0,8.5),V(9.5,0.5,6.4),V(9.5,4.15,6.4),V(0,4.15,6.4),V(0,4.15,1)],'โถงกลางแจ้ง');
{cyl(0.07,0.09,4.4,MAT.steel,17.4,2.2,23.5,scene,10);}makeAP('สนามบาส','court',scene,17.4,4.45,23.5,[V(11.5,0.9,8.5),V(17.4,0.08,8.5),V(17.4,0.08,23.5),V(17.4,4.3,23.5)],'เสาข้างสนามบาส',true);
makeAP('ห้อง NOC','noc',SBG,45,4.3,-21,[V(37.3,2.2,-28.1),V(37.3,4.3,-28.1),V(45,4.3,-28.1),V(45,4.3,-21)],'ห้อง NOC');

/* ===== กล้องวงจรปิด ===== */
function makeCam(id,name,p,x,y,z,yaw,type,poePts,poeOf){const g=grp(p,x,y,z);g.rotation.y=yaw;
 if(type==='dome'){box(0.32,0.05,0.32,MAT.white,0,0.02,0,g);const d=new THREE.Mesh(new THREE.SphereGeometry(0.14,14,8,0,Math.PI*2,0,Math.PI/2),M(0x22272e,{metalness:.5,roughness:.15}));d.rotation.x=Math.PI;g.add(d);}
 else{box(0.07,0.25,0.07,MAT.white,0,0.1,0.1,g);box(0.18,0.16,0.44,MAT.white,0,0,-0.12,g);box(0.24,0.03,0.52,MAT.white,0,0.1,-0.14,g);box(0.12,0.1,0.02,M(0x0b1a2a,{metalness:.9,roughness:.08}),0,0,-0.35,g);}
 const led=box(0.03,0.03,0.03,ledG,0.1,-0.02,-0.1,g,1);
 const cone=new THREE.Mesh(new THREE.ConeGeometry(type==='dome'?3.2:2.6,7,20,1,true),new THREE.MeshBasicMaterial({color:0x4fb3ff,transparent:true,opacity:.07,depthWrite:false,side:THREE.DoubleSide}));const cg=grp(g);cg.rotation.x=-0.45;cone.rotation.x=-Math.PI/2;cone.position.z=-3.5;cg.add(cone);cg.visible=false;
 const i=CAMS.length;hit(0.5,0.45,0.6,x,y,z,p,{kind:'cam',i});const L=linkPath(poePts,p,'poe','poe'+i,null);
 const lb=label(id,{p,pos:V(x,y+0.45,z),screen:true,s:0.43,bg:'rgba(255,138,31,.92)',kind:'camlab'});CAMS.push({i,id,name,p,g,led,cg,lb,poe:L,poeOf,ok:true,pos:V(x,y,z)});}
for(let k=1;k<=NF;k++){const g=FG[k],y=FH-0.5;makeCam('CAM-'+k+'1','ทางเดินชั้น '+k+' ฝั่งตะวันตก',g,-19.4,y,-16.9,-Math.PI/2-0.3,'dome',[V(-19.4,y,-17.3),V(21.5,y+0.05,-17.4),V(22.6,y,-28.3)],'idf'+k);
 makeCam('CAM-'+k+'2','ทางเดินชั้น '+k+' ฝั่งตะวันออก',g,19.4,y,-16.9,Math.PI/2+0.3,'dome',[V(19.4,y,-17.3),V(21.2,y,-17.6),V(22.4,y,-28.2)],'idf'+k);}
makeCam('CAM-S1','หน้าอาคาร Server',SBG,34.4,3.6,-17.6,Math.PI*0.8,'bullet',[V(34.4,3.6,-17.8),V(36,3.6,-27.9)],'core');
makeCam('CAM-S2','ในห้อง Server',SBG,41.6,4.1,-18.6,Math.PI*0.75,'dome',[V(41.6,4.1,-18.8),V(38,4.1,-28)],'core');
makeCam('CAM-A1','ทางเข้าหอประชุม',AUG,-46.6,3.2,-12.4,Math.PI*0.85,'bullet',[V(-46.6,3.2,-13.5),V(-51.2,1.1,-15.4)],'AU');
makeCam('CAM-K1','ห้องเรียนอาหาร',CKG,31,4.1,17.2,Math.PI*0.75,'dome',[V(31,4.1,17),V(47.2,4.1,5.2)],'CK');
makeCam('CAM-B1','สนามบาส',scene,15.6,6,15.3,-2.4,'bullet',[V(15.6,6,15.3),V(15.6,0.1,15.3),V(11.5,0.1,8.5)],'OUT');
makeCam('CAM-P1','ลานจอดรถ',scene,-27.6,4,5.6,-2.3,'bullet',[V(-27.6,4,5.6),V(-27.6,0.1,5.6),V(-27.6,0.1,8.5),V(11.5,0.1,8.5)],'OUT');
makeCam('CAM-G1','ประตูหน้าวิทยาลัย',scene,8,3.1,34.3,Math.PI*0.85,'bullet',[V(8,3.1,34.3),V(8,0.1,34.3),V(11.5,0.1,8.5)],'OUT');

/* ===== ภายในห้อง และคน ===== */
const SEATED=[],STANDERS=[];
function desk(p,x,z,w,d,rot){const g=grp(p,x,0,z);g.rotation.y=rot||0;box(w,0.04,d,MAT.wood,0,0.74,0,g);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>box(0.04,0.72,0.04,MAT.frame,a*(w/2-0.05),0.36,b*(d/2-0.05),g));return g;}
function chair(p,x,z,rot){const g=grp(p,x,0,z);g.rotation.y=rot||0;box(0.42,0.05,0.42,MAT.chairB,0,0.46,0,g);box(0.42,0.42,0.05,MAT.chairB,0,0.7,-0.2,g);box(0.04,0.44,0.04,MAT.frame,0,0.22,0,g);return g;}
function pcDev(p,x,z,rot,room,user,loc,typ){const g=grp(p,x,0,z);g.rotation.y=rot;const sm=MAT.screen.clone();if(typ==='laptop'){box(0.34,0.02,0.24,MAT.frame,0,0.77,0,g);const sc=box(0.34,0.23,0.015,sm,0,0.88,-0.12,g);sc.rotation.x=-0.25;}
 else{box(0.5,0.32,0.03,MAT.dark,0,1.02,-0.12,g);box(0.47,0.29,0.01,sm,0,1.02,-0.104,g);box(0.06,0.18,0.06,MAT.dark,0,0.84,-0.13,g);box(0.4,0.02,0.14,MAT.dark,0,0.77,0.08,g);}
 const wp=V(0,1.0,0).applyMatrix4(new THREE.Matrix4().makeRotationY(rot)).add(V(x,0,z));const i=DEV.length;hit(0.55,0.4,0.4,wp.x,1.0,wp.z,p,{kind:'dev',i});
 const d={i,type:typ==='laptop'?'โน้ตบุ๊ก':'PC',code:(typ==='laptop'?'NB-':'PC-')+String(i).padStart(3,'0'),user,ip:'10.10.'+(ROOMS[room].floor||1)+'.'+(ipN++),mac:mac(),loc,room,p,g,pos:wp,scr:sm,ap:-1,state:'ok'};DEV.push(d);return d;}
const tname=()=>{const f=Math.random()<.5;return (f?pick(NAMES_F):pick(NAMES_M))+' '+pick(SUR);};
function phoneDev(P,room,loc,p){const i=DEV.length;const d={i,type:'มือถือ',code:'MB-'+String(i).padStart(3,'0'),user:'นศ. '+tname(),ip:'10.10.9.'+(ipN++%250),mac:mac(),loc,room,p,P,pos:V(),ap:-1,state:'ok',mobile:true};DEV.push(d);return d;}
/* ห้องเรียนชั้น 2 และห้องคอมชั้น 3–4 */
for(let k=2;k<=NF;k++)for(let b=0;b<4;b++){const g=FG[k],x0=-20+b*10,key='r'+k+b,rm=ROOMS[key];
 box(0.05,1.2,3.6,MAT.board,x0+0.18,1.6,-24.3,g);box(0.08,1.3,3.7,MAT.frame,x0+0.15,1.6,-24.3,g);box(0.02,0.04,3.2,M(0x9aa0a6),x0+0.25,0.98,-24.3,g);
 desk(g,x0+1.4,-26.6,1.2,0.6,Math.PI/2);
 const lab=k>2;const cols=lab?[-28.4,-26.6,-24.8,-23,-21.2,-19.6]:[-28.2,-26.4,-24.6,-22.8,-21];
 const rows=lab?[x0+3.6,x0+6.0,x0+8.4]:[x0+3.4,x0+5.4,x0+7.4,x0+9.0];let n=0;
 rows.forEach((rx,ri)=>{if(lab)box(0.7,0.04,11,MAT.wood,rx-0.45,0.74,-24.3,g);cols.forEach((cz,ci)=>{if(lab&&ci>=cols.length)return;if(!lab)desk(g,rx-0.5,cz,0.55,0.6,0);chair(g,rx+0.05,cz,-Math.PI/2);
  const loc=rm.name+' ชั้น '+k+' ที่นั่ง '+(++n);const user='นศ. '+tname();const d=pcDev(g,rx-0.5,cz,-Math.PI/2,key,user,loc,lab?'pc':'laptop');
  if(Math.random()<(lab?0.72:0.65)){const P=student(g,V(rx+0.12,0,cz),-Math.PI/2);P.sit=true;P.typing=lab;SEATED.push(P);d.user=user;}else d.user='(ว่าง)';});});
 const tP=adult(g,V(x0+1.2,0,-24.3),Math.PI/2,pick([0x3a4f7a,0x6b4f3a,0x2f5d8a]));tP.teach=true;STANDERS.push(tP);}
/* โรงอาหารชั้น 1 */
{const g=FG[1];box(14,1.0,0.8,MAT.steel,0,0.5,-29.2,g);box(14,0.05,1.2,MAT.steel,0,1.05,-28.8,g);label('ร้านอาหาร',{p:g,pos:V(0,2.4,-29),screen:true,s:0.58,bg:'rgba(60,64,72,.9)',kind:'devlab'});
 for(let r_=0;r_<3;r_++)for(let c_=0;c_<5;c_++){const x=-14+c_*7,z=-26+r_*3;box(1.8,0.05,0.8,MAT.white,x,0.74,z,g);[-0.7,0.7].forEach(o=>box(0.05,0.72,0.05,MAT.frame,x+o,0.36,z,g));[-0.62,0.62].forEach(o=>box(1.8,0.05,0.3,MAT.chairB,x,0.45,z+o,g));
  if(Math.random()<0.55){const P=student(g,V(x+rnd(-0.4,0.4),0,z+0.7),Math.PI);P.sit=true;SEATED.push(P);phoneDev(P,'canteen','โรงอาหาร ชั้น 1',g);}}}
/* หอประชุม */
for(let i=0;i<7;i++){const r_=Math.floor(rnd(0,4)),s=Math.floor(rnd(0,11));const z=-25+r_*1.35,y=0.3+r_*0.32;const P=student(AUG,V(-50+s*1.25+(s>=6?1.25:0),y,z+0.12),Math.PI);P.sit=true;SEATED.push(P);}
{const sp=adult(AUG,V(-43,1,-29.4),0,0x0a2a66);sp.teach=true;STANDERS.push(sp);const d=pcDev(AUG,-40.5,-29.3,0,'aud','วิทยากร','หอประชุม เวที','laptop');box(0.6,1.0,0.5,M(0x6b4a33),-40.5,1.4,-29.3,AUG);d.g.position.y=1.0;d.pos.y=2.0;}
/* ห้องเรียนอาหาร: 6 เกาะ × 4 คน หันหน้าเข้าหากัน */
{const g=CKG;for(let r_=0;r_<2;r_++)for(let c_=0;c_<3;c_++){const x=33.5+c_*5,z=9+r_*5.2;box(1.2,0.9,2.4,MAT.steel,x,0.75,z,g);box(1.25,0.05,2.45,M(0xe9ecef,{metalness:.4,roughness:.25}),x,1.22,z,g);box(0.5,0.03,0.5,MAT.dark,x,1.26,z-0.6,g);cyl(0.16,0.14,0.2,M(0x8a8f96,{metalness:.8,roughness:.25}),x,1.36,z-0.6,g,14);
 [[x-0.95,z-0.55,Math.PI/2],[x-0.95,z+0.55,Math.PI/2],[x+0.95,z-0.55,-Math.PI/2],[x+0.95,z+0.55,-Math.PI/2]].forEach(([px,pz,ro])=>{const P=student(g,V(px,0.3,pz),ro,{apron:true,hat:true});P.cook=true;STANDERS.push(P);});
 const d=pcDev(g,x,z+0.9,0,'cook','กลุ่ม '+(r_*3+c_+1),'อาคารเรียนอาหาร โต๊ะ '+(r_*3+c_+1),'laptop');d.g.position.y=0.48;d.pos.y=1.48;d.type='แท็บเล็ต';d.code='TB-'+String(d.i).padStart(3,'0');}
 const ins=adult(g,V(39,0.3,5.5),0,0xffffff,{apron:true,hat:true});ins.teach=true;STANDERS.push(ins);}
/* ศาลา: ปริ้นเตอร์ */
{const g=SAG;const pr=grp(g,7.6,0.46,4.6);box(0.75,0.6,0.6,M(0x5d6168),0,0.3,0,pr);box(0.78,0.38,0.62,M(0xe9ebee),0,0.79,0,pr);const i=DEV.length;hit(0.9,1.1,0.8,7.6,0.95,4.6,g,{kind:'dev',i});
 DEV.push({i,type:'ปริ้นเตอร์',code:'PRN-01',user:'ใช้ร่วมกัน',ip:'10.10.1.250',mac:mac(),loc:'โถงกลางแจ้ง',room:'sala',p:g,g:pr,pos:V(7.6,1.0,4.6),ap:-1,state:'ok',fixed:true});label('ปริ้นเตอร์',{p:g,pos:V(7.6,1.9,4.6),screen:true,s:0.52,bg:'rgba(60,64,72,.9)',kind:'devlab'});}
/* คนเดินภายนอก / ทางเดิน / สนามบาส */
const NK=Object.keys(NAV);
for(let i=0;i<16;i++){const st=pick(NK);const P=i<12?student(scene,NAV[st].clone().add(V(rnd(-1,1),0,rnd(-1,1))),rnd(0,6)):adult(scene,NAV[st].clone(),rnd(0,6),pick([0x3a4f7a,0x6b4f3a,0x2f5d8a,0x7a3a4f]));const w=addWalker(P,{kind:'out',start:st});phoneDev(P,'out','ภายนอกอาคาร',scene).walker=w;}
for(let k=2;k<=NF;k++)for(let i=0;i<2;i++){const P=student(FG[k],V(rnd(-20,20),0,-17.3),Math.PI/2);addWalker(P,{kind:'corr',start:null,k});phoneDev(P,'r'+k+'0','ทางเดินชั้น '+k,FG[k]);}
for(let i=0;i<6;i++){const P=buildPerson({p:scene,pos:V(rnd(-10,10),0,rnd(19,28)),fem:false,skin:pick(SKIN),hair:pick(HAIR),shirt:i%2?0xd62828:0x1e5eff,pants:0x222222});addWalker(P,{kind:'court',start:null,speed:rnd(1.2,1.6)});}
{const ball=new THREE.Mesh(new THREE.SphereGeometry(0.13,14,10),M(0xe8762e,{roughness:.7}));ball.castShadow=true;scene.add(ball);NET.ball=ball;}
/* ===== สถานะเครือข่าย เหตุการณ์ ผลกระทบ ===== */
const ZONE=a=>a.bld==='MB'?'MB'+a.floor:a.bld==='SB'?'SB':a.bld==='AU'?'AU':a.bld==='CK'?'CK':'OUT';
APS.forEach(a=>{a.zone=ZONE(a);a.wp=a.g.getWorldPosition(V());a.up_of=a.bld==='MB'?'idf'+a.floor:a.bld==='AU'?'AU':a.bld==='CK'?'CK':a.bld==='SB'?'core':'OUT';});
DEV.forEach(d=>{const r=ROOMS[d.room];d.zone=d.room==='out'?'OUT':r?(r.bld==='MB'?'MB'+r.floor:r.bld==='SB'?'SB':r.bld==='AU'?'AU':r.bld==='CK'?'CK':'OUT'):'OUT';});
function devWP(d){if(d.P){return d.P.root.getWorldPosition(V()).add(V(0,1.35,0));}return d.p.localToWorld(d.pos.clone());}
DEV.forEach(d=>{const wp=devWP(d);let best=-1,bd=1e9;APS.forEach(a=>{if(a.zone!==d.zone&&!(d.zone==='OUT'&&a.zone==='OUT'))return;const dd=a.wp.distanceTo(wp)+(a.room===d.room?-50:0);if(dd<bd){bd=dd;best=a.i;}});d.home=best;});
const S0=()=>({isp1:true,isp2:true,fw:true,core:true,power:true,ups:true,nvr:true,attack:false,virus:-1,loop:0,idf:{1:true,2:true,3:true,4:true},edge:{AU:true,CK:true,OUT:true},ap:APS.map(()=>true),cable:APS.map(()=>true),cam:CAMS.map(()=>true)});
let S=S0(),scenario='normal';
const findAP=n=>APS.findIndex(a=>a.name===n),findCam=id=>CAMS.findIndex(c=>c.id===id);
const SC={
normal:{g:'ปกติ',n:'ปกติ ทุกระบบทำงาน',set:()=>{}},
isp1:{g:'อินเทอร์เน็ต',n:'สายอินเทอร์เน็ตหลักขาด',set:s=>s.isp1=false,lv:1,what:'สายไฟเบอร์ ISP หลักขาด',imp:['ระบบสลับไปใช้ ISP สำรองอัตโนมัติ','ความเร็วอาจลดลงช่วงสั้น ๆ'],ok:['ผู้ใช้ทุกคนยังใช้อินเทอร์เน็ตได้','WiFi และกล้องทำงานปกติ'],todo:'แจ้งผู้ให้บริการซ่อมสายหลัก',go:'isp'},
ispall:{g:'อินเทอร์เน็ต',n:'อินเทอร์เน็ตขาดทั้ง 2 เส้น',set:s=>{s.isp1=false;s.isp2=false;},lv:2,what:'สาย ISP หลักและสำรองขาดพร้อมกัน',imp:['ทุกเครื่องออกอินเทอร์เน็ตไม่ได้'],ok:['WiFi ภายในยังเชื่อมต่อได้','ปริ้นเตอร์ ไฟล์ในวิทยาลัย และกล้องยังใช้ได้'],todo:'ติดต่อผู้ให้บริการทั้งสองราย',go:'isp'},
fw:{g:'อุปกรณ์หลัก',n:'Firewall ล่ม',set:s=>s.fw=false,lv:2,what:'Firewall ในห้อง Server หยุดทำงาน',imp:['ทุกเครื่องออกอินเทอร์เน็ตไม่ได้'],ok:['WiFi ภายในยังเชื่อมต่อได้','ปริ้นเตอร์และกล้องยังใช้ได้'],todo:'เปลี่ยนไปใช้ Firewall สำรอง หรือรีสตาร์ต',go:'srv'},
ddos:{g:'ความปลอดภัย',n:'ถูกโจมตี DDoS',set:s=>s.attack=true,lv:1,what:'มีทราฟฟิกโจมตีจำนวนมากวิ่งเข้าจากอินเทอร์เน็ต',imp:['อินเทอร์เน็ตช้าลงเล็กน้อยระหว่างกรอง'],ok:['Firewall บล็อกทราฟฟิกอันตรายไว้ได้','ระบบภายในไม่ได้รับผลกระทบ'],todo:'ติดตามกราฟทราฟฟิกที่ห้อง NOC',go:'srv'},
core:{g:'อุปกรณ์หลัก',n:'Core Switch ล่ม',set:s=>s.core=false,lv:2,what:'Core Switch ในห้อง Server หยุดทำงาน',imp:['WiFi ทุกอาคารใช้ไม่ได้','กล้องทุกตัวหยุดส่งภาพ'],ok:['ไม่มี เพราะทุกอย่างผ่าน Core Switch'],todo:'สลับไปใช้ Core สำรองทันที',go:'srv'},
idf:{g:'ตู้ประจำชั้น',n:'ตู้ IDF ชั้น 3 ล่ม',set:s=>s.idf[3]=false,lv:2,what:'สวิตช์ในตู้ IDF ชั้น 3 เสีย',imp:['AP ห้องคอมชั้น 3 ดับทั้งชั้น','กล้องทางเดินชั้น 3 ดับ'],ok:['ชั้นอื่นและอาคารอื่นใช้ได้ปกติ'],todo:'เปลี่ยนสวิตช์ในตู้ IDF ชั้น 3',go:'idf3'},
ap:{g:'WiFi',n:'AP ห้องคอม 302 เสีย',set:s=>s.ap[findAP('302')]=false,lv:1,what:'AP ห้องคอม 302 เสีย',imp:['เครื่องในห้อง 302 ย้ายไปเกาะ AP ห้องข้างเคียง','สัญญาณอ่อนลง'],ok:['ผู้ใช้ยังออกอินเทอร์เน็ตได้'],todo:'เปลี่ยน AP ใหม่',go:'r31'},
cable:{g:'WiFi',n:'สาย LAN ของ AP ห้อง 202 ขาด',set:s=>s.cable[findAP('202')]=false,lv:1,what:'สาย LAN จากตู้ IDF ไป AP ห้อง 202 ขาด',imp:['AP 202 ดับ เครื่องในห้องย้ายไป AP ข้างเคียง'],ok:['ผู้ใช้ยังออกอินเทอร์เน็ตได้'],todo:'ตรวจและเข้าหัวสาย LAN ใหม่',go:'r21'},
virus:{g:'ความปลอดภัย',n:'เครื่องในห้องคอม 403 ติดไวรัส',set:s=>{const d=DEV.find(x=>x.room==='r42'&&x.type==='PC'&&x.user!=='(ว่าง)')||DEV.find(x=>x.room==='r42');s.virus=d?d.i:-1;},lv:1,what:'เครื่องหนึ่งในห้องคอม 403 ติดไวรัส พยายามแพร่ไปเครื่องอื่น',imp:['เครื่องที่ติดถูกตัดออกจากเครือข่าย (กักกัน)'],ok:['เครื่องอื่นใช้ได้ปกติ','Firewall บล็อกการเชื่อมต่อออกที่อันตราย'],todo:'สแกนและล้างเครื่อง ก่อนต่อกลับ',go:'r42'},
loop:{g:'WiFi',n:'สาย LAN ต่อวนลูป ชั้น 2',set:s=>s.loop=2,lv:1,what:'มีคนเสียบสาย LAN วนลูปในชั้น 2 เกิดทราฟฟิกท่วม',imp:['เครื่องทุกเครื่องในชั้น 2 ใช้งานช้ามาก'],ok:['สวิตช์ตัดพอร์ตที่วนลูป ชั้นอื่นไม่โดน'],todo:'หาและถอดสายที่ต่อวน',go:'idf2'},
power:{g:'ไฟฟ้า',n:'ไฟดับทั้งวิทยาลัย',set:s=>s.power=false,lv:2,what:'ไฟฟ้าดับทั้งวิทยาลัย',imp:['ตู้ IDF และ AP ในอาคารดับ ใช้ WiFi ไม่ได้','กล้องนอกห้อง Server ดับ'],ok:['UPS จ่ายไฟให้ห้อง Server และ NOC ต่อ','Firewall, Core และ NVR ยังทำงาน'],todo:'ถ้าไฟดับนาน เตรียมปิดระบบตามลำดับ',go:'srv'},
cam:{g:'กล้อง',n:'สายกล้องสนามบาสขาด',set:s=>s.cam[findCam('CAM-B1')]=false,lv:1,what:'สายของกล้อง CAM-B1 (สนามบาส) ขาด',imp:['ไม่มีภาพและไม่มีการบันทึกที่สนามบาส'],ok:['กล้องตัวอื่นทำงานปกติ','ห้อง NOC ได้รับแจ้งเตือนทันที'],todo:'ช่างตรวจสายและหัวต่อกล้อง',go:'court'},
nvr:{g:'กล้อง',n:'NVR เสีย',set:s=>s.nvr=false,lv:1,what:'เครื่องบันทึกภาพ (NVR) ในห้อง NOC เสีย',imp:['ภาพจากกล้องทุกตัวไม่ถูกบันทึก'],ok:['ยังดูภาพสดได้','WiFi และอินเทอร์เน็ตปกติ'],todo:'ย้ายการบันทึกไปเครื่องสำรอง',go:'noc'}};
let CUSTOM=null;
function computeNet(){const pw=S.power,coreUp=S.core&&(pw||S.ups);const internet=S.fw&&(S.isp1||S.isp2)&&coreUp;
 const upOf=k=>k==='core'?coreUp:k.startsWith('idf')?coreUp&&pw&&S.idf[+k.slice(3)]:coreUp&&pw&&S.edge[k];
 APS.forEach(a=>{const pwr=a.bld==='SB'?(pw||S.ups):pw;a.up=pwr&&upOf(a.up_of)&&S.cable[a.i]&&S.ap[a.i];a.n=0;});
 DEV.forEach(d=>{let st='ok',ap=-1;const h=APS[d.home];const wp=d.mobile?devWP(d):null;
  if(h&&h.up){ap=h.i;}else{let bd=1e9;APS.forEach(a=>{if(!a.up)return;if(a.zone!==d.zone&&!(d.zone==='OUT'&&a.zone==='OUT'))return;const dd=a.wp.distanceTo(wp||devWP(d));if(dd<22&&dd<bd){bd=dd;ap=a.i;}});st=ap>=0?'fail':'nowifi';}
  if(d.type==='ปริ้นเตอร์'&&ap<0)st='nowifi';
  if(st!=='nowifi'&&!internet&&d.type!=='ปริ้นเตอร์')st='nonet';
  if(st==='ok'&&S.loop&&d.zone==='MB'+S.loop)st='slow';
  if(st==='ok'&&S.attack)st='ok';
  if(S.virus===d.i)st='quar';
  d.ap=st==='quar'?-1:ap;d.state=st;if(d.ap>=0)APS[d.ap].n++;});
 CAMS.forEach(c=>{const pwr=c.poeOf==='core'?(pw||S.ups):pw;c.ok=pwr&&upOf(c.poeOf)&&S.cam[c.i];c.rec=c.ok&&S.nvr&&coreUp;});
 NET.internet=internet;NET.coreUp=coreUp;
 LINKS.forEach(L=>{let ok=true;const id=L.id;if(id==='isp1')ok=S.isp1;else if(id==='isp2')ok=S.isp2;else if(id==='bb0')ok=coreUp;else if(id.startsWith('riser'))ok=coreUp&&S.idf[+id.slice(5)]&&pw;else if(id.startsWith('up'))ok=coreUp&&pw;else if(id.startsWith('bb_'))ok=coreUp&&pw;else if(id.startsWith('lan')){const a=APS[+id.slice(3)];ok=a.up||(!S.ap[a.i]&&S.cable[a.i]&&upOf(a.up_of));}else if(id.startsWith('poe')){ok=CAMS[+id.slice(3)].ok;}L.ok=ok;});}
const STX={ok:'ปกติ',fail:'ย้ายไป AP ข้างเคียง',nowifi:'หลุด WiFi',nonet:'ต่อ WiFi ได้แต่ไม่มีอินเทอร์เน็ต',slow:'ช้ามาก',quar:'ติดไวรัส ถูกกักกัน'};
const MKT={fail:['↻ ย้าย AP','rgba(217,119,6,.95)'],nowifi:['✕ หลุด WiFi','rgba(200,16,46,.95)'],nonet:['✕ ไม่มีเน็ต','rgba(200,16,46,.95)'],slow:['⏳ ช้า','rgba(217,119,6,.95)'],quar:['☣ ไวรัส','rgba(120,20,140,.95)']};
const MKM={};Object.keys(MKT).forEach(k=>{const s=label(MKT[k][0],{s:.42,bg:MKT[k][1],kind:'mk'});MKM[k]=s.material;scene.remove(s);LABELS.splice(LABELS.indexOf(s),1);});
const scrCol={ok:0x2a6fb8,fail:0x2f9e5b,nowifi:0x3a1010,nonet:0xd97706,slow:0xd97706,quar:0xc8102e};
function applyVisual(){DEV.forEach(d=>{if(d.scr)d.scr.emissive.setHex(scrCol[d.state]);if(d.state!=='ok'){if(!d.mk){d.mk=new THREE.Sprite(MKM[d.state]);d.mk.scale.set(1.25,0.42,1);d.mk.renderOrder=15;scene.add(d.mk);}d.mk.material=MKM[d.state];d.mk.visible=true;}else if(d.mk)d.mk.visible=false;});
 APS.forEach(a=>{a.led.material=a.up?ledG:ledR;a.ring.material.color.setHex(a.up?(DEV.some(d=>d.ap===a.i&&d.state==='fail')?0x22c55e:0x38bdf8):0xef4444);const t=('AP '+a.name)+(a.up?' · '+a.n+' เครื่อง':' · ดับ');if(a.lb.userData.t!==t){a.lb.userData.t=t;relabel(a.lb,t,a.up?'rgba(22,128,61,.92)':'rgba(200,16,46,.95)');}});
 CAMS.forEach(c=>{c.led.material=c.ok?(c.rec?ledG:ledO):ledR;});
 LINKS.forEach(L=>{L.mesh.material.color.setHex(L.ok?{fiber:0xf2c200,lan:0x2f7df6,poe:0xff8a1f}[L.kind]:0xef4444);L.mesh.material.emissive.setHex(L.ok?{fiber:0xf2c200,lan:0x2f7df6,poe:0xff8a1f}[L.kind]:0xef4444);});
 [['isp1R',S.isp1],['coreR',S.fw&&S.core],['upsR',S.power],['nvrR',S.nvr]].forEach(([k,ok])=>NET[k]&&NET[k].leds.forEach(l=>l.material=ok?(k==='upsR'?ledO:ledG):ledR));
 for(let k=1;k<=NF;k++)IDF[k].leds.forEach(l=>l.material=(S.idf[k]&&S.power&&NET.coreUp)?ledG:ledR);
 ['edgeAU','edgeCK','edgeOUT'].forEach(k=>NET[k].leds.forEach(l=>l.material=(S.power&&NET.coreUp&&S.edge[k.slice(4)])?ledG:ledR));}
function relabel(s,text,bg){const fs=44,pad=18;const c=s.material.map.image;const g=c.getContext('2d');g.font='600 '+fs+'px Anuphan, sans-serif';const tw=Math.ceil(g.measureText(text).width);c.width=tw+pad*2;c.height=fs+pad*1.4;const g2=c.getContext('2d');g2.font='600 '+fs+'px Anuphan, sans-serif';g2.fillStyle=bg;const r=Math.min(22,c.height/2);g2.beginPath();g2.moveTo(r,0);g2.arcTo(c.width,0,c.width,c.height,r);g2.arcTo(c.width,c.height,0,c.height,r);g2.arcTo(0,c.height,0,0,r);g2.arcTo(0,0,c.width,0,r);g2.fill();g2.fillStyle='#fff';g2.textBaseline='middle';g2.textAlign='center';g2.fillText(text,c.width/2,c.height/2+2);s.material.map.dispose();s.material.map=new THREE.CanvasTexture(c);s.material.map.encoding=THREE.sRGBEncoding;s.material.map.minFilter=THREE.LinearFilter;s.material.needsUpdate=true;const k=s.scale.y/(c.height);s.scale.x=c.width*k;}
/* ---- แถบและการ์ดผลกระทบ ---- */
const ban=$('ban'),imp=$('imp');
function fillList(el,arr,cls){el.innerHTML='';arr.forEach(t=>{const d=document.createElement('div');d.className=cls;d.textContent=t;el.appendChild(d);});}
function impactCounts(){const g={};DEV.forEach(d=>{if(d.state==='ok')return;const r=ROOMS[d.room];const k=d.room==='out'?'ภายนอกอาคาร':r?(r.bld==='MB'?'อาคารเรียน ชั้น '+r.floor:BLD[r.bld].name):'อื่น ๆ';g[k]=(g[k]||0)+1;});return g;}
function showImpact(){const sc=CUSTOM||SC[scenario];if(scenario==='normal'&&!CUSTOM){ban.style.display=imp.style.display='none';return;}
 const n=DEV.filter(d=>d.state!=='ok').length,camBad=CAMS.filter(c=>!c.ok).length;const lv=sc.lv||1;
 ban.style.background=lv===2?'#c8102e':n?'#d97706':'#1f8a4c';ban.textContent=(lv===2?'⚠ ':'ℹ ')+sc.what+' · กระทบ '+n+' เครื่อง'+(camBad?' · กล้องดับ '+camBad+' ตัว':'');ban.style.display='block';
 imp.style.borderLeftColor=lv===2?'#c8102e':'#d97706';$('mT').textContent=sc.n;fillList($('mW'),[sc.what],'');fillList($('mX'),sc.imp.map(t=>'✕ '+t),'r');
 const tb=$('mN');tb.innerHTML='';const cnt=impactCounts();Object.keys(cnt).forEach(k=>{const r=tb.insertRow();r.insertCell().textContent=k;r.insertCell().textContent=cnt[k]+' เครื่อง';});if(camBad){const r=tb.insertRow();r.insertCell().textContent='กล้องวงจรปิด';r.insertCell().textContent=camBad+' ตัว';}
 fillList($('mO'),sc.ok.map(t=>'✓ '+t),'g');$('mD').textContent=sc.todo;$('mGo').style.display=sc.go?'block':'none';imp.style.display='block';}
$('mGo').onclick=()=>{const sc=CUSTOM||SC[scenario];if(!sc.go)return;if(sc.go==='isp')focusTo({type:'bld',key:'SB'});else if(sc.go.startsWith('idf'))focusTo({type:'room',key:sc.go});else if(ROOMS[sc.go])focusTo({type:'room',key:sc.go});};
function setScenario(k,quiet){scenario=k;CUSTOM=null;S=S0();SC[k].set(S);computeNet();applyVisual();showImpact();$('scDD').value=k;if(!quiet)logE(k==='normal'?'กลับสู่สถานะปกติ':SC[k].what,SC[k].lv===2?'bad':k==='normal'?'ok':'warn');if(!quiet&&SC[k].go&&k!=='normal')$('mGo').onclick();}
/* ---- การ์ดข้อมูลอุปกรณ์ ---- */
const info=$('info');let infoU=null;
function infoOf(u){const ST=b=>b?'ทำงานปกติ':'เสีย';
 if(u.kind==='ap'){const a=APS[u.i];return{t:'AP '+a.name,d:'Access Point ปล่อยสัญญาณ WiFi ในบริเวณนี้',r:[['ที่ตั้ง',a.loc],['ต่อกับ',a.up_of==='core'?'Core Switch':a.up_of.startsWith('idf')?'ตู้ IDF ชั้น '+a.floor:'สวิตช์ปลายทาง'],['เครื่องที่ต่ออยู่',a.n+' เครื่อง'],['สถานะ',a.up?'ทำงานปกติ':'ดับ']],a:S.ap[u.i]?'จำลอง AP เสีย':'ซ่อม AP',ok:!S.ap[u.i],act:()=>S.ap[u.i]=!S.ap[u.i],why:'AP เสีย: เครื่องย้ายไปเกาะ AP ข้างเคียง'};}
 if(u.kind==='cable'){const a=APS[u.i];return{t:'สาย LAN ของ AP '+a.name,d:'สายแลนจากตู้สวิตช์ไปยัง AP',r:[['ปลายทาง','AP '+a.name],['สถานะ',S.cable[u.i]?'ใช้งานได้':'ขาด']],a:S.cable[u.i]?'จำลองสายขาด':'ต่อสายใหม่',ok:!S.cable[u.i],act:()=>S.cable[u.i]=!S.cable[u.i],why:'สายขาด: AP ปลายสายดับ'};}
 if(u.kind==='fw')return{t:'Firewall',d:'ด่านกั้นระหว่างอินเทอร์เน็ตกับเครือข่ายภายใน คัดกรองและบล็อกการโจมตี',r:[['ที่ตั้ง','ห้อง Server'],['สถานะ',ST(S.fw)]],a:S.fw?'จำลอง Firewall ล่ม':'กู้คืน Firewall',ok:!S.fw,act:()=>S.fw=!S.fw};
 if(u.kind==='core')return{t:'Core Switch',d:'สวิตช์หลัก กระจายข้อมูลไปทุกอาคารผ่านสายไฟเบอร์',r:[['ที่ตั้ง','ห้อง Server'],['สถานะ',ST(S.core)]],a:S.core?'จำลอง Core Switch ล่ม':'กู้คืน Core Switch',ok:!S.core,act:()=>S.core=!S.core};
 if(u.kind==='isp'){const k='isp'+u.i;return{t:u.i===1?'อินเทอร์เน็ต ISP หลัก':'อินเทอร์เน็ต ISP สำรอง',d:'สายไฟเบอร์จากผู้ให้บริการอินเทอร์เน็ต',r:[['สถานะ',S[k]?'ใช้งานได้':'ขาด']],a:S[k]?'จำลองสายขาด':'ซ่อมสาย',ok:!S[k],act:()=>S[k]=!S[k]};}
 if(u.kind==='ups')return{t:'UPS และไฟฟ้า',d:'UPS จ่ายไฟสำรองให้ห้อง Server เมื่อไฟดับ',r:[['ไฟฟ้า',S.power?'ปกติ':'ดับ'],['UPS',S.ups?'พร้อม':'เสีย']],a:S.power?'จำลองไฟดับ':'ไฟกลับมา',ok:!S.power,act:()=>S.power=!S.power};
 if(u.kind==='idf'){const k=u.k;return{t:'ตู้ IDF ชั้น '+k,d:'สวิตช์ประจำชั้น รับไฟเบอร์จากห้อง Server แล้วแจกสาย LAN ไป AP และกล้อง',r:[['AP ในชั้น',APS.filter(a=>a.up_of==='idf'+k).length+' ตัว'],['กล้องในชั้น',CAMS.filter(c=>c.poeOf==='idf'+k).length+' ตัว'],['สถานะ',ST(S.idf[k])]],a:S.idf[k]?'จำลองตู้ IDF ล่ม':'กู้คืนตู้ IDF',ok:!S.idf[k],act:()=>S.idf[k]=!S.idf[k]};}
 if(u.kind==='edge'){const e=u.e;const nm={AU:'หอประชุม',CK:'อาคารเรียนอาหาร',OUT:'ภายนอก (ศาลา สนามบาส กล้องภายนอก)'}[e];return{t:'สวิตช์ปลายทาง '+nm,d:'สวิตช์ประจำอาคาร รับไฟเบอร์จากห้อง Server',r:[['สถานะ',ST(S.edge[e])]],a:S.edge[e]?'จำลองสวิตช์ล่ม':'กู้คืนสวิตช์',ok:!S.edge[e],act:()=>S.edge[e]=!S.edge[e]};}
 if(u.kind==='nvr')return{t:'NVR และ Wireless Controller',d:'NVR บันทึกภาพจากกล้องทุกตัว · Controller ดูแล AP ทุกตัว',r:[['ที่ตั้ง','ห้อง NOC'],['การบันทึก',S.nvr?'บันทึกอยู่':'หยุดบันทึก']],a:S.nvr?'จำลอง NVR เสีย':'กู้คืน NVR',ok:!S.nvr,act:()=>S.nvr=!S.nvr};
 if(u.kind==='cam'){const c=CAMS[u.i];return{t:'กล้อง '+c.id,d:'กล้องวงจรปิด '+c.name,r:[['ส่งไฟ/ข้อมูลผ่าน',c.poeOf==='core'?'Core Switch':c.poeOf.startsWith('idf')?'ตู้ IDF ชั้น '+c.poeOf.slice(3):'สวิตช์ปลายทาง'],['สถานะ',c.ok?(c.rec?'ส่งภาพ · บันทึกอยู่':'ส่งภาพ · ไม่บันทึก'):'สัญญาณหาย']],a:S.cam[u.i]?'จำลองสายกล้องขาด':'ต่อสายกล้องใหม่',ok:!S.cam[u.i],act:()=>S.cam[u.i]=!S.cam[u.i]};}
 if(u.kind==='dev'){const d=DEV[u.i];return{t:d.type+' '+d.code,d:d.type==='ปริ้นเตอร์'?'เครื่องพิมพ์ใช้ร่วมกันผ่านเครือข่าย':'เครื่องผู้ใช้ที่เชื่อมต่อ WiFi',r:[['ผู้ใช้',d.user],['IP',d.ip],['MAC',d.mac],['ที่อยู่',d.loc],['เชื่อมกับ',d.ap>=0?'AP '+APS[d.ap].name:'ไม่ได้เชื่อมต่อ'],['สถานะ',STX[d.state]]],a:S.virus===d.i?'ล้างไวรัส ต่อกลับเครือข่าย':'จำลองเครื่องนี้ติดไวรัส',ok:S.virus===d.i,act:()=>S.virus=S.virus===d.i?-1:d.i};}
 return{t:'',d:'',r:[],a:'',act:()=>{}};}
function showInfo(u){infoU=u;const I=infoOf(u);$('iT').textContent=I.t;$('iD').textContent=I.d;const tb=$('iR');tb.innerHTML='';I.r.forEach(([k,v])=>{const r=tb.insertRow();r.insertCell().textContent=k;r.insertCell().textContent=v;});const b=$('iA');b.textContent=I.a;b.className='btn'+(I.ok?' okb':'');info.style.display='block';}
$('iA').onclick=()=>{if(!infoU)return;const I=infoOf(infoU);I.act();scenario='custom';const bad=[];const EN={AU:'หอประชุม',CK:'อาคารเรียนอาหาร',OUT:'ภายนอก'};if(!S.isp1)bad.push('สาย ISP หลักขาด');if(!S.isp2)bad.push('สาย ISP สำรองขาด');if(!S.fw)bad.push('Firewall ล่ม');if(!S.core)bad.push('Core Switch ล่ม');if(!S.power)bad.push('ไฟฟ้าดับ');if(!S.nvr)bad.push('NVR เสีย');for(let k=1;k<=NF;k++)if(!S.idf[k])bad.push('ตู้ IDF ชั้น '+k+' ล่ม');Object.keys(S.edge).forEach(e=>{if(!S.edge[e])bad.push('สวิตช์'+EN[e]+'ล่ม');});APS.forEach(a=>{if(!S.ap[a.i])bad.push('AP '+a.name+' เสีย');if(!S.cable[a.i])bad.push('สาย LAN ของ AP '+a.name+' ขาด');});CAMS.forEach(c=>{if(!S.cam[c.i])bad.push('สายกล้อง '+c.id+' ขาด');});if(S.virus>=0)bad.push('เครื่อง '+DEV[S.virus].code+' ติดไวรัส');
 computeNet();applyVisual();const n=DEV.filter(d=>d.state!=='ok').length;const sev=!NET.internet||!NET.coreUp||!S.power||n>30;
 CUSTOM=bad.length?{n:'เหตุการณ์ที่คลิกจำลองเอง',what:bad.join(' · '),imp:n?[n+' เครื่องได้รับผลกระทบ ('+[...new Set(DEV.filter(d=>d.state!=='ok').map(d=>STX[d.state]))].join(', ')+')']:['ผู้ใช้ไม่ได้รับผลกระทบ'],ok:[NET.internet?'อินเทอร์เน็ตยังใช้ได้':'WiFi ภายในยังใช้ได้ในจุดที่ AP ทำงาน',CAMS.every(c=>c.ok)?'กล้องทุกตัวทำงาน':'กล้องตัวอื่นยังทำงาน'],todo:'ซ่อมอุปกรณ์ที่เสีย แล้วกดปุ่มกู้คืน',lv:sev?2:1}:null;
 if(!CUSTOM){scenario='normal';$('scDD').value='normal';}showImpact();logE(I.a+' · '+I.t,I.ok?'ok':'warn');showInfo(infoU);};
$('infoX').onclick=()=>{info.style.display='none';infoU=null;};
/* ---- โฟกัส กล้อง ---- */
let focus={type:'all'},tw=null;
function focusTo(f){focus=f;info.style.display='none';let tgt,cp;const tg=$('tgRoof').checked;
 if(f.type==='all'){tgt=HOME.t.clone();cp=HOME.p.clone();}
 else if(f.type==='bld'){const b=BLD[f.key];const sz=Math.max(b.x1-b.x0,b.z1-b.z0);tgt=V(b.cx,b.h*0.3,b.cz);cp=V(b.cx+sz*0.55,b.h+sz*0.75,b.cz+sz*0.95);}
 else if(f.type==='floor'){const k=f.k;const y=FG[k].position.y;tgt=V(0,y+1,-23);cp=V(18,y+26,14);}
 else if(f.type==='room'){const r=ROOMS[f.key];const c=r.g.localToWorld(V(r.cx,0,r.cz));const sz=Math.max(r.x1-r.x0,r.z1-r.z0);tgt=V(c.x,c.y+0.8,c.z);cp=V(c.x+sz*0.25,c.y+Math.max(7,sz*0.8),c.z+Math.max(8,sz*0.95));}
 tw={t:0,c0:cam.position.clone(),c1:cp,t0:ctl.target.clone(),t1:tgt};applyFocusVis();$('back').style.display=f.type==='all'?'none':'block';
 const v=f.type==='all'?'all':f.type==='bld'?'b:'+f.key:f.type==='floor'?'f:'+f.k:'r:'+f.key;$('goDD').value=v;
 $('hint').textContent=f.type==='all'?'คลิกอาคาร ห้อง หรืออุปกรณ์ · ลากเพื่อหมุน · เลื่อนลูกกลิ้ง/บีบนิ้วเพื่อซูม':'คลิกห้องหรืออุปกรณ์ · ดับเบิลคลิกหรือกด Esc เพื่อถอยกลับ';}
function focusFloor(){if(focus.type==='floor')return focus.k;if(focus.type==='room'&&ROOMS[focus.key].bld==='MB')return ROOMS[focus.key].floor;return 0;}
function focusBld(){if(focus.type==='bld')return focus.key;if(focus.type==='floor')return 'MB';if(focus.type==='room')return ROOMS[focus.key].bld;return null;}
function applyFocusVis(){const ff=focusFloor(),fb=focusBld();for(let k=1;k<=NF;k++)FG[k].visible=!ff||k<=ff;
 Object.values(BLD).forEach(b=>{if(b.roof)b.roof.visible=$('tgRoof').checked&&fb!==b.key&&!(b.key==='MB'&&ff);});
 if(showBones)setBones(true);updLabels();}
function updLabels(){const on=$('tgLab').checked,fb=focusBld(),ff=focusFloor();LABELS.forEach(s=>{const k=s.userData.kind;if(k==='mk')return;let v=on&&(k==='lab'?(focus.type==='all'||focus.type==='bld'):focus.type!=='all');if(v&&ff&&s.parent&&s.parent.parent===MBG&&s.parent!==ROOFG&&FG.indexOf(s.parent)!==ff)v=false;if(v&&focus.type==='room'&&fb!=='MB'&&s.parent===MBG.children[0])v=false;s.visible=v;});}
$('back').onclick=()=>focusTo({type:'all'});
addEventListener('keydown',e=>{if(e.key==='Escape'){if(focus.type==='room'&&ROOMS[focus.key].bld==='MB')focusTo({type:'floor',k:ROOMS[focus.key].floor});else if(focus.type!=='all')focusTo({type:'all'});}});
R.domElement.addEventListener('dblclick',()=>{if(focus.type!=='all')focusTo({type:'all'});});
/* ---- dropdown ---- */
{const sd=$('scDD');const gs=[...new Set(Object.values(SC).map(s=>s.g))];sd.innerHTML=gs.map(g=>'<optgroup label="'+g+'">'+Object.keys(SC).filter(k=>SC[k].g===g).map(k=>'<option value="'+k+'">'+SC[k].n+'</option>').join('')+'</optgroup>').join('')+'<option value="custom" hidden>เหตุการณ์ที่คลิกจำลองเอง</option>';sd.onchange=()=>setScenario(sd.value);
 const gd=$('goDD');let h='<option value="all">ทั้งวิทยาลัย</option><optgroup label="อาคาร">'+Object.values(BLD).map(b=>'<option value="b:'+b.key+'">'+b.name+'</option>').join('')+'</optgroup><optgroup label="อาคารเรียน รายชั้น">';for(let k=1;k<=NF;k++)h+='<option value="f:'+k+'">อาคารเรียน ชั้น '+k+'</option>';h+='</optgroup><optgroup label="ห้อง">'+Object.values(ROOMS).map(r=>'<option value="r:'+r.key+'">'+r.name+(r.bld==='MB'&&r.floor>1&&!r.name.includes('ชั้น')?' (ชั้น '+r.floor+')':'')+'</option>').join('')+'</optgroup>';gd.innerHTML=h;
 gd.onchange=()=>{const v=gd.value;if(v==='all')focusTo({type:'all'});else if(v[0]==='b')focusTo({type:'bld',key:v.slice(2)});else if(v[0]==='f')focusTo({type:'floor',k:+v.slice(2)});else focusTo({type:'room',key:v.slice(2)});};}
$('tgRoof').onchange=applyFocusVis;$('tgLab').onchange=updLabels;$('tgBone').onchange=e=>setBones(e.target.checked);$('tgCut').onchange=()=>{};
$('exR').oninput=e=>{const ex=e.target.value/100;for(let k=1;k<=NF;k++)FG[k].position.y=FG[k].userData.base+(k-1)*ex*5;ROOFG.position.y=NF*FH+NF*ex*5;BLD.MB.lab.position.y=NF*FH+4.4+NF*ex*5;};
/* ---- คลิก ---- */
const ray=new THREE.Raycaster(),mv=new THREE.Vector2();let downAt=null;
R.domElement.addEventListener('pointerdown',e=>downAt=[e.clientX,e.clientY]);
R.domElement.addEventListener('pointerup',e=>{if(!downAt)return;const m=Math.hypot(e.clientX-downAt[0],e.clientY-downAt[1]);downAt=null;if(m>6)return;const b=R.domElement.getBoundingClientRect();mv.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(mv,cam);
 const fb=focusBld();const P1=PICKS.filter(o=>isShown(o)&&!(o.userData.kind==='bld'&&o.userData.key===fb)&&(focus.type==='all'?o.userData.kind==='bld':true));
 const C1=CLICK.filter(o=>isShown(o));let hs=focus.type==='all'?ray.intersectObjects(P1,false):ray.intersectObjects(C1,false);if(!hs.length)hs=focus.type==='all'?ray.intersectObjects(C1,false):ray.intersectObjects(P1,false);if(!hs.length)return;const u=hs[0].object.userData;
 if(u.kind==='bld'){focusTo(u.key==='MB'?{type:'bld',key:'MB'}:{type:'bld',key:u.key});return;}
 if(u.kind==='room'){focusTo({type:'room',key:u.key});return;}showInfo(u);});
/* ---- ตาราง AP/กล้อง ---- */
function renderTable(){const tb=$('apT');tb.innerHTML='';APS.forEach(a=>{const r=tb.insertRow();['AP '+a.name,a.loc,a.n+' เครื่อง'].forEach(v=>r.insertCell().textContent=v);const c=r.insertCell();c.textContent=a.up?'ปกติ':'ดับ';c.className=a.up?'ok':'bad';});
 CAMS.forEach(cm=>{const r=tb.insertRow();['กล้อง '+cm.id,cm.name,'-'].forEach(v=>r.insertCell().textContent=v);const c=r.insertCell();c.textContent=cm.ok?(cm.rec?'ส่งภาพ บันทึกอยู่':'ส่งภาพ ไม่บันทึก'):'สัญญาณหาย';c.className=cm.ok?(cm.rec?'ok':'warn'):'bad';});}
/* ===== วนรอบเฟรม ===== */
const clk=new THREE.Clock();const wifiPk=[];for(let i=0;i<50;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(0.07,6,5),new THREE.MeshBasicMaterial({color:0x38bdf8}));m.visible=false;scene.add(m);wifiPk.push({m,t:1,a:null,b:null});}
let wifiT=0,tabT=0,netT=0,ballP=null,ballT=0;const tmpV=V(),camDir=V();
function frame(){requestAnimationFrame(frame);const dt=Math.min(0.05,clk.getDelta());T+=dt;simMin+=dt;
 const h=Math.floor(simMin/60)%24,mi=Math.floor(simMin%60);clockEl.textContent=String(h).padStart(2,'0')+':'+String(mi).padStart(2,'0')+(NET.internet?' · อินเทอร์เน็ตปกติ':' · ไม่มีอินเทอร์เน็ต');
 if(tw){tw.t=Math.min(1,tw.t+dt/1.1);const e=tw.t<.5?2*tw.t*tw.t:1-Math.pow(-2*tw.t+2,2)/2;cam.position.lerpVectors(tw.c0,tw.c1,e);ctl.target.lerpVectors(tw.t0,tw.t1,e);if(tw.t>=1)tw=null;}
 /* คน */
 WALKERS.forEach(w=>updWalker(w,dt));
 PEOPLE.forEach(P=>{if(P.sit)poseSit(P,T,P.typing?'type':'');else if(P.cook)poseCook(P,T);else if(P.teach)poseTeach(P,T);});
 /* บอล */
 const players=WALKERS.filter(w=>w.kind==='court');ballT-=dt;if(ballT<=0||!ballP){ballP=pick(players);ballT=rnd(1.5,3.5);}if(ballP){const p=ballP.P.root.position;NET.ball.position.set(p.x+Math.sin(ballP.P.root.rotation.y)*0.4,0.15+Math.abs(Math.sin(T*7))*0.8,p.z+Math.cos(ballP.P.root.rotation.y)*0.4);}
 /* แพ็กเก็ตบนสาย */
 LINKS.forEach(L=>{const show=L.ok&&isShown(L.mesh);const atk=S.attack&&(L.id==='isp1'||L.id==='isp2');const vir=S.virus>=0&&DEV[S.virus].home>=0&&L.id==='lan'+DEV[S.virus].home;
  L.pk.forEach((m,i)=>{m.visible=show&&(L.kind!=='poe'||i%2===0);if(!m.visible)return;let t=m.userData.t+dt*(L.kind==='fiber'?0.16:0.28)*(12/Math.max(6,L.len));if(t>1)t-=1;m.userData.t=t;const u=m.userData.dir>0?t:1-t;L.path.getPointAt(Math.min(0.999,Math.max(0.001,u)),m.position);
   m.material.color.setHex(atk&&m.userData.dir<0?0xef4444:vir&&i%2?0xef4444:L.kind==='poe'?0xffb347:0x22c55e);
   if(atk&&m.userData.dir<0&&u<0.08)m.visible=false;});});
 /* WiFi */
 wifiT-=dt;if(wifiT<=0){wifiT=0.06;const cand=DEV.filter(d=>d.ap>=0&&d.state!=='nowifi');if(cand.length){const d=pick(cand);const a=APS[d.ap];if(isShown(a.g)){const s=wifiPk.find(x=>x.t>=1);if(s){s.t=0;s.a=a.wp.clone();s.b=devWP(d);s.up=Math.random()<.5;s.m.material.color.setHex(d.state==='slow'?0xf59e0b:0x38bdf8);}}}}
 wifiPk.forEach(s=>{if(s.t>=1){s.m.visible=false;return;}s.t+=dt*1.6;const u=s.up?1-s.t:s.t;s.m.position.lerpVectors(s.a,s.b,Math.min(1,u));s.m.visible=s.t<1;});
 /* AP ring */
 APS.forEach(a=>{const f=(T*0.6+a.i*0.37)%1;const sc=a.up?0.3+f*3.2:1.2+0.3*Math.sin(T*6);a.ring.scale.set(sc,sc,sc);a.ring.material.opacity=a.up?0.4*(1-f):0.35+0.25*Math.sin(T*6);a.ring.visible=isShown(a.g);});
 /* ไฟ LED กะพริบ */
 ledG.emissiveIntensity=Math.sin(T*9)>0?1.4:0.5;ledR.emissiveIntensity=Math.sin(T*6)>0?1.8:0.3;
 /* ป้ายผลกระทบ */
 DEV.forEach(d=>{if(d.mk&&d.mk.visible!==false&&d.state!=='ok'){const wp=devWP(d);d.mk.position.set(wp.x,wp.y+(d.P?0.95:0.55),wp.z);const vis_=d.P?isShown(d.P.root):isShown(d.g||d.p);d.mk.visible=vis_;}else if(d.mk&&d.state!=='ok'){d.mk.visible=true;}});
 /* ซ่อนผนังที่บังกล้อง */
 const cut=$('tgCut').checked;CUTW.forEach(w=>{const c=w.userData.cut;let f=false;if(cut&&isShown(w)){w.getWorldPosition(tmpV);camDir.subVectors(cam.position,tmpV);camDir.y=0;const L=camDir.length();if(L>0.01)f=c.n.dot(camDir)/L>0.18;}if(f!==c.fade){c.fade=f;const m=w.material;if(!c.o){c.o={op:m.opacity,tr:m.transparent,dw:m.depthWrite};}if(f){m.transparent=true;m.opacity=Math.min(c.o.op,0.1);m.depthWrite=false;}else{m.transparent=c.o.tr;m.opacity=c.o.op;m.depthWrite=c.o.dw;}m.needsUpdate=true;w.castShadow=!f;}});
 if(showBones)PEOPLE.forEach(P=>{if(P.helper)P.helper.visible=isShown(P.root);});
 netT-=dt;if(netT<=0){netT=0.5;computeNet();applyVisual();}
 tabT-=dt;if(tabT<=0){tabT=2;renderTable();if(scenario!=='normal'||CUSTOM)showImpact();}
 ctl.update();R.render(scene,cam);}
setScenario('normal',true);focusTo({type:'all'});tw=null;cam.position.copy(HOME.p);ctl.target.copy(HOME.t);renderTable();logE('เริ่มจำลอง ทุกระบบทำงานปกติ','ok');frame();
