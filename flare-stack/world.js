// Flare Stack engine. The interface around it lives in index.html and ../shared.
import * as T from 'three';
import {settle} from '../shared/season.js';
import {createSea} from './flare-stack-sea.js';
const $=s=>document.getElementById(s),canvas=$('screen')
const {sin,cos,atan2,hypot,abs,min,max,sqrt,PI}=Math,TAU=PI*2,V=(...a)=>new T.Vector3(...a),C=n=>new T.Color(n),clamp=(n,a=0,b=1)=>min(b,max(a,n)),mix=(a,b,t)=>a+(b-a)*t,angle=x=>atan2(sin(x),cos(x)),damp=(a,b,f,dt)=>mix(a,b,1-Math.exp(-dt*f)),smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}
const tones=new Map,tone=n=>{let c=tones.get(n);if(!c)tones.set(n,c=new T.Color(n));return c}
let seed=3045
function rand(){return (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296}
// What the visitor chose. Saved with the shift.
const P={cam:0,raw:false,ext:true,cuts:true,calm:matchMedia('(prefers-reduced-motion:reduce)').matches,subs:true,dark:false,listen:0,channel:0,vol:.7,mix:{sea:.75,air:.7,boats:.75,machine:.6,wild:.55,speech:.9}}
const still=()=>P.calm,extended=()=>P.ext&&roaming()
const scene=new T.Scene(),cam=new T.OrthographicCamera(-45,45,30,-30,-220,480),lens=new T.PerspectiveCamera(50,1.5,.12,460)
const gl=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.shadowMap.autoUpdate=false;gl.setClearColor(0,0)
const sun=new T.DirectionalLight(0xffefd8,2.1),ambient=new T.HemisphereLight(0xe1f3ff,0xb5bdca,1.8)
sun.castShadow=true;sun.shadow.mapSize.setScalar(1536)
Object.assign(sun.shadow.camera,{left:-42,right:42,top:44,bottom:-40,near:1,far:145});sun.shadow.bias=-.00032;sun.shadow.normalBias=.06
scene.add(sun,ambient)
const haze=new T.Fog(0xb9d0da,90,186);scene.fog=haze
function lamp(x,y,z,color,intensity,range){let l=new T.PointLight(color,intensity,range,1.5);l.position.set(x,y,z);scene.add(l);return l}
const flareLight=lamp(26,31,-12,0xf05f0e,200,46),poolLight=lamp(0,4,2,0x16ffed,110,16),flood=lamp(1,19,6,0xff9b32,0,27),bowLight=lamp(-14,18,7,0xffbd53,0,23),searchLight=lamp(0,1,0,0xfff0d0,60,13)
// Where the robot stands for each job, and what it looks at
const jobs=[[7,-5.6,3.4],[-1,-12,6],[-7.2,-8.4,-3.2],[4.6,-12.2,-7],[4.4,-12.4,-1.4],[7,-3.4,-3.4],[-7.6,-12.6,1.4],[-10,-11.6,11]]
const looks=[[12,-6,7],[-1,-14.6,10],[-12,-9,-7],[9,-14,-10],[8,-14.4,-2],[12,-3.6,-7],[-10,-14.6,3],[-14.5,-14,13]]
const roam3=V(),path3=V()
let subsea=false

// The swell, the same in here as on the graphics card
const calm=(x,z)=>1-.88*smooth(40,108,hypot(x,z))
function wave(x,z,t=time){return tide()+swell*(.204*sin(.36*x-seaPhase*1.7+.21*z)+.116*sin(.63*z+t*1.28+.12*x)+.064*sin(.83*x+.7*z-t*2.6))+big*1.5*sin(.17*x+.11*z-seaPhase*.8)}

let seaPhase=0,cloudDrift=0,time=0,dt=0,night=0,dusk=0,wet=0,rain=0,raining=false,wind=18,dir=1,side=1,shift=0,storm=false,swell=2.4,big=0,deckOps=0,sorties=0
const cube=new T.BoxGeometry(),steel=new T.MeshLambertMaterial(),emit=new T.MeshBasicMaterial(),grate=steel.clone(),glass=steel.clone(),warm=new T.MeshBasicMaterial({color:0xffdda0}),beacon=emit.clone()
const WHITE=0xfff6dc,RED=0xea3921,O=0xff651a,Y=0xffb20b,D=0x142a3a,B=0x31526a,M=0x6b8592,G=0x97aab0,K=0x101d2b,A=0x20b7ba,F=0xf8f7ed
const root=new T.Group();scene.add(root)
function group(parent=scene,x=0,y=0,z=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
const obj=new T.Object3D(),up=V(0,1,0),tmp=new T.Matrix4()
function box(g,x,y,z,a,b,c,color,mat=steel,rot=0){
 obj.position.set(x,y,z);obj.scale.set(a,b,c);obj.rotation.set(0,rot,0);obj.updateMatrix();put(g,color,mat)
}
function put(g,color,mat){let bins=g.bins??=new Map(),arr=bins.get(mat);if(!arr)bins.set(mat,arr=[]);arr.push([obj.matrix.clone(),tone(color)])}
function beam(g,a,b,w,color,mat=steel,h=w){let v=V(...b).sub(V(...a));obj.position.copy(v).multiplyScalar(.5).add(V(...a));obj.scale.set(w,v.length()+.02,h);obj.quaternion.setFromUnitVectors(up,v.normalize());obj.updateMatrix();put(g,color,mat)}
function batch(g){if(!g.bins)return
 for(let [mat,a] of g.bins){let m=new T.InstancedMesh(cube,mat,a.length);a.forEach(([p,c],i)=>{m.setMatrixAt(i,p);m.setColorAt(i,c)});m.castShadow=mat===steel||mat===grate;m.receiveShadow=true;g.add(m)}delete g.bins}
function single(g,w,c,mat=steel){let m=new T.Mesh(cube,mat===steel?new T.MeshLambertMaterial({color:c}):new T.MeshBasicMaterial({color:c}));m.scale.set(w,w,w);g.add(m);return m}
function line(m,a,b,width){const d=b.clone().sub(a);m.position.copy(a).lerp(b,.5);m.scale.set(width,d.length(),width);if(d.lengthSq())m.quaternion.setFromUnitVectors(up,d.normalize())}
function rail(g,x,y,z,X,Z,n=6,col=Y){for(let i=0;i<=n;i++)box(g,mix(x,X,i/n),y+.56,mix(z,Z,i/n),.1,1.15,.1,col);for(let h of [.51,1.11])beam(g,[x,y+h,z],[X,y+h,Z],.105,col)}
function truss(g,a,b,w,h,n,c,d=c){let f=(i,s,t)=>[mix(a[0],b[0],i/n),mix(a[1],b[1],i/n)+t*h/2,mix(a[2],b[2],i/n)+s*w/2]
for(let s of [-1,1]){for(let t of [-1,1])beam(g,f(0,s,t),f(n,s,t),.2,c)
for(let i=0;i<n;i++){let r=i%2?1:-1;beam(g,f(i,s,r),f(i+1,s,-r),.15,d);beam(g,f(i,r,s),f(i+1,-r,s),.13,d);beam(g,f(i,s,1),f(i,s,-1),.1,c)}}}
const glyph={'0':'75557','3':'71717','C':'74447','F':'74644','S':'74717','1':'26227','2':'71747','H':'55755'}
function mark(g,txt,x,y,z,u,col,flat=false){[...txt].forEach((letter,k)=>{[...glyph[letter]].forEach((r,j)=>{for(let i=0;i<3;i++)if(r&(4>>i)){let X=x+(k*4-2*txt.length+1+i)*u;box(g,X,flat?y:y+(2-j)*u,flat?z+(j-2)*u:z,u*1.01,flat?.05:u*1.01,flat?u*1.01:.05,col)}})})}

const upper=group()
// Four battered jacket columns, tidal bands and cross bracing
for(let i of [-1,1])for(let j of [-1,1]){
 const x=12*i,z=7*j
 for(let [y,h,w,c] of [[.3,5,2.25,D],[2.5,1,2.32,K],[6.1,6.3,1.85,Y],[10.5,4.5,1.48,Y],[4,.35,2.06,O],[1.42,.42,2.4,Y],[8.8,.32,2.16,K]])box(y===10.5?upper:root,x,y,z,w,h,w,c)
 for(let k of [-1,1]){beam(root,[x,1,z],[x-6*i,7,z],.52,Y);beam(root,[x,2,z],[x,7,-z],.43,Y);beam(upper,[x,7,z],[x+4*k,12,z+2*j],.42,O)}
 box(root,x+1.3*i,3.25,z,.23,7.5,.3,G)
}
for(let j of [-1,1]){
 beam(root,[-12,2,7*j],[12,2,7*j],.4,Y)
 for(let i=-12;i<12;i+=6){beam(upper,[i,7,j*7],[i+6,12,j*7],.45,Y);beam(upper,[i,12,j*7],[i+6,7,j*7],.41,O)}
 for(let k=0;k<2;k++)box(root,0,6.25+k*.38,7.7*j,27,.28,.28,k?O:D)
 box(root,8.3*j,6.65,0,10.6,.7,16,B);box(root,0,6.65,5.6*j,6,.7,4.8,B)
 rail(root,-13,7,7.9*j,13,7.9*j,15)
 box(upper,0,11.75,j*9.6,34,.9,.7,Y)
 for(let i=-16;i<=16;i+=1.65)box(upper,i,11.72,j*9.99,.22,.96,.16,O)
}
for(let i=-16;i<=16;i+=2.3)box(root,i,11.78,0,.43,.66,20,D)
box(root,0,12.52,0,34,1,20,0x647988,grate)
for(let j of [-1,1]){
 box(root,0,12.44,10*j,34,.51,.18,D);box(root,0,12.88,10*j,34,.18,.21,Y)
 rail(root,-16.9,13,9.95*j,16.9,9.95*j,20)
 rail(root,j*16.94,13,-10,j*16.94,10,12)
 box(root,j*16.97,12.2,0,.24,1,20,Y)
 for(let x of [-15,-9,-3,3,9,15]){box(root,x,12.41,j*10.11,.65,.24,.11,WHITE,warm);box(root,x,11.25,j*9.9,.62,.2,.36,WHITE,warm)}
}
for(let i=0;i<3;i++){
 let x=-4+i*4.8
 for(let j of [-1,1]){box(root,x,13.04,5.25+j*1.3,4.4,.06,.092,Y);box(root,x+j*2.2,13.04,5.25,.09,.06,2.6,Y)}
 mark(root,'C'+(i+1),x,13.06,6.06,.175,WHITE,true)
}
for(let j of [-1,1]){for(let i=-14;i<15;i+=2){box(root,i,13.02,j*8.05,1,.04,.09,WHITE)}
for(let i=-6;i<8;i+=2)box(root,j*15.1,13.03,i,.1,.05,1,WHITE)}
for(let s of [-1,1])for(let k of [-11,1,10]){
 let x=k,z=8*s
 for(let q of [-1,1])beam(root,[x-.58*s,13.07,z+q*.43],[x+.16*s,13.07,z],.14,F)
}
for(let k=-16;k<=16;k+=.41)box(root,k,13.019,9.38,.086,.039,.83,B,grate)
// Quarters, louvres, wraparound control room and roof equipment
const shell=group(),letters=['####..###','#....#...','#....#...','###...##.','#.......#','#.......#','#....###.']
function sign(g){box(g,-9.55,15.9,.87,4.1,5.36,.32,O);letters.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='#')box(g,-9.55+(x-4)*.41,16.1+(3-y)*.46,1.06,.415,.465,.2,F)}))}
box(shell,-9.6,16.38,-3.3,10,6.72,8,F)
for(let level=0;level<3;level++){
 let y=14.25+level*2.23
 box(shell,-9.6,y-.97,-3.3,10.35,.32,8.38,level===1?O:B)
 for(let i=0;i<6;i++)for(let j of [-1,1])box(shell,-13.72+i*1.64,y,-3.3+j*4.05,1.23,.92,.15,i%3===0?0x507787:D,glass)
 for(let j of [-1,1])for(let i=0;i<4;i++)box(shell,-9.6+j*5.06,y,-6+i*1.73,.18,1,1.36,D,glass)
}
sign(shell)
box(shell,-5.87,14,.94,1.32,2,.26,K);box(shell,-5.83,15.18,1.15,1.65,.17,.51,WHITE,warm)
box(shell,-9.6,19.9,-3.3,10.8,.45,8.86,O)
box(shell,-9.6,20.95,-3.4,9.5,1.8,7.86,0x26536a,glass)
box(shell,-9.6,22,-3.4,10.25,.44,8.64,F)
for(let j of [-1,1]){for(let i=0;i<8;i++)box(shell,-14.2+i*1.32,20.95,-3.4+j*3.98,.13,2,.14,F)
for(let i=0;i<7;i++)box(shell,-9.6+j*4.76,20.95,-7+i*1.22,.15,2,.14,F)
rail(shell,-14.4,22.2,-3.4+j*4,-4.8,-3.4+j*4,7)}
for(let x of [-13,-11,-8]){box(shell,x,22.78,-4,1.6,1.2,2.8,G);for(let k=0;k<5;k++)box(shell,x,22.4+k*.2,-2.55,1.35,.08,.07,B)}
for(let x of [-13.6,-6.6]){box(shell,x,24.65,-6,.16,5,.18,F);box(shell,x,27.2,-6,.21,.41,.22,RED,beacon);box(shell,x,25,-6,1.54,.13,.12,D)}
const radar=group(scene,-10,24,-1.1);box(shell,-10,23,-1.1,.28,2,.28,B);box(radar,0,0,0,2.8,.45,.37,F);box(radar,0,0,.2,1.6,.17,.1,D)
// Pipe trains and separators
for(let i=0;i<6;i++){let x=6+i*1.22,h=1.25+(i%2)*.67,c=[O,G,WHITE,Y,M,O][i]
 box(root,x,13+h,-3,.69,.7,8,c)
 for(let z of [-6.8,-4.3,-.75,1]){box(root,x,13+h,z,.89,.9,.21,B);box(root,x,13+h/2,z,.42,h,.47,D)}
 box(root,x,14+h,-6.9,.66,2,.7,c);box(root,x,15.1+h,-6.9,.9,.24,.9,K)}
for(let i=0;i<3;i++){let x=13.6,z=-6+i*3.1
 box(root,x,15.2,z,2.1,4.4,2.2,WHITE)
 for(let j of [13.5,16.52])box(root,x,j,z,2.18,.4,2.32,O)
 box(root,x,17.6,z,1.45,.43,1.55,G);box(root,x,18,z,.4,.84,.48,RED)}
for(let i=0;i<4;i++){box(root,-6+i*3.2,8.4,-5,2.85,2.7,2.5,i%2?O:G);box(root,-6+i*3.2,9.1,-3.7,2.8,.28,.22,Y)}
for(let i=0;i<14;i++)box(upper,16.8,7+i*.41,7-i*.64,1.75,.19,.69,M)
for(let s of [-1,1])beam(upper,[16.8+s*.85,8,7],[16.8+s*.85,13.7,-1.5],.15,Y)
// Red and ivory drilling tower
const tower=group(scene,0,13,-3.8)
box(tower,0,1.65,0,7,3.35,6.75,0xc7441b)
for(let k=0;k<8;k++){
 let a=3.42-k*.294,b=a-.294,y=3.2+2.95*k,c=k%4<2?RED:WHITE
 for(let s of [-1,1])for(let q of [-1,1]){
 let v=[a*s,y,a*q]
 beam(tower,v,[b*s,y+2.95,b*q],.4,c)
 beam(tower,v,[-b*s,y+2.95,b*q],.18,c)
 beam(tower,v,[b*s,y+2.95,-b*q],.18,c)
 beam(tower,v,[-a*s,y,a*q],.24,c)
 }
 if(k%3===0){box(tower,0,y,0,2*a+1,.43,2*a+1,k===0?B:O)
 for(let s of [-1,1])rail(tower,-a-.44,y+.21,s*(a+.4),a+.44,s*(a+.4),5)}
}
for(let i=-1;i<=1;i++)box(tower,i*.57,15,0,.31,24,.3,i?D:Y)
box(tower,0,26.92,0,3,.56,3,RED);box(tower,0,27.65,0,1.88,1,1.67,WHITE)
box(tower,0,28.62,0,.26,1,.24,D);box(tower,0,29.32,0,.55,.62,.55,0xff3021,beacon)
// Outboard flare
truss(root,[12,15,-8],[26,28,-12],1.65,1.64,10,O,Y)
beam(root,[12,15,-8],[26,28,-12],.64,B)
for(let s of [-1,1])beam(root,[10,14,-8+3*s],[22,24,-11],.21,D)
box(root,26,28.63,-12,1.5,2.76,1.42,K);box(root,26,29.74,-12,1.76,.45,1.72,O)

// Octagonal deck on cantilever outriggers
const pad=group(scene,-21,17,4),R=8.38
for(let s of [-1,1]){
 beam(upper,[-12,7,7*s],[-26,16.4,4+s*4],.64,Y)
 beam(upper,[-14,12,6*s],[-22,16.4,4+s*6],.56,O)
 box(root,-18,15,4+s*3,.51,4,.49,B)
}
for(let k=-19;k<=19;k++){let z=k*.425,w=min(R,11.72-abs(z))
 box(pad,0,-.46,z,w*2,.88,.429,B);box(pad,0,-.084,z,w*2,.16,.427,0x247967)}
for(let i=0;i<8;i++){
 let a=i*PI/4,b=(i+1)*PI/4,pt=(ang,r,y)=>[r*cos(ang+PI/8),y,r*sin(ang+PI/8)]
 beam(pad,pt(a,8.79,.044),pt(b,8.79,.044),.18,F)
 beam(pad,pt(a,9,-.68),pt(b,9,-.68),.47,Y)
 for(let k=0;k<=3;k++)beam(pad,pt(a,9+k*.3,-.29),pt(b,9+k*.3,-.29),.071,k===3?Y:G)
 for(let k=0;k<8;k++){let p=(r,y)=>pt(a,r,y).map((v,j)=>mix(v,pt(b,r,y)[j],k/8))
 beam(pad,p(8.88,-.29),p(9.9,-.29),.063,G)
 if(k%2===0)box(pad,...p(9,.14),.32,.3,.32,0x2cff82,emit)}
}
for(let k=0;k<48;k++){let p=i=>[cos(i*TAU/48)*5.51,.063,sin(i*TAU/48)*5.51];beam(pad,p(k),p(k+1),.36,Y)}
mark(pad,'H',0,.096,0,1.25,F,true)
for(let k=0;k<11;k++)box(root,-10.9-k*.37,13.16+k*.35,6.9,1,.24,2.2,G)
box(root,-12.8,15,5.8,.17,4,.16,Y)
const sock=group(scene,-26,21.1,9),links=[]
box(sock,0,-2.08,0,.148,4.42,.148,F)
for(let i=0;i<9;i++){let m=single(sock,1,i%4<2?RED:WHITE);links.push({m,p:V(.39*i,0,0),v:V()})}
// Moonpool, winch and submersible
for(let j of [-1,1]){
 box(root,0,7,3.25*j,6,.28,.26,0x33fffd,emit);box(root,3*j,7,0,.26,.28,6,0x33fffd,emit)
 for(let s of [-1,1])beam(root,[3*s,7,2*j],[.35*s,11,2*j],.26,Y)
}
box(root,0,11,0,.68,.67,4.51,Y)
const rov=group(),tether=single(scene,.1,K),rovVel=V()
rov.position.set(0,8.6,0)
for(let i of [-1,1])for(let j of [-1,1]){box(rov,i,0,j*.74,.17,1.8,.17,Y);j>0?box(rov,i*.73,-.12,.84,.41,.45,.32,0xfff6d8,emit):box(rov,i*.62,-.2,-.78,.5,.5,.3,G)}
for(let s of [-1,1])box(rov,0,s*.8,0,2.25,.22,1.61,Y)
box(rov,0,0,0,1.43,1.42,1.22,D);box(rov,0,1.06,0,1.96,.34,1.34,O);box(rov,0,1.24,0,.5,.05,1.36,F);box(rov,0,.36,-.66,1.1,.36,.1,B);box(rov,0,.4,-.74,.2,.14,.06,RED,emit);for(let i of [-1,1])box(rov,i*.62,-.2,-.95,.28,.28,.06,K);box(rov,0,0,.75,.62,.58,.32,A)
const cables=[single(scene,.08,K),single(scene,.08,K)]
for(let s of [-1,1]){let x=-8+s*2.14;box(root,x,14,9.6,.27,2,.29,Y);beam(root,[x,15,9.6],[x,15,12.4],.25,Y);beam(root,[x,13.2,9.6],[x,15,12],.22,Y)}
function container(g,c,scale=1){
 let a=group(g);a.scale.setScalar(scale)
 box(a,0,.91,0,3.45,1.82,1.74,c)
 for(let s of [-1,1]){for(let i=-5;i<=5;i++)box(a,i*.302,.92,.89*s,.12,1.52,.1,c)
 for(let i of [0,1])box(a,0,.11+1.62*i,.9*s,3.53,.16,.14,D)
 for(let j of [-1,1])box(a,j*1.75,.91,s*.9,.16,1.81,.16,G)
 box(a,1.785,.92,.43*s,.09,1.46,.1,G);box(a,-.95,1.26,.96*s,.74,.4,.04,F)}
 batch(a);return a
}
const bays=[-4,.8,5.6].map(x=>V(x,13.09,4.84)),stock=[container(scene,0xdd4329),null,container(scene,0x258bbb)]
stock.forEach((v,i)=>v?.position.copy(bays[i]))
// Pedestal crane with luffing lattice jib
const crane=group(scene,4,19,10.2),jib=group(crane,0,2,0),hook=group(),wire=single(scene,.095,K)
box(root,4,16,10.2,2.15,6,2.18,Y);box(root,4,12.41,10.24,3.66,1.15,2.62,B);beam(upper,[4,11.9,11],[4,8,7],.43,Y)
for(let y of [14,17.4,18.5])box(root,4,y,10.2,2.55,.5,2.56,D)
box(crane,0,0,0,6,.86,3.77,Y);box(crane,-2,1.56,0,2.85,2.75,3.55,Y)
for(let i=-1;i<=1;i++)box(crane,-2+i*.69,1.6,1.82,.23,1.64,.09,D)
box(crane,.67,1.81,1.5,2.2,2.71,1.83,Y);box(crane,.77,2.08,1.57,2.2,1.48,1.93,D,glass)
for(let s of [-1,1]){beam(crane,[-2.8,2,s],[0,6,s],.25,O);beam(crane,[1,1,s],[0,6,s],.26,Y)}
truss(jib,[0,0,0],[22,0,0],1.52,1.65,14,Y,Y)
box(jib,21.8,0,0,1.2,1.93,1.97,O);box(jib,22,.92,0,.4,.4,.4,RED,beacon)
const stays=[single(crane,.1,K),single(crane,.1,K)]
box(hook,0,2.83,0,.65,.82,.62,Y);box(hook,0,2.72,0,.68,.24,.66,K)
for(let i of [-1,1])for(let j of [-1,1])beam(hook,[i*1.52,1.75,j*.8],[0,2.68,0],.074,D)
// Osprey 4, longitudinal axis +X
const heli=group(),rotor=group(heli,0,3.54,0),tail=group(heli,-6.73,2.18,.22)
box(heli,0,1.47,0,5.56,2.04,2.45,O);box(heli,2.12,1.26,0,2.6,1.36,2.21,O)
box(heli,2.1,1.98,0,1.95,1.14,2.4,0x10354b);box(heli,3.14,1.67,0,.45,.75,2.11,D)
box(heli,-.49,2.73,0,3.83,.72,1.97,F);box(heli,-2.99,1.58,0,1,.98,1.75,F)
box(heli,-4.6,1.67,0,4.26,.57,.53,O);box(heli,-6.56,2.17,0,.7,2.27,.37,O)
box(heli,-5.85,1.7,0,.76,.19,2.63,F);box(heli,-6.55,3.19,0,.74,.28,.41,F)
for(let s of [-1,1]){
 box(heli,0,1.2,1.24*s,5.32,.49,.13,F)
 for(let k=0;k<3;k++)box(heli,-1.96+k*1.2,1.97,1.25*s,1,.91,.12,D)
 box(heli,1,2,1.28*s,.13,1.1,.12,F);box(heli,-1,2.76,1.03*s,1.49,.32,.22,D)
 box(heli,-.2,.11,1.19*s,4.91,.21,.21,K)
 for(let x of [-1.51,1.5])beam(heli,[x,.85,.82*s],[x,.13,1.17*s],.15,K)
 box(heli,-2.34,1.25,1.41*s,.22,.24,.22,s>0?RED:0x09ff88,emit)
}
box(heli,0,3.27,0,.26,.74,.27,K);box(heli,3.44,1.03,0,.31,.29,.82,F,emit)
for(let k=0;k<4;k++){let a=k*PI/2;box(rotor,3*cos(a),0,-3*sin(a),6,.11,.29,K,steel,a);box(rotor,5.9*cos(a),0,-5.9*sin(a),.53,.12,.31,Y,steel,a)}
box(tail,0,0,0,2,.16,.15,D);box(tail,0,0,0,.16,2,.15,D)
// Supply ship, forward +Z
const ship=group(),frc=group()
for(let [y,h,w,len,z,c] of [[-.36,1.55,6.44,15.7,-.4,K],[.63,1.66,7.2,16.2,-.44,0xd73022],[1.59,.49,7.47,16.37,-.44,D],[1.9,.21,6.88,16.23,-.44,0x547478]])box(ship,0,y,z,w,h,len,c)
for(let i=0;i<4;i++){box(ship,0,.4,8+i,6.9-i*1.46,2.94,1.15,RED);box(ship,0,1.95,8+i,7-i*1.44,.37,1.12,D)}
for(let s of [-1,1]){
 rail(ship,3.51*s,1.98,-8.5,3.51*s,7.38,11,F)
 box(ship,3.62*s,.79,-.2,.1,.22,15.5,F)
 for(let z=-8;z<8;z+=2.14)box(ship,s*3.76,1,z,.45,1.83,.58,K)
 box(ship,s*2.5,4,1.7,.83,4,.88,O);box(ship,s*2.5,5.95,1.7,.9,.67,.92,D)
}
box(ship,0,3.26,4.9,5.9,2.5,5.2,F);box(ship,0,4.76,4.9,6.44,.46,4.93,O)
box(ship,0,5.56,4.95,6.13,1.24,4.42,0x123b54,glass);box(ship,0,6.37,4.95,6.65,.49,4.81,F)
for(let s of [-1,1]){
 for(let k=-2;k<=2;k++)box(ship,k*1.22,5.52,4.95+s*2.23,.16,1.27,.15,F)
 for(let k=0;k<4;k++){box(ship,s*3.1,5.57,3+k*1.29,.16,1.26,.15,F);box(ship,s*2.98,3.62,3+k*1.21,.11,.7,.75,D)}
}
box(ship,0,7.96,5,.24,3.17,.24,F);box(ship,0,8.27,5,3.16,.22,.19,D);box(ship,0,9.64,5,.29,.36,.31,RED,beacon)
box(ship,0,7.08,5,1.52,1,1.48,O)
let freight=container(ship,O);freight.position.set(0,2.02,-3.4)
container(ship,0x127799).position.set(0,2.02,-6.49)
box(frc,0,.19,0,6.05,.89,2.08,O);box(frc,0,.54,0,6.37,.38,2.47,D);box(frc,.25,.87,0,4.77,.52,2.15,O)
box(frc,-.4,1.45,0,2.26,1.04,1.78,0x1c4558);box(frc,-.4,2.08,0,2.49,.3,1.98,O);box(frc,-2.96,1,0,.65,1,.82,K);box(frc,.22,2.36,0,.31,.29,.4,WHITE,emit)
function worker(g,col=O,officer=false){
 let m=group(g),legs=[],arms=[]
 box(m,0,.91,0,.54,.78,.39,col);box(m,0,.94,0,.57,.16,.43,F);box(m,0,1.43,0,.42,.44,.4,0xb67549)
 box(m,0,1.7,0,.52,.23,.51,officer?Y:F);box(m,0,1.58,.1,.55,.087,.56,Y)
 for(let s of [-1,1]){
 let l=group(m,.15*s,.62,0);box(l,0,-.31,0,.22,.62,.25,B);box(l,0,-.59,.07,.26,.18,.38,K);legs.push(l)
 let a=group(m,.35*s,1.21,0);box(a,0,-.27,0,.19,.6,.24,col);if(officer)box(a,0,-.82,0,.14,.67,.15,0xb4ff67,emit);arms.push(a)
 }
 return {m,legs,arms}
}
let hlo=worker(pad,0xa5d928,true);hlo.m.position.set(5.89,0,3.63)
const walkers=Array.from({length:6},(_,i)=>worker(scene,i%2?Y:O)),tech=Array.from({length:3},()=>worker(scene,0x238fb1))
const vehicles=[0,1].map(i=>{
 let m=group();box(m,0,.59,0,2.58,.76,1.36,i?F:Y)
 for(let s of [-1,1])for(let k of [-1,1]){box(m,s*.88,.39,k*.72,.67,.72,.3,K);box(m,s*.88,.39,k*.89,.34,.34,.087,G)}
 box(m,.23,1.43,0,1.24,1.02,1.22,D);box(m,.23,2,0,1.52,.18,1.38,i?F:Y);box(m,0,2.23,0,.28,.23,.34,O,emit)
 if(i){box(m,-.96,1.32,0,1.22,1.18,1.53,F);box(m,-.96,1.34,0,1.28,.45,1.59,RED)}
 else for(let s of [-1,1]){box(m,1.24,1.36,s*.49,.21,2.71,.21,K);box(m,1.98,.37,s*.49,1.65,.15,.17,D)}
 return {m,i,p:i?43:3,load:null,wait:0}
})
const hose=single(scene,.1,K)

