// Měsíček – zvukový engine (Web Audio syntéza, nic se nestahuje)
(function(){
const LABELS={vitr:'Vítr',dest:'Déšť',hrom:'Hrom',bum:'Bouchnutí',zvonek:'Zvoneček',kroky:'Kroky',klepani:'Klepání',dvere:'Vrzání dveří',hodiny:'Hodiny',kohout:'Kohout',kdak:'Slepice',haf:'Pes',mnau:'Kočka',bu:'Kráva',chro:'Prasátko',meee:'Koza',pisk:'Myška',ptak:'Ptáci',sova:'Sova',bzz:'Včelka',cvrcek:'Cvrček',voda:'Potůček',kapka:'Kapka',bublani:'Bublání',ohen:'Oheň',krup:'Křupání',sekera:'Sekera',pop:'Puf',tah:'Táhnutí',smich:'Smích',kouzlo:'Kouzlo',housle:'Housličky',buben:'Buben',rolnicky:'Rolničky',koleda:'Koleda',fanfara:'Fanfára',vesele:'Veselá melodie',smutne:'Smutná melodie'};
let ac,master,dry,wet,noise,pink,vol=0.8;
// ---- real recordings (Wikimedia Commons, see credits in the app) ----
const SAMPLES=['dvere','klepani','sekera','hodiny','smich','bublani','kapka','krup','bum','pisk','kroky','vitr','loop_vitr','loop_vanice','kohout','kdak','meee','sova','hrom','bu','haf','bzz','chro','mnau','ptak','cvrcek','dest','voda','ohen','loop_ptaci','loop_cvrcci','loop_dest','loop_potok','loop_ohen'];
const RAWS={},BUF={};
SAMPLES.forEach(n=>{try{RAWS[n]=fetch('sounds/'+n+'.mp3').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)}catch(e){RAWS[n]=Promise.resolve(null)}});
// own recordings: added at runtime from the phone's storage (id starts with u)
function addSample(id,ab,label){if(!/^u\w{1,24}$/.test(id)||!(ab instanceof ArrayBuffer))return false;if(!SAMPLES.includes(id))SAMPLES.push(id);LABELS[id]=String(label||'Můj zvuk').slice(0,40);
  RAWS[id]=Promise.resolve(ab);delete BUF[id];if(ac){BUF[id]=null;const p=ac.decodeAudioData(ab.slice(0),b=>{BUF[id]=b},()=>{});if(p&&p.then)p.then(b=>{BUF[id]=b},()=>{})}return true}
function removeSample(id){const i=SAMPLES.indexOf(id);if(i>=0&&id[0]==='u')SAMPLES.splice(i,1);delete LABELS[id];delete BUF[id];delete RAWS[id]}
function decodeAll(){SAMPLES.forEach(n=>{if(BUF[n]!==undefined)return;BUF[n]=null;RAWS[n].then(ab=>{if(!ab)return;
  const p=ac.decodeAudioData(ab.slice(0),b=>{BUF[n]=b},()=>{});if(p&&p.then)p.then(b=>{BUF[n]=b},()=>{})})})}
function playBuf(n,t,opt={}){const b=BUF[n];if(!b)return false;const s=ac.createBufferSource();s.buffer=b;
  if(opt.vary)s.playbackRate.value=1+(Math.random()*2-1)*.03;const g=ac.createGain();g.gain.value=opt.gain==null?1:opt.gain;s.connect(g);g.connect(opt.dest||bus((Math.random()*2-1)*.35,.25));s.start(t);return s}
function init(){
  if(!ac){
    ac=new (window.AudioContext||window.webkitAudioContext)();
    const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.connect(ac.destination);
    master=ac.createGain();master.gain.value=vol;master.connect(comp);
    dry=ac.createGain();dry.connect(master);
    const conv=ac.createConvolver();const len=ac.sampleRate*2.2,ir=ac.createBuffer(2,len,ac.sampleRate);
    for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)}
    conv.buffer=ir;wet=ac.createGain();wet.gain.value=.28;conv.connect(wet);wet.connect(master);dry.rev=conv;
    noise=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);const n=noise.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1;
    pink=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);const p=pink.getChannelData(0);let b0=0,b1=0,b2=0;for(let i=0;i<p.length;i++){const w=Math.random()*2-1;b0=.997*b0+w*.029;b1=.985*b1+w*.032;b2=.95*b2+w*.048;p[i]=(b0+b1+b2+w*.02)*1.6}
    decodeAll();
  }
  // iPhone switches audio to 'interrupted' when the microphone starts: resume from any non-running state
  if(ac.state!=='running'){try{ac.resume()}catch(e){}}return ac}
