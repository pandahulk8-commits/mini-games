'use strict';
// Every surface in the game is painted here at load time: rock, stone, tile, truck art, signs, leaves.
const canvas=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})};
const rgb=(c,k=1,a=1)=>`rgba(${c.map(v=>clamp(v*k,0,255)|0)},${a})`;
const mixc=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const S=512,SM=S-1;
const LATIN='"Barlow Condensed","Arial Narrow",Arial,sans-serif',POSTER='Lalezar,"Barlow Condensed",Impact,sans-serif';

// ---------- tiling noise fields, 512 x 512 ----------
let soft,grain,veins;
function noiseFields(){
  const layer=(dst,p,amp,k,ridge)=>{const N=S;for(let y=0;y<N;y++){const Y=y*p/N,j=Y|0;let v=Y-j;v=v*v*(3-2*v);const j1=(j+1)%p;
    for(let i=0;i<p;i++){const i1=(i+1)%p,a=hsh(i+k,j+k),b=hsh(i1+k,j+k),c=hsh(i+k,j1+k),d=hsh(i1+k,j1+k),l=a+(c-a)*v,r=b+(d-b)*v,w=N/p;
      for(let x=0;x<w;x++){let f=x/w;f=f*f*(3-2*f);let q=l+(r-l)*f;if(ridge)q=1-abs(q*2-1);dst[y*N+i*w+x]+=amp*q}}}};
  const fin=a=>{let lo=1e9,hi=-1e9;for(const v of a){if(v<lo)lo=v;if(v>hi)hi=v}for(let i=0;i<a.length;i++)a[i]=(a[i]-lo)/(hi-lo);return a};
  soft=new Float32Array(S*S);for(let o=0,p=4,a=1;o<7;o++,p*=2,a*=.55)layer(soft,p,a,o*300);fin(soft);
  veins=new Float32Array(S*S);for(let o=0,p=4,a=1;o<6;o++,p*=2,a*=.5)layer(veins,p,a,o*300+70,true);fin(veins);
  grain=new Float32Array(S*S);layer(grain,64,.5,5000);layer(grain,128,.8,6000);layer(grain,256,.6,7000);fin(grain);
}
const at2=(a,x,y)=>a[(y&SM)*S+(x&SM)];
// r,g = slope, b = soft clouds, a = fine grain
function noiseTexture(){
  noiseFields();
  const N=256,out=new Uint8Array(N*N*4),h=(x,y)=>at2(soft,x*2,y*2);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4,dx=h(x+1,y)-h(x-1,y),dy=h(x,y+1)-h(x,y-1);
    out[i]=clamp(128-dx*900,0,255);out[i+1]=clamp(128-dy*900,0,255);out[i+2]=h(x,y)*255;out[i+3]=at2(grain,x*2,y*2)*255}
  W3.soft=out;const t=gl.createTexture();tex(0,gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,out);
  gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);aniso(gl.TEXTURE_2D);return t;
}

// ---------- PBR materials ----------
const M={plain:0,rock:1,scree:2,grass:3,wall:4,conc:5,mud:6,wood:7,iron:8,kashi:9,pave:10,brick:11,house:12,roof:13,bark:14,tar:15,tile:16,kawara:17,shoji:18,ashlar:19,plaster:20,tyre:21,leather:22,brushed:23,cast:24,carbon:25,number:26};
// each: [paint(ctx) or per-pixel function, bump strength, roughness low, roughness high]
const pixel=f=>g=>{const im=g.createImageData(S,S),d=im.data;let i=0;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const c=f(x,y);d[i++]=c[0];d[i++]=c[1];d[i++]=c[2];d[i++]=clamp(c[3]*255,1,255)}return new Uint8Array(d.buffer)};
// canvas picture + stains and grain; brightness becomes height
const worn=(paint,amt=.3,stain=.35)=>g=>{g.clearRect(0,0,S,S);paint(g);const d=g.getImageData(0,0,S,S).data;let i=0;
  for(let y=0;y<S;y++)for(let x=0;x<S;x++,i+=4){const l=(d[i]*.4+d[i+1]*.4+d[i+2]*.2)/255,q=at2(grain,x,y)-.5,c=at2(soft,x,y)-.5,k=1+c*stain+q*amt;
    d[i]*=k;d[i+1]*=k;d[i+2]*=k;d[i+3]=clamp((l*(1+q*amt*.8)+c*stain*.12)*255,1,255)}return new Uint8Array(d.buffer)};
const wash=(g,c)=>{g.fillStyle=c;g.fillRect(0,0,S,S)};
function stones(g,{rows,n,cols,gap,wob=3}){
  wash(g,gap);const rh=S/rows;
  for(let r=0;r<rows;r++){
    const c=n+floor(rr(-1,2)),w=Array.from({length:c},()=>rr(.6,1.5)),t=w.reduce((a,b)=>a+b);let x=rr(0,S);
    for(const q of w){const W=q/t*S,col=pick(cols),k=rr(.78,1.14),j=()=>rr(-wob,wob),J=Array.from({length:16},j);for(const X of[x-S,x]){
      const a=X+2,b=X+W-2,y0=r*rh+2,y1=(r+1)*rh-2;
      const e=[[a+J[0],y0+J[1]],[(a+b)/2,y0+J[2]],[b+J[3],y0+J[4]],[b+J[5],(y0+y1)/2],[b+J[6],y1+J[7]],[(a+b)/2,y1+J[8]],[a+J[9],y1+J[10]],[a+J[11],(y0+y1)/2]];
      const sh=g.createLinearGradient(0,y0,0,y1);sh.addColorStop(0,rgb(col,k*1.1));sh.addColorStop(.3,rgb(col,k));sh.addColorStop(1,rgb(col,k*.78));
      g.fillStyle=sh;g.beginPath();e.forEach((p,i)=>{const m=e[(i+1)%8];g.quadraticCurveTo(p[0],p[1],(p[0]+m[0])/2,(p[1]+m[1])/2)});g.closePath();g.fill()}
      x+=W}
  }
}
// pebbles: scattered soft discs, big first
function pebbles(g,back,cols,sizes){wash(g,back);for(const[n,a,b]of sizes)for(let i=0;i<n;i++){const x=rr(0,S),y=rr(0,S),r=rr(a,b),c=pick(cols),k=rr(.65,1.2),an=rnd()*3,q=rr(.6,1);
  for(const X of[x,x-S,x+S])for(const Y of[y,y-S,y+S]){if(X<-r||X>S+r||Y<-r||Y>S+r)continue;const h=g.createRadialGradient(X-r*.3,Y-r*.35,r*.1,X,Y,r);h.addColorStop(0,rgb(c,k*1.15));h.addColorStop(.75,rgb(c,k*.85));h.addColorStop(1,rgb(c,k*.42));g.fillStyle=h;g.beginPath();g.ellipse(X,Y,r,r*q,an,0,TAU);g.fill()}}}