scene.traverse(batch)
const randoms=Array.from({length:5400},rand)
const target=new T.WebGLRenderTarget(480,300,{magFilter:T.NearestFilter,minFilter:T.NearestFilter,depthTexture:new T.DepthTexture(480,300,T.UnsignedIntType)})
const mirror=new T.WebGLRenderTarget(256,170),mirrorCam=cam.clone()
const puddles=group(),puddleMat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{map:{value:mirror.texture},size:{value:new T.Vector2()},wet:{value:0}},vertexShader:`void main(){gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,fragmentShader:`uniform sampler2D map;uniform vec2 size;uniform float wet;void main(){vec2 uv=gl_FragCoord.xy/size;vec3 c=texture2D(map,vec2(1.-uv.x,uv.y)).rgb;gl_FragColor=vec4(.045+c*.87,.69*wet);
#include <colorspace_fragment>
}`})
const spots=Array.from({length:54},()=>[rand()*31-15.5,rand()*18-9,rand()*1.85+.51,rand()*.59+.24])
for(let [x,z,w,h] of spots){box(puddles,x,13.049,z,w,.02,h,WHITE,puddleMat);box(puddles,x+.23,13.05,z+.12,w*.56,.025,h*1.6,WHITE,puddleMat)}
batch(puddles)
const wetMesh=puddles.children[0],wetBases=Array.from({length:wetMesh.count},(_,i)=>{const base=new T.Matrix4();wetMesh.getMatrixAt(i,base);return base})

let lastWet=-1
const palette='0c1222 132139 182c40 204057 30516a 426782 5d8299 779baa 90afbc b3c9d0 d6e3e5 f7f7ed ffffff 0b3049 0a4666 0b577a 06668a 097a95 128ca6 129eb5 16b4c1 32c6c8 57d5d7 90e4e3 bcfcf3 08434c 166457 26816f 3aa084 32e48e adf986 321e32 582639 8d2b2c b42d22 da3522 f14923 ff6426 f98426 ff9e21 ffb918 ffda49 fff486 fff5be ffd692 eca36e b87346 885134 593f32 484147 625a5a 8b7b71 b6a796 d6c9b8 f5e5ce 27263e 434064 6d6487 a68798 da9783 fead87 142d69 1d5896 3485bd 2c4a50 1c3a40 13264e 1b3a66 27517f 4a4a78 8a6a90 c9b98f a99a78 ff7f8f 1c4466 173a58 235070'.split(' ')
function lab(hex){let {r,g,b}=C('#'+hex),l=Math.cbrt(.412221*r+.536333*g+.051446*b),m=Math.cbrt(.211903*r+.6807*g+.107397*b),s=Math.cbrt(.088302*r+.281719*g+.629979*b);return V(.210454*l+.793618*m-.004072*s,1.977998*l-2.428592*m+.450594*s,.025904*l+.782772*m-.808676*s)}

const names=['Osprey 4','Northstar','FRC-1','Deep-7','Crane','Forklift','Fuel cart'],units=names.map((name,i)=>({name,i,s:['Inbound','On station','On davit','In garage','Standby','Shuttling','Circulating'][i],age:0,due:[0,0,9,4,7,0,0][i]}))

let [flight,vessel,rescue,sub,lift,fork,fuel]=units
function state(a,s,msg){a.s=s;a.age=0;transition(a,s);logged(a,s);if(msg)radio(a.name,msg)}

const forward=(a,b,step)=>a+clamp(b-a,-step,step)
const station=s=>V(23*s,0,s>0?8:14)
let passDeparture=false,stationSide=1,shipRoute=[],transfer=0,extra=false,inspect=false,needsFuel=false,refueled=false,fuelAge=0,swap=0,orbit=0,patrol=0,dive=0,rope=1.4,frcH=8.9
ship.position.copy(station(1));heli.position.set(-23,27,9);heli.rotation.y=PI
const hvel=V(-1,0,-.5),hacc=V(),dp=()=>({v:V(),pitch:0,roll:0,dy:0}),sv=dp();let fv=dp()
let heading=PI,spin=1,locked=false,wavePitch=0
function buoy(g,f,dest,speed,heading,light=false){
 let p=g.position,v=f.v,delta=dest.clone().sub(p);delta.y=0
 let goal=delta.clone().multiplyScalar(light?2.4:1.12).clampLength(0,speed)
 let ax=clamp((goal.x-v.x)*1.85,-speed,speed),az=clamp((goal.z-v.z)*1.85,-speed,speed)
 v.x+=dt*(ax+clamp(wind,-26,26)*.007+.14*sin(time));v.z+=dt*(az+.11*cos(time))
 p.addScaledVector(v,dt)
 let yaw=g.rotation.y+angle(heading-g.rotation.y)*min(1,dt*(light?4:1.15)),L=light?1:5.7,W=light?2.3:3.1,far=g===frc?1:calm(p.x,p.z)
 let sx=sin(yaw),cz=cos(yaw),a=wave(p.x+sx*L,p.z+cz*L),b=wave(p.x-sx*L,p.z-cz*L),c=wave(p.x+cz*W,p.z-sx*W),d=wave(p.x-cz*W,p.z+sx*W)
 a*=far;b*=far;c*=far;d*=far
 let y=(a+b+c+d)*.25+(g===ship&&freight?-.23:0),force=(y-p.y)*(light?52:22)-f.dy*(light?5:6)
 f.dy+=dt*(light?max(-9.81,force):force);p.y+=f.dy*dt
 f.pitch+=dt*((clamp(atan2(b-a,2*L)*(light?1:.8),-.34,.34)-g.rotation.x)*15-f.pitch*5)
 f.roll+=dt*((clamp(atan2(c-d,2*W)*(light?.8:.45),-.24,.24)-g.rotation.z)*18-f.roll*5)
 g.rotation.set(g.rotation.x+f.pitch*dt,yaw,g.rotation.z+f.roll*dt,'YXZ')
 return delta.length()
}
function shipStep(){
 let dest=station(stationSide),heading=stationSide>0?0:PI
 if(vessel.s==='Away'){
 ship.visible=false
 if(!world.held&&!unsafe()&&time>=vessel.due){stationSide=side;ship.position.set(23*side,0,-73*side);transfer=0;ship.visible=true;state(vessel,'Inbound','Returning with fresh supplies.')}
 return
 }
 if(vessel.s==='On station'&&!job&&unsafe()){state(vessel,'Standing off','Standing offshore until seas ease.')}
 if(vessel.s==='Standing off'){dest=V(30*stationSide,0,9);if(!unsafe())state(vessel,'Inbound','Request permission to approach.')}
 if(vessel.s==='On station'&&!job){
 if(side!==stationSide){let s=stationSide
 shipRoute=[V(29*s,0,0),V(24*s,0,-21),V(-23*s,0,-21),V(-28*s,0,0)]
 stationSide=side;state(vessel,'Changing side','Taking the long way round the jacket.')}
 else if(transfer>=2&&!extra&&vessel.age>6&&freight){state(vessel,'Outbound','Clear of the crane. Under way.')}
 }
 if(vessel.s==='Outbound')dest.z=80*stationSide
 if(shipRoute.length){dest=shipRoute[0];heading=atan2(dest.x-ship.position.x,dest.z-ship.position.z)}
 let distance=buoy(ship,sv,dest,5.6,heading)
 if(shipRoute.length&&distance<2.2)shipRoute.shift()
 if(vessel.s==='Outbound'&&abs(ship.position.z)>64){
 state(vessel,'Away','Northstar clear. See you next run.');sorties++;vessel.due=time+19
 if(!freight){freight=container(ship,O);freight.position.set(0,2.02,-3.4)}
 }else if(['Changing side','Inbound'].includes(vessel.s)&&!shipRoute.length&&distance<.55&&sv.v.length()<.65){state(vessel,'On station','Holding station.');lift.due=time+1}
}
function rescueStep(){
 let s=rescue.s
 if(s==='On davit'&&!unsafe()&&time>=rescue.due){state(rescue,'Lowering','Lower away. Ready for patrol.');s=rescue.s}
 let home=V(-8,0,12.3)
 if(s==='Patrol'||s==='Returning'){
 let a=patrol-PI*.653,d=s==='Returning'?home:V(17.2*cos(a),0,-15.4*sin(a))
 if(world.activity&&!rescued&&patrol>3.75&&s==='Patrol'){d=trainingPoint;patrol=min(5.8,patrol)}
 let dist=buoy(frc,fv,d,12,atan2(-(d.z-frc.position.z),d.x-frc.position.x),true)
 if(s==='Patrol'){patrol+=dt*.65;if(patrol>TAU-.12)state(rescue,'Returning','All four legs clear. Coming alongside.')}
 else if(dist<.36&&fv.v.length()<1.2){frcH=frc.position.y;state(rescue,'Hoisting','Hooks secured. Take the weight.')}
 }else{
 frc.position.x=damp(frc.position.x,-8,4,dt);frc.position.z=damp(frc.position.z,12.3,4,dt);frc.rotation.y+=angle(-frc.rotation.y)*min(1,dt*3);frc.rotation.x*=1-dt*3;frc.rotation.z*=1-dt*3
 if(s==='Lowering'){frcH-=dt*1.62;if(frcH<=wave(-8,12)){patrol=0;state(rescue,'Patrol','Beginning search pattern.');fv=dp()}}
 if(s==='Hoisting'){frcH=min(8.9,frcH+dt*1.48);if(frcH>=8.9){state(rescue,'On davit','Secured in the cradle.');rescue.due=time+95;sorties++}}
 frc.position.y=frcH
 }
 cables.forEach((m,i)=>{let x=i?2.14:-2.14;m.visible=!['Patrol','Returning'].includes(rescue.s);line(m,V(-8+x,15,12.35),V(-8+x,frc.position.y+1,12.35),.083)})
}
function subStep(){
 if(sub.s==='In garage'&&!unsafe()&&time>=sub.due)state(sub,'Lowering','Moonpool clear. Paying out tether.')
 let p=rov.position,anchor=V(0,10.85,0),dest=V(0,8.6,0)
 if(sub.s==='Lowering'){dest.y=-2.1;rope=min(16,rope+dt*2);if(p.y< -1.48){dive=0;path3.copy(p);state(sub,'Inspecting',missions[world.mission])}}
 else if(sub.s==='Inspecting'){
 const [x,y,z]=jobs[world.mission],far=roam3.set(x,y,z).sub(path3).length();if(far>.05)path3.addScaledVector(roam3,min(1,dt*2.5/far))
 dest.copy(path3);dest.x+=.5*sin(time*.6);dest.y+=.3*sin(time*.9);if(world.mission===1)dest.x+=7*sin(dive*1.2)
 if(far<1.2)dive+=dt*(world.fault===6?.12:.3)
 if(dive>TAU){state(sub,'Recovering','Inspection complete. Returning to pool.')}}
 else if(sub.s==='Recovering'){
 roam3.set(0,-1.85,0).sub(path3);const far=roam3.length();if(far>.05)path3.addScaledVector(roam3,min(1,dt*3/far));dest.copy(path3);if(far<.3&&hypot(p.x,p.z)<.9){state(sub,'Winching','Under the A-frame. Winching up.')}}
 else if(sub.s==='Winching'){rope=max(1.4,min(rope,p.distanceTo(anchor)+1)-dt*1.9);if(p.y>8.48&&rope<=1.5){state(sub,'In garage','Cage docked. Umbilical secure.');sub.due=time+80;sorties++}}
 else rope=1.4
 if(sub.s==='Inspecting'||sub.s==='Recovering')rope=forward(rope,p.distanceTo(anchor)+1.4,dt*4)
 let pull=anchor.clone().sub(p),ext=max(0,pull.length()-rope-.86)
 let acc=dest.sub(p).multiplyScalar(5);acc.y+=-9.81+8.83*clamp((1.3-p.y)/2)
 if(sub.s==='Winching')acc.y=-2
 acc.addScaledVector(pull.normalize(),ext*78);acc.addScaledVector(rovVel,-3.7)
 rovVel.addScaledVector(acc,dt);p.addScaledVector(rovVel,dt);{const [x,,z]=looks[world.mission],a=sub.s==='Inspecting'?atan2(x-p.x,z-p.z):rov.rotation.y;rov.rotation.set(.1*rovVel.z,rov.rotation.y+angle(a-rov.rotation.y)*min(1,dt*1.6),-.1*rovVel.x,'YXZ')}
 line(tether,anchor,p.clone().add(V(0,.83,0)),.083);searchLight.position.copy(p).add(roam3.set(sin(rov.rotation.y)*2.2,.1,cos(rov.rotation.y)*2.2))
}
let job=null,boomYaw=.07,reach=17,tip=V(21,35,8),pivot=V(),cable=9,sway=V(0,-9,0),swayV=V(),bayLock=-1,manual=false
const toShip=()=>ship.localToWorld(V(0,2.02,-3.4))
function canLand(){
 // Protected final extends horizontally downwind of the pad.
 if(job||airClosed())return false
 let r=tip.clone().sub(pad.position)
 return (r.x*side<0||abs(r.z)>.20*abs(r.x))&&tip.x>10
}
function startJob(){
 let load=!!freight,truck=vehicles[0],i=stock.findIndex((v,k)=>!!v!==load&&k!==truck.reserved)
 if(i===-1&&!truck.work){i=stock.findIndex(v=>!!v!==load);if(i===truck.reserved)truck.reserved=null}
 if(i<0)return
 bayLock=i;job={load,i,phase:0};state(lift,'Slewing',load?'Taking cargo to C'+(i+1)+'.':'Backload from C'+(i+1)+'.')
 manual=false;extra=false
}
function craneStep(){
 if(!world.held&&!unsafe()&&!job&&!locked&&vessel.s==='On station'&&stationSide===side&&(manual||time>=lift.due&&(transfer<2||!freight)))startJob()
 if(job&&unsafe()&&!job.rush){job.rush=true;if(job.phase<2)job.phase=5;else if(job.phase<5&&!job.load){job.load=job.back=true;job.phase=3}}
 let j=job,goal=V(17,19,-6),targetY=20
 if(j){
 let from=j.phase<3,isBoat=j.load===from
 goal=isBoat?toShip():bays[j.i].clone()
 if(j.phase===1||j.phase===4)targetY=goal.y
 if(j.phase===5)targetY=19
 }
 let ray=goal.clone().sub(crane.position),r=hypot(ray.x,ray.z),desired=-atan2(ray.z,ray.x)
 if(j&&desired>1.52)desired-=TAU
 if(j&&j.i===2&&goal.z===bays[2].z)desired=atan2(-ray.z,ray.x)
 // Route the hook around the front edge instead of over the derrick.
 if(j&&desired< -PI&&boomYaw>-.9&&reach>9)r=8
 let movingUnder=vehicles.some(v=>v.crossing),hold=j&&movingUnder&&(j.phase===3&&!j.rush||j.phase===1||j.phase===4)||j&&world.held&&!j.rush
 let old=tip.clone()
 if(!hold){
 let newYaw=forward(boomYaw,desired,dt*min(.58,max(.08,sqrt(abs(desired-boomYaw)*1.02)),.085+(j?.slew||.52)))
 // Limit reach when swinging past the accommodation block.
 if(newYaw< -3.12||newYaw>1.45)r=min(r,12)
 if(j)j.slew=min(.5,(j.slew||0)+dt*.48);boomYaw=newYaw;reach=forward(reach,r,dt*5.25)
 }
 let high=j?max(7,15-abs(reach-14)*.43)-(j.phase>=2&&j.phase<=4?.23:0):14
 let liftHeight=forward(tip.y-21,high,dt*5)
 tip.set(4+reach*cos(boomYaw),21+liftHeight,crane.position.z-reach*sin(boomYaw))
 crane.rotation.y=boomYaw;jib.rotation.z=atan2(liftHeight,reach);jib.scale.x=hypot(liftHeight,reach)/22
 stays.forEach((m,i)=>line(m,V(0,6,i?1:-1),V(reach,liftHeight+2,i?.71:-.71),.093))
 let distance=hypot(tip.x-goal.x,tip.z-goal.z),desiredLen=tip.y-targetY-3
 let prevCable=cable
 if(!hold)cable=forward(cable,desiredLen,dt*4.5)
 // Spherical pendulum in the accelerating frame of the boom tip.
 // The tension constraint removes radial velocity after each winch step.
 let speed=tip.clone().sub(old).multiplyScalar(1/dt),acc=speed.clone().sub(pivot).multiplyScalar(1/dt)
 pivot.copy(speed);acc.clampLength(0,21)
 let precision=j&&(j.phase===1||j.phase===4)&&abs(cable-desiredLen)<4
 let force=V(wind*.016+.14*sin(time),-9.81,.14*cos(time*1.6)).sub(acc)
 force.addScaledVector(swayV, -1.04-2*(cable-prevCable)/(cable*dt))
 // Tag lines damp the load for the last four metres.
 if(precision)force.add(V(-4.8*sway.x,0,-4.8*sway.z)).addScaledVector(swayV,-2.9)
 let axis=sway.clone().normalize()
 force.addScaledVector(axis,-axis.dot(force))
 swayV.addScaledVector(force,dt)
 sway.addScaledVector(swayV,dt).setLength(cable)
 axis.copy(sway).normalize()
 swayV.addScaledVector(axis,-axis.dot(swayV))
 hook.position.copy(tip).add(sway);hook.position.y-=3;hook.rotation.y=-.16*sway.x
 line(wire,tip,hook.position.clone().add(V(0,3,0)),.103)
 if(!j)return
 if(hold){lift.s='Holding';return}
 lift.s=['Slewing','Hooking','Hoisting','Transferring','Landing load','Retracting'][j.phase]
 if(distance>.28||abs(cable-desiredLen)>.19||abs(liftHeight-high)>.1||precision&&hypot(sway.x,sway.z)>.36)return
 if((j.phase===1&&j.load||j.phase===4&&!j.load)&&abs(sv.dy)>.63&&(j.wait=(j.wait||0)+dt)<4){if(!j.called){j.called=true;radio('Deck','Hold there. Vessel coming up.')}return}
 if(j.phase===1){
 radio('Deck','Slings secured.')
 j.box=j.load?freight:stock[j.i];hook.add(j.box);j.box.position.set(0,0,0)
 if(j.load)freight=null;else stock[j.i]=null
 }else if(j.phase===4){
 if(j.load){stock[j.i]=j.box;scene.add(j.box);j.box.position.copy(bays[j.i])}
 else{freight=j.box;ship.add(j.box);j.box.position.set(0,2.02,-3.4)}
 if(j.back)record('Crane','Load set down before the storm');else{transferDone(j);deckOps++;transfer++}radio('Deck',j.load?'Bay C'+(j.i+1)+' received.':'Backload landed on Northstar.')
 }else if(j.phase===5){job=null;bayLock=-1;state(lift,'Standby','Hook clear. Parking the boom.');lift.due=time+4;vessel.age=0;return}
 j.phase++
}
function goAround(reason){locked=false;orbit=0;state(flight,'Go-around',reason+' Rejoining into wind.')}
function windShift(){
 side=dir;shift=0;radio('Control',dir>0?'Wind now from the west.':'Wind now from the east.')
 if(['Inbound','Holding','Short final','Inspection','Rejoining'].includes(flight.s))goAround('Approach reversed.')
 if(vessel.s==='Changing side')radio('Northstar','Finishing this turn before crossing.')
}
function helicopterStep(){
 let p=heli.position,s=flight.s,goal=V(-21,17.04,4),speed=8,landed=['Crew change','Refueling','Starting'].includes(s),nose=side>0?PI:0
 let cross=wind*.045*sin(time*.72)+wind*.053
 wavePitch=atan2(wave(-16,4)-wave(-26,4),10)
 if(s==='Away'){
 heli.visible=false
 if(!airClosed()&&time>=flight.due){nextFlight();state(flight,'Inbound',aircraft[world.plane][1]+' inbound. Request landing.');p.set(67*side,35,24);hvel.set(0,0,0);heli.visible=true;spin=1}
 return
 }
 if(airClosed()&&['Holding','Inspection','Inbound','Rejoining','Go-around'].includes(s)&&flight.age>6){locked=false;state(flight,'Departing','Diverting to the coast.');s='Departing'}
 if(s==='Inbound'){
 goal.set(-21+side*5,27,13)
 if(p.x>-6)goal.set(-10,32,26)
 if(flight.age>4.5&&p.distanceTo(goal)<2.7&&goal.x!==-10)state(flight,'Holding','Established at the approach gate.')
 }else if(s==='Holding'){
 goal.set(-21+side*5,26,13)
 if(canLand()&&flight.age>1.2){locked=true;state(flight,inspect?'Inspection':'Short final',inspect?'Low pass over the H.':'Boom clear. Cleared to land.')}
 }else if(s==='Go-around'||s==='Rejoining'){
 orbit+=dt*.52
 goal.set(-21+side*14*cos(orbit),30+2*sin(orbit),6+15*sin(orbit))
 if(orbit>TAU-.25)state(flight,'Inbound','Turning onto the new heading.')
 }else if(s==='Inspection'){
 goal.set(-21+side*clamp(9-flight.age*2.3,-8,8),21.7,5.65);speed=4
 if(flight.age>8){inspect=false;locked=false;orbit=0;if(passDeparture){passDeparture=false;state(flight,'Lifting','Pass complete. Climbing out.')}else state(flight,'Rejoining','Pass complete. Circling back.')}
 }else if(s==='Short final'){
 let horizontal=hypot(p.x+21,p.z-4);speed=4.6
 goal.y=17.04+min(8,horizontal*.84)
 if(!canLand()||abs(wavePitch)>.154&&p.y<22)goAround(airClosed()?'Weather hold.':!canLand()?'Boom in sector.':'Swell over limit.')
 else if(p.y<17.18&&horizontal<.32){state(flight,'Crew change',touchdowns[world.plane]);swap=0;refueled=false;locked=false;hvel.set(0,0,0);p.copy(pad.position)}
 }else if(landed){
 spin=forward(spin,s==='Starting'?1:0,dt*(s==='Starting'?.31:.305))
 if(s==='Crew change'){swap=clamp((flight.age-3.4)/9);if(swap>=1){needsFuel=true;state(flight,'Refueling',departures[world.plane])}}
 if(s==='Refueling'&&refueled&&airClosed()){};if(s==='Refueling'&&refueled&&canLand()){locked=true;state(flight,'Starting','Fuel clear. Engines starting.')}
 if(s==='Starting'&&airClosed()){locked=false;state(flight,'Refueling');radio('Control','Weather standby. Secure the deck.')}else if(s==='Starting'&&spin>=1){state(flight,'Lifting','Lifting for perimeter sweep.');swap=0}
 }else if(s==='Lifting'){
 goal.y=29;speed=4
 if(p.y>27.3){locked=false;orbit=PI;if(inspect){passDeparture=true;state(flight,'Holding','Request low pass before departure.')} else state(flight,'Sweep','Clear of the deck. Beginning sweep.')}
 }else if(s==='Sweep'){
 orbit+=dt*.37;goal.set(36*cos(orbit),36+2*cos(2*orbit),30*sin(orbit));speed=13;nose=atan2(-cos(orbit),-sin(orbit))
 if(orbit>=3*PI)state(flight,'Departing','Sweep complete. Heading home.')
 }else if(s==='Departing'){
 goal.set(-side*102,43,25);speed=17
 if(abs(p.x)>85){state(flight,'Away','Traffic in sight.');flight.due=time+(inspect?2:75);sorties++}
 }
 if(!landed){
 let err=goal.clone().sub(p),desired=err.multiplyScalar(1.52).clampLength(0,speed),windV=V(wind*.12,0,cross)
 let drag=hvel.clone().sub(windV).multiplyScalar(-.38)
 let command=desired.sub(hvel).multiplyScalar(2.65).addScaledVector(windV,-.38).clampLength(0,8.6)
 const liftForce=9.81+command.y+sin(time*4)*.16*clamp((p.y-18)/6)+(s==="Short final"?.13*clamp(21-p.y):0)
 hacc.set(command.x,liftForce-9.81,command.z).add(drag);hvel.addScaledVector(hacc,dt);p.addScaledVector(hvel,dt)
 if(s==='Short final')p.y=max(17.04,p.y)
 heading+=angle(nose+atan2(cross*side,9)-heading)*min(1,dt*2.5)
 heli.rotation.set(damp(heli.rotation.x,clamp((hacc.z*cos(heading)+hacc.x*sin(heading))*.034,-.26,.26),3,dt),heading,damp(heli.rotation.z,clamp((hacc.z*sin(heading)-hacc.x*cos(heading))*.036,-.26,.26),3,dt),'YXZ')
 }else{heli.rotation.x=heli.rotation.z=0;p.copy(pad.position)}
 rotor.rotation.y+=dt*spin*aircraft[world.plane][4];tail.rotation.z+=dt*spin*41
 hlo.arms.forEach((a,i)=>a.rotation.z=(i?1:-1)*(locked?2.5+.55*sin(6*time):.37))
 tech.forEach((t,i)=>{
 let q=clamp(swap*1.5-i*.23),m=t.m
 m.visible=s==='Crew change'&&q>0&&q<1
 if(m.visible){let k=q<.48?q/.48:1-(q-.48)/.52;m.position.set(mix(-20,-6,k),17-4*clamp((k-.45)*3),mix(5,2,k)+sin(q*PI)*1.4);m.rotation.y=q<.48?1.6:-1.6;t.legs.forEach((l,j)=>l.rotation.x=sin(time*9+j*PI))}})
}
// One-way service road, measured in metres along its centreline
const length=92
function road(p){p=(p+length)%length
 if(p<30)return V(-15+p,13.06,8)
 if(p<46)return V(15,13.06,38-p)
 if(p<76)return V(61-p,13.06,-8)
 return V(-15,13.06,p-84)}
const forwardGap=(p,q)=>(q-p+length)%length

function groundStep(){
 let wash=spin>.25&&heli.visible&&heli.position.y<23&&heli.position.distanceTo(pad.position)<11
 hose.visible=false
 for(let a of vehicles){
 let i=a.i,m=a.m,other=vehicles[1-i],u=i?fuel:fork,point=road(a.p),ahead=road(a.p+2.6)
 // The next 1.15 m span is exclusive, with braking room for the forks.
 let span=p=>Math.floor(p/1.15)%80
 a.nextSpan=span(a.p+1.15)
 let resource=forwardGap(a.p,other.p)<(a.load?6.2:4.8)+(a.queued?1.8:0)||a.nextSpan===span(other.p),rotorHazard=wash&&(a.p>72||a.p<10)
 a.queued=resource;let active=job&&job.phase<=4,zone=active&&a.p>6&&a.p<26
 let under=active&&point.distanceTo(V(hook.position.x,13,hook.position.z))<3.2
 if(active&&(!a.wasActive&&zone||under)){a.crossing=true;a.work=0}
 if(!zone&&!under)a.crossing=false
 a.wasActive=!!active
 let yieldLoad=active&&!a.crossing&&(a.p>=3&&a.p<=26)
 let obstacle=stock.some((v,k)=>v&&k!==a.reserved&&ahead.distanceTo(bays[k])<2.33)
 let stop=resource||rotorHazard||yieldLoad||obstacle
 if(a.crossing&&!resource)stop=false
 if(active&&a.work)a.work=0
 let speed=i?5.6:4.1;if(forwardGap(a.p,other.p)<8)speed=min(speed,3.85)
 if(!i){
 a.depart=max(0,(a.depart||0)-dt)
 if(a.reserved==null&&!a.depart){
 let choices=[0,1,2].filter(k=>!!stock[k]!==!!a.load&&k!==bayLock)
 choices.sort((l,r)=>forwardGap(a.p,15+bays[l].x)-forwardGap(a.p,15+bays[r].x))
 let k=choices.find(k=>k!==a.lastBay)??choices[0]??-1
 if(k!==-1)a.reserved=k
 }
 if(a.reserved!=null){
 let k=a.reserved,target=15+bays[k].x
 if(forwardGap(a.p,target)<.16&&!stop&&!active){
 stop=true;a.work=(a.work||0)+dt
 if(a.work>1.3){
 if(a.load){scene.add(a.load);a.load.position.copy(bays[k]);a.load.rotation.set(0,0,0);stock[k]=a.load;a.load=null;deckOps++}
 else if(stock[k]){a.load=stock[k];stock[k]=null;m.add(a.load);a.load.position.set(2.45,.48,0);a.load.rotation.y=PI/2}
 a.work=0;a.reserved=null;a.lastBay=k;a.depart=1.4
 }
 }else if(forwardGap(a.p,target)<1&&!active)speed=1.5
 }
 }
 if(i&&needsFuel&&a.p>=.5&&a.p<=.75&&!wash){
 stop=true;fuelAge+=dt;hose.visible=true;line(hose,V(-14.46,14.55,8),V(-19.65,18.04,5),.12)
 if(fuelAge>5.5){needsFuel=false;refueled=true;fuelAge=0}
 }
 if(stop){a.wait+=dt;if(a.wait>90){a.pass=4;a.wait=0;radio('Control',u.name+' take the bypass.')}}else a.wait=0
 if(a.pass>0){a.pass-=dt;stop=false;speed=1.75}
 if(!stop)a.p=(a.p+dt*speed)%length
 let status=stop?i&&hose.visible?'Fueling':a.work?'Handling':resource?'Waiting':rotorHazard?'Rotor hold':'Yielding':a.crossing?'Clearing':i?needsFuel?'To helideck':'Circulating':a.load?'Loaded':'Shuttling'
 if(u.s!==status)state(u,status)
 point=road(a.p);let front=road(a.p+1.3),theta=atan2(point.z-front.z,front.x-point.x)
 if(a.work&&!a.crossing){theta=PI*.5;point.z-=.69*clamp(a.work*2)}
 if(a.pass>0){point.x+=sin(theta)*1.85;point.z+=cos(theta)*1.85}
 m.position.copy(point);m.rotation.y+=angle(theta-m.rotation.y)*min(1,dt*9)
 }
 walkers.forEach(({m,legs,arms},i)=>{
 let ph=time*(.26+i*.016)+i*1.48,k=(1-cos(ph))*.5
 m.position.set(mix(-5.8,12.3-i,k),13.1,1.51+(i%3)*.63+sin(k*PI)*.76)
 if(i>=4)m.position.set(-12+k*22,7.04,6.6+(i-4)*.69)
 m.rotation.y=sin(ph)>0?1.57:-1.57
 legs.forEach((l,j)=>{l.rotation.x=.68*sin(time*8.2+j*PI+i)*sin(ph);arms[j].rotation.x=-l.rotation.x})
 })
}
function simulate(delta){
 dt=delta;time+=dt;tickWorld();units.forEach(a=>a.age+=dt)
 if(dir!==side){shift+=dt;if(shift>=3.2)windShift()}
 wind=damp(wind,dir*(climate()[1]+(storm?4:1.1)*sin(time*(storm?1.8:.27))+gust()),.83,dt)
 seaPhase+=dt*clamp(wind,-24,24)/18;big=clamp((swell-3.4)/2.6);cloudDrift+=dt*wind/18
 swell=damp(swell,climate()[2]+.15*sin(time*.31),.14,dt)
 rain=forward(rain,climate()[3],dt*.46);wet=clamp(wet+dt*(raining?.1:-.042));shiftStep()
 shipStep();rescueStep();subStep();craneStep();if(job?.rush){craneStep();if(job)craneStep()}helicopterStep();groundStep()
 let p=V(0,0,0)
 links.forEach(({m,v,p:q},i)=>{
 
 v.addScaledVector(V(wind*.99,-7+sin(time*4-i*.48)*2,sin(time*4-i*.47)*3.3),dt);v.multiplyScalar(1-dt*3.7)
 q.addScaledVector(v,dt)
 let axis=q.clone().sub(p).normalize();q.copy(p).addScaledVector(axis,.42);v.addScaledVector(axis,-v.dot(axis));line(m,p,q,.77-i*.044);p=q
 })
}

const world={clock:34920,rate:60,season:1,held:false,burn:0,burnAt:0,bit:1041,pull:false,snow:0,aurora:0,auroraAt:0,event:-1,eventEnd:0,sight:[],gale:false,weather:1,auto:true,frontAt:116,plane:0,mission:0,cycle:0,pipe:7,water:83,fuel:86,food:75,parts:6,health:96,depth:1041,drill:0,phase:4,fault:-1,repair:0,incidentAt:260,order:0,trip:0,log:[],seen:[],traffic:0,flashes:0,lightning:0,watch:1,activity:0,urgent:false,power:0,shipments:0}
// wind, swell, rain, how far you can see
const climates=[['',9,1.3,0,18],['',17,2.4,0,16],['',19,2.8,0,11],['',14,2.1,.34,6.5],['',26,3.3,.95,4],['',6,1.1,0,1.2],['',46,6.3,1,3],['',35,4.9,0,11],['',19,2.9,0,4.5]]
const climate=()=>climates[world.weather],gust=()=>sin(time*1.13)*sin(time*.17)**8*climate()[1]*.126,tide=()=>.62*sin(time*.00843+.6),falling=()=>cos(time*.00843+.6)<0
const aircraft=[['Osprey 4','Osprey four',O,1,24],['Kestrel 2','Kestrel two',0xffbf16,.81,28],['Guardian 9','Guardian nine',0xd32a2e,1.13,21],['Petrel 6','Petrel six',0x0cb7c7,.72,32],['Atlas 8','Atlas eight',0x366bb0,1.09,20]]
const touchdowns=['On deck. Swapping three technicians.','Utility crew on deck.','On deck. Taking the patient.','On deck. Collecting inspectors.','On deck. Unloading equipment.']
const departures=['Three aboard. Request fuel cart.','Cabin secure. Ready for lift.','Patient aboard. Ready for lift.','Cabin secure. Ready for lift.','Cargo secured. Ready for lift.']
const missions=['Floodlights on. Checking jacket welds.','Surveying the pipeline.','Checking for corrosion.','Checking the sensor.','Recovering a dropped tool.','Measuring marine growth.','Inspecting the power cable.','Investigating sonar contact.']
const durations=[29,4,7,7,5,6]
const failures=['Checking a deck light.','Crane sensor fault.','Hydraulic pressure low.','Cargo latch jammed.','Generator temperature alarm.','Replace the windsock.','Tether tension high.','Emergency lighting active.','Medical transfer has priority.','All stations, rescue exercise.','Fire team, stand by.','Electrical test complete.','Muster at the west stair.','Supply run delayed.','Radio check. Read you five.']
const cargo=['Drill pipe','Fresh water','Diesel','Provisions','Spares','Frozen food','Robot tools','Chemicals','Pump motor','Paint']
const closedWeather=()=>world.weather===6||world.weather===7,unsafe=()=>closedWeather()||[1,2,3,7,12].includes(world.fault)||swell>4.72,airClosed=()=>closedWeather()||world.weather===5||[7,10,12].includes(world.fault)
const hour=()=>world.clock/3600%24,activeDrill=()=>!world.pull&&world.bit>=world.depth-.5&&!closedWeather()&&![2,4,7,12].includes(world.fault)&&world.pipe>0&&world.health>18&&world.fuel>1
let visibility=16,blackout=false,nextBolt=4,thunderAt=0,planeChoice=-1
function record(who,msg){
 world.log.unshift([Math.floor(world.clock),who,msg]);world.log.length=min(140,world.log.length)
}
function setHour(hh){hushNow();world.clock=Math.floor(world.clock/86400)*86400+hh*3600;world.watch=Math.floor((hour()+6)/12)%2}
function front(i,automatic=true){
 let old=closedWeather()
 world.weather=i;world.frontAt=time+(automatic?90+rand()*110:150)
 storm=closedWeather();raining=climate()[3]>.1
 if(storm&&!old)radio('Control','Weather standby. Secure the deck.')
 else if(!storm&&old)radio('Control','Weather restrictions lifted.')
 else radio('Weather',['Winds easing.','Visibility improving.','Pressure falling.','Moderate rain.','Moderate rain.','Fog bank approaching.','Storm warning.','Storm warning.','Sleet on the upper deck.'][i])
 nextBolt=time+2
}
function incident(i){
 if(world.fault!==-1){toast('Finish the current response first');return}
 world.responded=false;world.fault=i;world.repair=0;record('Control',faultNames[i]);world.incidentAt=time+320+rand()*300
 radio(i===6?'Deep-7':i===13?'Northstar':i<6?'Engineering':'Control',failures[i])
 if(i===7){radio('Control','Emergency generator online.');blackout=true}
 if(i===8){world.urgent=true;flight.due=time}
 if(i===9){rescued=false;rescue.due=time;world.activity=1;rescued=false}
 if(i===6)sub.due=time
 if(i===13)vessel.due=max(vessel.due,time+48)
 if([4,7,8,9,10,12].includes(i))cue('alarm',V(1,20,3))
}
function transition(a,s){
 if(a===sub&&s==='In garage')world.mission=(world.mission+1)%missions.length
 if(a===flight){if(s==='Crew change')world.trip++;
 if(s==='Holding')radio('Control','Helideck, prepare for arrival.')
 if(s==='Crew change')cue('touch',heli.position)
 if(s==='Starting')cue('start',heli.position)
 if(s==='Away')world.traffic++
 }
 if(a===vessel&&s==='On station')cue('horn',ship.position)
 if(a===vessel&&s==='Away')world.order=chooseCargo()
 if(a===rescue&&s==='Patrol')cue('splash',frc.position)
}
function nextFlight(){
 world.plane=world.urgent?2:planeChoice>=0?planeChoice:(world.plane+1)%5;world.urgent=false;planeChoice=-1
 paintAircraft()
}
function chooseCargo(){
 let values=[world.pipe*12,world.water,world.fuel,world.food,world.parts*13],k=values.indexOf(min(...values))
 return min(...values)<52?k:(world.shipments+1)%9
}
function transferDone(j){
 cue('metal',hook.position)
 if(j.load){
 let k=world.order;world.shipments++;let resource=['pipe','water','fuel','food','parts','food','parts','pipe','parts'][k]
 world[resource]=min(['parts','pipe'].includes(resource)?12:100,world[resource]+({pipe:6,parts:4}[resource]||34))
 j.box.userData.manifest=cargo[k];if(k===0||k===4)radio('Deck',k===0?'Pipe rack stocked.':'Replacement parts received.');record('Stores',j.box.userData.serial+', '+cargo[k].toLowerCase()+' to bay C'+(j.i+1))
 }else{record('Stores',j.box.userData.serial+' goes back to shore');j.box.userData.manifest='Backload'}
}
function tickWorld(){
 let a=world;{const day=Math.floor(a.clock/86400);a.clock+=a.rate*dt;a.cycle=Math.floor(a.clock/86400);if(a.cycle>day&&a.cycle%7===0)a.season=(a.season+1)%4}
 const duty=Math.floor((hour()+6)/12)%2
 if(a.watch!==duty){a.watch=duty;radio('Control',duty?'Day shift, report to control.':'Night watch, check the perimeter.')}
 if(a.auto&&time>a.frontAt){
 // What may follow what. Snow only comes in winter, fog mostly in spring and autumn.
 const paths=[[1,1,2,5],[0,2,3,7],[1,3,4,5],[2,4,1],[2,3,6],[0,1,3],[4,7,2],[1,6,2],[1,2,8]]
 if(a.season===3)paths[1].push(8),paths[2].push(8,8)
 let list=paths[a.weather];if(rand()<.3)dir*=-1;front(list[Math.floor(rand()*list.length)])
 }
 visibility=damp(visibility,climate()[4],.26,dt)
 if(a.weather===6&&time>nextBolt){nextBolt=time+6+rand()*15;a.lightning=1;thunderAt=time+.7+rand()*3.4}
 if(thunderAt&&time>thunderAt){cue('thunder',V(-19,36,-21));thunderAt=0}
 a.lightning=max(0,a.lightning-dt*2.7)
 if(time>a.incidentAt&&a.fault===-1)incident([0,1,2,3,4,5,8,13][Math.floor(rand()*8)])
 let f=a.fault
 if(f!==-1){
 a.repair+=dt*(teamOnSite()?1.15:.5)
 if(a.repair>(f===9?26:f===7?10:16)){
 if(f<=5){a.parts=max(0,a.parts-1);a.health=min(100,a.health+9)}
 a.fault=-1;a.activity=0;blackout=false;radio('Control',f===7?'Main bus restored.':f===6?'Line clear.':f>=8?'Exercise complete. Resume operations.':'Maintenance complete.')
 }}
 let can=activeDrill()
 a.power=blackout?26:34+(can?31:0)+(job?13:0)+(night>.5?7:0)+(sub.s==='In garage'?0:5)
 a.fuel=max(0,a.fuel-a.power*.00039*dt);a.water=max(0,a.water-.02*dt);a.food=max(0,a.food-.018*dt)
 if(can){
 a.phase+=dt
 if(!a.drill){a.depth+=.93*dt;a.bit=a.depth;a.health-=.012*dt}
 if(a.phase>=durations[a.drill]){
 a.phase=0;a.drill=(a.drill+1)%6
 if(a.drill===1){cue('stop',V(0,21,-3));radio('Drill floor','Rotation stopped.')}
 if(a.drill===4)radio('Drill floor','Checking circulation.')
 if(a.drill===2)radio('Drill floor','Taking up slack.')
 if(a.drill===3)cue('metal',V(0,16,-4))
 if(a.drill===4){a.pipe--;radio('Drill floor','Pipe section connected.')}
 if(!a.drill){if(a.parts&&a.health<68){a.parts--;a.health+=25}radio('Drill floor','Drilling resumed.');record('Drill floor','Down to '+Math.round(a.depth)+' m')}
 }}
 if(!a.pipe||a.fuel<8||a.health<28){vessel.due=min(vessel.due,time+2);a.order=!a.pipe?0:a.fuel<8?2:4;if(a.health<28&&a.parts&&a.fault===-1)incident(2)}
 personnelStep();fleetStep();wildStep();operations()
}
let operationsStamp=0,lastFuel=false
function operations(){
 if(world.activity&&rescue.s==='Patrol'&&!rescued&&hypot(frc.position.x-trainingPoint.x,frc.position.z-trainingPoint.z)<2.62){
 rescued=true;radio('FRC-1','Recovery complete.')
 }
 if(time<operationsStamp)return
 operationsStamp=time+.44
 if(lastFuel!==hose.visible){lastFuel=hose.visible;radio('Deck',lastFuel?'Fuel hose connected.':'Fuel line clear.')}
 if(locked&&flight.s==='Short final'&&flight.age<.45)radio('Deck','Landing lights on.')
 if(flight.s==='Crew change'&&abs(flight.age-3.68)<.22)radio('Deck','Chocks in position.')
 if(job&&job.phase!==job.reported){
 job.reported=job.phase
 if(job.phase===1&&job.load)radio('Crane','Lowering to the aft deck.')
 if(job.phase===3)radio('Crane','Load clear.')
 if(job.phase===4&&!job.load)radio('Deck','Landing zone clear.')
 }
 if(world.fault===9&&rescue.s==='Lowering'&&rescue.age<.45)radio('FRC-1','Beginning search pattern.')
 if(world.fault===9&&rescue.s==='Patrol'&&rescue.age<.45)radio('FRC-1','Survivor in sight.')
 if(world.fault>=0&&world.repair>3.65&&world.repair<4.24&&!world.responded){world.responded=true;if(world.fault<6)radio('Engineering','Fault isolated. Repair in progress.')}
 if(sub.s==='Inspecting'&&world.mission===4&&dive>2.1&&dive<2.22)radio('Deep-7','Manipulator deployed.')
}


// Five levels of work spaces, furnishings and deck hardware
function model(x,y,z,parent=scene){return group(parent,x,y,z)}
const plant=model(0,0,0),rooms=[],chairs=[],monitors=emit.clone(),doorLeaves=[]
const lampMat=new T.MeshBasicMaterial({color:0xffce78})
// The four floors of the living quarters. Cut open for the cameras: two whole walls, two low ones, and the floors below stay closed.
const stories=[],seats={1:[],3:[]}
for(let k=0;k<4;k++){
 const g=model(-9.6,[13.04,15.25,17.48,20.1][k],-3.3),tint=[0x7f98a8,0xd8794a,0x4f9c98,0x3f6f8c][k],wall=[0xe9e4d2,0xf3e6c8,0xe6e8e0,0xdfe6e6][k];rooms.push(g)
 // Floor in long boards or square tiles
 box(g,0,.02,0,10,.1,8,0x2b4256)
 for(let i=0;i<10;i++)for(let j=0;j<(k===1||k===2?2:8);j++){const n=(i*7+j*13)%5;if(k===1||k===2)box(g,-4.5+i,.1,(j-.5)*3.9,.96,.06,3.86,n<2?0xa9744a:n<4?0xb47d50:0x9c6a43);else box(g,-4.5+i,.1,-3.45+j*.98,.96,.06,.94,(i+j)%2?0x4d7088:0x557a92)}
 // Back and left wall, with a painted lower half and a dark cut edge on top
 box(g,0,1.1,-3.95,10,2.1,.14,wall);box(g,0,.48,-3.86,10,.74,.05,tint);box(g,0,.87,-3.85,10,.07,.07,WHITE);box(g,0,2.2,-3.95,10.16,.12,.24,D)
 box(g,-4.95,1.1,0,.14,2.1,8,wall);box(g,-4.86,.48,0,.05,.74,8,tint);box(g,-4.85,.87,0,.07,.07,8,WHITE);box(g,-4.95,2.2,0,.24,.12,8.1,D)
 // Low walls towards the camera
 box(g,0,.3,3.95,10,.52,.14,wall);box(g,0,.6,3.95,10.16,.12,.24,D);box(g,4.95,.3,0,.14,.52,8,wall);box(g,4.95,.6,0,.24,.12,8.1,D)
 // Windows in the left wall look out to sea
 for(const z of [-2.4,.1,2.6]){box(g,-4.86,1.48,z,.06,1,1.72,F);box(g,-4.83,1.48,z,.05,.8,1.5,0x57b6cf);box(g,-4.81,1.62,z-.3,.04,.12,.7,0xbfeaf2);box(g,-4.8,1.48,z,.05,.8,.07,F)}
 // The door slides along the back wall
 box(g,3.74,1.02,-3.82,1.42,1.96,.05,0x22384a);const door=model(3.74,1.02,-3.76,g);box(door,0,0,0,1.22,1.84,.1,O);box(door,0,.36,.06,.56,.5,.05,0x9fd9e6);box(door,-.42,-.1,.07,.09,.34,.06,F);box(g,3.74,2.04,-3.8,.5,.13,.08,0x32e48e,emit);doorLeaves.push(door)
 for(const s of [-1,1]){box(g,s*2-.6,2,-3.72,1.7,.12,.3,F);box(g,s*2-.6,1.93,-3.7,1.5,.06,.22,F,lampMat)}
 const mug=(x,y,z,c)=>{box(g,x,y+.09,z,.17,.19,.17,c);box(g,x+.12,y+.1,z,.07,.1,.05,c);box(g,x,y+.19,z,.11,.02,.11,0x4a2c1c)}
 if(k===3){
  // One big board on the back wall: the field on the left, the well on the right
  box(g,-1.1,1.36,-3.83,6.9,1.12,.08,K);box(g,-2.75,1.36,-3.78,3.3,.96,.04,0x0f4a62,monitors);box(g,.85,1.36,-3.78,2.7,.96,.04,0x14303f,monitors)
  box(g,-2.9,1.36,-3.75,.6,.34,.03,O,emit);for(const [x,y] of [[-3.9,1.6],[-1.7,1.12],[-2,1.66],[-3.6,1.05]])box(g,x,y,-3.75,.16,.12,.03,0x7ff0e2,emit)
  for(let i=0;i<12;i++)box(g,-.3+i*.21,1.02+.2*Math.abs(sin(i*.9)),-3.75,.13,.14+.4*Math.abs(sin(i*.9)),.03,i%4===3?Y:0x32e48e,emit)
  for(let j=-1;j<=1;j++)for(const r of [-1.7,1.25]){
   const x=j*2.96-.2
   box(g,x,.52,r,2.3,.76,.8,B);box(g,x,.94,r,2.46,.1,1.12,0xd6c9b0);box(g,x,.98,r+.56,2.46,.06,.05,O)
   for(let n=-1;n<=1;n++){box(g,x+.75*n,1.06,r-.34,.2,.16,.14,D);box(g,x+.75*n,1.38,r-.36,.7,.52,.09,K);box(g,x+.75*n,1.39,r-.305,.6,.42,.03,[0x2678b1,0x1d5f78,0x30b0a8][n+1],monitors)
    for(let b=0;b<3;b++)box(g,x+.75*n-.14+b*.05,1.28+b*.09,r-.285,.3-b*.07,.035,.02,b?0xbfeaf2:Y,emit)}
   box(g,x,1.02,r+.18,.72,.05,.24,D);box(g,x+.55,1.01,r+.2,.12,.05,.17,F);box(g,x-.82,1.01,r+.2,.3,.03,.38,WHITE)
   if((j+(r>0))%2)mug(x+.92,.99,r+.22,[RED,A,Y][j+1]);else box(g,x+.9,1.08,r+.2,.2,.16,.2,RED)
   const seat=model(x,.14,r+1.02,g);box(seat,0,.1,0,.62,.08,.62,D);box(seat,0,.34,0,.14,.46,.14,G);box(seat,0,.56,0,.66,.14,.66,tint);box(seat,0,.98,.32,.62,.7,.1,tint);chairs.push(seat)
   seats[3].push({x:-9.6+x,z:-3.3+r+1.02,face:PI})
  }
  // Binders, a plant, and the coffee corner
  box(g,-4.55,.62,-3.2,.5,1,1.1,D);for(let i=0;i<5;i++)box(g,-4.5,1.27,-3.62+i*.2,.34,.34,.15,[RED,Y,F,A,O][i]);box(g,4.4,.4,3.2,.56,.6,.56,WHITE);for(let i=0;i<5;i++)box(g,4.4+.2*cos(i*1.3),.98+i*.1,3.2+.2*sin(i*1.3),.36,.24,.3,i%2?0x3aa084:0x26816f)
 }else if(k===1){
  // Serving counter with pots, trays and a hood
  box(g,-1.3,.56,-2.95,6.6,.82,1.02,WHITE);box(g,-1.3,.56,-2.42,6.6,.5,.05,tint);box(g,-1.3,1.02,-2.95,6.76,.1,1.16,G)
  for(let i=0;i<3;i++){const x=-3.9+i*1.05;box(g,x,1.2,-3.05,.62,.3,.6,D);box(g,x,1.37,-3.05,.5,.06,.48,[0xb42d22,0xffb918,0x3aa084][i]);box(g,x,1.9,-3.4,.72,.16,.7,G)}
  for(let i=0;i<4;i++)box(g,-.5,1.12+i*.06,-2.95,.7,.05,.5,i%2?A:0x178a96);for(let i=0;i<3;i++)mug(.3+i*.26,1.07,-2.86,[F,RED,Y][i]);box(g,1.45,1.36,-3.1,.66,.62,.56,D);box(g,1.45,1.3,-2.8,.3,.22,.06,RED,emit)
  // The menu, and a clock
  box(g,-1.1,1.56,-3.84,1.7,.62,.06,0x1f3a34);for(let i=0;i<4;i++)box(g,-1.3+.1*(i%2),1.76-i*.13,-3.8,1.1-i%3*.24,.05,.02,i?0xe8efe0:Y);box(g,.6,1.66,-3.84,.44,.44,.06,D);box(g,.6,1.66,-3.8,.34,.34,.03,F);box(g,.6,1.71,-3.78,.04,.14,.02,D)
  for(let j=-1;j<=1;j++){
   const x=j*3.08;box(g,x,.82,1.45,2.5,.1,1.16,0xf5ead0);box(g,x,.88,1.45,.7,.02,1.16,RED);for(const s of [-1,1])box(g,x+s*.95,.45,1.45,.16,.7,.9,D)
   for(const q of [-1,1]){box(g,x,.56,1.45+q*1.05,2.36,.12,.5,0xc87a45);for(const s of [-1,1]){box(g,x+s*.9,.3,1.45+q*1.05,.14,.44,.4,D);const at=x+s*.58,z=1.45+q*.34;box(g,at,.9,z,.46,.04,.4,F);box(g,at-.07,.95,z,.2,.08,.2,[0xb87346,0x3aa084,0xffb918][(j+q+s+3)%3]);box(g,at+.11,.94,z,.13,.06,.18,0xffda49);mug(at+.38,.88,z-q*.06,[RED,A,F,Y][(j+2*q+s+5)%4]);seats[1].push({x:-9.6+at,z:-3.3+1.45+q*1.05,face:q<0?0:PI})}}
   box(g,x,.98,1.45,.12,.22,.12,RED);box(g,x+.17,.96,1.45,.11,.18,.11,Y)
  }
  box(g,-4.45,.9,-1.2,.7,1.6,.8,F);box(g,-4.08,1.2,-1.2,.05,.6,.06,D);box(g,4.4,.42,3.2,.5,.66,.5,0x26816f)
 }else for(let j=-1;j<=1;j++){
  const x=j*3.08-(k?0:.2)
  if(k===2){for(const h of [.42,1.3]){box(g,x,h,.9,2.6,.16,1.1,WHITE);box(g,x+.3,h+.13,.9,1.9,.13,1.12,j?0x149d9a:O);box(g,x-.95,h+.14,.9,.5,.14,.8,F)}for(const s of [-1,1])box(g,x+s*1.3,.95,.9,.1,1.7,.1,D);box(g,x,.6,-3.2,1.5,.96,.8,0xb87346)}
  else{box(g,x,.5,-2.9,2.4,.8,1.1,j?B:WHITE);box(g,x,.96,-2.9,2.5,.1,1.2,0xd6c9b0);for(let i=0;i<3;i++)box(g,x-.7+i*.7,1.14,-2.95,.36,.26,.4,[RED,Y,G][i]);box(g,x,.7,1.3,1.9,1.1,.9,WHITE);box(g,x,.8,1.77,.22,.7,.06,RED);box(g,x,.8,1.77,.7,.22,.06,RED)}
 }
 batch(g)
}
// The closed floors under a cut one
for(let k=0;k<3;k++){
 const base=[13.04,15.25,17.48,20.1],h=base[k+1]-base[k],g=model(-9.6,base[k],-3.3);stories.push(g);g.visible=false
 box(g,0,h/2,0,10,h-.02,8,F);box(g,0,.15,0,10.35,.3,8.38,k===1?O:B)
 for(let i=0;i<6;i++)box(g,-4.12+i*1.64,1.2,4.05,1.23,.92,.15,i%3===0?0x507787:D,glass);for(let i=0;i<4;i++)box(g,5.06,1.2,-2.7+i*1.73,.18,1,1.36,D,glass)
 if(k===2){const s=group(g,9.6,-17.48,3.3);sign(s);batch(s)}
 batch(g)
}
let cutLevel=-1
const fans=[]
for(let x of [-13,-11,-8]){
 let fan=model(x,23.41,-4)
 box(shell,x,23.39,-4,1.42,.09,1.46,D)
 for(let a of [0,PI/2])box(fan,0,.1,0,1.26,.14,.23,M,steel,a)
 fans.push(fan)
}
for(let d=0;d<3;d++){
 let x=-16,z=-6.7,y=13+2.32*d
 for(let j=0;j<9;j++)box(plant,x,y+j*.25,z+(d===1?8-j:j)*.58,1.46,.16,.63,M)
 let z1=z+(d===1?4.64:0),z2=z+(d===1?0:4.64)
 for(let s of [-1,1])for(let h of [0,1])beam(plant,[x+s*.74,y+h,z1],[x+s*.74,y+2.27+h,z2],.14,h?Y:B)
 box(plant,x+.53,y+2.23,z2,2.52,.18,1.1,G)
}
for(let x of [-15.85,15.85])for(let z of [-8,7.6]){
 box(plant,x,14.68,z,.16,3.4,.16,D);box(plant,x,16.51,z,1.49,.45,.54,B)
 box(plant,x,16.42,z+.29,1.37,.29,.1,F,lampMat)
 box(plant,x,13.56,z,.54,.95,.58,RED);box(plant,x,13.56,z+.31,.34,.21,.05,F)
}
for(let j=0;j<4;j++){
 let x=-14+3.5*j
 for(let n=0;n<5;n++)box(plant,x+n*.53,10,7.63,.17,2.71,.17,[G,O,WHITE,Y,B][n])
 box(plant,x+1.1,10,7.76,2.98,.2,.2,B)
 box(plant,x+1,7.75,7.15,2.21,1.39,1.3,D)
 for(let k=0;k<6;k++)box(plant,x+k*.31,7.84,7.86,.19,.69,.12,k===5?O:M)
}
for(let x of [-14,-6,2,10]){box(plant,x,11.91,10.19,2.57,.35,.09,K);for(let k=-3;k<=3;k++)beam(plant,[x+k*.33,11.75,10.25],[x+.25+k*.33,12.05,10.25],.15,Y)}
for(let j=0;j<560;j++){
 let x=rand()*33-16.5
 box(plant,x,12.02+rand()*.31,10.097,.05+rand()*.14,.085+rand()*.28,.028,j%2?0x91442b:0x8f633b)
}
const lifeboats=[]
for(let x of [-8,5]){
 let m=model(x,10,-10.75)
 for(let s of [-1,1]){
 beam(plant,[x+s*3.2,8,-6.91],[x+s*3.2,11,-12],.28,Y)
 box(m,s*3.1,0,0,1.34,1.47,2.2,O);box(m,s*3.88,0,0,.53,.77,1.55,O)}
 box(m,0,0,0,6.16,2,2.72,O);box(m,0,1.1,0,4.68,.5,1.91,WHITE)
 for(let i=-2;i<=2;i++)box(m,i,.42,-1.39,.72,.58,.17,D)
 lifeboats.push(m)
}
const supplyJibs=[]
for(let pos of [[15,14,-8],[-14,14,-8]]){
 let [x,y,z]=pos;box(plant,x,y,z,.97,2,.97,O)
 let g=model(x,15,z);beam(g,[0,0,0],[2.61,3,0],.58,Y);beam(g,[2.6,3,0],[5,2,0],.4,Y);box(g,5,1,0,.1,2,.1,K);box(g,5,0,0,.43,.49,.4,O);supplyJibs.push(g)
}
const topDrive=model(0,30,-3.8),drillRod=model(0,17,-3.8),gripper=model(2.3,18,-3.8),winchDrum=model(-1.52,3.22,-.2,crane),mud=[]
for(let i of [-1,1]){
 box(topDrive,i*.87,0,0,.53,2.11,1.46,Y)
 box(topDrive,i*.76,4,0,.083,8,.1,D)
 box(winchDrum,0,0,i*.91,1.52,1.52,.18,D)
 box(gripper,-1.1,.1,i*.24,2.2,.43,.21,O)
}
box(winchDrum,0,0,0,1.13,1.13,1.75,M)
box(drillRod,0,8,0,.7,16,.73,G);box(drillRod,0,1,0,1.4,1.14,1.1,Y)
box(topDrive,0,0,0,1.62,2.53,1.44,D)
for(let i=0;i<5;i++){
 let m=model(6+i*1.34,14.93,1.39);box(m,0,0,0,.43,.42,1.41,G);box(m,0,0,.76,.57,.58,.2,RED);mud.push(m)
 for(let k=0;k<2;k++)box(plant,2.87+k*.31,20.21,-5+i*.38,.25,8.04,.25,G)
}
const rigLines=[],arms=[],subProps=[]
for(let i=0;i<17;i++)rigLines.push(single(scene,.083,i%4?D:O))
for(let j of [-1,1]){
 let arm=model(.85*j,-.46,.73,rov);box(arm,0,0,.58,.16,.16,1.2,O);box(arm,0,.17,1.13,.26,.48,.23,G);arms.push(arm)
 for(let k of [-1,1]){let prop=model(j,.01,k*.89,rov);for(let i of [0,1])box(prop,0,0,0,i?.12:.59,i?.59:.12,.09,M);subProps.push(prop)}
}
const additions=aircraft.map((_,i)=>{
 let g=group(heli)
 if(i===2||i===4){for(let s of [-1,1]){box(g,-.12,1.11,s*1.45,3.9,.82,.41,i===2?WHITE:B);if(i===2){box(g,0,1.19,s*1.68,.25,.79,.13,RED);box(g,0,1.19,s*1.68,.85,.24,.13,RED)}}}
 if(i===3)box(g,2.39,.49,0,.73,.77,.76,D)
 if(i===1)box(g,-4.92,2,0,.8,.51,1.81,Y)
 if(i===4)box(g,-1,3,0,3,.58,2.21,B)
 return g
})
let heliPaint=[]
heli.traverse(m=>{if(m.isInstancedMesh&&m.instanceColor){let c=C(0);for(let i=0;i<m.count;i++){m.getColorAt(i,c);if(c.getHex()===O)heliPaint.push([m,i])}}})
function paintAircraft(){
 let [name,,color,size]=aircraft[world.plane]
 flight.name=name
 heli.scale.set(size,size,size);additions.forEach((m,i)=>m.visible=i===world.plane)
 for(let [m,i] of heliPaint){m.setColorAt(i,C(color));m.instanceColor.needsUpdate=true}
}
const chocks=group(pad),serviceHose=single(scene,.09,RED)
for(let s of [-1,1])for(let q of [-1,1])box(chocks,2.39*s,.27,1.23*q,.42,.38,.53,Y)
const shadowMat=new T.MeshBasicMaterial({color:0x0b1f2a,transparent:true,opacity:.37,depthWrite:false})
const groundShade=group()
for(let [x,z,a,b] of [[-9,-3,11,8.81],[0,-4,7.46,7.46],[9,-3,7,8],[13.6,-3,2.32,8]])box(groundShade,x,13.044,z,a,.025,b,D,shadowMat)
const steam=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:0xe1eef4,transparent:true,opacity:.19,depthWrite:false}),70)
steam.frustumCulled=false;scene.add(steam)
function mechanisms(){
 const calmView=still()
 let d=world.drill,q=world.phase/durations[d],run=activeDrill()
 topDrive.position.y=run?d===0?32-q*9:d===2?23+q*9:d===1?23:32:world.pull||world.bit<world.depth-.5?27.5+4.5*sin(time*.9*(world.pull?1:-1)):25
 drillRod.rotation.y=run&&d===0?world.depth*18:0;gripper.rotation.y=run&&d===2?PI*q/2:0;winchDrum.rotation.z=cable
 supplyJibs.forEach((g,i)=>g.rotation.y=1.5+i*.22+.54*sin(time*.24+i))
 mud.forEach((m,i)=>m.position.z=1.55+(run?.46*sin(time*8+i):0))
 fans.forEach((m,i)=>{m.visible=shell.visible;m.rotation.y=blackout?0:time*(5+i)})
 chairs.forEach((m,i)=>m.rotation.y=sin(time*.37+i)*.33)
 doorLeaves.forEach((m,i)=>m.position.x=3.74-.96*clamp(3*sin(time*.6+i)-1))
 chocks.visible=spin<.18&&heli.visible
 serviceHose.visible=world.fault===10;line(serviceHose,V(-15,17.6,3),V(-22,18,4),.11)
 lifeboats.forEach((m,i)=>{let u=world.fault===12?sin(PI*clamp(world.repair/16)):0;m.position.y=10-8.9*u;m.position.z=-10.75-5*u})
 tether.visible=false;let p=V(0,10.85,0)
 rigLines.forEach((m,i)=>{let t=(i+1)/rigLines.length,b=V(0,10.85,0).lerp(rov.position.clone().add(V(0,.83,0)),t),r=sin(t*PI)*clamp((rope-2)/12)
 b.x+=r*(wind*.028+.37*sin(time+t*5));b.z+=r*(.5*sin(t*PI+time*.81));line(m,p,b,.118);p=b})
 arms.forEach((a,i)=>{a.rotation.x=.56*sin(time*1.4+i)*+(sub.s==='Inspecting');a.rotation.y=(i?1:-1)*.31*cos(time)})
 subProps.forEach(m=>m.rotation.z=time*(sub.s==='In garage'?0:13))
 shell.visible=cutLevel<0;radar.visible=shell.visible;fogLamp.visible=shell.visible
 rooms.forEach((m,k)=>m.visible=k===cutLevel);stories.forEach((m,k)=>m.visible=cutLevel>k)
 let intensity=calmView?0:world.lightning*(.66+.29*cos(time*41))
 sun.intensity+=intensity*4;ambient.intensity+=intensity*1.85
 if(blackout){flood.intensity=bowLight.intensity=0;glass.emissive.set(0x100906)}
 lampMat.color.set(blackout?RED:0xffd887);monitors.color.setScalar(.91+.09*sin(time*4))
 for(let i=0;i<70;i++){let t=(time*.39+randoms[i])%1,j=i%2,x=j?13.5:-11.2
 obj.position.set(x+wind*.155*t*t+sin(i+t*8)*t,(j?18.53:23.42)+t*6,-4+cos(i+t*7)*t);obj.rotation.set(0,t,0);obj.scale.setScalar(.14+t*.9);obj.updateMatrix();steam.setMatrixAt(i,obj.matrix)}
 steam.instanceMatrix.needsUpdate=true;steam.visible=!subsea&&!blackout
}

const quartersLights=new T.InstancedMesh(cube,emit,32),condensation=new T.InstancedMesh(cube,new T.MeshBasicMaterial({transparent:true,opacity:.48,color:0xcaf9ff,depthWrite:false}),200)
for(let mesh of [quartersLights,condensation]){scene.add(mesh);mesh.frustumCulled=false}
const token=model(8,-14.2,-2),searchBeacon=single(scene,.48,Y,emit)
box(token,0,0,0,1.33,.35,.59,O);box(token,-.48,.13,0,.26,.47,.66,Y)
const gantryLamp=single(scene,.31,F,emit)
const raftMan=worker(scene,Y);raftMan.m.scale.setScalar(.78)
let trainingPoint=V(9,0,15),rescued=false

const roles=['Mechanic','Electrician','Fire crew','Medic','Drill hand','Signaller','Robot pilot','Deckhand','Cook','Controller','Crane operator','Technician','Shift lead']
const surnames='Bell Shaw Larsen Kim Noor Davies Pereira Dahl Patel Brown Moen Rao Ortiz Martin Wood Lee Holm Reid Romero Grant Hall Khan Fraser Ward Lane Chen Ali Ellis Nilsen Hill Baird King Miller Clarke Green West'.split(' ')
const crew=surnames.map((name,i)=>({name,role:i%13,p:V(-6+i%11,13.1,2+i%3*.46),i,path:[],wait:i*.64,action:'Handover',face:0,speed:1.2+rand()*.63,walking:false,progress:0,task:-1}))
const crowd=new T.InstancedMesh(cube,steel,crew.length*15)
crowd.frustumCulled=false;crowd.castShadow=true;scene.add(crowd)
const colours=[O,Y,RED,F,O,0xbbdc25,A,Y,F,B,Y,O,F],floorHeights=[13.15,15.38,17.66,20.25]
function route(c){
 const had=c.sit;c.sit=null
 let i=c.i,r=c.role,f=world.fault,k=0,seq=[],duty=i<26?i%2===world.watch:true,x=-5.9,z=2.2,y=13.12,a='Checking equipment'
 let down=c.p.y<10,above=c.p.y>14,port=c.p.x< -10
 if(f===12){a='Muster';x=-11+i%6*.84;z=2+i%4*.7}
 else if((i===0||i===1)&&f!==-1){x=[14,4,9,1,-6,-12,2,-10,2,-8,-10][f]??-8;z=f===1?7:3;a='Response team'}
 else if((r===2||r===3)&&['Holding','Short final','Crew change','Starting','Lifting'].includes(flight.s)){x=-14.6;z=3+i%3;y=17.09;a='Helideck standby'}
 else if(closedWeather()||!duty||r===8||r===9||r===12&&c.progress%4||c.progress%5===4){
 k=r===9||r===12?3:r===8?1:duty&&!closedWeather()||i%3?1:i%2?0:2;x=-13+(i%6)*1.29;z=-3.7+(i%3)*.55;y=floorHeights[k];a=['Workshop','Meal break','Resting','Control room'][k]
 if(r===8){x=-13.4+i%3*1.05;z=-5.1}
 else if(seats[k]){const free=seats[k].filter(s=>!crew.some(o=>o!==c&&o.sit===s)),s=free.includes(had)?had:free[i*5%free.length];if(s){c.sit=s;x=s.x;z=s.z}else{x=-6.4;z=.1}}
 }else if(r===6||i===7){x=-8+rand()*16;z=5.75+i%3*.63;y=7.1;a='Lower deck'}
 else if(r===5||r===10){x=3+rand()*5;z=6.81;a=job?'Guiding load':'Checking slings'}
 else if(r===4){x=-3+rand()*6;z=.39+rand();a='Pipe handling'}
 else if(r===7){x=rand()*22-11;z=6.88;a=wet>.42?'Clearing drains':'Cargo rounds'}
 else if(r===12){x=-11;z=5.94;a='Shift briefing'}
 else{x=-4+rand()*18;z=1.99+rand()*1.33;a=c.progress%3?'Maintenance':'Rounds'}
 const stair=(upward,level)=>{
 let path=[V(-15.92,13.17,-6.7),V(-15.92,15.38,-2.06),V(-15.92,17.66,-6.7),V(-15.92,20.25,-2.06)].slice(0,level+1)
 if(!upward)path.reverse()
 seq.push(...path)
 }
 if(above){if(port&&c.p.z>1)seq.push(V(-14.4,17,6.9),V(-10.9,13.14,6.9))
 else {stair(false,clamp(Math.round((c.p.y-13)/2.32),1,3));seq.push(V(-15.8,13.12,2))}}
 if(down)seq.push(V(16.8,7.1,7),V(16.8,13.12,-1.5),V(14,13.12,2.31))
 seq.push(V(clamp(c.p.x,-14,14),13.12,2.57+i%3*.32))
 if(k)seq.push(V(-15.83,13.12,2)),stair(true,k)
 else if(y>16)seq.push(V(-10.9,13.12,6.9),V(-14.46,17.07,6.9))
 else if(y<10)seq.push(V(14,13.12,2.31),V(16.8,13.12,-1.5),V(16.8,7.1,7))
 else if(z>4)seq.push(V(x,13.12,2.96))
 if(y>13.5&&abs(c.p.y-y)<.3&&c.p.x>-15)seq.length=0
 seq.push(V(x,y,z));c.path=seq;c.task=f;c.action=a;c.progress++
}
function teamOnSite(){return crew.slice(0,2).some(c=>c.task===world.fault&&!c.path.length)}
let crewDt=0
function personnelStep(){
 crewDt+=dt;if(crewDt<.075)return
 let step=crewDt;crewDt=0
 let occupied=new Set()
 for(let c of crew){
 c.walking=false
 if(c.task!==world.fault&&(c.i<2||world.fault===12))route(c)
 if(!c.path.length){c.wait-=step;if(c.wait>0)continue;route(c)}
 let v=c.path[0].clone().sub(c.p),dist=v.length(),key=Math.round(c.p.x)+':'+Math.round(c.p.z)+':'+Math.round(c.p.y)
 if(occupied.has(key)&&c.wait> -1){c.wait-=step;continue}
 occupied.add(key)
 c.p.addScaledVector(v,min(1,step*c.speed/max(.01,dist)))
 c.face=atan2(v.x,v.z);c.walking=true
 if(dist<.23){c.path.shift();if(!c.path.length){c.wait=(c.sit?22:7)+rand()*19;c.face=c.sit?c.sit.face:c.role===8?PI:rand()*TAU}}
 }}
function paintCrew(){
 let n=0
 for(let c of crew){
 let {i,p,role:r,face:b}=c
 if(p.y>13.5&&p.x< -4&&p.x> -15&&p.z<1&&(cutLevel<0||abs(p.y-floorHeights[cutLevel])>.6))continue
 let col=colours[r],walk=c.walking?sin(time*8+i):0,signal=c.action==='Guiding load'&&!c.walking?sin(time*4)+1:0
 function block(x,y,z,w,h,d,color,rot=0){
 obj.position.set(p.x+x*cos(b)+z*sin(b),p.y+y,p.z+z*cos(b)-x*sin(b));obj.rotation.set(rot,b,0,'YXZ');obj.scale.set(w,h,d);obj.updateMatrix();crowd.setMatrixAt(n,obj.matrix);crowd.setColorAt(n++,tone(color))
 }
 block(0,.92,0,.55,.72,.39,col);block(0,.97,0,.58,.13,.41,F);block(0,1.45,0,.39,.39,.4,[0x88513b,0xc38356,0xe8aa72][i%3]);block(0,1.68,.05,.53,.21,.54,r===2?RED:r%3?F:Y)
 const sit=c.sit&&!c.walking,reach=sit?.05*sin(time*2.2+i*1.7):0
 for(let s of [-1,1]){
 if(sit){block(s*.14,.62,.26,.22,.24,.6,D);block(s*.14,.3,.5,.2,.5,.22,D);block(s*.34,1.02+reach*s,.24,.17,.19,.56,col);continue}
 block(s*.14,.32,s*.14*walk,.21,.68,.24,D,s*walk*.52)
 block(s*.35,1+signal*.23,-s*.15*walk+.19*signal,.19,.61,.23,col,-s*walk*.57-signal)
 }
 if(!c.walking&&r<2)block(.36,.88,.24,.26,.34,.36,night>.5?WHITE:D)
 if(!c.walking&&r===4)block(0,.78,.41,1.31,.16,.16,M)
 }
 crowd.count=n;crowd.instanceMatrix.needsUpdate=true;if(crowd.instanceColor)crowd.instanceColor.needsUpdate=true
}
const crates=[stock[0],stock[2],freight]
crates.forEach((b,i)=>Object.assign(b.userData,{serial:'Box '+(201+i),manifest:['Pump motor','ROV tools','Drill pipe'][i]}))
const tug=group(),trolley=group()
for(let g of [tug,trolley]){
 box(g,0,.55,0,1.69,.44,1.11,g===tug?Y:B)
 for(let s of [-1,1])for(let r of [-1,1])box(g,.61*s,.23,r*.55,.37,.46,.23,D)
 box(g,0,1,0,1,.59,.88,g===tug?D:O)
}

const vesselNames=['Meridian','Sentinel','Second rescue boat','Albatross','Endeavour','Trident','Herring trawler','Coastal freighter']
const fleet=vesselNames.map((name,i)=>{
 let m=group(),col=[0xd84f23,0xff8613,O,0x20aca2,0x1987ad,O,0x923326,0x275d89][i]
 for(let [y,w,h,l,z,c] of [[0,3.7,1.76,10,0,col],[1,3.92,.41,10.34,0,D],[.33,2.92,1.36,1,5.44,col],[.51,2.05,1.1,1.24,6.33,col],[1.79,3.45,1.46,3.69,2.4,F],[2.8,3.32,.82,3.3,2.51,D],[3.32,3.72,.24,3.53,2.53,F],[4.28,.14,2,.14,2.4,G],[5.23,.34,.34,.31,2.4,RED]])box(m,0,y,z,w,h,l,c,y>5?emit:steel)
 for(let j of [-1,1]){box(m,j*1.78,2.13,2.43,.08,.42,2.72,A);box(m,j*1.48,2,.07,.36,1.99,.52,D);box(m,j*1.73,3.55,3,.28,.22,.29,j===1?0x37ffa4:RED,emit)
 if(i===6||i===0||i===4)beam(m,[1.5*j,1,-4.5],[j,5,-2],.21,Y)
 if(i===5)box(m,j*1.76,.51,0,.63,1.56,9,K)}
 if(i===7||i===0){for(let j=0;j<3;j++)box(m,0,1.89,-4+j*1.55,3.18,1.46,1.45,[A,O,WHITE][j])}
 if(i===1||i===3){box(m,0,2.4,-2.37,2.96,2.44,3.78,F);box(m,0,2.97,-2.37,3.01,.65,3.82,B)}
 if(i===4)box(m,0,4.12,3,1.47,1.57,1.47,F)
 m.scale.setScalar([.9,.83,.41,.52,.95,.74,.64,1.19][i])
 m.position.set(-53-i*4,0,-17);m.visible=false
 return {m,name,f:dp(),i,progress:0,due:i===1?0:34+i*53,active:false,route:1}
})
const holding=group(),secondBlade=model(0,2.32,0,holding)
box(holding,0,0,0,4.7,1.94,2.02,RED);box(holding,1.87,.4,0,1.8,1.29,2.16,D);box(holding,-3,.28,0,4.64,.48,.47,WHITE);box(holding,-5,.99,0,.38,1.95,.2,RED)
box(holding,0,1.42,0,.3,1.79,.29,D);box(secondBlade,0,0,0,9,.16,.34,K)
const ropeRescue=single(holding,.1,D),basket=model(0,-5,0,holding)
box(basket,0,0,0,1.7,.47,.96,Y)
function fleetStep(){
 let ships=fleet.filter(v=>v.active)
 for(let v of fleet){
 let {m,i}=v
 if(!v.active&&extended()&&time>=v.due&&ships.length<1&&!ships.some(b=>b.route===(i%2?1:-1))){
 v.active=true;v.route=i%2?1:-1;v.progress=0;v.f=dp();m.position.set(-156*v.route,0,v.route>0?-52:31);ships.push(v)
 record(v.name,'Passing the rig')
 }
 if(!v.active){m.visible=false;continue}
 let t=v.progress,route=v.route
 let x=m.position.x,z=route===1?-52-2.6*sin(t):31+1.45*sin(t)
 let avoid=abs(x-ship.position.x)<11&&abs(m.position.z-ship.position.z)<13&&vessel.s!=='Away'
 if(avoid)z+=Math.sign(m.position.z-ship.position.z)*6
 let target=V((v.progress===0&&i===1)?-44*route:168*route,0,z)
 if(v.progress===0&&abs(x+44*route)<1.2&&i===1){if(!v.wait)v.wait=time+29;if(time>v.wait)v.progress=.01}
 else if(i!==1||t>0)v.progress+=dt*.2
 let blocked=avoid&&abs(x-ship.position.x)>7&&Math.sign(ship.position.x-x)===route
 buoy(m,v.f,target,blocked?.32:i===2?8.2:i===6?1.95:3.16,atan2(target.x-x,z-m.position.z),i===2)
 m.visible=!subsea&&extended()
 if(abs(x)>156&&x*route>0){v.active=m.visible=false;v.wait=0;v.due=time+185+rand()*116;record(v.name,'Out of sight')}
 }
 let response=world.activity||world.fault===8
 holding.visible=!subsea&&response
 holding.position.set(24+6*sin(time*.24),response?17:29,-18+2*cos(time*.24))
 secondBlade.rotation.y=time*22
 let l=response?2+12*sin(PI*clamp(world.repair/16)):0
 ropeRescue.visible=basket.visible=!!response;line(ropeRescue,V(),V(0,-l,0),.11);basket.position.y=-l
}

const wildlife=['Fulmar','Gannets','Dolphins','Seals','Harbour porpoises','Minke whale']
let animal=-1,leap=0,sightingAt=38
function wildStep(){
 if(time>sightingAt){
 let v=rand();animal=v<.022?5:v<.25?4:v<.52?3:v<.89?2:1
 leap=time;sightingAt=time+125+rand()*221
 seenNow(animal)
 record('Lookout',wildlife[animal]+' near the rig')
 }
 if(time-leap>21)animal=-1
}

// ---- The picture: water, flare, weather, lamps, sky, cameras
scene.traverse(batch)
// Fog and deep water fade in clear steps. Fog follows banks that drift over the sea, so no step is a straight line.
const mist={value:new T.Vector4}
T.ShaderChunk.fog_pars_vertex='#ifdef USE_FOG\nvarying float vFogDepth;varying vec3 vMistAt;\n#endif'
T.ShaderChunk.fog_vertex='#ifdef USE_FOG\nvFogDepth=-mvPosition.z;vMistAt=transpose(mat3(viewMatrix))*mvPosition.xyz+cameraPosition;\n#endif'
T.ShaderChunk.fog_pars_fragment='#ifdef USE_FOG\nuniform vec3 fogColor;uniform float fogNear,fogFar;uniform vec4 uMist;varying float vFogDepth;varying vec3 vMistAt;\n#endif'
T.ShaderChunk.fog_fragment=`#ifdef USE_FOG
 float deep_=vFogDepth;
 if(uMist.y>0.){vec2 q=floor(vMistAt.xz/1.4)*1.4*.07+vec2(uMist.x,uMist.x*.35);deep_+=uMist.y*smoothstep(fogNear+.08*(fogFar-fogNear),fogNear+.34*(fogFar-fogNear),vFogDepth)*(sin(q.x+1.3*sin(q.y*1.3))+.8*sin(q.y*1.9-q.x*.55+sin(q.x*2.3))+.4*sin(q.x*3.7+q.y*2.9));}
 float fogFactor=smoothstep(fogNear,fogFar,deep_);
 if(uMist.z>0.)fogFactor=floor(fogFactor*uMist.z+.5)/uMist.z;
 gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fogFactor);
