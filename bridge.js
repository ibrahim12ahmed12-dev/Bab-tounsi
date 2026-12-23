/* Gives the app its ears and Tunisian voices (Azure Speech), its replies (Claude or Gemini) and its memory (this phone).
   No keys are in this file: they are typed on the phone and stay in its browser storage. */
{
const S=()=>window.SpeechSDK,get=k=>{try{return localStorage['bt-'+k]||''}catch{return''}},put=(k,v)=>{try{localStorage['bt-'+k]=v}catch{}};
/* a live call needs only the Gemini key; without live calls, or with Claude, Azure does the listening */
const full=()=>!!(get('az')&&get('rg')&&(get('cl')||get('gm'))),ready=p=>full()||!!(get('gm')&&get('lv')!=='off'&&!(get('cl')&&get('br')==='claude'));
const VO={ar:{airy:'ar-TN-ReemNeural',rounded:'ar-TN-HediNeural',glassy:'ar-TN-ReemNeural'},en:{rounded:'en-GB-RyanNeural',airy:'en-GB-SoniaNeural',glassy:'en-GB-LibbyNeural'},fr:{rounded:'fr-FR-HenriNeural',airy:'fr-FR-DeniseNeural',glassy:'fr-FR-BrigitteNeural'}};
const conf=()=>S().SpeechConfig.fromSubscription(get('az'),get('rg'));
/* pasting on a phone can bring hidden characters, a label or a whole address along; only the key and the region are kept */
const tidyKey=t=>String(t||'').normalize('NFKC').replace(/[^\x21-\x7e]/g,''),tidyRegion=t=>{t=String(t||'').normalize('NFKC').toLowerCase();return(t.match(/\/\/([a-z0-9]+)\.(?:api|stt|tts)/)?.[1]||t).replace(/[^a-z0-9]/g,'')};
/* what exactly is wrong with the Microsoft side: '' when it works */
const earCheck=async()=>{const k=get('az'),g=get('rg'),n=k.length;if(!k)return'none';
 const hit=async r=>{for(let i=0;;i++){const c=new AbortController(),z=setTimeout(()=>c.abort(),8000);try{return(await fetch(`https://${r}.api.cognitive.microsoft.com/sts/v1.0/issueToken`,{method:'POST',signal:c.signal,headers:{'Ocp-Apim-Subscription-Key':k}})).status}catch{if(i)return 0}finally{clearTimeout(z)}}};
 if(/^AIza|^AQ\./.test(k))return'That looks like your Gemini key. The Azure one goes here.';
 let a=g?await hit(g):0;if(a!==200&&g!=='germanywestcentral'&&await hit('germanywestcentral')===200){put('rg','germanywestcentral');a=200}
 if(a===200)return'';if(a===401||a===403)return n!==84&&n!==32?`The key here is ${n} characters, but it should be 84, so part of it is missing or extra. Clear the box and paste it again.`:'Microsoft says this isn’t the right key for that region. Clear both boxes and enter them again.';
 if(a===429)return'The key is right, but the free limit is used up for now.';
 return navigator.onLine===false?'You’re offline.':`Couldn’t reach Microsoft from this device. The region should be germanywestcentral${g&&g!=='germanywestcentral'?', and yours says '+g:''}. If it is, turn off any VPN or content blocker, or try another network.`};
const x=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
/* one audio element, unlocked by the first touch, so a phone lets it speak later on its own */
const au=new Audio();let stopNow=null,gen=0;
addEventListener('pointerdown',()=>{if(!au.src){au.src='en/hush.mp3';au.play().catch(()=>{})}},{once:true,capture:true});
/* two Tunisian voices for three friends, so each gets a pitch and pace of their own, moved a little by the mood */
const tone=o=>{const[p,s]=({airy:[5,6],rounded:[0,5],glassy:[-6,-3]})[o.voice]||[0,0],m=({happy:[4,4],surprised:[8,5],sad:[-5,-9],angry:[2,7],whisper:[-3,-8]})[o.mood]||[0,0];return{p:p+m[0],s:s+m[1]}};
const make=(text,voice,rate,tn={p:0,s:0})=>new Promise((ok,no)=>{const c=conf();c.speechSynthesisOutputFormat=S().SpeechSynthesisOutputFormat.Audio24Khz48KBitRateMonoMp3;const s=new(S().SpeechSynthesizer)(c,null);
 const l=voice.slice(0,5);s.speakSsmlAsync(`<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${l}"><voice name="${voice}"><prosody pitch="${tn.p>=0?'+':''}${tn.p}%" rate="${Math.round((rate-1)*100)+tn.s}%">${x(text)}</prosody></voice></speak>`,r=>{s.close();r.reason===S().ResultReason.SynthesizingAudioCompleted?ok(new Blob([r.audioData],{type:'audio/mpeg'})):no({code:'voice',detail:r.errorDetails})},e=>{s.close();no({code:'voice',detail:String(e)})})});
/* Tapra: voices made in Tunisia for Derja mixed with French, with a mood for each line */
const MOOD=['happy','sad','angry','surprised','whisper'];
/* Tapra takes one request at a time, so they wait their turn; one that is no longer needed is dropped before it costs anything */
let lane=Promise.resolve();const tapra=(t,who,rate,mood,skip)=>{const p=lane.then(async()=>{for(let i=0;;i++){if(skip?.())throw{code:'stopped',why:'stopped'};try{return await tapra1(t,who,rate,mood)}catch(e){if(e.why!=='busy'||e.status===503||i>2)throw e;await new Promise(r=>setTimeout(r,350*(i+1)))}}});lane=p.catch(()=>{});return p};
const tapra1=async(t,who,rate,mood)=>{const f=new FormData(),o={input:t,model:'tapra-speak-flash-v1',language:'aeb',voice:({waiter:'hamza',driver:'karim',seller:'walid',aunt:'zeineb',organiser:'mehdi',passer:'sarra'})[who]||(who==='glassy'?get('vm')||'mariem':who==='rounded'?get('vy')||'anis':get('vi')||'ines'),style:'conversation',response_format:'mp3',speed:String(rate)};if(MOOD.includes(mood))o.emotion=mood;for(const k in o)f.append(k,o[k]);
 let r;try{r=await fetch(get('rl')||'https://bab-tounsi-voice.ibrahim12ahmed12.workers.dev/',{method:'POST',headers:{Authorization:'Bearer '+get('tp')},body:f})}catch(e){throw{code:'tapra',why:'network'}}
 if(!r.ok)throw{code:'tapra',why:r.status===402?'empty':r.status===401||r.status===403?'key':'busy',status:r.status};const b=r.headers.get('x-tapra-balance-tnd');if(b)put('bal',b);return new Blob([await r.arrayBuffer()],{type:'audio/mpeg'})};
let tapOff=0;const kept=new Map();
const plan=(t,o)=>{const L=/^(ar|fr|en)/.exec(o.language||'ar')?.[0]||'ar',v=VO[L][o.voice]||VO[L][/waiter|driver|seller|organiser/.test(o.voice)?'rounded':'airy'],r=o.rate||1,T=(L==='ar'||o.voice)&&get('tp');return{L,v,r,T,k:(T?'t'+(o.voice||'')+get('vi')+get('vy')+get('vm')+(o.mood||''):'')+v+(o.voice||'')+(o.say||'')+r+t}};
/* each line is made once; the next speaker's line is made while the first is still talking */
const line=(t,o)=>{const{L,v,r,T,k}=plan(t,o);if(kept.has(k))return kept.get(k);
 const p=(async()=>{const box=T&&!o.strict&&window.caches?await caches.open('bt-voices').catch(()=>null):null,at='https://bt.local/'+encodeURIComponent(k).slice(0,1500),old=await box?.match(at).catch(()=>null);if(old)return old.blob();
  if(T&&(o.strict||tapOff<Date.now()))try{const b=await tapra(t,o.voice,r,o.mood);if(box&&t.length<220)box.put(at,new Response(b)).then(async()=>{const q=await box.keys();for(const x of q.slice(0,Math.max(0,q.length-400)))box.delete(x)}).catch(()=>{});BT.down='';return b}catch(e){BT.down=e.why;if(o.strict||e.why==='empty'||e.why==='key')throw{code:'tapra',why:e.why};tapOff=Date.now()+120000}
  if(T)kept.delete(k);if(window.LIVE?.ok()&&(L==='ar'||o.voice))try{const b=await LIVE.read(t,{...o,rate:r});BT.sub='Google';return b}catch{}
  BT.sub='Microsoft';return make(L==='ar'?say4(o.say||t):t,v,r,tone(o))})();kept.set(k,p);p.catch(()=>kept.delete(k));if(kept.size>120)kept.delete(kept.keys().next().value);return p};
const tts={ready:(t,o={})=>{if(t.trim())line(t,o).catch(()=>{})},async speak(t,o={}){tts.stop();if(!t.trim())return;const id=gen,pl=plan(t,o);
  if(!o.strict&&!kept.has(pl.k)&&window.LIVE?.ok()&&(pl.L==='ar'||o.voice)&&!(pl.T&&await tapraUp())){if(id!==gen)throw{code:'stopped'};if(pl.T)BT.down='busy';BT.sub='Google';try{const w=await LIVE.aloud(t,{...o,rate:pl.r});kept.set(pl.k,Promise.resolve(w));return}catch(e){if(id!==gen||e?.why==='stopped')throw{code:'stopped'}}}
  const b=await line(t,o);if(id!==gen)throw{code:'stopped'};
  const u=URL.createObjectURL(b);await new Promise((ok,no)=>{const end=f=>{stopNow=null;au.onended=au.onerror=null;URL.revokeObjectURL(u);f()};stopNow=()=>end(()=>no({code:'stopped'}));au.onended=()=>end(ok);au.onerror=()=>end(()=>no({code:'voice'}));au.src=u;window.LIVE?.hear?.(b,au,u);au.play().catch(()=>end(()=>no({code:'voice'})))})},
 stop(){gen++;window.LIVE?.hush();if(stopNow){au.pause();stopNow()}}};
/* the same shape as the browser's own listener, but it understands Tunisian, and notices when he switches to French or English */
/* Two listeners on one microphone: one only knows Tunisian, the other French and English. Whoever answers gets both
   guesses and decides from the conversation. One listener choosing the language itself turned "labes" into "bas". */
class Ear{start(){this.go().catch(e=>{this.onerror?.({error:/permission|notallowed|denied/i.test(e.name+e.message)?'not-allowed':'network',detail:String(e)});this.onend?.()})}
 async go(){const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});let done=false,ar='',ot='',left=2,z;
  if(this.dead){stream.getTracks().forEach(t=>t.stop());return}
  const R=S().SpeechRecognizer,all=[],shut=()=>{if(done)return;done=true;clearTimeout(z);all.forEach(r=>{try{r.close()}catch{}});stream.getTracks().forEach(t=>t.stop());this.other=ot;if(ar)this.emit(ar,true);this.onend?.()};this.end=shut;
  const mk=(langs)=>{const c=conf();c.setProperty(S().PropertyId.SpeechServiceConnection_InitialSilenceTimeoutMs,'12000');c.setProperty(S().PropertyId.Speech_SegmentationSilenceTimeoutMs,'1300');const a=S().AudioConfig.fromStreamInput(stream.clone());let r;
   if(langs.length>1)r=R.FromConfig(c,S().AutoDetectSourceLanguageConfig.fromLanguages(langs),a);else{c.speechRecognitionLanguage=langs[0];r=new R(c,a)}all.push(r);
   if(langs[0]==='ar-TN'&&S().PhraseListGrammar)try{const g=S().PhraseListGrammar.fromRecognizer(r);['لاباس','عسلامة','شنوّة','برشا','توّة','نحب','يعيّشك','باهي','ماشي','الدار','القهوة','تاعب','غدوة','البارح','ما فهمتش'].forEach(w=>g.addPhrase(w))}catch{}
   return r};
  const fin=()=>{if(!--left)shut();else{clearTimeout(z);z=setTimeout(shut,900)}};
  const t=mk(['ar-TN']),f=mk(['fr-FR','en-GB']);
  t.recognizing=(_,e)=>{if(!done&&e.result.text)this.emit(e.result.text,false)};
  t.canceled=(_,e)=>{if(!done&&e.reason===S().CancellationReason.Error){this.onerror?.({error:'network',detail:e.errorDetails});shut()}};f.canceled=()=>{};
  t.recognizeOnceAsync(x=>{ar=x.text||'';fin()},()=>fin());f.recognizeOnceAsync(x=>{ot=x.text||'';fin()},()=>fin())}
 emit(t,f){const z=[{transcript:t}];z.isFinal=f;this.onresult?.({results:[z]})}
 stop(){this.dead=true;this.end?.()}abort(){this.dead=true;this.onresult=this.onend=this.onerror=null;this.end?.()}}
