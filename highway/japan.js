'use strict';
// The second place: a city round a bay in Japan. Neon streets, an expressway by the water, cherry trees, a big bridge.
const JPT='"Dela Gothic One","Noto Sans CJK JP","Noto Sans JP","Hiragino Sans",sans-serif';
const JP={id:'jp',name:'Japan',city:1,mt:1,petal:[.95,.50,.62],start:.62,tun:[.243,.300],br:[.520,.588],water:1,
  places:[[0,'SHIBUYA'],[.075,'WANGAN LINE'],[.232,'BAY TUNNEL'],[.315,'SAKURA DORI'],[.505,'BAY BRIDGE'],[.605,'ASAKUSA'],[.73,'HAKONE PASS'],[.865,'YOKOHAMA PORT'],[.93,'SHIBUYA']],
  names:['Kenji','Yuki','Haruto','Sakura','Ren','Aoi','Takumi','Hina','Daiki','Mei','Sora'],
  traffic:['taxi','kei','deko0','bus','taxi','kei','deko1','hachi','bus','taxi','van','kaze','deko0','taxi'],
  radius:t=>oval(t)*.94+26*sin(2*t+2.6)+22*sin(3*t+.4)+13*sin(6*t+1.1)+dent(t,1.95,.15,-48)+dent(t,3.35,.17,50)+dent(t,5.0,.14,-44)+dent(t,5.75,.12,34),
  roadY:t=>8.4+1.5*sin(2*t+.4)+.9*sin(5*t+1),
  zone(s){s=mod(s,T.len);const p=s/T.len,w=mod(p+.07,1);const z={p,neon:span(w,.006,.135,.003),wangan:span(p,.080,.228,.006),tun:smooth(TUN[0]+1,TUN[0]+5,s)*(1-smooth(TUN[1]-5,TUN[1]-1,s)),cliff:span(p,.232,.314,.008),
    sakura:span(p,.322,.485,.008),bridge:smooth(BR[0]-6,BR[0]+12,s)*(1-smooth(BR[1]-12,BR[1]+6,s)),asakusa:span(p,.608,.722,.008),pass:span(p,.738,.856,.01),port:span(p,.868,.930,.003),quay:span(p,.488,.607,.004)};
    z.flat=min(1,z.quay+z.neon+z.wangan+z.sakura+z.asakusa+z.port);z.petal=z.sakura+z.asakusa*.35;return z},
  hill(s,e){
    const f=fr(s),z=zone(s),w=smooth(8,60,e),r=hypot(f.x,f.z);let dx=lerp(f.rx,f.x/r,w),dz=lerp(f.rz,f.z/r,w);const l=hypot(dx,dz);
    const x=f.x+f.rx*WALL+dx/l*e,q=f.z+f.rz*WALL+dz/l*e,n=fbm(x*.010+13,q*.010+27,4),m=noise(x*.06,q*.06);
    let h=.4+e*lerp(.26,.55,z.cliff)*(1-.35*smooth(140,420,e))+z.cliff*20*smooth(1,16,e)*(.5+n)+(n-.42)*80*smooth(8,170,e)+(m-.5)*2.4*smooth(1,12,e);
    h=lerp(h,.24+smooth(210,430,e)*(10+n*46),z.flat);if(z.tun>0)h=lerp(h,max(h,11.4+min(e,26)*.8+(m-.4)*5),z.tun);
    let y=f.y+h;if(z.bridge>0)y=lerp(y,-5+smooth(150,185,e)*13+smooth(230,430,e)*22*n,z.bridge);return[x,y,q]},
  bank(s,e){
    const f=fr(s),z=zone(s),x=f.x-f.rx*(WALL+e),q=f.z-f.rz*(WALL+e),n=noise(x*.21,q*.21)-.5;
    let y=lerp(f.y-.12,-5,pow(clamp(e/((f.y+5)*1.25)),.92))+n*1.6*smooth(.2,3,e);
    if(z.tun>0){const c=n*5+(noise(x*.05,q*.05)-.4)*12;y=lerp(y,lerp(f.y+11.4+c*smooth(0,6,e),-5,pow(clamp((e-4)/38),1.3)),z.tun)}
    if(z.neon>.5)y=e<26.5?f.y+.14:-5;if(z.port>.5)y=e<45?f.y+.14:-5;if(z.wangan>.5)y=e<1.2?f.y-.1:-5;
    if(z.bridge>0)y=lerp(y,-5,z.bridge);return[x,y,q]},
  bankRows:[0,1.0,1.4,3.5,6.5,10,14.5,20,26,27,36,44.6,45.4,54],
  tint(i,st){const z=zone(i*st);return[clamp(.62+.3*z.pass)*255,clamp(.15+.75*z.cliff)*255,z.flat*255]},bankTint:i=>[150,60,0],
  zebra:46,show:{s:31,d:-1.2,a:.62,sway:.34}};

