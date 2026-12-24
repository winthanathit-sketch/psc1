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
