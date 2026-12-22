/* The planets themselves, the hare, the flights between them, and the controls. */
{
const $=i=>document.getElementById(i),canvas=$('c'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const fail=m=>{$('wait').textContent=m;$('wait').style.opacity=1};
const start=()=>{
const T=THREE,{mix,sm,dot,norm,cross,ang,LL,frame,polar,rng,rgb,n3,specs}=Land,V=T.Vector3,Q4=T.Quaternion,rand=rng(23);
T.ColorManagement.enabled=false;
let gl;try{gl=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})}catch(e){return fail('These planets need WebGL, which this browser has turned off.')}
gl.autoClear=false;gl.info.autoReset=false;
const {U,lights,skies,uni,mat,waterMat,passes,u}=Paint(),K=Things(),{props,kinds,M4}=K,P=passes(gl),names=Object.keys(kinds);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.6,260),Y=new V(0,1,0),X=new V(1,0,0);
const pick=(a,r)=>a[r()*a.length|0],smooth=(a,b,x)=>sm(a,b,x);
let playing=!still,clk=0;

/* ---------- particles ---------- */
const dots=(to,n,fill,vs,fs,extra={})=>{const A={position:[],aV:[],aP:[],aC:[]};for(let i=0;i<n;i++)fill(i,(p,v,q,c)=>{A.position.push(...p);A.aV.push(...v);A.aP.push(...q);A.aC.push(...c)});const g=new T.BufferGeometry();for(const k in A)g.setAttribute(k,new T.Float32BufferAttribute(A[k],k=='aP'?4:3));
  const o=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,uniforms:uni({uB:u(-99),...extra}),
   vertexShader:`attribute vec3 aV,aC;attribute vec4 aP;varying vec3 vC;varying float vA,vR;uniform float uT,uR,uPx,uNight,uB;void main(){vec3 p=position;float z=aP.z,A=1.;vC=aC;vR=aP.x*9.;${vs}vec4 m=modelViewMatrix*vec4(p,1.);A*=smoothstep(.15,.8,-m.z);vA=A;gl_Position=projectionMatrix*m;gl_PointSize=max(1.,z*uPx/-m.z);if(A<.004)gl_Position=vec4(9.);}`,
   fragmentShader:`precision highp float;varying vec3 vC;varying float vA,vR;uniform sampler2D uP;uniform float uNight;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q),n=texture2D(uP,gl_PointCoord*.22+vR).g,lit=0.;float a;${fs}if(a<.01)discard;gl_FragColor=vec4(vC*mix(mix(vec3(1.),vec3(.72,.78,1.),uNight),vec3(1.),lit),a);}`}));o.frustumCulled=false;to.add(o);return o};
const flake='float w=cos(vR*3.),s=sin(vR*3.);q=mat2(w,s,-s,w)*q;q.y*=1.9;q.x+=q.y*q.y*.25;a=smoothstep(1.,.78,length(q))*.92*vA;',round='a=smoothstep(1.,.45,r+(n-.5)*.3)*vA;',lamp='lit=1.;a=min(1.,smoothstep(.42,.22,r)+smoothstep(1.,0.,r)*.5)*vA;';

