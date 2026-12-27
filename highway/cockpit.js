'use strict';
// What you see from the saddle: the yoke with its key, bars and switches, clocks or screen, mirrors and windscreens.
// Every bike has its own set, made the way that kind of bike has it.

// ---------- mirrors: one outline for the shell and for the glass, so they always fit ----------
const MIR={rect:[.066,.038,.42,.10],oval:[.062,.041,.92,.06],round:[.048,.048,1,0],sport:[.098,.041,.62,.30],tall:[.060,.052,.55,.06]}; // half width, half height, how round, how much the outer end swells
const mirO=(s,a)=>{const[w,h,e,k]=MIR[s],c=cos(a),q=sin(a),x=sign(c)*pow(abs(c),e),y=sign(q)*pow(abs(q),e);return[x*w,y*h*(1+k*x)]};
// the glass faces halfway between the rider's eyes and the road behind
function glassF(b,m){const o=[m*b.mir[0],b.mir[1],b.mir[2]],v=V3.norm(V3.sub(b.eye,o)),n=V3.norm([v[0]*.5,v[1]*.5,-1]);let r=V3.norm(V3.cross([0,1,0],n));if(r[0]<0)r=r.map(q=>-q);let u=V3.norm(V3.cross(n,r));if(u[1]<0)u=u.map(q=>-q);return{o,r,u,f:n.map(q=>-q)}}
const MPR=[[.955,.004],[.965,-.004],[1.05,-.006],[1.10,.001],[1.09,.014],[.90,.034],[.48,.048],[0,.052]];
function mirrorShell(G,b,m,lo,from){const M=glassF(b,m),s=b.mirS||'rect',[w,h]=MIR[s];b.barc?BM.steel(G):BM.dark(G,[22,23,25],.35,.25);
  const k=loc(M,-m*w*(s==='sport'?.62:.10),-h*(s==='sport'?.25:.62),.026),mid=[0,1,2].map(i=>lerp(from[i],k[i],.55)+(i===1?(s==='sport'?.012:-.012):0));tube(G,bend([from,mid,k],lo?2:5),b.barc?.0055:.007,lo?4:7);if(!lo){BM.dark(G,[26,27,29],.4,.4);puff(G,{...CO,o:k},-.012,.012,-.012,.012,-.012,.012,.8,5)}
  b.mirC==='paint'?BM.paint(G):b.barc?BM.steel(G):BM.dark(G,[24,25,27],.42,.1);const n=MPR.length-1;sheet(G,(u,v)=>{const t=u*n,i=min(n-1,floor(t)),f=t-i,q=lerp(MPR[i][0],MPR[i+1][0],f),d=lerp(MPR[i][1],MPR[i+1][1],f),[x,y]=mirO(s,v*TAU);return loc(M,m*x*q,y*q,d)},lo?n:n*2,lo?8:26);
  G.mat(0,[196,208,216],.03,1,CF.chrome);sheet(G,(u,v)=>{const[x,y]=mirO(s,v*TAU);return loc(M,m*x*.96*u,y*.96*u,.0065)},1,lo?8:26)}
function mirrorGlass(G,b){for(const m of[-1,1]){const M=glassF(b,m),s=b.mirS||'rect',[w,h]=MIR[s],du=min(.23,.23*w/h/1.72),dv=min(.40,.40*1.72*h/w);G.mat(0,[255,255,255],.1,0,CI.mirror);sheet(G,(u,v)=>{const[x,y]=mirO(s,v*TAU);return loc(M,m*x*.957*u,y*.957*u,.0005)},1,30,(u,v)=>{const[x,y]=mirO(s,v*TAU);return[(m<0?.25:.75)+m*x*u/w*du,.52+y*u/h*dv]})}}

