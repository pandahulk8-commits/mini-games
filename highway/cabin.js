'use strict';
// The inside of every car: dashboard, dials, steering wheel, seats, and the driver's own hands.
// Same axes as the outside: x right, y up, z forward. The driver sits on the right, as in Pakistan and Japan.
const CI={plastic:0,leather:1,cloth:2,carbon:3,wood:4,metal:5,tex:6,screen:7,shell:8,skin:9,mirror:10,glow:11,rubber:12,stitch:13,metal2:12};
// a curved sheet from a formula; the surface direction is measured from the formula itself
function sheet(G,f,nu,nv,uv){const id=[],e=1e-3;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=i/nu,v=j/nv,p=f(u,v),a=V3.sub(f(min(1,u+e),v),f(max(0,u-e),v)),b=V3.sub(f(u,min(1,v+e)),f(u,max(0,v-e))),n=V3.norm(V3.cross(a,b)),t=uv?uv(u,v,p):[u,v];id.push(G.v(...p,...n,t[0],t[1]))}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;G.quad(id[a],id[b],id[b+1],id[a+1])}}
// a soft block with round edges: cushions, pads, knobs
function puff(G,F,x0,x1,y0,y1,z0,z1,e=.42,n=12){const c=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],h=[(x1-x0)/2,(y1-y0)/2,(z1-z0)/2],pw=v=>sign(v)*pow(abs(v),e),id=[],m=n*2;
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const a=(i/n-.5)*PI,b=j/m*TAU,d=[pw(cos(a))*pw(cos(b)),pw(sin(a)),pw(cos(a))*pw(sin(b))],k=2/e-1,q=d.map((v,i)=>sign(v)*pow(min(1,abs(v)),k)/h[i]),l=hypot(...q)||1,P=[0,1,2].map(i=>c[i]+d[i]*h[i]);
    id.push(G.v(...loc(F,...P),...[0,1,2].map(i=>(F.r[i]*q[0]+F.u[i]*q[1]+F.f[i]*q[2])/l),P[0],P[1]))}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j;G.quad(id[a],id[a+m+1],id[a+m+2],id[a+1])}}
const tilt=(o,a)=>({o,r:[1,0,0],u:[0,cos(a),sin(a)],f:[0,-sin(a),cos(a)]}); // leaned forward by a
// pipe along points; closed for rings
function pipe(G,pts,rad,seg=8,uv){let last=null,up=[0,0,1],acc=0;pts.forEach((p,i)=>{const a=pts[max(0,i-1)],b=pts[min(pts.length-1,i+1)],f=V3.norm(V3.sub(b,a));if(abs(V3.dot(f,up))>.95)up=[1,0,0];const r=V3.norm(V3.cross(f,up)),u=V3.cross(r,f);up=u;if(i)acc+=hypot(...V3.sub(p,pts[i-1]));const R=typeof rad==='number'?rad:rad[i],row=[];for(let k=0;k<=seg;k++){const t=k/seg*TAU,n=[0,1,2].map(q=>r[q]*cos(t)+u[q]*sin(t));row.push(G.v(p[0]+n[0]*R,p[1]+n[1]*R,p[2]+n[2]*R,...n,acc,k/seg))}if(last)for(let k=0;k<seg;k++)G.quad(last[k],last[k+1],row[k+1],row[k]);last=row})}

// ---------- what each car is like inside ----------
// drawn after looking at the real cars each one takes after; names and badges are our own
const BLK=[30,30,32],DGR=[44,45,48],GRY=[92,94,98];
const INSIDE={
  // seventies muscle: wood rim and wood dash, round dials, ball shifter
  markhor:{dash:BLK,low:[24,24,26],trim:['wood',[150,86,44]],seat:[[30,30,32],[38,37,38]],seatKind:'vinyl',head:[52,50,48],wheel:{R:.186,r:.0128,rim:['wood',[164,92,46]],type:'holes'},stack:'old',vents:'slim',shift:'ball',glow:[.55,1,.70],face:'black',
    dials:[['rpm',250,206,150],['speed',560,206,150],['fuel',800,112,76],['temp',800,290,76],['oil',944,200,64]],hand:'half',glove:[112,66,34],skin:[176,124,90],arm:'bare',watch:0},
  // eighties supercar: bare carbon, grey cloth dash, red shells, gated shifter, cord to open the door
  shaheen:{dash:[64,66,70],dashMat:'cloth',low:[20,20,22],trim:['carbon',[60,62,66]],seat:[[190,28,30],[176,24,28]],seatKind:'bucket',head:[36,37,40],wheel:{R:.176,r:.0150,rim:['leather',[28,28,30]],type:'three',spoke:[34,34,36]},stack:'race',vents:'round',shift:'gate',cord:1,glow:[1,.62,.25],face:'black',
    dials:[['speed',300,200,158],['rpm',640,200,158],['temp',868,112,72],['oil',868,288,72]],hand:'full',glove:[190,26,30],glove2:[24,24,26],skin:[190,140,106],arm:'suit',sleeve:[196,30,34]},
  // nineties Japanese coupe: charcoal, three extra dials in the middle
  kaze:{dash:[42,43,47],low:[34,35,38],trim:['plastic',[58,60,66]],seat:[[54,56,62],[70,72,80]],seatKind:'sport',head:[118,120,124],wheel:{R:.182,r:.0150,rim:['leather',[26,26,28]],type:'three',spoke:[30,30,32],pad:1},stack:'din',vents:'box',shift:'ball',pod:1,glow:[1,.86,.55],face:'black',
    dials:[['speed',330,200,160],['rpm',680,200,160],['fuel',884,120,66],['temp',884,280,66]],hand:'full',glove:[232,232,228],glove2:[30,32,38],skin:[214,170,136],arm:'jacket',sleeve:[34,52,110]},
  // boxy eighties: flat square dash, wine red cloth, no gloves
  hachi:{dash:[62,52,52],low:[112,44,48],trim:['plastic',[64,56,56]],seat:[[128,42,48],[76,62,62]],seatKind:'sport',head:[170,160,150],wheel:{R:.180,r:.0138,rim:['leather',[24,24,26]],type:'deep',spoke:[150,154,160]},stack:'din',vents:'box',shift:'ball',square:1,charm:'omamori',glow:[.50,1,.60],face:'black',
    dials:[['rpm',300,200,150],['speed',640,200,150],['fuel',866,116,66],['temp',866,284,66]],hand:'bare',skin:[222,178,142],arm:'shirt',sleeve:[236,234,226]},
  // rally saloon: blue faced dials, thick three spoke wheel, red and black shells
  toofan:{dash:[38,39,42],low:[32,33,36],trim:['carbon',[70,72,78]],seat:[[28,28,31],[166,26,32]],seatKind:'bucket',head:[142,144,148],wheel:{R:.180,r:.0165,rim:['leather',[26,26,28]],type:'three',spoke:[176,180,186],pad:1,stitch:[214,40,44]},stack:'din',vents:'box',shift:'ball',boost:1,glow:[1,.35,.25],face:'blue',
    dials:[['fuel',130,220,70],['rpm',390,200,164],['speed',726,200,150],['temp',930,220,64]],hand:'full',glove:[30,76,168],glove2:[236,236,232],skin:[186,136,102],arm:'suit',sleeve:[30,72,160]},
  // little hatchback everyone knows: one hard plastic shelf, two spoke wheel, one speedometer, a cloth on the dash
  chiriya:{dash:[58,58,60],low:[72,72,74],trim:['plastic',[70,70,72]],seat:[[120,116,108],[96,92,86]],seatKind:'plain',head:[186,182,172],wheel:{R:.186,r:.0112,rim:['plastic',[34,34,36]],type:'two',spoke:[36,36,38]},stack:'tape',vents:'box',shift:'stick',square:1,shelf:1,crank:1,mat:1,charm:'phool',glow:[1,.80,.45],face:'black',
    dials:[['speed',430,200,164],['fuel',720,130,70],['temp',720,290,70]],hand:'bare',skin:[168,116,82],arm:'kameez',sleeve:[238,236,228]},
  // hill jeep: upright dash, grab handle, big thin wheel, second lever for four wheel drive
  sher:{dash:[104,98,86],low:[122,114,100],trim:['plastic',[70,68,64]],seat:[[136,122,98],[112,100,82]],seatKind:'plain',head:[188,182,168],wheel:{R:.204,r:.0135,rim:['plastic',[40,39,38]],type:'four',spoke:[46,45,44],lean:.50},stack:'tape',vents:'box',shift:'stick',transfer:1,grab:1,square:1,crank:1,charm:'phool',glow:[1,.72,.35],face:'black',
    dials:[['speed',360,200,156],['rpm',690,200,156],['fuel',896,116,66],['temp',896,284,66]],hand:'bare',skin:[160,108,76],arm:'rolled',sleeve:[126,120,84],watch:1},
  // pickup: silver middle, bright orange dials, thick four spoke wheel
  dala:{dash:[48,49,52],low:[124,120,112],trim:['metal',[170,174,180]],seat:[[132,126,114],[106,102,94]],seatKind:'plain',head:[196,192,182],wheel:{R:.192,r:.0158,rim:['leather',[36,36,38]],type:'bag',spoke:[42,42,45],lean:.42},stack:'screen',vents:'round',shift:'ball',transfer:1,charm:'phool',glow:[1,.45,.12],face:'black',
    dials:[['rpm',290,200,150],['speed',610,200,164],['fuel',866,116,70],['temp',866,284,70]],hand:'bare',skin:[172,120,86],arm:'rolled',sleeve:[70,96,132],watch:1},
  // sixties saloon: ivory wheel with a chrome ring, polished wood, tan leather, thin driving gloves
  nawab:{dash:[126,62,30],dashMat:'wood',low:[150,102,64],trim:['wood',[158,84,40]],seat:[[168,110,66],[150,96,56]],seatKind:'pleat',head:[222,212,190],wheel:{R:.206,r:.0098,rim:['plastic',[238,228,200]],type:'ring',spoke:[238,228,200],lean:.46},stack:'old',vents:'round',shift:'column',glow:[.80,1,.72],face:'cream',
    dials:[['temp',190,204,82],['speed',480,200,164],['clock',780,204,92]],hand:'full',glove:[190,140,88],glove2:[170,120,72],skin:[184,132,98],arm:'jacket',sleeve:[70,62,56]},
  // electric: a strip of wood, one big screen, nothing else
  bijli:{dash:[34,35,38],low:[214,212,206],trim:['wood',[176,140,100]],seat:[[226,224,218],[206,204,198]],seatKind:'sport',head:[214,214,212],wheel:{R:.178,r:.0165,rim:['leather',[38,38,41]],type:'ev',spoke:[120,124,130],pad:1},stack:'none',vents:'none',shift:'none',ev:1,glow:[.45,.70,1],face:'none',dials:[],hand:'bare',skin:[200,152,118],arm:'jacket',sleeve:[52,54,60],band:1}
};
const GAUGE={speed:[0,240,-2.30,2.30,20],rpm:[0,9,-2.30,2.30,1],fuel:[0,1,-1.0,1.0,.5],temp:[0,1,-1.0,1.0,.5],oil:[0,1,-1.0,1.0,.5],boost:[-1,1.5,-2.0,2.0,.5],clock:[0,12,-PI,PI,1]};

