// Crosswind engine. The interface around it lives in index.html and ../shared.
import {createSurroundings} from './crosswind-valley.js';
const $=id=>document.getElementById(id);
const icons={clockwork:"M3 5h18M3 12h18M3 19h18M8 3v4m8 3v4m-6 3v4",follow:"M12 2v5m0 10v5M2 12h5m10 0h5M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0",moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',dusk:'M2 18h20M5 21h14M6 15a6 6 0 0 1 12 0M12 3v3M3 7l2 2m16-2-2 2',dry:'M3 16h15a4 4 0 0 0 0-8 6 6 0 0 0-11 2 3 3 0 0 0-4 6M7 20h10',rain:'M5 14a4 4 0 0 1 1-8 6 6 0 0 1 11 1 4 4 0 1 1 1 7H5M7 17l-1 3m6-3-1 4m6-4-1 3',weather:'M6 19a4 4 0 1 1 1-8 6 6 0 0 1 11 1 3.5 3.5 0 1 1 0 7ZM5 8a4 4 0 0 1 7-2M8 1v1M2 3l1 1M1 8h1M15 2l-1 1',wind:'M2 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M4 16h10a3 3 0 1 1-3 3',expand:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',plus:'M4 12h16M12 4v16',minus:'M4 12h16',plane:'M3 12l7-3V5q2-6 4 0v4l7 3v3l-7-1v4l2 2v2l-4-1-4 1v-2l2-2v-4l-7 1Z',takeoff:'M2 20h20M2 11l4 4 14-6q3-3-1-3l-6 2-6-4-2 1 4 5-4 2Z',land:'M2 20h20M3 5v6l16 5q4 0 1-3l-6-2-3-7H9l1 6-5-2Z',pause:'M6 5h4v14H6zM14 5h4v14h-4z',play:'M6 4l14 8-14 8Z',radio:'M12 11l-4 10m4-10 4 10M8 7q-4 4 0 8M16 7q4 4 0 8M5 4q-7 7 0 14M19 4q7 7 0 14',eye:'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',pixel:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',cube:'M12 2l9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5M12 12v10',left:'M4 4v6h6m-6 0a8 8 0 1 1 2 8',right:'M20 4v6h-6m6 0a8 8 0 1 0-2 8',mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0ZM12 6v4',drag:'M3 12h18M6 9l-3 3 3 3m12 0 3-3-3-3M12 3v18M9 6l3-3 3 3M9 18l3 3 3-3',click:'M5 4l15 8-7 1-3 7ZM14 14l6 6'};
function icon(id,n=17){return '<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[id]+'"/></svg>'}
LW.theme(false);$('theme').onclick=()=>LW.theme(document.documentElement.classList.toggle('dark'));
window.addEventListener('error',e=>{if(!$('loading').hidden)$('loading').textContent='Unable to start. Enable WebGL 2 and reopen this file in a current browser.'});
const T=await import('three');
const {PI,sin,cos,abs,sqrt,hypot,atan2,min,max,sign}=Math,TAU=2*PI;
const clamp=(n,l=0,h=1)=>min(h,max(l,n)),mix=(a,b,u)=>a+(b-a)*u,angle=x=>atan2(sin(x),cos(x)),toward=(a,b,s)=>a+clamp(b-a,-s,s);
let seed=17623;function rand(){return (seed=seed*16807%2147483647)/2147483647}
const pick=a=>a[Math.floor(rand()*a.length)],V=T.Vector3,C=T.Color;
let t=0,rain=false,wet=0,dark=0,dusk=0,period=0,raw=false,paused=false;
let dir=-1,wx=4.115,wz=0,windMode=0,windAge=0,tail=0;
const cvs=$('sky'),stage=$('stage'),gl=new T.WebGLRenderer({canvas:cvs,antialias:true,alpha:false,powerPreference:'high-performance'});
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;
const scene=new T.Scene,iso=new T.OrthographicCamera(-110,110,70,-70,1,850),isoMirror=iso.clone(),pov=new T.PerspectiveCamera(58,1,.22,850),povMirror=pov.clone();let cam=iso,mirror=isoMirror;
const sun=new T.DirectionalLight(0xfff6dd,2.25),sky=new T.HemisphereLight(0xe3f3ff,0xffdfca,1.85);
scene.add(sun,sky);sun.position.set(-85,145,58);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-125,right:125,top:107,bottom:-107,near:1,far:370});
sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.00016;sun.shadow.normalBias=.095;
const unit=new T.BoxGeometry(),mat=new T.MeshLambertMaterial(),lit=new T.MeshBasicMaterial(),road=mat.clone(),tmp=new T.Object3D(),batches=new Map();
const refl=new T.WebGLRenderTarget(480,300),wetU={value:0},resU={value:new T.Vector2()};
road.onBeforeCompile=s=>{
 Object.assign(s.uniforms,{poolMap:{value:refl.texture},wet:wetU,res:resU});
 s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n wp=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;');
 s.fragmentShader=`varying vec3 wp;uniform sampler2D poolMap;uniform float wet;uniform vec2 res;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
 float noise(vec2 p){vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 `+s.fragmentShader.replace('#include <opaque_fragment>',`
 outgoingLight*=1.-wet*.41;
 if(wet>.001 && normal.y>-.9){
 vec2 p=wp.xz*vec2(.19,.32);
 float h=.64*noise(p)+.26*noise(p*2.9)+.1*noise(5.4*p);
 float water=(1.-smoothstep(.49*wet,.49*wet+.025,h))*min(wet*4.,1.);
 vec2 uv=gl_FragCoord.xy/res;
 vec3 reflection=texture2D(poolMap,vec2(1.-uv.x,uv.y+.002*(h-.4))).rgb;
 outgoingLight=mix(outgoingLight,reflection,water*.52);
 }
 #include <opaque_fragment>`);
};
function group(parent=scene,x=0,y=0,z=0){let o=new T.Group;parent.add(o);o.position.set(x,y,z);return o}
function box(p,x,y,z,w,h,d,color,m=mat,ry=0,rz=0){
 if(!batches.has(p))batches.set(p,new Map);
 let set=batches.get(p);if(!set.has(m))set.set(m,[]);
 tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(0,ry,rz,'YXZ');tmp.updateMatrix();
 set.get(m).push([tmp.matrix.clone(),new C(color)])
}
function bake(){for(let [p,ms] of batches)for(let [m,a] of ms){
 let b=new T.InstancedMesh(unit,m,a.length);a.forEach(([mx,c],i)=>{b.setMatrixAt(i,mx);b.setColorAt(i,c)});
 b.castShadow=m===mat;b.receiveShadow=m!==lit;p.add(b)
}batches.clear()}
const lawn=group(),town=group(),bulbs=group(),glass=group(),signs=group();
const white=0xfffcdf,snow=0xf8ffff,ink=0x263446,black=0x182134,red=0xf04732,gold=0xffbe21,blue=0x2684d1,glassB=0x307798,metal=0x8896a1,green=0x32915a;
const B=(...a)=>box(town,...a),ground=(x,z,w,d,c,h=.035)=>box(lawn,x,h-.045,z,w,.09,d,c,road);
function mark(x,z,w,d,c=white,h=.133,r=0){box(lawn,x,h,z,w,.022,d,c,mat,r)}
function slab(y,w,d,h,c,r){
 for(let j=0;j<=r;j++){let z=d/2-r+j-.5,k=Math.round(sqrt(max(0,r*r-(j-.5)**2))),a=j?w-2*(r-k):w;
 for(let s of j?[-1,1]:[0])box(lawn,0,y,z*s,a,h,j?1:d-2*r,c)}
}
slab(-9.5,194,109,3,0x493745,12);slab(-6.8,200,114,4,0x785044,13);
slab(-3.6,202,116,3.4,0xb67243,13);slab(-1.35,202.4,116.4,2.6,0x618e3c,13);slab(-.42,202.6,116.6,.84,0x93c946,13);
for(let i=0;i<470;i++){
 let x=rand()*172-86,z=rand()*86-43,s=rand()<.5?1:-1,h=1+rand()*3,k=rand()<.7;
 box(lawn,k?x:100*s,-3.3-rand()*4,k?57*s:z,k?1+rand()*5:1.1,h,k?1.1:1+rand()*4,pick([0x8e5541,0x644342,0xb6754c,0x71483c]))
}
for(let i=0;i<1900;i++){
 let x=rand()*196-98,z=rand()*110-55;
 if(abs(x)>90&&abs(z)>49)continue;
 box(lawn,x,.004,z,.42+rand()*2.2,.01,.3+rand()*.92,pick([0xaed94f,0x81ba42,0x83b749,0xbace4f,0x6fa744]))
}
const R=31,L=7,links=[-81,-30,30,81],stands=[-27,0,27,78],Z=-18;
ground(0,R,180,21,0x81848a,.05);ground(0,R,178,19,0x4a5261,.085);
ground(0,L,170,9,0x707882);mark(0,L,163,.49,gold);
for(let x of links){
 ground(x,16,9,19,0x707882,.06);mark(x,17,.47,20,gold);
 for(let s of [-1,1]){mark(x,17+s*.42,8,.27,gold);for(let j=-3;j<4;j+=2)mark(x+j,18.65+s*.35,1.3,.28,gold)}
 let a=x+sign(x)*6;B(a,1,16,3.2,1.8,1,black);B(a,1.1,16.54,2.6,1,.1,red);B(a,.95,16.61,1.3,.32,.08,white);
}
ground(-5,-15.5,118,40,0xa9b1b3,.067);
for(let x=-51;x<54;x+=9)mark(x,-16, .105,39,0x888f98,.086);
for(let z=-33;z<4;z+=9)mark(0,z,108,.105,0x888f98,.087);
for(let z of [-27,-5]){
 mark(0,z,108,3.8,0x78828b,.095);
 for(let x=-52;x<54;x+=4)mark(x,z,2,.22,white)
}
for(let x of [-40,-13.5,13.5,40])mark(x,-16,4,21,0x909aa1,.102);
const glyphs={4:'55711',0:'75557',1:'26227',2:'71747',3:'71717',7:'71122',9:'75717',A:'25755',H:'55755',W:'55575',F:'74744'};
function letters(str,x,y,z,u,v,r=0,wall=false,col=white,p=town){
 [...str].forEach((ch,i)=>{for(let j=0;j<5;j++)for(let k=0;k<3;k++)if(glyphs[ch][j]&(4>>k)){
 let a=(4*i+k-(str.length*4-2)/2)*u,b=(j-2)*v;
 if(wall)box(p,x+a,y-b,z,u,v,.18,col);else box(lawn,x+a*cos(r)+b*sin(r),y,z-a*sin(r)+b*cos(r),u,.025,v,col,mat,r)
 }})
}
[...stands.slice(0,3),-53].forEach((x,i)=>{
 mark(x,-6,.45,26,gold);mark(x,-20,5,.55,gold);for(let s of [-1,1]){mark(x+s*10,-18,.35,13,white);mark(x+s*8,-24,4,.35,white)}
 mark(x,-10,5,3.5,ink);letters('A'+(i+1),x,.18,-10,.52,.56,0,false,gold)
});
for(let s of [-1,1]){
 mark(0,R+s*8.65,176,.53);mark(s*87,R,.57,17);
 for(let i=-4;i<=4;i++)if(i)mark(s*83,R+i*1.85,5.6,1.05);
 letters(s<0?'09':'27',s*75,.15,R,1.22,1.42,-s*PI/2);
 for(let j of [-1,1]){mark(s*59,R+j*4.8,8,1.85);mark(s*44,R+j*5,4,.8)}
 for(let x=-87;x<=87;x+=5){B(x,.32,R+s*10,.46,.6,.46,ink);box(bulbs,x,.73,R+s*10,.85,.6,.85,0xffec9a,lit)}
 for(let x=-84;x<=84;x+=12)box(bulbs,x,.38,L+s*4.8,.74,.65,.74,0x49cfff,lit);
 for(let j=0;j<4;j++){B(s*58,.43,43+j*1.3,1,.8,1,ink);box(town,s*58,.89,43+j*1.3,1.1,.3,1,j>1?red:white,lit)}
}
for(let x=-66;x<67;x+=10)mark(x,R,5.8,.68);
const ends=[group(),group()],rabbits=[];
for(let j=0;j<2;j++)for(let s of [-1,1])for(let z=-8;z<=8;z+=2)box(ends[j],s*87,.25,R+z,1.43,.29,1.43,(j?1:-1)===-s?0x43ff95:0xff3723,lit);
for(let i=0;i<5;i++){let a=group();rabbits.push(a);for(let z of [-1,0,1])box(a,0,.64,z*2,1.1,.7,1.2,snow,lit)}
// Terminal and colonnade
ground(-6,-41,69,19,metal);
B(-5,4.9,-44,49,9.8,11,white);B(-5,8.8,-36,49,2,5,white);B(-5,1,-36,49,2,5,ink);
for(let i=0;i<12;i++){
 let x=-27+i*4;
 B(x-1.94,5,-34,.5,7,.52,ink);if(i!==6)B(x,6,-34,3.53,4.0,.37,i%3?glassB:0x55aaca);
 B(x-.9,6,-33.78,.62,4,.09,0x98def2);B(x,4.7,-33.76,3.6,.3,.18,ink);
 box(glass,x,5,-33.6,3.42,6.38,.2,i%3?0xffce6b:0xffefa0,lit)
}
B(-5,10,-42,51,1.3,16,0x486276);B(-5,10.79,-42,49,.44,14,0xc7d5d0);
for(let x of [-21,-14,10]){B(x,11.75,-43,5,1.6,4,metal);B(x,12.6,-43,3.8,.3,3,ink)}

B(-5,5.35,-31.7,51,.83,5.7,white);B(-5,5.25,-28.82,51,.9,.42,gold);
for(let x of [-29,-20,-11,2,12,19])B(x,3,-29.3,.54,6,.54,ink);
B(-4,12.6,-36,14,5.7,1.6,ink);
for(let [j,bits] of ['111','100','100','100','111'].entries())for(let k=0;k<3;k++)if(bits[k]==='1')B(-9+1.4*k,14.36-j*.9,-35,1.4,.9,.2,gold);
letters('W',-.6,12.6,-35,1.28,.9,0,true,gold);
// Tower
const tx=-39,tz=-39;
function tower(y,w,h,d,c){B(tx,y,tz,w,h,d,c)}
tower(2,13,4,12,ink);tower(13,9.5,23,9.5,white);
for(let j of [6,14,22])tower(j,9.8,3.2,9.8,red);
for(let j of [4,9,12,16,20])B(tx+2,j,tz+4.85,2.4,1.3,.4,ink);
tower(24,13,2.1,13,ink);tower(25,16,.8,16,white);tower(26,13,1.4,13,red);
tower(29,13,5.5,10,glassB);box(glass,tx,29,tz,13.1,5.4,10.1,0xffd374,lit);
for(let s of [-1,1])for(let k=-6;k<=6;k+=4){B(tx+k,29,tz+s*6.6,.59,5.5,.55,ink);B(tx+s*6.6,29,tz+k,.54,5.5,.59,ink)}
tower(31.8,15,1,15,ink);tower(32.8,16,1.3,16,red);tower(33.8,13,.85,13,0xff6441);tower(34.5,6,.85,6,ink);
tower(36,2,3,2,metal);B(tx-5,36.8,tz-4,.51,8,.51,ink);box(town,tx-5,41,tz-4,1.15,1,1.15,red,lit);
const beacon=group(scene,tx,37.6,tz);box(beacon,0,0,0,4,1.8,2,ink);for(let s of [-1,1])box(beacon,2*s,0,0,1.2,1.7,2,s<0?0x59ffbd:0xffffbb,lit);
// Stepped barrel roof and sliding doors
ground(51,-35,38,32,metal);
for(let k=-8;k<=8;k++){
 let h=9+Math.round(9*sqrt(1-k*k/68)),x=51+2*k;
 B(x,h/2,-49,2,h,2,0x946e4d);B(x,h/2+5.45,-40,2,max(.1,h-10.9),21,0xffe5bc);if(abs(k)>6)B(x,h/2,-40,2,h,21,0xffe5bc);B(x,h,-40,2.04,1.8,23,red);B(x,h,-28.5,2.08,1.65,.95,0xb93129);
 for(let z of [-48,-40,-32])B(x,h+1,z,2,.35,.55,0xd03728)
}
for(let k=-2;k<=2;k++)B(51+3*k,13.3,-29.38,2.35,2,.54,glassB);
// Fuel, parking, helicopter
ground(-61,-35,22,21,metal);ground(78,-18,21,20,0x535f6b,.066);
for(let i=0;i<28;i++){let a=i*TAU/28;mark(78+8.9*cos(a),-18+8.9*sin(a),.87,2.15,gold,.13,-a)}
letters('H',78,.16,-18,2.1,2);for(let s of [-1,1])for(let j of [-1,1])box(bulbs,78+10*s,.55,-18+j*10,1.1,1,1.1,0x6cffa9,lit);
ground(66,-26,45,4,0x78828b,.089);ground(71,-5,45,4,0x78828b,.085);ground(92,-15,4,24,0x78828b,.087);for(let x of [-66,-56]){
 for(let a of [0,PI/4]){box(town,x,5,-38,8.6,10,4.3,white,mat,a);box(town,x,5,-38,4.3,10,8.6,white,mat,a);box(town,x,7,-38,8.72,1.6,4.45,red,mat,a);box(town,x,7,-38,4.45,1.6,8.72,red,mat,a)}
 B(x,10.4,-38,3,1,3,metal);B(x,2,-32,.65,4,.7,red)
}
B(-61,1,-29,17,1.7,1.3,red);
ground(-77,-13,27,18,0x6b747e);ground(27,-41,13,22,0x6b747e);
function car(x,z,c){B(x,1.05,z,3.7,1.5,6.1,c);B(x,2.2,z,3.31,1.39,3.99,ink);B(x,3,z,3.47,.5,3.7,c);for(let s of [-1,1]){B(x+s,1.22,z+3,.78,.5,.3,white);for(let j of [-1,1])B(x+s*1.84,.7,z+j*1.8,.51,1.24,1.22,black)}}
for(let i=0;i<6;i++)mark(-89+5.2*i,-16,.3,8);
for(let i of [0,1,3])car(-86.4+i*5.2,-16,[red,white,0,blue,gold][i]);
car(27,-40,red);car(27,-48,white);
// Windsock
const sock=group(scene,-71,0,-1),rings=[];
for(let i=0;i<7;i++)box(sock,0,1.3+2.6*i,0,.7,2.6,.7,i%2?white:red);
box(sock,0,.62,0,3,1.2,3,ink);box(sock,0,18.35,0,1.5,1.5,1.5,red);
for(let i=0;i<9;i++){let g=group(sock);rings.push(g);let k=3.9-.25*i;box(g,0,0,0,1.75,k,k,Math.floor(i/2)%2?white:0xff4a21)}
function stream(dt){let p=new V(0,17.6,0),a=atan2(wz,wx),flow=clamp(hypot(wx,wz)/4.5);
 for(let [i,g] of rings.entries()){
 let yaw=a+.13*sin(4*t-i*.58)*flow,pit=-1.49*(1-flow)-i*.026+.08*sin(6*t-i*.65)*flow;
 let v=new V(cos(pit)*cos(yaw),sin(pit),cos(pit)*sin(yaw));
 if(!g.last)g.last=v.clone();g.last.lerp(v,1-Math.exp(-dt*10)).normalize();
 g.position.copy(p).addScaledVector(g.last,.75);p.addScaledVector(g.last,1.5);
 g.quaternion.setFromUnitVectors(new V(1,0,0),g.last)
 }}
function tree(x,z,h){
 B(x,h*.22,z,1.6,h*.44,1.6,0x815134);
 if(rand()<.47){for(let j=0;j<4;j++){let w=h*(.61-j*.13);B(x,h*(.38+j*.181),z,w,h*.25,w,[0x257047,0x338445,0x459934,0x78b433][j])}}
 else{let c=pick([0x5aa435,0x419844,0x89bd30,0x69b136]);B(x,h*.62,z,h*.69,h*.53,h*.65,c);B(x,h*.84,z,h*.48,h*.32,h*.49,c);B(x-h*.27,h*.58,z+.45,h*.39,h*.37,h*.44,c)}
}
for(let x=-87;x<=70;x+=5+rand()*4)if(rand()>.16)tree(x,-52+rand()*3,8+rand()*9);
for(let s of [-1,1]){
 for(let j=0;j<8;j++)if(s<0||j>4)tree(s*(94+rand()*3),-43+j*6,6+rand()*10);
 for(let j=0;j<4;j++)tree(s*(78+rand()*13),50+rand()*3,3.5+rand()*3.5);
 for(let j=0;j<3;j++)tree(s*(94+rand()*3),12+rand()*4,4+rand()*4)
}
for(let x of [-90,-84,61,65])tree(x,-2,5+rand()*5);
for(let j=0;j<135;j++){
 let x=rand()*184-92,z=rand()>.26?45+rand()*10:13+rand()*5;
 if(z<20&&links.some(a=>abs(a-x)<8))continue;
 for(let i=0;i<3;i++)B(x+rand()*2,.26,z+rand(),.48+rand()*.5,.47,.61,pick([white,gold,0xfefbb2,0x609e31]))
}
function person(c=gold){
 let g=group();box(g,0,1.34,0,1.16,1.31,.83,c);box(g,0,2.39,0,.91,.93,.91,0xf7b58d);box(g,0,2.84,-.06,1,.43,1.1,pick([ink,0x854934,red,gold]));for(let i of [-1,1])box(g,i*.32,.47,0,.42,.94,.59,ink);return g
}
for(let x=-43;x<=33;x+=4)B(x,1.1,47,.32,2.2,.32,0x465467);
for(let h of [.55,1.8])B(-5,h,47,76,.28,.25,white);
const crowd=[];for(let j=0;j<27;j++){let g=person(pick([red,blue,gold,white,0xf45b9c,0x52cfc5]));crowd.push(g);let sleeve=group(g,.63,1.78,0);box(sleeve,0,-.59,0,.42,1.14,.48,0xf7b58d);g.position.set(-38+rand()*66,0,48+rand()*4)}
for(let x of [-50,-18,14,48]){
 B(x,7,-29.3,.46,14,.46,ink);B(x,14,-29.3,4,1.65,1.2,black);box(bulbs,x,14,-28.6,3.8,1.46,.3,0xffffc9,lit);
 let l=new T.PointLight(0xffdfa0,0,38,1.65);l.position.set(x,13,-22);bulbs.add(l)
}
// Aircraft use +X as forward, +Z as starboard.
let acoustics=null;
let fleet=[],vans=[],lock=null,departures=0,arrivals=0,notice='Runway 27 clear',stamp=0;
const pad=n=>String(n).padStart(2,'0'),rwy=(s=dir)=>s<0?'27':'09';
let spoken=null;
function call(who,msg,short){
 if(W.channel&&W.channel!==band(msg)){if(short){notice=short;stamp=t}return}const name=who?.name||(['','Ground','Tower','Approach','Weather'][band(msg)]),line=LW.call(name,msg,ops.day/60);line.words=[name,msg];spoken={line,at:performance.now()};
 const log=$('feed');log.prepend(line);if(log.children.length>24)log.lastChild.remove();
 acoustics?.say(who,msg,line);
 if(short){notice=short;stamp=t}
}
function sprite(i,c){
 let shapes=['M1 4h3v4h7V5H8V3h13v2h-4v2h4v2h2v3H5v-2H1z','M0 4h3l2 3h14v1h3v2h2v2H6v-2H1zM9 4h6v10H9z','M1 6h3v3h6V5H7V3h14v2h-4v4h4v4H7v-2H1zM6 12h14v2H6z','M0 5h2v3h8V5h8v2h3v2h2v4H9v-3H1zM12 2h2v4h-2z'];
 return '<svg width="41" height="27" viewBox="0 0 25 17" shape-rendering="crispEdges"><path d="'+shapes[i]+'" fill="'+c+'" stroke="#233147" stroke-width=".82"/><path fill="#264965" d="M14 7h4v2h-4zM8 14h2v2H8zm9 0h2v2h-2z"/><path fill="#fffcdf" d="M6 9h7v1H6z"/><path fill="#182434" d="'+(i===3?'M4 1h19v1H4zM7 15h15v1H7z':'M22 5h1v10h-1z')+'"/></svg>'
}
for(let slot=0;slot<6;slot++){let i=slot===4?1:slot===5?3:slot;
 let twin=i===1,bi=i===2,heli=i===3,g=group(),gear=group(g),props=[],nav=group(g),flash=group(g),c=[red,blue,gold,0xed5a24][i],w=[8,9,7,7][i];
 let b=(...a)=>box(g,...a);
 if(slot===5)c=0xf6f6ed;let paint=bi?gold:white;
 b(0,2.45,0,heli?7:9,2.15,heli?3.5:2.5,heli?c:paint);
 b(4.5,2.39,0,2.4,1.78,2.1,c);
 b(-5.4,2.83,0,5.5,1.08,1.22,c);
 b(-7.25,3.74,0,1.99,2.83,.56,c);b(-7.25,4.4,0,2,.51,.62,white);
 b(-6.7,3.05,0,2,.39,heli?3.2:6.3,paint);
 b(1.37,3.9,0,3.93,1.72,heli?3.3:2.43,0x194663);
 b(2.2,4.15,0,1.42,1.18,heli?3.4:2.52,0x63c8dc);
 b(1.15,4.8,0,3.8,.34,2.52,c);
 for(let s of [-1,1]){
 b(-.33,2.4,s*1.26,9,.63,.13,c);
 if(twin)for(let x of [-1.5,-2.8])b(x,3.22,1.27*s,.86,.94,.18,ink);
 if(heli){b(0,.43,2*s,7,.41,.42,ink);for(let x of [-2,2])b(x,1.09,s*1.69,.35,1.3,.5,ink)}
 else{
 let wy=twin?2:bi?1.97:4.74;
 b(.7,wy,s*w*.5,3.66,.51,w,bi?gold:twin?0xe3f0ff:c);
 b(.7,wy,s*(w-1.6),3.7,.56,.96,twin?blue:white);
 b(.7,wy,s*(w-.41),3.79,.62,1,c);
 if(bi){b(.8,5.26,s*3.5,3.65,.42,7,gold);b(.8,5.29,s*5.3,3.68,.46,.82,black);for(let x of [-.3,2])b(x,3.54,s*5,.29,3.5,.29,ink)}
 if(twin)b(1.8,2.58,4.4*s,4.9,1.63,1.62,blue);
 box(gear,0,1.16,1.83*s,.43,1.7,.4,metal);box(gear,0,.62,1.83*s,1.18,1.18,.7,black);
 box(nav,.6,wy,s*w,.91,.8,.79,s>0?0x44ff78:0xff2044,lit)
 }}
 if(heli){
 let r=group(g,0,5.72,0);props.push(r);b(0,5.15,0,.5,1,.5,ink);
 for(let a of [0,PI/2])box(r,0,0,0,17,.24,.47,ink,mat,a);
 let f=group(g,-7.2,3.41,.6);props.push(f);box(f,0,0,0,.37,3.4,.35,ink)
 }else{
 box(gear,4,1,0,.43,1.55,.49,metal);box(gear,4,.56,0,1.05,1.06,.73,black);
 for(let z of twin?[-4.4,4.4]:[0]){
 let r=group(g,twin?4.4:5.96,2.57,z);props.push(r);
 box(r,0,0,0,.32,4.48,.43,ink);box(r,.2,0,0,.67,.73,.78,white)
 }}
 box(flash,-7.2,5.3,0,1.2,.97,1,0xffffff,lit);
 let name=['Sparrow','Kestrel','Bumblebee','Rotor 5'][i],x=stands[i];
 let p={g,i,name,gear,props,nav,flash,w,x,z:Z,y:0,h:-PI/2,bank:0,pitch:0,v:0,vy:0,state:'Parked',age:0,route:[],stand:x,crew:[],wait:0,span:null,low:false};
 fleet.push(p);if(slot===5){b(-1,2.6,0,.9,2.1,3.64,red);b(-1,2.6,0,2.3,.78,3.65,red);b(-5,2.83,0,4,1.2,1.3,red)}if(slot>3)continue;
 let btn=document.createElement('button');btn.innerHTML=sprite(i,'#'+c.toString(16))+name+'<span class="status" id="s'+i+'">Parked</span>';btn.onclick=()=>request(p);$('planes').append(btn);
 for(let j=0;j<(twin?4:1);j++){let walker=person([ink,red,blue,gold][j]);walker.visible=false;p.crew.push(walker)}
}
const marshal=person(0xff821b),arms=[];for(let s of [-1,1]){
 let arm=group(marshal,.5*s,1.8,0);box(arm,0,1,0,.38,2,.38,0xff4821,lit);arms.push(arm)
}
for(let i=0;i<2;i++){
 let g=group(),cargo=[],carts=[];
 box(g,0,1.17,0,6.2,1.54,2.68,i?gold:white);box(g,2,2.64,0,2.24,1.65,2.62,ink);box(g,2,3.59,0,2.56,.42,2.73,i?gold:red);
 if(!i){box(g,-1.34,2.69,0,4.45,2.17,2.8,white);box(g,-1.34,2.53,0,4.49,.72,2.9,red);box(g,-1.45,3.87,0,1,.36,1,ink)}
 for(let x of [-2,2])for(let s of [-1,1])box(g,x,.7,s*1.33,1.35,1.34,.5,black);
 if(i)for(let k=0;k<2;k++){let u=group();carts.push(u);box(u,0,.85,0,3.2,.67,2.2,metal);box(u,2,.79,0,1.5,.19,.24,ink);for(let s of [-1,1])box(u,0,.51,s*1.11,1,.98,.39,ink);
 for(let j of [-1,1]){let bag=group(u,j*.71,1.72,0);bag.visible=false;cargo.push(bag);box(bag,0,0,0,1.25,1.24,1.7,pick([red,blue,gold,0x915536]))}}
 vans.push({g,cargo,carts,x:i?48:60,z:-20,h:0,route:[],jobs:[],trail:[],wait:0})
}
const visitors=[];
for(let j=0;j<3;j++){
 let g=person([blue,red,gold][j]);visitors.push(g);
 box(g,.75,.49,.21,.68,.85,.78,[ink,blue,red][j])
}
const staff=[person(0xf4800b),person(0xffce38)];
for(let g of staff)box(g,0,1.18,0,1.26,.22,.92,white,lit);
const commuter=group();
for(let s of [-1,1]){
 box(commuter,1.14*s,1.14,3,.7,.52,.31,0xffefae,lit);
 box(commuter,1.14*s,1.14,-3,.7,.52,.31,0xff431a,lit);
 for(let j of [-1,1])box(commuter,1.79*s,.73,j*1.8,.51,1.24,1.22,black)
}
box(commuter,0,1,0,3.7,1.6,6,0x1cafa1);
box(commuter,0,2.21,0,3.22,1.23,4.25,ink);box(commuter,0,2.96,0,3.39,.4,3.7,0x1cafa1);
ground(-94,-7,14,5,0x6b747e);
function groundLife(){
 const watch=lock&&abs(lock.x)<94?lock:null;
 crowd.forEach((g,i)=>{
  const follows=watch&&(watch.y>2||rolling(watch));
  const wave=follows&&abs(watch.x-g.position.x)<32;
  g.rotation.y=follows?atan2(watch.x-g.position.x,watch.z-g.position.z):PI+.28*sin(.8*t+i);
  g.position.y=wave&&i%3===0?.46*abs(sin(5*t+i)):0;
  g.children[0].rotation.z=wave?.78+.68*sin(t*6+i):.06;
  g.visible=i<7||!rain&&dark<.65||i<12&&dark<.94
 });
 const twin=fleet[1];
 visitors.forEach((g,j)=>{
  g.visible=ops.auto&&twin.state==='Parked'&&twin.due!=null&&twin.due-t<40;
  let u=clamp((twin.due-t)/9);
  g.position.set(-4+(j-1)*2.7*u,.1+.09*abs(sin(8*t+j)), -33+2.55*u)
 });
 staff.forEach((g,j)=>{
  const v=vans[j],p=v.job,loading=v.service>0;
  g.visible=loading||ops.auto&&(!j||!rain);
  if(loading){g.position.set(v.x-1.25-.91*sin(v.service*PI),.13,p.z+2.8);g.rotation.y=-1.4}
  else{g.position.set((j?-19:10)+6*sin(t*.27+j),.1+.15*abs(sin(t*7)), -31.5);g.rotation.y=sign(cos(t*.27+j))*PI/2}
 });
 const phase=t%127,u=clamp(min((phase-6)/9,(96-phase)/9));
 const a=clamp(u*1.51),b=clamp((u-.66)/.34);
 commuter.visible=ops.auto&&u>0;
 commuter.position.set(mix(-101,-76,a),.1,mix(-7,-16,b));
 commuter.scale.setScalar(clamp(u*6));
 commuter.rotation.y=PI/2*(1-clamp((u-.55)/.21))
}