// ---------- pieces ----------
// wall colours seen in real streets: cream tile, brick, terracotta, sea green, navy, charcoal and so on
const CITY=[[226,214,190],[206,190,164],[190,120,92],[168,86,66],[132,58,48],[214,150,122],[222,184,96],[150,146,104],[128,152,134],[120,166,160],[86,134,146],[112,140,176],[66,88,126],[52,62,82],[74,78,86],[58,58,62],[176,164,190],[236,234,228],[196,196,194],[150,142,134],[120,92,72],[96,72,60],[232,196,184],[176,196,204],[212,206,168],[92,112,98]];
const GLASSY=[[70,120,150],[60,100,130],[90,140,130],[130,110,70],[60,70,90],[110,130,150],[150,96,70],[70,130,120]];
const NEONC=[[255,60,140],[60,200,255],[255,180,50],[110,255,150],[180,90,255],[255,70,60],[255,240,220],[70,120,255]];
let lastTint=0;const tintOf=a=>{let i;do i=floor(rnd()*a.length);while(i===lastTint);lastTint=i;return a[i].map(v=>clamp(v*rr(.92,1.08),0,255))};
// how a building is lit at night: dark, mixed, office floors, warm hotel, homes, coloured club, fully lit
const LITE={dark:.07,mix:.22,office:.37,hotel:.52,home:.67,club:.82,full:.96};
// four walls of windows. style: 0 office, 1 flats, 2 glass, 3 department store, 4 ribbon windows, 5 brick, 6 tall fins, 7 hotel, 8 old block with AC
function windows(G,F,x0,x1,y0,y1,z0,z1,style,tint,lite=LITE.mix,wash=0,cut=0){
  G.mat(style,tint,lite,wash,11);const o=floor(rnd()*90)*48,oy=floor(rnd()*60)*63;
  const V=(p,n,u)=>G.v(...loc(F,...p),...[0,1,2].map(i=>F.r[i]*n[0]+F.f[i]*n[2]),u+o,p[1]-y0+oy);
  // corners may be cut off
  const c=cut,P=c?[[x0+c,z0],[x1-c,z0],[x1,z0+c],[x1,z1],[x0,z1],[x0,z0+c]]:[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];let acc=0;
  P.forEach((a,i)=>{const b=P[(i+1)%P.length],w=hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/w,0,-(b[0]-a[0])/w];G.quad(V([a[0],y0,a[1]],n,acc),V([b[0],y0,b[1]],n,acc+w),V([b[0],y1,b[1]],n,acc+w),V([a[0],y1,a[1]],n,acc));acc+=w});
  G.mat(M.conc,[150,150,150],.9);const r=P.map(([x,z])=>G.v(...loc(F,x,y1,z),0,1,0,x/3,z/3));for(let i=1;i<r.length-1;i++)G.tri(r[0],r[i],r[i+1]);
}
// a round tower made of flat strips
function roundTower(G,F,cx,cz,R,y0,y1,style,tint,lite,wash){G.mat(style,tint,lite,wash,11);const n=18,o=floor(rnd()*90)*48,oy=floor(rnd()*60)*63,w=TAU*R/n;let pr=null;for(let i=0;i<=n;i++){const a=i/n*TAU,q=[cos(a),0,sin(a)],N=[0,1,2].map(k=>F.r[k]*q[0]+F.f[k]*q[2]),row=[y0,y1].map(y=>G.v(...loc(F,cx+q[0]*R,y,cz+q[2]*R),...N,i*w+o,y-y0+oy));if(pr)G.quad(pr[0],row[0],row[1],pr[1]);pr=row}G.mat(M.conc,[150,150,150],.9);G.lathe(F,cx,cz,[[R,y1],[0,y1]],n)}
// a frame beside the road: x runs left to right as seen from the road, z points away from it
function lot(s,side,e,h=0){if(side>0){const p=hill(s,e),F=at(s);return{o:[p[0],p[1]+h,p[2]],r:F.f.map(v=>-v),u:[0,1,0],f:F.r}}const F=at(s,-WALL-e,.14+h);return{o:F.o,r:F.f,u:[0,1,0],f:F.r.map(v=>-v)}}
function upright(G,F,name,x,y0,y1,w=1.25){ // upright sign sticking out over the pavement, painted on both sides
  G.mat(0,[26,28,32],.5,.4);G.box(F,x-.11,x+.11,y0-.08,y1+.08,-w-.28,-.2);const u=ART[name];G.mat(0,[255,255,255],.35,0,12);
  for(const k of[-1,1]){const a=k>0?-w-.2:-.28,b=k>0?-.28:-w-.2;G.face(loc(F,x+k*.12,y0,a),loc(F,x+k*.12,y0,b),loc(F,x+k*.12,y1,b),loc(F,x+k*.12,y1,a),u)}
}
const glow=(G,c,k=5)=>G.mat(0,c,.4,0,k);
// the small things real buildings carry
const bits_={
  ac(G,F,x,y,z){G.mat(0,[214,214,208],.6,.1);G.box(F,x-.42,x+.42,y,y+.62,z-.30,z,1);G.mat(0,[60,62,64],.7);G.face(loc(F,x-.34,y+.07,z-.305),loc(F,x+.10,y+.07,z-.305),loc(F,x+.10,y+.55,z-.305),loc(F,x-.34,y+.55,z-.305))},
  stairs(G,F,x0,x1,y0,h,z,col){const n=floor((h-y0)/3.4);G.mat(0,col,.5,.3);for(const x of[x0,x1])G.box(F,x-.05,x+.05,y0,h,z-1.25,z-1.15);for(let i=0;i<=n;i++){const y=y0+i*3.4;G.mat(0,col,.55,.3);G.box(F,x0,x1,y-.08,y,z-1.2,z);G.box(F,x0,x1,y+.95,y+1.02,z-1.22,z-1.16);if(i<n){const a=i%2?x1-.3:x0+.3,b=i%2?x0+.3:x1-.3,Y=y+3.4;for(const[q,w]of[[z-1.15,z-.62]]){G.face(loc(F,a,y,q),loc(F,b,Y,q),loc(F,b,Y,w),loc(F,a,y,w));G.face(loc(F,a,y-.22,q),loc(F,b,Y-.22,q),loc(F,b,Y+.02,q),loc(F,a,y+.02,q))}}}},
  balconies(G,F,x0,x1,y0,h,z,rail,col,n){const step=3.0;for(let y=y0;y<h-1.5;y+=step){G.mat(0,[216,212,204],.85);G.box(F,x0,x1,y-.14,y+.02,z-1.05,z,1);if(rail===0){G.mat(0,col,.8);G.box(F,x0,x1,y,y+.98,z-1.07,z-.97)}else if(rail===1){G.mat(0,[150,190,196],.08,.2);G.box(F,x0,x1,y+.1,y+.98,z-1.06,z-1.02);G.mat(0,[226,228,230],.4,.5);G.box(F,x0,x1,y+.98,y+1.05,z-1.08,z-1.0)}else{G.mat(0,[60,64,68],.5,.4);G.box(F,x0,x1,y+.98,y+1.05,z-1.08,z-1.0);for(let x=x0;x<=x1;x+=.55)G.box(F,x-.025,x+.025,y,y+.98,z-1.05,z-1.0,1,false)}
      const w=(x1-x0)/n;for(let i=0;i<n;i++){const x=x0+i*w;if(i){G.mat(0,[232,230,222],.8);G.box(F,x-.05,x+.05,y,y+2.3,z-1.0,z)}const q=rnd();if(q<.42)bits_.ac(G,F,x+.62,y+.03,z-.35);if(q>.35&&q<.58){G.mat(0,pick([[240,240,236],[120,170,220],[240,170,190],[250,220,120]]),.95);G.box(F,x+w*.35,x+w*.72,y+.35,y+1.08,z-1.13,z-1.05)}}}},
  roof(G,F,w,l,h,lit){const q=rnd();G.mat(M.conc,[190,188,182],.9);for(const[a,b,c,d]of[[0,w,0,.25],[0,w,l-.25,l],[0,.25,0,l],[w-.25,w,0,l]])G.box(F,a,b,h,h+.8,c,d,2);
    G.mat(0,[176,178,180],.7,.1);G.box(F,w*.2,w*.45,h,h+2.6,l*.45,l*.75);for(let i=0;i<3;i++)if(rnd()<.7){const x=w*(.52+.14*i);G.mat(0,[206,208,206],.6,.2);G.box(F,x,x+1.1,h+.1,h+1.3,l*.3,l*.3+1);G.mat(0,[50,52,54],.7);G.lathe(F,x+.55,l*.3+.5,[[.4,h+1.31],[0,h+1.31]],10)}
    if(q<.34){G.mat(0,pick([[196,176,140],[170,190,200],[200,204,206]]),.7);for(const[a,b]of[[-.8,-.8],[.8,-.8],[.8,.8],[-.8,.8]])G.box(F,w*.72+a-.06,w*.72+a+.06,h,h+1.4,l*.62+b-.06,l*.62+b+.06);G.lathe(F,w*.72,l*.62,[[1.15,h+1.4],[1.15,h+3.6],[0,h+4.1]],12)}
    else if(q<.62&&w>7){const y=h+1;G.mat(0,[90,94,98],.6,.4);for(const x of[.8,w/2,w-.8]){G.box(F,x-.07,x+.07,h,y+4,.7,.84);G.box(F,x-.05,x+.05,h,y+2.4,1.9,2.0)}art(G,F,'bill'+floor(rnd()*4),.4,w-.4,y,y+4,.55,.12,[255,255,255],12)}
    else if(q<.8){G.mat(0,[200,204,208],.4,.6);G.lathe(F,w*.6,l*.5,[[.07,h],[.03,h+7]],6);G.mat(0,[255,40,30],.5,0,2);G.box(F,w*.6-.12,w*.6+.12,h+7,h+7.25,l*.5-.12,l*.5+.12);G.mat(0,[230,232,232],.4);G.lathe({o:loc(F,w*.3,h+3.2,l*.3),r:F.r,u:V3.norm([F.f[0]*-.7,.7,F.f[2]*-.7]),f:V3.norm(V3.cross(F.r,V3.norm([F.f[0]*-.7,.7,F.f[2]*-.7])))},0,0,[[.9,.3],[.5,.08],[0,0]],10)}
    else{G.mat(0,[92,122,60],.95);for(let i=0;i<5;i++)G.lathe(F,rr(.8,w-.8),rr(.7,2.2),[[.5,h+.8],[.62,h+1.5],[0,h+2.1]],6)}
    if(lit){glow(G,lit);G.box(F,-.06,w+.06,h+.78,h+.92,-.08,0)}}
};
// one building in the busy quarter. Nine kinds, so that no two neighbours look alike.
let lastKind=-1;
function cityBlock(G,s,side,w,fl,kinds){
  let kind;do kind=kinds?pick(kinds):floor(rnd()*9);while(kind===lastKind||kind===8&&w>11||kind===4&&w<9);lastKind=kind;if(kind===8)fl=min(fl,1);if(kind===4)fl=max(4,min(fl,6));
  const back=pick([0,0,0,.6,1.2]),F0=lot(s,side,1.6),F={...F0,o:loc(F0,0,0,back)},l=rr(11,15),h=4+fl*3.4,q=rnd;G.at(s,0);G.lamp=.28;
  const tint=kind===2?tintOf(GLASSY):tintOf(CITY),trim=pick(NEONC),L=LITE;
  const signs=(n,k=.8)=>{if(fl>=2)for(const x of[.5,w-.5])if(q()<k)upright(G,F,'neon'+floor(q()*10),x,4.8,min(h-.3,4.8+rr(4.2,7.6)),rr(1.0,1.5))};
  const screen=(x,y,X,Y)=>{G.mat(0,[24,26,30],.5);G.box(F,x-.2,X+.2,y-.2,Y+.2,-.2,0);G.mat(0,[255,255,255],.3,0,13);G.face(loc(F,x,y,-.22),loc(F,X,y,-.22),loc(F,X,Y,-.22),loc(F,x,Y,-.22),[rnd()*9,0,rnd()*9+1,1])};
  if(kind===0){ // narrow block of little bars: stairs outside, a sign for every floor
    windows(G,F,0,w,4,h,0,l,pick([5,8]),tint,pick([L.mix,L.club,L.home]),q()<.4?rnd()*.9+.05:0);bits_.stairs(G,F,w-2.6,w-.1,4,h,0,pick([[180,60,44],[90,96,100],[60,110,90],[214,210,200]]));
    G.mat(0,[40,42,46],.5,.3);G.box(F,.15,1.75,4.4,h-.4,-.34,-.1);for(let y=4.6;y<h-1.6;y+=1.7){const i=floor(q()*12);art(G,F,'kanban'+i,.25,1.65,y,y+1.35,-.36,0,[255,255,255],12)}for(let y=5;y<h-2;y+=3.4)if(q()<.75)bits_.ac(G,F,rr(2.6,max(2.7,w-3.4)),y,0)}
  else if(kind===1){ // flats: balconies, washing, air conditioners
    windows(G,F,0,w,4,h,0,l,1,tint,L.home);bits_.balconies(G,F,.3,w-.3,4.1,h,0,floor(q()*3),tintOf(CITY),max(2,round(w/4.2)));signs(1,.35)}
  else if(kind===2){ // glass front with fins, cut corners and a line of light
    windows(G,F,0,w,4,h,0,l,pick([2,6]),tint,pick([L.office,L.full,L.club]),q()<.6?rnd()*.9+.05:0,q()<.5?1.6:0);G.mat(0,pick([[230,232,234],[60,62,66],[190,150,90]]),.35,.6);for(let x=1.8;x<w-1.2;x+=pick([1.7,2.6]))G.box(F,x-.04,x+.04,4.2,h+.5,-.32,0,1,false);glow(G,trim);for(const x of[1.7,w-1.7])G.box(F,x-.05,x+.05,4.2,h+.4,-.40,-.32)}
  else if(kind===3){ // brick with stone bands and a cornice
    windows(G,F,0,w,4,h,0,l,5,pick([[168,86,66],[150,70,56],[186,122,88],[120,62,52],[196,160,120]]),pick([L.hotel,L.home,L.mix]));G.mat(M.conc,[226,218,200],.85);for(let y=4;y<h;y+=6.8)G.box(F,-.12,w+.12,y,y+.3,-.16,0,2);G.box(F,-.35,w+.35,h-.2,h+.5,-.5,l*.2,2);G.box(F,-.2,w+.2,h-.7,h-.2,-.28,0,2);for(const x of[.3,w-.3])G.box(F,x-.3,x+.3,4,h-.7,-.14,0,2);signs(1,.3)}
  else if(kind===4){ // department store: plain walls, one big screen, long cloth banners
    windows(G,F,0,w,4,h,0,l,3,tint,L.mix,rnd()*.9+.05);screen(w*.12,h*.42,w*.66,min(h-1,h*.42+w*.36));for(let i=0;i<2;i++){const x=w*(.74+.13*i);G.mat(0,pick([[216,40,60],[30,80,170],[240,190,50],[40,140,100]]),.9);G.box(F,x,x+w*.09,h*.38,h-1.2,-.3,-.24)}glow(G,trim);G.box(F,-.05,w+.05,h-.5,h-.3,-.1,0);G.box(F,-.05,w+.05,4.5,4.66,-.1,0)}
  else if(kind===5){ // coloured panels and a neon frame: games and karaoke
    windows(G,F,0,w,4,h,0,l,7,pick([[58,58,62],[52,62,82],[236,234,228]]),L.club,rnd()*.9+.05);const n=max(2,round(w/3));for(let i=0;i<n;i++)for(let y=4.3;y<h-3;y+=3.4)if(q()<.5){G.mat(0,pick([[230,60,90],[250,190,40],[40,150,200],[90,190,120],[150,80,200],[240,120,50]]),.45,.1);G.box(F,i*w/n+.12,(i+1)*w/n-.12,y,y+3.0,-.26,0)}
    glow(G,trim,14);for(const[a,b,c,d]of[[0,w,h-.2,h],[0,w,4.2,4.4],[0,.2,4.2,h],[w-.2,w,4.2,h]])G.box(F,a,b,c,d,-.42,-.28);signs(1,.6);if(fl>4)screen(w*.2,h-5.4,w*.8,h-1.8)}
  else if(kind===6){ // stepped block with planted terraces
    const h1=4+max(1,ceil(fl*.5))*3.4;windows(G,F,0,w,4,h1,0,l,4,tint,pick([L.office,L.mix]));if(h>h1)windows(G,F,w*.08,w*.92,h1,h,2.4,l,4,tint,pick([L.office,L.hotel]));G.mat(M.conc,[214,210,202],.85);G.box(F,0,w,h1,h1+.7,-.05,.35,2);for(let i=0;i<w/1.3;i++){G.mat(0,pick([[96,128,62],[120,146,74],[84,112,60],[200,120,140]]),.95);G.lathe(F,.7+i*1.25,.75,[[.42,h1+.4],[.62,h1+1.1],[.3,h1+1.6],[0,h1+1.75]],6)}signs(1,.5)}
  else if(kind===7){ // little box rooms stacked up
    windows(G,F,0,w,4,h,.5,l,7,tint,L.hotel);const n=max(2,round(w/3.4));for(let i=0;i<n;i++)for(let k=0;k<fl;k++){const x=i*w/n+.15,X=(i+1)*w/n-.15,y=4.15+k*3.4,o=((i*7+k*13)%5)*.13;G.mat(0,(i+k)%4?[232,230,224]:tint,.7);for(const[a,b,c,d]of[[x,X,y,y+.25],[x,X,y+2.7,y+2.95],[x,x+.22,y,y+2.95],[X-.22,X,y,y+2.95]])G.box(F,a,b,c,d,-o-.2,.5)}}
  else{ // an old two-storey wooden house left between the tall ones
    G.mat(M.shoji,[255,250,240],.7,0,15);G.box(F,0,w,3.4,6.4,.3,l,2.95,false);G.mat(M.kawara,[236,240,246],.55);const e=.9,Q=(x,y,z)=>loc(F,x,y,z);G.face(Q(-.5,6.2,-e),Q(w+.5,6.2,-e),Q(w+.5,8.6,l/2),Q(-.5,8.6,l/2),[0,4,w/1.6,0]);G.face(Q(w+.5,6.2,l+e),Q(-.5,6.2,l+e),Q(-.5,8.6,l/2),Q(w+.5,8.6,l/2),[0,4,w/1.6,0]);G.mat(M.wood,[150,110,80],.8);for(const x of[0,w]){const a=[Q(x,6.3,.3),Q(x,6.3,l),Q(x,8.5,l/2)],n=F.r.map(v=>v*(x?1:-1));G.tri(...a.map((p,i)=>G.v(...p,...n,i,i>1?1:0)))}for(let i=0;i<w/1.5;i++)chochin(G,F,.8+i*1.5,3.05,-.55,.26,.36,i%2)}
  // the shop at street level
  const pil=pick([[120,124,130],[70,72,76],[206,196,178],[150,96,70]]);G.mat(M.tile,pil,.4);G.box(F,0,.35,0,4,0,l,1.2);G.box(F,w-.35,w,0,4,0,l,1.2);G.box(F,0,w,3.3,4,-.05,l,1.2);const n=max(1,round((w-.7)/5.4)),same=q()<.5?floor(q()*12):-1;
  for(let i=0;i<n;i++)art(G,F,'mise'+(same<0?floor(q()*12):same),.35+i*(w-.7)/n,.35+(i+1)*(w-.7)/n,.05,3.3,.35,0,[232,228,222],6);
  const kb=floor(q()*12),st=floor(q()*3);if(kind!==8)art(G,F,'kanban'+kb,st===1?w*.18:.1,st===1?w*.82:w-.1,3.35,st===2?4.65:4.3,-.12,0,[255,255,255],12);
  if(q()<.7){const a=pick([[190,40,40],[40,90,150],[230,230,226],[40,120,90],[226,150,50],[50,52,58],[150,60,110]]),k=5;for(let i=0;i<w/1.2-1;i++){G.mat(0,i%2&&q()>.1?a:st?a:[240,238,230],.85);const x=.2+i*1.2,X=min(w-.2,x+1.2);G.face(loc(F,x,2.7,-1.3),loc(F,X,2.7,-1.3),loc(F,X,3.25,-.05),loc(F,x,3.25,-.05))}}
  if(kind!==8)bits_.roof(G,F,w,l,h,q()<.35?trim:null);
  G.lamp=0;
}
function tower(G,s,e,w,l,h,layer){
  const F=lot(s,1,e,-1.5),L=LITE,k=rnd(),glass=k<.42,style=glass?pick([2,2,6,4]):pick([0,1,3,4,5,7,8]),t=glass?tintOf(GLASSY):tintOf(CITY),lite=style===1||style===8?L.home:style===7?L.hotel:pick([L.office,L.mix,L.mix,L.full,L.dark]),wash=rnd()<.3?rnd()*.9+.05:0;G.at(s,layer);
  const shape=h>30?floor(rnd()*6):0;let top=h,tw=[0,w,0,l];
  if(shape===1){windows(G,F,0,w,0,h*.55,0,l,style,t,lite,wash);windows(G,F,w*.14,w*.86,h*.55,h*.82,l*.14,l*.86,style,t,lite);windows(G,F,w*.3,w*.7,h*.82,h,l*.3,l*.7,style,t,lite);tw=[w*.3,w*.7,l*.3,l*.7]}
  else if(shape===2){roundTower(G,F,w/2,l/2,min(w,l)*.5,0,h,style===8?0:style,t,lite,wash);tw=[w*.35,w*.65,l*.35,l*.65]}
  else if(shape===3){windows(G,F,0,w*.46,0,h,0,l,style,t,lite,wash);windows(G,F,w*.54,w,0,h*.86,0,l,style,t,lite,wash);windows(G,F,w*.44,w*.56,0,h*.8,l*.2,l*.8,2,GLASSY[4],L.full);tw=[0,w*.46,0,l]}
  else if(shape===4){windows(G,F,0,w,0,h,0,l,style,t,lite,wash,min(w,l)*.24)}
  else windows(G,F,0,w,0,h,0,l,style,t,lite,wash);
  // tops: plant room, lit crown, mast, sloping glass
  const[a,b,c,d]=tw,q=rnd();if(q<.3){G.mat(M.conc,[170,170,168],.9);G.box(F,lerp(a,b,.2),lerp(a,b,.8),h,h+4,lerp(c,d,.2),lerp(c,d,.8),3)}else if(q<.55){glow(G,pick(NEONC));G.box(F,a-.15,b+.15,h-1.5,h-.4,c-.15,d+.15);G.mat(0,[70,74,80],.5,.3);G.box(F,a+1,b-1,h,h+2.5,c+1,d-1)}
  else if(q<.72&&h>40){G.mat(0,[210,214,218],.4,.5);G.lathe(F,(a+b)/2,(c+d)/2,[[1.2,h],[.6,h+4],[.12,h+16],[0,h+16]],8);G.mat(0,[255,40,30],.5,0,2);G.box(F,(a+b)/2-.3,(a+b)/2+.3,h+16,h+16.6,(c+d)/2-.3,(c+d)/2+.3)}
  else if(q<.85&&shape!==2){G.mat(0,t,.3,.3);const y=h+(b-a)*.35;G.face(loc(F,a,h,c),loc(F,b,h,c),loc(F,b,y,d),loc(F,a,y,d));for(const x of[a,b]){const p=[loc(F,x,h,c),loc(F,x,h,d),loc(F,x,y,d)],n=F.r.map(v=>v*(x===b?1:-1));G.tri(...p.map(v=>G.v(...v,...n)))}G.face(loc(F,b,h,d),loc(F,a,h,d),loc(F,a,y,d),loc(F,b,y,d))}
  if(h>42){G.mat(0,[255,40,30],.5,0,2);for(const[x,z]of[[a+.4,c+.4],[b-.4,d-.4]])G.box(F,x-.3,x+.3,h,h+.8,z-.3,z+.3)}
  if(glass&&rnd()<.35){glow(G,pick(NEONC));for(const x of[a,b])G.box(F,x-.18,x+.18,0,h,c-.18,c+.18)}
}
function townhouse(G,s,side,e,w){ // wooden town house with a tiled roof
  const F=lot(s,side,e,.1),l=rr(7,9),h=pick([3.2,5.9]);G.at(s,0);G.lamp=.5;G.mat(M.conc,[170,168,162],.9);G.box(F,-.1,w+.1,-3,.12,-.1,l+.1,2);G.mat(M.shoji,[255,250,240],.7,0,15);G.box(F,0,w,.1,h,0,l,2.95,false);
  const eave=(y,out,x0,x1,z0,z1)=>{G.mat(M.kawara,[236,240,246],.55);const q=(x,y,z)=>loc(F,x,y,z);G.face(q(x0,y,z0-out),q(x1,y,z0-out),q(x1,y+out*.62,z0),q(x0,y+out*.62,z0),[0,out/1.6,(x1-x0)/1.6,0])};
  if(h>4)eave(2.9,1.1,-.3,w+.3,0,0);const rise=l*.27,mid=l/2,o=.8;G.mat(M.kawara,[236,240,246],.55);
  for(const k of[-1,1]){const z0=k<0?-o:l+o,q=[[-.5,z0,h-.35],[w+.5,z0,h-.35],[w+.5,mid,h+rise],[-.5,mid,h+rise]],L=hypot(mid+o,rise+.35)/1.6;G.face(...(k<0?q:[q[1],q[0],q[3],q[2]]).map(([x,z,y])=>loc(F,x,y,z)),[0,L,(w+1)/1.6,0])}
  G.mat(0,[64,70,78],.5);G.box(F,-.6,w+.6,h+rise-.1,h+rise+.28,mid-.2,mid+.2);G.mat(M.wood,[150,110,80],.8);for(const x of[-.02,w+.02]){const a=[loc(F,x,h-.1,0),loc(F,x,h-.1,l),loc(F,x,h+rise,mid)],n=F.r.map(v=>v*(x>0?1:-1));G.tri(...a.map((p,i)=>G.v(...p,...n,i,i>1?1:0)))}
  // cloth over the door and a paper lantern
  art(G,F,'noren'+floor(rnd()*3),w*.3,w*.7,1.75,2.6,-.12,0,[255,255,255],10);chochin(G,F,w*.18,2.2,-.45,.30,.42);G.lamp=0;
}
const chochin=(G,F,x,y,z,r,h,white)=>{G.mat(0,white?[255,226,170]:[255,84,46],.7,0,2);G.lathe(F,x,z,[[r*.5,y-h],[r*.92,y-h*.55],[r,y],[r*.92,y+h*.55],[r*.5,y+h]],8);G.mat(0,[20,18,16],.6);for(const k of[-1,1])G.lathe(F,x,z,[[r*.52,y+k*h-.03],[r*.52,y+k*h+.05],[0,y+k*h+.05]],8)};
function torii(G,s,k=1,off=0){ // the great red gate
  const F=at(s,off);G.at(s,0);G.lamp=.45;const red=[214,58,30],X=10.1*k,H=12.2*k;
  for(const sd of[-1,1]){G.mat(0,[30,30,32],.6);G.lathe(F,sd*X,0,[[.95*k,-8],[.95*k,1.5*k],[.8*k,1.5*k]],16);G.mat(0,red,.32);G.lathe(F,sd*X,0,[[.74*k,1.4*k],[.62*k,H]],16)}
  G.mat(0,red,.32);G.box(F,-X-2.1*k,X+2.1*k,H*.74,H*.74+.95*k,-.34*k,.34*k);G.box(F,-.4*k,.4*k,H*.74+.9*k,H,-.3*k,.3*k);
  const n=14;for(let i=0;i<n;i++){const y=u=>H+pow(abs(u),2.2)*1.15*k,a=-1+i*2/n,b=-1+(i+1)*2/n,W=X+3.4*k;for(const[c,h0,h1,d]of[[red,-.05,.72,.5],[[26,27,30],.72,1.12,.78]]){G.mat(0,c,.35);const P=(u,h,z)=>loc(F,u*W,y(u)+h*k,z*k);
    G.face(P(a,h0,-d),P(b,h0,-d),P(b,h1,-d),P(a,h1,-d));G.face(P(b,h0,d),P(a,h0,d),P(a,h1,d),P(b,h1,d));G.face(P(a,h1,-d),P(b,h1,-d),P(b,h1,d),P(a,h1,d));G.face(P(a,h0,d),P(b,h0,d),P(b,h0,-d),P(a,h0,-d))}}
  G.mat(0,[214,164,60],.3,.8);G.box(F,-.95*k,.95*k,H*.74+.35*k,H*.74+2.9*k,-.62*k,-.40*k);art(G,F,'gaku',-.82*k,.82*k,H*.74+.48*k,H*.74+2.78*k,-.64*k,0,[255,255,255],10);G.lamp=0;
}
function pagoda(G,s,e){
  const p=hill(s,e),f=at(s),F={o:[p[0],p[1],p[2]],r:f.f,u:[0,1,0],f:f.r};G.at(s,0);G.lamp=.35;G.mat(M.wall,[214,210,200],.9);G.box(F,-7,7,-3,1.4,-7,7,2.4);
  let y=1.4;for(let i=0;i<5;i++){const w=4.6-i*.55,h=3.1-i*.12,r=w+2.5-i*.12;G.mat(0,[206,60,36],.5);for(const x of[-w,-w/3,w/3,w])for(const z of[-w,w]){G.box(F,x-.2,x+.2,y,y+h,z-.2,z+.2);G.box(F,z-.2,z+.2,y,y+h,x-.2,x+.2)}G.mat(M.shoji,[255,246,230],.7,0,15);G.box(F,-w+.1,w-.1,y,y+h,-w+.1,w-.1,2.95);G.mat(0,[206,60,36],.5);G.box(F,-w-.7,w+.7,y,y+.3,-w-.7,w+.7);
    const yr=y+h;for(let k=0;k<4;k++){const c=[1,0,-1,0][k],q=[0,1,0,-1][k],P=(a,o,h)=>loc(F,a*c-o*q,h,a*q+o*c);G.mat(M.kawara,[210,216,224],.5);const t=i<4?w-.5:.35,rise=i<4?1.35:2.6;for(const[a0,a1]of[[-1,0],[0,1]]){const lift=a=>abs(a)*.55;G.face(P(a0*r,r,yr+lift(a0)-.25),P(a1*r,r,yr+lift(a1)-.25),P(a1*t,t,yr+rise),P(a0*t,t,yr+rise),[a0*r/1.6,2.4,a1*r/1.6,0])}
      G.mat(0,[255,214,140],.5,0,2);G.box({o:P(r-.3,r-.3,yr-.35),r:F.r,u:F.u,f:F.f},-.16,.16,-.3,.2,-.16,.16)}y=yr+(i<4?1.15:2.4)}
  G.mat(0,[214,170,70],.25,.95);G.lathe(F,0,0,[[.3,y],[.12,y+.5],[.12,y+6.5],[0,y+7]],8);for(let i=0;i<7;i++)G.lathe(F,0,0,[[.14,y+1+i*.62],[.62-i*.05,y+1.1+i*.62],[.14,y+1.2+i*.62]],12);G.lamp=0;
}
function templeGate(G,s,e){ // red gate with one giant lantern
  const p=hill(s,e),f=at(s),F={o:p,r:f.f.map(v=>-v),u:[0,1,0],f:f.r};G.at(s,0);G.lamp=.4;const red=[204,48,30];G.mat(0,red,.4);for(const x of[-6.4,-2.6,2.6,6.4])for(const z of[0,4.5])G.lathe(F,x,z,[[.42,-1],[.4,6.6]],12);G.mat(0,[238,232,220],.8);for(const m of[-1,1])G.box(F,min(m*2.8,m*6.2),max(m*2.8,m*6.2),.2,5.8,2,2.4);G.mat(0,red,.4);G.box(F,-7.2,7.2,5.9,6.8,-.5,5);
  G.mat(M.kawara,[214,220,228],.5);for(const k of[-1,1]){const z0=k<0?-2.4:6.9,q=[[-9,z0,6.9],[9,z0,6.9],[7.4,2.25,10],[-7.4,2.25,10]];G.face(...(k<0?q:[q[1],q[0],q[3],q[2]]).map(([x,z,y])=>loc(F,x,y,z)),[0,3.4,11,0])}G.mat(0,[60,66,74],.5);G.box(F,-7.8,7.8,9.9,10.4,2,2.5);
  G.mat(0,[255,70,40],.6,0,2);G.lathe(F,0,2.2,[[.8,2.6],[1.45,3.1],[1.6,4.1],[1.45,5.1],[.8,5.6]],18);G.mat(0,[24,20,18],.5);for(const y of[2.5,5.5])G.lathe(F,0,2.2,[[.86,y],[.86,y+.22],[0,y+.22]],16);art(G,F,'matsuri',-.62,.62,3.2,5,.52,0,[255,255,255],12);G.lamp=0;
}
function bayBridge(G,white=[236,240,244]){
  const[a,b]=BR,L=b-a,ta=a+L*.24,tb=b-L*.24,H=37,X=9.7;
  G.mat(M.conc,[206,208,210],.7);G.A=.9;sweep(G,a-8,b+8,6,[[9.0,.2],[9.0,-1.7]],3);sweep(G,a-8,b+8,6,[[-9.0,-1.7],[-9.0,.2]],3);G.A=.4;sweep(G,a-8,b+8,6,[[9.0,-1.7],[-9.0,-1.7]],3);
  for(const s of[a,b]){const F=at(s);G.at(s,0);G.mat(M.conc,[190,190,188],.85);G.box(F,-8.4,8.4,-26,-1.6,-2.5,2.5,3)}
  for(const s of[ta,tb]){const F=at(s);G.at(s,3);G.lamp=.4;for(const m of[-1,1]){const x=m*X;G.mat(0,white,.45,.1);G.box(F,x-1,x+1,-28,H,-1.5,1.5);G.mat(0,[255,40,30],.5,0,2);G.box(F,x-.3,x+.3,H+.5,H+1.1,-.3,.3)}G.mat(0,white,.45,.1);for(const y of[13.5,H-3.2])G.box(F,-X,X,y,y+2.4,-1.1,1.1);G.box(F,-X-1,X+1,-3.6,-1.7,-1.6,1.6);
    for(const m of[-1,1])for(let y=4;y<H;y+=3.3){G.mat(0,[120,200,255],.4,0,14);G.box(F,m*X-1.06,m*X+1.06,y,y+.16,-1.56,1.56,9)}}
  G.lamp=0;const Y=s=>s<ta?lerp(1.4,H,pow((s-a)/(ta-a),1.25)):s>tb?lerp(1.4,H,pow((b-s)/(b-tb),1.25)):5+(H-5)*pow((s-(a+b)/2)/((tb-ta)/2),2);
  const n=round(L/6.2);for(const d of[-X,X])for(let i=0;i<n;i++){const s0=a+i*L/n,s1=a+(i+1)*L/n,p=at(s0,d,Y(s0)).o,q=at(s1,d,Y(s1)).o,f=V3.norm(V3.sub(q,p)),r=V3.norm(V3.cross(f,[0,1,0])),u=V3.cross(r,f);G.at(s0,0);G.mat(0,white,.4,.2);G.box({o:p,r,u,f},-.2,.2,-.2,.2,0,hypot(...V3.sub(q,p)));
    if(i){G.box(at(s0,d),-.05,.05,0,Y(s0),-.05,.05);G.mat(0,[255,255,255],.4,0,14);const B=at(s0,d,Y(s0));G.box(B,-.28,.28,.2,.62,-.28,.28,2)}}
}
function wheel(G,s,e){ // big wheel on the quay, facing the traffic
  const F0=at(s,-WALL-e,.14),F={o:F0.o,r:F0.r,u:[0,1,0],f:F0.f},R=19,C=23.5;G.at(s,3);G.mat(0,[232,236,240],.4,.3);
  for(const z of[-2.4,2.4])for(const m of[-1,1]){const a=loc(F,m*9,0,z*1.6),b=loc(F,0,C,z*.6),f=V3.norm(V3.sub(b,a)),r=V3.norm(V3.cross(f,F.f)),u=V3.cross(r,f);G.box({o:a,r,u,f},-.35,.35,-.35,.35,0,hypot(...V3.sub(b,a)))}
  const P=(a,r,z)=>loc(F,cos(a)*r,C+sin(a)*r,z);const bar=(a,b,w)=>{const f=V3.norm(V3.sub(b,a)),r=V3.norm(V3.cross(f,F.f)),u=V3.cross(r,f);G.box({o:a,r,u,f},-w,w,-w,w,0,hypot(...V3.sub(b,a)),2)};
  for(let i=0;i<20;i++){const a=i/20*TAU,b=(i+1)/20*TAU;G.mat(0,[232,236,240],.4,.3);for(const z of[-1.2,1.2])bar(P(a,R,z),P(b,R,z),.12);bar(P(a,1,0),P(a,R,0),.07);G.mat(0,pick([[230,70,80],[70,150,220],[240,190,60],[90,190,130]]),.4);const c=P(a,R+1.1,0);G.lathe({o:c,r:F.r,u:F.u,f:F.f},0,0,[[.4,-1.1],[1,-.7],[1,.5],[.5,1],[0,1.1]],8);
    G.mat(0,[255,255,255],.4,0,14);for(let k=3;k<=R;k+=2.6){const q=P(a,k,-.3);G.box({o:q,r:F.r,u:F.u,f:F.f},-.17,.17,-.17,.17,-.1,.1,1/(k*.02+.01))}}
}
function lattice(G,s,e,H){ // red and white broadcasting tower
  const p=hill(s,e),F={o:p,r:[1,0,0],u:[0,1,0],f:[0,0,1]},w=y=>1.1+20*pow(1-y/H,2.3);G.at(s,3);const N=15;for(let i=0;i<N;i++){const y0=H*i/N,y1=H*(i+1)/N,a=w(y0),b=w(y1),c=i%2?[240,240,236]:[222,62,34];
    for(let k=0;k<4;k++){const q=[[1,1],[-1,1],[-1,-1],[1,-1]],A=q[k],B=q[(k+1)%4],bar=(x,y,t)=>{const f=V3.norm(V3.sub(y,x)),r=V3.norm(V3.cross(f,[.3,1,.2])),u=V3.cross(r,f);G.mat(0,c,.45,.1);G.box({o:x,r,u,f},-t,t,-t,t,0,hypot(...V3.sub(y,x)))},P=(q,y,m)=>loc(F,q[0]*m,y,q[1]*m),t=.18+.5*(1-i/N);bar(P(A,y0,a),P(A,y1,b),t);bar(P(A,y0,a),P(B,y1,b),t*.5);bar(P(A,y1,b),P(B,y1,b),t*.5)}
    if(i>1){G.mat(0,[255,170,80],.5,0,2);G.box(F,-b-.1,b+.1,y1-.3,y1+.3,-b-.1,b+.1)}}
  G.mat(0,[230,234,238],.4);for(const y of[.42,.68]){const q=w(H*y)+1.6;G.box(F,-q,q,H*y,H*y+4,-q,q)}G.mat(0,[222,62,34],.4);G.box(F,-.5,.5,H,H*1.16,-.5,.5);
}
const BOX=[[190,52,40],[36,92,150],[40,120,84],[214,130,40],[150,152,156],[96,60,120]];
function containers(G,s,side,e){const F=lot(s,side,e),n=floor(rr(2,5));G.at(s,0);for(let i=0;i<2;i++)for(let k=0;k<n-(i&&rnd()<.5?1:0);k++){G.mat(M.iron,pick(BOX).map(v=>min(255,v*1.25)),.6,.2);G.box(F,.1,12.1,k*2.62,k*2.62+2.55,i*2.7,i*2.7+2.45,1.25)}}
function crane(G,s,e){const F0=at(s,-WALL-e,.14),F={o:F0.o,r:F0.r,u:[0,1,0],f:F0.f};G.at(s,3);const c=[214,72,40];for(const z of[-8,8]){for(const x of[-9,9]){G.mat(0,c,.5,.1);G.box(F,x-.7,x+.7,0,30,z-.7,z+.7)}G.box(F,-9,9,15,16.4,z-.5,z+.5);G.box(F,-9,9,29,30.6,z-.6,z+.6)}G.mat(0,[236,236,232],.5,.1);for(const z of[-2.6,2.6])G.box(F,-46,18,30.6,32.4,z-.5,z+.5);for(let x=-44;x<18;x+=6)G.box(F,x-.2,x+.2,31,31.6,-2.6,2.6);G.mat(0,c,.5,.1);G.box(F,-1,1,30,46,-1,1);G.mat(0,[60,62,64],.5);for(const x of[-42,16]){const a=loc(F,0,46,0),b=loc(F,x,32.4,0),f=V3.norm(V3.sub(b,a)),r=V3.norm(V3.cross(f,F.f)),u=V3.cross(r,f);G.box({o:a,r,u,f},-.12,.12,-.12,.12,0,hypot(...V3.sub(b,a)))}
  G.mat(0,[255,60,40],.5,0,2);G.box(F,-.3,.3,46,46.7,-.3,.3);G.box(F,-46.3,-45.7,32.4,33,-.3,.3);G.mat(0,[255,240,210],.5,0,2);for(const x of[-9,9])for(const z of[-8,8])G.box(F,x-.4,x+.4,28,28.5,z-.4,z+.4)}