// bus: panned voice with reverb send
function bus(pan,rev){const g=ac.createGain();const p=ac.createStereoPanner?ac.createStereoPanner():null;if(p){p.pan.value=pan||0;g.connect(p);p.connect(dry);}else g.connect(dry);
  const s=ac.createGain();s.gain.value=rev==null?.35:rev;g.connect(s);s.connect(dry.rev);return g}
function G(v,dest){const g=ac.createGain();g.gain.value=v;g.connect(dest);return g}
function env(g,t,a,h,r,p){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(p,t+a);g.gain.setValueAtTime(p,t+a+h);g.gain.exponentialRampToValueAtTime(.0001,t+a+h+r)}
function F(type,f,q,dest){const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;if(q!=null)b.Q.value=q;b.connect(dest);return b}
function N(t,dur,dest,opt={}){const s=ac.createBufferSource();s.buffer=opt.pink?pink:noise;s.loop=true;if(opt.rate)s.playbackRate.value=opt.rate;s.connect(dest);s.start(t,Math.random()*3);s.stop(t+dur);return s}
function O(type,f,t,dur,dest){const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.connect(dest);o.start(t);o.stop(t+dur+.05);return o}
function lfo(param,rate,depth,t,dur,type){const l=ac.createOscillator();l.type=type||'sine';l.frequency.value=rate;const g=ac.createGain();g.gain.value=depth;l.connect(g);g.connect(param);l.start(t);l.stop(t+dur+.1)}
function hit(t,dur,f,type,v,dest,q){const g=G(0,dest);env(g,t,.003,0,dur,v);N(t,dur+.05,F(type||'lowpass',f,q==null?1:q,g))}
const m2f=n=>440*2**((n-69)/12);
function note(type,n,t,dur,v,dest,att){const g=G(0,dest);env(g,t,att||.015,dur*.35,dur*.65,v);return O(type,m2f(n),t,dur,g)}
// voice: source -> two formant filters
function voice(t,dur,f0,formants,v,dest,type){const g=G(0,dest);env(g,t,.02,dur*.6,dur*.4,v);const mix=G(1,g);const o=O(type||'sawtooth',f0,t,dur,ac.createGain());const src=o;formants.forEach(([ff,q,gg])=>{const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=ff;b.Q.value=q;const bg=G(gg,mix);b.connect(bg);src.connect(b)});return o}
const R=(a,b)=>a+Math.random()*(b-a);

