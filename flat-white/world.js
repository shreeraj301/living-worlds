// Flat White, the cafe in a coffee cup. It is the row that leads to buymeacoffee.com, so it has no page of its own:
// it only draws the picture on the home page, with the same pixel shader as Crosswind.
const T=await import('three');
const rest=()=>new Promise(r=>setTimeout(r)); // a pause between two steps, so the home page can answer the mouse
await rest();
const {PI,sin,cos,min,max,hypot,atan2}=Math,clamp=(n,l=0,h=1)=>min(h,max(l,n)),mix=(a,b,u)=>a+(b-a)*u,ease=u=>u*u*(3-2*u),V=T.Vector3,C=T.Color;
const cvs=document.getElementById('sky'),stage=document.getElementById('stage'),gl=new T.WebGLRenderer({canvas:cvs,antialias:true,powerPreference:'high-performance'});
await rest();
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;
const scene=new T.Scene,cam=new T.OrthographicCamera(-110,110,70,-70,1,850),sun=new T.DirectionalLight(0xfff1d6,2.05),air=new T.HemisphereLight(0xe3f3ff,0xffdfca,1.8);
scene.add(sun,air);sun.position.set(-34,140,112);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-125,right:125,top:107,bottom:-107,near:1,far:370});sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.00016;sun.shadow.normalBias=.095;
// Small blocks are collected per group and drawn together
const unit=new T.BoxGeometry,mat=new T.MeshLambertMaterial,lit=new T.MeshBasicMaterial,tmp=new T.Object3D,batches=new Map;
function group(parent=scene,x=0,y=0,z=0){const o=new T.Group;parent.add(o);o.position.set(x,y,z);return o}
function box(p,x,y,z,w,h,d,color,m=mat,ry=0,rz=0){
 if(!batches.has(p))batches.set(p,new Map);const set=batches.get(p);if(!set.has(m))set.set(m,[]);
 tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(0,ry,rz,'YXZ');tmp.updateMatrix();set.get(m).push([tmp.matrix.clone(),new C(color)])}
function bake(){for(const [p,ms] of batches)for(const [m,a] of ms){const b=new T.InstancedMesh(unit,m,a.length);a.forEach(([mx,c],i)=>{b.setMatrixAt(i,mx);b.setColorAt(i,c)});b.castShadow=m===mat;b.receiveShadow=m===mat;p.add(b)}batches.clear()}
function person(c,hat,p){const g=group(p);box(g,0,1.34,0,1.16,1.31,.83,c);box(g,0,2.39,0,.91,.93,.91,0xf7b58d);box(g,0,2.84,-.06,1,.43,1.1,hat);for(const i of [-1,1])box(g,i*.32,.47,0,.42,.94,.59,0x263446);return g}