// ---------- clocks and screens ----------
const BS=[0,400,512,312]; // where the bike's screen is painted on the sheet
const yokeAt=b=>[0,b.rf+cos(b.rake)*b.fl,b.zf-sin(b.rake)*b.fl];
function dashBody(G,b,lo){
  const d=b.dash,F=clockF(b);if(!d)return;const y=yokeAt(b);
  if(d.tft){const w=d.tft,h=w/1.641;BM.dark(G,[17,18,20],.5,.1);puff(G,F,-w-.014,w+.014,-h-.015,h+.013,.005,.046,.22,lo?4:10);if(!lo){for(const[x0,x1,y0,y1]of[[-w-.013,w+.013,h-.001,h+.013],[-w-.013,w+.013,-h-.014,-h+.001],[-w-.014,-w+.001,-h,h],[w-.001,w+.014,-h,h]])puff(G,F,x0,x1,y0,y1,-.006,.012,.4,7);BM.dark(G,[13,14,15],.7);puff(G,F,-w-.018,w+.018,h+.009,h+.019,-.044,.034,.35,9);BM.dark(G,[60,62,66],.4,.3);for(const k of[-1,0,1])puff(G,F,k*.022-.007,k*.022+.007,-h-.0105,-h-.0045,-.0085,-.004,.6,5)}}
  else{const R0=d.rounds[0][3];for(const[,x,q,R]of d.rounds){const L={o:loc(F,x,q,0),r:F.r,u:F.f,f:F.u};BM.dark(G,[12,13,15],.4);G.lathe(L,0,0,[[R*1.02,.010],[0,.010]],lo?8:22);b.barc||d.steel?BM.steel(G):BM.dark(G,[20,21,23],.32,.35);G.lathe(L,0,0,[[R*1.005,.004],[R*1.02,-.005],[R*1.10,-.007],[R*1.16,-.001],[R*1.16,.014],[R*1.08,.036],[R*.70,.056],[0,.062]],lo?9:26)}
    if(d.rounds.length>1&&!lo){const xs=d.rounds.map(r=>r[1]);BM.dark(G,[20,21,23],.45,.2);puff(G,F,min(...xs),max(...xs),-.020,.020,.006,.030,.4,7)}
    // small warning lamps under the big clock
    if(!lo){const q=-R0*1.32;BM.dark(G,[18,19,21],.5);puff(G,F,-.040,.040,q-.011,q+.011,-.002,.022,.4,8);[[60,230,90],[255,170,40],[70,130,255]].forEach((c,i)=>{G.mat(0,c.map(v=>v*.55),.2,0);puff(G,F,(i-1)*.024-.006,(i-1)*.024+.006,q-.005,q+.005,-.0055,.002,.8,6)})}}
  if(!b.fixD){BM.dark(G,[24,25,27],.5,.3);const k=loc(F,0,d.tft?-d.tft/1.7:-d.rounds[0][3]*.8,.034);for(const m of[-1,1])tube(G,[[m*.022,k[1],k[2]],[m*.026,y[1]+.004,y[2]+.012]],.008,5)}}
// what the cabin picture adds: lit dials, the screen, the glass of the mirrors
function bikeTop(id,fixed){const b=BK[id],I=INSIDE[id],d=b.dash,G=new Geo(),F=clockF(b);let any=false;
  if(d&&!!b.fixD===fixed){any=true;if(d.tft){const w=d.tft,h=w/1.641;G.mat(0,[255,255,255],.3,0,CI.screen);G.face(loc(F,-w,-h,0),loc(F,w,-h,0),loc(F,w,h,0),loc(F,-w,h,0),cuv(BS))}
    else for(const[k,x,y,R]of d.rounds){const[,X,Y,r]=I.dials[k];G.mat(0,[255,255,255],.3,0,CI.tex);sheet(G,(u,v)=>loc(F,x+cos(v*TAU)*R*u,y+sin(v*TAU)*R*u,0),1,34,(u,v)=>[(X+cos(v*TAU)*r*1.03*u)/1024,(Y-sin(v*TAU)*r*1.03*u)/1024])}}
  if(b.mir&&!!b.fixM===fixed){any=true;mirrorGlass(G,b)}return any?G.build():null}
