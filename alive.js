/* Photographs that move: the sea ripples, leaves and lanterns sway, clouds drift, lamps glow, and near things shift more than far ones.
   One small shader; each photo has a hand-placed map of what moves. Positions are fractions of the photo. */
window.ALIVE=(()=>{
const M={
 cafe:{c:[0.5, 0.42],f:[.6,.45],water:[[[.1,.27],[1,.27],[1,.43],[.9,.42],[.5,.45],[.42,.44],[.3,.42],[.2,.4],[.12,.36]],[[.6,.485],[.95,.46],[1,.5],[.95,.56],[.8,.55],[.68,.52]]],sway:[[.22,.2,.12,.1],[.1,.48,.07,.06]],sky:.24,near:[[.5,.9,.6,.25]]},
 night:{c:[0.5, 0.42],f:[.55,.5],water:[[[.46,.07],[1,.07],[1,.36],[.88,.38],[.72,.33],[.61,.28],[.46,.26]]],sway:[[.61,.07,.15,.08],[.28,.42,.05,.07]],glow:[[.1,.44,.07],[.34,.34,.05],[.62,.53,.09],[.6,.41,.04],[.24,.48,.05]],near:[[.5,.95,.6,.2]]},
 ines:{c:[0.5, 0.5],f:[.5,.55],sway:[[.12,.2,.22,.24],[.86,.2,.2,.24],[.5,.05,.5,.08]],near:[[.5,.98,.6,.1]]},
 younes:{c:[0.5, 0.5],f:[.5,.5],sway:[[.3,.08,.34,.13],[.95,.1,.1,.12],[.06,.8,.14,.16],[.12,.92,.12,.09]],near:[[.1,.9,.2,.15]]},
 mariem:{c:[0.52, 0.47],f:[.52,.5],shade:1},
 taxi:{c:[0.71, 0.81],f:[.68,.6],sky:.2,blink:1,glow:[[.585,.775,.05]],sway:[[.83,.5,.07,.08]],near:[[.7,.74,.17,.13],[.02,.85,.1,.14]]},
 souk:{c:[0.5, 0.36],f:[.5,.45],sway:[[.46,.19,.09,.17],[.48,.66,.11,.13],[.91,.5,.09,.14]],glow:[[.66,.03,.12]],near:[[.1,.5,.16,.5]]},
 aunt:{c:[0.6, 0.46],f:[.62,.5],sway:[[.82,.42,.2,.22],[.38,.4,.12,.22],[.2,.2,.14,.18],[.85,.1,.16,.12]],near:[[.85,.78,.24,.24]]},
 koura:{c:[0.62, 0.36],f:[.62,.45],sky:.12,near:[[.3,.98,.6,.14]]},
 lane:{c:[0.5, 0.45],f:[.5,.42],sway:[[.12,.33,.13,.2],[.31,.42,.05,.1],[.46,.33,.13,.11]],sky:.12,near:[[.5,1,.8,.3],[.05,.4,.14,.4]]}};
const VS='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0,1);}',
FS=`precision highp float;varying vec2 v;uniform sampler2D I,K;uniform vec2 S,Z,F,D;uniform float t,sky,shade,call,blink;
void main(){float a=S.x/S.y,b=Z.x/Z.y;vec2 s=a>b?vec2(1.,b/a):vec2(a/b,1.);float z=.93-.035*sin(t*.09);s*=z;vec2 c=clamp(F,s*.5+.012,1.-s*.5-.012);if(call>0.)c.y=max(s.y*.5+.012,min(F.y+.14*s.y,1.+s.y*-.02));vec2 u=c+(v-.5)*s;
 vec4 k=texture2D(K,u);float n=k.r*.75+.25*u.y;
 vec2 o=D*(n-.35)*.03+vec2(sin(t*.17),cos(t*.13)*.6)*(n-.3)*.009;
 o.x+=k.b*(sin(t*1.1+u.y*26.)+.6*sin(t*1.9+u.x*31.))*.0021;o.y+=k.b*cos(t*1.4+u.x*22.)*.0009;
 o+=k.g*vec2(sin(u.y*230.+t*1.7)+sin(u.y*95.-t*1.1+u.x*40.),sin(u.x*70.+t*1.3))*vec2(.0013,.0009);
 vec3 q=texture2D(I,u+o).rgb;
 if(sky>0.){float m=smoothstep(sky,sky*.35,u.y)*smoothstep(.45,.8,min(q.b,q.g));vec3 e=texture2D(I,u+o+vec2(.012*sin(t*.05),0.)).rgb;q=mix(q,e,m*.7);}
 if(k.g>.02){vec2 w=vec2(u.x*230.,u.y*470.),c0=floor(w);float h=fract(sin(dot(c0,vec2(12.98,78.23)))*43758.5),r=length((fract(w)-.5)*vec2(1.,1.9));q+=k.g*step(.93,h)*pow(max(0.,sin(t*(1.+h*1.7)+h*160.)),6.)*smoothstep(.42,.05,r)*.55;}
 q+=k.a>0.?vec3(1.,.72,.36)*(1.-k.a)*(blink>0.?.5*smoothstep(-.1,.3,sin(t*8.)):.2+.1*sin(t*2.3)+.05*sin(t*5.1)):vec3(0.);
 if(shade>0.){float g=sin(u.x*9.+t*.35+sin(u.y*7.+t*.4))*sin(u.y*8.-t*.3+u.x*3.)+.5*sin(u.x*23.-t*.6)*sin(u.y*19.+t*.45);q*=1.-.2*smoothstep(-.1,.7,g);}
 q=mix(q,vec3(0.,.063,.165),smoothstep(.93,1.,u.y+o.y)*call);gl_FragColor=vec4(q,1.);}`;
const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const map=m=>{const c=document.createElement('canvas');c.width=c.height=256;const ch=draw=>{const d=document.createElement('canvas');d.width=d.height=256;const x=d.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,256,256);x.filter='blur(5px)';x.fillStyle=x.strokeStyle='#fff';draw(x);return x.getImageData(0,0,256,256).data};
 const el=(x,[cx,cy,rx,ry])=>{const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#fff');g.addColorStop(.6,'#ccc');g.addColorStop(1,'#0000');x.save();x.translate(cx*256,cy*256);x.scale(rx*256,ry*256);x.fillStyle=g;x.beginPath();x.arc(0,0,1,0,7);x.fill();x.restore()};
 const R=ch(x=>(m.near||[]).forEach(e=>el(x,e))),G=ch(x=>(m.water||[]).forEach(p=>{x.beginPath();p.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](a*256,b*256));x.fill()})),B=ch(x=>(m.sway||[]).forEach(e=>el(x,e))),A=ch(x=>(m.glow||[]).forEach(([a,b,r])=>el(x,[a,b,r,r])));
 const o=new Uint8Array(256*256*4);for(let i=0;i<o.length;i+=4){o[i]=R[i];o[i+1]=G[i];o[i+2]=B[i];o[i+3]=255-A[i]}return o};
