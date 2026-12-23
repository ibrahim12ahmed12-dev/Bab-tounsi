/* Gives the app its ears and Tunisian voices (Azure Speech), its replies (Claude or Gemini) and its memory (this phone).
   No keys are in this file: they are typed on the phone and stay in its browser storage. */
{
const S=()=>window.SpeechSDK,get=k=>{try{return localStorage['bt-'+k]||''}catch{return''}},put=(k,v)=>{try{localStorage['bt-'+k]=v}catch{}};
const ready=()=>!!(get('az')&&get('rg')&&(get('cl')||get('gm')));
const VO={ar:{airy:'ar-TN-ReemNeural',rounded:'ar-TN-HediNeural',glassy:'ar-TN-ReemNeural'},en:{rounded:'en-GB-RyanNeural',airy:'en-GB-SoniaNeural',glassy:'en-GB-LibbyNeural'},fr:{rounded:'fr-FR-HenriNeural',airy:'fr-FR-DeniseNeural',glassy:'fr-FR-BrigitteNeural'}};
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
/* Google's directed voices: the stand-in while Tapra is down. Never used once he has chosen Claude, because then nothing goes to Google. */
const GV={airy:['Leda','A 21-year-old woman from La Marsa, Tunis: quick, curious, teasing.'],rounded:['Puck','A 22-year-old man from Bab Souika, Tunis: relaxed, joking, exaggerating.'],glassy:['Aoede','A 23-year-old woman from Sousse, Tunisia: calm, warm, dry humour.']};
const GL={ar:'On the phone with a close friend, speaking everyday Tunisian Derja with a native Tunisian accent, never formal Arabic; French words said the way Tunisians say them.',en:'On the phone with a close friend, speaking natural British English.',fr:'On the phone with a close friend, speaking natural French with a native French accent.'};
const off={};const google=async(t,who,rate,mood,L)=>{const[n,p]=GV[who]||GV.airy,style=p+' '+GL[L]+(MOOD.includes(mood)?' Mood: '+mood+'.':'')+(rate<.95?' A little slower and clearer than usual.':'');let last;
 for(const m of['gemini-3.8-flash-lite-tts','gemini-3.8-flash-tts']){if(off[m]>Date.now())continue;const c=new AbortController(),z=setTimeout(()=>c.abort(),9000);
  try{const q=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,{method:'POST',signal:c.signal,headers:{'content-type':'application/json','x-goog-api-key':get('gm')},body:JSON.stringify({contents:[{role:'user',parts:[{text:t,speech_metadata:{style}}]}],generationConfig:{responseModalities:['AUDIO'],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:n}}}}})});
   if(!q.ok)throw q.status;const d=(await q.json()).candidates?.[0]?.content?.parts?.find(p=>p.inlineData)?.inlineData;if(!/wav/.test(d?.mimeType||''))throw 0;
   return new Blob([Uint8Array.from(atob(d.data),x=>x.charCodeAt(0))],{type:'audio/wav'})}catch(e){last=e;off[m]=Date.now()+(e===429?120000:30000)}finally{clearTimeout(z)}}throw last};
let tapOff=0;const kept=new Map();
const plan=(t,o)=>{const L=/^(ar|fr|en)/.exec(o.language||'ar')?.[0]||'ar',v=VO[L][o.voice]||VO[L].airy,r=o.rate||1,T=(L==='ar'||o.voice)&&get('tp');return{L,v,r,T,k:(T?'t'+(o.voice||'')+get('vi')+get('vy')+get('vm')+(o.mood||''):'')+v+r+t}};
/* each line is made once; the next speaker's line is made while the first is still talking */
const line=(t,o)=>{const{L,v,r,T,k}=plan(t,o);if(kept.has(k))return kept.get(k);
 const p=(async()=>{if(T&&(o.strict||tapOff<Date.now()))try{const b=await tapra(t,o.voice,r,o.mood);BT.down='';return b}catch(e){BT.down=e.why;if(o.strict||e.why==='empty'||e.why==='key')throw{code:'tapra',why:e.why};tapOff=Date.now()+120000}
  if(T)kept.delete(k);if(o.voice&&get('gm')&&BT.brain()!=='claude')try{const b=await google(t,o.voice,r,o.mood,L);BT.sub='Google';return b}catch{}
  BT.sub='Microsoft';return make(t,v,r)})();kept.set(k,p);p.catch(()=>kept.delete(k));if(kept.size>120)kept.delete(kept.keys().next().value);return p};
const tts={ready:(t,o={})=>{if(t.trim())line(t,o).catch(()=>{})},async speak(t,o={}){tts.stop();if(!t.trim())return;const id=gen,b=await line(t,o);if(id!==gen)throw{code:'stopped'};
  const u=URL.createObjectURL(b);await new Promise((ok,no)=>{const end=f=>{stopNow=null;au.onended=au.onerror=null;URL.revokeObjectURL(u);f()};stopNow=()=>end(()=>no({code:'stopped'}));au.onended=()=>end(ok);au.onerror=()=>end(()=>no({code:'voice'}));au.src=u;au.play().catch(()=>end(()=>no({code:'voice'})))})},
 stop(){gen++;if(stopNow){au.pause();stopNow()}}};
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
const sample=async(input,o={})=>{const m=typeof input==='string'?[{role:'user',content:input}]:input;let last={code:'network'};
 if(BT.brain()==='claude')return claude(m,o);
 for(const id of MODELS){const lite=/lite/.test(id);if(!lite&&rest[id]>Date.now())continue;let r;const c=new AbortController(),z=setTimeout(()=>c.abort(),lite?20000:6000),x=()=>c.abort();o.signal?.addEventListener('abort',x);try{r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${id}:generateContent`,{method:'POST',signal:c.signal,headers:{'content-type':'application/json','x-goog-api-key':get('gm')},body:JSON.stringify({contents:m.map(q=>({role:q.role==='assistant'?'model':'user',parts:[{text:q.content}]})),generationConfig:{responseMimeType:'application/json',temperature:.9}})})}catch(e){if(o.signal?.aborted)throw e;rest[id]=Date.now()+6e5;last={code:'network'};continue}finally{clearTimeout(z);o.signal?.removeEventListener('abort',x)}
  if(r.status>=500||r.status===429)rest[id]=Date.now()+6e5;
  if(r.ok){const j=await r.json(),t=(j.candidates?.[0]?.content?.parts||[]).filter(p=>!p.thought).map(p=>p.text||'').join('');if(!t)throw{code:'shape'};return{text:t}}
  if(r.status===400||r.status===401||r.status===403){const t=await r.text();if(/api key|permission/i.test(t))throw{code:'key'};last={code:'network'};continue}last={code:r.status===429?'rate_limited':'network'}}throw last};
const db={doc:()=>({async get(){const t=get('mem');return{exists:!!t,data:()=>JSON.parse(t)}},async set(d){put('mem',JSON.stringify(d))}})};
window.BT={brain:()=>get('cl')&&(get('br')!=='gemini'||!get('gm'))?'claude':'gemini',ready,get,put,make,sample,VO};window.SpeechRecognition=Ear;window.claude={use:async n=>({tts,sample,db})[n]||null};
}
