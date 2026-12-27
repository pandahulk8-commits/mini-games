'use strict';
// Maths, random numbers and small WebGL2 helpers shared by every other file.
const {sin,cos,tan,abs,min,max,sqrt,floor,round,ceil,exp,atan2,hypot,PI,sign,pow}=Math;
const TAU=PI*2;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const mod=(a,n)=>((a%n)+n)%n;
const wrapA=a=>mod(a+PI,TAU)-PI;

let seed=11;
const rnd=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rr=(a,b)=>a+rnd()*(b-a);
const pick=a=>a[floor(rnd()*a.length)];
const hsh=(x,y)=>{let n=(Math.imul(x,374761393)+Math.imul(y,668265263))|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
function noise(x,y){
  const i=floor(x),j=floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);
  const a=hsh(i,j),b=hsh(i+1,j),c=hsh(i,j+1),d=hsh(i+1,j+1);
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;
}
function fbm(x,y,o=4){let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*noise(x,y);t+=a;a*=.5;const X=1.6*x-1.2*y;y=1.2*x+1.6*y;x=X}return s/t}

// ---------- vectors and 4x4 matrices, column major ----------
const V3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm:a=>{const l=hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]}};
const M4={
  persp(fy,asp,n,f){const t=1/tan(fy/2);return new Float32Array([t/asp,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])},
  ortho(w,h,n,f){return new Float32Array([1/w,0,0,0,0,1/h,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1])},
  view(e,f,roll=0,up=[0,1,0]){
    let r=V3.norm(V3.cross(f,up)),u=V3.cross(r,f);
    if(roll){const c=cos(roll),s=sin(roll),a=r.map((v,i)=>v*c+u[i]*s),b=u.map((v,i)=>v*c-r[i]*s);r=a;u=b}
    return new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-V3.dot(r,e),-V3.dot(u,e),V3.dot(f,e),1]);
  },
  mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
  inv(m){const b=[];const A=(i,j)=>m[j*4+i];for(let i=0;i<4;i++)b.push([A(i,0),A(i,1),A(i,2),A(i,3),+(i===0),+(i===1),+(i===2),+(i===3)]);
    for(let c=0;c<4;c++){let p=c;for(let r=c;r<4;r++)if(abs(b[r][c])>abs(b[p][c]))p=r;[b[c],b[p]]=[b[p],b[c]];const k=b[c][c];b[c]=b[c].map(v=>v/k);for(let r=0;r<4;r++)if(r!==c){const q=b[r][c];b[r]=b[r].map((v,i)=>v-q*b[c][i])}}
    const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)o[j*4+i]=b[i][4+j];return o},
  // mirror everything in the plane n.p+d=0
  mirror(n,d){const[a,b,c]=n;return new Float32Array([1-2*a*a,-2*a*b,-2*a*c,0,-2*a*b,1-2*b*b,-2*b*c,0,-2*a*c,-2*b*c,1-2*c*c,0,-2*a*d,-2*b*d,-2*c*d,1])}
};
// bend the near plane of a projection onto a world plane, so nothing below it is drawn
function clipTo(P,V,n,d){
  const e=[0,1,2].map(i=>V[i]*n[0]+V[4+i]*n[1]+V[8+i]*n[2]),w=d-(e[0]*V[12]+e[1]*V[13]+e[2]*V[14]),c=[...e,w];
  const q=[(sign(c[0])+P[8])/P[0],(sign(c[1])+P[9])/P[5],-1,(1+P[10])/P[14]],k=2/(c[0]*q[0]+c[1]*q[1]+c[2]*q[2]+c[3]*q[3]),o=new Float32Array(P);
  o[2]=c[0]*k;o[6]=c[1]*k;o[10]=c[2]*k+1;o[14]=c[3]*k;return o;
}
// is a sphere at least partly on screen?
function planes(m){const p=[];for(const[a,s]of[[0,1],[0,-1],[1,1],[1,-1]]){const q=[0,1,2,3].map(i=>m[i*4+3]+s*m[i*4+a]);const l=hypot(q[0],q[1],q[2]);p.push(q.map(v=>v/l))}return p}
const seen=(pl,x,y,z,r)=>{for(const p of pl)if(p[0]*x+p[1]*y+p[2]*z+p[3]<-r)return false;return true};

// ---------- WebGL ----------
const cv=document.getElementById('cv');
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'high-performance'});
const HDR=!!(gl&&gl.getExtension('EXT_color_buffer_float'));
if(gl){gl.getExtension('OES_texture_float_linear')}
const anisoExt=gl&&gl.getExtension('EXT_texture_filter_anisotropic');
const aniso=(t,n=4)=>{if(anisoExt)gl.texParameterf(t,anisoExt.TEXTURE_MAX_ANISOTROPY_EXT,min(n,gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))};
const FRAME_FLOATS=16*6+4*19;

