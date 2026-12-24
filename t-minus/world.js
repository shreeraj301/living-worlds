// T Minus engine. The interface around it lives in index.html and ../shared.
import * as T from 'three';
import {createCoast} from './t-minus-coast.js';
import {settle} from '../shared/season.js';
// The range runs on one fixed step. Coordinates in miniature metres.
const PI=Math.PI, TAU=2*PI, sin=Math.sin,cos=Math.cos,abs=Math.abs, cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>(t=cl(t),t*t*(3-2*t)),mod=(n,d)=>(n%d+d)%d,approach=(a,b,d)=>a+cl(b-a,-d,d),fmt=n=>String(Math.floor(n)).padStart(2,'0'), timeStr=h=>fmt(mod(h,24))+':'+fmt(mod(h*60,60)),clockStr=t=>fmt(abs(t)/60)+':'+fmt(abs(t)%60), choose=(arr,n)=>arr[mod(n,arr.length)], dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),rad=a=>a*PI/180;
const WEATHER=LW.skies,SEASON=LW.seasons,WXCALL=['sun','cloud','grey','rain','heavy','fog','storm','gust','snow'],
// cloud, rain, fog, gusts, sleet
WX=[[.06,0,.02,7,0],[.36,0,.05,10,0],[.78,0,.08,11,0],[.74,.42,.17,12,0],[.95,1,.33,17,0],[.68,0,.91,4,0],[1,.92,.32,25,0],[.47,0,.1,32,0],[.65,0,.22,13,1]],
TRUCKS=['Oxygen tanker','Crew van','Fire truck','Ambulance','Security car','Generator truck','Payload truck','Sweeper','Crane support','Tracking van','Pump truck','Press bus'],
EVENTS=['A sensor disagrees','Strong wind up high','Birds on the pad','Fill up and test fire','A valve leaks','Tanker convoy','Heavy rocket day','A secret payload','Fire drill on the pad','A wobbly landing','Patching the trench','A boat in the circle','Fog from the sea','The sea breeze turns','Frost overnight','Power cut','The big dish is down','Hall door stuck','Crawler check','Water runs low','Queue on the causeway','Survey plane','Rescue practice','Lighthouse service','Meteor shower','','School visit','Last trip for a booster','Most flown booster','Working through the night','Inspection day','Waves over the wall','Radio breaks up','A change of payload','Two launches today','Reunion day'],
PRESETS=['Dawn rollout','Launch day','Golden hour landing','Lightning hold','Midnight launch','Heavy rocket day','Frost on the tanks','The night shift','A whole day','Surprise me','The morning after','Fog from the sea','Summer evening launch'],
// hour, weather, season, mission phase, time into phase
SCENES=[[6.2,1,0,1,0],[10.5,0,1,9,10],[17.9,1,2,12,1],[16,6,1,9,10],[0,0,1,9,8],[14,1,1,9,6],[7.7,8,3,5,0],[22,0,2,0,0],[5.5,1,0,1,0],[9,2,0,5,0],[8,1,0,14,0],[8,5,0,4,0],[18.55,1,1,9,8]],
PHASE=['Checks in the hall','Rolling out','Standing it up','Checking the range','Loading the payload','Filling the tanks','Crew going up','Clearing the pad','Asking every station','Counting down','Climbing','Turning out to sea','Coming back','Landing','Cooling the pad','Making it safe','Rolling back'],
CALL=['shop','roll','erect','sweep','crane','fuel','board','clear','poll','count','launch','coast','return','burn','cool','secure','back'],
LENGTH=[21,26,10,7,9,17,10,9,5,26,13,11,14,6,10,9,26],
EVENTLEN=[15,23,18,58,25,29,70,24,18,11,32,24,42,14,29,23,25,21,20,22,31,20,26,32,31,22,59,24,25,48,26,28,13,18,29,47],
payloads=['Phone satellite','Tide survey','Capsule 1','Ocean colour','Observatory','Aurora lab','Weather relay','Solar scout'],
// How many seconds each stage takes when Launch now runs the pad ahead
HASTE=[.35,1.7,.9,.12,.5,.6,.12,.2,.1,1,1,1,1,1,.3,.2,1.5],
step=1/20,blank=()=>({alt:0,v:0,vx:0,dx:0,side:0,twr:0,fuel:100,pitch:90,gimbal:0}),
smoothPath=t=>t<.2?t*t*3.125:t>.8?1-(1-t)*(1-t)*3.125:(t-.1)*1.25;
// Ground Operations 2.0. Berths are physical destinations. Routes describe one assignment only.
// x, z, station, destination, job, work seconds, speed, acceleration, service priority.
const depots=[
 [14.7,-16.6,'Tank farm','Fill mast','Filling the tanks',17,3.28,.82,3],
 [-1.7,-16.6,'Crew room','Tower lift','Taking the crew up',12,4.56,1.38,4],
 [-6.3,-16.6,'Fire station','Landing circle','Cooling the pad',13,4.78,1.14,0],
 [-12.7,-16.6,'First aid','Pad side','Standing by',23,4.51,1.31,0],
 [-29,-23.3,'Gate house','East gate','Checking the fence',7,5.35,1.83,5],
 [-34.2,-23.3,'Power shop','Rocket hall','Supplying power',32,3.62,1.09,5],
 [4.7,-16.6,'Bay 3','Lifting area','Unloading the payload',11,3.52,.91,3],
 [-17.3,-16.6,'Bay 1','Crawler road','Sweeping',8,3.75,1.23,6],
 [9.3,-16.6,'Bay 3','Landing circle','Unloading lifting gear',11,3.91,1.06,2],
 [-39.4,-23.3,'Tracking shop','Coast road','Watching the sky',37,4.24,1.29,5],
 [20.1,-16.6,'Pump house','Water main','Checking the pumps',15,3.57,.94,3],
 [-145,-15.8,'Town','Viewing stands','Letting people off',13,4.13,.99,7]
];
const oddJobs=['Missed turn','Coffee run','Ducks crossing','Shelter from rain','Early arrival','Crosswalk stop','Late passenger','Lane repair','Battery assist','Fence inspection','Fill queue','Forgotten tools'],

fieldWork={3:4,4:6,5:0,6:1,14:2,15:8};
const lots=[-24.6,-24.6,-24.6,-24.6].map((x,i)=>[x,14.55+i*3.56]);
const turnAngle=(a,b)=>mod(b-a+PI,TAU)-PI;
function roadCrew(i){return 196+i}
const roadMemory=new Map();
function roadPath(points,radius){
 // Trim each corner and sample quadratic arcs by distance. A leg never wraps.
 let path=[],len=0;
 function add(x,z){
  const a=path.at(-1);
  if(a){const d=Math.hypot(x-a.x,z-a.z);if(d<.001)return;len+=d;a.a=Math.atan2(x-a.x,z-a.z)}
  path.push({x,z,d:len,a:a?.a||0})
 }
 add(...points[0]);
 for(let i=1;i<points.length-1;i++){
  let [x,z]=points[i],[x0,z0]=points[i-1],[x1,z1]=points[i+1],l=Math.hypot(x-x0,z-z0),h=Math.hypot(x1-x,z1-z),r=Math.min(radius,.49*l,.49*h);
  if(!r)continue;
  let dx=(x0-x)*r/l,dz=(z0-z)*r/l,ex=(x1-x)*r/h,ez=(z1-z)*r/h;
  for(let j=0;j<=10;j++){let u=j*.1;add(x+dx*(1-u)**2+ex*u*u,z+dz*(1-u)**2+ez*u*u)}
 }
 add(...points.at(-1));return {path,len}
}
function along(leg,d){
 let a=leg.path,l=0,r=a.length-1;
 while(l+1<r){let k=(l+r)>>1;if(a[k].d<=d)l=k;else r=k}
 let u=a[l],v=a[r],f=cl((d-u.d)/(v.d-u.d));
 return {x:mix(u.x,v.x,f),z:mix(u.z,v.z,f),a:u.a+turnAngle(u.a,v.a)*cl(1-(v.d-d)/.36)+(leg.reverse?PI:0)}
}
// Leg annotations also drive signals, reservation scopes, boarding, radio and sounds.
function itinerary(i,job,alt,odd){
 let key=[i,job,alt,odd].join(':');if(roadMemory.has(key))return roadMemory.get(key);
 let commuter=i>=12,bus=i===11,west=i>=4&&[4,5,9].includes(i),spec=depots[i],x=spec?.[0],z=spec?.[1],route=[],last=commuter?[-145,-15.8]:[x,z];
 if(job==='outbound')last=lots[i-12];
 const add=(pts,mode='drive',delay=0,rev=false,action='')=>{
  let leg={pts:[last,...pts],mode,delay,reverse:rev,action};
  last=pts.at(-1);route.push(leg)
 };
 const dock=(n,action)=>[odd===4?n+8:odd===6?n+6:odd===11?n+4:n,action];
 const work=(spec?.[5]||3)+([1,4,6,9,11].includes(odd)?6:0),
 where=odd===1?'Coffee break':odd===9?'Check fence latch':spec?.[4]||'Change shift';
 function checkIn(){
  add([[-48,-15.8]],'checkpoint',2.4,false,'Security check');
  add([[-22,-15.8],[-22,-8.5]],'crossing',1.1,false,'West crossing')
 }
 function park(){
  if(west){
   add([[-22,-8.5],[-22,-15.8],[x-4,-15.8]],'align',1.18,false,'Check mirrors');
   add([[x,-15.8],[x,z]],'garage',0,true)
  }else{
   let side=last[0]>x?-1:1;
   add([[x+side*4.1,-8.5]],'align',1.05,false,'Select reverse');
   add([[x,-8.5],[x,z]],'garage',0,true)
  }
 }
 function exit(){
  add([[-22,-17.9],[-48,-17.9]],'checkpoint',1.6,false,'Exit check');
  add([[-145,-17.9]],'away')
 }
 if(commuter){
  let [px,pz]=lots[i-12];
  if(job==='inbound'){
   checkIn();add([[-22,8.5],[-19.7,11.4],[-19.7,pz+2.4]],'align',1,false,'Find parking');
   add([[-19.7,pz],[px,pz]],'garage',0,true)
  }else{
   add([[-19.7,pz],[-19.7,11.4],[-22,8.5]],'crossing',1,false,'Yield to pedestrians');
   exit()
  }
 }else{
  if(bus)checkIn();
  else if(west)add([[x,-15.8],[-22,-15.8],[-22,-8.5]],'junction',.8,false,'Check traffic');
  else add([[x,-8.5]],'junction',.65,false,'Apron stop');
  if(odd===0){
   add([[last[0]+(alt||[1,3,7].includes(i)?-3.2:3.2),last[1]]],'align',1.3,false,'Missed turn');
   add([[last[0]-(alt||[1,3,7].includes(i)?-3.2:3.2),last[1]]],'junction',.8,true,'Correcting course')
  }
  if(job==='sweep'){
   add([[-22,-8.5],[-22,-2.15],[16,-2.15]],'brush',.92,false,'Sweep west joint');
   if(odd===7)add([[16.96,-2.15]],'work',8,false,'Patch damaged joint');
   add([[18,-2.15],[18,2.15],[-22,2.15]],'brush',2,false,'Sweep east joint');
   add([[-22,-8.5]],'junction',.77);park()
  }else if(job==='utility'){
   add([[-22,9.4],[-31,10.65]],'work',work,false,odd===3?'Wait under canopy':odd===8?'Jump-start equipment':where);
   add([[-21,10.65],[-21,12.98]],'back',.9,true,'Reverse clear');
   add([[-21,9.1],[-22,7.1],[-22,-8.5]],'junction',1);park()
  }else if(job==='patrol'){
   add([[16,-8.5],[23,-8.5]],'work',work,false,odd===9?'Inspect fence latch':'Check east fence');
   add([[16,-8.5],[16,-11.7]],'back',1,true,'Check mirrors');
   add([[16,8.5],[-17.8,8.5]],'look',4,false,alt?'Check west barrier':'Check perimeter');
   add([[-22,8.5],[-22,-8.5]],'junction',.84);park()
  }else if(job==='pump'){
   add([[28,-8.5]],'work',work,false,where);
   add([[15,-8.5]],'back',1,true,'Back out of stand');park()
  }else{
   let westbound=bus||alt||[1,3,9].includes(i);
   let lx=westbound?-22:16;
   if(last[0]!==lx)add([[lx,-8.5]],'crossing',1.04,false,'Hold line');
   add([[lx,8.5],[westbound?-13:20,8.5]],'crosswalk',.75,false,'Pedestrian crossing');
   if(bus||i===3||i===9){
    let end=bus?10:i===3?-6:13;
    add([[end,8.5]],'work',work,false,where);
    add([[16,8.5],[16,-8.5]],'junction',1);
    if(bus){add([[-22,-8.5]],'crossing',.82);exit()}else park()
   }else{
    let [d,action]=dock(work,where);
    add([[i===4?31:i===2||i===8?30:25,8.5]],'work',d,false,action);
    if(i===2||i===8){
     add([[36,8.5],[36,5.78],[16,5.78],[16,-8.5]],'junction',.9,false,'Return to base')
    }else add([[34,8.5],[34,12.9],[20,12.9],[16,8.5],[16,-8.5]],'junction',.9,false,'Return to base');
    park()
   }
  }
 }
 // Move stop lines upstream so steering continues through junctions.
 for(let k=0;k<route.length-1;k++){
  let a=route[k],b=route[k+1];if(a.reverse!==b.reverse||a.mode==='work'||a.mode==='look')continue;
  let end=a.pts.at(-1),pre=a.pts.at(-2),post=b.pts[1],dx=pre[0]-end[0],dz=pre[1]-end[1],d=Math.hypot(dx,dz);
  if(d<.05||Math.abs(dx*(post[1]-end[1])-dz*(post[0]-end[0]))<.01)continue;
  let r=Math.min(3.45,d*.58)/d,q=[end[0]+dx*r,end[1]+dz*r];
  a.pts[a.pts.length-1]=q;b.pts.unshift(q)
 }
 for(let l of route){
  Object.assign(l,roadPath(l.pts.filter((p,k,a)=>!k||p[0]!==a[k-1][0]||p[1]!==a[k-1][1]),bus||i===0?3.95:3.2));delete l.pts
 }
 roadMemory.set(key,route);return route
}
function initRoads(s){
 s.trafficSeed=(s.seed^0x5ae9)>>>0;s.requests=[];s.crossers=[];s.incidents=0;s.roadLog=[];s.nextPatrol=s.t+22;s.nextBreak=s.t+19;s.lastShift=-1;s.roadPhase=-1;s.arrivals=0;s.nextRoadCheck=0;
 s.trucks=Array.from({length:16},(_,i)=>{
  let [x,z]=i<12?depots[i]:lots[i-12],parked=i<11||i>=12&&mod(s.h-7-8*((i-12)%3),24)<8;
  return {i,x:parked?x:-90-9*i,z:parked?z:-15.8,a:i<11?0:PI/2,visible:parked,v:0,odo:0,state:parked?'Parked':'Off site',job:'',step:0,d:0,engine:false,hold:false,odd:-1,trips:0,stamp:s.t,load:i===0?0:100,driver:roadCrew(i),turn:0,brake:false,steer:0,roll:0,theta:0}
 });
 s.task=s.service=-1;s.serviceTime=0;s.done=false;s.stuck=0;
 if(s.p===0&&s.shopTime>60)dispatchJob(s,s.h>21?9:s.h>16?11:7,'routine');
 if(s.p===5||s.p===6){
  const i=s.p===5?0:1,v=s.trucks[i];launchJob(s,v,'mission',false,-1);
  let plan=legs(v);v.step=plan.findIndex(l=>l.mode==='work');let leg=plan[v.step];Object.assign(v,along(leg,leg.len),{d:leg.len,engine:false,state:'Working',pause:Math.max(1,leg.delay-s.age),stamp:s.t-s.age,load:75});
  s.task=s.service=i;s.serviceTime=3+s.age;s.roadPhase=s.p
 }
}
function legs(v){return itinerary(v.i,v.job,v.alt,v.odd)}
function trafficRandom(s){s.trafficSeed=(Math.imul(1664525,s.trafficSeed)+1013904223)>>>0;return s.trafficSeed/4294967296}
function dispatchJob(s,i,kind='manual'){
 if(i<0||i>15||s.requests.some(j=>j.i===i)||s.trucks[i].job)return;
 s.requests.push({i,kind,t:s.t,priority:depots[i]?.[8]??8})
}
function launchJob(s,v,job,alt,odd){
 let i=v.i;
 Object.assign(v,{job,alt,odd,step:0,d:0,stamp:s.t,state:'Boarding',pause:2.2+trafficRandom(s)*1.7,hold:false,start:s.t,mission:job==='mission',late:false,engine:false,workDone:false,brake:false,v:0});
 if(odd===11)v.pause+=4;
 if(i===0||odd===10)v.pause+=odd===10?8:3.5;
 Object.assign(v,along(legs(v)[0],0));
 record(s.roadLog,[timeStr(s.h),groundName(i)+', '+(odd>=0?oddJobs[odd].toLowerCase():'off to '+(depots[i]?.[3]||'town'))],35)
}
function incidentJob(i){return i===7?'sweep':i===5?'utility':i===4?'patrol':i===10?'pump':'delivery'}
function completeJob(s,v){
 let i=v.i,away=v.job==='outbound'||i===11;
 v.state=away?'Off site':'Parked';v.visible=!away;v.engine=false;v.trips++;v.stamp=s.t;v.brake=false;v.v=0;v.turn=0;v.steer=0;v.hold=false;v.theta=v.a;
 record(s.roadLog,[timeStr(s.h),groundName(i)+', '+(away?'left for town':'back home')],35);
 if(v.mission&&s.task===i){s.done=true;s.task=-1;s.service=-1;s.serviceTime=0}
 if(i===10)s.water=100;
 if(i===0&&s.p===5)s.cryo=Math.max(s.titan?38:23,s.cryo);
 
 v.job='';v.mission=false;v.pause=0
}
function groundName(i){return TRUCKS[i]||'Staff car '+'ABCD'[i-12]}
function roadTask(v){return !v.job?v.state:v.odd===11&&v.state==='Boarding'?'Retrieving tools':v.odd===10&&v.state==='Boarding'?'Waiting for oxygen':v.late&&v.state==='Working'?'Late passenger':v.state==='Working'?(legs(v)[v.step].action||'Servicing'):v.hold?v.reason:v.state}


// Reserve overlapping corridors ahead of departure. Independent east/west jobs run together.
function zones(i,job,alt){
 if(i>=12||job==='utility')return 1;
 if(job==='pump')return 2;
 if(!alt&&[0,2,6,8].includes(i))return 2|4;
 return 7
}
function moveTruck(s,v,dt){
 const plan=legs(v),leg=plan[v.step],i=v.i;
 if(v.state!=='Driving'){
  v.pause-=dt;
  if(v.state==='Working'){
   if(v.mission){s.service=i;s.serviceTime=3+s.t-v.stamp}
   if([0,6,8,10].includes(i))v.load=100*cl(v.pause/leg.delay);
  }
  if(v.pause>0)return;
  if(v.state==='Boarding'){v.state='Starting';v.engine=true;v.pause=.95;return}
  if(v.state!=='Starting'){
   if(v.state==='Working'&&v.odd===6&&!v.late){v.late=true;v.pause=4;return}
   if(v.state==='Working'){v.workDone=true;if(s.service===i){s.service=-1;s.serviceTime=0}}
   if(++v.step>=plan.length)return completeJob(s,v);
   v.d=0
  }
  v.engine=true;v.hold=false;v.state='Driving';v.stamp=s.t;return
 }
 if(s.fastWork&&abs(v.z)>=7&&abs(v.z)<9&&v.x>-27&&v.x<21&&v.z*cos(v.a)*(leg.reverse?-1:1)<-.5){v.v=0;v.brake=v.hold=true;v.reason='Wait for the crawler';return}
 v.hold=false;
 let rest=leg.len-v.d,wet=1-.26*s.wet-.13*s.fog,acc=(depots[i]?.[7]||1.65)*wet*2.2;
 const look=along(leg,Math.min(leg.len,v.d+2.8)),yaw=turnAngle(v.a,look.a);
 let top=(depots[i]?.[6]||5.6)*wet*(.94+.025*(i%5))*1.9;
 if(leg.reverse||leg.mode==='brush')top=2.9;
 if(v.x<-50)top*=s.ev===20?.77:1.65;
 const target=Math.min(top,Math.sqrt(4*acc*rest),top/(1+abs(yaw)*1.28));
 v.brake=v.v>target+.05;v.v=approach(v.v,target,dt*acc*(v.brake?2.2:1));
 let ds=Math.min(rest,dt*v.v);v.d+=ds;v.odo+=ds;
 let pt=along(leg,v.d);v.x=pt.x;v.z=pt.z;v.a+=cl(turnAngle(v.a,pt.a),-dt*3.6,dt*3.6);
 v.theta+=turnAngle(v.theta,v.a)*dt*2.7;v.turn=abs(yaw)>.18?Math.sign(yaw):0;v.steer=cl(yaw,-.55,.55);
 v.roll+=ds*(leg.reverse?-1:1);v.visible=true;
 if(rest-ds>.003)return;
 v.v=0;v.brake=true;v.turn=0;v.steer=0;v.pause=leg.delay;v.stamp=s.t;
 v.hold=true;v.reason=leg.action||'Yield';v.state='Waiting';
 if(leg.mode==='crosswalk'&&v.odd===3){v.pause=8;v.reason='Wait for shower to ease'}
 else if(leg.mode==='crosswalk'&&([2,5].includes(v.odd)||trafficRandom(s)<.18)){
  v.pause=5.6;v.reason=v.odd===2?'Ducks crossing':'Yield to walkers';
  s.crossers.push({x:v.x+3.85,start:s.t,duck:v.odd===2})
 }
 if(leg.mode==='work'){
  v.state='Working';v.engine=[2,5,7,10].includes(i);v.hold=false;
  if(v.odd===7||v.odd===8||v.odd===3)v.pause+=7;
  if(v.mission){s.service=i;s.serviceTime=3}
 }
 if(v.step===plan.length-1)completeJob(s,v)
}
function groundTick(s,dt){
 let p=s.p;
 if(p!==s.roadPhase){
  s.roadPhase=p;s.task=fieldWork[p]??-1;s.service=-1;s.done=false;s.serviceTime=0;
  if(p===0)s.arrivals=0
 }
 if(s.dispatch>=0){dispatchJob(s,s.dispatch);s.dispatch=-1}
 for(let v of s.trucks)if(v.job)moveTruck(s,v,dt);
 while(s.crossers.length&&s.t-s.crossers[0].start>=5.5)s.crossers.shift();
 if(s.reserve||s.gateLevel>.01||s.manual||s.weather===6||s.t<s.nextRoadCheck)return;
 s.nextRoadCheck=s.t+.45;
 if(s.t>=s.nextBreak){
  s.nextBreak=s.t+13+trafficRandom(s)*18;
  for(let v of s.trucks.slice(12)){
   if(v.job)continue;
   let due=mod(s.h-7-8*((v.i-12)%3),24)<8;
   if(s.requests.some(r=>r.i===v.i&&due!==v.visible))continue;
   s.requests=s.requests.filter(r=>r.i!==v.i);
   if(due!==v.visible)dispatchJob(s,v.i,due?'inbound':'outbound')
  }
 }
 if(s.t>=s.nextPatrol){
  s.nextPatrol=s.t+90+trafficRandom(s)*120;
  dispatchJob(s,choose([4,9,3,7,5,11,10],Math.floor(trafficRandom(s)*7)),'routine')
 }
 let occupied=0;
 for(let v of s.trucks)if(v.job&&!(v.mission&&v.workDone))occupied|=zones(v.i,v.job,v.alt); // on the way home it keeps to its own lane
 const start=(i,kind)=>{
  let v=s.trucks[i],job=i>=12?kind:kind==='mission'?kind:incidentJob(i);
  let alt=[0,2,6,8].includes(i)&&!occupied&&trafficRandom(s)<.19;
  if(v.job||occupied&zones(i,job,alt))return false;
  // The west causeway remains available while the east pump lane is occupied.
  if(job==='inbound'&&v.visible||job==='outbound'&&!v.visible)return false;
  let odd=-1;
  if(i<12&&trafficRandom(s)<.26){
   let choices=[4,11,...(i===0?[10]:[]),...(s.rain>.25?[3]:[]),...([1,11].includes(i)?[6]:[]),...(i===5?[8]:[]),...(i===4?[9]:[]),...(!['utility','patrol','pump','sweep'].includes(job)?[2,5]:[]),...(i===7?[7]:[]),...(i>0&&i<9&&i!==4&&i!==5?[0]:[]),...(i===9?[1]:[])];
   odd=choose(choices,Math.floor(trafficRandom(s)*choices.length));s.incidents++
  }
  launchJob(s,v,job,alt,odd);v.load=100;occupied|=zones(i,job,alt);
  s.requests=s.requests.filter(r=>r.i!==i);return true
 };
 if(s.task>=0&&!s.done&&!s.trucks[s.task].job&&!start(s.task,'mission'))return;
 const ahead=fieldWork[p+1]; // the next truck sets off while this one finishes
 if(ahead!==undefined&&(s.task<0||s.done||s.trucks[s.task].workDone)&&!s.trucks[ahead].job)start(ahead,'mission');
 const busy=p!==0&&(!(p>=3&&p<=5)||s.done);if(busy&&!s.requests.some(r=>r.kind==='manual'))return;
 s.requests.sort((a,b)=>a.priority-b.priority+(a.t-b.t)/45);
 for(let r of s.requests){
  if(r.kind!=='manual'&&(s.arrivals>=4||p===0&&s.length-s.age<15))continue;
  if(p!==0&&r.i<12&&r.kind!=='manual'&&s.t-r.t<420&&!(p===5&&r.i===5))continue;
  if(busy&&r.kind!=='manual')continue;
  if(start(r.i,r.kind)){if(r.kind!=='manual')s.arrivals++;break}
 }
}

function rng(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
function record(arr,row,n=100){arr.unshift(row);if(arr.length>n)arr.length=n}
function chassis(p,q){
 let x=29,z=0,a=0;
 if(p===0)x=-37;
 if(p===1)x=mix(-37,29,smoothPath(q));
 if(p===16){z=16*(1-ease(q*3.2));x=mix(29,-37,smoothPath(cl((q-.32)/.68)))}
 if(p===15||p===14)z=16;
 if(p===2)a=-PI/2*(1-ease(q));
 else if(p===16)a=-PI/2*ease((q-.29)*4.2);
 else if(p<=1)a=-PI/2;
 return {x,z,a}
}
const track=[],seaLevel=s=>-.8+.42*s.tide;
class RangeSim{
 constructor(seed=41,preset=-1){
  this.seed=seed;this.out=[];this.logs=[];this.history=[];this.past=[[107,'AS-015','Weather relay','Landed'],[106,'TH-003','Observatory','Not reused'],[105,'AS-014','Tide survey','Landed'],[104,'AS-015','Phone satellite','Landed'],[103,'AS-014','Static test','Static fire']];this.cooldowns=Array(36).fill(0);
  this.registry=[{name:'AS-014',n:6,service:1},{name:'AS-015',n:2,service:5},{name:'TH-003',n:0,service:4}];
  this.launches=this.landings=this.scrubs=this.tests=this.repairs=this.day=this.t=0;this.id=108;this.water=92;this.cryo=94;this.soot=.18;this.auto=true;this.clockOn=true;this.reset(preset)
 }
 random(){this.seed=(1664525*this.seed+1013904223)>>>0;return this.seed/4294967296}
 note(msg){record(this.logs,[timeStr(this.h),msg,this.t],130)}
 emit(k,pri=1,delay=0){if(this.hurry&&k!=='count')return;this.out.push([k,pri,delay,this.t,this.p,this.id]);if(this.out.length>32)this.out.shift()}
 get length(){return this.p===0?this.shopTime:this.p===10&&this.static?5:LENGTH[this.p]}
 get q(){return cl(this.age/this.length)}
 get m(){return this.registry[this.titan?2:this.core]}
 get launch(){return this.p>=10&&this.p<=13&&!this.static}
 get locked(){return this.p>=7&&this.p<=13||this.gate}
 get crossClear(){return this.trucks.every(v=>!v.job||!v.visible||abs(v.z)>7||v.x<-27||v.x>21)}
 get spansFree(){return this.trucks.every(v=>!v.job)}
 get reserve(){return this.fastWork||this.locked}
 get firing(){return this.p===10||this.p===11&&this.plus<17||this.p===13}
 get crew(){return this.payload==='Capsule 1'}
 get clock(){
  if(this.p>=10)return this.plus;
  let s=this.length-this.age;for(let i=this.p+1;i<=9;i++)s+=LENGTH[i];
  return -Math.ceil(Math.max(0,s)-1e-6)
 }
 get bad(){return this.override?'':this.weather===6?'Lightning nearby':this.fog>.54?'Too much fog to see the pad':this.rain>.76?'Rain too heavy':this.wind>26||this.ev===1?'Too much wind':this.ev===11?'A boat is inside the circle':[2,25].includes(this.ev)?'Birds on the pad':[0,4,8,10,15,16,19,30,32].includes(this.ev)?EVENTS[this.ev]:''}
 get reasons(){return this.manual?'You are holding it':this.bad||(this.clear?'':'People are still near the pad')}
 get clear(){return this.override||!this.dart&&!this.heli&&this.isCrewClear&&this.service<0&&this.gateLevel>.98&&this.patrolSafe}
 get patrolSafe(){return ![2,11,22,25].includes(this.ev)}
 get isCrewClear(){return this.peopleOut<=.001&&this.spansFree}
 get hold(){return this.p===9?this.reasons:this.manual?'You are holding it':this.waitFor||''}
 get tide(){return .5+.47*sin(this.h*PI/6.2+this.day*.34)}
 // The sun is up from about a quarter to six until ten to seven, a little longer in summer and shorter in winter
 get arc(){const u=mod(this.h-5.75,24);return u<13.15?u/13.15*PI:PI+(u-13.15)/10.85*PI}
 get sun(){return sin(this.arc)+[0,.07,0,-.07][this.season]}
 get light(){return ease((this.sun+.24)/.42)}
 get wetPad(){return this.p===9&&this.age>=21&&!this.hold||this.p===10||this.p===14||this.ev===8}
 get fastWork(){return [1,2,16].includes(this.p)}
 get pack(){return this.titan||[6,26,28,35].includes(this.ev)}
 reset(i=-1){
  if(i===9)i=choose([0,1,2,3,4,5,6,7,8,10,11,12],Math.floor(this.random()*12));
  let [h,w,season,p,a]=SCENES[i]||[8.2,1,0,6,2];
  Object.assign(this,{h,season,p,age:a,weather:w,wxAge:90,wind:WX[w][3],dir:270,goal:270,az:90,flip:0,
   ev:-1,left:0,nextEvent:47+this.random()*60,flash:-10,stormTime:4,nextCall:9,plus:0,service:-1,serviceTime:0,task:-1,done:false,waitFor:'',stuck:0,
   heli:0,dart:0,plane:0,sonde:0,aux:25,gate:false,gateLevel:p>=7&&p<=13?1:0,peopleOut:p>=3&&p<7?1:0,
   manual:false,static:false,wasTest:false,titan:i===5,nextTitan:false,core:0,shopTime:i===7?60:21,hurry:false,override:false,fired:-999,firedTest:false,landing:-999,vented:-999,clearTill:-999,nextNow:0,
   nextPayload:null,nextTest:false,drift:false,intercept:-100,scrubbed:false,prevHold:'',payload:i===5?'Observatory':'Capsule 1',heat:p===14?1:0,wet:i===10?.9:WX[w][1]*.65,snow:w===8?.85:0,
   f:blank(),units:Array(10).fill(0),front:1,questions:0,dispatch:-1,secured:false,mode:'',extra:0,delay:0,windClock:0,
   trucks:[],out:[]})
  ;[this.cloud,this.rain,this.fog,,this.flakes]=WX[w];this.ticks=Math.round(this.t/step);
  initRoads(this);
  if(p===12){this.plus=24;this.launches++;this.m.n++;Object.assign(this.f,{alt:204,dx:115,v:-1,vx:-3,pitch:52,fuel:32});this.startReturn()}
  if(p===14)this.landing=this.t-6;
  if(i===3)this.stormTime=1;
  if(i===5)this.titan=true;
  if(i===7)this.event(29);
  this.note(i>=0?PRESETS[i]:'Good morning. The crew is on its way up');this.emit(CALL[p]);this.nextWx=this.t+200;this.nextAux=this.t+34
 }
 setWeather(i,manual=false){
  this.weather=i;this.wxAge=0;this.front=0;this.nextWx=this.t+90+this.random()*135;this.stormTime=2+this.random()*6;
  if(manual)this.nextWx=this.t+150;
  this.note('Weather: '+WEATHER[i].toLowerCase());this.emit(WXCALL[i],2);
  if(i===6)this.emit('shelter',2,2.8)
 }
 shift(d=155){this.goal=mod(this.goal+d,360);this.windClock=this.t+60;this.note('The wind is turning')}
 event(i){
  if(this.ev!==-1)this.finishEvent();
  this.ev=i;this.left=EVENTLEN[i];this.cooldowns[i]=this.t+400+this.random()*650;
  record(this.history,[timeStr(this.h),EVENTS[i],this.id],72);this.note(EVENTS[i]);this.emit('e'+i,3);
  if(i===0)this.scrub(true);
  if([1,13].includes(i))this.sonde=21;
  if([2,22,25].includes(i))this.heli=this.launch?0:34;
  if(i===3)this.order(true);
  if(i===4)this.heat=.1;
  if(i===6&&!this.titan){this.nextTitan=true;if(this.p<10){this.cancelTask();this.enter(0)}}
  if(i===7||i===33){if(this.p<5)this.payload=i===7?'Classified':'Aurora lab';else this.nextPayload=i===7?'Classified':'Aurora lab'}
  if(i===7){dispatchJob(this,4);dispatchJob(this,6)}
  if(i===26)dispatchJob(this,11);
  if(i===8)this.water=Math.max(0,this.water-6);
  if(i===9)this.drift=true;
  if(i===11)this.intercept=this.t;
  if(i===12||i===14){this.priorWeather=this.weather;this.setWeather(i===12?5:8)}
  if(i===13)this.shift(169);
  if(i===19)this.water=12;
  if(i===21)this.plane=25;
  if(i===34)this.extra=2;
  if([4,5,8,10,14,15,19,27,29].includes(i))this.dispatch=({4:2,5:0,8:2,10:7,14:7,15:5,19:10,27:6,29:8})[i]
 }
 finishEvent(){
  let i=this.ev;if(i<0)return;
  if(i===5)this.cryo=100;if(i===10){this.soot*=.15;this.repairs++}
  if([12,14].includes(i)&&this.weather===(i===12?5:8))this.setWeather(this.auto?1:this.priorWeather??1);
  if(i===19)this.water=100;
  if(i===27){let b=this.registry[this.p===0?this.core:1-this.core];this.retired=b.name;Object.assign(b,{name:'AS-'+fmt(16+(this.retirements||0)).padStart(3,'0'),service:6,n:0});this.retirements=(this.retirements||0)+1}
  this.note(EVENTS[i]+', sorted out');this.emit('x'+i,1);this.ev=-1;this.left=0;this.nextEvent=this.t+50+this.random()*110
 }
 eligible(i){
  if(i===25||!this.launches||this.override||this.t<this.cooldowns[i])return false; // the first launch always goes, and no flocks
  if(i===0)return this.p===9&&this.age>=15&&this.age<17;
  if(i===9)return this.p===12;
  if([1,2,4,11,25].includes(i))return this.p>=5&&this.p<=9;
  if([3,6,7,10,17,18,27,33,34].includes(i))return this.p===0;
  if([24,29].includes(i))return this.sun<0;
  if(i===14)return this.season===3;
  if(i===28)return this.m.n>=8&&this.launch;
  if(this.launch)return [21,24,28,35].includes(i);
  return true
 }
 scrub(fault=false){
  if(this.p>=10)return;
  this.manual=this.hurry=this.override=false;this.vented=this.t;this.scrubs++;this.note('Launch called off, letting the pressure go');
  if(this.p>=5){this.cancelTask();this.scrubbed=true;this.enter(5);this.delay=fault?11:6;this.cryo=cl(this.cryo-3,0,100)}this.emit('scrub',4)
 }
 // Launch now. The pad runs ahead in time lapse until ten seconds are left, then the count is real.
 order(test=false){
  if(this.p>=10&&this.p<14){this.nextNow=test?2:1;this.note(test?'Static fire booked':'Next launch booked');return false}
  if(this.ev>=0&&[0,1,2,4,8,10,11,15,16,17,18,19,27,30,32].includes(this.ev))this.finishEvent();
  if(this.p>=14)this.nextTest=test;else this.static=test;
  Object.assign(this,{hurry:true,override:true,manual:false,gate:false,scrubbed:false,delay:0,task:-1,stuck:0,nextNow:0});
  this.note(test?'Static fire asked for':'Launch asked for');return true
 }
 rush(dt){
  for(let k=0;k<8;k++)for(const v of this.trucks)if(v.job)moveTruck(this,v,dt);
  const p=this.p;
  if(p===9){
   for(const v of this.trucks)if(v.job){Object.assign(v,v.i<12?{x:depots[v.i][0],z:depots[v.i][1],a:0}:{x:lots[v.i-12][0],z:lots[v.i-12][1],a:PI/2});completeJob(this,v)}
   this.age=Math.max(this.age,15.8);this.plane=Math.min(this.plane,28);this.gateLevel=1;this.peopleOut=0;this.hurry=false;return
  }
  this.age=Math.min(this.length,this.age+dt*this.length/HASTE[p]);
  if(this.age>=this.length)this.enter(p===15&&this.titan&&!this.wasTest?0:(p+1)%17)
 }
 send(id){dispatchJob(this,id);this.note(TRUCKS[id]+' called');this.emit('van')}
 cancelTask(){for(let v of this.trucks)v.mission=false;this.roadPhase=-1;this.service=-1;this.task=-1;this.serviceTime=0;this.done=false;this.stuck=0}
 enter(p){
  const flew=this.p>=14;this.p=p;this.age=0;this.waitFor='';this.stuck=0;this.task=-1;this.done=false;
  let key=CALL[p];
  if(p===0){
   if(flew)record(this.past,[this.id,this.m.name,this.payload,this.wasTest?'Static fire':this.titan?'Not reused':'Landed',timeStr(this.h)],60);
   // Inspect the returning serial before assigning the other airframe.
   let inspection=--this.m.service<=0;
   if(inspection){this.m.service=6;this.note(this.m.name+' is due a full check')}
   this.id++;this.plus=0;this.core=1-this.core;this.titan=this.nextTitan||this.id%5===1;this.nextTitan=false;this.payload=this.nextPayload||(this.titan?'Observatory':choose(payloads,this.id));this.nextPayload=null;
   this.wasTest=false;this.static=!!this.nextTest;this.nextTest=false;this.scrubbed=false;this.f=blank();
   this.shopTime=this.extra>0?8:21;if(inspection)this.shopTime+=28;
   if(this.dispatch<0)this.dispatch=choose([3,5,7,9,10,11],this.id);
   this.extra=Math.max(0,this.extra-1);this.secured=false;
   if(this.cryo<32&&this.ev<0)this.event(5);else if(this.water<30&&this.ev<0)this.event(19);
   this.emit(this.titan?'titan':'atlas',1,3)
  }
  if(p===1){this.units[1]++;this.emit('doors',1,1.8)}
  if(p===3){if(!this.hurry)this.heli=32;this.units[3]++;this.emit('heli',1,2.4)}
  if(p===4){this.units[9]++;if(this.crew){this.units[5]++;this.emit('capsule',1,2.2)}}
  if(p===5){this.sonde=23;this.units[6]++;this.emit('sonde',1,3)}
  if(p===7)this.emit('alarm',2,2.5);
  if(p===8){this.questions=0;this.emit('go',2,2.4)}
  if(p===9){this.prevHold='';this.plane=44;this.units[7]++;if(this.reasons)key='stop'}
  if(p===10){
   track.length=0;this.fired=this.t;this.firedTest=this.static;
   this.f=blank();this.plus=0;this.heat=1;this.water=Math.max(0,this.water-(this.titan?29:15));this.cryo=Math.max(0,this.cryo-(this.titan?34:18));this.soot=cl(this.soot+.11);this.wasTest=this.static;
   if(this.static){this.tests++;key='static'}else{this.m.n++;this.launches++;this.units[this.titan?4:0]++;this.emit('ascent',2,3.1)}
  }
  if(p===12){this.startReturn();if(this.drift||this.random()<.16)this.event(9);this.drift=false}
  if(p===13)this.startBurn();
  if(p===14){
   if(!this.titan&&!this.static){this.landings++;key='land';this.emit('cool',1,3.2);this.bounce=this.t}
   else key=this.static?'testend':'cool';
   if(!this.titan&&!this.static)this.landing=this.t;
   this.f={...blank(),fuel:this.static?75:this.titan?0:6};this.heli=32;this.static=this.override=false;
   if(this.nextNow)this.order(this.nextNow===2)
  }
  if(p===15)this.secured=true;
  if(!this.hurry)this.note('TM-'+this.id+', '+(p===10&&this.static?'static fire':PHASE[p].toLowerCase()));this.emit(key,[9,10,13,14].includes(p)?4:2)
 }
 startReturn(){this.return0={...this.f};this.overshoot=this.wind/3}
 startBurn(){this.burn0={...this.f}}
 physics(dt){
  let f=this.f,q=this.q;
  if(this.p>=10)this.plus+=dt;
  if(this.p===10||this.p===11){
   let heavy=this.titan,load=f.fuel*.01,dry=heavy?.48:.32;
   f.twr=(heavy?1.83:1.94)/(dry+load)*(this.p===10?cl(this.age*2.8):1-q*.86);
   f.fuel=cl(f.fuel-dt*(this.p===10?3.65:2.05),0,100);
   f.pitch=this.p===10?90-16*q*q:74-49*ease(q);
   if(!this.static){
    f.gimbal=sin(this.t*5)*1.1-this.wind*.024;
    let r=rad(f.pitch+f.gimbal),g=1.68,drag=.00088*Math.hypot(f.v,f.vx);
    f.v+=dt*(g*(f.twr*sin(r)-1)-drag*f.v);f.vx+=dt*(g*f.twr*cos(r)-drag*f.vx);
    f.alt=Math.max(0,f.alt+dt*f.v);f.dx+=dt*f.vx;
    if(f.alt===0)f.v=0;
    track.push([29+(this.az===90?1:-1)*f.dx,1.55+f.alt,f.side]);
   }
  }
  if(this.p===12||this.p===13){
   let burn=this.p===13,b=burn?this.burn0:this.return0;
   let fall=burn?1-(1-q)**2:q*q*(1.46-.46*q);
   let alt=mix(b.alt,burn?0:76,fall);
   let dx=mix(b.dx,burn?0:this.overshoot,ease(q))+(this.ev===9?9:2)*sin(q*PI)**2;
   f.side=burn?16:16*ease(q);f.v=(alt-f.alt)/dt;f.vx=(dx-f.dx)/dt;f.alt=alt;f.dx=dx;
   f.gimbal=cl(-f.vx*.44,-7,7);f.pitch=mix(b.pitch,90,ease(q*1.8))+f.gimbal;f.twr=burn?1.65+.86*(1-q):.09;f.fuel=cl(f.fuel-dt*(burn?2.6:.22),0,100)
  }
 }

 roads(dt){groundTick(this,dt)}
 truck(i){return this.trucks[i]}
 environment(dt){
  let before=this.h;if(this.clockOn)this.h=mod(this.h+dt/60,24);
  if(this.h<before){if(++this.day%7===0)this.season=(this.season+1)%4}
  if(before<7&&this.h>=7||before<19&&this.h>=19){this.note('Shift handover');this.emit(this.h>=19?'pm':'am')}
  this.wxAge+=dt;this.front=cl(this.wxAge/18);
  if(this.auto&&this.t>=this.nextWx){
   let pool=['00111233547','000011237'+(this.h>12&&this.h<18?'66':''),'0011234775','0001123588'][this.season];
   let w=Number(pool[Math.floor(this.random()*pool.length)]);this.setWeather(w===this.weather?(w+1)%4:w);if(this.random()<.45)this.shift(this.random()*200-100)
  }
  let w=WX[this.weather],v=dt*.153;
  this.cloud+=v*(w[0]-this.cloud);this.rain+=v*(w[1]-this.rain);this.fog+=v*(w[2]-this.fog);this.flakes+=v*(w[4]-this.flakes);
  this.wind+=v*(w[3]+sin(this.t*.22)*2+sin(this.t*.81)*1.7-this.wind);this.dir=mod(this.dir+cl(mod(this.goal-this.dir+180,360)-180,-dt*11,dt*11),360);
  if((sin(rad(this.dir))>0?270:90)!==this.az&&!this.launch){this.flip+=dt;if(this.flip>=9){this.az=360-this.az;this.flip=0;this.note('Rockets now turn '+(this.az===90?'east':'west'));this.emit('az',2)}}else this.flip=0;
  this.wet=cl(this.wet+dt*(.028*this.rain-(.002+.006*cl(this.sun))*(1-this.rain)+(this.wetPad?.042:0)));
  this.snow=cl(this.snow+dt*(this.flakes*.019-(1-this.flakes)*.0055));this.heat=this.p===10?1:cl(this.heat-dt*(this.p===14?.08:.008));
  if(this.weather===6&&(this.stormTime-=dt)<=0){this.flash=this.t;this.stormTime=5+this.random()*16;this.bolt=-48+96*this.random();this.emit('#thunder',3)}
  for(let k of ['dart','heli','plane','sonde'])this[k]=Math.max(0,this[k]-dt);
  if(this.t>this.nextAux&&!this.locked&&!this.bad&&this.p<=5){
   this.nextAux=this.t+47+this.random()*65;
   if(!this.dart){this.dart=27;this.units[2]++;this.emit('dart',2)}
   this.units[8]++
  }
  if(this.dart>0&&abs(this.dart-16)<.0249)this.emit('chute',2);
  if(this.ev>=0){if((this.left-=dt)<=0)this.finishEvent()}
  else if(this.t>this.nextEvent){for(let j=0;j<24;j++){let i=Math.floor(this.random()*36);if(this.eligible(i)){this.event(i);break}}}
  if(this.t>=this.nextCall&&!this.hold&&this.p!==9&&!this.launch){
   let d=Math.round(mod(this.dir+22.5,360)/45-.5)+1;d=mod(d-1,8)+1;
   let pool=['radio','boat','repair','coffee','check','crowd','van','welcome','radio','r'+(this.id%6),'w'+d+'_'+cl(5*Math.round(this.wind/5),5,30)];
   if(this.p===5)pool.push('lox','metgo','recgo');if(this.heli)pool.push('air');if(this.sun<0)pool.push('light');
   let k=pool[Math.floor(this.random()*pool.length)];this.emit(k);if(k==='radio')this.emit('copy',1,2.9);
   this.nextCall=this.t+12+this.random()*22
  }
 }
 tick(){
  const dt=step;this.t=++this.ticks*dt;
  this.environment(dt);
  this.peopleOut=approach(this.peopleOut,this.p>=3&&this.p<7&&!this.manual&&this.weather!==6?1:0,dt/6.2);
  this.gateLevel=approach(this.gateLevel,this.reserve&&(this.fastWork?this.crossClear:this.spansFree)?1:0,dt/1.6);
  if(this.hurry){this.rush(dt);return}
  this.roads(dt);
  let p=this.p;this.waitFor='';
  if(this.delay>0){this.delay-=dt;return}
  if(this.manual&&p<10)return;
  // Do not transfer ground crews into an open lightning or storm warning.
  if(p>=3&&p<=6&&this.weather===6){this.waitFor='Lightning nearby';return}
  if(this.fastWork&&(!this.crossClear||this.gateLevel<.995)){
   this.waitFor='Waiting for a clear road';return
  }
  if(this.gate&&p<7){this.waitFor='The gate is shut';return}
  if([0,16].includes(p)&&this.age===0&&this.ev===18)return;
  if(p===0&&[17,18,27].includes(this.ev)||p<=6&&[4,8,10,15,30].includes(this.ev)){this.waitFor=EVENTS[this.ev];return}
  if(p===9){
   let reason=this.reasons;
   if(reason!==this.prevHold){this.emit(reason?'stop':'release',4);this.note(reason?'Hold. '+reason:'The count goes on');this.prevHold=reason}
   if(reason){
    if(this.weather===6&&!this.scrubbed){this.scrub();return}
    if(this.age>=15.9999||!this.clear)return
   }
   if(this.age>=15.99&&this.age<16.04&&!this.scrubbed&&this.ev<0&&!this.override&&this.launches>0&&this.random()<.07){this.event(0);return}
   let n=Math.round(26-this.age);if(n<=10&&n>0&&abs(26-this.age-n)<.023){this.emit('n'+n,5);if(n===6)this.emit('water',1)}
  }
  // The access spur is exclusive. Service phases stop at the appointment until the truck arrives.
  if(this.task>=0&&!this.done&&this.age>=1.5){
   if(this.service<0&&!(this.trucks[this.task].mission&&this.trucks[this.task].workDone)&&(p===6||this.stuck<10)){
    this.waitFor='Waiting for the '+TRUCKS[this.task].toLowerCase();this.stuck+=dt;return
   }
  }
  this.age=Math.min(this.length,this.age+dt);this.physics(dt);
  if(this.age+1e-6<this.length)return;
  if(this.task>=0&&!this.done&&!this.trucks[this.task].workDone&&(p===6||this.stuck<18)){this.stuck+=dt;this.waitFor='A truck is still on the road';return}
  if(p===9&&!this.clear)return;
  if(p===8&&this.water<30){this.water=98;this.note('Water tower filled up')}
  if(p===6)this.gate=false;
  if(p===10&&this.static||p===11&&this.titan){this.enter(14);return}
  if(p===15&&this.titan&&!this.wasTest){this.enter(0);return}
  this.enter((p+1)%17)
 }
 advance(seconds){for(let i=0,n=Math.round(seconds/step);i<n;i++)this.tick()}
}
function restore(data){
 if(!data||!Number.isFinite(data.t)||!Array.isArray(data.trucks)||![12,16].includes(data.trucks.length)||!data.registry||!PHASE[data.p]||!WX[data.weather]||!data.f)throw Error('Invalid range state');
 if(!Array.isArray(data.cooldowns)||data.cooldowns.length!==36||!Array.isArray(data.registry)||data.registry.length!==3||data.registry.some(b=>!b||!Number.isFinite(b.n))||!Number.isFinite(data.ticks)||!Number.isFinite(data.f.alt)||!Number.isFinite(data.age)||!data.units||data.p===12&&!data.return0||data.p===13&&!data.burn0)throw Error('Incomplete snapshot');
 for(let key of ['past','history','logs'])if(!Array.isArray(data[key])||data[key].some(r=>!Array.isArray(r)))throw Error('Invalid records');
 let base=new RangeSim();for(let k of Object.keys(data))if(!['__proto__','prototype','constructor'].includes(k)&&typeof base[k]!=='function')base[k]=data[k];
 if(data.trucks.length===12)initRoads(base);
 else if(!Array.isArray(base.requests)||!Array.isArray(base.crossers)||base.trucks.some((v,i)=>v.i!==i||![v.x,v.z,v.a,v.d,v.v].every(Number.isFinite)||v.job&&!legs(v)[v.step]))throw Error('Invalid ground fleet');
 base.out=[];return base
}

// Pose functions are also used for picking, acoustics, flight cameras, replay and telemetry.
const FNAME='Mira Tavi Ben Noa Zoya Jo Kai Rin Alex Luca Neel Theo Lina Ravi Ines Otis Hana Emi Leo Nadia Noor Yara Sam Hana'.split(' '),LNAME='Sen Singh Ito Kaur Patel Reed Moss Lim Park Shaw Mistry Díaz Ruiz Kim Roy Shah Vega Chen Li Woods Silva Das Ali Khan Sato'.split(' '),
JOBS=['Flight director','Astronaut','Pad crew','Safety lead','Recovery crew','Tracking engineer','Photographer','Spectator','Visitor','Security guard','Canteen','Mechanic','Flight controller','Loader','Engineer','Doctor'];
const citizens=Array.from({length:228},(_,i)=>({name:FNAME[i%24]+' '+LNAME[(i*11+Math.floor(i/24)*3)%25],i,job:i>=196?i%2?13:14:i>=100?7+i%2:i<4?i:i<13?2:i<20?4:i<32?12:i<42?6:i<60?7+i%2:i<66?10:i<78?11:[13,9,14,5,15][i%5],shift:i%3,spot:['Canteen','South fence','Press deck'][Math.floor(i/6)%3],pair:i%6<3?i+3:i-3}));
// What the crews do while they are not at the pad, with the thing each one holds
const STANDBY=[['Packing the first aid bag','#e0402a'],['Packing the landing gear','#ffb331'],['Reading the checklist','#ffffff'],['Counting the hard hats','#ffb331'],['Charging the radios','#33455c'],['Coiling a hose','#428e9a'],['Testing a lamp','#ffe375'],['Sorting the tools','#e0402a'],['Checking the gloves','#f1e7cc'],['Marking the map','#ffffff'],['Filling the water cans','#326692'],['Cleaning a valve','#a5afa9'],['Checking the harness','#f45a24']],
ATPAD=['Reading the gauges','Looking over the clamps','Checking the hoses','Watching for leaks','Tightening a valve'],INHALL=['Sweeping the rails','Taking parts across','Checking the rocket over','Reading the job list','Walking the crane line'],LEGS=['Checking the engine','Measuring the deck','Tying down the legs','Locking the legs'],ROUNDS={13:'Moving boxes',14:'Checking the cables',5:'Tuning a radio',15:'Checking the first aid kit',11:'Greasing the rails',4:'Checking the ropes'};
function person(s,i){
 if(i===0||i>19&&i<32||i>65&&i<78)return roomPerson(s,i);
 let m=citizens[i],j=m.job,t=s.t,h=s.h,shift=mod(h-7,24),night=s.sun<-.02,publicArea=[6,7,8].includes(j),duty=mod(shift-m.shift*8,24),working=duty<8.3;
 let x,y=0,z,a=0,what='On station',prop=null,walk=false,arm=0,chair=false;
 let stride=t*(1+i%5*.04)+i*5.67,off=mod(stride,56),w=ease((off-3)/12)-ease((off-27)/13),u=sin(stride*.7),v=cos(stride*.31);
 if(i>=196&&i<212){
  let car=s.trucks[i-196];if(!car.visible||car.x< -51)return;
  let work=car.state==='Working',board=car.state==='Boarding',back=car.state==='Parked'&&car.trips&&t-car.stamp<3;
  if(!(work||board||back))return;
  let u=work?Math.min(cl((t-car.stamp)/2),cl(car.pause/2)):board?cl(car.pause/3):cl((t-car.stamp)/3);
  let side=-1.59-(car.i>=12?.31:.38)*u,forward=1.29+(work?-2.84:1.58)*u;
  x=car.x+side*cos(car.a)+forward*sin(car.a);z=car.z-side*sin(car.a)+forward*cos(car.a);
  what=work?roadTask(car):board?'Taking the wheel':'Returning to station';walk=u<1;arm=work&&u>.9;a=car.a+1.57
 }else if(i>=212&&i<214&&s.crossers.length&&!s.crossers[0].duck){
  let c=s.crossers[0];x=c.x+(i===212?.42:-.42);z=5.52+6.22*cl((t-c.start-(i-212)*.58)/4.53);walk=true;what='Crossing the apron'
 }else if(i>=196){
  if(!working)return;
  x=-42+(i%8)*5+w*2.5;z=-25.63+Math.floor((i-196)/8)*.39;walk=true;what=i%2?'Warehouse shift':'Reading a meter'
 }else if(publicArea){
  let r=i<60?i-32:i-70,row=Math.floor(r/19),c=r%19;
  if(i>=100&&!s.pack||i>48&&night&&s.p<5&&!s.pack)return;
  x=5.2+c*.72;z=15.3+row*1.26;y=.63+row*.39;a=PI;
  if(s.weather===6||s.rain>.69){z=22+(r%6)*.56;x=3+(r%21)*.76;y=0;what='Under the press roof'}
  else if(j===6){what=s.p>6?'Photographing the pad':'Setting up a tripod';arm=1;x=4+(i-32)*1.42;z=13;y=0}
  else{what=s.p===9?'Watching the count':s.launch?'Following the flight':'On the bleachers';chair=s.p<7;arm=s.p===10||s.p===14?1:0}
 }else if(i>12&&i<100&&j!==12&&j!==10&&(!working||off<6)&&!(j===4&&s.p>=14)&&!(j===11&&s.ev===29)){
  let q=cl(Math.min(duty,24-duty)*3);
  if(duty>9&&duty<23&&i%4)return;
  x=mix(-21+i%6,[-1,-16,7][Math.floor(i/6)%3]+i%4,q);z=23.6+Math.floor(i/6)%3;what=q<1?'Changing shifts':'Coffee break';walk=q<1;chair=!walk;
 }else if(j===0||j===12){
  x=-14.5+(i%6)*1.55;z=15.4+Math.floor((i-20)/6+1)%3*1.85;y=.38;chair=true;what='Watching the numbers';a=PI;
  if(!i||i===25){x=-15+8*w;z=20.7;walk=true;what='Supervising flight';chair=false}
 }else if(j===1){
  let car=s.trucks[1],boarded=s.p===6&&(s.done||car.workDone),ride=boarded?1:s.p===6?ease((s.serviceTime-6)/6):0;
  if(s.p===6&&s.service!==1&&!boarded)return;
  if(s.p!==6)return;let f=s.p===6&&!boarded?ease((s.serviceTime-3)/3):1;x=mix(25,25.9,f);z=mix(6.73,-1.44,f);y=ride*20;arm=s.p===6&&ride<.35?1:0;what=ride?'Boarding the lift':'Awaiting transfer'
 }else if(j===2||j===3||j===4){
  let rec=j===4,go=rec?(s.p===15?ease(s.age/4):0):s.peopleOut;
  x=mix(-4+(i%6)*1.2,rec?27+(i%5):23+(i%4)*1.25,go);z=mix(11.1+(i%2)*.86,rec?17+i%3:-3+2.2*(i%4),go);
  if(!go&&s.p<3){x=-39+10*w;z=5.3+(i%4)*.5}
  if(go>.99)x+=u*.63;
  walk=go>0&&go<1||s.p<3;what=rec&&go?LEGS[i%4]:walk?s.p<3&&!go?INHALL[i%5]:'Walking over':go?ATPAD[i%5]:rec&&s.p>9&&s.p<14?'Listening for the booster':j===3&&s.p>6&&s.p<14?'Keeping the pad clear':(prop=STANDBY[i%13],prop[0])
 }else if(j===10){x=-2+i%5*1.12;z=21+2*w;what='Serving the shift';walk=true}
 else if(j===11){x=-45+i%4*4+u;z=-6+w*11;walk=true;what='Working on the rocket'}
 else{x=-17+(i%5)*6+3*w;z=-5.58+v*.45;walk=true;what=ROUNDS[j]||'Checking the lights';if(j===9){z=27;x=-30+w*22;what='Walking the fence'}}
 return {x,y,z,a:a||(walk?sin(stride*.11)*1.5:PI*.67),arm:prop?1:arm,walk:walk?u:0,chair,what,prop,rain:s.rain>.23&&!chair&&publicArea&&s.weather!==6}
}
function poses(s){
 let t=s.t,p=s.p,q=s.q,f=s.f,d=s.az===90?1:-1,b=chassis(p,q),gone=s.titan&&p>=14&&!s.wasTest,
 staticBack=s.wasTest&&p>=14,landed=p>=14&&!staticBack;
 if(p===0)b.x=-26;if(p===1)b.x=-26+55*smoothPath(q);if(p===16)b.x=29-55*smoothPath(cl((q-.32)/.68));
 if(staticBack)b.z=0;
 let offset=sin(b.a)*10,rx=b.x,ry=1.55+abs(sin(b.a))*1.82,rz=b.z,ra=-b.a;
 if(s.launch){rx=29+d*(f.dx+f.vx*lag);rz=f.side;ry=(p<=11?1.55:mix(1.55,.18,cl(f.side/16)))+Math.max(0,f.alt+f.v*lag);ra=-d*rad(90-f.pitch)}
 if(landed&&p!==16)ry=.25+Math.max(0,.24*sin((t-s.bounce)*17)*Math.exp(-(t-s.bounce)*3)||0);
 if(p===16&&!staticBack)ry=.25+1.3*ease(q*5)+abs(sin(b.a))*1.82;
 let rocket={x:rx,y:ry,z:rz,a:ra,visible:!gone,action:PHASE[p]},out=[];
 out[0]=out[4]=rocket;
 out[1]={x:p===16||p<=2?b.x+offset:29,y:.12,z:b.z,a:0,action:s.fastWork?PHASE[p]:'Parked',visible:p<3||p>=15};
 let u=s.dart?1-s.dart/27:0;
 out[2]={x:43+sin(u*PI*.72)*17+d*cl(u-.41)*s.wind*.33,y:1+(u<.41?sin(u/.41*PI/2)**1.45:((1-u)/.59))*55,z:7-13*u,a:u<.41?-u:0,action:s.dart?u<.41?'Climb':'Parachute':'Rail ready',visible:true};
 let r=s.heli?1-s.heli/34:0,k=sin(r*PI)**2,lo=cl(5*Math.min(r,1-r)),hx=-35+(60*cos((r-.5)*4)+8)*k;
 out[3]={x:hx,y:1.45+lo*(10+3*sin(r*TAU)),z:19-28*sin(r*TAU)*k,a:r*TAU+1,visible:true,action:r?'Range patrol':'On helipad'};
 let j=1-s.sonde/23;
 out[6]={x:40+sin(j*PI)*s.wind*.45,z:-19-15*sin(j*PI),y:1+sin(j*PI)*28,a:t,visible:true,action:s.sonde?'Sampling wind':'Standby'};
 let l=s.plane?1-s.plane/44:0;
 out[7]={x:120-240*l,y:26+8*sin(l*PI),z:58+9*sin(TAU*l),a:-PI/2+.23*cos(TAU*l),visible:!!s.plane,action:l?'Tracking':'Off station'};
 let w=t*.023,patrol=cl((t-(s.intercept||-100))/7)*cl(1-((t-(s.intercept||-100))-19)/8);
 out[8]={x:mix(41*sin(w),61,ease(patrol*2)),z:mix(36.5+.68*sin(w*5),21,ease(patrol*2-1)),y:seaLevel(s)+(pref.motion?0:sin(t*1.62)*.1),a:cos(w)>0?PI/2:-PI/2,visible:true,action:patrol?'Chasing a boat off':'On patrol'};
 let lift=p===4?ease(q*1.45):0;
 out[9]={x:mix(12,22,s.peopleOut),y:0,z:-4.45,a:0,visible:true,action:p===4?'Hoisting payload':'Service crane'};
 out[5]={x:p<4?out[9].x+1.7:p===4?mix(23.7,29,ease((q-.56)*2.7)):rx-sin(ra)*22.5,y:p<4?1.6:p===4?mix(1.6,26,lift)-ease((q-.82)*5)*2:ry+cos(ra)*22.5,z:p<=4?-3.6+3.6*ease((q-.56)*2.7)*(p===4):rz,a:ra,visible:s.crew&&p<=11&&s.plus<17,action:p<4?'Transfer':p===4?'Mating':'Attached'};
 return out
}
// Drawing system. Each piece, glyph, lattice, plume and character is a transformed unit cube.
const $=id=>document.getElementById(id),V=T.Vector3,
canvas=$('screen'),renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance'}),
scene=new T.Scene(),cam=new T.OrthographicCamera(),persp=new T.PerspectiveCamera(52,1,.12,1250),
cube=new T.BoxGeometry(),sun=new T.DirectionalLight(0xffedcb,2.4),skyLight=new T.HemisphereLight(0xfff4e5,0xd2b7a2,1.84),
cmat=new T.MeshLambertMaterial(),glow=new T.MeshBasicMaterial(),glass=new T.MeshBasicMaterial({transparent:true,opacity:.26,depthWrite:false}),mistMat=new T.MeshLambertMaterial({transparent:true,opacity:.38,depthWrite:false});
scene.add(sun,skyLight,sun.target);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
sun.castShadow=true;Object.assign(sun.shadow.camera,{near:1,far:280,left:-70,right:70,top:62,bottom:-62});sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.00042;sun.shadow.normalBias=.054;
const scratch=new T.Object3D(),col=new T.Color(),cache=new Map(),rr=rng(7793);
function layer(count,mat=cmat,dynamic=false,shadow=true){
 let m=new T.InstancedMesh(cube,mat,count);m.castShadow=shadow;m.receiveShadow=shadow;m.frustumCulled=false;m.count=0;m.setColorAt(0,col);scene.add(m);
 if(dynamic){m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.instanceColor.setUsage(T.DynamicDrawUsage)}
 return m
}
const base=layer(9000),dyn=layer(9000,cmat,true),lamps=layer(2600,glow,true,false),fx=layer(700,mistMat,true,false),shine=layer(700,glass,true,false);
let target=base,root=null;
// Boxes go straight into the instance buffer, so a frame makes no garbage
let aside='';const veils={hall:[],mc:[]}; // blocks that step aside while you look into a room
function B(x,y,z,w,h,d,c,ay=0,az=0,ax=0,m=target){
 if(w<=0||h<=0||d<=0||m.count>=m.instanceMatrix.count)return;if(aside&&m===base)veils[aside].push(m.count);
 const a=m.instanceMatrix.array,e=m.instanceColor.array,n=m.count++,j=n*16;
 let A=w,B1=0,C=0,D=0,E=h,F=0,G=0,H1=0,I1=d;
 if(ay||az||ax){const cy=cos(ay),sy=sin(ay),cz=cos(az),sz=sin(az),cx=cos(ax),sx=sin(ax);
  A=(cy*cz+sy*sx*sz)*w;B1=cx*sz*w;C=(cy*sx*sz-sy*cz)*w;D=(sy*sx*cz-cy*sz)*h;E=cx*cz*h;F=(sy*sz+cy*sx*cz)*h;G=sy*cx*d;H1=-sx*d;I1=cy*cx*d}
 if(root){const q=root.elements;for(let i=0;i<3;i++){const u=q[i],v=q[i+4],l=q[i+8];a[j+i]=u*A+v*B1+l*C;a[j+i+4]=u*D+v*E+l*F;a[j+i+8]=u*G+v*H1+l*I1;a[j+i+12]=u*x+v*y+l*z+q[i+12]}}
 else{a[j]=A;a[j+1]=B1;a[j+2]=C;a[j+4]=D;a[j+5]=E;a[j+6]=F;a[j+8]=G;a[j+9]=H1;a[j+10]=I1;a[j+12]=x;a[j+13]=y;a[j+14]=z}
 a[j+3]=a[j+7]=a[j+11]=0;a[j+15]=1;
 if(typeof c==='string'){let q=cache.get(c);if(!q){q=new T.Color(c);cache.set(c,q)}c=q}
 e[n*3]=c.r;e[n*3+1]=c.g;e[n*3+2]=c.b
}
const roots=Array.from({length:6},()=>new T.Matrix4());let depth=0;
function group(x,y,z,ay,az,fn,ax=0){
 const r=root,m=roots[depth++];scratch.position.set(x,y,z);scratch.scale.set(1,1,1);scratch.rotation.set(ax,ay,az,'YXZ');scratch.updateMatrix();
 m.copy(scratch.matrix);if(r)m.premultiply(r);root=m;fn();root=r;depth--
}
function beam(x,y,z,X,Y,Z,d,c,m=target){let dx=X-x,dy=Y-y,dz=Z-z;B((x+X)/2,(y+Y)/2,(z+Z)/2,d,d,Math.hypot(dx,dy,dz),c,Math.atan2(dx,dz),0,-Math.atan2(dy,Math.hypot(dx,dz)),m)}
const W='#fff5d9',I='#f1e7cc',L='#bcc8c8',C='#929d9d',G='#697883',N='#364655',D='#202e3e',K='#152432',O='#f45a24',R='#c42f22',A='#ffb331',Y='#ffdd73',U='#428e9a',P='#b4c464',F='#377955',Z='#1e5746',Sand='#eac68a',blue='#326692';
function ring(x,y,z,r,w,c,n=36){for(let i=0;i<n;i++){let a=i*TAU/n;B(x+sin(a)*r,y,z+cos(a)*r,r*TAU/n+.04,.043,w,c,a)}}
function tank(x,y,z,r,h,c,end=true){
 B(x,y+h/2,z,r*2,h,r*1.14,c);B(x,y+h/2,z,r*1.14,h,r*2,c);B(x,y+h/2,z,r*1.74,h,r*1.74,c);
 if(end){B(x,y+h+r*.12,z,r*1.53,r*.25,r*1.53,c);B(x,y+h+r*.28,z,r*1.04,r*.15,r*1.04,c)}
}
const letters={'0':'75557','1':'26227','2':'71747','3':'71717','4':'55711','5':'74717','6':'74757','7':'71122','8':'75757','9':'75717',A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',K:'55655',O:'75557',R:'65655',M:'57755',P:'75744',S:'74717',L:'44447',V:'55552',T:'72222',X:'55255','-':'00700'};
// M needs five columns to read as an M, R and K need four
const glyphs=Object.fromEntries(Object.entries(letters).map(([k,l])=>[k,[...l].map(n=>(+n).toString(2).padStart(3,'0'))]));
Object.assign(glyphs,{':':['0','1','0','1','0'],'+':['000','010','111','010','000'],M:['10001','11011','10101','10101','10001'],R:['1110','1001','1110','1010','1001'],K:['1001','1010','1100','1010','1001'],T:['11111','00100','00100','00100','00100']});
function label(text,x,y,z,size,color,flat=false,m=target){
 let n=-1;for(const ch of text)n+=glyphs[ch][0].length+1;
 let a=(1-n)/2;for(const ch of text){const g=glyphs[ch],w=g[0].length;for(let r=0;r<5;r++)for(let c=0;c<w;c++)if(g[r][c]==='1'){
  const xx=x+(a+c)*size,dy=(2-r)*size;B(xx,flat?y:y+dy,flat?z-dy:z,size*1.02,flat?.038:size*1.02,flat?size*1.02:.075,color,0,0,0,m)}
  a+=w+1}
}
function rounded(w,d,r,y,h,c){
 B(0,y,0,w,h,d-2*r,c);
 for(let i=0;i<r;i++)for(let sign of [-1,1])B(0,y,sign*(d/2-i-.5),w-2*r+Math.round(2*Math.sqrt(r*r-(r-i-.5)**2)),h,1.005,c)
}
function pine(x,z,H=4,y=0){
 let a=.68+rr()*.45;B(x,y+H*.24,z,.19,H*.48,.2,'#714836');
 for(let i=0;i<4;i++){let w=(.5-.104*i)*H*a;B(x,y+H*(.38+.17*i),z,w,H*.275,w,[Z,F,'#4e9155','#81a951'][i],rr()*.23)}
}
function railing(x,z,w,y=0,ay=0,c=W){
 group(x,y,z,ay,0,()=>{for(let i=0;i<=Math.ceil(w/2);i++)B(-w/2+w*i/Math.ceil(w/2),.58,0,.095,1.16,.095,c);
 for(let h of [.5,1.1])B(0,h,0,w,.092,.085,c)})
}
function cabin(x,z,w,d,h,c,colBand=O){
 B(x,h*.5,z,w,h,d,c);B(x,h*.5,z,w+.09,.42,d+.1,colBand);B(x,h,z,w+.33,.35,d+.36,N);
 B(x,h+.26,z,w+.16,.18,d+.19,L);for(let i=-w/2+1;i<w/2-.65;i+=1.62)B(x+i,h*.56,z+d/2+.06,1.36,h*.32,.13,D);
 B(x+w*.34,h*.29,z+d*.5+.08,1.21,h*.58,.21,G);B(x-w*.25,h+.65,z,1.5,.71,1.6,G)
}
function platform(x,z,w,d){B(x,.017,z,w,.08,d,'#a7a59b');B(x,.07,z,w-.32,.046,d-.34,'#c7bdaa')}
function flood(x,z,h=7){
 B(x,h/2,z,.2,h,.2,G);B(x,.42,z,.61,.85,.61,N);B(x,h,z,1.5,.8,.45,D);B(x,h,z+.26,1.28,.56,.1,I)
}
const localLights=[[24,8,2],[30,19,-1],[-35,5,2],[-11,3,15],[12,4,16]].map(([x,y,z])=>{
 let point=new T.PointLight(0xffc475,0,21,1.8);point.position.set(x,y,z);scene.add(point);return point
});
const poles=[[21,5],[40,-7],[39,10],[18,-11.4],[36,22],[19,23],[-27,13],[-25,-12],[-48.6,12.6],[-12,-5.8],[10,-5.8],[49,2]];
function truss(x,z,y,H,w,c){
 for(let a of [-1,1])for(let b of [-1,1])B(x+a*w/2,y+H/2,z+b*w/2,.32,H,.32,c);
 for(let i=0;i<Math.floor(H/3);i++)for(let a of [-1,1]){
 let l=i%2?1:-1;beam(x+w/2*a,y+i*3,z-l*w/2,x+w/2*a,y+i*3+3,z+l*w/2,.21,c);
 beam(x-w/2*l,y+i*3,z+a*w/2,x+w/2*l,y+i*3+3,z+a*w/2,.21,c)
 }
}
function buildPort(){
 // Sliced rock strata, tide shelf and pale sand lip
 rounded(115,75,12,-6.37,1.1,'#233a50');rounded(115,75,12,-5.22,1.32,'#31566c');
 rounded(115,75,12,-3.3,2.6,'#2c8092');rounded(115,75,12,-1.8,.54,'#51c7be');
 rounded(107,67,10,-1.2,1.04,Sand);rounded(104,63,10,-.69,.83,'#b6b664');
 rounded(102,61,9,-.25,.49,'#94b555');
 for(let n=0;n<800;n++){let edge=n<500,k=rr()>.5?1:-1,x=edge?rr()*92-46:k*(48+rr()*3),z=edge?k*(27+rr()*4.5):rr()*47-23.5;
  let w=rr();if(abs(x)>44&&abs(z)>27)continue;
  B(x,.025,z,.13+w*.76,.04+rr()*.4,.25+rr()*.65,choose(['#759f4f','#bbc55f','#d7c461','#629b56','#557e47'],n));
  if(n%10===0)pine(x,x<-25&&abs(z)<10?z+(z>0?9:-9):z,1.8+rr()*3.35)
 }
 for(let i=0;i<450;i++){
  let x=rr()*95-48,z=(rr()-.5)*55;if(abs(z)<12)continue;
  B(x,.008,z,.12+rr()*1.4,.031,.16+rr()*.49,i%2?P:'#7aa553')
 }
 for(let i=0;i<140;i++){
  let x=rr()*90-45,h=.45+rr()*.5;B(x,-.8,31.4+rr(),.45+rr(),h,.6+rr(),choose([G,C,'#ad9d7c',Sand],i),rr())
 }
 // Apron and service loop
 B(-10,.019,-2,64,.061,26,'#adb0a1');
 for(let sx of [-22,16]){B(sx,.087,-.5,4.38,.088,21,N);for(let j of [-1,1])B(sx+j*2.02,.14,-.5,.1,.026,18,L)}
 for(let z of [-8.5,8.5]){
  B(-2,.095,z,42.35,.09,4.16,'#4b5661');
  for(let j of [-1,1])B(-2,.149,z+j*1.89,34,.029,.11,I);
  for(let x=-17;x<16;x+=3.4)B(x,.15,z,1.4,.03,.12,Y);
  for(let x of [-14,9]){B(x,.096,z+Math.sign(z)*2.74,6,.08,2.2,G);B(x,.15,z+Math.sign(z)*3.76,5.6,.03,.12,Y)}
 }
 B(-1,.081,0,85,.09,9.6,'#888f8d');
 for(let x=-45;x<23;x+=4)for(let z of [-3,0,3])B(x,.135,z,3.94,.088,2.95,choose(['#c9c3ae','#c8bfab','#bfb8a9'],Math.floor(rr()*3)));
 for(let z of [-4.32,4.32,-1.94,1.94]){B(-9,.193,z,68,.034,.15,abs(z)>4?W:'#8f938e')}
 for(let x=-23;x<19;x+=2)B(x,.198,0,1.2,.035,.14,Y);
 for(let x of [-22,16])for(let z of [-5.17,5.16])for(let i=0;i<9;i++)B(x-2+i*.51,.174,z,.34,.07,.76,i%2?D:A,-.36);
 // Curved assembly shed with an open east elevation
 B(-38,.075,0,25,.14,18,C);
 for(let j of [-1,1]){aside=j>0?'hall':'';
  B(-38,4.36,8.76*j,25,8.7,.65,'#d3d6c8');
  B(-38,2.12,9.13*j,25,.68,.11,O);
  B(-38,6,9.13*j,25,1.5,.11,N);
  for(let x=-50;x<-25;x+=1.44){B(x,4.36,9.23*j,.13,8.68,.17,G);B(x+.68,6.12,j*9.25,1.14,1,.12,U)}
 }
 for(let i=-9;i<=9;i++){aside='hall';
  let h=8.3+4.47*Math.sqrt(1-(i/9.55)**2);
  B(-38,h,i,25.6,.67,1.1,i%3?'#dce1d6':L);
  aside='';B(-50.1,h/2,i,.45,h,1,I);aside='hall';B(-25.34,(h+8)/2,i,.42,h-7.8,1,I);
  B(-25.02,h-.1,i,.36,.72,1.15,O);
  for(let x of [-47,-41,-35,-29])B(x,h+.38,i,.2,.19,1.1,'#879ca2')
 }
 for(let x of [-44,-32]){B(x,13.5,0,4,.72,1.8,G);for(let j=-1;j<=1;j++)B(x+j,13.86,0,.11,.14,1.7,N)}
 for(let z of [-8.9,8.9])B(-25,4.25,z,.82,8.5,.8,N);
 B(-24.97,8.55,0,.85,1.08,18,N);B(-24.5,8.6,0,.1,.3,16,A);
 B(-38,4.3,9.45,15.6,3.5,.26,N);label('ROCKETS',-38,4.3,9.62,.5,W);
 aside='';
 // Prep bays
 for(let j=0;j<3;j++){
  let x=-15+j*11;
  B(x,3.38,-21.25,10.42,6.76,.31,I);B(x,.089,-16,10.42,.16,11,N);
  for(let k of [-1,1])B(x+5*k,3.38,-16.9,.44,6.76,9,I);
  B(x,.19,-16,.14,.04,10,A);B(x,6.75,-16.9,10.78,.5,9.7,N);B(x,7.07,-16.9,10.57,.2,9.24,L);

  B(x,6,-12.17,10.35,1.8,.28,blue);label('B'+(j+1),x,6,-11.98,.29,W);

  for(let a of [-4.37,4.37])B(x+a,.81,-11.9,.31,1.64,.34,O);
  for(let a=0;a<5;a++)B(x-3+a*1.36,7.35,-17,1.21,.16,4.2,'#3b5968',0,0,.13);
  B(x+3.7,7.6,-20,1,1,1,C);
 }
 B(-11,.06,-23.8,55,.12,3.4,G);for(let x=-37;x<16;x+=3.2)B(x,.134,-23.8,1.3,.03,.12,I);
 // Motor pool, access road, gatehouse and transfer apron
 for(let i of [4,5,9,0,10]){
  let [x,z]=depots[i];B(x,.084,z+1.36,4.96,.15,10,N);
  for(let k of [-1,1]){B(x+k*2.25,.19,z+1,.11,.05,8,I);B(x+k*2.12,1.77,z-2.74,.23,3.54,.22,O)}
  B(x,.33,z-2.56,2.6,.34,.33,A);B(x,3.74,z-.92,4.34,.32,4.61,L);B(x,3.66,z+1.39,4.4,.37,.15,i===4?O:U)
 }
 B(-36.4,.104,-16.88,29.9,.14,5.64,N);B(-22,.098,-12.8,4.38,.13,13.8,N);
 for(let x=-50;x<-23;x+=3.5)B(x,.19,-16.89,1.84,.05,.13,Y);
 cabin(-47,-12,3.55,2.9,2.8,I,blue);
 B(-26.75,.101,10.78,12,.14,3.34,G);
 B(23,.102,-8.5,14,.15,4.1,N);
 B(26.3,.101,8.5,20.5,.16,4.1,N);
 for(let z of [6.56,10.43])B(26.45,.203,z,20,.05,.14,Y);
 for(let x of [-9.15,23.85])for(let j=-3;j<=3;j++)B(x,.211,8.5+j*.52,1.58,.05,.28,I);
 for(let x of [-13,20])B(x+2.44,.212,8.5,.24,.05,3.7,W);
 for(let x of [19,35])for(let z of [5.66,12.7])B(x,.235,z,.94,.09,.34,O);
 // Tanks, manifold, reservoir, pipes
 platform(25,-19,22,15);
 for(let j=0;j<5;j++){
  let x=j>=3?25.49+(j-3)*5.55:17.5+j%3*6.2,z=-23+Math.floor(j/3)*7,H=[6.4,8.25,9.4,5,5.5][j];
  tank(x,.17,z,2.47,H,I);tank(x,.17,z,2.53,.65,G,false);tank(x,H*.66,z,2.51,.64,j<3?O:U,false);
  B(x,1+H/2,z+2.57,.52,H,.13,N);for(let k=0;k<H;k+=.63)B(x,.5+k,z+2.66,.61,.105,.085,Y);
  B(x,H+1.15,z,.22,1.4,.23,G)
 }
 for(let i=0;i<4;i++){let z=-12.82-i*.48;B(30.5,.68,z,15,.28,.3,i%2?C:W);B(37+i*.43,.6,-9.1,.32,.36,10,i%2?C:W)}
 for(let x=23;x<41;x+=3)B(x,.38,-13.54,.36,.66,2.52,N);
 tank(36.2,.23,-16,2.42,4,blue);cabin(41,-24,9,4.5,2.8,I,U);
 // Range control tower and antenna catwalk
 let tx=42,tz=-16;
 B(tx,5.4,tz,3.83,10.8,3.92,I);B(tx,6,tz,4,.91,4.1,O);
 for(let y=2;y<10;y+=2)B(tx,y,tz+2,2.4,.77,.15,N);
 B(tx,10.93,tz,7,.62,6.45,N);B(tx,12.3,tz,6.16,2.3,5.54,'#397284');
 for(let i=-3;i<=3;i+=1.5)B(tx+i,12.3,tz+2.8,.15,2.4,.2,D);
 B(tx,13.73,tz,7.1,.56,6.3,I);B(tx,14.01,tz,6.92,.23,6,O);
 B(tx+2.6,16,tz-1.2,.19,4,.21,N);
 // Ignition pad and flame trench
 platform(33,-.9,27,15);B(39,.16,0,21,.18,5.8,D);
 for(let sign of [-1,1]){B(39,.34,sign*3,21,.7,.54,G);for(let j=0;j<20;j++)B(29+j,.7,j%2?sign*3.02:sign*3,.7,.09,.49,j%2?A:N)}
 for(let j=0;j<10;j++)B(37+j,0.32,0,.47,.28,5,K);
 B(29,.29,0,9.44,.53,9.44,N);B(29,.596,0,8.4,.17,8.4,G);ring(29,.709,0,3.5,.34,Y,24);
 for(let a of [-1,1])for(let b of [-1,1]){B(29+a*2.89,1,b*2.89,1.1,.81,1.05,N);B(29+a*2.89,1.36,b*2.89,1.08,.22,1.07,O)}
 for(let i=0;i<14;i++){let a=TAU*i/14;B(29+sin(a)*4,.87,cos(a)*4,.36,.71,.36,I)}
 // Red and ivory lattice tower, service spine, stairs, lightning rods
 group(-3.2,0,0,0,0,()=>{for(let j=0;j<5;j++){let y=j*6;
 truss(24.7,-4.15,y,6,4,j%3===1?W:O);B(24.7,y+.27,-4.15,5.44,.52,5.25,N);B(24.7,y+.6,-4.15,5.22,.16,5.03,j%2?A:O);
 railing(24.7,-1.56,5.24,y+.66,0,Y);
 for(let a of [-1,1])beam(24.7+1.74*a,y+.4,-5.23,24.7-1.74*a,y+3.5,-5.23,.28,L);
 }
 B(23.7,15,-4.27,1.63,30,1.84,N);for(let x of [22.1,22.6,23.2])B(x,14.9,-6.52,.36,29.8,.4,x===22.1?L:I);
 B(24.7,30,-4.15,5.6,.55,5.8,N);B(24.7,30.84,-4.15,4,1.28,4,I);B(24.7,31.55,-4.15,4.3,.26,4.23,O);
 B(24,33.3,-4.3,.22,3.65,.22,O);B(29,30.11,-4,8.21,.57,.93,O);B(32.7,29.02,-4,.09,1.7,.11,D);
 });label('T-',20.71,2.9,-1.26,.65,W);label('T-',25,.18,5.55,.55,W,true);
 // Landing pad
 platform(30.5,16.7,21,17.65);
 ring(29,.138,16,7.64,.69,W,48);ring(29,.14,16,6.64,.17,N,44);
 for(let i=0;i<8;i++){let a=i*PI/4;B(29+sin(a)*7.68,.18,16+cos(a)*7.68,.93,.08,.55,O,a)}
 label('T-',29,.17,16,1,N,true);
 for(let j=0;j<2;j++){B(44+j*.8,.15,19,.72,.24,24,j?G:N);B(44.4+j,.27,19,.33,.35,24,C)}
 B(43,.34,7,4,.58,4,N);B(43.85,3.5,7,.32,7,.37,O);
 // Bleachers and viewing canopy
 for(let j=0;j<7;j++){B(11.66,.32+j*.195,15.3+j*1.26,14.68,.64+j*.39,1.26,G);B(11.66,.73+j*.39,15.42+j*1.26,14.73,.16,.77,j%3?L:O)}
 for(let x of [4.24,18.9]){B(x,3.2,23.8,.22,6.35,.3,D);B(x,3,20.4,.19,6,.22,D)}
 B(11.54,6.26,22.11,15.44,.35,5.19,I,0,0,-.13);B(11.54,6.55,24.77,15.47,.52,.17,O);
 for(let x=3;x<20;x+=2)B(x,.43,11.65,.22,.85,.27,O);
 // Mission control with glazed wall and individual workstations
 let cx=-10;B(cx,.17,18.42,15.8,.4,8.7,C);aside='mc';B(cx,2.25,22.5,15.61,4.1,.5,I);
 for(let a of [-1,1]){aside=a<0?'mc':'';B(cx+7.48*a,2.24,18.3,.56,4.5,8.3,I);aside='mc';B(cx+7.39*a,2.25,22.9,1.1,4.47,.88,I)}
 aside='';for(let x=-17;x<-2;x+=1.51)B(x,2.3,14.14,.14,4.21,.15,N);aside='mc';
 B(cx,4.59,18.38,16.3,.71,9.9,I);B(cx,4.1,18.38,15.4,.08,8.4,I);B(cx,4.28,18.38,16.43,.28,9.96,O);
 B(cx,5.06,18.38,14.7,.32,8.44,G);B(cx-2,2.5,22.81,8,1.43,.17,D);label('TM',cx-2,2.5,22.97,.24,I);
 for(let i=0;i<3;i++){B(-15+i*3,5.73,19.8,2,1,2,C);for(let j=0;j<5;j++)B(-15.64+i*3+.3*j,6.24,19.8,.14,.08,1.7,N)}
 B(-4,6.3,18,.24,2.6,.27,N);B(-4,7.35,18,2.5,.48,.8,I,0,.34);aside='';
 cabin(.4,23.4,5.45,5.22,3.43,I,O);B(.53,3.61,20.36,5.36,.25,1.47,O);
 // Helipad, small car park, coast fence and utilities
 platform(-35,19,16.6,15.28);B(-35,.12,19,14,.12,14,G);ring(-35,.21,19,6,.48,Y);label('H',-35,.21,19,1.45,W,true);
 B(-22.9,.09,20.5,9.55,.15,16.2,N);
 for(let [x,z] of lots){
  B(x,.19,z-1.68,5.7,.04,.11,I);B(x-2.41,.29,z,.31,.26,1.72,Y)
 }
 for(let j=0;j<5;j++)B(-19.7,.19,13.5+3*j,.17,.04,1.2,L);
 railing(37,27.6,10,0,0,G);
 railing(47.1,0,38,0,PI/2,G);railing(-3,-26.6,74,0,0,G);
 for(let [x,z] of poles)flood(x,z);
 for(let x of [16,-22])for(let z of [-5.36,5.35]){B(x-2.26,1.08,z,.64,1.98,.6,A);B(x-2.26,1.6,z,.7,.59,.65,D)}
 for(let x of [38,42]){B(x,1.2,9,.16,2.4,.17,G);B(x,2.5,9,2,.98,.14,N);B(x,2.5,9.09,1.7,.4,.08,A)}
 B(45.6,4.4,12,.16,8.8,.18,N);B(45.6,8.2,12,.22,1.55,.24,W);
 for(let i=0;i<17;i++){let x=-22+rr()*31,z=-26+rr()*2;pine(x,z,1.84+rr()*3.5)}
}

buildPort();
const paint=[W,I,O,'#ee7651',blue,'#ebb433',U,N,R,L];
function vehicle(v,s){
 let {x,z,a,i,brake}=v,y=.23;const on=v.v*lag*(v.job&&legs(v)[v.step].reverse?-1:1);const lane=(x<-51?.45:.95)*cl(v.v/3)*(v.job&&legs(v)[v.step].reverse?0:1);x+=sin(a)*on-cos(a)*lane;z+=cos(a)*on+sin(a)*lane;let t=s.t,turn=sin(t*8+i)>0,lit=v.engine&&(s.light<.62||s.rain>.22||s.fog>.32),
 rev=v.job&&legs(v)[v.step].reverse,stop=v.state==='Working',door=v.state==='Boarding'?cl(v.pause)*cl((t-v.stamp)*3):stop?cl(v.pause)*cl((t-v.stamp)*3):0;
 group(x,y,z,a,0,()=>{
 if(i>=12)root.scale(new T.Vector3(.77,.71,.81));
 let c=[I,I,R,W,N,A,O,U,Y,blue,blue,O,U,O,W,blue][i],h=i===11?2.38:i===4?1.33:1.72,l=i===11?5.24:4.28;
 B(0,.63,0,1.93,.63,l,N);B(0,1,0,2,.6,l-.07,c);
 for(let k of [-1,1])for(let w of [-1,1]){group(k*1.01,.45,l*.316*w,w>0?v.steer:0,0,()=>{B(0,0,0,.39,.91,.89,K);B(k*.21,.03,0,.08,.39,.4,C);B(k*.26,.03,0,.04,.12,.44,D,0,0,v.roll*2.2)})}
 B(0,1.42,l/2-.87,2,1.31,1.67,c);B(0,1.66,l/2-.63,2.06,.66,1.41,D);B(0,2.08,l/2-.67,2.08,.21,1.6,c);
 if(i>=12){B(0,1.62,-.52,2,.61,1.68,D);B(0,2,-.4,2,.21,1.69,c)}else if(i===0||i===10){B(0,1.58,-.85,1.94,1.55,2.82,I);B(0,1.6,-.86,1.52,1.92,2.69,I);B(0,1.54,-.86,1.98,.34,2.83,i?blue:U);B(0,2.62,-1,.68,.25,.72,G)}
 else if(i===2||i===3||i===11||i===1||i===9){
 B(0,1.62,-.78,2.09,h,l-1.57,c);B(0,1.79,-.75,2.12,.69,l-1.96,i===3?O:N);
 if(i===2||i===3)B(0,2.28,1,.97,.35,.36,R);
 if(i===9)B(0,2.84,-1,1.1,.32,.86,L,0,.3)
 }else if(i===6){
 group(0,0,.15,cl(turnAngle(a,v.theta),-.49,.49),0,()=>{
  B(0,1.27,-1,2,.29,2.71,G);
  if(v.load>28){B(0,1.98,-1,1.44,1.32,2.31,W);for(let k of [-1,1])B(0,2,-1+k*.72,1.51,1.42,.13,O)}
 })
 }else if(i!==4){B(0,1.52,-.85,1.55,.85,2.33,i===8?O:G);B(0,2.08,-.85,1.55,.23,1.66,c)}
 if(i===7)B(0,.3,2.46,2.84,.54,.51,O);
 if(door>0)group(-1,1.36,l/2-.03,door*1.12,0,()=>{B(0,0,-.66,.11,.71,1.35,c);B(0,.59,-.66,.1,.46,1.29,N)});
 if(v.engine)B(-.52,1.68,l/2+.053,.41,.41,.12,Sand);
 if(s.rain>.1&&v.engine)B(0,1.69,l/2+.13,1.49,.067,.072,K,0,.27*sin(9*t+i));
 for(let k of [-.71,.71]){
  B(k,1.02,l/2+.06,.46,.26,.11,lit?Y:L,0,0,0,lit?lamps:target);
  B(k,.94,-l/2-.06,.42,.21,.09,rev?W:brake?'#ff2d1b':R,0,0,0,brake||rev?lamps:target);
  if(lit)B(k,.053,l/2+2.42,1.14,.035,4.8,Y,k*.13,0,0,shine);
  if(turn&&(stop||k*v.turn>0))for(let end of [-1,1])B(k*1.38,1.17,end*(l/2+.11),.22,.29,.13,A,0,0,0,lamps);
  if(s.wet>.24&&v.v>1.4)for(let j=0;j<3;j++){let d=mod(t*2+j/3,1);B(k*1.44,.31+d*.46,-l*.35-d*1.8,.32,.31,.52,L,0,0,0,fx)}
 }
 if(v.engine&&i<12)for(let j=0;j<3;j++){let d=mod(t+j/3,1);B(.56+d*s.wind*.038,.56+d,-l/2-.29-d,.21+d*.37,.22+d*.48,.3+d*.45,C,0,0,0,fx)}
 if(stop&&i===9){B(0,4,-1,.12,3,.12,I);B(0,5.48,-1,1.86,.21,.77,W,t,0,.38)}
 if(stop&&[1,11].includes(i))B(-1.21,.39,-1,.83,.25,1.34,G);
 if(i===7&&v.engine)for(let k of [-1,1])B(k,.19,2.35,1.18,.24,.43,D,t*8);
 })
}
function ship(x,y,z,a,size=1,large=false){
 group(x,y,z,a,0,()=>{let l=size;
 B(0,.16,0,2.32*l,.96*l,5.78*l,N);B(0,.65*l,0,2.25*l,.41*l,6.5*l,O);B(0,.84*l,.14*l,2.25*l,.25*l,5.86*l,W);
 B(0,1.34*l,-.44*l,1.95*l,1.02*l,2.14*l,I);B(0,1.75*l,-.44*l,2*l,.41*l,2.12*l,D);B(0,2.08*l,-.44*l,2.19*l,.25*l,2.34*l,W);
 B(0,2.87*l,-.6*l,.15*l,1.58*l,.11*l,N);B(0,3.68*l,-.6*l,.18*l,.18*l,.16*l,O,0,0,0,lamps);
 if(large)B(0,1.22*l,1.86*l,2*l,.84*l,2.14*l,R);
 for(let j=0;j<16;j++)for(let k of [-1,1])B(k*(1.07+j*.16)*l,.14,-l*(2+j*.73),.28*l,.09,.59*l,'#aae4d8',-k*.31)
 })
}
function rocket(s,a){
 if(!a.visible)return;
 let p=s.p,t=s.t,deploy=p===13?ease(s.q*3):p>=14&&!s.wasTest?1:0;
 group(a.x,a.y,a.z,0,a.a,()=>{
 tank(0,0,0,1.78,2.9,N,false);
 for(let x of [-.95,0,.95])for(let z of [-.85,.3])B(x,-.16,z,.73,.96,.75,K,0,rad(s.f.gimbal));
 tank(0,2.67,0,1.68,12.21,'#fff9e9',false);tank(0,2.58,0,1.73,.6,G,false);
 for(let i=0;i<Math.min(s.m.n,8);i++)B(sin(i*5.7)*1.36,3.28+(i%4)*.53,1.55,.28,.71,.3,'#a79c87');
 for(let k of [-1,1]){
  B(1.6*k,9,.65,.21,11,.24,L);
  for(let j of [-1,1]){
   beam(k*1.39,4.81,1.22*j,k*(1.83+deploy*2.12),.4-deploy*.58,j*(1.33+deploy*1.65),.37,D);
   B(k*(1.83+deploy*2.12),.33-deploy*.48,j*(1.33+deploy*1.65),.82,.31,.72,N);
   B(1.8*k,14.32,1.12*j,.36,1.41,1.01,D,0,k*(s.p>=12?PI/2:0))
  }
 }
 tank(0,14.86,0,1.72,2.46,N,false);tank(0,17.32,0,1.7,4.99,W,false);
 tank(0,17.12,0,1.73,.41,O,false);tank(0,21.79,0,1.75,.65,N,false);
 label('T',0,11.9,1.76,.33,N);label('M',0,9.85,1.76,.33,N);B(0,8.51,1.71,1.4,.45,.15,O);B(0,7.91,1.71,.78,.28,.15,O);
 if((!s.crew||p>=5)&&(p<10||s.plus<17||s.wasTest)){
  tank(0,22.51,0,2.04,2.98,I,false);
  for(let j=0;j<6;j++)tank(0,25.47+j*.54,0,1.95-j*.31,.58,j===5?O:W,false);
  if(s.crew){B(0,24.45,2.06,1.56,.66,.2,D);B(0,28.92,0,.32,1.61,.32,O)}
 }
 if(s.titan)group(0,0,0,a.a,0,()=>{for(let k of [-1,1]){
  tank(k*3.16,.15,0,1.25,17.64,I,false);tank(k*3.16,.12,0,1.36,3,D,false);tank(k*3.16,14,0,1.32,2.1,O,false);
  for(let j=0;j<4;j++)tank(k*3.16,17.7+j*.68,0,1.3-.29*j,.73,j===3?O:I,false)
 }});
 if(s.firing)for(let k of s.titan?[-3.14,0,3.14]:[0]){
  let len=(p===13?10:p===11?19:16)*cl(s.age*2+.16);
  for(let j=0;j<24;j++){
   let u=j/24,w=(1-u)**.7*3+.4+.43*sin(t*48+j*5);B(k+sin(t*23+j)*u*.54,-.47-u*len,0,w,len/20,w,u<.3?'#fffbe0':u<.56?'#ffe375':u<.8?'#ff9d32':'#ef5421',0,0,0,lamps);
   if(j%3===0)B(k,-.71-u*len,0,w*1.84,1.7,w*1.84,'#ff9141',0,0,0,shine)
  }
 }
 })
}
function aircraft(s,A){
 let t=s.t,h=A[3],p=A[7],j=A[6],d=A[2];
 if(roomOf()!=='hall')group(h.x,h.y,h.z,h.a,0,()=>{
 B(0,.22,0,2.08,1.91,4.44,O);B(0,.47,1.27,2.16,1.23,2.49,N);B(0,.23,2.53,1.48,1.14,.47,U);
 B(0,1.36,-.53,1.56,.79,2.45,W);B(0,2,0,.32,1.2,.38,N);
 B(0,.48,-3.85,.57,.67,5.38,I);B(0,1.23,-6,.37,1.89,.97,O,0,0,-.24);
 for(let k of [-1,1]){B(k*.96,-.79,0,.15,.75,.17,G);B(k*.96,-1.13,0,.19,.16,4,D);B(0,2.41,0,11,.11,.27,D,t*(s.heli?21:1)+k*PI/4)}
 B(0,1.26,-6.49,.16,2,.15,D,0,0,t*19)
 });
 if(p.visible)group(p.x,p.y,p.z,p.a,.26*sin(s.t*.15),()=>{B(0,0,0,1.8,1.5,12,W);B(0,.54,3.41,1.87,1,2.3,N);B(0,.05,.4,15,.36,2.38,I);B(0,1,-5,.38,2.66,2,O);B(0,.95,-5,5,.24,1.6,L);for(let k of [-3.5,3.5])B(k,-.73,1,1.34,1.29,3,U)});
 B(j.x,j.y,j.z,1.26,1,.99,Y,j.a);for(let a of [-.8,.8])B(j.x+a,j.y+.53,j.z,1.51,.12,.17,N,t*33);
 if(s.dart===0||s.dart>1){
 B(d.x,d.y+1.98,d.z,.7,4.51,.66,W,0,d.a);B(d.x-3.97*sin(d.a),d.y+4,d.z,.58,1.12,.62,R,0,d.a);
 if(s.dart>0&&s.dart<=16){for(let k=-3;k<4;k++)B(d.x+k,d.y+10-.31*k*k,d.z,1.07,.78,5-abs(k)*.72,k%2?W:O);
 for(let k of [-1,1])beam(d.x,d.y+3,d.z,d.x+k*3,d.y+7,d.z,.09,I)}
 }
 ship(A[8].x,A[8].y,A[8].z,A[8].a)
}

const workers=['#f6e8dc',W,O,A,'#f78838',U,R,'#d85032',Y,blue,W,A,blue,U,O,W],noise=Array.from({length:4096},rr),n=i=>noise[mod(i,4096)];
function humans(s){
 for(let i=0;i<citizens.length;i++){
  let p=person(s,i);if(!p)continue;
  if(p.pose){if(inSight(i))figure(s,i,p);continue}
  let j=citizens[i].job,baseColor=j===7||j===8?paint[i%10]:workers[j];
  let {x,y,z,a,walk,chair,arm}=p,skin=choose(['#e7aa77','#b4764c','#844835','#f4ca8d'],i);
  group(x,y+.15,z,a,0,()=>{
   for(let k of [-1,1]){B(.132*k,chair?.28:.36,chair?.17:0,.207,chair?.39:.73,.288,D,0,0,walk*k*.36);
    B(.377*k,chair?.72:arm?1.3:.96,.05,.176,.666,.244,baseColor,0,arm?k*.7:0,walk*k*-.38)}
   let yy=chair?.71:1;
   B(0,yy,0,.57,.74,.4,baseColor);B(0,yy+.59,0,.47,.48,.44,skin);B(0,yy+.83,0,.51,.19,.48,[2,4,11,3].includes(j)?Y:j===1?W:N);
   if(j===2||j===4||j===11)B(0,yy+.09,0,.59,.14,.46,Y,0,0,0,lamps);
   if(j===6){B(0,1.4,.55,.61,.39,.63,N);for(let k of [-1,1])beam(0,1.34,.58,.34*k,0,.4+k*.22,.091,N)}
   if(p.prop){B(0,1.18,.56,.62,.4,.34,p.prop[1]);B(0,1.42,.56,.3,.08,.12,N)}
   if(p.rain){B(0,2.12,0,1.7,.23,1.68,paint[i%9]);B(0,2.3,0,1.05,.19,1.1,paint[i%9]);B(.31,1.73,0,.08,.95,.08,G)}
   if(s.light<.24&&walk&&i%8===0)B(.44,1,.26,.26,.2,.31,Y,0,0,0,lamps)
  })
 }
}
function mechanisms(s,actors,ext){
 let t=s.t,p=s.p,q=s.q,night=s.light<.42,blink=sin(t*7)>0,on=s.ev!==15||sin(t*4)>-.4;
 // Gates, door pockets, winch rails and workshop
 let open=p===0?ease((q-.64)*3.2):p===1?1-ease((q-.61)*2.5):p===16?ease(q*3):0;
 if(s.ev===17)open=.28;
 if(roomOf()!=='hall')for(let k of [-1,1]){
 let dz=4.33+open*8.51;B(-25.29,4.21,k*dz,.32,8,8.51,C);B(-25,3.16,k*dz,.11,.53,8.56,O);
 for(let j=0;j<6;j++)B(-25.03,4.18,k*(dz+j*1.36-3.46),.19,7.75,.14,G);
 }
 let hoist=-37+sin(t*.16)*8;if(roomOf()==='hall')B(hoist,7.35,-2.7,1.5,.88,8.6,A);else B(hoist,7.35,0,1.5,.88,14,A);B(hoist,6.48,2*cos(.41*t),.2,1.82,.18,N);
 for(let x of [-22,16])for(let z of [-5.36,5.35]){
  let theta=(1-s.gateLevel)*1.48;
  group(x-2.22,1.42,z,0,theta,()=>{B(2.18,0,0,4.47,.23,.17,W);for(let j=0;j<5;j++)B(.44+j*.88,0,0,.42,.25,.2,R)});
  B(x-2.28,2.28,z,.31,.33,.33,s.locked?(blink?R:A):'#68e5af',0,0,0,lamps)
 }
 // Swinging arms, elevator, blast markers, beacon
 let clamp=(p===2?ease((q-.72)*3.6):p>2&&p<9?1:p===9?1-ease((q-.75)*5):0);
 for(let i=0;i<4;i++){
  let h=5+i*5.8,theta=1.08-(1-clamp)*2.01;
  group(22,h,-3.88,theta,0,()=>{B(0,0,3.54,1.03,.47,7.1,O);B(0,.43,3.54,.34,.24,7.12,I);B(0,-.54,7.12,1.05,1.23,.8,G)})
 }
 B(25.9,1.41+(p===6?(s.done||s.trucks[1].workDone?1:ease((s.serviceTime-6)/6)):p===7?1-q:0)*20,-1.44,1.66,2.54,1.73,A);
 for(let i=0;i<14;i++){let a=i*TAU/14;B(29+sin(a)*4.53,1.04,cos(a)*4.53,.25,.26,.28,s.locked?blink?R:Y:Y,0,0,0,lamps)}
 let radar=s.ev===16?0:s.launch?Math.atan2(actors[0].x-42,actors[0].z+16):t*.53;
 group(42,14.85,-16,radar,0,()=>{B(0,.77,0,.5,2.21,.51,N);for(let i=-3;i<=3;i++)B(i*.68,1.84,.13*i*i,.71,3-.58*abs(i),.36,W,0,0,-.34);B(0,2.15,1.8,.31,.29,2.6,G)});
 for(let [x,y,z] of [[42,17.65,-16],[44.6,18.25,-17.2],[20.8,35.25,-4.3]])B(x,y,z,.56,.46,.53,blink?'#ff4124':R,0,0,0,lamps);
 for(let i=0;i<9;i++){
  let a=rad(s.dir)+.18*sin(t*5+i*.4),w=1-i*.062;
  B(45.6-sin(a)*i*.64,8.66-i*(.29-.24*cl(s.wind/18))+.18*sin(t*3+i*.61),12+cos(a)*i*.64,w,w,.8,i%2?W:O,a)
 }
 for(let i=0;i<5;i++){
  let x=1.5+i*3.9;B(x,2.68,25.68,.12,5.37,.12,G);
  for(let j=0;j<5;j++)B(x-.47*j*sin(rad(s.dir)),5.1-.09*j,25.68+.46*j*cos(rad(s.dir))+.19*sin(t*4+j+i),.46,.97,.39,s.ev===35?Y:j<2?W:O,rad(s.dir))
 }
 let lampAt=0;for(let [x,z] of poles)if(s.light<.76-.04*lampAt++||s.locked||s.rain>.4){
  B(x,7,z+.32,1.37,.59,.13,on?'#fff4b1':G,0,0,0,lamps);
  if(on){B(x,.28,z+1,4.9,.04,4.51,'#ffce69',0,0,0,shine);B(x,6.86,z,2.21,1.47,1,Y,0,0,0,shine)}
 }
 B(-10,2.23,14.07,14.26,3.54,.1,'#70b3c3',0,0,0,shine);
 let door=ease(.5+.9*sin(t*.43));if(roomOf()!=='mc')for(let k of [-1,1])B(-4.62+k*(.6+door),1.45,22.88,1.23,2.87,.32,U);
 if(s.light<.86&&on){ // rooms at work: the hall, the prep bays, the offices and the range tower. They come on one by one
  const due=i=>s.light<.84-.52*n(i*5+11);
  for(let i=0;i<17;i++)if(roomOf()!=='hall'&&i%6!==4&&due(i))B(-49.32+i*1.44,6.3,9.36,1.02,.78,.15,i%5?Y:A,0,0,0,lamps);
  for(let x of [-44,-32])for(let j=0;j<2;j++)if(roomOf()!=='hall'&&due(j+x+80))B(x+j*2-1,13.9,0,1.5,.08,1.2,Y,0,0,0,lamps);
  for(let j=0;j<3;j++){for(let a=0;a<5;a++)if((a+j)%4!==2&&due(20+a+j*5))B(-18+j*11+a*1.36,7.46,-17,1,.06,3.7,a%2?Y:A,0,0,.13,lamps);for(let a=0;a<4;a++)if((a+j*2)%5!==1&&due(60+a+j*4))B(-18.2+j*11+(a>1?a*1.5+1.9:a*1.5),5.36,-11.98,1.05,.46,.12,Y,0,0,0,lamps)}
  for(let i=0;i<4;i++)if(roomOf()!=='mc'&&due(80+i))B(i<3?-6.6+i*1.5:-17,2.7,22.82,1,1,.12,Y,0,0,0,lamps);
  for(let i=0;i<3;i++)if(due(90+i)){if(roomOf()!=='mc')B(-2.42,2.7,15.6+i*2.3,.12,1,1.3,Y,0,0,0,lamps);B(-48+i*1.3,1.6,-10.42,.95,.8,.12,Y,0,0,0,lamps)}
  for(let i=0;i<4;i++)if(due(100+i)){B(39.75+i*1.5,12.3,-13.16,1.2,1.5,.1,Y,0,0,0,lamps);B(45.12,12.3,-18.1+i*1.35,.1,1.5,1.1,Y,0,0,0,lamps);if(i!==2)B(42,2+i*2,-13.9,2.1,.6,.12,Y,0,0,0,lamps)}
  for(let i=0;i<4;i++)if(due(110+i))B(38.6+i*1.62,1.6,-21.66,1.2,.8,.12,Y,0,0,0,lamps);
  if(p<10&&s.light<.5){B(29,.76,0,13,.04,13,'#fff0c4',0,0,0,shine);for(const [x,z] of [[21,5],[40,-7],[39,10],[18,-11.4]])for(let j=0;j<4;j++){const u=.12+j*.2;B(mix(x,29,u+.1),mix(7,13,u+.1),mix(z,0,u+.1),1.1+j*.75,.7+j*.6,1.1+j*.75,'#fff0c4',0,0,0,shine)}}
 }
 if(night){if(roomOf()!=='mc')for(let x of [-14,-10,-6])B(x,3.81,18.66,2.6,.12,4.88,Y,0,0,0,lamps);
  for(let i=0;i<3;i++)B(-1.55+i*1.27,1.95,26.14,1.14,1.12,.32,Y,0,0,0,lamps);
  for(let j=0;j<2;j++)for(let i=0;i<16;i++){let d=i*.92;B(22+12*j+sin(t*.46+j)*d,8-d*.51,-4+cos(t*.46+j)*d,.35+i*.11,.78,.41+i*.11,'#f0d784',0,0,0,shine)}
 }
 // Crane boom follows the load
 let c=actors[9],lift=p===4?ease(q*2):0,tip=p===4?actors[5]:{x:c.x+4,y:6,z:c.z-1};B(c.x,1.1,c.z,2.77,1.89,4.3,A);
 if(p===4)B(c.x,.35,c.z,5.7,.46,1.2,D);
 let ht=8+lift*21;beam(c.x,2,c.z,tip.x,ht,tip.z,.84,A);beam(tip.x,ht,tip.z,tip.x,Math.min(ht,tip.y+2),tip.z,.105,N);
 if(actors[5].visible&&p<5){let u=actors[5];tank(u.x,u.y,u.z,1.32,2.26,W);B(u.x,u.y+1.13,u.z+1.3,1.18,.61,.1,N)}
 if(actors[1].visible){
  let {x,z}=actors[1];B(x,.97,z,9.8,1.18,6.44,A);B(x,1.47,z,9.39,.51,5.93,G);
  for(let k of [-1,1])for(let j of [-1,1]){B(x+j*2.8,.67,z+k*2.91,4.04,1.21,1.52,D);
  for(let i=0;i<6;i++)B(x+j*2.8-1.73+i*.62+mod(x,.62),.67,z+k*3.71,.37,.99,.19,G)}
 }
 for(let x of [-15,-4,7]){
  let opening=0;
  for(let v of s.trucks)if(v.i<11&&Math.abs(depots[v.i][0]-x)<3.1){
   let hatch=v.job?cl((t-v.start)/1.88):v.trips?cl(1-(t-v.stamp)/2.3):0;opening=Math.max(opening,hatch)
  }
  for(let r=0;r<10;r++){let y=4.86-.47*r+4.9*opening;if(y<5.21)B(x,y,-12.26,9.37,.438,.18,r===4?U:G)}
  B(x+4.28,4.83,-12,.51,.28,.26,opening>.97?'#64dfa2':O,0,0,0,lamps)
 }
 for(let v of s.trucks){
  if(!v.visible||!ext&&v.x< -51)continue;
  vehicle(v,s);
  if(v.state==='Working'&&v.odd===7)for(let j=0;j<4;j++)B(v.x+j-2,.54,v.z+1.64,.36,.71,.35,O);
  if(v.state==='Working'&&v.odd===8){B(v.x+3.6,.58,v.z,1.2,1.1,.8,D);beam(v.x+1,1,v.z,v.x+3.61,.97,v.z,.11,R)}
  if(v.state==='Working'&&v.i===11)for(let j=0;j<5;j++){
   let f=cl((t-v.stamp-j*.97)/3.39);if(f===0||f===1)continue;
   let x=v.x+1+j*f*.63,z=v.z+1.42+4*f;
   B(x,.84,z,.54,1.4,.49,j%2?blue:O);B(x,1.76,z,.47,.49,.48,Sand)
  }
  if([2,3,4].includes(v.i)&&v.job&&blink)B(v.x,2.86,v.z,.93,.23,.53,v.i===4?blue:R,v.a,0,0,lamps);
  if(v.state==='Working'&&[5,10].includes(v.i))beam(v.x,1,v.z,v.x+2,.36,v.z+1.74,.175,D);
 }
 for(let c of s.crossers)if(c.duck)for(let k=0;k<2;k++){
  let z=5.51+6.21*cl((t-c.start-k*.36)/4.15),x=c.x+sin(t*6+k)*.17;
  B(x,.47,z,.38,.35,.65,k?Y:F);B(x,.7,z+.22,.31,.29,.28,G);B(x,.69,z+.46,.25,.1,.29,O)
 }
 if(s.service===0)beam(24,1.24,7,26,.37,2,.29,U);
 if(s.ev===10)for(let i=0;i<6;i++)B(37+i*1.73,.83,3.48,.68,1.21,.67,O);
 if(s.retired)tank(-45,.15,16,1.11,10,I);
}

// Water on the pad, rain on the concrete and lightning. Smoke lives in its own layer.
function effects(s,A){
 const t=s.t;
 if(s.wetPad||s.service===2||s.ev===4)for(let i=0;i<120;i++){
  const a=i%14*TAU/14,u=mod(t*1.5+n(i),1);
  B(29+sin(a)*(4.4-2.7*u),1+sin(u*PI)*1.9,cos(a)*(4.4-2.7*u),.34,.44,.24,i%3?'#a4dfff':W,0,0,0,lamps);
  if(s.service===2&&i<60)B(24+u*5,2+sin(u*PI)*3,8+(i%2?1:-1)*u*7,.29,.29,.39,'#b0e2ff',0,0,0,lamps)
 }
 if(s.wet>.33)for(let i=0;i<30;i++)B(44.42,.39,4+mod(i+t*4,27),.76,.08,.66,'#94d8e8');
 if(s.wet>.13)for(let i=0;i<68;i++)B(n(i+228)*68-43,.229,n(i)*8-4,n(i+31)*s.wet*4,.027,s.wet*1.69,i%2?'#94c2c9':'#586f7f',0,0,0,shine);
 for(let j=0;j<90*s.soot;j++)B(28+12*n(j+34),.74,3.3*sin(j*17.3),.54,.041,.41,N,j,0,0,shine);
 if(!pref.motion&&t-s.flash<.22)for(let i=0;i<13;i++){const x=s.bolt+sin(i*75)*3.4,X=s.bolt+sin((i+1)*75)*3.4;beam(x,8*i-1,-37,X,8*i+7,-37,1.15,'#ffffff',lamps);if(i%4===2)for(let j=0;j<3;j++)beam(x+j*3.4,8*i-1-j*4,-37,x+j*3.4+3.4,8*i-5-j*4,-37,.6,'#d9e6ff',lamps)}
 if(s.ev===24)for(let j=0;j<5;j++){const u=mod(t*.55+j*.37,1.6),k=Math.floor((t*.55+j*.37)/1.6);if(u<1){const x=-60+130*n(k*7+j)+u*46,y=74-u*46,z=-70+90*n(k*3+j);beam(x,y,z,x-7,y+7,z,.5*(1-u*u)+.1,j%2?W:'#ffe9a8',lamps)}}
 if(s.ev===23)ship(61,seaLevel(s),-50,.5);
}
function populate(s,A,ext){
 for(const m of live)m.count=0;
 target=dyn;if(paintedOnly())rocket(s,A[0]);else{shiftLife(s,A);mechanisms(s,A,ext);rocket(s,A[0]);aircraft(s,A);humans(s);effects(s,A)}
 for(const m of live){m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}
}
const live=[dyn,lamps,fx,shine];
// Shift details and lit rooms
function shiftLife(s,a){
 const t=s.t,night=1-s.light;
 for(let i=0;i<15;i++){let x=-20+4*(i%10),z=(i<10?4:-4);
  B(x,.34,z,.24,.39,.16,F,0,.32*sin(t*2+i));
 }
 // Public address speakers, field kit and floodlit inspection tables
 for(let x of [-17,-9,-2,5,10]){
  B(x,.49,-5.85,1.6,.91,.77,N);B(x,.97,-5.85,1.75,.19,.86,A);
  for(let d of [-.45,.18,.6])B(x+d,1.21,-5.85,.21,.39,.33,d>0?L:O)
 }
 liveRooms(s,t);
 // Shelter and cafe terrace
 for(let i=0;i<4;i++){
  let x=-1.95+(i%2)*2.55,z=14.16+Math.floor(i/2)*3.1;
  B(x,.54,z,.23,1.08,.28,G);B(x,1.13,z,1.85,.14,1.31,I);B(x+.21,1.4,z,.24,.44,.28,O);
  for(let k of [-1,1])B(x,.56,z+k*1.09,1.72,.37,.49,N)
 }
 for(let j=0;j<9;j++)B(-1.84+j*.49,3.61,20.12,.41,.32,1.28,j%2?O:W);
 if(s.ev===15){for(let j=0;j<6;j++)B(-18+j*1.68,1.14,-22,.32,.44,.33,sin(t*11)>0?Y:O,0,0,0,lamps)}
 if(s.ev===10||s.ev===30)for(let i=0;i<4;i++){let x=37+i*1.33;
  B(x,1.1,-4.3,.65,1.33,.43,A);B(x,2,-4.3,.54,.48,.53,Sand);B(x,2.31,-4.3,.67,.19,.66,I)}
 if(s.ev===31)for(let i=0;i<67;i++)B(32+n(i)*12,.16,23+6*n(i+1),1.47,.25,.68,'#6ec5bf',0,0,0,shine);
 if(night>.2){
  for(let j=0;j<28;j++){let x=-25+1.83*j;
   for(let k of [-1,1])B(x,.29,k*4.64,.27,.15,.23,k>0?'#ffb266':'#8fdff1',0,0,0,lamps)
  }
  for(let i=0;i<14;i++){
   let a=i*TAU/14;
   B(29+sin(a)*7.91,.33,16+cos(a)*7.91,.32,.25,.32,s.p===13?'#ffe798':'#72bbdf',0,0,0,lamps)
  }
  for(let j=0;j<6;j++)B(20,2+j*5,-1.61,.55,.24,.66,'#ffb24b',0,0,0,lamps);
  for(let x of [-15,-4,7])B(x,5.02,-11.98,4.6,.23,.31,Y,0,0,0,lamps);
 }
 if(s.p===1||s.p===16){
  let r=a[1];
  B(r.x+3.6,2.2,r.z+3.05,1.61,1.07,1.33,U);B(r.x+3.6,2.86,r.z+3.05,1.89,.27,1.57,A);
  for(let i=0;i<4;i++){let x=r.x-4+2.9*i;
   B(x,.49,r.z+4.6,.43,.72,.36,N);B(x,1.13,r.z+4.6,.53,.63,.44,O);
   B(x,1.71,r.z+4.6,.5,.59,.5,Sand);B(x,2.04,r.z+4.6,.59,.21,.59,Y)
  }
 }

}

// ---- Light, smoke, sky, cameras and the pixel pass
const inks=('101b30 19293b 273950 33455c 46586b 627584 88939c a5afa9 c1c5ba d9d6c3 edead8 fff9e9 '+
'203d51 22566a 33788b 31949e 36afb0 52c5b8 78d3c1 a0dbd3 bce4de 91c2d4 648dae 456a93 2e4979 25365a '+
'183e3d 26584c 32724f 538b50 71a457 97b957 b8c962 d4d47b 808944 656836 '+
'64483e 89634b a78060 bb9975 cfb590 e3c695 f5d7a4 ffe6bc f9ddc8 eebda0 c89480 a57570 '+
'7d3033 af3729 cd4021 ef5421 ff782e ff9d32 fcc34e ffe375 fff6b4 ffafa0 cc7081 8a5374 594567 474269 7b7191 c1dde4 '+
// sea, moonlit land, dusk sky and lit smoke
'2b8da0 2a6d98 265888 1d3a5e 1a2f4d 2a4763 2f5b6b 21474f 2d5560 3f6f78 34506f 4a6a86 5b7f9b 86c3d6 a9d6df cfe8e3 d9e3ea 6e6a8e 9a7a98 c98f92 e8a98c ffc79a 6fb6d2 519cc2 3f86b3 7da7c1 a2c4d4 9fb59a 86a08a b7c7b2 cdd6c9 8a9cc4 7084b0').split(' ').map(k=>k.match(/../g).map(q=>parseInt(q,16)))
function lab([r,g,b]){
 [r,g,b]=[r,g,b].map(x=>(x=x/255)<.04045?x/12.92:((x+.055)/1.055)**2.4)
 const l=Math.cbrt(.41222147*r+.53633254*g+.05144599*b),m=Math.cbrt(.2119035*r+.68069955*g+.10739696*b),s=Math.cbrt(.08830246*r+.28171884*g+.6299787*b)
 return [.210454*l+.793618*m-.004072*s,1.977998*l-2.428592*m+.450594*s,.025904*l+.782772*m-.808676*s]
}
function quantizer(){
 const data=new Uint8Array(32**3*4),colors=inks.map(lab)
 for(let i=0;i<32768;i++){
  const [r,g,b]=lab([i%32*255/31,(i>>5)%32*255/31,(i>>10)*255/31]);let min=1e8,k=0
  for(let j=0;j<colors.length;j++){const a=colors[j],score=(r-a[0])**2+(g-a[1])**2*1.22+(b-a[2])**2*1.22;if(score<min){k=j;min=score}}
  data.set(inks[k],4*i);data[i*4+3]=255
 }
 const lut=new T.DataTexture(data,1024,32);lut.needsUpdate=true;return lut
}
const v2=()=>new T.Vector2(),v3=()=>new T.Vector3(),uni=o=>Object.fromEntries(Object.entries(o).map(([k,value])=>[k,{value}]))
// Shared by the sea, the land, the smoke and the sky
const AIR=uni({uT:0,uSea:0,uGust:0,uDay:1,uDusk:0,uCloud:0,uRain:0,uIce:0,uRing:-1,uClip:0,uPersp:0,uShade:0,uGloom:0,uFlash:0,uStorm:0,uHigh:0,uMist:0,uPower:1,uEve:1,uLampAt:Array.from({length:14},()=>new T.Vector4()),uLampIn:Array.from({length:14},v3),uBend:v2(),uWind:v2(),uDrift:v2(),uSunWay:v2(),uMoonWay:v2(),uSide:v2(),uSun:v3(),uMoon:v3(),uEye:v3(),uHaze:new T.Color(),uHot:new T.Color(1,.5,.19),uBlaze:new T.Vector4(29,2,0,0),uFog:v2()})
// At night every floodlight on the island throws a warm pool, and four white ones meet on the rocket
const lampGlsl=(()=>{let a='if(uDay<.8&&uPower>.02){float w=0.;vec2 q=vWat.xz;';for(const [x,z] of poles)a+=`{vec2 o=q-vec2(${x.toFixed(1)},${(z+1.4).toFixed(1)});w+=1./(1.+dot(o,o)*.055);}`;return a+'w*=.55+.45*max(vWup.y,.35);vec3 o=(vWat-vec3(29.,10.,0.))*vec3(1.,.42,1.);float r=length(o),beam=1./(1.+pow(r/8.5,3.));float face=.5+.5*max(dot(vWup,normalize(vec3(-.35,.25,.9))),max(vWup.z,vWup.x)*.8);outgoingLight+=diffuseColor.rgb*(1.-uDay)*uPower*(vec3(1.,.66,.30)*min(w,1.3)*.85+vec3(1.,.95,.82)*beam*face*uEve*1.9);}'})()
// One haze value for each block, so the palette never draws diagonal steps across a big face. Engine light and cloud shade join here.
function shape(s,far=true,sheet=false){
 Object.assign(s.uniforms,AIR)
 s.vertexShader='attribute float aFoot;uniform vec2 uBend;uniform float uT;varying vec3 vWat,vWup;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 #ifdef USE_INSTANCING
 if(aFoot>1.){vec4 q=instanceMatrix*vec4(transformed,1.);float up=max(0.,instanceMatrix[3].y-aFoot+100.);q.xz+=uBend*up*(1.+.3*sin(uT*2.3+q.x*.21+q.z*.17));mvPosition=modelViewMatrix*q;gl_Position=projectionMatrix*mvPosition;}
 #endif`).replace('#include <fog_vertex>',`
 mat4 blk=modelMatrix;
 #ifdef USE_INSTANCING
 blk=modelMatrix*instanceMatrix;
 #endif
 vWat=(blk*vec4(position,1.)).xyz;vWup=normalize(mat3(blk)*normal);
 #ifdef USE_FOG
 vFogDepth=-(viewMatrix*vec4(blk[3].xyz,1.)).z;
 #endif`)
 s.fragmentShader=`#define NIGHTLY ${far?'.86':'.42'}
#define LAMPLIGHT ${far?'':lampGlsl}
uniform float uPower;
varying vec3 vWat,vWup;uniform vec4 uBlaze;uniform vec3 uHot;uniform vec2 uDrift;uniform float uShade,uDay,uDusk,uRing,uStorm,uFlash,uHigh,uMist,uPersp,uEve;float snowBias=0.;
 float h7(vec2 p){p=mod(p,vec2(511.,521.));return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 float n7(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h7(i),h7(i+vec2(1,0)),f.x),mix(h7(i+vec2(0,1)),h7(i+vec2(1)),f.x),f.y);}
`+(far?s.fragmentShader.replace('void main() {',`void main() {
 // From the station the near land ends in a ragged edge where the painted planet goes on
 if(uHigh>.5){vec2 e=abs(vWat.xz-vec2(-26.,-21.))/vec2(103.,105.);if(max(e.x,e.y)+.20*(n7(vWat.xz*.06)-.5)+.06*n7(vWat.xz*.3)>.93||vWat.y<-.62)discard;}`):s.fragmentShader).replace('#include <opaque_fragment>',`
 if(uShade>.02){float q=n7(vWat.xz*.03+uDrift)*.62+n7(vWat.xz*.083+uDrift*2.3)*.38;if(q>.57)outgoingLight*=1.-.2*uShade;}
 if(uDusk>.02){float g=dot(outgoingLight,vec3(.28,.56,.16));outgoingLight*=mix(vec3(1.),mix(vec3(.94,.88,1.10),vec3(1.34,1.02,.74),smoothstep(.06,.34,g)),uDusk*(.35+.65*uDay));}
 if(uStorm>.01){float g=dot(outgoingLight,vec3(.28,.56,.16));outgoingLight=mix(outgoingLight,mix(outgoingLight,vec3(g),.30)*vec3(.72,.84,.86),uStorm*(.35+.65*uDay))+vec3(.70,.80,.98)*(g*.75+.03)*uFlash*uStorm;}
 {float g=dot(outgoingLight,vec3(.28,.56,.16));bool room=abs(vWat.x+37.7)<12.4&&abs(vWat.z)<9.&&vWat.y<8.4||abs(vWat.x+10.)<7.9&&abs(vWat.z-18.3)<4.4&&vWat.y<4.4;if(!room){outgoingLight=mix(outgoingLight,mix(outgoingLight,vec3(g),.66)*vec3(.50,.76,1.34),(1.-uDay)*NIGHTLY);if(NIGHTLY>.6)outgoingLight=mix(outgoingLight,vec3(g),.13)*mix(1.,.89,uDay);}
  else outgoingLight+=diffuseColor.rgb*vec3(1.,.84,.60)*(.24+.26*max(vWup.y,0.))*(1.-uDay);
  LAMPLIGHT}
 if(uBlaze.w>.01){vec3 to=uBlaze.xyz-vWat;float r=length(to);outgoingLight+=diffuseColor.rgb*uHot*uBlaze.w*(.34+.9*max(dot(vWup,to/r),0.))/(1.+pow(r/28.,1.55));}
 if(uRing>0.&&abs(length(vWat.xz-vec2(29.,0.))-uRing)<1.3)outgoingLight*=1.42;
 if(uMist>.02&&uHigh<.5){float f=n7(vWat.xz*.021+uDrift*1.6)*.64+n7(vWat.xz*.062+uDrift*3.)*.36,lift=vWat.y*.052*(1.-.4*uPersp),out1=clamp(length(vWat.xz-vec2(12.,2.))/110.,0.,1.);f+=.20*out1-lift;
  if(f>.50)outgoingLight=mix(outgoingLight,mix(vec3(.075,.115,.21),f>.62?vec3(.72,.80,.82):vec3(.60,.71,.75),uDay),uMist*(f>.56?.86:.52));}
 #include <opaque_fragment>`)
 if(sheet){
  s.vertexShader=s.vertexShader.replace('vec4(blk[3].xyz,1.)','vec4(vWat,1.)')
  s.fragmentShader='uniform sampler2D uKind;uniform vec4 uSpan;uniform vec3 uTone[13];uniform float uSea;\n'+s.fragmentShader.replace('#include <color_fragment>',EARTH).replace('#include <fog_fragment>',T.ShaderChunk.fog_fragment.replaceAll('vFogDepth','(vFogDepth+hazeWob)'))
 }
 if(far)s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_begin>',T.ShaderChunk.lights_fragment_begin.replaceAll('NUM_POINT_LIGHTS > 0','0 > 1'))
}
// Snow lies in drifts, not spots. The shared code decides how deep it is, this decides where: long uneven banks along
// the west wind, first on roofs, grass and dunes, last on roads, bare behind the crests and by the wet shore.
// Where the depth falls short of the bank it is bare, so a thaw eats in from the edges.
function drifts(s){
 s.fragmentShader=s.fragmentShader.replace('bool water=c.b>c.r*1.7&&c.b>.045;','bool water=c.b>c.r*1.7&&c.b>.045&&vAt.y<1.2;')
 .replace(/float n=\.5\+\.25\*sin[^;]*;n\+=[^;]*;/,`vec2 p=floor(vAt.xz*2.5)/2.5+.2,warp=vec2(n7(p*.021+7.),n7(p*.021+31.))*24.,q=vec2(dot(p,vec2(.93,.37)),dot(p,vec2(-.37,.93)))+warp;
  float grain=n7(p*.62+3.),n=clamp((n7(q*vec2(.024,.050))*.62+n7(q*vec2(.075,.14)+9.)*.27+grain*.11-.22)*1.6,0.,1.)*.64+.05,lum=dot(c,vec3(.3,.5,.2));
  if(abs(vAt.x+37.7)<12.2&&abs(vAt.z)<8.9&&vAt.y<8.2||abs(vAt.x+10.)<7.7&&abs(vAt.z-18.3)<4.2&&vAt.y<4.)n+=9.; // it is dry indoors
  n+=1.1*max(0.,dot(vUp.xz,vec2(.93,.37)))+snowBias;
  if(vAt.y>2.)n-=.16;else if(snowBias==0.&&vAt.y<.8&&abs(c.r-c.b)<.10)n+=lum<.21?.58:.08;`)
 .replace(/diffuseColor\.rgb=mix\(c,vec3\(\.8,\.87,\.95\)[^;]*;/,`float deep=uSnow*1.24-n;
  if(deep>0.){float ridge=n7(q*vec2(.05,.10)+vec2(1.2,.6))-n7(q*vec2(.05,.10));diffuseColor.rgb=deep<.04?mix(c,vec3(.72,.80,.91),.7):ridge>.17?vec3(.56,.69,.87):ridge>.055?vec3(.70,.80,.93):vec3(.90,.95,.98);}`)
}
// The ground sheet is painted in squares of .4: ripples and wet sand by the water, patches in the grass, rows in the fields
const EARTH=`#include <color_fragment>
 float hazeWob;{vec2 cell=floor(vWat.xz*2.5),g=cell/2.5+.2;int k=int(texture2D(uKind,(g-uSpan.xy)/uSpan.zw).r*12.75+.5);float n=n7(g*.095+3.),w=n7(g*.31+40.),f=h7(cell);hazeWob=(n-.5)*36.;
  vec3 c=uTone[k];
  if(k<2){float r=sin(g.x*.42+g.y*2.35+n*11.);if(r>.88&&w>.34)c*=.93;if(n>.60)c*=vec3(1.06,1.03,1.03);if(f>.988)c*=.84;float wet=vWat.y-uSea+(w-.5)*.16;c*=wet<.10?.66:wet<.24?.80:1.;}
  else if(k==2){if(w>.6)c*=1.07;if(w<.3)c*=.9;if(f>.94)c*=.86;}
  else if(k==3){if(n>.6)c*=1.09;else if(n<.36)c*=.90;if(f>.965)c*=.88;if(f<.0035)c=uTone[12];}
  else if(k==4){if(n>.58)c*=1.1;if(w<.34)c*=.86;if(f>.93)c*=.84;if(f<.006)c=uTone[12];if(vWat.y-uSea<.16)c*=.74;}
  else if(k==5){c*=w>.5?1.06:.9;if(f>.95)c*=.84;}
  else if(k<9){c*=mod(g.y+floor(n*3.)*.4,1.6)<.8?.84:1.04;if(f>.97)c*=.9;}
  else if(k==9){vec2 q=mod(g+vec2(1.7,.6),3.6);if(q.x<.4||q.y<.4)c*=.74;else if(h7(floor((g+vec2(1.7,.6))/3.6))>.6)c*=.92;if(w>.68)c*=.88;}
  else if(k==11){if(mod(g.x,2.4)<.4||mod(g.y+floor(g.x/2.4)*1.2,2.4)<.4)c*=.9;}
  float dry=vWat.y-uSea+(w-.5)*.22;snowBias=(k<1?.22:k<2?.10:k==2?-.09:k==3||k==5?-.06:k==4?.05:k==9?.09:k==11?.34:k==10?.04:mod(g.y+floor(n*3.)*.4,1.6)<.8?.09:-.05)+1.2*(1.-smoothstep(.12,.52,dry))+.0001;
  diffuseColor.rgb=c;}`
cmat.onBeforeCompile=s=>shape(s,false);cmat.customProgramCacheKey=()=>'tm-site'
const coastMat=new T.MeshLambertMaterial();coastMat.onBeforeCompile=s=>shape(s);coastMat.customProgramCacheKey=()=>'tm-coast'
const groundMat=new T.MeshLambertMaterial()
const coast=await createCoast({T,scene,mat:coastMat,groundMat,lit:glow,beamMat:glass,settle,shape,drifts,sky:AIR})
// Grass and trees on the island follow the seasons like the rest of the coast
const greens={'#94b555':['#94b555','#84ab4e','#b3a04e','#a3aa8c'],'#7aa553':['#7aa553','#6d9a4a','#a08f46','#8f9a7c'],'#b4c464':['#b4c464','#a2bd58','#c7a853','#b3b494'],'#b6b664':['#b6b664','#adb35c','#c2a45c','#b5b194'],'#759f4f':['#759f4f','#67964a','#b08f42','#8e9b7d'],'#bbc55f':['#bbc55f','#a9bd56','#d2a748','#b8b592'],'#d7c461':['#d7c461','#c8c45c','#cf9a45','#c0b48e'],'#629b56':['#629b56','#568f4c','#a5823f','#839377'],'#557e47':['#557e47','#4b7a42','#86723c','#74836a'],'#81a951':['#81a951','#6f9d49','#7d9a4a','#93a58c'],'#4e9155':['#4e9155','#45884d','#4c8a50','#66897a']}
const turf=[];{const e=base.instanceColor.array,q=new T.Color(),keys=Object.keys(greens).map(k=>[k,new T.Color(k)]);for(let i=0;i<base.count;i++){const hit=keys.find(([,c])=>abs(c.r-e[i*3])+abs(c.g-e[i*3+1])+abs(c.b-e[i*3+2])<.002);if(hit)turf.push([i,greens[hit[0]].map(c=>new T.Color(c))])}}
let turfSeason=0
function reseed(k){turfSeason=k;for(const [i,c] of turf)base.setColorAt(i,c[k]);base.instanceColor.needsUpdate=true}
const whiten=settle(T,{children:[base]},cmat)
{const g=base.material,snow=g.onBeforeCompile;g.onBeforeCompile=s=>{snow(s);drifts(s);shape(s,false)};g.customProgramCacheKey=()=>'tm-site-snow'
 // Island trees stand on level ground, so they can lean too
 const foot=new Float32Array(base.instanceMatrix.count);for(const [i] of turf)foot[i]=100.3;base.geometry=cube.clone();base.geometry.setAttribute('aFoot',new T.InstancedBufferAttribute(foot,1))}

// ---- Smoke. Each puff is one round clump of upright blocks. It is lit as a ball, pale above and blue-grey
// below, and loses its outer blocks first when it thins.
const smokeMat=new T.ShaderMaterial({uniforms:{...AIR,...uni({uLit:new T.Color(),uMid:new T.Color(),uLow:new T.Color()})},vertexShader:`
attribute vec3 aMid,aSoft;attribute float aLast;varying vec3 vN,vP,vC;varying float vD;
void main(){float k=1.-smoothstep(aLast-.2,aLast,instanceColor.b);k=floor(k*3.+.5)/3.;mat4 im=modelMatrix*instanceMatrix;vec4 w=im*vec4(aMid+(position-aMid)*k,1.);vP=w.xyz;vN=normalize(mat3(im)*aSoft);vC=instanceColor;vD=-(viewMatrix*vec4(im[3].xyz,1.)).z;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`
varying vec3 vN,vP,vC;varying float vD;uniform vec3 uLit,uMid,uLow,uHot,uHaze,uSun;uniform vec4 uBlaze;uniform vec2 uFog;uniform float uDay;
void main(){float v=vN.y*.60+dot(vN.xz,uSun.xz)*.34*uDay+(vC.g-.5)*1.25;vec3 c=v>.60?uLit:v>.30?mix(uLit,uMid,.5):v>.02?uMid:v>-.26?mix(uMid,uLow,.55):uLow;
 vec3 to=uBlaze.xyz-vP;float r=length(to),k=uBlaze.w*(.22+.95*max(dot(vN,to/r),0.))/(1.+pow(r/15.,2.1));c+=uHot*floor(k*(.75+.4*(1.-uDay))*8.+.5)/8.;
 c=mix(c,vC.r>.72?vec3(1.,.86,.52):vC.r>.42?vec3(1.,.42,.09):vec3(.80,.20,.06),smoothstep(.10,.5,vC.r)*.94);
 c=mix(c,uHaze,clamp((vD-uFog.x)/(uFog.y-uFog.x),0.,1.));gl_FragColor=vec4(c,.4);}`})
const clump=(()=>{
 // x, y, z, width, height, depth, and how long the block stays while the puff thins
 const parts=[[0,0,0,.66,.72,.66,1],[0,-.05,0,.92,.42,.60,.95],[0,-.05,0,.60,.42,.92,.9],[.05,.35,-.04,.42,.22,.42,.8],[.33,.13,.23,.34,.34,.34,.62],[-.31,.17,.25,.36,.32,.32,.7],[-.27,.10,-.31,.34,.36,.32,.55],[.28,.20,-.26,.32,.30,.34,.66]]
 // A face that lies wholly inside another block is never seen, so it is left out
 const inside=(x,y,z,own)=>parts.some((p,i)=>i!==own&&p[6]>=parts[own][6]-.02&&abs(x-p[0])<p[3]/2&&abs(y-p[1])<p[4]/2&&abs(z-p[2])<p[5]/2)
 const pos=[],mid=[],soft=[],last=[],idx=[],q=new T.Vector3()
 for(const [own,[x,y,z,w,h,d,l]] of parts.entries()){const g=new T.BoxGeometry(w,h,d),p=g.attributes.position,n=g.attributes.normal,at=pos.length/3
  for(let i=0;i<p.count;i++){const a=n.getX(i),b=n.getY(i),c=n.getZ(i);pos.push(p.getX(i)+x,p.getY(i)+y,p.getZ(i)+z);mid.push(x*.7,y*.7,z*.7);q.set(x+a*w/2,(y+b*h/2)*1.15,z+c*d/2).normalize().multiplyScalar(.8).add(new T.Vector3(a,b,c).multiplyScalar(.5)).normalize();soft.push(q.x,q.y,q.z);last.push(l)}
  for(let f=0;f<6;f++){let seen=false;const a=n.getX(f*4),b=n.getY(f*4),c=n.getZ(f*4);for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){const k=.499;seen||=!inside(x+(a?a*w*.505:u*w*k),y+(b?b*h*.505:(a?u:v)*h*k),z+(c?c*d*.505:v*d*k),own)}if(seen)for(let e=0;e<6;e++)idx.push(g.index.array[f*6+e]+at)}}
 const g=new T.BufferGeometry();for(const [k,a,n] of [['position',pos,3],['aMid',mid,3],['aSoft',soft,3],['aLast',last,1]])g.setAttribute(k,new T.Float32BufferAttribute(a,n));g.setIndex(idx);return g})()
const PUFFS=1300,puffs=new T.InstancedMesh(clump,smokeMat,PUFFS);puffs.frustumCulled=false;puffs.instanceMatrix.setUsage(T.DynamicDrawUsage);puffs.instanceColor=new T.InstancedBufferAttribute(new Float32Array(PUFFS*3),3);puffs.instanceColor.setUsage(T.DynamicDrawUsage);scene.add(puffs)
// heat 0 to 1, shade 0 under the cloud to 1 on top of it, gone 0 whole to 1 thinned away. Quarter turns only, so every block stays upright.
function puff(x,y,z,size,heat,shade,i,gone=0,flat=1){
 const j=puffs.count;if(j>=PUFFS||size<.08||gone>=1||camID&&(x-eye.x)**2+(y-eye.y)**2+(z-eye.z)**2<(4+size)**2)return
 const a=puffs.instanceMatrix.array,e=puffs.instanceColor.array,k=j*16,q=i&3,c=(q===0?1:q===2?-1:0)*size,s=(q===1?1:q===3?-1:0)*size
 a[k]=c;a[k+1]=0;a[k+2]=-s;a[k+3]=0;a[k+4]=0;a[k+5]=size*flat;a[k+6]=0;a[k+7]=0;a[k+8]=s;a[k+9]=0;a[k+10]=c;a[k+11]=0;a[k+12]=x;a[k+13]=y;a[k+14]=z;a[k+15]=1
 e[j*3]=heat;e[j*3+1]=shade;e[j*3+2]=gone;puffs.count++
}
const pathAt=(u,i)=>{const k=cl(u/step,0,track.length-1),a=track[k|0],b=track[Math.min(track.length-1,(k|0)+1)];return a&&b?mix(a[i],b[i],k%1):0}
const lump=x=>.5+.5*sin(x)
function smoke(s,t){
 puffs.count=0
 const w=rad(s.dir),wx=-sin(w)*s.wind*.11,wz=cos(w)*s.wind*.11,p=s.p,since=t-s.fired,tide=seaLevel(s)
 const floorAt=(x,z)=>Math.max(abs(x)-47,abs(z)-28)>0?tide:.1
 // The small weather rocket leaves a thin trail that is gone in four seconds
 if(s.dart>0){const now=27-s.dart;for(let i=0;i<46;i++){const k=i/46*.41,age=now-27*k;if(age<0||age>4)continue;puff(43+sin(k*PI*.72)*17+wx*age*.3,2+sin(k/.41*PI/2)**1.45*55,7-13*k+wz*age*.3,.5+.30*age,cl(.8-age*3),.62-.05*age,i,cl(age/2-1))}}
 // Storm seas burst on the lighthouse rocks, the pier, the spit and the open corner of the island
 if(rough>.05)for(let i=0;i<coast.breaks.length;i++){
  const [x,z,high,way]=coast.breaks[i],long=3.5+n0(i+3)*1.7,u=pref.motion?.7:mod(t+i*1.73,long),big=rough*(.6+.4*n0(i*7+Math.floor((t+i*1.73)/long)));if(u>2.6)continue
  for(let j=0;j<20;j++){const k=i*20+j,up=Math.sqrt(18.8*high*big)*(.35+.65*n0(k+5)),y=up*u-4.7*u*u,a=way+(n0(k+90)-.5)*2.4,r=(1+2.4*n0(k+31))*u;if(y<-.6)continue
   puff(x+sin(a)*r+wx*.35*u,tide+Math.max(.2,y),z+cos(a)*r+wz*.35*u,(1.1+1.5*n0(k+60))*big*(.7+.5*Math.min(1,u)),0,.72+.25*n0(k+8),k,cl(u/1.5-.7+.25*n0(k+12)))}
 }
 // Cold air falling off the tanks and the tower while they fill
 if(p>=4&&p<=9||t-s.vented<9||s.ev===4){
  const big=t-s.vented<9?ease((9-t+s.vented)/3):s.ev===4?1:0,n=big?120:36
  for(let i=0;i<n;i++){const age=mod(t*(.16+.05*n0(i))+n0(i+36),1),b=n0(i+91)*TAU,top=i%3,size=(.7+age*(1.5+2.4*big))*(.7+.5*n0(i+7));puff((top?29.6:25)+cos(b)*(1.5+age)+wx*age*2.4,(top===2?21.8:top?12:19)-age*(big?5:1.5)+n0(i+4),sin(b)*(1.6+age)+1+wz*age*2.4,size,0,.62-.2*age,i,cl(age*1.5-.5))}
 }
 const pre=p===9?s.age-21:-1
 if(pre>0)for(let i=0;i<64;i++){const age=mod(t*.36+n0(i),1),b=n0(i+21)*TAU,size=(.9+age*2)*cl(pre)*(.7+.5*n0(i+2));puff(34+cos(b)*3+age*(4+9*n0(i+3)),.1+size*.3,sin(b)*2.2*(1+age),size,0,.55,i,cl(age*1.6-.6))}
 if(since>=0&&since<84){
  // Deluge steam. Most of it is thrown out of the trench to the east and rolls on over the water,
  // the rest runs low round the pad. It is thick by the ground and heaped only near the mouth.
  const still=s.firedTest,N=paintedOnly()?0:still?300:560,burn=still?5:8.5
  for(let i=0;i<N;i++){
   const age=since-burn*n0(i)**1.3+.15;if(age<=0)continue
   const east=i%9<7,n1=n0(i+31),reach=(east?2+50*n1**.72:4+16*n1)*(still?.6:1),len=28-9*n1+15*n0(i+77);if(age>len)continue
   const a=east?(n0(i+12)-.5)*(1.2+.35*n1):n0(i+12)*TAU,r=reach*(1-Math.exp(-age*(east?.42:.55))),gone=cl((age-len*.5)/(len*.5))
   const x=(east?38:29)+cos(a)*r+wx*age*.45,z=sin(a)*r*(east?.95:1.05)+wz*age*.45
   // Heaps: slow hills in the bank, tall by the mouth and low far out
   const heap=lump(x*.40-t*.10+z*.17)*lump(z*.46+x*.11+1.7),near=1-r/64,up=(i%4)/3,tall=(east?1.6+7.4*heap*near:1+3.6*heap)*cl(age*.8)*(1-.55*gone)
   const size=(1.6+(east?3.5:2.6)*(1-Math.exp(-age*.42)))*(.62+.50*n0(i+8))*(1-.4*gone)
   puff(x,floorAt(x,z)+size*.24+tall*up,z,size,cl(1.15-age*.9-r*.03),.02+.52*heap+.30*up+.10*(n0(i+3)-.5),i,gone,.92)
  }
  // The climb leaves a rope of puffs that swells, slows and leans over with the wind
  if(!still&&track.length>2){
   const T1=Math.min(17,(track.length-1)*step),M=470,sx=AIR.uSun.value.x,sz=AIR.uSun.value.z
   for(let i=0;i<M;i++){
    const u=17*(i/M)**.84,age=since-u-.4;if(age<=0||u>T1)break
    const out=(i%4)/3,len=56-16*out+12*n0(i+5);if(age>len)continue
    const h=pathAt(u,1)-10;if(h<(paintedOnly()?92:-2))continue
    const swell=1-Math.exp(-age*.11),knot=lump(h*.52+n0(i>>5)*2),b=b0(i),wide=out*(.35+3.1*swell)*(.72+.5*knot),size=(1.35+3.9*swell)*(.68+.42*n0(i+9))*(.86+.24*knot),sway=wx?1+.4*sin(h*.085+1.3)+h*.007:0,gone=cl((age-len*.55)/(len*.45))
    puff(pathAt(u,0)+cos(b)*wide+wx*age*.36*sway,Math.max(size*.3,h+(n0(i+61)-.5)*1.6),pathAt(u,2)+sin(b)*wide+wz*age*.36*sway,size*(1-.35*gone),cl(1.1-age*1.5),.36+.34*out*(cos(b)*sx+sin(b)*sz)+.26*cos(h*.52+n0(i>>5)*2-1.1),i,gone)
   }
  }
 }
 // The booster comes back on its own flame and a low ring of dust
 const down=t-s.landing
 if(down>-3.2&&down<15)for(let i=0;i<170;i++){
  const age=down+3-3.4*n0(i),len=6+7*n0(i+77);if(age<=0||age>len)continue
  const a=n0(i+12)*TAU,r=(3+15*n0(i+31))*(1-Math.exp(-age*.8)),size=(1+2.3*(1-Math.exp(-age*.7)))*(.6+.5*n0(i+8));puff(29+cos(a)*r+wx*age*.4,.1+size*.28+(i%4===3?1.4*(1-r/18):0),16+sin(a)*r+wz*age*.4,size,cl(.7-age*1.6),.42+.14*(i%4===3)+.1*(n0(i+3)-.5),i,cl((age-len*.45)/(len*.55)),.9)
 }
 puffs.instanceMatrix.needsUpdate=puffs.instanceColor.needsUpdate=true
}
const n0=i=>noise[i&4095],b0=i=>n0(i+17)*TAU

// ---- Sky, haze lines, rain and the palette
const post=new T.ShaderMaterial({uniforms:{...AIR,...uni({src:null,depthMap:null,lookup:quantizer(),dims:v2(),raw:0,time:0,scale:1,flakes:0,slant:0,stars:0,meteor:0,flash:0,fwd:v3(),rgt:v3(),upw:v3(),tang:v2(),turn:0,phase:.4,heat:0,sunAt:v2(),moonAt:v2(),uAtlas:null,uVeil:0,uSink:0,uAlt:1,uTrue:v3(),uPlan:v3(),uGround:Array.from({length:6},v3)})},glslVersion:T.GLSL3,depthTest:false,depthWrite:false,vertexShader:`out vec2 uvp;void main(){uvp=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
precision highp float;
uniform sampler2D src,depthMap,lookup;uniform vec2 dims,tang,uFog,sunAt,moonAt,uDrift;uniform vec3 fwd,rgt,upw,uSun,uMoon,uHot;uniform vec4 uBlaze;
uniform sampler2D uAtlas;uniform vec3 uPlan,uTrue,uGround[6];uniform float uVeil,uSink,uAlt,uHigh,uStorm,uFlash;
uniform float raw,time,scale,flakes,slant,stars,meteor,flash,turn,phase,heat,uDay,uDusk,uCloud,uRain,uPersp,uGloom;
in vec2 uvp;out vec4 outColor;
float h(vec2 a){a=mod(a,vec2(619.,641.));return fract(sin(dot(a,vec2(39.4,73.6)))*14561.93);}
float far(ivec2 p){float z=texelFetch(depthMap,clamp(p,ivec2(0),ivec2(dims)-1),0).x;return uPersp>.5?.12*1250./(1250.-z*1249.88):-160.+1410.*z;}
const vec3 DAY[7]=vec3[7](vec3(.90,.95,.90),vec3(.79,.90,.89),vec3(.66,.84,.87),vec3(.53,.77,.84),vec3(.42,.69,.80),vec3(.34,.61,.76),vec3(.29,.55,.72));
const vec3 DUSK[7]=vec3[7](vec3(1.,.86,.62),vec3(1.,.74,.52),vec3(.95,.61,.50),vec3(.80,.50,.55),vec3(.60,.44,.59),vec3(.43,.39,.58),vec3(.33,.34,.54));
const vec3 NIGHT[7]=vec3[7](vec3(.27,.36,.52),vec3(.21,.30,.47),vec3(.17,.25,.41),vec3(.13,.20,.35),vec3(.105,.165,.30),vec3(.085,.135,.26),vec3(.07,.11,.22));
// Clouds are stacks of columns on a flat foot
vec4 cloud(vec2 q,float px){
 float n=(uPersp>.5?4.:5.)+8.*uCloud,span=uPersp>.5?6.2832:2.1;vec4 o=vec4(0.);
 for(int i=0;i<15;i++){float f=float(i);if(f>=n)break;
  float w=.10+.20*h(vec2(f,3.)),x=mod(q.x-h(vec2(f,1.))*span-time*(.0016+.0011*h(vec2(f,8.)))+span*.5,span)-span*.5;if(abs(x)>w)continue;
  float base=uPersp>.5?.07+.62*h(vec2(f,2.))*h(vec2(f,2.)):-.1+.92*h(vec2(f,2.)),col=floor(x/.021),r=1.-(col*.021/w)*(col*.021/w),top=floor((r*(.35+.65*h(vec2(col,f*7.))))*(.05+.12*h(vec2(f,5.)))/.012)*.012,y=q.y-base;
  if(y>-px&&y<top){o=vec4(1.,y>top*.45?1.:.55,1.,1.);}
  if(y<-px*3.&&y>-px*5.-.006&&abs(x-.05)<w*.55)o=vec4(1.,.8,1.,1.);}
 return o;}
// ---- Above the cloud: the painted planet, its weather, its lights and its thin air
const float RE=4300.;
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.52+vn(p*2.13+7.)*.29+vn(p*4.6+3.)*.19;}
float deck(vec2 q){
 if(uStorm>.01){vec2 k=q-vec2(30.,20.);float r=length(k)+1.,a=uStorm*3.4*exp(-r/420.);k=mat2(cos(a),-sin(a),sin(a),cos(a))*k;float arm=.5+.5*sin(atan(k.y,k.x)*2.-log(r)*3.4);
  return mix(fb(q*.0062+uDrift*.1),fb(k*.0052+5.)*.62+arm*.36*exp(-r/1300.)-.5*smoothstep(46.,14.,r),uStorm);}
 vec2 w=vec2(vn(q*.0021+uDrift*.06),vn(q*.0021+19.))*260.;return fb((q+w)*vec2(.0058,.0074)+uDrift*.12+3.)-.30*(1.-uCloud)*uAlt*smoothstep(210.,80.,length(q-uPlan.xz*.27));}
vec3 planet(vec2 uv,float d,vec3 c){
 vec2 n=uv*2.-1.;vec3 dir=normalize(fwd+rgt*n.x*tang.x+upw*n.y*tang.y),o=uPlan-vec3(0.,-RE-.5,0.);float dist=d>9e5?1e9:d/dot(dir,normalize(fwd)),b=dot(o,dir),near2=dot(o,o)-b*b,px=2.*tang.y/dims.y,edge=1.-.36*uCloud-.10*uStorm-.40-(1.-uAlt)*.10;
 vec3 S=normalize(uTrue);
 if(d>9e5){
  float low=sqrt(max(near2,0.))-RE;vec3 at=normalize(o+dir*max(-b,0.));float sunny=dot(at,S),lit=smoothstep(-.16,.12,sunny),red=(1.-smoothstep(.02,.34,abs(sunny+.02)));
  if(b<0.&&low<0.){
   float t=-b-sqrt(RE*RE-near2);vec3 p=uPlan+dir*t,N=normalize(p+vec3(0.,RE+.5,0.));float g=dot(N,S),day=smoothstep(-.10,.16,g);day=floor(day*5.+.5)/5.;float ember=1.-smoothstep(.03,.40,abs(g-.06));
   vec2 q=p.xz;vec4 m=texture(uAtlas,clamp((q+vec2(vn(q*.09)-.5,vn(q*.09+9.)-.5)*5.+1300.)/2600.,.001,.999));int k=int(m.r*255./30.+.5);bool sea=k==0;float wide=vn(q*.011),fine=vn(q*.07);
   if(sea){float z=m.g;c=z>.86?vec3(.55,.82,.78):z>.80?vec3(.27,.66,.70):z>.70?vec3(.17,.50,.63):z+.12*wide>.40?vec3(.14,.40,.57):vec3(.115,.315,.50);if(z<.7&&vn(q*vec2(.012,.03)+time*.01)>.66)c*=1.10;}
   else{c=uGround[k-1];if(k>=5){float e=fb(q*.0085),f=fb(q*.0085+vec2(.09,.06));c*=fine>.62?1.06:fine<.32?.90:1.;if(e>.50)c=mix(c,vec3(.62,.60,.52),.75);c*=f>e+.018?.78:f<e-.025?1.12:1.;if(e>.63)c=vec3(.93,.95,.96)*(f>e+.01?.84:1.);if(abs(vn(q*.0065+11.)-.5)<.010&&e<.5)c=vec3(.25,.52,.64);}else c*=fine>.62?1.07:fine<.34?.90:1.;}
   float gloss=max(dot(reflect(dir,N),S),0.);gloss=pow(gloss,26.);if(sea&&day>.1){if(gloss>.75)c=mix(c,vec3(1.,.95,.78),.85);else if(gloss>.40)c=mix(c,mix(vec3(.80,.90,.88),vec3(1.,.74,.46),ember),.55);else if(gloss>.16&&fine>.42)c=mix(c,mix(vec3(.42,.68,.76),vec3(.90,.56,.48),ember),.45);}
   float shade=step(edge,deck(q+S.xz*46.));c*=1.-.24*shade*day;
   vec3 dim=c*vec3(.16,.26,.44)+vec3(.012,.028,.075);c=mix(dim,c*mix(vec3(1.),vec3(1.22,.86,.70),ember*.8),day);
   if(!sea&&day<.7){vec2 cell=floor(q/6.),u=abs(q/6.-cell-.5);float town=m.b*step(.5,vn(cell*.21))+.55*step(abs(vn(q*.0062+40.)-.5),.012)+.4*step(abs(vn(q*.0055+70.)-.5),.010);if(h(cell)<town*.75&&max(u.x,u.y)<.34)c=mix(c,h(cell+3.)>.25?vec3(1.,.78,.38):vec3(1.,.93,.74),1.-day);}
   float r=length(q-uBlaze.xz);c+=uHot*uBlaze.w*.5/(1.+pow(r/34.,2.4));
   float f=clamp((t-uFog.x)/(uFog.y-uFog.x),0.,1.);f=floor(f*f*9.+.5)/9.;c=mix(c,mix(vec3(.05,.09,.20),mix(vec3(.60,.82,.92),vec3(.98,.70,.55),ember*.8),day),f*.80);
  }else{
   // Thin air in flat steps, then black, stars, sun and moon. Lower down the air is still thick.
   float a=b<0.?low/mix(230.,120.,uAlt):9.;vec3 void1=mix(mix(vec3(.06,.10,.22),vec3(.13,.30,.56),lit),vec3(.035,.055,.12),smoothstep(.0,.55,uAlt));c=void1;
   vec2 way=vec2(atan(dir.x,-dir.z),asin(clamp(dir.y,-1.,1.))),one=vec2(px/max(.3,cos(way.y)),px);
   if(uAlt>.25)for(int i=0;i<2;i++){float z=i==0?15.:31.;vec2 cell=floor(way*z),e=abs(way*z-cell-vec2(h(cell+float(i)*50.),h(cell+9.))*.8-.1)/z/one;float m=h(cell+21.);bool big=m>.972&&i==0;if(m>(i==0?.42:.60)-.25*vn(way*3.+4.)+(1.-uAlt)*.3&&(max(e.x,e.y)<.5||big&&e.x+e.y<1.5&&min(e.x,e.y)<.5))c=big?vec3(.96,.97,.92):m>.8?vec3(.757,.867,.894):vec3(.40,.48,.66);}
   float su=acos(clamp(dot(dir,S),-1.,1.));if(su<.040)c=vec3(1.,.98,.86);else if(su<.058)c=vec3(1.,.88,.58);else if(su<.082)c=mix(c,vec3(.95,.70,.42),.55);else if(su<.115)c=mix(c,vec3(.60,.50,.50),.35);
   vec3 M=normalize(uMoon);float mo=acos(clamp(dot(dir,M),-1.,1.));if(mo<.036){float pit=vn(way*90.);c=pit>.62?vec3(.80,.80,.76):vec3(.95,.94,.86);}
   // Northern lights stand on the air at night
   if(lit<.4&&a>.7&&a<5.2){float sway=vn(vec2(way.x*7.+time*.03,3.)),top=1.4+3.2*sway*vn(vec2(way.x*2.+time*.012,8.)),ray=vn(vec2(way.x*70.,time*.12));if(sway>.42&&a<top){float v=(a-.7)/(top-.7);c=mix(c,v<.30?vec3(.36,.90,.62):v<.62?vec3(.20,.62,.55):vec3(.30,.32,.60),(1.-lit*2.5)*(.30+.45*step(.45,ray))*(1.-v*.6));}}
   if(a<1.){float w=a<.10?0.:a<.26?1.:a<.48?2.:a<.74?3.:4.;vec3 sky1=w<.5?vec3(.82,.94,.97):w<1.5?vec3(.52,.79,.92):w<2.5?vec3(.27,.55,.81):w<3.5?vec3(.15,.32,.60):vec3(.08,.16,.36),fire=w<.5?vec3(1.,.90,.62):w<1.5?vec3(1.,.66,.40):w<2.5?vec3(.86,.42,.45):w<3.5?vec3(.42,.28,.52):vec3(.16,.16,.36),dark=w<.5?vec3(.16,.34,.42):w<1.5?vec3(.09,.19,.32):vec3(.045,.08,.17);
    vec3 band=mix(mix(c,dark,w<2.5?1.:.6),mix(sky1,fire,red),lit);c=w>2.5?mix(band,void1,(1.-uAlt)*.4*step(.0,1.-uAlt)):band;}
  }}
 // Cloud tops between here and there
 float over=RE+118.;if(b<0.&&near2<RE*RE+2.*RE*18.){float t=-b-sqrt(over*over-near2);if(t<dist&&t>0.){vec3 p=uPlan+dir*t,N=normalize(p+vec3(0.,RE,0.));vec2 q=p.xz;float f=deck(q);
  if(f>edge){float g=dot(N,S),day=floor(smoothstep(-.12,.16,g)*5.+.5)/5.,ember=1.-smoothstep(.03,.42,abs(g-.06)),slope=f-deck(q+S.xz*34.);
   vec3 k=slope>.035?vec3(1.,.99,.95):slope>-.02?vec3(.90,.94,.95):slope>-.07?vec3(.74,.83,.89):vec3(.60,.72,.83);if(f<edge+.022)k=mix(c,k,.6);
   k=mix(k*vec3(.17,.24,.40)+vec3(.02,.03,.06),k*mix(vec3(1.),slope>-.02?vec3(1.05,.80,.66):vec3(.90,.66,.76),ember*.85),day);
   if(uStorm>.2&&uFlash>.05){float z=length(q-vec2(60.*sin(time*7.),40.*cos(time*5.)));k=mix(k,vec3(.90,.94,1.),uFlash*(1.-smoothstep(40.,240.,z)));}
   float hz=clamp((t-uFog.x)/(uFog.y-uFog.x),0.,1.);hz=floor(hz*hz*9.+.5)/9.;k=mix(k,mix(vec3(.05,.09,.20),mix(vec3(.66,.85,.93),vec3(.98,.72,.58),ember*.8),day),hz*.72);c=k;}}}
 return c;}
// The way up and down leads through banks of cloud, drawn as rows of round heads
float heads(float x,float w,float seed){float cell=floor(x/w),a=0.;for(float i=-1.;i<2.;i++){float c=cell+i,r=w*(.62+.34*h(vec2(c,seed))),u=x-(c+.5+.5*(h(vec2(c,seed+4.))-.5))*w;a=max(a,sqrt(max(0.,r*r-u*u)));}return a;}
float puffy(float x,float s){return heads(x,.24,s)*.62+heads(x*1.7+s,.13,s+7.)*.55+heads(x*3.1+s,.07,s+13.)*.4;}
vec3 curtain(vec2 uv,vec3 c){
 float asp=dims.x/dims.y,x=floor(uv.x*dims.x)/dims.x*asp,y=uSink>.5?1.-uv.y:uv.y;y=floor(y*dims.y)/dims.y;
 float lead=1.30-uVeil*1.62,tail=1.30-(uVeil-1.)*1.62+.30;
 vec3 A=mix(vec3(.40,.47,.62),mix(vec3(1.,.99,.95),vec3(1.,.86,.70),uDusk),uDay),B=mix(vec3(.28,.36,.55),mix(vec3(.86,.92,.95),vec3(.93,.68,.62),uDusk),uDay),D=mix(vec3(.19,.26,.45),mix(vec3(.70,.82,.90),vec3(.70,.52,.62),uDusk),uDay),E=mix(vec3(.12,.18,.34),mix(vec3(.54,.69,.83),vec3(.50,.42,.58),uDusk),uDay);
 for(int i=0;i<10;i++){float z=float(i),row=lead+z*.17,k=z*.37;if(row>tail+.3)break;float e=row-puffy(x+k+uVeil*(mod(z,2.)<.5?.10:-.14),z);if(y>e&&y<tail+.2-puffy(x+3.,31.)){float depth=y-e;vec3 body=mod(z,3.)<.5?B:mod(z,3.)<1.5?D:E;c=depth<.030?A:depth<.075?mix(A,body,.55):body;}}
 return c;}
vec3 sky(vec2 uv){
 vec2 n=uv*2.-1.,way,one;float el,az,px=2.2/dims.y;
 // Bands and clouds are read down the middle of the picture, so they lie level. Stars, sun and moon keep their true place.
 if(uPersp>.5){vec3 d=normalize(fwd+rgt*n.x*tang.x+upw*n.y*tang.y),m=normalize(fwd+upw*n.y*tang.y);el=asin(clamp(m.y,-1.,1.));az=atan(fwd.x,-fwd.z)+atan(n.x*tang.x);way=vec2(atan(d.x,-d.z),asin(clamp(d.y,-1.,1.)));one=vec2(1./max(.3,cos(way.y)),1.)*2.*tang.y/dims.y;}
 else{el=mix(-.12,.98,uv.y);az=uv.x*1.15*dims.x/dims.y*.8+turn;way=vec2(az,el);one=vec2(.92,1.1)/dims.y;}
 int k=int(clamp(el*7.2+.35,0.,6.));
 vec3 day=DAY[k];float g=dot(day,vec3(.33));day=mix(day,vec3(g)*vec3(.93,.98,1.02)*.97,uCloud*uCloud*.85);
 vec3 c=mix(NIGHT[k],mix(day,DUSK[k],uDusk*(1.-uCloud*.5)),uDay);
 float lit=1.-float(k)/5.;if(k<5)c+=vec3(.46,.20,.16)*floor(min(uBlaze.w,3.)*2.+.5)*.05*(1.-uDay)*lit*lit; // the flame lifts the low bands, one flat step each
 vec2 at=vec2(az,el);
 // One pixel each, a handful larger, thinner towards the horizon and gathered in loose fields
 if(stars>.02&&way.y>.03){vec2 cell=floor(way*17.),o=vec2(h(cell),h(cell+9.))*.8+.1,e=abs(way*17.-cell-o)/17./one;float m=h(cell+21.),q=h(floor(cell/3.)+5.),s=(m-mix(.98,.60,smoothstep(.04,.80,way.y))-.22*(.5-q))*8.;
  bool big=m>.975;if(s>1.-stars&&(max(e.x,e.y)<.5||big&&e.x+e.y<1.5&&min(e.x,e.y)<.5))c=big?vec3(.93,.95,.90):sin(time*1.3+m*90.)>.92?c:s>1.8?vec3(.757,.867,.894):vec3(.54,.61,.77);}
 vec2 sd=uPersp>.5?vec2((mod(way.x-atan(uSun.x,-uSun.z)+3.1416,6.2832)-3.1416)*cos(way.y),way.y-asin(uSun.y)):(uv-sunAt)*vec2(dims.x/dims.y,1.)*.95;
 float L=length(floor(sd/px+.5)*px);if(uCloud<.93&&uDay>.05&&uSun.y>-.12){if(L<.062)c=mix(vec3(1.,.96,.80),vec3(1.,.80,.50),uDusk);else if(L<.088)c=mix(c,mix(vec3(1.,.97,.86),vec3(1.,.77,.52),uDusk),.45);}
 vec2 md=uPersp>.5?vec2((mod(way.x-atan(uMoon.x,-uMoon.z)+3.1416,6.2832)-3.1416)*cos(way.y),way.y-asin(uMoon.y)):(uv-moonAt)*vec2(dims.x/dims.y,1.)*.95;
 md=floor(md/px+.5)*px;if(uDay<.6&&uCloud<.93&&uMoon.y>-.1&&length(md)<.047){c=length(md-vec2(phase,.012))<.043?mix(c,vec3(.36,.44,.60),.5):vec3(.96,.95,.86);if(length(md+vec2(.012,-.008))<.011)c*=.93;}
 vec4 q=cloud(at,px);if(q.a>0.){vec3 hi=mix(vec3(.60,.68,.84)*.62,mix(vec3(1.,.985,.94),vec3(1.,.83,.68),uDusk),uDay),lo=mix(vec3(.26,.34,.52),mix(vec3(.84,.90,.92),vec3(.86,.60,.62),uDusk),uDay);vec3 z=q.y>.9?hi:lo;z=mix(z,vec3(dot(z,vec3(.33)))*.93,uCloud*uCloud*.7);c=mix(c,z,.92);}
 c*=1.-.32*uGloom*uDay;
 if(meteor>.5){float st=mod(time,1.9);vec2 ds=uv-vec2(.15+.6*h(vec2(floor(time/1.9),4.))+st*.35,.96-st*.22);if(st<.7&&abs(ds.y+ds.x*.55)<px*.8&&ds.x<0.&&ds.x>-.09)c=vec3(1.,.97,.85);}
 
 return c+flash*.5;}
void main(){
 ivec2 p=clamp(ivec2(uvp*dims),ivec2(0),ivec2(dims)-1);vec2 uv=(vec2(p)+.5)/dims;float d=far(p);
 if(heat>.3&&abs(uv.x-.5)<.4)p.x+=int(heat*scale*sin(time*11.+uv.y*68.)*1.1*step(d,1200.));
 vec3 c;vec4 s=texelFetch(src,p,0);
 if(uHigh>.5&&d>=1230.){c=planet(uv,1e6,vec3(0.));if(s.a>.01)c=mix(c,sqrt(s.rgb/s.a),s.a);}
 else if(d>=(uPersp>.5?1230.:1200.)){c=sky(uv);if(s.a>.01)c=mix(c,sqrt(s.rgb/s.a),s.a);}
 else{
  c=max(vec3(0.),1.055*pow(max(s.rgb,vec3(0.)),vec3(.4166667))-.055);
  if(raw<.5){float edge=0.;for(int k=0;k<4;k++){ivec2 o=k==0?ivec2(1,0):k==1?ivec2(0,-1):k==2?ivec2(0,1):ivec2(-1,0);float e=far(p+o)-d;edge=max(edge,smoothstep(uPersp>.5?max(.17,d*.028):1.38,uPersp>.5?max(.39,d*.074):3.7,e)*(k<2?1.:.56));}
   if(s.a<.6)edge=0.; // no ink on a cloud
   edge*=1.-.96*smoothstep(uFog.x,uFog.y,d);
   c=mix(c,c*vec3(.4,.44,.52)+vec3(.025,.035,.05),edge*.74);}
 }
 if(uHigh>.5&&d>150.&&d<1230.)c=planet(uv,d,c);
 vec2 f=floor(vec2(p)/scale);
 if(uRain*(1.-uHigh)>.03){for(int i=0;i<2;i++){float z=float(i),l=15.+z*9.;vec2 r=vec2(floor(f.x+f.y*slant*(1.+z*.3)),f.y+floor(time*(210.+z*90.)));float a=h(vec2(r.x,z)),k=floor((r.y+a*97.)/(l*5.));if(h(vec2(r.x,k+z*31.))<uRain*(.21-z*.07)&&mod(r.y+a*97.,l*5.)<l*.55)c=mix(c,mix(vec3(.45,.55,.72),vec3(.86,.93,.96),uDay),.46);}}
 if(flakes*(1.-uHigh)>.03){for(int i=0;i<3;i++){float z=float(i),g=17.+z*6.;vec2 r=f+vec2(floor(time*(slant*26.+4.*sin(z*2.)))*(1.+z*.4),floor(time*(16.+z*11.)));r.x+=floor(3.*sin(r.y*.05+z));vec2 q=floor(r/g);float a=h(q+z*7.);vec2 o=floor(vec2(h(q+1.),h(q+2.))*(g-3.));vec2 e=r-q*g-o;float w=1.+step(1.5,z);if(a<flakes*.72&&e.x>=0.&&e.y>=0.&&e.x<w&&e.y<w)c=mix(c,mix(vec3(.62,.70,.86),vec3(1.),uDay),.9);}}
 if(uVeil>0.)c=curtain(uvp,c);
 if(raw<.5){ivec3 v=ivec3(round(clamp(c,0.,1.)*31.));c=texelFetch(lookup,ivec2(v.x+v.y*32,v.z),0).rgb;}
 outColor=vec4(c,1.);
}`})
const postScene=new T.Scene(),screenCam=new T.OrthographicCamera(-1,1,1,-1,0,1),lens=post.uniforms;postScene.add(new T.Mesh(new T.PlaneGeometry(2,2),post))

// ---- Cameras
const CAMS=['Isometric','Flame trench','Viewing stands','Follow the booster','Ride along','Mission control','Top of the tower','From the beach','From the lighthouse','Patrol boat','Drone','Edge of space','Rocket hall','Free camera'],FREE=13,HALL=12
const roam=new V(),free=new V(-29,14,34);let camID=0,az=.43,el=.57,zoom=1,anchor=null,view=cam,boxW=1,boxH=1,aspect=1
const eye=new V(),look=new V()
function aim(s,A){
 const b=A[0],v=A[8],t=s.t,still=pref.motion,inside=roaming()&&pref.ext;view=camID?persp:cam
 if(!camID){
  const span=Math.max(inside?158:146,(inside?104:97)*aspect)/zoom,h=span/aspect
  if(anchor){const q=anchor();if(q){roam.x+=(q.x-roam.x)*.12;roam.z+=(q.z-roam.z)*.12;roam.y+=((q.y||0)-roam.y)*.12}else anchor=null}
  let jolt=0;const since=s.t-s.fired;if(!still&&since>.4&&since<6&&!paused)jolt=Math.round(sin(since*47)*(1.6-since*.25))*span/lens.dims.value.x
  Object.assign(cam,{left:-span/2+jolt,right:span/2+jolt,top:h/2,bottom:-h/2,near:-160,far:1250})
  look.set(roam.x,(inside?3:-4.6)+roam.y,roam.z);eye.set(180*sin(az)*cos(el),180*sin(el),180*cos(az)*cos(el)).add(look)
  cam.position.copy(eye);cam.lookAt(look);cam.updateProjectionMatrix()
 }else{
  let fov=58;const up=s.launch?b.y:0,theta=still?.6:t*.03
  look.set(29,12,0)
  if(camID===1){eye.set(65,20,1.6);look.set(b.x,13.4+up*.92,b.z);fov=64}
  else if(camID===2){eye.set(12.2,4.4,16.4);look.set(b.x,13+up*.92,b.z)}
  else if(camID===3){const lift=cl(b.y/90);eye.set(b.x+20,b.y+mix(15,26,lift),b.z+37);look.set(b.x-6*lift,b.y+mix(12,9,lift),b.z);fov=mix(58,54,lift)}
  else if(camID===4){
   // Beside the rocket all the way, with the whole of it in the picture. After the split it stays with the upper stage.
   const g=guest();if(g.u>SPLIT&&(s.launch||high)){const c=stageAt(g.u-SPLIT,g.crew),k=ease((g.u-SPLIT)/3),far=mix(44,25,k),A=.62+.1*k,E=mix(.34,.62,k);eye.set(c.x+far*sin(A)*cos(E),c.y+far*sin(E),c.z+far*cos(A)*cos(E));look.set(mix(c.x,b.x,.16*k)-3*k,mix(c.y-10*(1-k),b.y+10,.14*k),mix(c.z,b.z,.1*k));fov=mix(50,58,k)
    // Then on to the station, which comes into the picture as the camera draws back
    const on=ease((g.u-SPLIT-4.4)/6.4);if(on>0){spaceView3(still);eye.lerp(spaceEye,on);look.lerp(spaceLook,on);fov=mix(fov,57,on)}}
   else{const lift=cl(b.y/110),A=.62+(still?0:.12*sin(t*.12)),E=mix(.10,.36,lift),far=mix(48,60,lift),x=b.x-sin(b.a)*14,y=b.y+cos(b.a)*14;eye.set(x+far*sin(A)*cos(E),y+far*sin(E),b.z+far*cos(A)*cos(E));look.set(x+4*lift,y,b.z);fov=52}
  }
  else if(camID===5){eye.set(-22.6,8.8,24.6);look.set(-7.2,2.3,17.2);fov=54}
  else if(camID===HALL){eye.set(-31,10.4,20.6);look.set(-39,2.2,-2.6);fov=54}
  else if(camID===6){eye.set(22.6,29.2,3.4);look.set(30,14+up,-.6)}
  else if(camID===7){eye.set(-22,2.95,coast.spitLine(-22)-1);look.set(b.x*.7,11.5+up*.8,b.z);fov=54}
  else if(camID===8){eye.set(coast.LT.x-2,16,coast.LT.z+3.4);look.set(b.x,11+up*.8,b.z);fov=52}
  else if(camID===9){eye.set(v.x-4,v.y+6.4,v.z+9);look.set(b.x*.8,11+up*.9,b.z)}
  else if(camID===SPACE){
   // A slow turn round the station, with the planet low in the picture
   spaceView3(still);eye.copy(spaceEye);look.copy(spaceLook);fov=57
  }
  else if(camID===10){eye.set(74*sin(theta),50+5*sin(theta*2),74*cos(theta));look.set(4,4,0)}
  else{eye.copy(free);look.set(free.x-sin(az),free.y-Math.tan(el),free.z-cos(az))}
  // Dragging swings these views a little way round what they look at
  if(swings(camID)&&camID!==SPACE){const dx=eye.x-look.x,dz=eye.z-look.z,far=Math.hypot(dx,dz),a=Math.atan2(dx,dz)+turnA,up=cl(Math.atan2(eye.y-look.y,far)+turnB,-.2,1.3),r=Math.hypot(far,eye.y-look.y);look.x-=cos(a)*shiftX*.4;look.z+=sin(a)*shiftX*.4;look.y+=shiftY*.4;eye.set(look.x+r*sin(a)*cos(up),look.y+r*sin(up),look.z+r*cos(a)*cos(up))}
  const since=t-s.fired;if(!still&&!paused&&since>0&&since<(camID===4?16:9)&&camID!==FREE&&!high){const k=camID===4?.17:.12*Math.exp(-since*.3)*(camID===1||camID===6?1:.5);eye.y+=k*sin(t*61);eye.x+=k*.6*sin(t*47)}
  persp.position.copy(eye);persp.aspect=aspect;persp.fov=cl(fov/zoom,12,92);persp.lookAt(look);persp.updateProjectionMatrix()
 }
 view.updateMatrixWorld()
}
let buffer
function size(){
 const box=$('scene'),d=Math.min(devicePixelRatio||1,1.75);if(!box.clientWidth||!box.clientHeight)return
 const {w,h,s}=artFit(box,canvas,pref.raw),rw=pref.raw?Math.round(box.clientWidth*d):w,rh=pref.raw?Math.round(box.clientHeight*d):h
 renderer.setPixelRatio(1);renderer.setSize(rw,rh,false)
 buffer?.dispose();buffer=new T.WebGLRenderTarget(rw,rh,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthTexture:new T.DepthTexture(rw,rh,T.UnsignedIntType),samples:pref.raw?4:0})
 lens.src.value=buffer.texture;lens.depthMap.value=buffer.depthTexture;lens.dims.value.set(rw,rh);lens.scale.value=pref.raw?Math.max(1,rw/w):1;lens.raw.value=+pref.raw
 const r=canvas.getBoundingClientRect();boxW=r.width||box.clientWidth;boxH=r.height||box.clientHeight;aspect=rw/rh
}

// ---- One frame
let leap=true
const world={sea:0,wx:0,wz:0},tints=[new T.Color('#e2efff'),new T.Color('#ffe2c4'),new T.Color('#8496dc'),new T.Color('#fff2d6'),new T.Color('#ff9a55'),new T.Color('#b4c2f6')],hazes=[new T.Color('#b9dde6'),new T.Color('#f0b08e'),new T.Color('#2c3c60'),new T.Color('#c6d0cf')]
const smokes=[['#fffdf4','#c9d7df','#8299b4'],['#ffdcb0','#eba183','#8f7396'],['#8b9dc2','#5a6e98','#364872']].map(a=>a.map(c=>new T.Color(c)))
// Lamps that throw a path on the water: the pier, the causeway, the lighthouse, the shore, the boats
const lampSpots=[[-41,-48,'#ffb04a',26],[-37,-52,'#5fe0cc',20],[-56,-49,'#ffc75e',15],[-60,-14,'#ffb04a',16],[-74,-14,'#ffb04a',16],[-88,-14,'#ffb04a',14],[49,-57,'#ffd88a',22],[46,22,'#fff0c0',30],[34,29,'#ffc75e',22],[-25,29,'#ffc75e',18],[-6,48,'#ff6a4a',20],[-44,29,'#5fe0a0',16]].map(([x,z,c,l])=>{const q=new T.Color(c).convertLinearToSRGB();return [x,z,q,l]})
function lampPaths(){
 for(let i=0;i<14;i++){const e=AIR.uLampAt.value[i],c=AIR.uLampIn.value[i];if(i<12){const [x,z,q,l]=lampSpots[i];e.set(x,z,s.ev===15?0:l,0);c.set(q.r,q.g,q.b)}else{const o=coast.boats[i===12?0:4];e.set(o.x,o.z,o.visible?14:0,0);c.set(1,.93,.72)}}}
let shadowAt=-1,lastDraw=0,rough=0
function draw(){
 s.t+=lag;s.age+=lag;const A=poses(s);poses0=A[0];openRoom();aim(s,A)
 const t=s.t,still=pref.motion,day=s.light,sun=s.sun,inside=roaming()&&pref.ext,th=s.arc,dusk=cl(1-abs(sun-.06)*2.7)*cl(day*4),cloud=s.cloud,flash=still?0:cl(1-(t-s.flash)/.39)*(.71+.28*cos(t*58)),wind=rad(s.dir)
 const b=A[0],alt=Math.max(0,b.y-2),rise=still?cl(s.age/2.5):cl(s.age*3.5),power=(s.p===10?rise*(s.static?.7:1):s.p===11&&s.plus<17?.8:s.p===13?.45*cl(s.age*2):s.heat>.5&&s.p===14?.06:0)/(1+(alt/52)**2)*(still?1:.94+.06*sin(t*41))
 const a=AIR,dt0=cl(t-lastDraw,0,3);let dt=dt0;lastDraw=t;if(leap)dt=3
 a.uT.value=still?0:t;a.uSea.value=seaLevel(s);a.uGust.value=cl((s.wind-7)/24);a.uDay.value=day;a.uDusk.value=dusk;a.uCloud.value=cl((cloud-.3)/.65);a.uRain.value=s.rain*(1-s.flakes);a.uIce.value=cl((s.snow-.35)*1.6);a.uClip.value=inside?0:1;a.uPersp.value=camID?1:0;a.uFlash.value=flash;const gloom=cl(s.rain*.62+(s.weather===6?.4*s.front:0));a.uGloom.value=gloom;a.uMist.value=cl((s.fog-.42)*2.4);a.uPower.value=s.ev===15?.05:1;a.uEve.value=s.p<10||s.p>14?1:s.launch?.35:.6;lampPaths()
 {const goal=s.weather===6?cl(s.front*1.5):0;rough=leap?goal:rough+cl(goal-rough,-dt*.10,dt*.14)}a.uStorm.value=rough;
 a.uShade.value=cl(1-abs(cloud-.42)*3)*day;a.uWind.value.set(-sin(wind),cos(wind));if(!still)a.uDrift.value.addScaledVector(a.uWind.value,-dt*.02)
 {const lean=.34*cl((s.wind-13)/16)+.16*rough;a.uBend.value.copy(a.uWind.value).multiplyScalar(lean)}
 a.uSun.value.set(cos(th),Math.max(.05,sin(th))*1.05,.62*sin(th)+.34+.62*dusk).normalize();const mo=th+PI;a.uMoon.value.set(cos(mo)*.8,Math.max(.08,sin(mo)),.55).normalize()
 // In the isometric view the glitter runs straight down the picture, elsewhere towards the light itself
 a.uEye.value.copy(camID?eye:look);const dir=camID?Math.atan2(look.x-eye.x,look.z-eye.z):az;a.uSide.value.set(cos(dir),-sin(dir))
 if(camID){a.uSunWay.value.set(a.uSun.value.x,a.uSun.value.z).normalize();a.uMoonWay.value.set(a.uMoon.value.x,a.uMoon.value.z).normalize()}else{const way=day>.2&&s.h>12?12:30;a.uEye.value.x+=way*cos(az);a.uEye.value.z-=way*sin(az);a.uSunWay.value.set(sin(az),cos(az));a.uMoonWay.value.copy(a.uSunWay.value)}
 a.uBlaze.value.set(b.x,Math.max(2,b.y-3),b.z,power*(1.25+3.2*(1-day)))
 const since=t-s.fired,ring=since*coast.SPEED;a.uRing.value=!still&&!s.firedTest&&since>0&&ring<190?ring:-1
 // Light: the sun comes round from the sea, the moon takes over
 const k=cl(day*1.4-.2);sunLight(k,day,dusk,cloud,flash,sun)
 const near=camID?mix(70,16,s.fog):mix(205,140,s.fog),end=camID?mix(520,130,s.fog):mix(470,330,s.fog)
 scene.fog.near=near;scene.fog.far=end;scene.fog.color.copy(hazes[2]).lerp(hazes[0],day).lerp(hazes[1],dusk*.75).lerp(hazes[3],Math.max(cloud*.55,s.fog*.9)*day);scene.fog.color.multiplyScalar(1-.45*gloom*day);if(high){scene.fog.near=480;scene.fog.far=1500;scene.fog.color.copy(hazes[2]).lerp(hazes[0],day).lerp(hazes[1],dusk*.5)}a.uHigh.value=+high;a.uHaze.value.copy(scene.fog.color);a.uFog.value.set(scene.fog.near,scene.fog.far)
 for(const [i,key] of ['uLit','uMid','uLow'].entries())smokeMat.uniforms[key].value.copy(smokes[2][i]).lerp(smokes[0][i],day).lerp(smokes[1][i],dusk*.85).multiplyScalar((1-.22*cloud*day)*(1-.3*gloom*day))
 if(turfSeason!==s.season)reseed(s.season);populate(s,A,inside);smoke(s,t);const real=!paintedOnly();base.visible=real;coast.life.visible=real;whiten(s.season===3?Math.max(.7,s.snow):s.snow,dt)
 const patrol=s.ev===11?t-s.intercept:-1
 Object.assign(world,{t,dayT:s.h*3600,sea:a.uSea.value,dark:1-day,dusk,season:s.season,snow:s.season===3?Math.max(.7,s.snow):s.snow,rain:s.rain,fog:s.fog,storm:rough>.5,rough,mist:a.uMist.value,gust:a.uGust.value,wx:-sin(wind)*s.wind,wz:cos(wind)*s.wind,launch:since>=0&&since<90&&!s.firedTest?since:-1,landed:t-s.landing<20?t-s.landing:-1,keep:s.p>=7&&s.p<=13||t<s.clearTill?1:0,stray:patrol>=0&&patrol<24?patrol:-1,birdsOnPad:s.ev===2?EVENTLEN[2]-s.left:-1,birdsLeft:s.left,queue:s.ev===20,cut:s.ev===15,still,extended:inside,jump:leap});leap=false
 coast.update(world);if(!real)coast.land.visible=false
 if(high)drawStation(t,A);else if(t>4)chartMore(6)
 trueSun.set(cos(th),sin(th)*1.05,.62*sin(th)+.34+.62*dusk).normalize()
 const u=lens,rise1=paintedOnly()?cl((b.y-96)/150):1;u.uVeil.value=veil;u.uSink.value=+veilDown;u.uTrue.value.copy(trueSun);u.uGround.value=landTones[s.season===3||s.snow>.45?3:s.season];u.uAlt.value=camID===4&&s.plus>19&&s.launch||camID===4&&s.p>=12?1:rise1;u.uPlan.value.copy(camID?eye:look);if(paintedOnly())u.uPlan.value.y=Math.max(eye.y,mix(190,470,u.uAlt.value));u.time.value=still?0:t;u.flakes.value=s.flakes>.3?s.flakes*cl(s.front*3):0;u.slant.value=cl(-(a.uWind.value.x*cos(az)-a.uWind.value.y*sin(az))*s.wind*.018,-.7,.7);u.stars.value=cl((.5-day)*2.4)*(1-cl((cloud-.35)*2));u.meteor.value=+(s.ev===24);u.flash.value=flash;u.turn.value=az+.35;u.phase.value=.09*cos((s.day+s.h/24)*PI/14)||.02;u.heat.value=still?0:s.p===10&&alt<30?.9:0
 u.sunAt.value.set(.16+.68*cl((s.h-5)/14),.64+.24*Math.max(0,sun));u.moonAt.value.set(.16+.68*cl(mod(s.h-17,24)/14),.84-.12*abs(mod(s.h-17,24)/7-1))
 if(camID){view.getWorldDirection(u.fwd.value);u.rgt.value.setFromMatrixColumn(view.matrixWorld,0);u.upw.value.setFromMatrixColumn(view.matrixWorld,1);const q=Math.tan(persp.fov*PI/360);u.tang.value.set(q*aspect,q)}
 // The shadow map is drawn ten times a second. Nothing on site moves fast enough to need more.
 const now=performance.now();if(now-shadowAt>100||shadowAt<0){shadowAt=now;renderer.shadowMap.needsUpdate=true}
 renderer.setRenderTarget(buffer);renderer.setClearColor(0,0);renderer.render(scene,view);renderer.setRenderTarget(null);renderer.render(postScene,screenCam);s.t-=lag;s.age-=lag;return A
}
function sunLight(k,day,dusk,cloud,flash,sunY){
 const a=AIR,d=day>.35?a.uSun.value:a.uMoon.value
 sun.position.set(d.x*90,Math.max(.36-.19*dusk,d.y)*90,d.z*90)
 sun.color.copy(tints[5]).lerp(tints[3],k).lerp(tints[4],dusk*.8);sun.intensity=(mix(1.15,3.1,k)+dusk*2.6)*(1-.62*cloud)*(1-.3*a.uGloom.value)*cl(.2+abs(day-.35)*7)+flash*.9
 skyLight.color.copy(tints[2]).lerp(tints[0],k).lerp(tints[1],dusk*.85);skyLight.groundColor.set('#3d4a78').lerp(tints[3],k*.55);skyLight.intensity=(mix(2.05,2.3,k)+cloud*.55*day)*(1-.4*a.uGloom.value*(.35+.65*day))+dusk*day*.5+flash*.9+a.uBlaze.value.w*(1-day)*.32
 const eve=s.p<10&&s.ev!==15?1.9:1;localLights.forEach((p,i)=>p.intensity=(1-day)*(s.ev===15?6:[96*eve,170*eve,roomOf()==='hall'?80:62,roomOf()==='mc'?120:40,36][i])+(day*(i===2&&roomOf()==='hall'?30:i===3&&roomOf()==='mc'?26:0)))
}
scene.fog=new T.Fog(0xffffff,100,400);renderer.shadowMap.autoUpdate=false

// ---- The edge of space. The station hangs over this same coast in this same scene, so a launch really climbs up to it.
// Cloud lies between the two places. Above it the flight cameras see only a painted planet; from the station the island
// itself is still the real one, with the painted planet around it.
const UP=new V(170,430,205),SPACE=11,SPLIT=17,DOCK=17.5,upYaw=.80
let high=false,veil=0,veilDown=false,after=0,goalHigh=false,riding=false,turnA=0,turnB=0,shiftX=0,shiftY=0
const planEye=new V(),craftMat=new T.MeshLambertMaterial({fog:false}),shineMat=new T.MeshBasicMaterial({fog:false}),paneMat=new T.MeshBasicMaterial({transparent:true,opacity:.24,depthWrite:false,fog:false})
const craftLayer=(n,m)=>{const q=layer(n,m,true,false);q.visible=false;q.castShadow=q.receiveShadow=false;return q}
const hull=craftLayer(1500,craftMat),craft=craftLayer(900,craftMat),beacons=craftLayer(460,shineMat),panes=craftLayer(90,paneMat),orbiters=[hull,craft,beacons,panes]
// The two flight cameras go above the cloud and come back under it with whatever they follow
const flightCam=i=>i===3||i===4
function wantHigh(i){
 if(i===SPACE)return true;if(!flightCam(i))return false
 const u=s.t-s.fired;if(!s.launch)return i===4&&(guest().crew||riding)&&u>SPLIT&&u<SPLIT+DOCK&&!s.firedTest
 return s.p<=11?s.f.alt>(s.titan?58:96):i===4||s.f.alt>168}
const swings=i=>i===SPACE||high&&flightCam(i)
// Once a flight camera has come as high as the station, the island below is the real one again
const paintedOnly=()=>high&&camID!==SPACE&&!(camID===4&&eye.y>UP.y+30)
const spaceEye=new V(),spaceLook=new V()
function spaceView3(still){const A=upYaw+(camID===SPACE?turnA+(still?0:.05*sin(s.t*.05)):0),E=.47+(camID===SPACE?turnB:0),far=72,x=camID===SPACE?shiftX:0,y=camID===SPACE?shiftY:0;spaceEye.set(UP.x+far*sin(A)*cos(E),UP.y+far*sin(E),UP.z+far*cos(A)*cos(E));spaceLook.set(UP.x-cos(A)*(5+x),UP.y-13+y,UP.z+sin(A)*(5+x))}

// ---- The planet as a small picture: what grows where for 1300 units each way, painted a few rows at a time after loading
const ATLAS=640,WIDE=1300,atlasBytes=new Uint8Array(ATLAS*ATLAS*4),atlas=new T.DataTexture(atlasBytes,ATLAS,ATLAS);let atlasRow=0
lens.uAtlas.value=atlas
function chartMore(rows){
 if(atlasRow>=ATLAS)return
 for(let end=Math.min(ATLAS,atlasRow+rows);atlasRow<end;atlasRow++)for(let i=0;i<ATLAS;i++){
  const g=coast.ground((i+.5)/ATLAS*WIDE*2-WIDE,(atlasRow+.5)/ATLAS*WIDE*2-WIDE),e=(atlasRow*ATLAS+i)*4,land=g.h>-.3||g.isle<1
  const deep=g.m;atlasBytes[e]=!land?0:g.isle<1?60:deep>150?180:deep>85?150:deep>40&&g.k<4&&g.h<9?60:g.k<2||g.k===9||g.k===11?30:g.k===5?90:g.k>5&&g.k<9?120:60
  atlasBytes[e+1]=cl((g.h+7)/7)*255;atlasBytes[e+2]=cl(1-Math.abs(g.m-14)/40)*255;atlasBytes[e+3]=255}
 atlas.needsUpdate=true
}
const landTones=[['#e3c795','#93bd62','#4f8a55','#b3c968','#6f9d58','#7f9a5c'],['#e6cc99','#82b056','#478248','#d8c670','#668f4e','#879455'],['#dbbf8c','#b09a50','#a8763c','#c79c55','#a07f45','#8f7a4c'],['#dfe4e4','#e9eff2','#7f9aa0','#f2f5f5','#d7e0e6','#ffffff']].map(a=>a.map(c=>{const q=parseInt(c.slice(1),16);return new V((q>>16)/255,(q>>8&255)/255,(q&255)/255)}))
const trueSun=new V()

// A round module out of three boxes, lying along x
const drum=(x,y,z,len,r,c,m)=>{B(x,y,z,len,r*2,r*1.16,c,0,0,0,m);B(x,y,z,len,r*1.16,r*2,c,0,0,0,m);B(x,y,z,len,r*1.7,r*1.7,c,0,0,0,m)}
function astro(x,y,z,ay,az,suit,skin,wave,m,ax=0,helmet=false){
 group(x,y,z,ay,az,()=>{
  B(0,0,0,.62,.86,.44,suit,0,0,0,m);B(0,.02,.24,.4,.2,.05,O,0,0,0,m);B(0,.70,0,.52,.5,.48,helmet?W:skin,0,0,0,m)
  if(helmet){B(0,.72,.22,.40,.30,.1,'#ffc24d',0,0,0,m);B(0,.1,-.36,.7,.96,.34,W,0,0,0,m);B(0,-.2,-.55,.5,.3,.1,G,0,0,0,m)}else B(0,.97,-.03,.54,.16,.5,N,0,0,0,m)
  for(const k of [-1,1]){B(k*.44,.12+.18*wave,.18,.2,.62,.22,suit,0,k*(.35+.8*wave),-.5,m);B(k*.2,-.72,.08,.24,.72,.28,helmet?suit:N,0,k*.12,.35,m)}
 },ax)
}
// Everything on the station that never moves
let built=false
function buildStation(){
 built=true;const m=hull
 group(UP.x,UP.y,UP.z,upYaw-.30,0,()=>{
  // The lab: one long module with its near side cut open
  B(1,3.05,0,14.4,.5,5.4,W,0,0,0,m);B(1,-2.95,0,14.4,.5,5.4,L,0,0,0,m);B(1,0,-2.55,14.4,5.6,.4,I,0,0,0,m)
  for(const x of [-6.3,8.3]){B(x,.05,0,.5,6.6,5.6,N,0,0,0,m);B(x,.05,2.7,.62,6.7,.3,O,0,0,0,m)}B(1,3.2,2.7,14.4,.34,.34,O,0,0,0,m);B(1,-3.1,2.7,14.4,.34,.34,O,0,0,0,m)
  B(1,3.42,0,13.4,.3,3.4,I,0,0,0,m);for(let i=0;i<5;i++)B(-4+i*2.5,3.62,.2,1.5,.16,2.2,i%2?L:C,0,0,0,m)
  B(1,-2.62,0,13.8,.12,4.7,'#5b7f95',0,0,0,m);for(let i=0;i<7;i++)B(-5+i*2,-2.54,0,.08,.04,4.6,'#486a80',0,0,0,m)
  // Racks along the back: stores, a bench with screens, the plants
  for(let i=0;i<4;i++){B(-5.1+i*1.5,.3,-2,1.36,4.6,.6,i%2?'#d5dde0':'#e6e1cf',0,0,0,m);for(let j=0;j<4;j++)B(-5.1+i*1.5,-1.4+j*1.15,-1.66,1.1,.86,.1,[U,'#c9d4d8',A,blue][(i*3+j)%4],0,0,0,m)}
  B(2.6,-.65,-1.55,3.4,.16,1.5,'#d8b98a',0,0,0,m);for(const x of [1.1,4.1])B(x,-1.6,-1.6,.16,1.9,1.2,G,0,0,0,m)
  for(let i=0;i<3;i++)B(1.5+i*1.1,.02,-1.8,.94,.74,.1,K,0,0,0,m)
  for(let j=0;j<3;j++){B(6.4,-1.5+j*1.55,-1.6,2.8,.14,1.4,W,0,0,0,m);for(let i=0;i<5;i++){B(5.3+i*.55,-1.2+j*1.55,-1.5,.36,.5+.2*((i+j)%3),.36,(i+j)%3?F:P,0,0,0,m);B(5.3+i*.55,-1.42+j*1.55,-1.5,.42,.18,.42,'#8a5a3c',0,0,0,m)}}
  B(-1.6,-2.3,.9,2.2,.22,1.2,N,0,0,0,m);B(-2.6,-1.4,.9,.14,1.7,1.1,G,0,0,0,m);B(-2.5,-.5,.9,.4,.16,1.2,O,0,0,0,m) // the running machine
  // Homes, the node and the window underneath
  drum(-10.4,0,0,7.6,2.7,I,m);for(const x of [-13,-10.4,-7.8])drum(x,0,0,.4,2.86,x===-10.4?O:N,m);for(let i=0;i<4;i++)B(-12.2+i*1.2,.9,2.72,.6,.6,.1,K,0,0,0,m)
  drum(12.6,0,0,7.4,2.4,W,m);for(const x of [9.4,12.6,16])drum(x,0,0,.36,2.56,x===12.6?blue:N,m);for(let i=0;i<3;i++)B(11+i*1.5,.7,2.42,.7,.7,.1,K,0,0,0,m)
  B(-10.4,-3.4,0,3.4,1.3,3.4,L,0,0,0,m);B(-10.4,-4.2,0,2.6,.5,2.6,N,0,0,0,m)
  drum(-15,0,0,2.2,1.5,L,m);drum(-16.2,0,0,.3,1.7,N,m);B(12.8,3.2,0,1.6,1.8,1.6,L,0,0,0,m);B(12.8,4.2,0,2,.3,2,N,0,0,0,m)
  // The long truss with radiators
  B(0,6.6,-1,55,.34,.34,L,0,0,0,m);B(0,8.2,-1,55,.34,.34,L,0,0,0,m);B(0,7.4,-2.4,55,.34,.34,C,0,0,0,m)
  for(let i=0;i<27;i++){const x=-26+i*2;B(x,7.4,-1,.2,1.9,.2,C,0,i%2?.8:-.8,0,m);B(x,7.4,-1.7,.18,.18,1.6,G,0,0,0,m)}
  for(const x of [-4,5])B(x,5,-1,.9,3.4,.9,N,0,0,0,m)
  for(const x of [-7.5,8.5])for(let i=0;i<3;i++){B(x+(i-1)*1.7,7.4,-7.6,1.5,.12,9.6,W,0,0,0,m);B(x+(i-1)*1.7,7.48,-7.6,.1,.06,9.4,L,0,0,0,m)}
  for(const x of [-26,-14.5,14.5,26])B(x,7.4,-1,1.5,2.2,1.5,O,0,0,0,m)
 });m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
}
// Where the last flight went: a capsule comes to the port and stays until its crew is due to fly again. Anything else is let go nearby.
const carried=()=>{if(s.p>=10&&!s.static&&!s.wasTest)return s.payload;for(let i=0;i<s.past.length;i++)if(s.past[i][3]!=='Static fire')return s.past[i][2];return ''},lastCrewed=()=>s.p>=10&&!s.static&&!s.wasTest&&s.crew||s.past.slice(0,9).some(q=>q[3]!=='Static fire'&&/apsule/.test(q[2])),dockAt=new V(),fromAt=new V(),stage=new V(),seen={u:999,crew:false,home:false}
function guest(){const u=s.t-s.fired,crew=/apsule/.test(carried()),flying=u>=0&&u<200&&!s.firedTest&&s.fired>0;seen.u=flying?u:999;seen.crew=crew;seen.home=lastCrewed()&&!(s.crew&&!s.static&&!s.wasTest&&s.p>=5&&s.p<14&&!(flying&&u>SPLIT));return seen}
// Where the upper stage is, u seconds after it let go
function stageAt(u,crew){
 const c=cos(upYaw-.30),q=sin(upYaw-.30);dockAt.set(UP.x+20.4*c,UP.y,UP.z-20.4*q);fromAt.set(pathAt(SPLIT,0)+(s.az===90?12:-12),pathAt(SPLIT,1)+20,0)
 if(crew){const k=cl(u/DOCK),e=1-(1-k)**3;stage.set(mix(fromAt.x,dockAt.x+12*(1-k)*c,e),mix(fromAt.y,dockAt.y,e),mix(fromAt.z,dockAt.z-12*(1-k)*q,e))}
 else{const e=1-(1-cl(u/26))**4,far=Math.max(0,u-26);stage.set(mix(fromAt.x,UP.x-34,e)-far*.5,mix(fromAt.y,UP.y-9,e)+far*.12,mix(fromAt.z,UP.z+4,e))}
 return stage}
function capsule(m,flame,fins){ // nose along +x
 drum(0,0,0,2.2,1.45,W,m);drum(1.5,0,0,.9,1.15,I,m);drum(2.2,0,0,.7,.8,N,m);drum(-1.4,0,0,.7,1.5,N,m);drum(-3.1,0,0,2.8,1.3,L,m);drum(-4.7,0,0,.5,1,K,m);B(.2,1.5,0,.7,.1,.7,K,0,0,0,m)
 for(const k of [-1,1]){B(-3.1,0,k*(1.4+2.3*fins),1.5,.1,4.2*fins,blue,0,0,0,m);for(let i=0;i<3;i++)B(-3.1,.07,k*(1.4+(1+i*1.3)*fins),1.5,.04,.12,Y,0,0,0,m)}
 if(flame>0)for(let i=0;i<9;i++){const k=i/9;B(-5.2-k*7*flame,0,0,.9,(1.5-k*1.2)*flame,(1.5-k*1.2)*flame,k<.35?'#fffbe0':k<.7?'#a9d6ff':'#5b8fe0',0,0,0,beacons)}
}
function drawStation(t,A){
 if(!built)buildStation();for(const m of [craft,beacons,panes])m.count=0
 const night=1-s.light,still=pref.motion,m=craft;localLights[4].position.set(UP.x+3*sin(upYaw-.3)+1,UP.y+.6,UP.z+3*cos(upYaw-.3));localLights[4].intensity=60+190*night
 const lamp=night>.3?Y:'#d9f1f2',blink=!still&&sin(t*4)>.2,g=guest()
 group(UP.x,UP.y,UP.z,upYaw-.30,0,()=>{
  // Eight wings turn to the sun together
  const face=.42*cos(s.arc);for(const x of [-26,-14.5,14.5,26])for(const k of [-1,1])group(x,7.4+k*1.2,-1,face,0,()=>{
   B(0,k*8.4,0,.24,16.4,.24,C,0,0,0,m);for(const e of [-1,1]){B(e*1.55,k*8.6,0,2.7,15.4,.12,blue,0,0,0,m);B(e*1.55,k*8.6,.08,.1,15.4,.05,A,0,0,0,m);for(let i=0;i<6;i++)B(e*1.55,k*(2.2+i*2.6),.08,2.7,.12,.05,i%2?A:'#7fb3d6',0,0,0,m)}})
  // Inside the lab: lamps, screens, growing lights
  for(let i=0;i<4;i++)B(-4.4+i*3.6,2.72,.2,2.2,.12,1.3,'#fff6d8',0,0,0,beacons);for(let j=0;j<3;j++)B(6.4,-.22+j*1.55,-1.3,2.7,.09,.9,j%2?'#ff9ad0':'#d89bff',0,0,0,beacons)
  for(let i=0;i<3;i++){B(1.5+i*1.1,.02,-1.73,.82,.6,.05,i===1?'#1f4f7a':'#1d5a55',0,0,0,beacons);for(let j=0;j<4;j++)B(1.2+i*1.1+j*.2,-.14+.1*sin(t*1.3+i*3+j),-1.69,.12,.16+.2*abs(sin(t*.7+j+i)),.03,i===1?'#7fd0ff':'#7ff0c0',0,0,0,beacons)}
  // Three people who live here: one runs, one waters the plants, one reads the screens
  const run=still?0:sin(t*7);group(-1.5,-.95+.06*abs(run),.9,PI/2,0,()=>{B(0,0,0,.62,.86,.44,O,0,0,0,m);B(0,.7,0,.5,.5,.46,'#b4764c',0,0,0,m);B(0,.96,-.04,.52,.18,.5,N,0,0,0,m);for(const k of [-1,1]){B(k*.42,.05,.12*k*run,.2,.6,.22,O,0,0,k*run*.8,m);B(k*.18,-.75,-.1*k*run,.24,.74,.28,N,0,0,-k*run*.75,m)}})
  const drift=still?0:.16*sin(t*.5);astro(5.9+drift,-.15+drift,.1,PI+.25,.22+.1*sin(t*.4),U,'#f4ca8d',.5+.3*sin(t*.8),m,.2)
  astro(2.5-drift*.6,-.35,.15,PI-.1,-.12,'#e6e1cf','#844835',.35+.12*sin(t*2.3),m,.15)
  for(let i=0;i<3;i++)B(.2+i*1.7+.3*sin(t*.31+i*2),1.25+.35*sin(t*.4+i*1.3),1.1,.24,.24,.24,i===0?A:i===1?O:'#7ff0c0',t*.3+i,t*.2,0,m)
  B(1,0,2.55,14,5.7,.06,'#8fd0e6',0,0,0,panes)
  for(let i=0;i<4;i++)B(-12.2+i*1.2,.9,2.79,.46,.46,.06,i===1&&night<.3?K:lamp,0,0,0,beacons);for(let i=0;i<3;i++)B(11+i*1.5,.7,2.49,.54,.54,.06,lamp,0,0,0,beacons)
  for(let i=0;i<4;i++)B(-10.4+(i%2?2-i:0)*1.32,-4.1,(i%2?0:1-i)*1.32,i%2?.06:1.6,.34,i%2?1.6:.06,night>.3?'#ffe9a8':'#9fdcec',0,0,0,beacons)
  // A walk outside: along the truss by day, with a line back to the door
  const out=still?.4:.5+.5*sin(t*.045),ax=mix(-11,11,out),work=!still&&sin(t*.9)>.55
  if(s.light>.12){astro(ax,9.7+.12*sin(t*.7),.2,.2+.3*sin(t*.2),.12*sin(t*.33),W,W,.5+.3*sin(t*.9),m,-.15,true);for(let i=0;i<12;i++){const k=i/12,q=(i+1)/12;beam(mix(12.8,ax,k),mix(4.4,9.4,k)-1.3*sin(k*PI),mix(.2,-.3,k),mix(12.8,ax,q),mix(4.4,9.4,q)-1.3*sin(q*PI),mix(.2,-.3,q),.09,O,m)}if(work)for(let i=0;i<5;i++)B(ax-.6+.5*sin(t*31+i*2),9.2+.5*cos(t*27+i*3),.9,.14,.14,.14,i%2?Y:W,0,0,0,beacons)}
  // The arm over the lab, always busy
  const a1=.5+.45*sin(t*.11),a2=-1.1+.5*sin(t*.17+1),x1=5+4.6*cos(a1),y1=4+4.6*sin(a1),x2=x1+4.8*cos(a1+a2),y2=y1+4.8*sin(a1+a2);B(5,3.9,1.2,1.1,.9,1.1,N,0,0,0,m);beam(5,4.2,1.2,x1,y1,1.2,.5,W,m);beam(x1,y1,1.2,x2,y2,1.2,.42,W,m);B(x1,y1,1.2,.8,.8,.8,O,0,0,0,m);B(x2,y2,1.2,.9,.6,.9,A,0,0,0,m)
  group(-18,3.4,0,t*.05,0,()=>{B(0,-1.4,0,.3,2.6,.3,G,0,0,0,m);for(let i=-3;i<=3;i++)B(i*.62,.6,.13*i*i,.6,2.7-.4*abs(i),.2,W,0,0,-.3,m);B(0,.7,1.4,.2,.2,1.8,G,0,0,0,m)})
  if(blink||still){B(-28,7.4,-1,.6,.6,.6,'#ff4b35',0,0,0,beacons);B(28,7.4,-1,.6,.6,.6,'#58e08a',0,0,0,beacons);B(-10.4,-5,0,.6,.6,.6,W,0,0,0,beacons)}
  if(g.home&&!(g.crew&&g.u<SPLIT+DOCK))group(20.4,0,0,PI,0,()=>capsule(m,0,1))
 })
 // The upper stage of the flight that just left
 if(g.u>SPLIT&&g.u<(g.crew?SPLIT+DOCK:130)&&track.length>2){
  const u=g.u-SPLIT,{x,y,z}=stageAt(u,g.crew)
  if(g.crew)group(x,y,z,(upYaw-.30+PI)*ease((u-6)/8),(s.az===90?1.02:2.1)*(1-ease((u-7)/8)),()=>capsule(m,u<6&&u>1.1?1:u>14&&u<15.5?.35:0,ease((u-7)/5)))
  else{const open=ease((u-24)/9)
   group(x,y,z,upYaw+t*.06,.2*sin(t*.2),()=>{B(0,0,0,2.2,2.6,2.2,'#e8c36a',0,0,0,m);B(0,1.6,0,1.4,.6,1.4,N,0,0,0,m);for(let i=-2;i<=2;i++)B(i*.5,2.6,0,.46,.5-.08*abs(i),.9,W,0,0,0,m);for(const k of [-1,1])for(let i=0;i<3;i++)if(open>i/3)B(k*(2.1+i*2.1)*Math.max(.4,open),0,0,2*Math.min(1,open*3-i),2,.12,i%2?'#3f79ad':blue,0,0,0,m)})
   if(u<30)group(x-5-u*.5,y-3-u*.35,z,upYaw,.9,()=>{drum(0,0,0,6,1.7,I,m);drum(3.2,0,0,.5,1.8,O,m);drum(-3.4,0,0,.9,1.1,K,m);if(u>1.1&&u<9)for(let i=0;i<8;i++)B(-4.3-i*.8,0,0,.9,1.6-i*.17,1.6-i*.17,i<3?'#fffbe0':'#a9d6ff',0,0,0,beacons)})}
  // Bolts, springs and frost where the two let go
  if(u<4&&!still)for(let i=0;i<26;i++){const a=i*2.4,r=1.4+u*(1.5+3*n(i+40));B(fromAt.x+cos(a)*r,fromAt.y-u*(1+3*n(i))+1.5*(n(i+9)-.5),sin(a)*r,.34,.34,.34,i%4?W:A,i,i*.7,0,m)}
 }
 // Wisps rush past while something falls or climbs
 if(flightCam(camID)&&s.launch&&!still){const b=A[0],v=s.f.v,go=cl(abs(v)/20);if(camID===3&&s.p===12&&s.f.alt<285)for(let i=0;i<26;i++){const y=mod(n(i+300)*90-t*v*1.5,90)-45,a=n(i+60)*TAU,r=9+26*n(i+90);B(b.x+cos(a)*r,b.y+12+y,b.z+sin(a)*r,.12+.1*n(i),(1+2.4*n(i+7))*go,.12+.1*n(i),'#ffffff',0,0,0,panes)}}
 const pass=mod(t*.012,1);if(!still)group(UP.x-120+240*pass,UP.y+34,UP.z-150+60*pass,t*.2,0,()=>{B(0,0,0,1.4,1.4,1.4,I,0,0,0,m);for(const k of [-1,1])B(k*2.6,0,0,3.2,1.2,.1,blue,0,0,0,m)})
 for(const m of [craft,beacons,panes])m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
}
// The way between the two places leads through cloud. Reduced motion simply cuts.
function swap(){high=goalHigh;if(!high)localLights[4].position.set(12,4,16);if(camID!==after)placeCam(after);for(const m of orbiters)m.visible=high;coast.high(high);if(high&&atlasRow<ATLAS)chartMore(ATLAS);leap=true}
function travel(goal,i){after=i;goalHigh=goal;veilDown=!goal;if(pref.motion){veil=0;swap()}else if(!(veil>0&&veil<1))veil=.001}
function passClouds(dt){
 if(!veil){const goal=wantHigh(camID);if(goal!==high)travel(goal,camID);return}
 const was=veil;veil+=dt/(flightCam(after)?.8:1);if(was<1&&veil>=1){swap();veil=1.0001}if(veil>=2)veil=0}

// ---- Two rooms you can look into. Their roofs and near walls step aside while you are in them.
// Behind walls and roofs nobody is drawn
const inSight=i=>i>65?roomOf()==='hall'||s.p<2||s.p===16:camID>0||abs(az-.43)>.5
// Roaming off from a room keeps it open
// Roof and near walls still shade the room while they are out of sight
const shades={hall:[[-38,13,0,25,.3,18],[-38,6.5,9.2,25,13,.3]],mc:[[-10,4.9,18.3,16,.2,9],[-10,2.4,22.8,16,5,.2],[-17.8,2.4,18.3,.2,5,9]]},shadeMat=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false})
for(const k in shades)shades[k]=shades[k].map(([x,y,z,w,h,d])=>{const m=new T.Mesh(cube,shadeMat);m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;m.visible=false;scene.add(m);return m})
let roomNow='',roomKept='';const roomOf=()=>camID===5?'mc':camID===HALL?'hall':camID===FREE?roomKept:''
function openRoom(){
 const now=roomOf();if(now===roomNow)return;roomNow=now
 for(const k in veils)for(const i of veils[k])base.instanceMatrix.array[i*16+15]=k===now?1e7:1
 base.instanceMatrix.needsUpdate=true;for(const k in shades)for(const m of shades[k])m.visible=k===now
 localLights[2].position.set(-37,now==='hall'?9.5:5,now==='hall'?3.5:2)
}
const DESKS=[[-7.4,15.9],[-7.4,18.3],[-7.4,20.7],[-11.6,15.9],[-11.6,18.3],[-11.6,20.7]]
// Who does what in the control room: place, way they face, pose, words for the list
const OPS=[[-8.75,18.3,PI/2,'type','Watching the numbers',1],[-8.75,15.9,PI/2,'ear','Talking to the pad',1],[-8.75,20.7,PI/2,'mug','Reading the fuel figures',1],[-12.95,15.9,PI/2,'type','Following the flight path',1],[-12.95,18.3,PI/2,'type','Checking the weather',1],[-13.1,19.55,1.9,'point','Helping at the weather desk',0],[-9.9,14.75,2.2,'look','Looking out at the pad',0],[-12.95,20.7,PI/2,'type','Writing up the log',1],[-10,18.3,0,'carry','Taking the checklist round',0],[-16.3,15.5,PI,'pour','Pouring coffee',0],[-5.5,21.7,-2.3,'ear','Talking to the tower',0],[-15.2,16.4,-.6,'mug','Taking a short break',0]]
// And in the hall: the twelve who build the next rocket
const HANDS=[[-28.9,-3.5,PI,'weld','Working on an engine',0],[-41.6,-3.7,PI,'write','Painting the letters',1.25],[-38.6,5.4,0,'hammer','Working at the bench',0],[-35.6,5.4,0,'type','Reading the drawings',0],[-45.3,4.2,.3,'write','Cleaning the capsule',0],[-31,5.6,PI/2,'drive','Moving parts',.75],[-36,3.6,0,'carry','Carrying a box',0],[-34,-3.2,PI,'point','Checking the booster',0],[-46.6,-3.6,2.7,'write','Tightening bolts',0],[-42,2.9,.6,'crane','Guiding the crane',0],[-29.4,7.4,-2.2,'mug','Taking a short break',0],[-33,2.2,0,'sweep','Sweeping up',0]]
function roomPerson(s,i){
 const t=pref.motion?4:s.t,cheer=s.p===14&&s.age<9||s.p===10&&!s.static&&s.age<5
 if(i===0){const w=sin(t*.16);return {x:-15.1,y:.42,z:18.3+1.5*w,a:PI/2,walk:abs(cos(t*.16))>.5?sin(t*6):0,pose:cheer?'cheer':s.p===9||s.p===10?'point':'stand',what:'Supervising flight'}}
 if(i>19&&i<32){const [x,z,a,pose,what,sit]=OPS[i-20],go=i===28?sin(t*.22):0;return {x,y:0,z:z+2.4*go,a:i===28?cos(t*.22)>0?0:PI:a,walk:i===28?sin(t*6):0,chair:!!sit&&!cheer,pose:cheer?'cheer':pose,what:cheer?'Cheering':what}}
 const [x,z,a,pose,what,y]=HANDS[i-66],k=i-66,go=k===5?sin(t*.13):k===6?sin(t*.19+1):k===7?sin(t*.09):k===11?sin(t*.12+2):0,way=k===5?.13:k===6?.19:k===7?.09:.12
 return {x:x+(k===5?3.2:k===7?5.5:k===6||k===11?4.6:0)*go,y,z,a:k===5||k===6||k===11?cos(t*way+(k===6?1:k===11?2:0))>0?PI/2:-PI/2:a,walk:k===6||k===11||k===7?sin(t*6)*.8:0,chair:k===5,pose,what}
}
const hairs=['#273950','#6b4632','#c98a45','#e8dcc0','#1b2430','#a4452f'],shirts=['#f1e7cc','#428e9a','#f45a24','#ffb331','#326692','#c7d3d6','#8fb35f'],skins=['#e7aa77','#b4764c','#844835','#f4ca8d','#d69468']
function figure(s,i,p){
 const t=pref.motion?4:s.t,hall=i>65,skin=skins[i*7%5],shirt=hall?i%3?O:A:shirts[i*5%7],hair=hairs[i*3%6],pose=p.pose,sit=p.chair,tap=sin(t*9+i*2)
 group(p.x,p.y+.12,p.z,p.a,0,()=>{
  const b=sit?.62:.9
  for(const k of [-1,1])if(sit){B(k*.15,.5,.2,.22,.22,.56,D);B(k*.15,.22,.42,.2,.46,.22,D)}else B(k*.14,.38,k*p.walk*.16,.22,.76,.27,D,0,0,p.walk*k*.4)
  B(0,b+.14,0,.6,.72,.4,shirt);if(hall){B(0,b+.2,0,.63,.12,.43,Y);B(0,b-.06,0,.63,.1,.43,Y)}else if(i%3===0)B(0,b+.2,.2,.12,.44,.04,N)
  const h=b+.76;B(0,h,0,.46,.48,.44,skin);B(-.11,h+.04,.23,.07,.07,.02,K);B(.11,h+.04,.23,.07,.07,.02,K)
  if(hall){B(0,h+.27,0,.54,.2,.54,pose==='weld'?N:i%2?W:Y);B(0,h+.2,.3,.5,.06,.18,pose==='weld'?N:i%2?W:Y);if(pose==='weld')B(0,h,.25,.44,.4,.06,K)}
  else{B(0,h+.25,-.03,.5,.16,.5,hair);if(i%4===1)B(0,h-.1,-.24,.48,.62,.12,hair);if(i%4===2)B(0,h+.2,-.32,.24,.24,.2,hair);if(i%4===3){B(-.25,h+.08,0,.06,.3,.4,hair);B(.25,h+.08,0,.06,.3,.4,hair)}if(i<32&&i!==29&&i!==31){B(0,h+.34,0,.58,.05,.09,K);B(.27,h,0,.07,.2,.2,K);B(.2,h-.16,.24,.2,.04,.04,K)}}
  const arm=(k,y,z,len,rx,rz=0)=>{B(k*.4,b+y,z,.17,len,.2,shirt,0,k*rz,rx)},hand=(x,y,z)=>B(x,b+y,z,.15,.15,.17,skin)
  if(pose==='type'){for(const k of [-1,1]){arm(k,.16,.2,.56,-1.05);hand(k*.3,.1+.03*tap*k,.55)}}
  else if(pose==='ear'){arm(-1,.16,.2,.56,-1.05);hand(-.3,.1,.55);arm(1,.52,.04,.5,-.2,.35);hand(.36,.74,.05)}
  else if(pose==='mug'){const up=.12+.3*ease(sin(t*.5+i)*3-1.8);arm(-1,.08,0,.62,0);arm(1,.18,.18,.5,-1.1);hand(.3,.14+up,.46);B(.3,b+.2+up,.58,.2,.24,.2,i%2?R:W)}
  else if(pose==='point'||pose==='crane'){arm(-1,.08,0,.62,0);arm(1,.32,.3,.62,-1.45+(pose==='crane'?-.7:0));hand(.4,pose==='crane'?.66:.36,.64);if(pose==='crane')B(-.36,b-.1,.3,.24,.34,.12,A)}
  else if(pose==='look'){for(const k of [-1,1]){arm(k,.42,.2,.5,-2.1,-.2);hand(k*.18,.72,.32)}B(0,h+.04,.36,.38,.16,.24,K)}
  else if(pose==='write'){arm(-1,.08,0,.62,0);arm(1,.42,.26,.6,-1.9);hand(.38+.1*sin(t*2.2+i),.68+.1*sin(t*3.1+i),.5);B(.38+.1*sin(t*2.2+i),b+.72+.1*sin(t*3.1+i),.62,.07,.07,.24,hall?W:R)}
  else if(pose==='pour'){for(const k of [-1,1]){arm(k,.18,.2,.54,-1.1);hand(k*.26,.18,.52)}B(.26,b+.34,.6,.26,.34,.26,L);B(-.26,b+.24,.6,.2,.22,.2,W)}
  else if(pose==='carry'){for(const k of [-1,1]){arm(k,.12,.2,.54,-1.15);hand(k*.3,.08,.5)}hall?B(0,b+.22,.62,.8,.5,.5,'#b9854e'):B(0,b+.16,.6,.5,.05,.36,W,0,0,-.5)}
  else if(pose==='hammer'){arm(-1,.14,.2,.54,-1.1);hand(-.3,.08,.5);const q=.35*abs(sin(t*5));arm(1,.3+q*.5,.22,.56,-1.4-q);hand(.36,.3+q,.52);B(.36,b+.42+q,.62,.1,.1,.42,'#8a5a3c');B(.36,b+.42+q,.84,.3,.16,.16,G)}
  else if(pose==='sweep'){for(const k of [-1,1]){arm(k,.14,.2,.54,-1.1);hand(k*.12,.1+k*.16,.5)}beam(.1,b+.6,.4,.1+.3*tap*.3,.1,1.1,.07,'#c9a26a');B(.1+.1*tap,.02,1.15,.6,.2,.16,A)}
  else if(pose==='weld'||pose==='drive'){for(const k of [-1,1]){arm(k,.16,.24,.56,-1.25);hand(k*.2,.2,.58)}if(pose==='weld'){B(0,b+.24,.78,.09,.09,.44,K);if(sin(t*3)+sin(t*7.3)>-.2){const f=.22+.12*sin(t*41);B(0,b+.28,1.02,f,f,f,'#e8f6ff',0,0,0,lamps);for(let j=0;j<7;j++){const r=mod(t*2.2+n(j),1);B((n(j+20)-.5)*1.4*r,b+.28+.5*r-1.9*r*r,1+(n(j+9)-.6)*r,.09,.09,.09,j%2?Y:W,0,0,0,lamps)}}}}
  else if(pose==='cheer'){const w=.35*sin(t*7+i);for(const k of [-1,1]){arm(k,.66,.02,.66,0,-.35+w*.3);hand(k*(.52+.1*w),1.02,.02)}}
  else for(const k of [-1,1])arm(k,.08,0,.62,-p.walk*k*.38)
 })
}
// Furniture and walls, built once
function furnish(){
 target=base
 // Control room
 for(let i=0;i<8;i++)for(let j=0;j<4;j++)B(-16.85+i*1.94,.40,15.05+j*2.1,1.9,.05,2.06,(i+j)%2?'#4f7286':'#5a7f93')
 B(-15.1,.56,18.3,2,.34,6,'#3e5a6c');B(-14.1,.75,18.3,.1,.06,6,A)
 for(const [x,z] of DESKS){B(x,1.24,z,1.5,.12,2.2,'#e9dcc0');B(x+.62,.8,z,.14,.8,2.1,N);for(const k of [-1,1]){B(x-.05,.8,z+k*1.02,1.2,.8,.1,'#5d7180');B(x+.38,1.8,z+k*.53,.12,.84,1,K);B(x+.42,1.38,z+k*.53,.14,.2,.3,G)}B(x-.28,1.32,z,.4,.05,1,N)
  B(x-1.35,.72,z,.62,.14,.7,'#38566b');B(x-1.66,1.2,z,.12,.86,.64,'#38566b');B(x-1.35,.5,z,.14,.32,.14,G)}
 for(const [x,z,c] of [[-7.7,16.8,R],[-7.6,19.4,A],[-11.9,17.0,W],[-11.8,21.5,U],[-7.7,21.6,W]])B(x,1.42,z,.2,.24,.2,c)
 for(const [x,z] of [[-7.75,17.4],[-11.95,19.3],[-11.9,15.2]]){B(x,1.32,z,.44,.03,.32,W,.3);B(x+.06,1.34,z+.06,.42,.03,.3,'#dfe8ea',-.2)}
 B(-2.94,3.3,18.45,.16,4.9,8.3,K);B(-2.94,5.78,18.45,.24,.16,8.5,O);for(let i=0;i<3;i++)B(-3,.82,15.6+i*2.6,.5,.7,2.3,'#5d7180')
 B(-15.1,1.52,14.32,.95,2.2,.14,R);B(-15.1,1.9,14.4,.5,.7,.06,'#9fdcec');B(-14.75,1.4,14.42,.12,.1,.1,Y)
 B(-16.6,.86,14.7,1.9,.95,.8,'#d8b98a');B(-16.6,1.36,14.7,2,.1,.9,W);B(-16.2,1.75,14.6,.6,.7,.5,N);B(-16.2,1.62,14.88,.3,.2,.06,'#ff8f4a');for(let i=0;i<4;i++)B(-17.2+i*.24,1.5,14.7,.17,.2,.17,i%2?W:U)
 B(-16.9,.75,17.1,.8,.7,.8,'#8a5a3c');for(let i=0;i<6;i++)B(-16.9+.3*sin(i*1.1),1.35+.16*(i%3),17.1+.3*cos(i*1.1),.42,.6,.42,i%2?F:Z);for(let i=0;i<3;i++)B(-3.4,.66,14.6+i*.32,.3,.5,.28,[R,A,blue][i])
 // Assembly hall
 for(let i=0;i<12;i++)for(let j=0;j<8;j++)B(-48.9+i*2.02,.165,-7.7+j*2.2,1.98,.05,2.16,(i*3+j*5)%7<3?'#b7bcb8':'#c3c7c1');for(const z of [-2.75,2.75]){B(-37.6,.21,z,24.6,.03,.16,A)}for(let i=0;i<20;i++)B(-49+i*1.24,.21,3.15,.5,.03,.4,i%2?N:A,.5)
 B(-38,4.4,-8.38,24.6,8.4,.12,'#d7dcd2');for(let i=0;i<9;i++)B(-48.6+i*2.7,4.4,-8.25,.24,8.4,.2,L);B(-38,1.1,-8.26,24.6,1.9,.12,U);B(-49.8,4.3,0,.1,8.4,17,'#d7dcd2');B(-49.72,1.1,0,.12,1.9,17,U)
 for(let i=0;i<8;i++)B(-47.2+i*2.7,6.7,-8.24,1.9,1.5,.1,'#6fa9bd');group(-49.66,5.9,0,PI/2,0,()=>{B(0,0,0,7,4,.1,O);label('TM',0,0,.1,.58,W)})
 for(const z of [-7.3,7.3]){aside=z>0?'hall':'';B(-38,7.9,z,24.4,.5,.5,A)}aside='';for(let i=0;i<4;i++)B(-48.8+i*7.6,4,-7.4,.5,7.8,.5,N)
 // The next booster on its cradles
 const by=2.75,bz=-5.7;for(const [x,len,r,c] of [[-39,15.6,1.6,'#fff9e9'],[-30.6,1.7,1.72,N],[-47.6,1.7,1.7,N],[-46.6,.5,1.74,O],[-32,.4,1.7,O],[-48.7,.6,1.4,G]])drum(x,by,bz,len,r,c,base)
 label('TM',-40.4,by+.1,bz+1.66,.32,N);for(const x of [-46,-41.5,-37,-32.5]){B(x,.75,bz,.8,1.2,3.6,O);B(x,1.35,bz+1.5,.8,.7,.5,O);B(x,1.35,bz-1.5,.8,.7,.5,O)}for(const y of [-.75,.75])for(const z of [-.75,.75]){B(-29.3,by+y,bz+z,1,.75,.75,K);B(-28.7,by+y,bz+z,.5,1,1,G)}
 for(let i=0;i<3;i++){B(-43.6+i*2,1.2,-3.55,1.9,.12,1.1,A);for(const x of [-.9,.9])B(-43.6+i*2+x,.66,-3.1,.12,1,.12,G)}B(-41.6,1.9,-3.02,6,.08,.08,A);for(let i=0;i<5;i++)B(-44.4+i*1.4,1.6,-3.02,.08,.7,.08,A)
 // The capsule on its stand, benches, stores
 B(-45.4,.6,6.2,3.4,.8,3.4,O);for(let i=0;i<7;i++)tank(-45.4,1+i*.42,6.2,1.55-i*.17,.44,i===5?O:i===1?N:W,false);B(-45.4,2.2,7.32,.8,.5,.2,K);B(-45.4,4.1,6.2,.5,.3,.5,G)
 for(const x of [-38.6,-35.6]){B(x,1.12,6.7,2.7,.16,1.3,'#c89b62');for(const k of [-1,1])B(x+k*1.2,.62,6.7,.16,.9,1.1,N);B(x,1.3,6.95,.9,.2,.5,G)}B(-39.4,1.36,6.5,.5,.32,.4,R);B(-37.9,1.28,6.6,.7,.1,.2,G);B(-35.6,1.6,6.9,.9,.64,.1,K);B(-34.8,1.3,6.5,.4,.2,.3,W)
 for(let i=0;i<3;i++){B(-33,.7+i*1.3,8,2.4,.12,.9,G);for(let j=0;j<4;j++)B(-33.9+j*.62,1.05+i*1.3,8,.48,.4+.16*((i+j)%2),.6,[A,blue,O,U][(i*2+j)%4])}for(const k of [-1,1])B(-33+k*1.2,2,8,.12,3.8,.9,N)
 for(const [x,z,c] of [[-42.4,7.6,blue],[-41.6,7.8,blue],[-42,7,O]])tank(x,.2,z,.42,1.1,c,false);B(-29.4,.62,8.1,1.3,.9,.9,'#b9854e');B(-28.2,.55,7.7,.9,.75,.9,'#a87542');B(-30.7,1.1,8.1,.8,1.9,.7,R);for(let i=0;i<4;i++)B(-30.7,.5+i*.42,7.72,.66,.05,.05,W)
}
// Everything in the rooms that moves or glows
function liveRooms(s,t){
 const now=roomOf(),still=pref.motion,night=s.light<.42;if(still)t=4
 if(now==='mc'||inSight(0)&&s.light<.8){
  for(let d=0;d<6;d++){const [x,z]=DESKS[d];for(const k of [-1,1]){const c=(d*2+(k>0?1:0))%5,Z0=z+k*.53,X=x+.3;B(X,1.8,Z0,.03,.7,.86,c===1?'#133a5a':c===3?'#16463f':'#17324c',0,0,0,lamps);if(now!=='mc')continue
   if(c===0)for(let j=0;j<5;j++)B(X-.03,1.52+.06*j+.0,Z0-.3+.15*j,.02,.10+.26*abs(sin(t*.6+j+d)),.09,j%2?'#7ff0c0':'#ffd35a',0,0,0,lamps)
   else if(c===1)for(let j=0;j<7;j++)B(X-.03,1.56+.012*j*j,Z0-.34+j*.11,.02,.06,.08,j<3+Math.floor(t*.5+d)%5?'#ff8f4a':'#5fa8d8',0,0,0,lamps)
   else if(c===2)for(let j=0;j<4;j++)B(X-.03,2.02-j*.14,Z0-.08*(j%3),.02,.05,.6-.12*(j%3),j===Math.floor(t)%4?'#ffffff':'#7fd0ff',0,0,0,lamps)
   else if(c===3){B(X-.03,1.62,Z0,.02,.05,.74,'#6fd0a8',0,0,0,lamps);const y=(t*.4+d)%1;B(X-.03,1.62+.4*abs(sin(y*6)),Z0-.34+y*.68,.02,.1,.08,'#ffffff',0,0,0,lamps)}
   else{B(X-.03,1.62,Z0,.02,.3,.76,'#4f7f55',0,0,0,lamps);B(X-.03,1.95,Z0,.02,.36,.76,'#8fd0e6',0,0,0,lamps);if(!s.launch)B(X-.05,1.86,Z0+.1,.02,.46,.08,'#ffffff',0,0,0,lamps);B(X-.05,1.84,Z0+.24,.02,.42,.05,'#f45a24',0,0,0,lamps)}}}
 }
 if(now==='mc'){
  // Low cut walls with a dark top, so the room reads as a cut
  B(-10,.62,22.6,15.6,.5,.4,I);B(-10,.9,22.6,15.7,.1,.5,K);B(-17.7,.62,18.3,.4,.5,8.7,I);B(-17.7,.9,18.3,.5,.1,8.8,K);B(-2.6,4.62,18.3,.7,.12,8.8,K)
  // The big wall: the way up on the left, the count and the four stations on the right
  group(-3.05,3.3,18.45,-PI/2,0,()=>{
   const L1=(x,y,w,h,c,z=.02)=>B(x*1.09,y*1.35,z,w*1.09,h*1.35,.03,c,0,0,0,lamps),since=s.t-s.fired,up=s.launch||since<70&&!s.firedTest&&s.fired>0,flying=up&&since>0
   L1(0,0,7.4,3.4,'#122c45',0);L1(-1.75,.02,3.6,3.1,'#17395a');L1(-1.75,-1.3,3.6,.42,'#2f6f8f');L1(-3,-1.16,1.1,.26,'#5f8f5a')
   for(let i=0;i<5;i++)L1(-1.75,-.8+i*.5,3.5,.02,'#24507a',.04);for(let i=0;i<6;i++)L1(-3.3+i*.62,.1,.02,2.7,'#24507a',.04)
   for(let i=0;i<26;i++){const k=i/25,x=-2.95+2.5*k**1.5,y=-1+2.35*(1-(1-k)**1.9);if(i%2===0)L1(x,y,.07,.07,'#6fa3c8',.05);if(flying&&k<cl(since/62))L1(x,y,.11,.11,'#ffb24a',.06)}
   if(flying){const k=cl(since/62),x=-2.95+2.5*k**1.5,y=-1+2.35*(1-(1-k)**1.9);L1(x,y,.2,.2,'#ffffff',.08);if(since>17&&since<46){const q=cl((since-17)/27),k0=.29,x0=-2.95+2.5*k0**1.5,y0=-1+2.35*(1-(1-k0)**1.9);L1(mix(x0+.5*sin(q*PI),-2.8,q),mix(y0+.5*sin(q*PI),-1,q),.16,.16,'#7ff0c0',.08)}}
   L1(-.45,1.36,.3,.08,'#ffffff',.06);L1(-.45,1.36,.08,.3,'#ffffff',.06);L1(-2.95,-1,.12,.2,'#ff6a4a',.07)
   label(countText(),1.93,1.36,.06,.14,s.hold?'#ff9a4a':'#ffd05a',false,lamps)
   for(let i=0;i<4;i++){const ok=i===3?!s.bad:i===2?s.patrolSafe:i===1?s.isCrewClear||s.p<6:!s.manual,x=.52+i*.88;L1(x,.26,.72,.5,'#1d3f5e');L1(x,.33,.36,.24,ok?'#4fd08a':'#ff9a3c',.05);L1(x,.09,.5,.05,'#7f9fb8',.05)}
   // The camera that looks at the pad
   L1(1.85,-.86,3.4,1.3,night?'#1f3458':'#8cc9dd');L1(1.85,-1.36,3.4,.3,night?'#2c4a48':'#86a860',.05);L1(1.45,-.78,.16,1.1,'#d8502a',.06);for(let j=0;j<4;j++)L1(1.45,-1.12+j*.28,.3,.04,'#ffb331',.07)
   if(poses0&&poses0.visible){const y=s.launch?poses0.y*.035:0;if(y<1.2){L1(1.85,-.92+y,.2,Math.min(.9,.72-Math.max(0,y-.6)),'#fff9e9',.07);if(y<.7)L1(1.85,-.52+y,.12,.14,O,.08);if(s.firing)for(let j=0;j<4;j++)L1(1.85+.03*sin(t*30+j),-1.34+Math.max(0,y-.12)-j*.05,.2+j*.05,.08,j<2?'#fff6c8':'#ff9a3c',.09)}}
   if(flying&&since<26)for(let j=0;j<8;j++)L1(1.6+j*.18,-1.22+.1*sin(j*2+t),.24,.22+.08*(j%3),'#e8eef0',.06)
  })
  // Clocks over the window
  for(let i=0;i<3;i++){B(-12.6+i*3.2,4.05,14.32,.62,.62,.1,W);const a=(s.h/12+i*.31)*TAU,b=s.h*TAU;for(const [q,l] of [[a,.17],[b,.25]])B(-12.6+i*3.2+sin(q)*l/2,4.05+cos(q)*l/2,14.39,.05,l,.04,K,0,-q)}
  B(-10,4.36,14.14,15.6,.14,.4,K)
 }
 if(now==='hall'){
  B(-38,.55,9,25,.8,.4,'#d3d6c8');B(-38,1,9,25.1,.12,.5,K);B(-38,8.68,-8.6,25,.14,.7,K);B(-50,8.6,0,.6,.14,17.6,K)
  for(let i=0;i<8;i++)B(-47.2+i*2.7,6.7,-8.17,1.7,1.3,.04,night?'#ffdf8a':'#bfe6ee',0,0,0,lamps);for(let i=0;i<4;i++){B(-46+i*5.4,7.5,-7.1,2.6,.12,.5,'#fff6d8',0,0,0,lamps)}
  B(-35.6,1.6,6.83,.8,.54,.03,'#16463f',0,0,0,lamps);for(let j=0;j<4;j++)B(-35.86+j*.17,1.5+.1*sin(t+j),6.8,.1,.2,.03,'#7ff0c0',0,0,0,lamps)
 }
 if(!inSight(70))return
 // The little truck in the hall and what hangs from the crane
 const d=roomPerson(s,71),f=cos(t*.13)>0?1:-1;group(d.x,.2,d.z,f>0?PI/2:-PI/2,0,()=>{B(0,.55,-.1,1.3,.7,2,A);B(0,1.3,-.8,1.3,1.1,.3,N);for(const k of [-1,1])for(const e of [-1,1]){B(k*.62,.3,e*.7,.26,.56,.56,K);B(k*.55,1.9,e*.62-.1,.09,1.6,.09,N)}B(0,2.72,-.1,1.3,.1,1.5,N);B(0,1.2,1.12,.9,2.3,.12,G);for(const k of [-1,1])B(k*.32,.5,1.7,.14,.09,1.2,G);B(0,.95,1.7,.95,.76,.9,'#b9854e')})
 const hook=-37+sin((still?4:s.t)*.16)*8;for(const k of [-1,1])beam(hook,6.3,1.2,hook+k*1.4,4.6,1.2,.09,K);B(hook,4.3,1.2,3.4,.5,1,W);B(hook,4.3,1.2,.4,.54,1.04,O)
}
let poses0=null

furnish();
// Coastal soundstage. 40 independently decoded speech banks, a shared Foley library and spatial emitters.
const VOICE={"roll":[[5,"Crawler Two is rolling.",0,0,1.54952],[5,"Out of the high bay now.",0,1.63252,1.53791],[5,"First tracks on the concrete.",0,3.25342,1.85138],[5,"Heavy load on the move.",0,5.1878,1.50308],[5,"Ground here. Crawler Two is rolling.",0,6.77388,2.61763],[5,"Flight, out of the high bay now.",0,9.47451,1.69061],[5,"Copy. First tracks on the concrete.",0,11.24812,2.62462]],"erect":[[1,"Bringing the stack upright.",0,13.95574,1.70045],[1,"Strongback in motion.",0,15.73918,1.59292],[1,"Watch the upper platform.",0,17.4151,1.54952],[1,"Raising the vehicle now.",0,19.04762,1.60562],[1,"Pad here. Bringing the stack upright.",0,20.73624,2.5672],[1,"Flight, strongback in motion.",0,23.38644,1.87183],[1,"Copy. Watch the upper platform.",0,25.34127,2.52476]],"sweep":[[2,"Starting the perimeter sweep.",0,27.94902,1.38534],[2,"Security on the east road.",1,0,1.58362],[2,"Checking the boundary fence.",1,1.66662,1.4814],[2,"Patrol leaving the gate.",1,3.23102,1.27686],[2,"Range here. Starting the perimeter sweep.",1,4.59088,2.69959],[2,"Flight, security on the east road.",1,7.37347,2.11909],[2,"Copy. Checking the boundary fence.",1,9.57556,2.38122]],"fuel":[[1,"Loading propellant.",1,12.03977,1.38639],[1,"Fill connection made.",1,13.50916,1.49147],[1,"Chill down under way.",1,15.08363,1.37147],[1,"Frost showing at the coupling.",1,16.5381,1.29872],[1,"Pad here. Loading propellant.",1,17.91982,2.278],[1,"Flight, fill connection made.",1,20.28082,1.68915],[1,"Copy. Chill down under way.",1,22.05297,2.37383]],"board":[[5,"Crew van approaching the lift.",1,24.5098,1.83977],[5,"Crew party at the tower.",1,26.43256,1.48657],[5,"Boarding team ready.",2,0,1.45659],[5,"Sending the lift up.",2,1.53959,1.26734],[5,"Ground here. Crew van approaching the lift.",2,2.88993,2.91949],[5,"Flight, crew party at the tower.",2,5.89243,1.74503],[5,"Copy. Boarding team ready.",2,7.72045,2.39705]],"clear":[[2,"Clear the blast area.",2,10.2005,1.28135],[2,"Closing both access gates.",2,11.56485,1.71727],[2,"All crews back to cover.",2,13.36512,1.34743],[2,"Lock the service crossing.",2,14.79556,1.28852],[2,"Range here. Clear the blast area.",2,16.16707,2.11768],[2,"Flight, closing both access gates.",2,18.36776,2.00167],[2,"Copy. All crews back to cover.",2,20.45243,2.21727]],"poll":[[0,"Stations, report readiness.",2,22.7527,2.038],[0,"Range, verify the perimeter.",2,24.8737,2.06829],[0,"Pad, are we ready to proceed?",2,27.02499,1.64702],[0,"Confirm status for terminal count.",3,0,1.91029],[0,"Flight here. Stations, report readiness.",3,1.99329,3.1326],[0,"Stations, range, verify the perimeter.",3,5.20889,2.5399],[0,"Copy. Pad, are we ready to proceed?",3,7.83179,2.81895]],"go":[[2,"Range is green.",3,10.73374,0.87582],[2,"Corridor clear. Gates locked.",3,11.69256,2.12847],[2,"No traffic inside the line.",3,13.90404,1.47124],[2,"Perimeter verified. You're clear.",3,15.45828,2.44349],[2,"Range here. Range is green.",3,17.98476,1.98163],[2,"Flight, corridor clear. Gates locked.",3,20.04939,2.46294],[2,"Copy. No traffic inside the line.",3,22.59533,2.30081]],"count":[[0,"Resume the count.",3,24.97914,1.30571],[0,"We are go for launch.",3,26.36785,1.21446],[0,"Clock running.",3,27.66531,0.75142],[0,"Proceed with the count.",3,28.49973,1.31237],[0,"Flight here. Resume the count.",4,0,2.1755],[0,"Stations, we are go for launch.",4,2.2585,2.07578],[0,"Copy. Clock running.",4,4.41728,1.85618]],"water":[[1,"Water curtain on.",4,6.35646,1.23074],[1,"Deluge pumps running.",4,7.6702,1.47419],[1,"Full flow at the trench.",4,9.22739,1.57627],[1,"Water pressure looks good.",4,10.88667,1.67464],[1,"Pad here. Water curtain on.",4,12.64431,2.43188],[1,"Flight, deluge pumps running.",4,15.15918,1.63832],[1,"Copy. Full flow at the trench.",4,16.8805,2.46589]],"launch":[[0,"Lift off!",4,19.42939,0.75637],[0,"We have lift off.",4,20.26875,1.0789],[0,"Vehicle is away.",4,21.43066,1.32893],[0,"And we're flying.",4,22.84259,1.0409],[0,"Flight here. Lift off!",4,23.96649,1.81124],[0,"Stations, we have lift off.",5,0,1.97206],[0,"Copy. Vehicle is away.",5,2.05506,2.17646]],"ascent":[[2,"Clear of the tower.",5,4.31451,1.0009],[2,"Tracking the climb.",5,5.39841,0.94299],[2,"Vehicle in sight, climbing.",5,6.4244,1.34076],[2,"Radar contact on ascent.",5,7.84816,1.36521],[2,"Range here. Clear of the tower.",5,9.29637,1.8926],[2,"Flight, tracking the climb.",5,11.27197,1.24244],[2,"Copy. Vehicle in sight, climbing.",5,12.59741,2.4238]],"coast":[[0,"Passing over the coast.",5,15.10422,1.44154],[0,"On the outbound leg.",5,16.62875,1.21922],[0,"We're through the cloud layer.",5,17.93098,1.39197],[0,"Good flight so far.",5,19.40594,1.1955],[0,"Flight here. Passing over the coast.",5,20.68444,2.23777],[0,"Stations, on the outbound leg.",5,23.00522,2.10612],[0,"Copy. We're through the cloud layer.",6,0,2.03949]],"return":[[4,"Visual on the booster.",6,2.12249,1.54952],[4,"Coming back across the bay.",6,3.75501,1.78172],[4,"Got the return in sight.",6,5.61973,1.65401],[4,"Tracking the inbound vehicle.",6,7.35673,1.94426],[4,"Recovery here. Visual on the booster.",6,9.38399,2.79178],[4,"Flight, coming back across the bay.",6,12.25878,2.28095],[4,"Copy. Got the return in sight.",6,14.62272,2.59441]],"burn":[[4,"Landing burn.",6,17.30014,1.29328],[4,"Final approach.",6,18.67642,1.25927],[4,"Legs coming down.",6,20.01868,1.37387],[4,"Looking good on final.",6,21.47556,1.59596],[4,"Recovery here. Landing burn.",6,23.15451,2.47532],[4,"Flight, final approach.",6,25.71283,1.83977],[4,"Copy. Legs coming down.",6,27.6356,2.46671]],"land":[[4,"Touchdown. She's standing.",7,0,2.15324],[4,"Down and steady.",7,2.23624,1.28249],[4,"Contact. Engine off.",7,3.60172,2.2229],[4,"That's a good landing.",7,5.90762,1.44503],[4,"Recovery here. Touchdown. She's standing.",7,7.43565,3.5116],[4,"Flight, down and steady.",7,11.03025,1.54961],[4,"Copy. Contact. Engine off.",7,12.66286,3.12847]],"cool":[[1,"Fire crew moving in.",7,15.87433,1.1072],[1,"Start the cooling spray.",7,17.06454,1.40244],[1,"Checking the trench for heat.",7,18.54998,1.47042],[1,"Wash down approved.",7,20.1034,1.38825],[1,"Pad here. Fire crew moving in.",7,21.57465,2.18743],[1,"Flight, start the cooling spray.",7,23.84508,1.64584],[1,"Copy. Checking the trench for heat.",7,25.57392,2.43741]],"secure":[[5,"Recovery team at the base.",7,28.09433,1.39528],[5,"Securing the landing gear.",8,0,1.6424],[5,"Restraints in place.",8,1.7254,1.44902],[5,"Checking the legs now.",8,3.25741,1.63079],[5,"Ground here. Recovery team at the base.",8,4.9712,2.62421],[5,"Flight, securing the landing gear.",8,7.67841,1.70308],[5,"Copy. Restraints in place.",8,9.46449,2.35523]],"back":[[5,"Taking her home.",8,11.90272,1.37537],[5,"Returning to the high bay.",8,13.36109,1.60757],[5,"Westbound on the crawler way.",8,15.05166,1.7585],[5,"Bringing the vehicle inside.",8,16.89315,1.79333],[5,"Ground here. Taking her home.",8,18.76948,2.39705],[5,"Flight, returning to the high bay.",8,21.24952,1.66965],[5,"Copy. Westbound on the crawler way.",8,23.00218,2.72212]],"shop":[[1,"Inspection under way.",8,25.8073,1.58924],[1,"Handing over to the workshop.",8,27.47955,1.44834],[1,"Crane team standing by.",9,0,1.6668],[1,"Starting the turnaround.",9,1.7498,1.50816],[1,"Pad here. Inspection under way.",9,3.34095,2.36544],[1,"Flight, handing over to the workshop.",9,5.78939,1.79097],[1,"Copy. Crane team standing by.",9,7.66336,2.62924]],"static":[[0,"Static fire. Hold the clamps.",9,10.3756,2.25129],[0,"Ground test in progress.",9,12.70989,1.36181],[0,"Test firing now.",9,14.15469,1.02045],[0,"Vehicle remains on the mounts.",9,15.25814,1.78476],[0,"Flight here. Static fire. Hold the clamps.",9,17.1259,3.42938],[0,"Stations, ground test in progress.",9,20.63828,1.95256],[0,"Copy. Test firing now.",9,22.67383,1.95768]],"testend":[[1,"Burn complete.",9,24.71451,1.23605],[1,"Test stand quiet.",9,26.03356,1.55945],[1,"Shut down confirmed.",9,27.67601,1.49428],[1,"Test complete. Starting cool down.",10,0,2.63618],[1,"Pad here. Burn complete.",10,2.71918,2.0663],[1,"Flight, test stand quiet.",10,4.86848,1.54113],[1,"Copy. Shut down confirmed.",10,6.49261,2.46512]],"dart":[[2,"Sounding rocket away.",10,9.04073,1.13097],[2,"Dart Three is climbing.",10,10.25469,1.05872],[2,"Small vehicle off the rail.",10,11.39642,1.61056],[2,"Tracking the sounding flight.",10,13.08998,1.34666],[2,"Range here. Sounding rocket away.",10,14.51964,2.21378],[2,"Flight, dart Three is climbing.",10,16.81642,1.50598],[2,"Copy. Small vehicle off the rail.",10,18.4054,2.40598]],"chute":[[4,"Parachute open.",10,20.89438,1.34054],[4,"Canopy looks good.",10,22.31791,1.32893],[4,"Dart is coming down.",10,23.72984,1.60757],[4,"Tracking the parachute.",10,25.42041,1.45587],[4,"Recovery here. Parachute open.",11,0,2.53637],[4,"Flight, canopy looks good.",11,2.61937,1.80494],[4,"Copy. Dart is coming down.",11,4.5073,2.42027]],"sonde":[[3,"Weather probe airborne.",11,7.01057,1.5263],[3,"Sampling the upper winds.",11,8.61986,1.74689],[3,"Sonde is climbing.",11,10.44975,1.42181],[3,"Sending up the weather drone.",11,11.95456,1.65079],[3,"Weather here. Weather probe airborne.",11,13.68834,2.55959],[3,"Flight, sampling the upper winds.",11,16.33093,2.04022],[3,"Copy. Sonde is climbing.",11,18.45415,2.26634]],"heli":[[4,"Range Five lifting.",11,20.80349,1.47986],[4,"Starting a patrol.",11,22.36635,1.5263],[4,"Departing the landing spot.",11,23.97565,1.8746],[4,"Five is airborne.",11,25.93324,1.38698],[4,"Recovery here. Range Five lifting.",11,27.40322,2.59002],[4,"Flight, starting a patrol.",12,0,1.90943],[4,"Copy. Departing the landing spot.",12,1.99243,2.73373]],"chase":[[4,"Chase Four overhead.",12,4.80916,1.68884],[4,"Turning down the coast.",12,6.581,1.68884],[4,"Crossing above the field.",12,8.35283,1.68317],[4,"Chase flight in position.",12,10.119,1.79101],[4,"Recovery here. Chase Four overhead.",12,11.99302,2.73373],[4,"Flight, turning down the coast.",12,14.80975,1.68884],[4,"Copy. Crossing above the field.",12,16.58159,2.5024]],"boat":[[2,"Buoy Two on station.",12,19.16698,1.16398],[2,"Patrol boat at the boundary.",12,20.41397,1.60453],[2,"Water patrol checking in.",12,22.1015,1.38403],[2,"Offshore watch in place.",12,23.56853,1.38766],[2,"Range here. Buoy Two on station.",12,25.03918,2.21432],[2,"Flight, patrol boat at the boundary.",12,27.33651,2.17337],[2,"Copy. Water patrol checking in.",13,0,2.35705]],"crane":[[5,"Crane Nine on the apron.",13,2.44005,1.60757],[5,"Outriggers down.",13,4.13061,1.2941],[5,"Winch is live.",13,5.50771,1.31732],[5,"Watch for the hook.",13,6.90803,1.178],[5,"Ground here. Crane Nine on the apron.",13,8.16902,2.60358],[5,"Flight, outriggers down.",13,10.8556,1.47578],[5,"Copy. Winch is live.",13,12.41438,2.24612]],"capsule":[[1,"Capsule at the transfer point.",13,14.74349,1.70557],[1,"Crew module on the hook.",13,16.53206,1.55169],[1,"Capsule One arriving.",13,18.16676,1.29174],[1,"Ready to mate the capsule.",13,19.5415,1.24326],[1,"Pad here. Capsule at the transfer point.",13,20.86776,2.71378],[1,"Flight, crew module on the hook.",13,23.66454,1.81333],[1,"Copy. Capsule One arriving.",13,25.56086,2.27686]],"stop":[[0,"Hold the clock.",14,0,1.02022],[0,"Stop the count.",14,1.10322,1.10394],[0,"We have a hold.",14,2.29016,0.86734],[0,"Stand by, all stations.",14,3.2405,1.96798],[0,"Flight here. Hold the clock.",14,5.29147,1.83523],[0,"Stations, stop the count.",14,7.20971,1.97627],[0,"Copy. We have a hold.",14,9.26898,1.81854]],"scrub":[[0,"Scrub for this window.",14,11.17052,1.16983],[0,"Stand down and recycle.",14,12.42336,1.69605],[0,"Return to a safe state.",14,14.2024,1.56326],[0,"Release the count team.",14,15.84866,1.20027],[0,"Flight here. Scrub for this window.",14,17.13193,2.18779],[0,"Stations, stand down and recycle.",14,19.40272,2.48471],[0,"Copy. Return to a safe state.",14,21.97043,2.51315]],"release":[[0,"Hold released.",14,24.56658,1.03301],[0,"We can proceed.",15,0,1.10267],[0,"Stations back on sequence.",15,1.18567,1.66711],[0,"Returning to the timeline.",15,2.93578,1.20671],[0,"Flight here. Hold released.",15,4.22549,2.00997],[0,"Stations, we can proceed.",15,6.31846,1.81147],[0,"Copy. Stations back on sequence.",15,8.21293,2.67514]],"sun":[[3,"Clear across the field.",15,10.97107,1.51469],[3,"Blue sky over the water.",15,12.56875,1.70045],[3,"Good visibility from here.",15,14.3522,1.64593],[3,"Clear to the horizon.",15,16.08113,1.53791],[3,"Weather here. Clear across the field.",15,17.70204,2.67568],[3,"Flight, blue sky over the water.",15,20.46073,2.11568],[3,"Copy. Good visibility from here.",15,22.65941,2.67568]],"cloud":[[3,"Scattered cloud offshore.",15,25.4181,1.68884],[3,"Broken cloud over the island.",15,27.18993,1.94426],[3,"Passing cloud from the coast.",16,0,1.92104],[3,"Sun between the clouds.",16,2.00404,1.67723],[3,"Weather here. Scattered cloud offshore.",16,3.76426,2.83822],[3,"Flight, broken cloud over the island.",16,6.68549,2.47832],[3,"Copy. Passing cloud from the coast.",16,9.2468,2.79178]],"grey":[[3,"Full cloud cover.",16,12.12159,1.37537],[3,"Grey sky over the station.",16,13.57995,1.88621],[3,"Solid layer overhead.",16,15.54916,1.71206],[3,"Overcast to the west.",16,17.34422,1.70045],[3,"Weather here. Full cloud cover.",16,19.12766,2.47832],[3,"Flight, grey sky over the station.",16,21.68898,2.18807],[3,"Copy. Solid layer overhead.",16,23.96005,2.5828]],"rain":[[3,"Light rain on the apron.",16,26.62585,1.60888],[3,"A shower over the field.",16,28.31773,1.73528],[3,"Drizzle near the gate.",16,30.13601,1.45664],[3,"Road surface getting wet.",17,0,1.86299],[3,"Weather here. Light rain on the apron.",17,1.94599,2.71051],[3,"Flight, a shower over the field.",17,4.7395,2.11841],[3,"Copy. Drizzle near the gate.",17,6.94091,2.339]],"heavy":[[3,"Heavy rain moving in.",17,9.3629,1.54952],[3,"Visibility below limits.",17,10.99542,1.86299],[3,"Rain obscuring the field.",17,12.94141,1.68884],[3,"Standing water on the apron.",17,14.71324,2.00231],[3,"Weather here. Heavy rain moving in.",17,16.79855,2.5712],[3,"Flight, visibility below limits.",17,19.45274,2.25773],[3,"Copy. Rain obscuring the field.",17,21.79347,2.5828]],"fog":[[3,"Fog at the shore.",17,24.45927,1.23591],[3,"Sea mist across the boundary.",17,25.77819,1.86299],[3,"Lost sight of the pad.",17,27.72417,1.47986],[3,"Low visibility in fog.",17,29.28703,1.81655],[3,"Weather here. Fog at the shore.",18,0,2.36222],[3,"Flight, sea mist across the boundary.",18,2.44522,2.25482],[3,"Copy. Lost sight of the pad.",18,4.78304,2.32739]],"storm":[[3,"Lightning in the area.",18,7.19342,1.45664],[3,"Thunderstorm in progress.",18,8.73306,1.70045],[3,"Electrical activity over water.",18,10.51651,2.339],[3,"Lightning hold in effect.",18,12.9385,1.80494],[3,"Weather here. Lightning in the area.",18,14.82644,2.5828],[3,"Flight, thunderstorm in progress.",18,17.49224,1.94489],[3,"Copy. Electrical activity over water.",18,19.52014,3.29301]],"gust":[[3,"Strong gusts at the tower.",18,22.89615,1.65401],[3,"Wind above the limit.",18,24.63315,1.46825],[3,"Gusting across the apron.",18,26.1844,1.73528],[3,"Rough air over the coast.",18,28.00268,1.77011],[3,"Weather here. Strong gusts at the tower.",18,29.85578,2.73373],[3,"Flight, wind above the limit.",19,0,1.72126],[3,"Copy. Gusting across the apron.",19,1.80426,2.64085]],"snow":[[3,"Snow on the field.",19,4.52812,1.36376],[3,"Watch for ice on the deck.",19,5.97488,1.57274],[3,"Sleet coming across the road.",19,7.63061,1.92104],[3,"Frost on the railings.",19,9.63465,1.5619],[3,"Weather here. Snow on the field.",19,11.27955,2.53637],[3,"Flight, watch for ice on the deck.",19,13.89891,2.00711],[3,"Copy. Sleet coming across the road.",19,15.98902,2.76856]],"am":[[0,"Morning shift has the watch.",19,18.84059,1.5424],[0,"Good morning, stations.",19,20.46599,1.50689],[0,"Day crew reporting in.",19,22.05587,1.45664],[0,"Morning handover complete.",19,23.59551,1.53401],[0,"Flight here. Morning shift has the watch.",19,25.21252,2.53927],[0,"Stations, good morning, stations.",19,27.83478,2.17033],[0,"Copy. Day crew reporting in.",20,0,2.15079]],"pm":[[0,"Night shift has the watch.",20,2.23379,1.51469],[0,"Good evening, stations.",20,3.83147,1.49147],[0,"Lights on for the night crew.",20,5.40594,1.24063],[0,"Evening handover complete.",20,6.72957,1.7082],[0,"Flight here. Night shift has the watch.",20,8.52077,2.38943],[0,"Stations, good evening, stations.",20,10.9932,1.93015],[0,"Copy. Lights on for the night crew.",20,13.00635,2.11727]],"padgo":[[1,"Pad is ready.",20,15.20662,1.01042],[1,"Ground systems green.",20,16.30005,1.24085],[1,"Tower team is clear.",20,17.6239,1.50911],[1,"Ready on the pad.",20,19.21601,1.10906],[1,"Pad here. Pad is ready.",20,20.40807,2.10612],[1,"Flight, ground systems green.",20,22.59719,1.76729],[1,"Copy. Tower team is clear.",20,24.44748,2.20117]],"metgo":[[3,"Weather is go.",21,0,1.22444],[3,"Wind within limits.",21,1.30744,1.53791],[3,"Conditions acceptable.",21,2.92834,1.56693],[3,"No weather restrictions.",21,4.57828,1.78172],[3,"Weather here. Weather is go.",21,6.44299,2.31578],[3,"Flight, wind within limits.",21,8.84177,1.78172],[3,"Copy. Conditions acceptable.",21,10.70649,2.47832]],"recgo":[[4,"Recovery is ready.",21,13.2678,1.58131],[4,"Recovery team standing by.",21,14.93211,1.89346],[4,"Ready for the return.",21,16.90857,1.48852],[4,"Recovery station green.",21,18.48009,1.94426],[4,"Recovery here. Recovery is ready.",21,20.50735,2.76593],[4,"Flight, recovery team standing by.",21,23.35628,2.59441],[4,"Copy. Ready for the return.",21,26.0337,2.35061]],"check":[[5,"Check the tyre pressure.",21,28.4673,1.6424],[5,"Watch that crossing.",22,0,1.45664],[5,"Take the next turnout.",22,1.53964,1.51469],[5,"Keep the lane clear.",22,3.13732,1.4102],[5,"Ground here. Check the tyre pressure.",22,4.63052,2.67568],[5,"Flight, watch that crossing.",22,7.38921,1.52258],[5,"Copy. Take the next turnout.",22,8.99478,2.4551]],"welcome":[[6,"Welcome to T Minus.",22,11.53288,1.45664],[6,"You're listening to range control.",22,13.07252,1.6424],[6,"This is the range information service.",22,16.18884,2.02947],[6,"Range information here. Welcome to T Minus.",22,18.30132,2.97745],[6,"Stations, you're listening to range control.",22,21.36177,2.17945]],"alarm":[[6,"Remain behind the barrier.",22,26.0346,1.48516],[6,"Please stay in the viewing area.",22,27.60277,1.62249],[6,"Keep the access road clear.",23,0,1.7585],[6,"Stand clear of the gate.",23,1.8415,1.49002],[6,"Range information here. Remain behind the barrier.",23,3.41451,3.00389],[6,"Stations, please stay in the viewing area.",23,6.50141,2.1311],[6,"Attention. Keep the access road clear.",23,8.71551,2.71051]],"shelter":[[6,"Please move indoors.",23,11.50902,1.39859],[6,"Take shelter inside.",23,12.99061,1.49147],[6,"Outdoor access suspended.",23,14.56508,1.619],[6,"Please leave the open deck.",23,16.26707,1.49147],[6,"Range information here. Please move indoors.",23,17.84154,2.90838],[6,"Stations, take shelter inside.",23,20.83293,1.93895],[6,"Attention. Outdoor access suspended.",23,22.85488,2.65246]],"crowd":[[6,"Viewing deck now open.",23,25.59034,1.42181],[6,"Shuttle at the visitor stop.",23,27.09515,1.62911],[6,"Please use the marked path.",23,28.80726,1.60757],[6,"Refreshments at the canteen.",24,0,1.66095],[6,"Range information here. Viewing deck now open.",24,1.74395,3.08203],[6,"Stations, shuttle at the visitor stop.",24,4.90898,2.26934],[6,"Attention. Please use the marked path.",24,7.26132,2.47832]],"repair":[[5,"Tools back in the rack.",24,9.82263,1.40194],[5,"Check the east floodlight.",24,11.30757,1.71206],[5,"Service crew in the workshop.",24,13.10263,1.57528],[5,"Watch the welding screen.",24,14.76091,1.63079],[5,"Ground here. Tools back in the rack.",24,16.47469,2.42575],[5,"Flight, check the east floodlight.",24,18.98345,1.66698],[5,"Copy. Service crew in the workshop.",24,20.73342,2.66085]],"coffee":[[5,"Coffee's ready in the canteen.",24,23.47728,1.67723],[5,"Meet you at the coffee machine.",24,25.23751,1.7585],[5,"Taking a short break.",24,27.079,1.58435],[5,"Save me a seat by the window.",24,28.74635,1.66471],[5,"Ground here. Coffee's ready in the canteen.",25,0,2.71051],[5,"Flight, meet you at the coffee machine.",25,2.79351,1.76607],[5,"Copy. Taking a short break.",25,4.64259,2.5712]],"light":[[1,"Floodlights coming on.",25,18.66626,1.4829],[1,"Tower lights checked.",25,20.23215,1.30231],[1,"Area lights are working.",25,21.61746,1.4877],[1,"Switching to night lighting.",25,23.18816,1.53464],[1,"Pad here. Floodlights coming on.",25,24.8058,2.32612],[1,"Flight, tower lights checked.",26,0,1.36616],[1,"Copy. Area lights are working.",26,1.44916,2.48993]],"air":[[4,"Holding east of the field.",26,4.02209,1.74689],[4,"Turning over the marsh.",26,5.85197,1.59237],[4,"Coastline in sight.",26,7.52735,1.59596],[4,"Passing the old lighthouse.",26,9.2063,1.82816],[4,"Recovery here. Holding east of the field.",26,11.11746,3.01237],[4,"Flight, turning over the marsh.",26,14.21283,2.03714],[4,"Copy. Coastline in sight.",26,16.33297,2.42027]],"van":[[5,"Van at the checkpoint.",26,18.83624,1.39859],[5,"Leaving the motor pool.",26,20.31782,1.53578],[5,"Service vehicle on the move.",26,21.9366,1.69315],[5,"Driver checking in.",26,23.71274,1.42181],[5,"Ground here. Van at the checkpoint.",26,25.21755,2.5828],[5,"Flight, leaving the motor pool.",26,27.88336,1.61342],[5,"Copy. Service vehicle on the move.",27,0,2.60303]],"doors":[[1,"Opening the bay doors.",27,2.68603,1.28707],[1,"Stand clear of the doors.",27,4.0561,1.3643],[1,"Door motors running.",27,5.5034,1.34838],[1,"High bay doors opening.",27,6.93478,1.24031],[1,"Pad here. Opening the bay doors.",27,8.2581,2.60602],[1,"Flight, stand clear of the doors.",27,10.94712,1.92834],[1,"Copy. Door motors running.",27,12.95846,2.31578]],"lox":[[1,"Checking the fill line.",27,15.35723,1.42947],[1,"Vapour at the service mast.",27,16.86971,1.43228],[1,"Frost on the line.",27,18.38499,1.05909],[1,"Watching tank levels.",27,19.52707,1.47673],[1,"Pad here. Checking the fill line.",27,21.0868,2.24915],[1,"Flight, vapour at the service mast.",27,23.41896,1.80398],[1,"Copy. Frost on the line.",27,25.30594,2.06825]],"zero":[[6,"Zero.",28,0,0.85292],[6,"Ignition.",28,0.93592,0.89859],[6,"Engine start.",28,1.91751,1.15478],[6,"Now.",28,3.15528,0.79487],[6,"Range information here. Zero.",28,4.03315,2.36208],[6,"Stations, ignition.",28,6.47823,1.44761],[6,"Attention. Engine start.",28,8.00884,1.93265]],"atlas":[[0,"Atlas on the board.",28,10.02449,0.98888],[0,"Preparing Atlas.",28,11.09637,1.09224],[0,"Atlas flight assigned.",28,12.27161,1.29256],[0,"Next flight is Atlas.",28,13.64717,1.42757],[0,"Flight here. Atlas on the board.",28,15.15773,2.02407],[0,"Stations, preparing Atlas.",28,17.26481,2.08897],[0,"Copy. Atlas flight assigned.",28,19.43678,2.22099]],"titan":[[0,"Titan Heavy on the board.",28,21.74077,1.35541],[0,"Preparing Titan Heavy.",29,0,1.18076],[0,"Heavy vehicle assigned.",29,1.26376,1.3399],[0,"Next flight is Titan.",29,2.68667,1.30085],[0,"Flight here. Titan Heavy on the board.",29,4.07052,2.19804],[0,"Stations, preparing Titan Heavy.",29,6.35156,1.99945],[0,"Copy. Heavy vehicle assigned.",29,8.43401,2.23373]],"az":[[2,"New corridor assigned.",29,10.75075,1.47469],[2,"Check the revised heading.",29,12.30844,1.2312],[2,"Tracking sector updated.",29,13.62263,1.42235],[2,"Range direction changed.",29,15.12798,1.47206],[2,"Range here. New corridor assigned.",29,16.68304,2.38085],[2,"Flight, check the revised heading.",29,19.14689,1.43301],[2,"Copy. Tracking sector updated.",29,20.6629,2.40748]],"radio":[[0,"Radio check.",29,23.15338,0.97251],[0,"All stations listening?",29,24.20889,1.35718],[0,"How do you read?",30,0,0.73695],[0,"Confirm the net.",30,0.81995,1.03936],[0,"Flight here. Radio check.",30,1.94231,2.16648],[0,"Stations, all stations listening?",30,4.19179,2.11927],[0,"Copy. How do you read?",30,6.39406,1.75705]],"copy":[[2,"Reading five by five.",30,8.2341,1.38525],[2,"We read you.",30,9.70236,0.68675],[2,"Good copy.",30,10.47211,0.67791],[2,"Loud and clear.",30,11.23302,0.82924],[2,"Range here. Reading five by five.",30,12.14526,2.41197],[2,"Flight, we read you.",30,14.64023,1.24698],[2,"Copy. Good copy.",30,15.9702,1.65741]],"e0":[[1,"Tank sensor disagrees. Stop the clock.",30,17.71061,3.02847]],"x0":[[1,"Sensor replaced. Recycle the count.",30,20.82209,2.97083]],"e1":[[3,"Weather sonde reports shear aloft.",30,23.87592,2.01392]],"x1":[[3,"Upper winds are inside limits again.",31,0,2.24612]],"e2":[[2,"We have birds near the trench. Send Range Five.",31,2.32912,2.88639]],"x2":[[2,"Birds are away. Good work, Five.",31,5.2985,2.44648]],"e3":[[0,"We're set for a wet dress, followed by a static burn.",31,7.82798,2.85015]],"x3":[[0,"Test data recorded. Secure the vehicle.",31,10.76113,3.03446]],"e4":[[1,"Valve leak at the fill mast. Fire crew, stand by.",31,13.87859,3.41705]],"x4":[[1,"New seal is holding. Clear for service.",31,17.37864,2.61868]],"e5":[[5,"Tanker convoy arriving at the west checkpoint.",31,20.08032,2.53637]],"x5":[[5,"Farm tanks replenished. Convoy outbound.",31,22.69968,3.08203]],"e6":[[0,"Titan Heavy is on today's manifest.",31,25.86472,1.85292]],"x6":[[0,"Heavy lift detail, stand down.",31,27.80063,1.66308]],"e7":[[2,"Unmarked payload inbound. Escort to assembly.",31,29.54671,3.1628]],"x7":[[2,"Payload transfer complete. Release the escort.",31,32.79252,2.96004]],"e8":[[1,"This is an exercise. Start the water curtain.",31,35.83556,3.23723]],"x8":[[1,"End of exercise. Check the reservoir.",31,39.15578,2.61646]],"e9":[[4,"We're seeing an offset on final.",32,0,1.92104]],"x9":[[4,"Correction looks good. Back on centre.",32,2.00404,2.815]],"e10":[[5,"Close the apron. Concrete crew going in.",32,4.90204,2.88466]],"x10":[[5,"Patch is set. Trench available.",32,7.86971,2.44349]],"e11":[[2,"Small craft in the corridor. Buoy Two, intercept.",32,10.39619,3.24725]],"x11":[[2,"Boat is turning south. Water is clear.",32,13.72644,2.50135]],"e12":[[3,"Fog moving in from the sea wall.",32,16.31079,1.96748]],"x12":[[3,"Visibility improving along the coast.",32,18.36127,2.45786]],"e13":[[3,"Sea breeze just switched direction.",32,20.90213,2.14163]],"x13":[[3,"Surface wind has settled.",32,23.12676,1.86299]],"e14":[[5,"Ice on the steps. Send the sweeper out.",32,25.07274,2.86144]],"x14":[[5,"Access steps are clear.",32,28.01719,1.47133]],"e15":[[1,"We've lost the shore feed. Start the generator.",32,29.57152,3.09451]],"x15":[[1,"Mains power restored.",32,32.74902,1.53414]],"e16":[[2,"Taking the main dish offline. Switch to backup.",32,34.36617,2.76675]],"x16":[[2,"Main tracking station back online.",33,0,1.939]],"e17":[[5,"East door is stuck. Get a mechanic over here.",33,2.022,3.00076]],"x17":[[5,"Door motors reset. Watch the rollers.",33,5.10576,2.79178]],"e18":[[5,"Checking a noisy shoe on the crawler.",33,7.98054,2.17646]],"x18":[[5,"Tracks checked. Ready to move.",33,10.24,2.52476]],"e19":[[1,"Water reserve is low. Bring up the pumps.",33,12.84776,2.79863]],"x19":[[1,"Reservoir back to working level.",33,15.72939,1.66725]],"e20":[[2,"Queue all the way back to the bridge.",33,17.47964,1.61555]],"x20":[[2,"Causeway traffic moving freely.",33,19.17819,1.59968]],"e21":[[4,"Survey flight crossing the lagoon.",33,20.86086,1.97909]],"x21":[[4,"Research aircraft leaving the sector.",33,22.92295,2.23419]],"e22":[[4,"Boat crew ready for a practice pickup.",33,25.24014,2.32739]],"x22":[[4,"Exercise complete. Returning to the field.",33,27.65052,3.29918]],"e23":[[5,"Service boat alongside the lighthouse.",33,31.0327,2.07895]],"x23":[[5,"Light is back in service.",33,33.19465,1.73469]],"e24":[[3,"Look east. We've got meteors overhead.",34,0,2.92902]],"x24":[[3,"Last of the meteors fading now.",34,3.01202,1.9907]],"e26":[[5,"Two school groups coming to the viewing deck.",34,8.94313,2.23451]],"x26":[[5,"Last school bus is leaving the gate.",34,11.26063,1.90943]],"e27":[[0,"One final trip to the display garden.",34,13.25306,1.83174]],"x27":[[0,"Vehicle retired. Thanks to the hangar team.",34,15.1678,2.55269]],"e28":[[0,"This flight sets a new mark for reuse.",34,17.80349,1.89002]],"x28":[[0,"Record entered in the flight log.",34,19.77651,1.50634]],"e29":[[5,"Keeping the high bay open through the night.",34,21.36585,2.1068]],"x29":[[5,"Night crew has finished in the high bay.",34,23.55565,1.97142]],"e30":[[2,"Inspection team at the checkpoint. Hold access.",34,25.61007,2.91981]],"x30":[[2,"Inspectors are clear of the access road.",34,28.61288,1.91505]],"e31":[[3,"Waves across the sea wall. Close the coast path.",34,30.61093,3.29101]],"x31":[[3,"Water receding. Reopen the coast path.",35,0,3.09364]],"e32":[[2,"Flight, your signal is breaking up.",35,3.17664,1.56299]],"x32":[[2,"Reading you loud and clear now.",35,4.82263,1.64793]],"e33":[[0,"Change of payload. Check the revised manifest.",35,6.55356,2.95646]],"x33":[[0,"New payload assignment confirmed.",35,9.59302,1.71401]],"e34":[[0,"Tight schedule today. Two flights on the board.",35,11.39002,2.67487]],"x34":[[0,"Second window is on the books.",35,14.14789,1.47514]],"e35":[[0,"Welcome back to all our former crews.",35,15.70603,1.8111]],"x35":[[0,"Thanks to everyone who came out today.",35,17.60014,1.82843]],"n0":[[6,"Zero.",35,19.51156,0.78326]],"n1":[[6,"One.",35,20.37782,0.73682]],"n2":[[6,"Two.",35,21.19764,0.62072]],"n3":[[6,"Three.",35,21.90136,0.66716]],"n4":[[6,"Four.",35,22.65152,0.50462]],"n5":[[6,"Five.",35,23.23914,0.62072]],"n6":[[6,"Six.",36,0,0.69038]],"n7":[[6,"Seven.",36,0.77338,0.79487]],"n8":[[6,"Eight.",36,1.65125,0.63233]],"n9":[[6,"Nine.",36,2.36658,0.72521]],"n10":[[6,"Ten.",36,3.17478,0.53945]],"w0_0":[[3,"Wind calm.",36,3.79723,1.11995]],"w1_5":[[3,"Wind from the north at 5 knots.",36,5.00018,2.14163]],"w1_10":[[3,"Wind from the north at 10 knots.",36,7.22481,2.03714]],"w1_15":[[3,"Wind from the north at 15 knots.",36,9.34494,2.25773]],"w1_20":[[3,"Wind from the north at 20 knots.",36,11.68567,2.2229]],"w1_25":[[3,"Wind from the north at 25 knots.",36,13.99156,2.42027]],"w1_30":[[3,"Wind from the north at 30 knots.",36,16.49483,2.16485]],"w2_5":[[3,"Wind from the northeast at 5 knots.",36,18.74268,2.30417]],"w2_10":[[3,"Wind from the northeast at 10 knots.",36,21.12984,2.29256]],"w2_15":[[3,"Wind from the northeast at 15 knots.",36,23.5054,2.40729]],"w2_20":[[3,"Wind from the northeast at 20 knots.",37,0,2.339]],"w2_25":[[3,"Wind from the northeast at 25 knots.",37,2.422,2.66407]],"w2_30":[[3,"Wind from the northeast at 30 knots.",37,5.16907,2.36222]],"w3_5":[[3,"Wind from the east at 5 knots.",37,7.61429,1.9907]],"w3_10":[[3,"Wind from the east at 10 knots.",37,9.68798,2.03714]],"w3_15":[[3,"Wind from the east at 15 knots.",37,11.80812,2.2229]],"w3_20":[[3,"Wind from the east at 20 knots.",37,14.11401,2.06036]],"w3_25":[[3,"Wind from the east at 25 knots.",37,16.25737,2.42027]],"w3_30":[[3,"Wind from the east at 30 knots.",37,18.76063,2.11841]],"w4_5":[[3,"Wind from the southeast at 5 knots.",37,20.96204,2.23451]],"w4_10":[[3,"Wind from the southeast at 10 knots.",37,23.27955,2.2229]],"w4_15":[[3,"Wind from the southeast at 15 knots.",37,25.58544,2.46671]],"w4_20":[[3,"Wind from the southeast at 20 knots.",37,28.13515,2.43188]],"w4_25":[[3,"Wind from the southeast at 25 knots.",37,30.65002,2.66407]],"w4_30":[[3,"Wind from the southeast at 30 knots.",37,33.3971,2.32739]],"w5_5":[[3,"Wind from the south at 5 knots.",38,0,2.11841]],"w5_10":[[3,"Wind from the south at 10 knots.",38,2.20141,2.03714]],"w5_15":[[3,"Wind from the south at 15 knots.",38,4.32154,2.23451]],"w5_20":[[3,"Wind from the south at 20 knots.",38,6.63905,2.09519]],"w5_25":[[3,"Wind from the south at 25 knots.",38,8.81723,2.47832]],"w5_30":[[3,"Wind from the south at 30 knots.",38,11.37855,2.19968]],"w6_5":[[3,"Wind from the southwest at 5 knots.",38,13.66122,2.32739]],"w6_10":[[3,"Wind from the southwest at 10 knots.",38,16.07161,2.18807]],"w6_15":[[3,"Wind from the southwest at 15 knots.",38,18.34268,2.40866]],"w6_20":[[3,"Wind from the southwest at 20 knots.",38,20.83433,2.1068]],"w6_25":[[3,"Wind from the southwest at 25 knots.",38,23.02413,2.53637]],"w6_30":[[3,"Wind from the southwest at 30 knots.",38,25.64349,2.39705]],"w7_5":[[3,"Wind from the west at 5 knots.",38,28.12354,2.07197]],"w7_10":[[3,"Wind from the west at 10 knots.",38,30.2785,1.94426]],"w7_15":[[3,"Wind from the west at 15 knots.",38,32.30576,2.1068]],"w7_20":[[3,"Wind from the west at 20 knots.",39,0,2.08358]],"w7_25":[[3,"Wind from the west at 25 knots.",39,2.16658,2.38544]],"w7_30":[[3,"Wind from the west at 30 knots.",39,4.63501,2.11841]],"w8_5":[[3,"Wind from the northwest at 5 knots.",39,6.83642,2.36222]],"w8_10":[[3,"Wind from the northwest at 10 knots.",39,9.28163,2.25773]],"w8_15":[[3,"Wind from the northwest at 15 knots.",39,11.62236,2.35061]],"w8_20":[[3,"Wind from the northwest at 20 knots.",39,14.05596,2.40866]],"w8_25":[[3,"Wind from the northwest at 25 knots.",39,16.54762,2.66407]],"w8_30":[[3,"Wind from the northwest at 30 knots.",39,19.29469,2.339]],"r0":[[0,"Flight, standing by.",39,21.71669,1.53736]],"r1":[[1,"Pad, standing by.",39,23.33705,1.43868]],"r2":[[2,"Range, standing by.",39,24.85873,1.2936]],"r3":[[3,"Weather, standing by.",39,26.23533,1.6424]],"r4":[[4,"Recovery, standing by.",39,27.96073,1.77591]],"r5":[[5,"Ground, standing by.",39,29.81964,1.39555]]},SPEAKER=['Flight','Pad','Range','Weather','Recovery','Ground','Speakers'],CHANNEL=[1,2,3,4,3,2,0],
mixNames=['All','Rocket','Aircraft','Machines','Sea','Weather','People','Radio','Speakers'];
function ears(s,a,o){
 let p=[ [10,4,17],[-10,2.5,18],[42,15,-16],[-38,4,0],[22,21,-2],[a[0].x,a[0].y+18,a[0].z],camID===0?[roam.x,21/zoom,roam.z]:view.position.toArray()][o.seat];
 return {x:p[0],y:p[1],z:p[2]}
}
const tones={
 sub:[39,31,.82],core:[68,68,.6],growl:[116,129,.76],roar:[380,354,.87],air:[1740,1302,.87],snap:[3220,5350,.6],scream:[824,120,.48],
 vent:[4880,3100,.75],valve:[2340,730,.61],ice:[8254,4822,.73],pipe:[374,58,.65],
 sea:[370,387,.7],surf:[1860,1300,.56],gust:[234,183,.72],leaves:[4620,3305,.69],fence:[871,42,.69],wire:[1291,33,.75],
 wall:[693,1250,.66],pump:[78,37,.56],waterfall:[187,213,.7],spray:[3520,2180,.8],drain:[552,319,.6],
 steel:[1137,566,.8],gravel:[871,759,.57],wet:[2231,1685,.7],road:[392,313,.48],rubber:[1662,530,.69],
 fan:[112,68,.83],electric:[310,39,.61],diesel:[51,36,.79],lattice:[388,105,.73],motor:[165,93,.78],belt:[280,242,.73],
 rotor:[45,76,.64],wash:[189,166,.7],turbine:[1620,72,.72],jet:[570,397,.7],cockpit:[84,48,.49],
 rain:[2140,2217,.8],hail:[4000,1323,.6],awning:[430,681,.71],window:[3027,1247,.71],puddle:[567,443,.78],roof:[940,831,.71],sizzle:[6503,5383,.72],grass:[5300,2943,.76],
 crowd:[493,270,.84],cheer:[887,471,.59],insect:[7270,86,.74],static:[2323,1110,.67],carrier:[3483,1843,.58],resonate:[140,49,.8],weld:[2674,3994,.86],cabin:[749,831,.63],sonde:[476,59,.72]
};
const hits={
 clack:[100,.21,.4],tread:[151,.35,.48],shoe:[206,.16,.55],tap:[2400,.044,.4],step:[330,.11,.21],bell:[1470,.58,1],shutter:[2188,.14,.28],gate:[550,.67,1],alarm:[880,.46,1],strike:[112,.76,.21],
 clang:[593,.8,.87],lock:[129,.33,.54],relay:[1850,.13,.16],drop:[1110,.156,.66],splash:[681,.39,.2],foam:[2478,1.6,.1],boom:[56,2.32,.34],blast:[87,1.58,.19],crash:[184,1.3,.1],rumble:[48,5.55,.45],
 crack:[2138,.21,.24],bird:[1700,.32,.98],tern:[1180,.53,.84],heron:[720,.25,.52],gull:[1420,.71,.77],duck:[574,.28,.59],frog:[361,.36,.9],horn:[179,2.1,.86],skid:[974,.25,.27],beep:[842,.36,.95],
 squelch:[1986,.121,.09],open:[1344,.058,.37],close:[993,.072,.21],chime:[880,1.33,.98],keyboard:[1810,.059,.29],lever:[617,.19,.5],door:[196,.64,.37],knock:[127,.31,.35],cup:[2652,.34,.87],click:[1500,.081,.31],
 whistle:[1155,.64,.92],radio:[1230,.114,.87],pulse:[393,.13,.74],tick:[2666,.12,.49],fizz:[3437,.6,.12],breath:[1190,.45,.09],thud:[82,.6,.37],gear:[361,.39,.41],blade:[90,.115,.32],chord:[220,8,.99]
};
const slew=(p,v,t,d=.08)=>{if(Number.isFinite(v))p.setTargetAtTime(v,t,d)};
class Soundstage{
 constructor(){
  this.on=false;this.ctx=null;this.voices=new Map();this.banks=new Map();this.started=new Map();this.lib=new Map();this.ones=new Set();this.air=[];this.queue=[];this.last={};this.next={};this.busy=0;this.prev=-1;this.seq=0;this.lastTime=0;this.lastSeen=0;this.skip=0;
 }
 gain(to,v=1){let a=this.ctx.createGain();a.gain.value=v;a.connect(to);return a}
 filter(to,kind,f,q=.7){let a=this.ctx.createBiquadFilter();a.type=kind;a.frequency.value=f;a.Q.value=q;a.connect(to);return a}
 async open(o){
  if(!this.ctx){
   let c=this.ctx=new AudioContext({latencyHint:'interactive'});
   this.meter=this.gain(LW.output(c),1);
   this.limit=c.createDynamicsCompressor();let lim=this.limit;lim.threshold.value=-6;lim.ratio.value=16;lim.knee.value=4;lim.attack.value=.002;lim.release.value=.31;
   let clip=c.createWaveShaper();clip.curve=Float32Array.from({length:2049},(_,i)=>Math.tanh(1.1*(i/1024-1))*.97);lim.connect(clip);clip.connect(this.meter);
   this.eq=this.filter(lim,'peaking',179,.9);this.master=this.gain(this.eq,0);this.bed=this.gain(this.master);
   this.buses=mixNames.map((_,i)=>this.gain([7,8].includes(i)?this.master:this.bed,0));
   this.echo=this.gain(this.bed,.19);
   for(let j=0;j<7;j++){
    let tap=c.createDelay(.61);tap.delayTime.value=[.027,.043,.071,.119,.184,.311,.47][j];let pan=c.createStereoPanner();pan.pan.value=sin(j*17)*.89;
    this.echo.connect(tap);tap.connect(this.filter(pan,'lowpass',5100/(1+j*.71)));pan.connect(this.gain(this.master,.32/(1+.44*j)))
   }
   this.masterRadio=this.filter(this.filter(this.buses[7],'lowpass',3820,.78),'highpass',273,.63);
   this.pa=this.filter(this.buses[8],'bandpass',1280,.53);
   let d=c.createDelay();d.delayTime.value=.149;this.pa.connect(d);d.connect(this.gain(this.buses[8],.15));
   for(let i=0;i<10;i++)this.noise(i);
  }
  await this.ctx.resume();this.on=true;this.apply(o);
  this.bank(VOICE.welcome[0][2]);this.bank(VOICE.n10[0][2]);
 }
 apply(o){
  let c=this.ctx;if(!c)return;let t=c.currentTime;
  const m=o.mix,air=high?.05:1;slew(this.master.gain,this.on?m.vol*1.1:0,t,.033);
  // Above the air there is almost nothing to hear but the radio
  this.buses.forEach((b,i)=>slew(b.gain,[1,.87*m.rocket*(high?.10:1),.72*m.machine*air,.69*m.machine*air,.77*m.weather*air,.67*m.weather*air,.67*m.crowd*air,.95*m.speech,.68*m.speech*air][i],t,.35));
  slew(this.echo.gain,[.13,.06,.15,.26,.22,.035,.139][o.seat],t)
 }
 async bank(i){
  if(this.banks.has(i))return this.banks.get(i);
  let p=fetch(new URL('voices-'+i+'.mp3',import.meta.url)).then(r=>r.arrayBuffer()).then(b=>this.ctx.decodeAudioData(b));this.banks.set(i,p);if(this.banks.size>6)this.banks.delete(this.banks.keys().next().value);
  try{return await p}catch(e){this.banks.delete(i);throw e}
 }
 noise(i){
  let c=this.ctx,key='$'+i,r=rng(7+i*457),rate=22050,b=c.createBuffer(1,rate*(3.1+i*.19)|0,rate),a=b.getChannelData(0);
  let brown=0,last=0;
  for(let j=0;j<a.length;j++){
   let w=r()*2-1;brown=.977*brown+.17*w;let t=j/rate,x=j/a.length;
   let v=[w,brown,.4*w+.73*brown,w*(r()>.996?1:.02),w*.23+.41*sin(TAU*x*183)+.2*sin(TAU*x*367),(.55*brown+.32*w)*(.19+.81*Math.pow(.5+.5*sin(TAU*x*47),4)),w*(.68+sin(TAU*x*3)*.18+sin(TAU*x*7)*.13),w*(r()>.949?1:.12),brown*.37+.27*sin(TAU*x*414),.34*brown+.46*w][i];
   a[j]=cl(v,-.99,.99)*cl(Math.min(j,a.length-1-j)/440)
  }
  this.lib.set(key,b);return b
 }
 sample(key){
  if(this.lib.has(key))return this.lib.get(key);
  let [freq,len,pure]=hits[key],sr=22050,c=this.ctx,b=c.createBuffer(1,Math.floor(sr*len),sr),a=b.getChannelData(0),rand=rng(key.charCodeAt(0)*311+key.length),theta=0,smooth=0,song=key==='chord',bird=['bird','tern','heron','gull','duck','frog'].includes(key),siren=['alarm','gate','horn'].includes(key);
  for(let j=0;j<a.length;j++){
   let u=j/a.length,t=j/sr;
   theta+=TAU*freq/sr*(bird?1+.23*sin(6*u)+.07*sin(38*u):siren?1+.037*sin(7*u):song?1+.002*sin(3*t):1+.21*Math.exp(-u*8));
   let z=2*rand()-1;smooth+=cl(freq*.00061,.011,.82)*(z-smooth);
   let wave=.55*sin(theta)+.22*sin(theta*2.005)+.11*sin(theta*3.013);
   if(song)wave=.38*sin(theta)+.21*sin(theta*.501)+.155*sin(theta*1.498)+.11*sin(theta*1.0023);
   let env=song?sin(u*PI)**2:cl(t/.003)*cl((len-t)/.026)*(siren||bird?sin(u*PI)**.4:Math.exp(-4.7*u));
   let sig=wave*pure+cl(smooth*(freq<200?5:2),-1,1)*(1-pure);
   a[j]=sig*env
  }
  this.lib.set(key,b);return b
 }
 play(buffer,to,gain,at,rate=1,off=0,len=0,pan=0){
  if(this.ones.size>42||!this.on||gain<.0002)return;
  let c=this.ctx,b=c.createBufferSource(),g=this.gain(to,gain),p=c.createStereoPanner();p.pan.value=cl(pan,-1,1);
  b.buffer=buffer;b.playbackRate.value=rate;b.connect(p);p.connect(g);this.ones.add(b);
  b.onended=()=>{b.disconnect();p.disconnect();g.disconnect();this.ones.delete(b)};
  if(len)b.start(at,off,len);else b.start(at,off);
  return b
 }
 hit(k,b,g,delay=0,rate=1,pan=0){
  if(this.on)return this.play(this.sample(k),this.buses[b],g,this.ctx.currentTime+Math.max(0,delay),rate,0,0,pan)
 }
 every(k,period,fn){let t=this.ctx.currentTime;if(t>=(this.next[k]||0)){this.next[k]=t+period;fn()}}
 spatial(pos){
  let l=this.listener,d=Math.hypot(pos.x-l.x,(pos.y||0)-l.y,pos.z-l.z),dx=pos.x-l.x,dz=pos.z-l.z,cover=0;
  for(let j=1;j<6;j++){
   let u=j/6,x=l.x+u*dx,z=l.z+u*dz,h=mix(l.y,pos.y||0,u);
   if(x<-25&&x>-50&&abs(z)<9&&h<11&&this.seat!==3||x>-18&&x<-2&&abs(z-18)<4&&h<5&&this.seat!==1){cover=.63;break}
  }
  if(this.seat===1&&d>9)cover=.78;if(this.seat===5&&d>20)cover=.84;
  if(this.seat===3&&d>16)cover=this.s.p===1?.32:.67;
  return {d,v:(1-.68*cover)/(1+d*.044),pan:cl((dx*this.right.x+dz*this.right.z)/(d+3),-.92,.92),cut:cl(16500*(1-cover)**2/(1+d*.014),430,18000)}
 }
 loop(id,key,b,amp,rate=1,pos=null,variant=0,pan=0){
  let c=this.ctx,t=c.currentTime,voice=this.voices.get(id),[hz,bw]=tones[key],q=pos?this.spatial(pos):{pan,d:0,v:1,cut:16800};
  if(amp*q.v<.00015)return;
  if(!voice){
   let src=c.createBufferSource(),g=this.gain(this.buses[b],0),st=c.createStereoPanner(),f=this.filter(st,'lowpass',q.cut),tone=this.filter(f,'bandpass',hz,cl(hz/bw,.4,29));
   let send=this.gain(this.echo,.2);g.connect(send);
   src.buffer=this.lib.get('$'+variant);src.loop=true;src.connect(tone);st.connect(g);src.start(t,mod(this.voices.size*1.327,src.buffer.duration));
   voice={src,g,st,f,tone,send,last:q.d,stamp:t};this.voices.set(id,voice)
  }
  let {src,g,st,f,tone}=voice,v=(voice.last-q.d)/Math.max(.04,t-voice.stamp),doppler=cl(1+v*.0023,.83,1.19);
  voice.stamp=t;voice.last=q.d;voice.used=true;
  slew(g.gain,amp*q.v,t,.066);slew(st.pan,q.pan,t,.11);slew(f.frequency,q.cut,t,.13);slew(tone.frequency,cl(hz*rate*doppler,22,10000),t);
  slew(src.playbackRate,cl(rate*doppler,.38,2.2),t,.09)
 }
 clear(){
  this.queue.length=0;this.busy=0;this.seq++;this.pending=false;this.sub=null;
  if(this.speaking){try{this.speaking.stop()}catch{}this.speaking=null}
  if(this.ctx){this.bed.gain.setTargetAtTime(1,this.ctx.currentTime,.12)}
 }
 cue(event,s,o){
  let [key,priority,delay,t,p,id]=event;
  if(key==='#thunder'){let lag=.45+abs(s.bolt-(this.listener?.x||0))*.042;
   this.hit('crash',5,.44,lag,1,s.bolt/52);for(let i=0;i<4;i++)this.hit('rumble',5,.32,lag+.22*i*i,.72+.13*i,sin(i));return}
  if(!VOICE[key])return;
  let options=VOICE[key],k=mod((this.last[key]??-1)+1,options.length);this.last[key]=k;
  let [who,line,pack,start,len]=options[k];
  if(o.channel&&CHANNEL[who]&&CHANNEL[who]!==o.channel)return;
  if(o.speed>2&&priority<2||o.speed>1&&priority===5&&Number(key.slice(1))%5!==0)return;
  let now=performance.now()/1000;
  if(this.queue.length>7)this.queue.shift();
  this.queue.push({key,who,line,pack,start,len,priority,p,id,t,after:now+delay,expiry:now+delay+(priority===5?.64:7)});
  if(priority>=4&&this.sub&&(this.sub.priority<priority||priority===4&&this.sub.priority===5)){if(this.speaking)try{this.speaking.stop()}catch{}this.busy=0}
 }
 valid(a,s,now){
  if(now>a.expiry||a.id!==s.id||s.t-a.t>(a.priority===5?.9:12))return false;
  if((a.priority===5||['go','count','release','padgo'].includes(a.key))&&(s.bad||s.manual||s.p===9&&s.reasons))return false;
  if(a.key==='go'&&(!s.clear||s.p!==8&&s.p!==9))return false;
  return a.priority<4||a.p===s.p
 }
 async radio(s,o){
  let now=performance.now()/1000;if(this.busy>now||this.pending)return;
  this.queue=this.queue.filter(a=>this.valid(a,s,now)).sort((a,b)=>b.priority-a.priority);
  let i=this.queue.findIndex(a=>a.after<=now);if(i<0)return;
  let a=this.queue.splice(i,1)[0],seq=this.seq;
  let decoded=null;this.pending=true;
  try{if(this.on)decoded=await this.bank(a.pack)}catch{this.skip++}finally{this.pending=false}
  if(seq!==this.seq||!this.valid(a,s,performance.now()/1000))return;
  let pa=a.who===6,secs=a.len+.12;
  this.busy=performance.now()/1000+secs;this.sub=a;
  record(this.air,[SPEAKER[a.who],a.line,s.h*60],24);caption(SPEAKER[a.who],a.line,s.h*60,secs);
  if(!decoded||!this.on||/T Minus/.test(a.line))return;
  let c=this.ctx,t=c.currentTime+.014,g=s.ev===32?.33:1;
  if(!pa){this.hit('open',7,.11);this.hit('squelch',7,.064,a.len+.02);this.hit('close',7,.08,a.len+.09)}
  this.speaking=this.play(decoded,pa?this.pa:this.masterRadio,g*(pa?1.36:1.59),t+.024,a.priority===5?1.08:1,a.start,a.len,pa?-.16:0)
 }
 tick(s,a,o){
  let now=performance.now()/1000;
  for(let event of s.out.splice(0))this.cue(event,s,o);
  if(this.sub&&this.busy<now)this.sub=null;
  if(this.sub&&['go','count','release','padgo'].includes(this.sub.key)&&(s.bad||s.manual)){
   if(this.speaking)try{this.speaking.stop()}catch{}
   this.busy=0;this.sub=null
  }
  this.radio(s,o);if(!this.ctx||!this.on)return;
  let c=this.ctx,t=c.currentTime;if(t-this.lastTime<.042)return;
  this.lastTime=t;this.s=s;this.seat=o.seat;this.listener=ears(s,a,o);
  this.right=o.seat===6?new V().setFromMatrixColumn(view.matrixWorld,0):new V(...(o.seat===2?[-1,0,0]:[1,0,0]));
  let indoor=o.seat===1||o.seat===3||o.seat===5,out=indoor?.19:1,rev=1,
  wind=s.wind/16,p=s.p,e=s.firing,gate=s.locked,shore={x:-9,y:.1,z:31},tower={x:24,y:9,z:0},pad={x:29,y:2,z:0},shed={x:-34,y:4,z:3},pub={x:9,y:2,z:16},d=this.spatial(pad),
  waves=.68+.26*sin(t*.37)+.09*sin(t*.721),breeze=.68+.21*sin(t*.44)+.09*cos(t*.81);
  slew(this.bed.gain,this.busy>now?.51:1,t,.16);
  this.loop('shore','sea',4,.34*waves*out,.76,shore,1);
  this.loop('surf','surf',4,.123*waves*out,.86,null,6,-.75);
  this.loop('wash','surf',4,.1*(1.2-waves*.56)*out,1.11,null,9,.63);
  this.loop('trees','leaves',4,.056*wind*breeze*out,.91,null,6,-.51);
  this.loop('wind','gust',4,.183*(.26+wind)*breeze*out,.76+.19*wind,null,1,.4*sin(t*.18));
  this.loop('wire','wire',4,.22*cl(wind-.75)*breeze,1,tower,6);
  this.loop('fan','fan',3,indoor?.13:.027,.98,null,8,-.31);
  this.loop('bunker','electric',3,o.seat===1?.051:0,1,null,4);
  this.loop('dish','lattice',3,.14,1,{x:42,y:16,z:-16},4);
  this.loop('doors','belt',3,p===1||p===16?.34:0,.96,shed,4);
  this.loop('weld','weld',3,sin(s.t*2.21)>.22?.123:0,1,shed,7);
  this.loop('pump','pump',3,s.wetPad?.67:.06,1.25,pad,8);
  this.loop('cascade','waterfall',3,s.wetPad?1.06:0,.84,pad,1);
  this.loop('spray','spray',3,s.wetPad?.46:0,.84,pad,0);
  this.loop('drain','drain',3,.28*s.wet,1.15,{x:44,z:25},1);
  let vent=s.ev===4?.86:p>=4&&p<=9?.23+.12*sin(t*.77):.013;
  this.loop('frost','vent',3,vent,.94,tower,0);this.loop('valve','valve',3,vent*.61,1.18,tower,7);
  this.loop('water','sizzle',5,s.rain*s.heat*.37,1,pad,0);
  for(let i=0;i<2;i++)this.loop('rain'+i,'rain',5,out*s.rain*.18,.9+i*.18,null,i?7:0,i?-.76:.76);
  this.loop('hard','puddle',5,s.rain*.39,1,pad,7);
  this.loop('roof',['awning','window','hail','roof','roof','window','grass'][o.seat],5,s.rain*(indoor?.68:.26),1,null,3,.17);
  this.loop('rotor','rotor',2,s.heli?.93:0,1.1,a[3],5);
  this.loop('slap','wash',2,s.heli?.66:0,1.1,a[3],5);
  this.loop('spool','turbine',2,s.heli?.37:0,1.3,a[3],6);
  this.loop('plane','jet',2,s.plane?.71:0,.89,a[7],6);
  this.loop('dart','scream',2,s.dart>19?.74:0,1.4,a[2],0);
  this.loop('drone','sonde',2,s.sonde?.28:0,1.4,a[6],4);
  this.loop('boat','diesel',3,.34,.8,a[8],8);
  this.loop('treads','motor',3,s.fastWork?.47:0,1,a[1],4);
  if(s.fastWork)this.every('track',.284,()=>{let q=this.spatial(a[1]);this.hit('tread',3,.56*q.v,0,.91,q.pan);this.hit('shoe',3,.34*q.v,.1,1.14,q.pan)});
  let near=s.trucks.map((v,i)=>[v,i,s.truck(i)]).filter(([v])=>v.visible&&v.engine).sort((a,b)=>dist(a[2],this.listener)-dist(b[2],this.listener)).slice(0,5);
  this.fleetState??=[];
  for(let v of s.trucks){
   let i=v.i,at=this.spatial(v),state=v.state,old=this.fleetState[i];
   if(old&&old!==state&&v.visible){
    if(state==='Starting'){this.hit('lock',3,.32*at.v,0,.83,at.pan);this.hit('tread',3,.19*at.v,.14,.62,at.pan)}
    if(state==='Working'||state==='Parked'){this.hit('clack',3,.23*at.v,.24,.79,at.pan);this.hit('relay',3,.11*at.v,.42,1,at.pan)}
    if(v.hold&&i<12)this.hit('foam',3,.08*at.v,0,1.78,at.pan)
   }
   this.fleetState[i]=state
  }
  for(let [v,i,pos] of near){
   let at=this.spatial(v);
   if(v.job&&legs(v)[v.step].reverse&&v.v>.08&&i<12)this.every('reverse'+i,.91,()=>this.hit('beep',3,.115*at.v,0,1,at.pan));
   if(v.turn)this.every('turn'+i,.48,()=>this.hit('relay',3,.064*at.v,0,1.09,at.pan));
   if(i===7&&v.v>.2)this.loop('brush','gravel',3,.17,.89,pos,2);
   if(v.state==='Working'&&[2,5,10].includes(i))this.loop('power'+i,'pump',3,.28,.94,pos,3);

   let load=v.v/4.2,rpm=.76+load*.49+.036*i;
   this.loop('car'+i,i===1||i===4||i>=12?'motor':'diesel',3,.19+load*.16,rpm,pos,i%2?4:8);
   this.loop('roll'+i,'road',3,(1-s.wet)*load*.22,.87+load*.13,pos,1);
   this.loop('tyre'+i,'wet',3,s.wet*load*.18,rpm,pos,7)
  }
  if(this.prev!==p){
   let lag=d.d/coast.SPEED;
   if(p===7)for(let j=0;j<3;j++)this.hit('gate',3,.22,lag+j*.94,1+j*.012);
   if(p===10||p===13){
    this.ign=t+lag;this.hit('blast',1,.85,lag);this.hit('boom',1,.71,lag+.03,.9);this.hit('strike',1,.44,lag+.23)
   }
   if(p===12){this.hit('boom',1,.42,lag+3.48);this.hit('boom',1,.36,lag+3.69,1.13)}
   if(p===14)this.hit('lock',3,.44,.12,.65);
   if(p===1||p===2||p===4||p===16)this.hit('clang',3,.34,.21,.78);
   if(p===5)this.hit('fizz',3,.36,.3,1.23);
   this.prev=p
  }
  let engine=e?cl((t-(this.ign||0))*3.47)*rev*(s.titan?1.32:1):0;
  for(let [k,amp,v] of [['sub',1.8,1],['core',1.83,5],['growl',1.06,8],['roar',1.34,1],['air',.62,0],['snap',1.13,3]]){
   this.loop('rocket'+k,k,1,engine*amp,.86+cl(s.f.twr*.09)+.031*sin(t*8.2),a[0],v)
  }
  this.loop('burn','resonate',1,s.heat*.35,1,pad,1);
  this.loop('cheer','cheer',6,((p===10||p===14)&&s.age<7?1.1:.03),1+.1*sin(t*.83),pub,1);
  this.loop('crowd','crowd',6,(s.pack?.46:.26)*(.7+.2*sin(t*1.5)),1,pub,6);
  this.loop('moths','insect',6,s.sun<0?.037*out:0,.96+.021*sin(t*5),null,0,.62);
  this.loop('hiss','static',7,this.sub?.041:0,1,null,0);
  // Secondary sources are placed where the corresponding machinery or surface is visible.
  this.loop('cable','fence',4,.27*cl(wind-.41),1+.13*breeze,{x:27,z:25,y:2},6);
  this.loop('mast','pipe',3,vent*.7,.88,tower,1);
  this.loop('cold','ice',3,s.season===3?vent*.32:0,1,tower,7);
  this.loop('generator','electric',3,s.ev===15?.58:.065,.95,shed,4);
  this.loop('apron','gravel',3,s.fastWork?.26:0,.91,a[1],1);
  this.loop('belts','steel',3,s.fastWork?.36:0,.81,a[1],7);
  if(near.length)this.loop('rubber','rubber',3,near[0][0].v*.035,.92,near[0][2],6);
  this.loop('hanger','cabin',3,o.seat===3?.12:0,.98,null,6,-.22);
  this.loop('curtain','wall',3,s.wetPad?.37:0,1.07,pad,9);
  this.loop('hull','cockpit',1,o.seat===5?.3+engine*.7:0,1,null,1);
  this.loop('radiohz','carrier',7,this.sub?.024:0,1,null,6);
  let nearPub=this.spatial(pub),nearShop=this.spatial(shed),nearFlight=this.spatial(a[0]);
  if(s.heli)this.every('whop',.106,()=>{let q=this.spatial(a[3]);this.hit('blade',2,.22*q.v,0,.89,q.pan)});
  if(e)this.every('bursts',.09+Math.random()*.25,()=>this.hit('crack',1,nearFlight.v*.47,0,.52+Math.random()*.79,nearFlight.pan));
  if(s.rain>.23)this.every('gutters',.36+Math.random()*1.21,()=>{
   this.hit('splash',5,.091*s.rain,.18,.62+Math.random(),sin(t));
   this.hit('tap',5,.076*s.rain,0,1.17,cos(t))
  });
  if(s.heat>.15&&!e)this.every('pings',.9+3*Math.random(),()=>this.hit('tick',3,.28*d.v,0,.64+.54*Math.random(),d.pan));
  this.every('ship',95+Math.random()*125,()=>{if(o.ext)this.hit('horn',4,.065,.21,.75,.61)});
  this.every('equipment',3.6+Math.random()*11,()=>{
   let key=['cup','lever','door','bell','beep','relay','thud','gear','skid','click'][Math.floor(Math.random()*10)];
   let spot=['bell','cup','click','door'].includes(key)?nearPub:nearShop;
   this.hit(key,3,.18*spot.v,.025,.92+.18*Math.random(),spot.pan)
  });
  this.every('listener',7+Math.random()*17,()=>{
   if(o.seat===5)this.hit('breath',6,.086);
   if(o.seat===1)this.hit('radio',3,.045);
   if(s.pack)this.hit('whistle',6,nearPub.v*.091,.26,.94,nearPub.pan)
  });
  if(s.service===2)this.every('tender',1.28,()=>this.hit('foam',3,.31*d.v,.1,.86,d.pan));
  if(gate&&p===7)this.every('alert',2.41,()=>this.hit('alarm',8,.086*d.v,0,.89,d.pan));
  if(s.p===9&&s.age>16)this.every('clock',1,()=>this.hit('pulse',8,.04));

  this.every('small',1.17+Math.random()*2.61,()=>{
   let k=Math.random(),m=k<.21?'step':k<.41?'clack':k<.56?'drop':k<.73?'shutter':k<.88?'gear':'knock',at=this.spatial(k>.56?pub:shed);
   this.hit(m,k>.56?6:3,.16*at.v,.03,.8+Math.random()*.42,at.pan);
   if(o.seat===1)this.hit('keyboard',6,.11,0,1.08,-.43)
  });
  this.every('wild',11+Math.random()*16,()=>{if(!e&&s.rain<.5){let side=sin(t);let key=s.sun<0?'frog':['gull','heron'][Math.floor(Math.random()*2)];this.hit(key,6,.045*out,0,.98,side)}});
  for(let [id,v] of this.voices){
   if(!v.used)slew(v.g.gain,0,t,.04);
   if(t-v.stamp>1.6){v.src.stop();for(let key of ['src','g','st','f','tone','send'])v[key].disconnect();this.voices.delete(id)}
   v.used=false
  }

 }
}

// ---- The interface
const storeKey='t-minus.v4',seats=['Viewing stands','Mission control','Range tower','Rocket hall','Top of the tower','On the booster','Where the camera is']
const eventMenu=[11,2,24,15,4,8,12,14,20,21,22,23,26,6,3],sceneMenu=PRESETS
// Seventeen stages fall into the eight steps on the board
const stepOf=[0,1,1,1,1,2,3,3,4,5,6,6,7,7,7,7,7]
let s=new RangeSim(7919),paused=false,cinema=false,resetting=false,storage=true,inspecting=null,lag=0
let pref={raw:false,ext:true,motion:matchMedia('(prefers-reduced-motion:reduce)').matches,subs:true,cuts:true,dark:false,seat:0,channel:0,speed:1,music:false,mix:{vol:.7,rocket:1,machine:1,weather:1,crowd:1,speech:1}}
const audio=new Soundstage()
const data=()=>JSON.stringify({v:4,s,pref})
function take(d){const a=restore(d.s);if(d.v!==4||a.trucks.length!==16||!Number.isFinite(a.h)||!Number.isFinite(a.wind))throw Error();s=a
 for(const k in pref)if(k!=='mix'&&typeof d.pref?.[k]===typeof pref[k])pref[k]=d.pref[k];for(const k in pref.mix)if(Number.isFinite(d.pref?.mix?.[k]))pref.mix[k]=cl(d.pref.mix[k])
 pref.speed=1;if(!seats[pref.seat])pref.seat=0;if(!(pref.channel<5))pref.channel=0;audio.clear()}
try{const v=localStorage.getItem(storeKey);if(v)take(JSON.parse(v))}catch{storage=false;s=new RangeSim(7919)}
const minutes=()=>s.h*60
function save(told){if(resetting)return;try{localStorage.setItem(storeKey,LW.asLeft(data));if(told)LW.saved(s.day+1,minutes())}catch{if(told)LW.cannotSave()}}
addEventListener('pagehide',()=>save());setInterval(()=>save(),12000)

const click=(id,f)=>$(id).onclick=f,pickOf=(id,f)=>$(id).onchange=e=>f(+e.target.value)
const text=(id,v)=>{if($(id).textContent!==String(v))$(id).textContent=v},press=(id,v)=>$(id).setAttribute('aria-pressed',!!v),check=(id,v)=>{if($(id).checked!==!!v)$(id).checked=!!v}
const pickAt=(id,v)=>{if(+$(id).value!==v)$(id).value=v}
function opts(id,a,v,vals){$(id).replaceChildren(...a.map((t,j)=>new Option(t,vals?vals[j]:j)));$(id).value=v}
const row=(a,b)=>{const e=document.createElement('div'),v=document.createElement('b');e.className='data';e.append(a);v.textContent=b;e.append(v);return e}
const fill=(id,rows)=>{const e=$(id),now=rows.map(r=>r.textContent).join('|');if(e.dataset.now===now)return;e.dataset.now=now;e.replaceChildren(...rows)}
// Rows whose names never change only get new values, so nothing is built again each time
const put=(id,list)=>{const e=$(id);if(e.children.length!==list.length){e.replaceChildren(...list.map(([a,b])=>row(a,b)));return}list.forEach(([a,b],i)=>{const c=e.children[i];if(c.firstChild.data!==a)c.firstChild.data=a;if(c.lastChild.textContent!==String(b))c.lastChild.textContent=b})}
// Every figure keeps its own place, so the count does not jump from side to side
function ticking(v){const e=$('countBig');while(e.children.length<v.length)e.append(document.createElement('i'));while(e.children.length>v.length)e.lastChild.remove();[...v].forEach((c,i)=>{const q=e.children[i];if(q.textContent!==c){q.textContent=c;q.className=c===':'?'thin':''}})}
const showing=i=>!$('p'+i).hidden
const pressAll=(id,at)=>[...$(id).children].forEach((e,i)=>{const v=String(i===at);if(e.getAttribute('aria-pressed')!==v)e.setAttribute('aria-pressed',v)})
const sentence=v=>v&&v[0].toUpperCase()+v.slice(1)
const toast=v=>$('note').textContent=LW.plain(v)
let subUntil=0
function caption(who,what,at,secs){if(!who||!pref.subs){$('caption').hidden=true;return}$('caption').hidden=false;$('caption').replaceChildren(...LW.call(who,what,at).childNodes);subUntil=performance.now()+secs*1000+1500}

// ---- Cameras
const zoomBy=f=>{zoom=cl(zoom*f,camID?.6:.5,camID?4:5)}
function selectCam(i,now){
 if(now&&(high||veil)){goalHigh=false;after=camID;veil=0;swap()}
 const goal=!now&&wantHigh(i);if(goal!==high){pickAt('camera',i);anchor=null;travel(goal,i);return}
 if(veil>0&&veil<1){after=i;pickAt('camera',i);return}
 placeCam(i)}
function placeCam(i){camID=i;roomKept='';zoom=1;turnA=turnB=shiftX=shiftY=0;anchor=null;cutAt=performance.now()+14000;if(!i){roam.set(0,0,0);az=.43;el=.57}if(i===FREE){free.set(-34,17,52);az=-.85;el=.2}pickAt('camera',i)}
// Moving inside a fixed view hands you the free camera, exactly where that view stood.
function freeHere(){
 if(!camID||camID===FREE||swings(camID))return true
 const d=persp.getWorldDirection(new V()),at=persp.position.clone(),z=cl(58/persp.fov,.6,4),room=roomOf();selectCam(FREE);roomKept=room;free.copy(at);az=Math.atan2(-d.x,-d.z);el=Math.asin(cl(-d.y,-.98,.98));zoom=z;return true}
let cutAt=0,lastPhase=-1
const wake=()=>{cutAt=performance.now()+20000}
const turnBy=(x,y)=>{if(swings(camID)){turnA=cl(turnA-x*.004,-2.6,2.6);turnB=cl(turnB+y*.003,-.5,.55);return}anchor&&camID&&(anchor=null);const k=camID?-.55:1;az-=x*.007*k;el=cl(el+y*.005*k,camID?-1.4:.14,1.46)}
import('../shared/move.js').then(({steer,slide,within})=>steer({el:canvas,can:freeHere,cursorZoom:()=>!camID,wake,turn:turnBy,
 move:(x,y)=>{
  if(swings(camID)){shiftX=cl(shiftX+x*.05,-22,22);shiftY=cl(shiftY+y*.05,-14,14);return}
  if(camID){const k=.07/zoom;free.x=cl(free.x-x*k*cos(az)-y*k*sin(az),-150,150);free.z=cl(free.z+x*k*sin(az)-y*k*cos(az),-150,150);return}
  anchor=null;const [a,b]=slide(az,el,(cam.right-cam.left)/boxW,x,y);[roam.x,roam.z]=within(roam.x+a,roam.z+b,95)},
 zoom:k=>{const was=zoom;zoomBy(k);return zoom/was},home:()=>{turnA=turnB=shiftX=shiftY=0;selectCam(0)}}))
function follow(name,get){if(!get())return toast(name+' is out of sight right now');selectCam(0);zoom=2.6;anchor=get;toast('Following '+name.replace(/^The /,'the ')+'. Press 0 to come back.')}
// Cinema: the picture follows the work, and cuts to the best seat when a flight starts
function direct(now){
 if(!cinema||!pref.cuts||pref.motion)return
 const list=[0,7,5,10,2,11,0,12,8,9,6],special={9:7,10:0,11:4,12:3,13:2,14:0}[s.p],fresh=lastPhase!==s.p;lastPhase=s.p
 if(fresh&&special!==undefined&&cutAt<now+14500){selectCam(special);cutAt=now+(s.launch?7000:12000);return}
 if(now<cutAt)return
 selectCam(s.launch&&s.f.alt>40?choose([4,4,8],Math.floor(now/7000)):choose(list,Math.floor(now/12000)));cutAt=now+(s.launch?8000:12000)
}

// ---- Small pictures. Every mark is a whole square.
const pen=(id,w,h)=>{const c=$(id);if(c.width!==w){c.width=w;c.height=h}const x=c.getContext('2d');return (a,b,c1,d,col)=>{x.fillStyle=col;x.fillRect(Math.round(a),Math.round(b),Math.round(c1),Math.round(d))}}
const q3=v=>Math.floor(v/3)*3
// The rocket as a list of bands from the engines up: length, width, colour, shaded colour
const bandsOf=(titan,crew)=>[[6,12,'#273950','#1b293b'],[3,14,'#7a8893','#5d6b78'],[33,14,'#fffaf0','#cfd6d6'],[3,14,'#f45a24','#c23d18'],[18,14,'#fffaf0','#cfd6d6'],[9,14,'#33455c','#25344a'],[21,14,'#fffaf0','#cfd6d6'],[3,14,'#f45a24','#c23d18'],[12,crew?12:16,'#f1e7cc','#c9bf9f'],[6,crew?9:14,'#fffaf0','#cfd6d6'],[6,crew?6:10,'#fffaf0','#cfd6d6'],[3,crew?3:5,'#f45a24','#c23d18'],...(crew?[[9,2,'#f45a24','#c23d18']]:[])]
function stack(r,x,y,{up=true,only=99,legs=false,titan=s.titan}={}){let h=0;const list=bandsOf(titan,s.crew);for(let i=0;i<Math.min(only,list.length);i++){const [l,w,c,d]=list[i];if(up){r(x-w/2,y-h-l,w,l,c);r(x+w/2-4,y-h-l,4,l,d)}else{r(x+h,y-w/2,l,w,c);r(x+h,y+w/2-4,l,4,d)}h+=l}
 if(titan)for(const k of [-1,1])up?(r(x+k*12-4,y-66,8,64,'#f1e7cc'),r(x+k*12+1,y-66,3,64,'#c9bf9f'),r(x+k*12-3,y-72,6,6,'#f45a24')):r(x+2,y+k*12-4,64,8,k<0?'#f1e7cc':'#c9bf9f')
 if(up)for(const k of [-1,1]){if(legs)for(let j=0;j<6;j++)r(x+k*(8+j*2)-1,y-14+j*3,3,3,'#273950');else r(x+k*8-1,y-26,3,20,'#33455c')}
 return h}
// What the picture shows while you are up there: the planet's edge, the station and whatever flies
function spaceView(r,w,h,t){
 r(0,0,w,h,'#0e1628');for(let i=0;i<60;i++){const x=q3(n(i)*w),y=q3(n(i+70)*96);r(x,y,i%9?1:3,i%9?1:3,i%3?'#8a9cc4':'#edead8')}
 const day=s.light,edge=x=>112+((x-135)/135)**2*22;for(let x=0;x<w;x+=3){const y=q3(edge(x)),u=x/w+t*.004;r(x,y-12,3,3,day>.4?'#2e4979':'#1a2f4d');r(x,y-9,3,3,day>.4?'#456a93':'#1d3a5e');r(x,y-6,3,3,day>.4?'#6fb6d2':'#22466a');r(x,y-3,3,3,day>.4?'#cfe8e3':'#33788b');r(x,y,3,h-y,day>.4?'#265888':'#16263f');for(let k=0;k<5;k++){const v=sin(u*9+k*2.1)+sin(u*23+k);if(v>.5)r(x,y+3+k*9,3,6,day>.4?k%2?'#fff9e9':'#97b957':k%2?'#33455c':'#fcc34e')}}
 const X=q3(118),Y=q3(54);r(X-69,Y-18,150,3,'#c1c5ba');for(const k of [-66,-39,42,69]){r(X+k,Y-48,12,27,'#456a93');r(X+k,Y-12,12,27,'#456a93');for(let j=0;j<4;j++){r(X+k,Y-45+j*7,12,1,'#fcc34e');r(X+k,Y-9+j*7,12,1,'#fcc34e')}}
 r(X-30,Y-9,21,18,'#f5e6c8');r(X-24,Y-9,3,18,'#ef5421');r(X-9,Y-12,36,24,'#ef5421');r(X-6,Y-9,30,18,'#33788b');r(X,Y-3,3,9,'#ff782e');r(X+9,Y-3,3,9,'#52c5b8');r(X+18,Y-6,3,9,'#ffe375');r(X+27,Y-9,21,18,'#fff9e9');r(X+36,Y-9,3,18,'#265888')
 const g=guest();if(g.home&&!(g.crew&&g.u<SPLIT+DOCK))r(X-42,Y-5,12,9,'#fff9e9'),r(X-45,Y-2,3,3,'#ef5421');if(g.u>SPLIT&&g.u<SPLIT+DOCK){const k=1-(1-cl((g.u-SPLIT)/DOCK))**3;r(mix(250,X-42,k),mix(130,Y-5,k),12,6,'#fff9e9');r(mix(262,X-30,k),mix(131,Y-4,k),3+3*(g.u<27),3,g.u<27?'#a9d6ff':'#ef5421')}
}
function rocketView(){
 const w=270,h=168,r=pen('rocketArt',w,h),night=s.light<.45,p=s.p,t=pref.motion?0:s.t,q=s.q
 if(high)return spaceView(r,w,h,t)
 const sky=night?['#1a2338','#212d49','#2b3a5c','#364a70']:['#5f9fc0','#83bfd0','#a9d6d9','#cfe8e0']
 const fire=(x,y,l)=>{for(let j=0;j<l;j+=3){const u=j/l,k=Math.max(2,Math.round(((1-u)*7+2+sin(t*30+j)*1.2)/2)*2);r(x-k/2,y+j,k,3,u<.25?'#fff6c8':u<.55?'#ffd257':u<.8?'#ff8f2e':'#e8481f')}}
 const flying=s.launch
 if(flying){
  const a=s.f.alt,deep=cl(a/190);for(let j=0;j<8;j++)r(0,j*21,w,21,['#141d30','#1a2740','#22365a','#2d4c78','#3f6f9b','#5f9fc0','#83bfd0','#a9d6d9'][night?Math.min(3,Math.floor(j/2.4)):Math.max(0,Math.min(7,Math.round(j-deep*6)))])
  for(let j=0;j<26;j++)if(night||deep>.5)r(j*73%w,(j*41+a*.2)%h,2,2,'#dbe4ee')
  for(let j=0;j<5;j++){const y=((j*61+a*5.4)%230)-30,x=j*67%230-20;if(deep<.75){r(x,y,54,6,night?'#4a5a80':'#f4f7ee');r(x+12,y-6,28,6,night?'#4a5a80':'#ffffff');r(x+6,y+6,30,3,night?'#3b4a6d':'#d3e2e2')}}
  const back=p>=12,x=135,y=p>=12?104:128;if(p===10&&a<14){const g=h-18+a*6;if(g<h)r(0,g,w,60,night?'#26344f':'#7fa35a')}
  if(p!==12)fire(x,y,p===13?30:p===11?22:36);stack(r,x,y,{only:back?6:99,legs:p===13&&q>.3})
  if(p===13){const g=y+22+(1-q)*60;r(0,g,w,60,night?'#3a4763':'#a9a58f');r(90,g,90,3,'#ffc658')}
  return
 }
 for(let j=0;j<4;j++)r(0,j*38,w,38,sky[j]);r(0,150,w,18,night?'#26344f':'#cbbf9d');r(0,150,w,3,night?'#3a4763':'#e6dbb8')
 if(p===0){ // in the hall: on its side, sparks and all
  r(0,0,w,h,night?'#25324a':'#8fa0a8');for(let x=0;x<w;x+=27){r(x,0,3,h,night?'#1c273b':'#7a8b95');r(x+9,18,12,9,night?'#ffd77a':'#c9e4e4')}r(0,134,w,34,night?'#33425e':'#b7b3a3');for(let x=0;x<w;x+=30)r(x,150,18,3,night?'#46587a':'#d9d4c2')
  for(const x of [60,120,176]){r(x,114,9,22,'#f0a52b');r(x-6,132,21,4,'#c07c1a')}stack(r,50,105,{up:false});r(130+sin(t*.4)*60,0,12,24,'#f0a52b');r(134+sin(t*.4)*60,24,3,54,'#33455c');if(sin(t*2.2)>.1)for(let j=0;j<9;j++){const u=(t*1.7+j*.13)%1;r(66+(j*17%23)*u,114+u*22,3,3,j%2?'#fff6c8':'#ffb331')}return}
 if(p===1||p===16||p===2&&q<.45){const u=p===1?q:p===2?1:1-q,x=-120+u*150+(p===2?0:0);for(let j=0;j<w;j+=12)r(j,140,10,20,night?'#33425e':'#b8b09a');r(x+4,122,146,9,'#f0a52b');for(let j=0;j<12;j++)r(x+6+j*12,132,9,9,j%2?'#33455c':'#273950');stack(r,x+14,110,{up:false,only:p===16&&!s.wasTest?6:99});return}
 if(p>=14&&!s.wasTest){const gone=s.titan;r(75,140,120,3,'#ffc658');r(75,155,120,3,'#ffc658');if(!gone)stack(r,135,140,{only:6,legs:true,titan:false});for(let j=0;j<16;j++){const u=(t*.3+n(j))%1;r(gone?60+n(j+9)*150:96+n(j+9)*80,q3(136-u*40),6+q3(u*9),6,night?'#5b6d94':'#f4f7ee')}return}
 // On the pad: tower, arms, cold vapour
 const X=150,Y=152;for(let j=0;j<14;j++){r(96,Y-9-j*9,3,9,'#f45a24');r(117,Y-9-j*9,3,9,'#f45a24');r(99+(j%2?0:9),Y-6-j*9,9,3,'#c23d18');r(96,Y-9-j*9,24,2,'#33455c')}r(90,Y-129,36,6,'#33455c');r(106,Y-141,4,12,'#33455c');if(sin(t*7)>0)r(105,Y-144,6,4,'#ff5a3c')
 const arm=p===9&&q>.8?0:18;for(const y of [30,62,96])r(120,Y-y,arm,4,'#f45a24');r(120,Y-3,60,6,'#7a8893');for(let j=0;j<5;j++)r(182+j*12,Y-1,9,4,'#5d6b78')
 stack(r,X,Y-3);if(p>=5&&p<=9){const f=p===5?q:1;r(X-7,Y-9-33*f,14,33*f,'#eaf4f6');for(let j=0;j<20;j++){const u=(t*(.35+n(j)*.2)+n(j+50))%1,k=3+q3(u*9);r(X+8+u*(26+n(j)*26)*(s.dir>180?1:-1),q3(Y-(j%2?62:96)+u*(10-n(j)*16)),k,k,night?'#8fa3c8':'#ffffff')}}
 if(p===6||p===7)for(let j=0;j<2;j++)r(100+j*7,Y-12-108*(p===6?q:1),5,8,j?'#ffffff':'#ff9d32')
 if(p===9&&s.age>21)for(let j=0;j<18;j++){const u=(t*.6+n(j))%1;r(X-6+u*70*(j%2?1:-.6),Y-q3(u*15),6,6,'#ffffff')}
 if(p===10&&s.static)fire(X,Y-3,24)
}
// Two tanks in the rocket, the store on the ground and whoever is filling it
function fuelView(){
 const w=270,h=142,r=pen('fuelArt',w,h),night=s.light<.45,t=pref.motion?0:s.t,fillAt=s.p<5?0:s.p===5?cl(s.age/s.length*1.08):s.p<10?1:s.f.fuel/100,tank=(x,level,c,c2,name,cold)=>{
  r(x,14,48,102,'#33455c');r(x+3,11,42,3,'#33455c');r(x+3,17,42,96,night?'#22304a':'#dfe8e6');const H=Math.round(96*cl(level)/3)*3;r(x+3,113-H,42,H,c);r(x+3,113-H,42,3,c2);if(H>6)for(let j=0;j<5;j++){const u=(t*.35+n(j+x))%1;r(x+6+j*8,113-u*H,3,3,c2)}
  for(let j=1;j<5;j++)r(x+39,17+j*19,6,2,night?'#4a5d7e':'#9fb0b4');if(cold)for(let j=0;j<9;j++)if(n(j+x)<level*1.1)r(x-3+(j%2)*48,24+j*9,6,6,'#ffffff');r(x+9,119,6,9,'#33455c');r(x+33,119,6,9,'#33455c')}
 r(0,0,w,h,night?'#1f2b43':'#a9d6d9');r(0,128,w,14,night?'#33425e':'#b7b3a3')
 tank(18,fillAt,'#5fb4d8','#c8edf5','Oxygen',s.p>=5);tank(78,cl(fillAt*1.06),'#f08a3c','#ffd08a','Fuel',false)
 r(126,120,42,4,'#7a8893');if(s.p===5&&!s.hold)for(let j=0;j<4;j++)r(166-((t*22+j*11)%42),120,5,4,'#c8edf5')
 // The store: three round tanks that go down with every flight
 for(let i=0;i<3;i++){const x=168+i*33;r(x+3,44,24,84,'#f1e7cc');r(x,50,30,72,'#f1e7cc');r(x+21,50,9,72,'#c9bf9f');const H=Math.round(66*cl(s.cryo/100)/3)*3;r(x+9,119-H,9,H,'#428e9a');r(x+9,53,9,66-H,'#d5cba9');r(x+6,38,18,6,'#c9bf9f')}
 const v=s.trucks[0];if(v.job&&v.state==='Working'){r(130,100,34,16,'#fffaf0');r(130,106,34,4,'#428e9a');r(120,104,10,14,'#c23d18');r(121,106,6,5,'#273950');for(const x of [122,138,154])r(x,117,7,7,'#1b293b')}
 const gust=s.t-s.vented<9||s.p>=5&&s.p<=9;if(gust)for(let j=0;j<(s.t-s.vented<9?30:10);j++){const u=(t*.5+n(j))%1;r(36+(n(j+5)-.2)*60*u,q3(12-u*12),3+q3(u*9),6,'#ffffff')}
}
// The island from above, with everything that drives on it
let plan=null
function padView(){
 const w=270,h=99,r=pen('padArt',w,h),x=$('padArt').getContext('2d'),X=v=>135+v*2.5,Z=v=>51+v*1.72
 if(!plan){plan=document.createElement('canvas');plan.width=w;plan.height=h;const g=plan.getContext('2d'),f=(a,b,c,d,col)=>{g.fillStyle=col;g.fillRect(q3(a),q3(b),q3(c)+(c%3?3:0),q3(d)+(d%3?3:0))};f(0,0,w,h,'#7dbccb');f(3,3,w-6,h-6,'#ecd6a4');f(6,6,w-12,h-12,'#a9c67d');f(X(-50),Z(-5),X(34)-X(-50),17,'#c9c5b4');f(X(-25),Z(-17),9,69,'#46586b');f(X(15),Z(-10),9,33,'#46586b')
  f(X(-50),Z(-9.5),63,33,'#d9dcd0');f(X(-50),Z(-1),63,3,'#aab3b1');for(let i=0;i<3;i++)f(X(-20+i*11),Z(-21),25,15,'#4f7ca0');f(X(-18),Z(14),39,15,'#f1e7cc');f(X(4.5),Z(15),36,15,'#c4523a');f(X(-42),Z(12),36,24,'#5d6f7c');f(X(20),Z(8),45,27,'#b7b3a3');f(X(17),Z(-26),48,21,'#e6e1cf');for(let i=0;i<5;i++)f(X(18+i*3.6),Z(-24),6,6,i%2?'#ffffff':'#c9d4d8');f(X(23),Z(-5),36,18,'#7a8893')}
 x.drawImage(plan,0,0);const A=poses(s),b=A[0];r(X(20),Z(-4)-3,9,9,'#ef5421')
 if(b.visible&&(!s.launch||b.y<40)){const tilt=abs(sin(b.a))>.5;r(X(b.x)-(tilt?14:4),Z(b.z)-4,tilt?36:9,9,'#273950');r(X(b.x)-(tilt?13:3),Z(b.z)-3,tilt?33:7,7,'#fffaf0');r(X(b.x)-1,Z(b.z)-1,3,3,'#f45a24')}
 for(const z of [-5,5])for(const q of [-24,14])r(X(q),Z(z)-1,12,2,s.reserve?'#d8421f':'#4fd08a')
 s.trucks.forEach((v,i)=>{if(!v.visible||v.x<-53)return;const a=X(v.x),c=Z(v.z);if(i===truckAt)r(a-6,c-6,13,13,'#2f5fd0'),r(a-4,c-4,9,9,'#fffaf0');r(a-3,c-3,7,7,'#142236');r(a-2,c-2,5,5,paintOf[i%paintOf.length]);r(a+sin(v.a)*4-1,c+cos(v.a)*4-1,3,3,'#142236')})
 if(s.heli)r(X(A[3].x)-4,Z(A[3].z)-1,9,3,'#c42f22'),r(X(A[3].x)-1,Z(A[3].z)-4,3,9,'#142236')
}
const paintOf=['#ffffff','#f1e7cc','#e0402a','#ffffff','#46586b','#ffb331','#f45a24','#428e9a','#ffdd73','#326692','#326692','#f45a24','#94b555','#f45a24','#ffffff','#326692']
// The range from above, drawn once for the land and again for everything that moves
let chart=null
const SC=1.62,rx=x=>108+x*SC,rz=z=>98+z*SC
function rangeView(){
 const w=270,h=196,c=$('radarArt'),r=pen('radarArt',w,h),x=c.getContext('2d')
 if(!chart){chart=document.createElement('canvas');chart.width=w;chart.height=h;const g=chart.getContext('2d');for(let i=0;i<w;i+=3)for(let j=0;j<h;j+=3){const q=coast.ground((i+1.5-108)/SC,(j+1.5-98)/SC),isle=q.isle<2;g.fillStyle=isle?'#b9cf8b':q.h>-.3?(q.k===1||q.k===0?'#ecd6a4':q.k===5?'#8fb673':'#a9c67d'):q.h>-1.3?'#b5e0da':q.open>.5?'#7dbccb':'#97cfd3';g.fillRect(i,j,3,3)}g.fillStyle='#7d8b92';g.fillRect(rx(-51),rz(-17),rx(-10)-rx(-51),2);g.fillRect(0,rz(-17),rx(-51),2);g.fillStyle='#fff6e0';g.fillRect(rx(-50),rz(-9),40,28);for(let i=0;i<3;i++)g.fillRect(rx(-20+i*11),rz(-21),14,13);g.fillRect(rx(-17),rz(14),24,13)}
 x.drawImage(chart,0,0);const t=pref.motion?1:s.t,shut=s.locked||s.t<s.clearTill
 for(let a=0;a<72;a++){const b=a/72*TAU+t*.05;if(a%3!==2){const X=rx(29+cos(b)*coast.RANGE),Y=rz(sin(b)*coast.RANGE);if(X<w-1&&Y>0&&Y<h)r(X-1,Y-1,3,3,shut?'#d8421f':'#1f7a5c')}}
 for(let j=0;j<34;j++){const d=j*4,X=rx(42)+cos(t*.9)*d,Y=rz(-16)+sin(t*.9)*d;if(X>0&&X<w&&Y>0&&Y<h)r(X,Y,2,2,'#2f7f8a')}
 if(s.rain>.1||s.flakes>.3)for(let j=0;j<60;j++){const X=mod(n(j)*320+t*3,320)-20,Y=n(j+70)*h;if(sin(X*.03+2)+cos(Y*.05)>.1)r(q3(X),q3(Y),6,3,s.rain>.7?'#4f78b8':'#6f9cc0')}
 for(const v of s.trucks)if(v.visible&&v.job)r(rx(v.x)-1,rz(v.z)-1,3,3,'#273950')
 const A=poses(s);r(rx(29)-3,rz(0)-3,7,7,'#142236');r(rx(29)-2,rz(0)-2,5,5,'#ffb331')
 for(const o of coast.boats)if(o.visible&&!o.ship||o.visible&&abs(o.x)<120){const X=rx(o.x),Y=rz(o.z);if(X<3||X>w-4||Y>h-4)continue;const near=dist(o,{x:29,z:0})<coast.RANGE-2;r(X-2,Y-2,5,5,'#142236');r(X-1,Y-1,3,3,o.stray?'#ff5a3c':near&&shut?'#ff9d32':'#bff0dc');r(X+sin(o.yaw)*5,Y+cos(o.yaw)*5,2,2,'#142236')}
 const dot=(o,c1)=>{r(rx(o.x)-2,rz(o.z)-4,5,9,'#142236');r(rx(o.x)-4,rz(o.z)-2,9,5,'#142236');r(rx(o.x)-1,rz(o.z)-3,3,7,c1);r(rx(o.x)-3,rz(o.z)-1,7,3,c1)}
 dot(A[8],'#4fd0ff');if(s.heli)dot(A[3],'#ffd257');if(A[7].visible)dot(A[7],'#ffffff');if(s.launch)dot({x:cl(A[0].x,-60,98),z:A[0].z-cl(A[0].y*.2,0,40)},'#ff7a4a')
}

// ---- What the panel says
const ground=()=>s.weather===6?'Storm over the coast':s.fog>.5?'Fog on the pad':s.snow>.3?'Snow on the pad':s.wet>.4?'Wet concrete':s.wind>24?'Wind on the pad':'Dry concrete'
const rocketName=()=>s.titan?'Titan-H':'Atlas-S',countText=()=>'T'+(s.p<10?'-':'+')+clockStr(s.clock)
const onPad=()=>s.p===0?'Empty for now':s.p===1?rocketName()+' on its way':s.p<9?rocketName()+' getting ready':s.p===9?rocketName()+' ready':s.p<14?s.static?rocketName()+' held down':'Clear':s.titan&&!s.wasTest?'Cooling down':s.wasTest?rocketName():'Booster, back home'
const why=()=>{
 if(s.hurry)return 'Everyone hurries. The pad is being made ready in time lapse.'
 if(s.hold)return s.manual?'You are holding the count. Press Go on when you like.':'On hold. '+sentence(s.hold).replace(/ (\S+)$/,'\u00a0$1')+'.'
 if(s.p===0)return 'The next rocket is being checked in the hall.'
 if(s.p<9)return PHASE[s.p]+'. '+['','The crawler carries it to the pad.','It takes a minute to stand up.','A car and a helicopter look for anyone inside.','The crane lifts the payload on top.','Watch the frost form on the tanks.','The lift takes them to the top.','The gates close and the roads empty.','Four stations have to say yes: flight, pad, range and weather.'][s.p]
 return ['Nobody can stop it now but you.',s.static?'The engines burn while the clamps hold on.':'It is on its way up.','The first part lets go and turns back.','The booster falls back towards the coast.','One engine, four legs, one circle.','Water cools the concrete.','The recovery crew ties it down.','The crawler takes it home.'][s.p-9]}
const height=()=>s.launch?Math.round(s.f.alt*55).toLocaleString('en')+' m':'On the ground',speedNow=()=>s.launch?Math.round(Math.hypot(s.f.v,s.f.vx)*200).toLocaleString('en')+' km/h':'Still'
const truckDoing=v=>!v.job?s.requests.some(q=>q.i===v.i)?'Called':v.visible?'Parked':'In town':v.state==='Boarding'?'Getting in':v.state==='Starting'?'Starting':v.state==='Working'?'Working':v.state==='Waiting'?'Waiting':v.workDone?'Coming back':'On its way'
const peopleList=[0,1,2,3,14,20,32,60,66,78,81,87],given=i=>citizens[i].name.split(' ')[0]
// The nine that do the most. The other three still drive, and answer when you click them.
const fleetList=[0,1,2,3,4,6,7,8,11]
let truckAt=0,personAt=0
function boatsInside(){return coast.boats.filter(o=>o.visible&&!(o.hx<-10)&&!o.ship&&dist(o,{x:29,z:0})<coast.RANGE-2).length}
function hud(){
 text('clock',LW.hm(minutes()));text('count',countText());text('onpad',onPad())
 text('ticker',s.hurry?'Getting ready in a hurry':s.hold?sentence(s.hold):s.static&&s.p===10?'Static fire':s.ev>=0&&s.p<9?EVENTS[s.ev]:PHASE[s.p])
 pickAt('season',s.season);pickAt('weather',s.weather)
 if(showing(0))LW.sky({min:minutes(),air:ground(),from:mod(s.dir,360),kt:s.wind})
 if(showing(1)){check('evolve',s.auto);check('clockrun',s.clockOn);check('extended',pref.ext);check('cuts',pref.cuts);LW.event(s.ev>=0&&EVENTS[s.ev],s.left)}
 if(showing(2)){
  ticking(countText());text('whyNow',why());[...$('steps').children].forEach((e,i)=>{const k=stepOf[s.p],now=String(i===k),done=String(i<k);if(e.dataset.now!==now)e.dataset.now=now;if(e.dataset.done!==done)e.dataset.done=done})
  text('holdCount',s.manual?'Go on':'Hold');press('holdCount',s.manual)
  put('nextRows',[['Rocket',rocketName()+', '+s.m.name],['Carrying',s.payload],['Safe to fly',s.bad||'Yes'],['Then',(s.nextTitan||(s.id+1)%5===1?'Titan-H':'Atlas-S')+', '+(s.nextPayload||choose(payloads,s.id+1))]])}
 if(showing(3)){rocketView();text('rideNow',riding||high?'Back to the pad':'Ride to space');text('rocketNow',s.static&&s.p===10?'Static fire':PHASE[s.p]);put('rocketRows',[['Height',height()],['Speed',speedNow()],['Fuel left',(s.p<5?0:s.p===5?Math.round(s.q*100):Math.round(s.f.fuel))+'%'],['Booster',s.m.name+', '+s.m.n+(s.m.n===1?' flight':' flights')],['Carrying',s.p>=14&&!s.wasTest?'Delivered':s.payload]])}
 if(showing(4)){fuelView();const v=s.trucks[0];put('fuelRows',[['In the rocket',(s.p<5?0:s.p===5?Math.round(s.q*100):Math.round(s.f.fuel))+'%'],['In the store',Math.round(s.cryo)+'%'],['Lost as vapour',(s.p>=5&&s.p<=9?(1.2+s.light*1.6+(s.t-s.vented<9?9:0)).toFixed(1):'0')+' t an hour'],['Water for the pad',Math.round(s.water)+'%'],['Tanker',truckDoing(v)]]);text('fuelNow',s.p===5?'Filling':s.p>5&&s.p<10?'Full':s.p<5?'Empty':'Burning')}
 if(showing(5)){
  fleetList.forEach((i,k0)=>{const v=s.trucks[i],e=$('fleet').children[k0];[TRUCKS[i],truckDoing(v),given(v.driver)].forEach((x,k)=>{if(e.children[k].textContent!==x)e.children[k].textContent=x})});pressAll('fleet',fleetList.indexOf(truckAt))
  if(!$('pm').hidden)padView()
  if(!$('pw').hidden){peopleList.forEach((i,k)=>{const e=$('folk').children[k],p=person(s,i),d=p?p.what:i===1?s.p>6&&s.p<14&&s.crew?'In the capsule':guest().home?'Up on the station':'Resting':'Off shift';if(e.children[1].textContent!==d)e.children[1].textContent=d});pressAll('folk',personAt);text('jobNow',JOBS[citizens[peopleList[personAt]].job])}
  text('roads',s.reserve?'Roads shut':s.trucks.filter(v=>v.job).length+' on the road')}
 if(showing(6)){rangeView();const k=boatsInside(),A=poses(s);text('circleNow',s.locked||s.t<s.clearTill?k?'Closing':'Clear':'Open');put('rangeRows',[['Boats inside',k||'None'],['Patrol boat',A[8].action],['Helicopter',s.heli?'Looking round':'On its pad'],['Flight path',s.az===90?'East':'West'],['Safe to fly',s.bad||'Yes']])}
 if(showing(7))fill('feed',audio.air.length?audio.air.slice(0,16).map(c=>LW.call(...c)):[LW.call('Range','No calls yet.')])
 if(showing(8)){press('pixel',!pref.raw);press('raw',pref.raw);check('gentle',pref.motion)}
 if(showing(9)){fill('history',s.logs.slice(0,16).map(([t,m])=>LW.call('',m,t)));put('records',[['Launches',s.launches],['Landings',s.landings],['Static fires',s.tests],['Called off',s.scrubs],...s.registry.map(q=>[q.name,q.n+(q.n===1?' flight':' flights')])]);fill('flown',s.past.length?s.past.slice(0,12).map(q=>row('TM-'+q[0]+', '+q[2],q[3])):[row('No flights finished yet','')])}
 if(inspecting)cardText()
}

// ---- The card for whatever you click
function cardText(){const [name,words,act]=inspecting.say();text('cardName',name);text('cardText',words);$('cardDo').hidden=!act;if(act)text('cardDo',act[0])}
function hideCard(){inspecting=null;$('card').hidden=true}
function showCard(o){inspecting=o;$('card').hidden=false;cardText()}
const truckCard=i=>({at:()=>s.trucks[i].visible&&s.trucks[i],say:()=>{const v=s.trucks[i],n=groundName(i);return [n,(truckDoing(v)==='Working'?sentence(roadTask(v).toLowerCase()):truckDoing(v))+'. '+citizens[v.driver].name+' drives it.',i<12&&!v.job&&['Send it out',()=>sendTruck(i)]]}})
const rocketCard=()=>({at:()=>{const p=poses(s)[0];return p.visible&&{x:p.x,y:s.launch?p.y:0,z:p.z}},say:()=>[rocketName(),PHASE[s.p]+'. '+s.m.name+' has flown '+s.m.n+(s.m.n===1?' time.':' times.'),s.p<10&&['Launch now',launchNow]]})
const boatCard=o=>({at:()=>o.visible&&{x:o.x,y:0,z:o.z},say:()=>[o.name,o.kind+(o.stray?', inside the circle.':o.away>.5?', waiting outside the circle.':o.ship?', passing by.':', out on the water.'),o.stray&&['Chase it off',sendPatrol]]})
const personCard=i=>({at:()=>person(s,i),say:()=>{const p=person(s,i);return [citizens[i].name,JOBS[citizens[i].job]+'. '+(p?p.what:'Off shift')+'.']}})

// ---- Controls
function launchNow(){if(s.order())toast(s.bad?'Going anyway':'Launch in about fifteen seconds');else toast('One is flying now. The next goes as soon as it is down.');hud()}
function sendTruck(i){const v=s.trucks[i];truckAt=i;if(v.job)toast(TRUCKS[i]+' is out already');else{s.send(i);toast(s.reserve?TRUCKS[i]+' goes when the roads open':TRUCKS[i]+' is on its way')}hud()}
function sendPatrol(){s.intercept=s.t;if(s.ev===11){s.left=Math.min(s.left,14);toast('The patrol boat is chasing it off')}else toast('The patrol boat is going out');s.emit('boat',2);hud()}
function playScene(i){
 hideCard();riding=false;s.reset(i);leap=true;audio.clear();selectCam(0,true);LW.go(1);lastPhase=-1;toast(PRESETS[i]);hud()}
opts('camera',CAMS,0);opts('preset',sceneMenu,0);opts('event',eventMenu.map(i=>EVENTS[i]),eventMenu[0],eventMenu);opts('weather',LW.skies,s.weather);opts('season',LW.seasons,s.season)
opts('listen',seats,pref.seat);opts('channel',['All','Flight','Pad','Range','Weather'],pref.channel)
$('fleet').replaceChildren(...fleetList.map(i=>{const e=document.createElement('button');e.innerHTML='<b></b><span></span><time></time>';e.onclick=()=>{truckAt=i;hud()};return e}))
$('folk').replaceChildren(...peopleList.map((i,k)=>{const e=document.createElement('button');e.innerHTML='<b></b><span></span>';e.children[0].textContent=given(i);e.onclick=()=>{personAt=k;hud()};return e}))
pickOf('camera',selectCam);pickOf('weather',w=>{s.setWeather(w,true);hud()});pickOf('season',i=>{s.season=i})
$('hour').oninput=e=>{s.h=+e.target.value/60;hud()}
click('turnWind',()=>{s.shift(90);toast('The wind is turning');hud()})
click('setScene',()=>playScene(+$('preset').value));click('trigger',()=>{const i=+$('event').value;s.event(i);toast(EVENTS[i]);hud()})
for(const [id,f] of Object.entries({evolve:v=>{s.auto=v;s.nextWx=s.t+60},clockrun:v=>s.clockOn=v,extended:v=>pref.ext=v,cuts:v=>pref.cuts=v,subs:v=>{pref.subs=v;if(!v)caption()},gentle:v=>pref.motion=v}))$(id).onchange=e=>{f(e.target.checked);hud()}
$('subs').checked=pref.subs
click('launchNow',launchNow);click('testFire',()=>{toast(s.order(true)?'Engines on in about fifteen seconds, clamps shut':'One is flying now. The test comes after it.');hud()})
click('holdCount',()=>{if(s.p>=10&&s.p<14)return toast('Too late to stop it, it is flying');s.manual=!s.manual;if(s.manual)s.hurry=s.override=false;s.emit(s.manual?'stop':'release',4);s.note(s.manual?'You hold the count':'The count goes on');toast(s.manual?'The count is held':'The count goes on');hud()})
// One button for the whole way up: hold on, shake, cloud, silence, the stage lets go, and home with the booster
let rideStep=0
const through=i=>{pickAt('camera',i);anchor=null;travel(false,i)} // the ride changes places behind cloud, never with a cut
click('rideNow',()=>{
 if(riding||high){riding=false;through(0);return hud()}
 if(!(s.launch&&s.p<12))s.order();riding=true;rideStep=0;through(4);toast(s.launch?'Hold on':'Climb aboard. The count is running.');hud()})
function ride(){
 if(!riding||veil>0&&veil<1)return
 const say=(k,words)=>{if(rideStep<k){rideStep=k;toast(words)}}
 if(![3,4].includes(camID)){riding=false;return}
 if(s.p<10&&rideStep>2){riding=false;return through(0)}
 if(s.p===10&&!s.static&&rideStep<1)say(1,'Hold on')
 if(high&&s.p===11)say(2,'Above the weather')
 if(s.p>10&&s.plus>17.4)say(3,'The booster lets go')
 if(s.p>10&&s.plus>27&&camID===4)say(4,'The station is ahead')
 if(s.p>10&&s.plus>SPLIT+DOCK&&camID===4&&guest().crew)say(5,'Docked. Welcome aboard.')
 if(s.p===12&&s.age>12.6&&camID===4){say(6,'Home with the booster');through(3)}
 if(s.p>=14&&(s.titan&&!s.wasTest?s.plus>34:s.p>14||s.age>7)){riding=false;through(0)}}
click('chaseNow',()=>{selectCam(3);toast('Following the booster. Press 0 to come back.')})
click('tanker',()=>sendTruck(0));click('vent',()=>{s.vented=s.t;s.cryo=Math.max(0,s.cryo-2);s.note('Tanks vented');audio.hit('fizz',3,.5,0,.7);toast('Cold vapour pours off the tower');hud()})
click('sendIt',()=>sendTruck(truckAt));click('followIt',()=>{const i=truckAt;follow(TRUCKS[i],()=>s.trucks[i].visible&&s.trucks[i])});click('followOne',()=>{const i=peopleList[personAt],room=i===0||i>19&&i<32?5:i>65&&i<78?HALL:i===1&&guest().home&&!s.launch?SPACE:0;if(room){selectCam(room);toast(given(i)+' is in here. Press 0 to come back.');return}follow(citizens[i].name,()=>person(s,i));if(anchor)zoom=4})
click('patrol',sendPatrol);click('clearSea',()=>{s.clearTill=s.t+75;if(s.ev===11)s.left=Math.min(s.left,14);s.emit('clear',3);toast('Every boat is asked to leave the circle');hud()})
pickOf('listen',i=>{pref.seat=i;audio.apply(pref)});pickOf('channel',i=>{pref.channel=i;audio.clear();s.emit(['radio','radio','repair','boat',WXCALL[s.weather]][i],3);hud()})
for(const [id,k] of [['vol','vol'],['mix-rocket','rocket'],['mix-machine','machine'],['mix-weather','weather'],['mix-crowd','crowd'],['mix-speech','speech']])LW.slider(id,()=>pref.mix[k],v=>{pref.mix[k]=v;audio.apply(pref)})
LW.speakersMenu()
click('left',()=>{if(camID)selectCam(0);az+=PI/4});click('right',()=>{if(camID)selectCam(0);az-=PI/4})
click('pixel',()=>{pref.raw=false;size();hud()});click('raw',()=>{pref.raw=true;size();hud()})
click('plus',()=>zoomBy(1.18));click('minus',()=>zoomBy(1/1.18))
click('cardClose',hideCard);click('cardDo',()=>inspecting?.say()[2]?.[1]());click('cardGo',()=>{const o=inspecting;hideCard();follow(o.say()[0],o.at)})
click('sound',async()=>{
 if(audio.on){audio.on=false;audio.apply(pref);audio.clear();setTimeout(()=>{if(!audio.on)audio.ctx.suspend()},175)}
 else try{audio.clear();await audio.open(pref);s.emit('welcome',3);s.emit(s.hold?'stop':CALL[s.p],2,2.7)}catch{toast('Sound could not start in this browser')}
 LW.sound(audio.on)})
document.documentElement.classList.toggle('dark',!!pref.dark);click('theme',()=>{pref.dark=document.documentElement.classList.toggle('dark');LW.theme(pref.dark)})
click('shot',()=>{draw();const a=document.createElement('a');a.download='T-Minus-'+LW.hm(minutes()).replace(':','')+'.png';a.href=artPhoto(canvas);a.click()})
click('save',()=>save(true));LW.fresh('launch site',()=>{resetting=true;localStorage.removeItem(storeKey)})
LW.files({name:'T-Minus',place:'launch site',day:()=>s.day+1,data,check:d=>{const was=s,p=JSON.stringify(pref);try{take(d);return true}finally{s=was;Object.assign(pref,JSON.parse(p))}},take:d=>{take(d);LW.go(1);size();selectCam(0,true);save();hud();text('saveNote','Opened. Day '+(s.day+1)+', '+LW.hm(minutes())+'.')}})
function theater(on){
 cinema=on;cutAt=0;lastPhase=-1;hideCard();document.body.classList.toggle('cine',on)
 if(on)document.documentElement.requestFullscreen?.().catch(()=>{});else{if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});selectCam(0)}
}
click('cinema',()=>theater(true));click('exit',()=>theater(false));document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&cinema)theater(false)})
const pointers=new Map;let moved=0
canvas.onpointerdown=e=>{if(e.button&&e.pointerType==='mouse')return;canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);moved=pointers.size>1?80:0}
canvas.onpointermove=e=>{const p=pointers.get(e.pointerId);if(!p)return;pointers.set(e.pointerId,e);const dx=e.clientX-p.clientX,dy=e.clientY-p.clientY;moved+=abs(dx)+abs(dy);if(pointers.size>1||moved<4)return;wake();freeHere();turnBy(dx,dy)}
canvas.onpointercancel=e=>pointers.delete(e.pointerId)
canvas.onpointerup=e=>{
 if(!pointers.delete(e.pointerId)||moved>5||cinema)return
 const r=canvas.getBoundingClientRect(),q=new V();let best=1e9,hit=null
 const test=(x,y,z,near,make)=>{q.set(x,y,z).project(view);if(abs(q.z)>1)return;const d=Math.hypot((q.x+1)*r.width/2-e.clientX+r.left,(1-q.y)*r.height/2-e.clientY+r.top);if(d<near&&d<best){best=d;hit=make}}
 const A=poses(s),b=A[0];test(46,8,12,30,'wind');if(b.visible)for(let j=1;j<28;j+=3)test(b.x-sin(b.a)*j,b.y+cos(b.a)*j,b.z,20,rocketCard)
 for(let i=0;i<16;i++){const v=s.trucks[i];if(v.visible)test(v.x,1.4,v.z,20,()=>{if(i<12)truckAt=i;return truckCard(i)})}
 for(const o of coast.boats)if(o.visible)test(o.x,.6,o.z,o.ship?34:22,()=>boatCard(o))
 for(let i=0;i<citizens.length;i++){const p=person(s,i);if(p)test(p.x,p.y+1.2,p.z,9,()=>personCard(i))}
 if(hit==='wind'){$('turnWind').click();return}
 if(hit)showCard(hit());else hideCard()
}
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||document.querySelector('dialog[open]'))return;if(e.key==='Escape')hideCard()})
let last=performance.now(),uiAt=0,first=true
document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden){save();if(audio.on)audio.ctx.suspend()}else if(audio.on)audio.ctx.resume()})
function loop(now){
 requestAnimationFrame(loop)
 const dt=cl((now-last)/1000,0,.25);last=now
 if(!paused){lag+=dt*pref.speed;while(lag>=step){s.tick();lag-=step}}
 passClouds(dt);ride();direct(now);const A=draw()
 if(!paused)audio.tick(s,A,pref)
 if(now>subUntil&&!$('caption').hidden)$('caption').hidden=true
 if(now-uiAt>160){hud();uiAt=now}
 if(first){first=false;$('loading').hidden=true}
}
LW.speed((rate,off)=>{pref.speed=rate;paused=off;if(audio.on)off?audio.ctx.suspend():audio.ctx.resume()});LW.sound(false);LW.theme(pref.dark);size();new ResizeObserver(size).observe($('scene'));addEventListener('resize',size)
if(!storage)text('saveNote','The last save could not be read, so this is a fresh launch site.')
selectCam(0)
// The whole island on the home page, and your own view back when you step inside
LW.home({kept:[()=>pref.raw,k=>pref.raw=k],view:[()=>({camID:veil>0&&veil<1?after:camID,az,el,zoom,anchor,turnA,turnB,shiftX,shiftY,roomKept,roam:roam.clone(),free:free.clone()}),v=>{after=v.camID;goalHigh=wantHigh(after);veil=0;swap();placeCam(after);({az,el,zoom,anchor,turnA,turnB,shiftX,shiftY,roomKept}=v);roam.copy(v.roam);free.copy(v.free)}],
 front(){goalHigh=false;after=0;veil=0;swap();placeCam(0);pref.raw=false},after(){leap=true;size()}})
hud();requestAnimationFrame(loop)
