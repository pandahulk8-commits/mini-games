'use strict';
// The place: a closed road around a turquoise mountain lake. Lake on the left, slopes on the right.
// Road coordinates: s = metres along the lap, d = metres right of the centre line, e = metres beyond the wall.
const HALF=6.4,RAIL=6.95,WALL=9.1,CHUNKS=56;
let START=.62,MAP=null,PLACES=[],TUN,BR; // MAP = the place you are in; tunnel and bridge in metres
const dent=(t,c,w,a)=>{const d=wrapA(t-c)/w;return a*exp(-d*d)};
const oval=t=>{const c=cos(t)/790,s=sin(t)/500;return 1/sqrt(c*c+s*s)};
// ---------- the shape of each country's road, seen from above ----------
// base = the big outline, wave = slow swings all round, wind = a stretch of left-right-left bends [middle, width, swing, how many, start]
const sup=(t,a,b,n)=>pow(pow(abs(cos(t)/a),n)+pow(abs(sin(t)/b),n),-1/n),stretchR=(f,x,z)=>t=>{const a=cos(t)/x,b=sin(t)/z;return f(atan2(b,a))/hypot(a,b)};
const SHAPE={
  pk:{base:t=>sup(t,800,480,1.8),wave:[[14,3,2]],wind:[[1.55,.62,36,8,.4],[3.1,.5,30,8,1.2],[5.35,.75,36,7.5,2.2]]}, // the Karakoram: three sets of bends
  jp:{base:t=>sup(t,780,440,3),wave:[[8,3,1]],wind:[[4.95,.42,25,11,1.6]]},                                             // fast bay road, tight mountain pass
  us:{base:t=>sup(t,690,420,6)},                                                                                        // city blocks: long straights, four corners
  fr:{base:stretchR(t=>520+88*sin(3*t+2.6),1.30,.98)},                                                                  // three great curves
  ae:{base:t=>sup(t,850,370,4),wave:[[16,3,2.6]],wind:[[5.15,.5,20,6,0]]},                                              // two very long straights
  tr:{base:t=>oval(t)*.95,wave:[[36,2,.4],[30,5,3.4],[14,8,2]]},                                                        // rolling along the shore
  ju:{base:t=>sup(t,640,430,2.2),wave:[[24,3,.9],[17,5,2.1]],wind:[[1.1,.6,24,8,.3],[2.9,.55,26,9,1.1],[4.6,.7,22,8,2.0]]}, // the jungle: always one more bend
  ch:{base:t=>sup(t,760,470,2.3),wave:[[16,3,.2]],wind:[[1.7,.6,30,10,0],[3.45,.5,34,8,.8],[5.4,.75,34,9,1.6]]}         // the pass: bend after bend
};
const shapeR=(q,t)=>{let r=q.base(t);for(const[a,n,p]of q.wave||[])r+=a*sin(n*t+p);for(const[c,w,a,n,p]of q.wind||[]){const d=wrapA(t-c);r+=a*exp(-pow(d/w,4))*sin(n*d+p)}return r};
const radius=t=>SHAPE[MAP.id]?shapeR(SHAPE[MAP.id],t):MAP.radius(t),roadY=t=>MAP.roadY(t),zone=s=>MAP.zone(s),hill=(s,e)=>MAP.hill(s,e),bank=(s,e)=>MAP.bank(s,e);
// ---------- Pakistan: the Karakoram road ----------
const PK={id:'pk',name:'Pakistan',start:.62,tun:[.243,.302],br:[.537,.585],water:0,zebra:-999,show:{s:null,d:.6,a:.66,sway:.40},
  names:['Shahid','Bilal','Zara','Hamza','Ayesha','Usman','Danish','Mahnoor','Faisal','Sana','Imran'],
  traffic:['truck0','rick','van','truck1','chiriya','nawab','truck2','dala','rick','toofan','van','truck0','chiriya','sher']};
PK.radius=t=>oval(t)+34*sin(3*t+2.2)+20*sin(5*t+.6)+9*sin(8*t+1.9)+dent(t,2.35,.16,-62)+dent(t,3.9,.20,58)+dent(t,5.55,.13,-40)+dent(t,1.62,.12,34);
PK.roadY=t=>12.2+3*sin(2*t+1)+1.9*sin(5*t+2)+.8*sin(9*t+.4);
PK.places=[[0,'GULMIT BAZAAR'],[.055,'BAGHICHA'],[.225,'ATTABAD TUNNEL'],[.33,'PASSU CONES'],[.525,'DOSTI PUL'],[.60,'DEODAR JANGAL'],[.80,'PURANA QILA'],[.88,'TRUCK ADDA'],[.945,'GULMIT BAZAAR']];

const T={};
// ---------- a road with no bends and no end ----------
// The same few kilometres of country are built a little more than twice in one straight line. Before you reach the end of what is
// built you are set back by exactly one length (rebase, in game.js). Everything looks the same there, so nobody can tell.
function buildStraight(){
  const S=MAP.straight,ds=T.ds=4,N=T.N=round((S.len+S.back+S.ahead)/ds),A=()=>new Float32Array(N);T.len=T.wrap=S.len;T.tl=N*ds;T.from=S.back;T.raw=true;
  T.dx=cos(S.a);T.dz=-sin(S.a);T.ox=-T.dx*T.tl/2;T.oz=-T.dz*T.tl/2;T.psi=atan2(T.dx,-T.dz);for(const k of['x','y','z','tx','tz','k','b','sl','kw','vp'])T[k]=A();
  for(let i=0;i<N;i++){const s=i*ds;T.x[i]=T.ox+T.dx*s;T.z[i]=T.oz+T.dz*s;T.y[i]=MAP.roadY(s);T.sl[i]=(MAP.roadY(s+2)-MAP.roadY(s-2))/4;T.tx[i]=T.dx;T.tz[i]=T.dz;T.vp[i]=80}
  TUN=[-1e6,-1e6+1];BR=[-1e6,-1e6+1]}
// a place s metres along may stand in the world two or three times: take the one nearest to you
const nearS=s=>{const r=me.s??T.from;return r+mod(s-r+T.wrap/2,T.wrap)-T.wrap/2};
function frStraight(s){if(!T.raw)s=nearS(s);const q=clamp(s,0,T.tl-.01)/T.ds,i=floor(q),j=min(i+1,T.N-1),t=q-i;return{x:T.ox+T.dx*s,y:T.y[i]+(T.y[j]-T.y[i])*t,z:T.oz+T.dz*s,tx:T.dx,tz:T.dz,rx:-T.dz,rz:T.dx,k:0,b:0,sl:T.sl[i]+(T.sl[j]-T.sl[i])*t,psi:T.psi,i}}
// do something at a place, and the very same thing again at every copy of it
function copies(s,f){const keep=seed;let end=keep;for(let q=s,n=0;q<T.tl;q+=T.wrap||1e9,n++){seed=keep;f(q,n);if(!n)end=seed}seed=end}

function buildTrack(){
  if(MAP.straight)return buildStraight();T.wrap=0;T.raw=false;
  const Q=8192,px=[],py=[],pz=[],L=[0];
  for(let i=0;i<=Q;i++){const t=START+i/Q*TAU,r=radius(t);px.push(r*cos(t));pz.push(-r*sin(t));py.push(roadY(t));if(i)L.push(L[i-1]+hypot(px[i]-px[i-1],pz[i]-pz[i-1]))}
  const len=T.len=T.tl=L[Q],N=T.N=round(len/2),ds=T.ds=len/N,A=()=>new Float32Array(N);
  for(const k of['x','y','z','tx','tz','k','b','sl','kw','vp'])T[k]=A();
  for(let i=0,j=0;i<N;i++){const s=i*ds;while(L[j+1]<s)j++;const f=(s-L[j])/(L[j+1]-L[j]);T.x[i]=lerp(px[j],px[j+1],f);T.y[i]=lerp(py[j],py[j+1],f);T.z[i]=lerp(pz[j],pz[j+1],f)}
  const ps=[];
  for(let i=0;i<N;i++){const a=(i+N-1)%N,b=(i+1)%N,x=T.x[b]-T.x[a],z=T.z[b]-T.z[a],l=hypot(x,z);T.tx[i]=x/l;T.tz[i]=z/l;ps.push(atan2(x,-z));T.sl[i]=(T.y[b]-T.y[a])/(2*ds)}
  const raw=ps.map((p,i)=>wrapA(ps[(i+1)%N]-ps[(i+N-1)%N])/(2*ds)),blur=(src,w)=>src.map((_,i)=>{let s=0;for(let j=-w;j<=w;j++)s+=src[(i+j+N)%N];return s/(2*w+1)});
  const k=blur(raw,3),kw=blur(raw,14);
  for(let i=0;i<N;i++){T.k[i]=k[i];T.kw[i]=kw[i];T.b[i]=clamp(-kw[i]*5,-.05,.05)}
  // fastest sensible speed everywhere: limited by the bend, then by braking distance
  for(let i=0;i<N;i++)T.vp[i]=min(80,sqrt(14/max(1e-4,abs(kw[i])*.5+abs(k[i])*.5)));
  for(let p=0;p<2;p++)for(let i=N-1;i>=0;i--)T.vp[i]=min(T.vp[i],sqrt(T.vp[(i+1)%N]**2+2*10*ds));
  TUN=MAP.tun.map(p=>p*len);BR=MAP.br.map(p=>p*len);
}
// the road at distance s: place, direction t, right r, bend k, camber b, slope sl
function fr(s){
  if(T.wrap)return frStraight(s);
  const n=T.N,q=mod(s,T.len)/T.ds,i=floor(q)%n,j=(i+1)%n,t=q-floor(q),L=a=>a[i]+(a[j]-a[i])*t;
  const x=L(T.tx),z=L(T.tz),l=hypot(x,z);
  return{x:L(T.x),y:L(T.y),z:L(T.z),tx:x/l,tz:z/l,rx:-z/l,rz:x/l,k:L(T.k),b:L(T.b),sl:L(T.sl),psi:atan2(x,-z),i};
}
const at=(s,d=0,h=0,turn=0)=>{const f=fr(s),c=cos(turn),q=sin(turn);
  return{o:[f.x+f.rx*d,f.y+f.b*clamp(d,-9,9)+h,f.z+f.rz*d],r:[f.rx*c+f.tx*q,0,f.rz*c+f.tz*q],u:[0,1,0],f:[f.tx*c-f.rx*q,0,f.tz*c-f.rz*q]}};
const loc=(F,x,y,z)=>[F.o[0]+F.r[0]*x+F.u[0]*y+F.f[0]*z,F.o[1]+F.r[1]*x+F.u[1]*y+F.f[1]*z,F.o[2]+F.r[2]*x+F.u[2]*y+F.f[2]*z];

const span=(p,a,b,e=.012)=>smooth(a-e,a+e,p)*(1-smooth(b-e,b+e,p));
const inside=(s,[a,b],e=0)=>{s=mod(s,T.len);return s>a-e&&s<b+e};
PK.zone=s=>{s=mod(s,T.len);const p=s/T.len,w=mod(p+.06,1);return{p,bazaar:span(w,.004,.092,.004),village:span(p,.05,.20),cliff:span(p,.232,.318,.012),
  tun:smooth(TUN[0]+1,TUN[0]+5,s)*(1-smooth(TUN[1]-5,TUN[1]-1,s)),orchard:span(p,.34,.50),bridge:smooth(BR[0]-6,BR[0]+12,s)*(1-smooth(BR[1]-12,BR[1]+6,s)),pine:span(p,.615,.79),adda:span(p,.884,.926,.004)}};

