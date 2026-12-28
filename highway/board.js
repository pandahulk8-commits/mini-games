'use strict';
// Getting in and out. The passenger walks to the vehicle, opens the door, sits down and pulls it shut; on a bike they put on
// a helmet, take hold of the rider and swing a leg over. Also the marks that show where to stop.
const ACT={on:0,dir:1,t:0,end:1,K:null,path:null,way:0,door:0,helm:0,who:0,p:[0,0,0],psi:0,k:0,ps:null,bike:0,sd:-1,cam:0,said:0};
const PU=new Float32Array(32),DRU=new Float32Array(16),BYE=[];let SEAT=null,DOORS={};
// a pose: thighs forward L R, thighs out L R, knees L R, lean, tilt, arms forward L R, arms out L R, elbows L R, head turn, head down
const PZ={stand:[0,0,0,0,0,0,0,0,.02,.02,.05,.05,.16,.16,0,0],reach:[0,0,0,0,0,0,.10,0,.05,1.12,.06,-.10,.20,.30,0,.18],pull:[.05,-.05,0,0,.05,.12,-.04,0,.10,.55,.06,-.02,.25,.80,0,.14],duck:[.18,.22,.04,.04,.30,.34,.34,0,.30,.30,.10,.10,.5,.5,0,.12],crouch:[1.02,1.06,.06,.06,1.36,1.40,.52,0,.45,.45,.08,.08,.7,.7,0,.10],sitOut:[1.80,1.84,.10,.10,1.12,1.14,.30,0,.50,.50,.02,.02,.9,.9,0,.16],sitIn:[1.86,1.80,.05,.05,1.08,1.02,-.24,0,.17,.20,-.07,-.07,.60,.66,0,-.02]};
const mixP=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
// build a pose from "near" and "far" limbs, so it works on either side
const nf=(near,o)=>{const p=[...PZ.stand],n=near,f=1-near,s=(k,i)=>{if(o[k]!==undefined)p[i]=o[k]};s('tn',n);s('tf',f);s('on',2+n);s('of',2+f);s('kn',4+n);s('kf',4+f);s('lean',6);if(o.sl!==undefined)p[7]=o.sl*(near?1:-1);s('an',8+n);s('af',8+f);s('aon',10+n);s('aof',10+f);s('en',12+n);s('ef',12+f);s('hy',14);s('hp',15);return p};

// ---------- the door: measured from the car itself ----------
function doorOf(id){if(DOORS[id])return DOORS[id];const d=D[id],m=measure(d),{b,c}=m,[z0,z1]=d.doors.at(-1),w=d.side.at(-1),zm=(z0+z1)/2,um=b.u(zm),g=c.p(c.R-2.2,0),I={z0,z1,sill:b.p(um,2.3)[1]-.01,belt:m.belt(zm)[1],top:c.p(c.u(zm),2.05)[1]+.045,xo:b.p(um,3.5)[0],hx:b.p(b.u(z1),3.6)[0]-.02,zrt:clamp(c.p(w[2],2.02)[2]-.07,z0-.05,z0+.55),zft:c.p(w[3],2.02)[2]+.07,mir:[g[0]+.03,g[1]+.13,g[2]-.05],ex:m.eye[0],hip:max(m.eye[1]-.64,.30),zs:m.eye[2]-.10,xt:c.p(c.u(zm),2.05)[0],len:d.len};
  I.top=max(I.top,I.belt+.22);I.fl=I.sill-.02;return DOORS[id]=I}
