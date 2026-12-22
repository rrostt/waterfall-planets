/* The shape of every world. Runs both in the page (height lookups) and in one worker per world (heavy meshes). */
self.Land=(()=>{
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const r0=rng(11),tab=Float32Array.from({length:4096},r0);
const at=(x,y,z)=>tab[(Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791))&4095];
const mix=(a,b,t)=>a+(b-a)*t;
const n3=(x,y,z)=>{const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z);x-=a;y-=b;z-=c;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);
  return mix(mix(mix(at(a,b,c),at(a+1,b,c),x),mix(at(a,b+1,c),at(a+1,b+1,c),x),y),mix(mix(at(a,b,c+1),at(a+1,b,c+1),x),mix(at(a,b+1,c+1),at(a+1,b+1,c+1),x),y),z)};
const fbm=(x,y,z,o)=>{let s=0,a=.5,t=0;for(;o--;){s+=a*n3(x,y,z);t+=a;a*=.5;x=x*2.03+5.1;y=y*2.03+1.7;z=z*2.03+9.2}return s/t};
const sm=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm=a=>{const l=Math.hypot(a[0],a[1],a[2]);return[a[0]/l,a[1]/l,a[2]/l]}, cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const ang=(a,b)=>Math.acos(Math.max(-1,Math.min(1,dot(a,b))));
const LL=(lat,lon)=>{lat*=Math.PI/180;lon*=Math.PI/180;return[Math.cos(lat)*Math.sin(lon),Math.sin(lat),Math.cos(lat)*Math.cos(lon)]};
const frame=d=>{const e=norm(cross([0,1,0],d));return[e,cross(d,e)]};
const polar=(m,r,t)=>{const s=Math.sin(r),c=Math.cos(r),a=Math.cos(t)*s,b=Math.sin(t)*s;return[0,1,2].map(i=>m.d[i]*c+m.e[0][i]*a+m.e[1][i]*b)};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);

/* ---------- five worlds ----------
   mesas: at [lat,lon], t tiers [angular radius, height] from the top down, falls [compass angle, half width]
   lands / bays: [lat,lon,radius] raise or flood the ground; peaks: [lat,lon,radius,height]
   isles: [lat,lon,altitude,size,direction its water falls]                                                   */
