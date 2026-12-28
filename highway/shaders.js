'use strict';
// All the graphics-chip programs. Light is worked out in real (linear) brightness and only graded at the very end.
const COMMON=`
layout(std140) uniform Fr{mat4 uVP;mat4 uIVP;mat4 uSVP;mat4 uLVP;mat4 uRVP;vec4 uCam;vec4 uSun;vec4 uSunC;vec4 uSkyA;vec4 uSkyB;vec4 uFogA;vec4 uFogB;vec4 uLampC;vec4 uHeadP;vec4 uHeadD;vec4 uMisc;vec4 uTun;vec4 uRes;vec4 uX;mat4 uSVN;vec4 uSgA;vec4 uSgB;vec4 uBay;vec4 uBayC;vec4 uWr;};
uniform sampler2D uNoise;
#define TL vec3(.74,.86,1.06)
#ifdef HDR
vec4 enc(vec3 c){return vec4(min(max(vec3(0.),c),vec3(60.)),1.);}
vec3 dec(vec3 c){return c;}
#else
vec4 enc(vec3 c){return vec4(sqrt(min(max(vec3(0.),c),vec3(12.))/12.),1.);}
vec3 dec(vec3 c){return c*c*12.;}
#endif
`;
const LIGHT=COMMON+`
uniform samplerCube uEnv;uniform sampler2DShadow uShad;uniform sampler2D uShadR;
vec3 env(vec3 d,float l){return dec(textureLod(uEnv,d,l).rgb);}
vec3 fogc(vec3 d){float s=max(dot(d,uSun.xyz),0.);return mix(uFogA.rgb,uFogB.rgb,pow(s,5.)*.75);}
vec3 fog(vec3 c,vec3 P){vec3 v=P-uCam.xyz;float l=length(v),b=uFogB.w,x=b*v.y,k=abs(x)<.01?1.:(1.-exp(-x))/x;return mix(fogc(v/l),c,exp(-uFogA.w*l*k*exp(-b*max(uCam.y,0.))));}
float cloudShade(vec2 p){return mix(1.,smoothstep(.30,.58,texture(uNoise,(p+uWr.xy)*.00028+vec2(uCam.w*.0004,.1)).b),uSunC.w);}
// how far the shadow has travelled decides how soft its edge is: sharp at the foot, wide at the far end
float softy(vec3 c,float k,float m,float x0,float x1){ // place on the sheet, shadow width per depth, least width, edges of its half
  float a=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),R=k*.020+m*2.,z=0.,n=0.;
  for(int i=0;i<5;i++){float r=sqrt((float(i)+.5)/5.)*R,t=a+float(i)*2.39996;float d=textureLod(uShadR,vec2(clamp(c.x+cos(t)*r*.5,x0,x1),c.y+sin(t)*r),0.).r;if(d<c.z-.0004){z+=d;n+=1.;}}
  if(n<.5)return 1.;R=clamp((c.z-z/n)*k,m,k*.05);float s=0.;for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*R,t=a+float(i)*2.39996;s+=texture(uShad,vec3(clamp(c.x+cos(t)*r*.5,x0,x1),c.y+sin(t)*r,c.z));}return s*.125;}
float shadow(vec3 P,vec3 N){
  float k=cloudShade(P.xz);
  #ifndef NOSH
  if(uSun.w<.01)return k;
  vec4 q=uSVP*vec4(P+N*.05,1.);vec3 c=q.xyz*.5+.5;float e=max(abs(q.x),abs(q.y)),f=smoothstep(1.,.86,e);
  float t=1./uX.x,h=t*.5;
  bool soft=uX.x>1000.;float wide=mix(2.4,1.,uSun.w);
  if(uX.x<500.){if(uSkyB.y>5.5)k*=mix(.42,.62,k);}
  else if(f>0.&&soft){c.z-=.0007;float s=softy(vec3(min(c.x*.5,.5-h),c.y,c.z),.26*wide,t*1.1,0.,.5-h);k*=1.-f*uSun.w*(1.-s);}
  else if(f>0.&&uX.x<600.){c.z-=.0012;c.x=min(c.x*.5,.5-h);k*=1.-f*uSun.w*(1.-texture(uShad,c));}
  else if(f>0.){c.z-=.0007;c.x=min(c.x*.5,.5-h);float s=0.;s+=texture(uShad,c+vec3(-h,-t*.4,0.));s+=texture(uShad,c+vec3(h*.4,-t,0.));s+=texture(uShad,c+vec3(h,t*.4,0.));s+=texture(uShad,c+vec3(-h*.4,t,0.));k*=1.-f*uSun.w*(1.-s*.25);}
  #ifndef CABIN
  vec4 n=uSVN*vec4(P+N*.022,1.);if(max(abs(n.x),abs(n.y))<.985){vec3 d=n.xyz*.5+.5;d.z-=.0006;d.x=d.x*.5+.5;if(soft)return k*(1.-uSun.w*(1.-softy(d,.30*wide,t*1.1,.5+h,1.)));float s=texture(uShad,d);s+=texture(uShad,d+vec3(-h,-t*.4,0.));s+=texture(uShad,d+vec3(h*.4,-t,0.));s+=texture(uShad,d+vec3(h,t*.4,0.));s+=texture(uShad,d+vec3(-h*.4,t,0.));k*=1.-uSun.w*(1.-s*.2);}
  #endif
  #endif
  return k;}
vec3 headl(vec3 P,vec3 N){if(uHeadP.w<.01)return vec3(0.);vec3 d=P-uHeadP.xyz;float l=length(d);d/=l;vec3 q=d;q.y=q.y*2.1-uHeadD.y*1.1;float c=dot(normalize(q),uHeadD.xyz);
  return vec3(1.,.93,.80)*uHeadP.w*(smoothstep(.80,.97,c)*.35+smoothstep(.95,.995,c))*exp(-l*.018)/(1.+l*.035)*(.25+.75*max(dot(N,-d),0.));}
// physically based surface: diffuse, sharp sun highlight, surroundings by roughness
vec3 lit(vec3 alb,vec3 N,vec3 V,float ro,float me,float ao,float open,float lamp,vec3 P){
  vec3 S=uSun.xyz,H=normalize(S+V);float sh=shadow(P,N)*open,nl=max(dot(N,S),0.),nv=clamp(dot(N,V),.04,1.),nh=max(dot(N,H),0.),vh=clamp(dot(V,H),0.,1.),a=max(ro*ro,.003),a2=a*a,q=nh*nh*(a2-1.)+1.;
  vec3 F0=mix(vec3(.04),alb,me),F=F0+(1.-F0)*pow(1.-vh,5.);
  vec3 c=alb*(1.-me)*(env(N,6.5)*uSkyA.rgb*ao*open+uSunC.rgb*nl*sh+uLampC.rgb*lamp*(.55+.45*N.y)*ao+headl(P,N));
  c+=min(a2/(q*q)*.5/mix(2.*nl*nv,nl+nv,a),24.)*F*nl*uSunC.rgb*sh;
  if(ro<.82)c+=env(reflect(-V,N),ro*6.)*(F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.))*ao*open;
  return c;}
vec3 bumpy(vec3 N,vec3 W,vec2 uv,vec2 h){vec3 X=dFdx(W),Y=dFdy(W),p=cross(Y,N),q=cross(N,X);vec2 a=dFdx(uv),b=dFdy(uv);vec3 T=p*a.x+q*b.x,B=p*a.y+q*b.y;return normalize(N+(T*h.x+B*h.y)*inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12)));}
vec3 hue(float s){float h=floor(fract(s*7.31)*9.);return h<1.?vec3(.75,.74,.70):h<2.?vec3(.10,.22,.42):h<3.?vec3(.42,.06,.06):h<4.?vec3(.10,.30,.16):h<5.?vec3(.52,.40,.22):h<6.?vec3(.09,.09,.10):h<7.?vec3(.60,.34,.05):h<8.?vec3(.28,.40,.46):vec3(.40,.10,.26);}
`;
const FULL_VS=`out vec2 vP;void main(){vP=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(vP*2.-1.,1.,1.);}`;

const SH={};
// ---------- sky, painted once into a cube: layered clouds lit by marching toward the sun ----------
SH.skygen=[FULL_VS,COMMON+`
in vec2 vP;uniform mat3 uF;uniform vec4 uZen,uHor,uCl;out vec4 o; // cl: cover, thickness, stars, high cloud
float fb(vec2 p){return texture(uNoise,p).b*.56+texture(uNoise,p*3.1+.37).b*.29+texture(uNoise,p*9.3+.11).b*.15;}
float den(vec3 p){float h=(p.y-900.)/700.;if(h<0.||h>1.)return 0.;float n=fb(p.xz*.000115+vec2(.21,.63)),e=texture(uNoise,p.xz*.0021+p.y*.0009).b;float c=1.-uCl.x*.62;return max(0.,smoothstep(c-.10,c+.16,n+.10*smoothstep(.0,.25,h)-.30*h*h)-e*.34*(1.-uCl.x*.4));}
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
  vec3 d=normalize(uF*vec3(vP*2.-1.,1.));float y=max(d.y,0.),sd=max(dot(d,uSun.xyz),0.);
  vec3 c=mix(uHor.rgb,uZen.rgb,pow(y,.45));vec3 glow=uSunC.rgb/(max(uSunC.r,.001));
  c+=glow*uHor.a*(pow(sd,5.)*.35+pow(sd,40.)*.9)*(1.-y*.5);
  if(uCl.z>0.){vec2 q=d.xz/(1.+d.y)*170.;vec2 g=floor(q),f=fract(q)-.5;float r=hs(g);vec2 off=(vec2(hs(g+3.),hs(g+7.))-.5)*.6;c+=vec3(.85,.92,1.)*uCl.z*step(.93,r)*smoothstep(.13,.0,length(f-off))*pow(hs(g+11.),6.)*3.*smoothstep(0.,.25,d.y);
    float mw=fb(d.xz/(d.y+.6)*.12+.3)*exp(-pow((d.x*.5+d.z*.8+.1)*2.6,2.));c+=vec3(.05,.055,.085)*uCl.z*smoothstep(.35,.8,mw)*smoothstep(0.,.3,d.y);}
  // thin high cloud
  float hc=smoothstep(.50,.86,fb(d.xz/(d.y+.10)*vec2(.055,.13)+.7))*smoothstep(.04,.25,d.y);c=mix(c,mix(uHor.rgb*1.15,uSunC.rgb*.42,.4+.6*pow(sd,3.)),hc*uCl.w);
  if(d.y>.015){float t0=900./d.y,t1=min(1600./d.y,t0+9000.),dt=(t1-t0)/22.;float T=1.;vec3 L=vec3(0.);float ph=.35+1.5*pow(sd,8.)+.5*pow(sd,2.);
    for(int i=0;i<22;i++){vec3 p=d*(t0+dt*(float(i)+hs(gl_FragCoord.xy+float(i))));p.xz+=vec2(1700.,900.);float n=den(p);if(n>.01){float s=den(p+uSun.xyz*90.)+den(p+uSun.xyz*230.)+den(p+uSun.xyz*480.);
      float l=exp(-s*1.9)*(1.-.55*exp(-n*5.));float a=1.-exp(-n*dt*.0052*uCl.y);vec3 k=uSunC.rgb*l*ph*.62+mix(uHor.rgb,uZen.rgb*1.5,.35)*(.72+.5*(p.y-900.)/700.);L+=T*a*k;T*=1.-a;if(T<.02)break;}}
    float far=exp(-t0*.000045);L=mix(mix(uFogA.rgb,uFogB.rgb,pow(sd,5.)*.6)*(1.-T),L,far);c=c*T+L;}
  c=mix(c,mix(uFogA.rgb,uFogB.rgb,pow(sd,5.)*.75),smoothstep(.13,-.01,d.y)*.88);
  c+=(hs(gl_FragCoord.xy)-.5)*.004;o=enc(max(c,0.));}`];
SH.sky=[FULL_VS,COMMON+`in vec2 vP;uniform samplerCube uSky;out vec4 o;
void main(){vec4 h=uIVP*vec4(vP*2.-1.,1.,1.);vec3 d=normalize(h.xyz/h.w-uCam.xyz);vec3 c=dec(texture(uSky,d).rgb);float s=max(dot(d,uSun.xyz),0.);
  c+=uSunC.rgb*uX.y*(smoothstep(.99985,.99993,s)*16.+pow(s,900.)*1.6);
  if(d.y<0.)c=mix(c,vec3(.02,.05,.055)+uFogA.rgb*.3,smoothstep(0.,-.08,d.y));o=enc(c);}`];

// ---------- mountains: heights, then normals + sun shadows + hollows ----------
const MTN=`
const float SPAN=4300.;
float R0(float t){float c=cos(t)/790.,s=sin(t)/500.;return 1./sqrt(c*c+s*s)+300.;}
float G(float k){return SPAN*(.4*k+.6*k*k);}
float iG(float g){return (-.4+sqrt(.16+2.4*max(g,0.)/SPAN))/1.2;}
vec2 mpos(vec2 uv){float t=uv.x*6.2831853,r=R0(t)+G(uv.y);return r*vec2(cos(t),-sin(t));}
vec2 muv(vec2 p){float t=atan(-p.y,p.x);return vec2(fract(t/6.2831853),iG(length(p)-R0(t)));}
`;
SH.mh=[FULL_VS,MTN+`
in vec2 vP;uniform vec2 uSz;uniform float uJp;out vec4 o; // 0 Karakoram, 1 Fuji, 2 dunes, 3 low hills, 4 Alps
float hh(ivec2 p){uint n=uint(p.x)*374761393u+uint(p.y)*668265263u;n=(n^(n>>13))*1274126177u;return float((n^(n>>16))&65535u)/65535.;}
vec3 nd(vec2 x){ivec2 i=ivec2(floor(x));vec2 f=fract(x),u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.);float a=hh(i),b=hh(i+ivec2(1,0)),c=hh(i+ivec2(0,1)),d=hh(i+ivec2(1,1));
  return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y,du*(vec2(b-a,c-a)+(a-b-c+d)*u.yx));}
const mat2 m2=mat2(1.6,1.2,-1.2,1.6);
float crag(vec2 p){float s=0.,b=1.;vec2 d=vec2(0.);for(int i=0;i<11;i++){vec3 n=nd(p);d+=n.yz;s+=b*n.x/(1.+dot(d,d));b*=.5;p=m2*p;}return s;}
float ridge(vec2 p){float s=0.,a=.5,w=1.;for(int i=0;i<7;i++){float n=1.-abs(nd(p).x*2.-1.);n*=n*w;w=clamp(n*1.6,0.,1.);s+=a*n;a*=.52;p=m2*p;}return s;}
float cone(vec2 p,float cell){vec2 g=floor(p/cell);float h=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ivec2 c=ivec2(g)+ivec2(i,j);vec2 q=(vec2(c)+.5+.42*vec2(hh(c)*2.-1.,hh(c+91)*2.-1.))*cell;float d=length(p-q),t=(480.+760.*hh(c+37))-d*2.15;h=max(h,t);}return h;}
void main(){
  vec2 uv=floor(gl_FragCoord.xy)/uSz;float t=uv.x*6.2831853,g=G(uv.y);vec2 p=mpos(uv),q=p*.00046+vec2(7.3,2.9);
  float e=smoothstep(60.,1750.,g),w=nd(q*1.7).x,r=ridge(q*1.05+vec2(w*.35)),c=crag(q*3.1+3.);
  float h=22.+min(g,320.)*.55+e*(r*1480.*(.42+.80*nd(q*.7+4.).x)+c*330.)*(1.-.35*smooth_(3300.,4300.,g));
  float a1=exp(-pow(sin((t-4.25)*.5)/.17,2.)),a2=exp(-pow(sin((t-1.42)*.5)/.20,2.)),a=max(a1,a2*smoothstep(1500.,2100.,g)*.95);
  h=mix(h,22.+min(g,320.)*.38+h*.16,a2*smoothstep(3300.,1900.,g)); // the valley opens straight ahead of the start line
  float sp=cone(p+90.*vec2(nd(p*.006).x,nd(p*.006+9.).x),390.)*(a1>a2?smoothstep(150.,650.,g)*smoothstep(2500.,1300.,g):smoothstep(1500.,2100.,g)*smoothstep(3900.,3100.,g)*1.15);
  h=mix(h,max(h*.55,40.+min(g,320.)*.5+sp*(.72+.5*crag(p*.0062))),a);
  if(uJp>5.5)h=10.+min(g,320.)*.20+smoothstep(60.,2000.,g)*(ridge(q*1.5+17.)*360.*(.35+.9*nd(q*.9+8.).x)+crag(q*4.+2.)*60.);
  else if(uJp>4.5){ // red desert: flat plains with table mountains; nothing stands in the way of the road itself
    float la=abs(p.x*-.66061+p.y*.75073),near=smoothstep(520.,900.,la)*smoothstep(150.,420.,g),far=smoothstep(2500.,3100.,g),n1=nd(p*.00105+vec2(3.1,8.7)).x*.68+nd(p*.0031+5.).x*.32,n2=nd(p*.0021+vec2(11.,2.)).x*.7+nd(p*.0065).x*.3,fl=nd(p*.021).x*.012+nd(p*.05).x*.006;
    float t1=smoothstep(.585,.640,n1+fl),k1=smoothstep(.50,.60,n1),t2=smoothstep(.70,.735,n2+fl),k2=smoothstep(.60,.71,n2);
    float a=k1*52.+t1*(92.+70.*nd(p*.0007+9.).x)+smoothstep(.70,.72,n1+fl)*34.,b=k2*40.+t2*(105.+120.*nd(p*.0016+4.).x);
    h=4.+nd(p*.003).x*5.*smoothstep(300.,900.,g)+max(a,b*.9)*max(near,far)*mix(1.,1.35,far)+far*26.*ridge(q*2.1);}
  else if(uJp>3.5){vec2 c=p-vec2(-1900.,-2500.);float d=max(abs(c.x*.80+c.y*.60),abs(-c.x*.60+c.y*.80))*.62+length(c)*.42;h=mix(h,max(h*.75,1720.-d*1.55-crag(p*.0032)*150.),smoothstep(1500.,500.,length(c)));}
  else if(uJp>2.5)h=10.+min(g,320.)*.10+smoothstep(200.,2600.,g)*(ridge(q*1.1+9.)*150.*(.4+.9*nd(q*.8+6.).x)+crag(q*4.+2.)*26.);
  else if(uJp>1.5){float a=nd(p*.0042+3.).x,b=1.-abs(nd(vec2(p.x*.0051+a*1.4,p.y*.0036)).x*2.-1.);h=8.+min(g,300.)*.05+smoothstep(30.,900.,g)*(pow(b,1.6)*74.+a*46.)+smoothstep(1800.,3600.,g)*ridge(q*1.3)*150.;}
  else if(uJp>.5){ // low wooded hills and one great volcano
    h=16.+min(g,320.)*.30+smoothstep(60.,1500.,g)*(ridge(q*1.3+5.)*330.*(.4+.9*nd(q*.8+2.).x)+crag(q*4.+1.)*70.)*(1.-.4*smooth_(3300.,4300.,g));
    vec2 c=p-vec2(2770.,-2440.);float d=length(c),an=atan(c.y,c.x),gul=crag(vec2(an*5.+3.,d*.0011))*.5+crag(p*.004)*.5;
    float f=1130.*pow(max(0.,1.-d/2150.),1.95)+190.*max(0.,1.-d/2600.);f=min(f,1010.+30.*nd(p*.012).x)-gul*46.*smooth_(2100.,500.,d)*smooth_(60.,260.,d);h=mix(h,max(f,h*.35),smooth_(2350.,1500.,d));}
  h=clamp(h/3000.,0.,.9999);float v=h*255.;o=vec4(floor(v)/255.,fract(v),0.,1.);}`.replace('void main(){','float smooth_(float a,float b,float x){return smoothstep(a,b,x);}\nvoid main(){')];
