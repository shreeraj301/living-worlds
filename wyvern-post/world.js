// Wyvern Post engine. The interface around it lives in index.html and ../shared.
import * as T from 'three';
import {createWyvernPostPeaks} from './wyvern-post-peaks.js';
const $=id=>document.getElementById(id)
const split=s=>s.split('|'),{sin,cos,PI,abs,min,max,sqrt,hypot,floor,atan2}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,u)=>a+(b-a)*u,rad=PI/180,wrap=a=>atan2(sin(a),cos(a)),arr=(n,f)=>Array.from({length:n},(_,i)=>f(i)),pick=(a,i)=>a[(i%a.length+a.length)%a.length],
names=split('Kestrel-W|Brimstone|Gale-3|Pip|Tundra|Talon-7|Mule-Drake|Scout-2|Healer-1|Barge-Wing'),towns=split('Ironpass|Redcliff|Valehaven|Elm Tor|Northreach|Highcourt|Stoneford|Wind Gap|Bellcross|Greyharbor'),
weather=LW.skies,seasons=split('Spring|Summer|Autumn|Winter'),events=split('Brimstone sneezes sparks|Mountain rescue|Wild eagle|Sudden whiteout|Snapped strap|Meat convoy|Royal postal pageant|Visiting ice wyvern|Fire drill|Nesting squabble|Glider on the winch|Late royal letter'),presets=split('Misty Dawn Mail|Express Dispatch Rush|Golden Hour Thermals|Ridge Gale Hold|Midnight Brazier Watch|Royal Postal Pageant|Winter Frost Perches|The Night Courier Shift|A Day at Wyvern Post|Surprise Me'),
cameras=split('Classic isometric|Ramp threshold|Gallery spotter|Signal Spire|Wyvern chase|Wing-tip thermal|Rider saddle|Roost interior|Crag drone|Free camera'),
ears=split('Spectator gallery|Postal Sorting Keep|Signal Spire|Vaulted roost|Wyvern saddle|Ramp cliff-edge|Free camera'),
channels=split('Auto-monitor|Spire Control|Roostway Ground|Ridge Approach|Thermal / Weather'),
roles=split('Autonomous|Rookery Master|Guild Postmaster|Beast Spotter'),
jobs=split('Meat trolley|Water wagon|Mail cart|Foam tender|Saddle hoist|Claw tools|Brazier cart|Stretcher|Sweeper|Winch|Supply mule|Broth cart'),
stage=split('Guiding|Folding|Unloading|Feeding|Grooming|Inspection|Loading|Saddling|Ready'),
bays=[-8,0,8,14,-14],heavy=i=>i===1||i===9,glide=i=>i===2||i===7,base=i=>[0,1,2,3,7].includes(i), pad=i=>String(floor(i)).padStart(2,'0'),hm=t=>pad(t%1440/60)+':'+pad(t%60),
colors=split('c14128|7f302b|dfad58|449d78|9ddddd|bc2538|957044|d8ae6c|e4d4bb|675083'),
flight=split('Upwind|Thermal|Base|Final|Go around|Holding|Inbound|Display|Rescue'),
onAir=m=>flight.includes(m.state),dist=(m,x,z)=>hypot(m.x-x,m.z-z)
let S,sink=()=>{},simSeed=9128
function random(){return (S.seed=(Math.imul(S.seed,1664525)+1013904223)>>>0)/4294967296}
function fresh(seed=simSeed){
S={seed,t:0,time:512,day:1,season:0,w:0,wind:270,kt:14,dir:-1,flip:0,water:46,meat:45,wet:0,snow:0,delivered:0,auto:true,autoTime:true,history:[],log:[],sparks:[],trail:[],lock:-1,event:-1,end:0,rare:53,cool:Array(12).fill(0),next:128,serial:13,fire:0,scorch:0,light:0,bolt:80,forced:-1,watch:0,sight:[],survey:0,queue:[],crew:arr(48,j=>({id:j,role:j%11,shift:j%3,visits:0})),rotas:[],hits:0,visits:[],carts:arr(12,i=>({p:i*5.86,stop:0,runs:0})),fleet:[]}
S.fleet=names.map((n,i)=>{
let b=[0,1,3,2,-1,-1,-1,4,-1,-1][i],x=b<0?40:bays[b]
return {i,n,b,x,z:b<0?18:-1.25,y:b<0?10:0,a:PI/2,yaw:0,v:0,vy:0,roll:0,state:i===6?'Hauling':b<0?(i===4?'Inbound':'Away'):'Saddling',step:[7,3,6,4,0,0,0,6,0,0][i],age:0,due:[4,23,13,40,12,38,0,58,120,83][i],mass:[12,68,5,7,24,9,80,1,17,76][i],cargo:i===6?'Larder':b<0?'Inbound':i===0?'Clerk':'Rack',id:i+4,hours:0,exp:0,st:90,hun:23,risk:i===1?45:4,po:0,cycles:0,wait:0,target:-1,phase:0,flap:0,shake:0}})
S.fleet.forEach(m=>{if(m.b>=0)m.state=stage[m.step]})
S.fleet[6].y=-12
info('Morning shift. The Ironpass mail is ready')
}
function info(s){S.log.unshift(hm(S.time)+'  '+s);S.log.length=min(S.log.length,48)}
function say(m,l,ch=0){sink('say',m,l,ch|| (l>=39||l>=28?2:l>=14?3:1))}
function change(m,state,l=-1){m.state=state;m.age=0;m.wait=0;if(l>=0)say(m,l)}
function sky(w){S.w=w;S.next=S.t+100+random()*180;S.kt=w===7?38:w===6?28:8+floor(random()*12);S.history.unshift(hm(S.time)+' '+weather[w]);S.history=S.history.slice(0,28);info(weather[w]+' over the ridge');S.bolt=S.t+2}
function reverse(){S.wind=(S.wind+180)%360;S.flip=0;info('Wind shift · checking ramp')}
function block(){return S.w===6?'Lightning hold':S.fire>S.t?'Foam response':S.event===2?'Eagle hold':S.event===8?'Pump drill':S.event===9?'Handlers on apron':''}
function lift(x,z){let u=0;for(let j=0;j<3;j++){let dx=x-thermalX(j),dz=z-thermalZ(j);u+=max(0,1-(dx*dx+dz*dz)/221)}return u*strength()}
function thermalX(j){return (j-1)*29+4*sin(S.t*.04+j)}
function thermalZ(j){return [18,26,-16][j]+4*cos(S.t*.08+j)}
function strength(){return [4,3+sin(S.t*.12),1.7,1.3,.95,1.5,.4,2,1.2][S.w]*(S.season===1?1.24:1)*(.54+.46*max(0,sin((S.time-360)*PI/720)))}
function request(i,priority=1){
let m=S.fleet[i];m.po=priority;m.due=S.t
if(m.state==='Away'){m.x=-S.dir*42;m.z=10;m.y=14;m.cargo='Inbound';change(m,'Inbound',20)}
if(i===6)m.boost=1;if(onAir(m)&&m.state==='Thermal')m.fast=true
info(m.n+' · '+(onAir(m)?'approach requested':'dispatch requested'))
}
function eventStart(j,force=false){
if(S.event>=0&&!force)return
if(S.event>=0)eventEnd()
S.event=j;S.end=S.t+[17,52,13,26,19,30,42,45,15,14,23,24][j];S.cool[j]=S.t+300;S.rare=S.end+35+random()*65;info(events[j])
let F=S.fleet,m=F[1]
if(j===0){m.shake=2;S.sparks.unshift(hm(S.time)+' · '+(S.wet<.3?'Dry hay':'Wet apron'));S.sparks.length=min(30,S.sparks.length);S.fire=S.t+(S.wet<.3?13:4);S.scorch=1;sink('spark',m)}
if(j===1){let q=F[8];q.mission=true;request(8,9);if(q.state==='Inbound'||q.state==='Holding'){q.cargo='Stretcher';change(q,'Rescue',11)}}
if(j===2){request(7,5);sink('cry',F[7])}
if(j===4){let a=F.find(x=>x.state==='Run'&&x.v<4)||F.find(x=>x.state==='Taxi out')||F.find(x=>x.state==='Ready')||F.find(x=>x.b>=0&&!onAir(x)&&x.i!==S.lock);if(a){a.repair=true;if(['Run','Taxi out'].includes(a.state))change(a,'Abort',8);else change(a,'Repair',30)}}
if(j===5)request(6)
if(j===6){[0,3].forEach(i=>request(i,6))}
if(j===7)request(4,6)
if(j===10){let a=F[2];if(S.lock===2)S.lock=-1;a.b=3;a.x=19;a.z=13;a.y=-6;a.v=0;change(a,'Winch');sink('chain',a)}
if(j===11){F[5].late=true;request(5,8)}
}
function eventEnd(){if(S.event===10){let a=S.fleet[2];if(a.state==='Winch'){a.x=14;a.z=-1.25;a.y=0;service(a,0)}}S.event=-1}
function service(m,k){
m.step=k;change(m,stage[k])
let i=m.i
if(k===0)say(m,28)
if(k===2){if(m.cargo==='Patient'){m.mission=false;info('Patient transferred to healers')}m.cargo='Sorting Keep';say(m,42)}
if(k===3){S.water=max(0,S.water-1);S.meat=max(0,S.meat-(glide(i)?0:1));m.hun=0;say(m,31)}
if(k===4)say(m,30)
if(k===5){m.risk=m.i===1?38:3;say(m,35)}
if(k===6){m.id=++S.serial;m.cargo='Clerk';m.due=max(m.due,S.t+6);S.rotas.unshift([m.id,S.day,hm(S.time+(m.due-S.t)),i]);S.rotas.length=min(35,S.rotas.length);say(m,39+floor(random()*3))}
if(k===7){m.cargo='Pannier';say(m,43)}
if(k===8){m.cargo='Pannier';m.st=100;say(m,22)}
}
function move(m,x,z,v,dt){
let d=dist(m,x,z),f=min(1,dt*v/(d||1));if(d>.05)m.a+=cl(wrap(atan2(z-m.z,x-m.x)-m.a),-dt*5,dt*5)
m.x+=(x-m.x)*f;m.z+=(z-m.z)*f;m.v=v;return d<dt*v+.015
}
function air(m,dt){
let {i,age,state:s}=m,d=m.d||S.dir,tx,tz,h=10,rate=glide(i)?.68:heavy(i)?.61:i===3?1.48:1.04
m.hours+=dt/3600;m.st=max(2,m.st-dt*(glide(i)?.2:.46));m.hun=min(100,m.hun+dt*.32)
if(s==='Final'){
let q=cl(age/7),k=1-(1-q)**1.55
m.x=m.fx+(d*9-m.fx)*k;m.z=m.fz+(10-m.fz)*k;m.y=m.fy*(1-k)+sin(PI*k)*.65;m.a=atan2(10-m.fz,d*9-m.fx)+sin(PI*q)*S.kt*.004;m.roll*=.96;m.v=hypot(m.fx-d*9,m.fz-10)*1.55/7*(1-q)**.55;m.flap=q>.65?1:.12
if((block()||m.go)&&q<.99){m.go=false;S.lock=-1;change(m,'Go around',4);info(m.n+' · going around');return}
if(q===1){m.y=0;m.exp++;m.shake=S.wet*2;sink('land',m);change(m,'Landing',21);m.p=0}
return
}
if(s==='Upwind'||s==='Go around'){tx=d*38;tz=14;h=9;if(age>4)change(m,'Thermal',18)}
else if(s==='Inbound'){tx=0;tz=25;if(age>7)change(m,'Holding',20)}
else if(s==='Thermal'||s==='Display'||s==='Rescue'){
let a=age*.48;tx=thermalX(d<0?0:2)+cos(a)*9;tz=thermalZ(d<0?0:2)+sin(a)*9;h=12+4*sin(a*.48)
if(s==='Rescue'){tx=-35;tz=-16;h=15;if(age>15){m.cargo='Patient';change(m,'Base',27);info('Healer-1 · stretcher returning');return}}
if(S.event===6){tx=32*cos(a+i);tz=18+10*sin(a+i);h=9+7*sin(a*2+i)}
if(age>(m.fast?4:i===3?6:16)&&S.event!==6){
m.fast=false;if(m.cargo==='Pannier'){S.delivered++;S.trail.unshift({id:m.id,route:towns[i],day:S.day,at:hm(S.time)});if(S.trail.length>50)S.trail.pop();m.cycles++;m.cargo='Delivered';say(m,46);info(m.n+' · '+towns[i]+' delivered')}
if(!base(i)){m.b=-1;m.due=S.t+45+random()*100;m.po=0;change(m,'Away');return}
change(m,'Base',16)
}
}else{tx=-S.dir*30+cos(age*.33)*7;tz=12+sin(age*.33)*7;h=7+i*.74;if(s==='Base'&&age>4)change(m,'Holding',20)}
if(i===7&&S.event===2){tx=15*sin(S.t*.68);tz=10;h=6}
if(s==='Holding'){tz=7+i*2.06+sin(age*.33)*4;h=6+i*1.39}
let da=wrap(atan2(tz-m.z,tx-m.x)-m.a),bank=cl(da*1.4,-1,1)*rate
m.roll+=cl(bank-m.roll,-dt*2,dt*2);m.a+=m.roll*dt
let up=lift(m.x,m.z),error=h-m.y,fl=glide(i)?0:cl(.36+.09*error-.19*up+.12*abs(m.roll))
m.flap=fl
let launch=s==='Upwind'&&age<2,thrust=glide(i)?0:fl*6,drag=(.043+S.wet*.009+m.mass*.00008)*m.v*m.v
m.v=cl(m.v+(thrust-drag-.3*m.vy)*dt,glide(i)?5:3.8,11)
let accel=m.v*m.v*.064+fl*4+up-3.45-abs(m.roll)*.7-m.vy*1.3+(glide(i)?1.52:0)
if(launch&&glide(i))accel+=.44; m.vy=cl(m.vy+dt*accel,-2.8,3.6)
m.y=cl(m.y+dt*m.vy,launch?max(-.8,age*1.7-1):min(h,3+age*1.8),21)
m.x+=dt*(m.v*cos(m.a)-sin(S.wind*rad)*S.kt*.027);m.z+=dt*(m.v*sin(m.a)-cos(S.wind*rad)*S.kt*.027)
if(i===7){S.survey=up;S.observed=S.t}
}
function ground(m,dt){
let {i,state:s,age,b}=m,d=m.d||S.dir
if(i===6){let a=(m.phase+=dt*(m.boost?.08:.024)),q=(1-cos(a))* .5;m.x=22-7*q+sin(q*18)*2;m.z=4-13*q;m.y=-14*(1-q);m.a=atan2(-13,36*cos(q*18)-7)+(sin(a)<0?PI:0);if(q>.998&&!m.unloaded){m.cycles++;S.meat=min(80,S.meat+20);S.water=min(80,S.water+23);m.unloaded=true;m.boost=0;info('Supply cart · larder restocked');say(m,47)}if(q<.1)m.unloaded=false;return}
if(s==='Away'){if(S.t>m.due){m.x=-S.dir*44;m.y=13;m.z=9;m.cargo='Inbound';change(m,'Inbound',26)}return}
if(s==='Winch'){let u=cl((age-3)/16);m.y=-6+6*cl(u*2);m.x=19-5*cl(u*2-1);m.z=13-14.25*cl(u*2-1);return}
if(s==='Repair'){if(age>9){m.repair=false;service(m,4)}return}
if(s==='Abort'){if(move(m,bays[b],-1.25,3,dt)){S.lock=-1;change(m,'Repair',30)}return}
if(s==='Landing'||s==='Taxi in'||s==='Taxi out'){
let incoming=s!=='Taxi out',x=bays[b],path=incoming?[[14*d,10],[17*d,10],[17*d,5],[x,5],[x,-1.25]]:[[x,5],[-17*d,5],[-17*d,10]]
if(m.p===0&&incoming){if(age<.65)return}
if((s==='Taxi out'&&m.p===0&&m.z<.6||s==='Taxi in'&&m.p===4&&m.z>3.92)&&S.carts.some(c=>c.p<28&&abs(14-c.p-m.x)<2.42)&&age<4.5)return
let [gx,gz]=path[m.p];if(move(m,gx,gz,(heavy(i)?3:4.5)*(s==='Landing'?1+S.wet*.45:1),dt)){
m.p++;if(s==='Landing')change(m,'Taxi in',10)
if(m.p>=path.length){if(incoming){S.lock=-1;m.a=PI/2;m.v=0;m.po=0;service(m,0);m.due=S.t+24+random()*26}
else{m.v=0;m.a=d===1?0:PI;change(m,'Run',pick([0,1,13],m.cycles));sink('horn',m);info(m.n+' · ramp '+(d<0?27:'09'))}}}
return}
if(s==='Run'){
if(age<1.55||block()&&m.v===0||m.late&&i===5&&age<6)return
m.late=false;m.v+=dt*(glide(i)?6.1-m.v*.14:heavy(i)?1.42:2.18)/(1+.32*S.wet+m.mass*.001)
m.x+=d*m.v*dt;m.flap=.85
if(m.x*d>(heavy(i)?20:glide(i)?15:12)+S.wet*2){S.lock=-1;if(!glide(i))m.b=-1;m.vy=glide(i)?3.5:-1.65;m.y=.15;m.po=0;change(m,'Upwind',14+m.cycles%2);sink('leap',m)}
return}
m.v=0;m.flap=0;m.st=min(100,m.st+dt*2)
if(s==='Ready'&&i===1&&m.risk>74&&S.event<0&&S.cool[0]<S.t){eventStart(0);m.risk=8}
if(s==='Ready'&&i===1&&m.risk>50&&age>3&&m.shake===0&&random()<dt*.033){m.shake=.76;sink('spark',m)}
if(s!=='Ready'&&age>[1,2,3,4,3,2,3,3][m.step])service(m,m.step+1)
else if(s==='Saddling'&&age>1.7)m.cargo='Pannier'
}
function schedule(){
if(S.lock>=0||block())return
let best=-1,top=-1
for(let m of S.fleet){
let inc=m.state==='Holding'
if(!inc&&(m.state!=='Ready'||S.t<m.due||m.i===2&&S.w===7||S.manual&&!m.po||S.meat<=0&&!glide(m.i)))continue
if(inc&&m.b<0&&[0,1,2].every(b=>S.fleet.some(a=>a.b===b)))continue
if(inc&&m.x*S.dir>-18)continue
let score=m.po*12+m.age+(m.i===7&&S.t-(S.observed||0)>80&&S.fleet[1].state==='Ready'?20:0)+(inc?28+(100-m.st)*.25:0)
if(score>top){top=score;best=m.i}
}
if(best<0)return
let m=S.fleet[best];S.lock=best;m.d=S.dir;m.p=0
if(m.state==='Holding'){if(m.b<0)m.b=[0,1,2].find(b=>!S.fleet.some(a=>a.b===b));m.fx=m.x;m.fy=m.y;m.fz=m.z;change(m,'Final',2+m.exp%2)}
else change(m,'Taxi out',7)
}
function tick(dt){
S.t+=dt;if(S.autoTime)S.time+=dt*(S.rate||1)
if(S.time>=1440){S.time-=1440;S.day++;for(let c of S.crew)c.visits++;if(S.day%4===0)S.season=(S.season+1)%4}
if(S.auto&&S.t>S.next){sky(floor(random()*9));if(random()<.45)reverse()}
if(S.w===6&&S.t>S.bolt){S.light=1;S.bolt=S.t+6+random()*9;sink('thunder',S.fleet[0])}
S.light=max(0,S.light-dt*3);S.wet=cl(S.wet+dt*([3,4,6].includes(S.w)?.064:-.008));S.snow=cl(S.snow+dt*(S.w===8?.052:-.012));S.scorch=max(0,S.scorch-dt*.003)
if((S.wind>=180?-1:1)!==S.dir){S.flip+=dt;if(S.flip>5&&S.lock<0){S.dir*=-1;info('Active ramp '+(S.dir<0?27:'09'));S.flip=0}}
if(S.event>=0&&S.t>S.end)eventEnd()
if(S.meat<10&&!S.fleet[6].boost&&S.event<0)eventStart(5);if(S.t>S.rare){let j=floor(random()*12);if(S.cool[j]<S.t&&(j!==0||S.fleet[1].state==='Ready')&&(j!==9||S.season===0)&&(j!==10||onAir(S.fleet[2]))&&(j!==4||S.lock>=0))eventStart(j);else S.rare=S.t+7}
for(let m of S.fleet){m.age+=dt;m.shake=max(0,m.shake-dt);if(m.i===1)m.risk=cl(m.risk+dt*(m.state==='Ready'?1.2:.05),0,100)
if(onAir(m))air(m,dt);else ground(m,dt)
if(m.i!==6)m.phase+=dt*(onAir(m)?(2+6*m.flap)*(heavy(m.i)?.74:m.i===3?1.36:1):m.v*2+1)
if(S.lock===m.i&&m.age>90&&!block()&&m.state!=="Run"){S.lock=-1;m.x=bays[m.b];m.z=-1.25;m.y=0;service(m,0);S.watch++;info(m.n+' · lane recovered')}
}
if(!S.counter||--S.counter===0){S.counter=12;schedule()}
for(let c of S.carts){
let p=c.p,x=p<28?14-p:p<36?-14:p<64?p-50:14,m=S.fleet[S.lock]
let next=S.carts[(S.carts.indexOf(c)+1)%12]
if((next.p+72-p)%72<2.95)continue
if(p<28&&m&&x>m.x+2.45&&x<m.x+3.6&&abs(m.z-2)<4.5)continue
if(c.stop>S.t)continue
if(p<28&&m&&abs(x-m.x)<2.45&&abs(m.z-2)<4.5){c.p+=dt*2.6;continue}
if(p<28&&abs((x+8)%8)<.024&&abs(x)<9&&(!c.last||S.t>c.last+6)){let q=S.fleet.find(a=>a.b>=0&&abs(a.x-x)<.7&&a.z<0);if(q){c.last=S.t;c.runs++;c.stop=S.t+1.08}}

c.p=(p+dt*2.12)%72
}
}
fresh()