const specs=[
{name:'Meadow',R:6,o:0,lt:[.45,.53],
 mesas:[{at:[40,-6],t:[[.24,2.3],[.45,1.12]],falls:[[-104,.44],[-52,.27],[140,.3]]},{at:[36,122],t:[[.32,1.65]],falls:[[-95,.42],[-30,.24]]},{at:[44,-122],t:[[.21,1.95],[.37,.95]],falls:[[-85,.38],[-150,.26]]},{at:[-22,48],t:[[.24,1.15]],falls:[[-110,.32],[60,.24]]},{at:[-30,-150],t:[[.26,1.25]],falls:[[-70,.34],[100,.28]]}],
 lands:[[60,34,.34],[8,-48,.5],[4,14,.24],[20,175,.5],[-45,-20,.45],[70,60,.4],[-5,-100,.35]],bays:[[-4,82,.5],[-18,-62,.3],[16,42,.26],[-12,150,.4]],
 peaks:[[24,-62,.26,2.3],[10,-72,.24,1.9],[34,-78,.2,1.7],[2,-56,.17,1.1],[62,75,.27,2.2],[74,30,.22,1.7],[-52,-10,.24,1.7],[-60,40,.2,1.4],[14,178,.24,1.9],[24,-166,.2,1.6]],
 isles:[[30,64,3.1,.98,-80],[26,-96,3.2,.84,-60],[44,-176,3,.95,-90]],
 pal:{sand:'#f8e3c2',g1:'#b4d89a',g2:'#8cc592',g3:'#d9e59d',f1:'#f8c3d4',f2:'#d3c0ee',f3:'#fbe596',r1:'#e2b4a4',r2:'#c693a6',r3:'#a98fbb',r4:'#edcdb4',snow:'#fdfbfb',bed:'#a5dccf'},
 flora:{wood:.075,trees:['blossom','blossom','round','round','pine'],peak:'pine',bush:.09,bed:.8,flowers:['Daisy','Poppy','Tulip','Lavender','Cosmos','Sunflower'],grass:.75,extra:[['rock',60,-.05,1.5,.3,.9]]},
 clear:[[65,22,.1],[59,33,.08],[52,39,.08],[57,50,.08]]},
{name:'Maple',R:5.4,o:31.7,lt:[.4,.48],
 mesas:[{at:[42,2],t:[[.17,2.45],[.3,1.6],[.46,.8]],falls:[[-92,.42],[-25,.26],[170,.26]]},{at:[34,122],t:[[.33,1.55]],falls:[[-88,.5],[-160,.24]]},{at:[40,-118],t:[[.2,1.9],[.36,.95]],falls:[[-80,.4],[20,.24]]},{at:[-28,-40],t:[[.24,1.1]],falls:[[-100,.34],[70,.26]]}],
 lands:[[12,-52,.5],[10,38,.36],[30,180,.5],[-40,60,.5],[66,60,.35]],bays:[[-8,86,.42],[4,-10,.16],[-10,-100,.36]],
 peaks:[[26,62,.26,2],[38,74,.22,1.7],[14,-150,.26,2.1],[66,-60,.24,1.8],[-46,20,.24,1.6]],
 isles:[[34,-62,2.9,.85,-90],[24,94,3,.95,-80],[50,170,2.8,.8,-90]],
 pal:{sand:'#f6dfba',g1:'#e3cf86',g2:'#c3bd74',g3:'#f3d68c',f1:'#f2a27c',f2:'#e58a7b',f3:'#fbd277',r1:'#d9a893',r2:'#b98795',r3:'#8f7f9f',r4:'#ecc9a7',snow:'#fdf6ee',bed:'#b9d6c4'},
 flora:{wood:.12,trees:['maple','maple','maple','round','pine'],peak:'pine',bush:.1,bed:.6,flowers:['Cosmos','Daisy','Poppy','Cosmos','Sunflower','Poppy'],grass:.8,extra:[['cap',130,.14,1.6,.35,.9],['lamp',16,.16,1.3,.6,.75],['rock',70,-.05,1.5,.3,.9]]},
 clear:[[8,24,.09],[14,-24,.09],[20,150,.09]]},
{name:'Frost',R:5.7,o:67.3,lt:[.43,.51],
 mesas:[{at:[40,6],t:[[.25,2.2],[.43,1.05]],falls:[[-96,.46],[-35,.26],[-160,.22]]},{at:[34,-122],t:[[.29,1.7]],falls:[[-85,.42],[10,.24]]},{at:[44,126],t:[[.18,2.2],[.32,1.2]],falls:[[-92,.38],[-10,.22]]},{at:[-24,60],t:[[.22,1.2]],falls:[[-110,.3]]}],
 lands:[[14,44,.4],[10,-46,.42],[62,60,.4],[20,176,.5],[-45,-30,.5]],bays:[[-6,96,.42],[-6,0,.26],[-12,-90,.36]],
 peaks:[[30,54,.28,2.9],[18,66,.24,2.2],[44,66,.22,2.1],[24,-60,.27,2.7],[10,-70,.22,1.9],[40,-72,.2,1.8],[70,150,.28,2.4],[16,176,.28,2.6],[28,-170,.22,2],[-46,-20,.28,2.1],[-50,60,.24,1.8]],
 isles:[[32,92,3,.9,-85],[36,-84,3.1,.85,-70],[40,178,2.9,.9,-90]],
 pal:{sand:'#dfe9f7',g1:'#f4f7fd',g2:'#dbe7f8',g3:'#fdf5f8',f1:'#f7dbe8',f2:'#d5d2f4',f3:'#cdeaf2',r1:'#c6d3ea',r2:'#a8bbde',r3:'#98a8d4',r4:'#e0e4f4',snow:'#ffffff',bed:'#a6d3e6'},
 flora:{wood:.12,trees:['snowpine','snowpine','snowpine','snowpine','birch'],peak:'snowpine',bush:.035,bed:.32,flowers:['Lavender','Daisy','Tulip','Lavender','Cosmos','Daisy'],grass:.3,extra:[['ice',110,-.25,1.8,.35,1.05],['mound',70,.12,1.4,.4,1]]},
 clear:[[16,20,.1],[6,30,.1],[22,-24,.08],[14,-18,.08],[12,-30,.08]],
 tints:{bush:['#dfe8fb','#cfdcf6','#f3e3f0'],grass:['#cfe0e8','#bcd4dc','#dfe9f5'],Tulip:['#a9c4f2','#c9b8f2','#f3cfe0'],Lavender:['#a9b4f0','#8fb8ee','#c3b0f0'],Cosmos:['#e6d3fb','#ffffff','#cfe4ff']}},
{name:'Lagoon',R:6.2,o:113.1,lt:[.55,.62],
 mesas:[{at:[38,0],t:[[.18,2.7],[.31,1.2]],falls:[[-95,.4],[-20,.24],[-165,.24]]},{at:[16,48],t:[[.17,2]],falls:[[-90,.36],[100,.2]]},{at:[30,-64],t:[[.19,2.3],[.3,1]],falls:[[-80,.38],[170,.2]]},{at:[34,150],t:[[.22,2.1]],falls:[[-90,.42],[0,.22]]},{at:[-20,-24],t:[[.16,1.3]],falls:[[-90,.28]]},{at:[26,-140],t:[[.18,1.9]],falls:[[-85,.36]]}],
 lands:[[2,20,.2],[12,-26,.2],[56,60,.26],[2,96,.26],[-40,40,.3],[8,-104,.26],[60,-120,.28],[-10,-170,.3]],bays:[[-18,70,.4]],
 peaks:[[58,64,.2,1.3],[-40,42,.2,1.1]],
 isles:[[36,74,2.8,.95,-80],[44,-104,3,.85,-80],[12,-42,3.1,.7,-90],[30,190,2.8,.9,-90]],
 pal:{sand:'#fdeacb',g1:'#a5dba6',g2:'#79c7a4',g3:'#d3eb9f',f1:'#fbc0b6',f2:'#f6b3d3',f3:'#fde79b',r1:'#f0c2ab',r2:'#dd9fa8',r3:'#b795c4',r4:'#f9dcbf',snow:'#fff8ee',bed:'#fbdcc6'},
 flora:{wood:.13,trees:['palm','palm','palm','round'],peak:'palm',bush:.12,bed:.8,flowers:['Cosmos','Tulip','Sunflower','Cosmos','Poppy','Daisy'],grass:.7,extra:[['coral',330,-.34,-.04,.5,1.25],['shell',60,.03,.2,.5,1],['rock',50,-.3,.3,.4,1.1]]},
 clear:[],tints:{bush:['#ff9fb0','#ffc27d','#8fd3a4','#f7a3d6','#a5db8f']}},
{name:'Glowcap',R:5.1,o:171.9,lt:[.42,.5],
 mesas:[{at:[38,-4],t:[[.27,2.05],[.47,.98]],falls:[[-100,.46],[-40,.28],[165,.24]]},{at:[30,116],t:[[.3,1.6]],falls:[[-90,.44],[-20,.22]]},{at:[42,-124],t:[[.2,2],[.35,1]],falls:[[-85,.38]]},{at:[-26,40],t:[[.24,1.1]],falls:[[-110,.3],[50,.24]]}],
 lands:[[12,-46,.46],[8,28,.34],[20,178,.5],[-45,-30,.5],[64,60,.36]],bays:[[-6,82,.4],[-10,-90,.34]],
 peaks:[[24,58,.24,1.9],[60,-60,.26,1.9],[12,-160,.26,2],[-48,20,.24,1.5]],
 isles:[[34,66,2.8,.85,-85],[30,-84,2.9,.8,-70],[48,176,2.7,.85,-90]],
 pal:{sand:'#d9c3ee',g1:'#93cfca',g2:'#7db4d2',g3:'#cdb9ee',f1:'#f0a3d4',f2:'#8fd3e0',f3:'#c9b2f5',r1:'#9a86c4',r2:'#7a6fb0',r3:'#6464a6',r4:'#c3a8d8',snow:'#f3e6ff',bed:'#8fb4e0'},
 flora:{wood:.1,trees:['bigcap','bigcap','bigcap','willow'],peak:'bigcap',bush:.05,bed:.6,flowers:['Lavender','Tulip','Cosmos','Lavender','Daisy','Tulip'],grass:.75,extra:[['cap',260,.14,1.7,.4,1.2],['ice',60,.1,1.7,.35,.9]]},
 clear:[],tints:{bush:['#8f86e0','#c98be0','#7fb9e0'],grass:['#8fa3e6','#a98fe0','#7fc4d6'],Tulip:['#7fe0e6','#f79fe0','#b7a0ff'],Lavender:['#8fb0ff','#c79bff','#ff9fdc'],Cosmos:['#ffb0ea','#a9d8ff'],Daisy:['#e9f3ff','#ffe3fb'],cap:['#7fe3e6','#ff9fe0','#b79bff','#9fc8ff'],ice:['#b8a0ff','#8fe3f0','#ffb0ea']}}];