SH.mn=[FULL_VS,COMMON+MTN+`
in vec2 vP;uniform sampler2D uMH;uniform vec2 uSz;out vec4 o;
float H(ivec2 p){p.x=(p.x+int(uSz.x))%int(uSz.x);p.y=clamp(p.y,0,int(uSz.y)-1);vec2 v=texelFetch(uMH,p,0).rg;return (v.x*255.+v.y)/255.*3000.;}
void main(){
  ivec2 i=ivec2(gl_FragCoord.xy);vec2 px=1./uSz,uv=vec2(i)*px;float h=H(i);vec2 p=mpos(uv);
  vec2 a=mpos(uv+vec2(px.x,0.)),b=mpos(uv-vec2(px.x,0.)),c=mpos(uv+vec2(0.,px.y)),d=mpos(uv-vec2(0.,px.y));
  vec3 X=vec3(a.x-b.x,H(i+ivec2(1,0))-H(i-ivec2(1,0)),a.y-b.y),Y=vec3(c.x-d.x,H(i+ivec2(0,1))-H(i-ivec2(0,1)),c.y-d.y),n=normalize(cross(X,Y));if(n.y<0.)n=-n;
  float av=0.;for(int k=1;k<=4;k++){int s=k*k*2;av+=H(i+ivec2(s,0))+H(i-ivec2(s,0))+H(i+ivec2(0,s))+H(i-ivec2(0,s));}av/=16.;float ao=clamp(1.-(av-h)/170.,.25,1.);
  vec3 S=uSun.xyz;float sh=1.,k=S.y/length(S.xz),t=26.;vec2 dr=normalize(S.xz);for(int j=0;j<46;j++){vec2 q=p+dr*t;vec2 u=muv(q);if(u.y>=1.||length(q)<R0(atan(-q.y,q.x)))break;float z=H(ivec2(u*uSz)),y=h+8.+k*t;sh=min(sh,clamp(.5+(y-z)/(t*.05+6.),0.,1.));if(sh<.01)break;t*=1.115;}
  o=vec4(n.xz*.5+.5,sh,ao);}`];
SH.mtn=[`layout(location=0)in vec2 aP;`+COMMON+MTN+`uniform sampler2D uMH;uniform vec2 uSz;uniform vec3 uOf;out vec3 vW;out vec2 vU;
void main(){ivec2 i=ivec2(aP)*ivec2(2,4);vec2 v=texelFetch(uMH,ivec2(i.x%int(uSz.x),min(i.y,int(uSz.y)-1)),0).rg;vec2 uv=vec2(i)/uSz,p=mpos(uv);vW=vec3(p.x,(v.x*255.+v.y)/255.*3000.,p.y)+uOf;vU=uv+.5/uSz;gl_Position=uVP*vec4(vW,1.);}`,
LIGHT+`in vec3 vW;in vec2 vU;uniform sampler2D uMN;uniform vec3 uOf;out vec4 o;
void main(){
  vec3 w0=vW-uOf;
  vec4 m=texture(uMN,vU);vec3 N=vec3(m.xy*2.-1.,0.);N=vec3(N.x,sqrt(max(1.-dot(N.xy,N.xy),.02)),N.y);float l=length(uCam.xyz-vW);
  vec4 a=texture(uNoise,w0.xz*.0068),b=texture(uNoise,vec2(w0.x*.7+w0.z*.7,w0.y*1.5)*.0055),c=texture(uNoise,w0.xz*.0011),e=texture(uNoise,vec2(w0.x-w0.z,w0.y*2.)*.021);
  N=normalize(N-vec3(a.r-.5,(b.g-.5)*.8,a.g-.5)*.62-vec3(e.r-.5,e.g-.5,e.r-.5)*.5);
  float s=1.-N.y,st=.5+.5*sin((w0.y+b.b*130.+c.b*220.)*.052);
  vec3 rock=mix(vec3(.155,.128,.105),vec3(.33,.27,.21),b.b*.65+st*.35)*(.62+.7*e.b),scree=mix(vec3(.24,.215,.18),vec3(.31,.27,.22),a.b);
  vec3 al=mix(scree,rock,smoothstep(.20,.42,s+(c.b-.5)*.3));
  al=mix(al,vec3(.055,.068,.030)*(.6+.9*a.b),smoothstep(330.,130.,w0.y+(c.b-.5)*240.)*smoothstep(.62,.36,s)*.8);
  float sn=smoothstep(720.,980.,w0.y+(b.b-.5)*260.+(N.y-.62)*430.)*smoothstep(.80,.50,s);al=mix(al,vec3(.86,.90,.96),sn);
  if(uSkyB.y>5.5){al=mix(vec3(.018,.046,.012),vec3(.070,.120,.028),b.b*.7+c.b*.3)*(.45+1.1*a.b);sn=0.;}
  else if(uSkyB.y>4.5){float ba=.5+.5*sin(w0.y*.19+c.b*5.+b.b*2.),bc=.5+.5*sin(w0.y*.071+1.3+c.b*3.);vec3 rc=mix(vec3(.42,.135,.060),vec3(.72,.33,.17),ba*.6+bc*.4)*(.62+.62*e.b),sd=mix(vec3(.385,.135,.052),vec3(.52,.245,.118),a.b);al=mix(sd,rc,smoothstep(.10,.34,s+(b.b-.5)*.2));sn=0.;}
  else if(uSkyB.y>1.5&&uSkyB.y<2.5){float rp=.5+.5*sin((w0.x*.8+w0.z*.6)*.12+c.b*30.);al=mix(vec3(.56,.35,.17),vec3(.76,.54,.31),b.b*.5+rp*.3+.2*N.y);sn=0.;}
  else if(uSkyB.y>3.5){al=mix(al,mix(vec3(.035,.075,.022),vec3(.10,.15,.045),b.b),smoothstep(520.,300.,w0.y+(c.b-.5)*200.)*smoothstep(.62,.36,s));}
  else if(uX.w>.5){float fj=uSkyB.y>2.5?0.:smoothstep(2300.,1500.,length(w0.xz-vec2(2770.,-2440.)));vec3 wd=mix(vec3(.022,.046,.022),vec3(.075,.105,.035),b.b)*(.5+1.*a.b);wd=mix(wd,vec3(.24,.05,.02),smoothstep(.66,.8,c.b*.6+a.b*.4)*.5);
    vec3 sl=mix(vec3(.085,.075,.085),vec3(.15,.125,.13),e.b);al=mix(wd,mix(mix(wd,sl,smoothstep(250.,430.,w0.y+(b.b-.5)*120.)),vec3(.88,.92,.99),smoothstep(620.,720.,w0.y+(e.b-.5)*190.+(a.b-.5)*150.)),fj);sn=0.;}
  al=mix(al,vec3(.80,.86,.94),uSkyB.x*smoothstep(.75,.25,s));
  float nl=max(dot(N,uSun.xyz),0.);vec3 C=al*(env(N,6.5)*uSkyA.rgb*m.a+uSunC.rgb*nl*m.b*mix(cloudShade(vW.xz),1.,.3))+sn*vec3(.02,.03,.05)*uSunC.b*m.a;
  C=fog(C,vW);
  float q=texture(uNoise,vec2(vU.x*9.+uCam.w*.0011,w0.y*.0016)).b*.6+texture(uNoise,vec2(vU.x*31.-uCam.w*.002,w0.y*.005)).b*.4;q=smoothstep(.47,.74,q)*smoothstep(150.,290.,w0.y)*smoothstep(680.,400.,w0.y)*uX.z*step(uSkyB.y,4.5);
  C=mix(C,mix(uFogA.rgb*1.15+uSunC.rgb*.10,fogc(normalize(vW-uCam.xyz)),.35),q);o=enc(C);}`];

