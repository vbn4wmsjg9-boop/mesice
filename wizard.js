// Měsíček – pohádka na přání: generátor bez internetu + zadání pro Clauda
(function(){
const pick=a=>a[Math.floor(Math.random()*a.length)];
// ---------- Czech name forms ----------
function forms(name,g){name=name.trim();const n=name,l=n.slice(-1),l2=n.slice(-2);
  if(g==='f'||/a$/.test(n)&&g!=='m'){
    if(/[ei]$/.test(n))return{nom:n,gen:n,dat:n.replace(/e$/,'i'),acc:n,voc:n,ins:n,g:'f'};
    const st=n.slice(0,-1),c=st.slice(-1),c2=st.slice(-2);
    const dat=c2==='ch'?st.slice(0,-2)+'še':({k:'c',h:'z',g:'z',r:'ř'}[c]?st.slice(0,-1)+{k:'c',h:'z',g:'z',r:'ř'}[c]+'e':/[dtnm]/.test(c)?st+'ě':/[bpfv]/.test(c)?st+'ě':st+'e');
    const gen=/[kghr]$/.test(st)||c2==='ch'?st+'y':/[žščřcjďťň]$/.test(st)?st+'e':st+'y';
    return{nom:n,gen,dat,acc:/[žščřcjďťň]$/.test(st)?st+'i':st+'u',voc:st+'o',ins:st+'ou',g:'f'}}
  if(/a$/.test(n))return{nom:n,gen:n.slice(0,-1)+'y',dat:n.slice(0,-1)+'ovi',acc:n.slice(0,-1)+'u',voc:n.slice(0,-1)+'o',ins:n.slice(0,-1)+'ou',g:'m'};
  let st=n;if(/ek$/.test(n))st=n.slice(0,-2)+'k';else if(/el$/.test(n)&&n.length>4)st=n.slice(0,-2)+'l';
  const soft=/[žščřcjďťň]$/.test(st);
  const voc=/ek$/.test(n)?st+'u':/[kgh]$/.test(n)?n+'u':/ch$/.test(n)?n+'u':/[žščřcjďťň]$/.test(n)?n+'i':/r$/.test(n)?n.slice(0,-1)+'ře':/ek$/.test(n)?st+'u':n+'e';
  return{nom:n,gen:st+(soft?'e':'a'),dat:st+'ovi',acc:st+(soft?'e':'a'),voc,ins:st+'em',g:'m'}}
// ---------- heroes ----------
const HEROES={
 jezek:{label:'Ježek',name:'Pepík',kind:'ježek',ch:'jezek',g:'m',snd:'krup'},
 liska:{label:'Liška',name:'Bára',kind:'liška',ch:'liska',g:'f',snd:'kroky'},
 mys:{label:'Myška',name:'Pišťalka',kind:'myška',ch:'mys',g:'f',snd:'pisk'},
 drak:{label:'Dráček',name:'Bubáček',kind:'dráček',ch:'drak',g:'m',snd:'pop'},
 kocka:{label:'Kočička',name:'Micka',kind:'kočička',ch:'kocka',g:'f',snd:'mnau'},
 pes:{label:'Pejsek',name:'Alík',kind:'pejsek',ch:'pes',g:'m',snd:'haf'},
 kluk:{label:'Kluk',name:'Honzík',kind:'kluk',ch:'kluk',g:'m',snd:'smich'},
 holka:{label:'Holčička',name:'Anička',kind:'holčička',ch:'holka',g:'f',snd:'smich'}
};
// ---------- places ----------
const H=(ch,name,kind,g,snd)=>({ch,name,kind,g,snd});
const PLACES={
 les:{label:'Les',bg:'les',night:'noc',loop:'ptaci',mood:'les',home:'v norce pod starým bukem',where:'v lese',
  desc:['V lese voněla pryskyřice a mech, mezi stromy poletovali motýli a ve větvích zpívali ptáci.','Les byl velký a zelený, plný hub, borůvek a tajných pěšinek.'],
  helpers:[H('sova','Houkalka','sova','f','sova'),H('vevericka','Zrzečka','veverka','f','krup'),H('zajic','Ušák','zajíc','m','kroky'),H('srnka','Lenka','srnka','f','kroky')]},
 dvur:{label:'Statek',bg:'dvur',night:'noc',loop:'',mood:'statek',home:'na velkém statku za vesnicí',where:'na statku',
  desc:['Na statku bylo živo od rána do večera. Kravky bučely, slepice kdákaly a na plotě se vyhříval kohout.','Ve stodole vonělo seno a na dvoře pobíhala kuřátka za maminkou.'],
  helpers:[H('kohout','Kokrháč','kohout','m','kohout'),H('krava','Straka','kravička','f','bu'),H('pes','Punťa','pejsek','m','haf'),H('prase','Bobina','prasátko','f','chro')]},
 zahrada:{label:'Zahrada',bg:'zahrada',night:'noc',loop:'ptaci',mood:'zahrada',home:'v malém domku se zahrádkou',where:'na zahradě',
  desc:['Na zahradě rostly jahody, mrkev a slunečnice vyšší než plot. Kolem bzučely včelky.','Zahrada byla plná kytek, záhonků a starých jabloní.'],
  helpers:[H('kocka','Mourek','kocour','m','mnau'),H('mys','Pišťalka','myška','f','pisk'),H('jezek','Bodlinka','ježek','m','krup'),H('pes','Rex','pejsek','m','haf')]},
 zima:{label:'Zimní krajina',bg:'zima',night:'zimnoc',loop:'vitr',mood:'zima',home:'v chaloupce pod zasněženým kopcem',where:'v zimní krajině',
  desc:['Všude ležel bílý sníh, stromy měly čepice ze sněhu a mráz kreslil na okna květiny.','Kopce byly bílé jako peřina a ze sněhu koukaly jen špičky smrků.'],
  helpers:[H('srnka','Lenka','srnka','f','kroky'),H('zajic','Ušák','zajíc','m','kroky'),H('vevericka','Zrzečka','veverka','f','krup'),H('sova','Houkalka','sova','f','sova')]},
 potok:{label:'U potoka',bg:'potok',night:'noc',loop:'potok',mood:'',home:'u potůčku pod vrbou',where:'u potoka',
  desc:['Potůček zurčel mezi kameny, v rákosí kvákaly žáby a nad vodou poletovaly vážky.','Voda byla tak čistá, že bylo vidět každý oblázek na dně.'],
  helpers:[H('kachna','Kačenka','kachnička','f','kdak'),H('sova','Houkalka','sova','f','sova'),H('vevericka','Zrzečka','veverka','f','krup'),H('zajic','Ušák','zajíc','m','kroky')]},
 hrad:{label:'Hrad',bg:'hrad',night:'noc',loop:'',mood:'',home:'v pohádkovém hradě na kopci',where:'na hradě',
  desc:['Hrad měl dvě věže s červenými střechami, velkou bránu a na nádvoří studnu.','Na hradě se každé ráno troubilo z věže a po schodech běhaly kočky.'],
  helpers:[H('kocka','Mourek','kocour','m','mnau'),H('sova','Houkalka','sova','f','sova'),H('drak','Bubáček','dráček','m','pop'),H('mys','Pišťalka','myška','f','pisk')]}
};
// ---------- plots ----------
const PLOTS={
 kamarad:{label:'Ztratil se kamarád'},
 poklad:{label:'Hledání pokladu'},
 pomoc:{label:'Pomoc zvířátku'},
 domu:{label:'Cesta domů'},
 kouzlo:{label:'Kouzelný zvoneček'}
};
// ---------- seasons ----------
const SEASONS={jaro:{label:'Jaro',say:['Bylo jaro. Všechno se zelenalo, na mezích kvetly sedmikrásky a ptáci si stavěli hnízda.','Přišlo jaro. Sluníčko už hřálo, z hlíny vykukovaly sněženky a ptáci zpívali od rána.']},
 leto:{label:'Léto',say:['Bylo léto. Sluníčko hřálo, voněla tráva a večer cvrkali cvrčci.','Bylo teplé léto a dny byly dlouhé, že se ani nechtělo spát.']},
 podzim:{label:'Podzim',say:['Byl podzim. Listí na stromech zežloutlo a zčervenalo a vítr si s ním hrál.','Přišel podzim. Na stromech dozrávala jablka a ráno bývaly louky stříbrné od rosy.']},
 zima:{label:'Zima',say:['Byla zima. Napadl čerstvý sníh a mráz kreslil na okna květiny.','Byla zima a všude ležel bílý sníh, měkký jako peřina.']}};
const SEASON_DESC={zima:{les:'Les byl celý bílý, smrky měly sněhové čepice a ve sněhu byly vidět stopy zvířátek.',dvur:'Na statku bylo zasněženo, ze střech visely rampouchy a ve chlévě bylo od zvířátek teplo.',zahrada:'Zahrada spala pod sněhovou peřinou, na jabloních seděli vrabci a na plotě ležel sníh.',potok:'Potůček u kraje zamrzl, mezi ledovými krajkami ale ještě tiše zurčel.',hrad:'Hrad měl na věžích sněhové čepice a na nádvoří stál velký sněhulák.'},
 podzim:{les:'V lese to vonělo houbami a pod nohama šustilo barevné listí.',zahrada:'Na zahradě dozrávala jablka a dýně a v trávě ležely spadané hrušky.'}};
const WINTER=[['Potom se spustil déšť. {+dest} Kapky bubnovaly do listí a cestička se změnila v potůček.','Potom začalo hustě sněžit. Vločky padaly na čepice i na tlapky a cestička zmizela pod sněhem.'],
 ['Když déšť přestal, {-dest} vykouklo sluníčko a nad krajinou se rozzářila duha.','Když sněžení přestalo, vykouklo sluníčko a sníh se třpytil jako cukr.'],
 ['pod velký list lopuchu','pod hustý smrk'],['déšť i duha','sněžení i třpytivý sníh'],['na motýly a kytičky','na zasněžené stromy a stopy ve sněhu'],['přes louku','přes zasněženou louku'],
 ['do trávy pod velký strom','na pařez pod velký strom'],['v trávě malý stříbrný zvoneček','ve sněhu malý stříbrný zvoneček'],['V trávě cvrkali cvrčci {+cvrcci}','Sníh tiše šustil'],['{-cvrcci}',''],
 ['měkký mech a suchou trávu','suché listí a měkké peří'],['kapky vody na listu','trochu rozpuštěného sněhu'],['roste měkký mech','je závětří pod smrkem']];
const AGE_TXT={'34':'3–4 let (velmi jednoduchý děj, krátké věty, hodně opakování)','56':'5–6 let','7':'7–9 let (bohatší děj a slovní zásoba)'};
const MORALS={'':'Bez ponaučení',delit:'Dělit se',bat:'Nebát se',pomahat:'Pomáhat druhým',poslouchat:'Poslouchat rady'};

function generate(o){
  const season=SEASONS[o.season]?o.season:'';const place0=PLACES[o.place]||PLACES.les,place={...place0};
  if(SEASON_DESC[season]&&SEASON_DESC[season][o.place])place.desc=[SEASON_DESC[season][o.place]];if(season==='zima'){place.loop='vitr';place.mood='zima'}
  const hero=HEROES[o.hero]||HEROES.jezek,plot=o.plot||'kamarad',long=o.len==='long';
  const nm=(o.name||'').trim()||hero.name,g=o.name&&o.gender?o.gender:hero.g;const F=forms(nm,g);const v=(m,f)=>g==='m'?m:f;
  const kind=o.name&&(o.hero==='kluk'||o.hero==='holka')?'':hero.kind+' ';
  const hs=place.helpers.filter(h=>h.ch!==hero.ch);const h1=hs[0],h2=hs[1],h3=hs[2]||hs[1];const lost=h1;
  const hv=(h,m,f)=>h.g==='m'?m:f;const HF=h=>forms(h.name,h.g);
  const loopOn=place.loop?` {+${place.loop}}`:'',loopOff=place.loop?` {-${place.loop}}`:'';
  const P=[];const sc=(bg,...c)=>`{@${bg}:${c.filter(Boolean).join(',')}} `;
  // 1 intro
  P.push(sc(place.bg,hero.ch)+`Byl${v('','a')} jednou ${kind}${F.nom} a bydlel${v('','a')} ${place.home}. ${pick([v('Byl','Byla')+' zvědav'+v('ý','á')+' a vesel'+v('ý','á')+', ale někdy taky trochu bojácn'+v('ý','á')+'.',v('Měl','Měla')+' rád'+v('','a')+' dobrodružství, ale ještě raději '+v('měl','měla')+' své kamarády.'])} Každé ráno ${v('vyběhl','vyběhla')} ven, protáhl${v('','a')} se na sluníčku a ${hero.snd==='smich'?'zasmál'+v('','a')+' se':'pozdravil'+v('','a')+' celý svět'} {${hero.snd}}.`);
  P.push(`${pick(place.desc)}${loopOn} ${F.nom} tu znal${v('','a')} každý kout a každý kámen. ${pick(['Nejraději '+v('měl','měla')+' rána, kdy se všechno probouzelo a celý den byl ještě před ní.'.replace('před ní',v('před ním','před ní')),'Tady '+v('byl','byla')+' doma a tady '+v('byl','byla')+' šťastn'+v('ý','á')+'.'])}`);
  P.push(`Nejlepší kamarád${hv(h1,'','ka')} ${F.gen} ${hv(h1,'byl','byla')} ${h1.kind} ${h1.name} {${h1.snd}}. Spolu si hráli na schovávanou, závodili, kdo bude dřív u starého pařezu, a večer si vyprávěli, co všechno přes den zažili. ${h1.name} ${hv(h1,'byl','byla')} moudr${hv(h1,'ý','á')} a rozvážn${hv(h1,'ý','á')}, ${F.nom} zase rychl${v('ý','á')} a odvážn${v('ý','á')}. A tak se spolu nikdy nenudili.`);
  if(long)P.push(`Ráno to u ${F.gen} vždycky vonělo snídaní. Na stole stál hrnek teplého mléka a krajíc chleba s medem. ${F.nom} ${v('jedl','jedla')} a koukal${v('','a')} z okna, jaké bude počasí. Když svítilo sluníčko, ${v('věděl','věděla')}, že bude krásný den. Když pršelo, ${v('věděl','věděla')}, že bude krásný den taky, jen trochu mokřejší. Po snídani vždycky ${v('umyl','umyla')} hrnek, ${v('ustlal','ustlala')} postýlku a teprve potom ${v('vyrazil','vyrazila')} ven za kamarády.`);
  // 3 trigger
  const T={
   kamarad:`Jednoho rána ale ${HF(lost).nom} ${hv(lost,'nepřišel','nepřišla')}. ${F.nom} ${v('čekal','čekala')} a ${v('čekal','čekala')}, ${v('volal','volala')} a ${v('hledal','hledala')}, ale ${lost.kind} ${lost.name} nikde. „Kde jen může být?“ ${v('povzdechl','povzdechla')} si ${F.nom} a srdíčko ${v('mu','jí')} bušilo strachy. Nakonec se ${v('rozhodl','rozhodla')}: „Musím ${HF(lost).acc} najít!“`,
   poklad:`Jednoho rána ${v('našel','našla')} ${F.nom} pod kamenem starou mapu. Byla zmačkaná a trochu roztrhaná, ale bylo na ní vidět křížek a nápis: Tady je poklad. {kouzlo} „Poklad!“ ${v('vykřikl','vykřikla')} ${F.nom}. „Musím ho najít!“`,
   pomoc:`Jednoho rána ${v('uslyšel','uslyšela')} ${F.nom} tiché pípání. {ptak} Pod keřem seděl malý ptáček a nemohl vzlétnout, protože si poranil křidélko. Třásl se a díval se smutnýma očima. „Neboj se, já ti pomůžu,“ ${v('řekl','řekla')} ${F.nom}. Ale jak? To ${v('nevěděl','nevěděla')}.`,
   domu:`Jednoho dne se ${F.nom} ${v('vydal','vydala')} na procházku dál než obvykle. ${v('Šel','Šla')} a ${v('šel','šla')}, díval${v('','a')} se na motýly a kytičky, a najednou se ${v('rozhlédl','rozhlédla')} a nic kolem ${v('nepoznával','nepoznávala')}. „Kudy jsem ${v('přišel','přišla')}?“ ${v('zašeptal','zašeptala')}. Ztratil${v('','a')} se.`,
   kouzlo:`Jednoho rána ${v('našel','našla')} ${F.nom} v trávě malý stříbrný zvoneček. {zvonek} Když s ním zazvonil${v('','a')}, ozval se tenký hlásek: „Splním ti jedno přání. Ale jen jedno, tak si ho dobře rozmysli.“ {kouzlo} ${F.nom} ${v('nevěřil','nevěřila')} vlastním uším.`};
  P.push(sc(place.bg,hero.ch,plot==='kamarad'?'':plot==='pomoc'?'':'')+T[plot]);
  P.push(`Než ${v('vyrazil','vyrazila')}, ${v('sbalil','sbalila')} si ${F.nom} do batůžku všechno, co by se mohlo hodit. Krajíc chleba s máslem, červené jablíčko, malou lucerničku a klubíčko provázku. ${pick(['Batůžek byl skoro tak velký jako '+F.nom+' sám'.replace('sám',v('sám','sama'))+'.','Jablíčko '+v('dal','dala')+' navrch, aby se nepomačkalo.'])} Pak se ${v('podíval','podívala')} k obloze, zhluboka se ${v('nadechl','nadechla')} a ${v('řekl','řekla')}: „Tak jdeme na to!“`);
  // 4 set off
  P.push(`${F.nom} se ${v('vydal','vydala')} na cestu. {kroky} ${pick([v('Šel','Šla')+' přes louku, kolem velkého kamene a dál, než kdy předtím.','Cestička se vinula sem a tam a '+F.nom+' '+v('šel','šla')+' statečně dál.'])} ${long?'Po chvíli se zvedl vítr {vitr} a obloha se zatáhla. „Jen se nebát,“ '+v('řekl','řekla')+' si '+F.nom+' a '+v('šel','šla')+' dál.':''}`);
  // 5 helper 1
  const tip={kamarad:`„${HF(lost).nom}? Ráno jsem ${hv(lost,'ho','ji')} viděl${hv(h3,'','a')} běžet k velkému dubu,“ řekl${hv(h3,'','a')} ${h3.kind} ${h3.name}.`,poklad:`„Ten křížek znám,“ řekl${hv(h3,'','a')} ${h3.kind} ${h3.name}. „To je u starého dubu. Pojď, ukážu ti cestu.“`,pomoc:`„Ptáčkovi pomůže odpočinek a teplé hnízdo,“ poradil${hv(h3,'','a')} ${h3.kind} ${h3.name}. „A kousek dál roste měkký mech.“`,domu:`„Neboj,“ řekl${hv(h3,'','a')} ${h3.kind} ${h3.name}. „Když půjdeš za sluníčkem, dojdeš ke starému dubu. A odtamtud už cestu znáš.“`,kouzlo:`„Kouzelný zvoneček?“ podivil${hv(h3,'','a')} se ${h3.kind} ${h3.name}. „To si přej něco opravdu dobrého. Něco, z čeho budou mít radost i ostatní.“`};
  P.push(sc(place.bg,hero.ch,h3.ch)+`Cestou potkal${v('','a')} ${HF(h3).acc}. {${h3.snd}} ${hv(h3,'Seděl','Seděla')} na kraji cesty a zvědavě se díval${hv(h3,'','a')}. „Kam spěcháš, ${F.voc}?“ ${hv(h3,'zeptal','zeptala')} se. ${F.nom} ${hv(h3,'mu','jí')} všechno pověděl${v('','a')}. ${tip[plot]}`);
  P.push(`V poledne si sedli do trávy pod velký strom a ${F.nom} ${v('vytáhl','vytáhla')} z batůžku krajíc chleba. ${v('Rozlomil','Rozlomila')} ho napůl a jednu půlku ${v('podal','podala')} ${HF(h3).dat}. „Děkuju,“ řekl${hv(h3,'','a')} ${h3.name}, „s kamarádem chutná chleba dvakrát tak dobře.“ Chvíli jen tak leželi, dívali se na mraky a hádali, co připomínají. Jeden vypadal jako zajíc, druhý jako hrneček a třetí jako veliká ospalá ryba. {smich} Pak se zvedli a šli dál.`);
  if(long){
    P.push(sc(place.bg,hero.ch,h3.ch,h2.ch)+`Za chvíli k nim přiběhl${hv(h2,'','a')} ${h2.kind} ${h2.name}. {${h2.snd}} „Kam jdete? Můžu jít s vámi?“ ${hv(h2,'zeptal','zeptala')} se. „Jasně,“ ${v('řekl','řekla')} ${F.nom}, „ve třech se to lépe zvládne.“ ${h2.name} ${hv(h2,'znal','znala')} spoustu zkratek a tajných cestiček. Vedl${hv(h2,'','a')} je kolem ostružiní, přes paseku plnou borůvek a pod převislou skálou, kde kapala voda. {kapka} Cestou si zpívali, aby jim to šlo rychleji. {vesele}`);
    P.push(sc('potok',hero.ch,h2.ch,h3.ch)+`Pak došli k potoku. {+potok} Voda byla rychlá a studená a most nikde. „Jak se dostaneme na druhou stranu?“ ${v('povzdechl','povzdechla')} si ${F.nom}. Rozhlíželi se a ${h2.name} ${hv(h2,'ukázal','ukázala')} na kameny, které vykukovaly z vody jako schůdky. Šli opatrně, kámen po kameni, a drželi se za ruce. Uprostřed ${F.nom} ${v('uklouzl','uklouzla')} a málem ${v('spadl','spadla')} do vody. {voda} Ale ${h3.name} ${v('ho','ji')} chytil${hv(h3,'','a')} za ruku a ${hv(h3,'podržel','podržela')}. Na druhém břehu se všichni smáli úlevou. {smich} {-potok}`);
    P.push(sc(place.night,hero.ch,h3.ch)+`Šli spolu dlouho. Mezitím se začalo stmívat. Na nebi vyšly první hvězdy a někde nad nimi zahoukala sova. {sova} ${F.nom} se trochu ${v('bál','bála')}. Ve tmě vypadal každý keř jako medvěd a každý stín jako vlk. „Bojím se,“ ${v('přiznal','přiznala')} ${F.nom} potichu. „Já taky trochu,“ řekl${hv(h3,'','a')} ${h3.name}. „Ale když jsme spolu, je to poloviční strach.“ A opravdu. Když se drželi blízko u sebe, tma už nebyla tak strašidelná.`);
    P.push(`Když byla úplná tma, rozsvítil${v('','a')} ${F.nom} lucerničku z batůžku. Udělali si malý tábor pod smrkem, nanosili měkké jehličí a přikryli se listím jako peřinkou. V trávě cvrkali cvrčci {+cvrcci} a nad hlavou svítil měsíc. ${h3.name} ${hv(h3,'vyprávěl','vyprávěla')}, jak to vypadá na druhém konci lesa, kde ještě nikdy nebyli. ${F.nom} ${v('poslouchal','poslouchala')} a pomalu se ${v('mu','jí')} zavíraly oči. Ráno je probudil ptačí zpěv {ptak} a sluníčko, které jim zašimralo nos. Protáhli se, oklepali ze sebe jehličí a vyrazili dál. {-cvrcci}`);
    P.push(`Potom se spustil déšť. {+dest} Kapky bubnovaly do listí a cestička se změnila v potůček. ${F.nom} a ${h3.name} se schovali pod velký list lopuchu a čekali. Vyprávěli si pohádky, aby jim čas rychleji utekl. ${h3.name} ${hv(h3,'znal','znala')} jednu o kouzelném hrnečku a ${F.nom} zase o dráčkovi, který se bál tmy. Když déšť přestal, {-dest} vykouklo sluníčko a nad krajinou se rozzářila duha. {kouzlo}`);
  }
  const K={
   kamarad:`Nejdřív šli k velkému kamenu, kde si s ${HF(lost).ins} často hráli. Nic. Pak k jezírku. {kapka} Taky nic. ${F.nom} už ${v('byl','byla')} smutn${v('ý','á')} a unaven${v('ý','á')}. Ale pak ${v('uviděl','uviděla')} na zemi stopy, malé a známé. „To jsou ${hv(lost,'jeho','její')} stopy!“ ${v('vykřikl','vykřikla')}. Stopy vedly rovnou k velkému dubu.`,
   poklad:`Na mapě byla ještě hádanka: Kde stromy šeptají a voda zpívá, tam se poklad ukrývá. ${F.nom} dlouho ${v('přemýšlel','přemýšlela')}. „Stromy šeptají ve větru a voda zpívá v potoce,“ řekl${hv(h3,'','a')} ${h3.name}. „Takže hledáme starý dub u vody!“ A opravdu, kousek od potoka stál starý dub s dutinou ve kmeni.`,
   pomoc:`Večer se ochladilo a ptáček se třásl zimou. ${F.nom} ${v('přikryl','přikryla')} hnízdo velkým listem a celou noc u něj ${v('seděl','seděla')}, aby ptáček nebyl sám. ${v('Vyprávěl','Vyprávěla')} mu pohádky a ${v('zpíval','zpívala')} uspávanky. Ptáček poslouchal, mžoural očičkama a nakonec usnul.`,
   domu:`Jenže cestička se rozdělila na dvě. Jedna vedla doleva do tmavého houští, druhá doprava na sluníčko. ${F.nom} chvíli ${v('váhal','váhala')}. Pak si ${v('vzpomněl','vzpomněla')} na radu: jít za sluníčkem. A tak ${v('zahnul','zahnula')} doprava.`,
   kouzlo:`Cestou potkali spoustu zvířátek a každé by si přálo něco jiného. Jedno chtělo velký dort, druhé dlouhý ocas, třetí aby pořád svítilo sluníčko. ${F.nom} všechny ${v('poslouchal','poslouchala')} a ${v('přemýšlel','přemýšlela')}, co by bylo nejlepší. Přání bylo jen jedno a kamarádů tolik.`};
  if(long)P.push(K[plot]);
  // climax
  const C={
   kamarad:`U velkého dubu ${v('uslyšel','uslyšela')} ${F.nom} tiché volání. Pod kořeny seděl${hv(lost,'','a')} ${lost.kind} ${lost.name}! {${lost.snd}} Zapadl${hv(lost,'','a')} do díry a nemohl${hv(lost,'','a')} ven. ${F.nom} a ${h3.name} se chytili za ruce, natáhli se, co to šlo, a táhli, táhli, {tah} až ${HF(lost).acc} vytáhli ven. {pop}`,
   poklad:`U starého dubu ${v('začal','začala')} ${F.nom} hrabat. {krup} Hrabal${v('','a')} a hrabal${v('','a')}, až narazil${v('','a')} na malou dřevěnou truhličku. {bum} Uvnitř nebylo zlato ani drahokamy. Byla tam semínka, oříšky a malé zrcátko. A lístek: Poklad je to, o co se rozdělíš.`,
   pomoc:`Spolu ${/^[sz]/i.test(h3.name)?'se':'s'} ${HF(h3).ins} ${v('nasbíral','nasbírala')} ${F.nom} měkký mech a suchou trávu a ${v('postavil','postavila')} ptáčkovi teplé hnízdo. {kroky} Nosili mu semínka a kapky vody na listu. {kapka} Ptáček se pomalu zotavoval a třetí den zkusil zamávat křidélky.`,
   domu:`${v('Šel','Šla')} za sluníčkem, jak ${hv(h3,'mu','jí')} ${h3.name} ${hv(h3,'poradil','poradila')}, a najednou ${v('uviděl','uviděla')} starý dub. „Tenhle znám!“ ${v('vykřikl','vykřikla')} ${F.nom} radostí. Odtud už vedla známá cestička, kterou ${v('chodil','chodila')} každý den.`,
   kouzlo:`${F.nom} dlouho ${v('přemýšlel','přemýšlela')}. Mohl${v('','a')} si přát hromadu sladkostí, zlatou korunu nebo křídla. Ale pak se ${v('podíval','podívala')} na ${HF(h3).acc} a na všechny kamarády kolem. Vzal${v('','a')} zvoneček, zazvonil${v('','a')} {zvonek} a řekl${v('','a')}: „Přeju si, aby se všichni kamarádi měli rádi a nikdo nebyl smutný.“ {kouzlo}`};
  P.push(sc(place.bg,hero.ch,plot==='kamarad'?lost.ch:plot==='poklad'?'darky':plot==='kouzlo'?h3.ch:h3.ch)+C[plot]);
  const R={
   kamarad:`${lost.name} ${F.dat} skočil${hv(lost,'','a')} kolem krku. „Já věděl${hv(lost,'','a')}, že mě najdeš!“ A všichni tři se radovali tak, že se to rozléhalo široko daleko. {smich}`,
   poklad:`${F.nom} se ${v('usmál','usmála')}. Rozdělil${v('','a')} semínka a oříšky mezi všechny kamarády. Zasadili semínka a na jaře z nich vyrostly slunečnice vyšší než plot. A to byl ten největší poklad.`,
   pomoc:`Čtvrtý den ptáček vzlétl. Udělal kolečko nad hlavou ${F.gen}, zazpíval {ptak} a usedl ${v('mu','jí')} na rameno. „Děkuju,“ jako by říkal. Od té doby přilétal každé ráno a zpíval ${v('mu','jí')} pod okny.`,
   domu:`Doma už všichni čekali a dělali si starosti. Když ${v('ho','ji')} uviděli, rozběhli se naproti a objímali ${v('ho','ji')}. {zvonek} ${F.nom} poděkoval${v('','a')} ${HF(h3).dat} a pozval${v('','a')} ${hv(h3,'ho','ji')} na večeři.`,
   kouzlo:`A přání se splnilo. Ten den se všichni smáli, {smich} hráli si a dělili se o všechno, co měli. Stříbrný zvoneček pak ${F.nom} pověsil${v('','a')} nad dveře. A kdykoli zacinkal ve větru, každý si vzpomněl, že nejlepší přání je to, ze kterého mají radost i druzí.`};
  P.push(R[plot]+loopOff);
  P.push(sc(place.bg,hero.ch,h1.ch,h3.ch)+`Večer uspořádali kamarádi malou slavnost. Na pařezu prostřeli ubrousek z listu a každý přinesl, co měl. ${F.nom} ${v('rozdělil','rozdělila')} jablíčko z batůžku, ${h1.name} ${hv(h1,'přinesl','přinesla')} oříšky a ${h3.name} borůvky. Pak hrála muzika. {housle} Cvrček hrál na housličky, datel bubnoval do kmene a všichni tancovali, až se jim točila hlava. ${long?`Lucernička svítila a kolem ní poletovaly světlušky jako malé hvězdičky. ${F.nom} se ${v('díval','dívala')} na své kamarády a ${v('byl','byla')} moc ${v('šťastný','šťastná')}. „Bez vás bych to nezvládl${v('','a')},“ řekl${v('','a')}. „Ani my bez tebe,“ odpověděli kamarádi.`:''}`);
  // ending + moral
  const M={delit:`A ${F.nom} si od té doby pamatoval${v('','a')}, že když se dělíme, radosti je dvakrát víc.`,bat:`A ${F.nom} si od té doby pamatoval${v('','a')}, že strach je menší, když mu jdeme naproti.`,pomahat:`A ${F.nom} si od té doby pamatoval${v('','a')}, že pomáhat druhým je to nejkrásnější, co můžeme udělat.`,poslouchat:`A ${F.nom} si od té doby pamatoval${v('','a')}, že dobrá rada od kamaráda je k nezaplacení.`,'':''};
  P.push(sc(place.night,hero.ch,h3.ch)+`Večer, když se setmělo, ${v('ležel','ležela')} ${F.nom} v postýlce a ${v('díval','dívala')} se na hvězdy. Bylo to dlouhé a krásné dobrodružství. ${long?`V hlavě ${v('mu','jí')} ještě jednou proběhlo všechno, co se ten den stalo: ${plot==='kamarad'?'hledání kamaráda':plot==='poklad'?'stará mapa a truhlička':plot==='pomoc'?'malý ptáček pod keřem':plot==='domu'?'ztracená cestička':'stříbrný zvoneček'}, kameny v potoce, noc pod smrkem, déšť i duha. A hlavně kamarádi, kteří byli celou dobu s ${v('ním','ní')}. Za oknem tiše šuměl vítr a hvězdy svítily jako malé lucerničky. Někde daleko zahoukala sova, jako by říkala dobrou noc.`:''} ${M[o.moral||'']} A pak sladce usnul${v('','a')}. {vesele}`);
  if(season&&o.place!=='zima')P[1]=pick(SEASONS[season].say)+' '+P[1];
  // own recorded sounds: each once, spread through the middle of the story
  const own=(Array.isArray(o.mine)?o.mine:[]).filter(m=>m&&/^u\w+$/.test(m.id)).slice(0,4);const ownAt=[];
  own.forEach((m,k)=>{const i=Math.max(1,Math.min(P.length-2,1+Math.round((k+1)*(P.length-3)/(own.length+1))));P[i]=P[i].replace(/^((?:\{@[\w,:]+\} )?[^.!?]*[.!?])/,`$1 {${m.id}}`);ownAt.push(`${m.label} (${i+1}. odstavec)`)});
  let x=P.map(p=>p.replace(/\s+/g,' ').replace(/ ?(\{[+-]?\w+\})([.,!?…“]+)/g,'$2 $1').replace(/ ([.,!?])/g,'$1').trim()).join('\n\n');
  if(season==='zima'){WINTER.forEach(([a,b])=>{x=x.split(a).join(b)});x=x.replace(/\{([+-])(potok|ptaci|dest|cvrcci)\}/g,'').replace(/\{@(les|dvur|zahrada|potok):/g,'{@zima:').replace(/\{@noc:/g,'{@zimnoc:').replace(/ {2,}/g,' ')}
  if(season==='podzim')x=x.split('na motýly a kytičky').join('na barevné listí');
  const CL={kamarad:`najde ztraceného kamaráda a pomůže ${hv(lost,'mu','jí')} ven`,poklad:'najde truhličku s nečekaným pokladem a rozdělí se',pomoc:'postaví ptáčkovi hnízdo a stará se o něj, dokud nevzlétne',domu:'podle dobré rady najde cestu domů',kouzlo:'vybere přání, které udělá radost všem'};
  const plan=[`Úvod: ${cap(kind+nm)} žije ${place.home}.${season?` Roční období: ${SEASONS[season].label.toLowerCase()}.`:''}`,`Kamarádi: ${h1.kind} ${h1.name}, ${h3.kind} ${h3.name}${long?`, ${h2.kind} ${h2.name}`:''}.`,`Zápletka: ${PLOTS[plot].label}.`,
    `Cesta: ${nm} se vydá na cestu a potká ${HF(h3).acc} (${h3.kind})${long?`; čeká je potok, noc venku a ${season==='zima'?'sněžení':'déšť'}`:''}.`,`Vyvrcholení: ${nm} ${CL[plot]}.`,'Konec: slavnost s kamarády a usínání pod hvězdami.',
    ...(o.moral?[`Ponaučení: ${MORALS[o.moral]}.`]:[]),...(ownAt.length?['Moje zvuky: '+ownAt.join(', ')+'.']:[])].join('\n');
  const title=({kamarad:`Jak ${F.nom} hledal${v('','a')} kamaráda`,poklad:`${F.nom} a poklad`,pomoc:`${F.nom} a ptáček`,domu:`Jak ${F.nom} hledal${v('','a')} cestu domů`,kouzlo:`${F.nom} a kouzelný zvoneček`})[plot];
  const quiz=[{q:`Kdo byl hrdinou pohádky?`,o:shuffle([[hero.ch,cap(nm)],...Object.values(HEROES).filter(h=>h.ch!==hero.ch&&!['kluk','holka'].includes(h.ch)).slice(0,2).map(h=>[h.ch,h.label])]),a:0},
    {q:`Kde se pohádka odehrávala?`,o:shuffle([[place.bg,place.label],...Object.values(PLACES).filter(p=>p.bg!==place.bg).slice(0,2).map(p=>[p.bg,p.label])]),a:0},
    {q:`Kdo ${F.dat} cestou pomohl?`,o:shuffle([[h3.ch,cap(h3.kind)],...['krava','sova','kocka','kachna','pes','prase'].filter(c=>c!==h3.ch&&c!==hero.ch).slice(0,2).map(c=>[c,({krava:'Kravička',sova:'Sova',kocka:'Kočička',kachna:'Kachnička',pes:'Pejsek',prase:'Prasátko'})[c]])]),a:0}];
  quiz.forEach(q=>{const c=q.o.find(o=>o._ok);q.a=q.o.indexOf(c);q.o=q.o.map(o=>[o[0],o[1]])});
  return{plan,t:title,x,d:`${cap(hero.label)} ${nm} ${place.where}${season?`, ${SEASONS[season].label.toLowerCase()}`:''}.`,q:[`Co se ti na ${F.dat} nejvíc líbilo?`,`Co bys ${v('mu','jí')} poradil(a) ty?`,`Komu bys chtěl(a) pomoct ty?`],mood:place.mood,quiz}}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function shuffle(arr){arr[0]._ok=true;for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}

// ---------- prompt for Claude ----------
function prompt(o,ids){const hero=HEROES[o.hero],place=PLACES[o.place],nm=(o.name||'').trim()||hero.name;
  const own=(Array.isArray(o.mine)?o.mine:[]).filter(m=>m&&/^u\w+$/.test(m.id)).slice(0,4);
  return `Napiš originální českou pohádku pro děti ${AGE_TXT[o.age]||'3–8 let'} na předčítání nahlas.
Hrdina: ${hero.kind} jménem ${nm}${o.gender?` (${o.gender==='f'?'dívka':'chlapec'})`:''}. Místo: ${place.label}.${SEASONS[o.season]?` Roční období: ${SEASONS[o.season].label} (ať tomu odpovídá příroda, počasí i obrázky).`:''} Děj: ${PLOTS[o.plot].label}.${o.moral?` Ponaučení: ${MORALS[o.moral]}.`:''}
Délka: ${o.len==='long'?'950–1100 slov (asi 10 minut čtení)':'450–550 slov (asi 5 minut čtení)'}. Bez násilí a strašení, laskavý tón, dobrý konec, krátké věty, hodně přímé řeči.

Do textu vkládej značky:
- krátký zvuk {id} hned za slovo, ke kterému patří, zhruba jeden na 40 slov. Povolená id: ${ids.sounds.filter(i=>i[0]!=='u').join(', ')}${own.length?`\n- vlastní nahrané zvuky (id = co je slyšet), každý použij jednou tam, kde se hodí: ${own.map(m=>`${m.id} = ${m.label}`).join('; ')}`:''}
- dlouhý zvuk {+id} začne, {-id} ho o 3–5 vět dál nechá doznít. Povolená id: ${ids.loops.join(', ')}. Použij 1–3.
- obrázek scény {@pozadi:postava,postava} na začátek odstavce, kde začíná nová scéna, 6–10× za pohádku, max 3 postavy. Pozadí: ${ids.bg.join(', ')}. Postavy: ${ids.ch.join(', ')}. Hrdinu kresli jako "${hero.ch}".
Odstavce odděl prázdným řádkem. Nic jiného než tyto značky nepoužívej.

Vrať POUZE JSON bez dalšího textu:
{"plan":"osnova: 5–7 řádků oddělených \\n (úvod, postavy, zápletka, cesta, vyvrcholení, konec)","t":"název","d":"popis jednou větou","q":["3 otázky k povídání"],"x":"text pohádky se značkami","quiz":[{"q":"otázka","o":[["id obrázku z postav nebo pozadí","popisek"],["...","..."],["...","..."]],"a":index správné odpovědi}]} — quiz má 3 otázky.`}
function clean(st,ids){const S=new Set(ids.sounds),L=new Set(ids.loops),B=new Set(ids.bg),C=new Set(ids.ch);
  let x=String(st.x||'').replace(/\{([+-]?)(\w+)\}/g,(m,s,id)=>s?(L.has(id)?m:''):(S.has(id)?m:''));
  x=x.replace(/\{@([\w,:]+)\}/g,(m,spec)=>{const[b,l]=spec.split(':');if(!B.has(b))return'';return'{@'+b+':'+(l||'').split(',').filter(c=>C.has(c)).slice(0,3).join(',')+'}'});
  const open={};x.replace(/\{([+-])(\w+)\}/g,(m,s,id)=>{open[id]=(open[id]||0)+(s==='+'?1:-1)});
  Object.entries(open).forEach(([id,n])=>{if(n>0)x+=` {-${id}}`});
  const quiz=Array.isArray(st.quiz)?st.quiz.filter(q=>q&&q.q&&Array.isArray(q.o)&&q.o.length>=2&&Number.isInteger(q.a)&&q.a<q.o.length).map(q=>({q:String(q.q),o:q.o.slice(0,3).map(o=>[B.has(o[0])||C.has(o[0])?o[0]:'t:'+o[0],String(o[1]||o[0])]),a:q.a})).slice(0,3):[];
  return{plan:String(Array.isArray(st.plan)?st.plan.join('\n'):st.plan||'').slice(0,1500),t:String(st.t||'Pohádka na přání').slice(0,80),d:String(st.d||'').slice(0,200),q:(Array.isArray(st.q)?st.q:[]).map(String).slice(0,4),x,quiz}}
window.USACEK_WIZARD={SEASONS,HEROES,PLACES,PLOTS,MORALS,generate,prompt,clean,forms};
})();