const world=i=>{const S=specs[i],R=S.R,O=S.o,w={i,S,R,wet:null};
  const D=a=>a.map(([a,b,r,h])=>({d:LL(a,b),r,h}));
  const mesas=S.mesas.map(m=>({d:LL(...m.at),t:m.t,falls:m.falls})),lands=D(S.lands),bays=D(S.bays),peaks=D(S.peaks).map(p=>(p.h*=.72,p));
  const isles=S.isles.map(([a,b,alt,rad,f])=>({d:LL(a,b),alt,rad,f})),discs=[],paths=[];
  const rim=(m,i,t)=>m.t[i][0]*(1+.26*(n3(Math.cos(t)*1.7+m.s,Math.sin(t)*1.7,i*5.3)-.5));
  mesas.forEach((m,k)=>{m.e=frame(m.d);m.s=k*7.3+2+O;m.out=m.t[m.t.length-1][0];m.c=Math.cos(m.out+.42);
    const top=m.t[0];m.lake=top[0]*.5;discs.push({d:m.d,r:m.lake,y:top[1]-.07});
    m.falls.forEach(([a,wd],j)=>{const t0=a*Math.PI/180,p={m,w:wd,t:r=>t0+.13*Math.sin(r*13+j*2+k),pr:[],hit:[]};let y=top[1]-.06;
      p.pr.push([m.lake*.8,y,0]);
      m.t.forEach((tr,i)=>{const rr=rim(m,i,p.t(tr[0])),ny=i+1<m.t.length?m.t[i+1][1]-.06:.13,s=rr-.03;
        p.pr.push([s,y,0]);for(let q=1;q<=14;q++){const u=q/14;p.pr.push([s+.085*u,y-(y-ny)*Math.pow(u,1.8),1])}
        discs.push({d:polar(m,rr+.115,p.t(rr+.115)),r:.05+wd*.09,y:ny-.015});p.hit.push({d:polar(m,rr+.06,p.t(rr+.06)),y:ny,h:y-ny});y=ny});
      p.end=m.out*1.05+.3;p.pr.push([p.end,.015,0]);bays.push({d:polar(m,p.end+.06,p.t(p.end)),r:.27});paths.push(p)})});
  isles.forEach(s=>{s.e=frame(s.d);const f=s.f*Math.PI/180;s.fd=[0,1,2].map(i=>s.e[0][i]*Math.cos(f)+s.e[1][i]*Math.sin(f));bays.push({d:norm([0,1,2].map(i=>s.d[i]*(R+s.alt)+s.fd[i]*s.rad)),r:.24})});
  const prof=(p,r)=>{const q=p.pr;if(r<=q[0][0])return q[0][1];for(let i=1;i<q.length;i++)if(r<=q[i][0])return mix(q[i-1][1],q[i][1],(r-q[i-1][0])/(q[i][0]-q[i-1][0]));return q[q.length-1][1]};
  // height above sea level; w.wet is the water level there, or null on dry land
  w.H=(x,y,z)=>{const d=[x,y,z];w.wet=null;
    let land=sm(S.lt[0],S.lt[1],fbm(x*1.5+3.1+O,y*1.5+7.7,z*1.5+1.3,4));const hill=fbm(x*3.4+9+O,y*3.4,z*3.4+4,3),crag=n3(x*13+O,y*13,z*13)-.5;
    for(const l of lands){const c=dot(d,l.d);if(c>.8)land=Math.max(land,sm(l.r,l.r*.6,ang(d,l.d)))}
    for(const b of bays){const c=dot(d,b.d);if(c>.8)land=Math.min(land,sm(b.r*.55,b.r*1.05,ang(d,b.d)))}
    let h=-.8+land*(.95+Math.max(0,hill-.35)*1.3);
    for(const p of peaks){if(dot(d,p.d)<.95)continue;const k=1-ang(d,p.d)/p.r;if(k>0){const r=1-Math.abs(2*fbm(x*5+2,y*5,z*5,3)-1);h=Math.max(h,.1)+p.h*Math.pow(k,1.25)*(.5+.65*r)+crag*.1*k}}
    for(const m of mesas){const c=dot(d,m.d);if(c<m.c)continue;const r=Math.acos(Math.min(1,c)),t=Math.atan2(dot(d,m.e[1]),dot(d,m.e[0]));
      h=mix(h,Math.max(h,.2),sm(m.out+.17,m.out+.05,r));
      for(let i=m.t.length;i--;){const rr=rim(m,i,t),th=m.t[i][1]+(hill-.5)*.3;if(th>h)h=mix(h,th,sm(rr+.022,rr-.02,r+(hill-.5)*.03+crag*.022))}}
    for(const q of discs){if(dot(d,q.d)<.96)continue;const a=ang(d,q.d),k=sm(q.r*1.16,q.r*.96,a);if(k>0){h=mix(h,Math.min(h,q.y-.16),k);if(k>.35)w.wet=q.y}}
    for(const p of paths){const m=p.m,c=dot(d,m.d);if(c<m.c)continue;const r=Math.acos(Math.min(1,c));if(r<m.lake*.8||r>p.end)continue;
      let a=Math.atan2(dot(d,m.e[1]),dot(d,m.e[0]))-p.t(r);a=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))*Math.sin(r)*R;
      const k=sm(p.w*1.5,p.w*1.02,a);if(k>0){const q=prof(p,r);h=mix(h,Math.min(h,q-.13),k);if(k>.3)w.wet=q}}
    return h};
  w.ground=d=>{const h=w.H(...d);return Math.max(h,w.wet??0,0)};
  w.slope=(d,h)=>{const e=frame(d),s=.02;let m=0,wet=false;for(const q of e){m=Math.max(m,Math.abs(w.H(...norm([0,1,2].map(i=>d[i]+q[i]*s)))-h));wet=wet||w.wet!==null}return wet?9:m/(s*R)};
  return Object.assign(w,{mesas,peaks,isles,discs,paths})};