const root=group();root.scale.setScalar(1.92);root.position.set(4,-16,0);
const M=c=>new T.MeshLambertMaterial({color:c}),cream=M(0xfffae6),shade=M(0xf1dcb0),red=M(0xe8452f),brown=M(0x8a4a26),foam=M(0xd9925a),dark=M(0x3a2222),gold=M(0xffbe21),steel=M(0xb9c7d6),wood=M(0xc07a42),biscuit=M(0xe39a4c),glow=new T.MeshBasicMaterial({color:0xffd97a}),teal=M(0x1fa3b5);
const add=(geo,m,x=0,y=0,z=0,p=root)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const lathe=(pts,m,n=64,p=root)=>add(new T.LatheGeometry(pts.map(a=>new T.Vector2(...a)),n),m,0,0,0,p);
const cyl=(r,q,h,n=48)=>new T.CylinderGeometry(r,q,h,n);
const B=(x,y,z,w,h,d,c,ry=0,rz=0,m=mat)=>box(root,x,y,z,w,h,d,c,m,ry,rz);
// the saucer
lathe([[0,-9],[17,-9],[18,-7.5],[30,-4],[44,2.2],[46,3.4],[45.2,4],[43,3.4],[30,.2],[0,0]],cream,96);
lathe([[42.2,3.05],[44.3,3.75],[44.1,3.95],[41.8,3.2]],red,96);lathe([[30.6,-3.95],[32.6,-3.2],[32.4,-3.5],[30.4,-4.2]],red,96);
// the cup
const cup=group(root,-5,0,-6);
lathe([[0,.2],[13,.2],[13.6,1.6],[12.6,2.6],[15.6,7],[19,14],[20.8,21],[21.3,27],[20.3,27.2],[19.6,24],[19.2,21]],cream,72,cup);
lathe([[20.45,18.6],[21,21],[21.32,23.2],[21.0,23.3],[20.6,21]],red,72,cup);
const liquid=add(cyl(19.7,19.7,.6,64),brown,0,24.3,0,cup);add(cyl(18.2,18.2,.3,64),foam,0,24.62,0,cup);
// a heart in the milk, in squares
const heart=group(cup,-1.5,0,2.6);heart.rotation.y=.62;['.##...##.','####.####','#########','#########','.#######.','..#####..','...###...','....#....'].forEach((r,j)=>[...r].forEach((c,i)=>{if(c==='#')box(heart,(i-4)*2.2,24.95,(j-3.6)*2.6,2.22,.34,2.62,0xfffcdf)}));
// the handle
const h=add(new T.TorusGeometry(8,2.2,12,40,PI*1.25),cream,21.2,14.6,0,cup);h.rotation.set(0,0,-PI*.62);h.scale.set(1,1,1.1);
await rest();
// the front: a door, two windows, an awning and a sign. It looks at +z and a little to the right
const at=(a,r)=>[sin(a)*r,cos(a)*r],front=(a,r,f)=>{const g=group(cup,sin(a)*r,0,cos(a)*r);g.rotation.y=a;f(g)};
front(.2,14.4,g=>{box(g,0,5.6,.6,7,11.4,1.6,0x7a3f22);box(g,0,5.3,1.3,5.6,10,.5,0xffd97a,lit);for(const x of [-1.45,1.45])box(g,x,5.1,1.6,2.5,9.6,.5,0x2e6f86);for(const x of [-1.45,1.45])box(g,x,6.6,1.9,1.7,4.6,.3,0xffe6a0,lit);box(g,.35,4.4,2,.5,.9,.3,0xffbe21);box(g,0,.6,4,8.4,.7,4.4,0xc9b48c);
 for(let i=0;i<8;i++){const c=i%2?0xfffcdf:0xe8452f;box(g,(i-3.5)*1.55,12.9,3.4,1.56,.8,5.6,c);box(g,(i-3.5)*1.55,12,6.3,1.56,1.7,.5,c)}
 box(g,0,17.4,7.4,20.4,5.6,.9,0x22314a);box(g,0,17.4,7.2,21.4,6.6,.7,0xffbe21);for(const x of [-7,7])box(g,x,16.6,5.4,.8,.8,4,0x7a3f22);});