// the key: it stands in the lock and turns with it
const keyF=b=>{const k=b.key||[0,.004,.042];if(b.keyA){const[o,u]=b.keyA,f=V3.norm(V3.cross([1,0,0],u));return{o,r:[1,0,0],u,f}}const s=sin(b.rake),c=cos(b.rake),y=yokeAt(b);return{o:[k[0],y[1]+c*k[1]+s*k[2],y[2]-s*k[1]+c*k[2]],r:[1,0,0],u:[0,c,-s],f:[0,s,c]}};
function lockBody(G,b,lo){const F=keyF(b);BM.dark(G,[20,21,23],.45,.2);G.lathe(F,0,0,[[.024,-.030],[.024,.004],[.0215,.009],[.017,.010]],lo?7:18);BM.steel(G,[190,194,200],.25);G.lathe(F,0,0,[[.017,.009],[.0155,.0115],[0,.0115]],lo?7:18);if(!lo){BM.dark(G,[8,8,9],.8);G.box(F,-.0065,.0065,.0112,.0122,-.0018,.0018);G.mat(0,[235,235,230],.5);for(const a of[.5,1.57,2.6])G.box(F,cos(a)*.0195-.0013,cos(a)*.0195+.0013,.0086,.0098,sin(a)*.0195-.003,sin(a)*.0195+.003)}}
function keyMesh(){const G=new Geo(),O=CO;G.mat(0,[190,192,196],.3,.9,CI.metal);G.box(O,-.0042,.0042,.002,.018,-.0011,.0011);G.mat(0,[22,23,25],.45,0,CI.plastic);puff(G,O,-.0135,.0135,.015,.043,-.0042,.0042,.45,9);G.mat(0,[196,30,34],.5,0,CI.plastic);puff(G,O,-.006,.006,.022,.034,-.0052,.0052,.6,6);
  G.mat(0,[196,200,206],.25,1,CI.metal);pipe(G,[...Array(17)].map((_,i)=>{const a=i/16*TAU;return[.001*sin(a*2),.041+.009*cos(a),-.007+.010*sin(a)-.004]}),.0011,5);G.mat(0,[206,34,38],.8,0,CI.cloth);sheet(G,(u,v)=>[lerp(-.0085,.0085,v)*(1-.12*sin(u*PI)),.034-.040*u-.012*u*u,-.020-.026*sin(u*1.9)],7,2);return G.build()}

// ---------- the screen of a modern bike ----------
function bikeScreen(g){
  const[X,Y,w,h]=BS,b=CABIN.cur.bike,top=me.car.top*3.6,on=!!me.key,t=me.kt??9,boot=on&&t<1.15;g.save();g.translate(X,Y);g.beginPath();g.rect(0,0,w,h);g.clip();g.fillStyle='#050608';g.fillRect(0,0,w,h);if(!on){g.restore();return}
  const T=(s,x,y,px,c='#fff',al='center',wt=700)=>{g.fillStyle=c;g.font=`${wt} ${px}px "Barlow Condensed",Barlow,sans-serif`;g.textAlign=al;g.textBaseline='middle';g.fillText(s,x,y)},acc=b.acc||'#38c8ff';
  const bg=g.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#10151b');bg.addColorStop(1,'#06080b');g.fillStyle=bg;g.fillRect(0,0,w,h);
  // rev band: it climbs from the lower left and runs along the top
  const n=44,rp=boot?sin(clamp((t-.15)/.9)*PI):clamp(me.rpm/8600),P=k=>{const q=k/n;return q<.30?[34+lerp(0,46,q/.30),h-62-lerp(0,146,pow(q/.30,.9))]:[80+(q-.30)/.70*(w-112),h-208-34*sin((q-.30)/.70*PI*.55)]};
  for(let i=0;i<n;i++){const a=P(i+.12),c=P(i+.86),hot=i/n>.86,lit=i/n<rp;g.strokeStyle=lit?hot?'#ff3b30':i/n>.7?'#ffc53a':acc:hot?'rgba(255,60,48,.28)':'rgba(255,255,255,.13)';g.lineWidth=20;g.beginPath();g.moveTo(...a);g.lineTo(...c);g.stroke()}
  for(let k=0;k<=8;k+=2){const p=P(k/8.6*n);T(k,p[0]+(k<3?26:0),p[1]+(k<3?0:25),19,k>7?'#ff7a70':'rgba(255,255,255,.72)')}
  if(boot){T('HIGHWAY',w*.56,h*.52,58,'#fff');T(D[me.id].name.toUpperCase(),w*.56,h*.70,28,acc);g.restore();return}
  T(round(me.v*3.6),w*.625,h*.545,128,'#fff');T('km/h',w*.625,h*.79,24,'rgba(255,255,255,.66)');const ev=D[me.id].ev,N=!me.on||me.v<.4&&me.gas<.05;T(ev?(me.rev?'R':'D'):me.rev?'R':N?'N':me.gear,w*.265,h*.56,92,N&&!ev?'#5dff8a':acc);T(ev?'DRIVE':'GEAR',w*.265,h*.79,20,'rgba(255,255,255,.55)');
  // fuel or battery, heat, engine lamp, lean
  const f=.80-.25*((T0/900)%1),bar=(x,v,c)=>{g.fillStyle='rgba(255,255,255,.15)';g.fillRect(x,h-30,92,9);g.fillStyle=c;g.fillRect(x,h-30,92*v,9)};bar(90,f,ev?'#5dff8a':'#fff');T(ev?'BAT':'FUEL',50,h-26,18,'rgba(255,255,255,.75)');bar(w-126,.48+.10*me.gas,'#ffb03a');T('TEMP',w-160,h-26,18,'rgba(255,255,255,.75)');T(abs(round((me.lean||0)*57.3))+'°',w*.90,h*.50,34,'rgba(255,255,255,.85)');T('LEAN',w*.90,h*.62,16,'rgba(255,255,255,.5)');
  if(!me.on){g.fillStyle='#ff4a3a';g.beginPath();g.arc(w*.90,h*.80,9,0,TAU);g.fill()}else if(TM.lamp>0){T('LIGHT',w*.90,h*.80,16,'#5dff8a')}g.restore()}