const tubMesh=id=>lo=>{const I=doorOf(id),G=new Geo(),xi=I.hx-.10,xo=I.xo-.015,O=CO,zr=I.z0-.42,zf=I.z1+.16,y0=I.fl,dk=[17,17,19],seat=[[74,52,38],[36,37,41],[92,30,30],[58,60,66]][id.length%4],P=(c,r=.8)=>G.mat(0,c,r,0);
  P([24,24,26],.95);G.box(O,-xi,xi,y0-.03,y0,zr,zf);P(dk);G.box(O,-xi,xi,y0,I.top-.03,zr-.03,zr);G.box(O,-xi,xi,y0,I.belt,zf,zf+.03);const xr=I.xt-.03;P([40,40,43],.95);G.box(O,-xr,xr,I.top-.055,I.top-.035,zr,max(I.zft,I.z0+.3));
  for(const m of[-1,1]){P([28,28,31],.85);G.box(O,min(m*xi,m*xo),max(m*xi,m*xo),y0-.02,y0+.05,zr,zf);G.box(O,min(m*xi,m*xo),max(m*xi,m*xo),y0,I.belt-.02,I.z0-.06,I.z0-.012);G.box(O,min(m*xi,m*xo),max(m*xi,m*xo),y0,I.belt-.05,I.z1+.012,I.z1+.06);P(dk);G.box(O,min(m*(xi-.02),m*xi),max(m*(xi-.02),m*xi),y0,I.belt-.01,zr,I.z0-.02);
    // seat
    const x=m*I.ex,hy=I.hip-.10;P(seat,.62);puff(G,{o:[x,hy,I.zs],r:[1,0,0],u:[0,1,0],f:[0,0,1]},-.235,.235,-.12,.03,-.22,.32,.4,lo?3:7);puff(G,tilt([x,hy,I.zs-.18],-.30),-.235,.235,-.02,.58,-.13,.0,.36,lo?3:7);puff(G,tilt([x,hy,I.zs-.18],-.30),-.12,.12,.62,.78,-.11,-.02,.4,lo?2:5);for(const s of[-1,1])puff(G,tilt([x,hy,I.zs-.18],-.30),s*.235-.04,s*.235+.04,.02,.48,-.12,.06,.5,lo?2:5)}
  P([20,20,22],.6);puff(G,{o:[0,0,0],r:[1,0,0],u:[0,1,0],f:[0,0,1]},-xi+.01,xi-.01,I.belt-.30,I.belt-.03,I.z1-.20,I.z1+.14,.3,lo?3:7);G.box(O,-.10,.10,y0,I.hip+.02,I.zs-.2,I.z1-.12);
  const W=tilt([I.ex,I.belt-.13,I.z1-.36],-.42),r=[];for(let i=0;i<=(lo?8:22);i++){const a=i/(lo?8:22)*TAU;r.push(loc(W,cos(a)*.175,sin(a)*.175,0))}P([14,14,15],.5);tube(G,r,.014,lo?4:8);for(const a of[.1,PI-.1,-PI/2])tube(G,[loc(W,cos(a)*.17,sin(a)*.17,0),loc(W,0,0,.02)],.012,5);return G.build()};