// ---------- buildings, rails and every repeated prop ----------
const MESH_IN=`layout(location=0)in vec3 aP;layout(location=1)in vec4 aN;layout(location=2)in vec2 aU;layout(location=3)in vec4 aC;layout(location=4)in vec4 aM;`;
SH.stat=[MESH_IN+`
#ifdef INST
layout(location=5)in vec4 aI;layout(location=6)in vec4 aJ;
#endif
`+COMMON+`out vec3 vW,vN;out vec2 vU;out vec4 vC;flat out vec4 vM;out vec2 vL;
uniform vec4 uPs[8];
void spin(inout vec3 p,inout vec3 n,float y,float z,float a){float c=cos(a),s=sin(a);vec2 d=vec2(p.y-y,p.z-z);p.y=y+d.x*c+d.y*s;p.z=z+d.y*c-d.x*s;n.yz=vec2(n.y*c+n.z*s,n.z*c-n.y*s);} // bend forward about a joint
void side(inout vec3 p,inout vec3 n,float x,float y,float a){float c=cos(a),s=sin(a);vec2 d=vec2(p.x-x,p.y-y);p.x=x+d.x*c-d.y*s;p.y=y+d.y*c+d.x*s;n.xy=vec2(n.x*c-n.y*s,n.y*c+n.x*s);} // lift out sideways
void main(){vec3 p=aP,n=aN.xyz;vL=vec2(aC.a,0.);
  if(aM.w==7.){float k=max(length(p.xz-vec2(0.))-0.,0.);k=clamp(aP.x,0.,3.);float s=sin(uCam.w*5.-aP.x*2.6+aP.y)*.13*k;p.z+=s;n=normalize(n+vec3(cos(uCam.w*5.-aP.x*2.6+aP.y)*.33*step(.01,k),0.,0.)*sign(n.z));}
  #ifdef INST
  float c=cos(aI.w),s=sin(aI.w);vec2 sz=aJ.xy;
  if(aM.w>17.5){ // a person. Bone number in the corner's lamp value: 0 body, 1 leg, 2 skirt, 3 arm, 4 head
    int bn=int(aC.a*10.+.5);
    if(aJ.x>1.5&&aJ.x<2.5){ // posed: every joint comes from a table (0 = the passenger, 1 = the driver)
      int k=aJ.x>2.1?4:0;vec4 A=uPs[k],B=uPs[k+1],C=uPs[k+2],D=uPs[k+3];float g=p.x<0.?-1.:1.,m=bn==2?smoothstep(-.09,.09,p.x):step(0.,p.x),t=uCam.w,sd=aJ.w*40.;sz=vec2(1.,aJ.y);
      if(bn==1||bn==5||bn==2){float w=smoothstep(1.,.82,p.y);spin(p,n,.49,.016,-mix(B.x,B.y,m)*smoothstep(.55,.43,p.y));spin(p,n,.90,0.,mix(A.x,A.y,m)*w);side(p,n,.085*mix(-1.,1.,m),.90,mix(-A.z,A.w,m)*w);}
      else{
        if(bn==3){spin(p,n,1.12,-.02,mix(D.x,D.y,m)*smoothstep(1.17,1.07,p.y));spin(p,n,1.385,0.,mix(C.x,C.y,m));side(p,n,.176*g,1.385,g*mix(C.z,C.w,m));}
        else if(bn==4){float a=D.z+.06*sin(t*.7+sd),ca=cos(a),sa=sin(a);p.xz=vec2(ca*p.x+sa*p.z,ca*p.z-sa*p.x);n.xz=vec2(ca*n.x+sa*n.z,ca*n.z-sa*n.x);spin(p,n,1.50,0.,-D.w-B.z*-.55);}
        else p.z*=1.+.02*sin(t*1.5+sd)*smoothstep(1.,1.25,p.y);
        float w=bn==0?smoothstep(.84,1.04,p.y):1.;spin(p,n,.93,0.,-B.z*w);side(p,n,0.,.93,B.w*w);}
    }else{
    bool go=aJ.x>4.,wv=aJ.x>2.5&&!go;float am=go?floor(aJ.y*.5)*.1:0.,ph=aJ.x-8.,sg=p.x<0.?-1.:1.,sd=aJ.w*40.,id=1.-min(am*2.2,1.),t=uCam.w;
    sz=vec2(go||wv?1.:aJ.x,go?aJ.y-floor(aJ.y*.5)*2.:aJ.y);float th=sg*sin(ph)*am,kn=max(0.,sg*cos(ph))*am*1.35;
    if(bn==5){th*=.52;kn*=.5;bn=1;}if(bn==1){spin(p,n,.49,.016,-kn*smoothstep(.55,.43,p.y));spin(p,n,.90,0.,th*smoothstep(1.,.82,p.y));}
    else if(bn==2){float k=clamp(p.x*9.,-1.,1.)*sin(ph)*am*.62*smoothstep(.92,.40,p.y);spin(p,n,.90,0.,k);p.z*=1.+am*.55*smoothstep(.9,.2,p.y);}
    else if(bn==3){
      if(wv&&p.x>0.){side(p,n,.226,1.12,(.42+.42*sin(t*7.+sd))*smoothstep(1.17,1.07,p.y));side(p,n,.165,1.375,2.12*smoothstep(1.44,1.36,p.y));}
      else{spin(p,n,1.12,-.02,(.16+am*.75+.10*id*(1.+sin(t*.6+sd+sg)))*smoothstep(1.17,1.07,p.y));spin(p,n,1.385,0.,-th*.85+.02*sin(t*1.1+sd)*id);side(p,n,.176*sg,1.385,sg*.05*am);}}
    else if(bn==4){float a=(.42*sin(t*.41+sd)+.22*sin(t*.93+sd*1.7))*(id*.8+.2),q=(p.y-1.48)*.10*sin(t*.7+sd)*id,ca=cos(a),sa=sin(a);p.xz=vec2(ca*p.x+sa*p.z,ca*p.z-sa*p.x);n.xz=vec2(ca*n.x+sa*n.z,ca*n.z-sa*n.x);p.z+=q;}
    float br=.5+.5*sin(t*1.5+sd);if(bn==0)p.z*=1.+.018*br*smoothstep(1.0,1.25,p.y);p.x+=id*.010*sin(t*.8+sd)*smoothstep(.1,1.2,p.y);p.z+=am*.075*max(p.y-.6,0.);p.y+=abs(cos(ph))*am*.045;}}
  else if(aJ.x>4.){float am=floor(aJ.y*.5)*.1,ph=aJ.x-8.,w=sin(ph)*am;sz=vec2(1.,aJ.y-floor(aJ.y*.5)*2.);float lg=clamp(p.x*18.,-1.,1.);if(p.y<.5){float k=lg*w,L=.78-p.y;p.z-=L*sin(k);p.y+=L*(1.-cos(k))+max(0.,lg*cos(ph))*am*.16;}else if(abs(p.x)>.275&&p.y>.7&&p.y<1.2)p.z+=(1.34-p.y)*sign(p.x)*w*.8;else p.z-=am*.05*(p.y-.6);p.y+=abs(cos(ph))*am*.05;}else if(aM.w==8.&&aP.x>.2)p.y+=sin(uCam.w*7.+aJ.w*30.)*.07*(p.y-1.3)*3.;p*=vec3(sz.x,sz.y,sz.x);p=vec3(c*p.x+s*p.z,p.y,s*p.x-c*p.z)+aI.xyz;n=vec3(c*n.x+s*n.z,n.y,s*n.x-c*n.z);vL=aJ.zw;
  #endif
  vW=p;vN=n;vU=aU;vC=vec4(aC.rgb*aC.rgb,aN.w*.5+.5);vM=aM;gl_Position=uVP*vec4(p,1.);}`,
`
#ifdef DEPTH
void main(){}
#else
`+LIGHT+`in float vB;in vec3 vW,vN;in vec2 vU;in vec4 vC;flat in vec4 vM;in vec2 vL;uniform sampler2DArray uAlb,uNrm;uniform sampler2D uArt;out vec4 o;
void main(){
  int f=int(vM.w+.5);vec3 N=normalize(vN),v=uCam.xyz-vW;float l=length(v);vec3 V=v/l,al=vC.rgb,em=vec3(0.);float ro=vM.y/255.,me=vM.z/255.,ao=vC.a;if(dot(N,V)<0.)N=-N;
  vec2 dU=dFdx(vU),dV=dFdy(vU);vec3 dX=dFdx(vW),dY=dFdy(vW);
  if(f==0||f==4){if(vM.x>.5){vec3 u=vec3(vU,vM.x);
      if(l<15.&&uX.x>600.&&(vM.x<6.5||vM.x>9.5&&vM.x<11.5||vM.x==16.||vM.x==17.)){vec3 a=cross(dY,N),b=cross(N,dX),Tg=a*dU.x+b*dV.x,Bg=a*dU.y+b*dV.y;float q=inversesqrt(max(max(dot(Tg,Tg),dot(Bg,Bg)),1e-12));vec3 vt=vec3(dot(V,Tg)*q,dot(V,Bg)*q,max(dot(V,N),.18));vec2 st=-vt.xy/vt.z*.030*smoothstep(15.,6.,l)/8.;float z=1.;for(int k=0;k<8;k++){float hh=textureGrad(uAlb,u,dU,dV).a;if(hh>=z)break;z-=.125;u.xy+=st;}}
      vec4 t=textureGrad(uAlb,u,dU,dV),n=textureGrad(uNrm,u,dU,dV);al*=t.rgb*t.rgb;ro=min(ro+.1,n.z);ao*=mix(1.,n.w,.85);vec2 h=(n.xy*2.-1.)*smoothstep(130.,30.,l);if(l<130.&&uX.x>500.)N=bumpy(N,vW,vU,h);
      al*=.72+.56*texture(uNoise,vec2(vW.x+vW.z+uWr.x+uWr.y,vW.y*.7)*.043).b;}}
  else if(f==1||f==6||f==7||f==10){vec4 t=texture(uArt,vU);al*=t.rgb*t.rgb*.82;if(f==6)em=al*(.22+uLampC.a*.62);if(f==10)em=al*uLampC.a*.75;}
  else if(f==2)em=vC.rgb*(.10+uLampC.a*9.);
  else if(f==3){o=enc(vC.rgb*7.);return;}
  else if(f==5)em=vC.rgb*(uLampC.a*2.2+(vM.y<90.?.0:0.));
  else if(f==11){ // walls of windows: vM.x = style, vM.y = how it is lit, vM.z = coloured light on the wall
    int st=int(vM.x+.5);float ch=vM.y/255.,wa=vM.z/255.,near=smoothstep(140.,30.,l);
    vec2 cs=st==0?vec2(3.1,3.5):st==1?vec2(2.9,3.0):st==2?vec2(1.7,3.7):st==3?vec2(5.4,4.1):st==4?vec2(4.6,3.6):st==5?vec2(2.3,3.3):st==6?vec2(1.35,7.2):st==7?vec2(3.4,3.4):vec2(3.7,3.0);
    vec4 r=st==0?vec4(.05,.27,.95,.80):st==1?vec4(.14,.06,.86,.80):st==2?vec4(.03,.05,.97,.96):st==3?vec4(.28,.34,.72,.70):st==4?vec4(-.1,.38,1.1,.86):st==5?vec4(.28,.24,.72,.78):st==6?vec4(.20,.03,.80,.97):st==7?vec4(.20,.24,.80,.78):vec4(.12,.30,.66,.82);
    vec2 g=vU/cs,ce=floor(g),q=fract(g),w=fwidth(g)+.001,a=smoothstep(r.xy-w,r.xy+w,q)*(1.-smoothstep(r.zw-w,r.zw+w,q));float far=clamp(max(w.x,w.y)*1.6-.35,0.,1.),k=mix(a.x*a.y,(min(r.z,1.)-max(r.x,0.))*(r.w-r.y),far);
    vec2 h=fract(ce*vec2(.1031,.1130)+.37);h+=dot(h,h.yx+33.33);float h1=fract((h.x+h.y)*h.x),h2=fract((h.x+h.y)*h.y*1.7),bd=floor(vU.x/48.),fl=fract(sin(ce.y*12.9+bd*7.)*4375.5),h3=fract(h1*17.+h2*31.);
    // the wall: small tiles, panel joints, bands, streaks of dirt
    vec2 tg=st==5?vec2(4.6,13.):st==1||st==8?vec2(9.,9.):vec2(.65,.57);vec2 tq=fract(vU*tg+(st==5?vec2(.5*mod(floor(vU.y*tg.y),2.),0.):vec2(0.))),tw=fwidth(vU*tg);float jn=clamp(1.-max(tw.x,tw.y)*1.4,0.,1.);float jo=(1.-smoothstep(.0,.05+tw.x,tq.x)*smoothstep(.0,(st==5?.12:.05)+tw.y,tq.y))*jn;
    vec4 nz=texture(uNoise,vec2(vU.x*.05,vU.y*.012)),ny=texture(uNoise,vU*.021);al*=.74+.30*ny.b+.10*nz.a;al*=1.-.30*jo-.22*smoothstep(.55,.8,nz.b);
    if(st==5||st==1||st==8){float cv=fract(sin(dot(floor(vU*tg),vec2(12.9,78.2)))*437.5);al*=1.+(cv-.5)*.22*jn;}
    if(st==4){float b=smoothstep(.0,.03,q.y)*(1.-smoothstep(.26,.30,q.y));al=mix(al,al*1.35,b*(1.-far));}
    if(st==1){float b=smoothstep(.86,.90,q.y);al=mix(al,vec3(.55,.54,.51),b*(1.-far)*.8);}
    // frame, and shade where the glass sits back in the wall
    vec2 e=smoothstep(r.xy-.035,r.xy-.02,q)*(1.-smoothstep(r.zw+.02,r.zw+.035,q));float fr=max(0.,e.x*e.y-a.x*a.y)*(1.-far);al=mix(al,st==5||st==8?vec3(.62,.60,.56):al*.45,fr*(st==2?0.:.85));
    if(st==8){float ax=step(.72,q.x)*step(q.x,.96)*step(.30,q.y)*step(q.y,.50)*step(.35,h3);al=mix(al,vec3(.60,.60,.57)*(.6+.4*step(.03,abs(q.y-.40))),ax*(1.-far));}
    if(st==0||st==4){float mu=1.-smoothstep(.012,.02,abs(fract(q.x*(st==4?3.:2.))-.5));k*=1.-mu*.8*(1.-far);}
    // which rooms are lit
    float on;vec3 lt;if(ch<.15){on=step(h1,.07);lt=vec3(1.,.80,.52)*.8;}
    else if(ch<.30){on=step(h1,.12+.36*fl);lt=mix(vec3(1.,.74,.42),vec3(.74,.88,1.),step(.5,h2))*(.35+1.1*h2*h2);}
    else if(ch<.45){on=step(fl,.46)*step(h1,.93)+step(.46,fl)*step(h1,.06);lt=mix(vec3(.80,.92,1.),vec3(1.,.95,.84),fract(bd*.37))*(.75+.25*h2);}
    else if(ch<.60){on=step(h1,.55);lt=vec3(1.,.68,.34)*(.55+.45*h2);}
    else if(ch<.75){on=step(h1,.40);lt=h2<.12?vec3(.35,.55,1.)*(.7+.3*sin(uCam.w*7.+h1*40.)*sin(uCam.w*3.1+h2*9.)):mix(vec3(1.,.78,.50),vec3(.95,.97,1.),step(.72,h2))*(.45+.7*h3);}
    else if(ch<.90){on=step(h1,.66);lt=(.5+.5*cos(6.283*(fract(bd*.61+.35*step(.5,h2))+vec3(0.,.33,.67))))*(.6+.6*h3)+.08;}
    else{on=step(h1,.94);lt=mix(vec3(1.,.90,.72),vec3(.86,.94,1.),step(.5,fract(bd*.53)))*(.65+.35*h2);}
    // blinds and curtains, a ceiling light, furniture near the floor
    float wy=(q.y-r.y)/(r.w-r.y),wx=(q.x-r.x)/(r.z-r.x),cu=step(h3,.42)*step(1.-h2*.8,wy)*(1.-far);lt*=.45+.75*wy;lt=mix(lt,lt*vec3(1.1,1.02,.9)*(.55+.2*sin(wx*60.)),cu);lt*=1.-.55*step(wy,.18+.22*fract(h3*5.))*step(abs(wx-h2),.22)*(1.-far)*near;
    lt=mix(lt,vec3(.62,.58,.50)*(ch<.15?.2:ch<.9?.8:1.3),far);
    float sd=(1.-.55*smoothstep(.80,1.,wy)*(1.-far))*(1.-.3*smoothstep(.1,.0,wx)*(1.-far));vec3 gc=st==2||st==6||st==4?vC.rgb*.16+.004:vec3(.018,.026,.032);
    em=lt*k*mix(on,ch<.15?.07:.32,far)*uLampC.a*.80+al*(1.-k)*0.;
    vec3 cb=mix(vec3(.40,.38,.34),vec3(.62,.60,.56),h2);al=mix(al,mix(gc,cb,cu*.55)*sd,k);
    if(wa>.02){float hg=mod(vU.y,63.);vec3 wc=.5+.5*cos(6.283*(wa+vec3(0.,.33,.67)));em+=wc*(vC.rgb*.5+.10)*(1.-k*.7)*exp(-hg*.10)*uLampC.a*.55;}
    ro=mix(.82,.07+.10*h1*step(2.,float(st)),k*(1.-cu*.6));me=0.;ao*=mix(1.,sd,k);
    if(l<260.)N=normalize(N+vec3(h1-.5,(h2-.5)*.7,h3-.5)*.035*k*(1.-far));}
  else if(f==12){vec4 t=texture(uArt,vU);al*=t.rgb*t.rgb*.8;em=al*(.18+uLampC.a*1.12);}
  else if(f==13){vec2 u=vU;float t=uCam.w;vec3 c=.5+.5*cos(6.283*(u.x*.55+u.y*.4+t*.09+vec3(0.,.33,.67)));vec2 p=vec2(fract(u.x*1.+t*.11)-.5,u.y-.5);c=mix(c,vec3(1.),smoothstep(.26,.24,length(p*vec2(1.6,1.)))*.85);c*=.55+.45*step(.12,fract(u.y*30.));al=c*.3;em=c*c*(.55+uLampC.a*1.7);ro=.2;}
  else if(f==14){float r=.30+.70*smoothstep(-.2,.5,sin(vU.x*3.+vU.y*2.-uCam.w*2.4));vec3 c=.55+.45*cos(6.283*(vU.y*.11+vU.x*.07+uCam.w*.045+vec3(0.,.33,.67)));al=vC.rgb*.5;em=c*r*(.10+uLampC.a*4.6);}
  else if(f==15){vec3 u=vec3(vU,vM.x);vec4 t=texture(uAlb,u),n=texture(uNrm,u);al*=t.rgb*t.rgb;ro=n.z;ao*=mix(1.,n.w,.8);if(l<110.)N=bumpy(N,vW,vU,(n.xy*2.-1.)*smoothstep(110.,30.,l));em=al*uLampC.a*1.5*smoothstep(.62,.80,t.a)*step(.3,fract(sin(dot(floor(vU*2.),vec2(12.9,78.2)))*437.5));}
  else if(f==18||f==19){vec3 k=f==19?hue(vL.y):al;if(vM.x>.5){vec4 t=texture(uAlb,vec3(vU,vM.x));al=t.rgb*t.rgb*mix(vec3(1.),k,smoothstep(.60,.90,t.a));}else al=k;al*=.66;}
  else if(f==8)al=hue(vL.y);else if(f==9)al=mix(hue(vL.y),vec3(.6),.55);
  if(uSkyB.x>0.&&f!=4){float k=smoothstep(.42,.70,N.y+(texture(uNoise,(vW.xz+uWr.xy)*.31).b-.5)*.5)*uSkyB.x;al=mix(al,vec3(.82,.87,.94),k);ro=mix(ro,.8,k);me*=1.-k;em*=1.-k*.8;ao=mix(ao,1.,k*.6);}
  vec3 c;
  if(f==4){float k=vL.x;c=al*(TL*uTun.z*k*ao+headl(vW,N));vec3 R2=reflect(-V,N);c+=vec3(.74,.86,1.06)*uTun.z*k*ao*(.03+.5*pow(1.-clamp(dot(N,V),0.,1.),5.))*(1.-ro)*2.2;}
  else c=lit(al,N,V,ro,me,ao,1.,vL.x,vW);
  if(f==7)c+=al*uSunC.rgb*.25*max(-dot(N,uSun.xyz),0.);
  if(f==18||f==19)c+=al*(env(vec3(N.x,abs(N.y)*.5+.3,N.z),6.5)*uSkyA.rgb*.70+uSunC.rgb*(.12+.10*max(dot(N,normalize(vec3(-uSun.x,.4,-uSun.z))),0.))); // light thrown back up from the ground and the walls
  o=enc(fog(c+em,vW));}
#endif
`];

// ---------- ground ----------
// the floor of the jungle: wet brown soil, green growth creeping over it, fallen leaves. bare: 0 = all green, 1 = bare soil
const JFLOOR=`vec3 jfloor(vec2 wz,float bare,float l,vec4 a,vec4 b,out float soilK){
  vec3 g1=texture(uAlb,vec3(wz*.31,3.)).rgb,g2=texture(uAlb,vec3(wz*.23,2.)).rgb;g1*=g1;float gl=dot(g2*g2,vec3(.33))*4.2;
  vec3 soil=mix(vec3(.050,.030,.018),vec3(.128,.082,.050),clamp(b.b*.75+a.b*.45-.10,0.,1.))*(.45+.75*gl);
  vec3 grs=g1*mix(vec3(.46,.92,.26),vec3(1.05,1.30,.42),a.b*.7+b.b*.3);
  soilK=smoothstep(.36,.66,bare+(a.b-.5)*.75+(b.b-.5)*.45);vec3 al=mix(grs,soil,soilK);
  vec4 q=texture(uNoise,wz*.61);float nr=smoothstep(70.,12.,l),lf=smoothstep(.585,.66,q.a)*smoothstep(.30,.62,a.b+.12*b.g)*nr;
  vec3 dead=mix(vec3(.20,.092,.022),vec3(.34,.235,.050),step(.52,fract(q.r*9.3+q.g*3.1)));dead=mix(dead,vec3(.13,.16,.035),step(.78,fract(q.g*7.7)));
  return mix(al,dead*(.6+.8*q.b),lf*.72);}
`;
SH.land=[MESH_IN+COMMON+`out vec3 vW,vN,vC;out float vL;void main(){vW=aP;float e=smoothstep(1.5,9.,aU.y);vec3 a=textureLod(uNoise,(aP.xz+uWr.xy)*.031,1.).rgb,b=textureLod(uNoise,(aP.xz+uWr.xy)*.0117+.4,1.).rgb;vW.y+=((a.b-.5)*.9+(b.b-.5)*1.3)*e*.55+uSkyB.x*.10*smoothstep(0.,1.2,aU.y);vN=normalize(aN.xyz+vec3(a.r-.5,0.,a.g-.5)*.5*e);vC=aC.rgb;vL=aC.a;gl_Position=uVP*vec4(vW,1.);}`,
LIGHT+`in vec3 vW,vN,vC;in float vL;uniform sampler2DArray uAlb,uNrm;out vec4 o;
`+JFLOOR+`
void main(){
  float l=length(uCam.xyz-vW);vec3 N=normalize(vN),V=(uCam.xyz-vW)/l;vec2 wz=vW.xz+uWr.xy;vec4 b=texture(uNoise,wz*.0083),a=texture(uNoise,wz*.047);
  float s=1.-N.y,rk=smoothstep(.20,.40,s+(b.b-.5)*.35+(vC.g-.5)*.28);
  vec2 u=wz*.22,w=abs(N.x)>abs(N.z)?vec2(wz.y,-vW.y)*.105:vec2(wz.x,-vW.y)*.105;
  vec3 g1=texture(uAlb,vec3(u,3.)).rgb,g2=texture(uAlb,vec3(wz*.27,2.)).rgb,r1=texture(uAlb,vec3(w,1.)).rgb;g1*=g1;g2*=g2;r1*=r1;
  float gr=smoothstep(.42,.60,b.b*.7+a.b*.3+(vC.r-.5)*.55);
  vec3 grass=g1*mix(vec3(1.),vec3(1.7,1.25,.55),vC.b*(.4+.6*a.b))*1.15,al=mix(g2*vec3(1.05,.98,.88),grass,gr);
  // scattered fallen leaves
  al=mix(al,vec3(.42,.20,.035),smoothstep(.60,.72,texture(uNoise,wz*.61).a)*smoothstep(.5,.7,a.b)*.7*step(s,.25)*max(vC.b,vC.r*.5)*smoothstep(90.,20.,l));
  al=mix(al,r1*vec3(1.05,.95,.84),rk);float ro=.92,ao=1.;
  if(l<90.){vec4 n=mix(texture(uNrm,vec3(u,gr>.5?3.:2.)),texture(uNrm,vec3(w,1.)),rk);vec2 h=(n.xy*2.-1.)*smoothstep(90.,25.,l);vec3 T=normalize(vec3(1.,0.,0.)-N*N.x),B=cross(T,N);if(rk>.5){T=normalize(cross(vec3(0.,1.,0.),N));B=cross(T,N);}N=normalize(N+T*h.x+B*h.y);ao=n.w;ro=n.z;}
  else N=normalize(N-vec3(b.r-.5,0.,b.g-.5)*.8);
  {vec4 q=texture(uNoise,vec2(wz.x*.8+wz.y*.6,vW.y*1.6)*.019);float k=smoothstep(.12,.5,s)*smoothstep(30.,140.,l);al*=mix(1.,.45+1.1*q.b,k);N=normalize(N-vec3(q.r-.5,q.g-.5,q.r-.5)*k*1.1);}
  if(uX.w>.5){vec3 gn=g1*vec3(.70,.96,.50);al=mix(gn*(.8+.5*a.b),r1*vec3(.9,.92,.9),rk);float pv=vC.b*(1.-smoothstep(.10,.3,s));vec3 cc=texture(uAlb,vec3(wz*.16,5.)).rgb;cc*=cc;al=mix(al,cc*.62,pv);ro=mix(ro,.62-.25*uSkyB.a,pv);al=mix(al,vec3(.78,.42,.52),smoothstep(.62,.74,texture(uNoise,wz*.61).a)*smoothstep(.45,.7,a.b)*.6*vC.b*smoothstep(70.,15.,l)*uTun.w*0.);}
  if(uSkyB.y>1.5&&uSkyB.y<2.5){vec2 q=wz*.05;float rp=.5+.5*sin((wz.x*.8+wz.y*.6)*2.6+b.b*26.+a.b*7.);vec3 sd=mix(vec3(.56,.35,.17),vec3(.74,.52,.29),b.b*.6+rp*.35);float pv=vC.b*step(.5,vC.b)*(1.-smoothstep(.10,.3,s));al=mix(sd*(.85+.3*a.b),al,pv*.75);ro=.93;N=normalize(N+vec3(.8,0.,.6)*cos((wz.x*.8+wz.y*.6)*2.6+b.b*26.+a.b*7.)*.10*smoothstep(70.,10.,l)*(1.-pv));}
  if(uSkyB.y>5.5){float sk;al=jfloor(wz,vC.r,l,a,b,sk);vec3 ms=mix(vec3(.05,.085,.022),vec3(.10,.12,.05),a.b);al=mix(al,mix(r1*vec3(.42,.42,.36),ms,smoothstep(.40,.62,a.b*.6+b.b*.4+N.y*.25)),rk);ro=mix(.94,.80,sk);}
  else if(uSkyB.y>4.5){float gl=dot(g2,vec3(.33))*4.2,rl=dot(r1,vec3(.33))*3.6,ba=.5+.5*sin(vW.y*1.9+b.b*7.+a.b*2.),dk=smoothstep(.52,.74,a.b*.6+b.b*.5);vec3 sd=mix(vec3(.385,.135,.052),vec3(.55,.255,.120),clamp(b.b*.9+a.b*.35-.12,0.,1.));sd=mix(sd,vec3(.27,.145,.080),dk*.55*vC.r)*mix(1.,.62+.42*gl,smoothstep(120.,8.,l));
    vec3 rc=mix(vec3(.44,.150,.066),vec3(.74,.36,.19),ba)*(.55+.50*rl);al=mix(sd,rc,smoothstep(.16,.36,s+(a.b-.5)*.2));ro=.94;}
  if(uSkyB.x>0.){float k=smoothstep(.30,.62,N.y*1.1-.35+(a.b-.5)*.7)*uSkyB.x;al=mix(al,vec3(.80,.86,.94)*(.9+.18*b.b),k);ro=mix(ro,.78,k);ao=mix(ao,1.,k*.5);}
  float wt=uSkyB.y>4.5?0.:smoothstep(1.7,.25,vW.y);al*=mix(1.,.38,max(wt,uSkyB.a*.45));ro=mix(ro,.32,max(wt*.8,uSkyB.a*.25));
  al*=.75+.5*b.b;o=enc(fog(lit(al,N,V,ro,0.,ao*mix(.8,1.,smoothstep(0.,.3,N.y)),1.,vL,vW),vW));}`];

