'use strict';
// Draw order, reflections, shadows, times of day and picture quality.
const dirOf=(a,e)=>[cos(a)*cos(e),sin(e),-sin(a)*cos(e)];
// sun direction, colours of sun, sky top, horizon and haze, then clouds, wetness, lamps and film look
const TIMES={
  subah:{name:'Subah',lum:.85,sun:dirOf(3.32,.36),sunC:[6.0,4.5,2.9],zen:[.11,.29,.70],hor:[.66,.72,.76],glow:.9,cl:[.42,1,0,.45],fa:[.42,.54,.68],fb:[1.12,.86,.58],dens:.00017,amb:[.92,.95,1.02],wet:.34,lamp:0,belt:.55,cs:.45,disc:1,shaft:1,exp:.90,shadow:1,look:{sat:1.12,con:1.06,lo:[-.012,.0,.020],hi:[1.03,1.0,.95]}},
  dopahar:{name:'Dopahar',lum:1,sun:dirOf(2.55,.88),sunC:[6.9,6.3,5.3],zen:[.085,.27,.78],hor:[.56,.74,.92],glow:.35,cl:[.36,1.05,0,.35],fa:[.46,.62,.82],fb:[.92,.92,.88],dens:.00011,amb:[1.0,1.07,1.20],wet:.20,lamp:0,belt:.3,cs:.30,disc:1,shaft:.45,exp:.60,shadow:1,look:{sat:1.02,con:1.07,lo:[-.010,.0,.014],hi:[1.02,1.0,.97]}},
  shaam:{name:'Shaam',lum:.55,sun:dirOf(3.12,.12),sunC:[6.0,2.55,.95],zen:[.10,.17,.42],hor:[1.02,.50,.30],glow:1.5,cl:[.56,1,0,.85],fa:[.36,.31,.42],fb:[2.1,.88,.34],dens:.00026,amb:[1.05,1.0,1.12],wet:.42,lamp:.62,belt:.6,cs:.35,disc:1,shaft:1.1,exp:1.02,shadow:1,look:{sat:1.16,con:1.08,lo:[-.010,-.004,.030],hi:[1.05,.99,.92]}},
  raat:{name:'Raat',lum:.05,sun:dirOf(2.7,.55),sunC:[.30,.42,.70],zen:[.006,.016,.052],hor:[.030,.055,.120],glow:.25,cl:[.42,1,1,.10],fa:[.016,.028,.056],fb:[.036,.056,.100],dens:.00020,amb:[1.25,1.25,1.35],wet:.50,lamp:1.25,belt:.5,cs:.3,disc:.6,shaft:.4,exp:1.35,shadow:.85,look:{sat:1.10,con:1.05,lo:[-.004,.002,.022],hi:[1.04,1.0,.96]}}
};
// the weather is chosen on its own and laid over the time of day
const WEATHER={saaf:{name:'Saaf'},badal:{name:'Badal'},barish:{name:'Barish'},dhund:{name:'Dhund'},barf:{name:'Barf'},badalta:{name:'Khud badle'}};
function climate(t,w){
  const b=TIMES[t],L=b.lum,night=t==='raat',mix3=(a,c,k)=>a.map((v,i)=>lerp(v,c[i],k)),k3=(c,k)=>c.map(v=>v*k),o={...b,night,rain:0,fog:0};
  if(w==='saaf')return o;
  const dusk=t==='shaam'?[1.06,.94,1.02]:t==='subah'?[1.02,1,.98]:[1,1,1],grey=(r,g,q)=>[r*L*dusk[0],g*L*dusk[1],q*L*dusk[2]];
  if(w==='badal')return{...o,sunC:mix3(k3(b.sunC,.30),grey(1.7,1.75,1.8),.6),zen:mix3(b.zen,grey(.40,.46,.54),.8),hor:mix3(b.hor,grey(.74,.78,.82),.7),glow:b.glow*.35,cl:[.84,1.35,night?.25:0,.4],fa:mix3(b.fa,grey(.52,.58,.64),.7),fb:mix3(b.fb,grey(.74,.76,.78),.7),dens:.00034,amb:[1.05,1.05,1.08],wet:max(.30,b.wet*.9),lamp:max(b.lamp,t==='shaam'?.9:0),cs:.15,disc:0,shaft:.3,exp:b.exp*(night?1.05:1.16),shadow:.45,look:{...b.look,sat:1.04,con:1.08}};
  if(w==='barf')return{...o,sunC:grey(1.9,1.98,2.12),zen:grey(.46,.52,.60),hor:grey(.80,.85,.91),glow:.2,cl:[.96,1.0,0,.25],fa:grey(.62,.68,.75),fb:grey(.86,.90,.95),dens:.00125,amb:[1.06,1.08,1.14],wet:.42,lamp:max(b.lamp,t==='shaam'?1.0:t==='raat'?1.25:.35),belt:.8,cs:.1,disc:0,shaft:.3,exp:night?1.22:lerp(1.25,.80,L),shadow:.42,snow:1,look:{sat:1.02,con:1.08,lo:[-.006,.002,.018],hi:[1.0,1.0,1.02]}};
  if(w==='barish')return{...o,sunC:grey(1.15,1.20,1.27),zen:grey(.32,.375,.44),hor:grey(.64,.69,.745),glow:.12,cl:[1.0,1.3,0,.3],fa:grey(.45,.50,.555),fb:grey(.66,.70,.745),dens:.00074,amb:[1.0,1.02,1.06],wet:.95,lamp:max(b.lamp,t==='shaam'?1.0:.55),belt:1,cs:.25,disc:0,shaft:.35,exp:night?1.32:lerp(1.35,1.06,L),shadow:.40,rain:1,look:{sat:1.04,con:1.10,lo:[-.010,.004,.016],hi:[.98,1.0,1.02]}};
  return{...o,sunC:grey(1.9,1.85,1.75),zen:grey(.56,.60,.64),hor:grey(.70,.735,.765),glow:.5,cl:[.80,.7,0,.2],fa:grey(.60,.64,.675),fb:grey(1.02,.98,.90),dens:.0060,amb:[1.05,1.05,1.08],wet:.52,lamp:max(b.lamp,.7),belt:0,cs:.1,disc:.10,shaft:.6,exp:night?1.4:lerp(1.3,1.0,L),shadow:.5,fog:1,look:{sat:.98,con:1.04,lo:[-.004,.0,.010],hi:[1.0,1.0,1.0]}};
}
let W3={},TM=climate('subah','saaf');
const FR=new Float32Array(FRAME_FLOATS),NODOOR=new Float32Array(16);
const Q={shadow:1024,near:58,far:760,msaa:0,vol:1,refl:.42,bloom:5}; // quality settings, changed by tune()
const sprites=[];                     // [x,y,z,size, r,g,b,a]; a<0 = smoke, a>0 = light
const SK=600,skid={d:new Float32Array(SK*16),n:0,at:0,dirty:false};

