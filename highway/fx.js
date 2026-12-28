'use strict';
// Weather and road effects that run on the graphics chip: rain and snow in three depths, splash crowns, lamp streaks on
// wet tar, tyre spray, puddle splashes, dust and steam as particles, and soft snow pushed up from the road.
const PN=[1500,3000,5200];
function initFx(){
  const N=R.pn=PN[phone?1:2];
  R.pt=[0,1].map(()=>{const b=buf(new Float32Array(N*8),gl.ARRAY_BUFFER,gl.DYNAMIC_COPY),mk=div=>{const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);for(const i of[0,1]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16);if(div)gl.vertexAttribDivisor(i,1)}gl.bindVertexArray(null);return v};
    const step=mk(0),show=mk(1),tf=gl.createTransformFeedback();gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,tf);gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,b);gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,null);return{b,step,show,tf}});gl.bindBuffer(gl.ARRAY_BUFFER,null);R.pi=0;
  R.streak=new Copies({vao:gl.createVertexArray(),quad:true},2,1,220);
  // grid for the snow on the road
  const U=190,W=80,v=new Float32Array((U+1)*(W+1)*2),ix=new Uint32Array(U*W*6);let k=0;for(let i=0;i<=U;i++)for(let j=0;j<=W;j++){v[k++]=i/U*19;v[k++]=lerp(-6.42,6.42,j/W)}k=0;for(let i=0;i<U;i++)for(let j=0;j<W;j++){const a=i*(W+1)+j,b=a+W+1;ix.set([a,b,b+1,a,b+1,a+1],k);k+=6}
  R.cpV=gl.createVertexArray();gl.bindVertexArray(R.cpV);buf(v);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);buf(ix,gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);R.cpN=ix.length;
}
// where the rain water stands on the road: the same picture the road itself is drawn with
function softAt(u,v){const N=256,d=W3.soft,x=mod(u,1)*N-.5,y=mod(v,1)*N-.5,i=floor(x),j=floor(y),f=x-i,g=y-j,q=(a,b)=>d[((mod(b,N))*N+mod(a,N))*4+2]/255;return lerp(lerp(q(i,j),q(i+1,j),f),lerp(q(i,j+1),q(i+1,j+1),f),g)}
function puddle(x,z,d){const lv=TM.wet,w=softAt(x*.0083+.31,z*.0083+.31)*.60+softAt(x*.037,z*.037)*.42+exp(-pow((abs(abs(d)-3.1)-.86)/.36,2))*.06-.03;return smooth(.74-lv*.42,.80-lv*.30,w)}