for(const a of [-.62,1.02])front(a,16.6,g=>{const o=add(cyl(3.5,3.5,1.2,28),wood,0,9.6,.9,g);o.rotation.x=PI/2;const q=add(cyl(2.7,2.7,1.3,28),glow,0,9.6,1.1,g);q.rotation.x=PI/2;box(g,0,9.6,1.9,.5,5.2,.3,0x9a5a30);box(g,0,9.6,1.9,5.2,.5,.3,0x9a5a30);box(g,0,5.6,1.6,6,1.1,1.6,0x9a5a30);for(let i=0;i<4;i++)box(g,-2.1+i*1.4,6.6,1.7,1,1.2,1,[0xf04732,0xffbe21,0xf45b9c,0xffbe21][i])});
// swimmers: one in a ring, one about to jump
const ring=add(new T.TorusGeometry(2.1,.85,10,24),red,5.5,25.5,-12,cup);ring.rotation.x=PI/2;const sw=person(0xffbe21,0x854934,cup);sw.position.set(5.5,24.3,-12);sw.scale.setScalar(.95);
box(cup,16.6,29.2,-10.6,11,.6,2.8,0x1fa3b5,mat,-.56+PI);box(cup,19,28.2,-12.2,1.6,2,2.8,0x7a3f22,mat,-.56+PI);const diver=person(0xf45b9c,0xf04732,cup);diver.rotation.order='YXZ';
// a ladder up the side
for(const k of [-1,1])box(cup,-9.8+k*1.1,14,18.5,.5,28,.5,0x7a3f22,mat,-.5);for(let i=0;i<13;i++)box(cup,-9.8,1.5+i*2.1,18.5,2.4,.4,.4,0xffbe21,mat,-.5);
await rest();
// sugar cubes to sit on, biscuits for shade, a spoon to walk on
const sugar=(x,y,z,s=3.4,r=0)=>{B(x,y+s/2,z,s,s,s,0xffffff,r);B(x,y+s*.5,z,s*1.02,s*.28,s*.7,0xeaf0f8,r)};
for(const [x,z,r] of [[26,14,.2],[31,8.5,.9],[24.5,21.5,-.3],[33.5,15.5,.4]])sugar(x,1.3+(Math.hypot(x,z)-30)*.18,z,3,r);
const shadeOf=(x,z,y=1.6)=>{B(x,y+6.4,z,.7,12.8,.7,0x7a3f22);const b=add(cyl(6.6,6.6,1.1,18),biscuit,x,y+12.6,z);b.rotation.z=.08;for(const [a,c] of [[1,3],[-3,1],[2,-3],[-1.6,-3.4],[4,.4],[-.6,.2],[-3.8,-1.4]])B(x+a,y+13.3,z+c,1.3,.5,1.3,0x5a2d1c);add(cyl(2.4,2.4,.5,24),wood,x,y+4.4,z)};
shadeOf(28.6,14.8,2);
sugar(-32,1.7,11,5,.3);sugar(-28.6,1.2,16.4,5,-.2);sugar(-31,6.4,13.6,5,.6);
const sp=group(root,6,1.1,27.6);sp.rotation.y=.16;const bowl=add(new T.SphereGeometry(5.4,28,14),steel,-19,1.9,0,sp);bowl.scale.set(1.35,.3,1);const dip=add(new T.SphereGeometry(4.2,28,14),brown,-19,2.6,0,sp);dip.scale.set(1.35,.22,1);box(sp,-2,2.2,0,24,.7,1.7,0xc7d2d1);box(sp,12,2.3,0,7,.8,3,0xc7d2d1);
// people: a queue, two at the table, one on the sugar
const guests=[[0xf04732,0x263446],[0x2684d1,0xf04732],[0xfffcdf,0x854934],[0x52cfc5,0xffbe21],[0x8452d6,0x263446]].map(([c,h])=>{const g=person(c,h,root);g.takeaway=group(g,.72,1.7,.5);box(g.takeaway,0,0,0,.6,.9,.6,0xffffff);box(g.takeaway,0,.1,0,.64,.4,.64,0x8a4a26);return g});
for(const [x,z,c,r,y] of [[33.4,20,0xffbe21,-2.4,4],[23,9.6,0x32915a,.8,2],[-31,13.6,0xf04732,.5,11.8]]){const g=person(c,0x263446,root);g.position.set(x,y,z);g.rotation.y=r}
// a scooter that brings the milk
const sc=group(root);sc.rotation.order='YXZ';sc.scale.setScalar(.92);box(sc,0,1.5,0,6,1,2,0x1fa3b5);box(sc,2.6,3.2,0,.8,3.6,1.8,0x1fa3b5);box(sc,2.5,5.2,0,.6,.6,3.6,0x263446);box(sc,-1.8,2.8,0,2.6,1.6,1.9,0x263446);box(sc,-2.6,5,0,3.6,3,3.2,0xfffcdf);box(sc,-2.6,5,0,3.7,1,3.3,0xe8452f);for(const x of [-2.6,2.7]){const w=add(cyl(1.3,1.3,1,18),dark,x,1.1,0,sc);w.rotation.x=PI/2}
// lights on a string
for(const x of [40])B(x*.86,8,-8,.8,14,.8,0x7a3f22);for(let i=0;i<=9;i++){const k=i/9,x=15+(34.4-15)*k,z=-6+(-8+6)*k,y=22-7*k-5*sin(PI*k);box(root,x,y,z,1.2,1.4,1.2,[0xffe08a,0xff8752,0x8be5c7][i%3],lit)}
// steam
const puff=new T.MeshBasicMaterial({color:0xffffff}),pf=[];for(let i=0;i<30;i++){const o=new T.Mesh(new T.BoxGeometry(1,1,1),puff);root.add(o);pf.push(o)}
const steam=t=>pf.forEach((o,i)=>{const k=((i/30+t*.045)%1),s=(1.5+3.1*sin(PI*Math.min(1,k*1.3)))*(1-k*.5);o.position.set(-13+sin(k*7+(i%3)*2.1)*2.2+(i%3-1)*5,28+k*24,-15+cos(k*5+i)*1.6);o.scale.set(s,s*.8,s);o.visible=k<.94});
// what flies up when someone jumps in
const drops=Array.from({length:16},()=>{const o=new T.Mesh(unit,foam);cup.add(o);return o}),ripple=add(new T.RingGeometry(.82,1,40),cream,0,0,0,cup);ripple.rotation.x=-PI/2;ripple.castShadow=false;
bake();
await rest();
// the sign, in the site's own letters
const c=document.createElement('canvas');c.width=176;c.height=44;const x=c.getContext('2d');await document.fonts.load('26px Field').catch(()=>0);x.fillStyle='#22314a';x.fillRect(0,0,176,44);x.fillStyle='#ffd05a';x.font='26px Field';x.textAlign='center';x.textBaseline='middle';x.fillText('FLAT WHITE',88,24);
const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.magFilter=T.NearestFilter;front(.2,14.4,g=>{const m=new T.Mesh(new T.PlaneGeometry(20,5),new T.MeshBasicMaterial({map:tx}));m.position.set(0,17.4,7.95);g.add(m)});

