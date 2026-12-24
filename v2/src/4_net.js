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