// ---------- the picture sheet for one cabin: dial faces, radio, badge ----------
const CAB={A:[0,0,1024,392],B:[0,400,640,200],C:[0,608,512,416],D:[720,400,180,180],S:[0,400,1024,624]};
const cuv=(r,flip)=>{const[x,y,w,h]=r;return[(x+1)/1024,(y+h-1)/1024,(x+w-1)/1024,(y+1)/1024]};
let cabG=null;
function paintCabin(id){
  const I=INSIDE[id],g=cabG||(cabG=canvas(1024));g.setTransform(1,0,0,1,0,0);g.fillStyle='#0b0c0e';g.fillRect(0,0,1024,1024);
  const css=c=>`rgb(${c.map(v=>clamp(v*255,0,255)|0)})`,lum=css(I.glow.map(v=>lerp(v,1,.45))),dark=I.face!=='cream';
  const dial=(k,x,y,r,small)=>{const[lo,hi,a0,a1,st]=GAUGE[k],A=v=>lerp(a0,a1,(v-lo)/(hi-lo))-PI/2,bg=g.createRadialGradient(x,y,r*.1,x,y,r);
    const face=I.face==='blue'?['#1d4fb4','#123a8c']:I.face==='cream'?['#f3ead2','#dccfae']:['#1a1c1f','#0c0d0f'];bg.addColorStop(0,face[0]);bg.addColorStop(1,face[1]);g.fillStyle='#000';g.beginPath();g.arc(x,y,r*1.09,0,TAU);g.fill();const ring=g.createLinearGradient(x-r,y-r,x+r,y+r);ring.addColorStop(0,'#e6e9ec');ring.addColorStop(.5,'#5c6064');ring.addColorStop(1,'#c4c8cc');g.strokeStyle=ring;g.lineWidth=r*.05;g.beginPath();g.arc(x,y,r*1.045,0,TAU);g.stroke();g.fillStyle=bg;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
    const ink=dark?'#f4f6f4':'#231a12';g.textAlign='center';g.textBaseline='middle';g.lineCap='butt';
    const n=round((hi-lo)/st),sub=k==='speed'?4:k==='rpm'?5:k==='clock'?5:4;
    if(k==='clock'){for(let i=0;i<60;i++){const a=i/60*TAU;g.strokeStyle=ink;g.lineWidth=r*(i%5?.02:.055);g.beginPath();g.moveTo(x+cos(a)*r*.93,y+sin(a)*r*.93);g.lineTo(x+cos(a)*r*(i%5?.86:.74),y+sin(a)*r*(i%5?.86:.74));g.stroke()}return}
    if(k==='rpm'){g.strokeStyle='#ff3a2a';g.lineWidth=r*.075;g.beginPath();g.arc(x,y,r*.90,A(7.2),A(9));g.stroke()}if(k==='fuel'||k==='temp'){g.strokeStyle='#ff3a2a';g.lineWidth=r*.09;g.beginPath();k==='fuel'?g.arc(x,y,r*.84,A(0),A(.12)):g.arc(x,y,r*.84,A(.88),A(1));g.stroke()}
    for(let i=0;i<=n*sub;i++){const a=A(lo+i*st/sub),M=i%sub===0;g.strokeStyle=ink;g.lineWidth=r*(M?.040:.018);g.beginPath();g.moveTo(x+cos(a)*r*.94,y+sin(a)*r*.94);g.lineTo(x+cos(a)*r*(M?.79:.86),y+sin(a)*r*(M?.79:.86));g.stroke()}
    g.fillStyle=ink;const px=r*(small?.30:k==='speed'?.155:.215);g.font=`700 ${px}px ${LATIN}`;if(k==='speed'||k==='rpm'||k==='boost')for(let i=0;i<=n;i++){const v=lo+i*st;if(k==='speed'&&v%40)continue;const a=A(v);g.fillText(k==='boost'?v.toFixed(1).replace('.0',''):v,x+cos(a)*r*.61,y+sin(a)*r*.61)}
    else{const t={fuel:['E','F'],temp:['C','H'],oil:['0','8']}[k];g.fillText(t[0],x+cos(A(lo))*r*.56,y+sin(A(lo))*r*.56);g.fillText(t[1],x+cos(A(hi))*r*.56,y+sin(A(hi))*r*.56)}
    g.font=`700 ${r*(small?.20:.105)}px ${LATIN}`;g.fillStyle=dark?'rgba(255,255,255,.72)':'rgba(40,26,16,.8)';g.fillText({speed:'km/h',rpm:'x1000 r/min',fuel:'FUEL',temp:'TEMP',oil:'OIL',boost:'BOOST'}[k],x,y+r*(k==='speed'?.40:k==='rpm'?.40:.50));
    if(k==='speed'){g.fillStyle='#050607';g.fillRect(x-r*.27,y+r*.52,r*.54,r*.16);g.fillStyle='#e8ebe8';g.font=`700 ${r*.13}px ${LATIN}`;g.fillText('0 7 8 6 1',x,y+r*.605)}};
  // main cluster
  if(!I.ev){const[x,y,w,h]=CAB.A;const l=g.createLinearGradient(0,y,0,y+h);if(I.trim[0]==='wood'){const c=I.trim[1];l.addColorStop(0,rgb(c,.95));l.addColorStop(1,rgb(c,.55));g.fillStyle=l;g.fillRect(x,y,w,h);for(let i=0;i<170;i++){g.strokeStyle=rgb(c,rr(.35,1.15),.35);g.lineWidth=rr(1,3);const Y=rr(0,h);g.beginPath();g.moveTo(0,Y);g.bezierCurveTo(w*.3,Y+rr(-14,14),w*.7,Y+rr(-14,14),w,Y+rr(-8,8));g.stroke()}}
    else{l.addColorStop(0,'#17181b');l.addColorStop(1,'#0a0b0c');g.fillStyle=l;g.fillRect(x,y,w,h);g.strokeStyle='rgba(255,255,255,.10)';g.lineWidth=5;g.strokeRect(8,8,w-16,h-16)}
    for(const[k,X,Y,r]of I.dials)dial(k,X,Y,r,r<100);
    // warning lamps along the bottom
    const c=['#33e07a','#3a8cff','#ff4a3a','#ffb02a','#ff4a3a'];for(let i=0;i<5;i++){g.fillStyle='#050506';g.fillRect(380+i*54,352,42,24);g.fillStyle=c[i];g.globalAlpha=.55;g.font=`700 19px ${LATIN}`;g.fillText(['◄►','ABS','(!)','OIL','⚡'][i],401+i*54,365);g.globalAlpha=1}}
  // three extra dials
  if(I.pod||I.boost){const[x,y]=CAB.B;g.fillStyle='#101114';g.fillRect(x,y,640,200);dial('oil',108,y+100,84,true);dial('boost',320,y+100,84,true);dial('temp',532,y+100,84,true)}
  // middle of the dash
  const[sx,sy,sw,sh]=CAB.C;g.save();g.beginPath();g.rect(sx,sy,sw,sh);g.clip();g.translate(sx,sy);const P=(c,x,y,w,h,r=8)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
  const knob=(x,y,r,c='#22242a',dot='#fff')=>{const q=g.createRadialGradient(x-r*.3,y-r*.3,r*.1,x,y,r);q.addColorStop(0,'#74787f');q.addColorStop(.5,c);q.addColorStop(1,'#08090a');g.fillStyle='#050506';g.beginPath();g.arc(x,y,r*1.12,0,TAU);g.fill();g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.strokeStyle=dot;g.lineWidth=r*.10;g.beginPath();g.moveTo(x,y-r*.45);g.lineTo(x,y-r*.88);g.stroke()},T=(t,x,y,px,c=lum)=>{g.fillStyle=c;g.font=`700 ${px}px ${LATIN}`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y)};
  if(I.stack==='old'){const c=I.trim[1],l=g.createLinearGradient(0,0,sw,sh);l.addColorStop(0,rgb(c,1));l.addColorStop(1,rgb(c,.6));g.fillStyle=l;g.fillRect(0,0,sw,sh);for(let i=0;i<120;i++){g.strokeStyle=rgb(c,rr(.35,1.2),.35);g.lineWidth=rr(1,3);const y=rr(0,sh);g.beginPath();g.moveTo(0,y);g.bezierCurveTo(sw*.3,y+rr(-12,12),sw*.7,y+rr(-12,12),sw,y);g.stroke()}
    P('#c9ccd0',44,30,424,128,14);P('#17181a',56,42,400,104,10);P('#f3e3b4',130,58,252,48,4);T('55 60 70 80 100 120 160',256,74,18,'#5a2a14');T('AM  ·  88 92 96 100 104 108  ·  FM',256,94,14,'#5a2a14');g.fillStyle='#e02a1a';g.fillRect(300,58,4,48);knob(92,92,27,'#b9bdc2');knob(420,92,27,'#b9bdc2');for(let i=0;i<5;i++)P('#d5d8dc',146+i*46,114,38,22,4);P('#17181a',56,186,400,66,10);for(let i=0;i<3;i++){g.fillStyle='#3a3c40';g.fillRect(80,202+i*17,352,4);P('#e4e6e8',110+i*110,196+i*17,16,16,4)}for(let i=0;i<4;i++)knob(110+i*98,326,27,'#1b1c1f')}
  else if(I.stack==='race'){g.fillStyle='#141518';g.fillRect(0,0,sw,sh);g.fillStyle='rgba(255,255,255,.05)';for(let y=0;y<sh;y+=12)for(let x=(y/12%2)*12;x<sw;x+=24)g.fillRect(x,y,12,12);for(let i=0;i<5;i++){P('#2a2c30',38+i*90,42,72,96,8);P(i===4?'#d8202a':'#d5d8dc',62+i*90,56,24,52,10);T(['IGN','PUMP','FAN','LIGHT','START'][i],74+i*90,122,17,'#f0f0ea')}for(let i=0;i<3;i++)knob(110+i*146,232,46);T('TEMP',110,302,22);T('AIR',256,302,22);T('FAN',402,302,22);P('#0a0b0c',150,336,212,52,8);T('88:88',256,362,38,'#ff5a2a')}
  else if(I.stack==='din'||I.stack==='tape'){g.fillStyle=rgb(I.dash,.62);g.fillRect(0,0,sw,sh);P('#08090a',26,24,460,122,8);P('#15171a',32,30,448,110,6);P('#0a1a14',150,44,220,42,4);T(I.stack==='din'?'FM 98.6   12:47':'TAPE  A  ▶',260,66,28,'#7affc0');P('#050506',122,96,270,32,4);g.fillStyle='#24262a';g.fillRect(132,104,250,6);knob(76,84,30);knob(436,84,30);for(let i=0;i<6;i++)P('#2a2d32',36+i*76,152,66,22,4);
    P('#08090a',26,188,460,196,10);for(let i=0;i<3;i++){knob(104+i*152,282,46);T(['TEMP','FAN','A/C'][i],104+i*152,356,20)}for(let i=0;i<9;i++){const a=PI*(.85+1.3*i/8);for(const x of[104,256,408]){g.strokeStyle=x===104?(i<4?'#4aa0ff':'#ff5a4a'):lum;g.lineWidth=4;g.beginPath();g.moveTo(x+cos(a)*60,282+sin(a)*60);g.lineTo(x+cos(a)*69,282+sin(a)*69);g.stroke()}}}
  else if(I.stack==='screen'){const l=g.createLinearGradient(0,0,sw,0);l.addColorStop(0,'#8c9096');l.addColorStop(.5,'#d4d7db');l.addColorStop(1,'#84888e');g.fillStyle=l;g.fillRect(0,0,sw,sh);P('#0a0b0c',44,18,424,216,10);const m=g.createLinearGradient(0,28,0,222);m.addColorStop(0,'#16324a');m.addColorStop(1,'#0c1c2c');g.fillStyle=m;g.fillRect(56,28,400,170);g.strokeStyle='#ffc93c';g.lineWidth=9;g.beginPath();g.moveTo(90,190);g.bezierCurveTo(180,150,200,90,280,96);g.bezierCurveTo(350,100,360,50,430,44);g.stroke();g.strokeStyle='#5a7a92';g.lineWidth=4;for(let i=0;i<5;i++){g.beginPath();g.moveTo(rr(60,450),30);g.lineTo(rr(60,450),196);g.stroke()}g.fillStyle='#ff4a3a';g.beginPath();g.arc(280,96,10,0,TAU);g.fill();T('HUNZA 42 km',160,52,26,'#fff');for(let i=0;i<6;i++)P('#2a2d32',60+i*66,204,58,22,4);for(let i=0;i<3;i++)knob(110+i*146,312,48,'#2a2d32');T('TEMP',110,384,20,'#1a1c20');T('FAN',256,384,20,'#1a1c20');T('MODE',402,384,20,'#1a1c20')}
  g.restore();
  // badge for the middle of the wheel
  const[bx,by,bw]=CAB.D;g.save();g.translate(bx+bw/2,by+bw/2);const q=g.createRadialGradient(-20,-24,4,0,0,88);q.addColorStop(0,'#fff');q.addColorStop(.5,'#aab0b6');q.addColorStop(1,'#565c62');g.fillStyle=q;g.beginPath();g.arc(0,0,88,0,TAU);g.fill();g.fillStyle=({markhor:'#10131a',shaheen:'#e8b21a',kaze:'#7a1420',hachi:'#1a1c20',toofan:'#c4161c',chiriya:'#1a4a9a',sher:'#14422a',dala:'#6a1a1e',nawab:'#12244a',bijli:'#0c0e12'})[id]||I.badge||'#1a1c20';g.beginPath();g.arc(0,0,74,0,TAU);g.fill();g.textAlign='center';g.textBaseline='middle';g.fillStyle=id==='shaheen'?'#14100a':'#fff';g.font=`92px ${POSTER}`;g.fillText(D[id].name[0],0,9);g.restore();
  if(I.ev)evScreen(g,true);
  const t=W3.cab||gl.createTexture();tex(15,gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,g.canvas);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);aniso(gl.TEXTURE_2D,8);W3.cab=t;tex(15,gl.TEXTURE_2D,null);
}
// the electric car shows everything on one screen, painted again a few times a second
function evScreen(g,all){
  const[x,y,w,h]=CAB.S;g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();g.fillStyle='#0e1116';g.fillRect(0,0,w,h);const l=g.createLinearGradient(0,0,w*.34,0);l.addColorStop(0,'#171b22');l.addColorStop(1,'#1d222b');g.fillStyle=l;g.fillRect(0,0,w*.34,h);
  const T=(t,X,Y,px,c='#fff',al='center')=>{g.fillStyle=c;g.font=`600 ${px}px Barlow,sans-serif`;g.textAlign=al;g.textBaseline='middle';g.fillText(t,X,Y)};
  T(round((me.v||0)*3.6),174,104,128);T('km/h',174,182,26,'#9aa4b2');T(me.rev?'R':'D',42,42,38,'#4fd0ff');T('86%',300,42,28,'#7affa0');
  // the car seen from above on its lane
  g.strokeStyle='#4fa0ff';g.lineWidth=5;for(const k of[-1,1]){g.beginPath();g.moveTo(174+k*78,h-40);g.quadraticCurveTo(174+k*66+(me.st||0)*20,h*.62,174+k*48+(me.st||0)*60,h*.38);g.stroke()}g.fillStyle='#d8dde4';g.beginPath();g.roundRect(138,h*.60,72,140,26);g.fill();g.fillStyle='#20262e';g.beginPath();g.roundRect(148,h*.60+36,52,62,12);g.fill();
  g.save();g.beginPath();g.rect(w*.34,0,w*.66,h);g.clip();g.fillStyle='#1b2a30';g.fillRect(w*.34,0,w,h);if(typeof mapPic!=='undefined'&&mapPic&&me.x!==undefined){g.translate(w*.67,h*.62);const k=1.7/mapK*.34*2;g.rotate(-(me.psi||0));g.scale(k,k);g.drawImage(mapPic,-mapPic.width/2-me.x*mapK,-mapPic.height/2-me.z*mapK);g.setTransform(1,0,0,1,x+w*.67,y+h*.62);g.fillStyle='#4fd0ff';g.beginPath();g.moveTo(0,-24);g.lineTo(16,18);g.lineTo(0,9);g.lineTo(-16,18);g.fill()}g.restore();
  g.fillStyle='rgba(10,12,16,.9)';g.fillRect(0,h-54,w,54);for(let i=0;i<7;i++){g.fillStyle=['#4fd0ff','#ffd23c','#7affa0','#ff7aa8','#fff','#b08aff','#ff9a3c'][i];g.beginPath();g.roundRect(390+i*84,h-44,36,34,9);g.fill()}T('22.5°',96,h-26,30);g.restore();
}
let evT=0;function evTick(dt){if(CABIN.cur?.bike)return bikeTick(dt);if(!CABIN.cur||!INSIDE[CABIN.cur.id].ev||(evT-=dt)>0)return;evT=.22;evScreen(cabG);const[x,y,w,h]=CAB.S;tex(15,gl.TEXTURE_2D,W3.cab);const im=cabG.getImageData(x,y,w,h);gl.texSubImage2D(gl.TEXTURE_2D,0,x,y,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);tex(15,gl.TEXTURE_2D,null)}