// ground on the right
PK.hill=function(s,e){
  const f=fr(s),z=zone(s),w=smooth(8,60,e),r=hypot(f.x,f.z);
  let dx=lerp(f.rx,f.x/r,w),dz=lerp(f.rz,f.z/r,w);const l=hypot(dx,dz);
  const x=f.x+f.rx*WALL+dx/l*e,q=f.z+f.rz*WALL+dz/l*e,n=fbm(x*.010+3,q*.010+7,4),m=noise(x*.06,q*.06);
  let h=.4+e*lerp(.33,.55,z.cliff)*(1-.35*smooth(140,420,e))+z.cliff*22*smooth(1,16,e)*(.5+n)+(n-.42)*92*smooth(8,170,e)+(m-.5)*3.2*smooth(1,12,e);
  if(z.village+z.orchard>.01){const st=2.6,k=max(h,0)/st,t=(floor(k)+smooth(.70,1,k-floor(k)))*st;h=lerp(h,t*.86,max(z.village,z.orchard)*smooth(5,12,e)*(1-smooth(120,190,e)))}
  const flat=max(z.bazaar,z.adda);if(flat>0)h=lerp(h,.32+max(0,e-30)*.55+(n-.4)*40*smooth(34,120,e),flat);
  if(z.tun>0)h=lerp(h,max(h,11.4+min(e,26)*.8+(m-.4)*5),z.tun);
  let y=f.y+h;if(z.bridge>0)y=lerp(y,-5+max(0,e-165)*.62+(n-.4)*30*smooth(165,260,e),z.bridge);
  return[x,y,q];
};
// ground on the left, down into the lake
PK.bank=function(s,e){
  const f=fr(s),z=zone(s),x=f.x-f.rx*(WALL+e),q=f.z-f.rz*(WALL+e),n=noise(x*.21,q*.21)-.5;
  let y=lerp(f.y-.12,-5,pow(clamp(e/((f.y+5)*1.25)),.92))+n*2.6*smooth(.2,3,e);
  if(z.tun>0){const c=n*5+(noise(x*.05,q*.05)-.4)*12;y=lerp(y,lerp(f.y+11.4+c*smooth(0,6,e),-5,pow(clamp((e-4)/38),1.3)),z.tun)}
  if(z.bridge>0)y=lerp(y,-5,z.bridge);
  return[x,y,q];
}

// ---------- lamps come first, because everything near them is lit by them ----------
const lamps=[],lampCells=new Map(),lampPosts=[];
function placeLamps(){
  lamps.length=lampPosts.length=0;lampCells.clear();const put=(s,d,y,i,far=true)=>{const p=at(s,d,y).o,L=[...p,i,far];lamps.push(L);const k=floor(p[0]/40)+','+floor(p[2]/40);if(!lampCells.has(k))lampCells.set(k,[]);lampCells.get(k).push(L)};
  MAP.lamps(put);
}
PK.lamps=function(put){
  const len=T.len,n=round(len/40);
  for(let i=0;i<n;i++){const s=16+i*len/n,z=zone(s);if(inside(s,TUN,3))continue;lampPosts.push([s,-8.45,1]);put(s,-6.6,6.1,1);if(z.bazaar>.5||z.adda>.5||z.bridge>.5){lampPosts.push([s+20,8.45,-1]);put(s+20,6.6,6.1,1)}}
}
function lampAt(x,y,z){let v=0;const i=floor(x/40),j=floor(z/40);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const c=lampCells.get((i+a)+','+(j+b));if(c)for(const l of c){const dx=x-l[0],dy=y-l[1],dz=z-l[2],q=dx*dx+dz*dz;v+=l[3]/(1+(q+dy*dy*.6)/30)*(1-smooth(900,1500,q))}}return min(1,v*.95)}

// ---------- extrude a cross-section along the road ----------
function sweep(G,s0,s1,step,prof,sc=1,round_=false,lay=0){
  const n=max(1,round((s1-s0)/step)),seg=[];let acc=0;
  for(let j=0;j<prof.length-1;j++){const a=prof[j],b=prof[j+1],dd=b[0]-a[0],dy=b[1]-a[1],l=hypot(dd,dy)||1e-6;seg.push({a,b,n:[-dy/l,dd/l],m:[-dy/l,dd/l],o:[-dy/l,dd/l],v0:acc/sc,v1:(acc+l)/sc});acc+=l}
  if(round_)seg.forEach((q,j)=>{const mx=(p,r)=>{const x=p[0]+r[0],y=p[1]+r[1],l=hypot(x,y)||1;return[x/l,y/l]};if(j)q.m=mx(q.n,seg[j-1].n);if(j<seg.length-1)q.o=mx(q.n,seg[j+1].n)});
  let prev=null;
  for(let i=0;i<=n;i++){
    const s=lerp(s0,s1,i/n),f=fr(s),row=[];if(G.glow)G.lamp=G.glow(s);
    for(const q of seg)for(const e of[0,1]){const p=e?q.b:q.a,m=e?q.o:q.m,x=f.x+f.rx*p[0],y=f.y+f.b*clamp(p[0],-9,9)+p[1],z=f.z+f.rz*p[0];if(p[2]!=null)G.A=p[2];if(!G.glow)G.lamp=lampAt(x,y,z);row.push(G.v(x,y,z,f.rx*m[0],m[1],f.rz*m[0],s/sc,-(e?q.v1:q.v0)))}
    if(prev){G.at(lerp(s0,s1,(i-.5)/n),lay);for(let j=0;j<seg.length;j++)G.quad(prev[2*j],prev[2*j+1],row[2*j+1],row[2*j])}
    prev=row;
  }
}
const art=(G,F,name,x0,x1,y0,y1,z,back=0,col=[255,255,255],flag=1,rough=.45)=>{const u=ART[name];G.mat(0,col,rough,0,flag);
  G.face(loc(F,x0,y0,z),loc(F,x1,y0,z),loc(F,x1,y1,z),loc(F,x0,y1,z),u);if(back)G.face(loc(F,x1,y0,z+back),loc(F,x0,y0,z+back),loc(F,x0,y1,z+back),loc(F,x1,y1,z+back),u)};
const PAINTED={white:[238,234,224],cream:[232,216,184],green:[36,120,74],iron:[52,55,58],steel:[176,182,186],gold:[222,170,70],turq:[24,150,152]};

// flat wall with an arched doorway: outline points against a rectangle
function archWall(G,F,r,sp,ry,w0,w1,top,z,sc,n=18){
  const p=i=>{const a=PI*(1-i/n);return[r*cos(a),sp+ry*sin(a)]},N=F.f.map(v=>v*sign(z||1));const V=(x,y)=>G.v(...loc(F,x,y,z),...N,x/sc,-y/sc);
  for(let i=0;i<n;i++){const a=p(i),b=p(i+1);G.quad(V(a[0],a[1]),V(b[0],b[1]),V(b[0],top),V(a[0],top))}
  G.quad(V(w0,-3),V(-r,-3),V(-r,top),V(w0,top));G.quad(V(r,-3),V(w1,-3),V(w1,top),V(r,top));
}
function archInside(G,F,r,sp,ry,z0,z1,sc,n=18){const p=i=>{const a=PI*(1-i/n);return[r*cos(a),sp+ry*sin(a),cos(a),sin(a)]};
  for(let i=0;i<n;i++){const a=p(i),b=p(i+1);G.quad(...[[a,z0],[a,z1],[b,z1],[b,z0]].map(([q,z],k)=>G.v(...loc(F,q[0],q[1],z),-F.r[0]*q[2],-q[3],-F.r[2]*q[2],z/sc,(i+(k>1))*.4)))}
  for(const s of[-1,1])G.quad(...[[z0,0],[z1,0],[z1,sp],[z0,sp]].map(([z,y])=>G.v(...loc(F,s*r,y,z),-F.r[0]*s,0,-F.r[2]*s,z/sc,-y/sc)))}

