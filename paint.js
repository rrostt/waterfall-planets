/* Light, pigments and the painting passes: everything that turns 3D into watercolor. */
self.Paint=()=>{
const T=THREE,{rng,mix}=Land,V=T.Vector3,rgb=Land.rgb;
const sheet=(()=>{ // paper height, plus three slow noises used as wash, wobble and bloom
  const n=512,d=new Uint8Array(n*n*4),g=(s,f)=>{const t=Float32Array.from({length:f*f},rng(s));return(x,y)=>{x=x*f/n;y=y*f/n;const a=x|0,b=y|0;x-=a;y-=b;x=x*x*(3-2*x);y=y*y*(3-2*y);const q=(i,j)=>t[(j%f)*f+i%f];return mix(mix(q(a,b),q(a+1,b),x),mix(q(a,b+1),q(a+1,b+1),x),y)}};
  const oct=(s,f,o,k)=>{const l=[...Array(o)].map((_,i)=>g(s+i,f<<i));return(x,y)=>{let v=0,a=1,t=0;for(const q of l){v+=a*q(x,y);t+=a;a*=k}return v/t}};
  const ch=[oct(1,64,3,.8),oct(20,4,6,.55),oct(40,4,6,.6),oct(60,5,5,.6)];
  for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++)for(const f of ch)d[i++]=Math.max(0,Math.min(255,((f(x,y)-.5)*1.7+.5)*255));
  const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})();
const vol=(()=>{const n=32,d=new Uint8Array(n**3*4),r=rng(5);for(let i=0;i<d.length;i++)d[i]=r()*255;const t=new T.Data3DTexture(d,n,n,n);t.format=T.RGBAFormat;t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.magFilter=t.minFilter=T.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return t})();

const lights={
 Dawn:{top:'#a9b8ea',mid:'#f6bfd2',bot:'#fee0b4',light:[1.04,.97,.93],shade:[.8,.69,.92],haze:'#fbcdd6',sun:[.75,.42,.62],night:0,disc:[.84,.42],glow:'#fff0b8'},
 Day:{top:'#7cc4ec',mid:'#b4e3ee',bot:'#fde0d2',light:[1.03,1.01,.97],shade:[.7,.75,.96],haze:'#c4e8f3',sun:[-.55,.68,.62],night:0,disc:[.13,.86],glow:'#fff8e6'},
 Dusk:{top:'#7f79cc',mid:'#ef94ad',bot:'#fdc88c',light:[1.06,.9,.84],shade:[.62,.49,.84],haze:'#f4a5b5',sun:[-.78,.36,.6],night:.25,disc:[.13,.4],glow:'#ffd98a'},
 Night:{top:'#1e2a66',mid:'#3f4d9c',bot:'#8583c6',light:[.76,.8,.98],shade:[.36,.38,.62],haze:'#6474bd',sun:[.5,.66,.6],night:1,disc:[.86,.84],glow:'#eef0ff'}};
for(const l of Object.values(lights))for(const q in l)if(typeof l[q]=='string')l[q]=rgb(l[q]);
/* each world tints the hour's sky with its own washes; dim keeps the mushroom world in twilight */
const skies=[{a:0},{a:.62,top:'#9fb9d6',mid:'#fddcae',bot:'#f9b58f'},{a:.6,top:'#93b6ec',mid:'#d9e6fc',bot:'#f6dff2'},{a:.62,top:'#4fc4d3',mid:'#a8ecdc',bot:'#ffd3bd'},{a:.72,top:'#5648a0',mid:'#a878cc',bot:'#f3a9cd',dim:.5}].map(s=>{for(const q in s)if(typeof s[q]=='string')s[q]=rgb(s[q]);return s});