// ---------- measuring up a car ----------
function measure(d){
  const b=new Skin(d.body.map(bodyRing)),c=new Skin(d.cab.map(cabRing));c.open=true;c.mid=d.cab[0][2]-.6;b.mid=(d.body[3][1]+d.body[3][2])/2;
  const t=c.p(d.front[0],5),q=c.p(d.front[1],5),belt=z=>{const C=d.cab;let i=0;while(i<C.length-2&&C[i+1][0]<z)i++;const k=clamp((z-C[i][0])/(C[i+1][0]-C[i][0]));return[lerp(C[i][1],C[i+1][1],k),lerp(C[i][2],C[i+1][2],k)]};
  const m={b,c,belt,zt:t[2],yt:t[1],zb:q[2],yb:q[1],wt:c.p(d.front[0],3.05)[0],wb:c.p(d.front[1],3.05)[0]};
  const I=INSIDE[d.id],ex=clamp(belt(m.zt-.3)[0]*.475,.30,.42);m.cx=I.centre?0:ex;m.eye=[ex,m.yb+min(.56*(m.yt-m.yb),.30),m.zt-.42];
  m.lean=I.wheel.lean||.36;m.wh=[ex,m.yb-.135,m.eye[2]+.57];m.zd=min(m.zb-.10,m.wh[2]+.185);m.W=belt(m.zd)[0]-.045;
  // windows that let the sun in: [z from, z to] on the sides
  m.side=d.side.map(w=>[c.p((w[0]+w[2])/2,1)[2],c.p((w[1]+w[3])/2,1)[2]]).slice(-2);while(m.side.length<2)m.side.unshift([9,9]);m.sx=c.p(c.u(m.eye[2]+.2),1)[0];m.sy=[belt(m.eye[2]+.2)[1]+.02,c.p(c.u(m.eye[2]+.1),2.02)[1]];
  m.back=d.back?[c.p(d.back[1],5)[2],c.p(d.back[1],5)[1],c.p(d.back[0],5)[2],c.p(d.back[0],5)[1]]:[9,9,9,9];
  return m;
}
const CO3=o=>({o,r:[1,0,0],u:[0,1,0],f:[0,0,1]});
// the part of the outside you can see from the driver's seat: bonnet, wings, door mirrors, wiper roots
function noseMesh(d,m){
  const G=new Geo(),b=m.b,u0=b.u(d.cab.at(-1)[0]-.10),nu=5,nv=4,U=ceil((b.R-1-u0)*nu),V=(b.C-1)*nv;G.mat(0,[255,255,255],.2,0,CF.paint);
  for(const k of[1,-1]){const id=[];for(let i=0;i<=U;i++)for(let j=0;j<=V;j++){const u=lerp(u0,b.R-1,i/U),v=j/nv,p=b.p(u,v),n=b.n(u,v);id.push(G.v(k*p[0],p[1],p[2],k*n[0],n[1],n[2],u,v))}for(let i=0;i<U;i++)for(let j=0;j<V;j++){const a=i*(V+1)+j;G.quad(id[a],id[a+V+1],id[a+V+2],id[a+1])}}
  G.mat(0,[10,10,11],.9);const f=b.u(d.cab.at(-1)[0]+.02),n=b.R-1.25;if(n>f)b.seam(G,[[f,5.35],[n,5.35],[n,7]]);
  // dark tray under the glass where the wipers sit
  if(d.id==='sher')G.mat(0,[255,255,255],.2,0,CF.skin);else G.mat(0,INK,.6);sheet(G,(u,v)=>{const x=lerp(-m.wb*.98,m.wb*.98,u),z=lerp(m.zb-.02,d.cab.at(-1)[0]+.012,v);return[x,m.yb-.012-.10*pow(abs(x)/m.wb,2.2)*.4-.02*v,z]},14,2);
  for(const k of[-1,1]){const H=sideF(m,k),b=d.r[0]>.38,w=.086*(b?1.15:1),h=.057*(b?1.35:1);G.mat(0,INSIDE[d.id].crank?[34,34,36]:[255,255,255],INSIDE[d.id].crank?.6:.2,0,INSIDE[d.id].crank?0:CF.skin);puff(G,H,-w,w,-h,h,-.002,.085,.42,12);G.mat(0,INK,.5);pipe(G,[loc(H,-k*.04,-h*.6,.04),loc(H,-k*.15,-h*1.1,.05)],.016,8)}
  if(d.id==='toofan')part.mid(G,.30,.925,.955,1.45,1.85,INK,.6);if(d.id==='kaze')part.mid(G,.26,.90,.93,1.5,1.8,INK,.6);if(d.id==='nawab'){G.mat(0,STEEL,.1,1,CF.chrome);G.lathe({o:[0,.875,1.96],r:[1,0,0],u:[0,1,0],f:[0,0,1]},0,0,[[.02,-.06],[.03,.0],[.045,.05],[0,.09]],8)}
  return G.build();
}

