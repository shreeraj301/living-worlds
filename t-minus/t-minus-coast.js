// T Minus, the launch coast: one height function makes the land, the sea bed and the shore the sea follows.
export async function createCoast({T,scene,mat,groundMat,lit,beamMat,settle,shape,drifts,sky}){
 const {sin,cos,abs,max,min,floor,hypot,atan2,sqrt,PI}=Math,tau=PI*2
 let seed=4177
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),pick=a=>a[floor(rand()*a.length)],sat=x=>x<0?0:x>1?1:x,ease=x=>(x=sat(x),x*x*(3-2*x)),mix=(a,b,k)=>a+(b-a)*k
 const hash=(x,z)=>{let n=Math.imul(x|0,374761393)+Math.imul(z|0,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return ((n^n>>>16)>>>0)/4294967296}
 const noise=(x,z)=>{const i=floor(x),j=floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)}
 const plate=(x,z,w,d,r)=>{const a=max(abs(x)-w/2+r,0),b=max(abs(z)-d/2+r,0);return hypot(a,b)-r+min(max(abs(x)-w/2+r,abs(z)-d/2+r),0)}

 // ---- The shape of the coast. North is -z. PAD is the launch pad every distance is measured from.
 const PAD={x:29,z:0},OLD={x:27,z:-90}
 const spitLine=x=>65+6*sin(x*.05+.7)+2*sin(x*.13)
 const track=x=>{const u=(OLD.x-14-x)/97;return OLD.z+4+7*sin(u*7)-u*2},POND={x:-3,z:-86}
 const TIP=spitLine(5),at={h:0,k:0,m:0,s:0}
 function ground(x,z){
  const w1=noise(x*.045+3,z*.045)-.5,w2=noise(x*.12+31,z*.12)-.5,w3=noise(x*.31,z*.31+7)-.5
  const north=-65-8*sin(x*.034+.6)-(x>36?(x-36)*.55:0)+w1*15+w2*4-z
  const west=-93+6*sin(z*.045)-(z>30?(z-30)*.85:0)+w1*12+w2*4-x
  const head=26-hypot((x+88)*.95,z+57)+w1*7
  const cape=9-hypot((x-55)*.8,(z+66)*.6)+w1*5
  const m=max(north,west,head,cape)
  const hw=x>6?0:7.4*sat((8-x)/24)*(.78+.5*noise(x*.09,4)),line=spitLine(x),s=x<5?hw-abs(z-line):-hypot(x-5,z-TIP)
  const open=max(ease((x*.55+z*.8-26)/46),ease((x-58)/34),ease((z-line-6)/16)*sat((38-x)/30),z>84?1:0)
  const isle=plate(x,z,107,67,10),near=min(max(-m,0),max(-s,0),max(isle,0))
  let h=mix(-.78-near*.15,-.95-near*.19,open),k=0
  h=max(h,mix(-2.5-w1*1.2,-7.2+w1*2.4,open))
  if(w2>.24&&open<.5&&z<-34)h=max(h,mix(h,-.84,sat((w2-.24)*8)))       // sand bars just under the surface
  if(isle<16)h=max(h,isle<0?-.7:-.86-isle*.13)
  // Salt marsh between the island and the north shore, cut by creeks
  const band=1-abs(z+51-6*sin(x*.05))/14,mq=band*.9+w1*1.5+w3*.25-(x>44?(x-44)*.08:0)-(x<-36?(-36-x)*.12:0),creek=min(abs(noise(x*.055+7,z*.07)-.5),abs(noise(x*.05+40,z*.05+11)-.52))
  if(mq>.12&&isle>7){if(creek>.035){const q=sat((mq-.12)*5);if(-.55+.45*q>h){h=-.55+.45*q;k=q>.5?4:0}}else h=max(h,-1.25)}
  if(s>-4){const q=-.78+.86*ease((s+1)/5)+min(0,s+1)*.24;if(q>h){h=q;k=1;if(s>2.4){h=q+.45*ease((s-2.4)/1.6)+ease((s-2.8)/2.2)*1.3*noise(x*.15,z*.18);if(s>3.2)k=noise(x*.19,z*.19+3)>.46?2:1}}}
  if(m>-5){
   let q=-.78+.86*ease((m+1)/6.5)+min(0,m+1)*.24,c=1
   if(m>5){
    const town=head>1||west>1&&z>-60&&z<4,dune=town?0:ease((m-5)/3)*ease((17-m)/5)
    q=.08+.34*ease((m-5)/4)+dune*(.3+2*noise(x*.11,z*.11))+ease((m-14)/10)*(.3+.5*noise(x*.05,z*.05))
    c=m<17?(dune>.3&&noise(x*.17,z*.17)>.44||m>14&&noise(x*.2,z*.2)>.4?2:1):3
    const inland=m-46+w1*22;if(inland>0&&!town){const roll=.4+1.1*noise(x*.021+9,z*.021);q+=min(26,inland*.2*roll)+(noise(x*.09,z*.09)-.5)*min(3,inland*.08)}
    if(!town&&m>18){const f=noise(x*.045+60,z*.045);c=f>.53?5:3;if(f<.36&&inland<30)c=6+(floor(x/9)+floor(z/9)&1)+((floor(x/9)*7+floor(z/9)*3)%5===0?1:0)}
    if(town&&m>3.4){q=.5;c=head>1&&m<8?11:3}
   }else if(m<.6)c=0
   if(q>h){h=q;k=c}
  }
  const road=abs(z+16.85);if(x<-84&&road<5&&m>-2){h=max(h<-.2?h:.12,.12);k=k===0?1:k;if(m>2)h=mix(.12,h,sat((road-3.4)/3))}
  const old=plate(x-OLD.x,z-OLD.z,27,23,3);if(old<5){h=mix(1.05,h,sat(old/5));if(old<0){h=1.05;k=9}else k=3}
  const bar=hypot((x-70)*.7,(z-25))-3.2-w3*2;if(bar<3){h=max(h,-.28-bar*.18);if(bar<1.2)k=1}
  if(x<OLD.x-14&&x>-84&&(k===3||k===2||k>4&&k<9)&&abs(z-track(x))<1.15)k=1
 at.h=h;at.k=k;at.m=m;at.s=s;at.open=open;at.old=old;at.head=head;at.isle=isle;return at
 }

 // ---- Boxes
 const land=new T.Group(),life=new T.Group(),cube=new T.BoxGeometry(),body=new T.Object3D(),colors=new Map(),sets=[]
 scene.add(land,life)
 function batch(group,n,material=mat,moves=false){const b=new T.InstancedMesh(cube,material,n);b.frustumCulled=false;b.count=0;b.receiveShadow=b.castShadow=false;group.add(b);sets.push(b);if(moves)b.instanceMatrix.setUsage(T.DynamicDrawUsage);b.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3);return b}
 const soil=batch(land,30000),build=batch(land,9000),lamps=batch(land,900,lit),pools=batch(land,260,beamMat),moving=batch(land,2600,mat,true),bright=batch(land,340,lit,true),glow=batch(land,150,beamMat,true),animals=batch(life,520,mat,true),camp=batch(land,240)
 const foot=new Float32Array(30000);soil.geometry=cube.clone();soil.geometry.setAttribute('aFoot',new T.InstancedBufferAttribute(foot,1))
 const tint=c=>{let q=colors.get(c);if(!q){q=new T.Color(c);colors.set(c,q)}return q}
 let b=soil,local=false
 function box(x,y,z,w,h,d,c,ry=0,rz=0,rx=0){
  if(b.count>=b.instanceMatrix.count){full=true;return}
  const a=b.instanceMatrix.array,j=b.count++*16
  const cy=cos(ry),sy=sin(ry),cz=cos(rz),sz=sin(rz),cx=cos(rx),sx=sin(rx)
  const A=cy*cz*w,B=sz*w,C=-sy*cz*w,D=(sy*sx-cy*sz*cx)*h,E=cz*cx*h,F=(sy*sz*cx+cy*sx)*h,G=(cy*sz*sx+sy*cx)*d,H=-cz*sx*d,I=(cy*cx-sy*sz*sx)*d
  if(local){const q=body.matrix.elements;for(let i=0;i<3;i++){const u=q[i],v=q[i+4],l=q[i+8];a[j+i]=u*A+v*B+l*C;a[j+i+4]=u*D+v*E+l*F;a[j+i+8]=u*G+v*H+l*I;a[j+i+12]=u*x+v*y+l*z+q[i+12]}}
  else{a[j]=A;a[j+1]=B;a[j+2]=C;a[j+4]=D;a[j+5]=E;a[j+6]=F;a[j+8]=G;a[j+9]=H;a[j+10]=I;a[j+12]=x;a[j+13]=y;a[j+14]=z}
  a[j+15]=1;const q=tint(c),e=b.instanceColor.array,i=(b.count-1)*3;e[i]=q.r;e[i+1]=q.g;e[i+2]=q.b
 }
 let full=false
 function beam(x,y,z,X,Y,Z,r,c){const a=X-x,k=Y-y,l=Z-z;box(x+a/2,y+k/2,z+l/2,hypot(a,k,l)+.05,r,r,c,-atan2(l,a),atan2(k,hypot(a,l)))}
 const pose=(x,y,z,yaw=0,roll=0,pitch=0,size=1)=>{body.position.set(x,y,z);body.scale.setScalar(size);body.rotation.set(pitch,yaw,roll,'YXZ');body.updateMatrix();local=true}

 // ---- What each kind of ground and leaf looks like in spring, summer, autumn and winter
 const S4=(...r)=>r
 const earth=[
  /* 0 low sand */S4(0xd8bd90,0xdcc294,0xceb385,0xc6bba6),/* 1 sand   */S4(0xe0c496,0xe5ca9b,0xd6bb8b,0xcfc4ae),/* 2 dunes  */S4(0xb3b867,0xa8b25d,0xc3a55a,0xb1a888),/* 3 meadow */S4(0x93bd5a,0x82af50,0xae9f50,0x9aa484),
  /* 4 marsh   */S4(0x8fa350,0x7f9c4b,0xb08f50,0x9f9674),/* 5 woods  */S4(0x5f8f4e,0x548548,0x8b7a43,0x6f7f68),/* 6 field  */S4(0xa9c860,0xdcc468,0xc59b54,0xb3a98c),/* 7 field  */S4(0x9cbc58,0xb8c45c,0xab8a4c,0x9a9379),
  /* 8 plough  */S4(0xb99b62,0x9cba58,0xcfae5e,0xa39982),/* 9 old concrete */S4(0xb5b1a2,0xbab6a6,0xb0aa99,0xaaa89f),/* 10 rock */S4(0x8c9096,0x8c9096,0x8c9096,0x8c9096),/* 11 paving */S4(0xd6c7a0,0xdccda5,0xcfc09a,0xc6bea8),
  /* 12 flowers */S4(0xf6d25c,0xf0a05c,0xc98a4a,0xa39a80)]
 const tones=[
  /* 0 tuft    */S4(0xa3ad5a,0x97a752,0xb99146,0xa49c7b),/* 1 grass  */S4(0x7da84e,0x6d9b46,0x978a42,0x8b977a),
  /* 2 pine    */S4(0x2f6b55,0x2c664f,0x2f604c,0x3a665a),S4(0x3d7d58,0x387a52,0x3f7049,0x4b7565),S4(0x569256,0x4f8c4c,0x5b8449,0x66897a),
  /* 5 round   */S4(0x6fae4f,0x4f9248,0xc7652f,0x8b8070),S4(0x86c25a,0x64a550,0xe08a36,0x9a8f7c),S4(0xf2b9c0,0x79b757,0xf0ab44,0xa89d88),
  /* 8 reeds   */S4(0xb7b25a,0xa5ad53,0xd3a14c,0xc2b48b)]
 const kinds=[]
 let stem=0 // the height a plant stands on, so wind can lean it from the foot
 const grown=(x,y,z,w,h,d,t,ry=0,rz=0)=>{const was=b;b=soil;kinds[b.count]=t;foot[b.count]=stem+100;box(x,y,z,w,h,d,tones[t][1],ry,rz);b=was}
 const wood=0x85614a,iron=0x596674,ink=0x263745,cream=0xfff1cb,white=0xfff9e6,red=0xc9462e,rust=0xa35035,gold=0xffc658,glass=0x3b6d84,coral=0xe07856,teal=0x3f8f92,grey=0xa9a99c,road=0x59626e,plank=0xb58a5e

 function pine(x,z,h,y=ground(x,z).h){
  stem=y+h*.25
  const was=b;b=build;box(x,y+h*.2,z,.12*h**.7,h*.42,.12*h**.7,0x6e4a38);b=was
  for(let i=0;i<3;i++){const w=h*(.5-.125*i);grown(x,y+h*(.38+.24*i),z,w,h*.3,w,2+i,(i&1)*.3)}
 }
 function round(x,z,h,y=ground(x,z).h){
  stem=y+h*.25
  const was=b;b=build;box(x,y+h*.22,z,.16*h**.6,h*.46,.16*h**.6,0x74503c);b=was
  const w=h*.72;grown(x,y+h*.56,z,w,h*.42,w*.94,5);grown(x+w*.16,y+h*.83,z+w*.1,w*.66,h*.27,w*.64,6);grown(x-w*.22,y+h*.72,z+w*.3,w*.42,h*.26,w*.4,h>4&&rand()<.22?7:6)
 }
 const bush=(x,z,s,y=ground(x,z).h,t=5)=>{stem=y;grown(x,y+s*.36,z,s,s*.74,s*.9,t);grown(x+s*.2,y+s*.72,z,s*.5,s*.3,s*.5,t+1)}
 const tuft=(x,z,y,t,n=3,s=1)=>{stem=y;for(let j=0;j<n;j++)grown(x+(rand()-.5)*1.1,y+.26*s,z+(rand()-.5)*1.1,.17*s,(.4+rand()*.5)*s,.17*s,t,0,(rand()-.5)*.5)}

 // ---- The ground: one smooth sheet from the sea bed to the hills, fine near the island and coarse far away.
 // What grows where is read from a small picture, so sand, grass and fields meet in clean pixels.
 const near=[-131,78,-128,86],sheets=[]
 async function sheet(x0,x1,z0,z1,step,texel,hole,drop){
  const nx=Math.round((x1-x0)/step)+1,nz=Math.round((z1-z0)/step)+1,pos=new Float32Array(nx*nz*3),idx=[]
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+i*step,z=z0+j*step,g=ground(x,z),e=(j*nx+i)*3;pos[e]=x;pos[e+1]=(g.isle<.8?min(g.h,-1.6):g.h)-drop;pos[e+2]=z}
  for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,q=a+1,c=a+nx,d=c+1;if(max(pos[a*3+1],pos[q*3+1],pos[c*3+1],pos[d*3+1])<-1.45)continue;const x=pos[a*3],z=pos[a*3+2];if(hole&&x>hole[0]&&x+step<hole[1]&&z>hole[2]&&z+step<hole[3])continue;idx.push(a,c,q,q,c,d)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals()
  const w=Math.ceil((x1-x0)/texel),h=Math.ceil((z1-z0)/texel),px=new Uint8Array(w*h*4);for(let j=0;j<h;j++){if(j%90===0)await breathe();for(let i=0;i<w;i++)px[(j*w+i)*4]=ground(x0+(i+.5)*texel,z0+(j+.5)*texel).k*20}
  const tex=new T.DataTexture(px,w,h);tex.needsUpdate=true
  sheets.push([new T.Mesh(geo,groundMat),{value:tex},{value:new T.Vector4(x0,z0,w*texel,h*texel)}])
 }
 await sheet(...near,1.7,.5,null,0);await sheet(-270,200.1,-262,180,5.1,1.7,[near[0]+6,near[1]-6,near[2]+6,near[3]-6],.12)

 // What stands on it, square by square
 function plant(X,Z,s){
  const g=ground(X,Z),{h,k,head,old,m}=g;if(h<-.3||g.isle<1.5)return
  const q=rand()
  if(s>2){if(k===5||h>9&&q<.7)for(let j=0;j<2;j++){const x=X+(rand()-.5)*s,z=Z+(rand()-.5)*s;pine(x,z,4+rand()*4.5)}else if(k===3&&q<.22)round(X,Z,3.5+rand()*3);return}
  if(old<2.5||hypot(X-POND.x,Z-POND.z)<6||hypot(X+13,Z+91)<3||X>-23&&X<13&&abs(Z+80)<3.4||X<13&&abs(Z-track(X))<2.4)return
  if(k===2){if(q<.66)tuft(X,Z,h-.05,q<.3?8:0,q<.2?4:3)}
  else if(k===4){if(q<.42)tuft(X,Z,h,q<.2?0:8,2,.95)}
  else if(k===5){if(q<.62)(q<.12?round:pine)(X+(rand()-.5),Z+(rand()-.5),2.6+rand()*4.2)}
  else if(k===3&&head<1){if(q<.045)round(X,Z,2.4+rand()*3);else if(q<.09)bush(X,Z,.8+rand()*.8);else if(q<.26)tuft(X,Z,h,1,2,.7)}
  else if(k===1&&m<16){if(q<.03){const was=b;b=build;const r=.3+rand()*.6;box(X,h+r*.2,Z,r,r*.8,r*.9,pick([0x8f938f,0xa5a294,0x7b838a]),rand()*3);b=was}else if(q<.13)tuft(X,Z,h,q<.08?0:8,3,.85)}
 }
 for(let X=near[0];X<near[1];X+=1.7)for(let Z=near[2];Z<near[3];Z+=1.7)plant(X+.85,Z+.85,1.7)
 for(let X=-270;X<200;X+=5.1)for(let Z=-262;Z<180;Z+=5.1){const x=X+2.55,z=Z+2.55;if(x>near[0]&&x<near[1]&&z>near[2]&&z<near[3]||hypot(x,z)>262)continue;plant(x,z,5.1)}
 b=build

 // ---- Things people built
 const flames=[],wheels=[],pumps=[],flags=[],fires=[]
 const lamp=(x,y,z,k=.2,w=.5,h=.6,d=.3,c=gold)=>flames.push([x,y,z,k+rand()*.16,w,h,d,c])
 const pool=(x,y,z,w,d,c=0xffc475)=>{const was=b;b=pools;box(x,y,z,w,.05,d,c);b=was}
 function post(x,z,y,k=.12,h=3){box(x,y+h/2,z,.16,h,.16,ink);box(x,y+h,z,.5,.2,.5,ink);lamp(x,y+h-.26,z,k,.62,.44,.62);pool(x,y+.06,z,3.1,3.1);pool(x,y+.09,z,1.9,1.9)}
 const walls=[0xf3dfb6,0xe9b795,0xa9c9bd,0xf6ead0,0xe8cf86,0xb9c7d3],roofs=[0xc4523a,0x2f6f7c,0xb3663f,0x4b5b73,0x8c4a3c]
 const deep=c=>new T.Color(c).multiplyScalar(.78).getHex()
 function house(x,z,w,h,wall,roof,turn=false,y=.5){
  const d=w*.86,A=(a,b1,c,e,f,g,q)=>turn?box(x+c,y+b1,z+a,g,f,e,q):box(x+a,y+b1,z+c,e,f,g,q)
  A(0,.12,0,w+.5,.3,d+.5,0xa8a391);A(0,h/2,0,w,h,d,wall)
  for(const s of [-1,1]){A(s*w*.46,h/2,d*.5,.22,h,.12,white);A(s*w*.24,h*.62,d*.51,w*.26,h*.3,.1,white);A(s*w*.24,h*.62,d*.53,w*.2,h*.23,.12,glass);turn?lamp(x+d*.55,y+h*.62,z+s*w*.24,.2,.12,h*.27,w*.23):lamp(x+s*w*.24,y+h*.62,z+d*.55,.2,w*.23,h*.27,.12)
   if(h>3.1&&!turn){box(x+s*w*.24,y+h*.24,z+d*.52,w*.22,h*.2,.12,glass);lamp(x+s*w*.24,y+h*.24,z+d*.55,.26,w*.2,h*.18,.12)}}
  A(0,h*.27,d*.52,w*.2,h*.52,.14,pick([red,teal,wood]));{const g=.24+hash(x|0,z|0)*.2;turn?lamp(x+d*.56,y+h*.62,z,g,.12,.34,w*.2):lamp(x,y+h*.60,z+d*.56,g,w*.2,.34,.12);turn?pool(x+d*.9,y+.07,z,2,w*.8):pool(x,y+.07,z+d*.95,w*.8,2)}A(0,h*.6,d*.62,w*.34,.12,.7,roof)
  // The side you see in the isometric view gets windows too
  for(const s of [-1,1]){const u=turn?[x+s*w*.0+s*d*.0,0]:0;if(!turn){box(x+w*.51,y+h*.62,z+s*d*.24,.1,h*.28,d*.24,white);box(x+w*.525,y+h*.62,z+s*d*.24,.1,h*.21,d*.18,glass);lamp(x+w*.54,y+h*.62,z+s*d*.24,.24,.1,h*.26,d*.22);if(h>3.1)lamp(x+w*.52,y+h*.24,z+s*d*.24,.3,.1,h*.18,d*.18)}else{box(x+s*d*.24,y+h*.62,z+w*.51,d*.24,h*.28,.1,white);box(x+s*d*.24,y+h*.62,z+w*.525,d*.18,h*.21,.1,glass);lamp(x+s*d*.24,y+h*.62,z+w*.54,.24,d*.17,h*.2,.1)}}
  const n=5;for(let j=0;j<n;j++)A(0,h+.16+j*.36,0,w+.7,.4,(d+.9)*(1-j/n*.92),j===n-1?deep(roof):roof)
  A(w*.28,h+1.3,-d*.2,.5,1.5,.5,0xb06a50)
 }
 const clearOf=(x,z)=>{const g=ground(x,z);return g.head>0&&g.m>8.5}
 let n=0
 for(const [z,x0,x1] of [[-46,-106,-74],[-55,-110,-70],[-65,-110,-72],[-74,-106,-80]])for(let x=x0;x<=x1;x+=7.4){const X=x+(rand()-.5)*1.4;if(abs(x+99)<3.6||!clearOf(X,z)||!clearOf(X+3,z+2))continue
  n++;if(n===5||n===13)continue
  house(X,z,3.9+rand()*1.3,2.4+rand()*1.3+(n%4===1?1.5:0),walls[n%6],roofs[(n*3)%5],false)
  bush(X-3.1,z+1.6,.9,.5);if(rand()<.7)round(X+3.2,z-1.2,2.4+rand()*1.6,.5);if(rand()<.5)for(let j=0;j<5;j++)box(X-2+j*1,.85,z+3.1,.14,.7,.1,white),j<4&&box(X-1.5+j,1,z+3.1,1,.1,.08,white)}
 // Streets
 const street=(x,z,w,d)=>{box(x,.5,z,w,.12,d,road);const long=w>d,l=max(w,d);for(let j=0;j<l/3.4;j++)long?box(x-w/2+1.7+j*3.4,.575,z,1.2,.04,.13,0xf4dfa0):box(x,.575,z-d/2+1.7+j*3.4,.13,.04,1.2,0xf4dfa0)}
 street(-99,-45,3.4,54);street(-90,-50.6,38,2.8);street(-91,-70,30,2.6)
 for(const z of [-24,-34,-44,-54,-64])post(-96.7,z,.5);for(const x of [-88,-80,-73])post(x,-48.7,.5)
 // The hotel, the diner and the water tower
 {const X=-79,Z=-56,y=.5;box(X,y+4,Z,7.2,8,5,0xf6ead0);box(X,y+8.2,Z,7.8,.5,5.6,coral);box(X,y+8.9,Z,4,1.1,3,0xf3dfb6)
  for(let f=0;f<3;f++){box(X,y+1.4+f*2.4,Z+2.7,6.6,.14,.7,white);for(let j=0;j<4;j++){box(X-2.4+j*1.6,y+2.2+f*2.4,Z+2.52,.9,1.2,.1,glass);lamp(X-2.4+j*1.6,y+2.2+f*2.4,Z+2.6,.16+(j*7+f*3)%5*.09,.8,1.05,.1);if(f<3)box(X+3.62,y+2.2+f*2.4,Z-1.6+j*1.1,.1,1.2,.6,glass),lamp(X+3.68,y+2.2+f*2.4,Z-1.6+j*1.1,.2+(j*5+f)%4*.12,.1,1.05,.5)}}
  for(let j=0;j<5;j++){box(X-2.8+j*1.4,y+10.2,Z+1.4,1,1.2,.24,j%2?coral:teal);lamp(X-2.8+j*1.4,y+10.2,Z+1.56,.1,.7,.8,.1,j%2?0xff9a6a:0x7fe0d6)}}
 {const X=-107,Z=-60,y=.5;for(const a of [-1,1])for(const c of [-1,1])beam(X+a*1.7,y,Z+c*1.7,X+a*1.2,y+9,Z+c*1.2,.34,iron);for(let j=0;j<3;j++)box(X,y+3+j*2.6,Z,3.2,.16,3.2,iron);box(X,y+11,Z,5.4,3.4,5.4,0xf3efe0);box(X,y+11,Z,5.5,.9,5.5,coral);box(X,y+13,Z,4.2,.8,4.2,0xf3efe0);box(X,y+13.8,Z,2.2,.8,2.2,coral);lamp(X,y+14.6,Z,.1,.5,.5,.5,0xff5a3c)}
 // Promenade, pier and the big wheel
 for(let a=-1.5;a<.72;a+=.085){let r=20;while(ground(-88+cos(a+PI/2)*-r,-57+sin(a+PI/2)*r).m>3.2&&r<40)r+=.5;const x=-88-cos(a+PI/2)*r,z=-57+sin(a+PI/2)*r;if(z<-60||x<-103)continue;if(((a*100|0)%5)===0)post(x,z,.45,.1,2.6)}
 const pierZ=-49,W0=-41
 for(let j=0;j<18;j++){const x=-66.5+j*1.5;box(x,.72,pierZ,1.46,.24,5.2,j%2?plank:0xa67d54);if(j%2===0)for(const s of [-1,1]){box(x,-1,pierZ+s*2.2,.4,3.4,.4,wood);box(x,1.25,pierZ+s*2.5,.14,1,.14,white)}for(const s of [-1,1])box(x,1.65,pierZ+s*2.5,1.5,.1,.1,white);if(j%4===2)for(const s of [-1,1])lamp(x,2.1,pierZ+s*2.5,.08,.36,.36,.36)}
 box(W0,.72,pierZ,7,.26,11,plank);for(const s of [-1,1])for(const u of [-1,1]){box(W0+u*2.8,-1,pierZ+s*4.8,.45,3.6,.45,wood);box(W0+u*3.3,1.3,pierZ+s*5.2,.14,1,.14,white)}for(const s of [-1,1])box(W0,1.7,pierZ+s*5.3,7,.1,.1,white)
 for(const s of [-1,1]){beam(W0-2.6,.8,pierZ+s*1.1,W0,8.3,pierZ+s*.9,.34,white);beam(W0+2.6,.8,pierZ+s*1.1,W0,8.3,pierZ+s*.9,.34,white)}
 wheels.push([W0,8.3,pierZ,6.2])
 box(-60,1.8,pierZ-1.4,2,2,2.2,0xf6ead0);for(let j=0;j<5;j++)box(-60.9+j*.45,2.95,pierZ-1.1,.46,.2,3,j%2?white:red);box(-54,1.6,pierZ+1.2,1.9,1.7,1.8,teal);box(-54,2.6,pierZ+1.2,2.3,.3,2.2,white);lamp(-60,1.9,pierZ-.25,.1,1.4,.8,.1);lamp(-54,1.7,pierZ+2.15,.1,1.2,.7,.1)
 // Parasols, towels and a lifeguard hut on the town beach
 for(let j=0;j<26;j++){const a=-1.35+j*.083,r0=rand()*2;let r=20;while(ground(-88-cos(a+PI/2)*r,-57+sin(a+PI/2)*r).m>1.8-r0*.5&&r<44)r+=.4;const x=-88-cos(a+PI/2)*r,z=-57+sin(a+PI/2)*r,y=ground(x,z).h;if(abs(z-pierZ)<4&&x>-70||z<-62||j%3===1)continue;b=camp;const c=pick([coral,teal,gold,0x4f7fd0]);if(j%2){box(x,y+.8,z,.1,1.6,.1,white);box(x,y+1.6,z,1.7,.16,1.7,c);box(x,y+1.76,z,1,.16,1,white)}else box(x,y+.06,z,.7,.1,1.4,c);b=build}
 // Causeway: road on piles, lamps, and the railway beside it
 for(let j=0;j<24;j++){const x=-52.4-j*1.9;box(x,-.03,-16.85,1.92,.24,5.6,j%2?0x6a7480:0x646e7a);for(const s of [-1,1]){box(x,.34,-16.85+s*2.72,1.92,.5,.2,0xd9d4c2);if(j%3===1){box(x,-1.6,-16.85+s*1.9,.9,3,.9,0xa7a290);box(x,-.32,-16.85+s*1.9,1.4,.4,1.4,0x8f8b7c)}}if(j%2)box(x,.1,-16.85,1,.04,.14,0xffe08a);if(j%4===1){const q=j%8===1;post(x,q?-14.1:-19.6,.3,.08+j*.004,3.2);pool(x,.36,-16.85+(q?.7:-.7),5,4.2)}}
 for(let j=0;j<44;j++){const x=-97.5-j*1.9;box(x,.16,-16.85,1.92,.14,5.2,road);if(j%2)box(x,.25,-16.85,1,.04,.14,0xffe08a);if(j%5===2){post(x,j%10===2?-13.9:-19.8,.3,.12+j*.003,3.2);pool(x,.36,-16.85,4.6,4.2)}}
 const railZ=-22.2
 for(let j=0;j<58;j++){const x=-54-j*1.9,over=ground(x,railZ).h<0;box(x,.02,railZ,1.92,over?.34:.3,2.3,over?0x8a6c50:0xa39b88);box(x,.24,railZ,.5,.1,1.9,wood);if(over&&j%2)for(const s of [-1,1])box(x,-1.6,railZ+s*.8,.4,3.2,.4,wood);for(const s of [-1,1])box(x,.34,railZ+s*.55,1.92,.12,.13,0xb9c1c6)}
 box(-55.5,.1,-25.4,9,.7,3.4,0xb7b3a3);box(-55.5,.5,-25.4,8.6,.12,3,0xcbc4ae);for(const x of [-58.8,-52.2])box(x,1.8,-26,.24,2.6,.24,iron);box(-55.5,3.2,-25.8,8.4,.26,2.8,0x2f6f7c);for(let j=0;j<3;j++)box(-57.6+j*2,1,-25.8,1.2,1,1.2,pick([0xd89a4a,0x8a6c50,teal]));lamp(-55.5,2.95,-25.4,.1,4,.14,.5)
 box(-93.4,1.5,-12.6,2.6,2.4,2.4,0xf3efe0);box(-93.4,2.9,-12.6,3.1,.4,2.9,coral);lamp(-93.4,1.7,-11.35,.1,1.6,.8,.1) // toll hut
 // The lighthouse on its point
 const LT={x:55,z:-59}
 {const y=ground(LT.x,LT.z).h,g=0;for(let j=0;j<26;j++){const a=j*2.4,r=3.4+rand()*4.6,X=LT.x+cos(a)*r,Z=LT.z+sin(a)*r*.9,s=.9+rand()*1.05,h=ground(X,Z).h,k=pick([0x858b92,0x9a9d9b,0x8a9098,0xa9a79c]),t=rand()*3;box(X,h+s*.1,Z,s*1.3,s*.8,s,k,t);box(X+s*.12,h+s*.55,Z-s*.1,s*.8,s*.4,s*.62,0xb4b3a6,t+.4)}
  box(LT.x,.5,LT.z,6.6,1.6,6.2,0x9a9d9b);box(LT.x,1.35,LT.z,5.8,.3,5.4,0xc0bcab)
  for(let j=0;j<7;j++){const w=3-j*.2;box(LT.x,2.4+j*1.7,LT.z,w,1.72,w,j%2?red:white);if(j%2===0&&j){box(LT.x+.2,2.6+j*1.7,LT.z+w/2+.03,.5,.7,.08,ink);lamp(LT.x+.2,2.6+j*1.7,LT.z+w/2+.08,.2,.4,.6,.06)}}
  box(LT.x,14.1,LT.z,3,.3,3,ink);for(const a of [-1,1])for(const c of [-1,1])box(LT.x+a*1.3,14.6,LT.z+c*1.3,.12,.8,.12,white);box(LT.x,15,LT.z,1.5,1.5,1.5,glass);lamp(LT.x,15,LT.z,-.1,1.3,1.2,1.3,0xfff0b0);box(LT.x,16,LT.z,2.1,.4,2.1,red);box(LT.x,16.4,LT.z,1.1,.4,1.1,red);box(LT.x,17,LT.z,.14,1,.14,ink)
  box(LT.x-4.6,2.2,LT.z+.6,3.6,2.4,3,white);for(let j=0;j<4;j++)box(LT.x-4.6,3.5+j*.32,LT.z+.6,4.1,.34,3.6*(1-j*.24),red);box(LT.x-4.6,2.3,LT.z+2.13,.8,.9,.1,glass);lamp(LT.x-4.6,2.3,LT.z+2.2,.14,.7,.8,.08);box(LT.x-3.4,1.9,LT.z+2.13,.7,1.6,.1,teal)
  for(let j=0;j<9;j++)box(LT.x-1.5-j*.9,.5+.04*j,LT.z+4.6+j*.35,.9,.16,1.2,plank)}
 // The first launch pad, given back to the grass
 {const {x,z}=OLD,y=1.05
  for(let j=0;j<7;j++)box(x-10+j*3.4+(rand()-.5),y+.03,z+(rand()-.5)*4,.2,.08,8+rand()*10,0x7c7a6e,rand()*.6-.3)
  for(let j=0;j<18;j++){const a=j*tau/18;if(j%5!==3)box(x+2+sin(a)*6.4,y+.05,z+cos(a)*6.4,1.8,.08,.4,0xd8a88a,a)}
  box(x+2,y-.1,z,4.6,.5,4.6,0x9a968a);box(x+2,y+.15,z,3.2,.2,3.2,0x48696a);for(const s of [-1,1])for(const c of [-1,1])box(x+2+s*2,y+.8,z+c*2,.7,1.8,.7,0x8f8b7c)
  // A gantry that lost its top
  const gx=x-3.6,gz=z-1,H=[13,10.4,11.6,8];let q=0;for(const a of [-1,1])for(const c of [-1,1]){const h=H[q++];box(gx+a*1.5,y+h/2,gz+c*1.5,.36,h,.36,q%2?rust:0x8c4a3c)}
  for(let j=0;j<4;j++){for(const c of [-1,1]){beam(gx-1.5,y+j*2.6,gz+c*1.5,gx+1.5,y+j*2.6+2.6,gz+c*1.5,.2,0x8c4a3c);if(j<3)beam(gx+c*1.5,y+j*2.6+2.6,gz-1.5,gx+c*1.5,y+j*2.6,gz+1.5,.2,rust)}box(gx,y+j*2.6+2.6,gz,3.3,.18,3.3,j%2?rust:0x74503c)}
  beam(gx+1.4,y+7.8,gz,gx+5,y+6.9,gz+.4,.5,rust);beam(gx+4.8,y+7,gz+.4,gx+5.4,y+4.4,gz+.5,.16,0x74503c)
  for(let j=0;j<16;j++)grown(gx+(j%2?1.62:-1.2+rand()*2),y+.6+rand()*7,gz+(j%2?rand()*3-1.5:1.66),.5+rand()*.7,1+rand()*1.8,.3,2+j%3)
  for(let j=0;j<62;j++){const X=x-13+rand()*26,Z=z-11+rand()*22,e=max(abs(X-x)/13,abs(Z-z)/11);if(rand()>e*1.3)continue;rand()<.3?bush(X,Z,.7+rand()*1.1,y):tuft(X,Z,y,rand()<.5?1:8,4)}
  for(let j=0;j<9;j++)grown(x-11+rand()*22,y+.02,z-9+rand()*18,1.4+rand()*2.4,.1,1+rand()*2,1)
  box(x+9.4,y+1,z+6.4,2.4,1.5,4.6,0xb9a05c,.24);box(x+9.4,y+1.9,z+6.4,2.1,.5,3.6,0xd2c8ac,.24);box(x+9.2,y+1.2,z+8.6,2,.6,.2,ink,.24)
  for(let j=0;j<12;j++){box(x-14.4,y+.5,z-10+j*1.8,.14,1.3,.14,0x8f938f);if(j%4!==2)box(x-14.4,y+.8,z-9.1+j*1.8,.07,.8,1.7,0xa9aca6)}
  for(let j=0;j<16;j++)pine(x-20+rand()*8,z-14+rand()*26,2.5+rand()*4),j<9&&pine(x-14+j*3.4,z-16-rand()*5,3+rand()*4)}
 // A pond, a wind pump, a fence and a few bales in the open field
 {const px=POND.x,pz=POND.z,py=ground(px,pz).h;for(let i=-4;i<=4;i++)for(let j=-3;j<=3;j++)if((i/4.4)**2+(j/3.3)**2<1)box(px+i*.8,py+.05,pz+j*.8,.82,.24,.82,(i+j)%3?0x58a6b4:0x74bcc0);for(let j=0;j<11;j++){const a=j*.62;tuft(px+cos(a)*3.9,pz+sin(a)*2.9,py,j%2?8:0,3,1.1)}
  const wx=-13,wz=-91,wy=ground(wx,wz).h;for(const u of [-1,1])for(const v of [-1,1])beam(wx+u*.9,wy,wz+v*.9,wx+u*.2,wy+6.4,wz+v*.2,.16,iron);for(let j=0;j<3;j++)box(wx,wy+1.4+j*1.7,wz,1.7-j*.45,.1,1.7-j*.45,iron);box(wx+1.9,wy+.5,wz+.6,1.6,1,1.6,0x9a7350);box(wx+1.9,wy+.98,wz+.6,1.3,.1,1.3,0x58a6b4);pumps.push([wx,wy+6.7,wz+.3])
  for(let j=0;j<11;j++){const x=-21+j*2.1,z=-78.5-.5*sin(j*.7),y=ground(x,z).h;box(x,y+.5,z,.16,1.1,.16,wood);if(j<10&&j!==5)for(const h of [.42,.82])box(x+1.05,y+h,z,2.1,.1,.1,0x9a7350)}
  for(const [x,z] of [[-7,-80.6],[5,-82.4],[-17,-84],[9,-93]]){const y=ground(x,z).h;box(x,y+.55,z,1.5,1.1,1.3,0xdcb65a);box(x,y+1.1,z,1.1,.3,1.3,0xe8c56c);box(x-.76,y+.55,z,.06,.7,.8,0xb98f42)}}
 // Boardwalk over the marsh to a bird hide
 for(let j=0;j<18;j++){const x=-20+j*1.35,z=-61.5+j*.8+1.5*sin(j*.6);box(x,.46,z,1.4,.16,1.5,j%2?plank:0xa67d54,-.5);if(j%2)box(x,-.3,z,.2,1.6,.2,wood);box(x+.3,.95,z-.7,.12,.9,.12,wood)}
 box(4.8,1.6,-46.2,3,2,2.4,0x9a7350);box(4.8,2.9,-46.2,3.6,.4,3,0x6f8f55);box(4.8,1.9,-44.95,2.2,.4,.1,ink);for(const s of [-1,1])box(4.8+s*1.2,.2,-46.2,.3,1.6,.3,wood)
 // The camping spit
  for(let i=0;i<13;i++){const x=-86+i*6.6+(rand()-.5)*2,z=spitLine(x)-1.4+(i%2)*2.4,g=ground(x,z);if(g.s<2)continue;
  const c=pick([0xf6ead0,0xa9c9bd,0xe9b795,0xd9e2e6]),y=g.h-.05
  if(i%3!==1){box(x,y+.35,z,3.6,.3,1.7,ink);box(x,y+1.15,z,3.7,1.5,1.7,c);box(x,y+.85,z,3.74,.34,1.74,pick([coral,teal,gold]));box(x,y+2,z,3.4,.24,1.5,white);for(const s of [-.9,.4])box(x+s,y+1.45,z+.87,.8,.5,.06,glass),lamp(x+s,y+1.45,z+.92,.12+rand()*.3,.7,.4,.05);for(const s of [-1.1,1.1])box(x+s,y+.3,z+.8,.6,.6,.24,K0());if(i%2)b=camp,box(x+.2,y+1.95,z-1.7,2.6,.12,1.9,pick([red,gold,teal])),box(x-1,y+1,z-2.5,.1,1.9,.1,white),box(x+1.4,y+1,z-2.5,.1,1.9,.1,white),b=build}
  else{b=camp;const t=pick([0xe07856,0x3f8f92,0xffc658,0x4f7fd0]);for(let j=0;j<4;j++)box(x,y+.24+j*.4,z,2.4,.42,2.3*(1-j*.25),j%2?t:deep(t));lamp(x+1.22,y+.5,z,.16,.05,.7,.6);flames.at(-1).tent=true;b=build}
  if(i%3===0){fires.push([x+2.9,ground(x+2.9,z-2).h,z-2]);for(let j=0;j<6;j++)box(x+2.9+cos(j)*.7,ground(x+2.9,z-2).h+.1,z-2+sin(j)*.7,.4,.3,.4,0x8f938f)}
  bush(x+2.4,z+1.8,.9)}
 function K0(){return ink} 
 {const x=-6,z=spitLine(-6);box(x,1.9,z,2.8,.3,2.8,plank);for(const a of [-1,1])for(const c of [-1,1])box(x+a*1.1,.8,z+c*1.1,.26,2.6,.26,wood);box(x,2.9,z,2.2,1.6,2,white);box(x,3.9,z,2.8,.34,2.6,red);box(x,3,z-1.04,1.5,.8,.08,glass);flags.push([x+1.6,5.6,z,red]);box(x+1.6,4.2,z,.12,3,.12,white)}
 for(const x of [-60,-30]){const z=spitLine(x)+.4,y=ground(x,z).h;box(x,y+2.2,z,.14,4.4,.14,white);flags.push([x,y+4.2,z,gold])}
 // Farms and barns inland, a radio mast on the hill
 for(const [x,z] of [[-46,-96],[-24,-112],[-8,-104],[-118,-28],[-122,8],[-114,28],[-62,-104]]){const g=ground(x,z),y=g.h;if(g.m<14)continue;box(x,y+1.4,z,4.6,2.8,3.6,0xb8442f);for(let j=0;j<4;j++)box(x,y+2.9+j*.4,z,5,.42,4.2*(1-j*.22),0xe5dcc6);box(x,y+.95,z+1.84,1.5,1.9,.08,white);box(x+3.6,y+2.4,z-.6,1.7,4.8,1.7,0xcfd6d8);box(x+3.6,y+5,z-.6,1.3,.5,1.3,0x8fa0a8);lamp(x-1.5,y+1.7,z+1.86,.2,.7,.7,.06);for(let j=0;j<3;j++)box(x-4-j*1.4,y+.45,z+2.4,1.1,.9,1.1,0xe2b355)}
 // Rocks along the open shore
 for(let j=0;j<90;j++){const x=36+rand()*34,z=-58-rand()*44,g=ground(x,z);if(g.h<-.9||g.h>.2)continue;const s=.6+rand()*1.05,k=pick([0x858b92,0x9a9d9b,0x8a9098,0xa9a79c]),t=rand()*3;box(x,g.h+s*.12,z,s*1.3,s*.8,s,k,t);box(x+s*.12,g.h+s*.56,z-s*.1,s*.8,s*.36,s*.62,0xb4b3a6,t+.4)}

 // Snow comes from the shared material. The block haze and the engine light are chained behind it.
 const dressed=settle(T,land,mat,{bare:'0.'}),snowy=new Set(land.children.map(m=>m.material).filter(m=>m!==mat&&m!==lit&&m!==beamMat))
 for(const g of snowy){const snow=g.onBeforeCompile;g.onBeforeCompile=s=>{snow(s);drifts(s);shape(s)};g.customProgramCacheKey=()=>'tm-snow'}
 const stand={isInstancedMesh:true,material:groundMat,count:999},whitened=settle(T,{children:[stand]},groundMat,{bare:'0.'})
 const uTone={value:earth.map(c=>new T.Color(c[0]))}
 for(const [mesh,uKind,uSpan] of sheets){
  const g=stand.material.clone(),snow=stand.material.onBeforeCompile;g.onBeforeCompile=s=>{snow(s);drifts(s);shape(s,true,true);Object.assign(s.uniforms,{uKind,uSpan,uTone})};g.customProgramCacheKey=()=>'tm-ground';mesh.material=g;land.add(mesh)}
 for(const m of [soil,build,pools,camp]){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}

 // ---- One sea
 const SIDE=480,TX=384,bytes=new Uint8Array(TX*TX*4)
 for(let j=0;j<TX;j++){if(j%130===0)await breathe();for(let i=0;i<TX;i++){const g=ground((i+.5)/TX*SIDE-SIDE/2,(j+.5)/TX*SIDE-SIDE/2),e=(j*TX+i)*4;bytes[e]=sat((g.h+7)/8.5)*255;bytes[e+1]=g.open*255;bytes[e+2]=sat(-g.m/60)*255;bytes[e+3]=255}}
 const map=new T.DataTexture(bytes,TX,TX);map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
 const water=new T.Mesh(new T.PlaneGeometry(2400,2400).rotateX(-PI/2),new T.ShaderMaterial({uniforms:{...sky,uMap:{value:map}},vertexShader:`varying vec3 vW;varying float vD;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 v=viewMatrix*w;vD=-v.z;gl_Position=projectionMatrix*v;}`,fragmentShader:SEA}))
 water.frustumCulled=false;scene.add(water)

 // The lighthouse beam: two long wedges that fade in steps, away from the lamp and out to the sides
 const ray=(()=>{const L=104,pos=[],u=[],g=new T.BufferGeometry();for(const s of [1,-1])for(const up of [0,1]){const a=[s*1.2,.5],c=[s*L,9];const P=(q,k,v)=>{pos.push(q[0],up?q[1]*k:0,up?0:q[1]*k);u.push(up,k)};P(a,-1,0);P(c,-1,1);P(c,1,1);P(a,-1,0);P(c,1,1);P(a,1,0)}
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2))
  const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uRay:{value:0},uPersp:sky.uPersp},vertexShader:'varying vec2 vU;varying float vL;void main(){vU=vec2(uv.x,position.y+position.z);vL=abs(position.x);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 vU;varying float vL;uniform float uRay,uPersp;void main(){if(vU.x>.5&&uPersp<.5)discard;float w=mix(.5,9.,clamp((vL-1.2)/102.8,0.,1.)),s=floor(sqrt(vL/104.)*16.)/16.,e=abs(vU.y)/w*(1.+1.5*s*s*s)/sqrt(max(.001,1.-vL/96.)),k=e<.42?1.:e<.72?.58:.26;if(e>1.)discard;float a=.46*pow(max(0.,.96-s),2.1)*k*uRay;if(a<.012)discard;gl_FragColor=vec4(1.,.90,.66,a);}`}))
  m.position.set(LT.x,15,LT.z);m.frustumCulled=false;m.renderOrder=5;m.visible=false;land.add(m);return m})()

 // ---- Life. Everything below is drawn again each frame.
 const boats=[
  {name:'Marlin',kind:'Fishing boat',hx:86,hz:38,a:8,b:13,w:.021,p:0,c:0xc9462e,s:1.15,lee:[4,43.6],by:[74,62]},
  {name:'Skua',kind:'Sailing boat',hx:34,hz:67,a:18,b:6,w:.03,p:2,c:0xfff9e6,s:1.1,sail:0xf6ead0,lee:[-15,43.8],by:[26,48]},
  {name:'Sandpiper',kind:'Fishing boat',hx:90,hz:-4,a:7,b:12,w:-.024,p:1,c:0x2f6f7c,s:1.1,lee:[62,-22]},
  {name:'Little Auk',kind:'Sailing boat',hx:-71,hz:13,a:6,b:14,w:.026,p:4,c:0xffc658,s:.95,sail:0xf2a35e,lee:[-66,2]},
  {name:'Curlew',kind:'Tour boat',hx:-30,hz:45.4,a:14,b:.7,w:.028,p:3,c:0x4f7fd0,s:1.35,tour:true,lee:[-50,44.6]},
  {name:'Ostrava',kind:'Container ship',hx:0,hz:128,w:2.3,p:120,c:0x2b3d58,s:3.2,ship:true},
  {name:'Stray boat',kind:'Out of place',stray:true,c:0xe08a36,s:1}].map(o=>({...o,x:0,z:0,yaw:0,away:0,shelter:0,seen:false,visible:!o.stray}))
 function boat(o,t,sea,still,k){
  const l=o.s,bob=still?0:.1*sin(t*1.3+o.hx)*(1+k*2),roll=still?0:.05*sin(t*1.1+o.hz)*(1+k*2)
  pose(o.x,sea+.1*l+bob,o.z,o.yaw,0,roll,l)
  if(o.ship){box(0,.25,0,2.4,1.5,11,0x2b3d58);box(0,-.35,0,2.44,.5,11,red);box(0,1.05,0,2.44,.16,11.1,white);for(let j=0;j<7;j++)for(let i=0;i<2;i++)for(let q=0;q<(j%3?2:1)+1;q++)box(-.58+i*1.16,1.45+q*.62,-2.7+j*1.12,1.08,.58,1.04,[coral,teal,gold,0x4f7fd0,0xe9b795][(j*3+i+q*2)%5]);box(0,2.4,-4.4,2.2,2.6,1.3,white);box(0,3.3,-3.72,2.1,.4,.1,ink);box(0,4,-4.6,.8,.8,.7,coral);local=false;return}
  box(0,.1,0,1.5,.6,3.4,o.c);box(0,.1,1.9,1,.6,.7,o.c);box(0,.44,.1,1.6,.14,4,white);box(0,.42,2.3,.7,.18,.5,white)
  if(o.sail){box(0,2.3,.4,.12,4.2,.12,wood);for(let j=0;j<5;j++)box(.12,.95+j*.7,-.55+j*.17,.09,.7,1.9-j*.34,j%2?o.sail:white);for(let j=0;j<4;j++)box(.06,.9+j*.6,.95+j*-.1,.08,.6,1-j*.24,white)}
  else if(o.tour){box(0,.95,-.3,1.34,.8,2.6,white);box(0,1.05,-.3,1.4,.3,2.4,glass);box(0,1.5,-.3,1.6,.14,3,coral);for(let j=0;j<6;j++)box(j%2?.4:-.4,1.85,-1.3+floor(j/2)*.9,.32,.5,.32,[gold,teal,red,white][j%4])}
  else{box(0,1,-.3,1.1,.95,1.2,white);box(0,1.16,.33,1,.4,.08,ink);box(0,1.55,-.3,1.3,.14,1.4,o.c);box(0,2.2,-.7,.1,1.6,.1,ink);if(!o.stray)for(const s of [-1,1])beam(0,1.5,-.8,s*1.5,2.4,-1.2,.09,wood)}
  if(night>.4){const was=b;b=bright;box(0,o.sail?4.5:2.9,o.sail?.4:-.7,.26,.26,.26,0xfff0b0);b=was}
  local=false
 }
 // People on the spit, the pier and the promenade
 const watchers=[]
 for(let j=0;j<58;j++){const x=-80+rand()*74,z=spitLine(x)-3.2-rand()*2.6,g=ground(x,z);if(g.h>-.3)watchers.push([x,g.h,z])}
 for(let j=0;j<16;j++)watchers.push([-64+rand()*20,.84,pierZ-2+rand()*4])
 for(let j=0;j<20;j++){const a=-1.3+j*.095;let r=20;while(ground(-88-cos(a+PI/2)*r,-57+sin(a+PI/2)*r).m>4.4&&r<40)r+=.5;const x=-88-cos(a+PI/2)*r,z=-57+sin(a+PI/2)*r;if(z>-60&&x>-104)watchers.push([x,ground(x,z).h,z])}
 for(const p of watchers){p.push(hypot(p[0]-PAD.x,p[2]-PAD.z),pick([coral,teal,gold,white,0x4f7fd0,0xc9462e]),rand(),pick([0xe7aa77,0xb4764c,0x844835,0xf4ca8d]))}
 function crowd(w,t){
  const share=w.keep>.3||w.launch>=0?1:.42
  for(let i=0;i<watchers.length;i++){const p=watchers[i];if(p[5]>share*(w.storm?.03:w.rain>.6?.25:1))continue
   const heard=w.launch-p[3]/SPEED,lands=w.landed>=0?w.landed-p[3]/SPEED:-1,joy=heard>.55&&heard<15||lands>0&&lands<8,duck=heard>0&&heard<.55&&!w.still?sin(heard/.55*PI):0,hop=joy&&!w.still?abs(sin(t*7+i))*.34:0,face=atan2(PAD.x-p[0],PAD.z-p[2]),see=w.launch>=0&&w.launch<26&&!joy
   pose(p[0],p[1]+hop-.16*duck,p[2],face,0,-.34*duck)
   box(0,.3,0,.34,.6,.28,ink);box(0,.82,0,.5,.6,.36,p[4]);box(0,1.3,0,.36,.38,.36,p[6]);const hat=joy&&!w.still&&i%5===0?max(0,sin(t*3.1+i))*1.3:0;box(0,1.52+hat,-.03,.4,.14,.4,i%3?wood:gold)
   if(joy){const a=w.still?.4:.4+.34*sin(t*6+i*1.7);for(const s of [-1,1]){box(s*.36,1.42,.04,.15,.66,.15,p[4],0,s*-a);box(s*(.36+.33*sin(a)),1.42+.4*cos(a),.04,.16,.16,.16,p[6])}}
   else if(duck>.05)for(const s of [-1,1])box(s*.27,1.24,.1,.15,.46,.2,p[4],0,s*.5)
   else if(see){box(-.33,.82,0,.14,.52,.18,p[4]);i%3?box(.32,1.24,.24,.14,.6,.15,p[4],0,-.25,.7):box(.2,1.36,.26,.36,.13,.2,p[6])}
   else for(const s of [-1,1])box(s*.33,.82,0,.14,.52,.18,p[4])
   if(night>.4&&!w.still&&w.launch>=0&&w.launch<22&&hash(i,floor(t*5))>.985){const was=b;b=bright;box(.1,1.4,.36,.26,.22,.1,0xffffff);b=was}
   local=false}
 }
 const cars=Array.from({length:7},(_,i)=>({u:i*14.3,c:[coral,teal,gold,white,0x4f7fd0,0xa9c9bd,0xc9462e][i]}))
 function car(x,y,z,yaw,c){pose(x,y,z,yaw);box(0,.42,0,1.06,.44,2.3,c);box(0,.82,-.1,.94,.42,1.2,glass);box(0,1.06,-.1,.98,.1,1.24,c);for(const s of [-1,1])for(const q of [-.7,.7])box(s*.5,.24,q,.16,.44,.48,ink);if(night>.35){const was=b;b=bright;for(const s of [-1,1]){box(s*.34,.46,1.18,.24,.18,.06,0xfff0b0);box(s*.34,.46,-1.18,.24,.16,.06,0xff5a3c)}b=was}local=false}
 // The town loop: main street down to the shore road and back
 const loop=[[-99.7,-18],[-99.7,-51],[-72.6,-51.2],[-72.6,-50],[-98.3,-49.8],[-98.3,-18]];const legs=[0];for(let i=1;i<loop.length;i++)legs[i]=legs[i-1]+hypot(loop[i][0]-loop[i-1][0],loop[i][1]-loop[i-1][1])
 function traffic(t){for(const c of cars){const u=(c.u+t*2.4)%(legs[5]+4);let i=1;while(i<5&&u>legs[i])i++;const [x,z]=loop[i-1],[X,Z]=loop[i],q=sat((u-legs[i-1])/(legs[i]-legs[i-1]));car(mix(x,X,q),.56,mix(z,Z,q),atan2(X-x,Z-z),c.c)}}
 // The goods train brings cold fuel along the causeway, waits by the platform and goes back
 const train={x:-170,at:0}
 function railway(w,dt){
  const u=(w.t+40)%150,goal=u<22?mix(-172,-55.5,ease(u/22)):u<62?-55.5:u<84?mix(-55.5,-172,ease((u-62)/22)):-172;train.x=goal
  if(goal<-160)return
  for(let j=0;j<4;j++){const x=goal-j*4.3;box(x,.75,railZ,3.8,.3,1.3,ink);for(const s of [-1.2,1.2])box(x+s,.55,railZ,.8,.44,1.4,0x3b444e)
   if(!j){box(x,1.6,railZ,3.6,1.4,1.5,0x2f5fd0);box(x-.9,2.45,railZ,1.6,.5,1.4,0x2f5fd0);box(x+1.82,1.7,railZ,.1,.7,1.1,ink);box(x,1.2,railZ,3.64,.22,1.56,white);if(night>.3){b=bright;box(x+1.9,1.1,railZ,.1,.3,.9,0xfff0b0);b=moving}}
   else{box(x,1.65,railZ,3.5,1.2,1.3,white);box(x,1.65,railZ,3.5,1.5,.86,white);box(x,1.65,railZ,.5,1.54,1.36,j%2?teal:coral);box(x,2.5,railZ,.8,.3,.6,iron)}}
 }
 let night=0,turned=0
 // Birds: two pelicans that skim the south shore and one heron in the marsh. An event lends three gulls.
 const birds=[{k:0,i:0},{k:0,i:1},{k:1,i:0},{k:2,i:0},{k:2,i:1},{k:2,i:2}].map(o=>({...o,x:0,y:0,z:0,yaw:0,active:false,up:0}))
 function limb(x,y,X,Y,z,w,c){const a=X-x,k=Y-y;box((x+X)/2,(y+Y)/2,z,hypot(a,k)+.05,w,w,c,0,atan2(k,a))}
 function wing(s,L,f,beat,c,tip,chord){ // three bones that trail each other, folded against the body at rest
  let x=.1,y=.16,z=.2;const lift=[.5,.62,.42]
  if(f<.05){box(-.15,.14,s*.3,L*.62,.34,.16,c,0,.12);box(-.5,.1,s*.3,L*.36,.2,.14,tip,0,.12);return}
  for(let j=0;j<3;j++){const a=(sin(beat-j*.55)*lift[j]+(j?.02:.16))*f,l=L*[.34,.34,.36][j]*f,sweep=[-.1,.22,-.3][j],Y=sin(a)*l,Z=cos(a)*l;box(x+sweep*l*.4,y+Y/2,s*(z+Z/2),chord*(j===2?.7:1),.13,l+.06,j===2?tip:c,s*sweep*.6,0,-s*a);x+=sweep*l*.4;y+=Y;z+=Z}
 }
 function fly(o,w,t){
  const rest=w.still||w.storm||w.fog>.62||w.rain>.55||w.dark>.8,scare=w.launch>=0?w.launch-1.2:-1
  let x,y,z,f=1,beat=t*8+o.i*.8,yaw,glide=1
  if(o.k===0){ // out over the water in front of the island, a long oval
   const u=t*.085+1.9-o.i*.16,c=cos(u),s=sin(u);x=6+44*c;z=48+5.5*s-o.i*.6;y=w.sea+1.8+.5*sin(u*3)+(scare>0&&scare<40?5*ease(scare/4)*ease((40-scare)/10):0);yaw=atan2(-5.5*cos(u),-44*s);glide=sin(t*.7+o.i*.5)>.1?1:.16
   if(rest){f=0;x=-27+o.i*3.4;z=34.6;y=.42;yaw=o.i?2.6:.4}
  }else if(o.k===1){const u=scare>0&&scare<34?ease(scare/3)*ease((34-scare)/7):0;f=rest?0:u;x=-8+14*u*sin(t*.3);z=-47-10*u*cos(t*.3);y=.86+9*u;yaw=u>.02?t*.3+PI:.6+.5*sin(floor(t*.1)*3)}
  else{const e=w.birdsOnPad,k=e<0?0:ease(e/3)*ease((w.birdsLeft)/3);o.active=k>0;if(!o.active)return;const a=t*.9+o.i*2.1;f=k<.98||o.i===2?1:0;x=mix(70,28+o.i*3,k)+(f?3*sin(a):0);z=mix(40,7+o.i*1.6,k)+(f?3*cos(a):0);y=mix(16,.7,k)+(f?3+sin(a*2):0);yaw=f?a+PI/2:o.i*1.4}
  o.active=true;o.x=x;o.y=y;o.z=z
  pose(x,y,z,yaw,f?.04*sin(t+o.i):0,0,o.k===0?1.12:o.k===1?1.2:.8);const beatNow=beat,F=f*(1)
  if(o.k===0){const c=0x7a5a44,d=0x3a3f4c;box(0,.04,0,1.5,.56,.6,c);box(.1,-.14,0,1.1,.3,.5,0xc9a783);box(-.86,.06,0,.5,.2,.4,d);limb(.6,.1,.5,.6,0,.3,cream);limb(.5,.6,.86,.78,0,.28,cream);box(.98,.8,0,.46,.36,.36,cream);box(.96,.99,0,.36,.1,.3,gold);box(1.62,.68,0,1,.13,.2,0xe6a13f,0,-.14);box(1.5,.54,0,.8,.2,.22,0xd9824a,0,-.1);for(const s of [-1,1]){box(1.1,.84,s*.19,.08,.08,.04,ink);wing(s,2.5,F,beatNow*glide,c,d,.62)}if(!f)for(const s of [-.16,.16])box(0,-.42,s,.1,.5,.1,0xe6a13f)}
  else if(o.k===1){const c=0x8f9fae,strike=!f&&!w.still?ease(1-abs((t%17)-8)/.5):0;box(0,.04,0,1.1,.42,.42,c);box(.1,-.1,0,.8,.24,.34,0xd7dfe2);box(-.66,.02,0,.44,.18,.28,0x5c6b7c);const hx=.72+.7*strike,hy=1.3-1.5*strike-.8*f;limb(.44,.1,.36,.7-.5*strike-.4*f,0,.2,0xd7dfe2);limb(.36,.7-.5*strike-.4*f,hx,hy,0,.17,0xd7dfe2);box(hx+.08,hy,0,.4,.22,.22,white);box(hx-.14,hy+.1,0,.5,.08,.1,ink);box(hx+.56,hy-.02,0,.66,.09,.1,0xe6a13f,0,-.6*strike);for(const s of [-1,1])wing(s,2,F,beatNow*.55,c,0x4b586a,.6);for(const s of [-.1,.1])f>.5?box(-1,-.1,s,.9,.08,.08,ink):box(-.05+s,-.62,s,.08,1,.08,ink)}
  else{box(0,0,0,.9,.36,.36,white);box(.5,.16,0,.34,.3,.28,white);box(.76,.14,0,.26,.08,.1,0xe6a13f);for(const s of [-1,1])wing(s,1.5,F,beatNow*1.1,0xd7dfe2,ink,.42)}
  local=false
 }
 function deer(w,t){ // a doe, her fawn and a stag among the old concrete
  if(w.storm)return
  const run=w.launch>=0&&!w.still?ease((w.launch-1.9)/3)*ease((46-w.launch)/12):0
  for(let i=0;i<3;i++){const k=i===1?.66:1,graze=w.still?1:sat(sin(t*.23+i*2)*4+1),x=OLD.x+[4,7,-9][i]+2.5*sin(t*.03+i*2)-run*(16+i*4),z=OLD.z+[9.4,10.6,12][i]+cos(t*.04+i)-run*8,y=ground(x,z).h+(run>.02&&run<.98?abs(sin(t*9+i))*.6:0),st=run>.02&&run<.98?sin(t*9+i):0,c=i===1?0xc98a55:0xa8693f
   pose(x,y,z,run>.02&&run<.98?(w.launch<20?2.7:-.4):[.5,2.4,-.7][i]+.3*sin(t*.05+i),0,0,k)
   box(0,1.15,0,1.9,.72,.62,c);box(.1,.86,0,1.5,.2,.5,0xe5c49a);box(-.98,1.35,0,.2,.4,.3,white);const g=run>.02?0:graze,hx=1.25+.25*g,hy=2.2-1.75*g;limb(.8,1.3,hx,hy,0,.34,c);box(hx+.22,hy+.02,0,.62,.34,.34,c);box(hx+.55,hy-.03,0,.2,.2,.24,ink);for(const s of [-1,1]){box(hx,hy+.3,s*.2,.14,.36,.1,c,0,.3);if(i===2){limb(hx,hy+.2,hx-.15,hy+.95,s*.22,.09,0x74503c);limb(hx-.1,hy+.7,hx+.25,hy+1.1,s*.34,.08,0x74503c)}for(const q of [-.68,.68])box(q+st*s*.3,.42,s*.2,.16,.86,.16,c)}
   local=false}
 }
 function seals(w,t){for(let i=0;i<3;i++){const x=68.6+i*1.9,z=24.4+(i%2)*1.7,y=ground(x,z).h,up=w.still?0:max(0,sin(t*.4+i*2.2))**3;pose(x,y+.34,z,2.2+i*.5,0,0,i===1?.8:1.05);box(0,0,0,1.7,.6,.72,i===1?0xb9b5a8:0x6d7480);box(-.95,-.1,0,.6,.24,.6,0x4f5866);box(.9,.2+.4*up,0,.6,.5,.52,i===1?0xc6c2b5:0x7b8390,0,.4*up);box(1.2,.26+.56*up,0,.2,.2,.3,ink);for(const s of [-1,1])box(.3,-.2,s*.5,.5,.1,.4,0x4f5866);local=false}}

 // Storm seas throw spray where they meet the lighthouse, the pier, the spit and the open corner of the island
 const breaks=[[61,-54,13,1],[55,-50.5,10,.4],[64,-61,11,1.4],[W0+4,pierZ+2,7.5,.8],[W0,pierZ+5.6,6.4,0],[8,TIP+2,5,.3],[-24,spitLine(-24)+7,4.6,0],[50.5,28,6,.6],[73,31,5.4,.4]]
 const SPEED=38
 let season=-1,lampKey=-1,last=-1
 function update(w){
  const t=w.still?0:w.t,dt=w.jump?2:Math.min(2,max(0,w.t-last));last=w.t;night=w.dark
  land.visible=w.extended;water.position.y=w.sea
  if(season!==w.season){season=w.season;const e=soil.instanceColor.array;for(let j=0;j<soil.count;j++){const c=tint(tones[kinds[j]][season]);e[j*3]=c.r;e[j*3+1]=c.g;e[j*3+2]=c.b}soil.instanceColor.needsUpdate=true;earth.forEach((c,i)=>uTone.value[i].set(c[season]))}
  dressed(w.snow,dt);whitened(w.snow,dt)
  for(const o of boats){
   if(o.stray){const u=w.stray;o.visible=u>=0;if(!o.visible)continue;const q=ease(u/9)*(1-ease((u-13)/9));o.x=mix(92,52,q);o.z=mix(46,16,q);o.yaw=u<13?-2.2:.95}
   else if(o.ship){o.x=260-(w.t*o.w+o.p)%430;const out=max(0,-60-o.x);o.z=o.hz+out*1.25;o.yaw=out?-2.47:-PI/2}
   else{
    o.away+=max(-dt/14,min(dt/9,w.keep-o.away));const a=w.t*o.w+o.p;let x=o.hx+o.a*cos(a),z=o.hz+o.b*sin(a)
    o.shelter+=max(-dt/30,min(dt/30,(w.rough>.4?1:0)-o.shelter));if(o.shelter>0){const u=ease(o.shelter),[X,Z]=o.lee,[bx,bz]=o.by||[(x+X)/2,(z+Z)/2],i=(1-u)*(1-u),j=2*u*(1-u);x=i*x+j*bx+u*u*X;z=i*z+j*bz+u*u*Z}
    const d=hypot(x-PAD.x,z-PAD.z)
    const lagoon=o.hx<-10,k=lagoon?0:ease(o.away)*max(0,RANGE+5-d)/max(1,d);x+=(x-PAD.x)*k;z+=(z-PAD.z)*k
    if(o.seen&&dt>0&&dt<1){const u=x-o.x,v=z-o.z;if(hypot(u,v)>.002){let q=atan2(u,v)-o.yaw;q=atan2(sin(q),cos(q));o.yaw+=q*min(1,dt*1.6)}}else if(!o.seen)o.yaw=atan2(-o.a*o.w*sin(a),o.b*o.w*cos(a))
    o.x=x;o.z=z;o.seen=true}
   o.visible=true}
  b=animals;b.count=0;for(const o of birds){if(!w.extended&&o.k!==2){o.active=false;continue}fly(o,w,t)}
  if(w.extended){deer(w,t);seals(w,t)}
  b.instanceMatrix.needsUpdate=b.instanceColor.needsUpdate=true
  if(!w.extended)return
  b=bright;b.count=0;b=glow;b.count=0;b=moving;b.count=0
  for(const o of boats)if(o.visible)boat(o,t,w.sea,w.still,w.gust)
  crowd(w,t);traffic(t);railway(w,dt)
  // A strong wind shows itself: long pale gusts run over sand and water
  if(w.gust>.5&&!w.still&&!w.storm){b=glow;const go=hypot(w.wx,w.wz)||1,ux=w.wx/go,uz=w.wz/go,ang=atan2(-uz,ux);for(let j=0;j<24;j++){const h1=hash(j,7),h2=hash(j,19),run=(t*(26+18*h1)+h2*400)%230-115,off=(hash(j,41)-.5)*190,x=-10+ux*run-uz*off,z=-6+uz*run+ux*off,fade=1-abs(run)/115;box(x,1.6+3*h2+.5*sin(run*.12+j),z,(7+11*h1)*fade,.14,.62,0xffffff,ang);box(x-ux*2,1.3+3*h2,z-uz*2+1,(4+7*h2)*fade,.12,.44,0xfff2d2,ang)}b=moving}
  if(!w.still)turned+=dt*(.12+.10*w.gust)*(1-w.rough);const wheelLit=night>.25||w.rough>.3
  for(const [x,y,z,r] of wheels){const a=turned;for(let j=0;j<8;j++){const q=a+j*PI/4,X=x+cos(q)*r,Y=y+sin(q)*r;beam(x,y,z,X,Y,z,.16,white);const p=q+PI/8;box(x+cos(p)*r*.98,y+sin(p)*r*.98,z,r*.8,.22,.3,j%2?coral:white,0,p+PI/2);box(X,Y-.75,z,1,.9,1,[coral,teal,gold,0x4f7fd0][j%4]);if(wheelLit){b=bright;box(X,Y,z+.4,.62,.62,.3,j%2?0xffd77a:0xff9a6a);box(x+cos(p)*r,y+sin(p)*r,z+.35,.5,.5,.3,0x9ff0e4);box(x+cos(q)*r*.5,y+sin(q)*r*.5,z+.3,.36,.36,.3,0xffe9a8);b=moving}}box(x,y,z,.8,.8,2.4,gold)}
  for(const [x,y,z] of pumps)for(let j=0;j<6;j++){const a=t*(.6+w.gust*2)+j*PI/3;box(x+cos(a)*.75,y+sin(a)*.75,z,1.1,.34,.08,j%2?0xd9e2e6:0xb9c1c6,0,a)}
  const fa=atan2(-w.wz,w.wx||.01),force=.35+w.gust*.65
  for(const [x,y,z,c] of flags)for(let j=0;j<4;j++)box(x+cos(fa)*(.3+j*.5),y-.2*j*(1-force)+(w.still?0:.1*sin(t*5-j)),z-sin(fa)*(.3+j*.5),.54,.9,.12,j%2?white:c,fa)
  const packed=w.storm||w.snow>.3;camp.visible=!packed;
  if(night>.3&&!packed)for(const [x,y,z] of fires){for(let j=0;j<4;j++){b=bright;const u=w.still?j/4:(t*1.4+j/4)%1;box(x+.15*sin(j*9+t*3),y+.2+u*1.1,z,.5*(1-u)+.1,.34,.5*(1-u)+.1,j%2?0xffd35a:0xff8a3a)}b=glow;box(x,y+.08,z,4.6,.05,4.6,0xff9a4a);b=moving}
  // Lamps come on one after another as it gets dark
  const key=(w.cut?0:floor(max(w.dark,w.rough*.42)*30))+(packed?.5:0);if(key!==lampKey){lampKey=key;b=lamps;b.count=0;for(const p of flames)if(p[3]*30<key&&!(packed&&p.tent))box(p[0],p[1],p[2],p[4],p[5],p[6],p[7]);b.instanceMatrix.needsUpdate=b.instanceColor.needsUpdate=true;pools.visible=w.dark>.25}
  ray.visible=w.dark>.22||w.mist>.4;if(ray.visible){ray.rotation.y=w.still?.6:w.t*.42;const e=sky.uEye.value,close=sky.uPersp.value>.5&&hypot(e.x-LT.x,e.z-LT.z)<14;ray.material.uniforms.uRay.value=max(sat((w.dark-.22)*3),w.mist*.9)*(close?.3:1)}
  for(const m of [moving,bright,glow]){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
 }
 const RANGE=50
 const highUp=on=>{water.visible=!on;sheets[1][0].visible=!on}
 return {high:highUp,land,life,water,update,boats,birds,train,ground,breaks,hash,RANGE,SPEED,PAD,LT,OLD,spitLine,counts:()=>[soil.count,build.count,lamps.count,pools.count,moving.count,bright.count,glow.count,animals.count,full]}
}