bake()
// Dispatch uses a separate random sequence from particles and scenery.
let dispatchSeed=(Math.random()*2147483645|0)+1;
function sample(a=0,b=1){dispatchSeed=dispatchSeed*16807%2147483647;return mix(a,b,dispatchSeed/2147483647)}
const ops={auto:false,density:1,rate:1,next:0,serial:0,completed:0,touch:0,go:0,holds:0,
 cycle:true,climate:true,wind:true,day:36000,shower:150,front:40,swing:0,hold:0,angle:0,force:4,aim:0,speed:4,
 camera:false,shot:null,cut:0,review:0,style:0};
const mission=['Training','Passenger','Airshow','Sightseeing'];
for(let p of fleet)Object.assign(p,{jobId:0,due:null,releaseAt:0,serviceDue:false,sorties:0,mission:mission[p.i]});
const climates=LW.skies,taped=['Clear','Broken clouds','Overcast','Showers','Heavy rain','Fog','Thunderstorm','Strong wind','Snow'],seasons=LW.seasons;
const dayRate=()=>ops.cycle?60:1; // seconds of the day per second
const types=['Sparrow','Kestrel','Bumblebee','Rotor 5','Heron','Mule','Badger','Swift','Dragonfly','Medic 1'];
const routes=['Local training','Pinehaven','Display','North Valley','Clearwater','Mill Creek','Ridgeline','Port Alder','Thermals','County clinic'];
const pilots=['Nina','Leo','Jules','Evan','Aya','Sam','Robin','Max','Kai','Ali'];
const regs=['TR 07','CW 102','BX 03','RX 05','CW 214','MC 61','RD 44','PA 82','GL 33','EM 01'];
const profilesV=[[19.5,1.39,.00139,.64],[17,1.32,.00145,.96],[15.8,1.23,.00174,1.09],[19.4,1.52,.0016,.72],[14.5,1.03,.0014,1.18]];
const events=['Medical transfer','Birds on strip','Engine check','Fog bank','Flat tyre','Fuel delivery','Airshow','Visiting flight','Fire drill','Crosswind','Runway repairs','Late passenger','Snow clearance','Field mowing'];
const W={wx:1,season:1,cover:.24,fog:0,snow:0,flash:0,nextBolt:25,thunder:0,temp:23,day:1,nextVisit:22,visitIndex:0,preferred:0,
 nextEvent:145,event:null,inspection:null,queue:null,cleared:0,priority:0,freeze:0,wake:0,nextAtis:6,fuel:3600,
 log:[],sightings:[],history:[],totals:types.map(()=>({hours:0,legs:0,checks:0})),traffic:0,hours:0,selected:0,view:0,extended:true,still:false,sub:true,cuts:true,channel:0,controller:false,autoSeason:true,frontEnd:0,ice:0};
const parking=[-27,0,27,-53],gate=p=>'A'+(1+parking.indexOf(p.stand)),emptyBay=()=>parking.find(x=>!fleet.some(a=>live(a)&&a.i!==3&&a.stand===x));
function reassign(p,id){
 let x=parking[id];
 if(p.i===3||!airborne.has(p.state)||['Final','Flare','Low pass','Loop','Roll','Display'].includes(p.state)||p.state==='Outbound'&&p.visitor||p.visitor&&p.type===8&&p.launch)return 'Choose a fixed-wing arrival before final.';
 if(x!==emptyBay())return 'Stand reserved. Choose the free stand or wait for a departure.';
 if(vans.some(v=>v.job===p||v.jobs.includes(p)))return 'Ground service has already started.';
 p.stand=x;record(p.name+' assigned '+gate(p));return p.name+' will park at '+gate(p)+'.'
}
const home=fleet.slice(0,4),guest=fleet[4],med=fleet[5],current=()=>fleet[W.selected],live=p=>p.state!=='Away';
fleet.forEach((p,j)=>Object.assign(p,{slot:j,type:j===5?9:j,tank:100,check:0,flaps:0,track:[],visitor:j===4,med:j===5,approve:false,orbit:0}));
Object.assign(guest,{x:9000,z:0,state:'Away',mission:'Visitor',stand:-53,name:'Heron',w:9});
Object.assign(med,{x:81,stand:81,z:-41,mission:'Transfer',name:'Medic 1'});
function record(s){W.log.unshift([Math.floor(ops.day),s]);W.log.length=min(32,W.log.length);notice=s;stamp=t}
function weather(i,span=0){
 W.wx=i;rain=[3,4,6].includes(i);W.frontEnd=t+span;ops.shower=t+(span||sample(85,236));
 if(i===8)W.plow=t+48;
 W.history.unshift([W.day,ops.day,i]);W.history.length=min(16,W.history.length);W.nextAtis=t+1;record(climates[i]+' over the field')
}
const dayOpen=()=>!W.hours||ops.day>=W.hours*3600&&ops.day<79200;
const severe=()=>W.wx===6||W.wx===5&&W.fog>.72||W.ice>.78;
const closed=()=>severe()||!!W.inspection||W.freeze>t;
function dispatchAllowed(p){
 if(!dayOpen())return 'Closed';
 if(severe())return 'Visibility';
 if(p.check>t)return 'Inspection';
 if(W.fuel<45)return 'Fuel supply';
 if(p.visitor&&p.type===8&&p.launch&&!displayWeather())return 'Gliding hold';
 return ''
}
function assignVisit(id){
 let [vr,thrust,drag,brake]=profilesV[id-4];
 Object.assign(guest,{type:id,name:types[id],mission:['Commuter','Freight','Bush flight','Executive','Gliding'][id-4],profile:{vr,thrust,drag,brake},w:id===8?10:9,model:id-4});
}
function visit(id){
 if(live(guest)||closed()||!dayOpen()||emptyBay()==null)return false;guest.stand=emptyBay();
 if(id===8&&!displayWeather())return false;
 assignVisit(id);
 let p=guest;
 Object.assign(p,{jobId:++ops.serial,x:dir*490,y:72,z:-118,v:20,vy:0,h:dir>0?PI:0,pitch:0,bank:0,age:0,d:dir,away:false,reported:false,low:false,bounced:false,touch:0,show:0,serviceDue:false,automated:true,incoming:false,outer:false,bags:true,fuel:false,tank:62,route:[],span:null,releaseAt:0,due:null,track:[],launch:false,orbit:0});
 if(id===8){Object.assign(p,{x:p.stand,y:0,z:Z,h:-PI/2,v:0,state:'Parked',launch:true,releaseAt:t+5,due:t+6});record('Glider crew ready at '+gate(p))}
 else{set(p,'Inbound');call(p,'Request inbound clearance.');record(p.name+' from '+routes[id])}
 W.preferred=0;return true
}
function away(p,reason){
 record(p.name+', '+reason);release(p);p.state='Away';p.x=9000;p.y=p.z=p.v=0;p.due=null;p.track=[];p.route=[];p.span=null;
 W.nextVisit=t+sample(35,105)*gap();if(following===p){follow(p);W.selected=0}
}
function eventStart(i){
 if(W.event){W.queue=i;return}
 let duration=[95,20,44,72,35,48,145,65,34,95,36,38,35,55][i];
 let e=W.event={i,start:t,until:t+duration,prior:W.wx};W.nextEvent=t+duration+sample(155,350);
 record(events[i]);let announce=m=>call(null,m+'.',events[i]);
 if(i===0){W.priority=t+25;announce('Medical flight has priority');med.due=t+7;med.plan=med.due}
 if(i===2){
   let stopped=fleet.find(a=>a.state==='Holding'&&!a.visitor);
   if(stopped){e.returning=stopped.slot;stopped.returnHome=true;call(null,'Returning to the stand.')}
 }
 if(i===2||i===11||i===4){
  let p=e.returning!=null?fleet[e.returning]:i===11?fleet[1]:home.find(a=>a.state==='Parked')||fleet[0];
  p.check=max(p.check,e.until);e.slot=p.slot;announce(i===4?'Rescue vehicle responding':i===2?'Maintenance team dispatched':'Passenger delayed')
 }
 if(i===5)announce('Fuel delivery on site');
 if(i===6){announce('Display window open');let p=fleet[2];if(p.state==='Parked'){p.due=t;p.plan=t}}
 if(i===7){W.nextVisit=t;W.preferred=W.preferred||4+W.visitIndex++%5}
 if(i===8)announce('Fire drill in progress');
 if(i===3||i===9)weather(i===3?5:7,duration);
 if([1,10,12].includes(i)){e.pending=true;announce(({1:'Birds on the runway',4:'Rescue vehicle responding',10:'Field closed for maintenance',12:'Snow clearance in progress'})[i])}
}
function worldStep(dt){
 let sunHeat=sin((ops.day/43200-.25)*PI);
 W.temp=[13,26,11,-3][W.season]+sunHeat*5-(W.wx===8?6:0)-W.cover*4;
 W.cover=toward(W.cover,[0,.28,.78,.65,.9,.84,1,.39,.72][W.wx],dt*.054);
 W.fog=toward(W.fog,W.wx===5?1:W.wx===6?.49:W.wx===4?.34:W.wx===8?.26:!W.season&&ops.cycle&&ops.day<24400?.31:0,dt*.069);
 W.snow=clamp(W.snow+dt*(W.wx===8?.014:W.temp>1?-.007:-.0009));W.ice=clamp(W.ice+dt*(W.wx===8?.007:-.009));
 W.flash=max(0,W.flash-dt*3.4);
 if(W.wx===6&&t>W.nextBolt){W.flash=1;W.nextBolt=t+sample(9,29);W.thunder=t+sample(.8,3.5)}
 if(W.thunder&&t>W.thunder){W.thunder=0;thunder()}
 if(W.wx===8&&t>W.plow&&!W.event){eventStart(12);W.plow=t+100}
 if(t>W.nextAtis){W.nextAtis=t+sample(95,154);if(ops.auto||W.channel===4)call(null,'Crosswind information. '+taped[W.wx]+'. Runway '+rwy()+'.')}
 if(ops.auto&&!W.event&&t>W.nextEvent)eventStart(Math.floor(sample(0,12)));
 if(W.fuel<460&&!W.event)eventStart(5);
 if(W.event?.i===4&&W.event.slot!=null&&fleet[W.event.slot].state==='Ready')fleet[W.event.slot].check=W.event.until;let e=W.event;
 if(e){
  if(e.pending){
   e.until=t+35;
   if(!lock&&!fleet.some(a=>onFinal(a)||a.state==='Base')){e.pending=false;W.inspection={start:t,i:e.i};call(null,'Runway inspection in progress.')}
  }
  if(e.i===5&&t-e.start>=24&&!e.done){W.fuel=4200;e.done=true}
  if(t>e.until){
   if(W.inspection){if(e.i===12)W.ice=0;W.inspection=null;call(null,'Runway reopened.')}
   if((e.i===3||e.i===9)&&W.frontEnd&&t>=W.frontEnd)weather(e.prior);
   record(events[e.i]+' complete');W.event=null;
   if(W.queue!=null){let k=W.queue;W.queue=null;eventStart(k)}
  }
 }
 if(ops.auto&&!live(guest)&&t>W.nextVisit){
  let id=W.preferred||[4,5,6,7,8][W.visitIndex%5];if(visit(id))W.visitIndex++;else{W.nextVisit=t+18;if(!W.preferred)W.visitIndex++}
 }
 if(med.check<=t&&!severe()&&med.due!==null&&med.due<=t&&med.state==='Parked'&&W.wx!==6){startMission(med,true);W.priority=t+24}
 if(guest.state==='Parked'&&guest.releaseAt<=t&&!delayed(guest)){
  if(guest.type===8&&!guest.launch)away(guest,'hangared');
  else startMission(guest,true)
 }
 if(W.event?.i===6&&fleet[2].state==='Parked'&&!delayed(fleet[2]))startMission(fleet[2],true);
 for(let p of fleet){
  if(!live(p))continue;
  if(p.state==='Unloading'||p.state==='Boarding'){
    const b=p.state==='Boarding',cargo=p.type===5,wide=p.visitor&&p.type!==8;
    const stages=b?['Walkaround','Power connected',cargo?'Cargo loading':'Boarding','Doors closing','Equipment clear']:['Chocks in','Stairs arriving',cargo?'Freight offload':'Disembarking','Inspecting','Equipment clear'];
    const elapsed=[0,2.6,5.8,wide?12:8,wide?15:10],stage=elapsed.filter(n=>n<=p.age).length-1;
    if(p.stageIndex!==stage){
     p.stageIndex=stage;p.serviceLabel=stages[stage];
     if(!b&&stage===0)call(null,'Chocks in.');
     if(b&&stage===1&&wide)call(null,'Power connected.');
     if(b&&stage===3&&p.i===1)call(null,'All doors closed.');
     if(stage===4&&wide)call(null,'Stairs clear.')
    }
  }else{p.stageIndex=-1;p.serviceLabel=''}
  const aloft=p.y>0,glider=p.type===8;
  if(aloft){W.totals[p.type].hours+=dt/3600;if(!glider)p.tank=max(0,p.tank-dt*(p.i===3?.23:.105))}
  p.flaps=toward(p.flaps,['Flare','Final','Rollout'].includes(p.state)?1:['Rotate','Line up','Takeoff','Base'].includes(p.state)?.46:0,dt*.48);
  if(p.visitor&&p.state==='Outbound'&&abs(p.x)>420){ops.completed++;away(p,'departed');continue}
  if(p.visitor&&p.type!==8&&p.state==='Rejoining'&&severe()&&p.age>14&&!p.launch){call(null,'Diverting to Pinehaven.');away(p,'diverted')}
  if(p.check&&p.check<t){p.check=0;W.totals[p.type].checks++;record(p.name+' inspection complete')}
 }
}
function transition(p,s){
 if(s==='Holding')p.approve=false;
 if(s==='Takeoff'||s==='Rollout')p.startedRun=p.x;
 if((s==='Upwind'||s==='Vacating')&&Number.isFinite(p.startedRun)){
  let dist=Math.round(abs(p.startedRun-p.x));if(dist>0&&dist<180)W.totals[p.type][s==='Upwind'?'takeoff':'landing']=dist
 }
 if(s==='Upwind')p.control='Departure';
 if(s==='Upwind'){W.wake=t+(p.type===4?12:6);if(p.type===4)call(null,'Expect wake turbulence.')}
 if(s==='Unloading'){
  W.totals[p.type].legs++;W.wake=t+3;
  if(p.type===5)call(null,'Cargo delivered.');
  if(p.med)call(p,'Medical transfer complete.')
 }
 if(s==='Parked'){
  W.fuel=max(0,W.fuel-(100-p.tank)*1.6);p.tank=100;
  if(W.totals[p.type].legs%7===0)p.check=t+sample(75,142);
  record(p.name+', turnaround complete')
 }
 if(s==='Boarding'&&p.type===5)call(null,'Cargo loading.');
 if(s==='Boarding'&&(p.type===1||p.type===4))call(null,p.visitor?'Flight to Clearwater now boarding.':'Boarding for Pinehaven.');
 if(s==='Go-around'||s==='Rollout'||s==='Takeoff'||s==='Touch and go')record(p.name+', '+s)
}
function medicStep(p,dt){
 let points=[[81,-41,23],[158,-38,22],[314,-52,24],[192,-40,23],[81,-41,23],[81,-41,0]],k=p.node,[x,z,y]=points[k];
 let dx=x-p.x,dz=z-p.z,dist=hypot(dx,dz),sp=min(21,dist*.82);
 let ax=clamp(sp*dx/(dist||1)-p.vx,-6,6),az=clamp(sp*dz/(dist||1)-p.vz,-6,6);
 p.vx+=ax*dt;p.vz+=az*dt;p.x+=dt*p.vx;p.z+=dt*p.vz;
 p.h+=clamp(angle((sp>1?atan2(p.vz,p.vx):-PI/2)-p.h),-dt*1.2,dt*1.2);
 p.pitch=-(ax*cos(p.h)+az*sin(p.h))*.038;p.bank=(az*cos(p.h)-ax*sin(p.h))*.043;
 p.vy=toward(p.vy,clamp((y-p.y)*1.4,-4,6),dt*5);p.y=max(0,p.y+p.vy*dt);
 if(dist<1.5&&abs(p.y-y)<1){
 if(k===0)set(p,'Circuit');if(k===2){call(p,'Returning to the pad.');W.priority=t+27}
 if(k===4){set(p,'Landing');call(null,'Medic 1, cleared to land.')}
 if(k===5){if(p.y>.05)return;p.x=81;p.z=-41;p.y=p.pitch=p.bank=0;p.vy=0;arrivals++;acoustics?.impact(p,true);set(p,'Unloading');return}
 p.node++
 }
}

const gap=()=>[1.72,1,.64][ops.density]*(1+.53*dark+.20*wet);
function displayWeather(){return !severe()&&W.wx!==8&&W.wx!==7&&!rain&&dark<.3&&period!==2&&hypot(wx,wz)<5.35}
function plan(){
 let slot=t+sample(.7,2.3);
 for(let p of home)if(p.due!=null)slot=max(slot,p.due+sample(37,67)*gap());
 let free=home.filter(p=>p.state==='Parked'&&p.due===null);
 for(let p of free)p.rank=max(t,p.releaseAt)+(p.jobId?sample(0,18):[0,8,35,20][p.i]);
 for(let p of free.sort((a,b)=>a.rank-b.rank)){
  p.due=max(slot,p.releaseAt);p.plan=p.due;
  if(p.i===3)p.mission=sample()<.46?'Patrol':'Sightseeing';
  slot+=sample(35,70)*gap()
 }
}
function traffic(toggle){
 if(ops.auto===toggle)return;
 ops.auto=toggle;
 for(let p of home)p.due=null;
 if(toggle){plan();ops.next=t}
 notice=toggle?'Auto, schedule open':'Manual dispatch';stamp=t
}
function delayed(p){let why=dispatchAllowed(p);if(why)return why;
 if(p.i===2&&!displayWeather())return rain?'Rain hold':dark>.29||period===2?'Daylight only':'Wind hold';
 if(p.serviceDue||vans.some(v=>v.job===p||v.jobs.includes(p)))return 'Ground crew';
 if(p.releaseAt>t)return 'Turnaround';
 if(p.i!==3&&fleet.some(a=>a!==p&&['Ready','Pushback','Taxi out','Holding'].includes(a.state)))return 'Taxi queue';
 if(p.i!==3&&lock?.incoming)return 'Arriving traffic';
 if(p.i===2&&fleet[1].state==='Inbound'&&abs(fleet[1].x)<340)return 'Inbound twin';
 if(p.i===3&&fleet[2].show&&onFinal(fleet[2]))return 'Display pass';
 return ''
}
function dispatch(){
 if(!ops.auto||t<ops.next)return;
 ops.next=t+1;
 plan();
 for(let p of home.filter(p=>p.due!==null&&p.due<=t).sort((a,b)=>a.plan-b.plan)){
  if(p.state!=='Parked'){p.due=null;continue}
  if(delayed(p)){p.due=max(t+3,p.releaseAt);continue}
  startMission(p,true);ops.next=t+sample(16,28)*gap();return
 }
}
function milestone(p,s){transition(p,s);
 if(s==='Touch and go')ops.touch++;
 if(s==='Go-around')ops.go++;
 if(s==='Holding'){ops.holds++;p.holdReported=false}
 if(s==='Downwind'){p.extend=false;call(p,'Downwind '+rwy()+'.')}
 if(s==='Starting')call(p,p.i===1?'Cabin secure.':p.i===3?'Request departure from the pad.':'Ready for start.');
 if(s==='Ready')call(p,'Request taxi.');
 if(s==='Taxi in')call(p,'Runway clear.');
 if(s==='Rollout'||s==='Landing')p.arrived=t;
 if(s==='Upwind'||s==='Lifting')p.leftAt=t;
 if(s==='Unloading'){
  p.sorties++;ops.completed++;p.serviceDue=true;
  if(p.i===1&&!p.visitor){p.bags=false;vans[1].jobs.push(p)}
 }
 if(s==='Parked'){
  p.serviceDue=false;
  p.releaseAt=t+sample([45,90,180,55][p.i],[100,180,360,130][p.i])*[1.35,1,.82][ops.density];
  if(p.visitor)p.releaseAt=t+sample(12,38);p.due=null
 }
}
// Light follows the clock. k is how far to go there now: 1 is at once.
function daylight(k){
 const dist=abs(ops.day/3600-12.25)+[0,-1,.35,1.32][W.season],blend=v=>{v=clamp(v);return v*v*(3-2*v)};
 period=dist<5?0:dist<6.7?1:2;
 dark=mix(dark,blend((dist-5.9)/1.1),k);dusk=mix(dusk,blend((dist-4.6)/1.25)*(1-blend((dist-5.9)/1.1)),k)
}
function environment(dt){
 if(ops.day+dt*dayRate()>=86400){W.day++;if(W.autoSeason&&W.day%3===1)W.season=(W.season+1)%4}
 ops.day=(ops.day+dt*dayRate())%86400;daylight(1-Math.exp(-dt*3));
 if(W.storm&&t>W.storm){W.storm=0;weather(6,65);W.nextBolt=t+1}if(ops.climate&&t>=ops.shower){
  let a=[0,1,1,2,3,4,5,6,7,...(W.season===3?[8,8,8]:[0,1])];weather(a[Math.floor(sample(0,a.length))])
 }
 if(ops.wind){
  if(t>=ops.front){
   ops.front=t+sample(96,255);
   ops.aim=(sample()<.35?(cos(ops.angle)>0?PI:0):(cos(ops.angle)>0?0:PI))+sample(-.67,.67);
   ops.speed=sample(1.4,5.05)
  }
  ops.angle+=clamp(angle(ops.aim-ops.angle),-1*dt*(t<ops.swing?.3:.06),dt*(t<ops.swing?.3:.06));
  ops.force=toward(ops.force,ops.speed,.11*dt)
 }
 if(fleet[2].automated&&fleet[2].show&&!displayWeather()){
  let p=fleet[2];
  if(!['Display','Loop','Roll','Climb out'].includes(p.state)){
   p.show=0;if(p.state==='Final')go(p,'missed approach');
   call(p,'Cancelling display.')
  }else if(p.state!=='Climb out')p.show=1+(p.state==='Loop'?1:0)
 }
}
const airborne=new Set(['Upwind','Crosswind','Downwind','Base','Final','Flare','Go-around','Outbound','Inbound','Rejoining','Low pass','Display','Loop','Roll','Climb out']);
const onFinal=p=>['Final','Flare','Low pass','Display','Loop','Roll'].includes(p.state);
function set(p,state){milestone(p,state);p.state=state;p.age=0;p.wait=0}
function request(p){W.selected=p.slot;if(p.med){if(p.state==='Parked')eventStart(0);return}if(p.visitor&&p.state==='Parked')return;
 if(p.state!=='Parked'){
 if(p.low||['Rollout','Vacating','Taxi in','Unloading','Refuelling','Landing'].includes(p.state)){call(null,p.name+', stand by.');return}
 p.low=true;call(p,'Request low pass.');call(null,p.name+', pass approved when clear.',p.name+', low pass requested');return
 }
 startMission(p,false)
}
function startMission(p,automatic){
 if(p.state!=='Parked'||p.serviceDue)return;
 if(p.check>t||severe()||!dayOpen()){call(null,'Expect a delay.');return}p.automated=automatic;p.due=null;p.jobId=++ops.serial;p.incoming=false;p.awayTime=sample(61,108);
 p.patrol=p.i===3&&automatic&&p.mission==='Patrol';p.extraPass=false;
 p.low=false;p.bags=p.i!==1||p.visitor;p.touch=p.i===0?2+Math.floor(sample(0,2)):0;p.show=p.i===2?(W.event?.i===6?4:3):0;p.away=p.i===1&&p.type!==8;p.fuel=false;
 set(p,'Boarding');if(!p.bags)vans[1].jobs.push(p);
 call(p,p.med?'Request priority.':p.visitor?'Preparing for departure.':p.i===3&&automatic?(p.patrol?'Starting patrol.':'Sightseeing flight.'):p.i===1?'Three passengers and bags for '+gate(p)+'.':'Preparing for departure.',p.name+', boarding')
}
function release(p){if(lock===p)lock=null}
function route(p,pts,end){p.route=pts;p.end=end;p.wait=0}

