/* ===== ศูนย์เรียนรู้ระบบเครือข่ายและกล้องวงจรปิด (เฉพาะหน้า learn.html) ===== */
const LRN={cams:[],tiles:[],st:-1,auto:false,autoT:0,sit:'normal',sel:-1,tileT:0,tileI:0,page:0,pageT:0,feedT:0,fly:null,labels:[],poe:{},sitT:0};
const lcamW=M(0xf4f5f7,{roughness:.35}),lcamD=M(0x1b1e22,{roughness:.3,metalness:.4}),lLens=new THREE.MeshStandardMaterial({color:0x0b1a2a,metalness:.9,roughness:.08}),lHit=()=>new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false});
const wtcBadge=(x,y,z,p)=>{const b=label('WTC',x,y,z,'rgba(10,42,102,0.95)',.28,160);if(p){scene.remove(b);b.position.set(x,y,z);p.add(b);}return b;};
function lLabel(t,x,y,z,bg,sc,w){const s=label(t,x,y,z,bg||'rgba(10,42,102,0.94)',sc||.62,w||620);s.visible=false;s.userData.keep=true;s.userData.on=false;s.userData.g=CUR;LRN.labels.push(s);return s;}
const camCable=(a,b,col)=>{const g=new THREE.BufferGeometry().setFromPoints(a.concat(b?[b]:[]));const l=new THREE.Line(g,new THREE.LineDashedMaterial({color:col||0xff9f1a,dashSize:0.3,gapSize:0.18}));l.computeLineDistances();scene.add(l);return l;};
/* PoE Switch กล้องประจำชั้น ข้างตู้ Rack */
for(let k=1;k<=NF;k++)capture('f'+k+'s',()=>{const y=FY(k);const g=new THREE.Group();g.position.set(12.95,y,-2.35);scene.add(g);box(0.62,0.9,0.55,M(0x2a2e34,{metalness:.5,roughness:.4}),0,1.35,0,g);
const leds=[];for(let q=0;q<8;q++)leds.push(box(0.04,0.03,0.02,M(0x22dd66,{emissive:0x22dd66,emissiveIntensity:1.2}),-0.22+q*0.06,1.5,0.28,g));box(0.5,0.08,0.02,M(0x9aa3ad),0,1.2,0.28,g);wtcBadge(0,1.95,0.3,g);
const h=box(0.7,1,0.65,lHit(),12.95,y+1.35,-2.35);h.userData={kind:'lrn',st:'poe',f:k,grp:'f'+k+'s'};clickables.push(h);LRN.poe[k]={g,leds,ok:true,lb:lLabel('PoE Switch กล้อง ชั้น '+k,12.95,y+2.4,-2.0,'rgba(10,42,102,0.94)',.5,560)};});
/* กล้อง */
function mkCam(type,id,name,x,y,z,yaw,tilt,grp,floor,range){const make=()=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=yaw;scene.add(g);let led;
if(type==='dome'){box(0.36,0.05,0.36,lcamW,0,0.02,0,g);const d=new THREE.Mesh(new THREE.SphereGeometry(0.16,18,10,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:0x22272e,metalness:.5,roughness:.15,transparent:true,opacity:.92}));d.rotation.x=Math.PI;g.add(d);led=box(0.03,0.03,0.03,M(0x22dd66,{emissive:0x22dd66,emissiveIntensity:1.4}),0.13,-0.01,0.13,g);}
else if(type==='ptz'){cyl(0.1,0.12,0.3,lcamW,0,0.15,0,g,14);const b=new THREE.Mesh(new THREE.SphereGeometry(0.24,18,14),lcamW);b.position.y=-0.15;g.add(b);const w=box(0.18,0.18,0.05,lLens,0,-0.15,-0.22,g);led=box(0.04,0.04,0.04,M(0x22dd66,{emissive:0x22dd66,emissiveIntensity:1.4}),0.12,0.02,-0.1,g);}
else{box(0.08,0.3,0.08,lcamW,0,0.12,0.12,g);const bg=new THREE.Group();bg.rotation.x=-tilt*0.6;g.add(bg);box(0.2,0.18,0.5,lcamW,0,0,-0.15,bg);box(0.26,0.03,0.6,lcamW,0,0.11,-0.18,bg);box(0.14,0.12,0.02,lLens,0,0,-0.41,bg);led=box(0.03,0.03,0.03,M(0x22dd66,{emissive:0x22dd66,emissiveIntensity:1.4}),0.07,-0.06,-0.4,bg);}
const R=range||9,fov=type==='ptz'?40:type==='bullet'?55:80,rad=Math.tan(fov*Math.PI/360)*R;const cg=new THREE.Group();cg.rotation.x=-tilt;g.add(cg);
const cone=new THREE.Mesh(new THREE.ConeGeometry(rad,R,24,1,true),new THREE.MeshBasicMaterial({color:0x4fb3ff,transparent:true,opacity:.07,depthWrite:false,side:THREE.DoubleSide}));cone.rotation.x=-Math.PI/2;cone.position.z=-R/2;cg.add(cone);
const h=box(0.5,0.5,0.6,lHit(),x,y-0.05,z);h.userData={kind:'cam',i:LRN.cams.length,grp};clickables.push(h);
const tx=floor?12.4:x,ty=floor?TYk(floor):y,lp=floor?[V(x,y+0.1,z),V(x,ty,z),V(12.4,ty,z),V(12.4,ty,-2.35),V(12.95,FY(floor)+1.6,-2.35)]:[V(x,y+0.1,z),V(x,0.3,z),V(25.5,0.3,z),V(25.5,0.3,-4)];const cab=camCable(lp);
const lb=lLabel(id+' · '+name,x,y+0.7,z,'rgba(10,42,102,0.94)',.5,640);
const fc=new THREE.PerspectiveCamera(type==='ptz'?45:type==='bullet'?55:78,16/9,0.1,70);
LRN.cams.push({id,name,type,g,cone,led,cab,lb,fc,yaw,tilt,grp,floor:floor||0,ok:true,pos:V(x,y,z),loc:name});};
if(grp)capture(grp,make);else make();}
for(let k=1;k<=NF;k++){mkCam('dome','CAM-'+k+'1','ทางเดินชั้น '+k+' ฝั่งซ้าย',-13.6,FY(k)+3.75,5.6,-Math.PI/2+0.25,0.45,'f'+k+'s',k,11);mkCam('dome','CAM-'+k+'2','ทางเดินชั้น '+k+' ฝั่งขวา',11.6,FY(k)+3.75,5.6,Math.PI/2-0.25,0.45,'f'+k+'s',k,11);}
mkCam('dome','CAM-15','ในโรงอาหาร',0,3.75,-6.3,Math.PI,0.55,'f1r0',1,10);
mkCam('dome','CAM-H1','โถงกลางแจ้ง',3.4,4.3,7.6,2.5,0.6,'hall',0,10);
mkCam('dome','CAM-K1','ห้องเรียนอาหาร',11.3,3.9,16.4,0,0.55,'kit',0,10);
mkCam('dome','CAM-A1','หอประชุม',-10.7,3.9,16.4,0,0.5,'aud',0,10);
mkCam('bullet','CAM-B1','สนามบาส',-11.4,3.6,18.4,-2.25,0.35,'court',0,16);
{cyl(0.07,0.09,3.6,M(0x2b3038,{metalness:.6}),14.6,1.8,31.6,scene,8);}mkCam('bullet','CAM-G1','ถนนหน้าวิทยาลัย',14.6,3.5,31.6,1.25,0.3,'',0,18);
mkCam('bullet','CAM-S1','หน้าห้อง Server',23.2,3.3,1.6,Math.PI*0.72,0.45,'',0,9);
mkCam('dome','CAM-S2','ในห้อง Server',22.6,3.35,-5.6,Math.PI*0.78,0.5,'',0,8);
mkCam('ptz','CAM-P1','PTZ บนดาดฟ้า (หมุนได้)',13.2,TOP+1.2,6.1,0.6,0.42,'f4s',0,30);
/* ห้อง NOC / ศูนย์ควบคุม */
const NX=28.2,NZ=-5.2;{const x0=NX-3.6,x1=NX+3.6,z0=NZ-2.6,z1=NZ+2.6,Hh=3.4,glass=new THREE.MeshStandardMaterial({color:0x9fd0f0,transparent:true,opacity:.25,roughness:.05,metalness:.3,depthWrite:false});
box(7.6,0.22,5.6,M(0xd5cfc4),NX,0.0,NZ);box(7.2,0.06,5.2,M(0x3b4552,{roughness:.6}),NX,0.13,NZ);box(7.2,Hh,0.2,M(0x2b3138,{roughness:.6}),NX,Hh/2,z0);box(7.2,0.25,5.4,M(0xf2f2f0),NX,Hh+0.1,NZ);
box(0.06,Hh,5.2,glass,x0,Hh/2,NZ);box(0.06,Hh,5.2,glass,x1,Hh/2,NZ);box(7.2,Hh,0.06,glass,NX,Hh/2,z1);[x0,x1].forEach(x=>[z0,z1].forEach(z=>box(0.12,Hh,0.12,accM,x,Hh/2,z)));
for(let x=x0+1.2;x<x1;x+=1.8)box(1.0,0.03,0.5,M(0xffffff,{emissive:0xf2f8ff,emissiveIntensity:.9}),x,Hh-0.03,NZ+0.6);
box(3.6,0.08,0.9,M(0xd8c3a0),NX-0.6,0.8,NZ+0.9);[-1.2,0].forEach(o=>{box(0.7,0.42,0.04,M(0x111),NX-0.6+o,1.15,NZ+0.62);box(0.66,0.38,0.01,M(0x1d3d5a,{emissive:0x2f7fd0,emissiveIntensity:.6}),NX-0.6+o,1.15,NZ+0.6);});
seated(NX-1.2,0.13,NZ+1.6,0,0x0a2a66);
const rk=new THREE.Group();rk.position.set(x1-0.75,0.13,z0+0.75);scene.add(rk);box(0.9,2.3,0.9,M(0x1e2024,{metalness:.6,roughness:.45}),0,1.15,0,rk);
const units=[['NVR (เครื่องบันทึกภาพ)',0.5,0x30343b],['Storage ดิสก์บันทึก',0.95,0x30343b],['Wireless Controller',1.45,0x2a3a4a],['Server NMS',1.85,0x2a3a4a]];units.forEach(([n,y,c])=>{box(0.8,0.32,0.75,M(c,{metalness:.5,roughness:.35}),0,y,0.08,rk);for(let q=0;q<5;q++)srvLeds.push(box(0.03,0.03,0.02,M(0x3aa0ff,{emissive:0x3aa0ff,emissiveIntensity:1}),-0.3+q*0.06,y,0.47,rk));});wtcBadge(0,2.45,0.46,rk);
[['nvr',0.5],['nvr',0.95],['wlc',1.45],['nms',1.85]].forEach(([st,y])=>{const h=box(0.9,0.4,0.9,lHit(),x1-0.75,0.13+y,z0+0.75);h.userData={kind:'lrn',st};clickables.push(h);});
LRN.rackLb={nvr:lLabel('NVR + Storage',x1-0.75,3.0,z0+1.3,0,.5,480),wlc:lLabel('Wireless Controller',x1-0.75,3.0,z0+1.3,0,.5,560),nms:lLabel('Server NMS (เฝ้าระบบ)',x1-0.75,3.0,z0+1.3,0,.5,600)};
label('ห้อง NOC · ศูนย์ควบคุมเครือข่ายและกล้อง',NX,Hh+0.9,z1,'rgba(10,92,255,0.96)',1.0,900).userData.keep=true;
/* Video Wall 3x2 */
for(let r_=0;r_<2;r_++)for(let c_=0;c_<3;c_++){const rt=new THREE.WebGLRenderTarget(320,180);rt.texture.encoding=THREE.sRGBEncoding;const x=NX-1.9+c_*1.3,y=1.25+(1-r_)*0.78;box(1.26,0.74,0.05,M(0x0b0d10),x,y,z0+0.14);
const scr=new THREE.Mesh(new THREE.PlaneGeometry(1.2,0.675),new THREE.MeshBasicMaterial({map:rt.texture,toneMapped:false}));scr.position.set(x,y,z0+0.17);scene.add(scr);
const oc=document.createElement('canvas');oc.width=320;oc.height=180;const ot=new THREE.CanvasTexture(oc);const ov=new THREE.Mesh(new THREE.PlaneGeometry(1.2,0.675),new THREE.MeshBasicMaterial({map:ot,transparent:true,toneMapped:false,depthWrite:false}));ov.position.set(x,y,z0+0.18);scene.add(ov);
const h=box(1.26,0.74,0.1,lHit(),x,y,z0+0.2);h.userData={kind:'lrn',st:'wall'};clickables.push(h);LRN.tiles.push({rt,oc,ot,cam:-1});}
LRN.wallLb=lLabel('Video Wall · ภาพสดทุกกล้อง',NX-0.6,3.0,z0+0.4,0,.55,620);
camCable([V(20.5,1.0,-4.3),V(22.9,1.0,-4.3),V(22.9,0.3,-4.3),V(24.6,0.3,-4.3),V(x1-0.75,0.5,z0+0.75)],null,0xffd000);LRN.noc={x0,x1,z0,z1};}
/* เครื่องทาบบัตร หน้าห้อง Server */
{const g=new THREE.Group();g.position.set(22.25,1.25,1.12);scene.add(g);box(0.12,0.2,0.04,M(0x2b2f35),0,0,0,g);LRN.reader=box(0.06,0.03,0.02,M(0x22dd66,{emissive:0x22dd66,emissiveIntensity:1.3}),0,0.06,0.025,g);const h=box(0.4,0.4,0.3,lHit(),22.25,1.25,1.15);h.userData={kind:'lrn',st:'acc'};clickables.push(h);LRN.readerLb=lLabel('เครื่องทาบบัตร (Access Control)',22.25,2.0,1.4,0,.5,640);}
/* ผู้นำชม */
const GUIDE=standing(9,0,22,0,0x0a2a66);{const tag=box(0.12,0.08,0.02,M(0xffffff),0.1,1.45,0.2,GUIDE);const nm=label('ผู้นำชม WTC',0,2.45,0,'rgba(10,92,255,0.95)',.38,360);scene.remove(nm);nm.position.set(0,2.45,0);nm.userData.keep=true;GUIDE.add(nm);}
/* ผู้บุกรุก (ใช้ในสถานการณ์) */
const INTR=standing(24.5,0,4.5,Math.PI,0x222222);INTR.visible=false;
/* ===== ข้อมูลจุดเรียนรู้ ===== */
const apIdx=n=>Math.max(0,ap.findIndex(a=>a.name===n));
const STN=[
{k:'isp',n:'อินเทอร์เน็ตจากผู้ให้บริการ (ISP)',chain:['ISP'],grp:null,g:V(23.5,0,-0.5),gy:Math.PI*0.9,tgt:V(21,2,-3),cp:V(32,9,10),
what:'สายไฟเบอร์จากผู้ให้บริการ 2 ราย หลักและสำรอง',where:'เข้าที่ห้อง Server',link:'ต่อเข้า Firewall',fail:'ถ้าเส้นหลักขาด ระบบสลับไปเส้นสำรองเอง',say:['อินเทอร์เน็ตเข้ามาทางสายไฟเบอร์สองเส้นครับ','เส้นหลักขาด ระบบสลับไปเส้นสำรองให้อัตโนมัติ']},
{k:'fw',n:'Firewall',chain:['Firewall'],g:V(21.2,0,-1.6),gy:Math.PI,tgt:V(20.5,2.4,-4.3),cp:V(25,6,4),
what:'ด่านกั้นระหว่างอินเทอร์เน็ตกับเครือข่ายภายใน',where:'ตู้ Rack หลัก ห้อง Server',link:'ISP → Firewall → Core Switch',fail:'ทุกเครื่องออกอินเทอร์เน็ตไม่ได้',say:['นี่คือ Firewall ด่านแรกของเครือข่ายครับ','คอยบล็อกการโจมตีและเว็บอันตรายก่อนเข้าตึก']},
{k:'sw',n:'Core Switch',chain:['Core Switch'],g:V(21.2,0,-1.6),gy:Math.PI,tgt:V(20.5,2,-4.3),cp:V(25,5,3),
what:'สวิตช์หลัก กระจายข้อมูลไปทุกชั้นและห้อง NOC',where:'ตู้ Rack หลัก ห้อง Server',link:'Core → สายไฟเบอร์ → ตู้ Rack ทุกชั้น',fail:'AP และกล้องทุกตัวหลุด',say:['Core Switch คือหัวใจของเครือข่ายครับ','ทุกชั้นและห้อง NOC ต่อเข้าที่ตัวนี้']},
{k:'ups',n:'UPS และแอร์ห้อง Server (CRAC)',chain:['Core Switch'],g:V(18.2,0,-0.6),gy:Math.PI*1.1,tgt:V(17,1.4,-3),cp:V(24,5,4),
what:'UPS จ่ายไฟสำรองตอนไฟดับ แอร์ CRAC คุมอุณหภูมิ 2 ตัวสำรองกัน',where:'ห้อง Server',link:'จ่ายไฟให้อุปกรณ์ทุกตัวในตู้',fail:'ไฟดับนานจน UPS หมด อุปกรณ์ปิดตัว',say:['ไฟดับเมื่อไหร่ UPS จ่ายไฟให้ต่อครับ','แอร์มีสองตัว เสียหนึ่งตัว อีกตัวทำงานแทน']},
{k:'rack',n:'ตู้ Rack ประจำชั้น (Access Switch)',chain:['ตู้ Rack ชั้น'],floor:2,g:V(11.6,FY(2),-1.6),gy:-Math.PI*0.7,tgt:V(13,FY(2)+1.3,-3),cp:V(6,FY(2)+5,4),
what:'สวิตช์ประจำชั้น รับไฟเบอร์จากห้อง Server แล้วแจกสาย LAN',where:'ทุกชั้น ฝั่งขวาของอาคาร',link:'Core → Rack ชั้น → AP ในชั้น',fail:'AP ทั้งชั้นนั้นดับ',say:['แต่ละชั้นมีตู้ Rack ของตัวเองครับ','สายไฟเบอร์จากห้อง Server มาจบที่ตู้นี้']},
{k:'poe',n:'PoE Switch สำหรับกล้อง',chain:['PoE Switch'],floor:3,g:V(11.6,FY(3),-1.2),gy:-Math.PI*0.75,tgt:V(12.95,FY(3)+1.35,-2.35),cp:V(7,FY(3)+4.5,4),
what:'สวิตช์ที่ส่งทั้งข้อมูลและไฟเลี้ยงกล้องในสายแลนเส้นเดียว',where:'ข้างตู้ Rack ทุกชั้น',link:'กล้อง → PoE Switch → Core → NVR',fail:'กล้องทั้งชั้นดับ',say:['สวิตช์ PoE ส่งไฟไปพร้อมสายแลนครับ','กล้องจึงไม่ต้องเดินปลั๊กไฟแยก']},
{k:'ap',n:'Access Point (WiFi ในอาคาร)',chain:['AP'],floor:2,ap:'201',g:V(-9.6,FY(2),-2.6),gy:0.4,tgt:V(-10,FY(2)+3.6,-3.4),cp:V(-4,FY(2)+6,4),
what:'ปล่อยสัญญาณ WiFi ให้มือถือและโน้ตบุ๊ก',where:'ทุกห้องเรียน ห้องคอม และโรงอาหาร',link:'Rack ชั้น → AP → อุปกรณ์ผู้ใช้',fail:'เครื่องย้ายไปเกาะ AP ข้างเคียง',say:['ห้องละหนึ่งตัวครับ ไฟเลี้ยงผ่านสายแลน','ตัวไหนเสีย เครื่องจะย้ายไปเกาะ AP ข้าง ๆ']},
{k:'apout',n:'AP ภายนอกอาคาร',chain:['AP'],g:V(9.4,0,19.6),gy:-Math.PI*0.6,tgt:V(10.6,4,18.5),cp:V(4,7,30),
what:'AP แบบกันน้ำกันแดด สำหรับพื้นที่กลางแจ้ง',where:'เสาข้างสนามบาส',link:'Rack ชั้น 1 → AP ภายนอก',fail:'คนที่สนามย้ายไปเกาะ AP ใกล้สุด',say:['ตัวนี้ทนแดดทนฝนครับ','ครอบคลุมสนามบาสและลานหน้าอาคาร']},
{k:'wlc',n:'Wireless Controller',chain:['AP'],g:V(NX+1.2,0,NZ+1.2),gy:Math.PI*0.75,tgt:V(NX+2.85,1.6,NZ-1.85),cp:V(NX+1,4.5,NZ+6),
what:'ตั้งค่าและดูแล AP ทุกตัวจากจุดเดียว',where:'ห้อง NOC',link:'สั่งงาน AP ผ่าน Core Switch',fail:'AP ยังปล่อยสัญญาณได้ แต่แก้ค่ารวมไม่ได้ชั่วคราว',say:['AP ทั้งตึกตั้งค่าจากตัวนี้ตัวเดียวครับ','ช่วยย้ายผู้ใช้ไป AP ที่ว่างกว่าอัตโนมัติ']},
{k:'dome',n:'กล้องวงจรปิดแบบโดม (ในอาคาร)',chain:['กล้อง'],floor:2,cam:'CAM-21',g:V(8.8,FY(2),5.2),gy:-Math.PI*0.65,tgt:V(11.6,FY(2)+3.6,5.6),cp:V(4,FY(2)+5,14),
what:'กล้องติดเพดาน มองกว้าง เห็นทั้งทางเดิน',where:'ทางเดินทุกชั้น โรงอาหาร โถง ห้องเรียนอาหาร หอประชุม ห้อง Server',link:'กล้อง → PoE Switch → Core → NVR',fail:'ภาพกล้องนั้นหาย NVR แจ้งเตือนทันที',say:['กล้องโดมเห็นมุมกว้างทั้งทางเดินครับ','กรวยสีฟ้าคือพื้นที่ที่กล้องมองเห็น']},
{k:'bullet',n:'กล้องวงจรปิดแบบกระบอก (ภายนอก)',chain:['กล้อง'],cam:'CAM-B1',g:V(-9.6,0,19.8),gy:-Math.PI*0.75,tgt:V(-11.4,3.4,18.4),cp:V(-2,7,32),
what:'กล้องกันน้ำ มองไกล สำหรับพื้นที่นอกอาคาร',where:'สนามบาส ถนนหน้าวิทยาลัย หน้าห้อง Server',link:'กล้อง → PoE Switch → Core → NVR',fail:'จุดนั้นไม่มีภาพบันทึก',say:['กล้องกระบอกมองได้ไกล กันน้ำครับ','ตัวนี้ดูสนามบาสทั้งสนาม']},
{k:'ptz',n:'กล้อง PTZ (หมุน ก้ม เงย ซูม)',chain:['กล้อง'],cam:'CAM-P1',floor:4,g:V(10.5,TOP+0.2,4),gy:-Math.PI*0.75,tgt:V(13.2,TOP+1,6.1),cp:V(4,TOP+7,20),
what:'กล้องที่หมุนและซูมได้ ใช้ตามดูเหตุการณ์',where:'ดาดฟ้า มุมอาคาร',link:'กล้อง → PoE Switch → Core → NVR',fail:'เสียมุมมองภาพรวมของวิทยาลัย',say:['กล้อง PTZ หมุนรอบตัวและซูมได้ครับ','เจ้าหน้าที่สั่งหมุนตามเหตุการณ์ได้']},
{k:'nvr',n:'NVR เครื่องบันทึกภาพ',chain:['NVR'],g:V(NX+1.2,0,NZ+1.2),gy:Math.PI*0.75,tgt:V(NX+2.85,0.9,NZ-1.85),cp:V(NX+1,4.5,NZ+6),
what:'บันทึกภาพจากกล้องทุกตัวลงดิสก์ ย้อนดูได้',where:'ห้อง NOC',link:'กล้อง → Core → NVR → Video Wall',fail:'ภาพสดยังดูได้ แต่ไม่ถูกบันทึก',say:['ภาพจากกล้องทุกตัวบันทึกที่นี่ครับ','ดิสก์เต็ม ระบบเขียนทับภาพเก่าที่สุดก่อน']},
{k:'wall',n:'Video Wall ห้อง NOC',chain:['Video Wall'],g:V(NX-0.4,0,NZ+0.4),gy:Math.PI,tgt:V(NX-0.6,1.6,NZ-2.5),cp:V(NX-0.6,2.6,NZ+6.2),
what:'จอรวมแสดงภาพสดจากทุกกล้อง',where:'ห้อง NOC',link:'NVR → Video Wall',fail:'ยังเปิดดูภาพผ่านคอมเครื่องอื่นได้',say:['ภาพบนจอนี้เป็นภาพสดจากกล้องในตึกครับ','กดกล้องตัวไหนในฉาก ภาพจะขึ้นจอแรก']},
{k:'nms',n:'Server NMS เฝ้าระบบ',chain:['NVR','Video Wall'],g:V(NX+1.2,0,NZ+1.2),gy:Math.PI*0.75,tgt:V(NX+2.85,2,NZ-1.85),cp:V(NX+1,4.5,NZ+6),
what:'เฝ้าดูอุปกรณ์ทุกตัว แจ้งเตือนเมื่อมีตัวไหนผิดปกติ',where:'ห้อง NOC',link:'ตรวจทุกอุปกรณ์ผ่านเครือข่าย',fail:'เจ้าหน้าที่ไม่รู้ทันทีเมื่อมีอุปกรณ์เสีย',say:['ตัวนี้คอยเฝ้าอุปกรณ์ทุกตัวครับ','อะไรเสีย ห้อง NOC รู้ทันที']},
{k:'acc',n:'ระบบทาบบัตรเข้าห้อง (Access Control)',chain:['กล้อง'],g:V(19.4,0,4.4),gy:-Math.PI*0.25,tgt:V(22.25,1.3,1.1),cp:V(18,3.5,8),
what:'เปิดประตูเฉพาะคนที่มีสิทธิ์ เก็บประวัติการเข้าออก',where:'ประตูห้อง Server',link:'ทำงานร่วมกับกล้องหน้าห้อง',fail:'ประตูล็อกไว้ ต้องใช้กุญแจสำรอง',say:['เข้าห้อง Server ต้องทาบบัตรครับ','ใครทาบบัตร กล้องจับภาพไว้พร้อมกัน']}];
/* ===== สถานการณ์จำลอง ===== */
const SIT={
normal:{n:'ปกติ ทุกระบบทำงาน'},
camcut:{n:'สายกล้องสนามบาสขาด',st:'bullet',what:'สายแลนของกล้อง CAM-B1 (สนามบาส) ขาด',imp:['ภาพสนามบาสหายจากจอ NOC','ช่วงนี้ไม่มีภาพบันทึกของสนาม'],help:['NMS แจ้งเตือนห้อง NOC ทันที','กล้องตัวอื่นยังทำงานปกติ'],todo:'ช่างตรวจสายและหัวต่อ แล้วต่อใหม่'},
poe3:{n:'PoE Switch กล้องชั้น 3 เสีย',st:'poe',what:'PoE Switch กล้องชั้น 3 เสีย',imp:['กล้องชั้น 3 ทั้ง 2 ตัวดับ','ไม่มีภาพบันทึกทางเดินชั้น 3'],help:['WiFi ชั้น 3 ยังใช้ได้ เพราะแยกสวิตช์กัน','NMS บอกว่าเสียที่ตัวไหน'],todo:'เปลี่ยน PoE Switch สำรอง'},
nvrfull:{n:'ดิสก์ NVR ใกล้เต็ม',st:'nvr',what:'พื้นที่ดิสก์ NVR ใช้ไป 95%',imp:['ภาพเก่าที่สุดจะถูกเขียนทับก่อน'],help:['กล้องยังบันทึกต่อได้ไม่หยุด','NMS เตือนล่วงหน้า'],todo:'เพิ่มดิสก์ หรือลดวันเก็บภาพ'},
intruder:{n:'คนไม่มีสิทธิ์พยายามเข้าห้อง Server',st:'acc',what:'มีคนทาบบัตรไม่มีสิทธิ์ที่หน้าห้อง Server',imp:['ประตูไม่เปิด'],help:['กล้อง CAM-S1 จับภาพไว้','ห้อง NOC ได้รับแจ้งเตือนพร้อมภาพ'],todo:'เจ้าหน้าที่ไปตรวจสอบที่หน้าห้อง'},
apdown:{n:'AP ห้อง 201 เสีย',st:'ap',what:'AP 201 เสีย',imp:['มือถือในห้อง 201 ย้ายไปเกาะ AP 202 สัญญาณอ่อนลง'],help:['Wireless Controller ย้ายผู้ใช้ให้อัตโนมัติ','กล้องไม่ได้รับผลกระทบ'],todo:'เปลี่ยน AP ตัวใหม่ ตั้งค่าจาก Controller'},
power:{n:'ไฟดับทั้งวิทยาลัย',st:'ups',what:'ไฟฟ้าดับทั้งวิทยาลัย',imp:['ไฟและแอร์ในอาคารดับ'],help:['UPS จ่ายไฟให้ Firewall Switch NVR และกล้องต่อ','ระบบยังบันทึกภาพได้ระหว่างไฟดับ'],todo:'ถ้าไฟดับนาน ให้เตรียมปิดระบบตามลำดับ'}};
/* ===== UI ===== */
const L$=id=>document.getElementById(id);
L$('lStn').innerHTML=STN.map((s,i)=>'<option value="'+i+'">'+(i+1)+'. '+s.n+'</option>').join('');
L$('lSit').innerHTML=Object.keys(SIT).map(k=>'<option value="'+k+'">'+SIT[k].n+'</option>').join('');
const CHAIN1=['ISP','Firewall','Core Switch','ตู้ Rack ชั้น','AP','มือถือ/โน้ตบุ๊ก'],CHAIN2=['กล้อง','PoE Switch','ตู้ Rack ชั้น','Core Switch','NVR','Video Wall'];
function drawChain(on,bad){const mk=(arr,el)=>{el.innerHTML='';arr.forEach((t,i)=>{if(i){const a=document.createElement('span');a.className='ar';a.textContent='→';el.appendChild(a);}const c=document.createElement('span');c.className='ch'+(on.includes(t)?' on':'')+(bad&&bad.includes(t)?' bad':'');c.textContent=t;el.appendChild(c);});};mk(CHAIN1,L$('lC1'));mk(CHAIN2,L$('lC2'));}
function camRows(){const tb=L$('lCams');tb.innerHTML='';LRN.cams.forEach((c,i)=>{const tr=tb.insertRow();tr.tabIndex=0;tr.className=i===LRN.sel?'sel':'';[c.id,c.name].forEach(v=>tr.insertCell().textContent=v);const s=tr.insertCell();s.textContent=c.ok?'บันทึกอยู่':'สัญญาณหาย';s.className=c.ok?'ok':'bad';const go=()=>selCam(i,true);tr.onclick=go;tr.onkeydown=e=>{if(e.key==='Enter')go();};});}
function fill(el,arr,cls){el.innerHTML='';arr.forEach(t=>{const d=document.createElement('div');d.className=cls;d.textContent=t;el.appendChild(d);});}
function showStn(i,fromAuto){const s=STN[i];LRN.st=i;L$('lStn').value=i;L$('lN').textContent=s.n;L$('lW').textContent=s.what;L$('lWh').textContent=s.where;L$('lLk').textContent=s.link;L$('lF').textContent=s.fail;drawChain(s.chain,LRN.sit!=='normal'?SIT[LRN.sit].bad:null);
LRN.labels.forEach(l=>l.userData.on=false);if(s.k==='poe'&&s.floor)LRN.poe[s.floor].lb.userData.on=true;if(['nvr','wlc','nms'].includes(s.k))LRN.rackLb[s.k].userData.on=true;if(s.k==='wall')LRN.wallLb.userData.on=true;if(s.k==='acc')LRN.readerLb.userData.on=true;
if(s.cam){const ci=LRN.cams.findIndex(c=>c.id===s.cam);if(ci>=0){LRN.cams[ci].lb.userData.on=true;selCam(ci,false);}}
const kc=cam.position.clone(),kt=ctl.target.clone();if(s.floor){mode='floor';selFloor=s.floor;}else{mode='all';}applyVis();cam.position.copy(kc);ctl.target.copy(kt);
GUIDE.position.copy(s.g);GUIDE.rotation.y=s.gy;GUIDE.userData.point=4;
LRN.fly={t:0,c0:cam.position.clone(),t0:ctl.target.clone(),c1:s.cp.clone(),t1:s.tgt.clone()};
LRN.sayQ=s.say.slice();LRN.sayT=0.6;LRN.autoT=fromAuto?0:LRN.autoT;
if(s.ap&&ap[apIdx(s.ap)])ap[apIdx(s.ap)].lb.visible=true;}
function selCam(i,fly){LRN.sel=i;LRN.tiles[0].cam=i;const c=LRN.cams[i];L$('lFeedT').textContent=c.id+' · '+c.name+(c.ok?'':' (สัญญาณหาย)');c.lb.userData.on=true;camRows();
if(fly){const kc=cam.position.clone(),kt=ctl.target.clone();if(c.floor&&c.grp&&/^f\ds$/.test(c.grp)){mode='floor';selFloor=c.floor;}else mode='all';applyVis();cam.position.copy(kc);ctl.target.copy(kt);const p=c.pos;LRN.fly={t:0,c0:cam.position.clone(),t0:ctl.target.clone(),c1:V(p.x+5,p.y+3,p.z+7),t1:p.clone()};}}
L$('lStn').onchange=e=>showStn(+e.target.value);L$('lPrev').onclick=()=>showStn((LRN.st-1+STN.length)%STN.length);L$('lNext').onclick=()=>showStn((LRN.st+1)%STN.length);
L$('lAuto').onclick=()=>{LRN.auto=!LRN.auto;L$('lAuto').textContent=LRN.auto?'⏸ หยุดนำชม':'▶ นำชมอัตโนมัติ';L$('lAuto').setAttribute('aria-pressed',LRN.auto);if(LRN.auto){LRN.autoT=0;showStn(LRN.st<0?0:LRN.st);}};
function setSit(k){const S0=SIT[k];LRN.sit=k;L$('lSit').value=k;LRN.cams.forEach(c=>c.ok=true);Object.values(LRN.poe).forEach(p=>p.ok=true);INTR.visible=false;LRN.sitT=0;
const b=L$('lBan'),box_=L$('lImp');if(k==='camcut')LRN.cams.find(c=>c.id==='CAM-B1').ok=false;if(k==='poe3'){LRN.poe[3].ok=false;LRN.cams.forEach(c=>{if(c.floor===3&&/^f3s$/.test(c.grp))c.ok=false;});}
if(k==='intruder'){INTR.visible=true;INTR.position.set(24.5,0,5.5);}
const AD=ap[apIdx('201')];if(state&&state.ap){const ii=apIdx('201');if(k==='apdown'&&state.ap[ii]){actU({kind:'ap',i:ii});}else if(k!=='apdown'&&!state.ap[ii]){actU({kind:'ap',i:ii});}L$('info').style.display='none';}
S0.bad=k==='camcut'?['กล้อง']:k==='poe3'?['PoE Switch','กล้อง']:k==='nvrfull'?['NVR']:k==='apdown'?['AP']:k==='power'?[]:k==='intruder'?[]:null;
if(k==='normal'){b.style.display=box_.style.display='none';}else{b.textContent='⚠ '+S0.what;b.style.display='block';L$('lImpT').textContent=S0.what;fill(L$('lImpX'),S0.imp.map(t=>'✕ '+t),'x');fill(L$('lImpO'),S0.help.map(t=>'✓ '+t),'o');L$('lImpD').textContent='ควรทำ: '+S0.todo;box_.style.display='block';
const si=STN.findIndex(s=>s.k===S0.st);if(si>=0){showStn(si);LRN.sayQ=[S0.what,S0.help[0]];}const fc={camcut:'CAM-B1',poe3:'CAM-31',intruder:'CAM-S1'}[k];if(fc)selCam(LRN.cams.findIndex(c=>c.id===fc),false);}camRows();}
L$('lSit').onchange=e=>setSit(e.target.value);
/* คลิกในฉาก */
const _clickU=clickU;clickU=function(u){if(u.kind==='cam'){selCam(u.i,false);const c=LRN.cams[u.i];const si=STN.findIndex(s=>s.k===c.type);if(si>=0){LRN.st=si;L$('lStn').value=si;const s=STN[si];L$('lN').textContent=s.n+' · '+c.id;L$('lW').textContent=s.what;L$('lWh').textContent=c.name;L$('lLk').textContent=s.link;L$('lF').textContent=s.fail;drawChain(s.chain);}GUIDE.position.set(c.pos.x+(c.pos.x>0?-1.6:1.6),c.floor&&/^f\ds$/.test(c.grp)?FY(c.floor):c.grp==='f4s'?TOP+0.2:0,c.pos.z+(c.pos.z>10?1.4:-0.4));GUIDE.lookAt(c.pos.x,GUIDE.position.y,c.pos.z);LRN.sayQ=['นี่คือ '+c.id+' ดู'+c.name+'ครับ',c.ok?'ภาพสดขึ้นที่จอ NOC จอแรกแล้วครับ':'ตอนนี้สัญญาณหาย ห้อง NOC ได้รับแจ้งเตือนแล้วครับ'];LRN.sayT=0.3;return;}
if(u.kind==='lrn'){const si=STN.findIndex(s=>s.k===u.st);if(si>=0){if(u.st==='poe'&&u.f){STN[si].floor=u.f;STN[si].g=V(11.6,FY(u.f),-1.2);STN[si].tgt=V(12.95,FY(u.f)+1.35,-2.35);STN[si].cp=V(7,FY(u.f)+4.5,4);}showStn(si);}return;}return _clickU(u);};
/* ภาพจากกล้อง */
const feedCv=L$('lFeed'),feedCtx=feedCv.getContext('2d'),feedBuf=new Uint8Array(320*180*4),feedImg=feedCtx.createImageData(320,180);
function aimCam(c){const wp=c.g.getWorldPosition(new THREE.Vector3());const yaw=c.g.rotation.y,t=c.tilt;c.fc.position.copy(wp);c.fc.lookAt(wp.x-Math.sin(yaw)*Math.cos(t),wp.y-Math.sin(t),wp.z-Math.cos(yaw)*Math.cos(t));}
function drawOv(tile,c,flash){const g=tile.oc.getContext('2d');g.clearRect(0,0,320,180);if(!c)return;if(!c.ok){g.fillStyle='#101418';g.fillRect(0,0,320,180);g.fillStyle='#ff4d4d';g.font='700 30px Anuphan, sans-serif';g.textAlign='center';g.fillText('สัญญาณหาย',160,95);g.font='500 18px Anuphan, sans-serif';g.fillStyle='#ccc';g.fillText('NO SIGNAL',160,124);}
g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,0,320,26);g.fillStyle='#fff';g.font='600 16px Anuphan, sans-serif';g.textAlign='left';g.fillText(c.id+' '+c.name,8,18);if(c.ok){g.fillStyle=flash?'#ff3b3b':'#661111';g.beginPath();g.arc(300,13,6,0,7);g.fill();}
if(c.ok&&LRN.sit==='intruder'&&c.id==='CAM-S1'){g.strokeStyle='#ff2a2a';g.lineWidth=4;g.strokeRect(120,40,70,120);g.fillStyle='#ff2a2a';g.font='700 15px Anuphan, sans-serif';g.fillText('ตรวจพบบุคคล',118,36);}tile.ot.needsUpdate=true;}
function renderFeed(c,rt){aimCam(c);const keepT=r.getRenderTarget();const lv=[];LRN.labels.concat(LRN.cams.map(q=>q.cone)).forEach(o=>{lv.push([o,o.visible]);o.visible=false;});r.setRenderTarget(rt);r.render(scene,c.fc);r.setRenderTarget(keepT);lv.forEach(([o,v])=>o.visible=v);}
window.learnUpdate=function(dt){LRN.labels.forEach(l=>{l.visible=!!l.userData.on&&vis(l.userData.g);});
if(LRN.fly){LRN.fly.t=Math.min(1,LRN.fly.t+dt/1.3);const e=LRN.fly.t<.5?2*LRN.fly.t*LRN.fly.t:1-Math.pow(-2*LRN.fly.t+2,2)/2;cam.position.lerpVectors(LRN.fly.c0,LRN.fly.c1,e);ctl.target.lerpVectors(LRN.fly.t0,LRN.fly.t1,e);if(LRN.fly.t>=1)LRN.fly=null;}
const U=GUIDE.userData;if(U.point>0){U.point-=dt;U.arms[1].rotation.x=-1.35;U.arms[1].rotation.z=0.15;}else{U.arms[1].rotation.x*=0.9;}
if(LRN.sayQ&&LRN.sayQ.length){LRN.sayT-=dt;if(LRN.sayT<=0){const t=LRN.sayQ.shift();BUB.forEach(b=>{if(b.who===GUIDE){b.life=0;b.s.visible=false;}});say(GUIDE,t,'',4.4,true);LRN.sayT=4.8;U.point=3;}}
if(LRN.auto){LRN.autoT+=dt;if(LRN.autoT>11&&(!LRN.sayQ||!LRN.sayQ.length)){LRN.autoT=0;showStn((LRN.st+1)%STN.length);}}
const ptz=LRN.cams.find(c=>c.type==='ptz');if(ptz)ptz.g.rotation.y=ptz.yaw+Math.sin(T*0.25)*1.4;
LRN.cams.forEach(c=>{c.led.material=c.ok?(c.led.userData.g||(c.led.userData.g=c.led.material)):(LRN.redM||(LRN.redM=M(0xff2a2a,{emissive:0xff2a2a,emissiveIntensity:1.5})));c.cone.material.color.setHex(c.ok?0x4fb3ff:0xff3b3b);c.cone.material.opacity=c.ok?.07:.05+.06*(Math.sin(T*6)>0?1:0);});
Object.values(LRN.poe).forEach(p=>p.leds.forEach((l,i)=>{l.material.emissiveIntensity=p.ok?(Math.sin(T*9+i*1.7)>0?1.4:0.3):0;l.material.color.setHex(p.ok?0x22dd66:0x551111);}));
if(LRN.reader){const deny=LRN.sit==='intruder'&&Math.sin(T*6)>0;LRN.reader.material.color.setHex(deny?0xff2a2a:0x22dd66);LRN.reader.material.emissive.setHex(deny?0xff2a2a:0x22dd66);}
if(LRN.sit==='intruder'){LRN.sitT+=dt;const k=Math.min(1,LRN.sitT/5);INTR.position.set(24.5-k*2.2,0,5.5-k*4.1);INTR.rotation.y=Math.PI+0.5;const ud=INTR.userData;if(k<1){ud.ph=(ud.ph||0)+dt*8;ud.legs[0].rotation.x=Math.sin(ud.ph)*0.5;ud.legs[1].rotation.x=-Math.sin(ud.ph)*0.5;}else{ud.legs[0].rotation.x=ud.legs[1].rotation.x=0;ud.arms[1].rotation.x=-1.1;}}
LRN.pageT+=dt;if(LRN.pageT>9){LRN.pageT=0;LRN.page++;}
LRN.tiles.forEach((t,i)=>{if(i===0&&LRN.sel>=0)t.cam=LRN.sel;else t.cam=(LRN.page*5+i-(LRN.sel>=0?1:0)+LRN.cams.length*4)%LRN.cams.length;});
LRN.tileT-=dt;if(LRN.tileT<=0){LRN.tileT=0.14;const t=LRN.tiles[LRN.tileI%LRN.tiles.length];LRN.tileI++;const c=LRN.cams[t.cam];if(c&&c.ok)renderFeed(c,t.rt);drawOv(t,c,Math.sin(T*4)>0);}
LRN.feedT-=dt;if(LRN.feedT<=0){LRN.feedT=0.35;const c=LRN.cams[LRN.sel>=0?LRN.sel:0];if(c){if(c.ok){const rt=LRN.tiles[0].rt;if(LRN.sel<0)renderFeed(c,rt);r.readRenderTargetPixels(rt,0,0,320,180,feedBuf);for(let y=0;y<180;y++){feedImg.data.set(feedBuf.subarray((179-y)*1280,(180-y)*1280),y*1280);}feedCtx.putImageData(feedImg,0,0);}else{feedCtx.fillStyle='#101418';feedCtx.fillRect(0,0,320,180);}
const g=feedCtx;g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,0,320,24);g.fillStyle='#fff';g.font='600 14px Anuphan, sans-serif';g.fillText(c.id+' '+c.name,8,17);if(!c.ok){g.fillStyle='#ff4d4d';g.font='700 26px Anuphan, sans-serif';g.textAlign='center';g.fillText('สัญญาณหาย',160,100);g.textAlign='left';}else{const n=new Date();g.fillStyle='#fff';g.font='500 12px Anuphan, sans-serif';g.fillText('● REC',265,17);}
if(c.ok&&LRN.sit==='intruder'&&c.id==='CAM-S1'){g.strokeStyle='#ff2a2a';g.lineWidth=3;g.strokeRect(120,40,70,120);g.fillStyle='#ff2a2a';g.font='700 14px Anuphan, sans-serif';g.fillText('ตรวจพบบุคคล',118,36);}}}
if(LRN.sit==='nvrfull'){const e=L$('lDisk');if(e)e.textContent='ดิสก์ NVR 95%';}};
drawChain([]);camRows();setTimeout(()=>{showStn(0);selCam(LRN.cams.findIndex(c=>c.id==='CAM-B1'),false);},400);