// ---------- the room itself ----------
function roomMesh(d,m){
  const G=new Geo(),I=INSIDE[d.id],{belt,zd,W,yb,zb,wh,eye}=m,C1=I.dash,F0=CO3([0,0,0]);
  const M=(k,c,ro,me=0)=>G.mat(0,c,ro??{metal2:.24,leather:.52,cloth:.95,carbon:.22,wood:.20,metal:.32,plastic:.66,rubber:.9}[k],k==='metal'?1:me,CI[k]),trim=()=>M(I.trim[0],I.trim[1]);
  // roof, pillars and window frames: the inner face of the outside shell, windows cut out while drawing
  G.mat(0,I.head,.95,0,CI.shell);{const c=m.c,nu=6,nv=5,U=(c.R-1)*nu,V=(c.C-1)*nv;for(const k of[1,-1]){const id=[];for(let i=0;i<=U;i++)for(let j=0;j<=V;j++){const u=i/nu,v=j/nv,p=c.p(u,v),n=c.n(u,v),q=.012;G.A=clamp(.55+.35*v/5,0,1);id.push(G.v(k*(p[0]-n[0]*q),p[1]-n[1]*q,p[2]-n[2]*q,-k*n[0],-n[1],-n[2],u,v))}for(let i=0;i<U;i++)for(let j=0;j<V;j++){const a=i*(V+1)+j;G.quad(id[a],id[a+V+1],id[a+V+2],id[a+1])}}G.A=1}
  // thick front pillars and the strip above the glass
  for(const k of[-1,1]){M('plastic',I.head.map(v=>v*.82));const pts=[];for(let i=0;i<=8;i++){const u=lerp(d.front[1]+.10,d.front[0]-.45,i/8),p=m.c.p(u,2.55);pts.push([k*(p[0]-.016),p[1]-.004,p[2]-.004])}pipe(G,pts,pts.map((_,i)=>lerp(.027,.021,i/8)),10)}
  M('cloth',I.head);{const y=m.yt-.012,z=m.zt-.05;puff(G,F0,-m.wt*.96,m.wt*.96,y-.022,y+.03,z-.045,z+.035,.5,8)}
  // sun visors folded up, and the mirror on its stalk
  if(!I.ev)for(const k of[-1,1]){M('cloth',I.head.map(v=>min(255,v*1.06)));const F=tilt([k*m.wt*.50,m.yt+.006,m.zt-.085],-1.22);puff(G,F,-.17,.17,-.075,.075,-.010,.010,.28,8)}
  M('plastic',BLK);{const F=mirF(m),o=loc(F,0,0,.02);pipe(G,[[0,m.yt-.030,m.zt+.13],[0,m.yt-.050,m.zt+.12],o],.007,8);puff(G,F,-.116,.116,-.034,.034,-.002,.024,.28,10);G.mat(0,[255,255,255],.1,0,CI.mirror);G.face(loc(F,-.107,-.027,-.0034),loc(F,.107,-.027,-.0034),loc(F,.107,.027,-.0034),loc(F,-.107,.027,-.0034),[0,0,1,1]);
    for(const k of[-1,1]){const H=sideF(m,k),w=.076*(d.r[0]>.38?1.15:1),h=.048*(d.r[0]>.38?1.35:1),n=20,U=k>0?[.52,.98]:[.02,.48],c0=G.v(...loc(H,0,0,-.003),...H.f.map(v=>-v),(U[0]+U[1])/2,.5);let pr=null;for(let i=0;i<=n;i++){const a=i/n*TAU,x=sign(cos(a))*pow(abs(cos(a)),.45),y=sign(sin(a))*pow(abs(sin(a)),.45),q=G.v(...loc(H,x*w,y*h,-.003),...H.f.map(v=>-v),lerp(U[0],U[1],x*.5+.5),y*.45+.5);if(pr!==null)G.tri(c0,pr,q);pr=q}}}
  // doors: padded top, cloth panel, armrest, pocket
  for(const k of[-1,1]){const zs=[-1.25,zd+.06];const P=[[.000,.012],[-.030,.018],[-.062,.010],[-.078,-.018],[-.086,-.07],[-.088,-.175],[-.100,-.190],[-.150,-.196],[-.158,-.212],[-.150,-.232],[-.098,-.246],[-.092,-.33],[-.112,-.36],[-.112,-.80]],seg=[[0,3,'top'],[3,5,'panel'],[5,10,'arm'],[10,13,'low']];
    for(const[a,b,n]of seg){if(n==='top')M(I.trim[0]==='wood'&&I.dashMat==='wood'?'wood':'plastic',I.dashMat==='wood'?I.trim[1]:C1);else if(n==='panel')M(I.seatKind==='bucket'?'cloth':I.seatKind==='vinyl'||I.seatKind==='pleat'?'leather':'cloth',I.seat[1]);else if(n==='arm')M('leather',I.low);else M('plastic',I.low);
      sheet(G,(u,v)=>{const i=v*(b-a)+a,j=min(P.length-2,floor(i)),f=i-j,z=lerp(zs[0],zs.at(-1),u),[w,y]=belt(z),q=[lerp(P[j][0],P[j+1][0],f),lerp(P[j][1],P[j+1][1],f)],arm=n==='arm'?smooth(-.7,-.45,z)*(1-smooth(zd-.30,zd-.14,z)):1;const x=n==='arm'?lerp(-.090,q[0],arm):q[0];return[k*(w-.012+x),y+q[1],z]},16,(b-a)*3,(u,v,p)=>[p[2],p[1]])}
    const zc=wh[2]-.10,[w,y]=belt(zc),X=k*(w-.105);M('metal',[200,204,208]);if(I.cord){G.mat(0,[190,28,30],.8,0,CI.cloth);pipe(G,[[X,y-.10,zc-.18],[X-k*.028,y-.14,zc-.08],[X,y-.10,zc+.02]],.006,6)}else puff(G,CO3([X,y-.075,zc+.02]),-.010,.008,-.009,.009,-.042,.042,.5,6);
    if(I.crank){M('metal',[190,194,198]);G.lathe({o:[X,y-.27,zc-.02],r:[0,0,1],u:[-k,0,0],f:[0,1,0]},0,0,[[.024,0],[.022,.018],[0,.02]],12);const e=[X-k*.02,y-.33,zc+.05];pipe(G,[[X-k*.016,y-.27,zc-.02],e],.006,6);M('plastic',BLK);G.lathe({o:e,r:[0,0,1],u:[-k,0,0],f:[0,1,0]},0,0,[[.010,0],[.012,.03],[0,.034]],10)}
    else if(!I.cord){M('plastic',BLK);for(let i=0;i<3;i++)puff(G,CO3([k*(w-.142),y-.196,zc-.22+i*.045]),-.012,.012,-.004,.008,-.016,.016,.5,5)}
    M('plastic',BLK);for(let r=0;r<4;r++)G.lathe({o:[k*(w-.118),y-.42,zc+.10],r:[0,0,1],u:[-k,0,0],f:[0,1,0]},0,0,[[.018+r*.018,0],[.022+r*.018,.006],[.026+r*.018,0]],16);
    // speaker / vent corner by the mirror
    M('plastic',I.dash);const s=m.c.p(m.c.R-2.0,.3);G.mat(0,I.dash,.7,0,CI.plastic)}
  // floor and the wall under the dash
  M('cloth',[34,33,34]);G.box(F0,-W-.2,W+.2,.20,.24,-1.5,zd+.62,1);G.box(F0,-W-.2,W+.2,.20,yb-.03,zd+.46,zd+.50,1);for(const k of[-1,1])G.box(F0,min(k*(W-.06),k*(W+.05)),max(k*(W-.06),k*(W+.05)),.20,yb-.10,zd-.02,zd+.50,1);
  // dash: one long curved piece, with a raised hood over the dials
  const sq=I.square?1:0,top=yb-.020;
  const prof=[[zb-.005,top+.004],[lerp(zb,zd,.55),top+.012],[zd+.045,top+.010],[zd+.012,top+.002],[zd,top-.022],[zd+.004,top-.075],[zd+.018,top-(sq?.150:.140)],[zd+.050,top-.200],[zd+.10,top-.255],[zd+.20,top-.33]];
  const dashP=(x,v)=>{const n=prof.length-1,i=clamp(floor(v*n),0,n-1),f=v*n-i,g=k=>prof[clamp(k,0,n)],q=[0,1].map(a=>crom(g(i-1)[a],g(i)[a],g(i+1)[a],g(i+2)[a],f)),t=abs(x)/W,bow=.055*pow(t,3);return[x*(1-.02*v),q[1]-(1-smooth(0,.3,v))*.03*t*t,q[0]-bow*smooth(.1,.4,v)]};
  const dm=I.dashMat||'plastic';M(dm,C1);sheet(G,(u,v)=>dashP(lerp(-W,W,u),v*.56),44,18,(u,v,p)=>[p[0],p[2]]);
  M(dm==='wood'?'leather':'plastic',I.low);sheet(G,(u,v)=>dashP(lerp(-W,W,u),.56+.44*v),30,10,(u,v,p)=>[p[0],p[1]]);
  if(dm!=='wood'&&!I.shelf){G.mat(0,C1,.6,0,CI.stitch);G.C=I.wheel.stitch||C1.map(v=>v+70);} // seam along the edge
  // a frame that lies on the face of the dash: x right, y up, z into the dash
  const FD=(x,y)=>({o:[x,top+y,zd+.004+max(0,-y-.075)*.28-.0+(-.055*pow(abs(x)/W,3))],r:[1,0,0],u:V3.norm([0,1,-.16]),f:V3.norm([0,.16,1])});
  // strip of wood, carbon or metal across the passenger side
  if(!I.shelf){trim();const y0=-.118,y1=-.060;if(I.ev)sheet(G,(u,v)=>{const x=lerp(-W*.985,W*.985,u),p=dashP(x,.42);return[x,top-.052-.040*v,p[2]-.010]},40,2,(u,v,p)=>[p[0],p[1]]);
    else sheet(G,(u,v)=>{const x=lerp(-W*.97,-.135,u),F=FD(x,lerp(y1,y0,v));return loc(F,0,0,-.010)},16,2,(u,v,p)=>[p[0],p[1]])}
  // glove box: thin gap and a latch
  if(!I.ev){M('plastic',[12,12,13]);const x0=-W*.93,x1=-.17,y0=I.shelf?-.17:-.225,y1=I.shelf?-.11:-.135;for(const[a,b,c,e]of[[x0,x1,y1,y1+.003],[x0,x1,y0,y0+.003],[x0,x0+.003,y0,y1],[x1,x1+.003,y0,y1]])for(let i=0;i<6;i++){const p=lerp(a,b,i/6),q=lerp(a,b,(i+1)/6);if(b-a<.01){if(!i)G.box(FD((a+b)/2,0),-.0015,.0015,c,e,-.006,.01)}else G.box(FD((p+q)/2,0),-(q-p)/2,(q-p)/2,c,e,-.006,.01)}M('metal',[180,184,190]);puff(G,FD((x0+x1)/2,y1-.018),-.030,.030,-.007,.007,-.014,.002,.5,6)}
  if(I.shelf){M('plastic',[24,24,26]);G.box(FD(-.40,-.075),-.26,.24,-.040,.028,-.004,.10);M('plastic',C1);G.box(FD(-.40,-.12),-.27,.25,-.008,.006,-.030,.10)} // open tray
  if(I.grab){M('rubber',[30,30,31]);const a=loc(FD(-W*.88,-.03),0,0,-.004),b=loc(FD(-W*.42,-.03),0,0,-.004);pipe(G,[a,[a[0]+.02,a[1],a[2]-.045],[b[0]-.02,b[1],b[2]-.045],b],.013,10)}
  // vents
  const vent=(x,y,w,h)=>{const F=FD(x,y);if(I.vents==='round'){M('metal',I.dashMat==='wood'?[220,224,228]:[150,154,160]);G.lathe({o:loc(F,0,0,-.006),r:F.r,u:F.f.map(v=>-v),f:F.u},0,0,[[.034,0],[.037,.010],[.031,.013],[.029,.002]],20);M('plastic',[10,10,11]);G.lathe({o:loc(F,0,0,-.006),r:F.r,u:F.f.map(v=>-v),f:F.u},0,0,[[.029,.002],[0,.002]],16);M('plastic',[46,47,50]);for(let i=-2;i<3;i++)G.box(F,-sqrt(.00084-i*i*.0001),sqrt(.00084-i*i*.0001),i*.010-.0018,i*.010+.0018,-.016,-.006)}
    else{M('plastic',[12,12,13]);G.box(F,-w,w,-h,h,-.006,.03);M('plastic',C1.map(v=>v*1.25));for(const s of[-1,1]){G.box(F,s*w-.004,s*w+.004,-h-.004,h+.004,-.013,.0);G.box(F,-w,w,s*h-.004,s*h+.004,-.013,.0)}M('plastic',[52,53,57]);const n=max(2,round(h/.007));for(let i=1;i<n;i++)G.box(F,-w,w,-h+i*2*h/n-.0016,-h+i*2*h/n+.0016,-.011,.0);for(const s of[-.33,.33])G.box(F,s*w*1.0-.002,s*w+.002,-h,h,-.008,.0)}};
  if(I.vents!=='none'){const hh=I.vents==='slim'?.012:.020,ww=I.vents==='slim'?.075:.050;vent(-W*.90+.02,-.040,ww,hh);vent(W*.90-.02,-.040,ww,hh);vent(-.052,-.036,ww*.95,hh);vent(.056,-.036,ww*.95,hh)}
  // the dials behind the wheel
  const cl=clF(m);if(!I.ev){const w=.172,h=.0658;M('plastic',[14,14,15]);puff(G,cl,-w-.016,w+.016,-h-.012,h+.014,.004,.10,.22,10);G.mat(0,[255,255,255],.5,0,CI.tex);const u=cuv(CAB.A);G.face(loc(cl,-w,-h,0),loc(cl,w,-h,0),loc(cl,w,h,0),loc(cl,-w,h,0),u);
    M(dm==='wood'?'leather':dm,dm==='wood'?[60,36,24]:C1);sheet(G,(a,b)=>{const x=lerp(-1,1,a),e=1-pow(abs(x),sq?12:6)*(sq?.12:.36);return loc(cl,x*(w+.024),h*e+.016+.004*b,lerp(.05,-.052,b))},22,4,(u,v,p)=>[p[0],p[2]]);sheet(G,(a,b)=>{const x=lerp(-1,1,a),e=1-pow(abs(x),sq?12:6)*(sq?.12:.36);return loc(cl,x*(w+.024),h*e+.016-.010*b,-.052+.004*b)},22,2,(u,v,p)=>[p[0],p[2]]);
    for(const s of[-1,1])sheet(G,(a,b)=>loc(cl,s*(w+.024-.01*a),lerp(h*(sq?.88:.64)+.018,-h-.02,a),lerp(.05,-.052+.03*a,b)),4,3,(u,v,p)=>[p[1],p[2]])}
  // three dials on top in the middle, turned to the driver
  if(I.pod||I.boost){const F=podF(m);M('plastic',C1);if(I.pod)puff(G,F,-.132,.132,-.040,.046,.004,.12,.3,10);const u=cuv(CAB.B);for(const i of I.pod?[0,1,2]:[1]){const x=I.pod?-.084+i*.084:0,r=.035;M('plastic',[18,18,20]);G.lathe({o:loc(F,x,0,0),r:F.r,u:F.f.map(v=>-v),f:F.u},0,0,[[r+.006,-.06],[r+.007,.012],[r+.001,.014],[r,-.001]],22);G.mat(0,[255,255,255],.5,0,CI.tex);const cx=(108+212*i)/640,du=.137,U=t=>lerp(u[0],u[2],t),n=22,o=G.v(...loc(F,x,0,.0),...F.f.map(v=>-v),U(cx),(u[1]+u[3])/2);let pr=null;for(let k=0;k<=n;k++){const a=k/n*TAU,q=G.v(...loc(F,x+cos(a)*r,sin(a)*r,0),...F.f.map(v=>-v),U(cx+cos(a)*du),lerp((u[1]+u[3])/2,sin(a)>0?u[3]:u[1],abs(sin(a))*.88));if(pr!==null)G.tri(o,pr,q);pr=q}}}
  // middle stack, switches, column
  if(I.stack!=='none'){const F=FD(0,-.155),u=cuv(CAB.C);if(I.trim[0]==='metal')trim();else M('plastic',C1.map(v=>v*.9));puff(G,F,-.118,.118,-.092,.092,-.012,.05,.16,8);G.mat(0,[255,255,255],.45,0,CI.tex);G.face(loc(F,-.103,-.080,-.0135),loc(F,.103,-.080,-.0135),loc(F,.103,.080,-.0135),loc(F,-.103,.080,-.0135),u)}
  if(I.ev){const F=evF(m);M('plastic',[16,17,19]);puff(G,F,-.186,.186,-.117,.117,.0,.014,.12,8);pipe(G,[loc(F,0,-.02,.012),[0,top-.03,zd+.06]],.022,10);G.mat(0,[255,255,255],.2,0,CI.screen);G.face(loc(F,-.178,-.109,-.0015),loc(F,.178,-.109,-.0015),loc(F,.178,.109,-.0015),loc(F,-.178,.109,-.0015),cuv(CAB.S))}
  M('plastic',BLK);{const a=whF(m,0),c0=loc(a,0,0,.03),c1=loc(a,0,-.01,.21);pipe(G,[c0,c1],[.034,.042],12);for(const k of[-1,1]){pipe(G,[loc(a,k*.03,.01,.045),loc(a,k*.10,.030,.040),loc(a,k*.155,.036,.036)],[.006,.0065,.009],8)}if(I.shift==='column'){M('metal',[210,214,218]);pipe(G,[loc(a,-.02,.02,.07),loc(a,-.17,.05,.03)],.005,8);M('plastic',[238,228,200]);G.lathe({o:loc(a,-.17,.05,.03),r:a.r,u:a.u,f:a.f},0,0,[[0,-.018],[.014,-.008],[.015,.006],[0,.018]],12)}}
  // tunnel between the seats, gear lever boot, handbrake
  const kz=m.kn=[-.005,yb-.235,wh[2]-.075];if(!I.ev){const lo=I.shift==='stick';M('plastic',I.low.map(v=>v*.8));puff(G,F0,-.105,.105,.20,lo?yb-.42:yb-.335,-.70,zd+.12,.25,8);if(!lo){trim();G.box(F0,-.070,.070,yb-.336,yb-.331,kz[2]-.10,kz[2]+.12,1)}
    if(I.shift==='gate'){M('metal',[206,210,214]);const y=yb-.330;G.box(F0,-.060,.060,y,y+.004,kz[2]-.060,kz[2]+.060);M('plastic',[8,8,9]);for(const x of[-.036,0,.036])G.box(F0,x-.0055,x+.0055,y+.0035,y+.0045,kz[2]-.045,kz[2]+.045);G.box(F0,-.036,.036,y+.0035,y+.0045,kz[2]-.0055,kz[2]+.0055)}
    else if(I.shift!=='column'&&I.shift!=='none'){const y=lo?yb-.42:yb-.332;M('leather',[24,24,26]);G.lathe(CO3([kz[0],y,kz[2]]),0,0,[[.055,0],[.050,.012],[.030,.030],[.034,.040],[.016,.062],[.012,.075]],14)}
    if(I.shift==='column'){M('leather',I.low);puff(G,F0,-.17,.17,yb-.40,yb-.30,-.42,.02,.4,8)}
    if(I.transfer){const x=.055,z=kz[2]-.12,y=lo?yb-.42:yb-.332;M('metal',[150,154,160]);pipe(G,[[x,y,z],[x+.004,y+.10,z-.012]],.006,8);M('plastic',[20,20,22]);G.lathe(CO3([x+.004,y+.10,z-.012]),0,0,[[.010,-.01],[.017,.008],[.016,.024],[0,.032]],12);M('rubber',[24,24,25]);G.lathe(CO3([x,y,z]),0,0,[[.036,0],[.026,.012],[.010,.034]],12)}
    M('leather',[30,30,32]);const hy=lo?yb-.40:yb-.30;pipe(G,[[.052,hy-.03,wh[2]-.40],[.052,hy+.015,wh[2]-.28],[.052,hy+.035,wh[2]-.17]],[.013,.015,.013],10);M('metal',[200,204,208]);G.lathe({o:[.052,hy+.037,wh[2]-.158],r:[1,0,0],u:[0,.2,.98],f:[0,.98,-.2]},0,0,[[.006,0],[.007,.012],[0,.014]],8)}
  else{M('plastic',[30,31,34]);puff(G,F0,-.11,.11,.20,yb-.30,-.62,zd-.10,.2,8);M('leather',I.seat[0]);puff(G,F0,-.10,.10,yb-.315,yb-.265,-.60,-.18,.35,8);M('plastic',[14,14,15]);for(const z of[-.02,.08])G.lathe(CO3([0,yb-.302,z]),0,0,[[.040,0],[.042,.006],[.036,.007],[.034,-.03],[0,-.03]],18)}
  // a bare metal spine from the dash to the seats, with four turned knobs on it
  if(I.spine){M('metal',[222,226,232],.16);const pts=[[0,top-.02,zd+.02],[0,top-.10,zd-.045],[0,top-.20,zd-.075],[0,yb-.29,zd-.13],[0,yb-.325,zd-.30],[0,yb-.33,wh[2]-.36]];pipe(G,pts,[.020,.030,.034,.034,.040,.046],14);for(let i=0;i<4;i++){const y=top-.075-i*.052,z=zd-.066-i*.010;M('metal',[236,238,242],.10);G.lathe({o:[0,y,z],r:[1,0,0],u:[0,.1,-1],f:[0,1,.1]},0,0,[[.024,0],[.025,.020],[.021,.024],[.018,.022]],22);M('plastic',[8,9,11]);G.lathe({o:[0,y,z],r:[1,0,0],u:[0,.1,-1],f:[0,1,.1]},0,0,[[.018,.022],[0,.023]],18)}M('leather',I.low);puff(G,F0,-.075,.075,yb-.40,yb-.335,-.62,wh[2]-.34,.35,8)}
  // tiny lights sewn into the roof
  if(I.stars){const c=m.c;for(let i=0;i<190;i++){const u=rr(1.2,d.front[0]-.35),v=rr(3.15,5),k=rnd()<.5?-1:1,p=c.p(u,v),n=c.n(u,v),r=rr(.0016,.0036);G.mat(0,rnd()<.15?[190,214,255]:[255,248,226],.5,0,CI.glow);const o=[k*(p[0]-n[0]*.0135),p[1]-n[1]*.0135,p[2]-n[2]*.0135];G.box({o,r:[1,0,0],u:[0,1,0],f:[0,0,1]},-r,r,-r*.4,r*.4,-r,r,1)}}
  // pedals
  for(const[x,w,h]of[[eye[0]+.10,.024,.055],[eye[0]+.005,.030,.026],[eye[0]-.09,.030,.026]]){M('metal',[186,190,196]);const F=tilt([x,.36,zd+.30],-.55);puff(G,F,-w,w,-h,h,-.006,.006,.25,6);M('rubber',[16,16,17]);for(let i=-1;i<2;i++)G.box(F,-w*.75,w*.75,i*h*.5-.004,i*h*.5+.004,-.0085,-.005)}
  cabSeats(G,d,m,I,M);
  // cloth with a mirror-work border on the dash of the little car
  if(I.mat){for(const[c,k,u0,u1,v0,v1]of[[[206,150,40],.0045,-W*.93,-.01,.012,.318],[[150,24,34],.0060,-W*.90,-.03,.026,.302]]){M('cloth',c);sheet(G,(u,v)=>{const p=dashP(lerp(u0,u1,u),lerp(v0,v1,v));return[p[0],p[1]+k,p[2]]},24,6,(u,v)=>[u,v])}M('metal',[220,226,232],.12);for(let i=0;i<13;i++)for(const v of[.05,.275]){const p=dashP(lerp(-W*.87,-.06,i/12),v);G.lathe(CO3([p[0],p[1]+.0065,p[2]]),0,0,[[.0075,0],[.006,.0015],[0,.0016]],8)}}
  return G.build();
}
// seats: base, back, side bolsters, head rest
function cabSeats(G,d,m,I,M){
  const[a,b]=I.seat,{eye,yb}=m,hip=eye[1]-.62,z0=eye[2]-.10,mat=I.seatKind==='vinyl'||I.seatKind==='pleat'||I.ev?'leather':'cloth';
  for(const k of[-1,1]){const x=k*eye[0],bk=tilt([x,hip+.05,z0-.12],-.30),bs=tilt([x,hip,z0],.10),bu=I.seatKind==='bucket',sp=bu||I.seatKind==='sport',w=.235;
    M(mat,a);puff(G,bs,-w,w,-.09,.075,-.16,.36,.35,10);M(mat,b);puff(G,bs,-w*.66,w*.66,-.05,.092,-.10,.33,.35,10);if(sp)for(const s of[-1,1]){M(mat,a);puff(G,bs,s*w-.050,s*w+.040,-.06,.135,-.12,.33,.5,8)}
    M(mat,a);puff(G,bk,-w,w,.0,bu?.80:.60,-.13,.0,.32,12);M(mat,b);puff(G,bk,-w*.62,w*.62,.06,bu?.56:.55,-.10,.018,.35,10);if(I.seatKind==='pleat'||I.seatKind==='vinyl')for(let i=-3;i<=3;i++)puff(G,bk,i*.040-.018,i*.040+.018,.08,.52,-.04,.028,.4,6);
    if(sp)for(const s of[-1,1]){M(mat,a);puff(G,bk,s*w-.055,s*w+.045,.06,.50,-.12,.085,.5,8);if(bu)puff(G,bk,s*w-.075,s*w+.015,.50,.68,-.12,.055,.5,8)}
    if(bu){M('plastic',[10,10,11]);for(const s of[-1,1])puff(G,bk,s*.085-.038,s*.085+.038,.60,.635,-.02,.008,.4,6);M('cloth',I.id==='x'?a:[190,26,30]);for(const s of[-1,1])pipe(G,[loc(bk,s*.085,.62,.0),loc(bk,s*.085,.40,.035),loc(bk,s*.06,.10,.045)],.004,4)}
    else if(I.seatKind!=='pleat'){M('metal',[150,154,158]);for(const s of[-1,1])pipe(G,[loc(bk,s*.06,.57,-.06),loc(bk,s*.06,.68,-.055)],.006,6);M(mat,a);puff(G,bk,-.125,.125,.655,.835,-.11,.0,.42,10)}}
  // back seat
  if(!['shaheen','dala'].includes(d.id)&&!d.two){const z=max(-1.15,z0-1.02),w=m.belt(z+.3)[0]-.12;M(mat,a);puff(G,CO3([0,hip,z+.38]),-w,w,-.08,.08,-.22,.26,.3,8);puff(G,tilt([0,hip+.05,z+.18],-.34),-w,w,0,.52,-.12,.02,.3,8)}else{M('cloth',[34,33,34]);G.box(CO3([0,0,0]),-m.W,m.W,.2,yb,z0-.62,z0-.58,1)}
}
// ---------- frames that both the builder and the moving parts use ----------
const mirF=m=>{const o=[0,min(m.yt-.078,m.eye[1]+.215),m.zt+.075],v=V3.norm(V3.sub(m.eye,o)),n=V3.norm([v[0]*.52,v[1]*.55,-1]),r=V3.norm(V3.cross([0,1,0],n));return{o,r:r[0]<0?r.map(v=>-v):r,u:V3.norm([0,1,-n[1]/n[2]*0]),f:n.map(v=>-v)}};
const sideF=(m,k)=>{const w=m.c.p(m.c.R-2.0,.2),o=[k*(w[0]+.135),w[1]+.075,w[2]-.03],v=V3.norm(V3.sub(m.eye,o)),n=V3.norm([v[0]*.5,v[1]*.5,-1]),r=V3.norm(V3.cross([0,1,0],n));return{o,r:r[0]<0?r.map(v=>-v):r,u:[0,1,0],f:n.map(v=>-v)}};
const whF=(m,a)=>{const l=m.lean,f=[0,-sin(l),cos(l)],u=[0,cos(l),sin(l)],r=[1,0,0],c=cos(a),s=sin(a);return{o:m.wh,r:r.map((v,i)=>v*c-u[i]*s),u:u.map((v,i)=>v*c+r[i]*s),f}}; // turned by a, clockwise for the driver
const clF=m=>{const o=[m.cx,m.yb-.066,min(m.zd-.012,m.wh[2]+.165)],v=V3.norm(V3.sub(o,m.eye)),u=V3.norm([0,1,-v[1]/v[2]]);return{o,r:[1,0,0],u,f:[0,v[1]/hypot(v[1],v[2]),v[2]/hypot(v[1],v[2])]}};
const podF=m=>{const I=INSIDE[CABIN.id],o=I.pod?[-.0,m.yb+.030,m.zd+.10]:[m.eye[0]-.30,m.yb+.030,m.zd+.10],v=V3.norm(V3.sub(o,m.eye)),r=V3.norm(V3.cross([0,1,0],v)),u=V3.cross(v,r);return{o,r,u,f:v}};
const evF=m=>{const o=[.0,m.yb+.012,m.wh[2]+.13],v=V3.norm([-.16,-.10,1]),r=V3.norm(V3.cross([0,1,0],v)),u=V3.cross(v,r);return{o,r,u,f:v}};