function overhead(G,s,i,wide){ // green motorway board on a frame
  const F=at(s);G.at(s,0);G.lamp=.4;G.mat(0,[170,176,180],.4,.7);for(const x of wide?[-8,8]:[-8])G.lathe(F,x,0,[[.24,0],[.18,8]],8);G.box(F,-8,wide?8:2.4,7.6,7.85,-.12,.12);G.box(F,-8,wide?8:2.4,6.0,6.2,-.12,.12);G.mat(0,[60,64,66],.5);G.box(F,-6.4,.6,5.5,8.3,-.24,-.16);art(G,F,'road'+i,-6.3,.5,5.6,8.2,-.27,0,[255,255,255],10);if(wide){G.mat(0,[60,64,66],.5);G.box(F,1.4,7.2,5.8,8.1,-.24,-.16);art(G,F,'road'+(i+1)%5,1.5,7.1,5.9,8.0,-.27,0,[255,255,255],10)}G.lamp=0;
}

// ---------- everything solid ----------
JP.build=function(){
  const G=new Geo(),len=T.len,CH=len/CHUNKS;G.at=(s,l)=>G.use((floor(mod(s,len)/CH)%CHUNKS)+'|'+(l||0));
  const m=p=>p*len,a=TUN[1],b=len+TUN[0],neon=[m(.936),m(1.065)];
  // pavement with the raised yellow strip, kerbs, crash barriers
  G.mat(M.conc,[200,200,198],.85);G.A=1;sweep(G,a,b,4,[[8.6,.16],[9.5,.12],[9.5,-.9]],2);G.mat(M.tile,[176,170,164],.75);sweep(G,a,b,4,[[-8.95,.16],[-6.66,.16]],1.6);sweep(G,a,b,4,[[6.66,.16],[8.6,.16]],1.6);
  G.mat(0,[232,182,40],.8);for(const[u,v]of[neon,[m(.322),m(.485)],[m(.608),m(.722)]])for(const d of[-7.75,7.45])sweep(G,u,v,4,[[d,.175],[d+.32,.175]],1);
  G.mat(M.conc,[226,226,222],.75);sweep(G,a,b,4,[[-6.66,.16],[-6.44,.16],[-6.4,0]],1.4);sweep(G,a,b,4,[[6.4,0],[6.44,.16],[6.66,.16]],1.4);
  const beam=[[7.03,.42],[6.95,.46],[6.95,.53],[7.03,.575],[7.03,.62],[6.95,.665],[6.95,.735],[7.03,.775]],left=beam.map(p=>[-p[0],p[1]]).reverse();G.mat(0,[226,230,234],.3,.6);
  for(const[u,v]of[[m(1.066),b],[a,m(.322)],[m(.485),m(.608)],[m(.722),m(.935)]]){sweep(G,u,v,4,left,1,true);if(u>m(.9)||true)sweep(G,u,v,4,beam,1,true)}
  G.mat(M.conc,[196,196,194],.85);for(const[u,v]of[[m(1.066),b],[a,BR[0]-8],[BR[1]+8,m(.867)]]){G.A=.85;sweep(G,u,v,4,[[-9.15,-2.6],[-9.15,.36],[-8.8,.36],[-8.8,.16]],3)}G.A=1;
  G.mat(0,[214,220,224],.4,.5);for(const[u,v]of[[m(1.066),b],[a,m(.867)]])sweep(G,u,v,4,[[-8.99,1.30],[-8.99,1.38],[-8.91,1.38],[-8.91,1.30]],1);sweep(G,BR[0]-8,BR[1]+8,4,[[8.91,1.30],[8.91,1.38],[8.99,1.38],[8.99,1.30]],1);
  // sound walls on the expressway
  for(const[p,q]of[[.118,.152],[.186,.226]]){G.mat(M.conc,[200,202,204],.8);sweep(G,m(1+p),m(1+q),4,[[8.7,.16],[8.7,1.1]],3);G.mat(M.iron,[176,206,204],.45,.3);sweep(G,m(1+p),m(1+q),4,[[8.72,1.1],[8.72,3.1],[8.5,3.5]],2);for(let s=m(p);s<m(q);s+=4){G.at(s,1);G.mat(0,[120,126,130],.5,.5);G.box(at(s,8.66),-.07,.07,0,3.4,-.07,.07)}}
  // quay walls
  G.mat(M.conc,[176,176,174],.9);sweep(G,neon[0],neon[1],6,[[-WALL-26.4,-14],[-WALL-26.4,.6],[-WALL-25.8,.6],[-WALL-25.8,.1]],3);sweep(G,m(.869),m(.93),6,[[-WALL-44.9,-14],[-WALL-44.9,.5],[-WALL-44.3,.5],[-WALL-44.3,.1]],3);
  gantry(G);tunnel(G,{band:M.tile,face:M.conc,side:M.tile});bayBridge(G);torii(G,m(.334));torii(G,m(.655),.99);pagoda(G,m(.668),34);templeGate(G,m(.640),4.5);lattice(G,m(.108),130,118);wheel(G,m(.9315),22);
  overhead(G,m(.088),0,true);overhead(G,m(.172),2,true);overhead(G,m(.60),3,false);overhead(G,m(.862),1,false);
  // neon quarter: both sides, then taller blocks behind
  for(const sd of[1,-1])for(let s=neon[0]+4;s<neon[1]-10;){const w=pick([8,10,11,13,15]);if(sd<0&&s<m(.943)){s+=6;continue}{const fl=floor(rr(sd>0?3:2,sd>0?10:7));if(rnd()<.30)modular(G,sd>0?s+w:s,sd,w-.4,min(fl,7));else cityBlock(G,sd>0?s+w:s,sd,w-.5,fl)}s+=w+(rnd()<.16?3.5:0)}
  for(let s=neon[0]-10;s<neon[1]+20;s+=rr(20,28))tower(G,s,rr(20,26),rr(15,22),rr(14,20),rr(30,64),3);
  for(let s=m(.078);s<m(.226);s+=rr(20,34))tower(G,s,rr(10,22),rr(14,24),rr(14,22),rr(16,52),0);
  for(const[p,q]of[[.94,1.226],[.33,.485],[.61,.72],[.868,.93]])for(let s=m(p);s<m(q);s+=rr(17,30))for(const e of[rr(58,90),rr(110,160),rr(190,250)])if(p>.9&&p<1||rnd()<.62)tower(G,s,e,rr(14,30),rr(14,26),(p>.9&&p<1?1:.62)*rr(24,96),3);
  for(let s=m(.49);s<m(.605);s+=rr(20,30))for(const e of[rr(205,240),rr(270,340)])tower(G,s,e,rr(16,30),rr(14,26),rr(24,80),3);
  // old streets
  for(const[p,q]of[[.340,.482],[.612,.634],[.646,.651],[.66,.72]])for(let s=m(p);s<m(q);){const w=rr(6,8.6);if(abs(s-m(.668))<17){s+=8;continue}townhouse(G,s+w,1,p<.5?5.2:1.8,w);s+=w+rr(.6,2.4)}
  // strings of paper lanterns over the old quarter
  for(let s=m(.612);s<m(.72);s+=15){const F=at(s);G.at(s,0);for(const x of[-9,9]){G.mat(0,[70,52,40],.7);G.lathe(F,x,0,[[.1,0],[.08,7.2]],6)}for(let i=0;i<=12;i++){const u=i/12,x=lerp(-9,9,u);chochin(G,F,x,6.8-1.2*4*u*(1-u),0,.24,.34,i%2)}}
  // port
  for(let s=m(.872);s<m(.926);s+=13.2){for(const e of[4,14,26,40,56])if(rnd()<.86)containers(G,s+12.2,1,e);if(s<m(.918))for(const e of[5,15,26])if(rnd()<.66)containers(G,s,-1,e)}crane(G,m(.884),34);crane(G,m(.906),34);
  // wires, wires, wires
  G.mat(0,[20,20,22],.6);for(const[p,q]of JPOLES())for(let s=p;s<q-28;s+=30)for(const[h,o]of[[7.2,-.5],[7.2,.5],[7.9,-.6],[7.9,0],[7.9,.6],[5.9,0]]){let pr=null;for(let i=0;i<=6;i++){const u=i/6,x=at(s+u*30,8.9+o*.6,h-.75*4*u*(1-u)).o,row=[G.v(x[0],x[1]-.018,x[2],0,1,0),G.v(x[0],x[1]+.018,x[2],0,1,0)];if(pr){G.at(s+u*30,2);G.quad(pr[0],pr[1],row[1],row[0])}pr=row}}
  // boats
  for(let i=0;i<16;i++){const t=START+(.03+.93*rnd())*TAU,r=radius(t)-rr(60,260),x=cos(t)*r,z=-sin(t)*r,q=rnd()*TAU,c=cos(q),d=sin(q),F={o:[x,0,z],r:[c,0,d],u:[0,1,0],f:[d,0,-c]};G.use('boats');G.mat(0,pick([[236,238,240],[40,70,120],[170,40,36]]),.4);const h=[[0,2.2,9],[2.2,1.6,4],[2.2,1.5,-7],[-2.2,1.5,-7],[-2.2,1.6,4]],k=[[0,-.4,7],[1.3,-.5,3],[1.4,-.5,-6.6],[-1.4,-.5,-6.6],[-1.3,-.5,3]];for(let j=0;j<5;j++){const n=(j+1)%5;G.face(loc(F,...k[j]),loc(F,...k[n]),loc(F,...h[n]),loc(F,...h[j]))}G.mat(0,[240,240,238],.5);G.box(F,-2,2,1.4,1.6,-6.8,4);G.box(F,-1.4,1.4,1.6,3.8,-5,1.4);G.mat(0,[255,226,170],.4,0,5);G.box(F,-1.43,1.43,2.4,3.2,-4.6,1);G.mat(0,[255,70,50],.5,0,2);G.box(F,-.12,.12,5.2,5.5,-2,-1.8)}
  return G.build();
};
const JPOLES=()=>[[.938*T.len,1.064*T.len],[.338*T.len,.484*T.len],[.61*T.len,.722*T.len]];
JP.lamps=function(put){
  const len=T.len,n=round(len/30);for(let i=0;i<n;i++){const s=14+i*len/n,z=zone(s);if(inside(s,TUN,3))continue;const sd=i%2?1:-1,both=z.neon>.5||z.wangan>.5||z.bridge>.5;if(z.pass>.5&&i%3)continue;for(const k of both?[-1,1]:[sd]){lampPosts.push([s,k*8.2,-k]);put(s,k*5.7,7.9,z.neon>.5?.42:both?.55:.85)}}
};
JP.props=function(make,put,putE){
  const len=T.len,O={o:[0,0,0],r:[1,0,0],u:[0,1,0],f:[0,0,1]},m=p=>p*len,no=s=>inside(s,TUN);
  let c=make('post',260,G=>{G.mat(0,[150,154,156],.45,.8);G.box(O,-.06,.06,0,.8,-.05,.05,1,false);G.mat(0,[255,150,40],.25,0,5);G.box(O,-.05,.05,.82,.96,-.05,.05,1,false)});
  for(let s=0;s<len;s+=4){const z=zone(s);if(no(s)||z.neon>.5||z.sakura>.5||z.asakusa>.5)continue;put(c,s,-7.12);put(c,s,7.12)}c.seal();
  c=make('pipe',200,G=>{G.mat(0,[238,240,242],.35,.2);for(const z of[-1.35,1.35])G.lathe(O,0,z,[[.05,0],[.05,.82]],7);for(const y of[.42,.8])G.box(O,-.035,.035,y,y+.07,-1.4,1.4)});
  for(const[p,q]of[[.938,1.064],[.324,.484],[.61,.72]])for(let s=m(p),i=0;s<m(q);s+=3,i++){if(i%9===8)continue;put(c,s,6.95,.16);put(c,s,-6.95,.16)}c.seal();
  c=make('bars',120,G=>{G.mat(0,[214,220,224],.4,.5);for(const z of[-1.98,0])G.box(O,-.03,.03,.34,1.32,z-.03,z+.03,1,false);for(const y of[.6,.84,1.08])G.box(O,-.018,.018,y,y+.036,-2,2,1)});
  for(let s=TUN[1]+2;s<len+TUN[0]-2;s+=4){const z=zone(s);if(z.neon<.5&&z.port<.5)put(c,s,-8.95)}for(let s=BR[0]-6;s<BR[1]+8;s+=4)put(c,s,8.95);c.seal();
  c=make('lamp',640,G=>{G.mat(0,[128,134,140],.4,.7);G.lathe(O,0,0,[[.18,0],[.15,.6],[.085,7.6],[.07,8.2]],8);for(let i=0;i<6;i++){const f=t=>[2.5*t,8.15+.32*sin(t*PI*.5)],p=f(i/6),q=f((i+1)/6);G.box({o:[p[0],p[1],0],r:V3.norm([q[0]-p[0],q[1]-p[1],0]),u:V3.norm([-(q[1]-p[1]),q[0]-p[0],0]),f:[0,0,1]},0,.44,-.045,.045,-.04,.04)}G.mat(0,[206,210,214],.35,.5);G.box(O,2.1,3.0,8.4,8.52,-.17,.17);G.mat(0,[255,244,222],.5,0,2);G.box(O,2.15,2.95,8.33,8.4,-.14,.14)});
  for(const[s,d,q]of lampPosts)put(c,s,d,.14,q<0?PI:0);c.seal();
  const board=flip=>G=>{G.mat(0,PAINTED.steel,.4,.7);for(const x of[-.5,.5])G.box(O,x-.035,x+.035,0,2.6,.03,.1);G.box(O,-.8,.8,1.05,2.65,0,.03);const u=ART.arrow;G.mat(0,[255,255,255],.4,0,10);G.face([-.78,1.07,-.02],[.78,1.07,-.02],[.78,2.63,-.02],[-.78,2.63,-.02],flip?[u[2],u[1],u[0],u[3]]:u)};
  c=make('arrow',330,board(false));const c2=make('arrowR',330,board(true));for(let s=24,q=0;s<len-20;s+=4){const k=T.kw[floor(s/T.ds)%T.N];if(abs(k)>.0052&&s-q>22&&!inside(s,TUN,14)&&zone(s).neon<.5){put(k>0?c2:c,s,k>0?-7.75:7.75,.16);q=s}}c.seal();c2.seal();
  c=make('pole',420,G=>{G.mat(M.conc,[190,190,188],.8);G.lathe(O,0,0,[[.19,-1],[.12,9]],8,1);G.mat(0,[110,114,118],.5,.4);for(const y of[7.1,7.8])G.box(O,-.9,.9,y,y+.1,-.06,.06);G.lathe(O,.42,.0,[[.27,5.6],[.29,6.6],[.2,6.75],[0,6.75]],10);G.mat(0,[240,240,236],.3);for(const y of[7.2,7.9])for(const x of[-.8,0,.8])G.lathe(O,x,0,[[.05,y],[.06,y+.12],[.02,y+.16]],6);G.mat(0,[214,170,30],.7);G.lathe(O,0,0,[[.21,.7],[.21,1.6]],8)});
  for(const[a,b]of JPOLES())for(let s=a;s<b;s+=30)put(c,s,8.9,0);c.seal();
  c=make('vend',150,G=>{G.mat(0,[214,218,222],.35);G.box(O,-.5,.5,0,1.86,0,.72);const u=ART.vend;G.mat(0,[255,255,255],.25,0,6);G.face([-.48,.04,-.01],[.48,.04,-.01],[.48,1.84,-.01],[-.48,1.84,-.01],u)});
  for(let i=0;i<90;i++){const w=rnd(),s=w<.45?m(rr(.94,1.062)):w<.7?m(rr(.61,.72)):w<.85?m(rr(.34,.48)):m(rr(.87,.925)),k=rnd()<.6?1:-1,z=zone(s);if(k<0&&z.neon<.5)continue;put(c,s,k*(z.sakura>.5?10.6:9.9),.16,k>0?PI/2:-PI/2,1,1);if(rnd()<.6)put(c,s+1.05,k*(z.sakura>.5?10.6:9.9),.16,k>0?PI/2:-PI/2,1,1)}c.seal();
  c=make('ishi',200,G=>{G.mat(M.conc,[196,194,184],.95);G.lathe(O,0,0,[[.42,0],[.42,.2],[.2,.3],[.16,1.1],[.38,1.25],[.38,1.35]],6,1);G.lathe(O,0,0,[[.62,1.85],[.2,2.15],[.08,2.35],[0,2.4]],6,1);G.mat(0,[255,196,110],.5,0,2);G.lathe(O,0,0,[[.24,1.35],[.26,1.85]],6)});
  for(const[p,q,st]of[[.326,.484,13],[.652,.70,9]])for(let s=m(p);s<m(q);s+=st){put(c,s,-8.3,.16);put(c,s+st/2,p<.5?10.2:9.4,.16)}c.seal();
  c=make('person',150,G=>{G.mat(0,[255,255,255],.9,0,8);G.lathe(O,0,0,[[.25,.72],[.22,1.0],[.235,1.36],[.06,1.5]],7);G.mat(0,[40,42,52],.9);for(const x of[-.1,.1])G.lathe(O,x,0,[[.08,.04],[.105,.76]],5);G.mat(0,[214,170,140],.8);G.lathe(O,0,0,[[.055,1.48],[.10,1.6],[.108,1.7],[0,1.84]],7);G.mat(0,[24,20,20],.6);G.lathe(O,0,.02,[[.118,1.68],[.122,1.78],[0,1.88]],7);G.mat(0,[255,255,255],.9,0,8);for(const k of[-1,1])G.lathe({o:[k*.25,1.34,0],r:[1,0,0],u:[k*.12,-.99,0],f:[0,0,1]},0,0,[[.055,0],[.045,.55]],5)});
  const u=make('brolly',150,G=>{G.mat(0,[255,255,255],.35,0,9);G.lathe(O,.12,-.05,[[.62,1.86],[.45,2.04],[.18,2.13],[0,2.15]],9);G.mat(0,[40,40,42],.5);G.box(O,.11,.13,1.1,2.1,-.06,-.04)});
  for(let i=0;i<190;i++){const w=rnd(),s=w<.68?m(rr(.94,1.062)):m(rr(.61,.72)),k=rnd()<.5?-1:1,sd=rnd(),t=rnd()<.5?0:PI,h=rr(.9,1.04);const d=k*rr(7.6,8.8);put(c,s,d,.16,t+rr(-.4,.4),1,h,sd);if(i%2)put(u,s,d,.16,t,1,h,sd)}c.seal();u.seal();
  c=make('cone',110,G=>{G.mat(0,[232,84,30],.6);G.box(O,-.2,.2,0,.04,-.2,.2);G.lathe(O,0,0,[[.15,.04],[.03,.7]],9);G.mat(0,[250,250,250],.4,0,5);G.lathe(O,0,0,[[.12,.3],[.09,.45]],9)});for(let s=m(.873);s<m(.925);s+=7)put(c,s,8.2,.16);for(let i=0;i<6;i++)put(c,TUN[0]-10-i*5,8.0,.16);c.seal();
};
JP.trees=function(add){
  const len=T.len,m=p=>p*len,PINK_=[[246,190,210],[252,212,226],[240,172,198],[250,226,234]],GRN=[[98,122,62],[112,132,66],[86,110,58],[128,140,76]],RED_=[[206,54,30],[230,96,36],[186,40,30],[240,150,50]],CED=[[70,96,64],[82,106,68],[62,86,60]],PIN=[[78,102,62],[90,112,66],[70,92,60]];
  // cherry trees arch over the road
  for(let s=m(.326);s<m(.484);s+=8.4*rr(.85,1.15)){const h=rr(7.2,9.4);add(s,hill(s,1.4),TREE.sakura,h,rr(.92,1.06),pick(PINK_));if(rnd()<.92)add(s+4,at(s+4,-10.6,-.2).o,TREE.sakura,rr(6.8,8.8),rr(.92,1.06),pick(PINK_))}
  for(let i=0;i<90;i++){const s=m(rnd()<.6?rr(.33,.48):rr(.61,.72)),e=rr(14,52),q=rnd();add(s,hill(s,e),q<.6?TREE.sakura:q<.8?TREE.pine:TREE.apricot,rr(6,9),1,q<.6?pick(PINK_):q<.8?pick(PIN):pick(GRN))}
  for(const[p,q,st]of[[.652,.70,26],[.33,.48,47],[.76,.85,34]])for(let s=m(p);s<m(q);s+=st*rr(.8,1.2))add(s,hill(s,rr(3,9)),TREE.pine,rr(6,9),rr(.9,1.1),pick(PIN));
  for(let s=m(.08);s<m(.226);s+=11)add(s,hill(s,1.8),rnd()<.7?TREE.apricot:TREE.willow,rr(5,7),1,pick(GRN));for(let s=m(.612);s<m(.72);s+=22){const q=rnd()<.5;add(s,hill(s,.9),q?TREE.sakura:TREE.maple,rr(5,6.5),.9,q?pick(PINK_):pick(RED_))}
  // cedar and maple on the slopes
  const wood=(n,e0,e1,big)=>{for(let i=0;i<n;i++){const s=rnd()*len,e=lerp(e0,e1,rnd()),z=zone(s),q=rnd();if(z.flat>.05&&(e<250||rnd()<.5)||z.bridge>.05&&e<240)continue;const t=q<.55?TREE.cedar:q<.70?TREE.apricot:q<.78?TREE.pine:q<.93?TREE.maple:TREE.sakura;add(s,hill(s,e),t,(t===TREE.cedar?rr(12,22):t===TREE.pine?rr(7,11):rr(7,11))*big,rr(.9,1.12),t===TREE.cedar?pick(CED):t===TREE.pine?pick(PIN):t===TREE.apricot?pick(GRN):t===TREE.maple?pick(RED_):pick(PINK_))}};
  wood(1500,3.2,32,.95);wood(2600,32,130,1);wood(2300,130,390,1.3);
  for(let i=0;i<1200;i++){const s=rnd()*len,z=zone(s),lake=rnd()<.2,e=lake?rr(1,8):rr(1,24);if(z.flat>.05||z.bridge>.05||z.tun>.05||z.cliff>.3&&rnd()<.5)continue;const p=lake?bank(s,e):hill(s,e);if(p[1]>.8)add(s,p,TREE.bush,rr(.8,1.9),rr(.9,1.3),rnd()<.15?pick(PINK_):pick(GRN))}
  for(let i=0;i<8000;i++){const s=rnd()*len,z=zone(s),lake=rnd()<.25,e=lake?rr(.2,8):rr(.1,15);if(z.neon+z.wangan+z.port+z.asakusa>.05||z.sakura>.3&&(lake?e<.5:e>4.4)||z.bridge>.05||z.tun>.05)continue;const p=lake?bank(s,e):hill(s,e);if(p[1]>.9)add(s,p,TREE.grass,rr(.3,.8),rr(.9,1.5),pick(GRN))}
};
JP.parked=()=>{const L=T.len;return[[.876*L,WALL+1.9,0,'deko0'],[.882*L,WALL+2,0,'deko1'],[.915*L,WALL+1.9,0,'deko0'],[.352*L,WALL+1.6,.05,'kei'],[.41*L,WALL+1.6,0,'hachi'],[.455*L,WALL+1.6,0,'taxi'],[.633*L,WALL+2.4,0,'kei'],[.921*L,WALL+2,0,'bus']]};