function near(a,b){return hypot(a.x-b.x,a.z-b.z)}
function lineDist(o,x,z,u,v){let dx=u-x,dz=v-z,k=clamp(((o.x-x)*dx+(o.z-z)*dz)/(dx*dx+dz*dz||1));return hypot(o.x-x-k*dx,o.z-z-k*dz)}
function occupied(p,x,z){
 if(p.state==='Taxi in'&&p.z>=5.8&&z<5.8&&vans.some(v=>v.job&&[v,...v.carts.map(c=>c.position)].some(a=>a.z>-16&&abs(p.stand-a.x)<p.w+3.5)))return true;
 if(p.wait>=90&&p.state!=='Line up'&&!(p.squeeze>t)){p.squeeze=t+8;call(null,p.name+', proceed slowly past the obstruction.')}
 if(p.squeeze>t&&p.state!=='Line up')return false;
 for(let a of fleet){
 if(a===p||a.y>5||a.i===3)continue;
 if(hypot(a.x-x,a.z-z)<p.w+a.w+.35&&hypot(a.x-x,a.z-z)<near(a,p)-.00001)return true
 }
 return vans.some(v=>[v,...v.carts.map(c=>c.position)].some(a=>a.z>-26.9&&hypot(a.x-x,a.z-z)<p.w+2.45&&hypot(a.x-x,a.z-z)<near(p,a)))
}
// A reservation shrinks from the tail of the route. A stopped aircraft
// still blocks the lane wherever its wing envelope intersects the route.
function reserve(p,a,b,checkOnly=false){
 let lo=min(a,b),hi=max(a,b);
 for(let q of fleet){
 if(p===q||q.i===3)continue;
 if(!p.incoming&&q.state==='Holding'&&q.d!==dir&&p.state!=='Holding')return false;
 if(q.span&&q.span[1]>lo-p.w-q.w&&q.span[0]<hi+p.w+q.w)return false;
 if(q.state==='Holding'&&lineDist(q,lo,L,hi,L)<p.w+q.w)return false;
 if(!p.incoming&&(q.state==='Rollout'||q.state==='Vacating')&&!(p.state==='Holding'&&p.x===q.d*81&&b!==q.d*81))return false
 }
 if(!checkOnly){p.span=[lo,hi];p.dest=b}return true
}
function drive(p,dt,spd){
 let [x,z]=p.route[0],dx=x-p.x,dz=z-p.z,d=hypot(dx,dz),h=atan2(dz,dx),rev=p.state==='Pushback'||p.backing;
 if(p.state==='Taxi out'&&p.route.length<=14){
  let remaining=d+(p.route.length-1)*(HOLD_Z-L)*PI/28;
  spd=min(spd,max(.5,sqrt(4.5*remaining)))
 }
 if(p.state==='Taxi in'){
  if(p.route.length===1)spd=min(spd,4,max(.5,sqrt(4*d)));
  else if(p.route.length<30&&d<1)spd=min(spd,3.8)
 }
 if(p.state==='Pushback'&&p.route.length<5)spd=min(spd,.7*p.route.length);
 if(p.state==='Line up'&&p.route.length<6)spd=min(spd,max(.75,p.route.length*.8));
 let step=min(d,spd*dt),u=p.x+step*dx/(d||1),v=p.z+step*dz/(d||1);
 if(occupied(p,u,v)){p.wait+=dt;return}
 p.wait=0;p.x=u;p.z=v;p.h+=clamp(angle(h+(rev?PI:0)-p.h),-dt*2.35,dt*2.35);
 if(p.span&&abs(p.z-L)<.15)p.span=[min(p.x,p.dest),max(p.x,p.dest)];
 if(p.span&&p.z<-5&&p.incoming)p.span=null;
 if(p.state==='Vacating'&&p.z<=12.01){release(p);set(p,'Taxi in')}
 if(step>=d){p.route.shift();if(!p.route.length)p.end()}
}
function hold(p){p.h=PI/2;p.span=null;set(p,'Holding');call(p,'Holding short runway '+rwy(p.d)+'.',p.name+', holding short')}
function outbound(p,reroute){
 let end=-dir*81;
 let dirOut=sign(end-p.x),radiusOut=4.3,turnX=p.x-dirOut*radiusOut;
 if(!reserve(p,reroute?p.x:turnX,end))return;
 p.d=dir;set(p,reroute?'Taxi out':'Pushback');
 let taxi=()=>{
  p.backing=false;set(p,'Taxi out');
  let d=sign(end-p.x),radius=HOLD_Z-L;
  route(p,[[end-d*radius,L],...bend(end-d*radius,HOLD_Z,radius,-PI/2,d*PI/2)],()=>hold(p))
 };
 call(null,p.name+', taxi to runway '+rwy()+'.',p.name+', taxi out');
 call(p,'Taxi '+rwy()+', hold short.');
 // Back out on a curve so the nose already faces the departure end
 // before changing to forward taxi. At a reversed hold, back clear first.
 p.backing=reroute;
 let path=reroute?[[p.x,L]]:[[p.x,L-radiusOut],...bend(turnX,L-radiusOut,radiusOut,dirOut>0?0:PI,dirOut*PI/2)];
 route(p,path,taxi)
}
function landingService(p){
 p.h=-PI/2;p.span=null;p.incoming=false;set(p,'Unloading');vans[0].jobs.push(p);
 call(p,'On stand '+(p.i===3?'at the pad.':gate(p)+'.'),p.name+', on stand')
}
function crewWalk(p){
 let board=p.state==='Boarding',duration=p.i===3?11:6;
 p.crew.forEach((g,i)=>{
 let f=clamp((p.age-i*.85)/duration);g.visible=f>0&&f<1;if(!g.visible)return;
 if(!board)f=1-f;
 let k=clamp((f-.11)*1.5);g.position.set(mix(-4,p.stand-2,k),.1+abs(sin(t*9+i))*.22,f<.11?mix(-33,-25,f/.11):mix(-25,-21,clamp((f-.78)/.22)));g.rotation.z=.14*sin(t*8+i)
 });
 return p.age>duration+.85*(p.crew.length-1)
}
function beginJob(v,p){
 let tug=v===vans[1],x=p.stand,target=x+p.w+1.5;
 v.job=p;v.collect=tug&&p.serviceDue;
 v.cargo.forEach(c=>c.visible=!v.collect);
 let edge=p.i===3?92:65;
 route(v,[[v.x,-27],[edge,-27],[edge,-5],[target,-5],[target,Z]],()=>{v.service=4;call(null,v.collect?'Collecting bags at '+gate(p)+'.':(tug?'Loading bags for ':'Fuel truck alongside ')+p.name+'.')});
}
function testClearance(p,v){
 let [x,z]=p.route[0];
 return lineDist(v,p.x,p.z,x,z)<p.w+2.55
}
function vanStep(v,dt){
 let tug=v===vans[1];
 if(v.service>0){
 v.service-=dt;if(tug)v.cargo.forEach((g,i)=>g.visible=(v.service>i+.5)!==v.collect);
 if(v.service<=0){
 let p=v.job;if(tug){p.bags=true;if(!v.collect)call(null,'Bags delivered to '+gate(p)+'.')}else p.fuel=true;
 // Complete the westbound run, turn up the next clear gap and return east.
 let home=tug?48:60;
 route(v,[[v.x,-27],[home-9,-27],[home-9,-20],[home,-20]],()=>{v.job=null;v.cargo.forEach(c=>c.visible=false)})
 }
 }else if(!v.route.length){if(v.jobs.length&&!vans.some(a=>a!==v&&a.job))beginJob(v,v.jobs.shift())}
 else{
 let [x,z]=v.route[0],dx=x-v.x,dz=z-v.z,d=hypot(dx,dz),step=min(d,dt*8),u=v.x+dx*step/(d||1),w=v.z+dz*step/(d||1);
 let blocked=fleet.some(p=>{
 if(p.y>6)return false;
 // Reserve the entire curved turn onto a stand before the last short segment.
 if((p.state==='Taxi in'||p.state==='Vacating'||p.state==='Pushback')&&w>-16&&w<0){
  const margin=p.w+3.5;
  if(abs(v.x-p.stand)<margin)return false;
  if(abs(u-p.stand)<margin)return true
 }
 let a=near(v,p),b=hypot(p.x-u,p.z-w),gap=p.w+1.46;
 if(p===v.job&&abs(u-p.stand)>=p.w+1.49)return false;
 // On the service lane, the parked tail is well behind the wing.
 if(w<=-26.9&&p.z<=-5)return false;
 // Clear the intersection before yielding. The waiting plane checks the
 // tow train as well as the tractor, so the last cart has time to pass.
 if(p.route.length&&testClearance(p,v)&&lineDist(v,p.x,p.z,...p.route[0])<p.w+2.45)return false;
 if(b<gap&&b<a-.00001)return true;
 if(!p.route.length)return false;
 let [ex,ez]=p.route[0],l=hypot(ex-p.x,ez-p.z)||1,k=min(1,22/l),test=o=>lineDist(o,p.x,p.z,mix(p.x,ex,k),mix(p.z,ez,k));
 if(test(v)<p.w+2.45)return false;
 return test({x:u,z:w})<p.w+2.455
 })||vans.some(q=>q!==v&&hypot(q.x-u,q.z-w)<5&&hypot(q.x-u,q.z-w)<near(v,q)&&q.route.length);
 if(v.wait>90)v.squeeze=t+6;
 if(!blocked||v.squeeze>t){
 v.x=u;v.z=w;v.h+=clamp(angle(atan2(dz,dx)-v.h),-dt*4,dt*4);v.wait=0;
 if(!v.trail.length||near(v,v.trail[0])>=.3)v.trail.unshift({x:u,z:w,h:v.h});
 if(v.trail.length>45)v.trail.pop();
 if(d<=step){v.route.shift();if(!v.route.length)v.end()}
 }else v.wait+=dt
 }
 v.g.position.set(v.x,.11,v.z);v.g.rotation.y=-v.h;
 v.carts.forEach((g,j)=>{let a=v.trail[(j+1)*12];g.position.set(a?.x??v.x-5-j*4,.1,a?.z??v.z);g.rotation.y=-(a?.h??v.h)})
}
function groundStep(p,dt){
 if(p.route.length){drive(p,dt,p.state==='Pushback'?3.95:p.state==='Line up'||p.state==='Vacating'?turnSpeed:p.state==='Taxi out'&&p.route.length<=14?3.1:6.5);return}
 let s=p.state;
 if(s==='Holding'&&p.returnHome){
  if(lock||!reserve(p,p.x,p.stand))return;
  p.returnHome=false;p.incoming=true;p.backing=false;set(p,'Taxi in');
  let x=p.x;
  route(p,[[x,L],...apronRoute(x,p.stand).filter(([a,b])=>b<=L+.01)],()=>landingService(p));return
 }
 if(s==='Boarding'&&crewWalk(p)&&p.bags&&p.age>(p.visitor?18:11)&&!severe()&&!(p.check>t))set(p,'Starting');
 if(s==='Starting'&&p.age>=[4.4,6.3,4.6,7.6][p.i]){
 if(p.i===3){if(severe()||!p.med&&W.priority>t)return;set(p,'Lifting');p.vx=0;p.vz=0;p.node=0;p.vy=0;departures++;call(null,p.name+', cleared from the pad.',p.name+', lifting')}
 else set(p,'Ready')
 }
 if(s==='Ready'&&p.check>t)return;
 if(s==='Ready'||s==='Holding'&&p.age>=3.2&&p.d!==dir){p.wait+=dt;outbound(p,s==='Holding');return}
 // Stop with the entire nose behind the solid yellow lines, even if clear.
 if(s==='Holding'&&p.age>=3.2&&p.d===dir){
  let approach=fleet.some(a=>onFinal(a)||a.state==='Base');
  if((approach||lock)&&!p.holdReported){
   p.holdReported=true;p.nextCheck=t+5;
   call(null,p.name+(fleet.some(onFinal)?', hold short. Traffic on final.':', stand by for traffic.'));
   call(p,'Holding position.')
  }
  if(t>=(p.nextCheck||0)&&p.d*wx<1.24&&!lock&&!approach&&!closed()&&W.wake<t&&W.priority<t&&(!W.controller||p.approve))lineUp(p)
 }
 if(p.med&&s==='Unloading'&&p.age>18){set(p,'Parked');return}
 if(!p.med&&s==='Unloading'&&crewWalk(p)&&p.age>(p.visitor?17:11)){set(p,'Refuelling');if(p.i!==3)call(p,'Shutting down.')}
 if(s==='Refuelling'&&p.age>7&&p.fuel&&p.bags&&vans.every(v=>v.job!==p||near(v,p)>p.w+5)){set(p,'Parked');call(null,p.name+' ready for another flight.')}
 if(rolling(p))wheelStep(p,dt)
}
// Runway dimensions and speeds are in model metres and seconds. Integrate
// wheel speed on pavement, airspeed in flight. Positive headwind lowers
// the ground speed required to rotate without pushing a parked plane.
const profiles=[
 {vr:17,thrust:1.29,drag:.00151,brake:1.04},
 {vr:19,thrust:1.42,drag:.00150,brake:.68},
 {vr:16,thrust:1.20,drag:.00168,brake:1.18}
];
const HOLD_Z=10,TURN=5.5,turnSpeed=4.4;
const rolling=p=>['Takeoff','Rotate','Touch and go','Rollout'].includes(p.state);
function bend(cx,cz,r,start,sweep){
 return Array.from({length:14},(_,i)=>{
  let a=start+(i+1)*sweep/14;
  return [cx+r*cos(a),cz+r*sin(a)]
 })
}
function apronRoute(x,stand){
 let dx=stand-x,d=sign(dx);
 if(abs(dx)<10){
  // A nearby stand needs a gentle offset rather than two abrupt corners.
  let pts=[[x,L+5]];
  for(let i=1;i<=22;i++){
   let a=i/22;
   pts.push([x+dx*a*a*(3-2*a),L+5-a*10])
  }
  return [...pts,[stand,Z]]
 }
 let r=5;
 return [[x,L+r],...bend(x+d*r,L+r,r,d>0?PI:0,d*PI/2),
         [stand-d*r,L],...bend(stand-d*r,L-r,r,PI/2,-d*PI/2),[stand,Z]]
}
function lineUp(p){
 let x=p.x,d=p.d;
 lock=p;set(p,'Line up');
 call(null,p.name+', cleared for takeoff runway '+rwy(d)+'.',p.name+', line up');call(p,'Cleared for takeoff '+rwy(d)+'.');
 route(p,[[x,R-TURN],...bend(x+d*TURN,R-TURN,TURN,d>0?PI:0,-d*PI/2)],()=>{
  p.z=R;p.h=d===1?0:PI;p.vy=p.pitch=p.bank=0;
  p.rollStart=p.x;p.lastHead=-d*wx;p.gs=0;p.v=max(0,-d*wx);p.power=0;
  set(p,'Takeoff');call(p,'Rolling on '+rwy(d)+'.',p.name+', takeoff')
 })
}
function wheelsDown(p,head){
 // Preserve horizontal momentum through a touchdown and any subsequent
 // application of power. A touch-and-go never releases the runway lock.
 p.gs=sqrt(max(0,p.v*p.v-p.vy*p.vy))*cos(p.h)*p.d;
 p.gs=max(0,p.gs-head);
 p.rollStart=p.x;p.lastHead=head;p.power=0;p.vy=p.bank=0;p.h=p.d<0?PI:0;
 p.bounced=false;arrivals++;
 if(p.touch>0){
  p.touch--;set(p,'Touch and go');call(p,'Wheels down, touch and go.','Sparrow, touch and go')
 }else{
  p.incoming=true;set(p,'Rollout');call(p,'Touchdown.','Touchdown, '+p.name)
 }
}
function wheelStep(p,dt){
 const model=p.profile||profiles[p.i],head=-p.d*wx,u=p.x*p.d;
 const before=p.gs,air=max(0,before+head);
 const headLoss=clamp((p.lastHead-head)/dt,0,.7);p.lastHead=head;
 // Settle onto the nose wheel and steer out the last crosswind drift.
 p.z=toward(p.z,R,dt*1.4);
 if(p.state==='Rollout'){
  p.pitch=toward(p.pitch,0,dt*.14);
  const remaining=max(.25,81-TURN-u);
  // Ease on the brakes as the nose lowers. Preserve an end-of-runway
  // margin when gusts or rain increase the required stopping distance.
  const brake=(model.brake+(p.type===4&&p.age>1?.19:0))*(1-.18*wet-.25*W.ice)*clamp((p.age-.5)/1.05);
  const safe=max(0,(before*before-turnSpeed*turnSpeed)/(2*remaining));
  const decel=max(safe,.09+.0012*air*air+brake);
  p.gs=max(turnSpeed,before-dt*decel);
  const travel=(before+p.gs)*dt/2;
  let linksAhead=links.filter(x=>p.d*x-TURN>=u-.001).sort((a,b)=>(a-b)*p.d);
  for(let x of linksAhead){
   let dist=p.d*x-TURN-u;
   if(dist>travel+.001)break;
   let last=x*p.d===81;
   let blocked=fleet.some(q=>q!==p&&q.state==='Holding'&&abs(q.x-x)<14);
   if(!last&&(blocked||p.gs>turnSpeed+.35||!reserve(p,x,p.stand,true)))continue;
   p.x=x-p.d*TURN;
   if(blocked||!reserve(p,x,p.stand)){
    p.gs=p.v=0;p.wait+=dt;return
   }
   let d=p.d;
   p.gs=p.v=0;set(p,'Vacating');
   route(p,[...bend(p.x,R-TURN,TURN,PI/2,-d*PI/2),...apronRoute(x,p.stand)],()=>landingService(p));
   call(null,p.name+', vacate and taxi to '+gate(p)+'.',p.name+', runway exit');
   return
  }
  p.x+=p.d*min(travel,remaining);p.v=p.gs;return
 }
 const touch=p.state==='Touch and go';
 // Reconfigure on the wheels before adding power on a circuit.
 const settling=touch&&p.age<2.35;
 if(settling){
  p.gs=max(6,before-dt*(.77+.0018*air*air));
  p.pitch=toward(p.pitch,0,dt*.16)
 }else{
  p.power=toward(p.power,1,dt*(touch?1.7:.86));
  let resistance=.107+.055*wet+model.drag*air*air;
  // Use the reserve power available in this miniature flight model
  // when a tailwind builds during the run. Allow space for rotation.
  let speedNeeded=max(0,model.vr-head);
  let required=max(0,(speedNeeded**2-before**2)/(2*max(1,39-u)));
  // Feed forward the measured loss of headwind so rotation speed
  // stays attainable while the wind is turning.
  let thrust=min(3.65,max(model.thrust*p.power*(1-(W.temp-15)*.0015+(100-p.tank)*.0006),required+resistance)+headLoss);
  p.gs=before+max(0,thrust-resistance)*dt;
  if(p.state!=='Rotate'&&p.gs+head>=model.vr){
   set(p,'Rotate');call(p,'Rotate.',p.name+', rotate')
  }
  if(p.state==='Rotate')p.pitch=toward(p.pitch,.18,dt*.185)
 }
 p.x+=(before+p.gs)*.5*p.d*dt;p.v=max(0,p.gs+head);
 if(p.state==='Rotate'&&p.pitch>=.148&&p.v>=model.vr){
  p.vy=1.6;p.y=.025;p.bounced=false;departures++;
  set(p,'Upwind');call(p,'Airborne, runway '+rwy(p.d)+'.',p.name+', airborne')
 }
}
// Fixed time step. Navigation controls the bank, throttle and climb demand.
const G=9.81;
function go(p,why){
 // Recover from a descent before relinquishing the strip or turning.
 if(p.vy>=0&&p.y>6)release(p);p.bounced=false;set(p,'Go-around');call(p,'Going around, '+why+'.',p.name+', going around')
}
function windStep(dt){
 windAge+=dt;
 let a=windMode===2?windAge*.069+.32*sin(windAge*.19):windMode*PI;
 let speed=windMode===2?2.7+2.5*cos(windAge*.17):4.115;
 if(ops.wind){a=ops.angle+.08*sin(t*.097);speed=ops.force*(1+.069*sin(t*.27)+.06*cos(t*.17))}
 // A switch of the wind control moves the air mass progressively.
 // A sudden eight-metre-per-second reversal would erase lift in one tick.
 if(W.wx===7){speed=5.7+sin(t*2)*.48;a+=.48+.12*sin(t*.77)}
 const response=fleet.some(p=>rolling(p)||p.state==='Line up')?.66:2.7;
 wx=toward(wx,cos(a)*speed,response*dt);wz=toward(wz,sin(a)*speed,response*dt);
 tail=dir*wx>1.25?tail+dt:0;
 if(tail>=5){
 tail=0;dir*=-1;call(null,'Wind change. Runway '+rwy()+' active. Rejoin downwind.','Runway '+rwy()+' active');
 for(let p of fleet)if(airborne.has(p.state)&&!['Roll','Loop'].includes(p.state)){
 if(['Outbound','Inbound'].includes(p.state)&&abs(p.x)>165)continue;
 if(p.y<38){go(p,'runway change');continue}release(p);p.d=dir;set(p,'Rejoining')
 }}
}
function airStep(p,dt){
 let s=p.state,d=p.d,u=d*p.x,h0=d<0?PI:0,head=-d*wx,finalSpeed=[14,16,15][p.i]+max(0,head)*.5;
 let ax=p.x,az=p.z,height=42+(p.visitor?3:p.i)*10,speed=p.i===1?19:16,climb=null,gamma=p.gamma||0;
 function aim(x,z){ax=x*d;az=z}
 let straight=()=>aim(u+24,R);
 if(s==='Upwind'||s==='Go-around'||s==='Climb out'){
 straight();if(p.y>4&&p.vy>=0)release(p);if(p.d!==dir)height=52;
 if(p.d!==dir&&p.y>39&&p.vy>=0){p.d=dir;set(p,'Rejoining')}
 else if(u>85&&p.y>12&&p.d===dir){
 if(p.type===8&&p.launch&&p.y<25){height=36}else{if(p.type===8&&p.launch){p.releasePoint=[p.x,p.y,p.z,p.h,t];p.launch=false;call(null,'Tow released.');p.orbit=t+22}
 if(p.away){set(p,'Outbound');call(p,'Leaving the zone to the '+(d<0?'west.':'east.'),p.name+', outbound')}
 else set(p,'Crosswind')}
 }}
 if(s==='Outbound'&&!p.visitor){
 aim(u+100,R-35);if(p.age>=p.awayTime){p.away=false;p.reported=false;set(p,'Inbound');call(p,'Leaving cruise.','Kestrel, inbound')}
 }
 if(s==='Outbound'&&p.visitor)aim(u+150,R+30);
 if(s==='Inbound'||s==='Crosswind'||s==='Rejoining'){
 if(s==='Inbound'&&abs(p.x)<400&&!p.reported){p.reported=true;call(p,'Inbound for full stop.');call(null,p.name+', join downwind '+rwy()+'.')}
 if(s==='Rejoining'&&p.outer&&u<-30)aim(70,-147-(p.visitor?3:p.i)*24);
 else {p.outer=false;aim(101+(p.visitor?3:p.i)*26,-53-(p.visitor?3:p.i)*19)}
 if(p.z<-35-(p.visitor?3:p.i)*19&&abs(u-101-(p.visitor?3:p.i)*26)<37){
   if(d!==dir){p.d=dir;set(p,'Rejoining')}
   else set(p,p.away?'Outbound':'Downwind')
  }
 }
 if(s==='Downwind'){
 aim(u-55,-55-(p.visitor?3:p.i)*19);
 let other=fleet.some(a=>a!==p&&a.state==='Rejoining'&&a.x*d< -45&&a.z> -88)||closed()||W.priority>t||p.orbit>t||W.wake>t||fleet.some(q=>q!==p&&(q.state==='Base'||onFinal(q)))||lock&&lock!==p&&!(lock.state==='Rollout'&&lock.d*lock.x>45);
 if(u<-90&&other&&!p.extend){p.extend=true;call(null,p.name+', number two. Extend downwind.');call(p,'Extending downwind.')}
 // Never turn a second aircraft onto an occupied final. At the outer
 // limit of an extension, fly another joining leg beyond the circuit.
 if(u<-308&&other){p.outer=true;set(p,'Rejoining')}
 else if(u<-107-(p.visitor?3:p.i)*17&&!other){p.base=min(-149,u-42);set(p,'Base');call(p,'Turning base runway '+rwy()+'.',p.name+', base')}
 }
 if(s==='Base'){
 aim(p.base||-149,R+13);speed=finalSpeed;
 // Cross the inner downwind lanes at circuit altitude before descending.
 if(p.i===0||p.z>-43)height=29;
 if(p.z>R-26&&u<-92){
 set(p,'Final');p.bounced=false;
 call(p,'Final '+rwy()+', '+(p.show?'display pass.':p.low?'low pass.':p.touch?'touch and go.':'full stop.'),p.name+', final')
 }}
 if(s==='Final'||s==='Flare'){
 if(s==='Final'&&u>-19&&!p.low&&!p.show){go(p,'missed approach');return}
 speed=p.show?19:finalSpeed;
 aim(u+18,R);
 if(u>-132&&lock!==p){
 let trapped=!p.low&&!p.show&&!p.touch&&fleet.some(q=>q!==p&&(q.state==='Holding'&&q.x===d*81||q.span&&!q.incoming&&q.dest===d*81));
 if(lock||trapped||closed()){go(p,'runway occupied');return}
 lock=p;call(null,p.name+', runway '+rwy()+', cleared '+(p.low||p.show?'for the pass.':p.touch?'touch and go.':'to land.'),p.name+', cleared');
 if(!p.show&&!p.low)call(p,(p.touch?'Cleared for the option ':'Cleared to land ')+rwy()+'.')
 }
 if(u>-91&&(abs(p.z-R)>4.7||abs(angle(p.h-h0))>.65||p.y>(p.show?16:11))){go(p,'unstable approach');return}
 let gs=max(6,p.v-head);
 if(p.show||p.low){
 height=p.show?11:5;
 if(u>-80){
 if(p.low){p.low=false;set(p,'Low pass');call(p,'Low pass.','Low pass, '+p.name)}
 else{set(p,'Display');call(p,'Smoke on.','Bumblebee, smoke on')}
 }
 }else{
 if(s==='Final'){
 // Intercept the slope, then transition to a shallow flare.
 let path=clamp(3.22+(-89-u)*.356,1.48,29);
 climb=clamp((path-p.y)*2.65-(u<-85&&path<29?.356*gs:0),-8,3);
 if(u>-85&&p.y<2.55)set(p,'Flare');
 }else{
 climb=p.bounced?null:-.86-max(0,p.y-1.55)*.65;
 if(p.bounced){p.vy-=G*dt;climb=p.vy}
 if(u>-19){go(p,'long flare');return}
 }
 }}
 if(s==='Low pass'||s==='Display'){
 straight();height=s==='Display'?11:5;speed=19;
 if(s==='Display'&&u>-32){
 p.gamma=0;p.rollPhase=0;set(p,p.show===1||p.show===4?'Roll':'Loop');call(p,p.show===1||p.show===4?'Rolling!':'Loop '+(4-p.show)+'!','Bumblebee, '+p.state)
 }
 if(s==='Low pass'&&u>58)set(p,'Climb out')
 }
 if(s==='Loop'||s==='Roll'){
 straight();height=11;speed=21;
 if(s==='Loop'){
 let load=4.35+.85*cos(gamma);
 gamma=min(TAU,gamma+G*(load-cos(gamma))/max(9,p.v)*dt);
 p.gamma=gamma;
 }else p.rollPhase=min(TAU,p.rollPhase+dt*(p.show===4?1.84:2.65));
 if(gamma>=TAU||p.rollPhase>=TAU){
 p.show--;p.gamma=p.rollPhase=0;p.bank=0;p.pitch=0;gamma=0;set(p,'Climb out');
 if(!p.show)call(p,p.jobId%2?'Smoke off, rejoining.':'Display complete.','Bumblebee, rejoining')
 }}
 let bearing=atan2(az-p.z,ax-p.x),cross=-wx*sin(bearing)+wz*cos(bearing);
 let crab=Math.asin(clamp(-cross/max(7,p.v),-.8,.8)),target=bearing+crab;
 if(s==='Flare')target=h0+angle(target-h0)*clamp(p.y/.95);
 let delta=angle(target-p.h);
 let command=Math.atan(clamp(delta*2.8,-2,2)*p.v/G);
 p.bank=toward(p.bank,clamp(command,-1.05,1.05),dt*2.8);
 p.h+=G*Math.tan(p.bank)/max(6,p.v)*dt;
 if(s==='Flare'&&p.y<.5)p.h+=clamp(angle(h0-p.h),-dt*1.8,dt*1.8);
 // Tangential acceleration includes the gravity component of the climb.
 if(s==='Loop')p.vy=sin(gamma)*p.v;
 else if(p.bounced&&s==='Flare')p.vy=climb;
 else p.vy=toward(p.vy,climb??clamp((height-p.y)*1.4,-7.6,6.5),dt*(s==='Flare'||s==='Final'?17:7));
 if(s==='Upwind')p.vy=min(p.vy,1.6+p.age*.93);
 if(p.type===8&&!p.launch&&s==='Downwind')p.vy+=.023*sin(t);
 let gust=W.wx===7?1:.12*W.cover;if(p.y>5&&s!=='Loop')p.vy+=dt*gust*1.7*sin(t*3.7+p.x*.09);
 let mass=.94+.06*p.tank/100,airDensity=1-(W.temp-15)*.0022,groundEffect=1-.19*clamp(1-p.y/4);
 let drag=(.0062*p.v*p.v*airDensity+.26*groundEffect/Math.cos(p.bank)+p.flaps*.32),slope=G*p.vy/max(p.v,7);
 let thrust=clamp(drag+(speed-p.v)*1.6+slope*.56,0,s==='Loop'?9:6.7);
 if(p.type===8&&!p.launch){
  // Convert rising air to kinetic and potential energy. Dump excess energy with spoilers on the approach.
  let liftBand=['Crosswind','Downwind','Rejoining','Go-around'].includes(s);
  let updraft=liftBand?clamp((height-p.y)*.55+1.28+.32*sin(t*.5),.6,9):0;
  let sink=G*updraft/max(9,p.v),trim=liftBand?17:finalSpeed;
  thrust=0;drag=.00069*p.v*p.v+.154+max(0,(p.v-trim)*1.45-slope-.41)-sink;
 }
 p.v=max(p.type===8?12:8,p.v+dt*((thrust-drag)/mass-slope));
 let hor=s==='Loop'?cos(gamma)*p.v:sqrt(max(0,p.v*p.v-p.vy*p.vy));
 p.x+=(hor*cos(p.h)+wx)*dt;p.z+=(hor*sin(p.h)+wz)*dt;p.y+=p.vy*dt;
 let aoa=.053*(15/p.v)**2*mass/airDensity/max(.55,cos(p.bank))-.012*p.flaps;
 if(p.v<10&&p.y>12&&s!=='Loop'){p.vy=min(p.vy,-3);aoa=-.08;p.bank*=.95}
 if(p.type===6&&s==='Flare')aoa+=.05;
 p.pitch=s==='Loop'?gamma+aoa:toward(p.pitch,s==='Flare'?(p.type===6?.21:.125):atan2(p.vy,hor)+aoa,dt*1.6);
 if(abs(p.x)>89||abs(p.z-R)>9)p.y=max(3,p.y);
 else if(p.y<=0&&p.state==='Flare'){
 p.y=0;acoustics?.impact(p);
 if(!p.bounced&&(p.vy<-1.45||sample()<.26)){p.vy=2.5;p.bounced=true;call(p,'A little bounce.');return}
 wheelsDown(p,head)
 }else if(p.state!=='Flare')p.y=max(.04,p.y)
}
function helicopter(p,dt){
 let lap=p.patrol?[[25,-3],[9,70],[-22,72],[-27,5],[-90,-63],[22,-80],[75,-56],[78,Z]]:[[26,-2],[16,60],[-19,60],[-22,4],[-84,-50],[13,-65],[78,-42],[78,Z]];
 if(p.low&&p.node>=3){p.node=0;p.low=false;p.extraPass=true;call(p,'One more pass.')}
 let lift=p.state==='Lifting',land=p.state==='Landing';
 let [x,z]=lift||land?[78,Z]:lap[p.node],dx=x-p.x,dz=z-p.z,d=hypot(dx,dz);
 // Yield on the pad side or the spectator side of the crossing.
 let crossing=p.node===1||p.node===3;
 let yieldToPass=crossing&&abs(p.z-R)>19&&fleet.some(q=>q.i!==3&&(
  q.state==='Go-around'||q.state==='Rejoining'&&q.y<45||q.state==='Climb out'||q.state==='Loop'||q.show&&(q.state==='Base'||onFinal(q))));
 let speed=yieldToPass?0:min(16,d*1.15),ax=clamp((speed*dx/(d||1)-p.vx)*1.5,-8,8),az=clamp((speed*dz/(d||1)-p.vz)*1.5,-8,8);
 p.vx+=ax*dt;p.vz+=az*dt;p.x+=p.vx*dt;p.z+=p.vz*dt;
 p.h+=clamp(angle((land?-PI/2:atan2(p.vz,p.vx))-p.h),-dt*1.5,dt*1.5);
 p.pitch=-(ax*cos(p.h)+az*sin(p.h))*.035;p.bank=(az*cos(p.h)-ax*sin(p.h))*.04;
 let y=land?0:lift?15:p.node===2?(p.low||p.extraPass?8:p.patrol?29:18):p.node>=4?29:34;
 p.vy=toward(p.vy,clamp((y-p.y)*1.4,-5,6),dt*6);p.y=max(0,p.y+p.vy*dt);
 if(lift&&p.y>13){set(p,'Circuit');call(p,'Departing to the south.')};
 if(!lift&&!land&&!yieldToPass&&d<(p.node===7?1:8)){
 if(p.node===2){p.low=false;p.extraPass=false}if(p.node===5)call(p,'Returning to the pad.');if(p.node===6)call(p,'Pad in sight.');if(++p.node===lap.length){set(p,'Landing');call(null,'Rotor 5, cleared to land.','Rotor 5, landing')}
 }
 if(land&&p.y<.05){acoustics?.impact(p,true);p.y=0;p.x=78;p.z=Z;p.bank=p.pitch=0;arrivals++;landingService(p)}
}
function sim(dt){
 t+=dt;environment(dt);worldStep(dt);windStep(dt);wet=clamp(wet+dt*(rain?(W.wx===3?.025:.067):ops.climate?-.006:-.022));dispatch();
 for(let v of vans)vanStep(v,dt);
 for(let p of fleet){
 if(!live(p))continue;p.age+=dt;
 if(p.i===3&&['Circuit','Lifting','Landing'].includes(p.state))(p.med?medicStep:helicopter)(p,dt);
 else if(airborne.has(p.state))airStep(p,dt);
 else groundStep(p,dt)
 }}