const cube=(N,f)=>{const W=N+1,n=6*W*W,P=new Float32Array(n*3),Q=new Float32Array(n*3),F=[[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]]];
  const grid=s=>{const o=new Uint32Array(6*(N/s)**2*6);let c=0;for(let q=0;q<6;q++)for(let j=0;j<N;j+=s)for(let i=0;i<N;i+=s){const k=q*W*W+j*W+i;o[c++]=k;o[c++]=k+s;o[c++]=k+(W+1)*s;o[c++]=k;o[c++]=k+(W+1)*s;o[c++]=k+W*s}return o};
  let k=0;for(const[a,u,v]of F)for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const s=Math.tan((i/N-.5)*Math.PI/2),t=Math.tan((j/N-.5)*Math.PI/2),d=norm([a[0]+u[0]*s+v[0]*t,a[1]+u[1]*s+v[1]*t,a[2]+u[2]*s+v[2]*t]),r=f(d);P[k++]=d[0]*r;P[k++]=d[1]*r;P[k++]=d[2]*r}
  const hi=grid(1);for(let i=0;i<hi.length;i+=3){const a=hi[i]*3,b=hi[i+1]*3,c=hi[i+2]*3,x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],X=P[c]-P[a],Y=P[c+1]-P[a+1],Z=P[c+2]-P[a+2],nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X;for(const q of[a,b,c]){Q[q]+=nx;Q[q+1]+=ny;Q[q+2]+=nz}}
  const seam=new Map();for(let k=0;k<n;k++){const i=k%W,j=(k/W|0)%W;if(i&&j&&i<N&&j<N)continue;const s=Math.round(P[k*3]*2000)+','+Math.round(P[k*3+1]*2000)+','+Math.round(P[k*3+2]*2000);(seam.get(s)||seam.set(s,[]).get(s)).push(k)}
  for(const l of seam.values()){const s=[0,0,0];for(const k of l)for(let a=0;a<3;a++)s[a]+=Q[k*3+a];for(const k of l)Q.set(s,k*3)}
  for(let k=0;k<n;k++){const l=Math.hypot(Q[k*3],Q[k*3+1],Q[k*3+2])||1;Q[k*3]/=l;Q[k*3+1]/=l;Q[k*3+2]/=l}
  return{P,Q,hi,grid,n}};