// one blue-and-white Multani tile, four-fold symmetric
function kashi(g){
  wash(g,'#e9efe8');const q=S/2;
  for(const ox of[0,q])for(const oy of[0,q]){g.save();g.translate(ox+q/2,oy+q/2);
    g.fillStyle='#12498f';g.fillRect(-q/2+5,-q/2+5,q-10,q-10);g.fillStyle='#eef3ee';g.fillRect(-q/2+12,-q/2+12,q-24,q-24);
    for(let k=0;k<4;k++){g.save();g.rotate(k*PI/2);g.fillStyle='#16a0a8';g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-44,-40,-28,-86,0,-108);g.bezierCurveTo(28,-86,44,-40,0,0);g.fill();
      g.fillStyle='#0f3f8a';g.beginPath();g.moveTo(0,-16);g.bezierCurveTo(-20,-46,-14,-72,0,-90);g.bezierCurveTo(14,-72,20,-46,0,-16);g.fill();
      g.rotate(PI/4);g.fillStyle='#1656a8';g.beginPath();g.ellipse(0,-88,13,30,0,0,TAU);g.fill();g.fillStyle='#d9a32b';g.beginPath();g.arc(0,-126,11,0,TAU);g.fill();g.beginPath();g.arc(0,-56,6,0,TAU);g.fill();g.restore()}
    g.fillStyle='#d9a32b';g.beginPath();g.arc(0,0,17,0,TAU);g.fill();g.fillStyle='#0f3f8a';g.beginPath();g.arc(0,0,8,0,TAU);g.fill();g.restore()}
  g.strokeStyle='#8c9a98';g.lineWidth=5;for(const a of[0,q])g.strokeRect(a,-9,S,S+20),g.strokeRect(-9,a,S+20,S);
}
// a Hunza house wall: stone below, timber bands, carved window
function houseWall(g){
  stones(g,{rows:13,n:7,cols:[[168,156,136],[150,140,122],[182,168,144],[136,126,112]],gap:'#8d8068',wob:4});
  const beam=(y,h)=>{const l=g.createLinearGradient(0,y,0,y+h);l.addColorStop(0,'#8a603c');l.addColorStop(1,'#4a301c');g.fillStyle=l;g.fillRect(0,y,S,h);g.fillStyle='#3a2414';for(let x=16;x<S;x+=64)g.fillRect(x,y+h*.25,26,h*.5)};
  beam(0,24);beam(246,22);beam(488,24);
  g.fillStyle='#5b3b22';g.fillRect(158,92,196,300);g.fillStyle='#7b5230';g.fillRect(166,100,180,284);g.fillStyle='#10161a';g.fillRect(182,116,148,252);
  const w=g.createLinearGradient(0,116,0,368);w.addColorStop(0,'#5a7078');w.addColorStop(1,'#141c20');g.fillStyle=w;g.fillRect(188,122,136,240);
  g.strokeStyle='#8a5d38';g.lineWidth=9;g.beginPath();g.moveTo(256,116);g.lineTo(256,368);for(const y of[200,284]){g.moveTo(182,y);g.lineTo(330,y)}g.stroke();
  g.fillStyle='#6b4527';g.fillRect(146,384,220,18);
}
const MATS=[
  [worn(g=>wash(g,'#fff'),.05,.06),.15,.9,1],
  [pixel((x,y)=>{const w=at2(soft,x,y)*90,a=at2(veins,x+w,y*2+w*.6),b=at2(soft,x*2+40,y+w),c=at2(grain,x,y),st=.5+.5*sin((y+w*1.5+at2(soft,x*3,y)*30)*TAU*6/S);
    const cr=smooth(.88,.97,a),h=.30+.34*b+.18*st+.12*c-.4*cr,k=.55+.62*h,q=clamp(b*1.4-.3);return[lerp(150,176,q)*k,lerp(140,150,q)*k,lerp(132,124,q)*k,h]}),2.6,.72,.95],
  [worn(g=>pebbles(g,'#6d655a',[[150,140,124],[128,120,110],[172,160,142],[110,104,98]],[[260,14,30],[900,6,14],[2600,2,6]]),.2,.25),2.2,.8,.98],
  [worn(g=>{wash(g,'#5c5a38');for(let i=0;i<9000;i++){const x=rr(0,S),y=rr(0,S),c=pick([[128,126,72],[104,112,58],[150,136,84],[84,92,46]]);g.strokeStyle=rgb(c,rr(.6,1.2));g.lineWidth=rr(1,2.4);g.beginPath();g.moveTo(x,y);g.lineTo(x+rr(-7,7),y-rr(5,16));g.stroke()}},.25,.45),1.5,.9,1],
  [worn(g=>stones(g,{rows:9,n:6,cols:[[158,150,138],[138,132,124],[176,166,150],[122,118,112]],gap:'#3f3a33',wob:9}),.34,.3),2.4,.72,.96],
  [worn(g=>{wash(g,'#b9b5ab');g.fillStyle='rgba(60,58,54,.55)';g.fillRect(0,0,S,4);g.fillRect(0,0,4,S);for(let i=0;i<26;i++){const x=rr(0,S),l=g.createLinearGradient(0,0,0,rr(120,460));l.addColorStop(0,'rgba(60,54,46,.34)');l.addColorStop(1,'rgba(60,54,46,0)');g.fillStyle=l;g.fillRect(x,4,rr(4,26),460)}},.3,.4),.8,.66,.95],
  [worn(g=>{wash(g,'#c9ae86');for(let i=0;i<1800;i++){g.strokeStyle=rgb(pick([[226,204,160],[150,122,86]]),1,.5);g.lineWidth=1.5;const x=rr(0,S),y=rr(0,S),a=rnd()*PI;g.beginPath();g.moveTo(x,y);g.lineTo(x+cos(a)*10,y+sin(a)*10);g.stroke()}},.34,.45),1.1,.86,1],
  [worn(g=>{for(let i=0;i<8;i++){const c=pick([[122,82,50],[106,70,42],[138,94,58]]);g.fillStyle=rgb(c);g.fillRect(i*64,0,64,S);g.fillStyle='rgba(20,10,4,.8)';g.fillRect(i*64,0,4,S);for(let k=0;k<16;k++){g.fillStyle=rgb(c,rr(.7,1.2),.5);g.fillRect(i*64+rr(4,60),0,rr(1,4),S)}}},.2,.3),1.3,.6,.85],
  [worn(g=>{const l=g.createLinearGradient(0,0,32,0);for(let i=0;i<=8;i++)l.addColorStop(i/8,rgb([200,204,206],.62+.38*(.5+.5*cos(i/8*TAU))));for(let x=0;x<S;x+=32){g.save();g.translate(x,0);g.fillStyle=l;g.fillRect(0,0,32,S);g.restore()}for(let i=0;i<50;i++){g.fillStyle=rgb([140,72,34],1,rr(.08,.35));g.beginPath();g.ellipse(rr(0,S),rr(0,S),rr(4,30),rr(10,80),0,0,TAU);g.fill()}},.12,.25),2.4,.38,.8],
  [worn(kashi,.03,.05),.5,.10,.28],
  [worn(g=>stones(g,{rows:8,n:8,cols:[[170,164,154],[154,150,142],[182,174,162]],gap:'#5f5a52',wob:1.2}),.25,.35),1.4,.55,.92],
  [worn(g=>stones(g,{rows:16,n:8,cols:[[172,98,72],[158,86,64],[186,112,82],[146,82,64]],gap:'#8f7f6d',wob:1}),.26,.35),1.5,.75,.95],
  [worn(houseWall,.2,.25),1.6,.6,.95],
  [worn(g=>{wash(g,'#a8916d');for(let i=0;i<500;i++){g.fillStyle=rgb([190,170,130],rr(.8,1.1),.4);g.beginPath();g.arc(rr(0,S),rr(0,S),rr(2,9),0,TAU);g.fill()}g.save();g.translate(130,150);for(let y=0;y<15;y++)for(let x=0;x<17;x++){g.fillStyle=rgb([236,138,40],rr(.8,1.15));g.beginPath();g.ellipse(x*15+rr(-3,3),y*15+rr(-3,3),7,6,rnd()*3,0,TAU);g.fill()}g.restore()},.3,.35),1,.85,1],
  [worn(g=>{wash(g,'#6b5a48');for(let i=0;i<420;i++){const x=rr(0,S),y=rr(0,S);g.fillStyle=rgb(pick([[60,48,38],[136,118,98],[104,88,72]]),1,.8);g.fillRect(x,y,rr(3,9),rr(20,110))}},.3,.3),1.8,.85,1],
  [worn(g=>pebbles(g,'#454547',[[92,92,94],[74,74,78],[112,110,106],[58,58,62]],[[5200,2,4.4],[9000,1,2.4]]),.2,.2),1.1,.55,.9],
  [worn(g=>{wash(g,'#8f9496');for(let y=0;y<8;y++)for(let x=0;x<8;x++){const k=rr(.93,1.03);g.fillStyle=rgb([232,234,232],k);g.fillRect(x*64+2,y*64+2,60,60);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x*64+4,y*64+4,56,5)}},.05,.18),.8,.14,.45],
  [worn(g=>{wash(g,'#22262b');for(let r=0;r<8;r++)for(let c=0;c<8;c++){const x=c*64,y=r*64,k=rr(.8,1.1),l=g.createLinearGradient(x,0,x+64,0);l.addColorStop(0,rgb([60,68,78],k));l.addColorStop(.35,rgb([150,160,172],k));l.addColorStop(.7,rgb([84,92,104],k));l.addColorStop(1,rgb([38,44,52],k));g.fillStyle=l;g.fillRect(x,y,64,58);g.fillStyle='rgba(8,10,12,.7)';g.fillRect(x,y+57,64,7)}},.16,.2),2,.32,.6],
  [worn(g=>{wash(g,'#4a3020');g.fillStyle='#5a3c28';for(let x=0;x<S;x+=32)g.fillRect(x+2,0,28,S);g.fillStyle='#2a190f';g.fillRect(0,0,S,20);g.fillRect(0,S-24,S,24);g.fillRect(0,250,S,14);
    for(const x of[26,270]){g.fillStyle='#2a190f';g.fillRect(x,60,216,180);const l=g.createLinearGradient(0,64,0,236);l.addColorStop(0,'#fff6de');l.addColorStop(1,'#f2dcae');g.fillStyle=l;g.fillRect(x+8,68,200,164);g.fillStyle='#3a2416';for(let k=1;k<5;k++)g.fillRect(x+8+k*40-2,68,4,164);for(let k=1;k<4;k++)g.fillRect(x+8,68+k*41-2,200,4)}
    g.fillStyle='#2a190f';for(let x=0;x<S;x+=16)g.fillRect(x,300,5,170)},.12,.2),1.4,.5,.9],
  // smooth cut stone in even courses, and fine plaster: for the pale cities
  [worn(g=>{wash(g,'#a89f8e');for(let r=0;r<8;r++){const o=r%2?64:0;for(let c=-1;c<4;c++){const x=c*128+o,y=r*64,k=rr(.93,1.03),l=g.createLinearGradient(0,y,0,y+64);l.addColorStop(0,rgb([240,234,222],k));l.addColorStop(1,rgb([226,219,205],k));g.fillStyle=l;g.fillRect(x+2,y+2,124,60);g.fillStyle='rgba(255,255,255,.30)';g.fillRect(x+3,y+3,122,3);g.fillStyle='rgba(90,80,64,.16)';g.fillRect(x+3,y+57,122,4)}}},.10,.20),1.0,.72,.94],
  [worn(g=>{wash(g,'#ece8df');for(let i=0;i<18;i++){const x=rr(0,S),l=g.createLinearGradient(0,0,0,rr(80,300));l.addColorStop(0,'rgba(120,108,88,.13)');l.addColorStop(1,'rgba(120,108,88,0)');g.fillStyle=l;g.fillRect(x,0,rr(8,40),300)}},.10,.16),.5,.78,.95],
  // tyre: the lower strip is the side wall with raised letters, the rest is the tread
  [worn(g=>{wash(g,'#b4b4b4');g.fillStyle='#8c8c8c';g.fillRect(0,0,S,72);for(const y of[4,12,60,67]){g.fillStyle='#c8c8c8';g.fillRect(0,y,S,3)}for(let x=0;x<S;x+=8){g.fillStyle='#6c6c6c';g.fillRect(x,52,3,7)}g.fillStyle='#fff';g.font=`700 34px ${LATIN}`;g.textBaseline='middle';g.textAlign='center';g.fillText('HIGHWAY  SPORT',256,33,420);
    g.strokeStyle='#1c1c1c';g.lineCap='round';for(let k=-1;k<5;k++)for(const m of[-1,1]){const X=k*128+(m>0?64:0);g.lineWidth=15;g.beginPath();g.moveTo(X+10,292+m*26);g.quadraticCurveTo(X+40,292+m*110,X+122,292+m*176);g.stroke();g.lineWidth=9;g.beginPath();g.moveTo(X+88,292+m*62);g.quadraticCurveTo(X+100,292+m*110,X+140,292+m*140);g.stroke()}g.fillStyle='#2a2a2a';for(const y of[284,120,456])g.fillRect(0,y,S,y===284?10:7)},.10,.12),2.2,.72,.98],
  // leather: small pebbles and longer folds
  [pixel((x,y)=>{const a=at2(veins,x*5,y*5),b=at2(veins,x+at2(soft,x,y)*60,y*2),g_=at2(grain,x*2,y*2),h=.72-.42*smooth(.62,.95,a)-.30*smooth(.80,.97,b)+.10*g_,k=214+34*h-26*smooth(.84,.97,b);return[k,k,k,h]}),1.5,.42,.78],
  // brushed metal: long fine lines
  [pixel((x,y)=>{const a=at2(grain,(x>>4)*3+y*7,y*2),b=at2(soft,x>>1,y*6),h=.5+.30*(a-.5)+.35*(b-.5),k=196+52*h;return[k,k,k,h]}),.7,.16,.42],
  // cast aluminium: the rough skin sand leaves behind
  [pixel((x,y)=>{const a=at2(grain,x,y),b=at2(soft,x*3,y*3),h=.35+.45*a+.25*b,k=188+58*h-24*at2(soft,x,y);return[k,k,k,h]}),1.3,.34,.62],
  // carbon fibre: two over, two under
  [pixel((x,y)=>{const i=x>>5,j=y>>5,o=((i+j)&3)<2,u=(x&31)/31,v=(y&31)/31,t=o?v:u,l=o?((x>>5)+(j&1)*2&3,u):v,h=.35+.55*sin(t*PI)*(.75+.25*sin(l*PI)),k=(o?238:118)*(.80+.20*sin(t*PI))*(.94+.12*at2(grain,o?x>>2:x*3,o?y*3:y>>2));return[k,k,k,h]}),.9,.22,.40],
  // racing numbers, sixteen on a sheet
  [g=>{g.clearRect(0,0,S,S);wash(g,'#000');g.fillStyle='#fff';g.font=`italic 700 118px ${LATIN}`;g.textAlign='center';g.textBaseline='middle';['11','5','88','3','63','19','72','8','34','99','51','27','44','10','66','21'].forEach((n,i)=>g.fillText(n,(i%4+.47)*128,((i>>2)+.54)*128,112));const d=g.getImageData(0,0,S,S).data;for(let i=0;i<d.length;i+=4)d[i+3]=max(1,d[i]);return new Uint8Array(d.buffer)},.3,.5,.5],
  // two empty sheets for the faces and clothes of the people, painted for each country in people.js
  [()=>new Uint8Array(S*S*4).fill(128),.3,.75,.75],[()=>new Uint8Array(S*S*4).fill(128),.3,.8,.8]
];
function materialArray(){
  const L=MATS.length,mk=u=>{const t=gl.createTexture();tex(u,gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,10,gl.RGBA8,S,S,L);return t};
  const alb=mk(2),nrm=mk(3),g=canvas(S);tex(2,gl.TEXTURE_2D_ARRAY,alb);
  MATS.forEach(([f],l)=>gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,l,S,S,1,gl.RGBA,gl.UNSIGNED_BYTE,f(g)));
  const finish=(u,t)=>{tex(u,gl.TEXTURE_2D_ARRAY,t);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);aniso(gl.TEXTURE_2D_ARRAY,u===2?8:4)};
  finish(2,alb);
  // the graphics chip turns height into normals, roughness and small shadows
  const P=program(`void main(){gl_Position=vec4(vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2))*2.-1.,0.,1.);}`,`uniform sampler2DArray uAlb;uniform vec4 uK;out vec4 o;
    float h(vec2 p,float l){return textureLod(uAlb,vec3(p/512.,uK.x),l).a;}
    void main(){vec2 p=gl_FragCoord.xy;float a=h(p,0.),dx=h(p+vec2(1,0),0.)-h(p-vec2(1,0),0.)+.6*(h(p+vec2(3,0),1.5)-h(p-vec2(3,0),1.5)),dy=h(p+vec2(0,1),0.)-h(p-vec2(0,1),0.)+.6*(h(p+vec2(0,3),1.5)-h(p-vec2(0,3),1.5));
    vec3 n=normalize(vec3(-dx,-dy,.55/uK.y));float ao=clamp(1.-(h(p,3.5)-a)*1.6*min(uK.y,1.6),.25,1.);o=vec4(n.xy*.5+.5,mix(uK.w,uK.z,clamp(a*1.2,0.,1.)),ao);}`);
  const fb=gl.createFramebuffer(),va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,S,S);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(P.p);tex(3,gl.TEXTURE_2D_ARRAY,null);
  MATS.forEach(([,b,r0,r1],l)=>{gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,nrm,0,l);gl.uniform4f(P.u.uK,l,b,r0,r1);gl.drawArrays(gl.TRIANGLES,0,3)});
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(fb);gl.deleteProgram(P.p);finish(3,nrm);
  return{alb,nrm};
}