/* ---------- a world ---------- */
const N=specs.length,ringR=27,rise=[0,9,11,-9,-6],worlds=Array(N).fill(null);
const waters=[{a:'#b3eddE',b:'#85d6e3',d:'#78b3e6'},{a:'#c6ecd9',b:'#86cfd0',d:'#6fa9cf'},{a:'#d6f1f7',b:'#a7d6ee',d:'#8fb0e4'},{a:'#c4f7e2',b:'#74dcd6',d:'#55b7dc'},{a:'#c8d3ff',b:'#a48fee',d:'#7f73d6',g:.55}];
const place=i=>{const a=i/N*Math.PI*2;return{phi:a,turn:0,pos:new V(Math.sin(a)*ringR,rise[i],Math.cos(a)*ringR)}};
const makeWorld=D=>{
  const w=Land.world(D.i),{S,R}=w,G=new T.Group(),rr=rng(600+D.i),tick=[],near=[];Object.assign(w,place(D.i),{G,tick,yaw:0,pitch:.06,kick:null,pad:D.pad,seen:D.i==0,wave:u(new T.Vector4(0,1,0,-99)),cut:u(0),log:[],posts:[]});scene.add(G);G.position.copy(w.pos);
  const opt={ctr:w.pos,wave:w.wave,cut:w.cut},solid=mat({...opt,solid:true}),both=mat({...opt,side:T.DoubleSide}),sway=mat({...opt,side:T.DoubleSide,sway:.09}),swayT=mat({...opt,side:T.DoubleSide,sway:.012}),wc={...waters[D.i],ctr:w.pos,cut:w.cut},sea=waterMat(false,wc),flow=waterMat(true,wc);
  const add=(g,m,cast=true,to=G)=>{const o=new T.Mesh(g,m);o.frustumCulled=false;if(cast)o.layers.enable(1);to.add(o);return o},A=(a,n)=>new T.BufferAttribute(a,n);
  const pair=(at,hi,lo,m)=>[hi,lo].map(ix=>{const g=new T.BufferGeometry();for(const k in at)g.setAttribute(k,at[k]);g.setIndex(A(ix,1));return add(g,m,false)});
  const land=pair({position:A(D.P,3),normal:A(D.Q,3),aC:A(D.C,3)},D.hi,D.lo,solid),ocean=pair({position:A(D.sP,3),normal:A(D.sQ,3),aS:A(D.sD,3)},D.sI,D.sL,sea);
  w.detail=on=>{if(w.fine===on)return;w.fine=on;land[0].visible=ocean[0].visible=on;ocean[1].visible=!on;land[1].layers.set(on?1:0);for(const o of near)o.visible=on};
  const seat=(d,y,s,yaw)=>{const q=new Q4().setFromUnitVectors(Y,new V(...d)).multiply(new Q4().setFromAxisAngle(Y,yaw));return new T.Matrix4().compose(new V(...d).multiplyScalar(R+y),q,typeof s=='number'?new V(s,s,s):new V(...s))};w.seat=seat;

  for(const q of w.discs){const e=frame(q.d),v=[],nn=[],aS=[],n=44,r6=7,vx=(i,j)=>{const r=q.r*1.12*i/r6,t=j/n*Math.PI*2,p=polar({d:q.d,e},r,t);v.push(...p.map(a=>a*(R+q.y)));nn.push(...p);aS.push(.03+.42*(1-i/r6),.3,0)};
    for(let i=0;i<r6;i++)for(let j=0;j<n;j++)for(const[a,b]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])vx(i+a,j+b);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));g.setAttribute('aS',new T.Float32BufferAttribute(aS,3));add(g,sea,false)}
  // each stream is one ribbon from lake to sea; aS.x is travel time, so the pattern stretches as it falls
  const ribbon=pts=>{const M=16,v=[],nn=[],aS=[],id=[];let t=rr()*9+3;pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],f=new V().subVectors(b.p,a.p).normalize(),up=p.p.clone().normalize(),side=(p.side||new V().crossVectors(f,up)).clone().normalize(),n=new V().crossVectors(side,f).normalize();
      if(i)t+=p.p.distanceTo(pts[i-1].p)/(p.v||.7);p.f=p.f??Math.min(1,Math.max(0,-f.dot(up)*1.5-.2));const F=Math.max(0,p.f);
      for(let j=0;j<=M;j++){const x=j/M*2-1,rip=(n3(j*.9,t*2.2,7)-.5)*.05*F,q=p.p.clone().addScaledVector(side,x*p.w).addScaledVector(n,(1-x*x)*.07*F+rip);v.push(q.x,q.y,q.z);const m=n.clone().addScaledVector(side,x*.6*F).normalize();nn.push(m.x,m.y,m.z);aS.push(t,x,p.f);if(i&&j){const k=i*(M+1)+j;id.push(k-M-2,k-M-1,k,k-M-2,k,k-1)}}});
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));g.setAttribute('aS',new T.Float32BufferAttribute(aS,3));g.setIndex(id);return g};
  for(const p of w.paths){const l=[];let sp=.7;for(let i=1;i<p.pr.length;i++){const a=p.pr[i-1],b=p.pr[i],k=Math.max(1,Math.ceil((b[0]-a[0])/.016));sp=b[2]?Math.min(3.2,sp+.25):.7;
      for(let j=i==1?0:1;j<=k;j++){const r=mix(a[0],b[0],j/k),y=mix(a[1],b[1],j/k),d=polar(p.m,r,p.t(r));l.push({p:new V(...d).multiplyScalar(R+y+.012),w:p.w*(1+.12*Math.sin(r*40)*(b[2]?0:1))*1.08,v:sp,f:r>p.end-.17?-(r-p.end+.17)/.17:undefined})}}add(ribbon(l),flow,false)}

  const tintOf=id=>S.tints?.[id]||props[id].tint;
  const tinted=(geo,m,t)=>{const c=geo.clone().applyMatrix4(m),q=rgb(t),a=c.attributes.aC.array,b=c.attributes.aM.array;for(let i=0;i<b.length/2;i++)if(b[i*2])for(let j=0;j<3;j++)a[i*3+j]*=q[j];return c};
  w.isles.forEach((s,k)=>{const g=new T.Group(),up=new V(...s.d),f=new V(...s.fd),x=new V().crossVectors(up,f),r=s.rad;g.matrixAutoUpdate=false;const base=new T.Matrix4().makeBasis(x,up,f).setPosition(up.clone().multiplyScalar(R+s.alt));G.add(g);
    const lathe=new T.LatheGeometry([[0,.12],[.35,.11],[.7,.06],[.93,0],[1,-.08],[.97,-.16],[.9,-.25],[.76,-.42],[.64,-.58],[.52,-.75],[.4,-.94],[.3,-1.12],[.2,-1.28],[.12,-1.42],[0,-1.58]].map(([a,b])=>new T.Vector2(a*r,b*r)),64),lp=lathe.attributes.position;
    for(let i=0;i<lp.count;i++){const a=lp.getX(i),b=lp.getY(i),c=lp.getZ(i),j=1+(n3(a*2.4+k*9,b*2.4,c*2.4+4)-.5)*(b<-.05?.55:.12)+(n3(a*7+k,b*7,c*7)-.5)*(b<-.1?.22:.03);lp.setXYZ(i,a*j,b*(b<-.3?j:1),c*j)}
    lathe.computeVertexNormals();const top=K.shape(lathe,S.pal.g1),tc=top.attributes.aC,tp=top.attributes.position,cs=[S.pal.g1,S.pal.g3,S.pal.r1,S.pal.r2,S.pal.r3,S.pal.r4].map(rgb);
    for(let i=0;i<tp.count;i++){const y=tp.getY(i)/r,e=n3(tp.getX(i)*5,y*5,tp.getZ(i)*5);tc.array.set(y>-.11-e*.08?cs[e>.55?1:0]:Math.sin(y*26+e*3)>.7?cs[5]:cs[y>-.45?2:y>-.9?3:4],i*3)}
    const parts=[top],pr=rng(k+90+D.i*7),t0=S.flora.trees[k%S.flora.trees.length],ti=tintOf(t0),tb=tintOf('bush');
    parts.push(tinted(props[t0].geo,M4([-.34*r,.08,-.25*r],[0,k,0],.88*r),ti[k%ti.length]),tinted(props.bush.geo,M4([.5*r,.04,-.35*r],[0,1,0],.8*r),tb[k%tb.length]),tinted(props.bush.geo,M4([-.62*r,.02,.3*r],[0,2,0],.55*r),tb[(k+1)%tb.length]));
    for(let i=0;i<54;i++){const a=pr()*6.28,q=Math.sqrt(pr())*.9*r;if(Math.abs(Math.sin(a)*q)<.24&&Math.cos(a)>0)continue;const id=i%3==2?'grass':S.flora.flowers[(k*2+i%4)%6],t=tintOf(id);parts.push(tinted(props[id].geo,M4([Math.sin(a)*q,.08-.06*(q/r)**3,Math.cos(a)*q],[0,pr()*6,0],.3+pr()*.24),t[i%t.length]))}
    add(K.merge(parts),both,true,g);
    const pts=[];for(let i=0;i<=6;i++)pts.push({p:new V(0,.13*r+.012-.02*i/6,mix(.05,.96,i/6)*r),w:.17+.02*Math.sin(i),v:.6,f:0,side:new V(1,0,0)});
    for(let i=1;i<=34;i++){const q=i/34;pts.push({p:new V(0,.12*r-q*q*(s.alt+.35)-q*.1,.96*r+Math.sqrt(q)*.3),w:.19+.14*q,v:.8+q*3,f:Math.min(1,q*8),side:new V(1,0,0)})}
    add(ribbon(pts),flow,false,g);s.hit=norm(up.clone().multiplyScalar(R+s.alt).addScaledVector(f,.96*r+.28).toArray());
    tick.push(t=>{g.matrix.copy(base).multiply(new T.Matrix4().makeTranslation(0,Math.sin(t*.55+k*1.9)*.09,0));g.matrixWorldNeedsUpdate=true})});

  // planting: one instanced mesh per kind
  const later=u=>D.i==0?(still?-9:.6+rr()*3.2):1e9,mesh={},small=[];w.mesh=mesh;
  const inst=(id,geo,m,cap,cast=true)=>{geo=geo.clone();const o=new T.InstancedMesh(geo,m,cap);o.count=0;o.frustumCulled=false;if(cast)o.layers.enable(1);geo.setAttribute('iC',new T.InstancedBufferAttribute(new Float32Array(cap*3),3));geo.setAttribute('iB',new T.InstancedBufferAttribute(new Float32Array(cap*2),2));G.add(o);
    o.put=(mx,c,born)=>{const i=o.count;if(i>=cap)return false;o.setMatrixAt(i,mx);geo.attributes.iC.setXYZ(i,...rgb(c));geo.attributes.iB.setXY(i,born,rr()*6.28);o.count++;o.instanceMatrix.needsUpdate=geo.attributes.iC.needsUpdate=geo.attributes.iB.needsUpdate=true;return true};return o};
  const trees=new Set(['blossom','round','pine','maple','snowpine','birch','willow','bigcap','palm']);
  for(const id of new Set([...names,'lily',...Object.keys(D.out)])){const l=D.out[id]||[],n=l.length/7,big=trees.has(id),grow=kinds[id]||id=='lily',p=props[id],m=mesh[id]=inst(id,p.geo,big?swayT:kinds[id]||id=='grass'?sway:both,n+(grow?450:0),id!='grass'),t=tintOf(id);
    for(let k=0;k<n;k++){const o=k*7;m.put(seat([l[o],l[o+1],l[o+2]],l[o+3],l[o+4],l[o+5]),t[l[o+6]%t.length],big?-9:later());if(big)w.posts.push({d:new V(l[o],l[o+1],l[o+2]),r:((/pine/.test(id)?.32:.17)*l[o+4]+.07)/R})}
    if(!big){near.push(m);small.push(m)}}
  for(const q of w.discs)for(let i=0;i<(q.r>.1?6:2);i++){const e=frame(q.d),a=rr()*6.28,r=q.r*(.55+rr()*.35);if(D.i!=2)mesh.lily.put(seat(polar({d:q.d,e},r,a),q.y+.01,.4+rr()*.25,rr()*6),pick(props.lily.tint,rr),later())}
  // on the first visit everything opens outward from where the hare lands
  w.bloom=d=>{if(w.seen)return;w.seen=true;const p=new V(),mx=new T.Matrix4();for(const m of small){const b=m.geometry.attributes.iB;for(let i=0;i<m.count;i++){m.getMatrixAt(i,mx);p.setFromMatrixPosition(mx).normalize();if(b.getX(i)>1e8)b.setX(i,playing?U.uT.value+p.angleTo(new V(...d))*.95+rr()*.35:-9)}b.needsUpdate=true}};

  /* small lives */
  const fwd=new V(),ob=new V(),rx=new V(),tm=new T.Matrix4();
  const ride=(o,d,d2,y,s,nose=0,roll=0)=>{ob.set(...d);fwd.set(...d2).sub(ob);fwd.addScaledVector(ob,-fwd.dot(ob)).normalize();rx.crossVectors(ob,fwd);tm.makeBasis(rx,ob,fwd);if(nose)tm.multiply(new T.Matrix4().makeRotationX(-nose));if(roll)tm.multiply(new T.Matrix4().makeRotationZ(roll));tm.scale(new V(s,s,s)).setPosition(ob.multiplyScalar(R+y));if(o){o.matrix.copy(tm);o.matrixWorldNeedsUpdate=true}return tm};w.ride=ride;
  const loose=o=>(o.matrixAutoUpdate=false,o),dry=d=>{for(let k=0;k<260;k++){const q=polar({d,e:frame(d)},.0012*k,k*2.4),h=w.H(...q);if(w.wet===null&&h>.14&&w.slope(q,h)<.4)return[q,h]}return[d,w.H(...d)]};
  const gate=(...a)=>{const o=stand(...a);w.posts.pop();return o},stand=(g,at,s,yaw,m=solid)=>{const[d,h]=dry(LL(...at)),o=loose(add(g,m));o.matrix.copy(seat(d,h-.05,s,yaw));w.posts.push({d:new V(...d),r:(.44*s+.08)/R});return{d,h,o}};
  const sail=(c,at,r,s)=>{const m={d:LL(...at)};m.e=frame(m.d);const o=loose(add(K.boat(c),both));tick.push(t=>{const a=t*s*2;ride(o,polar(m,r,a),polar(m,r,a+Math.sign(s)*.05),.02+.02*Math.sin(t*1.4+a),1,.06*Math.sin(t*1.2),.07*Math.sin(t*.9+r*30))})};
  const whale=at=>{const m={d:LL(...at)};m.e=frame(m.d);const o=loose(add(K.whale(),solid));tick.push(t=>{const n=Math.floor(t/11),q=(t-n*11)/2.8,k=Math.min(1,q),a=n*2.1;ride(o,polar(m,(k-.5)*.26+.02,a),polar(m,(k-.5)*.26+.04,a),q<1?-.55+1.75*Math.sin(Math.PI*k):-1,1.15,(.5-k)*2.1)})};
  const flock=(cols,lats)=>{const m=inst('b',K.wing,mat({...opt,side:T.DoubleSide,flap:7}),16);for(let i=0;i<16;i++)m.put(new T.Matrix4(),cols[i>>3],-9);tick.push(t=>{for(let i=0;i<16;i++){const f=i>>3,j=i%8,sd=j%2?1:-1,rk=Math.ceil(j/2),lat=lats[f]+10*Math.sin(t*.1+f*2)+sd*rk*2.4,lon=t*[7,-6][f]+f*140-(f?-1:1)*rk*2.6;m.setMatrixAt(i,ride(null,LL(lat,lon),LL(lat,lon+(f?-1:1)),2.1+f*.7+.12*Math.sin(t+i),.42))}m.instanceMatrix.needsUpdate=true})};
  const flutter=cols=>{const n=Math.min(50,D.anchors.length),m=inst('f',K.wing,mat({...opt,side:T.DoubleSide,flap:17}),n,false);near.push(m);for(let i=0;i<n;i++)m.put(new T.Matrix4(),pick(cols,rr),-9);tick.push(t=>{if(!w.fine)return;for(let i=0;i<n;i++){const a=D.anchors[i],e={d:a.d,e:a.e||(a.e=frame(a.d))},q=t*.5+i*2.4,p=x=>polar(e,.05+.03*Math.sin(x*1.7+i),x+.6*Math.sin(x*2.3));m.setMatrixAt(i,ride(null,p(q),p(q+.05),a.h+.22+.13*Math.sin(t*2.1+i),.24))}m.instanceMatrix.needsUpdate=true})};
  const clouds=(l,c)=>l.forEach(([lat,alt,s,p,z],i)=>{const o=loose(add(K.cloud(i+D.i*10),both));tick.push(t=>{const q=p*57.3+t*s*57.3;ride(o,LL(lat,q),LL(lat+1,q),alt+.06*Math.sin(t*.4+p),z)})});
  const jellies=(n,cols,al)=>{for(let i=0;i<n;i++){const o=loose(add(K.jelly(cols[i%cols.length]),both)),la=(i*37%80)-25,lo=i*137;tick.push(t=>{const q=lo+t*(1.4+.3*(i%3)),b=Math.sin(t*1.5+i*1.7);ride(o,LL(la+4*Math.sin(t*.2+i),q),LL(la+1,q+1),al+.35*(i%3)+.16*Math.sin(t*.75+i*1.7),.72*(1+.05*b),.12*Math.sin(t*.6+i))})}};
  const smokes=[],chim=(s,k)=>{const m=new V(.17,.86,-.14).applyMatrix4(s.o.matrix);smokes.push(m)};
  [()=>{const h=[['#f08e7e',[59,33],.5],['#8fa8e0',[52,39],-.3],['#e59ac0',[57,50],.9]].map(([c,at,y])=>stand(K.house(c),at,1.05,y));h.forEach(chim);const ml=stand(K.mill(),[65,22],1.15,.5),s=add(K.sails(),solid,true,ml.o);s.position.set(0,.88,.34);tick.push(t=>s.rotation.z=-t*.7);
    sail('#f58f8a',[-4,82],.24,.05);sail('#fbd06a',[-4,82],.36,-.035);sail('#a79be8',[-12,150],.24,.045);whale([-7,84]);flock(['#ffffff','#8d8fc4'],[26,4]);flutter(['#ffb35c','#f58fb0','#8fb4f5','#fff0a0','#c39af0']);clouds([[8,3.5,.02,0,1],[52,3.3,.026,2.1,.85],[-24,3.2,.03,4.2,.95],[30,3.9,.018,3.6,1.1],[-46,3.1,.024,1,.8]])},
   ()=>{gate(K.torii(),[8,24],1.15,0);gate(K.torii(),[14,-24],1.05,.4);gate(K.torii(),[20,150],1.15,.2);sail('#ea6a56',[-8,86],.2,.05);sail('#fff3df',[-10,-100],.18,-.04);flock(['#ffffff','#f2a07a'],[30,-4]);flutter(['#ffd27a','#ff9d7a','#fff0c4']);clouds([[14,3.4,.02,1,.95],[-20,3.1,.026,3.3,.9],[46,3.4,-.02,5,.8],[-40,3,.02,.4,.75]])},
   ()=>{stand(K.igloo(),[16,20],1.1,.2);stand(K.igloo(),[6,30],.95,-.4);stand(K.igloo(),[14,-18],.9,.5);[[22,-24,'#e58a8f'],[12,-30,'#7fa6d8']].forEach(([a,b,c],i)=>chim(stand(K.house(c,'#e9dccf',true),[a,b],1.05,.3-i)));whale([-6,96]);flock(['#ffffff','#dbe6fb'],[22,-6]);clouds([[20,3.5,.016,2.4,1],[-16,3.1,.022,4.8,.95],[50,3.4,.02,.6,.8]]);
     const n=220,v=[],q=[],id=[];for(let i=0;i<=n;i++)for(let j=0;j<=6;j++){const a=i/n*Math.PI*2,r=R+2.5+.55*Math.sin(a*5)+.3*Math.sin(a*11+1),la=(58+7*Math.sin(a*3))*Math.PI/180;v.push(Math.cos(la)*Math.sin(a)*r,Math.sin(la)*r+j/6*2.6,Math.cos(la)*Math.cos(a)*r);q.push(i/n,j/6);if(i&&j){const k=i*7+j;id.push(k-8,k-7,k,k-8,k,k-1)}}
     const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(q,2));g.setIndex(id);
     add(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:uni({}),blending:T.CustomBlending,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,vertexShader:'varying vec2 q;uniform float uT;void main(){q=uv;vec3 p=position;float a=uv.x*6.2832;p.xz*=1.+.05*sin(a*7.+uT*.5)*(1.+uv.y);p.y+=.12*sin(a*4.-uT*.4);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
      fragmentShader:'precision highp float;precision highp sampler3D;varying vec2 q;uniform sampler3D uN;uniform float uT,uNight;void main(){float s=texture(uN,vec3(q.x*7.,q.y*.03+uT*.004,uT*.006)).r,f=texture(uN,vec3(q.x*31.,q.y*.05,uT*.012)).g,g=texture(uN,vec3(q.x*2.,.3,uT*.004)).b;vec3 c=mix(mix(vec3(.45,.95,.78),vec3(.5,.75,1.),g),vec3(.85,.6,1.),smoothstep(.2,1.,q.y));float a=smoothstep(0.,.12,q.y)*pow(1.-q.y,1.3)*smoothstep(.3,.7,s*.6+f*.4)*mix(.5,.95,uNight);gl_FragColor=vec4(mix(c,vec3(1.),f*.3),a);}'}),false)},
   ()=>{jellies(9,['#ffb3c4','#c9b1fb','#9fe6ea','#ffd3a1'],2.2);sail('#ff9d8a',[-18,70],.24,.05);sail('#7fd6cf',[-18,70],.34,-.036);sail('#ffd36f',[4,14],.2,.05);whale([-22,72]);whale([-30,-70]);flock(['#ffffff','#ffc2b0'],[24,0]);flutter(['#fff0a0','#ff9fc0','#9fe0ff']);clouds([[10,3.7,.02,.8,1.05],[-30,3.2,.026,3.8,.95],[52,3.4,.02,2,.8]])},
   ()=>{jellies(5,['#b9a4ff','#ff9fdc','#8fe6ee'],2.4);sail('#8fe3f0',[-6,82],.22,.045);flock(['#d9c8ff','#9fe0f0'],[24,-8]);flutter(['#8fe6ff','#ffb0ea','#d3b8ff','#fff0a0']);clouds([[12,3.4,.02,2.2,.85],[-26,3,.026,5,.8]])}][D.i]();

  /* spray, drifting things, sparks */
  const hits=[];for(const p of w.paths)for(const h of p.hit)hits.push({d:h.d,y:h.y,w:p.w,n:24+p.w*66*Math.min(1.3,h.h)|0,k:Math.min(1.2,.5+h.h*.35)});for(const s of w.isles)hits.push({d:s.hit,y:.02,w:.3,n:40,k:1});
  const spray=[];for(const h of hits)for(let i=0;i<h.n;i++)spray.push(h);
  dots(G,spray.length,(i,put)=>{const h=spray[i],[e,f]=h.e||(h.e=frame(h.d)),a=rr()*6.28,r=rr()*h.w,c=[0,1,2].map(j=>h.d[j]*(R+h.y)+(e[j]*Math.cos(a)+f[j]*Math.sin(a))*r),s=.25+rr()*.35;put(c,[0,1,2].map(j=>h.d[j]*(.35+rr()*.7)*h.k+(e[j]*Math.cos(a)+f[j]*Math.sin(a))*s),[rr(),.9+rr()*1.1,(i%3?.1+rr()*.16:.3+rr()*.36)*h.k,i%3?1.2:.7],[1,1,1])},
   'float t=fract(uT/aP.y+aP.x)*aP.y;p+=aV*t-normalize(position)*.5*aP.w*t*t;A=sin(3.1416*t/aP.y)*(aP.w>1.?.9:.5);z*=.5+t/aP.y;','a=smoothstep(1.,.25,r+(n-.5)*.9)*vA;');
  if(smokes.length)near.push(dots(G,smokes.length*10,(i,put)=>{const m=smokes[i/10|0],q=m.clone().normalize();put(m.toArray(),[q.x*.28+.04,q.y*.28,q.z*.28],[i%10/10,4.5,.28,0],[1,.97,.98])},'float t=fract(uT/aP.y+aP.x)*aP.y;p+=aV*t;A=sin(3.1416*t/aP.y)*.55;z*=.5+t/aP.y;','a=smoothstep(1.,.25,r+(n-.5)*.9)*vA;'));
  const cols=[['#f9a9c6','#fcd3df','#ffffff','#fbbf9a'],['#f08a4f','#e5635a','#f7b04e','#f9c987'],['#ffffff'],['#ffffff','#d8fbf4','#ffe3ee'],['#aef3ff','#ffb8ee','#d9c4ff','#fff3b8']][D.i].map(rgb),sph=()=>norm([rr()-.5,rr()-.5,rr()-.5]);
  const orbit='float a=uT*aV.y+aV.x;p=vec3(p.x*cos(a)-p.z*sin(a),p.y+.35*sin(uT*.7+aV.x*3.),p.x*sin(a)+p.z*cos(a));vR=aV.x+uT*.6;',drop=s=>`float k=fract(aP.x${s}uT*aV.y);vec3 n=normalize(p);p=n*(${(R+.15).toFixed(2)}+4.6*k)+.22*vec3(sin(uT*.8+aV.x*9.),0.,cos(uT*.7+aV.x*7.));A=smoothstep(0.,.08,k)*smoothstep(1.,.75,k);`;
  if(D.i<2)dots(G,D.i?300:190,(i,put)=>put(sph().map(a=>a*(R+.7+rr()*3.3)),[rr()*6,.03+rr()*.06,rr()],[rr(),0,.1+rr()*.09,0],pick(cols,rr)),orbit,flake);
  else dots(G,[0,0,900,120,300][D.i],(i,put)=>put(sph(),[rr(),[0,0,.05,.05,.03][D.i]*(.7+rr()*.6),0],[rr(),0,[0,0,.055,.12,.1][D.i]*(.6+rr()*.8),0],pick(cols,rr)),drop(D.i==2?'-':'+'),D.i==3?'a=(smoothstep(1.,.9,r)*smoothstep(.62,.85,r)*.9+smoothstep(.3,.1,length(q-vec2(-.35,.35))))*vA;':D.i==4?lamp:round);
  if(D.i!=2)near.push(dots(G,D.i==4?260:150,(i,put)=>{const a=D.anchors[i%D.anchors.length],d=norm(a.d.map(v=>v+(rr()-.5)*.12));put(d.map(v=>v*(R+a.h+rr()*.5)),d,[rr(),0,.36,0],D.i==4?pick(cols,rr):[1,.93,.55])},`p+=aV*.16*sin(uT*.9+aP.x*20.)+.12*vec3(sin(uT*.6+aP.x*40.),0.,cos(uT*.5+aP.x*31.));A=uNight*(.5+.5*sin(uT*2.+aP.x*60.));`,lamp));
  if(D.i==0||D.i==3){const p=w.paths[0],h=p.hit[p.hit.length-1],m=new T.Mesh(new T.RingGeometry(1.25,1.72,60,1,0,Math.PI),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:uni({}),blending:T.CustomBlending,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
     vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 q;uniform float uNight,uT;void main(){float r=(length(q)-1.25)/.47;vec3 c=.72+.28*cos(6.283*(vec3(.0,.33,.67)+(1.-r)*.82));float a=smoothstep(0.,.18,r)*smoothstep(1.,.82,r)*smoothstep(0.,.7,q.y)*(.5+.12*sin(uT*.5))*(1.-uNight);gl_FragColor=vec4(c,a);}`})),q=new V(...h.d),f=new V(...polar(p.m,p.m.out+.4,p.t(.5))).sub(q);
    f.addScaledVector(q,-f.dot(q)).normalize();m.matrixAutoUpdate=false;m.matrix.makeBasis(new V().crossVectors(q,f),q,f).setPosition(q.clone().multiplyScalar(R+h.y-.1).addScaledVector(f,.32));m.frustumCulled=false;G.add(m)}
  w.detail(false);return w};

/* ---------- view ---------- */
let W=1,Hh=1,q=Math.min(devicePixelRatio||1,2),zoom=1,zoomT=1,vy=0,vp=0,cur=0,fly=null;const TN=Math.tan(15*Math.PI/180);
const size=()=>{W=innerWidth;Hh=innerHeight;gl.setPixelRatio(q);gl.setSize(W,Hh,false);P.size(W,Hh,q);
  const top=document.querySelector('header').offsetHeight+14,bot=Hh-document.querySelector('footer').offsetHeight-14,sx=Math.max(14,W*.022);U.uBox.value.set(sx,top,W-sx*2,Math.max(80,bot-top));U.uRes.value.set(W,Hh);document.body.style.setProperty('--foot',Hh-bot+'px')};
/* A planet stands still in space (apart from its own slow turn). Dragging moves the viewer's frame around it, so sky and neighbours swing past too. */
const stand=w=>new Q4().setFromAxisAngle(Y,w.phi+w.turn),orbit=(az,p)=>new Q4().setFromAxisAngle(Y,az).multiply(new Q4().setFromAxisAngle(X,-p)),azim=w=>w.phi+w.turn-w.yaw,view=w=>orbit(azim(w),w.pitch);let camF=new Q4();
const home=(w,z)=>{const b=U.uBox.value,D=Math.max((w.R+3.5)*Hh/b.w,(w.R+1.7)*Hh/b.z)/TN*z,k=1-z,F=view(w),p=new V(0,2.2+k*w.R,Math.sqrt(Math.max(9,D*D-4))).applyQuaternion(F).add(w.pos),l=new V(0,.45+k*w.R*1.25,0).applyQuaternion(F).add(w.pos);return{p,l,D,up:Y.clone().applyQuaternion(F)}};
const aim=(p,l,up=Y)=>new Q4().setFromRotationMatrix(new T.Matrix4().lookAt(p,l,up));

/* ---------- the hare's own eyes ---------- */
const pov={on:false,k:0,v:0,vy:0,g:7,air:false,big:false,turn:0,look:0,eye:0,Q:new Q4(),keys:new Set(),stick:null,hop:false,back:false,again:0},eyeH=.43;

/* ---------- light ---------- */
let target='Day',auto=true,discA=1;const now={},keys=['top','mid','bot','light','shade','haze','sun','glow'];for(const k of keys)now[k]=[...lights.Day[k]];now.night=0;now.disc=lights.Day.disc;
const lum=a=>a[0]*.3+a[1]*.55+a[2]*.15,m3=(a,b,t)=>[0,1,2].map(i=>mix(a[i],b[i],t));
const skyOf=i=>{const s=skies[i],o={night:now.night,light:now.light,shade:now.shade,haze:now.haze};for(const k of['top','mid','bot'])o[k]=s.a?m3(now[k],s[k].map(v=>v*Math.min(1.15,lum(now[k])/lum(lights.Day[k])*(s.dim?1.05:1))),s.a):now[k];if(s.a)o.haze=m3(now.haze,o.mid,.7);
  if(s.dim){const f=s.dim*(1-now.night);o.light=m3(now.light,[.86,.84,1.06],f*1.4);o.shade=m3(now.shade,[.5,.46,.84],f*1.4);o.night=Math.max(now.night,.42)}return o};
/* The sun and moon hang in space too: they hold a direction set when you arrive (or when the hour changes) and slide past as you circle. The light swings with them, but never fully behind the planet, so the paint stays bright. */
let sunQ=null,sunAz=0,sunOf=-1,lean=0,drift=-1;const viewAz=()=>azim(fly&&fly.go?fly.to:worlds[cur]),hangSun=(w,Q)=>{sunQ=Q;sunAz=azim(w);sunOf=w.i};
const light=dt=>{const l=lights[target],k=1-Math.exp(-dt/1.8);for(const a of keys)now[a]=m3(now[a],l[a],k);now.night=mix(now.night,l.night,k);
  if(now.disc!==l.disc){discA-=dt*1.4;if(discA<=0){now.disc=l.disc;sunOf=-1}}else discA=Math.min(1,discA+dt*.6);discA=Math.max(0,discA);
  const a=skyOf(fly?fly.from.i:cur),b=fly?skyOf(fly.to.i):a,t=fly?smooth(.34,.75,fly.u):0,set=(n,c)=>U[n].value.set(...c);
  set('uTop',a.top);set('uMid',a.mid);set('uBot',a.bot);set('uTop2',b.top);set('uMid2',b.mid);set('uBot2',b.bot);set('uLight',m3(a.light,b.light,t));set('uShade',m3(a.shade,b.shade,t));set('uHaze',m3(a.haze,b.haze,t));set('uGlow',now.glow);U.uNight.value=mix(a.night,b.night,t);
  if(worlds[cur]&&sunQ)lean+=(-.85*Math.sin(wrap(viewAz()-sunAz))*(1-pov.k)-lean)*Math.min(1,dt*3);U.uSun.value.set(...norm(now.sun)).applyAxisAngle(Y,lean).applyQuaternion(camF);U.uDisc.value.z=(discA*(fly?1-smooth(0,.12,fly.u)+smooth(.9,1,fly.u):1))};

/* ---------- the hare ---------- */
const hareM=mat({rim:0}),hareB=mat({rim:0,side:T.DoubleSide}),hare=new T.Group(),part=(g,m,to,at)=>{const o=new T.Mesh(g,m);o.frustumCulled=false;o.layers.enable(1);to.add(o);if(at)o.position.set(...at);return o};hare.matrixAutoUpdate=false;hare.visible=false;scene.add(hare);
part(K.hare.body,hareM,hare);const ears=[-1,1].map(s=>part(K.hare.ear,hareM,hare,[s*.075,.64,.06])),scarf=part(K.hare.scarf,hareB,hare,[.05,.41,-.07]),brolly=part(K.hare.parasol,hareB,hare,[.14,.3,.12]);brolly.visible=false;
const H0={d:null,face:new V(0,0,1),hop:null,goal:null,wait:2,sq:0,sv:0,y:0,ear:0,ev:0,S:1.12};
const toward=(d,t)=>{const a=new V(...d),f=t.clone().addScaledVector(a,-t.dot(a));return f.lengthSq()<1e-6?frame(d)[0]&&new V(...frame(d)[0]):f.normalize()};
const poseHare=(base,up,f,pos,flip=0,roll=0)=>{const r=new V().crossVectors(up,f).normalize(),m=new T.Matrix4().makeBasis(r,up,new V().crossVectors(r,up)).setPosition(pos),s=H0.S,sy=1+H0.sq,sx=1-H0.sq*.55;if(flip||roll)m.multiply(M4([0,.34*s,0])).multiply(new T.Matrix4().makeRotationZ(roll)).multiply(new T.Matrix4().makeRotationX(flip)).multiply(M4([0,-.34*s,0]));m.scale(new V(sx*s,sy*s,sx*s));if(base)m.premultiply(base);hare.matrix.copy(m);hare.matrixWorldNeedsUpdate=true};
const front=w=>new V(0,.36,.93).normalize().applyQuaternion(view(w)).applyQuaternion(w.G.quaternion.clone().invert());
const hareHome=(w,dt)=>{const h=H0;
  if(h.hop){const p=h.hop;p.t+=dt/p.T;const t=Math.min(1,p.t);h.d=norm([0,1,2].map(i=>mix(p.a[i],p.b[i],t)));h.y=mix(p.ya,p.yb,t)+p.h*4*t*(1-t);h.sq+=(.16*(1-Math.abs(2*t-1))-h.sq)*Math.min(1,dt*16);h.ev-=dt*(t<.5?26:-20);if(p.t>=1){h.hop=null;h.y=p.yb;h.sv=-2.6;if(p.wet)burst(land,w,h.d,h.y,.4)}}
  else{h.sv+=(-h.sq*190-h.sv*15)*dt;h.sq+=h.sv*dt;
    if(h.goal){const a=ang(h.d,h.goal);if(a<.02){h.goal=null;h.wait=1.5+rand()*3}else{const n=Math.max(1,Math.ceil(a/(.95/w.R))),b=norm([0,1,2].map(i=>mix(h.d[i],h.goal[i],1/n)));const g=w.ground(b),wet=w.wet!==null||g<=0;h.hop={a:h.d,b,ya:w.ground(h.d),yb:g,h:.34+Math.abs(g-h.y)*.35,t:0,T:.36+Math.abs(g-h.y)*.1,wet};h.next=toward(h.d,new V(...b))}}
    else if(!fly&&playing&&!pts.size&&(h.wait-=dt)<0){const f=front(w),far=f.dot(new V(...h.d))<.84;for(let k=0;k<14;k++){const g=polar({d:f.toArray(),e:frame(f.toArray())},(far?.18:.34)*Math.sqrt(rand()),rand()*6.28),y=w.H(...g);if(w.wet===null&&y>.12&&w.slope(g,y)<.5){h.goal=g;break}}h.wait=1}
    else if(!h.goal)h.next=toward(h.d,new V(0,0,1).applyQuaternion(view(w)).applyQuaternion(w.G.quaternion.clone().invert()))}
  if(h.next)h.face.lerp(h.next,Math.min(1,dt*7));const up=new V(...h.d),f=toward(h.d,h.face);h.face.copy(f);poseHare(w.G.matrixWorld,up,f,up.clone().multiplyScalar(w.R+h.y))};
const limbs=dt=>{const h=H0;h.ev+=(-h.ear*120-h.ev*9)*dt;h.ear+=h.ev*dt;h.ear=Math.max(-1.5,Math.min(1.1,h.ear));ears.forEach((e,i)=>e.rotation.set(-.16+h.ear+.05*Math.sin(clk*2.1+i),0,(i?-1:1)*(.13+.03*Math.sin(clk*1.3))+(Math.sin(clk*.9+i*2)>.985?.2:0)));scarf.rotation.set(.5+.25*Math.sin(clk*3.1)+h.ear*.4,.2*Math.sin(clk*2.3),.1*Math.sin(clk*4))};

/* paint thrown up on take-off and landing */
const petals=['#f9a9c6','#ffd98f','#8fc3f5','#ffffff','#c3a4f2','#f2705f','#a7e0c0'].map(rgb);
const mkBurst=()=>{const o=dots(scene,190,(i,put)=>{const a=rand()*6.283,s=.6+rand()*2.6,up=1.4+rand()*3.4;put([Math.cos(a)*.2,.05,Math.sin(a)*.2],[Math.cos(a)*s,up,Math.sin(a)*s],[rand(),.9+rand()*.9,.08+rand()*.17,i%3],i%3?pick(petals,rand):[1,1,1])},
  'float t=uR-uB,k=t/aP.y;p+=aV*(1.-exp(-t*1.7))/1.7*1.5-vec3(0.,1.,0.)*1.5*t*t;A=t<0.||k>1.?0.:smoothstep(1.,.6,k);vR=aP.x*9.+t*2.;z*=1.+k*.4;',flake);o.matrixAutoUpdate=false;return o},burstA=mkBurst(),land=mkBurst();
const burst=(o,w,d,y,s)=>{o.matrix.copy(new T.Matrix4().multiplyMatrices(w.G.matrixWorld,w.seat(d,y,s,0)));o.matrixWorldNeedsUpdate=true;o.material.uniforms.uB.value=clk};

/* a wet brush stroke that follows the leap */
const TS=84,TV=6,tp=new Float32Array((TS+1)*(TV+1)*3),tg=new T.BufferGeometry();{const uv=[],id=[];for(let i=0;i<=TS;i++)for(let j=0;j<=TV;j++){uv.push(i/TS,j/TV);if(i&&j){const k=i*(TV+1)+j;id.push(k-TV-2,k-TV-1,k,k-TV-2,k,k-1)}}tg.setAttribute('position',new T.BufferAttribute(tp,3));tg.setAttribute('uv',new T.Float32BufferAttribute(uv,2));tg.setIndex(id)}
const trail=new T.Mesh(tg,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:uni({uLen:u(1),uOff:u(0)}),blending:T.CustomBlending,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  fragmentShader:'precision highp float;precision highp sampler3D;varying vec2 q;uniform sampler3D uN;uniform float uOff,uLen;void main(){float s=q.x*uLen+uOff,b=texture(uN,vec3(s*.05,q.y*.55,.2)).r*.6+texture(uN,vec3(s*.12,q.y*1.4,.7)).g*.4,e=abs(q.y-.5)*2.;vec3 c=mix(vec3(.96,.50,.45),vec3(1.,.80,.48),smoothstep(.0,.3,q.y));c=mix(c,vec3(.62,.86,.76),smoothstep(.3,.52,q.y));c=mix(c,vec3(.55,.74,.96),smoothstep(.52,.74,q.y));c=mix(c,vec3(.78,.66,.95),smoothstep(.74,1.,q.y));float a=smoothstep(1.02,.7,e+(b-.5)*.8)*smoothstep(.0,.55,q.x+(b-.5)*.5);c*=1.-smoothstep(.55,.95,e)*.18;gl_FragColor=vec4(mix(c,vec3(1.),smoothstep(.6,.75,b)*.6),a*.9);}'}));trail.frustumCulled=false;trail.visible=false;scene.add(trail);
const streak=dots(scene,420,(i,put)=>put([0,0,0],[0,0,0],[rand(),0,.07+rand()*.2,0],pick(petals,rand)),'p+=.25*vec3(sin(uR*1.3+aP.x*40.),cos(uR*1.1+aP.x*50.),sin(uR+aP.x*60.));vR=aP.x*9.+uR*1.5;',flake);streak.visible=false;
const hoops=[0,1,2].map(i=>{const m=mat({rim:0,side:T.DoubleSide}),g=K.shape(new T.TorusGeometry(1.45,.1,12,70),['#ffc36f','#f58fb8','#8fb8f5'][i]),a=g.attributes.position;for(let k=0;k<a.count;k++){const x=a.getX(k),y=a.getY(k),z=a.getZ(k),s=1+(n3(x*3+i*9+7,y*3+7,z*3+7)-.5)*.12;a.setXYZ(k,x*s,y*s,z*(1+n3(x*2+9,y*2+9,i)*.8))}const o=new T.Mesh(g,m);o.frustumCulled=false;o.visible=false;scene.add(o);return o});

/* distant moons, so space has depth whichever way you look */
[['#f7c9b0','#e8a5a0'],['#b9d3f3','#e9f1ff'],['#d9c3f0','#a994d8'],['#fbe0a0','#f2b98a'],['#a9dccb','#6fb8b4'],['#f6b9cf','#fce3ea'],['#c5cdf2','#8f9bd6'],['#f9d3b4','#fff0dc'],['#bfe3ec','#86bcd8']].forEach(([a,b],i)=>{const an=i*2.4+.5,r=1.6+(i*7%5)*.55,g=[K.ball(r,a,[0,0,0],[1,1,1],5,0,0,.05)],c=g[0].attributes.aC,p=g[0].attributes.position,q=rgb(b);
  for(let k=0;k<p.count;k++){const x=p.getX(k)/r,y=p.getY(k)/r,z=p.getZ(k)/r,t=smooth(.47,.6,Land.fbm(x*1.6+i*9+5,y*(i%3?1.8:5)+5,z*1.6+5,4));c.setXYZ(k,mix(c.getX(k),q[0],t),mix(c.getY(k),q[1],t),mix(c.getZ(k),q[2],t))}
  if(i%4==1)g.push(K.shape(new T.TorusGeometry(r*1.75,r*.2,6,60),b,M4([0,0,0],[Math.PI/2-.4,.3,0],[1,1,.12])));
  const d=78+(i*13%30),pos=new V(Math.sin(an)*d,((i*37%50)-25)*.95,Math.cos(an)*d),o=new T.Mesh(K.merge(g),mat({ctr:pos}));o.position.copy(pos);o.frustumCulled=false;scene.add(o)});

/* ---------- flights ---------- */
let style=0;const say=t=>$('hint').textContent=t;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),mark=()=>{$('worlds').querySelectorAll('button').forEach((b,i)=>{b.setAttribute('aria-pressed',i==(fly?fly.to.i:cur));b.disabled=!worlds[i]});$('undo').disabled=!!fly||!worlds[cur]?.log.length;$('hare').disabled=!!fly||!worlds[cur]};
const seatTurn=(d,el)=>({yaw:-Math.atan2(d[0],d[2]),pitch:Math.max(-1.2,Math.min(1.2,Math.asin(d[1])-el))});
const settle=(w,d)=>{const h=H0;h.S=1.12;h.d=d;h.y=w.ground(d);h.hop=h.goal=null;h.wait=2.5;h.next=null};
const jump=i=>{const to=worlds[i],from=worlds[cur];if(!to||fly||i==cur)return;pts.clear();vy=vp=0;pov.again=0;pov.back=pov.on;if(pov.on)leave();
  if(still){from.detail(false);cur=i;to.detail(true);to.bloom(to.pad);const t=seatTurn(to.pad,.42);to.yaw=t.yaw;to.pitch=t.pitch;settle(to,to.pad);mark();if(pov.back){pov.back=false;enter()}return}
  if(H0.hop){H0.d=H0.hop.b;H0.y=H0.hop.yb;H0.hop=null}H0.goal=null;
  const a=seatTurn(H0.d,.62),b=seatTurn(to.pad,.42);fly={from,to,u:0,wind:0,zoom0:zoom,style:style++%3,y0:from.yaw,p0:from.pitch,y1:from.yaw+wrap(a.yaw-from.yaw),p1:a.pitch};to.yaw=b.yaw;to.pitch=b.pitch;fly.a0=from.phi+from.turn-fly.y1;fly.da=wrap(azim(to)-fly.a0);mark();say('Off to '+to.S.name+'…')};
const launch=()=>{const f=fly,{from,to}=f;f.go=true;f.T=[3.5,3.8,4.3][f.style];from.G.updateMatrixWorld();
  f.nA=new V(...H0.d).applyQuaternion(from.G.quaternion);f.A=f.nA.clone().multiplyScalar(from.R+H0.y).add(from.pos);
  const qb=stand(to),v0=new V(0,0,1).applyQuaternion(view(from)),v1=new V(0,0,1).applyQuaternion(view(to));f.nB=new V(...to.pad).applyQuaternion(qb);f.gy=to.ground(to.pad);f.B=f.nB.clone().multiplyScalar(to.R+f.gy).add(to.pos);
  const d=f.A.distanceTo(f.B);f.P1=f.A.clone().addScaledVector(f.nA,d*.4).addScaledVector(v0,d*.16).addScaledVector(Y,d*.14);f.P2=f.B.clone().addScaledVector(f.nB,d*.42).addScaledVector(v1,d*.16).addScaledVector(Y,d*.16);f.d=d;
  f.at=s=>{const k=1-s,p=f.A.clone().multiplyScalar(k*k*k).addScaledVector(f.P1,3*k*k*s).addScaledVector(f.P2,3*k*s*s).addScaledVector(f.B,s*s*s);if(f.style==1){const a=s*Math.PI*5,r=1.5*Math.sin(Math.PI*s)**1.5;p.addScaledVector(f.side,Math.cos(a)*r).addScaledVector(Y,Math.sin(a)*r)}return p};
  f.side=new V().subVectors(f.B,f.A).cross(Y).normalize();f.tan=s=>f.at(Math.min(1,s+.004)).sub(f.at(Math.max(0,s-.004))).normalize();
  // the hare may start on the far side now, so bend the leap clear of every planet
  for(let k=0;k<24;k++){let gap=0,at=0,out=null;for(let s=.12;s<=.88;s+=.02){const p=f.at(s);for(const o of worlds)if(o){const e=o.R+(o==from||o==to?2.6:6)-p.distanceTo(o.pos);if(e>gap&&!(o==from&&s<.16)&&!(o==to&&s>.84)){gap=e;at=s;out=p.sub(o.pos).normalize().addScaledVector(Y,.5).normalize()}}}if(!out)break;f.P1.addScaledVector(out,(gap+1)*2.2*(1-at));f.P2.addScaledVector(out,(gap+1)*2.2*at)}
  const sp=streak.geometry.attributes.position;for(let i=0;i<sp.count;i++){const s=.04+rand()*.92,p=f.at(s),r=1.3+rand()*rand()*8,a=rand()*6.28,t=f.tan(s),n=new V().crossVectors(t,Y).normalize(),b=new V().crossVectors(n,t);p.addScaledVector(n,Math.cos(a)*r).addScaledVector(b,Math.sin(a)*r);sp.setXYZ(i,p.x,p.y,p.z)}sp.needsUpdate=true;streak.visible=true;
  hoops.forEach((o,i)=>{const s=[.3,.5,.7][i];o.position.copy(f.at(s));o.quaternion.setFromUnitVectors(new V(0,0,1),f.tan(s));o.scale.setScalar(.01);o.visible=true;o.s=s;o.hit=0;o.material.uniforms.uCut.value=0});
  burst(burstA,from,H0.d,H0.y,1);from.kick={n:f.nA.clone(),t:clk,a:.55};from.wave.value.set(...H0.d,clk);trail.visible=true;H0.sq=.5};
const warp=u=>u+.62*Math.sin(2*Math.PI*u)/(2*Math.PI);
const arrive=()=>{const f=fly,{to,from}=f;fly=null;cur=to.i;from.detail(false);settle(to,to.pad);H0.face=toward(to.pad,new V(0,0,1).applyQuaternion(view(to)).applyQuaternion(stand(to).invert()));H0.sq=-.42;H0.sv=0;H0.ev=9;to.kick={n:f.nB.clone(),t:clk,a:.75};to.wave.value.set(...to.pad,clk);to.bloom(to.pad);to.G.quaternion.copy(stand(to));to.G.updateMatrixWorld();burst(land,to,to.pad,f.gy,1.25);
  brolly.visible=false;U.uWash.value.z=-1e5;zoom=.72;zoomT=.8;clock=Math.min(clock,20);mark();say(about(to));tail={f,t:0};if(pov.back){pov.back=false;pov.again=clk+.9}};
const about=w=>w.S.name+'. '+['Tap to plant, or jump again above.','Look for the red gates and lanterns.','Catch the ribbons of light after dark.','Watch for jellyfish and whales.','The caps glow brightest at night.'][w.i];
let tail=null;
const drawTrail=(f,s0,s1)=>{const n=new V();for(let i=0;i<=TS;i++){const s=mix(s0,s1,i/TS),p=f.at(s),t=f.tan(s);n.copy(cam.position).sub(p).cross(t).normalize();const wd=.5*Math.pow(i/TS,.55)*(1-.35*smooth(.93,1,i/TS))*(1+.12*Math.sin(s*60));for(let j=0;j<=TV;j++){const k=(i*(TV+1)+j)*3,v=(j/TV-.5)*2*wd,l=.3;tp[k]=p.x+n.x*v+f.nA.x*0+Y.x*l;tp[k+1]=p.y+n.y*v+l;tp[k+2]=p.z+n.z*v}}tg.attributes.position.needsUpdate=true;trail.material.uniforms.uLen.value=(s1-s0)*f.d;trail.material.uniforms.uOff.value=s0*f.d};
const flight=dt=>{const f=fly,{from,to}=f;
  if(!f.go){f.wind+=dt/.72;const e=smooth(0,.85,f.wind);from.yaw=mix(f.y0,f.y1,e);from.pitch=mix(f.p0,f.p1,e);H0.sq=-.44*smooth(.35,1,f.wind)+.02*Math.sin(clk*50)*smooth(.6,1,f.wind);H0.ear=.5*smooth(.3,1,f.wind);from.G.quaternion.copy(stand(from));from.G.updateMatrixWorld();const up=new V(...H0.d),fc=toward(H0.d,new V().subVectors(to.pos,from.pos).applyQuaternion(from.G.quaternion.clone().invert()));H0.face.lerp(fc,Math.min(1,dt*9));poseHare(from.G.matrixWorld,up,toward(H0.d,H0.face),up.clone().multiplyScalar(from.R+H0.y));if(f.wind>=1)launch();return}
  f.u=Math.min(1,f.u+dt/f.T);const n=f.u,s=Math.min(1,Math.max(0,warp(n))),p=f.at(s),v=1+.62*Math.cos(2*Math.PI*n);
  to.detail(n>.3);if(n>.62)from.detail(false);
  const up=f.nA.clone().lerp(f.nB,smooth(.1,.9,s)).addScaledVector(Y,1.9*Math.sin(Math.PI*smooth(0,1,n))).normalize(),fw=new V().subVectors(f.B,f.A);fw.addScaledVector(up,-fw.dot(up)).normalize();
  const spinE=smooth(.06,f.style==2?.5:.93,n),flip=f.style==1?Math.sin(n*Math.PI)*.9:Math.PI*2*[3,0,1][f.style]*spinE,roll=f.style==1?-Math.PI*2*3*spinE:f.style==2?.28*Math.sin(clk*2.6)*smooth(.5,.62,n)*(1-smooth(.9,1,n)):0;
  brolly.visible=f.style==2&&n>.46;brolly.scale.setScalar(Math.max(.01,.78*smooth(.46,.58,n)*(1+.12*Math.sin(clk*7)*(1-smooth(.55,.75,n)))));
  H0.S=1.12+.5*smooth(0,.16,n)*(1-smooth(.84,1,n));H0.sq+=((v-1)*.34-H0.sq)*Math.min(1,dt*10);H0.ear+=(-v*.85+.1*Math.sin(clk*13)-H0.ear)*Math.min(1,dt*9);H0.ev=0;poseHare(null,up,fw,p,flip,roll);
  drawTrail(f,Math.max(0,s-.34),s);
  for(const o of hoops){const k=o.hit?(clk-o.hit)/.55:0;if(!o.hit&&s>=o.s)o.hit=clk;o.scale.setScalar(o.hit?1+k*1.5:Math.min(1,o.scale.x+dt*2.4));o.material.uniforms.uCut.value=o.hit?Math.min(1,.05+k):0;if(k>=1)o.visible=false}
  const g=p.clone().addScaledVector(up,.5).project(cam),ws=U.uWash.value;U.uEye.value.set(g.x*.5+.5,g.y*.5+.5);if(n>.3){if(!f.w0)f.w0=[(g.x*.5+.5)*W,(.5-g.y*.5)*Hh];ws.set(...f.w0,-160+smooth(.3,.85,n)*(Math.hypot(W,Hh)+520))}
  if(n>=1)arrive()};

/* ---------- being the hare ---------- */
/* Click the hare and you are it: small enough for tulips to tower, hopping wherever you steer. Ledges are leapt by themselves, water is skipped across, and holding the leap opens the dandelion. */
const earG=K.merge([K.ball(.058,'#fff6ea',[0,.17,0],[.95,3,.6],5),K.ball(.036,'#fbbcb8',[0,.17,.022],[.9,3.3,.5],5)]);
const small=.74,body=[...hare.children],own=new T.Group(),ownM=mat({rim:0,own:true}),tips=[-1,1].map(s=>{const o=new T.Mesh(earG,ownM);o.frustumCulled=false;own.add(o);o.s=s;return o});fluff=new T.Mesh(K.hare.parasol,mat({rim:0,own:true,side:T.DoubleSide}));fluff.frustumCulled=false;own.add(fluff);own.matrixAutoUpdate=false;own.visible=false;scene.add(own);
const touch=matchMedia('(pointer:coarse)').matches,inG=(v,w)=>v.applyQuaternion(w.G.quaternion.clone().invert());
const enter=()=>{const w=worlds[cur],h=H0,p=pov;if(p.on||fly||!w||!h.d)return;h.hop=h.goal=h.next=null;pts.clear();canvas.classList.remove('drag','far');vy=vp=0;
  if(!p.k)p.Q=view(w);Object.assign(p,{on:true,v:0,vy:0,air:h.y>w.ground(h.d)+.02,big:false,g:7,turn:0,look:-.12,eye:h.y,hop:false,back:false,again:0});p.keys.clear();
  // look away from where you were watching, or the nearest way that is open
  const ahead=toward(h.d,inG(new V(0,.6,-.8).applyQuaternion(view(w)),w)),u=new V(...h.d);h.face=ahead;let calm=1e9;
  for(let i=0;i<13;i++){const a=(i%2?1:-1)*Math.ceil(i/2)*.5,f=ahead.clone().applyAxisAngle(u,a);let top=0;for(const s of[.3,.6,1,1.4]){const q=u.clone().addScaledVector(f,s/w.R).normalize();top=Math.max(top,w.ground([q.x,q.y,q.z])-h.y);if(w.posts.some(o=>q.angleTo(o.d)<o.r))top+=.5}const c=Math.max(0,top-.5)*3+Math.abs(a)*.25;if(c<calm){calm=c;h.face=f}}
  if(still)p.k=1;h.ev=5;document.body.classList.add('pov');$('hare').setAttribute('aria-pressed',true);$('haret').textContent='Leave';
  say(touch?'Left thumb hops, right thumb looks.':'Arrows or WASD to hop, Space to leap (hold to float), drag to look, Esc to leave.')};
const leave=()=>{const w=worlds[cur],h=H0,p=pov;if(!p.on)return;p.on=false;p.keys.clear();p.stick=null;p.turn=0;p.open=0;brolly.visible=false;const t=seatTurn(h.d,.42),g=w.ground(h.d);w.yaw=t.yaw;w.pitch=t.pitch;zoom=.7;zoomT=.82;sunOf=-1;h.wait=2;h.next=null;
  if(h.y>g+.02)h.hop={a:h.d,b:h.d,ya:h.y,yb:g,h:0,t:0,T:.4};else h.y=g;if(still)p.k=0;document.body.classList.remove('pov');$('hare').setAttribute('aria-pressed',false);$('haret').textContent='Hare';say(about(w))};
const walk=(w,dt)=>{const h=H0,p=pov,K=p.keys,st=p.stick,one=v=>Math.max(-1,Math.min(1,v)),dead=v=>Math.abs(v)<.18?0:v,up=new V(...h.d);
  const go=one((K.has('f')?1:0)-(K.has('b')?1:0)-(st?dead(st.y)*1.25:0)),tn=one((K.has('l')?1:0)-(K.has('r')?1:0)-(st?dead(st.x):0));
  p.turn+=(tn-p.turn)*Math.min(1,dt*9);p.v+=(go*(go>0?1.75:1)-p.v)*Math.min(1,dt*(p.big?3:8));h.face=toward(h.d,h.face.applyAxisAngle(up,p.turn*2*dt));
  const leap=v=>{p.air=p.big=true;p.g=7;p.vy=v;h.ev-=4};
  const len=Math.abs(p.v)*dt,dir=h.face.clone().multiplyScalar(Math.sign(p.v)||1),along=s=>{const a=s/w.R;return up.clone().multiplyScalar(Math.cos(a)).addScaledVector(dir,Math.sin(a))},ar=v=>[v.x,v.y,v.z];
  if(Math.abs(p.v)>.08){
    let top=h.y;if(!p.big)for(const s of[.1,.2,.32,.45,.6])top=Math.max(top,w.ground(ar(along(s))));if(top-h.y>.32)leap(Math.sqrt(14*(top-h.y+.24)));
    const n=along(len);for(const o of w.posts)if(n.dot(o.d)>.97){const a=n.angleTo(o.d);if(a<o.r)n.sub(o.d).normalize().multiplyScalar(Math.tan(o.r)).add(o.d).normalize()}
    if(w.ground(ar(n))<=h.y+Math.max(.03,len*1.7)&&w.ground(ar(along(len+.13)))<=h.y+.3){h.d=ar(n);h.face=toward(h.d,h.face)}else if(!p.big)leap(Math.sqrt(14*(Math.max(0,top-h.y)+.2)))}
  const g=w.ground(h.d),wet=w.wet!==null||g<=0;
  if(p.hop){p.hop=false;if(!p.big)leap(4.3)}
  if(p.air){p.vy-=p.g*dt;const float=p.big&&K.has('j')&&p.vy<0&&h.y-g>.2;if(float)p.vy=Math.max(p.vy,-.5);p.open=mix(p.open||0,float?1:0,Math.min(1,dt*9));h.y+=p.vy*dt;
    if(h.y<=g){h.y=g;if(p.vy<=0){if(p.big&&p.vy<-1.6){burst(land,w,h.d,g,.45);w.wave.value.set(...h.d,clk);h.ev+=7}else h.ev+=p.big?4:1.6;p.air=p.big=false;p.vy=p.open=0}}}
  else if(g<h.y-.14){p.air=p.big=true;p.g=7;p.vy=0}else{h.y=g;if(Math.abs(p.v)>.45&&!still){p.air=true;p.g=4.6;p.vy=wet?1.05:.88;h.ev-=1.4}}
  p.eye+=(h.y-p.eye)*Math.min(1,dt*(still?6:p.big?18:12));p.eye=Math.max(p.eye,g-.06);
  h.sq*=Math.exp(-dt*8);const u2=new V(...h.d);brolly.visible=p.open>.03;brolly.scale.setScalar(Math.max(.01,1.1*(p.open||0)));poseHare(w.G.matrixWorld,u2,h.face,u2.clone().multiplyScalar(w.R+h.y));
  // the light travels with you, always low enough to throw a shadow
  const uw=u2.applyQuaternion(w.G.quaternion),is=new V(0,.12,.993).applyQuaternion(p.Q);p.Q.premultiply(new Q4().slerp(new Q4().setFromUnitVectors(is,uw),1-Math.exp(-dt*3)))};
const nearHare=(x,y)=>{if(pov.on||fly||!hare.visible)return false;const e=hare.matrix.elements,up=new V(e[4],e[5],e[6]).normalize(),c=new V(e[12],e[13],e[14]).addScaledVector(up,.38*H0.S);if(up.dot(cam.position.clone().sub(c).normalize())<.02)return false;const r=.6*H0.S/cam.position.distanceTo(c)*Hh/(2*TN);c.project(cam);return Math.hypot((c.x*.5+.5)*W-x,(.5-c.y*.5)*Hh-y)<Math.max(touch?32:26,r)};
const looks=()=>{const p=pov,k=p.k,far=smooth(.78,.95,k);if(k>0&&!(fly&&fly.go))H0.S=mix(1.12,small,smooth(.35,.95,k));for(const o of body)far>.4?o.layers.disable(0):o.layers.enable(0);own.visible=far>.02;
  if(own.visible){own.matrix.copy(cam.matrixWorld);own.matrixWorldNeedsUpdate=true;const b=U.uBox.value,z=.26,hy=z*Math.tan(cam.fov*Math.PI/360)*b.w/Hh,hx=Math.min(hy*.5,z*Math.tan(cam.fov*Math.PI/360)*b.z/Hh*.6);
    const e=Math.min(1,hx/hy*1.75),op=p.open||0;fluff.visible=op>.02;fluff.position.set(.05*e,hy*1.45-.6-(1-op)*.35,-.55);fluff.scale.set(.75*op+.01,.75,.75*op+.01);fluff.rotation.set(.16+.03*Math.sin(clk*2.3),clk*.12,.05*Math.sin(clk*1.7)-p.turn*.08);for(const o of tips){o.position.set(o.s*hx,hy*(1.02+.18*e)+(1-far)*.12-H0.ear*.012,-z);o.rotation.set(.25-H0.ear*.55+.04*Math.sin(clk*2.1+o.s),0,Math.PI+o.s*(-.42-.12*H0.ear)-p.turn*.12);o.scale.set(.42*e,.34*e,.42*e)}}};

/* ---------- camera ---------- */
let panQ=null,panX=0,panY=0;const placeCam=()=>{let pos,qt,fov=30,D,w=worlds[cur],F=view(w);
  if(fly){const f=fly,n=f.u,g=f.go?smooth(0,.2,n)*(1-smooth(.76,1,n)):0,z=mix(f.zoom0,Math.max(.68,Math.min(.9,f.zoom0)),smooth(0,1,f.wind)),h=n<.5?home(f.from,z):home(f.to,.72);if(f.go){const e=smooth(.05,.95,n);F=orbit(f.a0+f.da*e,mix(f.p1,f.to.pitch,e))}pos=h.p;qt=aim(h.p,h.l,h.up);D=h.D;
    if(f.go){const s=Math.min(1,Math.max(0,warp(n))),p=f.at(s),v=new V(0,0,1).applyQuaternion(F),m=W/Hh<.9?1.35:1,t=f.tan(s),c=p.clone().addScaledVector(v,5.6*m).addScaledVector(t,-2*m).addScaledVector(Y,1.5+1.3*Math.sin(n*Math.PI*2)),l=p.clone().addScaledVector(t,.9).addScaledVector(Y,.3),qc=aim(c,l);qc.multiply(new Q4().setFromAxisAngle(new V(0,0,1),.22*Math.sin(n*Math.PI*2)*Math.sign(f.da)));
      pos.lerp(c,g);qt.slerp(qc,g);fov=30+g*(17+9*Math.cos(n*Math.PI*2)**2);U.uSpeed.value=.085*g*(.3+.62*(1+Math.cos(2*Math.PI*n))/2)}else U.uSpeed.value=0}
  else{const h=home(w,zoom);pos=h.p;qt=aim(h.p,h.l,h.up);D=h.D;U.uSpeed.value*=.8}
  if(w.kick&&!fly){const t=clk-w.kick.t;if(t<.6)pos.addScaledVector(Y,Math.sin(t*46)*.09*Math.exp(-t*7))}
  const k=pov.k*pov.k*(3-2*pov.k);if(k>0&&!(fly&&fly.go)){const g=w.G.quaternion,C=w.G.position,up=new V(...H0.d).applyQuaternion(g),f=H0.face.clone().applyQuaternion(g),r=new V().crossVectors(f,up).normalize(),tilt=pov.look-.5*Math.acos(w.R/(w.R+Math.max(0,pov.eye)+eyeH)),c=Math.cos(tilt),s=Math.sin(tilt),d=f.clone().multiplyScalar(c).addScaledVector(up,s),e=up.clone().multiplyScalar(w.R+pov.eye+eyeH).addScaledVector(f,.03),qe=new Q4().setFromRotationMatrix(new T.Matrix4().makeBasis(r,up.clone().multiplyScalar(c).addScaledVector(f,-s),d.negate()));
    if(!still)qe.multiply(new Q4().setFromAxisAngle(new V(0,0,1),pov.turn*.035));
    // swing in along an arc, so the camera never cuts through the ground
    const a=pos.clone().sub(C),la=a.length(),lb=e.length(),q0=new Q4().setFromUnitVectors(a.normalize(),e.clone().normalize());pos=a.applyQuaternion(new Q4().slerp(q0,smooth(0,.9,k))).multiplyScalar(mix(la,lb,k)).add(C);
    const ahead=up.clone().multiplyScalar(w.R+pov.eye+.2).addScaledVector(f,.9).add(C);qt.slerp(aim(pos,ahead,new V(0,1,0).applyQuaternion(qt)),smooth(0,.4,k)).slerp(qe,smooth(.55,1,k));fov=mix(fov,W/Hh<.9?84:72,k);D=mix(D,26,k);F=F.clone().slerp(pov.Q,k)}
  cam.near=.6*Math.pow(.05,smooth(.55,1,k));U.uNF.value.x=cam.near/.6;U.uNear.value=.4*smooth(.8,1,k);
  camF=F;cam.fov=fov;cam.aspect=W/Hh;cam.position.copy(pos);cam.quaternion.copy(qt);const b=U.uBox.value;cam.setViewOffset(W,Hh,0,Hh/2-(b.y+b.w/2),W,Hh);cam.updateMatrixWorld();
  const tn=Math.tan(fov*Math.PI/360);U.uPx.value=Hh*q/(2*tn);U.uFar.value=fly?26:D;const c=(fly&&fly.u>.5?fly.to:fly?fly.from:w).pos.clone().project(cam);U.uC.value.set((c.x*.5+.5)*W,(.5-c.y*.5)*Hh,w.R/Math.max(8,cam.position.distanceTo(w.pos))*Hh/(2*tn));if(c.z>1||k>.3)U.uC.value.x=-1e5;
  const d=new V(0,0,-1).applyQuaternion(qt),px=Hh/(2*tn);if(panQ){const t=panQ.invert().multiply(qt),s=t.w<0?-2:2;panX-=t.y*s*px;panY-=t.x*s*px}panQ=qt.clone();U.uPan.value.set(panX,panY);U.uSky.value=-mix(Math.asin(Math.max(-1,Math.min(1,d.y)))*.2,pov.look*.7,k)*px;cam.fwd=d;cam.focus=D;
  const tgt=fly?(fly.u>.2?fly.to:null):w;if(tgt&&sunOf!=tgt.i){const h=home(tgt,fly?.8:zoom);hangSun(tgt,aim(h.p,h.l,h.up))}
  if(sunQ){const kx=b.z/Hh*2*tn,ky=b.w/Hh*2*tn,s=new V((now.disc[0]-.5)*b.z/Hh*2*TN,(now.disc[1]-.5)*b.w/Hh*2*TN,-1).normalize().applyQuaternion(sunQ).lerp(U.uSun.value,k).applyQuaternion(qt.clone().invert());if(s.z<-.05){U.uDisc.value.x=.5-s.x/s.z/kx;U.uDisc.value.y=.5-s.y/s.z/ky}else U.uDisc.value.x=99}};

/* ---------- planting ---------- */
let chosen='Mixed';const KEY='waterfall-planet-garden';
const plant=(e,quiet)=>{const[k,x,y,z,seed,wi=0]=e,w=worlds[wi],r=rng(seed),d=norm([x,y,z]);const h0=w.H(...d),water=w.wet!==null||h0<.04,used=[],m={d,e:frame(d)},n=water?4:9;
  for(let i=0;i<n;i++){const p=polar(m,i?(.18+.45*Math.sqrt(r()))/w.R:0,r()*6.283),h=w.H(...p),lv=w.wet!==null?w.wet:h<.03?0:null;if((lv!==null)!==water||!water&&h<.05)continue;const id=water?'lily':k=='Mixed'?names[r()*6|0]:k,t=w.S.tints?.[id]||props[id].tint;
    if(w.mesh[id].put(w.seat(p,water?lv+.015:h-.03,mix(...props[id].s,r())*(water?.75:.95),r()*6),pick(t,r),quiet||!playing?-9:U.uT.value+i*.09+r()*.1))used.push(w.mesh[id])}
  if(used.length)w.log.push({e,used});return used.length};
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(worlds.flatMap(w=>w?w.log.map(l=>l.e):[]).concat(saved.filter(e=>!worlds[e[5]||0]))))}catch(e){}mark()};
let saved=[];try{saved=(JSON.parse(localStorage.getItem(KEY)||'[]')).filter(e=>Array.isArray(e)&&(e[0]=='Mixed'||kinds[e[0]])&&e.slice(1).every(Number.isFinite)&&(e[5]||0)<N)}catch(e){}
$('undo').onclick=()=>{const l=worlds[cur].log.pop();if(l)for(const m of l.used)m.count--;keep()};
const ray=(x,y)=>{const o=cam.position.clone();return[o,new V(x/W*2-1,1-y/Hh*2,.5).unproject(cam).sub(o).normalize()]};
const over=(x,y)=>{const[o,r]=ray(x,y);let best=-1,bt=1e9;worlds.forEach((w,i)=>{if(!w||w.cut.value>.4)return;const c=w.pos.clone().sub(o),b=c.dot(r),e=c.lengthSq()-b*b,R=w.R*(i==cur?1.12:1.45);if(b>0&&e<R*R&&b<bt){bt=b;best=i}});return best};
const tap=(cx,cy)=>{if(fly)return;if(nearHare(cx,cy))return enter();const t=over(cx,cy);if(t>=0&&t!=cur)return jump(t);const w=worlds[cur],[o,r]=ray(cx,cy),inv=w.G.quaternion.clone().invert();o.sub(w.G.position).applyQuaternion(inv);r.applyQuaternion(inv);
  const b=o.dot(r),disc=b*b-o.lengthSq()+(w.R+3.2)**2;if(disc<0)return;for(let t=Math.max(.12,-b-Math.sqrt(disc));t<-b+4;t+=.035){const p=o.clone().addScaledVector(r,t),l=p.length();if(l>w.R+3.2)continue;const d=[p.x/l,p.y/l,p.z/l],h=w.H(...d);
    if(l<w.R+Math.max(0,h,w.wet??0)){const ok=plant([chosen,...d.map(v=>+v.toFixed(4)),Math.random()*1e6|0,cur]);say(ok?'Planted. Tap again, or pick another color.':'Nothing took root. Try a meadow or water.');if(ok&&!pov.on){const g=toward(d,new V(...H0.d).sub(new V(...d)));H0.goal=norm([d[0]+g.x*.13,d[1]+g.y*.13,d[2]+g.z*.13])}keep();return}}};

/* ---------- hands ---------- */
const pts=new Map();let moved=0,pinch=0;const lim=z=>Math.max(.3,Math.min(1.15,z)),tip=p=>Math.max(-1.35,Math.min(1.35,p));
const ring=()=>{const s=pov.stick,o=$('stick');o.style.translate=s?`${s.x0-56}px ${s.y0-56}px`:'';o.firstElementChild.style.translate=s?`${s.x*34}px ${s.y*34}px`:''};
canvas.addEventListener('pointerdown',e=>{if(fly)return;try{canvas.setPointerCapture(e.pointerId)}catch(_){}
  if(pov.on&&e.pointerType=='touch'&&e.clientX<W*.5&&!pov.stick){pov.stick={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:0,y:0,far:0};ring();return}
  pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size==1)moved=0;else moved=99;vy=vp=0;pinch=0;canvas.classList.add('drag')});
canvas.addEventListener('pointermove',e=>{const st=pov.stick;if(st&&st.id==e.pointerId){const x=(e.clientX-st.x0)/46,y=(e.clientY-st.y0)/46,l=Math.max(1,Math.hypot(x,y));st.x=x/l;st.y=y/l;st.far=Math.max(st.far,l>1?1:Math.hypot(x,y));ring();return}
  const p=pts.get(e.pointerId);if(!p){if(!fly&&worlds[cur]){const t=over(e.clientX,e.clientY);canvas.classList.toggle('far',t>=0&&t!=cur||nearHare(e.clientX,e.clientY))}return}const dx=e.clientX-p[0],dy=e.clientY-p[1];pts.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(dx)+Math.abs(dy);
  if(pov.on){if(moved>=6){H0.face.applyAxisAngle(new V(...H0.d),dx*.0042);pov.look=Math.max(-1.2,Math.min(1.35,pov.look+dy*.0036))}return}
  if(pts.size==2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoomT=lim(zoomT*pinch/d);pinch=d;return}
  if(moved<6||fly)return;const w=worlds[cur],k=.0052*zoom;w.yaw+=dx*k;w.pitch=tip(w.pitch+dy*k);vy=dx*k*50;vp=dy*k*50});
const up=e=>{const st=pov.stick;if(st&&st.id==e.pointerId){pov.stick=null;ring();if(e.type=='pointerup'&&st.far<.15)tap(e.clientX,e.clientY);return}if(!pts.delete(e.pointerId))return;pinch=0;if(!pts.size){canvas.classList.remove('drag');if(e.type=='pointerup'&&moved<6)tap(e.clientX,e.clientY)}};
canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
canvas.addEventListener('wheel',e=>{e.preventDefault();if(!pov.on)zoomT=lim(zoomT*Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.0022))},{passive:false});
const steer={KeyW:'f',ArrowUp:'f',KeyS:'b',ArrowDown:'b',KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r',Space:'j'};
addEventListener('keydown',e=>{if(e.key=='Escape'){if(pov.on||pov.back||pov.again){e.preventDefault();pov.back=false;pov.again=0;leave()}return}
  const k=steer[e.code];if(!pov.on||!k||e.metaKey||e.ctrlKey||e.altKey||k=='j'&&e.target.tagName=='BUTTON')return;e.preventDefault();if(k=='j'&&!e.repeat)pov.hop=true;pov.keys.add(k)});
addEventListener('keyup',e=>pov.keys.delete(steer[e.code]));addEventListener('blur',()=>pov.keys.clear());
$('hare').onclick=()=>{pov.on?leave():enter();canvas.focus({preventScroll:true})};
document.querySelector('footer').addEventListener('click',e=>{if(pov.on&&e.detail)canvas.focus({preventScroll:true})});
$('leap').addEventListener('pointerdown',e=>{e.preventDefault();pov.hop=true;pov.keys.add('j')});for(const t of['pointerup','pointercancel','pointerleave'])$('leap').addEventListener(t,()=>pov.keys.delete('j'));
canvas.addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||pov.on&&!/^\d$/.test(e.key))return;const k={ArrowLeft:()=>vy=-1.2,ArrowRight:()=>vy=1.2,ArrowUp:()=>vp=-.9,ArrowDown:()=>vp=.9,'+':()=>zoomT=lim(zoomT*.88),'=':()=>zoomT=lim(zoomT*.88),'-':()=>zoomT=lim(zoomT*1.14),Enter:()=>tap(W/2,U.uBox.value.y+U.uBox.value.w/2)}[e.key]||(e.key>='1'&&e.key<=String(N)?()=>jump(+e.key-1):0);if(k){e.preventDefault();k()}});
const pans=(id,list,cur,on)=>{const f=$(id);for(const[n,a,b]of list){const x=document.createElement('button');x.type='button';x.id=id+'-'+n.toLowerCase();x.innerHTML=`<i style="--a:${a};--b:${b}"></i>${n}`;x.setAttribute('aria-pressed',n==cur);x.onclick=()=>{if(id!='worlds')for(const y of f.querySelectorAll('button'))y.setAttribute('aria-pressed',y==x);on(n)};f.append(x)}};
pans('seeds',[['Mixed','#ffd98f','#f08fc0'],...names.map(n=>[n,...kinds[n].pan])],'Mixed',n=>chosen=n);
let clock=0;pans('times',[['Cycle','#ffe3a6','#7f8fe0'],['Dawn','#fed9b8','#f3a9c4'],['Day','#c9eef5','#62b7e6'],['Dusk','#fdc88c','#b06fbf'],['Night','#6470bd','#1e2a66']],'Cycle',n=>{auto=n=='Cycle';clock=0;if(!auto){target=n;if(still)light(99)}});
const pc=[['#8fcbe8','#a5d796'],['#8fc4cf','#f09a5f'],['#b9d8f2','#ffffff'],['#7fdcd8','#ffd9b4'],['#8f7fd6','#f29bd6']];pans('worlds',specs.map((s,i)=>[s.name,...pc[i]]),'Meadow',n=>{jump(specs.findIndex(s=>s.name==n));canvas.focus({preventScroll:true})});
const setPlay=p=>{playing=p;$('playt').textContent=p?'Pause':'Play';$('playp').setAttribute('d',p?'M8 5v14M16 5v14':'M8 5l11 7-11 7z')};setPlay(playing);$('play').onclick=()=>setPlay(!playing);mark();

/* ---------- go ---------- */
const order=['Day','Dusk','Night','Dawn'];let last=0,n=0,acc=0,prev=0,tuned=still,shadow=0;
const step=dt=>{clk+=dt;U.uR.value=clk;
  if(playing){U.uT.value+=dt;if(auto&&(clock+=dt)>32){clock=0;target=order[(order.indexOf(target)+1)%4]}}
  if(pov.again&&clk>pov.again){pov.again=0;enter()}pov.k=Math.max(0,Math.min(1,pov.k+dt*(pov.on?.95:fly?-1.5:-1.15)));
  const w=worlds[cur];if(!fly){if(playing&&!pts.size&&!pov.on){drift+=((now.disc[0]<.5?-1:1)-drift)*Math.min(1,dt*.7);w.turn+=drift*dt*.022;w.yaw+=drift*dt*.036}if(!pts.size){w.yaw+=vy*dt;w.pitch=tip(w.pitch+vp*dt);const f=Math.exp(-dt*2.6);vy*=f;vp*=f}zoom=mix(zoom,zoomT,1-Math.exp(-dt*(zoom<zoomT&&clk<(w.kick?.t??-9)+3?1.6:7)))}
  for(const o of worlds)if(o){if(playing&&o!=w&&!(fly&&fly.to==o))o.turn+=dt*.05;if(o.warm){o.detail(o.warm--%2==0||o==w)}
    o.G.quaternion.copy(stand(o));o.G.position.copy(o.pos);if(o.kick){const t=clk-o.kick.t;if(t<2.5)o.G.position.addScaledVector(o.kick.n,-o.kick.a*Math.exp(-t*2.8)*Math.sin(t*8.5));else if(o!=w)o.kick=null}o.G.updateMatrixWorld();for(const f of o.tick)f(U.uT.value)}
  if(fly)flight(dt);if(!fly)(pov.on?walk:hareHome)(worlds[cur],dt);limbs(dt);if(H0.d&&!(fly&&fly.go))U.uHare.value.set(...H0.d).multiplyScalar(worlds[cur].R+H0.y);else U.uHare.value.set(0,-99,0);placeCam();looks();
  if(tail){tail.t+=dt/.9;const s=mix(.66,1,Math.min(1,tail.t));if(tail.t>=1){tail=null;trail.visible=streak.visible=false}else drawTrail(tail.f,s,1)}
  light(dt);
  // a planet that drifts between you and the one you are on washes away until it has passed
  for(const o of worlds)if(o){const r=o.pos.clone().sub(cam.position),z=r.dot(cam.fwd),t=o==w||pov.k>.5||fly&&o==fly.to?0:fly?r.length()<o.R+5?1:0:1-smooth(cam.focus-10,cam.focus-1,z);o.cut.value=Math.abs(t-o.cut.value)<.01?t:mix(o.cut.value,t,Math.min(1,dt*6));for(const c of o.G.children)if(c.isPoints)c.material.visible=o.cut.value<.35}};
const draw=()=>{gl.info.reset();const w=fly?(fly.u<.45?fly.from:fly.to):worlds[cur];P.render(scene,cam,w.pos,W,Hh,()=>{for(const o of worlds)if(o)o.G.visible=o==w},()=>{for(const o of worlds)if(o)o.G.visible=o.cut.value<.92})};
const tick=ms=>{requestAnimationFrame(tick);const raw=(ms-last)/1000;last=ms;if(window.planets.hold)return;step(Math.min(.05,Math.max(0,raw)));draw();
  // ease the resolution down on slow machines, but only while that actually helps
  if(!tuned&&!fly&&raw<.2&&clk>6){acc+=raw;if(++n==50){const f=acc/50;n=acc=0;if(prev&&f>prev*.93)tuned=true;else if(f>.0235&&q>.7){prev=f;q=Math.max(.7,q*.84);size()}else tuned=true}}};
window.planets={hold:false,pov,enter,leave,H0,jump,step,draw,view(o){const w=worlds[cur];if('yaw'in o)w.yaw=o.yaw;if('pitch'in o)w.pitch=o.pitch;if('zoom'in o)zoom=zoomT=o.zoom},get state(){return{cur,ready:worlds.map(w=>!!w),flying:fly?fly.u:null,q,tris:gl.info.render.triangles,calls:gl.info.render.calls,planted:worlds[cur]?.log.length}},retune(){tuned=false;prev=0}};
const begin=()=>{new ResizeObserver(size).observe(document.body);document.fonts?.ready.then(size);size();light(99);worlds[0].detail(true);settle(worlds[0],worlds[0].pad);const t=seatTurn(worlds[0].pad,.42);worlds[0].yaw=t.yaw+.12;worlds[0].pitch=.04;hare.visible=true;requestAnimationFrame(t=>{last=t;tick(t);canvas.classList.add('on');$('wait').style.opacity=0})};
const got=D=>{const w=worlds[D.i]=makeWorld(D);w.warm=3;for(const e of saved)if((e[5]||0)==D.i)plant(e,true);if(D.i==0)begin();mark()};
const queue=[];let busy=false;const drain=()=>{if(busy||!queue.length)return;busy=true;setTimeout(()=>{const D=queue.shift();try{got(D)}catch(e){console.error(e);if(D.i==0)fail('The planets could not be painted on this device.')}busy=false;drain()},worlds[0]?260:0)};
const arrived=D=>{if(!worlds[0]&&D.i){rest.push(D);return}queue.push(D);if(D.i==0){queue.push(...rest)}drain()},rest=[];
const local=i=>setTimeout(()=>arrived(Land.build(i,150)),50+i*1200);
for(let i=0;i<N;i++){try{const k=new Worker('land.js');let ok=false;k.onmessage=e=>{ok=true;arrived(e.data);k.terminate()};k.onerror=()=>{if(!ok){ok=true;local(i)}};k.postMessage(i)}catch(e){local(i)}}
};
if(!window.THREE||!window.Land)fail('The paint library could not load. Check the connection and reload.');
else requestAnimationFrame(()=>setTimeout(()=>{try{start()}catch(e){console.error(e);fail('The planets could not be painted on this device.')}},30));
}
