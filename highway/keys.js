'use strict';
// The key and the START button, the weight of each bike, extra cameras, and saving the game.

// ================= starting the engine =================
const igView=()=>!!me.car?.bike&&free&&mode==='race'&&!me.wreck&&!!me.key&&me.kt<1.95; // while it starts you look down at the key and the clocks
const camIn=()=>!(mpRiding()&&me.car?.bike)&&(opt.cam===2||!!me.car?.bike&&(opt.cam===5||igView()));
function keySet(on,t=9){me.key=on?1:0;me.on=on&&t>1.7?1:0;me.kt=t;me.kr=on?1:0;me.crk=0;me.idle=0;me.gl=0;if(!on)me.rpm=0}
function keyTurn(){const C=me.car;if(!C?.bike||mode!=='race'||me.wreck)return;audioOn();if(me.key){if(me.v>1.5){toast(en('Pehle bike roko, phir engine band karo.','Stop the bike first, then switch it off.'));return}me.key=me.on=0;me.kt=0;beep(1500,.03,'square',.07);beep(900,.04,'square',.06,.05);ignUI(0);return}
  me.key=1;me.on=0;me.kt=0;me.crk=0;me.rpm=0;evT=0;beep(2300,.02,'square',.09);beep(1500,.03,'square',.07,.06);if(!C.ev)hum(230,.85,.022);try{navigator.vibrate?.(25)}catch{}ignUI(0)}
function hum(f,d,v){if(!ac||!opt.sound)return;const o=ac.createOscillator(),q=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;o.type='sawtooth';o.frequency.setValueAtTime(f*.8,t);o.frequency.linearRampToValueAtTime(f,t+.15);q.type='lowpass';q.frequency.value=900;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.06);g.gain.setValueAtTime(v,t+d*.8);g.gain.linearRampToValueAtTime(0,t+d);o.connect(q).connect(g).connect(snd.master);o.start(t);o.stop(t+d+.02)}
function crank(n){if(!ac||!opt.sound)return;const low=me.car.v8?48:me.car.kg<120?86:66;for(let i=0;i<n;i++){beep(low+(i&1?9:0),.080,'sawtooth',.17,i*.092);beep(low*3.1,.045,'square',.035,i*.092)}}
function ignition(dt){const C=me.car;if(!C?.bike)return;me.kt=(me.kt||0)+dt;me.kr+=((me.key?1:0)-me.kr)*min(1,dt*13);me.gl=(me.gl||0)+((me.on?0:me.key?1:.55)-(me.gl||0))*min(1,dt*(me.on?3.2:5));if(!me.key||me.on)return;
  if(C.ev){if(me.kt>1.05){me.on=1;beep(660,.12,'triangle',.18);beep(990,.22,'triangle',.18,.11)}return}
  if(!me.crk&&me.kt>1.10){me.crk=1;crank(6)}if(me.crk)me.rpm=260+120*sin(me.kt*46);if(me.kt>1.70){me.on=1;me.rpm=C.v8?2500:3300;shake=max(shake,.10+.10*min(1,C.kg/300));thump(.10);try{navigator.vibrate?.([50,30,35])}catch{}}}
let ignS='';function ignUI(dt){const b=$('ign'),B=!!me.car?.bike&&free&&mode==='race'&&!me.wreck&&!mpRiding();me.idle=B&&me.on&&me.v<.5&&me.gas<.05?(me.idle||0)+dt:0;const s=!B?'':!me.key?'off':me.idle>3?'idle':'';if(s===ignS)return;ignS=s;b.hidden=!s;b.className=s;b.lastElementChild.textContent=s==='idle'?en('Engine band karo','Engine off'):'START'}
let hintT=0;function engineGate(){ // without the engine the throttle does nothing
  if(me.car?.bike&&mode==='race'&&!me.on&&!me.wreck){if(input.gas>.4&&!me.key&&performance.now()-hintT>5000){hintT=performance.now();toast(en('Pehle START dabao, chaabi ghoomegi aur bike chalu hogi.','Press START first. The key turns and the bike comes on.'))}input.gas=0}}

// ================= weight =================
// A bike does not turn, it falls into a turn. The heavier it is, the longer it takes to lean over and to come up again,
// the more it dives on the brakes, the further it rolls on, and the slower it answers the throttle.
const heftI=C=>(C.kg||170)/170,heftW=C=>8.2/pow(heftI(C),.60);
function heft(dt,wt,vf,sp){const C=me.car,I=heftI(C),w0=heftW(C)*(1-.18*smooth(25,75,sp)),z=.88-.06*min(1.7,I),A=Math.atan(wt*vf/9.8);me.lv=(me.lv||0)+(w0*w0*(A-(me.ln||0))-2*z*w0*(me.lv||0))*dt;me.ln=clamp((me.ln||0)+me.lv*dt,-1.15,1.15);
  const k=smooth(3,9,sp),slow=me.w+(wt-me.w)*min(1,dt*7/sqrt(I)),lean=9.8*tan(me.ln)/max(abs(vf),3)*sign(vf||1);me.w=lerp(slow,lean,k);me.lean=.95*Math.tanh(me.ln*k/.95)}