// ---------- tyre spray ----------
const EM={e:new Float32Array(56),f:new Float32Array(56),n:0};
const emit=(p,v,rate,kind)=>{if(EM.n>=14||rate<=.01)return;const i=EM.n++*4;EM.e.set([p[0],p[1],p[2],rate],i);EM.f.set([v[0],v[1],v[2],kind],i)};
const wasIn={};
function spray(list,dt){ // which wheels throw what, this frame
  EM.n=0;const rain=TM.rain||0,snow=TM.snow||0,wet=!snow&&TM.wet>.6,E=cam.e,near=[];
  for(const P of list){const q=P.q,v=P.mine?me.v:q.v,g=tunF(P.sd);if(v<5||g>.5)continue;const x=P.p[0]-E[0],z=P.p[2]-E[2],r=hypot(x,z);if(r<75&&(P.mine||x*cam.f[0]+z*cam.f[2]>-6))near.push([P.mine?0:r,P,v])}
  near.sort((a,b)=>a[0]-b[0]);
  for(const[r,P,v]of near.slice(0,5)){const C=P.q.car,h=C.hubs,rear=C.bike?[h[0]]:[h.filter(q=>q[0]<=0&&!q[5]).at(-1)||h[0],h.filter(q=>q[0]>=0&&!q[5]).at(-1)||h[1]],V=[P.F[0]*v,P.F[1]*v,P.F[2]*v],sp=smooth(6,34,v)*(C.bike?.45:1),big=C.len>7?1.5:1;
    for(const w of rear){const p=[0,1,2].map(i=>P.p[i]+P.Q[i]*w[0]+P.F[i]*(w[2]-w[3]*.7)+(i===1?.06:0)),off=abs(P.q.d??me.d)>5.2;
      if(snow)emit(p,V,2.2*sp*big,3);else if(wet){emit(p,V,(1.6+1.6*rain)*sp*big,1);if(P.mine||r<30)emit(p,V,(1.2+rain)*sp,2)}else if(MAP.mt===2&&(MAP.sand?.(P.sd)||off)||off)emit(p,V,1.1*sp,4)}
    // a wheel meeting standing water throws up a sheet of it
    if(P.mine&&(wet)&&v>6)for(const[k,w]of h.entries()){const p=[0,1,2].map(i=>P.p[i]+P.Q[i]*w[0]+P.F[i]*w[2]),d=me.d+w[0],u=puddle(p[0],p[2],d),b=wasIn[k]||0;if(u>.55&&b<=.55)for(const s of C.bike?[-1,1]:[w[0]<0?-1:1])hits.push({p:[p[0],p[1]+.05,p[2]],s,t:.16,v,k:C.bike?.14:1});wasIn[k]=u}}
  for(let i=hits.length-1;i>=0;i--){const H=hits[i],P=list[0];H.t-=dt;if(H.t<=0){hits.splice(i,1);continue}emit(V3.add(H.p,P.F,(.16-H.t)*H.v),[P.F[0]*H.v*.55+P.Q[0]*H.s*3.4,0,P.F[2]*H.v*.55+P.Q[2]*H.s*3.4],16*smooth(5,24,H.v)*H.k,5)}
  if(MAP.steam)for(const[s,d]of MAP.steam()){if(abs(gapTo(s,me.s))<60&&EM.n<13)emit(at(s,d,.05).o,[0,0,0],.55,6)}
}
const hits=[];
function runParts(dt){
  if(!R.pt)return;const a=R.pt[R.pi],b=R.pt[1-R.pi],u=use('sim');gl.uniform4fv(u.uE,EM.e);gl.uniform4fv(u.uF,EM.f);gl.uniform4f(u.uT,R.t%60,min(dt,.05),EM.n,0);gl.uniform2f(u.uSh,...(R.psh||[0,0]));R.psh=null;
  gl.bindVertexArray(a.step);gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,b.tf);gl.enable(gl.RASTERIZER_DISCARD);gl.beginTransformFeedback(gl.POINTS);gl.drawArrays(gl.POINTS,0,min(R.pn,Q.lite?Q.lite>1?260:700:PN[tier]));gl.endTransformFeedback();gl.disable(gl.RASTERIZER_DISCARD);gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,null);gl.bindVertexArray(null);R.pi=1-R.pi;
}
function drawParts(V,fx){
  runParts(fx.dt||1/60);const u=use('part');gl.uniform3fv(u.uVel,fx.rainV);gl.uniform3f(u.uR,V[0],V[4],V[8]);gl.uniform3f(u.uU,V[1],V[5],V[9]);gl.bindVertexArray(R.pt[R.pi].show);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,min(Q.lite?Q.lite>1?260:700:PN[tier],R.pn));gl.bindVertexArray(null);
}
// ---------- falling rain and snow ----------
// box, how long the shutter is open, half width in metres, least width in pixels, strength, how many (by quality)
const FALL={rain:[[[7,5.5,7],.026,.0016,.62,.80,[260,420,620]],[[20,13,20],.030,.0020,.50,.62,[620,1050,1700]],[[54,26,54],.036,.0032,.44,.46,[620,1200,2200]]],
  snow:[[[7,5.5,7],.010,.0085,.9,.85,[140,240,360]],[[20,13,20],.012,.0125,.75,.90,[700,1200,2000]],[[54,26,54],.016,.021,.62,.85,[900,1700,3000]]]};