const cardMesh=m=>id=>lo=>{const I=doorOf(id),G=new Geo(),x=I.hx-.085,n=lo?3:7;{const S=(x0,x1,y0,y1,z0,z1,e=.35)=>puff(G,CO,min(m*x0,m*x1),max(m*x0,m*x1),y0,y1,z0,z1,e,n);G.mat(0,[30,30,33],.8,0);S(x-.025,x+.045,I.sill+.04,I.belt+.005,I.z0+.03,I.z1-.03,.25);G.mat(0,[[92,66,48],[52,53,58],[116,38,38],[76,78,84]][id.length%4],.7,0);S(x-.040,x,lerp(I.sill,I.belt,.52),I.belt-.03,I.z0+.10,I.z1-.12);G.mat(0,[22,22,24],.6);S(x-.085,x-.02,lerp(I.sill,I.belt,.44),lerp(I.sill,I.belt,.52),I.z0+.14,I.z1-.26);G.mat(0,[190,194,198],.2,.9);S(x-.055,x-.035,I.belt-.10,I.belt-.075,I.z1-.36,I.z1-.24);G.mat(0,[14,14,15],.7);S(x-.040,x-.015,I.sill+.10,I.sill+.24,I.z1-.36,I.z1-.20)}return G.build()};
function partOf(k,mesh){const id=me.id+k;if(!D[id])car(id,{traffic:1,mesh:mesh(me.id),hubs:[],len:2,wid:.8,arch:[99,99,0,0],inner:9});return FLEET[id]||needCar(id)}
// the pieces that only exist while the door is open
function putDoor(P){DRU.fill(0);if(ACT.door<.004||me.car.bike||me.wreck)return;const I=doorOf(me.id),a=ACT.door,s=ACT.sd;DRU.set([s,I.z0,I.z1,1,I.sill,I.belt,I.top,.34,I.zrt,I.zft,I.hx,a,...I.mir,0]);
  const B=carBasis(P),lamp=min(1,lampAt(P.p[0],P.p[1]+1,P.p[2])),open=1-tunF(P.sd),tail=[.2,.2,.2,0,0,0,open,lamp,...P.side,0,0],F=partOf('_tub',tubMesh),q=[...row(B.Q,B.U,B.F,B.o),...tail];F.b.push(q);F.hi.push(q);
  const c=cos(a),n=sin(a)*-s,X=comb(B.Q,c,B.F,-n),Z=comb(B.F,c,B.Q,n),h=[0,1,2].map(i=>B.o[i]+B.Q[i]*s*I.hx+B.F[i]*I.z1),o=[0,1,2].map(i=>h[i]-X[i]*s*I.hx-Z[i]*I.z1),F2=partOf('_dc'+(s<0?'l':'r'),cardMesh(s)),q2=[...row(X,B.U,Z,o),...tail];F2.b.push(q2);F2.hi.push(q2)}

// ---------- the steps, one after another ----------
// each: [time, x, y, z of the hip, turn, pose, door, helmet on]
function carSteps(I,sd){const S=PZ,i=-sd*PI/2,o=sd*PI/2,x=sd*I.xo,g=.90;return[[0,x+sd*.46,g,I.z0+.14,i,S.stand,0],[.34,x+sd*.44,g,I.z0+.14,i,S.reach,0],[.50,x+sd*.45,g,I.z0+.12,i,S.reach,.08],[1.05,x+sd*.66,g,I.z0-.26,i*.9,S.pull,1.10],[1.62,x+sd*.38,g,I.zs-.02,o*.55,S.duck,1.14],[1.98,sd*(I.ex+.36),lerp(I.hip,g,.50),I.zs,o*.92,S.crouch,1.14],[2.34,sd*(I.ex+.20),I.hip+.03,I.zs+.02,o*.95,S.sitOut,1.14],[3.00,sd*I.ex,I.hip,I.zs,0,S.sitIn,1.14],[3.25,sd*I.ex,I.hip,I.zs,0,nf(sd>0?1:0,{...IN_,an:.62,aon:.95,en:.35,sl:-.10}),1.10],[3.66,sd*I.ex,I.hip,I.zs,0,nf(sd>0?1:0,{...IN_,an:.75,aon:.25,en:.95}),0],[3.95,sd*I.ex,I.hip,I.zs,0,S.sitIn,0]]}
const IN_={tn:1.82,tf:1.84,on:.05,of:.05,kn:1.05,kf:1.05,lean:-.22,af:.12,ef:.88,aof:-.06};
function bikeSteps(b,sd,c){const n=sd<0?1:0,k=c.h||1,sy=b.hip[1]+(b.pu||0)+.060*k-.07,z=b.hip[2]-.335,long=HEM[c.top[0]]<.7,up=max(1.0,sy+.20),g=.90,hat=nf(n,{an:2.35,af:2.35,aon:.10,aof:.10,en:1.55,ef:1.55,hp:.12}),hold=nf(n,{an:.75,aon:.55,en:.45,lean:.14});
  return[[0,sd*.66,g,z,0,PZ.stand,0,0],[.40,sd*.66,g,z,0,hat,0,0],[.62,sd*.66,g,z,0,hat,0,1],[.98,sd*.60,g,z-.02,0,hold,0,1],[1.42,sd*.42,up,z-.06,0,nf(n,{an:.80,aon:.35,en:.6,lean:.20,sl:-.16,on:long?.95:1.28,tn:.12,kn:long?.95:.60,of:-.10,kf:.06}),0,1],[1.86,sd*.08,sy+.17,z-.02,0,nf(n,{an:.85,en:.7,af:.6,ef:.7,lean:.18,on:long?.60:.82,tn:.80,kn:1.00,tf:.42,of:.26,kf:.50}),0,1],[2.32,0,sy,z,0,nf(n,{tn:1.00,tf:1.00,on:.40,of:.40,kn:1.28,kf:1.28,an:.86,af:.86,en:.92,ef:.92,aon:-.06,aof:-.06,lean:.16}),0,1],[2.45,0,sy,z,0,nf(n,{tn:1.00,tf:1.00,on:.40,of:.40,kn:1.28,kf:1.28,an:.86,af:.86,en:.92,ef:.92,aon:-.06,aof:-.06,lean:.16}),0,1]]}