#endif`
const fogged_=new WeakSet
function takeFog(){scene.traverse(o=>{const m=o.material;if(!m||fogged_.has(m)||!m.fog)return;fogged_.add(m);const was=m.onBeforeCompile,key=m.customProgramCacheKey();m.onBeforeCompile=(s,g)=>{was.call(m,s,g);s.uniforms.uMist=mist};m.customProgramCacheKey=()=>key})}
const sea=createSea({T,scene,steel,emit,wave,random:rand}),{U}=sea
const many=(n,mat)=>{const m=new T.InstancedMesh(cube,mat,n);m.frustumCulled=false;m.count=0;m.setColorAt(0,tone(0xffffff));scene.add(m);return m}
const dot=(m,x,y,z,w,h,d,c,tilt=0,turn=0)=>{if(m.count>=m.instanceMatrix.count)return;obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(0,turn,tilt);obj.updateMatrix();m.setMatrixAt(m.count,obj.matrix);m.setColorAt(m.count++,tone(c))}
const done=m=>{m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
const veil=(opacity,more={})=>new T.MeshBasicMaterial({transparent:true,opacity,depthWrite:false,...more})
// Foam carries the mark of water, so it gets no ink lines
const froth=new T.MeshBasicMaterial;froth.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.a=.9;')}
const fire=many(190,emit),fume=many(64,veil(.34)),spray=many(1100,froth),foamy=many(700,froth),drops=many(950,veil(.6)),icicles=many(230,steel)

// The flare. A body of flame that leans with the wind, tongues that let go, embers and smoke.
const flame={size:1,goal:1,x:0,y:0,t:0,at:0}
const licks=Array.from({length:150},(_,i)=>({u:rand(),p:0,r:Math.sqrt(rand()),a:rand()*TAU,v:.75+rand()*.5,long:i%9===0}))
function burn(){
 fire.count=fume.count=0
 // The flame keeps its own clock so Gentle motion can slow it to half without a jump
 const step=clamp(time-flame.at,0,.25)*(still()?.5:1);flame.t+=step;flame.at=time
 const t=flame.t,z=flame.size,L=6.6*z**.82,w=1.62*z**.5,lean=clamp(wind/42,-1.1,1.1),stand=1-.5*abs(lean),flow=(k,s)=>[26+lean*L*.95*k**1.45+.28*s*sin(t*2.6-k*5)*k,30.1+L*k*stand,-12+.34*s*sin(t*1.9-k*4.5+1)*k]
 for(const [i,q] of licks.entries()){
  // Each tongue adds up its own climb, 2 to 3.3 s each, so a change of size changes speed, never position.
  // A long one decides at the tip whether it burns this climb.
  q.p+=step*q.v*(.32+.08/z);const run=q.u+q.p,k=run%1
  let R=k<.24?mix(.5,1,k/.24):((1-k)/.76)**.85,heat=(1-k)*(1.12-q.r*.72),reach=q.long?1.42:1
  if(q.long){R*=.7;heat*=.75;if(randoms[(Math.floor(run)*13+i*7)%5400]<.45)continue}
  // A block twists as it rises, by its own progress, so the body never turns as one drum
  const [x,y,zz]=flow(k*reach,1),r=R*w*q.r,s=w*(q.long?.34:.54)*(1-.72*k)*(1.15-.4*q.r),a=q.a+k*1.2
  dot(fire,x+cos(a)*r,y+.2*sin(q.a),zz+sin(a)*r,s,s*(1.35+.5*k),s,heat>.62?0xfffbd0:heat>.43?0xffe04a:heat>.25?0xffa62b:heat>.1?0xff6a1c:0xe03414,-lean*(.5+.7*k))
 }
 // Embers drift outward as they rise instead of circling
 for(let i=0;i<26;i++){const k=(randoms[i]+t*(.2+.1*randoms[i+40]))%1,[x,y,zz]=flow(.7+k*1.5,3);if(k>.9||randoms[i+80]>z*.5)continue;const s=.2*(1-k*.6),o=.4+.8*k;dot(fire,x+wind*.12*k+1.2*o*sin(i*9+k*4),y+k*2+randoms[i+90]*1.4,zz+1.4*o*cos(i*7+k*3.2),s,s,s,k<.4?0xffda49:0xff6426)}
 // Puff count follows the flare's setting, not its breathing, so the plume never reshuffles
 const n=Math.round(16+22*clamp(flame.goal-.6)),lit=clamp(night+dusk*.8)
 for(let i=0;i<n;i++){const k=(i/n+t*.105)%1,[x,y,zz]=flow(1.05,0),d=k*17,s=(.7+k*2.6)*(.8+.2*z)*min(1,(1-k)*3)
  dot(fume,x+lean*d*1.15+sin(i*5+t*.6)*k*1.6,y+k*(7.5-5*abs(lean))+.5*sin(i*3),zz+cos(i*4+t*.5)*k*2,s,s*.8,s,k<.16?0xff9a4a:k<.32?(lit>.35?0xb86a4c:0x9a958f):lit>.5?0x3e4a66:z>1.6?0x6f7680:0x98a4ab,0,i)}
 done(fire);done(fume)
}

// Seas that break on a leg or a bow throw spray. In a storm it lands on the lower deck.
const breaks=[[12,7],[12,-7],[-12,7],[-12,-7],[0,0]].map(([x,z],i)=>({x,y:0,z,i,at:-9,power:0,was:0}))
function breakers(){
 spray.count=0
 for(const b of breaks){
  if(b.i===4){if(!ship.visible)continue;const a=ship.rotation.y;b.x=ship.position.x+sin(a)*10;b.z=ship.position.z+cos(a)*10}
  const h=wave(b.x+(b.i<4?sideways()*1.6:0),b.z),rise=h-b.was;b.was=h
  if(b.i<4?h>tide()+.13*swell&&rise>0:h>ship.position.y+.5&&swell>2.8)if(time-b.at>(b.i<4?1.7+.4*b.i:2.2)){b.at=time;b.y=h;b.power=clamp((swell-.7)/4.8)*(.75+.4*rand());if(b.power>.5&&b.i<4)cue('splash',tmpV.set(b.x,2,b.z))}
  const age=time-b.at;if(age>2.8||still())continue
  const n=Math.round(18+230*b.power)
  for(let i=0;i<n;i++){
   const r=randoms[i+b.i*260+200],q=randoms[i+b.i*260+1900],a=q*TAU,up=(2+13.5*b.power*(.12+.88*r*(.55+.45*sin(q*19+b.at)))),y=b.y+up*age-4.9*age*age,push=(.5+1.5*b.power)*(.3+randoms[i+3300])*(1.2-r*.6)
   // Some of it is blown in over the lower deck, lands there and runs off
   const inward=b.i<4&&i%5<2?(.8+3.2*randoms[i+3300])*age:0,px=b.x+cos(a)*(1.1+push*age)+wind*.035*age*age-Math.sign(b.x)*inward,pz=b.z+sin(a)*(1.1+push*age)-Math.sign(b.z)*inward*.8
   if(inward&&up*age-4.9*age*age+b.y<7.2&&age>up/9.8&&b.y+up*up/19.6>7.4&&abs(px)<13.3&&abs(pz)<7.9){const w=(.5+.9*r)*max(.2,1-age*.3);dot(spray,px,7.13,pz,w,.1,w*.7,i%3?F:0x9fe9e4);continue}
   if(y<b.y-1.4||age>1.1+r*1.3)continue
   const s=(.22+.62*b.power*(1-.75*r))*(1-.3*age);dot(spray,px,y,pz,s,s*(1+.6*b.power),s,i%4?F:0x9fe9e4)
  }
  // The rest is one sheet of water: over the lower deck near the leg, then off its edge
  if(b.i<4&&b.power>.6&&age>.45&&age<2.7){
   const u=age-.45,fade=1-u/2.25,X=Math.sign(b.x),Z=Math.sign(b.z)
   for(let i=0;i<46;i++){const q=randoms[i+b.i*50+2600],r=randoms[i+b.i*50+3000],w=(.7+r)*fade;dot(spray,X*(13-q*min(9,u*8+2)),7.14,Z*(7.8-r*min(6.5,u*6+1.5)),w,.1,w*.62,i%4===3?0x9fe9e4:i%4?F:0xb9ecea)}
   for(let i=0;i<34;i++){const q=randoms[i+b.i*50+3900],f=u*1.6-randoms[i+4200]*1.1;if(f<0||f>1.1)continue;dot(spray,X*(13.2-q*8),6.6-4.9*f*f,Z*(8.15+.4*f),.26,.6+f*.5,.26,i%3?F:0x9fe9e4)}
  }
 }
 done(spray)
}
const tmpV=V(),sideways=()=>-Math.sign(wind||1)
// Wakes, and rings under the rotor
const wake=[];let wakeAt=0
function wakes(){
 foamy.count=0
 const puff=(x,z,w,d,c)=>{if(!extended()&&hypot(max(0,abs(x)-30),max(0,abs(z)-19))>5.6)return;dot(foamy,x,seaAt(x,z)+.1,z,w,.12,d,c)}
 if(time>=wakeAt||time<wakeAt-1){
  wakeAt=time+.14
  for(const g of boats){
   if(!g.visible||g===frc&&g.position.y>1.9)continue
   const moving=g===ship?sv.v.length():g===frc?fv.v.length():fleet.find(v=>v.m===g).f.v.length();if(moving<.6)continue
   const a=g.rotation.y+(g===frc?PI/2:0),l=g===ship?8.2:g===frc?2.8:5*g.scale.x
   for(const s of [-1,1])wake.push([g.position.x-sin(a)*l,g.position.z-cos(a)*l,a,s,time,l])}
 }
 while(wake.length&&(time-wake[0][4]>5.3||time<wake[0][4]))wake.shift()
 for(const [x,z,a,s,t,l] of wake){const d=time-t,u=s*(.17*l+d*.77);puff(x+cos(a)*u,z-sin(a)*u,.8-d*.1,.7-d*.1,d>2.6?0x51b8c2:0xbde7de)}
 if(ship.visible){const a=ship.rotation.y,p=ship.position;for(let i=0;i<34;i++){const s=i%2?1:-1,k=(i>>1)/17,l=mix(-8,9.4,k),w=l>7?3.7-(l-7)*1.1:3.85,n=sin(time*2.4+i*2.1);if(n<-.2)continue;puff(p.x+s*w*cos(a)+l*sin(a),p.z+l*cos(a)-s*w*sin(a),.5+.2*n,.5,F)}}
 if(heli.visible&&spin>.34&&heli.position.y<26&&heli.position.distanceTo(pad.position)>7)for(let i=0;i<80;i++){const r=5+(time*4+randoms[i]*7)%7;puff(heli.position.x+r*cos(i),heli.position.z+r*sin(i),.24,.34,0x96d7db)}
 done(foamy)
}
const seaAt=(x,z)=>tide()+(wave(x,z)-tide())*calm(x,z),boats=[ship,frc,...fleet.map(v=>v.m)]

// A small arrow over whoever the camera follows
const marker=many(6,new T.MeshBasicMaterial({depthTest:false,transparent:true}));marker.renderOrder=9
function point(){
 marker.count=0;const p=follow&&(follow.p||follow.getWorldPosition(tmpV));if(!p||P.cam)return
 const k=1.6/Math.sqrt(zoom),y=p.y+(follow.p?2.7:follow===heli?6:follow===ship?12:follow===crane?9:3.6)+(still()?0:.25*sin(performance.now()*.005)),s=.3*k
 for(const c of [K,0xff7f8f])for(let i=0;i<3;i++){const e=c===K?s*.9:0;dot(marker,p.x,y+i*s,p.z,s*(1+i*1.4)+e,s+e,s*(1+i*1.4)+e,c)}done(marker)
}

// Rain falls in streaks, snow in flakes that drift
function falling3(){
 drops.count=0;const flakes=world.weather===8?snowing:0
 drops.visible=(rain>.01||flakes>.01)&&!subsea;if(!drops.visible)return
 const wide=extended()?130:70,deep=extended()?112:48,t=still()?0:time,n=Math.round(flakes>.01?820*flakes:900*rain)
 drops.material.opacity=flakes>.01?.92:.5
 for(let i=0;i<n;i++){
  const u=randoms[i],q=randoms[i+1500]
  if(flakes>.01){const f=(randoms[i+3000]+t*.085*(.8+u*.5))%1,s=.2+.2*randoms[i+900];dot(drops,(u+f*wind*.012+sin(t*.8+i)*.008+3)%1*wide-wide/2,46-50*f,q*deep-deep/2+sin(t+i)*.8,s,s,s,0xffffff)}
  else{const f=(randoms[i+3000]+t*.72)%1;dot(drops,(u+f*wind*.011+3)%1*wide-wide/2,48-52*f,q*deep-deep/2,.085,1.3+randoms[i+1000]*1.5,.085,night>.5?0x8fb2d8:0xd8f4ff,wind*.016)}
 }
 done(drops)
}
let snowing=0,frost=0,hornAt=0

// Snow settles on every deck and rail with the shared code. Steel here is blue, so its test for water is switched off.
const winterCoats=[]
for(const base of [steel,grate]){
 const fake=[]
 for(const g of [root,upper,shell,tower,pad,crane,ship,plant,...lifeboats])g.traverse(m=>{if(m.isInstancedMesh&&m.material===base)fake.push({isInstancedMesh:true,count:999,get material(){return m.material},set material(v){m.material=v}})})
 const lay=settle(T,{children:fake},base),coat=fake[0]?.material;if(!coat)continue
 const first=coat.onBeforeCompile;coat.onBeforeCompile=s=>{first(s);s.fragmentShader=s.fragmentShader.replace('bool water=c.b>c.r*1.7&&c.b>.045;','bool water=vAt.y<3.4;')}
 winterCoats.push([lay,coat,base])
}
// Ice that hangs from the edges
const iceAt=[];for(let i=0;i<120;i++){const u=rand()*2-1,s=i%2?1:-1;iceAt.push(i<74?[u*16.8,12.1,s*10.12]:i<96?[s*17.05,12.1,u*9.8]:[u*12.6,6.4,s*7.95])}
for(let i=0;i<70;i++){const a=i/70*TAU;iceAt.push([-21+9.2*cos(a),16.3,4+9.2*sin(a)])}
for(let i=0;i<30;i++)iceAt.push([-9.6+(rand()*2-1)*5.2,19.6,i%2?1.15:.95])
let iceNow=-1
function ice(){
 icicles.visible=frost>.12&&!subsea;if(!icicles.visible||abs(iceNow-frost)<.02)return
 iceNow=frost;icicles.count=0;iceAt.forEach(([x,y,z],i)=>{const h=(.35+1.35*randoms[i+70])*clamp(frost*1.3-randoms[i+400]*.4);if(h>.08)dot(icicles,x,y-h/2,z,.17,h,.17,i%3?0xd9f3fa:0xa9dcec)});done(icicles)
}

// The robot's two lamps: three soft cones inside each other
const lampCones=[]
for(const s of [-1,1])for(const [r0,l,o] of [[1.25,6.4,.045],[.8,5,.055],[.42,3.4,.075]]){const g=new T.ConeGeometry(r0,l,14,1,true);g.translate(0,-l/2,0);g.rotateX(-PI/2);const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0xfff3c8,transparent:true,opacity:o,depthWrite:false,fog:false,side:T.DoubleSide,blending:T.AdditiveBlending}));m.position.set(s*.73,-.1,1.05);m.rotation.set(.07,-s*.05,0);m.frustumCulled=false;m.userData.o=o;rov.add(m);lampCones.push(m)}