function initPrograms(step){
  const mk=(n,k,d)=>R.p[n]=program(...SH[k],d);R.p={};
  for(const k of['skygen','sky','mh','mn','mtn','stat','land','road','water','tree','imp','car','patch','spr','skid','rain','crown','streak','part','cont','petal','vol','down','up','soft','comp','fxaa','cabin','glass'])mk(k,k,'');
  mk('prop','stat','#define INST 1');mk('wheel','car','#define WHEEL 1');mk('statD','stat','#define DEPTH 1');mk('propD','stat','#define DEPTH 1\n#define INST 1');mk('treeD','tree','#define DEPTH 1');mk('carD','car','#define DEPTH 1');mk('wheelD','car','#define DEPTH 1\n#define WHEEL 1');mk('bake','tree','#define BAKE 1');
  mk('carpet','road','#define CARPET 1');R.p.sim=program(...SH.sim,'',['oP','oV']);
  R.empty=gl.createVertexArray();R.ubo=gl.createBuffer();gl.bindBuffer(gl.UNIFORM_BUFFER,R.ubo);gl.bufferData(gl.UNIFORM_BUFFER,FR.byteLength,gl.DYNAMIC_DRAW);gl.bindBufferBase(gl.UNIFORM_BUFFER,0,R.ubo);
  const pl=[];for(let i=0;i<12;i++)pl.push(...ART['plate'+i]);gl.useProgram(R.p.car.p);gl.uniform4fv(R.p.car.u.uPlate,new Float32Array(pl));
  R.sv=gl.createVertexArray();gl.bindVertexArray(R.sv);buf(new Float32Array([-1,-1,1,-1,-1,1,1,1]));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  R.sb=buf(new Float32Array(8*500),gl.ARRAY_BUFFER,gl.DYNAMIC_DRAW);for(const i of[1,2]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,(i-1)*16);gl.vertexAttribDivisor(i,1)}
  R.kv=gl.createVertexArray();gl.bindVertexArray(R.kv);R.kb=buf(skid.d,gl.ARRAY_BUFFER,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
  const ix=new Uint16Array(SK*6);for(let i=0;i<SK;i++)ix.set([0,1,2,1,3,2].map(v=>v+i*4),i*6);buf(ix,gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);
  R.patch=new Copies({vao:gl.createVertexArray(),quad:true},4,1,130);initFx();
  gl.disable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
}
const DENT=new Float32Array(32); // hits on your own car: where, and how deep
const use=n=>{const P=R.p[n];gl.useProgram(P.p);return P.u};
const full=()=>{gl.bindVertexArray(R.empty);gl.drawArrays(gl.TRIANGLES,0,3)};
const HFMT=()=>HDR?gl.R11F_G11F_B10F:gl.RGBA8,AFMT=()=>HDR?gl.RGBA16F:gl.RGBA8;
function sendFrame(vp,e,o={}){
  FR.set(vp,0);FR.set(M4.inv(vp),16);FR[80]=e[0];FR[81]=e[1];FR[82]=e[2];FR[83]=o.t??R.t;gl.bindBuffer(gl.UNIFORM_BUFFER,R.ubo);gl.bufferSubData(gl.UNIFORM_BUFFER,0,FR);
}
const cubeFaces=[[[1,0,0],[0,0,-1],[0,-1,0]],[[-1,0,0],[0,0,1],[0,-1,0]],[[0,1,0],[1,0,0],[0,0,1]],[[0,-1,0],[1,0,0],[0,0,-1]],[[0,0,1],[1,0,0],[0,-1,0]],[[0,0,-1],[-1,0,0],[0,-1,0]]]; // forward, right, up(v)