const flatB=()=>{const P=pose(me,true);return me.car.bike?{o:P.fp,Q:P.fQ,U:V3.cross(P.fQ,P.fF),F:P.fF,P}:{o:P.p,Q:P.Q,U:P.U,F:P.F,P}};
const toL=(B,p)=>{const d=V3.sub(p,B.o);return[V3.dot(d,B.Q),V3.dot(d,B.U),V3.dot(d,B.F)]},toW=(B,p)=>[0,1,2].map(i=>B.o[i]+B.Q[i]*p[0]+B.U[i]*p[1]+B.F[i]*p[2]);
// where a crash barrier stands, people wait and walk on the road's side of it instead of stepping through steel
const RAILS={pk:sd=>sd<0?[[0,1]]:[[.035,.884],[.926,.94]],jp:()=>[[.066,.322],[.485,.608],[.722,.935]]};
function railAt(s,sd){s=mod(s,T.len);if(inside(s,TUN,0))return false;const p=s/T.len,r=RAILS[MAP.id];if(r)return r(sd).some(q=>p>=q[0]&&p<=q[1]);return!openAt(MAP,p)}
const waitD=s=>trip.side*(railAt(s,trip.side)?6.62:7.35),guestAt=()=>at(trip.from,waitD(trip.from),.16).o;
// is the vehicle standing where someone can get in or out?
function atStop(goal){const g=gapTo(goal,me.s)*heading;if(abs(g)>8.5)return g>0?'on':'back';return trip.side*(7.2-0)-me.d>0===trip.side>0&&abs(trip.side*7.2-me.d)<6.6?'ok':'side'}
function startBoard(dir,o){const B=flatB(),bike=!!me.car.bike,i=o?o.i:max(0,who(trip.name)),c=folk()[i],A=ACT;Object.assign(A,{on:1,dir,t:0,who:i,bike,door:0,helm:0,k:ACT.bike===bike?ACT.k:0,said:0,ph:0,mp:o?o.mp:0});
  let g=toL(B,o?o.p:guestAt()),sd=bike?(sign(g[0])||-1):-1;A.sd=sd;A.K=bike?bikeSteps(BK[me.id],sd,c):carSteps(doorOf(me.id),sd);A.end=A.K.at(-1)[0];if(bike)helmetFor(i);
  const k0=A.K[0],goal=[k0[1],0,k0[3]],L=me.car.len/2,w=bike?.62:doorOf(me.id).xo+.55,pts=[g];if(g[0]*sd<w-.1&&sign(g[0])!==sd){const zf=dir>0?L+.75:-(L+.85);if(abs(g[2])<L+.5||g[2]*zf<0)pts.push([-sd*(w+.1),0,zf]);pts.push([sd*w,0,zf])}pts.push(goal);if(dir<0)pts.reverse();
  A.path=pts;A.len=0;A.yw=undefined;A.yf=undefined;for(let j=1;j<pts.length;j++)A.len+=hypot(pts[j][0]-pts[j-1][0],pts[j][2]-pts[j-1][2]);A.v=clamp(A.len/2.2,1.7,3.1);A.way=0;A.phase=dir>0?(A.len>.3?'walk':'do'):'do';if(dir<0)A.t=A.end;A.B=B}