// The sea, painted in squares of .4. Depth decides the colour, the shore pulls the foam, wind makes the swell.
const SEA=`precision highp float;
varying vec3 vW;varying float vD;
uniform sampler2D uMap;uniform float uT,uSea,uGust,uDay,uDusk,uCloud,uRain,uIce,uRing,uClip,uPersp,uShade,uFlash,uGloom,uStorm,uMist;uniform vec4 uLampAt[14];uniform vec3 uLampIn[14];
uniform vec2 uWind,uDrift,uSunWay,uMoonWay,uSide;uniform vec3 uSun,uMoon,uEye,uHaze,uHot;uniform vec4 uBlaze;uniform vec2 uFog;
float h1(vec2 p){p=mod(p,vec2(511.,521.));return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1)),f.x),f.y);}
vec3 band(float d){
 return d<.2?vec3(.80,.92,.84):d<.5?vec3(.63,.88,.80):d<.95?vec3(.44,.81,.75):d<1.5?vec3(.29,.73,.71):d<2.2?vec3(.20,.63,.67):d<3.2?vec3(.17,.53,.63):d<4.7?vec3(.16,.43,.58):vec3(.145,.345,.525);}
void main(){
 vec2 p=floor(vW.xz*2.5)/2.5+.2;
 if(uClip>.5){vec2 q=max(abs(vW.xz)-vec2(45.5,25.5),0.);if(length(q)>12.||max(q.x,q.y)>12.)discard;}
 vec2 uv=(p+240.)/480.;vec4 g=texture2D(uMap,clamp(uv,.002,.998));
 float open=g.g,far=smoothstep(200.,236.,max(abs(p.x),abs(p.y)));open=mix(open,p.x+p.y>-60.?1.:open,far);
 float bed=g.r*8.5-7.,dep=uSea-bed,t=uT,near=1.-uPersp*smoothstep(50.,190.,vD);
 float a=ns(p*.055+vec2(t*.012,0.)),b=ns(p*vec2(.21,.27)+vec2(t*.06,-t*.04));
 float d=dep+((a-.5)*1.5+(b-.5)*.55)*smoothstep(.35,2.4,dep);
 vec3 c=band(d);
 // Swell runs with the wind: long bent crests outside, small ripples in the lagoon
 vec2 along=uWind,side=vec2(-along.y,along.x);float u=dot(p,side),v=dot(p,along),lee=1.-open;
 float bend=ns(p*.045+3.)*9.+ns(vec2(u*.11,v*.05))*5.,wave=sin(v*.52+bend-t*(.7+.5*uGust)),keep=ns(vec2(u*.10,v*.23-t*.12)+17.);
 if(open>.3&&wave>.84-.3*uGust&&keep>.44)c=mix(c,band(max(d-1.5,.6)),.5*near);
 if(open>.3&&wave<-.80&&keep>.42&&d>1.2)c=mix(c,band(d+1.5),.45*near);
 if(wave>.955-.12*uGust&&keep>.70-.24*uGust&&open>.4&&ns(vec2(u*.8,v*.9))>.46-.2*uGust)c=mix(c,vec3(.92,.97,.94),near);
 float s2=ns(vec2(u*.33,v*1.05-t*.42)+a*3.),patchy=ns(p*.05+vec2(-t*.02,5.));
 if(lee>.4&&dep>.55){if(s2>.80-.08*uGust&&patchy>.42)c=mix(c,band(max(d-.9,.3)),.75);if(s2<.15&&patchy<.6)c=mix(c,band(d+.8),.6);}
 // A storm raises long hills of water that carry white crests in to the shore
 float hill=0.,froth=0.;if(uStorm>.02){float room=smoothstep(.15,.6,open)*smoothstep(.5,2.,dep)*uStorm,roll=v*.25+ns(p*.030+3.)*3.4+ns(vec2(u*.10,v*.04)+9.)*1.3-t*1.25;hill=sin(roll);float torn=ns(vec2(u*.30,v*1.1+t*.4)),line=ns(vec2(u*.07,floor(roll/6.2832)*3.7));
  if(hill>.30)c=mix(c,vec3(.27,.50,.49),.55*room);if(hill<-.25)c=mix(c,vec3(.09,.25,.29),(hill<-.7?.7:.45)*room);
  if(room>.3&&hill>.85&&torn>.36&&line>.40){c=vec3(.95,.98,.96);froth=1.;}else if(room>.3&&hill>.0&&cos(roll)<0.&&line>.36&&ns(vec2(u*.55,v*.9)+t*.1)>.66)c=mix(c,vec3(.62,.77,.76),.9);}
 // Foam follows the shore, line after line
 float reach=.5+open*1.5+uGust*.5*(1.-.7*uStorm*lee)+uStorm*1.1*open;
 float steep=clamp(length(vec2(texture2D(uMap,(p+vec2(1.6,0.)+240.)/480.).r-g.r,texture2D(uMap,(p+vec2(0.,1.6)+240.)/480.).r-g.r))*5.3,.03,.4),freq=1.9-open*(.7+.55*uStorm);
 if(dep<reach&&dep>0.){float w=fract(dep*freq+t*.16+a*1.3);if(w<steep*freq*(.62+.5*uGust+.3*open)+.16*uStorm*open&&ns(p*.42+t*.05)>.38+.25*dep/reach-.12*uStorm*open){c=vec3(.93,.97,.92);froth=max(froth,open);}}
 if(dep<steep*(.55+.35*sin(t*.7+a*14.))){c=vec3(.95,.97,.91);froth=.8;}
 if(uIce>.02&&dep<uIce*1.5*(1.-open)&&ns(p*.23+4.)>.42)c=ns(p*.9)>.6?vec3(.80,.89,.94):vec3(.88,.94,.96);
 // Cloud shade, the hour, the weather
 float q=ns(vW.xz*.03+uDrift)*.62+ns(vW.xz*.083+uDrift*2.3)*.38;if(q>.57)c*=1.-.16*uShade;
 float grey=dot(c,vec3(.3,.5,.2));c=mix(c,vec3(grey)*vec3(.80,.95,1.04),uCloud*.42);
 vec3 dusk=mix(c*vec3(.96,.80,.94)+vec3(.05,.0,.03),vec3(.99,.76,.62),smoothstep(.38,.85,c.r)*.8),dark=c*vec3(.24,.42,.60)+vec3(.02,.035,.09);
 c=mix(c,dusk,uDusk*.9);c=mix(dark,c,uDay);
 c*=1.-uGloom*uDay*vec3(.40,.33,.24);c*=mix(1.,.93,uDay);
 if(uStorm>.01&&c.r<.72){float g=dot(c,vec3(.25,.55,.2));c=mix(c,mix(c,vec3(g)*vec3(.80,1.06,.98),.66),uStorm*(.3+.7*uDay));}
 if(froth>.3)c=mix(c,mix(vec3(.36,.46,.62),vec3(.88,.94,.93),uDay),uStorm*froth*.95);
 // Glitter in short level strokes, along the way to the sun or the moon
 vec2 q2=vec2(dot(p,uSide),dot(p,vec2(-uSide.y,uSide.x)));float sp=ns(vec2(q2.x*.42+9.,q2.y*1.35-t*.45)),wob=ns(vec2(3.,q2.y*.12+t*.1))*9.-4.5;
 vec2 e=p-uEye.xz;float lane=1.-smoothstep(3.,17.,abs(dot(e,vec2(-uSunWay.y,uSunWay.x))+wob)),moon=1.-smoothstep(2.,13.,abs(dot(e,vec2(-uMoonWay.y,uMoonWay.x))+wob)),clear=(1.-uCloud*.85)*(1.-uGloom);
 if(dep>.4){
  // Low sun: one road of light, gold in the middle, then orange, rose and mauve, in level steps
  float low=smoothstep(.12,.55,uDusk)*(.25+.75*smoothstep(.05,.5,uDay))*clear,road=1.-abs(dot(e,vec2(-uSunWay.y,uSunWay.x))+wob*1.3)/30.;
  if(low>.02&&road>-.2){float l=road*.92+(sp-.5)*.95+(b-.5)*.22;if(l>.40)c=mix(c,l>1.02?vec3(1.,.95,.72):l>.82?vec3(1.,.80,.43):l>.64?vec3(.98,.62,.44):l>.52?vec3(.88,.52,.53):vec3(.62,.46,.62),low*.94);}
  if(lane>.1&&uDusk<.5&&sp>.86-.08*lane)c=mix(c,sp>.9?vec3(.95,.99,.96):vec3(.50,.75,.84),uDay*(1.-uDusk*2.)*clear*.9*near);
  if(moon>.02&&sp>.92-.34*moon)c=mix(c,sp>.80?vec3(.86,.92,.96):vec3(.52,.66,.82),(1.-uDay)*clear*.85);
 }
 // Lamps lay coloured paths on the dark water, towards whoever looks
 if(uDay<.75&&dep>.15){for(int i=0;i<14;i++){vec4 L=uLampAt[i];if(L.z<1.)continue;vec2 o=p-L.xy,to=uPersp>.5?normalize(uEye.xz-L.xy):uSunWay;float a=dot(o,to);if(a<.0||a>L.z)continue;float w=abs(dot(o,vec2(-to.y,to.x))+wob*.14),fall=1.-a/L.z,k=fall*(1.-smoothstep(.9,3.2+a*.07,w));if(k>.03&&sp>.86-.66*k)c=mix(c,uLampIn[i]*(sp>.72?1.:.74),(1.-uDay/.75)*(.45+.55*fall)*(1.-.6*uMist));}}
 // Engine light: a glow by distance, bright scales nearer the pad
 float r=distance(p,uBlaze.xz),k=uBlaze.w/(1.+pow(r/21.,2.7)),m1=min(1.,uBlaze.w)/(1.+pow(r/34.,3.4));
 c+=uHot*k*(.22+.16*(1.-uDay));float mirror=1.-smoothstep(2.,13.,abs(dot(p-uBlaze.xz,vec2(-uSunWay.y,uSunWay.x))+wob)),m2=m1*(.55+.45*uCloud)+mirror*min(1.,uBlaze.w)*.62/(1.+pow(r/62.,3.));if(m2>.03&&sp>.97-.40*min(m2,1.))c=mix(c,sp>.84-.12*m1?vec3(1.,.93,.66):vec3(1.,.66,.30),min(.95,.30+m2)*(.45+.55*(1.-uDay)));
 // The rumble crosses the water as a ring
 if(uRing>0.&&abs(r-uRing)<1.5+.8*sp&&b>.28)c=mix(c,vec3(.95,.98,.94),(.75-.0045*uRing)*(.35+.65*uDay));
 if(uRain>.03&&h1(floor(p*1.6)+floor(t*7.))>1.-.045*uRain)c=mix(c,vec3(.80,.90,.92),.6*(.3+.7*uDay));
 if(uMist>.02){vec2 m0=vW.xz;float f=ns(m0*.021+uDrift*1.6)*.64+ns(m0*.062+uDrift*3.)*.36+.20*clamp(length(m0-vec2(12.,2.))/110.,0.,1.);if(f>.46)c=mix(c,mix(vec3(.30,.37,.50),f>.60?vec3(.87,.91,.92):f>.52?vec3(.80,.87,.89):vec3(.68,.80,.83),uDay),uMist*(f>.52?.92:.6));}
 c+=uFlash*(vec3(.05,.07,.09)+c*vec3(.38,.46,.56));
 float f=clamp((vD+(a-.5)*30.-uFog.x)/(uFog.y-uFog.x),0.,1.);c=pow(clamp(c,0.,1.),vec3(2.2));
 gl_FragColor=vec4(mix(c,uHaze,f),1.);
}`
