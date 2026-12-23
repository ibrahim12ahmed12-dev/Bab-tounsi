/* One memory on every device. Everything is locked here, with a key made from his Gemini key, before it leaves: the store
   only ever holds unreadable text, under a name that is itself scrambled. A device that has the same Gemini key can open it. */
{
const U='https://bab-tounsi-voice.ibrahim12ahmed12.workers.dev/memory',enc=new TextEncoder(),dec=new TextDecoder(),get=k=>{try{return localStorage['bt-'+k]||''}catch{return''}},put=(k,v)=>{try{localStorage['bt-'+k]=v}catch{}};
const SET=['nm','me','le','md','vi','vy','vm'],same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),sha=async t=>new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(t)));
const keys=async()=>{const k=get('gm');return{id:[...await sha('bab-tounsi box name '+k)].map(b=>b.toString(16).padStart(2,'0')).join(''),key:await crypto.subtle.importKey('raw',await sha('bab-tounsi box lock '+k),'AES-GCM',false,['encrypt','decrypt'])}};
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)},un=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
const lock=async(o,key)=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(o)))),u=new Uint8Array(12+c.length);u.set(iv);u.set(c,12);return b64(u)},open=async(t,key)=>{const u=un(t);return JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12)},key,u.subarray(12))))};
/* what changed here since the last match, laid over what the other device saved: additions from both are kept, and something he removed stays removed */
const list=(b,l,r,k)=>{b=b||[];l=l||[];r=r||[];const B=new Map(b.map(x=>[k(x),x])),L=new Map(l.map(x=>[k(x),x])),R=new Map(r.map(x=>[k(x),x])),o=[];for(const[i,x]of R)if(L.has(i)||!B.has(i))o.push(L.has(i)&&!same(L.get(i),B.get(i))&&B.has(i)?L.get(i):x);for(const[i,x]of L)if(!R.has(i)&&!B.has(i))o.push(x);return o};
const newest=(l,r)=>{const o={...(r||{})};for(const[k,x]of Object.entries(l||{}))if(!o[k]||(x?.at||0)>=(o[k]?.at||0))o[k]=x;return o};
const merge=(b,l,r)=>{const s=x=>x,o={...r,...l};b=b||{};
 for(const k of Object.keys(o))if(!l||l[k]===undefined||(k in b?same(l[k],b[k]):r[k]!==undefined))o[k]=r[k]!==undefined?r[k]:l[k];
 o.about=list(b.about,l.about,r.about,s).slice(-40);o.mine=list(b.mine,l.mine,r.mine,x=>x[2]).slice(-200);o.slips=list(b.slips,l.slips,r.slips,x=>x.better).slice(-40);o.calls=list(b.calls,l.calls,r.calls,x=>x.t).sort((p,q)=>p.t-q.t).slice(-60);
 o.flags=list(b.flags,l.flags,r.flags,x=>x.t).sort((p,q)=>p.t-q.t).slice(-60);o.tales=list(b.tales,l.tales,r.tales,x=>x.at).sort((p,q)=>p.at-q.at).slice(-20);if(l.scn||r.scn)o.scn={d:Math.max(l.scn?.d||0,r.scn?.d||0),a:list(b.scn?.a,l.scn?.a,r.scn?.a,x=>x.id).slice(-16)};o.life={};for(const p of new Set([...Object.keys(l.life||{}),...Object.keys(r.life||{})]))o.life[p]=list(b.life?.[p],l.life?.[p],r.life?.[p],s).slice(-25);
 o.rev=newest(l.rev,r.rev);o.arc=newest(l.arc,r.arc);o.cards={...(r.cards||{})};for(const[k,x]of Object.entries(l.cards||{}))if(!o.cards[k]||x.due>o.cards[k].due)o.cards[k]=x;
 o.heard={...(r.heard||{})};for(const[k,x]of Object.entries(l.heard||{}))o.heard[k]=Math.max(x,o.heard[k]||0);o.n=Math.max(l.n||0,r.n||0);o.last=[l.last||'',r.last||''].sort()[1];if(l.tv!==undefined||r.tv!==undefined)o.tv=!Object.keys(b).length&&l.slips?.length&&r.slips?.length?Math.min(l.tv||0,r.tv||0):Math.max(l.tv||0,r.tv||0);
 if(l.today||r.today){const p=l.today||{},q=r.today||{};o.today=p.d===q.d?{...q,...p}:(p.d||'')>(q.d||'')?p:q}return o};
let busy=null,again=false,t=0,H=null,last=0,state='';
const pick=st=>{const{old,...x}=st;return JSON.parse(JSON.stringify(x))},sets=()=>Object.fromEntries(SET.map(k=>[k,get(k)]));
const tell=s=>{state=s;H?.onstate?.(s)};
async function run(){if(!H||!get('gm')||get('sy')==='off'||!crypto?.subtle)return tell('');
 const{id,key}=await keys(),ask=(m,b)=>fetch(U,{method:m,cache:'no-store',headers:{authorization:'Box '+id,...(b?{'content-type':'application/json'}:{})},body:b&&JSON.stringify(b)});let base=null;try{base=JSON.parse(get('base')||'null')}catch{}if(base?.id!==id)base=null;
 for(let i=0;i<4;i++){const g=await ask('GET');if(!g.ok)throw{code:g.status};const{v,body}=await g.json();let far=null;if(body)far=await open(body,key);
  if(far?.gone){if(!base)far=null;else{put('sy','off');put('base','');return tell('')}}
  const here=pick(H.get()),S=sets();let st=here,set=S;if(far){st=merge(base?.st,here,far.st);set={};for(const k of SET){const b=base?.set?.[k];set[k]=base&&S[k]!==b?S[k]:base?far.set?.[k]??S[k]:far.set?.[k]||S[k]}}
  if(!same(st,here))H.set(st);let moved=false;for(const k of SET)if((set[k]||'')!==S[k]){put(k,set[k]||'');moved=true}if(moved||!same(st,here))H.changed?.();
  const mine=pick(H.get()),out={st:mine,set:sets()},save=v=>put('base',JSON.stringify({id,v,...out}));
  if(far&&same(far.st,out.st)&&same(far.set,out.set)){save(v);last=Date.now();return tell('ok')}
  const p=await ask('PUT',{v,body:await lock(out,key)});if(p.ok){save(v+1);last=Date.now();return tell('ok')}if(p.status!==409)throw{code:p.status}}throw{code:409}}
const now=()=>{if(busy){again=true;return busy}tell('…');busy=run().catch(e=>tell(navigator.onLine===false?'offline':'later')).finally(()=>{busy=null;if(again){again=false;soon()}});return busy},soon=(ms=5000)=>{clearTimeout(t);t=setTimeout(now,ms)};
const erase=async()=>{const{id,key}=await keys(),h={authorization:'Box '+id},g=await(await fetch(U,{headers:h,cache:'no-store'})).json(),r=await fetch(U,{method:'PUT',headers:{...h,'content-type':'application/json'},body:JSON.stringify({v:g.v,body:await lock({gone:1},key)})});if(!r.ok)throw 0;put('sy','off');put('base','')};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&Date.now()-last>20000)soon(300);else if(document.visibilityState==='hidden'&&t)now()});addEventListener('online',()=>soon(500));
window.SYNC={start(h){H=h;soon(400)},now,soon,erase,merge,at:()=>last,state:()=>state};
}