// the camera is not cut off here: it glides back by itself (boardView)
const actOff=hard=>{ACT.on=0;ACT.mp=0;ACT.door=0;if(hard)ACT.k=0};
const holdStill=()=>ACT.on&&(ACT.mp||trip)&&(ACT.mp||trip.state==='in'||trip.state==='out');
function actStep(dt){const A=ACT;if(!A.on)return false;if(!trip&&!ACT.mp||me.wreck||!free){actOff();return false}
  A.cam+=dt;const B=A.B=flatB();
  if(A.phase==='walk'){A.way+=A.v*dt;if(A.way>=A.len){A.phase='do';A.t=0}}
  else{const t0=A.t;A.t=clamp(A.t+dt*A.dir,0,A.end);const K=A.K,on=(t)=>A.dir>0?t0<t&&A.t>=t:t0>t&&A.t<=t;
    if(!A.bike){if(on(.36)){beep(210,.03,'square',.10);beep(120,.05,'triangle',.16,.03)}if(on(3.62)){thump(.55);jolt(me,1.6,A.sd,.2)}if(A.dir<0&&on(3.60))beep(180,.04,'square',.08);if(A.dir<0&&on(.12))thump(.55)}else if(on(.55))beep(900,.03,'square',.05);if(A.bike&&on(2.25)&&A.dir>0){thump(.18);jolt(me,2.2,0,-.6)}
    if(A.dir>0?A.t>=A.end:A.t<=0)return true}
  return false}
// where the person is now: fills the pose for the shader and returns the row to draw
function actRow(){const A=ACT,B=A.B||flatB(),K=A.K,c=folk()[A.who];
  if(A.phase==='walk'){let w=min(A.way,A.len-.001),j=1;const P=A.path;for(;j<P.length-1;j++){const l=hypot(P[j][0]-P[j-1][0],P[j][2]-P[j-1][2]);if(w<l)break;w-=l}const a=P[j-1],b=P[j],l=max(.01,hypot(b[0]-a[0],b[2]-a[2])),u=clamp(w/l),p=toW(B,[lerp(a[0],b[0],u),0,lerp(a[2],b[2],u)]);p[1]=groundAt(p);const yaw=me.psi+atan2(b[0]-a[0],b[2]-a[2]);if(A.yw===undefined)A.yw=trip&&!A.mp?fr(trip.from).psi+(trip.side>0?-PI/2:PI/2):yaw;const tn=performance.now(),td=min(.1,(tn-(A.yt||tn))/1000);A.yt=tn;A.yw+=wrapA(yaw-A.yw)*(1-exp(-td*9));A.yf=A.yw;const am=max(1,min(A.v>2.3?5:4,ceil(A.way/.10),ceil((A.len-A.way)/.09)));A.door=0;return{r:[...p,A.yw,8+mod(A.way*(A.v>2.3?3.7:4.5),TAU),1+2*am,lampAt(...p),.5],h:0}}
  let i=0;while(i<K.length-2&&K[i+1][0]<A.t)i++;const a=K[i],b=K[i+1],u=smooth(0,1,clamp((A.t-a[0])/(b[0]-a[0]))),L=[1,2,3].map(k=>lerp(a[k],b[k],u)),ps=mixP(a[5],b[5],u);A.door=lerp(a[6],b[6],u);const mv=hypot(b[1]-a[1],b[3]-a[3]);if(mv>.15&&abs(b[2]-a[2])<.05&&!A.bike){const q=sin(u*PI*(mv>.4?3:2))*.34*sin(u*PI);ps[0]+=q;ps[1]-=q;ps[4]+=max(0,-q)*1.2;ps[5]+=max(0,q)*1.2}
  PU.set(ps,0);const o=toW(B,[L[0],0,L[2]]),lift=smooth(.86,.90,L[1])*(groundAt(o)-o[1]),w=toW(B,L);w[1]+=lift*(A.bike&&A.t>1?0:1)-.90;let yw=me.psi+lerp(a[4],b[4],u);if(A.dir>0&&A.yf!==undefined&&A.t<.45)yw=A.yf+wrapA(yw-A.yf)*smooth(0,.45,A.t);return{r:[...w,yw,2,1,lampAt(...w),.5],hid:!A.bike&&A.t>3.4&&A.door<.45,h:A.helm=b[7]&&(u>.0||a[7])&&A.t>.5?1:0}}