// Low resolution colour + depth, perceptual palette pass and exact integer fetch.
const nearest={minFilter:T.NearestFilter,magFilter:T.NearestFilter},
 low=new T.WebGLRenderTarget(480,300,{...nearest,depthTexture:new T.DepthTexture(480,300),type:gl.extensions.has("EXT_color_buffer_float")?T.HalfFloatType:T.UnsignedByteType}),
 pixels=new T.WebGLRenderTarget(480,300,{...nearest,depthBuffer:false});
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
// A pixel sky made of stacked rectangular cloud banks, behind the model.
const backdrop=document.createElement('canvas');backdrop.width=480;backdrop.height=300;
let ctx=backdrop.getContext('2d'),bg=new T.CanvasTexture(backdrop);bg.colorSpace=T.SRGBColorSpace;bg.magFilter=bg.minFilter=T.NearestFilter;bg.generateMipmaps=false;scene.background=bg;
let skyK=1,skyX=0;const fillSky=ctx.fillRect.bind(ctx);
ctx.fillRect=(x,y,w,h)=>{const a=Math.round(x*skyK+skyX),b=Math.round(y*skyK);fillSky(a,b,max(1,Math.round((x+w)*skyK+skyX)-a),max(1,Math.round((y+h)*skyK)-b))};
function paintSize(w,h){
 w=Math.ceil(w/2);h=Math.ceil(h/2);if(backdrop.width===w&&backdrop.height===h)return;
 bg.dispose();backdrop.width=w;backdrop.height=h;skyK=max(w/480,h/300);skyX=(w-480*skyK)/2;lastSky=-1
}
let stars=Array.from({length:130},()=>[rand()*480|0,rand()*300|0,rand()]);
let clouds=[[24,65,1.12],[180,22,.53],[398,42,1.22],[477,100,.76],[315,78,.5],[9,218,.76],[94,265,1.04],[281,289,.58],[451,244,1.25],[133,89,.5],[55,153,.43],[380,160,.68]];
function tone(day,evening,night){return new C(day).lerp(new C(evening),dusk).lerp(new C(night),dark)}
function skyPaint(){
 let tint=(a,b,c)=>tone(a,b,c).lerp(new C(0x8299ae),max(wet*.48,W.cover*.77)*(1-dark)).lerp(new C(0xffffff),W.still?0:W.flash*.6).getStyle();
 let gradient=ctx.createLinearGradient(0,0,0,backdrop.height);
 gradient.addColorStop(0,tint(0x71c4f8,0x866ba0,0x101625));gradient.addColorStop(.68,tint(0xbbe9fc,0xffaa85,0x263859));gradient.addColorStop(1,tint(0xd1f2ff,0xffdaaf,0x445279));
 ctx.fillStyle=gradient;fillSky(0,0,backdrop.width,backdrop.height);
 if(dark>.15){ctx.fillStyle='#fffae2';for(let [x,y,r] of stars){ctx.globalAlpha=dark*r;ctx.fillRect(x,y,1,1)}ctx.globalAlpha=1}
 let shades=[tint(0xb5e0f6,0xd08288,0x2c3855),tint(0xe1f4ff,0xffb58e,0x354563),tint(0xffffff,0xffefcc,0x465475)];
 for(let [x,y,k] of clouds){
 x=Math.floor((x+75+t*.68*k)%630)-75;
 function rect(a,b,w,h,col){ctx.fillStyle=shades[col];ctx.fillRect(Math.round(x+k*a),Math.round(y+k*b),Math.ceil(k*w),Math.ceil(k*h))}
 rect(-43,1,85,6,0);rect(-33,6,62,4,0);rect(-48,0,85,4,1);rect(-31,-7,57,10,1);rect(-16,-13,31,13,1);
 rect(-39,-4,26,5,2);rect(-30,-10,19,9,2);rect(-19,-16,28,13,2);rect(-12,-20,16,8,2);rect(2,-12,17,10,2);rect(17,-7,14,10,2);rect(29,-2,14,5,2);rect(46,3,9,2,1);rect(-58,7,13,2,1)
 }
 paintHorizon(); bg.needsUpdate=true
}
function particles(n,c,a){
 let m=new T.InstancedMesh(unit,new T.MeshBasicMaterial({color:c,transparent:true,opacity:a,depthWrite:false}),n);m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(m);return m
}
let drops=particles(1150,0xc7ebff,.59),vapour=particles(450,0xfffced,.84),trail=[],dust=particles(200,0xd3edff,.66),sprays=[];
const seeds=Array.from({length:1150},()=>[rand()*270-135,rand()*104,rand()*190-95]);
function mist(mesh,list){
 mesh.count=min(mesh.instanceMatrix.count,list.length);
 for(let i=0;i<mesh.count;i++){
 let a=list[i],life=(t-a.t)/a.life,k=(1-life**4)*(.5+life*2.5)*a.k;
 tmp.position.set(a.x+wx*life*a.life*.52,a.y+life*2,a.z+wz*life*a.life*.5);tmp.rotation.set(0,a.x,0);tmp.scale.setScalar(k);tmp.updateMatrix();mesh.setMatrixAt(i,tmp.matrix)
 }
 mesh.instanceMatrix.needsUpdate=true
}
function weatherFX(dt){
 drops.visible=rain||W.wx===8;
 if(rain||W.wx===8){
 drops.count=W.wx===3?530:1150;tmp.rotation.set(0,0,wx*.03);tmp.scale.set(.19,2.55,.19);if(W.wx===8)tmp.scale.setScalar(.54);
 seeds.forEach(([x,y,z],i)=>{let a=(y+(W.wx===8?6:32)*t)%104;tmp.position.set(x+wx*a/32,104-a,z+wz*a/32);tmp.updateMatrix();drops.setMatrixAt(i,tmp.matrix)});drops.instanceMatrix.needsUpdate=true
 }
 for(let p of fleet){
 if(dt&&['Loop','Roll','Display','Climb out'].includes(p.state)&&p.i===2&&p.age<10){
 let a=trail.at(-1);let b={x:p.x-5*cos(p.h)*cos(p.pitch),y:p.y+3-5*sin(p.pitch),z:p.z-5*sin(p.h)*cos(p.pitch),t,life:6,k:1.36};
 if(a&&t-a.t<.4){let steps=Math.ceil(near(a,b)+abs(a.y-b.y));for(let j=1;j<steps;j++)trail.push({...b,x:mix(a.x,b.x,j/steps),y:mix(a.y,b.y,j/steps),z:mix(a.z,b.z,j/steps)})}
 trail.push(b)
 }
 if(dt&&wet>.12&&rolling(p)&&p.gs>3)for(let s of [-1,1])sprays.push({x:p.x-p.d*rand()*3,y:.3,z:R+s*(1.5+rand()*2),life:.48,k:.61*wet,t})
 }
 trail=trail.filter(a=>a.t+6>t);sprays=sprays.filter(a=>a.t+.48>t);mist(vapour,trail);mist(dust,sprays)
}
let quality=0,following=null;
const roam=new V();let az=.43,goal=az,el=.601,zoom=1,width,height,ratio,focus=new V(0,3,0),drawingSize=new T.Vector2();
function resize(){
 width=stage.clientWidth;height=stage.clientHeight;ratio=width/height;
 const {w,h}=artFit(stage,cvs,raw);
 gl.setPixelRatio(raw?min(devicePixelRatio,quality?1:1.65):1);gl.setSize(raw?width:w,raw?height:h,false);gl.getDrawingBufferSize(drawingSize);
 paintSize(w,h);
 low.setSize(w,h);pixels.setSize(w,h);refl.setSize(w,h)
}
function camera(dt){
 let target=(following?new V(following.x,following.y+2,following.z):new V(0,3,0)).add(roam);
 if(ops.camera&&performance.now()/1000>ops.hold)direct(dt);else focus.lerp(target,.19);
 let w=max(226,ratio*(sin(el)*(202*abs(sin(az))+116*abs(cos(az)))+34))*1.044/zoom;
 Object.assign(cam,{left:-w/2,right:w/2,top:w/ratio/2,bottom:-w/ratio/2});
 cam.position.set(sin(az)*cos(el),sin(el),cos(az)*cos(el)).multiplyScalar(380).add(focus);
 cam.lookAt(focus);cam.updateProjectionMatrix();cam.updateMatrixWorld();

}
let lastSky=-1,lensBuffer=null,blurPass=null;
function draw(dt,viewerDt){
 groundLife();cam=iso;mirror=isoMirror;camera(viewerDt);if(t-lastSky>.23||lastSky<0){skyPaint();lastSky=t}
 sky.color.copy(tone(0xe3f3ff,0xffcabd,0x92b5ff));sky.groundColor.copy(tone(0xffdfca,0xe29794,0x7784bb));sky.intensity=mix(1.87,1.09,dark)-.3*dusk;
 sun.intensity=(2.27-1.74*dark-.62*dusk)*(1-wet*.55);sun.color.copy(tone(0xfff6e1,0xff9852,0x80abff));
 worldDraw(dt,viewerDt);banner(viewerDt);
 bulbs.visible=glass.visible=dark+dusk>.2;
 for(let light of bulbs.children)if(light.isLight)light.intensity=(dark+dusk*.58)*218;
 ends[0].visible=bulbs.visible&&dir<0;ends[1].visible=bulbs.visible&&dir>0;
 rabbits.forEach((g,i)=>{g.position.set(-dir*(98-2.1*i),0,R);g.visible=Math.floor(t*9)%7===i});
 beacon.rotation.y=t*3.7;stream(dt);weatherFX(dt);
 marshal.visible=false;
 for(let p of fleet){
 p.g.position.set(p.x,p.y+.15,p.z);p.g.rotation.set(p.bank+(p.show===4?-1:1)*(p.rollPhase||0),-p.h,p.pitch,'YZX');
 let down=!(p.i===1&&![5,6,8].includes(p.type))||p.y<5||['Final','Base','Flare'].includes(p.state);
 let ext=p.gear.userData.open=toward(p.gear.userData.open??+down,+down,dt*.87);
 p.gear.visible=ext>.02;p.gear.scale.y=max(.02,ext);p.gear.position.y=1.48*(1-ext);p.gear.rotation.x=.33*(1-ext);
 if(p.state==='Rollout'&&p.age<1.4)p.g.position.y-=.16*sin(PI*p.age/1.4);
 if(p.type===6&&!p.y&&p.state!=='Rotate')p.g.rotation.z=.13*clamp(1-speedOf(p)/12);
 p.nav.visible=bulbs.visible;p.flash.visible=p.state!=='Parked'&&(t+p.i*.31)%1.33<.11;
 p.props.forEach((r,j)=>{
  let spin=spool(p,j);
  if(p.i===3)r.rotation[j?'z':'y']+=dt*spin*(j?35:21);
  else r.rotation.x+=dt*spin*(16+(rolling(p)?17*clamp(p.power||0):airborne.has(p.state)?16:4))
 });
 if(p.state==='Taxi in'&&abs(p.x-p.stand)<15){
 marshal.visible=true;marshal.position.set(p.stand,0,-25);arms.forEach((a,j)=>a.rotation.z=(j?1:-1)*(.85+.68*sin(t*6)))
 }}
 uniforms.night.value=dark;wetU.value=wet;
 if(wet>.001){
 // Mirror both eye and target about y=0. The inverted up vector leaves
 // a horizontal reversal, corrected when sampling the puddle texture.
 mirror.copy(cam);mirror.position.y*=-1;mirror.up.set(0,-1,0);mirror.lookAt(look.x,-look.y,look.z);
 lawn.visible=drops.visible=false;gl.setRenderTarget(refl);gl.render(scene,mirror);
 lawn.visible=true;drops.visible=rain
 }
 resU.value.set(raw?drawingSize.x:low.width,raw?drawingSize.y:low.height);
 if(raw&&W.blur){
 let a=drawingSize.x,b=drawingSize.y;
 if(!lensBuffer){
  lensBuffer=new T.WebGLRenderTarget(a,b,{samples:min(4,gl.capabilities.maxSamples),depthTexture:new T.DepthTexture(a,b)});
  blurPass=pass(`uniform sampler2D source,dep;uniform float focal;uniform bool pov;varying vec2 v;
  void main(){
    float d=texture2D(dep,v).r;
    float z=pov?.22/(1.000259-d):1.+849.*d;
    float k=smoothstep(.12,1.,abs(z-focal)/max(pov?10.:65.,pov?focal*.74:20.));
    vec2 px=vec2(3.7*k)/vec2(textureSize(source,0));vec3 c=texture2D(source,v).rgb;
    for(int j=0;j<12;j++){float t=2.39996*float(j);c+=texture2D(source,v+vec2(cos(t),sin(t))*px*sqrt(float(j+1)/12.)).rgb;}
    gl_FragColor=vec4(c/13.,1.);
    #include <colorspace_fragment>
  }`,{source:{value:lensBuffer.texture},dep:{value:lensBuffer.depthTexture},pov:{value:false},focal:{value:380}})
 }
 lensBuffer.setSize(a,b);blurPass.uniforms.focal.value=cam.position.distanceTo(look);blurPass.uniforms.pov.value=cam===pov;
 gl.setRenderTarget(lensBuffer);gl.render(scene,cam);quad.material=blurPass;gl.setRenderTarget(null);gl.render(screen,quadCam)
 }else{gl.setRenderTarget(raw?null:low);gl.render(scene,cam)}
 if(!raw){
 quad.material=grade;gl.setRenderTarget(pixels);gl.render(screen,quadCam);
 quad.material=enlarge;gl.setRenderTarget(null);gl.render(screen,quadCam)
 }}