// everything that depends only on the time of day and the weather. Written in small steps, so a change of weather
// can be worked out bit by bit while the car is inside the tunnel.
function setTime(key,wx){for(const _ of changeSky(key,wx));}
function*changeSky(key,wx='saaf'){
  TM=climate(key,wx);if(MAP.sunAt?.[key])TM.sun=MAP.sunAt[key];MAP.air?.(TM,key,wx);const s=TM.sun,jp=MAP.city?1:0;R.time=key;R.wx=wx;
  const consts=()=>{FR.set([...s,TM.shadow],84);FR.set([...TM.sunC,TM.cs],88);FR.set([...TM.amb,TM.fa[1]/.55],92);FR.set([TM.snow||0,MAP.mt||0,MAP.yellow?1:0,TM.wet],96);FR.set([...TM.fa,TM.dens],100);FR.set([...TM.fb,TM.fog?.012:.0021],104);
    const L=TM.lamp;FR.set([2.6*L,1.55*L,.72*L,L],108);if(jp){FR[99]=min(.95,TM.wet+(TM.night?.12:0));if(L)FR.set([1.55*L,1.28*L,.92*L,L],108)}
    FR.set([TUN[0],TUN[1],TM.night?.95:1.25,TM.rain||0],124);FR.set([Q.shadow,TM.disc,TM.belt*(jp?.7:1),jp],132);FR[121]=T.len;FR[123]=MAP.zebra};
  const fb=R.fbo||(R.fbo=gl.createFramebuffer()),flat=()=>{consts();FR.fill(0,112,120);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);tex(0,gl.TEXTURE_2D,W3.noise)};
  // sky cube
  const N=R.skyN,n=256;flat();
  if(!W3.sky){const mk=(u,N,m)=>{const t=gl.createTexture();tex(u,gl.TEXTURE_CUBE_MAP,t);gl.texStorage2D(gl.TEXTURE_CUBE_MAP,m,HFMT(),N,N);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MIN_FILTER,m>1?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return t};W3.sky=mk(12,N,1);W3.env=mk(1,n,9);W3.none=mk(12,1,1)}
  const I=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);let u;
  for(let i=0;i<6;i++){const[f,r,v]=cubeFaces[i];flat();sendFrame(I,[0,20,0],{t:0});u=use('skygen');tex(12,gl.TEXTURE_CUBE_MAP,W3.none);tex(1,gl.TEXTURE_CUBE_MAP,W3.none);gl.uniform4f(u.uZen,...TM.zen,0);gl.uniform4f(u.uHor,...TM.hor,TM.glow);gl.uniform4f(u.uCl,...TM.cl);gl.viewport(0,0,N,N);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_CUBE_MAP_POSITIVE_X+i,W3.sky,0);gl.uniformMatrix3fv(u.uF,false,[...r,...v,...f]);full();yield}
  // mountain normals and long shadows for this sun
  flat();sendFrame(I,[0,20,0],{t:0});
  if(W3.mhOf!==MAP.id){W3.mhOf=MAP.id;const w=MNA*2,h=MNR*4;R.mw=w;R.mhh=h;if(!W3.mh)W3.mh=target2D(w,h,gl.RGBA8,{nearest:true});tex(10,gl.TEXTURE_2D,null);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,W3.mh,0);gl.viewport(0,0,w,h);u=use('mh');gl.uniform2f(u.uSz,w,h);gl.uniform1f(u.uJp,MAP.mt||0);full();W3.mnOf=null}
  if(!W3.mn){W3.mn=target2D(R.mw,R.mhh,gl.RGBA8,{mips:8});tex(15,gl.TEXTURE_2D,W3.mn);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);aniso(gl.TEXTURE_2D,4)}
  if(W3.mnOf!==MAP.id+key){W3.mnOf=MAP.id+key;gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,W3.mn,0);gl.viewport(0,0,R.mw,R.mhh);u=use('mn');tex(10,gl.TEXTURE_2D,W3.mh);tex(11,gl.TEXTURE_2D,null);gl.uniform2f(u.uSz,R.mw,R.mhh);full();
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);tex(11,gl.TEXTURE_2D,W3.mn);gl.generateMipmap(gl.TEXTURE_2D);yield}
  // surroundings cube: sky plus mountains, blurred down for rough surfaces and soft light
  const e=[0,30,0];if(!W3.env0){const t=gl.createTexture();tex(15,gl.TEXTURE_CUBE_MAP,t);gl.texStorage2D(gl.TEXTURE_CUBE_MAP,9,HFMT(),n,n);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);W3.env0=t}
  if(!R.envD){R.envD=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,R.envD);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,n,n)}
  for(const pass of[0,1]){const dst=pass?W3.env:W3.env0; // first pass is lit by the bare sky
    for(let i=0;i<6;i++){const[f,r,v]=cubeFaces[i];flat();gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_CUBE_MAP_POSITIVE_X+i,dst,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,R.envD);gl.viewport(0,0,n,n);gl.enable(gl.DEPTH_TEST);tex(12,gl.TEXTURE_CUBE_MAP,W3.sky);tex(1,gl.TEXTURE_CUBE_MAP,pass?W3.env0:W3.sky);
      const V=new Float32Array([r[0],v[0],-f[0],0,r[1],v[1],-f[1],0,r[2],v[2],-f[2],0,-V3.dot(r,e),-V3.dot(v,e),V3.dot(f,e),1]);sendFrame(M4.mul(M4.persp(PI/2,1,2,9000),V),e,{t:0});gl.clear(gl.DEPTH_BUFFER_BIT);drawMountains(null);use('sky');gl.depthMask(false);full();gl.depthMask(true);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,null);if(i<5||!pass)yield}
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);tex(1,gl.TEXTURE_CUBE_MAP,dst);gl.generateMipmap(gl.TEXTURE_CUBE_MAP)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);colourTable(TM.look);
}
// film look: tone curve, tint of shadows and highlights, colour strength; baked into a 32x32x32 table
// the looks you can choose: strength of colour, contrast, tint of the dark parts, tint of the bright parts, lifted blacks, black and white
const GRADES={cinema:{name:'Cinema',sat:1.10,con:1.03,lo:[-.010,.010,.028],hi:[1.055,1.015,.94]},qudrati:{name:'Qudrati',sat:1,con:1,lo:[0,0,0],hi:[1,1,1]},shokh:{name:'Shokh',sat:1.34,con:1.06,lo:[0,0,.006],hi:[1.01,1.01,1.0]},garam:{name:'Garam',sat:1.06,con:1.02,lo:[.018,.006,-.010],hi:[1.07,1.0,.84]},thanda:{name:'Thanda',sat:.94,con:1.05,lo:[-.012,.004,.034],hi:[.91,.985,1.07]},purana:{name:'Purana',sat:.66,con:.90,lo:[.045,.030,.026],hi:[1.04,.985,.84],fade:.05},kala:{name:'Kala safaid',sat:0,con:1.16,lo:[0,0,0],hi:[1.0,1.0,1.0]}};
function colourTable({sat,con,lo,hi}){const Z=GRADES[opt.grade]||GRADES.cinema,fd=Z.fade||0;
  const N=32,d=new Uint8Array(N*N*N*4),k=pow(2,log2(1+24*14)),dec=i=>(pow(2,i/(N-1)*log2(1+24*14))-1)/24;
  const film=x=>{x*=.80;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14))};let i=0;
  for(let b=0;b<N;b++)for(let g=0;g<N;g++)for(let r=0;r<N;r++){let c=[dec(r),dec(g),dec(b)];const pk=max(...c),des=smooth(1.2,9,pk)*.55;c=c.map(v=>lerp(v,pk,des));
    c=c.map(film).map(v=>pow(v,1/2.2));let y=c[0]*.3+c[1]*.59+c[2]*.11;c=c.map((v,j)=>{v=y+(v-y)*sat;v=.5+(v-.5)*con;const w=smooth(0,1,y);return v*lerp(1,hi[j],w)+lo[j]*(1-w)*(1-w)});y=c[0]*.3+c[1]*.59+c[2]*.11;c=c.map((v,j)=>{v=y+(v-y)*Z.sat;v=.46+(v-.46)*Z.con;const w=smooth(.05,.85,y),b=(1-w)*(1-w)*smooth(0,.10,y+.02);return(v*lerp(1,Z.hi[j],w)+Z.lo[j]*b)*(1-fd)+fd});for(const v of c)d[i++]=clamp(v)*255;d[i++]=255}
  if(!W3.lut)W3.lut=gl.createTexture();tex(7,gl.TEXTURE_3D,W3.lut);gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA8,N,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,d);for(const p of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_3D,p,gl.LINEAR);for(const p of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,p,gl.CLAMP_TO_EDGE);
}
const log2=Math.log2;

// photograph each tree mesh from two sides, for use far away
function bakeTrees(){
  const w=NTREE>9&&phone?160:192,h=w===160?224:256,L=NTREE*2,mk=u=>{const t=gl.createTexture();tex(u,gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,8,gl.RGBA8,w,h,L);return t};W3.impA=mk(8);W3.impN=mk(9);
  const fb=gl.createFramebuffer(),rb=gl.createRenderbuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);gl.viewport(0,0,w,h);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.clearColor(0,0,0,0);
  tex(7,gl.TEXTURE_2D_ARRAY,W3.leaf);tex(8,gl.TEXTURE_2D_ARRAY,null);tex(9,gl.TEXTURE_2D_ARRAY,null);use('bake');
  for(let t=0;t<NTREE;t++)for(let k=0;k<2;k++){const hw=TREEW[t]/2,f=k?[1,0,0]:[0,0,1];const V=M4.view([-f[0]*3,.5,-f[2]*3],f),P=M4.ortho(hw,.52,.5,6);sendFrame(M4.mul(P,V),[0,.5,0],{t:0});
    gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,W3.impA,0,t*2+k);gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,W3.impN,0,t*2+k);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const m=FOREST.near[t].mesh;gl.bindVertexArray(m.vao);gl.drawElementsInstanced(gl.TRIANGLES,m.total,gl.UNSIGNED_INT,0,1)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(fb);gl.deleteRenderbuffer(rb);
  for(const[u,t]of[[8,W3.impA],[9,W3.impN]]){tex(u,gl.TEXTURE_2D_ARRAY,t);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const p of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D_ARRAY,p,gl.CLAMP_TO_EDGE)}
}