function paintShops(put){
  // twelve shop windows, each painted as a little lit room
  const room=(g,w,h,top,back,floor_)=>{const y0=h*.16,y1=h*.80,x0=w*.10,x1=w*.90,q=(c,...p)=>{g.fillStyle=c;g.beginPath();p.forEach(v=>g.lineTo(...v));g.fill()};q(top,[0,0],[w,0],[x1,y0],[x0,y0]);q(floor_,[0,h],[w,h],[x1,y1],[x0,y1]);q(back,[x0,y0],[x1,y0],[x1,y1],[x0,y1]);g.save();g.globalAlpha=.82;q(back,[0,0],[x0,y0],[x0,y1],[0,h]);q(back,[w,0],[x1,y0],[x1,y1],[w,h]);g.restore();return[x0,x1,y0,y1]};
  const tubes=(g,w,h,c)=>{g.fillStyle=c;for(let i=0;i<4;i++)for(const y of[.045,.105]){const k=.5+(i-1.5)*.22;g.fillRect(w*k-w*.07,h*y,w*.14,h*.022)}};
  const shelf=(g,x,y,w,h,rows,cols,sp=3)=>{for(let r=0;r<rows;r++){const Y=y+r*h/rows,H=h/rows;g.fillStyle='rgba(40,34,30,.55)';g.fillRect(x,Y+H-2.5,w,2.5);for(let X=x+1;X<x+w-4;){const W=rr(4,9),q=rr(.45,.86)*H;g.fillStyle=pick(cols);g.fillRect(X,Y+H-2.5-q,W,q);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(X+W*.2,Y+H-2.5-q*.7,W*.6,q*.22);X+=W+rr(0,sp)}}};
  const someone=(g,x,y,k,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y-34*k,5.4*k,6.6*k,0,0,TAU);g.fill();g.beginPath();g.moveTo(x-9*k,y);g.quadraticCurveTo(x-11*k,y-27*k,x,y-28*k);g.quadraticCurveTo(x+11*k,y-27*k,x+9*k,y);g.fill();g.fillRect(x-6*k,y-1,5*k,16*k);g.fillRect(x+1*k,y-1,5*k,16*k)};
  const lampsIn=(g,w,y,n,c)=>{for(let i=0;i<n;i++){const x=w*(i+.7)/(n+.4);g.strokeStyle='rgba(20,16,14,.8)';g.lineWidth=1.4;g.beginPath();g.moveTo(x,0);g.lineTo(x,y);g.stroke();const l=g.createRadialGradient(x,y+6,1,x,y+6,44);l.addColorStop(0,c);l.addColorStop(1,'rgba(255,200,120,0)');g.fillStyle=l;g.fillRect(x-46,y-40,92,92);g.fillStyle='#fff6dc';g.beginPath();g.arc(x,y+6,5,0,TAU);g.fill()}};
  const goods=['#e8443a','#f4b52c','#2e7fd0','#3aa860','#f2f0ea','#8a4fc0','#ef7ab0','#f08030','#30b0b8','#705040'],books=['#7a2a2a','#22405e','#d8c8a0','#3a5a40','#b05a30','#e8e2d2','#4a3a60','#908070'];
  const front=(g,w,h,c,bars)=>{const l=g.createLinearGradient(0,0,w,h);l.addColorStop(0,'rgba(255,255,255,.20)');l.addColorStop(.35,'rgba(255,255,255,.02)');l.addColorStop(.5,'rgba(255,255,255,.12)');l.addColorStop(.62,'rgba(255,255,255,0)');g.fillStyle=l;g.fillRect(0,0,w,h);g.fillStyle=c;for(const x of bars)g.fillRect(w*x-2.5,0,5,h);g.fillRect(0,0,w,6);g.fillRect(0,h-9,w,9);g.fillRect(0,0,4,h);g.fillRect(w-4,0,4,h)};
  const SHOP=[
    (g,w,h)=>{const[a,b,c,d]=room(g,w,h,'#f6fbff','#e4eef4','#c9d3d8');tubes(g,w,h,'#fff');shelf(g,a+4,c+14,b-a-8,d-c-16,4,goods);g.fillStyle='#1f7fc4';g.fillRect(0,h*.02,w,7);shelf(g,8,h*.60,w*.34,h*.3,2,goods);someone(g,w*.72,h*.84,1.25,'#39506a');front(g,w,h,'#dfe6ea',[.40,.52,.64])},
    (g,w,h)=>{const[a,b,c,d]=room(g,w,h,'#5a3418','#a8642c','#4a2a16');lampsIn(g,w,h*.24,4,'rgba(255,196,110,.9)');g.fillStyle='#3a2010';g.fillRect(a,d-26,b-a,26);for(let i=0;i<5;i++)someone(g,w*(.2+.15*i),h*.80,1.05,pick(['#2a2028','#3a3440','#20283a']));g.fillStyle='#2a160c';for(let x=0;x<w*.34;x+=9)g.fillRect(x,h*.1,3,h);front(g,w,h,'#3a2010',[.34,.66])},
    (g,w,h)=>{const[a,b,c,d]=room(g,w,h,'#24242a','#3a3a44','#8a8078');for(let i=0;i<4;i++){const x=w*(.17+.22*i),l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'rgba(255,240,214,.75)');l.addColorStop(1,'rgba(255,240,214,.05)');g.fillStyle=l;g.beginPath();g.moveTo(x-5,0);g.lineTo(x+5,0);g.lineTo(x+30,h*.9);g.lineTo(x-30,h*.9);g.fill();someone(g,x,h*.78,1.7,pick(['#d8c4a8','#b03a4a','#e8e2da','#3a5a8a','#c89a4a']))}front(g,w,h,'#101014',[.5])},
    (g,w,h)=>{const[a,b,c,d]=room(g,w,h,'#3e2c22','#c49a6a','#6a4a34');lampsIn(g,w,h*.28,5,'rgba(255,214,150,.85)');g.fillStyle='#223028';g.fillRect(a+10,c+10,54,34);g.fillStyle='rgba(255,255,255,.7)';for(let i=0;i<4;i++)g.fillRect(a+16,c+16+i*7,rr(20,40),2);for(let i=0;i<4;i++){const x=w*(.2+.2*i);g.fillStyle='#4a3020';g.fillRect(x-14,h*.72,28,4);g.fillRect(x-2,h*.72,4,h*.2);someone(g,x+rr(-22,-14),h*.80,1.05,pick(['#8a4a4a','#4a5a7a','#d8c8b0','#3a3a3a']))}front(g,w,h,'#2a1c14',[.3,.7])},
    (g,w,h)=>{const[a,b,c,d]=room(g,w,h,'#2a0a4a','#5a1a8a','#1a0a3a');for(let i=0;i<5;i++){const x=w*(.04+.19*i),W=w*.165,cl=pick(['#ff4fa0','#4fd0ff','#ffd23c','#7aff9a','#ff7a3c']);g.fillStyle=cl;g.fillRect(x,h*.18,W,h*.74);g.fillStyle='#fdf4ff';g.fillRect(x+4,h*.26,W-8,h*.36);for(let k=0;k<11;k++){g.fillStyle=pick(goods);g.beginPath();g.arc(x+rr(8,W-8),h*rr(.50,.61),rr(4,7),0,TAU);g.fill()}g.fillStyle='rgba(20,10,40,.6)';g.fillRect(x+4,h*.66,W-8,h*.05);g.fillStyle='#fff';g.fillRect(x+6,h*.20,W-12,4)}front(g,w,h,'#12082a',[])},
    (g,w,h)=>{const[a,b,c,d]=room(g,w,h,'#fff','#fdf6e6','#d8d2c4');tubes(g,w,h,'#fff');shelf(g,a,c+6,b-a,d-c-8,6,goods,1);for(let i=0;i<9;i++){g.fillStyle=pick(['#ffe23c','#ff4a4a']);g.fillRect(rr(8,w-40),rr(h*.2,h*.7),rr(18,32),rr(10,16))}shelf(g,6,h*.68,w*.4,h*.24,2,goods,1);shelf(g,w*.6,h*.68,w*.36,h*.24,2,goods,1);front(g,w,h,'#e0e4e6',[.44,.56])},
    (g,w,h)=>{const[a,b,c,d]=room(g,w,h,'#e8dcc4','#b89468','#7a5a3c');lampsIn(g,w,h*.14,4,'rgba(255,230,180,.7)');shelf(g,a,c+4,b-a,d-c-6,5,books,0);for(const x of[.12,.42,.72]){g.fillStyle='#6a4a30';g.fillRect(w*x,h*.70,w*.2,h*.24);shelf(g,w*x+2,h*.62,w*.19,h*.09,1,books,0)}someone(g,w*.36,h*.84,1.2,'#3a3f52');front(g,w,h,'#4a3020',[.38,.62])},
    (g,w,h)=>{for(let y=0;y<h;y+=9){const l=g.createLinearGradient(0,y,0,y+9);l.addColorStop(0,'#c4c8ca');l.addColorStop(.6,'#8a9094');l.addColorStop(1,'#565c60');g.fillStyle=l;g.fillRect(0,y,w,9)}g.globalAlpha=.75;for(let i=0;i<5;i++){g.strokeStyle=pick(['#ff3f7f','#20c0ff','#ffd23c','#7a3cff']);g.lineWidth=rr(5,11);g.lineCap='round';g.beginPath();let x=rr(20,w*.6),y=rr(h*.3,h*.8);g.moveTo(x,y);for(let k=0;k<4;k++){const X=x+rr(10,60),Y=rr(h*.25,h*.85);g.quadraticCurveTo(x+rr(-20,40),Y,X,Y);x=X}g.stroke()}g.globalAlpha=1;g.fillStyle='#4a5054';g.fillRect(0,0,w,8)},
    (g,w,h)=>{const[a,b,c,d]=room(g,w,h,'#f4ead8','#d8c8b0','#b0a498');tubes(g,w,h,'#fff8e8');g.fillStyle='#8a8478';for(const x of[.36,.52]){g.fillRect(w*x,h*.30,w*.12,h*.50);g.fillStyle='#b8b4ac';g.fillRect(w*x+3,h*.33,w*.055,h*.47);g.fillRect(w*x+w*.062,h*.33,w*.052,h*.47);g.fillStyle='#8a8478'}g.fillStyle='#6a5a4a';g.fillRect(w*.08,h*.62,w*.2,h*.26);someone(g,w*.18,h*.66,1.0,'#2a3040');g.fillStyle='#3f7a40';for(let i=0;i<9;i++){g.beginPath();g.ellipse(w*.80+rr(-14,14),h*.56+rr(-22,12),5,15,rr(-1,1),0,TAU);g.fill()}g.fillStyle='#e8e4dc';g.fillRect(w*.77,h*.68,w*.07,h*.16);front(g,w,h,'#9a9488',[.33,.67])},
    (g,w,h)=>{const[a,b,c,d]=room(g,w,h,'#fdfaf0','#eef4e8','#a89a88');tubes(g,w,h,'#fff');for(let r=0;r<4;r++)for(let i=0;i<34;i++){const x=rr(4,w-4),y=h*(.36+.15*r)+rr(-9,9);g.fillStyle='#4a8a48';g.fillRect(x,y,2,16);g.fillStyle=pick(['#ff5a7a','#ffd23c','#ff8ac0','#fff','#c04aff','#ff7a3c','#8ab0ff']);g.beginPath();g.arc(x,y,rr(4,7),0,TAU);g.fill()}someone(g,w*.52,h*.86,1.2,'#5a7a5a');front(g,w,h,'#5a7a58',[.42,.62])},
    (g,w,h)=>{const[a,b,c,d]=room(g,w,h,'#120a10','#2a1410','#180c0c');for(let r=0;r<3;r++){const y=c+10+r*24,l=g.createLinearGradient(0,y-4,0,y+22);l.addColorStop(0,'#ffb84a');l.addColorStop(1,'#a04a10');g.fillStyle=l;g.fillRect(a+6,y,b-a-12,20);for(let x=a+10;x<b-12;x+=9){g.fillStyle=pick(['#1a3a1a','#5a1a10','#e8e0c8','#2a1a10','#103050']);g.fillRect(x,y+4,5,16);g.fillRect(x+1.5,y,2,5)}}g.fillStyle='#1a0c08';g.fillRect(a,h*.70,b-a,h*.22);for(let i=0;i<4;i++)someone(g,w*(.24+.17*i),h*.72,1.05,'#0c0808');g.strokeStyle='#ff3f9a';g.lineWidth=4;g.beginPath();g.arc(w*.16,h*.36,17,0,TAU);g.stroke();front(g,w,h,'#0e0a0c',[.30])},
    (g,w,h)=>{const[a,b,c,d]=room(g,w,h,'#ffffff','#f0f3f6','#d6d9dc');tubes(g,w,h,'#fff');for(let i=0;i<4;i++){const x=a+8+i*(b-a-8)/4,W=(b-a)/4-10,l=g.createLinearGradient(x,c,x+W,c+34);l.addColorStop(0,pick(['#2a6aff','#ff5a7a','#20c090','#8a4aff']));l.addColorStop(1,pick(['#8affff','#ffd23c','#ff8ac0','#fff']));g.fillStyle='#111';g.fillRect(x-2,c+8,W+4,38);g.fillStyle=l;g.fillRect(x,c+10,W,34)}for(const x of[.14,.46,.74]){g.fillStyle='#c8a880';g.fillRect(w*x,h*.66,w*.2,6);g.fillRect(w*x+6,h*.70,4,h*.22);g.fillRect(w*x+w*.18,h*.70,4,h*.22);for(let i=0;i<4;i++){g.fillStyle='#22262c';g.fillRect(w*x+6+i*14,h*.60,9,11)}}someone(g,w*.40,h*.86,1.25,'#404a58');front(g,w,h,'#e8ecef',[.36,.5,.64])}
  ];
  SHOP.forEach((f,i)=>put('mise'+i,336,204,(g,w,h)=>f(g,w,h)));
}
// ---------- signs and shop fronts for this place ----------
const NEON=[['ラーメン','#ff3b30','#fff4d6'],['居酒屋','#ffd23c','#4a0d12'],['カラオケ','#ff3fa0','#fff'],['寿司','#1f5cff','#fff'],['ホテル','#8a3cff','#ffe9ff'],['薬局','#19b45a','#fff'],['焼肉','#d8202a','#ffe08a'],['ゲーム','#12c4d8','#062a33'],['喫茶店','#6a3a1c','#ffe2b0'],['本屋','#f4f0e4','#1a2a6b']];
const KANBAN=[['ラーメン 横丁','#c4161c','#ffe9a8'],['コンビニ 24','#1a7a4a','#fff'],['まつもと 書店','#f2ead6','#7a1420'],['電気街','#ffd400','#c4161c'],['ドリンク & CAFE','#3a2418','#ffe2b0'],['さくら 薬局','#ff7aa8','#fff'],['回転寿司','#123a8c','#fff'],['ゲームセンター','#5a1fb0','#8ffcff'],['喫茶店 さくら','#efe6d2','#4a2c1a'],['焼肉 大丸','#1c1c20','#ff6a3c'],['ホテル 東京','#0e2a4a','#e8d6a0'],['カラオケ 24','#ff4fa0','#fff36a']];
JP.roads=[['東京','TOKYO','12'],['横浜','YOKOHAMA','28'],['湾岸線','WANGAN','3'],['富士山','FUJI','98'],['箱根','HAKONE','74']];
JP.paint=function(put){
  put('gantry',1024,128,(g,w,h)=>{g.fillStyle='#0a1a3c';g.fillRect(0,0,w,h);g.fillStyle='#ff3f7f';g.fillRect(0,0,w,7);g.fillRect(0,h-7,w,7);word(g,'HIGHWAY',w*.36,h/2+6,100,'#fff',POSTER);word(g,'ハイウェイ',w*.74,h/2+2,64,'#ff9ac0',JPT)});
  put('tunnel',640,80,(g,w,h)=>{g.fillStyle='#04653a';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=4;g.strokeRect(5,5,w-10,h-10);word(g,'ベイ トンネル',w*.33,h/2+2,42,'#fff',JPT,w*.55);word(g,'BAY TUNNEL',w*.78,h/2+3,38,'#fff',LATIN)});
  NEON.forEach(([t,b,f],i)=>put('neon'+i,96,360,(g,w,h)=>{g.fillStyle=b;g.fillRect(0,0,w,h);g.strokeStyle=f;g.lineWidth=5;g.strokeRect(7,7,w-14,h-14);const n=t.length,q=min(74,(h-40)/n);[...t].forEach((c,k)=>word(g,c==='ー'?'｜':c,w/2,h/2+(k-(n-1)/2)*q,q*.86,f,JPT,w-20))}));
  KANBAN.forEach(([t,b,f],i)=>put('kanban'+i,500,92,(g,w,h)=>{g.fillStyle=b;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.14)';g.fillRect(0,0,w,h*.4);word(g,t,w/2,h/2+2,56,f,JPT,w-40)}));
  paintShops(put);
  [['新発売','#ff2f4f','#fff'],['夏祭り','#1238a0','#ffd23c'],['旅行','#0aa07a','#fff'],['音楽','#1a1a24','#ff5ad0']].forEach(([t,b,f],i)=>put('bill'+i,320,150,(g,w,h)=>{const l=g.createLinearGradient(0,0,w,h);l.addColorStop(0,b);l.addColorStop(1,rgb([255,255,255],1,.0));g.fillStyle=b;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.16)';for(let k=0;k<6;k++){g.beginPath();g.arc(w*.82,h*.5,20+k*22,0,TAU);g.fill()}word(g,t,w*.42,h/2,82,f,JPT,w*.76)}));
  JP.roads.forEach(([k,t,n],i)=>put('road'+i,400,150,(g,w,h)=>{g.fillStyle='#f4f6f3';g.fillRect(0,0,w,h);g.fillStyle='#04653a';g.fillRect(6,6,w-12,h-12);word(g,k,w*.35,54,60,'#fff',JPT,w*.6);word(g,t,w*.35,112,38,'#fff',LATIN,w*.6);word(g,n,w*.80,66,74,'#fff',LATIN);word(g,'km',w*.80,118,34,'#fff',LATIN)}));
  put('arrow',192,192,(g,w,h)=>{g.fillStyle='#c4161c';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.beginPath();[[128,18],[166,18],[84,96],[166,174],[128,174],[36,96]].forEach(p=>g.lineTo(...p));g.fill()});
  put('gaku',128,180,(g,w,h)=>{g.fillStyle='#101418';g.fillRect(0,0,w,h);[...'桜大社'].forEach((c,i)=>word(g,c,w/2,36+i*54,50,'#f5c64a',JPT))});
  put('matsuri',128,180,(g,w,h)=>{g.fillStyle='#e23a20';g.fillRect(0,0,w,h);word(g,'祭',w/2,h/2,112,'#14100e',JPT)});
  [['ゆ','#17305e'],['酒','#7a1420'],['茶','#23502c']].forEach(([t,b],i)=>put('noren'+i,200,72,(g,w,h)=>{g.fillStyle=b;g.fillRect(0,0,w,h);word(g,t,w/2,h/2,50,'#f4efe2',JPT);g.fillStyle='#0c0c0e';for(const x of[.25,.5,.75])g.fillRect(w*x-1.5,h*.3,3,h)}));
  put('vend',120,220,(g,w,h)=>{g.fillStyle='#e8f4ff';g.fillRect(0,0,w,h);g.fillStyle='#d8202a';g.fillRect(0,0,w,22);for(let r=0;r<4;r++)for(let k=0;k<6;k++){g.fillStyle=pick(['#1746a8','#d8202a','#1f8f3a','#f5b81c','#fff','#222','#ff7a1a']);g.fillRect(9+k*17.5,30+r*28,11,20)}g.fillStyle='#b8c4cc';g.fillRect(0,144,w,h);g.fillStyle='#20262a';g.fillRect(12,176,w-24,28);g.fillStyle='#4a90d8';g.fillRect(w-34,150,18,18)});
};
MAPS.jp=JP;