// ---------- the road: worn tarmac, paint, puddles and a true mirror image ----------
SH.road=[`
#ifdef CARPET
layout(location=0)in vec2 aG;
#else
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aR;layout(location=3)in vec2 aL;
#endif
`+COMMON+`out vec3 vW,vN;out vec4 vR;out float vL;
#ifdef CARPET
// a fine grid laid on the road near you, pushed up and down by a height picture: soft snow with ruts pressed into it
uniform vec4 uFa[20],uFb[20];uniform vec4 uGs; // place + bank, right + slope + lamp; first s, step
float rise(float d,float s,vec2 w){if(uSkyB.y>5.5){float n=textureLod(uNoise,w*.42,0.).b,m=textureLod(uNoise,w*.085,1.).b,dw=d+(.42*sin(6.2832*9.*s/uMisc.y+1.)+.26*sin(6.2832*23.*s/uMisc.y)),a=abs(dw);return max(.002,.074+(n-.5)*.055+(m-.5)*.055+.030*exp(-pow(dw/.45,2.))-.095*exp(-pow((a-.92)/.27,2.))+.030*exp(-pow((a-1.38)/.20,2.))+.050*smoothstep(3.2,5.6,a));}float dr=abs(d-2.6)<abs(d+2.6)?d-2.6:d+2.6,r=exp(-pow((abs(dr)-.80)/.26,2.)),e=exp(-pow((abs(dr)-.80)/.55,2.)),n=textureLod(uNoise,w*.42,0.).b,m=textureLod(uNoise,w*.085,1.).b;return (.055+.075*smoothstep(4.4,6.2,abs(d))+(n-.5)*.055+(m-.5)*.07+.035*(e-r)-.075*r)*uSkyB.x;}
void main(){float i=clamp(aG.x,0.,18.999),f=fract(i);int k=int(i);vec4 a=mix(uFa[k],uFa[k+1],f),b=mix(uFb[k],uFb[k+1],f);vec2 r=normalize(b.xy);float d=aG.y,s=uGs.x+aG.x*uGs.y;vec3 p=vec3(a.x+r.x*d,a.y+a.w*d,a.z+r.y*d);float fd=smoothstep(0.,1.5,aG.x)*smoothstep(19.,13.,aG.x)*smoothstep(6.42,6.2,abs(d)),e=.10;float h=rise(d,s,p.xz),hx=rise(d+e,s,p.xz+r*e),hz=rise(d,s+e,p.xz+vec2(r.y,-r.x)*e);
  vec3 up=normalize(vec3(-a.w*r.x,1.,-a.w*r.y));vN=normalize(up-vec3(r.x,0.,r.y)*(hx-h)/e*fd-vec3(r.y,0.,-r.x)*(hz-h)/e*fd);p.y+=h*fd+.004-.03*(1.-fd);vW=p;vR=vec4(d,s,r);vL=b.w;gl_Position=uVP*vec4(p,1.);}
#else
void main(){vW=aP;vN=aN;vR=aR;vL=aL.x;gl_Position=uVP*vec4(aP,1.);}
#endif
`,
LIGHT+`in vec3 vW,vN;in vec4 vR;in float vL;uniform sampler2DArray uAlb,uNrm;uniform sampler2D uWet;out vec4 o;
`+JFLOOR+`
float dash(float x){return floor(x/12.)*5.+min(mod(x,12.),5.);}
float band(float x,float w,float f){return 1.-smoothstep(w,w+f,abs(x));}
void main(){
  vec2 wz=vW.xz+uWr.xy;float d=vR.x,s=vR.y,sw=s+uWr.z,blur=uMisc.x;vec3 v=uCam.xyz-vW;float l=length(v);vec3 V=v/l;float st=1./(1.+blur*7.),fw=fwidth(d)*1.2+.012,near=smoothstep(45.,5.,l);
  vec4 n2=texture(uNoise,wz*.037),n3=texture(uNoise,wz*.0083+.31),n1=texture(uNoise,vec2(d*.31,s*.31*st));
  vec3 u=vec3(d*.72,s*.72*st,15.);vec4 t=texture(uAlb,u),n=texture(uNrm,u);
  float track=exp(-pow((abs(abs(d)-3.1)-.86)/.36,2.));
  vec3 al=mix(vec3(.062,.062,.063),t.rgb*t.rgb*.92,.45*near+.1)*(.62+.45*n1.b+.45*n3.b)*(1.-.22*track);
  float pt=smoothstep(.70,.715,texture(uNoise,vec2(d*.021+.13,sw*.0047)).b);al*=1.-.34*pt;
  float ck=abs(d-1.9-(n2.b-.5)*3.2-(texture(uNoise,vec2(sw*.013,.37)).b-.5)*5.);al*=1.-.65*band(ck,.022,fw)*smoothstep(.45,.6,n3.b)*near;
  float b=max(fwidth(s)*.7,blur*.5+.03),wear=.42+.58*smoothstep(.22,.55,n1.b+(t.a-.5)*.6);
  float ye=max(band(d-.11,.05,fw)*step(.5,1.),band(d+.11,.05,fw)*(dash(s+b)-dash(s-b))/(2.*b))*wear,mk=band(abs(d)-5.75,.07,fw)*wear;
  float ms=mod(s,uMisc.y),q=min(ms,uMisc.y-ms);if(q<1.6)mk=mix(mk,step(.5,fract((floor(d/.8)+floor((ms<100.?ms+1.6:ms-uMisc.y+1.6)/.8))*.5)),1.-smoothstep(1.56,1.6,q));
  al=mix(al,vec3(.64,.63,.58),mk*.92);
  // crossings at the traffic lights, and the line to stop at on your own side of the road
  vec4 za=s-uSgA,zb=vec4(s-uSgB.xyz,999.),zc=abs(za),zd=abs(zb);float z=min(min(min(zc.x,zc.y),min(zc.z,zc.w)),min(zd.x,min(zd.y,zd.z)));
  if(z<5.2&&z>3.6){vec4 q1=step(abs(zc-z),vec4(.001))*za,q2=step(abs(zd-z),vec4(.001))*zb;float sd=dot(q1,vec4(1.))+dot(q2,vec4(1.));if(sd*d*uSgB.w<0.)al=mix(al,vec3(.66,.66,.63),band(z-4.45,.20,b)*step(abs(d),5.72)*step(.16,abs(d))*wear);}
  if(uX.w>.5&&uSkyB.z<.5){ye=band(d,.075,fw)*(dash(s+b)-dash(s-b))/(2.*b)*wear;if(z<2.6)al=mix(al,vec3(.66,.66,.63),band(mod(d+.45,.9)-.45,.225,fw)*(1.-smoothstep(1.9,1.94+blur,z))*step(abs(d),5.7)*wear*.95);if(z<2.6)ye=0.;al=mix(al,vec3(.66,.66,.63),ye*.92);}
  else{{if(z<2.6){al=mix(al,vec3(.66,.66,.63),band(mod(d+.45,.9)-.45,.225,fw)*(1.-smoothstep(1.9,1.94+blur,z))*step(abs(d),5.7)*wear*.95);ye=0.;}}al=mix(al,vec3(.72,.42,.035),ye*.9);}
  float dst=smoothstep(5.7,6.4,abs(d))*(.5+.5*n2.b);al=mix(al,vec3(.16,.13,.10),dst*.6);float mudw=0.,jsk=1.;
  if(uSkyB.y>5.5){ // no tarmac here: a trail of mud with two ruts, grass down the middle and closing in from both sides
    mk=0.;vec4 ga=texture(uNoise,wz*.047),gb=texture(uNoise,wz*.0083);float dw=d+(.42*sin(6.2832*9.*s/uMisc.y+1.)+.26*sin(6.2832*23.*s/uMisc.y)),ad=abs(dw),rut2=exp(-pow((ad-.92)/.30,2.)),mid=exp(-pow(dw/.40,2.)),bare=1.-smoothstep(2.0,3.9,ad+(gb.b-.5)*1.6+(ga.b-.5)*1.4);
    bare=clamp(mix(bare*1.05,.16,mid*.80*smoothstep(.36,.62,gb.b*.5+ga.b*.6))+rut2*.5,0.,1.15);float sk;al=jfloor(wz,bare,l,ga,gb,sk);al*=1.-.34*rut2*sk;mudw=sk*(.040+.150*rut2)-.10*(1.-sk);jsk=sk;
    n=texture(uNrm,vec3(wz*.23,2.));t.a=.5;track=0.;}
  float tun=smoothstep(uTun.x-1.,uTun.x+7.,s)*smoothstep(uTun.y+1.,uTun.y-7.,s),open=1.-tun;
  // rain water gathers in the low places
  float lv=uSkyB.a;if(uSkyB.y>5.5)lv*=.42;float w=n3.b*.60+n2.b*.42+track*.06-mk*.05-t.a*.06*near+mudw;float wet=smoothstep(.74-lv*.42,.80-lv*.30,w)*(1.-tun*.35),damp=clamp(mix(lv*1.15,max(lv*.6,.62),tun),0.,1.);
  if(uSkyB.y>5.5)damp=min(uSkyB.a,1.)*mix(.12,.50,jsk);
  float rain=uTun.w*(1.-uSkyB.x)*open;float ro=mix(mix(.88,mix(.58,.30,rain),damp)-.08*(1.-n.w),.05,wet);al*=mix(1.,mix(.44,.26,rain),max(wet,damp*mix(.55,.95,rain)));
  float snw=uSkyB.x*open,rut=0.;if(snw>0.){float dr=abs(d-2.6)<abs(d+2.6)?d-2.6:d+2.6;rut=exp(-pow((abs(dr)-.80)/.30,2.));float lay=clamp(1.25-rut*.95-.35*exp(-pow(dr/1.6,2.))+(n2.b-.5)*1.1+(t.a-.5)*.5+smoothstep(4.6,5.8,abs(d))*.8,0.,1.)*snw;lay=smoothstep(.30,.62,lay);al=mix(al*.62,vec3(.80,.85,.92)*(.88+.2*n1.a),lay);ro=mix(ro,.72,lay);wet*=1.-lay;damp*=1.-lay*.7;mk*=1.-lay;}
  vec2 h=(n.xy*2.-1.)*near*(1.-wet)*(uSkyB.y>5.5?mix(.30,.62,jsk):.38);vec3 R3=vec3(vR.z,0.,vR.w),F3=vec3(vR.w,0.,-vR.z);vec3 N=normalize(normalize(vN)+R3*h.x+F3*h.y+vec3(n2.r-.5,0.,n2.g-.5)*.03);
  if(uTun.w>0.){vec2 rp=(texture(uNoise,wz*.9+uCam.w*vec2(.9,.7)).rg-.5)+(texture(uNoise,wz*1.3-uCam.w*vec2(.8,1.1)).rg-.5);N=normalize(N+vec3(rp.x,0.,rp.y)*.10*uTun.w*wet*near);
    if(l<26.&&uSkyB.x<.5){vec2 rg=vec2(0.);for(int k=0;k<3;k++){vec2 q=wz*(k==0?2.3:k==1?3.7:5.9)+float(k)*3.7,c=floor(q);vec3 r3=fract(sin(vec3(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3)),dot(c,vec2(419.2,371.9))))*43758.5453);float ph=fract(uCam.w*(1.1+r3.z*.7)+r3.x);vec2 e=fract(q)-.5-(r3.xy-.5)*.4;float dd=length(e),wv=sin((dd-ph*.55)*44.)*exp(-abs(dd-ph*.55)*16.)*(1.-ph)*smoothstep(.5,.3,dd);rg+=e/max(dd,.02)*wv;}N=normalize(N+vec3(rg.x,0.,rg.y)*(.10+.42*wet)*uTun.w*smoothstep(26.,8.,l)*open);}}
  float sh=shadow(vW,vec3(0.,1.,0.))*open,nl=max(dot(N,uSun.xyz),0.),nv=clamp(dot(N,V),.02,1.);
  vec3 c=al*(env(N,6.5)*uSkyA.rgb*open+uSunC.rgb*nl*sh+uLampC.rgb*vL*open+headl(vW,N)*1.25+TL*uTun.z*tun*(.90+.10*cos(6.2832*(s-uTun.x)/6.))*(.75+.55*smoothstep(1.5,6.5,abs(d))));
  vec3 H=normalize(uSun.xyz+V);float nh=max(dot(N,H),0.),a=max(ro*ro,.004),a2=a*a,g=nh*nh*(a2-1.)+1.,F=.03+.97*pow(1.-nv,5.);
  c+=min(a2/(g*g)*.25/max(nl+nv*.6,.10),20.)*F*nl*uSunC.rgb*sh*mix(.5,1.,wet);
  // mirror picture of the cars, lamps and roadside, drawn from under the road
  vec3 R=reflect(-V,N);R.y=abs(R.y)+.01;R=normalize(R);vec3 E=env(R,mix(3.6,.8,wet))*open;
  float side=dot(normalize(R.xz),vR.zw);E=mix(E,uFogA.rgb*.12+vec3(.02,.024,.012)*uSkyA.w,smoothstep(.10,.6,side)*smoothstep(.55,.1,R.y)*.8);
  vec4 p=uRVP*vec4(vW,1.);vec2 uv=p.xy/p.w*.5+.5+N.xz*vec2(.10,.16)*(1.-wet*.6);float rr=max(rain,tun*.85);float sm=(1.-wet)*mix(.035,.060,rr)+.004+.010*rr;
  vec4 M=vec4(0.);if(uMisc.z>0.)M=textureLod(uWet,uv,mix(3.2,.0,wet))*.4+textureLod(uWet,uv+vec2(0.,sm),mix(3.6,.6,wet))*.35+textureLod(uWet,uv-vec2(0.,sm*1.4),mix(3.8,1.,wet))*.25;
  if(rr>.05&&uMisc.z>0.){vec4 X=vec4(0.);float ws=0.;for(int k=1;k<5;k++){float f=float(k);vec4 m=textureLod(uWet,uv+vec2((n1.a-.5)*.012*f,sm*(1.2+f*f*.42)),2.2+f*.35+tun*.9);float w=(1.+dot(dec(m.rgb),vec3(.5)))/f;X+=m*w;ws+=w;}M=mix(M,max(M,X/ws),rr*.75);}
  float ok=smoothstep(130.,60.,l)*step(0.,uv.y)*uMisc.z;E=mix(E,dec(M.rgb)/max(M.a,.02),clamp(M.a,0.,1.)*ok);
  c+=E*F*mix(.10+mix(.45,.95,rr)*damp,1.05,wet);if(snw>0.)c+=(vec3(.05,.10,.17)*(uSunC.rgb*(.10+.18*clamp(.55-nl,0.,1.))*mix(.5,1.,sh)+uSkyA.rgb*.05*uSkyA.w)+vec3(.16,.13,.09)*uLampC.rgb*vL*.10)*snw;
  if(uBayC.w!=0.){float bs=mod(s-uBay.x+uMisc.y*.5,uMisc.y)-uMisc.y*.5,e=max(abs(bs)-uBay.y,abs(d-uBay.z)-uBay.w),aa=fw*1.5,rim=(1.-smoothstep(.15,.15+aa,abs(e+.12)))*step(e,.3),pul=.75+.25*sin(uCam.w*4.);
    float hat=step(e,-.24)*(.26+.42*smoothstep(.46,.54,abs(fract((bs+(d-uBay.z))*.42-uCam.w*.35)-.5)*2.));
    float ts=bs*uBayC.w,dl=d-uBay.z*.62,ar=0.;if(ts>-78.&&ts<-7.5&&abs(dl)<.95){float q=fract((ts+abs(dl)*1.05)/7.8-uCam.w*.9);ar=smoothstep(0.,.03,q)*(1.-smoothstep(.15,.18,q))*(1.-smoothstep(.80,.95,abs(dl)))*smoothstep(-78.,-52.,ts)*smoothstep(12.,19.,l)*.85;}
    float k=clamp(max(max(rim*pul,hat),ar),0.,1.);c=mix(c,uBayC.rgb*(.8+.5*rim)*(1.+uSunC.r*max(uSun.y,0.)*.17),k);}
  o=enc(fog(c,vW));}`];

