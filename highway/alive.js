'use strict';
// Things that move by themselves: springs under every car, traffic that follows smooth curves, and people who find their own way.

// ================= spring suspension =================
// Four springs with dampers hold up each body. The road pushes the wheels, the springs push the body.
// Grip and speed never read any of this: it is only how the car sits and moves.
const SOFT={sher:1.75,dala:1.7,nawab:1.6,chiriya:1.35,rick:1.5,van:1.4,bus:1.7,pathan:1.7,haathi:1.8,dilbar:1.6,raja:1.7,sultan:1.6,bhanwra:1.4,peeli:1.55,shola:.72,baaz:.72,shaheen:.75,badshah:.78,cheeta:.8,aandhi:.85,naag:.85};
const joltS=(s)=>inside(mod(s,T.len),BR)?.016*smooth(.55,.1,abs(mod(s,17)-1)):0;
const roadBump=(s,d)=>.0065*sin(s*.27+1)+.0055*sin(s*.61+d*.7)+.0030*sin(s*2.3+d*2.1)*sin(s*.13)+smooth(5.2,6.1,abs(d))*.011*sin(s*3.1)+joltS(s)+(MAP.rough_?.016*sin(s*.83+d)*sin(s*.21+2)+.011*sin(s*1.7+d*1.3)+.007*sin(s*3.9+d*.8):0);
function springs(q,dt,s,d,dir,v,along,lat){
  const S=q.sp||(q.sp={h:0,hv:0,p:0,pv:0,r:0,rv:0,w:[0,0,0,0]});if(dt<=0)return;const C=q.car,soft=SOFT[q.id]||(heavy(q.id)?1.7:C.kg?.75+.38*C.kg/170:1),bk=C.bike?1.9:1,k=185/soft,c=2*.27*sqrt(k),a=C.len*.30,b=C.wid*.42,go=still?0:min(1,v/7)*(1.2+.45*soft);
  let H=0,P=0,R_=0;
  for(let i=0;i<4;i++){const x=i&1?b:-b,z=i<2?a:-a,w=roadBump(s+z*dir,d+x*dir)*go,wv=clamp((w-S.w[i])/dt,-.7,.7);S.w[i]=w;const y=S.h+S.p*z-S.r*x,yv=S.hv+S.pv*z-S.rv*x,f=(k*(w-y)+c*(wv-yv))*.25;H+=f;P+=f*z/(a*a);R_-=f*x/(b*b)}
  P+=k*clamp(along*.0034*soft*bk,-.062*bk,.050*bk);R_+=k*clamp(-lat*.0044*soft,-.095,.095);
  S.hv+=H*dt;S.pv+=P*dt;S.rv+=R_*dt;S.h=clamp(S.h+S.hv*dt,-.075,.10);S.p=clamp(S.p+S.pv*dt,-.085*min(bk,1.3),.085);S.r=clamp(S.r+S.rv*dt,-.13,.13);q.roll=S.r;q.pitch=S.p}
// a knock: the body rocks away from the side that was hit
function jolt(q,k,x,z){const S=q.sp;if(!S)return;const j=min(1,k*.07)/(q.m>2?3:1);S.rv+=clamp(x,-1,1)*j*1.5;S.pv+=clamp(z*.6,-1,1)*-j*.9;S.hv+=j*.55}

// ================= traffic on splines =================
// Every car has a chain of points ahead of it, 22 m apart, joined by a Catmull-Rom curve. Changing lane means
// moving the next points across, so the car bends over gently instead of sliding sideways.
const KNOT=22,spl=(k,t)=>.5*(2*k[1]+(k[2]-k[0])*t+(2*k[0]-5*k[1]+4*k[2]-k[3])*t*t+(3*k[1]-k[0]-3*k[2]+k[3])*t*t*t),splD=(k,t)=>.5*((k[2]-k[0])+2*(2*k[0]-5*k[1]+4*k[2]-k[3])*t+3*(3*k[1]-k[0]-3*k[2]+k[3])*t*t);
const layPath=q=>{q.u=0;q.ki=0;q.goal=q.lane;q.kn=[q.lane,q.lane,q.lane,q.lane];q.think=rnd()*.5;q.turn=0};
const laneFree=(q,l,all)=>{for(const o of all){if(o===q)continue;const g=gapTo(o.tot,q.tot)*q.dir;if(abs(o.d-l)>(o.car.wid+q.car.wid)/2+.45)continue;const ov=(o.dir||1)*(o.v||0)*q.dir,back=9+max(0,ov-q.v)*2.6,front=12+max(0,q.v-ov)*2.4;if(g>-back&&g<front)return false}return true};
function pickLane(q,all){
  const inn=sign(q.lane)*(abs(q.lane)-2.75);if(heavy(q.id)||q.id==='rick'){q.goal=q.lane;return}
  const slow=l=>all.some(o=>{const g=gapTo(o.tot,q.tot)*q.dir;return o!==q&&o.dir===q.dir&&g>0&&g<46&&abs(o.d-l)<1.9&&(o.v||0)<q.want-1.4});
  const at_=abs(q.goal-q.lane)<.5;if(at_){if(slow(q.lane)&&!slow(inn)&&laneFree(q,inn,all))q.goal=inn}else if(!slow(q.lane)&&laneFree(q,q.lane,all))q.goal=q.lane}
