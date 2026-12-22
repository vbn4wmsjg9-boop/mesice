// Měsíček – promítání obrázků na monitor podle čtení na mobilu.
// Monitor (počítač) otevře stránku s ?platno a ukáže kód. Mobil se ke kódu připojí
// a posílá jen to, kterou pohádku čte a u kterého slova je. Obrázky si monitor kreslí sám.
(()=>{
const PREFIX='mesicek-tv-';
const isScreen=/[?&]platno\b/.test(location.search)||/platno/.test(location.hash);
let libP=null;
function lib(){return libP||(libP=new Promise((res,rej)=>{if(window.Peer)return res(window.Peer);const s=document.createElement('script');s.src='peerjs.min.js';
  s.onload=()=>window.Peer?res(window.Peer):rej(new Error('lib'));s.onerror=()=>{libP=null;rej(new Error('lib'))};document.head.appendChild(s)}))}
const popts=()=>Object.assign({debug:0},window.MESICEK_PEER||{});
const css=(s)=>{const st=document.createElement('style');st.textContent=s;document.head.appendChild(st)};

/* ================= MONITOR ================= */
function screen(){
  css(`body.tvmode>*:not(#tv){display:none!important}
#tv{position:fixed;inset:0;background:#0b1512;color:#f3ecdc;font:20px/1.5 Nunito,system-ui,sans-serif;overflow:hidden;cursor:default}
#tv.idle{cursor:none}
.tvL{position:absolute;inset:0;opacity:0;transition:opacity 2.6s ease}
.tvL.tvOn{opacity:1}
.tvL svg{width:100%;height:100%;display:block}
.tvL.tvOn svg{animation:tvDrift 48s ease-in-out infinite alternate}
@keyframes tvDrift{from{transform:scale(1)}to{transform:scale(1.06) translate(-1%,-1%)}}
.tvL .ch{animation:tvBob 4s ease-in-out infinite}
@keyframes tvBob{50%{transform:translateY(-2px)}}
@media (prefers-reduced-motion:reduce){.tvL.tvOn svg,.tvL .ch{animation:none}}
.tvDim{position:absolute;inset:0;background:#000;pointer-events:none;transition:opacity 1.5s;opacity:0}
.tvInfo{position:absolute;inset:0;display:grid;place-items:center;text-align:center;background:radial-gradient(circle at 50% 40%,#1f4d43,#0b1512 70%);transition:opacity 1.2s}
.tvInfo.hide{opacity:0;pointer-events:none}
.tvInfo h1{font-family:Fredoka,Nunito,sans-serif;font-size:64px;margin:.2em 0 0;color:#f6dc8c}
.tvInfo p{margin:.5em auto;max-width:34em;opacity:.9}
.tvCode{font:700 120px/1.1 Fredoka,Nunito,sans-serif;letter-spacing:.12em;color:#fff;margin:.2em 0}
.tvPair{display:flex;gap:56px;align-items:center;justify-content:center;flex-wrap:wrap}
.tvQr{background:#fff;padding:12px;border-radius:18px;line-height:0}
.tvQr:empty{display:none}
.tvQr svg{width:220px;height:220px}
.tvOr{font-size:18px;opacity:.75;max-width:17em;margin:0 auto}
.tvMsg{min-height:1.6em;color:#f6dc8c}
.tvBtns{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:18px}
#tv button{font:inherit;font-size:18px;border:0;border-radius:999px;padding:12px 22px;background:#f3ecdc;color:#1f4d43;cursor:pointer}
#tv button.g{background:transparent;color:#f3ecdc;box-shadow:inset 0 0 0 2px #ffffff55}
.tvTitle{position:absolute;left:0;right:0;bottom:8%;text-align:center;font:600 52px/1.2 Fredoka,Nunito,sans-serif;color:#fff;text-shadow:0 2px 18px #000a;opacity:0;transition:opacity 1.5s;pointer-events:none;padding:0 5%}
.tvTitle.tvOn{opacity:1}
.tvBar{position:absolute;left:0;right:0;bottom:0;height:5px;background:#ffffff14}
.tvBar i{display:block;height:100%;width:0;background:#f6dc8c88;transition:width 1.2s}
.tvTools{position:absolute;top:14px;right:14px;display:flex;gap:8px;opacity:0;transition:opacity .4s}
#tv:not(.idle) .tvTools{opacity:1}
.tvConn{position:absolute;top:16px;left:18px;font-size:15px;opacity:.55}
#tv.idle .tvConn{opacity:0}
.tvInfo:not(.hide)~.tvTools{display:none}
.tvSky{position:absolute;inset:0;background:linear-gradient(#060d1c,#13233d 60%,#1d3047);opacity:0;transition:opacity 4s ease}
.tvSky.tvOn{opacity:1}
.tvSky svg{width:100%;height:100%;display:block}
.tvSky .st{animation:tvTw 5s ease-in-out infinite}
@keyframes tvTw{50%{opacity:.25}}
.tvSky .mn{animation:tvMoon 9s ease-in-out infinite;transform-origin:center;transform-box:fill-box}
@keyframes tvMoon{50%{transform:translateY(-6px)}}
@media (prefers-reduced-motion:reduce){.tvSky .st,.tvSky .mn{animation:none}}
.tvSnd{position:absolute;left:50%;bottom:28px;transform:translateX(-50%);background:#f3ecdc;color:#1f4d43;border-radius:999px;padding:12px 24px;font-weight:700;box-shadow:0 4px 24px #0008;z-index:3}
.tvSnd[hidden]{display:none}`);
  document.body.classList.add('tvmode');
  const moon='<svg width="110" height="110" viewBox="0 0 46 46" aria-hidden="true"><defs><mask id="tvcr"><rect width="46" height="46" fill="#fff"/><circle cx="29" cy="18" r="14" fill="#000"/></mask></defs><circle cx="21" cy="25" r="17" fill="#f6dc8c" mask="url(#tvcr)"/><path d="M8.5 24.5q3 3 6 0" stroke="#1f4d43" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>';
  const tv=document.createElement('div');tv.id='tv';
  tv.innerHTML=`<div class="tvL"></div><div class="tvL"></div><div class="tvSky"></div><div class="tvDim"></div>
<div class="tvTitle"></div><div class="tvSnd" hidden>Klikni myší kamkoli, aby zvuky hrály z počítače</div><div class="tvBar"><i></i></div><div class="tvConn"></div>
<div class="tvInfo"><div>${moon}<h1>Měsíček</h1><p class="tvLead">Připravuji kód…</p><div class="tvPair"><div class="tvQr"></div><div><div class="tvCode">&nbsp;</div><div class="tvOr tvHow"></div></div></div><p class="tvMsg"></p>
<div class="tvBtns"><button class="tvFs">Celá obrazovka</button><button class="g tvBack">Zpět do knihovny</button></div></div></div>
<div class="tvTools"><button class="g tvFs">Celá obrazovka</button><button class="g tvDark">Ztlumit obraz</button></div>`;
  document.body.appendChild(tv);
  const q=s=>tv.querySelector(s),L=[...tv.querySelectorAll('.tvL')];
  const info=q('.tvInfo'),lead=q('.tvLead'),codeEl=q('.tvCode'),msg=q('.tvMsg'),title=q('.tvTitle'),bar=q('.tvBar i'),connEl=q('.tvConn'),dim=q('.tvDim');
  const SC=window.USACEK_SCENES;
  let peer=null,conn=null,code='',story=null,curSpec=null,front=0,titleT=0,idleT=0,dimOn=false,wake=null;
  tv.querySelectorAll('.tvFs').forEach(b=>b.onclick=()=>{try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}catch(e){}});
  q('.tvBack').onclick=()=>{location.href=location.pathname};
  q('.tvDark').onclick=()=>{dimOn=!dimOn;dim.style.opacity=dimOn?.45:0;q('.tvDark').textContent=dimOn?'Rozjasnit obraz':'Ztlumit obraz'};
  const poke=()=>{tv.classList.remove('idle');clearTimeout(idleT);idleT=setTimeout(()=>tv.classList.add('idle'),3000);keepAwake()};
  addEventListener('mousemove',poke);addEventListener('keydown',poke);poke();
  async function keepAwake(){try{if(navigator.wakeLock&&!wake){wake=await navigator.wakeLock.request('screen');wake.addEventListener('release',()=>{wake=null})}}catch(e){}}
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')keepAwake()});

  function showInfo(on,text){info.classList.toggle('hide',!on);if(text!=null)msg.textContent=text}
  function show(spec){if(!spec||spec===curSpec)return;curSpec=spec;const nx=L[1-front];
    nx.innerHTML=SC.scene(spec).replace('<svg ','<svg preserveAspectRatio="xMidYMid slice" ');
    nx.classList.add('tvOn');L[front].classList.remove('tvOn');front=1-front}
  function sceneAt(p){if(!story||!story.sc||!story.sc.length)return null;let s=story.sc[0][1];for(const [i,spec] of story.sc){if(i<=p)s=spec;else break}return s}
  function setPos(p){if(!story)return;show(sceneAt(p));bar.style.width=(story.n?Math.min(1,p/story.n)*100:0)+'%'}
  function flashTitle(t){title.textContent=t;title.classList.add('tvOn');clearTimeout(titleT);titleT=setTimeout(()=>title.classList.remove('tvOn'),7000)}
  const sky=q('.tvSky');let nightOn=false;
  function skySvg(){let st='';for(let k=0;k<70;k++){const x=(k*137.5%1600)|0,y=(k*89.3%620)|0,r=(k%5===0?2.4:k%3===0?1.6:1.1);st+=`<circle class="st" cx="${x}" cy="${y}" r="${r}" fill="#fff8e0" style="animation-delay:${(k*0.37%5).toFixed(2)}s"/>`}
    return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${st}
<g class="mn"><defs><mask id="tvsm"><rect x="1000" y="80" width="400" height="400" fill="#fff"/><circle cx="1255" cy="215" r="120" fill="#000"/></mask></defs>
<circle cx="1185" cy="270" r="145" fill="#f6dc8c" mask="url(#tvsm)"/><path d="M1080 262q26 26 52 0" stroke="#1f4d43" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="1110" cy="322" r="17" fill="#e5533d" opacity=".35"/></g>
<path d="M0 820q200-60 400-20t420 10 420-30 360 20V900H0Z" fill="#0b1a26"/><path d="M0 860q260-40 520-10t540 0 540-20V900H0Z" fill="#08131c"/></svg>`}
  // end of the story: calm night sky, then the picture slowly darkens so children can fall asleep
  function night(){if(nightOn)return;nightOn=true;sky.innerHTML=skySvg();sky.classList.add('tvOn');L.forEach(l=>l.classList.remove('tvOn'));curSpec=null;
    setTimeout(()=>{if(!nightOn)return;dim.style.transition='opacity 90s linear';dim.style.opacity=.85},9000)}
  function dawn(){if(!nightOn)return;nightOn=false;sky.classList.remove('tvOn');dim.style.transition='opacity 1.5s';dim.style.opacity=dimOn?.45:0}
  // sounds sent from the phone play here, on the computer's speakers
  const AU=window.USACEK_AUDIO,sndHint=q('.tvSnd');let audioWanted=false;
  const audioState=()=>{try{const ac=AU.init();return ac?ac.state:'running'}catch(e){return'running'}};
  function unlock(){try{const ac=AU.init();if(ac&&ac.resume)ac.resume().then(()=>{if(audioState()==='running')sndHint.hidden=true},()=>{})}catch(e){}if(audioState()==='running')sndHint.hidden=true}
  addEventListener('pointerdown',unlock);addEventListener('keydown',unlock);
  const AUF=['play','playSoft','startLoop','stopLoop','stopAllLoops','ambient','stopAmbient','lullaby','stopLullaby','setVolume'];
  function silence(){try{AU.stopAllLoops(1.5);AU.stopAmbient(2);AU.stopLullaby()}catch(e){}}
  function onAu(m){const f=String(m.f||''),a=(Array.isArray(m.a)?m.a:[]).slice(0,3).map(v=>typeof v==='string'?v.slice(0,40):typeof v==='number'&&isFinite(v)?v:ArrayBuffer.isView(v)?v.buffer.slice(v.byteOffset,v.byteOffset+v.byteLength):v&&typeof v==='object'?v:undefined);
    if(f==='addSample'){if(typeof a[0]==='string'&&a[2] instanceof ArrayBuffer&&a[2].byteLength<4e6)AU.addSample(a[0],a[2],a[1]);return}
    if(f==='removeSample'){if(typeof a[0]==='string'&&a[0][0]==='u')AU.removeSample(a[0]);return}
    if(f==='silence'){audioWanted=false;sndHint.hidden=true;silence();return}
    audioWanted=true;if(audioState()!=='running')sndHint.hidden=false;
    try{if(f==='sync'){const o=a[0]||{};silence();if(typeof o.vol==='number')AU.setVolume(o.vol);
        (Array.isArray(o.loops)?o.loops:[]).slice(0,6).forEach(id=>{if(typeof id==='string')AU.startLoop(id)});
        if(typeof o.amb==='string'&&o.amb)AU.ambient(o.amb);if(o.lull)AU.lullaby(10)}
      else if(AUF.includes(f))AU[f](...a)}catch(e){}}
  function onData(m){if(!m||typeof m!=='object')return;if(m.t==='au'){onAu(m);return}
    if(m.t==="story"){dawn();story={id:m.id,n:m.n|0,sc:Array.isArray(m.sc)?m.sc.filter(x=>Array.isArray(x)&&typeof x[1]==='string').sort((a,b)=>a[0]-b[0]):[]};
      showInfo(false);curSpec=null;setPos(m.p|0);flashTitle(String(m.title||'').slice(0,120))}
    else if(m.t==='pos'){if(nightOn&&story&&(m.p|0)<story.n)dawn();setPos(m.p|0);if(m.p>0&&!nightOn)title.classList.remove('tvOn')}
    else if(m.t==='end'){bar.style.width='100%';night();flashTitle('Dobrou noc')}
    else if(m.t==='lib'){story=null;if(!nightOn)flashTitle('Vybíráme pohádku…')}}
  // QR code with a link that opens Měsíček on the phone and connects to this monitor
  let qrP=null;
  function qr(c){(qrP||(qrP=new Promise((res,rej)=>{if(window.qrcode)return res();const sc=document.createElement('script');sc.src='qrcode.min.js';sc.onload=res;sc.onerror=()=>{qrP=null;rej()};document.head.appendChild(sc)})))
    .then(()=>{const g=window.qrcode(0,'M');g.addData(location.origin+location.pathname+'?tv='+c);g.make();q('.tvQr').innerHTML=g.createSvgTag({cellSize:6,margin:0,scalable:true})}).catch(()=>{q('.tvQr').innerHTML='';lead.textContent='Na mobilu otevři pohádku, klepni na „Monitor“ a zadej tento kód:';q('.tvHow').textContent=''})}
  function newCode(){return String(Math.floor(1000+Math.random()*9000))}
  async function start(){let Peer;try{Peer=await lib()}catch(e){lead.textContent='Nepodařilo se načíst spojení. Je počítač připojený k internetu?';setTimeout(start,5000);return}
    code=sessionStorage.getItem('mesicek.tvcode')||newCode();
    peer=new Peer(PREFIX+code,popts());
    peer.on('open',()=>{sessionStorage.setItem('mesicek.tvcode',code);codeEl.textContent=code;msg.textContent='';
      lead.textContent='Namiř fotoaparát iPhonu na QR kód a klepni na odkaz, který se objeví.';q('.tvHow').textContent='Nebo v pohádce klepni na „Monitor“ a napiš tento kód.';qr(code)});
    peer.on('connection',c=>{c.on('open',()=>{if(conn&&conn!==c)try{conn.close()}catch(e){}conn=c;connEl.textContent='Mobil připojen';
        if(!story)showInfo(true,'Mobil je připojený. Otevři na něm pohádku.');keepAwake()});
      c.on('data',d=>{if(c===conn)onData(d)});
      c.on('close',()=>{if(c!==conn)return;conn=null;connEl.textContent='';silence();sndHint.hidden=true;showInfo(true,'Mobil se odpojil. Stačí na něm znovu klepnout na „Monitor“, kód zůstává stejný.')})});
    peer.on('disconnected',()=>{try{peer.reconnect()}catch(e){}});
    peer.on('error',e=>{const t=e&&e.type;
      if(t==='unavailable-id'){sessionStorage.removeItem('mesicek.tvcode');try{peer.destroy()}catch(x){}start()}
      else if(t==='network'||t==='server-error'||t==='socket-error'||t==='socket-closed'){lead.textContent='Čekám na internet…';try{peer.destroy()}catch(x){}setTimeout(start,4000)}
      else if(t==='browser-incompatible'){lead.textContent='Tento prohlížeč neumí spojení s mobilem. Zkus Edge nebo Chrome.'}})}
  start();
}

/* ================= MOBIL (ovladač) ================= */
const ctl={peer:null,conn:null,code:'',state:'off',last:null,cbs:[],busy:false};
function emit(s,text){const was=ctl.state;ctl.state=s;if(ctl.audio&&(was==='on')!==(s==='on'))ctl.audio.apply();ctl.cbs.forEach(f=>{try{f(s,text)}catch(e){}})}
// sounds on the computer: while the monitor is connected the phone stays silent and tells the computer what to play
let route=(()=>{try{return localStorage.getItem('mesicek.tvsound')!=='0'}catch(e){return true}})();
const routed=()=>route&&ctl.state==='on'&&ctl.conn&&ctl.conn.open;
function attachAudio(AU){if(ctl.audio)return;let vol=.8,amb=null;const orig={},own=new Map();
  ['play','playSoft','startLoop','stopLoop','stopAllLoops','ambient','stopAmbient','lullaby','stopLullaby'].forEach(f=>{orig[f]=AU[f];
    AU[f]=(...a)=>{if(f==='ambient')amb=a[0]||null;if(f==='stopAmbient')amb=null;if(routed())send({t:'au',f,a});return orig[f].apply(AU,a)}});
  // own recordings travel to the computer too, so they can play there
  orig.addSample=AU.addSample;AU.addSample=(id,ab,label)=>{own.set(id,[label,ab]);if(routed())send({t:'au',f:'addSample',a:[id,label,ab]});return orig.addSample(id,ab,label)};
  orig.removeSample=AU.removeSample;AU.removeSample=id=>{own.delete(id);if(routed())send({t:'au',f:'removeSample',a:[id]});return orig.removeSample(id)};
  orig.setVolume=AU.setVolume;AU.setVolume=v=>{vol=v;if(routed())send({t:'au',f:'setVolume',a:[v]});orig.setVolume(routed()?0:v)};
  ctl.audio={apply(){if(routed()){orig.setVolume(0);own.forEach(([label,ab],id)=>send({t:'au',f:'addSample',a:[id,label,ab]}));send({t:'au',f:'sync',a:[{vol,loops:AU.activeLoops(),amb,lull:AU.lullOn}]})}else orig.setVolume(vol)},
    off(){send({t:'au',f:'silence'});orig.setVolume(vol)}}}
function send(m){try{if(ctl.conn&&ctl.conn.open)ctl.conn.send(m)}catch(e){}}
async function connect(code){code=String(code||'').replace(/\D/g,'');if(code.length!==4){emit('off','Kód má 4 číslice, najdeš ho na monitoru.');return}
  disconnect(true);ctl.code=code;ctl.busy=true;emit('wait','Připojuji…');let Peer;
  try{Peer=await lib()}catch(e){ctl.busy=false;emit('off','Spojení se nepodařilo načíst. Jsi připojená k internetu?');return}
  const peer=new Peer(popts());ctl.peer=peer;
  const fail=setTimeout(()=>{if(ctl.peer===peer&&ctl.state!=='on'){ctl.busy=false;emit('off','Monitor neodpovídá. Je na počítači otevřené promítání s tímto kódem?');try{peer.destroy()}catch(e){}}},15000);
  peer.on('open',()=>{const c=peer.connect(PREFIX+code,{reliable:true});
    c.on('open',()=>{clearTimeout(fail);ctl.conn=c;ctl.busy=false;try{localStorage.setItem('mesicek.tvcode',code)}catch(e){}emit('on','Monitor připojen. Obrázky se mění podle čtení.');if(ctl.last)send(ctl.last)});
    c.on('close',()=>{if(ctl.conn===c){ctl.conn=null;emit('lost','Spojení s monitorem se přerušilo.')}})});
  peer.on('error',e=>{const t=e&&e.type;if(ctl.peer!==peer)return;clearTimeout(fail);ctl.busy=false;
    emit('off',t==='peer-unavailable'?'Kód nesedí, nebo monitor není zapnutý. Zkontroluj číslo na monitoru.':t==='browser-incompatible'?'Tento prohlížeč spojení neumí.':'Spojení s monitorem se nepovedlo. Zkus to znovu.')})}
function disconnect(quiet){try{ctl.conn&&ctl.conn.close()}catch(e){}try{ctl.peer&&ctl.peer.destroy()}catch(e){}ctl.conn=null;ctl.peer=null;if(!quiet)emit('off','Monitor odpojen.')}
// iPhone přeruší spojení, když se zamkne nebo přepne aplikace: po návratu se připojí znovu
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&ctl.state==='lost'&&ctl.code&&!ctl.busy)connect(ctl.code)});

window.MESICEK_TV={isScreen,
  story(o){ctl.last={t:'story',id:o.id,title:o.title,n:o.n,sc:o.sc,p:o.p};send(ctl.last)},
  pos(p){if(ctl.last)ctl.last.p=p;send({t:'pos',p})},
  end(){send({t:'end'})},
  lib(){ctl.last=null;send({t:'lib'})},
  connect,disconnect:()=>{ctl.code='';disconnect()},attachAudio,
  get route(){return route},setRoute(b){route=!!b;try{localStorage.setItem('mesicek.tvsound',route?'1':'0')}catch(e){}if(ctl.audio){if(route)ctl.audio.apply();else ctl.audio.off()}},
  get state(){return ctl.state},lastCode:()=>{try{return localStorage.getItem('mesicek.tvcode')||''}catch(e){return''}},
  onState(f){ctl.cbs.push(f)},screen};
})();