// the same person again, now wearing a helmet
function helmetFor(i){const k=MAP.id+i;if(PROP['~h']&&PROP['~h'].key===k)return;const kl=ledger;ledger=null;const m=new Copies(folkMesh(folk()[i],i,{helm:1}),2,5,2);m.key=k;m.far=320;m.stretch=()=>{if(m.n)m.range(0,m.n)};PROP['~h']=m;ledger=kl}

// Everything the getting-in needs is built while you are still on the way, one piece at a time. Built at the last moment it
// made the picture stop for a blink just when the passenger sat down.
const PREP=[];let prepT=0;
function prepBoard(i,id=me.id){PREP.length=0;const mine=()=>me.id===id&&!me.wreck;if(i<0)return;
  if(D[id].bike)PREP.push(()=>helmetFor(i),()=>mine()&&needCar(pillion(i,id)));else PREP.push(()=>mine()&&partOf('_tub',tubMesh),()=>mine()&&partOf('_dcl',cardMesh(-1)),()=>mine()&&partOf('_dcr',cardMesh(1)),()=>seatFor(i))}
function prepStep(dt){const i=trip?max(0,who(trip.name)):-1,k=i<0?'':MAP.id+i+me.id;if(prepStep.k!==k){prepStep.k=k;if(k)prepBoard(i)}if(PREP.length&&(prepT-=dt)<0){prepT=.30;PREP.shift()()}}

// ---------- somebody beside you in the car, and you behind the wheel when the door is open ----------
const seatPose=t=>{const p=[...PZ.sitIn],s=bubT>0&&trip?1:0;ACT.hy=(ACT.hy||0)+((s?.62:.10*sin(t*.31))-(ACT.hy||0))*.06;p[14]=ACT.hy;p[7]=clamp(-(me.w||0)*me.v*.006,-.10,.10);p[6]-=clamp((me.a||0)*.008,-.06,.06);if(s){p[9]+=.18+.16*sin(t*5.1);p[13]+=.25+.2*sin(t*4.3)}return p};
function seatFor(i){const k=MAP.id+i;if(!SEAT||SEAT.key!==k){const kl=ledger;ledger=null;SEAT=new Copies(folkMesh(folk()[i],i),2,5,1);SEAT.key=k;ledger=kl}return SEAT}
// riding with a friend you see them at the wheel; driving, you see whoever rides with you
function poseSeat(P){const rd=mpRiding(),i=rd?MP.ride:sitter();if(i<0||me.car.bike||!CABIN.cur||CABIN.cur.bike){if(SEAT)SEAT.clear();return}const I=doorOf(me.id),S=seatFor(i),B=carBasis(P),sx=rd?1:-1,w=[0,1,2].map(i=>B.o[i]+B.Q[i]*I.ex*sx+B.U[i]*I.hip+B.F[i]*I.zs);{const p=seatPose(T0);if(rd){p[8]=p[9]=.74;p[12]=p[13]=.52;p[10]=p[11]=.02;p[14]=-.10;p[8]+=me.st*.16;p[9]-=me.st*.16}PU.set(p,0)}S.clear();S.push([w[0],w[1]-.90,w[2],me.psi,2,1,lampAt(...w),.5]);S.send()}