const u=v=>({value:v}),v3=()=>u(new V());
const U={uT:u(0),uR:u(0),uN:u(vol),uP:u(sheet),uSun:u(new V(-.5,.7,.6)),uLight:u(new V(1,1,1)),uShade:v3(),uHaze:v3(),uNight:u(0),uTop:v3(),uMid:v3(),uBot:v3(),uTop2:v3(),uMid2:v3(),uBot2:v3(),uGlow:v3(),uDisc:v3(),uWash:u(new V(0,0,-1e5)),uPan:u(new T.Vector2()),
 uSh:u(null),uShM:u(new T.Matrix4()),uPx:u(1),uFar:u(40),uBox:u(new T.Vector4()),uRes:u(new T.Vector2()),uC:v3(),uSpeed:u(0),uEye:u(new T.Vector2(.5,.5)),uNF:u(new T.Vector2(1,260)),uSky:u(0),uNear:u(0),uHare:u(new V(0,-99,0))};

/* ---------- pigments ---------- */
const lib=`precision highp float;precision highp sampler3D;
uniform float uT,uNight,uRim,uFar,uCut,uNear;uniform sampler3D uN;uniform vec3 uSun,uLight,uShade,uHaze,uCtr;uniform sampler2D uSh;uniform mat4 uShM;
float ns(vec3 p){return texture(uN,p/32.).r;}
float fb(vec3 p){return ns(p)*.55+texture(uN,p/14.7+.3).g*.3+texture(uN,p/6.9+.6).b*.15;}
vec3 pig(vec3 c,float d){return clamp(c-(c-c*c)*(d-1.),0.,1.);}
float shd(vec3 w,vec3 N,float n){vec4 q=uShM*vec4(w+N*.045,1.);vec3 p=q.xyz*.5+.5;if(min(p.x,p.y)<.001||max(p.x,p.y)>.999)return 1.;p.xy+=(n-.5)*.004;float s=0.;
 for(int i=0;i<9;i++){vec2 o=vec2(float(i%3)-1.,float(i/3)-1.)*.00075;s+=step(p.z-.0016,texture2D(uSh,p.xy+o).r);}return s/9.;}
vec3 paint(vec3 b,vec3 N,vec3 w,vec3 o){
 vec3 E=normalize(cameraPosition-w);float dist=length(cameraPosition-w),near=smoothstep(34.,12.,dist);
 float n=fb(o*1.3),f=ns(o*5.5),st=ns(vec3(o.x*4.,o.y*17.,o.z*4.)+n*5.),fine=texture(uN,o*.55+.2).g-.5;
 float nl=dot(N,uSun),s=shd(w,N,f);
 float l=smoothstep(-.4,.5,nl+(n-.5)*.5+fine*.12*near)*.55+smoothstep(.3,.58,nl+(n-.5)*.6+(f-.5)*.22+fine*.22*near)*.45;l*=mix(.3,1.,s);
 vec3 c=mix(b*uShade,mix(b*uLight,vec3(1.),.08*(1.-uNight)),l);
 float bounce=clamp(dot(N,normalize(w-uCtr))*-.5+.5,0.,1.)*(1.-l);c=mix(c,c*mix(vec3(1.),uHaze*1.25,.5),bounce*.5);         // sky light in the shadows
 c=mix(c,vec3(1.),smoothstep(.72,1.05,l*nl+(f-.5)*.4+fine*.2)*.36*(1.-uNight));
 c=mix(pow(c,vec3(.8)),vec3(1.),.05*(1.-uNight));
 c=pig(c,1.+(n-.5)*1.1+(f-.5)*.5+(st-.5)*.55+fine*.6*near);
 float r=(1.-max(dot(normalize(w-uCtr),E),0.))*uRim;c=mix(c,uHaze,r*r*r*r*.3);
 return mix(c,mix(uHaze,vec3(1.),.12*(1.-uNight)),smoothstep(uFar+12.,uFar+75.,dist)*.5);}`;