const S={
 vitr(t){const d=4.5,o=bus(R(-.4,.4),.2);[[350,4],[800,6]].forEach(([f,q],i)=>{const g=G(0,o);env(g,t,1,d-2.4,1.4,i?.25:.45);const b=F('bandpass',f,q,g);N(t,d,b,{pink:true});b.frequency.setValueAtTime(f*.6,t);b.frequency.linearRampToValueAtTime(f*1.6,t+1.6);b.frequency.linearRampToValueAtTime(f*.8,t+3);b.frequency.linearRampToValueAtTime(f*1.3,t+d)})},
 dest(t){const d=5,o=bus(0,.15);const g=G(0,o);env(g,t,.8,d-2,1.2,.35);N(t,d,F('highpass',900,.6,F('lowpass',8000,.5,g)));const g2=G(0,o);env(g2,t,.8,d-2,1.2,.25);N(t,d,F('lowpass',400,.7,g2),{pink:true});
  for(let i=0;i<70;i++){const s=t+R(0,d-.5),p=bus(R(-.9,.9),.1),gg=G(0,p);env(gg,s,.002,0,.04,R(.05,.18));O('sine',R(2000,5000),s,.05,gg).frequency.exponentialRampToValueAtTime(R(600,1200),s+.04)}},
 hrom(t){const o=bus(R(-.3,.3),.6);hit(t,.3,2500,'highpass',.5,o);hit(t+.05,.5,900,'lowpass',.6,o);const g=G(0,o);env(g,t+.1,.15,.6,3.2,1);N(t,4.2,F('lowpass',140,1.2,g),{pink:true,rate:.6});for(let i=0;i<5;i++)hit(t+.3+R(0,1.8),.4,R(150,300),'lowpass',.4,o)},
 bum(t){const o=bus(0,.25);const g=G(0,o);env(g,t,.003,.02,.5,1);O('sine',140,t,.6,g).frequency.exponentialRampToValueAtTime(38,t+.4);hit(t,.2,700,'lowpass',.6,o);hit(t+.02,.08,3000,'bandpass',.2,o)},
 zvonek(t){const o=bus(.2,.5);[0,.32,.64,.96].forEach((d,k)=>[1,2.76,5.4,8.9].forEach((m,i)=>{const g=G(0,o);env(g,t+d,.002,0,1.6/(i*.5+1),.22/(i+1));O('sine',(k%2?1568:1760)*m,t+d,1.8,g)}))},
 kroky(t){const o=bus(-.2,.15);for(let i=0;i<8;i++){const s=t+i*.42+R(-.02,.02);o.gain.setValueAtTime(1,s);hit(s,.09,R(350,500),'lowpass',.8,o);hit(s+.015,.12,R(2500,3500),'bandpass',.12,o,2);for(let k=0;k<4;k++)hit(s+R(0,.08),.02,R(3000,6000),'bandpass',.06,o,3)}},
 klepani(t){const o=bus(.3,.35);[0,.2,.4,.85,1.05].forEach(d=>{const g=G(0,o);env(g,t+d,.002,0,.18,.9);O('sine',R(170,200),t+d,.22,g).frequency.exponentialRampToValueAtTime(85,t+d+.14);hit(t+d,.05,1600,'bandpass',.5,o,2)})},
 dvere(t){const o=bus(.3,.3);const g=G(0,o);env(g,t,.15,1.3,.4,.35);const b=F('bandpass',1300,10,g);const b2=F('bandpass',2400,12,g);const x=O('sawtooth',60,t,1.9,b);x.connect(b2);for(let i=0;i<20;i++)x.frequency.linearRampToValueAtTime(R(45,130)+i*3,t+i*.09);hit(t+1.8,.25,300,'lowpass',.5,o)},
 hodiny(t){const o=bus(0,.2);for(let i=0;i<10;i++){const s=t+i*.5;hit(s,.03,i%2?3000:4200,'bandpass',.5,o,8);const g=G(0,o);env(g,s,.001,0,.05,.15);O('sine',i%2?1800:2400,s,.06,g)}},
 kohout(t){const o=bus(R(-.3,.3),.35);let s=t;[[520,.16,1.1],[620,.16,1.05],[560,.18,1.1],[700,.85,.75]].forEach(([f,d,end])=>{const x=voice(s,d,f,[[900,6,1],[1700,7,.7],[2600,8,.3]],.9,o);x.frequency.linearRampToValueAtTime(f*end,s+d);lfo(x.frequency,24,f*.04,s,d);s+=d+.04})},
 kdak(t){const o=bus(R(-.4,.4),.25);[0,.16,.3,.42,.55,.95].forEach((d,i)=>{const big=i==5,x=voice(t+d,big?.35:.1,big?650:480,[[1100,5,1],[2300,6,.5]],big?.8:.55,o);x.frequency.linearRampToValueAtTime(big?950:720,t+d+(big?.3:.08))})},
 haf(t){const o=bus(R(-.3,.3),.3);[0,.32,.9].forEach(d=>{const x=voice(t+d,.2,330,[[700,4,1],[1400,5,.6]],.9,o);x.frequency.exponentialRampToValueAtTime(160,t+d+.18);hit(t+d,.1,1200,'bandpass',.35,o,2)})},
 mnau(t){const o=bus(R(-.3,.3),.3);const x=voice(t,1,460,[[900,5,1],[2100,6,.5]],.7,o);x.frequency.linearRampToValueAtTime(760,t+.35);x.frequency.linearRampToValueAtTime(820,t+.5);x.frequency.linearRampToValueAtTime(380,t+.95);lfo(x.frequency,6,10,t,1)},
 bu(t){const o=bus(.2,.4);const x=voice(t,1.9,105,[[420,3,1],[800,4,.5],[1500,5,.2]],.9,o);x.frequency.linearRampToValueAtTime(145,t+.5);x.frequency.linearRampToValueAtTime(130,t+1.3);x.frequency.linearRampToValueAtTime(95,t+1.85);lfo(x.frequency,5,3,t,1.9)},
 chro(t){const o=bus(-.2,.25);[0,.38,.62].forEach(d=>{const x=voice(t+d,.22,95,[[500,3,1],[1100,4,.5]],.8,o);const am=G(0,o);lfo(am.gain,R(28,36),.6,t+d,.22,'square');hit(t+d,.2,600,'bandpass',.3,o,3)})},
 meee(t){const o=bus(.2,.3);const x=voice(t,.9,380,[[950,5,1],[2200,6,.6]],.7,o);x.frequency.linearRampToValueAtTime(420,t+.8);lfo(x.frequency,8,35,t,.9)},
 pisk(t){const o=bus(R(-.5,.5),.3);[0,.11,.26,.36].forEach(d=>{const g=G(0,o);env(g,t+d,.004,.02,.05,.18);const x=O('sine',3000,t+d,.09,g);x.frequency.linearRampToValueAtTime(4400,t+d+.04);x.frequency.linearRampToValueAtTime(3600,t+d+.08)})},
 ptak(t){for(let b=0;b<3;b++){const o=bus(R(-.8,.8),.4),base=R(2400,3600);for(let i=0;i<R(3,7);i++){const s=t+b*.9+i*R(.09,.15),g=G(0,o);env(g,s,.004,.02,.06,.16);const x=O('sine',base,s,.1,g);x.frequency.exponentialRampToValueAtTime(base*R(1.2,1.6),s+.05);x.frequency.exponentialRampToValueAtTime(base*.9,s+.09)}}},
 sova(t){const o=bus(-.4,.7);[[0,.45],[.6,.18],[.85,.55]].forEach(([d,len])=>{const x=voice(t+d,len,390,[[400,2,1],[800,4,.2]],.6,o,'triangle');x.frequency.linearRampToValueAtTime(340,t+d+len)})},
 bzz(t){const o=ac.createGain();const p=ac.createStereoPanner?ac.createStereoPanner():null;if(p){o.connect(p);p.connect(dry);p.pan.setValueAtTime(-.8,t);p.pan.linearRampToValueAtTime(.8,t+1.2);p.pan.linearRampToValueAtTime(-.3,t+2.4)}else o.connect(dry);const g=G(0,o);env(g,t,.3,1.6,.6,.25);const x=O('sawtooth',230,t,2.6,F('bandpass',1400,2,g));lfo(x.frequency,11,14,t,2.6);x.frequency.linearRampToValueAtTime(260,t+1.2);x.frequency.linearRampToValueAtTime(215,t+2.5)},
 cvrcek(t){const o=bus(R(-.5,.5),.3);for(let k=0;k<6;k++){const s=t+k*.45;for(let i=0;i<3;i++){const g=G(0,o);env(g,s+i*.045,.003,.015,.02,.12);O('sine',4600,s+i*.045,.05,g)}}},
 voda(t){const d=4,o=bus(0,.2);const g=G(0,o);env(g,t,.5,d-1.2,.7,.18);N(t,d,F('bandpass',1500,.8,g));for(let i=0;i<40;i++){const s=t+R(0,d-.4),p=bus(R(-.7,.7),.15),gg=G(0,p);env(gg,s,.004,0,.07,R(.08,.22));const x=O('sine',R(350,800),s,.09,gg);x.frequency.exponentialRampToValueAtTime(R(1000,2200),s+.06)}},
 kapka(t){const o=bus(R(-.4,.4),.6);const g=G(0,o);env(g,t,.002,0,.3,.6);const x=O('sine',1500,t,.35,g);x.frequency.exponentialRampToValueAtTime(380,t+.12);x.frequency.exponentialRampToValueAtTime(900,t+.25)},
 bublani(t){const d=3,o=bus(0,.2);const g=G(0,o);env(g,t,.3,d-.8,.5,.15);N(t,d,F('lowpass',300,1,g),{pink:true});for(let i=0;i<35;i++){const s=t+R(0,d-.3),gg=G(0,o);env(gg,s,.004,0,.09,R(.15,.35));const x=O('sine',R(120,260),s,.12,gg);x.frequency.exponentialRampToValueAtTime(R(400,700),s+.08)}},
 ohen(t){const d=4.5,o=bus(0,.15);const g=G(0,o);env(g,t,.5,d-1.5,1,.35);N(t,d,F('lowpass',350,.8,g),{pink:true});const g2=G(0,o);env(g2,t,.5,d-1.5,1,.08);N(t,d,F('bandpass',1200,.5,g2));for(let i=0;i<70;i++){const p=bus(R(-.5,.5),.05);hit(t+R(0,d-.3),R(.008,.03),R(1500,6000),'bandpass',R(.2,.6),p,2)}},
 krup(t){const o=bus(R(-.3,.3),.15);for(let i=0;i<6;i++){const s=t+i*.14+R(0,.05);for(let k=0;k<5;k++)hit(s+R(0,.05),R(.01,.03),R(2500,7000),'bandpass',R(.2,.5),o,2);hit(s,.06,900,'lowpass',.3,o)}},
 sekera(t){const o=bus(-.3,.55);[0,.75,1.5].forEach(d=>{hit(t+d,.04,4500,'highpass',.55,o);const g=G(0,o);env(g,t+d,.002,0,.35,.9);O('triangle',190,t+d,.4,g).frequency.exponentialRampToValueAtTime(70,t+d+.3);hit(t+d,.25,500,'bandpass',.35,o,3)})},
 pop(t){const o=bus(R(-.3,.3),.3);const g=G(0,o);env(g,t,.002,0,.22,.8);O('sine',620,t,.25,g).frequency.exponentialRampToValueAtTime(70,t+.16);hit(t,.05,2000,'bandpass',.2,o)},
 tah(t){const o=bus(0,.25);const x=voice(t,1.4,80,[[350,3,1],[700,4,.4]],.7,o);x.frequency.linearRampToValueAtTime(120,t+1);x.frequency.linearRampToValueAtTime(90,t+1.4);const g=G(0,o);env(g,t,.2,.9,.3,.2);N(t,1.5,F('lowpass',180,1,g),{pink:true});hit(t+1.1,.3,250,'lowpass',.4,o)},
 smich(t){const o=bus(R(-.3,.3),.35);for(let i=0;i<7;i++){const s=t+i*.17,f=300-i*14;const x=voice(s,.12,f,[[800,4,1],[1250,5,.7],[2600,6,.25]],.6,o);x.frequency.linearRampToValueAtTime(f*.9,s+.11);hit(s,.05,1800,'bandpass',.12,o,1)}},
 kouzlo(t){const o=bus(0,.8);[72,76,79,84,88,91,96,100].forEach((n,i)=>{const s=t+i*.06;note('sine',n,s,1.2,.14,o,.005);note('triangle',n+12,s+.03,.6,.05,o,.005)});for(let i=0;i<24;i++){const s=t+R(0,1.4),g=G(0,bus(R(-.9,.9),.9));env(g,s,.002,0,.15,.06);O('sine',R(3000,7000),s,.2,g)}},
 housle(t){const o=bus(.1,.5);[67,71,74,79,78,74,76,79,74,71,72,67].forEach((n,i)=>{const s=t+i*.24;const g=G(0,o);env(g,s,.06,.1,.12,.2);const b=F('bandpass',1800,.8,F('peaking',3000,1,g));const x=O('sawtooth',m2f(n),s,.3,b);lfo(x.frequency,6,m2f(n)*.012,s,.3)})},
 buben(t){const o=bus(.2,.4);[0,.3,.6,.75,.9,1.2].forEach((d,i)=>{const g=G(0,o);env(g,t+d,.002,0,.35,i%3==2?.6:.9);O('sine',i%3==2?120:85,t+d,.4,g).frequency.exponentialRampToValueAtTime(45,t+d+.25);hit(t+d,.12,i%3==2?2500:700,'bandpass',.35,o,1)})},
 rolnicky(t){const o=bus(R(-.3,.3),.5);for(let k=0;k<14;k++){const s=t+k*.16+(k%2?.02:0);const v=k%4==0?.22:.12;[2600,3900,5200,6800].forEach((f,i)=>{const g=G(0,o);env(g,s+R(0,.015),.002,0,.18/(i*.4+1),v/(i+1));O('sine',f*R(.97,1.03),s,.22,g)});hit(s,.04,7000,'highpass',.08,o)}},
 koleda(t){const o=bus(0,.6);const m=[67,67,69,67,72,71,0,67,67,69,67,74,72,0,67,79,76,72,71,69,0,77,76,72,74,72];m.forEach((n,i)=>{if(n){note('triangle',n,t+i*.26,.36,.18,o);note('sine',n+12,t+i*.26,.2,.04,o)}});[[48,0],[43,6],[48,14],[41,21]].forEach(([n,i])=>note('triangle',n,t+i*.26,1.8,.08,o,.05))},
 fanfara(t){const o=bus(0,.6);[[60,0,.15],[64,.16,.15],[67,.32,.15],[72,.48,.9]].forEach(([n,d,len])=>{[0,4,7].forEach(iv=>{const g=G(0,o);env(g,t+d,.02,len*.6,len*.4,.07);O('sawtooth',m2f(n+iv-12*(iv?0:0)),t+d,len,F('lowpass',2400,1,g))})})},
 vesele(t){const o=bus(0,.5);[72,74,76,72,76,77,79,0,79,81,79,77,76,74,72].forEach((n,i)=>{if(n){note('triangle',n,t+i*.15,.22,.22,o);if(i%4==0)note('sine',n-24,t+i*.15,.5,.15,o)}})},
 smutne(t){const o=bus(0,.8);[69,67,65,64,62,0,64,60].forEach((n,i)=>{if(n){note('triangle',n,t+i*.4,.6,.2,o,.05);note('sine',n-12,t+i*.4,.8,.08,o,.1)}})}
};