// ---- The clock
let t=0;const at3=(o,x,y,z)=>o.position.set(x,y,z),face=(o,dx,dz)=>{if(dx||dz)o.rotation.y=atan2(dx,dz)};
// Five guests share one line: four wait, one is inside or walking back to the end with a cup.
const SLOTS=[[14,21.4],[9.4,18.6],[5.6,15.6],[2,12.2]],DOOR=[-2.1,8.4],BACK=[DOOR,[-.6,12.6],[2.4,18.6],[7.4,23.2],[13,24.4],SLOTS[0]],TURN=13;
const legs=BACK.slice(1).map((p,i)=>hypot(p[0]-BACK[i][0],p[1]-BACK[i][1])),whole=legs.reduce((a,b)=>a+b);
function along(k){let d=clamp(k)*whole,i=0;while(i<legs.length-1&&d>legs[i])d-=legs[i++];const a=BACK[i],b=BACK[i+1],u=clamp(d/legs[i]);return [mix(a[0],b[0],u),mix(a[1],b[1],u),b[0]-a[0],b[1]-a[1]]}
let waiting=4;
function queue(){
 waiting=0;
 guests.forEach((g,k)=>{
  const s=(t/TURN+k)%5,i=Math.floor(s),u=s-i,step=(from,to,a,b)=>{const q=clamp((u-a)/(b-a)),m=ease(q);at3(g,mix(from[0],to[0],m),.7+(q>0&&q<1?Math.abs(sin(t*9))*.35:0),mix(from[1],to[1],m));face(g,to[0]-from[0],to[1]-from[1])};
  g.visible=true;g.takeaway.visible=false;
  if(i<4){waiting++;if(i)step(SLOTS[i-1],SLOTS[i],.02+(3-i)*.05,.12+(3-i)*.05);else{at3(g,SLOTS[0][0],.7,SLOTS[0][1]);face(g,-4.6,-2.8)}}
  else if(u<.12)step(SLOTS[3],DOOR,0,.12);
  else if(u<.36)g.visible=false;
  else{const [x,z,dx,dz]=along((u-.36)/.64);at3(g,x,.7+Math.abs(sin(t*9))*.35,z);face(g,dx,dz);g.takeaway.visible=true}
 });
}
// The diver walks out, bounces twice, turns over in the air, swims to the side and climbs up again.
const LOOP=17,STAND=[17,29.6,-10.9],TIP=[12.8,29.6,-8.3],LAND=[7.6,23,-3.6],SIDE=[14.6,23,-9.6];let splash=9;
function dive(){
 const u=t%LOOP,walk=(a,b,q)=>{at3(diver,mix(a[0],b[0],q),mix(a[1],b[1],q),mix(a[2],b[2],q));face(diver,b[0]-a[0],b[2]-a[2])};diver.rotation.x=0;splash=u-9.35;
 if(u<5.5){at3(diver,...STAND);face(diver,-4.2,2.6);diver.rotation.y+=sin(t*.9)*.35}
 else if(u<7){walk(STAND,TIP,(u-5.5)/1.5);diver.position.y+=Math.abs(sin(t*9))*.3}
 else if(u<8.2){at3(diver,...TIP);diver.position.y+=Math.abs(sin((u-7)/1.2*2*PI))*1.6;face(diver,-4.2,2.6)}
 else if(u<9.35){const q=(u-8.2)/1.15;walk(TIP,LAND,q);diver.position.y+=sin(q*PI)*7.5;diver.rotation.x=ease(q)*2*PI}
 else if(u<13.6){const q=clamp((u-10)/3.6);walk(LAND,SIDE,ease(q));diver.position.y+=-1.6*clamp(1-(u-9.35)/.65)+sin(t*5)*.18}
 else{const q=clamp((u-13.6)/2.2);walk(SIDE,STAND,ease(q));diver.position.y+=sin(q*PI)*1.4;if(u>15.8)face(diver,-4.2,2.6)}
 drops.forEach((o,i)=>{const s=splash,a=i*2.4,v=2.2+(i%4)*1.1,y=(6+(i%5)*1.7)*s-13*s*s;o.visible=s>0&&y>-.3&&s<1.3;at3(o,LAND[0]+cos(a)*v*s,24.8+y,LAND[2]+sin(a)*v*s);o.scale.setScalar(.75-(i%3)*.14)});
 const r=clamp(splash/1.7);ripple.visible=splash>0&&r<1;at3(ripple,LAND[0],24.86,LAND[2]);ripple.scale.setScalar(1+r*6.5);
}
// The milk goes once round the rim of the saucer, then waits near the sugar.
const ROUND=34,DRIVE=24,HOME=-.62;let parked=true;
function milk(){const u=t%ROUND;parked=u>DRIVE;const a=HOME+(parked?0:ease(ease(u/DRIVE)*.5+u/DRIVE*.5))*2*PI,r=41.2;at3(sc,sin(a)*r,2.75+(parked?0:Math.abs(sin(t*13))*.12),cos(a)*r);sc.rotation.y=a;sc.rotation.x=-.24}
function live(dt){
 t+=dt;const y=sin(t*1.4)*.25;sw.position.y=24.2+y;ring.position.y=25.5+y;sw.rotation.y=t*.25;root.position.y=-16+sin(t*.7)*.5;
 steam(t);queue();dive();milk();
}