// ---------- lake ----------
SH.water=[`layout(location=0)in vec4 aP;`+COMMON+`out vec3 vW;out float vD;void main(){vW=aP.xyz;vD=aP.w;gl_Position=uVP*vec4(aP.xyz,1.);}`,
LIGHT+`in vec3 vW;in float vD;uniform sampler2D uLake;out vec4 o;
void main(){
  vec3 v=uCam.xyz-vW;float l=length(v);vec3 V=v/l;vec2 p=vW.xz;float t=uCam.w;
  vec2 a=texture(uNoise,p*.017+vec2(t*.009,t*.005)).rg-.5,b=texture(uNoise,p*.071-vec2(t*.015,t*.018)).rg-.5,c=texture(uNoise,p*.27+vec2(t*.045,-t*.03)).rg-.5;
  float calm=texture(uNoise,p*.0037+t*.0011).b,f=mix(.07,.24,calm)+uTun.w*.12;vec2 n=(a*1.+b*.9*smoothstep(700.,60.,l)+c*.7*smoothstep(150.,8.,l))*f;
  vec3 N=normalize(vec3(-n.x,1.,-n.y));float nv=clamp(dot(N,V),.02,1.),F=.02+.98*pow(1.-nv,5.);
  vec3 R=reflect(-V,N);R.y=abs(R.y)+.01;R=normalize(R);
  vec4 q=uLVP*vec4(vW,1.);vec2 uv=q.xy/q.w*.5+.5-N.xz*vec2(.55,.9)*clamp(28./l+.10,.1,.42);
  vec3 E=dec(textureLod(uLake,clamp(uv,.002,.998),clamp(f*5.,0.,2.5)).rgb);
  float jpw=uX.w;float sh=shadow(vW,vec3(0.,1.,0.));vec3 day=(env(vec3(0.,1.,0.),6.5)*uSkyA.rgb+uSunC.rgb*max(uSun.y,.12)*sh*1.2);
  // glacier-fed water: turquoise near the shore, deep teal in the middle
  vec3 deep=mix(vec3(.004,.115,.135),vec3(.030,.40,.40),exp(-vD*.05))*day*.72;deep=mix(deep,mix(vec3(.004,.040,.075),vec3(.012,.12,.15),exp(-vD*.05))*day*.7,jpw);deep=mix(vec3(.20,.19,.15)*day*.6,deep,smoothstep(.0,1.8,vD));
  vec3 C=mix(deep,E,clamp(F*.80,0.,1.));
  C+=uSunC.rgb*sh*pow(max(dot(R,uSun.xyz),0.),mix(1600.,260.,f*3.))*5.;
  float fm=smoothstep(2.2,.2,vD+(texture(uNoise,p*.13+t*.012).b-.5)*3.)*smoothstep(.42,.6,texture(uNoise,p*.55-t*.02).b);C=mix(C,day*.8,fm*.55);
  C+=vec3(.02,.12,.12)*uLampC.a*0.;o=enc(fog(C,vW));}`];

// ---------- trees ----------
const TREE_IN=MESH_IN+`layout(location=5)in vec4 aI;layout(location=6)in vec4 aJ;layout(location=7)in vec4 aK;`;
SH.tree=[TREE_IN+COMMON+`uniform vec2 uLod;uniform vec3 uEye;out vec3 vW,vN;out vec2 vU;out vec4 vC;flat out vec4 vM;out float vL;
void main(){
  #ifdef BAKE
  vW=aP;vN=aN.xyz;vU=aU;vM=aM;vL=0.;vC=vec4(aM.w==1.?vec3(.62):aC.rgb*aC.rgb*2.,aN.w*.5+.5);gl_Position=uVP*vec4(aP,1.);return;
  #endif
  float dist=distance(aI.xyz,uEye);if(dist>uLod.x){gl_Position=vec4(2.,2.,2.,1.);return;}
  float c=cos(aI.w),s=sin(aI.w);vec3 p=aP*vec3(aJ.y,1.,aJ.y)*aJ.x;p=vec3(c*p.x+s*p.z,p.y,s*p.x-c*p.z);
  float gu=.45+.55*sin(uCam.w*.42+aI.x*.021+aI.z*.017)+.45*(1.-uSkyA.w)*uLampC.a*0.+uTun.w*.45,w=(aK.w==4.||aK.w==5.||aK.w==12.||aK.w==15.)?aP.y*aP.y*(.18+aJ.x*.9):aP.y*aP.y*aJ.x;p.xz+=(vec2(.8,.6)*gu*1.1+vec2(sin(uCam.w*1.55+aJ.w),cos(uCam.w*1.25+aJ.w*1.7))*(.6+.6*gu))*.026*w;if(aM.w==1.)p+=vec3(sin(uCam.w*3.4+aP.x*19.+aJ.w),sin(uCam.w*2.9+aP.y*23.),cos(uCam.w*3.1+aP.z*21.))*(.012+.022*gu)*min(1.,aJ.x*.6);
  vec3 n=vec3(c*aN.x+s*aN.z,aN.y,s*aN.x-c*aN.z);vW=p+aI.xyz;vN=n;vU=aU;vM=aM;vL=aJ.z;vC=vec4(aM.w==1.?aK.rgb*(.82+.36*fract(aP.x*37.+aP.z*53.)):aC.rgb*aC.rgb,aN.w*.5+.5);gl_Position=uVP*vec4(vW,1.);}`,
`uniform sampler2DArray uLeaf;in vec2 vU;flat in vec4 vM;
#ifdef DEPTH
void main(){if(vM.w==1.&&texture(uLeaf,vec3(vU,vM.x)).a<.4)discard;}
#else
`+LIGHT+`in vec3 vW,vN;in vec4 vC;in float vL;layout(location=0)out vec4 o;
#ifdef BAKE
layout(location=1)out vec4 o2;
#endif
void main(){
  vec3 al=vC.rgb,N=normalize(vN),V=normalize(uCam.xyz-vW);float a=1.;
  float snk=uSkyB.x*smoothstep(.05,.75,normalize(vN).y*.75+vC.a*.55-.25);
  if(vM.w==1.){vec4 t=texture(uLeaf,vec3(vU,vM.x));a=t.a;vec2 k=fwidth(vU)*512.;float lod=max(0.,log2(max(k.x,k.y)));a*=1.+lod*.13;
    #ifndef BAKE
    a*=smoothstep(.02,.34,abs(dot(normalize(cross(dFdx(vW),dFdy(vW))),V)));
    #endif
    if(a<.42)discard;vec3 q=t.rgb/max(t.a,.02);al*=q*q*1.55;}
  else{vec4 b=texture(uNoise,vU*vec2(.11,.035));al*=.42+1.15*b.b*b.b+.35*b.a;N=normalize(N+vec3(b.r-.5,0.,b.g-.5)*1.2);}
  al=mix(al,vec3(.80,.86,.94),snk*.92);
  #ifdef BAKE
  o=vec4(sqrt(al*(.35+.65*vC.a)),1.);o2=vec4(N*.5+.5,1.);
  #else
  float sh=shadow(vW,N),nl=max(dot(N,uSun.xyz),0.),th=pow(max(dot(-V,uSun.xyz),0.),2.)*.7+.25;
  float bk=pow(clamp(dot(-V,normalize(uSun.xyz+N*.28)),0.,1.),3.);vec3 thru=vec3(0.);if(vM.w==1.){float thin=.35+.65*vC.a;vec3 tint=pow(max(al,vec3(.002)),vec3(.62))*vec3(1.05,1.12,.62);thru=tint*(bk*1.25+.16*max(dot(-N,uSun.xyz),0.)+.05)*thin;}
  vec3 c=al*(env(N,6.5)*uSkyA.rgb*vC.a*mix(.75,1.1,vC.a)+uSunC.rgb*sh*(nl*mix(.35,1.,vC.a)*.92+al*th*vC.a*.5*vM.w+.05)+uLampC.rgb*vL*.8*(.4+.6*vC.a)+headl(vW,N))+thru*(uSunC.rgb*mix(.35,1.,sh)*.62+uLampC.rgb*vL*.16);
  o=enc(fog(c,vW));
  #endif
}
#endif
`];
SH.imp=[`layout(location=0)in vec2 aQ;layout(location=5)in vec4 aI;layout(location=6)in vec4 aJ;layout(location=7)in vec4 aK;`+COMMON+`uniform vec2 uLod;uniform vec3 uEye;uniform float uTW[17];out vec3 vW,vF,vS;out vec2 vQ;flat out vec4 vK;flat out vec3 vT;
void main(){
  float dist=distance(aI.xyz,uEye);if(dist<uLod.x||dist>uLod.y||(aK.w==4.||aK.w==12.)&&dist>260.){gl_Position=vec4(2.,2.,2.,1.);return;}
  vec2 k=uCam.xz-aI.xz;k/=max(length(k),.01);vec3 r=vec3(k.y,0.,-k.x);float w=uTW[int(aK.w+.5)]*aJ.x*aJ.y,fl=fract(aJ.w*3.7)<.5?-1.:1.;
  vec3 p=aI.xyz+r*aQ.x*w*.5+vec3(0.,(aQ.y*1.04-.02)*aJ.x,0.);float gu=.45+.55*sin(uCam.w*.42+aI.x*.021+aI.z*.017)+uTun.w*.45;p.xz+=(vec2(.8,.6)*gu*1.1+vec2(sin(uCam.w*1.55+aJ.w),cos(uCam.w*1.25+aJ.w*1.7))*(.6+.6*gu))*.026*aQ.y*aQ.y*aJ.x;vW=p;vF=vec3(k.x,0.,k.y);vS=r*fl;vQ=vec2(aQ.x*fl*.5+.5,aQ.y);vK=vec4(aK.rgb,aK.w*2.+step(.5,fract(aJ.w*5.3)));vT=vec3(aJ.z,aJ.w,dist);gl_Position=uVP*vec4(p,1.);}`,
LIGHT+`in vec3 vW,vF,vS;in vec2 vQ;flat in vec4 vK;flat in vec3 vT;uniform sampler2DArray uImpA,uImpN;out vec4 o;
void main(){
  vec4 t=texture(uImpA,vec3(vQ,vK.w));vec2 k=fwidth(vQ)*vec2(192.,256.);float lod=max(0.,log2(max(k.x,k.y)));float a=t.a*(1.+lod*.18);if(a<.45)discard;
  vec3 q=t.rgb/max(t.a,.02);q*=q;vec3 al=q*mix(vK.rgb*1.7,vec3(.36,.33,.28),uSkyB.y>5.5?smoothstep(1.04,1.22,q.r/max(q.g,.001)):0.);vec3 n=texture(uImpN,vec3(vQ,vK.w)).xyz/max(t.a,.02)*2.-1.;
  vec3 N=normalize(vS*n.x+vec3(0.,n.y,0.)+vF*max(n.z,.05)),V=normalize(uCam.xyz-vW);al=mix(al,vec3(.80,.86,.94),uSkyB.x*smoothstep(-.1,.7,n.y)*.9);
  float sh=shadow(vW,vF),nl=max(dot(N,uSun.xyz),0.),th=pow(max(dot(-V,uSun.xyz),0.),2.)*.7+.25;
  vec3 c=al*(env(N,6.5)*uSkyA.rgb+uSunC.rgb*sh*(nl*.92+al*th*.5+.04)+uLampC.rgb*vT.x*.8+headl(vW,N))+pow(max(al,vec3(.002)),vec3(.62))*vec3(1.05,1.12,.62)*pow(clamp(dot(-V,normalize(uSun.xyz+N*.28)),0.,1.),3.)*uSunC.rgb*mix(.35,1.,sh)*.55;o=enc(fog(c,vW));}`];