// The fog lamp on the roof of the living quarters
const fogLamp=group(scene,-6.6,27.9,-6),fogHead=single(fogLamp,.9,0xfff4d0,emit)

const cold=C(0),paint=(c,...steps)=>{c.set(steps[0]);for(let i=1;i<steps.length;i+=2)c.lerp(tone(steps[i]),steps[i+1]);return c}
const skyTop=C(0),skyMid=C(0),skyLow=C(0)
let gloom=0,fogged=0
function visuals(elapsed){
 const n=night,d=dusk,light=clamp(n+.68*d),w=world.weather,s=world.season,quiet=still()
 gloom=damp(gloom,[0,.08,.62,.6,.85,.75,1,.34,.62][w],.5,elapsed);fogged=damp(fogged,w===5?1:0,.6,elapsed);snowing=damp(snowing,w===8?1:0,.7,elapsed)
 world.snow=damp(world.snow,w===8?1:s===3?.42:0,w===8?.05:.03,elapsed*max(1,LW.rate));frost=damp(frost,s===3?(w===8?1:.75):w===8?.5:0,.35,elapsed)
 for(const [lay,coat,base] of winterCoats){lay(world.snow,elapsed*3);coat.color.copy(base.color)}
 U.uTime.value=time;U.uH.value=swell;U.uD.value=seaPhase;U.uBig.value=big;U.uTide.value=tide()
 // Water by season, then by weather
 paint(U.uDeep.value,[0x0c5f7c,0x0b6e88,0x0b5a73,0x174e68][s],0x0d4a50,gloom*.42,0x0c4448,big*.5)
 paint(U.uMid.value,[0x2aa6b4,0x2cb1bf,0x2698a6,0x4d93a6][s],0x3c7f86,gloom*.5,0x2f7f78,big*.55)
 paint(U.uLight.value,[0x68d6dc,0x6adade,0x5cc7cd,0x8ac8d3][s],0x74b7b8,gloom*.45,0x58b79c,big*.6)
 const warmth=smooth(0,.5,d)*(1-gloom),low=max(d,warmth*.7)*(1-gloom*.7);U.uDeep.value.lerp(tone(0x24407c),low*.85);U.uMid.value.lerp(tone(0x4f7fc0),low*.8);U.uLight.value.lerp(tone(0x7a9ad0),low*.85);U.uFoam.value.lerp(tone(0xc9b4c4),low*.8);const late=smooth(.45,.95,d);U.uGlint.value.setRGB(mix(.24,mix(1.2,.95,late),warmth),mix(.32,mix(.56,.42,late),warmth),mix(.31,mix(.12,.3,late),warmth));U.uRough.value=clamp((swell-2.6)/2.4)
 paint(U.uFoam.value,0xdafaf6,0xcfe0e2,gloom*.4)
 U.uEdge.value=mix(.425,.27,clamp((swell-1.2)/5));U.uBlow.value=clamp((abs(wind)-20)/22);U.uWay.value=Math.sign(wind)||1
 U.uDark.value=clamp(light*1.15);U.uSun.value=(1-n)*(1-gloom)*smooth(2.7,4.4,abs(hour()-12));U.uGold.value=smooth(0,.34,d)*(1-.62*late)*(1-n)*(1-gloom);U.uPool.value=.14+.86*light
 world.aurora=damp(world.aurora,n>.7&&gloom<.25&&time<world.auroraAt?1:0,.35,elapsed);U.uAurora.value=world.aurora
 // Sun, moon and sky light
 paint(sun.color,0xfff1dc,0xff9a48,max(d,warmth*.75),0x86a8ff,n);sun.intensity=(2.16-1.15*n-.05*d)*(1-gloom*.68)
 paint(ambient.color,0xe1f3ff,0xc499b7,d,0x8ba3e6,n);paint(ambient.groundColor,0xb5bdca,0x735268,d,0x2e4d70,n)
 ambient.intensity=(1.79-.78*n-.2*d)*(1-.1*gloom)+.18*snowing
 glass.emissive.set(0xffb856).multiplyScalar(light*(.72+(quiet?0:.025*sin(time*4))))
 grate.color.setScalar(1-.45*wet);warm.color.set(0xffc574).multiplyScalar(.92+light)
 const pulse=quiet?.4:max(0,sin(time*4.68))**9;beacon.color.set(0xff260a).multiplyScalar(.38+4*pulse)
 // The flame lights everything near it
 flame.size=damp(flame.size,flame.goal*(quiet?1:1+.09*sin(time*3.1)*sin(time*1.7)),1.6,elapsed);const flick=quiet?1:1+.1*sin(time*13)+.07*sin(time*7.7+1)
 flareLight.intensity=(170+560*light)*flame.size**1.1*flick;flareLight.position.x=26+clamp(wind/42,-1,1)*2.4
 flood.intensity=(250-90*world.snow)*light;bowLight.intensity=(205-90*world.snow)*light;poolLight.intensity=16+44*light
 radar.rotation.y=quiet?0:time*1.63
 // Paths of light on the water
 const L=U.uLamp.value,G=U.uGlow.value,on=light*(blackout?0:1),f=flame.size
 L[0].set(flareLight.position.x,31,-12,1.1*f**.5);G[0].setRGB(1.15,.33,.05).multiplyScalar(.8*f**.5*flick)
 L[1].set(-8,17,1.5,on*1.1);G[1].setRGB(.85,.5,.15).multiplyScalar(on)
 L[2].set(15.8,15,7.8,on*.5);G[2].setRGB(.8,.62,.3).multiplyScalar(on)
 L[3].set(-15.8,14,7.8,on*.5);G[3].copy(G[2])
 L[4].set(ship.position.x,7,ship.position.z,ship.visible?on*.3:0);G[4].setRGB(.75,.75,.6).multiplyScalar(on)
 L[5].set(-22,17,12,on*.35);G[5].setRGB(.12,.8,.35).multiplyScalar(on*.7)
 const passing=fleet.find(v=>v.active&&v.m.visible);L[6].w=0;if(passing){L[6].set(passing.m.position.x,5,passing.m.position.z,light*.25);G[6].setRGB(.7,.6,.4).multiplyScalar(light)}
 burn();breakers();wakes();falling3();ice();point()
 const foggy=fogged>.3;if(foggy&&(time>hornAt||time<hornAt-60)){hornAt=time+24;cue('horn',fogLamp.position)}
 fogHead.visible=foggy||n>.5;const turn=quiet?.4:time*.5;fogLamp.rotation.y=turn
 
}

