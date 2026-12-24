// Up Ship, the city under the port. North is -z, G is street level.
// One plan comes first: the river, its quays, the streets, the railway. Houses are then lined up along the streets,
// so nothing can stand in a road, on the rails or in the water. Fixed things are poured into squares of plain triangles.
export const G=-44
// The city is drawn a little smaller than the port, so that you feel how far down it is.
// Everything in this file is in city measure. real() turns a place into world measure.
export const K=.72,real=(x,y,z,out)=>out.set(x*K,G+(y-G)*K,z*K)
// For every cell: the nearest point of the river, how far its bank is, and which side of it the cell lies on.
// River points are one apart, so a point that is k too far away lets the next k be skipped. It stands on its own because it runs a quarter of a million times.
function riverMap(river,rd,side,near,N,CELL,R,from,to){
 const xs=Float64Array.from(river.xs),zs=Float64Array.from(river.zs),n=river.n
 for(let j=from,q=0;j<to;j++)for(let i=0;i<N;i++){
  const x=(i+.5)*CELL-R,z=(j+.5)*CELL-R;let a=xs[q]-x,c=zs[q]-z,b=a*a+c*c+1e-6,r=Math.sqrt(b)
  for(let k=0;k<n;){a=xs[k]-x;c=zs[k]-z;const d=a*a+c*c;if(d<b){b=d;q=k;r=Math.sqrt(b);k++}else{const s=Math.sqrt(d)-r-1|0;k+=s>1?s:1}}
  const l=Math.min(q,n-2),t=(x-xs[q])*(zs[l+1]-zs[l])-(z-zs[q])*(xs[l+1]-xs[l]),e=j*N+i
  rd[e]=(b<4e3?Math.abs(t):r)-river.w[q];side[e]=t>0?1:-1;near[e]=q}
}
export async function createCity({T,scene,settle,air}){
 const {sin,cos,abs,max,min,floor,ceil,round,hypot,atan2,sqrt,PI}=Math,TAU=PI*2
 let seedling=90417
 const rnd=()=>((seedling=Math.imul(1664525,seedling)+1013904223>>>0)/4294967296),pick=a=>a[floor(rnd()*a.length)],sat=x=>x<0?0:x>1?1:x,ease=x=>(x=sat(x),x*x*(3-2*x)),mix=(a,b,k)=>a+(b-a)*k,mod=(a,b)=>((a%b)+b)%b
 const hash=(x,z)=>{let n=Math.imul(x|0,374761393)+Math.imul(z|0,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return ((n^n>>>16)>>>0)/4294967296}
 const noise=(x,z)=>{const i=floor(x),j=floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)}

 // ---- Lines: rivers, streets, rails. Points an equal step apart, so anything can walk along them.
 function even(p,step=1){
  const xs=[p[0][0]],zs=[p[0][1]];let need=step
  for(let i=1;i<p.length;i++){let [x,z]=p[i-1];const [X,Z]=p[i],l=hypot(X-x,Z-z);let u=need;while(u<=l){xs.push(x+(X-x)*u/l);zs.push(z+(Z-z)*u/l);u+=step}need=u-l}
  const n=xs.length,o={xs,zs,n,step,len:(n-1)*step,x:0,z:0,tx:0,tz:1}
  o.at=s=>{s=min(max(s,0),o.len-.001)/step;const i=min(n-2,floor(s)),k=s-i;o.x=mix(xs[i],xs[i+1],k);o.z=mix(zs[i],zs[i+1],k);let a=xs[i+1]-xs[i],b=zs[i+1]-zs[i];if(i<n-2){a=mix(a,xs[i+2]-xs[i+1],k);b=mix(b,zs[i+2]-zs[i+1],k)}const l=hypot(a,b)||1;o.tx=a/l;o.tz=b/l;return o}
  return o
 }
 function bend(p,step=1){
  const f=[];for(let i=0;i<p.length-1;i++){const a=p[max(0,i-1)],b=p[i],c=p[i+1],d=p[min(p.length-1,i+2)];for(let k=0;k<20;k++){const t=k/20,u=t*t,v=u*t,q=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*u+(3*b[j]-a[j]-3*c[j]+d[j])*v);f.push([q(0),q(1)])}}
  f.push(p.at(-1));return even(f,step)
 }
 const river=bend([[330,-372],[238,-272],[149,-196],[88,-144],[41,-113],[-3,-94],[-41,-86],[-76,-70],[-102,-41],[-115,0],[-110,44],[-88,83],[-50,108],[0,121],[52,135],[102,160],[149,204],[238,284],[330,372]])
 river.w=river.xs.map((x,i)=>10+5.5*ease(1-hypot(x+115,river.zs[i]-2)/32)+max(0,x-190)*.05)
 // The lift stands at the edge of the port. The railway station is built around it.
 const LIFT=[-17.86/K,6/K]
 const rail=bend([[-262,-276],[-196,-204],[-146,-160],[-112,-128],[-87,-90],[-67,-54],[-46,-18],[-29.6,8.3],[-25,38],[-18,72],[4,110],[30,150],[66,200],[110,262],[150,310]]),RAIL=G+10.6

 // ---- The plan, kept as fields: how far to the river, to the next street, to the tram, to the rails
 const CELL=1.25,N=480,R=300,field=v=>new Float32Array(N*N).fill(v),rd=field(99),ro=field(9),tr=field(9),ra=field(99),side=new Int8Array(N*N),near=new Uint16Array(N*N)
 const cellAt=x=>(x+R)/CELL-.5
 const read=(f,x,z)=>{const a=min(max(cellAt(x),0),N-1.001),b=min(max(cellAt(z),0),N-1.001),i=floor(a),j=floor(b),u=a-i,v=b-j,k=j*N+i;return (f[k]*(1-u)+f[k+1]*u)*(1-v)+(f[k+N]*(1-u)+f[k+N+1]*u)*v}
 const cellOf=(x,z)=>min(N-1,max(0,floor((z+R)/CELL)))*N+min(N-1,max(0,floor((x+R)/CELL)))
 for(let j=0;j<N;j+=120){await breathe();riverMap(river,rd,side,near,N,CELL,R,j,j+120)}
 function stamp(f,line,hw,reach=9){
  for(let s=0;s<line.n-1;s++){const x=line.xs[s],z=line.zs[s],X=line.xs[s+1]-x,Z=line.zs[s+1]-z,L=X*X+Z*Z
   for(let j=max(0,floor(cellAt(z-reach)));j<=min(N-1,ceil(cellAt(z+reach)));j++)for(let i=max(0,floor(cellAt(x-reach)));i<=min(N-1,ceil(cellAt(x+reach)));i++){
    const a=(i+.5)*CELL-R-x,b=(j+.5)*CELL-R-z,u=sat((a*X+b*Z)/L),d=hypot(a-X*u,b-Z*u)-hw,k=j*N+i;if(d<f[k])f[k]=d}}
 }
 stamp(ra,rail,0,14)
 const wet=(x,z)=>read(rd,x,z),inner=(x,z)=>side[cellOf(x,z)]>0
 // How the land rises once the city ends. The river keeps its valley.
 const hill=(x,z)=>{const e=hypot(x*.97+4,z)+noise(x*.018+7,z*.018)*26-13;if(e<236)return 0;const k=e-236;return min(34,k*.46*(.35+1.1*noise(x*.016+3,z*.016+9)))*ease(k/22)*ease((wet(x,z)-9)/52)}

 // Places kept free of streets: x0, z0, x1, z1
 const keep=[[-1.6,-80,20,-60],[-44,-8,-10,27],[66,-46,112,-12],[146,-12,226,48],[-97,-46,-58,-25],[-99,-15,-58,42]],kept=(x,z,m=0)=>keep.some(k=>x>k[0]-m&&x<k[2]+m&&z>k[1]-m&&z<k[3]+m)
 const spots={station:[-76,-104],hall:[-55,-122.5],church:[-14.6,-129]},byLandmark=(x,z)=>Object.values(spots).some(p=>hypot(x-p[0],z-p[1])<14.5)
 await breathe()
 // ---- Streets
 const roads=[],BANK=5.4
 function road(p,hw,kind,step){const o=p.xs?p:even(p,step);if(o.n<4)return null;o.hw=hw;o.kind=kind;roads.push(o);stamp(ro,o,hw);return o}
 function along(t,from=0,to=river.n-1){const p=[];for(let i=from;i<=to;i+=2){const n=min(i,river.n-2),a=river.xs[n+1]-river.xs[n],b=river.zs[n+1]-river.zs[n],l=hypot(a,b),d=t>0?river.w[i]+t:-river.w[i]+t;p.push([river.xs[i]+b/l*d,river.zs[i]-a/l*d])}return p}
 function runs(p,ok){const out=[];let now=[];for(const q of p){if(ok(q[0],q[1]))now.push(q);else{if(now.length>5)out.push(now);now=[]}}if(now.length>5)out.push(now);return out}
 const inside=(x,z)=>hypot(x,z)<234
 const AV=3.3,ST=1.7
 const ringRoad=(()=>{const c=5,[x0,z0,x1,z1]=[-52,-52,118,62],p=[];const arc=(x,z,a)=>{for(let i=0;i<=8;i++){const b=a+i/8*PI/2;p.push([x+c*cos(b),z+c*sin(b)])}};arc(x1-c,z1-c,0);arc(x0+c,z1-c,PI/2);arc(x0+c,z0+c,PI);arc(x1-c,z0+c,PI*1.5);p.push(p[0]);return road(p,AV,'avenue')})()
 stamp(tr,ringRoad,0,5)
 const quayIn=runs(along(BANK),inside).map(p=>road(p,ST,'quay')),quayOut=runs(along(-BANK),inside).map(p=>road(p,ST,'quay'))
 const free=(x,z)=>inside(x,z)&&inner(x,z)&&wet(x,z)>BANK&&!kept(x,z,1)
 for(const x of [-30,-5,18,40,62,84,140,162,184,206]){const p=[];for(let z=-230;z<=230;z++)p.push([x,z]);runs(p,free).forEach(q=>road(q,ST,'street'))}
 for(const z of [-164,-142,-120,-98,-75,-31,-10,13,38,84,106,128,150,172]){const p=[];for(let x=-120;x<=232;x++)p.push([x,z]);runs(p,free).forEach(q=>road(q,ST,'street'))}
 {const p=[];for(let x=-120;x<=-52;x++)p.push([x,-20]);runs(p,(x,z)=>inner(x,z)&&wet(x,z)>BANK).forEach(q=>road(q,ST,'street'))}
 for(const z of [-52,62]){const p=[];for(let x=118;x<=232;x++)p.push([x,z]);runs(p,free).forEach(q=>road(q,AV-.8,'street'))}
 for(const t of [33,54,76,98,120])runs(along(-t),(x,z)=>inside(x,z)&&!inner(x,z)&&wet(x,z)>t-2&&!byLandmark(x,z)).forEach(p=>road(p,ST,'street'))
 {let last=-99;for(let i=60;i<river.n-60;i++){const n=i,a=river.xs[n+1]-river.xs[n],b=river.zs[n+1]-river.zs[n],w=river.w[i];if(i-last<23)continue;const p=[];let ok=true;for(let t=w+BANK;t<w+124;t++){const x=river.xs[i]-b*t,z=river.zs[i]+a*t;if(!inside(x,z)||inner(x,z))break;if(byLandmark(x,z)&&t<w+52)ok=false;p.push([x,z])}if(!ok||p.length<20)continue;last=i;road(p,ST,'street')}}
 // Bridges stand square to the river
 const bridges=[[-8,-93,'stone'],[-111,-26,'chain'],[-9,119.6,'stone'],[-92,78,'steel'],[102,160,'steel'],[110,-162,'steel']].map(([x,z,kind])=>{let i=0,m=1e9;for(let k=0;k<river.n;k++){const d=hypot(river.xs[k]-x,river.zs[k]-z);if(d<m){m=d;i=k}}const a=river.xs[i+1]-river.xs[i],b=river.zs[i+1]-river.zs[i],w=river.w[i],c={x:river.xs[i],z:river.zs[i],nx:b,nz:-a,w,kind,hw:kind==='chain'?2.1:1.9},p=[];for(let t=-(w+BANK);t<=w+BANK;t+=.5)p.push([c.x+b*t,c.z-a*t]);c.road=road(p,c.hw,'bridge');return c})
 const rise=(x,z)=>{for(const b of bridges){const a=x-b.x,c=z-b.z,t=a*b.nx+c*b.nz,u=abs(a*b.nz-c*b.nx);if(abs(t)<b.w+2.4&&u<b.hw+1.2)return 1.7*cos(t/(b.w+2.4)*PI/2)**2}return 0}

 // ---- What lies where, half a step finer. It holds the kind of ground, a tint, and how high something stands.
 const HALF=.625,M=960,kind=new Uint8Array(M*M*2),tall=new Uint8Array(M*M),occ=new Uint8Array(M*M),half=v=>floor((v+R)/HALF)
 const KIND={yard:0,garden:1,plaza:2,park:3,gravel:4,meadow:5,wood:6,field:7,crop:8,dock:9,patch:10,path:11}
 for(let j=0;j<M;j++){if(j%160===0)await breathe();for(let i=0;i<M;i++){
  const x=(i+.5)*HALF-R,z=(j+.5)*HALF-R,e=j*M+i,n=noise(x*.05+20,z*.05),f=noise(x*.021+60,z*.021),r=hypot(x*.97+4,z)+noise(x*.018+7,z*.018)*26-13;let k
  if(r>230)k=f>.6?KIND.wood:f<.36?(floor(x/13+n)+floor(z/13)&1?KIND.field:KIND.crop):KIND.meadow
  else k=read(ra,x,z)<3.2?KIND.gravel:!inner(x,z)&&read(rd,x,z)>58||n>(inner(x,z)?.46:.34)?KIND.garden:KIND.yard
  kind[e*2]=k;kind[e*2+1]=hash(i>>2,j>>2)*255
 }}
 function lay(x0,z0,x1,z1,k,on=true){for(let j=max(0,half(z0));j<=min(M-1,half(z1));j++)for(let i=max(0,half(x0));i<=min(M-1,half(x1));i++){const e=j*M+i,x=(i+.5)*HALF-R,z=(j+.5)*HALF-R;if(read(ro,x,z)>.3&&read(rd,x,z)>1.4){kind[e*2]=k;if(on)occ[e]=1}}}
 function disc(x,z,r,k,on=true){for(let j=half(z-r);j<=half(z+r);j++)for(let i=half(x-r);i<=half(x+r);i++){const X=(i+.5)*HALF-R,Z=(j+.5)*HALF-R;if(hypot(X-x,Z-z)<r&&read(ro,X,Z)>.3&&read(rd,X,Z)>1.4){const e=j*M+i;kind[e*2]=k;if(on)occ[e]=1}}}
 const taken=(x,z)=>{const e=half(z)*M+half(x);return occ[e]===undefined||occ[e]>0}
 // A footprint fits when every point of it is on free land
 function fits(x,z,a,w,d,gap=1.25){const c=cos(a),s=sin(a),nx=ceil(w/.7),nz=ceil(d/.7);if(hypot(x,z)>246)return false;for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){const u=(i/nx-.5)*w,v=(j/nz-.5)*d,X=x+u*c+v*s,Z=z-u*s+v*c;if(taken(X,Z)||read(ro,X,Z)<gap||read(rd,X,Z)<2.8||read(ra,X,Z)<3)return false}return true}
 function claim(x,z,a,w,d,h){const c=cos(a),s=sin(a),r=hypot(w,d)/2+HALF;for(let j=half(z-r);j<=half(z+r);j++)for(let i=half(x-r);i<=half(x+r);i++){const X=(i+.5)*HALF-R-x,Z=(j+.5)*HALF-R-z,u=X*c-Z*s,v=X*s+Z*c;if(abs(u)<w/2+.2&&abs(v)<d/2+.2){const e=j*M+i;occ[e]=2;tall[e]=max(tall[e],min(255,h*6))}}}

 await breathe()
 // ---- Pouring triangles
 const bags=new Map,SQUARE=46
 const bagAt=(x,z)=>{const k=floor((x+R)/SQUARE)*64+floor((z+R)/SQUARE);let b=bags.get(k);if(!b)bags.set(k,b={n:0,m:0,cap:2048,pos:new Float32Array(6144),nor:new Int8Array(8192),col:new Uint8Array(8192),uv:new Int16Array(4096),kin:new Uint8Array(8192),mid:new Int16Array(4096),idx:new Uint32Array(3072)});return b}
 const grow=(a,n)=>{const b=new a.constructor(n);b.set(a);return b}
 const hues=new Map,ink=new T.Color(),hue=c=>{let q=hues.get(c);if(!q){ink.set(c);q=[ink.r,ink.g,ink.b].map(v=>round(sqrt(v)*255));hues.set(c,q)}return q}
 let bag,ox=0,oy=G,oz=0,ca=1,sa=0,mx=0,mz=0,sd=0
 function stand(x,z,a=0,y=G,b=null){ox=x;oy=y;oz=z;ca=cos(a);sa=sin(a);mx=round(x*64);mz=round(z*64);bag=b||bagAt(x,z);sd=floor(rnd()*256)}
 function vert(b,x,y,z,nx,ny,nz,q,k,u,v,nb,nf){const i=b.n++;b.pos[i*3]=ox+x*ca+z*sa;b.pos[i*3+1]=oy+y;b.pos[i*3+2]=oz-x*sa+z*ca;b.nor[i*4]=(nx*ca+nz*sa)*127;b.nor[i*4+1]=ny*127;b.nor[i*4+2]=(nz*ca-nx*sa)*127;b.col[i*4]=q[0];b.col[i*4+1]=q[1];b.col[i*4+2]=q[2];b.uv[i*2]=u*256;b.uv[i*2+1]=v*256;b.kin[i*4]=k;b.kin[i*4+1]=sd;b.kin[i*4+2]=nb;b.kin[i*4+3]=nf;b.mid[i*2]=mx;b.mid[i*2+1]=mz}
 // Four corners: bottom left, bottom right, top right, top left as seen from outside
 function face(ax,ay,az,bx,by,bz,cx,cy,cz,dx,dy,dz,nx,ny,nz,c,k=0,nb=1,nf=1){
  const b=bag;if(b.n+4>b.cap){b.cap*=2;for(const [f,m] of [['pos',3],['nor',4],['col',4],['uv',2],['kin',4],['mid',2],['idx',1.5]])b[f]=grow(b[f],b.cap*m)}
  const q=hue(c),i=b.n;vert(b,ax,ay,az,nx,ny,nz,q,k,0,0,nb,nf);vert(b,bx,by,bz,nx,ny,nz,q,k,nb,0,nb,nf);vert(b,cx,cy,cz,nx,ny,nz,q,k,nb,nf,nb,nf);vert(b,dx,dy,dz,nx,ny,nz,q,k,0,nf,nb,nf)
  const ux=cx-ax,uy=cy-ay,uz=cz-az,good=((by-ay)*uz-(bz-az)*uy)*nx+((bz-az)*ux-(bx-ax)*uz)*ny+((bx-ax)*uy-(by-ay)*ux)*nz>=0
  const o=b.idx,m=b.m;if(good){o[m]=i;o[m+1]=i+1;o[m+2]=i+2;o[m+3]=i;o[m+4]=i+2;o[m+5]=i+3}else{o[m]=i;o[m+1]=i+2;o[m+2]=i+1;o[m+3]=i;o[m+4]=i+3;o[m+5]=i+2}b.m+=6
 }
 // Ways a face can be painted. The numbers are read by the shader below.
 const P={plain:0,house:1,shop:2,brick:3,stone:4,glass:5,flat:6,tile:7,seam:8,roof:9,pane:10,leaf:11,clock:12,lamp:13,rough:14,lawn:15,sign:16,stripe:17,arch:18,side:19,door:20,deck:21,frame:22}
 const BAY=[1,1.05,1.2,1.15,1.25,1.3,1.35,.9,.7,1,1,1,9,9,1.1,1,9,.55,9,1.05,9,1,1]
 // y is the foot of the block
 function block(x,y,z,w,h,d,c,k=0,nf=1,top=0,ct=c,k2=k){
  const u=w/2,v=d/2,n=max(1,round(w/BAY[k])),m=max(1,round(d/BAY[k2])),Y=y+h
  face(x-u,y,z+v,x+u,y,z+v,x+u,Y,z+v,x-u,Y,z+v,0,0,1,c,k,n,nf);face(x+u,y,z-v,x-u,y,z-v,x-u,Y,z-v,x+u,Y,z-v,0,0,-1,c,k,n,nf)
  face(x+u,y,z+v,x+u,y,z-v,x+u,Y,z-v,x+u,Y,z+v,1,0,0,c,k2,m,nf);face(x-u,y,z-v,x-u,y,z+v,x-u,Y,z+v,x-u,Y,z-v,-1,0,0,c,k2,m,nf)
  if(top>=0)face(x-u,Y,z+v,x+u,Y,z+v,x+u,Y,z-v,x-u,Y,z-v,0,1,0,ct,top,max(1,round(w)),max(1,round(d)))
 }
 const under=(x,y,z,w,d,c)=>face(x-w/2,y,z-d/2,x+w/2,y,z-d/2,x+w/2,y,z+d/2,x-w/2,y,z+d/2,0,-1,0,c)
 // A roof with two slopes. turn: the ridge runs away from the street.
 function gable(x,y,z,w,h,d,c,wall,turn=false,k=P.tile){
  const u=w/2,v=d/2,l=turn?hypot(u,h):hypot(v,h),ny=(turn?u:v)/l,ns=h/l,nf=max(2,round(l/.42))
  if(turn){const n=max(1,round(d/.9));face(x+u,y,z+v,x+u,y,z-v,x,y+h,z-v,x,y+h,z+v,ns,ny,0,c,k,n,nf);face(x-u,y,z-v,x-u,y,z+v,x,y+h,z+v,x,y+h,z-v,-ns,ny,0,c,k,n,nf);for(const s of [-1,1])face(x-u,y,z+s*(v-.12),x+u,y,z+s*(v-.12),x,y+h-.08,z+s*(v-.12),x,y+h-.08,z+s*(v-.12),0,0,s,wall)}
  else{const n=max(1,round(w/.9));face(x-u,y,z+v,x+u,y,z+v,x+u,y+h,z,x-u,y+h,z,0,ny,ns,c,k,n,nf);face(x+u,y,z-v,x-u,y,z-v,x-u,y+h,z,x+u,y+h,z,0,ny,-ns,c,k,n,nf);for(const s of [-1,1])face(x+s*(u-.05),y,z+v,x+s*(u-.05),y,z-v,x+s*(u-.05),y+h-.08,z,x+s*(u-.05),y+h-.08,z,s,0,0,wall)}
 }
 function hip(x,y,z,w,h,d,c,k=P.tile,ridge=max(0,w-d)){
  const u=w/2,v=d/2,r=ridge/2,l=hypot(v,h),e=hypot(u-r,h),nf=max(2,round(l/.42)),n=max(1,round(w/.9)),m=max(1,round(d/.9))
  face(x-u,y,z+v,x+u,y,z+v,x+r,y+h,z,x-r,y+h,z,0,v/l,h/l,c,k,n,nf);face(x+u,y,z-v,x-u,y,z-v,x-r,y+h,z,x+r,y+h,z,0,v/l,-h/l,c,k,n,nf)
  face(x+u,y,z+v,x+u,y,z-v,x+r,y+h,z,x+r,y+h,z,h/e,(u-r)/e,0,c,k,m,nf);face(x-u,y,z-v,x-u,y,z+v,x-r,y+h,z,x-r,y+h,z,-h/e,(u-r)/e,0,c,k,m,nf)
 }
 // One tooth of a factory roof: a slope and a glass face
 function tooth(x,y,z,w,h,d,c){const u=w/2,v=d/2,l=hypot(w,h);face(x-u,y,z+v,x+u,y+h,z+v,x+u,y+h,z-v,x-u,y,z-v,-h/l,w/l,0,c,P.seam,max(1,round(w/.7)),max(1,round(d)));face(x+u,y,z+v,x+u,y,z-v,x+u,y+h,z-v,x+u,y+h,z+v,1,0,0,0xcfe0dd,P.pane,max(1,round(d)),1);for(const s of [-1,1])face(x-u,y,z+s*v,x+u,y,z+s*v,x+u,y+h,z+s*v,x-u,y,z+s*v,0,0,s,c)}
 // A round roof that runs along z
 function vault(x,y,z,w,h,d,c,k,cap,ck=0,n=8,gap=0){
  for(let i=0;i<n;i++){const a=PI*i/n,b=PI*(i+1)/n,x0=x+w/2*cos(a),x1=x+w/2*cos(b),y0=y+h*sin(a),y1=y+h*sin(b),m=(a+b)/2,nx=cos(m)*h,ny=sin(m)*w/2,l=hypot(nx,ny)
   face(x0,y0,z+d/2,x0,y0,z-d/2,x1,y1,z-d/2,x1,y1,z+d/2,nx/l,ny/l,0,c,k,max(1,round(d/BAY[k])),1)
   if(cap)for(const s of [-1,1])face(x1,y,z+s*(d/2-gap),x0,y,z+s*(d/2-gap),x0,y0,z+s*(d/2-gap),x1,y1,z+s*(d/2-gap),0,0,s,cap,ck)}
 }
 function tube(x,y,z,r,h,c,k=0,n=10,nf=1,r2=r,top=0,ct=c){
  for(let i=0;i<n;i++){const a=TAU*i/n,b=TAU*(i+1)/n,m=(a+b)/2,l=hypot(h,r-r2)||1,X=sin(a),Z=cos(a),U=sin(b),W=cos(b);face(x+X*r,y,z+Z*r,x+U*r,y,z+W*r,x+U*r2,y+h,z+W*r2,x+X*r2,y+h,z+Z*r2,sin(m)*h/l,(r-r2)/l,cos(m)*h/l,c,k,1,nf)
   if(top>=0&&r2>.05)face(x+X*r2,y+h,z+Z*r2,x+U*r2,y+h,z+W*r2,x,y+h,z,x,y+h,z,0,1,0,ct,top)}
 }
 function dome(x,y,z,r,h,c,n=12,m=5){for(let j=0;j<m;j++){const a=PI/2*j/m,b=PI/2*(j+1)/m;for(let i=0;i<n;i++){const p=TAU*i/n,q=TAU*(i+1)/n,A=cos(a)*r,B=cos(b)*r,mid=(a+b)/2,e=(p+q)/2;face(x+sin(p)*A,y+sin(a)*h,z+cos(p)*A,x+sin(q)*A,y+sin(a)*h,z+cos(q)*A,x+sin(q)*B,y+sin(b)*h,z+cos(q)*B,x+sin(p)*B,y+sin(b)*h,z+cos(p)*B,sin(e)*cos(mid),sin(mid),cos(e)*cos(mid),c,i%2?P.plain:P.rough)}}}
 // A bar between two points, in the frame that stand() set
 function bar(x,y,z,X,Y,Z,r,c,k=0){
  const a=X-x,b=Y-y,e=Z-z,l=hypot(a,b,e)||1,h=hypot(a,e);let sx=h>.01?e/h:1,sz=h>.01?-a/h:0;const ux=-(b/l)*(h>.01?a/h:0),uy=h/l,uz=-(b/l)*(h>.01?e/h:0),q=r/2
  if(h<=.01){for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]])face(x+(nx-nz)*q,y,z+(nz+nx)*q,x+(nx+nz)*q,y,z+(nz-nx)*q,X+(nx+nz)*q,Y,Z+(nz-nx)*q,X+(nx-nz)*q,Y,Z+(nz+nx)*q,nx,0,nz,c,k);return}
  for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=sx*i+ux*j,ny=uy*j,nz=sz*i+uz*j,tx=sx*j+ux*i,ty=uy*i,tz=sz*j+uz*i;face(x+(nx-tx)*q,y+(ny-ty)*q,z+(nz-tz)*q,x+(nx+tx)*q,y+(ny+ty)*q,z+(nz+tz)*q,X+(nx+tx)*q,Y+(ny+ty)*q,Z+(nz+tz)*q,X+(nx-tx)*q,Y+(ny-ty)*q,Z+(nz-tz)*q,nx,ny,nz,c,k)}
 }

 // ---- Trees, lamps and small things
 const FL=1.36,smokes=[],lampAt=[],roofFolk=[],flags=[],stalls=[]
 const wood=0x7a5a46,iron=0x4a5866,white=0xfbf5e6,cream=0xf3e4c4,red=0xc8553a
 function leaf(x,y,z,w,h,d,t){const was=sd;sd=t;block(x,y,z,w,h,d,0xffffff,P.leaf,1,P.leaf);sd=was}
 function tree(x,z,h,y=null,kindOf=floor(rnd()*4)){
  stand(x,z,floor(rnd()*4)*.4,G+(y??hill(x,z)));const w=h*.62
  if(kindOf===3){bar(0,0,0,0,h*.3,0,.18,wood);for(let i=0;i<3;i++)leaf(0,h*(.2+.25*i),0,w*(.92-.28*i),h*.3,w*(.92-.28*i),12+i);return}
  bar(0,0,0,0,h*.42,0,.2,wood);const t=kindOf*3;leaf(0,h*.34,0,w,h*.42,w*.92,t);leaf(w*.12,h*.7,w*.06,w*.68,h*.26,w*.66,t+1);if(h>2.3)leaf(-w*.3,h*.52,w*.3,w*.5,h*.3,w*.46,t+1)
 }
 const bush=(x,z,s,t=0)=>{stand(x,z,rnd()*2);leaf(0,0,0,s,s*.7,s*.9,t);leaf(s*.16,s*.6,0,s*.5,s*.3,s*.5,t+1)}
 function lamp(x,z,h=2.6,y=0,k=1){stand(x,z,0,G+y);bar(0,0,0,0,h,0,.14,iron);block(0,h-.12,0,.42,.44,.42,0xffd27a,P.lamp,1,P.lamp);block(0,h+.32,0,.54,.12,.54,iron);lampAt.push([x,z,k])}

 // ---- Houses
 const plaster=[0xf0dcb4,0xe8b98a,0xf4ead2,0xdf9f7c,0xe9cf8c,0xc9d6c4,0xd98a6e,0xf2c9a4,0xb9cdd0,0xe6c4b0],bricks=[0xb5573f,0xa84c3a,0xc06a48,0x9c4a3e,0xc98058],stones=[0xe6d8ba,0xd9c7a4,0xefe3c9],roofs=[0xc4553a,0xb8492f,0xd0693f,0xa8452f,0xbd6243,0x4f6b78,0x3f6f74,0x6b5a66],flatRoof=[0xb7ab98,0xa79c8e,0xc2b49c],signs=[0xd8453a,0x2f8f8a,0xe8a13a,0x3f6fb0,0x8a4a8f,0x4f8f4a]
 const dark=(c,k=.8)=>new T.Color(c).multiplyScalar(k).getHex()
 function chimney(x,y,z,s=1){block(x,y,z,.46*s,1.1*s,.42*s,0xa8553f,P.rough);block(x,y+1.1*s,z,.58*s,.14,.54*s,0x7c4436);if(hypot(ox,oz)<190&&rnd()<.16)smokes.push([ox+x*ca+z*sa,oy+y+1.2*s,oz-x*sa+z*ca,.8+rnd()*.5])}
 function garden(w,d,y){ // a roof someone looks after
  block(0,y,-d*.08,w*.7,.18,d*.6,0x8a6a50,0,1,P.lawn);const n=1+floor(rnd()*3);for(let i=0;i<n;i++)leaf((rnd()-.5)*w*.55,y+.18,(rnd()-.5)*d*.5-d*.08,.6+rnd()*.4,.5+rnd()*.5,.6,floor(rnd()*9))
  if(rnd()<.6){const c=pick([0xf5c04a,red,0x3f8f92,white]),x=(rnd()-.5)*w*.5,z=d*.28;bar(x,y,z,x,y+1.1,z,.08,white);hip(x,y+1,z,1.3,.34,1.3,c,P.plain,0)}if(rnd()<.7)roofFolk.push([ox+w*.2*ca+d*.25*sa,oy+y+.02,oz-w*.2*sa+d*.25*ca,rnd()*6])
 }
 const make={
  house(w,d,f){const h=f*FL+.25,c=pick(plaster),r=pick(roofs);block(0,0,0,w,h,d,c,P.house,f,-1,c,P.side);gable(0,h-.05,0,w+.02,1.1+d*.12,d+.5,r,c);chimney((w/2-.35)*(rnd()<.5?1:-1),h+.7,-d*.12);if(f>2&&rnd()<.5){block(0,h+.25,d*.27,.8,.75,.7,white,P.side,1);gable(0,h+1,d*.25,1,.4,1,dark(r),white,true)}return h+1.3},
  dutch(w,d,f){const h=f*FL+.2,c=pick(rnd()<.5?bricks:plaster),r=pick(roofs);block(0,0,0,w,h,d,c,P.house,f,-1,c,P.side);gable(0,h,-.1,w+.1,1.5,d-.1,r,c,true);for(let i=0;i<3;i++)block(0,h+i*.5,d/2-.12,w*(1-.3*i),.52,.24,i%2?c:dark(c,.92));block(0,h+1.5,d/2-.12,w*.3,.3,.3,white);chimney(0,h+1,-d*.3);return h+1.5},
  shop(w,d,f){const h=f*FL+.4,c=pick(rnd()<.35?bricks:plaster),g=rnd();block(0,0,0,w,h,d,c,P.shop,f,P.roof,pick(flatRoof),P.side);block(0,h,d/2-.08,w+.12,.36,.22,white);const a=pick([red,0x3f8f92,0xe8a13a,0x5f8f5a]);face(-w/2+.15,1.02,d/2+.82,w/2-.15,1.02,d/2+.82,w/2-.15,1.36,d/2,-w/2+.15,1.36,d/2,0,.92,.38,a,P.stripe,max(2,round(w/.5)),1)
   if(g<.34){hip(0,h,0,w,1.25,d,pick([0x4f6b78,0x3f6f74,0x5a5f70]),P.tile,w*.72);block(0,h+1.24,0,w*.7,.1,.5,iron)}else if(g<.72)garden(w,d,h);else{block(-w*.2,h,-d*.15,1.1,.7,1,0xcfd6d0,P.seam);for(let i=0;i<2;i++)block(w*.16+i*.2,h,d*(-.2+i*.35),.9,.24,.8,0x9fc3c6,0,1,P.pane)}if(rnd()<.5)chimney(w*.36,h,-d*.36);return h+.6},
  flats(w,d,f){const h=f*FL+.4,c=pick([...stones,...bricks,0xe9b795,0xdca98a]),r=pick(roofs);block(0,0,0,w,h,d,c,P.flat,f,P.roof,pick(flatRoof),P.side);block(0,h,0,w+.24,.22,d+.24,white,0,1,P.roof,pick(flatRoof));if(rnd()<.55){hip(0,h+.2,0,w+.3,1.7,d+.3,r);chimney(w*.3,h+.7,0,1.1);chimney(-w*.3,h+.7,0,1.1)}else{garden(w*.8,d,h+.2);block(w*.36,h+.2,-d*.2,1.4,1.1,1.6,cream,P.side,1,P.roof)}return h+1.4},
  works(w,d,f){const h=f*1.7,c=pick(bricks),n=max(2,round(w/2.6));block(0,0,0,w,h,d,c,P.brick,f,P.roof,0x9a8f84);block(0,h-.14,0,w+.2,.3,d+.2,dark(c),0,1,P.roof,0x9a8f84);for(let i=0;i<n;i++)tooth(-w/2+(i+.5)*w/n,h+.1,0,w/n-.06,1.35,d-.3,pick([0x8a8f98,0x7f8c94,0xa0705c]));block(-w*.28,0,d/2+.14,1.6,1.7,.2,0x5b4a48);block(w*.2,0,d/2+.14,1.6,1.7,.2,0x3f6f74);if(rnd()<.4){tube(w/2-.8,h,-d/2+.8,.5,5,0xa8553f,P.rough,8,6,.38);smokes.push([ox+(w/2-.8)*ca+(-d/2+.8)*sa,oy+h+5,oz-(w/2-.8)*sa+(-d/2+.8)*ca,1.5])}return h+1.4},
  villa(w,d,f){const h=f*FL+.2,c=pick(plaster),r=pick(roofs);block(0,0,0,w,h,d,c,P.house,f,-1,c,P.side);hip(0,h-.04,0,w+.5,1.3,d+.5,r);chimney(w*.2,h+.4,0);if(rnd()<.6)block(w/2+.6,0,d*.1,1.3,1.4,d*.6,cream,P.side,1,P.roof);return h+1.2},
  hut(w,d){const c=pick([...bricks,0xc7b08a]),r=pick(roofs);block(0,0,0,w,1.7,d,c,P.side,1,-1);gable(0,1.68,0,w+.3,.8,d+.3,r,c,rnd()<.5);return 2.4},
  tower(w,d,f){const h=f*1.25,c=pick([0xd9d2c0,0xc2a58c,0x8fa9b0,0xb8776a,0xe2d3b4]),g=rnd();block(0,0,0,w+1,2.6,d+1,dark(c,.7),P.shop,2,P.roof,0xa79c8e);block(0,2.6,0,w,h,d,c,P.glass,f,P.roof,0xa79c8e);let y=h+2.6;if(g<.4){const k=h*.22;block(0,y,0,w*.7,k,d*.7,c,P.glass,max(2,round(f*.2)),P.roof,0xa79c8e);y+=k}block(0,y,0,w*.4,.9,d*.4,0x7f8c94,P.seam);if(g<.55){bar(w*.2,y,0,w*.2,y+4,0,.2,iron);block(w*.2,y+4,0,.36,.36,.36,0xff5a3c,P.lamp,1,P.lamp)}else garden(w,d,y);return y}
 }
 const sizes={house:()=>[2.4+rnd()*.7,4.2,rnd()<.6?2:3],dutch:()=>[2.5+rnd()*.5,4.8,3],shop:()=>[3.2+rnd()*1.5,4.8,rnd()<.55?3:4],flats:()=>[6+rnd()*3,5.4,rnd()<.6?4:5],works:()=>[7.5+rnd()*3.4,6.6,rnd()<.5?2:3],villa:()=>[3.2+rnd()*.8,3.2,rnd()<.7?2:1],hut:()=>[2.6+rnd(),3,1],tower:()=>[5+rnd()*2,5+rnd()*2,14+floor(rnd()*13)]}
 function district(x,z){
  const t=wet(x,z),r=hypot(x,z)
  if(!inner(x,z)){if(x<-112&&abs(z-4)<62&&t<66)return 'dock';if(t>88||r>200)return 'edge';if(z<-28&&t<48)return 'grand';return 'row'}
  if(x>126&&z<-56)return 'new';if(x>196)return 'edge';return x<64?'old':'row'
 }
 const menu={dock:['works','works','works','flats','house'],edge:['villa','villa','villa','house'],grand:['shop','flats','shop','dutch','flats'],row:['house','house','house','house','shop','dutch'],old:['house','dutch','shop','dutch','house','shop'],new:['tower','tower','flats','tower']}
 let built=0
 function raise(what,x,z,a,w,d,f){stand(x,z,a,G+hill(x,z));const h=make[what](w,d,f);claim(x,z,a,w,d,h);built++;return h}
 function line(r,wide=1.35){
  for(const s of [-1,1]){let u=1.5,left=0,what='house';while(u<r.len-1){
   r.at(u);if(left<=0){const m=menu[district(r.x,r.z)];what=r.kind==='avenue'&&district(r.x,r.z)!=='new'?pick(['shop','shop','flats','dutch']):pick(m);left=what==='tower'||what==='works'?1:2+floor(rnd()*4)}
   const [w,d,f]=sizes[what](),far=district(r.x,r.z)==='edge';r.at(u+w/2);const nx=r.tz*s,nz=-r.tx*s,b=r.hw+wide+d/2+(what==='villa'?1.4:0),x=r.x+nx*b,z=r.z+nz*b,a=atan2(-nx,-nz)
   if(!fits(x,z,a,w-.05,d)){u+=.8;left=0;continue}
   raise(what,x,z,a,w,d,f);u+=w+(what==='villa'?2.6+rnd()*3:what==='tower'?4+rnd()*4:what==='works'?1.4:rnd()<.12?1.6:.02);left--}}
 }

 await breathe()
 // ---- Landmarks, each in its own place
 const places=[]
 // Market hall with a glass vault, and stalls along its south side
 {const x=9.2,z=-70.6;lay(-1.6,-80,20,-60,KIND.plaza);claim(x,z,0,17,8.4,7);stand(x,z,PI/2)
  block(0,0,0,8.4,3.2,17,0xb5573f,P.shop,1,-1,0,P.shop);block(0,3.2,0,8.8,.35,17.4,cream);vault(0,3.5,0,7.6,3.6,16.6,0xcfe6df,P.pane,0x3f8f86,P.pane,9)
  for(let i=0;i<6;i++){const q=-8.3+i*3.32;for(let j=0;j<8;j++){const a=PI*j/8,b=PI*(j+1)/8;bar(3.9*cos(a),3.5+3.75*sin(a),q,3.9*cos(b),3.5+3.75*sin(b),q,.24,0x2f7a74)}}
  block(0,7.1,0,1.5,.7,12,0x2f7a74,P.pane,1,P.seam);for(const s of [-1,1]){block(0,0,s*8.7,4.4,4.6,.7,cream,P.stone,1);gable(0,4.6,s*8.7,5,1.3,.9,0x2f7a74,cream,true);block(0,3.4,s*9.1,2.6,.7,.12,0xc23a72,P.sign)}
  for(let i=0;i<7;i++){const X=.8+i*2.8,Z=-63;stand(X,Z,0);const c=pick([red,0x3f8f92,0xe8a13a,0x5f8f5a]);for(const s of [-1,1])bar(s*.8,0,0,s*.8,1.35,0,.1,wood);block(0,.5,0,1.7,.2,.9,0xb58a5e);for(let j=0;j<3;j++)block(-.5+j*.5,.7,0,.4,.24,.5,[0xe07a3a,0x7fae4a,0xd8453a,0xf0c04a][(i+j)%4]);hip(0,1.35,0,2.1,.5,1.5,c,P.stripe,1.4);stalls.push([X,Z+1.1])}
  places.push(['Market hall',x,z,'The glass hall by the river, with stalls outside.'])}
 // Central station: a glass shed, a front in stone and a clock tower
 {const [x,z]=spots.station;let i=near[cellOf(x,z)];const a=atan2(river.zs[i+1]-river.zs[i],-(river.xs[i+1]-river.xs[i])),f=atan2(sin(a),cos(a));disc(x,z,14,KIND.plaza);claim(x,z,f,17,11,8);stand(x,z,f)
  block(0,0,3.6,17,4.4,3.4,0xe9d3a8,P.stone,2,P.roof,0xb7ab98);block(0,4.4,3.6,17.4,.4,3.8,white,0,1,P.roof,0xb7ab98);block(-1,0,4.2,5.4,5.6,3.4,0xf0e0bd,P.stone,1);gable(-1,5.6,4.2,6,1.8,3.8,0x4f6b78,0xf0e0bd,true);block(-1,4.5,6,2.2,.6,.1,0xc23a72,P.sign)
  for(const s of [-1,1]){
   // Two train sheds: brick sides, a glass roof on iron ribs, and closed ends with a fan window
   block(s*4.2,.5,-2.6,8.3,3.1,9,0xb5573f,P.brick,1);vault(s*4.2,3.6,-2.6,8.1,3.5,8.8,0x86b9c4,P.pane,0xe9d3a8,0,10);block(s*4.2,6.98,-2.6,1.3,.6,8.6,0x35606a,P.pane,1,P.seam)
   for(const e of [-1,1]){const z=-2.6+e*4.46;block(s*4.2,3.4,z,8.5,.3,.3,white);for(let i=0;i<8;i++){const a=PI*i/8,b=PI*(i+1)/8,p=(r,h,q)=>[s*4.2+r*cos(q),3.75+h*sin(q)];const [x0,y0]=p(3,2.55,a),[x1,y1]=p(3,2.55,b);face(x1,3.75,z+e*.06,x0,3.75,z+e*.06,x0,y0,z+e*.06,x1,y1,z+e*.06,0,0,e,0x5f97a4,P.pane);const [u0,v0]=p(4.15,3.65,a),[u1,v1]=p(4.15,3.65,b);bar(u0,v0,z,u1,v1,z,.3,white)}for(const q of [.25,.5,.75])bar(s*4.2,3.75,z+e*.1,s*4.2+3*cos(PI*q),3.75+2.55*sin(PI*q),z+e*.1,.14,0x35606a)}}block(0,0,-2.6,.4,3.4,9,0xb5573f);block(0,.0,-2.6,16.6,.5,9.2,0x9a8f84)
  block(7.6,0,4,3,11.2,3,0xe9d3a8,P.rough,8,-1);for(let j=0;j<3;j++)block(7.6,2.4+j*2.4,5.53,.7,1.3,.1,0x35506a,P.lamp);block(7.6,11.2,4,3.4,.4,3.4,white);block(7.6,11.6,4,2.9,2.8,2.9,0xf0e0bd,P.clock,1,-1);block(7.6,14.4,4,3.4,.3,3.4,white);hip(7.6,14.7,4,3.2,3.4,3.2,0x3f8f86,P.seam,0);bar(7.6,17.8,4,7.6,19.2,4,.16,0xf5c04a)
  places.push(['Central station',x,z,'Trains leave from under the glass. The clock is always right.'])}
 // Town hall with a copper dome
 {const [x,z]=spots.hall;const i=near[cellOf(x,z)],f=atan2(river.zs[i+1]-river.zs[i],-(river.xs[i+1]-river.xs[i]));disc(x,z,11.5,KIND.plaza);const bx=x-sin(f)*3,bz=z-cos(f)*3;claim(bx,bz,f,14,6,9);stand(bx,bz,f)
  block(0,0,0,14,5,5.4,0xefe0c0,P.stone,2,P.roof,0xb7ab98);block(0,5,0,14.4,.4,5.8,white,0,1,P.roof,0xb7ab98);for(const s of [-1,1]){block(s*6,0,.3,3.4,6,6.2,0xf4e8cf,P.stone,2,-1);hip(s*6,6,.3,3.8,1.9,6.6,0x3f8f86,P.seam)}
  block(0,0,2.9,4.6,5.4,1.2,0xf4e8cf,P.stone,1);gable(0,5.4,2.9,5.2,1.4,1.6,0xefe0c0,0xf4e8cf,true);tube(0,5.4,-.2,2.5,2.4,0xf4e8cf,P.stone,12,1,2.5);dome(0,7.8,-.2,2.5,2.7,0x4fa395);tube(0,10.4,-.2,.6,1,white,0,8,1,.6);hip(0,11.4,-.2,1.3,1.2,1.3,0xf5c04a,P.plain,0);flags.push([bx,G+13.4,bz,0xc23a72]);stand(bx,bz,f);bar(0,12.4,-.2,0,14.2,-.2,.12,white)
  // The fountain in front of it
  stand(x+sin(f)*4.6,z+cos(f)*4.6);tube(0,0,0,2,.5,0xd9c7a4,0,12,1,2,0,0x4f9fae);tube(0,.5,0,.3,1.2,0xd9c7a4,0,6);tube(0,1.4,0,.8,.24,0xd9c7a4,0,8,1,.8,0,0x8fd0d4)
  places.push(['Town hall',x,z,'Copper dome, and a fountain on the square.'])}
 // The cathedral looks down the bridge
 {const [x,z]=spots.church,b=bridges[0],f=atan2(b.nx,b.nz);disc(x,z,13,KIND.plaza);const c=0xe2cfa6,r=0x4f6b78;claim(x-sin(f)*2,z-cos(f)*2,f,9,16,12);stand(x-sin(f)*2,z-cos(f)*2,f)
  block(0,0,-1,4.6,6.6,14,c,P.stone,1,-1);gable(0,6.6,-1,5,2.8,14.4,r,c,true);for(const s of [-1,1]){block(s*3.3,0,-1,2.2,3.6,13,c,P.stone,1,-1);face(s*4.5,3.5,5.7,s*4.5,3.5,-7.7,s*2.2,5,-7.7,s*2.2,5,5.7,s*.55,.83,0,r,P.tile,13,4);for(let i=0;i<5;i++)block(s*4.6,0,-6.4+i*2.6,.5,3.2,.5,dark(c,.86))}
  block(0,0,-1.4,11,6.2,4.4,c,P.stone,1,-1);gable(0,6.2,-1.4,11.4,2.4,4.8,r,c);tube(0,8.6,-1.4,1.7,2,c,P.stone,10,1);dome(0,10.6,-1.4,1.7,1.9,0x4fa395,10,4);bar(0,12.4,-1.4,0,14,-1.4,.14,0xf5c04a)
  for(const s of [-1,1]){block(s*2.9,0,6.2,2.7,10.6,2.7,c,P.stone,4,-1);block(s*2.9,10.6,6.2,3,.3,3,white);hip(s*2.9,10.9,6.2,2.7,5.6,2.7,r,P.tile,0);bar(s*2.9,16.3,6.2,s*2.9,17.6,6.2,.12,0xf5c04a)}
  block(0,0,6.6,3.2,7,1.8,c,P.rough,5);block(0,.0,7.56,1.4,2.3,.1,0x5b3f34);tube(0,4.6,7.5,.95,.12,0x35506a,P.lamp,10);const w=sd;stand(x-sin(f)*2+sin(f)*7.62,z-cos(f)*2+cos(f)*7.62,f);sd=w;block(0,3.7,0,1.7,1.7,.1,0xe39a4a,P.lamp)
  places.push(['Cathedral',x,z,'It looks straight down the old bridge.'])}
 // Airship sheds on the east field
 {lay(146,-12,226,48,KIND.park);lay(154,6,196,38,KIND.dock);for(const [x,c] of [[163,0x8fa0a4],[180,0xb56a4c]]){claim(x,22,0,13,26,11);stand(x,22,0);for(const s of [-1,1])block(s*6.2,0,0,.6,3,26,0xd9c7a4,P.brick,1);vault(0,2.6,0,12.6,8.6,26,c,P.seam,0x51606a,P.brick,10,.3);for(const s of [-1,1])for(let j=0;j<2;j++)block(s*(1.6+j*3),0,13.2-j*.3,3,9-j*2.6,.4,j%2?0xe8d8b4:0xd9643c,P.rough,4);for(let j=0;j<4;j++)block(0,11.1,-9+j*6,1.4,.5,1.6,iron)}
  claim(206,20,0,3,3,12);stand(206,20);for(const a of [-1,1])for(const b of [-1,1])bar(a*1.4,0,b*1.4,a*.3,11,b*.3,.3,0xd9643c);for(let j=0;j<4;j++)block(0,2+j*2.4,0,2.6-j*.5,.2,2.6-j*.5,cream);block(0,11,0,1.2,.8,1.2,0xf5c04a)
  places.push(['Airship sheds',172,24,'Where the old ships sleep in winter.'])}
 // Two gas holders and the pottery in the docks
 for(const [x,z,r] of [[-152,-22,5.4],[-166,-10,4.6],[36,176,5]])if(fits(x,z,0,r*2,r*2)){claim(x,z,0,r*2,r*2,8);stand(x,z);tube(0,0,0,r,5.4,0xa86a58,P.seam,16,1,r,P.roof,0x8f6a5c);for(let i=0;i<8;i++){const a=i*TAU/8;bar(sin(a)*(r+.4),0,cos(a)*(r+.4),sin(a)*(r+.4),8.4,cos(a)*(r+.4),.24,0x5f7f86);for(const h of [4.4,8.3]){const b=a+TAU/8;bar(sin(a)*(r+.4),h,cos(a)*(r+.4),sin(b)*(r+.4),h,cos(b)*(r+.4),.18,0x5f7f86)}}}
 places.push(['Docks',-132,2,'Barges, cranes and brick warehouses.'],['River park',-78,13,'Trees, a bandstand and the best seat by the water.'])

 // ---- The port's own railway station, right under the lift
 const PLAT=RAIL+.9,SX=LIFT[0]+1.5,SZ=LIFT[1]
 let stop=0;{let m=1e9;for(let i=0;i<rail.n;i++){const d=hypot(rail.xs[i]+29.6,rail.zs[i]-SZ);if(d<m){m=d;stop=i*rail.step}}}
 {lay(-44,-8,-10,27,KIND.plaza);const y=PLAT-G;claim(SX,SZ,0,6.6,15,11);stand(SX,SZ)
  block(0,0,0,6.4,3.2,15,0xe9d3a8,P.shop,1,-1,0,P.shop);block(0,3.2,0,6.2,y-3.6,14.6,0xb5573f,P.brick,4,-1);block(0,y-.4,0,7.4,.4,16,cream,0,1,P.deck,0xd9cdb4);block(0,3.1,0,6.8,.3,15.4,white)
  block(3.24,y-3,0,.12,1.1,5,0xc23a72,P.sign)
  // Canopy, seats and a clock on the platform. The lift comes down in the middle.
  for(const s of [-1,1]){for(const j of [-1,1])bar(j*2.6,y,s*5.6,j*2.6,y+2.5,s*5.6,.2,0x2f7a74);gable(0,y+2.5,s*5.6,6.8,.8,4,0x2f7a74,cream,false,P.seam);block(1.4,y,s*5.8,1.8,.4,.5,wood);block(0,y+2.1,s*3.7,.3,.3,.3,0xffd27a,P.lamp,1,P.lamp)}
  lampAt.push([SX,SZ-9,1.4],[SX,SZ+9,1.4])
  // The lift shaft carries on from the port down to the platform
  const topY=(-22-G)/K;for(const s of [-1,1]){stand(LIFT[0],LIFT[1]+s*1.53/K);bar(0,y,0,0,topY,0,.44,0x59656d);bar(0,y,s*.33,0,topY,s*.33,.2,0xeb602b);for(let i=0;i*2.7<topY-y-1;i++)block(0,y+1.9+i*2.7,0,1.33,.34,.83,0x99968e)}
  places.push(['Port station',SX,SZ,'The lift comes down here and the train stops beside it.'])}

 // ---- The railway on brick arches. A pier never lands in a street or in the river: the span gets longer instead.
 const piers=[0];for(let s=6.5;s<rail.len-6;s+=.5){if(s-piers.at(-1)<6.4)continue;rail.at(s);if(read(ro,rail.x,rail.z)>1.1&&wet(rail.x,rail.z)>1.5)piers.push(s)}
 const deckY=RAIL-.5
 for(let s=0;s<rail.len-2;s+=2){rail.at(s+1);const x=rail.x,z=rail.z,a=atan2(rail.tx,rail.tz);if(hypot(x,z)>290)continue;stand(x,z,a,0)
  block(0,deckY-.7,0,3.9,.7,2.04,0xa3584a,P.rough,1,P.deck,0x857669);under(0,deckY-.7,0,3.9,2.04,0x6b4a48);for(const u of [-.95,.95]){block(u,deckY,0,1.24,.1,.34,0x6a5244);for(const v of [-.36,.36])block(u+v,deckY+.1,0,.1,.1,2.04,0xc9ced0)}for(const u of [-1,1])block(u*1.95,deckY,0,.2,.55,2.04,0xc98a6a)}
 for(let i=1;i<piers.length;i++){
  const a=piers[i-1],b=piers[i],l=b-a,big=l>10,mid=rail.at((a+b)/2);if(hypot(mid.x,mid.z)>288)continue
  const y0=hill(mid.x,mid.z)
  {rail.at(b);const x=rail.x,z=rail.z;stand(x,z,atan2(rail.tx,rail.tz),0);const f=G+hill(x,z);block(0,f,0,3.5,deckY-.6-f,1.3,0xb5614c,P.rough,round((deckY-f)/1.1));block(0,deckY-1.6,0,3.8,.3,1.7,cream);claim(x,z,0,3.6,1.6,8)}
  if(big){ // Steel over water and wide streets
   const n=ceil(l/2.2),h=l>17?5.4:2.2;for(const u of [-2.15,2.15]){let px,py,pz;for(let j=0;j<=n;j++){rail.at(a+l*j/n);const x=rail.x+rail.tz*u,z=rail.z-rail.tx*u,y=deckY+.3+h*sin(PI*j/n);stand(x,z,0,0);if(j){bar(px-x,py,pz-z,0,y,0,.42,0x2f7a74);bar(px-x,deckY-.2,pz-z,0,deckY-.2,0,.4,0x2f7a74);if(j<n){bar(0,deckY,0,0,y,0,.2,0x2f7a74);if(l>17)bar(px-x,deckY,pz-z,0,y,0,.14,0x4f9a90)}}px=x;py=y;pz=z}}
   if(l>17)for(let j=3;j<n-2;j+=2){rail.at(a+l*j/n);const y=deckY+.3+h*sin(PI*j/n);stand(rail.x,rail.z,atan2(rail.tx,rail.tz),0);if(y>deckY+3.4)block(0,y-.1,0,4.4,.24,.24,0x2f7a74)}
  }else for(const u of [-1.85,1.85]){const n=3;for(let j=0;j<n;j++){const p=a+.6+(l-1.2)*j/n,q=a+.6+(l-1.2)*(j+1)/n;rail.at(p);const x=rail.x+rail.tz*u,z=rail.z-rail.tx*u;rail.at(q);const X=rail.x+rail.tz*u,Z=rail.z-rail.tx*u;stand(x,z,0,0);const nx=rail.tz*Math.sign(u),nz=-rail.tx*Math.sign(u);face(0,deckY-3.6,0,X-x,deckY-3.6,Z-z,X-x,deckY-.6,Z-z,0,deckY-.6,0,nx,0,nz,0xb5614c,P.arch,1,1);const g=bag;for(let v=0;v<4;v++){const U=[j/n,(j+1)/n,(j+1)/n,j/n][v];g.uv[(g.n-4+v)*2]=U*256}}}
 }

 // ---- Bridges
 for(const b of bridges){
  const a=atan2(b.nx,b.nz),L=b.w+2.4,n=ceil(L*2/1.4),h=b.hw+.5,c=b.kind==='stone'?0xd9c39a:b.kind==='chain'?0xc9a98a:0x9fb0a8,rim=b.kind==='steel'?0x3f8f86:b.kind==='chain'?0xc23a5a:0xefe0c0
  const y=t=>1.7*cos(t/L*PI/2)**2
  for(let i=0;i<n;i++){const t=-L+i*2*L/n,u=t+2*L/n;stand(b.x,b.z,a)
   face(-h,y(t),t,h,y(t),t,h,y(u),u,-h,y(u),u,0,1,0,0xb9a68c,P.deck);face(-h,y(t)-.7,t,h,y(t)-.7,t,h,y(u)-.7,u,-h,y(u)-.7,u,0,-1,0,dark(c,.5))
   for(const s of [-1,1]){const lo=b.kind==='stone'?-2.6:y(t)-.7,lu=b.kind==='stone'?-2.6:y(u)-.7;face(s*h,lo,t,s*h,lu,u,s*h,y(u)+.55,u,s*h,y(t)+.55,t,s,0,0,c,b.kind==='stone'?P.arch:P.rough);const g=bag;for(let v=0;v<4;v++){const w=[t,u,u,t][v];g.uv[(g.n-4+v)*2]=((w+L)/(2*L)*3)*256;g.uv[(g.n-4+v)*2+1]=v>1?256:0}
    face(s*(h-.24),y(t),t,s*(h-.24),y(u),u,s*(h-.24),y(u)+.55,u,s*(h-.24),y(t)+.55,t,-s,0,0,c);face(s*(h-.12)-.12,y(t)+.55,t,s*(h-.12)+.12,y(t)+.55,t,s*(h-.12)+.12,y(u)+.55,u,s*(h-.12)-.12,y(u)+.55,u,0,1,0,rim)}}
  stand(b.x,b.z,a)
  if(b.kind==='stone')for(const t of [-L/3,L/3])for(const s of [-1,1]){block(s*(h+.2),-2.6,t,1.1,y(t)+2.9,1.5,c,P.rough,3);block(s*(h+.2),y(t)+.4,t,.5,.5,.5,rim);const X=b.x+b.nx*t+s*(h+.2)*cos(a),Z=b.z+b.nz*t-s*(h+.2)*sin(a);lamp(X,Z,1.9,y(t)+.8);stand(b.x,b.z,a)}
  if(b.kind==='chain')for(const t of [-b.w*.52,b.w*.52]){for(const s of [-1,1]){block(s*(h+.1),-2.6,t,.9,9.4,1.3,0xb5573f,P.rough,8);block(s*(h+.1),6.8,t,1.2,.4,1.6,cream);hip(s*(h+.1),7.2,t,1.1,1,1.4,rim,P.plain,0);const far=t>0?L+.4:-L-.4;let p=[7,t],q;for(let j=1;j<=6;j++){const k=j/6;q=[mix(7,.7,k)-1.1*sin(k*PI)*.6,mix(t,far,k)];bar(s*(h+.1),p[0],p[1],s*(h+.1),q[0],q[1],.24,rim);p=q}if(t>0){p=[7,-t];for(let j=1;j<=12;j++){const k=j/12;q=[7-4.3*sin(k*PI),mix(-t,t,k)];bar(s*(h+.1),p[0],p[1],s*(h+.1),q[0],q[1],.24,rim);if(j<12)bar(s*(h+.1),q[0],q[1],s*(h+.1),y(q[1])+.4,q[1],.1,rim);p=q}}}block(0,5.6,t,h*2+1,1,.8,0xb5573f,P.rough);block(0,6.6,t,h*2+1.2,.2,1,cream)}
  if(b.kind==='steel')for(const s of [-1,1]){let p;for(let j=0;j<=12;j++){const t=-b.w-.6+(2*b.w+1.2)*j/12,q=[y(t)+.3+3.6*sin(PI*j/12),t];if(p){bar(s*(h+.1),p[0],p[1],s*(h+.1),q[0],q[1],.36,rim);if(j<12)bar(s*(h+.1),q[0],q[1],s*(h+.1),y(t),t,.16,rim)}p=q}}
 }

 await breathe()
 // ---- Now the houses line the streets, quays and avenues first
 for(const r of [ringRoad,...quayIn,...quayOut,...roads.filter(r=>r.kind==='street')])if(r)line(r)
 // Small landmarks look for a yard of their own
 const seek=(n,w,d,ok,f)=>{let k=0;for(let i=0;i<900&&k<n;i++){const a=rnd()*TAU,r=30+rnd()*185,x=cos(a)*r,z=sin(a)*r,b=floor(rnd()*4)*PI/2;if(ok(x,z)&&fits(x,z,b,w,d,.9)){claim(x,z,b,w,d,8);stand(x,z,b);f(x,z);k++}}}
 seek(7,3.6,3.6,(x,z)=>district(x,z)!=='edge',()=>{for(const a of [-1,1])for(const b of [-1,1])bar(a*1.4,0,b*1.4,a*.9,6,b*.9,.28,iron);for(const y of [2.6,4.6])block(0,y,0,2.4,.14,2.4,iron);tube(0,6,0,1.9,2.6,pick([0xc8553a,0x3f8f86,0xe2cfa6]),P.seam,10);tube(0,8.6,0,2.1,1.3,0x5a5f70,0,10,1,.1,-1)})
 seek(6,4.6,9.4,()=>true,()=>{const c=0xefe0c0,r=pick([0x4f6b78,0xb8492f]);block(0,0,-1,3.8,3.2,7,c,P.stone,1,-1);gable(0,3.2,-1,4.2,1.9,7.3,r,c,true);block(0,0,3.4,2,6.4,2,c,P.stone,3,-1);hip(0,6.4,3.4,2.2,3.6,2.2,r,P.tile,0);bar(0,9.9,3.4,0,11,3.4,.12,0xf5c04a)})
 // Yards: trees, sheds, washing, vegetable beds
 await breathe()
 for(let i=0;i<17000;i++){
  const a=rnd()*TAU,r=sqrt(rnd())*244,x=cos(a)*r,z=sin(a)*r;if(kept(x,z)||!fits(x,z,0,1.5,1.5,1.35))continue
  const q=rnd(),e=half(z)*M+half(x)
  if(q<.035&&r<175){stand(x,z,rnd()*3);for(const s of [-1,1])bar(s*1.5,0,0,s*1.5,1.5,0,.1,wood);bar(-1.5,1.4,0,1.5,1.4,0,.05,white);for(let j=0;j<5;j++)block(-1.1+j*.55,.75,0,.42,.62,.06,pick([white,red,0x5f9fb0,0xf5c04a,0xe9b795]));claim(x,z,0,3,1,1)}
  else if(q<.07&&fits(x,z,0,2.8,2.6)){stand(x,z,floor(rnd()*4)*PI/2);make.hut(2,1.8);claim(x,z,0,2,2,2)}
  else if(q<.13&&fits(x,z,0,3,3)){for(let j=half(z-1.6);j<=half(z+1.6);j++)for(let k=half(x-1.6);k<=half(x+1.6);k++)kind[(j*M+k)*2]=KIND.patch;claim(x,z,0,2.8,2.8,0)}
  else{tree(x,z,1.9+rnd()*1.9,null,rnd()<.12?3:floor(rnd()*3));claim(x,z,0,.7,.7,1.4);if(kind[e*2]===KIND.yard&&rnd()<.5)for(let j=half(z-1);j<=half(z+1);j++)for(let k=half(x-1);k<=half(x+1);k++)kind[(j*M+k)*2]=KIND.garden}
 }
 // Trees and lamps along the quays, the avenue and the bigger streets
 function plant(r,off,gap,h,every=2){for(const s of [-1,1]){let i=0;for(let u=2+rnd()*2;u<r.len-1.5;u+=gap){r.at(u);const x=r.x+r.tz*s*off,z=r.z-r.tx*s*off;if(hypot(x,z)>214||read(ro,x,z)<.24||wet(x,z)<.9||read(ra,x,z)<2.6||occ[half(z)*M+half(x)]>1||kept(x,z)&&r.kind!=='quay')continue;i++;if(i%every||r.kind==='quay'&&wet(x,z)<5)tree(x,z,h+rnd()*.5,0,1);else lamp(x,z);claim(x,z,0,.4,.4,0)}}}
 plant(ringRoad,ringRoad.hw+.62,3.6,2.4);for(const r of [...quayIn,...quayOut])plant(r,ST+.55,3.7,2.5);for(const r of roads)if(r.kind==='street'&&r.len>12)plant(r,r.hw+.5,6.4,1.9,1+(r.len>30))
 for(let i=40;i<river.n-40;i+=6)for(const s of [-1,1]){const n=min(i,river.n-2),a=river.xs[n+1]-river.xs[n],b=river.zs[n+1]-river.zs[n],d=(river.w[i]+.75)*s,x=river.xs[i]+b*d,z=river.zs[i]-a*d;if(hypot(x,z)>214||bridges.some(q=>hypot(q.x+q.nx*q.w*s-x,q.z+q.nz*q.w*s-z)<4.4)||read(ra,x,z)<2.6)continue;lamp(x,z,1.9,0,.8)}
 // The squares: trees in a ring, benches, a few more lamps
 for(const [x,z] of Object.values(spots))for(let i=0;i<26;i++){const a=i*TAU/26,r=12.2+(i%2)*.8,X=x+sin(a)*r,Z=z+cos(a)*r;if(read(ro,X,Z)<.4||wet(X,Z)<3||read(ra,X,Z)<3||occ[half(Z)*M+half(X)]>1)continue;i%5===2?lamp(X,Z):tree(X,Z,2.3+rnd()*.7,0,i%3);claim(X,Z,0,.6,.6,1)}
 // Cars that wait at the kerb, only where nobody drives
 const parked=(r,every)=>{for(const s of [-1,1])for(let u=4+rnd()*4;u<r.len-4;u+=every+rnd()*7){r.at(u);const x=r.x+r.tz*s*(r.hw-.5),z=r.z-r.tx*s*(r.hw-.5);if(hypot(x,z)>190||read(ro,x,z)<-.75||rise(x,z)>.01)continue;stand(x,z,atan2(r.tx,r.tz));const c=pick([0xc8553a,0xf5c04a,0x3f8f92,0xfbf5e6,0x4f6fa8,0x8fae5a,0x37495c]);block(0,.18,0,.86,.38,1.85,c,0,1,0,c);block(0,.56,-.1,.76,.34,.95,0x33505e,0,1,0,c)}}
 // The parks
 function park(x0,z0,x1,z1,n){lay(x0,z0,x1,z1,KIND.park);const cx=(x0+x1)/2,cz=(z0+z1)/2;for(let i=0;i<n;i++){const x=mix(x0+1.5,x1-1.5,rnd()),z=mix(z0+1.5,z1-1.5,rnd());if(read(ro,x,z)<1.6||wet(x,z)<4.2||read(ra,x,z)<3||hypot(x-cx,z-cz)<4.4||abs(x-cx-3*sin(z*.16))<1.4||occ[half(z)*M+half(x)]>1)continue;tree(x,z,2.2+rnd()*2.2,0,rnd()<.16?3:floor(rnd()*3));claim(x,z,0,.8,.8,2)}
  for(let z=z0;z<z1;z+=.5)disc(cx+3*sin(z*.16),z,.85,KIND.path);for(let x=x0;x<x1;x+=.5)disc(x,cz,.8,KIND.path);disc(cx,cz,3.4,KIND.path);if(wet(cx,cz)>5){stand(cx,cz);tube(0,0,0,2.1,.5,cream,0,8);for(let i=0;i<8;i++){const a=i*TAU/8;bar(sin(a)*1.8,.5,cos(a)*1.8,sin(a)*1.8,2.5,cos(a)*1.8,.14,white)}tube(0,2.5,0,2.4,1.3,0x3f8f86,P.seam,8,1,.2,-1);claim(cx,cz,0,4,4,3)}
  for(let i=0;i<8;i++){const x=mix(x0+2,x1-2,rnd()),z=cz+(i%2?1.5:-1.5);if(read(ro,x,z)>1.5&&wet(x,z)>3.4&&occ[half(z)*M+half(x)]<2){stand(x,z,i%2?PI:0);block(0,.2,0,1.3,.14,.4,wood);block(0,.34,-.16,1.3,.4,.08,wood)}}}
 park(-97,-46,-58,-25,52);park(-99,-15,-58,42,104);park(66,-46,112,-12,104)
 for(let i=0;i<34;i++){const x=148+rnd()*76,z=-10+rnd()*56;if(x>151&&x<212&&z>3&&z<41)continue;tree(x,z,2.4+rnd()*2,0)}
 // Boats that stay where they are, along the quays
 function moored(i,s,t){const n=min(i,river.n-2),a=river.xs[n+1]-river.xs[n],b=river.zs[n+1]-river.zs[n],d=(river.w[i]-1.1)*s,x=river.xs[i]+b*d,z=river.zs[i]-a*d;for(const q of bridges)if(hypot(q.x-x,q.z-z)<14)return;stand(x,z,atan2(a,b),G-1.75);const c=pick([0x3f6f74,0xb5573f,0x4f5f78,0xe2cfa6,0x5f8f5a]);if(t){block(0,0,0,1.5,.7,5.4,c);block(0,.7,-.6,1.3,.8,3.2,white,P.side,1);block(0,1.5,-.6,1.5,.12,3.5,pick([red,0x3f8f86,0xe8a13a]));block(0,.7,1.9,1.2,.1,1.2,wood)}else{block(0,0,0,.9,.42,2.3,c,0,1,0,wood)}}
 for(let i=70;i<river.n-70;i+=5)for(const s of [-1,1])if(rnd()<.36)moored(i,s,rnd()<.45)
 // Cranes and stacks on the docks
 for(const [i,s] of [[-9,-1],[3,-1],[14,-1]]){let k=near[cellOf(-116,2)]+i;const a=river.xs[k+1]-river.xs[k],b=river.zs[k+1]-river.zs[k],d=-(river.w[k]+1.7),x=river.xs[k]+b*d,z=river.zs[k]-a*d;stand(x,z,atan2(b,-a));for(const u of [-1,1])for(const v of [-1,1])bar(u*.9,0,v*.6,u*.7,3.6,v*.5,.22,0x2f7a74);block(0,3.6,-.2,2,1.5,2,0xe8a13a,P.side,1);bar(0,4.4,.6,0,9,5.6,.3,0x2f7a74);bar(0,5.1,-.6,0,9,5.6,.12,iron);bar(0,9,5.6,0,3,5.6,.06,iron);block(0,2.3,5.6,.9,.7,.9,red)}
 for(let i=0;i<40;i++){const x=-146+rnd()*20,z=-26+rnd()*58;if(wet(x,z)<3||!fits(x,z,0,1.8,1.4,1.4))continue;stand(x,z,floor(rnd()*2)*PI/2);for(let j=0;j<1+rnd()*3;j++)block(0,j*.7,0,1.6,.68,1,pick([red,0x3f8f86,0xe8a13a,0x4f6b98,cream]),P.seam);claim(x,z,0,1.6,1.6,1.5)}
 // Farms and woods on the hills, and a far edge of plain blocks with lit windows
 for(let i=0;i<900;i++){const a=rnd()*TAU,r=236+rnd()*60,x=cos(a)*r,z=sin(a)*r,h=hill(x,z);if(wet(x,z)<8||r>297)continue;const k=kind[(half(z)*M+half(x))*2];if(k===KIND.wood)for(let j=0;j<3;j++)tree(x+(rnd()-.5)*6,z+(rnd()-.5)*6,4+rnd()*3.4,h-.5,rnd()<.5?3:floor(rnd()*3));else if(k===KIND.meadow&&rnd()<.4){stand(x,z,floor(rnd()*4)*PI/2,G+h-.3);make.villa(3.6,3.4,2);claim(x,z,0,3.6,3.4,4)}}
 for(let i=0;i<300;i++){const a=mix(-2.5,.5,rnd()),r=212+rnd()*34,x=cos(a)*r,z=sin(a)*r;if(wet(x,z)<10||read(ro,x,z)<1.4||taken(x,z))continue;const w=5+rnd()*5,d=5+rnd()*4,h=5+rnd()*13*ease(1-abs(a+1)/1.4);if(!fits(x,z,0,w,d))continue;stand(x,z,0,G+hill(x,z)-.3);block(0,0,0,w,h,d,pick([0xc9a98a,0xb9a79c,0xd9c3a0,0xa88a82]),P.glass,round(h/1.4),P.roof,0xa79c8e);claim(x,z,0,w,d,h)}

 await breathe()
 // ---- Lamps throw light on the ground, on walls and on the water
 const glow=field(0);for(const [x,z,k] of lampAt){const r=4.4;for(let j=max(0,floor(cellAt(z-r)));j<=min(N-1,ceil(cellAt(z+r)));j++)for(let i=max(0,floor(cellAt(x-r)));i<=min(N-1,ceil(cellAt(x+r)));i++){const d=hypot((i+.5)*CELL-R-x,(j+.5)*CELL-R-z),e=j*N+i;glow[e]=min(1,glow[e]+k*sat(1-d/r)**1.4*.85)}}

 // ---- Shaders
 const dots=new Uint8Array(M*M*2);for(let i=0;i<M*M;i++)dots[i*2]=tall[i];for(const [x,z,k] of lampAt)for(let j=half(z-1.3);j<=half(z+1.3);j++)for(let i=half(x-1.3);i<=half(x+1.3);i++){const e=(j*M+i)*2+1,d=hypot((i+.5)*HALF-R-x,(j+.5)*HALF-R-z);dots[e]=max(dots[e]||0,sat(1.25-d/1.1)*255*min(1,k))}
 const texture=(data,n,format,filter)=>{const t=new T.DataTexture(data,n,n,format);t.magFilter=t.minFilter=filter;t.needsUpdate=true;t.unpackAlignment=1;return t}
 const px=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++){px[i*4]=sat((ro[i]+4)/13)*255;px[i*4+1]=sat((rd[i]+14)/40)*255;px[i*4+2]=glow[i]*255;px[i*4+3]=sat(tr[i]/6)*255}
 const maps={uPlan:{value:texture(px,N,T.RGBAFormat,T.LinearFilter)},uKind:{value:texture(kind,M,T.RGFormat,T.NearestFilter)},uTall:{value:texture(dots,M,T.RGFormat,T.LinearFilter)}}
 const leafs=[ // four kinds of tree, three tones each, by season
  [0xc9d27a,0x9cc25e,0xdfa33e,0x9c8a78],[0xdbe08c,0xb4d26a,0xf0c04e,0xab9a86],[0x9fbf62,0x7fae52,0xc4742e,0x8a7a6c],
  [0x8fbf62,0x6fa84e,0xc85f30,0x8b7a6c],[0xa9d073,0x8cc05c,0xe07f3a,0x9c8a78],[0x79ab54,0x589244,0xa84a2c,0x7a6a60],
  [0xf2b6bf,0x7fb45a,0xd9ac48,0x948474],[0xf8cfd3,0x9ac86c,0xecc862,0xa69682],[0xdf98a8,0x669e4c,0xbf8a38,0x857566],
  [0x7fb060,0x62994c,0xd08a3a,0x8f8070],[0x9ac272,0x7eb25c,0xe6a548,0xa08f7c],[0x6a9e50,0x4f8842,0xaf6a30,0x7d6e62],
  [0x3f7a58,0x35704e,0x3f7050,0x4a7462],[0x518c64,0x458058,0x4f7f5a,0x5c8470],[0x639c70,0x559264,0x608d64,0x6d937c],[0x3f7a58,0x35704e,0x3f7050,0x4a7462]]
 const earth=[ // in the order of KIND
  [0xbea27a,0xbfa277,0xbb9a72,0xb0a28e],[0x9dbb5e,0x8bb052,0xb09a50,0xa3a588],[0xcfb992,0xd0b98f,0xcab088,0xc2b6a0],[0x93bf5c,0x7fb050,0xb8a04e,0x9ca687],[0x9a8a78,0x9c8c79,0x948172,0x958c82],[0xa5c266,0x99b85a,0xbba654,0xa9aa8c],
  [0x6f9a54,0x62904c,0x94813f,0x7f8a70],[0xb6c868,0xe0c468,0xc79d58,0xb6ac92],[0xa5bf62,0xc2c662,0xb08c50,0xa0987e],[0xb0a591,0xb2a792,0xab9d88,0xa8a194],[0xa88a5e,0x93a556,0xb5894a,0x9f9078],[0xd3bb85,0xd6be87,0xcfb27c,0xc6b694]]
 const uLeaf={value:leafs.map(()=>new T.Color)},uEarth={value:earth.map(()=>new T.Color)}
 const uniforms={...air,...maps,uLeaf,uEarth}
 const COMMON=`
const float K=.72;vec3 real(vec3 p){return vec3(p.x*K,-44.+(p.y+44.)*K,p.z*K);}
uniform vec3 uSunDir,uSunCol,uSkyCol,uGndCol,uHaze,uMistCol,uShip,uFlare;uniform vec4 uShipAt,uFlareAt;uniform vec2 uFog,uDrift;uniform float uT,uDay,uDusk,uLamp,uSleep,uThick,uShade,uMist,uWet,uFlash,uGloom,uPort;uniform sampler2D uPlan,uTall;
float h1(vec2 p){p=mod(p,vec2(511.,521.));return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1)),f.x),f.y);}
vec4 plan(vec2 p){return texture2D(uPlan,(p+300.)/600.);}
float tall(vec2 p){return texture2D(uTall,(p+300.)/600.).r*42.5;}
// The port, the ship at its mast and the clouds stand between the sun and the roofs
float sunlight(vec3 w){
 w=real(w);vec2 slope=uSunDir.xz/max(.12,uSunDir.y);float k=1.;
 vec2 a=w.xz+slope*(-3.-w.y);vec2 q=max(abs(a)-vec2(15.6,10.),0.);if(length(q)<2.3)k=mix(1.,.45,uPort);
 if(uShipAt.w>.5){vec2 b=w.xz+slope*(uShipAt.y-w.y)-uShipAt.xz;vec2 e=vec2(dot(b,uShip.xy),dot(b,vec2(-uShip.y,uShip.x)));e=(e-vec2(10.2*uShip.z,0.))/vec2(10.6,3.5)/uShip.z;if(dot(e,e)<1.)k=min(k,mix(1.,.45,uPort));}
 if(uShade>.02){float n=ns(w.xz*.021+uDrift)*.62+ns(w.xz*.06+uDrift*2.3)*.38;if(n>.56)k*=1.-.45*uShade;}
 return k;}
vec3 lit(vec3 c,vec3 n,float s){float up=n.y*.5+.5;return c*(mix(uGndCol,uSkyCol,up)+uSunCol*max(dot(n,uSunDir),0.)*s)+c*uFlash*1.6;}
vec3 away(vec3 c,float d,float keep){float f=clamp((d-uFog.x)/(uFog.y-uFog.x),0.,1.);f*=.7+.3*f;return mix(sqrt(max(c,0.)),uHaze,min(f*keep,uThick));}
vec3 blaze(vec3 c,vec3 w,vec3 n){if(uFlareAt.w<.01)return vec3(0.);vec3 to=uFlareAt.xyz-w;float r=length(to);return c*uFlare*uFlareAt.w*(.35+max(dot(n,to/r),0.))/(1.+pow(r/30.,2.));}
`
 const REAL=`const float K=.72;vec3 real(vec3 p){return vec3(p.x*K,-44.+(p.y+44.)*K,p.z*K);}
`
 const wall=new T.ShaderMaterial({uniforms:{...uniforms},vertexShader:REAL+`
attribute vec4 tone,kin;attribute vec2 fuv,mid;
varying vec2 vF;varying vec3 vW,vN,vC;flat varying vec4 vK;flat varying float vD;
void main(){
 #include <begin_vertex>
 vF=fuv/256.;vW=position;vN=normal;vC=tone.rgb;vK=kin;vec4 v=viewMatrix*vec4(real(position),1.);vD=-(viewMatrix*vec4(real(vec3(mid.x/64.,-41.,mid.y/64.)),1.)).z;gl_Position=projectionMatrix*v;}`,
 fragmentShader:`precision highp float;precision highp int;
varying vec2 vF;varying vec3 vW,vN,vC;flat varying vec4 vK;flat varying float vD;uniform vec3 uLeaf[16];uniform float uHour;`+COMMON+`
vec3 pane(vec2 q,float r){return mix(vec3(.030,.075,.105),vec3(.12,.24,.30),step(.55,q.x*.5+q.y*.6+r*.3));}
vec3 bulb(float r){return r<.62?vec3(1.,.66,.26):r<.86?vec3(1.,.48,.16):vec3(.78,.86,.80);}
void main(){
 int k=int(vK.x+.5);float sd=vK.y,nb=vK.z,nf=vK.w,far=max(fwidth(vF.x),fwidth(vF.y)),step2=far>.36?exp2(ceil(log2(far/.36))):1.;vec2 vF=vF/((k>0&&k<7||k==19)?step2:1.);nf/=((k>0&&k<7||k==19)?step2:1.);vec2 cell=floor(vF),q=vF-cell;vec3 c=vC*vC,g=vec3(0.),n=normalize(vN);float grain=max(fwidth(vF.x),fwidth(vF.y));bool fine=grain<.2;
 float face=floor(n.x*1.9)*3.+floor(n.z*1.9)*5.,r=h1(cell+vec2(sd*1.7,face)),r2=h1(cell*1.3+vec2(sd*3.1+9.,face+4.));bool on=r<uLamp*.8&&r2>uSleep;
 if(k==1||k==19){ // a house, and its side walls with fewer windows
  bool first=cell.y<.5;vec2 e=abs(q-vec2(.5,.54));
  if(k==1&&first&&mod(cell.x+floor(sd*.37),3.)<.5){if(e.x<.24&&q.y<.8){c=h1(vec2(sd,3.))<.33?vec3(.06,.20,.22):h1(vec2(sd,3.))<.66?vec3(.30,.06,.05):vec3(.10,.07,.05);if(q.y>.6&&e.x<.14){c=pane(q,r);if(uLamp>.4)g=bulb(.1)*.7;}}else if(e.x<.34&&q.y<.9&&fine)c=mix(c,vec3(.86,.80,.66),.7);}
  else if(k==1||h1(cell+vec2(sd,face+7.))>.52){if(e.x<.23&&e.y<.29){c=pane(q,r);if(on)g=bulb(r2);if(fine&&abs(q.y-.56)<.045)c=vec3(.62,.58,.50),g*=.4;}else if(fine&&e.x<.33&&e.y<.38)c=mix(c,vec3(.90,.85,.72),.72);}
  if(vF.y>nf-.12)c*=.78;else if(first&&q.y<.14)c*=.72;
 }else if(k==2){ // a shop below, windows above
  if(cell.y<.5){vec2 e=abs(q-vec2(.5,.40));if(q.y>.76&&q.y<.96){vec3 s=h1(vec2(sd,1.))<.3?vec3(.52,.06,.05):h1(vec2(sd,1.))<.6?vec3(.05,.22,.21):vec3(.50,.25,.04);c=s;if(abs(q.y-.86)<.05&&h1(floor(vF*vec2(5.,1.))+sd)>.35){c=vec3(.86,.78,.6);g=vec3(1.,.72,.36)*uLamp*.8;}}else if(e.x<.41&&e.y<.34){c=pane(q,r);g=vec3(1.,.70,.32)*uLamp*step(uSleep*1.25,r2+.1)*(.75+.25*step(.5,q.x));}else c*=.6;}
  else{vec2 e=abs(q-vec2(.5,.52));if(e.x<.25&&e.y<.31){c=pane(q,r);if(on)g=bulb(r2);}else if(fine&&e.x<.35&&e.y<.40)c=mix(c,vec3(.90,.85,.72),.6);if(q.y<.09)c*=.82;}
 }else if(k==3){ // brick with arched windows
  float b=step(.86,q.x)+step(q.x,.1);if(b>.5)c*=1.16;else if(fract(vF.y*5.)<.22&&fine)c*=.88;vec2 e=vec2(abs(q.x-.48),q.y-.24);if(e.x<.24&&e.y>0.&&e.y<.36+.16*sqrt(max(0.,1.-e.x*e.x*17.))){c=pane(q,r)*.9;if(on&&r2>.3)g=bulb(.3)*.9;}if(q.y<.07)c*=.75;
 }else if(k==4){ // carved stone with tall windows
  if(q.x<.12||q.x>.88)c*=1.10;vec2 e=vec2(abs(q.x-.5),q.y-.16);if(e.x<.2&&e.y>0.&&e.y<.5+.16*sqrt(max(0.,1.-e.x*e.x*25.))){c=pane(q,r);if(uLamp>.25)g=vec3(1.,.70,.34)*step(r,.25+uLamp*.6)*step(uSleep*.7,r2);}else if(e.x<.29&&e.y>-.08&&e.y<.72)c*=1.09;if(vF.y>nf-.1||q.y<.05)c*=.8;
 }else if(k==5){ // offices in glass
  if(q.x<.1||q.y<.2)c*=q.y<.2?1.06:.92;else{c=mix(pane(q,r)*1.5,c*.5,.25)*(.8+.5*r2);if(r<uLamp*.62&&r2>uSleep*.8)g=r2>.72?vec3(.74,.88,.86):vec3(1.,.74,.38);}
 }else if(k==6){ // flats with balconies
  vec2 e=abs(q-vec2(.5,.55));if(q.y<.32&&e.x<.40&&cell.y>.5){c=fine&&fract(vF.x*7.)<.4?c*.62:mix(c,vec3(.10,.28,.28),.65);}else if(e.x<.28&&e.y<.29){c=pane(q,r);if(on)g=bulb(r2);}else if(fine&&e.x<.36&&e.y<.36)c*=1.12;if(cell.y<.5&&mod(cell.x+floor(sd*.3),4.)<.5&&e.x<.3&&q.y<.8){c=vec3(.16,.09,.06);if(uLamp>.4&&q.y>.55)g=bulb(.1);}
 }else if(k==7){ // roof tiles
  c*=.93+.14*h1(vec2(floor(vF.x*2.+mod(cell.y,2.)*.5),cell.y+sd));if(fine&&q.y<.3)c*=.84;if(vF.y>nf-.5)c*=1.18;
 }else if(k==8){if(q.x<.2)c*=.80;else if(q.x<.36)c*=1.12;
 }else if(k==9){ // a flat roof with a low wall round it
  if(vF.x<.24||vF.y<.24||vF.x>nb-.24||vF.y>nf-.24)c*=1.22;else{float m=ns(vF*.9+sd);c*=m>.62?1.05:m<.3?.90:.97;if(vF.x<.5||vF.y>nf-.5)c*=.86;}
 }else if(k==10){vec2 e=min(q,1.-q);if(e.x<.08||e.y<.08)c*=.62;else{c=mix(c*.62,vec3(.42,.66,.70),step(.5,fract((q.x+q.y)*.5+r*.4)));g=vec3(1.,.72,.36)*uLamp*(.42+.22*r)*(1.-.6*uSleep);}
 }else if(k==11){c=uLeaf[int(mod(sd,16.))]*(.92+.16*h1(floor(vW.xz*2.)+floor(vW.y*2.)));
 }else if(k==12){ // the station clock
  vec2 e=(q-.5)*2.;float d=length(e);c*=.96;if(d<.92){c=vec3(.93,.88,.72);g=vec3(1.,.86,.55)*uLamp*.95;if(d>.8)c=vec3(.10,.16,.20),g=vec3(0.);else{float a=uHour/12.*6.2832,b=fract(uHour)*6.2832;vec2 A=vec2(sin(a),cos(a)),B=vec2(sin(b),cos(b));if(dot(e,A)>-.05&&dot(e,A)<.44&&abs(e.x*A.y-e.y*A.x)<.10||dot(e,B)>-.05&&dot(e,B)<.70&&abs(e.x*B.y-e.y*B.x)<.075)c=vec3(.05,.08,.12),g=vec3(0.);}}
 }else if(k==13){g=c*uLamp*1.15;c*=.75;
 }else if(k==14){if(fine&&(fract(vF.y*2.)<.16||fract(vF.x+floor(vF.y*2.)*.5)<.08))c*=.86;c*=.95+.1*h1(floor(vF*2.)+sd);
 }else if(k==15){c=uLeaf[3+int(step(.6,ns(vW.xz*1.3)))]*.95;
 }else if(k==16){float m=step(.3,h1(floor(vF*vec2(9.,1.)+.5)+sd));c=mix(c,vec3(.95,.88,.72),step(.2,q.y)*step(q.y,.8)*m);g=c*uLamp*.9;
 }else if(k==17){if(mod(cell.x,2.)<.5)c=vec3(.93,.88,.76);
 }else if(k==18){float a=fract(vF.x)*2.-1.,h=vF.y;if(h<.70*sqrt(max(0.,1.-a*a/.80)))discard;if(h<.80*sqrt(max(0.,1.-a*a/.96)))c*=1.18;else if(fract(h*6.)<.2&&fine)c*=.88;
 }else if(k==21){float m=ns(vW.xz*.8);c*=m>.6?1.05:m<.35?.93:1.;}
 vec4 diffuseColor=vec4(c,1.);
 #include <color_fragment>
 c=diffuseColor.rgb;c*=1.-.22*uWet*step(.4,n.y);
 // In the rain all roofs turn to one family of wet slate
 if((k==7||k==8||n.y>.4)&&k!=11&&k!=13)c=mix(c,vec3(.105,.135,.18)*(.55+dot(c,vec3(.3,.5,.2))*2.2),.85*clamp(uGloom*1.6,0.,1.)*(1.-uSnow));
 float foot=clamp((vW.y+44.)/3.2,0.,1.);if(n.y<.4)c*=.80+.20*foot;
 vec3 o=lit(c,n,sunlight(vW))+blaze(c,vW,n);
 if(uLamp>.02&&vW.y<-38.)o+=c*vec3(1.,.56,.22)*plan(vW.xz+n.xz*.8).b*uLamp*(1.-foot*.75)*1.25;
 o=mix(o,vec3(0.),step(.001,dot(g,g))*.6*uLamp)+g;
 if(uMist>.01){float m=clamp((-37.-vW.y)/7.,0.,1.);m=floor(m*4.+.5)/4.*smoothstep(.38,.62,ns(vW.xz*.017+uDrift*.5+4.));o=mix(o,uMistCol,m*uMist*.8);}
 gl_FragColor=vec4(away(o,vD,1.-.55*step(.001,dot(g,g))*uLamp),1.);}`})
 const ground=new T.ShaderMaterial({uniforms:{...uniforms},vertexShader:REAL+`varying vec3 vW,vN;varying float vD;
void main(){
 #include <begin_vertex>
 vW=position;vN=normal;vec4 v=viewMatrix*vec4(real(position),1.);vD=-v.z;gl_Position=projectionMatrix*v;}`,fragmentShader:`precision highp float;precision highp int;
varying vec3 vW,vN;varying float vD;uniform sampler2D uKind;uniform vec3 uEarth[12];`+COMMON+`
void main(){
 vec2 p=floor(vW.xz*4.)/4.+.125;vec4 pl=plan(p);float road=pl.r*13.-4.,river=pl.g*40.-14.,tram=pl.a*6.;if(plan(vW.xz).g*40.-14.<0.)discard;
 vec2 kt=texture2D(uKind,(p+300.)/600.).rg;int k=int(kt.r*255.+.5);float n=ns(p*.13),m=ns(p*.6+30.),f=h1(p*4.);vec3 c=uEarth[k]*(.95+.10*kt.g);
 if(k==0){c*=m>.62?1.05:m<.3?.94:1.;if(f>.97)c*=.88;}
 else if(k==1||k==3||k==5){if(n>.6)c*=1.09;else if(n<.36)c*=.91;if(f>.95)c*=.88;if(k==3&&f<.004)c=uEarth[11]*1.1;}
 else if(k==2){c*=n>.58?1.04:n<.34?.955:1.;if(m>.80)c*=.95;}
 else if(k==4||k==9){if(f>.8)c*=.92;if(m>.7)c*=1.06;}
 else if(k==6)c*=m>.5?1.08:.88;
 else if(k==7||k==8)c*=mod(p.y+floor(n*3.)*.5,2.)<.9?.86:1.04;
 else if(k==10)c=mod(p.x,1.)<.5?c*.78:uEarth[1]*.95;
 else if(k==11&&f>.9)c*=.92;
 float bank=river;
 if(bank<3.1&&abs(vW.y+44.)<.3){c=uEarth[2]*(m>.7?1.03:.98);if(bank<.55)c*=1.12;else if(bank<.9)c*=.80;}
 if(road<1.3&&abs(vW.y+44.)<.3&&k!=11){c=uEarth[2]*vec3(.93,.92,.93)*(m>.72?1.04:1.);if(road<.18)c*=1.14;
  if(road<0.){c=vec3(.215,.195,.205)*(n>.62?1.08:n<.3?.92:1.)*(f>.96?.86:1.);if(road>-.22)c*=.72;if(tram<2.05&&abs(tram-1.05)<.62){c=vec3(.33,.29,.27);if(abs(abs(tram-1.05)-.36)<.13)c=vec3(.10,.10,.12);}else if(tram>5.9&&abs(road+1.7)<.13&&fract((p.x+p.y)*.28)<.45)c=vec3(.60,.54,.42);}
 }
 vec4 diffuseColor=vec4(c,1.);
 #include <color_fragment>
 c=diffuseColor.rgb;if(road<0.&&uSnowy>.1)c=mix(vec3(.23,.23,.27),c,step(.62,ns(p*.9)));
 float wetness=uWet*(road<1.3?1.:.6);c*=1.-.38*wetness;
 vec3 nn=normalize(vN);float s=sunlight(vW);
 // Houses throw their shadow across the street
 if(s>.2&&uSunDir.y>.02&&abs(vW.y+44.)<.3){vec2 dir=normalize(uSunDir.xz);float rise=uSunDir.y/length(uSunDir.xz);for(int i=0;i<9;i++){float t=.45+float(i)*float(i)*.13+float(i)*.62;if(tall(p+dir*t)>t*rise+.35){s*=.12;break;}}}
 vec3 o=lit(c,nn,s)+blaze(c,vW,nn);
 if(uLamp>.02){float b=floor(pl.b*5.+.35)/5.;o+=(c*2.2+.02)*vec3(1.,.55,.21)*b*uLamp*(.8+.5*wetness);}
 if(wetness>.3&&road<0.&&m>.62)o=mix(o,uSkyCol*.32,.35*wetness);
 if(uMist>.01)o=mix(o,uMistCol,uMist*(river<34.?1.-river/34.:0.)*.8*floor(smoothstep(.44,.80,ns(p*vec2(.035,.05)+uDrift*.6)+.14*m)*3.+.5)/3.);
 gl_FragColor=vec4(away(o,vD+(ns(p*.03+9.)-.5)*34.,1.),1.);}`})
 ground.fragmentShader=ground.fragmentShader.replaceAll('uSnowy','uSnow')
 await breathe()
 // ---- The river: one ribbon that knows how far along and how far across it is
 const wave=new T.ShaderMaterial({uniforms:{...uniforms},vertexShader:REAL+`attribute vec3 flow;varying vec3 vW,vS;varying float vD;void main(){vW=position;vS=flow;vec4 v=viewMatrix*vec4(real(position),1.);vD=-v.z;gl_Position=projectionMatrix*v;}`,fragmentShader:`precision highp float;precision highp int;
varying vec3 vW,vS;varying float vD;uniform vec2 uWay;uniform float uSlope,uRain,uIce,uWind;uniform vec3 uMoonDir;`+COMMON+`
vec3 band(float d){return d<.22?vec3(.36,.60,.52):d<.42?vec3(.19,.45,.43):d<.66?vec3(.105,.335,.355):d<.86?vec3(.066,.25,.30):vec3(.046,.19,.25);}
void main(){
 vec2 p=floor(vW.xz*4.)/4.+.125;float s=vS.x,t=vS.y,w=vS.z,edge=w-abs(t),T=uT;
 float a=ns(vec2(s*.055-T*.05,t*.17)),b=ns(vec2(s*.20-T*.24,t*.72+a*2.)),q=ns(vec2(s*.5-T*.5,t*1.7+a*3.));
 float d=clamp(edge/7.5,0.,1.)+(a-.5)*.42+(b-.5)*.20;vec3 c=band(d);
 float ripple=ns(vec2(s*.30-T*.38,t*1.55+b*1.5));
 if(ripple>.80-.12*uWind)c=mix(c,band(d-.36),.8);else if(ripple<.17)c=mix(c,band(d+.3),.7);
 if(uGloom>.55){float r=ns(vec2(s*.42-T*.9,t*1.1+a*4.)),k=(uGloom-.55)*2.2;c=mix(c,r>.62?band(d-.3)*1.25:r<.34?band(d+.4)*.7:c,k);if(r>.74&&q>.5)c=mix(c,vec3(.66,.78,.82),k);}
 if(edge<.34+.14*sin(s*.8+T*1.1))c=mix(c,vec3(.72,.84,.76),.55);
 float s1=sunlight(vW);
 // The far bank stands on its head in the water, and every lamp draws a long path towards you
 float wob=(b-.5)*1.5+.5*sin(p.y*1.7+p.x*1.1+T*1.6)*(.5+uWind);vec2 side=vec2(-uWay.y,uWay.x);float dark=0.,warm=0.;
 for(int i=1;i<11;i++){float k=float(i)*1.15;vec2 e=p+uWay*k+side*wob*(.12+k*.07),g=texture2D(uTall,(e+300.)/600.).rg;float h=g.r*42.5;if(h>.8&&h*uSlope>k-.8)dark=max(dark,1.-k/14.);warm=max(warm,g.g*(1.-k/14.));}
 c=mix(c,vec3(.055,.10,.125)+c*.25,dark*.62*step(.22,ripple));
 vec3 n=vec3(0.,1.,0.);vec3 o=c*(uSkyCol*.95+uSunCol*uSunDir.y*mix(.35,1.,s1))+blaze(c*1.4,vW,n);
 // Sun and moon: one lane, straight towards the eye
 vec3 look=vec3(-uWay.x,0.,-uWay.y);float lane=dot(normalize(uSunDir.xz),uWay),spark=step(.86-.10*uDusk,q+.10*a);
 if(uDay>.25&&s1>.8&&lane>-.2)o+=uSunCol*spark*(.10+.5*uDusk)*smoothstep(-.2,.8,lane)*(1.-uGloom);
 if(uDay<.4)o+=vec3(.42,.56,.80)*step(.90,q)*.30*(1.-uGloom)*(1.-uDay);
 if(uLamp>.02){float k=step(.16,warm)*step(.40,q*.8+warm*.40);o=mix(o,warm>.50?vec3(1.15,.74,.27):vec3(.92,.40,.10),k*uLamp*(.62+.35*warm));}
 if(uIce>.02&&edge<uIce*3.4+(a-.5)*2.6&&ns(p*.5+4.)>.24)o=lit(ns(p*1.1)>.55?vec3(.74,.84,.90):vec3(.60,.74,.84),n,s1);
 if(uRain>.03&&h1(floor(p*2.)+floor(T*7.))>1.-.05*uRain)o+=vec3(.20,.24,.26)*(.25+.75*uDay);
 o+=uFlash*.12;
 if(uMist>.01)o=mix(o,uMistCol,uMist*.8*floor(smoothstep(.42,.78,ns(p*vec2(.035,.05)+uDrift*.6)+.16*b)*3.+.5)/3.);
 gl_FragColor=vec4(away(o,vD+(ns(p*.03+9.)-.5)*34.,1.),.9);}`})
 {const n=river.n,st=3,pos=[],flow=[],idx=[];let k=0;for(let i=0;i<n-1;i+=st){const j=min(i,n-2),a=river.xs[j+1]-river.xs[j],b=river.zs[j+1]-river.zs[j],l=hypot(a,b),w=river.w[i];for(const s of [-1,0,1]){const t=s*(w+.5);pos.push(river.xs[i]+b/l*t,G-1.8,river.zs[i]-a/l*t);flow.push(i,t,w)}if(k){const e=k*3;for(const o of [0,1])idx.push(e-3+o,e-2+o,e+o,e+o,e-2+o,e+1+o)}k++}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('flow',new T.Float32BufferAttribute(flow,3));g.setIndex(idx);wave.side=T.DoubleSide;var stream=new T.Mesh(g,wave);stream.frustumCulled=false}
 // The quay walls
 for(let i=0;i<river.n-3;i+=2)for(const s of [-1,1]){const at=i=>{const n=min(i,river.n-2),a=river.xs[n+1]-river.xs[n],b=river.zs[n+1]-river.zs[n],l=hypot(a,b),d=s*(river.w[i]+.06);return [river.xs[i]+b/l*d,river.zs[i]-a/l*d,b/l,-a/l]},[x,z,nx,nz]=at(i),[X,Z]=at(i+2);if(hypot(x,z)>298)continue;stand(x,z);face(0,-2.1,0,X-x,-2.1,Z-z,X-x,0,Z-z,0,0,0,-s*nx,0,-s*nz,hypot(x,z)>236?0x8f9a72:0xc2ac88,P.rough,2,2)}

 // ---- Into the scene
 const land=new T.Group;scene.add(land)
 const sheet=(()=>{const st=6,n=R*2/st+1,pos=new Float32Array(n*n*3),idx=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=i*st-R,z=j*st-R,e=(j*n+i)*3;pos[e]=x;pos[e+1]=G+hill(x,z);pos[e+2]=z}
  for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const x=(i+.5)*st-R,z=(j+.5)*st-R;if(hypot(x,z)>R-4)continue;const a=j*n+i;idx.push(a,a+n,a+1,a+1,a+n,a+n+1)}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const m=new T.Mesh(g,ground);m.frustumCulled=false;return m})()
 // Snow is the shared one. Nothing here is water, so its test for water is switched off.
 const stood=m=>({isInstancedMesh:true,count:999,material:m}),coats=[]
 for(const m of [wall,ground]){const f=stood(m);coats.push([settle(T,{children:[f]},m,{bare:m===ground?'.06':'0.'}),f])}
 // A roof is white as a whole or not at all. Each house keeps its snow for its own time, and loses it from the eaves up.
 const whole=(f,i)=>f.replace('bool water=c.b>c.r*1.7&&c.b>.045;','bool water=false;').replace(/float n=\.5\+\.25\*sin[^;]*;n\+=[^;]*;/,i?'vec2 at=floor(vAt.xz*2.)/2.+.25;float n=.12+.5*ns(at*.045+7.)+.10*ns(at*.5);':'float e=k==11?.5:min(min(vF.x,nb-vF.x)*.8,min(vF.y,nf-vF.y)*(k==7?.5:.8)),n=(k==10?.55:.06+.34*h1(vec2(sd,5.)))+.20*(1.-smoothstep(0.,1.1,e));')
  .replace(/diffuseColor\.rgb=mix\(c,vec3\(\.8,\.87,\.95\)[^;]*;/,'float deep=uSnow*1.24-n;if(deep>0.)diffuseColor.rgb=deep<.05?vec3(.60,.71,.86):'+(i?'ns(at*.09+3.)>.6?vec3(.74,.83,.93):vec3(.84,.90,.95);':'vec3(.86,.92,.97);'))
 const dressed=coats.map(([lay,f],i)=>{const m=f.material,first=m.onBeforeCompile;m.uniforms=[wall,ground][i].uniforms;m.onBeforeCompile=s=>{first(s);s.fragmentShader=whole(s.fragmentShader,i)};m.customProgramCacheKey=()=>'us-city-'+i;return m})
 sheet.material=dressed[1];land.add(sheet,stream)

 await breathe()
 // ---- Everything that moves. Drawn again each frame from a few hundred boxes.
 const cube=new T.BoxGeometry
 const skin=lampy=>new T.ShaderMaterial({uniforms:{...uniforms},vertexShader:REAL+`attribute vec4 tone;varying vec3 vW,vN,vC;flat varying float vD;
void main(){vec4 w=instanceMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(instanceMatrix)*normal);vC=tone.rgb;vD=-(viewMatrix*vec4(real(instanceMatrix[3].xyz),1.)).z;gl_Position=projectionMatrix*viewMatrix*vec4(real(w.xyz),1.);}`,fragmentShader:`precision highp float;
varying vec3 vW,vN,vC;flat varying float vD;`+COMMON+(lampy?`
void main(){gl_FragColor=vec4(away(vC*vC*1.25,vD,.45),1.);}`:`
void main(){vec3 c=vC*vC,n=normalize(vN);vec3 o=lit(c,n,sunlight(vW))+blaze(c,vW,n);if(uLamp>.02&&vW.y<-39.)o+=c*vec3(1.,.56,.22)*plan(vW.xz).b*uLamp*1.1;gl_FragColor=vec4(away(o,vD,1.),1.);}`)})
 function batch(n,m){const g=cube.clone(),b=new T.InstancedMesh(g,m,n);b.tone=new T.InstancedBufferAttribute(new Uint8Array(n*4),4,true);b.tone.setUsage(T.DynamicDrawUsage);g.setAttribute('tone',b.tone);b.instanceMatrix.setUsage(T.DynamicDrawUsage);b.frustumCulled=false;b.count=0;land.add(b);return b}
 const moving=batch(2100,skin(false)),bright=batch(560,skin(true)),body=new Float32Array(12)
 let b=moving,held=false
 // The frame of whoever is being drawn: place, heading, pitch and size
 function pose(x,y,z,yaw=0,pitch=0,size=1){const c=cos(yaw)*size,s=sin(yaw)*size,p=cos(pitch),q=sin(pitch);body[0]=c;body[1]=0;body[2]=-s;body[3]=-s*q;body[4]=p*size;body[5]=-c*q;body[6]=s*p;body[7]=q*size;body[8]=c*p;body[9]=x;body[10]=y;body[11]=z;held=true}
 function box(x,y,z,w,h,d,c,ry=0,rz=0){
  if(b.count>=b.instanceMatrix.count)return
  const a=b.instanceMatrix.array,j=b.count*16,cy=cos(ry),sy=sin(ry),cz=cos(rz),sz=sin(rz),A=cy*cz*w,B=sz*w,C=-sy*cz*w,D=-cy*sz*h,E=cz*h,F=sy*sz*h,H=sy*d,I=cy*d
  if(held){const q=body;for(let i=0;i<3;i++){const u=q[i],v=q[i+3],l=q[i+6];a[j+i]=u*A+v*B+l*C;a[j+4+i]=u*D+v*E+l*F;a[j+8+i]=u*H+l*I;a[j+12+i]=u*x+v*y+l*z+q[9+i]}}
  else{a[j]=A;a[j+1]=B;a[j+2]=C;a[j+4]=D;a[j+5]=E;a[j+6]=F;a[j+8]=H;a[j+9]=0;a[j+10]=I;a[j+12]=x;a[j+13]=y;a[j+14]=z}
  a[j+3]=a[j+7]=a[j+11]=0;a[j+15]=1;const q=hue(c),t=b.tone.array,i=b.count++*4;t[i]=q[0];t[i+1]=q[1];t[i+2]=q[2]
 }
 const shine=(...a)=>{const was=b;b=bright;box(...a);b=was}

 // Everyone drives on the right. Each loop goes over one bridge, along the far quay, back over the next and along the near one.
 // All its turns are right turns, so no two loops ever cross.
 const order=bridges.map(q=>({...q,i:near[cellOf(q.x,q.z)]})).sort((a,c)=>a.i-c.i),lanes=[]
 const spot=(i,t)=>{const n=min(i,river.n-2),a=river.xs[n+1]-river.xs[n],c=river.zs[n+1]-river.zs[n],l=hypot(a,c),d=Math.sign(t)*river.w[i]+t;return [river.xs[i]+c/l*d,river.zs[i]-a/l*d]}
 const soft=(p,loop)=>{const q=even(p,.5),out=[],k=3;for(let i=0;i<q.n;i++){let x=0,z=0;for(let j=-k;j<=k;j++){const e=loop?mod(i+j,q.n):min(q.n-1,max(0,i+j));x+=q.xs[e];z+=q.zs[e]}out.push([x/(2*k+1),z/(2*k+1)])}if(loop)out.push(out[0]);return Object.assign(even(out,.5),{loop})}
 for(let k=0;k<order.length-1;k++){
  const A=order[k],B=order[k+1],p=[],off=.85,T0=BANK-.8,over=(q,u,s)=>{const L=q.w+T0;for(let t=-L;t<=L;t+=1){const e=t*s;p.push([q.x+q.nx*e-q.nz*u,q.z+q.nz*e+q.nx*u])}}
  for(let i=A.i+2;i<=B.i-2;i+=2)p.push(spot(i,T0));over(B,-off,-1);for(let i=B.i-2;i>=A.i+2;i-=2)p.push(spot(i,-T0));over(A,off,1);p.push(p[0]);lanes.push(soft(p,true))}
 const far=[];for(const s of [1,-1]){const p=[];for(let i=60;i<river.n-60;i+=2)p.push(spot(s>0?river.n-1-i:i,s*(BANK+.8)));far.push(soft(p,false))}
 // Inside the ring every loop goes round one block and only turns right, so neighbours never meet
 const driven=new Set,xs=[-30,-5,18,40,62,84,140,162,184],zs=[-164,-142,-120,-98,-75,-31,-10,13,38,84,106,128,150],blocks=[]
 for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++){const [x0,x1,z0,z1]=[xs[i],xs[i+1],zs[j],zs[j+1]];if(x1-x0>30||z1-z0>30)continue;let ok=hypot((x0+x1)/2,(z0+z1)/2)<175;for(let u=0;u<=1&&ok;u+=.05)for(const [x,z] of [[mix(x0,x1,u),z0],[mix(x0,x1,u),z1],[x0,mix(z0,z1,u)],[x1,mix(z0,z1,u)]])if(read(ro,x,z)>-1.1||!inner(x,z))ok=false;if(!ok)continue
  const o=.85;blocks.push(soft([[x0+o,z0+o],[x1-o,z0+o],[x1-o,z1-o],[x0+o,z1-o],[x0+o,z0+o]],true));for(const r of roads)if(r.kind==='street')for(const u of [.5]){r.at(r.len*u);if((abs(r.x-x0)<1||abs(r.x-x1)<1)&&abs(r.tx)<.1||(abs(r.z-z0)<1||abs(r.z-z1)<1)&&abs(r.tz)<.1)driven.add(r)}}
 for(const r of roads)if(r.kind==='street'&&!driven.has(r)&&r.len>14)parked(r,3.4)
 const beside=(r,off,back)=>{const p=[];for(let i=0;i<r.n-1;i++){r.at(i*r.step);p.push([r.x+r.tz*off,r.z-r.tx*off])}p.push(p[0]);if(back)p.reverse();return soft(p,true)}
 // The ring is laid clockwise as seen from above, so its right hand side is the inside
 const tramOut=beside(ringRoad,1.05,true),tramIn=beside(ringRoad,-1.05,false),carOut=beside(ringRoad,2.5,true),carIn=beside(ringRoad,-2.5,false)
 const paints=[0xc8553a,0xf5c04a,0x3f8f92,0xfbf5e6,0x4f6fa8,0x8fae5a,0xb23a78,0x37495c]
 const vehicles=[]
 const fleet=(path,n,kind,v)=>{for(let i=0;i<n;i++)vehicles.push({path,s:(i+.2+rnd()*.5)*path.len/n,v,now:v,kind,c:paints[(vehicles.length*3+i)%8],rest:0,next:path.len*(i/n),l:kind==='tram'?10.4:kind==='bus'?3.6:2})}
 fleet(tramOut,3,'tram',4.2);fleet(tramIn,3,'tram',4.2);fleet(carOut,8,'car',4.6);fleet(carIn,8,'car',4.6);lanes.forEach((p,i)=>{fleet(p,p.len>150?5:4,'car',3.8);const v=vehicles.at(-1);if(i%2){v.kind='bus';v.l=3.6;v.c=0xc8553a}});far.forEach(p=>fleet(p,9,'car',4.4));blocks.forEach((p,i)=>fleet(p,1+i%2,'car',3.2))
 const ways=[...new Set(vehicles.map(v=>v.path))].map(p=>vehicles.filter(v=>v.path===p).sort((a,c)=>a.s-c.s))
 let nearby=null;const seen=(x,z,r)=>nearby(x*K,z*K,r*K)
 function traffic(dt){
  for(const list of ways)for(let i=0;i<list.length;i++){
   const v=list[i],p=v.path,q=list[(i+1)%list.length];let gap=q===v?99:mod(q.s-v.s,p.len)-q.l-1
   let want=v.rest>0?0:v.v*sat((gap-.4)/2.4);if(v.rest>0)v.rest-=dt
   // Trams stop four times on each lap
   if(v.kind==='tram'){const to=mod(v.next-v.s,p.len);if(to<3.2)want=min(want,max(.35,to*1.3));if(to<.12&&v.rest<=0){v.rest=6;v.next=mod(v.next+p.len/4,p.len)}}
   v.now+=max(-dt*7,min(dt*3,want-v.now));v.s+=v.now*dt;if(v.s>=p.len)v.s-=p.len}
 }
 let count=0
 await breathe()
 for(const b of bags.values()){const g=new T.BufferGeometry,n=b.n;g.setAttribute('position',new T.BufferAttribute(b.pos.slice(0,n*3),3));g.setAttribute('normal',new T.BufferAttribute(b.nor.slice(0,n*4),4,true));g.setAttribute('tone',new T.BufferAttribute(b.col.slice(0,n*4),4,true));g.setAttribute('fuv',new T.BufferAttribute(b.uv.slice(0,n*2),2));g.setAttribute('mid',new T.BufferAttribute(b.mid.slice(0,n*2),2));g.setAttribute('kin',new T.BufferAttribute(b.kin.slice(0,n*4),4));g.setIndex(new T.BufferAttribute(b.idx.slice(0,b.m),1));g.computeBoundingSphere();const o=g.boundingSphere;real(o.center.x,o.center.y,o.center.z,o.center);o.radius*=K;land.add(new T.Mesh(g,dressed[0]));count+=b.m/3}
 bags.clear()
 await breathe()
 const spotOn=(p,s)=>p.at(p.loop?mod(s,p.len):s)
 function drawTraffic(w){
  for(const v of vehicles){
   const p=v.path;spotOn(p,v.s);const x=p.x,z=p.z;if(hypot(x,z)>220||!seen(x,z,14))continue
   if(v.kind==='tram'){for(let j=0;j<3;j++){spotOn(p,v.s-1.6-j*3.5);pose(p.x,G,p.z,atan2(p.tx,p.tz),0,.86);box(0,1.05,0,1.5,1.5,3.7,j===1?0x2f7f7a:0xf3e4c4);box(0,.5,0,1.54,.5,3.74,0x2f7f7a);box(0,1.9,0,1.3,.24,3.4,0xcfc4aa);box(0,.2,0,1.2,.3,2.6,0x26323e);
     if(w.dark>.2)shine(0,1.3,0,1.56,.55,3.2,0xffd58a);else box(0,1.3,0,1.56,.55,3.2,0x33505e);if(!j){box(0,1.25,1.8,1.2,.6,.16,0x26323e);if(w.dark>.2)shine(0,.6,1.9,.7,.22,.1,0xfff0c0)}if(j===1){box(0,2.3,0,.9,.1,.1,0x26323e);box(0,2.1,-.3,.1,.5,.1,0x26323e)}}held=false;continue}
   const y=rise(x,z),yaw=atan2(p.tx,p.tz);let tilt=0;if(y>.02){spotOn(p,v.s+.8);tilt=-atan2(rise(p.x,p.z)-y,.8)}
   if(v.kind==='bus'){pose(x,G+y,z,yaw,tilt,.86);box(0,1.1,-1.2,1.35,1.7,3.6,v.c);box(0,2,-1.2,1.2,.16,3.4,0xf3e4c4);w.dark>.2?shine(0,1.4,-1.2,1.4,.5,3.2,0xffd58a):box(0,1.4,-1.2,1.4,.5,3.2,0x33505e);box(0,.25,-1.2,1.2,.4,2.8,0x26323e)}
   else{pose(x,G+y,z,yaw,tilt,.86);box(0,.46,0,1,.44,2.1,v.c);box(0,.84,-.12,.88,.4,1.1,0x33505e);box(0,1.06,-.12,.92,.1,1.1,v.c);box(0,.2,0,.94,.3,1.6,0x26323e)}
   if(w.dark>.25){const e=v.kind==='bus'?.62:1.06;for(const s of [-1,1]){shine(s*.32,.48,e,.24,.2,.08,0xfff0c0);shine(s*.32,.48,v.kind==='bus'?-3.04:-1.06,.22,.16,.08,0xff4a32)}}
   held=false}
 }
 // The railway: two trains, each on its own track. They stop under the lift, then go on.
 const LAP=88,trains=[{dir:1},{dir:-1}].map((o,i)=>({...o,i,x:0,y:RAIL,z:0,yaw:0,on:false,stopped:false,head:0}))
 function railway(w){
  for(const r of trains){
   const u=mod(w.t+20+r.i*44,LAP),L=rail.len,to=r.dir>0?stop+10.6:L-stop+10.6;r.stopped=u>=27&&u<38;r.wait=r.stopped?38-u:0;r.due=u<27?27-u:u<38?0:LAP-u+27
   const head=u<27?to*(1-(1-u/27)**1.7):u<38?to:u<68?to+(L+24-to)*((u-38)/30)**1.7:-99;r.head=head;r.on=head>-1&&u<68;if(!r.on)continue
   for(let j=0;j<4;j++){
    const s=head-2.6-j*5.2;if(s<0||s>L)continue;const at=r.dir>0?s:L-s;rail.at(at);const o=.95*r.dir,tx=rail.tx*r.dir,tz=rail.tz*r.dir,x=rail.x-rail.tz*o,z=rail.z+rail.tx*o,yaw=atan2(tx,tz);if(j===1){r.x=x;r.z=z;r.yaw=yaw}
    if(hypot(x,z)>286||!seen(x,z,16))continue
    pose(x,RAIL+.12,z,yaw);box(0,1.15,0,1.5,1.5,4.9,0xb23a78);box(0,1.98,0,1.36,.2,4.8,0xf3e4c4);box(0,.62,0,1.54,.3,4.94,0xf3e4c4);box(0,.25,0,1.2,.4,3.8,0x26323e)
    if(w.dark>.2)shine(0,1.42,0,1.56,.55,4.3,0xffd98e);else box(0,1.42,0,1.56,.55,4.3,0x2f4a58);for(const q of [-1.1,1.1])box(0,1.2,q,1.58,1.4,.5,r.stopped&&u>28.5&&u<36.5?0x26323e:0x9a3068)
    if(!j){box(0,1.35,2.42,1.3,.7,.14,0x26323e);shine(0,.75,2.5,.9,.24,.1,0xfff2c8)}if(j===3&&w.dark>.2)shine(0,.8,-2.5,.9,.2,.1,0xff4a32);held=false}
  }
 }
 // Boats keep to their own side of the river
 const hulls=[{k:'barge',c:0x3f5f6a,s:120,v:2.1,t:-2.9},{k:'tour',c:0xfbf5e6,s:300,v:2.9,t:-2.7},{k:'barge',c:0xa84c3a,s:470,v:2,t:-3},{k:'barge',c:0x4f6b98,s:560,v:-2,t:2.9},{k:'tour',c:0xe8a13a,s:330,v:-2.7,t:2.8},{k:'row',c:0xb58a5e,s:236,v:.5,t:-5.4},{k:'row',c:0xc8553a,s:285,v:-.45,t:5.6}]
 const wakes={value:Array.from({length:7},()=>new T.Vector4(0,0,0,0))}
 stream.material.uniforms.uWakes=wakes
 stream.material.fragmentShader=stream.material.fragmentShader.replace('uniform vec3 uMoonDir;','uniform vec3 uMoonDir;uniform vec4 uWakes[7];').replace(' // The far bank stands',` for(int i=0;i<7;i++){float z=(uWakes[i].x-s)*uWakes[i].z,e=abs(t-uWakes[i].y);if(z>-1.&&z<16.){float r=uWakes[i].w+max(z,0.)*.26;if(abs(e-r)<.24+.02*z&&q>.24+z*.026)c=mix(c,vec3(.80,.90,.84),.75-z*.03);else if(e<r&&z>uWakes[i].w*2.&&z<9.&&q>.66)c=mix(c,vec3(.56,.74,.70),.6);}}
 // The far bank stands`)
 const boats=hulls.map(o=>({...o,x:0,z:0,yaw:0}))
 function sail(w){
  boats.forEach((o,i)=>{
   const s=mod(o.s+w.t*o.v,river.n-1);river.at(s);const a=river.w[min(river.n-1,round(s))],t=o.t*(a>9.5&&o.k!=='row'?1.15:1),x=river.x+river.tz*t,z=river.z-river.tx*t,d=Math.sign(o.v),yaw=atan2(river.tx*d,river.tz*d);o.x=x;o.z=z;o.yaw=yaw
   wakes.value[i].set(s,t,d,o.k==='row'?.45:1.25);if(!seen(x,z,14))return
   const bob=w.still?0:.05*sin(w.t*1.3+i*2);pose(x,G-1.8+bob,z,yaw)
   if(o.k==='barge'){box(0,.35,0,2.4,.9,8.4,o.c);box(0,.35,4.4,1.7,.9,.8,o.c);box(0,.84,.2,2.5,.14,8.6,0xe2cfa6);box(0,.9,1.2,1.9,.3,5,0x2f3a44);for(let j=0;j<5;j++)box(0,1.15,-.9+j*1,1.6-j%2*.3,.4+j%3*.12,.8,i%2?0x4a4448:0xc99a5a);box(0,1.4,-3.2,1.7,1.1,1.5,0xfbf5e6);w.dark>.2?shine(0,1.5,-3.2,1.76,.42,1.2,0xffd28a):box(0,1.5,-3.2,1.76,.42,1.2,0x33505e);box(0,2,-3.2,1.9,.14,1.7,0xc8553a)}
   else if(o.k==='tour'){box(0,.3,0,1.9,.8,6.2,o.c);box(0,.3,3.4,1.2,.8,.8,o.c);box(0,.72,0,2,.12,6.4,0xb23a78);box(0,1.15,-.3,1.7,.8,4.6,0xfbf5e6);w.dark>.15?shine(0,1.2,-.3,1.76,.46,4.3,0xffd98e):box(0,1.2,-.3,1.76,.46,4.3,0x33505e);box(0,1.62,-.3,1.9,.12,4.8,0x3f8f86);for(let j=0;j<4;j++){box(j%2?.4:-.4,1.86,-1.8+j*.9,.26,.42,.24,paints[j+1]);box(j%2?.4:-.4,2.14,-1.8+j*.9,.2,.2,.2,0xe7aa77)}if(w.dark>.2)for(let j=0;j<6;j++)shine(j%2?.9:-.9,1.75,-2.3+(j>>1)*2,.16,.16,.16,[0xffd27a,0xff7a9a,0x8fe0d6][j%3])}
   else{box(0,.2,0,.9,.4,2.6,o.c);box(0,.62,-.2,.34,.5,.3,0xb23a78);box(0,.98,-.2,.24,.24,.24,0xe7aa77);const q=w.still?0:sin(w.t*2.2);for(const e of [-1,1])box(e*.95,.45,.3*q,1.3,.06,.1,0xf3e4c4,q*.5*e,-.15*e)}
   held=false})
 }
 // People on the pavements, on the squares, in the parks and up on the roofs
 const folk=[],clothes=[0xc8553a,0xf5c04a,0x3f8f92,0xfbf5e6,0x4f6fa8,0x8a4a7f,0xe07f5a,0x5f8f5a],skins=[0xe7aa77,0xb4764c,0x844835,0xf4ca8d]
 {const good=(x,z)=>read(ro,x,z)>.4&&wet(x,z)>.6&&!(occ[half(z)*M+half(x)]>1)&&read(ra,x,z)>1
  const walk=(x,z,X,Z)=>{const l=hypot(X-x,Z-z);if(l<2)return false;for(let u=0;u<=l;u+=.4)if(!good(x+(X-x)*u/l,z+(Z-z)*u/l))return false;folk.push({x,z,X,Z,l,o:rnd()*90,v:.7+rnd()*.5,c:pick(clothes),h:pick(skins),q:rnd()});return true}
  const paved=roads.filter(r=>r.kind!=='bridge'&&r.len>9)
  for(let i=0;i<7000&&folk.length<190;i++){const r=i%3?pick(paved):pick([ringRoad,...quayIn,...quayOut]),u=rnd()*(r.len-9),l=5+rnd()*8,s=rnd()<.5?1:-1,off=(r.hw+.98)*s;r.at(u);if(hypot(r.x,r.z)>168)continue;const x=r.x+r.tz*off,z=r.z-r.tx*off;r.at(u+l);walk(x,z,r.x+r.tz*off,r.z-r.tx*off)}
  for(const [x,z] of [[stalls[2][0],stalls[2][1]],[stalls[4][0],stalls[4][1]],[8,-78],[spots.hall[0]+4,spots.hall[1]+7],[spots.station[0]+4,spots.station[1]+9],[-12,-117],[-18,20],[-15,-3],[-78,20],[-78,2],[89,-28],[-78,-34],[172,2]])for(let i=0,k=0;i<60&&k<7;i++){const a=rnd()*TAU,r=1+rnd()*5,c=rnd()*TAU,l=2+rnd()*4,X=x+cos(a)*r,Z=z+sin(a)*r;if(walk(X,Z,X+cos(c)*l,Z+sin(c)*l))k++}
  for(const q of bridges)for(const s of [-1,1])for(let i=0;i<3;i++){const L=q.w+1,u=(q.hw+.1)*s,a=q.x-q.nz*u,c=q.z+q.nx*u;folk.push({x:a-q.nx*L,z:c-q.nz*L,X:a+q.nx*L,Z:c+q.nz*L,l:2*L,o:rnd()*90,v:.7+rnd()*.5,c:pick(clothes),h:pick(skins),q:rnd(),up:true})}
 }
 function person(x,y,z,yaw,c,h,step,wetHead){pose(x,y,z,yaw,0,.74);box(step*.12,.26,0,.2,.52,.2,0x37414e);box(0,.72,0,.42,.5,.3,c);box(0,1.12,0,.28,.3,.28,h);if(wetHead){box(0,1.62,0,1.05,.14,1.05,c);box(0,1.4,0,.06,.4,.06,0x26323e)}held=false}
 function crowd(w){
  const share=w.hour<6||w.hour>23?.16:w.hour<8||w.hour>21?.55:1
  for(const p of folk){if(p.q>share*(w.storm?.3:1))continue;const lap=p.l/p.v+2,k=mod(w.t+p.o,lap*2),back=k>lap,u=min(1,(back?k-lap:k)/(lap-2)),f=back?1-u:u,x=mix(p.x,p.X,f),z=mix(p.z,p.Z,f);if(!seen(x,z,4))continue
   person(x,G+(p.up?rise(x,z):0),z,atan2(p.X-p.x,p.Z-p.z)+(back?PI:0),p.c,p.h,u<1&&!w.still?sin(w.t*9+p.o):0,w.rain>.25)}
  if(w.rain<.3&&!w.storm&&share>.3)for(let i=0;i<roofFolk.length;i++){const q=roofFolk[i];if(i%4||!seen(q[0],q[2],4))continue;person(q[0],q[1],q[2],q[3],clothes[i%8],skins[i%4],0,false)}
 }
 const puffs=smokes.filter(p=>hypot(p[0],p[2])<190).slice(0,60)
 function haze(w){const t=w.still?3:w.t;for(let i=0;i<puffs.length;i++){const [x,y,z,s]=puffs[i];if(!seen(x,z,10)||w.storm&&i%2)continue;for(let j=0;j<4;j++){const k=(t*.16+j*.25+i*.137)%1,e=s*(.36+k*1.05);box(x+w.wx*k*1.5+.2*sin(i+k*5),y+k*3.4*(1-min(.7,hypot(w.wx,w.wz)*.05)),z+w.wz*k*1.5,e,e*.8,e,w.dark>.6?0x5a6684:k<.4?0xe9e2d4:0xf6f1e6,i)}}}
 // Three small clouds drift between the port and the roofs
 const sky=y=>G+(y-G)/K,heaps=[[-66,-13,-92,1],[30,-16,-133,1.2],[-120,-15,56,1.1],[97,-14,80,1.25],[133,-17,-55,1.1]].map(h=>[h[0],sky(h[1]),h[2],h[3]*1.25])
 function clouds(w){if(w.lowView)return;if(w.storm)return;heaps.forEach(([X,y,Z,s],i)=>{const t=w.still?0:w.t,x=mod(X+t*(.35+i*.03)*(w.wx<0?-1:1)+180,360)-180,z=Z+4*sin(t*.01+i);if(hypot(x,z)<52||!seen(x,z,44))return;const e=sat((abs(x)-164)/-12);if(e<.05)return;pose(x,y,z,0,0,s*e);for(let j=0;j<7;j++)box(-6+j*2,.2*sin(j*2),sin(j*2.3)*1.2,3.4,1.5+1.5*sin(j*PI/6)**2*(1+.4*sin(j*5+i)),3+1.6*sin(j*PI/6),0xffffff);held=false})}
 // Hot air balloons cross the city, fireworks go up from the river
 function balloons(w){if(!(w.balloons>=0))return;const cs=[[0xc23a72,0xfbf5e6],[0xe8a13a,0xc8553a],[0x3f8f86,0xf5c04a],[0x4f6fa8,0xfbf5e6]];for(let i=0;i<5;i++){const k=w.balloons/w.balloonsFor,u=[-30,29,-9,12,46][i]+mix(-15,17,k),d=[-60,-54,-88,-94,-70][i],up=[-21,-26,-22,-19,-24][i],h=mix(-41,up,ease((w.balloons-i*2)/15))-ease((k-.86)/.14)*24+.7*sin(w.t*.4+i*2),x=(.905*u+.426*d)/K,z=(-.426*u+.905*d)/K,y=sky(h),[a,c]=cs[i%4];if(h<-42)continue;pose(x,y,z,i+w.t*.05,0,1.25);const r=[1.3,2.2,2.9,3.1,2.8,1.9];for(let j=0;j<6;j++)for(const q of [0,PI/4])box(0,2.6+j*1.05,0,r[j]*1.7,1.08,r[j]*1.7,(j+(q?1:0))%2?a:c,q);box(0,.5,0,1.1,.9,1.1,0x8a6a4a);for(const s of [-1,1])for(const v of [-1,1])box(s*.5,1.5,v*.5,.06,1.6,.06,0x5a4634);if(mod(w.t*1.3+i*.7,3)<.8)shine(0,1.7,0,.5,.9,.5,0xffa83a);held=false}}
 // Where the rockets go up, and how high they open, in world measure
 const bursts=[[-49,-45,-27],[-1,-66,-28],[-53,-48,-32],[-4,-69,-33],[-60,-66,-37],[-16,-90,-38],[-46,-45,-24],[0,87,-24]].map(p=>[p[0]/K,p[1]/K,sky(p[2])]),flash={at:-9,x:0,y:0,z:0,c:new T.Color}
 const sparks=[[0xff6a8a,0xffc0cf],[0xffc64a,0xfff0c0],[0x6fe0d0,0xd8fff4],[0x9a8aff,0xe4dcff],[0xff8a3a,0xffd9a0]]
 function fireworks(w){
  flash.k=0;if(!(w.fireworks>=0))return
  for(let q=0;q<5;q++){const each=2.7,k=w.fireworks/each+q/5,n=floor(k),u=(k-n)*each,h=hash(n*7+q,q*3),[X,Z,Y]=bursts[(n*3+q*5+floor(h*2))%bursts.length],x=X+(hash(n,q)-.5)*9,z=Z+(hash(q,n)-.5)*7,top=Y+hash(n+3,q+5)*4,[a,c]=sparks[floor(hash(n+9,q)*5)]
   if(u<.8){const y=mix(G-1,top,ease(u/.8));for(let j=0;j<4;j++)shine(x+.15*sin(j*3+w.t*20),y-j*.8,z,.3,.8,.3,j?0xffc98a:0xfff0c0);continue}
   const e=u-.8,r=8.4*(1-Math.exp(-e*2.6)),fall=e*e*1.1,fade=1-e/1.9;if(fade<=0)continue;if(w.still&&e>1)continue
   for(let j=0;j<46;j++){const p=Math.acos(1-2*(j+.5)/46),o=j*2.39996,s=(.95+.45*(j%3===0))*fade**.6;shine(x+r*sin(p)*cos(o),top+r*cos(p)-fall,z+r*sin(p)*sin(o),s,s,s,e<.35?c:a)}
   if(fade>flash.k){flash.k=fade*sat(e*8);flash.x=x;flash.y=top;flash.z=z;flash.c.set(a)}}
 }
 const pennants=(w)=>{for(const [x,y,z,c] of flags){const a=atan2(-w.wz,w.wx||.01);for(let j=0;j<4;j++)box(x+cos(a)*(.3+j*.45),y+(w.still?0:.08*sin(w.t*6-j)),z-sin(a)*(.3+j*.45),.5,.8,.1,j%2?0xfbf5e6:c,a)}}

 let season=-1,last=-1
 function update(w){
  land.visible=w.extended;if(season!==w.season){season=w.season;leafs.forEach((c,i)=>uLeaf.value[i].set(c[season]));earth.forEach((c,i)=>uEarth.value[i].set(c[season]))}
  let dt=w.t-last;last=w.t;if(!(dt>=0&&dt<3))dt=0
  nearby=w.near;if(!w.extended)return
  for(const [lay] of coats)lay(w.snow,w.jump?3:dt)
  while(dt>0){traffic(min(.1,dt));dt-=.1}
  b=moving;moving.count=bright.count=0;held=false
  drawTraffic(w);railway(w);sail(w);crowd(w);haze(w);clouds(w);balloons(w);fireworks(w);pennants(w)
  for(const m of [moving,bright]){for(const [a,n] of [[m.instanceMatrix,16],[m.tone,4]]){a.clearUpdateRanges();a.addUpdateRange(0,m.count*n);a.needsUpdate=true}}
 }
 // What the air map draws: a code for each square of ground
 const look=(X,Z)=>{const x=X/K,z=Z/K,r=wet(x,z);return r<0?'water':hypot(x,z)>234?'hills':read(ro,x,z)<0?'street':read(ra,x,z)<1.6?'rail':occ[half(z)*M+half(x)]>1&&tall[half(z)*M+half(x)]>14?'house':[1,3,5,6].includes(kind[(half(z)*M+half(x))*2])?'green':'yard'}
 return {land,update,places,look,river,rail,RAIL,PLAT,LIFT,trains,boats,vehicles,folk,flash,uniforms,wave:stream.material,count:()=>[built,count,moving.count,bright.count,bags.size,folk.length,smokes.length],read,fields:{rd,ro,ra},occAt:(x,z)=>occ[half(z)*M+half(x)],roads,bridges}
}