const uni=x=>Object.assign({},U,x);
const mat=(o={})=>new T.ShaderMaterial({side:o.side??T.FrontSide,uniforms:uni({uSway:u(o.sway||0),uFlap:u(o.flap||0),uCtr:u(o.ctr||new V()),uRim:u(o.rim??1),uCut:o.cut||u(0),...(o.own?{uNear:u(0),uShM:u(new T.Matrix4().makeTranslation(9,9,9)),uShade:u(new V(.93,.88,.97))}:{}),...(o.solid?{uNear:u(0)}:{}),uWave:o.wave||u(new T.Vector4(0,1,0,-99))}),
 vertexShader:`attribute vec3 aC;attribute vec2 aM;varying vec3 vC,vN,vW,vO;varying float vK;uniform float uT,uR,uSway,uFlap;uniform vec4 uWave;uniform vec3 uHare;
 #ifdef USE_INSTANCING
 attribute vec3 iC;attribute vec2 iB;
 #endif
 void main(){vec3 p=position,n=normal;vC=aC;vK=aM.y;
 #ifdef USE_INSTANCING
  float a=max(uT-iB.x,0.);p*=1.-exp(-4.5*a)*cos(7.*a);
  p.y+=abs(p.x)*sin(uT*uFlap+iB.y)*step(.01,uFlap)*.9;
  vec3 g=instanceMatrix[3].xyz;float k=p.y*p.y*uSway,wv=sin(uT*1.3+g.x*1.1+g.z*1.3)+.5*sin(uT*2.7+iB.y);
  p.x+=k*wv;p.z+=k*.6*cos(uT*1.7+iB.y+g.y);
  float q=acos(clamp(dot(normalize(g),uWave.xyz),-1.,1.)),tw=uR-uWave.w-q*.75,bump=tw>0.?exp(-tw*3.2)*sin(tw*11.):0.;p.y*=1.+bump*.55*step(uFlap,.01);
  vC=mix(aC,aC*iC,aM.x);p=(instanceMatrix*vec4(p,1.)).xyz;n=mat3(instanceMatrix)*n;
  p+=normalize(g)*max(bump,0.)*.32*step(uFlap,.01);
  p+=normalize(g-uHare+.0001)*smoothstep(.5,.06,length(g-uHare))*length(p-g)*.65*step(.05,uSway);   // flowers lean out of the hare's way
 #endif
  vO=p;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:lib+`varying vec3 vC,vN,vW,vO;varying float vK;
 void main(){vec3 N=normalize(vN);
  if(uNear>0.&&length(cameraPosition-vW)<uNear*(.92+.16*texture(uN,vO*.9).g))discard;
  if(uCut>0.&&texture(uN,vO*.16).g*.8+.1<uCut)discard;
  if(vK>1.5&&vK<3.5){float e=abs(dot(N,normalize(cameraPosition-vW)));if(e<.36*texture(uN,vO*(vK>2.5?.13:.45)).a)discard;}
  vec3 c=paint(vC,N,vW,vO);if(vK>.5&&vK<1.5)c=mix(c,vec3(1.,.86,.5),clamp(uNight*1.3,0.,1.));
  if(vK>3.5)c=mix(c,mix(vC,vec3(1.),.25),.45+.35*uNight);
  gl_FragColor=vec4(c,1.);}`});
const waterMat=(ribbon,o)=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:uni({uCtr:u(o.ctr),uRim:u(1),uCut:o.cut||u(0),uWA:u(new V(...rgb(o.a))),uWB:u(new V(...rgb(o.b))),uWD:u(new V(...rgb(o.d))),uWG:u(o.g||0)}),
 vertexShader:`attribute vec3 aS;varying vec3 vS,vN,vW,vO;uniform float uT;void main(){vec3 p=position;${ribbon?'':'p*=1.+.0022*sin(uT*1.1+p.x*3.+p.z*2.)+.0016*sin(uT*.8+p.y*5.);'}vS=aS;vO=position;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:lib+`uniform vec3 uWA,uWB,uWD;uniform float uWG;varying vec3 vS,vN,vW,vO;void main(){if(uCut>0.&&texture(uN,vO*.16).g*.8+.1<uCut)discard;vec3 N=normalize(vN),c;`+(ribbon?`
  float v=vS.y,F=max(vS.z,0.),out_=max(-vS.z,0.),k=vS.x-uT;
  float a=ns(vec3(v*4.5+3.,k*2.6,vS.x*.02)),b=ns(vec3(v*11.,k*3.6+9.,4.)),t=ns(vec3(v*24.,k*3.+2.,12.)),s=a*.45+b*.33+t*.22;
  float edge=abs(v)+(ns(vec3(v*2.,k*3.,8.))-.5)*.42*(.4+F);edge+=out_*(.55+(a+b-1.)*1.6)*1.1;if(edge>.98)discard;
  c=mix(mix(uWB,uWD,.45),mix(uWA,uWB,.5),smoothstep(.3,.7,a));
  c=mix(c,vec3(1.),smoothstep(.58,.68,s)*.75);
  vec3 f=mix(mix(uWD,uWB,.45),vec3(1.),smoothstep(.36,.53,s));f=mix(f,mix(uWD,uWB,.3),smoothstep(.62,.95,edge)*.8);
  f=mix(f,uWD*.92,smoothstep(.38,.3,t)*smoothstep(.6,.4,a)*.5);
  c=mix(c,f,F);vec3 raw=mix(c,vec3(1.),.15);c=mix(paint(c,N,vW,vO*.6),paint(c,normalize(mix(N,uSun,.55)),vW,vec3(v,k*.5,2.)),F*.85);
  c=mix(c,vec3(1.),F*smoothstep(.5,.6,s)*.7*(1.-uNight*.55));c=mix(c,raw,uWG);`:`
  float d=vS.x,n=fb(vO*1.6+uT*.03);
  c=mix(uWA,uWB,smoothstep(.02,.34,d+(n-.5)*.25));c=mix(c,uWD,smoothstep(.32,.8,d+(n-.5)*.35));
  float w=ns(vO*vec3(2.6,10.,2.6)+vec3(uT*.22,0.,uT*.12)),w2=ns(vO*vec3(6.,21.,6.)+vec3(-uT*.3,0.,uT*.2));c=pig(c,1.+smoothstep(.55,.75,w)*.6+smoothstep(.62,.8,w2)*.4);
  float ca=abs(ns(vO*3.3+uT*.16)-.5)+abs(ns(vO*3.9-uT*.13+7.)-.5);c=mix(c,vec3(1.),smoothstep(.1,.03,ca)*smoothstep(.5,.1,d)*.55);       // light nets in the shallows
  float foam=smoothstep(.6,.86,sin(d*40.-uT*1.25+n*9.))*smoothstep(.32,.04,d)*.85+smoothstep(.07,.035,d+(w2-.5)*.03);
  foam=max(foam,smoothstep(.8,.85,ns(vO*vec3(3.4,13.,3.4)+vec3(9.+uT*.3,0.,uT*.17)))*.8*vS.y);
  vec3 R=normalize(N+(vec3(w,w2,ns(vO*7.+uT*.4))-.5)*.5),Hh=normalize(uSun+normalize(cameraPosition-vW));foam=max(foam,smoothstep(.955,.985,dot(R,Hh)+(w2-.5)*.03)*.9);
  vec3 raw=c;c=mix(c,vec3(1.),clamp(foam,0.,1.));c=paint(c,N,vW,vO);c=mix(c,mix(raw,vec3(1.),foam*.8),uWG*.6);`)+`
  gl_FragColor=vec4(c,1.);}`});

/* ---------- brush, water and paper ---------- */
const FS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',quad=new T.Mesh(new T.PlaneGeometry(2,2)),qs=new T.Scene(),qc=new T.Camera();quad.frustumCulled=false;qs.add(quad);
const pass=(f,x)=>new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:uni(x),vertexShader:FS,fragmentShader:'precision highp float;varying vec2 v;uniform sampler2D uP,tA,tB,tD,tO;uniform vec2 uRes,uD,uPan,uNF,uEye;uniform vec4 uBox;uniform float uT,uNight,uSpeed,uPx,uSky;uniform vec3 uTop,uMid,uBot,uTop2,uMid2,uBot2,uGlow,uDisc,uC,uWash;vec3 pig(vec3 c,float d){return clamp(c-(c-c*c)*(d-1.),0.,1.);}float zd(vec2 q){float d=texture2D(tD,q).r;return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x));}'+f});
const tx=()=>u(null),d2=()=>u(new T.Vector2());
const sky=pass(`void main(){vec2 p0=vec2(v.x,1.-v.y)*uRes,p=p0+uPan;vec2 q=(p0-uBox.xy)/uBox.zw;q.y=1.-q.y;
 vec2 wq=p+(texture2D(uP,p/900.+.13).gb-.5)*260.+(texture2D(uP,p/260.).ba-.5)*50.;vec4 a=texture2D(uP,wq/1900.+.2),b=texture2D(uP,wq/700.+.37);float y=q.y-uSky/uBox.w+(a.g-.5)*.5+(b.b-.5)*.12;
 vec4 e0=texture2D(uP,p0/640.);float k=uWash.z-length(p0-uWash.xy)-(e0.b-.5)*300.-(texture2D(uP,p0/170.).g-.5)*60.,ws=smoothstep(0.,14.,k);          // the next world's sky bleeding in
 vec3 T1=mix(uTop,uTop2,ws),M1=mix(uMid,uMid2,ws),B1=mix(uBot,uBot2,ws);
 vec3 c=mix(B1,M1,smoothstep(.02,.46,y));c=mix(c,T1,smoothstep(.42,1.02,y));
 float w=a.b*.6+b.g*.4+(q.y-.5)*.1;                                    // clouds left as bare paper
 float cl=smoothstep(.55,.72,w)*(1.-uNight*.75);c=mix(c,mix(vec3(1.),B1,.18),cl*.8);
 float e=smoothstep(.028,.0,abs(w-.555));c=pig(c,1.+e*.4+(a.a-.5)*1.+(b.g-.5)*.6+smoothstep(26.,4.,abs(k-8.))*.9);           // dried tide lines
 float m=min(uBox.z,uBox.w);vec2 s=(q-uDisc.xy)*uBox.zw/m;float r=length(s)+(b.b-.5)*.03;
 c=mix(c,uGlow,smoothstep(.26,.0,r)*.7*uDisc.z*(1.-uNight*.6));
 float moon=1.-smoothstep(.054,.06,r);float bite=smoothstep(.05,.064,length(s-vec2(-.03,.018)));c=mix(c,vec3(1.,.995,.96),moon*uDisc.z*mix(1.,bite,uNight));
 float d=length((p0-uC.xy)/uC.z);c=mix(c,mix(vec3(1.),M1,.35+.3*uNight),smoothstep(1.55,.95,d+(a.g-.5)*.35)*.5);
 gl_FragColor=vec4(c,0.);}`,{});
