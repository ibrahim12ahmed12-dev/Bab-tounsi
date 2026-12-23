/* Real footage of the three friends. The film loops while they listen or laugh; when one of them speaks, the mouth in
   each picture is replaced by the filmed mouth, of that same person, that fits the sound about to be heard.
   The people are generated and do not exist. Measurements come from face/v/film.json. */
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),FPS=24,A=1344/768,Q=10,HOR=7,JW=25;
const VS='attribute vec2 p;uniform vec4 c;uniform vec3 mx,my;uniform vec4 r;varying vec2 u,w;void main(){vec2 k=r.xy+p*r.zw;vec2 s=vec2(dot(mx,vec3(k,1.)),dot(my,vec3(k,1.)));u=p;w=s;vec2 g=(s-c.xy)*c.zw;gl_Position=vec4(g.x,-g.y,0.,1.);}';
const F1='precision highp float;varying vec2 u;uniform sampler2D I;uniform float al;void main(){gl_FragColor=vec4(texture2D(I,u).rgb,al);}';
const F2='precision highp float;varying vec2 u;uniform sampler2D I,J,M;uniform vec2 a,b;uniform float ja,jb,x,al;uniform vec3 da,db;vec3 s(vec2 o,float j){vec2 q=(o+clamp(u,.006,.994))*.1;return j<.5?texture2D(I,q).rgb:texture2D(J,q).rgb;}void main(){vec3 c=mix(s(b,jb)+db,s(a,ja)+da,x);gl_FragColor=vec4(c,texture2D(M,u).r*al);}';
const sh=(g,v,f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));g.attachShader(p,x)}g.linkProgram(p);p.u={};for(let i=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i--;){const n=g.getActiveUniform(p,i).name;p.u[n]=g.getUniformLocation(p,n)}return p};
let DATA=null;const data=()=>DATA||=fetch('face/v/film.json?v=1').then(r=>{if(!r.ok)throw 0;return r.json()}).catch(e=>{DATA=null;throw e});
const pic=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
const late=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Error('slow')),ms))]);