function splineRide(q,dt,all){
  if(!q.kn)layPath(q);if((q.think-=dt)<0){q.think=.45;if(q.v>4)pickLane(q,all)}
  q.u+=q.v*dt;while(floor(q.u/KNOT)>q.ki){q.ki++;const p=q.kn[3],n=q.goal+.17*sin(q.ki*1.7+q.want*9);q.kn.shift();q.kn.push(p+clamp(n-p,-1.75,1.75))}
  const t=q.u/KNOT-q.ki,D_=spl(q.kn,t),v=splD(q.kn,t)/KNOT*q.v;q.turn=abs(q.goal-q.d)>.9&&q.v>3?sign((q.goal-q.d)*q.dir):0;
  q.vd+=(clamp(v+(D_-q.d)*1.5,-2.6,2.6)*min(1,q.v/5)-q.vd)*min(1,dt*6)}

// ================= crowd steering =================
// People on the pavement. Each one adds up a few simple pushes: keep walking my way, stay on my side, do not touch
// anyone, go round posts and trees, step back from a fast car, run from an explosion.
const WALK=[],OB=new Map(),okey=(s,d)=>floor(s/2.5)*2+(d>0?1:0);let honkT=0,brollyDraw=null;
const addOb=(s,d,r=.28)=>{s=mod(s,T.len);const k=okey(s,d);if(!OB.has(k))OB.set(k,[]);OB.get(k).push([s,d,r])};
function addWalker(s,d,h,turn,sy,hue){const i=WALK.length,q=mod(i*.618034,1),dir=q<.5?1:-1,side=sign(d);WALK.push({s:mod(s,T.len),home:mod(s,T.len),span:30+70*mod(i*.381,1),d,side,dir,v0:1.05+.55*mod(i*.7548,1),lane:side*(dir*side>0?8.45:7.72)+.18*sin(i*3.1),vs:0,vd:0,psi:fr(s).psi+turn,y:h,sy,hue,ph:i*1.9,walk:i%5<4,t:4+14*mod(i*.2917,1),fear:0,hop:0,brolly:0,lamp:-1,lt:0})}
const NEARW=[],WG=new Map();
function crowdStep(dt){
  dt=min(dt,.05);NEARW.length=0;WG.clear();if(!WALK.length||!PROP['~n0'])return;const here=me.s,run=me.wreck&&me.wreck.t<9;honkT=max(0,honkT-dt);
  for(const w of WALK){const g=gapTo(w.s,here);if(abs(g)>150)continue;w.g=g;NEARW.push(w);const k=okey(w.s,w.d);let c=WG.get(k);if(!c)WG.set(k,c=[]);c.push(w)}
  if(dt<=0)return;const cells=floor(T.len/2.5);
  for(const w of NEARW){
    if((w.t-=dt)<0){w.walk=!w.walk;w.t=w.walk?14+rnd()*26:4+rnd()*9;w.look=rnd()<.5?1:-1}
    if(crossStep(w,dt)){if((w.lt-=dt)<0){w.lt=.6;const f=fr(w.s);w.lamp=lampAt(f.x+f.rx*w.d,f.y+1.6,f.z+f.rz*w.d)}continue}
    const off=gapTo(w.s,w.home);if(abs(off)>w.span)w.dir=-sign(off);
    let go=w.walk?w.dir*w.v0:0,lane=w.walk?w.lane:w.side*(w.look>0?8.75:7.62),fs=0,fd=0;
    // a car close to the kerb, a horn, a burning wreck
    const cs=-w.g,cv=me.vx*fr(w.s).tx+me.vz*fr(w.s).tz,ahead=-cs*sign(cv||1),lat=(w.d-me.d)*w.side;
    if(mode!=='menu'&&!me.wreck&&abs(cv)>7&&ahead>-3&&ahead<5+abs(cv)*.8&&lat<3.6)w.fear=max(w.fear,.8);
    if(honkT>0&&abs(w.g)<24&&w.fear<.5){w.fear=1.6;w.hop=1;w.fleeing=0}
    if(run&&abs(w.g)<42){w.fear=3;w.fleeing=sign(w.g)||1}
    if(w.fear>0){w.fear-=dt;lane=w.side*8.86;if(w.fleeing){go=w.fleeing*3.7;if(w.fear<=0)w.fleeing=0}else if(!w.walk)go=0}
    fs+=(go-w.vs)*3.2;fd+=clamp((lane-w.d)*(w.fear>0?4.5:1.5),w.fear>0?-2.6:-.9,w.fear>0?2.6:.9)*3-w.vd*3.4;
    const c0=floor(w.s/2.5);
    for(let j=-1;j<2;j++){const key=mod(c0+j,cells+1)*2+(w.d>0?1:0);
      for(const o of WG.get(key)||[]){if(o===w)continue;const ds=gapTo(o.s,w.s),dd=o.d-w.d,r=hypot(ds,dd);if(r<.02){fd+=(w.hue>o.hue?1:-1)*4;continue}if(r<.92){const p=(.92-r)*15;fs-=ds/r*p;fd-=dd/r*p}
        // someone coming toward me: both pass on their own side
        const close=(w.vs-o.vs)*sign(ds);if(close>.6&&abs(ds)<2.6&&abs(dd)<.62)fd+=(dd===0?1:-sign(dd))*(2.6-abs(ds))*1.9}
      for(const o of OB.get(key)||[]){const ds=gapTo(o[0],w.s),dd=o[1]-w.d,r=hypot(ds,dd),R=o[2]+.30;if(r<R){const p=(R-r)*46;fs-=ds/(r+.01)*p;fd-=dd/(r+.01)*p}if(ds*w.vs>0&&abs(ds)<2.3&&abs(dd)<R+.12){const way=abs(dd)<.06?(w.side*(w.d>w.side*8.2?-1:1)):-sign(dd);fd+=way*(2.3-abs(ds))*3.4;w.lane+=way*dt*.12}}}
    w.vs=clamp(w.vs+fs*dt,-4,4);w.vd=clamp(w.vd+fd*dt,-1.9,1.9);const f=fr(w.s);w.s=mod(w.s+w.vs*dt/(1-f.k*w.d),T.len);w.d+=w.vd*dt;
    const A=abs(w.d);if(A<7.40||A>8.95){w.d=w.side*clamp(A,7.40,8.95);w.vd*=.2}w.lane=w.side*clamp(abs(w.lane),7.6,8.75);
    const v=hypot(w.vs,w.vd);w.ph+=v*dt*4.6;w.v=v;const want=v>.25?f.psi+atan2(w.vd,w.vs):f.psi+(w.look>0===w.side>0?1:-1)*PI/2*(w.look>0?1:1);w.psi+=wrapA(want-w.psi)*min(1,dt*(v>.25?7:3));if(w.hop>0)w.hop=max(0,w.hop-dt*2.6);
    if((w.lt-=dt)<0){w.lt=.6;w.lamp=lampAt(f.x+f.rx*w.d,f.y+1.6,f.z+f.rz*w.d)}}
}
function poseCrowd(){if(!PROP['~n0'])return;const b=PROP.wbrolly,close=[12,20,30][tier]*(cam.fov<.6?1.5:1);if(b)b.clear();for(let i=0;i<8;i++){PROP['~n'+i].clear();PROP['~f'+i].clear()}
  for(const w of NEARW){const p=at(w.s,w.d,w.cx?w.y*smooth(6.3,6.7,abs(w.d)):w.y).o,am=min(9,round(clamp((w.v||0)/1.5,0,1.7)*5)),row=[p[0],p[1]+sin(w.hop*PI)*.16,p[2],w.psi,8+mod(w.ph,TAU),w.sy+2*am,max(0,w.lamp),w.hue],i=w.who??(w.who=floor(mod(w.hue*97.13+w.ph*.37,1)*8)),N=PROP['~n'+i],F=PROP['~f'+i];if(hypot(p[0]-cam.e[0],p[2]-cam.e[2])<close&&N.n<24)N.push(row);else if(F.n<40)F.push(row);if(b&&w.brolly&&b.n<70)b.push(row)}
  for(let i=0;i<8;i++){PROP['~n'+i].send();PROP['~f'+i].send()}if(b)b.send()}
