/* The friends on a video call. People: Microsoft Rocketbox (MIT). Engine: three.js (MIT). Loaded only when a call with faces opens. */
import * as T from 'three';import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
const load=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),tex=new T.TextureLoader();const got={};
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),noise=(t,s)=>Math.sin(t*.61+s*7.1)*.5+Math.sin(t*1.13+s*3.3)*.3+Math.sin(t*2.07+s*1.7)*.2;
/* how each of them sits in the picture, and how lively they are */
const LOOK={ines:{y:1.545,z:.74,x:0,live:1.15,smile:.36},younes:{y:1.63,z:.76,x:0,live:1.3,smile:.3},mariem:{y:1.55,z:.72,x:0,live:.8,smile:.36}};
class Person{
 constructor(k,g){this.k=k;this.L=LOOK[k];this.root=g;this.m=[];this.b={};this.v={};this.s=Math.random()*50;const hair=[];
  g.traverse(o=>{if(o.isBone||/^Bip01/.test(o.name))this.b[o.name.replace(/^Bip01_?/,'').replace(/[ _]/g,'')]=o;if(o.isMesh){o.frustumCulled=false;this.m.push(o);const a=o.material;a.envMapIntensity=.5;if(a.normalMap)a.normalScale.set(.7,.7);if(a.alphaTest){a.alphaTest=.6;hair.push(o)}}});for(const o of hair){const f=o.clone();f.material=o.material.clone();Object.assign(f.material,{alphaTest:.03,transparent:true,depthWrite:false,alphaToCoverage:false});f.renderOrder=5;if(o.skeleton)f.bind(o.skeleton,o.bindMatrix);f.morphTargetInfluences=o.morphTargetInfluences;o.parent.add(f)}
  this.names=Object.keys(this.m[0].morphTargetDictionary);this.q={};for(const n in this.b)this.q[n]=this.b[n].quaternion.clone();this.cur={};this.next=rnd(1,3);this.bl=0;this.gx=this.gy=this.hx=this.hy=0;this.sx=this.sy=0;this.sac=0;this.talk=0;this.lean=0;this.mood={};this.wave=0;this.e=0;this.nod=0;this.rest()}
 bone(n,x=0,y=0,z=0){const b=this.b[n];if(!b)return;b.quaternion.copy(this.q[n]);b.quaternion.multiply(Q.setFromEuler(E.set(x,y,z)))}
 world(n,ax,a){const b=this.b[n];if(!b||!a)return;b.parent.getWorldQuaternion(PQ);Q.setFromAxisAngle(ax,a);b.quaternion.premultiply(PQ.clone().invert().multiply(Q).multiply(PQ))}
 /* arms down from the pose they were modelled in */
 rest(){for(const n in this.q)this.b[n].quaternion.copy(this.q[n]);this.root.updateMatrixWorld(true);this.world('LUpperArm',ZA,-.98);this.world('RUpperArm',ZA,.98);this.root.updateMatrixWorld(true);this.world('LForearm',XA,-.35);this.world('RForearm',XA,-.35);for(const n in this.q)this.q[n].copy(this.b[n].quaternion)}
 set(n,x){this.cur[n]=x}
 tick(t,dt,st){const L=this.L,on=st.speaker===this.k,k=1-Math.exp(-dt*10),slow=1-Math.exp(-dt*3.2);
  this.talk+=((on?1:0)-this.talk)*k;const next=st.next===this.k&&!on;this.lean+=((next?1:on?.45:0)-this.lean)*slow;
  /* eyes: at him when talking to him or when he talks, otherwise at whoever is talking, with small jumps */
  let tx=0,ty=0;if(!on&&st.at[st.speaker]&&st.at[this.k]){const a=st.at[this.k],b=st.at[st.speaker];tx=clamp(b[0]-a[0],-1,1)*.95;ty=clamp(a[1]-b[1],-1,1)*.6}
  this.sac-=dt;if(this.sac<0){this.sac=rnd(.5,on?2.4:3.4);const away=Math.random()<(on?.3:.16);this.sx=away?rnd(-.5,.5):rnd(-.07,.07);this.sy=away?rnd(-.28,.3):rnd(-.05,.05)}
  this.gx+=(tx+this.sx-this.gx)*(1-Math.exp(-dt*16));this.gy+=(ty+this.sy-this.gy)*(1-Math.exp(-dt*16));this.hx+=(tx*.55+this.sx*.25-this.hx)*slow;this.hy+=(ty*.5+this.sy*.3-this.hy)*slow;
  const ex=clamp(this.gx-this.hx*.8,-1,1),ey=clamp(this.gy-this.hy,-1,1);
  this.next-=dt;if(this.next<0){this.bl=1;this.next=Math.random()<.18?.22:rnd(1.8,5.2)}this.bl=Math.max(0,this.bl-dt*6.5);const bl=this.bl>0?Math.sin(Math.min(1,this.bl)*Math.PI):0;
  /* sound to mouth */
  const a=on?st.sound:null,C={};for(const n of this.names)C[n]=0;if(a){const v=a.v;C.jaw=v*.42;C.aa=v*a.open*.75;C.O=v*a.round*.7;C.U=v*a.round*.35;C.E=v*a.wide*.6;C.I=v*a.wide*.45;C.SS=a.hiss*.75;C.CH=a.hiss*.25;C.PP=a.shut*.8;C.NN=v*.12;this.e+=(v-this.e)*k;if(v>this.e*1.35&&v>.35&&this.nod<.1)this.nod=1}else this.e*=.9;this.nod=Math.max(0,this.nod-dt*2.6);
  const M=this.mood,mt=clamp((M.until||0)-t),laugh=M.k==='laugh'?mt:0,wow=M.k==='surprised'?mt:0,cross=M.k==='annoyed'?mt:0,warm=M.k==='warm'?mt:0;
  const sm=clamp(L.smile+(st.speaker&&!on?.08:0)+laugh*.65+warm*.35+(next?.12:0)-cross*.2+noise(t*.3,this.s)*.06);C.smL=C.smR=sm;C.ck=laugh*.5+warm*.15;C.sqL=C.sqR=.16+laugh*.45+sm*.2;if(laugh&&!on){C.jaw=.18+.12*Math.sin(t*17);C.aa=.15}
  C.brU=clamp(this.nod*.35*this.talk+wow*.8+(next?.35:0)+Math.max(0,noise(t*.5,this.s+4))*.12);C.brL=C.brR=wow*.4+(next?.2:0);C.brD=cross*.6;C.frL=C.frR=cross*.35;C.wide=wow*.5+(next?.15:0);if(next&&!on)C.jaw=.05+.03*Math.sin(t*3);
  C.blL=C.blR=clamp(Math.max(bl,.1+Math.max(0,-ey)*.2));C.eL=Math.max(0,-ex)*.8;C.eR=Math.max(0,ex)*.8;C.eU=Math.max(0,ey)*.7;C.eD=Math.max(0,-ey)*.7;
  const fast=1-Math.exp(-dt*26),mid=1-Math.exp(-dt*9);for(let i=0;i<this.names.length;i++){const n=this.names[i],quick=/^(PP|FF|TH|DD|KK|CH|SS|NN|RR|aa|E|I|O|U|jaw|bl.|e[LRUD])$/.test(n);this.v[n]=(this.v[n]||0)+((C[n]||0)-(this.v[n]||0))*(quick?fast:mid);for(const m of this.m)if(m.morphTargetInfluences)m.morphTargetInfluences[i]=this.v[n]}
  /* body: breath, sway, nods, leaning in before speaking, a wave hello */
  for(const n of['Spine1','Spine2','Neck','Head','LClavicle','RClavicle','RUpperArm','RForearm','RHand'])if(this.b[n])this.b[n].quaternion.copy(this.q[n]);
  const l=L.live,br=Math.sin(t*1.45+this.s),n1=noise(t*.55,this.s)*l,n2=noise(t*.47,this.s+9)*l,n3=noise(t*.39,this.s+17)*l;this.root.updateMatrixWorld(true);
  this.world('Spine1',XA,this.lean*.075+n2*.012);this.world('Spine2',XA,br*.009);this.world('Spine2',ZA,n1*.018);this.world('LClavicle',ZA,br*.012);this.world('RClavicle',ZA,-br*.012);this.b.Spine1?.updateMatrixWorld(true);
  this.world('Neck',YA,this.hx*.3+n1*.03);this.b.Neck?.updateMatrixWorld(true);this.world('Head',YA,this.hx*.42+n1*.045);this.world('Head',XA,-this.hy*.3+n2*.03+Math.sin(this.nod*Math.PI)*.075+laugh*.05*Math.sin(t*15)-laugh*.08);this.world('Head',ZA,n3*.045+(next?.05:0)*(this.s%2>1?1:-1));
  if(this.wave>0){this.wave-=dt;const w=clamp(Math.min(this.wave*2.2,(2.6-this.wave)*2.6));const s=w*w*(3-2*w);this.root.updateMatrixWorld(true);this.world('RUpperArm',XA,-s*.75);this.b.RUpperArm.updateMatrixWorld(true);this.world('RUpperArm',ZA,-s*.55);this.b.RUpperArm.updateMatrixWorld(true);this.world('RForearm',XA,-s*1.75);this.b.RForearm.updateMatrixWorld(true);this.world('RForearm',ZA,s*(.12+.22*Math.sin(t*11)))}}
}
const Q=new T.Quaternion(),PQ=new T.Quaternion(),E=new T.Euler(),XA=new T.Vector3(1,0,0),YA=new T.Vector3(0,1,0),ZA=new T.Vector3(0,0,1);
const person=k=>got[k]||=load.loadAsync('people/'+k+'.glb?v=1').then(g=>new Person(k,g.scene)).catch(e=>{delete got[k];throw e});
/* the room behind them: a real photograph, out of focus */
const wall=f=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=256;c.height=320;const x=c.getContext('2d'),s=Math.max(256/i.width,320/i.height)*1.06;x.filter='blur(3px) saturate(1.08)';x.drawImage(i,(256-i.width*s)*(f.x??.5),(320-i.height*s)*(f.y??.5),i.width*s,i.height*s);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;ok(t)};i.onerror=no;i.src='photo/s/'+f.p+'.jpg'});
export class Room{
 /* tiles: {who:canvas}; place: {who:{p,x,y,night}} */
 constructor(tiles,place,sound,solo){this.solo=solo;this.tiles=tiles;this.place=place;this.sound=sound;this.st={speaker:null,next:null,at:{},sound:null};this.P={};this.W={};
  this.c=document.createElement('canvas');this.r=new T.WebGLRenderer({canvas:this.c,antialias:true,alpha:false,powerPreference:'low-power',preserveDrawingBuffer:false});this.r.outputColorSpace=T.SRGBColorSpace;this.r.toneMapping=T.ACESFilmicToneMapping;this.r.toneMappingExposure=1.08;this.r.setPixelRatio(1);
  this.sc=new T.Scene();this.cam=new T.PerspectiveCamera(26,1,.05,20);this.hemi=new T.HemisphereLight(0xeaf2ff,0x9a7f68,1.55);this.key=new T.DirectionalLight(0xfff0dc,2.3);this.key.position.set(-1.1,2.3,2.2);this.rim=new T.DirectionalLight(0xbfdcff,1.7);this.rim.position.set(1.6,2.2,-1.6);this.fill=new T.DirectionalLight(0xffffff,.55);this.fill.position.set(1.4,1.2,2);this.sc.add(this.hemi,this.key,this.rim,this.fill,this.key.target);this.key.target.position.set(0,1.5,0);
  this.bg=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({toneMapped:false,depthWrite:false}));this.bg.renderOrder=-1;this.sc.add(this.bg)}
 async open(){await Promise.all(Object.keys(this.tiles).map(async k=>{const[p,w]=await Promise.all([person(k),wall(this.place[k]).catch(()=>null)]);p.mood={};p.wave=0;this.P[k]=p;this.W[k]=w}));if(this.off)return;this.t0=performance.now();this.last=this.t0;this.loop=n=>{if(this.off)return;this.raf=requestAnimationFrame(this.loop);if(document.hidden)return;const gap=n-this.last;if(gap<(this.slow?48:30))return;this.frame(n/1000,Math.min(.1,gap/1000));this.last=n};this.raf=requestAnimationFrame(this.loop)}
 frame(t,dt){const st=this.st;if(!(this.fr=((this.fr||0)+1)%30)||!this.placed){this.placed=1;for(const k in this.tiles){const b=this.tiles[k].getBoundingClientRect();st.at[k]=[(b.x+b.width/2)/(b.width||1),(b.y+b.height/2)/(b.height||1)]}}st.sound=st.speaker&&st.speaker!=='him'?this.sound?.():null;const a=performance.now();for(const k in this.tiles){const c=this.tiles[k],q=Math.min(devicePixelRatio||1,this.solo?1.5:2),w=Math.round(c.clientWidth*q),h=Math.round(c.clientHeight*q);const p=this.P[k];p.tick(t,dt,st);if(w<8||h<8)continue;if(c.width!==w||c.height!==h){c.width=w;c.height=h}
   if(this.c.width<w||this.c.height<h)this.r.setSize(Math.max(this.c.width,w),Math.max(this.c.height,h),false);const H=this.c.height;this.r.setViewport(0,0,w,h);this.r.setScissor(0,0,w,h);this.r.setScissorTest(true);
   const L=p.L,asp=w/h,f=asp<.62?1.12:asp>1.25?.98:1;this.z??={};const near=st.speaker===k?.94:1;this.z[k]=(this.z[k]||1.12)+(near-(this.z[k]||1.12))*(1-Math.exp(-dt*3));const z=(L.z/.46*.45*f)*this.z[k]*(asp<.5?1.18:1);this.cam.aspect=asp;const dy=this.solo?(asp<.8?-.095:-.1):0,zz=this.solo?(asp<.8?2.15:1.75)*this.z[k]:z+.35;this.cam.position.set(L.x+Math.sin(t*.23+p.s)*.006,L.y+.02+dy+Math.sin(t*.31+p.s)*.004,zz);this.cam.lookAt(L.x,L.y-.03+dy,0);this.cam.updateProjectionMatrix();
   const nt=this.place[k].night;this.key.intensity=nt?1.7:2.3;this.key.color.set(nt?0xffc98f:0xfff0dc);this.hemi.intensity=nt?.95:1.55;this.rim.color.set(nt?0x7fa8ff:0xbfdcff);
   const D=2.4,bh=2*Math.tan(this.cam.fov*Math.PI/360)*(D+this.cam.position.z)*1.3,ia=256/320;this.bg.scale.set(Math.max(bh*ia,bh*asp),Math.max(bh,bh*asp/ia),1);this.bg.position.set(Math.sin(t*.23+p.s)*.02,L.y-.16+dy,-D);this.bg.material.map=this.W[k];this.bg.material.color.set(this.W[k]?(nt?0xb8b8c8:0xf2f2f2):0x24405f);if(this.has!==!!this.W[k]){this.has=!!this.W[k];this.bg.material.needsUpdate=true}
   this.sc.add(p.root);this.r.render(this.sc,this.cam);this.sc.remove(p.root);c.getContext('2d').drawImage(this.c,0,H-h,w,h,0,0,w,h)}
  const cost=performance.now()-a;this.avg=(this.avg||cost)*.95+cost*.05;this.slow=this.avg>22}
 hello(){let i=0;for(const k in this.P)setTimeout(()=>{if(this.P[k])this.P[k].wave=2.6},250+420*i++)}
 feel(k,m){const p=this.P[k];if(p&&m)p.mood={k:m,until:performance.now()/1000+3.2}}
 close(){this.off=true;cancelAnimationFrame(this.raf);for(const k in this.W)this.W[k]?.dispose();this.r.dispose();this.r.forceContextLoss?.()}
}
export const ready=k=>person(k);