// ---- The picture
const nearest={minFilter:T.NearestFilter,magFilter:T.NearestFilter},low=new T.WebGLRenderTarget(480,300,{...nearest,depthTexture:new T.DepthTexture(480,300),type:gl.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType}),pixels=new T.WebGLRenderTarget(480,300,{...nearest,depthBuffer:false});
const palette=`101625 18233b 243451 314364 445778 546b8c 7189a5 92a9bf
202330 303441 464b5b 5a606c 737b85 909aa1 a9b3b8 c7d2d1
e1ebed fffdec ffffff f9dcac f5b979 e79150 c06c42 8d5138
684032 4a3031 703344 a72e34 d4432d f65532 ff8752 ffb517
ffd34e ffec8a e5db59 bcd94f a0ce45 80b23f 609537 467832
2d623d 1e483a 173438 3d8655 60b95d 70f59a 389999 66d6cc
204469 29658a 3589b6 60b2e3 82caf3 9edbfa bbe9fc d6f4ff
403556 635278 856699 ad83a4 dd95a3 ffbaa2 ffd6bb fff3d4`.split(/\s+/);
function lab({r,g,b}){
 let l=Math.cbrt(.41222147*r+.53633254*g+.05144599*b),m=Math.cbrt(.2119035*r+.68069955*g+.10739696*b),s=Math.cbrt(.08830246*r+.28171884*g+.6299787*b);
 return new V(.210454*l+.793618*m-.004072*s,1.977998*l-2.428592*m+.450594*s,.025904*l+.782772*m-.808676*s)
}
const colors=palette.map(x=>new C('#'+x)),quadCam=new T.Camera(),screen=new T.Scene();
const uniforms={persp:{value:false},night:{value:0},pic:{value:low.texture},depthPic:{value:low.depthTexture},pal:{value:colors},labs:{value:colors.map(lab)},quant:{value:true},outline:{value:true},dither:{value:true}};
function pass(fragmentShader,uniforms){
 return new T.ShaderMaterial({uniforms,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader,depthTest:false,depthWrite:false})
}
const grade=pass(`uniform sampler2D pic,depthPic;
uniform vec3 pal[64],labs[64];uniform float night;uniform bool persp;uniform bool quant,outline,dither;
float z(ivec2 p){float r=texelFetch(depthPic,clamp(p,ivec2(0),textureSize(depthPic,0)-1),0).r;return persp?.22/(1.000259-r):r*849.;}
vec3 lab(vec3 c){
 vec3 lms=pow(max(vec3(0.),mat3(.41222147,.2119035,.08830246, .53633254,.68069955,.28171884, .05144599,.10739696,.6299787)*c),vec3(1./3.));
 return mat3(.210454,1.977998,.025904,.793618,-2.428592,.782772,-.004072,.450594,-.808676)*lms;
}
void main(){
 ivec2 p=ivec2(gl_FragCoord.xy);
 vec3 c=texelFetch(pic,p,0).rgb;
 if(night>.01){
 vec3 glow=vec3(0.);
 for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){
 vec3 l=texelFetch(pic,clamp(p+ivec2(i,j),ivec2(0),textureSize(pic,0)-1),0).rgb;
 glow+=max(l-.56,0.)/(1.+float(i*i+j*j));
 }
 c+=glow*.24*night;
 }
 if(outline){
 float depth=z(p);float edge=depth-min(min(z(p+ivec2(1,0)),z(p-ivec2(1,0))),min(z(p+ivec2(0,1)),z(p-ivec2(0,1))));
 c=mix(c,vec3(.011,.021,.044),smoothstep(2.1,6.5,edge)*.81);
 }
 if(quant){
 vec3 q=lab(c);
 if(dither){int b[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
 q.x+=(float(b[(p.x%4)+4*(p.y%4)])-7.5)*.0024;}
 float best=1e8;
 for(int i=0;i<64;i++){vec3 delta=q-labs[i];float dist=dot(delta,delta);if(dist<best){best=dist;c=pal[i];}}
 }
 gl_FragColor=vec4(c,1.);
}`,uniforms);
const enlarge=pass(`uniform sampler2D src;varying vec2 v;
void main(){
 gl_FragColor=texelFetch(src,ivec2(v*vec2(textureSize(src,0))),0);
 #include <colorspace_fragment>
}`,{src:{value:pixels.texture}});
const quad=new T.Mesh(new T.PlaneGeometry(2,2),grade);quad.frustumCulled=false;screen.add(quad);
const backdrop=document.createElement('canvas'),ctx=backdrop.getContext('2d'),bg=new T.CanvasTexture(backdrop);bg.colorSpace=T.SRGBColorSpace;bg.magFilter=bg.minFilter=T.NearestFilter;bg.generateMipmaps=false;scene.background=bg;let skyK=1,skyX=0,painted=-1;
const clouds=[[24,65,1.12],[180,22,.53],[398,42,1.22],[477,100,.76],[315,78,.5],[9,218,.76],[94,265,1.04],[281,289,.58],[451,244,1.25],[133,89,.5],[55,153,.43],[380,160,.68]];
const cell=(x,y,w,h)=>{const a=Math.round(x*skyK+skyX),b=Math.round(y*skyK);ctx.fillRect(a,b,max(1,Math.round((x+w)*skyK+skyX)-a),max(1,Math.round((y+h)*skyK)-b))};
function skyPaint(){
 const g=ctx.createLinearGradient(0,0,0,backdrop.height);g.addColorStop(0,'#71c4f8');g.addColorStop(.68,'#bbe9fc');g.addColorStop(1,'#d1f2ff');ctx.fillStyle=g;ctx.fillRect(0,0,backdrop.width,backdrop.height);
 for(const [x0,y,k] of clouds){const x=Math.floor((x0+75+t*.68*k)%630)-75,r=(a,b,w,h,c)=>{ctx.fillStyle=['#b5e0f6','#e1f4ff','#ffffff'][c];cell(Math.round(x+k*a),Math.round(y+k*b),Math.ceil(k*w),Math.ceil(k*h))};
  r(-43,1,85,6,0);r(-33,6,62,4,0);r(-48,0,85,4,1);r(-31,-7,57,10,1);r(-16,-13,31,13,1);r(-39,-4,26,5,2);r(-30,-10,19,9,2);r(-19,-16,28,13,2);r(-12,-20,16,8,2);r(2,-12,17,10,2);r(17,-7,14,10,2);r(29,-2,14,5,2);r(46,3,9,2,1);r(-58,7,13,2,1)}
 bg.needsUpdate=true}