// ---------- steering wheels ----------
function wheelIn(I){
  const G=new Geo(),w=I.wheel,F=CO3([0,0,0]),R=w.R,M=(k,c,ro)=>G.mat(0,c,ro??{leather:.50,wood:.18,plastic:.42,metal:.28,carbon:.2}[k],k==='metal'?1:0,CI[k]),n=64,flat=a=>w.type==='ev'&&sin(a)<-.86?.86/-sin(a):1;
  // rim, a touch thicker where the thumbs sit; wood rims get a finger-notched back
  const[mk,mc]=w.rim;M(mk,mc);{const id=[],V=14;for(let i=0;i<=n;i++){const a=i/n*TAU,bump=(w.type==='three'||w.type==='bag'||w.type==='ev')?1+.16*(exp(-pow((a-.38)/.16,2))+exp(-pow((a-PI+.38)/.16,2))):1,q=R*flat(a);for(let j=0;j<=V;j++){const b=j/V*TAU,no=mk==='wood'?1-.10*max(0,sin(b))*(.5+.5*cos(a*30)):1,r=w.r*bump*no,c=cos(a),s=sin(a);id.push(G.v((q+r*cos(b))*c,(q+r*cos(b))*s,r*1.08*sin(b),cos(b)*c,cos(b)*s,sin(b),a*R,(b>PI?b-TAU:b)/TAU*.1))}}for(let i=0;i<n;i++)for(let j=0;j<V;j++){const a=i*(V+1)+j;G.quad(id[a],id[a+V+1],id[a+V+2],id[a+1])}}
  if(mk==='leather'){const c=w.stitch||mc.map(v=>min(255,v+64));G.mat(0,c,.8,0,CI.cloth);for(let i=0;i<150;i++){const a=i/150*TAU,q=(R*flat(a)-w.r*.99),p=[cos(a)*q,sin(a)*q,-.0045];G.box({o:p,r:[-sin(a),cos(a),0],u:[cos(a),sin(a),0],f:[0,0,1]},-.0026,.0026,-.0007,.0009,-.0009,.0009,1,false)}}
  if(w.type==='three'&&I.seatKind==='bucket'){G.mat(0,I.id==='shaheen'?[240,190,30]:[214,30,34],.6,0,CI.leather);for(let i=0;i<4;i++){const a=PI/2+(i-1.5)*.03;G.lathe({o:[cos(a)*R,sin(a)*R,0],r:[cos(a),sin(a),0],u:[-sin(a),cos(a),0],f:[0,0,1]},0,0,[[w.r*1.03,-.003],[w.r*1.03,.003]],12)}}
  // spokes: flat arms from the hub to the rim; the hub sits a little deeper than the rim
  const dz=w.type==='deep'?.055:w.type==='two'||w.type==='four'?.030:.022,arm=(a,w0,w1,t=.004,holes=0)=>{const c=cos(a),s=sin(a),P=(r,x,z)=>[c*r-s*x,s*r+c*x,z],r0=.030,r1=R-w.r*.6;sheet(G,(u,v)=>{const x=lerp(-1,1,v)*lerp(w0,w1,u),r=lerp(r0,r1,u);return P(r,x,lerp(dz,.002,pow(u,1.4))-t*(1-v*(1-v)*0))},8,4,(u,v,p)=>[p[0],p[1]]);sheet(G,(u,v)=>{const x=lerp(1,-1,v)*lerp(w0,w1,u),r=lerp(r0,r1,u);return P(r,x,lerp(dz,.002,pow(u,1.4))+t)},8,1,(u,v,p)=>[p[0],p[1]]);
    if(holes){G.mat(0,[8,8,9],.9,0,CI.plastic);for(let i=0;i<holes;i++){const u=.26+.60*i/(holes-1),r=lerp(r0,r1,u);G.lathe({o:P(r,0,lerp(dz,.002,pow(u,1.4))-t-.0006),r:[c,s,0],u:[0,0,-1],f:[-s,c,0]},0,0,[[.0085-.0012*i,0],[0,0]],12)}}};
  const met=()=>M('metal',w.spoke||[196,200,206],.24);
  if(w.type==='holes')for(const a of[.0,PI,-PI/2]){met();G.C=[206,210,214];arm(a+(a===-PI/2?0:a?-.10:.10),.021,.016,.0025,3)}
  if(w.type==='deep')for(const a of[.12,PI-.12,-PI/2]){M('metal',[34,35,38],.35);arm(a,.020,.015,.0025,3)}
  if(w.type==='three')for(const a of[.10,PI-.10,-PI/2]){M(w.spoke[0]>100?'metal':'plastic',w.spoke,.35);arm(a,.030,.020,.005)}
  if(w.type==='two'){for(const a of[-.10,PI+.10]){M('plastic',w.spoke);arm(a,.030,.020,.006)}}
  if(w.type==='four'||w.type==='bag'){for(const a of[.20,PI-.20,-.98,-PI+.98]){M('plastic',w.spoke);arm(a,.024,.017,.006)}}
  if(w.type==='ring')for(const a of[-.06,PI+.06]){M('plastic',w.spoke);arm(a,.017,.011,.005)}
  if(w.type==='ev'){for(const a of[.02,PI-.02]){M('plastic',[30,31,34]);arm(a,.030,.024,.006)}M('metal',w.spoke);arm(-PI/2,.026,.030,.003)}
  // hub
  const badge=(r,z)=>{G.mat(0,[255,255,255],.3,0,CI.tex);const u=cuv(CAB.D),N=24,o=G.v(0,0,z,0,0,-1,(u[0]+u[2])/2,(u[1]+u[3])/2);let pr=null;for(let i=0;i<=N;i++){const a=i/N*TAU,q=G.v(cos(a)*r,sin(a)*r,z+.0008,0,0,-1,lerp((u[0]+u[2])/2,u[2],cos(a)*.96),lerp((u[1]+u[3])/2,u[3],sin(a)*.96));if(pr!==null)G.tri(o,pr,q);pr=q}},HB=(prof)=>G.lathe({o:[0,0,0],r:[1,0,0],u:[0,0,-1],f:[0,1,0]},0,0,prof,28);
  if(w.type==='bag'){M('leather',w.spoke);puff(G,F,-.078,.078,-.066,.050,-.028,.04,.45,12);badge(.026,-.0292);G.mat(0,[200,204,208],.3,1,CI.metal);HB([[.0265,.0286],[.0285,.0296],[.030,.0280]])}
  else if(w.pad||w.type==='four'){M('leather',(w.type==='ev'?[34,35,38]:w.spoke[0]>100?[28,28,30]:w.spoke));puff(G,F,-.056,.056,-.050,.046,-.020,.04,.55,12);badge(.022,-.0212)}
  else if(w.type==='two'){M('plastic',w.spoke);puff(G,F,-.092,.092,-.036,.030,-.010,.04,.35,12);badge(.020,-.0112)}
  else if(w.type==='ring'){M('plastic',w.spoke);HB([[.050,-.04],[.048,.0],[.030,.012],[0,.015]]);badge(.024,-.0158);M('metal',[226,229,233],.12);const p=[];for(let i=0;i<=40;i++){const a=i/40*TAU;p.push([cos(a)*R*.66,sin(a)*R*.66-(sin(a)>.6?(sin(a)-.6)*.03:0),-.004])}pipe(G,p,.0042,8);for(const a of[-.06,PI+.06,-PI/2])pipe(G,[[cos(a)*.040,sin(a)*.040,.002],[cos(a)*R*.66,sin(a)*R*.66,-.004]],.0034,6)}
  else{M('metal',[30,31,34],.4);HB([[.044,-dz-.02],[.042,-dz+.012],[.034,-dz+.017]]);M('plastic',BLK);HB([[.034,-dz+.017],[.030,-dz+.024],[0,-dz+.025]]);badge(.024,dz-.0255);M('metal',[210,214,218]);for(let i=0;i<6;i++){const a=i/6*TAU+.3;G.lathe({o:[cos(a)*.038,sin(a)*.038,dz-.0145],r:[1,0,0],u:[0,0,-1],f:[0,1,0]},0,0,[[.0032,0],[.0028,.002],[0,.0022]],6)}}
  return G.build();
}