function program(vs,fs,defs='',tf){
  const head='#version 300 es\n'+(HDR?'#define HDR 1\n':'')+defs+'\nprecision highp float;precision highp int;precision highp sampler2D;precision highp samplerCube;precision highp sampler2DArray;precision highp sampler2DShadow;precision highp sampler3D;\n';
  const mk=(t,src)=>{const s=gl.createShader(t);gl.shaderSource(s,head+src);gl.compileShader(s);return s};
  const p=gl.createProgram(),a=mk(gl.VERTEX_SHADER,vs),b=mk(gl.FRAGMENT_SHADER,fs);gl.attachShader(p,a);gl.attachShader(p,b);if(tf)gl.transformFeedbackVaryings(p,tf,gl.INTERLEAVED_ATTRIBS);gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)){for(const[s,src]of[[a,vs],[b,fs]])if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s)+'\n'+(head+src).split('\n').map((l,i)=>(i+1)+' '+l).join('\n'));throw new Error(gl.getProgramInfoLog(p))}
  const u={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)-1;i>=0;i--){const n=gl.getActiveUniform(p,i).name;u[n.replace('[0]','')]=gl.getUniformLocation(p,n)}
  const bi=gl.getUniformBlockIndex(p,'Fr');if(bi!==gl.INVALID_INDEX)gl.uniformBlockBinding(p,bi,0);
  gl.useProgram(p);for(const n in UNIT)if(u[n])gl.uniform1i(u[n],UNIT[n]);
  return{p,u};
}
// every texture has a fixed seat
const UNIT={uNoise:0,uEnv:1,uAlb:2,uNrm:3,uShad:4,uLake:5,uWet:6,uLeaf:7,uImpA:8,uImpN:9,uMH:10,uMN:11,uSky:12,uArt:13,uA:14,uB:15,uC:5,uD:6,uLut:7,uCab:15,uMir:14,uShadR:10};
const tex=(unit,type,t)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(type,t)};
// while a place is being built, everything made is written in the ledger, so it can be thrown away when you travel
let ledger=null;
const newVao=()=>{const v=gl.createVertexArray();if(ledger)ledger.push([0,v]);return v},newBuf=()=>{const b=gl.createBuffer();if(ledger)ledger.push([1,b]);return b};
const buf=(data,type=gl.ARRAY_BUFFER,use=gl.STATIC_DRAW)=>{const b=newBuf();gl.bindBuffer(type,b);gl.bufferData(type,data,use);return b};
function target2D(w,h,ifmt,opt={}){
  const t=gl.createTexture();tex(15,gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,opt.mips||1,ifmt,w,h);
  const f=opt.nearest?gl.NEAREST:gl.LINEAR;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,opt.mips?gl.LINEAR_MIPMAP_LINEAR:f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);
  if(!opt.wrap){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)}
  return t;
}
function frameBuf(color,depth){const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);if(color)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,color,0);if(depth)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0);return f}