// ---------- cars ----------
SH.car=[MESH_IN+`layout(location=5)in vec4 aX;layout(location=6)in vec4 aY;layout(location=7)in vec4 aZ;layout(location=8)in vec4 aK;`+`
#ifndef WHEEL
layout(location=9)in vec4 aS;layout(location=10)in vec4 aT;
#endif
`+COMMON+`out vec3 vW,vN,vL;out vec2 vU;out vec4 vC;flat out vec4 vM,vK,vS,vT;out float vB;uniform vec4 uCut,uDent[8];uniform vec4 uDr[4];
void main(){vec3 p=aP,n=aN.xyz;vL=aP;vB=0.;
  #ifndef WHEEL
  if(aT.w<-.5){ // only your own car carries this mark: push the skin in around every hit
    for(int i=0;i<8;i++){vec4 d=uDent[i];if(d.w<=0.)continue;vec3 v=p-d.xyz;float r=.42+d.w*1.6,k=exp(-dot(v,v)/(r*r));vec3 in_=normalize(vec3(-d.x*.9,.10,-d.z*.55));float cr=sin(p.x*17.+p.y*23.+float(i))*sin(p.z*19.-p.y*13.);p+=in_*d.w*k*(.85+.45*cr);p.y+=d.w*k*.20*cr;n=normalize(n+vec3(cos(p.x*17.+float(i)),sin(p.y*21.),cos(p.z*19.))*k*min(1.,d.w*4.)*.55);vB=max(vB,k*min(1.,d.w*5.));}
    vB=max(vB,clamp(-aT.w-1.,0.,1.));}
  #endif
  #ifndef WHEEL
  vS=aS;vT=aT;
  #else
  vS=vec4(0.,0.,aK.x,aK.y);vT=vec4(aK.zw,0.,0.);
  #endif
  if(uDr[0].w>1.5){float c=cos(uDr[2].w),k=sin(uDr[2].w)*uDr[0].x;vec2 h=vec2(uDr[0].x*uDr[2].z,uDr[0].z),v=vec2(p.x,p.z)-h;p.x=h.x+v.x*c-v.y*k;p.z=h.y+v.y*c+v.x*k;n.xz=vec2(n.x*c-n.z*k,n.z*c+n.x*k);}
  vK=aK;vec4 q=vec4(p,1.);vW=vec3(dot(aX,q),dot(aY,q),dot(aZ,q));vN=vec3(dot(aX.xyz,n),dot(aY.xyz,n),dot(aZ.xyz,n));vU=aU;vC=vec4(aC.rgb*aC.rgb,aN.w*.5+.5);vM=aM;gl_Position=uVP*vec4(vW,1.);
  #ifdef DEPTH
  if((distance(vec2(aX.w,aZ.w),uCut.xy)-uCut.z)*uCut.w<0.)gl_Position=vec4(2.,2.,2.,1.);
  #endif
}`,
`flat in vec4 vM,vT;in vec3 vL;uniform vec4 uArch,uDr[4];uniform float uIn;
// the open door: the body leaves it out, and it is drawn again by itself, turned on its hinge
bool inDoor(){if(vL.x*uDr[0].x<uDr[1].w)return false;float k=clamp((vL.y-uDr[1].y)/(uDr[1].z-uDr[1].y),0.,1.);bool a=vL.z>mix(uDr[0].y,uDr[2].x,k)&&vL.z<mix(uDr[0].z,uDr[2].y,k)&&vL.y>uDr[1].x&&vL.y<uDr[1].z;return a||abs(vL.x)>uDr[3].x&&abs(vL.z-uDr[3].z)<.24&&abs(vL.y-uDr[3].y)<.17;}
bool noDoor(){if(uDr[0].w<.5)return false;if(vT.w>-.5)return uDr[0].w>1.5;return uDr[0].w<1.5?inDoor():!inDoor();}
bool hollow(){if(vM.w!=1.&&vM.w!=13.&&vM.w!=6.||abs(vL.x)<uIn)return false;return min(length(vL.zy-uArch.xz),length(vL.zy-uArch.yz))<uArch.w;}
#ifdef DEPTH
void main(){if(hollow()||noDoor())discard;}
#else
`+LIGHT+`in float vB;in vec3 vW,vN;in vec2 vU;in vec4 vC;flat in vec4 vK,vS;uniform sampler2D uArt;uniform sampler2DArray uAlb,uNrm;uniform vec4 uPlate[12];out vec4 o; // K paint+flake, S brake lights open lamp, T side.xy plate blink
vec3 around(vec3 r,float lod){
  vec3 e=env(vec3(r.x,abs(r.y)+.012,r.z),lod);float s=dot(r.xz,vT.xy);
  e=mix(e,uFogA.rgb*.10+vec3(.030,.030,.014)*uSkyA.w,smoothstep(.12,.55,s)*smoothstep(.55,.12,r.y)*.82);e*=vS.z;
  vec3 g=vec3(.055,.054,.053)*(env(vec3(0.,1.,0.),6.5)*uSkyA.rgb*vS.z+uSunC.rgb*uSun.y*vS.z+uLampC.rgb*vS.w)+TL*uTun.z*(1.-vS.z)*.05;e=mix(e,g,smoothstep(.03,-.06,r.y));
  if(vS.z<.99){float x=dot(r.xz,vT.xy),y=max(r.y,.02),al2=dot(r.xz,vec2(vT.y,-vT.x));float dw=abs(abs(x)/y-2.35),st=dot(vW.xz,vec2(vT.y,-vT.x))+al2/y*3.3,s2=dot(vW.xz,vec2(vT.y,-vT.x))+al2/y*6.6;e+=vec3(.88,.95,1.06)*(1.-vS.z)*uTun.z*(5.5*smoothstep(.13,.04,dw)*smoothstep(.05,.09,abs(fract(st/6.)-.5))+4.5*smoothstep(.030,.012,abs(x)/y)*step(abs(fract(s2/6.)-.5),.15))*smoothstep(.04,.16,r.y);}
  e+=uLampC.rgb*vS.w*pow(max(r.y,0.),5.)*.8;return e;}
void main(){
  if(hollow()||noDoor())discard;
  vec3 N=normalize(vN),V=normalize(uCam.xyz-vW),al=vC.rgb,em=vec3(0.);if(dot(N,V)<0.)N=-N;float ro=vM.y/255.,me=vM.z/255.,ao=vC.a*mix(.18,1.,smoothstep(.06,.52,vL.y)),coat=0.,ln=0.;int f=int(vM.w+.5);bool lin=uDr[0].w>1.5&&dot(vN,V)<0.&&f!=2;if(lin){f=99;al=vec3(.010,.010,.012);ro=.85;me=0.;}
  if(f==16){float d=abs(vU.x)*.024,w=max(fwidth(d),1e-5);ln=clamp((.0075+w*.5-d)/w,0.,1.)*min(1.,.016/w+.12)*smoothstep(.024,.014,w);if(ln<.03)discard;f=1;}
  #ifdef WHEEL
  ao=vC.a;
  #endif
  // surface pictures: every plain part gets a real skin (tread, leather, brushed or cast metal, carbon), each with its own colour, bumps, roughness and small shadows
  if(f==0||f==14||f==17){
    vec3 lx=dFdx(vL),ly=dFdy(vL);vec2 q,qx,qy;float L=vM.x,sc=1.,hs=1.;
    #ifdef WHEEL
    if(ro>.88){float r=length(vL.yz),i2=1./max(r*r*6.2832,1e-4),tu=atan(vL.z,vL.y)/6.2832,dx=(vL.y*lx.z-vL.z*lx.y)*i2,dy=(vL.y*ly.z-vL.z*ly.y)*i2;L=21.;
      if(r<.955){float k=2.*sign(vL.x);q=vec2(tu*k,.14*(1.-clamp((r-.68)/.27,0.,1.)));float rx=dot(vL.yz,lx.yz)/r*-.518,ry=dot(vL.yz,ly.yz)/r*-.518;qx=vec2(dx*k,rx);qy=vec2(dy*k,ry);}
      else{q=vec2(tu*7.,.14+.86*clamp(vL.x+.5,.01,.99));qx=vec2(dx*7.,lx.x*.86);qy=vec2(dy*7.,ly.x*.86);}}
    else{L=me>.5?23.:22.;q=vL.zy*3.;qx=lx.zy*3.;qy=ly.zy*3.;hs=.5;}
    #else
    if(L<.5){if(me>.5)L=ro<.34?23.:24.;else{L=22.;sc=1.6;hs=.40;}}
    vec3 nl=abs(cross(lx,ly));sc*=L<22.5?8.:L<23.5?2.6:L<24.5?5.:9.;hs*=L<22.5?(sc<9.?.42:1.):L<24.5?.34:.8;
    if(nl.x>nl.y&&nl.x>nl.z){q=vL.zy;qx=lx.zy;qy=ly.zy;}else if(nl.y>nl.z){q=vL.xz;qx=lx.xz;qy=ly.xz;}else{q=vL.xy;qx=lx.xy;qy=ly.xy;}q*=sc;qx*=sc;qy*=sc;
    if(f==14)al=vK.rgb;
    if(f==17){int n=int(vT.z+.5);float m=texture(uAlb,vec3((vec2(float(n&3),float(n>>2))+vec2(vU.x,1.-vU.y))*.25,26.)).a;al=mix(al,vec3(.72,.66,.55),smoothstep(.35,.62,m));}
    #endif
    vec4 t=textureGrad(uAlb,vec3(q,L),qx,qy),n=textureGrad(uNrm,vec3(q,L),qx,qy);al*=t.rgb*t.rgb*1.5;ro=clamp(ro+(n.z-.5)*.55,.07,1.);ao*=mix(1.,n.w,.75);
    vec3 dX=dFdx(vW),dY=dFdy(vW),p1=cross(dY,N),p2=cross(N,dX),Tg=p1*qx.x+p2*qy.x,Bg=p1*qx.y+p2*qy.y;float im=inversesqrt(max(max(dot(Tg,Tg),dot(Bg,Bg)),1e-20));vec2 h=(n.xy*2.-1.)*hs;N=normalize(N+(Tg*h.x+Bg*h.y)*im*.9);
    if(f!=0){coat=.16;}else if(L>24.5&&L<25.5)coat=.8;
  }
  vec3 Nb=N,Nc=N;
  if(f==1||f==9){al=vK.rgb;coat=1.;me=.35+vK.a*.35;ro=.34;float k=texture(uNoise,vL.xy*7.3+vL.zy*9.1).a;al*=1.+(k-.5)*.5*vK.a;vec4 fk=texture(uNoise,vL.xy*23.+vL.zy*31.);Nb=normalize(N+(fk.rgb-.5)*.30*vK.a);vec3 op=texture(uNoise,vL.xz*2.7+vL.yy*1.9).rgb-.5;Nc=normalize(N+op*.010);al*=1.-.93*ln;coat*=1.-.85*ln;}
  else if(f==18){if(vM.x>.5){vec4 t=texture(uAlb,vec3(vU,vM.x));al=t.rgb*t.rgb*mix(vec3(1.),al,smoothstep(.60,.90,t.a));}al*=.75;}
  else if(f==2){al=vec3(.004,.006,.007);ro=.05;coat=1.25;me=0.;}
  else if(f==3){em=vC.rgb*(vS.y*1.1+vS.x*7.);al=vC.rgb*.35;coat=.8;}
  else if(f==10){em=vC.rgb*(.9+vS.y*2.+vS.x*8.);al=vC.rgb*.3;}
  else if(f==15){em=vC.rgb*(1.1+vS.y*3.);al=vC.rgb*.3;} // neon lines and the hot mouth of a silencer
  else if(f==4){em=vC.rgb*(.10+vS.y*9.);al=vec3(.78);me=.85;ro=.16;coat=.9;}
  else if(f==8){em=vC.rgb*(vT.w>2.5?step(vL.x,0.):vT.w>1.5?step(0.,vL.x):max(vT.w,0.))*6.;al=vC.rgb*.4;coat=.6;}
  else if(f==7){float k=step(.35,fract(uCam.w*.9+vL.x*.7+vL.z*.35+vL.y*.6));em=vC.rgb*(.35+uLampC.a*7.*k);}
  else if(f==5){vec3 t=texture(uArt,vU).rgb;al=t*t;ro=.4;coat=.35;em=al*uLampC.a*.10;}
  else if(f==12){vec3 t=texture(uArt,vU).rgb;al=t*t;ro=.3;em=al*(.25+uLampC.a*2.6);}
  else if(f==11){vec4 q=uPlate[int(vT.z+.5)];vec3 t=texture(uArt,mix(q.xy,q.zw,vec2(vU.x,1.-vU.y))).rgb;al=t*t*.62;em=al*uLampC.a*.25;}
  if(vB>.01){float n=texture(uNoise,vL.xy*2.3+vL.zy*3.1).b,m=texture(uNoise,vec2(vL.z*3.+vL.x*2.,vL.y*31.)).a,sc=smoothstep(1.05-vB*.75,1.25-vB*.75,n*.7+m*.6);if(f==1||f==9){al=mix(al,vec3(.30,.31,.32),sc*vB);ro=mix(ro,.62,sc);coat*=1.-sc*vB;me=mix(me,.8,sc);}if(f==2){float cx=texture(uNoise,vL.xz*1.7+vL.yy).a;al=mix(al,vec3(.35,.38,.40),smoothstep(.62,.72,cx)*vB*.7);}}
  vec3 S=uSun.xyz,H=normalize(S+V),R=reflect(-V,Nb),Rc=reflect(-V,Nc);float sh=shadow(vW,N)*vS.z,nl=max(dot(N,S),0.),nv=clamp(dot(N,V),.04,1.),nh=max(dot(Nb,H),0.),nc=max(dot(Nc,H),0.),a=max(ro*ro,.003),a2=a*a,q=nh*nh*(a2-1.)+1.;
  // under the lacquer light travels further at a flat angle, so the colour there is deeper
  if(f==1||f==9){float mx=max(al.r,max(al.g,al.b))+.02;al*=pow(clamp(al/mx,.05,1.),vec3(.16*min(1./nv-1.,2.6)*coat));}
  vec3 F0=mix(vec3(.04),al,me),tl=TL*uTun.z*(1.-vS.z)*(.13+.50*max(N.y,0.)+.22*abs(dot(N.xz,vT.xy)));
  vec3 c=al*(1.-me)*(env(N,6.5)*uSkyA.rgb*ao*vS.z+uSunC.rgb*nl*sh+uLampC.rgb*vS.w*(.4+.6*max(N.y,0.))+tl+headl(vW,N)*vT.w*0.);
  c+=around(R,1.+ro*6.)*(F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.))*ao;c+=min(a2/(q*q)*.5/mix(2.*nl*nv,nl+nv,a),24.)*F0*nl*uSunC.rgb*sh*ao;
  // the clear coat: its own smooth surface, its own mirror picture and its own sharp sun spot; what it reflects never reaches the paint
  if(coat>0.){float day=smoothstep(.6,3.5,uSunC.g)*vS.z,dg=1.-vB*.8,F=clamp((mix(.075+.055*uSkyB.a,.098,day)+.93*pow(1.-clamp(dot(Nc,V),.04,1.),4.5))*coat*dg,0.,1.);vec3 rf=around(Rc,.12);rf+=max(rf-vec3(.75),vec3(0.))*.55*day;if(f==1||f==9)rf*=mix(vec3(1.),al/(max(al.r,max(al.g,al.b))+.03),.34*nv+.08);
    float g2=.0022*.0022,gq=nc*nc*(g2-1.)+1.,ggx=min(g2/(3.1416*gq*gq),2200.)*.0060;c=c*(1.-F)*(1.-F*.25)+rf*F*mix(.55,1.,ao);c+=uSunC.rgb*sh*(ggx+pow(nc,240.)*.95+pow(nc,42.)*.085)*coat*dg;
    if(f==1){float sp=texture(uNoise,vL.xy*61.+vL.zy*47.).a;c+=uSunC.rgb*sh*vK.a*smoothstep(.80,.97,sp)*pow(max(dot(Nb,H),0.),14.)*.62*dg*(1.-F);c+=(uLampC.rgb*vS.w*1.6+tl)*vK.a*smoothstep(.84,.98,sp)*pow(max(Nb.y,0.),3.)*.25;}}
  float bn=clamp(-vT.w-1.,0.,1.);o=enc(fog(c*mix(1.,.09,bn)+em*(1.-bn),vW));}
#endif
`];

// soft contact shadow and pools of lamp light on the road, one instanced patch per car
SH.patch=[`layout(location=1)in vec4 aO;layout(location=2)in vec4 aR;layout(location=3)in vec4 aF;layout(location=4)in vec4 aS;`+COMMON+`out vec2 vQ;flat out vec4 vS;flat out vec2 vH;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);if(aS.w<.5||aS.w>1.5)vQ=vec2(mix(-aO.w-1.1,aO.w+1.1,q.x),mix(-aR.w-(aS.w>1.5?1.1:5.5),aR.w+1.1,q.y));else vQ=vec2(mix(-5.5,5.5,q.x),mix(aR.w-.5,aR.w+24.,q.y));vS=aS;vH=vec2(aO.w,aR.w);
  gl_Position=uVP*vec4(aO.xyz+aR.xyz*vQ.x+aF.xyz*vQ.y+vec3(0.,.025,0.),1.);gl_Position.z-=.00025*gl_Position.w;}`,
COMMON+`in vec2 vQ;flat in vec4 vS;flat in vec2 vH;out vec4 o;
void main(){vec3 g=vec3(0.);float s=0.;
  if(vS.w>1.5){vec2 q=abs(vQ)-vH+.45;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.45;s=(1.-smoothstep(-.40,.50,d))*vS.x;o=vec4(0.,0.,0.,s);return;}
  if(vS.w<.5){vec2 q=abs(vQ)-vH*vec2(.90,.95);float d=length(max(q,0.))+min(max(q.x,q.y),0.);s=(1.-smoothstep(-.45,.45,d))*.82;float b=-vH.y-vQ.y;if(b>0.)g=vec3(1.,.06,.035)*(exp(-pow((abs(vQ.x)-vH.x*.7)*2.4,2.))+.3*exp(-vQ.x*vQ.x*1.2))*exp(-b*.7)*smoothstep(-.1,1.1,b)*smoothstep(5.4,2.4,b)*(vS.y*.10+vS.x*.42);}
  else{float z=vQ.y-vH.y,w=.9+z*.16;g=vec3(1.,.92,.78)*(exp(-pow((vQ.x-.62)/w,2.))+exp(-pow((vQ.x+.62)/w,2.)))*smoothstep(-.2,2.5,z)*exp(-z*.12)*smoothstep(24.,14.,z)*vS.y*.085;}
  #ifndef HDR
  g=sqrt(g/12.);
  #endif
  o=vec4(g,s);}`];
SH.spr=[`layout(location=0)in vec2 aQ;layout(location=1)in vec4 aA;layout(location=2)in vec4 aB;`+COMMON+`uniform vec3 uR,uU;out vec2 vQ;out vec4 vC;flat out float vK;void main(){vQ=aQ;vC=vec4(aB.rgb,abs(aB.a));vK=aB.a<0.?1.:0.;gl_Position=uVP*vec4(aA.xyz+(uR*aQ.x+uU*aQ.y)*aA.w,1.);}`,
COMMON+`in vec2 vQ;in vec4 vC;flat in float vK;out vec4 o;void main(){float r=dot(vQ,vQ);if(r>1.)discard;float k=1.-r;k*=k;if(vK<.5)k=k*k*.22+exp(-r*30.)*1.1;vec3 c=vC.rgb*(vK>.5?uFogA.rgb*.6+uSunC.rgb*.22+uLampC.rgb*.1:vec3(1.))*vC.a*k;
  #ifndef HDR
  c=vK>.5?sqrt(c/12.):c*.3;
  #endif
  o=vec4(c,vK*vC.a*k);}`];
SH.skid=[`layout(location=0)in vec4 aP;`+COMMON+`out float vA;void main(){vA=aP.w;gl_Position=uVP*vec4(aP.xyz,1.);gl_Position.z-=.0003*gl_Position.w;}`,`in float vA;out vec4 o;void main(){o=vec4(0.,0.,0.,vA);}`];
// Rain or snow in three depths. Each drop is drawn as the line it covers while the shutter is open, seen from the moving car,
// so at speed the streaks run outward from the vanishing point by themselves.
SH.rain=[COMMON+`uniform vec3 uVel;uniform vec4 uBox,uLk,uFall;out vec3 vA;out vec2 vQ; // box xyz + shutter; radius, least pixels, strength, snow; wind + seed
float h(float n){return fract(sin(n)*43758.5453);}
void main(){float i=float(gl_InstanceID)+uFall.w*977.,sn=uLk.w;vec3 b=uBox.xyz,r=vec3(h(i*1.7),h(i*3.1+4.),h(i*5.3+9.));float sp=mix(.86+.28*h(i*7.7),.7+.6*h(i*7.7),sn);
  vec3 vd=vec3(uFall.x,uFall.y*sp,uFall.z);vec3 o=vec3(0.);if(sn>.5)o=vec3(sin(uCam.w*1.3+i),0.,cos(uCam.w*1.1+i*1.7))*.35;
  vec3 p=mod(r*b+vd*uCam.w+o-uCam.xyz,b)-b*.5,rel=(vd-uVel)*uBox.w;vec4 A=uVP*vec4(uCam.xyz+p-rel*.5,1.),B=uVP*vec4(uCam.xyz+p+rel*.5,1.);float l=length(p);
  if(A.w<.25||B.w<.25){gl_Position=vec4(2.,2.,2.,1.);return;}
  vec2 R=uRes.xy,a=A.xy/A.w,c=B.xy/B.w,d=(c-a)*R;float L=max(length(d),.001);d/=L;vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);float w=max(uLk.x*(.7+.6*r.x)*R.y/max(l,.3),uLk.y);
  vec4 C=mix(A,B,q.y);vec2 off=vec2(-d.y,d.x)*(q.x*2.-1.)*w+d*(q.y*2.-1.)*w*sn;C.xy+=off/R*2.*C.w;vQ=vec2(q.x*2.-1.,(q.y*2.-1.)*(1.+w*2.*sn/L));
  float near=smoothstep(uMisc.w<-1e4?0.:b.x*.05+.5,b.x*.12+1.2,l),far=smoothstep(b.x*.52,b.x*.38,l);float k=near*far*uLk.z/(1.+max(0.,L-60.)*.004);
  // the headlamps pick drops out of the dark
  vec3 e=uCam.xyz+p-uHeadP.xyz;float el=length(e);float hd=uHeadP.w*smoothstep(.80,.985,dot(e/el,uHeadD.xyz))*exp(-el*.05)*.22;
  vA=vec3(k,hd,L);gl_Position=C;}`,
COMMON+`in vec3 vA;in vec2 vQ;uniform vec4 uLk;out vec4 o;void main(){float sn=uLk.w,x=1.-vQ.x*vQ.x,k=vA.x*mix(uTun.w,1.,sn);if(sn>.5){float r=length(vec2(vQ.x,max(0.,abs(vQ.y)-max(0.,1.-1./(1.+vA.z*.1)))));k=vA.x*smoothstep(1.,.35,abs(vQ.x))*smoothstep(1.02,.7,abs(vQ.y));vec3 c=(uFogA.rgb*1.25+uSunC.rgb*.16+uLampC.rgb*.34+vec3(1.,.95,.85)*vA.y+.02);
  #ifndef HDR
  c=sqrt(c/12.);
  #endif
  o=vec4(c*k,k);return;}
  // a drop is a lens: bright in the middle, dark at the rim
  float e=smoothstep(1.,.55,abs(vQ.y));vec3 c=(uFogA.rgb*.95+uSunC.rgb*.05+uLampC.rgb*.26+vec3(1.,.95,.85)*vA.y+.012)*x*e*k;
  #ifndef HDR
  c*=.3;
  #endif
  o=vec4(c,k*x*e*.22);}`];
