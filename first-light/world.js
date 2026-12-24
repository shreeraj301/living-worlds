// First Light engine. The interface around it lives in index.html and ../shared.
try{const T=await import('three');const {createFirstLightRange}=await import('./first-light-range.js'),{settle}=await import('../shared/season.js');
const $=id=>document.getElementById(id),TAU=Math.PI*2,rad=Math.PI/180,{sin,cos,min,max,abs,sqrt,floor,round,atan2}=Math,clamp=(x,l=0,h=1)=>min(h,max(l,x)),mix=(a,b,t)=>a+(b-a)*t,mod=(a,b)=>(a%b+b)%b,pad=n=>String(floor(n)).padStart(2,'0'),timeStr=m=>pad(mod(m/60,24))+':'+pad(mod(m,60)),pick=a=>a[floor(rand()*a.length)];
let seed=6231;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const icons={sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5 M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',moon:'M21 14a9 9 0 0 1-11-11A9.1 9.1 0 1 0 21 14Z',cloud:'M6 19a4 4 0 1 1 0-8 6 6 0 0 1 12-1 4.5 4.5 0 0 1 0 9Z',snow:'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 10l4-1-1-4m12 14-1-4 4-1M3 14l4 1-1 4M18 5l-1 4 4 1',mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14',cinema:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',prev:'M15 6l-6 6 6 6',next:'M9 6l6 6-6 6',minus:'M5 12h14',plus:'M5 12h14M12 5v14',home:'M3 5v6h6M3 11a9 9 0 1 1 2 7',shot:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',tune:'M3 7h3m4 0h11M3 17h11m4 0h3M6 4h4v6H6zM14 14h4v6h-4z',layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',pause:'M7 5h3v14H7zM15 5h3v14h-3z',play:'M6 4l13 8-13 8z',pixel:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',cube:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10',scope:'M12 2v5m0 10v5M2 12h5m10 0h5M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0',radio:'M9 12a3 3 0 1 1 6 0 3 3 0 1 1-6 0m-3-6q-6 6 0 12M18 6q6 6 0 12M12 15v7',list:'M4 3h16v18H4zM8 8h8M8 12h8M8 16h5',wind:'M2 8h10q4-3 0-5M2 12h17q4 0 2-5M5 16h9q5 2 0 5',peak:'M2 19L9 6l4 7 3-5 6 11z',user:'M5 21v-3a7 5 0 0 1 14 0v3M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0'};
const icon=name=>'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[name]+'"/></svg>';

const weather=LW.skies,seasons=['Spring','Summer','Autumn','Winter'],events=['Comet discovery night','Sudden cloud bank','Laser off for an aircraft','Ibex on the switchback','Frost on the cryo valve','Liquid nitrogen convoy','Public stargazing night','Solar eclipse team visits','Dish 2 stowed for wind','Tramway cable inspection','Mirror recoating run','Bright meteor'],durations=[150,45,10,20,36,100,150,120,50,34,110,7],cams=['Isometric','Dome A slit','Visitor overlook','Control room','Tram 1 follow','Sonde ascent','Dish 2 rim','Switchback pass','Drone','Free camera'],units=['Dome A','Dish 2','Tram 1','Cryo-4','Dome B','Sonde-6','Survey-3','Cat-05','Shuttle 7','Mobile-9'],fleet=['Cryo-4','Shuttle 7','Cat-05','Mobile-9','Generator truck','Mirror flatbed','Road pickup','Ambulance','Fire response','Met ATV','Road grader','Visitor van','Canteen truck'],targets=['NGC-404','M 31 core','Kepler Field','NGC-7000','M 42 nebula','M 51 arms','RS-12 Binary','C/Peak 6','Solar disc','Lunar limb'],freq=['All','Domes','Laser','Road','Weather'],voices=['Lead astronomer','Telescope operator','Road control','Met tech'],presets=['Shutters close at dawn','Solar day','Golden hour on the ridge','Gale from the jet stream','Sharpest midnight','Comet discovery night','Winter snowcat climb','The 3 AM exposure','A day at First Light','Surprise me'],listens=['Visitor overlook','Control room','Dome A catwalk','Tram 1 cabin','Met deck','Switchback hairpin','Where the camera is'],jobs=['Lead astronomer','Telescope operator','Cryo technician','Meteorologist','Tram operator','Road crew','Mirror engineer','Night watch','Visiting researcher','Stargazer','Lodge staff'];
const key='op-ridge-160-3';let save={shots:0,catalog:{},hours:0,beam:0,tank:72,history:[],log:[],roster:'Mira Eli Sana Teo Bela Noor Ivo Ren Theo Maya Ada'.split(' '),prefs:{},day:0};
try{Object.assign(save,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
let pref=Object.assign({ext:true,raw:false,dither:true,theme:false,reduce:matchMedia('(prefers-reduced-motion:reduce)').matches,dof:false,captions:true,cuts:true,day:true,vol:1,mix:{air:1,machine:1,road:1,speech:1},ear:0,freq:0,auto:true},save.prefs),m=save.m??973,season=save.season??3,w=save.w??0,day=save.day,t=0,paused=false,speed=1,windAim=0,windOff=0,wind=12,dir=270,hum=35,cover=0,seeing=.6,sun=0,light=1,night=false,rain=0,snow=season===3?.72:.05,wet=0,temp=0,phase=0,gale=false,storm=false,clear=true,flash=0,thunder=0,cycle=0,nextWeather=170,nextEvent=104,evt=-1,until=0,cool=events.map(()=>0),beam=false,laserMode=0,doorMode=0,demand=false,gate=0,inspection=false,roadHold=false,ibex=0,role=0,unit=0,travel=0,shift=0,selected=-1,trafficNext=48,releaseAt=0,run=0,clockHour=0,lastMsg='',lastCat='',reportTime=0;
if(!save.land)pref.ext=true;
const mount=(a,b)=>({az:a,el:b,v:0,u:0,door:0,goal:a,pitch:b,exp:0,target:0,done:0}),A=mount(.55,.8),B=mount(.5,.75),D=mount(-.8,.9),tram={p:.36,v:.024,hold:0,angle:0,av:0},probe={h:0,v:0,x:0,z:0,wait:false,infl:0},drone={h:0,v:0,wait:false,clock:0},logs=[],queue=[],cars=[],cooldown={};
let noise=()=>{},talk=()=>{},note=()=>{};
function say(ch,who,msg){let e={ch,who,msg,at:t,time:timeStr(m)};logs.unshift(e);if(logs.length>45)logs.pop();if(!pref.freq||ch===pref.freq){lastMsg=msg;lastCat=voices[who];reportTime=t;talk(e)}}
function record(msg){save.log.unshift('D'+(day+1)+' '+timeStr(m)+' · '+msg);save.log.length=min(save.log.length,60)}
function persist(told){LW.asLeft(()=>keepAll(told))}
function keepAll(told){try{localStorage.setItem(key,JSON.stringify({...save,prefs:pref,land:1,m,day,w,season}));if(told)LW.saved(day+1,m)}catch{if(told)LW.cannotSave()}}
const road=[];function roadNode(x,y,z){road.push([x,y,z])}
roadNode(-17,-1,11.8);roadNode(14,-1+2.55,11.8);
for(let j=1;j<=12;j++){let a=Math.PI*j/12;roadNode(14+2.1*sin(a),1.55+j*.04,9.7+2.1*cos(a))}
roadNode(-11,4.24,7.6);
for(let j=1;j<=12;j++){let a=Math.PI*j/12;roadNode(-11-2.1*sin(a),4.24+j*.04,5.5+2.1*cos(a))}
roadNode(14,7,3.4);
let dist=[0];for(let i=1;i<road.length;i++)dist[i]=dist[i-1]+Math.hypot(...road[i].map((v,j)=>v-road[i-1][j]));
const length=dist.at(-1),stops=[0,17,50,length];
function atRoad(s,offset=0){let i=1;while(i<dist.length-1&&s>dist[i])i++;let a=road[i-1],b=road[i],f=clamp((s-dist[i-1])/(dist[i]-dist[i-1])),yaw=atan2(b[0]-a[0],b[2]-a[2]);return [mix(a[0],b[0],f)+cos(yaw)*offset,mix(a[1],b[1],f),mix(a[2],b[2],f)-sin(yaw)*offset,yaw,Math.asin((b[1]-a[1])/(dist[i]-dist[i-1]))]}
function request(id,high=false){if(queue.length<16)high?queue.unshift(id):queue.push(id)}
function addCar(id,s=0,d=1){let c={id,s,d,v:0,side:0,stop:0,park:0,wait:0,bell:false};cars.push(c);return c}
addCar(0,23);addCar(1,57,-1);request(2);
let deliveries=0;
function drive(dt){
 if(t>trafficNext){request(w===8?2:pick([0,1,1,6,11,12]));trafficNext=t+72+rand()*55}
 if(queue.length&&cars.length<2&&!cars.some(c=>c.d>0||c.s<21)&&!roadHold){let v=queue.shift();addCar(v);say(3,2,fleet[v]+', clear to climb the lower grade.')}
 let up=cars.find(c=>c.d===1),down=cars.find(c=>c.d<0),bay=0;
 if(up&&down&&up.s<down.s){bay=down.bay||[50,17].find(n=>n<down.s+.001&&n>up.s)||0;down.bay=bay}
 let wantGate=false;
 for(let c of [...cars]){
 let heavy=c.id===0,sg=c.d,[x,y,z,yaw,slope]=atRoad(c.s),turn=abs(cos(yaw))>.01,stop=roadHold,limit=sg>0?length:0;
 if(c.park>0){
 if(heavy){if(evt===4)c.park=max(4,c.park);else save.tank=min(100,save.tank+dt*5.4)}
 c.park=max(0,c.park-dt);
 if(!c.park){if(heavy){deliveries++;say(3,2,'Cryo transfer complete. Returning to base.')}c.d=-1;c.v=0;c.bay=0}continue}
 if(sg<0&&up&&c.bay&&up.s<c.bay+3.6){limit=c.bay;if(c.s-limit<2.8)c.side=min(1.78,c.side+dt*1.3)}
 else{c.side=max(0,c.side-dt*1.1);if(sg<0)c.bay=0}
 if(sg>0&&bay&&down.side<1.65)limit=bay-4;
 if(sg>0&&ibex>0&&c.s<26&&c.s>22){stop=true;if(!c.bell){c.bell=true;noise('horn');say(3,2,'Ibex on the lower road. Holding short.')}}
 if(c.s>length-9)wantGate=true;
 if(c.s>length-7&&gate<.92)stop=true;
 let gap=(limit-c.s)*sg;
 if(gap<.01){stop=true;c.s=limit};
 let maxV=(heavy?.82:c.id===2?.74:1.22)*(turn?.58:1)*(1-.22*snow),pull=(heavy?.55:.9)-sg*2.7*sin(slope);
 c.v=clamp(c.v+dt*clamp((min(maxV,sqrt(max(0,gap)*1.7))-c.v)*2,-1.3,pull),0,maxV*1.15);
 if(stop)c.v=0;
 c.wait=c.v<.01?c.wait+dt:0;
 if(c.wait>90){roadHold=false;ibex=0;c.wait=0;if(up&&down&&bay&&up.s<bay-3&&down.s>bay){down.s=bay;down.side=1.78}say(3,2,'Road hold released. Proceed under escort.')}
 c.s+=sg*min(c.v*dt,max(0,gap));
 if(c.s>=length-.001&&sg>0){c.park=c.id===3?78:heavy?19:12;c.v=0;say(3,2,fleet[c.id]+(heavy?' connected to the cryo bay.':' at the summit.'))}
 if(c.s<.001&&sg<0)cars.splice(cars.indexOf(c),1)
 }
 gate=clamp(gate+(wantGate?1:-1)*dt*.95)
}
function startEvent(n){
 evt=n;until=t+durations[n];cool[n]=until+390;
 if((n===0||n===7)&&!cars.some(c=>c.id===3))request(3,true)
 if(n===3)ibex=20;if(n===5){request(0,true);request(0,true)}
 if(n===4&&!cars.some(c=>!c.id))request(0,true);
 if(n===6)request(11,true);
 if(n===10&&!cars.some(c=>c.id===5))request(5,true);
 if([0,7,11].includes(n))record(events[n]);
 say([1,4,2,3,3,3,1,1,4,3,3,1][n],[0,3,1,2,2,2,0,0,3,2,1,0][n],['New comet confirmed. Slew both domes.','Cloud bank inbound. Protect both mirrors.','Aircraft crossing. Beam inhibited for ten seconds.','Wildlife at the hairpin. Slow traffic.','Coupling frozen. Request a manual thaw.','Second nitrogen delivery dispatched.','Overlook open. Red torches only.','Solar team en route. Fit solar filters.','Gust warning. Park the dish at zenith.','Holding Tram One for cable inspection.','Mirror cart inbound. Clear the service bay.','Green fireball! Mark that time in the log.'][n]);note(events[n])
}
function weatherNow(dt){
 let dec=[.05,.4,-.04,-.39][season],ang=(m/720-1)*Math.PI;
 sun=Math.asin(sin(.61)*sin(dec)+cos(.61)*cos(dec)*cos(ang))/rad;light=clamp((sun+13)/23);night=sun<-12;phase=mod((day+m/1440+5)/29.53059,1);
 wind=max(2,(evt===8?52:[9,14,20,16,24,8,32,49,20][w])+sin(t*.17)*3+sin(.061*t)*4);dir=mod(268+windOff+sin(.042*t)*21+t*.09,360);
 cover=evt===1?1:[.035,.35+.35*sin(t*.14),.93,.87,1,1,1,.27,.9][w];
 hum=[31,49,79,90,97,100,95,35,87][w]+cover*5;gale=wind>42||w===7||evt===8;storm=w===6;
 rain=[0,0,0,.38,.86,0,1,0,0][w];temp=[3,12,1,-9][season]+sun*.11-cover*4;
 seeing=clamp(.31+wind*.021+cover*1.7+temp*.009+.048*sin(t*.4),.32,5);
 clear=cover<.66&&hum<78&&!gale&&!storm;
 snow=clamp(snow+dt*(w===8?.011:season===3&&rain===0?.00003:-.0011));wet=clamp(wet+dt*(rain*.14+(snow>.1&&temp>0?.01:0)-.004));
 flash=max(0,flash-dt*4);if(storm&&rand()<dt*.09&&!thunder){flash=1;thunder=t+1+rand()*3}if(thunder&&t>=thunder){thunder=0;noise('thunder')}
}
function servo(o,dt){let e=mod(o.goal-o.az+Math.PI,TAU)-Math.PI,k=o===D?2.4:o===B?1.5:1.05;o.v+=clamp(e*k-o.v*1.8,-.42,.42)*dt;o.az=mod(o.az+o.v*dt,TAU);o.u+=((o.pitch-o.el)*k-o.u*2)*dt;o.el+=o.u*dt}
let vehicles=[],bayBusy=false;
const route=[[15,2],[-1.6,2],[-1.6,-3.7],[11,-3.7],[11,-1.9],[15,-1.9],[15,2]];
let routeLen=[0];for(let j=1;j<route.length;j++)routeLen.push(routeLen.at(-1)+Math.hypot(route[j][0]-route[j-1][0],route[j][1]-route[j-1][1]));
function loopPos(s){s=mod(s,routeLen.at(-1));let i=1;while(s>routeLen[i])i++;let [x,z]=route[i-1],[u,v]=route[i],a=(s-routeLen[i-1])/(routeLen[i]-routeLen[i-1]);return [mix(x,u,a),mix(z,v,a),atan2(u-x,v-z)]}
for(let i=0;i<4;i++)vehicles.push({id:4+i*2,s:i*routeLen.at(-1)/4,wait:0});
function service(dt){bayBusy=false;for(let v of vehicles){let [x,z]=loopPos(v.s);if(x<.3&&z>1)bayBusy=true;
 let hold=(x<1&&z>1.9&&(probe.infl>.2||A.door>0&&A.door<1||tram.p===1&&tram.hold>3))||vehicles.some(q=>q!==v&&mod(q.s-v.s,routeLen.at(-1))<3.6);
 if(!hold){v.s+=dt*(v.id===10?.64:.87);if(v.s>=routeLen.at(-1)){v.s=0;v.id=evt===10?5:pick([4,5,6,7,8,9,10,11,12])}}}}
function air(dt){
 let lastBeam=beam;
 let aligned=abs(A.v)<.035&&abs(A.u)<.03&&abs(sin((A.goal-A.az)/2))<.03;
 let need=night&&doorMode!==-1&&A.door>.97&&clear&&laserMode!==-1&&save.tank>0&& (laserMode===1||mod(t,135)<90)&&evt!==2;
 let lock=need&&!probe.h&&!probe.infl&&!drone.h;
 let halt=storm||evt===9||tram.p>=1&&bayBusy;
 tram.hold=max(0,tram.hold-dt);
 if(!halt&&!tram.hold&&!(lock&&tram.p===0)){
 let speed=(w===4?.012:.025)*(.62+.38*clamp(min(tram.p,1-tram.p)*12));tram.v=Math.sign(tram.v)*speed;
 tram.p=clamp(tram.p+tram.v*dt);if(tram.p===1||tram.p===0){tram.v*=-1;tram.hold=6;tram.av+=.12;noise('clunk')}
 }
 tram.av+=dt*(-3.2*tram.angle-.68*tram.av+wind*.009*sin(dir*rad)*(.6+.4*sin(t*1.85)));tram.angle+=dt*tram.av;
 beam=lock&&tram.p===0&&aligned;
 if(beam!==lastBeam){say(2,1,beam?'Tram One docked. Airspace clear. Sodium beam live.':'Beam shuttered. Rechecking airspace.');noise('snap')}
 if(!lock&&!storm&&!beam){
 if(probe.wait&&!probe.h&&!drone.h&&t>=releaseAt){probe.infl=min(1,probe.infl+dt*.24);if(probe.infl===1){probe.h=.01;probe.wait=false;probe.infl=0;probe.x=probe.z=0;probe.v=.3;noise('snap');say(4,3,'Sonde Six away. Receiving pressure and wind data.')}}
 else if(drone.wait&&!probe.h&&!probe.infl){drone.wait=false;drone.clock=27;drone.h=.01;say(4,3,'Survey Three airborne. Sampling turbulence.')}
 }
 if(probe.h){probe.v+=(.76-probe.v*.67)*dt;probe.h+=probe.v*dt;let a=dir*rad+.025*probe.h,k=wind*.037*(.7+probe.h*.023);probe.x-=sin(a)*k*dt;probe.z+=cos(a)*k*dt;if(probe.h>45){probe.h=0;releaseAt=t+30}}
 if(drone.h){drone.clock-=dt;if(storm)drone.clock=0;drone.v+=((drone.clock>8?6+.4*sin(t):-.2)-drone.h-1.5*drone.v)*dt;drone.h=max(0,drone.h+drone.v*dt)}
}
let nextChat=8,nextSample=0,oldNight=false;
const calls=[
 ['Dome control','Summit Ops','Control room','Observing desk','Telescope status','Shift report','Operations update','Optical check','Lead astronomer','Science team'],
 ['Interlock report','Airspace check','Summit Ops','Laser desk','Guide star status','Safety check','Optical bench','Dome Control','Sodium projector','Range report'],
 ['Lower bend','West turnout','East turnout','Summit barrier','Service lane','Upper grade','Valley terminal','Apron','Cable crossing','Ridge access'],
 ['Met deck','Weather station','Summit sensor','Wind mast','Upper air','Surface report','Ridge forecast','Sonde desk','Local conditions','Seeing monitor']];
const phrases=[
[()=>targets[A.target]+' is in the main queue.',()=>save.shots+' exposures catalogued.',()=> 'Main shutter at '+round(A.door*100)+' percent.',()=> 'Auxiliary shutter at '+round(B.door*100)+' percent.',()=> 'Seeing is '+seeing.toFixed(1)+' arcseconds.',()=> 'Azimuth '+round(A.az/rad)+' degrees.',()=> 'Cryogen at '+round(save.tank)+' percent.',()=> 'Auxiliary tracking '+targets[B.target]+'.',()=> 'Main run, '+floor(A.exp)+' minutes integrated.',()=> clear?'Conditions within limits.':'Hold optical observations.',()=> 'Main altitude '+round(A.el/rad)+' degrees.',()=> 'Local time '+timeStr(m)+'.'],
[()=>beam?'Sodium guide star established.':'Projector shuttered.',()=>probe.h?'Balloon ascending. Laser locked out.':'No balloon aloft.',()=>drone.h?'Lidar flight in progress.':'Lidar drone on deck.',()=>tram.p?'Cable route occupied.':'Lower terminal occupied.',()=>evt===2?'Aircraft overhead. Hold beam.':'No aircraft conflict.',()=>beam?'Maintain launch hold.':'Beam off at this time.',()=>night?'Dark sky confirmed.':'Daylight restriction in effect.',()=>clear?'Optical corridor clear.':'Weather interlock in force.',()=> 'Guide star log, '+save.beam.toFixed(1)+' hours.',()=>probe.wait?'Sonde waiting on release.':'No pending sonde.',()=> 'Projector housing at '+round(temp+3)+' degrees.',()=>gale?'Wind lock active.':'Winds inside stow limit.'],
[()=>cars.length+' units on the road.',()=>gate>.5?'Summit barrier raised.':'Gate secured.',()=>ibex>0?'Ibex on the lower road.':'Wildlife crossing clear.',()=>cars[0]?fleet[cars[0].id]+' reporting in.':'Switchback clear.',()=>queue.length+' departures queued.',()=>save.tank.toFixed(0)+' percent nitrogen remaining.',()=>roadHold?'All traffic stopped.':'Road open.',()=>sun<-18?'Use red lamps on approach.':'Check headlights on approach.',()=>snow>.26?'Watch for ice on the grade.':'Check the upper bends.',()=>bayBusy?'Unloading bay occupied.':'Loading zone clear.',()=>cars.some(v=>v.side)?'Turnout occupied.':'Both turnouts free.',()=>storm?'Seek shelter.':'Maintain low gear downhill.'],
[()=>weather[w]+' at summit level.',()=> 'Wind '+round(wind)+' knots.',()=> 'Bearing '+round(dir)+' degrees.',()=> 'Humidity '+round(hum)+' percent.',()=> 'Cloud fraction '+round(cover*100)+' percent.',()=> 'Air temperature '+round(temp)+' degrees.',()=> 'Seeing '+seeing.toFixed(1)+' arcseconds.',()=> 'Snow cover '+round(snow*100)+' percent.',()=> 'Upper wind '+round(wind*1.46)+' knots.',()=> 'Sonde altitude '+round(probe.h)+' meters.',()=>gale?'Dish stow in effect.':'Radio tracking available.',()=>rain?'Surface water on the bends.':'No rain detected.']
];
const bank=calls.map((list,i)=>list.flatMap(intro=>phrases[i].map(body=>()=>intro+', '+body())));
function chatter(){let i=floor(rand()*4);say(i+1,i,pick(bank[i])())}
function tick(dt){
 t+=dt;if(pref.day)m+=dt;windOff+=clamp(windAim-windOff,-dt*14,dt*14);if(m>=1440){m-=1440;day++;if(day%7===0)season=(season+1)%4}
 if(t>nextWeather&&pref.auto){w=pick([0,0,0,1,1,2,3,4,5,6,7,season===3?8:0]);nextWeather=t+90+rand()*230;if(w===8)request(2,true);say(4,3,'Forecast update. '+weather[w]+'.')}
 if(evt>=0&&t>=until)evt=-1;
 if(t>nextEvent){nextEvent=t+65+rand()*140;let choices=events.map((_,i)=>i).filter(i=>cool[i]<t&&[night&&clear,true,beam,cars.some(c=>!c.id&&c.s<22&&c.d>0),cars.some(c=>!c.id&&c.park),true,night,sun>8,true,sun>0,true,night][i]);if(evt<0&&choices.length)startEvent(pick(choices))}
 weatherNow(dt);
 if(m>=880&&m<880+dt)request(0,true);
 if(m>=990&&m<990+dt)probe.wait=true;
 if(m>=1030&&m<1030+dt)drone.wait=true;
 if(m>=360&&m<360+dt||m>=1080&&m<1080+dt)request(1);
 if(t>nextChat){chatter();nextChat=t+14+rand()*13}
 if(t>nextSample){save.history.unshift([timeStr(m),w,+seeing.toFixed(2)]);save.history.length=min(96,save.history.length);nextSample=t+30}
 if(ibex>0)ibex-=dt;
 drive(dt);service(dt);
 let lunar=cos(phase*TAU)<-.72;
 for(let o of [A,B]){
 let a=o===A,open=clear&&doorMode!==-1&&(doorMode===1||(a?sun<(m<720?1:6)||evt===7:sun>5||sun<-3));
 let prev=o.door;o.door=clamp(o.door+(open?.105:clear?-.12:-.36)*dt);
 if(prev!==o.door&&(!o.door||o.door===1)){noise('clunk');say(1,1,(a?'Main':'Auxiliary')+' shutters '+(open?'open.':'secured.'))}
 o.target=evt===0?7:evt===7||!a&&sun>0?8:selected>=0&&a?selected:lunar&&a?9:mod(o.done+(a?0:3),7);
 if(o.lastTarget!==o.target){o.exp=0;o.lastTarget=o.target}let solar=o.target===8;
 o.goal=open?(solar?(m-720)*.004:sin(o.target*2.6)*1.08+.5+sin(m*.004)*.34):.46;
 o.pitch=open?(solar?max(0,sun*rad):.6+.07*o.target+.1*cos(m*.01)):.4;
 servo(o,dt);
 if(o.door===1&&abs(o.v)<.035&&open&&save.tank>0){
 o.exp+=dt;save.hours+=dt/60;save.tank=max(0,save.tank-dt*.025);
 if(o.exp>=40){let name=targets[o.target];o.exp=0;o.done++;save.shots++;save.catalog[name]=(save.catalog[name]||0)+1;say(1,0,(a?'Dome A':'Dome B')+' exposure filed. '+name+'.')}
 }else if(!open)o.exp=0
 }
 D.goal=storm||gale?0:-.75+sin(t*.04)*1.45;D.pitch=storm||gale?Math.PI*.5:.62+.62*(.5+.5*sin(t*.065));servo(D,dt);
 air(dt);if(beam)save.beam+=dt/60;if(save.tank<18&&!cars.some(c=>!c.id)&&!queue.includes(0))request(0,true);
 if(!oldNight&&night)say(1,0,'Night shift on station. Switch to red lamps.');oldNight=night
}
weatherNow(0);B.door=clear?1:0;A.door=sun<6?1:0;

const scene=new T.Scene(),V=(...a)=>new T.Vector3(...a),C=c=>new T.Color(c),cube=new T.BoxGeometry(),mat=new T.MeshLambertMaterial(),shine=new T.MeshBasicMaterial(),tempO=new T.Object3D();
const steel=0x45546a,black=0x19283c,navy=0x23384d,teal=0x267579,ice=0xb6d5e1,ivory=0xfff8de,white=0xf6faff,rust=0xbb4e29,orange=0xff7627,yellow=0xffb42e,red=0xe53424,glass=0x29617a;
function group(p,x=0,y=0,z=0){let g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
const base=group(scene),range=group(scene),snowpack=group(scene),puddles=group(scene),lamps=group(scene),windows=group(scene),yellowLights=group(scene),nightRed=group(scene),autumn=group(scene),fixed=group(scene),lampMat=new T.MeshBasicMaterial({color:0xffb46a}),redMat=new T.MeshBasicMaterial({color:0xff451e});
function box(p,x,y,z,w,h,d,c,ry=0,rz=0,rx=0){
 tempO.position.set(x,y,z);tempO.scale.set(w,h,d);tempO.rotation.set(rx,ry,rz,'YXZ');tempO.updateMatrix();
 (p.userData.parts??=[]).push([tempO.matrix.clone(),c]);}
function beamBox(p,a,b,r,c,h=r){let v=V(...b).sub(V(...a));tempO.position.copy(v).multiplyScalar(.5).add(V(...a));tempO.scale.set(r,h,v.length()+.015);tempO.quaternion.setFromUnitVectors(V(0,0,1),v.normalize());tempO.updateMatrix();(p.userData.parts??=[]).push([tempO.matrix.clone(),c])}
function bake(p,material=mat,shadow=true){let parts=p.userData.parts;if(!parts)return;let mesh=new T.InstancedMesh(cube,material,parts.length);parts.forEach(([a,c],i)=>{mesh.setMatrixAt(i,a);mesh.setColorAt(i,C(c))});mesh.castShadow=shadow;mesh.receiveShadow=shadow;p.add(mesh);delete p.userData.parts;return mesh}
function bakeTree(p){for(let q of p.children)if(q.isGroup)bakeTree(q);bake(p)}
function piece(p,x,y,z,w,h,d,c,material=mat){let q=new T.Mesh(cube,material===mat?new T.MeshLambertMaterial({color:c}):material);p.add(q);q.scale.set(w,h,d);q.position.set(x,y,z);q.castShadow=material===mat;q.receiveShadow=true;return q}
function band(p,x,y,z,r,h,c,n=32,th=.38){for(let i=0;i<n;i++){let a=i*TAU/n;box(p,x+r*sin(a),y,z+r*cos(a),2*(r+th/2)*Math.tan(Math.PI/n)+.02,h,th,c,a)}}
function disc(p,x,y,z,r,h,c,n=24){for(let i=0;i<n;i++){let a=r*(2*(i+.5)/n-1);box(p,x,y,z+a,2*sqrt(r*r-a*a),h,2*r/n+.008,c)}}
function rail(x,y,z,u,v,k,h=.68,p=base){let n=Math.ceil(Math.hypot(x-u,z-k)/1.4);for(let i=0;i<=n;i++)box(p,mix(x,u,i/n),mix(y,v,i/n)+h/2,mix(z,k,i/n),.095,h,.095,steel);for(let a of [h,h*.46])beamBox(p,[x,y+a,z],[u,v+a,k],.085,ice)}
function pine(x,y,z,H,p=base){box(p,x,y+H*.28,z,.15,H*.6,.15,0x4a3432);let c=pick([0x124645,0x155556,0x236864,0x214853,0x185552]);for(let i=0;i<4;i++){let s=H*(.43-i*.075),a=H*(.26+i*.187);box(p,x,y+a,z,s,H*.193,s,c);box(p,x,y+a+.09*H,z,s*.83,.085*H,s*.85,0x39786a);if(p===base)box(snowpack,x,y+a+.14*H,z,s*.79,.067*H,s*.79,white)}}
function rock(x,y,z,r){box(base,x,y,z,r,.7*r,r*.9,pick([0x666379,0x726c73,0x514d5b,0x8a827e]),rand()*.3);box(snowpack,x,y+.34*r,z,.88*r,.17*r,r*.77,0xe1ebf8)}
function ground(x,z){
 if(z<2.51)return 7;if(z<4.54)return 4.72+2.28*clamp((x+11)/25);
 let a=clamp((x+17)/31),b=clamp((14-x)/25);
 if(z<6.48)return 2.82+1.54*clamp((14-x)/25);
 if(z<8.74)return 1.98+2.21*b;
 return -.96+2.55*a
}
for(let x=-21;x<=21;x++)for(let z=-13;z<=13;z++){
 let r=Math.hypot(max(0,abs(x)-16),max(0,abs(z)-8));if(r>5.6)continue;
 let high=ground(x,z),edge=abs(x)>17||z<-10||z===13,rough=edge||z===5||z===6||z===9||z===10;
 let inturn=(x<-10&&x>-15&&z>3&&z<9)||(x>=14&&x<18&&z>7&&z<13);
 if(rough&&!inturn&&z!==13)high+=rand()*(z<-10?2.9:z===13?.33:1);
 if(x<-14&&z>4)high-=.9+rand()*1.8;
 if(x>17&&z>5)high-=rand()*2;
 if(inturn)high=z>8?1.34:4.1;
 if(!inturn&&z>=3&&(!rough||z===13))high-=z===13?.54:.29;
 let bottom=-4.6+rand()*.75,deep=high-bottom;
 let top=rough?pick([0x645965,0x685d62,0x726b6c,0x838183,0x77737c,0x665a56]):pick([0x87858a,0x969296,0x8d8d8e,0x9f9997]);
 box(base,x,bottom+deep/2-.12,z,1.01,deep,1.01,0x383443);
 if(rough||inturn||[4,8,11,12].includes(z)||abs(x)>15){
 let k=high-.15;while(k>bottom+.05){let h=min(.53+rand()*1.35,k-bottom);box(base,x,k-h/2,z,1+rand()*.24,h,1+rand()*.35,k<-2?pick([0x343244,0x403a51,0x353747,0x403949]):pick([0x735e61,0x5d5058,0x59515c,0x50465a,0x8a7166,0x6e6265]));k-=h}
 }
 box(base,x,high-.18,z,1.01,.36,1.01,top);
 if((rough||rand()<.23)&&!inturn&&!(z>=3&&z<=4))box(snowpack,x,high+.03,z,1.025,.10+rand()*.12,1.025,pick([0xf4f9ff,0xe0e9ff,0xeceffa]));
 if(rough&&!inturn&&rand()<.46&&z!==13)rock(x,high+.03,z,.2+rand()*.61);
 if(rough&&!inturn&&rand()<.36&&!(z===9&&abs(x-2)<4)&&!(z< -10&&abs(x)<13)&&!(z===13&&abs(x)<15)&&!(z<4&&abs(x)<17&&z>-11)&&!(x<-13&&z>0&&z<10)&&!(z===6&&abs(x)<4))pine(x,high,z,(edge?1.6:1)+rand()*(edge?3.6:1.9));
 if(rough&&rand()<.3&&!inturn)box(autumn,x,high+.17,z,.65,.38,.66,pick([0xe58225,0xffc332,0xd55c26]))
}
for(let i=0;i<2;i++){
 for(let j=-10;j<=13;j++){let z=i?8.95:4.75,y=i?ground(j,8):ground(j,4),h=y-ground(j,z+1.8);
 if(h<.45)continue;
 for(let k=0;k<h-.25;k+=.49)box(base,j,y-k-.34,z,.99,.47,.42,pick([0x77707a,0x746970,0x93837a,0x796e70]));
 box(base,j,y-.12,z,1,.26,.51,ice)}
}
for(let i=0;i<length;i+=.32){
 let [x,y,z,a,b]=atRoad(i),curve=abs(cos(a))>.01;
 box(base,x,y-.12,z,2.37,.28,curve?.55:.355,0x424754,a,0,-b);
 for(let side of [-1,1]){
 let off=side*1.04,xx=x+off*cos(a),zz=z-off*sin(a);
 box(base,xx,y+.034,zz,.065,.022,curve?.5:.34,ivory,a,0,-b);
 if(side===-1&&a>0||side===1&&a<0)continue;
 if(!curve&&abs(i-17)>3.2&&abs(i-50)>3.2){
 box(base,xx,y+.46,zz,.1,.15,.36,0xc7cad0,a,0,-b);
 if(round(i/.32)%4===0){box(base,xx,y+.24,zz,.11,.5,.12,steel);box(yellowLights,xx,y+.53,zz,.13,.12,.12,0xffca56)}
 }
 }
 if(round(i/.32)%6===0&&!curve)box(base,x,y+.033,z,.07,.02,.84,0xffbf58,a,0,-b);
 if(curve&&round(i/.32)%3===0){for(let j of [-1,1])box(base,x+.29*j*cos(a),y+.048,z-.29*j*sin(a),.11,.028,.68,yellow,a-j*.93)}
 if(round(i/.32)%3===0){
 let [u,v,k]=atRoad(i,1.23);box(puddles,u,v+.08,k,.18,.045,1.18,0x649fae,a,0,-b)
 }
}
for(let s of [17,50]){let [x,y,z,a,b]=atRoad(s,1.55);box(base,x,y-.22,z,2.53,.5,6.82,0x585b66,a,0,-b);rail(x-3,y+.1-(s===17?.27:-.27),z+(s===17?-1.18:1.18),x+3,y+.1+(s===17?.27:-.27),z+(s===17?-1.18:1.18))}
for(let side of [-1,1])for(let i=0;i<4;i++){
 let s=side===1?31.5+i*1.7:63+i*1.7,[x,y,z,a]=atRoad(s,side===1?-1.32:1.32);
 box(base,x,y+.58,z,.1,1.15,.1,steel);box(base,x,y+1,z,.12,.69,.72,yellow,a);
 for(let j of [-1,1])box(base,x+.075*cos(a)*(side===1?-1:1),y+1+j*.12,z-.075*sin(a)*(side===1?-1:1),.14,.12,.4,black,a,0,j*.66)
}
let barrier=group(scene,9,7.24,4.33);
box(base,9,6.8,4.33,.42,1.14,.44,orange);
for(let i=0;i<9;i++)box(barrier,0,0,-.13-.24*i,.14,.17,.25,i%2?red:white);
const pools=group(scene),lakeBox=group(range),oldRange=new T.Group; // oldRange keeps the random order and is never shown
for(let i=0;i<38;i++){let x=-16+rand()*34,z=rand()*4-1;box(pools,x,7.064,z,.3+rand()*1.4,.02,.23+rand()*.46,0x6994a4)}
for(let i=-17;i<=18;i+=2.5){box(base,i,7.37,2.4,.13,.72,.13,navy);box(lamps,i,7.73,2.4,.2,.18,.2,white)}
function dome(x,z,r,o){
 let h=r*.83,g=group(scene,x,7+h,z),tube=group(g),left=group(g),right=group(g),n=round(r*5),slot=r*.235;
 disc(base,x,7.14,z,r*1.1,.3,steel);disc(base,x,7+h/2,z,r*.98,h,ice);
 band(base,x,7+h*.52,z,r*.98,h*.92,white,32,.22);
 for(let [y,c,H]of [[.32,navy,.35],[h*.68,navy,h*.195],[h-.14,teal,.23],[h+.07,black,.18]])band(base,x,7+y,z,r*1.006,H,c,32,.28);
 for(let i=0;i<32;i++){
 let a=TAU*i/32;box(base,x+sin(a)*r*1.018,7+h*.49,z+cos(a)*r*1.018,.14,h*.92,.25,0xc9d2d9,a);
 if(i%2===0)box(windows,x+sin(a)*(r+.22),7+h*.68,z+cos(a)*(r+.22),.46,.28,.07,white,a);
 }
 for(let i=0;i<n;i++){
 let dy=r/n,Y=dy*(i+.5),rr=sqrt(r*r-Y*Y),rows=max(3,round(rr*4));
 for(let j=0;j<rows;j++){
 let dz=rr*2/rows,Z=-rr+dz*(j+.5),W=sqrt(rr*rr-Z*Z),col=i<2?0x98b4c6:i%6===0?0xe5e8e9:0xfffdfa;
 if(Z<-.42*r)box(g,0,Y,Z,W*2,dy+.004,dz+.006,col);
 else{
 if(W>slot)for(let sign of [-1,1])box(g,sign*(slot+W)/2,Y,Z,W-slot,dy+.004,dz+.006,col);
 if(Z<0||Y>r*.94)box(g,0,Y-.14,Z,min(slot,W)*2,dy,dz+.015,black)
 }
 }
 for(let side of [-1,1]){
 let zz=sqrt(max(.01,rr*rr-slot*slot)),dzGap=zz-sqrt(max(.01,r*r-(Y+dy)**2-slot*slot));
 box(g,side*(slot+.06),Y,zz,.19,dy+.045,.29,steel);
 let p=side<0?left:right;
 box(p,side*(slot*.52),Y+.04,zz+.23-dzGap*.5,slot*1.04,dy+.075,.26+dzGap,0xbed3df);
 box(p,side*slot,Y+.05,zz+.22,.12,dy+.035,.14,ivory);
 }
 }
 for(let s of [-1,1]){let p=s<0?left:right;box(p,s*slot/2,r+.07,-r*.062,slot,.21,r*.795,ice);box(g,s*(slot+.1),r-.016,-r*.1,.2,.25,r*.82,steel)}
 box(g,0,r*.17,r*.64,slot*2,.36*r,.43*r,black);
 box(tube,0,0,r*.5,slot*1.44,slot*1.45,r,navy);box(tube,0,0,r,slot*1.3,slot*1.3,.15,teal);box(tube,0,0,r+.1,slot*.86,slot*.86,.08,black);
 box(base,x,7.95,z+r+.19,1.3,1.9,.32,teal);box(base,x,9,z+r+.35,1.64,.15,.68,steel);
 for(let i=0;i<4;i++)box(base,x,7.32-i*.08,z+r+.38+i*.19,1.65,.15,.3,ice);
 box(g,-r*.62,r*.91,0,.084,r*.55,.084,steel);box(g,-r*.62,r*1.2,0,.17,.2,.17,red);
 return {g,tube,left,right,r,o}
}
let domes=[dome(-7.55,-4.95,4.82,A),dome(5.6,-7.62,3.35,B)];
let laser=group(scene,-7.55,15.76,-4.95);
for(let [s,alpha]of [[.09,1],[.24,.42],[.55,.15],[1,.064]])piece(laser,0,39,0,s,78,s,0,new T.MeshBasicMaterial({color:s<.1?0xffe852:0xff8500,transparent:true,opacity:alpha,blending:T.AdditiveBlending,depthWrite:false}));
let dish=group(scene,15.1,11.45,-6.45),bowl=group(dish);
disc(base,15.1,7.4,-6.45,2.15,.8,ice);band(base,15.1,7.8,-6.45,1.9,.36,teal);
for(let s of [-1,1]){beamBox(dish,[s*1.45,-3.55,0],[s*.64,0,0],.7,white);box(dish,s*.72,-.75,0,.58,1.75,1.1,steel)}
for(let i=0;i<28;i++){let a=i*TAU/28,b=a+TAU/28;const pt=(a,r)=>[r*sin(a),r*r*.103,r*cos(a)];
 for(let j=1;j<=5;j++){let r=j*.76;beamBox(bowl,pt(a,r),pt(b,r),j===5?.18:.086,ivory);beamBox(bowl,pt(a,r),pt(a,r-.76),.1,white);
 if(i%2===0)beamBox(bowl,pt(a,r),pt(b,r-.76),.055,ice)}
 if(i%7===0)beamBox(bowl,pt(a,3.75),[0,3.35,0],.095,white)}
box(bowl,0,3.35,0,.58,.66,.58,red);box(bowl,0,3.75,0,.38,.22,.38,ivory);
const doors=[];
function lodge(x,z,W,L,H,kind=0){
 let g=group(scene,x,7,z),front=L/2,wall=kind===1?rust:kind===2?yellow:0xcdc8b9;
 box(g,0,.14,0,W+.38,.28,L+.4,steel);box(g,0,H/2,-front+.1,W,H,.23,wall);
 for(let j of [-1,1])box(g,j*(W/2-.12),H/2,0,.24,H,L,wall);
 box(g,0,H-.2,0,W+.3,.4,L+.28,navy);box(g,0,H+.07,0,W+.5,.24,L+.6,kind===1?0xdc5130:teal);box(snowpack,x,7+H+.24,z,W+.36,.14,L+.4,white);
 for(let i=-W/2+.54;i<W/2-.25;i+=1.17){
 box(g,i,.74,front,1.14,.96,.13,wall);box(g,i-.56,H/2,front,.095,H,.16,steel);
 box(windows,x+i,7+H*.63,z-front+.28,.88,H*.21,.09,0xffbf94);
 box(g,i,1,front-.64,.78,.24,.59,navy);box(g,i,1.42,front-.69,.64,.58,.1,black);box(lamps,x+i,8.45,z+front-.62,.53,.4,.045,0xffdbad);box(g,i,1.48,front-.59,.42,.044,.05,ice);
 }
 for(let i=0;i<3;i++){box(g,-W*.25+i*.55,H+.43,-.63,.44,.51,.74,steel);box(g,-W*.25+i*.55,H+.73,-.63,.47,.1,.78,ice)}
 let d=group(g,-W*.5+.65,1,front+.18);box(d,0,0,0,1.09,2,.18,teal);box(d,0,.44,.11,.72,.64,.06,glass);doors.push({x:x-W*.5+.65,z:z+front,d});
 for(let i=0;i<3;i++)box(g,0,.14-i*.04,front+.25+i*.17,W+.2,.12,.24,ice);
 box(g,.4,H+.82,0,.065,1.68,.065,steel);box(g,.4,H+1.67,0,.14,.12,.14,red);return g
}
lodge(4.83,-.92,9.38,3.61,3.15);lodge(12.11,-10.52,5.8,3.6,3.55,1);lodge(-16.46,-6.96,5,4,2.65,2);
let garage=group(scene,18.38,7,-.16),garageDoor=group(garage,0,2.02,2.04);
for(let i=-6;i<=6;i++){let x=i*.4,h=2.1+sqrt(7-x*x)*.55;box(garage,x,h,0,.42,.26,4.6,teal);box(garage,x,h/2,-2,.4,h,.2,steel);box(garage,x,(h+2)/2,2,.41,h-1.95,.21,ice);box(snowpack,18.38+x,7+h+.18,-.16,.4,.14,4.47,white)}
for(let s of [-1,1])box(garage,s*2.42,1.17,0,.35,2.34,4.3,ice);
for(let j=0;j<8;j++)box(garageDoor,0,-.125-j*.25,0,4.6,.236,.17,j===4?steel:orange);
let mirror=group(garage,0,.9,.35);disc(mirror,0,0,0,1.29,.21,ice);band(mirror,0,.12,0,1.24,.23,steel,16,.09);box(garage,1.47,1,0,.25,2.1,.25,yellow);box(garage,.68,2.05,0,1.85,.18,.24,yellow);
for(let j=0;j<2;j++){let x=12.04+j*1.77;disc(base,x,8.57,-.62,.76,3.12,white);for(let y of [7.36,8,9.7,10])band(base,x,y,-.62,.76,.13,y===8?teal:steel,14,.108);disc(base,x,10.2,-.62,.61,.28,ice);box(base,x,10.48,-.62,.32,.42,.3,rust);beamBox(base,[x,10.53,-.62],[x,10.53,.58],.12,steel);box(base,x,9,.58,.12,3,.12,steel)}
for(let i=0;i<12;i++){let x=pick([-16.3,-14.9,-13.6])+rand()*.42,z=-3.7+rand()*2.67;box(base,x,7.35,z,.86,.72,.79,i%2?rust:yellow);box(base,x,7.73,z,.17,.08,.8,steel)}
for(let i=0;i<2;i++)beamBox(base,[-12+i*.32,7.17,1.35],[10,7.17,1.35+i*.28],.12,steel);
box(base,17.91,7.04,4.85,6.02,.44,3.1,0x917059);rail(14.96,7.26,6.37,20.92,7.26,6.37);rail(20.92,7.26,6.37,20.92,7.26,3.4);
for(let x of [16.23,19.38]){for(let j=0;j<3;j++)beamBox(base,[x,8.16,5.38],[x+.43*sin(j*2.09),7.24,5.38+.43*cos(j*2.09)],.07,black);box(base,x,8.27,5.38,.25,.25,1.03,white,-.7,0,-.51)}
let mast=group(scene,-18.64,7,-2.25),cups=group(mast,0,7.04,0),flags=[];
for(let i=0;i<10;i++)box(mast,0,.34+i*.68,0,.19,.68,.2,i%2?red:white);
for(let j=0;j<3;j++){let a=TAU*j/3;beamBox(mast,[0,5,0],[2*sin(a),0,2*cos(a)],.038,black);beamBox(cups,[0,0,0],[sin(a),0,cos(a)],.082,black);box(cups,sin(a),0,cos(a),.36,.36,.34,orange,a)}
for(let i=0;i<6;i++){let p=group(i?flags[i-1]:mast,i?.32:0,i?0:5.87,0);box(p,.16,0,0,.34,.54-i*.06,.07,i%2?ivory:red);flags.push(p)}
let bot=[-20,2.75,12.4],topP=[-12.7,11.68,1];
function cableAt(p,off=0){let sag=2.5*(Math.cosh((p-.5)*1.84)-Math.cosh(.92));return [mix(bot[0],topP[0],p)+off+wind*.009*sin(t*1.3)*sin(Math.PI*p),mix(bot[1],topP[1],p)+sag,mix(bot[2],topP[2],p)+off*.62]}
for(let [x,y,z]of [bot,topP]){
 let H=y>7?7:-1.6;box(base,x,H-.14,z,4.48,.42,3.6,steel);for(let u of [-1.47,1.47]){box(base,x+u,(y+H)/2,z,.32,y-H,.43,ivory);box(base,x+u,H-1.44,z,.55,2.8,.6,navy)}
 box(base,x,y+.12,z,4,.36,2.6,red);box(base,x,y+.42,z,4.29,.25,2.9,white);box(base,x,y-.71,z-.83,3.9,1.16,.68,steel);
 for(let j=-2;j<=2;j++)box(base,x+j*.68,y-.52,z-.46,.48,.39,.1,yellow)
}
const cables=new T.InstancedMesh(cube,mat,48);scene.add(cables);cables.frustumCulled=false;
for(let i=0;i<48;i++)cables.setColorAt(i,C(black));
let cabin=group(scene);box(cabin,0,-.58,0,.14,1.34,.14,steel);box(cabin,0,-2.18,0,2.23,1.89,1.92,red);box(cabin,0,-1.84,0,2.27,.9,1.96,glass);
for(let s of [-1,0,1])for(let j of [-1,1]){box(cabin,s*1.07,-1.83,j*.94,.123,1,.13,white);box(cabin,j*1.1,-1.83,s*.89,.095,1,.1,white)}
box(cabin,0,-1.29,0,2.4,.23,2.12,ivory);box(cabin,0,-2.88,0,2.24,.12,1.95,white);
for(let i=0;i<2;i++)for(let j=0;j<9;j++){let x=-6+i*17+j*1.1;box(oldRange,x,-8-j*.27,19+6*i,2.3,.45,8,steel)}
for(let j=0;j<88;j++){let a=j*TAU/88,r=40+rand()*24,x=r*cos(a),z=r*sin(a),h=9+rand()*18;
 for(let i=0;i<9;i++)box(oldRange,x,-16+h*i/9,z,17-i*1.8,h*.15,17-i*1.8,i>5?ice:pick([0x536d86,0x486680,0x496074]),a)}
box(lakeBox,3,-11,14,65,.6,66,0x397e98);
for(let i=0;i<145;i++)box(oldRange,rand()*52-25,-10.66,rand()*55-12,rand()*3,.06,.12,ice);
for(let j=0;j<4;j++){let y=-1.3-j*2.35,z=13+j*3;for(let i=0;i<38;i++){let x=(i-19)*(j%2?-1:1);box(oldRange,x,y-i*.062,z,1.07,.5,2.6,steel);box(oldRange,x,y-i*.062-3,z,1.09,5.85,3.4,0x65616a)}}
for(let i=-1;i<=1;i++)box(oldRange,-20,-4.9,14+i,5.1,6.5,1.2,teal);
for(let j=0;j<4;j++)box(pools,1.2+j*2.2,7.066,1.57,1.88,.02,.85,0x6994a4);bake(windows,lampMat,false);bake(lamps,redMat,false);bake(yellowLights,shine,false);
bakeTree(scene);
const land=createFirstLightRange({T,scene,mat,lit:shine}),landState={lake:-10.7,cars:null};const landSnow=settle(T,land.land,mat);range.add(land.land);scene.add(land.wildlife);let landTime=0;

const paint=[orange,white,orange,teal,yellow,rust,orange,ivory,red,yellow,yellow,0x479ab6,rust],moving=[];
function vehicle(id){
 let g=group(scene),c=paint[id],H=id===9?.72:1,tracked=id===2,wide=id===0?1.05:.94;
 g.scale.set(wide,H*wide,wide);
 box(g,0,.42,0,1.22,.32,2.94,black);
 for(let s of [-1,1]){
 if(tracked){box(g,s*.6,.31,0,.38,.6,2.96,black);for(let j=-4;j<=4;j++)box(g,s*.8,.32,j*.31,.07,.32,.19,steel)}
 else for(let z of [-.98,.94,...(id===0?[-.33]:[])]){box(g,.6*s,.31,z,.28,.57,.54,black);box(g,.75*s,.31,z,.04,.26,.26,ice)}
 }
 box(g,0,.89,.9,1.36,.79,1.24,c);box(g,0,1.39,.83,1.38,.61,1.09,glass);box(g,0,1.74,.84,1.43,.14,1.18,c);
 for(let j of [-1,1]){box(g,.63*j,1.39,1.37,.1,.63,.08,c);box(g,.74*j,1.23,1.1,.17,.24,.21,black);box(g,.51*j,.82,-1.51,.21,.17,.05,red)}
 box(g,0,.74,1.53,1.43,.18,.09,steel);
 if(!id){
 box(g,0,1.13,-.61,1.38,.82,1.76,ivory);box(g,0,1.13,-.61,.96,1.21,1.76,white);
 for(let z of [-1.25,-.07]){box(g,0,1.14,z,1.42,.91,.12,teal);box(g,0,1.14,z,1,1.26,.13,teal)}
 box(g,0,1.82,-.38,.43,.19,.45,steel)
 }else if([1,7,11,12,4,8].includes(id)){
 box(g,0,1.13,-.62,1.38,1.23,1.83,c);box(g,0,1.39,-.62,1.4,.48,1.85,id===11||id===1?glass:steel);box(g,0,.84,-.62,1.4,.16,1.86,id===7?red:teal);
 for(let s of [-1,1])box(g,s*.68,1.43,-.61,.06,.57,.11,c)
 }else{
 box(g,0,.69,-.62,1.38,.22,1.86,c);if(id===3){box(g,0,1.11,-.69,.39,1.11,.44,steel);box(g,0,1.82,-.69,.55,.59,1.57,white,0,0,-.55)}
 if(id===5){disc(g,0,.92,-.63,.69,.26,ice,10);box(g,.5,1.54,0,.14,1.65,.16,yellow);box(g,.5,2.31,-.69,.17,.19,1.48,yellow)}
 if(id===2||id===10){box(g,0,.41,1.76,2.08,.72,.18,yellow,-.22);box(g,0,.96,-.55,1.15,.5,1.66,c)}
 }
 let lights=group(g);for(let s of [-1,1])box(lights,.47*s,.99,1.55,.26,.21,.086,white);bake(lights,headMat,false);
 let beacon=piece(g,0,1.95,.85,.36,.26,.28,0,new T.MeshBasicMaterial({color:id===7?0x66baff:0xffb021}));
 bake(g);return {g,beacon,id}
}
const headMat=new T.MeshBasicMaterial(),motors=Array.from({length:6},()=>({})),beaconLight=new T.PointLight(0xff9912,1,4),redLight=new T.PointLight(0xff441e,4,7),laserLight=new T.PointLight(0xffa11a,0,7);
scene.add(beaconLight,redLight,laserLight);redLight.position.set(4,9,1.65);laserLight.position.set(-7.5,17.5,-4.9);
function motor(i,id,x,y,z,yaw,slope=0){
 let q=motors[i][id]??=vehicle(id);q.g.visible=true;q.g.position.set(x,y,z);q.g.rotation.set(-slope,yaw,0,'YXZ');q.beacon.visible=id!==1&&sin(t*8+i*2)>.08;
 q.g.scale.setScalar(i<2?(id===0?1.04:.91):.76);
 if(i===0){beaconLight.position.set(x,y+2.3,z);beaconLight.intensity=q.beacon.visible?3:0}
 moving.push(q);return q.g
}
let balloon=group(scene),lidar=group(scene),ibexG=group(scene),cat=group(scene),plane=group(scene);
for(let i=0;i<9;i++){let a=(i-4)/4.7;box(balloon,0,1.64+i*.25,0,1.92*sqrt(1-a*a),.26,1.78*sqrt(1-a*a),white)}
box(balloon,0,.91,0,.046,1.59,.046,black);box(balloon,0,0,0,.32,.36,.32,orange);
for(let j of [-1,1]){box(lidar,0,0,0,1.68,.1,.1,black,j*.77);for(let k of [-1,1])box(lidar,j*.62,.13,k*.62,.59,.06,.6,steel);box(ibexG,j*.25,.53,0,.14,.84,.16,0x663825);box(ibexG,.54,1.36,j*.12,.08,.52,.08,ivory,0,.42)}
box(lidar,0,-.03,0,.61,.31,.56,orange);box(ibexG,0,.86,0,1,.58,.49,0xb5824d);box(ibexG,.47,1.16,0,.4,.41,.44,0x855439);
box(cat,0,.27,0,.59,.35,.28,orange);box(cat,.28,.47,0,.34,.31,.29,ivory);box(cat,-.31,.54,0,.078,.53,.1,rust,0,.36);
for(let s of [-1,1])box(cat,.29,.66,s*.1,.12,.16,.09,orange);
box(plane,0,0,0,3.7,.38,.52,white);box(plane,0,0,0,.69,.126,4.1,ice);box(plane,-1.55,.34,0,.5,.65,.16,red);
for(let p of [plane,balloon,ibexG,cat,lidar])bake(p);
let crew=Array.from({length:26},(_,i)=>({x:4+rand()*5,z:.18+rand(),coat:pick([red,orange,teal,yellow,0x299ee3,ivory]),step:0,walk:0,goal:[0,0]}));
let rolespots=[[-5,.87],[-7.6,.66],[12,.7],[-16,-4.16],[-12.65,1],[9,2],[18.1,1.3],[1,1.4],[5,.18],[16,5],[7,.32]];
function routines(dt){
 crew.forEach((a,i)=>{
 a.walk-=dt;let work=rolespots[i%11],toLodge=storm||m>390&&m<880&&i<2;
 if(a.walk<0||toLodge!==a.inside||i===3&&probe.infl||i===2&&evt===4){
 a.inside=toLodge;a.goal=i===2&&evt===4?[12.42,1.3]:toLodge?[2+rand()*5,-.65]:i>10?[15.6+rand()*4.62,4+rand()*1.76]:i===3&&probe.infl?[-15,-4.34]:i<2&&night?[2+rand()*5,-.74]:[work[0]+rand()-.5,work[1]+rand()*.44];a.walk=6+rand()*17}
 let dx=a.goal[0]-a.x,dz=a.goal[1]-a.z,l=Math.hypot(dx,dz);a.speed=l>.08?.66:0;if(a.speed){a.step+=dt*7;let k=min(1,dt*a.speed/l);a.x+=dx*k;a.z+=dz*k}
 })}
function pool(n,material=mat){let p=new T.InstancedMesh(cube,material,n);scene.add(p);p.frustumCulled=false;p.castShadow=false;return p}
const actors=pool(680),sparks=pool(700,shine),drops=pool(1250,new T.MeshBasicMaterial({transparent:true,opacity:.72,depthWrite:false}));
function put(p,x,y,z,w,h,d,c,rz=0,ry=0,rx=0){
 if(p.count>=p.instanceMatrix.count)return;tempO.position.set(x,y,z);tempO.rotation.set(rx,ry,rz,'YXZ');tempO.scale.set(w,h,d);tempO.updateMatrix();p.setMatrixAt(p.count,tempO.matrix);p.setColorAt(p.count++,tmpColor.set(c))
}
const tmpColor=C(white),dust=Array.from({length:1250},()=>[rand(),rand(),rand(),rand()]);
function animateWorld(){
 actors.count=sparks.count=drops.count=0;
 headMat.color.set(sun<-18?0xff4522:0xfff5bf);redLight.intensity=night?6:1;laserLight.intensity=beam?4:0;
 for(let o of moving)o.g.visible=false;moving.length=0;beaconLight.intensity=0;
 cars.forEach((c,i)=>{let [x,y,z,a,b]=atRoad(c.s,c.side);if(c.park&&c.id===3){x=16.5;z=4.2;y=7.24}
 motor(i,c.id,x,y+.07,z,a+(c.d<0?Math.PI:0),b*c.d);
 if(light<.7)for(let s of [-1,1])for(let j=0;j<5;j++){let [u,v,k]=atRoad(clamp(c.s+c.d*(1.6+.42*j),0,length),c.side+.42*s);put(sparks,u,v+.089,k,.24+j*.076,.022,.34,night?0x96332a:0xf1c167,0,a)}
 });
 vehicles.forEach((v,i)=>{let [x,z,a]=loopPos(v.s);motor(i+2,v.id,x,7.07,z,a)});
 balloon.visible=!!(probe.h||probe.infl);balloon.position.set(-15.45+probe.x,8.32+probe.h,-4.44+probe.z);balloon.scale.setScalar(probe.h?1:probe.infl);balloon.rotation.z=-wind*.004*sin(t*2);
 if(cars.some(c=>c.id===0&&c.park))for(let j=0;j<14;j++)put(actors,12.3+j*.08,7.4+.7*(j/14)**2,.61+j*.185,.12,.12,.24,teal);lidar.visible=drone.h>.02;lidar.position.set(-2.4+sin(t)*.38,7.52+drone.h,1.2);lidar.rotation.y=t*.65;
 cat.position.set(4.2+cos(t*.21)*4,7.12,1.18+.22*sin(t*.51));cat.rotation.y=sin(t*.21)>0?Math.PI:0;
 ibexG.visible=ibex>0||mod(t,182)<48;ibexG.position.set(...(ibex>0?atRoad(25).slice(0,3):[-7,.23,10.16]));ibexG.rotation.y=sin(t*.26);
 plane.visible=evt===2||pref.ext&&mod(t,140)<15;plane.position.set((evt===2?1-(until-t)/10:mod(t,140)/15)*64-32,16,-21);
 crew.forEach(({x,z,step,speed,coat},i)=>{
 if(i>11&&i>(evt===6?25:season===1?17:13))return;
 let y=z>3&&x>14?7.29:z<.9&&x>0?7.31:7.06,bob=speed?sin(step)*.04:0;
 for(let j of [-1,1]){put(actors,x+j*.09,y+.18,z,.124,.34,.16,black,j*speed*.6*sin(step));put(actors,x+j*.205,y+.57+bob,z,.12,.34,.17,coat,i===3&&probe.infl?j*.98:j*.16)}
 put(actors,x,y+.53+bob,z,.37,.51,.26,coat);put(actors,x,y+.93+bob,z,.32,.32,.31,0xe9a776);put(actors,x,y+1.115+bob,z,.38,.13,.34,season===3?orange:navy);
 for(let j of [-1,1])put(actors,x+j*.078,y+.937+bob,z+.164,.049,.055,.022,black);if(night||i===5)put(sparks,x,y+1.05,z+.18,.125,.11,.09,night?0xff3109:yellow);
 if(i===1&&m>=175&&m<242)put(actors,x+.22,y+.88+.1*sin(t),z+.14,.14,.18,.14,white);
 if(rain&&z>0){put(actors,x,y+1.38,z,.045,.52,.04,navy);put(actors,x,y+1.58,z,.91,.125,.91,coat);put(actors,x,y+1.69,z,.62,.12,.62,coat)}
 });
 for(let q of doors)q.d.position.x=-.5*(q.x<0?5:q.x>8?5.8:9.38)+.65+(crew.some(a=>Math.hypot(a.x-q.x,a.z-q.z)<1.3)?.96:0);
 for(let i=0;i<9;i++){
 if(season===1||night)put(sparks,night?9+sin(t*2+i)*.5:-8+sin(t+i)*3,8.8+sin(t*3+i*7)*.38,night?-.3:5.1,.11,.09,.1,night?ivory:yellow)
 }
 if(abs(D.v)<.018)put(actors,15.1+3.74*cos(D.az),13.21,-6.45-3.74*sin(D.az),.29,.38,.48,black);
 for(let j=0;j<3;j++)put(actors,-8+j*4,4.2-j*.24+max(0,sin(t*.52+j))*.43,6.1,.42,.52,.36,0x9b6534);
 let vent=cars.some(c=>c.park&&c.id===0)||evt===4;
 if(vent)for(let j=0;j<36;j++){let f=mod(j/36+t*.36,1),s=.17+f*.52;put(drops,12.1+f*wind*.06+sin(j)*f,10.62+f*2.4,-.6+f*cos(j),s,s,s,white)}
 if(w===8||rain||gale||w===5){
 let n=w===8?1050:rain?rain*1070:280;
 for(let i=0;i<n;i++){
 let [a,b,c,f]=dust[i],slow=w===8||gale||w===5,y=mod(b*24-t*(slow?1.8+f:16+f*6),24)-3,x=mod(a*47-t*wind*.093*sin(dir*rad),47)-23.5,z=c*32-16;
 if(y<ground(x,z)&&!gale)continue;
 let s=w===8?.089:gale?.063:w===5?.68:.046;
 put(drops,x,gale?ground(x,z)+f*1.54:y,z,gale?.54:s,slow?s:.74,s,slow?white:ice,slow?0:wind*.009)
 }}
 if(storm&&flash>.1){let last=[-10.5,16,-5];for(let i=0;i<13;i++){let next=[-10+sin(i*9+t)*1.3,17+i,-5];put(sparks,(last[0]+next[0])/2,next[1]-.5,-5,.22,Math.hypot(next[0]-last[0],1),.16,white,-atan2(next[0]-last[0],1));last=next}}
 if(wet>.1)for(let i=0;i<28;i++)put(sparks,1+(i%9)*.9,7.1,1+(i%3)*.3+sin(t*4+i)*.1,.22,.014,.107,night?0xd54024:0x93bcd5);
  ambient();for(let p of [actors,drops,sparks]){p.visible=p.count>0;p.instanceMatrix.needsUpdate=true;if(p.instanceColor)p.instanceColor.needsUpdate=true}
}
let blanket=group(scene),walkLight=group(scene),sumGlow=new T.PointLight(0xff5725,3,7);
scene.add(sumGlow);sumGlow.position.set(-8,9.6,.9);
for(let i=0;i<8;i++){
 let x=.82+i*1.17;
 box(fixed,x,8.22,-1.15,.81,.1,.54,steel);box(fixed,x,8.38,-1.4,.64,.64,.12,navy);
 for(let j=0;j<10;j++)box(walkLight,x+rand()*.48-.24,8.25+rand()*.34,-1.325,.026,.026,.03,0xff8d49);
 for(let j=0;j<3;j++)box(walkLight,x-.18+rand()*.08,8.51-j*.04,-.16,rand()*.28+.11,.016,.05,0xffbd7c)
 box(fixed,x,7.76,-.65,.4,.12,.42,teal);box(fixed,x,7.57,-.65,.07,.4,.07,black);
}
for(let s of [-1,1])box(fixed,9+s*.12,8,-1.22,.19,.58,.39,white);
box(fixed,8.98,8.37,-1.26,.54,.17,.45,steel);box(fixed,8.97,7.93,-.93,.19,.23,.17,white);
for(let i=0;i<44;i++){
 let a=rand()*TAU,r=26+rand()*26,x=r*cos(a),z=r*sin(a);
 for(let j=0;j<5;j++)box(blanket,x+rand()*5,-1+rand()*1.22-j*.28,z+rand()*4,3+rand()*6,.38+rand(),2+rand()*4,0xc9d9ea)
}
bake(fixed);bake(walkLight,shine,false);bake(blanket,new T.MeshBasicMaterial({transparent:true,opacity:.26,depthWrite:false}),false);
const drift=pool(350),snowLane=Array(100).fill(0);
function ambient(){
 blanket.visible=pref.ext&&cover>.11;blanket.rotation.y=pref.reduce?0:t*.004;blanket.position.y=cover*3-3;sumGlow.intensity=night?4:1;
 drift.count=0;
 if(snow>.16)for(let i=0;i<length;i+=1){
 let [x,y,z,a,b]=atRoad(i,.83);if(w===8&&cars.some(c=>c.id===2&&abs(c.s-i)<1.65))snowLane[i]=t+55;
 if(snowLane[i]>t)continue;
 put(drift,x,y+.081,z,.12+snow*.38,.076+snow*.077,1.14,white,0,a,-b);
 if(w===8)put(drift,x-.54*cos(a),y+.064,z+.54*sin(a),.26,.047,.56,ice,0,a,-b)
 }
 if(season===0||season===1)for(let i=0;i<32;i++){let [a,b,c]=dust[i];put(drift,a*9-10,ground(a*9-10,5.85)+.44+c*.36,5.85+b*.38,.18,.19,.18,i%2?yellow:red)}
 drift.instanceMatrix.needsUpdate=true;if(drift.instanceColor)drift.instanceColor.needsUpdate=true;
 if(night&&!storm)for(let j=0;j<12;j++){let f=mod(t*.08+j/12,1);put(sparks,1.8+f*5.9,8.34+.089*sin(j*5+t),-1.1,.05,.06,.06,0xffb277)}
 if(beam)for(let i=0;i<35;i++){let [a,b,c]=dust[i];put(sparks,-7.55+(a-.5)*.36,16.6+mod(t*1.1+b*10,10),-4.95+(c-.5)*.24,.046,.082,.06,0xffce56)}
 if(rain||wet>.12)for(let i=0;i<36;i++){let [x,y,z,a]=atRoad(mod(length-i*2.69-t*1.83,length),1.2);put(sparks,x,y+.11,z,.078,.055,.24,0x90c3d2,0,a)}
}

const view=$('view'),renderer=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
view.prepend(renderer.domElement);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
const hemi=new T.HemisphereLight(0xe6edff,0xb8a2bf,1.65),sunlight=new T.DirectionalLight(0xffdea5,2.14);
scene.add(hemi,sunlight);sunlight.castShadow=true;Object.assign(sunlight.shadow.camera,{near:.5,far:160,left:-34,right:34,top:31,bottom:-31});sunlight.shadow.mapSize.set(1536,1536);sunlight.shadow.normalBias=.042;sunlight.shadow.bias=-.00023;
const sky=document.createElement('canvas'),ctx=sky.getContext('2d'),texture=new T.CanvasTexture(sky);texture.colorSpace=T.SRGBColorSpace;texture.magFilter=T.NearestFilter;texture.minFilter=T.NearestFilter;texture.generateMipmaps=false;scene.background=texture;
let palette=('0a1125 101d37 182944 233758 314873 456197 597cb1 6e97c6 '+
'8eb8dc a9d1e6 c2e3f0 d9edf3 f5f6f1 fffbe4 ffe7bc ffd297 '+
'ffb678 fa8957 ee5732 c2362c 8c3134 622f42 422b43 2e263c '+
'39354c 4b455c 66596d 887584 a79097 c6a9ae e3bec0 ffd5c0 '+
'ffa185 e27b75 c06777 995878 734b76 564772 73699a 9689b8 '+
'aea7ce c8c5e2 daddf0 535d70 687784 8e9ca8 b1bec6 cfd4d3 '+
'112d36 174448 24605e 327974 579684 89b592 bcc689 e9bf60 '+
'ffed77 ffaf29 cc7336 955039 704242 554049 4a92a7 77c5cd').split(' ');
const ortho=new T.OrthographicCamera(-29,29,18,-18,-90,260),pers=new T.PerspectiveCamera(55,1,.065,230),target=new T.WebGLRenderTarget(480,300,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
target.depthTexture=new T.DepthTexture(480,300,T.UnsignedIntType);
const post=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1),uniforms={col:{value:target.texture},dep:{value:target.depthTexture},pal:{value:palette.map(h=>C('#'+h).convertLinearToSRGB())},dith:{value:1},persp:{value:0},raw:{value:0},focus:{value:18}};
post.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
varying vec2 v; uniform sampler2D col,dep;uniform vec3 pal[64],swatches[64];uniform float dith,persp,raw,focus;
vec3 lab(vec3 c){
vec3 lms=mat3(.41222147,.21190350,.08830246,.53633254,.68069955,.28171884,.05144599,.10739696,.6299787)*c;
return mat3(.210454,1.977998,.025904,.793618,-2.428592,.782772,-.004072,.450594,-.808676)*pow(max(lms,vec3(0.)),vec3(1./3.));}
float depth(ivec2 p){float z=texelFetch(dep,clamp(p,ivec2(0),textureSize(dep,0)-1),0).r;return persp>.5?.065*230./(230.-z*229.935):z*350.-90.;}
void main(){ivec2 size=textureSize(col,0);ivec2 p=ivec2(v*vec2(size));float z=depth(p);
vec3 c=texelFetch(col,p,0).rgb;
if(raw>.5){float r=min(abs(z-focus)*.22,5.);for(int i=0;i<12;i++){float a=float(i)*2.39996;c+=texture2D(col,v+vec2(cos(a),sin(a))*r*sqrt(float(i+1)/12.)/vec2(size)).rgb;}gl_FragColor=vec4(linearToOutputTexel(vec4(c/13.,1.)).rgb,1.);return;}
float d=min(min(depth(p+ivec2(1,0)),depth(p-ivec2(1,0))),min(depth(p+ivec2(0,1)),depth(p-ivec2(0,1))));
float edge=smoothstep(.6,2.8,z-d);
vec3 l=lab(c);l.x*=1.-edge*.31;
int bayer[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
l.x+=dith*.026*(float(bayer[p.x%4+(p.y%4)*4])/15.-.5);
float best=1.e4; vec3 outc=pal[0];
for(int i=0;i<64;i++){vec3 s=pal[i];vec3 delta=l-swatches[i];delta.yz*=1.23;float dist=dot(delta,delta);if(dist<best){best=dist;outc=s;}}
gl_FragColor=vec4(outc,1.);}
`})));
uniforms.swatches={value:uniforms.pal.value.map(p=>{
let {r,g,b}=p.clone().convertSRGBToLinear(),l=Math.cbrt(.41222147*r+.53633254*g+.05144599*b),m=Math.cbrt(.21190350*r+.68069955*g+.10739696*b),s=Math.cbrt(.08830246*r+.28171884*g+.6299787*b);
return V(.210454*l+.793618*m-.004072*s,1.977998*l-2.428592*m+.450594*s,.025904*l+.782772*m-.808676*s)
})};
let skyFrame=-100,skyRand=74;function sr(){skyRand=(skyRand*16807)%2147483647;return skyRand/2147483647}
function blend(a,b,k){return '#'+C(a).lerp(C(b),clamp(k)).getHexString()}
function skyDraw(W,H){
 let c=ctx;if(sky.width!==W||sky.height!==H){texture.dispose();sky.width=W;sky.height=H;}skyRand=77;
 let sunset=clamp(1-abs(sun-1)/18),daylight=clamp((sun+12)/20),lum=.5-.5*cos(phase*TAU),grey=clamp((cover-.1)*1.08);
 function tone(a,b,d,e){return blend(blend(blend(a,b,daylight),d,sunset),e,grey*(.42+.58*light))}
 let hi=tone('#0a1027','#407dbe','#647ccb','#596983'),mid=tone('#19274b','#92c6ec','#ff8c69','#a0afbd'),lo=tone('#474671','#f9e7db','#ffdfab','#dae1e5');
 let grad=c.createLinearGradient(0,0,0,H*.59);grad.addColorStop(0,hi);grad.addColorStop(.54,mid);grad.addColorStop(.85,lo);grad.addColorStop(1,mid);c.fillStyle=grad;c.fillRect(0,0,W,H);
 let X=floor(W*(m<720?.84:.121)),Y=floor(H*(.226-clamp(sun,-8,45)*.0026)),sunR=round(H*.049);
 function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#ffb37000');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
 if(sun<-4){c.globalAlpha=(1-light)*(1-grey);for(let i=0;i<1550;i++){let x=sr()*W,y=i<750?(.28-.41*(x/W-.4)+sr()*.19+sr()*.09-.14)*H:sr()*H*.66;c.fillStyle=i%8?'#c3daf6':'#fff9dc';c.globalAlpha=(1-light)*(1-grey)*sr()*(i<750?.38:.99);c.fillRect(x|0,y|0,i%67?1:2,1)}c.globalAlpha=1;X=floor(W*.824);Y=round(H*.155);sunR=round(H*.033);glow(X,Y,44,'#c2d7ff55')}
 if(grey<.84){
 if(sun>=-4)glow(X,Y,H*.31,'#ffdd82c9');
 for(let j=-sunR;j<=sunR;j++){let h=round(sqrt(sunR**2-j*j));c.fillStyle=sun>=-4?'#fff6cc':'#fffadf';c.fillRect(X-h,Y+j,h*2,1);if(sun<-4){c.fillStyle='#1b2946';c.fillRect(X+(phase<.5?-h:h),Y+j,round((phase<.5?1:-1)*2*h*(1-lum)),1)}}
 }
 for(let j=0;j<20+round(grey*45);j++){let x=mod(sr()*(W+150)+t*(.18+j%4*.12),W+150)-85,y=floor((.073+sr()*.39)*H),len=sr()*68+8;
 c.globalAlpha=.24+sr()*.4;c.fillStyle=tone('#465177','#ffffff','#ffd6b6','#627389');
 for(let k=0;k<5;k++)c.fillRect(floor(x+sr()*len*.6),y-k,round((1-k*.16)*len),1+floor(sr()*3))
 }c.globalAlpha=1;
 let shiftX=round((yawCam-.42)*60);
 for(let j=0;j<5;j++){
 let a=tone('#3f4774','#8eadd2','#ba899c','#94a4b7'),b=tone('#0b1833','#314976','#414365','#34475b'),col=blend(a,b,j*.24),lit=blend(col,lo,.19),cap=blend(col,sunset>.4?'#ffe7d1':'#f0fcff',(.2+.68*light)*(1-j*.08));
 let baseY=H*(.45+j*.124),s=H/300,prev=0;
 let height=x=>{let k=(x+shiftX*(1+j*.12))/s+j*88;return baseY+s*(abs(mod(k+21,89)-44.5)*.76-47+13*sin(k*.038)+6*sin(k*.119)+abs(mod(k,20)-10)*.48+sin(k*.61)*1.44+sin(k*1.87)*.72)};
 let shadow=blend(col,b,.31),iceCap=blend(cap,col,.48);
 for(let x=0;x<W;x++){
 let h=height(x),side=height(x+3)-height(x-3)>0,drift=sin(x*.081+j)*3;
 c.fillStyle=col;c.fillRect(x,floor(h),1,H);
 let h2=height(x+12)-height(x-12);
 c.fillStyle=h2>0?shadow:lit;
 let bar=max(0,round((baseY-h)*.58+sin(x*.2)*3));
 for(let k=0;k<bar;k+=2)c.fillRect(x+floor(k*.51),floor(h)+k,2,2);
 let n=clamp((baseY-h-15*s)/(25*s));
 if(j<3){let hh=(4+sin(x*.34)*3+sr()*8+drift)*s*n;
 c.fillStyle=side?iceCap:cap;c.fillRect(x,floor(h),1,max(0,round(hh)));if(n>.27)c.fillRect(x,floor(h+hh+2),1,1)}
 }
 let haze=c.createLinearGradient(0,baseY-H*.10,0,baseY+H*.055);haze.addColorStop(0,col+'00');haze.addColorStop(1,blend(col,mid,.18));c.fillStyle=haze;c.fillRect(0,baseY-H*.10,W,H);
 if(j>0&&j<5){c.fillStyle=blend(col,mid,.36);c.globalAlpha=.55;
 for(let i=0;i<16;i++){let x=floor(mod(sr()*(W+110)+t*(.6+j*.2),W+110)-100),y=round(baseY-s*sr()*19);
 for(let k=0;k<3;k++)c.fillRect(x+k*7,y-k*2,round(sr()*31+22-k*8),2)}
 c.globalAlpha=1}
 }
 if(evt===7){let xf=X+round((until-t-60)*sunR/52);glow(X,Y,sunR*1.7,'#fff6d180');c.fillStyle='#283451';for(let j=-sunR;j<=sunR;j++){let h=round(sqrt(sunR**2-j*j));c.fillRect(xf-h,Y+j,h*2,1)}}
 if(w===1&&cover<.36&&!night){c.fillStyle='#fff7c71c';for(let i=0;i<4;i++)for(let j=0;j<H*.5;j++)c.fillRect(X+floor(j*(.34+i*.24)),Y+j,1+floor(j*.075),1)}
 if(evt===0||evt===11||evt===2||night&&mod(t,74)<2){
 let big=evt===11,x=W*(evt===0?.675:big?1-(until-t)/7:evt===2?1-(until-t)/10:mod(t/2,1)),y=H*(.12+.14*x/W);c.fillStyle=big?'#82ffb5':'#ffffd9';for(let j=0;j<(evt===2?6:40);j++){c.globalAlpha=1-j/40;c.fillRect(round(x-j),round(y-j*.32),2,big?3:1)}c.globalAlpha=1;glow(x,y,9,big?'#87ffbb':'#fff8ce')}
 texture.needsUpdate=true
}
let roam=[0,0],cam=0,yawCam=.42,elev=.49,zoom=1,W=0,H=0,ratio=1,active=ortho,lastShadow=-1,frame=0,coarse=false;
// A reduced reflected scene shares the observatory transforms and instance buffers.
function reflection(surface,planeY,lake){
 const map=new T.WebGLRenderTarget(320,200),skyline=new T.Scene(),mirrorCamera=new T.Camera(),pieces=[];
 const water=new T.ShaderMaterial({uniforms:{map:{value:map.texture},time:{value:0},day:{value:1},share:{value:lake?.4:.62},tint:{value:C(lake?0x2f8fb4:0x344661)}},
 vertexShader:`varying vec4 clip;void main(){clip=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);gl_Position=clip;}`,
 fragmentShader:`uniform sampler2D map;uniform vec3 tint;uniform float time,share,day;varying vec4 clip;
 void main(){vec2 uv=.5+.5*clip.xy/clip.w;uv.y+=.003*sin(uv.y*410.+time*4.)+.002*cos(uv.x*80.-time*7.);
 vec3 ref=texture2D(map,uv).rgb;gl_FragColor=vec4(mix(tint*day,ref,share),1.);
 #include <colorspace_fragment>
 }`});
 surface.children[0].material=water;surface.children[0].castShadow=false;
 for(let src of (lake?[land.land,snowpack]:[windows,lamps,walkLight,...domes.map(o=>o.g),dish,bowl])){
 for(let child of src.children)if(child.isInstancedMesh&&(src!==land.land||child===src.children[0])){
 let proxy=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),child.count);
 proxy.instanceMatrix=child.instanceMatrix;proxy.instanceColor=child.instanceColor;proxy.frustumCulled=false;proxy.matrixAutoUpdate=false;
 skyline.add(proxy);pieces.push([proxy,child])}}
 let reflect=new T.Matrix4().makeScale(1,-1,1);reflect.setPosition(0,2*planeY,0);let flip=new T.Matrix4().makeScale(1,-1,1);
 return ()=>{
 if(!surface.visible||lake&&!range.visible||active.position.y<planeY)return;active.updateMatrixWorld();
 mirrorCamera.matrixAutoUpdate=false;mirrorCamera.matrix.copy(reflect).multiply(active.matrixWorld).multiply(flip);mirrorCamera.projectionMatrix.copy(flip).multiply(active.projectionMatrix);
 mirrorCamera.matrixWorldNeedsUpdate=true;
 for(let [proxy,child]of pieces){child.updateWorldMatrix(true,false);proxy.matrix.copy(child.matrixWorld);proxy.matrixWorldNeedsUpdate=true;proxy.visible=child.parent.visible;proxy.material.color.copy(child.material.color).multiplyScalar(child.material===mat?.18+light*.64:1)}
 skyline.background=C(night?0x162a47:0x7194b1);water.uniforms.time.value=t;water.uniforms.day.value=.3+.7*light;
 renderer.setRenderTarget(map);renderer.render(skyline,mirrorCamera)
 }
}
const reflectApron=reflection(pools,7.075,false),reflectLake=reflection(lakeBox,-10.68,true);

let art={w:512,h:320};function resize(){W=max(1,view.clientWidth);H=max(1,view.clientHeight);ratio=W/H;art=artFit(view,renderer.domElement,pref.raw);renderer.setPixelRatio(pref.raw?min(devicePixelRatio,1.75):1);renderer.setSize(pref.raw?W:art.w,pref.raw?H:art.h,false);target.setSize(pref.raw?floor(W*renderer.getPixelRatio()):art.w,pref.raw?floor(H*renderer.getPixelRatio()):art.h);target.samples=pref.raw?4:0;skyFrame=-100;pers.aspect=ratio;pers.updateProjectionMatrix()}
function classic(){let open=range.visible,low=open?-1.5-5*max(0,1-zoom):4,width=max(60,ratio*38.7)*(open?1.24:1)/zoom;ortho.left=-width/2;ortho.right=width/2;ortho.top=width/(2*ratio);ortho.bottom=-ortho.top;ortho.updateProjectionMatrix();ortho.position.set(roam[0]+80*sin(yawCam)*cos(elev),low+80*sin(elev),roam[1]+80*cos(yawCam)*cos(elev));ortho.lookAt(roam[0],low,roam[1]);active=ortho}
function draw(){
 camera();let gold=clamp(1-abs(sun-2)/18),moon=(1-cos(TAU*phase))*.5;
 hemi.intensity=(1.32+.84*light)+flash*3;hemi.color.set(blend('#8fb0ff','#e7efff',light));hemi.groundColor.set(blend('#656899','#cba6b3',light));
 sunlight.color.set(blend(blend('#91bcff','#fff6da',light),'#ffb170',gold));sunlight.intensity=(.86+moon*.52+light*2.35)*(1-cover*.77)+flash*7;
 if(evt===7){let k=clamp(1-abs(until-t-60)/60);sunlight.intensity*=1-.85*k;hemi.intensity*=1-.59*k}sunlight.position.set(58*sin(m/1440*TAU),max(12,57*sin(sun*rad)),28*cos((m-720)*TAU/1440)+15);
 if(t-lastShadow>.6||lastShadow<0){renderer.shadowMap.needsUpdate=true;lastShadow=t}
 if(abs(t-skyFrame)>(evt===11||evt===2||night&&mod(t,74)<2?.08:.82)||skyFrame<0){skyDraw(Math.ceil(art.w/2),Math.ceil(art.h/2));skyFrame=t}
 scene.fog=new T.Fog(w===5?0xb8c8db:night?0x3b4563:0xa0b6d3,active===ortho?(w===5?49:104):w===5?1:34,active===ortho?(w===5?99:215):w===5?22:150);
 range.visible=pref.ext&&roaming();autumn.visible=season===2;pools.visible=puddles.visible=wet>.1;mat.color.setScalar(1-wet*.24);snowpack.visible=snow>.2;laser.visible=beam;
 redMat.color.set(night?0xff250f:0xff973e);lampMat.color.set(night?0xff3a19:light<.96?0xffb448:0x9cdef7);
 for(let {g,tube,left,right,r,o}of domes){g.rotation.y=o.az;tube.rotation.x=-o.el;tube.visible=o.door>.26;right.position.x=o.door*r*.254;left.position.x=-right.position.x}
 dish.rotation.y=D.az;bowl.rotation.x=Math.PI/2-D.el;
 cabin.position.set(...cableAt(tram.p));cabin.rotation.z=tram.angle;
 for(let j=0;j<48;j++){let p=j%24/24,s=j<24?-.53:.53,a=V(...cableAt(p,s)),b=V(...cableAt(p+1/24,s)),v=b.clone().sub(a);tempO.position.copy(a.lerp(b,.5));tempO.scale.set(.078,.078,v.length()+.03);tempO.quaternion.setFromUnitVectors(V(0,0,1),v.normalize());tempO.updateMatrix();cables.setMatrixAt(j,tempO.matrix)}cables.instanceMatrix.needsUpdate=true;
 barrier.rotation.x=gate*1.48;cups.rotation.y=t*wind*.21;flags.forEach((p,i)=>{p.rotation.y=i?sin(t*4-i)*.16:dir*rad+1.56;p.rotation.z=i?.14*cos(t*5-i):-.54+min(wind*.024,.5)});
 garageDoor.scale.y=.12+.88*max(0,sin(t*.061));mirror.rotation.y=t*.5;
 if(typeof animateWorld==='function')animateWorld();
 landState.cars=moving;Object.assign(landState,{t,dt:max(0,t-landTime),dayT:m*60,dark:1-light,dusk:gold,season,snow,rain,fog:w===5?1:0,thunder:storm,wx:-wind*sin(dir*rad),wz:wind*cos(dir*rad),ibexRoad:ibex>0,laser:beam,plane:plane.visible?plane.position:null,balloon:balloon.visible?balloon.position:null,extended:range.visible,still:pref.reduce,domeAz:domes[0].o.az});landSnow(max(snow*1.15-.16,season===3?.5:0),landState.dt);landTime=t;land.update(landState);
 reflectApron();reflectLake();if(pref.raw&&!pref.dof){renderer.setRenderTarget(null);renderer.render(scene,active)}
 else{uniforms.dith.value=+pref.dither;uniforms.raw.value=+pref.raw;uniforms.persp.value=+(active===pers);renderer.setRenderTarget(target);renderer.render(scene,active);renderer.setRenderTarget(null);renderer.render(post,flat)}
 $('loading').hidden=true;frame++
}

let ac=null,master,echo,send,buffer,soundOn=false,aNodes=[],lastKey=0;
function audioStart(){
 ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.64;let comp=ac.createDynamicsCompressor();master.connect(comp);comp.connect(LW.output(ac));send=ac.createGain();echo=ac.createConvolver();
 let impulse=ac.createBuffer(2,ac.sampleRate*1.16,ac.sampleRate);for(let i=0;i<2;i++){let arr=impulse.getChannelData(i);for(let j=0;j<arr.length;j++)arr[j]=(Math.random()*2-1)*(1-j/arr.length)**4}echo.buffer=impulse;send.connect(echo);echo.connect(master);
 buffer=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);let data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 for(let [freq,type,x,z]of [[380,'air',0,0],[3260,'air',0,1],[61,'sine',-8,-5],[121,'triangle',-8,-5],[78,'sine',12,0],[135,'triangle',-16,5],[49,'triangle',0,9],[870,'air',0,0],[196,'sine',6,-8],[118,'sine',15,-6],[272,'triangle',-2,1]]){
 let src=type==='air'?ac.createBufferSource():ac.createOscillator(),gain=ac.createGain(),p=ac.createStereoPanner(),filter=ac.createBiquadFilter();
 if(type==='air'){src.buffer=buffer;src.loop=true;filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=1.4;src.connect(filter);filter.connect(gain)}else{src.type=type;src.frequency.value=freq;src.connect(gain)}
 gain.gain.value=0;gain.connect(p);p.connect(master);p.connect(send);src.start();aNodes.push({src,gain,p,filter,x,z})}
}
noise=function(id){if(!soundOn||paused||!ac||speed>5)return;
 let [freq,vol,len,tone]={clunk:[190,.33,.46],snap:[2400,.25,.16],thunder:[100,.76,5.2],key:[2600,.04,.053],horn:[289,.09,.43,true]}[id],src=tone?ac.createOscillator():ac.createBufferSource(),flt=ac.createBiquadFilter(),g=ac.createGain(),now=ac.currentTime;
 if(tone)src.frequency.value=freq;else{src.buffer=buffer;src.loop=true}
 flt.type='lowpass';flt.frequency.value=freq;flt.Q.value=3;src.connect(flt);flt.connect(g);g.connect(master);g.connect(send);g.gain.setValueAtTime(vol,now);g.gain.exponentialRampToValueAtTime(.0001,now+len);src.start();src.stop(now+len)
};
function audioUpdate(){
 if(!ac||!soundOn)return;
 let now=ac.currentTime,[x,z]=[[17,5],[5,0],[-8,-5],[cabin.position.x,cabin.position.z],[-16,-4],[15,10],[active.position.x,active.position.z]][pref.ear],inside=[1,2,3].includes(pref.ear);
 send.gain.setTargetAtTime([.17,.32,.61,.19,.14,.23,.11][pref.ear],now,.3);master.gain.setTargetAtTime(paused?0:.72*pref.vol,now,.1);
 let v=cars[0],rpm=v?.v||0;let amps=[(.053+wind*.006)*(inside?.27:1),rain*.18,.28*abs(A.v)+.065*(A.door>0&&A.door<1),abs(A.v)*.19,.027*(1+.55*sin(t*5)),tram.hold||storm||!tram.p?0:.041,rpm*.121+.012,wind*.0012,.14*abs(B.v),.13*abs(D.v),drone.h?.038:0];
 aNodes.forEach(({src,gain,p,filter,x:u,z:k},i)=>{if(i===6&&v){let a=atRoad(v.s);u=a[0];k=a[2];src.frequency.setTargetAtTime(47+rpm*21+sin(t*12)*2,now,.1)}
 if(!i)filter.frequency.setTargetAtTime(200+wind*5+41*sin(t*1.13),now,.36);
 let att=[0,1,7].includes(i)?1:1/(1+Math.hypot(x-u,z-k)*.14);p.pan.setTargetAtTime(clamp((u-x)/19,-.78,.78),now,.26);gain.gain.setTargetAtTime(amps[i]*att*pref.mix[['air','air','machine','machine','machine','road','road','air','machine','machine','road'][i]],now,.17)});
 if(pref.ear===1&&t>lastKey){noise('key');lastKey=t+.08+Math.random()*.6}
}
let speakAt=-1;
talk=function(e){
 if(!soundOn||!pref.mix.speech||!window.speechSynthesis||speed>2||paused||performance.now()<speakAt||speechSynthesis.speaking)return;
 let u=new SpeechSynthesisUtterance(e.msg),v=speechSynthesis.getVoices().filter(v=>v.lang.startsWith('en')&&v.localService);
 if(v.length)u.voice=v[e.who%v.length];u.lang='en-US';u.rate=[.96,1.06,1.01,1.12][e.who];u.pitch=[.84,1.15,.68,1.25][e.who];u.volume=min(1,.6*pref.vol*pref.mix.speech);speechSynthesis.speak(u);speakAt=performance.now()+4800
};
$('sound').onclick=async()=>{try{if(!ac)audioStart();soundOn=!soundOn;if(soundOn){await ac.resume();say(1,0,'Summit Ops. Radio check. Welcome to First Light.')}else{window.speechSynthesis?.cancel();await ac.suspend()}LW.sound(soundOn)}catch{note('Sound could not start in this browser')}};

const options=(list,chosen)=>list.map((x,i)=>'<option value="'+i+'" '+(i===chosen?'selected':'')+'>'+x+'</option>').join(''),sel=(id,list,k=0,ic='')=>'<div class="sel '+(ic?'has':'')+'">'+(ic?icon(ic):'')+'<select aria-label="'+id+'" id="'+id+'">'+options(list,k)+'</select></div>',field=(s,body)=>'<div class="field"><span class="label">'+s+'</span>'+body+'</div>',sw=(id,title)=>'<label class="switch">'+title+'<input id="'+id+'" type="checkbox" '+(pref[id]?'checked':'')+'></label>',title=(i,s)=>'<h2 class="title">'+icon(i)+s+'</h2>',button=(id,s)=>'<button id="'+id+'">'+s+'</button>',data=(s,v)=>'<div class="data">'+s+'<b>'+v+'</b></div>',panel=(i,s,b)=>'<section class="panel">'+title(i,s)+'<div class="stack">'+b+'</div></section>',line='<div class="line"></div>';
const fill=(id,list,k=0)=>$(id).innerHTML=options(list,k);
fill('preset',presets);fill('weather',weather,w);fill('season',seasons,season);fill('unit',units);fill('channel',freq,pref.freq);fill('listen',listens,pref.ear);fill('event',events);fill('camera',cams);
LW.speakersMenu();LW.slider('vol',()=>pref.vol,v=>pref.vol=v);for(const k in pref.mix)LW.slider('mix-'+k,()=>pref.mix[k],v=>pref.mix[k]=v);
let cinema=false,cutAt=0,lastUI=-1,dynamic=0,follow=null;
note=msg=>{$('note').textContent=LW.plain(msg)};
const switches={evolve:'auto',clockrun:'day',extended:'ext',cuts:'cuts',gentle:'reduce',subs:'captions'},press=(id,v)=>$(id).setAttribute('aria-pressed',!!v);
function refresh(){
 document.documentElement.classList.toggle('dark',!!pref.theme);LW.theme(pref.theme);
 for(const id in switches)$(id).checked=pref[switches[id]];
 press('pixel',!pref.raw);press('raw',pref.raw);
 $('weather').value=w;$('season').value=season;$('camera').value=cam;$('unit').value=unit;$('role').value=role;
 lastUI=-1
}
function bind(id,fn){$(id).onclick=()=>{fn();refresh()}}
for(const id in switches)$(id).onchange=()=>{const k=switches[id];pref[k]=$(id).checked;if(k==='auto')nextWeather=t+60;if(k==='ext')lastShadow=-1;refresh()};
for(const [id,k] of [['listen','ear'],['channel','freq']])$(id).onchange=()=>{pref[k]=+$(id).value;lastMsg='';say(pref.freq||1,pref.freq===4?3:pref.freq===3?2:1,'Monitoring '+freq[pref.freq]+'.')};
bind('theme',()=>pref.theme=!pref.theme);
LW.speed((rate,off)=>{speed=rate;paused=off;if(off)window.speechSynthesis?.cancel()});LW.sound(false);
function rendering(raw){pref.raw=raw;resize();lastShadow=-1}
bind('raw',()=>rendering(true));bind('pixel',()=>rendering(false));
function custom(){weatherNow(0);skyFrame=-100;lastShadow=-1;if(!clear||!night||evt===2)beam=false;refresh()}
$('hour').oninput=e=>{m=+e.target.value;custom()};
$('weather').onchange=e=>{w=+e.target.value;evt=-1;nextWeather=t+150;if(w===8){snow=.9;request(2,true)}custom()};
$('season').onchange=e=>{season=+e.target.value;snow=[.25,0,.06,.84][season];custom()};
$('unit').onchange=e=>unit=+e.target.value;
function setPreset(n){
 if(n===9)n=floor(rand()*9);if(n<0)return;
 m=[365,690,973,854,1,1332,924,180,338][n];season=[0,1,3,2,3,2,3,3,0][n];w=n===3?7:n===6?8:0;
 snow=season===3?.86:season===0?.23:0;wet=0;evt=-1;ibex=0;nextEvent=t+120;nextWeather=t+200;
 LW.go(1);beam=false;doorMode=laserMode=0;selected=-1;roadHold=false;
 Object.assign(probe,{wait:false,infl:0,h:0});Object.assign(drone,{wait:false,h:0});tram.hold=0;tram.p=.31;
 if(n===0){m=362;season=2;tram.p=1;tram.v=-.025;tram.hold=10}
 weatherNow(0);A.door=n===0||night||n===2?1:0;B.door=clear?1:0;
 if(n===5){cars.length=0;addCar(3,51);startEvent(0)}
 if([4,5,7].includes(n)){tram.p=0;tram.v=.025;laserMode=1;save.tank=max(30,save.tank);A.target=n===5?7:0;A.az=A.goal=.5+sin(A.target*2.6)*1.08+sin(m*.004)*.34;A.el=A.pitch=.6+.07*A.target+.1*cos(m*.01);A.v=A.u=0;air(0)}
 if(n===6){cars.length=0;addCar(2,22);request(2,true)}
 if(n===1){probe.wait=true;releaseAt=0}
 setCamera(0);skyFrame=-100;lastShadow=-1;refresh()
}
bind('setScene',()=>{const n=+$('preset').value;setPreset(n);note(presets[n])});
function launch(){probe.wait=true;note(beam?'Sonde queued until the beam shuts off':probe.h?'Next sonde queued':'Balloon release queued')}
function targetNext(){selected=mod(A.target+1,8);unit=0;note('Dome A turns to '+targets[selected]);refresh()}
function gust(){windAim+=90;note('The wind is turning');say(4,3,'Wind veering across the north ridge.')}
bind('turnWind',gust);
function rolePanel(){
 let r=$('commands');r.innerHTML=[
 '<p>Summit Ops is managing the telescopes, airspace and road. Pick a role to take control.</p>',
 field('Dome A target',sel('target',targets,A.target))+field('Shutter request',sel('shutters',['Automatic','Open both','Close both'],mod(doorMode,3)))+field('Sodium beam',sel('beamMode',['Automatic','Request clearance','Shutter beam'],mod(laserMode,3)))+button('release','Release Sonde-6')+button('survey','Fly Survey-3'),
 button('traffic',roadHold?'Release traffic':'Hold traffic')+button('cryo','Schedule Cryo-4')+button('public','Public Stargazing Night')+field('Dispatch a vehicle',sel('dispatch',fleet))+button('send','Dispatch to ridge'),
 button('nightShot','Frame midnight laser')+button('capture','Save screenshot')+button('mark','Log this sighting')
 ][role];
 if(role===1){$('target').onchange=e=>{selected=+e.target.value;note('Target assigned')};$('shutters').onchange=e=>{doorMode=[0,1,-1][+e.target.value];if(doorMode===1&&!clear)note('Weather interlock active')};$('beamMode').onchange=e=>{laserMode=[0,1,-1][+e.target.value];note(laserMode===1?'Pending safe night sky and airspace':'Laser request updated')};bind('release',launch);bind('survey',()=>{drone.wait=true;note('Lidar survey queued')})}
 if(role===2){bind('traffic',()=>{roadHold=!roadHold;rolePanel()});bind('cryo',()=>{request(0,true);note('Cryo-4 scheduled')});bind('public',()=>{m=1250;startEvent(6);custom()});bind('send',()=>{request(+$('dispatch').value,true);note('Vehicle queued')})}
 if(role===3){bind('nightShot',()=>{setPreset(4);setCamera(2)});bind('capture',capture);bind('mark',()=>{record(evt>=0?events[evt]:targets[A.target]+' · '+weather[w]);note('Sighting logged')})}
}
$('role').onchange=e=>{role=+e.target.value;doorMode=laserMode=0;selected=-1;roadHold=false;rolePanel();refresh()};
bind('trigger',()=>{let n=+$('event').value;if([0,2,6,11].includes(n))setPreset(4);if([7,9].includes(n))setPreset(1);
 if(n===0||n===7||n===10){cars.length=0;addCar(n===10?5:3,61)}if(n===5){cars.length=0;queue.length=0}if(n===3||n===4){cars.length=0;let c=addCar(0,n===3?20:length);if(n===4)c.park=20}
 startEvent(n);custom();if(n===2)beam=false;LW.go();note(events[n])});
let resetting=false;
bind('save',()=>persist(true));LW.fresh('ridge',()=>{resetting=true;localStorage.removeItem(key)});
LW.files({name:'First-Light',place:'ridge',day:()=>day+1,data:()=>{persist();return localStorage.getItem(key)},check:d=>Number.isFinite(d.m)&&Array.isArray(d.log)&&Array.isArray(d.history)&&d.catalog&&d.prefs,take:d=>{resetting=true;localStorage.setItem(key,JSON.stringify(d));location.reload()}});
function monitor(){
 let c=$('scope').getContext('2d');c.fillStyle='#102c41';c.clearRect(0,0,240,240);c.beginPath();c.arc(120,120,119,0,TAU);c.fill();c.strokeStyle='#466578';
 for(let i=1;i<=3;i++){c.beginPath();c.arc(120,120,34*i,0,TAU);c.stroke();c.beginPath();let a=i*TAU/6;c.moveTo(120-102*cos(a),120-102*sin(a));c.lineTo(120+102*cos(a),120+102*sin(a));c.stroke()}
 for(let [x,y,z,f]of dust.slice(0,180)){let a=x*TAU+m/230,r=95*sqrt(y);c.fillStyle=z>.85?'#fff6ce':'#95bdd2';c.fillRect(120+r*cos(a),120+r*sin(a),f*3+1,f*3+1)}
 c.save();c.beginPath();c.arc(120,120,105,0,TAU);c.clip();c.fillStyle='#c6e3e8aa';
 for(let i=0;i<cover*20;i++){let [x,y]=dust[i];c.beginPath();c.ellipse(mod(t*.92+x*260,260),y*228,45,16,.23,0,TAU);c.fill()}c.restore();
 c.fillStyle='#8ffadb';c.font='bold 17px monospace';c.fillText('N',115,18);
 for(let o of [A,B,D]){let r=(1-o.el/1.57)*94;c.strokeStyle=o===A?'#ff9f48':'#73edc2';c.lineWidth=2;c.beginPath();c.arc(120+r*sin(o.az),120-r*cos(o.az),6,0,TAU);c.stroke()}
 let strip=$('strip').getContext('2d');strip.clearRect(0,0,560,70);strip.fillStyle='#8d9fa8';strip.fillRect(4,33,552,5);
 for(let s of [17,50]){strip.fillStyle='#5a9586';strip.fillRect(4+s/length*550-18,21,36,28)}
 for(let v of cars){strip.fillStyle=v.id===0?'#f17d3c':'#4775bf';strip.fillRect(4+v.s/length*546,27-v.side*9,14,17)}
 $('bays').innerHTML=[17,50].map((s,i)=>'<span>'+(i?'Upper bay':'Lower bay')+', '+(cars.some(v=>abs(v.s-s)<3)?'taken':'free')+'</span>').join('');
 let h=$('seeing').getContext('2d');h.clearRect(0,0,560,100);h.fillStyle='#49a88e';save.history.forEach(([,w,x],i)=>h.fillRect(555-i*5.78,99-x*24,4,x*24))
}
function dashboard(){
 let clock=timeStr(m),open=o=>!o.door?'Closed':o.door===1?'Open':round(o.door*100)+'%',obj=A.door?A:B,x=targets[obj.target],c=cars[0],ch=freq[pref.freq],log=logs.filter(e=>!pref.freq||e.ch===pref.freq);
 $('clock').textContent=clock;if(!$('p0').hidden)LW.sky({min:m,air:w===5?'Fog on the ridge':snow>.3?'Snow on the ridge':wet>.3?'Wet ridge':'Dry ridge',from:dir,kt:wind});LW.event(evt>=0&&events[evt],until-t);
 $('ticker').textContent=evt>=0?events[evt]:beam?'Laser guide star active':probe.h?'Sonde-6, reading the wind':storm?'Lightning hold':gale?'Dish 2, stowed for wind':!clear?'Domes shut for weather':obj.door===1?x+', '+(abs(obj.v)>.035?'turning to it':'exposing'):'Shutters moving';
 $('sub').textContent=c?fleet[c.id]+', '+(c.park?'at the top':c.v===0?'waiting':c.d>0?'climbing':'coming down'):'Clear';
 $('lock').textContent=(!A.door?'Shut':A.door===1?'Open':round(A.door*100)+'% open')+', laser '+(beam?'on':'off');
 if(+$('weather').value!==w||+$('season').value!==season)refresh();
 {const now=log.slice(0,14),k=now.map(e=>e.time+e.msg).join();if($('feed').dataset.k!==k){$('feed').dataset.k=k;$('feed').replaceChildren(...now.map(e=>LW.call(voices[e.who],e.msg,e.time)))}}
 {const on=pref.captions&&lastMsg&&t-reportTime<9;$('caption').hidden=!on;if(on&&$('caption').dataset.t!==lastMsg){$('caption').dataset.t=lastMsg;$('caption').replaceChildren(...LW.call(lastCat,lastMsg).childNodes)}}
 $('obs').innerHTML=data('Airspace',beam?'Locked':probe.h||drone.h?'In use':tram.p?'Tram':'Clear')+data('Cloud',round(cover*100)+'%')+data('Shear','<span style="display:inline-block;transform:rotate('+dir+'deg)">↓</span> '+round(wind*1.46)+' kt')+data('Moon',round((1-cos(phase*TAU))*50)+'%');
 let o=unit===1?D:unit===4?B:A,v=cars.find(v=>v.id===[-1,-1,-1,0,-1,-1,-1,2,1,3][unit]),dec=Math.asin(sin(.61)*sin(o.el)+cos(.61)*cos(o.el)*cos(o.az)),ha=atan2(-sin(o.az)*cos(o.el),sin(o.el)*cos(.61)-cos(o.el)*sin(.61)*cos(o.az)),ra=mod(m/60+day*.0657-ha*12/Math.PI,24);
 $('stats').innerHTML=([0,1,4].includes(unit)?data('RA / Dec',timeStr(ra*60)+' / '+(dec/rad).toFixed(1)+'°')+data('Az / Alt',round(o.az/rad)+'° / '+round(o.el/rad)+'°')+(o===D?data('Mount',storm||gale?'Stowing':'Tracking'):data('Shutter',open(o))+data('Exposure',round(o.exp)+' / 40 min')):unit===2?data('Cable height',cableAt(tram.p)[1].toFixed(2)+' m')+data('Swing',(tram.angle/rad).toFixed(1)+'°')+data('Line',storm||evt===9?'Halted':tram.p===0?'Base':tram.p===1?'Summit':'Transit'):unit===5||unit===6?data('Altitude',(unit===5?probe:drone).h.toFixed(1)+' m')+data('Request',(unit===5?probe:drone).wait?'Queued':'Auto')+data('Drift',probe.x.toFixed(1)+' m'):data('Road',v?v.park?'Docked':v.d>0?'Uphill':'Downhill':'At base')+data('Grade',v?(Math.tan(atRoad(v.s)[4])*100*v.d).toFixed(1)+'%':'—')+data('Speed',v?(v.v*3.6).toFixed(1)+' km/h':'—'))+data('Cryo reserve',round(save.tank)+'%')+data('Seeing',seeing.toFixed(2)+'″');
 $('schedule').innerHTML=[A,B].map((o,i)=>data('Dome '+(i?'B':'A')+', '+targets[o.target],!o.door?'Parked':o.door<1?'Shutter moving':abs(o.v)>.035?'Turning':o.exp?'Exposing':'Ready')).join('')+data('Next target',targets[(A.done+1)%7]);
 $('hours').innerHTML=data('Exposures',save.shots)+data('Domes open',save.hours.toFixed(1)+' h')+data('Laser on',save.beam.toFixed(1)+' h');
 {const e=$('history'),k=save.log[0]+save.log.length;if(e.dataset.k!==k){e.dataset.k=k;e.replaceChildren(...(save.log.length?save.log.slice(0,16).map(s=>{const [,at,what]=/^D\d+ (\S+) · (.*)$/.exec(s)||[,'',s];return LW.call('',what,at)}):[LW.call('','Nothing noted yet',m)]))}}
 $('archive').innerHTML=Object.entries(save.catalog).map(([n,v])=>data(LW.plain(n),v+(v===1?' time':' times'))).join('')||data('Nothing yet','Wait for a clear night');
 $('people').innerHTML=jobs.map((s,i)=>data(save.roster[i],s)).join('');
 $('met').innerHTML=data('Temperature',round(temp)+'°C')+data('Humidity',round(hum)+'%')+data('Sun elevation',sun.toFixed(1)+'°')+data('Snow cover',round(snow*100)+'%');monitor()
}
let free=V(24,20,29),pan=0,tilt=0,mouse=new Map(),moved=0;
function camera(){
 if(cam===0||cam===8){let orig=yawCam,el=elev;if(cam===8){yawCam+=pref.reduce?0:t*.027;elev=clamp(.92+tilt,.4,1.52)}classic();yawCam=orig;elev=el;uniforms.focus.value=79;return}
 active=pers;pers.fov=clamp(57/zoom,22,95);pers.updateProjectionMatrix();
 let a=domes[0].g.rotation.y,q=balloon.visible?balloon.position:V(-15,9,-4),r=cabin.position,v=cars[0],p=v?atRoad(v.s):[12,1,10],from,to;
 switch(cam){
 case 1:from=V(-7.55+sin(a)*10.6,11.86,-4.95+cos(a)*10.6);to=V(-7.55,18.36,-4.95);break;
 case 2:from=V(18.38,9.6,5.93);to=V(-5,12.33,-4.12);break;
 case 3:from=V(8.6,9.11,-.24);to=V(4.5,8.54,-.81);break;
 case 4:from=r.clone().add(V(6.55,1.68,6.48));to=r.clone().add(V(0,-1.25,0));break;
 case 5:from=q.clone().add(V(2.85,5.1,7.8));to=q.clone().add(V(1,0,-1));break;
 case 6:from=V(15.1+cos(D.az)*5.36,15.5,-6.45-sin(D.az)*5.36);to=V(14.4,12.75,-6.45);break;
 case 7:from=V(p[0]+(p[0]<0?4:-4),p[1]+3.4,p[2]+4.34);to=V(p[0],p[1]+.64,p[2]);break;
 case 9:from=free;to=free.clone().add(V(-24,-15,-29));break
 }
 pers.position.copy(from);pers.lookAt(to);pers.rotation.reorder('YXZ');pers.rotation.y+=pan;pers.rotation.x=clamp(pers.rotation.x+tilt,-1.55,1.55);uniforms.focus.value=from.distanceTo(to)
}
function setCamera(i){cam=mod(i,10);zoom=1;pan=tilt=0;yawCam=.42;elev=.49;free.set(24,20,29);skyFrame=-100;cutAt=t+14;$('camera').value=cam}
$('camera').onchange=e=>setCamera(+e.target.value);
for(const [id,d] of [['left',-1],['right',1]])bind(id,()=>{if(cam)setCamera(0);yawCam-=d*Math.PI/4;skyFrame=-100});
// Moving inside a fixed view hands you the free camera, exactly where that view stood.
function freeHere(){
 if(cam===0||cam===9)return true;
 if(cam===8){const a=yawCam+(pref.reduce?0:t*.027),z=zoom;setCamera(0);yawCam=a;zoom=z;return true}
 const d=pers.getWorldDirection(V(0,0,0)),at=pers.position.clone(),z=zoom;setCamera(9);free.copy(at);pan=atan2(-d.x,-d.z)-atan2(24,29);tilt=Math.asin(d.y)+atan2(15,Math.hypot(24,29));zoom=z;return true
}
function magnify(f){zoom=clamp(zoom*f,.5,5);cutReal=performance.now()+20000}
import('../shared/move.js').then(({steer,slide,within})=>steer({el:canvas,can:freeHere,cursorZoom:()=>cam===0,wake:()=>{cutReal=performance.now()+20000},
 turn:(x,y)=>{if(cam===9){pan+=x*.0045;tilt+=y*.0045;return}yawCam-=x*.007;elev=clamp(elev+y*.006,range.visible?.36:.08,1.47);skyFrame=-100},
 move:(x,y)=>{if(cam===9){const k=.05/zoom,a=pers.rotation.y;free.x=clamp(free.x-x*k*cos(a)-y*k*sin(a),-85,85);free.z=clamp(free.z+x*k*sin(a)-y*k*cos(a),-85,85);free.y=clamp(free.y+y*k*sin(pers.rotation.x),3,70);return}
  const [a,b]=slide(yawCam,elev,(ortho.right-ortho.left)/W,x,y);roam=within(roam[0]+a,roam[1]+b,55)},
 zoom:k=>{const was=zoom;magnify(k);return zoom/was},home:()=>{roam=[0,0];zoom=1;yawCam=.42;elev=.49;setCamera(0);skyFrame=-100}}));
bind('plus',()=>magnify(1.18));bind('minus',()=>magnify(1/1.18));
let canvas=renderer.domElement;
canvas.addEventListener('wheel',e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.001))},{passive:false});
canvas.onpointerdown=e=>{mouse.set(e.pointerId,[e.clientX,e.clientY]);canvas.setPointerCapture(e.pointerId);moved=0};
canvas.onpointermove=e=>{let p=mouse.get(e.pointerId);if(!p)return;let dx=e.clientX-p[0],dy=e.clientY-p[1];moved+=abs(dx)+abs(dy);cutReal=performance.now()+20000;
 if(mouse.size>1){let q=[...mouse.values()].find(v=>v!==p);magnify(Math.hypot(e.clientX-q[0],e.clientY-q[1])/max(1,Math.hypot(p[0]-q[0],p[1]-q[1])));moved=100}
 else if(moved>4){freeHere();if(cam===9){pan+=dx*.0045;tilt+=dy*.0045}else{yawCam-=dx*.007;elev=clamp(elev+dy*.006,range.visible?.36:.08,1.47);skyFrame=-100}}
 mouse.set(e.pointerId,[e.clientX,e.clientY])};
canvas.onpointercancel=e=>mouse.delete(e.pointerId);
canvas.onpointerup=e=>{mouse.delete(e.pointerId);if(moved>5||mouse.size)return;
 let rect=canvas.getBoundingClientRect(),u=e.clientX-rect.left,v=e.clientY-rect.top;
 function hit(pos,r){let a=V(...pos).project(active),b=V(...pos).add(V(0,r,0)).project(active);return a.z<=1&&Math.hypot((a.x+1)*W/2-u,(1-a.y)*H/2-v)<max(14,abs(b.y-a.y)*H*.59)}
 if(hit([-7.55,11.8,-4.95],5.4))targetNext();
 else if(hit([5.6,10.7,-7.62],3.56)){unit=4;B.done++;B.goal+=.6;B.v=.38;note('Dome B is turning')}
 else if(hit([-18.64,13,-2.25],2.6))gust();
 else if(hit([-16.46,9,-6.96],3.1)){unit=5;launch()}
 else if(hit([15.1,12,-6.45],4))unit=1;
 else if(hit(cabin.position.clone().add(V(0,-2,0)).toArray(),2))unit=2;
 else for(let q of moving)if(hit(q.g.position.toArray(),1.86)){unit=max(0,units.indexOf(fleet[q.id]));note(fleet[q.id]);break}
 refresh()};
function capture(){draw();let a=document.createElement('a');a.href=artPhoto(canvas);a.download='First-Light-D'+(day+1)+'-'+timeStr(m).replace(':','')+'.png';a.click();note('Photo saved')}
bind('shot',capture);
function cinemaMode(on){cinema=on;cutReal=0;document.body.classList.toggle('cine',on);if(on){document.documentElement.requestFullscreen?.().catch(()=>{});cutAt=t+6}else{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});setCamera(0)}resize()}
bind('cinema',()=>cinemaMode(true));bind('exit',()=>cinemaMode(false));document.onfullscreenchange=()=>{if(!document.fullscreenElement&&cinema)cinemaMode(false);resize()};
let prevFrame=performance.now(),lastSave=0,acc=0,fps=0,elapsed=0,cutReal=0,dirty=true;
function loop(now){
 let dt=clamp((now-prevFrame)/1000,0,.33);prevFrame=now;if(!paused){acc+=dt*speed;while(acc>=1/30){tick(1/30);routines(1/30);acc-=1/30}}
 if(cinema&&pref.cuts&&!pref.reduce&&t>cutAt&&now>cutReal){setCamera(beam?pick([1,2,0]):probe.h?5:evt===3||cars.length&&rand()<.33?7:A.door>0&&A.door<1?1:pick([8,6,4,2,0,3]));cutReal=now+9000}
 if(lastUI<0||now-lastUI>305){dashboard();lastUI=now;audioUpdate()}
 if(now-lastSave>10000&&!resetting){persist();lastSave=now}
 draw();fps++;elapsed+=dt;
 if(elapsed>6){fps=elapsed=0}
 requestAnimationFrame(loop)
}
new ResizeObserver(resize).observe(view);window.addEventListener('resize',resize);window.addEventListener('pagehide',()=>{if(!resetting)persist()});document.onvisibilitychange=()=>{if(document.hidden&&!resetting)persist();prevFrame=performance.now()};
rolePanel();refresh();say(1,0,'Summit Ops online. Both instruments reporting.');say(3,2,'Cryo Four has the uphill lane. Shuttle Seven, hold at the turnout.');resize();dashboard();
// The whole island on the home page, and your own view back when you step inside
LW.home({kept:[()=>pref.raw,k=>pref.raw=k],view:[()=>({cam,zoom,pan,tilt,yawCam,elev,free:free.clone(),roam:[...roam]}),v=>{({cam,zoom,pan,tilt,yawCam,elev,roam}=v);free.copy(v.free)}],
 front(){cam=0;zoom=1;pan=tilt=0;yawCam=.42;elev=.49;roam=[0,0];pref.raw=false},after(){skyFrame=-100;resize()}});
draw();requestAnimationFrame(loop);

}catch(e){document.getElementById('loading').innerText='Unable to start. Enable WebGL 2 in a modern browser. '+e.message;console.error(e)}