// Lit cabins, water running off the deck, bubbles, the training raft
quartersLights.count=0
function accents(){
 let n=0
 const bit=(m,x,y,z,w,h,d,col)=>{obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(0,0,0);obj.updateMatrix();m.setMatrixAt(n,obj.matrix);if(col!=null)m.setColorAt(n,tone(col));n++}
 quartersLights.visible=night+dusk>.08&&cutLevel<0&&!subsea
 if(quartersLights.visible){
  const lit=(i,j)=>sin(i*23+j*7+Math.floor(world.clock/5400))<.5,shade=j=>blackout?0x5a2a22:[0xffedba,0xffd290,0xfff0c8][j]
  for(let j=0;j<3;j++){
   const y=14.25+j*2.23
   for(let i=0;i<6;i++){
    if(i===2||i===3||!lit(i,j))continue
    const x=-13.72+i*1.64;bit(quartersLights,x,y,.851,1.17,.82,.08,shade(j))
    const phi=time*.91+j*11+i;if(!still()&&sin(phi*.3)>.62)bit(quartersLights,x+.41*cos(phi),y-.13,.91,.32,.56,.08,D)
   }
   for(let i=0;i<4;i++)if(lit(i+9,j))bit(quartersLights,-4.44,y,-6+i*1.73,.08,.9,1.26,shade(j))
  }
  for(let i=0;i<7;i++)bit(quartersLights,-13.5+i*1.32,20.95,.62,1.1,1.1,.06,blackout?0x7a2a1e:i%3?0x9fe8e0:0xffe2a0)
  quartersLights.count=n;quartersLights.instanceMatrix.needsUpdate=true;if(n)quartersLights.instanceColor.needsUpdate=true
 }
 n=0
 if(subsea){
  const b=rov.position,c=eye.position
  for(let i=0;i<60;i++){const f=(time*.4+randoms[i])%1,k=.05+.16*f;bit(condensation,b.x+cos(i)*(.6+f),b.y+.8+f*5,b.z+sin(i)*(.6+f),k,k,k)}
  for(let i=0;i<130;i++){const w=22,x=((randoms[i]*w*3+time*.18-c.x)%w+w)%w-w/2+c.x,y=((randoms[i+300]*w*3-time*.1-c.y)%14+14)%14-7+c.y,z=((randoms[i+600]*w*3-c.z)%w+w)%w-w/2+c.z;if(y>-.6||y<-15)continue;const k=.04+.06*randoms[i+99];bit(condensation,x,y,z,k,k,k)}
 }else if(wet>.2&&snowing<.3)for(let i=0;i<120*wet;i++){const q=(time*.86+randoms[i])%1;bit(condensation,4.7*(i%7-3)+q*wind*.036,11.94-11.54*q,10.31+.17*sin(i),.074,.32,.074)}
 condensation.count=n;condensation.instanceMatrix.needsUpdate=true
 token.visible=subsea&&world.mission===4
 if(token.visible){if(dive>2.1&&sub.s!=='Lowering')token.position.copy(rov.localToWorld(tmpV.set(0,-.76,1.78)));else token.position.set(8,-14.2,-2)}
 searchBeacon.visible=world.fault===10||world.fault===12
 searchBeacon.position.set(-14,17.94,4);searchBeacon.material.color.set(!still()&&sin(time*12)>0?RED:F)
 gantryLamp.position.copy(hook.position);gantryLamp.position.y+=3.33;gantryLamp.visible=!!job&&!subsea
 raftMan.m.visible=!!world.activity&&!subsea
 if(raftMan.m.visible){if(!rescued)raftMan.m.position.set(trainingPoint.x,wave(trainingPoint.x,trainingPoint.z)-.27,trainingPoint.z)
 else raftMan.m.position.copy(frc.position).add(tmpV.set(1.63,1,0))
 raftMan.arms[0].rotation.z=2.59+.44*sin(time*6)}
}

// ---- Cameras
// Following someone: nothing may stand between them and the camera. If it does, the view swings to a free side.
let clearAt=0;const now2=()=>performance.now(),sight=new T.Raycaster
function clearSide(){
 const p=follow.p;if(!p)return
 const walls=[root,upper,tower,crane,pad,plant,...crates,...vehicles.map(v=>v.m)];if(cutLevel<0)walls.push(shell)
 const free=(a,e)=>{let hits=0;for(const s of [-.4,0,.4]){sight.ray.origin.set(p.x+s*cos(a),p.y+.75,p.z-s*sin(a));sight.ray.direction.set(sin(a)*cos(e),sin(e),cos(a)*cos(e));sight.ray.origin.addScaledVector(sight.ray.direction,.25);sight.far=70;if(sight.intersectObjects(walls,true).length)hits++}return hits<2}
 if(free(azGoal,elGoal))return
 for(const e of p.y<10?[.2,.3,.12]:[.62,.9,1.2])for(const turn of [0,.6,-.6,1.2,-1.2,1.9,-1.9,2.6,-2.6,PI])if(free(azGoal+turn,e)){azGoal+=turn;elGoal=e;return}
}
let az=.51,el=.46,azGoal=.51,elGoal=.46,zoom=1,follow=null,lookedAt=null,W=1000,Hh=700,eye=cam,below=false,droneAt=.9,diveAt=.3,deepNow=false,shortNow=0
const chase=V(),chaseTo=V(),robotDeep=()=>rov.position.y<(deepNow?-.5:-1.1)
const roam=V(),free=V(20,14,34),focus=V(0,11.5,0),aimAt=V(),from=V(),to=V()
const fixed={1:[-27,2.6,31,3,14.5,-3,54],2:[-35,26,20,-12,20,-3,50],4:[-6.5,47.5,6.5,13,19,-7,56],6:[-4.4,25.1,4.6,-10,20.5,-4.1,47],7:[-4.6,20.4,4.8,-9.9,15.6,-3.6,46]}
function aim(elapsed){
 const c=roaming()?P.cam:0,r=W/Hh
 if(c===0&&follow&&now2()>clearAt){clearAt=now2()+700;clearSide()}
 cutLevel=c===6?3:c===7?1:c===0&&follow?.p&&follow.p.y>13.6&&follow.p.x<-4&&follow.p.x>-15&&follow.p.z<1?clamp(Math.round((follow.p.y-13.2)/2.35),0,3):-1
 subsea=c===8||c===11&&below||c===9&&robotDeep()
 if(c===9&&subsea!==deepNow&&deepNow!==null&&!still()){dipDown=subsea;dipAt=performance.now()-950}
 if(c!==9||subsea!==deepNow)chase.set(0,0,0);deepNow=c===9?subsea:null
 bowLight.position.set(...c===6?[-8,23.6,0]:c===7?[-8,18.9,0]:[-14,18,7])
 if(c===0){
  eye=cam;az+=angle(azGoal-az)*min(1,elapsed*9);el+=(elGoal-el)*min(1,elapsed*9)
  const spot=follow?follow.p||follow.getWorldPosition(aimAt):null
  if(spot)to.set(spot.x,spot.y+1,spot.z);else to.set(roam.x,(extended()?10.6-4.2*shortNow:7.6),roam.z)
  if(focus.distanceTo(to)>60||!spot&&!lookedAt)focus.copy(to);else focus.lerp(to,min(1,elapsed*6));lookedAt=spot||focus.distanceTo(to)>.02
  shortNow=clamp((600-Hh)/60);const H=(extended()?max(67+8*shortNow,92/r):max(79,104/r))/zoom
  cam.left=-H*r/2;cam.right=H*r/2;cam.top=H/2;cam.bottom=-H/2;cam.updateProjectionMatrix()
  cam.position.set(116*sin(az)*cos(el),116*sin(el),116*cos(az)*cos(el)).add(focus);cam.lookAt(focus);return
 }
 eye=lens;let fov=50
 if(c===11){lens.position.copy(free);to.set(-sin(az)*cos(el),-sin(el),-cos(az)*cos(el)).add(free);lens.lookAt(to);fov=57}
 else{
  if(fixed[c]){const [x,y,z,a,b,d,f]=fixed[c];from.set(x,y,z);to.set(a,b,d);fov=f;if(c===1)from.y+=still()?1.4:max(-.6,wave(x,z)*.75)+.5}
  else if(c===3){crane.localToWorld(from.set(2.52,2.34,2.67));if(job)to.copy(hook.position);else to.copy(ship.visible?ship.position:tmpV.set(20,0,8)).y+=3;fov=66}
  else if(c===5){from.set(ship.position.x+9*stationSide,10+(still()?0:ship.position.y),ship.position.z+10);to.set(-1,15.5,-3);fov=62}
  else if(c===8){if(!still()&&!LW.paused)diveAt+=elapsed*.05;const a=-.04+.3*sin(diveAt),out=robotDeep()?1:0;aimAt.set(0,-9.2,-3);if(out)aimAt.lerp(rov.position,.45);if(!chaseTo.lengthSq())chaseTo.copy(aimAt);chaseTo.lerp(aimAt,min(1,elapsed*.8));from.set(sin(a)*27,-7.6+.5*sin(diveAt*1.7),cos(a)*26);to.copy(chaseTo);fov=54}
  else if(c===9){
   // Behind and above the robot, once it is down. Before that, from beside the opening it goes through.
   if(subsea){const a=rov.rotation.y,p=rov.position;let k=3.4;if(hypot(p.x-5*sin(a)+k*cos(a),p.z-5*cos(a)-k*sin(a)+3.8)<3.2)k=-k;aimAt.set(p.x-5*sin(a)+k*cos(a),min(-1.5,p.y+2.9),p.z-5*cos(a)-k*sin(a));if(!chase.lengthSq())chase.copy(aimAt);chase.lerp(aimAt,min(1,elapsed*2.4));from.copy(chase);to.set(p.x+2.7*sin(a),p.y-.3,p.z+2.7*cos(a));fov=56}
   else{const p=rov.position;from.set(8.8,max(4.2,wave(8.8,5)+1.6),4.9);to.set(p.x*.7,clamp(p.y,0,8)+.4,p.z*.7);fov=52}}
  else if(c===10){if(!still()&&!LW.paused)droneAt+=elapsed*.05;from.set(sin(droneAt)*60,27+6*sin(droneAt*.7),cos(droneAt)*55);to.set(2,17,-2);fov=48}
  lens.position.copy(from);lens.lookAt(to)
 }
 lens.fov=clamp(fov/zoom,14,100);lens.aspect=r;lens.updateProjectionMatrix()
}

// ---- One picture: 64 colours, ink on the edges, a sky in flat steps
const shelf=new Uint8Array(32*32*32*4)
{const L=palette.map(lab),toLin=i=>{const v=i/31;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4},lin=Array.from({length:32},(_,i)=>toLin(i)),out=palette.map(h=>parseInt(h,16))
 for(let b=0;b<32;b++){if(b%8===0)await breathe();for(let g=0;g<32;g++)for(let r=0;r<32;r++){
  const R=lin[r],Gg=lin[g],Bb=lin[b],l=Math.cbrt(.412221*R+.536333*Gg+.051446*Bb),m=Math.cbrt(.211903*R+.6807*Gg+.107397*Bb),q=Math.cbrt(.088302*R+.281719*Gg+.629979*Bb),x=.210454*l+.793618*m-.004072*q,y=1.977998*l-2.428592*m+.450594*q,z=.025904*l+.782772*m-.808676*q
  let best=9,at=0;for(let i=0;i<L.length;i++){const e=(x-L[i].x)**2+(y-L[i].y)**2+(z-L[i].z)**2;if(e<best){best=e;at=i}}
  const o=(b*32*32+g*32+r)*4;shelf[o]=out[at]>>16;shelf[o+1]=out[at]>>8&255;shelf[o+2]=out[at]&255;shelf[o+3]=255}}}
const shelfMap=new T.DataTexture(shelf,1024,32,T.RGBAFormat);shelfMap.needsUpdate=true
// b*1024+g*32+r laid out as rows of 1024: x=g*32+r, y=b
const post=new T.Scene(),flatCam=new T.OrthographicCamera(-1,1,1,-1,0,1),vec=n=>({value:n===2?new T.Vector2:n===3?new T.Vector3:new T.Vector4})
const fx={image:{value:target.texture},depths:{value:target.depthTexture},shelf:{value:shelfMap},raw:{value:0},range:vec(3),fade:vec(2),look:vec(4),fwd:vec(3),rgt:vec(3),upw:vec(3),top:vec(3),mid:vec(3),low:vec(3),ball:vec(4),t:{value:0},cloud:vec(4),dark:{value:0},glow:{value:0},flash:{value:0},under:{value:0},dip:vec(2),beam:vec(3),halo:{value:Array.from({length:4},()=>new T.Vector4)},hue:{value:Array.from({length:4},()=>new T.Vector3)}}
post.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:fx,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
varying vec2 v;uniform sampler2D image,depths,shelf;uniform float raw,t,dark,glow,flash,under;uniform vec2 fade,dip;uniform vec3 range,fwd,rgt,upw,top,mid,low,beam;uniform vec4 look,ball,cloud,halo[4];uniform vec3 hue[4];
float hash(float n){return fract(sin(n*78.233+1.7)*43758.5453);}
float far(ivec2 p){float z=texelFetch(depths,p,0).r;return range.z>.5?mix(range.x,range.y,z):range.x*range.y/(range.y-z*(range.y-range.x));}
vec3 screen(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(.41667))-.055,step(.0031308,c));}
vec3 pick(vec3 c){if(raw>.5)return c;ivec3 i=ivec3(floor(c*31.+.5));return texelFetch(shelf,ivec2(i.g*32+i.r,i.b),0).rgb;}
vec3 sky(vec2 n,float px){
 vec2 q;float R,high;bool flat_=range.z>.5;vec2 at=floor(v*n/px);n/=px;
 if(flat_){R=n.y*1.15;q=at;high=v.y*.95;}
 else{vec3 d=normalize(fwd+rgt*(v.x*2.-1.)*look.x+upw*(v.y*2.-1.)*look.y);R=n.y/look.z;high=asin(clamp(d.y,-1.,1.));q=floor(vec2(atan(d.x,-d.z)*max(.35,sqrt(1.-d.y*d.y)),high)*R);}
 if(under>.5){float k=floor(clamp(high*.8+.5,0.,1.)*9.)/9.;return mix(low,mid,k);}
 float h=clamp((high+.02)/.95,0.,1.);h=floor(h*11.)/11.;
 vec3 c=h<.45?mix(low,mid,h/.45):mix(mid,top,(h-.45)/.55);
 float wide=flat_?n.x*1.3:6.2832*R,mx=flat_?n.x*.5:0.,open=1.-cloud.z;
 if(dark>.3&&high>.02){vec2 g=floor(q/13.);float s=hash(g.x+g.y*57.);vec2 o=floor(vec2(hash(s*91.),hash(s*37.))*12.);if(s>.55&&all(equal(q-g*13.,o)))c=mix(c,vec3(.93,.96,1.),(dark-.3)*1.4*open*(s>.86?1.:.55));}
 if(glow>.01)for(int i=0;i<3;i++){float a=float(i),x=floor(q.x/3.)*3./R,b=(.13+.1*a+.06*sin(x*3.1+t*.05+a*2.)+.035*sin(x*7.3-t*.07))*R,l=(.2+.07*sin(x*9.+t*.21+a)+.05*sin(x*23.-t*.13))*R,u=(q.y-b)/l;
  if(u>0.&&u<1.){float k=(floor((1.-u)*5.)+1.)/5.;c=mix(c,u<.28?vec3(.42,.98,.70):u<.66?vec3(.17,.72,.58):vec3(.43,.35,.74),glow*k*.62*(.55+.45*step(-.2,sin(x*31.+t*.3+a*3.))));}}
 vec2 e=q-ball.xy;float r=length(e);
 if(ball.w>.01){if(ball.z>.5){if(r<11.)c=mix(c,vec3(1.,.96,.80),ball.w);else if(r<17.)c=mix(c,vec3(1.,.96,.80),ball.w*.28);}
  else if(r<9.&&length(e-vec2(5.,3.))>7.5)c=mix(c,vec3(.92,.95,.96),ball.w);}
 vec3 puff=mix(vec3(1.),vec3(.35,.45,.62),dark*.85);puff=mix(puff,mix(mid,low,.6),cloud.w);
 for(int i=0;i<8;i++){if(cloud.y<=float(i))break;float a=float(i),g=hash(a+3.),k=.8+hash(a+9.)*.9;vec2 o=vec2((fract(hash(a)+cloud.x*(.6+g*.6))-.5)*wide+mx,(flat_?.62+.34*g:.16+.34*g*g+.03*a)*(flat_?n.y:R));vec2 u=floor((q-o)/k);
  if(abs(u.x)<27.&&u.y>=0.&&u.y<4.||abs(u.x-5.)<16.&&u.y>=4.&&u.y<8.||abs(u.x-8.)<8.&&u.y>=8.&&u.y<11.||abs(u.x+24.)<7.&&u.y>=-3.&&u.y<0.)c=mix(c,puff*(u.y<1.?.93:1.),.8);}
 if(cloud.z>.3)for(int i=0;i<7;i++){float a=float(i)+20.,y=(flat_?.45+.08*float(i):.05+.075*float(i))*(flat_?n.y:R)+floor(3.*sin(floor(q.x/23.)*1.7+a*4.));if(q.y>y&&q.y<y+4.+hash(a)*7.&&fract(hash(a*3.)+floor(q.x/ (19.+a))*.37+cloud.x*2.)<.62)c=mix(c,i%2==0?top:low,.42*cloud.z);}
 return mix(c,vec3(.93,.95,1.),flash*.6);}