// little crowns where drops hit the road
SH.crown=[COMMON+`uniform vec4 uGn,uGp;out vec2 vQ;out float vT;float h(float n){return fract(sin(n)*43758.5453);}
void main(){float i=float(gl_InstanceID),t=uCam.w*(3.2+h(i)*1.6)+h(i*2.3)*9.,n=floor(t);vT=fract(t);vec2 p=vec2(h(i*1.7+n*.13),h(i*4.1+n*.37))*30.;p=uGp.xz+mod(p-uGp.xz,vec2(30.))-15.;float y=uGp.y-(uGn.x*(p.x-uGp.x)+uGn.z*(p.y-uGp.z))/uGn.y;vec3 w=vec3(p.x,y,p.y),v=uCam.xyz-w;float l=length(v);
  vec3 r=normalize(vec3(-v.z,0.,v.x));vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);float s=(.05+.07*h(i*9.))*(.5+vT);vQ=vec2(q.x*2.-1.,q.y);w+=r*vQ.x*s+vec3(0.,q.y*s*1.15,0.);gl_Position=l>17.||l<1.8?vec4(2.,2.,2.,1.):uVP*vec4(w,1.);gl_Position.z-=.0004*gl_Position.w;}`,
COMMON+`in vec2 vQ;in float vT;out vec4 o;void main(){float x=vQ.x,y=vQ.y,a=1.-vT;float ring=smoothstep(.16,.0,abs(length(vec2(x,(y-.10)*3.4))-(.35+.6*vT)));float rim=.16+.62*sin(min(vT*1.5,1.)*3.1416)*pow(abs(x),1.4),jets=.55+.45*sin(x*17.);float crown=smoothstep(.10,.0,abs(y-rim*jets))*step(abs(x),.95)*step(.12,vT)*step(vT,.75);float k=(ring*.55+crown)*a*uTun.w;
  vec3 c=(uFogA.rgb*.9+uLampC.rgb*.22+.01)*k*.55;
  #ifndef HDR
  c*=.3;
  #endif
  o=vec4(c,k*.10);}`];
// lamps smeared down a wet road toward your eye
SH.streak=[`layout(location=1)in vec4 aA;layout(location=2)in vec4 aB;`+COMMON+`out vec2 vQ;out vec3 vC,vW;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1),d=uCam.xz-aA.xz;float l=length(d);d/=max(l,.01);float L=min(aA.w,l*.80),w=(.13+l*.0052)*(1.+q.y*.9);vQ=vec2(q.x*2.-1.,q.y);vec3 p=aA.xyz+vec3(d.x,0.,d.y)*(q.y*L-.25)+vec3(-d.y,0.,d.x)*vQ.x*w*2.2;p.y+=aB.a*(q.y*L-.25)+.012;vC=aB.rgb;vW=p;gl_Position=uVP*vec4(p,1.);gl_Position.z-=.0006*gl_Position.w;}`,
COMMON+`in vec2 vQ;in vec3 vC,vW;out vec4 o;void main(){float n=texture(uNoise,vW.xz*.11).b,m=texture(uNoise,vW.xz*vec2(.9,.9)+uCam.w*.05*uTun.w).a,g=exp(-vQ.x*vQ.x*5.),f=exp(-vQ.y*2.6)*smoothstep(0.,.05,vQ.y)*smoothstep(1.,.75,vQ.y);float k=g*f*(.45+.9*smoothstep(.35,.62,n))*(.55+.75*m);vec3 c=vC*k;
  #ifndef HDR
  c=c*.3;
  #endif
  o=vec4(c,0.);}`];
// ---------- particles that live entirely on the graphics chip ----------
const PKINDS=`float h1(float n){return fract(sin(n*12.9898)*43758.5453);}`;
SH.sim=[`layout(location=0)in vec4 aP;layout(location=1)in vec4 aV;out vec4 oP;out vec4 oV;uniform vec4 uE[14],uF[14];uniform vec4 uT;uniform vec2 uSh;`+PKINDS+`
void main(){float id=float(gl_VertexID),t=uT.x,dt=uT.y;vec4 p=aP,v=aV;p.xz+=uSh;if(p.w<=0.){
    int e=int(h1(id*.731+t*3.17)*float(uT.z));float go=h1(id*1.37+t*7.31);vec4 E=uE[e],F=uF[e];float K=floor(F.w);
    if(uT.z>.5&&go<E.w*dt){vec3 r=vec3(h1(id+t*1.1),h1(id*2.+t*1.7),h1(id*3.+t*2.3))-.5,q=vec3(h1(id*5.+t*3.1),h1(id*7.+t*.7),h1(id*9.+t*1.9))-.5;float m=h1(id*11.+t);
      p=vec4(E.xyz,1.);v=vec4(F.xyz,K+m*.98);
      if(K==1.||K==3.||K==4.){p.xyz+=r*vec3(.30,.10,.30);v.xyz=F.xyz*(.30+.45*m)+vec3(q.x*2.4,1.0+2.0*m,q.z*2.4);if(K==4.)v.y*=.7;}
      else if(K==2.){p.xyz+=r*vec3(.25,.08,.25);v.xyz=F.xyz*(.35+.5*m)+vec3(q.x*3.2,1.2+4.2*m,q.z*3.2);}
      else if(K==5.){p.xyz+=r*.3;v.xyz=F.xyz*(.5+.9*m)+vec3(q.x*2.,1.6+3.6*h1(id*13.+t),q.z*2.);}
      else if(K==6.){p.xyz+=r*vec3(.9,.1,.9);v.xyz=vec3(q.x*.5,.8+.9*m,q.z*.5);}
      else {p.xyz+=r*vec3(1.6,.3,1.6);v.xyz=vec3(q.x*1.6,1.+3.*m,q.z*1.6);}}}
  else{float K=floor(v.w),m=fract(v.w);float life=K==2.?.55:K==5.?.70:K==6.?3.6:K==7.?1.6:K==4.?1.5:.95;p.w-=dt/(life*(.7+.6*m));float dr=K==2.||K==5.?.4:K==6.?.25:2.4;v.xyz*=exp(-dr*dt);v.y-=(K==2.||K==5.||K==7.?9.8:K==6.?-.15:1.3)*dt;p.xyz+=v.xyz*dt;if(K!=6.)p.xyz+=vec3(.5,0.,.3)*dt;}
  oP=p;oV=v;gl_Position=vec4(0.);gl_PointSize=1.;}`,`out vec4 o;void main(){o=vec4(0.);}`];
SH.part=[`layout(location=0)in vec4 aP;layout(location=1)in vec4 aV;`+COMMON+`uniform vec3 uVel,uR,uU;out vec2 vQ;out vec4 vC;flat out float vK;
void main(){float K=floor(aV.w),m=fract(aV.w),a=1.-aP.w;vQ=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vK=K;if(aP.w<=0.||K<1.){gl_Position=vec4(2.,2.,2.,1.);return;}
  vec3 w=aP.xyz;float l=distance(w,uCam.xyz);if(K==2.||K==5.||K==7.){vec3 d=(aV.xyz-uVel)*.012;float s=(.007+.012*m)*(K==5.?1.5:1.);vec3 n=normalize(d+1e-4),sd=normalize(cross(n,w-uCam.xyz)+1e-5);w+=d*vQ.y+sd*vQ.x*s+n*vQ.y*s;vC=vec4(uFogA.rgb*1.1+uLampC.rgb*.13+uSunC.rgb*.08+(K==7.?vec3(.9,.5,.6)*.4:vec3(.02)),.60*smoothstep(0.,.2,aP.w)*(K==7.?1.25:smoothstep(1.4,5.,l)));}
  else{float s=K==6.?.5+2.2*a:K==4.?.35+1.7*a:.20+1.05*a;float c=cos(m*6.+a*1.5),r=sin(m*6.+a*1.5);w+=(uR*(vQ.x*c-vQ.y*r)+uU*(vQ.x*r+vQ.y*c))*s;vec3 col=uFogA.rgb*(K==3.?1.35:1.05)+uSunC.rgb*(K==3.?.20:.09)+uLampC.rgb*.20;if(K==4.)col=vec3(.62,.44,.26)*(uSkyA.rgb*.35+uSunC.rgb*.30)+uLampC.rgb*.1;if(K==1.)col+=vec3(1.,.07,.03)*uLampC.a*.30*exp(-a*4.);
    vC=vec4(col,(K==6.?.13*smoothstep(3.5,13.,l):K==3.?.34:K==4.?.26:.13)*smoothstep(0.,.12,a)*aP.w*aP.w*smoothstep(1.6,5.,l));}
  gl_Position=uVP*vec4(w,1.);}`,
COMMON+`in vec2 vQ;in vec4 vC;flat in float vK;out vec4 o;void main(){float r=dot(vQ,vQ);if(r>1.)discard;float k=vK==2.||vK==5.||vK==7.?1.-r:(1.-r)*(1.-r)*(.55+.9*texture(uNoise,vQ*.12+vC.a).b);k*=vC.a;vec3 c=vC.rgb;
  #ifndef HDR
  c=sqrt(c/12.);
  #endif
  o=vec4(c*k,k*(vK==2.||vK==5.?.5:1.));}`];
// ---------- contact shadows: a short walk toward the sun through the depth picture ----------
SH.cont=[FULL_VS,COMMON+`in vec2 vP;uniform sampler2D uA;uniform vec4 uZk;out vec4 o;
float dist(float z){return uZk.y/((z-uZk.z)/(1.-uZk.z)*2.-1.+uZk.x);}
void main(){float z=textureLod(uA,vP,0.).r;o=vec4(1.);float zd=dist(max(z,uZk.z+1e-6)),fw=min(fwidth(zd),.16)*1.3;if(z>.99995||z<=uZk.z)return;float zz=(z-uZk.z)/(1.-uZk.z);vec4 h=uIVP*vec4(vP*2.-1.,zz*2.-1.,1.);vec3 P=h.xyz/h.w;float l=distance(P,uCam.xyz);if(l>55.)return;
  float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),len=(.34+l*.016),occ=0.;P+=normalize(uCam.xyz-P)*(.004+l*.0012);
  for(int i=0;i<9;i++){vec3 q=P+uSun.xyz*len*(float(i)+j+.35)/9.;vec4 c=uVP*vec4(q,1.);vec2 u=c.xy/c.w*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;float zs=textureLod(uA,u,0.).r;if(zs<=uZk.z)continue;float d=dist(zs),e=c.w-d;if(e>.012+l*.0016+fw&&e<.30+l*.01+fw){occ=1.-float(i)/11.;break;}}
  o=vec4(1.-occ*smoothstep(55.,30.,l)*max(uSun.w,.55));}`];

// ---------- after the scene: light shafts, bloom, grade, smooth edges ----------
SH.vol=[FULL_VS,LIGHT+`in vec2 vP;uniform sampler2D uA;uniform vec4 uSS;uniform float uDz;uniform vec4 uV[42];uniform vec4 uVn;out vec4 o; // sun on screen xy, strength; lamps as place+reach, way+edge, colour+core; how many, air, steps, mist
void main(){
  float z=(textureLod(uA,vP,0.).r-uDz)/(1.-uDz);if(z<=0.){o=enc(vec3(0.));return;}vec4 h=uIVP*vec4(vP*2.-1.,z*2.-1.,1.);vec3 P=h.xyz/h.w,v=P-uCam.xyz;float L=length(v);vec3 d=v/L;float m=min(L,115.),j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float s=0.,Nf=uVn.z,mist=0.;int N=int(Nf);
  for(int i=0;i<N;i++){float a=(float(i)+j)/Nf,w=a*2.;a=a*a*.55+a*.45;w=w*.55+.45;vec3 p=uCam.xyz+d*m*a; // short steps close by, longer ones far off
    float g=1.;if(uVn.w>0.){vec4 n=texture(uNoise,p.xz*.013+vec2(uCam.w*.006,p.y*.021));g=mix(1.,.35+1.5*n.a,uVn.w);}mist+=g*w;w*=g;
    vec4 q=uSVP*vec4(p,1.);if(max(abs(q.x),abs(q.y))<.98){vec3 c=q.xyz*.5+.5;c.z-=.0005;c.x*=.5;s+=w*texture(uShad,c)*exp(-max(p.y-uCam.y+4.,0.)*.03);}else s+=.75*w;}
  float cs=max(dot(d,uSun.xyz),0.),ph=.050+.20*pow(cs,3.)+.30*pow(cs,14.);s/=Nf;s*=.30+.70*s;vec3 c=uSunC.rgb*s*ph*(1.-exp(-m*.0060))*uSS.z*(1.-uHeadD.w);
  // shafts through gaps in trees and peaks: follow the sky toward the sun
  if(uSS.w>0.&&cs>.5){vec2 as=vec2(uRes.x*uRes.w,1.),t=(uSS.xy-vP)/Nf,u=vP+t*j;float g=0.,y=0.;for(int i=0;i<N;i++){vec2 e=(u-uSS.xy)*as;float k=exp(-dot(e,e)*7.)+.06;y+=k;g+=k*step(.99999,textureLod(uA,clamp(u,.002,.998),0.).r);u+=t;}g/=y;c+=uSunC.rgb*g*g*(pow(cs,7.)*.10+pow(cs,40.)*.08)*uSS.w*uSS.z;}
  // street lamps, headlamps and signals: walk through the piece of each cone that the eye looks along
  int M=int(uVn.x);for(int i=0;i<M;i++){vec4 A=uV[i*3],B=uV[i*3+1],C=uV[i*3+2];vec3 q=A.xyz+B.xyz*A.w*.5-uCam.xyz;float b=dot(q,d),r2=dot(q,q)-b*b,R=A.w*.62,h2=R*R-r2;if(h2<=0.)continue;h2=sqrt(h2);
    float t0=max(b-h2,0.),t1=min(b+h2,L);if(t1<=t0)continue;float st=(t1-t0)/6.,g=0.;for(int n=0;n<6;n++){vec3 e=uCam.xyz+d*(t0+st*(float(n)+j))-A.xyz;float l=length(e),x=dot(e,B.xyz)/l;g+=smoothstep(B.w,C.w,x)*(.35+.65*smoothstep(C.w,1.,x))*smoothstep(A.w*1.1,A.w*.25,l)/(.30+l*l*.10);}float f=.5-.5*dot(d,B.xyz);c+=C.rgb*g*st*uVn.y*(.05+1.15*f*f+.30*f)*mist/Nf;}
  o=enc(c);}`];
SH.down=[FULL_VS,COMMON+`in vec2 vP;uniform sampler2D uA;uniform vec3 uK;out vec4 o; // texel, first
vec3 g(vec2 d){vec3 c=dec(textureLod(uA,vP+d*uK.xy,0.).rgb);return uK.z>0.?c/(1.+max(c.r,max(c.g,c.b))*.35):c;}
void main(){vec3 c=(g(vec2(-1,-1))+g(vec2(1,-1))+g(vec2(-1,1))+g(vec2(1,1)))*.25;if(uK.z>0.){float m=max(c.r,max(c.g,c.b));c*=smoothstep(uK.z*.55,uK.z*1.5,m);}o=enc(c);}`];
SH.up=[FULL_VS,COMMON+`in vec2 vP;uniform sampler2D uA,uB;uniform vec3 uK;out vec4 o;
vec3 g(vec2 d){return dec(textureLod(uA,vP+d*uK.xy,0.).rgb);}
void main(){vec3 c=(g(vec2(0.))*4.+(g(vec2(-1,0))+g(vec2(1,0))+g(vec2(0,-1))+g(vec2(0,1)))*2.+g(vec2(-1,-1))+g(vec2(1,-1))+g(vec2(-1,1))+g(vec2(1,1)))/16.;o=enc(c*uK.z+dec(textureLod(uB,vP,0.).rgb));}`];
SH.soft=[FULL_VS,COMMON+`in vec2 vP;uniform sampler2D uA;uniform vec2 uK;out vec4 o;
void main(){vec3 c=vec3(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)c+=dec(textureLod(uA,vP+vec2(i,j)*uK*1.6,0.).rgb);o=enc(c/9.);}`];
SH.comp=[FULL_VS,COMMON+`in vec2 vP;uniform sampler2D uA,uB,uC,uD;uniform sampler3D uLut;uniform vec4 uK,uG;uniform vec2 uAs;out vec4 o; // blur, bloom, exposure, seed; flash, shafts
vec3 S(vec2 p){return dec(textureLod(uA,p,0.).rgb);}
void main(){
  vec3 s=S(vP);
  if(uK.x>.0005){vec2 c=vP-vec2(.5,.56),q=(vP-vec2(.5,.30))*vec2(uAs.x,1.15);float r=length(c*uAs);vec2 k=c*uK.x*smoothstep(.10,.75,r)*smoothstep(.20,.38,length(q));s=(s+S(vP-k*.25)+S(vP-k*.5)+S(vP-k*.75)+S(vP-k))*.2;}
  if(uG.z>.01)s*=mix(1.,.50,uG.z*(1.-textureLod(uD,vP,0.).r));
  s+=dec(textureLod(uC,vP,0.).rgb)*uG.y;s+=dec(textureLod(uB,vP,0.).rgb)*uK.y;s*=uK.z;
  s*=1.-.36*smoothstep(.40,1.05,length((vP-.5)*vec2(1.05,1.)*1.35));
  vec3 e=log2(1.+max(s,0.)*24.)/log2(1.+24.*14.);vec3 g=texture(uLut,clamp(e,0.,1.)*(31./32.)+.5/32.).rgb;
  g+=(fract(sin(dot(gl_FragCoord.xy+uK.w,vec2(12.98,78.2)))*43758.5)-.5)*.009;g=mix(g,vec3(1.),uG.x);o=vec4(g,dot(g,vec3(.3,.59,.11)));}`];
