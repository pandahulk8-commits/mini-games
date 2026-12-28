'use strict';
// Playing with friends: a room with a code, up to five players, a race or a drive together, chat, horns,
// and a friend riding along in your car or on your bike. Nobody's car can be damaged in here.
const MPV=1,MPMAX=5,MPSITE='https://pandahulk8-commits.github.io/mini-games/highway/';
const MP={on:0,host:0,code:'',slot:-1,ps:[],st:'lobby',cfg:{mode:'race',map:'pk',time:'dopahar',wx:'saaf'},run:0,mode:'race',grid:[],ride:-1,paint:null,ui:false,menu:false,goAt:0,drv:null,over:0,busy:'',lat:0,log:[],chat:false,keep:null,seq:0};
const mpP=s=>MP.ps.find(p=>p.s===s),mpMe=()=>mpP(MP.slot),mpNum=(v,a,b,d=0)=>Number.isFinite(v)?clamp(v,a,b):d,mpText=(s,n)=>String(s??'').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f]/g,'').trim().slice(0,n);
const minePaint=()=>PAINTS[MP.run&&MP.paint!=null?MP.paint:opt.paint]||PAINTS[0];
const mpCar=()=>owned(opt.car)?opt.car:spare(),mpNick=()=>mpText(opt.nick,12)||en('Dost','Friend');
// who sits beside the driver (or behind the rider) of the vehicle this phone is following
const mpSitter=()=>{if(!MP.run||ACT.on)return-1;if(MP.ride>=0)return MP.slot;const p=MP.ps.find(p=>p.r===MP.slot&&p.on);return p?p.s:-1};
const sitter=()=>trip&&free&&trip.state==='ride'?max(0,who(trip.name)):mpSitter();
const mpRiding=()=>MP.run&&MP.ride>=0;

// ================= coming back by itself =================
// A phone that runs short of memory closes the page and opens it again, most often while a new country is being built, and
// mobile data drops for a moment. The room is written down here, so the game goes back into it without anybody doing anything.
const mpKey=(()=>{let k='';try{k=sessionStorage.getItem('hw-key')||'';if(!k){k=netRand(12);sessionStorage.setItem('hw-key',k)}}catch{k=netRand(12)}return k})();
let mpBack=null,mpSavedAt=0;
function mpNoteDown(){if(!MP.on||!MP.code||MP.slot<0&&!MP.retry)return;mpSavedAt=performance.now();try{sessionStorage.setItem('hw-room',JSON.stringify({code:MP.code,host:MP.host,token:NET.token,cfg:MP.cfg,st:MP.st,mode:MP.mode,n:mpHere().length,t:Date.now(),tries:MP.tries||0,car:opt.car,peers:MP.ps.filter(p=>p.L&&!p.L.relay).map(p=>p.L.id),ps:MP.host?MP.ps.filter(p=>p.s).map(({s,n,c,p,key})=>({s,n,c,p,key})):[]}))}catch{}}
addEventListener('pagehide',()=>mpNoteDown());
const mpForget=()=>{MP.tries=0;try{sessionStorage.removeItem('hw-room')}catch{}};
function mpRead(){try{const S=JSON.parse(sessionStorage.getItem('hw-room')||'null');if(S&&/^[A-Z0-9]{5}$/.test(S.code)&&Date.now()-S.t<300000&&S.tries<4&&MAPS[S.cfg?.map])return S}catch{}mpForget();return null}
// the page has just been opened again: the host opens the same room at once, a guest waits until the world stands
function mpWake(){const S=mpRead();if(!S||location.hash.startsWith('#r='))return;mpBack=S;MP.tries=S.tries+1;if(mpOkCar(S.car))opt.car=S.car;opt.map=S.cfg.map;if(TIMES[S.cfg.time])opt.time=opt.times[opt.map]=S.cfg.time;if(WEATHER[S.cfg.wx])opt.wx=opt.wxs[opt.map]=S.cfg.wx;if(S.host)mpMake(S)}
function mpWoke(){const S=mpBack,q=MP.queued;mpBack=null;if(!S)return;MP.ui=true;if(!S.host)mpRetry(S.code);show();mpUI();if(q){MP.queued=null;mpLoad(q)}}
// the line broke: knock on the same door again
async function mpRetry(code){if(MP.retry)return;MP.retry=1;const tries=MP.tries;netClose();mpStop();Object.assign(MP,{on:0,host:0,code,slot:-1,ps:[],st:'lobby',link:null,err:'',busy:''});MP.ui=true;if(mode!=='load'){mode='menu';reset();menuUI()}show();const t=en('Connection toot gaya tha, dobara jor rahe hain…','The connection dropped, joining again…');MP.busy=t;mpUI();
  await new Promise(r=>setTimeout(r,900));if(!MP.retry)return;MP.tries=tries;opt.nick=opt.nick||en('Dost','Friend');const t0=performance.now();let ok=false;
  // keep knocking for four minutes: the host's phone may still be opening the game again
  while(MP.retry&&!ok&&performance.now()-t0<240000){MP.busy='';ok=await mpEnter(code,1);if(!ok&&MP.retry){netClose();MP.busy=t;mpNote();await new Promise(r=>setTimeout(r,1500))}}
  if(MP.retry&&!ok){MP.retry=0;mpFail(en('Room band ho gaya hai.','The room is closed.'))}MP.retry=0}
// everybody whose phone is on the line right now
const mpHere=()=>MP.ps.filter(p=>!p.away);

// ================= the room =================
const mpPeer=c=>'hwy27-'+c.toLowerCase();
function mpBegin(){MP.on=1;MP.keep=MP.keep||{time:opt.time,wx:opt.wx,map:opt.map,car:opt.car};MP.ps=[];MP.st='lobby';MP.run=0;MP.ride=-1;MP.log=[];NET.up=mpUp;NET.down=mpDown;NET.msg=mpMsg;NET.bin=mpBin;NET.note=n=>{if(!MP.host&&MP.slot<0){MP.busy=n==='side'?en('Dusre raste se jor rahe hain…','Trying another way…'):n==='wait'?en('Room ka intezar. Dost se kaho game khula rakhe…','Waiting for the room. Ask your friend to keep the game open…'):en('Mil gaya, jur rahe hain…','Found it, connecting…');mpNote()}}}
async function mpMake(S){if(!S?.code)S=null;if(MP.busy)return;if(!S&&!mpName())return;MP.busy=en('Room ban raha hai…','Making a room…');mpNote();mpBegin();MP.host=1;NET.host=true;
  for(let i=0;i<(S?12:4);i++){MP.code=S?S.code:netRand(5);if(S){NET.token=S.token||'';if(i)await new Promise(r=>setTimeout(r,2000));if(!MP.on)return}try{await netOpen(mpPeer(MP.code)).catch(e=>{if(e==='taken'||!NETCFG.fb)throw e});rlHost(MP.code);MP.slot=0;MP.ps=[{s:0,n:mpNick(),c:mpCar(),p:opt.paint,r:-1,lat:0,on:0}];MP.cfg={mode:'race',map:opt.map,time:opt.time,wx:opt.wx==='badalta'?'saaf':opt.wx};if(S){MP.cfg={...S.cfg};if(S.st!=='lobby')MP.auto={n:S.n,at:performance.now()+25000};for(const p of S.ps||[])if(mpOkCar(p.c)&&p.s>0&&p.s<MPMAX&&!mpP(p.s))MP.ps.push({...p,n:mpText(p.n,12),p:PAINTS[p.p]?p.p:0,r:-1,lat:60,on:0,ok:0,L:null,away:performance.now()});for(const id of S.peers||[])netSig('CANDIDATE',id,{back:1,connectionId:'dc_',type:'data'})}MP.busy='';mpNoteDown();mpUI();return}catch(e){if(e!=='taken'&&!S)break;NET.want=false}}
  mpFail(mpBlocked())}