function bikeTick(dt){if((evT-=dt)>0||!CABIN.cur.bike.dash?.tft)return;evT=me.kt<1.4?.05:.11;const[x,y,w,h]=BS;bikeScreen(cabG);tex(15,gl.TEXTURE_2D,W3.cab);const im=cabG.getImageData(x,y,w,h);gl.texSubImage2D(gl.TEXTURE_2D,0,x,y,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);tex(15,gl.TEXTURE_2D,null)}

// ---------- yoke, risers, switches, levers, hoses ----------
function yoke(G,b,P,w,up,fw,lo){
  const fl=b.fl,race=b.bar==='clip',F={o:P(0,fl-.012,-.004),r:[1,0,0],u:up,f:fw},plate=()=>b.barc?BM.steel(G,[190,194,200],.24):b.clampA?BM.alu(G,b.clampA):BM.dark(G,b.clamp||[32,34,38],.30,.65);
  plate();puff(G,F,-.052,.052,-.013,.013,-.052,.034,.35,lo?4:10);for(const m of[-1,1]){plate();puff(G,F,min(m*.012,m*(w+.010)),max(m*.012,m*(w+.010)),-.012,.0095,-.034,.028,.45,lo?4:9);G.lathe({o:P(m*w,fl-.030),r:[1,0,0],u:up,f:fw},0,0,[[.036,0],[.0405,.003],[.0405,.027],[.037,.030],[.028,.030]],lo?8:20);
    if(b.fork==='usd'){G.mat(0,b.capc||[40,96,220],.28,.8);G.lathe({o:P(m*w,fl-.002),r:[1,0,0],u:up,f:fw},0,0,[[.0275,0],[.0275,.007],[.024,.010],[.015,.010]],lo?7:18);BM.alu(G,[200,204,210]);G.lathe({o:P(m*w,fl+.008),r:[1,0,0],u:up,f:fw},0,0,[[.0145,0],[.0145,.010],[0,.010]],6,1,true)}else{BM.steel(G);G.lathe({o:P(m*w,fl-.002),r:[1,0,0],u:up,f:fw},0,0,[[.0225,0],[.0225,.006],[.018,.010],[.010,.011],[0,.0115]],lo?7:16)}}
  BM.dark(G,b.clamp||[34,35,38],.4,.5);puff(G,{...F,o:P(0,fl-.17,-.004)},-w-.036,w+.036,-.015,.015,-.045,.045,.35,lo?4:8);tube(G,[P(0,fl-.17,-.004),P(0,fl-.02,-.004)],.026,lo?5:9);if(lo)return;
  // the nut on the steering stem, pinch bolts, two milled slots
  BM.steel(G,[210,214,220],.18);G.lathe({o:P(0,fl+.001,-.022),r:[1,0,0],u:up,f:fw},0,0,[[.026,0],[.026,.0025],[.0205,.003]],20);G.lathe({o:P(0,fl+.003,-.022),r:[1,0,0],u:up,f:fw},0,0,[[.0195,0],[.0195,.012],[.0175,.014],[.0105,.014],[.0095,.005],[0,.005]],6,1,true);for(const m of[-1,1]){G.lathe({o:P(m*(w-.014),fl-.018,-.043),r:[1,0,0],u:fw.map(v=>-v),f:up},0,0,[[.0065,0],[.0065,.006],[.004,.0065],[0,.004]],8);if(race){BM.dark(G,[9,10,11],.7);puff(G,{...F,o:P(m*(w*.55),fl-.0025,-.004)},-.014,.014,-.001,.0014,-.013,.012,.6,6);BM.steel(G,[210,214,220],.18)}}
  if(!b.keyA||b.keyT)lockBody(G,b,lo);
  if(b.damper){BM.dark(G,[24,25,27],.35,.5);tube(G,[P(-.090,fl+.026,.052),P(.030,fl+.026,.052)],.0125,10);G.mat(0,b.capc||[206,160,66],.25,.9);tube(G,[P(-.095,fl+.026,.052),P(-.080,fl+.026,.052)],.0145,10);tube(G,[P(.030,fl+.026,.052),P(.046,fl+.026,.052)],.0145,10);BM.steel(G,[220,224,228],.12);tube(G,[P(.046,fl+.026,.052),P(.110,fl+.026,.052)],.005,7)}}
