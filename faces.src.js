/* A photograph that talks: 478 points on a face (found once, stored in faces.json) pull the picture itself, so lips, jaw, lids and head move with the voice.
   The faces are generated pictures of people who do not exist. */
import D from 'delaunator';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},rnd=(a,b)=>a+Math.random()*(b-a),nz=(t,s)=>Math.sin(t*.61+s*7.1)*.5+Math.sin(t*1.13+s*3.3)*.3+Math.sin(t*2.07+s*1.7)*.2;
const UL=[[185,40,39,37,0,267,269,270,409],[184,74,73,72,11,302,303,304,408],[183,42,41,38,12,268,271,272,407],[191,80,81,82,13,312,311,310,415]],LL=[[146,91,181,84,17,314,405,321,375],[77,90,180,85,16,315,404,320,307],[96,89,179,86,15,316,403,319,325],[95,88,178,87,14,317,402,318,324]];
const UP=[191,80,81,82,13,312,311,310,415],LO=[95,88,178,87,14,317,402,318,324],EYE=[[33,133,[246,161,160,159,158,157,173],[7,163,144,145,153,154,155]],[362,263,[398,384,385,386,387,388,466],[382,381,380,374,373,390,249]]],OVAL=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109];
const VS='attribute vec2 p;attribute vec2 u;attribute vec2 k;uniform vec4 c;varying vec2 v,q;void main(){v=u;q=k;vec2 s=(p-c.xy)*c.zw;gl_Position=vec4(s.x,-s.y,0.,1.);}';
const PH='precision highp float;varying vec2 v,q;uniform sampler2D I;uniform float t,g;void main(){vec3 c=texture2D(I,v).rgb;float n=fract(sin(dot(floor(gl_FragCoord.xy/1.5)+floor(t*12.)*7.,vec2(12.9898,78.233)))*43758.5);gl_FragColor=vec4(c*(1.-q.x*.35)+(n-.5)*g,1.);}';
/* inside the mouth: teeth hang from the upper lip, a tongue rests below, all lit like the photograph */
const IN='precision highp float;varying vec2 v,q;uniform vec3 l;uniform float o,n;void main(){float x=v.x,y=v.y*o;float e=abs(x*2.-1.);vec3 d=mix(vec3(.17,.05,.05),vec3(.07,.02,.02),smoothstep(0.,.6,v.y));float r=.085*(1.-.35*e*e);float th=smoothstep(r,r-.02,y)*smoothstep(.86,.5,e);float gap=1.-.22*smoothstep(.42,.5,abs(fract(x*7.5+.25)-.5))*smoothstep(.0,.09,y);vec3 w=vec3(.74,.68,.61)*(1.-.45*e*e)*gap*(.72+.28*smoothstep(0.,.04,y));vec3 tg=vec3(.62,.27,.26)*(1.-.5*e);float tt=smoothstep(o-.13,o-.03,y+.05*e)*smoothstep(.95,.5,e);vec3 c=mix(d,tg*.8,tt);c=mix(c,w,th);gl_FragColor=vec4(c*l*n,1.);}';
const sh=(g,v,f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));g.attachShader(p,x)}g.linkProgram(p);return p};
let DATA=null;const data=()=>DATA||=fetch('faces.json?v=1').then(r=>r.json());
const pic=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
class Face{
 constructor(key,im,o){this.key=key;this.im=im;const A=im.height/im.width,P=o.p,n=P.length/2;this.A=A;this.s=Math.random()*50;this.live=o.live||1;
  /* everything is measured in photo widths */
  const X=[],Y=[];for(let i=0;i<n;i++){X.push(P[i*2]/1e4);Y.push(P[i*2+1]/1e4*A)}const Z=o.z;
  const mid=(a,b)=>[(X[a]+X[b])/2,(Y[a]+Y[b])/2],eL=mid(33,133),eR=mid(362,263),em=[(eL[0]+eR[0])/2,(eL[1]+eR[1])/2],m=mid(78,308);
  const F=this.F=Math.hypot(em[0]-m[0],em[1]-m[1]),down=[(m[0]-em[0])/F,(m[1]-em[1])/F],right=[-down[1]*-1,-down[0]];right[0]=down[1];right[1]=-down[0];this.R=right;this.Dn=down;this.m=m;
  const U=(x,y)=>[((x-m[0])*right[0]+(y-m[1])*right[1])/F,((x-m[0])*down[0]+(y-m[1])*down[1])/F],B=(u,v)=>[m[0]+(u*right[0]+v*down[0])*F,m[1]+(u*right[1]+v*down[1])*F];this.B=B;
  /* the lips are closed in the photograph: both edges sit on the line between them */
  const line=o.l.map(v=>v/1e4);UP.forEach((a,i)=>{const b=LO[i],x=(X[a]+X[b])/2,y=line[i]*A;X[a]=X[b]=x;Y[a]=Y[b]=y});
  /* every row of the upper lip stays above that line, every row of the lower lip below it */
  {const L0=[78,...UP,308].map(i=>U(X[i],Y[i])),h=u=>{if(u<=L0[0][0])return L0[0][1];for(let i=1;i<L0.length;i++)if(u<=L0[i][0]){const a=L0[i-1],b=L0[i];return a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0]||1)}return L0.at(-1)[1]};for(const[S,sg]of[[UL,-1],[LL,1]])for(let r=2;r>=0;r--)for(const i of S[r]){const[u,v]=U(X[i],Y[i]),l=h(u)+sg*.022*(3-r);if((v-l)*sg<0){const q=B(u,l);X[i]=q[0];Y[i]=q[1]}}}
  const c=Math.abs(U(X[308],Y[308])[0]-U(X[78],Y[78])[0])/2;this.c=c;
  const T=[],K=[];for(let i=0;i<n;i++)T.push([X[i],Y[i]]);/* pushed apart a little, only to join the dots correctly */
  for(const i of UP){T[i]=[X[i]-down[0]*F*.02,Y[i]-down[1]*F*.02]}for(const i of LO){T[i]=[X[i]+down[0]*F*.02,Y[i]+down[1]*F*.02]}
  const O=OVAL.map(i=>[X[i],Y[i]]),cx=(X[10]+X[152])/2,cy=(Y[10]+Y[152])/2,ins=(x,y)=>{let r=false;for(let i=0,j=O.length-1;i<O.length;j=i++){const[a,b]=O[i],[e,f]=O[j];const ax=cx+(a-cx)*1.03,ay=cy+(b-cy)*1.03,ex=cx+(e-cx)*1.03,ey=cy+(f-cy)*1.03;if(ay>y!==ey>y&&x<(ex-ax)*(y-ay)/(ey-ay)+ax)r=!r}return r};
  const N=34,st=1/N;for(let j=0;j<=Math.ceil(A*N);j++)for(let i=0;i<=N;i++){const x=i*st,y=Math.min(A,j*st);if(!ins(x,y)){X.push(x);Y.push(y);T.push([x,y])}}
  const q=n-n%1;for(let i=468;i<n;i++)T[i]=null;const map=[],pts=[];T.forEach((t,i)=>{if(t){map.push(i);pts.push(t)}});const d=D.from(pts).triangles,ring=new Set([...UP,...LO,78,308]),uS=new Set(UL.flat()),lS=new Set(LL.flat()),ix=[];
  for(let i=0;i<d.length;i+=3){const a=map[d[i]],b=map[d[i+1]],e=map[d[i+2]];const t3=[a,b,e];if(t3.every(i=>ring.has(i))||t3.some(i=>uS.has(i))&&t3.some(i=>lS.has(i)))continue;ix.push(a,b,e)}
  this.n=X.length;this.X=X;this.Y=Y;this.ix=new Uint16Array(ix);const uv=new Float32Array(this.n*2);for(let i=0;i<this.n;i++){uv[i*2]=X[i];uv[i*2+1]=Y[i]/A}this.uv=uv;this.p=new Float32Array(this.n*2);this.k=new Float32Array(this.n*2);
  /* how much each point follows the jaw, the lids, the brows, the head */
  const up=new Set(UL.flat()),lo=new Set(LL.flat()),chin=U(X[152],Y[152])[1],top=U(X[10],Y[10])[1],W=Math.abs(U(X[454],Y[454])[0]-U(X[234],Y[234])[0])/2,uc=(U(X[454],Y[454])[0]+U(X[234],Y[234])[0])/2;this.chin=chin;
  const lip=[...UP.map(i=>U(X[i],Y[i])),U(X[78],Y[78]),U(X[308],Y[308])].sort((a,b)=>a[0]-b[0]),at=u=>{if(u<=lip[0][0])return lip[0][1];for(let i=1;i<lip.length;i++)if(u<=lip[i][0]){const a=lip[i-1],b=lip[i],f=(u-a[0])/(b[0]-a[0]||1);return a[1]+(b[1]-a[1])*f}return lip.at(-1)[1]};
  const J=this.J=new Float32Array(this.n),L=this.L=new Float32Array(this.n),SM=this.SM=new Float32Array(this.n*2),RD=this.RD=new Float32Array(this.n),BL=this.BL=[new Float32Array(this.n),new Float32Array(this.n)],BR=this.BR=new Float32Array(this.n),BI=this.BI=new Float32Array(this.n),HD=this.HD=new Float32Array(this.n),DP=this.DP=new Float32Array(this.n),SQ=this.SQ=new Float32Array(this.n);
  const eyes=EYE.map(([a,b,u,l])=>{const pa=U(X[a],Y[a]),pb=U(X[b],Y[b]),s=[pa,pb].sort((x,y)=>x[0]-y[0]),mk=I=>[s[0],...I.map(i=>U(X[i],Y[i])).sort((x,y)=>x[0]-y[0]),s[1]],f=(L,u)=>{for(let i=1;i<L.length;i++)if(u<=L[i][0])return L[i-1][1]+(L[i][1]-L[i-1][1])*cl((u-L[i-1][0])/(L[i][0]-L[i-1][0]||1));return L.at(-1)[1]};const Lu=mk(u),Ll=mk(l);return{a:s[0][0],b:s[1][0],u:x=>f(Lu,x),l:x=>f(Ll,x),U:new Set(u),L:new Set(l)}});
  for(let i=0;i<this.n;i++){const[u,v]=U(X[i],Y[i]),r=v-at(u),lower=lo.has(i)||!up.has(i)&&r>0&&i!==78&&i!==308,prof=Math.max(0,1-(u/c)**2)**.75,wide=Math.exp(-((u/(W*.62))**2));
   if(lower){const g=ss(0,chin*.75,r);J[i]=(prof*(1-g)+wide*g)*(1-ss(chin*1.02,chin*1.5,v))}else if(r<=0&&i!==78&&i!==308){L[i]=prof*Math.exp(-((r/.16)**2))}
   RD[i]=u*Math.exp(-((r/.3)**2))*Math.exp(-((u/(c*1.9))**2));
   const cs=Math.exp(-(((Math.abs(u)-c)/(c*.75))**2))*Math.exp(-((r/.26)**2));SM[i*2]=Math.sign(u)*cs;SM[i*2+1]=cs+.35*Math.exp(-(((Math.abs(u)-c*1.35)/(c*.7))**2))*Math.exp(-(((v+.38)/.28)**2));
   eyes.forEach((e,j)=>{const w=e.b-e.a,x=(u-e.a)/w;if(x<=0||x>=1)return;const a=e.u(u),b=e.l(u),h=Math.max(0,b-a);if(e.L.has(i)||v>=b-1e-4){SQ[i]=Math.max(SQ[i],h*.35*Math.exp(-(((v-b)/.12)**2)));return}if(e.U.has(i)||Math.abs(v-a)<1e-4)BL[j][i]=h;else if(v>a)BL[j][i]=Math.max(0,b-v);else BL[j][i]=h*Math.sin(Math.PI*cl(x*1.0))**.3*(1-ss(0,o.g?.1:.17,a-v))});
   const by=v+1.18;BR[i]=Math.exp(-((by/.22)**2))*Math.exp(-(((Math.abs(u-uc))/(W*.95))**4));BI[i]=BR[i]*Math.exp(-(((u-uc)/.28)**2));
   /* the head turns as a dome; hair goes with it, the room stays */
   const hx=(u-uc)/(W*1.75),hv=(v-(chin+top)/2)/((chin-top)*.93),rr=Math.hypot(hx,hv);HD[i]=1-ss(.72,1.12,rr);if(v>chin*.9)HD[i]=Math.max(HD[i]*(1-ss(chin*.9,chin*1.9,v)),0);DP[i]=Math.sqrt(Math.max(0,1-Math.min(1,rr*rr*.8)))*HD[i];if(i<468)DP[i]=Math.max(DP[i],.0)+cl(-Z[i]/1e4*2.2,-.1,.35)*HD[i]}
  for(const i of[0,this.n-1])HD[i]=0;this.hy=chin*1.35;
  this.box=[uc*F+m[0],B(uc,(chin+top)/2)[1],(chin-top)*F];this.ring=[78,...UP,308];this.rl=[78,...LO,308];
  const cv=document.createElement('canvas');cv.width=cv.height=8;const x=cv.getContext('2d',{willReadFrequently:true});const fx=(m[0]-F*.5)*im.width,fw=F*im.width;x.drawImage(im,fx,(m[1]-F*.7)*im.width,fw,fw,0,0,8,8);const a=x.getImageData(0,0,8,8).data;let R=0,G=0,Bl=0;for(let i=0;i<256;i+=4){R+=a[i];G+=a[i+1];Bl+=a[i+2]}const M=(R+G+Bl)/192/255;this.lit=[R/64/255,G/64/255,Bl/64/255].map((v,i)=>cl(.35+(v/([1.28,.94,.78][i]*M)-.35))*1);this.lum=cl(M*1.75,.28,1.05);
  this.v={jaw:0,round:0,wide:0,sm:0,bl:0,br:0,kn:0,sq:0,lift:0};this.next=rnd(1,3);this.b=0;this.yaw=this.pit=this.rol=0;this.sx=this.sy=0;this.sac=0;this.mood={};this.nod=0;this.e=0;this.hi=0}
 tick(t,dt,st){const on=st.speaker===this.who,v=this.v,a=on?st.sound:null,nx=st.next===this.who&&!on,C={jaw:0,round:0,wide:0,sm:0,bl:0,br:0,kn:0,sq:0,lift:0};
  let tx=0,ty=0;if(!on&&st.at[st.speaker]&&st.at[this.who]){tx=cl(st.at[st.speaker][0]-st.at[this.who][0],-1,1);ty=cl(st.at[st.speaker][1]-st.at[this.who][1],-1,1)}
  this.sac-=dt;if(this.sac<0){this.sac=rnd(.7,on?2.2:3.6);this.sx=rnd(-.35,.35);this.sy=rnd(-.3,.3)}
  if(a){const w=a.v;C.jaw=w*(.42+.6*a.open-.2*a.round)*(1-.6*a.hiss);C.round=w*a.round*.9+a.shut*.15;C.wide=w*a.wide*.6+a.hiss*.35;C.lift=w*.5+a.hiss*.3;this.e+=(w-this.e)*(1-Math.exp(-dt*5));if(w>.4&&w>this.e*1.35&&this.nod<.1)this.nod=1;C.br=this.nod*.35*(this.s%1)}else this.e*=.9;this.nod=Math.max(0,this.nod-dt*2.2);
  const M=this.mood,mt=cl((M.until||0)-t),lg=M.k==='laugh'?mt:0,wow=M.k==='surprised'?mt:0,mad=M.k==='annoyed'?mt:0,warm=M.k==='warm'?mt:0;this.hi=Math.max(0,this.hi-dt);const h=cl(this.hi);
  C.sm=lg*.95+warm*.5+h*.6+(nx?.25:0)+(st.speaker&&!on?.1:0)+Math.max(0,nz(t*.3,this.s))*.18-mad*.25;if(lg&&!on){C.jaw=Math.max(C.jaw,(.3+.16*Math.sin(t*16))*lg);C.lift=.5*lg}C.sq=lg*.8+C.sm*.3;C.br+=wow*.9+(nx?.4:0)+h*.4+Math.max(0,nz(t*.45,this.s+4))*.2;C.kn=mad;if(nx)C.jaw+=.05;
  this.next-=dt;if(this.next<0){this.b=1;this.next=Math.random()<.16?.25:rnd(2,5.6)}this.b=Math.max(0,this.b-dt*6);v.bl=this.b>0?Math.sin(Math.min(1,this.b)*Math.PI)**.8:0;
  const f=1-Math.exp(-dt*24),s=1-Math.exp(-dt*7);for(const k in C)if(k!=='bl')v[k]+=(C[k]-v[k])*(/jaw|round|wide|lift/.test(k)?f:s);
  const sl=1-Math.exp(-dt*3),l=this.live;this.yaw+=(tx*.75+this.sx*.45+nz(t*.5,this.s)*.3*l-this.yaw)*sl;this.pit+=(ty*.5+this.sy*.4+nz(t*.43,this.s+9)*.25*l-lg*.35+(nx?.2:0)-this.pit)*sl;this.rol+=((nx?.35:0)*(this.s%2>1?1:-1)+nz(t*.37,this.s+17)*.8*l+lg*.4*Math.sin(t*3)-this.rol)*sl;
  const F=this.F,R=this.R,Q=this.Dn,p=this.p,yaw=this.yaw*.085,pit=(this.pit+Math.sin(this.nod*Math.PI)*.55*(on?1:.6)+lg*.18*Math.sin(t*14))*.06,rol=this.rol*.028*(1),br=Math.sin(t*1.5+this.s)*.007,sr=Math.sin(rol),cr=Math.cos(rol)-1;
  for(let i=0;i<this.n;i++){const X=this.X[i],Y=this.Y[i];let u=0,w=0;const j=this.J[i];w+=j*v.jaw*.2-this.L[i]*(v.jaw*.035+v.lift*.03);u+=this.RD[i]*(-.24*v.round-.07*v.jaw+.13*v.wide);u+=this.SM[i*2]*v.sm*.055;w-=this.SM[i*2+1]*v.sm*.06;w-=j*0;w+=this.BL[0][i]*Math.min(1,v.bl+v.sq*.22)+this.BL[1][i]*Math.min(1,v.bl+v.sq*.22)-this.SQ[i]*v.sq;w-=this.BR[i]*v.br*.055;w+=this.BI[i]*v.kn*.05;
   const H=this.HD[i],dp=this.DP[i];u+=yaw*dp;w+=pit*dp+br*(i<468?1:.9)*(H>0?1:.0);
   /* leaning from the neck */
   if(H>0){const du=((X-this.m[0])*R[0]+(Y-this.m[1])*R[1])/F,dv=((X-this.m[0])*Q[0]+(Y-this.m[1])*Q[1])/F-this.hy;u+=H*(du*cr-dv*sr);w+=H*(du*sr+dv*cr)}
   p[i*2]=X+(u*R[0]+w*Q[0])*F;p[i*2+1]=Y+(u*R[1]+w*Q[1])*F;this.k[i*2]=0}}
}
const WALL={};
export class Room{
 /* tiles: {who:canvas}; place: {who:picture name} */
 constructor(tiles,place,sound,solo){Object.assign(this,{tiles,place,sound,solo});this.st={speaker:null,next:null,at:{},sound:null};this.P={};this.c=document.createElement('canvas');const g=this.g=this.c.getContext('webgl',{antialias:true,alpha:false,powerPreference:'low-power'});if(!g)throw Error('no gl');this.a=sh(g,VS,PH);this.b=sh(g,VS,IN);g.getExtension('OES_standard_derivatives');this.c.addEventListener('webglcontextlost',e=>{e.preventDefault();this.off=true;this.lost?.()})}
 async open(){const d=await data(),g=this.g;await Promise.all(Object.keys(this.tiles).map(async k=>{const n=this.place[k],im=await pic('face/'+n+'.jpg?v=1');const f=new Face(n,im,d[n]);f.who=k;const B=(t,x,m)=>{const b=g.createBuffer();g.bindBuffer(t,b);g.bufferData(t,x,m);return b};f.t=g.createTexture();g.bindTexture(g.TEXTURE_2D,f.t);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,im);for(const[a,b]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);
   f.bi=B(g.ELEMENT_ARRAY_BUFFER,f.ix,g.STATIC_DRAW);f.bu=B(g.ARRAY_BUFFER,f.uv,g.STATIC_DRAW);f.bk=B(g.ARRAY_BUFFER,f.k,g.STATIC_DRAW);f.bp=g.createBuffer();f.mp=g.createBuffer();f.mu=g.createBuffer();this.P[k]=f}));if(this.off)return;this.last=performance.now();const loop=n=>{if(this.off)return;this.raf=requestAnimationFrame(loop);if(document.hidden)return;const gap=n-this.last;if(gap<(this.slow?48:30))return;this.frame(n/1000,Math.min(.1,gap/1000));this.last=n};this.raf=requestAnimationFrame(loop)}
 frame(t,dt){const st=this.st,g=this.g,t0=performance.now();if(!((this.fr=(this.fr||0)+1)%30)||!this.pl){this.pl=1;for(const k in this.tiles){const b=this.tiles[k].getBoundingClientRect();st.at[k]=[(b.x+b.width/2)/(b.width||1),(b.y+b.height/2)/(b.height||1)]}}
  st.sound=st.speaker&&st.speaker!=='him'?this.sound?.():null;for(const k in this.tiles){const c=this.tiles[k],q=Math.min(devicePixelRatio||1,2),w=Math.round(c.clientWidth*q),h=Math.round(c.clientHeight*q),f=this.P[k];f.tick(t,dt,st);if(w<8||h<8)continue;if(c.width!==w||c.height!==h){c.width=w;c.height=h}if(this.c.width<w||this.c.height<h){this.c.width=Math.max(this.c.width,w);this.c.height=Math.max(this.c.height,h)}
   /* what part of the photograph fills this tile */
   const as=h/w,[bx,by,bh]=f.box;let W=Math.min(.965,f.A*.965/as),want=bh*(this.solo?2.1:2.05)/as;W=this.solo?cl(bh*2.75/as,.72,W):cl(want,.45,W);const H=W*as,z=1+.012*Math.sin(t*.21+f.s);let W1=W*z*(st.speaker===k?.985:1);f.zw=(f.zw||W1)+(W1-(f.zw||W1))*.08;W1=f.zw;const H1=W1*as,m=.004,cx=cl(bx+nz(t*.8,f.s+30)*m,W1/2+.008,1-W1/2-.008),cy=cl(by+(this.solo?H1*.07:H1*.03)+nz(t*.7,f.s+40)*m,H1/2+.008,f.A-H1/2-.008);
   const Y=this.c.height-h;g.viewport(0,0,w,h);g.disable(g.DEPTH_TEST);const cam=[cx,cy,2/W1,2/H1];
   /* mouth first, then the photograph with its lips parted over it */
   const n=f.ring.length,mp=new Float32Array(n*4),mu=new Float32Array(n*4);let o=0;for(let i=0;i<n;i++){const a=f.ring[i],b=f.rl[i];mp[i*4]=f.p[a*2];mp[i*4+1]=f.p[a*2+1]-.0006;mp[i*4+2]=f.p[b*2];mp[i*4+3]=f.p[b*2+1]+.0006;mu[i*4]=mu[i*4+2]=i/(n-1);mu[i*4+1]=0;mu[i*4+3]=1;o=Math.max(o,(f.p[b*2+1]-f.p[a*2+1])/f.F)}
   const at=(P,n,b,s)=>{const l=g.getAttribLocation(P,n);if(l<0)return;g.bindBuffer(g.ARRAY_BUFFER,b);if(s){g.bufferData(g.ARRAY_BUFFER,s,g.DYNAMIC_DRAW)}g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0)},un=(P,n)=>g.getUniformLocation(P,n);
   g.useProgram(this.b);at(this.b,'p',f.mp,mp);at(this.b,'u',f.mu,mu);g.uniform4f(un(this.b,'c'),...cam);g.uniform3f(un(this.b,'l'),...f.lit);g.uniform1f(un(this.b,'o'),Math.max(.02,o));g.uniform1f(un(this.b,'n'),f.lum);g.drawArrays(g.TRIANGLE_STRIP,0,n*2);
   g.useProgram(this.a);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,f.t);at(this.a,'p',f.bp,f.p);at(this.a,'u',f.bu);at(this.a,'k',f.bk);g.uniform4f(un(this.a,'c'),...cam);g.uniform1f(un(this.a,'t'),t%60);g.uniform1f(un(this.a,'g'),.02);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,f.bi);g.drawElements(g.TRIANGLES,f.ix.length,g.UNSIGNED_SHORT,0);
   c.getContext('2d').drawImage(this.c,0,Y,w,h,0,0,w,h)}const x=performance.now()-t0;this.avg=(this.avg||x)*.95+x*.05;this.slow=this.avg>22}
 hello(){let i=0;for(const k in this.P)setTimeout(()=>{const p=this.P[k];if(p)p.hi=1.8},200+350*i++)}
 feel(k,m){const p=this.P[k];if(p&&m)p.mood={k:m,until:performance.now()/1000+2.6}}
 close(){this.off=true;cancelAnimationFrame(this.raf);this.g.getExtension('WEBGL_lose_context')?.loseContext()}
}
