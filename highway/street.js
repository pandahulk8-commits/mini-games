'use strict';
// Traffic lights. Every country gets a few, always with a crossing and stop lines. Ordinary traffic obeys them,
// people cross on red, and your passenger notices when you do not stop. In a race the road is closed, so they stay green.
const SIG=[],CROSS=[],SGT={g:13,y:3,r:11},SGC=27;
const kerbR=()=>MAP.right?1:-1;
function pickSignals(){SIG.length=0;CROSS.length=0;if(MAP.nosig){FR.set([...Array(7).fill(-999),kerbR()],152);return}const L=T.len,z0=MAP.zebra>0?[MAP.zebra,MAP.zebra+118]:[],ok=(s,flat)=>{s=mod(s,L);if(inside(s,TUN,75)||inside(s,BR,45)||s<34||s>L-60)return false;for(let a=-36;a<=36;a+=12)if(abs(fr(s+a).k)>.0050)return false;return !flat||zone(s).flat>.5||!!MAP.city};
  for(const s of z0)SIG.push({s});for(const flat of[true,false])for(let s=z0.length?600:150;s<L-60&&SIG.length<6;s+=8)if(ok(s,flat)&&SIG.every(q=>abs(gapTo(q.s,s))>(flat?470:620)))SIG.push({s});
  SIG.sort((a,b)=>a.s-b.s);SIG.forEach((q,i)=>q.off=i*9.7);const v=[...SIG.map(q=>q.s),...Array(7).fill(-999)].slice(0,7);FR.set([...v,kerbR()],152)}
const sigT=q=>mod(T0+q.off,SGC),roadShut=()=>mode==='count'||mode==='done'||mode==='race'&&!free;
const sigState=q=>{if(roadShut())return'g';const t=sigT(q);return t<SGT.g?'g':t<SGT.g+SGT.y?'y':'r'};
// how fast something may still go if it wants to stop at the line
function sigStop(tot,dir,v,len){let m=99;for(const q of SIG){const g=gapTo(q.s-dir*4.7,tot)*dir-len/2;if(g<-1.6||g>80)continue;const st=sigState(q);if(st==='r'||st==='y'&&g>v*v/7)m=min(m,sqrt(max(0,4.8*(g-1.1))))}
  for(const w of CROSS){const g=gapTo(w.s,tot)*dir-len/2;if(g>-1&&g<16&&abs(w.d)<6.5)m=min(m,sqrt(max(0,6*(g-2.2))))}return m<.4?0:m}