// ---------- the camera while someone gets in or out ----------
function boardView(dt){const A=ACT,want=holdStill()&&!(A.dir>0&&A.phase==='do'&&A.t>A.end-.12)?1:0;A.k=clamp(A.k+(want?dt/.60:-dt/.85));if(!A.on&&(camIn()||me.wreck||!free||A.bike!==!!me.car.bike))A.k=0;return A.k>0}
function boardCam(P,q){const A=ACT;if(A.k<=0)return q;const B=A.on&&A.B||flatB(),sd=A.sd,port=cv.clientHeight>cv.clientWidth,k=camIn()?1:smooth(0,1,A.k),f=port?1.28:1;let x,z,l;if(A.bike){const b=BK[me.id];x=sd*2.55*f;z=b.hip[2]-.335-2.35*f;l=[sd*.12,.88,b.hip[2]-.10]}else{const I=doorOf(me.id);x=sd*(I.xo+2.55*f);z=I.z0-2.35*f;l=[sd*.50,.80,I.zs+.12]}
  const e=toW(B,[x+sd*.12*sin(A.cam*.3),1.50+.10*sin(A.cam*.23),z]),fr_=fr(me.s),d=(e[0]-fr_.x)*fr_.rx+(e[2]-fr_.z)*fr_.rz;if(abs(d)>8.7){const o=(abs(d)-8.7)*sign(d);e[0]-=fr_.rx*o;e[2]-=fr_.rz*o}e[1]=max(e[1],groundAt(e)+.9);const L=toW(B,l);
  return{e:q.e.map((v,i)=>lerp(v,e[i],k)),l:q.l.map((v,i)=>lerp(k>.02?q.e[i]+(v-q.e[i])*(6/max(1,hypot(...V3.sub(q.l,q.e)))):v,L[i],k)),fov:lerp(q.fov,port?.94:.67,k),roll:q.roll*(1-k)}}

// ---------- after the ride they walk off and wave ----------
function sayBye(){const A=ACT,k=A.K[0],B=flatB(),L=A.path.map(p=>{const w=toW(B,[p[0],0,p[2]]),f=fr(me.s),a=(w[0]-f.x)*f.tx+(w[2]-f.z)*f.tz,s=me.s+a,g=fr(s);return[s,(w[0]-g.x)*g.rx+(w[2]-g.z)*g.rz]}),sd=trip.side,rl=railAt(me.s,sd);L[L.length-1][1]=sd*(rl?6.66:7.9);const way=rnd()<.5?1:-1;L.push([L.at(-1)[0]+way*60,sd*(rl?6.66:8.1+.4*rnd())]);BYE.push({i:A.who,pts:L,j:1,s:L[0][0],d:L[0][1],t:0,ph:0,v:0,psi:me.psi+k[4],face:me.psi+k[4]});if(BYE.length>2)BYE.shift()}
function byeStep(dt){for(let i=BYE.length-1;i>=0;i--){const w=BYE[i];w.t+=dt;const f=fr(w.s),far=abs(gapTo(w.s,me.s));if(w.t>45||far>150){BYE.splice(i,1);continue}w.v+=((w.t<1.5?0:w.j<w.pts.length-1?1.9:1.35)-w.v)*min(1,dt*4);const p=w.pts[w.j],a=p[0]-w.s,b=p[1]-w.d,l=hypot(a,b);if(l<.25&&w.j<w.pts.length-1)w.j++;else if(l>.05){w.s+=a/l*w.v*dt;w.d+=b/l*w.v*dt}w.ph+=w.v*dt*4.6;const want=w.v<.25?w.face:f.psi+atan2(b,a);w.psi+=wrapA(want-w.psi)*min(1,dt*7)}}