/* with a Claude key, nothing is sent to Google */
const claude=async(m,o)=>{let r;try{r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',signal:o.signal,headers:{'content-type':'application/json','x-api-key':get('cl'),'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:'claude-sonnet-5-6',max_tokens:1500,messages:m.map((x,i)=>i||typeof x.content!=='string'?x:{...x,content:[{type:'text',text:x.content,cache_control:{type:'ephemeral'}}]})})})}catch(e){if(e.name==='AbortError')throw e;throw{code:'network'}}
 if(!r.ok){const t=await r.text();throw{code:r.status===401||r.status===403?'key':/credit/i.test(t)?'credit':r.status===429||r.status===529?'rate_limited':'network'}}
 const j=await r.json(),t=(j.content||[]).filter(b=>b.type==='text').map(b=>b.text).join('');if(!t)throw{code:'shape'};return{text:t}};
const MODELS=['gemini-3.8-flash','gemini-3.6-flash','gemini-3.5-flash-lite','gemini-3.1-flash-lite'];
/* a busy model is skipped for ten minutes, so only one reply is ever slow */
const rest={};
/* the better model gets a few seconds; the quick one is already working beside it, so a slow day at Google is never his problem */
const sample=async(input,o={})=>{if(o.lite||BT.brain()==='claude'||MODELS.filter(x=>!/lite/.test(x)).every(x=>rest[x]>Date.now()))return sample1(input,BT.brain()==='claude'?o:{...o,lite:true});const small=sample1(input,{...o,lite:true}),big=sample1(input,o);small.catch(()=>{});big.catch(()=>{});try{return await Promise.race([big,new Promise((_,no)=>setTimeout(()=>no(0),o.fast?4000:6500))])}catch{return small.catch(()=>big)}};
const sample1=async(input,o={})=>{const m=typeof input==='string'?[{role:'user',content:input}]:input;let last={code:'network'};
 if(BT.brain()==='claude')return claude(m,o);
 for(const id of o.lite?[...MODELS].reverse():MODELS){const lite=/lite/.test(id);if(!lite&&rest[id]>Date.now())continue;let r;const c=new AbortController(),z=setTimeout(()=>c.abort(),lite?20000:6000),x=()=>c.abort();o.signal?.addEventListener('abort',x);try{r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${id}:generateContent`,{method:'POST',signal:c.signal,headers:{'content-type':'application/json','x-goog-api-key':get('gm')},body:JSON.stringify({contents:m.map(q=>({role:q.role==='assistant'?'model':'user',parts:[{text:q.content}]})),generationConfig:{responseMimeType:'application/json',temperature:o.fast?.4:.9,...(lite?{thinkingConfig:{thinkingLevel:'minimal'}}:{})}})})}catch(e){if(o.signal?.aborted)throw e;rest[id]=Date.now()+6e5;last={code:'network'};continue}finally{clearTimeout(z);o.signal?.removeEventListener('abort',x)}
  if(r.status>=500||r.status===429)rest[id]=Date.now()+6e5;
  if(r.ok){const j=await r.json(),t=(j.candidates?.[0]?.content?.parts||[]).filter(p=>!p.thought).map(p=>p.text||'').join('');if(!t)throw{code:'shape'};return{text:t}}
  if(r.status===400||r.status===401||r.status===403){const t=await r.text();if(/api key|permission/i.test(t))throw{code:'key'};last={code:'network'};continue}last={code:r.status===429?'rate_limited':'network'}}throw last};
/* the same, read as it is being written, so the first part can be used before the last is done */
const flow=async(text,part)=>{if(BT.brain()==='claude')return(await sample(text,{fast:true})).text;const c=new AbortController(),z=setTimeout(()=>c.abort(),12000);let all='';try{const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:streamGenerateContent?alt=sse',{method:'POST',signal:c.signal,headers:{'content-type':'application/json','x-goog-api-key':get('gm')},body:JSON.stringify({contents:[{role:'user',parts:[{text}]}],generationConfig:{responseMimeType:'application/json',temperature:.7,thinkingConfig:{thinkingLevel:'minimal'}}})});if(!r.ok||!r.body)throw 0;
  const rd=r.body.getReader(),d=new TextDecoder();let b='';for(;;){const{done,value}=await rd.read();if(done)break;b+=d.decode(value,{stream:true});let i;while((i=b.search(/\r?\n/))>=0){const l=b.slice(0,i);b=b.slice(i+1);if(!l.startsWith('data:'))continue;try{all+=(JSON.parse(l.slice(5)).candidates?.[0]?.content?.parts||[]).filter(p=>!p.thought).map(p=>p.text||'').join('')}catch{}part(all)}}if(!all)throw 0;return all}catch{const t=(await sample(text,{lite:true,fast:true})).text;part(t);return t}finally{clearTimeout(z)}};
/* listens to one recording and answers about it */
const hear=async(blob,text)=>{const u=new Uint8Array(await blob.arrayBuffer());let b='';for(let i=0;i<u.length;i+=8192)b+=String.fromCharCode(...u.subarray(i,i+8192));const data=btoa(b);let last={code:'network'};
 const one=async(id,ms)=>{const lite=/lite/.test(id),c=new AbortController(),z=setTimeout(()=>c.abort(),ms);try{const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${id}:generateContent`,{method:'POST',signal:c.signal,headers:{'content-type':'application/json','x-goog-api-key':get('gm')},body:JSON.stringify({contents:[{role:'user',parts:[{inlineData:{mimeType:'audio/wav',data}},{text}]}],generationConfig:{responseMimeType:'application/json',...(lite?{temperature:.3,thinkingConfig:{thinkingLevel:'minimal'}}:{})}})});if(r.ok){const j=await r.json(),t=(j.candidates?.[0]?.content?.parts||[]).filter(p=>!p.thought).map(p=>p.text||'').join('');if(t)return t;throw{code:'shape'}}if(!lite)rest[id]=Date.now()+6e5;throw{code:r.status===429?'rate_limited':/^40[013]$/.test(r.status)&&/api key|permission/i.test(await r.text())?'key':'network'}}catch(e){if(!e?.code||typeof e.code!=='string'){if(!lite)rest[id]=Date.now()+6e5;throw{code:'network'}}throw e}finally{clearTimeout(z)}};
 /* the better model is asked first but only gets a few seconds; the quick one is already working beside it */
 const B='gemini-3.8-flash',small=one('gemini-3.1-flash-lite',12000).catch(()=>one('gemini-3.5-flash-lite',15000));small.catch(()=>{});if(rest[B]>Date.now())return small;
 const big=one(B,20000);big.catch(()=>{});try{return await Promise.race([big,new Promise((_,no)=>setTimeout(()=>no(0),6000))])}catch{return small.catch(()=>big)}};