function gantry(G,s=6){
  const F=at(s);G.at(s,0);G.mat(M.plain,PAINTED.steel,.4,.8);
  for(const x of[-8.2,8.2]){for(const a of[-.35,.35])for(const b of[-.35,.35])G.box(F,x+a-.06,x+a+.06,0,8.6,b-.06,b+.06);for(let y=.6;y<8.4;y+=.9)for(const b of[-.35,.35])G.box(F,x-.35,x+.35,y-.035,y+.035,b-.03,b+.03)}
  for(const y of[6.4,8.5])for(const b of[-.35,.35])G.box(F,-8.2,8.2,y-.07,y+.07,b-.07,b+.07);
  G.mat(M.plain,[20,24,24],.5);G.box(F,-7.7,7.7,6.5,8.4,-.4,.4);art(G,F,'gantry',-7.6,7.6,6.55,8.35,-.43,.86,[255,255,255],6);
  G.mat(0,[255,244,214],.5,0,3);for(let x=-7.2;x<7.5;x+=1.2)G.box(F,x-.09,x+.09,6.36,6.46,-.52,-.42);
}
function gate(G){
  const s=178,F=at(s);G.at(s,0);const r=7.6,sp=4.6,ry=3.7,top=11,Z=1.5;
  for(const z of[-Z,Z]){G.mat(M.wall,[255,240,214],.9);archWall(G,F,r,sp,ry,-9.6,9.6,top,z,2.4)}
  G.mat(M.wall,[230,214,190],.9);archInside(G,F,r,sp,ry,-Z,Z,2.4);
  // tiled bands and name
  G.mat(M.kashi,[255,255,255],.2);for(const sd of[-1,1]){for(let i=0;i<20;i++){const a=PI*(1-i/20),b=PI*(1-(i+1)/20),k=1.10,q=(t,m)=>loc(F,r*cos(t)*m,sp+ry*sin(t)*(m*1.05-.05),sd*(Z+.07));const N=F.f.map(v=>v*sd);G.quad(...[[a,1],[b,1],[b,k],[a,k]].map(([t,m])=>G.v(...q(t,m),...N,i*.5+(t===b?.5:0),m===1?0:.5)))}}
  G.box(F,-9.6,9.6,top,top+.9,-Z-.2,Z+.2,1.6);
  art(G,F,'gate',-6.4,6.4,9.55,10.75,-Z-.10,2*Z+.2);
  G.mat(M.wall,[255,240,214],.9);for(let x=-9.4;x<9;x+=1.7)for(const z of[-Z-.1,Z-.4])G.box(F,x,x+1,top+.9,top+1.9,z,z+.5,2);
  // towers
  for(const sd of[-1,1]){const cx=sd*11.4;G.mat(M.wall,[255,240,214],.9);G.lathe(F,cx,0,[[2.5,-12],[2.35,0],[2.1,12.6]],18,2.2);G.mat(M.kashi,[255,255,255],.2);G.lathe(F,cx,0,[[2.16,8.2],[2.14,9.8]],18,1.6);G.mat(M.wall,[240,226,200],.9);G.lathe(F,cx,0,[[2.1,12.6],[2.55,13.0],[2.55,13.6],[2.2,13.6]],18,2,true);
    for(let i=0;i<9;i++){const a=i/9*TAU,E={o:loc(F,cx+cos(a)*2.3,0,sin(a)*2.3),r:F.r,u:F.u,f:F.f};G.box(E,-.35,.35,13.6,14.5,-.35,.35,2)}
    G.mat(M.plain,PAINTED.turq,.22);G.lathe(F,cx,0,[[1.7,13.6],[1.75,14.3],[1.95,15.1],[1.75,16],[1.1,16.9],[.35,17.6],[.08,18.1]],18);G.mat(M.plain,PAINTED.gold,.25,.95);G.lathe(F,cx,0,[[.09,18],[.24,18.3],[.08,18.6],[.03,19.6]],8);
    if(sd<0){for(const z of[-1,1]){const u=ART.clock;G.mat(M.plain,[90,60,34],.6);G.box(F,cx-1.45,cx+1.45,4.4,7.3,min(z*2,z*2.45),max(z*2,z*2.45));G.mat(0,[255,255,255],.4,0,1);const x0=cx+z*1.3,x1=cx-z*1.3;G.face(loc(F,x0,4.55,z*2.47),loc(F,x1,4.55,z*2.47),loc(F,x1,7.15,z*2.47),loc(F,x0,7.15,z*2.47),u)}}}
  for(const x of[-6.4,6.4]){G.mat(0,[255,214,140],.5,0,2);G.lathe(F,x,0,[[.02,5.0],[.24,5.1],[.26,5.5],[.02,5.7]],8)}
}
function tunnel(G,o={band:M.kashi,face:M.wall,side:M.conc}){
  // a dark tunnel drawn by its lights: a long white line down each wall and short ones along the middle of the roof
  const[a,b]=TUN,P6=6;G.glow=s=>.80+.20*cos(TAU*(s-a)/P6);const Y=4.05,side=k=>{const w=[[8.35,.1,.20],[8.35,1.2,.26],[8.35,2.4,.42],[8.35,3.4,.80],[8.35,Y,1],[8.35,4.7,.72]];return k>0?w:w.map(p=>[-p[0],p[1],p[2]]).reverse()};
  G.mat(M.conc,[112,120,132],.62,0,4);for(const k of[1,-1])sweep(G,a,b,2.25,side(k),3);
  G.mat(M.conc,[44,48,54],.8,0,4);sweep(G,a,b,2.25,[[8.35,4.7,.62],[7.9,5.3,.34],[7.1,5.9,.20],[5.4,6.8,.12],[2.4,7.6,.16],[-2.4,7.6,.16],[-5.4,6.8,.12],[-7.1,5.9,.20],[-7.9,5.3,.34],[-8.35,4.7,.62]],4,true);
  G.mat(M.conc,[104,108,114],.8,0,4);G.A=.5;for(const d of[-1,1])sweep(G,a,b,2.25,d<0?[[-8.35,.16],[-6.62,.16],[-6.4,0]]:[[6.4,0],[6.62,.16],[8.35,.16]],2);
  // pipes, a cable tray, the steel rail, and dark beams under the roof
  const tube=(d,y,r,A)=>{const p=[];for(let i=0;i<=6;i++){const t=i/6*TAU;p.push([d-cos(t)*r*sign(d),y+sin(t)*r,A])}sweep(G,a,b,4,d>0?p.reverse():p,1,true)};
  G.mat(0,[126,134,146],.32,.6,4);for(const k of[-1,1]){tube(k*8.18,3.28,.085,.8);tube(k*8.20,3.02,.055,.7);tube(k*8.18,1.55,.07,.4)}
  G.mat(0,[150,158,170],.35,.6,4);G.A=.34;const beam=[[7.03,.42],[6.95,.46],[6.95,.53],[7.03,.575],[7.03,.62],[6.95,.665],[6.95,.735],[7.03,.775]];sweep(G,a,b,4,beam,1,true);sweep(G,a,b,4,beam.map(p=>[-p[0],p[1]]).reverse(),1,true);
  G.mat(0,[20,22,25],.7,.1,4);G.A=.35;for(const k of[-1,1]){const x=k*5.0,q=[[x-.34,7.0],[x-.34,6.25],[x+.34,6.25],[x+.34,7.0]];sweep(G,a,b,4,q,1);sweep(G,a,b,4,q.slice().reverse(),1)}
  G.glow=null;
  for(let s=a+1.5,i=0;s<b-1;s+=P6/2,i++){const F=at(s);G.at(s,0);G.lamp=.9;if(i%3===0)for(const k of[-1,1]){G.mat(M.conc,[96,104,116],.7,0,4);G.A=.55;G.box(F,min(k*7.98,k*8.4),max(k*7.98,k*8.4),.1,4.9,-.34,.34,2,false)}}
  for(let s=a+P6/2;s<b-1;s+=P6){const F=at(s);G.at(s,0);G.lamp=0;for(const k of[-1,1]){G.mat(0,[26,28,32],.5,.3);G.box(F,min(k*7.98,k*8.3),max(k*7.98,k*8.3),Y-.13,Y+.13,-2.72,2.72);G.mat(0,[232,242,255],.5,0,3);G.box(F,min(k*7.90,k*7.99),max(k*7.90,k*7.99),Y-.065,Y+.065,-2.60,2.60)}
    G.mat(0,[26,28,32],.5,.3);G.box(F,-.17,.17,7.40,7.62,-.95,.95);G.mat(0,[232,242,255],.5,0,3);G.box(F,-.075,.075,7.34,7.41,-.85,.85)}
  G.lamp=0;G.A=1;
  for(const[s,z]of[[a,-1],[b,1]]){const F=at(s);G.at(s,0);G.mat(o.face,[236,226,206],.9);archWall(G,F,8.35,3.2,4.45,-18,18,13.6,z*.5,2.6);
    G.mat(o.band,[255,255,255],.2);G.box(F,-18,18,12.2,13.2,z>0?.4:-.72,z>0?.72:-.4,1.9);G.mat(M.conc,[220,214,200],.8);G.box(F,-18.3,18.3,13.6,14.2,-.9,.9,3);
    for(let i=0;i<16;i++){const t0=PI*(1-i/16),t1=PI*(1-(i+1)/16),q=(t,m)=>loc(F,8.35*cos(t)*m,3.2+4.45*sin(t)*(m*1.1-.1),z*.62);G.quad(...[[t0,1],[t1,1],[t1,1.11],[t0,1.11]].map(([t,m])=>G.v(...q(t,m),...F.f.map(v=>v*z),i,m)))}
    for(const x of[-13,13])G.box(F,x-.9,x+.9,-3,13.6,z>0?.4:-1.1,z>0?1.1:-.4,3);
    art(G,F,'tunnel',z<0?-5:5,z<0?5:-5,8.8,10,z*.66)}
}
function bridge(G){
  const[a,b]=BR,n=3,L=(b-a)/n,green=[30,112,70];
  G.mat(M.conc,[214,210,200],.8);G.A=.9;sweep(G,a-8,b+8,6,[[8.95,.2],[8.95,-1.25]],3);sweep(G,a-8,b+8,6,[[-8.95,-1.25],[-8.95,.2]],3);G.A=.4;sweep(G,a-8,b+8,6,[[8.95,-1.25],[-8.95,-1.25]],3);
  for(let i=0;i<=n;i++){const s=a+i*L,F=at(s);G.at(s,0);G.mat(M.conc,[206,200,188],.85);G.box(F,-7,7,-26,-1.2,-1.5,1.5,3);G.box(F,-9.2,9.2,-2.6,-1.1,-1.9,1.9,3)}
  for(let i=0;i<n;i++)for(const d of[-9.25,9.25]){const s0=a+i*L,m=18,Y=u=>1.2+13.8*(1-(u*2-1)**2);
    for(let k=0;k<m;k++){const u=k/m,v=(k+1)/m,p=at(s0+u*L,d,Y(u)).o,q=at(s0+v*L,d,Y(v)).o,f=V3.norm(V3.sub(q,p)),r=V3.norm(V3.cross(f,[0,1,0])),up=V3.cross(r,f),len=hypot(...V3.sub(q,p));G.at(s0+u*L,0);G.lamp=lampAt(...p);
      G.mat(M.plain,green,.42,.2);G.box({o:p,r,u:up,f},-.28,.28,-.45,.45,-.05,len+.05);
      G.mat(M.plain,[236,236,228],.4,.2);if(k%2===0&&k){const h=Y(u);G.box(at(s0+u*L,d),-.05,.05,.2,h-.4,-.05,.05)}
      if(d<0&&k>=5&&k<=13&&k%2){const h=Y(u);G.mat(M.plain,green,.42,.2);G.box(at(s0+u*L),-9.2,9.2,h-.2,h+.2,-.16,.16)}}}
  G.lamp=0;
}
function shop(G,s,i,two){ // one bazaar unit
  const e=2.6,F=at(s,WALL+e,.32),w=5.6,l=rr(6,8);G.at(s,0);G.lamp=.55;F.f=F.f.map(v=>-v);F.r=F.r.map(v=>-v); // local z runs back along the road, x toward it
  const K={o:F.o,r:F.f,u:F.u,f:F.r.map(v=>-v)}; // x along the road, z away from it
  const tint=pick([[236,220,186],[206,224,226],[238,206,170],[226,228,206],[232,196,176],[244,238,226]]),h=3.5,H=two?6.9:3.9;
  G.mat(M.mud,tint,.9);G.box(K,0,w,2.75,H,0,l,2.6);G.box(K,0,.28,0,3,0,l,2.6);G.box(K,w-.28,w,0,3,0,l,2.6);G.box(K,0,w,0,2.8,l-.3,l,2.6);
  const shut=rnd()<.22;art(G,K,shut?'shutter':'open',.28,w-.28,.1,2.75,shut?.12:1.1,0,shut?pick([[90,150,140],[170,90,70],[110,130,170]]):[255,255,255],shut?1:6);
  G.mat(M.pave,[220,214,204],.8);G.box(K,-.1,w+.1,-.3,.12,-1.1,1.1,1.5);
  if(!shut){G.mat(M.wood,[230,200,170],.7);G.box(K,.5,w-.5,.1,.85,.4,.95,1.2);for(let q=0;q<7;q++){G.mat(0,pick([[222,120,40],[196,40,36],[120,170,60],[236,190,70],[150,90,50]]),.6);const x=.8+q*.6;G.lathe(K,x,.68,[[.24,.85],[.2,1],[0,1.12]],6)}}
  const B={...K,u:V3.norm(V3.add([0,1,0],K.f,-.16))};art(G,B,'shop'+i,.1,w-.1,2.95,4.0,-.16,0,[255,255,255],10);
  G.mat(M.iron,pick([[200,206,206],[150,90,70],[90,140,150]]),.5,.6);{const A=loc(K,-.1,2.85,-1.9),C=loc(K,w+.1,2.85,-1.9),D=loc(K,w+.1,3.0,0),E=loc(K,-.1,3.0,0);G.face(A,C,D,E,[0,1,2,0])}
  if(two){for(const x of[1.1,3.5]){G.mat(M.wood,[210,180,150],.7);G.box(K,x-.12,x+1.12,4.4,6.0,-.06,.05,1);art(G,K,'open',x,x+1,4.55,5.85,-.08,0,[150,150,160],6)}G.mat(M.wood,[220,190,160],.7);G.box(K,0,w,6.75,7,-.7,l,1.4)}
  else{G.mat(M.conc,[220,214,204],.8);G.box(K,-.05,w+.05,3.9,4.25,-.1,.15,2)}
  G.mat(M.roof,[230,220,205],.95);const y=H+.02;G.quad(...[[0,0],[w,0],[w,l],[0,l]].map(([x,z])=>G.v(...loc(K,x,y,z),0,1,0,x/5,z/5)));G.lamp=0;
}
function mosque(G,s,e){
  const p=hill(s,e),F0=at(s),F={o:[p[0],p[1]-.1,p[2]],r:F0.f,u:[0,1,0],f:F0.r};G.at(s,0);G.lamp=.35; // z points away from the road
  const w=[250,247,240];G.mat(M.conc,w,.75);G.box(F,-9,9,-3,.6,-2,13,3);G.mat(M.mud,w,.85);G.box(F,-8,8,.6,6.2,2,12,3);
  G.mat(M.mud,w,.85);for(let i=-2;i<=2;i++){const E={...F,o:loc(F,i*3.2,0,0)};archWall(G,E,1.15,2.6,1.25,-1.6,1.6,5.2,-.02,2);G.mat(M.kashi,[255,255,255],.2);G.box(E,-1.6,1.6,5.2,6.3,-.25,2.1,1.1);G.mat(M.mud,w,.85)}
  G.mat(M.plain,[26,34,34],.5);G.box(F,-7.9,7.9,.6,4.6,1.7,1.8);G.mat(M.plain,PAINTED.turq,.2);
  const dome=(x,z,y,r)=>{G.mat(M.kashi,[255,255,255],.2);G.lathe(F,x,z,[[r,y],[r,y+r*.35]],20,1.2);G.mat(M.plain,PAINTED.turq,.18);G.lathe(F,x,z,[[r*.98,y+r*.35],[r*1.1,y+r*.75],[r*1.02,y+r*1.15],[r*.72,y+r*1.55],[r*.34,y+r*1.82],[r*.06,y+r*2.05]],22);G.mat(M.plain,PAINTED.gold,.22,.95);G.lathe(F,x,z,[[r*.07,y+r*2],[r*.12,y+r*2.12],[r*.05,y+r*2.24],[.02,y+r*2.7]],8)};
  dome(0,7,6.2,3.1);dome(-5.4,6,6.2,1.5);dome(5.4,6,6.2,1.5);
  for(const x of[-8.8,8.8]){G.mat(M.mud,w,.8);G.lathe(F,x,1,[[1.05,-3],[1.0,5],[.86,14.2]],12,2);for(const y of[7,14]){G.mat(M.kashi,[255,255,255],.2);G.lathe(F,x,1,[[.92,y-.7],[1.4,y],[1.4,y+.7],[1.3,y+.7]],12,1,true)}G.mat(M.mud,w,.8);G.lathe(F,x,1,[[.62,14],[.62,17]],10,2);G.mat(M.plain,PAINTED.turq,.18);G.lathe(F,x,1,[[.86,17],[.95,17.5],[.7,18.3],[.25,19],[.04,19.6]],12);G.mat(0,[190,255,190],.5,0,2);G.lathe(F,x,1,[[1.42,14.72],[1.42,14.82]],12)}
  G.lamp=0;
}
function house(G,s,e,w,l,fl){
  const p=hill(s,e),F=at(s,0,0,rr(-.12,.12));F.o=[p[0],p[1]+.3,p[2]];G.at(s,0);G.lamp=e<16?lampAt(...F.o)*.8:.06;const H=fl*3.1,t=rr(.86,1.08);
  G.mat(M.wall,[230,218,196],.9);G.box(F,-.2,w+.2,-6,.05,-.2,l+.2,2.2);G.mat(rnd()<.35?M.mud:M.house,[250*t,242*t,226*t],.9);G.box(F,0,w,0,H,0,l,3.1,false);
  G.mat(M.wood,[210,180,150],.8);G.box(F,-.35,w+.35,H,H+.32,-.35,l+.35,1.6);G.mat(M.roof,[250,240,224],.95);G.box(F,-.1,w+.1,H+.3,H+.5,-.1,l+.1,4.2,false);
  if(rnd()<.6){G.mat(M.wood,[200,165,130],.8);const x=rr(0,w-2);G.box(F,x,x+2,H-2.4,H-2.2,-1.1,0,1);for(let q=0;q<=6;q++)G.box(F,x+q/6*1.95,x+q/6*1.95+.05,H-2.2,H-1.4,-1.1,-1.05,1)}
  if(rnd()<.4){G.mat(0,pick([[214,60,50],[60,120,180],[240,240,236],[230,170,50]]),.9);G.box(F,.2,w-.4,H+1.5,H+1.52,l*.5,l*.5+.03);for(let q=0;q<5;q++){G.mat(0,pick([[214,60,50],[60,120,180],[240,240,236],[230,170,50]]),.9);const x=.5+q*(w-1)/5;G.box(F,x,x+.6,H+.7,H+1.5,l*.5,l*.5+.03)}}
  G.lamp=0;
}
function fort(G){
  const s=.848*T.len,p=hill(s,74),f=at(s,0,0,-.5),F={o:[p[0],p[1]-2,p[2]],r:f.f,u:[0,1,0],f:f.r};G.at(s,0);const w=[248,240,224];
  const block=(x0,x1,y0,y1,z0,z1)=>{G.mat(M.mud,w,.9);G.box(F,x0,x1,y0,y1,z0,z1,3);G.mat(M.wood,[190,150,115],.8);for(const y of[y0+(y1-y0)*.5,y1-.5])G.box(F,x0-.14,x1+.14,y,y+.4,z0-.14,z1+.14,1.5);
    for(let x=x0+1.5;x<x1-1.4;x+=3){for(let y=y0+1.4;y<y1-2;y+=3.4){G.mat(M.wood,[180,140,105],.8);G.box(F,x-.15,x+1.15,y-.15,y+1.6,z0-.12,z0,1);G.mat(0,[255,196,110],.4,0,5);G.box(F,x,x+1,y,y+1.45,z0-.15,z0-.1)}}G.mat(M.roof,[250,240,224],.95);G.box(F,x0+.2,x1-.2,y1,y1+.25,z0+.2,z1-.2,5,false)};
  G.mat(M.wall,[236,224,200],.9);G.box(F,-22,22,-16,3,-5,20,3);block(-20,-6,3,12,-2,16);block(-6,9,3,16,0,16);block(9,20,3,11,-3,14);block(-3,7,16,21,4,14);
  G.mat(M.wood,[200,160,125],.75);G.box(F,-5,8,9.6,9.9,-1.8,0,1.2);for(let x=-5;x<=8;x+=1.3)G.box(F,x-.07,x+.07,9.9,12.4,-1.8,-1.66,1);G.box(F,-5.2,8.2,12.4,12.7,-2,0,1.2);G.box(F,-5,8,9.9,10.8,-1.75,-1.7,1.2);
  G.mat(M.wall,[236,224,200],.9);G.lathe(F,-21,-4,[[3,-14],[2.7,3],[2.4,13]],14,2.6);G.lathe(F,21,-4,[[3,-14],[2.7,3],[2.4,10]],14,2.6);G.mat(M.plain,PAINTED.steel,.4,.6);G.box(F,1.9,2.02,21,29,8,8.12);art(G,F,'flag',2.02,6.4,26,28.9,8.06,0,[255,255,255],7);
}
const PKPARK=[];PK.parked=()=>PKPARK;
function truckAdda(G){
  PKPARK.length=0;
  const a=.886*T.len,b=.924*T.len,s=(a+b)/2,F0=at(s,WALL+15,.32),F={o:F0.o,r:F0.f,u:[0,1,0],f:F0.r};G.at(s,0);G.lamp=.5;
  G.mat(M.mud,[238,214,172],.9);G.box(F,-13,13,0,4.2,0,9,2.8);G.mat(M.iron,[90,160,150],.5,.5);{const q=(x,y,z)=>loc(F,x,y,z);G.face(q(-14,3.4,-5),q(14,3.4,-5),q(14,4.5,0),q(-14,4.5,0),[0,2,9,0])}
  G.mat(M.wood,[200,165,130],.8);for(let x=-13;x<=13;x+=5.2)G.box(F,x-.1,x+.1,0,3.5,-4.8,-4.6,1);
  for(let i=0;i<4;i++)art(G,F,i%2?'open':'open',-12+i*6.2,-7+i*6.2,.4,3,-.05,0,[255,255,255],6);art(G,F,'shop0',-6,6,4.4,6.6,-.3,0,[255,255,255],10);G.mat(M.wood,[180,150,120],.8);G.box(F,-6,6,4.3,6.7,-.25,-.1,2);
  for(let i=0;i<9;i++){const x=-11+i*2.7,z=-8.6+(i%2)*2.4;G.mat(M.wood,[190,150,110],.8);for(const c of[-.9,.9])for(const d of[-.42,.42])G.box(F,x+c-.04,x+c+.04,0,.48,z+d-.04,z+d+.04);G.mat(0,pick([[196,50,44],[226,186,96],[60,120,90]]),.9);G.box(F,x-.95,x+.95,.42,.5,z-.48,z+.48)}
  G.mat(0,[255,220,150],.5,0,2);for(let k=0;k<3;k++)for(let i=0;i<26;i++){const u=i/25,x=lerp(-14,14,u),y=4.6-1.1*sin(u*PI*2%PI)*.8;G.box(F,x-.05,x+.05,y-.05,y+.05,-6-k*3.4-.05,-6-k*3.4+.05)}
  for(let i=0;i<7;i++){const q=a+12+i*(b-a-24)/6;if(abs(q-s)<17)continue;PKPARK.push([q,WALL+rr(7,9),rr(-.2,.2)+(i%2?PI/2:0),'truck'+i%3])}
  PKPARK.push([a+20,WALL+3.4,0,'rick'],[a+26,WALL+3.6,.1,'rick'],[b-12,WALL+4,PI,'van']);G.lamp=0;
}
function boat(G,x,z,a,k){
  const c=cos(a),q=sin(a),F={o:[x,0,z],r:[c*k,0,q*k],u:[0,k,0],f:[q*k,0,-c*k]},L=(x,y,z)=>loc(F,x,y,z);G.use('boats');const col=pick([[214,44,40],[20,110,190],[240,180,40],[30,140,80]]);
  const h=[[0,.95,4],[1.05,.7,1.4],[1.05,.62,-2.8],[-1.05,.62,-2.8],[-1.05,.7,1.4]],b=[[0,-.2,3],[.6,-.3,.8],[.6,-.3,-2.6],[-.6,-.3,-2.6],[-.6,-.3,.8]];
  G.mat(0,col,.35);for(let i=0;i<5;i++){const j=(i+1)%5;G.face(L(...b[i]),L(...b[j]),L(...h[j]),L(...h[i]))}
  G.mat(M.wood,[210,170,130],.7);G.quad(...[h[1],h[2],h[3],h[4]].map(p=>G.v(...L(p[0],p[1]-.15,p[2]),0,1,0,p[0],p[2])));G.mat(0,[240,236,226],.6);for(const X of[-.85,.85])for(const Z of[.9,-2.3])G.box(F,X-.04,X+.04,.6,2.3,Z-.04,Z+.04);
  G.mat(0,mixc(col,[255,255,255],.75),.7);G.box(F,-1.1,1.1,2.3,2.4,-2.6,1.2);art(G,F,'fringe',1.1,-1.1,2.0,2.32,1.22,-3.84);G.mat(0,[255,122,20],.8);for(const Z of[.2,-1,-2])G.box(F,-.7,.7,.7,1.1,Z-.2,Z+.2);
}

