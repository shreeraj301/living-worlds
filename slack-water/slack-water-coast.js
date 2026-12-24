// Slack Water • the drowned parish
export function createSlackWaterCoast({T,scene,mat,lit}){
 const land=new T.Group(),wildlife=new T.Group(),geo=new T.BoxGeometry(),o=new T.Object3D(),color=new T.Color()
 const {sin,cos,atan2,hypot,min,max,PI}=Math,cl=x=>max(0,min(1,x)),ease=x=>cl(x)**2*(3-2*cl(x))
 let seed=917
 function r(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function pool(parent,n,m=mat){
  const a=new T.InstancedMesh(geo,m,n);parent.add(a);a.count=0;a.frustumCulled=false;return a
 }
 const fixed=pool(land,8600),season=pool(land,1400),life=pool(land,600),lights=pool(land,300,lit),fauna=pool(wildlife,1100)
 const groups=[fixed,season,life,lights,fauna]
 let g=fixed
 function box(x,y,z,w,h,d,c,yaw=0,roll=0,pitch=0){
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(pitch,yaw,roll,'YZX');o.updateMatrix()
  g.setMatrixAt(g.count,o.matrix);g.setColorAt(g.count++,color.setHex(c))
 }
 function flush(a){a.instanceMatrix.needsUpdate=true;if(a.instanceColor)a.instanceColor.needsUpdate=true}
 const stone=0x948f80,coal=0x303d46,slate=0x485766,grass=0x789060,sage=0x93a875,wood=0x725443,white=0xf6efda,sand=0xcfb88e,red=0xa35140,blue=0x43747a,gold=0xf3ac43,wet=0x495951,leaf=0x36594b
 const windows=[],roofs=[],trees=[],stacks=[],bush=[],road=x=>-46+5*sin((x+105)*.31/3)
 function soil(x,z,w,d,y,c){box(x,(y-5)/2,z,w,y+5,d,c)}
 function rock(x,z,y,a){box(x,y-.64*a,z,a,1.3*a,.8*a,r()<.5?wet:slate,r()*3,r()*.34-.17)}
 function cottage(x,y,z,w,h,d,c,k){
  let roof=k%3?slate:red
  box(x,y+h/2,z,w,h,d,c)
  box(x,y+.32,z,w+.14,.65,d+.14,stone)
  for(let j=0;j<4;j++)box(x,y+h+.2+j*.43,z,w,.46,d*(1-j/4),c)
  for(let f of [-1,1]){
   box(x,y+h+.83,z+f*d*.26,w+.7,.38,d*.62,roof,0,0,f*atan2(1.75,d*.5))
   roofs.push([x,y+h+1.08,z+f*d*.26,w+.72,d*.62,f*atan2(1.75,d*.5)])
   for(let j=0;j<(h>4?2:1);j++)for(let u of [-1,1]){
    let a=x+u*w*.305,b=y+1.6+j*2.1,l=z+f*(d*.5+.09)
    box(a,b,l,1.11,1.38,.21,white);box(a,b,l+f*.14,.84,1.08,.13,coal)
    windows.push([a,b,l+f*.23,y*.035+r()*.35])
   }
  }
  box(x,y+1.1,z+d/2+.12,1.23,2.2,.26,k%2?blue:red)
  let a=x+w*.31
  box(a,y+h+1.8,z,.88,2.35,.88,stone);box(a,y+h+3,z,1,.34,1,red)
  if(k%3===1)stacks.push([a,y+h+3,z])
  if(k%3===2)box(x,y+h*.42,z+d*.5+1,w*.4,h*.84,2,blue)
  if(k%3===2)box(x,y+h*.84,z+d*.5+1,w*.46,.34,2.4,slate)
 }
 // Revetment, road and staggered residential terraces
 for(let i=0;i<72;i++){
  let x=-106.5+i*3,z=road(x),end=Math.abs(x)<39?-25.85:-31-r()*4
  soil(x,(z+end)/2-3,3.02,end-z-2,3.48,grass)
  if(Math.abs(x)<39){
   for(let n=0;n<8;n++)box(x,1.53+n*.25,end-.55-n*.51,3.02,.29,.56,i%6===0?sand:stone)
   box(x,3.55,end-5,3.05,.13,1.37,sand)
   if(i%6===0)box(x,3.56,(end+z)/2-1,2,.14,end-z-6,sand)
   else for(let n=0;n<4;n++){
    let v=end-7-(end-z-10)*r()
    box(x+sin(i+n),3.83,v,.94,.8,.95,n%2?leaf:sage)
    if(n===1&&i%2)trees.push([x,4.3,v,2.6])
   }
  }
  box(x,3.64,z,3.06,.28,5.2,slate);box(x,3.84,z,1.48,.09,.18,white)
  if(Math.abs(x)>=39)for(let j=0;j<4;j++)box(x,1.77+j*.44,end-1.42-j*.75,3.04,.48,3.1,stone)
  if(Math.abs(x)<39){
   box(x,1.48,-26.95,3.03,.24,2.5,sand)
   for(let j=0;j<5;j++)box(x+r()*2-1,3.68,end-7-r()*3,.56+r(),.52,.65,r()<.6?sage:leaf)
  }else{
   rock(x,end,1+r(),2+r());soil(x,end+1,3.06,5,.15,wet)
  }
  for(let j=0;j<3;j++){
   let a=z-3-j*10,b=a-10,h=4.1+j*3
   soil(x,(a+b)/2,3.04,10.2,h,j===1?grass:sage)
   box(x,h-.6,a,3.05,1.55,.42,stone)
  }
  for(let j=0;j<3;j++){
   let h=10+j*3+sin(i*.21+j*2)*3+cos(i*.34)*2+r()
   box(x,h*.5-2,-81-j*8,3.22,h+4,11,[0x738c72,0x82998a,0x9aaea3][j])
  }
 }
 for(let j=0;j<3;j++)for(let i=0;i<6;i++){
  let x=-33+i*12+j*3+r()*2,z=road(x)-8-j*10,y=4.1+j*3,k=(i+2*j)%6
  box(x,y-.56,z,8.32,1.11,6.5,stone)
  cottage(x,y,z,6+k%3,3.1+(k%2)*2,4.3+k*.23,[0xf2dfbb,0xaac8c3,0xd89d80,0xe7d6b2,0xc6beb1,0xa4b3bd][k],k)
  for(let n=0;n<10;n++)box(x-5,y-2.89+n*.32,z+9-n*.81,1.75,.41,.9,stone)
  box(x+4.5,y+.49,z,.68,1,7,leaf)
  for(let n=0;n<5;n++)box(x-3+n*.79,y+.38,z+3.5,.63,.74,.71,n%2?grass:leaf)
 }
 cottage(-44,7.1,road(-44)-18,9,5,6,0xddcfb1,1)
 for(let j=0;j<5;j++)box(-47,18+j,road(-44)-18,5-j,.99,5-j,slate)
 box(-47,12,road(-44)-18,4,11,4,stone);box(-47,16,road(-44)-18,2,2,4.2,coal)
 // Western hook and salt marsh. A navigable cut through both arms.
 for(let f of [-1,1])for(let i=0;i<10;i++){
  let x=f*(75+i*3.85),h=f<0?5+i*.69:2+r()*2
  for(let j=0;j<2;j++){
   let a=j?21+r()*5:-38,b=j?43+7*sin(i*.57)+r()*5:1+r()*2
   soil(x,(a+b)/2,4,b-a,h-.57,f<0?0xc2b7a2:sand)
   box(x,h-.25,(a+b)/2,4,.59,b-a+.25,grass)
   for(let m=0;m<6;m++){
    let z=a+r()*(b-a)
    box(x+r()*3-1.5,h+.39,z,.83,.88,.74,f<0?leaf:sage,r())
    if(f<0)bush.push([x,h+.86,z])
    if(i===0)rock(x-f*2,z,r()*2,2+r())
   }
   for(let m=0;m<4;m++)rock(x+r()*3-1.5,b+r()*2,r()*2,1+r()*2)
   for(let n=0;n<12;n++){
    let l=a+r()*(b-a),u=x+r()*3-1.5
    if(n<5)box(u,h+.34,l,.96,.72,.85,r()<.4?sage:leaf)
    if(f<0&&i>2&&n<3)trees.push([u,h+1,l,2.9+r()])
    if(f>0&&n<6)box(u,h+.17,l,1+r()*2,.39,1+r()*2,sand,r())
    let v=b+1+r()*2
    if(f<0&&j&&n<6)box(u,h*.4,v,1.75,h*(.65+r()*.43),2+r()*2,stone,.23*r())
   }
   if(f<0)box(x,h+.14,(a+b)/2+sin(i)*2,4.1,.18,2,sand)
  }
 }
 for(let j=0;j<4;j++){
  box(-97,10+j*1.34,36,6,.98,5,stone)
  box(-97+(j<2?-2:2),15+j%3,36+(j%2?2:-2),1.4,3+j%3,1.34,stone,0,0)
 }
 for(let i=0;i<20;i++){
  let x=75+i*1.7
  soil(x,17.4+sin(i*.51),1.8,5,-.21,sand)
  if(i>16)for(let j=0;j<11;j++)box(x+r(),.54,-16+r()*13,.49,1.4,.51,sage)
 }
 for(let i=0;i<14;i++){
  let x=-71+i*2.78
  soil(x,51,2.85,8,2.16,grass)
  soil(x,46,2.85,2,1.32,stone);soil(x,44.75,2.85,1.1,.43,wet)
  soil(x,43.8,2.85,1.4,-.11,sand)
  rock(x,55+r(),1.5,2)
 }
 cottage(-60,2.16,51,9,3.7,5,0xe5cfac,0)
 for(let i=0;i<11;i++)box(-52,2.13-i*.29,48-i*.58,3.8,.39,.68,stone)
 for(let i=0;i<3;i++){
  box(-47+i*3,2.54,51,1.76,.68,5,i===1?red:white)
  box(-47+i*3,2.94,51,.54,.28,4,blue)
 }
 for(let i=0;i<4;i++){
  let x=-34+i*5;box(x,0,36,1,5,1,wood);box(x,2.59,36,1.1,.2,1.1,white)
 }
 for(let i=0;i<2;i++)soil(-26+i*4,45,3.6,3,1.46,slate)
 for(let i=0;i<16;i++)rock(48+r()*11,49+r()*6,2+r()*2,3)
 for(let i=0;i<5;i++)box(53,4+i*.73,52,4-i*.7,.78,4-i*.7,stone,i)
 for(let i=0;i<85;i++){
  let x=(i%2?1:-1)*(53+r()*49),z=road(x)-8-10*(i%3)+r()*4-2,y=4.1+3*(i%3)
  if(x>55&&x<85)continue
  box(x,y+2,z,.71,4,.72,wood);trees.push([x,y+3,z,2+r()*2])
 }
 for(let i=0;i<25;i++){
  let x=56+r()*26,z=road(x)-18+r()*5
  box(x,7.94,z,1.36,.93,.86,white);box(x+.79,8.12,z,.62,.64,.64,coal)
  for(let k of [-1,1])box(x+k*.43,7.39,z,.29,.61,.54,coal)
 }
 for(let j=0;j<3;j++)for(let i=0;i<14;i++)box(45+3*i,4.62+j*3,road(45+3*i)-5-j*10,3.1,1.18,1,leaf)
 // Broken shingle shelves and strand lines
 for(let i=0;i<82;i++){
  let x=-71+i*.47,z=55+r()*2
  rock(x,z,1+r(),1+r())
  box(x,.55,45.1,.48,.39,.58,i%3?wet:leaf)
  if(i%5===0)box(x,2.53,54,.9,.78,.83,grass)
 }
 for(let f of [-1,1])for(let i=0;i<36;i++){
  let x=f*(74+i),z=20+r()*2
  rock(x,z,.55+r()*1.65,1+r()*1.73)
  rock(x,2+r()*1.5,r()*1.51,1+r()*2)
  if(f<0)for(let j=0;j<5;j++)rock(x,50+r()*5,1+r()*2,1+r()*3)
 }
 for(let i=0;i<8;i++){
  box(-74+i*.44,3.42,33,.38,6.86,1,stone)
  box(-74+i*.44,.12,33.64,.43,1.26,.48,wet)
 }
 for(let i=0;i<10;i++)box(-72,2.9-i*.42,34+i*.52,3.1,.47,.61,stone)
 for(let i=0;i<4;i++){
  let x=78+i*4
  box(x,5,35,3,3.2,3.6,i%2?blue:white)
  box(x,6.74,35,3.45,.44,4,red)
 }
 for(let i=0;i<60;i++){
  let x=-106+3.57*i
  if(Math.abs(x)>41){
   for(let n=0;n<6;n++)rock(x+r()*3,-30+r()*3,1+r()*2,1+r()*2)
   if(i%2)trees.push([x,5,road(x)+4,3.5])
  }
  let h=11+1.6*sin(i*.29)
  for(let j=0;j<4;j++)box(x,h+j*.76,-83-j*2,3.7,1.7,5,j<2?grass:0x788e80)
 }
 flush(fixed)
 let old=-1,twilight=-1
 function landscape(s,t){
  let winter=s.season===3,snow=winter||s.snow>.08,key=s.season+4*snow
  if(key!==old){
   old=key;g=season;g.count=0
   for(let i=0;i<trees.length;i++){
    let a=trees[i]
    for(let j=0;j<3;j++)box(a[0],a[1]+j*1.35,a[2],winter?.6:a[3]-j*.74,1.77,winter?.62:a[3]-j*.74,winter?wood:s.season===2?red:leaf,j,winter?(j-1)*.61:0)
   }
   if(snow){
    for(let i=0;i<roofs.length;i++){let a=roofs[i];box(a[0],a[1],a[2],a[3],.21,a[4],white,0,0,a[5])}
    for(let i=0;i<72;i++)box(-106.5+i*3,16.7+3*sin(i*.21+4)+cos(i*.34)*2,-97,3.25,1.27,11,white)
   }
   for(let i=0;i<bush.length;i++){let a=bush[i];box(a[0],a[1],a[2],.86,.54,.81,[gold,sage,red,grass][s.season])}
   if(s.season===1)for(let i=0;i<4;i++)box(78+i*4,4.84,36.88,1.67,2.67,.19,coal)
   if(s.season===1)for(let i=0;i<22;i++)box(-21+i,9-.89*sin(i*.3),-44,.72,.78,.23,i%2?red:white)
   flush(g)
  }
  if(twilight<0||s.still)twilight=s.dark
  else twilight+=max(-s.dt/60,min(s.dt/60,s.dark-twilight))
  g=lights;g.count=0
  for(let i=0;i<windows.length;i++){let a=windows[i];if(twilight>a[3])box(a[0],a[1],a[2],.77,.97,.12,i%2?0xffcb78:0xffdd9e)}
  flush(g);g=life;g.count=0
  for(let i=0;i<stacks.length;i++)for(let j=0;j<5;j++){
   let a=stacks[i],u=(t*.62+j)%5
   box(a[0]+u*u*.015*s.wx,a[1]+u,a[2]+u*u*.015*s.wz,.68+u*.19,.83,.82,0xb2b9b2)
  }
  for(let j=0;j<2;j++)for(let i=0;i<6;i++)box(-29+i*1.32,6.4+j*3,road(-29)-5-j*10,1,1.54,.21,i%2?white:blue,0,0,.32*sin(t*2+i))
  let x=69+11*sin(t*.097),z=road(x)-28
  box(x,11,z,3,1.37,1.77,red);box(x,12,z,1.68,1.5,1.65,blue)
  for(let i=0;i<4;i++)box(x+(i%2?1:-1),10.75,z+(i<2?1:-1),1.22,1.25,.46,coal)
  for(let i=0;i<2;i++){
   x=i?64+25*sin(t*.041):-9;z=i?84:49
   box(x,s.water+.46,z,i?7:12,1.38,3,coal);box(x,s.water+1.39,z,i?6:11,.52,3.1,red)
   box(x-1,s.water+2.5,z,2,2,2.6,white)
  }
  if(s.water<-.18){
   x=-64+6*sin(.18*t)
   box(x,.63,43.8,.62,1.5,.54,red);box(x,1.56,43.8,.48,.51,.47,sand)
   box(x+2,.39,43.8,1,.55,.46,wood);box(x+2.5,.72,43.8,.43,.49,.43,white)
   for(let i=0;i<4;i++)box(x+2+(i%2?.35:-.35)+.12*sin(t*6+i*3),.05,43.8+(i<2?.18:-.18),.14,.33,.15,wood)
  }
  box(-45.66,3,51,.59,1.58,.58,blue);box(-45.66,3.98,51,.56,.53,.55,gold)
  box(-46.12,3+.32*sin(t*2),51,.67,.24,.23,white)
  for(let i=0;i<9;i++)box(-63+i*.64,3.21,47.56,.28,1.94,.29,blue,0,.22)
  flush(g)
 }
 const lamps=[-37,-21,-10,.5,9],birds=Array.from({length:21},()=>({alarm:-100,near:false,x:0,z:0,y:0,air:0,a:0,init:false}))
 let X,Y,Z,C,U,B,D
 function root(x,y,z,a,b=0){X=x;Y=y;Z=z;C=cos(a);U=sin(a);B=sin(b);D=cos(b)}
 function part(x,y,z,w,h,d,c,p=0,q=0){
  let v=z*D+y*B
  box(X+x*C-v*U,Y+y*D-z*B,Z+x*U+v*C,w,h,d,c,-atan2(U,C),q,p+atan2(B,D))
 }
 function near(s,x,z,n){
  for(let i=0;i<s.boats.length;i++){
   let a=s.boats[i];if(a.moving&&(x-a.x)**2+(z-a.z)**2<n*n)return true
  }return false
 }
 function bird(s,t,i){
  let b=birds[i],gull=i<9,corm=i>=9&&i<13,oy=i>=13&&i<18,her=i===18,bat=i>18,j=gull?i:corm?i-9:oy?i-13:0
  let night=s.dark>.56,bad=s.thunder||s.fog>.65||s.rain>.42,rest=bad||s.still
  if(bat&&(!night||rest))return
  let period=gull?41+i:her?83:corm?42:31,u=(t+i*13)%period
  let post=gull&&i<5&&!night&&((t+i*13)%(period*2)<period),px=gull?(post?lamps[i]:-17+j*1.73):corm?-34+j*5:oy?-49+j*1.65:-68,
      pz=gull?(post?-10:-17.4):corm?36:oy?43.8:45,py=gull?(post?5.88:6.98):corm?2.69:oy?-.11:.43
  let alarm=near(s,px,pz,14)||(s.horn&&px>0)
  if(alarm&&!b.near)b.alarm=t+12+i%7
  b.near=alarm
  let fish=gull&&s.trawler&&i<6,fly=bat||(!rest&&!night&&(t<b.alarm||fish||(oy?s.water>-.15:u<period*(gull?.71:her?.13:.42))))
  if(oy&&s.water>-.1){px=-48+j*1.73;pz=47.5;py=2.16}
  if(her&&s.water>.41){pz=46;py=1.32}
  let a=t*(bat?1.68:her?.22:oy?.52:.32+i*.003)+(oy?0:i*2.4),cx=bat?lamps[i-18]:fish?s.trawler.x:gull?-7:corm?-29:oy?-46+j*1.8:-62,
      cz=bat?-10:fish?s.trawler.z:gull?-4:corm?29:oy?39:37
  let radius=bat?2.6:fish?5+i*.66:gull?13+i:corm?8:6
  if(gull&&i===2&&u>9&&u<16&&!fish){cx=-21;cz=-10;radius=2}
  let tx=cx+radius*cos(a)+cl(s.wx*.04)*sin(t*.5),tz=cz+sin(a)*(bat?1.9:gull?9:4)
  if(gull&&i===2&&u>9&&u<16&&!fish)tz=-10+sin(a)*1.5
  let ty=bat?6.5+.8*sin(a*2):gull?12+i*1.12+sin(a):corm?s.water+1.33+j*.71:oy?6+j*.35:9
  if(gull&&i===2&&u>9&&u<16&&!fish)ty=7.5+sin(a)
  let dive=corm&&!rest&&!night&&u>8&&u<13&&t>=b.alarm
  if(dive)ty=s.water+(.93+j*.71)-min(1,u-8,13-u)*6
  if(corm&&near(s,tx,tz,10))ty=9
  let dt=max(0,s.dt),first=!b.init||s.still||dt>5
  let air=b.air=first?+fly:cl(b.air+(fly?1:-1)*dt*.42)
  let k=ease(air),x=px+(tx-px)*k,z=pz+(tz-pz)*k,y=py+(ty-py)*ease(fly?air*1.65:air)+sin(k*PI)*3
  if(oy&&!air&&!rest&&!night)x+=.33*sin(t*2)**5
  let f=first||!air?1:1-Math.exp(-dt*(air?4:6))
  if(!first&&dt===0){x=b.x;y=b.y;z=b.z}
  else if(!first){x=b.x+(x-b.x)*f;z=b.z+(z-b.z)*f;y=b.y+(y-b.y)*f}
  let angle=first?a+PI/2:air&&dt?atan2(z-b.z,x-b.x):air?b.a:post&&i===1?0:PI*.86
  if(air&&dt>0)for(let n=0;n<i;n++){
   let q=birds[n]
   if(q.init&&(x-q.x)**2+(z-q.z)**2<2.4&&Math.abs(y-q.y)<1.1)y=q.y+1.12
  }
  b.init=true;b.a=angle;b.x=x;b.y=y;b.z=z
  if(y<s.water-.8)return
  let span=bat?1.55:her?4:oy?1.7:corm?2.4:2.6,L=span*.36,feet=her?.87:bat?0:.22,
      body=her?0x8799a2:corm||bat?coal:white,back=gull?0xa6b6c3:her?slate:coal,
      flap=sin(t*(bat?21:oy?16:corm?10:her?4:8)+i)*(gull&&cos(a)>.25&&air===1?.08:.82)
  root(x,y+L*.19+feet,z,angle,k*.24*cos(a))
  part(0,0,0,L,L*.4,L*.4,body)
  part(-.06,L*.16,0,L*.74,L*.19,L*.41,back)
  let peck=her?cl((cos(t*.37)-.973)*38):oy?.5+.5*sin(t*4):0
  let hx=night&&gull?-.23:L*.45,hy=L*.27
  if(her){hx+=.91*peck;hy+=.67*(1-k)-peck*1.37;part(hx*.66,hy*.51,0,.24,hypot(hy,hx*.67),.27,white,0,-atan2(hx*.67,hy))}
  if(corm)part(.34,.18,0,.24,.44,.22,white)
  if(!bat){
   part(hx,hy,0,.32,.33,.31,gull||her?white:coal)
   if(!(night&&gull))part(hx+(her?.47:.26),hy-.05-peck*.14,0,her?.79:oy?.43:.26,.115,.14,oy?0xff672a:gold,0,-peck*.8)
  }
  let spread=corm&&!air&&!bad&&!night&&u>21?1:cl(air*4)
  for(let h=-1;h<=1;h+=2){
   if(air<.86&&!bat)part(-.04,-L*.19-feet/2,h*.101,.09,feet,.09,oy?red:gold)
   part(-L*.54,0,h*L*(.08+.17*(1-k)),L*.41,.11,L*.2,back)
   if(!spread){part(-.09,.03,h*L*.2,L*.83,.21,.115,back);continue}
   let v=L*.16,H=.09
   for(let m=0;m<3;m++){
    let bend=!air?-.63+m*.26:flap*(.75+m*.24)+m*.13
    let len=(span/2-L*.16)/3*spread,dv=len*cos(bend),dh=-len*sin(bend)
    part(-m*.072,H+dh*.5,h*(v+dv*.5),L*(.47-m*.1),.12,len+.055,m===2?coal:oy&&m===1?white:back,h*bend)
    v+=dv;H+=dh
   }
  }
 }
 const slide=[0,0,0]
 function update(s){
  let t=s.still?0:s.t
  land.visible=!!s.extended
  if(s.extended)landscape(s,t)
  g=fauna;g.count=0
  // House rule: at most four birds in view, one or two kinds that belong here, never a flock.
  for(const i of [0,1,2])bird(s,t,i)
  if(s.extended)bird(s,t,18)
  for(let i=0;i<(s.extended?3:1);i++){
   let x=i?-30+i*4:s.seal?13:33.5,z=i?45:s.seal?-7:-6.3+sin(t*.17)
   let k=i?slide[i]=s.still?0:cl(slide[i]+s.dt*(near(s,x,z,12)?1:-.07)):1
   root(x,(1-k)*1.82+k*(s.water-.22),z-3*k*(i?1:0),i?-PI/2:PI/2)
   part(0,0,0,1.66,.72,.84,slate);part(-.91,.16,0,.62,.24,.62,coal,0,-.45)
   part(.84,.45+.12*sin(t*1.6+i),0,.65,.59,.61,slate);part(1.16,.41,0,.26,.21,.4,stone)
   for(let j=0;j<4;j++)part(.49-j*.31,.37,.13*sin(j*4),.19,.09,.21,stone)
  }
  if(s.extended&&!s.still)for(let i=0;i<3;i++){
   let u=(t+150-i*.73)%150
   if(u>11)continue
   let a=u*2.1,h=sin(a)
   if(h<-.4)continue
   root(50+u*3.8,s.water-.26+h*.61,56+i,0)
   part(0,0,0,1.93,.63,.65,slate,0,.43*cos(a));part(0,.45,0,.38,.49,.16,coal,0,.48);part(.56,-.16,0,.86,.22,.52,white)
  }
  flush(g)
 }
 function dispose(){land.removeFromParent();wildlife.removeFromParent();for(let a of groups)a.dispose();geo.dispose()}
 return {land,wildlife,update,dispose}
}