// ---------- hands ----------
// A right hand closed round a bar, described by soft blobs that melt together, then skinned with a mesh.
// Own axes: x = along the bar toward the thumb, y = outward, z = toward the driver. The left hand is its mirror image.
const HAND=(()=>{
  const at=(deg,r,x)=>{const a=deg/180*PI;return[x,sin(a)*r,cos(a)*r]},B=[]; // [a,b,ra,rb,group,joint]
  const fingers=[[.034,.0096,1.0],[.0125,.0101,1.05],[-.0095,.0096,1.0],[-.0300,.0083,.90]],wrist=[-.030,.050,.066];
  fingers.forEach(([x,r,k],i)=>{const K=at(118-i*3,.0425,x*.96),P=at(203,.0345*lerp(1,k,.5),x),Q=at(264,.0292,x+.001),T=at(306+(i===0?6:0),.0268,x+.002);
    B.push([K,P,r*1.10,r*1.02,i,0],[P,Q,r*1.0,r*.93,i,1],[Q,T,r*.93,r*.82,i,2],[[lerp(wrist[0],K[0],.12),lerp(wrist[1],K[1],.12)-.004+i*.0,lerp(wrist[2],K[2],.12)],K,.0150,r*1.22,4,0])});
  const C=[-.034,.026,.052],Mc=at(4,.0385,-.004),Ip=at(340,.0318,.027),Tp=at(327,.0285,.050);
  B.push([C,Mc,.0170,.0132,5,0],[Mc,Ip,.0128,.0112,5,1],[Ip,Tp,.0112,.0092,5,2]);
  B.push([[-.026,.040,.052],[.004,.038,.018],.0165,.0150,4,0],[[-.040,.044,.050],[-.028,.038,.010],.0150,.0125,4,0]); // palm and the heel of the hand
  const dir=V3.norm([-.40,.26,.88]);B.push([wrist,V3.add(wrist,dir,.055),.0212,.0238,6,0],[V3.add(wrist,[.008,.006,-.004]),V3.add(V3.add(wrist,[.007,.007,0]),dir,.055),.0200,.0225,6,0]);
  return{B,wrist,dir,nail:[Tp,...[0,1,2,3].map(i=>B[i*4+2][1])],pip:fingers.map((_,i)=>B[i*4][1])};
})();
const capsule=(p,a,b,ra,rb)=>{const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=p[0]-a[0],v=p[1]-a[1],w=p[2]-a[2],t=clamp((u*x+v*y+w*z)/(x*x+y*y+z*z)),i=u-x*t,j=v-y*t,k=w-z*t;return[sqrt(i*i+j*j+k*k)-(ra+(rb-ra)*t),t]};
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25};
// distance to the hand; also says which part is nearest. kind: bare, half (open finger glove), full (glove)
function handSd(p,kind,info){
  let f=9,palm=9,best=9,part=0,along=0,joint=0;const gl_=kind==='bare'?0:.0014;
  for(const[a,b,ra,rb,g,j]of HAND.B){let[d,t]=capsule(p,a,b,ra,rb);const covered=kind==='full'||kind==='half'&&!(g<4&&(j>1||j===1&&t>.18)||g===5&&(j===2||j===1&&t>.72));if(covered)d-=gl_;if(d<best){best=d;part=g;along=t;joint=j}if(g<4||g===5)f=f>8?d:smin(f,d,g===5?.007:kind==='bare'?.0036:.0052);else palm=palm>8?d:smin(palm,d,.016)}
  // padded knuckles on the gloves
  if(kind!=='bare')for(let i=0;i<4;i++){const K=HAND.B[i*4][0],d=hypot(p[0]-K[0],p[1]-K[1]-.004,p[2]-K[2]+.003)-.0128;palm=smin(palm,d,.006)}
  let d=smin(f,palm,.010);if(info){info.part=part;info.t=along;info.j=joint}return d;
}
// skin the blobs: one point per crossed cell, joined to its neighbours
function handMesh(I){
  const kind=I.hand,h=.0035,lo=[-.089,-.037,-.047],n=[44,40,56],N=(n[0]+1)*(n[1]+1)*(n[2]+1),D3=new Float32Array(N).fill(1),X=n[0]+1,Y=n[1]+1,ix=(i,j,k)=>i+X*(j+Y*k);
  // look only where the surface can be: rough blocks first
  const S4=4,q=[0,0,0];for(let k=0;k<n[2];k+=S4)for(let j=0;j<n[1];j+=S4)for(let i=0;i<n[0];i+=S4){q[0]=lo[0]+(i+2)*h;q[1]=lo[1]+(j+2)*h;q[2]=lo[2]+(k+2)*h;const d=handSd(q,kind);if(abs(d)>h*S4*1.25){if(d<0)for(let c=k;c<=min(n[2],k+S4);c++)for(let b=j;b<=min(n[1],j+S4);b++)for(let a=i;a<=min(n[0],i+S4);a++)if(D3[ix(a,b,c)]===1)D3[ix(a,b,c)]=-1;continue}
    for(let c=k;c<=min(n[2],k+S4);c++)for(let b=j;b<=min(n[1],j+S4);b++)for(let a=i;a<=min(n[0],i+S4);a++)D3[ix(a,b,c)]=handSd([lo[0]+a*h,lo[1]+b*h,lo[2]+c*h],kind)}
  const G=new Geo(),id=new Int32Array(N).fill(-1),inf={},skin=I.skin,g1=I.glove,g2=I.glove2||(g1&&g1.map(v=>v*.55));
  for(let k=0;k<n[2];k++)for(let j=0;j<n[1];j++)for(let i=0;i<n[0];i++){let m=0,c=0,sx=0,sy=0,sz=0;const v=[];for(let e=0;e<8;e++){const d=D3[ix(i+(e&1),j+(e>>1&1),k+(e>>2&1))];v.push(d);if(d<0)m|=1<<e}if(m===0||m===255)continue;
    for(let a=0;a<8;a++)for(const b of[1,2,4]){const o=a|b;if(o===a||(m>>a&1)===(m>>o&1))continue;const t=v[a]/(v[a]-v[o]);sx+=(a&1)+t*(b===1);sy+=(a>>1&1)+t*(b===2);sz+=(a>>2&1)+t*(b===4);c++}
    const p=[lo[0]+(i+sx/c)*h,lo[1]+(j+sy/c)*h,lo[2]+(k+sz/c)*h],e=.0011,g=V3.norm([0,1,2].map(q=>{const a=[...p],b=[...p];a[q]+=e;b[q]-=e;return handSd(a,kind)-handSd(b,kind)}));handSd(p,kind,inf);
    // colour: skin with knuckle folds and nails, or leather in two tones
    let col=skin,flag=CI.skin,ro=.46;const bareTip=kind==='bare'||kind==='half'&&(inf.part<4&&(inf.j>1||inf.j===1&&inf.t>.18)||inf.part===5&&(inf.j===2||inf.j===1&&inf.t>.72));
    if(!bareTip){flag=CI.leather;ro=.55;const back=g[1]*.75-g[2]*.65;col=inf.part===6?g2:kind==='full'&&I.glove2?(back>.25&&inf.part!==5?g1:g2):g1;if(kind==='half'&&inf.part===4&&back>.2)for(let q=0;q<4;q++){const K=HAND.B[q*4][0];if(hypot(p[0]-K[0],p[1]-K[1]-.016,p[2]-K[2]+.006)<.0062){col=skin;flag=CI.skin;ro=.46}}
      }
    else{const fold=(inf.part<4||inf.part===5)?exp(-pow((inf.t-(inf.j?0:1))*22,2)):0;col=col.map((v,q)=>v*(1-.20*fold)*(q?1:1+.05*(inf.part<4?inf.j/2:0)));for(let q=0;q<5;q++){const T=HAND.nail[q],r=V3.norm([0,T[1],T[2]]),o=V3.add(T,r,q?.0070:.0085),l=hypot((p[0]-o[0])*(q?1.1:.85),p[1]-o[1],p[2]-o[2]);if(l<(q?.0052:.0066)&&V3.dot(g,r)>.55){col=[232,190,172];ro=.22}}}
    const ao=(d=>clamp(d))( .30+.70*clamp(handSd([p[0]+g[0]*.009,p[1]+g[1]*.009,p[2]+g[2]*.009],kind)/.009)),bar=clamp((hypot(p[1],p[2])-.017)/.012);G.mat(0,col,ro,0,flag);G.A=clamp(ao*(.45+.55*bar),.1,1);id[ix(i,j,k)]=G.v(...p,...g,p[0],p[1])}
  for(let k=1;k<n[2];k++)for(let j=1;j<n[1];j++)for(let i=1;i<n[0];i++){const s=D3[ix(i,j,k)]<0;for(const[a,b,c]of[[[1,0,0],[0,1,0],[0,0,1]],[[0,1,0],[0,0,1],[1,0,0]],[[0,0,1],[1,0,0],[0,1,0]]]){if((D3[ix(i+a[0],j+a[1],k+a[2])]<0)===s)continue;const w=(p,r)=>id[ix(i-b[0]*p-c[0]*r,j-b[1]*p-c[1]*r,k-b[2]*p-c[2]*r)],q=[w(0,0),w(1,0),w(1,1),w(0,1)];if(q.every(v=>v>=0))G.quad(...q)}}
  return G.build();
}
// forearm from wrist (0) to elbow (1), one unit long; sleeve with folds, or bare skin
function armMesh(I){
  const G=new Geo(),k=I.arm,sl=k==='bare'?1.1:k==='rolled'||k==='shirt'?.52:.02,sheetArm=(t0,t1,R,col,flag,ro,fold)=>{G.mat(0,col,ro,0,flag);sheet(G,(u,v)=>{const t=lerp(t0,t1,u),a=v*TAU,r=R(t)*(1+fold*(.6*sin(t*46+sin(a)*2.1)+.4*sin(t*83+cos(a*2)*1.7))*smooth(0,.05,u));return[cos(a)*r*1.08,t,sin(a)*r*.94]},fold?34:18,18,(u,v)=>[v*.3,u*.28])};
  const skinR=t=>lerp(.0245,.044,smooth(0,.62,t))-.004*smooth(.75,1,t);
  if(sl>.1)sheetArm(-.06,min(1,sl+.05),skinR,I.skin,CI.skin,.5,0);
  if(sl<1){const cuff=k==='rolled'?.052:k==='kameez'||k==='shirt'?.040:.036;sheetArm(sl,1.03,t=>lerp(cuff,k==='kameez'?.066:.056,smooth(sl,1,t)),I.sleeve,CI.cloth,.9,k==='kameez'?.05:.035);
    G.mat(0,k==='suit'?(I.glove2||I.sleeve).map(v=>v*.8+20):I.sleeve.map(v=>v*.86),.9,0,CI.cloth);const w=k==='rolled'?.11:k==='suit'?.10:.075;G.lathe(CO3([0,0,0]),0,0,[[cuff*.80,sl-.004],[cuff+.003,sl-.006],[cuff+.0045,sl+.01],[cuff+.0045,sl+w-.01],[cuff+.001,sl+w]],20)}
  if(k==='suit'||k==='jacket'){G.mat(0,I.hand==='full'?(I.glove2||I.glove):[24,24,26],.6,0,CI.leather);if(I.hand==='full')G.lathe(CO3([0,0,0]),0,0,[[.026,-.075],[.0305,-.07],[.033,-.01],[.0335,.03],[.030,.035]],20)}
  return G.build();
}
// a watch or a band, worn on the left wrist only
function watchMesh(I){const G=new Geo();
  if(I.watch){G.mat(0,[26,26,28],.6,0,CI.leather);G.lathe(CO3([0,0,0]),0,0,[[.0262,.045],[.0285,.05],[.0290,.115],[.0268,.12]],20);const F={o:[0,.083,-.030],r:[1,0,0],u:[0,0,-1],f:[0,1,0]};G.mat(0,[206,210,214],.2,1,CI.metal);G.lathe(F,0,0,[[.0175,-.004],[.0185,.003],[.0165,.007],[.0150,.0065]],22);G.mat(0,[238,238,232],.3,0,CI.glow);G.lathe(F,0,0,[[.0150,.0062],[0,.0062]],18);G.mat(0,[20,20,22],.5,0,CI.plastic);G.box(F,-.0006,.0006,.0066,.0070,0,.011);G.box(F,-.0006,.009,.0066,.0070,-.0006,.0006)}
  if(I.band){G.mat(0,[26,28,32],.5,0,CI.rubber);G.lathe(CO3([0,0,0]),0,0,[[.0262,.05],[.0282,.055],[.0282,.105],[.0262,.11]],18)}
  return G.build();
}
const needleMesh=()=>{const G=new Geo();G.mat(0,[255,255,255],.4,0,CI.glow);G.face([-.045,-.18,-.02],[.045,-.18,-.02],[.018,.92,-.02],[-.018,.92,-.02]);G.mat(0,[24,24,26],.4,0,CI.plastic);G.lathe({o:[0,0,0],r:[1,0,0],u:[0,0,-1],f:[0,1,0]},0,0,[[.17,0],[.16,.06],[.12,.09],[0,.095]],18);return G.build()};
const knobMesh=I=>{const G=new Geo(),F=CO3([0,0,0]);G.mat(0,[196,200,206],.24,1,CI.metal);pipe(G,[[0,-.20,.02],[0,-.02,0]],.0055,8);if(I.shift==='gate'){G.lathe(F,0,0,[[0,-.024],[.014,-.018],[.0205,0],[.014,.018],[0,.024]],18)}else if(I.shift==='stick'){G.mat(0,[24,24,26],.4,0,CI.plastic);G.lathe(F,0,0,[[.010,-.03],[.019,-.005],[.020,.012],[.012,.024],[0,.026]],16)}else{G.mat(0,I.wheel.type==='holes'?[236,232,222]:[26,26,28],.25,0,CI.plastic);G.lathe(F,0,0,[[.010,-.026],[.020,-.016],[.0245,0],[.019,.016],[0,.024]],20);G.mat(0,[220,60,40],.3,0,CI.plastic);G.lathe(F,0,0,[[.010,.0215],[0,.0248]],14)}return G.build()};
// something that swings from the mirror
function charmMesh(I){const G=new Geo(),F=CO3([0,0,0]);G.mat(0,[60,50,46],.8,0,CI.cloth);
  if(I.charm==='omamori'){pipe(G,[[0,0,0],[0,-.05,0]],.0012,5);G.mat(0,[190,34,44],.7,0,CI.cloth);puff(G,F,-.017,.017,-.105,-.050,-.005,.005,.35,8);G.mat(0,[240,200,90],.4,0,CI.cloth);G.box(F,-.006,.006,-.095,-.066,-.0062,-.0050);G.box(F,-.012,.012,-.056,-.053,-.006,.006)}
  else{const c=[[230,40,60],[250,190,40],[30,150,140],[240,110,170]];pipe(G,[[0,0,0],[0,-.12,0]],.0014,5);for(let i=0;i<4;i++){G.mat(0,c[i],.8,0,CI.cloth);G.lathe(CO3([0,-.030-i*.026,0]),0,0,[[0,-.012],[.010,-.007],[.0125,0],[.010,.007],[0,.012]],12)}G.mat(0,[250,240,220],.9,0,CI.cloth);for(let i=0;i<9;i++){const a=i/9*TAU;pipe(G,[[cos(a)*.004,-.122,sin(a)*.004],[cos(a)*.011,-.175,sin(a)*.011]],.0016,4)}}
  return G.build()}