function drawFall(fx){
  const k=TM.snow?'snow':'rain',u=use('rain'),v=TM.snow?[.9,-1.55,.5]:[1.4,-9.4,.8];gl.uniform3fv(u.uVel,fx.rainV);gl.bindVertexArray(R.empty);
  FALL[k].forEach(([b,sh,r,px,st,n],i)=>{if(fx.cabin&&i===0&&!CABIN.cur.bike)return;gl.uniform4f(u.uBox,...b,sh);gl.uniform4f(u.uLk,r,px*max(1,R.h/420),st,TM.snow?1:0);gl.uniform4f(u.uFall,...v,i+1);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,Q.lite?round(n[0]*(Q.lite>1?.38:.6)):n[tier])});
  if(TM.rain){const u=use('crown'),s=me.s+(cam.dir<0?-11:cam.dir>0?11:0),f=fr(s),n=V3.norm(V3.cross([f.rx,f.b,f.rz],[f.tx,f.sl,f.tz])),q=n[1]<0?n.map(v=>-v):n;gl.uniform4f(u.uGn,...q,0);gl.uniform4f(u.uGp,f.x,f.y+.01,f.z,0);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,[180,360,700][tier])}
}
// ---------- lamps smeared down the wet road ----------
function streaks(list){
  R.streak.clear();const wetK=TM.snow||!(TM.wet>.6)?0:smooth(.34,.95,TM.wet);if(!wetK&&tunF(me.s)<.02)return;const E=cam.e,put=(p,s,L,c)=>{const dx=E[0]-p[0],dz=E[2]-p[2],l=hypot(dx,dz);if(l<3||l>150||dx*cam.f[0]+dz*cam.f[2]>2)return;const f=fr(s),k=(f.sl*(dx*f.tx+dz*f.tz)+f.b*(dx*f.rx+dz*f.rz))/l,tg=tunF(s),a=max((1-tg)*wetK,tg*.95)*smooth(150,90,l)*min(1,(l-2)/8);if(a>.02)R.streak.push([p[0],p[1],p[2],L,c[0]*a,c[1]*a,c[2]*a,k])};
  const day=1-smooth(.2,1.1,TM.lamp)*.0,wk=TM.rain?1:.6;
  for(const P of list){const q=P.q,C=q.car,on=TM.lamp>0||tunF(P.sd)>.4,br=P.mine?(me.auto?0:max(me.brake,me.hand*.6)):q.brake||0,side=(E[0]-P.p[0])*P.F[0]+(E[2]-P.p[2])*P.F[2],at_=(x,z)=>[0,1,2].map(i=>P.p[i]+P.Q[i]*x+P.F[i]*z);
    for(const k of C.bike?[0]:[-1,1]){const t=(on?.20:0)+br*.95;if(t>0&&side<-C.len/2)put(at_(k*C.wid*.34,-C.len/2-.1),P.sd-C.len/2,7+br*7,[2.3*t*wk,.055*t*wk,.030*t*wk]);if(on&&!P.mine&&side>C.len/2)put(at_(k*C.wid*.31,C.len/2+.1),P.sd+C.len/2,12,[.62*wk,.58*wk,.48*wk])}}
  if(TM.lamp>.4){const g=TM.lamp*.34*wk;for(const L of lampSort)if(L[0]<130){const p=L[1],s=L[2];put([p[0],p[1]-L[3],p[2]],s,16,MAP.city?[1.2*g,1.0*g,.74*g]:[1.4*g,.86*g,.36*g])}}
}
const lampSort=[];let lampTick=0;
function lampNear(){ // the lamps close ahead, with their place on the road; looked up a few times a second
  if(lampTick++%12)return;lampSort.length=0;if(TM.lamp<.3)return;const E=cam.e;for(const L of lamps){const x=L[0]-E[0],z=L[2]-E[2],l=hypot(x,z);if(l<150&&x*cam.f[0]+z*cam.f[2]>0)lampSort.push([l,L])}lampSort.sort((a,b)=>a[0]-b[0]);lampSort.length=min(lampSort.length,20);
  for(const q of lampSort){const L=q[1];let b=me.s,m=1e9;for(let d=-170;d<=170;d+=5){const f=fr(me.s+d),r=hypot(f.x-L[0],f.z-L[2]);if(r<m){m=r;b=me.s+d}}const f=fr(b),d=(L[0]-f.x)*f.rx+(L[2]-f.z)*f.rz;q[2]=b;q[3]=L[1]-(f.y+f.b*clamp(d,-9,9))}}