// ---------- everything solid beside the road ----------
PK.build=function(){
  const G=new Geo(),len=T.len,CH=len/CHUNKS;G.at=(s,l)=>G.use((floor(mod(s,len)/CH)%CHUNKS)+'|'+(l||0));
  const open=[[TUN[1],BR[0]-8],[BR[1]+8,len+TUN[0]]],dry=[[TUN[1],len+TUN[0]]],pale=[226,220,208];
  for(const[a,b]of dry){
    G.mat(M.conc,[214,208,196],.85);G.A=1;sweep(G,a,b,4,[[8.6,.16],[9.4,.12],[9.4,-.9]],2);G.mat(M.pave,[232,226,214],.8);sweep(G,a,b,4,[[-8.6,.16],[-6.66,.16]],1.9);sweep(G,a,b,4,[[6.66,.16],[8.6,.16]],1.9);
    G.mat(M.conc,[236,232,222],.75);sweep(G,a,b,4,[[-6.66,.16],[-6.44,.16],[-6.4,0]],1.4);sweep(G,a,b,4,[[6.4,0],[6.44,.16],[6.66,.16]],1.4);
    const beam=[[7.03,.42],[6.95,.46],[6.95,.53],[7.03,.575],[7.03,.62],[6.95,.665],[6.95,.735],[7.03,.775]];
    G.mat(0,[198,202,206],.3,.9);sweep(G,a,b,4,beam.map(p=>[-p[0],p[1]]).reverse(),1,true);
    for(const[p,q]of[[.035,.884],[.926,.94]])for(const[u,v]of p<.2?[[p*len,TUN[0]],[TUN[1],q*len]]:[[p*len,q*len]])sweep(G,u,v,4,beam,1,true)}
  for(const[a,b]of open){
    G.mat(M.wall,[226,216,198],.9);G.A=.8;sweep(G,a,b,4,[[-9.15,-1.2],[-9.15,.30]],2);G.A=1;G.mat(M.conc,pale,.85);sweep(G,a,b,4,[[-9.22,.2],[-9.22,.36],[-8.68,.36],[-8.68,.16]],2);
    for(const[u,v]of a>TUN[1]+9?[[a,.884*len],[.926*len,.94*len],[.032*len+len,b]]:[[a,b]]){G.mat(M.wall,[226,216,198],.9);G.A=.8;sweep(G,u,v,4,[[8.6,.16],[8.6,1.05]],2);G.mat(M.conc,pale,.85);G.A=1;sweep(G,u,v,4,[[8.52,1.05],[8.52,1.2],[9.2,1.2],[9.2,-.6]],2)}}
  G.mat(0,PAINTED.iron,.4,.6);sweep(G,TUN[1],len+TUN[0],4,[[-8.99,1.52],[-8.99,1.6],[-8.91,1.6],[-8.91,1.52]],1);sweep(G,BR[0]-8,BR[1]+8,4,[[8.91,1.52],[8.91,1.6],[8.99,1.6],[8.99,1.52]],1);
  gantry(G);gate(G);tunnel(G);bridge(G);mosque(G,104,9);fort(G);truckAdda(G);
  for(let s=-.052*len,i=0;s<.027*len;s+=5.9,i++){if(s>78&&s<130)continue;shop(G,s,i%SHOPS.length,rnd()<.55)}
  for(let s=-.050*len;s<.030*len;){const w=rr(9.5,13);if(s+w>66&&s<140){s+=8;continue}modular(G,s+w,1,w-.3,floor(rr(3,6)),rr(12.5,15),{low:1,h:-.2});s+=w+rr(1,5)}
  for(let s=.056*len;s<.2*len;s+=rr(12,19)){house(G,s,rr(2.5,7),rr(6,9),rr(6,10),pick([1,2,2]))}
  for(let s=.05*len;s<.21*len;s+=rr(15,26))house(G,s,rr(24,60),rr(6,10),rr(6,10),pick([1,2,2,3]));
  for(let s=.06*len;s<.2*len;s+=rr(24,42))house(G,s,rr(66,110),rr(6,10),rr(6,10),pick([1,2]));
  for(let s=.35*len;s<.5*len;s+=rr(40,80))house(G,s,rr(14,60),rr(6,9),rr(6,9),pick([1,2]));
  for(let s=.8*len;s<.88*len;s+=rr(16,30))house(G,s,rr(5,40),rr(6,9),rr(6,9),pick([1,2]));
  // name boards on poles
  [[.045,4],[.215,0],[.325,1],[.43,3],[.60,2],[.72,1],[.82,4],[.94,3]].forEach(([p,i])=>{const s=p*len,F=at(s,7.75,.16);G.at(s,1);G.lamp=.3;G.mat(0,PAINTED.steel,.4,.7);for(const x of[-1.1,1.1])G.box(F,x-.05,x+.05,0,3.7,.05,.15);G.box(F,-1.5,1.5,2.55,3.5,0,.05);art(G,F,'road'+i,-1.46,1.46,2.58,3.47,-.02);G.lamp=0});
  // wires between the electric poles
  G.mat(0,[26,26,28],.6);
  for(const[a,b]of poleRuns())for(let s=a;s<b-40;s+=44)for(const h of[7.6,8.1]){let pr=null;for(let i=0;i<=8;i++){const u=i/8,p=at(s+u*44,WALL+1.2,h-1.1*4*u*(1-u)).o,row=[G.v(p[0],p[1]-.02,p[2],0,1,0),G.v(p[0],p[1]+.02,p[2],0,1,0)];if(pr){G.at(s+u*44,2);G.quad(pr[0],pr[1],row[1],row[0])}pr=row}}
  for(let i=0;i<22;i++){const t=START+(.03+.93*rnd())*TAU,r=radius(t)-rr(34,250);boat(G,cos(t)*r,-sin(t)*r,rnd()*TAU,rr(1,1.4))}
  for(let i=0;i<7;i++){const f=fr(210+i*7),e=30+(i%2)*3;boat(G,f.x-f.rx*(WALL+e),f.z-f.rz*(WALL+e),f.psi+1.3,1.15)}
  { // jetty
    const F=at(226,-WALL-16,0);F.o[1]=1;G.at(226,0);G.mat(M.wood,[210,180,150],.8);G.box(F,-22,2,0,.22,-1.4,1.4,1.4);for(let x=-21;x<2;x+=3)for(const z of[-1.3,1.3])G.box(F,x-.1,x+.1,-5,1.1,z-.1,z+.1,1)}
  return G.build();
};
const poleRuns=()=>[[.045*T.len,.215*T.len],[.34*T.len,.51*T.len],[.80*T.len,.88*T.len]];