// six soft sectors, turned by the paper so daubs never line up; a little of the crisp drawing is kept
const kuwa=pass(`void main(){float t=texture2D(uP,v*uRes/300.).g*9.;vec4 o=vec4(0.),c0=texture2D(tA,v);float W=0.;
 for(int k=0;k<6;k++){vec4 m=c0;vec3 q=c0.rgb*c0.rgb;for(int i=0;i<8;i++){float f=float(i),a=t+float(k)*1.0472+(mod(f,2.)-.5)*(i<2?.3:.62),r=1.1+1.05*floor(f*.5);
  vec4 c=texture2D(tA,v+vec2(cos(a),sin(a))*r*uD);m+=c;q+=c.rgb*c.rgb;}m/=9.;q=abs(q/9.-m.rgb*m.rgb);float w=1./(.03+pow((q.r+q.g+q.b)*190.,2.7));o+=m*w;W+=w;}o/=W;
 gl_FragColor=vec4(mix(o.rgb,c0.rgb,.28),o.a);}`,{tA:tx(),uD:d2()});
const blur=pass(`void main(){vec4 s=texture2D(tA,v)*.227;s+=(texture2D(tA,v+uD*1.385)+texture2D(tA,v-uD*1.385))*.316;s+=(texture2D(tA,v+uD*3.23)+texture2D(tA,v-uD*3.23))*.0703;gl_FragColor=s;}`,{tA:tx(),uD:d2()});
// soft pooling in creases, from pairs of depth samples so flat slopes stay clean
const pool=pass(`void main(){float z=zd(v);if(z>uNF.y*.9){gl_FragColor=vec4(0.);return;}vec2 a=vec2(uRes.y/uRes.x,1.)*uPx/uRes.y*.36/z;a=min(a,vec2(.06));float t=texture2D(uP,v*uRes/90.).g*12.,s=0.;
 for(int i=0;i<7;i++){float f=float(i),g=t+f*.88,r=.25+.75*fract(f*.618+t);vec2 o=vec2(cos(g),sin(g))*a*r;float h=z-.5*(zd(v+o)+zd(v-o));s+=smoothstep(.012,.13,h)*smoothstep(1.1,.35,h);}gl_FragColor=vec4(s/7.);}`,{tD:tx()});