function drawStreaks(){if(!R.streak.n)return;R.streak.send();gl.blendFunc(gl.ONE,gl.ONE);use('streak');R.streak.range(0,R.streak.n);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)}
// ---------- soft snow standing up from the road, with ruts pressed into it ----------
const CPA=new Float32Array(80),CPB=new Float32Array(80);
function drawCarpet(cam){
  if(!cam.dir)return;const st=cam.dir>0?1.5:-1.5,s0=me.s-st*2.6,u=use('carpet');for(let i=0;i<20;i++){const f=fr(s0+i*st),dk=MAP.mt===6&&inside(s0+i*st,BR,3)?.32:0;CPA.set([f.x,f.y-dk,f.z,f.b],i*4);CPB.set([f.rx,f.rz,f.sl,lampAt(f.x,f.y+1,f.z)],i*4)}
  if(inside(s0,TUN,3)||inside(s0+19*st,TUN,3))return;gl.uniform4fv(u.uFa,CPA);gl.uniform4fv(u.uFb,CPB);gl.uniform4f(u.uGs,s0,st,0,0);gl.bindVertexArray(R.cpV);gl.drawElements(gl.TRIANGLES,R.cpN,gl.UNSIGNED_INT,0);
}

// ---------- light you can see in the air ----------
// Every lamp near you sends a cone through the air. Rain, snow and fog make the air thicker, so the cones grow stronger.
const VLB=new Float32Array(168);
const airK=()=>TM.fog?1.05:TM.rain?.95:TM.snow?.75:.56;
const beamPut=(n,p,reach,d,edge,core,c)=>{VLB.set([p[0],p[1],p[2],reach,d[0],d[1],d[2],edge,c[0],c[1],c[2],core],n*12)};
function beamList(list){let n=0;const E=cam.e,night=min(1,TM.lamp),most=Q.vol>1?14:9;if(night<=0&&tunF(me.s)<.05)return 0;
  // your own lamps: two narrow beams that start in the lamps, never a round patch
  const own=list[0],lit=me.car.bike&&!me.key?0:TM.lamp>0?1:tunF(me.s)*.6;
  const beam=(P,k,far,g)=>{const C=P.q.car,h=C.bike?C.lampY:C.body?lerp(C.body[1][1],C.body[1][2],.65):.9,z=C.bike?C.noseZ+.02:C.len/2-.02,p=[0,1,2].map(i=>P.p[i]+P.Q[i]*k*C.wid*.33+P.F[i]*z+P.U[i]*h*.9);beamPut(n++,p,far,V3.norm(V3.add(P.F,P.U,-.055)),.962,.9965,[.34*g,.31*g,.25*g])};
  if(lit>0)for(const k of me.car.bike?[0]:[-1,1])beam(own,k,TM.fog?20:26,lit*(me.car.bike?1.25:.85));
  // cars that come towards you
  const on=list.filter(P=>!P.mine&&(TM.lamp>0||tunF(P.sd)>.4)).map(P=>{const x=P.p[0]-E[0],z=P.p[2]-E[2];return[hypot(x,z),P,x*cam.f[0]+z*cam.f[2],-(x*P.F[0]+z*P.F[2])]}).filter(q=>q[0]<95&&q[2]>-4&&q[3]>0).sort((a,b)=>a[0]-b[0]).slice(0,Q.vol>1?3:2);
  for(const q of on)beam(q[1],0,22,1.35*smooth(95,60,q[0]));
  // the lit side of the nearest traffic lights
  if(night>0)for(const q of SIG){if(n>=most-4)break;const g=gapTo(q.s,me.s)*cam.dir;if(g<-3||g>85)continue;const dir=cam.dir,f=fr(q.s+dir*4.4),R=kerbR(),i='ryg'.indexOf(sigState(q)),p=at(q.s+dir*4.4,dir*R*7.25,.14).o,psi=f.psi+(dir>0?PI:0),c=cos(psi),s=sin(psi),x=R*4.35,y=5.35;
    beamPut(n++,[p[0]+c*x+s*.2,p[1]+y+.43-i*.43,p[2]+s*x-c*.2],7,V3.norm([s,-.16,-c]),.60,.93,[[.42,.03,.015],[.36,.19,.02],[.02,.32,.12]][i].map(v=>v*night))}
  // street lamps: a cone from the lamp down to the road
  const jp=!!MAP.city;if(night>0)for(const[l,L]of lampSort){if(n>=most)break;if(l>105)continue;const k=night*smooth(100,24,l)*(jp?.24:.21);beamPut(n++,[L[0],L[1]-.12,L[2]],9.5,[0,-1,0],.62,.94,(jp?[1.75,1.5,1.12]:[2.3,1.42,.66]).map(v=>v*k))}
  return n}
