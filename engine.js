/* Nyújtás – rajzmotor és gyakorlatok (közös: nyujtas.html és az app)
   Koordináták: SVG, y lefelé nő, padló y = 301. Szög: 0 = fel, 90 = jobbra. */
(function(){
'use strict';
const TL=62,SHL=54,HD=15,HR=12,UA=32,FA=31,TH=46,SN=46,FT=13;
const W={torso:18,thigh:13,shin:11,foot:8,ua:10,fa:9};
const OL=4; // körvonal többlet-vastagsága
const rad=d=>d*Math.PI/180, dir=a=>[Math.sin(rad(a)),-Math.cos(rad(a))];
const add=(p,a,l)=>{const d=dir(a);return[p[0]+d[0]*l,p[1]+d[1]*l]};
const ang=(p,q)=>Math.atan2(q[0]-p[0],-(q[1]-p[1]))*180/Math.PI;
const mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
const f1=n=>n.toFixed(1);

function ik(H,T,l1,l2,s){
  let dx=T[0]-H[0],dy=T[1]-H[1],d=Math.hypot(dx,dy);
  d=Math.max(Math.abs(l1-l2)+.01,Math.min(d,l1+l2-.01));
  const b=Math.atan2(dx,-dy)*180/Math.PI;
  const al=Math.acos((l1*l1+d*d-l2*l2)/(2*l1*d))*180/Math.PI;
  const J=add(H,b+s*al,l1),E=add(H,b,d);return[J,E];
}
// láb/kar: {th,sh} szögek | {a|h,s} inverz kinematika | {k,a} pontok | {ko,ak,ao} térd = csípő+ko, boka = másik térd+ao
function limb(H,sp,l1,l2,ctx){
  if(sp.ko){const k=[H[0]+sp.ko[0],H[1]+sp.ko[1]],o=ctx[sp.ak];return[k,[o[0]+sp.ao[0],o[1]+sp.ao[1]]]}
  if(sp.k)return[sp.k,sp.a];
  if(sp.a)return ik(H,sp.a,l1,l2,sp.s);
  if(sp.h)return ik(H,sp.h,l1,l2,sp.s);
  const J=add(H,sp.th,l1);return[J,add(J,sp.sh,l2)];
}

/* ---------- kellékek ---------- */
const FLOOR_Y={floor:301,wall:301,bed:236};
const PROPS={
  floor:'<line x1="40" y1="301" x2="380" y2="301" stroke="var(--ny-line)" stroke-width="3" stroke-linecap="round"/>',
  yoga:'<rect x="78" y="295" width="290" height="7" rx="3.5" fill="var(--ny-mat)" stroke="var(--ny-matd)" stroke-width="1.5"/>',
  mattress:'<rect x="58" y="296" width="330" height="20" rx="7" fill="var(--ny-prop)" stroke="var(--ny-propd)" stroke-width="2"/><line x1="64" y1="301" x2="382" y2="301" stroke="var(--ny-propd)" stroke-width="1" stroke-dasharray="2 5" opacity=".6"/>',
  bed:'<rect x="48" y="250" width="9" height="51" rx="2" fill="var(--ny-propd)"/><rect x="243" y="250" width="9" height="51" rx="2" fill="var(--ny-propd)"/><rect x="38" y="234" width="222" height="18" rx="6" fill="var(--ny-prop)" stroke="var(--ny-propd)" stroke-width="2"/>',
  wall:'<rect x="282" y="66" width="24" height="235" fill="var(--ny-prop)" stroke="var(--ny-propd)" stroke-width="2"/><g stroke="var(--ny-propd)" stroke-width="1" opacity=".5"><line x1="282" y1="120" x2="306" y2="120"/><line x1="282" y1="180" x2="306" y2="180"/><line x1="282" y1="240" x2="306" y2="240"/></g>',
  top:'<rect x="78" y="180" width="290" height="126" rx="10" fill="var(--ny-mat)" stroke="var(--ny-matd)" stroke-width="2"/>'
};
function roller(r){const[x,y,R]=r;return`<circle cx="${x}" cy="${y}" r="${R}" fill="var(--ny-roll)" stroke="var(--ny-ol)" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="${(R*.5).toFixed(1)}" fill="var(--ny-rolli)" stroke="var(--ny-ol)" stroke-width="1.5"/>`}

/* ---------- gyakorlatok ---------- */
const GROUPS=[
  {id:'most',t:'Ha éppen érzéketlen',lead:'Amikor fekvés közben jön a zsibbadás: hajlítsd be a csípőt.'},
  {id:'nyujtas',t:'Nyújtás',lead:'A csípő elejét és a comb külső oldalát lazítják.'},
  {id:'ideg',t:'Ideg',lead:'Finom csúsztatás: az ideg mozgását segíti, nem nyújtja.'},
  {id:'erosites',t:'Erősítés',lead:'A farizom erősítése tehermentesíti a csípő elejét.'},
  {id:'henger',t:'Hengerezés',lead:'Zöld: itt hengerezz. Piros: ezt a részt kerüld.'}
];
const STRETCH=['30 mp','2–3× oldalanként','naponta'];
const kp=(A,o)=>Object.assign({},A,o);

const KC_A={p:[232,289],t:270,h:270,L:{th:90,sh:90,f:0},R:{th:92,sh:92,f:0},aL:{h:[236,297],s:-1},aR:{h:[234,297],s:-1}};
const PIL_A={p:[232,288],t:270,h:270,L:{th:91,sh:91,f:0},R:{th:92,sh:92,f:0},aL:{h:[236,296],s:-1},aR:{h:[234,296],s:-1},pil:400};
const GR_A={p:[216,268],t:-48,h:-30,R:{a:[282,297],s:-1,f:95},L:{ko:[38,6],ak:'R',ao:[-3,-5],f:40},aL:{h:[166,297],s:1},aR:{h:[163,297],s:1}};
const QR_A={p:[227,268],t:270,h:262,down:1,L:{th:95,sh:100,f:170},R:{th:108,sh:96,f:170},aL:{h:[205,296],s:1},aR:{h:[201,296],s:1}};
const UB_A={p:[233,277],t:285,h:290,R:{a:[298,297],s:-1,f:95},L:{a:[302,297],s:-1,f:95},aL:{h:[160,250],s:1},aR:{h:[158,250],s:1}};

const EX=[
/* ---- Ha éppen érzéketlen ---- */
{id:'terd-mellkas',g:'most',t:'Térd a mellkashoz',dose:['10–20 mp','amikor jelentkezik'],timer:{sec:20},prop:['floor','yoga'],view:'oldalnézet',track:'kL',
 steps:['Ha hanyatt fekve, kinyújtott lábbal jön az érzéketlenség, ne várd ki.','Húzd fel a bal térdedet, és két kézzel öleld a mellkasodhoz.','Tartsd 10–20 mp-ig, lazán lélegezz: általában ennyi idő alatt visszajön az érzés.'],
 keys:[
  {lab:'Hanyatt, kinyújtott lábbal jön az érzéketlenség',tr:1500,hold:1200,P:KC_A},
  {lab:'Bal térd a mellkashoz: 10–20 mp, és visszajön az érzés',tr:1800,hold:2800,P:kp(KC_A,{L:{th:-30,sh:120,f:30},aL:{h:[212,250],s:-1},aR:{h:[210,250],s:-1}})}]},
{id:'parna',g:'most',t:'Párna a térd alá alváshoz',dose:['alváshoz','minden éjjel'],timer:null,prop:['mattress'],view:'oldalnézet',track:'kL',
 steps:['Hanyatt fekve tegyél egy párnát vagy összehajtott takarót a térded alá.','Így a csípőd enyhén hajlított marad, és nem nyomja az ideget.','Kerüld, hogy órákig kinyújtott csípővel feküdj.'],
 tip:'Ez nem gyakorlat, hanem fekvési tanács: így éjszaka nem jön elő a panasz.',
 keys:[
  {lab:'Egyenes láb órákig: a csípő kinyújtva nyomja az ideget',tr:1500,hold:1400,P:PIL_A},
  {lab:'Párna a térd alá: a csípő enyhén hajlított',tr:1900,hold:2800,P:kp(PIL_A,{L:{th:67,sh:119,f:30},R:{th:69,sh:117,f:30},pil:278})}]},
/* ---- Nyújtás ---- */
{id:'csipohajlito',g:'nyujtas',t:'Csípőhajlító-nyújtás féltérdelésben',dose:STRETCH,timer:{sec:30},prop:['floor','yoga'],view:'oldalnézet',track:'p',arcN:[0,-1],arcOff:0,arcShift:[26,-18],
 steps:['Térdelj a bal térdedre, a jobb talpad legyen elöl.','Feszítsd meg a farizmodat, és billentsd hátra a medencédet; ne homoríts.','Told a csípődet néhány centit előre, amíg a bal lágyékodban nyújtást érzel.'],
 keys:[
  {lab:'Kiinduló helyzet: térdelés, egyenes törzs',tr:1600,hold:1200,P:{p:[180,252],t:0,h:0,L:{a:[128,294],s:-1,f:245},R:{a:[232,295],s:-1,f:90},aL:{h:[186,252],s:1},aR:{h:[183,252],s:1}}},
  {lab:'Medence hátra, csípő előre: tartsd 30 mp-ig',tr:1800,hold:2800,P:{p:[194,257],t:-4,h:-4,L:{a:[128,294],s:-1,f:245},R:{a:[232,295],s:-1,f:90},aL:{h:[198,257],s:1},aR:{h:[195,257],s:1}}}]},
{id:'thomas',g:'nyujtas',t:'Thomas-nyújtás az ágy szélén',dose:STRETCH,timer:{sec:30},prop:['floor','bed'],view:'oldalnézet',track:'aL',
 steps:['Feküdj az ágy végére úgy, hogy a bal lábad szabadon lelógjon.','Két kézzel húzd a jobb térdedet a mellkasodhoz.','Hajlítsd a bal sarkadat az ágy felé; a csípőd maradjon lent, ne homoríts.'],
 keys:[
  {lab:'Jobb térd a mellkason, a bal láb lazán lóg',tr:1600,hold:1200,P:{p:[252,226],t:270,h:270,R:{th:320,sh:120,f:40},L:{th:100,sh:176,f:110},aL:{h:[224,193],s:-1},aR:{h:[222,193],s:-1}}},
  {lab:'Bal sarok az ágy alá: tartsd 30 mp-ig',tr:1800,hold:2800,P:{p:[252,226],t:270,h:270,R:{th:320,sh:120,f:40},L:{th:103,sh:222,f:205},aL:{h:[224,193],s:-1},aR:{h:[222,193],s:-1}}}]},
{id:'negyfeju',g:'nyujtas',t:'Négyfejű combizom-nyújtás állva',dose:STRETCH,timer:{sec:30},prop:['floor'],view:'oldalnézet',track:'aL',
 steps:['Állj egyenesen, a jobb kezeddel támaszkodj meg, ha kell.','Fogd meg a bal bokádat, és húzd a sarkadat a farod felé.','A térdeid maradjanak egymás mellett, a medencédet billentsd kicsit hátra.'],
 keys:[
  {lab:'Egyenes állás',tr:1600,hold:1000,P:{p:[200,205],t:0,h:0,R:{a:[204,297],s:-1,f:90},L:{th:180,sh:180,f:90},aL:{h:[200,203],s:1},aR:{h:[204,203],s:1}}},
  {lab:'Bal sarok a far felé: tartsd 30 mp-ig',tr:1900,hold:2800,P:{p:[200,205],t:6,h:6,R:{a:[204,297],s:-1,f:90},L:{th:196,sh:350,f:300},aL:{h:[181,205],s:1},aR:{h:[255,160],s:1}}}]},
{id:'fal',g:'nyujtas',t:'Comb külső oldala a falnál',dose:STRETCH,timer:{sec:30},prop:['wall'],view:'szemből',front:1,order:['L','aR','R','body','aL'],track:'p',arcN:[0,-1],arcOff:0,arcShift:[42,12],
 steps:['Állj a bal oldaladdal a fal mellé, a bal kezeddel támaszkodj.','Keresztezd a bal lábadat a jobb mögött.','Told a csípődet a fal felé, a felsőtested dőljön kicsit el a faltól.'],
 keys:[
  {lab:'Bal láb keresztben a jobb mögött',tr:1600,hold:1200,P:{p:[200,212],t:0,h:0,L:{a:[186,297],s:1,f:255},R:{a:[198,297],s:1,f:105},aL:{h:[226,262],s:-1},aR:{h:[176,262],s:1}}},
  {lab:'Csípő a fal felé: tartsd 30 mp-ig',tr:1800,hold:2800,P:{p:[220,216],t:-12,h:-12,L:{a:[186,297],s:1,f:255},R:{a:[198,297],s:1,f:105},aL:{h:[278,165],s:1},aR:{h:[204,216],s:1}}}]},
{id:'negyes',g:'nyujtas',t:'Farizom-nyújtás („4-es”)',dose:STRETCH,timer:{sec:30},prop:['floor','yoga'],view:'oldalnézet',track:'kR',
 steps:['Feküdj a hátadra, a talpaid legyenek a földön.','Tedd a bal bokádat a jobb térded fölé.','Fogd meg a jobb combodat, és húzd a mellkasod felé, amíg a bal farizmodban nyújtást érzel.'],
 keys:[
  {lab:'Bal boka a jobb térdre',tr:1500,hold:1200,P:{p:[232,289],t:270,h:270,R:{th:45,sh:160,f:95},L:{k:[274,272],a:[262,255],f:60},aL:{h:[240,296],s:-1},aR:{h:[238,296],s:-1}}},
  {lab:'Jobb comb a mellkas felé: tartsd 30 mp-ig',tr:1800,hold:2800,P:{p:[232,289],t:270,h:270,R:{th:4,sh:94,f:2},L:{k:[266,258],a:[240,240],f:60},aL:{h:[236,250],s:-1},aR:{h:[234,250],s:-1}}}]},
/* ---- Ideg ---- */
{id:'idegcsusztatas',g:'ideg',t:'Idegcsúsztatás oldalfekvésben',dose:['10 ismétlés','lassan','ne tartsd ki'],timer:{reps:10},prop:['top'],view:'felülnézet',track:'kL',noShadow:1,
 steps:['Feküdj a jobb oldaladra, a bal térded legyen behajlítva.','Vidd a bal combodat hátra, közben a fejedet hajtsd hátra.','Hozd a combodat előre, a fejedet pedig előre, az állad a mellkasod felé.'],
 tip:'Ezzel nem nyújtod az ideget, csak finoman mozgatod a helyén. Nem szabad fájnia vagy erősen bizseregnie.',
 keys:[
  {lab:'Comb előre, fej előre',tr:1300,hold:300,P:{p:[240,238],t:270,h:302,L:{th:45,sh:135,f:45},R:{th:96,sh:112,f:22},aL:{h:[214,210],s:-1},aR:{h:[160,198],s:1}}},
  {lab:'Comb hátra, fej hátra',tr:1300,hold:300,P:{p:[240,238],t:270,h:244,L:{th:115,sh:160,f:70},R:{th:96,sh:112,f:22},aL:{h:[214,210],s:-1},aR:{h:[160,198],s:1}}}]},
/* ---- Erősítés ---- */
{id:'hid',g:'erosites',t:'Farizomhíd',dose:['12 ismétlés','2–3 sorozat','hetente 3×'],timer:{reps:12},prop:['floor','yoga'],view:'oldalnézet',track:'p',arcN:[-1,0],arcOff:0,arcShift:[-10,-40],
 steps:['Feküdj a hátadra, a térdeid legyenek behajlítva, a talpaid a földön.','Feszítsd meg a farizmodat, és emeld meg a csípődet, amíg a törzsed és a combod egy vonalba kerül.','Tartsd meg 2 mp-ig, majd lassan engedd le.'],
 keys:[
  {lab:'Talp a földön, térd behajlítva',tr:1200,hold:700,P:{p:[212,289],n:[150,289],h:270,R:{a:[272,295],s:-1,f:95},L:{a:[277,295],s:-1,f:95},aL:{h:[226,296],s:-1},aR:{h:[223,296],s:-1}}},
  {lab:'Farizom megfeszít, csípő fel: 2 mp',tr:1300,hold:1200,P:{p:[208,255],n:[150,287],h:262,R:{a:[272,295],s:-1,f:95},L:{a:[277,295],s:-1,f:95},aL:{h:[226,296],s:-1},aR:{h:[223,296],s:-1}}}]},
{id:'kagylo',g:'erosites',t:'Kagyló',dose:['15 ismétlés','2–3 sorozat','hetente 3×'],timer:{reps:15},prop:['floor','yoga'],view:'szemből',front:1,feet:0,order:['aR','R','body','L','aL'],track:'kL',
 steps:['Feküdj a jobb oldaladra, a térdeidet hajlítsd be kb. 45 fokban.','A sarkaid maradjanak egymáson.','Nyisd fel a bal térdedet, de a medencéd ne forduljon hátra; lassan engedd vissza.'],
 keys:[
  {lab:'Oldalfekvés, sarkak együtt',tr:1100,hold:500,P:{p:[232,281],t:270,h:270,R:{k:[266,291],a:[298,293],f:0},L:{k:[266,281],a:[298,287],f:0},aR:{h:[118,288],s:1},aL:{h:[226,268],s:-1}}},
  {lab:'Felső térd nyit, a sarkak összeérnek',tr:1100,hold:700,P:{p:[232,281],t:270,h:270,R:{k:[266,291],a:[298,293],f:0},L:{k:[262,246],a:[297,287],f:0},aR:{h:[118,288],s:1},aL:{h:[226,268],s:-1}}}]},
{id:'labemeles',g:'erosites',t:'Oldalfekvéses lábemelés',dose:['15 ismétlés','2–3 sorozat','hetente 3×'],timer:{reps:15},prop:['floor','yoga'],view:'szemből',front:1,feet:0,order:['aR','R','body','L','aL'],track:'aL',
 steps:['Feküdj a jobb oldaladra, az alsó lábadat kicsit hajlíthatod a stabilitásért.','A felső (bal) lábadat nyújtva, a sarkadat vezetve emeld fel kb. 30–40 fokig.','A lábfejed előre nézzen, ne felfelé; lassan engedd vissza.'],
 keys:[
  {lab:'Oldalfekvés, lábak egymáson',tr:1100,hold:500,P:{p:[232,281],t:270,h:270,R:{th:92,sh:92,f:0},L:{th:100,sh:100,f:0},aR:{h:[118,288],s:1},aL:{h:[226,268],s:-1}}},
  {lab:'Felső láb fel, nyújtva',tr:1100,hold:700,P:{p:[232,281],t:270,h:270,R:{th:92,sh:92,f:0},L:{th:66,sh:66,f:0},aR:{h:[118,288],s:1},aL:{h:[226,268],s:-1}}}]},
/* ---- Hengerezés ---- */
{id:'henger-far',g:'henger',t:'Farizom hengerezése „4-es”-ben',dose:['60 mp','lassan gurulj'],timer:{sec:60},prop:['floor'],roller:[212,289,12],view:'oldalnézet',track:'p',arcN:[0,-1],arcOff:32,
 steps:['Ülj a hengerre a bal farizmoddal, a kezeiddel támaszkodj hátul.','Tedd a bal bokádat a jobb térdedre („4-es”), és dőlj kicsit a bal oldalra.','Gurulj lassan előre-hátra; az érzékeny pontokon megállhatsz néhány másodpercre.'],
 keys:[
  {lab:'Henger a bal farizom alatt, bal boka a jobb térden',tr:1700,hold:900,P:GR_A},
  {lab:'Gurulj lassan előre-hátra a bal farizmon.',tr:1700,hold:900,P:kp(GR_A,{p:[204,268]})}]},
{id:'henger-comb',g:'henger',t:'Comb elejének hengerezése',dose:['60 mp','lassan gurulj'],timer:{sec:60},prop:['floor'],roller:[250,289,12],view:'oldalnézet',track:'p',arcN:[0,-1],arcOff:26,
 zones:[{seg:'thighL',a:.05,b:.42,c:'bad'},{seg:'thighL',a:.48,b:.92,c:'ok'}],
 steps:['Feküdj hasra, a kezeiddel támaszkodj; a henger a bal combod közepe alatt legyen.','Gurulj lassan a térded fölé, majd vissza, a comb elejének közepén.','A comb felső-külső részét és a csípőcsont elejét kerüld: ott fut az ideg.'],
 keys:[
  {lab:'Henger a comb közepén',tr:1700,hold:900,P:QR_A},
  {lab:'Gurulj a térd fölé, a felső-külső részt kerüld',tr:1700,hold:900,P:kp(QR_A,{p:[211,268],aL:{h:[189,296],s:1},aR:{h:[185,296],s:1}})}]},
{id:'henger-hat',g:'henger',t:'Hát felső részének hengerezése',dose:['60 mp','lassan gurulj'],timer:{sec:60},prop:['floor'],roller:[200,289,12],view:'oldalnézet',track:'p',arcN:[0,-1],arcOff:0,arcShift:[22,12],
 zones:[{seg:'torso',a:0,b:.38,c:'bad'},{seg:'torso',a:.5,b:.9,c:'ok'}],
 steps:['Feküdj hanyatt, a henger a hátad közepe alatt legyen, a kezeid a tarkódon.','Emeld meg a csípődet, és gurulj lassan a lapockáidig.','A derekadra ne gurulj: az ágyéki gerincre ne tegyél hengert.'],
 keys:[
  {lab:'Henger a hát közepén, kezek a tarkón',tr:1700,hold:900,P:UB_A},
  {lab:'Csípő fel, gurulj a lapockákig, a derékra ne',tr:1700,hold:900,P:kp(UB_A,{p:[251,282]})}]}
];
EX.forEach((e,i)=>{e.n=i+1});

/* ---------- időzítés ---------- */
const lerp=(a,b,k)=>{
  if(typeof a==='number')return a+(b-a)*k;
  if(Array.isArray(a))return a.map((v,i)=>lerp(v,b[i],k));
  if(a&&typeof a==='object'){const o={};for(const key in a)o[key]=lerp(a[key],b[key],k);return o}
  return a;
};
const ease=k=>k<.5?2*k*k:1-((-2*k+2)**2)/2;
const cycle=ex=>ex.keys.reduce((s,k)=>s+k.tr+k.hold,0);
function poseAt(ex,ms){
  const K=ex.keys,tot=cycle(ex);let t=((ms%tot)+tot)%tot;
  for(let i=0;i<K.length;i++){
    const j=(i-1+K.length)%K.length,k=K[i];
    if(t<k.tr)return{P:lerp(K[j].P,k.P,ease(t/k.tr)),lab:k.lab,i,from:j,moving:true,hold:0};
    t-=k.tr;if(t<k.hold)return{P:k.P,lab:k.lab,i,from:j,moving:false,hold:t/k.hold};t-=k.hold;
  }
  return{P:K[0].P,lab:K[0].lab,i:0,from:K.length-1,moving:false,hold:0};
}

/* ---------- csontváz ---------- */
function skel(ex,P){
  const p=P.p,t=P.n?ang(p,P.n):P.t,front=ex.front,perp=dir(t+90);
  const neck=add(p,t,TL),sh=add(p,t,SHL),h=P.h??t,head=add(neck,h,HD);
  const off=(q,s,l)=>front?[q[0]+perp[0]*l*s,q[1]+perp[1]*l*s]:q;
  const S={p,t,h,neck,sh,head,perp,hip:{L:off(p,1,10),R:off(p,-1,10)},shd:{L:off(sh,1,17),R:off(sh,-1,17)}};
  const kn={};
  for(const s of['R','L']){
    const[k,a]=limb(S.hip[s],P[s],TH,SN,kn);kn[s]=k;
    S['k'+s]=k;S['a'+s]=a;S['t'+s]=add(a,P[s].f,FT);
    const[e,hd]=limb(S.shd[s],P['a'+s],UA,FA,kn);S['e'+s]=e;S['h'+s]=hd;
  }
  return S;
}
const PTS=['p','neck','head','kL','kR','aL','aR','eL','eR','hL','hR'];

/* ---------- rajz ---------- */
// szakaszok: [a,b,szín,vastagság]; előbb minden körvonal, rá a kitöltések
function strokes(segs){
  let o='',f='';
  for(const[a,b,c,w]of segs){
    const d=`x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}"`;
    o+=`<line ${d} stroke="var(--ny-ol)" stroke-width="${w+OL}" stroke-linecap="round"/>`;
    f+=`<line ${d} stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  }
  return o+f;
}
function headSVG(ex,S,P){
  const c=S.head,h=S.h;let s='';
  if(ex.front){
    const pp=dir(h+90),u=dir(h);
    s+=`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${HR}" fill="var(--ny-skin)" stroke="var(--ny-ol)" stroke-width="2.5"/>`;
    for(const sg of[1,-1])s+=`<circle cx="${f1(c[0]+u[0]*1.5+pp[0]*4.5*sg)}" cy="${f1(c[1]+u[1]*1.5+pp[1]*4.5*sg)}" r="1.9" fill="var(--ny-ol)"/>`;
    return s;
  }
  const fd=h+(P.down?-90:90),F=dir(fd),U=dir(h);
  const tip=[c[0]+F[0]*(HR+6)-U[0]*1.5,c[1]+F[1]*(HR+6)-U[1]*1.5];
  const b1=add(c,fd-34,HR-2),b2=add(c,fd+10,HR-2);
  s+=`<path d="M${f1(b1[0])} ${f1(b1[1])}L${f1(tip[0])} ${f1(tip[1])}L${f1(b2[0])} ${f1(b2[1])}Z" fill="var(--ny-skin)" stroke="var(--ny-ol)" stroke-width="2.2" stroke-linejoin="round"/>`;
  s+=`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${HR}" fill="var(--ny-skin)" stroke="var(--ny-ol)" stroke-width="2.5"/>`;
  // haj a tarkón
  s+=`<path d="${arcPath(c,HR,fd+150,fd+255)}" fill="none" stroke="var(--ny-hair)" stroke-width="4.5" stroke-linecap="round"/>`;
  const e=[c[0]+F[0]*5.5+U[0]*3,c[1]+F[1]*5.5+U[1]*3];
  s+=`<circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="1.9" fill="var(--ny-ol)"/>`;
  return s;
}
function arcPath(c,r,a0,a1){
  const A=add(c,a0,r-2.5),B=add(c,a1,r-2.5);
  return`M${f1(A[0])} ${f1(A[1])}A${r-2.5} ${r-2.5} 0 0 1 ${f1(B[0])} ${f1(B[1])}`;
}
function figureSVG(ex,P,S){
  S=S||skel(ex,P);
  const front=ex.front,part={};
  for(const s of['L','R']){
    const c=s==='L'?'var(--ny-hi)':(front?'var(--ny-near)':'var(--ny-far)');
    const seg=[[S.hip[s],S['k'+s],c,W.thigh],[S['k'+s],S['a'+s],c,W.shin]];
    if(ex.feet!==0)seg.push([S['a'+s],S['t'+s],c,W.foot]);
    part[s]=strokes(seg);
    const ac=(s==='L'||front)?'var(--ny-near)':'var(--ny-far)';
    part['a'+s]=strokes([[S.shd[s],S['e'+s],ac,W.ua],[S['e'+s],S['h'+s],ac,W.fa]]);
  }
  let body='';
  if(front){
    const q=[S.shd.L,S.shd.R,S.hip.R,S.hip.L].map(v=>f1(v[0])+','+f1(v[1])).join(' ');
    body+=strokes([[S.sh,S.neck,'var(--ny-skin)',8]]);
    body+=`<polygon points="${q}" fill="var(--ny-near)" stroke="var(--ny-ol)" stroke-width="6" stroke-linejoin="round"/><polygon points="${q}" fill="var(--ny-near)" stroke="var(--ny-near)" stroke-width="2" stroke-linejoin="round"/>`;
  }else{
    body+=strokes([[S.p,S.sh,'var(--ny-near)',W.torso],[S.sh,S.neck,'var(--ny-skin)',8]]);
  }
  body+=headSVG(ex,S,P);
  part.body=body;
  return(ex.order||['aR','R','body','L','aL']).map(k=>part[k]).join('');
}
function shadowSVG(ex,S){
  if(ex.noShadow)return'';
  const prop=ex.prop.includes('bed')?'bed':'floor',fy=FLOOR_Y[prop];
  let xs=PTS.map(k=>S[k]).filter(q=>q&&q[1]>fy-46).map(q=>q[0]);
  if(!xs.length)xs=PTS.map(k=>S[k][0]);
  let a=Math.min(...xs)-10,b=Math.max(...xs)+10;
  if(prop==='bed'){a=Math.max(a,44);b=Math.min(b,254)}
  const y=fy+(ex.prop.includes('yoga')?-5:ex.prop.includes('mattress')?-4:1);
  return`<ellipse cx="${f1((a+b)/2)}" cy="${f1(y)}" rx="${f1((b-a)/2)}" ry="5" fill="var(--ny-shadow)"/>`;
}
function zonesSVG(ex,S){
  if(!ex.zones)return'';
  return ex.zones.map(z=>{
    const[A,B]=z.seg==='torso'?[S.p,S.sh]:z.seg==='thighL'?[S.hip.L,S.kL]:[S.kL,S.aL];
    const a=mix(A,B,z.a),b=mix(A,B,z.b);
    return`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="var(--ny-${z.c})" stroke-width="22" stroke-linecap="round" opacity=".55"/>`;
  }).join('');
}
// mozgásirány-ív: a követett pont két kulcspozíciója között, a test súlypontjától elfelé tolva
const arcCache=new WeakMap();
function arcOf(ex){
  if(arcCache.has(ex))return arcCache.get(ex);
  const S0=skel(ex,ex.keys[0].P),S1=skel(ex,ex.keys[1].P),k=ex.track;
  const A=S0[k],B=S1[k];let r=null;
  if(A&&B&&Math.hypot(B[0]-A[0],B[1]-A[1])>5){
    const cen=PTS.reduce((s,q)=>[s[0]+(S0[q][0]+S1[q][0])/2,s[1]+(S0[q][1]+S1[q][1])/2],[0,0]).map(v=>v/PTS.length);
    const M=mix(A,B,.5),dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy);
    let n=[-dy/L,dx/L];
    if((M[0]-cen[0])*n[0]+(M[1]-cen[1])*n[1]<0)n=[-n[0],-n[1]];
    if(ex.arcN){const q=Math.hypot(...ex.arcN);n=[ex.arcN[0]/q,ex.arcN[1]/q]}
    const off=ex.arcOff??16,bul=Math.max(8,L*.32),D=ex.arcShift||[0,0];
    const sh=(q,o)=>[q[0]+n[0]*o+D[0],q[1]+n[1]*o+D[1]];
    r={A:sh(A,off),B:sh(B,off),C:sh(M,off+bul*2)};
  }
  arcCache.set(ex,r);return r;
}
function arrowSVG(ex,st){
  const r=arcOf(ex);if(!r)return'';
  const fwd=st.i===1,[S,E]=fwd?[r.A,r.B]:[r.B,r.A],C=r.C;
  const tx=E[0]-C[0],ty=E[1]-C[1],tl=Math.hypot(tx,ty),u=[tx/tl,ty/tl],v=[-u[1],u[0]];
  const base=[E[0]-u[0]*9,E[1]-u[1]*9];
  const op=st.moving?1:.32;
  return`<g opacity="${op}"><path d="M${f1(S[0])} ${f1(S[1])}Q${f1(C[0])} ${f1(C[1])} ${f1(base[0])} ${f1(base[1])}" fill="none" stroke="var(--ny-arrow)" stroke-width="3" stroke-dasharray="6 5" stroke-linecap="round"/>`+
    `<path d="M${f1(E[0]+u[0]*2)} ${f1(E[1]+u[1]*2)}L${f1(base[0]+v[0]*6)} ${f1(base[1]+v[1]*6)}L${f1(base[0]-v[0]*6)} ${f1(base[1]-v[1]*6)}Z" fill="var(--ny-arrow)"/></g>`;
}
function pillowSVG(P){
  if(P.pil==null)return'';
  return`<ellipse cx="${f1(P.pil)}" cy="286" rx="24" ry="10" fill="var(--ny-pil)" stroke="var(--ny-ol)" stroke-width="2"/><path d="M${f1(P.pil-14)} 283Q${f1(P.pil)} 279 ${f1(P.pil+14)} 283" fill="none" stroke="var(--ny-ol)" stroke-width="1.2" opacity=".45"/>`;
}
// a teljes dinamikus réteg egy adott pillanatban
function frame(ex,ms){
  const st=poseAt(ex,ms),S=skel(ex,st.P);
  return{st,svg:shadowSVG(ex,S)+(ex.roller?roller(ex.roller):'')+pillowSVG(st.P)+figureSVG(ex,st.P,S)+zonesSVG(ex,S)+arrowSVG(ex,st)};
}
function frameKey(ex,k){
  const K=ex.keys[k],st={P:K.P,lab:K.lab,i:k,moving:false,hold:1},S=skel(ex,K.P);
  return{st,svg:shadowSVG(ex,S)+(ex.roller?roller(ex.roller):'')+pillowSVG(K.P)+figureSVG(ex,K.P,S)+zonesSVG(ex,S)+arrowSVG(ex,{i:1,moving:true})};
}
function shell(ex,cls){
  return`<svg class="ny ${cls||''}" viewBox="50 76 320 236" role="img" aria-label="${esc(ex.t)}, animáció"><g>${ex.prop.map(p=>PROPS[p]).join('')}</g><g class="ny-dyn"></g></svg>`;
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- színek (világos / sötét) ---------- */
const CSS=`.ny{--ny-near:light-dark(#2e6e80,#5aaec4);--ny-far:light-dark(#a9c3cc,#3f5a64);--ny-hi:light-dark(#f2541b,#ff7a45);--ny-ol:light-dark(#143039,#061014);--ny-skin:light-dark(#f6cda9,#e6b48c);--ny-hair:light-dark(#4a3a30,#2a201a);--ny-line:light-dark(#c9d7dc,#33454d);--ny-prop:light-dark(#dde8ec,#26353c);--ny-propd:light-dark(#9fb3bb,#4a5f68);--ny-mat:light-dark(#bfe0d4,#1f4a42);--ny-matd:light-dark(#7fb5a2,#2f6d60);--ny-roll:light-dark(#4b8fd1,#3f7fbf);--ny-rolli:light-dark(#bcdaf5,#9cc4ea);--ny-pil:light-dark(#fff3d6,#d9cba8);--ny-shadow:light-dark(rgba(20,48,57,.16),rgba(0,0,0,.45));--ny-ok:#22b24c;--ny-bad:#e5333b;--ny-arrow:light-dark(#7b3fd6,#c4a2ff)}
.ny{display:block;width:100%;height:auto;aspect-ratio:320/236}`;
function injectCSS(){if(document.getElementById('ny-css'))return;const s=document.createElement('style');s.id='ny-css';s.textContent=CSS;document.head.appendChild(s)}

window.NY={EX,GROUPS,PROPS,poseAt,frame,frameKey,shell,cycle,esc,injectCSS};
})();