function risers(G,b,top,lo){if(b.bar==='clip'||b.eng==='none')return;const y=yokeAt(b),x=b.bar==='ape'?.060:.046;for(const m of[-1,1]){b.barc?BM.steel(G,[196,200,206],.2):BM.dark(G,[34,36,39],.32,.6);const a=[m*x,y[1]-.004,y[2]-.018],c=[m*x,top[1],top[2]],h=c[1]-a[1];puff(G,CO,a[0]-.017,a[0]+.017,a[1],c[1]+.004,min(a[2],c[2])-.018,max(a[2],c[2])+.018,.30,lo?4:8);puff(G,CO,a[0]-.018,a[0]+.018,c[1]-.004,c[1]+.020,c[2]-.022,c[2]+.022,.42,lo?4:8);if(!lo){BM.steel(G,[214,218,224],.2);for(const z of[-.014,.014])G.lathe({...CO,o:[a[0],c[1]+.018,c[2]+z]},0,0,[[.0055,0],[.0055,.0045],[.003,.005],[0,.003]],8)}}}
function controls(G,b,m,A,q,g){ // everything on the bar beside the grip
  const B=q(-.20),X=q(-.10),race=b.bar==='clip'||b.tl>.6,hz=yokeAt(b);
  // clutch or brake perch and its lever, with a round end
  BM.dark(G,[40,42,46],.35,.65);puff(G,CO,B[0]-.013,B[0]+.013,B[1]-.017,B[1]+.017,B[2]-.017,B[2]+.050,.45,8);race?BM.dark(G,[26,27,30],.28,.7):b.barc?BM.steel(G):BM.alu(G,[188,192,198]);const L=[V3.add(B,[m*.004,.002,.044]),V3.add(q(.10),[0,-.004,.066]),V3.add(q(.50),[0,-.010,.070]),V3.add(q(.92),[0,-.014,.056])];tube(G,bend(L,4),[...Array(13)].map((_,i)=>i===0?.0085:.0068-.0012*(i/12)),7);puff(G,{...CO,o:L[3]},-.0085,.0085,-.0085,.0085,-.0085,.0085,1,6);
  if(m>0){ // front brake: cylinder, bottle or box of fluid, hose down to the wheel
    BM.dark(G,[46,48,52],.34,.7);puff(G,CO,B[0]-.044,B[0]+.004,B[1]-.004,B[1]+.024,B[2]+.018,B[2]+.046,.55,9);const c=[B[0]-.030,B[1]+.030,B[2]+.050];
    if(b.barc||b.id==='badal'||b.id==='mitti'){BM.dark(G,[36,38,41],.35,.5);puff(G,CO,c[0]-.024,c[0]+.024,B[1]+.018,B[1]+.040,B[2]+.010,B[2]+.050,.30,9);b.barc?BM.steel(G):BM.dark(G,[22,23,25],.4,.3);puff(G,CO,c[0]-.026,c[0]+.026,B[1]+.039,B[1]+.046,B[2]+.008,B[2]+.052,.25,9);BM.steel(G,[214,218,224],.2);for(const k of[-1,1])G.lathe({...CO,o:[c[0]+k*.018,B[1]+.045,B[2]+.030]},0,0,[[.0038,0],[.003,.0022],[0,.0022]],8)}
    else{G.mat(0,[186,170,120],.16,0);G.lathe({...CO,o:c},0,0,[[0,0],[.0155,0],[.0175,.004],[.0185,.032],[.0170,.034]],16);BM.dark(G,[16,17,18],.5);G.lathe({...CO,o:[c[0],c[1]+.031,c[2]]},0,0,[[.0200,0],[.0205,.010],[.018,.013],[0,.0135]],16);tube(G,[V3.add(c,[0,.002,0]),V3.add(c,[-.004,-.018,-.008])],.0055,6)}
    BM.dark(G,[14,15,16],.55);tube(G,bend([[B[0]-.042,B[1]+.010,B[2]+.034],[lerp(B[0],0,.42),B[1]+.018,B[2]+.085],[.050,hz[1]-.045,hz[2]+.085],[.040,hz[1]-.20,hz[2]+.085]],5),.0048,6)}
  else{BM.dark(G,[14,15,16],.55);tube(G,bend([[B[0]+.010,B[1]+.002,B[2]+.050],[lerp(B[0],0,.38),B[1]+.020,B[2]+.095],[-.055,hz[1]-.040,hz[2]+.075],[-.045,hz[1]-.20,hz[2]+.055]],5),.0045,6)}
  // the switch box: red stop and start on the right, indicators, horn and dip on the left
  BM.dark(G,[19,20,22],.5);const a=min(X[0],q(.02)[0])-.010,e=max(X[0],q(.02)[0])+.010;puff(G,CO,a,e,X[1]-.0215,X[1]+.0225,X[2]-.0255,X[2]+.023,.42,9);const cx=(a+e)/2,dot=(x,y,w,h,c,r=.4)=>{G.mat(0,c,r);puff(G,CO,cx+x-w,cx+x+w,X[1]+y-h,X[1]+y+h,X[2]-.031,X[2]-.021,.5,6)};
  if(m>0){dot(0,.009,.0085,.0050,[214,32,28]);dot(0,-.007,.0055,.0045,[150,154,158])}else{dot(0,.010,.0085,.0042,[232,232,228]);dot(0,-.001,.0068,.0040,[236,140,30]);dot(0,-.012,.0060,.0042,[70,72,76])}
  if(m>0){BM.dark(G,[14,15,16],.55);for(const k of[0,1])tube(G,bend([[X[0]-.010,X[1]-.012-k*.008,X[2]+.018],[lerp(X[0],0,.35),X[1]-.002-k*.010,X[2]+.070],[.030,hz[1]-.055-k*.010,hz[2]+.070],[.055,hz[1]-.17,hz[2]+.01]],5),.0034,5)}}