const P={raw:false,dither:false,ext:true,sub:true,ear:6,chan:0,motion:matchMedia('(prefers-reduced-motion:reduce)').matches,dof:false,cuts:true,vol:.65,air:1,beasts:1,speech:1,theme:false,role:0,cam:0,id:0,cin:false,speed:1}
let seed=991,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),choice=a=>a[floor(rand()*a.length)]
const V=(...a)=>new T.Vector3(...a),C=c=>new T.Color(c),scene=new T.Scene(),canvas=$('screen'),renderer=new T.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true}),ortho=new T.OrthographicCamera(-30,30,20,-20,-140,300),persp=new T.PerspectiveCamera(60,1,.12,260),sun=new T.DirectionalLight(0xffdcaa,2),ambient=new T.HemisphereLight(0xfff1e2,0xd9a699,1.68)
scene.add(ambient,sun);scene.fog=new T.Fog(0xffddba,98,165)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-34,right:34,top:32,bottom:-32,near:1,far:125});sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.00042;sun.shadow.normalBias=.035
let geom=new T.BoxGeometry(),mat=new T.MeshLambertMaterial(),unlit=new T.MeshBasicMaterial(),tmp=new T.Object3D(),mx=new T.Matrix4(),root=null,batch,idx,cache={},all=[]
function buffer(n,material=mat,cast=true){
let b=new T.InstancedMesh(geom,material,n);b.castShadow=cast;b.receiveShadow=true;b.frustumCulled=false;scene.add(b);all.push(b);return b}
function use(b){batch=b;idx=0}
function finish(){batch.count=idx;batch.instanceMatrix.needsUpdate=true;if(batch.instanceColor)batch.instanceColor.needsUpdate=true}
function color(c){return c.isColor?c:cache[c]||(cache[c]=C(typeof c==='string'?'#'+c:c))}
function B(x,y,z,w,h,l,c,rz=0,ry=0,rx=0){
tmp.position.set(x,y,z);tmp.scale.set(w,h,l);tmp.rotation.set(rx,ry,rz,'YZX');tmp.updateMatrix()
batch.setMatrixAt(idx,root?mx.multiplyMatrices(root,tmp.matrix):tmp.matrix);batch.setColorAt(idx++,color(c))}
function at(x,y,z,a=0,roll=0,tilt=0,size=1){tmp.position.set(x,y,z);tmp.rotation.set(roll,-a,tilt,'YZX');tmp.scale.setScalar(size);tmp.updateMatrix();root=tmp.matrix.clone()}
let rock=buffer(16000),build=buffer(14000),roofing=buffer(5500),foliage=buffer(6000),live=buffer(9000),glows=buffer(3500,unlit,false),fx=buffer(3500,unlit,false)
const stone=split('b79d85|c5ac8f|d7bf9d|aa9584|c6b195'),iron='353b44',oak='76402b',light='cf8848',red='bc3820',tile='254556',gold='edaa3c',white='fff0c5',dark='422e31',moss='739052',slates=split('514657|685965|817075|766372|61586a|4d4a5d'),grass=split('839548|697e40|a9af59|a7a24d')
use(rock)
for(let x=-21;x<=21;x+=2)for(let z=-12;z<=12;z+=2){
let edge=abs(x)>19||abs(z)>10;if(abs(x)>19&&abs(z)>10)continue
let h=4+rand()*5+(1-abs(x)/22)*4
B(x,-h/2-.25,z,2.02,h,2.02,choice(slates))
if(edge)for(let j=0;j<6;j++){
let xx=x+rand()*2-1,zz=z+rand()*2-1,k=h*(.4+rand()*.84),w=.44+rand()*1.55
B(xx,-k/2-rand()*.65,zz,w,k,w,choice(slates))
if(rand()<.86)B(xx,-.66-rand()*.66,zz,w+.12,rand()*1.6+.52,w+.08,choice(grass))}
B(x,-.36,z,2,.56,2,(abs(x)>17||z<-9)?choice(grass):choice(stone))}
for(let i=0;i<2200;i++){
let x=rand()*42-21,z=rand()*25-12.5
if(abs(x)>19&&abs(z)>10)continue
B(x,-.073,z,rand()*.75+.13,.022,rand()*.32+.08,abs(x)>17||z<-9?choice(grass):choice(stone))}
function rail(x,z,w,y=0){
for(let k=-w/2;k<=w/2;k+=1.4)B(x+k,y+.52,z,.15,1.17,.15,oak)
for(let h of [.38,.94])B(x,y+h,z,w,.14,.16,light)}
for(let d of [-1,1]){
for(let i=0;i<6;i++)B(21*d,-.7-i*.57,10,8-i*1.15,.62,5.2,choice(slates))
for(let j=0;j<3;j++)B(22*d,-3,9+j,1,8,.44,oak,-d*.65)
}
B(0,-.32,10,51,.58,5.35,iron)
for(let i=-25;i<=25;i++){B(i,-.055,10,.978,.1,4.8,choice(['74646a','72636a','807072','776a70']))
if(abs(i)<18&&i%3===0)B(i,.012,10,1.5,.028,.15,white)
for(let d of [-1,1]){B(i,.05,10+2.45*d,.98,.18,.22,abs(i)%4<2?white:red);B(i,.02,10+d*1.99,1,.05,.08,gold)
if(abs(i)>21)B(i,.02,10+.31*d+(i%2)*.53,.35,.04,2.45,white)}}
let digits=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001001001001','111101111101111','111101111001111']
function num(text,x,y,z,s,c,flat=false){[...text].forEach((n,i)=>[...digits[+n]].forEach((a,j)=>{if(+a){let u=(i*4+j%3-3)*s,v=(2-floor(j/3))*s;flat?B(x+u,y,z-v,s,.06,s,c):B(x+u,y+v,z,s,s,.07,c)}}))}
num('09',-19,.045,10,.45,white,true);num('27',19,.045,10,.45,white,true)
for(let x=-24;x<=24;x+=3)for(let z of [7.5,12.5]){B(x,.35,z,.26,.7,.26,iron);B(x,.72,z,.49,.19,.49,oak)}
for(let x of [-17,-8,8,17]){B(x,-.035,5,2.6,.09,4.8,'9e8268');for(let d of [-1,1]){B(x+d*1.48,.44,6.55,.17,.96,.17,oak);B(x+d*1.48,.97,6.55,.27,.19,.27,gold)}}
for(let x=-17;x<=17;x+=2)B(x,.002,5,1,.05,.09,white)
for(let x of [-18,-12,12,18]){B(x,-1.7,12.86,.87,.86,.9,iron);B(x,-1.5,13.2,.9,.14,1.25,'878e8b')}
for(let j=0;j<92;j++){
let x=rand()*43-21.5,h=rand()**2*4,z=13.18+rand()*.4
B(x,-.55-h*.5,z,.25+rand()*.46,h+.4,.32,choice(['56713c','638341','99a747','406345']))
if(j%4===0)B(x,-.63-h,z+.21,.28,.35,.24,'cd924e')}
for(let d of [-1,1]){
for(let x of [-16,16]){
for(let q of [-1,1]){B(x,1.3,10+q*2.46,.29,2.6,.32,oak);B(x,2.36,10+q*2.46,.53,.59,.54,gold);B(x,2.78,10+q*2.46,.64,.23,.66,tile)}
B(x,3.13,10+d*2.46,.32,.62,.32,iron);B(x-d*.37,3.58,10+d*2.46,1.13,.24,.26,light,d*.34)}
B(d*16,.24,12.65,3.5,.19,.16,oak);B(d*16,.24,7.36,3.5,.19,.16,oak)}
finish()
use(build)
function post(x,y,z,h,w=.4){B(x,y+h/2,z,w,h,w,oak);for(let j of [.18,h-.24])B(x,y+j,z,w+.14,.24,w+.15,iron)}
function walls(x,y,z,w,h,l){
B(x,y+h/2,z,w,h,l,'ab8c74')
for(let j=0;j<h/.55;j++)for(let s of [-1,1]){
let n=Math.ceil(w/1.22),m=Math.ceil(l/1.22)
for(let k=0;k<n;k++)B(x+(k+.5-n/2)*w/n,y+j*.55+.27,z+s*l/2,w/n-.02,.53,.08,choice(stone))
for(let k=0;k<m;k++)B(x+s*w/2,y+j*.55+.27,z+(k+.5-m/2)*l/m,.1,.53,l/m-.02,choice(stone))}
for(let k of [0,h])B(x,y+k,z,w+.49,.36,l+.4,'817070')}
let windows=[],flags=[],lamps=[]
function win(x,y,z,w=1,h=1.6){B(x,y,z,w+.25,h+.28,.21,oak);windows.push([x,y,z+.13,w,h]);B(x,y,z+.2,.1,h,.12,oak);B(x,y+.18,z+.2,w,.1,.12,oak);B(x,y-h/2,z+.18,w+.53,.17,.4,light)}
function flag(x,y,z,s=1){B(x,y+1.45*s,z,.115,3.2*s,.115,oak);B(x,y+3.1*s,z,.25,.25,.25,gold);flags.push([x,y+2.88*s,z,s])}
const roofs=[]
function roof(x,y,z,w,l,h,r=false){roofs.push([x,y,z,w,l,h])
let n=Math.ceil(h/.35)
for(let j=0;j<n;j++){
let a=w*(1-.91*j/n),b=l*(1-.91*j/n),v=y+j*h/n
B(x,v,z,a,h/n+.06,b,j===0?dark:choice(r?['953327','ac4027','b84c29']:['254354','2e5260','375e68']))
for(let d of [-1,1]){B(x+a*.47*d,v+.1,z,.16,.32,b,r?'d5773e':'517c80');B(x,v+.1,z+b*.47*d,a,.23,.15,r?'d77b40':'51777b')}}
B(x,y+h,z,w*.13,.39,l*.13,gold)}
function tower(x,z,w,h,r=false){
walls(x,0,z,w,h,w)
for(let k=1;k<h-1;k+=3){win(x,k+1,z+w/2,.62,1.2);for(let d of [-1,1])B(x+d*w/2,k+1,z,.19,1.6,.49,iron)}
B(x,h+.1,z,w+1.2,.6,w+1.2,oak);B(x,h+.42,z,w+1.45,.14,w+1.45,light)
for(let d of [-1,1])for(let e of [-1,1])post(x+d*w*.47,h,z+e*w*.47,2.85,.3)
rail(x,z+w*.58,w+1,h+.48)
roof(x,h+2.9,z,w+1.65,w+1.6,w*1.1,r);flag(x,h+3+w*1.1,z,1.14)}
tower(-15,-7.9,4.35,10.66,true);tower(17.8,-8,3,7.4);tower(-10.6,-9.2,2.55,6.2)
function house(x,z,w,l,h,r=false){
walls(x,0,z-l*.29,w,h,l*.42)
B(x,h*.65,z,w,h*.69,l,'ddbb87')
for(let a=-w/2;a<=w/2+.1;a+=w/4){post(x+a,0,z+l/2,h,.3);if(a<w/2-.1)win(x+a+w/8,h*.71,z+l/2,w/4-.62,1.45)}
for(let a of [.16,.42,.92])B(x,h*a,z,w+.46,.24,l+.5,oak)
for(let d of [-1,1])B(x+d*w*.36,h*.69,z+l*.5,.17,h*.53,.15,oak,.66*d)
B(x-w*.29,h+.6,z-.6,.69,3.6,.75,'96614a');B(x-w*.29,h+2.5,z-.6,1,.32,1,iron)
roof(x,h,z,w+1.48,l+1.48,h*.64,r)
}
house(11.4,-8.6,8.5,5.3,6.7,true);house(-4,-9.6,8,4,4.9);house(3.1,-10,5,4,4,true);house(-18.7,-1.2,4.1,3.6,3.45,true);house(18,-2.6,4.3,4,3.2)
for(let j=0;j<16;j++){B(8+j%8,.65+floor(j/8)*.7,-9,.88,.65,1,oak);B(8+j%8,.7+floor(j/8)*.7,-8.47,.6,.28,.13,white)}
for(let x of [9,13,-6,-3]){B(x,.92,-6.71,2,.17,1,oak);B(x,1.1,-6.71,.6,.19,.5,white);B(x+.2,1.2,-6.71,.14,.11,.14,red)}
for(let x of [-8,0,8]){
B(x,.02,-2.45,6.7,.16,5.45,iron)
for(let j=-3;j<=3;j++)B(x+j,.118,-2.45,.97,.06,5.35,'605464')
for(let d of [-1,1]){
for(let z of [-4.9,-.55]){let xx=x+d*3.28
B(xx,2,z,.83,4,.91,'c49f78');for(let y of [.35,3.35])B(xx,y,z,1.19,.5,1.14,'887066')
for(let k=0;k<4;k++)B(xx-d*(k+1)*.42,3.48+k*.32,z,.69,.69,1,choice(stone))}
B(x+d*3.18,2.62,-.02,.68,1.52,.09,red);B(x+d*3.18,2.88,.04,.29,.29,.09,gold,.79)}
B(x,4.86,-2.6,7.36,.46,5.63,oak);B(x,4.81,.33,1.46,1.18,.28,iron);num('0'+(x/8+2),x,4.86,.49,.155,white)
}
for(let x of [-19,19]){B(x,.12,3.5,5,.31,3.3,oak);rail(x,5.1,5,.14);for(let k=0;k<5;k++)B(x+k-2,.38,3.5,.92,.14,3.2,light)}
for(let i=0;i<60;i++){
let x=choice([-16,16,-11,11])+rand()*1.8-1,z=rand()*6-6
B(x,.32,z,.79,.65,.63,choice([oak,light,'956439']));B(x,.49,z,.87,.08,.7,iron);B(x,.49,z+.38,.12,.2,.08,gold)}
for(let x of [-20,20,-12,12]){post(x,0,6.8,3.55,.23);B(x,3.62,6.8,1.3,.22,.23,oak);lamps.push([x+.45,3.12,6.8])}
flag(20,0,6.8,1.87);flag(-20,0,6.8,1.6)
post(-19,0,10,5,.18)
B(-19,4.84,10,.43,.28,.4,iron)
for(let j=0;j<3;j++){
let x=-16+j*16;for(let d of [-1,1]){let xx=x+d*2.2
B(xx,-2.6,13.64,1.58,4.1,.16,red);B(xx,-4.85,13.64,1.16,.52,.16,red);B(xx,-5.27,13.64,.5,.37,.16,red)
B(xx,-.61,13.72,2.14,.15,.17,gold);B(xx,-3.75,13.76,1.55,.16,.12,gold);B(xx,-2.49,13.75,.75,.75,.09,gold,.785);B(xx,-2.49,13.82,.39,.39,.07,red,.785)}}
for(let x of [-4,4]){B(x,.7,6.32,2,.98,.23,iron);for(let i=0;i<5;i++)B(x-.72+i*.33,.72,6.46,.16,.35,.04,gold)}
finish()
use(roofing)
for(let x of [-8,0,8]){roof(x,5.14,-2.91,7.8,6.35,2.4);flag(x,7.5,-2.8,.8)}
finish()
function pine(x,y,z,h,s){let a=choice(s===2?['cb5825','b6732d','e0952c']:['204d42','295a49','335b46','356558'])
B(x,y+h*.28,z,.22,h*.56,.23,oak)
for(let j=0;j<5;j++){
let w=h*(.44-j*.073)
B(x-j*.06,y+h*(.33+j*.14),z,w,h*.21,w,j===4?'658553':a,0,j*.51)
if(s===3)B(x-j*.06,y+h*(.41+j*.14),z,w*.88,.25,w*.88,'eef1dc',0,j*.51)}}
function trees(){use(foliage);seed=641
for(let j=0;j<59;j++){let d=j%2?1:-1,x=j<34?rand()*44-22:d*(20+rand()*1.8),z=j<34?-12-rand()*1.4:rand()*13-10;pine(x,-.4,z,2+rand()*5,S.season)}
for(let j=0;j<440;j++){let x=rand()*43-21.5,z=rand()*23-12;if(abs(x)>17&&z<6||z<1){B(x,.1,z,.11,.3,.1,choice(grass));if(S.season===0||S.season===1)B(x,.27,z,.14,.14,.14,choice([white,'fc8578',gold]))}}
finish()}
trees()