// wiper arm and blade, turning about the origin
const wiperMesh=()=>{const G=new Geo(),F=CO3([0,0,0]);G.mat(0,[16,16,17],.5,0,CI.plastic);pipe(G,[[0,0,-.018],[0,.26,-.022],[0,.50,-.010]],[.009,.006,.004],6);G.box(F,-.005,.005,.12,.62,-.010,.004);G.lathe({o:[0,0,0],r:[1,0,0],u:[0,0,-1],f:[0,1,0]},0,0,[[.018,0],[.016,.02],[0,.024]],12);return G.build()};
// the glass, only used for rain drops: where on the screen each point is, in metres
function glassMesh(d,m){const G=new Geo(),B=[0,m.yb,m.zb],u=V3.norm([0,m.yt-m.yb,m.zt-m.zb]);G.mat(0,[255,255,255],.1,0,0);const N=14,M_=10,id=[];for(let i=0;i<=N;i++)for(let j=0;j<=M_;j++){const x=j/M_*2-1,uu=lerp(d.front[1],d.front[0],i/N),p=m.c.p(uu,lerp(5,3.02,abs(x))),n=m.c.n(uu,lerp(5,3.02,abs(x))),X=x<0?-p[0]:p[0];id.push(G.v(X,p[1]+.004,p[2]+.004,x<0?-n[0]:n[0],n[1],n[2],X,(p[1]-B[1])*u[1]+(p[2]-B[2])*u[2]))}for(let i=0;i<N;i++)for(let j=0;j<M_;j++){const a=i*(M_+1)+j;G.quad(id[a],id[a+M_+1],id[a+M_+2],id[a+1])}return G.build()}