function handGuard(G,b,m,A,E,lo){b.id==='mitti'?BM.paint(G):BM.dark(G,[26,27,29],.55);const P=(u,v)=>{const q=v*2-1,s=sin(clamp(u*1.02)*PI);return[lerp(E[0]+m*.016,A[0]-m*.050,u),A[1]-.004+q*(.030+.026*s)-.006*u,lerp(E[2]+.006,A[2]+.075,u)+.070*pow(max(0,s),.7)-.022*q*q]};sheet(G,P,lo?4:12,lo?2:7);BM.dark(G,[16,17,18],.7);sheet(G,(u,v)=>{const p=P(u,v);return[p[0],p[1],p[2]-.004]},lo?3:8,lo?1:4);if(!lo){BM.alu(G,[160,164,170]);tube(G,bend([[E[0]+m*.004,E[1],E[2]],[E[0]+m*.018,E[1],E[2]+.030],P(.35,.5),P(.80,.5),[A[0]-m*.060,A[1],A[2]+.010]],4),.0062,6)}}

// ---------- tank cap ----------
function fuelCap(G,[y,z,a,r=.036,kind='race'],lo){const F=tilt([0,y,z],a);if(kind==='steel'){BM.steel(G);G.lathe(F,0,0,[[r,-.012],[r*1.04,.004],[r*.96,.012],[r*.5,.016],[0,.017]],lo?8:22);return}
  if(kind==='volt'){BM.dark(G,[20,21,23],.35,.3);G.lathe(F,0,0,[[r*1.15,-.008],[r*1.15,.003],[r,.006],[0,.006]],lo?8:26);BM.glow(G,[60,210,255]);G.lathe(F,0,0,[[r*.80,.0062],[r*.78,.0085],[r*.66,.0085],[r*.64,.0062]],lo?8:26);return}
  BM.dark(G,[24,25,28],.35,.5);G.lathe(F,0,0,[[r*1.26,-.010],[r*1.26,.003],[r*1.20,.006],[r*.98,.006]],lo?8:28);BM.alu(G,[176,180,186]);G.lathe(F,0,0,[[r*.98,.004],[r*.96,.009],[r*.80,.011],[r*.74,.0085],[0,.0085]],lo?8:28);if(lo)return;BM.steel(G,[214,218,224],.2);for(let i=0;i<7;i++){const q=i/7*TAU+.2;G.lathe({...F,o:loc(F,cos(q)*r*1.11,.0055,sin(q)*r*1.11)},0,0,[[.0036,0],[.0032,.0026],[.0014,.0026],[0,.001]],7)}BM.dark(G,[30,31,34],.4,.4);puff(G,F,-r*.42,r*.42,.007,.0135,-r*.30,r*.34,.4,8);BM.steel(G,[200,204,210],.2);G.lathe({...F,o:loc(F,0,.0125,0)},0,0,[[.0065,0],[.006,.0022],[0,.0022]],10)}