// ================= cameras =================
const BCAMS=[0,2,5,4,3,1];
const CNAME=['Camera: qareeb','Camera: door','Camera: gaari ke andar','Camera: bonnet','Camera: pahiye ke paas','Camera: meter ke paas'],BNAME={2:'Camera: bike par baith kar',3:'Camera: aage se'};
// behind each bike: distance, height, where it looks, how wide, how much it falls back with speed. Then the angle and height in the menu
const OUT={safar:[3.55,1.78,.72,.77,.008,-.10,1],jugnu:[3.30,1.52,.66,.80,.008,.11,.86],tez150:[3.45,1.55,.60,.80,.012,-.38,.9],mitti:[3.95,2.00,.82,.75,.010,.06,1.12],ustad:[3.75,1.72,.70,.76,.009,-.24,.95],kabootar:[3.50,1.48,.60,.79,.012,.14,.88],musafir:[4.15,2.05,.86,.75,.010,-.16,1.15],badal:[3.70,1.80,.72,.77,.011,.09,1],zalim:[3.40,1.42,.56,.82,.015,-.42,.80],sardar:[4.25,1.60,.60,.74,.008,.04,.84],malang:[4.65,1.40,.56,.73,.008,-.32,.76],shikra:[3.25,1.46,.56,.83,.016,.16,.84],karant:[3.60,1.55,.58,.80,.017,-.20,.92],raftaar:[3.15,1.44,.54,.85,.018,.08,.74],shehzada:[3.40,1.46,.52,.86,.021,-.36,.70]};
function nextCam(){const L=me.car.bike?mpRiding()?[0,4,3,1]:BCAMS:CAMS;opt.cam=L[(L.indexOf(opt.cam)+1)%L.length];save();cam.ready=false;$('crack').hidden=!(opt.cam===2&&DMG.v>.45&&!me.wreck&&!me.car.bike);if(mode==='race')say(me.car.bike&&BNAME[opt.cam]||CNAME[opt.cam],1.1,1)}
// beside the back wheel, low down, looking along the bike
function wheelCam(P){const b=BK[me.id],Q=P.fQ||P.Q,F=P.fF||P.F,p=P.fp||P.p,sd=MAP.right?-1:1,e=[0,1,2].map(i=>p[i]+Q[i]*sd*.86+F[i]*(b.zr-1.18)+(i===1?.52:0)),l=[0,1,2].map(i=>p[i]-Q[i]*sd*.55+F[i]*6+(i===1?.62:0));return{e,l}}

// ================= saving =================
const stamp=()=>({map:opt.map,car:me.id,paint:opt.paint,time:opt.time,wx:opt.wx,level:opt.level,free,s:me.s,d:me.d,tot:me.tot,head:heading,km,clock,lap:lastLap,at:Date.now(),dmg:[DMG.v,DMG.n,...DENT].map(v=>+v.toFixed(3)),trip:trip&&trip.state!=='out'?{...trip,state:trip.state==='in'?'go':trip.state,walk:0}:null,riv:rivals.map(q=>[+q.tot.toFixed(1),+q.d.toFixed(2),+q.v.toFixed(1),q.end||0])});
const canSave=()=>!MP.run&&(mode==='race'||mode==='pause'&&back==='race')&&!me.wreck&&!me.end;
function saveGame(quiet){if(!canSave()){if(!quiet)toast(en('Abhi save nahi ho sakta. Chalte hue save karo.','You cannot save right now. Save while you are driving.'));return false}opt.sv=stamp();save();if(!quiet){let ok=true;try{ok=!!JSON.parse(localStorage.getItem('hunza-highway')).sv}catch{ok=false}toast(ok?en('Game save ho gaya. Menu mein "Aage chalao" se wahi se chalega.','Game saved. "Continue" in the menu starts again right here.'):en('Is phone ne save nahi hone diya.','This phone did not let the game save.'));chime(false)}saveUI();return true}
function saveUI(){const S=opt.sv,b=$('resume'),ok=!!S&&!!MAPS[S.map]&&!!D[S.car];b.hidden=!ok;if(ok)b.lastElementChild.textContent=D[S.car].name+' · '+tx(MAPS[S.map].name)+' · '+(S.free||MAPS[S.map].straight?(S.km/1000).toFixed(1)+' km':'Lap '+(S.lap+1)+'/'+LAPS)}
async function resumeGame(){if(MP.on){mpOpen();return}const S=opt.sv;if(!S||!MAPS[S.map]||!D[S.car])return;if(!owned(S.car))S.car=spare(!!D[S.car].bike);opt.car=S.car;if(PAINTS[S.paint])opt.paint=S.paint;if(LEVELS[S.level])opt.level=S.level;if(TIMES[S.time])opt.times[S.map]=S.time;if(WEATHER[S.wx])opt.wxs[S.map]=S.wx;
  if(S.map!==opt.map)await travel(S.map);else{opt.time=opt.times[S.map];opt.wx=opt.wxs[S.map];sky()}
  if(S.free)startFree();else startRace();const f=fr(S.s);Object.assign(me,{tot:S.tot,s:sOf(S.s),d:S.d,x:f.x+f.rx*S.d,z:f.z+f.rz*S.d,psi:f.psi+(S.head<0?PI:0)});heading=S.head||1;km=S.km||0;clock=S.clock||0;lastLap=S.lap||0;
  (S.riv||[]).forEach((r,i)=>{const q=rivals[i];if(q){q.tot=r[0];q.d=r[1];q.v=S.free?r[2]:0;q.end=r[3]}});for(const q of cars)q.tot+=S.tot;if(S.dmg&&opt.dmg==='on'){DMG.v=S.dmg[0];DMG.n=S.dmg[1];DENT.set(S.dmg.slice(2));dmgUI()}if(S.trip&&S.free){trip={...S.trip};tripUI()}cam.ready=false;R.fresh=2;say(en('Wahi se shuru!','Right where you were!'),1.6,1);menuUI()}
addEventListener('visibilitychange',()=>{if(document.hidden&&booted&&canSave())saveGame(true)});