/* the film is fetched whole and kept on the phone, so moving around in it is instant and it only downloads once */
const VER='bt-film-1',kept={};export const keep=k=>kept[k]||=(async()=>{const u=`face/v/${k}.mp4?v=1`;let c=null,r;try{c=await caches.open(VER);r=await c.match(u)}catch{}if(!r){r=await fetch(u);if(!r.ok)throw Error('film');if(c)try{await c.put(u,r.clone())}catch{}}return URL.createObjectURL(new Blob([await r.arrayBuffer()],{type:'video/mp4'}))})().catch(e=>{delete kept[k];throw e});
export const ahead=()=>{if(navigator.connection?.saveData)return;(async()=>{data().catch(()=>{});for(const k of['ines','younes','mariem']){await keep(k);for(const x of['0.jpg','1.jpg','m.png'])pic(`face/v/${k}${x}?v=1`).catch(()=>{})}})().catch(()=>{})};
/* one person's film and everything known about it */
class Reel{
 constructor(k,d){Object.assign(this,d);this.k=k;const n=this.cells.length;this.n=n;this.isRest=new Uint8Array(n);for(const i of this.rest)this.isRest[i]=1;
  const T=this.T=new Float32Array(n*n);for(let i=0;i<n;i++)for(let j=0;j<n;j++){let q=0;for(let z=0;z<6;z++)q+=(this.e[i][z]-this.e[j][z])**2;T[i*n+j]=i===j?.47:this.cells[j]===this.cells[i]+1?0:Math.min(q*5,5)+.35}
  const m=new Array(6).fill(0);for(const i of this.rest)for(let z=0;z<6;z++)m[z]+=this.e[i][z]/this.rest.length;this.dr=this.e.map((e,i)=>e.reduce((a,x,z)=>a+(x-m[z])**2,0)*25+(this.o[i]>.03?6:0));
  this.mode='calm';this.cell=this.old=this.rest[0]??0;this.x=1;this.al=0;this.frame=this.seg.calm[0];this.fade=1;this.held=null;this.tick=0;this.want=null;this.sp=false}
 /* the best way through the filmed mouths for the next quarter of a second; only its first step is taken */
 pick(z){const n=this.n,T=this.T,src=this.src[this.frame],ps=this.jaw[src];/* the jawline of the filmed mouth has to sit on the jawline it is laid over */this.pc??=new Float32Array(n);for(let j=0;j<n;j++){const q=this.jaw[this.cells[j]];let d=0;for(let i=0;i<24;i++)d+=(q[i]-ps[i])**2;this.pc[j]=d*JW}
  const L=z.length,V=[],B=[];for(let t=0;t<L;t++){const v=new Float32Array(n),b=new Int16Array(n),g=z[t];for(let j=0;j<n;j++){let c;if(g){c=(this.zo[j]-g[0])**2+.7*(this.zw[j]-g[1])**2+(this.isRest[j]?1.5:0)}else c=this.dr[j];c+=this.pc[j];if(!t)v[j]=c+T[this.cell*n+j];else{let m=1e9,a=0;const p=V[t-1];for(let i=0;i<n;i++){const y=p[i]+T[i*n+j];if(y<m){m=y;a=i}}v[j]=c+m;b[j]=a}}V.push(v);B.push(b)}
  let j=0;const e=V[L-1];for(let i=1;i<n;i++)if(e[i]<e[j])j=i;for(let t=L-1;t>0;t--)j=B[t][j];if(j!==this.cell){this.old=this.cell;this.cell=j;this.x=1}}
 /* go to another part of the film, entering where the head is held most like now */
 go(m){const s=this.seg[m];if(!s||this.busy)return;const h=this.head[this.src[this.frame]];let best=s[0],bd=1e9;if(m==='talk'||m==='calm')for(let i=s[0];i<s[1]-12;i++){const q=this.head[this.src[i]];let d=0;for(let z=0;z<6;z++)d+=(q[z]-h[z])**2;d+=Math.random()*1e-5;if(d<bd){bd=d;best=i}}
  this.mode=m;this.jump(best)}
 jump(f){this.busy=true;this.swap=true;const v=this.v;clearTimeout(this.bz);this.bz=setTimeout(()=>this.busy=false,900);this.to=f;v.currentTime=(f+.5)/FPS;if(v.paused)v.play().catch(()=>{})}
 arrive(f){/* called for each new film picture */const s=this.seg[this.mode];if(this.busy){if(f<this.to-1||f>this.to+20)return false;this.busy=false;clearTimeout(this.bz)}
  if(f<s[0]||f>s[1])return false;return true}
}