// ---------- the picture sheet: signs, truck art, plates, flag ----------
const AW=2048,AH=3072,ART={};
function slot(g,pack,name,w,h,paint){
  if(pack.x+w>AW){pack.x=0;pack.y+=pack.h+4;pack.h=0}
  const x=pack.x,y=pack.y;pack.x+=w+4;pack.h=max(pack.h,h);if(y+h>AH)throw new Error('sheet full '+name);
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);paint(g,w,h);g.restore();
  ART[name]=[(x+1)/AW,(y+h-1)/AH,(x+w-1)/AW,(y+1)/AH]; // left, bottom, right, top
}
const RED='#d8202a',GOLD='#f5b81c',TEAL='#0aa7a0',PINK='#ee3f83',BLUE='#1746a8',LEAF='#1f8f3a',CREAM='#fff6df';
const LOUD=[RED,GOLD,TEAL,PINK,BLUE,LEAF,'#ff7a1a'];
function flower(g,x,y,r,cols,n=8){g.save();g.translate(x,y);for(let k=0;k<cols.length-1;k++){const q=r*(1-k*.27);g.fillStyle=cols[k];for(let i=0;i<n;i++){g.save();g.rotate((i+k*.5)/n*TAU);g.beginPath();g.ellipse(0,-q*.62,q*.24,q*.40,0,0,TAU);g.fill();g.restore()}}g.fillStyle=cols[cols.length-1];g.beginPath();g.arc(0,0,r*.22,0,TAU);g.fill();g.restore()}
function edge(g,x,y,w,h,t,a,b,c){ // framed border of diamonds
  g.fillStyle=a;g.fillRect(x,y,w,h);g.clearRect;const put=(X,Y)=>{g.fillStyle=b;g.beginPath();g.moveTo(X,Y-t*.42);g.lineTo(X+t*.42,Y);g.lineTo(X,Y+t*.42);g.lineTo(X-t*.42,Y);g.fill();g.fillStyle=c;g.beginPath();g.arc(X,Y,t*.15,0,TAU);g.fill()};
  const nx=round((w-t)/t),ny=round((h-t)/t);for(let i=0;i<=nx;i++){const X=x+t/2+i*(w-t)/nx;put(X,y+t/2);put(X,y+h-t/2)}for(let i=0;i<=ny;i++){const Y=y+t/2+i*(h-t)/ny;put(x+t/2,Y);put(x+w-t/2,Y)}
}
function scene(g,x,y,w,h){ // painted lake and mountains in an arch
  g.save();g.beginPath();g.moveTo(x,y+h);g.lineTo(x,y+h*.42);g.quadraticCurveTo(x+w*.12,y+h*.05,x+w/2,y);g.quadraticCurveTo(x+w*.88,y+h*.05,x+w,y+h*.42);g.lineTo(x+w,y+h);g.closePath();g.clip();
  const l=g.createLinearGradient(0,y,0,y+h);l.addColorStop(0,'#2a7fd4');l.addColorStop(.6,'#ffd98a');g.fillStyle=l;g.fillRect(x,y,w,h);g.fillStyle='#ff8a1e';g.beginPath();g.arc(x+w*.68,y+h*.38,h*.11,0,TAU);g.fill();
  for(const[a,b,c]of[[.2,.3,'#5b6bb0'],[.55,.2,'#6f7fc4'],[.9,.32,'#4b5aa0']]){g.fillStyle=c;g.beginPath();g.moveTo(x+w*(a-.32),y+h*.66);g.lineTo(x+w*a,y+h*b);g.lineTo(x+w*(a+.32),y+h*.66);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(x+w*(a-.08),y+h*(b+.09));g.lineTo(x+w*a,y+h*b);g.lineTo(x+w*(a+.08),y+h*(b+.09));g.fill()}
  g.fillStyle='#12a3b8';g.fillRect(x,y+h*.64,w,h*.4);g.fillStyle='#bff3f3';for(let i=0;i<7;i++)g.fillRect(x+w*(.1+.12*i),y+h*(.7+.04*(i%4)),w*.09,3);g.fillStyle='#1c8f3c';g.fillRect(x,y+h*.9,w,h*.1);g.restore();
}
function chakor(g,x,y,s,flip){ // the chakor partridge
  g.save();g.translate(x,y);g.scale(flip?-s:s,s);g.fillStyle='#8aa0b4';g.beginPath();g.ellipse(0,0,40,27,-.15,0,TAU);g.fill();g.fillStyle='#e8ddc4';g.beginPath();g.ellipse(24,-26,16,15,0,0,TAU);g.fill();
  g.strokeStyle='#141414';g.lineWidth=5;g.beginPath();g.arc(22,-24,17,-.4,2.9);g.stroke();g.fillStyle=RED;g.beginPath();g.moveTo(38,-30);g.lineTo(56,-24);g.lineTo(38,-20);g.fill();g.fillStyle='#111';g.beginPath();g.arc(28,-30,3.4,0,TAU);g.fill();
  g.lineWidth=4;for(let i=0;i<5;i++){g.strokeStyle=i%2?'#7a3b1e':'#111';g.beginPath();g.arc(-8+i*8,4,15,-.6,.9);g.stroke()}g.fillStyle='#c46a2a';g.beginPath();g.moveTo(-34,-4);g.lineTo(-66,6);g.lineTo(-34,14);g.fill();
  g.strokeStyle=RED;g.lineWidth=4;g.beginPath();g.moveTo(-6,26);g.lineTo(-6,42);g.moveTo(8,26);g.lineTo(8,42);g.stroke();g.restore();
}
const word=(g,t,x,y,px,col,font=POSTER,maxw=1e4,line)=>{g.font=(font===LATIN?'700 ':'')+px+'px '+font;g.textAlign='center';g.textBaseline='middle';if(line){g.strokeStyle=line;g.lineWidth=px*.16;g.lineJoin='round';g.strokeText(t,x,y,maxw)}g.fillStyle=col;g.fillText(t,x,y,maxw)};
const SHOPS=[['HUNZA CHAI DHABA',RED,'#fff'],['KARIM GENERAL STORE',LEAF,'#fff'],['KHAN TYRE SHOP',GOLD,'#1c1206'],['SHINWARI TIKKA',"#5b1420",GOLD],['DRY FRUIT HOUSE','#7a3f12','#ffe9b8'],['BISMILLAH HOTEL',TEAL,'#fff'],['GULMIT BAKERS',PINK,'#fff'],['MOBILE CENTRE',BLUE,'#fff'],['PASSU TOURS','#0f5a4a','#ffe08a'],['AL-NOOR CLOTH HOUSE','#6b2c8c','#fff']];
const ROADS=[['PASSU','12'],['SOST','45'],['KHUNJERAB','98'],['ALIABAD','31'],['GILGIT','128']];
const PLATES=['HNZ 786','GLT 5566','LEA 1947','ICT 007','KHI 9211','PSH 414','QTA 3030','SWT 88','MUL 302','RWP 1122','SKT 65','GB 1010'];
const SLOGANS=['DEKH MAGAR PYAR SE','MAA KI DUA','HORN DO RASTA LO','PAPPU YAAR TANG NA KAR'];
// pictures only the Pakistani road needs
function paintPK(put){
  // boards over the road
  put('gantry',1024,128,(g,w,h)=>{const l=g.createLinearGradient(0,0,w,0);l.addColorStop(0,'#013d1f');l.addColorStop(.5,'#01602f');l.addColorStop(1,'#013d1f');g.fillStyle=l;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(0,0,w,6);g.fillRect(0,h-6,w,6);word(g,'HIGHWAY',w/2,h/2+6,104,'#fff',POSTER,w-330);for(const x of[90,w-90]){g.fillStyle='#fff';g.beginPath();g.arc(x,h/2,34,0,TAU);g.fill();g.fillStyle='#01602f';g.beginPath();g.arc(x+11,h/2-9,29,0,TAU);g.fill()}});
  put('tunnel',640,80,(g,w,h)=>{g.fillStyle='#04653a';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=4;g.strokeRect(5,5,w-10,h-10);word(g,'ATTABAD TUNNEL',w/2,h/2+4,58,'#fff',LATIN)});
  put('gate',1024,96,(g,w,h)=>{g.fillStyle='#0f3f8a';g.fillRect(0,0,w,h);g.strokeStyle=GOLD;g.lineWidth=5;g.strokeRect(6,6,w-12,h-12);word(g,'KHUSH AAMDEED',w/2,h/2+5,74,CREAM);flower(g,110,h/2,34,[GOLD,CREAM,RED],8);flower(g,w-110,h/2,34,[GOLD,CREAM,RED],8)});
  for(const[i,[t,b,f]]of SHOPS.entries())put('shop'+i,500,96,(g,w,h)=>{g.fillStyle=b;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.16)';g.fillRect(0,0,w,h*.42);g.strokeStyle=f;g.lineWidth=4;g.strokeRect(7,7,w-14,h-14);word(g,t,w/2,h/2+4,60,f,POSTER,w-40)});
  for(const[i,[t,n]]of ROADS.entries())put('road'+i,400,120,(g,w,h)=>{g.fillStyle='#f4f6f3';g.fillRect(0,0,w,h);g.fillStyle='#04653a';g.fillRect(6,6,w-12,h-12);g.textAlign='left';g.textBaseline='middle';g.fillStyle='#fff';g.font='600 64px '+LATIN;g.fillText(t,24,h/2+4,230);g.textAlign='right';g.fillText(n+' km',w-22,h/2+4,120)});
  put('arrow',192,192,(g,w,h)=>{g.fillStyle='#101214';g.fillRect(0,0,w,h);g.fillStyle='#f7c21a';g.beginPath();[[128,18],[166,18],[84,96],[166,174],[128,174],[36,96]].forEach(p=>g.lineTo(...p));g.fill()});
  put('stone',160,224,(g,w,h)=>{g.fillStyle='#f3efe2';g.fillRect(0,0,w,h);g.fillStyle='#f0b800';g.fillRect(0,0,w,86);word(g,'KKH',w/2,46,62,'#1a1a1a',LATIN);word(g,'PASSU',w/2,124,48,'#1a1a1a',LATIN);word(g,'12',w/2,180,66,'#1a1a1a',LATIN)});
  put('clock',256,256,(g,w)=>{g.fillStyle='#d9cfb8';g.fillRect(0,0,w,w);g.translate(w/2,w/2);g.fillStyle='#8a5a2c';g.beginPath();g.arc(0,0,122,0,TAU);g.fill();g.fillStyle='#fffaf0';g.beginPath();g.arc(0,0,108,0,TAU);g.fill();g.fillStyle='#1b1b1b';for(let i=0;i<12;i++){g.save();g.rotate(i/12*TAU);g.fillRect(i%3?-4:-7,-100,i%3?8:14,i%3?18:28);g.restore()}g.save();g.rotate(-.9);g.fillRect(-7,-58,14,70);g.restore();g.save();g.rotate(1.05);g.fillRect(-4,-88,8,104);g.restore()});
  put('flag',288,192,(g,w,h)=>{g.fillStyle='#01411c';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(0,0,w/4,h);g.translate(w*.625,h/2);g.beginPath();g.arc(0,0,57,0,TAU);g.fill();g.fillStyle='#01411c';g.beginPath();g.arc(13,-11,52,0,TAU);g.fill();g.fillStyle='#fff';g.translate(21,-20);g.rotate(.65);g.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU-PI/2,r=i%2?8:20;g.lineTo(cos(a)*r,sin(a)*r)}g.fill()});
  put('shutter',256,256,(g,w,h)=>{for(let y=0;y<h;y+=14){const l=g.createLinearGradient(0,y,0,y+14);l.addColorStop(0,'#f2f2ee');l.addColorStop(.6,'#b8bab6');l.addColorStop(1,'#6e706e');g.fillStyle=l;g.fillRect(0,y,w,14)}});
  put('open',256,256,(g,w,h)=>{const l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'#ffdf9a');l.addColorStop(.5,'#c98a45');l.addColorStop(1,'#3a2416');g.fillStyle=l;g.fillRect(0,0,w,h);for(let r=0;r<4;r++){for(let i=0;i<17;i++){g.fillStyle=pick(LOUD.concat([CREAM,'#e8e0d0']));const H=rr(18,34);g.fillRect(8+i*14.4,24+r*52+36-H,11,H)}g.fillStyle='#4a2c17';g.fillRect(0,60+r*52,w,6)}g.fillStyle='#2a170c';g.fillRect(0,h-34,w,34)});
}
// the first pictures are the same everywhere and always land in the same spot, so the vehicles can keep theirs
function artSheet(map){
  const g=canvas(AW,AH),k={x:0,y:0,h:0},put=(...a)=>slot(g,k,...a);wash(g,'#888');g.fillStyle='#fff';g.fillRect(0,0,AW,AH);
  put('fringe',512,64,(g,w,h)=>{g.fillStyle=RED;g.fillRect(0,0,w,h);for(let i=0;i<16;i++){g.fillStyle=LOUD[i%7];g.beginPath();g.moveTo(i*32,10);g.lineTo(i*32+32,10);g.lineTo(i*32+16,h-4);g.fill();g.fillStyle=CREAM;g.beginPath();g.arc(i*32+16,22,5,0,TAU);g.fill()}g.fillStyle=GOLD;g.fillRect(0,0,w,9)});
  const jp=map.id==='jp';PLATES.forEach((t,i)=>put('plate'+i,248,64,(g,w,h)=>{if(map.plate){map.plate(g,w,h,i);return}if(jp){const yl=i===3||i===8;g.fillStyle=yl?'#f2c414':'#f4f6f2';g.fillRect(0,0,w,h);const c=yl?'#15171a':'#0c5a34';g.strokeStyle=c;g.lineWidth=3;g.strokeRect(3,3,w-6,h-6);word(g,['品川','横浜','富士山','練馬'][i%4]+' 3'+(10+i*7),w/2,15,17,c,JPT);word(g,(20+i*6)+'-'+(11+i*7),w/2+8,h/2+13,44,c,LATIN);return}g.fillStyle='#f6f5ee';g.fillRect(0,0,w,h);g.fillStyle='#0a6b3a';g.fillRect(0,0,w,9);g.strokeStyle='#1a1a1a';g.lineWidth=4;g.strokeRect(2,2,w-4,h-4);word(g,t,w/2,h/2+6,48,'#15171a',LATIN,w-20)}));
  put('white',32,32,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h)});
  for(const n of['MARKHOR','SHAHEEN','TOOFAN','CHIRIYA','SHER','DALA','NAWAB','BIJLI','KAZE','HACHI','BHANWRA','TITLI','PEELI','PARI','DILBAR','RAJA','PATHAN','HAATHI','NAAG','AANDHI','CHEETA','SULTAN','BAAZ','SHOLA','BADSHAH'])put(n,320,40,(g,w,h)=>{g.fillStyle='#0c0d0f';g.fillRect(0,0,w,h);g.fillStyle='#e4e7ea';g.font='600 32px '+LATIN;g.textAlign='center';g.textBaseline='middle';n.split('').forEach((c,i)=>g.fillText(c,w/2+(i-(n.length-1)/2)*38,h/2+2))});
  // fence and railing with see-through parts
  put('rail',256,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(0,4,w,12);g.fillRect(0,h-20,w,10);for(let i=0;i<8;i++)g.fillRect(i*32+11,8,9,h-20);g.strokeStyle='#fff';g.lineWidth=6;for(let i=0;i<4;i++){g.beginPath();g.arc(i*64+32,h*.45,20,0,TAU);g.stroke()}});
  put('taxi',128,44,(g,w,h)=>{g.fillStyle='#fff4c8';g.fillRect(0,0,w,h);word(g,'TAXI',w/2,h/2+2,38,'#c4161c',LATIN)});
  // lorry art is only painted where those lorries drive; everything above sits at the same place on every sheet
  if(map.id==='pk'){
  // truck: long side, back doors, crown, door, bumper
  for(const[nm,base]of[['side0','#a81522'],['side1','#0b4f9a'],['side2','#0d7a4a']])put(nm,672,256,(g,w,h)=>{
    edge(g,0,0,w,h,28,base,GOLD,CREAM);for(let i=0;i<4;i++){const x=32+i*152,y=32,W=148,H=h-64,c=LOUD[(i*2+nm.charCodeAt(4))%7];g.fillStyle=c;g.fillRect(x,y,W,H);g.fillStyle=CREAM;g.fillRect(x+7,y+7,W-14,H-14);g.fillStyle=LOUD[(i+3)%7];g.fillRect(x+12,y+12,W-24,H-24);
      if(i%3===0)scene(g,x+16,y+16,W-32,H-32);else{flower(g,x+W/2,y+H/2-4,64,[CREAM,LOUD[(i+4)%7],GOLD,RED],10);for(const[a,b]of[[28,28],[W-28,28],[28,H-28],[W-28,H-28]])flower(g,x+a,y+b,18,[CREAM,GOLD,RED],6)}}
  });
  for(const n of[0,1,2])put('back'+n,320,320,(g,w,h)=>{edge(g,0,0,w,h,30,[RED,BLUE,LEAF][n],GOLD,CREAM);g.fillStyle=CREAM;g.fillRect(32,32,w-64,h-64);g.fillStyle=[TEAL,PINK,GOLD][n];g.fillRect(38,38,w-76,h-76);scene(g,60,48,w-120,120);
    chakor(g,86,222,.62,false);chakor(g,w-86,222,.62,true);flower(g,w/2,222,40,[CREAM,PINK,GOLD,RED],10);g.fillStyle='#1a0d06';g.fillRect(40,h-76,w-80,38);word(g,SLOGANS[n],w/2,h-56,27,GOLD,POSTER,w-92)});
  put('crown',512,160,(g,w,h)=>{edge(g,0,0,w,h,26,PINK,GOLD,CREAM);g.fillStyle=BLUE;g.fillRect(28,28,w-56,h-56);for(let i=0;i<5;i++)flower(g,72+i*92,h/2,38,[CREAM,LOUD[i],GOLD,RED],9);g.fillStyle=GOLD;for(let x=0;x<w;x+=32){g.beginPath();g.arc(x+16,h-26,10,PI,0);g.fill()}});
  put('door',256,256,(g,w,h)=>{edge(g,0,0,w,h,22,LEAF,GOLD,CREAM);g.fillStyle=GOLD;g.fillRect(24,24,w-48,h-48);flower(g,w/2,h/2,86,[RED,CREAM,PINK,GOLD,BLUE],12);for(const[a,b]of[[46,46],[w-46,46],[46,h-46],[w-46,h-46]])flower(g,a,b,20,[BLUE,CREAM,RED],7)});
  put('rick',256,192,(g,w,h)=>{edge(g,0,0,w,h,20,BLUE,GOLD,CREAM);g.fillStyle='#0f7a3f';g.fillRect(22,22,w-44,h-44);chakor(g,w/2-6,h/2+4,1.1,false);word(g,'MAA KI DUA',w/2,h-36,30,GOLD,POSTER,w-60)});
  }
  if(jp){
  // Japanese lorry art: Fuji, waves and carp; lit name boards; taxi lamp
  for(const n of[0,1])put('deko'+n,672,256,(g,w,h)=>{const l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,n?'#1a0a3c':'#ff8a3c');l.addColorStop(.7,n?'#7a1f8c':'#ffe08a');g.fillStyle=l;g.fillRect(0,0,w,h);g.fillStyle=n?'#fff2c4':'#e2231a';g.beginPath();g.arc(w*.74,h*.36,58,0,TAU);g.fill();
    g.fillStyle=n?'#2a2f7a':'#2f5fae';g.beginPath();g.moveTo(w*.05,h);g.quadraticCurveTo(w*.26,h*.62,w*.34,h*.2);g.lineTo(w*.42,h*.2);g.quadraticCurveTo(w*.5,h*.62,w*.74,h);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(w*.293,h*.42);g.lineTo(w*.34,h*.2);g.lineTo(w*.42,h*.2);g.lineTo(w*.463,h*.42);g.lineTo(w*.43,h*.36);g.lineTo(w*.40,h*.46);g.lineTo(w*.37,h*.35);g.lineTo(w*.335,h*.45);g.fill();
    for(let r=0;r<3;r++)for(let k=-1;k<14;k++){const x=k*54+(r%2)*27,y=h-54+r*24;for(const[q,c]of[[30,'#fff'],[25,'#0f5fa8'],[17,'#fff'],[12,'#0f5fa8']]){g.fillStyle=c;g.beginPath();g.arc(x,y+22,q,PI,0);g.fill()}}
    for(const[x,y,a,c]of[[w*.60,h*.52,-.5,'#e2231a'],[w*.18,h*.36,.5,'#f5b81c']]){g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.ellipse(0,0,46,17,0,0,TAU);g.fill();g.beginPath();g.moveTo(-38,0);g.lineTo(-74,-22);g.lineTo(-64,0);g.lineTo(-74,22);g.fill();g.fillStyle='#fff';for(let k=0;k<4;k++){g.beginPath();g.arc(20-k*15,0,6,0,TAU);g.fill()}g.fillStyle='#111';g.beginPath();g.arc(34,-5,3.5,0,TAU);g.fill();g.restore()}
    g.strokeStyle='#e8edf2';g.lineWidth=12;g.strokeRect(6,6,w-12,h-12)});
  for(const[i,t]of['夜桜丸','富士号'].entries())put('dekosign'+i,420,90,(g,w,h)=>{g.fillStyle=['#c4161c','#123a9c'][i];g.fillRect(0,0,w,h);g.strokeStyle='#ffd23c';g.lineWidth=6;g.strokeRect(6,6,w-12,h-12);word(g,t,w/2,h/2+2,64,'#fff',JPT)});
  }
  map.paint(put);R.sheet=k.y+k.h;
  const t=W3.art||gl.createTexture();tex(13,gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,g.canvas);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,6);aniso(gl.TEXTURE_2D,8);
  return t;
}