// ---------- picture buffers ----------
function targets(){
  const w=max(320,round(cv.clientWidth*R.scale/2)*2),h=max(180,round(cv.clientHeight*R.scale/2)*2);const D=min(devicePixelRatio||1,2),cw=max(w,round(min(cv.clientWidth*D,Q.lite?w*1.4:2000))),ch=round(cw*h/w);
  if(R.w===w&&R.h===h&&R.cw===cw&&R.ms===Q.msaa&&R.sh===Q.shadow)return;
  for(const t of R.tx||[])gl.deleteTexture(t);for(const f of R.fb||[])gl.deleteFramebuffer(f);for(const b of R.rb||[])gl.deleteRenderbuffer(b);R.tx=[];R.fb=[];R.rb=[];
  R.w=w;R.h=h;R.cw=cw;R.ms=Q.msaa;R.sh=Q.shadow;cv.width=cw;cv.height=ch;
  const T2=(...a)=>{const t=target2D(...a);R.tx.push(t);return t},F=(c,d)=>{const f=frameBuf(c,d);R.fb.push(f);return f},D24=(w,h)=>T2(w,h,gl.DEPTH_COMPONENT24,{nearest:true});
  R.col=T2(w,h,HFMT());R.dep=D24(w,h);R.main=F(R.col,R.dep);
  if(Q.msaa){R.msf=gl.createFramebuffer();R.fb.push(R.msf);gl.bindFramebuffer(gl.FRAMEBUFFER,R.msf);for(const[a,f]of[[gl.COLOR_ATTACHMENT0,HFMT()],[gl.DEPTH_ATTACHMENT,gl.DEPTH_COMPONENT24]]){const b=gl.createRenderbuffer();R.rb.push(b);gl.bindRenderbuffer(gl.RENDERBUFFER,b);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,Q.msaa,f,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,a,gl.RENDERBUFFER,b)}}
  const lw=round(w*Q.refl/2)*2,lh=round(h*Q.refl/2)*2;R.lw=lw;R.lh=lh;
  R.lake=T2(lw,lh,HFMT(),{mips:4});R.lakeF=F(R.lake,D24(lw,lh));R.wet=T2(lw,lh,AFMT(),{mips:5});R.wetF=F(R.wet,R.lakeD=D24(lw,lh));
  R.shT=T2(Q.shadow*2,Q.shadow,gl.DEPTH_COMPONENT24);tex(15,gl.TEXTURE_2D,R.shT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);R.shF=F(null,R.shT);gl.drawBuffers([gl.NONE]);
  R.vw=max(2,w>>2);R.vh=max(2,h>>2);R.vol=T2(R.vw,R.vh,HFMT());R.volF=F(R.vol);R.vol2=T2(R.vw,R.vh,HFMT());R.vol2F=F(R.vol2);
  R.bl=[];let bw=w>>2,bh=h>>2;for(let i=0;i<Q.bloom&&min(bw,bh)>4;i++){const a=T2(bw,bh,HFMT()),b=T2(bw,bh,HFMT());R.bl.push({w:bw,h:bh,a,b,fa:F(a),fb:F(b)});bw>>=1;bh>>=1}
  R.ldr=T2(w,h,gl.RGBA8);R.ldrF=F(R.ldr);
  R.kw=w>>1;R.kh=h>>1;R.con=T2(R.kw,R.kh,gl.RGBA8);R.conF=F(R.con);
  R.mir=T2(400,120,HFMT());R.mirF=F(R.mir,D24(400,120));
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);FR[132]=Q.shadow;FR.set([w,h,1/w,1/h],128);R.fresh=2;
}

// ---------- drawing the world for one point of view ----------
function drawMountains(pl,lo){const set=lo?W3.mtn.lo:W3.mtn.part;const u=use('mtn');tex(10,gl.TEXTURE_2D,W3.mh);tex(11,gl.TEXTURE_2D,W3.mn);gl.uniform2f(u.uSz,R.mw,R.mhh);const ox=pl&&R.mo?R.mo[0]:0,oz=pl&&R.mo?R.mo[1]:0;gl.uniform3f(u.uOf,ox,0,oz);gl.bindVertexArray(W3.mtn.vao);
  for(let c=0;c<16;c++){if(pl){let out=false;for(const p of pl){let any=false;for(const a of[c/16*TAU,(c+1)/16*TAU])for(const r of[oval(a)+290,oval(a)+4700])for(const y of[0,1700])if(p[0]*(cos(a)*r+ox)+p[1]*y+p[2]*(oz-sin(a)*r)+p[3]>0)any=true;if(!any){out=true;break}}if(out)continue}gl.drawElements(gl.TRIANGLES,set[c].n,gl.UNSIGNED_INT,set[c].at)}}