let priorZoom=1;
function follow(p){if(!p)return;W.selected=p.slot;releaseDirector();
 if(!following)priorZoom=zoom;
 following=following===p?null:p;
 zoom=following?max(1.65,priorZoom):priorZoom;
 $('stopFollow').hidden=!following;
 $('stopFollow').textContent=following?'Following '+following.name+' ×':'';
 home.forEach(a=>$('follow'+a.i).setAttribute('aria-pressed',following===a))
}
$('stopFollow').onclick=()=>follow(following);
for(let p of fleet){
 if(p.slot>=4)continue;let btn=$('s'+p.i).parentElement,line=document.createElement('div'),track=document.createElement('button');
 track.id='follow'+p.i;track.title='Follow '+p.name;track.ariaLabel=track.title;
 track.innerHTML=icon('follow',16);track.onclick=()=>follow(p);
 btn.replaceWith(line);line.append(btn,track);line.className='flight'
}
// Stereo field recording model. Two in-file sound atlases hold dry engine
// components and synthesized VHF speech. No live microphone or speech API.
const tapes={"sfx":{"idle0":[0.125,5.32],"open0":[5.695,5.32],"start0":[11.265,4.5],"idle1":[16.015,5.32],"open1":[21.585,5.32],"start1":[27.155,4.5],"idle2":[31.905,5.32],"open2":[37.475,5.32],"start2":[43.045,4.5],"rotor":[47.795,6.52],"turbine":[54.565,5.17],"start3":[59.985,7.5],"tire0":[67.735,1.43],"rattle0":[69.415,6.07],"rain0":[75.735,10.45],"tire1":[86.435,1.43],"rattle1":[88.115,6.07],"rain1":[94.435,11.31],"bird0":[105.995,2.65],"latch":[108.895,2.0],"bird1":[111.145,2.65],"gear":[114.045,2.0],"bird2":[116.295,2.65],"van":[119.195,5.52],"wind0":[124.965,8.45],"wind1":[133.665,9.45],"wake":[143.365,5.82]},"atc":{"0":[0.125,2.71075],"1":[3.08575,4.2615],"2":[7.59725,2.6358125],"3":[10.4830625,2.16325],"4":[12.8963125,2.6453125],"5":[15.791625,1.82225],"6":[17.863875,2.17125],"7":[20.285125,2.4048125],"8":[22.9399375,1.9903125],"9":[25.18025,2.536125],"10":[27.966375,2.1985],"11":[30.414875,2.6143125],"12":[33.2791875,2.24575],"13":[35.7749375,2.7540625],"14":[38.779,2.0689375],"15":[41.0979375,2.727375],"16":[44.0753125,1.92025],"17":[46.2455625,2.1065625],"18":[48.602125,2.3470625],"19":[51.1991875,2.0816875],"20":[53.530875,2.4340625],"21":[56.2149375,2.266125],"22":[58.7310625,2.958375],"23":[61.9394375,2.0689375],"24":[64.258375,2.9375],"25":[67.445875,1.7761875],"26":[69.4720625,1.9874375],"27":[71.7095,2.323125],"28":[74.282625,2.2174375],"29":[76.7500625,2.39125],"30":[79.3913125,2.369625],"31":[82.0109375,2.5620625],"32":[84.823,2.8174375],"33":[87.8904375,4.3814375],"34":[92.521875,2.765125],"35":[95.537,2.3714375],"36":[98.1584375,2.8469375],"37":[101.255375,1.9621875],"38":[103.4675625,2.38875],"39":[106.1063125,2.59975],"40":[108.9560625,2.0603125],"41":[111.266375,2.8125],"42":[114.328875,2.257375],"43":[116.83625,2.8526875],"44":[119.9389375,2.3384375],"45":[122.527375,2.9018125],"46":[125.6791875,2.2420625],"47":[128.17125,2.827375],"48":[131.248625,1.98675],"49":[133.485375,2.3174375],"50":[136.0528125,2.419875],"51":[138.7226875,2.2566875],"52":[141.229375,2.583375],"53":[144.06275,2.416875],"54":[146.729625,3.041375],"55":[150.021,2.2089375],"56":[152.4799375,3.041125],"57":[155.7710625,1.9628125],"58":[157.983875,2.159125],"59":[160.393,2.538125],"60":[163.181125,2.341375],"61":[165.7725,2.5183125],"62":[168.5408125,2.5010625],"63":[171.291875,2.711375],"64":[174.25325,2.29625],"65":[176.7995,1.24125],"66":[178.29075,2.111125],"67":[180.651875,2.0238125],"68":[182.9256875,2.5643125],"69":[185.74,2.2545],"70":[188.2445,1.6239375],"71":[190.1184375,2.601125],"72":[192.9695625,1.3784375],"73":[194.598,2.02875],"74":[196.87675,2.1],"75":[199.22675,2.6340625],"76":[202.1108125,2.0791875],"77":[204.44,1.640125],"78":[206.330125,2.31675],"79":[208.896875,1.4590625],"80":[210.6059375,2.007375],"81":[212.8633125,2.2475],"82":[215.3608125,2.7840625],"83":[218.394875,2.156625],"84":[220.8015,1.4956875],"85":[222.5471875,2.8084375],"86":[225.605625,1.5128125],"87":[227.3684375,2.8555],"88":[230.4739375,2.2668125],"89":[232.99075,2.196],"90":[235.43675,2.171],"91":[237.85775,2.5983125],"92":[240.7060625,1.4083125],"93":[242.364375,1.8094375],"94":[244.4238125,2.169625],"95":[246.8434375,2.481625],"96":[249.5750625,2.107],"97":[251.9320625,1.152875],"98":[253.3349375,1.573125],"99":[255.1580625,1.619375],"100":[257.0274375,1.96025],"101":[259.2376875,2.3049375],"102":[261.792625,2.312875],"103":[264.3555,2.48925],"104":[267.09475,2.517],"105":[269.86175,2.03025],"106":[272.142,2.544375],"107":[274.936375,1.734375],"108":[276.92075,2.1025625],"109":[279.2733125,1.785],"110":[281.3083125,1.699],"111":[283.2573125,2.32975],"112":[285.8370625,2.1384375],"113":[288.2255,1.4514375],"114":[289.9269375,2.3195625],"115":[292.4965,2.1364375],"116":[294.8829375,2.5400625],"117":[297.673,2.8200625],"118":[300.7430625,2.4878125],"119":[303.480875,2.4789375],"120":[306.2098125,2.4891875],"121":[308.949,2.2608125],"122":[311.4598125,2.7833125],"123":[314.493125,3.0035625],"124":[317.7466875,2.551625],"125":[320.5483125,2.7421875],"126":[323.5405,2.10775],"127":[325.89825,2.4211875],"128":[328.5694375,1.7990625],"129":[330.6185,2.120875],"130":[332.989375,1.79575],"131":[335.035125,1.8085],"132":[337.093625,2.42325],"133":[339.766875,2.2020625],"134":[342.2189375,1.5525],"135":[344.0214375,2.3204375],"136":[346.591875,2.112375],"137":[348.95425,2.4340625],"138":[351.6383125,2.5955],"139":[354.4838125,2.58425],"140":[357.3180625,2.378375],"141":[359.9464375,2.223125],"142":[362.4195625,2.4995],"143":[365.1690625,2.66425],"144":[368.0833125,2.7058125],"145":[371.039125,2.016375],"146":[373.3055,2.441875],"147":[375.997375,1.9220625],"148":[378.1694375,1.9881875],"149":[380.407625,1.7190625],"150":[382.3766875,1.7265],"151":[384.3531875,2.548125],"152":[387.1513125,2.366375],"153":[389.7676875,1.459125],"154":[391.4768125,2.3376875],"155":[394.0645,2.091125],"156":[396.405625,2.460375],"157":[399.116,2.66375],"158":[402.02975,2.709125],"159":[404.988875,2.41575],"160":[407.654625,2.21575],"161":[410.120375,2.628],"162":[412.998375,2.758875],"163":[416.00725,2.7303125],"164":[418.9875625,2.737],"165":[421.9745625,3.0524375],"166":[425.277,1.9970625],"167":[427.5240625,1.76275],"168":[429.5368125,2.571],"169":[432.3578125,2.6900625],"170":[435.297875,3.3131875],"171":[438.8610625,2.87525],"172":[441.9863125,3.0950625],"173":[445.331375,2.816375],"174":[448.39775,2.09225],"175":[450.74,2.584125],"176":[453.574125,2.825],"177":[456.649125,2.7874375],"178":[459.6865625,2.9876875],"179":[462.92425,2.0304375],"180":[465.2046875,2.5719375],"181":[468.026625,2.50475]},"calls":{"4|Crosswind open. Runway 27 in use.":["0",0],"4|Wind change. Runway 27 active. Rejoin downwind.":["1",4],"4|Sparrow, taxi to runway 27.":["2",2],"0|Holding short runway 27.":["3",2],"4|Sparrow, cleared for takeoff runway 27.":["4",4],"0|Rolling on 27.":["5",1],"0|Turning base runway 27.":["6",1],"0|Final 27, full stop.":["7",2],"4|Sparrow, runway 27, cleared to land.":["8",4],"0|Final 27, low pass.":["9",2],"4|Sparrow, runway 27, cleared for the pass.":["10",4],"0|Final 27, touch and go.":["11",2],"4|Sparrow, runway 27, cleared touch and go.":["12",4],"4|Kestrel, taxi to runway 27.":["13",2],"1|Holding short runway 27.":["14",2],"4|Kestrel, cleared for takeoff runway 27.":["15",4],"1|Rolling on 27.":["16",1],"1|Turning base runway 27.":["17",1],"1|Final 27, full stop.":["18",2],"4|Kestrel, runway 27, cleared to land.":["19",4],"1|Final 27, low pass.":["20",2],"4|Kestrel, runway 27, cleared for the pass.":["21",4],"4|Bumblebee, taxi to runway 27.":["22",2],"2|Holding short runway 27.":["23",2],"4|Bumblebee, cleared for takeoff runway 27.":["24",4],"2|Rolling on 27.":["25",1],"2|Turning base runway 27.":["26",1],"2|Final 27, full stop.":["27",2],"4|Bumblebee, runway 27, cleared to land.":["28",4],"2|Final 27, low pass.":["29",2],"4|Bumblebee, runway 27, cleared for the pass.":["30",4],"2|Final 27, display pass.":["31",2],"4|Crosswind open. Runway 09 in use.":["32",0],"4|Wind change. Runway 09 active. Rejoin downwind.":["33",4],"4|Sparrow, taxi to runway 09.":["34",2],"0|Holding short runway 09.":["35",2],"4|Sparrow, cleared for takeoff runway 09.":["36",4],"0|Rolling on 09.":["37",1],"0|Turning base runway 09.":["38",1],"0|Final 09, full stop.":["39",2],"4|Sparrow, runway 09, cleared to land.":["40",4],"0|Final 09, low pass.":["41",2],"4|Sparrow, runway 09, cleared for the pass.":["42",4],"0|Final 09, touch and go.":["43",2],"4|Sparrow, runway 09, cleared touch and go.":["44",4],"4|Kestrel, taxi to runway 09.":["45",2],"1|Holding short runway 09.":["46",2],"4|Kestrel, cleared for takeoff runway 09.":["47",4],"1|Rolling on 09.":["48",1],"1|Turning base runway 09.":["49",1],"1|Final 09, full stop.":["50",2],"4|Kestrel, runway 09, cleared to land.":["51",4],"1|Final 09, low pass.":["52",2],"4|Kestrel, runway 09, cleared for the pass.":["53",4],"4|Bumblebee, taxi to runway 09.":["54",2],"2|Holding short runway 09.":["55",2],"4|Bumblebee, cleared for takeoff runway 09.":["56",4],"2|Rolling on 09.":["57",1],"2|Turning base runway 09.":["58",1],"2|Final 09, full stop.":["59",2],"4|Bumblebee, runway 09, cleared to land.":["60",4],"2|Final 09, low pass.":["61",2],"4|Bumblebee, runway 09, cleared for the pass.":["62",4],"2|Final 09, display pass.":["63",2],"0|Preparing for departure.":["64",2],"4|Sparrow, stand by.":["65",1],"0|Request low pass.":["66",2],"4|Sparrow, pass approved when clear.":["67",3],"4|Sparrow, vacate and taxi to A1.":["68",3],"0|On stand A1.":["69",1],"0|Going around, runway occupied.":["70",5],"0|Going around, unstable approach.":["70",5],"0|Going around, runway change.":["70",5],"0|Going around, long flare.":["70",5],"0|Going around, missed approach.":["70",5],"1|Three passengers and bags for A2.":["71",2],"4|Kestrel, stand by.":["72",1],"1|Request low pass.":["73",2],"4|Kestrel, pass approved when clear.":["74",3],"4|Kestrel, vacate and taxi to A2.":["75",3],"1|On stand A2.":["76",1],"1|Going around, runway occupied.":["77",5],"1|Going around, unstable approach.":["77",5],"1|Going around, runway change.":["77",5],"1|Going around, long flare.":["77",5],"1|Going around, missed approach.":["77",5],"2|Preparing for departure.":["78",2],"4|Bumblebee, stand by.":["79",1],"2|Request low pass.":["80",2],"4|Bumblebee, pass approved when clear.":["81",3],"4|Bumblebee, vacate and taxi to A3.":["82",3],"2|On stand A3.":["83",1],"2|Going around, runway occupied.":["84",5],"2|Going around, unstable approach.":["84",5],"2|Going around, runway change.":["84",5],"2|Going around, long flare.":["84",5],"2|Going around, missed approach.":["84",5],"3|Preparing for departure.":["85",2],"4|Rotor 5, stand by.":["86",1],"3|Request low pass.":["87",2],"4|Rotor 5, pass approved when clear.":["88",3],"1|Leaving the zone to the east.":["89",1],"1|Leaving the zone to the west.":["90",1],"1|Inbound for full stop.":["91",2],"2|Smoke on.":["92",1],"2|Smoke off, rejoining.":["93",1],"3|On stand at the pad.":["94",1],"4|Rotor 5, cleared from the pad.":["95",3],"4|Rotor 5, cleared to land.":["96",3],"4|Variable wind.":["97",1],"4|Westerly wind.":["98",1],"4|Easterly wind.":["99",1],"4|Loading bags for Kestrel.":["100",0],"4|Fuel truck alongside Sparrow.":["101",0],"4|Fuel truck alongside Kestrel.":["102",0],"4|Fuel truck alongside Bumblebee.":["103",0],"4|Fuel truck alongside Rotor 5.":["104",0],"0|Ready for start.":["105",1],"0|Shutting down.":["106",1],"4|Sparrow, stand by for traffic.":["107",2],"0|Request taxi.":["108",2],"0|Runway clear.":["109",2],"0|Holding position.":["110",2],"4|Sparrow, hold short. Traffic on final.":["111",3],"4|Sparrow, number two. Extend downwind.":["112",3],"0|Extending downwind.":["113",2],"0|Cleared for takeoff 27.":["114",3],"0|Cleared to land 27.":["115",3],"0|Taxi 27, hold short.":["116",2],"0|Downwind 27.":["117",1],"4|Sparrow, join downwind 27.":["118",2],"0|Cleared for the option 27.":["119",3],"0|Cleared for takeoff 09.":["120",3],"0|Cleared to land 09.":["121",3],"0|Taxi 09, hold short.":["122",2],"0|Downwind 09.":["123",1],"4|Sparrow, join downwind 09.":["124",2],"0|Cleared for the option 09.":["125",3],"1|Ready for start.":["126",1],"1|Shutting down.":["127",1],"4|Kestrel, stand by for traffic.":["128",2],"1|Request taxi.":["129",2],"1|Runway clear.":["130",2],"1|Holding position.":["131",2],"4|Kestrel, hold short. Traffic on final.":["132",3],"4|Kestrel, number two. Extend downwind.":["133",3],"1|Extending downwind.":["134",2],"1|Cleared for takeoff 27.":["135",3],"1|Cleared to land 27.":["136",3],"1|Taxi 27, hold short.":["137",2],"1|Downwind 27.":["138",1],"4|Kestrel, join downwind 27.":["139",2],"1|Cleared for takeoff 09.":["140",3],"1|Cleared to land 09.":["141",3],"1|Taxi 09, hold short.":["142",2],"1|Downwind 09.":["143",1],"4|Kestrel, join downwind 09.":["144",2],"2|Ready for start.":["145",1],"2|Shutting down.":["146",1],"4|Bumblebee, stand by for traffic.":["147",2],"2|Request taxi.":["148",2],"2|Runway clear.":["149",2],"2|Holding position.":["150",2],"4|Bumblebee, hold short. Traffic on final.":["151",3],"4|Bumblebee, number two. Extend downwind.":["152",3],"2|Extending downwind.":["153",2],"2|Cleared for takeoff 27.":["154",3],"2|Cleared to land 27.":["155",3],"2|Taxi 27, hold short.":["156",2],"2|Downwind 27.":["157",1],"4|Bumblebee, join downwind 27.":["158",2],"2|Cleared for takeoff 09.":["159",3],"2|Cleared to land 09.":["160",3],"2|Taxi 09, hold short.":["161",2],"2|Downwind 09.":["162",1],"4|Bumblebee, join downwind 09.":["163",2],"3|Ready for start.":["164",1],"3|Shutting down.":["165",1],"4|Rotor 5, stand by for traffic.":["166",2],"0|Staying in the pattern.":["167",1],"1|Cabin secure.":["168",2],"1|Leaving cruise.":["169",2],"2|Display complete.":["170",2],"2|Cancelling display.":["171",3],"3|Request departure from the pad.":["172",2],"3|Returning to the pad.":["173",2],"3|Pad in sight.":["174",1],"3|Departing to the south.":["175",1],"3|Starting patrol.":["176",1],"3|Sightseeing flight.":["177",1],"4|Showers over the field.":["178",2],"4|Shower passing.":["179",1],"4|Bags delivered to A2.":["180",0],"4|Collecting bags at A2.":["181",0]}};
tapes.voices={"Heron|Holding short runway 27.": [0.125, 2.14675, 3], "Heron|Turning base runway 27.": [2.52175, 1.915625, 3], "Heron|Taxi 27, hold short.": [4.687375, 2.0171875, 3], "Heron|Rolling on 27.": [6.9545625, 1.50125, 3], "Heron|Downwind 27.": [8.7058125, 1.475, 3], "Heron|Cleared for takeoff 27.": [10.4308125, 1.7883125, 3], "Heron|Cleared to land 27.": [12.469125, 1.6271875, 3], "Heron|Final 27, full stop.": [14.3463125, 2.1445625, 3], "Heron|Final 27, low pass.": [16.740875, 2.16725, 2], "Tower|Heron, taxi to runway 27.": [19.158125, 2.0254375, 3], "Tower|Heron, cleared for takeoff runway 27.": [21.4335625, 2.4591875, 4], "Tower|Heron, runway 27, cleared to land.": [24.14275, 2.3655625, 4], "Tower|Heron, join downwind 27.": [26.7583125, 1.99, 3], "Tower|Heron, runway 27, cleared for the pass.": [28.9983125, 2.52725, 4], "Heron|Holding short runway 09.": [31.7755625, 2.305625, 3], "Heron|Turning base runway 09.": [34.3311875, 2.1346875, 3], "Heron|Taxi 09, hold short.": [36.715875, 2.1894375, 3], "Heron|Rolling on 09.": [39.1553125, 1.691, 3], "Heron|Downwind 09.": [41.0963125, 1.64325, 3], "Heron|Cleared for takeoff 09.": [42.9895625, 2.096, 3], "Heron|Cleared to land 09.": [45.3355625, 1.7715, 3], "Heron|Final 09, full stop.": [47.3570625, 2.2561875, 3], "Heron|Final 09, low pass.": [49.86325, 2.273125, 2], "Tower|Heron, taxi to runway 09.": [52.386375, 2.139125, 3], "Tower|Heron, cleared for takeoff runway 09.": [54.7755, 2.6450625, 4], "Tower|Heron, runway 09, cleared to land.": [57.6705625, 2.555875, 4], "Tower|Heron, join downwind 09.": [60.4764375, 2.0100625, 3], "Tower|Heron, runway 09, cleared for the pass.": [62.7365, 2.7181875, 4], "Tower|Heron, hold short. Traffic on final.": [65.7046875, 2.3108125, 3], "Tower|Heron, stand by for traffic.": [68.2655, 1.6364375, 3], "Tower|Heron, number two. Extend downwind.": [70.1519375, 2.367, 3], "Tower|Heron, vacate and taxi to A4.": [72.7689375, 2.2354375, 3], "Tower|Heron, pass approved when clear.": [75.254375, 1.7504375, 3], "Tower|Heron, stand by.": [77.2548125, 1.148125, 3], "Heron|On stand A4.": [78.6529375, 1.5616875, 2], "Heron|Ready for start.": [80.464625, 1.415, 2], "Heron|Request taxi.": [82.129625, 1.7199375, 2], "Heron|Runway clear.": [84.0995625, 1.0370625, 2], "Heron|Shutting down.": [85.386625, 0.9993125, 2], "Heron|Inbound for full stop.": [86.6359375, 2.090375, 2], "Heron|Holding position.": [88.9763125, 1.3345625, 2], "Heron|Extending downwind.": [90.560875, 1.31325, 2], "Heron|Request low pass.": [92.124125, 1.9911875, 2], "Heron|Preparing for departure.": [94.3653125, 1.7655, 2], "Heron|Touchdown.": [96.3808125, 1.0374375, 2], "Heron|Request inbound clearance.": [97.66825, 2.3989375, 2], "Heron|Leaving the zone to the east.": [100.3171875, 1.5430625, 2], "Heron|Leaving the zone to the west.": [102.11025, 1.6475625, 2], "Heron|Going around, runway occupied.": [104.0078125, 2.3605625, 5], "Heron|Going around, unstable approach.": [106.618375, 2.2808125, 5], "Heron|Going around, runway change.": [109.1491875, 2.098625, 5], "Heron|Going around, long flare.": [111.4978125, 1.7308125, 5], "Heron|Going around, missed approach.": [113.478625, 1.8629375, 5], "Heron|Going around, tower instruction.": [115.5915625, 2.247625, 5], "Tower|Fuel truck alongside Heron.": [118.0891875, 1.630125, 2], "Mule|Holding short runway 27.": [119.9693125, 1.826625, 3], "Mule|Turning base runway 27.": [122.0459375, 1.7594375, 3], "Mule|Taxi 27, hold short.": [124.055375, 2.01625, 3], "Mule|Rolling on 27.": [126.321625, 1.2060625, 3], "Mule|Downwind 27.": [127.7776875, 1.3105, 3], "Mule|Cleared for takeoff 27.": [129.3381875, 1.6873125, 3], "Mule|Cleared to land 27.": [131.2755, 1.434625, 3], "Mule|Final 27, full stop.": [132.960125, 1.924, 3], "Mule|Final 27, low pass.": [135.134125, 1.8881875, 2], "Tower|Mule, taxi to runway 27.": [137.2723125, 2.1761875, 3], "Tower|Mule, cleared for takeoff runway 27.": [139.6985, 2.52975, 4], "Tower|Mule, runway 27, cleared to land.": [142.47825, 2.5006875, 4], "Tower|Mule, join downwind 27.": [145.2289375, 2.172625, 3], "Tower|Mule, runway 27, cleared for the pass.": [147.6515625, 2.6578125, 4], "Mule|Holding short runway 09.": [150.559375, 1.7815625, 3], "Mule|Turning base runway 09.": [152.5909375, 1.7259375, 3], "Mule|Taxi 09, hold short.": [154.566875, 2.2285, 3], "Mule|Rolling on 09.": [157.045375, 1.3285625, 3], "Mule|Downwind 09.": [158.6239375, 1.2865625, 3], "Mule|Cleared for takeoff 09.": [160.1605, 1.7951875, 3], "Mule|Cleared to land 09.": [162.2056875, 1.4311875, 3], "Mule|Final 09, full stop.": [163.886875, 2.10675, 3], "Mule|Final 09, low pass.": [166.243625, 2.136375, 2], "Tower|Mule, taxi to runway 09.": [168.63, 2.30525, 3], "Tower|Mule, cleared for takeoff runway 09.": [171.18525, 2.733, 4], "Tower|Mule, runway 09, cleared to land.": [174.16825, 2.6655625, 4], "Tower|Mule, join downwind 09.": [177.0838125, 2.2165625, 3], "Tower|Mule, runway 09, cleared for the pass.": [179.550375, 2.8409375, 4], "Tower|Mule, hold short. Traffic on final.": [182.6413125, 2.369875, 3], "Tower|Mule, stand by for traffic.": [185.2611875, 1.789125, 3], "Tower|Mule, number two. Extend downwind.": [187.3003125, 2.488, 3], "Tower|Mule, vacate and taxi to A4.": [190.0383125, 2.3953125, 3], "Tower|Mule, pass approved when clear.": [192.683625, 1.8551875, 3], "Tower|Mule, stand by.": [194.7888125, 1.24825, 3], "Mule|On stand A4.": [196.2870625, 1.5133125, 2], "Mule|Ready for start.": [198.050375, 1.1249375, 2], "Mule|Request taxi.": [199.4253125, 1.483375, 2], "Mule|Runway clear.": [201.1586875, 0.9646875, 2], "Mule|Shutting down.": [202.373375, 0.9124375, 2], "Mule|Inbound for full stop.": [203.5358125, 1.895, 2], "Mule|Holding position.": [205.6808125, 1.01425, 2], "Mule|Extending downwind.": [206.9450625, 1.355625, 2], "Mule|Request low pass.": [208.5506875, 1.656375, 2], "Mule|Preparing for departure.": [210.4570625, 1.35325, 2], "Mule|Touchdown.": [212.0603125, 0.6889375, 2], "Mule|Request inbound clearance.": [212.99925, 1.968375, 2], "Mule|Leaving the zone to the east.": [215.217625, 1.56675, 2], "Mule|Leaving the zone to the west.": [217.034375, 1.6059375, 2], "Mule|Going around, runway occupied.": [218.8903125, 2.103875, 5], "Mule|Going around, unstable approach.": [221.2441875, 1.908625, 5], "Mule|Going around, runway change.": [223.4028125, 1.9105, 5], "Mule|Going around, long flare.": [225.5633125, 1.7413125, 5], "Mule|Going around, missed approach.": [227.554625, 1.8253125, 5], "Mule|Going around, tower instruction.": [229.6299375, 1.831875, 5], "Tower|Fuel truck alongside Mule.": [231.7118125, 1.7894375, 2], "Badger|Holding short runway 27.": [233.75125, 1.7184375, 3], "Badger|Turning base runway 27.": [235.7196875, 1.6388125, 3], "Badger|Taxi 27, hold short.": [237.6085, 2.0230625, 3], "Badger|Rolling on 27.": [239.8815625, 1.194125, 3], "Badger|Downwind 27.": [241.3256875, 1.101875, 3], "Badger|Cleared for takeoff 27.": [242.6775625, 1.5913125, 3], "Badger|Cleared to land 27.": [244.518875, 1.29475, 3], "Badger|Final 27, full stop.": [246.063625, 1.8536875, 3], "Badger|Final 27, low pass.": [248.1673125, 2.0071875, 2], "Tower|Badger, taxi to runway 27.": [250.4245, 2.249875, 3], "Tower|Badger, cleared for takeoff runway 27.": [252.924375, 2.6704375, 4], "Tower|Badger, runway 27, cleared to land.": [255.8448125, 2.66475, 4], "Tower|Badger, join downwind 27.": [258.7595625, 2.27675, 3], "Tower|Badger, runway 27, cleared for the pass.": [261.2863125, 2.8075625, 4], "Badger|Holding short runway 09.": [264.343875, 1.85925, 3], "Badger|Turning base runway 09.": [266.453125, 1.7806875, 3], "Badger|Taxi 09, hold short.": [268.4838125, 2.1280625, 3], "Badger|Rolling on 09.": [270.861875, 1.3884375, 3], "Badger|Downwind 09.": [272.5003125, 1.2620625, 3], "Badger|Cleared for takeoff 09.": [274.012375, 1.7313125, 3], "Badger|Cleared to land 09.": [275.9936875, 1.4644375, 3], "Badger|Final 09, full stop.": [277.708125, 1.9448125, 3], "Badger|Final 09, low pass.": [279.9029375, 2.1081875, 2], "Tower|Badger, taxi to runway 09.": [282.261125, 2.374625, 3], "Tower|Badger, cleared for takeoff runway 09.": [284.88575, 2.874125, 4], "Tower|Badger, runway 09, cleared to land.": [288.009875, 2.814, 4], "Tower|Badger, join downwind 09.": [291.073875, 2.29325, 3], "Tower|Badger, runway 09, cleared for the pass.": [293.617125, 2.990875, 4], "Tower|Badger, hold short. Traffic on final.": [296.858, 2.498625, 3], "Tower|Badger, stand by for traffic.": [299.606625, 1.7953125, 3], "Tower|Badger, number two. Extend downwind.": [301.6519375, 2.6778125, 3], "Tower|Badger, vacate and taxi to A4.": [304.57975, 2.48175, 3], "Tower|Badger, pass approved when clear.": [307.3115, 2.0358125, 3], "Tower|Badger, stand by.": [309.5973125, 1.2991875, 3], "Badger|On stand A4.": [311.1465, 1.252625, 2], "Badger|Ready for start.": [312.649125, 0.9691875, 2], "Badger|Request taxi.": [313.8683125, 1.72525, 2], "Badger|Runway clear.": [315.8435625, 0.94875, 2], "Badger|Shutting down.": [317.0423125, 0.7244375, 2], "Badger|Inbound for full stop.": [318.01675, 1.885625, 2], "Badger|Holding position.": [320.152375, 1.0345, 2], "Badger|Extending downwind.": [321.436875, 1.19075, 2], "Badger|Request low pass.": [322.877625, 1.986, 2], "Badger|Preparing for departure.": [325.113625, 1.4714375, 2], "Badger|Touchdown.": [326.8350625, 0.69325, 2], "Badger|Request inbound clearance.": [327.7783125, 2.196125, 2], "Badger|Leaving the zone to the east.": [330.2244375, 1.4561875, 2], "Badger|Leaving the zone to the west.": [331.930625, 1.353375, 2], "Badger|Going around, runway occupied.": [333.534, 2.134625, 5], "Badger|Going around, unstable approach.": [335.918625, 2.0655, 5], "Badger|Going around, runway change.": [338.234125, 2.1459375, 5], "Badger|Going around, long flare.": [340.6300625, 1.685125, 5], "Badger|Going around, missed approach.": [342.5651875, 1.7535625, 5], "Badger|Going around, tower instruction.": [344.56875, 2.1359375, 5], "Tower|Fuel truck alongside Badger.": [346.9546875, 1.7485625, 2], "Swift|Holding short runway 27.": [348.95325, 1.8768125, 3], "Swift|Turning base runway 27.": [351.0800625, 1.691875, 3], "Swift|Taxi 27, hold short.": [353.0219375, 1.833875, 3], "Swift|Rolling on 27.": [355.1058125, 1.3089375, 3], "Swift|Downwind 27.": [356.66475, 1.334625, 3], "Swift|Cleared for takeoff 27.": [358.249375, 1.6455, 3], "Swift|Cleared to land 27.": [360.144875, 1.527125, 3], "Swift|Final 27, full stop.": [361.922, 1.7246875, 3], "Swift|Final 27, low pass.": [363.8966875, 1.7569375, 2], "Tower|Swift, taxi to runway 27.": [365.903625, 2.1389375, 3], "Tower|Swift, cleared for takeoff runway 27.": [368.2925625, 2.515375, 4], "Tower|Swift, runway 27, cleared to land.": [371.0579375, 2.4605, 4], "Tower|Swift, join downwind 27.": [373.7684375, 2.1658125, 3], "Tower|Swift, runway 27, cleared for the pass.": [376.18425, 2.642375, 4], "Swift|Holding short runway 09.": [379.076625, 2.0538125, 3], "Swift|Turning base runway 09.": [381.3804375, 1.844125, 3], "Swift|Taxi 09, hold short.": [383.4745625, 1.9840625, 3], "Swift|Rolling on 09.": [385.708625, 1.315875, 3], "Swift|Downwind 09.": [387.2745, 1.2645, 3], "Swift|Cleared for takeoff 09.": [388.789, 1.652625, 3], "Swift|Cleared to land 09.": [390.691625, 1.465375, 3], "Swift|Final 09, full stop.": [392.407, 1.908125, 3], "Swift|Final 09, low pass.": [394.565125, 2.048625, 2], "Tower|Swift, taxi to runway 09.": [396.86375, 2.2671875, 3], "Tower|Swift, cleared for takeoff runway 09.": [399.3809375, 2.7218125, 4], "Tower|Swift, runway 09, cleared to land.": [402.35275, 2.6551875, 4], "Tower|Swift, join downwind 09.": [405.2579375, 2.1919375, 3], "Tower|Swift, runway 09, cleared for the pass.": [407.699875, 2.826875, 4], "Tower|Swift, hold short. Traffic on final.": [410.77675, 2.357375, 3], "Tower|Swift, stand by for traffic.": [413.384125, 1.7654375, 3], "Tower|Swift, number two. Extend downwind.": [415.3995625, 2.4739375, 3], "Tower|Swift, vacate and taxi to A4.": [418.1235, 2.3885, 3], "Tower|Swift, pass approved when clear.": [420.762, 1.8375625, 3], "Tower|Swift, stand by.": [422.8495625, 1.226625, 3], "Swift|On stand A4.": [424.3261875, 1.31725, 2], "Swift|Ready for start.": [425.8934375, 1.09525, 2], "Swift|Request taxi.": [427.2386875, 1.581125, 2], "Swift|Runway clear.": [429.0698125, 1.048625, 2], "Swift|Shutting down.": [430.3684375, 1.037375, 2], "Swift|Inbound for full stop.": [431.6558125, 2.0326875, 2], "Swift|Holding position.": [433.9385, 1.310125, 2], "Swift|Extending downwind.": [435.498625, 1.3554375, 2], "Swift|Request low pass.": [437.1040625, 1.659375, 2], "Swift|Preparing for departure.": [439.0134375, 1.4833125, 2], "Swift|Touchdown.": [440.74675, 0.8439375, 2], "Swift|Request inbound clearance.": [441.8406875, 2.0861875, 2], "Swift|Leaving the zone to the east.": [444.176875, 1.4081875, 2], "Swift|Leaving the zone to the west.": [445.8350625, 1.49875, 2], "Swift|Going around, runway occupied.": [447.5838125, 2.286375, 5], "Swift|Going around, unstable approach.": [450.1201875, 2.3799375, 5], "Swift|Going around, runway change.": [452.750125, 2.126875, 5], "Swift|Going around, long flare.": [455.127, 1.7898125, 5], "Swift|Going around, missed approach.": [457.1668125, 2.0258125, 5], "Swift|Going around, tower instruction.": [459.442625, 2.25375, 5], "Tower|Fuel truck alongside Swift.": [461.946375, 1.734625, 2], "Dragonfly|Holding short runway 27.": [463.931, 2.14675, 3], "Dragonfly|Turning base runway 27.": [466.32775, 1.915625, 3], "Dragonfly|Taxi 27, hold short.": [468.493375, 2.0171875, 3], "Dragonfly|Rolling on 27.": [470.7605625, 1.50125, 3], "Dragonfly|Downwind 27.": [472.5118125, 1.475, 3], "Dragonfly|Cleared for takeoff 27.": [474.2368125, 1.7883125, 3], "Dragonfly|Cleared to land 27.": [476.275125, 1.6271875, 3], "Dragonfly|Final 27, full stop.": [478.1523125, 2.1445625, 3], "Dragonfly|Final 27, low pass.": [480.546875, 2.16725, 2], "Tower|Dragonfly, taxi to runway 27.": [482.964125, 2.71725, 3], "Tower|Dragonfly, cleared for takeoff runway 27.": [485.931375, 3.10325, 4], "Tower|Dragonfly, runway 27, cleared to land.": [489.284625, 3.0818125, 4], "Tower|Dragonfly, join downwind 27.": [492.6164375, 2.7165625, 3], "Tower|Dragonfly, runway 27, cleared for the pass.": [495.583, 3.2358125, 4], "Dragonfly|Holding short runway 09.": [499.0688125, 2.305625, 3], "Dragonfly|Turning base runway 09.": [501.6244375, 2.1346875, 3], "Dragonfly|Taxi 09, hold short.": [504.009125, 2.1894375, 3], "Dragonfly|Rolling on 09.": [506.4485625, 1.691, 3], "Dragonfly|Downwind 09.": [508.3895625, 1.64325, 3], "Dragonfly|Cleared for takeoff 09.": [510.2828125, 2.096, 3], "Dragonfly|Cleared to land 09.": [512.6288125, 1.7715, 3], "Dragonfly|Final 09, full stop.": [514.6503125, 2.2561875, 3], "Dragonfly|Final 09, low pass.": [517.1565, 2.273125, 2], "Tower|Dragonfly, taxi to runway 09.": [519.679625, 2.829375, 3], "Tower|Dragonfly, cleared for takeoff runway 09.": [522.759, 3.3026875, 4], "Tower|Dragonfly, runway 09, cleared to land.": [526.3116875, 3.261625, 4], "Tower|Dragonfly, join downwind 09.": [529.8233125, 2.7316875, 3], "Tower|Dragonfly, runway 09, cleared for the pass.": [532.805, 3.419125, 4], "Tower|Dragonfly, hold short. Traffic on final.": [536.474125, 2.95775, 3], "Tower|Dragonfly, stand by for traffic.": [539.681875, 2.2685625, 3], "Tower|Dragonfly, number two. Extend downwind.": [542.2004375, 3.0755, 3], "Tower|Dragonfly, vacate and taxi to A4.": [545.5259375, 2.88825, 3], "Tower|Dragonfly, pass approved when clear.": [548.6641875, 2.45425, 3], "Tower|Dragonfly, stand by.": [551.3684375, 1.7799375, 3], "Dragonfly|On stand A4.": [553.398375, 1.5616875, 2], "Dragonfly|Ready for start.": [555.2100625, 1.415, 2], "Dragonfly|Request taxi.": [556.8750625, 2.143, 2], "Dragonfly|Runway clear.": [559.2680625, 1.0370625, 2], "Dragonfly|Shutting down.": [560.555125, 0.9993125, 2], "Dragonfly|Inbound for full stop.": [561.8044375, 2.6069375, 2], "Dragonfly|Holding position.": [564.661375, 1.3345625, 2], "Dragonfly|Extending downwind.": [566.2459375, 1.31325, 2], "Dragonfly|Request low pass.": [567.8091875, 2.4045625, 2], "Dragonfly|Preparing for departure.": [570.46375, 1.7655, 2], "Dragonfly|Touchdown.": [572.47925, 1.0374375, 2], "Dragonfly|Request inbound clearance.": [573.7666875, 2.798, 2], "Dragonfly|Leaving the zone to the east.": [576.8146875, 1.5430625, 2], "Dragonfly|Leaving the zone to the west.": [578.60775, 1.6475625, 2], "Dragonfly|Going around, runway occupied.": [580.5053125, 2.3605625, 5], "Dragonfly|Going around, unstable approach.": [583.115875, 2.2808125, 5], "Dragonfly|Going around, runway change.": [585.6466875, 2.098625, 5], "Dragonfly|Going around, long flare.": [587.9953125, 1.7308125, 5], "Dragonfly|Going around, missed approach.": [589.976125, 1.8629375, 5], "Dragonfly|Going around, tower instruction.": [592.0890625, 2.247625, 5], "Tower|Fuel truck alongside Dragonfly.": [594.5866875, 2.2755625, 2], "Medic 1|Request departure from the pad.": [597.11225, 2.53425, 3], "Medic 1|Returning to the pad.": [599.8965, 1.236625, 3], "Medic 1|Pad in sight.": [601.383125, 0.966875, 3], "Medic 1|Patient secure.": [602.6, 1.025625, 3], "Medic 1|On stand at the pad.": [603.875625, 1.3469375, 3], "Medic 1|Request priority.": [605.4725625, 1.8854375, 3], "Medic 1|Medical transfer complete.": [607.608, 1.7223125, 3], "Tower|Medic 1, cleared from the pad.": [609.5803125, 1.9501875, 3], "Tower|Medic 1, cleared to land.": [611.7805, 1.731, 3], "Tower|Medical flight has priority.": [613.7615, 1.77425, 3], "Tower|Runway inspection in progress.": [615.78575, 2.0409375, 3], "Tower|Runway reopened.": [618.0766875, 1.103125, 3], "Tower|Birds on the runway.": [619.4298125, 1.2675, 3], "Tower|Fire drill in progress.": [620.9473125, 1.572625, 3], "Tower|Maintenance team dispatched.": [622.7699375, 1.655, 3], "Tower|Rescue vehicle responding.": [624.6749375, 1.595375, 3], "Tower|Snow clearance in progress.": [626.5203125, 1.6870625, 3], "Tower|Operations suspended.": [628.457375, 1.636, 3], "Tower|Display window open.": [630.343375, 1.3493125, 3], "Tower|Cargo delivered.": [631.9426875, 1.1825625, 3], "Tower|Returning to the stand.": [633.37525, 1.370125, 3], "Tower|Passenger delayed.": [634.995375, 1.1670625, 3], "Tower|Fuel delivery on site.": [636.4124375, 1.614, 3], "Tower|Tow released.": [638.2764375, 0.9258125, 3], "Tower|Expect a delay.": [639.45225, 1.1815, 3], "Tower|Traffic holding for visibility.": [640.88375, 1.83025, 3], "Tower|Diverting to Pinehaven.": [642.964, 1.3404375, 3], "Tower|Expect wake turbulence.": [644.5544375, 1.4463125, 3], "Tower|Check complete.": [646.25075, 0.879, 3], "Tower|Field closed for maintenance.": [647.37975, 1.6248125, 3], "Tower|Ambulance at the pad.": [649.2545625, 1.34225, 3], "Tower|Cargo loading.": [650.8468125, 1.0259375, 3], "Tower|Visibility improving.": [652.12275, 1.46875, 3], "Tower|Schedule resumed.": [653.8415, 1.052, 3], "Tower|Crosswind information. Clear. Runway 27.": [655.1435, 2.95, 2], "Tower|Crosswind information. Clear. Runway 09.": [658.3435, 3.058125, 2], "Tower|Crosswind information. Broken clouds. Runway 27.": [661.651625, 3.470125, 2], "Tower|Crosswind information. Broken clouds. Runway 09.": [665.37175, 3.5810625, 2], "Tower|Crosswind information. Overcast. Runway 27.": [669.2028125, 3.407875, 2], "Tower|Crosswind information. Overcast. Runway 09.": [672.8606875, 3.50725, 2], "Tower|Crosswind information. Showers. Runway 27.": [676.6179375, 3.0261875, 2], "Tower|Crosswind information. Showers. Runway 09.": [679.894125, 3.12875, 2], "Tower|Crosswind information. Heavy rain. Runway 27.": [683.272875, 3.154375, 2], "Tower|Crosswind information. Heavy rain. Runway 09.": [686.67725, 3.2621875, 2], "Tower|Crosswind information. Fog. Runway 27.": [690.1894375, 2.816125, 2], "Tower|Crosswind information. Fog. Runway 09.": [693.2555625, 2.919875, 2], "Tower|Crosswind information. Thunderstorm. Runway 27.": [696.4254375, 3.543875, 2], "Tower|Crosswind information. Thunderstorm. Runway 09.": [700.2193125, 3.651, 2], "Tower|Crosswind information. Strong wind. Runway 27.": [704.1203125, 3.2623125, 2], "Tower|Crosswind information. Strong wind. Runway 09.": [707.632625, 3.377, 2], "Tower|Crosswind information. Snow. Runway 27.": [711.259625, 2.984375, 2], "Tower|Crosswind information. Snow. Runway 09.": [714.494, 3.111875, 2], "Tower|Boarding for Pinehaven.": [717.855875, 1.3823125, 1], "Tower|Flight to Clearwater now boarding.": [719.4881875, 1.9465625, 1], "Tower|Welcome to Crosswind.": [721.68475, 1.6149375, 1], "Tower|Watch your step.": [723.5496875, 1.0539375, 1], "Tower|Baggage on its way.": [724.853625, 1.167375, 1], "Tower|Chocks in.": [726.271, 0.8665, 1], "Tower|Power connected.": [727.3875, 1.1159375, 1], "Tower|Stairs clear.": [728.7534375, 0.9449375, 1], "Tower|All doors closed.": [729.948375, 1.2441875, 1], "Tower|Approaching the stand.": [731.4425625, 1.4148125, 1]};
function band(msg){return /Crosswind information/.test(msg)?4:/inbound|downwind|diverting|cruise|the zone/i.test(msg)?3:/taxi|passengers|baggage|fuel|stand |ground|bags|transfer|check|boarding|cargo|power connected|start|stairs|chocks/i.test(msg)?1:2}
function listenAt(){
 let p=activeView();
 return mic==='fence'?[0,1,48]:mic==='apron'?[0,2,-31]:mic===2?[-7,7,-29]:mic===3?[-39,29,-34]:mic===4?[52,3,-35]:mic===7?(cam===pov?cam.position.toArray():focus.toArray()):[p.x,p.y+3,p.z]
}
function thunder(){
 let s=acoustics;if(!s?.ready||!s.active)return;
 let c=s.ctx,n=c.createBuffer(1,c.sampleRate*5,c.sampleRate),x=n.getChannelData(0);
 for(let i=0;i<x.length;i++){let a=i/c.sampleRate;x[i]=(Math.random()*2-1)*Math.exp(-a*.88)*(.74+.25*sin(11*a))}
 let src=c.createBufferSource();src.buffer=n;src.connect(s.filter('lowpass',285,1.4,s.gain(2.7,s.channels.weather)));src.start()
}
async function readTape(id,rate){
 const bytes=new Uint8Array(await (await fetch(new URL(id+'.mp3',import.meta.url))).arrayBuffer());
 // Decode mono at native rate so the whole radio library stays under 18 MB.
 const decoder=new OfflineAudioContext(1,1,rate);
 const audio=await decoder.decodeAudioData(bytes.buffer);
 const table=tapes[id],size=Math.max(...Object.values(table).map(a=>a[0]+a[1]+.125));
 // Some MPEG decoders expose encoder priming, others trim the gapless header.
 const padding=audio.duration-size>.033?1105/rate:0;
 return {audio,table,padding}
}
const levels={master:.83,aircraft:.90,weather:.71,field:.66,radio:.88};
let mic='fence',muted=false,enabled=false,loadingAudio=null,soundContext=null,allowAuto=true;
const motorDelay=(p,j)=>p.i===1?j*1.82:0;
function spool(p,j=0){
 if(!live(p))return 0;if(p.state==='Starting'){
  let s=p.age-motorDelay(p,j);
  return p.i===3?clamp((s-.64)/6.6):clamp(s*.14,0,.26)+.74*clamp((s-2.1)/1.12)
 }
 if(p.state==='Unloading')return max(0,1-p.age/(p.i===3?6.1:2.5));
 return ['Parked','Boarding','Refuelling'].includes(p.state)?0:1
}
class AirfieldSound{
 constructor(context){
  this.ctx=context;this.channels={};this.planes=[];this.vehicles=[];this.env=[];
  this.nextBird=0;this.queue=[];this.busy=0;this.speaking=null;
  this.ready=false;this.tick=-1;this.active=true;this.rxLine=null;this.birdIndex=0;
  this.master=this.gain(0,LW.output(context));
  this.meter=context.createAnalyser();this.meter.fftSize=256;this.meter.connect(this.master);
  this.samples=new Float32Array(256);
  const compressor=context.createDynamicsCompressor();
  Object.assign(this,{compressor});
  compressor.threshold.value=-13;compressor.knee.value=10;compressor.ratio.value=4.5;
  compressor.attack.value=.004;compressor.release.value=.24;compressor.connect(this.meter);
  const rumble=this.filter('highpass',32,.65,compressor);
  this.bed=this.gain(1,rumble);
  for(let id of ['aircraft','weather','field','radio'])this.channels[id]=this.gain(levels[id],id==='radio'?rumble:this.bed);
  // Scatter off the terminal glass, hangar and far treeline. No feedback.
  const reflections=this.filter('lowpass',3000,.4,this.channels.aircraft);
  this.outside=this.gain(1,this.channels.aircraft);
  for(const [sec,side,level] of [[.043,-.43,.121],[.081,.56,.088],[.136,-.78,.056],[.203,.7,.034],[.286,-.25,.027]]){
   let echo=context.createDelay(.35);echo.delayTime.value=sec;
   this.outside.connect(echo);echo.connect(this.pan(side,this.gain(level,reflections)))
  }
 }
 gain(n,output){const g=this.ctx.createGain();g.gain.value=n;if(output)g.connect(output);return g}
 filter(type,hz,q,output){let b=this.ctx.createBiquadFilter();b.type=type;b.frequency.value=hz;b.Q.value=q;b.connect(output);return b}
 pan(k,out){let p=this.ctx.createStereoPanner();p.pan.value=k;p.connect(out);return p}
 smooth(param,value,sec=.065){
  if(!Number.isFinite(value)||param._dest===value)return;
  param._dest=value;param.setTargetAtTime(value,this.ctx.currentTime,sec)
 }
 play(tape,id,output,amp=1,rate=1,loop=false,delay=0,skip=0){
  const [at,dur]=tape.table[id],a=at+tape.padding;
  if(skip>=dur)return;
  const source=this.ctx.createBufferSource(),g=this.gain(amp,output),now=this.ctx.currentTime+delay;
  source.buffer=tape.audio;source.playbackRate.value=rate;
  source.connect(g);
  if(loop){
   source.loop=true;source.loopStart=a;source.loopEnd=a+dur;
   source.start(now,a+dur*Math.random()*.81)
  }else{
   const length=(dur-skip)/rate;
   g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(amp,now+.008);
   g.gain.setValueAtTime(amp,now+max(.009,length-.028));g.gain.linearRampToValueAtTime(0,now+length);
   source.start(now,a+skip,dur-skip);source.onended=()=>{source.disconnect();g.disconnect()}
  }
  return {source,g,dur:(dur-skip)/rate}
 }
 loop(id,parent){return this.play(this.sfx,id,parent,0,1,true)}
 mix(node,gain,rate=1,ramp=.10){
  this.smooth(node.g.gain,max(0,gain),ramp);this.smooth(node.source.playbackRate,clamp(rate,.16,2.6),ramp*.69)
 }
 cue(id,out,level,rate=1,delay=0,skip=0){
  if(this.ready&&this.active)return this.play(this.sfx,id,out,level,rate,false,delay,skip)
 }
 emitter(parent){
  let lr=this.pan(0,parent),volume=this.gain(0,lr),entry=this.filter('lowpass',7100,.28,volume);
  return {entry,lr,volume,dist:0,radial:0,moving:0,phase:'',x:null,y:null,z:null}
 }
 install(sfx,atc){
  this.sfx=sfx;this.atc=atc;
  for(let p of fleet){
   let a=this.emitter(this.outside),h=p.i===3;
   a.engines=Array.from({length:p.i===1?2:1},(_,j)=>{
    const out=p.i===1?this.pan(j?.115:-.115,a.entry):a.entry;
    return {out,idle:this.loop(h?'rotor':'idle'+p.i,out),open:this.loop(h?'turbine':'open'+p.i,out),fired:false}
   });
   if(!h)a.tires=[this.loop('rattle0',a.entry),this.loop('rattle1',a.entry)];
   if(p.visitor)a.turb=this.loop("turbine",a.entry);a.wake=this.loop('wake',a.entry);a.load=0;a.gear=true;
   this.planes.push(a)
  }
  for(let v of vans){
   let q=this.emitter(this.channels.field);q.motor=this.loop('van',q.entry);this.vehicles.push(q)
  }
  for(let j=0;j<2;j++){
   let w=this.pan(j?.78:-.78,this.channels.weather);
   this.env.push({wind:this.loop('wind'+j,w),rain:this.loop('rain'+j,w)})
  }
  this.local=[['van',-80,-78],['rattle0',52,-38],['rain1',-6,-39],['bird2',45,50],['gear',-53,-19],['van',-57,47]].map(([id,x,z])=>({node:this.loop(id,this.pan(clamp(x/100,-1,1),this.channels.field)),x,z}));
  this.ready=true;this.updateMix()
 }
 updateMix(){
  for(let [name,bus] of Object.entries(this.channels))this.smooth(bus.gain,levels[name],.028);
  this.smooth(this.master.gain,this.ready&&this.active&&!muted?levels.master:0,.021)
 }
 locate(a,p,dt){
  const follow=following===p;const shot=ops.camera&&ops.shot===p;
  // World-space listener at the spectator fence or terminal apron. Slew
  // stereo with the camera, but never pitch-shift a stationary plane on drag.
  const [lx,ly,lz]=listenAt(),x=p.x-lx,y=(p.y||0)+1.4-ly,z=p.z-lz;
  const distance=hypot(x,y,z);
  const moved=a.x==null?0:hypot(p.x-a.x,p.z-a.z);
  let velocity=a.x==null||a.mic!==mic?0:(distance-a.dist)/dt;
  a.radial=mix(a.radial,clamp(velocity,-31,31),1-Math.exp(-dt*7.5));
  a.moving=mix(a.moving,min(31,moved/dt),1-Math.exp(-dt*9));
  a.x=p.x;a.y=p.y;a.z=p.z;a.dist=distance;a.mic=mic;
  const right=(p.x-focus.x)*cos(az)-(p.z-focus.z)*sin(az);
  const other=following&&!follow,far=other?hypot(p.x-focus.x,p.z-focus.z,(p.y||0)-focus.y):distance;
  const atten=follow?1.02:shot?.67+.26*clamp(zoom-1):(.13+1.12/(1+(far/52)**1.65))*clamp((305-far)/115)*(other?.66:1);
  this.smooth(a.lr.pan,follow?0:.91*Math.tanh(right*zoom/57),.06);
  this.smooth(a.volume.gain,atten,.093);
  this.smooth(a.entry.frequency,[2,3,4,5,6].includes(mic)?[0,0,7900,3500,2700,5300,1550][mic]:min(.49*this.ctx.sampleRate,follow||shot?13200:clamp(17200/(1+(far/86)**1.72),740,14600)),.089);
  // Compress acoustic distances to match the scale of the miniature field.
  const doppler=follow?1:1/(1+a.radial/130);
  return doppler
 }
 aircraft(a,p,dt){
  let s=p.state,i=p.i,heli=i===3,detune=this.locate(a,p,dt),moving=a.moving;
  const flying=airborne.has(s),starting=s==='Starting',turnoff=s==='Unloading';
  let change=a.phase!==s;
  if(change){
   a.phase=s;
   if(starting){a.engines.forEach(e=>e.fired=false);this.cue('latch',a.entry,.65,.85+i*.06)}
   if(turnoff){this.cue('latch',a.entry,.48,.87,1.1);this.cue('gear',a.entry,.12,.58,.26)}
   if(s==='Holding')this.cue('latch',a.entry,.23,.58);
   if(s==='Boarding')this.cue('latch',a.entry,.32,1.15,.63)
  }
  const gear=!(i===1&&p.y>=5&&!['Final','Base','Flare'].includes(s));
  if((p.flaps>.2)!==a.flap){a.flap=p.flaps>.2;if(live(p)&&!heli&&p.state!=='Parked')this.cue('gear',a.entry,.14,a.flap?.76:1.23)}
  if(s==='Rollout'&&change)this.cue('tire0',a.entry,.18,.6,.5);
  if(gear!==a.gear){this.cue('gear',a.entry,.54,gear?.84:1.03);a.gear=gear}
  let load=.085+clamp(moving/6)*.19;
  if(heli)load=s==='Lifting'?.93:s==='Circuit'?.78+clamp(p.vy/8,-.26,.22):s==='Landing'?.56:.08;
  else if(s==='Takeoff'||s==='Rotate')load=clamp(p.power??.98,.16,1);
  else if(s==='Touch and go')load=p.age<2.35?.14:clamp(p.power,.22,1);
  else if(s==='Rollout')load=.08+.14*clamp(p.gs/17);
  else if(s==='Holding')load=p.age>.65&&p.age<2?.31:.085;
  else if(s==='Line up')load=.23;
  else if(s==='Final')load=p.show||p.low?.76:.31;
  else if(s==='Flare')load=.16;
  else if(['Display','Roll','Go-around','Climb out','Low pass'].includes(s))load=1;
  else if(s==='Loop')load=.87+.13*cos(p.pitch);
  else if(s==='Upwind')load=.96;
  else if(flying)load=clamp(.63+p.vy*.043+abs(p.bank)*.06,.33,.92);
  a.load=mix(a.load,load,1-Math.exp(-dt*(heli?1.6:3.4)));
  const power=a.load,drift=1+.006*sin(t*2.08+i)+.003*sin(t*5.81+2*i);
  let run=spool(p);
  a.engines.forEach((e,j)=>{
   let time=p.age-motorDelay(p,j),rpm=spool(p,j);
   if(starting&&![7,8].includes(p.type)&&!e.fired&&time>=0){
    e.fired=true;
    this.cue('start'+i,e.out,i===1?.80:1.02,(1-j*.018)*min(1.34,ops.rate),0,time)
   }
   const life=starting?clamp((time-(heli?1.4:2.68))/(heli?4.7:1.55)):rpm;
   const speed=detune*drift*([1,1,1,1,.86,.74,1.13,1.22,.84,1.12][p.type])*(j?1.012+.003*sin(t*3.3):1);
   if(heli){
    this.mix(e.idle,life*(.53+.68*power),speed*(.76+.24*power)*rpm,.16);
    this.mix(e.open,life*(.24+.22*power),speed*(.835+.165*power)*(.34+.66*rpm),.16)
   }else{
    const cross=clamp((power-.14)/.67),spin=clamp(rpm,.24,1),rel=turnoff?spin:(.46+.54*spin);
    // A prop at static thrust loads the engine more heavily than at speed.
    const unload=rolling(p)&&s!=='Rollout'?.75+.25*clamp(p.gs/14):1;
    let amp=life*(.5+.85*power)*(i===1?.72:1);
    if(p.type===8&&!p.launch||p.type===7)amp=0;
    if(p.visitor&&j&&[5,6,8].includes(p.type))amp=0;
    this.mix(e.idle,amp*cos(cross*PI/2),speed*(.77+1.44*power)*rel,.085);
    this.mix(e.open,amp*sin(cross*PI/2),speed*(.39+.63*power)*rel*unload,.085)
   }
  });
  let v=clamp((moving-1)/17);
  if(!heli){
   const wheels=p.y<=.02&&!flying&&!starting&&run>0;
   let volume=wheels?(.05+.32*v)*clamp(moving/3):0;
   this.mix(a.tires[0],volume*(1-wet),.44+.88*v,.05);
   this.mix(a.tires[1],volume*wet*1.2,.5+.89*v,.05)
  }
  // Airframe rush follows true motion. At closest approach the passing
  // prop disc contributes a short broadside roar, strongest at low level.
  const broad=1-clamp(abs(a.radial)/max(moving,1));
  const wake=heli ? .24*power:((flying?.18:.04)+broad**3*.27)*v*v;
  if(a.turb)this.mix(a.turb,[4,7].includes(p.type)?run*(p.type===7?.87:.29)*(.48+power+(s==="Rollout"?.32:0)):0,detune*(.79+.63*power));this.mix(a.wake,wake*run,detune*(.6+.56*v),.15)
 }
 impact(p,skid=false){
  if(!this.ready||!this.active)return;
  let a=this.planes[p.slot],again=t-(a.contact??-10)<1.35;a.contact=t;
  let weight=clamp(.84+abs(p.vy)*.19,.88,1.45)*(again?.48:1);
  this.cue(skid?'latch':wet>.34?'tire1':'tire0',a.entry,skid?.52:weight*1.36,skid?.52:.97+.08*Math.random())
 }
 say(who,msg,line){
  // These recordings still say the airfield's old name, so for now you only read them.
  if(!this.active||muted||!levels.radio||/\bCrosswind (open|information)/.test(msg))return;
  let tag=(who?.name||'Tower')+'|'+msg;
  if(W.channel&&W.channel!==band(msg))return;
  const item=tapes.voices[tag]?[tag,tapes.voices[tag][2]]:tapes.calls[(who?.i??4)+'|'+msg];if(!item)return;
  let [key,priority]=item;
  const p=who||fleet.find(a=>msg.startsWith(a.name+','));
  if(this.queue.some(q=>q.key===key&&q.p===p))return;
  const readback=/^(Cleared |Taxi [02]|Holding position|Extending)/.test(msg);
  const clearance=/cleared|taxi to runway|hold short|number two|stand by for traffic/i.test(msg);
  if(ops.rate>1&&priority<2||ops.rate===4&&readback)return;
  if(priority===5||msg.startsWith('Wind change')){
   this.queue.length=0;
   if(this.speaking&&this.busy>this.ctx.currentTime+.25){
    const now=this.ctx.currentTime;
    this.speaking.g.gain.cancelScheduledValues(now);
    this.speaking.g.gain.setTargetAtTime(0,now,.018);
    this.busy=now+.085;this.speaking.source.stop(this.busy)
   }
  }
  if(priority===4)this.queue=this.queue.filter(q=>q.priority>=3&&t-q.time<2.8);
  const q={p,job:p?.jobId,key,priority,time:t,line,msg,dir,readback,clearance};
  if(readback){
   const parent=this.queue.findLast(m=>m.p===p&&m.clearance&&!m.readback);
   if(!parent)return;
   q.replyTo=parent.key;
   this.queue.splice(this.queue.indexOf(parent)+1,0,q)
  }else if(priority>=4)this.queue.unshift(q);
  else this.queue.push(q);
  if(this.queue.length>6)this.queue.length=6
 }
 relevant(q){
  const {p,dir:end,msg,job}=q;
  if(t-q.time>(q.readback||q.priority>=3?6.3:4.2)||end!==dir||job!==p?.jobId)return false;
  if(q.readback&&this.lastKey!==q.replyTo)return false;
  if(!p)return true;
  let s=p.state;
  if(/cleared for takeoff/i.test(msg))return lock===p&&['Line up','Takeoff'].includes(s);
  if(/to land|the option|the pass|cleared touch/.test(msg))return p.i===3?s==='Landing':s==='Final'&&lock===p;
  if(/hold short|holding short|stand by for traffic|holding position/i.test(msg)&&!msg.startsWith('Taxi'))return s==='Holding';
  if(/number two|Extending|^Downwind/.test(msg))return s==='Downwind';
  if(/Final /.test(msg))return s==='Final';
  if(/taxi to runway|^Taxi [02]/.test(msg))return s==='Taxi out'||s==='Pushback';
  return true
 }
 serviceRadio(){
  const now=this.ctx.currentTime;
  if(this.speaking&&now>=this.busy){
   this.speaking=null;this.rxLine?.classList.remove('rx');this.rxLine=null;
  }
  if(this.speaking||muted||!this.atc||now<this.busy+.15)return;
  let q;
  while(this.queue.length&&!q){
   let test=this.queue.shift();if(this.relevant(test))q=test
  }
  if(!q||!levels.radio)return;
  this.lastKey=q.key;
  let atlas=tapes.voices[q.key]?this.voices:this.atc;if(!atlas)return;
  this.speaking=this.play(atlas,q.key,this.channels.radio,.98,1.02);
  this.busy=now+this.speaking.dur;this.rxLine=q.line;if(q.line){q.line.classList.add('rx');spoken={line:q.line,at:performance.now()}}
 }
 update(dt){
  if(!this.ready||!this.active||!dt)return;
  this.serviceRadio();
  this.smooth(this.bed.gain,this.speaking&&levels.radio ? .64 : 1,this.speaking ? .035 : .32);
  this.planes.forEach((a,i)=>this.aircraft(a,fleet[i],dt));
  this.vehicles.forEach((q,i)=>{
   let v=vans[i];this.locate(q,v,dt);
   this.mix(q.motor,v.job?.16+.19*clamp(q.moving/8):0,(.68+.3*clamp(q.moving/8))*(i?1.15:.84))
  });
  let speed=hypot(wx,wz),gust=1+.14*sin(t*.84)+.17*sin(t*.38+.51);
  let [lx,ly,lz]=listenAt();
  let volumes=[terrain.visible?.079:0,.11*clamp(sin(t*.13)),rain?.14:0,dark*.048,guest.state==='Unloading'?.089:0,work[7].visible?.1:0];
  this.local.forEach(({node,x,z},j)=>this.mix(node,volumes[j]/(1+hypot(lx-x,lz-z,ly)/32),[1.2,.59,.76,1.42,.57,1.65][j],.31));
  let ambience=following?1-.55*clamp(following.y/35):1;
  this.env.forEach(({wind,rain:water},j)=>{
   this.mix(wind,ambience*(.067+.021*speed)*gust*(1+.07*(j?wx:-wx)),.81+.056*speed,.41);
   this.mix(water,rain?(W.wx===3?.23:.41+.12*wet)*(.93+.12*sin(t*.82+j)):.012*wet,.97+.027*sin(.53*t+j),rain?.38:.71)
  });
  if(t>=(this.nextLife||0)){
    this.nextLife=t+8+Math.random()*14;
    let local=this.pan(-.24,this.channels.field),turn=vans.find(v=>v.service>0);
    if(turn)this.cue('latch',local,.17,1.17);
    if(this.voices&&mic===2&&!dark&&!this.speaking)this.play(this.voices,'Tower|Welcome to Crosswind.',local,.16,.96);
    if(mic===4)this.cue('gear',local,.15,.5)
  }
  if(t>=this.nextBird){
   const night=dark+dusk*.42,cricket=Math.random()<night;
   this.nextBird=t+(cricket?2.1:6.3)+Math.random()*(cricket?3.4:11.1);
   if(!rain){
    let where=this.pan(Math.random()*1.8-.9,this.channels.field);
    this.cue(cricket?'bird2':'bird'+(this.birdIndex++%2),where,(cricket?.047:.088)*ambience,.75+Math.random()*.31)
   }
  }
 }
}
let sleepTimer;
function syncSound(){
 if(!acoustics)return;
 // Keep the silent mixer in sync while muted. Only pausing or hiding
 // the simulation freezes envelopes and the active transmission.
 const active=enabled&&!paused&&!document.hidden;
 clearTimeout(sleepTimer);acoustics.active=active;
 if(muted){
   acoustics.queue.length=0;
   if(acoustics.speaking){
    acoustics.speaking.source.stop(soundContext.currentTime+.09);acoustics.speaking=null;acoustics.busy=0;
    acoustics.rxLine?.classList.remove('rx');acoustics.rxLine=null
   }
 }
 if(active){
  if(soundContext.state!=='running')soundContext.resume().catch(()=>{});
 }else{
  sleepTimer=setTimeout(()=>{if(!acoustics.active)soundContext.suspend().catch(()=>{})},130)
 }
 acoustics.updateMix();LW.sound(enabled&&!muted)
}
function audioError(e){
 console.warn('Sound is unavailable',e);enabled=false;muted=true;
 if(acoustics){acoustics.active=false;acoustics.updateMix()}
 LW.sound(false);$('note').textContent='Sound could not start in this browser'
}
function unlock(greeting=false){
 if(enabled&&!muted){syncSound();return}
 try{
  enabled=true;muted=false;
  if(!soundContext){
   soundContext=new AudioContext({latencyHint:'interactive'});
   acoustics=new AirfieldSound(soundContext);
   loadingAudio=Promise.all([readTape('sfx',32000),readTape('voices',16000).catch(()=>null),readTape('atc',16000).catch(e=>{
    console.warn('Radio audio',e);return null
   })]).then(([sfx,voices,atc])=>{acoustics.voices=voices;acoustics.install(sfx,atc);syncSound()}).catch(audioError);
   if(greeting&&fleet.every(p=>!live(p)||p.state==='Parked'))
    acoustics.say(null,'Crosswind open. Runway '+rwy()+' in use.')
  }
  syncSound()
 }catch(e){audioError(e)}
}
function toggleSound(){
 allowAuto=false;
 if(!enabled||muted)unlock(true);
 else{muted=true;syncSound()}
}
function autoSound(){
 if(enabled&&!muted&&soundContext.state!=='running')syncSound()
}
$('sound').onclick=toggleSound;LW.sound(false);
const mixRows=()=>{for(const [id,k] of [['vol','master'],['mix-aircraft','aircraft'],['mix-weather','weather'],['mix-field','field'],['mix-radio','radio']])LW.slider(id,()=>levels[k],v=>{levels[k]=v;acoustics?.updateMix()})};mixRows();LW.speakersMenu();
cvs.addEventListener('pointerup',autoSound,true);
document.addEventListener('visibilitychange',syncSound);
function updateAudio(dt){
 if(!acoustics?.ready||!enabled)return;
 try{acoustics.update(dt)}catch(e){audioError(e);return}
}
const segment=(id,i)=>Array.from($(id).children).forEach((e,k)=>e.setAttribute('aria-pressed',k===i));
function bindSet(id,f,initial){
 let list=Array.from($(id).children);
 list.forEach((e,i)=>e.onclick=()=>{segment(id,i);f(i)});
 segment(id,initial)
}
bindSet('dispatch',i=>{
 if(i)autoSound();
 traffic(!!i);$('strip').hidden=$('demand').hidden=!i;info()
},0);
LW.speed((rate,off)=>{ops.rate=rate;paused=off;syncSound()});
bindSet('demand',i=>{
 const before=gap();ops.density=i;
 for(let p of fleet)if(p.due!=null)p.due=p.plan=max(p.releaseAt,t+max(0,p.due-t)*gap()/before)
},1);
$('clockrun').onchange=e=>ops.cycle=e.target.checked;
$('evolve').onchange=e=>{
 ops.wind=ops.climate=e.target.checked;ops.angle=atan2(wz,wx);ops.force=hypot(wx,wz);
 ops.front=t+40;ops.shower=t+60;if(!ops.wind)windMode=wx>0?0:1
};
const localTime=sec=>{let v=Math.floor(sec)%86400;return LW.hm(v/60)};
function scheduleRow(p){
 const s=p.state,i=p.i,h=i===3,stand=p.med?'H2':h?'H1':gate(p),atRest=s==='Parked',taxi=abs(p.stand+81*dir)/6.5;
 let label=p.serviceLabel||s,secs=0,late=false,location=stand;
 const hold=delayed(p),cycle=38+(p.i===1?2:0);
 const ground=['Taxi in','Vacating','Unloading','Refuelling','Rollout'].includes(s);
 if(atRest){
  secs=max(0,(p.due??p.releaseAt)-t)+(h?19:[39,50,39][i]+taxi);
  late=hold&&((p.plan||0)<t+3||i===2&&!displayWeather());
  label=late?hold:p.releaseAt>t?'Turnaround':'Scheduled'
 }else if(ground){
  secs=null;label=s==='Refuelling'&&p.fuel&&!p.bags?'Baggage':p.serviceLabel||s;
 }else if(h){
  if(s==='Boarding'||s==='Starting')secs=s==='Boarding'?19-p.age:7.6-p.age;
  else secs=s==='Landing'?p.y/5+1:s==='Circuit'?max(1,(p.patrol?44:36)-p.age)+7:48-p.age
 }else if(airborne.has(s)||s==='Touch and go'){
  location='RWY '+rwy();
  const dist=p.d*p.x,speed=max(9,19-p.d*wx);
  const base=({Upwind:39,'Go-around':39,'Climb out':37,Crosswind:32,Rejoining:39,Downwind:22,Base:12,Final:6,Flare:1,Display:46,Loop:45,Roll:45,'Low pass':45,'Touch and go':47})[s]||cycle;
  secs=s==='Outbound'?max(0,p.awayTime-p.age)*(1+(19+p.d*wx)/speed)+max(0,dist-101)/speed+27:
   s==='Inbound'?max(0,dist-101)/speed+27:
   s==='Final'?max(1,(-62-dist)/max(8,p.v+p.d*wx)):max(1,base-p.age);
  if(p.away&&s!=='Outbound')secs+=p.awayTime*2;
  if(p.touch&&s!=='Touch and go')label='Circuit, '+p.touch;
  if(p.extend&&s==='Downwind'){label='Sequencing';late=true}
 }else{
  location=['Holding','Taxi out','Line up','Takeoff','Rotate'].includes(s)?'RWY '+rwy(p.d):stand;
  secs=({Boarding:(i===1?50:39)+taxi,Starting:32+taxi,Ready:30+taxi,Pushback:30+taxi,'Taxi out':23+abs(p.x+81*p.d)/6.5,Holding:23,'Line up':21,Takeoff:15,Rotate:1})[s]||0;
  if(s!=='Taxi out')secs=max(1,secs-p.age);
  if(s==='Holding'&&(lock||fleet.some(onFinal))||s==='Ready'&&p.age>3||p.wait>4){
   label=s==='Holding'?'Hold short':'Taxi queue';late=true
  }
 }
 const clock=late?'Delayed':secs==null?'On field':localTime(ops.day+max(0,secs)*dayRate());
 return {id:i,time:secs??-1,html:'<div class="move" data-late="'+!!late+'"><time>'+clock+'</time><strong>'+p.name+'</strong><em>'+regs[p.type]+', '+routes[p.type]+'</em><span>'+location+'</span><i>'+label+'</i><small class="'+(ground?'':p.y>0||airborne.has(s)?'in':'')+'">'+(ground?'GND':p.y>0||airborne.has(s)?(p.touch||p.show||p.low?'PASS':'ARR'):'DEP')+'</small></div>'}
}
function deskInfo(){
 $('opState').textContent=paused?'Paused':ops.auto?'Running':'On demand';
 if(ops.auto){
  const content=fleet.filter(p=>live(p)&&(!p.med||p.due||p.state!=='Parked')).map(scheduleRow).sort((a,b)=>a.time-b.time||a.id-b.id).map(a=>a.html).join('');
  if(content!==ops.board){$('strips').innerHTML=ops.board=content}
  $('legs').textContent=ops.completed;$('circuits').textContent=ops.touch;$('misses').textContent=ops.go
 }
 const rx=acoustics?.rxLine||(performance.now()-spoken?.at<7000?spoken.line:null);
 $('caption').hidden=!rx||!W.sub;
 if(rx&&ops.caption!==rx){$('caption').replaceChildren(...LW.call(...rx.words).childNodes);ops.caption=rx}
}
// A shot owns the camera until its subject leaves the field or a more
// important runway event develops. Smoothing runs on the viewer's clock.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function releaseDirector(){ops.hold=performance.now()/1000+20;if(ops.shot){ops.shot=null;goal=az}}
function cinema(on){
 document.body.classList.toggle('cine',on);if(on&&!ops.auto)traffic(true);
 if(following)follow(following);ops.camera=W.movies=on&&W.cuts;ops.shot=null;ops.cut=performance.now()/1000;ops.review=ops.cut+2.7;ops.hold=0;
 if(on)document.documentElement.requestFullscreen?.().catch(()=>{});else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 selectCam(0);syncControls();resize()
}
$('cinema').onclick=()=>cinema(true);$('exit').onclick=()=>cinema(false);
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&document.body.classList.contains('cine'))cinema(false)});
function valueOfShot(p){
 if(abs(p.x)>115||abs(p.z)>74||p.state==='Parked')return 0;
 return ({Roll:12,Loop:12,Display:12,'Low pass':12,Flare:11,Final:10,Rollout:p.age<6?10:6,Rotate:11,Takeoff:9,'Touch and go':10,
 'Climb out':7,Upwind:9,'Go-around':8,Landing:7,Lifting:7,'Line up':6,Vacating:5,'Taxi in':5,Pushback:5,'Taxi out':4,Circuit:4,Boarding:4,Starting:5,Unloading:4,Refuelling:3,Holding:2})[p.state]||0
}
function direct(dt){
 const now=performance.now()/1000,still=reduced.matches||W.still;
 if(dt&&now>=ops.review){
  ops.review=now+.22;
  const best=fleet.reduce((a,p)=>valueOfShot(p)>valueOfShot(a)?p:a);
  const old=ops.shot,oldScore=old?valueOfShot(old):0,age=now-ops.cut;
  let next=valueOfShot(best)?best:null;
  if(old&&oldScore>0&&!(age>4&&valueOfShot(best)>oldScore+1)&&age<13)next=old;
  if(age>15&&next===old&&oldScore<8)next=null;
  if(!old&&age<3)next=null;
  if(old!==next){ops.shot=next;ops.cut=now;ops.style=(ops.style+1)%3}
 }
 const p=ops.shot,level=p&&valueOfShot(p);
 let where=new V(0,3,0),a=.43+(still?0:.17*sin(t*.026)),e=.60,size=1;
 if(p&&level){
  let high=p.i===3||p.y>6,run=p.z>18&&p.i!==3;
  const airshow=p.i===2&&(p.show||['Loop','Roll'].includes(p.state));
  const side=p.d||dir;
  if(run){
   a=side*(ops.style===0?.43:-.17);e=airshow?.31:.34;size=airshow?1.78:2.28;
   where.set(clamp(p.x+side*7,-78,78),airshow?13:clamp(p.y*.7+4,4,25),24)
  }else if(high){
   a=.3;e=.48;size=1.63;where.set(p.x*.76,4+p.y*.59,p.z*.69)
  }else{
   a=ops.style===1?-.58:.41;e=.55;size=p.state==='Taxi out'?2.06:2.79;where.set(p.x*.94,3,p.z)
  }
 }
 if(still){size=1+(size-1)*.36;a=.43;e=.601;where.multiplyScalar(.53)}
 const k=1-Math.exp(-dt*(still?.75:1.52));
 goal=az+angle(a-az);el=mix(el,e,k);zoom=mix(zoom,size,k);
 focus.lerp(where,1-Math.exp(-dt*(still?1.1:level>=7?3.5:1.8)))
}
function select(id,fn){
 let children=Array.from($(id).children);
 function choose(i){children.forEach((e,k)=>e.setAttribute('aria-pressed',k===i));fn(i)}
 children.forEach((e,k)=>e.onclick=()=>choose(k));choose(0);return choose
}
$('hour').oninput=e=>{ops.day=e.target.value*60;daylight(1);lastSky=-1;info()};
function changeWind(i){ops.wind=false;windMode=i;windAge=0;call(null,i?'Easterly wind.':'Westerly wind.')}
$('turnWind').onclick=()=>{
 if(ops.wind){ops.aim=cos(ops.angle)>0?PI:0;ops.speed=max(ops.speed,3.4);ops.swing=t+16;ops.front=t+130}else changeWind(1-windMode);
 $('note').textContent='The wind is turning'
};
for(const [id,v] of [['pixel',false],['raw',true]])$(id).onclick=()=>{raw=v;resize();syncControls()};
for(let id of ['palette','dither','outline'])$(id).onchange=()=>uniforms[id==='palette'?'quant':id].value=$(id).checked;
let queue=0;
$('send').onclick=()=>{for(let j=0;j<4;j++){let p=fleet[queue++%4];if(p.state==='Parked'){request(p);break}}};
function zoomBy(a){releaseDirector();zoom=clamp(zoom*a,.5,5)}
function selectCam(i){W.view=i;$('camera').selectedIndex=i;if(following&&i)follow(following);roam.set(0,0,0);zoom=1;el=.601;az=goal=.43;if(i===9)Object.assign(W,{fx:0,fy:34,fz:90,yaw:0,tilt:-.27})}
// Moving inside a fixed view hands you the free camera, exactly where that view stood.
function freeHere(){
 if(W.view===0||W.view===9)return true;
 const d=pov.getWorldDirection(new V()),at=pov.position.clone(),z=clamp(64/pov.fov,.5,5);selectCam(9);
 Object.assign(W,{fx:at.x,fy:at.y,fz:at.z,yaw:atan2(d.x,-d.z),tilt:d.y/hypot(d.x,d.z)});zoom=z;return true
}
function homeView(){releaseDirector();if(following)follow(following);selectCam(0)}
import('../shared/move.js').then(({steer,slide,within})=>steer({el:cvs,can:freeHere,cursorZoom:()=>W.view===0,wake:releaseDirector,home:homeView,ownDouble:true,
 turn:(x,y)=>{if(W.view===9){W.yaw-=x*.0045;W.tilt=clamp(W.tilt+y*.0045,-2,2);return}az=goal=az-x*.008;el=clamp(el+y*.005,.22,1.37)},
 move:(x,y)=>{if(W.view===9){const k=.07/zoom,a=W.yaw;W.fx=clamp(W.fx-x*k*cos(a)+y*k*sin(a),-200,200);W.fz=clamp(W.fz-x*k*sin(a)-y*k*cos(a),-200,200);return}
  const [a,b]=slide(az,el,(cam.right-cam.left)/width,x,y),[c,d]=within(roam.x+a,roam.z+b,150);focus.x+=c-roam.x;focus.z+=d-roam.z;roam.x=c;roam.z=d},
 zoom:k=>{const was=zoom;zoomBy(k);return zoom/was}}));