// Collects triangles. Per corner: place, normal, shade, uv, colour, lamp light, then layer/rough/metal/flag.
// Corners are packed into their final 32 bytes at once, in blocks of 8192, and go to the graphics chip block by block.
// A whole city once needed 480 MB while it was being built; phones closed the game for that.
class Geo{
  constructor(){this.ch=[];this.n=0;this.lo=[1e9,1e9,1e9];this.hi=[-1e9,-1e9,-1e9];this.sets=new Map();this.use('0');this.mat(0);this.lamp=0}
  use(k){let s=this.sets.get(k);if(!s)this.sets.set(k,s=[]);this.i=s;this.fk=k.endsWith('|0')?k.slice(0,-1)+'4':null;return this}
  // small parts of a building (bars, sills, flower pots) go in a set of their own, drawn only close by
  small(f){const i=this.i,k=this.fk;let s=this.sets.get(k);if(!s)this.sets.set(k,s=[]);this.i=s;this.fk=null;f();this.i=i;this.fk=k}
  mat(layer,col=[200,200,200],rough=.8,metal=0,flag=0){this.L=layer;this.C=col;this.R=rough*255;this.M=metal*255;this.G=flag;this.A=1;return this}
  v(x,y,z,nx,ny,nz,u=0,w=0){
    const n=this.n++,q=n&8191;if(!q){const b=new ArrayBuffer(262144);this.ch.push(this.k={f:new Float32Array(b),i:new Int8Array(b),u:new Uint8Array(b)})}
    const K=this.k,f=K.f,I=K.i,U=K.u,p=q*8,o=q*32,C=this.C,L=this.lo,H=this.hi;f[p]=x;f[p+1]=y;f[p+2]=z;if(x<L[0])L[0]=x;if(x>H[0])H[0]=x;if(y<L[1])L[1]=y;if(y>H[1])H[1]=y;if(z<L[2])L[2]=z;if(z>H[2])H[2]=z;
    I[o+12]=round(nx*127);I[o+13]=round(ny*127);I[o+14]=round(nz*127);I[o+15]=round((this.A*2-1)*127);f[p+4]=u;f[p+5]=w;
    U[o+24]=clamp(C[0],0,255);U[o+25]=clamp(C[1],0,255);U[o+26]=clamp(C[2],0,255);U[o+27]=clamp(this.lamp*255,0,255);U[o+28]=this.L;U[o+29]=this.R;U[o+30]=this.M;U[o+31]=this.G;return n}
  quad(a,b,c,d){this.i.push(a,b,c,a,c,d)}
  tri(a,b,c){this.i.push(a,b,c)}
  // flat four-corner face; uv = [u0,v0,u1,v1]
  face(p,q,r,s,uv=[0,1,1,0]){
    const n=V3.norm(V3.cross(V3.sub(q,p),V3.sub(s,p)));
    this.quad(this.v(...p,...n,uv[0],uv[1]),this.v(...q,...n,uv[2],uv[1]),this.v(...r,...n,uv[2],uv[3]),this.v(...s,...n,uv[0],uv[3]));
  }
  // box in a local frame F={o,r,u,f}: x along r, y along u, z along f; uv in metres/sc
  box(F,x0,x1,y0,y1,z0,z1,sc=1,bottom=true){
    if(this.fk){const a=abs(x1-x0),b=abs(y1-y0),c=abs(z1-z0),hi=max(a,b,c),lo=min(a,b,c),mid=a+b+c-hi-lo;if(mid<.14&&hi<4.4||a*b*c<.06){this.small(()=>this.box(F,x0,x1,y0,y1,z0,z1,sc,bottom));return}}
    const P=(x,y,z)=>[F.o[0]+F.r[0]*x+F.u[0]*y+F.f[0]*z,F.o[1]+F.r[1]*x+F.u[1]*y+F.f[1]*z,F.o[2]+F.r[2]*x+F.u[2]*y+F.f[2]*z];
    const add=(n,c,uv)=>{const N=[0,1,2].map(i=>F.r[i]*n[0]+F.u[i]*n[1]+F.f[i]*n[2]);const k=c.map((p,i)=>this.v(...P(...p),...N,uv[i][0]/sc,uv[i][1]/sc));this.quad(...k)};
    const wall=(n,c)=>add(n,c,c.map(p=>[n[0]?p[2]:p[0],-p[1]]));
    wall([1,0,0],[[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]]);wall([-1,0,0],[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]]);
    wall([0,0,1],[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]]);wall([0,0,-1],[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]]);
    const flat=(n,y)=>{const c=[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]];add(n,c,c.map(p=>[p[0],p[2]]))};
    flat([0,1,0],y1);if(bottom)flat([0,-1,0],y0);
  }
  // surface of revolution around the frame's up axis; prof = [[radius,height],...]
  lathe(F,x,z,prof,seg=12,sc=1,sharp=false){
    if(this.fk){let r=0;for(const p of prof)r=max(r,p[0]);if(r<.34&&abs(prof.at(-1)[1]-prof[0][1])<1.5){this.small(()=>this.lathe(F,x,z,prof,seg,sc,sharp));return}}
    const rows=[];let acc=0;const put=(j,nr,ny)=>{const row=[];for(let i=0;i<=seg;i++){const t=i/seg*TAU,c=cos(t),s=sin(t),R=prof[j][0],lx=x+R*c,lz=z+R*s,h=prof[j][1];
        row.push(this.v(...[0,1,2].map(k=>F.o[k]+F.r[k]*lx+F.u[k]*h+F.f[k]*lz),...[0,1,2].map(k=>F.r[k]*c*nr+F.u[k]*ny+F.f[k]*s*nr),round(max(1,TAU*prof[0][0]/sc))*i/seg,-acc/sc))}return row};
    const nrm=(a,b)=>{let r=b[1]-a[1],y=a[0]-b[0];const l=hypot(r,y)||1;return[r/l,y/l]};
    if(sharp){for(let j=1;j<prof.length;j++){const n=nrm(prof[j-1],prof[j]),a=put(j-1,...n);acc+=hypot(prof[j][0]-prof[j-1][0],prof[j][1]-prof[j-1][1]);const b=put(j,...n);for(let i=0;i<seg;i++)this.quad(a[i],a[i+1],b[i+1],b[i])}return}
    for(let j=0;j<prof.length;j++){if(j)acc+=hypot(prof[j][0]-prof[j-1][0],prof[j][1]-prof[j-1][1]);rows.push(put(j,...nrm(prof[max(0,j-1)],prof[min(prof.length-1,j+1)])))}
    for(let j=1;j<rows.length;j++)for(let i=0;i<seg;i++)this.quad(rows[j-1][i],rows[j-1][i+1],rows[j][i+1],rows[j][i]);
  }
  build(){
    const{lo,hi,ch}=this;
    let total=0;for(const s of this.sets.values())total+=s.length;
    const idx=new Uint32Array(total),part=new Map();let o=0;
    for(const[k,s]of this.sets){let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9;for(let i=0;i<s.length;i++){const v=s[i],w=(v&8191)*8,f=ch[v>>13].f;idx[o+i]=v;const x=f[w],y=f[w+1],z=f[w+2];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z}
      part.set(k,{at:o*4,n:s.length,c:[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],r:hypot(x1-x0,y1-y0,z1-z0)/2});o+=s.length}
    const vao=newVao();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,newBuf());gl.bufferData(gl.ARRAY_BUFFER,max(32,this.n*32),gl.STATIC_DRAW);for(let c=0;c<ch.length;c++){gl.bufferSubData(gl.ARRAY_BUFFER,c*262144,ch[c].u,0,min(8192,this.n-c*8192)*32);if(c>4)ch[c]=null}
    [[3,gl.FLOAT,false,0],[4,gl.BYTE,true,12],[2,gl.FLOAT,false,16],[4,gl.UNSIGNED_BYTE,true,24],[4,gl.UNSIGNED_BYTE,false,28]].forEach(([n,t,z,off],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,z,32,off)});
    buf(idx,gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);
    this.ch=this.k=this.sets=null;
    return{vao,part,total,verts:this.n,lo,hi};
  }
}
const drawPart=p=>{if(p&&p.n)gl.drawElements(gl.TRIANGLES,p.n,gl.UNSIGNED_INT,p.at)};

