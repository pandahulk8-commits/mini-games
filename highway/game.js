'use strict';
// Driving, rivals, traffic, race rules, sound and the on-screen controls.
const $=i=>document.getElementById(i);
const LAPS=2,GRID=12;
const TPAINT={peeli:[.72,.38,.008],taxi:[.02,.13,.07],kei:[.62,.63,.62],deko0:[.42,.012,.016],deko1:[.014,.05,.30],bus:[.60,.62,.58],rick:[.02,.22,.10],van:[.62,.62,.58],truck0:[.36,.012,.02],truck1:[.010,.075,.29],truck2:[.008,.19,.065]};
const PAINTS=[['Kaali',[.010,.012,.016],'#1d2126',.9],['Laal',[.46,.012,.010],'#d0261d',.5],['Neeli',[.010,.085,.40],'#1c62cf',.8],['Safaid',[.66,.66,.63],'#efede6',.1],['Sabz',[.006,.15,.055],'#0f7a3f',.7],['Sunehri',[.62,.33,.03],'#e0a019',.9],['Narangi',[.72,.17,.008],'#ef6a12',.4],['Jamni',[.14,.03,.30],'#6a35b4',.8],['Chandi',[.40,.42,.44],'#a9b0b6',1],['Firozi',[.01,.33,.34],'#14a3a4',.6]];
const CARS=['markhor','shaheen','kaze','hachi','toofan','chiriya','sher','dala','nawab','bijli','bhanwra','titli','peeli','pari','dilbar','raja','pathan','haathi','naag','aandhi','cheeta','sultan','baaz','shola','badshah'];
const LEVELS={asaan:{name:'Asaan',skill:.69,help:.62,wait:.24},normal:{name:'Normal',skill:.81,help:.40,wait:.13},mushkil:{name:'Mushkil',skill:.91,help:.2,wait:.05}};
const TRAFFIC={band:{name:'Band',n:0},kam:{name:'Kam',n:7},zyada:{name:'Zyada',n:14}};
const SMOOTHS={band:{name:'Band'},on:{name:'On'},extra:{name:'Extra'}},LOOKS={auto:{name:'Auto'},tez:{name:'Tez'},aala:{name:'Aala'}},LANGS={ur:{name:'Roman Urdu'},en:{name:'English'}},STEERS={pad:{name:'Pahiya'},teer:{name:'Teer'}},BOXES={auto:{name:'Auto'},khud:{name:'Khud'}},DMGS={on:{name:'On'},band:{name:'Band'}},BLURS={band:{name:'Band',k:0},halka:{name:'Halka',k:.35},zyada:{name:'Poora',k:1}};
const ico=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`,CLOUD='M7 18.500h10a4 4 0 0 0 .6-7.950A5.800 5.800 0 0 0 6.500 11.200 3.700 3.700 0 0 0 7 18.500z',CL2='M7 14.500h10a3.700 3.700 0 0 0 .6-7.350A5.500 5.500 0 0 0 6.700 7.700 3.450 3.450 0 0 0 7 14.500z';
const ICON={subah:ico('<path d="M3 18.500h18M6.500 15a5.500 5.500 0 0 1 11 0M12 3.500v3M4.300 7.800l2 2M19.700 7.800l-2 2"/>'),dopahar:ico('<circle cx="12" cy="12" r="4.200"/><path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300 7 7M17 17l1.700 1.700M18.700 5.300 17 7M7 17l-1.700 1.700"/>'),shaam:ico('<path d="M3 15.500h18M7 19.500h10M6.500 15a5.500 5.500 0 0 1 11 0M12 3v4M9.800 5.200 12 7.200l2.200-2"/>'),raat:ico('<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>'),
  saaf:ico('<circle cx="12" cy="12" r="4.600" fill="currentColor"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400"/>'),badal:ico(`<path d="${CLOUD}" fill="currentColor"/>`),barish:ico(`<path d="${CL2}"/><path d="M8.500 17.500l-1 3M12.500 17.500l-1 3M16.500 17.500l-1 3"/>`),barf:ico('<path d="M12 2.500v19M3.800 7.250l16.400 9.500M20.200 7.250 3.800 16.750M12 6l-2.300-2.200M12 6l2.300-2.200M12 18l-2.300 2.200M12 18l2.300 2.200"/>'),dhund:ico('<path d="M4 7h13M7 11h13M3.500 15h12M8 19h12"/>'),badalta:ico('<path d="M20 11a8 8 0 0 0-14.500-3.500M4 13a8 8 0 0 0 14.500 3.500M5 3.500v4.300h4.300M19 20.500v-4.300h-4.300"/>')};
let opt={map:'pk',car:'markhor',paint:1,level:'asaan',time:'dopahar',times:{},wx:'saaf',wxs:{},v:3,money:2000,own:[],log:[],wins:0,trips:0,mini:0,last:'markhor',dmg:'on',traffic:'kam',look:'auto',sound:true,cam:0,mirror:false,lang:'en',eng:1,vox:'on',mb:'band',grade:'cinema',steer:'pad',box:'auto',smooth:'band',best:{}};
try{const o=JSON.parse(localStorage.getItem('hunza-highway')||'{}');if(o.v!==3){delete o.time;delete o.times;delete o.cam;o.v=3}if(!o.eng){o.lang='en';o.eng=1}Object.assign(opt,o)}catch{}
if(!CARS.includes(opt.car)&&!BIKES.includes(opt.car))opt.car='markhor';if(!PAINTS[opt.paint])opt.paint=0;if(!LEVELS[opt.level])opt.level='asaan';if(!TIMES[opt.time])opt.time='dopahar';if(!TRAFFIC[opt.traffic])opt.traffic='kam';if(!LOOKS[opt.look])opt.look='auto';if(!SMOOTHS[opt.smooth])opt.smooth='band';if(typeof opt.best!=='object'||!opt.best)opt.best={};
// each country opens at the hour and in the weather that suits it, until you choose your own
const FIRST={pk:['dopahar','saaf'],jp:['raat','saaf'],us:['raat','saaf'],fr:['shaam','saaf'],ae:['dopahar','saaf'],tr:['subah','saaf'],ch:['subah','barf'],az:['dopahar','saaf'],ju:['subah','barish']};
if(!MAPS[opt.map])opt.map='pk';if(typeof opt.times!=='object'||!opt.times)opt.times={};if(typeof opt.wxs!=='object'||!opt.wxs)opt.wxs={};for(const k in FIRST){if(!TIMES[opt.times[k]])opt.times[k]=FIRST[k][0];if(!WEATHER[opt.wxs[k]])opt.wxs[k]=FIRST[k][1]}opt.time=opt.times[opt.map];opt.wx=opt.wxs[opt.map];
if(!(opt.money>=0))opt.money=2000;for(const k of['own','log'])if(!Array.isArray(opt[k]))opt[k]=[];opt.own=opt.own.filter(id=>D[id]);for(const k of['wins','trips','mini'])if(!(opt[k]>=0))opt[k]=0;if(opt.dmg!=='band')opt.dmg='on';if(D[opt.car].price&&!opt.own.includes(opt.car))opt.car=D[opt.car].bike?'safar':'markhor';
if(!LANGS[opt.lang])opt.lang='en';if(!BLURS[opt.mb])opt.mb='band';if(!VOXS[opt.vox])opt.vox='on';if(!GRADES[opt.grade])opt.grade='cinema';if(!STEERS[opt.steer])opt.steer='pad';if(!BOXES[opt.box])opt.box='auto';if(!(opt.cam>=0&&opt.cam<6))opt.cam=0;if(opt.sv&&typeof opt.sv!=='object')opt.sv=null;applyLang(opt.lang);
const save=()=>{opt.times[opt.map]=opt.time;opt.wxs[opt.map]=opt.wx;try{localStorage.setItem('hunza-highway',JSON.stringify(opt))}catch{}};

const phone=matchMedia('(pointer:coarse)').matches;
// ---------- state ----------
let mode='load',back='menu',free=false,km=0,clock=0,count=0,lastLap=0,T0=0,shake=0,msgT=0,wrongT=0,orbit=.5,doneAt=0,horn=0,expo=1,air=0;
const me={},rivals=[],cars=[],bits=[]; // cars = ordinary traffic, bits = sparks and smoke
const GEAR=[0,3.3,2.32,1.73,1.36,1.12,.94],REDL=8200;
const gapTo=(a,b)=>mod(a-b+T.len/2,T.len)-T.len/2;
// where a distance you have driven lies on the road; on the endless road, the copy of that place nearest to you
const sOf=t=>T.wrap?nearS(t):mod(t,T.len);
// the endless road: once a length has gone by, you and everything near you are set back by it. The ground is the same there
function rebase(){
  if(!T.wrap||me.wreck)return;const lo=T.from,s=me.s;if(s>=lo&&s<lo+T.wrap||me.v<6&&s>lo-320&&s<lo+T.wrap+320)return;
  const k=-floor((s-lo)/T.wrap)*T.wrap,x=T.dx*k,z=T.dz*k;me.s+=k;me.x+=x;me.z+=z;
  for(const i of[-1,1]){const p=me['p'+i];if(p){p[0]+=x;p[1]+=z}}for(const b of bits){b.x+=x;b.z+=z}
  if(skid.n){for(let i=0;i<skid.d.length;i+=4){skid.d[i]+=x;skid.d[i+2]+=z}skid.dirty=true}
  cam.e=[cam.e[0]+x,cam.e[1],cam.e[2]+z];hits.length=0;parked=null;lampTick=0;R.fresh=2;R.psh=[(R.psh?.[0]||0)+x,(R.psh?.[1]||0)+z];const w=R.wr||[0,0,0];R.wr=abs(w[2]-k)>30000?null:[w[0]-x,w[1]-z,w[2]-k]}
const tunF=s=>{s=mod(s,T.len);return smooth(TUN[0]-1,TUN[0]+7,s)*(1-smooth(TUN[1]-7,TUN[1]+1,s))};
const LIM=HALF-1.15;

const heavy=id=>/^(truck|deko|bus)/.test(id);
function reset(){
  ACT.k=0;  const L=LEVELS[opt.level],slot=i=>({tot:-(8+i*7.2),d:i%2?-2.5:2.5});let rs=5;const r=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};
  rivals.length=0;const others=D[opt.car].bike?bikeRivals(opt.car):(MAP.rivals||CARS.slice(0,10)).filter(c=>c!==opt.car),cols=PAINTS.map((_,i)=>i).filter(i=>i!==opt.paint);
  for(let i=0;i<GRID-1;i++){const id=others[(i*7+1)%others.length],p=PAINTS[cols[(i*4+2)%cols.length]];rivals.push({...slot(i),id,car:D[id],dir:1,v:0,vd:0,a:0,yaw:0,spin:0,brake:0,name:MAP.names[i],paint:p[1],flake:p[3],css:p[2],skill:L.skill*(1.05-i*.013),bias:[-1.4,1.2,-.4,1.8,.5,-2,.9,-.8,1.5,-1.1,.2][i],push:1,hit:0,roll:0,pitch:0,end:0,plate:i%12,m:1})}
  if(free)rivals.length=0;const p=free?{tot:12,d:MAP.mid??(MAP.right?2.6:-2.6)}:slot(GRID-1),f=fr(p.tot);km=0;
  keySet(1);if(!D[opt.car].bike&&opt.cam>3)opt.cam=0;
  Object.assign(me,{id:opt.car,car:D[opt.car],tot:p.tot,s:sOf(p.tot),d:p.d,dir:1,x:f.x+f.rx*p.d,z:f.z+f.rz*p.d,psi:f.psi,vx:0,vz:0,vf:0,vl:0,w:0,st:0,gas:0,gear:1,rpm:1100,man:opt.box==='khud',shift:0,spin:0,brake:0,slip:0,roll:0,pitch:0,hand:0,end:0,a:0,rev:false,sp:null,lean:0,wh:0,ln:0,lv:0,skill:.8,push:1,bias:0,vd:0,v:0,auto:false,plate:11,m:1});
  fillRoad(0);
  fixCar();if(!free||mode==='menu')trip&&endTrip(false);if(trip&&!free)trip=null;offerT=9;bits.length=0;skid.n=skid.at=0;clock=0;lastLap=0;shake=0;wrongT=0;cam.yaw=me.psi;cam.ready=false;if(mode==='menu')showroom();if(MP.run)mpGrid();rebase();
}
// ordinary traffic, spread along the road ahead of a place
function fillRoad(from){let rs=5;const r=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};
  cars.length=0;const kinds=MAP.traffic,nT=MP.run?0:min(kinds.length,TRAFFIC[opt.traffic].n+(free&&opt.traffic==='kam'?3:0));
  for(let i=0;i<nT;i++){const id=kinds[i],c=D[id],dir=i%5<3?1:-1,pp=PAINTS[floor(r()*PAINTS.length)];cars.push({id,car:c,dir,tot:from+240+i*(T.len-420)/nT+r()*40,d:0,lane:0,v:0,want:id==='rick'?10+r()*3:heavy(id)?12+r()*3:15+r()*5,yaw:0,spin:0,brake:0,paint:TPAINT[id]||pp[1],flake:.2,css:'#fff',roll:0,pitch:0,hit:0,stop:0,plate:floor(r()*11),m:heavy(id)?5:id==='rick'?.5:c.bike?.35:1,vd:0});const q=cars.at(-1);q.lane=(MAP.right?1:-1)*q.dir*(MAP.lane||HALF-c.wid/2-.55);q.d=q.lane;q.v=q.want}
}
// in the menu the car stands by the lake, with traffic going past behind it
function showroom(){
  const w=MAP.show,s=sOf(w.s??(w.p??.408)*T.len),f=fr(s);Object.assign(me,{tot:s,s,d:w.d,x:f.x+f.rx*w.d,z:f.z+f.rz*w.d,psi:f.psi});rivals.length=0;
  for(let i=cars.length-1;i>=0;i--)if(cars[i].dir<0)cars.splice(i,1);cars.forEach((q,i)=>q.tot=s-150-i*95);
}

// ---------- the player's car ----------
const input={steer:0,gas:0,brake:0,hand:0};
function drive(dt){
  const f=fr(me.s),L=LEVELS[opt.level],C=me.car,wetK=1-.12*TM.wet*(1-tunF(me.s)),fx=sin(me.psi),fz=-cos(me.psi),rx=-fz,rz=fx,RPM=114.8*71/C.top;
  let vf=me.vx*fx+me.vz*fz,vl=me.vx*rx+me.vz*rz;const sp=abs(vf),wasV=vf,ev=me.id==='bijli'||C.ev;
  const hv=C.bike?heftI(C):1;me.gas+=(input.gas-me.gas)*min(1,dt*(C.bike?8/pow(hv,.8):10));me.brake=input.brake;me.hand=input.hand;
  me.st+=(input.steer-me.st)*min(1,dt*(abs(input.steer)>abs(me.st)?7:10));
  const at=g=>max(1000,sp*GEAR[g]*RPM);me.shift=max(0,me.shift-dt);
  if(!me.man&&me.shift<=0){if(at(me.gear)>7700&&me.gear<6&&me.gas>.2){me.gear++;me.shift=ev?.02:.15}else if(me.gear>1&&at(me.gear-1)<(me.brake?6800:5200)){me.gear--;me.shift=.08}}
  const rt=C.bike&&!me.on?0:max(at(me.gear),sp<9?1000+me.gas*4600:0);me.rpm+=(min(rt,REDL+100)-me.rpm)*min(1,dt*14);
  let a=0;const q=me.rpm/REDL,torque=clamp(.72+.62*q-.42*q*q*q,0,1)*(me.rpm>REDL?0:1),kd=C.acc*.94/3.3*.84/(C.top*C.top);
  me.rev=false;
  if(me.gas>.02&&!me.shift)a+=C.acc*torque*GEAR[me.gear]/3.3*me.gas+(sp<14?1.6*me.gas:0);
  if(me.brake){if(vf>.6)a-=16*me.brake*wetK*(C.bike?clamp(1.10-.16*hv,.78,1):1);else{me.rev=true;a-=vf>-9?6:0}}else if(me.gas<.05)a-=sign(vf)*(C.bike?clamp(1.5/pow(hv,.7),.9,2.2):1.5)*min(1,sp);
  if(me.hand&&sp>.3)a-=sign(vf)*4.5;
  // tucked in behind another car the air is thinner
  a-=sign(vf)*(.22+kd*vf*vf*(1-.22*air))*min(1,sp)+9.8*f.sl*cos(me.psi-f.psi)*(sp>.4||me.gas?1:0);
  vf+=a*dt;if(!me.gas&&!me.brake&&abs(vf)<.12)vf=0;
  const mu=(me.hand?6:C.grip)*wetK,want=-vl*13*dt,got=clamp(want,-mu*dt,mu*dt);vl+=got;me.slip=me.slip*.86+.14*min(1,abs(vl)/6+(abs(want)>mu*dt*1.2?.25:0));
  let wt=me.st*min(sp*.23,1.18*C.grip/max(sp,3))*(me.hand?1.35:1)*sign(vf||1);
  const off=wrapA(f.psi-me.psi),along=cos(off)>0?1:0; // steering help follows the bend for you
  if(along&&!me.hand)wt+=L.help*(vf*fr(me.s+vf*(C.bike?.12+.115*pow(hv,.60):.12)).k+off*1.6*(1-abs(me.st)*.8))*min(1,sp/12);if(C.bike&&along)wt-=(me.w-vf*f.k-off*.9)*.55*min(1.5,hv)*(1-abs(me.st)*.75)*min(1,sp/12); // a rider holds the bike steady: less weaving the heavier it is
  if(C.bike)heft(dt,wt,vf,sp);else me.w+=(wt-me.w)*min(1,dt*9);
  me.vx=fx*vf+rx*vl;me.vz=fz*vf+rz*vl;me.psi+=me.w*dt;me.x+=me.vx*dt;me.z+=me.vz*dt;
  me.a+=((vf-wasV)/dt-me.a)*min(1,dt*8);springs(me,dt,me.s,me.d,cos(off)<0?-1:1,sp,me.a,me.w*vf);tilter(me,dt,me.w*vf);
  me.vf=vf;me.vl=vl;me.v=hypot(vf,vl);me.spin+=vf*dt/C.r[0]*(me.hand?0:1);place(dt);
}
function place(dt){ // where the car is along the road, and the guard rails
  let f=fr(me.s),ds=(me.x-f.x)*f.tx+(me.z-f.z)*f.tz;me.s=T.wrap?me.s+ds:mod(me.s+ds,T.len);me.tot+=ds;f=fr(me.s);
  me.d=(me.x-f.x)*f.rx+(me.z-f.z)*f.rz;
  const C=me.car,off=wrapA(me.psi-f.psi),lim=RAIL-.05-(C.wid/2*abs(cos(off))+C.len*.47*abs(sin(off))),side=sign(me.d);
  if(abs(me.d)>lim){
    const e=lim*side-me.d;me.x+=f.rx*e;me.z+=f.rz*e;me.d=lim*side;
    const vn=(me.vx*f.rx+me.vz*f.rz)*side,vt=me.vx*f.tx+me.vz*f.tz;
    if(vn>0){
      const nt=vt*(1-min(.32,vn*.026))-sign(vt)*min(abs(vt),3.2*dt),nn=-vn*.22*side;
      me.vx=f.tx*nt+f.rx*nn;me.vz=f.tz*nt+f.rz*nn;me.psi-=off*min(1,.10+vn*.05+dt*5)*(cos(off)>0?1:0);me.w*=.6;
      if(abs(vt)>7&&!MAP.soft)sparks(me.x+f.rx*side*C.wid/2,me.z+f.rz*side*C.wid/2,f,vt,min(9,1+vn*2)|0);
      if(vn>1.4){shake=max(shake,min(.5,vn*.055)*(MAP.soft?.45:1));thump(min(1,vn/8)*(MAP.soft?.4:1));if(clock>(me.wall||0)&&(!MAP.soft||vn>6)){me.wall=clock+.35;const q=side*(cos(me.psi)*f.rx+sin(me.psi)*f.rz),l=side*(sin(me.psi)*f.rx-cos(me.psi)*f.rz);jolt(me,vn,sign(q),sign(l)*.4);hurt(vn,sign(q)*C.wid*.5*min(1,abs(q)*1.6),sign(l)*C.len*.46*smooth(.04,.35,abs(l)),vn>10&&hypot(vn,vt)>C.top*.52)}}
    }
  }
}
function sparks(x,z,f,vt,n){for(let i=0;i<n&&bits.length<150;i++)bits.push({k:1,x:x+rr(-.3,.3),y:f.y+rr(.35,.75),z:z+rr(-.3,.3),vx:f.tx*vt*rr(.3,.8)+rr(-2,2),vy:rr(.5,3.6),vz:f.tz*vt*rr(.3,.8)+rr(-2,2),t:rr(.2,.55),s:rr(.02,.055)})}

// ---------- rivals and traffic ----------
// anyone stuck for a moment may slip through the others, so a crash never blocks the road
const unjam=(q,dt)=>{q.ghost=max(0,(q.ghost||0)-dt);q.jam=q.v<1.5&&clock>4&&!(q.stop>0)&&!q.wait?(q.jam||0)+dt:0;if(q.jam>1.6){q.ghost=2.6;q.jam=0}};
function think(q,dt,all){
  unjam(q,dt);
  const s=q.tot,i=floor(mod(s+q.v*.12,T.len)/T.ds)%T.N,j=floor(mod(s+q.v*.75+5,T.len)/T.ds)%T.N;
  let vt=min(T.vp[i],q.car.top*1.02)*q.skill*q.push,want=clamp(T.kw[j]*400,-2.4,2.4)+q.bias*.7,near=1e9;
  for(const o of all){if(o===q||q.ghost>0||o.ghost>0)continue;const g=gapTo(o.tot,s);if(g<-7||g>150)continue;
    const vo=o.dir*o.v,need=(o.car.wid+q.car.wid)/2+.45,ln=(o.car.len+q.car.len)/2,cl=q.v-vo;
    if(g>0&&g<ln+4+max(0,cl)*1.7&&abs(o.d-q.d)<need+.25&&g<near){near=g;let sd=q.d<o.d?-1:1;if(abs(o.d+sd*need)>LIM)sd=-sd;want=o.d+sd*(need+.15);if(g<ln+2.5+max(0,cl)*.45&&abs(o.d-q.d)<need-.35)vt=min(vt,max(0,vo-.4))}
    else if(abs(g)<ln+.8&&abs(want-o.d)<need)want=o.d+(q.d<o.d?-need:need)}
  want=clamp(want,-LIM,LIM);
  q.vd+=(clamp((want-q.d)*1.5,-4,4)*min(1,q.v/9)-q.vd)*min(1,dt*4.5);q.d=clamp(q.d+q.vd*dt,-LIM-.2,LIM+.2);
  const a=clamp((vt-q.v)*2.3,-14,q.car.acc*.98*(1-pow(clamp(q.v/(q.car.top*1.08)),1.5)));q.brake=a<-3?1:0;q.a+=(a-q.a)*min(1,dt*8);q.v=max(0,q.v+a*dt);
  const f=fr(s);q.tot+=q.v*dt/(1-f.k*q.d);q.spin+=q.v*dt/q.car.hubs[0][3];q.yaw=atan2(q.vd,max(q.v,5));
  springs(q,dt,s,q.d,1,q.v,q.a,f.k*q.v*q.v);tilter(q,dt,f.k*q.v*q.v*.9+q.vd*.7);
}
function plod(q,dt,all){
  unjam(q,dt);
  const f=fr(q.tot);let vt=min(q.want,T.vp[f.i]*.55);if(q.stop>0){q.stop-=dt;vt=0}const lamp=sigStop(q.tot,q.dir,q.v,q.car.len);let wait=lamp<4?1:0;vt=min(vt,lamp);
  for(const o of all){if(o===q||q.ghost>0)continue;const g=gapTo(o.tot,q.tot)*q.dir;if(g>0&&g<16&&abs(o.d-q.d)<(o.car.wid+q.car.wid)/2+.1&&o.dir===q.dir){vt=min(vt,o.v*.95*clamp((g-6)/6));if(o.wait)wait=1}}q.wait=wait;
  const a=clamp((vt-q.v)*1.5,-7,2.2);q.brake=a<-1.5||q.stop>0?1:0;q.v=max(0,q.v+a*dt);splineRide(q,dt,all);q.d=clamp(q.d+q.vd*dt,-LIM,LIM);
  q.tot+=q.dir*q.v*dt/(1-f.k*q.d);q.spin+=q.v*dt/q.car.hubs[0][3];q.yaw=atan2(q.vd,max(q.v,4))*q.dir;springs(q,dt,q.tot,q.d,q.dir,q.v,a,f.k*q.v*q.v*q.dir);tilter(q,dt,(f.k*q.v*q.v*.8+q.vd*.6)*q.dir);
  // out of sight behind: come back further up the road
  const g=gapTo(q.tot,me.tot)*heading;if(mode==='race'&&g<-140&&g>-T.len*.42){const to=me.tot+heading*rr(520,980);if(all.every(o=>o===q||abs(gapTo(o.tot,to))>26)){q.tot=to;q.d=q.lane;q.v=q.want;q.stop=0;q.vd=0;layPath(q)}}
}
function bump(){
  if(me.ghost>0){me.ghost-=1/60;return}
  for(const q of[...rivals,...cars]){
    if(q.ghost>0)continue;const g=gapTo(q.tot,me.tot),e=q.d-me.d,LN=(me.car.len+q.car.len)/2-.1,WD=(me.car.wid+q.car.wid)/2;if(abs(g)>LN||abs(e)>WD)continue;
    const f=fr(me.s),pg=LN-abs(g),pe=WD-abs(e),vt=me.vx*f.tx+me.vz*f.tz,vn=me.vx*f.rx+me.vz*f.rz,vs=q.net?q.vs:q.dir*q.v,mm=q.m/(1+q.m),mq=1-mm;let hit=0;
    if(pe<pg*.55){const sd=sign(e)||1;me.x-=f.rx*sd*(pe+.02)*mm;me.z-=f.rz*sd*(pe+.02)*mm;q.d=clamp(q.d+sd*(pe+.02)*mq,-LIM-.3,LIM+.3);const rel=(vn-q.vd)*sd;hit=max(0,rel);if(rel>0){me.vx-=f.rx*sd*rel*1.3*mm;me.vz-=f.rz*sd*rel*1.3*mm;q.vd+=sd*(rel*1.2*mq+.4)}}
    else{const sd=sign(g)||1,rel=(vt-vs)*sd;hit=max(0,rel);me.x-=f.tx*sd*pg*mm;me.z-=f.tz*sd*pg*mm;q.tot+=sd*pg*mq;if(rel>0){me.vx-=f.tx*sd*rel*1.2*mm;me.vz-=f.tz*sd*rel*1.2*mm;const v=vs+sd*rel*1.1*mq;q.v=max(0,v*q.dir)}if(q.lane!==undefined&&hit>4){q.stop=2.2;q.vd=(e>0?1:-1)*1.6}}
    if(hit>1.2&&clock>q.hit){q.hit=clock+.3;thump(min(1,hit/9));shake=max(shake,min(.55,hit*.035));{const dx=f.x+f.rx*q.d+f.tx*g-me.x,dz=f.z+f.rz*q.d+f.tz*g-me.z,c=cos(me.psi),s=sin(me.psi);jolt(me,hit,(dx*c+dz*s)/me.car.wid*2,(dx*s-dz*c)/me.car.len*2);hurt(hit*(q.m>2?1.25:1),dx*c+dz*s,dx*s-dz*c,hit>13&&max(me.v,q.v)>me.car.top*.42)}jolt(q,hit,sign(-e)*(q.dir||1),sign(-g)*(q.dir||1));sparks((me.x+f.x+f.rx*q.d)/2,(me.z+f.z+f.rz*q.d)/2,f,vt,6)}
  }
  const all=[...rivals,...cars];for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j];if(a.ghost>0||b.ghost>0||a.net&&b.net)continue;const g=gapTo(b.tot,a.tot),e=b.d-a.d,LN=(a.car.len+b.car.len)/2,WD=(a.car.wid+b.car.wid)/2;if(abs(g)<LN&&abs(e)<WD){const m=WD-abs(e),s=sign(e)||1,k=b.m/(a.m+b.m);a.d=clamp(a.d-s*m*k,-LIM-.3,LIM+.3);b.d=clamp(b.d+s*m*(1-k),-LIM-.3,LIM+.3);if(abs(e)<1){if(a.dir===b.dir){if(g>0)a.v=min(a.v,b.v);else b.v=min(b.v,a.v)}}}}
}

// ---------- weather ----------
// 'badalta' = the weather is a new one each time you come out of the tunnel
const TURN=['saaf','barish','badal','dhund'];let wxNow='saaf',work=null,workDone=false,bolt=0,boltT=9,rumble=0;
function sky(){work=null;workDone=false;wxNow=opt.wx==='badalta'?(TURN.includes(wxNow)?wxNow:'saaf'):opt.wx;setTime(opt.time,wxNow)}
function weather(dt){
  if((T.wrap||MAP.soft)&&opt.wx==='badalta'&&mode==='race'){const q=mod(me.s,T.len);if(q>30&&q<90&&clock>25&&!workDone){wxNow=TURN[(TURN.indexOf(wxNow)+1)%4];setTime(opt.time,wxNow);workDone=true}else if(q>400)workDone=false} // no tunnel here: it turns under the start sign
  else if(opt.wx==='badalta'&&mode==='race'){const g=tunF(me.s);if(g>.98&&!work&&!workDone){wxNow=TURN[(TURN.indexOf(wxNow)+1)%4];work=changeSky(opt.time,wxNow);workDone=true}
    if(work){if(g<.98)for(const _ of work);if(g<.98||work.next().done)work=null}else if(g<.1)workDone=false}
  bolt=max(0,bolt-dt*2.6);if(TM.rain&&mode!=='menu'){boltT-=dt;if(boltT<0){boltT=rr(13,28);bolt=1;rumble=rr(.5,1.6)}}if(rumble>0&&(rumble-=dt)<=0)thunder();
}

// ---------- race ----------
const ranked=()=>[me,...rivals].sort((a,b)=>(b.end?1e7-b.end:b.tot)-(a.end?1e7-a.end:a.tot));
const mmss=t=>{const m=floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(1)};
function say(t,d=1.2,small){$('msg').textContent=tx(t);$('msg').classList.toggle('sm',!!small);msgT=d}
let heading=1;
function startRace(){if(mpInstead('race'))return;if(!owned(opt.car)){if(buy(opt.car))menuUI();return}remember();trip=null;free=false;tryFull();audioOn();$('hud').classList.remove('free');mode='count';reset();if(me.car.bike)keySet(1,.7);count=3.6;show();say('');document.activeElement?.blur()}
// no rivals, no laps: just the road
function startFree(){if(mpInstead('free'))return;if(!owned(opt.car)){const c=spare(),n=D[opt.car].name;opt.car=c;menuUI();toast(en(`${n} abhi band hai, ${D[c].name} se chalo.`,`${n} is still locked, so you are driving the ${D[c].name}.`))}opt.last=opt.car;remember();free=true;tryFull();audioOn();$('hud').classList.add('free');mode='race';reset();if(me.car.bike)keySet(0);heading=1;show();say('Chalo ghoomne!',1.4);document.activeElement?.blur()}
function finish(){if(MP.run)return mpFinish();
  me.end=clock;mode='done';doneAt=0;me.auto=true;me.v=hypot(me.vx,me.vz);me.yaw=0;
  const order=ranked(),pos=order.indexOf(me)+1,total=LAPS*T.len,bk=T.wrap?opt.car+'@'+MAP.id:opt.car,rec=!opt.best[bk]||clock<opt.best[bk];if(rec)opt.best[bk]=clock;$('rec').hidden=!rec;{const pz=round(PRIZE[opt.level]*SHARE[pos-1]/50)*50;if(pos===1)opt.wins++;$('prize').textContent='+ '+rs(pz);earn(pz,en('Race: ','Race: ')+MAP.name+', '+en(pos+' number','place '+pos))}save();
  $('head').textContent=pos<4?tx(['Pehli position!','Doosri position','Teesri position'][pos-1]):LANG==='en'?'You came '+pos+'th':pos+' number par aaye';
  $('table').replaceChildren(...order.map((q,i)=>{const tr=document.createElement('tr');if(q===me)tr.className='me';const t=q.end||clock*total/max(q.tot,total*.2);[i+1,q===me?tx('Tum'):q.name,q.car.name,mmss(t)].forEach(v=>{const td=document.createElement('td');td.textContent=v;tr.append(td)});return tr}));
  $('bestT').textContent=D[opt.car].name+(LANG==='en'?' best time: ':' ka best time: ')+mmss(opt.best[bk]);say(pos===1?'Jeet gaye!':'Race khatam',1.6);if(pos<4)chime(pos===1);
}
function step(dt){
  T0+=dt;rebase();mpStep(dt);if(mode==='race'||mode==='count'){ignition(dt);ignUI(dt)}if(msgT>0&&(msgT-=dt)<=0)$('msg').textContent='';shake=max(0,shake-dt*1.1);
  if(mode==='menu'){for(const q of cars){plod(q,dt,cars);if(gapTo(q.tot,me.tot)>420)q.tot-=900}
    if(peek){me.st=sin(T0*.95)*.85*smooth(-.6,.2,sin(T0*.31+1));me.gear=2+floor(T0/5.2)%2;me.rpm+=((1000+900*max(0,sin(T0*.7)))-me.rpm)*min(1,dt*4)}return}
  if(mode==='count'){
    const a=ceil(count);count-=dt;if(MP.run)count=(MP.goAt-performance.now())/1000;const b=ceil(count);if(b<a&&b>0&&b<4){say(String(b),1);beep(520,.13)}
    me.gas+=(input.gas-me.gas)*min(1,dt*8);me.rpm+=((1100+me.gas*5200)-me.rpm)*min(1,dt*6);for(const q of cars)plod(q,dt,cars);
    if(count<=0){mode='race';say('Chalo!',.9);beep(1040,.4)}
  }else if(mode==='race'||mode==='done'){
    clock+=dt;if(MP.run){clock=max(0,(performance.now()-MP.goAt)/1000);T0=1000+clock}const all=[me,...rivals,...cars],lead=me.tot;
    for(const q of rivals){if(q.net){mpMove(q,dt);continue}const g=q.tot-lead;q.push+=((g>30?1-LEVELS[opt.level].wait*smooth(30,160,g):g<-30?1+.10*smooth(30,150,-g):1)-q.push)*min(1,dt);if(mode==='done'||q.end)q.push=min(q.push,.8);think(q,dt,all);if(!q.end&&q.tot>=LAPS*T.len)q.end=clock}
    for(const q of cars)plod(q,dt,all);
    let tuck=0;for(const q of rivals){const g=gapTo(q.tot,me.tot);if(g>4&&g<26&&abs(q.d-me.d)<1.3&&me.v>25)tuck=max(tuck,1-(g-4)/22)}air+=(tuck-air)*min(1,dt*2);
    if(mpRiding())mpRide(dt);else if(me.auto){me.push=.62;think(me,dt,all);me.s=sOf(me.tot);const f=fr(me.s);me.x=f.x+f.rx*me.d;me.z=f.z+f.rz*me.d;me.psi=f.psi+me.yaw;me.vx=f.tx*me.v;me.vz=f.tz*me.v;me.vf=me.v;me.slip=0;me.st=clamp(f.k*30,-1,1);me.gas=.3;me.rpm=2600+me.v*60;me.gear=4}
    else{const lap=floor(me.tot/T.len);if(me.wreck)wreckStep(dt);else if(holdStill()){const q={...input};input.gas=0;input.brake=0;input.steer=0;input.hand=1;const k=exp(-dt*7);me.vx*=k;me.vz*=k;me.w*=k;drive(dt);Object.assign(input,q);me.wait=1;bump()}else{drive(dt);bump()}const now=floor(me.tot/T.len);
      if(!free&&now>lap&&now>0&&now>lastLap){lastLap=now;if(now>=LAPS)finish();else say(T.wrap?en('Aadha rasta ho gaya!','Halfway!'):now===LAPS-1?'Aakhri lap!':'Lap '+(now+1),1.4)}
      const f=fr(me.s),vt=me.vx*f.tx+me.vz*f.tz;km+=me.v*dt;heading=vt<-3?-1:vt>3?1:heading;wrongT=vt<-4&&!free?wrongT+dt:0;if(wrongT>1)say('Ulta ja rahe ho!',.4)}
    if(mode==='done'){doneAt+=dt;if(doneAt>1.7&&$('end').hidden)show()}
    if(!me.wreck)effects(dt);lifeStep(dt);
  }
}
function effects(dt){
  const f=fr(me.s),c=cos(me.psi),s=sin(me.psi),zr=me.car.ax[0],w=k=>[me.x+c*k*me.car.x[0]+s*zr,me.z+s*k*me.car.x[0]-c*zr],slide=!me.auto&&(me.slip>.32&&me.v>7),wet=TM.wet>.8&&tunF(me.s)<.5;
  for(const k of me.car.bike?[1]:[-1,1]){const p=w(k),y=f.y+f.b*me.d+.02;
    if(slide){const o=me['p'+k];if(o&&hypot(p[0]-o[0],p[1]-o[1])>.35){const nx=c*.12,nz=s*.12,a=min(.62,me.slip*.75),i=skid.at*16;skid.d.set([o[0]-nx,o[2],o[1]-nz,o[3],o[0]+nx,o[2],o[1]+nz,o[3],p[0]-nx,y,p[1]-nz,a,p[0]+nx,y,p[1]+nz,a],i);skid.at=(skid.at+1)%SK;skid.n=min(SK,skid.n+1);skid.dirty=true;me['p'+k]=[p[0],p[1],y,a]}else if(!o)me['p'+k]=[p[0],p[1],y,0]}else me['p'+k]=null;
    if(slide&&rnd()<dt*34*me.slip&&bits.length<130)bits.push({k:0,x:p[0],y:y+.15,z:p[1],vx:me.vx*.25+rr(-.6,.6),vy:rr(.4,1.2),vz:me.vz*.25+rr(-.6,.6),t:rr(.5,1),s:.28,o:wet?.10:min(.28,me.slip*.34)})}
  for(let i=bits.length-1;i>=0;i--){const b=bits[i];b.t-=dt;if(b.t<=0){bits.splice(i,1);continue}b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.k){b.vy-=9.8*dt;if(b.y<f.y+.03){b.y=f.y+.03;b.vy*=-.4}}else b.s+=dt*1.7}
}

// ---------- pictures: camera and cars ----------
const cam={yaw:0,e:[0,0,0],f:[0,0,1],roll:0,fov:.8,ready:false,s:0,dir:1};
function pose(q,mine){
  const f=fr(mine?me.s:q.tot),d=q.d,off=mine?wrapA(me.psi-f.psi):q.yaw+(q.dir<0?PI:0),p=f.psi+off,c=cos(p),s=sin(p),x=mine?me.x:f.x+f.rx*d,z=mine?me.z:f.z+f.rz*d;
  const fy=f.sl*cos(off)+f.b*sin(off),ry=f.b*cos(off)-f.sl*sin(off),F=V3.norm([s,fy,-c]),Q0=V3.norm([c,ry,s]),U=V3.cross(Q0,F);
  if(mine&&me.wreck){const w=me.wreck,cr=cos(w.roll),sr=sin(w.roll),cp=cos(w.pitch),sp=sin(w.pitch),Q2=comb(Q0,cr,U,-sr),U1=comb(U,cr,Q0,sr),F2=comb(F,cp,U1,sp),U2=comb(U1,cp,F,-sp),h=.58,lift=w.y+(1-abs(U2[1]))*me.car.wid*.28+(U2[1]<0?.62*-U2[1]:0);const tip=me.car.bike?-.36*(1-abs(U2[1])):0;return{q,mine,F:F2,Q:Q2,U:U2,p:[x+(U[0]-U2[0])*h,f.y+f.b*d+lift+tip+(U[1]-U2[1])*h,z+(U[2]-U2[2])*h],side:[f.rx,f.rz],sd:me.s,steer:.25,roll:0,pitch:0,lift:0}}
  const O={q,mine,F,Q:Q0,U,p:[x,f.y+f.b*d,z],side:[f.rx,f.rz],sd:mine?me.s:q.tot,steer:mine?me.st*.38*clamp(1.2-me.v/60,.25,1):q.net?q.st*.38*clamp(1.2-q.v/60,.25,1):clamp(f.k*8*q.dir+q.yaw,-.35,.35),roll:q.roll||0,pitch:q.pitch||0,lift:(q.sp?q.sp.h:0)+(mine?sin(T0*31)*.0016*min(1,me.v/20):0)};
  return q.car.bike?leanPose(O,q,mine):O;
}
const row=(X,Y,Z,p)=>[X[0],Y[0],Z[0],p[0],X[1],Y[1],Z[1],p[1],X[2],Y[2],Z[2],p[2]];
const comb=(a,x,b,y)=>[a[0]*x+b[0]*y,a[1]*x+b[1]*y,a[2]*x+b[2]*y];
function putCar(P,view){
  const{q,F,Q,U,p}=P,C=q.car,e=cam.e,dist=hypot(p[0]-e[0],p[2]-e[2]);if(dist>720)return;if(C.bike)return putBike(P,view,dist);
  const open=1-(P.open??tunF(P.sd)),lamp=min(1,lampAt(p[0],p[1]+1,p[2])),on=TM.lamp>0||open<.6?1:0,brake=P.mine?(me.auto?0:max(me.brake,me.hand*.6)):q.brake||0,blink=P.mine?-1-(me.burn||0):sin(T0*9)>0?q.stop>0?1:q.turn>0?2:q.turn<0?3:0:0;
  const cr=cos(P.roll),sr=sin(P.roll),cp=cos(P.pitch),sp=sin(P.pitch),Q2=comb(Q,cr,U,-sr),U1=comb(U,cr,Q,sr),F2=comb(F,cp,U1,sp),U2=comb(U1,cp,F,-sp),o=V3.add(p,U,P.lift),pt=P.mine?minePaint():null,col=pt?pt[1]:q.paint,fl=pt?pt[3]:q.flake;
  const data=[...row(Q2,U2,F2,o),...col,fl,brake,on*(.55+.45*min(1,TM.lamp+.4)),open,lamp,...P.side,q.plate||0,blink],fl2=FLEET[q.id]||needCar(q.id);
  // near cars get the full mesh; reflections and shadows always use the light one
  if(dist<(Q.lite>1?0:[13,24,60][tier])||P.mine){fl2.b.push(data);if(!(P.mine&&view===2))fl2.hi.push(data)}else fl2.a.push(data);
  if(P.mine&&me.wreck)for(const k of me.wreck.wheels){const cy=cos(k.y),sy=sin(k.y),X=[cy,0,sy],Z=[sy,0,-cy],ca=cos(k.a),sa=sin(k.a),h=k.h,wr=[...row(X.map(v=>v*(h[0]<0?-1:1)*h[4]),comb([0,1,0],ca*h[3],Z,-sa*h[3]),comb([0,1,0],sa*h[3],Z,ca*h[3]),k.p),open,lamp,...P.side],wl=FLEET.wheels[C.rim||0];wl.b.push(wr);wl.hi.push(wr)}
  if(!(P.mine&&view===2))for(const h of C.hubs){if(P.mine&&me.wreck&&me.wreck.wheels.some(k=>k.h===h))continue;const m=h[0]<0?-1:1,a=q.spin||0,ca=cos(a),sa=sin(a),t=h[5]?P.steer:0,X0=comb(Q,cos(t),F,-sin(t)),F0=comb(F,cos(t),Q,sin(t));const up=q.sp&&!me.wreck?clamp(q.sp.w[(h[2]>0?0:2)+(h[0]>0?1:0)],-.004,.03):0,c=[0,1,2].map(i=>p[i]+Q[i]*h[0]+U[i]*(h[1]+up)+F[i]*h[2]);
    const wr=[...row(X0.map(v=>v*m*h[4]),comb(U,ca*h[3],F0,-sa*h[3]),comb(U,sa*h[3],F0,ca*h[3]),c),open,lamp,...P.side],wl=FLEET.wheels[C.rim||0];if(dist<(Q.lite>1?P.mine?20:0:[10,15,40][tier])){wl.b.push(wr);wl.hi.push(wr)}else wl.a.push(wr)}
  if(dist<260){const w=C.wid/2,l=C.len/2;R.patch.push([...p,w,...Q,l,...F,0,brake,on,open,0]);if(on&&TM.lamp>.3&&dist<200)R.patch.push([...p,w,...Q,l,...F,0,0,TM.lamp,open,1]);if(TM.lamp>.5&&dist<70&&open>.5)lampShade(p,Q,F,w,l,C)}
}
// each street lamp close by throws the car's shadow away from itself; it swings round as you drive past
function lampShade(p,Q,F,w,l,C){const i=floor(p[0]/40),j=floor(p[2]/40),near=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const c=lampCells.get((i+a)+','+(j+b));if(c)for(const L of c){const q=hypot(p[0]-L[0],p[2]-L[2]);if(q<24)near.push([q,L])}}near.sort((a,b)=>a[0]-b[0]);
  for(const[q,L]of near.slice(0,2)){const H=max(3,L[1]-p[1]),h=min(1.15,H*.4),k=min(3.2,q*h/(H-h)),d=[(p[0]-L[0])/max(q,.1)*k,(p[2]-L[2])/max(q,.1)*k],s=min(1,TM.lamp)*.62*L[3]**.4/(1+q*q/170);const lx=abs(d[0]*Q[0]+d[1]*Q[2])*.42,lz=abs(d[0]*F[0]+d[1]*F[2])*.42;if(s>.06)R.patch.push([p[0]+d[0]*.6,p[1],p[2]+d[1]*.6,w*.94+lx,...Q,l*.95+lz,...F,0,s,0,1,2])}}
function aim(dt,P){
  const port=cv.clientHeight>cv.clientWidth,f=fr(me.s);let e,l,fov,roll=0;
  if(peek&&mode==='menu'){const q=driverEye(P),A=cv.clientWidth/cv.clientHeight;e=q.e;l=V3.add(q.e,q.f,8);roll=q.roll;fov=port?1.38:2*Math.atan(min(tan(.52),tan(.90)/A));cam.ready=false}
  else if(mode==='menu'||mode==='done'&&doneAt>1.7){
    orbit+=dt*.16;const bk=!!me.car.bike,O=bk?OUT[me.id]:null,big=bk?.51:max(.9,me.car.len/4.4),a=me.psi+(mode==='menu'?MAP.show.a+sin(orbit)*MAP.show.sway+(O?O[5]:0):2.6+sin(orbit)*.6),r=(port?8.6:mode==='menu'?8.2:6.2)*big,cx=P.p[0],cz=P.p[2],h=(1.15+.22*sin(orbit*.7))*(bk?.82*O[6]:1);e=[cx+sin(a)*r,P.p[1]+h,cz-cos(a)*r];
    const low=cv.clientHeight<340,sy=(port?-1.35:mode==='menu'?(low?-.62:-.42):-.04)*(bk?.62:1);l=[cx,P.p[1]+(bk?.56:.66)+sy,cz];fov=port?.98:.70;cam.ready=false;
    if(mode==='done'){const n=[cx-e[0],cz-e[2]],k=hypot(...n);if(!port){const w=bk?.95:1.5;l[0]-=-n[1]/k*w;l[2]-=n[0]/k*w}}
  }else if(me.wreck&&mode!=='menu'){const q=crashView(dt);e=q.e;l=q.l;fov=q.fov;cam.ready=false}
  else{
    const va=me.v>5&&me.vf>0?atan2(me.vx,-me.vz):me.psi,want=me.psi+wrapA(va-me.psi)*.45;
    if(!cam.ready){cam.yaw=want;cam.ready=true}cam.yaw+=wrapA(want-cam.yaw)*(1-exp(-dt*7.5));
    const k=me.v,s=sin(cam.yaw),c=-cos(cam.yaw),big=me.car.len/4.5,tall=me.car.tall||(me.id==='sher'||me.id==='dala'?.42:me.id==='chiriya'?.05:0);
    if(camIn()!==cam.wasIn){cam.wasIn=camIn();cam.ready=false}if(camIn()){const q=driverEye(P);e=q.e;l=V3.add(q.e,q.f,8);roll=q.roll;const A=cv.clientWidth/cv.clientHeight;fov=port?1.38:2*Math.atan(min(tan(q.half||.50),tan(q.half?1.04:.90)/A))}
    else if(opt.cam===4&&me.car.bike){const q=wheelCam(P);e=q.e;l=q.l;fov=.95+k*.0026;roll=-(P.lean||0)*.22}
    else if(opt.cam===3&&me.car.bike){const F=P.F,b=BK[me.id],y=b.grip[1]+.16;e=[0,1,2].map(i=>P.p[i]+F[i]*(b.head[2]+.12)+P.U[i]*y);l=[e[0]+F[0]*8,e[1]+F[1]*8-.50,e[2]+F[2]*8];fov=1.0+k*.0018;roll=-(P.lean||0)*.62}
    else if(opt.cam===3){const F=P.F;e=[0,1,2].map(i=>P.p[i]+F[i]*.62+(i===1?1.12+tall:0));l=[e[0]+F[0]*8,e[1]+F[1]*8-.55,e[2]+F[2]*8];fov=1.0+k*.0016;roll=me.roll*-.6}
    else{const bk=me.car.bike,far=opt.cam===1,O=bk?OUT[me.id]:null,r=(bk?O[0]+(far?2.2:0)+k*O[4]:(far?7.9:5.55)*max(.86,big)+k*.011)-clamp(me.a*.03,-.35,.3),h=(bk?O[1]+(far?.62:0):far?2.6:1.70)+tall;e=[P.p[0]-s*r,P.p[1]+h-f.sl*r*.6,P.p[2]-c*r];l=[P.p[0]+s*7,P.p[1]+(bk?O[2]:far?.9:.98)+tall*.6+f.sl*7,P.p[2]+c*7];fov=(bk?O[3]:.775)+k*.0034;roll=bk?-(P.lean||0)*.09:clamp(me.w*.012,-.02,.02)}
    if(port&&!camIn())fov=min(1.4,fov*1.5);
  }
  if(boardView(dt)&&mode!=='menu'&&!me.wreck){const q=boardCam(P,{e,l,fov,roll});e=q.e;l=q.l;fov=q.fov;roll=q.roll}
  if(shake>0&&!still){const q=shake*(inCar()?.03:.16);e=e.map(v=>v+rr(-q,q))}
  const g=V3.norm(V3.sub(l,e));cam.e=e;cam.f=g;cam.fov=fov;cam.roll=roll;cam.s=me.s;const al=g[0]*f.tx+g[2]*f.tz;cam.dir=al>.35?1:al<-.35?-1:0;
}
// sitting inside: the driver's view while playing, or the look-round from the menu
let peek=false;const inCar=()=>peek&&mode==='menu'||!me.wreck&&camIn()&&!(ACT.k>0&&holdStill())&&(mode==='race'||mode==='count'||mode==='pause'||mode==='done'&&doneAt<=1.7);
let parked=null;const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function draw(dt){
  const P=pose(me,true),cabin=inCar();if(cabin||CABIN.id!==me.id)makeCabin(me.id);aim(dt,P);if(cabin){const L=CABIN.look;if(!L.held&&mode!=='menu'){const k=exp(-dt*3.2);L.yaw*=k;L.pitch*=k}poseCabin(P,dt);if(mpRiding()&&!me.car.bike){CABIN.cur.hand.clear();CABIN.cur.arm.clear()}evTick(dt)}crowdStep(mode==='pause'?0:dt*slowT());const list=[P,...rivals.map(q=>pose(q)),...cars.map(q=>pose(q))];
  if(T.wrap&&parked&&abs(parked.at-me.s)>300)parked=null;if(!parked){parked=MAP.parked().map(([s,d,t,id],i)=>{const p=hill(s,d-WALL),F=at(s,0,0,t);return{q:{id,car:D[id],paint:TPAINT[id]||PAINTS[(i*3+3)%10][1],flake:.1,plate:i%12},F:F.f,Q:F.r,U:[0,1,0],p:[p[0],p[1]+.02,p[2]],side:F.r.filter((_,i)=>i!==1),sd:s,steer:0,roll:0,pitch:0,lift:0,open:0}});parked.at=me.s}
  for(const id in FLEET){for(const f of id==='wheels'?FLEET.wheels:[FLEET[id]]){f.hi.clear();f.lo.clear();f.a=[];f.b=[]}}R.patch.clear();
  const hide=cabin||opt.cam===3&&ACT.k<=0&&!me.wreck&&mode!=='menu'&&!(mode==='done'&&doneAt>1.7);for(const c of list)putCar(c,hide?2:0);for(const c of parked)putCar(c,0);putDoor(P);if(cabin)poseSeat(P);else SEAT?.clear();
  for(const id in FLEET){for(const f of id==='wheels'?FLEET.wheels:[FLEET[id]]){f.a.forEach(d=>f.lo.push(d));f.farN=f.lo.n;f.b.forEach(d=>f.lo.push(d));f.hi.send();f.lo.send()}}R.patch.send();
  spray(list,dt);lampNear();streaks(list);
  // glows, smoke and sparks
  sprites.length=0;const E=cam.e,glow=TM.lamp;
  const jp=!!MAP.city;if(glow>0){const near=[];for(const L of lamps){const x=L[0]-E[0],z=L[2]-E[2],q=hypot(x,z);if(q<1500&&x*cam.f[0]+z*cam.f[2]>0)near.push([q,L])}near.sort((a,b)=>a[0]-b[0]);for(const[q,L]of near.slice(0,240))sprites.push([L[0],L[1]+.1,L[2],.9+q*.007,2.4*glow,(jp?2.05:1.45)*glow,(jp?1.5:.62)*glow,.55])}
  const gal=tunF(me.s);
  for(const c of list){const C=c.q.car,on=TM.lamp>0||tunF(c.sd)>.4,br=c.mine?max(me.brake,me.hand*.6):c.q.brake,dx=c.p[0]-E[0],dz=c.p[2]-E[2];if(hypot(dx,dz)>420)continue;const at=(x,y,z)=>[0,1,2].map(i=>c.p[i]+c.Q[i]*x+c.F[i]*z+c.U[i]*y),h=C.bike?C.lampY:C.body?lerp(C.body[1][1],C.body[1][2],.65):.9,bz=C.bike?C.tailZ-.05:-C.len/2-.06,fz=C.bike?C.noseZ+.06:C.len/2+.06;
    if(C.strip&&(on||br))for(let i=-4;i<5;i++){const u=abs(i)/4.6;sprites.push([...at(i*.19,C.strip+.045*u*u*u,-C.len/2-.05+u*u*u*.09),.17+br*.12,1.5,.045,.03,(on?.16:0)+br*.34])}
    for(const k of C.bike&&!C.twin?[0]:[-1,1]){if((on||br)&&!C.strip)sprites.push([...at(k*(C.twin||C.wid*.34),h,bz),.22+br*.40,1.6,.10,.06,(on?.30:0)+br*.9]);if(on&&!c.mine&&TM.lamp>.5){const l=hypot(dx,dz),far=smooth(26,70,l);if(far>.02)sprites.push([...at(k*C.wid*.31,C.bike?.90:h*.88,fz),.16+l*.0022,2.2,2.05,1.8,.42*far])}}}
  bikeGlow(list);boomSprites();poseSignals();poseLife();poseCrowd();MAP.live?.();pointer();mpTags();
  for(const b of bits)sprites.push(b.k?[b.x,b.y,b.z,b.s,4,2.4,.9,min(1,b.t*5)]:[b.x,b.y,b.z,b.s,1,1,1,-b.o*min(1,b.t*1.6)]);
  for(const s of sprites){const q=hypot(s[0]-E[0],s[1]-E[1],s[2]-E[2]);if(q<9&&!s.near)s[7]*=smooth(2.5,9,q)}
  const v=mode==='race'||mode==='done'?me.v:0,rf=at(me.s+7),fq=fr(me.s+7),rn=V3.norm(V3.cross([fq.rx,fq.b,fq.rz],[fq.tx,fq.sl,fq.tz])),day=!TM.night;
  expo+=((day?1+gal*.75:1+gal*.1)-expo)*min(1,dt*2.2);
  const hp=V3.add(V3.add(P.p,P.F,me.car.len/2+(me.car.bike?.3:-.1)),P.U,.66),lit=me.car.bike&&!me.key?0:TM.lamp>0?lerp(4,8.5,TM.lamp/1.25):gal*3.2,deep=mod(me.s,T.len);
  render(cam,{dt,near:P.p,flash:me.wreck&&me.wreck.t<.35&&!still?.42*(1-me.wreck.t/.35):bolt>0&&!still?.20*bolt*bolt*(1-gal):0,t:T0,smear:v/60*(.30+.65*BLURS[opt.mb].k),blur:BLURS[opt.mb].k*(TM.rain||TM.snow?.22:1)*(still||cabin?0:opt.cam===3?.032*clamp((v-15)/45):.036*clamp((v-18)/45)),gal,exitNear:TUN[1]-deep<95||deep-TUN[0]<26,head:lit>.05?{p:hp,i:lit,d:V3.norm(V3.add(P.F,P.U,-.045))}:null,road:{n:rn,p:rf.o},cabin,back:P.F,mirror:cabin||opt.mirror&&(mode==='race'||mode==='count')?V3.add(V3.add(P.p,P.F,-me.car.len/2-.2),P.U,1.25):null,beams:list,petal:(z=>jp?min(1,z.petal):z.orchard*.4)(zone(me.s))*(TM.rain?.3:1),expo,rainV:[me.vx||0,0,me.vz||0]});
}

// ---------- dials ----------
let mapPic,mapK;
function makeMap(){
  const D2=min(devicePixelRatio||1,2);mapK=.34*D2;if(T.wrap){mapPic=null;return}const W=round(1900*mapK),c=document.createElement('canvas');c.width=c.height=W;const g=c.getContext('2d');g.translate(W/2,W/2);g.scale(mapK,mapK);
  g.lineJoin='round';for(let r=0;r<6;r++){g.beginPath();for(let i=0;i<=120;i++){const t=i/120*TAU,q=radius(t)+45+r*46+26*sin(t*7+r)+18*sin(t*13+r*2);g.lineTo(q*cos(t),-q*sin(t))}g.strokeStyle='rgba(255,255,255,.10)';g.lineWidth=3;g.stroke()}
  g.beginPath();for(let i=0;i<T.N;i+=4)g.lineTo(T.x[i],T.z[i]);g.closePath();g.fillStyle='rgba(20,140,150,.80)';g.fill();
  g.strokeStyle='rgba(8,14,16,.9)';g.lineWidth=26;g.stroke();g.strokeStyle='#ffc93c';g.lineWidth=14;g.stroke();
  const st=PLACES.slice(0,-1).map(p=>fr(p[0]*T.len));for(const f of st){g.beginPath();g.arc(f.x,f.z,11,0,TAU);g.fillStyle='#fff';g.fill();g.lineWidth=4;g.strokeStyle='#12181a';g.stroke()}mapPic=c;
}
function fit(c){const D2=min(devicePixelRatio||1,2),w=round(c.clientWidth*D2),h=round(c.clientHeight*D2);if(c.width!==w||c.height!==h){c.width=w;c.height=h}return[c.getContext('2d'),w,h,D2]}
function drawMap(){
  const c=$('map');if(!c.clientWidth)return;const[g,w,h,D2]=fit(c),k=mapK;g.clearRect(0,0,w,h);g.save();g.beginPath();g.arc(w/2,h/2,w/2-D2,0,TAU);g.fillStyle='rgba(16,22,24,.78)';g.fill();g.clip();
  g.translate(w/2,h*.62);g.rotate(-cam.yaw);if(mapPic)g.drawImage(mapPic,-mapPic.width/2-me.x*k,-mapPic.height/2-me.z*k);
  else{const X=s=>(T.ox+T.dx*s-me.x)*k,Z=s=>(T.oz+T.dz*s-me.z)*k,R1=w/k;for(const[c,l]of[['rgba(8,14,16,.9)',26],['#ffc93c',14]]){g.beginPath();g.moveTo(X(me.s-R1),Z(me.s-R1));g.lineTo(X(me.s+R1),Z(me.s+R1));g.strokeStyle=c;g.lineWidth=l*k;g.stroke()}for(const[p]of PLACES.slice(0,-1)){const s=nearS(p*T.len);if(abs(s-me.s)>R1)continue;g.beginPath();g.arc(X(s),Z(s),11*k,0,TAU);g.fillStyle='#fff';g.fill();g.lineWidth=4*k;g.strokeStyle='#12181a';g.stroke()}}
  for(const q of cars){const f=fr(q.tot);g.fillStyle='rgba(255,255,255,.75)';g.fillRect((f.x+f.rx*q.d-me.x)*k-1.6*D2,(f.z+f.rz*q.d-me.z)*k-1.6*D2,3.2*D2,3.2*D2)}
  for(const q of rivals){const f=fr(q.tot);g.beginPath();g.arc((f.x+f.rx*q.d-me.x)*k,(f.z+f.rz*q.d-me.z)*k,3.3*D2,0,TAU);g.fillStyle=q.css;g.fill();g.lineWidth=1.2*D2;g.strokeStyle='#fff';g.stroke()}
  const M=MARK();for(const q of SIG){const f=fr(q.s),x=(f.x-me.x)*k,y=(f.z-me.z)*k;if(hypot(x,y)>w*.5)continue;g.beginPath();g.arc(x,y,3.2*D2,0,TAU);g.fillStyle={r:'#ff3b2c',y:'#ffb21e',g:'#35d873'}[sigState(q)];g.fill();g.lineWidth=1.3*D2;g.strokeStyle='#10161a';g.stroke()}
  if(M){const G_=gapTo(M.goal,me.s),n=min(40,ceil(abs(G_)/12)),c=M.go?'#ffc93c':'#3ddc78';g.beginPath();g.moveTo(0,0);for(let i=1;i<=n;i++){const f=fr(me.s+G_*(abs(G_)<480?i/n:i*12/abs(G_)));g.lineTo((f.x-me.x)*k,(f.z-me.z)*k)}g.lineJoin='round';g.lineWidth=5*D2;g.strokeStyle=c;g.stroke();const f=fr(M.goal);let x=(f.x-me.x)*k,y=(f.z-me.z)*k;const r=hypot(x,y),R0=w*.38;if(r>R0){x*=R0/r;y*=R0/r}const pu=still?0:.5+.5*sin(T0*4);g.beginPath();g.arc(x,y,(7.5+2.5*pu)*D2,0,TAU);g.fillStyle=c+'66';g.fill();g.beginPath();g.arc(x,y,6.2*D2,0,TAU);g.fillStyle=c;g.fill();g.lineWidth=2.2*D2;g.strokeStyle='#241603';g.stroke()}
  g.restore();g.save();g.translate(w/2,h*.62);g.beginPath();g.moveTo(0,-9*D2);g.lineTo(6*D2,7*D2);g.lineTo(0,3.5*D2);g.lineTo(-6*D2,7*D2);g.closePath();g.fillStyle='#fff';g.fill();g.lineWidth=1.4*D2;g.strokeStyle='#12181a';g.stroke();g.restore();
  g.beginPath();g.arc(w/2,h/2,w/2-D2,0,TAU);g.lineWidth=1.4*D2;g.strokeStyle='rgba(255,255,255,.6)';g.stroke();
}
function drawDial(){
  const c=$('dial');if(!c.clientWidth)return;const[g,w,h]=fit(c),r=w*.46,u=w/132,a0=PI*.80,a1=PI*2.20,A=v=>lerp(a0,a1,v/8000);
  g.clearRect(0,0,w,h);g.save();g.translate(w/2,h/2);const bg=g.createRadialGradient(0,0,r*.2,0,0,r*1.05);bg.addColorStop(0,'rgba(10,14,16,.50)');bg.addColorStop(1,'rgba(10,14,16,.12)');g.fillStyle=bg;g.beginPath();g.arc(0,0,r,0,TAU);g.fill();
  g.lineWidth=1.8*u;g.strokeStyle='#fff';g.beginPath();g.arc(0,0,r,a0,A(6600));g.stroke();g.strokeStyle='#ff4a3d';g.lineWidth=2.6*u;g.beginPath();g.arc(0,0,r,A(6600),a1);g.stroke();
  for(let i=0;i<=40;i++){const a=A(i*200),b=i%5?r-3*u:r-6.5*u;g.lineWidth=(i%5?.8:1.5)*u;g.strokeStyle=i>33?'#ff7a6e':'rgba(255,255,255,.9)';g.beginPath();g.moveTo(cos(a)*r,sin(a)*r);g.lineTo(cos(a)*b,sin(a)*b);g.stroke()}
  g.textAlign='center';g.textBaseline='middle';g.font=`600 ${9.5*u}px Barlow,sans-serif`;for(let i=0;i<=8;i++){const a=A(i*1000);g.fillStyle=i>6?'#ff8a7e':'rgba(255,255,255,.92)';g.fillText(i,cos(a)*(r-14*u),sin(a)*(r-14*u))}
  const n=A(clamp(me.rpm,0,8000));g.lineWidth=2.6*u;g.lineCap='round';g.strokeStyle=me.rpm>7300?'#ff4a3d':'#ffc93c';g.beginPath();g.moveTo(cos(n)*(r+1*u),sin(n)*(r+1*u));g.lineTo(cos(n)*(r-12*u),sin(n)*(r-12*u));g.stroke();
  g.fillStyle='#fff';g.font=`500 ${43*u}px Barlow,sans-serif`;g.fillText(round(me.v*3.6),0,10*u);g.font=`500 ${11.5*u}px Barlow,sans-serif`;g.fillStyle='rgba(255,255,255,.85)';g.fillText('KM/H',0,36*u);
  const t=me.rev?'R':(me.man?'M':'D')+me.gear;g.font=`600 ${15*u}px Barlow,sans-serif`;g.fillStyle='rgba(10,14,16,.55)';g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.1*u;g.beginPath();g.roundRect(-15*u,-34*u,30*u,19*u,4*u);g.fill();g.stroke();g.fillStyle='#fff';g.fillText(t,0,-24*u);g.restore();
}
let hudN=0;
function hud(){
  $('hud').classList.toggle('cab',opt.cam===2&&!me.car.bike);
  if(++hudN%2===0)drawMap();else drawDial();if(hudN%5)return;
  if(mode==='race'&&!me.man!==!(opt.box==='khud'))me.man=opt.box==='khud';const p=ranked().indexOf(me)+1,q=mod(me.tot,T.len)/T.len;$('pos').textContent=p;$('lap').textContent=T.wrap?(clamp(LAPS*T.len-me.tot,0,LAPS*T.len)/1000).toFixed(1)+en(' km baqi',' km left'):'Lap '+clamp(floor(me.tot/T.len)+1,1,LAPS)+'/'+LAPS;$('clock').textContent=mmss(clock);
  let i=PLACES.length-1;while(i>0&&PLACES[i][0]>q)i--;const a=PLACES[i][0],b=i+1<PLACES.length?PLACES[i+1][0]:1,nx=PLACES[(i+1)%PLACES.length][1];const low=me.tot<0&&!free;$('kms').textContent=(km/1000).toFixed(1)+' km';$('here').textContent=low?PLACES[0][1]:PLACES[i][1];$('next').textContent=(low?PLACES[1][1]:nx).toLowerCase().replace(/(^| )\w/g,c=>c.toUpperCase());0&&nx.charAt(0)+nx.slice(1).toLowerCase().replace(/ \w/g,c=>c.toUpperCase());$('dist').textContent=((low?PLACES[1][0]:b-q)*T.len/1000).toFixed(1)+' km';$('prog').style.transform=`scaleX(${low?0:(q-a)/(b-a)})`;
  $('wheel').style.transform=`translateX(${me.st*46}px) rotate(${me.st*100}deg)`;
}

// ---------- sound ----------
let ac=null,snd=null;
function audioOn(){if(!opt.sound)return;try{if(!ac)makeSound();ac.resume()}catch{ac=null}}
function makeSound(){
  ac=new(window.AudioContext||window.webkitAudioContext)();const sr=ac.sampleRate,master=ac.createGain();master.gain.value=.8;const comp=ac.createDynamicsCompressor();master.connect(comp).connect(ac.destination);
  const engine=(cyl,f,rough)=>{const n=round(sr*.48),b=ac.createBuffer(1,n,sr),d=b.getChannelData(0),per=.32/cyl;for(let k=0;k<round(.48/per);k++){const i0=round((k+rr(-.02,.02)*rough)*per*sr),A=(k%cyl===0?1:.76+.2*hsh(k%cyl,7))*rr(.9,1.06),m=round(sr*.045);for(let j=0;j<m;j++){const t=j/sr,e=exp(-t*88);d[(i0+j+n)%n]+=A*e*(sin(TAU*f*t)+.62*sin(TAU*f*2.2*t+.4)+.34*sin(TAU*f*4.4*t+1)+.16*sin(TAU*f*9.3*t))+A*(rnd()-.5)*.5*rough*exp(-t*240)}}let pk=0;for(const v of d)pk=max(pk,abs(v));for(let i=0;i<n;i++)d[i]=Math.tanh(d[i]/pk*2.1);return b};
  const nb=ac.createBuffer(1,sr*2,sr),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=rnd()*2-1;
  const loop=(b,type,freq,Qv)=>{const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;s.loop=true;f.type=type;f.frequency.value=freq;f.Q.value=Qv;g.gain.value=0;s.connect(f).connect(g).connect(master);s.start();return{s,f,g}};
  const v8=engine(8,92,1),four=engine(4,120,.8);const ev=ac.createOscillator(),eg=ac.createGain();ev.type='triangle';eg.gain.value=0;ev.connect(eg).connect(master);ev.start();
  snd={master,nb,v8:loop(v8,'lowpass',1200,.8),four:loop(four,'lowpass',1200,.8),other:loop(four,'lowpass',900,.6),wind:loop(nb,'bandpass',700,.5),tyre:loop(nb,'bandpass',1050,7),rain:loop(nb,'highpass',2600,.4),ev,eg};
}
function sounds(){
  if(!ac||!snd)return;const t=ac.currentTime,on=opt.sound&&(mode==='race'||mode==='count'||mode==='done'),set=(p,v)=>p.setTargetAtTime(v,t,.05),ev=me.id==='bijli'||me.car?.ev,big=me.car?.v8||me.id==='markhor'||me.id==='shaheen'||me.id==='dala'||me.id==='sher',gal=tunF(me.s);
  const lvl=on&&!me.wreck&&!(me.car?.bike&&!me.on)?(.12+.20*me.gas)*(mode==='done'?.5:1)*(1+gal*.5):0;for(const[e,use]of[[snd.v8,big&&!ev],[snd.four,!big&&!ev]]){set(e.s.playbackRate,clamp(me.rpm/3000,.3,3)*(me.car?.tone||1));set(e.f.frequency,700+me.gas*2600+me.rpm*.28);set(e.g.gain,use?lvl:0)}
  set(snd.ev.frequency,120+me.v*15);set(snd.eg.gain,on&&ev&&!(me.car?.bike&&!me.on)?.03+.05*me.gas:0);
  let best=1e9,bq=null;for(const q of[...rivals,...cars]){const g=abs(gapTo(q.tot,me.tot));if(g<best){best=g;bq=q}}
  set(snd.other.s.playbackRate,bq?bq.m>2?.45+bq.v/60:clamp(.7+(bq.v%19)/19*1.1+bq.v/90,.4,3):1);set(snd.other.g.gain,on&&bq?.14/(1+best*best*.006):0);
  set(snd.wind.g.gain,on?min(.16,me.v*me.v*.000035)*(1-gal*.5):0);set(snd.wind.f.frequency,420+me.v*14);set(snd.rain.g.gain,on&&TM.rain?.05*(1-gal):0);
  set(snd.tyre.g.gain,on&&me.slip>.25&&me.v>6?min(.22,(me.slip-.2)*.34):0);set(snd.tyre.f.frequency,850+me.v*8);
}
function beep(f,d,type='triangle',v=.22,when=0){if(!ac||!opt.sound)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+when;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.setValueAtTime(v,t+d*.7);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(snd.master);o.start(t);o.stop(t+d+.02)}
function honk(){honkT=.5;audioOn();if(MP.run&&performance.now()>(MP.hornAt||0)){MP.hornAt=performance.now()+900;mpDo({t:'horn'})}if(!ac||ac.currentTime<horn)return;const notes=[[392,.13],[494,.13],[587,.13],[494,.13],[392,.13],[587,.30]];let t=0;for(const[f,d]of notes){beep(f,d,'sawtooth',.10,t);beep(f*1.26,d,'square',.045,t);t+=d}horn=ac.currentTime+t;for(const q of cars){const g=gapTo(q.tot,me.tot);if(g>0&&g<70&&q.dir>0)q.lane=(MAP.right?1:-1)*(HALF-q.car.wid/2-.2)}}
function chime(win){(win?[523,659,784,1046]:[523,659]).forEach((f,i)=>beep(f,.45,'triangle',.22,i*.13))}
function thump(k){if(!ac||!opt.sound)return;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;s.buffer=snd.nb;f.type='lowpass';f.frequency.setValueAtTime(1800,t);f.frequency.exponentialRampToValueAtTime(120,t+.25);g.gain.setValueAtTime(.55*k+.1,t);g.gain.exponentialRampToValueAtTime(.001,t+.32);s.connect(f).connect(g).connect(snd.master);s.start(t,rnd());s.stop(t+.35)}

function thunder(){if(!ac||!opt.sound)return;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime,v=rr(.25,.5);s.buffer=snd.nb;s.loop=true;s.playbackRate.value=.5;f.type='lowpass';f.frequency.setValueAtTime(420,t);f.frequency.exponentialRampToValueAtTime(60,t+3);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(v,t+.08);g.gain.linearRampToValueAtTime(v*.4,t+.5);g.gain.linearRampToValueAtTime(v*.7,t+.8);g.gain.exponentialRampToValueAtTime(.001,t+3.4);s.connect(f).connect(g).connect(snd.master);s.start(t);s.stop(t+3.5)}

// ---------- controls ----------
const keys=new Set(),touch={steer:0,gas:0,brake:0,hand:0};
const KEY={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r',ArrowUp:'g',w:'g',ArrowDown:'b',s:'b',' ':'h'},kn=e=>e.key.length===1?e.key.toLowerCase():e.key;
function readInput(){if(PH.open||MP.run&&(MP.menu||MP.chat)){input.steer=input.gas=input.brake=input.hand=0;return}const k=c=>keys.has(c)?1:0;input.steer=clamp(touch.steer+k('r')-k('l'),-1,1);input.gas=max(touch.gas,k('g'));input.brake=max(touch.brake,k('b'));input.hand=max(touch.hand,k('h'));engineGate()}
addEventListener('keydown',e=>{const k=kn(e);if(KEY[k]&&(mode==='race'||mode==='count')){keys.add(KEY[k]);e.preventDefault()}
  if(e.repeat)return;if(k==='t'){phone_(!PH.open);return}if(PH.open){if(k==='Escape')phone_(false);return}if(mode==='menu'){if(k==='ArrowLeft')swap(-1);if(k==='ArrowRight')swap(1);return}if(k==='c')nextCam();if(k==='i')keyTurn();if(k==='m')toggleSound();if(k==='h')honk();if(k==='r')toggleMirror();if(k==='p'||k==='Escape')pause();if(k==='e')gear(1);if(k==='q')gear(-1)});
addEventListener('keyup',e=>keys.delete(KEY[kn(e)]));
const letGo=()=>{keys.clear();for(const k in touch)touch[k]=0;document.querySelectorAll('.on').forEach(b=>b.classList.remove('on'))};
addEventListener('blur',letGo);addEventListener('contextmenu',e=>e.preventDefault());
for(const[id,k,val=1]of[['gas','gas'],['brk','brake'],['hb','hand'],['lf','steer',-1],['rt','steer',1]]){const b=$(id);let who=null;
  b.addEventListener('pointerdown',e=>{e.preventDefault();who=e.pointerId;try{b.setPointerCapture(who)}catch{}touch[k]=val;b.classList.add('on')});
  for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,e=>{if(e.pointerId===who){who=null;if(touch[k]===val)touch[k]=0;b.classList.remove('on')}})}
{ // turn your head: drag anywhere on the picture while sitting inside
  let who=null,x=0,y=0;cv.addEventListener('pointerdown',e=>{if(!inCar()||who!==null)return;who=e.pointerId;x=e.clientX;y=e.clientY;try{cv.setPointerCapture(who)}catch{}CABIN.look.held=true});
  cv.addEventListener('pointermove',e=>{if(e.pointerId!==who)return;const L=CABIN.look,k=2.6/max(cv.clientWidth,1);L.yaw=clamp(L.yaw+(e.clientX-x)*k,-2.3,1.5);L.pitch=clamp(L.pitch-(e.clientY-y)*k,-.62,.42);x=e.clientX;y=e.clientY});
  for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,e=>{if(e.pointerId===who){who=null;CABIN.look.held=false}})
}
{ // steering: press left or right on the pad, or slide a thumb anywhere on the left side
  const z=$('zone');let who=null,x0=0;const mv=e=>{if(e.pointerId===who)touch.steer=clamp((e.clientX-x0)/62,-1,1)};
  z.addEventListener('pointerdown',e=>{if(who!==null)return;e.preventDefault();who=e.pointerId;try{z.setPointerCapture(who)}catch{}const r=$('steer').getBoundingClientRect(),inPad=e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top-20;x0=inPad?r.left+r.width/2:e.clientX;mv(e);$('steer').classList.add('on')});
  z.addEventListener('pointermove',mv);for(const n of['pointerup','pointercancel','lostpointercapture'])z.addEventListener(n,e=>{if(e.pointerId===who){who=null;touch.steer=0;$('steer').classList.remove('on')}})
}
function manual(v){me.man=v;opt.box=v?'khud':'auto';save();$('hud').classList.toggle('man',v)}
function gear(d){if(!me.man){manual(true);say('Gear: khud badlo',1,1)}const g=clamp(me.gear+d,1,6);if(g!==me.gear&&!(d<0&&me.v*GEAR[g]*114.8*71/me.car.top>REDL+500)){me.gear=g;me.shift=.10}}
$('gu').onclick=()=>gear(1);$('gd').onclick=()=>gear(-1);$('dial').onclick=()=>{manual(!me.man);say(me.man?'Gear: khud badlo':'Gear: automatic',1.2,1)};
const CAMS=[0,2,3,1]; // close, inside, bonnet, far
function toggleMirror(){opt.mirror=!opt.mirror;save();$('mir').setAttribute('aria-pressed',opt.mirror)}
function toggleSound(){opt.sound=!opt.sound;save();if(opt.sound)audioOn();soundUI()}
const soundUI=()=>{$('snd').classList.toggle('off',!opt.sound);$('snd').setAttribute('aria-label',tx(opt.sound?'Awaaz band karo':'Awaaz chalao'));$('mir').setAttribute('aria-pressed',opt.mirror)};
function pause(){if(MP.run){MP.menu=!MP.menu;letGo();if(MP.menu)mpMenu();show();return}mpMenu();if(mode==='race'||mode==='count'){back=mode;mode='pause';hush();letGo();show()}else if(mode==='pause'){mode=back;show()}}
const inFull=()=>document.fullscreenElement||document.webkitFullscreenElement;
async function goFull(){const el=document.documentElement,f=el.requestFullscreen||el.webkitRequestFullscreen;if(!f)throw 0;await f.call(el,{navigationUI:'hide'});try{await screen.orientation?.lock?.('landscape')}catch{}}
async function fullscreen(){try{if(inFull())await(document.exitFullscreen||document.webkitExitFullscreen).call(document);else{await goFull();if(!inFull())throw 0}}catch{toast('Yeh app full screen nahi kholne deti. Phone ke browser (Chrome) mein khol kar try karo.')}}
const tryFull=()=>{if(phone&&!inFull())goFull().catch(()=>{})}; // when play starts; fine if the app says no
let toastT=0;function toast(t){$('toast').textContent=tx(t);$('toast').hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>$('toast').hidden=true,4200)}
const fullUI=()=>{const on=!!inFull();document.querySelectorAll('.fs').forEach(b=>b.classList.toggle('in',on));$('fsT').textContent=tx(on?'Chhoti screen':'Full screen')};
for(const n of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(n,fullUI);
$('cam').onclick=nextCam;$('ign').onclick=keyTurn;$('svb').onclick=()=>saveGame();for(const i of[0,1])$('bub'+i).onpointerdown=e=>{e.preventDefault();e.stopPropagation();answer(i)};$('resume').onclick=resumeGame;$('mir').onclick=toggleMirror;$('snd').onclick=toggleSound;$('pse').onclick=pause;$('fs').onclick=$('fs2').onclick=fullscreen;$('mpo').onclick=()=>mpOpen();$('mpx').onclick=mpClose;$('mpc').onclick=()=>mpChat();$('mproom').onclick=mpLobby;$('free').onclick=startFree;for(const i of['setb','stset','mps'])$(i).onclick=()=>{$('sets').classList.toggle('pal',!!MP.on);$('sets').hidden=!$('sets').hidden;carRow()};$('setx').onclick=()=>{$('sets').hidden=true};$('hrn').onpointerdown=e=>{e.preventDefault();honk()};
peek=false;$('go').onclick=startRace;$('again').onclick=()=>MP.run?mpAgain():startRace();$('redo').onclick=()=>free?startFree():startRace();$('cont').onclick=pause;for(const i of['home','home2'])$(i).onclick=()=>{if(MP.run){i==='home'?mpLeave():mpLobby();return}mode='menu';reset();show()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if((mode==='race'||mode==='count')&&!MP.run)pause();letGo();ac?.suspend?.()}else if(opt.sound)ac?.resume?.()});

function show(){roomBtn();
  const play=mode==='race'||mode==='count'||mode==='done'&&doneAt<=1.7;
  $('hud').hidden=!play||MP.menu;$('mp').hidden=!MP.ui;$('menu').hidden=mode!=='menu'||peek||MP.ui;$('peek').hidden=!(mode==='menu'&&peek);$('sets').hidden=true;$('stop').hidden=mode!=='pause'&&!MP.menu;$('end').hidden=!(mode==='done'&&doneAt>1.7);if(MP.run){if(!$('end').hidden)mpTable()}else if(mode!=='done')mpEndUI();if(!play){$('ping').hidden=$('bub').hidden=$('wreck').hidden=true}if(!inCar())$('crack').hidden=true;
}
// the vehicle row in Settings: change your car or bike without leaving the drive
const carRow=()=>vehicleRow($('setcar'));
function vehicleRow(w){const can=mode==='menu'?!MP.on:MP.run?!mpRiding()&&mode!=='count':free&&(mode==='race'||mode==='pause')&&!me.wreck;w.hidden=!can;if(!can)return;
  const now=()=>{vehicleRow(w);if(MP.run)mpMine({c:opt.car,p:opt.paint});if(mode==='pause'){R.fresh=2;draw(1/60);R.fresh=2;draw(1/60)}},take=id=>{if(mode==='menu'){opt.car=id;remember();save();reset();menuUI()}else if(mode==='done'){opt.car=id;remember();save()}else{pickCar(id);if(MP.run&&!free){me.vx=me.vz=me.v=me.vf=0;me.gear=1;MP.sw=1}me.lean=me.ln=me.lv=0;keySet(1);if(!me.car.bike&&opt.cam>3)opt.cam=0;cam.ready=false}now()},pick=d=>{const G=shelf().filter(owned);take(G[mod(G.indexOf(opt.car)+d,G.length)])};
  const o=el('div','own'),k=el('div','seg'),nm=el('div','nm'),mid=el('div'),dot=btn('','dot',()=>{opt.paint=(opt.paint+1)%PAINTS.length;save();if(mode==='menu')reset();menuUI();now()}),bk=!!D[opt.car].bike,ar=(t,d,l)=>{const b=btn(t,'',()=>pick(d));b.setAttribute('aria-label',tx(l));return b};
  for(const[v,t]of[[false,en('Gaari','Car')],[true,'Bike']]){const b=btn(t,'',()=>v!==bk&&take(spare(v)));b.setAttribute('aria-pressed',v===bk);k.append(b)}mid.append(el('h2','',D[opt.car].name));nm.append(ar('◄',-1,'Pichli gaari'),mid,ar('►',1,'Agli gaari'));dot.style.background=PAINTS[opt.paint][2];dot.setAttribute('aria-label',tx('Gaari ka rang'));o.append(k,nm,dot);w.replaceChildren(el('span','',en('Tumhari gaari ya bike','Your car or bike')),o)}
function swap(d){const G=shelf();opt.car=G[mod(G.indexOf(opt.car)+d,G.length)];remember();if(owned(opt.car))save();reset();menuUI()}
$('prev').onclick=$('pprev').onclick=()=>swap(-1);$('nxt').onclick=$('pnxt').onclick=()=>swap(1);
function look(v){peek=v;CABIN.look.yaw=CABIN.look.pitch=0;show()}
$('in').onclick=()=>look(true);$('pk2').onclick=()=>look(false);for(const b of document.querySelectorAll('#kinds button'))b.onclick=()=>kindTo(b.dataset.k==='bike');
function choice(id,set,key,then){$(id).replaceChildren(...Object.entries(set).map(([k,v])=>{const b=document.createElement('button');if($(id).classList.contains('ic')){b.innerHTML=ICON[k];const s=document.createElement('span');s.textContent=tx(v.name);b.append(s);b.setAttribute('aria-label',tx(v.name));b.title=tx(v.name)}else b.textContent=tx(v.name);b.setAttribute('aria-pressed',k===opt[key]);b.onclick=()=>{if(opt[key]===k)return;opt[key]=k;save();menuUI();then&&then()};return b}))}
function menuUI(){roomBtn();mpSame();
  const C=D[opt.car];$('cname').textContent=C.name;fitKind.k='';$('ckind').textContent=tx(C.kind)+' · '+(shelf().indexOf(opt.car)+1)+"/"+shelf().length+(D[opt.car].kg?' · '+D[opt.car].kg+' kg':'');fitKind();saveUI();kindUI();$('pname').textContent=C.name;$('pkind').textContent=$('ckind').textContent;
  for(const[i,v]of[['s1',(C.top-50)/30],['s2',(C.acc-8.4)/4],['s3',(C.grip-12.6)/4]])$(i).style.transform=`scaleX(${clamp(v,.08,1)})`;
  $('paints').replaceChildren(...PAINTS.map((p,i)=>{const b=document.createElement('button');b.style.setProperty('--c',p[2]);b.setAttribute('aria-label',tx(p[0]));b.setAttribute('aria-pressed',i===opt.paint);b.onclick=()=>{opt.paint=i;save();reset();menuUI()};return b}));
  const T2=()=>{sky();if(mode==='menu')reset()};choice('times',TIMES,'time',T2);choice('times2',TIMES,'time',T2);const W2=()=>{T2();if(opt.wx==='badalta')toast('Mausam har tunnel ke baad badlega')};choice('wx',WEATHER,'wx',W2);choice('wx2',WEATHER,'wx',W2);for(const b of document.querySelectorAll('#maps button')){const on=b.dataset.m===opt.map;b.setAttribute('aria-pressed',on);if(on&&b.parentElement.dataset.at!==opt.map){b.parentElement.dataset.at=opt.map;const p=b.parentElement;p.scrollLeft=b.offsetLeft-(p.clientWidth-b.clientWidth)/2}}
 choice('levels',LEVELS,'level',()=>{if(mode==='menu')reset();else toast(en('Agli race se lagega.','This starts with your next race.'))});choice('traffic',TRAFFIC,'traffic',()=>{if(mode==='menu')reset();else fillRoad(me.tot)});choice('smooths',SMOOTHS,'smooth',()=>{quality(true);if(opt.smooth!=='band')toast(opt.smooth==='on'?en('Smooth mode on. Game ab halki chalegi.','Smooth mode is on. The game runs lighter now.'):en('Extra smooth on. Sab se halki game.','Extra smooth is on. The lightest the game can be.'))});choice('looks',LOOKS,'look',()=>quality(true));$('looks').parentElement.classList.toggle('dim',opt.smooth!=='band');choice('langs',LANGS,'lang',()=>{applyLang(opt.lang);menuUI();soundUI();fullUI();carRow();if(MP.ui)mpUI();if(mode==='pause'||MP.menu)mpMenu()});choice('steers',STEERS,'steer');choice('boxes',BOXES,'box');choice('dmgs',DMGS,'dmg',()=>{if(mode==='menu'||opt.dmg==='band')fixCar()});choice('blurs',BLURS,'mb');choice('voxs',VOXS,'vox',()=>{if(opt.vox==='band')hush()});choice('grades',GRADES,'grade',()=>colourTable(TM.look));const lk=!owned(opt.car);$('go').textContent=lk?en('Kholo  ','Unlock  ')+rs(C.price):tx('Race lagao');$('go').classList.toggle('buy',lk);$('lock').hidden=!lk;$('lock').textContent=lk?en('Band hai. Race jeet kar paise kamao.','Locked. Win races to earn the money.'):'';moneyUI();$('hud').classList.toggle('arrows',opt.steer==='teer');$('hud').classList.toggle('man',opt.box==='khud');
}

// ---------- main loop; picture quality follows what the phone can manage ----------
let was=0,slow=0,frames=0,fpsT=0,fps=60,calm=0,cap=9,tier=1;
const TIERS=[{cont:0,shadow:768,near:30,far:420,msaa:0,vol:1,refl:.34,bloom:4,lite:0},{cont:1,shadow:1024,near:48,far:640,msaa:0,vol:1,refl:.42,bloom:5,lite:0},{cont:1,shadow:2048,near:80,far:900,msaa:4,vol:2,refl:.6,bloom:6,lite:0}],
// smooth mode, for phones that struggle: a small picture, few mirrors, short distances; the size still follows the speed
SMQ={cont:0,shadow:512,near:20,far:260,msaa:0,vol:0,refl:.26,bloom:3,lite:1},
// one step further, for the weakest phones: no far shadows, no mirror in the road, fewer plants and far things
SMX={...SMQ,shadow:448,near:11,far:130,refl:.18,bloom:2,lite:2};
function quality(reset_){
  Q.hold=0;if(opt.smooth!=='band'){const x=opt.smooth==='extra';tier=0;R.scale=min(devicePixelRatio||1,(x?540:680)/max(cv.clientWidth,cv.clientHeight));Object.assign(Q,x?SMX:SMQ);cap=9e9;slow=-2;calm=0;return}
  if(opt.look==='tez'){tier=0;R.scale=min(devicePixelRatio||1,780/max(cv.clientWidth,cv.clientHeight))}
  else if(opt.look==='aala'){tier=2;R.scale=min(devicePixelRatio||1,1800/max(cv.clientWidth,cv.clientHeight))}
  else if(reset_){tier=phone?1:2;R.scale=min(devicePixelRatio||1,(phone?1280:1600)/max(cv.clientWidth,cv.clientHeight))}
  Object.assign(Q,TIERS[tier]);cap=9e9;slow=-4;calm=0;
}
function tune(ms){
  frames++;fpsT+=ms;if(fpsT<700)return;fps=frames*1000/fpsT;frames=0;fpsT=0;$('fps').textContent=round(fps)+' FPS';
  if(document.hidden||mode==='pause'||PH.open||opt.look!=='auto'&&!Q.lite)return;const px=R.scale*max(cv.clientWidth,cv.clientHeight);
  if(Q.lite){const x=Q.lite>1,lo=x?440:540;if(fps<(Q.hold?27:42)){calm=0;if(++slow>1){if(px>(Q.hold||fps<30?x?390:470:lo)){slow=0;cap=px*.98;R.scale*=.88}else if(!Q.hold&&fps<50){Q.hold=1;slow=0}}}else if(!Q.hold&&fps<50&&px<=lo*1.03){if(++slow>3){Q.hold=1;slow=0}}else{slow=min(slow,0);if(fps>56&&++calm>40)cap*=1.12;if(calm>8&&px*1.08<min(cap,x?680:860)&&R.scale<(devicePixelRatio||1)){calm=0;R.scale*=1.08}}return}
  if(fps<(px>1020||tier===2?37:27)){calm=0;if(++slow>1){slow=0;cap=px*.98;if(tier===2){tier=1;Object.assign(Q,TIERS[1])}else if(px>1020)R.scale*=.92;else if(tier===1){tier=0;Object.assign(Q,TIERS[0])}else if(px>700)R.scale*=.90;else{Object.assign(Q,SMQ);cap=9e9;slow=-2;toast(en('Phone par bhaari thi, smooth mode lag gaya.','Smooth mode turned on for this phone.'))}}}
  else{slow=min(slow,0);if(fps>54&&++calm>6&&px*1.08<min(cap,phone?1600:1800)&&R.scale<(devicePixelRatio||1)){calm=0;R.scale*=1.08}}
}
function frame(now){
  requestAnimationFrame(frame);if(Q.hold&&mode!=='load'&&now-was<30)return;const ms=clamp(now-was,0,250);was=now;if(mode==='load')return;
  const dt=min(.1,ms/1000);readInput();if(mode!=='pause'&&(!PH.open||MP.run)){weather(dt);const n=max(1,ceil(dt/.0125)),k=slowT();for(let i=0;i<n;i++)step(dt*k/n);draw(dt);if(!$('hud').hidden&&(!Q.lite||(Q.lite>1?R.tick%3===0:R.tick&1)))hud()}
  sounds();tune(ms);
}
const progress=(p,t)=>{$('bar').style.transform=`scaleX(${p})`;if(t)$('note').textContent=tx(t)+(LANG==='en'?'…':' ban rahe hain');return new Promise(r=>setTimeout(r,16))};
async function load(id){ // build a place, then open the menu there
  mode='load';$('ltitle').textContent=booted?MAPS[id].name:'Highway';$('loading').dataset.m=id==='pk'?'pk':id==='jp'||id==='us'?'jp':'pk';$('loading').hidden=false;$('menu').hidden=true;await new Promise(r=>setTimeout(r,40));
  await buildWorld(id,progress);if(MAP.sight&&opt.look==='auto'&&!Q.lite)R.scale=min(R.scale,1000/max(cv.clientWidth,cv.clientHeight));if(T.wrap)me.s=T.from;await progress(.97,'Aasman aur roshni');sky();parked=null;free=false;makeMap();mode='menu';slow=-4;reset();menuUI();show();{const S=$('maps'),b=S.querySelector(`[data-m=${id}]`);if(b)S.scrollLeft=b.offsetLeft-(S.clientWidth-b.offsetWidth)/2}$('bar').style.transform='scaleX(1)';$('loading').hidden=true;was=performance.now();
}
let booted=false;
async function travel(id){if(MP.on&&!MP.run){mpTravel(id);return}if(id===opt.map||mode!=='menu')return;save();opt.map=id;opt.time=opt.times[id];opt.wx=opt.wxs[id];save();try{await load(id)}catch(e){fail(e)}}
const fail=e=>{$('loading').hidden=false;$('note').textContent=tx('Game load nahi hui: ')+String(e.message||e).slice(0,200);console.error(e)};
for(const b of document.querySelectorAll('#maps button'))b.onclick=()=>travel(b.dataset.m);
// an old copy kept by the browser would hide the newest changes: look once at the start, and again when you come back
const VER=+(document.querySelector('meta[name=v]')?.content||0);
// a long line under the name must not run beneath the arrows
function fitKind(){const p=$('ckind'),k=p.textContent+innerWidth;if(fitKind.k===k||!p.offsetParent)return;fitKind.k=k;p.style.fontSize='';const r=document.createRange();r.selectNodeContents(p);const w=r.getBoundingClientRect().width,m=$('nxt').getBoundingClientRect().left-$('prev').getBoundingClientRect().right-6;if(w>m&&m>40)p.style.fontSize=Math.max(9.5,parseFloat(getComputedStyle(p).fontSize)*m/w)+'px'}
async function newer(){if(!VER)return false;try{const c=new AbortController(),t=setTimeout(()=>c.abort(),2500),r=await fetch('version.txt?'+Date.now(),{cache:'no-store',signal:c.signal});clearTimeout(t);const v=r.ok?+(await r.text()).trim():0;if(!(v>VER)||sessionStorage.getItem('hwv')===String(v))return false;sessionStorage.setItem('hwv',v);location.replace(location.pathname+'?u='+v+location.hash);return true}catch{return false}}
const idleNow=()=>booted&&mode==='menu'&&!MP.on&&!MP.ui&&!PH.open;addEventListener('visibilitychange',()=>{if(!document.hidden&&idleNow())newer()});setInterval(()=>{if(!document.hidden&&idleNow())newer()},240000);
async function boot(){
  if(await newer())return;
  if(!gl){$('note').textContent=tx('Is phone ya browser par WebGL2 nahi chalta, is liye game nahi khul sakti.');return}
  try{
    try{await Promise.race([Promise.all([document.fonts.load('40px Lalezar'),document.fonts.load('40px Lalezar','ĞİŞİدبي'),document.fonts.load('700 40px "Barlow Condensed"'),document.fonts.load('700 40px "Barlow Condensed"','éĞİŞ'),document.fonts.load('600 20px Barlow'),document.fonts.load('40px "Dela Gothic One"','ラーメン')]),new Promise(r=>setTimeout(r,2500))])}catch{}
    quality(true);mpWake();await load(opt.map);booted=true;soundUI();fullUI();mpWoke();mpHash();
  }catch(e){fail(e)}
}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();mpNoteDown();location.reload()});
lifeButtons();requestAnimationFrame(frame);boot();