// ---------- where to stop ----------
// a painted bay on the road with moving arrows before it, a big pin in the air, and a tag on the screen that always points there
const MARK=()=>{if(!trip||!free||mode==='menu'||holdStill())return null;const go=trip.state==='go';if(!go&&trip.state!=='ride')return null;return{goal:go?trip.from:trip.to,go,col:go?[1,.60,.06]:[.12,.92,.36]}};
function poseMark(){const M=MARK(),p=PROP.pin,q=PROP.pin2;p.clear();q?.clear();if(!M){FR[167]=0;p.send();q?.send();return}
  const g=gapTo(M.goal,me.s),k=TM.lamp>0?.62:1.15,l=abs(g),dir=sign(g)||1;FR.set([mod(M.goal,T.len),6.4,trip.side*4.55,1.55],160);FR.set([M.col[0]*k,M.col[1]*k,M.col[2]*k,dir],164);
  const z=clamp(hypot(at(M.goal).o[0]-cam.e[0],at(M.goal).o[2]-cam.e[2])/38,.9,7),P0=at(M.goal,(M.go?waitD(M.goal):trip.side*6.9),(M.go?2.35:1.1)+z*.35+(still?0:.18*z*sin(T0*3)*.5)).o;if(z>.95||!M.go||1)(M.go?p:q||p).push([...P0,T0*1.5,z*.80,z*.80,0,.5]);p.send();q?.send()}
let gpS='';
function pointer(){const e=$('gp'),M=mode==='race'?MARK():null,g=M?gapTo(M.goal,me.s):0,l=abs(g);if(!M||me.wreck||PH.open||ACT.k>0||msgT>0||l<9&&me.v<14){if(!e.hidden)e.hidden=true;return}
  const w=cv.clientWidth,h=cv.clientHeight,t=at(M.goal,trip.side*6.2,3.4).o,F=cam.f,R_=V3.norm(V3.cross(F,[0,1,0])),U=V3.cross(R_,F),d=V3.sub(t,cam.e),z=V3.dot(d,F),q=tan(cam.fov/2),x0=V3.dot(d,R_)/(max(.3,abs(z))*q*w/h),y0=V3.dot(d,U)/(max(.3,abs(z))*q);let x=(x0*.5+.5)*w,y=(.5-y0*.5)*h,off=0;const port=h>w,bub=!$('bub').hidden,L=port?46:bub?410:150,T_=port?bub?330:236:158,B_=h*(port?.60:.62);
  if(z<.3){off=2;x=x0>0?w:0;y=h*.46}else if(x<L-90||x>w-(port?46:150)){off=x<L-90&&x>40?0:1}x=clamp(x,L,w-(port?46:150));y=clamp(y-10,T_,B_);const key=(M.go?'g':'d')+trip.name;if(gpS!==key){gpS=key;e.className=M.go?'go':'to';if(M.go)portrait($('gpf'),who_(trip));else{const c=$('gpf'),G=c.getContext('2d');c.width=c.height=64;G.fillStyle='#17803c';G.fillRect(0,0,64,64);G.strokeStyle='#fff';G.lineWidth=5;G.beginPath();G.moveTo(20,54);G.lineTo(20,12);G.stroke();for(let i=0;i<4;i++)for(let j=0;j<3;j++){G.fillStyle=(i+j)%2?'#fff':'#10321c';G.fillRect(22+i*7.5,13+j*7.5,7.5,7.5)}}}
  e.hidden=false;e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;$('gpt').textContent=l>999?(l/1000).toFixed(1)+' km':round(l)+' m';e.classList.toggle('l',off>0&&x<w/2);e.classList.toggle('r',off>0&&x>w/2)}
// the words under the name in the ride card
function stopHint(goal,up){const a=atStop(goal),g=gapTo(goal,me.s)*heading;if(abs(g)>95)return'';const box=up?en('peele','yellow'):en('hare','green');if(a==='ok')return me.v>2.2?en('Yahin roko!','Stop here!'):en('Bilkul theek','Perfect');if(a==='side')return en('Kinare ke paas aao','Pull over to the side');if(a==='back')return en('Thora peeche aao','Back up a little');return en(`${box[0].toUpperCase()+box.slice(1)} dabbe mein roko`,`Stop in ${box} box`)}