// ---------- procedural instancing: one mesh, many copies ----------
// Each copy is a row of floats. Fixed copies are sorted by distance along the lap, so any stretch of road is one draw call.
class Copies{
  constructor(mesh,vecs,loc=5,cap=0){
    this.mesh=mesh;this.vecs=vecs;this.loc=loc;this.stride=vecs*16;this.rows=[];this.n=0;
    this.buf=newBuf();gl.bindVertexArray(mesh.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);
    if(cap){this.data=new Float32Array(cap*vecs*4);gl.bufferData(gl.ARRAY_BUFFER,this.data.byteLength,gl.DYNAMIC_DRAW)}
    for(let i=0;i<vecs;i++){gl.enableVertexAttribArray(loc+i);gl.vertexAttribDivisor(loc+i,1);gl.vertexAttribPointer(loc+i,4,gl.FLOAT,false,this.stride,i*16)}
    gl.bindVertexArray(null);this.off=0;
  }
  add(s,row){(this.rows||(this.rows=[])).push([s,row])}
  seal(){
    this.rows=this.rows||[];this.rows.sort((a,b)=>a[0]-b[0]);this.n=this.rows.length;const w=this.vecs*4,d=new Float32Array(this.n*w);this.s=new Float32Array(this.n);
    this.rows.forEach(([s,r],i)=>{this.s[i]=s;d.set(r,i*w)});gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);this.rows=null;return this;
  }
  first(s){let a=0,b=this.n;while(a<b){const m=a+b>>1;if(this.s[m]<s)a=m+1;else b=m}return a}
  range(i,n){if(n<=0)return;gl.bindVertexArray(this.mesh.vao);
    if(this.off!==i){gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);for(let k=0;k<this.vecs;k++)gl.vertexAttribPointer(this.loc+k,4,gl.FLOAT,false,this.stride,i*this.stride+k*16);this.off=i}
    if(this.mesh.quad)gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);else gl.drawElementsInstanced(gl.TRIANGLES,this.mesh.total,gl.UNSIGNED_INT,0,n);R.count+=n}
  // the copies between two places on the lap (may cross the start line)
  stretch(a,b,len){a=mod(a,len);b=mod(b,len);const i=this.first(a),j=this.first(b);if(a<=b)this.range(i,j-i);else{this.range(i,this.n-i);this.range(0,j)}}
  // moving copies: fill, send, draw
  clear(){this.n=0}
  push(row){if((this.n+1)*this.vecs*4>this.data.length)return;this.data.set(row,this.n*this.vecs*4);this.n++}
  send(){if(!this.n)return;gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,this.data,0,this.n*this.vecs*4)}
}
const R={count:0,scale:1,w:0,h:0};