// ---- long sounds (loops): start at one word, keep playing until a stop marker ----
const LOOPS={potok:'Šumění potůčku',dest:'Déšť',vitr:'Vítr',vanice:'Vánice',ohen:'Praskání ohně',ptaci:'Zpívající les',cvrcci:'Cvrčci v noci',bublani:'Bublající hrnec'};
const loops={};const REC_LVL={vitr:.6,vanice:.7,potok:.55,dest:.6,ptaci:.55,cvrcci:.45,ohen:.6};
// event helper: panned voice into a loop's own output (so the whole loop fades together)
function ob(out,pan){const g=ac.createGain();const p=ac.createStereoPanner?ac.createStereoPanner():null;if(p){p.pan.value=pan;g.connect(p);p.connect(out)}else g.connect(out);return g}
const LOOPDEF={
 potok:{lvl:.9,bed(o,t){const a=G(.22,o);return[N(t,3600,F('bandpass',1100,.7,a),{pink:true}),N(t,3600,F('highpass',3500,.5,G(.03,o)))]},
   ev(o,t){for(let i=0;i<R(2,5);i++){const s=t+R(0,.25),g=G(0,ob(o,R(-.8,.8)));env(g,s,.003,0,.06,R(.05,.16));const x=O('sine',R(400,900),s,.08,g);x.frequency.exponentialRampToValueAtTime(R(1100,2400),s+.05)}},every:[120,300]},
 dest:{lvl:.8,bed(o,t){return[N(t,3600,F('highpass',900,.6,F('lowpass',8000,.5,G(.3,o)))),N(t,3600,F('lowpass',400,.7,G(.22,o)),{pink:true})]},
   ev(o,t){for(let i=0;i<R(3,8);i++){const s=t+R(0,.3),g=G(0,ob(o,R(-.9,.9)));env(g,s,.002,0,.04,R(.04,.14));O('sine',R(2000,5000),s,.05,g).frequency.exponentialRampToValueAtTime(R(600,1200),s+.04)}},every:[200,400]},
 vitr:{lvl:.8,bed(o,t){const out=[];[[350,4,.4,.07],[800,6,.22,.11]].forEach(([f,q,v,r])=>{const g=G(v,o);const b=F('bandpass',f,q,g);out.push(N(t,3600,b,{pink:true}));lfo(b.frequency,r,f*.5,t,3600);lfo(g.gain,r*.7,v*.6,t,3600)});return out}},
 vanice:{lvl:.9,bed(o,t){const out=[];[[300,3,.45,.09],[700,5,.3,.13],[1500,14,.06,.05]].forEach(([f,q,v,r])=>{const g=G(v,o);const b=F('bandpass',f,q,g);out.push(N(t,3600,b,{pink:true}));lfo(b.frequency,r,f*.45,t,3600);lfo(g.gain,r*.8,v*.5,t,3600)});return out}},
 ohen:{lvl:.8,bed(o,t){return[N(t,3600,F('lowpass',350,.8,G(.35,o)),{pink:true}),N(t,3600,F('bandpass',1200,.5,G(.06,o)))]},
   ev(o,t){for(let i=0;i<R(1,4);i++)hit(t+R(0,.2),R(.008,.03),R(1500,6000),'bandpass',R(.2,.6),ob(o,R(-.5,.5)),2)},every:[80,260]},
 ptaci:{lvl:.7,bed(o,t){return[N(t,3600,F('lowpass',500,.7,G(.06,o)),{pink:true})]},
   ev(o,t){const p=ob(o,R(-.85,.85)),base=R(2300,3800),n=Math.floor(R(3,8));for(let i=0;i<n;i++){const s=t+i*R(.08,.15),g=G(0,p);env(g,s,.004,.02,.06,.13);const x=O('sine',base,s,.1,g);x.frequency.exponentialRampToValueAtTime(base*R(1.15,1.6),s+.05);x.frequency.exponentialRampToValueAtTime(base*.9,s+.09)}},every:[700,2600]},
 cvrcci:{lvl:.6,bed(o,t){return[N(t,3600,F('lowpass',250,.7,G(.04,o)),{pink:true})]},
   ev(o,t){const p=ob(o,R(-.8,.8)),f=R(4200,5000);for(let i=0;i<3;i++){const g=G(0,p);env(g,t+i*.045,.003,.015,.02,.09);O('sine',f,t+i*.045,.05,g)}},every:[180,520]},
 bublani:{lvl:.8,bed(o,t){return[N(t,3600,F('lowpass',300,1,G(.15,o)),{pink:true})]},
   ev(o,t){const g=G(0,ob(o,R(-.4,.4)));env(g,t,.004,0,.09,R(.12,.3));const x=O('sine',R(120,260),t,.12,g);x.frequency.exponentialRampToValueAtTime(R(400,700),t+.08)},every:[60,200]}
};
function startLoop(id){const d=LOOPDEF[id];if(!d||loops[id])return;init();const t=ac.currentTime;
  const out=G(0,dry);out.gain.linearRampToValueAtTime(d.lvl,t+1.8);const send=G(.3,dry.rev);out.connect(send);
  const rec=BUF['loop_'+id];let nodes,timer=null;
  if(rec){const s=ac.createBufferSource();s.buffer=rec;s.loop=true;const g=G(REC_LVL[id]||.8,out);s.connect(g);s.start(t,Math.random()*rec.duration*.8);nodes=[s];loops[id]={out,nodes,stop(){}};return}
  nodes=d.bed?d.bed(out,t):[];
  if(d.ev){const tick=()=>{if(!loops[id]||loops[id].out!==out)return;try{d.ev(out,ac.currentTime+.02)}catch(e){}timer=setTimeout(tick,R(d.every[0],d.every[1]))};timer=setTimeout(tick,100)}
  loops[id]={out,nodes,stop(){clearTimeout(timer)}}}