/* Tapra's prices are in dinars; he thinks in Canadian dollars. The rate is looked up once a day */
let fx=.462;try{const j=JSON.parse(get('fx')||'null');if(j&&Date.now()-j.t<2592e6)fx=j.r;if(!j||Date.now()-j.t>864e5)fetch('https://open.er-api.com/v6/latest/TND').then(r=>r.json()).then(j=>{const r=j.rates?.CAD;if(r>.2&&r<1){fx=r;put('fx',JSON.stringify({r,t:Date.now()}))}}).catch(()=>{})}catch{}
const cad=t=>'$'+(t*fx).toFixed(2);
const db={doc:()=>({async get(){const t=get('mem');return{exists:!!t,data:()=>JSON.parse(t)}},async set(d){put('mem',JSON.stringify(d))}})};
/* is Tapra back? One tiny word, asked at most every ten minutes, and right when the app opens so a call never waits for it */
let tq=null,tqAt=0;const tapraUp=()=>{if(!get('tp'))return Promise.resolve(false);if(!tq||Date.now()-tqAt>6e5){tqAt=Date.now();tq=Promise.race([tapra('آه','airy',1,'').then(()=>{tapOff=0;return true},()=>false),new Promise(r=>setTimeout(()=>r(false),6000))])}return tq};
const tapraSay=async(t,v,skip)=>{try{return await tapra(t,v,1,'',skip)}catch(e){if(e.why==='stopped')throw e;BT.down=e.why;tq=Promise.resolve(false);tqAt=Date.now();throw e}};
if(get('tp'))setTimeout(tapraUp,800);
window.BT={hear,cad,rate:()=>fx,clip:line,flow,tidyKey,tidyRegion,earCheck,brainReady:()=>!!(get('gm')||get('cl')),tapraUp,tapraSay,brain:()=>get('cl')&&(get('br')!=='gemini'||!get('gm'))?'claude':'gemini',ready,get,put,make,sample,VO};window.SpeechRecognition=Ear;window.claude={use:async n=>({tts,sample,db})[n]||null};
}