for(const [id,d] of [['left',-1],['right',1]])$(id).onclick=()=>{releaseDirector();if(W.view)selectCam(0);goal+=d*PI/4};
$('minus').onclick=()=>zoomBy(1/1.18);$('plus').onclick=()=>zoomBy(1.18);
cvs.onwheel=e=>{e.preventDefault();zoomBy(Math.exp(-e.deltaY*.0012))};
let pointers=new Map(),drag=false,spread=0;
function hit(e){
 let r=cvs.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,best=Infinity,result=null;if(onBanner(x,y))return {result:ad,x,y};
 for(let a of [...fleet.filter(live),sock]){
 let q=a===sock?sock:a.g;
 for(let mesh of a===sock?[sock,...rings]:[q]){
 let point=mesh.localToWorld(new V(0,mesh===sock?10:mesh===q?3:0,0)).project(cam);
 let d=hypot(x-(point.x+1)*width/2,y-(1-point.y)*height/2);
 if(d<best&&d<max(14,width*zoom*(a===sock?.029:.039))){best=d;result=a}
 }}
 return {result,x,y}
}
cvs.onpointerdown=e=>{cvs.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);drag=pointers.size>1;spread=0;$('tip').hidden=true};
cvs.onpointermove=e=>{
 let old=pointers.get(e.pointerId);
 if(!old){let {result,x,y}=hit(e);$('tip').hidden=!result;cvs.style.cursor=result?'pointer':'grab';
 if(result){$('tip').textContent=result===ad?'Buy me a coffee':result===sock?'Turn the wind':result.name+', '+result.state.toLowerCase();$('tip').style.left=clamp(x,95,width-95)+'px';$('tip').style.top=max(46,y)+'px'}return}
 let dx=e.clientX-old.clientX,dy=e.clientY-old.clientY;if(!drag&&hypot(dx,dy)<4)return;
 releaseDirector();pointers.set(e.pointerId,e);drag=true;cvs.style.cursor='grabbing';
 if(pointers.size===2){let [a,b]=[...pointers.values()],n=hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(spread)zoomBy(n/spread);spread=n}
 else{freeHere();if(W.view===9){W.yaw-=dx*.0045;W.tilt=clamp(W.tilt+dy*.0045,-2,2)}else{az=goal=az-dx*.008;el=clamp(el+dy*.005,.22,1.37)}}
};
cvs.onpointerleave=()=>$('tip').hidden=true;
cvs.onpointercancel=e=>pointers.delete(e.pointerId);
cvs.onpointerup=e=>{
 pointers.delete(e.pointerId);cvs.style.cursor='grab';if(drag)return;
 let a=hit(e).result;if(a===ad)coffee();else if(a===sock)$('turnWind').click();else if(a&&live(a)){W.selected=a.slot;if(W.spot)spot();else request(a)}
};
cvs.ondblclick=e=>{if(!hit(e).result)homeView()};
function info(){deskInfo();worldInfo();
 let deg=String(Math.round(atan2(-wx,wz)*180/PI+360)%360).padStart(3,'0'),kt=Math.round(hypot(wx,wz)*1.944),v=Math.floor(ops.day);
 if(!$('p0').hidden)LW.sky({min:v/60,air:W.snow>.2?'Snow on the runway':wet>.3?'Wet runway':'Dry runway',from:+deg,kt});
 LW.event(W.event&&events[W.event.i],W.event?.until-t);
 $('dep').textContent=pad(departures);$('arr').textContent=pad(arrivals);
 $('clock').textContent=LW.hm(v/60);
 let active=fleet.filter(p=>live(p)&&p.state!=='Parked'),p=lock||active[Math.floor(t/5)%active.length];
 $('ticker').textContent=p&&rolling(p)?p.name+', '+Math.round(abs(p.x-p.rollStart))+' m down the runway':p?.state==='Holding'?p.name+', holding short':t-stamp<5?notice:p?p.name+', '+(p.serviceLabel||p.state).toLowerCase():'Runway '+rwy()+' clear';

 $('send').disabled=home.every(a=>a.state!=='Parked');
 home.forEach(p=>{let e=$('s'+p.i);e.textContent=p.state;e.classList.toggle('busy',p.state!=='Parked');e.parentElement.title=p.state==='Parked'?'Start '+p.name:'Request a low pass'})
}
call(null,'Crosswind open. Runway 27 in use.');
call(null,'All aircraft parked. Select a flight to request departure.');
notice='All aircraft parked';
for(let v of vans)vanStep(v,0);

