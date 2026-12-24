// Mind the Rift | The railway town around the platform
export function createMindTheRiftDistrict({T,scene,mat,lit}){
 const land=new T.Group(),wildlife=new T.Group(),geo=new T.BoxGeometry(),o=new T.Object3D(),col=new T.Color(),root=new T.Matrix4()
 scene.add(land,wildlife)
 let seed=372,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const {sin,cos,PI,atan2,abs,min,max,floor,hypot}=Math,tau=2*PI,clip=x=>max(0,min(1,x)),ease=x=>(x=clip(x),x*x*(3-2*x)),wave=x=>.5-.5*cos(tau*clip(x))
 const batches=[]
 function batch(parent,n,m=mat){
  let a=new T.InstancedMesh(geo,m,n);a.count=0;a.frustumCulled=false;parent.add(a);batches.push(a);return a
 }
 const town=batch(land,11000),leaf=batch(land,1300),snow=batch(land,900),light=batch(land,900,lit),life=batch(land,800),fauna=batch(wildlife,1800),glow=batch(wildlife,100,lit)
 let mesh=town,local=false
 function box(c,x,y,z,w,h,d,rz=0,ry=0,rx=0){
  let i=mesh.count++
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz,'YXZ');o.updateMatrix()
  if(local)o.matrix.premultiply(root)
  mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,col.setHex(c))
 }
 function pose(x,y,z,yaw,pitch=0,bank=0){
  local=true;o.position.set(x,y,z);o.scale.setScalar(1);o.rotation.set(bank,yaw,pitch,'YZX');o.updateMatrix();root.copy(o.matrix)
 }
 const G=-3.8,cream=0xe2d8b9,stone=0x9f9986,ink=0x29343c,slate=0x45545c,brick=0x925544,moss=0x738955,wood=0x724e3e,sea=0x396875,steel=0x859298,gold=0xffc06b,red=0x993f33,green=0x325b4b
 const sides=[-1,1],walls=[brick,0xa66c51,0x875243,0xb88767,0x956559,0x927360],roofs=[slate,0x514d4e,0x47494c,0x645658]
 function beam(c,x,y,z,X,Y,Z,w,h=w){
  let l=hypot(X-x,Z-z);box(c,(x+X)/2,(y+Y)/2,(z+Z)/2,hypot(l,Y-y),h,w,atan2(Y-y,l),atan2(z-Z,X-x))
 }
 function cap(x,y,z,w,d){mesh=snow;box(0xe0eaeb,x,y+.08,z,w,.16,d);mesh=town}
 box(0x71845e,0,G-1,0,440,2,440)
 for(let j=0;j<3;j++)for(let i=0;i<52;i++){
  let a=i*tau/52,r=83+j*24+rand()*9,h=5+j*5+rand()*9,x=r*cos(a),z=r*sin(a)
  for(let k=0;k<3;k++)box([0x788d76,0x849d8d,0xa3b6ab][j],x,G+h*(.32+k*.09)-.2,z,26-k*7,h*(.64+k*.18),26-k*6,0,a)
 }
 for(let i=0;i<96;i++){
  let x=i%12*14-77,z=floor(i/12)*21-74
  if(abs(x)<58&&abs(z)<49)continue
  box([0x8c995d,0x657d51,0xaba069,0x819060][i%4],x,G,z,13.7,.16,20.6)
  box(green,x-6.8,G+.26,z,.43,.52,20)
 }
 // Two high streets and their cross streets
 for(let s of sides){
  box(slate,27*s,G,0,4.8,.18,162)
  for(let i=-72;i<74;i+=3)box(stone,27*s,G+.14,i,.1,.09,1.3)
  for(let k of sides)box(stone,27*s+2.9*k,G+.08,0,.98,.32,132)
 }
 for(let z of [-46,-20,36,49])box(slate,0,G+.06,z,116,.25,3.6)
 // Broadwater bends under the east railway
 function channel(x,z,l,a,w){
  pose(x,0,z,a);box(sea,0,-3.73,0,l,.46,w)
  for(let s of sides){
   box(stone,0,-3.48,s*(w/2+.42),l,.76,.84)
   box(cream,0,-3.07,s*(w/2+.08),l,.18,.3)
   for(let i=1;i<l;i+=2.3)box(0x776f61,i-l/2,-3.33,s*(w/2-.02),1.88,.26,.12)
  }
  for(let i=0;i<l;i++)box(i%3?0x50808a:0x80a19a,(rand()-.5)*l,-3.47,(rand()-.5)*(w-.6),.4+rand()*1.7,.07,.11)
  local=false
 }
 channel(-27,23,130,0,11);channel(38,-32,99,PI/2,8)
 box(sea,40,-3.71,23,4.1,.43,11);box(stone,42.4,-3.45,23,.8,.7,11)
 box(0xb39d77,-24,-3.6,30,132,.44,2.2)
 for(let s of sides){
  let x=s*27
  box(slate,x,-2.12,23,6,.52,13)
  for(let d of sides){
   beam(slate,x,G+.02,23+d*14,x,-2.12,23+d*6.5,6,.52)
   box(cream,x+d*2.84,-1.57,23,.26,.68,13)
   box(brick,x,-2.86,23+d*5.9,6,1.46,1)
  }
 }
 for(let s of sides)box(0x726d60,-16,-3.23,23+s*4,13,1.2,2.8)
 for(let i=0;i<8;i++)box(ink,-21+i*1.5,-2.48,19,.29,.38,.3)
 // Viaduct parapets, stepped arch springers and track furniture
 box(brick,58,-.64,5.75,74,1.13,10.45)
 box(stone,58,-.09,5.75,74,.19,10.76)
 for(let x of [22,32,44,53,62,71,80,89]){
  for(let k=0;k<4;k++)box(k===3?stone:brick,x,-2.55+k*.49,5.75,1.72+k*k*.51,2.66-k*.43,10.52)
 }
 for(let z of [2,4.5,7,9.5,-40]){
  let far=z<0,y=far?G+.26:0,x=far?0:57.85,l=far?164:74.3
  box(slate,x,y+.04,z,l,.12,2.36)
  for(let i=0;i<l;i+=.66)box(wood,x-l/2+i,y+.15,z,.24,.14,2.04)
  for(let s of sides)box(steel,x,y+.27,z+s*.66,l,.14,.15)
 }
 for(let s of sides)box(ink,21.56,.56,9.5+s*.66,.28,.52,.31)
 box(red,21.56,.84,9.5,.36,.22,1.95)
 for(let z of [.46,11.06]){
  box(cream,58,.26,z,74,.57,.32)
  for(let i=22;i<94;i+=3)box(wood,i,.47,z,.43,1,.47)
 }
 for(let i=0;i<3;i++){
  let z=-5-i*3.4
  for(let s of sides){box(steel,54,-3.54,z+s*.67,21,.23,.16);beam(steel,64,-3.54,z+s*.67,77,-3.54,-5+s*.67,.15)}
  for(let k=0;k<3;k++){
   let x=47+k*5.6
   box(ink,x,-3.18,z,5.2,.57,1.72);box(i===1?red:green,x,-2.29,z,5.32,1.45,2);box(stone,x,-1.49,z,5.4,.24,2.1)
   for(let j=-2;j<=2;j++)box(ink,x+j,-2.14,z,.68,.66,2.1)
  }
 }
 for(let i=0;i<20;i++){let a=i*tau/20;box(stone,52+5*cos(a),-3.52,-19+5*sin(a),.6,.55,1.63,0,-a)}
 box(wood,52,-3.42,-19,10,.7,2.4,0,.68)
 for(let s of sides)beam(steel,48+s*.4,-2.99,-16+s*.5,56+s*.4,-2.99,-22+s*.5,.16)
 const panes=[],chim=[]
 function house(x,z,i,type=0){
  let w=type?7.6:4.23,h=type===3?6.8:type===4?3.6:4.45+(i%4)*.19,d=type?5.8:4.9,y=G+h,r=roofs[i%4]
  box(0x566044,x,G+.03,z,w+.18,.11,d+1.35)
  box(walls[i%6],x,G+h/2,z,w,h,d)
  box(0x634c42,x,G+.36,z,w+.05,.72,d+.1)
  for(let k=0;k<4;k++){let D=d+.53-k*d*.24;box(r,x,y+.2+k*.37,z,w+.1,.42,D);cap(x,y+.41+k*.37,z,w+.1,D)}
  box(brick,x+w*.31,y+1,z-.5,.62,2.6,.75)
  for(let s of sides)box(wood,x+w*.31+s*.18,y+2.47,z-.5,.24,.51,.29)
  if(i%4===1)chim.push([x+w*.31,y+2.72,z-.5])
  for(let s of sides){
   let Z=z+s*(d/2+.06)
   for(let j=0;j<2;j++)for(let k=0;k<(type?4:2);k++){
    let X=x+(k-(type?1.5:.5))*1.83,Y=G+1.46+j*1.94
    if(!j&&!k){box(i%2?green:red,X,G+1.15,Z,1.06,2.3,.22);box(cream,X,G+2.41,Z,1.32,.18,.42);continue}
    box(ink,X,Y,Z,1.04,1.23,.18)
    box(0x889795,X,Y+.26,Z+s*.104,.82,.43,.08)
    box(stone,X,Y,Z+s*.115,.99,.09,.09)
    if(i%4===2)box(green,X+.67,Y,Z,.28,1.18,.24)
    box(stone,X,Y-.66,Z,1.28,.16,.36)
    panes.push([X,Y,Z+s*.12,j,type,abs(z)<34])
   }
  }
  for(let k of sides){
   box(0x644735,x+k*(w/2-.11),G+h/2,z+d/2,.21,h,.29)
   if(type)for(let j=0;j<3;j++){
    box(ink,x+k*w/2,G+2.31,z+j*1.58-1.58,.18,2.13,.99)
    box(stone,x+k*w/2,G+1.2,z+j*1.58-1.58,.38,.18,1.13)
   }
  }
  if(type){
   box(type===2?green:red,x,G+2.6,z+3.49,w,.28,1.49,.0,0,.16)
   for(let j=0;j<10;j++)box(type===1&&j%2?cream:wood,x-3.42+j*.76,G+2.34,z+4.19,.74,.36,.14)
   if(type===3){box(brick,x,y+1,z,2.6,4,2.6);box(cream,x,y+2,z+1.32,1.34,1.34,.12);box(slate,x,y+3,z,3,.44,3)}
  }else{
   box(i===7?0x946598:moss,x,G+.07,z-5,4.13,.2,5)
   box(wood,x-2,G+.55,z-5,.15,1.14,5)
   box(wood,x,G+.55,z-7.46,4,1.1,.16)
   box(0x776854,x+1,G+.71,z-6.46,1.65,1.45,1.65);box(slate,x+1,G+1.52,z-6.46,1.83,.22,1.83)
   if(i===7)box(0xa56cc8,x+1,G+2.14,z-6.46,.77,2.5,.81,.4)
   if(i%3===0){
    box(ink,x,G+1.65,z-4,4,.09,.09)
    for(let k=0;k<4;k++)box(k===2?red:cream,x-1.44+k*.82,G+1.25,z-4,.63,.82,.1,.05*k)
   }
  }
 }
 for(let j=0;j<3;j++)for(let i=0;i<10;i++)house(-19.44+i*4.32,[-28,-52,44][j],i+j*13)
 house(-20,-15,1,1);house(20,-15,3,2);house(3,-15,4,3);house(49,16,6,4)
 for(let i=0;i<6;i++)house(-41,-13+i*7.2,i+32,1+i%2)
 // Freight sheds
 for(let j=0;j<2;j++){
  let x=-11+j*7.2,z=-15.3
  box(0x806556,x,-1.54,z,6.8,4.52,5.4)
  for(let k=0;k<3;k++){
   box(slate,x-2.24+k*2.24,1.04,z,2.28,.34,5.9,.32)
   box(ink,x-2.24+k*2.24,-2.2,z-2.78,1.78,3,.21)
   box(k===1?0x887694:wood,x-2.24+k*2.24,-3.03,z-3.51,1.19,1.45,1.12,k*.09)
  }
 }
 for(let x of [-43,-55]){
  for(let j=0;j<12;j++){let w=4.86+.068*(j-7)**2;box(j===11?slate:stone,x,G+.64+j*1.22,-32,w,1.26,w)}
  box(slate,x,-1.55,-23,10,4.5,7)
  for(let k=0;k<7;k++)box(ink,x-4+k*1.31,-1,-19.42,.83,2,.21)
 }
 for(let x=-36;x<=36;x+=12){
  box(slate,x,3.62,-24,.34,14.84,.4);box(ink,x,10.72,-24,1,.25,3)
  if(x<36)for(let z of [-23,-24,-25])box(ink,x+6,11,z,12,.11,.1)
 }
 for(let s of sides){
  beam(ink,-43,1,-23+s,-32,5,-13+s,.32)
  beam(ink,-32,5,-13+s,-22,3,4+s,.32)
  beam(ink,-22,3,4+s,-16,3,6+s,.32)
 }
 // Recreation ground
 box(0x668555,13,G+.11,15,18,.24,4.4)
 for(let i=0;i<10;i++){
  let x=-20+i*2.47
  box(wood,x,G+.2,15,2.27,.41,3.64)
  for(let j=0;j<4;j++)box(i%3?green:moss,x,G+.5,13.74+j*.83,2,.32,.36)
 }
 box(0x56835a,-44,G+.16,31,22,.38,13)
 for(let s of sides){
  box(cream,-44,G+.4,31+s*5.7,20,.1,.13);box(cream,-44+s*10,G+.4,31,.13,.1,11.5)
  box(cream,-44+s*10,G+2,31,.2,.2,3.7)
  for(let k of sides)box(cream,-44+s*10,G+1.18,31+k*1.76,.2,1.68,.2)
 }
 box(cream,-44,G+.4,31,.14,.1,11.45)
 for(let i=0;i<40;i++)cap(-48+i*.25,G+.41,30+sin(i*.18)+i%2*.25,.17,.31)
 for(let i=0;i<15;i++)cap(-22+i*.87,-3.47,20.8,.79,.6)
 for(let i=0;i<100;i++){
  let x=i<25?-23+i*1.9+rand()*.77:i<50?-23+(i-25)*1.9:rand()*120-60,z=i<25?32.4+rand()*1.2:i<50?-35.9:i<75?56:-61
  if(i%5===2)continue
  let h=.96+rand()*2.98
  box(0x52694b,x,G+.16,z,2.28,.18,1.74,0,rand())
  box(wood,x,G+h/2,z,.41,h,.42)
  mesh=leaf
  for(let j=0;j<6;j++)box(moss,x+sin(j*2)*.68,G+h+j*.31,z+cos(j*2)*.6,1.2+rand(),1.08+rand(),1.21+rand())
  mesh=town
 }
 for(let i=0;i<6;i++){
  let x=-23,z=-8+i*4
  box(wood,x,-1.64,z,.5,4.4,.5,.21)
  mesh=leaf
  for(let j=0;j<5;j++)box(moss,x-1+cos(j)*.62,.3+j*.39,z+sin(j),1.9,1.9,1.7)
  mesh=town
 }
 for(let i=0;i<26;i++)box(green,-2+i*.55,.25,11.74,.69,.5+rand()*.23,.48)
 // Towpath, mooring rings, allotment frames and a small glasshouse
 for(let x=-21;x<24;x+=1.2){
  box(0xb19a78,x,-3.64,16.36,1.16,.39,1.04)
  if(rand()<.36)box(ink,x,-2.96,17.02,.23,.42,.27)
  for(let k=0;k<4;k++)box(k%2?0x87a04d:0x5a743f,x+rand(),-3.53,15.39+rand()*.4,.16,.2+rand()*.56,.18,rand()-.5)
 }
 for(let x of [6,11,16,21]){
  box(wood,x,-3.21,14.66,3.88,1.17,2.57)
  box(0x719288,x,-2.46,14.66,3.76,.7,2.47)
  for(let k of sides)box(0x95afa4,x,-1.86,14.66+k*.62,3.97,.15,1.52,0,0,k*.46)
  for(let j=0;j<5;j++){
   box(cream,x-1.94+j*.97,-2.52,14.66,.09,.93,2.63)
   for(let k of sides)box(cream,x-1.94+j*.97,-1.8,14.66+k*.62,.11,.16,1.52,0,0,k*.46)
  }
 }
 for(let x=-22;x<23;x+=4.4){
  box(0x777561,x,-3.62,-22.31,4.32,.41,1.29)
  box(ink,x,-2.02,-22.59,.14,3.4,.14)
  box(cream,x,-.26,-22.59,.39,.48,.39)
  box(slate,x,.05,-22.59,.54,.16,.54)
 }
 for(let k=0;k<210;k++){
  let x=rand()*65-32,z=17.7+rand()*10.3
  box(k%3===0?0x31505b:0x427887,x,-3.46,z,rand()*.82+.29,.08,.14)
 }
 for(let x of [22,32,44,53,62,71,80,89])for(let j=0;j<4;j++){
  box(0x6a4037,x,-2.89+j*.55,11.07,1.54+j*j*.5,.49,.24)
  for(let k of sides)box(stone,x+k*(.88+j*j*.25),-2.89+j*.55,11.13,.31,.48,.27)
 }
 for(let i=0;i<2;i++)box(steel,26+(i-.5)*.94,-3.65,-34,.11,.1,79)
 const colors=[cream,green,red,0x485d72,0x938059,0x73483c,stone]
 let prev=-1,litKey=-1
 function animate(s,t){
  let season=s.season,win=season===3||s.snow>.2
  snow.visible=win
  if(prev!==season){
   prev=season
   for(let i=0;i<leaf.count;i++)leaf.setColorAt(i,col.setHex((season===2?0xa36943:win?0xc5d1d1:season===0?0x86a854:0x4a7547)+i%4*0x070603))
   leaf.instanceColor.needsUpdate=true
  }
  let level=floor(s.dark*12+s.dusk*3),flick=s.surge&&sin(23*t)>0,late=s.dayT<18000,key=level+100*flick+200*late+400*season
  if(key!==litKey){
   litKey=key;mesh=light;mesh.count=0
   for(let j=0;j<panes.length;j++){
    let p=panes[j]
    if(!(flick&&p[5])&&level>p[3]*3+j%6+1&&(!late||p[4]===2||j%19===1))box(p[3]?0xd89b58:gold,p[0],p[1],p[2],.77,.92,.1)
   }
   if(season===1)for(let i=0;i<panes.length;i+=7){let p=panes[i];box(0x769491,p[0]+.55,p[1],p[2],.17,.97,.61,0,.44)}
   if(level>4)for(let x=-22;x<23;x+=4.4)box(gold,x,-.26,-22.59,.43,.52,.43)
   if(!season)for(let i=0;i<37;i++)box(0xeac967,-20+i*.62,-3.02,14+sin(i)*.6,.22,.26,.25)
   mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
  }
  mesh=life;mesh.count=0
  for(let i=0;i<9;i++){
   let x=i%2?-26:28,z=((t*(3.2)+i*31)%142-71)*(i%2?-1:1)
   if(i===8){if(s.dayT<18000||s.dayT>28800)continue;x=-28}
   if(i===7)x=26
   let y=G+.2+1.75*clip((14-abs(z-23))/7.5),l=i===7?6:2.3+i%3*.39,c=i===8?cream:colors[i%7]
   pose(x,y,z,i%2?PI/2:-PI/2,abs(z-23)>6.5&&abs(z-23)<14?(i%2?1:-1)*Math.sign(z-23)*.22:0)
   box(c,0,.55,0,l,.69,1.31);box(ink,0,1.03,0,l*.78,.45,1.21);box(c,0,1.31,0,l*.8,.16,1.22)
   for(let k=0;k<4;k++)box(ink,(k%2-.5)*l*.63,.21,k<2?.6:-.6,.48,.43,.23)
  }
  local=false
  for(let i=0;i<5;i++){
   let x=t%120*7-86-i*5.8
   if(x>87)break
   box(i?green:red,x,-2.3,-40,5.61,2.13,2.12);box(ink,x,-2,-40,5.26,.68,2.22);box(cream,x,-1.15,-40,5.7,.22,2.23)
  }
  let u=t%96/96
  for(let i=0;i<4;i++){
   let x=i===0?-22+14*wave(u):i===1?6:i===2?17:-32,z=i===0?23:i===3?25:19
   box(ink,x,-3.43,z,5.8,.64,1.5);box(colors[i+1],x,-2.88,z,4.43,.71,1.28);box(colors[i+3],x,-2.47,z,4.66,.15,1.47)
   box(cream,x,-2.35,z,1.22,.14,.82)
   box(ink,x-1.69,-2.2,z,.29,.58,.24)
   box(wood,x+2.4,-3.02,z,1.02,.12,1.41)
   for(let j=-1;j<=1;j++)box(ink,x+j*1.22,-2.87,z,.54,.42,1.37)
  }
  for(let k=0;k<4;k++){
   let d=k%2?1:-1,b=k<2?-1:1,x=-16+b*6.5,a=ease((8-abs(-22+14*wave(u)-x))/3)
   beam(wood,x,-2.99,23+d*2.6,x+b*2.6*sin(a*1.55),-2.99,23+d*2.6*(1-cos(a*1.55)),.29,1.2)
  }
  for(let i=0;i<chim.length;i++)for(let j=0;j<3;j++){
   let p=chim[i],q=(t*.31+j/3+i*.17)%1,r=.42+q
   box(0xb8bcb4,p[0]+q*q*(s.wx+1),p[1]+q*3,p[2]+s.wz*q*q,r,r*.75,r)
  }
  for(let i=0;i<6;i++){
   let x=-44+sin(t*.49+i)*4+i-3,z=27+i*1.45
   box(ink,x,-3.16,z,.29,.6,.25);box(i%2?cream:red,x,-2.79,z,.48,.52,.32);box(stone,x,-2.39,z,.29,.31,.29)
  }
  box(cream,-44+sin(t)*6,-3.24,31+cos(t)*2,.34,.34,.34)
  for(let i=0;i<8;i++)box(s.gate>.1&&sin(t*8+i)>.1?gold:ink,-47+i*1.44,-.38,-19.34,.65,.42,.19)
  for(let i=0;i<42;i++)box(0xc1cbd0,((i*33+t*.49)%144)-72+sin(i)*4,19+i%4,-68+cos(i)*6,5+i%6,1+i%3,6)
 }
 // Positive X points through the beak. Wing links are relative to the banked rib cage.
 function bird(kind,t,f,brake,strut,ruff){
  let duck=kind>1,swan=kind===3,tiny=kind===1,k=tiny?.61:swan?1.58:duck?1.05:1,
  c=tiny?0x946744:swan?0xeee8d3:duck?0x8f7862:0x192337,b=tiny?0xd8bb89:swan?cream:duck?0xd5c4a8:0x465a73,
  h=duck?.12:.25,phase=t*(tiny?44:duck?19:26),head=h+k*(swan?.67:duck?.2:.17)-strut*.17
  box(c,0,h,0,k*(duck?.66:.5),k*.31,k*.31,strut*-.3)
  box(b,.09*k,h-.074*k,0,.31*k,.2*k,.32*k)
  if(swan){box(cream,.28,.65,0,.18,.8,.19,-.22);box(cream,.39,1,0,.28,.2,.2)}
  else box(c,.2*k,h+.11*k,0,.18*k,.19*k,.22*k)
  box(duck&&!swan?green:c,.3*k,head,0,.25*k,.23*k,.25*k)
  box(duck?0xe49a38:tiny?wood:steel,.49*k,head-.025*k,0,k*(tiny?.1:.19),.08*k,.13*k)
  box(tiny?ink:cream,.36*k,head+.04*k,0,.046*k,.05*k,.26*k)
  if(tiny)box(cream,.29*k,head+.079*k,0,.19*k,.045*k,.27*k)
  for(let j=-1;j<=1;j++)box(c,-.31*k,h+.026,brake*.12*j,.31*k,.08*k,.099*k,.12-brake*.4,j*(.13+brake*.4))
  for(let s of sides){
   if(!duck){
    let foot=sin(phase*.39)*s, tuck=f*(1-brake)
    box(wood,.02+foot*.06*abs(strut),h*(.27+.31*tuck),s*.079,.046,h*(.57-.41*tuck),.044,.2*foot)
    box(ink,.056+foot*.06*abs(strut),.023+tuck*.125+max(0,foot)*.048*abs(strut),s*.079,.13,.046,.059)
   }
   let y=h+.04*k,z=.12*k,x=.06*k
   for(let j=0;j<3;j++){
    let a=f*(.16+sin(phase-j*.68)*.97)*(1-.72*brake)+(.15+ruff*.51)*(1-f),
    l=k*(j===2?.22:.16),sweep=(1-f)*1.31+f*(j===1?-.36:.41),dx=-l*sin(sweep),dy=l*sin(a)*cos(sweep),dz=s*l*cos(a)*cos(sweep)
    beam(j===1?b:c,x,y,z*s,x+dx,y+dy,z*s+dz,k*(.22-j*.035),k*(.11-.018*j))
    if(j===2)for(let n=0;n<3;n++)box(n===2?b:c,x+dx-.067*k*n,y+dy*(1-n*.2),s*z+dz*(1-n*.2),.14*k,.052*k,.087*k,0,s*f*(.3+n*.27),-s*a)
    x+=dx;y+=dy;z+=s*dz
   }
  }
 }
 function mammal(fox,t,run,sit,thump){
  let c=fox?0xb55832:0x906043,h=.245+sit*.15,k=fox?1.42:1
  box(c,0,h,0,.52*k,.34,.31,sit*.53)
  box(cream,.12,h-.057,0,.23,.23,.32)
  box(c,.26,h+.135+sit*.08,0,.28,.26,.27)
  box(cream,.411,h+.095+sit*.08,0,fox?.23:.11,.12,.17)
  box(ink,.34,h+.168+sit*.08,0,.049,.052,.282)
  for(let s of sides){
   box(c,.22,h+.29+sit*.08,s*.079,.09,fox?.16:.36,.078,.51-sit*.4,.1,s*.18)
   if(!fox)box(0xe5ad92,.245,h+.32+sit*.08,s*.081,.056,.27,.084,.51-sit*.4)
   for(let j=0;j<2;j++){
    let p=t*(fox?2.8:3)+j*.5+(fox?s*.25:0),u=p-floor(p),a=j?.18:-.18,
    x=a+run*(u<.6?.17-u*.567:-.17+(u-.6)*.85),y=.043+run*.12*max(0,sin((u-.6)*PI/.4))+(j?sit*.26:thump)
    beam(c,a,h,s*.117,x,y,s*.117,j?.08:.15)
    box(fox?ink:wood,x+.038,y,s*.117,.18,.084,.089)
   }
  }
  if(fox){box(c,-.61,h,.02,.58,.18,.2,.16,.16*sin(t*4));box(cream,-.9,h-.05,.04,.19,.18,.2)}
  else box(cream,-.28,h-.04,0,.18,.17,.19)
 }
 let opening=0,oldOpen=0,visit=false,entered=0
 function update(s){
  let t=s.still?0:s.t,ext=s.extended,night=s.dark>.62,bad=s.still||s.static||s.thunder||s.fog>.62||s.rain>.49,gate=bad?0:s.gate
  land.visible=!!ext;local=false
  if(ext)animate(s,t)
  mesh=fauna;mesh.count=0;glow.count=0
  // House rule: at most four birds in view, one or two kinds that belong here, never a flock.
  for(const i of [1,7]){
   let tiny=i>=9,j=tiny?i-9:i,home=tiny?-1+j*.98:j<3?-5.6+j*2.4:j<5?3.5+(j-3)*2.15:j<7?13.4+(j-5)*1.98:11.4+(j-7)*2.28,
   z=tiny?11.31:j<7?-3.99:7.66,y=tiny?.06:j<3?4.18:j<7?3.46:.34,
   a=t*(tiny?1.56:.74)+j*.47,rest=bad||night,
   q=rest||s.nesting?0:tiny?wave((t%23-7)/7):wave(((t+j*4.7)%42-9)/14),
   danger=!tiny&&j>=7&&s.train&&s.train.moving?ease((15-abs(s.train.x-home))/7):0,
   g=max(danger,ease((gate-(tiny?.19:.015)-j*.006)/(tiny?.31:.28))),
   roost=!tiny&&ext&&!s.still?ease((s.dark-.24)*3):0,
   f=rest?0:max(q,g),rise=sin(PI*roost),travel=sin(a)*f,dx=cos(a)*f,
   walk=rest?0:sin(t*.93+j)*.44*(1-f),
   X=home+travel*(tiny?.37:1.13)+walk*(tiny?.21:1),
   Y=y+f*(tiny?1.66+.23*cos(a):5.6+.49*cos(a)),Z=z+(tiny?.64:j>=7?1.35:-1.19)*cos(a)*f
   if(!tiny&&j===7&&f<.04&&!night&&!s.nesting){
    local=false
    box(0xede0c1,X+.4,.39,7.66,.27,.082,.13,.12,.18)
   }
   if(!tiny&&j===8&&!night&&!(s.train&&s.train.moving)){
    local=false
    box(wood,13.84,.42,7.66,.13,.14,.15)
   }
   if(!tiny){
    X+=((j-4)*1.67-X)*roost;Y+=(11.055-Y)*roost+rise*12;Z+=(-24-Z)*roost
   }
   let flying=clip(f*6+rise*5),yaw=f>.03?atan2((tiny?.64:j>=7?1.35:-1.19)*travel,(tiny?.37:1.13)*dx+.001):cos(t*.93+j)>0?0:PI
   if(j>=7&&!tiny&&s.train&&s.train.moving&&f<.1)yaw=1.52
   if(rest)yaw=1.5+.36*sin(j)
   pose(X,Y,Z,yaw,.21*f*sin(a),(tiny||j>=7?.33:-.38)*f)
   bird(tiny?1:0,t+j,flying,flying*(1-ease(f*3)),rest?0:(1-f)*max(0,sin(t*3+j)),+!!s.static)
  }
  for(let i=0;i<5;i++){
   let u=(t+i*3)%19,r=bad||night?0:max(wave((u-2)/7),ease((gate-.39-i*.013)*3.6)),
   x=-12+i*5.36+1.6*r,z=10.74+.36*sin(PI*r),
   hop=bad||night?0:abs(sin(r*PI*5))*.38*(gate>.39?0:1),dir=gate>.4||u<5.5?0:PI
   pose(x,.054+hop,z,dir-atan2(.36*PI*cos(PI*r),1.6),.13*sin(10*PI*r))
   mammal(false,t+i,clip(hop*7),bad?.1:(1-r)*max(0,sin(i+t*.81)),!bad&&u<1?.12*abs(sin(u*12)):0)
  }
  if(ext){
   for(const i of [8]){
    let a=(bad?0:t*.19)+i*.66,k=i===8,fly=bad||night||k?0:wave(((t+i*5)%48-6)/9),
    x=-3.2+i*2.96+(bad?0:1.22*sin(a)),z=24.23+1.73*cos(a),
    yaw=bad?.4:atan2(1.57*sin(a),1.22*cos(a))
    pose(x,-3.5+fly*2.16,z,yaw,fly*.23-(bad||k?0:wave(((t+i*4)%28-4)/2)*1.02),fly*.22)
    bird(k?3:2,t+i,clip(fly*4),1-clip(fly*4),0,+s.static)
    if(!bad&&fly>.01&&fly<.16)for(let d of sides)box(0xd99844,-.21,-.1,d*.19,.21,.07,.14,sin(t*31+d)*.72)
    if(!bad&&fly<.03)for(let d of sides)box(0x91b0aa,-.7,-.004,d*.31,.78,.065,.085,0,d*.36)
   }
   pose(-13,-2.63,19.63,.55)
   for(let j=0;j<2;j++)box(wood,j*.16,.32+(bad||j?0:.12*max(0,sin(t*.6))),j*.15,.058,.72,.058)
   box(steel,0,.76,0,.71,.36,.42);box(cream,.24,1,0,.16,.54,.17,-.29)
   box(cream,.23,1.34,0,.33,.19,.22);box(gold,.55,1.33,0,.39,.075,.096);box(ink,.21,1.4,0,.33,.071,.25)
   if(night){let q=bad?.4:t%45/45;pose(-20+40*q,-3.38,30,.0);mammal(true,t,bad?0:1,0,0)}
  }
  mesh=glow
  if(s.open>.03&&oldOpen<=.03&&!s.still){visit=++opening%4===1;entered=t}
  oldOpen=s.open
  for(let i=0;i<10;i++){
   if(i===0?(!visit||s.open<=.03||bad):(!night||bad))continue
   let a=t*2+i*7,f=i?1:min(ease((t-entered)*.46),ease(s.open*2)),x=i?(-8+(i%3)*10):(-13+5*f),
   y=i?3.1:5-2*f,z=i?9.9:7+2.9*f,k=i?.36:1
   pose(x+f*cos(a)*.82,y+f*sin(a*1.69)*.38,z+f*sin(a)*.51,a+PI/2)
   for(let d of sides)box(i?cream:s.hue,0,0,d*.18*k,.29*k,.08*k,.33*k,0,.1,d*sin(t*26)*.83)
  }
  local=false
  for(let j=4;j<7;j++){
   if(j===4&&!ext)continue
   let m=batches[j];m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true
  }
 }
 function dispose(){land.removeFromParent();wildlife.removeFromParent();for(let m of batches)m.dispose();geo.dispose()}
 return {land,wildlife,update,dispose}
}

