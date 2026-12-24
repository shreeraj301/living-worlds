// Flare Stack, North Sea. One surface of water near and far, the sea bed, the field around the rig and every animal.
// Local +X is forward, +Z starboard.
const swellCode=`uniform float uTime,uH,uD,uBig,uTide;
float lift(vec2 p){return .204*sin(.36*p.x-uD*1.7+.21*p.y)+.116*sin(.63*p.y+uTime*1.28+.12*p.x)+.064*sin(.83*p.x+.7*p.y-uTime*2.6);}
float roll(vec2 p){return sin(.17*p.x+.11*p.y-uD*.8);}
float calm(vec2 p){return 1.-.88*smoothstep(40.,108.,length(p));}
float height(vec2 p){return uTide+(lift(p)*uH+uBig*1.5*roll(p))*calm(p);}
`
export function createSea({T,scene,steel,emit,wave,random}){
 const land=new T.Group(),wildlife=new T.Group(),bed=new T.Group(),geo=new T.BoxGeometry()
 const {sin,cos,abs,min,max,atan2,hypot,PI,floor}=Math,tau=PI*2
 const clamp=x=>min(1,max(0,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x))
 const W=0xfff6dc,F=0xf8f7ed,K=0x101d2b,D=0x142a3a,B=0x31526a,M=0x6b8592,G=0x97aab0,Y=0xffb20b,O=0xff651a,R=0xea3921,A=0x20b7ba
 const U={uTime:{value:0},uH:{value:2.4},uD:{value:1},uBig:{value:0},uTide:{value:0},uDeep:{value:new T.Color},uMid:{value:new T.Color},uLight:{value:new T.Color},uFoam:{value:new T.Color},uEdge:{value:.4},uBlow:{value:0},uWay:{value:1},uDark:{value:0},uSun:{value:1},uGlint:{value:new T.Color},uPath:{value:new T.Vector4(0,1,-33,1)},uFar:{value:new T.Color},uRough:{value:0},uGold:{value:0},uAurora:{value:0},uPool:{value:1},uView:{value:new T.Vector4(0,1,0,1)},uLamp:{value:Array.from({length:7},()=>new T.Vector4)},uGlow:{value:Array.from({length:7},()=>new T.Color)}}
 // ---- Water. The surface bends as one sheet.
 const water=steel.clone();water.side=T.DoubleSide
 water.onBeforeCompile=q=>{
  Object.assign(q.uniforms,U)
  q.vertexShader='varying vec3 vSea;varying float vWall;'+swellCode+q.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  vWall=1.-abs(normal.y);transformed.y=position.y<-1.?position.y:height(position.xz);vSea=vec3(transformed.x,transformed.y,transformed.z);`)
  q.fragmentShader='varying vec3 vSea;varying float vWall;uniform vec3 uDeep,uMid,uLight,uFoam,uGlint;uniform float uEdge,uBlow,uWay,uDark,uSun,uAurora,uPool;uniform float uRough,uGold;uniform vec3 uFar;uniform vec4 uView,uPath,uLamp[7];uniform vec3 uGlow[7];float bright;vec3 shine;\n'+swellCode+q.fragmentShader
  .replace('#include <color_fragment>',`
  vec2 p=floor(vSea.xz/vec2(.4,.36)+.5)*vec2(.4,.36),big=floor(vSea.xz/vec2(.8,.72)+.5);float x=p.x,z=p.y,t=uTime,d=length(p),far=smoothstep(45.,150.,d);
  vec2 grain=fwidth(vSea.xz);float blur=smoothstep(1.4,7.,max(grain.x,grain.y));
  float f=lift(p)*mix(1.,.62,far)*(1.-.3*uBig)*(1.-.8*blur)+.17*uBig*roll(p),home=exp(-dot(p/vec2(25.,18.),p/vec2(25.,18.))),a=mix(fract(sin(dot(big,vec2(12.9898,78.233)))*4375.85),.5,max(far*.75,blur));
  f*=1.-.42*home*(1.-uRough);
  vec3 col=mix(uDeep,uMid,smoothstep(-.27,.38,f+a*.085));shine=vec3(0.);
  float crest=sin(.36*x-uD*1.7+.21*z+.5*sin(z*.13-x*.05)),gather=sin(x*.047-z*.083+t*.03)+sin(z*.061+x*.029-t*.021);
  col=mix(col,uLight,step(.30,f+a*.06)*step(.62-1.6*uRough,gather+crest*.5));
  // Foam runs along the crests. A calm sea keeps it to a few long strokes, a rough one breaks everywhere.
  if(f+a*.095>uEdge&&(uRough>.45||gather>1.05-1.9*uRough&&crest+a*.16>.93-.3*uRough))col=uFoam;
  if(a>.992&&f>.2&&blur<.4&&gather>.2)col=uFoam;
  // Wind draws long streaks of foam
  float line=big.y,h=fract(sin(line*12.9898)*4375.85),run=fract(x*.021*(.6+h)-uTime*uWay*.09*(.7+h)+h*9.);
  if(uBlow>.01&&h>1.-.34*uBlow&&run<.13+.16*uBlow&&fract(x*.31+h*7.)>.24)col=mix(col,uFoam,.62*(1.-blur));
  // White rings where the legs stand
  vec2 leg=abs(p)-vec2(12.,7.);float ring=length(leg);
  if(ring<1.9+.5*uH*.4+.45*sin(t*2.1+x*2.+z)+a*.6)col=mix(uFoam,uLight,step(.62,a));
  col*=1.-.2*home*(1.-.6*uRough);
  // Sunlight on the water: short broken strokes, brighter and closer together towards the sun
  float aside=0.;
  if(uSun+uGold>.01){vec2 at=uPath.w>.5?p:p-cameraPosition.xz;float u=dot(at,uPath.xy);aside=dot(at,vec2(-uPath.y,uPath.x))-uPath.z;
   if(uSun>.01&&(uPath.w>.5||u<0.)){
    float near=uPath.w>.5?clamp(.5-u/112.,0.,1.):clamp(-u/95.,0.,1.),wide=uPath.w>.5?mix(12.,5.,near):max(1.4,-u*.13);
    aside+=2.4*sin(u*.071+t*.11)+1.3*sin(u*.19-t*.17);
    for(int i=0;i<2;i++){float row=floor(u/.78+float(i)*.5),h1=fract(sin(row*12.9898+float(i)*7.7)*4375.85),h2=fract(sin(row*39.425+float(i)*3.1)*2371.13);
     float len=wide*(.05+.62*h1*h1)*(.75+.25*sin(t*(.5+h2)+h2*40.)),mid=(h2-.5)*wide*1.5*(1.-.4*near);
     if(abs(aside-mid)<len&&h1>.40-.28*near&&f+a*.07>-.10+.22*h2-.12*near)shine+=uGlint*uSun*(near>.62?1.05:near>.34?.72:.44);}
   }}
  // Floodlights under the rig: a soft glow in steps, with the legs going down through it
  vec3 look=uView.w>.5?uView.xyz:normalize(cameraPosition-vSea);vec2 lean=look.xz/max(.25,look.y);
  float pool=floor(clamp(exp(-.010*(x*x+z*z*1.7))*4.4+(a-.5)*.7+f*1.2,0.,4.))/4.;shine+=vec3(0.,.17,.17)*pool*uPool;
  if(d<34.)for(int i=0;i<4;i++){vec2 e=p-vec2(i<2?-12.:12.,i==0||i==2?-7.:7.);float k=clamp(dot(e,lean)/dot(lean,lean),0.,6.),w=length(e-lean*k);
   if(k>.35&&w<1.15+.2*sin(k*3.+t*2.)){float m=.62*(1.-k/6.);col=mix(col,vec3(.10,.10,.075),m);shine*=1.-m*.8;}}
  // The far water takes a little of the sky
  if(uView.w>.5){float back=floor(clamp(-dot(p,normalize(look.xz))/105.+.42,0.,1.)*6.+f*.8)/6.;col=mix(col*(1.-.24*max(0.,.5-back)),uFar,.5*max(0.,back-.34));}
  // Low sun: the water turned to it goes gold in steps, the hollows keep a cool shadow
  if(uGold>.01){float w=exp(-pow(aside/(uPath.w>.5?52.:max(30.,length(p-cameraPosition.xz)*.8)),2.));w=(.3+.7*w)*(.22+.78*smoothstep(-.16,.24,f+a*.05));w=floor(w*5.+.5)/5.*uGold;
   col=mix(col*mix(vec3(1.),vec3(.86,.78,1.12),uGold),col*vec3(4.1,1.5,.6)+vec3(.20,.066,.004),w);}
  col*=1.-.2*smoothstep(.55,1.5,sin(.059*x+.031*z-t*.045)+sin(.08*z-.023*x+t*.018));
  if(uDark>.02){
   vec3 see=uView.w>.5?uView.xyz:normalize(cameraPosition-vSea);vec2 way=normalize(see.xz+vec2(1e-4)),side=vec2(-way.y,way.x);float slope=length(see.xz)/max(.08,see.y);
   float chop=f*1.6+a*.5+.24*sin(dot(p,way)*1.9+t*1.7+sin(dot(p,side)*1.3+t))+.22*sin(dot(p,way)*.83-t*.9+float(int(x)/9));
   for(int i=0;i<7;i++){if(uLamp[i].w<.01)continue;
    vec2 e=p-uLamp[i].xz;float len=min(uLamp[i].y*slope,46.),u=dot(e,way)/max(4.,len),s=abs(dot(e,side)+1.5*sin(u*9.+t*1.3))/(1.5+uLamp[i].w*(1.1+u*1.6));
    float k=step(s,1.)*step(-.04,u)*step(u,1.5)*(1.-.5*u)*step(.12+.5*s+.16*u,chop);
    shine+=uGlow[i]*k*uDark;}
  }
  if(uAurora>.01){float b=sin(x*.05+z*.031+sin(z*.06+t*.13)*1.7+t*.05);float e=f+a*.16;shine+=(b>.6&&e>.19?vec3(.05,.40,.13):b>.3&&e>.25?vec3(.02,.24,.10):vec3(0.))*uAurora;}
  float down=0.;
  if(vWall>.5){ // the cut edge of the floating block
   float deep=height(vSea.xz)-vSea.y,c=fract(sin(floor((abs(x)>35.?z/.61:x/.8)+.5)*41.7)*91.3);
   col=deep<.45?uLight:deep<1.7+c*.7?uMid*1.15:deep<3.6+c*.9?mix(uMid,uDeep,.62):vSea.y>-6.9?uDeep*.86:vec3(.007,.022,.04);shine=vec3(0.);
  }
  bool under=!gl_FrontFacing&&vWall<.5;
  if(under){ // the surface seen from below
   float near=length(vSea.xz-cameraPosition.xz)/max(1.,vSea.y-cameraPosition.y);
   col=vec3(0.);shine=mix(uMid,uLight,step(.02,f+a*.12))*(1.-.72*uDark);if(near<1.25&&f+a*.2>-.02)shine=mix(uLight,uFoam,.55)*(1.-.75*uDark);if(near<1.25&&f>.2)shine=uFoam*(1.-.7*uDark);
   if(abs(x)<17.&&abs(z)<10.)shine*=vec3(.16,.24,.34);else if(abs(x)<18.8&&abs(z)<11.6)shine*=.55;shine+=vec3(0.,.4,.36)*exp(-.09*(x*x+z*z));}
  diffuseColor.rgb=max(col,0.);`)
  .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=shine;')
  // Water is marked in the picture, so its waves get no ink lines
  .replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.a=.9;')
 }
 const lines=(n,step,end,grow)=>{const a=[0];let v=0,s=step;while(v<n)a.push(v+=step);while(v<end)a.push(v+=s*=grow);return [...a.slice(1).reverse().map(q=>-q),...a]}
 function sheet(xs,zs,inside,skirt){
  const at=[],up=[],quad=(a,b,c,d,n)=>{for(const q of [a,b,c,a,c,d]){at.push(...q);up.push(...n)}}
  for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++){
   const x=xs[i],X=xs[i+1],z=zs[j],Z=zs[j+1];if(!inside((x+X)/2,(z+Z)/2))continue
   quad([x,0,z],[x,0,Z],[X,0,Z],[X,0,z],[0,1,0])
   if(!skirt)continue
   if(!inside((x+X)/2-(X-x),(z+Z)/2))quad([x,-8,z],[x,-8,Z],[x,0,Z],[x,0,z],[-1,0,0])
   if(!inside((x+X)/2+(X-x),(z+Z)/2))quad([X,-8,Z],[X,-8,z],[X,0,z],[X,0,Z],[1,0,0])
   if(!inside((x+X)/2,(z+Z)/2-(Z-z)))quad([X,-8,z],[x,-8,z],[x,0,z],[X,0,z],[0,0,-1])
   if(!inside((x+X)/2,(z+Z)/2+(Z-z)))quad([x,-8,Z],[X,-8,Z],[X,0,Z],[x,0,Z],[0,0,1])
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('normal',new T.Float32BufferAttribute(up,3));g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(at.length).fill(1),3))
  const m=new T.Mesh(g,water);m.frustumCulled=false;m.receiveShadow=true;return m
 }
 const open=sheet(lines(46,1.15,440,1.17),lines(34,1.05,440,1.17),()=>true,false)
 const block=sheet(lines(37,.8,0,1),lines(26,.61,0,1),(x,z)=>hypot(max(0,abs(x)-30),max(0,abs(z)-19))<=6.1,true)
 scene.add(open,block)

 // ---- Boxes
 const ink=new T.Color(),root=new T.Object3D(),part=new T.Object3D(),mx=new T.Matrix4()
 function batch(parent,material,n,name){
  const m=new T.InstancedMesh(geo,material,n)
  m.name=name;m.frustumCulled=false;m.count=0;m.setColorAt(0,ink);parent.add(m);return m
 }
 const fixtures=batch(land,steel,420,'Offshore field'),lights=batch(land,emit,120,'Navigation'),fauna=batch(wildlife,steel,1000,'Fauna'),drawnSoft=steel.clone(),swim=batch(wildlife,drawnSoft,900,'Swimming'),glow=batch(wildlife,emit,60,'Jellyfish')
 // Fish are marked like water, so the picture draws no ink around something this small
 drawnSoft.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*.22;').replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.a=.9;')}
 let target=fixtures,t,s,wind,night,angle
 function pose(x,y,z,yaw=0,pitch=0,roll=0,size=1){
  root.position.set(x,y,z);root.rotation.set(roll,-yaw,pitch,'YZX');root.scale.setScalar(size);root.updateMatrix()
 }
 function box(x,y,z,w,h,d,c,rz=0,rx=0,ry=0,m=target){
  if(m.count>=m.instanceMatrix.count)return
  part.position.set(x,y,z);part.scale.set(w,h,d);part.rotation.set(rx,ry,rz,'YXZ');part.updateMatrix()
  mx.multiplyMatrices(root.matrix,part.matrix);m.setMatrixAt(m.count,mx);m.setColorAt(m.count++,ink.setHex(c))
 }
 function light(x,y,z,w,c){box(x,y,z,w,w,w,c,0,0,0,lights)}

 // ---- The sea bed, sixteen metres down. Built once, shown when the camera is under water.
 const soft=(base,look)=>{const m=base.clone();m.onBeforeCompile=q=>{Object.assign(q.uniforms,{uTime:U.uTime,uSun:U.uSun})
  q.vertexShader='varying vec3 vAt,vUp;\n'+q.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  #ifdef USE_INSTANCING
  vAt=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;vUp=normalize(mat3(instanceMatrix)*normal);
  #else
  vAt=(modelMatrix*vec4(position,1.)).xyz;vUp=normal;
  #endif`)
  q.fragmentShader='varying vec3 vAt,vUp;uniform float uTime,uSun;\n'+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+look).replace('#include <emissivemap_fragment>',`
  totalEmissiveRadiance+=diffuseColor.rgb*(.16+.26*uSun);
  {vec2 p=floor(vAt.xz/.3)*.3+vAt.y*.5;float a=sin(p.x*.9+uTime*.6+sin(p.y*.8+uTime*.35)*1.5),b=sin(p.y*1.1-uTime*.5+sin(p.x*.7-uTime*.3)*1.6),patch_=sin(p.x*.13+uTime*.05)+sin(p.y*.17-p.x*.05);
  if(abs(a+b)<.13&&vUp.y>.3&&patch_>.1)totalEmissiveRadiance+=vec3(.08,.20,.18)*uSun*smoothstep(-19.,-2.,vAt.y);}`).replace('#include <opaque_fragment>','#include <opaque_fragment>\n'+(m.userData.inked?'':'gl_FragColor.a=.9;'))}
  m.customProgramCacheKey=()=>look+m.userData.inked;return m}
 const hill=(x,z)=>-15.25+.55*sin(x*.11+1)*cos(z*.09)+.22*sin(x*.27+z*.19)+max(0,hypot(x,z)-30)*.07
 {
  const beam=(a,b,w,c)=>{const v=new T.Vector3(...b).sub(new T.Vector3(...a)),l=v.length();root.position.set(0,0,0);root.rotation.set(0,0,0);root.scale.setScalar(1);root.updateMatrix()
   part.position.copy(v).multiplyScalar(.5).add(new T.Vector3(...a));part.scale.set(w,l,w);part.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());part.updateMatrix();target.setMatrixAt(target.count,part.matrix);target.setColorAt(target.count++,ink.setHex(c))}
  // Sand: three close tones that drift into each other, fine ripples in some places, a few dark grains
  const sand=new T.PlaneGeometry(150,150,74,74);sand.rotateX(-PI/2);const at=sand.attributes.position;for(let i=0;i<at.count;i++)at.setY(i,hill(at.getX(i),at.getZ(i)));sand.computeVertexNormals()
  const floorMesh=new T.Mesh(sand,soft(steel,`{vec2 p=floor(vAt.xz/.2)*.2;float n=sin(p.x*.19+sin(p.y*.15)*1.7)+sin(p.y*.23-p.x*.09+1.),g=length(fwidth(vAt.xz));
   vec3 c=n>.75?vec3(.56,.47,.29):n>-.5?vec3(.48,.41,.26):vec3(.40,.36,.25);
   float r=sin(dot(p,vec2(.62,1.))*2.9+sin(p.x*.41)*1.1+sin(p.y*.23+p.x*.11)*1.5),where=sin(p.x*.12-1.)+sin(p.y*.16+p.x*.05);
   if(g<.34&&where>-.35){if(r>.70)c*=.84;else if(r<-.80)c*=1.12;}
   if(g<.16&&fract(sin(dot(floor(vAt.xz/.14),vec2(12.9898,78.233)))*4375.85)>.988)c*=.68;
   diffuseColor.rgb=c;}`));floorMesh.frustumCulled=false;bed.add(floorMesh)
  // Steel under water: dull blue, with blotches where a thin film has grown
  const plates=steel.clone();plates.userData.inked=true
  const frame=batch(bed,soft(plates,`{vec3 w=floor(vAt/.22)*.22;float b=sin(w.x*1.9+w.y*1.3+sin(w.z*2.3)*1.2)+sin(w.z*1.7-w.y*2.1+sin(w.x*1.3));if(b>1.05)diffuseColor.rgb*=vec3(.80,.93,.96);else if(b<-1.15)diffuseColor.rgb*=1.22;}`),700,'Under water'),grown=batch(bed,soft(steel,''),2600,'Growth')
  target=frame;pose(0,0,0)
  for(const i of [-1,1])for(const j of [-1,1]){
   const x=12*i,z=7*j
   box(x,-7,z,2.22,16,2.23,0x3a6a7c);for(const y of [-4.6,-9.2])box(x,y,z,2.5,.4,2.5,0x2c5668)
   box(x,-15,z,4.4,1.3,4.4,0x35586a);box(x,-14.2,z,3,.7,3,0xb08a35)
   for(let y=0;y>-13;y-=6.5){beam([x,y-6.5,z],[-x,y,z],.36,0x43717f);beam([x,y-6.5,z],[x,y,-z],.36,0x43717f)}
   beam([x,-6.4,z],[-x,-6.4,z],.42,0x3a6675);beam([x,-6.4,z],[x,-6.4,-z],.42,0x3a6675);beam([x,-12.9,z],[-x,-12.9,z],.42,0x3a6675)
  }
  // The well under the drill, with its yellow frame, and the pipe that comes down to it
  box(0,-2,-3.8,.8,27,.8,G);for(let y=-1.4;y>-11;y-=2.8)box(0,y,-3.8,1.15,.4,1.15,O)
  box(0,-15,-3.8,5.4,1,5.4,0x35586a);for(const i of [-1,1])for(const j of [-1,1])box(i*1.9,-12.6,-3.8+j*1.9,.3,4.3,.3,Y)
  for(const y of [-14.1,-12.6,-11.2])box(0,y,-3.8,1.9,1,1.9,y===-12.6?R:0x4d7686);for(const i of [-1,1])for(const y of [-10.6,-13]){box(0,y,-3.8+i*1.9,4.1,.26,.26,Y);box(i*1.9,y,-3.8,.26,.26,4.1,Y)}
  for(const i of [-1,1]){box(i*1.25,-12.6,-3.8,.7,.6,.6,W);box(i*1.7,-12.6,-3.8,.24,.8,.24,D);box(0,-12.6,-3.8+i*1.25,.6,.6,.7,W)}
  // One pipeline, half under the sand, with its clamps, then the cable and the sensor
  const line=x=>10.4+sin(x*.05)*2.4;for(let x=-60;x<60;x+=2.4){const z=line(x),y=hill(x,z)+.12,turn=-Math.atan(.12*cos(x*.05));box(x,y,z,2.46,.7,.7,0xa8813a,0,0,turn);if(!(Math.round(x/2.4)%5))box(x,y+.03,z,.4,1,1,0x3c6676,0,0,turn)}
  for(let i=0;i<44;i++){const x=-3-i*.9,z=2.6+sin(i*.4)*1.6;box(x,hill(x,z)+.08,z,1,.2,.24,i%6===0?Y:0x1b2f3d)}
  box(9,-15,-10,2,.6,2,0x35586a);box(9,-13.7,-10,.3,2.4,.3,G);box(9,-12.3,-10,1,.8,1,W);box(9,-11.7,-10,.5,.4,.5,R)
  // The sonar contact: an old anchor, and a wreck further out
  pose(-14.5,-14.6,13,.6,.3);box(0,0,0,3.4,.4,.4,0x7a4a34);box(1.7,0,0,.4,.4,2.6,0x7a4a34);box(1.4,0,1.3,.9,.34,.34,0x8a5a3c);box(1.4,0,-1.3,.9,.34,.34,0x8a5a3c);box(-1.7,0,0,.4,1.4,.4,0x5f3a2c)
  pose(25,-14.6,-20,.7,.1,.24);for(let i=0;i<9;i++)for(const j of [-1,1]){const w=2.4*(1-(i/9-.4)**2*1.6);box(i*1.7-7,1.4,j*w,.36,3.4-(i%3)*.7,.36,0x5d5148,0,j*.25)}box(0,0,0,15,.5,.9,0x4e453f);for(let i=0;i<5;i++)box(i*2.6-6,.6,1.6,2.4,.3,1.4,0x6a5a4c)
  // What grows here comes in patches, with bare steel or sand between them
  target=grown;pose(0,0,0)
  const spread=s=>(random()+random()+random()-1.5)*s
  const stuck=(x,z,face,u,y,out,wide,high,deep,c,tilt=0)=>{const s=face%2?1:-1,q=s*(1.11+out);face<2?box(x+q,y,z+u,deep,high,wide,c,0,tilt):box(x+u,y,z+q,wide,high,deep,c,tilt)}
  const kinds=[[0xff8f7a,0xffc2a0],[0xf4ecd4,0xffffff],[0xf58a2c,0xffc451]]
  for(const i of [-1,1])for(const j of [-1,1])for(let face=0;face<4;face++){
   const x=12*i,z=7*j,seed=(i+1)*2+(j+1)+face
   for(let k=0;k<46;k++){const u=spread(1.15),y=-1.5+spread(2.2);if(abs(u)>1.05||y>-.1)continue;const w=.2+random()*.2;stuck(x,z,face,u,y,.06,w,w*1.5,.24,random()<.12?0x6f86ad:random()<.5?0x1b2b49:0x2b3f66,spread(.7))}
   for(let k=0;k<9;k++){const u=spread(1.2),h=.7+random()*1.3;stuck(x,z,face,abs(u)>1?0:u,-.5-h/2-random()*.6,.2,.15,h,.1,random()<.5?0x2f7a4a:0x47935a,spread(.3))}
   // One patch of anemones on most faces, soft coral lower down on some
   if(seed%4!==3){const c=kinds[seed%3],U0=spread(.7),Y0=-6-((seed*37)%5)*.9;for(let k=0;k<8;k++){const u=U0+spread(.9),y=Y0+spread(1.7),s=.55+random()*.6;if(abs(u)>1)continue;stuck(x,z,face,u,y,.14*s,.2*s,.2*s,.4*s,c[0]);stuck(x,z,face,u,y,.36*s,.52*s,.52*s,.12*s,c[0]);stuck(x,z,face,u,y,.44*s,.3*s,.3*s,.1*s,c[1])}}
   if(seed%3===1){const Y0=-12-((seed*23)%3)*.6;for(let k=0;k<9;k++){const u=spread(1.5),y=Y0+spread(1),h=.35+random()*.55;if(abs(u)>1)continue;for(let n=-1;n<2;n++)stuck(x,z,face,u+n*.13,y+h/2+(n?0:.12),.2+.06*n,.12,h,.13,seed%2?0xffa36a:0xf1e6cf,n*.35)}}
  }
  // Stones in groups, starfish, sea pens
  for(let g=0;g<17;g++){const a=g*2.4,R=7+g*2.05,cx=cos(a)*R,cz=sin(a)*R*.86;for(let k=0;k<5;k++){const x=cx+spread(3.6),z=cz+spread(3.2),w=.35+random()*random()*1.7,y=hill(x,z),turn=random()*3,c=random()<.5?0x566a70:0x6b7d7e;pose(x,y,z,turn);box(0,w*.16,0,w,w*.52,w*.78,c,spread(.3));box(w*.1,w*.42,0,w*.66,w*.26,w*.5,0x82938f,spread(.3));if(k===0&&g%2)for(let n=0;n<4;n++){box(spread(w),w*.55,spread(w*.6),.1,.5,.1,kinds[g%3][0],spread(.8))}}}
  for(let g=0;g<11;g++){const a=g*1.9+.6,R=5+g*1.9,x=cos(a)*R,z=sin(a)*R,y=hill(x,z)+.06,s=.5+random()*.3;for(let n=0;n<5;n++){const q=n/5*tau+g;pose(x+cos(q)*s*.42,y,z+sin(q)*s*.42,q);box(0,0,0,s*.86,.1,s*.26,g%3?0xf07a3a:0xd9587a)}}
  for(const m of [frame,grown])m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
 }

 // ---- What sails and stands around the rig
 function ship(x,z,a,n){
  let l=n===1?23:n===2?9:n===3?6:13
  pose(x,wave(x,z)*.3,z,a,.032*sin(t+n),.05*cos(t*.8+n))
  box(0,.47,0,l,1.65,3.5,n===1?0x883e37:n===2?A:B)
  box(.15,1.32,0,l-.5,.39,3.65,D)
  box(l*.5,.88,0,1,1,2.4,M)
  let q=-l*.28
  if(n===3){
   box(0,4,0,.22,7,.22,G)
   for(let i=0;i<5;i++)box(-1.35+i*.26,2.2+i*1.13,0,2.65-i*.49,1.1,.21,W)
  }else{
   box(q,2.6,0,3.3,2.2,3.1,W);box(q+.4,3.61,0,3.3,.72,3.4,D)
   box(q+.4,4.14,0,3.6,.34,3.6,F);box(q,5.3,0,.29,2.3,.29,G)
   box(q-1.7,3.71,0,.84,2.38,.8,n?K:O)
   if(n===1)for(let j=0;j<5;j++)box(-3+j*2.8,1.86,0,2.4,.64,3,G)
   else if(n===2)for(let j=-1;j<=1;j+=2)box(2,3,j*1.25,.3,3.5,.35,Y,-.42)
   else box(2.4,2,0,3.6,1,2.4,Y)
  }
  if(night>.2){light(q,6.5,0,.52,W);light(l*.4,2,0,.48,F);light(q,3.6,-1.85,.48,R);light(q,3.6,1.85,.48,0x27ed94)}
 }
 function field(){
  target=fixtures
  if(s.fog<.7){
   // The neighbour, far off behind the helideck
   pose(-138,0,-116,.28)
   for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2){
    box(i*6,4,j*4,1.18,13,1.18,D);box(i*6,7,j*4,.6,9,.5,Y,0,j*.75)
   }
   for(let j=-1;j<=1;j+=2){
    box(0,6,4*j,.58,14,.56,Y,1.03*j)
    box(0,9,4*j,14,.66,.7,D)
   }
   box(0,10,0,18,2,12,B);box(-4,13,0,7,4,9,G);box(3,12,0,5,2,8,Y)
   box(-4,13,0,7.2,.96,9.2,D);box(-4,15.4,0,8,.6,9.5,F)
   box(5,15,2,.68,8,.7,Y);box(7,17,2,10,.55,.56,Y,.41)
   for(let j=-1;j<=1;j+=2)box(1+j*1.4,17,0,.63,12,.75,D,j*.16)
   for(let i=0;i<5;i++)box(1,13+i*2.25,0,4.5-i*.8,.45,.72,M)
   box(9,15,0,.85,11,.9,D,-.34);box(11,21,0,1.32,2.4+.76*sin(t*9.4),1.3,O,0,0,0,lights)
   light(11,20,0,1.1,Y)
   if(night>.2)for(let i=0;i<6;i++)light(i*1.9-7,13.4,4.6,.54,W)
   for(let i=0;i<14;i++){
    let row=i%3,x=63+17*(i%5)+row*3,z=-117-row*22+5*sin(i*4)
    pose(x,0,z,angle);box(0,8,0,.84,19,.84,G);box(0,17,0,2.6,1,1,W)
    for(let b=0;b<3;b++){
     const v=t*min(1.34,wind*.054)*(1+.03*sin(i))+i*7+b*tau/3
     box(1.5,17+3.6*cos(v),3.6*sin(v),.49,7.2,.6,F,0,v)
    }
    if(night>.16+row*.22&&t%3<.46&&!s.still)light(0,17.8,0,.78,R)
   }
   ship(104,-72,angle+.1*sin(t*.12),0)
   ship(182-t*.62%364,-82,PI,1)
   if(wind<20)ship(-182+t*.85%364,86,0,2)
   if(wind<12)ship(117,165-t%330,-PI/2,3)
   if(s.rain<.2){
    pose(-159,0,127,.44)
    for(let j=0;j<15;j++){
     let h=2+sin(j*.7)+cos(j*1.7)*.58
     box(j*5-35,h/2-1,0,5.1,h+2,7,0x91aaba)
     if(s.snow>.1)box(j*5-35,h+.2,0,5,.31,7,F)
    }
    box(0,4,0,1.35,6,1.35,F);box(0,7,0,1.65,1,1.65,D)
    if(t%12<.65&&!s.still)light(0,7.8,0,1.22,W)
   }
  }
  for(let i=0;i<4;i++){
   let x=i<2?-46:46,z=i%2?7:-9
   pose(x,wave(x,z),z,0,(wave(x+1,z)-wave(x-1,z))*.28,.16*sin(t+i))
   box(0,.28,0,1.45,.84,1.45,Y);box(0,1.41,0,.49,1.65,.49,Y);box(0,2.3,0,.78,.37,.78,K)
   if(t%(2.3+i*.91)<.37||s.still)light(0,2.69,0,.58,Y)
  }
 }
 // Wing bones are chained in the local YZ plane. Sweep closes at the wrist.
 function bird(kind,phase,fold,dive=0,brake=0){
  const g=kind===0,ful=kind===2,c=ful?G:F
  box(0,0,0,.89,.37,.39,c)
  box(.34,.07,0,g?.5:.32,.34,.32,c)
  box(g?.59:.44,.18,0,.34,.32,.33,g?0xffdd92:W)
  box(g?.89:.68,.14,0,g?.39:.21,.106,.14,g?M:Y)
  box(g?.665:.51,.21,0,.078,.076,.345,K)
  box(-.54,.04,0,.39,.098,.25+.46*brake,c,-.13)
  for(let j=-1;j<=1;j+=2){
   if(fold>.96){box(-.175,.09,j*.2,.69,.21,.09,g?W:M);box(-.54,.06,j*.18,.27,.14,.11,K);continue}
   let beat=ful?0:sin(phase),y=.08,z=.14,x=.09
   for(let l=0;l<3;l++){
    let a=(ful?.04:.13+beat*.57-l*.11+sin(phase-l*.63)*.24+brake*.49)*(1-fold)
    let sweep=fold*1.43+(1-fold)*(l===0?-.18:l===1?.09:.37)
    let len=(l===2?.63:.5)*(1-.44*fold),dx=-sin(sweep)*len,dy=sin(a)*cos(sweep)*len,dz=cos(a)*cos(sweep)*len
    box(x+dx/2,y+dy/2,j*(z+dz/2),l===2?.22:.35,.115,len+.044,l===2?K:g?F:M,0,-j*a,-j*sweep)
    x+=dx;y+=dy;z+=dz
   }
  }
  if(brake>.1&&!dive)box(-.08,-.22,0,.14,.24,.23,K)
 }
 function splash(x,z,v,n=5){
  for(let i=0;i<n;i++){
   let a=i*2.4,r=v*(.65+i*.12)
   pose(x+cos(a)*r,wave(x,z)+sin(PI*v)*(.32+i*.085),z+sin(a)*r,a)
   box(0,0,0,.34,.17,.22,F)
  }
 }
 let start=-100,last='',flare=0,alarm=-20
 const lift=new Float64Array(3).fill(-1)
 // House rule: at most four birds in view. Three gannets, or one fulmar on its own in a gale.
 function birds(){
  const gale=wind>32,rest=s.still||gale||s.dark>.54||s.rain>.42||s.thunder||s.fog>.72
  const he=s.heli,scare=he&&he.y<44&&he.x*he.x+he.z*he.z<1300
  if(s.flare>1.6&&flare<=1.6)alarm=t
  flare=s.flare
  if(!gale)for(let i=0;i<3;i++){
   let j=i%2?1:-1,px=-8+4*floor(i/2),pz=j*7.9,phase=t*5.8+i*4,fly=!rest
   let f=lift[i]=s.still?0:lift[i]<0?+fly:clamp(lift[i]+(fly?1:-1)*s.dt*.48),base=8.49
   if(f===0){pose(px,base,pz,j*1.57+.19*sin(phase*.1),0,0,1);bird(0,0,1,0,1);continue}
   let a=t*.186+i*.34,r=s.extended?35:27,deep=s.extended?7:4,x=r*sin(a),z=j*(s.extended?32:19)+deep*cos(a),y,yaw=atan2(-deep*sin(a),r*cos(a)),pitch=0,bank=.29*sin(a),fold=0
   let age=t-start,feeding=last==='Gannets'&&age<20,v=feeding?(age+i*.71)%9:(t+i*5)%37
   let dive=smooth((v-4)/1.04),rise=smooth((v-5.6)/1.05),h=wave(x,z)
   y=h+3.6+1.1*cos(a*4)
   if(v<9){
    let up=smooth((v-1)/3)
    y+=(19-y)*up*(1-rise);y+=(h-.65-y)*dive*(1-rise)
    pitch=.76*sin(up*PI)-1.48*smooth((v-3.69)/.61)*(1-rise)+.46*sin(rise*PI)
    fold=smooth((v-3.8)/.49)*(1-rise);bank+=.24*sin(phase*3)*sin(rise*PI)
    if(v>4.87&&v<5.58)splash(x,z,(v-4.87)/.71)
   }
   if(scare&&abs(he.x-x)<14&&abs(he.z-z)<14){
    z+=j*6*smooth((14-abs(he.z-z))/7)
    y=min(y,he.y-6>3?he.y-6:3)
   }
   if(t-alarm<6)z+=j*5*sin(PI*clamp((t-alarm)/6))
   let u=smooth(f),out=smooth(f*2),across=smooth((f-.28)/.72)
   x=px+(x-px)*across;z=pz+(z-pz)*out;y=base+(y-base)*across+1.36*sin(PI*u)
   if(f<.88){
    let approach=atan2(z-pz,x-px)+(fly?0:PI)
    yaw=approach+atan2(sin(yaw-approach),cos(yaw-approach))*smooth((f-.55)/.33)
   }
   for(const b of s.ships){const dist=max(abs(x-b.x),abs(z-b.z));if(dist<15&&f>.85)y=max(y,16*smooth((15-dist)/5))}
   pose(x,y,z,yaw,pitch,bank,1);bird(0,phase,max(fold,1-smooth(f*4)),fold>.5,1-u)
  }
  else if(!s.still){
   let a=t*.38,x=28*sin(a),z=21*cos(a)
   pose(x,wave(x,z)+2.8,z,atan2(-21*sin(a),28*cos(a)),.04,.54*sin(a*3),.74);bird(2,0,0)
  }
 }
 function seal(x,y,z,a,p){
  pose(x,y,z,a,p,.21*sin(t*2))
  box(0,0,0,1.19,.61,.69,M);box(.58,.07,0,.61,.52,.53,G)
  box(.92,.06,0,.23,.21,.39,W);box(1.03,.13,0,.11,.1,.16,K);box(.69,.18,0,.09,.09,.54,K)
  for(let j=-1;j<=1;j+=2){box(.14,-.18,j*.4,.55,.14,.23,B,.24,j*.4);box(-.76,0,j*.17,.44,.16,.25,B,0,0,j*.32)}
 }
 function cetacean(small,v){
  box(0,0,0,1.26,.52,.51,small?D:B);box(.24,-.135,0,1.18,.24,.53,G)
  box(.69,.01,0,.42,.38,.43,M,-.22)
  if(!small)box(.97,-.11,0,.38,.13,.24,G)
  box(.75,.06,0,.085,.079,.45,K);box(-.14,.36,0,.25,.32,.11,D,.48)
  box(-.78,.05*sin(v),0,.54,.27,.24,B,-.24*sin(v))
  for(let j=-1;j<=1;j+=2){box(-1.06,.13*sin(v),j*.19,.22,.104,.44,M,0,0,j*.43);box(.26,-.24,j*.32,.44,.11,.24,B,.44,0,j*.53)}
 }
 function surface(){
  for(let i=0;i<2;i++){
   let j=i?1:-1,a=(t+12*i)%23,p=(last==='Seals'?0:1)*smooth((a-11)/2)*(1-smooth((a-18)/3)),x=j*(9-3*p),z=10+j
   if(!s.thunder)seal(x,wave(x,z)-.52-p,z,-1.57+j*.31,1.34-p*1.68)
  }
  let b=s.ships[0],small=last==='Harbour porpoises',age=t-start,bow=b&&b.moving&&abs(abs(b.x)-23)<5
  if(last==='Dolphins'||small||bow){
   for(let i=0;i<(small?3:4);i++){
    let v=(t*.42+i*.29)%1,q=(v-.5)*2,x=-32+((t*5+i*3.7)%64),z=-12.4-i*.73,yaw=0
    if(bow&&!small){
     let dir=Math.sign(b.vz)
     x=b.x+(i%2?1:-1)*(2+i*.72);z=b.z+dir*(13+i*1.34+sin(t+i));yaw=dir*PI/2
     if(!s.extended&&abs(z)>24)continue
    }
    let avoid=0
    for(let k=0;k<s.ships.length;k++){
     if(k===0&&yaw!==0)continue
     avoid=max(avoid,smooth((13-max(abs(s.ships[k].x-x),abs(s.ships[k].z-z)))/4))
    }
    let y=wave(x,z)-avoid*3+(small?.42:1.34)-(small?1.44:3.1)*q*q
    if(!avoid&&!s.still&&v>.82&&v<.99)splash(x,z,(v-.82)/.17)
    pose(x,y,z,yaw,s.still?0:-atan2(q*5,5),0,small?.76:1);cetacean(small,t*7+i)
   }
  }
  if(last==='Minke whale'&&age<19){
   if(s.still)age=9
   let x=-27+age*2.84,z=s.extended?29:22.6,y=wave(x,z)-.95+1.09*sin(age*PI/19)
   pose(x,y,z,0,.13*cos(age*.19))
   box(0,0,0,5.65,1.29,1.51,D);box(.37,.57,0,3.86,.46,1.25,B)
   box(3,-.05,0,2,1,1.19,B,-.14);box(-3.23,-.15,0,1.53,.86,.81,D,.26)
   box(-1.84,.93,0,.47,.82,.23,D,.43);box(-2.11,1.28,0,.41,.21,.2,D)
   for(let j=-1;j<=1;j+=2)box(.84,-.45,j*.89,1.6,.27,.59,W,0,0,j*.51)
   if(age>4&&age<6)for(let i=0;i<8;i++)box(1.7-i*.12,.8+sin((age-4)*1.57)*i*.27,sin(i)*.23,.34,.37,.31,F)
  }
 }
 // One fish, nose along +X: a deep front, a slim back half, dark above, pale below, a forked tail that beats.
 function fish(x,y,z,yaw,pitch,roll,size,beat,side,back,belly,big){
  pose(x,y,z,yaw,pitch,roll,size);const m=swim,w=.13*sin(beat)
  box(.16,0,0,.5,.32,.17,side,0,0,0,m);box(.47,-.01,0,.2,.2,.13,side,0,0,0,m);box(-.2,0,w*.2,.36,.22,.12,side,0,0,w,m)
  box(.12,.14,0,.6,.15,.18,back,0,0,0,m);box(-.2,.09,w*.2,.36,.12,.13,back,0,0,w,m);box(.46,.08,0,.18,.08,.14,back,0,0,0,m);box(.14,-.16,0,.54,.09,.12,belly,0,0,0,m)
  for(const s of [-1,1])box(-.47,s*(big?.08:.1),w*1.2,big?.2:.25,.08,.05,back,-s*.62,0,w*2.2,m)
  if(big){for(let i=0;i<3;i++)box(.2-i*.24,.24-i*.03,0,.16,.07,.04,back,-.3,0,0,m);box(.5,.05,0,.06,.06,.16,K,0,0,0,m);for(const s of [-1,1])box(.2,-.08,s*.13,.22,.06,.14,side,0,s*.5,0,m)}
 }
 // Schools: everyone swims the same line a moment apart, so the turn runs through them
 const schools=[{n:30,rx:13,rz:15.5,y:-7,v:.13,at:.5,size:1.05,side:0xbfe3e2,back:0x1c4674,belly:0xf4fbf4},{n:20,rx:20,rz:16,y:-9.4,v:-.1,at:2.6,size:1.15,side:0xa9d2d6,back:0x1f5560,belly:0xe9f6ee},{n:7,rx:7.5,rz:8.5,y:-11.4,v:.085,at:4.1,size:1.75,side:0x8ea79a,back:0x33504a,belly:0xe8e6cf}]
 const places=Array.from({length:30},(_,i)=>{const r=Math.sqrt((i+.5)/30),a=i*2.4;return [(random()-.5)*9*(1.2-r*.5),sin(a)*r*1.9,cos(a)*r*2.4]})
 function underwater(){
  const r=s.rov
  for(const g of schools)for(let i=0;i<g.n;i++){
   const [ahead,up,out]=places[i],dir=Math.sign(g.v),a=g.at+t*g.v+dir*ahead/g.rx,bend=1+.16*sin(a*3+g.at),cx=cos(a)*(g.rx*bend+out),cz=sin(a)*(g.rz*bend+out)
   const b=a+dir*.05,bd=1+.16*sin(b*3+g.at),yaw=atan2(sin(b)*(g.rz*bd+out)-cz,cos(b)*(g.rx*bd+out)-cx)
   let x=cx,z=cz,y=g.y+up+1.1*sin(a*2);const d=hypot(x-r.x,y-r.y,z-r.z);if(d<6){const k=(6-d)/max(1,d);x+=(x-r.x)*k;z+=(z-r.z)*k;y-=k*1.2}
   if(hypot(x-s.eye.x,y-s.eye.y,z-s.eye.z)<7)continue
   fish(x,max(-13.6,y),z,yaw,dir*.16*cos(a*2),.5*sin(a*3+g.at),g.size*(.9+.2*(i%5)/4),t*9+i*1.7,g.side,g.back,g.belly,g.size>1.5)
  }
  // Two cod near the bottom that take their time
  for(let j=0;j<2;j++){const v=-t*.07+j*3.1,R=11+j*4,x=R*cos(v),z=R*.7*sin(v),y=-13.1+j*.9+.4*sin(v*3);if(hypot(x-r.x,y-r.y,z-r.z)>3.4)fish(x,y,z,atan2(-R*.7*cos(v),R*sin(v)),0,0,2.5,t*3+j,0x9a8653,0x5f5434,0xefe6cc,true)}
  // A lobster on the foot of a leg
  pose(9.6,hill(9.6,10)+.3,10,.6,.12);box(0,0,0,.9,.4,.4,0xd9582c,0,0,0,swim);box(-.7,0,0,.7,.3,.32,R,0,0,0,swim)
  for(let j=-1;j<=1;j+=2){for(let i=0;i<4;i++)box(i*.22-.3,-.2,j*.34,.1,.1,.5,O,0,j*.5,0,swim);box(.75,.1,j*.42,.6,.26,.3,R,.2+.12*sin(t*2+j),0,0,swim)}
  for(let i=0;i<2;i++){
   const v=t*1.3+i*5,w=1+.2*sin(v),x=-17+i*33+sin(t*.1+i)*2,z=i?-9:8,y=-4.6-i*1.6+.8*sin(v*.31)
   pose(x,y,z);box(0,0,0,w,.42,w,0xb7a3e0,0,0,0,swim);box(0,.3,0,w*.66,.2,w*.66,0x9fe0dc,0,0,0,glow)
   for(let j=-1;j<2;j++)box(j*.28,-.8,0,.12,1.2+.2*cos(v+j),.16,0x8f82b4,.21*sin(v+j),0,0,swim)
  }
  // Now and then a seal crosses, rolls once and is gone
  const age=(t+34)%52;if(age<16){const k=age/16,x=26-52*k,z=9-7*sin(k*3),y=-5.4-2.2*sin(k*PI),yaw=atan2(-21*cos(k*3),-52),roll=smooth((k-.4)/.25)*tau,beat=sin(t*4)
   pose(x,y,z,yaw,.1*cos(k*PI),roll,1.7);box(0,0,0,1.3,.66,.66,0x6f8794,0,0,0,swim);box(.1,-.26,0,1.2,.26,.5,0xc3cfcd,0,0,0,swim);box(-.86,0,beat*.05,.6,.44,.44,0x6f8794,0,0,beat*.12,swim);box(.84,.06,0,.5,.46,.46,0x7f96a1,0,0,0,swim);box(1.14,.0,0,.2,.24,.3,0xc3cfcd,0,0,0,swim);box(1.02,.16,0,.1,.1,.5,K,0,0,0,swim)
   for(const j of [-1,1]){box(.28,-.22,j*.5,.3,.1,.52,0x4f6673,0,j*.4,j*.5,swim);box(-1.3,0,beat*.12+j*.16,.5,.12,.22,0x4f6673,0,0,j*.3+beat*.3,swim)}}
 }
 function finish(m){m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}
 function update(state){
  s=state;t=s.still?0:s.t;night=max(s.dark,s.dusk);wind=abs(s.wind);angle=s.wind<0?PI:0
  if(s.still){start=0;alarm=-20}
  if(last!==s.sighting){last=s.sighting;start=t}
  open.visible=s.extended||s.subsea;block.visible=!open.visible;bed.visible=s.subsea
  land.visible=s.extended&&!s.subsea
  if(land.visible){fixtures.count=lights.count=0;field();finish(fixtures);finish(lights)}
  fauna.count=glow.count=swim.count=0;target=fauna;swim.visible=s.subsea
  if(s.subsea){underwater();finish(swim)}
  else{birds();surface()}
  finish(fauna);finish(glow)
 }
 scene.add(land,wildlife,bed)
 // The first school crosses in front of whoever has just come down
 const meet=now=>schools[0].at=.62-now*schools[0].v
 return {U,land,bed,update,block,open,meet}
}