function stopLoop(id,fade){const l=loops[id];if(!l)return;delete loops[id];l.stop();const t=ac.currentTime,f=fade==null?2.5:fade;l.out.gain.cancelScheduledValues(t);l.out.gain.setValueAtTime(l.out.gain.value,t);l.out.gain.linearRampToValueAtTime(0,t+f);setTimeout(()=>l.nodes.forEach(n=>{try{n.stop()}catch(e){}}),f*1000+200)}
function stopAllLoops(fade){Object.keys(loops).forEach(k=>stopLoop(k,fade))}

// ---- ambient moods ----
let amb=null;
const MOODS={les:'Les',statek:'Statek',noc:'Noc',zima:'Zima',zahrada:'Zahrada'};
function ambient(mood){stopAmbient();if(!mood)return;init();const t=ac.currentTime;const out=G(0,master);out.gain.linearRampToValueAtTime(.5,t+2);const nodes=[];
  const bed=(f,v,type)=>{const g=G(v,out);nodes.push(N(t,3600,F(type||'lowpass',f,.7,g),{pink:true}))};
  if(mood==='zima'){bed(500,.25,'bandpass');bed(250,.2)}else if(mood==='noc'){bed(300,.06)}else bed(450,.08);
  const ev={les:['ptak'],statek:['ptak','kdak','bu'],noc:['cvrcek','cvrcek','sova'],zima:['vitr'],zahrada:['ptak','bzz']}[mood];
  const quiet=G(.25,master);const saved=dry;
  let timer;const tick=()=>{const id=ev[Math.floor(Math.random()*ev.length)];const d0=dry;dry=quiet;try{sfx(id,ac.currentTime+.05)}catch(e){}dry=d0;timer=setTimeout(tick,R(3500,8000))};timer=setTimeout(tick,1500);
  quiet.rev=dry.rev;amb={out,nodes,stop(){clearTimeout(timer)}}}