// ---------- leaves ----------
// each picture is one small branch full of leaves; many of them, facing outward, make a crown
const LF={broad:0,poplar:1,cedar:2,tuft:3,blossom:4,maple:5,needle:6,blade:7,bamboo:8};
function leafArray(){
  const N=512,H=N/2,L=9,t=gl.createTexture();tex(7,gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,9,gl.RGBA8,N,N,L);const g=canvas(N);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  const put=(l,f)=>{g.clearRect(0,0,N,N);f();gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,l,N,N,1,gl.RGBA,gl.UNSIGNED_BYTE,g.canvas)};
  const tone=()=>pick([[255,255,246],[250,252,228],[255,244,222],[236,252,232],[255,255,255]]);
  const leaf=(x,y,l,w,a,k)=>{const c=tone();g.save();g.translate(x,y);g.rotate(a);for(const m of[-1,1]){g.fillStyle=rgb(c,k*(m<0?1:.78));g.beginPath();g.moveTo(0,0);g.bezierCurveTo(l*.22,m*w,l*.66,m*w*.92,l,0);g.lineTo(0,0);g.fill()}g.strokeStyle=rgb(c,k*.62);g.lineWidth=1.2;g.beginPath();g.moveTo(0,0);g.lineTo(l*.9,0);g.stroke();g.restore()};
  // twigs grow out of the middle, leaves sit along them; the back ones are painted first and darker
  const spray=(n,r,per,put1)=>()=>{const all=[];for(let i=0;i<n;i++){const a=i*2.39996+rr(-.3,.3),q=sqrt((i+.4)/n)*r*rr(.86,1.05),x=H+cos(a)*q,y=H+sin(a)*q,b=a+rr(-1.3,1.3),len=rr(34,58),z=rnd();for(let k=0;k<per;k++){const f=k/per,d=(k%2?1:-1)*rr(.5,1.15);all.push([x+cos(b)*len*(f-.4)+rr(-5,5),y+sin(b)*len*(f-.4)+rr(-5,5),b+d,f,z*.75+rnd()*.25])}}
    all.sort((p,q)=>p[4]-q[4]);for(const[x,y,b,f,z]of all)put1(x,y,b,.38+.62*z,f)};
  put(0,spray(44,196,11,(x,y,b,k)=>leaf(x,y,rr(20,31),rr(7,10),b,k)));
  put(1,spray(48,198,11,(x,y,b,k)=>leaf(x,y,rr(17,25),rr(8,11),b,k)));
  put(2,()=>{ // a flat fir branch: stem along x, side twigs, needles
    const tw=[];for(let i=0;i<21;i++){const f=.03+.94*i/20;for(const m of[-1,1])tw.push([f,m,rnd()])}tw.sort((a,b)=>a[2]-b[2]);
    for(const[f,m,z]of tw){const x=10+f*480,l=(1-pow(f,1.6)*.86)*rr(150,215),a=m*rr(.72,.95),k=.45+.55*z;for(let q=0;q<1;q+=9/l){const px=x+cos(a)*l*q,py=H+sin(a)*l*q+q*q*12*m;for(const s of[-1,1]){const n=a+s*rr(.5,.95),len=rr(9,15)*(1-q*.4);g.strokeStyle=rgb([240,255,236],k*rr(.72,1.08));g.lineWidth=rr(1.9,3);g.beginPath();g.moveTo(px,py);g.lineTo(px+cos(n)*len,py+sin(n)*len);g.stroke()}}}
    g.strokeStyle='#7a664e';g.lineWidth=7;g.beginPath();g.moveTo(2,H);g.lineTo(470,H);g.stroke()});
  put(3,()=>{for(let i=0;i<330;i++){const x=H+rr(-150,150),h=rr(120,490)*(1-abs(x-H)/420),k=lerp(.42,1.05,i/330),b=(x-H)*.55+rr(-70,70),w=rr(3,6.5),y=N+4;g.fillStyle=rgb(pick([[255,255,240],[244,250,220],[255,240,206]]),k);g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x-w*.4,y-h*.62,x+b,y-h);g.quadraticCurveTo(x+w,y-h*.55,x+w,y);g.fill()}});
  const bloom=(x,y,r,k)=>{const c=pick([[255,255,255],[255,244,248],[255,232,240],[255,250,252]]),a=rnd()*TAU;g.save();g.translate(x,y);g.rotate(a);g.scale(1,rr(.62,1));for(let i=0;i<5;i++){g.rotate(TAU/5);g.fillStyle=rgb(c,k*(i%2?.93:1));g.beginPath();g.ellipse(0,-r*.58,r*.36,r*.48,0,0,TAU);g.fill()}g.fillStyle=rgb([214,120,140],k);g.beginPath();g.arc(0,0,r*.16,0,TAU);g.fill();g.restore()};
  put(4,()=>{g.strokeStyle='#5a4238';g.lineWidth=5;for(let i=0;i<7;i++){const a=i/7*TAU+.3;g.beginPath();g.moveTo(H,H);g.quadraticCurveTo(H+cos(a+.3)*110,H+sin(a+.3)*110,H+cos(a)*200,H+sin(a)*200);g.stroke()}
    const b=[];for(let i=0;i<40;i++){const a=rnd()*TAU,q=pow(rnd(),.52)*206;b.push([H+cos(a)*q,H+sin(a)*q])}for(const z of[0,1,2])for(const[x,y]of b)for(let i=0;i<6;i++)bloom(x+rr(-28,28),y+rr(-28,28),rr(9,13),.56+.20*z+rr(-.05,.06))});
  put(5,spray(42,196,9,(x,y,b,k)=>{const l=rr(15,21);g.save();g.translate(x,y);g.rotate(b+rr(-1.2,1.2));g.fillStyle=rgb(tone(),k);g.beginPath();for(let i=0;i<7;i++){const a=(i-3)*.62,q=l*(1-abs(i-3)*.17);g.lineTo(cos(a-.31)*l*.34,sin(a-.31)*l*.34);g.lineTo(cos(a)*q,sin(a)*q)}g.lineTo(-l*.22,0);g.fill();g.restore()}));
  put(6,()=>{const b=[];for(let i=0;i<46;i++){const a=rnd()*TAU,q=pow(rnd(),.55)*200;b.push([H+cos(a)*q,H+sin(a)*q*.86,rnd()])}b.sort((p,q)=>p[2]-q[2]);for(const[x,y,z]of b)for(let i=0;i<34;i++){const a=rnd()*TAU,l=rr(20,36);g.strokeStyle=rgb([240,255,232],(.40+.6*z)*rr(.8,1.1));g.lineWidth=rr(1.8,3);g.beginPath();g.moveTo(x,y);g.lineTo(x+cos(a)*l,y+sin(a)*l*.9-6);g.stroke()}});
  // one great leaf, as on a banana plant: a pale rib, fine veins, a few tears at the edge
  put(7,()=>{const W=u=>210*pow(sin(PI*pow(clamp(u*.97+.03),.62)),.62);for(const m of[-1,1]){const cuts=[];for(let i=0;i<9;i++)cuts.push([rr(.12,.93),rr(.35,.9),rr(.004,.013)]);g.fillStyle=m<0?'#f4ffe0':'#cfe6b4';g.beginPath();g.moveTo(6,H);for(let i=0;i<=160;i++){const u=i/160;let w=W(u);for(const[c,d,q]of cuts)if(abs(u-c)<q)w*=1-d*(1-abs(u-c)/q);g.lineTo(6+u*500,H+m*w)}g.lineTo(506,H);g.fill();
    for(let i=0;i<120;i++){const u=i/120,w=W(min(1,u+.05));g.strokeStyle=rgb([120,150,90],i%3?.9:.62);g.globalAlpha=.35;g.lineWidth=i%3?1:1.8;g.beginPath();g.moveTo(6+u*500,H);g.lineTo(6+(u+.05)*500,H+m*w*.97);g.stroke()}g.globalAlpha=1}g.strokeStyle='#fbffe6';g.lineWidth=9;g.beginPath();g.moveTo(2,H);g.lineTo(440,H);g.stroke();g.strokeStyle='#a9bf84';g.lineWidth=2;g.beginPath();g.moveTo(2,H+4);g.lineTo(440,H+3);g.stroke()});
  put(8,spray(30,200,8,(x,y,b,k)=>leaf(x,y,rr(48,78),rr(4.5,7),b,k)));
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);aniso(gl.TEXTURE_2D_ARRAY,4);
  for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D_ARRAY,w,gl.CLAMP_TO_EDGE);return t;
}