function resize(){
 const {w,h}=artFit(stage,cvs),W=Math.ceil(w/2),H=Math.ceil(h/2);gl.setPixelRatio(1);gl.setSize(w,h,false);low.setSize(w,h);pixels.setSize(w,h);
 if(backdrop.width!==W||backdrop.height!==H){bg.dispose();backdrop.width=W;backdrop.height=H;skyK=max(W/480,H/300);skyX=(W-480*skyK)/2;painted=-1}
 const a=.62,e=.58,ratio=stage.clientWidth/stage.clientHeight,v=max(226,ratio*(sin(e)*(202*sin(a)+116*cos(a))+34))*1.044;
 Object.assign(cam,{left:-v/2,right:v/2,top:v/ratio/2,bottom:-v/ratio/2});cam.position.set(sin(a)*cos(e),sin(e),cos(a)*cos(e)).multiplyScalar(380).add(new V(0,3,0));cam.lookAt(0,3,0);cam.updateProjectionMatrix()}
function draw(){
 if(painted<0||t-painted>.23){skyPaint();painted=t}
 gl.setRenderTarget(low);gl.render(scene,cam);quad.material=grade;gl.setRenderTarget(pixels);gl.render(screen,quadCam);quad.material=enlarge;gl.setRenderTarget(null);gl.render(screen,quadCam)}