// ---------- things that repeat: one mesh each, copied by the graphics chip ----------
const PROP={};
function buildProps(){
  const len=T.tl;for(const k in PROP)delete PROP[k];
  const make=(name,far,draw)=>{if(name==='person'){const c=new Copies(folkMesh(folk()[MAP.id==='pk'?6:0],MAP.id==='pk'?6:0,{lo:1,hue:1}),2);c.far=far;PROP[name]=c;return c}if(name==='brolly')brollyDraw=draw;const G=new Geo();draw(G);const c=new Copies(G.build(),2);c.far=far;PROP[name]=c;return c};
  const put=(c,s,d,h=0,turn=0,sx=1,sy=1,seed=rnd())=>{const A=abs(d);if(c===PROP.person&&A>7.2&&A<9.1){addWalker(s,d,h,turn,sy,seed);return}if(c===PROP.brolly){if(WALK.length)WALK.at(-1).brolly=1;return}if(A>7.25&&A<9.2&&c!==PROP.bars&&c!==PROP.person)addOb(s,d,c===PROP.bench?.62:.26);const F=at(s,d,h),f=fr(s);c.add(mod(s,len),[...F.o,f.psi+turn,sx,sy,lampAt(F.o[0],F.o[1]+1.5,F.o[2]),seed])};
  const putE=(c,p,s,turn,sx,sy,seed=rnd())=>c.add(mod(s,len),[...p,turn,sx,sy,lampAt(p[0],p[1]+1.5,p[2]),seed]);
  pickSignals();MAP.props(make,put,putE);boulders(make,putE);sigProps(make,put);
}
PK.props=function(make,put,putE){
  const len=T.len,O={o:[0,0,0],r:[1,0,0],u:[0,1,0],f:[0,0,1]};
  let c=make('post',260,G=>{G.mat(0,[140,144,146],.45,.8);G.box(O,-.06,.06,0,.8,-.05,.05,1,false);G.mat(0,[238,238,230],.5);G.box(O,-.05,.05,.8,1.06,-.03,.03,1,false);G.mat(0,[235,40,30],.25,0,5);G.box(O,-.036,.036,.90,1.02,-.042,-.028,1,false)});
  const n=round(len/4);for(let i=0;i<n;i++){const s=i*len/n;if(inside(s,TUN))continue;put(c,s,-7.12);const p=s/len;if(!(p<.035||p>.884&&p<.926||p>.94))put(c,s,7.12)}c.seal();
  c=make('pillar',420,G=>{G.mat(M.wall,[236,226,208],.9);G.box(O,-.36,.36,-.6,1.62,-.36,.36,1.5,false);G.mat(M.conc,[226,220,208],.85);G.box(O,-.45,.45,1.62,1.78,-.45,.45,2);G.box(O,-.27,.27,1.78,1.9,-.27,.27,2)});
  const bars=make('bars',95,G=>{G.mat(0,PAINTED.iron,.45,.5);for(const z of[-1.98,-.66,.66])G.box(O,-.025,.025,.34,1.54,z-.025,z+.025,1,false);for(const y of[.62,.92,1.22])G.box(O,-.016,.016,y,y+.032,-2,2,1);});
  const m=round((len-(TUN[1]-TUN[0]))/16);for(let i=0;i<m;i++){const s=TUN[1]+8+i*16;if(s<len+TUN[0]-4)put(c,s,-8.95,0,0)}
  for(let s=TUN[1]+2;s<len+TUN[0]-2;s+=4)put(bars,s,-8.95);for(let s=BR[0]-6;s<BR[1]+8;s+=4)put(bars,s,8.95);c.seal();bars.seal();
  c=make('lamp',620,G=>{G.mat(0,PAINTED.iron,.42,.6);G.lathe(O,0,0,[[.2,0],[.2,.3],[.12,.45],[.085,.9],[.06,5.9],[.04,6.4]],8);
    for(let i=0;i<8;i++){const a=i/8*PI/2,b=(i+1)/8*PI/2,p=[1.6*(1-cos(a))*1.05,5.4+1.15*sin(a)],q=[1.6*(1-cos(b))*1.05,5.4+1.15*sin(b)];G.face([p[0],p[1],-.035],[q[0],q[1],-.035],[q[0],q[1]+.07,-.035],[p[0],p[1]+.07,-.035]);G.face([q[0],q[1],.035],[p[0],p[1],.035],[p[0],p[1]+.07,.035],[q[0],q[1]+.07,.035]);G.face([p[0],p[1]+.07,-.035],[q[0],q[1]+.07,-.035],[q[0],q[1]+.07,.035],[p[0],p[1]+.07,.035])}
    G.lathe({...O,o:[1.78,0,0]},0,0,[[.05,6.6],[.34,6.35],[.36,6.25]],10);G.mat(0,[255,214,142],.5,0,2);G.lathe({...O,o:[1.78,0,0]},0,0,[[.24,6.26],[.2,6.1],[.02,6.02]],10);G.mat(0,PAINTED.green,.5);G.box(O,-.02,.02,3.9,4.7,-.52,.52)});
  for(const[s,d,q]of lampPosts)put(c,s,d,.14,q<0?PI:0);c.seal();
  c=make('arrow',330,G=>{G.mat(0,PAINTED.steel,.4,.7);for(const x of[-.5,.5])G.box(O,x-.035,x+.035,0,2.6,.03,.1);G.box(O,-.8,.8,1.05,2.65,0,.03);art(G,O,'arrow',-.78,.78,1.07,2.63,-.02)});
  const c2=make('arrowR',330,G=>{G.mat(0,PAINTED.steel,.4,.7);for(const x of[-.5,.5])G.box(O,x-.035,x+.035,0,2.6,.03,.1);G.box(O,-.8,.8,1.05,2.65,0,.03);const u=ART.arrow;G.mat(0,[255,255,255],.4,0,1);G.face([-.78,1.07,-.02],[.78,1.07,-.02],[.78,2.63,-.02],[-.78,2.63,-.02],[u[2],u[1],u[0],u[3]])});
  for(let s=24,q=0;s<len-20;s+=4){const k=T.kw[floor(s/T.ds)%T.N];if(abs(k)>.0052&&s-q>22&&abs(s-178)>14&&!inside(s,TUN,14)){put(k>0?c2:c,s,k>0?-7.75:7.75,.16);q=s}}c.seal();c2.seal();
  c=make('stone',120,G=>{G.mat(0,[244,240,228],.7);G.box(O,-.3,.3,-.3,.75,-.09,.09);G.lathe({o:[0,.75,0],r:[1,0,0],u:[0,0,1],f:[0,1,0]},0,0,[[.3,-.09],[.3,.09]],16);const u=ART.stone;art(G,O,'stone',-.27,.27,.08,.84,-.1)});
  for(let s=90;s<len;s+=len/8)if(!inside(s,TUN,5)&&!inside(s,BR,12))put(c,s,7.9,.16);c.seal();
  c=make('pole',420,G=>{G.mat(M.conc,[206,200,188],.8);G.lathe(O,0,0,[[.17,-1],[.10,8.6]],7,1);G.mat(0,[70,72,74],.6,.3);for(const y of[7.5,8])G.box(O,-.75,.75,y,y+.09,-.05,.05);G.mat(0,[240,240,236],.3);for(const y of[7.6,8.1])for(const x of[-.65,0,.65])G.lathe(O,x,0,[[.05,y],[.06,y+.12],[.02,y+.16]],6)});
  for(const[a,b]of poleRuns())for(let s=a;s<b;s+=44){const p=hill(s,1.2);putE(c,[p[0],p[1]-.4,p[2]],s,fr(s).psi,1,1)}c.seal();
  c=make('flag',420,G=>{G.mat(0,PAINTED.steel,.35,.8);G.lathe(O,0,0,[[.05,0],[.03,7]],6);const u=ART.flag;G.mat(0,[255,255,255],.8,0,7);for(let i=0;i<8;i++){const a=i/8,b=(i+1)/8,X=t=>lerp(u[0],u[2],t);G.face([.03+a*2.4,5.3,0],[.03+b*2.4,5.3,0],[.03+b*2.4,6.9,0],[.03+a*2.4,6.9,0],[X(a),u[1],X(b),u[3]])}});
  for(let s=BR[0]-4;s<BR[1]+8;s+=16)for(const d of[-8.7,8.7])put(c,s,d,.1,rr(-.2,.2)+(d>0?PI:0));for(let s=-44;s<60;s+=13)put(c,s,-8.6,.1,rr(-.3,.3));c.seal();
  // people watching: kameez shalwar, waving
  c=make('person',150,G=>{G.mat(0,[255,255,255],.95,0,8);G.lathe(O,0,0,[[.24,.55],[.22,.95],[.225,1.36],[.06,1.52]],7);G.mat(0,[214,206,190],.95,0,9);for(const x of[-.1,.1])G.lathe(O,x,0,[[.075,.06],[.11,.6]],5);G.mat(0,[60,40,28],.8);for(const x of[-.1,.1])G.box(O,x-.06,x+.06,0,.08,-.2,.08);
    G.mat(0,[176,124,90],.8);G.lathe(O,0,0,[[.055,1.5],[.105,1.65],[.112,1.77],[0,1.9]],7);G.mat(0,[236,228,210],.9);G.lathe(O,0,0,[[.13,1.8],[.12,1.91],[0,1.93]],7);G.mat(0,[255,255,255],.95,0,8);G.lathe({o:[.24,1.36,0],r:[1,0,0],u:[.5,.86,0],f:[0,0,1]},0,0,[[.06,-.05],[.045,.55]],5);G.lathe({o:[-.24,1.36,0],r:[1,0,0],u:[-.24,-.97,0],f:[0,0,1]},0,0,[[.06,0],[.045,.55]],5)});
  for(let i=0;i<150;i++){const w=rnd(),s=w<.62?rr(-150,70):w<.8?rr(150,215):rr(.888,.922)*len,sd=rnd()<.42&&w<.8?-1:1;put(c,s,sd*(w>=.8?rr(12,20):rr(7.5,8.5)),.16,(sd>0?-PI/2:PI/2)+rr(-.6,.6)-PI*0,rr(.92,1.08),rr(.9,1.06))}c.seal();
};
// boulders and stones, everywhere
function boulders(make,putE){
  const len=T.len;
  const lump=(sd,nu)=>G=>{G.mat(M.rock,MAP.stoneC||[238,230,218],.9);const id=[];for(let j=0;j<=nu;j++)for(let i=0;i<=nu*2;i++){const a=i/(nu*2)*TAU,b=j/nu*PI,x=sin(b)*cos(a),y=cos(b),z=sin(b)*sin(a),q=.74+.52*noise(x*1.7+sd+5,y*1.7+z*1.3+9)+.2*noise(x*4+sd,z*4+y*3);const p=[x*q,y*q*.78,z*q];G.A=clamp(.62+y*.45,.3,1);id.push(G.v(...p,x,y*1.2,z,(x*1.2+z)*.5,(y*1.2+z*.6)*.5))}
    for(let j=0;j<nu;j++)for(let i=0;i<nu*2;i++){const a=j*(nu*2+1)+i;G.quad(id[a],id[a+1],id[a+nu*2+2],id[a+nu*2+1])}};
  const c=make('rock',210,lump(3,6));const c3=make('rock2',210,lump(17,7));
  for(let i=0;i<2600;i++)copies(rnd()*len,s=>{const z=zone(s),lake=rnd()<.42;if(z.bridge>.05||z.flat>.05||z.bazaar>.3&&!lake||z.adda>.3&&!lake)return;const big=z.cliff>.3?1.7:1,e=lake?rr(3,24):pow(rnd(),1.6)*90+1.6,p=lake?bank(s,e):hill(s,e),k=min(rr(.18,.7)*(rnd()<.12?2.6:1)*big,e*.4+.2);if(p[1]<-1.2)return;putE(i%2?c:c3,[p[0],p[1]-k*.18,p[2]],s,rnd()*TAU,k*rr(.8,1.3),k*rr(.7,1.1))});c.seal();c3.seal();
}

