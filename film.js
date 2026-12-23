/* Real footage of the three friends. The film loops while they listen or laugh; when one of them speaks,
   it plays a whole, uncut stretch of them talking, face and all, chosen so that it opens and pauses where the voice does.
   The people are generated and do not exist. Measurements come from face/v/film.json. */
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),FPS=24,A=1344/768,Q=10,HOR=7,JW=25;
const VS='attribute vec2 p;uniform vec4 c;uniform vec3 mx,my;uniform vec4 r;varying vec2 u,w;void main(){vec2 k=r.xy+p*r.zw;vec2 s=vec2(dot(mx,vec3(k,1.)),dot(my,vec3(k,1.)));u=p;w=s;vec2 g=(s-c.xy)*c.zw;gl_Position=vec4(g.x,-g.y,0.,1.);}';
const F1='precision highp float;varying vec2 u;uniform sampler2D I;uniform float al;void main(){gl_FragColor=vec4(texture2D(I,u).rgb,al);}';
const sh=(g,v,f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));g.attachShader(p,x)}g.linkProgram(p);p.u={};for(let i=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i--;){const n=g.getActiveUniform(p,i).name;p.u[n]=g.getUniformLocation(p,n)}return p};
let DATA=null;const data=()=>DATA||=fetch('face/v/film.json?v=2').then(r=>{if(!r.ok)throw 0;return r.json()}).catch(e=>{DATA=null;throw e});
const late=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Error('slow')),ms))]);

/* the film is fetched whole and kept on the phone, so moving around in it is instant and it only downloads once */
const VER='bt-film-1',kept={};export const keep=k=>kept[k]||=(async()=>{const u=`face/v/${k}.mp4?v=1`;let c=null,r;try{c=await caches.open(VER);r=await c.match(u)}catch{}if(!r){r=await fetch(u);if(!r.ok)throw Error('film');if(c)try{await c.put(u,r.clone())}catch{}}return URL.createObjectURL(new Blob([await r.arrayBuffer()],{type:'video/mp4'}))})().catch(e=>{delete kept[k];throw e});
export const ahead=()=>{if(navigator.connection?.saveData)return;(async()=>{data().catch(()=>{});for(const k of['ines','younes','mariem'])await keep(k)})().catch(()=>{})};
/* one person's film and everything known about it */
class Reel{
 constructor(k,d){Object.assign(this,d);this.k=k;
  this.mode='calm';this.frame=this.seg.calm[0];this.fade=1;this.held=null;this.want=null;this.rate=1;this.talked=0}
 /* choose the stretch of talking that rises and falls most like the voice about to be heard, starting where the head already is.
    Nothing is cut or pasted: mouth, cheeks, eyes and head all come from the same moment. */
 pick(env){const s=this.seg.talk,a=s[0],b=s[0]+(s[1]-s[0]>>1),L=env.length,h=this.head[this.src[this.frame]];let mx=0,vx=0;for(const x of env)mx+=x/L;for(const x of env)vx+=(x-mx)**2;const sx=Math.sqrt(vx)+1e-4;let best=null;
  for(const r of[.82,.9,.98])for(let i=a;i+L*r<b-1;i++){let m=0,q=0,c=0;for(let t=0;t<L;t++){const y=this.open[this.src[Math.round(i+t*r)]];m+=y;q+=y*y;c+=y*(env[t]-mx)}m/=L;const sy=Math.sqrt(Math.max(0,q-L*m*m))+.05;const g=this.head[this.src[i]];let d=0;for(let z=0;z<6;z++)d+=(g[z]-h[z])**2;
   const v=c/(sx*sy)-Math.sqrt(d)*3.5-(this.open[this.src[i]]>.05?.12:0)-(this.past?.some(p=>Math.abs(p-i)<14)?.18:0);if(!best||v>best.v)best={v,i,r}}
  if(!best)return;this.past=[best.i,...(this.past||[])].slice(0,3);this.rate=best.r;this.mode='talk';this.jump(best.i)}
 /* go to another part of the film, entering where the head is held most like now */
 go(m){const s=this.seg[m];if(!s||this.busy)return;const h=this.head[this.src[this.frame]];let best=s[0],bd=1e9;if(m==='talk'||m==='calm')for(let i=s[0];i<s[1]-12;i++){const q=this.head[this.src[i]];let d=0;for(let z=0;z<6;z++)d+=(q[z]-h[z])**2;d+=Math.random()*1e-5;if(d<bd){bd=d;best=i}}
  this.mode=m;this.jump(best)}
 jump(f){this.busy=true;this.swap=true;const v=this.v;clearTimeout(this.bz);this.bz=setTimeout(()=>this.busy=false,900);this.to=f;v.currentTime=(f+.5)/FPS;if(v.paused)v.play().catch(()=>{})}
 arrive(f){/* called for each new film picture */const s=this.seg[this.mode];if(this.busy){if(f<this.to-1||f>this.to+20)return false;this.busy=false;clearTimeout(this.bz)}
  if(f<s[0]||f>s[1])return false;return true}
}