void main(){
 ivec2 p=ivec2(gl_FragCoord.xy);vec2 n=vec2(textureSize(image,0));if(raw>.5)p=ivec2(v*n);vec4 s=texelFetch(image,p,0);vec3 c=s.rgb;float px=raw>.5?raw:1.;
 if(s.a>.1){
  float z=far(p);
  if(raw<.5){
   vec3 near=texelFetchOffset(image,p,0,ivec2(1,0)).rgb+texelFetchOffset(image,p,0,ivec2(-1,0)).rgb+texelFetchOffset(image,p,0,ivec2(0,1)).rgb+texelFetchOffset(image,p,0,ivec2(0,-1)).rgb;c+=max(near-vec3(1.6),vec3(0.))*.055;
   bool wet=s.a>.86&&s.a<.94;float gap=max(max(far(p+ivec2(1,0)),far(p-ivec2(1,0))),max(far(p+ivec2(0,1)),far(p-ivec2(0,1))))-z;
   float a=range.z>.5?1.5:max(.42,z*.032),b=range.z>.5?14.:5.+z*.3;
   if(wet?range.z>.5&&under<.5&&gap>90.:gap>a&&s.a>.6)c=mix(c,vec3(.003,.009,.024),(gap>b?.78:.44)*(1.-.92*smoothstep(fade.x,mix(fade.x,fade.y,.8),z)));
  }
 }
 vec3 o;
 if(s.a<.86){o=sky(n,px);if(s.a>.02)o=mix(o,pick(screen(c/s.a)),min(1.,s.a*1.1));}else o=pick(screen(c));
 if(beam.z>.01){ // daylight falling through the surface, stronger over far water than over near things
  vec2 b=floor(v*n/px)-beam.xy;float g=atan(b.x,-b.y),l=length(b)*px/n.y,w=sin(g*27.+t*.13)+.8*sin(g*61.-t*.19+2.)+.5*sin(g*11.+t*.05),z=s.a>.1?far(p):60.;
  float k=floor(smoothstep(.35,1.7,w)*clamp(1.55-l*.85,0.,1.)*smoothstep(4.,34.,z)*4.+.5)/4.;o+=(vec3(.62,1.,.92)-o)*k*beam.z;}
 for(int i=0;i<4;i++)if(halo[i].z>1.){float d=length(floor(v*n)-halo[i].xy)/halo[i].z,k=floor(max(0.,1.-d)*4.+.35)/4.;o+=(1.-o)*hue[i]*k*k*halo[i].w;}
 if(dip.y>.5){ // the sea closes over the picture, or falls away from it
  float e=dip.x+.018*sin(floor(v.x*n.x/4.)*.17+t*5.)+.012*sin(floor(v.x*n.x/4.)*.41-t*7.),d=dip.y<1.5?e-v.y:v.y-e;d=floor(d*n.y/3./px)*3.*px/n.y;
  if(d>0.){o=d<.012?vec3(.90,.99,.97):d<.03?vec3(.36,.82,.86):d<.14?vec3(.10,.56,.65):d<.42?vec3(.05,.40,.52):vec3(.05,.29,.42);
   vec2 P=floor(v*n/px); // bubbles: every column has its own speed, so no rows show
   for(int i=0;i<3;i++){float a=float(i),w=23.+a*14.,x=P.x+a*9.+floor(4.*sin(P.y*.021+a*2.)),cx=floor(x/w),y=floor(P.y-t*(26.+38.*hash(cx*1.73+a*9.))+400.*hash(cx*5.1+a)),H=70.+110.*hash(cx*3.17+a*4.),cy=floor(y/H),h=hash(cx*7.3+cy*13.7+a*5.);if(h>.5)continue;
    float r=1.+floor(h*2.*(1.4+a*.8));vec2 u=abs(vec2(x-cx*w,y-cy*H)-floor(vec2(5.+hash(h*91.+1.)*(w-10.),6.+hash(h*37.+2.)*(H-12.))));if(max(u.x,u.y)<=r&&u.x+u.y<r*1.6+.5)o=mix(o,vec3(.78,.97,.96),r>2.&&u.x+u.y<r-.5?.18:.62);}}}
 gl_FragColor=vec4(o,1.);}`})))
let shadowDue=0,mirrorDue=0
const srgb=(v,c)=>{const s=c.getHex(T.SRGBColorSpace);v.set((s>>16)/255,(s>>8&255)/255,(s&255)/255)}
function size(){
 const box=$('scene'),d=min(devicePixelRatio||1,1.75);if(!box.clientWidth||!box.clientHeight)return
 const {w,h,s}=artFit(box,canvas,P.raw),x=P.raw?Math.round(box.clientWidth*d):w,y=P.raw?Math.round(box.clientHeight*d):h
 W=box.clientWidth;Hh=box.clientHeight;gl.setPixelRatio(1);gl.setSize(x,y,false);target.samples=P.raw?4:0;target.setSize(x,y);fx.raw.value=P.raw?max(1,s/d*min(d,1.75)):0
}
function skyColours(){
 const n=night,d=dusk,s=world.season,flash=still()?0:world.lightning
 paint(skyTop,[0x5fa9dd,0x4f9fe0,0x6aa3cf,0x86aed0][s],0x4a4a84,d,0x0a1531,n);paint(skyMid,[0xa3d3ea,0x98d0ee,0xaccbdc,0xb9d2e2][s],0xc4708c,d,0x15284f,n);paint(skyLow,[0xdcf0f0,0xd8f0f4,0xe9e6d8,0xe3edf3][s],0xffbd84,d,0x2a4a70,n)
 const w=world.weather,g=gloom*.9
 skyTop.lerp(paint(cold,w===6?0x46555f:w===8?0xa3b4c4:0x8496a5,0x101b33,n*.92,0x5d5a78,d*.5),g);skyMid.lerp(paint(cold,w===6?0x68797f:w===8?0xc3d0da:0xa6b6bf,0x182844,n*.92,0x9a7484,d*.5),g);skyLow.lerp(paint(cold,w===6?0x8c9a99:w===8?0xe0e8ec:0xc3ced2,0x24395a,n*.92,0xc99486,d*.5),g)
 if(fogged>.01)for(const c of [skyTop,skyMid,skyLow])c.lerp(paint(cold,0xcfdcdf,0xcfa79c,d*.8,0x2a3f5e,n),fogged*.86)
 haze.color.copy(skyLow).lerp(skyMid,.25)
 if(subsea){paint(skyMid,0x2f9fb0,0x225a86,n);paint(skyLow,0x0f4a62,0x12335a,n);haze.color.copy(skyLow).lerp(skyMid,.444)}
 srgb(fx.top.value,skyTop);srgb(fx.mid.value,skyMid);srgb(fx.low.value,skyLow)
 const thin=clamp(1.15-visibility/14),flat=eye===cam
 if(subsea){haze.near=9;haze.far=mix(54,46,n)}
 else if(flat){haze.near=mix(196,mix(150,104,fogged),thin);haze.far=mix(350,mix(300,226,fogged),thin)}
 else{haze.near=mix(60,mix(26,10,fogged),thin);haze.far=mix(400,mix(210,108,fogged),thin)}
 mist.value.set(still()?0:time*.035,subsea?0:(flat?15:9)*fogged,subsea?7:fogged>.15?6:0,0)
 fx.range.value.set(eye.near,eye.far,+flat);fx.fade.value.set(haze.near,haze.far)
 const t=Math.tan(lens.fov*PI/360);fx.look.value.set(t*lens.aspect,t,lens.fov*PI/180,0);eye.matrixWorld.extractBasis(fx.rgt.value,fx.upw.value,fx.fwd.value);fx.fwd.value.negate()
 // Sun by day, moon by night, on the same path
 const h=hour(),up=n>.5,q=(up?(h+12)%24:h)-12,py=target.height/(P.raw?fx.raw.value:1),px=target.width/(P.raw?fx.raw.value:1),R=flat?py*1.15:py/(lens.fov*PI/180),rise=max(.08,.62-.013*q*q)
 fx.ball.value.set(flat?px*(.5+.42*sin(q*.27+.8)):angle(q*.27+.5)*R,flat?py*(.74+.2*rise):rise*R,+!up,(1-gloom*.95)*(1-fogged))
 fx.t.value=still()?0:time%4000;fx.dark.value=n;fx.glow.value=world.aurora;fx.flash.value=flash;fx.under.value=+subsea;fx.beam.value.set(px*(.56+.2*sin(atan2(fx.fwd.value.x,-fx.fwd.value.z))),py*1.3,subsea?.2*(1-n)*(1-gloom*.6):0)
 fx.cloud.value.set((cloudDrift*.0035)%1000,[2,6,4,4,3,0,2,7,3][world.weather],clamp(gloom*1.3-.3),clamp(gloom*.8+dusk*.4))
}
function halos(){
 const put=(i,x,y,z,r,k,c,g,b)=>{const h=fx.halo.value[i];tmpV.set(x,y,z).project(eye);h.set((tmpV.x+1)/2*target.width,(tmpV.y+1)/2*target.height,tmpV.z>1||tmpV.z<-1||subsea?0:r*target.height*(eye===cam?zoom*.0145:9/(lens.fov*max(8,eye.position.distanceTo(from.set(x,y,z))))),k);fx.hue.value[i].set(c,g,b)}
 const light=clamp(night+.6*dusk+.35*fogged+.25*gloom),f=flame.size
 put(0,flareLight.position.x+clamp(wind/42,-1,1)*1.5,32+f,-12,9*f**.7,.4*light,1,.5,.18)
 put(1,-6.6,27.9,-6,fogHead.visible?(fogged>.3?11:3.4):0,.3+.32*fogged,1,.92,.68)
 put(2,0,42.3,-3.8,3.4,(still()?.35:.15+.6*max(0,sin(time*4.68))**9)*light,1,.2,.1)
 put(3,ship.position.x,8,ship.position.z,ship.visible?3.6:0,.34*light,1,.9,.7)
}
const calmDown=()=>{for(const m of [upper,hook,wire,crowd,steam,fire,fume,spray,foamy,heli,tower,crane,topDrive,drillRod,plant,groundShade,sock,holding])m.visible=!subsea}
function render(elapsed,now){
 aim(elapsed);sea.update({t:time,dt:max(0,time-lifeAt),dark:night,dusk,snow:world.snow,rain,fog:max(fogged,clamp((6-visibility)/7)),thunder:world.weather===6,wind,wave,swell,ships:ownBoats(),rov:rov.position,eye:eye.position,heli:heli.visible?heli.position:null,flare:flame.size,sighting:wildlife[animal]||null,subsea,extended:extended(),still:still()});lifeAt=time
 calmDown();if(!subsea){heli.visible=flight.s!=='Away';steam.visible=!blackout;holding.visible=!!(world.activity||world.fault===8);ship.visible=vessel.s!=='Away'}
 for(const m of supplyJibs)m.visible=!subsea;for(const m of lifeboats)m.visible=!subsea;for(const m of lampCones){m.visible=subsea||rov.position.y<1;m.material.opacity=m.userData.o*(1+1.3*night)}for(const c of cables)c.visible=!subsea&&!['Patrol','Returning'].includes(rescue.s)
 if(subsea){shell.visible=radar.visible=fogLamp.visible=false;for(const m of rooms)m.visible=false;for(const m of stories)m.visible=false;paint(ambient.color,0xd8f6f0,0x86aee8,night);paint(ambient.groundColor,0x5fa5ac,0x2e4f78,night);ambient.intensity=mix(2.3,2.5,night);sun.intensity*=.55;searchLight.intensity=mix(26,60,night)}
 else searchLight.intensity=60
 skyColours();halos()
 {const s=eye===cam;U.uView.value.set(sin(az)*cos(el),sin(el),cos(az)*cos(el),+s);U.uFar.value.copy(U.uMid.value).lerp(U.uLight.value,.42).lerp(tone(0xa58ac4),.7*smooth(0,.5,dusk)*(1-night)*(1-gloom)).multiplyScalar(1+.6*smooth(0,.5,dusk)*(1-night)*(1-gloom))
  if(s)U.uPath.value.set(sin(az),cos(az),extended()?34:29,1);else{const h=hour()-12,a=h*.27+.5;U.uPath.value.set(-sin(a),cos(a),0,0)}}
 const a=(hour()-12)*PI/12;sun.position.set(sin(a)*44,30+30*max(0,cos(a)),26*cos(a));if(night>.5)sun.position.set(-26,46,30)
 if(now>shadowDue&&!subsea){gl.shadowMap.needsUpdate=true;shadowDue=now+160}
 puddles.visible=false
 if(wet>.05&&eye===cam&&snowing<.3){
  if(abs(lastWet-wet)>.005){wetBases.forEach((b,i)=>{const f=sqrt(clamp(wet*1.25-(i%5)*.06,.012,1));wetMesh.setMatrixAt(i,tmp.copy(b).scale(tmpV.set(f,1,f)))});wetMesh.instanceMatrix.needsUpdate=true;lastWet=wet}
  if(now>mirrorDue){mirrorDue=now+400;mirrorCam.copy(cam);mirrorCam.position.y=26.1-cam.position.y;mirrorCam.up.set(0,-1,0);mirrorCam.lookAt(focus.x,26.1-focus.y,focus.z);gl.clippingPlanes=above;gl.setRenderTarget(mirror);gl.render(scene,mirrorCam);gl.clippingPlanes=none}
  puddles.visible=true;puddleMat.uniforms.wet.value=wet;puddleMat.uniforms.size.value.set(target.width,target.height)
 }
 gl.setRenderTarget(target);gl.render(scene,eye);gl.setRenderTarget(null);gl.render(post,flatCam)
}
const above=[new T.Plane(V(0,1,0),-13.09)],none=[];let lifeAt=0
const seen=[],ownBoats=()=>{seen.length=0;if(vessel.s!=='Away')seen.push({x:ship.position.x,z:ship.position.z,moving:vessel.s!=='On station',vz:cos(ship.rotation.y)});for(const v of fleet)if(v.active)seen.push({x:v.m.position.x,z:v.m.position.z,moving:true,vz:0});return seen}

// Acoustic scene. Short procedural voices share seamless source buffers.
// Each emitter has its own distance, obstructions, radial velocity and room send.
const phrases={"Rain front arriving. Watch the grating.": [0.0, 2.2724], "Rain clearing over the jacket.": [2.2724, 1.6607], "Gale warning. Heavy swell.": [3.9332, 1.9867], "Wind now from the west.": [5.9198, 1.3765], "Wind now from the east.": [7.2963, 1.2691], "Wind shift confirmed. Reverse approach and DP station.": [8.5654, 3.4187], "Deck occupied. Hold offshore.": [11.9841, 2.2168], "All hands, change of watch.": [14.2008, 1.8613], "Night watch, check the perimeter.": [16.0621, 1.9098], "Day shift, report to control.": [17.9718, 2.046], "Weather restrictions lifted.": [20.0178, 1.7769], "All exposed work suspended.": [21.7948, 1.7423], "Weather standby. Secure the deck.": [23.537, 2.2002], "All stations, rescue exercise.": [25.7372, 2.3702], "Medical transfer has priority.": [28.1073, 2.0871], "Exercise complete. Resume operations.": [30.1944, 2.858], "Emergency lighting active.": [33.0524, 1.7068], "Main bus restored.": [34.7593, 1.2909], "Flight delayed by fog.": [36.0502, 1.3604], "Stand by for lightning.": [37.4106, 1.4537], "Muster at the west stair.": [38.8642, 1.6031], "Emergency generator online.": [40.4673, 1.9914], "Radio check. Read you five.": [42.4588, 1.8757], "Helideck, prepare for arrival.": [44.3344, 2.0346], "Stand by for a crew change.": [46.369, 1.8337], "Low cloud approaching.": [48.2028, 1.5158], "Heavy seas on the western side.": [49.7186, 1.9678], "All crew to shelter.": [51.6864, 1.2337], "Forklift take the bypass.": [52.9201, 1.4191], "Fuel cart take the bypass.": [54.3392, 1.5958], "Control to deck. Confirm visual.": [55.9349, 2.286], "Fire team, stand by.": [58.2209, 1.5536], "Incoming weather front.": [59.7745, 1.4323], "Holding DP alongside the east leg.": [61.2067, 2.587], "Returning with fresh supplies.": [63.7938, 1.9948], "Taking the long way round the jacket.": [65.7886, 2.255], "Clear of the crane. Under way.": [68.0436, 1.9151], "Northstar clear. See you next run.": [69.9587, 2.6828], "DP engaged on the leeward leg.": [72.6415, 2.1113], "Finishing this turn before crossing.": [74.7528, 2.3405], "Standing offshore until seas ease.": [77.0933, 2.4277], "Bow thruster online.": [79.521, 1.7373], "Request permission to approach.": [81.2583, 2.0608], "Holding station.": [83.3191, 1.3787], "Supply run delayed.": [84.6978, 1.5232], "Cargo manifest received.": [86.2211, 1.9609], "Ready for first lift.": [88.182, 1.6683], "Maintaining position.": [89.8503, 1.6113], "Deck crew standing by.": [91.4615, 1.6161], "Established at the approach gate.": [95.5281, 1.8429], "Low pass over the H.": [97.371, 1.5627], "Boom clear. Cleared to land.": [98.9337, 1.8608], "Turning onto the new heading.": [100.7945, 1.4463], "Pass complete. Climbing out.": [102.2408, 1.9282], "Pass complete. Circling back.": [104.1689, 2.0692], "On deck. Swapping three technicians.": [106.2381, 2.1477], "Three aboard. Request fuel cart.": [108.3858, 2.2969], "Fuel clear. Engines starting.": [110.6827, 1.9771], "Lifting for perimeter sweep.": [112.6598, 2.0113], "Request low pass before departure.": [114.6711, 2.1364], "Clear of the deck. Beginning sweep.": [116.8075, 2.0005], "Sweep complete. Heading home.": [118.808, 1.7725], "Switching to low hover.": [122.9021, 1.2219], "Returning for a low pass.": [124.124, 1.6206], "Approach reversed. Rejoining into wind.": [125.7446, 2.6178], "Boom in sector. Rejoining into wind.": [128.3623, 2.3419], "Swell over limit. Rejoining into wind.": [130.7043, 2.632], "Weather hold. Rejoining into wind.": [133.3363, 2.1042], "Diverting to the coast.": [135.4405, 1.4893], "Holding offshore.": [136.9298, 1.0957], "Traffic in sight.": [138.0255, 1.2972], "Inspection pass approved.": [139.3227, 1.5443], "Rescue winch deployed.": [140.867, 1.5613], "Cabin secure. Ready for lift.": [142.4282, 2.0631], "Cargo secured. Ready for lift.": [144.4913, 2.1108], "Patient aboard. Ready for lift.": [146.6022, 1.9912], "Utility crew on deck.": [148.5933, 1.5097], "On deck. Taking the patient.": [150.1031, 1.7736], "On deck. Unloading equipment.": [151.8767, 1.8853], "On deck. Collecting inspectors.": [153.762, 2.1186], "On deck. Service team clear.": [155.8806, 1.8588], "Taking cargo to C1.": [157.7394, 1.5438], "Taking cargo to C2.": [159.2833, 1.6566], "Taking cargo to C3.": [160.9398, 1.6987], "Backload from C1.": [162.6385, 1.2956], "Backload from C2.": [163.9341, 1.4033], "Backload from C3.": [165.3373, 1.4561], "Hook clear. Parking the boom.": [166.7934, 1.8782], "Lowering to the aft deck.": [168.6716, 1.4495], "Taking the weight.": [170.1211, 1.0013], "Load clear.": [171.1224, 0.8462], "Waiting on the swell.": [171.9686, 1.3435], "Stop the lift.": [173.3121, 1.0028], "Taking up slack.": [174.3149, 1.0261], "Load over the deck.": [175.341, 1.0139], "Bay C1 received.": [176.3549, 1.341], "Bay C2 received.": [177.6959, 1.2771], "Bay C3 received.": [178.973, 1.3873], "Backload landed on Northstar.": [180.3603, 2.2884], "Slings secured.": [182.6487, 1.2777], "Hold there. Vessel coming up.": [183.9264, 2.0106], "Landing zone clear.": [185.937, 1.6069], "Load secure. Clear the hook.": [187.5439, 1.9132], "Fire team in position.": [189.4571, 1.7853], "Deck clear for departure.": [191.2424, 1.6282], "Landing lights on.": [192.8707, 1.4473], "Chocks in position.": [194.318, 1.4307], "Remove chocks.": [195.7487, 1.2973], "Stand clear of the rotor.": [197.046, 1.6496], "Fuel hose connected.": [198.6956, 1.6193], "Fuel line clear.": [200.3148, 1.4159], "Standing by for rotor stop.": [201.7308, 1.9734], "Requesting the next crane transfer.": [203.7042, 2.4574], "Supplies checked in.": [206.1616, 1.4126], "Replacement parts received.": [207.5742, 1.8747], "Provisions received.": [209.4488, 1.4037], "Pipe rack stocked.": [210.8525, 1.3594], "Tanks replenished.": [212.2119, 1.2383], "Rescue boat secured.": [213.4503, 1.5368], "Fire exercise complete.": [214.987, 1.8317], "Lower away. Ready for patrol.": [216.8187, 1.9467], "FRC waterborne. Starting patrol.": [218.7655, 2.7533], "All four legs clear. Coming alongside.": [221.5188, 2.6273], "Hooks secured. Take the weight.": [224.1462, 1.8509], "Secured in the cradle.": [225.9971, 1.4961], "Survivor in sight.": [227.4932, 1.3638], "Recovery complete.": [228.857, 1.2123], "Beginning search pattern.": [230.0693, 1.4864], "Returning to the davit.": [231.5557, 1.3773], "Moonpool clear. Paying out tether.": [232.9329, 2.1043], "Floodlights on. Checking jacket welds.": [235.0373, 2.5809], "Inspection complete. Returning to pool.": [237.6182, 2.8434], "Under the A-frame. Winching up.": [240.4616, 1.8526], "Cage docked. Umbilical secure.": [242.3142, 2.1282], "Surveying the pipeline.": [244.4424, 1.4608], "Checking for corrosion.": [245.9033, 1.5143], "Checking the sensor.": [247.4176, 1.3442], "Recovering a dropped tool.": [248.7618, 1.6372], "Measuring marine growth.": [250.399, 1.5644], "Inspecting the power cable.": [251.9634, 2.0442], "Investigating sonar contact.": [254.0076, 2.2184], "Manipulator deployed.": [256.226, 1.5164], "Tether tension high.": [257.7424, 1.2254], "Line clear.": [258.9678, 0.8972], "Pipe connection complete.": [259.865, 1.6678], "Drilling suspended. Awaiting pipe.": [261.5328, 2.4087], "Rotation stopped.": [263.9415, 1.4018], "Checking circulation.": [265.3433, 1.6223], "Drilling resumed.": [266.9657, 1.1238], "Generator changeover.": [268.0894, 1.6345], "Fault isolated. Repair in progress.": [269.7239, 2.5297], "Generator temperature alarm.": [272.2536, 2.015], "Inspection requested.": [274.2686, 1.6708], "Hydraulic pressure low.": [275.9394, 1.7065], "Checking a deck light.": [277.6459, 1.4312], "Crane sensor fault.": [279.0771, 1.421], "Replace the windsock.": [280.4981, 1.6048], "Cargo latch jammed.": [282.1029, 1.4727], "Maintenance complete.": [283.5756, 1.2933], "Pump running.": [284.8689, 0.9855], "Standby power available.": [285.8544, 1.8933], "Pipe section connected.": [287.7477, 1.6153], "Top drive online.": [289.3629, 1.5312], "Drilling floor secure.": [290.8941, 1.4452], "Fuel reserve low.": [292.3392, 1.448], "Fresh water running low.": [293.7872, 1.6099], "Cooling system restored.": [295.3972, 1.8458], "Power demand rising.": [297.243, 1.5943], "Electrical test complete.": [298.8373, 1.8975], "Awaiting replacement parts.": [300.7348, 1.911], "Fault cleared.": [302.6458, 1.0172], "Fog bank approaching.": [303.6631, 1.4303], "Visibility improving.": [305.0933, 1.5495], "Gale from the west.": [306.6428, 1.1643], "Sleet on the upper deck.": [307.8071, 1.4903], "Lightning to the south.": [309.2973, 1.3073], "Pressure falling.": [310.6046, 1.0303], "Winds easing.": [311.6349, 1.0103], "Moderate rain.": [312.6452, 1.0382], "Atlantic swell building.": [313.6835, 1.4945], "Storm warning.": [315.178, 1.0078], "Sea state improving.": [316.1858, 1.2877], "Osprey four inbound. Request landing.": [317.4736, 2.446], "Kestrel two inbound. Request landing.": [319.9196, 2.6001], "Guardian nine inbound. Request landing.": [322.5197, 2.8101], "Petrel six inbound. Request landing.": [325.3297, 2.4848], "Atlas eight inbound. Request landing.": [327.8145, 2.3561]}
let ctxA,master,limiter,verb,reverbLevel,sound=false,bank,decodeStarted=false
let audioAt=-1,audioTime=0,busyUntil=0,lastRadio,voiceActive=0,nextFoot=0,nextBird=0,nextHit=0,nextPing=0,nextDP=0,lastPhase=-1,nextChatter=0
const queue=[],layers=[],bus=[],buffers={}
const roomPoints=[null,V(0,18,13),V(-21,19,4),V(4,21,10),V(1,14,6),V(0,17,-3),V(0,7,7),V(-9,21,-2),V(-12,17,-3),ship.position,frc.position,heli.position,rov.position]
const earIndex=()=>ears[P.listen][1]||(subsea?12:[1,6,2,3,5,9,7,8,12,12,1,1][P.cam])
function param(p,v,d=.11){if(Number.isFinite(v))p.setTargetAtTime(v,ctxA.currentTime,d)}
function wireNode(a,b){a.connect(b);return a}
function gain(to,level=1){let g=ctxA.createGain();g.gain.value=level;return wireNode(g,to)}
function filter(to,kind,hz,q=.72){let f=ctxA.createBiquadFilter();f.type=kind;f.frequency.value=hz;f.Q.value=q;return wireNode(f,to)}
function synth(key,duration,fn,stereo=1){
 let sr=key==='room'?ctxA.sampleRate:24000,b=ctxA.createBuffer(stereo,Math.round(sr*duration),sr)
 for(let i=0;i<stereo;i++){
 let a=b.getChannelData(i),brown=0,pink=0
 for(let j=0;j<a.length;j++){
 let t=j/sr,n=Math.random()*2-1;pink=.91*pink+.34*n;brown=.989*brown+.091*pink
 a[j]=clamp(fn(t,n,pink,brown,i),-1,1)
 }
 let fade=240
 for(let j=0;j<fade;j++){a[j]*=j/fade;a[a.length-1-j]*=j/fade}
 }
 buffers[key]=b
}
function resources(){
 synth('sea',11,(t,n,p,b,i)=>.39*(p+.38*b+.16*n)*(.74+.18*sin(t*TAU*3/11+i)+.15*sin(t*TAU*7/11)),2)
 synth('wind',9,(t,n,p,b,i)=>.27*b+.043*p+.02*n,2)
 synth('hiss',4,(t,n,p)=>.26*n+.21*p,2)
 synth('rain',6,(t,n,p,b,i)=>.23*n+.2*p+(Math.random()<.006?.66:0),2)
 synth('diesel',4,(t,n,p,b)=>{let a=TAU*(19*t+.016*sin(t*PI));return .17*(sin(a*3)+.67*sin(a*6)+.39*sin(a*7))+.39*p*(.35+.65*max(0,cos(a))**6)+.14*b})
 synth('rotor',5,(t,n,p,b)=>{
 let a=TAU*(17*t+.045*sin(t*TAU*.6)),pulse=max(0,cos(a))**4
 return .13*sin(2*a)+.085*sin(3*a)+pulse*(.48*p+.36*sin(a*5)+.26*b)+.076*b
 })
 synth('gear',4,(t,n,p)=>.1*sin(2*PI*337*t+.3*sin(PI*6*t))+.059*sin(TAU*673*t)+.043*sin(TAU*1021*t)+.143*p)
 synth('jet',5,(t,n,p)=>.12*sin(TAU*865*t+.63*sin(t*TAU*4.2))+.058*sin(TAU*1718*t)+.24*p+.093*n)
 synth('hum',5,(t,n,p)=>.19*sin(TAU*50*t)+.09*sin(TAU*101*t)+.07*sin(TAU*149*t)+.095*p)
 synth('pump',4,(t,n,p,b)=>.23*b+.35*(p+.33*sin(TAU*80*t))*max(0,sin(TAU*2.5*t))**3)
 synth('whistle',6,(t,n,p)=>.14*sin(TAU*446*t+2*sin(TAU*.5*t))*(.56+.35*sin(t*PI))+.12*p)
 synth('turbine',3,(t,n,p)=>.125*sin(TAU*153*t+.32*sin(11*t))+.1*sin(TAU*328*t)+.41*p)
 synth('room',1.9,(t,n,p)=>((t>.021?.41*n+.52*p:0)*Math.exp(-4.5*t)+(abs(t-.056)<.00013?.81:0)+(abs(t-.116)<.00015?.52:0)),2)
}
function spatial(point,last){
 let k=earIndex(),p=roomPoints[k],indoor=[3,7,8,9,11].includes(k),submerged=k===12
 let dx=point.x-p.x,dz=point.z-p.z,dist=hypot(dx,dz,point.y-p.y),radial=last==null?0:(dist-last)/max(.016,audioTime)
 let blocked=false
 for(let j=1;j<6;j++){
 let u=j/6,x=p.x+u*dx,z=p.z+u*dz,y=mix(p.y,point.y,u)
 if(x< -4.7&&x> -14.61&&z> -7.5&&z<1&&y>13&&y<22||y<13&&y>11.8&&abs(x)<17&&abs(z)<10){blocked=true;break}
 }
 let underwater=submerged&&point.y>1,far=dist>5
 return {dist,vol:(k===1?1.17:1.48)/(1+(dist/(k===1?30:13))**1.49)*(blocked&&far?.59:1)*(indoor&&far?.55:1)*(underwater?.29:1),pan:clamp((dx*cos(az)-dz*sin(az))/(dist+3),-.92,.92),freq:underwater?410:blocked&&far?1080:indoor&&far?1570:15500/(1+dist*.032),rate:clamp(343/(343+clamp(radial,-32,32)),.92,1.097)}
}
function layer(ch,key,loc,power,pitch,hz=16000,type='lowpass',q=.72){
 let src=ctxA.createBufferSource(),v=gain(bus[ch],0),pan=wireNode(ctxA.createStereoPanner(),v),oc=filter(pan,'lowpass',8000),f=filter(oc,type,hz,q)
 v.connect(verb);src.buffer=buffers[key];src.loop=true;src.connect(f);src.start(0,Math.random()*src.buffer.duration)
 layers.push({src,v,pan,oc,loc,power,pitch})
}
function initMix(){
 const A=window.AudioContext||window.webkitAudioContext
 ctxA=new A({latencyHint:'playback'})
 limiter=wireNode(ctxA.createDynamicsCompressor(),LW.output(ctxA))
 Object.assign(limiter.threshold,{value:-13});limiter.knee.value=12;limiter.ratio.value=6;limiter.attack.value=.004;limiter.release.value=.25
 master=gain(limiter,0)
 for(let i=1;i<=9;i++)bus[i]=gain(master,loud(i))
 resources()
 reverbLevel=gain(master,.11);verb=wireNode(ctxA.createConvolver(),reverbLevel);verb.buffer=buffers.room
 const sea=()=>swell/3.1,windy=()=>abs(wind)/24,flightGain=()=>heli.visible?spin:0,boat=()=>ship.visible?1:0
 layer(1,'sea',V(-11,0,14),()=>.32+.15*sea(),.94,3100)
 layer(1,'wind',V(9,0,1),()=>.28*sea()*(1+.21*sin(time*1.2)),.73,240)
 layer(1,'sea',V(14,1,-5),()=>.22*sea()*(1+.29*sin(time*.81)),1.21,880)
 layer(2,'wind',V(-9,23,-8),()=>.18*windy()*(1+.29*sin(time*.62)),1.02,1200)
 layer(2,'whistle',V(0,33,-4),()=>.08*windy()**1.6,()=>.45+.24*windy(),1400)
 layer(2,'hiss',V(-25,21,9),()=>.073*windy()**1.35,()=>.76+.24*windy(),3000)
 layer(3,'rain',V(-5,15,2),()=>.43*rain,1,5800)
 layer(3,'rain',V(12,15,-2),()=>.32*rain,.73,1350,'bandpass',1.1)
 layer(4,'rotor',heli.position,()=>flightGain()*.96,()=>max(.1,spin*aircraft[world.plane][4]/24),2200)
 layer(4,'jet',heli.position,()=>flightGain()*.24,()=>.42+.57*spin,4800)
 layer(4,'gear',heli.position,()=>flightGain()*.136,()=>.39+.46*spin,2400)
 layer(4,'sea',heli.position,()=>flightGain()*.49*clamp((31-heli.position.y)/13),1.32,1340)
 layer(4,'rotor',holding.position,()=>holding.visible?.33:0,.86,1670)
 layer(5,'diesel',ship.position,()=>boat()*(.39+.19*sv.v.length()/5),()=>.79+.064*sv.v.length(),1700)
 layer(5,'pump',ship.position,()=>boat()*.19,1.75,800)
 layer(5,'turbine',frc.position,()=>frc.position.y<2?.43:0,()=>.53+.071*fv.v.length(),1550)
 layer(5,'gear',rov.position,()=>sub.s!=='In garage'?(earIndex()===12?.36:.052):0,()=>.51+.16*rovVel.length(),1050)
 layer(6,'hum',V(-5,8,7),()=>blackout?.08:.26,1,370)
 layer(6,'diesel',V(-11,8,7),()=>blackout?.09:.21,()=>.85+world.power*.0014,1200)
 layer(6,'wind',V(26,30,-12),()=>(.38+.13*sin(time*3.18))*(.6+.5*flame.size),()=>1.5-.3*clamp(flame.size-1),920)
 layer(6,'hiss',V(26,30,-12),()=>(.13+.042*sin(time*4))*flame.size,.89,2500)
 layer(6,'gear',crane.position,()=>job?.28:.01,()=>.77+abs(swayV.x)*.04,2200)
 layer(6,'pump',V(9,14,-2),()=>activeDrill()?.27:0,1,2600)
 layer(6,'turbine',V(0,17,-4),()=>activeDrill()&&!world.drill?.27:.022,.61,1900)
 layer(6,'diesel',vehicles[0].m.position,()=>vehicles[0].wait?.046:.16,1.52,1800)
 layer(4,'rotor',heli.position,()=>flightGain()*clamp((hacc.length()-.35)/12,0,.42),()=>max(.14,spin*2.71),1730)
 layer(4,'gear',heli.position,()=>flightGain()*(.052+abs(heli.rotation.z)*.16),()=>max(.34,spin*1.34),2000)
 layer(7,'hiss',V(-9,19,-3),()=>earIndex()===8?.12:.037,1,520)
}
const cueDefs={metal:[6,1.63,.46],touch:[4,.82,.58],splash:[1,1.67,.57],horn:[5,2.36,.48],alarm:[6,3,.33],thunder:[3,6.1,1.3],foot:[7,.23,.2],bird:[9,.98,.24],ping:[5,1.28,.14],click:[8,.14,.19],hiss:[8,.26,.12],start:[4,3.2,.39],stop:[6,1.9,.31],thruster:[5,1.7,.26],chain:[6,.95,.29],beep:[6,.35,.19],drip:[3,.41,.18],hull:[5,1.42,.51]}
function sample(key,variation){
 let id=key+variation;if(buffers[id])return buffers[id]
 let [,dur]=cueDefs[key],mult=.89+variation*.024
 synth(id,dur,(t,n,p,b)=>{
 let a=t*mult*TAU,dec=r=>Math.exp(-t*r),u=t/dur,en=sin(PI*u)
 switch(key){
 case 'metal':case 'chain':case 'touch':case 'foot':case 'hull':{
 let v=key==='chain'?a*3.1:key==='foot'?a*1.24:key==='metal'?a:a*.49
 let f=key==='chain'?max(0,sin(97*t))**2:1
 return f*(dec(29)*p+.29*dec(6)*sin(v*74)+.21*dec(4.6)*sin(v*173)+.12*dec(4)*sin(v*467.6)+.093*dec(3.2)*sin(v*823.8)+.11*dec(3.6)*sin(v*254.3))}
 case 'splash':case 'thruster':return (p*.47+b*.28+n*.12)*min(1,t*9)*dec(1.54)*(1+.23*sin(a*7))
 case 'thunder':return (.7*b+.21*p*dec(2)+.14*sin(a*43)*dec(2))*dec(.42)*(.77+.29*sin(a*1.71)+.17*cos(a*2.71))
 case 'horn':return en**.45*(.24*sin(a*136)+.22*sin(a*172)+.11*sin(a*272)+.065*sin(a*544)+.041*p)
 case 'alarm':case 'beep':return (.32*sin(a*637)+.19*sin(a*810))*clamp(15*sin(t*TAU*2.4))
 case 'bird':return en*(.23*sin(a*958+41*sin(t*11))+.12*sin(a*1921+76*sin(t*11))+.09*p)*clamp(1.1+sin(t*12))
 case 'ping':case 'drip':return .53*sin(a*(key==='ping'?1260:810+490*u))*dec(4)+.06*p*dec(22)
 case 'start':case 'stop':return en*(.22*sin(a*(key==='start'?142+310*u:580-240*u))+.16*p)
 default:return (key==='click'?dec(42):en)*(.66*n+.14*sin(922*a))
 }})
 return buffers[id]
}
function cue(key,p,d=0){
 if(!sound||LW.paused||voiceActive>11)return
 let [ch,,level]=cueDefs[key],s=spatial(p),radioFX=ch===8
 let g=gain(bus[ch],level*(radioFX?1:s.vol)),pan=wireNode(ctxA.createStereoPanner(),g),f=filter(pan,'lowpass',radioFX?3400:s.freq)
 let src=wireNode(ctxA.createBufferSource(),f)
 src.buffer=sample(key,Math.floor(Math.random()*14));src.playbackRate.value=.967+Math.random()*.067
 pan.pan.value=radioFX?0:s.pan;if(!radioFX)g.connect(verb)
 voiceActive++
 src.onended=()=>{voiceActive--;g.disconnect();src.disconnect();pan.disconnect();f.disconnect()}
 src.start(ctxA.currentTime+d)
}
function speak(who,msg){
 if(!phrases[msg]||!sound||!bank||LW.rate>2)return caption(who,msg)
 const important=/Emergency|fault|Divert|Muster|alarm|warning|Rejoining|priority|Stop the lift|suspend/.test(msg)
 if(important){queue.length=0;if(lastRadio){try{lastRadio.stop()}catch{}busyUntil=0}}
 if(queue.length<5)queue.push({who,msg,at:time,important})
}
function radioTick(){
 if(!bank||!queue.length||ctxA.currentTime<busyUntil)return
 let {who,msg,at,important}=queue.shift()
 if(time-at>9&&!important)return
 let [pos,len]=phrases[msg],src=ctxA.createBufferSource()
 src.buffer=bank
 let factor=who===flight.name?.98:who==='Engineering'?.922:who==='Deep-7'?1.07:who==='Deck'?1.065:1
 let range=who===flight.name?heli.position.length():who==='Northstar'?ship.position.length():15
 let out=gain(bus[8],1.025*clamp(1-range/380,.62,1)),hp=filter(out,'highpass',325),lp=filter(hp,'lowpass',3340-min(1100,range*8))
 src.connect(lp);src.playbackRate.value=factor;let now=ctxA.currentTime
 cue('click',V());cue('hiss',V())
 src.start(now+.12,pos,len)
 lastRadio=src;busyUntil=now+.42+len/factor
 let hiss=wireNode(ctxA.createBufferSource(),gain(lp,.069+range*.00048));hiss.buffer=buffers.hiss;hiss.loop=true;hiss.start();hiss.stop(busyUntil-.18)
 src.onended=()=>{if(lastRadio===src){lastRadio=null;cue('click',V())}src.disconnect();out.disconnect()}
 caption(who,msg,len/factor+1.2)
}
function mixAudio(){
 if(!sound||!ctxA||LW.paused)return
 let now=ctxA.currentTime;if(now-audioAt<.044)return
 audioTime=now-audioAt;audioAt=now
 let indoor=[3,7,8,9,11].includes(earIndex()),speaking=now<busyUntil
 param(master.gain,P.vol*.9)
 for(let i=1;i<=9;i++)param(bus[i].gain,loud(i)*(i===8||!speaking?1:.59),.06)
param(reverbLevel.gain,indoor?.27:earIndex()===12?.21:.091)
 for(let l of layers){
 let s=spatial(l.loc,l.last);l.last=s.dist
 param(l.pan.pan,s.pan);param(l.v.gain,l.power()*s.vol);param(l.oc.frequency,s.freq)
 param(l.src.playbackRate,(typeof l.pitch==='function'?l.pitch():l.pitch)*s.rate)
 }
 radioTick()
 if(time>nextBird){nextBird=time+7+Math.random()*23;if(!subsea&&night<.5&&!storm)cue('bird',V(-14,26,7))}
 if(time>nextHit){
 let j=Math.floor(time*2)%4,x=j%2?12:-12,z=j>1?7:-7
 if(wave(x,z)>.15*swell){cue('splash',V(x,1,z));nextHit=time+1.2+Math.random()*1.7}
 if(ship.visible&&abs(sv.dy)>1.1){cue('hull',ship.position);nextHit=time+2}
 }
 if(time>nextChatter){if(vehicles[0].work)cue('beep',vehicles[0].m.position);nextChatter=time+1.01}
 if(time>nextFoot){let c=crew.find(c=>c.walking&&c.p.distanceTo(roomPoints[earIndex()])<13);if(c)cue('foot',c.p);nextFoot=time+.37}
 if(time>nextPing&&sub.s==='Inspecting'){if(earIndex()===12){cue('ping',rov.position);cue('ping',V(9,-4,7),.48)}nextPing=time+4.7}
 if(time>nextDP){if(vessel.s==='On station')cue('thruster',ship.position);if(wet>.33)cue('drip',V(3,10,4));nextDP=time+4+Math.random()*4}
 if(job&&job.phase!==lastPhase){lastPhase=job.phase;cue('chain',hook.position)}
}
// ---- The interface
const storeKey='flare-stack.v1',cameraNames=['Isometric','Waterline','Helideck','Crane cabin','Derrick crown','Ship bridge','Control room','Mess hall','Under water','Robot camera','Drone','Free camera']
const sceneNames=['Quiet morning','Supply day','Golden hour landing','The big storm','Fog and the lamp','Flare at midnight','Snow on the rails','Northern lights','Wind and whitecaps','Surprise me']
const eventNames=['Flare burns high','Helicopter flies low','Dolphins pass by','A whale comes up','Rescue exercise','Medical flight','Fire drill','Power cut','Crane fault','Supply ship is late','Lightning close by','Northern lights']
const faultNames=['Deck light is out','Crane fault','Low oil pressure','Cargo latch is stuck','Generator runs hot','Windsock is torn','Robot cable is tight','Power cut','Medical flight','Rescue exercise','Fire drill','Electrical test','Muster drill','Supply ship is late','Radio check']
const jobNames=['Check the welds','Follow the pipeline','Look for rust','Read the sensor','Find a lost tool','Measure the growth','Check the cable','Look at the sonar contact']
const kinds=['Helicopter','Supply ship','Rescue boat','Robot','Crane','Forklift','Fuel cart']
const saying={Inbound:'Coming in',Holding:'Waiting','Short final':'Landing','Crew change':'Swapping crew',Refueling:'Taking fuel',Starting:'Starting up',Lifting:'Taking off',Sweep:'Flying round',Departing:'Flying home','Go-around':'Going round',Rejoining:'Circling back',Inspection:'Flying low',Away:'Ashore','On station':'Alongside','Standing off':'Standing off','Changing side':'Changing side',Outbound:'Leaving','On davit':'Stowed',Lowering:'Going down',Patrol:'On patrol',Returning:'Coming back',Hoisting:'Being lifted','In garage':'In its cage',Inspecting:'At work',Recovering:'Coming up',Winching:'Coming up',Standby:'Ready',Slewing:'Swinging round',Hooking:'Hooking on',Transferring:'Moving the load','Landing load':'Setting it down',Retracting:'Lifting the hook',Shuttling:'Fetching a box',Circulating:'Doing rounds',Waiting:'Waiting',Yielding:'Giving way','Rotor hold':'Clear of rotor',Clearing:'Clearing the way',Loaded:'Carrying a box',Handling:'Moving a box',Fueling:'Fuelling','To helideck':'To the helideck'}
const layers3=[[90,'Sand','#d7bd84','#c8a96d'],[320,'Clay','#8d6a5a','#7a594c'],[760,'Chalk','#e8e4d2','#cfcbb8'],[1180,'Shale','#5d6b7c','#4d5a6a'],[1560,'Gas sand','#e0a24c','#c98936'],[1800,'Salt','#c3d6dc','#a9c0c9'],[2300,'Oil sand','#4a3a38','#362a2b'],[2600,'Granite','#8b8295','#756d80']]
const steps=['Drill','Stop','Lift','Join','Flush','Check'],teams=[['Deck',[5,7,10]],['Drill',[4,0,1]],['Safety',[2,3,6]],['Inside',[8,9,11,12]]].map(([n,r])=>[n,crew.filter(c=>r.includes(c.role))])
const ears=[['Where the camera is',0],['On deck',4],['Helideck',2],['Crane cabin',3],['Control room',7],['Supply ship',9],['By the legs',6],['Under water',12]]
let resetting=false,storage=true,cinema=false,cutAt=0,picked=0,person=teams[0][1][0],team=0,card=null,captionUntil=0
const minutes=()=>world.clock/60,dayNow=()=>Math.floor(world.clock/86400)+1

// ---- Words from the rig
const calls=[],channels=['All','Deck','Traffic','Drill','Weather']
const channelOf=(who,what)=>who==='Drill floor'||who==='Engineering'?3:who==='Weather'||/[Ww]eather|[Ww]ind|[Ss]torm|[Ss]well|[Ll]ightning|[Ff]og/.test(what)?4:['Deck','Crane','Forklift','Fuel cart'].includes(who)||/watch|shift|report|line|lift/.test(what)&&who==='Control'?1:2
const caller=who=>who==='FRC-1'?'Rescue boat':who
function toast(s){$('note').textContent=LW.plain(s)}
function radio(who,msg){const c=channelOf(who,msg);if(!P.channel||P.channel===c)speak(who,msg);else calls.unshift([who,msg,minutes(),c]);calls.length=min(calls.length,40)}
// Shown when the voice starts, or at once when there is no voice.
function caption(who,msg,secs=4.2){
 if(!who){$('caption').hidden=true;return}
 calls.unshift([who,msg,minutes(),channelOf(who,msg)]);calls.length=min(calls.length,40)
 captionUntil=performance.now()+secs*1000;const e=$('caption');e.hidden=!P.subs;e.replaceChildren(...LW.call(caller(who),msg,minutes()).childNodes)
}
// A jump in time leaves no words behind from the time before
function hushNow(){caption();calls.length=queue.length=0}
function seenNow(i){world.seen[i]=(world.seen[i]||0)+1;world.sight[i]=minutes()}

// What goes in the shift log
const noted={'Crew change':'Landed with a crew','On station':'Alongside the rig',Outbound:'Left for the coast',Departing:'Flew home',Patrol:'On patrol around the legs','In garage':'Back in its cage'}
function logged(a,s){if(s==='Inspecting')record('Robot',jobNames[world.mission]);else if(noted[s])record(a===rescue?'Rescue boat':a===sub?'Robot':a.name,noted[s])}

// ---- What the shift does by itself
const layerAt=d=>layers3.find(l=>d<l[0])||layers3.at(-1),pressure=()=>Math.round(world.bit*.105+(layerAt(world.bit)[1]==='Gas sand'?74:0)+(world.drill===4?9:0)+4*sin(time*.7))
function shiftStep(){
 const a=world
 flame.goal=blackout?.5:time<a.burnAt?2.5:layerAt(a.bit)[1]==='Gas sand'?1.55:1
 if(a.pull)a.bit=max(a.depth-240,a.bit-15*dt);else if(a.bit<a.depth)a.bit=min(a.depth,a.bit+15*dt)
 if(a.depth>2590){a.depth=a.bit=330;record('Drill floor','The well is finished. A new one starts.')}
 if(a.event>=0&&time>a.eventEnd)a.event=-1
 if(a.season===3&&night>.9&&a.weather<2&&time>a.auroraAt+900&&a.cycle%3===1)a.auroraAt=time+90
 if(abs(wind)>36&&!a.gale){a.gale=true;seenNow(0)}else if(abs(wind)<24)a.gale=false
}
function daylight(){
 const t=hour(),half=[6.3,7.2,6.2,5.2][world.season]
 night=clamp((abs(t-12)-half)/1.24);dusk=clamp(1-abs(abs(t-12)-half+.17)/1.57)
}

// ---- Saving
const vectors=()=>[sv.v,fv.v,hvel,rovVel,sway,swayV,tip,pivot,path3]
function data(){return JSON.stringify({v:1,P:{...P,cam:0},world,units:units.map(a=>[a.s,a.age,a.due]),crew:crew.map(c=>[c.p.toArray(),c.wait,c.progress]),boxes:crates.map(b=>b.userData),stock:stock.map(b=>crates.indexOf(b)),truck:vehicles.map(a=>[a.p,a.reserved,a.lastBay]),load:crates.indexOf(vehicles[0].load),freight:crates.indexOf(freight),job:job&&[job.load,job.i,job.phase,crates.indexOf(job.box)],
 positions:[ship,frc,heli,rov,hook].map(g=>[g.position.toArray(),g.rotation.toArray()]),fleet:fleet.map(v=>[v.active,v.due,v.route,v.progress,v.wait,v.m.position.toArray()]),vectors:vectors().map(v=>v.toArray()),route:shipRoute.map(v=>v.toArray()),
 args:[time,wind,dir,side,swell,wet,rain,seaPhase,deckOps,sorties,spin,orbit,locked,swap,heading,needsFuel,fuelAge,refueled,frcH,patrol,dive,rope,stationSide,transfer,boomYaw,cable,reach,bayLock,inspect,passDeparture,planeChoice,visibility,animal,leap,sightingAt,az,el]})}
const numbers=a=>Array.isArray(a)&&a.every(Number.isFinite)
const whole=d=>d?.v===1&&Number.isFinite(d.world?.clock)&&d.world.weather>=0&&d.world.weather<9&&d.world.season>=0&&d.world.season<4&&Array.isArray(d.world.log)&&Array.isArray(d.world.seen)&&d.units?.length===7&&d.units.every(u=>typeof u[0]==='string')&&d.crew?.length===crew.length&&d.crew.every(c=>numbers(c[0]))&&d.boxes?.length===3&&d.stock?.length===3&&d.truck?.length===2&&d.fleet?.length===fleet.length&&d.positions?.length===5&&d.positions.every(p=>numbers(p[0]))&&d.vectors?.length===9&&d.vectors.every(numbers)&&Array.isArray(d.route)&&d.args?.length===37&&numbers(d.args.slice(0,2))
function take(d){
 for(const k in P)if(k==='mix')Object.assign(P.mix,d.P?.mix);else if(typeof d.P?.[k]===typeof P[k])P[k]=d.P[k]
 P.listen=ears[P.listen]?P.listen:0;P.channel=channels[P.channel]?P.channel:0;P.cam=0
 Object.assign(world,d.world)
 ;[time,wind,dir,side,swell,wet,rain,seaPhase,deckOps,sorties,spin,orbit,locked,swap,heading,needsFuel,fuelAge,refueled,frcH,patrol,dive,rope,stationSide,transfer,boomYaw,cable,reach,bayLock,inspect,passDeparture,planeChoice,visibility,animal,leap,sightingAt,az,el]=d.args
 azGoal=az;elGoal=el;storm=closedWeather();raining=climate()[3]>.1;blackout=world.fault===7;queue.length=wake.length=0;lifeAt=time;operationsStamp=thunderAt=0;nextBolt=time+4;lastFuel=false;nextBird=nextHit=nextPing=nextDP=nextChatter=nextFoot=time
 for(const b of breaks)b.at=-9
 units.forEach((u,i)=>[u.s,u.age,u.due]=d.units[i])
 crew.forEach((c,i)=>{const [p,w,j]=d.crew[i];c.p.fromArray(p);c.wait=p[1]>14.5?0:w;c.progress=j;c.path=[];c.sit=null})
 fleet.forEach((v,i)=>{let p;[v.active,v.due,v.route,v.progress,v.wait,p]=d.fleet[i];v.m.position.fromArray(p)})
 ;[ship,frc,heli,rov,hook].forEach((g,i)=>{g.position.fromArray(d.positions[i][0]);g.rotation.fromArray(d.positions[i][1])})
 vectors().forEach((v,i)=>v.fromArray(d.vectors[i]));shipRoute=d.route.map(v=>V(...v))
 crates.forEach((b,i)=>{b.userData=d.boxes[i];b.removeFromParent();b.rotation.set(0,0,0)})
 d.stock.forEach((k,i)=>{stock[i]=crates[k]||null;if(stock[i]){scene.add(stock[i]);stock[i].position.copy(bays[i])}})
 freight=crates[d.freight]||null;if(freight){ship.add(freight);freight.position.set(0,2.02,-3.4)}
 vehicles.forEach((v,i)=>{[v.p,v.reserved,v.lastBay]=d.truck[i];v.work=0;v.crossing=false})
 vehicles[0].load=crates[d.load]||null;if(vehicles[0].load){const b=vehicles[0].load;vehicles[0].m.add(b);b.position.set(2.45,.48,0);b.rotation.y=PI/2}
 job=null;if(d.job){const [load,i,phase,b]=d.job;job={load,i,phase,box:crates[b]};if(phase>=2&&phase<=4&&job.box){hook.add(job.box);job.box.position.set(0,0,0)}}
 paintAircraft();flight.name=aircraft[world.plane][0];daylight()
}
try{const v=localStorage.getItem(storeKey);if(v){const d=JSON.parse(v);if(!whole(d))throw Error();take(d)}}catch{storage=false}
function save(told){if(resetting)return;try{localStorage.setItem(storeKey,LW.asLeft(data));if(told)LW.saved(dayNow(),minutes())}catch{if(told)LW.cannotSave()}}
addEventListener('pagehide',()=>save());setInterval(()=>save(),12000)

const click=(id,f)=>$(id).onclick=f,change=(id,f)=>$(id).onchange=e=>f(+e.target.value)
const text=(id,s)=>{if($(id).textContent!==String(s))$(id).textContent=s},press=(id,v)=>$(id).setAttribute('aria-pressed',!!v),check=(id,v)=>{if($(id).checked!==!!v)$(id).checked=!!v}
const pickAt=(id,n)=>{if(+$(id).value!==n)$(id).value=n}
function opts(id,a,n){$(id).replaceChildren(...a.map((v,j)=>new Option(v,j)));$(id).value=n}
const row=(a,b)=>{const e=document.createElement('div'),v=document.createElement('b');e.className='data';e.append(a);v.textContent=b;e.append(v);return e}
const fill=(id,rows)=>{const e=$(id),now=rows.map(r=>r.textContent).join('|');if(e.dataset.now===now)return;e.dataset.now=now;e.replaceChildren(...rows)}
const showing=i=>!$('p'+i).hidden
const pressAll=(id,at)=>[...$(id).children].forEach((e,i)=>{const v=String(i===at);if(e.getAttribute('aria-pressed')!==v)e.setAttribute('aria-pressed',v)})

// ---- Cameras
let dipAt=-9,dipDown=true,dipTo=null
function goHome(){roam.set(0,0,0);zoom=1;azGoal=az+angle(.51-az);elGoal=.46;follow=null}
// Going under water is a moment of its own: the sea closes over the picture, then opens on the legs.
function selectCam(i,quick){
 if(i===8){chaseTo.set(0,0,0);diveAt=.3;sea.meet(time);if(sub.s==='In garage'&&!unsafe())sub.due=time}
 const under=i===8,was=P.cam===8||P.cam===11&&below
 if(under!==was&&i!==9&&i!==11&&!quick&&!still()&&!document.hidden){if(dipTo===null){dipAt=performance.now();dipDown=under}dipTo=i;pickAt('camera',i);return}
 dipTo=null;P.cam=i;zoom=1;follow=null;cutAt=performance.now()+9000;below=under
 if(i===0){goHome();focus.set(0,extended()?10.6:7.6,0);az=azGoal;el=elGoal}
 if(i===11){free.set(24,20,40);az=azGoal=.52;el=elGoal=.2}
 if(i===5&&vessel.s==='Away'){vessel.due=time;toast('The supply ship is on its way back')}
 if(i===9)if(unsafe()&&sub.s==='In garage')toast('The robot stays up until the sea calms down');else if(sub.s==='In garage'){sub.due=time;toast('The robot is going down')}
 pickAt('camera',i)
}
function dipping(now){
 const p=(now-dipAt)/1000,half=.95
 if(p<half)fx.dip.value.set(dipDown?-.05+1.2*(p/half)**1.3:1.05-1.2*(p/half)**1.3,dipDown?1:2)
 else if(dipTo!==null){selectCam(dipTo,true);fx.dip.value.set(dipDown?-.05:1.05,dipDown?2:1);dipAt=now-half*1000}
 else if(p<half*2.1)fx.dip.value.set(dipDown?-.05+1.2*((p-half)/half/1.1):1.05-1.2*((p-half)/half/1.1),dipDown?2:1)
 else fx.dip.value.y=0
}
// Moving inside a fixed view hands you the free camera, exactly where that view stood.
function freeHere(){
 if(dipTo!==null)return false
 if(P.cam===0||P.cam===11)return true
 const d=lens.getWorldDirection(V()),at=lens.position.clone(),z=clamp(57/lens.fov,.55,4),under=subsea;P.cam=11;follow=null;below=under;free.copy(at);az=azGoal=atan2(-d.x,-d.z);el=elGoal=Math.asin(-d.y);zoom=z;if(under)free.y=clamp(free.y,-14.4,-1.2);pickAt('camera',11);return true}
const zoomBy=f=>{zoom=clamp(zoom*f,.55,P.cam===0?9:4)}
function turnBy(x,y){const k=P.cam===11?-.6:1;az=azGoal-=x*.008*k;el=elGoal=clamp(el+y*.006*k,P.cam===11?-1.4:.12,P.cam===11?1.4:1.46)}
import('../shared/move.js').then(({steer,slide,within})=>steer({el:canvas,can:freeHere,cursorZoom:()=>P.cam===0,wake:()=>cutAt=performance.now()+20000,turn:turnBy,
 move:(x,y)=>{
  if(P.cam===11){const k=.07/zoom,u=y*k,v=-x*k;free.x=clamp(free.x+v*cos(az)-u*sin(az),-110,110);free.z=clamp(free.z-v*sin(az)-u*cos(az),-110,110);const f=free.y-u*Math.tan(clamp(el,-1,1));free.y=below?clamp(f,-14.4,-1.2):clamp(f,max(1.4,wave(free.x,free.z)+1),80);return}
  if(follow){roam.set(focus.x,0,focus.z);follow=null}
  const [a,b]=slide(az,el,(cam.right-cam.left)/W,x,y);[roam.x,roam.z]=within(roam.x+a,roam.z+b,90)},
 zoom:k=>{const was=zoom;zoomBy(k);return zoom/was},home:()=>selectCam(0)}))
function watchUnit(i){
 picked=i;const u=units[i],g=[heli,ship,frc,rov,crane,vehicles[0].m,vehicles[1].m][i]
 if(u.s==='Away'){toast(kinds[i]+' is ashore. Send it out first.');return}
 if(i===3&&rov.position.y<0){selectCam(9);return}
 selectCam(0,P.cam!==8);const go=()=>{P.cam=0;follow=g;zoom=i===4?1.7:i<2?2.2:3.2;cutAt=performance.now()+30000};go();toast('Following the '+kinds[i].toLowerCase()+'. Press 0 to come back.')}
function watchPerson(c){person=c;selectCam(0,true);follow=c;clearAt=0;zoom=4.6;azGoal=.35;elGoal=c.p.y<10?.2:.62;cutAt=performance.now()+30000;toast('Following '+c.name+'. Press 0 to come back.')}
// Cinema looks where something happens
let lastCuts=[]
function nextCut(now){
 const pool=[0,1,4,10,10,8];if(heli.visible&&heli.position.y<30)pool.push(2,2);if(job)pool.push(3,3);if(ship.visible)pool.push(5);if(sub.s==='Inspecting')pool.push(9,8);if(night>.5)pool.push(6,7)
 const left=pool.filter(i=>!lastCuts.includes(i)),i=left[Math.floor(rand()*left.length)]??0;lastCuts=[i,...lastCuts.slice(0,3)];selectCam(i);cutAt=now+9500
}

// ---- Small pictures. Every mark is a whole square.
const pen=(id,w,h)=>{const c=$(id);if(c.width!==w){c.width=w;c.height=h}const x=c.getContext('2d');return (a,b,c1,d,col)=>{x.fillStyle=col;x.fillRect(Math.round(a),Math.round(b),Math.round(c1),Math.round(d))}}
const by=(d,k,n)=>night>.5?n:dusk>.5?k:d
// Everyone around the rig, from above
function mapView(){
 const w=270,h=118,r=pen('map',w,h),k=2.6,X=x=>135+x*k,Z=z=>59+z*k*.92,t=time
 r(0,0,w,h,by('#167f92','#245a72','#123c5a'));for(let y=2;y<h;y+=6)for(let x=(y/6%2)*9;x<w;x+=18){const f=sin(x*.05+t*.5+y*.09);if(f>.35)r(x+f*4,y,6+f*5,2,by('#2aa9b4','#38748a','#1c5272'))}
 for(const [x,z,a,s,at] of wake)if(time-at<4)r(X(x+cos(a)*s*(time-at)*.7),Z(z-sin(a)*s*(time-at)*.7),2,2,'#9fdedd')
 for(const i of [-1,1])for(const j of [-1,1])r(X(12*i)-4,Z(7*j)-4,8,8,'#ffb20b')
 r(X(-17),Z(-10),34*k,20*k*.92,'#172438');r(X(-17)+2,Z(-10)+2,34*k-4,20*k*.92-4,'#647988');r(X(-14.6),Z(-7.4),10*k,8*k,'#f8f7ed');r(X(-14.6)+3,Z(-7.4)+3,10*k-6,8*k-6,'#d3dadb');r(X(-3.4),Z(-7.2),7*k,6.6*k,'#ea3921');r(X(-1.6),Z(-5.4),3.4*k,3*k,'#fff6dc');r(X(6),Z(-7),6.6*k,8*k,'#97aab0');for(let i=0;i<5;i++)r(X(6.4+i*1.25),Z(-6.6),2,7*k,['#ff651a','#fff6dc','#ffb20b','#6b8592','#ff651a'][i])
 for(let y=-8;y<=8;y+=1)r(X(-21)-min(8,11.4-abs(y))*k,Z(4+y),min(8,11.4-abs(y))*k*2,3,'#247967');r(X(-21)-6,Z(4)-5,3,11,'#fff6dc');r(X(-21)+4,Z(4)-5,3,11,'#fff6dc');r(X(-21)-3,Z(4)-1,7,3,'#fff6dc')
 for(let i=0;i<12;i++)r(X(12+14*i/11)-1,Z(-8-4*i/11)-1,3,3,'#ff651a');const f=2+flame.size*2+(sin(t*9)>0?1:0);r(X(26)-f,Z(-12)-f,f*2,f*2,'#ff6a1c');r(X(26)-f/2,Z(-12)-f/2,f,f,'#ffe04a')
 for(let i=0;i<14;i++)r(X(mix(4,tip.x,i/13))-1,Z(mix(10.2,tip.z,i/13))-1,3,3,'#ffb20b')
 bays.forEach((b,i)=>{if(stock[i])r(X(b.x)-5,Z(b.z)-2,10,5,['#dd4329','#258bbb','#ff651a'][crates.indexOf(stock[i])])})
 const put=(x,z,a,l,b,c,on)=>{if(x<-52||x>52||z<-25||z>25)return;const s=abs(sin(a))>.7,q=s?[b,l]:[l,b];if(on)r(X(x)-q[0]/2-3,Z(z)-q[1]/2-3,q[0]+6,q[1]+6,'#ff7f8f');r(X(x)-q[0]/2-1,Z(z)-q[1]/2-1,q[0]+2,q[1]+2,'#172438');r(X(x)-q[0]/2,Z(z)-q[1]/2,q[0],q[1],c)}
 for(const v of fleet)if(v.active)put(v.m.position.x,v.m.position.z,0,20,7,'#fff6dc')
 if(ship.visible)put(ship.position.x,ship.position.z,PI/2-ship.rotation.y,36,14,'#e0402c',picked===1)
 if(frc.position.y<7)put(frc.position.x,frc.position.z,frc.rotation.y,11,5,'#ff8a2c',picked===2)
 if(sub.s!=='In garage')put(rov.position.x,rov.position.z,0,8,7,'#7ff0e2',picked===3)
 vehicles.forEach((v,i)=>put(v.m.position.x,v.m.position.z,v.m.rotation.y,8,5,i?'#fff6dc':'#ffd23c',picked===5+i))
 if(flight.s!=='Away'){const x=heli.position.x,z=heli.position.z;put(x,z,heli.rotation.y,16,6,'#ff651a',picked===0);if(abs(x)<50&&abs(z)<24){const q=t*9;r(X(x)-1+cos(q)*7,Z(z)-1+sin(q)*7,3,3,'#172438');r(X(x)-1-cos(q)*7,Z(z)-1-sin(q)*7,3,3,'#172438')}}
}
// The crane from the side, with its real hook, load, ship and swell
const boxTone=b=>b===crates[1]?'#258bbb':b===crates[0]?'#dd4329':'#ff651a'
function craneView(){
 const w=270,h=128,r=pen('craneArt',w,h),k=3.7,X=x=>135+x*k,Y=y=>h-14-y*2.85
 r(0,0,w,h,by('#9dd0e6','#d99a86','#1b2c52'));for(let i=0;i<4;i++){const x=(i*83+cloudDrift*1.4)%320-40,y=10+i*13%34;r(x,y,34,4,by('#d9f0f4','#efb79a','#2a3f6c'));r(x+8,y-4,16,4,by('#d9f0f4','#efb79a','#2a3f6c'))}
 if(ship.visible&&abs(ship.position.z)<34){const x=ship.position.x,y=ship.position.y;r(X(x)-14,Y(y+1.9),28,Math.max(8,10),'#101d2b');r(X(x)-13,Y(y+2.4),26,8,'#d73022');r(X(x)-10,Y(y+6.2),20,11,'#f8f7ed');r(X(x)-10,Y(y+5.4),20,4,'#123b54');r(X(x)-1,Y(y+9.5),2,10,'#97aab0');if(freight){r(X(x)-6,Y(y+4),12,6,boxTone(freight))}}
 for(let x=0;x<w;x+=5){const y=Y(wave((x-135)/k,9)*1.1);r(x,y,5,h-y,by('#0f8296','#275c74','#123a5c'));r(x,y,5,2,by('#7fdfe0','#8fb4bb','#3f78a0'))}
 for(const x of [-12,12]){r(X(x)-4,Y(12),8,60,'#c98a18');r(X(x)-4,Y(6),8,3,'#ff651a')}r(X(-17),Y(13),34*k,8,'#142a3a');r(X(-17),Y(13),34*k,2,'#ffb20b')
 bays.forEach((b,i)=>{if(stock[i])r(X(b.x)-6,Y(15),12,6,boxTone(stock[i]))});if(vehicles[0].load)r(X(vehicles[0].m.position.x)-6,Y(15.4),12,6,boxTone(vehicles[0].load))
 r(X(-14.6),Y(22),10*k,26,'#e6e9e4');for(let j=0;j<3;j++)for(let i=0;i<5;i++)r(X(-13.6)+i*7,Y(20.8-j*2.3),4,3,night>.3?'#ffd27a':'#31526a');r(X(-2.6),Y(37),5*k-1,68,'#b23a22');for(let i=0;i<9;i++)r(X(-2.2),Y(36-i*2.6),4.4*k-1,2,i%2?'#fff6dc':'#7c2418')
 r(X(4)-5,Y(19),10,18,'#d9930f');r(X(4)-10,Y(22.4),20,11,'#ffb20b');r(X(4)+(boomYaw<-1.5?-9:3),Y(21.8),7,6,'#142a3a')
 const n=26;for(let i=0;i<=n;i++)r(X(mix(4,tip.x,i/n))-1.5,Y(mix(21,tip.y,i/n))-1.5,3,3,i%3?'#ffb20b':'#ff651a')
 const hx=hook.position.x,hy=hook.position.y;for(let i=0;i<=20;i++)r(X(mix(tip.x,hx,i/20)),Y(mix(tip.y,hy+3,i/20)),1,3,'#101d2b')
 r(X(hx)-2,Y(hy+3.2),5,4,'#ffb20b');if(job?.box&&job.box.parent===hook){r(X(hx)-7,Y(hy+2),14,7,'#101d2b');r(X(hx)-6,Y(hy+2)+1,12,5,boxTone(job.box))}
}
// The string through the layers, and the bit close up
function drillView(){
 const w=270,h=148,r=pen('drillArt',w,h),y0=34,Y=d=>y0+12+d/2600*(h-y0-14),b=world.bit,t=time
 r(0,0,184,y0,by('#9dd0e6','#d99a86','#1b2c52'));r(0,y0-6,184,22,by('#14899c','#275c74','#123a5c'));for(let x=0;x<184;x+=6)r(x,y0-8+sin(x*.3+t*1.6)*1.6,6,3,by('#7fdfe0','#8fb4bb','#3f78a0'))
 r(62,16,44,6,'#142a3a');r(62,14,44,2,'#ffb20b');for(const x of [66,98])r(x,22,4,26,'#c98a18');r(66,6,12,8,'#f8f7ed');for(let i=0;i<5;i++)r(80+i*.8,12-i*3,9-i*1.6,2,i%2?'#fff6dc':'#ea3921');r(104,8,10,2,'#ff651a');const f=flame.size;r(113,7-f*3,3+f,3+f*3,'#ff6a1c');r(114,8-f*2,2,2+f*2,'#ffe04a')
 let top=0;layers3.forEach(([d,n,c,e],i)=>{const a=i?Y(top):y0+12,z=Y(d);r(0,a,184,z-a+1,c);for(let y=Math.round(a)+2;y<z-1;y+=5)for(let x=(y*7+i*13)%17;x<184;x+=17)r(x,y,n==='Shale'?11:n==='Salt'?3:6,2,e);if(n==='Gas sand')for(let x=9;x<184;x+=22)if((x+Math.floor(t*2))%3)r(x,a+3+(x*7)%8,3,3,'#ffe9a8');top=d})
 const x=84;r(x-3,y0+12,7,Y(b)-y0-14,'#263c4c');r(x-1,18,3,Y(b)-20,'#dfe7e8');for(let y=22;y<Y(b)-4;y+=7)r(x-2,y+(world.drill===0&&activeDrill()?Math.floor(t*4)%2:0),5,2,'#ff651a')
 r(x-4,Y(b)-3,9,4,'#ffb20b');r(x-3,Y(b)+1,7,2,'#172438');r(x+14,Y(b)-2,16,2,'#172438');for(let i=0;i<=5;i++)r(178,Y(i*500),6,1,'#172438')
 // Close up
 const L=layerAt(b),run=activeDrill()&&!world.drill;r(188,0,82,h,'#142236');r(192,4,74,h-8,L[2]);for(let y=8;y<h-8;y+=9)for(let q=(y*5)%19;q<70;q+=19)r(193+q,y,10,3,L[3]);r(214,4,30,92,'#22313f');r(222,4,14,72,'#97aab0');r(222,4,4,72,'#dfe7e8');for(let y=0;y<4;y++)r(220,10+(y*20+(run?t*0:0)),18,5,'#ff651a')
 for(let i=0;i<9;i++){const u=(i/9+(world.drill===4||run?t*.45:0))%1;r(i%2?216:238,94-u*88,3,5,'#c9a06a')}
 r(212,76,34,10,'#ffb20b');for(let i=0;i<5;i++){const q=(i*8+(run?t*46:0))%40;if(q<34)r(212+q,86,6,8,i%2?'#172438':'#fff6dc')}r(216,94,26,5,'#172438')
 if(run)for(let i=0;i<10;i++){const u=(t*1.8+i*.37)%1;r(229+(i-5)*4*u*1.6,99-u*14+u*u*22,3,3,L[3])}
}
// A cut through the water: the swell at its real height, the legs, the robot
function seaView(){
 const w=270,h=138,r=pen('seaArt',w,h),k=3.6,X=x=>135+x*k,Y=y=>50-y*4.6,t=time
 r(0,0,w,h,by('#a8d8ea','#dca08c','#1b2c52'));const deep=by(['#1c9fb0','#147f95','#0f6680','#0c4f69'],['#2f7288','#265e78','#1f4c66','#193c55'],['#17517a','#134368','#103758','#0d2c49'])
 for(let x=0;x<w;x+=3){const s=Y(wave((x-135)/k,7));r(x,s,3,h-s,deep[0]);for(let j=1;j<4;j++)r(x,max(s,Y(-4*j+.6)),3,h,deep[j]);r(x,s,3,3,by('#dffaf6','#b9d3d6','#5c93b8'))}
 for(let x=0;x<w;x+=6){const y=Y(-15.2+.5*sin(x*.07)+.3*sin(x*.19));r(x,y,6,h-y,by('#8fb39c','#6f8f86','#3a5f6a'));r(x,y,6,2,by('#b9d3b4','#8fab9c','#557d84'))}
 r(X(-17),0,34*k,Math.max(3,Y(11.2)),'#142a3a')
 for(const x of [-12,12]){r(X(x)-4,0,8,Y(2),'#d9930f');r(X(x)-4,Y(2.6),8,Y(-15)-Y(2.6),'#2c5f72');for(let y=0;y<12;y++)r(X(x)-5+(y*5%9),Y(-.6-y*1.15),3,3,['#3f8f56','#f4ecd4','#ff9a4a','#ff7f8f'][y<4?0:y%3+1]);r(X(x)-9,Y(-14.4),18,5,'#ffb20b')}
 for(let i=0;i<34;i++){r(X(mix(-12,12,i/33)),Y(mix(-14,-1,i/33)),2,2,'#3f7c8a');r(X(mix(-12,12,i/33)),Y(mix(-1,-14,i/33)),2,2,'#3f7c8a')}
 r(X(0)-1,Y(11),3,Y(-15)-Y(11),'#97aab0');r(X(0)-6,Y(-12),13,12,'#ffb20b');r(X(0)-4,Y(-12.6),9,8,'#ea3921')
 // The two marks the tide moves between
 for(const s of [-1,1]){const y=Y(s*.62);r(X(12)+7,y,10,2,s>0?'#ffcb47':'#fffef8')}r(X(12)+20,Y(tide())-2,5,5,'#ff7f8f')
 for(let i=0;i<16;i++){const a=t*.2-i*.12,x=cos(a)*17,y=-6.5+1.6*sin(a*2)+(i%3);r(X(x),Y(y),5,2,'#c8eceb');r(X(x)+(sin(a)>0?5:-2),Y(y)-1,2,4,'#7fc4cc')}
 if(ship.visible&&abs(ship.position.x)<36){const x=ship.position.x,y=ship.position.y;r(X(x)-13,Y(y+1.4),26,12,'#d73022');r(X(x)-13,Y(y-.4),26,4,'#101d2b');r(X(x)-10,Y(y+5),20,16,'#f8f7ed');r(X(x)-10,Y(y+4.2),20,4,'#123b54')}
 const p=rov.position;for(let i=0;i<=24;i++)r(X(mix(0,p.x,i/24)),Y(mix(10.8,p.y,i/24)),1,2,'#101d2b');if(p.y<0)for(let i=0;i<4;i++){const s=sin(rov.rotation.y)>=0?1:-1;r(X(p.x)+s*(6+i*5),Y(p.y)-1-i,5,4+i*2,'#d9fbf0'+['cc','99','66','33'][i])}r(X(p.x)-5,Y(p.y+.8),10,8,'#ffb20b');r(X(p.x)-3,Y(p.y+.3),6,4,'#142a3a')
}

// ---- What the panel says
const doing=u=>world.held&&u===lift&&job?'Held':saying[u.s]||u.s
const when=u=>['Away','On davit','In garage'].includes(u.s)&&!unsafe()?LW.hm(minutes()+max(1,u.due-time)):''
const deckNow=()=>frost>.3&&world.snow<.3?'Ice on the rails':world.snow>.3?'Snow on deck':storm?'Spray on deck':fogged>.4?'Fog on the sea':wet>.3?'Wet deck':'Dry deck'
const nextUp=()=>job?.box?job.box.userData.manifest==='Backload'?'Empty box':job.box.userData.manifest:job?job.load?cargo[world.order]:'Empty box':cargo[world.order]
const lastFault=()=>world.fault===9?26:world.fault===7?10:16
function happening(){
 if(job?.rush&&job.box)return 'Setting the load down first'
 if(world.fault>=0)return faultNames[world.fault]
 if(unsafe())return 'Work waits for the '+(world.weather===6?'storm':'wind')
 if(world.event>=0)return eventNames[world.event]
 if(['Short final','Crew change','Lifting','Inspection'].includes(flight.s))return flight.name+', '+doing(flight).toLowerCase()
 if(job)return 'Crane, '+doing(lift).toLowerCase()
 if(['Lowering','Inspecting','Winching'].includes(sub.s))return 'Robot, '+(sub.s==='Inspecting'?jobNames[world.mission].toLowerCase():doing(sub).toLowerCase())
 if(world.pull)return 'Pulling the drill up'
 return activeDrill()?['Drilling','Stopping the drill','Lifting a pipe','Joining a pipe','Flushing the well','Checking the bit'][world.drill]+' at '+Math.round(world.bit)+' m':'Drill waiting'
}
function hud(){
 const a=world,m=minutes()
 text('clock',LW.hm(m));text('ticker',happening())
 text('next',a.held?'Held':job?.rush&&job.box?'Coming down':unsafe()?'Waiting':nextUp()+(job?'':vessel.s==='Away'?', '+LW.hm(m+max(1,vessel.due-time)):''));text('swell',swell.toFixed(1)+' m, '+(swell>5?'rough':swell>3.6?'high':swell>1.8?'fair':'calm'))
 pickAt('season',a.season);pickAt('weather',a.weather)
 if(showing(0))LW.sky({min:((m%1440)+1440)%1440,air:deckNow(),from:wind>=0?270:90,kt:abs(wind)})
 if(showing(1)){check('evolve',a.auto);check('clockrun',a.rate>0);check('extended',P.ext);check('cuts',P.cuts);if(a.fault>=0)LW.event(faultNames[a.fault],max(1,(lastFault()-a.repair)/(teamOnSite()?1.15:.5)));else LW.event(a.event>=0&&eventNames[a.event],a.eventEnd-time)}
 if(showing(2)){mapView();units.forEach((u,i)=>{const e=$('fleet').children[i];[kinds[i],doing(u),when(u)].forEach((v,k)=>{if(e.children[k].textContent!==v)e.children[k].textContent=v})});pressAll('fleet',picked);text('watched',flight.s==='Away'?'':flight.name)}
 if(showing(3)){craneView();text('craneNow',a.held?'Held':doing(lift));check('hold',a.held);pickAt('order',a.order);fill('craneRows',[row('On the hook',job?.box?.parent===hook?nextUp():'Nothing'),row('Wind',Math.round(abs(wind))+' kt, stops at 30'),row('Lifts today',deckOps),row('Bays full',stock.filter(Boolean).length+' of 3')])}
 if(showing(4)){drillView();const now=activeDrill()?a.drill:-1;[...$('steps').children].forEach((e,i)=>{e.dataset.now=i===now;e.dataset.done=now>i});text('drillNow',a.pull?'Coming up':a.bit<a.depth-.5?'Going down':now<0?'Waiting':steps[now]);fill('drillRows',[row('Depth',Math.round(a.bit)+' m'),row('Now in',layerAt(a.bit)[1]),row('Pressure',pressure()+' bar'),row('Pipes left',a.pipe)]);text('pull',a.pull?'Go back down':'Pull up');text('burn',time<a.burnAt?'Turn it down':'Burn it higher')}
 if(showing(5)){seaView();text('seaNow',subsea?'You are down there':storm?'Big seas':'');text('dive',subsea?'Come back up':'Look under water');fill('seaRows',[row('Swell',swell.toFixed(1)+' m'),row('Tide',(tide()>=0?'+':'−')+abs(tide()).toFixed(1)+' m, '+(falling()?'falling':'rising')),row('Water',[7,14,11,5][a.season]+'°, 16 m deep'),row('Robot',sub.s==='Inspecting'?jobNames[a.mission]:doing(sub))])}
 if(showing(6)){const list=teams[team][1],box=$('people');if(box.dataset.team!==String(team)){box.dataset.team=team;box.replaceChildren(...list.map(c=>{const e=document.createElement('button');e.innerHTML='<b></b><span></span>';e.onclick=()=>{person=c;hud()};return e}))}list.forEach((c,i)=>{const e=box.children[i];[c.name,roles[c.role]+', '+c.action.toLowerCase()].forEach((v,k)=>{if(e.children[k].textContent!==v)e.children[k].textContent=v})});pressAll('people',list.indexOf(person));pressAll('team',team);text('watchNow',world.watch?'Day shift':'Night shift')}
 if(showing(7)){const list=calls.filter(c=>!P.channel||c[3]===P.channel);fill('feed',list.length?list.slice(0,16).map(c=>LW.call(caller(c[0]),c[1],c[2])):[LW.call('Radio','No calls yet.')])}
 if(showing(8)){press('pixel',!P.raw);press('raw',P.raw);check('gentle',P.calm)}
 if(showing(9)){fill('history',a.log.length?a.log.slice(0,18).map(([t,who,what])=>LW.call(who,what,t/60)):[LW.call('Control','A quiet start.')])
  fill('stores',[row('Drill pipe',a.pipe+' of 12'),row('Spare parts',a.parts+' of 12'),row('Fresh water',Math.round(a.water)+'%'),row('Food',Math.round(a.food)+'%'),row('Fuel',Math.round(a.fuel)+'%'),row('Machines',Math.round(a.health)+'% fit'),row('Coming next',cargo[a.order])])
  fill('wild',wildlife.map((n,i)=>row(n==='Harbour porpoises'?'Porpoises':n,a.seen[i]?a.seen[i]+(a.seen[i]===1?' time, ':' times, ')+LW.hm(a.sight[i]):'Not yet')))}
 if(card)cardText()
}
function cardText(){
 if(card.c){const c=card.c;text('cardName',c.name);text('cardText',roles[c.role]+'. '+c.action+'.');return}
 const i=card.i,u=units[i];text('cardName',i<2?u.name:kinds[i]);text('cardText',(i<2?kinds[i]+'. ':'')+doing(u)+(i===3&&sub.s==='Inspecting'?': '+jobNames[world.mission].toLowerCase():'')+'.')
}
function showCard(v){card=v;$('card').hidden=!v;if(v){$('cardSend').hidden=!!v.c;cardText()}}

// ---- Orders
function send(i){
 picked=i;const u=units[i];
 if(i<5&&i!==0&&i!==1&&unsafe()){toast('Too rough. Work waits for calmer weather.');hud();return}
 if(i===0){
  if(u.s==='Away'){if(airClosed())toast('No flying in this weather');else{u.due=time;toast('A helicopter is on its way')}}
  else{inspect=true;if(u.s==='Short final')state(u,'Inspection','Switching to low hover.');else if(u.s==='Sweep'){passDeparture=true;orbit=0;state(u,'Rejoining','Returning for a low pass.')}toast(u.name+' will fly low over the deck')}
 }else if(i===1){
  if(u.s==='Away'){if(unsafe())toast('The ship waits for calmer seas');else{u.due=time;toast('Northstar is on its way back')}}
  else if(u.s==='On station'&&!job){state(u,'Outbound','Clear of the crane. Under way.');toast('Northstar sails for the coast')}
  else toast('Northstar is busy. It leaves when the crane is clear.')
 }else if(i===2){if(u.s==='On davit'){u.due=time;toast('The rescue boat goes down for a patrol')}else toast('The rescue boat is out already')}
 else if(i===3){if(u.s==='In garage'){u.due=time;toast('The robot goes down')}else toast('The robot is out already')}
 else if(i===4)startLift()
 else if(i===5){vehicles[0].depart=0;vehicles[0].lastBay=-1;toast(stock.some(Boolean)||vehicles[0].load?'The forklift moves the next box':'There is no box on deck to move')}
 else if(['Crew change','Refueling'].includes(flight.s)){needsFuel=true;toast('The fuel cart drives to the helideck')}
 else toast('No helicopter on deck to fuel')
 hud()
}
function startLift(){
 if(world.held){toast('All lifts are held');return}
 if(job){toast('The crane has a lift in the air already');return}
 if(unsafe()){toast('Too much wind for the crane');return}
 manual=extra=true;if(vessel.s==='Away'){vessel.due=time;toast('The ship comes in for the lift')}else toast(locked?'The crane waits for the helicopter':'The crane takes the next load')
}
function burnHigher(){world.burnAt=time<world.burnAt?0:time+32;if(world.burnAt){toast('The flare roars up');cue('start',tmpV.set(26,31,-12))}else toast('The flare burns low again')}
function clearFault(){world.fault=-1;world.activity=0;blackout=false}
function startEvent(i){
 const last=(s)=>{world.event=i;world.eventEnd=time+s}
 if(i>=4&&i<=9){clearFault();world.event=-1;incident([9,8,10,7,1,13][i-4])}
 else{clearFault();last([32,30,21,21,,,,,,,9,70][i])
  if(i===0)world.burnAt=time+32
  if(i===1)send(0)
  if(i===2||i===3){animal=i===2?2:5;leap=time;seenNow(animal);record('Lookout',wildlife[animal]+' near the rig')}
  if(i===10){world.lightning=1;thunderAt=time+.6;nextBolt=time+3}
  if(i===11){if(night<.9){setHour(23.2);daylight()}if(world.weather>1)front(0,world.auto);world.auroraAt=time+70}}
 toast(eventNames[i]);hud()
}
function settleWeather(){const [,k,s,r,v]=climate();wind=dir*k;swell=s;rain=r;visibility=v;wet=r>.1?.8:0;gloom=[0,.08,.62,.6,.85,.75,1,.34,.62][world.weather];fogged=+(world.weather===5);snowing=+(world.weather===8);big=clamp((swell-3.4)/2.6)}
function playScene(i){
 showCard(null);if(i===9)i=Math.floor(Math.random()*9)
 clearFault();world.event=-1;world.burnAt=0;world.auroraAt=0;world.held=false;world.pull=false
 setHour([7.3,10.3,16.9,15.5,8.6,23.8,11,22.6,13.2][i]);world.season=[0,1,2,2,0,1,3,3,0][i];front([0,1,0,6,5,0,8,0,7][i],world.auto);world.frontAt=time+200;if(!world.rate)world.rate=60
 settleWeather();world.snow=i===6?.95:i===7?.42:0;frost=i===6||i===7?.9:0;iceNow=-1;daylight()
 if(i===1){if(vessel.s==='Away')vessel.due=time;manual=extra=true}
 if(i===2&&flight.s==='Away')flight.due=time
 if(i===5)world.burnAt=time+40
 if(i===7){world.auroraAt=time+140;world.aurora=.8}
 selectCam(0,true);LW.go(1);record('Control',sceneNames[i]);toast(sceneNames[i]);hud()
}

opts('camera',cameraNames,0);opts('preset',sceneNames,0);opts('event',eventNames,0);opts('weather',LW.skies,world.weather);opts('season',LW.seasons,world.season)
opts('order',cargo,world.order);opts('job',jobNames,0);opts('listen',ears.map(e=>e[0]),P.listen);opts('channel',channels,P.channel)
$('fleet').replaceChildren(...units.map((u,i)=>{const e=document.createElement('button');e.innerHTML='<b></b><span></span><time></time>';e.onclick=()=>{picked=i;hud()};return e}))
;[...$('team').children].forEach((e,i)=>e.onclick=()=>{team=i;person=teams[i][1][0];hud()})
change('camera',i=>selectCam(i));change('weather',i=>{front(i,world.auto);world.frontAt=time+150;hud()});change('season',i=>{world.season=i;hud()})
$('hour').oninput=e=>{setHour(+e.target.value/60);hud()}
click('turnWind',()=>{dir*=-1;wind=dir*abs(wind);shift=0;toast('The wind turns. Ship and helicopter change sides.');hud()})
click('setScene',()=>playScene(+$('preset').value));click('trigger',()=>startEvent(+$('event').value))
for(const [id,f] of Object.entries({evolve:v=>{world.auto=v;world.frontAt=time+60},clockrun:v=>world.rate=v?60:0,extended:v=>P.ext=v,cuts:v=>P.cuts=v,hold:v=>{world.held=v;toast(v?'All lifts are held':'The crane may lift again')},subs:v=>{P.subs=v;if(!v)caption()},gentle:v=>P.calm=v}))$(id).onchange=e=>{f(e.target.checked);hud()}
$('subs').checked=P.subs
click('send',()=>send(picked));click('watch',()=>watchUnit(picked));click('lift',()=>{startLift();hud()});change('order',i=>{world.order=i;toast(cargo[i]+' comes with the next lift')})
click('addPipe',()=>{if(!world.pipe)toast('No pipe left. The ship brings more.');else if(!activeDrill())toast('The drill is waiting');else if(world.drill)toast('A pipe is going in already');else{world.phase=durations[0];toast('The crew adds a pipe')}hud()})
click('pull',()=>{world.pull=!world.pull;toast(world.pull?'The drill comes up':'The drill goes back down');hud()});click('burn',()=>{burnHigher();hud()})
click('dive',()=>selectCam(subsea?0:8));click('sendRobot',()=>{const i=+$('job').value;if(unsafe()){toast('The robot stays up until the sea calms down');return}world.mission=i;if(sub.s==='In garage')sub.due=time;else{dive=0;if(sub.s!=='Lowering')state(sub,'Inspecting',missions[i])}toast('The robot goes to '+jobNames[i][0].toLowerCase()+jobNames[i].slice(1));hud()})
click('follow',()=>watchPerson(person));click('muster',()=>{clearFault();incident(12);toast('Everyone to the muster point');hud()})
change('listen',i=>P.listen=i);change('channel',i=>{P.channel=i;queue.length=0;hud()})
const groups={sea:[1],air:[2,3],boats:[4,5],machine:[6,7],wild:[9],speech:[8]},loud=i=>P.mix[Object.keys(groups).find(k=>groups[k].includes(i))]
LW.slider('vol',()=>P.vol,v=>P.vol=v);for(const k in groups)LW.slider('mix-'+k,()=>P.mix[k],v=>P.mix[k]=v)
LW.speakersMenu()
click('left',()=>{if(P.cam)selectCam(0,true);azGoal+=PI/4});click('right',()=>{if(P.cam)selectCam(0,true);azGoal-=PI/4})
click('pixel',()=>{P.raw=false;size();hud()});click('raw',()=>{P.raw=true;size();hud()})
click('plus',()=>zoomBy(1.18));click('minus',()=>zoomBy(1/1.18))
click('cardClose',()=>showCard(null));click('cardGo',()=>{const v=card;showCard(null);v.c?watchPerson(v.c):watchUnit(v.i)});click('cardSend',()=>send(card.i))
click('sound',async()=>{
 try{
  if(!ctxA)initMix()
  if(sound){sound=false;queue.length=0;LW.sound(false);await ctxA.suspend()}
  else{sound=true;LW.sound(true);busyUntil=0;await ctxA.resume();if(LW.paused)ctxA.suspend()
   if(!decodeStarted){decodeStarted=true;fetch(new URL('voices.mp3',import.meta.url)).then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(b=>ctxA.decodeAudioData(b)).then(b=>{bank=b;radio('Control','Radio check. Read you five.')}).catch(()=>{decodeStarted=false;toast('The radio voices could not load')})}}
 }catch{sound=false;LW.sound(false);toast('Sound could not start in this browser')}})
document.documentElement.classList.toggle('dark',!!P.dark);click('theme',()=>{P.dark=document.documentElement.classList.toggle('dark');LW.theme(P.dark)})
click('shot',()=>{render(0,performance.now());const a=document.createElement('a');a.download='Flare-Stack-'+LW.hm(minutes()).replace(':','')+'.png';a.href=artPhoto(canvas);a.click()})
click('save',()=>save(true));LW.fresh('rig',()=>{resetting=true;localStorage.removeItem(storeKey)})
LW.files({name:'Flare-Stack',place:'rig',day:dayNow,data,check:whole,take:d=>{take(d);selectCam(0,true);LW.go(1);size();save();hud();text('saveNote','Opened. Day '+dayNow()+', '+LW.hm(minutes())+'.')}})
function theater(on){
 cinema=on;cutAt=performance.now()+6000;document.body.classList.toggle('cine',on);showCard(null)
 if(on)document.documentElement.requestFullscreen?.().catch(()=>{});else{if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});selectCam(0,true)}
}
click('cinema',()=>theater(true));click('exit',()=>theater(false));document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&cinema)theater(false)})
const pointers=new Map,raycaster=new T.Raycaster,picks=[heli,ship,frc,rov,crane,vehicles[0].m,vehicles[1].m,sock,hook,pad];let moved=0
canvas.onpointerdown=e=>{if(e.button&&e.pointerType==='mouse')return;canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);moved=pointers.size>1?80:0}
canvas.onpointermove=e=>{const p=pointers.get(e.pointerId);if(!p)return;pointers.set(e.pointerId,e);const dx=e.clientX-p.clientX,dy=e.clientY-p.clientY;moved+=abs(dx)+abs(dy);cutAt=performance.now()+20000;if(pointers.size>1||moved<4)return;if(freeHere())turnBy(dx,dy)}
canvas.onpointercancel=e=>pointers.delete(e.pointerId)
canvas.onpointerup=e=>{
 if(!pointers.delete(e.pointerId)||moved>5)return
 const r=canvas.getBoundingClientRect(),near=(x,y,z)=>{const p=tmpV.set(x,y,z).project(eye);return p.z>1?1e9:hypot((p.x+1)*r.width/2-e.clientX+r.left,(1-p.y)*r.height/2-e.clientY+r.top)}
 raycaster.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},eye)
 if(!subsea&&near(-25+wind*.03,21,9)<22){$('turnWind').click();return}
 if(!subsea&&near(flareLight.position.x,32,-12)<34){burnHigher();hud();return}
 const c=subsea?null:crew.find(c=>!(c.p.y>13.5&&c.p.x<-4&&c.p.x>-15&&c.p.z<1&&cutLevel<0)&&raycaster.ray.distanceToPoint(tmpV.copy(c.p).setY(c.p.y+1))<.8)
 let hit=raycaster.intersectObjects(picks.filter(m=>m.visible&&!(subsea&&m!==rov)),true)[0]?.object;while(hit&&!picks.includes(hit))hit=hit.parent
 if(c){person=c;team=teams.findIndex(t=>t[1].includes(c));showCard({c});hud();return}
 const i=picks.indexOf(hit);if(i<0||i===7){showCard(null);return}
 picked=i===8?4:i===9?0:i;showCard({i:picked});hud()
}
addEventListener('keydown',e=>{if(!e.metaKey&&!e.ctrlKey&&!e.altKey&&!document.querySelector('dialog[open]')&&e.key==='Escape')showCard(null)})
document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden){save();ctxA?.suspend()}else if(sound&&!LW.paused)ctxA?.resume()})
let last=performance.now(),uiAt=0,debt=0,first=true
function loop(now){
 requestAnimationFrame(loop)
 const dt=clamp((now-last)/1000,0,.25);last=now;debt+=LW.paused?0:dt*LW.rate
 while(debt>=1/60){simulate(1/60);debt-=1/60}
 daylight();if(P.cam===9&&sub.s==='In garage'&&!unsafe())sub.due=time
 if(cinema&&P.cuts&&!still()&&now>cutAt&&dipTo===null)nextCut(now)
 dipping(now);visuals(dt);mechanisms();paintCrew();accents()
 tug.position.set(10+4*sin(time*.33),7,6.41);trolley.position.set(tug.position.x-2,7,6.41)
 render(dt,now);mixAudio()
 if(now>captionUntil&&!$('caption').hidden)caption()
 if(now-uiAt>180){hud();uiAt=now}
 if(first){first=false;$('loading').hidden=true}
}
// A fresh shift starts with everyone at their post
if(!world.log.length)for(const c of crew){route(c);c.p.copy(c.path.at(-1));c.path=[];c.wait=(c.sit?18:2)+c.i*.9;if(c.sit)c.face=c.sit.face}
if(!world.log.length&&storage){radio('Northstar','Maintaining position.');record('Control','The morning shift takes over.')}
takeFog();paintAircraft();daylight();settleWeather();LW.speed((rate,off)=>{if(sound&&ctxA)off?ctxA.suspend():ctxA.resume()});LW.sound(false);LW.theme(P.dark);size();new ResizeObserver(size).observe($('scene'));addEventListener('resize',size)
if(!storage)text('saveNote','The last save could not be read, so this is a fresh rig.')
// The whole island on the home page, and your own view back when you step inside
LW.home({kept:[()=>P.raw,k=>P.raw=k],view:[()=>({cam:P.cam,az,el,azGoal,elGoal,zoom,follow,below,roam:roam.clone(),free:free.clone()}),v=>{selectCam(v.cam,true);({az,el,azGoal,elGoal,zoom,follow,below}=v);roam.copy(v.roam);free.copy(v.free);if(!v.cam)focus.set(roam.x,extended()?10.6:7.6,roam.z)}],
 front(){selectCam(0,true);az=azGoal=.51;el=elGoal=.46;fx.dip.value.y=0;P.raw=false},after(){size()}})
hud();requestAnimationFrame(loop)