new ResizeObserver(resize).observe(stage);resize();

// ---- The home page puts this frame to sleep and wakes it like every other world
const up=m=>parent.postMessage({world:'flat-white',...m},location.origin),say=['Nobody waiting','One in the queue','Two in the queue','Three in the queue','Four in the queue'];
let awake=true,last=performance.now(),told=0;
addEventListener('message',e=>{if(e.source!==parent||e.origin!==location.origin)return;if(e.data.type==='sleep')awake=false;if(e.data.type==='wake'&&!awake){awake=true;last=performance.now();requestAnimationFrame(tick)}});
function tick(now){
 if(!awake)return;live(clamp((now-last)/1000,0,.1));last=now;draw();
 if(now-told>500){told=now;const m=660+Math.floor(t/4);up({type:'status',clock:String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0'),now:splash>0&&splash<3?'Someone jumped in':parked?'The milk is here':say[waiting]})}
 requestAnimationFrame(tick)}
// Compile the drawing programs one at a time and without holding up the page, then draw the first picture in small steps
live(0);
for(const [target,what,by,m] of [[low,scene,cam],[pixels,screen,quadCam,grade],[null,screen,quadCam,enlarge]]){if(m)quad.material=m;gl.setRenderTarget(target);await gl.compileAsync(what,by);await rest()}
skyPaint();painted=t;await rest();draw();last=performance.now();up({type:'ready'});requestAnimationFrame(tick);