// ---------- keeping one cabin ready ----------
const PARTS=['room','nose','wheel','hand','arm','needle','knob','charm','watch','wiper','glass'];
const CABIN={id:null,cur:null,shared:null,look:{yaw:0,pitch:0,ty:0,tp:0,held:false},shift:0,gear:1,sway:0,vs:0,wipe:0,head:[0,0]};
function makeCabin(id){
  if(CABIN.id===id&&CABIN.cur)return;if(D[id].bike){for(const k of['','_f','_r'])needCar(id+k)}const keepL=ledger;if(CABIN.led)for(const[k,o]of CABIN.led)k?gl.deleteBuffer(o):gl.deleteVertexArray(o);
  CABIN.id=id;ledger=CABIN.led=[];const d=D[id],I=INSIDE[id];I.id=id;{const k=seed;seed=5;paintCabin(id);seed=k}if(d.bike){CABIN.cur=makeSaddle(id);ledger=keepL;evT=0;CABIN.gear=me.gear;CABIN.shift=0;return}const m=measure(d);
  const one=(g,n=2)=>new Copies(g,6,5,n);CABIN.cur={id,I,d,m,room:one(roomMesh(d,m)),nose:one(noseMesh(d,m)),wheel:one(wheelIn(I)),hand:one(handMesh(I)),arm:one(armMesh(I),4),needle:one(needleMesh(),12),knob:one(knobMesh(I)),watch:I.watch||I.band?one(watchMesh(I)):null,charm:I.charm?one(charmMesh(I)):null,wiper:one(wiperMesh()),glass:one(glassMesh(d,m))};
  ledger=keepL;evT=0;CABIN.shift=0;CABIN.gear=me.gear;CABIN.turn=0;CABIN.sx=CABIN.sz=CABIN.sxv=CABIN.szv=0;
}
// where the driver's eyes are, and which way they look
function driverEye(P,fov0){
  if(CABIN.cur.bike)return saddleEye(P);const{m,I}=CABIN.cur,L=CABIN.look,B=carBasis(P),tall=m.eye[1]-m.yb,e=[(mpRiding()&&!(ACT.on&&ACT.k>0)?-1:1)*m.eye[0]+CABIN.head[0],m.eye[1]+I_up(I),m.eye[2]+CABIN.head[1]],yaw=L.yaw+me.st*.10*min(1,me.v/6),pitch=L.pitch-.205,cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch);
  const E=[0,1,2].map(i=>B.o[i]+B.Q[i]*e[0]+B.U[i]*e[1]+B.F[i]*e[2]),f=[0,1,2].map(i=>(B.F[i]*cy+B.Q[i]*sy)*cp+B.U[i]*sp),r=[0,1,2].map(i=>B.Q[i]*cy-B.F[i]*sy),r0=V3.norm(V3.cross(f,[0,1,0])),u0=V3.cross(r0,f);
  return{e:E,f:V3.norm(f),roll:atan2(V3.dot(r,u0),V3.dot(r,r0))};
}
const I_up=I=>I.wheel.lean>.45?.02:0;
const carBasis=P=>{const cr=cos(P.roll),sr=sin(P.roll),cp=cos(P.pitch),sp=sin(P.pitch),Q=comb(P.Q,cr,P.U,-sr),U1=comb(P.U,cr,P.Q,sr);return{Q,F:comb(P.F,cp,U1,sp),U:comb(U1,cp,P.F,-sp),o:V3.add(P.p,P.U,P.lift)}};
// move everything that moves: wheel, hands, arms, needles, gear lever, wipers, the thing on the mirror
function poseCabin(P,dt){
  if(CABIN.cur.bike)return poseSaddle(P,dt);
  const C=CABIN.cur,{m,I}=C,B=carBasis(P),lamp=min(1,lampAt(P.p[0],P.p[1]+1,P.p[2])),open=1-tunF(P.sd),tail=[0,0,0,0,mod(me.s-TUN[0],9)/9,0,open,lamp,...P.side,0,0];
  const W=p=>[0,1,2].map(i=>B.o[i]+B.Q[i]*p[0]+B.U[i]*p[1]+B.F[i]*p[2]),V=v=>[0,1,2].map(i=>B.Q[i]*v[0]+B.U[i]*v[1]+B.F[i]*v[2]);
  const put=(c,F,sx=1,sy=1,sz=1,k)=>{c.push([...row(V(F.r).map(v=>v*sx),V(F.u).map(v=>v*sy),V(F.f).map(v=>v*sz),W(F.o)),...(k||[0,0,0,0]),...tail.slice(4)])},id=CO3([0,0,0]),pt=minePaint();
  for(const k of PARTS)C[k]&&C[k].clear();
  put(C.room,id);C.nose.push([...row(B.Q,B.U,B.F,B.o),...pt[1],pt[3],0,TM.lamp>0?1:0,open,lamp,...P.side,11,0]);put(C.glass,id);
  // steering: about a third of a turn at walking pace, much less when fast
  const want=me.st*lerp(1.50,.60,smooth(4,48,me.v));CABIN.turn=lerp(CABIN.turn||0,want,min(1,dt*12));const a=CABIN.turn,wf=whF(m,a);put(C.wheel,wf);
  // the left hand leaves the wheel for each gear change
  if(me.gear!==CABIN.gear&&I.shift!=='none'&&(mode==='race'||mode==='menu')&&CABIN.shift<=0&&T0-(CABIN.last||0)>2.4&&abs(me.st)<.45){CABIN.shift=.62;CABIN.last=T0;CABIN.dir=me.gear>CABIN.gear?1:-1}CABIN.gear=me.gear;CABIN.shift=max(0,CABIN.shift-dt);
  const g=CABIN.shift>0?sin(PI*clamp((.62-CABIN.shift)/.62)):0,gs=smooth(.05,.75,g),slot=CABIN.shift>0?(CABIN.dir||1)*smooth(.75,1,g)*.022:0,col=I.shift==='column',kn=col?loc(whF(m,0),-.17,.05-.03*abs(slot)/.022,.03):[m.kn[0],m.kn[1],m.kn[2]+slot];
  if(I.shift!=='none'&&!col)put(C.knob,CO3(kn));
  const lay=(c,s,o,left)=>{};
  for(const left of[0,1]){
    const g0=(left?PI-.20:.20),b=a, // held at a quarter to three
      al=g0,cx=cos(al),sy_=sin(al),o0=[0,1,2].map(i=>wf.r[i]*cx+wf.u[i]*sy_),t0=[0,1,2].map(i=>(-wf.r[i]*sy_+wf.u[i]*cx)*(left?-1:1)),R=I.wheel.R,pos=[0,1,2].map(i=>wf.o[i]+o0[i]*R);
    let X=t0,Yv=o0,Z=wf.f.map(v=>-v),O=pos;
    if(left&&gs>0){const X1=col?[-.9,.2,-.3]:[.10,.93,.34],Y1=[-.92,.12,.10],k3=k=>k.map((v,i)=>v);O=O.map((v,i)=>lerp(v,kn[i]+(i===1?.004:0),gs)+(i===2?-.05*sin(PI*gs):0));X=V3.norm(X.map((v,i)=>lerp(v,X1[i],gs)));Yv=Yv.map((v,i)=>lerp(v,Y1[i],gs));Yv=V3.norm(V3.sub(Yv,X.map(v=>v*V3.dot(X,Yv))));const z=V3.cross(X,Yv);Z=V3.dot(z,Z)<0?z.map(v=>-v):z}
    // roll the hand round the rim so the wrist lines up with the arm
    const sh=[m.eye[0]+(left?-.20:.20),m.eye[1]-.31,m.eye[2]-.10],el0=[sh[0]+(left?-.06:.05),sh[1]-.20,m.eye[2]+.12],to=V3.norm(V3.sub(el0,O)),ty=V3.dot(to,Yv),tz=V3.dot(to,Z),A=HAND.dir;let ps=wrapA(atan2(ty,tz)-atan2(A[1],A[2]));ps=clamp(ps,-.55,.60);
    const c=cos(ps),s=sin(ps),Y2=Yv.map((v,i)=>v*c-Z[i]*s),Z2=Z.map((v,i)=>v*c+Yv[i]*s),F={o:O,r:X,u:Y2,f:Z2};put(C.hand,F);
    // forearm: from just inside the wrist to the elbow
    const w0=loc(F,...V3.add(HAND.wrist,HAND.dir,.030)),up=.30,fo=.255,ds=V3.sub(w0,sh),L=min(hypot(...ds),up+fo-.005),dn=V3.norm(ds),x=(up*up-fo*fo+L*L)/(2*L),q=sqrt(max(0,up*up-x*x));let pole=[left?-.55:.55,-1,-.25];pole=V3.norm(V3.sub(pole,dn.map(v=>v*V3.dot(pole,dn))));const el=[0,1,2].map(i=>sh[i]+dn[i]*x+pole[i]*q),fv=V3.sub(el,w0),fl=hypot(...fv),yv=V3.norm(fv),bk=Z2.map((v,i)=>-Y2[i]),zr=V3.norm(V3.sub(bk,yv.map(v=>v*V3.dot(bk,yv)))),xr=V3.cross(yv,zr);
    put(C.arm,{o:w0,r:xr,u:yv,f:zr.map(v=>-v)},1,fl,1);if(left&&C.watch)put(C.watch,{o:w0,r:xr,u:yv,f:zr.map(v=>-v)},1,.27,1);put(C.arm,{o:V3.add(el,V3.norm(V3.sub(sh,el)),-.02),r:xr,u:V3.norm(V3.sub(sh,el)),f:V3.norm(V3.cross(xr,V3.norm(V3.sub(sh,el))))},1.22,up*2.2,1.22)}
  // dials
  const cl=clF(m),kph=me.v*3.6,val={speed:kph,rpm:me.rpm/1000,fuel:.82-.25*((T0/900)%1),temp:.46+.06*me.gas,oil:.42+.30*me.rpm/9000,boost:lerp(-.7,1.1,me.gas*clamp((me.rpm-2500)/3500)),clock:0},ndl=(F,x,y,r,k,c)=>{const[lo,hi,a0,a1]=GAUGE[k],t=k==='clock'?0:lerp(a0,a1,clamp((val[k]-lo)/(hi-lo),-.02,1.03)),co=cos(t),si=sin(t),o=loc(F,x,y,-.0016);put(C.needle,{o,r:F.r.map((v,i)=>v*co-F.u[i]*si),u:F.u.map((v,i)=>v*co+F.r[i]*si),f:F.f},r,r,r,c)},nc=I.face==='cream'?[.35,.03,.01,1]:I.face==='blue'?[1,.95,.9,1]:[1,.16,.04,1];
  for(const[k,x,y,r]of I.dials){const X=(x/1024-.5)*.344,Yc=(.5-y/392)*.1316,rr_=r/1024*.344*.80;if(k==='clock'){const h=(T0/3600+10.2)%12;for(const[q,l]of[[h/12,.62],[h%1,.95]]){val.clock=0;const t=q*TAU,co=cos(t),si=sin(t);put(C.needle,{o:loc(cl,X,Yc,-.0016),r:cl.r.map((v,i)=>v*co-cl.u[i]*si),u:cl.u.map((v,i)=>v*co+cl.r[i]*si),f:cl.f},rr_*l,rr_*l,rr_,[.02,.015,.01,1])}}else ndl(cl,X,Yc,rr_,k,nc)}
  if(I.pod||I.boost){const F=podF(m);if(I.pod){ndl(F,-.084,0,.026,'oil',nc);ndl(F,0,0,.026,'boost',nc);ndl(F,.084,0,.026,'temp',nc)}else ndl(F,0,0,.026,'boost',nc)}
  // the charm swings with the corners and the brakes
  if(C.charm){const lat=clamp(me.w*(me.vf||0)*.05,-.8,.8),fwd=clamp((me.a||0)*.03,-.5,.5),h=.011,step=(k,t)=>{const v=CABIN[k+'v']||0,x=CABIN[k]||0,acc=(t-x)*60-v*2.2;CABIN[k+'v']=v+acc*min(.03,dt);CABIN[k]=x+CABIN[k+'v']*min(.03,dt)};step('sx',lat);step('sz',fwd);const u=V3.norm([CABIN.sx*-1,1,CABIN.sz]),r=V3.norm([1,CABIN.sx,0]);const mo=mirF(m);put(C.charm,{o:loc(mo,0,-.034,.010),r,u,f:V3.cross(r,u)})}
  // wipers follow the slope of the glass
  if(TM.rain&&open>.2)CABIN.wipe+=dt*4.6;else if(CABIN.wipe%TAU>.05&&CABIN.wipe%TAU<TAU-.05)CABIN.wipe+=dt*4.6;const w=WIPE(m,CABIN.wipe);for(const q of w.arm)put(C.wiper,q,1,w.len/.62,1);
  // the head leans a little with the car
  const h=CABIN.head;h[0]+=(clamp(-me.w*(me.vf||0)*.0016,-.022,.022)-h[0])*min(1,dt*5);h[1]+=(clamp(-(me.a||0)*.0022,-.022,.030)-h[1])*min(1,dt*5);
  for(const k of PARTS)C[k]&&C[k].send();
  C.basis=B;C.lamp=lamp;C.open=open;
}
const WIPE=(m,t)=>{const u=V3.norm([0,m.yt-m.yb,m.zt-m.zb]),n=[0,-u[2],u[1]],H=(m.yt-m.yb)/u[1],s=.5-.5*cos(t),a=lerp(1.46,-.10,s),piv=[[m.wb*.10,-.03],[-m.wb*.78,-.03]],len=min(.62,H*.98);return{s,len,piv,arm:piv.map(p=>{const c=cos(a),q=sin(a),r0=[1,0,0],U=[0,1,2].map(i=>u[i]*c+r0[i]*q),R_=[0,1,2].map(i=>r0[i]*c-u[i]*q);return{o:[p[0],m.yb+u[1]*p[1]+n[1]*.022,m.zb+u[2]*p[1]+n[2]*.022],r:R_,u:U,f:n.map(v=>-v)}})}};
