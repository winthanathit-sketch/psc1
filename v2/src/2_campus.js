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