export class Film{
 constructor(tiles,place,sound,solo){Object.assign(this,{tiles,place,sound,solo});this.st={speaker:null,next:null};this.P={};this.c=document.createElement('canvas');const g=this.g=this.c.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power',preserveDrawingBuffer:false});if(!g)throw Error('no gl');this.a=sh(g,VS,F1);this.b=sh(g,VS,F2);this.q=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.q);g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),g.STATIC_DRAW);g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);
  this.c.addEventListener('webglcontextlost',e=>{e.preventDefault();this.off=true;this.lost?.()});
  for(const k in tiles){const v=document.createElement('video');v.muted=v.defaultMuted=v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.preload='auto';v.disableRemotePlayback=true;v.style.cssText='position:absolute;width:2px;height:2px;opacity:.01;pointer-events:none;left:0;top:0;z-index:-1';tiles[k].parentNode.append(v);this.P[k]={v,ok:keep(k).then(u=>{if(this.off)return 0;v.src=u;return v.play().then(()=>1,()=>0)})};this.P[k].ok.catch(()=>{})}}
 tex(im){const g=this.g,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);if(im)g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,im);for(const[a,b]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);return t}
 async open(){const d=await late(data(),12000);this.model=d.model;await late(Promise.all(Object.keys(this.tiles).map(async k=>{const{v,ok}=this.P[k],[a,b,m]=await Promise.all([pic(`face/v/${k}0.jpg?v=1`),pic(`face/v/${k}1.jpg?v=1`),pic(`face/v/${k}m.png?v=1`)]);if(!await ok&&!await v.play().then(()=>1,()=>0))throw Error('no play');if(this.off)return;if(v.readyState<2)await new Promise((r,no)=>{v.addEventListener('loadeddata',r,{once:true});v.addEventListener('error',no,{once:true})});
   const r=new Reel(k,d[k]);r.v=v;if(this.off)return;const small=x=>{if(this.solo)return x;const c=document.createElement('canvas');c.width=c.height=1280;const y=c.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(x,0,0,1280,1280);return c};
   r.I=this.tex(small(a));r.J=this.tex(small(b));r.M=this.tex(m);r.t=[this.tex(),this.tex()];r.on=0;this.P[k]=r;v.loop=true;r.jump(r.seg.calm[0]+Math.floor(Math.random()*(r.seg.calm[1]-r.seg.calm[0]-14)));r.swap=false;r.habit=8+Math.random()*14;
   const got=(n,m)=>{if(this.off)return;r.cb=v.requestVideoFrameCallback(got);this.take(r,m.mediaTime)};if(v.requestVideoFrameCallback)r.cb=v.requestVideoFrameCallback(got);else r.poll=true})),25000);if(this.off)return;
  /* wait for a first picture of each */
  await late(new Promise(ok=>{const z=setInterval(()=>{for(const k in this.P)if(this.P[k].poll)this.take(this.P[k],this.P[k].v.currentTime);if(this.off||Object.values(this.P).every(r=>r.seen)){clearInterval(z);ok()}},30)}),9000);if(this.off)return;
  this.last=performance.now();const loop=n=>{if(this.off)return;this.raf=requestAnimationFrame(loop);if(document.hidden)return;const gap=n-this.last;if(gap<(this.slow?40:14))return;this.frame(n/1000,Math.min(.1,gap/1000));this.last=n};this.raf=requestAnimationFrame(loop);
  this.vis=()=>{if(!document.hidden)for(const k in this.P)this.P[k].v?.play?.().catch(()=>{})};document.addEventListener('visibilitychange',this.vis)}
 /* a new film picture: keep it with its number, so the mouth is laid exactly on it */
 take(r,mt){const f=Math.floor(mt*FPS+.25);if(f===r.lf&&r.seen)return;if(!r.arrive(f))return;const g=this.g;if(r.swap){r.swap=false;r.on^=1;r.held=r.frame;r.fade=0}r.lf=r.frame=f;g.bindTexture(g.TEXTURE_2D,r.t[r.on]);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,r.v);r.seen=true}
 /* what the mouth should be doing dt seconds from now */
 aim(dt){const M=this.model,f=this.sound;const e=f(dt);if(!e||e.top<-5.5)return null;const z=[-M.m[0],-M.m[1]];let i=0;for(const d of M.d){const x=f(dt+d);for(let b=0;b<14;b++,i++){const y=x?x.b[b]:-9;z[0]+=y*M.c[i][0];z[1]+=y*M.c[i][1]}}z[0]+=M.c[i][0];z[1]+=M.c[i][1];return z}
 frame(t,dt){const g=this.g,st=this.st,t0=performance.now();for(const k in this.tiles){const r=this.P[k],c=this.tiles[k];if(!r.seen)continue;if(r.poll)this.take(r,r.v.currentTime);
   const mine=st.speaker===k&&(!!this.sound(0)||!!this.sound(.3));r.quiet=mine?0:(r.quiet||0)+dt;const talk=st.speaker===k&&r.quiet<.7;
   if(talk){if(r.mode!=='talk')r.go('talk')}else{if(r.mode==='talk'&&!r.busy)r.go(r.want&&r.seg[r.want]&&t<r.wt?r.want:'calm'),r.want=null;else if(r.want&&!r.busy&&r.mode==='calm'){if(t<r.wt)r.go(r.want);r.want=null}
    r.habit-=dt;if(r.habit<0){r.habit=16+Math.random()*22;if(r.mode==='calm'&&k==='ines'&&!r.want)r.go('doubt')}}
   /* loops meet themselves; a laugh or a frown runs once and goes back to listening */
   if(!r.busy){const s=r.seg[r.mode];if(r.frame>=s[1]-1){if(r.mode==='talk'||r.mode==='calm')r.jump(s[0]);else r.go('calm')}else if(r.v.paused)r.v.play().catch(()=>{})}
   const rate=r.mode==='calm'?.85:1;if(r.v.playbackRate!==rate)r.v.playbackRate=rate;
   r.fade=Math.min(1,r.fade+dt/.2);r.al=cl(r.al+(r.mode==='talk'?dt/.1:-dt/.16));r.x=Math.min(1,r.x+dt/.05);
   if(r.mode==='talk'){r.tick+=dt;if(r.tick>=1/FPS){r.tick=r.tick>.1?0:r.tick-1/FPS;const z=[];for(let h=0;h<HOR;h++)z.push(st.speaker===k?this.aim(h/FPS):null);r.pick(z)}}
   this.draw(r,c)}
  const x=performance.now()-t0;this.avg=(this.avg||x)*.95+x*.05;this.slow=this.avg>14}
 draw(r,c){const g=this.g,q=Math.min(devicePixelRatio||1,2),w=Math.round(c.clientWidth*q),h=Math.round(c.clientHeight*q);if(w<8||h<8)return;if(c.width!==w||c.height!==h){c.width=w;c.height=h}if(this.c.width<w||this.c.height<h){this.c.width=Math.max(this.c.width,w);this.c.height=Math.max(this.c.height,h)}
  const as=h/w;let W=Math.min(.99,A*.99/as);W=cl(this.solo?r.S*3.9:r.S*Math.max(3.1,4.4/as),.3,W);const H=W*as,cx=cl(r.mid[0],W/2+.004,1-W/2-.004),cy=cl(r.mid[1]+(this.solo?H*.1:-r.S*.1),H/2+.004,A-H/2-.004);
  this.cam=[cx,cy,2/W,2/H];g.viewport(0,0,w,h);if(r.fade<1&&r.held!=null)this.one(r,r.t[r.on^1],r.held,1);this.one(r,r.t[r.on],r.frame,r.held==null?1:r.fade);c.getContext('2d').drawImage(this.c,0,this.c.height-h,w,h,0,0,w,h)}
 one(r,tx,f,al){const g=this.g;let p=this.a;g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,this.q);const l=g.getAttribLocation(p,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,tx);g.uniform1i(p.u.I,0);g.uniform4f(p.u.c,...this.cam);g.uniform3f(p.u.mx,1,0,0);g.uniform3f(p.u.my,0,1,0);g.uniform4f(p.u.r,0,0,1,A);g.uniform1f(p.u.al,al);g.drawArrays(g.TRIANGLE_STRIP,0,4);
  if(r.al<.01)return;const s=r.src[f],m=r.A[s],[U,Y0,Y1]=r.can,md=r.med[s],gain=j=>r.med[r.cells[j]].map((x,i)=>cl(md[i]-x,-14,14)/255);p=this.b;g.useProgram(p);const l2=g.getAttribLocation(p,'p');g.enableVertexAttribArray(l2);g.vertexAttribPointer(l2,2,g.FLOAT,false,0,0);
  g.uniform4f(p.u.c,...this.cam);g.uniform3f(p.u.mx,m[0],m[1],m[2]);g.uniform3f(p.u.my,m[3],m[4],m[5]);g.uniform4f(p.u.r,-U,Y0,2*U,Y1-Y0);[r.I,r.J,r.M].forEach((t,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t)});g.uniform1i(p.u.I,0);g.uniform1i(p.u.J,1);g.uniform1i(p.u.M,2);
  const a=r.cell,b=r.old,C=j=>[j%100%Q,Math.floor(j%100/Q)];g.uniform2f(p.u.a,...C(a));g.uniform2f(p.u.b,...C(b));g.uniform1f(p.u.ja,a>=100?1:0);g.uniform1f(p.u.jb,b>=100?1:0);g.uniform1f(p.u.x,r.x);g.uniform3f(p.u.da,...gain(a));g.uniform3f(p.u.db,...gain(b));g.uniform1f(p.u.al,al*r.al);g.drawArrays(g.TRIANGLE_STRIP,0,4)}
 hello(){}
 feel(k,m){const r=this.P[k];if(!r?.seg)return;const w=m==='laugh'?'laugh':/eyeroll|doubt|annoyed|think/.test(m)?'doubt':null;if(w&&r.seg[w]){r.want=w;r.wt=performance.now()/1000+5}}
 close(){this.off=true;cancelAnimationFrame(this.raf);document.removeEventListener('visibilitychange',this.vis);for(const k in this.P){const v=this.P[k].v;clearTimeout(this.P[k].bz);if(v){v.pause();v.removeAttribute('src');v.load();v.remove()}}this.g.getExtension('WEBGL_lose_context')?.loseContext()}
}
