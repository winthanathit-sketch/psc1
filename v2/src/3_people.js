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
