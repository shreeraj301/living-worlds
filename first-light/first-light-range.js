// First Light | The last road up
export function createFirstLightRange({T,scene,mat,lit}){
 const {sin,cos,abs,min,max,sqrt,atan2,hypot,floor,PI}=Math, tau=2*PI
 let seed=40731
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const sat=x=>min(1,max(0,x)), ease=x=>(x=sat(x),x*x*(3-2*x)), mix=(a,b,k)=>a+(b-a)*k
 const land=new T.Group(),wildlife=new T.Group(),cube=new T.BoxGeometry(),obj=new T.Object3D(),color=new T.Color()
 const rock=0x71606c,slate=0x4b4259,blue=0x64627f,ice=0xb6d5e1,snow=0xe4edf1,pine=0x174448,fir=0x24605e,
 bark=0x694844,coal=0x19283c,gold=0xdca653,red=0xac3732,cream=0xffedc6,grass=0x78a862,water=0x478eaa
 const parts=[],batches=[]
 // Tags select seasonal pigments and the altitude of the last sunlight.
 function box(x,y,z,w,h,d,c,a=0,r=0,b=0,tag=0){
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(b,a,r,'YXZ');obj.updateMatrix()
  parts.push([obj.matrix.clone(),c,tag,y+h/2,x])
 }
 // A wide pillar shows its beds of rock near the top, so no big face is left blank
 let beds=0;const bed=k=>{const v=sin(k*78.233)*43758.5453;return v-floor(v)}
 function post(x,y,z,w,d,c,a=0){
  let top=y
  if(max(w,d)>=3.3&&!(w===4&&d===4)&&hypot(x,z)<70&&c!==0xb6d5e1){
   color.setHex(c);const base=c,dark=color.clone().multiplyScalar(.8).getHex(),pale=color.setHex(c).multiplyScalar(1.2).getHex()
   for(let k=0;k<6&&top>-10;k++){beds++;const h=1+bed(beds)*1.9,g=bed(beds+.5);box(x+(g-.5)*.5,top-h/2,z+(bed(beds+.7)-.5)*.5,w+(g-.35)*.8,h+.03,d+(bed(beds+.2)-.35)*.8,[base,dark,pale,base][floor(g*4)],a+(g-.5)*.12);top-=h}
  }
  box(x,(top-20)/2,z,w,top+20,d,c,a)
 }
 function link(x,y,z,X,Y,Z,w,h,c){
  let dx=X-x,dy=Y-y,dz=Z-z
  box((x+X)/2,(y+Y)/2,(z+Z)/2,w,h,hypot(dx,dy,dz)+.04,c,atan2(dx,dz),0,-atan2(dy,hypot(dx,dz)))
 }
 function batch(parent,material,count=parts.length){
  const mesh=new T.InstancedMesh(cube,material,count)
  mesh.frustumCulled=false;parent.add(mesh);batches.push(mesh)
  for(let i=0;i<parts.length;i++){mesh.setMatrixAt(i,parts[i][0]);mesh.setColorAt(i,color.setHex(parts[i][1]))}
  if(!parts.length){mesh.setColorAt(0,color);mesh.count=0;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)}
  return mesh
 }
 // Tarn cut into the basin. A narrow tongue of moraine projects from the east shore.
 const shore=(x,z)=>((x-2)/25)**2+((z-29)/14)**2+.105*sin(.38*x+.2*z)+.07*cos(z*.76-x*.11)
 const floorY=(x,z)=>-10.17+min(11,max(0,hypot(x,z)-38)*.32)*(.69+.22*sin(x*.19)+.15*cos(z*.3))
 box(0,-18,0,340,4,340,slate)
 for(let x=-68;x<=68;x+=4)for(let z=-68;z<=68;z+=4){
  if(abs(x)<=32&&z>=8&&z<=48)continue
  let y=floorY(x,z);rand()
  if(z>=40&&abs(x)<34)y=min(y,-10.02)
  if(z< -22||abs(x)>43){
   let h=sat((hypot(x,z)-35)/25)*(5+3*sin(.09*x+.05*z)+2.4*cos(.08*z-.03*x))
   y+=h
  }
  y=Math.round(y/.6)*.6
  post(x,y,z,4,4,rock)
  box(x,y+.13,z,4,.26,4,grass,0,0,0,1)
 }
 for(let x=-33;x<34;x+=2)for(let z=7;z<50;z+=2){
  let f=shore(x,z)
  if(f<.98)continue
  let y=Math.round((min(-9.93,floorY(x,z))-.33*sat((1.4-f)*3)+rand()*.02)/.3)*.3
  post(x,y,z,2,2,f<1.4?0x948579:grass)
  box(x,y+.09,z,2,.18,2,f<1.4?0xb8a58a:grass,0,0,0,f<1.4?2:1)
 }
 for(let i=0;i<155;i++){
  let a=tau*i/155,l=.7
  while(l<1.3&&shore(2+25*l*cos(a),29+14*l*sin(a))<1)l+=.012
  let x=2+25*l*cos(a),z=29+14*l*sin(a),u=.34+rand()*1.25
  box(x,-10.68,z,u,.4+u,u*.83,i%4?rock:blue,a)
  if(i%3===0)for(let j=0;j<3;j++)box(x+j*.21,-10.32,z+.3,.12,.51+rand()*.73,.13,0x948854,0,.2-j*.16)
  if(i%2===0)box(2+(x-2)*.93,-10.65,29+(z-29)*.93,2.3,.12,2.4,ice,a,0,0,3)
 }
 // Folded strata supporting the original cut.
 for(let i=-10;i<=10;i++)for(let j=-6;j<=6;j++){
  let x=i*2,z=j*2,q=hypot(max(0,abs(x)-15),max(0,abs(z)-7))
  if(q>5.8)continue
  post(x,z>8?-2.78: -1.65,2*j,2,2,slate)
 }
 for(let i=0;i<122;i++){
  let a=i*tau/122,x=20*Math.sign(cos(a))*abs(cos(a))**.58,z=12*Math.sign(sin(a))*abs(sin(a))**.58
  for(let j=0;j<3;j++){
   let y=-1.7-j*2.94+sin(a*11)*1.23+rand(),X=x+j*1.96*cos(a),Z=z+j*1.46*sin(a)
   if(Z>10&&X<0)y=min(y,-4.9-j*2)
   post(X,y,Z,2.3+rand()*2,2.3+rand()*1.8,[rock,slate,blue,0x697589][(i+j)%4],a*.24)
   if(i%2===1)box(X,y+.12,Z,2.4,.24,2,ice,a*.24,0,0,2)
  }
 }
 // Three ridgelines with displaced spines, couloirs and cornices.
 for(let band=0;band<3;band++)for(let i=0;i<11+band*3;i++){
  let a=(i+rand()*.49+band*.43)*tau/(11+band*3),R=75+band*23+rand()*11
  let x=R*cos(a),z=R*sin(a),kind=(i+band)%4,H=(12+rand()*14+band*7)*(z>0?.42:1)
  if(band===0)H=min(16,H)
  let shade=[0x505a75,0x7589a3,0x9baec8][band],yaw=a+rand()*.89-.43
  for(let j=-4;j<=4;j++){
   let u=abs(j)/4,v=kind===0?1-u*.87:kind===1?.87-.4*u+.13*sin(j*4):kind===2?.8+.19*cos(j*3):sqrt(1-u*u)
   let X=x-j*3.6*sin(a),Z=z+j*3.6*cos(a),h=H*(v+.15*rand())-4
   for(let k=0;k<4;k++){
    let y=mix(-7,h,(k+1)/4)+rand()*1.7,dx=X+(k-2)*2.7*cos(a)+k*.45,dz=Z+(k-2)*2.7*sin(a)
    post(dx,y,dz,19-k*4.1,5.2+rand(),k===3&&y>8?ice:shade,yaw)
    if(!band&&k<3){
     let f=8+rand()*4
     post(dx-f*cos(a),y-2-rand()*3,dz-f*sin(a),6+rand()*5,4+rand()*3,j%2?blue:rock,yaw+.34)
    }
    if(y>4&&k>1)box(dx,y+.36,dz,17.1-k*3.7,.72,4.9,snow,yaw,0,0,4)
   }
  }
 }
 // Hairpins are sampled by distance for both masonry and traffic.
 const road=[[-17,11.8],[-23,11.8],[-24.6,12.5],[-25.2,14],[-24.5,15.5],[-23,16.1],[-6,16.1],[-4.5,16.8],[-4,18.3],[-4.7,19.7],[-6,20.2],[-25,20.2],[-26.6,21],[-27.2,22.6],[-26.5,24.2],[-25,24.8],[-17,24.8],[-15.4,25.6],[-15,27],[-15.7,28.6],[-17,29.2],[-26,29.2],[-31,35],[-29,42],[-20,47],[0,49],[21,45],[31,39],[32,30]]
 let length=0
 road[0].push(0)
 for(let i=1;i<road.length;i++){
  let p=road[i-1],q=road[i];length+=hypot(q[0]-p[0],q[1]-p[1]);q.push(length)
 }
 let X,Y,Z,A
 function track(s){
  let i=1;while(i<road.length-1&&road[i][2]<s)i++
  let p=road[i-1],q=road[i],k=(s-p[2])/(q[2]-p[2])
  X=mix(p[0],q[0],k);Z=mix(p[1],q[1],k);Y=max(-9.27,-1-s*.112);A=atan2(q[0]-p[0],q[1]-p[1])
 }
 for(let i=0;i<length;i+=.86){
  track(i)
  let u=cos(A),v=-sin(A)
  post(X,Y-.29,Z,2.67,1.09,i%3?rock:blue,A)
  box(X,Y-.15,Z,2.4,.3,1.04,slate,A,0,i<74?.111:0)
  if(i<74&&floor(i/.86)%4===0){
   box(X+u,Y+.36,Z+v,.15,.74,.15,cream)
   box(X+u,Y+.69,Z+v,.17,.21,.17,red)
  }
  if(i>17&&i<27||i>42&&i<50){
   let tunnel=i>40
   box(X,Y+2.23,Z,3.24,.45,1.03,ice,A)
   for(let s of [-1,1])if(tunnel||s<0||floor(i/.86)%3===0)box(X+s*u*1.35,Y+1,Z+s*v*1.35,.36,2,tunnel?1.05:.32,rock,A)
   if(tunnel)box(X,Y+2.66,Z,3.7,.53+rand()*.42,1.21,rock,A)
  }
 }
 for(let i=0;i<165;i++){
  let x=-27+rand()*25,z=14+rand()*14
  let y=z<15?-4:z<18?-5.6:z<22?-7.6:-10.19
  if(z>23&&x> -16)continue
  post(x,y-rand()*.83,z,1.6+rand()*2,1.38+rand(),i%2?blue:rock,rand())
 }
 post(-20,-3.16,14.3,6,2.1,rock)
 // Valley cable and its open trestle
 for(let s of [-1,1]){
  box(-20+s,-3.82,12.4,.42,13.2,.48,fir)
  link(-20,2.75,12.4+s*.42,1,-1.38,19+s*.42,.093,.093,coal)
  link(1,-1.38,19+s*.42,29,-6.15,28+s*.42,.093,.093,coal)
 }
 box(-20,2.54,12.4,3,.42,2,rock)
 box(1,-5.75,19,.51,8.8,.54,fir)
 box(1,-1.44,19,.69,.29,2.3,blue)
 // Perches and alpine pasture
 const ledges=[[-12,-.6,-15],[-3,-1,-16],[6,-.8,-16],[14,-1.4,-15],[15,-2,15]]
 // Each ledge is a buttress: a grassy shelf the ibex use, broken rock stepping down from it, bands of strata, scree at the foot.
 const strata=[rock,0x7d6a72,slate,0x665a72,0x86727a]
 function crag(x,y,z,w,d,out,seedy){
  // One column of rock, cut into beds that shift and change colour
  const foot=min(y-3,-11);let top=y,k=floor(rand()*5)
  while(top>foot){
   const h=min(top-foot,.55+rand()*1.35),grow=(y-top)*.045
   box(x+(rand()-.5)*.34,top-h/2,z+out*grow*.5+(rand()-.5)*.26,w+grow+rand()*.3,h+.03,d+grow+rand()*.3,strata[k++%5],(rand()-.5)*.1)
   top-=h
  }
 }
 for(const [i,p] of ledges.entries()){
  const out=p[2]<0?-1:1
  // The shelf itself stays level where the animals stand
  for(let u=-4;u<=4;u++){
   const x=p[0]+u*.96,end=abs(u)>2,reach=1.5+.5*sin(u*1.7+i)+rand()*.35
   crag(x,p[1]-.3-(end?.35+rand()*1.1:0),p[2]+out*(reach-1.5)*.5,1.04,1.9+reach,out)
   if(!end||rand()<.6)box(x,p[1]-.15-(end?.8:0),p[2]+out*(reach-1.5)*.4,1.02,.3,1.7+reach-rand()*.5,grass,0,0,0,1)
  }
  // Lower steps
  for(let r=1;r<4;r++)for(let u=-4;u<=4;u++){
   if(rand()<.16*r)continue
   const x=p[0]+u*1.08+rand()*.5-.25,y=p[1]-1.1-r*1.9-rand()*1.7+.5*sin(u*1.3+i*2+r)
   crag(x,y,p[2]+out*(1.5+r*1.12),1.2+rand()*.4,1.5+rand()*.5,out)
   if(rand()<.42)box(x,y+.1,p[2]+out*(1.5+r*1.12),1.05,.24,1.2,grass,rand()*.3,0,0,1)
   if(rand()<.15){const h=1.1+rand()*.9,Z=p[2]+out*(1.6+r*1.12);box(x,y+h*.4,Z,.17,h,.17,bark);for(let k=0;k<3;k++)box(x,y+h*(.45+k*.27),Z,h*(.5-k*.14),h*.34,h*(.5-k*.14),k%2?fir:pine,k*.4,0,0,8)}
  }
  // Scree and tufts
  for(let k=0;k<26;k++){const x=p[0]+rand()*11-5.5,z=p[2]+out*(4.8+rand()*3.4),r=.3+rand()*.95;box(x,floorY(x,z)+r*.3,z,r*1.3,r,r,strata[k%5],rand()*3,rand()*.4)}
  for(let k=0;k<7;k++)box(p[0]-3.4+k*1.1+rand()*.5,p[1]+.06,p[2]+out*(.9+rand()*.4),.3+rand()*.3,.14+rand()*.1,.24,0x5f8f55,rand()*3,0,0,2)
 }
 for(let i=0;i<75;i++){
  let a=i*2.4,r=sqrt(i)*.99,x=16+r*cos(a),z=18.8+r*.46*sin(a)
  post(x,min(-9,-8.4-r*.23+rand()*.42),z,2,1.73,i%3?rock:blue,a)
 }
 post(16,-8.9,18.8,13,5,grass)
 box(16,-8.8,18.8,13,.2,5,grass,0,0,0,1)
 for(let i=0;i<51;i++){
  let a=i*2.4,r=sqrt(i)*1.47
  post(-30+r*cos(a),9-r*1.36+rand()*1.8,-24+r*sin(a),3+rand()*2,4, i%2?rock:blue,a)
 }
 post(-30,10,-24,4,4,rock)
 box(-30,10.21,-24,4.1,.42,4.1,snow)

 const lamps=[]
 function chalet(x,y,z,w,h,i){
  let roof=i%2?slate:0x573d43,d=2.4+i%3*.35
  post(x,y+.38,z,w+.14,d+.15,rock)
  box(x,y+h/2+.19,z,w,h-.38,d,[bark,0x80584a,0x956950,0x674d49][i%4])
  for(let j=0;j<4;j++){
   let width=(w+.68)*(1-j*.235)
   box(x,y+h+j*.32,z,width,.33,d+.72,roof)
   box(x,y+h+j*.32+.23,z,width,.13,d+.74,ice,0,0,0,6)
  }
  box(x+w*.27,y+h+.78,z-.44,.45,1.63,.48,rock)
  for(let s of [-1,1]){
   box(x+s*w*.28,y+h*.57,z+d/2,.51,.53,.17,coal)
   box(x+s*w*.28,y+h*.57,z-d/2,.51,.53,.17,coal)
  }
  box(x,y+.67,z+d/2,.62,1.34,.21,i===13?red:slate)
  lamps.push([x-w*.28,y+h*.57,z+d/2+.13])
  if(i===5){
   box(x,y+2.4,z,1.65,4.8,1.65,0xc5b9a7)
   for(let j=0;j<6;j++)box(x,y+4.94+j*.4,z,2-j*.32,.42,2-j*.32,slate)
   box(x,y+4.22,z,.63,.67,1.78,coal)
  }
 }
 for(let i=0;i<12;i++)if(i!==6)chalet(28+i%3*5.4+rand(),-9.54,18+floor(i/3)*5.1+rand(),i===8?4.65:2.68+rand(),i===8?3.72:1.68+rand()*.69,i)
 chalet(29,-9.53,28,4,2.67,12)
 chalet(-33,1,-16,4.36,2.54,13)
 post(-33,.98,-16,7,5,rock)
 for(let j=0;j<90;j++){
  let a=j*2.4,r=3+sqrt(j)*.93
  post(-33+cos(a)*r,.83-(r-3)*.94-rand()*1.6,-16+sin(a)*r*.73,2+rand()*2,2+rand()*2,j%2?rock:blue,a)
 }
 for(let j=0;j<85;j++){
  let a=j*2.4,r=3+sqrt(j)*.71
  post(15+cos(a)*r,-2.1-(r-3)*.79-rand()*1.6,15+sin(a)*r*.44,1.9+rand(),1.7+rand(),j%3?rock:blue,a)
 }
 box(-36,2.8,-14,.12,3.64,.12,coal)
 box(-35.35,4.13,-14,1.24,.74,.13,red)
 for(let j=0;j<16;j++)box(20+j*.5,-10.22,31,.46,.24,1.7,bark)
 for(let j=0;j<4;j++)box(20+j*2,-10.42,31.68,.24,1.45,.24,bark)
 for(let j=0;j<2;j++)box(21+j*3,-10.54,29.58,2.1,.42,.85,j?red:cream)
 // The glacier comes down between two rock walls in broad steps, split by crevasses where it bends over a ledge.
 for(let u=-2;u<34;u+=2)for(let v=-7;v<=7;v+=2){
  const wide=5.2+1.1*sin(u*.24)+u*.07,edge=abs(v)/wide,x=24+.61*u+.79*v,z=-19-.79*u+.61*v,a=-.657
  let y=-6.4+u*.5+1.6*ease((u-9)/4)+1.9*ease((u-21)/4)
  if(edge<1){
   y=Math.round((y+.7*(1-edge*edge))/.5)*.5
   post(x,y,z,2.02,2.02,ice,a);box(x,y+.12,z,2.02,.24,2.02,snow,a)
   if((u===10||u===14||u===22||u===26)&&abs(v)<wide-1.5)box(x,y+.26,z,1.7+rand()*.3,.06,.36,water,a+.12*sin(v))
   if(v===1&&u%4===0)box(x,y+.38,z,.5+rand()*.7,.34,.9,rock,a+rand())
  }else{
   y+=1.1+(abs(v)-wide)*.95+rand()*1.3
   post(x,y,z,2.3,2.4,(u+v)%3?rock:slate,a+rand()*.3)
   if(u>12)box(x,y+.13,z,2.2,.26,2.2,ice,a,0,0,4)
  }
 }
 // The peak it falls from
 for(let i=0;i<34;i++){
  const u=33+rand()*13,v=(rand()-.5)*24,x=24+.61*u+.79*v,z=-19-.79*u+.61*v,h=15.5+(u-33)*1.1-abs(v)*.75+rand()*3.4
  post(x,h,z,4+rand()*2.5,4+rand()*2,i%3?rock:slate,-.657+rand()*.5)
  if(h>13)box(x,h+.25,z,3.6+rand()*2,.5,3.6+rand()*1.6,snow,-.657+rand()*.3)
 }
 for(let j=0;j<33;j++){
  let z=j*1.17-19,x=24+sin(j*.25),y=-6-j*.046
  post(x,y,z,3.2,1.53,blue)
  for(let side of [-1,1])for(let k=0;k<2;k++){
   let X=x+(1.7+k*1.3)*side
   post(X,y+.6+rand()-k*1.48,z,2,2.3,k?blue:rock,rand())
  }
  box(x,y+.09,z,1.27,.21,1.66,water,0,0,0,7)
 }
 box(25,-9,19.2,1.48,3.35,1.62,ice)
 box(25,-10.53,20,2.32,.34,1.61,snow)
 // Treeline and the owl's snag
 for(let i=0;i<1320;i++){
  let x=rand()*100-50,z=rand()*100-50,r=hypot(x,z)
  if(r<26||r>58-rand()*11||shore(x,z)<1.29||z>8&&z<50&&x>-33&&x<43||x>19&&x<33&&z<10||x< -26&&z< -10&&z> -23)continue
  let h=1.66+rand()*3.48,y=floorY(x,z),k=i%6
  if(z< -22||abs(x)>43)y+=sat((hypot(x,z)-35)/25)*(5+3*sin(.09*x+.05*z)+2.4*cos(.08*z-.03*x))
  box(x,y+h*.42,z,.32,h*.94,.35,k===5?0xabb4bc:bark,0,k===4?.17:0)
  if(k===5){box(x+.25,y+h*.65,z,.22,h*.38,.2,ice,0,-.65);continue}
  for(let j=0;j<3;j++){
   let w=h*(.49-k*.034)*(1-j*.29)
   box(x-(k===4?.41:0),y+h*(.4+j*.22),z,w,h*.32,w,k===2?grass:k%2?pine:fir,.32*i,0,0,k===2?5:8)
  }
 }
 for(let i=0;i<24;i++)box(10+rand()*11,-8.53,17+rand()*3,.29,.35,.29,0x9666ae,0,0,0,9)
 // Windbreaks, avalanche debris, strands of grass and low shore pines.
 for(let j=0;j<265;j++){
  let x=rand()*96-48,z=rand()*89-40
  if(shore(x,z)<1.2||hypot(x,z)<27||x>25&&x<42&&z>14&&z<39||x< -14&&z>10&&z<36)continue
  let y=floorY(x,z)
  box(x,y+.31,z,.8+rand()*1.9,.51,.48+rand(),j%3?0x578277:rock,j,0,0,2)
 }
 for(let j=0;j<135;j++){
  let center=j%3,x=center===0?24+rand()*4:center===1?rand()*36-17:39+rand()*7,z=center===0?-12+rand()*27:center===1?40+rand()*5:8+rand()*28
  if(shore(x,z)<1.15||abs(z-44)<1.5&&x<0)continue
  let y=floorY(x,z),h=1.4+rand()*2.61
  box(x,y+h*.33,z,.27,h*.78,.29,bark)
  for(let k=0;k<3;k++)box(x,y+h*(.44+k*.23),z,h*(.42-k*.118),h*.36,h*(.42-k*.118),j%4?pine:grass,j,0,0,j%4?8:5)
 }
 for(let i=0;i<100;i++){
  let x=rand()*34-16,z=rand()*22+19
  if(shore(x,z)<.84&&z>22)box(x,-10.63,z,.46+rand()*1.26,.07,.13,0x73a2b5,.09,0,0,7)
 }
 for(let i=0;i<13;i++){
  let a=i*.75
  box(-35+.78*cos(a),1.65+i*.28,-14+.78*sin(a),.84,.81,.82,pine,a)
 }
 box(-35,1.36,-14,1.5,.26,.44,bark)
 // High snow breaks the regular tile silhouette.
 for(let i=0;i<308;i++){
  let a=rand()*tau,d=39+rand()*26,x=d*cos(a),z=d*sin(a)
  if(z> -23&&abs(x)<44)continue
  let y=floorY(x,z)+sat((d-35)/25)*(5+3*sin(.09*x+.05*z)+2.4*cos(.08*z-.03*x))
  let w=2+rand()*4
  box(x,y,z,w,2+rand()*1.8,w*.75,i%3?rock:blue,a,0,0,2)
 }
 const terrain=batch(land,mat),base=terrain.instanceColor.array.slice(),sunset=new T.Color(0xffb387)
 const mobile=batch(land,mat,145),lights=batch(land,lit,34),animals=batch(wildlife,mat,780)
 let climate=-1
 function paint(s){
  let winter=s.season===3,cover=max(winter?.98:0,s.snow),dusk=Math.round(s.dusk*10),key=s.season+floor(cover*8)*10+dusk*100
  if(key===climate)return
  climate=key
  for(let i=0;i<parts.length;i++){
   let p=parts[i],tag=p[2],y=p[3],frost=cover>.15+(i*37%100)*.006
   if(!tag)continue
   color.fromArray(base,i*3)
   if(tag===1)color.setHex(s.season===2?0x9c9462:grass)
   if(tag===5)color.setHex(winter?rock:s.season===2?0xe2ab45:grass)
   if(tag===8&&frost&&i%3===0||frost&&(tag===1||tag===2||tag===6))color.setHex(snow)
   if(tag===4)color.lerp(sunset,dusk*.086*sat((y+1)/15))
   if(y<4)color.multiplyScalar(1-.042*dusk*sat((4-y)/13))
   if(tag===3||tag===6||tag===9||tag===7){
    let on=tag===3?winter:tag===6?frost:tag===9?s.season===0:!winter
    terrain.instanceMatrix.array[i*16+13]=on?p[0].elements[13]:-30
   }
   terrain.setColorAt(i,color)
  }
  terrain.instanceMatrix.needsUpdate=terrain.instanceColor.needsUpdate=true
 }
 // Local +X points along the spine. Compose each bone directly into the instance buffer.
 let bx,by,bz,ca,sa,scale,bank
 function pose(x,y,z,a,k=1,b=0){bx=x;by=y;bz=z;ca=cos(a);sa=sin(a);scale=k;bank=b}
 function part(x,y,z,w,h,d,c,r=0,b=0,a=0,m=animals){
  let u=y*cos(bank)-z*sin(bank),v=z*cos(bank)+y*sin(bank)
  obj.position.set(bx+(ca*x-sa*v)*scale,by+u*scale,bz+(sa*x+ca*v)*scale)
  obj.rotation.set(bank+b,-atan2(sa,ca)+a,r,'YXZ')
  obj.scale.set(w*scale,h*scale,d*scale);obj.updateMatrix()
  m.setMatrixAt(m.count,obj.matrix);m.setColorAt(m.count++,color.setHex(c))
 }
 function prop(x,y,z,w,h,d,c,a=0,r=0,m=mobile){
  pose(x,y,z,a);part(0,0,0,w,h,d,c,r,0,0,m)
 }
 let groomX=0,groomZ=0,groomY=-100
 function valley(s,t){
  groomY=-100
  for(let i=0;i<5;i++){
   track(length*((t*.008+i*.2)%1))
   prop(X,Y+.32,Z,1.45,.55,.84,i%2?blue:red,PI/2-A)
   prop(X,Y+.69,Z,.78,.28,.76,coal,PI/2-A)
   if(s.dark+s.dusk>.12)prop(X+.74*sin(A),Y+.36,Z+.74*cos(A),.17,.21,.71,cream,PI/2-A,0,lights)
  }
  if(s.dark>.34)for(let i=0;i<lamps.length;i++){
   let p=lamps[i];prop(p[0],p[1],p[2],.39,.38,.11,0xe4a660,0,0,lights)
  }
  let x=6+9*sin(t*.054),z=31+3*cos(t*.054)
  if(s.season!==3){
   prop(x,s.lake+.13,z,2.7,.38,1.11,bark)
   prop(x,s.lake+.55,z,.44,.72,.47,red)
   for(let k=-1;k<=1;k+=2)prop(x+.44*sin(3*t),s.lake+.28,z+k,2,.13,.14,cream,k*(1.53+.4*sin(t*3)))
  }
  for(let j=0;j<5;j++)prop(-31.8+j*.31+.24*sin(t+j),5.89+j*.56+sin(t+j)*.23,-16,.65+j*.17,.47,.73,0x99afc1)
  let u=4+14*(.5+.5*sin(t*.023))
  for(let j=0;j<2;j++){
   let k=u+j*4,x=22+k*.61,y=-5.2+k*.56,z=-19-k*.79
   prop(x,y,z,.47,.84,.43,j?red:gold)
   prop(x,y+.59,z,.36,.36,.36,cream)
   if(!j)prop(x+1.22,y+1.1,z-1.58,4.68,.085,.09,coal,-.913,.51)
  }
  if(s.season===3&&s.dayT>55800&&s.dayT<79200){
   track(8+26*(1+sin(t*.047)))
   groomX=X;groomZ=Z;groomY=Y
   prop(X,Y+.47,Z,2.25,.74,1.51,red,PI/2-A)
   prop(X,Y+1,Z,1,.74,1.23,blue,PI/2-A)
   prop(X,Y+1.48,Z,.39,.26,.41,cream,0,0,lights)
  }
  for(let i=0;i<floor(s.fog*29);i++)prop(38*cos(i*5+t*.009),-6+s.fog*4+sin(i),33*sin(i*5+t*.009),15,1.7,9,0xb1bec6,i)
 }

 function bird(eagle,t,f,brake){
  let c=eagle?0x583a31:coal,l=eagle?0xb28754:0x6887a0
  part(0,.24,0,.72,.32,.32,c)
  part(.33,.34,0,.29,.31,.3,eagle?gold:coal)
  part(.53,.32,0,.18,.12,.14,0xf5c34e)
  for(let k=-1;k<=1;k+=2){
   part(.4,.4,k*.148,.06,.06,.04,cream)
   part(-.42,.24,k*.071,.41,.093,.16,l,0,0,k*brake*.46)
   part(.02,.116,k*.095,.078,.23,.069,eagle?gold:red,(1-brake)*f*1.13)
   if(f<.05){part(-.11,.26,k*.154,.69,.19,.11,l,.12);continue}
   let y=.3,z=.13,beat=eagle?brake*.48*sin(7*t):sin(16*t)*(.55+.35*cos(2*t))
   for(let j=0;j<3;j++){
    let a=beat*(1-j*.19)+.22*cos(t*2+j*1.8)-brake*j*.19
    let len=(j===2?.46:.38)*f,dy=len*sin(a),dz=len*cos(a)
    part(.06-j*.083,y+dy/2,k*(z+dz/2),.49-.069*j,.11,len+.054,j===1?l:c,0,k*a)
    y+=dy;z+=dz
   }
   if(eagle)for(let j=0;j<4;j++)part(-.29+j*.102,y,k*(z+.069),.079,.072,.31,0x372a2b,0,0,k*(j-1.5)*.16)
  }
 }
 // Flight lanes fan out from fixed landing points. A forward sample gives the tangent.
 let fx,fy,fz,spread
 function flight(i,t,amount,s){
  let p=(t+i*3.7)%37,a=p*tau/37,roof=i>=5
  let x=roof?1.1+(i-5)*1.82:-10.5+i*1.6,z=roof?.55:-4.95+sqrt(4.94**2-(x+7.55)**2)
  let y=roof?10.34+(s.snow>.2?.12:0):11.16
  spread=amount*ease(p/3)*ease((30-p)/4)
  fx=x+spread*(x*.68+5*sin(2*a)+s.wx*.026)+(roof?1:0)*amount*(1-spread)*.18*sin(t*3+i)
  fz=z+spread*(8+5*sin(a)+i*.51+s.wz*.026)
  fy=y+spread*(3.4+1.18*sin(3*a+i)+i*.39-4*ease((p-12)/2)*ease((18-p)/3))
  if(roof&&p>30&&amount>0)fy+=amount*.18*max(0,sin(6*t+i))*ease(p-30)*ease(37-p)
  let obstacle=s.balloon
  if(obstacle)fy+=spread*max(0,4-hypot(fx-obstacle.x,fz-obstacle.z))
 }
 const lift=new Float64Array(11)
 const seenX=new Float64Array(10),seenY=new Float64Array(10),seenZ=new Float64Array(10)
 let last=-1,laser=false,alert=-10,spook=-10,az=0
 function flock(s,t,rest,dt){
  if(abs((s.domeAz??0)-az)>.001&&t-spook>4)spook=t
  az=s.domeAz??0
  // House rule: at most four birds in view, one or two kinds that belong here, never a flock.
  for(let i=0;i<2;i++){
   let want=rest||s.rain>.21&&i<8?0:1
   lift[i]=s.still||last<0||s.seek?want:lift[i]+max(-dt*.44,min(dt*.44,want-lift[i]))
   let time=t
   
   flight(i,time+.015,lift[i],s)
   let u=fx,v=fz
   flight(i,time,lift[i],s)
   let facing=atan2(v-fz,u-fx)
   if(!rest){
    if(i<5){let flee=ease((t-spook)*3)*ease((4-t+spook)/3);fy+=2.6*flee;spread=max(spread,flee)}
    for(let j=0;j<(s.cars?.length||0);j++){
     let car=s.cars[j].g.position
     let flee=sat(1-hypot(fx-car.x,fy-car.y,fz-car.z)/6);fy+=flee*3.2;spread=max(spread,flee)
    }
    for(let j=0;j<i;j++){
     let dx=fx-seenX[j],dz=fz-seenZ[j],dy=fy-seenY[j]
     let clearance=sqrt(max(0,1.48-dx*dx-dz*dz));if(abs(dy)<clearance)fy=seenY[j]+clearance
    }
   }
   seenX[i]=fx;seenY[i]=fy;seenZ[i]=fz
   pose(fx,fy,fz,facing,.49,spread*.58*sin(time*.78+i))
   bird(false,time+i,spread,1-spread)
  }
 }
 function raptor(t,f){
  let p=t%200,a=t*.105-2.5,attack=ease((p-145)/6)*ease((159-p)/8)
  let k=f*ease(p/7)*ease((181-p)/8)
  fx=mix(-30,mix(29*cos(a),17,attack),k)
  fy=mix(10.42,mix(20+2.4*sin(a*2),-6.7,attack),k)
  fz=mix(-24,mix(25*sin(a),20,attack),k)
  spread=k
 }
 function legs(step,height,run,c){
  for(let j=-1;j<=1;j+=2)for(let k=-1;k<=1;k+=2){
   let p=step+(run?j*1.68+k*.3:j*k*PI/2),lift=max(0,sin(p))*.16
   let dx=.19*cos(p),x=j*.32,z=k*.14
   part(x+dx*.25,height*.74,z,.14,height*.55,.137,c,-dx)
   part(x+dx*.75,height*.25+lift*.5,z,.106,height*.55-lift,.104,c,-dx*2)
   part(x+dx,lift+.05,z,.16,.1,.13,coal)
  }
 }
 function ibex(t,head,run){
  let y=.69+head*.45
  legs(t,.52,run,0x775342)
  part(0,.66,0,.98,.48,.44,0xa5744d)
  part(-.39,.7,0,.24,.34,.47,cream)
  part(.46,(.69+y)/2,0,.31,.54,.35,0x906044,head-.95)
  part(.62,y,0,.39,.33,.32,bark)
  part(.79,y-.08,0,.17,.18,.27,cream)
  for(let k=-1;k<=1;k+=2)for(let j=0;j<4;j++){
   let a=.54*j
   part(.58-.45*(1-cos(a)),y+.19+.46*sin(a),k*(.11+.035*j),.125,.27,.106,0xc2a580,a)
  }
 }
 function fauna(s,t,rest,dt){
  let p=t%200,hunt=!rest&&p>144&&p<159
  lift[10]=s.still||last<0||s.seek?+!rest:lift[10]+max(-dt*.17,min(dt*.17,+!rest-lift[10]))
  raptor(t+.016,lift[10])
  let u=fx,v=fz
  raptor(t,lift[10])
  pose(fx,fy,fz,atan2(v-fz,u-fx),.99,spread*(hunt?-.36:.29))
  bird(true,t,spread,1-spread)
  for(let i=0;i<5;i++){
   let pt=ledges[i],fight=i<2&&s.season===2&&!rest,phase=t*.63+i
   let k=rest||i===3?0:ease((sin(phase)+.55)/1.1)
   if(!s.still&&hypot(pt[0]-groomX,pt[1]-groomY,pt[2]-groomZ)<6)k=groomX>pt[0]?0:1
   let hop=sin(k*PI)
   let x=pt[0]-2+4*k,y=pt[1]+.66*hop,a=cos(phase)>0?0:PI
   if(fight){x=-12+(i?1:-1)*(0.81+.68*(1+cos(t*2)));y=-.6;a=i?PI:0}
   pose(x,y,fight?-15:pt[2],a)
   ibex(k*12,t-alert<3?1:fight?.12:i===3||s.ibexRoad?1:.38+.34*sin(t*1.6+i),hop>.1)
  }
  if(s.season!==3)for(let i=0;i<4;i++){
   let x=11.5+i*2.86,z=18.1+i%2*.73
   prop(x,-8.63,z,.57,.13,.43,coal)
   if(hunt&&p>148+i*.17)continue
   let h=hunt?.68:.35+.09*sin(t*2+i)
   pose(x,-8.7,z,i%2?PI:0)
   part(-.08,h*.5,0,.46,h,.37,0xaa713f)
   part(.124,h,0,.34,.33,.32,gold)
   part(.28,h-.048,0,.13,.13,.22,cream)
   part(-.38,.08,0,.36,.16,.17,bark)
  }
  let q=rest?0:ease((p-148)/5)*ease((179-p)/18),c=s.season===3?snow:0x96664b
  pose(20-9*q,-8.7+.52*abs(sin(q*22)),20+.56*sin(q*19),atan2(10.64*cos(q*19),-9)+(p>161?PI:0))
  part(0,.25,0,.56,.37,.33,c);part(.29,.432,0,.29,.29,.27,c);part(-.32,.29,0,.18,.16,.18,cream)
  for(let k=-1;k<=1;k+=2){
   part(.24,.69,k*.088,.11,.39,.09,c,.32+k*.14)
   part(-.13,.12,k*.12,.35,.23,.12,c);part(.23,.086,k*.11,.21,.16,.092,c)
  }
  if(s.dark>.56){
   pose(-34.35,1.49,-14,0)
   part(0,.34,0,.52,.71,.49,bark);part(0,.73,0,.6,.42,.56,cream)
   for(let k=-1;k<=1;k+=2)part(.29,.75,k*.13,.1,.13,.14,coal)
   part(.36,.59,0,.13,.16+max(0,sin(t*5))*.1,.12,gold)
  }
  if(s.season===1)for(let i=0;i<3;i++){
   pose(-12+i*3,-9.53,44.7,PI,1.36)
   legs(0,.54,false,bark);part(0,.75,0,1.16,.57,.57,cream);part(-.23,.78,0,.42,.56,.62,bark)
   part(.59,.66+.16*sin(t+i),0,.42,.46,.46,bark);part(.44,.41,0,.17,.2,.19,gold)
  }
 }
 function update(s){
  let t=s.still?0:s.t,dt=last<0?0:max(0,t-last),rest=s.still||s.dark>.54||s.thunder||s.fog>.65
  if(s.laser&&!laser)alert=t
  laser=s.laser
  land.visible=s.extended;animals.count=0
  if(s.extended){
   mobile.count=lights.count=0;paint(s);valley(s,t);fauna(s,t,rest,dt)
   mobile.instanceMatrix.needsUpdate=mobile.instanceColor.needsUpdate=lights.instanceMatrix.needsUpdate=lights.instanceColor.needsUpdate=true
  }
  flock(s,t,rest,dt)
  if(s.dark>.51){
   let a=t*.38,x=18+1.9*cos(a),z=5+.77*sin(a),h=s.laser?.74:.41+.15*sin(2*t)
   if(!s.still)for(let j=0;j<(s.cars?.length||0);j++){
    let car=s.cars[j].g.position
    if(hypot(car.x-x,car.y-7.26,car.z-z)<6){z=5.84;h=.71}
   }
   pose(x,7.26,z,atan2(.77*cos(a),-1.9*sin(a)),.81)
   legs(t*9,.37,true,bark);part(0,.48,0,.83,.32,.31,0xb6502b)
   part(.47,h,0,.34,.32,.31,0xbe5932);part(.67,h-.056,0,.21,.14,.22,cream)
   for(let k=-1;k<=1;k+=2)part(.42,h+.21,k*.116,.15,.21,.09,bark)
   part(-.64,.34,0,.65,.26,.26,0xae4525,.31);part(-.99,.23,0,.2,.24,.23,cream,.31)
  }
  animals.instanceMatrix.needsUpdate=animals.instanceColor.needsUpdate=true;last=t
 }
 function dispose(){land.removeFromParent();wildlife.removeFromParent();for(let m of batches)m.dispose();cube.dispose()}
 return {land,wildlife,update,dispose}
}

