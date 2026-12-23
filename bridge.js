/* Gives the app its ears and Tunisian voices (Azure Speech), its replies (Claude or Gemini) and its memory (this phone).
   No keys are in this file: they are typed on the phone and stay in its browser storage. */
{
const S=()=>window.SpeechSDK,get=k=>{try{return localStorage['bt-'+k]||''}catch{return''}},put=(k,v)=>{try{localStorage['bt-'+k]=v}catch{}};
const ready=()=>!!(get('az')&&get('rg')&&(get('cl')||get('gm')));
const VO={ar:{airy:'ar-TN-ReemNeural',rounded:'ar-TN-HediNeural',glassy:'ar-TN-ReemNeural'},en:'en-GB-RyanNeural',fr:'fr-FR-HenriNeural'};
const conf=()=>S().SpeechConfig.fromSubscription(get('az'),get('rg'));
const x=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
/* one audio element, unlocked by the first touch, so a phone lets it speak later on its own */
const au=new Audio();let stopNow=null,gen=0;
addEventListener('pointerdown',()=>{if(!au.src){au.src='en/hush.mp3';au.play().catch(()=>{})}},{once:true,capture:true});
const make=(text,voice,rate)=>new Promise((ok,no)=>{const c=conf();c.speechSynthesisOutputFormat=S().SpeechSynthesisOutputFormat.Audio24Khz48KBitRateMonoMp3;const s=new(S().SpeechSynthesizer)(c,null);
 const l=voice.slice(0,5);s.speakSsmlAsync(`<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${l}"><voice name="${voice}"><prosody rate="${Math.round((rate-1)*100)}%">${x(text)}</prosody></voice></speak>`,r=>{s.close();r.reason===S().ResultReason.SynthesizingAudioCompleted?ok(new Blob([r.audioData],{type:'audio/mpeg'})):no({code:'voice',detail:r.errorDetails})},e=>{s.close();no({code:'voice',detail:String(e)})})});
/* Tapra: voices made in Tunisia for Derja mixed with French, with a mood for each line */
const MOOD=['happy','sad','angry','surprised','whisper'];
const tapra=async(t,who,rate,mood)=>{const f=new FormData(),o={input:t,model:'tapra-speak-flash-v1',language:'aeb',voice:who==='glassy'?get('vm')||'mariem':who==='rounded'?get('vy')||'anis':get('vi')||'ines',style:'conversation',response_format:'mp3',speed:String(rate)};if(MOOD.includes(mood))o.emotion=mood;for(const k in o)f.append(k,o[k]);
 let r;try{r=await fetch(get('rl')||'https://bab-tounsi-voice.ibrahim12ahmed12.workers.dev/',{method:'POST',headers:{Authorization:'Bearer '+get('tp')},body:f})}catch(e){throw{code:'tapra',why:'network'}}
 if(!r.ok)throw{code:'tapra',why:r.status===402?'empty':r.status===401||r.status===403?'key':'busy'};const b=r.headers.get('x-tapra-balance-tnd');if(b)put('bal',b);return new Blob([await r.arrayBuffer()],{type:'audio/mpeg'})};
const kept=new Map();
const plan=(t,o)=>{const L=/^(ar|fr|en)/.exec(o.language||'ar')?.[0]||'ar',v=L==='ar'?VO.ar[o.voice]||VO.ar.airy:VO[L],r=o.rate||1,T=L==='ar'&&get('tp');return{v,r,T,k:(T?'t'+(o.voice||'')+get('vi')+get('vy')+get('vm')+(o.mood||''):'')+v+r+t}};
/* each line is made once; the next speaker's line is made while the first is still talking */
const line=(t,o)=>{const{v,r,T,k}=plan(t,o);if(kept.has(k))return kept.get(k);
 const p=(async()=>{if(T)try{const b=await tapra(t,o.voice,r,o.mood);BT.down='';return b}catch(e){BT.down=e.why;kept.delete(k);if(o.strict||e.why==='empty'||e.why==='key')throw{code:'tapra',why:e.why}}return make(t,v,r)})();kept.set(k,p);p.catch(()=>kept.delete(k));if(kept.size>120)kept.delete(kept.keys().next().value);return p};
const tts={ready:(t,o={})=>{if(t.trim())line(t,o).catch(()=>{})},async speak(t,o={}){tts.stop();if(!t.trim())return;const id=gen,b=await line(t,o);if(id!==gen)throw{code:'stopped'};
  const u=URL.createObjectURL(b);await new Promise((ok,no)=>{const end=f=>{stopNow=null;au.onended=au.onerror=null;URL.revokeObjectURL(u);f()};stopNow=()=>end(()=>no({code:'stopped'}));au.onended=()=>end(ok);au.onerror=()=>end(()=>no({code:'voice'}));au.src=u;au.play().catch(()=>end(()=>no({code:'voice'})))})},
 stop(){gen++;if(stopNow){au.pause();stopNow()}}};
/* the same shape as the browser's own listener, but it understands Tunisian, and notices when he switches to French or English */
let mix=true;/* if Azure won't tell three languages apart with Tunisian among them, listen for Tunisian alone */
class Ear{start(){const c=conf();c.setProperty(S().PropertyId.SpeechServiceConnection_InitialSilenceTimeoutMs,'12000');c.setProperty(S().PropertyId.Speech_SegmentationSilenceTimeoutMs,'1600');
  const a=S().AudioConfig.fromDefaultMicrophoneInput(),R=S().SpeechRecognizer,many=mix&&S().AutoDetectSourceLanguageConfig.fromLanguages(['ar-TN','fr-FR','en-GB']);if(!many)c.speechRecognitionLanguage=this.lang||'ar-TN';const r=this.r=many?R.FromConfig(c,many,a):new R(c,a);let done=false;
  const out=(t,f)=>{const z=[{transcript:t}];z.isFinal=f;this.onresult?.({results:[z]})},end=()=>{if(done)return;done=true;try{r.close()}catch{}this.onend?.()};this.end=end;
  r.recognizing=(_,e)=>{if(!done&&e.result.text)out(e.result.text,false)};r.canceled=(_,e)=>{if(done)return;const mic=/permission|notallowed|microphone/i.test(e.errorDetails||'');if(e.reason===S().CancellationReason.Error&&many&&!mic&&!/401|403|key|quota/i.test(e.errorDetails||'')){mix=false;done=true;try{r.close()}catch{}window.BT.solo?.();return this.start()}if(e.reason===S().CancellationReason.Error)this.onerror?.({error:/permission|notallowed|microphone/i.test(e.errorDetails||'')?'not-allowed':'network',detail:e.errorDetails});end()};
  r.recognizeOnceAsync(x=>{if(!done&&x.text)out(x.text,true);end()},e=>{if(!done)this.onerror?.({error:/permission|notallowed|microphone/i.test(String(e))?'not-allowed':'network',detail:String(e)});end()})}
 stop(){this.end?.()}abort(){this.end?.()}}
/* with a Claude key, nothing is sent to Google */
const claude=async(m,o)=>{let r;try{r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',signal:o.signal,headers:{'content-type':'application/json','x-api-key':get('cl'),'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:'claude-sonnet-5-6',max_tokens:1500,messages:m})})}catch(e){if(e.name==='AbortError')throw e;throw{code:'network'}}
 if(!r.ok){const t=await r.text();throw{code:r.status===401||r.status===403?'key':/credit/i.test(t)?'credit':r.status===429||r.status===529?'rate_limited':'network'}}
 const j=await r.json(),t=(j.content||[]).filter(b=>b.type==='text').map(b=>b.text).join('');if(!t)throw{code:'shape'};return{text:t}};
