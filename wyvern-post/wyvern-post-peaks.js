// Wyvern Post, the lower mail road
export function createWyvernPostPeaks({T,scene,mat,lit}){
 const {sin,cos,atan2,hypot,abs,max,min,floor,PI}=Math,tau=2*PI
 let seed=3057
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),pick=a=>a[floor(rand()*a.length)],sat=x=>min(1,max(0,x)),ease=x=>sat(x)**2*(3-2*sat(x))
 const land=new T.Group(),wildlife=new T.Group(),geometry=new T.BoxGeometry(),body=new T.Object3D(),colors=new Map(),sets=[]
 scene.add(land,wildlife)
 function batch(group,n,material=mat){
  const b=new T.InstancedMesh(geometry,material,n)
  b.frustumCulled=false;b.count=0;b.receiveShadow=false;group.add(b);sets.push(b);return b
 }
 const base=batch(land,16000),leaves=batch(land,16000),ice=batch(land,11000),lamps=batch(land,260,lit),moving=batch(land,1500),animals=batch(wildlife,900)
 const rock=[0x526079,0x68748b,0x5d687e,0x747e91,0x495677],soil=0x535466,wood=0x795344,rope=0xc69763,gold=0xf7c451,cream=0xffedcb,ink=0x252338
 const greens=[[0x396461,0x50816c,0x83a561,0xf6beb5],[0x245159,0x366c60,0x6e9750,0x729c49],[0x344f51,0xae5735,0xd88e39,0xd16c32],[0x304957,0x54727c,0x93a3ae,0xcbd6da]]
 let b=base,local=false
 function box(x,y,z,w,h,d,c,ry=0,rz=0,rx=0){
  // Compose YZX boxes directly into the instance buffer.
  const a=b.instanceMatrix.array,j=b.count++*16
  let cy=cos(ry),sy=sin(ry),cz=cos(rz),sz=sin(rz),cx=cos(rx),sx=sin(rx)
  let A=cy*cz*w,B=sz*w,C=-sy*cz*w,D=(sy*sx-cy*sz*cx)*h,E=cz*cx*h,F=(sy*sz*cx+cy*sx)*h,G=(cy*sz*sx+sy*cx)*d,H=-cz*sx*d,I=(cy*cx-sy*sz*sx)*d
  if(local){
   let q=body.matrix.elements
   for(let i=0;i<3;i++){
    let u=q[i],v=q[i+4],l=q[i+8]
    a[j+i]=u*A+v*B+l*C;a[j+i+4]=u*D+v*E+l*F;a[j+i+8]=u*G+v*H+l*I;a[j+i+12]=u*x+v*y+l*z+q[i+12]
   }
  }else{
   a[j]=A;a[j+1]=B;a[j+2]=C;a[j+4]=D;a[j+5]=E;a[j+6]=F;a[j+8]=G;a[j+9]=H;a[j+10]=I;a[j+12]=x;a[j+13]=y;a[j+14]=z
  }
  a[j+15]=1
  let color=colors.get(c)
  if(!color){color=new T.Color(c);colors.set(c,color)}
  b.setColorAt(b.count-1,color)
 }
 function beam(x,y,z,X,Y,Z,r,c){
  let a=X-x,k=Y-y,l=Z-z
  box(x+a/2,y+k/2,z+l/2,hypot(a,k,l)+.05,r,r,c,-atan2(l,a),atan2(k,hypot(a,l)))
 }
 const kinds=[],lights=[],flags=[],chimneys=[]
 function leaf(x,y,z,w,h,d,k,a=0){b=leaves;kinds.push(k);box(x,y,z,w,h,d,greens[1][k],a);b=base}
 function snow(x,y,z,w,d){b=ice;box(x,y+.12,z,w,.24,d,0xe0eced);b=base}
 function lamp(x,y,z,k){lights.push([x,y,z,k+rand()*.17])}
 function pine(x,y,z,h,fruit=false){
  box(x,y+h*.31,z,.16*h,h*.62,.16*h,wood)
  if(fruit){const g=h>6?11:4;for(let j=0;j<g;j++){const a=j*2.4,q=h*(h>6?.34:.17)*Math.sqrt((j+.3)/g),e=h*(h>6?.3:.42)*(1-.25*j/g);leaf(x+cos(a)*q,y+h*(.62+.32*(1-j/g))+.1*sin(j*5),z+sin(a)*q,e*1.2,e*.85,e*1.1,j%4===1?2:3)}}
  else for(let j=0;j<3;j++){let w=h*(.53-.116*j);leaf(x,y+h*(.42+.24*j),z,w,h*.41,w,j===0?0:1);if(j===2)snow(x,y+h*1.105,z,w,w)}
 }
 // Irregular basalt bundles, with independent fractures and buttresses.
 function stack(x,z,y,r,d,lean=0,primary=false){
  let n=primary?52:19
  for(let j=0;j<n;j++){
   let a=j*tau/n,u=sin(a),v=cos(a),w=(primary?2.4:1.6)+rand()*2.4,X=x+u*r*(.77+rand()*.2),Z=z+v*d*(.79+rand()*.18),top=y-rand()**2*(primary?8:12)
   for(let k=0;k<3;k++){
    let bot=k===2?-51:top-(top+46)/(3-k)*(.72+rand()*.4)
    box(X+lean*k,(bot+top)/2,Z,w+.36*k,top-bot+.12,w+rand(),pick(rock))
    if(k===0&&j%3===0){leaf(X,top,Z,w+.14,.48,w+.28,2);snow(X,top+.25,Z,w+.16,w+.26)}
    if(k&&rand()<.34){box(X,top-.1,Z,w+.7,.5,w+.7,0x8d93a5);if(rand()<.6)leaf(X,top+.2,Z,w+.5,.2,w+.6,1+(j&1))}
    top=bot
   }
   if(primary){
    let Y=-5-rand()*7
    box(X,Y,Z,w+.25,.67,w+1,soil)
    for(let p=0;p<3;p++){let h=.6+rand()*3;leaf(X+u*w*.56+.44*p,Y-h/2,Z+v*w*.62,.44,h,.52,p%2+1)}
    if(j%3===0)beam(X,Y,Z,X+u*2,Y-5,Z+v*2,.39,wood)
   }
  }
  for(let i=0;i<3;i++)box(x+lean*i,y-.26-(i+.5)*(y+50)/3,z,r*1.24,(y+50)/3+.2,d*1.24,pick(rock))
  box(x,y-.92,z,r*1.7,1.8,d*1.7,soil)
  turf(x,y,z,r*.87,d*.87)
 }
 // Small steps of turf. A path crosses it, and stones and tufts gather near the edge.
 function turf(x,y,z,r,d){
  const s=1.32,n=Math.round(r*2/s),m=Math.round(d*2/s),bend=rand()*6,way=rand()<.5
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const u=(i+.5)/n*2-1,v=(j+.5)/m*2-1,X=x+u*r,Z=z+v*d,edge=max(abs(u),abs(v))
   if(abs(u)**3+abs(v)**3>1.35)continue
   const w=sin(X*.71+Z*.33+bend)+sin(Z*.83-X*.29),line=way?abs(Z-z-1.5*sin(X*.45+bend)):abs(X-x-1.5*sin(Z*.45+bend)),path=line<.72
   const h=.2+(w>1?.22:w>.1?.1:0)
   if(path)box(X,y-.1+h/2,Z,r*2/n+.02,h,d*2/m+.02,w>0?0xc39a6b:0xb28a61)
   else{leaf(X,y-.1+h/2,Z,r*2/n+.02,h,d*2/m+.02,w>1.15?1:2);snow(X,y-.14+h,Z,r*2/n,d*2/m)}
   if(!path&&edge>.45){
    const q=rand()
    if(q<.06){const g=.5+rand()*.8;box(X,y+h+g*.3,Z,g,g*.8,g*.9,pick(rock),rand()*3);if(g>.9)leaf(X,y+h+g*.72,Z,g*.7,.14,g*.6,1)}
    else if(q<.17)for(let k=0;k<3;k++)leaf(X+(k-1)*.24,y+h+.16,Z+rand()*.5-.25,.15,.3+rand()*.24,.15,k%2)
    else if(q<.21)leaf(X,y+h+.18,Z,.26,.26,.26,3)
   }
  }
 }
 // What people have put up here
 function pen(x,y,z,w,d){
  for(let i=0;i<=w;i++)for(const s of [0,d])if(!(s&&i===2)){box(x+i,y+.42,z+s,.16,.84,.16,wood);if(i<w&&!(s&&(i===1||i===2)))for(const h of [.3,.66])box(x+i+.5,y+h,z+s,1,.11,.11,0x9a7350)}
  for(let i=0;i<=d;i++)for(const s of [0,w]){box(x+s,y+.42,z+i,.16,.84,.16,wood);if(i<d)for(const h of [.3,.66])box(x+s,y+h,z+i+.5,.11,.11,1,0x9a7350)}
 }
 const flocks=[],mills=[]
 function hay(x,y,z){box(x,y+.5,z,1.5,1,1.4,0xe2b355);box(x,y+1.2,z,1.05,.5,1,0xf0c768);box(x,y+1.55,z,.5,.3,.5,0xe2b355)}
 function circle(x,y,z){for(let j=0;j<7;j++){const a=j*tau/7,h=1.7+rand()*1.2;box(x+sin(a)*2.7,y+h/2,z+cos(a)*2.4,.75,h,.6,pick([0x8b90a0,0x9ba0ae,0x7b8194]),a,(rand()-.5)*.16);if(j%2)leaf(x+sin(a)*2.7,y+h+.05,z+cos(a)*2.4,.6,.12,.5,1)}box(x,y+.3,z,1.4,.6,1,0x9ba0ae)}
 function mill(x,y,z){for(let j=0;j<5;j++){const w=3-j*.26;box(x,y+.6+j*1.15,z,w,1.18,w,j%2?0xe5d2ae:0xd8c199)}box(x,y+6.2,z,2.5,.5,2.5,wood);for(let j=0;j<3;j++)box(x,y+6.7+j*.45,z,2.2-j*.65,.48,2.2-j*.65,0xa16538);box(x,y+.8,z+1.52,.8,1.6,.12,wood);box(x,y+3.4,z+1.3,.5,.7,.12,ink);lamp(x,y+3.4,z+1.4,.2);mills.push([x,y+5.4,z+1.7])}
 function beacon(x,y,z){for(let j=0;j<4;j++)box(x,y+.6+j*1.2,z,2.2-j*.22,1.22,2.2-j*.22,j%2?0x9a93a0:0x877f92);box(x,y+4.9,z,2.3,.3,2.3,wood);for(const a of [-1,1])for(const c of [-1,1])box(x+a*.9,y+5.7,z+c*.9,.2,1.4,.2,wood);box(x,y+6.5,z,2.6,.35,2.6,0x535b66);box(x,y+6.85,z,1.5,.4,1.5,0x535b66);lamp(x,y+5.3,z,0);lamp(x+.3,y+5.6,z,.05)}
 function tarn(x,y,z){for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++)if(abs(i)/3.6+abs(j)/2.9<1.15)box(x+i*.9,y+.12,z+j*.9,.92,.2,.92,(i+j)%3?0x5da5b8:0x74bac4);for(let j=0;j<9;j++){const a=j*.7;box(x+cos(a)*3.4,y+.25,z+sin(a)*2.5,.7,.5,.6,pick(rock))}}
 function ruin(x,y,z){for(const [a,b,h] of [[-2,-1.6,3.2],[-2,1.6,1.3],[2,-1.6,2.1],[0,-1.8,1.1],[2,1.4,.8]]){box(x+a,y+h/2,z+b,1,h,.9,0x9a93a0);leaf(x+a,y+h+.08,z+b,1.04,.16,.94,1)}box(x-1,y+2.9,z-1.7,2.6,.6,.8,0x877f92)}
 stack(0,0,-4.35,19.1,11.3,0,true)
 // A recessed cave mouth and a split stream below the runway.
 for(let j=-4;j<=4;j++){
  let h=2+Math.sqrt(16-j*j)*.87
  box(5+j*.75,-12+h/2,14.25,.83,h,1.7,0x201f36)
  box(5+j*.75,-11.5+h,14.6,1,1.23,1.88,pick(rock))
 }
 box(5,-12,14.4,8,.85,4,soil)
 for(let j=0;j<8;j++){
  let x=-11+j*.45,z=15.2+rand()*.55,y=-4.8-rand()
  box(x,y-.25,13,.52,.6,5.6,0x74bac4)
  box(x,(y-45)/2,z,.54,y+45,.54,pick([0x6cabbe,0x95d3cf,0x598ea9]))
  b=ice;box(x,y-2,z+.46,.42,4+rand()*5,.46,0xbce4ed);b=base
 }
 function house(x,y,z,w,h,k,roof){
  let d=w*.88
  box(x,y+h/2,z,w,h,d,pick([0xc5a37a,0xe0c499,0xb79783,0xa48878]))
  for(let s of [-1,1]){
   box(x+s*w*.43,y+h/2,z+d*.51,.24,h,.24,wood)
   box(x+s*.53,y+h*.67,z+d*.51,.49,.68,.26,ink);lamp(x+s*.53,y+h*.67,z+d*.51+.16,k)
  }
  box(x,y+.64,z+d*.53,.65,1.28,.19,wood)
  for(let j=0;j<5;j++){
   let l=d+1-j*d*.214
   box(x,y+h+.23+j*.42,z,w+.8,.48,l,roof)
   snow(x,y+h+.47+j*.42,z,w+.83,l)
  }
  box(x+w*.28,y+h+1.64,z-.28,.6,2.9,.68,soil)
  if(rand()<.48)chimneys.push([x+w*.28,y+h+3.1,z-.28])
 }
 function town(x,y,z,k){
  for(let j=0;j<6+k;j++){
   let X=x+(j%3-1)*4.35,Z=z+(floor(j/3)-1)*4.3
   house(X,y,Z,2.65+rand()*.85,2+rand()*2.4+(j===1?2:0),k*.17,j%3===k?0x535b66:pick([0xa16538,0xbd8644,0x8c633c]))
  }
  box(x,y+.2,z+7,5,.42,6,wood)
  for(let s of [-1,1]){
   beam(x+s*2,y-5,z+5,x+s*2,y,z+9,.45,wood)
   box(x+s*2,y+1,z+9,.48,2,.48,soil);lamp(x+s*2,y+2.2,z+9,k*.17)
  }
  box(x-2,y+3,z+7,.32,6,.32,rope);flags.push([x-2,y+5.5,z+7,[0xe6953f,0x559d92,0x9d5375][k]])
 }
 const peaks=[[-34,-39,-5,9,8],[14,-48,-3,9,8],[59,-47,2,9,9],[-60,-21,-14,7,7],[41,-17,-14,7,7],[-43,12,-19,8,7],[69,7,-12,6,9],[-21,-66,8,6,6],[31,-69,12,6,8],[46,-69,9,5,6],[-74,28,-8,7,6],[71,46,-11,9,7],[-34,60,-19,7,9],[17,68,-18,8,8],[-3,-39,-11,4,5],[-56,-57,7,5,6]]
 peaks.forEach(([x,z,y,r,d],i)=>{
  stack(x,z,y,r,d,i%2?1.3:-1.5)
  if(i<3)town(x,y,z,i)
  if(i===6){pen(x-3.4,y+.2,z-4,6,5);flocks.push([x-.4,y+.2,z-1.4,2.3,1.6]);hay(x+1.8,y+.2,z+3.6);house(x-2,y+.1,z+4.6,2.7,2,.3,0xa16538)}
  if(i===7){beacon(x,y+.2,z);for(let j=0;j<4;j++)pine(x-3+j*2,y+.2,z+(j%2?3.4:-3.6),2+rand()*2)}
  if(i===8){tarn(x,y+.1,z);for(let j=0;j<5;j++)pine(x-4+j*2,y+.2,z-5.4,2+rand()*3)}
  if(i===9){mill(x,y+.2,z);hay(x-3,y+.2,z+2.4)}
  if(i===11){mill(x+3,y+.2,z-1);pen(x-6,y+.2,z-2,6,4);flocks.push([x-3,y+.2,z,2.3,1.2]);hay(x+1,y+.2,z+3.4);hay(x-5,y+.2,z+3.8)}
  if(i===12){circle(x,y+.2,z);for(let j=0;j<6;j++)pine(x-5+j*2,y+.2,z+(j%2?6:-6.4),2.4+rand()*3)}
  if(i===14)ruin(x,y+.2,z)
  if(i===15){beacon(x+1,y+.2,z);pine(x-3,y+.2,z+2,4);pine(x-2,y+.2,z-3,3)}
  if([3,5,10,13].includes(i))for(let j=0;j<21;j++)pine(x+(j%5-2)*2.1,y,z+(floor(j/5)-2)*2,2+rand()*4)
  if(i===4)for(let j=0;j<4;j++){
   let Y=y+j*.79,X=x+j*2.7-4
   box(X,(Y+y)/2,z,2.9,Y-y+.34,11,wood);leaf(X,Y+.26,z,2.87,.28,11,2)
   for(let a=-4;a<=4;a+=4)pine(X,Y+.41,z+a,2+rand(),true)
  }
 })
 for(let j=0;j<13;j++)box(32+j,9.8+2*sin(j*PI/12),-69,1.2,1.7+abs(j-6)*.56,4,pick(rock))
 for(let j=0;j<12;j++){let h=2+rand()*6;box(-21+sin(j*PI/6)*2,8+h/2,-66+cos(j*PI/6)*2,1.1,h,1.12,pick(rock))}
 pine(-21,8,-66,10,true)
 // Switchback, customs arch, suspended crossing and descent.
 for(let j=0;j<=125;j++){
  let u=j/125,x=22-7*u+2*sin(18*u),y=-14.32+14*u,z=4-13*u
  box(x,y,z,2.5,.39,1.06,j%5?0xae815c:wood)
  if(j%5===0){box(x,y-6,z,1.8,11.7,1.3,pick(rock));beam(x,y-2,z,x-5,y-6,z,.55,wood)}
  if(j%14===7){box(x+1.1,y+.8,z,.16,1.6,.16,wood);lamp(x+1.1,y+1.7,z,.05)}
 }
 stack(24,5,-14.7,4,4)
 for(let s of [-1,1])box(25,-12.6,5+s*1.8,2.4,4.5,1.1,0xa49386)
 house(25,-10.4,5,4,1.8,.08,0x545666)
 stack(46,5,-20.2,6,5)
 for(let j=0;j<=25;j++){
  let u=j/25,x=27+15*u,y=-14.5-5.4*u-1.85*sin(PI*u)
  box(x,y,5,.67,.33,3,0xb78457)
  for(let s of [-1,1]){
   box(x,y+1.32,5+s*1.36,.7,.22,.22,rope)
   if(j%4===0){box(x,y+.7,5+s*1.36,.23,1.55,.23,wood);if(s>0&&j%8===0)lamp(x,y+1.8,5+s*1.36,.1);flags.push([x,y+1.32,5+s*1.36,pick([gold,0x9682ab,0x529296]),1])}
  }
 }
 for(let j=0;j<=64;j++){let x=47+13*sin(j*.143),z=6+j*.62,y=-20-.38*j;box(x,(y-46)/2,z,3.6,46+y,2.2,pick(rock));box(x,y,z,3.7,.32,2.35,0xa08068)}
 beam(21,-4,0,37,-10,-14,.24,wood)
 for(let j=0;j<2;j++)box(21+16*j,-6-6*j,-14*j,.5,5,.5,wood)
 // The river basin ends behind staggered ridgelines.
 box(0,-49,0,430,3,430,0x3a5a52)
 const river=z=>13*sin(z*.054)-3
 for(let i=-22;i<=22;i++)for(let j=-22;j<=22;j++){
  const X=i*6.4,Z=j*6.4,R=hypot(X,Z);if(R>136||R<14)continue
  const w=sin(X*.061+2)*cos(Z*.074)+.5*sin(X*.13+Z*.11),near=abs(X-river(Z))
  if(near<9)continue
  const h=1+(w>.45?1.5:w>0?.7:0)+max(0,min(R,112)-84)*.16,Y=-47.6+h
  if(w<-.35&&R<92){ // ploughed strips
   const c=pick([0xb79a57,0x8f9a4c,0xa87d4b,0x7d9a58]);box(X,Y-h/2,Z,6.3,h,6.3,soil)
   for(let k=0;k<4;k++)box(X,Y+.1,Z-2.4+k*1.6,6.2,.2,.98,c)
   if((i+j)%5===0)hay(X+1,Y+.1,Z)
  }else{leaf(X,Y-h/2,Z,6.44,h,6.44,w>.6?1:2);if(R<100)snow(X,Y-.1,Z,6.3,6.3)
   if(w>.1)for(let k=0;k<(w>.6?4:2);k++)pine(X+rand()*5-2.5,Y,Z+rand()*5-2.5,3+rand()*4)}
 }
 // Wooded lower slopes, bands of pale rock above them, broken teeth along the top.
 function ridge(n,R,low,tall,deep,tone,bands,wood){
  const at=(a,r,y,w,h,d,c)=>box(sin(a)*r,y,cos(a)*r,w,h,d,c,a)
  for(let i=0;i<n;i++){
   const a=i*tau/n,gap=abs(((a*3/tau+.17)%1)-.5)<.05?.66:1,wide=R*tau/n+.9
   const h=(low+tall*(.5+.27*sin(a*5+1)+.16*sin(a*13+2)+.09*sin(a*29)))*gap
   let Y=-47,front=R-deep
   for(let k=0;k<bands;k++){
    const t=h/bands*(.8+.4*rand()),green=k<wood,d=R+16-front
    if(green){leaf(sin(a)*(front+d/2),Y+t/2,cos(a)*(front+d/2),wide,t+.06,d,1+((i+k)&1),a)}
    else at(a,front+d/2,Y+t/2,wide,t+.06,d,tone[(k+(i*5%4===0?1:0))%tone.length])
    Y+=t
    const step=deep/bands*(.7+.6*rand()),mid=front+step/2
    if(green)for(let q=0;q<2;q++)pine(sin(a+(q-.5)*.03)*(front+.6+q),Y,cos(a+(q-.5)*.03)*(front+.6+q),2.6+rand()*3.4)
    else if(k<bands-1&&rand()<.7){leaf(sin(a)*mid,Y+.14,cos(a)*mid,wide,.34,step+.5,1+(i&1),a);if(rand()<.4)pine(sin(a)*mid,Y+.2,cos(a)*mid,2+rand()*2.6)}
    front+=step
   }
   const teeth=2+(i%3);for(let q=0;q<teeth;q++){const u=(rand()-.5)*wide*.7,w=wide*(.34+rand()*.3),H=2+rand()*7,r=front+2+rand()*7,x=sin(a)*r+cos(a)*u,z=cos(a)*r-sin(a)*u
    box(x,Y+H/2-.4,z,w,H,w*1.1,tone[q%tone.length],a);if(Y+H>-12){box(x,Y+H-.1,z,w+.14,.9,w*1.1+.14,0xe9e8e4,a);box(x-sin(a)*w*.54,Y+H-1.3,z-cos(a)*w*.54,w*.46,1.9,.3,0xe9e8e4,a)}else leaf(x,Y+H-.3,z,w+.12,.5,w*1.1+.12,1,a)}
   if(Y>-12)at(a,front+7,Y+.1,wide,.5,13,0xdfe1e4);else leaf(sin(a)*(front+7),Y+.1,cos(a)*(front+7),wide,.4,13,1,a)
  }
 }
 ridge(104,112,20,24,13,[0x9d8f8a,0xb3a59b,0x8a8089,0xc2b3a3],6,2)
 ridge(76,146,46,34,11,[0x8794ab,0x99a5b9,0x7a889f,0xa8b3c3],5,0)
 // Far falls come through the gaps
 const falls=[]
 for(const a of [2.62,3.36,.55,4.75,1.6]){
  const x=sin(a)*98,z=cos(a)*98,top=-47+(a===3.36?33:26);falls.push([x,z,top,a])
  for(let k=-1;k<=1;k++){box(x+cos(a)*k*1.1,(top-47)/2,z-sin(a)*k*1.1,1.12,top+47,1.2,k?0x8fc9cf:0xb9e3e4,a)}
  box(x,top+.2,z,4.4,.6,3,0x6cabbe,a);box(x-sin(a)*2,-46.4,z-cos(a)*2,7,1,6,0xb9e3e4,a);box(x-sin(a)*6,-46.7,z-cos(a)*6,6,.8,8,0x6cabbe,a)
 }
 for(let i=0;i<peaks.length;i++){
  let [X,Z,Y,R,D]=peaks[i]
  for(let j=0;j<10;j++){
   let a=j*tau/10+i*.74,x=X+sin(a)*(R+1),z=Z+cos(a)*(D+1),y=Y-4-9*(.5+.5*sin(i*7+j*3.7))
   if(i===4&&x<X)continue
   box(x,(y-47)/2,z,2.9,y+47,2.7,rock[(j+i)%5])
   leaf(x,y+.18,z,3,.38,2.83,j%3)
   if(j%3===0)pine(x,y+.4,z,2+(i+j)%3)
  }
 }
 for(let j=-80;j<=80;j++){
  let z=j*1.44,x=river(z)
  box(x,-46.4,z,9,.6,1.5,0x4f93a8);box(x+2.2*sin(j*.6),-46.05,z,3.4,.14,1.46,0x6fb4c2);if(j%5===0)box(x+3*sin(j*2.1),-45.95,z,1.6,.14,.7,0xceebea)
  for(let s of [-1,1]){box(x+s*5.6,-46.2,z,2.4,1.5,1.5,s*j%3?0xb8a67c:0xa08f70)
   if(j%3===0&&rand()<.7)pine(x+s*(7.6+rand()*2),-46,z,2.5+rand()*4)}
 }
  // The mill village by the river, with its bridge
 for(const [x,z,w,h] of [[19,25,5,4],[25,29,4,3.4],[20,33,3.6,3],[27,22,3.6,3.2],[-10,30,4,3.2],[-15,25,3.6,3],[-13,37,3.8,3.4]])house(x,-45.6,z,w,h,.3+rand()*.3,pick([0xa16538,0xbd8644,0x535b66]))
 for(let i=0;i<=16;i++){const u=i/16,x=-6+22*u,y=-45.4+3*sin(PI*u);box(x,y,28,1.5,.5,3.4,0xa49386);for(const s of [-1,1])box(x,y+.7,28+s*1.6,1.5,.9,.4,0x8d7f77);if(i%5===3)box(x,y-2,28,1.4,4,3,0x8d7f77)}
 const shelves=[[-18,-7,12],[-15,-9,14],[13,-7,14],[18,-10,12],[29,-15,2],[41,-19,8]]
 for(let [x,y,z] of shelves){box(x,y-1,z-1,5,1.94,5,rock[1]);leaf(x,y-.15,z,5.1,.3,3,2);beam(x,y-1,z,x-2,y-6,z-4,1.5,rock[0])}
 for(let j=0;j<10;j++)box(-6+j,-4.7,13.45,.8,.55,.72,0xa77a58)
 let season=-1,night=-1,last=-1
 function pose(x,y,z,yaw,pitch,roll,size){
  body.position.set(x,y,z);body.scale.setScalar(size);body.rotation.set(roll,yaw,pitch,'YZX');body.updateMatrix()
 }
 // Bird-local axes: bill +X, crown +Y, right wing +Z.
 const atlas=[
 // span, torso length, girth, chord, wingbeats, cruise, back, breast, flight feathers, coverts
 [3,.33,.155,.198,1.32,8.6,0x633824,0xab6036,0x382839,0x976039],
 [1.8,.37,.174,.18,2.45,6.6,0x242b42,0x3e5265,0x1b2034,0x526187],
 [1.2,.30,.111,.106,4.5,10.6,0x1c3449,0xffebcf,0x1c2542,0x365475],
 [1,.43,.216,.204,4.35,6.4,0x64768b,0xb6c1bc,0x31324c,0x8996a6],
 [2.6,.44,.152,.182,1.9,8.4,0x2a544a,0xbbc994,0x233e43,0x588560],
 [1.12,.26,.122,.154,5.6,6.2,0x533638,0xcd8559,0x362338,0x754959],
 [1.56,.36,.232,.218,2.05,5.8,0x88512f,0xffdfa8,0x49333b,0xc98c52],
 [3.4,.45,.18,.21,1.55,9,0x723629,0xe4af5b,0x422635,0xb86234]]
 const pigment=[0xefe1bd,0xe5ac44,0xd56638,0x171829,0xa7c3cd,0x48736b,0x936c70,0x5c3526,0x804846,0x996042,0x374556,0xcbb083,0x714528,0x936641,0xe9c899]
 for(const rec of atlas)for(let i=6;i<10;i++)pigment.push(rec[i])
 for(const c of pigment)colors.set(c,new T.Color(c))
 const ivory=pigment[0],amber=pigment[1],black=pigment[3]
 function plumage(o,t){
  const k=o.k,m=atlas[k],eagle=k===0,crow=k===1,sw=k===2,dove=k===3,bat=k===5,owl=k===6,drake=k===4||k===7,leather=bat||drake
  let L=m[1],H=m[2],chord=m[3],dark=m[6],bib=m[7],pen=m[8],mantle=m[9],f=o.spread,br=o.brake
  const phase=o.beat,glide=o.power,down=sin(phase),recover=sat(cos(phase)),foot=1-f+f*br
  let rest=1-f,look=.34*rest*sin(floor(t*.75+o.i)*7.4)+.26*o.bank
  pose(o.x,o.y,o.z,o.facing,o.pitch,o.bank,m[0])
  o.start=b.count
  // Keel, mantle, tapering rump and raised neck.
  box(-.012,0,0,L*.87,H*.69,H*.78,dark)
  box(-.021,0,0,L*.58,H*.54,H*.97,dark)
  box(.028,-H*.18,0,L*.68,H*.56,H*.86,bib,0,.14)
  box(.022,-H*.38,0,L*.52,H*.31,H*.64,bib,0,.09)
  box(L*.33,-H*.07,0,L*.258,H*.63,H*.7,dove?0x48736b:bib,0,.19)
  box(L*.418,0,0,L*.14,H*.48,H*.48,bib,0,-.05)
  box(-.014,H*.32,0,L*.66,H*.34,H*.67,mantle,0,.055)
  box(-L*.43,-.004,0,L*.32,H*.57,H*.6,dark,0,.09)
  let hx=L*(owl?.38:.53)-rest*.046+(drake?.13:0),hy=H*(owl?.53:dove?.61:.4)+rest*.055-.022*glide*down,hz=look*.1
  let n=owl?.213:bat?.106:sw?.091:dove?.141:.121
  beam(L*.27,.006,0,hx,hy,hz,n*.78,dove?0x48736b:dark)
  let crown=eagle?0xcbb083:dark
  box(hx,hy,hz,n,n*.74,n*.91,crown,look*.12,-o.pitch*.18)
  box(hx-n*.054,hy+.35*n,hz,n*.81,n*.26,n*.73,crown,look*.42)
  box(hx-n*.075,hy+.465*n,hz,n*.54,n*.115,n*.53,eagle?ivory:crown,look*.4)
  box(hx-.008,hy-.36*n,hz,n*.76,n*.26,n*.69,eagle?ivory:dark,look*.4)
  if(eagle||crow)box(hx-n*.47,hy-.022,hz,n*.44,n*.81,n*.72,eagle?0xcbb083:dark,0,-.37)
  if(crow)box(hx+.084,hy-.002,hz,.094,.018,.049,0x374556,look,-.13)
  if(owl)box(hx+n*.39,hy-.006,hz,.072,n*.89,n*1.14,ivory,look)
  if(sw)box(hx+.015,hy-.035,hz,.068,.041,.088,0xd56638)
  if(dove)box(hx-.029,hy-.085,hz,.12,.046,.129,0x48736b)
  let bill=drake?.148:crow?.115:sw?.041:eagle?.082:.058,bx=hx+n*.48
  box(bx+bill*.42,hy-.016,hz,bill,bat?.032:.042,n*.42,crow||bat||sw?black:drake?mantle:amber,look,-.09)
  if(eagle||owl||crow)box(bx+bill*.84,hy-.038,hz,.027,.043,.038,crow?black:amber,look,-.32)
  let blink=(t+.87+o.i*1.974)%4.7<.095
  for(let d=-1;d<=1;d+=2){
   let ex=hx+n*(owl?.58:.28),ez=hz+d*n*(owl?.278:.413)
   if(owl)box(ex,hy+.006,ez,.042,.092,.087,0x5c3526)
   box(ex+.009,hy+.012,ez+d*.004,owl?.042:.036,owl?.062:.031,owl?.06:.029,dove?0xd56638:crow||bat||sw?0xa7c3cd:amber)
   box(ex+(owl?.022:0),hy+.012,ez+d*.012,owl?.046:.022,blink?.006:owl?.044:.022,owl?.034:.018,black)
   if(!blink)box(ex+(owl?.045:.006),hy+.019,ez+d*.021,.01,.01,.01,ivory)
   if(eagle)box(ex-.005,hy+.038,ez,.062,.018,.031,0x936641,0,-.16)
   if(bat||drake)box(hx-.031,hy+.084,d*.041,.057,.107,.037,pen,0,-.49,d*.26)
   if(crow)box(hx-.02,hy-.06,d*.038,.09,.029,.026,0x374556,0,.38)
   if(!bat&&(foot>.06||eagle||owl)){
    let fx=-.105+.17*foot,fy=-H*.42-.127*foot,F=eagle||owl?amber:dove?0x804846:pen
    beam(-.042,-H*.34,d*.042,fx-.023,fy+.009,d*.046,.024,F)
    if(foot>.14)box(-.031,-H*.39,d*.041,.078,.071,.059,dark,0,.37)
    box(fx,fy,d*.046,.088,.018,.026,F)
    if(foot>.32)for(let j=-1;j<=1;j+=2)box(fx+.043,fy-.009,d*.046+j*.012,.051,.013,.013,black,j*.24,-.14)
   }
  }
  if(drake){
   for(let j=0;j<7;j++)box(-L*.5-j*.092,-.017*j+.034*sin(t*3-j*.7),.041*sin(t*2-j*.55),.114,.086-.009*j,.085-.008*j,dark)
   box(.01,H*.62,0,.19,.069,.039,bib)
  }else if(sw){
   for(let d=-1;d<=1;d+=2){box(-.26,0,d*.072,.283,.021,.041,pen,d*(.28+br*.32),.04);box(-.201,0,d*.027,.15,.028,.049,pen,d*.23)}
  }else if(!bat){
   for(let j=-2;j<=2;j++){
    let len=(crow?.253:.187)-abs(j)*(crow?.028:.009),a=j*(.084+.16*br+.045*abs(o.bank)),y=-.02+.03*br
    box(-L*.43-len*.41*cos(a),y,len*.48*sin(a)+j*.015,len,.026,.049,pen,a,.1-.35*br)
    if(eagle||dove)box(-L*.43-len*.58*cos(a),y+.006,len*.58*sin(a)+j*.015,.052,.034,.05,eagle?ivory:0xa7c3cd,a,.1-.35*br)
   }
  }
  if(o.fish){box(bx+bill*.69,hy-.062,hz,.052,.072,.27,0xa7c3cd);box(bx+bill*.69,hy-.059,hz+.135,.022,.105,.066,0x48736b)}
  for(let d=-1;d<=1;d+=2){
   if(f<.08){
    for(let j=0;j<5;j++)box(-.013-j*.04,.006-j*.008,d*(H*.44+.006*j),L*.59,H*(.68-j*.103),.045,j===0?mantle:j===1?dark:pen,0,.22)
    for(let j=0;j<3;j++)box(.015-j*.039,.034-j*.017,d*(H*.5+.014),.071,.026,.017,j===0?mantle:0x374556,0,.4)
    if(dove)for(let j=0;j<2;j++)box(-.055-j*.055,0,d*.128,.024,.098,.017,pen,0,-.24)
    continue
   }
   // Elbow trails on recovery. Wrist extension leads the next downstroke.
   let tuck=glide*recover**2,dihedral=eagle?.145:sw?.04:.098
   let shoulder=dihedral+glide*(.82*down+.13)+br*.51+d*o.bank*.089
   let elbow=dihedral+glide*(.96*sin(phase-.41)-.05)-tuck*.61+br*.29
   let wrist=dihedral+glide*.85*sin(phase-.82)-tuck*.75-.1+br*.24
   let X=.059,Y=H*.22,Z=H*.31
   for(let j=0;j<3;j++){
    let angle=j===0?shoulder:j===1?elbow:wrist,len=(j===0?.13:j===1?.137:.135)*f*(1-(j===1?.41:.11)*tuck)
    let dx=(j===0?-.063:j===1?.078-.05*tuck:sw?-.092:-.034)*f-.072*rest
    let dy=sin(angle)*len,dz=cos(angle)*len,mid=Y+dy*.5,side=d*(Z+dz*.5)
    let width=chord*(j===2?.64:j===0?1:.93)*(1-.14*tuck)
    box(X+dx*.5-.023,mid,side,width,.038,len+.022,j===1?mantle:dark,d*atan2(dx,len)*.35,0,-d*angle)
    if(leather){
     box(X+dx*.5-width*.61,mid,side,width*.83,.017,len+.016,mantle,0,0,-d*angle)
     beam(X+.045,Y,d*Z,X+dx+.045,Y+dy,d*(Z+dz),.027,pen)
     beam(X+dx+.045,Y+dy,d*(Z+dz),X+dx-width,Y+dy-.02,d*(Z+dz),.018,pen)
    }else if(j!==2){
     for(let a=0;a<3;a++){
      let v=(a+.5)/3
      box(X+dx*v-width*.58,Y+dy*v-.013,d*(Z+dz*v),width*.76,.025,len*.4+.008,owl&&a===1?mantle:pen,d*.19,.065,-d*angle)
     }
     for(let v=0;v<3;v++){let q=(v+.5)/3;box(X+dx*q-.032-v*.006,Y+dy*q+.017,d*(Z+dz*q),width*(.62-.08*v),.018,len*.36,(v===1&&eagle)?0x936641:j===0?mantle:dark,d*.15,0,-d*angle)}
     if(dove)box(X+dx*.5-.07,mid+.022,side,.036,.016,len+.012,pen,0,0,-d*angle)
    }else{
     let count=eagle?6:sw?3:5
     for(let a=0;a<count;a++){
      let v=a/(count-1),length=(sw?.175:eagle?.144:.119)*(1-.32*v*v)*f,fan=(.06+v*(eagle?1.28:.87)+br*.3)+(sw?.59:0)
      let xx=X+dx+.028-v*width*.95,zz=Z+dz*(.94-.43*v),yy=Y+dy*(.94-.43*v)
      let lateral=length*cos(fan)
      box(xx-length*.48*sin(fan),yy+lateral*.46*sin(angle),d*(zz+lateral*.46*cos(angle)),eagle?.025:.035,.019,length+.024,a===1&&owl?mantle:pen,-d*fan,0,-d*angle)
     }
    }
    X+=dx;Y+=dy;Z+=dz
   }
  }
  o.end=b.count
 }
 const birds=[],obstacles=[],dragons=Array.from({length:32},()=>({x:0,y:0,z:0,vx:0,vy:0,vz:0,valid:false,r:0}))
 const clamp=(x,l,h)=>max(l,min(h,x)),wrap=x=>atan2(sin(x),cos(x))
 function wall(x,z,w,d,top,bottom=-55){obstacles.push({x,z,w:w/2,d:d/2,top,bottom})}
 wall(0,0,45,27,.4);wall(0,10,51,5.7,.8,-4)
 wall(-15,-7.9,6,6,18.7);wall(17.8,-8,4.7,4.7,14);wall(-10.6,-9.2,4.2,4.2,12.4)
 wall(11.4,-8.6,10,6.9,11.5);wall(-4,-9.6,9.5,5.5,8.4);wall(3.1,-10,6.6,5.6,7)
 wall(-18.7,-1.2,5.6,5.1,6);wall(18,-2.6,5.8,5.5,5.9)
 wall(0,-2.91,24,6.5,8.5);wall(5,14.3,9,3.5,-4);wall(-9.5,14.7,4,3.5,-4)
 for(let s=-1;s<=1;s+=2)wall(16*s,10,2.4,6.6,4)
 const coreCount=obstacles.length
 for(let j=0;j<peaks.length;j++){let [x,z,y,r,d]=peaks[j];wall(x,z,r*2+3,d*2+3,y+(j<3?10:j===7?11:7))}
 wall(39,-69,16,5,14);wall(25,5,5,6,-5)
 // Each berth owns a unique contact point and a clear outward approach.
 function add(k,i,x,y,z,angle,high){
  let m=atlas[k],j=birds.length,n=m[0],py=y+n*(m[2]*.42+.146)
  birds.push({k,i,j,x,y:py,z,hx:x,hy:py,hz:z,facing:angle,yaw:angle,pitch:0,bank:0,beat:j*2.399,spread:0,brake:0,power:0,vx:0,vy:0,vz:0,high,active:false,mode:0,age:0,delay:0,fish:false,r:n*.275,start:0,end:0,ax:0,ay:0,az:0,phase:angle,hunt:-1,caught:true,bugX:0,bugY:0,bugZ:0,roll:0})
 }
 add(0,0,-3,-10.99,-39,-1,21)
 // House rule: very few birds. One eagle over the valley, two ravens on the tower, one owl at night.
 add(1,0,-16.6,12.08,-5.38,-1.57,14);add(1,1,-13.4,12.08,-5.38,-1.57,15.21)
 add(6,0,16.52,8.82,-6.26,-1.57,10)
 let initialized=false,duskStart=-100,previousDusk=false
 
 function traffic(s,elapsed){
  for(let j=0;j<dragons.length;j++){
   let a=dragons[j],v=s.wyverns[j]
   if(!v||!v.flying){a.valid=false;continue}
   let d=a.valid&&elapsed>.0001?1/elapsed:0
   a.vx=clamp((v.x-a.x)*d,-28,28);a.vy=clamp((v.y-a.y)*d,-16,16);a.vz=clamp((v.z-a.z)*d,-28,28)
   a.x=v.x;a.y=v.y;a.z=v.z;a.r=2.25+min(2.6,v.size||1);a.valid=true
  }
 }
 function perch(o){
  o.x=o.hx;o.y=o.hy;o.z=o.hz;o.facing=o.yaw=-PI/2;o.vx=o.vy=o.vz=o.bank=o.pitch=o.spread=o.brake=o.power=o.mode=o.age=0;o.fish=false
 }
 function schedule(o,s,t,reset){
  let k=o.k,i=o.i,night=s.dark>.64,dusk=s.dusk>.32&&s.dayT>43200
  o.active=k===0?s.extended||s.eagle:k===2?s.extended&&s.season<2&&!night:k===4?s.extended&&dusk:k===5?s.extended&&(night||dusk):k===6?night||dusk:k===7?s.extended&&!night:true
  if(!o.active){perch(o);return}
  let scare=(k===1||k===3)&&(s.fire||s.pageant)
  if(k===1||k===3)for(let j=0;j<min(s.wyverns.length,32);j++){
   let a=dragons[j]
   if(a.valid&&(a.x-o.hx)**2+(a.y-o.hy)**2+(a.z-o.hz)**2<196)scare=true
  }
  if(scare)o.delay=t+(k===1?3:7)+i*.13
  const storm=s.thunder||s.fog>.64||s.rain>.52
  let fly=k===5?t-duskStart>i*1.04:k===6?night&&sin(t*.113)>.27:k===1?(!night&&(t+i*6)%42<25):k===3?(!night&&(t+i*.16)%33<22):k===4||k===7||(!night&&(k!==2||s.season<2))
  fly=!storm&&(fly||t<o.delay||k===0&&s.eagle)
  if(s.still){perch(o);return}
  if(reset&&fly&&k!==5){
   let a=k===3?.86+i*.13:o.j*2.4
   o.phase=a;o.mode=2;o.age=5;o.spread=1;o.power=.5
   o.x=k===0?22:k===1?-6+19*cos(a):k===2?18*cos(a):k===3?-5+i*1.17:k===4?-54+i*10:k===7?33:12
   o.z=k===0?-18:k===1?6+10*sin(a):k===2?22+4*sin(a):k===3?4+abs(i-4)*1.26:k===4?-55:k===7?-43:16
   o.y=o.high;o.yaw=k===3?0:atan2(-cos(a),-sin(a));o.facing=o.yaw;o.vx=cos(o.yaw)*atlas[k][5];o.vz=-sin(o.yaw)*atlas[k][5]
  }else if(fly&&(o.mode===0||o.mode===3||o.mode===4)){
   o.mode=1;o.age=0;o.fish=false;o.vy=2.6
  }else if(!fly&&(o.mode===1||o.mode===2)){o.mode=3;o.age=0}
 }
 // Relative closest approach with a bounded prediction horizon.
 function avoid(o,x,y,z,vx,vy,vz,r,h,weight){
  let dx=o.x-x,dy=o.y-y,dz=o.z-z
  if(abs(dx)>21||abs(dy)>18||abs(dz)>21)return
  let u=o.vx-vx,v=o.vy-vy,w=o.vz-vz,dt=clamp(-(dx*u+dy*v+dz*w)/(.01+u*u+v*v+w*w),0,h)
  dx+=dt*u;dy+=dt*v;dz+=dt*w
  let l2=dx*dx+dy*dy+dz*dz
  if(l2>=r*r)return
  if(l2<.0001){dy=o.j%2?1:-1;l2=1}
  let l=Math.sqrt(l2),g=weight*(1-l/r)/(l*(.36+dt))
  o.ax+=dx*g;o.ay+=dy*g;o.az+=dz*g
 }
 function course(o,s,t,h){
  let k=o.k,i=o.i,m=atlas[k],speed=m[5],x=o.x,y=o.y,z=o.z,tx,ty=o.high,tz
  let a=o.phase,bankTarget=0,br=0,turn=k===2?5.7:k===5?6.9:k===0?1.38:2.55
  o.age+=h
  if(o.mode===1){
   let u=ease(o.age/.72)
   tx=o.hx;tz=o.hz+(k===0?9:5);ty=o.hy+(k===5?7:5)*u+1
   speed*=.78
   if(o.age>1.19){o.mode=2;o.age=0}
  }else if(o.mode>=3){
   let dist=hypot(x-o.hx,z-o.hz-4)
   tx=o.hx;ty=o.hy+2.6;tz=o.hz+4
   if(k===0||k===7||k===4){if(dist>5)ty=21;else ty=o.hy+3}
   if(o.mode===3&&dist<2.1&&abs(y-ty)<2.6){o.mode=4;o.age=0}
   if(o.mode===4){
    tx=o.hx;ty=o.hy;tz=o.hz;let l=hypot(x-tx,y-ty,z-tz)
    br=sat(1-l/6);speed=clamp(l*2,.32,speed)
    if(l<.052){perch(o);return}
   }else speed=min(speed,1.8+dist*1.44)
  }else if(k===0){
   if(s.eagle){
    let prey=null
    for(let j=0;j<s.wyverns.length;j++){let v=s.wyverns[j];if(v.flying&&(!prey||abs(v.z-11)<abs(prey.z-11)))prey=v}
    let q=(t%9)/9,dive=ease((q-.12)*3.9)*(1-ease((q-.52)*5))
    tx=(prey?prey.x:0)+16*cos(q*tau);tz=(prey?prey.z:11)+6*sin(q*tau);ty=22+(max(6,(prey?prey.y:4)+3.8)-22)*dive;speed=10+7*dive;turn=2.23
   }else{
    tx=-4+27*cos(a);tz=-12+19*sin(a);ty=19.9+sin(a*2)*1.6+s.lift*.78;speed=8.4+1.7*sin(a)
   }
  }else if(k===1){
   tx=-3+(17+i*.98)*cos(a);tz=4+(9+i*.88)*sin(a);ty+=1.54*sin(a*2+i)
   if(i===5&&o.age>7)o.fish=false
  }else if(k===3){
   let p=t*.325+.75,off=i-4
   tx=18*cos(p)-off*1.53*sin(p)-abs(off)*1.18*cos(p)
   tz=8+12*sin(p)+off*1.53*cos(p)-abs(off)*1.18*sin(p)
   ty=14.3+.41*abs(off)+sin(p*2+i*.23)
   speed=clamp(hypot(x-tx,z-tz)*1.31,4.8,9)
  }else if(k===2){
   tx=19*cos(a);tz=23+4.3*sin(a)+1.2*sin(a*3+i);ty=-2.25+1.65*sin(3*a+i*.5)
   speed=10.8+1.5*cos(3*a)
  }else if(k===5||k===6){
   tx=(k===6?20:4.7)*cos(a)+(k===6?0:i%2?16:-16);tz=15.6+(k===6?6:3.4)*sin(a);ty+=1.28*sin(a*3.23)
  }else{
   tx=k===4?-51+11*cos(a):11+47*cos(a);tz=k===4?-57+6*sin(a):-46+7*sin(a);ty+=sin(a*2)*2
  }
  if((k===2||k===5)&&o.mode===2){
   let cycle=floor(t*.33+i*.437)
   if(o.hunt!==cycle){
    o.hunt=cycle;o.bugX=tx;o.bugY=ty;o.bugZ=tz;o.caught=false
   }
   if(!o.caught){
    tx=o.bugX+.36*sin(8*t+i);ty=o.bugY+.33*sin(6*t+i);tz=o.bugZ+.41*cos(7*t+i)
    if((x-tx)**2+(y-ty)**2+(z-tz)**2<.8)o.caught=true
   }
  }
  let dx=tx-x,dz=tz-z,len=hypot(dx,dz),factor=hypot(o.vx,o.vz)
  if(o.mode===2&&len<max(3,speed*.73)||o.age>2&&o.mode===2)o.phase+=h*(k===0?.344:k===1?.38:k===2?.73:k===4?.46:k===5?1.67:k===6?.37:.198)
  let desired=-atan2(dz,dx),yaw=wrap(desired-o.yaw)
  let omega=clamp(yaw*(o.mode===4?9:3.25),-turn,turn)
  if(o.mode===4)omega=clamp(yaw*9,-7,7)
  o.yaw=wrap(o.yaw+omega*h)
  let vertical=clamp((ty-y)*(o.mode===4?2.8:1.57),-speed*.82,speed*.78)
  let vx=cos(o.yaw)*speed,vz=-sin(o.yaw)*speed
  if(o.mode===4){vx=dx*2.22;vz=dz*2.22;vertical=(ty-y)*2.22}
  if(o.mode===3&&len<6){vx=dx*1.72;vz=dz*1.72;vertical=clamp((ty-y)*1.48,-8,8)}
  // Accelerate relative to air. Lift falls with airspeed and bank.
  let wx=s.wx*.36,wz=s.wz*.36,air2=(o.vx-wx)**2+(o.vz-wz)**2
  let drag=.042*Math.sqrt(air2)+br*1.76,load=clamp(air2/(m[5]*m[5]),0,1.6)
  let lift=9.81*load*cos(o.bank)+s.lift*.48
  let power=sat((9.81-lift+vertical*2.1+(speed-factor)*1.6+drag*1.4)/9.81)
  if(k===0&&o.mode===2&&vertical<.8&&factor>6)power*=.18
  if(k===2||k===5||k===3)power=max(power,k===5?.92:k===3?.71:.51)
  o.power+=(max(power,br*.9)-o.power)*min(1,h*6)
  let gain=o.mode===4?10:o.mode===3?5:k===5||k===2?5.4:3.65
  let thrust=drag*speed+max(0,-o.vy)*.73+o.power*.78
  o.ax=(vx-o.vx)*gain+cos(o.yaw)*thrust-(o.vx-wx)*drag
  o.az=(vz-o.vz)*gain-sin(o.yaw)*thrust-(o.vz-wz)*drag
  o.ay=lift-9.81+clamp(9.81-lift,-7,10)*.83+(vertical-o.vy)*gain+o.power*1.33
  if(o.mode===4){o.ax=(vx-o.vx)*10;o.ay=(vertical-o.vy)*10;o.az=(vz-o.vz)*10}
  if(o.mode!==4){
   for(let j=0;j<birds.length;j++){
    let v=birds[j];if(v===o||!v.active||abs(v.x-x)>10||abs(v.z-z)>10)continue
    avoid(o,v.x,v.y,v.z,v.vx,v.vy,v.vz,(v.r+o.r)*1.94,.68,12)
    if(k===3&&v.k===3&&v.mode===2&&o.mode===2){o.ax+=(v.vx-o.vx)*.12;o.az+=(v.vz-o.vz)*.12}
   }
   for(let j=0;j<min(32,s.wyverns.length);j++){
    let v=dragons[j];if(v.valid)avoid(o,v.x,v.y,v.z,v.vx,v.vy,v.vz,v.r+o.r+2.35,.92,38)
   }
  }
  let n=s.extended?obstacles.length:coreCount
  if(o.mode===2||o.mode===3)for(let j=0;j<n;j++){
   let w=obstacles[j],px=x+o.vx*.59,pz=z+o.vz*.59
   if(abs(px-w.x)>w.w+o.r+1||abs(pz-w.z)>w.d+o.r+1||y+o.vy*.59>w.top+1+o.r||y<w.bottom-1)continue
   if(o.mode===3&&len<6)continue
   if(y>w.top-5)o.ay+=min(42,13*(w.top+o.r+1.4-y)-o.vy*4)
   else if(abs(px-w.x)-w.w>abs(pz-w.z)-w.d)o.ax+=px>w.x?39:-39
   else o.az+=pz>w.z?39:-39
  }
  o.vx+=clamp(o.ax,-53,53)*h;o.vy+=clamp(o.ay,-45,45)*h;o.vz+=clamp(o.az,-53,53)*h
  o.x+=o.vx*h;o.y+=o.vy*h;o.z+=o.vz*h
  bankTarget=clamp(atan2(omega*factor,9.81),-1.07,1.07)*(1-br)
  o.roll+=h*(54*(bankTarget-o.bank)-12*o.roll);o.bank+=o.roll*h
  o.pitch+=h*6*(clamp(atan2(o.vy,max(1,factor))*.76+.38*br,-.93,.87)-o.pitch)
  o.brake=br;o.spread=o.mode===1?ease(o.age/.24):o.mode===4?ease((len-.03)/.73):1
  let heading=abs(o.vx)+abs(o.vz)>.35?atan2(-o.vz,o.vx):o.yaw
  o.facing=wrap(o.facing+wrap(heading-o.facing)*min(1,h*11))
  o.beat+=tau*m[4]*h*(.76+.39*o.power+.15*br)
 }
 // Positional contact solve follows predictive steering. Correct closing velocity too.
 function project(o,x,y,z,r){
  let dx=o.x-x,dy=o.y-y,dz=o.z-z,l2=dx*dx+dy*dy+dz*dz
  if(l2>=r*r)return
  if(l2<1e-8){dy=1;l2=1}
  let l=Math.sqrt(l2),frac=(r-l)/l,dot=min(0,(dx*o.vx+dy*o.vy+dz*o.vz)/l2)
  o.x+=dx*frac;o.y+=dy*frac;o.z+=dz*frac
  o.vx-=dx*dot;o.vy-=dy*dot;o.vz-=dz*dot
 }
 function solve(o,s){
  if(!o.active||!o.mode)return
  for(let i=0;i<birds.length;i++){
   let p=birds[i]
   if(p===o||!p.active||abs(o.x-p.x)>2.2||abs(o.z-p.z)>2.2)continue
   project(o,p.x,p.y,p.z,o.r+p.r)
  }
  for(let i=0;i<min(32,s.wyverns.length);i++){
   let a=dragons[i];if(a.valid)project(o,a.x,a.y,a.z,a.r+o.r)
  }
  const n=s.extended?obstacles.length:coreCount
  for(let j=0;j<n;j++){
   let w=obstacles[j],r=o.r,dx=w.w+r-abs(o.x-w.x),dz=w.d+r-abs(o.z-w.z),dy=w.top+r-o.y,below=o.y-w.bottom+r
   if(dx<=0||dz<=0||dy<=0||below<=0)continue
   if(o.mode===3&&abs(o.x-o.hx)<2&&abs(o.z-o.hz-4)<2.1&&o.y>o.hy)continue
   if((o.mode===1||o.mode===4)&&abs(o.x-o.hx)<1.6&&abs(o.z-o.hz)<4.8&&o.y>=o.hy-.22)continue
   if(min(dy,below)<min(dx,dz)){o.y+=dy<below?dy:-below;o.vy=dy<below?max(0,o.vy):min(0,o.vy)}
   else if(dx<dz){let sign=o.x<w.x?-1:1;o.x+=sign*dx;o.vx=sign*max(0,o.vx*sign)}
   else{let sign=o.z<w.z?-1:1;o.z+=sign*dz;o.vz=sign*max(0,o.vz*sign)}
  }
 }
 function fauna(s,t,dt){
  b=animals;b.count=0;local=true
  let ground=s.still||s.thunder||s.rain>.52||s.fog>.64
  let dusk=s.dusk>.32&&s.dayT>43200
  if(dusk&&!previousDusk)duskStart=t
  previousDusk=dusk
  let reset=!initialized||dt>3
  traffic(s,dt)
  for(let j=0;j<birds.length;j++)schedule(birds[j],s,t,reset)
  initialized=true
  let steps=reset||s.still?0:Math.ceil(dt*40-.000001)
  for(let l=0;l<steps;l++){
   let h=dt/steps
   for(let i=0;i<birds.length;i++){let o=birds[i];if(o.active&&o.mode)course(o,s,t-dt+(l+1)*h,h)}
   for(let i=0;i<birds.length;i++)solve(birds[i],s)
   for(let i=0;i<birds.length;i++){let o=birds[i];if(!o.mode)continue;for(let j=0;j<min(32,s.wyverns.length);j++){let v=dragons[j];if(v.valid)project(o,v.x,v.y,v.z,v.r+o.r+.08)}}
  }
  for(let j=0;j<birds.length;j++){
   let o=birds[j]
   if(!o.active)continue
   let roll=o.bank
   if(o.k===1&&o.i===5&&o.mode===2)o.bank+=tau*ease((o.age-2.5)/1.25)
   plumage(o,t);o.bank=roll
   if((o.k===2||o.k===5)&&o.mode===2&&!o.caught){
    local=false;box(o.bugX+.36*sin(8*t+o.i),o.bugY+.33*sin(6*t+o.i),o.bugZ+.41*cos(7*t+o.i),.145,.117,.128,amber);local=true
   }
  }
  if(s.extended){
   for(let j=0;j<6;j++){
    const L=shelves[j],q=t*.61+j,A=ground||j===0?0:1,x=L[0]+A*1.4*sin(q),jump=A&&j===2?max(0,sin(q*2))**8:0
    pose(x,L[1]+.43+jump,L[2],cos(q)<0?PI:0,.14*jump,0,1)
    box(0,0,0,.89,.48,.44,cream);box(.39,.22,0,.36,.55,.32,0xe3c497,0,.36);box(.55,.37,0,.46,.31,.32,cream);box(.74,.32,0,.16,.16,.28,soil)
    for(let d=-1;d<=1;d+=2){
     box(.47,.65,d*.12,.12,.43,.104,ink,0,.48);box(.33,.82,d*.12,.23,.09,.11,ink);box(.61,.41,d*.16,.06,.07,.045,ink)
     for(let e=-1;e<=1;e+=2){
      let a=sin(5.6*sin(q)+PI*(d+e)/2)*A,xx=e*.3+a*.106,yy=-.37+max(0,a*cos(q))*.09
      box(xx,-.24,d*.14,.124,.33,.12,0xe3c497,0,a*.25);box(xx,yy,d*.14,.16,.12,.14,ink)
     }
    }
   }
  }
  if(s.extended)flocks.forEach(([x,y,z,w,d],f)=>{for(let j=0;j<5;j++){
   const q=ground?j:t*.11+j*1.7,X=x+w*sin(q+f)*(.4+.14*j),Z=z+d*cos(q*1.3+j),eat=ground?1:sat(sin(t*.5+j*2)*3)
   pose(X,y,Z,atan2(d*1.3*sin(q*1.3+j),w*cos(q+f)),0,0,1)
   box(0,.62,0,1,.56,.62,cream);box(-.05,.86,0,.76,.16,.5,0xfff9e9);box(.6,.72-.3*eat,0,.36,.34,.32,0x4a4350)
   for(const u of [-.3,.3])for(const v of [-.18,.18])box(u,.18,v,.14,.36,.14,0x4a4350)
  }})
  local=false;animals.instanceMatrix.needsUpdate=true;animals.instanceColor.needsUpdate=true
 }
 function update(s){
  let dt=last<0?1:max(0,s.t-last),t=s.still?0:s.t
  last=s.t;land.visible=s.extended
  fauna(s,t,dt)
  if(!s.extended)return
  if(season!==s.season){
   season=s.season
   for(let j=0;j<kinds.length;j++)leaves.setColorAt(j,colors.get(greens[season][kinds[j]]))
   leaves.instanceColor.needsUpdate=true
  }
  ice.visible=season===3||s.snow>.21
  let darkness=floor(s.dark*40+s.dusk*12)+(season===3?100:0)
  if(night!==darkness){
   night=darkness;b=lamps;b.count=0
   for(let j=0;j<lights.length;j++){let p=lights[j];if((season!==3||j%3)&&p[3]*40<darkness%100)box(p[0],p[1],p[2],.44,.55,.32,j%2?gold:cream)}
   b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true
  }
  b=moving;b.count=0
  let u=.5-.5*cos(t*.17),x=21+16*u,y=-4-6*u,z=-14*u
  for(let j=-1;j<=1;j+=2)beam(x,y,z,x+j*.86,y-2,z,.18,rope)
  box(x,y-2.3,z,2.36,1,1.68,wood)
  for(let j=-1;j<=1;j+=2)box(x+j*.49,y-1.72,z,.78,.84,1.1,0xd4b47c)
  for(let j=0;j<flags.length;j++){
   let p=flags[j],a=atan2(-s.wz,s.wx||1),w=p[4]?.54:2.2
   for(let k=0;k<4;k++){let r=w*(k+.5)/4;box(p[0]+r*cos(a),p[1]-.26+.18*r*sin(t*3-k),p[2]-r*sin(a),w*.29,p[4]?.64:1.1,.22,p[3],a)}
  }
  for(let j=0;j<chimneys.length;j++)for(let k=0;k<4;k++){
   let p=chimneys[j],a=(t*.49+k+j*.53)%4
   box(p[0]+sin(a+j)*.48+s.wx*a*.08,p[1]+a,p[2]+s.wz*a*.08,.52+.2*a,.75,.64+.16*a,0xb6b4b1)
  }
  for(let j=0;j<38;j++)box(-11+(j%8)*.45,-6-(t*12+j*7.13)%38,16.2,.34,1+j%3,.33,0xceebea)
  const misty=clamp(.35+s.fog*1.2+.6*max(0,1-abs(s.dayT-22000)/5200)+(s.rain>.2?.25:0),0,1),cloud=s.dark>.55?0x7a87ac:s.dusk>.5?0xf0d9c8:0xf2f1ea,low=s.dark>.55?0x67739a:s.dusk>.5?0xd7bcb8:0xcfdadf
  for(let j=0;j<floor(6+22*misty);j++){
   const a=j*2.4+t*.0032,r=40+(j*13)%50,X=r*cos(a),Z=r*sin(a),Y=-31+(j*7)%13+6*s.fog+.5*sin(t*.12+j),w=3.6+(j*5)%5
   for(let k=0;k<11;k++){const u=(k*.618)%1*2-1,v=(k*.7549+.2)%1*2-1,q=1-abs(u)*.75,e=w*(.24+.2*((k*7)%5)/5)*(.55+q*.6);box(X+u*w,Y+e*.42+q*.5,Z+v*w*.42,e*1.25,e*.84,e*1.1,k%4===0?low:cloud)}
  }
  if(season===2)for(let j=0;j<48;j++)box(42+sin(j*3)*4+sin(t+j),-9-(t+j*.57)%13,-17+cos(j)*6,.36,.28,.38,0xdc8334,t+j)
  for(const [x,y,z] of mills)for(let j=0;j<4;j++){const a=t*(.35+min(.9,hypot(s.wx,s.wz)*.12))+j*PI/2;box(x+cos(a)*1.9,y+sin(a)*1.9,z,3.6,.16,.14,wood,0,a);box(x+cos(a)*2.3-sin(a)*.34,y+sin(a)*2.3+cos(a)*.34,z+.02,2.5,.7,.08,cream,0,a)}
  for(const [x,z,top,a] of falls)for(let j=0;j<7;j++){const q=(t*7+j*6.1)%(top+45);box(x+cos(a)*((j%3)-1)*.9-sin(a)*.7,top-q,z-sin(a)*((j%3)-1)*.9-cos(a)*.7,.7,2.6,.3,0xeaf7f5,a)}
  b.instanceMatrix.needsUpdate=true;b.instanceColor.needsUpdate=true
 }
 for(const palette of greens)for(const c of palette)if(!colors.has(c))colors.set(c,new T.Color(c))
 for(const c of [ink,cream,gold,rope,wood,soil,0x99dada,0xe9be7c,0xe3c497,0xd4b47c,0xb6b4b1,0xceebea,0x7a87ac,0xb1c5cb,0xdc8334,0xf0d9c8,0xf2f1ea,0x67739a,0xd7bcb8,0xcfdadf,0xeaf7f5,0xfff9e9,0x4a4350,...flags.map(p=>p[3])])if(!colors.has(c))colors.set(c,new T.Color(c))
 return {land,wildlife,update,birds,obstacles,dispose(){scene.remove(land,wildlife);geometry.dispose();for(const m of sets)m.dispose()}}
}