const mpBlocked=()=>/github\.io$|^localhost$|^127\./.test(location.hostname)?en('Internet se nahi jur saka. Net check karke dobara try karo.','Could not connect. Check your internet and try again.'):en('Dosto wala option sirf game ke link par chalta hai: ','Playing with friends only works on the game link: ')+MPSITE;
async function mpEnter(code,again){if(MP.busy)return;code=mpText(code,60).toUpperCase();const m=code.match(/#R=([A-Z0-9]{5})/);code=m?m[1]:code.replace(/[^A-Z0-9]/g,'');if(!mpName())return;if(code.length!==5){MP.err=en('Code 5 harfon ka hota hai.','The code has 5 letters.');mpNote();return}
  MP.err='';MP.busy=en('Jur rahe hain…','Connecting…');mpNote();mpBegin();MP.host=0;MP.code=code;MP.slot=-1;
  let direct=true;try{await netOpen('hwy27g-'+netRand(14).toLowerCase())}catch{direct=false;if(!NETCFG.fb){if(!again)mpFail(mpBlocked());return}}
  try{MP.link=await netReach(mpPeer(code),code,direct);netSend(MP.link,{t:'hi',v:MPV,key:mpKey,n:mpNick(),c:mpCar(),p:opt.paint});return true}catch(e){if(e==='stop'||again)return;mpFail(e==='link'?en('Room mil gaya lekin phone aapas mein nahi jur sake. Dono WiFi par aa kar try karo.','Found the room, but the phones could not connect. Try with both on WiFi.'):en('Yeh room nahi mila. Code check karo, aur dost ka game khula hona chahiye.','That room was not found. Check the code, and your friend must have the game open.'))}}
function mpFail(t){mpForget();netClose();Object.assign(MP,{on:0,host:0,code:'',slot:-1,ps:[],busy:'',link:null,err:t});mpHomeCar();mpUI()}
// out of the room, the free ride is over: back into a car of your own
function mpHomeCar(){const k=MP.keep;if(MP.on||MP.retry||bought(opt.car))return;opt.car=k&&D[k.car]&&bought(k.car)?k.car:spare();remember();save();if(mode==='menu'&&booted){reset();menuUI()}}
function mpName(){const i=$('mpn');if(i)opt.nick=mpText(i.value,12);if(!opt.nick){MP.err=en('Pehle apna naam likho.','Write your name first.');mpNote();i?.focus();return false}save();MP.err='';return true}
function mpLeave(quiet){MP.retry=0;MP.auto=null;MP.queued=null;mpForget();if(!MP.on)return;if(MP.host)mpCast({t:'bye'});else netSend(MP.link,{t:'bye'});const was=MP.run;netClose();MP.on=0;mpHomeCar();mpStop();Object.assign(MP,{on:0,host:0,code:'',slot:-1,ps:[],st:'lobby',busy:'',link:null,err:'',ui:false});if(MP.keep&&opt.map===MP.keep.map){opt.time=MP.keep.time;opt.wx=MP.keep.wx}MP.keep=null;if(was||mode!=='load'){mode='menu';sky();reset();menuUI()}show();if(!quiet)toast(en('Room se nikal aaye.','You left the room.'))}
// host: tell everybody
function mpCast(m,not){const s=JSON.stringify(m);for(const p of MP.ps)if(p.L&&p.L!==not&&p.L.a?.readyState==='open')try{p.L.a.send(s)}catch{}}
const mpPub=()=>MP.ps.map(({s,n,c,p,r,lat,on,away})=>({s,n,c,p,r,lat:round(lat||0),on:on?1:0,w:away?1:0}));
function mpRoom(){if(!MP.host)return;const ps=mpPub();for(const p of MP.ps)if(p.L)netSend(p.L,{t:'room',you:p.s,ps,cfg:MP.cfg,st:MP.st});mpSync();mpUI();roomBtn()}
function mpUp(L){L.pingAt=0}
function mpDown(L){if(MP.host){const p=MP.ps.find(p=>p.L===L);if(p)mpAway(p)}else if(L===MP.link&&MP.on)mpRetry(MP.code)}
// a friend's line broke: their place is kept for a minute and a half
function mpAway(p){p.L=null;p.on=p.ok=0;p.away=performance.now();for(const q of MP.ps)if(q.r===p.s)q.r=-1;mpNews(p.n+en(' ka connection toota, wapas aa raha hai',' lost the connection and is coming back'));mpRoom();mpReady()}
function mpGone(p){MP.ps=MP.ps.filter(q=>q!==p);for(const q of MP.ps)if(q.r===p.s)q.r=-1;mpNews(p.n+en(' chala gaya',' left'));mpCast({t:'news',m:p.n,k:'left'});mpRoom();mpReady()}
const mpNews=t=>{if(MP.run)mpLine('',t);else toast(t)};
const mpOkCar=c=>typeof c==='string'&&(CARS.includes(c)||BIKES.includes(c));
// a seat is free when its owner drives and nobody else sits there
const mpSeatFree=(d,s)=>{const q=mpP(d);return!!q&&d!==s&&q.r<0&&!MP.ps.some(p=>p.r===d&&p.s!==s)};
function mpSet(p,m){if(mpOkCar(m.c))p.c=m.c;if(PAINTS[m.p])p.p=m.p|0;const r=Number.isInteger(m.r)?m.r:p.r;if(!MP.run||!p.on){if(r<0)p.r=-1;else if(mpSeatFree(r,p.s)){p.r=r;for(const q of MP.ps)if(q.r===p.s)q.r=-1}}}
function mpMine(m){const p=mpMe();if(!p)return;if(MP.host){mpSet(p,{c:p.c,p:p.p,...m});mpRoom()}else netSend(MP.link,{t:'me',c:p.c,p:p.p,...m})}

function mpMsg(L,m){if(!MP.on)return;if(MP.host)mpHostMsg(L,m);else mpGuestMsg(m)}
function mpHostMsg(L,m){let p=MP.ps.find(p=>p.L===L);
  // the same phone again: it takes its old place
  if(m.t==='hi'&&!p&&m.v===MPV&&typeof m.key==='string'&&m.key){const o=MP.ps.find(q=>q.key===m.key);if(o){const l=o.L;o.L=L;o.away=0;o.on=o.ok=0;o.rt=[];if(l){l.up=false;netDrop(l)}mpNews(o.n+en(' wapas aa gaya!',' is back!'));mpRoom();if(MP.st==='load'||MP.st==='run'&&!(MP.mode==='race'&&MP.over))mpLate(o);return}}
  if(m.t==='hi'){if(p)return;const no=w=>{netSend(L,{t:'no',w});setTimeout(()=>netDrop(L),600)};if(m.v!==MPV)return no('old');if(MP.ps.length>=MPMAX)return no('full');let s=1;while(mpP(s))s++;p={s,n:mpText(m.n,12)||en('Dost','Friend'),c:mpOkCar(m.c)?m.c:'markhor',p:PAINTS[m.p]?m.p|0:0,r:-1,lat:60,on:0,L,key:typeof m.key==='string'?m.key.slice(0,20):''};if(MP.ps.some(q=>q.n===p.n))p.n=p.n.slice(0,10)+' '+(s+1);MP.ps.push(p);mpNews(p.n+en(' aa gaya!',' joined!'));beep(880,.1);beep(1175,.14,'triangle',.2,.12);mpRoom();if(MP.st==='load'||MP.st==='run'&&!(MP.mode==='race'&&MP.over))mpLate(p);return}
  if(!p)return;
  if(m.t==='me'){mpSet(p,m);mpRoom()}
  else if(m.t==='po'){const r=performance.now()-m.k;if(r>=0&&r<5000){(p.rt=p.rt||[]).push(r);if(p.rt.length>6)p.rt.shift();p.lat=min(...p.rt)/2}}
  else if(m.t==='rdy'){p.ok=1;if(MP.st==='run'&&!p.on){p.on=1;netSend(L,{t:'go',mode:MP.mode,in:MP.mode==='free'?.4:min(-.1,(MP.goAt-performance.now())/1000),g:MP.ps.filter(q=>q.on&&q.r<0).map(q=>q.s)});mpRoom()}else mpReady()}
  else if(m.t==='idle'){p.on=0;mpRoom()}
  else if(m.t==='bye'){L.up=false;netDrop(L);mpGone(p)}
  else if(m.t==='sit'){if(MP.run&&MP.mode==='free'&&p.on&&p.r<0&&mpP(m.to)?.on&&mpSeatFree(m.to,p.s)&&!MP.ps.some(q=>q.r===p.s)){p.r=m.to;const e={t:'sit',s:p.s,to:m.to,c:mpPos(m.c)};mpCast(e);mpEvent(e);mpRoom()}}
  else if(m.t==='out'){if(p.r>=0&&MP.mode==='free'){const e={t:'out',s:p.s,to:p.r};p.r=-1;mpCast(e);mpEvent(e);mpRoom()}}
  else if(['chat','horn','fin','want'].includes(m.t)){const e=mpClean(m,p.s);if(e){mpCast(e,L);mpEvent(e)}}}
const mpPos=c=>Array.isArray(c)&&c.length===3&&c.every(Number.isFinite)?c.map(v=>+v.toFixed(2)):null;
function mpClean(m,s){if(m.t==='chat'){const q=Number.isInteger(m.q)&&SAYS[m.q]?m.q:-1,x=q<0?mpText(m.m,60):'';return q<0&&!x?null:{t:'chat',s,q,m:x}}if(m.t==='horn')return{t:'horn',s};if(m.t==='want')return MAPS[m.k]?{t:'want',s,k:m.k,md:m.md==='free'||m.md==='race'?m.md:''}:null;if(m.t==='fin')return{t:'fin',s,k:mpNum(m.k,1,36000)};return null}
function mpGuestMsg(m){switch(m.t){
  case'pi':netSend(MP.link,{t:'po',k:m.k});break;
  case'no':mpFail(m.w==='full'?en('Room bhar gaya hai, 5 log pehle se hain.','The room is full, 5 players are already in.'):en('Dono ka game alag version hai. Dono page refresh karo.','You have different versions of the game. Both refresh the page.'));break;
  case'bye':{mpLeave(true);toast(en('Host ne room band kar diya.','The host closed the room.'));break}
  case'news':mpNews(mpText(m.m,12)+(m.k==='left'?en(' chala gaya',' left'):''));break;
  case'room':{if(!Array.isArray(m.ps))return;const old=MP.ps.length;MP.slot=m.you|0;MP.ps=m.ps.slice(0,MPMAX).filter(p=>p&&Number.isInteger(p.s)&&p.s>=0&&p.s<MPMAX&&mpOkCar(p.c)).map(p=>({s:p.s,n:mpText(p.n,12),c:p.c,p:PAINTS[p.p]?p.p:0,r:Number.isInteger(p.r)?p.r:-1,lat:mpNum(p.lat,0,2000),on:!!p.on,away:p.w?1:0}));const c=m.cfg||{};MP.cfg={mode:c.mode==='free'?'free':'race',map:MAPS[c.map]?c.map:'pk',time:TIMES[c.time]?c.time:'dopahar',wx:WEATHER[c.wx]?c.wx:'saaf'};MP.st=m.st;MP.busy='';MP.lat=mpMe()?.lat||0;if(!old){MP.ui=true;show()}if(MP.st==='lobby'&&MP.run){mpStop();MP.ui=true;mode='menu';reset();show()}mpSync();mpUI();break}
  case'lat':if(Array.isArray(m.l))for(const q of m.l){const p=Array.isArray(q)&&mpP(q[0]);if(p){p.lat=mpNum(q[1],0,2000);if(p.s===MP.slot)MP.lat=p.lat}}break;
  case'set':MP.backAt=0;mpLoad(m);break;
  case'back':MP.backAt=performance.now()+mpNum(m.n,0,60)*1000;break;
  case'go':mpGo({mode:m.mode==='free'?'free':'race',in:mpNum(m.in,-7200,8,3.6),g:Array.isArray(m.g)?m.g.filter(Number.isInteger):[]});break;
  case'sit':case'out':mpEvent({t:m.t,s:m.s|0,to:m.to|0,c:mpPos(m.c)});break;
  case'chat':case'horn':case'fin':case'want':{const e=mpClean(m,m.s|0);if(e&&e.s!==MP.slot)mpEvent(e)}}}
// something this player did: show it here and tell the others
function mpDo(m){const e=mpClean(m,MP.slot);if(!e)return;mpEvent(e);if(MP.host)mpCast(e);else netSend(MP.link,e)}

// ================= starting together =================
function mpStart(){if(!MP.host||MP.st==='load')return;let dr=mpHere().filter(p=>p.r<0);if(mpHere().length<2){toast(en('Pehle kisi dost ko bulao. Link ya code bhejo.','Invite a friend first. Send the link or the code.'));return}if(MP.cfg.mode==='race'&&dr.length<2){for(const p of MP.ps)p.r=-1;dr=mpHere()}if(MP.cfg.mode==='race'&&dr.length<2){toast(en('Race ke liye kam se kam do gaariyan chahiye.','A race needs at least two vehicles.'));return}
  MP.auto=null;MP.backAt=0;MP.from=MP.run&&MP.mode==='free'&&MP.cfg.mode==='race'?1:MP.run&&MP.mode==='race'&&MP.cfg.mode==='race'?MP.from:0;MP.st='load';MP.wait=performance.now();for(const p of MP.ps)p.ok=0;const m={t:'set',...MP.cfg};mpRoom();mpCast(m);mpLoad(m)}
async function mpLoad(m){
  // one country at a time: news that comes while this phone is still building waits its turn
  if(MP.loading||!booted){MP.queued=m;return}const c={mode:m.mode==='free'?'free':'race',map:MAPS[m.map]?m.map:'pk',time:TIMES[m.time]?m.time:'dopahar',wx:WEATHER[m.wx]?m.wx:'saaf'};MP.cfg=c;mpStop();MP.loading=1;MP.ui=true;try{const far=c.map!==MAP.id;opt.map=c.map;opt.times[c.map]=c.time;opt.wxs[c.map]=c.wx;opt.time=c.time;opt.wx=c.wx;if(far)await load(c.map);else{mode='menu';sky();reset();menuUI();show()}}catch(e){console.error(e);mpNoteDown();if((MP.tries||0)<3)location.reload();else fail(e);return}
  MP.loading=0;if(MP.queued&&MP.on){const q=MP.queued;MP.queued=null;return mpLoad(q)}for(const p of MP.ps)for(const k of D[p.c].bike?['','_f','_r']:[''])if(!FLEET[p.c+k])needCar(p.c+k);if(!MP.on)return;if(MP.host){const p=mpMe();p.ok=1;mpReady()}else netSend(MP.link,{t:'rdy'});mpUI()}
function mpReady(force){if(!MP.host||MP.st!=='load')return;if(mpHere().length<2){if(!mpMe().ok||MP.ps.length>1&&performance.now()-MP.wait<70000){mpUI();return}MP.st='lobby';mpRoom();return}if(!mpMe().ok||!force&&mpHere().some(p=>!p.ok)){mpUI();return}
  for(const p of MP.ps)p.on=p.ok?1:0;for(const p of MP.ps)if(p.r>=0&&!mpP(p.r)?.on)p.r=-1;const g=MP.ps.filter(p=>p.on&&p.r<0).map(p=>p.s);for(let i=g.length-1;i>0;i--){const j=floor(Math.random()*(i+1));[g[i],g[j]]=[g[j],g[i]]}
  MP.st='run';MP.mode=MP.cfg.mode;const T=MP.mode==='race'?4.4:.6;mpRoom();for(const p of MP.ps)if(p.L&&p.on)netSend(p.L,{t:'go',mode:MP.mode,in:max(.1,T-(p.lat||0)/1000),g});mpGo({mode:MP.mode,in:T,g})}
const mpLate=p=>netSend(p.L,{t:'set',...MP.cfg});
function mpGo(o){const p=mpMe();if(!p)return;Object.assign(MP,{run:1,mode:o.mode,grid:o.g,ui:false,menu:false,over:0,chat:false,ride:p.r,paint:null,drv:null,pick:null,sw:0,goAt:performance.now()+o.in*1000,log:[]});p.on=1;trip=null;actOff(1);BYE.length=0;free=o.mode==='free';lastFin='';tryFull();audioOn();$('hud').classList.toggle('free',free);if(D[mpCar()]!==D[opt.car])opt.car=mpCar();
  mode=free||o.in<0?'race':'count';count=o.in;reset();clock=0;heading=1;mpHud();$('mpl').replaceChildren();show();say('');if(free)say('Chalo ghoomne!',1.4);else if(o.in<0)say('Chalo!',1.2);document.activeElement?.blur()}
// called at the end of reset(): put everybody on the grid
function mpGrid(){const G=MP.grid,put=s=>{const i=max(0,G.indexOf(s)),k=MAP.right?1:-1;return MP.mode==='race'?{tot:-(8+floor(i/2)*9+i%2*3.6),d:i%2?-2.5:2.5}:{tot:12+i*9.5,d:k*2.6}},stand=(s)=>{const a=put(s),f=fr(a.tot);Object.assign(me,{tot:a.tot,s:sOf(a.tot),d:a.d,x:f.x+f.rx*a.d,z:f.z+f.rz*a.d,psi:f.psi})};
  rivals.length=0;cars.length=0;MP.net={};MP.drv=null;for(const p of MP.ps)if(p.on&&p.r<0&&p.s!==MP.slot){const q=mpCarOf(p,put(p.s));if(p.s===MP.ride)MP.drv=q;else rivals.push(q)}
  if(MP.ride>=0&&MP.drv){mpAboard();stand(MP.ride)}else{MP.ride=-1;MP.paint=null;stand(MP.slot)}cam.yaw=me.psi;cam.ready=false}
function mpCarOf(p,a){const c=PAINTS[p.p];return MP.net[p.s]={net:true,slot:p.s,id:p.c,car:D[p.c],dir:1,...a,v:0,vs:0,vd:0,a:0,yaw:0,st:0,spin:0,brake:0,gas:0,rpm:900,gear:1,lean:0,roll:0,pitch:0,name:p.n,paint:c[1],flake:c[3],css:c[2],plate:p.s,m:1,ghost:1.2,push:1,hit:0,end:0,skill:.8,bias:0,fresh:1,rid:MP.ps.find(r=>r.on&&r.r===p.s)?.s,at:performance.now(),lat:0,n:{tot:a.tot,d:a.d,yaw:0,vs:0,vd:0,v:0,st:0,gas:0,brake:0,lean:0,rpm:900,gear:1}}}
// this phone's player now sits in the friend's vehicle
function mpAboard(){const q=MP.drv,p=mpP(MP.ride);if(!q||!p)return;MP.paint=p.p;me.id=p.c;me.car=D[p.c];CABIN.id=null;me.man=false;me.key=me.on=1;me.kt=9;me.kr=1;me.gl=0;if(me.car.bike&&![0,1,3,4].includes(opt.cam)||!me.car.bike&&opt.cam>3)opt.cam=0;fixCar();mpHud()}
function mpAlone(){const o=MP.paint;MP.ride=-1;MP.paint=null;MP.drv=null;me.id=opt.car;me.car=D[opt.car];CABIN.id=null;me.gas=me.brake=0;me.key=me.on=1;me.kt=9;me.v=me.vx=me.vz=me.vf=me.w=0;me.lean=me.ln=me.lv=0;me.gear=1;fixCar();mpHud();return o}
// after any change in the room, the cars on the road follow
function mpSync(){if(!MP.run)return;const now=performance.now();for(const p of MP.ps){if(p.s===MP.slot)continue;const q=MP.net[p.s],i=rivals.indexOf(q);
    if(p.on&&p.r<0){if(!q){const n=mpCarOf(p,{tot:me.tot-heading*9,d:kerbR()*heading*2.9});n.yaw=n.n.yaw=heading<0?PI:0;rivals.push(n)}else{if(q.id!==p.c){needCar(p.c);q.id=p.c;q.car=D[p.c]}const c=PAINTS[p.p];q.paint=c[1];q.flake=c[3];q.css=c[2];q.name=p.n;if(i<0&&q!==MP.drv&&!q.left)rivals.push(q);q.left=0}}
    else if(q&&i>=0){if(p.on&&p.r>=0&&MP.mode==='free'){if(!q.left)q.left=now+(ACT.on?ACT.end*1000+2500:900)}else rivals.splice(i,1)}
    if(q)q.rid=MP.ps.find(r=>r.on&&r.r===p.s)?.s}
  for(let i=rivals.length-1;i>=0;i--)if(rivals[i].net&&!mpP(rivals[i].slot)){delete MP.net[rivals[i].slot];rivals.splice(i,1)}
  if(MP.ride>=0&&(!mpP(MP.ride)||mpMe()?.r!==MP.ride)&&!ACT.on){mpDropOff();toast(en('Ab tum apni gaari mein ho.','You are back in your own car.'))}if(MP.ride>=0&&MP.drv&&mpP(MP.ride)&&(me.id!==MP.drv.id||MP.paint!==mpP(MP.ride).p)&&!ACT.on)mpAboard();mpHud();if(!$('end').hidden)mpTable()}
function mpStop(){MP.run=0;MP.ride=-1;MP.paint=null;MP.drv=null;MP.menu=false;MP.chat=false;MP.net={};actOff(1);for(let i=rivals.length-1;i>=0;i--)if(rivals[i].net)rivals.splice(i,1);$('hud').classList.remove('mp','rider');document.querySelector('.pos small').textContent='/'+GRID;$('mpc').hidden=true;$('mpl').replaceChildren();for(const e of $('mpt').children)e.hidden=true;$('mpsit').hidden=true;if(D[opt.car]){me.id=opt.car;me.car=D[opt.car]}CABIN.id=null}
function mpAgain(){if(MP.host)mpStart()}
function mpLobby(){mpStop();const p=mpMe();if(p)p.on=0;MP.ui=true;mode='menu';if(MP.host){MP.st='lobby';for(const q of MP.ps)q.on=0;mpRoom()}else netSend(MP.link,{t:'idle'});reset();menuUI();show();mpUI()}

// ================= on the road =================
const FAST=new Float32Array(16);
// fifteen times a second: where am I and what am I doing
function mpTick(){const now=performance.now(),gap=now-(MP.tickAt||now);MP.tickAt=now;if(!MP.on)return;
  // a phone that was busy building a country (or asleep) must not blame the others for its own silence
  if(gap>1200)for(const L of NET.links.values())L.seen=max(L.seen,now-1000);const quiet=MP.st==='load'||MP.loading?70000:16000;
  if(now-mpSavedAt>1500)mpNoteDown();if(MP.run&&MP.tries&&now-MP.goAt>20000)MP.tries=0;
  if(MP.host){for(const p of[...MP.ps])if(p.away&&now-p.away>90000)mpGone(p);
    if(MP.auto&&MP.st==='lobby'&&booted&&!MP.loading){const n=mpHere().length;if(n>1&&(n>=MP.auto.n||now>MP.auto.at)){MP.auto=null;mpStart();return}if(now>MP.auto.at+90000)MP.auto=null}
    mpHome(now)}
  mpBackUI(now);
  if(MP.host){for(const p of MP.ps)if(p.L){if(now-(p.L.pingAt||0)>1500){p.L.pingAt=now;netSend(p.L,{t:'pi',k:now});if(++MP.seq%4===0)mpLats()}if(now-p.L.seen>(p.on?quiet:70000))netDrop(p.L)}if(MP.st==='load'&&now-MP.wait>75000)mpReady(true)}
  else if(MP.link&&now-MP.link.seen>quiet){netDrop(MP.link);return}
  if(!MP.run||MP.ride>=0||ACT.on&&ACT.mp===2)return;const f=fr(me.s),still_=now-(MP.stepAt||0)>400;FAST.set([MP.slot,me.tot,me.d,wrapA(me.psi-f.psi),still_?0:me.vx*f.tx+me.vz*f.tz,still_?0:me.vx*f.rx+me.vz*f.rz,still_?0:me.v,me.st,me.gas,max(me.brake||0,(me.hand||0)*.6),me.car.bike?me.lean||0:0,me.rpm,me.gear,me.car.bike?me.wh||0:0,0,0]);
  if(MP.host)for(const p of MP.ps)p.L&&netFast(p.L,FAST);else netFast(MP.link,FAST);
  if(MP.run&&me.id!==mpMe()?.c&&MP.mode==='free'&&owned(me.id))mpMine({c:me.id,p:opt.paint})}
setInterval(mpTick,66);
// a race that began in the middle of a drive together ends there again: a quarter of a minute to look at the results, then back
function mpHome(now){if(!MP.run||MP.mode!=='race'||!MP.from||!me.end)return;if(!MP.backAt){if(rivals.every(q=>!q.net||q.end||q.left)||clock-me.end>60){MP.backAt=now+15000;mpCast({t:'back',n:15})}}else if(now>MP.backAt)mpPlay('free')}
function mpBackUI(now){const b=$('mpw').querySelector('[data-k=free]'),n=MP.backAt?max(0,ceil((MP.backAt-now)/1000)):0,t=en('Saath ghoomo','Drive together')+(n?' ('+n+')':'');if(b&&b.textContent!==t&&!$('mpw').hidden)b.textContent=t}
// the host starts a race or a drive together at once, here or in the country just picked
function mpPlay(md){if(!MP.host)return;const id=MP.pick||MAP.id;MP.pick=null;Object.assign(MP.cfg,{map:id,mode:md});if(id!==MAP.id)Object.assign(MP.cfg,{time:opt.times[id],wx:opt.wxs[id]==='badalta'?'saaf':opt.wxs[id]});MP.menu=false;mpStart()}
const mpLats=()=>mpCast({t:'lat',l:MP.ps.map(p=>[p.s,round(p.lat||0)])});
function mpBin(L,a){if(a.length<13)return;let s=a[0];if(MP.host){const p=MP.ps.find(p=>p.L===L);if(!p||!p.on)return;a[0]=s=p.s;for(const q of MP.ps)if(q.L&&q.L!==L&&q.on)netFast(q.L,a)}if(!MP.run||s===MP.slot)return;const q=MP.net[s];if(!q)return;for(const v of a)if(!Number.isFinite(v))return;
  Object.assign(q.n,{tot:clamp(a[1],-1e6,1e6),d:clamp(a[2],-12,12),yaw:a[3],vs:clamp(a[4],-140,140),vd:clamp(a[5],-60,60),v:clamp(a[6],0,140),st:clamp(a[7],-1,1),gas:clamp(a[8]),brake:clamp(a[9]),lean:clamp(a[10],-1.2,1.2),rpm:clamp(a[11],0,9000),gear:clamp(round(a[12]),1,6)});q.at=performance.now();q.lat=((mpP(s)?.lat||0)+(MP.host?0:MP.lat))/1000}
// a friend's car: carry on from the last news, and slide gently to where they really are
function mpMove(q,dt){const n=q.n,late=(performance.now()-q.at)/1000,age=min(.45,late+min(.25,q.lat)),slow=late>1.2?0:1,tt=n.tot+n.vs*age*slow,td=clamp(n.d+n.vd*min(age,.25)*slow,-LIM-.6,LIM+.6),e=tt-q.tot;q.ghost=max(0,q.ghost-dt);const v0=q.v;
  if(q.fresh||abs(e)>28){q.tot=tt;q.d=td;q.yaw=n.yaw;q.fresh=0}else{q.tot+=n.vs*slow*dt+e*min(1,dt*5);q.d+=n.vd*slow*dt+(td-q.d)*min(1,dt*7);q.yaw+=wrapA(n.yaw-q.yaw)*min(1,dt*10)}
  q.vs=n.vs*slow;q.vd=n.vd*slow;q.v=n.v*slow;q.st+=(n.st-q.st)*min(1,dt*10);q.gas=n.gas*slow;q.brake=n.brake;q.rpm+=(n.rpm-q.rpm)*min(1,dt*10);q.gear=n.gear;q.a+=(clamp((q.v-v0)/max(dt,.001),-16,14)-q.a)*min(1,dt*3);q.a=clamp(q.a,-16,12);
  const f=fr(q.tot),w=cos(q.yaw)<0?-1:1,L=q.lean||0;q.spin+=(q.vs*w<0?-1:1)*q.v*dt/q.car.hubs[0][3];springs(q,dt,q.tot,q.d,w,q.v,q.a,f.k*q.vs*q.v);tilter(q,dt,0);q.lean=L+(n.lean-L)*min(1,dt*10);if(q.left&&performance.now()>q.left){const i=rivals.indexOf(q);if(i>=0)q.gone=1}}
// sitting with a friend: my place in the world is theirs
function mpRide(dt){const q=MP.drv;if(!q)return;mpMove(q,dt);me.tot=q.tot;me.s=sOf(q.tot);const f=fr(me.s);me.d=q.d;me.x=f.x+f.rx*q.d;me.z=f.z+f.rz*q.d;me.psi=f.psi+q.yaw;me.vx=f.tx*q.vs+f.rx*q.vd;me.vz=f.tz*q.vs+f.rz*q.vd;me.v=q.v;me.vf=q.vs*(cos(q.yaw)<0?-1:1);me.vl=0;me.rev=me.vf<-.5;me.st=q.st;me.gas=q.gas;me.brake=q.brake;me.hand=0;me.rpm=q.rpm;me.gear=q.gear;me.lean=q.lean;me.wh=0;me.a=q.a;me.spin=q.spin;me.slip=0;me.sp=q.sp;me.roll=q.roll;me.pitch=q.pitch;me.w=f.k*q.vs;km+=q.v*dt;heading=q.vs<-3?-1:q.vs>3?1:heading;
  if(!free){const lap=floor(me.tot/T.len);if(lap>lastLap&&lap<LAPS){lastLap=lap;say(T.wrap?en('Aadha rasta ho gaya!','Halfway!'):lap===LAPS-1?'Aakhri lap!':'Lap '+(lap+1),1.4)}}}
function mpStep(dt){MP.stepAt=performance.now();if(!MP.run)return;for(let i=rivals.length-1;i>=0;i--)if(rivals[i].gone){rivals[i].gone=0;rivals[i].left=0;delete MP.net[rivals[i].slot];rivals.splice(i,1)}
  if(ACT.on&&ACT.mp&&actStep(dt)){const d=ACT.dir,w=ACT.mp;actOff();if(d<0&&w===2)mpDropOff();else if(d>0){beep(520,.08,'square',.06);mpHud()}}}
// getting in and out of a friend's car, with the same steps the passengers use
function mpEvent(m){const p=mpP(m.s);if(!p)return;
  if(m.t==='chat'){const t=m.q>=0?en(...SAYS[m.q]):m.m;mpLine(m.s===MP.slot?en('Tum','You'):p.n,t,p);const q=MP.net?.[m.s];if(q){q.say=t;q.sayT=performance.now()+4500}if(m.s!==MP.slot)beep(1320,.07,'triangle',.14)}
  else if(m.t==='horn'){if(m.s!==MP.slot)mpHorn(m.s)}
  else if(m.t==='want'){const t=m.md==='race'?en('Race lagate hain!',"Let's race!"):m.md==='free'?en('Saath ghoomte hain!',"Let's drive together!"):en('Chalo ',"Let's go to ")+MAPS[m.k].name+'!',me_=m.s===MP.slot;if(MP.run)mpLine(me_?en('Tum','You'):p.n,t,p);if(!MP.run||!$('end').hidden||MP.menu)toast((me_?en('Tum','You'):p.n)+': '+t);if(MP.host&&!me_){if(!m.md)MP.pick=m.k;if(MP.menu)mpMenu();if(!$('end').hidden)mpTable()}}
  else if(m.t==='fin'){const q=MP.net?.[m.s];if(q&&MP.run&&!q.end){q.end=m.k;q.was=q.car.name;mpNews(p.n+en(' ne race poori kar li: ',' finished: ')+mmss(m.k));if(q===MP.drv&&!me.end){me.end=m.k;mpFinish()}else if(!$('end').hidden)mpTable()}}
  else if(m.t==='sit'&&MP.run){p.r=m.to;if(m.to===MP.slot){if(ACT.on)actOff();startBoard(1,{i:p.s,p:m.c||mpBeside(),mp:1});say(p.n+en(' baith raha hai',' is getting in'),1.6,1)}else if(m.s===MP.slot){const q=MP.net[m.to];if(q){const c=[me.x,groundAt([me.x,0,me.z]),me.z];MP.ride=m.to;MP.drv=q;const i=rivals.indexOf(q);if(i>=0)rivals.splice(i,1);q.left=0;mpAboard();mpRide(.001);startBoard(1,{i:MP.slot,p:m.c||c,mp:2});cam.ready=false}}}
  else if(m.t==='out'&&MP.run){p.r=-1;if(m.to===MP.slot&&me.v<4){if(ACT.on)actOff();startBoard(-1,{i:p.s,p:mpBeside(),mp:1})}else if(m.s===MP.slot&&MP.ride>=0){if(ACT.on)actOff();if(me.v<4)startBoard(-1,{i:MP.slot,p:mpBeside(),mp:2});else mpDropOff()}}}
const mpBeside=()=>{const f=fr(me.s),k=kerbR()*heading,d=k*6.62;return at(me.s-heading*2.2,d,.16).o};
function mpDropOff(){ACT.k=0;const q=MP.drv,s=q?q.tot:me.tot,h=heading;mpAlone();const t=s-h*(D[opt.car].len/2+(q?q.car.len/2:2)+3.2),d=kerbR()*h*2.9,f=fr(t);Object.assign(me,{tot:t,s:sOf(t),d,x:f.x+f.rx*d,z:f.z+f.rz*d,psi:f.psi+(h<0?PI:0)});me.ghost=1.5;cam.ready=false;if(q){q.fresh=1;q.left=0;if(!rivals.includes(q))rivals.push(q)}mpSync()}
function mpSitBtn(){const b=$('mpsit');let s='',to=-1;if(MP.run&&MP.mode==='free'&&!ACT.on&&!MP.menu){if(MP.ride>=0){if(me.v<2.2)s='out'}else if(me.v<2.2&&mpSitter()<0){let best=15;for(const q of rivals)if(q.net&&!q.left&&q.v<2.2&&mpSeatFree(q.slot,MP.slot)){const l=hypot(gapTo(q.tot,me.tot),q.d-me.d);if(l<best){best=l;to=q.slot;s='in'}}}}
  const k=s+to;if(b.k===k)return;b.k=k;b.hidden=!s;b.className=s;b.textContent=s==='out'?en('Utar jao','Get out'):s?en(mpP(to).n+' ke saath baitho','Ride with '+mpP(to).n):'';b.onclick=()=>{const c=[me.x,groundAt([me.x,0,me.z]),me.z];if(s==='in'){if(MP.host){const p=mpMe();if(!mpSeatFree(to,MP.slot))return;p.r=to;const e={t:'sit',s:MP.slot,to,c:mpPos(c)};mpCast(e);mpEvent(e);mpRoom()}else netSend(MP.link,{t:'sit',to,c})}else if(MP.host){const p=mpMe(),e={t:'out',s:MP.slot,to:p.r};p.r=-1;mpCast(e);mpEvent(e);mpRoom()}else netSend(MP.link,{t:'out'})}}
function mpGoTo(s){const q=MP.net?.[s]||null,p=mpP(s);if(!q||MP.mode!=='free'||MP.ride>=0)return;const h=cos(q.yaw)<0?-1:1,t=q.n.tot-h*13,d=kerbR()*h*2.7,f=fr(t);Object.assign(me,{tot:t,s:sOf(t),d,x:f.x+f.rx*d,z:f.z+f.rz*d,psi:f.psi+(h<0?PI:0),vx:0,vz:0,v:0,vf:0,w:0});heading=h;me.ghost=1.5;cam.ready=false;R.fresh=2;MP.menu=false;show();say(p.n,1.2,1)}

// ================= chat and horn =================
const SAYS=[['Chalo chalo! 🏁',"Let's go! 🏁"],['Ruko!','Wait!'],['Haha 😂','Haha 😂'],['Jaldi aao','Hurry up'],['Shabash 👏','Well done 👏'],['Mere saath baitho','Ride with me'],['Main jeetunga 😎',"I'm winning 😎"],['Kahan ho?','Where are you?']];
function mpHorn(s){if(!ac||!snd||!opt.sound)return;const q=MP.net?.[s],l=q&&q!==MP.drv?abs(gapTo(q.tot,me.tot)):0,v=clamp(1.15/(1+l*l*.0011),.06,1),k=[1,.84,1.12,.94,1.26][s%5];let t=0;for(const[f,d]of[[392,.13],[494,.13],[587,.13],[494,.13],[392,.13],[587,.30]]){beep(f*k,d,'sawtooth',.11*v,t);beep(f*1.26*k,d,'square',.045*v,t);t+=d}if(q)q.hornT=performance.now()+1200}
function mpLine(n,t,p){const b=$('mpl'),r=el('p');if(n){const a=el('b','',n+': ');if(p)a.style.color=mpInk(p);r.append(a)}r.append(document.createTextNode(t));b.append(r);while(b.children.length>4)b.firstChild.remove();setTimeout(()=>r.remove(),7500)}
const mpInk=p=>['#ffd23c','#7fe0ff','#9df08a','#ff9ec4','#ffb27a'][p.s%5];
function mpChat(v=!MP.chat){MP.chat=v;const b=$('mpq');b.hidden=!v;if(!v){document.activeElement?.blur();return}letGo();const g=el('div','qs');SAYS.forEach((s,i)=>g.append(btn(en(...s),'',()=>{mpDo({t:'chat',q:i});mpChat(false)})));
  const r=el('div','cr'),i=el('input');i.type='text';i.maxLength=60;i.placeholder=en('Kuch likho…','Type a message…');i.setAttribute('aria-label',i.placeholder);i.autocomplete='off';const go=()=>{if(mpText(i.value,60))mpDo({t:'chat',m:i.value});mpChat(false)};for(const e of['keydown','keyup','contextmenu'])i.addEventListener(e,x=>x.stopPropagation());i.addEventListener('keydown',e=>{if(e.key==='Enter')go();if(e.key==='Escape')mpChat(false)});r.append(i,btn(en('Bhejo','Send'),'go',go));b.replaceChildren(g,r)}
function mpHud(){const h=$('hud');h.classList.toggle('mp',!!MP.run);h.classList.toggle('rider',MP.run&&MP.ride>=0&&!(ACT.on&&ACT.dir<0));$('mpc').hidden=!MP.run;const n=MP.ps.filter(p=>p.on&&p.r<0).length;document.querySelector('.pos small').textContent='/'+(MP.run?max(1,n):GRID);$('mpq').hidden=!MP.chat}

// names over the cars
function mpTags(){const box=$('mpt');mpSitBtn();if(!MP.run||$('hud').hidden||ACT.k>0){for(const e of box.children)e.hidden=true;return}while(box.children.length<MPMAX-1){const e=el('div','nt');e.append(el('b'),el('small'),el('em'));e.hidden=true;box.append(e)}
  const w=cv.clientWidth,h=cv.clientHeight,F=cam.f,R_=V3.norm(V3.cross(F,[0,1,0])),U=V3.cross(R_,F),q2=tan(cam.fov/2),now=performance.now(),nets=rivals.filter(q=>q.net);
  for(let i=0;i<box.children.length;i++){const e=box.children[i],q=nets[i];if(!q){e.hidden=true;continue}const f=fr(q.tot),p=[f.x+f.rx*q.d,f.y+f.b*q.d+(q.car.bike?1.95:1.75),f.z+f.rz*q.d],d=V3.sub(p,cam.e),z=V3.dot(d,F);if(z<1.5||z>900){e.hidden=true;continue}const x=(V3.dot(d,R_)/(z*q2*w/h)*.5+.5)*w,y=(.5-V3.dot(d,U)/(z*q2)*.5)*h;if(x<-20||x>w+20){e.hidden=true;continue}
    e.hidden=false;const rid=q.rid!=null?mpP(q.rid)?.n:'',t=q.name+(rid?' + '+rid:''),say_=q.say&&now<q.sayT?q.say:q.hornT>now?'📣':'',l=z>45?z>999?(z/1000).toFixed(1)+' km':round(z)+' m':'';if(e.a!==t+'|'+l+'|'+say_){e.a=t+'|'+l+'|'+say_;e.children[0].textContent=t;e.children[1].textContent=l;e.children[2].textContent=say_;e.children[2].hidden=!say_;e.style.setProperty('--c',q.css)}
    e.style.transform=`translate(${clamp(x,40,w-40).toFixed(1)}px,${clamp(y,64,h*.8).toFixed(1)}px) translate(-50%,-100%) scale(${clamp(1.08-z*.0016,.74,1).toFixed(3)})`}}

// ================= the finish =================
const MPRIZE=[8000,5000,3000,2000,1500];let lastFin='';
function mpFinish(){const rd=MP.ride>=0;if(!rd){me.end=clock;me.auto=true;me.v=hypot(me.vx,me.vz);me.yaw=0;mpDo({t:'fin',k:+clock.toFixed(2)})}mode='done';doneAt=0;MP.over=1;const pos=ranked().indexOf(me)+1,pz=round(MPRIZE[pos-1]*(rd?.5:1));
  me.was=me.car.name;if(!rd){const bk=T.wrap?me.id+'@'+MAP.id:me.id,rec=!MP.sw&&(!opt.best[bk]||clock<opt.best[bk]);if(rec)opt.best[bk]=clock;$('rec').hidden=!rec;$('bestT').textContent=me.car.name+(LANG==='en'?' best time: ':' ka best time: ')+mmss(opt.best[bk]||clock);if(pos===1)opt.wins++}else{$('rec').hidden=true;$('bestT').textContent=en(mpP(MP.ride).n+' ke saath',"Riding with "+mpP(MP.ride).n)}
  $('prize').textContent='+ '+rs(pz);earn(pz,en('Dosto ki race, ','Race with friends, ')+en(pos+' number','place '+pos));save();mpTable();say(pos===1?'Jeet gaye!':'Race khatam',1.6);chime(pos===1)}
function mpTable(){const o=ranked(),pos=o.indexOf(me)+1;$('head').textContent=pos<4?tx(['Pehli position!','Doosri position','Teesri position'][pos-1]):LANG==='en'?'You came '+pos+'th':pos+' number par aaye';
  $('table').replaceChildren(...o.map((q,i)=>{const tr=document.createElement('tr'),s=q===me?(MP.ride>=0?MP.ride:MP.slot):q.slot,r=MP.ps.find(p=>p.on&&p.r===s),n=s===MP.slot?tx('Tum'):mpP(s)?.n||q.name;if(q===me)tr.className='me';[i+1,n+(r?' + '+(r.s===MP.slot?tx('Tum'):r.n):''),q.end&&q.was||q.car.name,q.end?mmss(q.end):en('chal raha hai','racing')].forEach(v=>{const td=document.createElement('td');td.textContent=v;tr.append(td)});return tr}));
  $('again').disabled=!MP.host;$('again').textContent=MP.host?tx('Dobara race'):en('Host ka intezar','Waiting for host');$('home2').textContent='Room';const w=$('mpw'),a=el('div','opt'),b=el('div','opt');w.hidden=false;w.replaceChildren(a,b);vehicleRow(a);mapRow(b)}
function mpEndUI(){$('mpw').hidden=true;$('again').disabled=false;$('again').textContent=tx('Dobara race');kindUI()}

// ================= the lobby card =================
function mpOpen(code){MP.ui=true;MP.err='';if(peek)look(false);$('sets').hidden=true;if(!MP.on)MP.pre=code||'';show();mpUI()}
// the cross only puts the card away. The room stays open until somebody presses "Leave the room"
const mpIn=()=>MP.on&&(MP.host?MP.slot===0:MP.slot>=0);
function mpClose(){if(mpIn()){MP.ui=false;show();toast(en('Room khula hai. Wapas aane ke liye Room dabao.','The room is still open. Press Room to come back.'));return}MP.retry=0;if(MP.on)mpLeave(true);NET.want=false;MP.ui=false;MP.busy='';show()}
function roomBtn(){const e=$('mpo')?.lastElementChild;if(!e)return;const t=mpIn()?'Room '+MP.code+' · '+mpHere().length:tx('Dosto ke saath khelo');if(e.textContent!==t)e.textContent=t}
// in the main menu with a room open: the buttons there work for the whole room
function mpInstead(md){if(!mpIn()||MP.run||mode!=='menu')return false;if(!MP.host){mpOpen();toast(en('Host shuru karega.','The host starts the game.'));return true}MP.cfg.mode=md;mpRoom();MP.ui=true;show();mpUI();if(mpHere().length<2)toast(en('Pehle kisi dost ko bulao. Link ya code bhejo.','Invite a friend first. Send the link or the code.'));else mpStart();return true}
function mpTravel(id){if(!mpIn()||!MAPS[id])return;if(MP.host){Object.assign(MP.cfg,{map:id,time:opt.times[id],wx:opt.wxs[id]==='badalta'?'saaf':opt.wxs[id]});mpRoom();mpOpen();toast(en('Room ki jagah: ','The room goes to: ')+MAPS[id].name)}else{mpDo({t:'want',k:id});mpOpen()}}
// the car you pick in the main menu is the one your friends see
function mpSame(){if(!mpIn()||MP.run||MP.loading)return;const p=mpMe();if(p&&D[opt.car]&&(p.c!==opt.car||p.p!==opt.paint))mpMine({c:opt.car,p:opt.paint})}
function mpNote(){const e=$('mpe');if(e){const t=MP.busy||MP.err||'';e.textContent=t;e.className=MP.busy?'busy':MP.err?'bad':'';for(const b of document.querySelectorAll('#mpb .go,#mpb .big'))b.disabled=!!MP.busy}}
const mpInput=(v,max_,ph)=>{const i=el('input');i.type='text';i.value=v;i.maxLength=max_;i.placeholder=ph;i.setAttribute('aria-label',ph);i.autocomplete='off';i.spellcheck=false;for(const e of['keydown','keyup','contextmenu'])i.addEventListener(e,x=>x.stopPropagation());return i};
const mpSeg=(L,on,fn)=>{const s=el('div','seg');for(const[k,t]of L){const b=btn(t,'',()=>fn(k));b.setAttribute('aria-pressed',k===on);s.append(b)}return s};
function mpUI(){if(!MP.ui)return;const b=$('mpb');b.replaceChildren();$('mph').textContent=en('Dosto ke saath','Play with friends');$('mpx').setAttribute('aria-label',en('Band karo','Close'));
  if(!MP.on||!MP.host&&MP.slot<0){b.className='gate';const n=mpInput(opt.nick||'',12,en('Tumhara naam','Your name'));n.id='mpn';const a=el('div','one'),mk=btn(en('Room banao','Make a room'),'big',mpMake),c=mpInput(MP.pre||MP.code||'',80,en('Dost ka code','Friend\'s code')),j=btn(en('Aao','Join'),'go',()=>mpEnter(c.value)),r=el('div','cr');c.autocapitalize='characters';c.addEventListener('keydown',e=>{if(e.key==='Enter')mpEnter(c.value)});r.append(c,j);const l1=el('label','',en('Naam','Name'));l1.append(n);a.append(l1);const two=el('div','sides'),x=el('div'),y=el('div');x.append(el('h3','',en('Naya room','New room')),el('p','',en('Room banao aur code dosto ko bhejo.','Make a room and send the code to your friends.')),mk);y.append(el('h3','',en('Dost ne code bheja hai?','Got a code?')),el('p','',en('Code yahan likho.','Type it here.')),r);if(MP.pre)two.append(y,x);else two.append(x,y);const e=el('p');e.id='mpe';b.append(a,two,e);mpNote();return}
  b.className='room';const p=mpMe(),H=MP.host,busy=MP.st==='load'||MP.loading,L=el('div','lt'),Rr=el('div','rt'),url=MPSITE.replace(/^.*$/,/github\.io$|^localhost$|^127\./.test(location.hostname)?location.origin+location.pathname:MPSITE)+'#r='+MP.code;
  const cd=el('div','code5');cd.append(el('small','',en('Room ka code','Room code')),el('b','',MP.code),btn(en('Link bhejo','Send link'),'go',async()=>{const t=en('Highway khelo mere saath! 🏁 Room ka code: ','Play Highway with me! 🏁 Room code: ')+MP.code;try{if(navigator.share&&phone){await navigator.share({title:'Highway',text:t,url});return}}catch(e){if(e?.name==='AbortError')return}try{await navigator.clipboard.writeText(t+'\n'+url);toast(en('Link copy ho gaya. Dosto ko bhejo.','Link copied. Send it to your friends.'))}catch{toast(url)}}));L.append(cd);
  const ul=el('div','who');const left=MPMAX-MP.ps.length;for(let i=0;i<MP.ps.length+(left?1:0);i++){const q=MP.ps[i],r=el('div','pl'+(q?'':' no'));if(q){const d=el('i');d.style.background=PAINTS[q.p][2];const t=el('div');t.append(el('b','',q.n+(q.s===MP.slot?en(' (tum)',' (you)'):'')),el('small','',q.away?en('wapas aa raha hai…','coming back…'):q.r>=0&&mpP(q.r)?en(mpP(q.r).n+' ke saath','with '+mpP(q.r).n):D[q.c].name));r.append(d,t);r.append(el('em','',MP.st==='load'?(MP.host?q.ok?'✓':'…':''):q.on&&MP.st==='run'?en('khel raha hai','playing'):q.s===0?'Host':q.lat?round(q.lat*2)+' ms':''))}else r.append(el('small','',en(left+' jagah khali',left+(left>1?' places':' place')+' free')));ul.append(r)}L.append(ul);
  const row=(t,...x)=>{const o=el('div','opt');o.append(el('span','',t),...x);Rr.append(o)};
  const pick=d=>{const G=shelf().filter(owned);opt.car=G[mod(G.indexOf(opt.car)+d,G.length)];remember();save();reset();menuUI();mpMine({c:opt.car,p:opt.paint})},nm=el('div','nm'),mid=el('div');mid.append(el('h2','',D[p.c].name));const ar=(t,d,l)=>{const x=btn(t,'',()=>pick(d));x.setAttribute('aria-label',l);return x};nm.append(ar('◄',-1,tx('Pichli gaari')),mid,ar('►',1,tx('Agli gaari')));const kd=mpSeg([[0,en('Gaari','Car')],[1,'Bike']],D[p.c].bike?1:0,k=>{kindTo(!!k);opt.car=mpCar();mpMine({c:opt.car,p:opt.paint})}),dot=btn('','dot',()=>{opt.paint=(opt.paint+1)%PAINTS.length;save();reset();menuUI();mpMine({c:opt.car,p:opt.paint})});dot.style.background=PAINTS[p.p][2];dot.setAttribute('aria-label',tx('Gaari ka rang'));const mine=el('div','own');mine.append(kd,nm,dot);if(p.r<0)row(en('Tumhari gaari','Your vehicle'),mine);
  const seats=MP.ps.filter(q=>q!==p&&(q.r<0&&!MP.ps.some(r=>r.r===q.s&&r!==p)));if(seats.length&&!MP.ps.some(q=>q.r===p.s))row(en('Kahan baithna hai','Where to sit'),mpSeg([[-1,en('Apni gaari','My own')],...seats.map(q=>[q.s,en(q.n+' ke saath','With '+q.n)])],p.r,k=>mpMine({r:k})));
  if(H){row(en('Kya khelna hai','What to play'),mpSeg([['race','Race'],['free',en('Saath ghoomna','Drive together')]],MP.cfg.mode,k=>{MP.cfg.mode=k;mpRoom()}));const m=el('div','chips');for(const id in MAPS)m.append(Object.assign(btn(MAPS[id].name,id===MP.cfg.map?'sel':'',()=>{MP.cfg.map=id;MP.cfg.time=opt.times[id];MP.cfg.wx=opt.wxs[id]==='badalta'?'saaf':opt.wxs[id];mpRoom()})));row(en('Jagah','Place'),m);
    const tw=el('div','chips ic');for(const[S,k]of[[TIMES,'time'],[WEATHER,'wx']])for(const v in S)if(v!=='badalta'){const x=btn('',v===MP.cfg[k]?'sel':'',()=>{MP.cfg[k]=v;mpRoom()});x.innerHTML=ICON[v];x.setAttribute('aria-label',tx(S[v].name));x.title=tx(S[v].name);tw.append(x)}row(en('Waqt aur mausam','Time and weather'),tw)}
  else row(en('Host ne chuna','The host picked'),el('p','info',(MP.cfg.mode==='race'?'Race':en('Saath ghoomna','Drive together'))+' · '+MAPS[MP.cfg.map].name+' · '+tx(TIMES[MP.cfg.time].name)+' · '+tx(WEATHER[MP.cfg.wx].name)));
  if(!H){const m=el('div','chips');for(const id in MAPS)m.append(btn(MAPS[id].name,id===MP.cfg.map?'sel':'',()=>{if(id!==MP.cfg.map&&performance.now()>(MP.askAt||0)){MP.askAt=performance.now()+2500;mpDo({t:'want',k:id})}}));row(en('Map ki farmaish karo','Ask for a map'),m)}
  const g=btn(busy?en('Sab ki game khul rahi hai…','Loading for everyone…'):H?MP.ps.length<2?en('Dost ka intezar…','Waiting for friends…'):MP.st==='run'?en('Dobara shuru karo','Start again'):MP.cfg.mode==='race'?en('Race shuru karo','Start the race'):en('Chalo','Drive'):MP.st==='run'?en('Khel chal raha hai, aa jao','Join the game'):en('Host shuru karega…','The host will start…'),'big',()=>{if(H)mpStart();else if(MP.st==='run')mpLoad(MP.cfg)});g.disabled=busy||!H&&MP.st!=='run'||H&&MP.ps.length<2;L.append(g,el('p','safe',en('Dosto ke saath sab gaariyan free hain aur kharab bhi nahi hoti.','With friends every car is free and nothing gets damaged.')),btn(en('Room chhor do','Leave the room'),'plain quit',()=>mpLeave()));b.append(L,Rr)}
// the pause card while playing with friends
function mpMenu(){const b=$('mpf');b.replaceChildren();const on=!!MP.run;b.hidden=!on;$('stop').classList.toggle('mp',on);$('mproom').hidden=!on;$('home').textContent=on?en('Room chhor do','Leave the room'):'Menu';if(!on)return;b.append(el('p','',en('Dosto ki game chalti rahegi.','The game keeps running for your friends.')));const F=el('div','fr2'),C=el('div','opt'),M=el('div','opt');b.append(F,C,M);vehicleRow(C);mapRow(M);for(const p of MP.ps){if(p.s===MP.slot)continue;const r=el('div','pl'),d=el('i'),t=el('div');d.style.background=PAINTS[p.p][2];t.append(el('b','',p.n),el('small','',p.r>=0&&mpP(p.r)?en(mpP(p.r).n+' ke saath','with '+mpP(p.r).n):D[p.c].name));r.append(d,t);if(MP.mode==='free'&&p.on&&p.r<0&&MP.ride<0&&MP.net[p.s])r.append(btn(en('Uske paas jao','Go there'),'',()=>mpGoTo(p.s)));F.append(r)}}
// where to play next: the host takes everybody there, the others can ask for a place
function mapRow(w){const H=MP.host,t=el('div','ttl'),c=el('div','chips'),sel=H?MP.pick||MAP.id:MAP.id;t.append(el('span','',H?en('Aage kya?','Play next:'):en('Host se kaho:','Ask for:')));
  for(const[k,s]of[['race','Race'],['free',en('Saath ghoomo','Drive together')]]){const b=btn(s,H&&(k!==MP.mode||sel!==MAP.id)?'goal':'goal dim',()=>{if(H)mpPlay(k);else if(performance.now()>(MP.askAt||0)){MP.askAt=performance.now()+2500;mpDo({t:'want',k:MAP.id,md:k});if(MP.menu){MP.menu=false;show()}}});b.dataset.k=k;t.append(b)}
  for(const id in MAPS)c.append(btn(MAPS[id].name,id===sel?'sel':'',()=>{if(H){MP.pick=id;mapRow(w)}else if(id!==MAP.id&&performance.now()>(MP.askAt||0)){MP.askAt=performance.now()+2500;mpDo({t:'want',k:id})}}));w.replaceChildren(t,c);c.querySelector('.sel')?.scrollIntoView({block:'nearest',inline:'center'})}
function mpHash(){const m=location.hash.match(/^#r=([A-Za-z0-9]{5})/);if(!m)return;history.replaceState(null,'',location.pathname+location.search);if(!MP.on)mpOpen(m[1].toUpperCase())}
addEventListener('hashchange',()=>{if(booted)mpHash()});