// ---------- trees: a real mesh close by, a picture of that mesh far away ----------
const TREE={poplar:0,apricot:1,cedar:2,willow:3,bush:4,grass:5,sakura:6,pine:7,maple:8,palm:9,cypress:10,plane:11,flower:12,jungle:13,bamboo:14,fern:15,banana:16},NTREE=17;
const TREEW=[.36,1.10,.66,1.02,1.40,1.2,1.52,1.24,1.18,.92,.26,1.02,1.7,.96,.86,1.9,1.35]; // how wide each picture is, against its height
// every tree is one unit tall: a bent trunk, limbs that fork, and clumps of leaves at the ends of the limbs
function treeMesh(type){
  const keep=seed;seed=71+type*13;
  const G=new Geo(),bark=[[150,140,124],[116,96,78],[120,88,66],[112,98,82],[104,88,70],[0,0,0],[96,74,70],[132,96,74],[118,106,94],[150,128,98],[104,88,70],[168,160,138],[90,120,60],[128,116,96],[122,140,62],[92,104,56],[120,132,70]][type];
  const tube=(pts,rad,seg=7)=>{G.mat(9,bark,.95,0,0);let up=[1,0,.01],last=null,acc=0;pts.forEach((p,i)=>{const a=pts[max(0,i-1)],b=pts[min(pts.length-1,i+1)],f=V3.norm(V3.sub(b,a)),r=V3.norm(V3.cross(f,up)),u=V3.cross(r,f);up=u;up=V3.norm(V3.cross(r,f));if(i)acc+=hypot(...V3.sub(p,pts[i-1]));G.A=clamp(.45+p[1]*.5,.4,.9);const row=[];for(let k=0;k<=seg;k++){const t=k/seg*TAU,c=cos(t),s=sin(t),n=[0,1,2].map(q=>r[q]*c+u[q]*s);row.push(G.v(p[0]+n[0]*rad[i],p[1]+n[1]*rad[i],p[2]+n[2]*rad[i],...n,k/seg*3,acc*14))}if(last)for(let k=0;k<seg;k++)G.quad(last[k],last[k+1],row[k+1],row[k]);last=row;up=[r[0],r[1],r[2]];up=V3.norm(V3.cross(f,V3.cross(up,f)))})};
  const curve=(a,b,sag,n=4)=>Array.from({length:n+1},(_,i)=>{const t=i/n;return[lerp(a[0],b[0],t),lerp(a[1],b[1],t)+sag*4*t*(1-t),lerp(a[2],b[2],t)]});
  const taper=(a,b,n=4)=>Array.from({length:n+1},(_,i)=>lerp(a,b,pow(i/n,.8)));
  const any=()=>V3.norm([rr(-1,1),rr(-1,1),rr(-1,1)]);
  // one leaf picture: middle, half size, the way it faces, brightness
  const card=(p,w,h,n,sh,layer,roll=rnd()*TAU,nn=n)=>{const s=abs(n[1])>.9?[1,0,0]:[0,1,0],a=V3.norm(V3.cross(s,n)),b=V3.cross(n,a),c=cos(roll),d=sin(roll),ax=a.map((v,i)=>v*c+b[i]*d),ay=b.map((v,i)=>v*c-a[i]*d);G.mat(layer,[255,255,255],.8,0,1);
    const id=[[-1,-1,0,1],[1,-1,1,1],[1,1,1,0],[-1,1,0,0]].map(([x,y,u,v])=>{const r=[0,1,2].map(i=>p[i]+ax[i]*x*w+ay[i]*y*h),m=V3.norm([0,1,2].map(i=>nn[i]+(ax[i]*x+ay[i]*y)*.55));G.A=clamp(sh+.12*(ay[1]*y+ax[1]*x),.12,1);return G.v(...r,...m,u,v)});G.quad(...id)};
  // a clump: cards over an egg, all facing outward, lit as one round body
  const clump=(c,rx,ry,n,sz,layer,mid=[0,.5,0])=>{for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,a=i*2.39996+rr(-.3,.3),q=sqrt(1-y*y),d=[cos(a)*q,y,sin(a)*q],k=rr(.62,.98),p=[c[0]+d[0]*rx*k,c[1]+d[1]*ry*k,c[2]+d[2]*rx*k],o=V3.norm(V3.sub(p,mid)),n1=V3.norm([0,1,2].map(j=>d[j]*.75+o[j]*.55+(j===1?.18:0))),f=V3.norm(V3.add(n1,any(),.55));card(p,sz*rr(.8,1.15),sz*rr(.8,1.15),f,.30+.34*(d[1]*.5+.5)+.24*clamp(hypot(p[0],p[2])*2.4)+.14*p[1],layer,rnd()*TAU,n1)}};
  // trunk that forks into limbs, limbs that fork again, a clump on every end
  const spread=({fork,n,out,rise,r0,layer,rx,ry,cards,sz,sag=.03,lean=.03,flat=1,top=true})=>{const base=[rr(-lean,lean),fork,rr(-lean,lean)];tube(curve([0,-.03,0],base,0,3).map((p,i)=>[p[0]+rr(-.006,.006)*i,p[1],p[2]]),[r0*1.5,r0*1.05,r0*.92,r0*.8],9);const mid=[0,lerp(fork,1,.42),0];
    for(let i=0;i<n;i++){const a=i/n*TAU+rr(-.22,.22),q=out*rr(.82,1.08),e=[base[0]+cos(a)*q,fork+rise*rr(.6,1.0),base[2]+sin(a)*q];tube(curve(base,e,sag,4),taper(r0*.62,r0*.16),6);clump(e,rx*rr(.9,1.12),ry*rr(.9,1.12),cards,sz,layer,mid);
      const m=[lerp(base[0],e[0],.55),lerp(base[1],e[1],.55)+sag*.9,lerp(base[2],e[2],.55)],b=a+rr(.5,.8)*(i%2?1:-1),f=[m[0]+cos(b)*out*.40,m[1]+rise*rr(.42,.62)*flat,m[2]+sin(b)*out*.40];tube(curve(m,f,sag*.5,3),taper(r0*.32,r0*.10,3),5);clump(f,rx*.92,ry*.92,cards-2,sz,layer,mid)}
    if(top){const t=[base[0],1-ry*1.02,base[2]];tube(curve(base,t,0,3),taper(r0*.55,r0*.12,3),6);clump(t,rx*1.05,ry,cards,sz,layer,mid);clump([base[0],lerp(fork,1,.52),base[2]],rx*1.1,ry*1.1,cards-3,sz,layer,mid)}};
  if(type===TREE.poplar){tube(curve([0,-.02,0],[0,.96,0],0,5),[.016,.013,.011,.008,.005,.002],8);for(let i=0;i<19;i++){const y=.12+.83*i/18,k=pow(sin(PI*pow(1-(y-.07)/.95,.72)),.7),a=i*2.4,r=.046*k;clump([cos(a)*r,y,sin(a)*r],.078*k+.020,.066,12,.050*(.6+.5*k),LF.poplar,[0,y-.10,0])}}
  if(type===TREE.apricot)spread({fork:.27,n:6,out:.30,rise:.34,r0:.030,layer:LF.broad,rx:.155,ry:.130,cards:16,sz:.092});
  if(type===TREE.sakura)spread({fork:.20,n:7,out:.47,rise:.42,r0:.042,layer:LF.blossom,rx:.20,ry:.115,cards:16,sz:.108,sag:.075,lean:.06,flat:1.25});
  if(type===TREE.maple)spread({fork:.24,n:6,out:.36,rise:.38,r0:.028,layer:LF.maple,rx:.18,ry:.090,cards:16,sz:.090,sag:.05,lean:.05});
  if(type===TREE.willow){spread({fork:.33,n:6,out:.24,rise:.42,r0:.032,layer:LF.poplar,rx:.14,ry:.12,cards:9,sz:.09,sag:.06});for(let i=0;i<46;i++){const a=i/46*TAU+rr(-.1,.1),q=rr(.26,.42),y=rr(.34,.68),n=V3.norm([cos(a),.22,sin(a)]);card([cos(a)*q,y,sin(a)*q],.058,.17*rr(.8,1.2),n,.42+.5*y,LF.poplar,0)}}
  if(type===TREE.cedar){tube(curve([0,-.03,0],[0,.97,0],0,5),[.024,.019,.015,.010,.006,.002],8);const n0=19;for(let l=0;l<n0;l++){const t=l/(n0-1),y=.09+.86*t,R=.30*pow(1-t,.86)+.024,n=l<14?7:5;for(let i=0;i<n;i++){const a=(i+l*.41)/n*TAU+rr(-.22,.22),dr=.16+.34*(1-t)+rr(-.08,.08),r=R*rr(.80,1.12),o=V3.norm([cos(a),-dr,sin(a)]),sd=V3.norm(V3.cross(o,[0,1,0])),tw=rr(-.35,.35),sx=V3.norm(V3.add(sd,[0,1,0],tw)),up=V3.norm(V3.cross(sx,o));
      G.mat(LF.cedar,[255,255,255],.8,0,1);let pr=null;for(let k=0;k<3;k++){const f=k/2,row=[-1,1].map(m=>{const w=r*.50*(1-.25*f),p=[o[0]*r*f+sx[0]*w*m,y+o[1]*r*f-r*.10*f*f+sx[1]*w*m,o[2]*r*f+sx[2]*w*m],nn=V3.norm([o[0]*.7+up[0]*.6,.55,o[2]*.7+up[2]*.6]);G.A=clamp(.20+.62*f+.22*t,.15,1);return G.v(...p,...nn,f,m*.5+.5)});if(pr)G.quad(pr[0],pr[1],row[1],row[0]);pr=row}}}for(let i=0;i<3;i++){const a=i/3*PI;card([0,.955,0],.045,.05,[cos(a),0,sin(a)],1,LF.cedar,PI/2,[cos(a),.5,sin(a)])}}
  if(type===TREE.pine){ // an old Japanese pine: crooked trunk, flat green clouds
    const T1=[[0,-.03,0],[.05,.14,.01],[.13,.30,.03],[.08,.46,-.02],[-.03,.60,.0],[.0,.76,.03],[.05,.86,.02]];tube(T1,[.052,.042,.036,.030,.024,.017,.010],9);
    for(const[i,a,q,h]of[[2,.3,.36,.10],[2,3.6,.24,.04],[3,2.5,.40,.08],[3,5.0,.33,.10],[4,1.2,.34,.09],[4,4.1,.38,.06],[5,.2,.25,.06],[5,2.9,.26,.08],[6,1.6,.06,.05]]){const s=T1[i],e=[s[0]+cos(a)*q,s[1]+h,s[2]+sin(a)*q];tube(curve(s,e,-.03,4),taper(.018,.006),6);clump(e,.165-.012*i+.02,.040,22,.070,LF.needle,[e[0],e[1]-.16,e[2]]);if(q>.3)clump([lerp(s[0],e[0],.58),lerp(s[1],e[1],.58)+.03,lerp(s[2],e[2],.58)],.10,.032,12,.062,LF.needle,[e[0],e[1]-.2,e[2]])}}
  if(type===TREE.palm){tube(curve([0,-.03,0],[.03,.80,.01],-.01,8),[.034,.026,.023,.022,.021,.020,.020,.021,.024],8);const c=[.03,.80,.01];
    for(let i=0;i<30;i++){const ring=i<10?0:i<21?1:2,a=i*2.39996+rr(-.15,.15),L=[.30,.42,.40][ring]*rr(.92,1.08),up=[1.15,.55,-.05][ring]+rr(-.1,.1),dr=[.55,1.0,1.25][ring];let pr=null;G.mat(LF.cedar,[255,255,255],.8,0,1);const sd=[-sin(a),0,cos(a)];
      for(let k=0;k<=5;k++){const f=k/5,th=up-dr*f*1.35,q=[c[0]+cos(a)*L*f*(.92+.1*cos(th)),c[1]+L*(up*f-dr*f*f*.80)*.80,c[2]+sin(a)*L*f*(.92+.1*cos(th))],w=.062*sin(PI*min(1,f*.86+.14))+.006,row=[-1,0,1].map(m=>{G.A=clamp(.30+.55*f+(ring===0?.2:ring===1?.08:-.08),.15,1);return G.v(q[0]+sd[0]*w*m,q[1]-abs(m)*w*.55,q[2]+sd[2]*w*m,...V3.norm([sd[0]*m*.5+cos(a)*.25,.9,sd[2]*m*.5+sin(a)*.25]),f*.96+.02,m*.5+.5)});if(pr){G.quad(pr[0],pr[1],row[1],row[0]);G.quad(pr[1],pr[2],row[2],row[1])}pr=row}}
    G.mat(9,[150,96,44],.9);for(let i=0;i<6;i++){const a=i/6*TAU;clump([c[0]+cos(a)*.05,c[1]-.05,c[2]+sin(a)*.05],.022,.032,4,.03,LF.broad,[c[0],c[1],c[2]])}}
  if(type===TREE.cypress){tube(curve([0,-.02,0],[0,.9,0],0,4),[.018,.014,.010,.006,.003],7);for(let i=0;i<24;i++){const y=.07+.88*i/23,k=pow(sin(PI*pow(1-(y-.03)/.99,.80)),.62),a=i*2.4,r=.030*k;clump([cos(a)*r,y,sin(a)*r],.052*k+.014,.060,12,.040*(.6+.5*k),LF.cedar,[0,y-.10,0])}}
  if(type===TREE.plane)spread({fork:.34,n:6,out:.30,rise:.30,r0:.030,layer:LF.maple,rx:.16,ry:.135,cards:17,sz:.082});
  if(type===TREE.flower)for(let i=0;i<15;i++){const a=i*2.39996,q=.56*sqrt((i+.4)/15),h=rr(.55,.95),x=cos(a)*q,z=sin(a)*q;G.mat(0,[74,112,46],.9);for(const[c,s]of[[1,0],[0,1]])G.face([x-.014*c,0,z-.014*s],[x+.014*c,0,z+.014*s],[x+.014*c,h,z+.014*s],[x-.014*c,h,z-.014*s]);for(const k of[-1,1]){const y=h*rr(.25,.55),b=a+k*1.4;G.face([x,y-.05,z],[x+cos(b)*.17,y+.10,z+sin(b)*.17],[x+cos(b)*.20,y+.16,z+sin(b)*.20],[x,y+.03,z])}for(let k=0;k<3;k++){const b=k/3*PI+a;card([x,h,z],.135,.135,k?V3.norm([cos(b),.55,sin(b)]):[0,1,0],.86,LF.blossom,rnd()*TAU,V3.norm([cos(b)*.3,1,sin(b)*.3]))}}
  if(type===TREE.bush)for(let i=0;i<6;i++){const a=i/5*TAU,q=i<5?.34:0;clump([cos(a)*q,i<5?.34:.52,sin(a)*q],.32,.36,11,.21,LF.broad,[0,.1,0])}
  if(type===TREE.grass)for(let i=0;i<3;i++){const a=i/3*PI;card([0,.5,0],.62,.5,[sin(a),0,-cos(a)],.72,LF.tuft,0,V3.norm([sin(a)*.3,1,-cos(a)*.3]))}
  if(type===TREE.jungle){ // a tall forest tree: board roots, a long bare trunk, the crown high up, creepers hanging down
    spread({fork:.57,n:6,out:.285,rise:.25,r0:.0265,layer:LF.broad,rx:.150,ry:.088,cards:13,sz:.088,sag:.035,lean:.03,flat:1.1});
    for(let i=0;i<5;i++){const a=i/5*TAU+.3;tube([[cos(a)*.082,-.025,sin(a)*.082],[cos(a)*.044,.020,sin(a)*.044],[cos(a)*.017,.105,sin(a)*.017]],[.009,.013,.008],5)}
    for(let i=0;i<9;i++){const a=i*2.39996,q=rr(.07,.27),x=cos(a)*q,z=sin(a)*q,y0=rr(.60,.70),y1=rr(.16,.46);tube([[x,y0,z],[x+rr(-.02,.02),lerp(y0,y1,.5),z+rr(-.02,.02)],[x+rr(-.03,.03),y1,z+rr(-.03,.03)]],[.0028,.0022,.0012],4);for(let k=0;k<4;k++){const t=.2+.22*k;card([x+rr(-.015,.015),lerp(y0,y1,t),z+rr(-.015,.015)],.026,.034,V3.norm([cos(a+k),.2,sin(a+k)]),.45,LF.poplar)}}
    for(let i=0;i<3;i++){const a=i*2.2+1,y=rr(.30,.48);clump([cos(a)*.045,y,sin(a)*.045],.055,.05,7,.045,LF.broad,[0,y,0])}}
  if(type===TREE.bamboo)for(let i=0;i<14;i++){const a=i*2.39996,q=.026*sqrt(i+.6),h=rr(.74,1),ln=rr(.08,.27)*(.5+q*8),b=a+rr(-.5,.5),P=t=>[cos(a)*q+cos(b)*ln*t*t,h*t*(1-.06*t*t),sin(a)*q+sin(b)*ln*t*t],pts=[];for(let k=0;k<=5;k++)pts.push(P(k/5));pts[0][1]=-.03;tube(pts,[.0085,.008,.007,.0055,.0036,.0014],5);for(let k=0;k<8;k++){const p=P(.36+.62*k/7),s=rr(.050,.082)*(k>5?.8:1);card(V3.add(p,any(),.03),s,s,V3.norm(V3.add([cos(b+k*2.1),.35,sin(b+k*2.1)],any(),.5)),.42+.5*p[1],LF.bamboo,rnd()*TAU,V3.norm([p[0]*3,.5,p[2]*3]))}}
  // long arching leaves round a middle: ferns close to the ground, banana plants on a short stem
  if(type===TREE.fern||type===TREE.banana){const fe=type===TREE.fern,n=fe?15:10,y0=fe?.02:.34;if(!fe)tube([[0,-.03,0],[.01,.18,0],[0,.36,.01]],[.050,.040,.026],8);
    for(let i=0;i<n;i++){const a=i*2.39996+rr(-.2,.2),k=i/n,L=fe?lerp(.60,.98,k):lerp(.50,.72,k),up=fe?lerp(1.25,.50,k):lerp(1.35,.42,k),w0=fe?.150:.115,dr=fe?1.35:1.15;let pr=null;G.mat(fe?LF.cedar:LF.blade,[255,255,255],.8,0,1);const sd=[-sin(a),0,cos(a)],N=fe?5:6;
      for(let j=0;j<=N;j++){const f=j/N,q=[cos(a)*L*f*(1-.12*f*up),y0+L*(up*f-dr*f*f*.62),sin(a)*L*f*(1-.12*f*up)],w=fe?w0*(1-.35*f):w0,row=[-1,0,1].map(m=>{G.A=clamp((fe?.24:.42)+.60*f+.12*(1-k),.15,1);return G.v(q[0]+sd[0]*w*m,q[1]+(fe?-abs(m)*w*.35:abs(m)*w*.28),q[2]+sd[2]*w*m,...V3.norm([sd[0]*m*(fe?.4:-.4)+cos(a)*.3,.9,sd[2]*m*(fe?.4:-.4)+sin(a)*.3]),f*.98+.01,m*.5+.5)});if(pr){G.quad(pr[0],pr[1],row[1],row[0]);G.quad(pr[1],pr[2],row[2],row[1])}pr=row}}}
  seed=keep;return G.build();
}
const AUTUMN=[[236,176,40],[240,150,34],[222,112,32],[250,204,70],[196,170,60]],GREEN=[[104,126,52],[122,138,60],[90,114,50],[142,146,66]],CEDAR=[[74,104,66],[86,114,68],[66,94,64]];
const FOREST={near:[],far:null};
function buildTrees(){
  const len=T.tl,N=NTREE;
  if(!FOREST.far){const keep=ledger;ledger=null;for(let t=0;t<N;t++)FOREST.near.push(new Copies(treeMesh(t),3));
    const quad={vao:gl.createVertexArray(),quad:true};gl.bindVertexArray(quad.vao);buf(new Float32Array([-1,0,1,0,-1,1,1,1]));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);FOREST.far=new Copies(quad,3);ledger=keep}
  const add=(s,p,t,h,w,col)=>{const k=rr(.8,1.15),c=col.map(v=>pow(v/255*k,2.2)),row=[p[0],p[1]-.02*h,p[2],rnd()*TAU,h,w,lampAt(p[0],p[1]+3,p[2]),rnd()*TAU,...c,t];s=mod(s,len);if(t!==TREE.grass&&t!==TREE.flower&&t!==TREE.bush&&t!==TREE.fern){const f=fr(s),d=(p[0]-f.x)*f.rx+(p[2]-f.z)*f.rz;if(abs(d)>7&&abs(d)<9.3)addOb(s,d,.34)}FOREST.near[t].add(s,row);if(t!==TREE.grass&&t!==TREE.flower&&t!==TREE.fern)FOREST.far.add(s,row)};
  MAP.trees(add);for(const c of FOREST.near)c.seal();FOREST.far.seal();
}
PK.trees=function(add){
  const len=T.len;
  const plant=(n,e0,e1,big)=>{for(let i=0;i<n;i++){
    const s=rnd()*len,e=lerp(e0,e1,rnd()),z=zone(s),q=rnd();
    if(z.bridge>.05&&e<230)continue;if((z.bazaar>.2||z.adda>.2)&&e<34)continue;if(z.cliff>.3&&rnd()<.82)continue;if(z.village>.3&&rnd()<(e<70?.55:.2))continue;if(z.pine<.3&&z.orchard<.3&&rnd()<.42)continue;
    let t,c;if(z.pine>.5){t=q<.86?TREE.cedar:q<.95?TREE.poplar:TREE.apricot}else if(z.orchard>.5||z.village>.5)t=q<.40?TREE.poplar:q<.82?TREE.apricot:q<.92?TREE.willow:TREE.cedar;else t=q<.34?TREE.poplar:q<.52?TREE.apricot:q<.72?TREE.willow:TREE.cedar;
    if(e>150&&rnd()<.6)t=TREE.cedar;
    c=t===TREE.cedar?pick(CEDAR):t===TREE.willow?pick(GREEN):rnd()<.80?pick(AUTUMN):pick(GREEN);
    const h=[rr(13,21),rr(6,9.5),rr(12,23),rr(7.5,12)][t]*big;add(s,hill(s,e),t,h,rr(.9,1.12),c)}};
  plant(1200,3.2,30,.9);plant(2300,30,120,1);plant(1700,120,330,1.3);
  // avenues of poplars, as people plant them there
  for(const[a,b,st,e]of[[.33,.50,9,2.4],[.055,.2,13,1.9],[.8,.875,11,2.2],[.60,.63,10,2.4]])for(let s=a*len;s<b*len;s+=st*rr(.8,1.25))add(s,hill(s,e*rr(.8,1.3)),TREE.poplar,rr(12,19),rr(.95,1.2),pick(AUTUMN));
  for(let i=0;i<54;i++){const s=(rnd()<.6?rr(.33,.52):rr(.62,1.0))*len,e=rr(3,8),p=bank(s,e),z=zone(s);if(p[1]>1.5&&z.bridge<.05&&z.tun<.05)add(s,p,z.pine>.5?TREE.cedar:rnd()<.5?TREE.poplar:TREE.willow,rr(7,13),1,z.pine>.5?pick(CEDAR):pick(AUTUMN))}
  for(let i=0;i<1700;i++){const s=rnd()*len,z=zone(s),lake=rnd()<.3,e=lake?rr(1,12):rr(1,26);if(z.bridge>.05||(z.bazaar>.2||z.adda>.2)&&!lake||z.tun>.05||z.cliff>.3&&rnd()<.6)continue;const p=lake?bank(s,e):hill(s,e);if(p[1]>.8)add(s,p,TREE.bush,rr(.8,2.1),rr(.9,1.3),rnd()<.45?pick(AUTUMN):pick(GREEN))}
  for(let i=0;i<9000;i++){const s=rnd()*len,z=zone(s),lake=rnd()<.25,e=lake?rr(.2,8):rr(.1,15);if(z.bridge>.05||(z.bazaar>.2||z.adda>.2)&&!lake||z.tun>.05||z.cliff>.3&&rnd()<.6)continue;const p=lake?bank(s,e):hill(s,e);if(p[1]>.9)add(s,p,TREE.grass,rr(.35,.95),rr(.9,1.5),rnd()<.6?[196,170,96]:pick(GREEN))}
};