// Countryside, hangar and apron. Only parts that move get a separate transform.
const look=new V,terrain=group(),radish=group(scene,8,16,-42),doors=[],panes=[],brass=0xe79a36,teal=0x178478;
for(let s of [-1,1]){
 let g=group(scene,s*7+51,0,-29.32);doors.push(g);
 box(g,0,5.48,0,13.45,10.85,.58,0xb8cdda);for(let k=1;k<6;k++)box(g,0,k*1.8,.31,13.4,.17,.16,metal);
 box(g,0,7,.34,11.8,1.6,.12,glassB);
 let pane=group(scene,-4+s*1.25,2.65,-33.17);panes.push(pane);box(pane,0,0,0,2.41,5,.39,0x74cce2);box(pane,0,-.5,.24,2.4,.23,.2,white)
}
for(let i=0;i<10;i++){let x=-26+i*4.5;if(abs(x+4)<3)continue;B(x,2.4,-35.6,3,.7,2,teal);B(x,3.1,-36.5,3,1.3,.4,teal);B(x,3.1,-37.1,2,1,1,ink)}
for(let x of [43,60]){B(x,2,-43,4,4,4,red);for(let i=0;i<4;i++)B(x,1+i*.8,-40.9,3.5,.24,.2,white)}
B(51,3,-36,14,.55,2.6,white);B(51,2.7,-36,2.9,2.6,10,brass);B(51,4.4,-36,2.4,1.4,2.8,ink);
B(51,2,-31,2.2,.52,.48,ink);B(8,13,-42,1,5,1,metal);
for(let a=-3;a<=3;a++){box(radish,a,0,.1*a*a,.9,2.6,.42,teal);box(radish,a,1.4,.1*a*a,.95,.23,.47,white)}
ground(81,-41,21,20,0x536079,.066);letters('H',81,.16,-41,1.9,1.9);
for(let i=0;i<28;i++){let a=i*TAU/28;mark(81+8.8*cos(a),-41+8.8*sin(a),.74,2.01,gold,.134,-a)}
for(let x of [72,90])for(let z of [-50,-32])box(bulbs,x,.47,z,.82,.7,.82,0x78fffc,lit);
for(let i=0;i<166;i++){let x=(rand()-.5)*139;mark(x,R+(rand()-.5)*6,rand()*5,.13,0x434a58,.105)}
for(let x of [-70,-32,34,68]){
 B(x,.58,1.7,4.2,1.16,1,ink);B(x,1.2,1.7,4.2,.4,1.05,gold);B(x,.7,2.21,2,.26,.1,gold);
 for(let j=0;j<6;j++)B(x+j*.5,.1,-2,.26,.1,1.2,ink)
}
for(let k=0;k<32;k++){let x=-78+k*5;B(x,.11,41.5,4.82,.09,.53,metal);for(let j=0;j<5;j++)B(x+j*.69-1.7,.16,41.5,.22,.02,.49,ink)}
// Rescue garage, terrace and windswept picnic awnings
B(-82,4,-41,14,8,11,0xba402c);B(-82,8,-41,15,1,12,white);B(-82,3.5,-35.35,11,7,.7,ink);
const shutter=group(scene,-82,0,-34.85);for(let i=0;i<9;i++)box(shutter,0,.41+i*.75,0,10.8,.69,.3,metal);
for(let j=0;j<6;j++){let x=41+j*2;B(x,4.1,52,2,1,7,j%2?white:teal);B(x,2.4,52,1.9,3.2,4,0x9b6341);B(x,3,54.1,2,1.2,.25,ink)}
for(let x of [55,64]){B(x,1.65,51,.34,3.3,.34,white);B(x,1.54,51,4,.44,3,0xb67243);B(x,4.5,51,5,.6,5,red);B(x,5,51,3.6,.52,3.6,white);for(let s of [-1,1])B(x,1,51+s*2.5,3.8,.54,1,brass)}
for(let j=0;j<18;j++){let x=-41+j*4.7;B(x,1,55,.21,2,.21,white);B(x,2.25,55,4.7,.17,.24,metal)}
for(let k=0;k<24;k++){
 let x=-32+rand()*66,z=53+rand()*2;
 B(x,.53,z,.14,1.1,.13,green);B(x,1.14,z,.49,.45,.46,k%2?gold:0xf06499)
}
for(let j=0;j<4;j++){B(-95+j*2,1,-27,1.6,1.9,2,teal);B(-95+j*2,2,-27,1.85,.21,2,ink)}
for(let i=0;i<5;i++){B(-72+i*2,1.3,-46,1.6,2.5,4,0x8e6544);B(-72+i*2,2.64,-46,1.75,.4,4,white)}
for(let x of [-86,68]){B(x,5,48,.36,10,.36,white);B(x,10,48,.66,.6,.66,gold)}
const moving=group(),visitorModels=[],stripes=[teal,brass,red,0x364366,0xf76b31];
function makeAir(id){
 let g=group(),gear=group(g),nav=group(g),flash=group(g),props=[],color=stripes[id-4],span=[9,9,8.4,9,10][id-4],high=id===4||id===5||id===6,wing=high?4.56:2.58,glide=id===8;
 let b=(...a)=>box(g,...a);
 b(0,2.45,0,glide?9:11,glide?1.6:2.7,glide?1.5:2.87,id===5?brass:white);
 b(5.48,2.36,0,1.75,1.55,1.96,color);b(-5.73,2.85,0,5.71,1.04,1.1,white);b(-7.4,4,0,2.15,3.28,.5,color);b(-7.9,id===7||glide?5.46:3.5,0,2,.36,6.2,white);
 b(3.5,3.7,0,2.56,1.34,glide?1.4:2.76,glassB);
 b(0,2.35,0,11,.44,glide?1.58:2.9,color);
 if(!glide)for(let j=0;j<5;j++)b(1.6-j*1.47,3.18,0,.98,.78,2.94,ink);
 for(let s of [-1,1]){
  for(let k=0;k<4;k++)b(.68-(id===7?.78:.13)*k,wing,s*span*(k+.5)/4,(glide?1.8:3.95)-k*.27,.47,span/4+.03,k===3?color:white);
  if(id===4||id===7)b(id===7?-3.5:1.82,2.95,s*(id===7?2.35:4.68),4.6,1.64,1.55,color);
  if(id===5)b(-2.85,2.68,s*1.55,3.7,2.34,.18,0x6a4938);
  box(nav,-.2,wing,s*span,.89,.6,.68,s>0?0x48ff86:red,lit);
  box(gear,id===6?2:0,1.1,s*1.34,.42,1.65,.4,metal);box(gear,id===6?2:0,.64,s*1.34,1.23,1.24,.57,black)
 }
 box(gear,id===6?-6.6:4,.93,0,.42,1.66,.42,metal);box(gear,id===6?-6.6:4,.53,0,.92,.95,.6,ink);
 if(id<7)for(let z of id===4?[-4.68,4.68]:[0]){let a=group(g,id===4?4.35:6.54,2.71,z);props.push(a);for(let j=0;j<(id===4?2:1);j++)box(a,0,0,0,.3,j? .42:4.82,j?4.82:.42,ink)}
 box(flash,-7.31,5.82,0,.83,.76,.74,white,lit);return {g,gear,props,nav,flash}
}
for(let i=4;i<=8;i++)visitorModels.push(makeAir(i));
const tow=makeAir(6),bar=group(),haze=particles(95,0xfbf7ec,.25),flakes=particles(125,0xf9ffff,.92);
box(bar,0,0,0,6,.13,.13,white);
const forms=[];
function mobile(n,c,w=3,h=2,d=5){
 let g=group();forms.push(g);
 let b=(...a)=>box(g,...a);b(0,h*.5+.52,0,d,h,w,c);b(d*.27,h+.47,0,d*.42,h*.64,w*.94,ink);
 b(d*.27,h*1.36,0,d*.46,.34,w,c);
 for(let a of [-1,1])for(let j of [-1,1])b(a*d*.32,.61,j*w*.49,1.15,1.23,.56,black);
 if(n==='bus'||n==='ambulance'||n==='fire'||n==='van'){b(-d*.21,h*.97,0,d*.61,h*.87,w,c);b(-d*.21,h*1.18,0,d*.61,.81,w+.06,n==='ambulance'?red:ink)}
 if(n==='steps')for(let i=0;i<6;i++)b(-2+i*.64,1.47+i*.39,0,.68,1+i*.38,2.3,white);
 if(n==='plow')b(d*.56,.93,0,1,1.81,w+3.4,gold,mat,.27);
 if(n==='mower')b(0,.44,0,3,.46,6,teal);
 if(n==='ambulance'||n==='fire')b(1,h*1.55,0,.66,.64,w,0x6feaff,lit);
 if(n==='ambulance')b(-2,h*1.12,0,.81,1.88,w+.09,red);
 if(n==='tanker')b(-2,h*1.23,0,5,2.2,3.25,white);
 b(d*.51,1.24,0,.24,.46,w*.84,0xffe897,lit);return g
}
const work=[mobile('inspection',brass),mobile('plow',red),mobile('tractor',gold),mobile('fire',red,3.61,2.48,7.6),mobile('ambulance',white,3.4,2.32,7),mobile('bus',teal,3.7,2.7,12),mobile('steps',metal,2.3,1.2,4),mobile('mower',green),mobile('tanker',red,3.4,2.5,8),mobile('tow',gold,2.3,1.5,3),mobile('van',white),mobile('gpu',metal,1.72,1.07,2.25)];
const cars=Array.from({length:6},(_,i)=>mobile('',[white,red,teal,blue,gold,white][i],2.85,1.54,5.6));
const avatars=Array.from({length:23},(_,i)=>{let g=person([teal,red,brass,white,ink,blue][i%6]);if(i%3===0)box(g,.68,.6,0,.67,1,.8,brass);return g});
const crowdSpots=crowd.map(g=>g.position.clone());
const canopies=crowd.map((p,i)=>{let a=group(p);if(i%7===2)p.scale.setScalar(.72);if(i%4===0)box(p,0,2.27,-.65,.84,.6,.44,ink);box(a,0,3.7,0,2.59,.32,2.59,[red,gold,teal,blue][i%4]);box(a,0,4,0,1.48,.31,1.48,white);return a});
// The hangar cat and six rabbits. Birds and ducks live in crosswind-valley.js.
const critters=Array.from({length:7},(_,i)=>{
 let a=group(),cat=!i,c=cat?brass:0xcba876;
 box(a,0,.52,0,1.42,.78,.83,c);box(a,.59,1,0,.81,.82,.78,c);
 for(let s of [-1,1])box(a,.62,1.55,s*.25,.22,cat?.46:.87,.26,c);
 if(cat)box(a,-.8,1,0,.24,1.43,.24,c);
 return a
});
const bits=new T.InstancedMesh(unit,mat,650);bits.frustumCulled=false;scene.add(bits);let idx=0,paint=new C;
function bit(x,y,z,w,h,d,c,r=0,a=0){
 if(idx>=650)return;tmp.position.set(x,y,z);tmp.rotation.set(0,r,a);tmp.scale.set(w,h,d);tmp.updateMatrix();bits.setMatrixAt(idx,tmp.matrix);bits.setColorAt(idx++,paint.set(c))
}
const farplane=makeAir(4);farplane.gear.visible=false;farplane.g.scale.setScalar(.61);
guest.g.visible=false;
bake();
const seasonal={value:new T.Vector4()};
for(let m of [mat,road]){
 let before=m.onBeforeCompile;
 m.onBeforeCompile=function(shader,...args){
 before.call(this,shader,...args);shader.uniforms.climate=seasonal;
 shader.vertexShader='varying vec3 loc;uniform vec4 climate;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
 loc=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
 #ifdef USE_INSTANCING_COLOR
 if(instanceColor.g>instanceColor.r*1.14&&instanceColor.g>instanceColor.b*1.6&&loc.y>4.)transformed.x+=.04*sin(loc.x+climate.w*1.7)*loc.y*.07;
 #endif
 #endif`);
 shader.fragmentShader='varying vec3 loc;uniform vec4 climate;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 float q=sin(loc.x*.045+climate.w*.108)+sin(loc.z*.052+climate.w*.21+cos(loc.x*.04));
 outgoingLight*=1.-climate.z*.39*smoothstep(-.18,1.02,q);
 vec3 base=diffuseColor.rgb;
 if(base.g>base.r*1.13&&base.g>base.b*1.49){
 if(climate.x==2.)outgoingLight=mix(outgoingLight,outgoingLight.grb*vec3(1.5,.87,.86),.84);
 if(climate.x==3.)outgoingLight=mix(outgoingLight,vec3(dot(outgoingLight,vec3(.3))),.64);
 if(climate.x==0.)outgoingLight.g*=1.14;
 }
 float drift=.11+.88*abs(sin(loc.x*.127+sin(loc.z*.7))*cos(loc.z*.17));
 float top=max(0.,(vec4(normal,0.)*viewMatrix).y);
 if(climate.y>.0&&loc.y>-.12)outgoingLight=mix(outgoingLight,vec3(.74,.84,.96)*(.08+length(outgoingLight)*.85),smoothstep(drift-.14,drift+.14,climate.y)*top*${m===road?'.25':'.94'});
 #include <opaque_fragment>`)
 };m.customProgramCacheKey=()=>m===road?'wetland':'season'
}
const flags=[-86,68].map(x=>{let g=group(scene,x,9.2,48);for(let i=0;i<4;i++)box(g,.6+i*.98,0,0,1,1.6,.23,i%2?white:red);return g});
const details=fleet.map(p=>{let g=group(),fin=group(g),wheels=group(g),rud=group(g),door=group(g);for(let s of [-1,1]){box(fin,0,0,4*s,.75,.21,3.7,metal);box(wheels,0,0,s*1.71,.22,.95,.11,metal)}
 box(rud,0,0,0,.6,2.3,.27,p.i===2?gold:white);box(door,0,0,0,2.2,2.47,.18,white);return {g,fin,wheels,rud,door}});
bake();
// The valley, its life and the airfield birds
const valley=createSurroundings({T,scene,mat,lit}),valleyNow={t:0,dt:0,planes:[]},spots=fleet.map(()=>({x:0,y:0,z:0,moving:false}));
terrain.add(valley.land);scene.add(valley.birds);
function tickValley(){
 const s=valleyNow;s.dt=t-s.t;
 Object.assign(s,{t,dayT:ops.day,dark,dusk,season:W.season,snow:W.snow,rain:+rain,fog:W.fog,thunder:W.wx===6,wx,wz,runway:lock,birdStrike:(W.event||W.inspection)?.i===1,extended:terrain.visible,still:W.still});
 s.planes.length=0;
 fleet.forEach((a,i)=>{if(!live(a))return;const p=spots[i];p.x=a.x;p.y=a.y;p.z=a.z;p.moving=!!(rolling(a)||speedOf(a)>.5||a.i===3&&spool(a)>.25);s.planes.push(p)});
 valley.update(s)
}
function paintHorizon(){
 let u=ops.day/86400,x=35+410*((u+.75)%1),y=30+62*abs(cos(u*TAU-PI/2));
 if(dark>.45){x=372;y=47}
 if(W.cover>.33&&W.cover<.82&&dark<.4&&W.extended&&!W.still){
  for(let i=0;i<5;i++){ctx.fillStyle='#ffeda4';ctx.globalAlpha=.06;for(let y0=0;y0<160;y0++)ctx.fillRect(144+i*12+y0*.53,12+y0,5+y0*.08,1)}ctx.globalAlpha=1
 }
 ctx.fillStyle=dark>.45?'#fff6cc':'#fff4af';ctx.globalAlpha=.95-W.cover*.76;
 for(let i=-9;i<=9;i++){let l=Math.floor(sqrt(90-i*i));ctx.fillRect(x-l,y+i,2*l,1)}
 if(dark>.45){ctx.fillStyle='#1a2944';ctx.fillRect(x-10,y-10,Math.floor(18*abs(sin(W.day*PI/29))),20);
 if(t%81<1.1){ctx.fillStyle='white';ctx.fillRect(50+(t%81)*100,16+(t%81)*27,9,1)}}
 if(W.flash>.22&&!W.still){ctx.fillStyle='white';for(let j=0;j<42;j++)ctx.fillRect(310-j*.8+Math.floor(j/9)*6,4+j*2,2.3,2)}
 ctx.globalAlpha=1
}
const activeView=()=>ops.camera&&ops.shot&&valueOfShot(ops.shot)?ops.shot:live(current())?current():fleet[0];
function lens(dt){
 let p=activeView(),i=W.view,dirX=cos(p.h),dirZ=sin(p.h),y=p.y,z=p.z,x=p.x;
 if(W.movies&&ops.camera&&!W.still&&ops.shot&&valueOfShot(p)>5&&p===ops.shot){
 let elapsed=performance.now()/1000-ops.cut,style=ops.style;
 i=style===1?(rolling(p)||p.state==='Final'?2:4):style===2?(p.y>6?4:3):0;
 if(p.state==='Loop'||p.state==='Roll')i=2;
 if(elapsed<.18)i=0
 }
 terrain.visible=W.extended&&roaming()||!!i;look.copy(focus);uniforms.persp.value=!!i;
 if(!i)return;
 cam=pov;mirror=povMirror;cam.aspect=ratio;cam.fov=i===2?43:i===4?49:i===1?52:64;
 function local(a,b,h){return new V(x+dirX*a-dirZ*b,y+h,z+dirZ*a+dirX*b)}
 let eye=new V(),aim=new V(x,y+2,z);
 if(i===1)eye.set(-dir*89,3.4,R+11);
 if(i===2)eye.set(-6,4.1,46);
 if(i===3)eye.set(-38,32,-29);
 if(i===4)eye=local(-31,8,p.y<12?21:14);
 if(i===5)eye=local(-5,2.9,6.32),aim=local(3,7,4.8);
 if(i===6)eye=local(6.65,0,4.78),aim=local(60,0,3.8+sin(p.pitch)*55);
 if(i===7)eye=local(-2.5,2,3.76),aim=local(.5,16,2.82);
 if(i===8)eye.set(x+sin(t*.12)*53,y+37,z+cos(t*.12)*53);
 if(i===9){eye.set(W.fx??0,W.fy??34,W.fz??90);let a=W.yaw??0,b=W.tilt??-.27;aim.copy(eye).add(new V(sin(a),b,-cos(a)).multiplyScalar(60))}
 if(i<4&&hypot(x,z)>215)aim.set(0,4,10);
 if(i===1&&abs(x)>104)aim.set(-dir*123,14,R);
 if(i===3&&p.y<2&&p.z<-27)aim.set(0,2,0);
 if(i===2)cam.fov=clamp(2100/max(15,eye.distanceTo(aim)),24,76);
 look.copy(aim);cam.position.copy(eye);cam.lookAt(aim);
 if([5,6,7].includes(i))cam.rotateZ(-p.bank*.82);
 cam.updateProjectionMatrix();cam.updateMatrixWorld();
}
function place(g,x,z,h=0,y=.14){g.visible=true;g.position.set(x,y,z);g.rotation.y=-h}
function worldDraw(dt,viewerDt){
 idx=0;let isDay=1-dark,incident=W.event?.i,air=live(guest);
 visitorModels.forEach((a,j)=>a.g.visible=air&&guest.type===j+4);
 Object.assign(guest,visitorModels[guest.type-4]);
 lens(viewerDt);
 let perspective=cam===pov,dist=perspective?0:380;
 scene.fog=scene.fog||new T.Fog(0xadd2ed,200,440);scene.fog.color.copy(tone(0xb9d7df,0xe3ac92,0x263759));
 scene.fog.near=dist+(perspective?10:89)-W.fog*(perspective?11:149);scene.fog.far=dist+(perspective?475:415)-W.fog*(perspective?360:318);
 let phase=(ops.day/86400-.25)*TAU;
 sun.position.set(149*cos(phase),max(38,143*abs(sin(phase))),47+26*sin(phase));sun.intensity*=1-W.cover*.55;
 if(!W.still)sun.intensity+=W.flash*3.5;
 sky.intensity*=1-.24*W.cover;seasonal.value.set(W.season,W.snow,W.cover,t);
 radish.rotation.y=t*1.16;
 let opening=clamp(.52+sin(.097*t)*1.24);if(incident===2)opening=1;
 doors.forEach((g,i)=>g.position.x=51+(i?1:-1)*(6.77+opening*7));
 shutter.scale.y=incident===8?.07:1;shutter.position.y=incident===8?6:0;
 let boarding=fleet.some(p=>['Boarding','Unloading'].includes(p.state));
 panes.forEach((g,i)=>g.position.x=-4+(i?1:-1)*(1.24+(boarding?1.64:clamp(sin(t*.7))*1.62)));
 flags.forEach(a=>{a.rotation.y=-atan2(wz,wx);a.rotation.z=-.11+.12*sin(t*3.5)});
 canopies.forEach((a,i)=>{a.visible=rain&&W.wx!==6;let g=crowd[i];if(incident===6)g.visible=true;
 if(rain&&i<12)g.visible=true;
 let shelter=W.wx===6||W.fog>.7;
 let x=shelter?43+i%5*1.7:crowdSpots[i].x;
 g.position.x=toward(g.position.x,x,dt*(2.6+i%4));
 g.position.z=toward(g.position.z,shelter?50+Math.floor(i/5):crowdSpots[i].z,dt*2);
 if(shelter&&abs(g.position.x-x)<.2)g.visible=false;
 if(i%4===0&&lock&&abs(lock.x-g.position.x)<40)g.children[0].rotation.z=2.65});
 details.forEach(({g,fin,wheels,rud,door},i)=>{
 let p=fleet[i];g.visible=live(p)&&p.i!==3;if(!g.visible)return;
 g.position.set(p.x,p.y+.15,p.z);g.rotation.set(p.bank+(p.rollPhase||0),-p.h,p.pitch,'YZX');
 fin.position.set(-1.32,[0,4,5,6].includes(p.type)?4.56:p.visitor?2.44:2,0);fin.rotation.z=p.flaps*.65;
 wheels.visible=p.gear.visible;wheels.position.y=.63;wheels.rotation.z-=dt*(rolling(p)?p.gs:p.route.length?5:0);
 rud.position.set(-8.3,4.1,0);rud.rotation.y=p.bank*.48;
 door.visible=boarding&&['Boarding','Unloading'].includes(p.state)&&p.age>2;door.position.set(-1.4,2.66,2.1);door.rotation.y=-.93;
 if(!spool(p)&&p.state!=='Away'){for(let s of [-1,1])bit(p.x+1.78,.32,p.z+s*.76,.81,.39,.47,brass)}
 if(p.state==='Pushback'){let a=work[9];place(a,p.x+cos(p.h)*7.85,p.z+sin(p.h)*7.85,p.h)}
 if(p.state==='Taxi in'&&p.route.length<3)for(let j=0;j<3;j++)bit(p.stand-4+j*4,.27,-25,.36,.32,.36,gold);
 if(p.check>t&&!p.y&&p.state==='Parked'){for(let s of [-1,1])bit(p.x+s*6,.46,p.z+6,.67,.84,.67,0xf68230)}
 if(p.state==='Boarding'&&p.type===5)for(let s of [-1,1])bit(p.x-5,.8,p.z+s*1.3,1.27,1.51,1.5,brass);
 if(p.state==='Rollout'&&p.age<.9)for(let j=0;j<6;j++)bit(p.x-p.d*(j+1),.7+j*.22,p.z+sin(j)*1.7,.8,.61,.87,0xcad9de);
 });
 if(!fleet.some(p=>p.state==='Pushback'))work[9].visible=false;
 let towing=air&&guest.type===8&&guest.launch&&['Takeoff','Rotate','Upwind'].includes(guest.state);
 tow.g.visible=bar.visible=towing;
 if(towing){let p=guest;place(tow.g,p.x+19*cos(p.h),p.z+19*sin(p.h),p.h,p.y+.18);place(bar,p.x+9*cos(p.h),p.z+9*sin(p.h),p.h,p.y+2.4);tow.props[0].rotation.x+=dt*35}
 for(let i=0;i<26;i++){
 let x=-90+i*6.8,z=46.2;
 let sway=sin(.8*t+i*.51)+.3*wx;
 bit(x,.52,z,.29,1.1,.3,0x48932f,0,-sway*.23);
 if(wet>.35)bit(x,.21,41.55,.62,.08,.26,0x80cbdf)
 }
 if(!towing&&guest.releasePoint){
 let [x,y,z,h,at]=guest.releasePoint,k=t-at;
 if(k<8){tow.g.visible=true;place(tow.g,x+(19+22*k)*cos(h),z+22*k*sin(h)+k*k*1.85,h+.04*k,y+2*k);tow.props[0].rotation.x+=35*dt}
 }
 for(let j of [0,1,2,3,4,5,6,7,8,10,11])work[j].visible=false;
 let phaseE=W.event?clamp((t-W.event.start)/(W.event.until-W.event.start)):0;
 if(W.inspection){let a=(t-W.inspection.start)/35;place(work[incident===12?1:incident===4?2:0],-89+178*a,31,0)}
 if(incident===4){let p=fleet[W.event.slot];place(work[2],p.stand+9,-24+5*sin(phaseE*PI),PI/2)}
 if(incident===8)place(work[3],-82+9*sin(phaseE*PI),-34+12*sin(phaseE*PI),PI/2);
 if(incident===0||med.state==='Unloading'||med.state==='Boarding')place(work[4],89,-29-8*clamp(phaseE*6),-PI/2);
 if(incident===5)place(work[8],-97+25*sin(phaseE*PI),-26,0);
 if(incident===13||W.season!==3&&t%205<40)place(work[7],-91+42*(.5-.5*cos(t*TAU/40)),51,sin(t*TAU/40)>0?0:PI);
 let q=guest;if(air&&['Boarding','Unloading','Refuelling'].includes(q.state)){
 let f=q.state==='Refuelling'?0:clamp(min(q.age/4,((q.state==='Boarding'?18:14)-q.age)/3));
 if(f>0){let x=q.stand-9+5*f;place(work[q.type===5?2:6],x,-23+2*f,0);place(work[10],q.stand-8,-27+3*f,PI/2);place(work[11],q.stand-6,-12);
 for(let i=0;i<4;i++)bit(q.stand-4-i*.72,1,-23+f*3,.68,1,1,i%2?brass:ink)}
 }
 let ride=(t%85)/85;place(work[5],-99-34*(1-clamp(min(ride,1-ride)*3)),-7-65*(1-clamp(min(ride,1-ride)*3)),1.07,-10+10.2*clamp(min(ride,1-ride)*3));work[5].visible=terrain.visible;
 cars.forEach((g,i)=>{let x=((t*(i%2?11:-13)+i*130+700000)%660+660)%660-330;place(g,x,-89+15*sin(x/65)+(i%2?2.4:-2.4),(i%2?0:PI)+.22*cos(x/65),-10.55);g.visible=terrain.visible});
 avatars.forEach((g,i)=>{
 let a=t*.62+i;
 if(i<3)place(g,-43+i*3+sin(a),-33.25,PI/2,26.51);
 else if(i<9)place(g,-27+(i-3)*7+2*sin(a*.37),-34.55,PI/2,1.69);
 else if(i<13){let k=(t+i*21)%93,m=clamp(min(k,86-k)/14);place(g,39+3*(i-9)+m*7,-31-m*3,PI/2,.2+.1*abs(sin(8*t)));if(m<.3)bit(g.position.x+.7,1.8,g.position.z,.43,.5,.42,white)}
 else if(i<17){let p=fleet[i-13],walk=p.state==='Boarding'||p.check>t;g.visible=walk&&p.y===0&&['Parked','Boarding','Unloading','Refuelling'].includes(p.state);
 if(walk)place(g,p.x+cos(a)*7,p.z+sin(a)*5,a+1.57,.15)}
 else if(i<20)place(g,49+(i-17)*5+2*sin(a*.31),54,PI,.12);
 else {g.visible=air&&['Boarding','Unloading'].includes(guest.state);if(g.visible){let f=clamp((guest.age-1-(i-20))/10);if(guest.state==='Unloading')f=1-f;place(g,mix(-4,guest.stand-3,f),-31+10*f,PI, .24+abs(sin(a*12))*.22)}}
 });
 for(let j of [2,4,6,8,10,11]){
 let a=work[j];if(!a.visible)continue;
 let busy=vans.some(v=>v.job&&Math.hypot(v.x-a.position.x,v.z-a.position.z)<5.6);
 if(busy)a.visible=false
 }
 critters.forEach((g,i)=>{
 if(!i)place(g,51+9*sin(t*.15),-30+1.5*cos(t*.3),cos(t*.15)<0?PI:0);
 else place(g,-68+9*sin(t*.44+i+17),48+(i+17)%5,cos(t*.44+i+17)<0?PI:0,.15+max(0,sin(5*t+i+17))*.66)
 });
 tickValley();
 for(let i=0;i<56;i++){
 let a=t*.59+i*17.32,fire=dark>.41&&W.season===1;
 if(W.season!==3)bit(85*sin(i*37)+sin(a)*3,fire?2+sin(a*2):1.4+.8*cos(a*1.2),51+3*sin(i*51)+cos(a),.44,.38,.45,W.season===2?brass:fire?gold:i%2?white:red)
 }
 for(let p of [med,fleet[3],...home.slice(0,3)])if(p.y<11&&spool(p)>.34){
 let h=p.i===3;
 for(let i=0;i<20;i++){let a=i*5.39,r=4+((3*t+i)%6);let x=p.x+(h?cos(a)*r:-r*cos(p.h)+sin(a)*2),z=p.z+(h?sin(a)*r:-r*sin(p.h)+cos(a)*2);if(wet>.1||h||abs(z-R)>10)bit(x,.35+sin(a+t)*.25,z,.59,.24,.3,wet>.1?snow:0xb5ac72)}
 }
 for(let i=0;i<95;i++){
 let a=(t*.17+i*.349)%1;
 tmp.position.set(99*sin(i*14)+wx*a*4, .11+a*.42,52*cos(i*16.39));tmp.scale.set(.74,.15,.34);tmp.updateMatrix();flakes.setMatrixAt(i,tmp.matrix);
 tmp.position.set(118*sin(i*4.29+t*.024),2+3*sin(i*2.1),68*cos(i*1.45));tmp.scale.set(30,2,13);tmp.updateMatrix();haze.setMatrixAt(i,tmp.matrix)
 }
 flakes.count=95;flakes.visible=rain;flakes.instanceMatrix.needsUpdate=haze.instanceMatrix.needsUpdate=true;
 haze.visible=W.fog>.06;haze.material.opacity=.16*W.fog;
 bits.count=idx;bits.instanceMatrix.needsUpdate=true;if(bits.instanceColor)bits.instanceColor.needsUpdate=true;
 place(farplane.g,(t*10%1200)-600,-125,0,92);farplane.g.visible=terrain.visible;
 $('glassHUD').hidden=![6,7].includes(W.view);
 if(W.view===6)$('glassHUD').textContent=regs[current().type]+'   '+Math.round((current().y?current().v:speedOf(current()))*1.944)+' KT   /   '+Math.round(yOf(current())*3.28)+' FT   /   '+heading(current())+'°';
 instrumentPanel();
 if(W.view===7)$('glassHUD').textContent='WINDOW   •   '+routes[current().type].toUpperCase();
}