export class Film{
 constructor(tiles,place,sound,solo){Object.assign(this,{tiles,place,sound,solo});this.st={speaker:null,next:null};this.P={};this.c=document.createElement('canvas');const g=this.g=this.c.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power',preserveDrawingBuffer:false});if(!g)throw Error('no gl');this.a=sh(g,VS,F1);this.q=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.q);g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),g.STATIC_DRAW);g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);
  this.c.addEventListener('webglcontextlost',e=>{e.preventDefault();this.off=true;this.lost?.()});
  for(const k in tiles){const v=document.createElement('video');v.muted=v.defaultMuted=v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.preload='auto';v.disableRemotePlayback=true;v.style.cssText='position:absolute;width:2px;height:2px;opacity:.01;pointer-events:none;left:0;top:0;z-index:-1';tiles[k].parentNode.append(v);this.P[k]={v,ok:keep(k).then(u=>{if(this.off)return 0;v.src=u;return v.play().then(()=>1,()=>0)})};this.P[k].ok.catch(()=>{})}}
 tex(im){const g=this.g,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);if(im)g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,im);for(const[a,b]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);return t}
 async open(){const d=await late(data(),12000);await late(Promise.all(Object.keys(this.tiles).map(async k=>{const{v,ok}=this.P[k];if(!await ok&&!await v.play().then(()=>1,()=>0))throw Error('no play');if(this.off)return;if(v.readyState<2)await new Promise((r,no)=>{v.addEventListener('loadeddata',r,{once:true});v.addEventListener('error',no,{once:true})});
   const r=new Reel(k,d[k]);r.v=v;if(this.off)return;
   r.t=[this.tex(),this.tex()];r.on=0;this.P[k]=r;v.loop=true;r.jump(r.seg.calm[0]+Math.floor(Math.random()*(r.seg.calm[1]-r.seg.calm[0]-14)));r.swap=false;r.habit=8+Math.random()*14;
   const got=(n,m)=>{if(this.off)return;r.cb=v.requestVideoFrameCallback(got);this.take(r,m.mediaTime)};if(v.requestVideoFrameCallback)r.cb=v.requestVideoFrameCallback(got);else r.poll=true})),25000);if(this.off)return;
  /* wait for a first picture of each */
  await late(new Promise(ok=>{const z=setInterval(()=>{for(const k in this.P)if(this.P[k].poll)this.take(this.P[k],this.P[k].v.currentTime);if(this.off||Object.values(this.P).every(r=>r.seen)){clearInterval(z);ok()}},30)}),9000);if(this.off)return;
  this.last=performance.now();const loop=n=>{if(this.off)return;this.raf=requestAnimationFrame(loop);if(document.hidden)return;const gap=n-this.last;if(gap<(this.slow?40:14))return;this.frame(n/1000,Math.min(.1,gap/1000));this.last=n};this.raf=requestAnimationFrame(loop);
  this.vis=()=>{if(!document.hidden)for(const k in this.P)this.P[k].v?.play?.().catch(()=>{})};document.addEventListener('visibilitychange',this.vis)}
 /* a new film picture: keep it with its number, so the mouth is laid exactly on it */
 take(r,mt){const f=Math.floor(mt*FPS+.25);if(f===r.lf&&r.seen)return;if(!r.arrive(f))return;const g=this.g;if(r.swap){r.swap=false;r.on^=1;r.held=r.frame;r.fade=0}r.lf=r.frame=f;g.bindTexture(g.TEXTURE_2D,r.t[r.on]);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,r.v);r.seen=true}
 /* how loud the voice will be over the next moments, one value per film picture */
 env(n){const o=[];for(let i=0;i<n;i++){let v=0;for(const d of[-.03,0,.03]){const e=this.sound(i/FPS+d);v+=e?cl((e.top+6)/6):0}o.push(v/3)}return o}
 frame(t,dt){const g=this.g,st=this.st,t0=performance.now();for(const k in this.tiles){const r=this.P[k],c=this.tiles[k];if(!r.seen)continue;if(r.poll)this.take(r,r.v.currentTime);
   /* talking follows the voice phrase by phrase: a real pause closes the mouth, a quick breath doesn't cause a cut */
   let talk=false;if(st.speaker===k){let on=false;for(let d=0;d<=(r.mode==='talk'?.55:.28);d+=.06){const e=this.sound(d);if(e&&e.top>-4.5){on=true;break}}talk=on}
   if(talk){r.talked+=dt;if(r.mode!=='talk'&&!r.busy){const e=this.env(48);let n=48;while(n>14&&e[n-1]<.08)n--;r.talked=0;r.pick(e.slice(0,n))}}
   else{if(r.mode==='talk'&&!r.busy&&(r.talked>.7||st.speaker!==k)){r.go(st.speaker!==k&&r.want&&r.seg[r.want]&&t<r.wt?r.want:'calm');if(st.speaker!==k)r.want=null}else if(st.speaker!==k&&r.want&&!r.busy&&r.mode==='calm'){if(t<r.wt)r.go(r.want);r.want=null}
    r.habit-=dt;if(r.habit<0){r.habit=16+Math.random()*22;if(r.mode==='calm'&&k==='ines'&&!r.want&&st.speaker!==k)r.go('doubt')}}
   /* loops meet themselves; a laugh or a frown runs once and goes back to listening */
   if(!r.busy){const s=r.seg[r.mode],half=s[0]+(s[1]-s[0]>>1);if(r.mode==='talk'?r.frame>=half-1:r.frame>=s[1]-1){if(r.mode==='talk')r.pick(this.env(40));else if(r.mode==='calm')r.jump(s[0]);else r.go('calm')}else if(r.v.paused)r.v.play().catch(()=>{})}
   const rate=r.mode==='calm'?.85:r.mode==='talk'?r.rate:1;if(r.v.playbackRate!==rate)r.v.playbackRate=rate;
   r.fade=Math.min(1,r.fade+dt/.16);
   this.draw(r,c)}
  const x=performance.now()-t0;this.avg=(this.avg||x)*.95+x*.05;this.slow=this.avg>14}
 draw(r,c){const g=this.g,q=Math.min(devicePixelRatio||1,2),w=Math.round(c.clientWidth*q),h=Math.round(c.clientHeight*q);if(w<8||h<8)return;if(c.width!==w||c.height!==h){c.width=w;c.height=h}if(this.c.width<w||this.c.height<h){this.c.width=Math.max(this.c.width,w);this.c.height=Math.max(this.c.height,h)}
  const as=h/w;let W=Math.min(.99,A*.99/as);W=cl(this.solo?r.S*3.9:r.S*Math.max(3.1,4.4/as),.3,W);const H=W*as,cx=cl(r.mid[0],W/2+.004,1-W/2-.004),cy=cl(r.mid[1]+(this.solo?H*.1:-r.S*.1),H/2+.004,A-H/2-.004);
  this.cam=[cx,cy,2/W,2/H];g.viewport(0,0,w,h);if(r.fade<1&&r.held!=null)this.one(r,r.t[r.on^1],r.held,1);this.one(r,r.t[r.on],r.frame,r.held==null?1:r.fade);c.getContext('2d').drawImage(this.c,0,this.c.height-h,w,h,0,0,w,h)}
 one(r,tx,f,al){const g=this.g;let p=this.a;g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,this.q);const l=g.getAttribLocation(p,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,tx);g.uniform1i(p.u.I,0);g.uniform4f(p.u.c,...this.cam);g.uniform3f(p.u.mx,1,0,0);g.uniform3f(p.u.my,0,1,0);g.uniform4f(p.u.r,0,0,1,A);g.uniform1f(p.u.al,al);g.drawArrays(g.TRIANGLE_STRIP,0,4);}
 hello(){}
 feel(k,m){const r=this.P[k];if(!r?.seg)return;const w=m==='laugh'?'laugh':/eyeroll|doubt|annoyed|think/.test(m)?'doubt':null;if(w&&r.seg[w]){r.want=w;r.wt=performance.now()/1000+5}}
 close(){this.off=true;cancelAnimationFrame(this.raf);document.removeEventListener('visibilitychange',this.vis);for(const k in this.P){const v=this.P[k].v;clearTimeout(this.P[k].bz);if(v){v.pause();v.removeAttribute('src');v.load();v.remove()}}this.g.getExtension('WEBGL_lose_context')?.loseContext()}
}