function person(x,y,z,i,a=0,s=1,walk=0,task=0){
at(x,y,z,a,0,0,s)
let c=pick(['be482a','31556e','c38b32','38745f','914835','724a5e','f3d8a1','365169','ba6441','418798','a55c34'],i),skin=pick(['d79862','ffc381','985334','f2a866'],i)
for(let d of [-1,1]){B(.09*d*walk,.21,d*.108,.2,.42,.16,iron,-d*walk*.45);B(.12,.72+d*.07*walk,d*.23,.19,.43,.15,c,task?1.15:.36+d*walk*.5)}
B(0,.64,0,.34,.5,.4,c);B(0,.49,0,.37,.08,.42,oak);B(.05,1.06,0,.36,.36,.36,skin);B(.04,1.26,0,.47,.18,.45,i%2?dark:c);B(.13,1.17,0,.45,.05,.43,light)
if(task===1){B(.44,.75,0,.38,.32,.5,light);B(.62,.75,0,.07,.12,.12,red)}
if(task===2)for(let d of [-1,1])B(.4,1.08,d*.28,.17,.51,.13,'ffbe42',.28)
if(task===3){B(0,1.54,0,1.28,.13,1.28,c);B(0,1.67,0,.9,.18,.92,c)}
if(task===4)B(.48,.72,0,.19,.35,.28,'ffbb49')
root=null}
function beast(m){
let {x,y,z,a,roll,phase:p,i}=m,airborne=onAir(m),walk=airborne?0:sin(p)*cl(m.v||+(i===6)),u=sin(p),size=[1,1.32,.9,.76,1.03,1.06,.8,.55,1.12,1.26][i],c=colors[i],shade=color(c).clone().multiplyScalar(.58),mem=pick(['ec7334','b45234','f5d484','7cbfa1','d5f8ec','ea5261','a9784c','f1bf6b','eed2a4','9672aa'],i)
let hover=airborne||m.state==='Run'&&m.v>4||m.state==='Landing'&&m.age<1.2,open=hover?1:.07+.12*max(0,cos(S.t*.45+i))**12
if(m.state==='Away')return
at(x,y+abs(walk)*.12+sin(p*.6)*.044,z,a,-roll*.7,airborne?cl(m.vy*.075,-.35,.32):0,size)
let baseMatrix=root
if(glide(i)){
B(0,1,0,5.1,.22,.26,oak);B(-2,1,0,.78,.11,2.12,red);B(-2,1.39,0,.87,.88,.13,white,.2)
for(let d of [-1,1]){B(.12,1.48,d*2.5,1.5,.14,4.9,mem,0,d*.16,d*-.08);B(-.68,1.55,d*4.55,1.5,.19,.45,red);B(.4,.94,d,.1,.1,2.33,oak,0,0,-d*.48);B(.66,.49,d*.36,.41,.57,.22,iron)}
}else{
B(0,1.18,0,2.56,1.14,1.05,c);B(-.1,.87,0,2.34,.64,.95,mem);B(-1.16,1.16,0,.86,.85,.82,shade)
let tz=0,ty=1.1
for(let k=0;k<9;k++){
tz+=sin(k*.39+p*.47)*.136;ty+=.072*sin(p*.56+k*.46)-(airborne?0:.083)
B(-1.45-k*.32,ty,tz,.52,.68-.061*k,.66-.06*k,k%3?c:shade,0,sin(p*.47+k*.39)*.27)
if(k%2===0)B(-1.55-k*.32,ty+.42-k*.026,tz,.29,.36-k*.02,.16,light,.53)}
let nod=(m.state==='Feeding'?-1.35:0)+sin(p*.72)*.105+sin(S.t*19)*m.shake*.1
for(let j=0;j<4;j++){B(1+j*.23,1.4+j*.28+nod*j/4,0,.84,.86,.78,c);B(.62+j*.21,1.82+j*.29+nod*j/4,0,.27,.49,.19,gold,.52)}
let h=2.37+nod
B(2.04,h,0,1.17,.87,1,c);B(2.67,h-.17,0,.92,.52,.77,i===8?gold:c);B(2.54,h-.47-m.shake*.1,0,1.12,.19,.69,mem)
for(let d of [-1,1]){
B(1.63,h+.55,d*.38,.94,.19,.22,white,-.52,d*.2);B(2.25,h+.1,d*.513,.33,.23,.085,'ffd04f');B(2.3,h+.12,d*.566,.103,.18,.047,iron)
B(2.96,h+.09,d*.24,.15,.07,.14,dark);B(2.85,h-.43,d*.34,.11,.23,.1,white)
for(let l of (heavy(i)||i===6||i===8?[-1,1]:[-1])){
let X=l*.86+d*walk*l*.21,Y=airborne?.59:.36
B(X,Y+.31,d*.41,.55,.77,.38,shade,d*walk*.46);B(X+.07,Y,d*.42,.28,.6,.26,c,-d*walk*.35);B(X+.21,Y-.23,d*.42,.65,.21,.32,dark)
for(let k of [-1,1])B(X+.49,Y-.24,d*.42+k*.12,.31,.13,.096,white)}
if(i!==6){
let wing=new T.Matrix4().makeTranslation(.38,1.57,d*.45),beat=hover?.18+u*m.flap*.84:1
wing.multiply(new T.Matrix4().makeRotationX(-d*beat));root=baseMatrix.clone().multiply(wing)
B(0,0,d*1.14,.33,.29,2.43,shade)
for(let j=0;j<5;j++)B(-.72,0,d*(.3+j*.41),2-j*.14,.13,.46,mem)
root.multiply(new T.Matrix4().makeTranslation(0,0,d*2.2)).multiply(new T.Matrix4().makeRotationY(-d*(1-open)*1.47)).multiply(new T.Matrix4().makeRotationX(d*(hover?.36+cos(p)*.38:1.54)))
B(0,0,d*1.4,.22,.21,2.9,c)
for(let j=0;j<8;j++){let w=2.12-j*.17+(j%3)*.14;B(-w*.51,0,d*(j*.4+.16),w,.135,.43,j%3===0?c:mem)}
root=baseMatrix}
}}
B(-.14,1.78,0,.98,.19,1.29,oak)
if(m.cargo==='Pannier'||m.cargo==='Inbound'||i===6)for(let d of [-1,1]){
B(-.5,1.36,d*.7,1,.71,.52,i===4?'dfeeee':oak);B(-.5,1.41,d*.98,.62,.38,.06,white);B(-.5,1.41,d*1.03,.16,.17,.06,red)}
if(i===8)B(-1.2,1.79,0,2.3,.25,.8,white)
root=null
if(airborne||['Ready','Run','Taxi out','Taxi in','Landing'].includes(m.state)||i===6)person(x,y+(glide(i)?1.1:1.85)*size,z,i+1,a,size*.87,0,1)
}
// One haze value for each block, so the small palette never draws diagonal steps across a rock face
const eye={value:new T.Vector2()},still=mat.clone();still.onBeforeCompile=s=>{s.uniforms.eye=eye;s.vertexShader=s.vertexShader.replace('void main()','uniform vec2 eye;void main()').replace('#include <fog_vertex>','vec3 mid=instanceMatrix[3].xyz;vFogDepth=-(modelViewMatrix*vec4(mid,1.)).z;if(dot(mid.xz,eye)>84.&&length(mid.xz)>100.&&mid.y>-45.5)gl_Position=vec4(2.,2.,2.,1.);')}
const peaks=createWyvernPostPeaks({T,scene,mat:still,lit:unlit}),world={wyverns:arr(10,()=>({x:0,y:0,z:0,size:1,flying:false}))}
const sizes=[1,1.32,.9,.76,1.03,1.06,.8,.55,1.12,1.26]
function country(){
let a=(S.time/1440-.25)*2*PI,alt=sin(a)+[0,.14,0,-.13][S.season]
S.fleet.forEach((m,i)=>Object.assign(world.wyverns[i],{x:m.x,y:m.y,z:m.z,size:sizes[i],flying:onAir(m)}))
Object.assign(world,{t:S.t,dayT:S.time*60,dark:1-day,dusk:cl(1-abs(alt)*1.65),season:S.season,snow:S.snow,rain:[0,0,0,.35,.8,0,.7,0,0][S.w],fog:S.w===5||S.event===3?.8:0,thunder:S.w===6,wx:-sin(S.wind*rad)*S.kt*.2,wz:-cos(S.wind*rad)*S.kt*.2,lift:strength(),fire:S.fire>S.t,pageant:S.event===6,eagle:S.event===2,extended:P.ext&&roaming(),still:P.motion})
peaks.update(world);if(cam===ortho)eye.value.set(sin(az),cos(az));else eye.value.set(0,0)}
function populate(){
let t=S.t,night=day<.3,rain=[3,4,6].includes(S.w),e=S.event
use(live)
for(let [x,y,z,s] of flags)for(let j=0;j<9;j++){
B(x-S.dir*j*.26*s,y-.33*s+.09*sin(t*4+j),z+.21*sin(t*4-j*.69),.29*s,(1-j*.083)*s,.096,j===3?gold:red)}
for(let j=0;j<10;j++)B(-19-S.dir*j*.41,4.92-j*.14*(1-S.kt/45)+sin(t*4-j*.6)*.15,10+.23*sin(t*3-j*.6),.48,.9-j*.057,.89-j*.057,j%4<2?red:white)
B(-15,12.5,-7.9,2.8,1.6,.32,gold,0,t);B(-15,12.5,-7.9,2.44,1.24,.43,'ffdd8d',0,t)
for(let j=0;j<2;j++)for(let d of [-1,1])B((j?11:-4)+d*(1+abs(sin(.41*t+j))),1.15,-5.94,1.85,2.3,.13,oak)
for(let m of S.fleet)if(m.i!==6||P.ext&&roaming())beast(m)
activities(t,e,night,rain)
for(let i=0;i<12;i++){
let a=S.carts[i].p,x=a<28?14-a:a<36?-14:a<64?a-50:14,z=a<28?2.35:a<36?30-a:a<64?-6:2.35+a-72,r=a<28?PI:a<36?-PI/2:a<64?0:PI/2
if(i===3&&(S.fire>t||e===8)){let u=cl((t-S.end+(e===8?15:17))/2.5);x=mix(14,3,u);z=2;r=PI}
if(i===7&&e===1){x=-4;z=2;r=PI}
if(i===10&&e===5&&P.ext&&roaming()){let u=cl((t-S.end+30)/30);x=22-7*u+sin(u*18)*2;z=4-13*u;B(x,-13.36+14*u,z,1.48,1.05,.84,oak);continue}
if(i===9&&e===10){x=18;z=12}
at(x,.1,z,r)
B(0,.44,0,1.44,.31,.76,oak);B(0,.86,0,1.14,.55,.73,pick(['ae422b','387888','b17834','bd3e20','ecae46',iron],i))
for(let d of [-1,1])B(0,.32,.45*d,.59,.61,.16,dark,t*3)
if(i===4||i===9){B(-.26,1.47,0,.17,2.04,.19,oak);B(.16,2.42,0,1.53,.17,.22,oak)}
if(i===3)B(.64,1.27,0,.92,.19,.2,gold,.42)
root=null;person(x+cos(r)*1.24,0,z+sin(r)*1.24,i,r,.78,sin(t*8+i))}
for(let j=0;j<48;j++){
let i=j%11,a=t*(.16+j%5*.03)+j*1.69,x=-14+28*(.5+.5*sin(a)),z=3.65,y=0,task=night?4:0
if(j<12){x=17.92+cos(j)*1.7;z=2+j%4*.67;y=.44;task=rain?3:e===6||sin(t*2+j)> .7?2:0;if(j>5&&e!==6)continue}
else if(j<21){x=bays[j%3]+(j%2?2.06:-2.44);z=sin(a)-.23;task=j%2?2:1}
else if(j<28){x=11+3*sin(a);z=-6.4+j%2;task=1}
else if(j<31){x=-15+sin(a)*1.7;z=-6.4;y=11.12}
else if(j<37){x=-5+3*cos(a);z=-5.5+sin(a);task=1}
else if(j<40){x=-18+sin(a);z=.9}
else if(j===40||e===11&&j===41){let v=cl(t/3);x=mix(11,-7,v);z=mix(-5,0,v);task=1}
if(j===40){let m=S.fleet[0];if(t<4){let k=cl(t/2.2);x=mix(11,-6,k);z=mix(-5,0,k);task=k<1?1:2}else{x=12+sin(a);z=-5;task=1}}
if(j>31&&floor(S.time/480)===S.crew[j].shift){x=-17+sin(a);z=.86+cos(a);task=4}
if(S.w===6&&j>30){x=(j%3-1)*8+1;z=-3}
person(x,y,z,i,cos(a)>0?.3:2.7,j%9?.94:.69,sin(t*7+j),task)}
let cat=S.fleet[1],cx=cat.b>=0&&!onAir(cat)?bays[cat.b]+1.4:-17
B(cx,.43,-3.5,.85,.44,.42,'e89943');B(cx+.35,.7,-3.5,.49,.45,.45,'efaa63')
for(let d of [-1,1])B(cx+.36,.95,-3.5+.15*d,.13,.18,.1,oak)
for(let j=0;j<15;j++){let a=t+j,x=night?-21+j*3:17+2*cos(a),z=night?7.6:-1+sin(a);B(x+.3*cos(a*4),1.42+.43*sin(a*4),z+.34*cos(a*2),.16,.14,.14,night?white:gold)}
for(let j=0;j<14;j++){let x=sin(j*34)*18,z=cos(j*23)*5
if(S.wet>.1){B(x,0,z,S.wet*2,.025,.65,'8b9b99');B(x+.34*sin(t+j),.024,z,S.wet*.66,.016,.105,night?'ecae56':'add5d7')}
if(S.snow>0)B(x,.08,z,2*S.snow,.2*S.snow,1.2,'eef3ed')}
if(S.scorch)B(.4,.04,2,2,.05,1.56,'534447')
finish()
use(glows)
for(let [x,y,z,w,h] of windows)B(x,y,z,w,h, .085,night?'ffbc51':'749692')
for(let x=-24;x<=24;x+=3)for(let z of [7.5,12.5]){B(x,1,z,.27,.31+sin(t*8+x)*.18,.27,'ff9328');B(x,1,z,.11,.43,.35,'ffe193')}
for(let [x,y,z] of lamps)B(x+.14*sin(t*2),y,z,.39,.67,.39,'ffcd65')
for(let x of [-17,-8,8,17])for(let d of [-1,1])B(x+d*1.48,1.16,6.55,.26,.2,.26,block()||S.lock>=0?'ff582b':'abffad')
for(let j=0;j<25;j++){let a=t*4+j
if(e===0&&S.fire>t)B(sin(a)*.55,1+sin(j+a),2+.47*cos(j),.29,.83,.32,j%2?gold:red)
if(e===8||e===0&&t>S.end-14)B(3-j*.14,1.31+sin(j*.15)+.13*sin(a),2+.44*sin(a),.24,.26,.22,'e1f9f8')
}
finish()
use(fx)
let count=rain?S.w===3?410:1350:S.w===8?770:0
for(let j=0;j<count;j++){let x=(j*19.85+t*S.kt*.19)%62-31,y=26-((j*13.166+t*(rain?18:2))%33),z=j*36.1%48-24;B(x,y,z,rain?.044:.12,rain?.6:.14,.09,rain?'afbfc5':white,.27)}
if(rain)for(let j=0;j<56;j++){
let m=S.fleet[j%10],a=t*6+j,dist=1+(j%9)*.4
if(m.shake>0||m.state==='Folding')B(m.x+cos(a)*dist,m.y+1+sin(j+2*t),m.z+sin(a)*dist,.08,.21,.1,'dceaf0')}
if(S.w===6&&S.light>.34)for(let j=0;j<14;j++)B(-15+sin(j)*.61,20+j,-8,.23,1.55,.24,'fff9ee',sin(j+.54)*.85)
for(let j=0;j<80;j++){
let a=j*1.618+t*.58,k=a%1
if(j<30)B(-19.88+sin(a*6)*.42-k,5.96+k*4,-1.86+.38*cos(j),.25+k*.46,.33+k*.49,.5,'e0d4c0')
if(rain)B(pick([-18,18,-12,12],j),-2-k*10,13.58,.13,.97,.21,'a3cbce')
if(S.w===8||rain)B(j%3*8-8+cos(j),k*1.56,-1+sin(a),.2,.16,.17,'dbdfd8')
if(S.fleet[1].shake>0){let m=S.fleet[1];B(m.x+cos(m.a)*4+k*2*cos(j),m.y+3+k*sin(j),m.z+sin(m.a)*4+k*2,.12,.14,.14,gold)}
if(S.lock!==-1){let m=S.fleet[S.lock];if(m.state==='Run'||m.state==='Landing')B(m.x+cos(j)*4*k,m.y+k*.61,m.z+sin(j)*3*k,.17,.12,.18,rain?'b3d4e7':'ddc497')}}
finish()}
function randStable(j){return sin(j*178)*.5+.5}
const lamplight=[[-9,2,1],[0,2,1],[9,2,1],[-15,12,-6],[12,3,-5],[-16,2,10],[16,2,10]].map(([x,y,z])=>{let a=new T.PointLight(0xff9132,0,10,2);a.position.set(x,y,z);scene.add(a);return a})
function activities(t,e,night,rain){
let F=S.fleet
for(let j=0;j<3;j++){
let x=bays[j],m=F.find(a=>a.b===j&&a.z<1&&!onAir(a))
if(!m)continue
if(m.state==='Loading'||m.state==='Unloading'){
let u=cl(m.age/3);if(m.state==='Loading')u=1-u
let dx=mix(x+1.12,10,u),z=mix(.22,-4,u)
person(dx,.16,z,j+2,PI/2,.97,sin(t*9),1)
B(dx,.98,z+.42,.61,.41,.47,red);B(dx,1,z+.68,.22,.18,.1,gold)}
if(m.state==='Grooming'||m.state==='Inspection'||m.state==='Repair'){
let y=1.57+.35*sin(t*7);B(x+1.46,y,-1.56,1.73,.11,.16,light,.27*sin(t*7));B(x+.75,y,-1.56,.4,.24,.29,oak)}
if(m.state==='Feeding'||e===9){
let q=t%1;B(x+1.67-q*1.6,.93+sin(q*PI)*1.1+q*.6,1.2,.39,.19,.21,'de6035',t*5)
B(x,.32,1.75,1.45,.39,.69,oak);B(x,.56,1.75,1.24,.13,.6,'5292ac')}
if(m.state==='Saddling'){let k=cl(m.age/3);person(x+1.75*(1-k),k*1.9,-1.25,1,1.57,.9,0,1)}
if(night||m.i===1)for(let d of [-1,1])B(x+.21*d,2.43,-1.25+3.05*(heavy(m.i)?1.32:1),.14,.12,.18,'ff9031')}
if(e===10){let m=F[2],d=hypot(18-m.x,13-m.z,3-m.y)
for(let j=0;j<d*5;j++){let q=j/(d*5);B(mix(18,m.x,q),mix(3,m.y,q),mix(13,m.z,q),.15,.19,.17,iron)}}
for(let d of [-1,1]){let m=F[2],u=m.state==='Run'?cl((m.x*m.d+17)/32):m.state==='Upwind'?cl(1-m.age/4):0
B(21*d,-1.42-4*u,13,.15,3+7*u,.18,iron)
B(21*d,-3-7*u,13,1.06,1.38,1,oak)
B(21*d,-3.25-7*u,13,1.09,.14,1.07,gold)
if(m.state==='Run')B(m.x,.22,10+d*.72,2.3,.37,.22,light)}
for(let j=0;j<3;j++){
let q=t*.6+j*7,x=-18+2*cos(q),z=1.45+sin(q)
B(x,.29,z,.79,.36,.36,'96613e');B(x+.32,.49,z,.35,.33,.36,oak)
if(S.w===8){person(-8+7*j+cos(q),0,6,j+1,0,.96,sin(q*8),2);B(-7.3+7*j+cos(q),.58,6,.1,1.23,.15,oak,.55);B(-7+7*j+cos(q),.15,6,.41,.13,.68,'627786')}}
for(let j=0;j<26;j++){
let q=t*.78+j,up=q%5.7,k=j%3
if(P.ext&&strength()>1.22)B(thermalX(k)+cos(q*2)*3,up*2,thermalZ(k)+sin(q*2)*3,.19,.07,.11,'f2ca71',q)
if(S.season===2||S.w===7)B(23-(j*8+t*S.kt*.34)%45,4-4*(q%1),j%12-6,.22,.065,.19,'db8833',q)}
if(e===6){for(let j=0;j<33;j++){let a=t+j;B(17+cos(a)*2.6,3+sin(j+t*1.6)*2,4+sin(a)*2,.13,.27,.08,pick([gold,red,white],j),a)}}
if(e===9){for(let j=0;j<2;j++)person(-8+(j?2:-2),0,1,j+4,1.54,1,0,2)}
if(F[5].late&&F[5].state==='Run'){let q=cl(F[5].age/6);person(mix(11,F[5].x,q),0,mix(-5,9,q),2,1.45,1,sin(t*16),1)}
if(S.snow>.05)for(const [x,y,z,w,l,h] of roofs){const n=Math.ceil(h/.35);for(let k=0;k<n;k++){const q=1-.91*k/n;B(x,y+(k+.5)*h/n+.12,z,w*q+.05,.2*S.snow,l*q+.05,'e2edeb')}}
}