// v = {vp, e, pl, s, dir, o}; o says what to include and how far
function drawWorld(v,o){
  if(!o.depth)tex(10,gl.TEXTURE_2D,R.shT);
  const{pl,e,s}=v,L=T.tl,win=(far,back=26)=>v.dir>0?[s-back,s+far]:v.dir<0?[s-far,s+back]:[s-far*.6,s+far*.6];
  if(o.cars){const which=o.cars;for(const id in FLEET){if(id==='wheels')continue;const F=FLEET[id];if(!F.lo.n)continue;const u=use(o.depth?'carD':'car');if(o.depth)gl.uniform4fv(u.uCut,R.cut);gl.uniform4fv(u.uDent,DENT);gl.uniform4fv(u.uArch,D[id].arch);gl.uniform1f(u.uIn,D[id].inner);const dr=id===me.id&&DRU[3]>0;gl.uniform4fv(u.uDr,dr?DRU:NODOOR);const all_=()=>{if(which==='hi'){F.hi.range(0,F.hi.n);F.lo.range(0,F.farN)}else F.lo.range(0,F.lo.n)};all_();if(dr){DRU[3]=2;gl.uniform4fv(u.uDr,DRU);all_();DRU[3]=1}}const uw=use(o.depth?'wheelD':'wheel');if(o.depth)gl.uniform4fv(uw.uCut,R.cut);for(const w of FLEET.wheels)if(which==='hi'){w.hi.range(0,w.hi.n);w.lo.range(0,w.farN)}else w.lo.range(0,w.lo.n)}
  if(o.only)return;
  // roadside, nearest pieces first
  use(o.depth?'statD':'stat');gl.bindVertexArray(W3.stat.vao);const list=[];
  for(let c=0;c<CHUNKS;c++){const m=W3.mid[c];list.push([hypot(m.x-e[0],m.z-e[2]),c])}list.sort((a,b)=>a[0]-b[0]);
  const piece=(k)=>{const p=W3.stat.part.get(k);if(p&&seen(pl,...p.c,p.r))drawPart(p)};
  for(const[d,c]of list){if(d<o.stat)piece(c+'|0');if(d<min(o.stat,360))piece(c+'|1');if(d<150&&!o.depth)piece(c+'|2');if(o.cars==='hi'&&d<(Q.lite?Q.lite>1?28:55:[95,140,190][tier]))piece(c+'|4');if(o.tall&&d<o.tall)piece(c+'|3')}
  if(!o.depth&&o.boats!==false)drawPart(W3.stat.part.get('boats'));
  gl.uniform4fv(use(o.depth?'propD':'prop').uPs,PU);for(const k in PROP){const p=PROP[k],f=min(p.far,o.prop);if(o.skip&&(o.skip.includes(k)||k[0]==='~'&&o.skip.includes('walker')))continue;p.stretch(...win(f),L)}
  if(o.road){use('road');gl.bindVertexArray(W3.road.vao);const n=W3.road.per,seg=(a,b)=>{const i=max(0,floor(a/T.ds)),j=min(T.N,ceil(b/T.ds));if(j>i)gl.drawElements(gl.TRIANGLES,(j-i)*n,gl.UNSIGNED_INT,i*n*4)};
    let[a,b]=win(o.road,40);a=mod(a,L);b=mod(b,L);if(a<b)seg(a,b);else{seg(a,L);seg(0,b)}}
  if(o.near){const u=use(o.depth?'treeD':'tree');gl.uniform2f(u.uLod,o.near,0);gl.uniform3fv(u.uEye,v.eye||e);const[a,b]=win(o.near+(Q.lite>1?5:12),o.near*.5);FOREST.near.forEach((c,t)=>{if(t===TREE.grass||t===TREE.flower){if(o.grass){gl.uniform2f(u.uLod,o.grass,0);c.stretch(...win(o.grass+6,12),L);gl.uniform2f(u.uLod,o.near,0)}}else c.stretch(a,b,L)})}
  if(o.land){use('land');gl.bindVertexArray(W3.hills.vao);for(const[,c]of[...Array(CHUNKS).keys()].map(c=>[hypot(W3.mid[c].x-e[0],W3.mid[c].z-e[2]),c]).filter(q=>q[0]<o.land).sort((a,b)=>a[0]-b[0])){const m=W3.mid[c];for(const k of['b','h']){const p=W3.hills.part.get(k+c);if(p&&seen(pl,...p.c,p.r))drawPart(p)}}}
  if(o.imp){const u=use('imp');gl.uniform1fv(u.uTW,TREEW);gl.uniform2f(u.uLod,o.near||0,o.imp);gl.uniform3fv(u.uEye,v.eye||e);const f=FOREST.far;let run=-1;for(let c=0;c<=CHUNKS;c++){const m=W3.mid[c%CHUNKS],ok=c<CHUNKS&&(seen(pl,m.hx,m.hy+10,m.hz,m.hr+25)||seen(pl,m.x,m.y,m.z,75))&&hypot(m.x-e[0],m.z-e[2])<o.imp+120;if(ok&&run<0)run=c;if(!ok&&run>=0){const a=W3.first[run],b=W3.first[c];f.range(a,b-a);run=-1}}}
  if(o.mtn)drawMountains(pl,o.cars==='lo'||Q.near<60);
  if(!o.depth)tex(10,gl.TEXTURE_2D,R.shT);
  if(o.water&&W3.water.n){use('water');gl.bindVertexArray(W3.water.vao);gl.drawElements(gl.TRIANGLES,W3.water.n,gl.UNSIGNED_INT,0)}
  if(o.sky){use('sky');gl.depthMask(false);full();gl.depthMask(true)}
}
function seats(){if(!R.raw){R.raw=gl.createSampler();for(const[k,v]of[[gl.TEXTURE_COMPARE_MODE,gl.NONE],[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.samplerParameteri(R.raw,k,v);gl.bindSampler(10,R.raw)}tex(0,gl.TEXTURE_2D,W3.noise);tex(1,gl.TEXTURE_CUBE_MAP,W3.env);tex(2,gl.TEXTURE_2D_ARRAY,W3.mat.alb);tex(3,gl.TEXTURE_2D_ARRAY,W3.mat.nrm);tex(4,gl.TEXTURE_2D,R.shT);tex(5,gl.TEXTURE_2D,R.lake);tex(6,gl.TEXTURE_2D,R.wet);tex(7,gl.TEXTURE_2D_ARRAY,W3.leaf);tex(8,gl.TEXTURE_2D_ARRAY,W3.impA);tex(9,gl.TEXTURE_2D_ARRAY,W3.impN);tex(12,gl.TEXTURE_CUBE_MAP,W3.sky);tex(13,gl.TEXTURE_2D,W3.art);tex(14,gl.TEXTURE_2D,null);tex(15,gl.TEXTURE_2D,null)}
const mkView=(P,V,e,s,dir,eye)=>{const vp=M4.mul(P,V);return{vp,e,s,dir,eye,pl:planes(vp)}};

function drawCabin(){
  if(CABIN.cur.bike)return drawSaddle();
  const C=CABIN.cur,{m,d,I}=C,u=use('cabin'),B=C.basis,s=d.side,z=s[0],y=s[1]||[99,99,99,99],g=I.glow;tex(15,gl.TEXTURE_2D,W3.cab);tex(14,gl.TEXTURE_2D,R.mir);
  gl.uniform3fv(u.uBQ,B.Q);gl.uniform3fv(u.uBU,B.U);gl.uniform3fv(u.uBF,B.F);gl.uniform3fv(u.uBO,B.o);gl.uniform4f(u.uWf,d.front[0],d.front[1],I.face==='cream'?.30:1,d.roofGlass?1:0);
  const S3=s.length>2?s.slice(1):s,b=d.back||[99,99];gl.uniform4fv(u.uWs,[...(S3[0]||[99,99,99,99]),...(S3[1]||[99,99,99,99]),0,0,b[0],b[1]]);
  gl.uniform4f(u.uPl,m.yb,m.zb,m.yt,m.zt);gl.uniform4f(u.uWd,m.wb,m.wt,m.sx,m.sy[1]);gl.uniform4f(u.uSz,...m.side[0],...m.side[1]);gl.uniform4f(u.uBk,...m.back);gl.uniform4f(u.uGl,...g,I.ev?1.1:.55);const c=I.ev?[0,m.yb,m.wh[2]+.1]:clF(m).o;gl.uniform4f(u.uGp,c[0],c[1],c[2]-.04,m.sy[0]);
  for(const k of['hand','arm','watch','wheel','needle','knob','room','charm','wiper'])if(C[k])C[k].range(0,C[k].n);tex(14,gl.TEXTURE_2D,null);tex(15,gl.TEXTURE_2D,null);
}
// cam={e,f,roll,fov,s,dir}; fx={t,smear,blur,gal,head,road,mirror,rainV}
function render(cam,fx){
  targets();const sg=MAP.sight||9e9,nr=MAP.sight?max(Q.lite>1?9:15,Q.near*.58):Q.near; // in thick forest nobody sees far, so nothing is drawn far
  R.count=0;R.t=fx.t;R.mo=T.wrap?[T.ox+T.dx*cam.s,T.oz+T.dz*cam.s]:null;const wr=T.wrap&&R.wr||[0,0,0];FR.set([wr[0],wr[1],wr[2],0],168);R.tick=(R.tick||0)+1;const asp=R.w/R.h,inTun=fx.gal;
  gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);gl.clearColor(0,0,0,0);seats();
  FR[120]=fx.smear;FR[122]=1;if(fx.head)FR.set([...fx.head.p,fx.head.i,...fx.head.d,inTun],112);else FR.set([0,0,0,0,0,0,1,inTun],112);
  // 1. sun shadows around the car
  const S=TM.sun,ex=52,c0=V3.add(cam.e,cam.f,ex*.72);c0[1]=fx.road.p[1]+2;const LV=M4.view(V3.add(c0,S,190),S.map(v=>-v)),k=Q.shadow/(ex*2);
  LV[12]=round(LV[12]*k)/k;LV[13]=round(LV[13]*k)/k;const LP=M4.ortho(ex,ex,1,420),SV=M4.mul(LP,LV);
  const lt=Q.lite,sunOn=TM.shadow>.05&&inTun<.98,fs=!lt||lt===2||R.fresh>0||R.tick%3===0||!R.se||hypot(cam.e[0]-R.se[0],cam.e[2]-R.se[2])>12;if(fs){R.se=[...cam.e];FR.set(SV,32)}
  // a second, sharp shadow picture just for the cars close to you (right half of the sheet)
  const nx=17,nc=[fx.near[0],fx.near[1]+.5,fx.near[2]],NV=M4.view(V3.add(nc,S,60),S.map(v=>-v)),nk=Q.shadow/(nx*2);NV[12]=round(NV[12]*nk)/nk;NV[13]=round(NV[13]*nk)/nk;const SN=M4.mul(M4.ortho(nx,nx,1,120),NV);FR.set(SN,136);
  gl.bindFramebuffer(gl.FRAMEBUFFER,R.shF);gl.viewport(0,0,Q.shadow,Q.shadow);if(!fs){gl.enable(gl.SCISSOR_TEST);gl.scissor(Q.shadow,0,Q.shadow,Q.shadow)}gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.SCISSOR_TEST);
  if(sunOn){tex(4,gl.TEXTURE_2D,null);tex(10,gl.TEXTURE_2D,null);sendFrame(SV,cam.e);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.6,2);const v={vp:SV,e:cam.e,pl:planes(SV),s:cam.s,dir:0};R.cut=[nc[0],nc[2],13.5,1];if(fs&&lt!==2)drawWorld(v,{depth:true,cars:'lo',stat:lt?120:190,tall:lt?110:150,prop:lt?55:115,skip:['bars','stone','rock2'],near:nr+(lt?8:MAP.sight?10:20)});gl.viewport(Q.shadow,0,Q.shadow,Q.shadow);gl.polygonOffset(1.2,2);sendFrame(SN,cam.e);R.cut[3]=-1;drawWorld({vp:SN,e:cam.e,pl:planes(SN),s:cam.s,dir:0},{depth:true,cars:'lo',only:true});gl.disable(gl.POLYGON_OFFSET_FILL);tex(4,gl.TEXTURE_2D,R.shT)}
  // 2. mirror pictures: the lake on one frame, the road on the next
  const P=M4.persp(cam.fov,asp,.3,9000),V=M4.view(cam.e,cam.f,cam.roll),both=R.fresh>0;if(R.fresh)R.fresh--;
  const cy=lt===2?R.tick&3?(R.tick&3)===2?2:3:R.tick&4?3:0:lt?[0,2,1,3][R.tick&3]:fx.cabin?R.tick%3:R.tick&1?0:1,dry=lt===2||lt&&TM.wet<.62;if(dry)FR[122]=0;if((cy===0||both)&&inTun<.9&&!MAP.dry){
    const m=M4.mirror([0,1,0],0),mv=M4.mul(V,m),e=[cam.e[0],-cam.e[1],cam.e[2]],cp=clipTo(P,mv,[0,1,0],.0),v=mkView(cp,mv,e,cam.s,cam.dir,cam.e);v.pl=planes(M4.mul(P,mv));FR.set(M4.mul(P,mv),48);
    tex(5,gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,R.lakeF);gl.viewport(0,0,R.lw,R.lh);gl.clear(gl.DEPTH_BUFFER_BIT);sendFrame(v.vp,e);
    drawWorld(v,{cars:'lo',stat:lt?lt>1?0:320:700,tall:lt?lt>1?700:1500:2600,prop:lt?0:240,skip:['bars','rock','rock2','person','walker','wbrolly','stone','arrow','arrowR'],land:lt?1000:1600,imp:lt?lt>1?0:600:1500,mtn:true,sky:true});gl.bindFramebuffer(gl.FRAMEBUFFER,null);tex(5,gl.TEXTURE_2D,R.lake);gl.generateMipmap(gl.TEXTURE_2D)}
  if((cy===1||both)&&!dry){
    const n=fx.road.n,d=-V3.dot(n,fx.road.p),m=M4.mirror(n,d),mv=M4.mul(V,m),q=V3.dot(n,cam.e)+d,e=V3.add(cam.e,n,-2*q),v=mkView(clipTo(P,mv,n,d-.02),mv,e,cam.s,cam.dir,cam.e);v.pl=planes(M4.mul(P,mv));FR.set(M4.mul(P,mv),64);
    tex(6,gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,R.wetF);gl.viewport(0,0,R.lw,R.lh);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);sendFrame(v.vp,e);
    drawWorld(v,{cars:'lo',stat:lt?150:230,tall:lt?200:260,prop:lt?70:130,skip:['bars','rock','rock2','stone'],imp:lt?90:170,boats:false});gl.bindFramebuffer(gl.FRAMEBUFFER,null);tex(6,gl.TEXTURE_2D,R.wet);gl.generateMipmap(gl.TEXTURE_2D)}
  // 3. rear-view mirror
  if(fx.mirror&&(!fx.cabin&&!lt||cy===2||both)){const F=fx.back||cam.f,f=[-F[0],F[1]*.3-.03,-F[2]],e=fx.mirror,v=mkView(M4.persp(.42,-400/120,.5,4000),M4.view(e,V3.norm(f)),e,cam.s,-cam.dir||-1,e);v.pl=v.pl;gl.bindFramebuffer(gl.FRAMEBUFFER,R.mirF);gl.viewport(0,0,400,120);gl.clear(gl.DEPTH_BUFFER_BIT);const h=FR[115];FR[115]=0;sendFrame(v.vp,e);drawWorld(v,{cars:'lo',stat:lt?lt>1?90:160:300,tall:lt?lt>1?200:500:900,prop:lt?lt>1?0:60:120,skip:['bars','rock','rock2','person'],road:lt?180:260,land:lt?lt>1?160:260:420,imp:lt?lt>1?120:260:420,mtn:true,sky:true});FR[115]=h}
  // 4. the picture itself
  const v=mkView(P,V,cam.e,cam.s,cam.dir);gl.bindFramebuffer(gl.FRAMEBUFFER,Q.msaa?R.msf:R.main);gl.viewport(0,0,R.w,R.h);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);sendFrame(v.vp,cam.e);
  let CV=null;if(fx.cabin){CV=M4.mul(M4.persp(cam.fov,asp,.035,9),V);gl.depthRange(0,.02);sendFrame(CV,cam.e);drawCabin();gl.depthRange(.02,1);sendFrame(v.vp,cam.e);const u=use('car');gl.uniform4f(u.uArch,...D[CABIN.id].arch);gl.uniform1f(u.uIn,D[CABIN.id].inner);if(CABIN.cur.bike)nearBike(CV,v,cam);else{CABIN.cur.nose.range(0,1);if(SEAT&&SEAT.n){gl.depthRange(0,.02);const keep=FR.slice(88,96),t=1-inTun,lk=[.24*t,.24*t,.24*t,1,.42+.26*t,.42+.26*t,.42+.26*t,1];for(let i=0;i<8;i++)FR[88+i]*=lk[i];sendFrame(CV,cam.e);FR.set(keep,88);gl.uniform4fv(use('prop').uPs,PU);SEAT.range(0,1);gl.depthRange(.02,1);sendFrame(v.vp,cam.e)}}}
  const deep=inTun>.98&&!fx.exitNear;
  if((TM.snow||MAP.mt===6)&&!deep&&(tier||TM.snow)){tex(10,gl.TEXTURE_2D,R.shT);drawCarpet(cam)} // first, so that the road hidden under it is not painted as well
  drawWorld(v,{cars:'hi',stat:deep?320:min(sg,lt?lt>1?400:620:1000),tall:deep?0:min(sg*1.3,lt?lt>1?1300:1900:2600),prop:Q.far,road:deep?320:min(sg,lt?lt>1?600:800:1100),near:nr,grass:deep?0:Q.near*(lt?.9:.75),land:deep?0:min(sg*1.4,lt?1400:1900),imp:deep?0:min(sg,lt?lt>1?650:1000:1700),mtn:!deep,water:!deep,sky:true});
  // see-through things
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  if(skid.n){gl.bindBuffer(gl.ARRAY_BUFFER,R.kb);if(skid.dirty){gl.bufferSubData(gl.ARRAY_BUFFER,0,skid.d);skid.dirty=false}use('skid');gl.bindVertexArray(R.kv);gl.drawElements(gl.TRIANGLES,skid.n*6,gl.UNSIGNED_SHORT,0)}
  use('patch');R.patch.range(0,R.patch.n);
  if(fx.cabin&&CABIN.cur.glass&&TM.rain&&inTun<.6){const C=CABIN.cur,w=WIPE(C.m,CABIN.wipe),u=use('glass');gl.depthRange(0,.02);sendFrame(CV,cam.e);gl.uniform4f(u.uPv,w.piv[0][0],w.piv[0][1],w.piv[1][0],w.piv[1][1]);gl.uniform4f(u.uPh,CABIN.wipe%TAU,w.len,1-inTun,1.7/(TM.exp*fx.expo));tex(14,gl.TEXTURE_2D,R.ldr);gl.uniform3fv(u.uBQ,C.basis.Q);gl.uniform3fv(u.uBU,C.basis.U);C.glass.range(0,1);tex(14,gl.TEXTURE_2D,null);sendFrame(v.vp,cam.e);gl.depthRange(.02,1)}
  drawStreaks();
  drawParts(V,fx);
  const n=min(sprites.length,500);
  if(n){const d=new Float32Array(n*8);for(let i=0;i<n;i++)d.set(sprites[i],i*8);gl.bindBuffer(gl.ARRAY_BUFFER,R.sb);gl.bufferSubData(gl.ARRAY_BUFFER,0,d);const u=use('spr'),r=[V[0],V[4],V[8]],w=[V[1],V[5],V[9]];gl.uniform3fv(u.uR,r);gl.uniform3fv(u.uU,w);gl.bindVertexArray(R.sv);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n)}
  if((TM.rain||TM.snow)&&inTun<.5)drawFall(fx);
  if(fx.petal>.02&&inTun<.5){const u=use('petal');gl.uniform4f(u.uTint,...(MAP.petal||[.85,.42,.05]),1);gl.bindVertexArray(R.empty);gl.disable(gl.BLEND);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,round(260*fx.petal));gl.enable(gl.BLEND)}
  gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.depthRange(0,1);
  if(Q.msaa){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,R.msf);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,R.main);gl.blitFramebuffer(0,0,R.w,R.h,0,0,R.w,R.h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT])}
  // contact shadows, walked through the depth picture
  let u;const con=Q.cont&&inTun<.9;if(con){gl.bindFramebuffer(gl.FRAMEBUFFER,R.conF);gl.viewport(0,0,R.kw,R.kh);u=use('cont');tex(14,gl.TEXTURE_2D,R.dep);gl.uniform4f(u.uZk,P[10],P[14],fx.cabin?.02:0,0);full()}
  // 5. light shafts
  const sp=[0,1,2,3].map(i=>v.vp[i]*(cam.e[0]+S[0]*1e4)+v.vp[4+i]*(cam.e[1]+S[1]*1e4)+v.vp[8+i]*(cam.e[2]+S[2]*1e4)+v.vp[12+i]);
  gl.bindFramebuffer(gl.FRAMEBUFFER,R.volF);gl.viewport(0,0,R.vw,R.vh);
  if(Q.vol){u=use('vol');gl.uniform1f(u.uDz,fx.cabin?.02:0);tex(14,gl.TEXTURE_2D,R.dep);gl.uniform4f(u.uSS,sp[3]>0?sp[0]/sp[3]*.5+.5:0,sp[3]>0?sp[1]/sp[3]*.5+.5:0,TM.shaft,sp[3]>0?1:0);const vn=fx.beams?beamList(fx.beams):0;if(vn)gl.uniform4fv(u.uV,VLB);gl.uniform4f(u.uVn,vn,airK(),Q.vol>1?22:14,TM.fog?.85:TM.rain||TM.snow?.35:.25);full();u=use('soft');for(const[f,t]of[[R.vol2F,R.vol],[R.volF,R.vol2]]){gl.bindFramebuffer(gl.FRAMEBUFFER,f);tex(14,gl.TEXTURE_2D,t);gl.uniform2f(u.uK,1/R.vw,1/R.vh);full()}}else gl.clear(gl.COLOR_BUFFER_BIT);
  // 6. bloom: shrink the bright parts step by step, then blend back up
  u=use('down');let src=R.col,sw=R.w,sh=R.h;R.bl.forEach((b,i)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,b.fa);gl.viewport(0,0,b.w,b.h);tex(14,gl.TEXTURE_2D,src);gl.uniform3f(u.uK,1/sw,1/sh,i?0:TM.night?.55:1.15);full();src=b.a;sw=b.w;sh=b.h});
  u=use('up');let up=R.bl.at(-1).a,uw=R.bl.at(-1);for(let i=R.bl.length-2;i>=0;i--){const b=R.bl[i];gl.bindFramebuffer(gl.FRAMEBUFFER,b.fb);gl.viewport(0,0,b.w,b.h);tex(14,gl.TEXTURE_2D,up);tex(15,gl.TEXTURE_2D,b.a);gl.uniform3f(u.uK,1/uw.w,1/uw.h,.85);full();up=b.b;uw=b}
  // 7. put together, colour grade
  gl.bindFramebuffer(gl.FRAMEBUFFER,R.ldrF);gl.viewport(0,0,R.w,R.h);u=use('comp');tex(14,gl.TEXTURE_2D,R.col);tex(15,gl.TEXTURE_2D,up);tex(5,gl.TEXTURE_2D,R.vol);tex(7,gl.TEXTURE_3D,W3.lut);
  gl.uniform4f(u.uK,fx.blur,.17,TM.exp*fx.expo,(R.t*60)%97);tex(6,gl.TEXTURE_2D,R.con);gl.uniform4f(u.uG,fx.flash||0,1,con?1:0,0);gl.uniform2f(u.uAs,asp>1?1.6:1,1);full();
  if(fx.mirror&&!fx.cabin){const w=round(R.w*(asp>1?.24:.42)),h=round(w*.3),x=round(R.w*(asp>1?.545:.5)-w/2),y=R.h-h-round(R.h*(asp>1?.03:.17));gl.viewport(x,y,w,h);tex(14,gl.TEXTURE_2D,R.mir);tex(5,gl.TEXTURE_2D,R.mir);tex(15,gl.TEXTURE_2D,R.mir);gl.uniform4f(u.uK,0,0,TM.exp*fx.expo,1);gl.uniform4f(u.uG,0,0,0,0);full()}
  // 8. smooth jagged edges and send to the screen
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);u=use('fxaa');tex(14,gl.TEXTURE_2D,R.ldr);gl.uniform4f(u.uK,1/R.w,1/R.h,cv.width>R.w*1.05?.85:.35,0);full();
}

