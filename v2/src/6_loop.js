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