// ---------- the nose of a race bike: open towards the rider, black panels inside, tall smoked screen ----------
const noseCut=z=>lerp(-4,90,smooth(.37,.585,z));
function raceNose(G,b,lo,y,W,o){
  const N=[[.29,.87+y,1.02+y,.150*W,.5,.6],[.38,.845+y,1.045+y,.176*W,.5,.6],[.48,.825+y,1.055+y,.187*W,.5,.6],[.58,.815+y,1.012+y,.177*W,.5,.6],[.655,.825+y,.965+y,.146*W,.5,.6],[.705,.845+y,.925+y,.098*W,.5,.65],[.728,.866+y,.899+y,.045,.5,.7],[.735,.878+y,.886+y,.006,.5,.7]],at=(z,a,k=1)=>onBlob(N,z,a,k);
  for(const m of[-1,1]){const S=(k,z0,z1,off=0)=>(u,v)=>{const z=lerp(z0,z1,u),p=at(z,lerp(-89.5,noseCut(z)-off,v),k);return[m*p[0],p[1],p[2]]};BM.paint(G);sheet(G,S(1,.300,.735),lo?7:22,lo?5:14);
    // inside: black panel from the rim down towards the forks, a rubber edge, a few screws
    BM.dark(G,[19,20,22],.62);const I=(u,v)=>{const z=lerp(.302,.560,u),p=at(z,noseCut(z),.985);return[m*p[0]*lerp(1,.50+.10*u,v),p[1]-.004-.105*pow(v,1.25)*(1-.45*u),z+.030*v*(1-u)]};sheet(G,I,lo?4:14,lo?3:8);if(!lo){BM.dark(G,[11,12,13],.5);tube(G,[...Array(15)].map((_,i)=>{const z=lerp(.302,.575,i/14),p=at(z,noseCut(z),.998);return[m*p[0],p[1]+.001,z]}),.0042,6);BM.steel(G,[150,154,160],.3);for(const[u,v]of[[.16,.35],[.42,.55],[.72,.42]]){const p=I(u,v);G.lathe({...CO,o:p},0,0,[[.0075,-.002],[.0072,.003],[.003,.0034],[0,.001]],9)}}}
  // the shelf that carries the clocks
  BM.dark(G,[17,18,20],.6);sheet(G,(u,v)=>{const q=v*2-1,z=lerp(.470,.572,u),p=at(z,noseCut(z),.97);return[q*p[0]*.98,lerp(p[1]-.045*(1-q*q)*(1-u)-.03*(1-u),p[1]-.004,abs(q)*.0+u),z]},lo?2:6,lo?4:14);
  // smoked bubble screen
  const base=s=>{const t=abs(s),z=lerp(.588,.395,pow(t,1.35)),p=at(z,noseCut(z),1.004);return[sign(s)*p[0]*(t<.02?0:1)*min(1,t*2.4+.0),p[1],z]},H=o.tall||.150,crest=s=>[sin(s*1.42)*.128*W,1.050+y+H*pow(max(0,cos(s*1.45)),.80),.372+.040*cos(s*1.5)],scr=(s,t,k=0)=>{const A=base(s),B=crest(s),g=sin(t*PI)*.030*(1-s*s*.8);return[lerp(A[0],B[0],t),lerp(A[1],B[1],t)+g*.7,lerp(A[2],B[2],t)+g*.75-k]};
  G.mat(0,o.smoke||[9,11,15],.05,0,CF.glass);sheet(G,(u,v)=>scr(v*2-1,u),lo?4:14,lo?8:26);if(!lo){BM.dark(G,[34,37,42],.25,.2);tube(G,[...Array(31)].map((_,i)=>scr(lerp(-1,1,i/30),1)),.0026,5);BM.dark(G,[12,13,14],.5);for(const m of[-1,1])for(const s of[.42,.80]){const p=scr(m*s,.10,.004);G.lathe({o:p,r:[1,0,0],u:[0,.35,-.94],f:[0,.94,.35]},0,0,[[.0085,0],[.0080,.005],[.004,.006],[0,.003]],10)}}
  // the mouth of the air intake and the lamps
  BM.dark(G,[9,10,11],.6);for(const m of[-1,1])sheet(G,(u,v)=>{const p=at(lerp(.60,.724,u),-88+34*v+20*u,1.03);return[m*p[0]*v,p[1],p[2]]},lo?2:5,lo?1:3);
  for(const m of[-1,1]){const eye=(z0,z1,a0,a1,s,k)=>sheet(G,(u,v)=>{const z=lerp(z0,z1,u),c=lerp(a0,a1,.5)+s*(1-u),h=(a1-a0)/2*pow(sin(clamp(.10+u*.9)*PI*.55),.7),p=at(z,c+h*(v*2-1),k);return[m*p[0],p[1],p[2]]},lo?3:10,lo?2:5);BM.dark(G,[8,9,10],.3);eye(.580,.724,-44,40,16,1.022);if(o.led){BM.glow(G,[210,235,255]);eye(.590,.720,22,34,14,1.05);BM.lamp(G,CF.head,[240,248,255]);eye(.665,.718,-26,12,8,1.045)}else{BM.lamp(G,CF.head,[250,250,244]);eye(.605,.718,-28,28,15,1.045)}}
  for(const m of[-1,1])mirrorShell(G,b,m,lo,[m*.150*W,1.012+y,.500]);dashBody(G,b,lo)}
// a small tinted screen on a naked bike, and the black back of a headlamp shell as the rider sees it
function flyScreen(G,x,y0,z0,y1,z1,lo){G.mat(0,[10,12,16],.05,0,CF.glass);const P=(u,v)=>{const q=v*2-1,w=x*pow(max(0,1-pow(u,2.6)*.62),.6);return[q*w,lerp(y0,y1,u)+.018*sin(u*PI)-.05*q*q*u*u,lerp(z0,z1,u)-.07*q*q+.02*sin(u*PI)]};sheet(G,P,lo?3:10,lo?4:14);if(!lo){BM.dark(G,[30,32,36],.3,.2);tube(G,[...Array(19)].map((_,i)=>P(1,i/18)),.0024,5);for(const m of[.16,.84]){const p=P(.14,m);BM.steel(G,[160,164,170],.3);G.lathe({o:[p[0],p[1],p[2]-.002],r:[1,0,0],u:[0,.3,-.95],f:[0,.95,.3]},0,0,[[.007,0],[.0065,.004],[0,.0045]],9)}}}
