// The steel valley around Hot Metal, everything that moves in it, and its animals.
// y in B() is the bottom of a box. X runs along the valley, Z towards the viewer.
export function createHotMetalValley({T,mat,lit}){
 const {sin,cos,abs,min,max,sqrt,hypot,floor,round,atan2,PI}=Math,TAU=PI*2,land=new T.Group,wildlife=new T.Group,cube=new T.BoxGeometry;
 land.name='Steel valley';wildlife.name='Works animals';
 const clamp=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,f)=>a+(b-a)*f,ease=x=>(x=clamp(x),x*x*(3-2*x)),wrap=a=>atan2(sin(a),cos(a)),mod=(a,b)=>((a%b)+b)%b;
 let seed=40207;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,pick=a=>a[floor(rnd()*a.length)];
 const o=new T.Object3D,col=new T.Color,meshes=[];
 function batch(parent,m,n,cast){const b=new T.InstancedMesh(cube,m,n);b.count=0;b.frustumCulled=false;b.receiveShadow=m===mat;b.castShadow=!!cast;b.setColorAt(0,col);parent.add(b);meshes.push(b);return b}
 const solid=[],lamps=[],embers=[];
 const B=(x,y,z,w,h,d,c,ry=0,rz=0,rx=0,set=solid)=>set.push([x,y+h/2,z,w,h,d,c,ry,rz,rx]);
 const beam=(x,y,z,X,Y,Z,w,c,set=solid)=>{const l=hypot(X-x,Z-z);set.push([(x+X)/2,(y+Y)/2,(z+Z)/2,hypot(l,Y-y)+w*.4,w,w,c,-atan2(Z-z,X-x),atan2(Y-y,l),0])};
 const drum=(x,y,z,r,h,c,cap)=>{const n=max(3,round(r*1.7));for(let i=0;i<n;i++){const u=((i+.5)/n*2-1)*r,l=sqrt(r*r-u*u)*2;B(x,y,z+u,l,h,2*r/n+.02,c);if(cap)B(x,y+h,z+u,l*.96,.16,2*r/n+.02,cap)}};
 // The ground
 const FLOOR=-3.2,canal=x=>22.75+(abs(x)>44?9*(1-cos(min(PI,(abs(x)-44)/34))):0);
 const wob=(x,z)=>sin(x*.071+z*.043)*.6+sin(x*.031-z*.083+2)*.8+sin(x*.17+1.3)*sin(z*.13)*.5;
 function H(x,z){let h=FLOOR;if(z>33)h+=(z-33)*.115+max(0,z-78)*.2+max(0,z-110)*.2;if(z<-64)h+=(-64-z)*.24+max(0,-110-z)*.22;
  const far=clamp((hypot(x*.62,z)-46)/40);h+=wob(x,z)*far*1.5;if(abs(x)>96)h+=(abs(x)-96)*.09;return round(h/.4)*.4}
 const heapX=-56,heapZ=-3;
 const sites=[];for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++)sites.push([i*21+rnd()*15,j*17+rnd()*13,rnd()]);
 const soil=(x,z)=>{x+=sin(z*.11)*4;z+=cos(x*.09)*4;let m=1e9,r;for(const s of sites){const d=(s[0]-x)**2+1.4*(s[1]-z)**2;if(d<m){m=d;r=s}}
  const work=z>-62&&z<16&&abs(x)<92,k=r[2];if(work)return k<.3?0x86766a:k<.52?0x776a72:k<.68?0x97806a:k<.8?0x6a5f68:0x6a964e;
  if(z<-64||z>92)return k<.36?0x7d6690:k<.62?0x8d6f56:k<.84?0x6f8a4c:0x5d7a48;return k<.42?0x6a964e:k<.7?0x5b8a4c:k<.86?0x7fa055:0x8f8a58};
 function field(x0,x1,z0,z1,s){for(let z=z0;z<z1;z+=s){let a=x0,b=null,k='';const flush=x=>{if(b&&x>a)B((a+x)/2,b[0]-3,z+s/2,x-a,3,s+.01,b[1])};
  for(let x=x0;x<=x1;x+=s){const cx=x+s/2,cz=z+s/2,inYard=abs(cx)<21&&cz>-12.6&&cz<13.2,wet=abs(cz-canal(cx))<5.1+s*.5;let v=x>=x1||inYard?null:wet?[-4.4,0x4a4038]:[H(cx,cz),soil(cx,cz)],q=v?v.join():'';if(q!==k){flush(x);a=x;b=v;k=q}}}}
 field(-108,108,-84,96,3);
 for(const [a,b,c,d] of [[-204,204,-180,-84],[-204,204,96,192],[-204,-108,-84,96],[108,204,-84,96]])field(a,b,c,d,12);
 // Hills: three ranges, each paler
 for(let j=0;j<3;j++)for(let i=0;i<46;i++){const a=(i+j*.4)*TAU/46,R=196+j*62+26*sin(a*5+j)+rnd()*22,x=R*cos(a),z=R*sin(a)*.94,h=(14+j*15+rnd()*15+8*sin(a*7+j))*(.55+.45*abs(sin(a)));
  for(let k=0;k<5;k++)B(x+k*2.2,-6+h*k/5,z-k,62-k*10,h/5+1,48-k*8,[k<2?0x66804e:k<4?0x7a6688:0x8b7560,0x7d84a0,0xa3a9bf][j],-a)}
 // The block the works stands on: buttresses, pipes along the wall, and rough ground at its foot
 for(let x=-20;x<=20;x+=4){B(x,-3.6,13.35,1,3.3,.9,0xa84a35);B(x,-.32,13.35,1.25,.24,1.1,0xd8c4a6)}
 for(let z=-10;z<=10;z+=4){B(21.6,-3.6,z,.9,3.1,1,0xa84a35);B(-21.6,-3.6,z,.9,3.1,1,0xa84a35)}
 for(const [y,c] of [[-1.15,0x2f7a7c],[-1.7,0xc65b3c]]){B(0,y,13.95,43,.34,.34,c);for(let x=-19;x<20;x+=5)B(x,y-.1,13.95,.24,.54,.54,0x3c4d62)}
 for(let i=0;i<70;i++){const s=pick([-1,1]),x=s*(21.4+rnd()*3),z=rnd()*26-13;if(z>6&&z<11||s>0&&z<-5)continue;const r=.4+rnd()*1.1;B(x,-3.3,z,r,r*.9,r,pick([0x8a7b6e,0x9c8370,0x5b8a4c]),rnd())}
 // Canal
 const BANK=-2.5;
 for(let x=-198;x<198;x+=3){const c=canal(x+1.5),a=-atan2(canal(x+3)-canal(x),3);B(x+1.5,-3.9,c,3.12,.55,9.4,0x2f8a9c,a);
  for(const s of [-1,1]){B(x+1.5,-4.6,c+s*4.95,3.14,BANK+4.6,.7,(x/3)%2?0x9c5a44:0xa7614a,a);B(x+1.5,BANK,c+s*5,3.14,.16,1,0xc9b591,a);B(x+1.5,BANK-.18,c+s*6.6,3.14,.2,2.3,0x9b8772,a)}}
 for(let i=0;i<260;i++){const x=rnd()*300-150;B(x,-3.36,canal(x)+(rnd()-.5)*8.4,.5+rnd()*2,.04,.12,i%4?0x62b8b4:0xa4dcd0)}
 // Wharf below the works, with chutes that load the barges
 B(0,-2.62,16.4,46,.3,2.5,0xa8957e);for(let x=-21;x<=21;x+=3){B(x,BANK,17.35,.34,.55,.34,0x43332d)}
 for(const x of [-14,-3,13]){beam(x,-.4,13.6,x,-1.5,18.8,1.1,0x5f7489);beam(x-.6,-.1,13.6,x-.6,-1.2,18.8,.2,0xf2b32e);beam(x+.6,-.1,13.6,x+.6,-1.2,18.8,.2,0xf2b32e);B(x,-2.6,17.2,.3,1.2,.3,0x3c4d62)}
 for(const x of [4.5]){B(x,-2.4,16.2,1.8,1.4,1.7,0xf2b32e);B(x,-1,16.2,1.4,1,1.3,0x3c4d62);beam(x,-.2,16.4,x+1.6,3.2,21.4,.3,0xf2b32e);beam(x-.4,0,16.2,x+1.6,3.2,21.4,.12,0x3c4d62);B(x+1.6,.4,21.4,.08,2.7,.08,0x1f2638);B(x+1.6,-.2,21.4,.9,.6,.9,0x52607a)}
 for(let i=0;i<26;i++){B(-10+rnd()*8,-2.35,15.6+rnd()*1.4,.5+rnd()*.5,.3+rnd()*.5,.6,pick([0x2c3548,0x3c475c,0x43332d]),rnd())}
 // Bridges
 function bridge(x,w,c){const z=canal(x);B(x,-1.62,z,w,.4,15,0x8a7b6e);for(const s of [-1,1]){B(x+s*w/2,-1.3,z,.3,.75,15,c);for(let k=-6;k<=6;k+=3)B(x+s*w/2,-1.4,z+k,.42,1.1,.42,0xd8c4a6);for(let k=0;k<5;k++){B(x,-2.5+k*.2,z+s*(9.8-k*.6),w,.24,.8,0x9b8772)}}
  for(const k of [-1.7,1.7])B(x,-4.6,z+k*1.2,w*.9,3,.8,0xa84a35)}
 bridge(27,3.4,0xa84a35);bridge(-32,2.2,0x3c6a72);bridge(70,3.4,0xa84a35);
 // A lock on the left arm of the canal
 {const x=-74,z=canal(x);for(const s of [-1,1]){B(x+s*6,-4.4,z,.7,2.6,9.6,0x43332d);B(x+s*6,-1.9,z,.5,.4,12,0xefe0c2);B(x,-4.5,z+s*3.9,13,2.3,1.6,0xc9b591)}house(x+3,z+9,4,3.4,2.4,0xd8c4a6,0x52607a)}
 // Roads: along the back of the works, over the bridge, and up through the streets
 const ROAD=-2.92,road=(x,z,X,Z,w=2.5)=>{const n=max(1,round(hypot(X-x,Z-z)/6)),a=-atan2(Z-z,X-x);for(let i=0;i<n;i++){const f=(i+.5)/n,u=mix(x,X,f),v=mix(z,Z,f),l=hypot(X-x,Z-z)/n;B(u,max(H(u,v),FLOOR)-.35,v,l+.25,.52+(i&1)*.02,w,0x596076,a);if(w>2)B(u,max(H(u,v),FLOOR)+.16,v,l*.3,.06,.12,0xd8c4a6,a)}};
 road(-150,-16.7,150,-16.7,2.8);road(27,-16.7,27,15,2.6);road(27,31,27,96,2.6);road(-86,38.5,96,38.5,2.4);road(-86,54.5,60,54.5,2.2);road(-70,70.5,40,70.5,2.2);road(-32,31,-32,86,2);road(70,31,70,60,2.4);road(70,-16.7,70,15,2.4);
 // The ramp out of the works
 solid.push([24.6,-1.7,-8,6.9,.5,2.3,0x596076,0,-.46,0]);for(const z of [-9.25,-6.75]){solid.push([24.6,-1.35,z,6.9,.62,.3,0xd8c4a6,0,-.46,0]);for(let i=0;i<4;i++)B(22.4+i*1.5,-3.4,z,1.52,2.9-i*.74,.3,0xa84a35)}
 road(27.6,-8,27,-8,2.4);
 // Main line behind the works
 const RAIL=-2.72;B(0,FLOOR-.1,-21.3,396,.34,4.6,0x7a6a5e);for(let x=-150;x<150;x+=1.5)B(x,FLOOR+.2,-21.3,.5,.14,4.2,0x5f4a3e);
 for(const z of [-22.55,-21.75,-20.85,-20.05])B(0,FLOOR+.3,z,396,.14,.13,0xa9b6c2);
 // The hot rail: right, down to the yards; left, up the slag heap
 const hotRail=x=>x>21.5?-.05-2.8*ease((x-21.5)/20):x<-21.5?-.05+10.4*ease((-21.5-x)/25):0;
 for(let x=22;x<92;x+=1.1){const y=hotRail(x);B(x,y,8.7,.4,.13,1.7,0x43332d);if(x<41&&round(x/1.1)%3===0){B(x,-3.3,8,.3,y+3.3,.3,0x7d5540);B(x,-3.3,9.4,.3,y+3.3,.3,0x7d5540);beam(x,-3,8,x,y,9.4,.2,0x7d5540)}}
 for(let x=-22;x>-47;x-=1.1){const y=hotRail(x);B(x,y,8.7-(x+22)*-.0,.4,.13,1.7,0x43332d);if(round(-x/1.1)%4===0){for(const s of [-1,1])B(x,-3.3,8.7+s*.75,.34,y+3.3,.34,0x5f7489);beam(x,-2.8,8,x,y,9.4,.2,0x5f7489);beam(x,y-1.6,8,x+3.4,y-.1,8,.16,0x5f7489)}}
 for(const z of [8.13,9.27]){for(let x=21.5;x<92;x+=3)beam(x,hotRail(x)+.2,z,min(92,x+3),hotRail(min(92,x+3))+.2,z,.12,0x9fb1bf);for(let x=-21.5;x>-47;x-=2.5)beam(x,hotRail(x)+.2,z,x-2.5,hotRail(x-2.5)+.2,z,.12,0x9fb1bf)}
 // The slag heap
 const HEAP=10.35;
 for(let k=0;k<13;k++){const f=k/13,rx=27*(1-f*.62),rz=21*(1-f*.62),n=26,tone=[0x544a58,0x5b505e,0x625663,0x6b5d64,0x73646a][floor(k/2.7)];for(let i=0;i<n;i++){const u=((i+.5)/n*2-1),l=sqrt(max(0,1-u*u))*rx*(1+.05*sin(i*.9+k*.5));B(heapX+sin(k*.8)*.9,-3.6+k*1.07,heapZ+4+u*rz,l*2,1.12,rz*2/n+.03,tone)}}
 for(let i=0;i<34;i++){const a=rnd()*TAU,q=.35+rnd()*.6,x=heapX+cos(a)*27*q,z=heapZ+4+sin(a)*21*q,y=-3.4+(1-q)*22.5;B(x,min(10,y),z,2+rnd()*5,.3,.7+rnd(),pick([0x82322a,0x8d6f56,0x7a6a6c]))}
 for(let i=0;i<54;i++){const a=rnd()*TAU,q=.62+rnd()*.4,x=heapX+cos(a)*27*q,z=heapZ+4+sin(a)*22*q,y=-3.4+(1-q)*24;const r=.6+rnd()*1.7;B(x,max(-3.4,y-.6),z,r,r*.8,r,pick([0x7a6a6c,0x4b4250,0x8d6f56,0x5b8a4c,0x5b8a4c]),rnd())}
 B(-50,HEAP-.35,8.7,9,.35,3,0x7a6a6c);
 const run=[[-47.4,10.2,10.6],[-45.9,8,12.6],[-44.6,5.7,14.4],[-43.4,3.2,15.9],[-42.4,.7,16.8],[-41.6,-1.8,17.4]]; // where the slag flows
 // Buildings
 const BR=[0xa84a35,0xb55a3e,0x96452f,0xbf6a48],SL=[0x4a566e,0x52607a,0x434d63];
 function windowRow(x,y,z,w,n,h,gap,c=0xffc65c){for(let i=0;i<n;i++){const u=x-w/2+(i+.5)*w/n;B(u,y,z,w/n*gap,h,.1,0x2c4a5e);lamps.push([u,y+h/2,z+.03,w/n*gap*.86,h*.84,.1,c,0,0,0])}}
 function sideRow(x,y,z,d,n,h,gap){for(let i=0;i<n;i++){const v=z-d/2+(i+.5)*d/n;B(x,y,v,.1,h,d/n*gap,0x2c4a5e);lamps.push([x+.03,y+h/2,v,.1,h*.84,d/n*gap*.86,0xffb238,0,0,0])}}
 function house(x,z,w,d,h,wall,roof,g=max(H(x,z),FLOOR)){B(x,g-1.6,z,w,h+1.6,d,wall);for(let k=0;k<4;k++)B(x,g+h+k*.42,z,w+.35,.46,(d+.7)*(1-k/4.6),roof);B(x+w*.3,g+h+.7,z-.2,.5,1.7,.5,0x96452f);B(x-w*.2,g,z+d/2,.62,1.35,.12,pick([0x2f7a7c,0x82322a,0x2d4785,0xc29a2c]));windowRow(x+w*.2,g+.55,z+d/2,w*.42,1,.75,.8);windowRow(x,g+h*.62,z+d/2,w*.86,2,.7,.5);sideRow(x+w/2,g+h*.55,z,d*.7,1,.7,.35)}
 const washing=[];
 function terrace(x,z,n,wall,roof){const w=2.75,d=4.1,h=3.1;for(let i=0;i<n;i++){const u=x+(i+.5)*w,g=max(H(u,z),FLOOR),c=pick([wall,wall,wall,pick(BR),0xd8c4a6]);
   B(u,g-1.8,z,w+.02,h+1.8,d,c);for(let k=0;k<4;k++)B(u,g+h+k*.4,z,w+.03,.44,(d+.6)*(1-k/4.7),(i+k)%5?roof:SL[(i+1)%3]);
   if(i%2===0){B(u+w/2,g+h+.8,z,.95,1.5,.6,0x8a3f2c);for(const s of [-.25,.25])B(u+w/2+s,g+h+2.3,z,.24,.34,.24,0xc65b3c)}
   B(u-.72,g,z+d/2,.7,1.5,.12,pick([0x2f7a7c,0x82322a,0x2d4785,0x356448,0xc29a2c,0xefe0c2]));B(u-.72,g-.1,z+d/2+.3,.9,.2,.6,0xd8c4a6);
   windowRow(u+.55,g+.5,z+d/2,1.05,1,.85,.9);windowRow(u,g+1.95,z+d/2,w*.92,2,.72,.52,i%3?0xffc65c:0xffe79a);
   // back yard with a wall and a shed
   B(u+w/2,g-.6,z-d/2-1.7,.16,1.5,3.3,0x8a3f2c);B(u,g-.6,z-d/2-3.3,w,1.5,.16,0x8a3f2c);if(i%2)B(u-.6,g-.2,z-d/2-2.7,1.1,1.6,1,0x96452f);if(i%3===1)washing.push([u,g+1.5,z-d/2-1.5,1.9])}
  const g=max(H(x+n*w,z),FLOOR);sideRow(x+n*w,g+1.9,z,2.6,1,.7,.3)}
 // Streets that climb the front slope
 [[-84,34.6,16,0],[-30,34.6,9,1],[2,34.6,8,3],[31,34.6,12,0],[-84,50.4,17,2],[-29.5,50.4,19,0],[31,50.4,10,1],[-68,66.4,12,1],[-29.5,66.4,9,3],[4,66.4,7,2],[-66,82,11,0],[-29,82,18,2]].forEach(([x,z,n,k])=>terrace(x,z+6.2-6.2,n,BR[k],SL[k%3]));
 // Chapel, pub, school
 {const x=2,z=60.6,g=H(x,z);B(x,g-1,z,6,5.4,8,0xc9b591);for(let k=0;k<6;k++)B(x,g+4.4+k*.6,z,6.6-k*1.15,.66,8.5,0x434d63);B(x,g-1,z+5,2.6,11,2.6,0xd8c4a6);for(let k=0;k<5;k++)B(x,g+10+k*.9,z+5,2.8-k*.55,.95,2.8-k*.55,0x434d63);B(x,g+14.5,z+5,.16,1.5,.16,0xffd257);B(x,g+15.3,z+5,.7,.16,.16,0xffd257);windowRow(x,g+3.4,z+6.32,1,1,2.2,.9,0xffb238);sideRow(x+3.02,g+1.2,z-.5,6.4,4,2,.4)}
 {const x=24.6,z=43.6,g=H(x,z);B(x,g-1,z,-4.6*-1,4.6,4.6,0xefe0c2);for(let k=0;k<4;k++)B(x,g+3.6+k*.5,z,5.2-k*1.1,.54,5.2-k*1.1,0x82322a);for(let k=-2;k<=2;k++)B(x+k,g+.1,z+2.34,.14,3.4,.1,0x43332d);windowRow(x,g+.7,z+2.36,4,2,1.2,.7,0xffb238);windowRow(x,g+2.3,z+2.36,4,2,.8,.5);sideRow(x+2.32,g+.8,z,3.6,2,1.1,.6);B(x+2.6,g+2.9,z+2.6,.12,.7,.9,0x2f7a7c);for(let k=0;k<3;k++){B(x-1.6+k*1.7,g,z+3.6,1,.6,.5,0x7d5540)}}
 {const x=46,z=62,g=H(x,z);B(x,g-1.6,z,15,5,6,0xb55a3e);for(let k=0;k<4;k++)B(x,g+3.4+k*.5,z,15.6,.54,6.6*(1-k/5),0x434d63);B(x,g+5.2,z,1.6,2.6,1.6,0xefe0c2);B(x,g+7.8,z,2,.4,2,0x434d63);windowRow(x,g+1,z+3.05,13,7,1.5,.6);B(x,g-.3,z+7,17,.4,7,0x8a7b6e);for(let k=-8;k<=8;k+=2)B(x+k,g,z+10.5,.14,1.1,.14,0x3c4d62);B(x,g+.8,z+10.5,17,.1,.1,0x3c4d62)}
 // Football ground, allotments, pigeon lofts
 const PX=84,PZ=48,PY=H(84,48)+.25;B(PX,PY-1.4,PZ,23,1.4,15,0x5fa052);for(let i=0;i<6;i+=2)B(PX-9.5+i*3.8,PY,PZ,3.8,.05,15,0x6fb05a);
 for(const [x,z,w,d] of [[0,-7.2,22,.14],[0,7.2,22,.14],[-11,0,.14,14.5],[11,0,.14,14.5],[0,0,.14,14.5]])B(PX+x,PY+.07,PZ+z,w,.05,d,0xfffaf0);for(const s of [-1,1]){for(const k of [-1.7,1.7])B(PX+s*11,PY,PZ+k,.16,1.7,.16,0xfffaf0);B(PX+s*11,PY+1.7,PZ,.16,.16,3.6,0xfffaf0)}
 B(PX,PY-.6,PZ-9.6,15,2.4,2.4,0x82322a);B(PX,PY+3.2,PZ-9.4,16,.3,3.6,0x52607a);for(let k=-7;k<=7;k+=3.5)B(PX+k,PY,PZ-7.9,.2,3.2,.2,0xefe0c2);
 for(let i=0;i<5;i++)for(let j=0;j<4;j++){const x=-104+i*5.4,z=41+j*5.2,g=H(x,z);B(x,g-.2,z,4.4,.36,4,pick([0x7d5540,0x6d4a38]));for(let k=0;k<4;k++)B(x-1.5+k,g+.1,z,.5,.3+rnd()*.4,3.4,pick([0x4d8250,0x75a356,0xa5c068,0x5b8a4c]));if((i+j)%3===0){B(x+1.4,g,z-1.8,1.4,1.7,1.2,pick([0x2f7a7c,0xc65b3c,0xefe0c2]));B(x+1.4,g+1.7,z-1.8,1.6,.24,1.5,0x43332d)}}
 // The works across the tracks
 const Y=FLOOR+.1,stacks=[];
 function chimney(x,z,h,r,c=0xa84a35,rate=1,y=Y){B(x,y,z,r*2.7,1.4,r*2.7,0x8a3f2c);for(let k=0;k<6;k++){const q=r*(1-k*.055);B(x,y+1+k*h/6,z,q*2,h/6+.02,q*1.36,c);B(x,y+1+k*h/6,z,q*1.36,h/6+.02,q*2,c)}for(const f of [.55,.8,1])B(x,y+1+h*f-.34,z,r*1.86,.36,r*1.86,f===1?0x2c3548:0xd8c4a6);stacks.push([x,y+1.4+h,z,r,rate])}
 // Coke ovens: a long battery with a glow in every door
 B(-40,Y,-32,34,1.1,8,0x6d5f58);B(-40,Y+1,-32.6,32,4.4,5.4,0xa84a35);B(-40,Y+5.4,-32.6,32.8,.5,6.2,0x3c4d62);
 for(let i=0;i<20;i++){const x=-55.2+i*1.6;B(x,Y+1.2,-29.86,1.02,3.7,.3,0x43332d);B(x+.78,Y+1,-29.7,.26,4.3,.4,0x5f7489);embers.push([x-.44,Y+3,-29.68,.13,3.3,.1,0xff8b22,0,0,0]);if(i%3===0){B(x,Y+5.9,-32.6,.5,.7,.5,0x2c3548)}}
 B(-40,Y+.9,-28.6,33,.22,1.2,0x9fb1bf);for(let x=-56;x<-23;x+=2.4)B(x,Y+5.9,-29.6,.09,.9,.09,0xf2b32e);B(-40,Y+6.7,-29.6,32.5,.09,.09,0xf2b32e);
 chimney(-60.5,-34,21,1.5);chimney(-20.5,-35,17,1.2,0xb55a3e,.8);
 // Blast furnace with three stoves
 {const x=-6,z=-37;B(x,Y,z,11,1.6,11,0x8a7b6e);for(const [y,r,h,c] of [[1.4,3.3,2.4,0x5f4a3e],[3.6,3.7,2.2,0xa84a35],[5.8,3.4,2.4,0x4a5872],[8.2,3,2.4,0x52607a],[10.6,2.5,2.4,0x4a5872],[13,1.9,1.7,0x5c7186],[14.7,1.2,2.4,0x3c4d62]])drum(x,Y+y,z,r,h+.03,c);
  for(const y of [5.7,8.2,10.6,13])drum(x,Y+y,z,[4.2,3.7,3.2,2.6][[5.7,8.2,10.6,13].indexOf(y)],.24,0xf2b32e);
  for(let k=0;k<8;k++){const a=k*TAU/8;embers.push([x+cos(a)*3.5,Y+3.1,z+sin(a)*3.5,.5,.6,.5,0xffb238,0,0,0])}
  B(x,Y+1.3,z+6.6,8,3.4,4,0x7a8aa0);for(let k=0;k<4;k++)B(x,Y+4.7+k*.42,z+6.6,8.5,.46,4.6*(1-k/5),0xc65b3c);embers.push([x,Y+2.3,z+8.64,3.4,1.5,.1,0xff8b22,0,0,0],[x,Y+1.9,z+8.7,2,.7,.1,0xffd75e,0,0,0]);
  beam(x+13,Y,z+1.8,x+1.2,Y+16.6,z+.6,1.1,0xf0a12a);beam(x+13,Y+.7,z+1.8,x+1.2,Y+17.3,z+.6,.3,0x3c4d62);for(let k=1;k<5;k++)B(x+13-k*2.6,Y,z+1.6,.36,k*3.6-.6,.36,0x5f7489);
  beam(x-1,Y+16.5,z,x-6.2,Y+19,z,.8,0x5c7186);beam(x-6.2,Y+19,z,x-9.6,Y+7,z-1,.9,0x5c7186);drum(x-9.8,Y,z-1,1.8,7.4,0x5c7186,0x3c4d62);
  for(let k=0;k<3;k++){const u=x-17+k*4.2*.9,v=z-4;drum(u,Y,v,1.7,11.4,[0xb3c1cb,0xa4b3c0,0xb3c1cb][k]);drum(u,Y+11.4,v,1.35,.8,0x8fa2b3);drum(u,Y+12.2,v,.8,.6,0x8fa2b3);B(u,Y+7,v,3.7,.3,3.7,0x3c4d62)}
  B(x-13,Y+4,z-2.1,9,.7,.7,0xc65b3c);stacks.push([x,Y+18,z,1,.9])}
 // Gas holder: the bell rises and sinks over the day
 const GX=16,GZ=-39,GR=7.2;drum(GX,Y,GZ,GR+.5,1.4,0x8a3f2c,0xd8c4a6);for(let k=0;k<12;k++){const a=k*TAU/12;B(GX+cos(a)*(GR+.9),Y,GZ+sin(a)*(GR+.9),.36,14.4,.36,0x2f7a7c);for(const y of [5.2,9.8,14.2])beam(GX+cos(a)*(GR+.9),Y+y,GZ+sin(a)*(GR+.9),GX+cos(a+TAU/12)*(GR+.9),Y+y,GZ+sin(a+TAU/12)*(GR+.9),.24,0x35909a)}
 // Rolling mill with a saw tooth roof
 B(44,Y,-34,31,6.4,13,0xa84a35);for(let i=0;i<7;i++){const x=30.6+i*4.45;for(let k=0;k<4;k++)B(x+k*.55,Y+6.4+k*.62,-34,4.3-k*1.08,.66,13.4,0x4a566e);B(x+2.16,Y+6.5,-34,.1,2.2,12,0x35909a);lamps.push([x+2.24,Y+7.6,-34,.08,1.9,11.4,0xffc65c,0,0,0])}
 for(let i=0;i<8;i++){B(30.4+i*3.9,Y,-27.4,.6,6.5,.3,0xd8c4a6)}windowRow(44,Y+2.2,-27.44,29,8,2.5,.62,0xffb238);B(52,Y,-27.2,4,4.4,.3,0x3c4d62);embers.push([52,Y+1.7,-27,2.6,2.8,.1,0xf7621a,0,0,0]);sideRow(59.55,Y+2.2,-34,11,4,2.4,.55);
 chimney(33,-43.5,19,1.3,0xb55a3e,1);chimney(50,-44.5,25,1.6,0xa84a35,1.2);
 // Power house
 B(82,Y,-35,18,9,11,0xb55a3e);B(82,Y+9,-35,19,.7,12,0xd8c4a6);B(82,Y+9.7,-35,17,1.2,9,0x434d63);for(let i=0;i<5;i++){B(75+i*3.5,Y+1.4,-29.46,2,5.4,.14,0x2c4a5e);lamps.push([75+i*3.5,Y+4.1,-29.4,1.7,5,.1,0xffc65c,0,0,0]);B(75+i*3.5,Y+6.8,-29.4,2.6,.4,.3,0xd8c4a6)}sideRow(91.06,Y+2,-35,9,3,4.8,.55);
 for(let i=0;i<3;i++)chimney(77+i*5,-43.5,[27,30,24][i],1.5,[0xc9b591,0xbfa984,0xc9b591][i],1.3);
 // Cooling towers
 for(const [x,z,s] of [[-84,-42,1],[-100,-36,.86]]){for(let k=0;k<12;k++){const f=k/11,r=(7.4-6.2*f+4.7*f*f)*s;drum(x,Y+k*1.5*s,z,r,1.52*s,k%4===3?0xd8c4a6:0xc7b8a2)}stacks.push([x,Y+18.6*s,z,4.2*s,.5])}
 // Conveyors and a coal store
 beam(-22,Y+1,-26.4,-11,Y+9.8,-31,1,0x5f7489);for(const f of [.3,.65])B(mix(-22,-11,f),Y,mix(-26.4,-31,f),.4,mix(1,9.8,f),.4,0x3c4d62);
 for(const [x,z,r,c] of [[-70,-27.5,5,0x2c3548],[-78,-26.8,4,0x343d52],[64,-25.4,3.6,0x8d5a48],[24,-27,3,0x9a6a50]])for(let k=0;k<5;k++)drum(x,Y+k*.72,z,r*(1-k*.19),.76,c);
 // Sidings to the right, an engine shed, a water tower and a signal box
 for(let j=0;j<4;j++){const z=1.2-j*3.1;for(let x=42;x<98;x+=1.5)B(x,FLOOR+.12,z,.45,.12,1.7,0x5f4a3e);for(const s of [-.56,.56])B(70,FLOOR+.22,z+s,56,.13,.12,0xa9b6c2)}
 beam(41,FLOOR+.3,8.1,47,FLOOR+.3,1.8,.12,0xa9b6c2);beam(41,FLOOR+.3,9.2,48,FLOOR+.3,.7,.12,0xa9b6c2);
 const paintW=[0xa84a35,0x4a5872,0x7d5540,0x356448,0xf0a12a];
 function wagon(x,z,c,load,y=FLOOR+.3,set=solid){B(x,y+.34,z,2.9,.2,1.3,0x2a2c3a,0,0,0,set);B(x,y+.5,z,2.8,.86,1.4,c,0,0,0,set);if(load)B(x,y+1.2,z,2.5,.42,1.1,load,0,0,0,set);for(const k of [-.9,.9])B(x+k,y,z,.5,.5,1.36,0x1c1f2c,0,0,0,set)}
 for(let j=0;j<4;j++)for(let i=0;i<11;i++)if(rnd()<.62)wagon(50+i*3.15+j*2,1.2-j*3.1,pick(paintW),pick([0x2c3548,0x2c3548,0xc65b3c,0]));
 {const x=90,z=-3.6;B(x,FLOOR,z,14,5,13,0xa84a35);for(let j=0;j<4;j++){const v=z+4.8-j*3.1;B(x-7.05,FLOOR,v,.2,3.8,2.3,0x1c1f2c);lamps.push([x-7.12,FLOOR+3.2,v,.1,.5,1.7,0xffb238,0,0,0])}for(let k=0;k<5;k++)B(x,FLOOR+5+k*.55,z,14.6,.6,13.6-k*2.9,0x4a566e);sideRow(x+7.05,FLOOR+1.6,z,11,4,2,.5);windowRow(x,FLOOR+1.6,z+6.55,12,5,2.2,.55)}
 {const x=46,z=-12.4;for(const a of [-1.2,1.2])for(const b of [-1.2,1.2])B(x+a,FLOOR,z+b,.32,5.4,.32,0x3c4d62);drum(x,FLOOR+5.4,z,2.1,2.7,0x35909a,0x2f7a7c);B(x,FLOOR+8.2,z,1,.6,1,0x2f7a7c)}
 {const x=33.5,z=-19+6.2,g=FLOOR;B(x,g,z,2.6,2.6,2.2,0xa84a35);B(x,g+2.6,z,3.2,1.9,2.7,0xefe0c2);windowRow(x,g+3.1,z+1.38,2.8,4,1,.78);sideRow(x+1.62,g+3.1,z,2.3,3,1,.78);for(let k=0;k<3;k++)B(x,g+4.5+k*.4,z,3.8-k*.9,.44,3.3-k*.9,0x434d63)}
 for(const x of [-64,8,58]){B(x,FLOOR,-18.9,.18,4.6,.18,0xefe0c2);B(x+.5,FLOOR+3.9,-18.9,1.1,.28,.12,0xe03c14);embers.push([x,FLOOR+4.3,-18.75,.24,.24,.12,x===8?0x7ee08a:0xff5a36,0,0,0])}
 // Street and yard lamps
 const lamp=(x,z,h=3.2,g=max(H(x,z),FLOOR))=>{B(x,g,z,.13,h,.13,0x2c3548);B(x,g+h,z,.5,.14,.5,0x2c3548);lamps.push([x,g+h-.24,z,.34,.4,.34,0xffe79a,0,0,0],[x,g+.24,z-.7,2.7,.05,2,0xa8643a,0,0,0],[x,g+.27,z-.7,1.5,.05,1.1,0xdc9a52,0,0,0])};
 for(let x=-80;x<96;x+=11)lamp(x,40.3);for(let x=-78;x<58;x+=12)lamp(x,56.1);for(let x=-62;x<36;x+=12)lamp(x,72.1);for(let x=-140;x<140;x+=14)if(abs(x)>4)lamp(x,-15,3.8);for(const x of [-18,-8,0,9,19])lamp(x,16.9,2.6,BANK);
 // Trees. Birch and thorn come back wherever the works lets go
 function tree(x,z,s,k){const g=max(H(x,z),FLOOR)-.3;if(k===0){B(x,g,z,.2*s,3.4*s,.2*s,0xe8ebe6);B(x,g+1.6*s,z,1.5*s,1.7*s,1.4*s,pick([0x75a356,0x86b05a]),rnd());B(x+.3*s,g+3*s,z-.2*s,1.05*s,1.2*s,1*s,0x9cc060,rnd())}
  else if(k===1){B(x,g,z,.36*s,2*s,.36*s,0x5f4a3e);B(x,g+1.4*s,z,2.5*s,1.8*s,2.3*s,pick([0x356448,0x3f7049,0x4d8250]),rnd()*.6);B(x-.4*s,g+2.7*s,z+.3*s,1.6*s,1.3*s,1.6*s,pick([0x4d8250,0x5b8f52]),rnd()*.6)}
  else if(k===2){B(x,g,z,.3*s,1.4*s,.3*s,0x5f4a3e);for(let j=0;j<4;j++)B(x,g+(1+j*1.05)*s,z,(2.1-j*.48)*s,1.15*s,(2.1-j*.48)*s,j&1?0x2f5a48:0x23483a,j*.3)}
  else{B(x,g,z,1.3*s,.8*s,1.1*s,pick([0x4d8250,0x6a8f4c,0x9a6aa0]),rnd())}}
 const busy=(x,z)=>abs(z-canal(x))<9.5||abs(x)<25&&z>-16&&z<18||z<-13&&z>-26||abs(x-27)<3||abs(x+32)<2.4||abs(x-70)<2.6||z>30&&z<90&&x>-88&&x<62&&(abs(z-38.5)<3||abs(z-54.5)<3||abs(z-70.5)<3)||z>-52&&z<-24&&abs(x)<106||x>40&&x<100&&z>-14&&z<12||hypot((x-heapX)/29,(z-heapZ-4)/24)<1||hypot(x-PX,(z-PZ)*1.3)<16||x<-90&&z>36&&z<62;
 const homes=(x,z)=>[[34.6,-84,64],[50.4,-84,60],[66.4,-68,24],[82,-66,22]].some(([r,a,b])=>x>a-1&&x<b+1&&z>r-6.6&&z<r+3)||x>-4&&x<8&&z>54&&z<68||x>36&&x<56&&z>56&&z<74||x>21&&x<28&&z>40&&z<48;
 for(const [cx,cz,r,n,ks] of [[-96,8,20,44,[0,0,1,3]],[36,3,9,14,[0,3,3]],[-38,15,6,9,[0,3]],[112,18,24,40,[1,1,2,0]],[-120,-26,26,40,[1,2,2,0]],[40,88,34,54,[1,1,2,3]],[-88,92,30,46,[1,2,1,0]],[112,-50,26,40,[2,2,0,3]],[0,-78,40,46,[2,0,3,3]],[-60,-78,34,44,[2,2,1,3]],[70,-76,34,42,[2,2,0,3]],[104,74,24,34,[1,2,0]],[0,100,40,50,[1,1,2,0]],[-128,54,26,36,[1,1,0]],[130,-6,24,30,[1,2,0]],[-14,46,60,34,[1,3,0]]])
  for(let i=0;i<n;i++){const a=rnd()*TAU,q=sqrt(rnd()),x=cx+cos(a)*r*q,z=cz+sin(a)*r*q;if(busy(x,z)||homes(x,z))continue;tree(x,z,(1.05-.4*q)*(.8+rnd()*.7),pick(ks))}
 for(let i=0;i<46;i++){const a=rnd()*TAU,x=heapX+cos(a)*(24+rnd()*5),z=heapZ+4+sin(a)*(19+rnd()*5);if(abs(z-canal(x))<8)continue;tree(x,z,.6+rnd()*.5,pick([0,0,3]))}
 // Grass and flowers, reeds on the still arm of the canal
 for(let i=0;i<620;i++){const x=rnd()*210-105,z=rnd()*170-80;if(busy(x,z)||homes(x,z))continue;B(x,max(H(x,z),FLOOR)-.05,z,.4+rnd()*1.5,.22,.3+rnd()*.5,pick([0x86a85a,0x5b8a4c,0xa5a45e,0x7d6690,0x9c8370]),rnd()*.4)}
 for(let i=0;i<120;i++){const x=(rnd()<.5?-1:1)*(34+rnd()*60);B(x,-3.6,canal(x)+(rnd()<.5?-1:1)*(3.9+rnd()*.7),.16,1.2+rnd()*.7,.16,pick([0x7f9a4e,0xa5a45e,0xc29a4a]))}
 // Pylons over the moor
 for(let i=0;i<9;i++){const x=-170+i*42,z=-66-10*sin(i*.9),g=H(x,z);for(const s of [-1,1])beam(x+s*1.8,g,z,x+s*.4,g+17,z,.34,0x5c6b85);B(x,g+12.4,z,8,.3,.3,0x5c6b85);B(x,g+15.6,z,5.6,.3,.3,0x5c6b85);if(i<8){const X=x+42,Z=-66-10*sin(i*.9+.9),G=H(X,Z);for(const s of [-3.8,3.8])for(let k=0;k<4;k++){const f=k/4,q=(k+1)/4,sag=u=>-4*u*(1-u)*2.4;beam(mix(x,X,f)+s,mix(g,G,f)+12.3+sag(f),mix(z,Z,f),mix(x,X,q)+s,mix(g,G,q)+12.3+sag(q),mix(z,Z,q),.09,0x3c475c)}}}
 function compile(rows,m,cast){const b=batch(land,m,rows.length,cast);for(const r of rows){o.position.set(r[0],r[1],r[2]);o.scale.set(max(.01,r[3]),max(.01,r[4]),max(.01,r[5]));o.rotation.set(r[9],r[7],r[8],'YZX');o.updateMatrix();b.setMatrixAt(b.count,o.matrix);b.setColorAt(b.count++,col.set(r[6]))}return b}
 compile(solid,mat);
 // Windows come on street by street: each group of forty shares a moment, with a little disorder
 const order=lamps.map((r,i)=>[r,mod(sin((round(r[0]/22)*7.1+round(r[2]/9)*3.3))*43.7,1)*.8+rnd()*.35]).sort((a,b)=>a[1]-b[1]).map(a=>a[0]);
 const lights=compile(order,lit),fires=compile(embers,lit);
 const moving=batch(land,mat,900),glow=batch(land,lit,160),fauna=batch(wildlife,mat,1500,true);
 for(const b of [moving,glow,fauna]){b.instanceMatrix.setUsage(T.DynamicDrawUsage);b.instanceColor.setUsage(T.DynamicDrawUsage)}
 const flush=b=>{b.instanceMatrix.needsUpdate=b.instanceColor.needsUpdate=true};

 // Moving things are drawn in the frame of a root matrix
 const root=new T.Matrix4,local=new T.Matrix4,world=new T.Matrix4,rq=new T.Quaternion,re=new T.Euler,rp=new T.Vector3,rs=new T.Vector3;let to=moving;
 const at=(x,y,z,yaw=0,pitch=0,bank=0,s=1)=>root.compose(rp.set(x,y,z),rq.setFromEuler(re.set(bank,-yaw,pitch,'YZX')),rs.set(s,s,s));
 function P(x,y,z,w,h,d,c,rz=0,ry=0,rx=0,b=to){if(b.count>=b.instanceMatrix.count)return;if(rz||ry||rx)local.compose(rp.set(x,y,z),rq.setFromEuler(re.set(rx,ry,rz,'YZX')),rs.set(w,h,d));else local.set(w,0,0,x,0,h,0,y,0,0,d,z,0,0,0,1);b.setMatrixAt(b.count,world.multiplyMatrices(root,local));b.setColorAt(b.count++,col.set(c))}
 // A box from one joint to the next. chord is its width along X, twist tips the leading edge.
 function bone(x,y,z,X,Y,Z,chord,thick,c,twist=0){if(to.count>=to.instanceMatrix.count)return;let u=X-x,v=Y-y,w=Z-z;const l=sqrt(u*u+v*v+w*w)||.001;u/=l;v/=l;w/=l;const m=sqrt(v*v+w*w)||.001,ny=w/m,nz=-v/m,k=cos(twist),s=sin(twist),b=nz*u,d=-ny*u,L=l+thick*.5;
  local.set(m*k*chord,-m*s*thick,u*L,(x+X)/2,(b*k+ny*s)*chord,(ny*k-b*s)*thick,v*L,(y+Y)/2,(d*k+nz*s)*chord,(nz*k-d*s)*thick,w*L,(z+Z)/2,0,0,0,1);to.setMatrixAt(to.count,world.multiplyMatrices(root,local));to.setColorAt(to.count++,col.set(c))}

 let lightAt=-1,flow=0;
 function valley(s){
  const t=s.still?0:s.t,night=clamp(s.dark*1.15+s.dusk*.5);to=moving;moving.count=glow.count=0;
  if(night<.22)lightAt=-1;else if(lightAt<0||lightAt>t)lightAt=t;
  const want=night<.22?0:clamp((night-.2)*1.5),late=s.dayT>82800||s.dayT<18000?.42:1;
  lights.count=floor(order.length*(s.still?want:min(want,.06+(t-lightAt)/45))*late);
  // Smoke. Solid puffs, lit by the same sun as everything else
  const wx=s.wx*.55,wz=s.wz*.55,warm=s.furnace;
  for(let j=0;j<stacks.length;j++){const [x,y,z,r,k]=stacks[j],n=r>3?10:8,tone=r>3?0xf2efe8:[0xc9c0bb,0xb0a7ac,0xded3c4,0x9b93a0][j%4];
   for(let i=0;i<n;i++){const f=mod(t*.05*k+i/n+j*.137,1),g=sin(i*7+j)*.8,q=r*(.75+f*1.9)*min(1,(1-f)*3);at(x+wx*f*f*9+g*f*2,y+f*(9+6*k),z+wz*f*f*9+cos(i*5+j)*f*2,i+j);P(0,0,0,q*1.35,q*.95,q*1.2,tone)}}
  // Coke oven flares
  for(let i=0;i<5;i++){const x=-54+i*7.4,h=.8+.5*sin(t*7+i*2)+.3*sin(t*13+i);at(x,Y+6.9,-32.6);P(0,h/2,0,.5,h,.5,0xff8b22,0,0,0,glow);P(0,h*.35,0,.34,h*.6,.34,0xffe79a,0,0,0,glow)}
  // Gas holder bell
  {const h=2.5+9.2*(.5+.5*sin(s.dayT/86400*TAU*2+1)),n=11;for(let i=0;i<n;i++){const u=((i+.5)/n*2-1)*GR,l=sqrt(GR*GR-u*u)*2;at(GX,Y+1.4,GZ+u);P(0,h/2,0,l,h,GR*2/n+.02,0x3f8f96);P(0,h+.2,0,l*.93,.42,GR*2/n+.02,0x62b8b4);P(0,h*.52,0,l+.12,.24,GR*2/n+.03,0x2f7a7c)}}
  // The slag train climbs the heap, tips, and rolls back
  {const u=mod(t+30,132),f=u<34?ease(u/34):u<74?1:u<106?1-ease((u-74)/32):0,x=-24-f*22.5,y=x=>hotRail(x)+.3,p=abs(sin(u*.5))*.01;
   for(let k=0;k<3;k++){const X=x-(k?k*2.5-1:-1.4)+2.4,yy=y(X),tilt=k&&u>38&&u<64?ease((u-38)/4)*ease((64-u)/5)*1.15:0;at(X,yy+p,8.7,0,atan2(y(X+.6)-y(X-.6),1.2));
    P(0,.35,0,2.1,.24,1.15,0x2a2c3a);for(const a of [-.62,.62])P(a,.14,0,.4,.4,1.2,0x1c1f2c);
    if(!k){P(.15,.85,0,1.9,.8,.9,0x356448);P(-.6,1.5,0,.9,1,1.05,0x4d8250);P(-.6,2.05,0,1.15,.14,1.3,0x2a2c3a);P(.85,1.5,0,.3,.6,.3,0x1c1f2c)}
    else{P(0,1.1,tilt*.5,1.3,1,1.25,0x5c7186,0,0,tilt);P(0,1.62-tilt*.1,tilt*.95,1.05,.16,1,tilt?0xffd75e:0xff8b22,0,0,tilt,glow)}}
   const run0=u-40;flow=run0>0&&run0<46?1:0;
   if(flow)for(let i=0;i<run.length-1;i++){const [a,b,c]=run[i],[A,Bv,C]=run[i+1],front=clamp(run0/9*5-i),cool=clamp((run0-16-i*1.5)/22);if(front<=0||cool>=1)continue;for(let q=0;q<4;q++){const g=(q+.5)/4;if(g>front)break;at(mix(a,A,g)+sin(q*3+i)*.25,mix(b,Bv,g)-1.1,mix(c,C,g));const w=(1.5-.12*i)*(1-cool*.5);P(0,0,0,w,.8,w,cool<.25?0xffd75e:cool<.5?0xff8b22:cool<.75?0xe03c14:0x82322a,0,q,0,glow)}}}
  // Trains on the main line, both ways
  for(let j=0;j<2;j++){const L=j?190:150,u=mod(t*(j?6.4:4.6)+j*70,L*2),x=j?u-L:L-u,d=j?1:-1,z=j?-20.45:-22.15,cars=j?4:10;
   at(x,RAIL-.02,z,j?0:PI);if(abs(x)<150){P(0,.4,0,4.3,.3,1.4,0x1c1f2c);
    if(j){for(let k=0;k<cars;k++){const X=-k*5.1;P(X,.4,0,4.6,.3,1.3,0x2a2c3a);P(X,1.15,0,4.8,1.3,1.6,k?0xd8c4a6:0xc65b3c);P(X,1.02,0,4.84,.34,1.64,0x82322a);P(X,1.98,0,4.7,.3,1.5,0x4a566e);for(let q=-2;q<=2;q++)P(X+q*.88,1.45,0,.56,.5,1.66,night>.3?0xffd98a:0x2c4a5e,0,0,0,night>.3?glow:to)}P(2.42,.9,0,.1,.24,1.1,0xffe79a,0,0,0,glow)}
    else{P(.5,1.2,0,3,1.05,1.05,0x23483a);P(-1.4,1.55,0,1.3,1.8,1.4,0x2f5a48);P(-1.4,2.5,0,1.6,.14,1.7,0x1c1f2c);P(1.5,2,0,.4,.7,.4,0x1c1f2c);P(.4,1.85,0,.5,.4,.5,0xffc23d);P(2.05,1.2,0,.1,.9,.9,0x1c1f2c);for(const q of [-1.4,-.4,.6,1.5])P(q,.34,0,.7,.7,1.5,0xc65b3c);
     for(let k=1;k<=cars;k++){const X=-1.4-k*3.2;P(X,.42,0,2.9,.2,1.2,0x1c1f2c);P(X,.92,0,2.8,.84,1.36,paintW[k%5]);P(X,1.42,0,2.5,.36,1.08,0x2c3548);for(const a of [-.9,.9])P(X+a,.2,0,.46,.46,1.3,0x1c1f2c)}
     for(let i=0;i<7;i++){const f=mod(t*.6+i/7,1);at(x-1.5+f*9+wx*f,RAIL+2.5+f*3.6,z+wz*f,i);P(0,0,0,.5+f*1.4,.45+f*1.1,.5+f*1.3,0xf2efe8)}}}}
  // Barges
  for(let j=0;j<3;j++){const d=j%2?-1:1,u=mod(t*(.62+j*.09)+j*83,250)-125,x=u*d,z=canal(x)+d*1.9,y=-3.42+.05*sin(t*1.1+j);at(x,y,z,atan2(canal(x+1)-canal(x-1),2)+(d<0?PI:0),0,.015*sin(t*.9+j));
   P(0,.3,0,9,.8,2.1,[0x82322a,0x23483a,0x2d4785][j]);P(4.7,.4,0,1,.7,1.4,[0x82322a,0x23483a,0x2d4785][j]);P(0,.72,0,9.1,.12,2.2,0xefe0c2);P(.9,.8,0,5.9,.4,1.6,j===1?0xc65b3c:0x2c3548);P(1.5,1.05,0,3,.4,1.2,j===1?0xde7d54:0x3c475c);P(-3.4,1.25,0,1.7,1.1,1.5,0xefe0c2);P(-3.4,1.86,0,2,.16,1.8,[0xc65b3c,0x2f7a7c,0xc29a2c][j]);P(-3.4,1.36,.76,.8,.4,.08,night>.3?0xffc65c:0x2c4a5e,0,0,0,night>.3?glow:to);P(-2.3,2.1,.3,.2,.7,.2,0x1c1f2c);man(-4.6,.74,0,0,j);
   for(let k=0;k<4;k++){const f=mod(t*.4+k/4,1);P(-5-f*5,-.02,(k%2?1:-1)*(.6+f*1.3),1.1,.06,.22,0xa4dcd0)}}
  // Trucks, a bus and bicycles on the back road
  for(let j=0;j<6;j++){const d=j%2?1:-1,x=(mod(t*(2.1+j*.17)+j*53,300)-150)*d;vehicle(x,ROAD+.12,-16.7+d*.62,d>0?0:PI,j,night)}
  for(let j=0;j<3;j++){const d=j%2?1:-1,x=(mod(t*(1.5+j*.13)+j*61,170)-80)*d;if(x>-84&&x<92)vehicle(x,H(x,38.5)+.2,38.5+d*.55,d>0?0:PI,j+6,night)}
  // People: a crowd over the bridge at shift change, the odd walker otherwise
  const crowd=s.shift?22:4;for(let i=0;i<crowd;i++){const u=mod(t*(.62+(i%5)*.05)+i*(s.shift?1.9:11),44),back=i%2,z=back?33-u:-11+u,x=27+(i%3-1)*.7,on=abs(z-22.75)<7.6;at(x,on?-1.18:abs(z-22.75)<10?-1.9:max(H(x,z),FLOOR)+.2,z,back?-PI/2:PI/2);man(0,0,0,t*6+i,i,1)}
  for(let i=0;i<9;i++){const row=[40.4,56.1,72.2][i%3],x=mod(t*.5*(i%2?1:-1)+i*17,96)-66;at(x,H(x,row)+.06,row,i%2?0:PI);man(0,0,0,t*5+i,i+3,1)}
  // A match on the ground, or children with a ball
  const hour=s.dayT/3600,game=hour>13.5&&hour<18.5&&!s.rain?14:hour>9&&hour<13.5&&!s.rain?5:0;
  if(game){const bx=9*sin(t*.31)*cos(t*.13),bz=5.6*sin(t*.23+1);for(let i=0;i<game;i++){const hx=((i%7)/6-.5)*17,hz=((i*5%7)/6-.5)*11,f=.34+.4*clamp(1-hypot(bx-hx,bz-hz)/9),x=mix(hx,bx,f)+(i%2?.6:-.6),z=mix(hz,bz,f)+sin(i)*.7;at(PX+x,PY+.05,PZ+z,atan2(bz-z,bx-x));man(0,0,0,t*9+i,i%2?20:21,1)}at(PX+bx,PY+.3+abs(sin(t*2.4))*.9,PZ+bz);P(0,0,0,.34,.34,.34,0xfffaf0)}
  // Washing, taken in when the air is bad
  if(s.smog<.4&&!s.rain&&night<.5)for(let i=0;i<washing.length;i++){const [x,y,z,w]=washing[i];at(x,y,z);P(0,.05,0,w,.05,.05,0xefe0c2);for(let k=0;k<4;k++){const a=.35*sin(t*2.4+k+i)+s.wz*.09;P(-w/2+.3+k*.44,-.28*cos(a),.28*sin(a),.36,.52,.06,[0xfffaf0,0xb5d0ec,0xf0a3a0,0xffd75e][(k+i)%4],0,0,-a)}}
  flush(moving);flush(glow)
 }
 const coats=[0x4a5872,0x7d5540,0x356448,0x82322a,0x3c475c,0xc29a2c,0x6c5190,0x2f7a7c];
 function man(x,y,z,step,i,walk=0){const k=sin(step)*.45*walk,c=i===20?0xe03c14:i===21?0xfffaf0:coats[i%8];P(x,y+.62,z,.26,.46,.36,c);P(x,y+.98,z,.25,.27,.25,[0xefa47a,0xd8a47a,0x9c6a4a][i%3]);if(i<20)P(x,y+1.14,z,.3,.1,.3,0x2a2c3a);P(x+k*.16,y+.2,z-.09,.13,.42,.13,0x2a2c3a,k);P(x-k*.16,y+.2,z+.09,.13,.42,.13,0x2a2c3a,-k)}
 function vehicle(x,y,z,a,j,night){at(x,y,z,a);const c=[0xc65b3c,0x2d4785,0xefe0c2,0x356448,0xf0a12a,0x82322a,0x35909a,0xc1cad0,0x6c5190][j%9],big=j<6&&j%3!==2,bus=j===2,l=bus?4.6:big?3.6:2.1;
  P(0,.35,0,l,.3,1.02,0x2a2c3a);for(const q of [-l*.32,l*.32])P(q,.24,0,.52,.52,1.1,0x1c1f2c);
  if(bus){P(0,1.05,0,l,1.3,1.1,0xe03c14);P(0,1.76,0,l*.96,.14,1.04,0xfffaf0);for(let q=-3;q<=3;q++)P(q*.6,1.3,0,.42,.44,1.14,night>.3?0xffd98a:0x2c4a5e,0,0,0,night>.3?glow:to)}
  else if(big){P(l*.34,.95,0,1.05,1.05,1.05,c);P(l*.38,1.18,0,1.02,.4,1.08,0x2c4a5e);P(-l*.17,.75,0,2.3,.5,1.06,j%2?0x7d5540:c);P(-l*.17,1.06,0,2,.36,.86,[0x2c3548,0xc65b3c,0x9fb1bf][j%3])}
  else{P(0,.62,0,l,.42,1,c);P(-.15,.98,0,1.15,.42,.9,0x2c4a5e);P(-.15,1.2,0,1.05,.1,.86,c)}
  if(night>.25)P(l/2+.04,.55,0,.08,.18,.8,0xffe79a,0,0,0,glow)}

 // Animals ------------------------------------------------------------------
 // Bird bodies: +X is forward. s is half the wingspan.
 function bird(b,c,s,still){
  at(b.x,b.y,b.z,b.a,b.pitch,b.bank,s);const f=b.fold,beat=sin(b.beat)*b.work,lag=sin(b.beat-.95)*b.work,up=max(0,cos(b.beat))*b.work,L=c.long;
  P(0,0,0,.92*L,.27,.29,c.body,.04);P(.2*L,-.05,0,.6*L,.24,.26,c.belly);P(-.2*L,.08,0,.7*L,.2,.25,c.back);P(-.62*L,.02,0,.42*L,.09,.16+.34*b.fan,c.tail,-.08-.3*b.fan);if(c.band)P(-.8*L,.02,0,.1,.1,.18+.4*b.fan,c.band,-.08);
  const nod=b.nod||0,hx=.5*L+.06+nod*.08,hy=.13+.12*f-abs(b.peck||0)*.42;P(.42*L,.08*f+.06-.2*(b.peck||0),0,.24,.24,.2,c.neck||c.body,.5*f);P(hx,hy,0,.24,.22,.21,c.head);P(hx+.17,hy-.03,0,.14,.07,.08,c.bill,-.25);if(c.cheek)P(hx+.02,hy-.06,0,.15,.13,.23,c.cheek);
  if(f>.96){for(const h of [-1,1]){P(-.14*L,.05,h*.15,.86*L,.21,.08,c.wing,.07);P(-.52*L,.03,h*.12,.44*L,.12,.08,c.tip,.05);if(c.bar)P(-.16*L,.0,h*.2,.09,.17,.03,c.bar,.3)}}
  else for(const h of [-1,1]){
   const open=1-f*.72,a=.13+.95*beat*.62+.42*b.fan,span=open*(1-.22*up);
   const ex=-.02-.06*up,ey=.09+.38*span*sin(a),ez=.1+.38*span*cos(a),a2=a+.12-.3*b.work*cos(b.beat),wx=.13-.2*up-.25*f,wy=ey+.27*span*sin(a2),wz=ez+.27*span*cos(a2),a3=a2-.12+.9*lag*.8,tx=wx-c.sweep-.16*up,ty=wy+.38*span*sin(a3),tz=wz+.38*span*cos(a3),q=h*(.08+.25*b.fan+.12*b.work*cos(b.beat));
   bone(.06,.09,h*.08,ex,ey,h*ez,.34,.085,c.wing,q);bone(ex,ey,h*ez,wx,wy,h*wz,.29,.075,c.wing,q);bone(-.2,.07,h*.1,ex-.2,ey-.02,h*ez,.2,.06,c.tail,q);bone(ex-.2,ey-.02,h*ez,wx-.2,wy-.02,h*wz,.18,.055,c.tip,q);
   const mx=mix(wx,tx,.55),my=mix(wy,ty,.55),mz=mix(wz,tz,.55);bone(wx,wy,h*wz,mx,my,h*mz,.25,.06,c.tip,q);bone(mx,my,h*mz,tx,ty,h*tz,c.finger?.24:.13,.05,c.end||c.tip,q);if(c.finger)for(const k of [-.12,.1])bone(mx+k,my,h*mz,tx+k*2.2,ty+.02,h*tz*.98,.07,.045,c.end,q);
   if(c.bar)bone(ex-.09,ey+.045,h*ez,wx-.08,wy+.045,h*wz,.06,.03,c.bar,q)}
  if(f>.5||b.fan>.4)for(const h of [-1,1]){P(.03,-.21,h*.07,.045,.16*c.leg,.045,c.legs);P(.08,-.21-.08*c.leg,h*.07,.14,.03,.07,c.legs)}
 }
 const PIG=[{body:0x7f8fa8,belly:0x95a3b3,back:0x9fb0c2,wing:0xa9b8c8,tip:0x5c6b85,tail:0x8798ad,band:0x2c3548,head:0x4a5872,neck:0x35909a,bill:0x43332d,bar:0x2c3548},{body:0xc7855e,belly:0xd8c4a6,back:0xc67a52,wing:0xcf8f66,tip:0x8a5338,tail:0xefe0c2,head:0xa6573a,neck:0xa64431,bill:0xd8c4a6,bar:0x8a5338},{body:0xf2efe6,belly:0xfffaf0,back:0xe8ebe6,wing:0xfffaf0,tip:0xd8d2c4,tail:0xf2efe6,head:0xfffaf0,neck:0xc7aecb,bill:0xefa47a}].map(c=>({...c,long:1,sweep:.18,leg:1,legs:0xd46a76}));
 const HAWK={body:0xd8c4a6,belly:0xefe0c2,back:0x4a5872,wing:0x52607a,tip:0x3c475c,tail:0x6e7d94,band:0x2c3548,head:0x2c3548,cheek:0xefe0c2,bill:0xc29a2c,long:1.05,sweep:.4,leg:1,legs:0xe6c23e};
 const mk=(x,y,z,o)=>Object.assign({x,y,z,vx:0,vy:0,vz:0,a:0,pitch:0,bank:0,beat:rnd()*6,work:0,fold:1,fan:0,seed:rnd()},o);
 // Point-mass flight: push towards a wished velocity, bank by the sideways push, beat harder when climbing or slow.
 function fly(b,tx,ty,tz,speed,push,dt,hz){
  const dx=tx-b.x,dy=ty-b.y,dz=tz-b.z,d=hypot(dx,dy,dz)||.001,want=min(speed,d*1.9);let ax=dx/d*want-b.vx,ay=dy/d*want-b.vy,az=dz/d*want-b.vz;const m=hypot(ax,ay,az),k=min(1,push/(m*3+.001))*3;ax*=k;ay*=k;az*=k;
  b.vx+=ax*dt;b.vy+=ay*dt;b.vz+=az*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;const v=hypot(b.vx,b.vz);
  if(v>.25){const h=atan2(b.vz,b.vx),turn=wrap(h-b.a);b.a+=turn*min(1,dt*9);const side=(-ax*sin(b.a)+az*cos(b.a));b.bank+=(clamp(side*.12,-1.05,1.05)-b.bank)*min(1,dt*6)}
  b.pitch+=(clamp(atan2(b.vy,max(v,1.5)),-1.1,.8)-b.pitch)*min(1,dt*7);const need=clamp(.28+b.vy*.2+(1-v/speed)*.6+max(0,ay)*.09,b.vy<-2?0:.12,1);b.work+=(need-b.work)*min(1,dt*6);b.beat+=dt*TAU*hz*(.75+.4*b.work);b.fold=max(0,b.fold-dt*4);return d}
 // Pigeons: four warm roosts
 const roosts=[i=>[-6+i*.92,6.62,6.3,PI/2],i=>[-17.6+(i%5)*1.25,3.94,-2.2+floor(i/5)*1.5,PI/2+(i%3-1)*.5],i=>[13.9+i*.44,2.44,-3.5-(i%2)*.5,PI/2+(i%3-1)*.4],i=>[-5.4+(i%5)*.6,5.26,-11.1+floor(i/5)*.8,PI/2+(i%3-1)*.4]];
 // House rule: at most four birds in view, one or two kinds that belong here, never a flock.
 const pigeons=Array.from({length:3},(_,i)=>mk(0,0,0,{i,mode:0,until:0}));let roost=1,flockAt=0,steamWas=0,home=(b,r)=>roosts[r](b.i%10+(b.i>9?.35:0));
 const TOP=[50,Y+1.4+25.2,-44.5],hawk=mk(...TOP,{mode:'sit',at:0}),alarm={x:0,y:0,z:0,on:0};
 function lift(t,why){if(t-flockAt<9)return;flockAt=t;roost=(roost+1+floor(rnd()*3))%4;for(const b of pigeons)if(!b.mode){b.mode=1;b.go=t+rnd()*.5;b.until=t+9+rnd()*3}}
 function flocks(s,dt,t){
  const night=s.dark>.62,rest=s.still||s.thunder||s.fog>.5&&night;
  if(!s.still&&dt>0){
   if(s.steam>.56&&steamWas<=.56)lift(t);steamWas=s.steam;
   if(roost===0&&!pigeons[0].mode&&abs(s.cx-(-1.4))<6.2)lift(t);
   if(!night&&!s.rain&&t-flockAt>75+30*sin(t*.01))lift(t)}
  for(const b of pigeons){const [hx,hy,hz,ha]=home(b,roost);
   if(s.still||!b.mode){if(s.still||!b.set){b.x=hx;b.y=hy;b.z=hz;b.a=ha;b.set=1}b.fold=1;b.work=b.fan=b.pitch=b.bank=0;b.vx=b.vy=b.vz=0;const w=t*.7+b.seed*50,q=s.still?0:max(0,sin(w))**14;b.peck=night?0:q;b.nod=s.still||night?0:sin(t*6+b.i)*(sin(w*.37)>.6?1:0);b.a=ha+(s.still?0:.5*sin(t*.23+b.seed*20)*(night?0:1))}
   else if(t>=b.go){b.peck=b.nod=0;
    if(b.mode===1){const a=t*.62+b.seed*1.1,r=11+b.seed*4;fly(b,-3+cos(a)*r*1.25,10.5+b.seed*3+sin(a*2)*1.4,-1+sin(a)*r,9.5,16,dt,3.6);b.fan=max(0,b.fan-dt*3);if(t>b.until)b.mode=2}
    else{const d=fly(b,hx,hy+(hypot(hx-b.x,hz-b.z)>3?1.6:.02),hz,8,17,dt,4.2);b.fan=clamp(1.5-d*.45);if(d<.22){b.mode=0;b.set=0}}}}
  // The peregrine keeps to the tallest chimney, and comes down once every few minutes
  const u=mod(t+150,215);alarm.on=max(0,alarm.on-dt*.25);
  if(s.still||night||s.rain>.6||u<150){if(hypot(hawk.x-TOP[0],hawk.z-TOP[2])<.6||s.still||!dt){hawk.x=TOP[0];hawk.y=TOP[1];hawk.z=TOP[2];hawk.a=s.still?1:1.2+.8*sin(t*.11);hawk.fold=1;hawk.fan=hawk.work=hawk.bank=hawk.pitch=0;hawk.vx=hawk.vy=hawk.vz=0}else{const d=fly(hawk,...TOP,12,14,dt,3);hawk.fan=clamp(1.4-d*.3)}}
  else if(u<176){const a=(u-150)*.42;fly(hawk,mix(50,-6,ease((u-150)/20))+cos(a)*10,30+(u-150)*.35,mix(-44,-8,ease((u-150)/20))+sin(a)*10,11,13,dt,3.2)}
  else if(u<181){const p=pigeons[0];fly(hawk,p.x,p.y-1,p.z,27,60,dt,2);hawk.work*=.2;hawk.fold=.55;Object.assign(alarm,{x:hawk.x,y:hawk.y,z:hawk.z,on:1});if(u>178)lift(t)}
  else{hawk.fold=max(0,hawk.fold-dt*3);fly(hawk,...TOP,13,15,dt,3.4)}
  }
 // Four legs whose feet stay put while the body passes over them
 function legs(w,l,h,c,step,stride,thick){for(let k=0;k<4;k++){const f=mod(step+[0,.5,.25,.75][k],1),fx=f<.6?mix(stride,-stride,f/.6):mix(-stride,stride,(f-.6)/.4),lift=f<.6?0:sin((f-.6)/.4*PI)*h*.3,X=(k<2?1:-1)*l,Z=(k%2?1:-1)*w;bone(X,h,Z,X+fx,lift+.03,Z+.001,thick,thick,c)}}
 const catSpots=[[-11.35,1.05,2.4],[-10.4,3.4,.6],[-8.8,-.2,2.9],[-11.5,-5.2,1.2]];
 function pets(s,t){
  {const T1=s.still?0:t,leg=floor(T1/34),f=T1/34%1,hot=s.sparks>.55,A=catSpots[mod(leg,4)],Bc=catSpots[mod(leg+1,4)],w=clamp((f-.72)/.24),x=mix(A[0],Bc[0],w),z=mix(A[1],Bc[1],w),walk=w>0&&w<1,a=walk?atan2(Bc[1]-A[1],Bc[0]-A[0]):A[2],lie=!walk&&f>.1&&f<.6&&!hot,y=.05,h=lie?.12:.3,c=0xde7d54;
   at(x,y,z,a,0,0,1.05);P(0,h+.1,0,.56,.22,.24,c);P(-.05,h+.2,0,.3,.06,.25,0xefa47a);P(.34,h+.24-(lie?.06:0),0,.24,.22,.24,c);P(.44,h+.18-(lie?.06:0),0,.1,.1,.16,0xfffaf0);for(const q of [-.08,.08])P(.33,h+.38-(lie?.06:0),q,.07,.1,.06,0xa64431);
   const tail=sin(T1*1.7)*.3;if(lie)P(-.2,.09,.2,.44,.08,.08,c,0,.5);else{bone(-.27,h+.14,0,-.42,h+.4,tail*.1,.08,.08,c);bone(-.42,h+.4,tail*.1,-.36,h+.62,tail*.4+.001,.07,.07,0xefa47a)}if(!lie)legs(.08,.18,.26,c,walk?T1*1.5:0,walk?.13:0,.08)}
  {const T1=s.still?0:t,L=15,u=mod(T1*.72,L*2+16),go=u<L?u:u<L+8?L:u<L*2+8?L*2+8-u:0,walk=u<L||u>=L+8&&u<L*2+8,a=u<L+4?0:u<L*2+12?PI:0,x=1.6+go,z=12.15,c=0x7d5540;
   at(x,.05,z,a);P(0,.52,0,.78,.3,.3,c);P(-.1,.64,0,.5,.1,.31,0x43332d);P(.2,.42,0,.3,.2,.26,0xd8a47a);bone(.34,.6,0,.5,.82,.001,.2,.18,c);const n=walk?sin(T1*8)*.02:.05*sin(T1*.9);P(.56,.86+n,0,.28,.24,.24,c);P(.74,.8+n,0,.2,.13,.14,0xd8a47a);P(.84,.83+n,0,.06,.06,.08,0x1c1f2c);for(const q of [-.13,.13])P(.5,.86+n,q,.1,.2,.05,0x43332d,.2);
   bone(-.38,.6,0,-.62,.82,sin(T1*(walk?7:11))*.16+.001,.08,.08,c);legs(.1,.26,.42,c,walk?T1*1.35:0,walk?.2:0,.1);
   at(x-1.1*cos(a),.05,z+.5,a);man(0,0,0,walk?T1*5:0,4,1)}}
 function rats(s,t){for(let i=0;i<3;i++){const u=mod(t*.55+i*4.7,14),run=u<4,x=[-18,-6,10][i]+(run?u*1.4:5.6-(u-4)*.56);at(x,-2.3,15.4+i*.2,run?0:PI);P(0,.1,0,.34,.17,.16,0x5f4a3e);P(.2,.1,0,.14,.12,.12,0x7d6553);P(-.32,.06,0,.34,.04,.04,0xd46a76)}}
 let last=-1;
 function update(s){
  const t=s.still?0:s.t;land.visible=!!s.extended;if(land.visible)valley(s);
  let dt=s.still?0:clamp(s.t-last,0,.2);if(last<0||s.t<last)dt=0;last=s.t;const k=max(1,Math.ceil(dt/.034));for(let i=0;i<k;i++)flocks(s,dt/k,s.t-dt+dt*(i+1)/k);
  to=fauna;fauna.count=0;for(const b of pigeons)bird(b,PIG[[0,0,1,0,2,0,0,1,0,0,2,0][b.i]],.46);bird(hawk,HAWK,.8);pets(s,t);if(land.visible&&s.dark>.5)rats(s,t);flush(fauna)}
 return{land,wildlife,update,dispose(){land.removeFromParent();wildlife.removeFromParent();meshes.forEach(m=>m.dispose());cube.dispose()},stats:()=>({meshes:meshes.length,boxes:meshes.reduce((a,m)=>a+m.count,0),still:solid.length,lamps:order.length})};
}