const build=(i,N=240)=>{const w=world(i),{S,R,H,peaks}=w,O=S.o,pal=Object.fromEntries(Object.entries(S.pal).map(([k,v])=>[k,rgb(v)])),L=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
  const g=cube(N,d=>R+H(...d)),c=new Float32Array(g.n*3),p=g.P,q=g.Q;
  for(let k=0;k<g.n;k++){const x=p[k*3],y=p[k*3+1],z=p[k*3+2],l=Math.hypot(x,y,z),d=[x/l,y/l,z/l],h=l-R,up=d[0]*q[k*3]+d[1]*q[k*3+1]+d[2]*q[k*3+2],a=fbm(x*.55+O,y*.55,z*.55,3),b=n3(x*1.1+20+O,y*1.1,z*1.1),e=n3(x*4,y*4,z*4),e2=n3(x*11,y*11,z*11);
    let o=L(L(pal.g1,pal.g2,sm(.4,.62,a+(e2-.5)*.12)),pal.g3,sm(.56,.75,b+(e2-.5)*.1));
    const f=n3(x*.8+40+O,y*.8+3,z*.8);o=L(o,f<.4?pal.f1:f<.6?pal.f2:pal.f3,sm(.5,.72,fbm(x*1.5+60+O,y*1.5,z*1.5,2))*.8*sm(.35,.62,e*.6+e2*.4));
    o=L(pal.sand,o,sm(.1,.2,h+(e-.5)*.08+(e2-.5)*.05));
    const s=Math.sin(h*9+a*7+e2*.8),s2=Math.sin(h*31+a*9+e*2);let r=L(L(pal.r1,pal.r2,sm(-.4,.5,s)),pal.r3,sm(.35,.7,b)*.7);r=L(r,pal.r4,sm(.6,1,s)*.8);r=L(r,pal.r3,sm(.55,1,s2)*.4);
    o=L(o,r,sm(.86,.7,up+(e-.5)*.12+(e2-.5)*.08)*sm(.12,.3,h));
    let pk=0;for(const m of peaks)pk=Math.max(pk,sm(m.r,m.r*.5,ang(d,m.d)));
    o=L(o,r,pk*sm(.6,1.1,h)*.85);o=L(o,pal.snow,pk*sm(.95,1.2,h+(e-.5)*.35+(e2-.5)*.25)*sm(.45,.7,up+.12));
    if(h<0)o=L(pal.sand,pal.bed,sm(0,-.3,h));c.set(o,k*3)}
  const s=cube(120,()=>R),dep=new Float32Array(s.n*3);for(let k=0;k<s.n;k++){dep[k*3]=-H(s.P[k*3]/R,s.P[k*3+1]/R,s.P[k*3+2]/R);dep[k*3+1]=1}

  /* what grows where: per kind, a flat list of x,y,z,height,scale,turn,tint */
  const out={},anchors=[],F=S.flora,sd=rng(77+i*13),clear=S.clear.map(([a,b,r])=>({d:LL(a,b),r})),free=d=>clear.every(m=>ang(d,m.d)>m.r);
  const put=(id,d,h,s)=>(out[id]||(out[id]=[])).push(d[0],d[1],d[2],h,s,sd()*6.283,sd()*997|0),dir=()=>{const u=sd()*2-1,a=sd()*6.283,q=Math.sqrt(1-u*u);return[q*Math.cos(a),u,q*Math.sin(a)]};
  const size={blossom:[.55,.42],round:[.5,.42],pine:[.45,.45],maple:[.6,.5],snowpine:[.5,.6],birch:[.55,.35],palm:[.65,.45],bigcap:[.5,.9],willow:[.6,.4]};
  for(let k=0;k<9500;k++){const d=dir(),h=H(...d);if(w.wet!==null||h<.13||!free(d))continue;const sl=w.slope(d,h);if(sl>.55)continue;
    const x=d[0]*R+O,y=d[1]*R,z=d[2]*R,wood=n3(x*.7+5,y*.7+5,z*.7+5),bed=fbm(x*.9+30,y*.9,z*.9,2),r=sd();
    if(h>.7&&peaks.some(m=>ang(d,m.d)<m.r*.6)){if(r<.12&&h<1.3)put(F.peak,d,h-.04,.4+sd()*.35);continue}
    const tp=.004+F.wood*sm(.56,.8,wood);
    if(r<tp){const t=F.trees[sd()*F.trees.length|0],q=size[t];put(t,d,h-.04,q[0]+sd()*q[1])}
    else if(r<tp+F.bush)put('bush',d,h-.05,.4+sd()*.45);
    else if(r<.1+F.bed*sm(.5,.64,bed)){const f=n3(x*.55+80,y*.55,z*.55+9),n=F.flowers[sd()<.2?sd()*6|0:Math.min(5,Math.max(0,(f-.22)*10.5|0))],s=(.5+sd()*.42)*(sd()<.03?1.35:.76);put(n,d,h-.03,s);if(sd()<.07)anchors.push({d,h:h+s})}
    else if(sd()<F.grass)put('grass',d,h-.02,.45+sd()*.5)}
  for(const[id,n,lo,hi,a,b]of F.extra)for(let k=0,m=0;k<n*40&&m<n;k++){const d=dir(),h=H(...d);if(w.wet!==null||h<lo||h>hi||!free(d))continue;if(lo>=0&&w.slope(d,h)>.6)continue;put(id,d,h-.03,mix(a,b,sd()));m++}
  // a dry, level spot in front of the great falls for the hare to land on
  const hero=S.mesas[0].at,want=LL(8,hero[1]+18);let pad=want,best=1e9;for(let k=0;k<1600;k++){const e=frame(want),d=polar({d:want,e},Math.sqrt(sd())*.6,sd()*6.283),h=H(...d);if(w.wet!==null||h<.14||h>1.2||!free(d))continue;const v=w.slope(d,h)*1.2+ang(d,want);if(v<best){best=v;pad=d}}
  for(const k in out)out[k]=Float32Array.from(out[k]);
  return{i,P:g.P,Q:g.Q,C:c,hi:g.hi,lo:g.grid(2),sP:s.P,sQ:s.Q,sD:dep,sI:s.hi,sL:s.grid(3),out,anchors,pad}};
return{rng,n3,fbm,sm,mix,dot,norm,cross,ang,LL,frame,polar,rgb,specs,world,build}})();
if(typeof document=='undefined')onmessage=e=>{const o=self.Land.build(e.data);postMessage(o,[o.P,o.Q,o.C,o.hi,o.lo,o.sP,o.sQ,o.sD,o.sI,o.sL].map(a=>a.buffer))};