class Photo{constructor(box,call=0){this.box=box;this.call=call;this.c=document.createElement('canvas');this.c.className='shot alive';box.after(this.c);this.c.addEventListener('webglcontextlost',e=>{e.preventDefault();this.gl=null;this.run=false;this.c.style.opacity=0});this.c.addEventListener('webglcontextrestored',()=>this.k&&this.set(this.k));this.d=[0,0];this.g=[0,0]}
 set(k){this.stop();this.k=k;this.c.style.opacity=0;const m=M[k];if(!m||still())return;if(!this.gl&&!this.init())return;const im=new Image();im.onload=()=>{if(this.k!==k)return;const g=this.gl;g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.a);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,im);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,this.b);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,256,256,0,g.RGBA,g.UNSIGNED_BYTE,map(m));this.m=m;this.z=[im.naturalWidth,im.naturalHeight];this.t0=performance.now();this.run=true;this.last=0;cancelAnimationFrame(this.raf);this.raf=requestAnimationFrame(t=>this.tick(t));this.c.style.opacity=1};im.src='photo/'+k+'.jpg'}
 init(){const g=this.gl=this.c.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'});if(!g)return false;const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS)){console.warn(g.getShaderInfoLog(h));this.gl=null;return false}g.attachShader(p,h)}g.linkProgram(p);g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const l=g.getAttribLocation(p,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);this.u={};for(const n of['I','K','S','Z','F','D','t','sky','shade','call','blink'])this.u[n]=g.getUniformLocation(p,n);g.uniform1i(this.u.I,0);g.uniform1i(this.u.K,1);for(const n of['a','b']){const x=this[n]=g.createTexture();g.bindTexture(g.TEXTURE_2D,x);for(const w of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,w,g.CLAMP_TO_EDGE);for(const w of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,w,g.LINEAR)}return true}
 tick(n){if(!this.run)return;this.raf=requestAnimationFrame(t=>this.tick(t));if(n-this.last<30||document.hidden||!this.c.offsetWidth||this.c.getBoundingClientRect().bottom<0)return;this.last=n;const g=this.gl,q=Math.min(devicePixelRatio||1,2),W=Math.round(this.c.offsetWidth*q),H=Math.round(this.c.offsetHeight*q);if(this.c.width!==W||this.c.height!==H){this.c.width=W;this.c.height=H}g.viewport(0,0,W,H);for(const i of[0,1])this.d[i]+=(tilt[i]-this.d[i])*.05;const u=this.u;g.uniform2f(u.S,W,H);g.uniform2f(u.Z,...this.z);g.uniform2f(u.F,...(this.call?this.m.c:this.m.f));g.uniform1f(u.call,this.call);g.uniform1f(u.blink,this.m.blink||0);g.uniform2f(u.D,...this.d);g.uniform1f(u.t,(n-this.t0)/1000);g.uniform1f(u.sky,this.m.sky||0);g.uniform1f(u.shade,this.m.shade||0);g.drawArrays(g.TRIANGLES,0,3)}
 stop(){this.run=false}}
const tilt=[0,0];addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){tilt[0]=e.clientX/innerWidth*2-1;tilt[1]=e.clientY/innerHeight*2-1}},{passive:true});addEventListener('deviceorientation',e=>{if(e.gamma!=null){tilt[0]=Math.max(-1,Math.min(1,e.gamma/25));tilt[1]=Math.max(-1,Math.min(1,(e.beta-45)/30))}});
return{Photo,focus:k=>M[k]?.c||[.5,.5]}})();