const sigAhead=(s,dir)=>{let b=null;for(const q of SIG){const g=gapTo(q.s-dir*4.7,s)*dir;if(g>-6&&g<120&&(!b||g<b.g))b={q,g}}return b};
// posts with an arm over the road. The lamps look back at the cars that are coming
function sigProps(make,put){
  const R=kerbR(),X=4.35,O=CO,heads=[[R*X,5.35,.02],[R*.36,3.02,.02]];
  const c=make('sig',520,G=>{G.mat(0,[52,56,60],.42,.6);tube(G,[[0,0,0],[0,2.6,0],[0,5.1,0],[R*.35,5.95,0],[R*1.5,6.22,0],[R*(X+.35),6.26,0]],[.105,.092,.082,.074,.066,.050],10);G.lathe(O,0,0,[[.19,0],[.19,.10],[.13,.16],[.105,.30]],10);G.mat(0,[226,178,34],.6);G.lathe(O,0,0,[[.108,.9],[.108,1.05]],10);G.lathe(O,0,0,[[.106,1.3],[.106,1.45]],10);
    for(const[x,y]of heads){G.mat(0,[16,18,19],.5);puff(G,O,x-.25,x+.25,y-.70,y+.70,-.13,.13,.25,4);G.mat(0,[232,186,40],.55);G.box(O,x-.36,x+.36,y-.81,y+.81,-.155,-.135);G.mat(0,[12,13,14],.6);G.box(O,x-.33,x+.33,y-.78,y+.78,-.134,-.126);if(y>4){G.mat(0,[52,56,60],.42,.6);G.box(O,x-.03,x+.03,y+.70,6.24,-.03,.03)}else{G.mat(0,[52,56,60],.42,.6);for(const k of[-.45,.45])G.box(O,min(0,x),max(0,x),y+k-.02,y+k+.02,-.05,-.01)}
      for(const[i,col]of[[0,[70,10,8]],[1,[70,46,6]],[2,[6,54,26]]]){const cy=y+.43-i*.43;G.mat(0,col,.25,0,0);G.lathe({o:[x,cy,.13],r:[1,0,0],u:[0,0,1],f:[0,-1,0]},0,0,[[.165,0],[.12,.018],[0,.028]],14);G.mat(0,[14,15,16],.6);sheet(G,(u,v)=>{const a=lerp(-.25,PI+.25,v);return[x+cos(a)*.185,cy+sin(a)*.185,.12+.24*u]},1,12)}}});
  for(const q of SIG)for(const dir of[1,-1]){const s=q.s+dir*4.4,d=dir*R*7.25;put(c,s,d,.14,dir>0?PI:0);addOb(s,d,.34)}c.seal();
  const kl=ledger;for(const[k,col]of[['r',[255,34,20]],['y',[255,170,20]],['g',[30,255,120]]]){const G=new Geo();G.mat(0,col,.4,0,3);G.C=col.map(v=>v*.62);const i='ryg'.indexOf(k);for(const[x,y]of heads)G.lathe({o:[x,y+.43-i*.43,.135],r:[1,0,0],u:[0,0,1],f:[0,-1,0]},0,0,[[.168,0],[.12,.022],[0,.032]],16);const m=new Copies(G.build(),2,5,16);m.far=700;m.stretch=()=>{if(m.n)m.range(0,m.n)};PROP['sg'+k]=m}ledger=kl}
function poseSignals(){if(!PROP.sgr)return;for(const k of'ryg')PROP['sg'+k].clear();const R=kerbR(),E=cam.e,night=TM.lamp>0;
  for(const q of SIG){if(abs(gapTo(q.s,me.s))>560)continue;const st=sigState(q),i='ryg'.indexOf(st);for(const dir of[1,-1]){const f=fr(q.s+dir*4.4),p=at(q.s+dir*4.4,dir*R*7.25,.14).o,psi=f.psi+(dir>0?PI:0);PROP['sg'+st].push([...p,psi,1,1,0,.5]);
      const c=cos(psi),s=sin(psi);for(const[x,y]of[[R*4.35,5.35],[R*.36,3.02]]){const w=[p[0]+c*x+s*.3,p[1]+y+.43-i*.43,p[2]+s*x-c*.3],dx=E[0]-w[0],dz=E[2]-w[2],l=hypot(dx,dz);if((dx*s-dz*c)/l<.15||l>420)continue;const col=st==='r'?[2.6,.16,.08]:st==='y'?[2.4,1.25,.10]:[.14,2.2,.75];sprites.push([...w,(night?.42:.26)+l*.0042,...col,(night?.75:.42)])}}}
  for(const k of'ryg')PROP['sg'+k].send()}