function stopAmbient(fade){if(!amb)return;fade=fade||1;const a=amb;amb=null;a.stop();const g=a.out.gain,t=ac.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(0,t+fade);setTimeout(()=>a.nodes.forEach(n=>{try{n.stop()}catch(e){}}),fade*1000+300)}
// a softer version of a sound, for the quiet end of a story
function playSoft(id){if(!S[id]&&!SAMPLES.includes(id))return;init();const d0=dry;const q=G(.35,master);q.rev=dry.rev;dry=q;try{sfx(id,ac.currentTime+.03)}finally{dry=d0}}

// ---- lullaby (sleep music) ----
let lull=null;
function lullaby(minutes){stopLullaby();init();const out=G(0,master);out.gain.linearRampToValueAtTime(.7,ac.currentTime+3);const o=G(1,out);const rs=G(.8,dry.rev);o.connect(rs);
  const mel=[76,74,72,74,76,76,76,0,74,74,74,0,76,79,79,0,76,74,72,74,76,76,76,76,74,74,76,74,72,0,0,0];const chords=[[48,55,64],[43,50,59],[45,52,60],[41,48,57]];
  let bar=0,timer;const step=.55;
  const play=()=>{const t=ac.currentTime+.05;for(let i=0;i<8;i++){const n=mel[(bar*8+i)%mel.length];if(n)note('sine',n,t+i*step,step*1.6,.1,o,.08)}
    chords[bar%4].forEach(n=>{note('triangle',n,t,step*8,.05,o,.6)});bar++;timer=setTimeout(play,step*8*1000)};play();
  const end=setTimeout(()=>stopLullaby(),minutes*60000);lull={out,stop(){clearTimeout(timer);clearTimeout(end)}}}
function stopLullaby(){if(!lull)return;const l=lull;lull=null;l.stop();l.out.gain.linearRampToValueAtTime(0,ac.currentTime+3)}

const GAIN={vitr:.7,kroky:.9,voda:.6,ohen:.7,bzz:.6,cvrcek:.5,ptak:.6,hrom:1,sova:.8};
function sfx(id,t){if(BUF[id]){playBuf(id,t,{vary:!/^(hrom|dest|voda|ohen|vitr)$/.test(id),gain:GAIN[id]});return}if(S[id])S[id](t)}
window.USACEK_AUDIO={LABELS,playSoft,addSample,removeSample,MOODS,LOOPS,startLoop,stopLoop,stopAllLoops,activeLoops:()=>Object.keys(loops),init,play(id){if(!S[id]&&!SAMPLES.includes(id))return;init();sfx(id,ac.currentTime+.03)},hasSample:id=>!!BUF[id],setVolume(v){vol=v;if(master)master.gain.value=v},ambient,stopAmbient,lullaby,stopLullaby,get lullOn(){return!!lull}};
})();