const lenses=['Isometric','Threshold','Spotter fence','Control tower','Chase','Wing','Cockpit','Passenger window','Drone','Free camera'];
const programs=['Sunday morning','Rush hour','Golden hour','Storm front','Midnight cargo','Airshow weekend','Winter operations','The night shift','A day at Crosswind','Surprise me'];
const frequencies=['All','Ground','Tower','Approach','Weather'];
const ears=['Fence','Apron','Terminal terrace','Control tower','Hangar','Cockpit','Passenger cabin','Where the camera is'];
function fill(id,list){$(id).replaceChildren(...list.map((k,i)=>new Option(k,i)))}
for(let [id,list] of Object.entries({camera:lenses,preset:programs,listen:ears,event:events,visitor:types.slice(4,9),channel:frequencies,season:seasons,weather:climates}))fill(id,list);
let tab=0,shownTarget='',lastRows='';
bindSet('tabs',j=>{tab=j;worldInfo()},0);
const yOf=p=>p.y,heading=p=>pad(Math.round((p.h*180/PI+450)%360)).padStart(3,'0'),fmt=k=>Math.round(k);
$('spotSwitch').onchange=()=>$('spotMode').click();
function syncControls(){$('spotSwitch').checked=W.spot;$('spotMode').textContent=W.spot?'Spotter on':'Spotter off';
 segment('dispatch',+ops.auto);segment('demand',ops.density);$('pixel').setAttribute('aria-pressed',!raw);$('raw').setAttribute('aria-pressed',raw);
 $('strip').hidden=$('demand').hidden=!ops.auto;
 for(let [id,val] of Object.entries({cuts:W.cuts,clockrun:ops.cycle,evolve:ops.climate,extended:W.extended,gentle:W.still,clearance:W.controller,subs:W.sub}))$(id).checked=!!val;
 $('camera').selectedIndex=W.view;$('channel').selectedIndex=W.channel;$('listen').selectedIndex=mic==='fence'?0:mic==='apron'?1:+mic;
 $('hours').selectedIndex=[0,6,9].indexOf(W.hours);
}
function preset(n){
 if(n===9)n=Math.floor(Math.random()*9);
 let [hours,season,w,density,cycle,climate,ev,id]=[
 [8,0,0,0,0,0,null,6],[11,1,1,2,0,1,7,4],[18,2,1,1,0,0,null,7],[15,0,4,1,0,1,null,4],[0,3,2,0,0,0,7,5],[12,1,0,2,0,0,6,8],[9,3,8,1,0,0,12,5],[23,2,1,0,0,1,null,7],[6,0,1,1,1,1,null,4]][n];
 LW.go(1);
 W.season=season;W.hours=0;W.controller=false; ops.day=hours*3600;ops.density=density;ops.force=3.1;ops.angle=atan2(wz,wx);ops.front=t+42;
 daylight(1);lastSky=-1;
 windMode=0;W.wx=w;weather(w);W.snow=n===6?.87:0;W.ice=n===6?.45:0;W.storm=n===3?t+14:0;ops.shower=t+200;
 traffic(false);traffic(true);W.nextVisit=t+6;W.preferred=id;W.nextEvent=t+130;
 if(ev!==null)eventStart(ev);
 if(n===4||n===1)visit(id);
 record(programs[n]);$('note').textContent=programs[n];selectCam(0);syncControls();autoSound();info()
}
$('setScene').onclick=()=>preset(+$('preset').value);
$('camera').onchange=e=>{releaseDirector();selectCam(e.target.selectedIndex)};
$('target').onchange=e=>{W.selected=+e.target.value;if(following)follow(current());worldInfo()};
$('track').onclick=()=>{selectCam(0);follow(current())};
$('collect').onclick=()=>spot();
function spot(){
 let p=current();if(!live(p)||abs(p.x)>210||abs(p.z)>170)return;
 if(!W.sightings.includes(p.type))W.sightings.push(p.type);record('Spotted '+regs[p.type]+', '+p.name);worldInfo()
}
$('shot').onclick=()=>{draw(0,0);let link=document.createElement('a');link.download='Crosswind-'+localTime(ops.day).replace(':','')+'.png';link.href=artPhoto(cvs);link.click()};
for(let [id,key] of Object.entries({extended:'extended',cuts:'cuts',gentle:'still',clearance:'controller',subs:'sub'}))$(id).onchange=e=>{W[key]=e.target.checked;syncControls()};
fill('scheduleAircraft',types.slice(0,4));fill('arrival',[...types.slice(0,3),'Visitor']);fill('gate',['A1','A2','A3','A4']);$('gate').selectedIndex=3;
$('reassign').onclick=()=>{let p=fleet[[0,1,2,4][+$('arrival').value]];$('note').textContent=reassign(p,+$('gate').value);worldInfo()};

$('book').onclick=()=>{
 let p=home[+$('scheduleAircraft').value];
 if(p.state!=='Parked'){$('note').textContent=p.name+' already has an active flight.';return}
 if(!ops.auto)traffic(true);
 p.due=p.plan=max(p.releaseAt,t+Number($('offset').value));syncControls();
 $('note').textContent=p.name+' booked for '+localTime(ops.day+(p.due-t)*dayRate())+', if traffic and weather allow'
};
$('spotMode').onclick=()=>{W.spot=!W.spot;$('spotMode').textContent=W.spot?'Spotter on':'Spotter off';$('note').textContent=W.spot?'Click an aircraft to inspect it and log a sighting.':'Click a parked aircraft to start it.'};
$('trigger').onclick=()=>{const i=+$('event').value;eventStart(i);$('note').textContent=W.queue===null?events[i]:events[i]+' comes next';info()};
$('invite').onclick=()=>{let i=+$('visitor').value+4;W.preferred=i;W.nextVisit=t;
 let ok=visit(i);if(!ok&&!ops.auto)traffic(true);syncControls();$('note').textContent=ok?types[i]+' assigned '+gate(guest)+'.':types[i]+' queued for the next suitable slot at A4.'};
$('runChoice').onchange=e=>{let k=e.target.selectedIndex;if(!k){ops.wind=true;ops.front=t;return}changeWind(k===1?1:0);$('note').textContent='Wind requested for runway '+(k===1?'09':'27')+'. Tower will change ends once the wind settles.'};
$('hours').onchange=e=>W.hours=[0,6,9][e.target.selectedIndex];
$('weather').onchange=e=>{ops.shower=t+150;W.storm=0;weather(+e.target.value);lastSky=-1;syncControls()};
$('season').onchange=e=>W.season=+e.target.value;
$('channel').onchange=e=>{W.channel=+e.target.value;autoSound();if(acoustics)acoustics.queue=[];if(W.channel===4)W.nextAtis=t};
$('listen').onchange=e=>{mic=['fence','apron'][+e.target.value]??+e.target.value;autoSound()};
$('trafficList').onclick=e=>{
 let btn=e.target.closest('button');if(!btn)return;
 let p=fleet[+btn.dataset.slot];W.selected=p.slot;
 let c=btn.dataset.order;
 if(c==='Approve')p.approve=true;
 if(c==='Extend'){p.orbit=t+36;call(null,p.name+', number two. Extend downwind.')}
 if(c==='Next'){for(let a of fleet)if(a!==p&&a.state==='Downwind')a.orbit=t+25;p.orbit=0}
 if(c==='Go around'&&p.state==='Final')go(p,'tower instruction');
 if(c==='Dispatch'&&p.state==='Parked')request(p);
 if(c==='Inspect'){p.check=t+50;call(null,'Maintenance team dispatched.')}
 if(c==='Hold')p.approve=false;
 $('note').textContent=p.name+', '+c.toLowerCase()+' asked';lastRows='';worldInfo()
};
const scope=$('scope'),pen=scope.getContext('2d');let radarHits=[];
function radar(){
 let w=640,h=354,c=pen;
 c.fillStyle='#0e262b';c.fillRect(0,0,w,h);c.strokeStyle='#24484a';c.lineWidth=1;
 function line(x,z,a,b){c.beginPath();c.moveTo(x,z);c.lineTo(a,b);c.stroke()}
 for(let j=0;j<16;j++)line(40*j,0,40*j,h);for(let j=0;j<9;j++)line(0,17+j*40,w,17+j*40);
 for(let i=1;i<=4;i++){c.beginPath();c.arc(320,177,i*80,0,TAU);c.stroke()}
 c.strokeStyle='#38746b';line(320,177,320+355*cos(t*.6),177+355*sin(t*.6));
 c.font='16px monospace';c.fillStyle='#8bbfb4';c.fillText('CW / '+rwy()+'   '+(closed()?'HOLD':'OPEN'),14,23);c.fillText('N ↑',590,23);
 c.strokeStyle='#769f91';c.setLineDash([7,6]);line(78,204,562,204);c.strokeRect(180,108,280,96);c.setLineDash([]);
 c.fillStyle='#a1d5c7';c.fillRect(240,201,160,6);c.fillText('09',209,211);c.fillText('27',409,211);
 radarHits=[];
 for(let p of fleet){
  if(!live(p)||p.state==='Parked'&&p!==current())continue;
  let x=clamp(320+p.x*.89,18,622),z=clamp(177+p.z*.89,38,321),col=p===current()?'#ffce59':'#73efac';
  radarHits.push([x,z,p.slot]);c.fillStyle=c.strokeStyle=col;
  for(let [a,b] of p.track)c.fillRect(320+a*.89,177+b*.89,2,2);
  c.fillRect(x-4,z-4,8,8);line(x,z,x+16*cos(p.h),z+16*sin(p.h));
  let a=clamp(x+(p.slot%2?22:-116),7,522),b=clamp(z+(p.slot%3-1)*41,43,303);
  for(let k of radarHits.slice(0,-1))if(abs(a-k[3])<113&&abs(b-k[4])<33)b+=b>180?-36:36;
  b=clamp(b,40,306);radarHits.at(-1).push(a,b);line(x,z,a+50,b+5);
  c.fillStyle='#0e262b';c.fillRect(a-2,b-15,110,34);c.fillStyle=col;c.fillText(regs[p.type]+' '+heading(p),a,b);c.fillText(fmt(p.y*3.28)+'FT '+fmt(speedOf(p)*1.944)+'KT',a,b+16)
 }
 c.fillStyle='#8bbfb4';c.fillText('LOCAL   /   90 M RINGS',14,340);c.fillText('WIND '+fmt(hypot(wx,wz)*1.944)+' KT',506,340)
}
scope.onclick=e=>{let a=scope.getBoundingClientRect(),x=(e.clientX-a.left)*640/a.width,y=(e.clientY-a.top)*354/a.height;for(let [u,v,i,l,b] of radarHits)if(hypot(x-u,y-v)<16||x>=l&&x<=l+111&&abs(y-b)<19){W.selected=i;break}worldInfo()};
function powerOf(p){if(!live(p)||p.type===8)return 0;return spool(p)*(acoustics?.planes?.[p.slot]?.load??(rolling(p)?clamp(p.power||.1):p.y?clamp(.64+p.vy*.04):p.route.length?.26:.085))}
function speedOf(p){return p.i===3&&p.y?hypot(p.vx,p.vz):rolling(p)?p.gs:p.y?hypot(p.v*cos(p.h)+wx,p.v*sin(p.h)+wz):p.route.length&&!p.wait?p.state==='Pushback'?3.95:6.5:0}
const rows=(id,list)=>{const e=$(id),k=list.join('|');if(e.dataset.k===k)return;e.dataset.k=k;e.replaceChildren(...list.map(([a,b])=>{const d=document.createElement('div'),v=document.createElement('b');d.className='data';d.append(a);v.textContent=b;d.append(v);return d}))};
function worldInfo(){
 $('season').selectedIndex=W.season;$('weather').selectedIndex=W.wx;
 if(!live(current()))W.selected=0;
 for(let p of fleet)if(live(p)&&(!p.lastPt||t>p.lastPt+.8)){p.lastPt=t;p.track.push([p.x,p.z]);if(p.track.length>24)p.track.shift()}
 if(tab===0){
 let list=fleet.filter(live).map(a=>'<option value="'+a.slot+'">'+a.name+', '+regs[a.type]+'</option>').join('');
 if(list!==shownTarget)$('target').innerHTML=shownTarget=list;
 let p=current();$('target').value=p.slot;
 $('track').textContent=following===p?'Release':'Follow';$('collect').textContent=W.sightings.includes(p.type)?'Logged ✓':'Log sighting';$('collect').disabled=abs(p.x)>210||abs(p.z)>170;
 const due=p.state==='Parked'&&p.due==null?'Standing by':scheduleRow(p).html.split('<time>')[1].split('</time>')[0];
 rows('numbers',[[p.name,(p.serviceLabel||p.state)],['Flying to',routes[p.type]],['Pilot',pilots[p.type]],['Speed',fmt(speedOf(p)*1.944)+' kt'],['Height',fmt(p.y*3.28)+' ft'],['Heading',heading(p)+'°'],['Fuel',fmt(p.tank)+'%'],['Next at',due]]);
 radar()
 }else if(tab===1){
 Array.from($('gate').options).forEach((q,i)=>{let p=fleet.find(a=>live(a)&&a.stand===parking[i]);let label='A'+(i+1)+' / '+(p?.name||'Free');if(q.textContent!==label)q.textContent=label});
 let list=fleet.filter(live).map(p=>{let opts=p.state==='Parked'&&!p.visitor?['Dispatch','Inspect']:p.state==='Holding'?[p.approve?'Hold':'Approve']:p.state==='Downwind'?['Next','Extend']:p.state==='Final'?['Go around']:[];
 return '<div class="clearance"><b>'+p.name+', '+(p.serviceLabel||p.state)+'</b>'+opts.map(x=>'<button data-slot="'+p.slot+'" data-order="'+x+'">'+x+'</button>').join('')+'</div>'}).join('');
 if(list!==lastRows)$('trafficList').innerHTML=lastRows=list
 }else if(tab===2){
 {const e=$('history'),k=W.log[0]?.join()+W.log.length;if(e.dataset.k!==k){e.dataset.k=k;e.replaceChildren(...(W.log.length?W.log.slice(0,16).map(([at,s])=>LW.call('',s,at/60)):[LW.call('','Ready for the first flight',ops.day/60)]))}}
 rows('records',types.map((name,i)=>[name,W.totals[i].hours.toFixed(2)+' h, '+W.totals[i].legs+(W.totals[i].legs===1?' flight':' flights')]));
 rows('seen',types.map((name,i)=>[name,W.sightings.includes(i)?regs[i]:'Not yet']));
 }
}
function instrumentPanel(){
 let g=$('gauges');g.hidden=W.view!==6;if(g.hidden)return;
 let c=g.getContext('2d'),p=current();c.clearRect(0,0,530,100);
 c.fillStyle='#11212e';c.fillRect(0,22,530,80);c.fillRect(16,11,498,15);c.fillRect(31,4,468,10);
 c.fillStyle='#314252';c.fillRect(19,17,492,82);
 let v=[(p.y?p.v:speedOf(p))*1.944/65,p.bank,p.y/100,Number(heading(p))/360,powerOf(p)];
 for(let j=0;j<5;j++){
 c.save();c.translate(71+j*97,54);c.fillStyle='#101b29';c.beginPath();c.arc(0,0,33,0,TAU);c.fill();
 if(j===1){c.save();c.beginPath();c.arc(0,0,25,0,TAU);c.clip();c.rotate(-p.bank);c.fillStyle='#53bce4';c.fillRect(-40,-40,80,80);c.fillStyle='#ab6a41';c.fillRect(-40,clamp(21*p.pitch,-18,18),80,55);c.restore();c.fillStyle='#fff7cd';c.fillRect(-18,0,36,2)}
 else{c.save();for(let k=0;k<24;k++){c.fillStyle=k%3?'#92acbf':'#ffeebf';c.fillRect(-1,-28,2,k%3?3:6);c.rotate(TAU/24)}c.restore();c.save();c.rotate(j===3?v[j]*TAU:v[j]*4.72-2.36);c.fillStyle='#ff754b';c.fillRect(-1.7,-22,3.4,27);c.restore()}
 c.fillStyle='white';c.font='11px monospace';c.textAlign='center';c.fillText(['KTS','ATT','ALT','HDG','PWR'][j],0,44);c.restore()
 }
}
// Checkpoints store simulation data only. Rebuild route callbacks on restoration.
const worldKey='crosswind.world.3';let leaving=false;
function dataOnly(obj){
 return Object.fromEntries(Object.entries(obj).filter(([k,v])=>!['g','gear','nav','flash','props','crew','carts','cargo','job','jobs','end','shot','caption','board','track'].includes(k)&&typeof v!=='function'&&!v?.isObject3D))
}
function checkpoint(told){if(!leaving)LW.asLeft(()=>keep(told))}
function keep(told){
 let save={version:3,land:1,kit:1,world:W,ops:dataOnly(ops),fleet:fleet.map(dataOnly),vans:vans.map(a=>({...dataOnly(a),job:a.job?.slot??-1,jobs:a.jobs.map(p=>p.slot),bags:a.cargo.map(c=>c.visible)})),run:lock?.slot??-1,clock:[t,dispatchSeed,rain,wet,dark,dusk,period,dir,wx,wz,windMode,windAge,tail,departures,arrivals,az,el,zoom,raw,mic],prefs:['outline','dither','palette'].map(id=>$(id).checked),levels};
 try{localStorage.setItem(worldKey,JSON.stringify(save));if(told)LW.saved(W.day,ops.day/60)}catch{if(told)LW.cannotSave()}
}
function resumePlane(p){
 if(!p.route.length)return;
 if(p.state==='Line up'){p.end=()=>{p.z=R;p.h=p.d===1?0:PI;p.vy=p.pitch=p.bank=0;p.rollStart=p.x;p.lastHead=-p.d*wx;p.gs=0;p.v=max(0,-p.d*wx);p.power=0;set(p,'Takeoff');call(p,'Rolling on '+rwy(p.d)+'.')}}
 else if(['Vacating','Taxi in'].includes(p.state))p.end=()=>landingService(p);
 else if(p.state==='Pushback'||p.backing)p.end=()=>{
 let end=-p.d*81,d=sign(end-p.x),r=HOLD_Z-L;p.backing=false;set(p,'Taxi out');route(p,[[end-d*r,L],...bend(end-d*r,HOLD_Z,r,-PI/2,d*PI/2)],()=>hold(p))
 };
 else p.end=()=>hold(p)
}

function resume(){
 const a=JSON.parse(localStorage.getItem(worldKey)||'null');if(a?.version!==3)return false;
 let {clock}=a;
 [t,dispatchSeed,rain,wet,dark,dusk,period,dir,wx,wz,windMode,windAge,tail,departures,arrivals,az,el,zoom,raw,mic]=clock;goal=az;
 Object.assign(ops,a.ops,{board:null,caption:null,shot:null,review:0,cut:0});Object.assign(W,a.world,{movies:false});if(!a.kit)Object.assign(ops,{cycle:true,climate:true,wind:true});Object.assign(ops,{camera:false,hold:0,swing:0,rate:1});W.view=0;if(!a.land)W.extended=true;
 lock=fleet[a.run]||null;
 fleet.forEach((p,i)=>{for(let k in dataOnly(p))if(!(k in a.fleet[i]))delete p[k];Object.assign(p,a.fleet[i]);p.track=[];p.crew.forEach(c=>c.visible=false);resumePlane(p)});
 vans.forEach((v,j)=>{
 let data=a.vans[j],p=fleet[data.job];
 Object.assign(v,data,{job:p||null,jobs:data.jobs.map(i=>fleet[i])});v.cargo.forEach((c,i)=>c.visible=data.bags[i]);
 if(v.route.length)v.end=v.route.at(-1)[1]===Z?()=>{v.service=4}:()=>{v.job=null;v.cargo.forEach(c=>c.visible=false)};
 vanStep(v,0)
 });
 lastSky=-1;carry=0;following=null;$('stopFollow').hidden=true;trail=[];sprays=[];
 $('feed').replaceChildren();if(acoustics){acoustics.queue=[];acoustics.speaking?.source.stop();acoustics.busy=0}
 Object.assign(levels,a.levels);mixRows();
 ['outline','dither','palette'].forEach((id,i)=>{$(id).checked=a.prefs[i];$(id).onchange()});
 resize();syncControls();info();
 return true
}
$('save').onclick=()=>checkpoint(true);LW.fresh('field',()=>{leaving=true;localStorage.removeItem(worldKey)});
LW.files({name:'Crosswind',place:'field',day:()=>W.day,data:()=>{checkpoint();return localStorage.getItem(worldKey)},check:d=>d.version===3&&d.fleet?.length===fleet.length&&d.vans?.length===vans.length&&d.world&&d.ops,take:d=>{leaving=true;localStorage.setItem(worldKey,JSON.stringify(d));location.reload()}});
addEventListener('pagehide',()=>checkpoint());setInterval(()=>checkpoint(),12000);
let last=performance.now(),carry=0,lastInfo=0;
W.still=reduced.matches;try{if(!resume())traffic(true)}catch(e){console.warn(e);leaving=true;localStorage.removeItem(worldKey);location.reload()}
daylight(1);syncControls();

new ResizeObserver(resize).observe(stage);window.addEventListener('resize',resize);resize();
let frameCost=0,frameCount=0;
function animate(now){
 let elapsed=clamp((now-last)/1000,0,.25);last=now;
 if(!document.hidden&&elapsed&&t>2&&!paused){
 frameCost+=elapsed;if(++frameCount>=64){
 let avg=frameCost/frameCount,k=quality?avg>.024:avg>.049;
 if(+k!==quality){quality=+k;sun.shadow.mapSize.setScalar(quality?768:1536);sun.shadow.map?.dispose();sun.shadow.map=null;resize()}
 frameCost=frameCount=0
 }}
 let dt=paused||document.hidden?0:elapsed*ops.rate;let from=t;
 carry+=dt;while(carry>=1/60){sim(1/60);carry-=1/60}
 dt=t-from;
 az=mix(az,goal,1-Math.exp(-elapsed*9));
 if(now-lastInfo>120){info();lastInfo=now}
 updateAudio(dt);draw(dt,paused?0:elapsed);$('loading').hidden=true;requestAnimationFrame(animate)
}
document.addEventListener('visibilitychange',()=>{last=performance.now();carry=0});
// Now and then on a dry, bright day a small plane tows a banner past. Pressing it leads to Flat White, the coffee row on the home page.
const ad=group(),tug=makeAir(5),cloth=new T.PlaneGeometry(84,10.7,40,1),paints=[];bake();ad.rotation.y=.43;ad.visible=tug.gear.visible=tug.nav.visible=tug.flash.visible=false;ad.add(tug.g);tug.g.scale.setScalar(1.25);
document.fonts.load('24px Field').catch(()=>0).then(()=>{
 const c=document.createElement('canvas');c.width=236;c.height=30;const x=c.getContext('2d');x.fillStyle='#fffdec';x.fillRect(0,0,236,30);x.fillStyle='#d4432d';x.fillRect(0,0,236,3);x.fillRect(0,27,236,3);x.fillStyle='#243451';x.font='24px Field';x.textBaseline='middle';x.textAlign='center';x.fillText('BUY ME A COFFEE',118,16);
 for(const back of [0,1]){const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.magFilter=T.NearestFilter;if(back){map.wrapS=T.RepeatWrapping;map.repeat.x=-1} // readable from both sides
  const m=new T.Mesh(cloth,new T.MeshBasicMaterial({map,side:back?T.BackSide:T.FrontSide}));m.position.set(-68,1.5,0);m.castShadow=!back;ad.add(m);paints.push(m.material)}
 const rope=new T.Mesh(unit,new T.MeshBasicMaterial({color:ink}));rope.scale.set(17,.35,.35);rope.position.set(-18,1.5,0);ad.add(rope)});
let adWait=5,adAt=0,adEnd=0;
function banner(dt){
 if(!ad.visible){adWait-=dt;if(adWait>0||rain||W.wx===5||W.wx===8||dark+dusk>.35||reduced.matches||W.still||document.querySelector('.cine'))return;const half=iso.right*zoom;adAt=-half-15;adEnd=half+120;ad.visible=true}
 adAt+=dt*17;if(adAt>adEnd){ad.visible=false;adWait=80;return}
 ad.position.set(adAt*cos(.43),68+sin(t*.8)*.8,-adAt*sin(.43));tug.props.forEach(r=>r.rotation.x+=dt*33);tug.g.rotation.x=sin(t*.9)*.05;paints.forEach(m=>m.color.copy(tone(0xffffff,0xffc9a0,0x5a6a90)));
 const a=cloth.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,sin(a.getX(i)*.13+t*3)*1.6);a.needsUpdate=true}
function onBanner(x,y){
 if(!ad.visible)return false;const at=v=>{const p=ad.localToWorld(new V(v,1.5,0)).project(cam);return p.z<1?[(p.x+1)*width/2,(1-p.y)*height/2]:null},a=at(-110),b=at(10),h=at(0);if(!a||!b)return false;
 const dx=b[0]-a[0],dy=b[1]-a[1],n=dx*dx+dy*dy,u=clamp(((x-a[0])*dx+(y-a[1])*dy)/n);return hypot(x-a[0]-u*dx,y-a[1]-u*dy)<max(14,sqrt(n)*.062)}
const coffee=()=>document.documentElement.classList.contains('preview')||parent!==window?parent.postMessage({world:'crosswind',type:'go',to:'flat-white'},location.origin):location.assign('../#flat-white');
let over=false;addEventListener('message',e=>{if(e.source!==parent||e.origin!==location.origin)return;if(e.data.type==='sleep')over=false;if(!['tap','point'].includes(e.data.type))return;
 const on=onBanner(e.data.x,e.data.y);if(e.data.type==='tap'){if(on)coffee()}else if(on!==over){over=on;parent.postMessage({world:'crosswind',type:'over',on},location.origin)}});
// The whole island on the home page, and your own view back when you step inside
LW.home({kept:[()=>({w:{view:W.view,fx:W.fx,fy:W.fy,fz:W.fz,yaw:W.yaw,tilt:W.tilt},az,el,zoom,raw}),k=>{Object.assign(W,k.w);az=goal=k.az;el=k.el;zoom=k.zoom;raw=k.raw}],
 view:[()=>[roam.clone(),focus.clone(),following],v=>{roam.copy(v[0]);focus.copy(v[1]);following=v[2]}],
 front(){W.view=0;az=goal=.43;el=.601;zoom=1;raw=false;roam.set(0,0,0);focus.set(0,3,0);following=null},after(){resize();syncControls()}});
info();animate(last);