const final=pass(`void main(){vec2 p=vec2(v.x,1.-v.y)*uRes;
 vec4 a=texture2D(uP,p/560.),b=texture2D(uP,p/190.+.21);float g=texture2D(uP,p/420.).r;
 float gx=texture2D(uP,(p+vec2(.9,.9))/420.).r;
 vec2 o=((a.ba-.5)*4.+(b.gb-.5)*2.6)/uRes;vec2 u=v+o;
 vec4 c=texture2D(tA,u);float calm=1.;vec2 sp=(v-uEye)*uSpeed;                 // brush drag while flying
 if(uSpeed>.001){vec2 rq=(v-uEye)*vec2(uRes.x/uRes.y,1.);float dr=smoothstep(.2,.46,length(rq));sp*=dr*(.35+1.3*texture2D(uP,p/47.).a);calm=1.-dr*min(1.,uSpeed*30.);c=c*.34+texture2D(tA,u-sp*.35)*.26+texture2D(tA,u-sp*.7)*.22+texture2D(tA,u-sp)*.18;}
 vec4 l=texture2D(tB,u);
 vec2 h=.6/uRes;float ao=(texture2D(tO,u+h*3.).r+texture2D(tO,u-h*3.).r+texture2D(tO,u+vec2(h.x,-h.y)*3.).r+texture2D(tO,u+vec2(-h.x,h.y)*3.).r)*.25;
 vec2 t=vec2(1.05)/uRes;float z=zd(u),ed=z>uNF.y*.9?0.:abs(zd(u+vec2(t.x,0.))+zd(u-vec2(t.x,0.))-2.*z)+abs(zd(u+vec2(0.,t.y))+zd(u-vec2(0.,t.y))-2.*z);
 float line=smoothstep(.0045,.02,ed/z)*smoothstep(.34,.52,b.a+(g-.5)*.35)*(1.-smoothstep(60.,95.,z))*calm;ao*=.3+.7*calm;           // a broken, sharpened-pencil contour
 float dl=dot(l.rgb-c.rgb,vec3(.36));
 float d=1.+clamp(dl*3.2,-.7,1.)+c.a*(1.-l.a)*1.1;                       // pigment pools at wet edges, thins beside them
 d+=ao*1.25+line*.75+(a.g-.5)*.65+(b.a-.5)*.3;
 float lum=dot(c.rgb,vec3(.33));d+=(.5-g)*(1.4-lum)*.8;                // granulation in the paper's valleys
 vec2 e=min(p-uBox.xy,uBox.xy+uBox.zw-p);float k=min(e.x,e.y)+(a.b-.5)*46.+(b.g-.5)*16.;
 d+=smoothstep(16.,3.,k)*.75;
 vec3 ink=mix(c.rgb,c.rgb*vec3(.86,.8,.95),clamp(ao*.8+line*.5,0.,1.));
 vec3 col=pig(mix(ink,vec3(dot(ink,vec3(.3,.55,.15))),-.14),d);
 col=mix(col,vec3(1.),smoothstep(.6,.86,g)*smoothstep(.62,.95,lum)*.32);   // pastel skipping over the tooth
 vec2 sg=(p+uPan)/30.,id=floor(sg);vec4 j=fract(sin(vec4(dot(id,vec2(127.1,311.7)),dot(id,vec2(269.5,183.3)),dot(id,vec2(419.2,371.9)),dot(id,vec2(83.7,241.1))))*43758.5);
 float sr=mix(.7,2.3,j.a*j.a),st=1.-smoothstep(sr-.5,sr+.7,length(fract(sg)-.2-.6*j.gb)*30.+(b.g-.5)*2.);
 col=mix(col,vec3(1.,.99,.95),st*step(.45,j.r)*uNight*uNight*(1.-l.a)*(.75+.25*sin(uT*1.7+j.g*80.)));
 float m=smoothstep(0.,1.,k/7.+(.5-g)*1.3);
 vec3 paper=vec3(.985,.98,.965);col=mix(paper,col*vec3(1.,.997,.988),m);
 col+=(gx-g)*.12;gl_FragColor=vec4(col,1.);}`,{tA:tx(),tB:tx(),tD:tx(),tO:tx()});