// things that are the same everywhere: materials, vehicles, programs
async function buildShared(step){
  const say=async(p,t,f)=>{await step(p,t);return f()};
  W3.noise=await say(.03,'Pathar aur mitti',noiseTexture);
  W3.mat=await say(.08,'Pathar aur mitti',materialArray);
  W3.art=await say(.24,'Boards aur truck art',()=>artSheet(MAP));W3.artOf=MAP.id;
  W3.leaf=await say(.30,'Darakht',leafArray);
  await say(.36,'Gaariyan',buildCars);
  await say(.46,'Roshni',initPrograms);R.skyN=768;
}
// one place: road, ground, buildings, trees
async function buildWorld(id,step){
  const say=async(p,t,f)=>{await step(p,t);return f()};
  MAP=MAPS[id];START=MAP.start;PLACES=MAP.places;
  if(ledger){for(const[k,o]of ledger)k?gl.deleteBuffer(o):gl.deleteVertexArray(o)}
  const ids=[...new Set([...MAP.traffic,...(D[opt.car].bike?bikeRivals(opt.car):MAP.rivals||CARS.slice(0,10)),...MAP.parked().map(p=>p[3]),opt.car,...MP.ps.map(p=>p.c)])].flatMap(id=>D[id].bike?[id,id+'_f',id+'_r']:[id]);dropCars(new Set(ids));W3.stat=W3.road=W3.water=W3.hills=W3.mtn=null;await new Promise(r=>setTimeout(r,30));
  ledger=null;const first=!W3.mat;if(first)await buildShared(step);const a=first?.5:.05,q=x=>a+(.95-a)*x;
  ledger=[];seed=11;buildTrack();placeLamps();
  if(W3.artOf!==id){await say(q(0),'Boards',()=>artSheet(MAP));W3.artOf=id}
  W3.stat=await say(q(.12),MAP.city?'Shehar aur pul':'Bazaar, pul aur tunnel',()=>MAP.build());
  await say(q(.4),'Sadak ka saman',()=>{WALK.length=0;OB.clear();brollyDraw=null;delete PROP.person;delete PROP.brolly;delete PROP.wbrolly;return buildProps()});for(const k in PROP)if(k[0]==='~')delete PROP[k];await say(q(.46),'Log aur unke kapre',()=>{lifeProps();if(W3.folkOf!==id){paintFolk();W3.folkOf=id}folkProps()});
  W3.road=buildRoad();W3.water=buildWater();
  W3.hills=await say(q(.52),'Zameen',buildHills);W3.mtn=buildMountains();
  await say(q(.72),'Darakht',buildTrees);
  {const kl=ledger;ledger=null;let i=0;for(const id of ids){if(!FLEET[id]){await step(q(.74+.16*i/ids.length),'Gaariyan');needCar(id)}i++}ledger=kl}
  const ch=T.tl/CHUNKS;W3.mid=Array.from({length:CHUNKS},(_,c)=>{const s=(c+.5)*ch,p=fr(s),h=hill(s,190);return{x:p.x,y:p.y+4,z:p.z,hx:h[0],hy:h[1]-20,hz:h[2],hr:250}});
  W3.first=Array.from({length:CHUNKS+1},(_,c)=>FOREST.far.first(c*ch));T.raw=false;R.wr=null;
  const L=ledger;ledger=null;if(!W3.impA)await say(q(.9),'Darakht',bakeTrees);ledger=L;R.fresh=2;
}