const MODELS=['gemini-3.8-flash','gemini-3.6-flash','gemini-3.5-flash-lite','gemini-3.1-flash-lite'];
/* a busy model is skipped for ten minutes, so only one reply is ever slow */
const rest={};
const sample=async(input,o={})=>{const m=typeof input==='string'?[{role:'user',content:input}]:input;let last={code:'network'};
 if(BT.brain()==='claude')return claude(m,o);
 for(const id of MODELS){const lite=/lite/.test(id);if(!lite&&rest[id]>Date.now())continue;let r;const c=new AbortController(),z=setTimeout(()=>c.abort(),lite?20000:6000),x=()=>c.abort();o.signal?.addEventListener('abort',x);try{r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${id}:generateContent`,{method:'POST',signal:c.signal,headers:{'content-type':'application/json','x-goog-api-key':get('gm')},body:JSON.stringify({contents:m.map(q=>({role:q.role==='assistant'?'model':'user',parts:[{text:q.content}]})),generationConfig:{responseMimeType:'application/json',temperature:.9}})})}catch(e){if(o.signal?.aborted)throw e;rest[id]=Date.now()+6e5;last={code:'network'};continue}finally{clearTimeout(z);o.signal?.removeEventListener('abort',x)}
  if(r.status>=500||r.status===429)rest[id]=Date.now()+6e5;
  if(r.ok){const j=await r.json(),t=(j.candidates?.[0]?.content?.parts||[]).filter(p=>!p.thought).map(p=>p.text||'').join('');if(!t)throw{code:'shape'};return{text:t}}
  if(r.status===400||r.status===401||r.status===403){const t=await r.text();if(/api key|permission/i.test(t))throw{code:'key'};last={code:'network'};continue}last={code:r.status===429?'rate_limited':'network'}}throw last};
const db={doc:()=>({async get(){const t=get('mem');return{exists:!!t,data:()=>JSON.parse(t)}},async set(d){put('mem',JSON.stringify(d))}})};
window.BT={brain:()=>get('cl')&&(get('br')!=='gemini'||!get('gm'))?'claude':'gemini',ready,get,put,make,sample,VO};window.SpeechRecognition=Ear;window.claude={use:async n=>({tts,sample,db})[n]||null};
}