SH.fxaa=[FULL_VS,`in vec2 vP;uniform sampler2D uA;uniform vec4 uK;out vec4 o; // texel, sharpen
void main(){
  vec2 t=uK.xy;vec4 m=textureLod(uA,vP,0.);float nw=textureLod(uA,vP+vec2(-t.x,-t.y),0.).a,ne=textureLod(uA,vP+vec2(t.x,-t.y),0.).a,sw=textureLod(uA,vP+vec2(-t.x,t.y),0.).a,se=textureLod(uA,vP+t,0.).a;
  float lo=min(m.a,min(min(nw,ne),min(sw,se))),hi=max(m.a,max(max(nw,ne),max(sw,se)));vec3 c=m.rgb;
  if(hi-lo>max(.035,hi*.11)){vec2 d=vec2(-((nw+ne)-(sw+se)),(nw+sw)-(ne+se));float r=max((nw+ne+sw+se)*.03125,.0078);d=clamp(d/(min(abs(d.x),abs(d.y))+r),-8.,8.)*t;
    vec3 a=.5*(textureLod(uA,vP+d*(1./3.-.5),0.).rgb+textureLod(uA,vP+d*(2./3.-.5),0.).rgb),b=a*.5+.25*(textureLod(uA,vP-d*.5,0.).rgb+textureLod(uA,vP+d*.5,0.).rgb);float l=dot(b,vec3(.3,.59,.11));c=l<lo||l>hi?a:b;}
  // sharpen by local contrast, so a picture stretched to the phone's screen stays crisp without halos
  vec3 n1=textureLod(uA,vP+vec2(0.,t.y),0.).rgb,n2=textureLod(uA,vP-vec2(0.,t.y),0.).rgb,n3=textureLod(uA,vP+vec2(t.x,0.),0.).rgb,n4=textureLod(uA,vP-vec2(t.x,0.),0.).rgb,mn=min(c,min(min(n1,n2),min(n3,n4))),mx=max(c,max(max(n1,n2),max(n3,n4))),w=-sqrt(clamp(min(mn,1.-mx)/max(mx,vec3(.004)),0.,1.))*mix(.06,.195,uK.z);
  c=clamp(((n1+n2+n3+n4)*w+c)/(1.+4.*w),mn*.86,mix(mx,vec3(1.),.10));
  o=vec4(c,1.);}`];

// cherry petals (Japan) or yellow leaves (Pakistan) drifting past
SH.petal=[COMMON+`uniform vec4 uTint;out vec2 vQ;out vec3 vC;
float h(float n){return fract(sin(n)*43758.5453);}
void main(){float i=float(gl_InstanceID),t=uCam.w;vec3 b=vec3(30.,11.,30.),p=vec3(h(i*1.7),h(i*3.1+4.),h(i*5.3+9.))*b;p+=vec3(sin(t*.7+i)*1.2+t*.9,-t*(.7+.6*h(i)),cos(t*.6+i*1.3)*1.2);p=mod(p-uCam.xyz,b)-b*.5;
  vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;float a=t*(1.5+2.*h(i+2.))+i,c=cos(a),s=sin(a);vec3 u=vec3(c,s*.6,s*.8),v=vec3(-s*.5,c,.6*s);vQ=q;float k=.055*(.7+.6*h(i+7.));vec3 w=uCam.xyz+p+(u*q.x+v*q.y*.72)*k*step(1.3,length(p));vC=uTint.rgb*(.75+.4*h(i+5.));gl_Position=uVP*vec4(w,1.);}`,
LIGHT+`in vec2 vQ;in vec3 vC;out vec4 o;void main(){if(dot(vQ,vQ)>1.)discard;o=enc(vC*(env(vec3(0.,1.,0.),6.5)*uSkyA.rgb+uSunC.rgb*.42+uLampC.rgb*.30));}`];

// ---------- inside the car ----------
SH.cabin=[MESH_IN+`layout(location=5)in vec4 aX;layout(location=6)in vec4 aY;layout(location=7)in vec4 aZ;layout(location=8)in vec4 aK;layout(location=9)in vec4 aS;layout(location=10)in vec4 aT;`+COMMON+`uniform vec3 uBQ,uBU,uBF,uBO;out vec3 vW,vN,vP,vL;out vec2 vU;out vec4 vC;flat out vec4 vM,vK,vS;
void main(){vec4 q=vec4(aP,1.);vec3 n=aN.xyz;vW=vec3(dot(aX,q),dot(aY,q),dot(aZ,q));vec3 lx=vec3(aX.x,aY.x,aZ.x),ly=vec3(aX.y,aY.y,aZ.y),lz=vec3(aX.z,aY.z,aZ.z);vN=lx*n.x/max(dot(lx,lx),1e-9)+ly*n.y/max(dot(ly,ly),1e-9)+lz*n.z/max(dot(lz,lz),1e-9);
  vec3 d=vW-uBO;vP=vec3(dot(d,uBQ),dot(d,uBU),dot(d,uBF));vL=aP;vU=aU;vC=vec4(aC.rgb*aC.rgb,aN.w*.5+.5);vM=aM;vK=aK;vS=aS;gl_Position=uVP*vec4(vW,1.);}`,
'#define CABIN 1\n'+LIGHT+`in vec3 vW,vN,vP,vL;in vec2 vU;in vec4 vC;flat in vec4 vM,vK,vS;uniform vec3 uBQ,uBU,uBF;uniform sampler2D uCab,uMir;
uniform vec4 uWf,uWs[3],uPl,uWd,uSz,uBk,uGl,uGp;out vec4 o; // window cut-outs, then the planes the sun comes through
float sm(float a,float b,float x){return smoothstep(a,b,x);}
float sunIn(vec3 p,vec3 s){float L=0.;if(uBk.y<-90.)return 1.; // out in the open on a bike

  vec3 B=vec3(0.,uPl.x,uPl.y),n=normalize(vec3(0.,uPl.y-uPl.w,uPl.z-uPl.x));float d=dot(s,n);
  if(d>.02){float t=dot(B-p,n)/d;if(t>0.){vec3 h=p+s*t;float e=.012+.012*t,k=(h.y-uPl.x),H=uPl.z-uPl.x,w=mix(uWd.x,uWd.y,clamp(k/H,0.,1.))-.045;L+=sm(.01,.01+e,k)*(1.-sm(H-.03-e,H-.03,k))*(1.-sm(w-e,w,abs(h.x)));}}
  if(abs(s.x)>.03){float t=(sign(s.x)*uWd.z-p.x)/s.x;if(t>0.){vec3 h=p+s*t;float e=.012+.012*t;float y=sm(uGp.w,uGp.w+e,h.y)*(1.-sm(uWd.w-e,uWd.w,h.y));L+=y*(sm(uSz.x,uSz.x+e,h.z)*(1.-sm(uSz.y-e,uSz.y,h.z))+sm(uSz.z,uSz.z+e,h.z)*(1.-sm(uSz.w-e,uSz.w,h.z)));}}
  if(uBk.x<8.&&s.z<-.03){float t=(mix(uBk.x,uBk.z,.5)-p.z)/s.z;if(t>0.){vec3 h=p+s*t;L+=sm(uBk.w,uBk.w+.05,h.y)*(1.-sm(uBk.y-.05,uBk.y,h.y))*(1.-sm(uWd.x-.12,uWd.x-.06,abs(h.x)));}}
  if(uWf.w>.5&&s.y>.1){float t=(uPl.z+.03-p.y)/s.y;vec3 h=p+s*t;L+=.30*step(0.,t)*(1.-sm(uWd.y-.06,uWd.y,abs(h.x)))*(1.-sm(uPl.w-.10,uPl.w-.04,h.z));}
  return min(L,1.);}
float holes(vec2 q){ // <0 inside a window
  float d=9.;vec2 a=vec2(max(uWf.x-q.x,q.x-uWf.y),3.02-q.y);d=min(d,length(max(a+.10,0.))-.10+min(max(a.x,a.y)+.10,0.));
  if(uBk.x<8.){vec2 b=vec2(max(uWs[2].z-q.x,q.x-uWs[2].w),3.05-q.y);d=min(d,length(max(b+.10,0.))-.10+min(max(b.x,b.y)+.10,0.));}
  float t=(q.y-.30)/1.72;for(int i=0;i<3;i++){vec4 w=uWs[i];if(i==2&&w.x>90.)break;float l=mix(w.x,i==2?w.x:w.z,t),r=mix(w.y,i==2?w.y:w.w,t);if(i==2)break;vec2 c=vec2(max(l-q.x,q.x-r),max(.30-q.y,q.y-2.02));d=min(d,length(max(c+.10,0.))-.10+min(max(c.x,c.y)+.10,0.));}
  if(uWf.w>.5){vec2 c=vec2(max(1.95-q.x,q.x-3.95),3.1-q.y);d=min(d,length(max(c+.1,0.))-.1+min(max(c.x,c.y)+.1,0.));}
  return d;}
void main(){
  int f=int(vM.w+.5);vec3 N=normalize(vN),V=normalize(uCam.xyz-vW),al=vC.rgb,em=vec3(0.);if(dot(N,V)<0.)N=-N;float ro=vM.y/255.,me=vM.z/255.,ao=vC.a,coat=0.,night=smoothstep(.2,1.,uLampC.a)+(1.-vS.z)*.8,sss=0.;night=min(night,1.);
  if(f==8){float d=holes(vU);if(d<0.)discard;al*=mix(.10,1.,smoothstep(.10,.13,d));ro=.9;vec4 n=texture(uNoise,vL.xz*9.);al*=.9+.2*n.a;}
  else if(f==0){vec4 n=texture(uNoise,vL.xz*7.+vL.yx*5.);N=normalize(N+(n.r-.5)*uBQ*.22+(n.g-.5)*uBU*.22);al*=.88+.24*n.a;}
  else if(f==1||f==13){vec4 n=texture(uNoise,vU*vec2(5.,5.)+vL.zy*3.),m=texture(uNoise,vL.xy*17.+vL.zz*11.);N=normalize(N+((n.r-.5)*.30+(m.r-.5)*.34)*uBQ+((n.g-.5)*.30+(m.g-.5)*.34)*uBU);al*=.80+.30*m.a+.12*n.b;ro=clamp(ro+(m.a-.5)*.2,.2,1.);}
  else if(f==2){vec2 q=vU*620.;float w=.5+.5*sin(q.x)*sin(q.y);vec4 n=texture(uNoise,vL.xy*11.+vL.zz*7.);al*=.72+.22*w+.30*(n.a-.3);N=normalize(N+((n.r-.5)*uBQ+(n.g-.5)*uBU)*.35);ro=.95;}
  else if(f==3){vec2 q=vL.xy*vec2(170.,170.)+vL.z*120.;vec2 c=floor(q);float t=mod(c.x+c.y,4.),k=step(t,1.5);vec2 r=fract(q)-.5;al=mix(vec3(.010,.011,.013),vec3(.050,.053,.060),k*(1.-abs(r.x)*.7)+.12);N=normalize(N+(k*2.-1.)*.10*uBQ);ro=.30;coat=1.;}
  else if(f==4){vec4 n=texture(uNoise,vec2(vU.x*.55,vU.y*6.)),m=texture(uNoise,vec2(vU.x*2.3,vU.y*31.));float g=n.b*.7+m.b*.3;al*=.40+1.15*g*g+.25*sin((vU.y+n.b*.03)*420.)*.3;ro=.32;coat=.9;}
  else if(f==5){vec4 n=texture(uNoise,vL.xy*vec2(30.,2.5));ro=clamp(ro+(n.a-.5)*.10,.05,1.);}
  else if(f==6){vec3 t=texture(uCab,vU).rgb;al=t*t;coat=.25;float yy=vU.y*1024.,k=yy<396.||yy<604.&&vU.x<.64?1.5*uWf.z:yy<604.?.05:.20;em=al*uGl.rgb*night*k;}
  else if(f==7){vec3 t=texture(uCab,vU).rgb;t*=t;al=t*.02;em=t*mix(.85,.55,night);coat=.5;ro=.2;}
  else if(f==9){vec4 n=texture(uNoise,vL.xy*23.+vL.zz*15.);N=normalize(N+((n.r-.5)*uBQ+(n.g-.5)*uBU)*.16);al*=.90+.20*n.b;sss=1.;}
  else if(f==10){vec3 m=dec(texture(uMir,vU).rgb);o=enc(m*.82+vec3(.004));return;}
  else if(f==11){al=vK.a>0.?vK.rgb:al;em=al*mix(.08,2.2,night)*mix(vec3(1.),uGl.rgb,.25);}
  if(f==1&&vM.x>.5)al*=.8;
  vec3 S=uSun.xyz,sl=vec3(dot(S,uBQ),dot(S,uBU),dot(S,uBF)),nl3=vec3(dot(N,uBQ),dot(N,uBU),dot(N,uBF)),H=normalize(S+V),R=reflect(-V,N);
  float sh=sunIn(vP,sl)*shadow(vW,N)*vS.z*.72,nl=max(dot(N,S),0.),nv=clamp(dot(N,V),.04,1.),nh=max(dot(N,H),0.),a=max(ro*ro,.004),a2=a*a,q=nh*nh*(a2-1.)+1.;
  if(sss>0.)nl=clamp((dot(N,S)+.25)/1.25,0.,1.);
  // light from the sky comes in through the glass: strongest high up and facing forward
  float hi=smoothstep(uPl.x-.62,uPl.x+.06,vP.y),fw=.5+.5*dot(nl3,vec3(0.,.55,.83)),oc=(.17+.95*hi*mix(.45,1.,fw))*ao;
  vec3 amb=(env(N,6.5)*.55+env(normalize(uBU+uBF*.8),6.5)*.5)*uSkyA.rgb*vec3(1.10,1.02,.92)*oc*vS.z+uSunC.rgb*vec3(1.,.93,.82)*max(uSun.y,.0)*uSun.w*.030*ao*vS.z;
  vec3 lampl=uLampC.rgb*vS.w*(.10+.5*hi*max(dot(nl3,normalize(vec3(.15,.75,.6))),0.))*ao+TL*uTun.z*(1.-vS.z)*(.34+1.05*hi*(.5+.5*nl3.y+.4*nl3.z))*ao*(.60+.55*pow(.5+.5*cos(6.2832*(vS.x*1.5+vP.z/6.)),3.));
  vec3 gd=uGp.xyz-vP;float g2=dot(gd,gd);vec3 gw=uGl.rgb*night*uGl.a*(.35+.65*max(dot(nl3,gd*inversesqrt(g2)),0.))/(1.+g2*55.);
  vec3 F0=mix(vec3(.04),al,me),c=al*(1.-me)*(amb+uSunC.rgb*nl*sh+lampl+gw);
  if(sss>0.){float nd=dot(N,S);vec3 w3=vec3(.62,.24,.14),wr=clamp((vec3(nd)+w3)/(1.+w3),0.,1.)-clamp(nd,0.,1.);float bk=pow(clamp(dot(-V,normalize(S+N*.4)),0.,1.),2.5);c+=al*uSunC.rgb*sh*wr*vec3(1.05,.55,.42)*.8+vec3(.62,.13,.06)*(uSunC.rgb*sh*bk*.42+amb*.30*pow(1.-clamp(dot(N,V),0.,1.),1.6));}
  if(f==2)c+=al*pow(1.-nv,3.)*amb*1.2;
  vec3 e=env(R,1.5+ro*5.)*uSkyA.rgb*vS.z,e2=e*smoothstep(-.25,.75,dot(vec3(dot(R,uBQ),dot(R,uBU),dot(R,uBF)),vec3(0.,.5,.85)))*(.40+.60*hi)+amb*.75+uLampC.rgb*vS.w*.05+gw*.4;
  c+=e2*(F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.))*ao;c+=min(a2/(q*q)*.5/mix(2.*nl*nv,nl+nv,a),16.)*F0*nl*uSunC.rgb*sh*ao;
  if(coat>0.){float F=(.04+.96*pow(1.-nv,5.))*coat;c=c*(1.-F)+e2*F*1.2+uSunC.rgb*sh*pow(nh,700.)*2.5*coat;}
  o=enc(c+em);}`];
// rain on the windscreen: drops that sit, grow, and are swept off by the wipers
SH.glass=[MESH_IN+`layout(location=5)in vec4 aX;layout(location=6)in vec4 aY;layout(location=7)in vec4 aZ;`+COMMON+`out vec3 vW;out vec2 vU;void main(){vec4 q=vec4(aP,1.);vW=vec3(dot(aX,q),dot(aY,q),dot(aZ,q));vU=aU;gl_Position=uVP*vec4(vW,1.);}`,
LIGHT+`in vec3 vW;in vec2 vU;uniform vec4 uPv,uPh;uniform vec3 uBQ,uBU;uniform sampler2D uMir;out vec4 o; // two pivots; phase, blade length, amount
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float since(vec2 p){float t=9.;for(int i=0;i<2;i++){vec2 d=p-(i==0?uPv.xy:uPv.zw);float r=length(d),a=atan(d.x,d.y);if(r<uPh.y&&r>.13&&a<1.46&&a>-.10){float b=(1.46-a)/1.56,f=acos(1.-2.*b);t=min(t,min(mod(uPh.x-f,6.2831853),mod(uPh.x+f,6.2831853))/4.6);}}return t;}
void main(){
  vec3 V=normalize(vW-uCam.xyz),col=vec3(0.);float al=0.,age=since(vU);
  for(int l=0;l<3;l++){float s=l==0?.030:l==1?.017:.0095;vec2 g=vU/s+float(l)*7.3;g.x+=.5*mod(floor(g.y),2.);vec2 c=floor(g);float r1=h1(c),r2=h1(c+3.7),r3=h1(c+9.1),life=fract(uCam.w*(.05+.10*r3)+r2),born=r1*(l==2?.55:1.5);
    float k=smoothstep(born,born+.25,age)*step(r3,l==0?.26:.40)*uPh.z*smoothstep(1.,.92,life);vec2 q=(fract(g)-.5-(vec2(r2,r3)-.5)*.5)/mix(.16,.38,r1*sqrt(k+.001));q.y*=.86;float d=dot(q,q);
    if(d<1.&&k>.02){vec3 R=normalize(V-(uBQ*q.x+uBU*q.y)*1.5);vec3 e=pow(textureLod(uMir,clamp(gl_FragCoord.xy*uRes.zw-q*vec2(.07,.16),.01,.99),0.).rgb,vec3(2.2))*uPh.w*mix(1.25,.55,d*d)+env(R,1.)*.12+uLampC.rgb*.16*smoothstep(.5,.0,length(q-vec2(-.3,.45)))+uSunC.rgb*.10*smoothstep(.45,.0,length(q-vec2(-.3,.45)));float a=smoothstep(1.,.55,d)*.66;col=mix(col,e,a);al=max(al,a);}}
  // a thin wet film just before the blade comes back
  float film=smoothstep(.2,1.2,min(age,1.2))*.05*uPh.z;col=mix(uFogA.rgb*film,col,al);al=max(al,film);
  #ifndef HDR
  col=sqrt(col/12.);
  #endif
  o=vec4(col*(al>.06?1.:1.),al);}`];