const depth=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:`void main(){vec4 p=vec4(position,1.);
 #ifdef USE_INSTANCING
 p=instanceMatrix*p;
 #endif
 gl_Position=projectionMatrix*modelViewMatrix*p;}`,fragmentShader:'void main(){gl_FragColor=vec4(1.);}'});

const passes=gl=>{const rt=(o={})=>new T.WebGLRenderTarget(4,4,{depthBuffer:false,...o}),A=rt({depthBuffer:true,samples:4}),B=rt(),S1=rt(),S2=rt(),O=rt(),SH=rt({depthBuffer:true}),Z=4096;
  A.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);SH.setSize(Z,Z);SH.depthTexture=new T.DepthTexture(Z,Z,T.UnsignedIntType);U.uSh.value=SH.depthTexture;
  const sun=new T.OrthographicCamera(-10.6,10.6,10.6,-10.6,8,46);sun.layers.set(1);
  const draw=(m,to)=>{quad.material=m;gl.setRenderTarget(to);gl.render(qs,qc)},set=(m,k,t)=>m.uniforms[k].value=t;
  return{size(W,H,q){const w=Math.round(W*q),h=Math.round(H*q);A.setSize(w,h);B.setSize(w,h);for(const s of[S1,S2,O])s.setSize(w>>1,h>>1)},
   render(scene,cam,focus,W,H,pre,post){pre();sun.position.copy(U.uSun.value).multiplyScalar(26).add(focus);sun.lookAt(focus);sun.updateMatrixWorld();U.uShM.value.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse);
    scene.overrideMaterial=depth;gl.setRenderTarget(SH);gl.clear();gl.render(scene,sun);scene.overrideMaterial=null;post();
    gl.setRenderTarget(A);gl.clear();draw(sky,A);gl.setRenderTarget(A);gl.render(scene,cam);
    set(pool,'tD',A.depthTexture);draw(pool,O);
    set(kuwa,'tA',A.texture);kuwa.uniforms.uD.value.set(.8/W,.8/H);draw(kuwa,B);
    set(blur,'tA',B.texture);blur.uniforms.uD.value.set(1.9/W,0);draw(blur,S1);set(blur,'tA',S1.texture);blur.uniforms.uD.value.set(0,1.9/H);draw(blur,S2);
    set(final,'tA',B.texture);set(final,'tB',S2.texture);set(final,'tD',A.depthTexture);set(final,'tO',O.texture);draw(final,null)}}};
return{U,lights,skies,uni,mat,waterMat,passes,u}};