const roam=V()
let cam=ortho,az=.35,el=.49,zoom=1,day=.9,focus=80,W=0,H=0,free=V(16,14,34),keys={},cinTime=0
const bg=document.createElement('canvas'),g=bg.getContext('2d'),tex=new T.CanvasTexture(bg)
tex.colorSpace=T.SRGBColorSpace;tex.minFilter=tex.magFilter=T.NearestFilter;scene.background=tex
const palette=('141e30 222839 303344 413748 584555 765869 936c70 b17e74 cab09b ead0aa ffe2bc fff2d4 fff9e8 37222a 64342a 83432e a3532e be6d39 de8d4c f5ae5b ffcb67 ffe790 812928 ab3423 cf4826 f76433 ff9370 c5746c eb9b83 ffb890 ffcea3 ffdfb4 122e35 1b4145 265555 316960 487f63 709452 97aa57 b0b75c c5c56b e6d18a 344e63 43687a 578496 70a1a8 90bcc3 b0d6d1 cfe3d8 454663 606085 797c9a 9896ae b7b3bd dac7c4 f5d3bd 524a51 71605c 897469 9d8976 b19c82 c7af8b ddc398 f3d9a2').split(' ')
const lab=c=>{let l=Math.cbrt(.412221*c.r+.536333*c.g+.051446*c.b),m=Math.cbrt(.211903*c.r+.6807*c.g+.107397*c.b),s=Math.cbrt(.088302*c.r+.281719*c.g+.629979*c.b);return [.210454*l+.793618*m-.004072*s,1.977998*l-2.428592*m+.450594*s,.025904*l+.782772*m-.808676*s]}
let colors64=palette.map(p=>lab(color(p))),array=new Uint8Array(32*32*32*4)
for(let i=0;i<32768;i++){let [l,a,b]=lab(new T.Color((i%32)/31,(i>>5&31)/31,(i>>10)/31).convertSRGBToLinear()),best=Infinity,n=0
for(let j=0;j<64;j++){let q=colors64[j],v=(q[0]-l)**2+1.4*((q[1]-a)**2+(q[2]-b)**2);if(v<best){best=v;n=j}}
let p=parseInt(palette[n],16);array.set([p>>16,p>>8&255,p&255,255],4*i)}
const lut=new T.DataTexture(array,1024,32);lut.needsUpdate=true
let target=new T.WebGLRenderTarget(480,300,{depthTexture:new T.DepthTexture(480,300),minFilter:T.NearestFilter,magFilter:T.NearestFilter}),quad=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,2)
let U={src:{value:target.texture},dep:{value:target.depthTexture},lut:{value:lut},raw:{value:false},dither:{value:true},orth:{value:true},dof:{value:false},focus:{value:80},haze:{value:new T.Vector2(92,370)}}
quad.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:U,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 v;
uniform sampler2D src,dep,lut;
uniform bool raw,dither,orth,dof;
uniform float focus;uniform vec2 haze;
float z(ivec2 p){float q=texelFetch(dep,p,0).x;return orth?-140.+440.*q:31.2/(260.-259.88*q);}
void main(){
ivec2 p=ivec2(v*vec2(textureSize(src,0)));vec3 c=texelFetch(src,p,0).rgb;
float h=z(p);float edge=0.;
for(int i=0;i<4;i++){ivec2 a=ivec2(i==0?1:i==1?-1:0,i==2?1:i==3?-1:0);edge=max(edge,z(p+a)-h);
if(raw&&dof)c+=texelFetch(src,p+a*int(clamp(abs(h-focus)*.12,0.,4.)),0).rgb;}
if(raw&&dof)c*=.2;
c=mix(12.92*c,1.055*pow(max(c,vec3(0)),vec3(.41666667))-.055,step(.0031308,c));
if(!raw){
if(edge>max(.24,h*.012))c=mix(c,vec3(.085,.07,.145),.34*(1.-.96*smoothstep(haze.x,haze.y,h)));
float b[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
if(dither)c+=(b[(p.x%4)+4*(p.y%4)]-7.5)*.00235;
ivec3 k=ivec3(clamp(c,0.,1.)*31.+.5);c=texelFetch(lut,ivec2(k.x+k.y*32,k.z),0).rgb;}
gl_FragColor=vec4(c,1.);}`})))
const ranges=document.createElement('canvas');let rangeKey=''
function background(){
let t=S.t,a=(S.time/1440-.25)*2*PI,alt=sin(a)+[0,.14,0,-.13][S.season],warm=cl(1-abs(alt)*1.65),grey=[0,.13,.55,.62,.76,.52,.86,.3,.41][S.w],fog=S.w===5||S.event===3
day=cl(.76+alt*1.9,.035,1)
let tint=(n,d,w)=>C('#'+n).lerp(C('#'+d),day).lerp(C('#'+w),warm*.9).lerp(C('#8995a4'),grey*day).lerp(C('#fff6e2'),S.light*.67)
let w=bg.width,h=bg.height,top=tint('121b36','66b5d6','87b7cb'),haze=tint('493c63','fff1d6','ffd49c'),cloud=tint('384363','fff6db','ffeac0')
let grad=g.createLinearGradient(0,0,0,h);grad.addColorStop(0,top.getStyle());grad.addColorStop(.44,haze.getStyle());grad.addColorStop(1,tint('1c2f47','70a3b6','a1909f').getStyle());g.fillStyle=grad;g.fillRect(0,0,w,h)
seed=117
if(day<.55)for(let j=0;j<165;j++){g.fillStyle=j%3?'#ffcdaa':'#fff';g.fillRect(rand()*w,rand()*h*.69,1,1)}
let xx=floor(w*(.746-.044*cos(a)+.09)),yy=floor(h*(.195-.052*abs(alt)))
g.fillStyle=day>.5?'#fff6cb':'#d7e7e9';disc(xx,yy,22)
if(day<.5){g.fillStyle=top.getStyle();disc(xx+4+S.day%9*2,yy-3,18)}
function disc(x,y,r){for(let v=-r;v<=r;v++){const u=floor(sqrt(r*r-v*v)+.4);g.fillRect(x-u,y+v,u*2+1,1)}}
function clouds(n,y,c,r,to=g){const g=to
g.fillStyle=c.getStyle()
for(let i=0;i<n;i++){
let x=(rand()*(w+230)+t*r)%(w+230)-115,z=h*(y+rand()*.22),u=rand()*35+11
for(let j=-4;j<5;j++){let l=u*(1-abs(j)*.18)*(.38+.73*rand());g.fillRect(floor(x+j*u*.56),floor(z-l),floor(u*.77),floor(l)+1)}
}}
clouds(14,.15,cloud,1.15)
seed=431;const key=[w,h,floor(az*w/5),floor(day*30),floor(warm*16),floor(S.light*4),S.w,S.season].join();if(P.ext&&key!==rangeKey){rangeKey=key;ranges.width=w;ranges.height=h;const g=ranges.getContext('2d');for(let j=0;j<4;j++){
let c=tint('252d4a',pick(['adbcc9','829eaf','537787','315d69'],j),pick(['d7ada2','ab929b','747790','445c72'],j)),snow=tint('494f72','fff5df','ffe6cd'),light=c.clone().lerp(haze,.38)
for(let x=0;x<w;x++){
let u=x/w*9+az*1.8+j*21,q=abs(sin(u*1.3)+.27*cos(u*4)+.087*sin(u*11)),k=sin(3*u)+sin(8*u)*.5,
y=floor(h*(.34+j*.175-.164*q+.027*k+.023*sin(u*21)+.14*sin(PI*x/w)-.016*rand()))
g.fillStyle=c.getStyle();g.fillRect(x,y,1,h-y)
let l=floor(max(0,h*(.13+.055*sin(7*u)+.044*sin(15*u))))
g.fillStyle=light.getStyle();g.fillRect(x,y,1,l)
if(y<h*(.256+j*.132)){g.fillStyle=snow.getStyle();g.fillRect(x,y,1,floor(l*.45*rand()+4))}
if(j===3&&x%3===0){g.fillStyle=c.getStyle();g.fillRect(x,y-5,2,8)}}
clouds(9,.37+j*.17,cloud.clone().lerp(c,.35),0,g)}}
if(P.ext)g.drawImage(ranges,0,0);seed=733
clouds(12,.9,cloud.clone().lerp(haze,.6),3)
if(P.ext&&day>.12){
for(let j=0;j<7;j++){let x=(j*167+t*.21)%w,y=h*(.49+.09*cos(j*37));g.fillStyle='#563f39';g.fillRect(x,y,2,7);g.fillStyle=sin(t*4+j)>.3?'#ffdc6b':'#aa593a';g.fillRect(x-1,y-2,4,3)}}
if(fog){g.fillStyle='#e0d9ca99';g.fillRect(0,0,w,h)}
tex.needsUpdate=true
sun.position.set(-cos(a)*48,20+max(0,alt)*40,24);for(let k=0;k<lamplight.length;k++)lamplight[k].intensity=(1-day)*[86,116,86,108,142,88,88][k]*(.94+.08*sin(t*6+k));sun.intensity=day*(2.32-grey*2)+.14+S.light*5;sun.color.copy(tint('95baff','fff3df','ffdb9f'))
ambient.intensity=1.5+1.09*day;ambient.color.copy(tint('8290d8','e8f7ff','f4efff'))
scene.fog.color.copy(haze).lerp(top,.6);scene.fog.near=cam===ortho?(fog?60:92):fog?5:46;scene.fog.far=cam===ortho?(fog?128:370):fog?46:250
}
function lens(){
let m=S.fleet[P.id],t=S.t,c=P.cam
if(P.cin&&P.cuts&&!P.motion&&S.lock>=0&&S.fleet[S.lock].state==='Run'&&S.fleet[S.lock].age<.35&&P.cam!==1)cinTime=-1
if(P.cin&&P.cuts&&!P.motion&&t>cinTime){cinTime=t+8;let a=S.fleet[S.lock]||S.fleet.find(onAir);if(a)P.id=a.i;m=a||m;c=P.cam=S.fire>t?2:a?.state==='Run'?1:pick([0,3,4,8,5],floor(t/8))}
let r=W/H,look=V(m.x,m.y+1.65,m.z),dir=V(cos(m.a),0,sin(m.a)),side=V(-sin(m.a),0,cos(m.a)),o=V(roam.x,2.55,roam.z)
cam=c===0?ortho:persp
if(c===0){let w=max(60,48*r)/zoom*(P.ext&&roaming()?1.17:1);Object.assign(cam,{left:-w/2,right:w/2,top:w/r/2,bottom:-w/r/2});cam.position.set(sin(az)*cos(el),sin(el),cos(az)*cos(el)).multiplyScalar(83).add(o);look=o}
else{
cam.aspect=r;cam.fov=cl(57/zoom,18,98)
let pos=cam.position
if(c===1){pos.set(24*S.dir,1.06,11.45);look.set(0,2.1,10)}
if(c===2){pos.set(16,2.6,5.5);look.set(-4,2.3,3)}
if(c===3){pos.set(-14.1,12.85,-4.9);look.set(4,1,6)}
if(c===4){pos.copy(look).addScaledVector(dir,-9).addScaledVector(side,3);pos.y+=3.6}
if(c===5){pos.copy(look).addScaledVector(side,7.8).addScaledVector(dir,1.4);pos.y+=1.6}
if(c===6){pos.copy(look).addScaledVector(dir,.48);pos.y+=2.26;look.copy(pos).addScaledVector(dir,13);look.y-=2.4}
if((c===4||c===5||c===6)&&!onAir(m)&&m.z<4&&m.i!==6){pos.set(m.x+2.2,2.56,m.z+7.35);look.set(m.x,1.84,m.z+.88)}
if(c===7){let x=bays[m.b]||0;pos.set(x+2.24,1.73,1.27);look.set(x,1.82,-.91)}
if((c===4||c===5||c===6)&&m.state==='Away'){pos.set(-26,18,38);look.set(4,7,2)}
if(c===8){pos.set(36*sin(t*.057+az),24,36*cos(t*.057+az));look=o}
if(c===9){pos.copy(free);look.copy(pos).add(V(-sin(az)*cos(el),-sin(el),-cos(az)*cos(el)))}
}
if(!P.motion&&onAir(m)&&[4,5,6].includes(c)&&m.y>3){cam.up.x=sin(m.a)*m.roll*.18;cam.up.z=-cos(m.a)*m.roll*.18}else cam.up.set(0,1,0)
cam.lookAt(look);cam.updateProjectionMatrix();cam.updateMatrixWorld();focus=cam.position.distanceTo(look)
roofing.visible=c!==7
}
function size(){
const box=$('scene'),d=min(devicePixelRatio||1,1.75);if(!box.clientWidth||!box.clientHeight)return
const {w,h}=artFit(box,canvas,P.raw),rw=P.raw?Math.round(box.clientWidth*d):w,rh=P.raw?Math.round(box.clientHeight*d):h
renderer.setPixelRatio(1);renderer.setSize(rw,rh,false);target.samples=P.raw?4:0;target.setSize(rw,rh)
if(bg.width!==w||bg.height!==h){tex.dispose();bg.width=w;bg.height=h}
const s=canvas.getBoundingClientRect();W=s.width||box.clientWidth;H=s.height||box.clientHeight
U.dep.value=target.depthTexture
}
function draw(){
lens();background();populate();country()
U.raw.value=P.raw;U.orth.value=cam===ortho;U.dof.value=P.dof;U.focus.value=focus;U.haze.value.set(scene.fog.near,scene.fog.far);U.dither.value=P.dither
renderer.setRenderTarget(target);renderer.render(scene,cam);renderer.setRenderTarget(null);renderer.render(quad,qc)
}

const clips=[[21464,19374,19897,17285,18721,20028,20289,20158,19244,19766],[20028,17938,18199,16109,17285,18852,18983,18591,17807,18068],[20289,18330,18721,16893,17938,19244,19244,19113,18460,18460],[21856,19766,19897,18068,18852,20550,20289,20289,20028,19505],[21987,19636,20028,18591,18983,20681,20681,20681,20289,20028],[20550,18721,18721,16762,17677,19374,18983,18721,18460,18852],[16814,14854,14854,13026,14201,15899,15508,15377,14724,14854],[19295,17859,18120,15899,16422,17989,18381,18642,17597,17989],[14201,13156,13156,11328,11720,13287,13679,13548,13026,13026],[16291,14463,14724,12503,13287,15116,14985,15377,14332,14332],[17597,15769,15638,13810,14593,16161,16291,16161,15638,15508],[22691,20993,21254,19034,19556,21254,21516,21908,20863,20863],[17597,15246,15377,14071,14724,16161,15899,15899,15769,15377],[18773,16814,16944,14985,15899,17467,17467,17597,16683,16683],[10232,8142,9317,7489,8534,9709,8926,8795,9579,8926],[14672,12191,12974,12583,12583,13758,13497,13105,13628,12844],[12452,11277,11407,9970,10623,11799,11930,10232,11277,10754],[13366,10885,10754,9448,9840,12321,11799,10885,10232,10885],[11277,9970,9187,8403,8011,9970,10362,8926,9970,9579],[12844,10493,11538,10232,10493,12191,11407,10232,11146,11277],[15064,12844,13628,11668,11799,13889,12583,13497,14150,13366],[13105,10232,11277,8272,8403,10101,10754,10101,10101,12713],[11799,9709,9970,10414,10936,12895,13156,12373,12112,11459],[15508,12765,13287,11328,11981,14071,13940,13026,12895,12242],[18512,15899,16291,14463,15246,17205,17205,16030,16030,15508],[19426,16422,16944,14985,16030,17728,17336,16814,16683,16030],[15116,12634,13287,11197,12112,13940,13940,12895,12895,12242],[14724,11981,12373,10544,11067,13287,12765,12765,12112,11459],[10232,8926,10101,7750,8664,10101,9187,9970,8403,9970],[9448,7881,10101,7097,7097,8926,8534,8664,7619,9056],[9709,8926,10362,7750,8272,10101,9709,9317,8534,9317],[9056,8142,9056,6574,6966,8664,8403,9187,7358,8534],[10493,9840,11930,8664,8664,11146,11015,10101,9448,9709],[9448,8011,9840,7228,7619,8664,8795,9187,7750,8926],[8926,6966,9448,7358,7228,9317,8272,8664,7619,8795],[9709,8664,10362,7489,8011,9709,8534,9840,8664,8664],[9970,8926,9448,7489,8011,10493,8664,9709,8272,9448],[11930,10493,12452,9056,14201,16944,15377,14854,15899,15899],[17205,14593,14724,13026,13810,16422,14593,14332,15377,15246],[15456,14411,14281,11930,12060,14150,14281,14803,13497,13105],[20158,18852,19244,17023,16893,19113,19244,19244,18460,18199],[17677,16501,16762,15064,15195,17023,17154,17285,15979,16501],[16501,15064,15717,13497,13628,15848,15326,15979,15195,14672],[17023,16109,16762,14150,14150,15979,17023,16370,15064,15848],[15456,13889,13628,11799,11799,14542,14019,14281,13366,13236],[21203,19766,20419,18330,18068,20550,20419,20681,14332,13810],[17205,14463,15116,13156,14201,15899,15769,14985,14724,14071],[15116,12895,13548,11328,12242,14201,14201,13287,12895,12503]],scripts=["ramp is yours. Clear to depart", "wind steady. Release on the horn", "clear for final. Watch the threshold", "approach approved. Lanterns are lit", "go around. I say again, go around", "hold position. Traffic on the stone", "stand by for launch clearance", "roost way clear. Follow the paddles", "hold short of the ramp", "proceed to your assigned bay", "welcome home. Clear the landing zone", "priority granted. All stations stand by", "look out for turbulence over the ridge", "departure approved. Safe travels", "leaving the stone", "airborne. Good lift today", "turning downwind for the valley", "crossing the north beacon", "circling over the ridge", "on final, gear ready", "inbound. Requesting a perch", "touchdown confirmed", "ready for departure", "waiting for the horn", "going around. Climbing now", "loads secure. Standing by", "passing the outer marker", "on the return leg", "bring it in slowly", "clear of the lane", "checking the harness now", "water on the way", "all straps secure", "keep that tail clear", "crew in position", "inspection complete", "stand by for loading", "hold still. Almost done", "release crew standing by", "your mail is on the way", "seal checked. Ready to load", "outbound manifest confirmed", "incoming mail received", "last pouch is on board", "your dispatch is ready", "route confirmed. Stand by", "delivery logged at the keep", "pouches accounted for"]
let reverbLevel,ac,bus,amb,verb,hiss,windNoise,rainNoise,burn,enabled=false,speaking=0,subUntil=0,waiting=[],nextReport=0,lastBeat=[],beats=0,limitSound=0,voice,voiceToken=0
function listen(){let m=S.fleet[P.id];return [V(17,2,4),V(11,3,-7),V(-15,13,-8),V(0,2,-2),V(m.x,m.y+2,m.z),V(18*S.dir,1,10),cam===ortho?V(5,12,11):cam.position][P.ear]}
function tone(f,end,len,amp,m,type='sine',delay=0,filter=1500){
if(!enabled||ac.currentTime<limitSound)return
let o=type==='noise'?ac.createBufferSource():ac.createOscillator(),start=ac.currentTime+delay,en=ac.createGain(),pan=ac.createStereoPanner(),l=listen(),bi=ac.createBiquadFilter()
if(m){let d=V(m.x,m.y,m.z).sub(l);amp/=1+d.length()*.042;pan.pan.value=cl((d.x*cos(az)-d.z*sin(az))*.049,-.92,.92)}
bi.frequency.value=filter;bi.Q.value=.7
if(type==='noise'){o.buffer=hiss;o.loop=true;o.playbackRate.value=f;bi.frequency.setValueAtTime(filter,start);bi.frequency.exponentialRampToValueAtTime(end,start+len)}
else{o.type=type;o.frequency.setValueAtTime(f,start);o.frequency.exponentialRampToValueAtTime(end,start+len)}
en.gain.setValueAtTime(.0001,start);amp*=P.beasts;en.gain.exponentialRampToValueAtTime(max(.0002,amp),start+min(.065,len*.19));en.gain.exponentialRampToValueAtTime(.0001,start+len)
o.connect(bi).connect(en).connect(pan);pan.connect(amb);pan.connect(verb);o.start(start);o.stop(start+len+.03)}
function bed(filter,q){let o=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();o.buffer=hiss;o.loop=true;f.type='bandpass';f.frequency.value=filter;f.Q.value=q;o.connect(f).connect(g).connect(amb);o.start(0,Math.random()*3);g.gain.value=0;return g.gain}
function soundToggle(){
if(!ac){
ac=new AudioContext();bus=ac.createGain();amb=ac.createGain();let comp=ac.createDynamicsCompressor()
amb.connect(bus);bus.connect(comp).connect(LW.output(ac))
hiss=ac.createBuffer(1,ac.sampleRate*5,ac.sampleRate);let a=hiss.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
verb=ac.createConvolver();let ir=ac.createBuffer(2,ac.sampleRate*1.6,ac.sampleRate)
for(let ch=0;ch<2;ch++){let a=ir.getChannelData(ch);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length)**4}
verb.buffer=ir;let re=ac.createGain();reverbLevel=re.gain;re.gain.value=.24;verb.connect(re).connect(amb)
windNoise=bed(315,.75);rainNoise=bed(4200,.55);burn=bed(1070,1.2)
}
enabled=!enabled;ac.resume();bus.gain.value=enabled?P.vol:0;voiceToken++
if(enabled){sink('horn',S.fleet[P.id]);speaking=0;announce(S.fleet[P.id],45,2,true)}
else if(voice)try{voice.stop()}catch{}
LW.sound(enabled)}
const sheets=[]
function announce(m,l,ch,force=false){
if(!force&&(P.chan&&P.chan!==ch||performance.now()<speaking||P.speed>2))return
if(P.sub){caption(channels[ch],m.n+', '+scripts[l]+'.');subUntil=performance.now()+3900}
speaking=performance.now()+3550
if(!enabled)return
let token=++voiceToken,at=clips[l].slice(0,m.i).reduce((a,b)=>a+b,0)
;(sheets[l]??=fetch(new URL('voices-'+l+'.mp3',import.meta.url)).then(r=>r.arrayBuffer())).then(b=>ac.decodeAudioData(b.slice(at,at+clips[l][m.i]))).then(b=>{
if(!enabled||token!==voiceToken)return
voice=ac.createBufferSource();voice.buffer=b;let g=ac.createGain();g.gain.value=.84*P.speech;voice.connect(g).connect(bus);voice.start()
speaking=performance.now()+b.duration*1000+420;amb.gain.setTargetAtTime(.38,ac.currentTime,.04);amb.gain.setTargetAtTime(1,ac.currentTime+b.duration,.24)
}).catch(()=>{delete sheets[l];toast('Some voices could not load')})}
sink=(what,m,l,ch)=>{
if(what==='say'){
let alt={0:[0,1,13],7:[7,9],10:[10,29],14:[14,15],16:[16,27],20:[20,26],21:[21,29],22:[22,23,25],28:[28,34,33],30:[30,37],31:[31,36],35:[35,32],39:[39,44],43:[43,32,38],46:[46,47]}
if(alt[l])l=pick(alt[l],m.exp+m.cycles+floor(S.t/67))
if(P.speed>2||P.chan&&P.chan!==ch)return
let urgent=[0,1,2,3,4,8,11,13].includes(l)
if(urgent||performance.now()>speaking){if(urgent&&voice)try{voice.stop()}catch{};announce(m,l,ch,urgent)}
else{waiting=waiting.filter(a=>a.ch!==ch);waiting.push({m,l,ch,time:S.t,state:m.state})}
return}
if(!enabled||P.speed>2)return
if(what==='horn'){if(m.i===5||m.i===8)for(let n=0;n<3;n++)tone(443,440,.38,.081,m,'sawtooth',n*.22,1800);for(let i=1;i<=8;i++)for(let j=0;j<2;j++){let f=(j?220:146.83)*i;tone(f*.977,f,j?1.6:.84,.23/i,m,'sine',j*.46,4200)}}
if(what==='land')sink('clip',m)
if(what==='leap'||what==='land'||what==='spark'||what==='thunder'){
let th=what==='thunder';tone(1,th?75:210,th?5:1.33,1.3,m,'noise',th?1.4:0,th?720:2890);tone(th?85:155,34,th?4:.86,.32,m,'sine',th?1.42:0)}
if(what==='clip')for(let n=0;n<3;n++)tone(2270-410*n,960,.11,.057,m,'triangle',n*.145)
if(what==='cry')tone(1350,472,1.5,.1,m,'sawtooth')
if(what==='chain')for(let k=0;k<14;k++)tone(740+k%3*111,683,.14,.1,m,'triangle',k*.11)
}
function mixAudio(){
let t=performance.now()/1000,w=S.w,m=S.fleet[P.id]
if(t>nextReport){nextReport=t+27
if([5,6,7,4].includes(S.w)||P.chan===4)sink('say',S.fleet.find(onAir)||m,12,4)
else if(P.chan===0&&S.lock<0)sink('say',m,45,2)}
if(waiting.length&&performance.now()>speaking){
let v=waiting.pop();if(S.t-v.time<4&&v.m.state===v.state&&(!P.chan||P.chan===v.ch))announce(v.m,v.l,v.ch)}
if(!enabled)return
t=ac.currentTime;reverbLevel.setTargetAtTime([.19,.38,.08,.64,.06,.23,.16][P.ear],t,.18)

bus.gain.setTargetAtTime(P.vol*(P.speed?1:.17),t,.09)
windNoise.setTargetAtTime(P.air*(.046+.004*S.kt+.035*sin(t*.65))*[1,.26,1.85,.4,1.6+m.v*.1,1.36,1][P.ear],t,.18)
rainNoise.setTargetAtTime(P.air*([3,4,6].includes(w)?w===3?.045:.14:0)+(S.fire>S.t||S.event===8?.16:0),t,.13)
burn.setTargetAtTime(P.ear===5?.042:.009,t,.14)
if(P.speed>2||!P.speed)return
for(let m of S.fleet){
let step=floor(m.phase/(onAir(m)?6.28:3.14))
if(lastBeat[m.i]!==step){
lastBeat[m.i]=step
if(onAir(m)&&!glide(m.i)&&m.flap>.18){tone(.68,82,.77,.54,m,'noise',0,780);tone(102-m.i,37,.62,.174,m)}
else if(m.v>0&&!onAir(m)){tone(330,102,.135,.136,m,'triangle');tone(1,410,.11,.2,m,'noise',.02,3800)}
else if(m.state==='Grooming'||m.state==='Saddling')tone(590,320,.22,.04,m,'sawtooth')
}}
if(sin(t*1.7)>.66&&S.wet>.3&&Math.random()<.42)tone(1,800,.16,.095,{x:11,y:6,z:-8},'noise',0,6000)
if(t>beats){beats=t+2+Math.random()*3;let q=S.fleet[floor(Math.random()*10)]
if(!glide(q.i)&&q.state!=='Away')tone(62+q.i*7,41+q.i*2,1.68,.118,q,'sawtooth',0,240)
for(let i=0;i<4;i++)tone(1,1200,.052,.15,{x:9,y:1,z:12},'noise',i*.16,5500)
if(S.lock>=0)tone(1320,1810,.37,.044,S.fleet[S.lock])
}}

// ---- The interface
const storeKey='wyvern-post.v3',cameraNames=split('Isometric|Ramp threshold|Visitor gallery|Signal spire|Behind the wyvern|At the wing tip|In the saddle|Inside the roost|Drone|Free camera')
const sceneNames=split('Misty dawn mail|Express rush|Golden hour lift|Gale on the ridge|Midnight braziers|Royal postal pageant|Winter frost|Night courier|A whole day|Surprise me')
const eventNames=events
const channelNames=split('All|Spire|Roost|Approach|Weather'),earNames=split('Visitor gallery|Sorting keep|Signal spire|Inside the roost|In the saddle|Edge of the ramp|Where the camera is')
const saying={Upwind:'Climbing away',Thermal:'Riding the lift',Base:'Turning in',Final:'Coming in to land','Go around':'Going round again',Holding:'Circling',Inbound:'On the way',Display:'Showing off',Rescue:'On a rescue',Away:'Away',Hauling:'Hauling supplies',Run:'Running to jump','Taxi out':'Walking out','Taxi in':'Walking in',Landing:'Landing',Abort:'Turning back',Repair:'Having a strap mended',Winch:'On the winch',Guiding:'Being guided in',Folding:'Folding wings',Unloading:'Unloading',Feeding:'Eating',Grooming:'Being brushed',Inspection:'Being checked',Loading:'Loading mail',Saddling:'Being saddled',Ready:'Ready to go'}
let resetting=false,storage=true,cinema=false,inspecting=-1
function data(){return JSON.stringify({S,P:{...P,cin:false,speed:1},v:3})}
function take(s){const a=JSON.parse(s);if(a?.v!==3||a.S?.fleet?.length!==10||a.S.carts?.length!==12||a.S.crew?.length!==48||!a.S.fleet.every((m,i)=>m.i===i&&isFinite(m.x)&&typeof m.n==='string'))throw Error();S=a.S;for(const k in P)if(typeof a.P?.[k]===typeof P[k])P[k]=a.P[k]
 S.fleet.forEach((m,i)=>m.n=names[i]);P.dither=P.dof=P.cin=false;P.role=0;P.speed=1}
try{const v=localStorage.getItem(storeKey);if(v)take(v)}catch{storage=false;fresh()}
function save(told){if(resetting)return;try{localStorage.setItem(storeKey,LW.asLeft(data));if(told)LW.saved(S.day,S.time)}catch{if(told)LW.cannotSave()}}
addEventListener('pagehide',()=>save());setInterval(()=>save(),12000)

const plain=s=>String(s).replaceAll(' · ',', ').replaceAll(' → ',': ')
const click=(id,f)=>$(id).onclick=f,pickOf=(id,f)=>$(id).onchange=e=>f(+e.target.value)
const text=(id,s)=>{if($(id).textContent!==String(s))$(id).textContent=s},press=(id,v)=>$(id).setAttribute('aria-pressed',!!v),check=(id,v)=>{if($(id).checked!==!!v)$(id).checked=!!v}
const pickAt=(id,n)=>{if(+$(id).value!==n)$(id).value=n}
function opts(id,a,n){$(id).replaceChildren(...a.map((v,j)=>new Option(v,j)));$(id).value=n}
const row=(a,b)=>{const e=document.createElement('div'),v=document.createElement('b');e.className='data';e.append(a);v.textContent=b;e.append(v);return e}
const callLine=(who,what,at)=>LW.call(who,what,at)
const fill=(id,rows)=>{const e=$(id),now=rows.map(r=>r.textContent).join('|');if(e.dataset.now===now)return;e.dataset.now=now;e.replaceChildren(...rows)}
const showing=i=>!$('p'+i).hidden
const pressAll=(id,at)=>[...$(id).children].forEach((e,i)=>{const v=String(i===at);if(e.getAttribute('aria-pressed')!==v)e.setAttribute('aria-pressed',v)})
function toast(s){$('note').textContent=plain(s)}
const calls=[]
function caption(who,what){const e=$('caption');e.hidden=!who;if(who){e.replaceChildren(...callLine(who,what).childNodes);calls.unshift([who,what,S.time]);calls.length=min(calls.length,24)}}
const chosen=()=>S.fleet[P.id],doing=m=>saying[m.state]||m.state

// ---- Cameras
function resetView(){roam.set(0,0,0);zoom=1;az=.35;el=.49}
function selectCam(i){P.cam=i;zoom=1;cinTime=S.t+10;if(i===0)resetView();if(i===9){free.set(16,14,34);az=.44;el=.33}pickAt('camera',i)}
// Moving inside a fixed view hands you the free camera, exactly where that view stood.
function freeHere(){
 if(P.cam===0||P.cam===9)return true
 const d=cam.getWorldDirection(V()),at=cam.position.clone(),z=cl(57/cam.fov,.58,3.1);selectCam(9);free.copy(at);az=atan2(-d.x,-d.z);el=Math.asin(-d.y);zoom=z;return true}
const zoomBy=f=>{zoom=cl(zoom*f,.52,3.8)}
import('../shared/move.js').then(({steer,slide,within})=>steer({el:canvas,can:freeHere,cursorZoom:()=>P.cam===0,wake:()=>cinTime=S.t+20,
 turn:(x,y)=>{const k=P.cam===9?-.6:1;az-=x*.008*k;el=cl(el+y*.006*k,P.cam===9?-1.4:.12,1.46)},
 move:(x,y)=>{
  if(P.cam===9){const k=.06/zoom;free.addScaledVector(V(cos(az),0,-sin(az)),-x*k).addScaledVector(V(-sin(az),0,-cos(az)),y*k);free.x=cl(free.x,-85,85);free.z=cl(free.z,-85,85);return}
  const [a,b]=slide(az,el,(ortho.right-ortho.left)/W,x,y);[roam.x,roam.z]=within(roam.x+a,roam.z+b,55)},
 zoom:k=>{const was=zoom;zoomBy(k);return zoom/was},home:()=>selectCam(0)}))
function followMount(i){P.id=i;const m=chosen();if(m.state==='Away'){toast(m.n+' is away delivering');return}selectCam(4);toast('Following '+m.n+'. Press 0 to come back.')}

// ---- Small pictures. Every mark is a whole square.
const pen=(id,w,h)=>{const c=$(id);if(c.width!==w){c.width=w;c.height=h}const x=c.getContext('2d');return (a,b,c1,d,col)=>{x.fillStyle=col;x.fillRect(Math.round(a),Math.round(b),Math.round(c1),Math.round(d))}}
const skins=split('ec7334|b45234|f5d484|7cbfa1|d5f8ec|ea5261|a9784c|f1bf6b|eed2a4|9672aa')
// The chosen mount in its stall, or out over the ridge
const poses={stand:['.........................bb..','........................bbbb.','.......................bbbkbb','.......................bbbbbb','......................bbb....','..........mm.........bbb.....','.........mmmm.......bbb......','........mmmmmmbbbbbbbbb......','....bbbbmmmmmmmbbbbbbbb......','.bbbbbbbbmmmmmmbbbbbbb.......','bb....bbbbbmmmmbbbbbb........','........bbbbbbbbbbb..........','........bb.....bb............','........bb.....bb............','.......kkk....kkk............'],
 up:['.........mmm.................','.........mmmmm...............','..........mmmmmm.............','...........mmmmmm........bb..','............mmmmmm......bbbb.','............mmmmmmm....bbbkbb','.............mmmmmm...bbbbbbb','.............mmmmmmbbbbbb....','....bbbbbbbbbmmmmmbbbbbb.....','.bbbbbbbbbbbbbbmmbbbbb.......','bb.......bbbbbbbbbbb.........','..........kk....kk...........','.............................','.............................','.............................'],
 down:['.............................','.............................','.............................','.........................bb..','........................bbbb.','.......................bbbkbb','......................bbbbbbb','...................bbbbbb....','....bbbbbbbbbmmmmbbbbbbb.....','.bbbbbbbbbbbbmmmmmbbbb.......','bb.......bbbmmmmmmbb.........','...........mmmmmmm...........','..........mmmmmm.............','.........mmmmm...............','.........mm..................']}
function mountView(){
 const w=270,h=112,r=pen('mountArt',w,h),m=chosen(),air=onAir(m),night=day<.4,q=4,t=S.t
 if(air||m.state==='Away'){
  r(0,0,w,h,night?'#1d2744':'#8fc4cf');for(let i=0;i<(night?26:0);i++)r(i*67%w,i*31%70,2,2,'#cfd8ea')
  for(let j=0;j<3;j++)for(let x=0;x<w;x+=6){const k=x+t*(3+j*5)+j*90,y=h-(34-j*10)-floor((sin(k*.031)+sin(k*.074+j))*4)*2;r(x,y,6,h-y,[night?'#2d3a5c':'#9fb3c6',night?'#26324f':'#6f94a0',night?'#1b2541':'#46776f'][j])}
 }else{
  r(0,0,w,h,night?'#3a2a2e':'#8f7a66');for(let y=0;y<92;y+=12)for(let x=(y/12%2)*12-12;x<w;x+=24)r(x+1,y+1,22,10,night?'#463337':'#a48d75')
  r(0,92,w,20,'#4c3a34');for(let x=0;x<w;x+=18)r(x+1,93,16,6,'#6d5344')
  r(14,18,10,30,'#46272d');r(16,24,6,10,sin(t*9)>.2?'#ffcb67':'#f76433')
  if(['Feeding','Unloading','Loading'].includes(m.state)){r(206,78,34,14,'#76402b');r(208,74,30,5,m.state==='Feeding'?'#a3532e':'#fff0c5')}
 }
 if(m.state==='Away'){r(96,40,78,30,'#fff0c5');r(96,40,78,3,'#cf8848');for(let i=0;i<13;i++){r(96+i*3,40+i*1.5,3,2,'#cf8848');r(171-i*3,40+i*1.5,3,2,'#cf8848')}r(131,55,9,9,'#bc3820');return}
 const body='#'+colors[m.i],mem='#'+skins[m.i],flap=air?(m.flap>.2?floor(m.phase/PI)%2:t%4<3.4?0:1):-1,rows=flap<0?poses.stand:flap?poses.down:poses.up,X=76,Y=air?20+floor(sin(t*2)*2)*2:32
 rows.forEach((s,y)=>[...s].forEach((c,x)=>{if(c!=='.')r(X+x*q,Y+y*q,q,q,c==='b'?body:c==='m'?mem:'#1b2136')}))
 if(air||['Ready','Run','Taxi out'].includes(m.state)){const b=Y+(flap<0?5:6)*q;r(X+17*q,b-8,8,10,'#be482a');r(X+17*q+1,b-14,6,6,'#f2a866')}
}
// The ridge from above: ramp, roosts, rising air and everyone in the sky
function mapView(){
 const w=270,h=168,r=pen('map',w,h),k=2.7,X=x=>135+x*k,Z=z=>72+z*k
 r(0,0,w,h,'#24433c');for(let y=0;y<h;y+=6)for(let x=0;x<w;x+=6){const n=sin(x*.05+1)+sin(y*.07)+sin((x+y)*.031);if(n>1.1)r(x,y,6,6,'#2f5548');else if(n<-1.2)r(x,y,6,6,'#1d3834')}
 for(let i=0;i<h;i+=3)r(135+sin(((i-72)/k)*.054)*35-10,i,12,3,'#3f7f92')
 const up=strength();for(let j=0;j<3;j++){const cx=X(thermalX(j)),cz=Z(thermalZ(j)),R=10+up*5;for(let a=0;a<40;a++){const b=a/40*PI*2+S.t*.3;if(a%4<3)r(cx+cos(b)*R-1,cz+sin(b)*R-1,3,3,'#e8b64a')}r(cx-1,cz-4,3,7,'#e8b64a');r(cx-4,cz-1,9,2,'#e8b64a')}
 r(X(-21),Z(-12),42*k,25*k,'#8d7a63');r(X(-21),Z(-12),42*k,7*k,'#b04a2c');r(X(-12),Z(-6),24*k,5*k,'#2e5260');r(X(-25),Z(7.6),50*k,4.8*k,S.lock>=0?'#c8643a':'#58505c');for(let i=-22;i<24;i+=6)r(X(i),Z(9.8),6,2,'#fff0c5')
 trails.forEach((l,i)=>l.forEach(p=>r(X(p[0]),Z(p[1]),2,2,i===P.id?'#d9e67a':'#5f8578')))
 for(const m of S.fleet)if(m.state!=='Away'){const x=X(m.x),z=Z(m.z);if(x<4||x>w-4||z<4||z>h-4)continue;const c=m.i===P.id?'#eaf58a':'#'+colors[m.i];r(x-5,z-2,11,4,'#101c1a');r(x-4,z-1,9,2,c);r(x-1+cos(m.a)*3,z-1+sin(m.a)*3,3,3,c);r(x-2,z-3,4,6,c)}
}
// What the keep has left: meat on hooks, water in barrels, letters on the shelf
function keepView(){
 const w=270,h=112,r=pen('larder',w,h),night=day<.4
 r(0,0,w,h,night?'#3a2a2e':'#8f7a66');for(let y=0;y<96;y+=12)for(let x=(y/12%2)*12-12;x<w;x+=24)r(x+1,y+1,22,10,night?'#463337':'#a48d75')
 r(0,96,w,16,'#5a4034');r(8,14,112,5,'#46272d')
 for(let i=0;i<8;i++){const on=S.meat/80*8>i;r(16+i*13,19,2,6,'#353b44');if(on){r(12+i*13,25,10,16,'#a3382e');r(14+i*13,27,4,8,'#d9705c');r(15+i*13,41,4,6,'#fff0c5')}}
 for(let i=0;i<4;i++){const x=14+i*27,full=cl(S.water/80*4-i);r(x,60,22,36,'#76402b');r(x+2,60,3,36,'#a35f38');r(x-1,66,24,3,'#353b44');r(x-1,86,24,3,'#353b44');if(full>0){r(x+8,92-full*28,6,full*28,'#70a1a8');r(x+8,92-full*28,6,2,'#cfe3d8')}else r(x+8,64,6,28,'#46272d')}
 r(136,14,122,82,'#5a3526');for(let y=0;y<4;y++){r(140,18+y*20,114,16,'#3a2420');for(let i=0;i<10;i++)if((y*10+i)*7%40<min(40,S.serial%40+10))r(142+i*11,22+y*20,9,12,(i+y)%4?'#fff0c5':'#e8c98c'),(i+y)%3||r(145+i*11,27+y*20,3,3,'#bc3820')}
}

// ---- What the panel says
const trails=names.map(()=>[]);let trailAt=0
const rough=()=>S.w===6?'Storm on the ridge':S.w===5||S.event===3?'Fog on the cliff':S.w===7?'Wind on the stone':S.wet>.4?'Wet stone':S.snow>.3?'Snow on the ramp':'Dry stone'
const windNow=()=>LW.wind(S.wind,S.kt)
const when=m=>onAir(m)||m.state==='Away'||['Landing','Taxi in','Hauling'].includes(m.state)?'':m.state==='Ready'?hm(S.time+max(0,m.due-S.t)):''
function hud(){
 const F=S.fleet,m=chosen(),out=F.filter(q=>['Run','Taxi out'].includes(q.state))[0]||F.filter(q=>q.state==='Ready').sort((a,b)=>a.due-b.due)[0]||F.find(q=>['Saddling','Loading','Inspection'].includes(q.state)),
  back=F.filter(q=>['Final','Landing','Taxi in'].includes(q.state))[0]||F.find(q=>['Holding','Base','Go around'].includes(q.state))||F.find(q=>q.state==='Inbound'),lock=S.lock>=0?F[S.lock]:null,held=block()
 text('clock',hm(S.time));text('outval',out?out.n:'Sorting mail');text('inval',back?back.n:'Sky is clear')
 text('ticker',held?({'Lightning hold':'Waiting out the lightning','Foam response':'Putting the hay out','Eagle hold':'Waiting for the eagle','Pump drill':'Fire drill','Handlers on apron':'Settling a squabble'})[held]||held:lock?lock.n+', '+doing(lock).toLowerCase():S.event>=0?eventNames[S.event]:'The ramp is clear')
 pickAt('season',S.season);pickAt('weather',S.w);pickAt('mount',P.id)
 if(showing(0))LW.sky({min:S.time,air:rough(),from:S.wind,kt:S.kt})
 if(showing(1)){check('evolve',S.auto);check('clockrun',S.autoTime);check('extended',P.ext);check('cuts',P.cuts);LW.event(S.event>=0&&eventNames[S.event],S.end-S.t)}
 if(showing(2)){F.forEach((q,i)=>{const e=$('fleet').children[i];[q.n,doing(q),when(q)].forEach((v,k)=>{if(e.children[k].textContent!==v)e.children[k].textContent=v})});pressAll('fleet',P.id);text('flying',F.filter(onAir).length+' in the air')}
 if(showing(3)){mountView();text('mountNow',doing(m));fill('mountRows',[row('Goes to',towns[m.i]),row('Carrying',m.cargo==='Rack'||m.cargo==='Clerk'?'Empty panniers':m.cargo==='Pannier'?m.mass+' kg of mail':m.cargo==='Inbound'?'Mail for the keep':m.cargo),row('Speed',onAir(m)?(m.v*1.94).toFixed(0)+' kt at '+m.y.toFixed(0)+' m':'On the ground'),row('Strength',floor(m.st)+'%'),row('Hunger',floor(m.hun)+'%'),row(m.i===1?'Likely to sneeze sparks':'Landings',m.i===1?floor(m.risk)+'%':m.exp)])}
 if(showing(4)){fill('rampRows',[row('In use',S.dir<0?'27, to the west':'09, to the east'),row('Now',held?'Held':lock?lock.n:'Open'),row('Wind',windNow()),row('Rising air',strength()>2.2?'Strong':strength()>1.1?'Fair':'Weak'),...[0,1,2].map(b=>{const q=F.find(a=>a.b===b);return row('Roost '+(b+1),q?q.n:'Free')})]);check('manual',S.manual);const wait=F.find(q=>q.state==='Holding'&&q.b<0);text('waiting',wait?wait.n+' is circling':'Nobody is waiting');[...$('roost').children].forEach((e,i)=>e.disabled=!wait||F.some(q=>q.b===i))}
 if(showing(5)){mapView();fill('mapRows',[row('Under '+m.n,onAir(m)?lift(m.x,m.z).toFixed(1)+' m/s up':'Solid ground'),row('Strongest lift',strength().toFixed(1)+' m/s'),row('Circling',F.filter(q=>q.state==='Holding').length||'None')])}
 if(showing(6)){keepView();fill('keepRows',[row('Meat',S.meat+' of 80'),row('Water',S.water+' of 80'),row('Bags delivered',S.delivered),row('Last delivery',S.trail[0]?S.trail[0].route+', '+S.trail[0].at:'None yet')])}
 if(showing(7)){fill('feed',calls.length?calls.slice(0,16).map(c=>callLine(...c)):[callLine('Post','No calls yet.')])}
 if(showing(8)){press('pixel',!P.raw);press('raw',P.raw);check('gentle',P.motion)}
 if(showing(9)){fill('history',S.log.slice(0,16).map(t=>callLine(t.slice(0,5),t.slice(7))));fill('routes',S.trail.length?S.trail.slice(0,14).map(q=>row('Bag '+q.id+' to '+q.route,q.at)):[row('No deliveries yet','')]);text('found',S.delivered+' so far')}
 if(inspecting>=0)cardText()
}
function cardText(){const m=S.fleet[inspecting];text('cardName',m.n);text('cardText',doing(m)+'. '+(m.i===6?'Brings meat and water up the path.':'Flies the '+towns[m.i]+' mail.'))}
function hideCard(){inspecting=-1;$('card').hidden=true}
function choose(i,card){P.id=i;if(card){inspecting=i;$('card').hidden=false;cardText()}hud()}

// ---- Controls
function sendOut(i){
 const m=S.fleet[i],s=m.state,held=block();P.id=i
 if(i===6){request(6,4);toast('The mule will bring supplies up sooner')}
 else if(s==='Away'){request(i,4);toast(m.n+' is called back to the post')}
 else if(onAir(m)||['Run','Taxi out','Landing','Taxi in'].includes(s)){request(i,4);toast(m.n+' is flying already, and comes home sooner')}
 else{request(i,8);toast(held?m.n+' goes as soon as the ramp opens':s==='Ready'?m.n+' is next on the ramp':m.n+' goes as soon as the straps are on')}
 sink('horn',m);hud()}
function playScene(i){
 hideCard();const j=i===9?floor(Math.random()*9):i
 if(S.event>=0)eventEnd()
 S.time=[372,590,1040,826,8,964,466,1285,330][j];S.season=[0,2,1,2,3,1,3,1,0][j];P.preset=j;S.autoTime=true;S.rate=1;sky([0,1,0,7,1,0,8,5,1][j]);S.next=S.t+200;S.wind=j===3?74:270
 S.snow=j===6?.9:0;S.wet=0
 if(j===1||j===7)eventStart(11,true);if(j===5)eventStart(6,true);if(j===2)request(2,8)
 P.id=[0,5,2,2,1,0,4,5,0][j];trees();selectCam(0);LW.go(1);toast(sceneNames[j]);hud()}
opts('camera',cameraNames,0);opts('preset',sceneNames,0);opts('event',eventNames,0);opts('weather',LW.skies,S.w);opts('season',seasons,S.season)
opts('mount',S.fleet.map((m,i)=>m.n+', '+towns[i]),P.id);opts('listen',earNames,P.ear);opts('channel',channelNames,P.chan)
$('fleet').replaceChildren(...S.fleet.map((m,i)=>{const e=document.createElement('button');e.innerHTML='<b></b><span></span><time></time>';e.onclick=()=>choose(i);return e}))
pickOf('camera',selectCam);pickOf('weather',w=>{sky(w);S.next=S.t+150;hud()});pickOf('season',i=>{S.season=i;trees()});pickOf('mount',i=>choose(i))
$('hour').oninput=e=>{S.time=+e.target.value;hud()}
click('turnWind',()=>{reverse();toast('The wind turns. The ramp will follow.');hud()})
click('setScene',()=>playScene(+$('preset').value));click('trigger',()=>{const i=+$('event').value;eventStart(i,true);toast(eventNames[i]);hud()})
for(const [id,f] of Object.entries({evolve:v=>{S.auto=v;S.next=S.t+60},clockrun:v=>S.autoTime=v,extended:v=>P.ext=v,cuts:v=>P.cuts=v,manual:v=>{S.manual=v;toast(v?'Nobody leaves until you send them':'The guild runs the ramp')},subs:v=>{P.sub=v;if(!v)caption()},gentle:v=>P.motion=v}))$(id).onchange=e=>{f(e.target.checked);hud()}
$('subs').checked=P.sub
click('send',()=>sendOut(P.id));click('watch',()=>followMount(P.id));click('send2',()=>sendOut(P.id));click('watch2',()=>followMount(P.id))
click('next',()=>{const m=S.fleet.filter(q=>q.state==='Ready').sort((a,b)=>a.due-b.due)[0];if(m)sendOut(m.i);else toast('Nobody is ready yet')})
click('round',()=>{const m=S.fleet[S.lock];if(m?.state==='Final'){m.go=true;toast(m.n+' climbs away and tries again')}else toast('Nobody is coming in right now')})
click('flip',()=>{reverse();toast('The wind turns. The ramp will follow.');hud()})
;[...$('roost').children].forEach((e,b)=>e.onclick=()=>{const m=S.fleet.find(q=>q.state==='Holding'&&q.b<0);if(m&&!S.fleet.some(q=>q.b===b)){m.b=b;toast(m.n+' gets roost '+(b+1));hud()}})
click('express',()=>{request(5,9);toast('Talon-7 is called for the express letter');hud()});click('restock',()=>{eventStart(5,true);toast('The meat convoy is coming up the path');hud()});click('pageant',()=>{eventStart(6,true);toast('The pageant begins');hud()});click('drill',()=>{eventStart(8,true);toast('Fire drill on the ramp');hud()})
pickOf('listen',i=>P.ear=i);pickOf('channel',i=>{P.chan=i;waiting=[];hud()})
for(const [id,k] of [['vol','vol'],['mix-air','air'],['mix-beasts','beasts'],['mix-speech','speech']])LW.slider(id,()=>P[k],v=>P[k]=v)
LW.speakersMenu()
click('left',()=>{if(P.cam)selectCam(0);az+=PI/4});click('right',()=>{if(P.cam)selectCam(0);az-=PI/4})
click('pixel',()=>{P.raw=false;size();hud()});click('raw',()=>{P.raw=true;size();hud()})
click('plus',()=>zoomBy(1.18));click('minus',()=>zoomBy(1/1.18))
click('cardClose',hideCard);click('cardGo',()=>{const i=inspecting;hideCard();followMount(i)});click('cardSend',()=>sendOut(inspecting))
click('sound',()=>{try{soundToggle()}catch{toast('Sound could not start in this browser')}})
document.documentElement.classList.toggle('dark',!!P.theme);click('theme',()=>{P.theme=document.documentElement.classList.toggle('dark');LW.theme(P.theme)})
const download=(url,name)=>{const a=document.createElement('a');a.href=url;a.download=name;a.click()}
click('shot',()=>{draw();download(artPhoto(canvas),'Wyvern-Post-'+hm(S.time).replace(':','')+'.png')})
click('save',()=>save(true));LW.fresh('post',()=>{resetting=true;localStorage.removeItem(storeKey);localStorage.removeItem(storeKey+'.prev')})
LW.files({name:'Wyvern-Post',place:'post',day:()=>S.day,data,check:next=>{const now=data(),was={...P};try{take(JSON.stringify(next));return true}catch{return false}finally{S=JSON.parse(now).S;Object.assign(P,was)}},take:next=>{take(JSON.stringify(next));LW.go(1);trees();selectCam(0);save();hud();text('saveNote','Opened. Day '+S.day+', '+hm(S.time)+'.')}})
function theater(on){
 cinema=P.cin=on;cinTime=0;document.body.classList.toggle('cine',on)
 if(on)document.documentElement.requestFullscreen?.().catch(()=>{});else{if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});selectCam(0)}
}
click('cinema',()=>theater(true));click('exit',()=>theater(false));document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&cinema)theater(false)})
const pointers=new Map;let moved=0
canvas.onpointerdown=e=>{if(e.button&&e.pointerType==='mouse')return;canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);moved=pointers.size>1?80:0}
canvas.onpointermove=e=>{const p=pointers.get(e.pointerId);if(!p)return;pointers.set(e.pointerId,e);const dx=e.clientX-p.clientX,dy=e.clientY-p.clientY;moved+=abs(dx)+abs(dy);if(pointers.size>1||moved<4)return
 cinTime=S.t+20;if(P.cam!==0&&P.cam!==9)freeHere()
 const k=P.cam===9?-.6:1;az-=dx*.008*k;el=cl(el+dy*.006*k,P.cam===9?-1.4:.12,1.46)}
canvas.onpointercancel=e=>pointers.delete(e.pointerId)
canvas.onpointerup=e=>{
 if(!pointers.delete(e.pointerId)||moved>5)return
 const r=canvas.getBoundingClientRect(),far=(x,y,z)=>{const p=V(x,y,z).project(cam);return p.z>1?1e9:hypot((p.x+1)*r.width/2-e.clientX+r.left,(1-p.y)*r.height/2-e.clientY+r.top)}
 if(far(-21,4.6,10)<30){$('turnWind').click();return}
 let near=40,hit=-1;for(const m of S.fleet){const d=far(m.x,m.y+1.5,m.z);if(d<near&&m.state!=='Away'){near=d;hit=m.i}}
 if(hit>=0)choose(hit,true);else hideCard()
}
addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||document.querySelector('dialog[open]'))return;const k=e.key.toLowerCase()
 if(k==='escape')hideCard()})
document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden){save();ac?.suspend()}else if(enabled)ac?.resume()})
let last=performance.now(),uiAt=0,debt=0,first=true
function loop(now){
 requestAnimationFrame(loop)
 const dt=cl((now-last)/1000,0,.25),was=S.season;last=now;debt+=dt*P.speed
 while(debt>=1/60){tick(1/60);debt-=1/60}
 if(was!==S.season)trees()
 if(S.t-trailAt>.7||S.t<trailAt){trailAt=S.t;for(const m of S.fleet){const a=trails[m.i];if(!onAir(m))a.length=0;else{a.push([m.x,m.z]);if(a.length>40)a.shift()}}}
 if(cinema)pickAt('camera',P.cam)
 draw();mixAudio()
 if(now>subUntil&&!$('caption').hidden)caption()
 if(now-uiAt>160){hud();uiAt=now}
 if(first){first=false;$('loading').hidden=true}
}
{const c=P.cam;selectCam(c)}
trees();LW.speed((rate,off)=>P.speed=off?0:rate);LW.sound(false);LW.theme(P.theme);size();new ResizeObserver(size).observe($('scene'));addEventListener('resize',size)
// The whole island on the home page, and your own view back when you step inside
LW.home({kept:[()=>({cam:P.cam,raw:P.raw}),k=>Object.assign(P,k)],view:[()=>({zoom,az,el,roam:roam.clone(),free:free.clone()}),v=>{({zoom,az,el}=v);roam.copy(v.roam);free.copy(v.free)}],
 front(){P.cam=0;P.raw=false;zoom=1;az=.35;el=.49;roam.set(0,0,0)},after(){size()}})
if(!storage)text('saveNote','The last save could not be read, so this is a fresh post.')
hud();requestAnimationFrame(loop)