// ---------- road, ground, mountains, water ----------
function buildRoad(){
  const n=T.N,C=[-HALF,-4.6,-2.3,0,2.3,4.6,HALF],v=[],ix=[],m=C.length;
  for(let i=0;i<=n;i++){const s=min(i*T.ds,T.tl-1e-3),f=fr(s),l=sqrt(1+f.b*f.b+f.sl*f.sl),nx=(f.b*f.tz-f.rz*f.sl)/l,ny=(f.rz*f.tx-f.rx*f.tz)/l,nz=(f.rx*f.sl-f.b*f.tx)/l;
    for(const d of C){const x=f.x+f.rx*d,y=f.y+f.b*d,z=f.z+f.rz*d;v.push(x,y,z,nx,ny,nz,d,i*T.ds,f.rx,f.rz,lampAt(x,y,z),0)}
    if(i<n)for(let j=0;j<m-1;j++){const a=i*m+j;ix.push(a,a+1,a+m+1,a,a+m+1,a+m)}}
  const vao=newVao();gl.bindVertexArray(vao);buf(new Float32Array(v));
  [[3,0],[3,12],[4,24],[2,40]].forEach(([c,o],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,c,gl.FLOAT,false,48,o)});
  buf(new Uint32Array(ix),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);return{vao,n:ix.length,per:(m-1)*6};
}
function ground(G,rows,cols,point,key,tint){
  const P=[];for(let i=0;i<cols;i++)for(let j=0;j<rows.length;j++)P.push(point(i,rows[j]));
  const ends=T.wrap?1:0,g=(i,j)=>P[(ends?clamp(i,0,cols-1):mod(i,cols))*rows.length+clamp(j,0,rows.length-1)],id=[];
  for(let i=0;i<cols;i++){const tn=tint(i);for(let j=0;j<rows.length;j++){
    const p=g(i,j),u=V3.sub(g(i+1,j),g(i-1,j)),w=V3.sub(g(i,j+1),g(i,j-1));let q=V3.norm(V3.cross(u,w));if(q[1]<0)q=q.map(v=>-v);
    G.C=tn;G.lamp=rows[j]<30?lampAt(p[0],p[1],p[2])*.8:0;id.push(G.v(p[0],p[1],p[2],...q,i*6,rows[j]))}}
  for(let i=0;i<cols-ends;i++){G.use(key(i));for(let j=0;j<rows.length-1;j++){const a=i*rows.length+j,b=((i+1)%cols)*rows.length+j;G.quad(id[a],id[b],id[b+1],id[a+1])}}
}
function buildHills(){
  const G=new Geo(),cols=round(T.tl/(MAP.gstep||5)),st=T.tl/cols,key=t=>i=>t+floor(i/cols*CHUNKS);G.mat(0,[255,255,255]);
  // tint: how much grass, how much bare rock, how much farmed field
  const tint=MAP.tint?i=>MAP.tint(i,st):i=>{const z=zone(i*st);return[clamp(.35+.5*z.pine+.3*z.village-.5*z.cliff)*255,clamp(.25+.75*z.cliff+.2*z.bridge)*255,max(z.orchard,z.village*.6)*255]};
  // the last row always reaches under the foot of the mountains, however far the road has swung in
  const far=i=>{const f=fr(i*st);return T.wrap?400:max(400,oval(atan2(-f.z,f.x))+345-hypot(f.x,f.z))};
  ground(G,MAP.hillRows||[0,1.2,3,6,10,15,22,31,43,58,78,104,138,182,240,310,400],cols,(i,e)=>hill(i*st,e===400?far(i):e),key('h'),tint);
  ground(G,MAP.bankRows||[0,1.5,3.5,6.5,10,14.5,20,27,36,46],cols,(i,e)=>bank(i*st,e===400?hypot(fr(i*st).x,fr(i*st).z)-WALL-4:e),key('b'),MAP.bankTint||(i=>[70,150,0]));
  // rock over the tunnel
  const n=round((TUN[1]-TUN[0]-2)/4),D=[-9.1,-6,-3,0,3,6,9.1];let pr=null;G.C=[60,255,0];G.lamp=0;
  for(let i=0;i<=n;i++){const s=lerp(TUN[0]+1,TUN[1]-1,i/n),f=fr(s),a=bank(s,0),b=hill(s,0),row=D.map((d,j)=>{const u=j/6,y=max(f.y+8.3+.5*noise(s*.2,d*.3),lerp(a[1],b[1],u)+sin(u*PI)*(2.4+3*noise(s*.09,d*.2)));return G.v(f.x+f.rx*d,y,f.z+f.rz*d,0,1,0,0,0)});if(pr){G.use('h'+floor(s/T.len*CHUNKS));for(let j=0;j<6;j++)G.quad(pr[j],pr[j+1],row[j+1],row[j])}pr=row}
  return G.build();
}
// mountain grid: heights come from a texture painted by the graphics chip
const MNA=960,MNR=104;
function buildMountains(){
  const v=new Uint16Array((MNA+1)*MNR*2),ix=[],part=[];let k=0;
  for(let i=0;i<=MNA;i++)for(let j=0;j<MNR;j++){v[k++]=i;v[k++]=j}
  for(let c=0;c<16;c++){const a0=ix.length;for(let i=c*MNA/16;i<(c+1)*MNA/16;i++)for(let j=0;j<MNR-1;j++){const a=i*MNR+j,b=a+MNR;ix.push(a,b,b+1,a,b+1,a+1)}part.push({at:a0*4,n:ix.length-a0})}
  const lo=[];for(let c=0;c<16;c++){const a0=ix.length;for(let i=c*MNA/16;i<(c+1)*MNA/16;i+=2)for(let j=0;j<MNR-2;j+=2){const a=i*MNR+j,b=a+MNR*2;ix.push(a,b,b+2,a,b+2,a+2)}lo.push({at:a0*4,n:ix.length-a0})}
  const vao=newVao();gl.bindVertexArray(vao);buf(v);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.UNSIGNED_SHORT,false,4,0);buf(new Uint32Array(ix),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);return{vao,part,lo};
}
function buildWater(){
  if(MAP.dry)return{vao:null,n:0};
  const v=[],ix=[];const grid=(n,m,p)=>{const o=v.length/4;for(let i=0;i<=n;i++)for(let j=0;j<m;j++)v.push(...p(i,j));for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=o+i*m+j,b=a+m;ix.push(a,b,b+1,a,b+1,a+1)}};
  const E=[4,8,12,16,21,27,36,46],K=[.12,.25,.42,.62,.82,1],n=400;
  grid(n,E.length+K.length,(i,j)=>{const s=i/n*T.len;if(j<E.length){const p=bank(s,E[j]);return[p[0],0,p[2],max(0,-p[1]*1.4)]}const f=fr(s),x=f.x-f.rx*(WALL+46),z=f.z-f.rz*(WALL+46),k=1-K[j-E.length];return[x*k,0,z*k,8+40*(1-k)]});
  const a=BR[0]-26,b=BR[1]+26,m=[-16,-10,0,10,20,40,80,130,165,185];grid(40,m.length,(i,j)=>{const s=lerp(a,b,i/40);if(m[j]<=0){const f=fr(s),q=m[j]===0?WALL:m[j]===-10?-2:-WALL-4;return[f.x+f.rx*q,0,f.z+f.rz*q,7]}const p=hill(s,m[j]);return[p[0],0,p[2],max(0,-p[1]*1.4)]});
  const vao=newVao();gl.bindVertexArray(vao);buf(new Float32Array(v));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,16,0);buf(new Uint32Array(ix),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);return{vao,n:ix.length};
}
PK.paint=paintPK;
const MAPS={pk:PK};