// ---------- you and the lights ----------
let sgLast=null,sgGreen=0,sgSaid=0;
function sigStep(dt){sgSaid=max(0,sgSaid-dt);if(!free||mode!=='race'||me.wreck){sgLast=null;return}
  const a=sigAhead(me.s,heading);me.wait=a&&a.g<16&&me.v<1.2&&sigState(a.q)!=='g'?1:0;
  if(a&&sgLast&&sgLast.q===a.q&&sgLast.g>1&&a.g<=1){if(sigState(a.q)==='r'&&sigT(a.q)>SGT.g+SGT.y+.5&&me.v>3.5&&sgSaid<=0){sgSaid=8;say(en('Laal batti tod di!','You ran a red light!'),1.6,1);beep(300,.16,'square',.07);beep(240,.22,'square',.07,.17);if(trip?.state==='ride'){moodBy(trip.pr==='tez'?-2:trip.pr==='dara'?-12:-7);bubQ=null;trip.gap=6;bubble(trip.name,any(ANY.red))}}}
  // the light turned green and you are still standing
  if(a&&a.g<14&&me.v<.8&&sigState(a.q)==='g'){sgGreen+=dt;if(sgGreen>1.8&&sgLast?.held&&trip?.state==='ride'&&!bubQ){bubble(trip.name,any(ANY.green));sgLast.held=0;trip.gap=6}}else sgGreen=0;
  const held=a&&me.wait?1:sgLast&&sgLast.q===a?.q?sgLast.held:0;if(held&&!sgLast?.held&&trip?.state==='ride'&&!trip.seen.includes('stopred')){trip.seen.push('stopred');moodBy(trip.pr==='jaldi'||trip.pr==='tez'?0:4);if(!bubQ&&trip.gap<3){bubble(trip.name,any(ANY.stopred));trip.gap=6}}
  sgLast=a?{q:a.q,g:a.g,held}:null}
Object.assign(ANY,{red:[['Aray! Laal batti thi!','Hey! That light was red!'],['Signal tod diya aap ne! Challan ho jayega.','You ran the light! You will get a ticket.']],green:[['Batti hari ho gayi, chalo!','It is green, let us go!']],stopred:[['Laal batti par ruke. Achhi baat hai.','You stopped at the red light. I like that.'],['Signal lamba hai yeh.','This light takes its time.']]});

// ---------- people crossing on red ----------
function crossStep(w,dt){ // returns true while this person is on the road
  if(!w.cx){if(!w.walk||w.fear>0||!SIG.length||mode!=='race'&&mode!=='menu'&&mode!=='pause'||roadShut())return false;for(const q of SIG){const g=gapTo(q.s,w.s);if(abs(g)>8)continue;const t=sigT(q)-SGT.g-SGT.y;if(t<.9||t>3.6||rnd()>dt*1.1||CROSS.length>9)continue;const mg=abs(gapTo(q.s,me.s));if(me.v>5&&mg<me.v*3+8)continue;w.cx={q,to:-w.side,at:rr(-1.3,1.3)};CROSS.push(w);return true}return false}
  const c=w.cx,ds=gapTo(w.s,me.s),near=mode==='race'&&me.v>2.5&&abs(ds)<5+me.v*1.1&&ds*heading>-3,late=sigT(c.q)<SGT.g,sp=near?3.6:late?2.7:1.75,g=gapTo(c.q.s+c.at,w.s);
  w.vd+=(c.to*sp-w.vd)*min(1,dt*5);w.vs+=(clamp(g*1.2,-1.6,1.6)-w.vs)*min(1,dt*5);if(mode==='race'&&abs(ds)<me.car.len/2+.5&&abs(w.d-me.d)<me.car.wid/2+.4&&me.v>1){w.d+=(sign(w.d-me.d)||1)*dt*9;w.hop=max(w.hop,.7)}
  const f=fr(w.s);w.s=mod(w.s+w.vs*dt/(1-f.k*w.d),T.len);w.d+=w.vd*dt;if(w.d*c.to>7.6){w.side=c.to;w.lane=c.to*(7.8+.8*rnd());w.dir=rnd()<.5?1:-1;w.home=w.s;w.cx=null;CROSS.splice(CROSS.indexOf(w),1)}
  const v=hypot(w.vs,w.vd);w.v=v;w.ph+=v*dt*4.6;w.psi+=wrapA(f.psi+atan2(w.vd,w.vs)-w.psi)*min(1,dt*7);w.hop=max(0,w.hop-dt*2.6);return true}
