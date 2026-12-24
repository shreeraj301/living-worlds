// Slack Water engine. The interface around it lives in index.html and ../shared.
import * as T from 'three';
const PI=Math.PI,TAU=2*PI,{sin,cos,abs,sqrt,atan2,hypot,min,max,floor}=Math,clamp=(x,a=0,b=1)=>max(a,min(b,x)),lerp=(x,y,t)=>x+(y-x)*t,wrap=a=>atan2(sin(a),cos(a)),pad=n=>('0'+floor(n)).slice(-2),clock=m=>pad(m%1440/60)+':'+pad(m%60),pick=(a,r)=>a[floor(r*a.length)]
const weather=LW.skies,seasons=['Spring','Summer','Autumn','Winter'],events=['Offshore distress call','Bridge gear jam','Seal on slipway','Sudden sea haar','Fouled trawler net','Bulk diesel delivery','Harbour regatta','Visiting tall mast','Lifeboat exercise','Seawall overtop','Channel dredging','Late commuter'],durations=[52,31,27,65,80,44,105,86,75,38,58,35]
const fleet=[
['Kittiwake','Commuter ferry',-15,7.2,3.1,4.5,'Saltwick','B1','Mara'],['Gannet','Trawler',-25,6.8,2.9,3.6,'North Ness','Hoist','Ivo'],['Bollard 4','Harbour tug',-15,5,2.9,3.8,'West Roads','P1','Alba'],['Pilot 1','Pilot launch',13,4.4,1.9,6.3,'Grey Spit','Slip A','Jude'],['Skimmer-9','Hydrofoil',-5,6.6,2.6,6.9,'Dunlin','B2','Ari'],['Coaster-4','Bulk coaster',5,7.65,3.2,3,'Farhaven','B3','Otis'],['Lifeboat-1','Rescue boat',32,5.5,2.5,5.7,'East Bank','Slip B','Nell'],['Scoop-6','Grab dredger',-34,5.6,2.9,2.9,'Mud Flats','Jetty','Owen'],['Tern-2','Gaff yacht',-5,5.4,2.3,3.4,'Eider Bay','P2','Ada'],['RIB-7','Coastguard',37,3.7,1.8,6.4,'Old Head','Watch','Kit']]
const jobs=['Fuel bowser','Forklift','Baggage tractor','Fish lorry','Service truck','Coastguard','Ambulance','Fire tender','Shuttle bus','Sweeper','Gritter','Market van']
function init(seed=723){
 let s={seed,t:0,m:8*60+16,day:0,season:1,w:1,auto:true,change:210,level:0,wind:9,current:-3,water:0,tide:0,wet:0,flash:0,thunder:0,moon:.08,dir:-1,reverse:0,gate:1,lift:1,owner:1,hold:false,manual:0,roadUntil:0,lifts:1,fish:0,fuel:7800,ice:480,events:Array(12).fill(0),cool:Array(12).fill(0),nextEvent:66,nextRadio:17,log:[],radio:[],role:0,ships:[],cars:[],vans:[],recover:0,seen:[],ferry:15}
 s.ships=fleet.map(([name,role,x,L,W,top,port,berth,skipper],i)=>{
 let p=i==2||i==8,z=p?18.4:-5,ang=p?PI/2:-PI/2
 return {name,role,x,z,top,L,W,port,berth,skipper,i,hx:x,hz:z,ang,a:ang,st:'Moored',timer:[2,0,18,37,56,90,110,143,164,74][i],route:[],v:0,stw:0,rudder:0,crab:0,load:[3,8,1,0,3,18,0,4,1,0][i],fuel: eighty(i),hours:0,trips:0,age:0,queue:0,priority:0,pass:0,service:0,off:0,draft:L*.12,side:1}
 })
 function eighty(i){return 98-i*3}
 let b=s.ships[1]; Object.assign(b,{x:15,z:11,a:PI,st:'Inbound',v:2.1,side:1});approach(s,b)
 for(let i=0;i<6;i++)s.cars.push({d:(i%3)*15+1,dir:i<3?1:-1})
 s.cars.forEach((c,i)=>c.d=c.dir==1?26-i*4.25:[5,.75,49][i-3])
 for(let i=0;i<12;i++)s.vans.push({d:i*11,wait:3+i*3,mission:-1,park:0,done:0})
 s.locals=Array.from({length:32},(_,i)=>({x:i<23?-35+i*2.25:26+(i-23)*1.1,z:i<23?-9.8:18.83,home:i<23?-35+i*2.25:26+(i-23)*1.1,shift:(i%4)*80+320,pace:.58+(i%5)*.14,stride:0}))
 return inhabit(s)
}
function rand(s){return (s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0)/4294967296}
function log(s,msg){s.log.unshift([clock(s.m),msg]);s.log.length=min(s.log.length,60)}
function fire(s,i){
 if(s.events[i]>0)return
 s.events[i]=durations[i];s.cool[i]=s.t+durations[i]+180;log(s,events[i]);launchStory(s,i);if(i>=12)return
 const b=s.ships[[6,1,3,0,1,0,2,8,6,0,7,0][i]]
 if([0,2,4,6,7,8,10,11].includes(i)){request(s,b);b.priority=i==0?1000:180}
 if([0,1,6,8].includes(i))talk(s,null,0,({0:0,1:2,6:3,8:1})[i],16)
 if(i==1){s.jam=0;s.vans[4].done=-1;s.vans[4].wait=0}
 if(i==3){s.old=s.w;s.w=5;talk(s,null,0,11,20)}
 if(i==5)s.collect=false
 if(i==9)s.wet=1
 if(i==2)talk(s,b,3,8)
 if(i==11)talk(s,b,3,3)
 if(i==4)b.fouled=true
 if(i==6)b.show=true
 if(i==8)b.drill=true
 if(i==0)b.rescue=true
 if(i==10)b.dig=true
 if(i==7)b.visit=true
}
function request(s,b){
 if(b.st=='Moored'||b.st=='At sea')b.timer=0
 if(b.st=='Turnaround')b.rush=true
 b.priority=max(125,b.priority)
 if(b.st=='Holding')b.pass=0
}
function setroute(b,points){b.route=points;b.age=0;b.leg=0}
function anchorage(b){return [b.side*(54+floor(b.i/5)*11),[-20,-10,0,22,32][b.i%5]]}
function lanes(b){
 return b.hx==5?[[5,11]]:b.hz>0?[[b.hx,11]]:b.hx>25?[[b.hx,11]]:[[b.hx,3.38],[5,3.38],[5,11]]
}
function approach(s,b){
 let a=lanes(b).reverse()
 if(b.side==1&&b.hx>25)a=[[b.hx,11]]
 setroute(b,[...(abs(b.x)>43?[[46*b.side,11]]:[]),...a,[b.hx,b.hz]])
}
function clearance(s,b){
 b.side=sideOf(s,b);b.under=b.i==3&&s.water<-.36&&s.lift==0&&!s.events[1];s.owner=b.i;b.priority=0;b.queue=0;b.age=0
 if(b.st=='Holding'){
 b.st='Inbound';approach(s,b);talk(s,b,0,s.w==5?6:0)
 }else{
 b.st='Outbound';
 let path=lanes(b)
 if(b.i==6&&b.rescue)path=[[32,11]],b.side=1
 if(b.i==6&&b.drill)path.push([36,14],[33,11])
 if(b.i==9)path=[[37,5],[30,7],[28,10],[35,13]]
 if(b.i==3&&b.side==1)path.push([11,8],[14,12])
 if(b.i==2)path.push([-20,10],[-17,6],[-11,8],[-13,12],[-21,11])
 if(b.i==7)path.push([-19,11],[-20,12])
 setroute(b,[...path,[47*b.side,11]])
 talk(s,b,0,2)
 }
 b.why='';b.tripTime=s.t;bookings(s)
 if(b.i==5&&s.wind>12){s.tug=34;broadcast(s,s.ships[2],0,572)}
 if(b.under)broadcast(s,b,1,591,14)
 if(b.i==3)broadcast(s,b,0,588)
 if(b.i==7&&b.st=='Outbound')b.load=4
 if(b.i==0)emit(s,'wheels',-15,-10)
 log(s,b.name+' · '+b.st.toLowerCase()+' clearance')
}
function needs(b){return b&&b.side==1&&b.hx<25&&!b.under}
function bridge(s,d){
 let b=s.ships.find(v=>v.permit&4),before=b&&(b.st=='Inbound'?b.x>15:b.x<27)
 let want=(needs(b)&&before)||s.manual>0||s.events[1]>0
 if(b?.under&&abs(b.x-21)<7)want=false
 let clear=s.walk<=0
 for(let c of s.cars){
 // northbound starts z=27, southbound z=-27
 let stop=c.dir==1?26:5
 if(c.d>stop+.01&&c.d<stop+22)clear=false
 let step=4.6*d
 if((want||s.lift>0||s.gate>.02)&&c.d<=stop+.01)step=min(step,stop-c.d)
 for(let a of s.cars)if(a!=c&&a.dir==c.dir){let gap=(a.d-c.d+54)%54;if(gap<4.2)step=min(step,max(0,gap-3.85))}
 c.d=(c.d+max(0,step))%54
 }
 let prev=s.gate,pl=s.lift
 s.manual=max(0,s.manual-d)
 s.gate=clamp(s.gate+((want||pl>0)?1:-1)*d*.48)
 s.pin=clamp(s.pin+(want&&clear&&s.gate==1?d:-2*d))
 if(want&&clear&&s.gate==1&&s.pin==1){
 let jam=s.events[1]>0&&!(b&&abs(b.z-11)<5&&abs(b.x-21)<b.L/2+3.4)
 s.lift=jam?pl+clamp(.5-pl,-d*.215,d*.215):min(1,pl+d*.215)
 }
 if(!want)s.lift=max(0,pl-d*.215)
 if(!prev&&s.gate){emit(s,'relay',21,1);s.dog=4}
 if(pl==0&&s.lift>0)emit(s,'pin',21,4)
 if(pl!=s.lift&&(s.lift==0||s.lift==1))emit(s,'lock',21,4)
 if(b){
 if(!prev&&s.gate)talk(s,b,1,b.i==8?11:0)
 if(!pl&&s.lift)talk(s,b,1,1)
 if(pl<1&&s.lift==1){s.lifts++;talk(s,b,1,2)}
 if(pl==1&&s.lift<1){s.roadUntil=s.t+13;talk(s,b,1,3)}
 if(prev&&!s.gate)talk(s,b,1,7)
 }else if(pl<1&&s.lift==1)s.lifts++
}
function move(s,b,d){
 let [x,z]=b.route[0],dx=x-b.x,dz=z-b.z,D=hypot(dx,dz),last=b.route.length==1,inside=b.st!='Cruising',inbound=b.st=='Inbound',stop=0
 let goal=atan2(dz,dx),rev=(b.st=='Outbound'&&b.leg==0)&&b.i!=5||(inbound&&last&&b.i==5)
 if(b.under&&s.water>-.18&&abs(b.x-21)>6)b.under=false
 if(needs(b)&&inside&&s.lift<.999&&abs(b.z-11)<3&&((inbound&&b.x>21)||(!inbound&&b.x<21)))stop=max(0,abs(b.x-21)-b.L/2-2.9)+.001
 let mass=b.L*b.W*.2+b.load*.055,acc=(.8+4/mass),limit=inside?min(b.top,s.w==5?1.55:s.events[10]?1.9:2.65):b.top*1.37
 if(b.fouled)limit*=.72
 if(b.i==8&&!inside)limit*=clamp(.7+.3*sin(s.windAngle-b.a),.57,1)
 if(b.i==4&&s.wind>19)limit*=.67
 if(b.i==5&&s.tug>0)limit*=.86
 if(b.i==9&&b.leg==1&&inside&&D<2)limit*=.63
 if(b.i==7&&b.dig)limit*=.87
 let target=min(limit,sqrt(2*acc*max(0,(stop?stop-.001:D)-(last&&inbound?.02:0)))+(stop?0:last&&inbound?.15:1.15))
 let cx=s.current*(.17+.12*Math.exp(-((b.x-21)**2+(b.z-11)**2)/32)),cz=s.wind*.012*sin(s.windAngle+b.i)+.1*sin(b.z*.5+s.t*.29),cross=cz*cos(goal)-cx*sin(goal)
 b.crab=clamp(-cross/max(1,b.v),-.36,.36)*min(1,D/3)
 let anticipate=0
 if(!last&&!rev&&D<max(2,b.v*1.42)){
 let next=b.route[1],bend=wrap(atan2(next[1]-z,next[0]-x)-goal)
 if(abs(bend)<1.9)anticipate=bend*clamp(1-D/max(2,b.v*1.42))*.5
 }
 let desired=goal+anticipate+(rev?PI:0)+b.crab+(rev?.075*sin(b.age*2):0),error=wrap(desired-b.a)
 if(abs(error)>1.25)target*=.44
 b.rudder=clamp(error*2.1,-.65,.65)
 let torque=clamp(error,-1,1)*(1.78+b.v*.57)*6/b.L
 b.yaw=lerp(b.yaw,torque,min(1,d*(9.5-mass*.36)))
 b.a=wrap(b.a+b.yaw*d)
 let gear=rev?-1:1
 if(gear!=b.gear){b.gear=gear;b.gearWait=.35+.09*mass;emit(s,'clutch',b.x,b.z)}
 if(b.gearWait>0){b.gearWait-=d;target=0}
 let drag=(.058+b.W*.012)*b.v*b.v,thrust=clamp((target-b.v)*3+drag,-acc,acc+drag)
 if(b.route.length>1&&D<3.5&&inside)thrust-=.22*b.v
 
 b.v=clamp(b.v+(thrust-drag)*d,0,limit)
 let delta=min(D,stop?stop-.001:100,b.v*d)
 b.stw=max(0,b.v-.5*cx*cos(goal))
 if(stop&&delta<.001){b.v=0;b.stw=0}
 let drift=clamp(cross+b.v*sin(b.crab)+(rev?.086:0),-.29,.29)*d*min(1,D/2,b.v)
 b.sway=lerp(b.sway,drift/d,d*5)
 b.loadPower=lerp(b.loadPower,clamp((abs(thrust)+drag)*.29),d*3)
 let side=b.sway*d*min(1,D)
 let bearing=goal+anticipate*.49
 b.x+=delta*cos(bearing)-side*sin(bearing);b.z+=delta*sin(bearing)+side*cos(bearing)
 b.hours+=d/60;b.fuel=max(0,b.fuel-d*b.stw*.024)
 if(D-delta<.055&&!stop){
 b.x=x;b.z=z;b.route.shift();b.leg++
 if(!b.route.length)finish(s,b)
 else if(inbound&&b.route.length==1)talk(s,b,2,5)
 }
}
function finish(s,b){
 b.age=0;b.v=b.stw=b.rudder=b.crab=b.yaw=b.sway=b.loadPower=0
 if(b.st=='Inbound'){
 work(s,b);emit(s,'dock',b.x,b.z);b.st='Turnaround';b.timer=b.fouled?52:32;b.fouled=false;b.trips++;b.service=0;b.a=b.i==5?PI/2:b.ang;b.priority=0
 log(s,b.name+' alongside · '+b.berth);talk(s,b,3,1)
 }else if(b.st=='Outbound'){
 talk(s,b,0,11);b.st='Cruising';let j=b.i,h=b.side
 seaPassage(s,b)
 }else{
 b.st='At sea';b.timer=6+rand(s)*17
 if(b.rescue){broadcast(s,b,2,577,16);b.returnRescue=true}
 b.show=b.rescue=b.drill=b.dig=b.visit=false
 }
}
function service(s,b,d){
 if(b.i==1&&s.wind>23&&b.service>6&&b.service<17)return
 if(b.i==0&&s.events[11]&&b.service>20)return
 if(b.service<2.95&&b.service+d>=2.95&&b.hz<0&&s.vans.some(v=>abs(v.d-19+b.hx)<2))return
 b.timer-=d;b.service+=d
 let u=b.service
 for(let [at,l] of [[3,2],[7,4],[15,10],[18,5],[25,6],[30,11]]){
 if(u>=at&&u-d<at){
 if(l==4&&b.i==1){unload(s,b);emit(s,'winch',b.x,b.z)}
 if(l==5){let q=min(s.fuel,100-b.fuel);s.fuel-=q;b.fuel+=q}
 if(l==2)emit(s,'latch',b.x,b.z);if(l!=10&&(l!=4||b.i==1))talk(s,b,3,l)
 }}
 if(b.timer<=0){b.st='Moored';b.timer=35+rand(s)*85;b.service=0;if(!b.i)b.timer=(s.ferry-s.m%s.ferry)+12;if(b.rush){b.timer=0;b.rush=false}}
}
function people(s,d){
 let ferry=s.ships[0],tow=s.ships[2]
 for(let [i,p] of s.locals.entries()){
 let x=p.home,z=i<23?-9.8+(i%3)*.25:18.83+i%3*.43
 let on=s.m>p.shift&&s.m<p.shift+760
 if(i<23){
 if(!on&&i%4!=0){x=-17+i%14;z=-14}
 else if(s.w==6||s.w==4){x=-17+i%15;z=-13.55}
 else if(i%5==0&&ferry.st=='Turnaround'){x=-15+(i%4)*.61;z=-9.48}
 else if(i%6==2&&tow.v>0){x=-13+(i%3);z=-9.2}
 else if(i%3==1&&s.ships[1].st=='Turnaround'){x=-27+i%7;z=-10}
 else{x+=sin(i*9+floor((s.t+i*3)/17)*17)*3}
 }else if(!on||s.w==6){x=28+i%3;z=22}
 else if(s.lift>.5){x=26.4+i%4;z=18.55+i%2*.55}
 else x+=1.4*cos(floor((s.t+i)/16)*13)
 p.working=on
 p.routine=!on?'Off shift':s.w==6?'Taking shelter':i>=23?'On the promenade':p.job
 if(on&&s.m>=p.break&&s.m<p.break+30){p.routine='Lunch with '+p.friend;x=i<23?-16+p.seat:26+p.seat;z=i<23?-13.4:20.4}
 if(on&&i%5==0&&ferry.st=='Turnaround')p.routine='Meeting the ferry'
 if(s.events[13]&&i<6){x=4+i*.6;z=-13.1;p.routine='Tower field trip'}
 if(s.events[12]&&i==5){x=-15;z=-10;p.routine='Looking for a suitcase'}
 let dX=x-p.x,dZ=z-p.z,len=hypot(dX,dZ),speed=min(len,p.pace*d)
 if(len>.045){p.x+=speed*dX/len;p.z+=speed*dZ/len;p.stride+=speed*4}
 }
}
function tick(s,d){
 s.t+=d;if(s.stopped)s.tide+=d;else s.m+=d;s.tug=max(0,s.tug-d);s.dog=max(0,s.dog-d)
 if(!s.history||s.t>=(s.sampleAt||0)){s.history??=[];s.history.push([floor(s.m),s.w,s.water,s.current]);if(s.history.length>144)s.history.shift();s.sampleAt=s.t+15}
 if(s.m>=1440){s.m-=1440;s.day++;s.shop=max(0,s.shop-2);s.locals.forEach(p=>p.meetings++);s.moon=(s.moon+1/29.53)%1;if(s.day%7==0)s.season=(s.season+1)%4;s.ice+=120;s.fuel+=900}
 let phase=(s.day*1440+s.m+s.tide)*TAU/745
 s.water=(.44+.29*cos(s.moon*2*TAU))*sin(phase)+(s.events[9]?.42:0)
 s.current=cos(phase)*4.1
 if(s.current*s.dir<-.2){if((s.reverse+=d)>8){s.dir*=-1;s.reverse=0;talk(s,null,0,s.dir>0?4:5,20)}}else s.reverse=0
 s.wind=([5,9,11,14,19,3,26,36,15][s.w])*(1+.15*sin(s.t*.31))
 s.wet=clamp(s.wet+d*([3,4,6,8].includes(s.w)?.046:-.012))
 s.flash=max(0,s.flash-d*2)
 if(s.w==6&&s.t>s.thunder){s.flash=1;emit(s,'thunder',-40+rand(s)*75,-39);s.thunder=s.t+6+rand(s)*15}
 if(s.auto&&s.t>s.change&&!s.events[3]){s.w=pick([[1,3,0,5,2],[0,1,0,3,6],[1,2,4,7,5],[8,2,0,4,5]][s.season],rand(s));s.change=s.t+100+rand(s)*170;talk(s,null,0,6+s.w,20)}
 for(let i=0;i<20;i++)if(s.events[i]>0&&(s.events[i]=max(0,s.events[i]-d))==0){resolve(s,i);if(i==3)s.w=s.old;if(i==1)talk(s,s.ships[1],1,10)}
 if(s.t>s.nextEvent){let i=floor(rand(s)*20);if(s.cool[i]<s.t&&!(i==6&&s.wind>20)&&!(i<12&&s.events.slice(0,12).some(Boolean)))fire(s,i);s.nextEvent=s.t+44+rand(s)*64}
 if(s.t>s.nextRadio){s.nextRadio=s.t+53;talk(s,null,0,6+s.w,20)}
 life(s,d);bookings(s);schedule(s);bridge(s,d);ground(s,d);if(s.t>=(s.walkAt||0)){people(s,.2);s.walkAt=s.t+.199}
 let best=-Infinity,candidate=null
 for(let b of s.ships){
 b.age+=d
 if(b.st=='Outbound'&&b.i==6&&b.leg==0&&b.age<1.2)b.splash=1
 else b.splash=max(0,(b.splash||0)-d*.65)
 if(b.route.length){
 if(atWork(s,b,d))continue
 if(b.i==7&&b.st=='Outbound'&&b.leg==4&&b.age<33)b.v=0
 else move(s,b,d)
 if(b.v>.09||b.st=='Cruising')b.stranded=0
 else b.stranded=(b.stranded||0)+d
 if(b.stranded>90){s.recover++;b.stranded=0;s.manual=18;order(s,4,'Inspect blockage',3);log(s,'Escort requested · '+b.name)}
 continue
 }
 if(b.st=='Turnaround'){service(s,b,d);continue}
 if(b.st=='Moored'||b.st=='At sea'){
 b.timer-=d;if(b.timer>0)continue
 let inbound=b.st=='At sea'
 b.st=inbound?'Holding':'Ready';b.queue=s.t;b.age=0
 if(inbound){b.a=b.side==1?PI:0;b.load=b.i==1?8:b.load}
 talk(s,b,2,b.rescue?7:inbound?0:1,b.rescue?16:12)
 }
 if(b.age>d&&b.age<=2*d&&s.owner>=0&&b.st=='Holding')talk(s,b,0,1)
 b.why=reason(s,b)
 if(b.why){if(b.why.includes('deeper')&&!b.warn){b.warn=true;broadcast(s,b,0,571)}continue}
 b.warn=false
 let score=b.priority+(b.st=='Holding'?27:0)+b.age
 if(s.hold&&!b.rescue)continue
 
 if(score>best){best=score;candidate=b}
 }
 bookings(s);if(candidate&&!reason(s,candidate))clearance(s,candidate)
}

// Slack Water Second Edition. All clocks below are in simulated seconds.
const quiet=['Lost suitcase','Tower field trip','The repaired bell','Backup generator','Misdirected delivery','Loose fender','Pup in the floodlight','The last bus']
events.push(...quiet);durations.push(72,67,45,41,74,50,59,72)
const crafts=['Auction porter','Harbour photographer','Net maker','Baker','Shipwright','Ferry regular','School pupil','Night watch','Customs clerk','Market buyer','Visiting family','Deckhand']
const names='Finn Bea Jonas Alba Saul Eva Max Iona Ravi Elsie Iris Owen Pia Seth Gwen Theo Rosa Leo Kit Orla Simon Kai Ida Luca Ruth Gem Remy Ines Noah Ben May Milo'.split(' ')
function inhabit(s){
 if(s.version==2)return s
 s.version=2
 while(s.events.length<20){s.events.push(0);s.cool.push(0)}
 Object.assign(s,{queueV:[],serial:0,air:[],stamps:[],lot:null,ledger:[],turns:0,shop:0,sold:0,cold:0,spoil:0,catchTotal:0,bus:{age:0,phase:0,due:0},passenger:{stage:0,age:0,name:'Eva',rides:0},story:[],wear:0,heave:0,walk:0,walkNext:s.t+12,pin:1,traffic:0,drain:0,snow:0,windAngle:.45,rain:0,fog:0,front:0,prevW:-1,shift:0,depth:0,door:0,dog:0,nextShift:0,watch:[],reserve:0,cycle:0,tug:0,bell:0,bag:0})
 s.ships[5].hz=-4.56;if(s.ships[5].st=="Moored"){s.ships[5].a=PI/2;s.ships[5].z=-4.56};for(let b of s.ships)Object.assign(b,{engine:0,rpm:0,gear:0,gearWait:0,yaw:0,sway:0,loadPower:0,trim:0,lever:0,action:'',watched:0,permit:0,why:'',under:false,warm:0,lastWake:0,tripTime:0,mooring:1})
 for(let [i,p] of s.locals.entries())Object.assign(p,{name:names[i],job:crafts[i%12],friend:names[i^1],routine:'On the quay',meetings:0,seat:i%6,break:660+(i*23)%147,working:true})
 for(let [i,c] of s.vans.entries())Object.assign(c,{depot:71+i*4.45,d:71+i*4.45,base:true,task:'At depot',target:-1,park:0,wait:3+i*2,speed:0,runs:0,requests:[],phase:0})
 s.radio=[];s.history??=[]
 return s
}
function emit(s,id,x,z,k=1){s.stamps.push([s.t,id,x,z,k]);if(s.stamps.length>36)s.stamps.shift()}
function broadcast(s,b,voice,id,ch=12,delay=0,guard='',priority=1){
 let i=b?.i??-1
 if(s.queueV.some(q=>q[2]===id&&q[3]===i))return
 let msg=[s.t+delay,ch,id,i,voice,guard,priority,++s.serial,s.t+(priority>=3?32:16)+delay]
 s.queueV.push(msg)
 if(s.queueV.length>48)s.queueV.shift()
}
function talk(s,b,k,l,ch=k==1?14:12){
 let id=b?b.i*48+k*12+l:480+l,when='',p=ch==16?5:k==1?3:1
 if(b){
 if(k==2&&l==0)id=b.i==1?565:b.i==8?592:499+7*b.i
 if(k==0&&l==1){id=497+7*b.i;when='Holding'}
 if(k==0&&[0,2,6].includes(l)){p=3;when=b.st;if(b.i==1&&l==0)id=566}
 if(k==1&&l==2)when='open'
 if(k==3&&l==2&&b.hz>0)return
 if(k==3&&l==11&&b.i!=0)return
 }
 broadcast(s,b,k,id,ch,0,when,p)
}
function validCall(s,m){return !m[5]||(m[5]=='open'?s.lift==1:s.ships[m[3]]?.st==m[5])}
function radioStep(s){
 if(!s.queueV.length)return
 let best=-1,rank=-1
 for(let j=s.queueV.length-1;j>=0;j--){
 let m=s.queueV[j]
 if(s.t>m[8]||!validCall(s,m)){s.queueV.splice(j,1);if(best>j)best--;continue}
 if(m[0]<=s.t&&m[6]>=rank&&(!(s.air[m[1]]>s.t)||m[6]==5)){rank=m[6];best=j}
 }
 if(best<0)return
 let m=s.queueV.splice(best,1)[0];m[0]=s.t
 let duration=typeof clips==='undefined'?3.4:clips[m[2]][1]
 s.air[m[1]]=s.t+duration+.38;s.radio.unshift(m);if(s.radio.length>42)s.radio.pop()
 if(m[4]==0&&m[3]>=0&&['Inbound','Outbound','Holding'].includes(m[5]))broadcast(s,s.ships[m[3]],2,495+7*m[3]+(m[5]=='Holding'?1:0),m[1],duration+.38,m[5],2)
}
const transiting=b=>b.st=='Inbound'||b.st=='Outbound'
function sideOf(s,b){return b.st=='Holding'||transiting(b)?b.side:b.i==2||b.i==7?-1:b.hx>25||s.dir==-1||[0,5,8].includes(b.i)?1:-1}
// Sectors W1, basin, bridge, E3 and the central turn are reserved as a bit field.
function sector(s,b){
 let side=sideOf(s,b)
 if(b.hx>25)return 8
 if(b.hz>0&&side<0)return b.i==2?3:1
 if(b.st=='Inbound'&&b.z<5&&abs(b.x-5)<5)return 18
 if(b.st=='Inbound'&&b.z<5&&b.x<0&&b.x>-40)return 2
 if(b.st=='Outbound'&&b.z>8&&b.x>14&&side>0)return 12
 if(b.st=='Outbound'&&b.z>8&&b.x< -7&&side<0)return 1
 return (side<0?1:12)|16|(b.hz<0?2:1)
}
function bookings(s){
 let flags=0,best=-1
 for(let b of s.ships)if(transiting(b)){
 b.permit=sector(s,b);flags|=b.permit
 if(best<0||(b.permit&4))best=b.i
 }else b.permit=0
 s.owner=best;s.reserve=flags
}
function reason(s,b){
 if(s.hold&&!b.rescue)return 'Awaiting manual release'
 if(b.i==3&&s.events[2])return 'Seal on the slipway'
 if(!b.i&&s.events[11])return 'Bus connection'
 if(b.i==5&&s.water+s.depth<-.36)return 'Waiting for deeper water'
 if(b.i==1&&b.st=='Holding'&&s.cold>15)return 'Cold store full'
 let mask=sector(s,b)
 if(s.reserve&mask)return 'Traffic in '+((mask&s.reserve)&8?'east channel':(mask&s.reserve)&1?'west channel':'turning basin')
 if((mask&4)&&s.events[1])return 'Engineers on the span'
 if((mask&4)&&s.t<s.roadUntil&&b.priority<500)return 'Road traffic crossing'
 if(s.fog>.58&&s.reserve)return 'Radar spacing'
 return ''
}
function order(s,i,title,target=28,stay=5){
 let v=s.vans[i];if(v.task==title||v.requests.some(x=>x[0]==title))return
 v.requests.push([title,clamp(target,2,53),stay]);if(v.requests.length>3)v.requests.shift()
}
function locateVan(v){
 let d=v.d,x=d<56?19-d:d<66?-37:d<122?-37+d-66:19,z=d<56?-12:d<66?-12-(d-56):d<122?-22:-22+min(10,d-122)
 x=min(17.46,x);if(v.base)z=-24
 return [x,z,d<56?PI:d<66?-PI/2:d<122?0:PI/2]
}
function ground(s,d){
 for(let [i,v] of s.vans.entries()){
 v.speed=0
 if(v.base){
 v.wait-=d
 if(v.wait>0||!v.requests.length||s.vans.some(a=>!a.base&&abs(a.d-v.d)<4.1))continue
 ;[v.task,v.target,v.dwell]=v.requests.shift();v.park=0;v.base=false;v.phase=1
 emit(s,'start',...locateVan(v).slice(0,2),.55)
 }
 if(v.park>0){v.park-=d;continue}
 let step=(i==9?2.45:i==6?4.8:3.84)*d
 for(let a of s.vans)if(a!=v&&!a.base){let gap=(a.d-v.d+132)%132;step=min(step,max(0,gap-4.05))}
 for(let b of s.ships)if(b.hz<0&&(b.st=='Turnaround'&&b.service>2&&b.service<14||b.st=='Inbound'&&b.route.length==1)){let stop=16-b.hx;if(v.d<=stop+.001)step=max(0,min(step,stop-v.d))}
 if(v.phase==1&&v.d<=v.target&&v.d+step>=v.target){v.park=v.dwell;v.phase=2;emit(s,'brake',...locateVan(v).slice(0,2));if(i==3)s.collect=true;if(i==0&&v.target==53)s.fuel+=3200}
 if(v.phase==2&&v.d<=v.depot&&v.d+step>=v.depot){v.d=v.depot;v.task='At depot';v.phase=0;v.wait=3;v.base=true;v.runs++;continue}
 v.speed=step/d;v.d=(v.d+step)%132
 }
}
function work(s,b){
 if(b.i==1){order(s,1,'Collect the landing',44,5);order(s,3,'Collect auction lots',29,6)}
 if(b.i==0){order(s,2,'Transfer luggage',34,4);order(s,8,'Meet the ferry',32,6)}
 if(b.i==6&&b.returnRescue){order(s,6,'Medical handover',3,9);b.returnRescue=false}
 if(b.fuel<83)order(s,0,'Bunker '+b.name,19-b.hx,7)
 if(b.fouled)order(s,4,'Propeller inspection',44,11)
}
function unload(s,b){
 if(s.lot&&s.lot.state<5){s.cold+=s.lot.w;s.ledger.unshift(s.lot);s.ledger.length=min(15,s.ledger.length)}
 let w=b.load
 s.lot={n:++s.turns,w,state:0,age:0,fresh:100,ice:min(s.ice,w),buyer:s.turns%2?'Saltwick Co-op':'Ness Fisheries',x:b.x,z:b.z,y:1.2,start:s.t}
 s.catchTotal+=w;s.ice-=s.lot.ice;s.collect=false
}
const stages=['In the hold','Hoist in motion','On the forks','Auction scales','Cold store','Delivered']
function freight(s,d){
 let q=s.lot
 if(!q||q.state==5)return
 if(q.state<2&&s.wind>23)return
 q.age+=d;q.fresh=max(0,q.fresh-d*(q.ice?.013:.12))
 let t=q.age,g=s.ships[1],r=clamp((t-2)/8)
 q.y=1.83
 if(t<10){q.state=t<2?0:1;q.x=g.hx;q.z=lerp(-5,-10.4,r);q.y=1.73+4.62*sin(PI*r);g.load=q.w*(1-r);return}
 if(q.state<2){g.load=0;s.fish+=q.w;emit(s,'crate',q.x,q.z);broadcast(s,g,3,567)}
 if(t<24){q.state=2;let k=clamp((t-11)/12);q.x=lerp(g.hx,-10,k);q.z=-10.5-3.2*clamp((k-.83)*6);return}
 if(q.state==2){emit(s,'auction',-10,-14);log(s,'Lot '+q.n+' weighed · '+q.w+' t for '+q.buyer)}
 q.state=t<33?3:4;q.x=-10;q.z=-13.74
 if(q.state==4&&s.marketHold&&q.age<100)return
 if(q.state==4&&!s.collect){if(floor(t)%36==0)order(s,3,'Collect auction lots',29,6);return}
 if(q.state==4){
 let portion=min(1,q.w*.12);s.shop+=portion;s.sold+=q.w-portion+s.cold;s.cold=0
 q.state=5;q.end=s.t;s.ledger.unshift({...q});s.ledger.length=min(16,s.ledger.length)
 log(s,'Lot '+q.n+' collected · '+floor(portion*1000)+' kg to the kiosk');s.collect=false
 }
}
function aboard(s,d){
 let f=s.ships[0],p=s.passenger,b=s.bus
 b.age+=d
 if(b.phase==0&&b.age>max(42,s.ferry*2)&&!s.events[19]){b.phase=1;b.age=0}
 if(b.phase==1&&b.age>19+(s.events[11]?6:0)){b.phase=2;b.age=0;emit(s,'brake',11,-22);order(s,8,'Bus stop connection',30,5)}
 if(b.phase==2&&b.age>8){b.phase=3;b.age=0}
 if(b.phase==3&&b.age>14){b.phase=0;b.age=0}
 p.age+=d
 if(p.stage==0&&b.phase==2){p.stage=1;p.age=0}
 if(p.stage==1&&p.age>22){p.stage=2;p.age=0}
 if(p.stage==2&&f.st=='Turnaround'&&f.service>6&&f.service<19){p.stage=3;p.age=0;emit(s,'wheels',f.x,-9)}
 if(p.stage==3&&p.age>5){p.stage=4;p.age=0;p.rides++;log(s,p.name+' boarded · journey '+p.rides);broadcast(s,f,2,570)}
 if(p.stage==4&&f.st=='Cruising'){p.stage=0;p.age=0}
 if(p.stage==2&&p.age>120&&f.st=='Moored')request(s,f)
}
function passengerXYZ(s){
 let p=s.passenger,b=s.bus,f=s.ships[0],r=clamp(p.age/22)
 if(p.stage==0)return [11+54*(b.phase==1?1-clamp(b.age/19):1),4.8,-45]
 if(p.stage==1)return [lerp(11,-15,r),1.62,-20+10*clamp(r*2)]
 if(p.stage==2)return [-15,1.65,-10.2]
 if(p.stage==3)return [f.x,lerp(1.66,1.05+s.water,clamp(p.age/5)),lerp(-10,-5,clamp(p.age/5))]
 return [f.x,1.23+s.water,f.z]
}
function launchStory(s,i){
 let record={id:i,start:s.t,title:events[i],phase:0}
 s.story.unshift(record);s.story.length=min(25,s.story.length)
 const contracts=[[6,'Stand by for rescue',3],[4,'Inspect bridge',2],[5,'Protect slipway',6],[5,'Fog patrol',8],[4,'Clear net',44],[0,'Diesel delivery',53],[8,'Regatta shuttle',25],[5,'Visitor check',19],[7,'Drill support',4],[9,'Clear the promenade',40],[4,'Soundings',52],[8,'Late connection',30],[2,'Trace the suitcase',34],[8,'School visit',13],[4,'Return bell',29],[4,'Generator startup',23],[11,'Correct delivery',31],[5,'Recover fender',15],[5,'Shore watch',6],[8,'Watch change',26]]
 order(s,...contracts[i],6)
 if(i==0)broadcast(s,null,0,576,16,4,'',4)
 if(i==1)broadcast(s,null,3,574,14)
 if(i==6)broadcast(s,null,0,579)
 if(i==11){s.bus.phase=1;s.bus.age=0;s.passenger.stage=0;broadcast(s,s.ships[0],2,568)}
 if(i==15)emit(s,'start',6,-17)
 if(i==17){request(s,s.ships[9]);broadcast(s,null,0,583)}
 if(i==19)broadcast(s,null,0,590)
}
const outcomes=['Rescue team replenishing','Span tested and released','Slip inspected and reopened','Visual approaches resumed','Net cleared and propeller tested','Tanker leaving the jetty','Course marks recovered','Visiting crew back aboard','Practice tow recovered','Debris collected','Revised sounding posted','Bus connection closed','Bag returned at customs','Class back at the bus','Auction bell rehung','Mains power restored','Supplies delivered to the right stall','Fender back on its line','Pup reunited with the seal','Night crew collected']
function resolve(s,i){
 let r=s.story.find(r=>r.id==i&&!r.end);if(r){r.end=s.t;r.phase=3}
 log(s,outcomes[i]);if(i==8)broadcast(s,null,0,578,16)
 if(i==3)broadcast(s,null,0,581)
 if(i==10){s.depth=min(.18,s.depth+.04);broadcast(s,null,0,585)}
 if(i==12)s.bag++
 if(i==14){s.bell++;emit(s,'auction',-10,-14)}
 if(i==17)broadcast(s,s.ships[9],2,584)
 if(i==19){s.bus.phase=3;s.bus.age=0}
}
function life(s,d){
 s.windAngle+=d*(.006+.018*sin(s.t*.031))
 if(s.prevW!=s.w){s.prevW=s.w;s.front=-47;if(s.w==8)order(s,10,'Grit the approach',9);if(s.w==6)broadcast(s,null,3,587)}
 s.front=min(90,s.front+d*(3+s.wind*.17))
 let front=clamp((s.front+25)/51)
 s.rain=lerp(s.rain,([0,0,0,.39,.85,0,1,.17,.34][s.w])*front,d*.55)
 s.fog=lerp(s.fog,s.w==5?front:0,d*.42);s.snow=clamp(s.snow+d*(s.w==8?.013:-.004))
 s.drain=clamp(s.drain+d*(s.rain*.04-.014)+(s.events[9]?.016*d:0))
 s.depth=max(0,s.depth-.000015*d)
 s.door=lerp(s.door,s.m>265&&s.m<1200&&s.w!=6?(.55+.44*sin(s.t*.48)):0,d*2)
 if(s.t>s.nextShift){s.nextShift=s.t+60
 let h=floor(s.m/60);if(h==5)broadcast(s,null,3,582)
 if(h==6||h==19)order(s,9,'Wash down cobbles',33,8)
 if(h>=4&&h<21)order(s,11,h<6?'Morning bread':'Replenish market',31)
 if(s.t<1){order(s,1,'Prepare scales',44);order(s,2,'Baggage run',34);order(s,9,'Sweep quay',40);order(s,4,'Inspect hoist',42);order(s,8,'Morning connection',31)}
 }
 for(let c of s.story)if(!c.end)c.phase=min(2,floor(3*(s.t-c.start)/durations[c.id]))
 if(s.walk>0)s.walk=max(0,s.walk-d)
 else if(s.t>s.walkNext&&s.gate==0&&s.lift==0){s.walk=6;s.walkNext=s.t+29+floor(s.t%11)}
 for(let b of s.ships){
 let run=b.st=='Ready'||b.route.length>0||b.st=='Turnaround'&&b.service<2
 if(run&&!b.engine){emit(s,'start',b.x,b.z,b.warm>.3?.55:1);b.engine=1}
 if(!run&&b.engine){emit(s,'shutdown',b.x,b.z);b.engine=0}
 b.warm=clamp(b.warm+d*(run?.034:-.004))
 b.rpm=lerp(b.rpm,run?(.29+.69*b.v/b.top):0,d*(run?2.4:1.35))
 b.mooring=lerp(b.mooring,run?0:1,d*.8)
 }
 freight(s,d);aboard(s,d);radioStep(s)
}

const tasks=['Connecting to Saltwick','Hauling nets','Escort on station','Pilot transfer','Foil run','Freight exchange','Search pattern','Spoil transfer','Tacking offshore','Checking outer marks']
function seaPassage(s,b){
 let h=b.side,k=b.i,port=anchorage(b)
 // Separate the offshore approaches from the work grounds.
 const routes=[
 [[51,24],[43,35],[19,41],[-14,42],[-36,37],[-40,47],[0,52],[45,46],[70,25]],
 [[47,26],[37,34],[12,34],[-17,32],[-27,37],[-10,39],[20,38],[48,32],[70,12]],
 [[52,6],[68,4],[76,-6],[65,-12],[56,-4],[50,6]],
 [[48,16],[57,33],[52,46],[48,46],[50,39],[65,28]],
 [[54,17],[66,36],[50,51],[23,58],[-25,58],[-41,62],[-19,64],[23,65],[56,49]],
 [[49,25],[52,40],[39,57],[14,69],[-23,71],[-35,76],[0,79],[38,78],[68,56]],
 [[49,15],[64,16],[69,24],[73,29],[64,41],[53,41],[49,31],[44,20]],
 [[50,12],[58,14],[66,12],[72,3],[70,-7]],
 [[46,21],[58,33],[42,44],[58,56],[31,61],[13,51],[-12,57],[10,68],[42,62],[61,37]],
 [[50,8],[59,2],[62,-11],[52,-17],[53,2],[54,17],[55,27],[67,44]]
 ]
 b.action=k==6&&!b.rescue&&!b.drill?'Sea trial':tasks[k]
 b.workLeg=[4,3,3,3,5,5,5,3,4,4][k]
 b.workTime=[16,24,17,9,9,31,13,20,7,10][k]
 b.served=false
 setroute(b,[...routes[k].map(([x,z])=>[x*h,z]),port])
}
function atWork(s,b,d){
 if(b.st!='Cruising'||b.leg!=b.workLeg||b.served)return false
 b.v=max(0,b.v-d*3);b.stw=b.v
 if(b.workTime>0){
 b.workTime-=d;b.gear=0
 if(b.i==1)b.load=clamp(1-b.workTime/24)*8
 return true
 }
 b.served=true
 if(b.i==7)b.load=0
 if(b.i==9&&s.events[17])broadcast(s,b,2,584)
 log(s,b.name+' · '+b.action.toLowerCase()+' complete')
 return false
}
function projectArrival(s,b){
 let duration=0,x=b.x,z=b.z
 for(let q of b.route){duration+=hypot(x-q[0],z-q[1])/max(1,b.st=='Cruising'?b.top*1.17:s.w==5?1.48:2.28);[x,z]=q}
 if(b.st=='Cruising'&&!b.served)duration+=max(0,b.workTime||0)
 if(b.st=='Ready'||b.st=='Holding'){
 let mask=sector(s,b),end=s.t
 for(let o of s.ships)if(o.permit&mask)end=max(end,o.endWindow||s.t+10)
 duration+=max(0,end-s.t)
 if(b.why.includes('deeper')){let w=0;while(w<390&&(.44+.29*cos(s.moon*2*TAU))*sin((s.day*1440+s.m+s.tide+w)*TAU/745)+s.depth<-.36)w++;duration=max(duration,w)}
 }
 return duration
}
function schedule(s){
 if((s.nextSchedule||0)>s.t)return
 s.nextSchedule=s.t+.98
 for(let b of s.ships)if(transiting(b))b.endWindow=s.t+projectArrival(s,b)+(needs(b)&&s.lift<1&&(b.st=='Inbound'?b.x>21:b.x<21)?4:0)
 if(s.booking&&s.booking.when<=s.t){request(s,s.ships[s.booking.vessel]);log(s,'Booked landing requested · '+s.ships[s.booking.vessel].name);s.booking=null}
 if(s.w==7&&s.events[6]){s.events[6]=.01;log(s,'Regatta abandoned · wind above safe limit')}
 if(s.story[0]?.id==11&&s.events[11]>0&&s.bus.phase==2){s.events[11]=min(6,s.events[11]);broadcast(s,s.ships[0],3,569)}
 if(s.events[0]&&s.ships[6].st=='Cruising'&&s.ships[6].rescue)s.events[0]=max(4,s.events[0])
}


const $=id=>document.getElementById(id),V=T.Vector3, C=T.Color, M=T.Matrix4, rgb=x=>new C(x)
let S=init(),P={cam:0,zoom:.94,yaw:.48,pitch:.525,speed:1,sel:1,listen:0,channel:0,volume:.62,sub:true,dither:true,autoCam:true,raw:false,ext:true,reduced:matchMedia('(prefers-reduced-motion:reduce)').matches,dark:false,focus:false,free:[0,8,28],pan:[0,0],preset:-1}
const defaultPrefs={profile:0,receiver:false,clean:false,music:false,lightning:true,large:false,follow:0,levels:{motor:1,water:1,air:.87,machine:1,wild:1,crowd:1,vhf:1,music:.57}}
Object.assign(P,defaultPrefs)
let migrated=false,storageIssue=false
function restore(data){
 let {s,p}=data
 if(!s||!p||!Array.isArray(s.ships)||s.ships.length!==10||s.locals?.length!==32||s.vans?.length!==12||!isFinite(s.t))throw Error('Unrecognised harbour save')
 if(s.version>2)throw Error('More recent harbour save')
 let current=inhabit(s)
 if(!current.ships.every((v,i)=>v.i==i&&Number.isFinite(v.x+v.z)&&Array.isArray(v.route)&&Number.isFinite(v.v)))throw Error('Vessel data missing')
 S=current;Object.assign(P,p,{levels:{...defaultPrefs.levels,...p.levels}})
 P.sel=clamp(floor(P.sel)||0,0,9);P.cam=clamp(floor(P.cam)||0,0,15);P.listen=clamp(floor(P.listen)||0,0,7)
}
try{let raw=localStorage.slackWaterV2||(!localStorage.freshV2&&localStorage.slackWaterV1);if(raw){migrated=!localStorage.slackWaterV2;restore(JSON.parse(raw))}}catch{storageIssue=true}
const canvas=$('sea')
if(!canvas.getContext('webgl2',{antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})){
 $('loading').textContent='Slack Water needs WebGL 2. Try a browser with graphics acceleration on.'
 throw Error('WebGL 2 unavailable')
}
const R=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap
const scene=new T.Scene(),iso=new T.OrthographicCamera(-50,50,30,-30,-240,480),pers=new T.PerspectiveCamera(56,1,.15,310),sun=new T.DirectionalLight(0xffefcd,2.3),sky=new T.HemisphereLight(0xfff9ed,0xbdd5ff,1.8)
scene.add(sun,sky);sun.castShadow=true;sun.shadow.mapSize.set(innerWidth<620?1024:2048,innerWidth<620?1024:2048);Object.assign(sun.shadow.camera,{left:-53,right:53,top:51,bottom:-51,near:1,far:185});sun.shadow.bias=-.00045;sun.shadow.normalBias=.035
let camera=iso,H=1,W=1,art={w:800,h:500},cinema=false,lastCut=-100,daylight=1,night=false,tm=0,wet=0,sea=0,wind=0
const rt=new T.WebGLRenderTarget(480,300,{type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter});rt.depthTexture=new T.DepthTexture(480,300)
const from64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
const lut=new T.DataTexture(from64('ESM1/xEjNf8RIzX/ESM1/xEjNf8RIzX/ESM1/zMmQP8zJkD/QC84/0AvOP9ALzj/QC84/4IvNf+CLzX/gi81/4IvNf+CLzX/gi81/4IvNf+uNTT/rjU0/641NP+uNTT/rjU0/641NP/ZRDL/2UQy/9lEMv/ZRDL/2UQy/9lEMv8RIzX/ESM1/xEjNf8RIzX/ESM1/xEjNf8RIzX/MyZA/0AvOP9ALzj/QC84/0AvOP9ALzj/gi81/4IvNf+CLzX/gi81/4IvNf+CLzX/gi81/641NP+uNTT/rjU0/641NP+uNTT/rjU0/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/8Vo5/xEjNf8RIzX/ESM1/xEjNf8RIzX/ESM1/xEjNf8zJkD/QC84/0AvOP9ALzj/QC84/2A8OP+CLzX/gi81/4IvNf+CLzX/gi81/4IvNf+CLzX/rjU0/641NP+uNTT/rjU0/641NP/ZRDL/2UQy/9lEMv/ZRDL/2UQy/9lEMv/xWjn/ESM1/xEjNf8RIzX/ESM1/xEjNf8RIzX/ESM1/0AvOP9ALzj/QC84/0AvOP9ALzj/YDw4/2A8OP+CLzX/gi81/4IvNf+CLzX/gi81/4IvNf+uNTT/rjU0/641NP+uNTT/rjU0/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/2UQy//FaOf8RIzX/ESM1/xEjNf8RIzX/ESM1/xEjNf9ALzj/QC84/0AvOP9ALzj/QC84/2A8OP9gPDj/YDw4/4IvNf+CLzX/gi81/4IvNf+CLzX/rjU0/641NP+uNTT/rjU0/641NP+uNTT/2UQy/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/8Vo5/xEjNf8RIzX/ESM1/xEjNf8RIzX/QC84/0AvOP9ALzj/QC84/0AvOP9ALzj/YDw4/2A8OP9gPDj/gi81/4IvNf+CLzX/gi81/4IvNf+uNTT/rjU0/641NP+uNTT/rjU0/641NP/ZRDL/2UQy/9lEMv/ZRDL/2UQy/9lEMv/xWjn/ESM1/xEjNf8RIzX/H0dF/x9HRf9ALzj/QC84/0AvOP9ALzj/QC84/2A8OP9gPDj/YDw4/2A8OP9gPDj/gi81/4IvNf+CLzX/gi81/641NP+uNTT/rjU0/641NP+uNTT/rjU0/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/8Vo5//FaOf8fR0X/H0dF/x9HRf8fR0X/H0dF/x9HRf8fR0X/H0dF/x9HRf9gPDj/YDw4/2A8OP9gPDj/YDw4/2A8OP+CLzX/gi81/4IvNf+uNTT/rjU0/641NP+uNTT/rjU0/641NP/ZRDL/2UQy/9lEMv/ZRDL/2UQy/9lEMv/xWjn/8Vo5/x9HRf8fR0X/H0dF/x9HRf8fR0X/H0dF/x9HRf8fR0X/H0dF/2A8OP9gPDj/YDw4/2A8OP9gPDj/YDw4/4BQSf+AUEn/gFBJ/4BQSf+uNTT/rjU0/641NP+uNTT/rjU0/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/8Vo5//FaOf/xWjn/H0dF/x9HRf8fR0X/H0dF/x9HRf8fR0X/H0dF/x9HRf8fR0X/YDw4/2A8OP9gPDj/YDw4/2A8OP+AUEn/gFBJ/4BQSf+AUEn/gFBJ/641NP+uNTT/rjU0/641NP/ZRDL/2UQy/9lEMv/ZRDL/2UQy/9lEMv/xWjn/8Vo5//FaOf8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv+AUEn/gFBJ/4BQSf+AUEn/gFBJ/4BQSf+AUEn/o2pQ/6NqUP+jalD/o2pQ/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/8Vo5//FaOf/xWjn/8Vo5/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv+AUEn/gFBJ/4BQSf+AUEn/gFBJ/6NqUP+jalD/o2pQ/6NqUP+jalD/o2pQ/9lEMv/ZRDL/2UQy//FaOf/xWjn/8Vo5//FaOf/xWjn/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/gFBJ/6NqUP+jalD/o2pQ/6NqUP+jalD/o2pQ/6NqUP+jalD/o2pQ/9lEMv/xWjn/8Vo5//FaOf/xWjn/8Vo5//FaOf9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/o2pQ/6NqUP+jalD/o2pQ/6NqUP+jalD/o2pQ/6NqUP+6iFz/uohc//FaOf/xWjn/8Vo5//FaOf/6gEH/+oBB/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/16RV/9ekVf/o2pQ/6NqUP+jalD/o2pQ/6NqUP+6iFz/uohc/7qIXP+6iFz/uohc//qAQf/6gEH/+oBB//qAQf/6gEH/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/6NqUP+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/+oBB//qAQf/6gEH/+oBB//qAQf9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP/6gEH/+oBB//qAQf/6gEH/+oBB/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/+GqVn/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc//qAQf/6gEH/+oBB//qAQf/6gEH/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7qIXP+6iFz/uohc/9ajcP/Wo3D/1qNw//upSf/7qUn/+6lJ//upSf9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf/Wo3D/1qNw/9ajcP/7qUn/+6lJ//upSf/7qUn/+6lJ/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/9ajcP/Wo3D/+6lJ//upSf/7qUn/+6lJ//upSf/7qUn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7PGaf+zxmn/s8Zp/7PGaf/7qUn/+6lJ//upSf/7qUn/+6lJ//upSf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/7qUn/+6lJ//upSf/7qUn/+6lJ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/7qUn/+6lJ///TYf//02H/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp///TYf//02H//9Nh///TYf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf//02H//9Nh///TYf//02H//9Nh/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn//9Nh///TYf//02H//9Nh///TYf//02H/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp///TYf//02H//9Nh///TYf//02H//9Nh///TYf+zxmn/s8Zp/7PGaf+zxmn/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KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/gFBJ/4BQSf+AUEn/gFBJ/4BQSf+AUEn/gFBJ/6NqUP+jalD/o2pQ/6NqUP/ZRDL/2UQy/9lEMv/ZRDL/2UQy//FaOf/xWjn/8Vo5//FaOf8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/gFBJ/4BQSf+AUEn/gFBJ/4BQSf+jalD/o2pQ/6NqUP+jalD/o2pQ/6NqUP/ZRDL/2UQy/9lEMv/xWjn/8Vo5//FaOf/xWjn/8Vo5/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/4BQSf+jalD/o2pQ/6NqUP+jalD/o2pQ/6NqUP+jalD/o2pQ/6NqUP/ZRDL/8Vo5//FaOf/xWjn/8Vo5//FaOf/xWjn/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/6NqUP+jalD/o2pQ/6NqUP+jalD/o2pQ/6NqUP+jalD/uohc/7qIXP/xWjn/8Vo5//FaOf/xWjn/+oBB//qAQf9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9ekVf/XpFX/6NqUP+jalD/o2pQ/6NqUP+jalD/uohc/7qIXP+6iFz/uohc/7qIXP/6gEH/+oBB//qAQf/6gEH/+oBB/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/+jalD/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc//qAQf/6gEH/+oBB//qAQf/6gEH/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/+oBB//qAQf/6gEH/+oBB//qAQf9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/hqlZ/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP/6gEH/+oBB//qAQf/6gEH/+oBB/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+6iFz/uohc/7qIXP/Wo3D/1qNw/9ajcP/7qUn/+6lJ//upSf/7qUn/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/1qNw/9ajcP/Wo3D/+6lJ//upSf/7qUn/+6lJ//upSf9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf/Wo3D/1qNw//upSf/7qUn/+6lJ//upSf/7qUn/+6lJ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+zxmn/s8Zp/7PGaf+zxmn/+6lJ//upSf/7qUn/+6lJ//upSf/7qUn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/+6lJ//upSf/7qUn/+6lJ//upSf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/+6lJ//upSf//02H//9Nh/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf//02H//9Nh///TYf//02H/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn//9Nh///TYf//02H//9Nh///TYf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp///TYf//02H//9Nh///TYf//02H//9Nh/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf//02H//9Nh///TYf//02H//9Nh///TYf//02H/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn//9Nh///TYf//02H//9Nh///TYf//02H//9Nh///TYf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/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QXhW/0F4Vv9BeFb/QXhW/0F4Vv+jalD/o2pQ/6NqUP+jalD/o2pQ/6NqUP+jalD/o2pQ/7qIXP+6iFz/8Vo5//FaOf/xWjn/8Vo5//qAQf/6gEH/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/16RV/+jalD/o2pQ/6NqUP+jalD/o2pQ/7qIXP+6iFz/uohc/7qIXP+6iFz/+oBB//qAQf/6gEH/+oBB//qAQf9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/+jalD/o2pQ/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP/6gEH/+oBB//qAQf/6gEH/+oBB/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc//qAQf/6gEH/+oBB//qAQf/6gEH/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/4apWf+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/+oBB//qAQf/6gEH/+oBB//qAQf9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/uohc/7qIXP+6iFz/1qNw/9ajcP/Wo3D/+6lJ//upSf/7qUn/+6lJ/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/9ajcP/Wo3D/1qNw//upSf/7qUn/+6lJ//upSf/7qUn/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/1qNw/9ajcP/7qUn/+6lJ//upSf/7qUn/+6lJ//upSf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/s8Zp/7PGaf+zxmn/s8Zp//upSf/7qUn/+6lJ//upSf/7qUn/+6lJ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp//upSf/7qUn/+6lJ//upSf/7qUn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp//upSf/7qUn//9Nh///TYf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn//9Nh///TYf//02H//9Nh/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp///TYf//02H//9Nh///TYf//02H/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf//02H//9Nh///TYf//02H//9Nh///TYf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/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gFBJ/4BQSf+AUEn/gFBJ/641NP+uNTT/rjU0/641NP/ZRDL/2UQy/9lEMv/ZRDL/2UQy/9lEMv/xWjn/8Vo5//FaOf8fR0X/H0dF/x9HRf8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv+AUEn/gFBJ/4BQSf+AUEn/gFBJ/4BQSf+AUEn/o2pQ/6NqUP+jalD/o2pQ/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/8Vo5//FaOf/xWjn/8Vo5/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv+AUEn/gFBJ/4BQSf+AUEn/gFBJ/6NqUP+jalD/o2pQ/6NqUP+jalD/o2pQ/9lEMv/ZRDL/2UQy//FaOf/xWjn/8Vo5//FaOf/xWjn/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/gFBJ/6NqUP+jalD/o2pQ/6NqUP+jalD/o2pQ/6NqUP+jalD/o2pQ/9lEMv/xWjn/8Vo5//FaOf/xWjn/8Vo5//FaOf9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/o2pQ/6NqUP+jalD/o2pQ/6NqUP+jalD/o2pQ/6NqUP+6iFz/uohc//FaOf/xWjn/8Vo5//FaOf/6gEH/+oBB/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv+jalD/o2pQ/6NqUP+jalD/o2pQ/6NqUP+6iFz/uohc/7qIXP+6iFz/uohc//qAQf/6gEH/+oBB//qAQf/6gEH/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/o2pQ/6NqUP+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/+oBB//qAQf/6gEH/+oBB//qAQf9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP/6gEH/+oBB//qAQf/6gEH/+oBB/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/+GqVn/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc//qAQf/6gEH/+oBB//qAQf/6gEH/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7qIXP+6iFz/uohc/9ajcP/Wo3D/1qNw//upSf/7qUn/+6lJ//upSf9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf/Wo3D/1qNw/9ajcP/Wo3D/+6lJ//upSf/7qUn/+6lJ/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/9ajcP/Wo3D/1qNw//upSf/7qUn/+6lJ//upSf/7qUn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7PGaf+zxmn/s8Zp/7PGaf/7qUn/+6lJ//upSf/7qUn/+6lJ//upSf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/7qUn/+6lJ//upSf/7qUn/+6lJ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/7qUn/+6lJ///TYf//02H/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp///TYf//02H//9Nh///TYf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf//02H//9Nh///TYf//02H//9Nh/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn//9Nh///TYf//02H//9Nh///TYf//02H/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp///TYf//02H//9Nh///TYf//02H//9Nh///TYf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/T2JD//9Nh///TYf//02H//9Nh///TYf//02H//9Nh/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/T2JD///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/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o2pQ/6NqUP+jalD/o2pQ/6NqUP/ZRDL/8Vo5//FaOf/xWjn/8Vo5//FaOf/xWjn/KGBS/yhgUv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/6NqUP+jalD/o2pQ/6NqUP+jalD/o2pQ/6NqUP+jalD/o2pQ/7qIXP/xWjn/8Vo5//FaOf/xWjn/8Vo5//qAQf9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/o2pQ/6NqUP+jalD/o2pQ/6NqUP+jalD/o2pQ/7qIXP+6iFz/uohc/7qIXP/6gEH/+oBB//qAQf/6gEH/+oBB/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9ekVf/XpFX/16RV/9ekVf/XpFX/6NqUP+jalD/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc//qAQf/6gEH/+oBB//qAQf/6gEH/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/+oBB//qAQf/6gEH/+oBB//qAQf9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/hqlZ/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP/6gEH/+oBB//qAQf/6gEH/+oBB/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/hqlZ/4apWf+GqVn/hqlZ/4apWf+6iFz/uohc/7qIXP/Wo3D/1qNw/9ajcP/6gEH/+6lJ//upSf/7qUn/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/1qNw/9ajcP/Wo3D/1qNw//upSf/7qUn/+6lJ//upSf9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf/Wo3D/1qNw/9ajcP/7qUn/+6lJ//upSf/7qUn/+6lJ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+zxmn/s8Zp/7PGaf+zxmn/+6lJ//upSf/7qUn/+6lJ//upSf/7qUn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/+6lJ//upSf/7qUn/+6lJ//upSf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/+6lJ//upSf//02H//9Nh/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf//02H//9Nh///TYf//02H/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn//9Nh///TYf//02H//9Nh///TYf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp///TYf//02H//9Nh///TYf//02H//9Nh/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf//02H//9Nh///TYf//02H//9Nh///TYf//02H/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ///TYf//02H//9Nh///TYf//02H//9Nh///TYf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP//8ov///KL///yi///8ov///KL///yi///8ov///KL/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf//8ov///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL///yi/8RIzX/ESM1/xEjNf8RIzX/ESM1/xEjNf8zJkD/MyZA/zMmQP8zJkD/MyZA/0AvOP9ALzj/gi81/4IvNf+CLzX/gi81/4IvNf+CLzX/gi81/641NP+uNTT/rjU0/641NP+uNTT/rjU0/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/2UQy/xEjNf8RIzX/ESM1/xEjNf8RIzX/ESM1/zMmQP8zJkD/MyZA/zMmQP9ALzj/QC84/0AvOP+CLzX/gi81/4IvNf+CLzX/gi81/4IvNf+CLzX/rjU0/641NP+uNTT/rjU0/641NP+uNTT/2UQy/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/ESM1/xEjNf8RIzX/ESM1/xEjNf8RIzX/MyZA/zMmQP8zJkD/MyZA/0AvOP9ALzj/QC84/4IvNf+CLzX/gi81/4IvNf+CLzX/gi81/4IvNf+uNTT/rjU0/641NP+uNTT/rjU0/641NP/ZRDL/2UQy/9lEMv/ZRDL/2UQy//FaOf8RIzX/ESM1/xEjNf8RIzX/ESM1/xEjNf8zJkD/MyZA/zMmQP9ALzj/QC84/0AvOP9gPDj/gi81/4IvNf+CLzX/gi81/4IvNf+CLzX/gi81/641NP+uNTT/rjU0/641NP+uNTT/2UQy/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/8Vo5/xEjNf8RIzX/ESM1/xEjNf8RIzX/ESM1/zMmQP8zJkD/QC84/0AvOP9ALzj/QC84/2A8OP+CLzX/gi81/4IvNf+CLzX/gi81/4IvNf+uNTT/rjU0/641NP+uNTT/rjU0/641NP/ZRDL/2UQy/9lEMv/ZRDL/2UQy/9lEMv/xWjn/ESM1/xEjNf8RIzX/ESM1/xEjNf8zJkD/QC84/0AvOP9ALzj/QC84/0AvOP9gPDj/YDw4/2A8OP+CLzX/gi81/4IvNf+CLzX/gi81/641NP+uNTT/rjU0/641NP+uNTT/rjU0/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/2UQy//FaOf8SN0r/EjdK/xI3Sv8SN0r/EjdK/0AvOP9ALzj/QC84/0AvOP9ALzj/YDw4/2A8OP9gPDj/YDw4/4IvNf+CLzX/gi81/4IvNf+CLzX/rjU0/641NP+uNTT/rjU0/641NP+uNTT/2UQy/9lEMv/ZRDL/2UQy/9lEMv/xWjn/8Vo5/xI3Sv8fR0X/H0dF/x9HRf8fR0X/MTpF/zE6Rf8xOkX/QC84/2A8OP9gPDj/YDw4/2A8OP9gPDj/YDw4/4IvNf+CLzX/gi81/4IvNf+uNTT/rjU0/641NP+uNTT/rjU0/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/2UQy//FaOf/xWjn/H0dF/x9HRf8fR0X/H0dF/x9HRf8fR0X/H0dF/x9HRf8fR0X/YDw4/2A8OP9gPDj/YDw4/2A8OP9gPDj/gFBJ/4BQSf+AUEn/gFBJ/641NP+uNTT/rjU0/641NP+uNTT/2UQy/9lEMv/ZRDL/2UQy/9lEMv/xWjn/8Vo5//FaOf8fR0X/H0dF/x9HRf8fR0X/H0dF/x9HRf8fR0X/H0dF/x9HRf9gPDj/YDw4/2A8OP9gPDj/YDw4/4BQSf+AUEn/gFBJ/4BQSf+AUEn/rjU0/641NP+uNTT/rjU0/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/2UQy//FaOf/xWjn/8Vo5/x9HRf8fR0X/H0dF/x9HRf8fR0X/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/SVJa/4BQSf+AUEn/gFBJ/4BQSf+AUEn/gFBJ/4BQSf+jalD/o2pQ/6NqUP+jalD/2UQy/9lEMv/ZRDL/2UQy/9lEMv/xWjn/8Vo5//FaOf/xWjn/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/gFBJ/4BQSf+AUEn/gFBJ/4BQSf+AUEn/o2pQ/6NqUP+jalD/o2pQ/6NqUP+jalD/2UQy/9lEMv/ZRDL/8Vo5//FaOf/xWjn/8Vo5//FaOf8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/QXhW/0F4Vv9BeFb/QXhW/4BQSf+AUEn/o2pQ/6NqUP+jalD/o2pQ/6NqUP+jalD/o2pQ/6NqUP+jalD/2UQy//FaOf/xWjn/8Vo5//FaOf/xWjn/8Vo5/yhgUv8oYFL/KGBS/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv+jalD/o2pQ/6NqUP+jalD/o2pQ/6NqUP+jalD/o2pQ/6NqUP/xWjn/8Vo5//FaOf/xWjn/8Vo5//FaOf/6gEH/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/6NqUP+jalD/o2pQ/6NqUP+jalD/o2pQ/6NqUP+6iFz/uohc/7qIXP+6iFz/8Vo5//qAQf/6gEH/+oBB//qAQf9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/XpFX/16RV/9ekVf/XpFX/16RV/+jalD/o2pQ/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP/6gEH/+oBB//qAQf/6gEH/+oBB/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc//qAQf/6gEH/+oBB//qAQf/6gEH/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/+oBB//qAQf/6gEH/+oBB//qAQf9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/4apWf+GqVn/hqlZ/4apWf+6iFz/uohc/7qIXP+6iFz/1qNw/9ajcP/Wo3D/1qNw//upSf/7qUn/+6lJ/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/1qNw/9ajcP/Wo3D/1qNw/9ajcP/7qUn/+6lJ//upSf/7qUn/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/1qNw/9ajcP/Wo3D/+6lJ//upSf/7qUn/+6lJ//upSf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/s8Zp/7PGaf+zxmn/s8Zp//upSf/7qUn/+6lJ//upSf/7qUn/+6lJ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp//upSf/7qUn/+6lJ//upSf/7qUn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp//upSf/7qUn/+6lJ///TYf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn//9Nh///TYf//02H//9Nh/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp///TYf//02H//9Nh///TYf//02H/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf//02H//9Nh///TYf//02H//9Nh///TYf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn//9Nh///TYf//02H//9Nh///TYf//02H//9Nh/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/9PYkP//02H//9Nh///TYf//02H//9Nh///TYf//02H/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/9PYkP/T2JD///KL///yi///8ov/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8Vo5//FaOf/xWjn/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv9BeFb/QXhW/2Jpaf+AUEn/gFBJ/4BQSf+jalD/o2pQ/6NqUP+jalD/o2pQ/6NqUP+jalD/2UQy/9lEMv/xWjn/8Vo5//FaOf/xWjn/8Vo5//FaOf8oYFL/KGBS/yhgUv8oYFL/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/o2pQ/6NqUP+jalD/o2pQ/6NqUP+jalD/o2pQ/6NqUP+jalD/8Vo5//FaOf/xWjn/8Vo5//FaOf/xWjn/+oBB/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv+jalD/o2pQ/6NqUP+jalD/o2pQ/6NqUP+jalD/uohc/7qIXP+6iFz/uohc//FaOf/6gEH/+oBB//qAQf/6gEH/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/16RV/9ekVf/XpFX/16RV/9ekVf/o2pQ/6NqUP+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/+oBB//qAQf/6gEH/+oBB//qAQf9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP/6gEH/+oBB//qAQf/6gEH/+oBB/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc//qAQf/6gEH/+oBB//qAQf/6gEH/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/+GqVn/hqlZ/4apWf+GqVn/uohc/7qIXP+6iFz/uohc/9ajcP/Wo3D/1qNw/9ajcP/6gEH/+6lJ//upSf9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/9ajcP/Wo3D/1qNw/9ajcP/Wo3D/+6lJ//upSf/7qUn/+6lJ/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/9ajcP/Wo3D/1qNw//upSf/7qUn/+6lJ//upSf/7qUn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7PGaf+zxmn/s8Zp/7PGaf/7qUn/+6lJ//upSf/7qUn/+6lJ//upSf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/7qUn/+6lJ//upSf/7qUn/+6lJ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/7qUn/+6lJ//upSf//02H/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp///TYf//02H//9Nh///TYf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf//02H//9Nh///TYf//02H//9Nh/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn//9Nh///TYf//02H//9Nh///TYf//02H/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp///TYf//02H//9Nh///TYf//02H//9Nh///TYf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/9PYkP/T2JD//9Nh///TYf//02H//9Nh///TYf//02H///KL/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/T2JD/09iQ///yi///8ov///KL///yi///8ov///KL///yi///8ov/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/9PYkP//8ov///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL///yi/+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL/xEjNf8RIzX/ESM1/xEjNf8RIzX/MyZA/zMmQP8zJkD/MyZA/zMmQP8zJkD/MyZA/0AvOP+CLzX/gi81/4IvNf+CLzX/gi81/4IvNf+CLzX/rjU0/641NP+uNTT/rjU0/641NP+uNTT/2UQy/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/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QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/XpFX/16RV/9ekVf/o2pQ/6NqUP+jalD/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc//qAQf/6gEH/+oBB//qAQf/6gEH/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/+oBB//qAQf/6gEH/+oBB//qAQf9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP/6gEH/+oBB//qAQf/6gEH/+oBB/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/hqlZ/4apWf+GqVn/hqlZ/7qIXP+6iFz/uohc/7qIXP/Wo3D/1qNw/9ajcP/Wo3D/+oBB//qAQf/7qUn/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf/Wo3D/1qNw/9ajcP/Wo3D/1qNw//upSf/7qUn/+6lJ//upSf9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/9ajcP/Wo3D/1qNw/9ajcP/7qUn/+6lJ//upSf/7qUn/+6lJ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+zxmn/s8Zp/7PGaf/Wo3D/+6lJ//upSf/7qUn/+6lJ//upSf/7qUn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/+6lJ//upSf/7qUn/+6lJ//upSf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/+6lJ//upSf/7qUn//9Nh/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf//02H//9Nh///TYf//02H/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn//9Nh///TYf//02H//9Nh///TYf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp///TYf//02H//9Nh///TYf//02H//9Nh/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/T2JD//9Nh///TYf//02H//9Nh///TYf//02H/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/T2JD/09iQ///TYf//02H//9Nh///TYf//02H//9Nh///yi/+zxmn/s8Zp/7PGaf+zxmn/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KGBS/yhgUv8oYFL/KGBS/yhgUv9JUlr/Ymlp/4BQSf+AUEn/gFBJ/4BQSf+AUEn/o2pQ/6NqUP+jalD/o2pQ/6NqUP+jalD/2UQy/9lEMv/ZRDL/8Vo5//FaOf/xWjn/8Vo5//FaOf8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/2Jpaf9iaWn/Ymlp/2Jpaf+AUEn/gFBJ/6NqUP+jalD/o2pQ/6NqUP+jalD/o2pQ/6NqUP/ZRDL/2UQy//FaOf/xWjn/8Vo5//FaOf/xWjn/8Vo5/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/Ymlp/2Jpaf+jalD/o2pQ/6NqUP+jalD/o2pQ/6NqUP+jalD/o2pQ/6NqUP/xWjn/8Vo5//FaOf/xWjn/8Vo5//FaOf/6gEH/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/6NqUP+jalD/o2pQ/6NqUP+jalD/o2pQ/6NqUP+6iFz/uohc/7qIXP+6iFz/8Vo5//FaOf/6gEH/+oBB//qAQf9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/16RV/9ekVf/XpFX/6NqUP+jalD/o2pQ/6NqUP+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP/6gEH/+oBB//qAQf/6gEH/+oBB/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc//qAQf/6gEH/+oBB//qAQf/6gEH/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/+oBB//qAQf/6gEH/+oBB//qAQf9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/4apWf+GqVn/hqlZ/7qIXP+6iFz/uohc/7qIXP+6iFz/1qNw/9ajcP/Wo3D/1qNw//qAQf/6gEH/+oBB/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/1qNw/9ajcP/Wo3D/1qNw/9ajcP/Wo3D/+6lJ//upSf/7qUn/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf/Wo3D/1qNw/9ajcP/Wo3D/1qNw//upSf/7qUn/+6lJ//upSf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/s8Zp/7PGaf+zxmn/1qNw/9ajcP/7qUn/+6lJ//upSf/7qUn/+6lJ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp//upSf/7qUn/+6lJ//upSf/7qUn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp//upSf/7qUn/+6lJ///TYf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn//9Nh///TYf//02H//9Nh/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp///TYf//02H//9Nh///TYf//02H/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf//02H//9Nh///TYf//02H//9Nh///TYf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ///TYf//02H//9Nh///TYf//02H//9Nh/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP/T2JD//9Nh///TYf//02H//9Nh///TYf//8ov/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP/T2JD///KL///yi///8ov///KL///yi///8ov///KL///yi/+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP//8ov///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf//8ov///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov/ESM1/xEjNf8RIzX/ESM1/xEjNf8zJkD/MyZA/zMmQP8zJkD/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QXhW/0F4Vv9BeFb/QXhW/4CAev+jalD/o2pQ/6NqUP+jalD/o2pQ/6NqUP+jalD/uohc/7qIXP+6iFz/8Vo5//FaOf/xWjn/+oBB//qAQf/6gEH/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9ekVf/gIB6/4CAev+jalD/o2pQ/6NqUP+jalD/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/+oBB//qAQf/6gEH/+oBB//qAQf9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP/6gEH/+oBB//qAQf/6gEH/+oBB/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc//qAQf/6gEH/+oBB//qAQf/6gEH/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/+GqVn/hqlZ/4apWf+6iFz/uohc/7qIXP+6iFz/uohc/9ajcP/Wo3D/1qNw/9ajcP/6gEH/+oBB//qAQf9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/uohc/9ajcP/Wo3D/1qNw/9ajcP/Wo3D/1qNw//upSf/7qUn/+6lJ/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/1qNw/9ajcP/Wo3D/1qNw/9ajcP/7qUn/+6lJ//upSf/7qUn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7PGaf+zxmn/1qNw/9ajcP/Wo3D/+6lJ//upSf/7qUn/+6lJ//upSf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/7qUn/+6lJ//upSf/7qUn/+6lJ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/7qUn/+6lJ//upSf/7qUn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp///TYf//02H//9Nh///TYf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf//02H//9Nh///TYf//02H//9Nh/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ///TYf//02H//9Nh///TYf//02H/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP//02H//9Nh///TYf//02H//9Nh///TYf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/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gFBJ/4BQSf+AUEn/gFBJ/4BQSf+sYnH/rGJx/6xicf+sYnH/2UQy/9lEMv/ZRDL/2UQy//FaOf/xWjn/8Vo5//FaOf8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv9JUlr/SVJa/0lSWv9iaWn/gFBJ/4BQSf+AUEn/gFBJ/4BQSf+AUEn/o2pQ/6NqUP+sYnH/rGJx/6xicf/ZRDL/2UQy/9lEMv/xWjn/8Vo5//FaOf/xWjn/8Vo5/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv9iaWn/Ymlp/2Jpaf9iaWn/Ymlp/2Jpaf+AUEn/o2pQ/6NqUP+jalD/o2pQ/6NqUP+jalD/o2pQ/9lEMv/ZRDL/8Vo5//FaOf/xWjn/8Vo5//FaOf/xWjn/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv9BeFb/QXhW/0F4Vv9iaWn/Ymlp/2Jpaf9iaWn/Ymlp/6NqUP+jalD/o2pQ/6NqUP+jalD/o2pQ/6NqUP+jalD/o2pQ//FaOf/xWjn/8Vo5//FaOf/xWjn/8Vo5//FaOf9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/2Jpaf+AgHr/gIB6/6NqUP+jalD/o2pQ/6NqUP+jalD/o2pQ/7qIXP+6iFz/uohc//FaOf/xWjn/8Vo5//qAQf/6gEH/+oBB/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/gIB6/4CAev+AgHr/gIB6/6NqUP+jalD/o2pQ/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc//qAQf/6gEH/+oBB//qAQf/6gEH/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/+AgHr/gIB6/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/+oBB//qAQf/6gEH/+oBB//qAQf9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP/6gEH/+oBB//qAQf/6gEH/+oBB/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/hqlZ/4apWf+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP/Wo3D/1qNw/9ajcP/Wo3D/+oBB//qAQf/6gEH/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7qIXP/Wo3D/1qNw/9ajcP/Wo3D/1qNw/9ajcP/7qUn/+6lJ//upSf9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/9ajcP/Wo3D/1qNw/9ajcP/Wo3D/+6lJ//upSf/7qUn/+6lJ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+zxmn/1qNw/9ajcP/Wo3D/1qNw//upSf/7qUn/+6lJ//upSf/7qUn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/+6lJ//upSf/7qUn/+6lJ//upSf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/+6lJ//upSf/7qUn/+6lJ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf//02H//9Nh///TYf//02H/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn//9Nh///TYf//02H//9Nh///TYf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP//02H//9Nh///TYf//02H//9Nh/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/9PYkP/T2JD/09iQ///TYf//02H//9Nh///TYf//02H/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/9PYkP/T2JD/09iQ/9PYkP//02H//9Nh///TYf//02H///KL///yi/+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/9PYkP/T2JD/09iQ/9PYkP//8ov///KL///yi///8ov///KL///yi///8ov///KL/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/9PYkP/T2JD/09iQ///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP//8ov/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o2pQ/6NqUP+jalD/o2pQ/6NqUP/xWjn/8Vo5//FaOf/xWjn/8Vo5//FaOf/xWjn/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/2Jpaf9iaWn/gIB6/4CAev+jalD/o2pQ/6NqUP+jalD/o2pQ/6NqUP+6iFz/uohc/7qIXP/xWjn/8Vo5//FaOf/xWjn/+oBB//qAQf9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/4CAev+AgHr/gIB6/4CAev+jalD/o2pQ/6NqUP+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP/6gEH/+oBB//qAQf/6gEH/+oBB/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/XpFX/16RV/9ekVf/XpFX/4CAev+AgHr/gIB6/4CAev+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc//qAQf/6gEH/+oBB//qAQf/6gEH/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/+oBB//qAQf/6gEH/+oBB//qAQf9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/4apWf+GqVn/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/1qNw/9ajcP/Wo3D/1qNw/+ycg//6gEH/+oBB/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7qIXP+6iFz/1qNw/9ajcP/Wo3D/1qNw/9ajcP/Wo3D/1qNw//upSf/7qUn/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/9ajcP/Wo3D/1qNw/9ajcP/Wo3D/1qNw/9ajcP/7qUn/+6lJ//upSf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/s8Zp/9ajcP/Wo3D/1qNw/9ajcP/Wo3D/+6lJ//upSf/7qUn/+6lJ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/1qNw//upSf/7qUn/+6lJ//upSf/7qUn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/+6lJ//upSf/7qUn/+6lJ//upSf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/T2JD//9Nh///TYf//02H//9Nh/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP//02H//9Nh///TYf//02H/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/9PYkP/T2JD//9Nh///TYf//02H//9Nh///TYf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/T2JD/09iQ/9PYkP//02H//9Nh///TYf//02H//9Nh/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/T2JD/09iQ/9PYkP/T2JD/09iQ///TYf//02H//9Nh///yi///8ov/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/T2JD/09iQ/9PYkP/T2JD/09iQ///yi///8ov///KL///yi///8ov///KL///yi/+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/9PYkP/T2JD/09iQ/9PYkP//8ov///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP/T2JD///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov/ESM1/xEjNf8RIzX/JS9R/yUvUf8lL1H/MyZA/zMmQP8zJkD/MyZA/zMmQP8zJkD/ZUFc/2VBXP9lQVz/ZUFc/4IvNf+CLzX/gi81/4IvNf+uNTT/rjU0/641NP+uNTT/rjU0/641NP/ZRDL/2UQy/9lEMv/ZRDL/2UQy/9lEMv8RIzX/ESM1/xEjNf8lL1H/JS9R/yUvUf8zJkD/MyZA/zMmQP8zJkD/MyZA/zMmQP9lQVz/ZUFc/2VBXP9lQVz/gi81/4IvNf+CLzX/gi81/641NP+uNTT/rjU0/641NP+uNTT/rjU0/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/2UQy/xEjNf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8zJkD/MyZA/zMmQP8zJkD/MyZA/2VBXP9lQVz/ZUFc/2VBXP+CLzX/gi81/4IvNf+CLzX/rjU0/641NP+uNTT/rjU0/641NP+uNTT/2UQy/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8zJkD/MyZA/zMmQP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/4IvNf+CLzX/gi81/4IvNf+uNTT/rjU0/641NP+uNTT/rjU0/641NP/ZRDL/2UQy/9lEMv/ZRDL/2UQy/9lEMv8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8zJkD/MyZA/2VBXP9lQVz/ZUFc/2VBXP9lQVz/gi81/4IvNf+CLzX/gi81/641NP+uNTT/rjU0/641NP+uNTT/rjU0/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/8Vo5/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/gi81/4IvNf+uNTT/rjU0/641NP+uNTT/rjU0/641NP/ZRDL/2UQy/9lEMv/ZRDL/2UQy/9lEMv/xWjn/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+CLzX/gi81/641NP+uNTT/rjU0/641NP+uNTT/rjU0/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/2UQy//FaOf8kPlX/JD5V/yQ+Vf8kPlX/JD5V/yQ+Vf8kPlX/JD5V/zBKcv8wSnL/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/4IvNf+CLzX/rjU0/641NP+uNTT/rjU0/641NP+uNTT/2UQy/9lEMv/ZRDL/2UQy/9lEMv/xWjn/8Vo5/xBIWv8QSFr/JD5V/yQ+Vf8kPlX/JD5V/zBKcv8wSnL/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/gFBJ/4BQSf+uNTT/rjU0/641NP+uNTT/rGJx/6xicf/ZRDL/2UQy/9lEMv/ZRDL/2UQy//FaOf/xWjn/EEha/xBIWv8QSFr/EEha/xBIWv8QSFr/MEpy/zBKcv8wSnL/SVJa/0lSWv9lQVz/ZUFc/2VBXP9lQVz/gFBJ/4BQSf+AUEn/gFBJ/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/9lEMv/ZRDL/2UQy/9lEMv/xWjn/8Vo5//FaOf8VV2v/FVdr/xVXa/8VV2v/FVdr/xVXa/81Vmr/NVZq/0lSWv9JUlr/SVJa/0lSWv9JUlr/ZUFc/4BQSf+AUEn/gFBJ/4BQSf+AUEn/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/2UQy/9lEMv/ZRDL/8Vo5//FaOf/xWjn/8Vo5/xVXa/8VV2v/FVdr/xVXa/8VV2v/NVZq/zVWav81Vmr/SVJa/0lSWv9JUlr/SVJa/2Jpaf9iaWn/gFBJ/4BQSf+AUEn/gFBJ/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/ZRDL/2UQy//FaOf/xWjn/8Vo5//FaOf/xWjn/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/Ymlp/2Jpaf9iaWn/Ymlp/2Jpaf9iaWn/Ymlp/2Jpaf+jalD/o2pQ/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/9lEMv/xWjn/8Vo5//FaOf/xWjn/8Vo5//FaOf8oYFL/KGBS/yhgUv8oYFL/KGBS/yhgUv8oYFL/KGBS/2Jpaf9iaWn/Ymlp/2Jpaf9iaWn/Ymlp/2Jpaf9iaWn/Ymlp/6NqUP+jalD/o2pQ/6NqUP+jalD/rGJx/6xicf+sYnH/rGJx//FaOf/xWjn/8Vo5//FaOf/xWjn/8Vo5/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/Ymlp/2Jpaf9iaWn/Ymlp/4CAev+AgHr/gIB6/6NqUP+jalD/o2pQ/6NqUP+jalD/uohc/7qIXP+6iFz/8Vo5//FaOf/xWjn/8Vo5//qAQf/6gEH/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/4CAev+AgHr/gIB6/4CAev+AgHr/gIB6/6NqUP+jalD/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/+oBB//qAQf/6gEH/+oBB//qAQf9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/16RV/9ekVf/XpFX/4CAev+AgHr/gIB6/4CAev+AgHr/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP/6gEH/+oBB//qAQf/6gEH/+oBB/0F4Vv9BeFb/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/lZOK/5WTiv+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc//qAQf/6gEH/+oBB//qAQf/6gEH/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/+Vk4r/lZOK/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc/9ajcP/Wo3D/1qNw/+ycg//snIP/7JyD/+ycg/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+6iFz/uohc/9ajcP/Wo3D/1qNw/9ajcP/Wo3D/1qNw/+ycg//snIP/+6lJ/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf/Wo3D/1qNw/9ajcP/Wo3D/1qNw/9ajcP/Wo3D/+6lJ//upSf/7qUn/XpFX/16RV/+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/9ajcP/Wo3D/1qNw/9ajcP/Wo3D/1qNw//upSf/7qUn/+6lJ//upSf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/9ajcP/7qUn/+6lJ//upSf/7qUn/+6lJ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/+vJkv/ryZL/+6lJ//upSf/7qUn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/+vJkv//02H//9Nh///TYf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/9PYkP/T2JD//9Nh///TYf//02H//9Nh/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/T2JD/09iQ/9PYkP//02H//9Nh///TYf//02H/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/T2JD/09iQ/9PYkP/T2JD//9Nh///TYf//02H//9Nh///TYf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP//02H//9Nh///yi///8ov///KL/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP//8ov///KL///yi///8ov///KL///yi///8ov/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/T2JD/09iQ/9PYkP/T2JD/09iQ///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL///yi/+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP/T2JD/09iQ/9PYkP//8ov///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL/xEjNf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8zJkD/MyZA/zMmQP8zJkD/MyZA/2VBXP9lQVz/ZUFc/2VBXP9lQVz/gi81/4IvNf+CLzX/rjU0/641NP+uNTT/rjU0/641NP+uNTT/2UQy/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8zJkD/MyZA/zMmQP8zJkD/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+CLzX/gi81/4IvNf+uNTT/rjU0/641NP+uNTT/rjU0/641NP/ZRDL/2UQy/9lEMv/ZRDL/2UQy/9lEMv8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/zMmQP8zJkD/MyZA/zMmQP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/4IvNf+CLzX/gi81/641NP+uNTT/rjU0/641NP+uNTT/rjU0/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/2UQy/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/zMmQP8zJkD/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/gi81/4IvNf+CLzX/rjU0/641NP+uNTT/rjU0/641NP+uNTT/2UQy/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/zMmQP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+CLzX/gi81/4IvNf+uNTT/rjU0/641NP+uNTT/rjU0/641NP/ZRDL/2UQy/9lEMv/ZRDL/2UQy//FaOf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/4IvNf+CLzX/rjU0/641NP+uNTT/rjU0/641NP+uNTT/2UQy/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/8Vo5/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/4IvNf+uNTT/rjU0/641NP+uNTT/rjU0/641NP/ZRDL/2UQy/9lEMv/ZRDL/2UQy/9lEMv/xWjn/JD5V/yQ+Vf8kPlX/JD5V/yQ+Vf8kPlX/JD5V/zBKcv8wSnL/MEpy/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/gi81/641NP+uNTT/rjU0/641NP+uNTT/rGJx/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/8Vo5//FaOf8QSFr/EEha/yQ+Vf8kPlX/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/4BQSf+AUEn/rjU0/641NP+sYnH/rGJx/6xicf+sYnH/2UQy/9lEMv/ZRDL/2UQy/9lEMv/xWjn/8Vo5/xBIWv8QSFr/EEha/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+AUEn/gFBJ/4BQSf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/ZRDL/2UQy/9lEMv/ZRDL/8Vo5//FaOf/xWjn/FVdr/xVXa/8VV2v/FVdr/xVXa/81Vmr/NVZq/zVWav81Vmr/SVJa/0lSWv9JUlr/ZUFc/2VBXP+AUEn/gFBJ/4BQSf+AUEn/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/ZRDL/2UQy//FaOf/xWjn/8Vo5//FaOf8VV2v/FVdr/xVXa/8VV2v/FVdr/zVWav81Vmr/NVZq/zVWav81Vmr/SVJa/0lSWv9iaWn/Ymlp/2Jpaf+AUEn/gFBJ/4BQSf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/9lEMv/xWjn/8Vo5//FaOf/xWjn/8Vo5/xdne/8XZ3v/F2d7/xdne/8XZ3v/F2d7/xdne/8XZ3v/F2d7/2Jpaf9iaWn/Ymlp/2Jpaf9iaWn/Ymlp/2Jpaf9iaWn/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/8Vo5//FaOf/xWjn/8Vo5//FaOf/xWjn/F2d7/xdne/8XZ3v/F2d7/xdne/8XZ3v/F2d7/xdne/9KcYL/Ymlp/2Jpaf9iaWn/Ymlp/2Jpaf9iaWn/Ymlp/2Jpaf+jalD/o2pQ/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/xWjn/8Vo5//FaOf/xWjn/8Vo5//FaOf9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9KcYL/Ymlp/2Jpaf9iaWn/Ymlp/2Jpaf+AgHr/gIB6/4CAev+jalD/o2pQ/6NqUP+jalD/o2pQ/6xicf+6iFz/uohc//FaOf/xWjn/8Vo5//FaOf/6gEH/+oBB/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/4CAev+AgHr/gIB6/4CAev+AgHr/gIB6/4CAev+AgHr/o2pQ/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc//qAQf/6gEH/+oBB//qAQf/6gEH/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/gIB6/4CAev+AgHr/gIB6/4CAev+AgHr/gIB6/5WTiv+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP+6iFz/+oBB//qAQf/6gEH/+oBB//qAQf9BeFb/QXhW/0F4Vv9BeFb/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/+AgHr/gIB6/5WTiv+Vk4r/lZOK/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP/snIP/7JyD/+ycg//snIP/+oBB/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/+Vk4r/lZOK/5WTiv+Vk4r/uohc/7qIXP+6iFz/uohc/7qIXP/Wo3D/1qNw/9ajcP/snIP/7JyD/+ycg//snIP/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/hqlZ/4apWf+GqVn/hqlZ/4apWf+6iFz/uohc/7qIXP/Wo3D/1qNw/9ajcP/Wo3D/1qNw/9ajcP/snIP/7JyD/+ycg/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/1qNw/9ajcP/Wo3D/1qNw/9ajcP/Wo3D/1qNw/9ajcP/7qUn/+6lJ/16RV/9ekVf/XpFX/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf/Wo3D/1qNw/9ajcP/Wo3D/1qNw/9ajcP/Wo3D/+6lJ//upSf/7qUn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/9ajcP/Wo3D/+6lJ//upSf/7qUn/+6lJ//upSf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/ryZL/68mS/+vJkv/ryZL/68mS/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/+vJkv/ryZL/68mS///TYf//02H/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/9PYkP/T2JD/09iQ///TYf//02H//9Nh///TYf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/T2JD/09iQ/9PYkP/T2JD//9Nh///TYf//02H//9Nh/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP/T2JD/09iQ/9PYkP//02H//9Nh///TYf//02H/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD//9Nh///yi///8ov///KL///yi/+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD///KL///yi///8ov///KL///yi///8ov///KL/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP//8ov///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL///yi/8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8zJkD/MyZA/zMmQP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+CLzX/gi81/641NP+uNTT/rjU0/641NP+uNTT/rjU0/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/2UQy/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/zMmQP8zJkD/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/4IvNf+CLzX/rjU0/641NP+uNTT/rjU0/641NP+uNTT/2UQy/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/zMmQP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/gi81/4IvNf+uNTT/rjU0/641NP+uNTT/rjU0/641NP/ZRDL/2UQy/9lEMv/ZRDL/2UQy/9lEMv8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+CLzX/gi81/641NP+uNTT/rjU0/641NP+uNTT/rjU0/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/2UQy/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/4IvNf+CLzX/rjU0/641NP+uNTT/rjU0/641NP+uNTT/2UQy/9lEMv/ZRDL/2UQy/9lEMv/xWjn/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/gi81/4IvNf+uNTT/rjU0/641NP+uNTT/rjU0/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/2UQy//FaOf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/zBKcv8wSnL/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/rjU0/641NP+uNTT/rjU0/641NP+sYnH/rGJx/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/8Vo5/yQ+Vf8kPlX/JD5V/yQ+Vf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+uNTT/rjU0/641NP+sYnH/rGJx/6xicf+sYnH/2UQy/9lEMv/ZRDL/2UQy//FaOf/xWjn/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/gFBJ/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/ZRDL/2UQy/9lEMv/ZRDL/8Vo5//FaOf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/4BQSf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/9lEMv/ZRDL/2UQy//FaOf/xWjn/8Vo5/xVXa/8VV2v/FVdr/xVXa/8VV2v/MEpy/zVWav81Vmr/NVZq/zVWav81Vmr/SVJa/2VBXP9lQVz/ZUFc/4BQSf+AUEn/gFBJ/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/2UQy/9lEMv/xWjn/8Vo5//FaOf/xWjn/FVdr/xVXa/8VV2v/FVdr/xVXa/81Vmr/NVZq/zVWav81Vmr/NVZq/zVWav9EZ47/Ymlp/2Jpaf9iaWn/gFBJ/4BQSf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/ZRDL/8Vo5//FaOf/xWjn/8Vo5//FaOf8XZ3v/F2d7/xdne/8XZ3v/F2d7/xdne/8XZ3v/F2d7/xdne/9EZ47/Ymlp/2Jpaf9iaWn/Ymlp/2Jpaf9iaWn/Ymlp/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/xWjn/8Vo5//FaOf/xWjn/8Vo5/xdne/8XZ3v/F2d7/xdne/8XZ3v/F2d7/xdne/8XZ3v/SnGC/0pxgv9iaWn/Ymlp/2Jpaf9iaWn/Ymlp/2Jpaf9iaWn/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/8Vo5//FaOf/xWjn/8Vo5//FaOf/xWjn/GXmL/xl5i/8ZeYv/GXmL/xl5i/8ZeYv/GXmL/0pxgv9KcYL/SnGC/0pxgv9iaWn/Ymlp/2Jpaf9iaWn/gIB6/4CAev+AgHr/gIB6/6NqUP+sYnH/rGJx/6xicf+sYnH/rGJx/7qIXP/xWjn/8Vo5//FaOf/xWjn/8Vo5//qAQf8ZeYv/GXmL/xl5i/8ZeYv/GXmL/xl5i/9BeFb/QXhW/0F4Vv9BeFb/SnGC/0pxgv+AgHr/gIB6/4CAev+AgHr/gIB6/4CAev+AgHr/gIB6/6NqUP+6iFz/uohc/7qIXP+6iFz/uohc/7qIXP/6gEH/+oBB//qAQf/6gEH/+oBB/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/QXhW/0F4Vv9BeFb/gIB6/4CAev+AgHr/gIB6/4CAev+AgHr/gIB6/4CAev+Vk4r/lZOK/7qIXP+6iFz/uohc/7qIXP+6iFz/uohc/+ycg//snIP/+oBB//qAQf/6gEH/QXhW/0F4Vv9BeFb/QXhW/yCIl/8giJf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/4CAev+AgHr/gIB6/4CAev+Vk4r/lZOK/5WTiv+Vk4r/uohc/7qIXP+6iFz/uohc/7qIXP/snIP/7JyD/+ycg//snIP/7JyD/+ycg/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/+Vk4r/lZOK/5WTiv+Vk4r/lZOK/5WTiv+6iFz/uohc/7qIXP+6iFz/1qNw/9ajcP/snIP/7JyD/+ycg//snIP/7JyD/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/4apWf+Vk4r/lZOK/5WTiv+Vk4r/lZOK/7qIXP+6iFz/1qNw/9ajcP/Wo3D/1qNw/9ajcP/snIP/7JyD/+ycg//snIP/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/uLCc/9ajcP/Wo3D/1qNw/9ajcP/Wo3D/1qNw/9ajcP/snIP/7JyD/+ycg/9ekVf/XpFX/16RV/9ekVf/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+4sJz/uLCc/9ajcP/Wo3D/1qNw/9ajcP/Wo3D/1qNw//upSf/7qUn/+6lJ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/s8Zp/7PGaf+zxmn/s8Zp/9ajcP/Wo3D/1qNw/9ajcP/7qUn/+6lJ//upSf/7qUn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/ryZL/68mS/+vJkv/ryZL/68mS/+vJkv+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/9PYkP/ryZL/68mS/+vJkv/ryZL/68mS/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/T2JD/09iQ/9PYkP/T2JD//9Nh///TYf//02H/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP/T2JD/09iQ///TYf//02H//9Nh///TYf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD//9Nh///TYf//02H//9Nh/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP//8ov///KL///yi///8ov/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ///yi///8ov///KL///yi///8ov///KL///yi/+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/zMmQP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/4IvNf+uNTT/rjU0/641NP+uNTT/rjU0/641NP/ZRDL/2UQy/9lEMv/ZRDL/2UQy/9lEMv8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/gi81/641NP+uNTT/rjU0/641NP+uNTT/rjU0/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/2UQy/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+CLzX/rjU0/641NP+uNTT/rjU0/641NP+uNTT/2UQy/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/4IvNf+uNTT/rjU0/641NP+uNTT/rjU0/641NP/ZRDL/2UQy/9lEMv/ZRDL/2UQy/9lEMv8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/gi81/641NP+uNTT/rjU0/641NP+uNTT/rGJx/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/8Vo5/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+CLzX/rjU0/641NP+uNTT/rjU0/6xicf+sYnH/2UQy/9lEMv/ZRDL/2UQy/9lEMv/xWjn/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/MEpy/zBKcv8wSnL/MEpy/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/641NP+uNTT/rjU0/6xicf+sYnH/rGJx/6xicf/ZRDL/2UQy/9lEMv/ZRDL/2UQy//FaOf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/9lEMv/ZRDL/2UQy/9lEMv/xWjn/8Vo5/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/9lEMv/ZRDL/2UQy//FaOf/xWjn/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+AUEn/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/2UQy/9lEMv/xWjn/8Vo5//FaOf8VV2v/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv81Vmr/NVZq/2VBXP9lQVz/ZUFc/2VBXP9lQVz/gFBJ/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/ZRDL/8Vo5//FaOf/xWjn/8Vo5/xVXa/8VV2v/FVdr/xVXa/8VV2v/NVZq/zVWav81Vmr/NVZq/0Rnjv9EZ47/RGeO/0Rnjv9iaWn/Ymlp/2Jpaf+AUEn/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx//FaOf/xWjn/8Vo5//FaOf/xWjn/F2d7/xdne/8XZ3v/F2d7/xdne/8XZ3v/F2d7/xdne/9EZ47/RGeO/0Rnjv9EZ47/Ymlp/2Jpaf9iaWn/Ymlp/2Jpaf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/8Vo5//FaOf/xWjn/8Vo5//FaOf8XZ3v/F2d7/xdne/8XZ3v/F2d7/xdne/8XZ3v/SnGC/0pxgv9KcYL/SnGC/0pxgv9iaWn/Ymlp/2Jpaf9iaWn/gIB6/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/xWjn/8Vo5//FaOf/xWjn/8Vo5/xl5i/8ZeYv/GXmL/xl5i/8ZeYv/GXmL/xl5i/9KcYL/SnGC/0pxgv9KcYL/SnGC/0pxgv9iaWn/gIB6/4CAev+AgHr/gIB6/4CAev+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/8Vo5//FaOf/xWjn/8Vo5//FaOf/6gEH/GXmL/xl5i/8ZeYv/GXmL/xl5i/8ZeYv/GXmL/xl5i/9KcYL/SnGC/0pxgv9KcYL/gIB6/4CAev+AgHr/gIB6/4CAev+AgHr/gIB6/4CAev+AgHr/rGJx/7qIXP+6iFz/uohc/7qIXP+6iFz/7JyD//qAQf/6gEH/+oBB//qAQf8giJf/IIiX/yCIl/8giJf/IIiX/yCIl/8giJf/IIiX/yCIl/8giJf/IIiX/4CAev+AgHr/gIB6/4CAev+AgHr/gIB6/4CAev+AgHr/lZOK/5WTiv+Vk4r/uohc/7qIXP+6iFz/uohc/7qIXP/snIP/7JyD/+ycg//snIP/7JyD/yCIl/8giJf/IIiX/yCIl/8giJf/IIiX/yCIl/8giJf/IIiX/yCIl/8giJf/gIB6/4CAev+AgHr/gIB6/4CAev+AgHr/lZOK/5WTiv+Vk4r/lZOK/5WTiv+6iFz/uohc/7qIXP+6iFz/7JyD/+ycg//snIP/7JyD/+ycg//snIP/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/+Vk4r/lZOK/5WTiv+Vk4r/lZOK/5WTiv+Vk4r/lZOK/7qIXP+6iFz/uohc/9ajcP/snIP/7JyD/+ycg//snIP/7JyD/+ycg/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/5WTiv+Vk4r/lZOK/5WTiv+Vk4r/lZOK/5WTiv+Vk4r/uohc/9ajcP/Wo3D/1qNw/9ajcP/snIP/7JyD/+ycg//snIP/7JyD/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/9ekVf/XpFX/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/uLCc/7iwnP+4sJz/1qNw/9ajcP/Wo3D/1qNw/9ajcP/snIP/7JyD/+ycg//snIP/XpFX/16RV/9ekVf/XpFX/16RV/+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+4sJz/uLCc/7iwnP+4sJz/1qNw/9ajcP/Wo3D/1qNw/9ajcP/snIP/+6lJ//upSf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7iwnP+4sJz/uLCc/7iwnP/Wo3D/1qNw/9ajcP/Wo3D/68mS//upSf/7qUn/+6lJ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/68mS/+vJkv/ryZL/68mS/+vJkv/ryZL/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/ryZL/68mS/+vJkv/ryZL/68mS/+vJkv+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP/T2JD/68mS/+vJkv//02H//9Nh/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD//9Nh///TYf//02H/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP//02H//9Nh///TYf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD///KL///yi///8ov///KL/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP//8ov///KL///yi///8ov///KL///yi///8ov/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL///yi/+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/rjU0/641NP+uNTT/rjU0/641NP+uNTT/2UQy/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+uNTT/rjU0/641NP+uNTT/rjU0/6xicf/ZRDL/2UQy/9lEMv/ZRDL/2UQy/9lEMv8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/641NP+uNTT/rjU0/641NP+uNTT/rGJx/6xicf/ZRDL/2UQy/9lEMv/ZRDL/2UQy/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/rjU0/641NP+uNTT/rjU0/6xicf+sYnH/rGJx/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+uNTT/rjU0/641NP+sYnH/rGJx/6xicf+sYnH/2UQy/9lEMv/ZRDL/2UQy//FaOf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/MEpy/zBKcv8wSnL/MEpy/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/641NP+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/ZRDL/2UQy/9lEMv/ZRDL/8Vo5/yUvUf8lL1H/JS9R/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/9lEMv/ZRDL/2UQy/9lEMv/xWjn/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/2UQy/9lEMv/ZRDL/8Vo5//FaOf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/ZRDL/2UQy/9lEMv/xWjn/8Vo5/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/9lEMv/ZRDL/8Vo5//FaOf/xWjn/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/0Rnjv9EZ47/RGeO/2VBXP9lQVz/ZUFc/4BQSf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx//FaOf/xWjn/8Vo5//FaOf8VV2v/FVdr/xVXa/8VV2v/FVdr/zVWav81Vmr/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9iaWn/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/8Vo5//FaOf/xWjn/8Vo5/xdne/8XZ3v/F2d7/xdne/8XZ3v/F2d7/xdne/9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/Ymlp/2Jpaf9iaWn/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx//FaOf/xWjn/8Vo5//FaOf/xWjn/F2d7/xdne/8XZ3v/F2d7/xdne/8XZ3v/F2d7/0Rnjv9KcYL/SnGC/0pxgv9KcYL/SnGC/2Jpaf9iaWn/Ymlp/4CAev+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/8Vo5//FaOf/xWjn/8Vo5//FaOf8ZeYv/GXmL/xl5i/8ZeYv/GXmL/xl5i/8ZeYv/SnGC/0pxgv9KcYL/SnGC/0pxgv9KcYL/SnGC/4CAev+AgHr/gIB6/4CAev+AgHr/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/xWjn/8Vo5//FaOf/xWjn/+oBB/xl5i/8ZeYv/GXmL/xl5i/8ZeYv/GXmL/xl5i/8ZeYv/SnGC/0pxgv9KcYL/SnGC/0pxgv+AgHr/gIB6/4CAev+AgHr/gIB6/4CAev+AgHr/rGJx/6xicf+sYnH/rGJx/7qIXP+6iFz/uohc/+ycg//snIP/7JyD/+ycg//snIP/IIiX/yCIl/8giJf/IIiX/yCIl/8giJf/IIiX/yCIl/8giJf/IIiX/yCIl/8giJf/gIB6/4CAev+AgHr/gIB6/4CAev+AgHr/gIB6/5WTiv+Vk4r/lZOK/7qIXP+6iFz/uohc/7qIXP/snIP/7JyD/+ycg//snIP/7JyD/+ycg/8giJf/IIiX/yCIl/8giJf/IIiX/yCIl/8giJf/IIiX/yCIl/8giJf/IIiX/3CToP+AgHr/gIB6/4CAev+AgHr/gIB6/5WTiv+Vk4r/lZOK/5WTiv+Vk4r/uohc/7qIXP+6iFz/uohc/+ycg//snIP/7JyD/+ycg//snIP/7JyD/yCIl/8giJf/IIiX/yCIl/8giJf/IIiX/yCIl/8ynar/Mp2q/zKdqv8ynar/cJOg/3CToP9wk6D/cJOg/5WTiv+Vk4r/lZOK/5WTiv+Vk4r/lZOK/5WTiv+Vk4r/uohc/7qIXP/Wo3D/7JyD/+ycg//snIP/7JyD/+ycg//snIP/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv9ekVf/cJOg/3CToP+Vk4r/lZOK/5WTiv+Vk4r/lZOK/5WTiv+Vk4r/lZOK/7iwnP+4sJz/1qNw/9ajcP/Wo3D/7JyD/+ycg//snIP/7JyD/+ycg/8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv9ekVf/XpFX/16RV/9ekVf/XpFX/16RV/+GqVn/hqlZ/4apWf+GqVn/lZOK/5WTiv+Vk4r/lZOK/7iwnP+4sJz/uLCc/7iwnP/Wo3D/1qNw/9ajcP/Wo3D/7JyD/+ycg//snIP/7JyD/16RV/9ekVf/XpFX/16RV/9ekVf/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+4sJz/uLCc/7iwnP+4sJz/uLCc/7iwnP/Wo3D/1qNw/9ajcP/Wo3D/7JyD/+ycg//snIP/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7iwnP+4sJz/uLCc/7iwnP+4sJz/uLCc/9ajcP/Wo3D/1qNw/+vJkv/ryZL/68mS/+vJkv+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/68mS/+vJkv/ryZL/68mS/+vJkv/ryZL/68mS/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/T2JD/68mS/+vJkv/ryZL/68mS/+vJkv/ryZL/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP/T2JD/09iQ/+vJkv/ryZL/68mS/+vJkv+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ///TYf//02H//9Nh/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD//9Nh///TYf//02H/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ///yi///8ov///KL///yi/+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ///yi///8ov///KL///yi///8ov///KL/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL///yi/8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/641NP+uNTT/rjU0/641NP+sYnH/rGJx/6xicf/ZRDL/2UQy/9lEMv/ZRDL/2UQy/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/rjU0/641NP+uNTT/rGJx/6xicf+sYnH/rGJx/9lEMv/ZRDL/2UQy/9lEMv/ZRDL/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+uNTT/rjU0/641NP+sYnH/rGJx/6xicf+sYnH/2UQy/9lEMv/ZRDL/2UQy/9lEMv8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8wSnL/MEpy/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/641NP+uNTT/rGJx/6xicf+sYnH/rGJx/6xicf/ZRDL/2UQy/9lEMv/ZRDL/2UQy/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/MEpy/zBKcv8wSnL/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/9lEMv/ZRDL/2UQy/9lEMv/xWjn/JS9R/yUvUf8lL1H/JS9R/yUvUf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/2UQy/9lEMv/ZRDL/2UQy//FaOf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/2UQy/9lEMv/ZRDL/8Vo5/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/ZRDL/2UQy//FaOf/xWjn/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/9lEMv/ZRDL/8Vo5//FaOf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/2UQy//FaOf/xWjn/8Vo5/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/2VBXP9lQVz/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/xWjn/8Vo5//FaOf/xWjn/FVdr/xVXa/8XZ3v/F2d7/xdne/9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx//FaOf/xWjn/8Vo5//FaOf8XZ3v/F2d7/xdne/8XZ3v/F2d7/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9iaWn/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/8Vo5//FaOf/xWjn/8Vo5/xdne/8XZ3v/F2d7/xdne/8XZ3v/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0pxgv9KcYL/SnGC/2Jpaf+AgHr/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx//FaOf/xWjn/8Vo5//FaOf/xWjn/GXmL/xl5i/8ZeYv/GXmL/xl5i/8ZeYv/GXmL/0pxgv9KcYL/SnGC/0pxgv9KcYL/SnGC/0pxgv+AgHr/gIB6/4CAev+AgHr/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/8Vo5//FaOf/xWjn/8Vo5/+ycg/8ZeYv/GXmL/xl5i/8ZeYv/GXmL/xl5i/8ZeYv/GXmL/xl5i/9KcYL/SnGC/0pxgv9KcYL/gIB6/4CAev+AgHr/gIB6/4CAev+AgHr/gIB6/6xicf+sYnH/rGJx/6xicf+sYnH/uohc/7qIXP/snIP/7JyD/+ycg//snIP/7JyD/yCIl/8giJf/IIiX/yCIl/8giJf/IIiX/yCIl/8giJf/IIiX/yCIl/8giJf/IIiX/4CAev+AgHr/gIB6/4CAev+AgHr/gIB6/4CAev+Vk4r/lZOK/5WTiv+Vk4r/uohc/7qIXP+6iFz/7JyD/+ycg//snIP/7JyD/+ycg//snIP/IIiX/yCIl/8giJf/IIiX/yCIl/8giJf/IIiX/yCIl/8giJf/IIiX/yCIl/9wk6D/cJOg/3CToP9wk6D/cJOg/5WTiv+Vk4r/lZOK/5WTiv+Vk4r/lZOK/5WTiv+6iFz/uohc/+ycg//snIP/7JyD/+ycg//snIP/7JyD/+ycg/8giJf/IIiX/yCIl/8giJf/IIiX/yCIl/8ynar/Mp2q/zKdqv8ynar/Mp2q/3CToP9wk6D/cJOg/3CToP9wk6D/lZOK/5WTiv+Vk4r/lZOK/5WTiv+Vk4r/lZOK/7qIXP+6iFz/7JyD/+ycg//snIP/7JyD/+ycg//snIP/7JyD/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/3CToP9wk6D/cJOg/5WTiv+Vk4r/lZOK/5WTiv+Vk4r/lZOK/5WTiv+4sJz/uLCc/7iwnP/Wo3D/7JyD/+ycg//snIP/7JyD/+ycg//snIP/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/3CToP+Vk4r/lZOK/5WTiv+Vk4r/lZOK/5WTiv+4sJz/uLCc/7iwnP+4sJz/uLCc/9ajcP/Wo3D/7JyD/+ycg//snIP/7JyD/+ycg/8ynar/Mp2q/zKdqv8ynar/Mp2q/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/hqlZ/4apWf+GqVn/hqlZ/4apWf+4sJz/uLCc/7iwnP+4sJz/uLCc/7iwnP+4sJz/uLCc/9ajcP/Wo3D/7JyD/+ycg//snIP/7JyD/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/7iwnP+4sJz/uLCc/7iwnP+4sJz/uLCc/7iwnP+4sJz/1qNw/9ajcP/ryZL/68mS/+vJkv/ryZL/TrS7/060u/9OtLv/TrS7/060u/9OtLv/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+GqVn/hqlZ/4apWf+zxmn/s8Zp/7PGaf+4sJz/uLCc/7iwnP+4sJz/uLCc/+vJkv/ryZL/68mS/+vJkv/ryZL/68mS/+vJkv9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/68mS/+vJkv/ryZL/68mS/+vJkv/ryZL/68mS/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP/T2JD/09iQ/+vJkv/ryZL/68mS/+vJkv/ryZL/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/ryZL/9N+s//TfrP+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ//TfrP/036z/9N+s/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/37av/9+2r///yi///8ov/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP//8ov///KL///yi///8ov///KL///yi/+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP//8ov///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/9lEMv/ZRDL/2UQy/9lEMv8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/MEpy/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/2UQy/9lEMv/ZRDL/2UQy/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/zBKcv8wSnL/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/ZRDL/2UQy/9lEMv/ZRDL/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8wSnL/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/9lEMv/ZRDL/2UQy/9lEMv8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/2UQy/9lEMv/ZRDL/8Vo5/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/ZRDL/2UQy/9lEMv/xWjn/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/9lEMv/ZRDL/2UQy//FaOf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/2UQy/9lEMv/xWjn/8Vo5/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/2UQy//FaOf/xWjn/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/RGeO/2VBXP9lQVz/ZUFc/2VBXP+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/xWjn/8Vo5//FaOf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx//FaOf/xWjn/8Vo5/xdne/8XZ3v/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/xWjn/8Vo5//FaOf/xWjn/F2d7/xdne/9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx//FaOf/xWjn/8Vo5//FaOf8XZ3v/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0pxgv9KcYL/gIB6/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/8Vo5//FaOf/xWjn/8Vo5/xl5i/8ZeYv/GXmL/xl5i/8ZeYv/GXmL/xl5i/9KcYL/SnGC/0pxgv9KcYL/SnGC/0pxgv9KcYL/ZYir/2WIq/+AgHr/gIB6/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx//FaOf/xWjn/8Vo5/+ycg//snIP/GXmL/xl5i/8ZeYv/GXmL/xl5i/8ZeYv/GXmL/xl5i/8ZeYv/SnGC/0pxgv9KcYL/ZYir/2WIq/9liKv/gIB6/4CAev+AgHr/gIB6/4CAev+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/snIP/7JyD/+ycg//snIP/7JyD/+ycg/8giJf/IIiX/yCIl/8giJf/IIiX/yCIl/8giJf/IIiX/yCIl/8giJf/IIiX/2WIq/9liKv/ZYir/2WIq/+AgHr/gIB6/4CAev+Vk4r/lZOK/5WTiv+Vk4r/lZOK/5WTiv+6iFz/uohc/+ycg//snIP/7JyD/+ycg//snIP/7JyD/yCIl/8giJf/IIiX/yCIl/8giJf/IIiX/yCIl/8giJf/IIiX/yCIl/8giJf/cJOg/3CToP9wk6D/cJOg/3CToP9wk6D/lZOK/5WTiv+Vk4r/lZOK/5WTiv+Vk4r/lZOK/7qIXP/snIP/7JyD/+ycg//snIP/7JyD/+ycg//snIP/IIiX/yCIl/8giJf/IIiX/yCIl/8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv9wk6D/cJOg/3CToP9wk6D/cJOg/5WTiv+Vk4r/lZOK/5WTiv+Vk4r/lZOK/5WTiv+Vk4r/uLCc/+ycg//snIP/7JyD/+ycg//snIP/7JyD/+ycg/8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv9wk6D/cJOg/3CToP+Vk4r/lZOK/5WTiv+Vk4r/lZOK/5WTiv+Vk4r/uLCc/7iwnP+4sJz/7JyD/+ycg//snIP/7JyD/+ycg//snIP/7JyD/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv9wk6D/lZOK/5WTiv+Vk4r/lZOK/5WTiv+Vk4r/uLCc/7iwnP+4sJz/uLCc/7iwnP+4sJz/7JyD/+ycg//snIP/7JyD/+ycg//snIP/Mp2q/zKdqv8ynar/Mp2q/zKdqv9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/+4sJz/uLCc/7iwnP+4sJz/uLCc/7iwnP+4sJz/uLCc/7iwnP/Wo3D/7JyD/+ycg//snIP/7JyD/+ycg/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/7iwnP+4sJz/uLCc/7iwnP+4sJz/uLCc/7iwnP+4sJz/uLCc/7iwnP/Wo3D/68mS/+vJkv/ryZL/68mS/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/7iwnP+4sJz/uLCc/7iwnP+4sJz/uLCc/7iwnP+4sJz/68mS/+vJkv/ryZL/68mS/+vJkv/ryZL/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/68mS/+vJkv/ryZL/68mS/+vJkv/ryZL/68mS/+vJkv9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/9PYkP/T2JD/09iQ/9PYkP/ryZL/68mS/+vJkv/ryZL/68mS/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/9N+s//TfrP/036z/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/036z/9N+s//TfrP+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/9+2r//ftq//37av/9+2r/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/s8Zp/7PGaf+zxmn/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/9+2r///yi///8ov///KL///yi///8ov/kdnO/5HZzv+R2c7/kdnO/5HZzv+zxmn/s8Zp/7PGaf+zxmn/s8Zp/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP//8ov///KL///yi///8ov///KL///yi///8ov///KL///yi/+R2c7/kdnO/5HZzv/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/zBKcv8wSnL/MEpy/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/2UQy/9lEMv/ZRDL/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8wSnL/MEpy/zBKcv8wSnL/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/ZRDL/2UQy/9lEMv8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/MEpy/zBKcv8wSnL/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/9lEMv/ZRDL/2UQy/yUvUf8lL1H/JS9R/yUvUf8lL1H/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/2UQy/9lEMv/xWjn/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/ZRDL/2UQy//FaOf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/9lEMv/ZRDL/8Vo5/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/2UQy/9lEMv/xWjn/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/ZRDL/8Vo5//FaOf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/9lEMv/xWjn/8Vo5/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/RGeO/0Rnjv9EZ47/RGeO/2VBXP9lQVz/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/8Vo5//FaOf/xWjn/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/xWjn/8Vo5//FaOf9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx//FaOf/xWjn/8Vo5/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/xWjn/8Vo5//FaOf/xWjn/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/ZYir/2WIq/+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx//FaOf/xWjn/8Vo5//FaOf8ZeYv/GXmL/xl5i/8ZeYv/GXmL/xl5i/9EZ47/RGeO/0Rnjv9EZ47/SnGC/0pxgv9KcYL/ZYir/2WIq/9liKv/ZYir/2WIq/+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/7JyD/+ycg//snIP/7JyD/xl5i/8ZeYv/GXmL/xl5i/8ZeYv/GXmL/xl5i/8ZeYv/GXmL/0pxgv9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/4CAev+AgHr/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/7JyD/+ycg//snIP/7JyD/+ycg//snIP/IIiX/yCIl/8giJf/IIiX/yCIl/8giJf/IIiX/yCIl/8giJf/IIiX/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9wk6D/lZOK/5WTiv+Vk4r/lZOK/5WTiv+Vk4r/lZOK/+ycg//snIP/7JyD/+ycg//snIP/7JyD/+ycg/8giJf/IIiX/yCIl/8giJf/IIiX/yCIl/8giJf/IIiX/yCIl/8giJf/ZYir/2WIq/9wk6D/cJOg/3CToP9wk6D/cJOg/3CToP+Vk4r/lZOK/5WTiv+Vk4r/lZOK/5WTiv+Vk4r/7JyD/+ycg//snIP/7JyD/+ycg//snIP/7JyD/yCIl/8giJf/IIiX/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/cJOg/3CToP9wk6D/cJOg/3CToP9wk6D/lZOK/5WTiv+Vk4r/lZOK/5WTiv+Vk4r/lZOK/7iwnP/snIP/7JyD/+ycg//snIP/7JyD/+ycg//snIP/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/cJOg/3CToP9wk6D/cJOg/5WTiv+Vk4r/lZOK/5WTiv+Vk4r/lZOK/7iwnP+4sJz/uLCc/+ycg//snIP/7JyD/+ycg//snIP/7JyD/+ycg/8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/TrS7/3CToP+Vk4r/lZOK/5WTiv+Vk4r/lZOK/7iwnP+4sJz/uLCc/7iwnP+4sJz/uLCc/+ycg//snIP/7JyD/+ycg//snIP/7JyD/zKdqv8ynar/Mp2q/zKdqv9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/uLCc/7iwnP+4sJz/uLCc/7iwnP+4sJz/uLCc/7iwnP+4sJz/uLCc/+ycg//snIP/7JyD/+ycg//snIP/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/+fusD/uLCc/7iwnP+4sJz/uLCc/7iwnP+4sJz/uLCc/7iwnP+4sJz/uLCc/+vJkv/ryZL/68mS/+vJkv9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP+4sJz/uLCc/7iwnP+4sJz/uLCc/7iwnP+4sJz/uLCc/9nOuP/ryZL/68mS/+vJkv/ryZL/68mS/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP+zxmn/uLCc/7iwnP+4sJz/2c64/9nOuP/Zzrj/68mS/+vJkv/ryZL/68mS/+vJkv/ryZL/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP+zxmn/s8Zp/7PGaf+zxmn/s8Zp/9PYkP/T2JD/09iQ/9PYkP/ryZL/68mS/+vJkv/ryZL/68mS/+vJkv9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP+R2c7/kdnO/7PGaf+zxmn/s8Zp/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/68mS//TfrP/036z/9N+s/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/7PGaf/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/036z/9N+s//TfrP/036z/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ//ftq//37av/9+2r//ftq/+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ//ftq//37av/9+2r//ftq//37av/9+2r/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ///yi///8ov///KL///yi///8ov///KL///yi///8ov/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP//8ov///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL///yi/8lL1H/JS9R/yUvUf8lL1H/JS9R/yUvUf8lL1H/MEpy/zBKcv8wSnL/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/9lEMv/ZRDL/2UQy/yUvUf8lL1H/JS9R/yUvUf8lL1H/JS9R/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/2UQy/9lEMv/ZRDL/JS9R/yUvUf8lL1H/JS9R/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/ZRDL/2UQy/9lEMv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/9lEMv/ZRDL/8Vo5/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/9lEMv/xWjn/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/2UQy//FaOf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/ZRDL/8Vo5/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx//FaOf/xWjn/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/RGeO/2VBXP9lQVz/ZUFc/2VBXP9lQVz/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/8Vo5//FaOf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/xWjn/8Vo5/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/8Vo5//FaOf/xWjn/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/xWjn/8Vo5//FaOf9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx//FaOf/xWjn/8Vo5/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/2WIq/9liKv/ZYir/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/xWjn/8Vo5//FaOf/xWjn/GXmL/xl5i/8ZeYv/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/+ycg//snIP/7JyD/+ycg/8ZeYv/GXmL/xl5i/8ZeYv/GXmL/xl5i/8ZeYv/GXmL/yCIl/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/+ycg//snIP/7JyD/+ycg//snIP/7JyD/yCIl/8giJf/IIiX/yCIl/8giJf/IIiX/yCIl/8giJf/IIiX/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/+Vk4r/lZOK/5WTiv+Vk4r/lZOK/5WTiv/snIP/7JyD/+ycg//snIP/7JyD/+ycg//snIP/IIiX/yCIl/8giJf/IIiX/yCIl/8giJf/IIiX/yCIl/8giJf/ZYir/2WIq/9liKv/ZYir/2WIq/9wk6D/cJOg/3CToP9wk6D/lZOK/5WTiv+Vk4r/lZOK/5WTiv+Vk4r/lZOK/+ycg//snIP/7JyD/+ycg//snIP/7JyD/+ycg/8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/3CToP9wk6D/cJOg/3CToP9wk6D/cJOg/3CToP+Vk4r/lZOK/5WTiv+Vk4r/lZOK/5WTiv+4sJz/7JyD/+ycg//snIP/7JyD/+ycg//snIP/7JyD/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/3CToP9wk6D/cJOg/3CToP9wk6D/lZOK/5WTiv+Vk4r/lZOK/5WTiv+4sJz/uLCc/7iwnP/snIP/7JyD/+ycg//snIP/7JyD/+ycg//snIP/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/TrS7/060u/9wk6D/hqjC/4aowv+GqML/hqjC/4aowv+4sJz/uLCc/7iwnP+4sJz/uLCc/7iwnP/snIP/7JyD/+ycg//snIP/7JyD/+ycg/8ynar/Mp2q/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/hqjC/4aowv+fusD/uLCc/7iwnP+4sJz/uLCc/7iwnP+4sJz/uLCc/7iwnP/snIP/7JyD/+ycg//snIP/7JyD/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/+fusD/n7rA/5+6wP+4sJz/uLCc/7iwnP+4sJz/uLCc/7iwnP+4sJz/uLCc/7iwnP/Zzrj/7JyD/+vJkv/ryZL/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/ZsnE/2bJxP9mycT/ZsnE/2bJxP+fusD/n7rA/5+6wP+4sJz/uLCc/7iwnP+4sJz/uLCc/9nOuP/Zzrj/2c64/9nOuP/ryZL/68mS/+vJkv9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/n7rA/5+6wP+4sJz/uLCc/9nOuP/Zzrj/2c64/9nOuP/Zzrj/68mS/+vJkv/ryZL/68mS/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/kdnO/5HZzv+R2c7/kdnO/5HZzv/Zzrj/2c64/9nOuP/Zzrj/2c64/9nOuP/ryZL/68mS/+vJkv/ryZL/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ//TfrP/036z/9N+s//TfrP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/9N+s//TfrP/036z/9N+s/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ//TfrP/036z/9+2r//ftq//37av/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ//ftq//37av/9+2r//ftq//37av/9+2r//ftq/+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ//ftq//37av/9+2r//ftq//37av/9+2r///yi///8ov///KL/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v/T2JD/09iQ/9PYkP/T2JD///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov///KL///yi///8ov/JS9R/yUvUf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/2UQy/9lEMv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/ZRDL/2UQy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/9lEMv/ZRDL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/2UQy//FaOf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/ZRDL/8Vo5/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/9lEMv/xWjn/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/2UQy//FaOf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/xWjn/8Vo5/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9lQVz/ZUFc/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx//FaOf/xWjn/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/8Vo5//FaOf8wSnL/MEpy/zBKcv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/xWjn/8Vo5/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/8Vo5//FaOf/xWjn/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/2WIq/+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/xWjn/8Vo5//FaOf9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/2WIq/9liKv/ZYir/2WIq/+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx//FaOf/snIP/7JyD/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/snIP/7JyD/+ycg//snIP/GXmL/xl5i/8ZeYv/GXmL/xl5i/8ZeYv/GXmL/yCIl/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/snIP/7JyD/+ycg//snIP/7JyD/+ycg/8giJf/IIiX/yCIl/8giJf/IIiX/yCIl/8giJf/IIiX/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/5WTiv+Vk4r/lZOK/5WTiv+Vk4r/7JyD/+ycg//snIP/7JyD/+ycg//snIP/7JyD/yCIl/8giJf/IIiX/yCIl/8giJf/IIiX/yCIl/8giJf/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9wk6D/cJOg/3CToP+Vk4r/lZOK/5WTiv+Vk4r/lZOK/5WTiv/snIP/7JyD/+ycg//snIP/7JyD/+ycg//snIP/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv9wk6D/cJOg/3CToP9wk6D/cJOg/3CToP9wk6D/lZOK/5WTiv+Vk4r/lZOK/5WTiv+Vk4r/uLCc/+ycg//snIP/7JyD/+ycg//snIP/7JyD/+ycg/8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv9wk6D/cJOg/3CToP9wk6D/hqjC/4aowv+GqML/hqjC/4aowv+GqML/uLCc/7iwnP+4sJz/uLCc/+ycg//snIP/7JyD/+ycg//snIP/7JyD/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/060u/9OtLv/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/7iwnP+4sJz/uLCc/7iwnP+4sJz/7JyD/+ycg//snIP/7JyD/+ycg//snIP/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/hqjC/4aowv+GqML/hqjC/5+6wP+fusD/uLCc/7iwnP+4sJz/uLCc/7iwnP+4sJz/7JyD/+ycg//snIP/7JyD/+ycg/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/n7rA/5+6wP+fusD/n7rA/5+6wP+4sJz/uLCc/7iwnP+4sJz/uLCc/7iwnP/Zzrj/2c64/9nOuP/Zzrj/68mS/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/2bJxP9mycT/ZsnE/2bJxP9mycT/n7rA/5+6wP+fusD/n7rA/5+6wP+4sJz/uLCc/7iwnP/Zzrj/2c64/9nOuP/Zzrj/2c64/9nOuP/ryZL/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/5+6wP+fusD/n7rA/7iwnP/Zzrj/2c64/9nOuP/Zzrj/2c64/9nOuP/Zzrj/68mS/+vJkv9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/5HZzv+R2c7/kdnO/5HZzv+R2c7/2c64/9nOuP/Zzrj/2c64/9nOuP/Zzrj/2c64/9nOuP/ryZL/9N+s/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv/T2JD/09iQ/9nOuP/Zzrj/2c64/9nOuP/036z/9N+s//TfrP/036z/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/09iQ/9PYkP/T2JD/09iQ/9PYkP/T2JD/9N+s//TfrP/036z/9N+s//TfrP+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/9PYkP/T2JD/09iQ/9PYkP/T2JD/09iQ//TfrP/036z/9N+s//TfrP/37av/9+2r/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/7Tq3v/T2JD/09iQ/9PYkP/T2JD/09iQ/9PYkP/37av/9+2r//ftq//37av/9+2r//ftq//37av/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v/T2JD/09iQ/9PYkP/37av/9+2r//ftq//37av/9+2r//ftq//37av/9+2r//ftq/+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v/37av/9+2r//ftq//37av///KL///yi///8ov///KL///yi///8ov///KL/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/ZRDL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/9lEMv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/8Vo5/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/xWjn/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx//FaOf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/8Vo5/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/xWjn/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/RGeO/0Rnjv9EZ47/ZUFc/2VBXP9lQVz/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx//FaOf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/8Vo5/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx//FaOf/xWjn/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/8Vo5//FaOf9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/xWjn/8Vo5/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9liKv/ZYir/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx//FaOf/xWjn/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9liKv/ZYir/2WIq/9liKv/ZYir/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/snIP/7JyD/+ycg/9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/7JyD/+ycg//snIP/7JyD/xl5i/8ZeYv/GXmL/xl5i/8ZeYv/GXmL/yCIl/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/+ycg//snIP/7JyD/+ycg//snIP/IIiX/yCIl/8giJf/IIiX/yCIl/8giJf/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/+Vk4r/lZOK/5WTiv+Vk4r/lZOK/+ycg//snIP/7JyD/+ycg//snIP/7JyD/+ycg/8giJf/IIiX/yCIl/8giJf/IIiX/yCIl/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9wk6D/cJOg/5WTiv+Vk4r/lZOK/5WTiv+Vk4r/7JyD/+ycg//snIP/7JyD/+ycg//snIP/7JyD/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv9liKv/ZYir/3CToP9wk6D/cJOg/3CToP9wk6D/cJOg/4aowv+GqML/hqjC/4aowv+GqML/hqjC/7iwnP/snIP/7JyD/+ycg//snIP/7JyD/+ycg//snIP/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/cJOg/3CToP9wk6D/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+4sJz/uLCc/7iwnP/snIP/7JyD/+ycg//snIP/7JyD/+ycg/8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv9OtLv/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/uLCc/7iwnP+4sJz/uLCc/+ycg//snIP/7JyD/+ycg//snIP/7JyD/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/4aowv+GqML/hqjC/4aowv+fusD/n7rA/5+6wP+4sJz/uLCc/7iwnP+4sJz/uLCc/+ycg//snIP/7JyD/+ycg//snIP/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/5+6wP+fusD/n7rA/5+6wP+fusD/n7rA/5+6wP+4sJz/uLCc/7iwnP+4sJz/2c64/9nOuP/Zzrj/2c64/9nOuP9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9mycT/ZsnE/2bJxP9mycT/ZsnE/5+6wP+fusD/n7rA/5+6wP+fusD/n7rA/7iwnP+4sJz/2c64/9nOuP/Zzrj/2c64/9nOuP/Zzrj/2c64/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/5+6wP+fusD/n7rA/5+6wP+fusD/2c64/9nOuP/Zzrj/2c64/9nOuP/Zzrj/2c64/9nOuP/Zzrj/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP+R2c7/kdnO/5HZzv+R2c7/kdnO/9nOuP/Zzrj/2c64/9nOuP/Zzrj/2c64/9nOuP/Zzrj/2c64//TfrP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/9nOuP/Zzrj/2c64/9nOuP/Zzrj/2c64//TfrP/036z/9N+s/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv/T2JD/09iQ/9PYkP/T2JD/9N+s//TfrP/036z/9N+s//TfrP/036z/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+06t7/tOre/7Tq3v/T2JD/09iQ/9PYkP/036z/9N+s//TfrP/036z/9N+s//TfrP+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v/T2JD/9+2r//ftq//37av/9+2r//ftq//37av/9+2r/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/9+2r//ftq//37av/9+2r//ftq//37av/9+2r//ftq//37av/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre//ftq//37av/9+2r//ftq//37av/9+2r//ftq//37av/9+2r//ftq/8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/8Vo5/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/xWjn/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx//FaOf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/RGeO/0Rnjv9lQVz/ZUFc/2VBXP9lQVz/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/8Vo5/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/xWjn/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx//FaOf8wSnL/MEpy/zBKcv8wSnL/MEpy/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/8Vo5/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx//FaOf/xWjn/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9liKv/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/8Vo5//FaOf9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/ZYir/2WIq/9liKv/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/xWjn/8Vo5/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/7JyD/+ycg//snIP/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/+ycg//snIP/7JyD/+ycg/8ZeYv/GXmL/xl5i/8giJf/IIiX/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/rGJx/6xicf+sYnH/rGJx/6xicf/snIP/7JyD/+ycg//snIP/7JyD/yCIl/8giJf/IIiX/yCIl/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/4aowv+GqML/hqjC/4aowv/snIP/7JyD/+ycg//snIP/7JyD/+ycg//snIP/IIiX/yCIl/8giJf/IIiX/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/4aowv+GqML/hqjC/4aowv+GqML/hqjC/+ycg//snIP/7JyD/+ycg//snIP/7JyD/+ycg/8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9wk6D/cJOg/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/7JyD/+ycg//snIP/7JyD/+ycg//snIP/7JyD/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/3CToP9wk6D/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/7iwnP+4sJz/7JyD/+ycg//snIP/7JyD/+ycg//snIP/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv9OtLv/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/5+6wP+4sJz/uLCc/7iwnP+4sJz/7JyD/+ycg//snIP/7JyD/+ycg/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/4aowv+GqML/hqjC/4aowv+GqML/hqjC/5+6wP+fusD/n7rA/5+6wP+4sJz/uLCc/7iwnP/snIP/7JyD/+ycg//snIP/7JyD/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/4aowv+fusD/n7rA/5+6wP+fusD/n7rA/5+6wP+fusD/n7rA/7iwnP+4sJz/uLCc/9nOuP/Zzrj/2c64/9nOuP/Zzrj/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/2bJxP9mycT/ZsnE/5+6wP+fusD/n7rA/5+6wP+fusD/n7rA/5+6wP+fusD/q8rb/9nOuP/Zzrj/2c64/9nOuP/Zzrj/2c64/9nOuP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP+fusD/n7rA/5+6wP+fusD/q8rb/6vK2//Zzrj/2c64/9nOuP/Zzrj/2c64/9nOuP/Zzrj/2c64/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/2c64/9nOuP/Zzrj/2c64/9nOuP/Zzrj/2c64/9nOuP/Zzrj/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv/Zzrj/2c64/9nOuP/Zzrj/2c64/9nOuP/036z/9N+s//TfrP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/tOre/7Tq3v/I2tr/2c64/9nOuP/036z/9N+s//TfrP/036z/9N+s/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/9N+s//TfrP/036z/9N+s//TfrP/036z/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre//ftq//37av/9+2r//ftq//37av/9+2r//ftq/+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v/37av/9+2r//ftq//37av/9+2r//ftq//37av/9+2r/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/9+2r//ftq//37av/9+2r//ftq//37av/9+2r//ftq//37av/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/2VBXP9lQVz/ZUFc/2VBXP9lQVz/ZUFc/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/2VBXP9lQVz/ZUFc/2VBXP9lQVz/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9EZ47/RGeO/2VBXP9lQVz/ZUFc/2VBXP+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/8Vo5/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/xWjn/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx//FaOf9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/8Vo5/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/ZYir/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/xWjn/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/ZYir/2WIq/9liKv/ZYir/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/7JyD/+ycg/9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/+ycg//snIP/7JyD/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/snIP/7JyD/+ycg//snIP/IIiX/yCIl/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/6xicf+sYnH/rGJx/6xicf+sYnH/7JyD/+ycg//snIP/7JyD/+ycg/8giJf/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/+GqML/hqjC/4aowv+GqML/hqjC/+ycg//snIP/7JyD/+ycg//snIP/7JyD/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/7JyD/+ycg//snIP/7JyD/+ycg//snIP/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv/snIP/7JyD/+ycg//snIP/7JyD/+ycg/8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv9wk6D/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/uLCc/+ycg//snIP/7JyD/+ycg//snIP/7JyD/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv9OtLv/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/n7rA/5+6wP+4sJz/uLCc/+ycg//snIP/7JyD/+ycg//snIP/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+fusD/n7rA/5+6wP+fusD/n7rA/7iwnP+4sJz/7JyD/+ycg//snIP/7JyD/+ycg/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/+GqML/hqjC/5+6wP+fusD/n7rA/5+6wP+fusD/n7rA/5+6wP+fusD/q8rb/6vK2//Zzrj/2c64/9nOuP/Zzrj/2c64/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9mycT/ZsnE/2bJxP+fusD/n7rA/5+6wP+fusD/n7rA/5+6wP+fusD/q8rb/6vK2/+rytv/2c64/9nOuP/Zzrj/2c64/9nOuP/Zzrj/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP+fusD/n7rA/5+6wP+fusD/q8rb/6vK2/+rytv/q8rb/9nOuP/Zzrj/2c64/9nOuP/Zzrj/2c64/9nOuP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/5HZzv+R2c7/kdnO/5HZzv+rytv/q8rb/9nOuP/Zzrj/2c64/9nOuP/Zzrj/2c64/9nOuP/Zzrj/2c64/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv/I2tr/yNra/8ja2v/Zzrj/2c64/9nOuP/Zzrj/2c64//TfrP/036z/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/7Tq3v+06t7/yNra/8ja2v/I2tr/2c64//TfrP/036z/9N+s//nt1/+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre//TfrP/036z/9N+s//nt1//57df/+e3X/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/9+2r//ftq//37av/+e3X//nt1//57df/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre//ftq//37av/9+2r//ftq//37av/9+2r//ftq/+R2c7/kdnO/5HZzv+R2c7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v/37av/9+2r//ftq//37av/9+2r//ftq//37av/9+2r/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/ZUFc/2VBXP9lQVz/ZUFc/2VBXP9lQVz/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9lQVz/ZUFc/2VBXP9lQVz/ZUFc/2VBXP+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/2VBXP9lQVz/ZUFc/2VBXP9lQVz/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/RGeO/2VBXP9lQVz/ZUFc/2VBXP+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/0Rnjv9EZ47/RGeO/0Rnjv9lQVz/ZUFc/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf8wSnL/MEpy/zBKcv8wSnL/MEpy/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/xWjn/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx//FaOf9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/ZYir/2WIq/9liKv/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/8Vo5/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/+ycg//snIP/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/snIP/7JyD/+ycg/9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/7JyD/+ycg//snIP/7JyD/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/+GqML/hqjC/6xicf+sYnH/rGJx/+ycg//snIP/7JyD/+ycg//snIP/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/hqjC/4aowv+GqML/hqjC/4aowv/snIP/7JyD/+ycg//snIP/7JyD/+ycg/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/+ycg//snIP/7JyD/+ycg//snIP/7JyD/zKdqv8ynar/Mp2q/zKdqv8ynar/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/7JyD/+ycg//snIP/7JyD/+ycg//snIP/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/5+6wP/snIP/7JyD/+ycg//snIP/7JyD/+ycg/8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/5+6wP+fusD/n7rA/7iwnP/snIP/7JyD/+ycg//snIP/7JyD/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/5+6wP+fusD/n7rA/5+6wP+fusD/n7rA/6vK2//snIP/7JyD/+ycg//snIP/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/+GqML/hqjC/4aowv+fusD/n7rA/5+6wP+fusD/n7rA/5+6wP+fusD/n7rA/6vK2/+rytv/2c64/9nOuP/Zzrj/2c64/9nOuP9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/ZsnE/2bJxP+fusD/n7rA/5+6wP+fusD/n7rA/5+6wP+fusD/q8rb/6vK2/+rytv/q8rb/6vK2//Zzrj/2c64/9nOuP/Zzrj/2c64/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/n7rA/5+6wP+rytv/q8rb/6vK2/+rytv/q8rb/6vK2//Zzrj/2c64/9nOuP/Zzrj/2c64/9nOuP/Zzrj/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP+R2c7/kdnO/6vK2/+rytv/q8rb/6vK2/+rytv/yNra/8ja2v/Zzrj/2c64/9nOuP/Zzrj/2c64/9nOuP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/yNra/8ja2v/I2tr/yNra/8ja2v/I2tr/2c64/9nOuP/c5+j/+e3X/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+06t7/yNra/8ja2v/I2tr/yNra/9zn6P/c5+j/3Ofo//nt1//57df/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v/c5+j/3Ofo//nt1//57df/+e3X//nt1/+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/9zn6P/57df/+e3X//nt1//57df/+e3X/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/5vzy//nt1//57df/+e3X//nt1//57df/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/5vzy/+b88v/m/PL/5vzy/+b88v/37av/9+2r///98v8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/0Rnjv9EZ47/ZUFc/2VBXP9lQVz/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/RGeO/0Rnjv9EZ47/ZUFc/2VBXP+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9EZ47/RGeO/0Rnjv9lQVz/ZUFc/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9lQVz/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/ZYir/2WIq/+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/2WIq/9liKv/ZYir/2WIq/+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/+ycg/9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/snIP/7JyD/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/7JyD/+ycg//snIP/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/+ycg//snIP/7JyD/+ycg/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/hqjC/4aowv+GqML/hqjC/4aowv/snIP/7JyD/+ycg//snIP/7JyD/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/+ycg//snIP/7JyD/+ycg//snIP/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/7JyD/+ycg//snIP/7JyD/+ycg/8ynar/Mp2q/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/+ycg//snIP/7JyD/+ycg//snIP/7JyD/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv9liKv/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/n7rA/+ycg//snIP/7JyD/+ycg//snIP/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+fusD/n7rA/5+6wP+fusD/7JyD/+ycg//snIP/7JyD/+ycg/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+fusD/n7rA/5+6wP+fusD/n7rA/6vK2/+rytv/q8rb/+ycg//snIP/7JyD/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/+GqML/hqjC/4aowv+GqML/hqjC/5+6wP+fusD/n7rA/5+6wP+fusD/q8rb/6vK2/+rytv/q8rb/6vK2//Zzrj/2c64/9nOuP/Zzrj/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/2bJxP9mycT/n7rA/5+6wP+fusD/n7rA/5+6wP+fusD/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/2c64/9nOuP/Zzrj/2c64/9nOuP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/5+6wP+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/9nOuP/Zzrj/2c64/9nOuP/Zzrj/2c64/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP+R2c7/kdnO/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/8ja2v/I2tr/yNra/8ja2v/Zzrj/2c64/9nOuP/Zzrj/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/8ja2v/I2tr/yNra/8ja2v/I2tr/yNra/8ja2v/c5+j/3Ofo//nt1/9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+06t7/yNra/8ja2v/I2tr/yNra/8ja2v/c5+j/3Ofo/9zn6P/57df/+e3X/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/3Ofo/9zn6P/c5+j/+e3X//nt1//57df/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v/c5+j/+e3X//nt1//57df/+e3X//nt1/+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/5vzy/+b88v/m/PL/+e3X//nt1//57df/+e3X/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/+b88v/m/PL/5vzy/+b88v/m/PL/5vzy///98v///fL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf8wSnL/MEpy/zBKcv8wSnL/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/ZYir/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/2WIq/9liKv/ZYir/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/snIP/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/7JyD/+ycg/9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/+ycg//snIP/7JyD/0Rnjv9EZ47/RGeO/0Rnjv9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/rGJx/6xicf+sYnH/rGJx/6xicf/snIP/7JyD/+ycg//snIP/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/4aowv+GqML/hqjC/4aowv+GqML/7JyD/+ycg//snIP/7JyD/+ycg/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv/snIP/7JyD/+ycg//snIP/7JyD/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/+ycg//snIP/7JyD/+ycg//snIP/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/7JyD/+ycg//snIP/7JyD/+ycg/8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv9liKv/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/5+6wP/snIP/7JyD/+ycg//snIP/7JyD/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/5+6wP+fusD/q8rb/6vK2//snIP/7JyD/+ycg//snIP/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/n7rA/5+6wP+fusD/n7rA/6vK2/+rytv/q8rb/6vK2/+rytv/2c64/+ycg/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/+GqML/hqjC/4aowv+GqML/hqjC/4aowv+fusD/n7rA/5+6wP+fusD/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/9nOuP/Zzrj/2c64/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9mycT/n7rA/5+6wP+fusD/n7rA/5+6wP+fusD/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2//Zzrj/2c64/9nOuP/Zzrj/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/yNra/8ja2v/Zzrj/2c64/9nOuP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2//I2tr/yNra/8ja2v/I2tr/yNra/8ja2v/c5+j/3Ofo/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/q8rb/6vK2//I2tr/yNra/8ja2v/I2tr/yNra/8ja2v/I2tr/3Ofo/9zn6P/c5+j/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/yNra/8ja2v/I2tr/yNra/8ja2v/I2tr/3Ofo/9zn6P/c5+j/3Ofo//nt1/+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/3Ofo/9zn6P/c5+j/3Ofo/9zn6P/57df/+e3X/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v/c5+j/3Ofo/9zn6P/57df/+e3X//nt1//57df/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/+b88v/m/PL/5vzy/+b88v/57df/+e3X///98v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v/m/PL/5vzy/+b88v/m/PL/5vzy/+b88v///fL///3y/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/zBKcv8wSnL/MEpy/zBKcv8wSnL/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/ZYir/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/ZYir/2WIq/9liKv/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/2WIq/9liKv/ZYir/2WIq/9liKv/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/7JyD/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/+ycg//snIP/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/snIP/7JyD/+ycg/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/4aowv+GqML/hqjC/4aowv+sYnH/7JyD/+ycg//snIP/7JyD/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/+GqML/hqjC/4aowv+GqML/hqjC/4aowv/snIP/7JyD/+ycg//snIP/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/+ycg//snIP/7JyD/+ycg/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/7JyD/+ycg//snIP/7JyD/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/+ycg//snIP/7JyD/+ycg//snIP/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv9liKv/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+fusD/q8rb/+ycg//snIP/7JyD/+ycg/8ynar/Mp2q/zKdqv8ynar/Mp2q/zKdqv8ynar/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+fusD/q8rb/6vK2/+rytv/q8rb/+ycg//snIP/7JyD/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+fusD/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/9nOuP/Zzrj/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/5+6wP+fusD/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/2c64/9nOuP9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/hqjC/4aowv+fusD/n7rA/5+6wP+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/8ja2v/Zzrj/2c64/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/8ja2v/I2tr/yNra/8ja2v/c5+j/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/8ja2v/I2tr/yNra/8ja2v/I2tr/3Ofo/9zn6P9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/kdnO/5HZzv+R2c7/kdnO/5HZzv+rytv/q8rb/6vK2/+rytv/yNra/8ja2v/I2tr/yNra/8ja2v/I2tr/3Ofo/9zn6P/c5+j/3Ofo/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/yNra/8ja2v/I2tr/yNra/8ja2v/I2tr/3Ofo/9zn6P/c5+j/3Ofo/9zn6P/57df/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/9zn6P/c5+j/3Ofo/9zn6P/c5+j/+e3X//nt1/+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/3Ofo/9zn6P/c5+j/3Ofo//nt1//57df/+e3X/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v/m/PL/5vzy/+b88v/m/PL/5vzy///98v///fL/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v/m/PL/5vzy/+b88v/m/PL/5vzy/+b88v/m/PL///3y///98v8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/MEpy/zBKcv8wSnL/MEpy/zBKcv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9liKv/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/ZYir/2WIq/+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/2WIq/9liKv/ZYir/2WIq/+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/+ycg/9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/snIP/7JyD/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/6xicf+sYnH/rGJx/6xicf+sYnH/7JyD/+ycg//snIP/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/+GqML/hqjC/4aowv+GqML/hqjC/+ycg//snIP/7JyD/+ycg/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/7JyD/+ycg//snIP/7JyD/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv/snIP/7JyD/+ycg//snIP/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/+ycg//snIP/7JyD/+ycg/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/7JyD/+ycg//snIP/7JyD/zKdqv8ynar/Mp2q/zKdqv8ynar/Mp2q/2WIq/9liKv/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/q8rb/6vK2/+rytv/7JyD/+ycg//snIP/Mp2q/zKdqv8ynar/Mp2q/zKdqv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/+ycg/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/2c64/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+fusD/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/8ja2v/Zzrj/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/hqjC/4aowv+GqML/n7rA/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2//I2tr/yNra/8ja2v9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2//I2tr/yNra/8ja2v/I2tr/3Ofo/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2//I2tr/yNra/8ja2v/I2tr/3Ofo/9zn6P/c5+j/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/kdnO/5HZzv+R2c7/kdnO/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2//I2tr/yNra/8ja2v/I2tr/yNra/9zn6P/c5+j/3Ofo/9zn6P9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/8ja2v/I2tr/yNra/8ja2v/I2tr/yNra/9zn6P/c5+j/3Ofo/9zn6P/c5+j/3Ofo/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/9zn6P/c5+j/3Ofo/9zn6P/c5+j/3Ofo/9zn6P/57df/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/3Ofo/9zn6P/c5+j/3Ofo/9zn6P/57df/+e3X//nt1/+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v/m/PL/5vzy/+b88v/m/PL/5vzy/+b88v///fL///3y/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/5vzy/+b88v/m/PL/5vzy/+b88v/m/PL/5vzy///98v///fL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/zBKcv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/MEpy/zBKcv8wSnL/MEpy/zBKcv8wSnL/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf8wSnL/MEpy/zBKcv8wSnL/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/2WIq/+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9liKv/ZYir/2WIq/+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/ZYir/2WIq/9liKv/ZYir/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf/snIP/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/7JyD/+ycg/9EZ47/RGeO/0Rnjv9EZ47/RGeO/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/+GqML/hqjC/6xicf+sYnH/rGJx/+ycg//snIP/7JyD/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/hqjC/4aowv+GqML/hqjC/4aowv+GqML/7JyD/+ycg//snIP/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv/snIP/7JyD/+ycg/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/+ycg//snIP/7JyD/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv/snIP/7JyD/+ycg//snIP/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/6vK2//snIP/7JyD/+ycg/8ynar/Mp2q/zKdqv8ynar/Mp2q/2WIq/9liKv/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/6vK2/+rytv/q8rb/6vK2//snIP/7JyD/zKdqv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/yNra/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/hqjC/4aowv+GqML/hqjC/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/yNra/8ja2v/I2tr/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/yNra/8ja2v/I2tr/yNra/9zn6P9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/yNra/8ja2v/I2tr/yNra/9zn6P/c5+j/3Ofo/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/5HZzv+R2c7/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/yNra/8ja2v/I2tr/yNra/9zn6P/c5+j/3Ofo/9zn6P/c5+j/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/6vK2//I2tr/yNra/8ja2v/I2tr/yNra/8ja2v/c5+j/3Ofo/9zn6P/c5+j/3Ofo/9zn6P+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v/c5+j/3Ofo/9zn6P/c5+j/3Ofo/9zn6P/c5+j/+e3X/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/9zn6P/c5+j/3Ofo/9zn6P/c5+j/3Ofo//nt1////fL/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/5vzy/+b88v/m/PL/5vzy/+b88v/m/PL///3y///98v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/5vzy/+b88v/m/PL/5vzy/+b88v/m/PL/5vzy/+b88v///fL///3y/zBKcv8wSnL/MEpy/zBKcv8wSnL/MEpy/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/MEpy/zBKcv8wSnL/MEpy/zBKcv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf8wSnL/MEpy/zBKcv8wSnL/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9liKv/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/ZYir/2WIq/+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/2WIq/9liKv/ZYir/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/ZYir/2WIq/9liKv/ZYir/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/2WIq/9liKv/ZYir/2WIq/9liKv/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/+sYnH/rGJx/6xicf+sYnH/rGJx/6xicf+sYnH/7JyD/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/0Rnjv9EZ47/RGeO/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/6xicf+sYnH/rGJx/6xicf+sYnH/rGJx/+ycg//snIP/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/hqjC/4aowv+GqML/hqjC/4aowv/snIP/7JyD/+ycg/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/+ycg//snIP/7JyD/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/7JyD/+ycg//snIP/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv/snIP/7JyD/+ycg/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/+ycg//snIP/7JyD/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/2WIq/9liKv/ZYir/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/6vK2/+rytv/q8rb/+ycg//snIP/Mp2q/zKdqv9liKv/ZYir/2WIq/9liKv/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/060u/9OtLv/TrS7/060u/+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/4aowv+GqML/hqjC/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/8ja2v9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/TrS7/060u/9OtLv/hqjC/4aowv+GqML/hqjC/4aowv+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/8ja2v/I2tr/yNra/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2//I2tr/yNra/9zn6P/c5+j/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2//I2tr/yNra/8ja2v/c5+j/3Ofo/9zn6P9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP9mycT/ZsnE/2bJxP+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/6vK2/+rytv/q8rb/8ja2v/I2tr/yNra/8ja2v/c5+j/3Ofo/9zn6P/c5+j/3Ofo/2bJxP9mycT/ZsnE/2bJxP9mycT/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/q8rb/6vK2/+rytv/yNra/8ja2v/I2tr/yNra/8ja2v/c5+j/3Ofo/9zn6P/c5+j/3Ofo/9zn6P/c5+j/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v/c5+j/3Ofo/9zn6P/c5+j/3Ofo/9zn6P/c5+j/3Ofo/9zn6P+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/kdnO/5HZzv+R2c7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/9zn6P/c5+j/3Ofo/9zn6P/c5+j/3Ofo/9zn6P///fL///3y/5HZzv+R2c7/kdnO/5HZzv+R2c7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/+b88v/m/PL/5vzy/+b88v/m/PL/5vzy///98v///fL/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/7Tq3v+06t7/tOre/+b88v/m/PL/5vzy/+b88v/m/PL/5vzy/+b88v/m/PL///3y///98v8='),1024,32,T.RGBAFormat);lut.needsUpdate=true
const fx=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
const post=new T.ShaderMaterial({uniforms:{edgeFade:{value:0},unproject:{value:new T.Matrix4()},map:{value:rt.texture},depth:{value:rt.depthTexture},lut:{value:lut},dither:{value:1},pers:{value:0},raw:{value:0}},vertexShader:`varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`varying vec2 uv0;uniform sampler2D map,depth,lut;uniform float dither,pers,raw;
uniform mat4 unproject;uniform float edgeFade;float Z(ivec2 p){float d=texelFetch(depth,p,0).x;return mix(d*720.,46.5/(310.-309.85*d),pers);}
void main(){
ivec2 n=textureSize(map,0);ivec2 p=ivec2(vec2(n)*uv0);vec4 c=texelFetch(map,p,0);float z=Z(p);
if(c.a<.01)discard;
vec4 wp=unproject*vec4(uv0*2.-1.,texelFetch(depth,p,0).x*2.-1.,1.);vec2 rim=abs(wp.xz/wp.w)/vec2(236.,226.);
c.a*=1.-edgeFade*smoothstep(.78,1.,max(rim.x,rim.y));
if(raw>.5){gl_FragColor=vec4(pow(c.rgb,vec3(.4545))*c.a,c.a);return;}
float edge=max(max(z-Z(p+ivec2(0,1)),z-Z(p+ivec2(1,0))),max(z-Z(p-ivec2(0,1)),z-Z(p-ivec2(1,0))));
vec3 col=pow(c.rgb,vec3(.4545));col*=1.-.31*smoothstep(.55,1.4,edge);
int j=(p.x%4)+4*(p.y%4);float pat[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
vec3 v=floor(clamp(col+dither*(pat[j]-7.5)/410.,0.,1.)*31.+.5);
gl_FragColor=vec4(texelFetch(lut,ivec2(int(v.r+32.*v.g),int(v.b)),0).rgb*c.a,c.a);
}`})
fx.add(new T.Mesh(new T.PlaneGeometry(2,2),post))
const cube=new T.BoxGeometry(),mat=new T.MeshStandardMaterial({roughness:.88}),bright=new T.MeshBasicMaterial()
// The drowned parish around the harbour
const {createSlackWaterCoast}=await import('./slack-water-coast.js'),{settle}=await import('../shared/season.js'),parish=createSlackWaterCoast({T,scene,mat,lit:bright}),parishSnow=settle(T,parish.land,mat)
scene.add(parish.land,parish.wildlife);let parishTime=0,wasLifting=0
function shoreline(){
 const wide=coast.visible,b=S.ships[1],dt=Math.max(0,S.t-parishTime);parishTime=S.t;coast.visible=false
 parishSnow(Math.max(S.w===8?.92:0,S.season===3?.62:0),dt)
 parish.update({t:S.t,dt,dayT:S.m*60,dark:1-daylight,dusk:0,season:S.season,snow:S.snow,rain:S.rain,fog:S.fog,thunder:S.w===6,wx:S.wind*cos(S.windAngle),wz:S.wind*sin(S.windAngle),water:sea,tide:Math.sign(S.current),boats:S.ships.map(v=>({x:v.x,z:v.z,moving:v.v>.1,kind:v.i})),trawler:b.st==='Inbound'?b:null,seal:!!S.events[2],light:0,extended:wide,still:P.reduced,horn:S.lift>0&&!wasLifting});wasLifting=S.lift
}
function batch(n,m=mat){
 let mesh=new T.InstancedMesh(cube,m,n);mesh.count=0;mesh.frustumCulled=false;mesh.castShadow=m===mat;mesh.receiveShadow=m===mat;scene.add(mesh);return mesh
}
const solid=batch(30000),coast=batch(12000),live=batch(18000),lit=batch(5000,bright),surf=batch(5000,new T.MeshBasicMaterial({transparent:true,opacity:.62,depthWrite:false})),cloud=batch(3000,new T.MeshBasicMaterial({transparent:true,opacity:.22,depthWrite:false}))
let target=solid,base=new M(),m=new M(),q=new T.Quaternion(),rot=new T.Euler(),pos=new V(),scale=new V(),colors={},seed=92891
function rnd(){return(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}
function col(c){return typeof c=='number'?(colors[c]??=rgb(c)):c}
function transform(x,y,z,a=0,b=0,c=0){return m.makeRotationFromEuler(rot.set(b,-a,c,'YXZ')).setPosition(x,y,z)}
function group(x,y,z,a,fn,b=0,c=0){let prev=base;base=base.clone().multiply(transform(x,y,z,a,b,c));fn();base=prev}
function box(x,y,z,w,h,l,c,a=0,b=0,r=0,g=target){
 if(w<=0||h<=0||l<=0)return
 if(!a&&!b&&!r)m.makeScale(w,h,l).setPosition(x,y,z)
 else transform(x,y,z,a,b,r).scale(scale.set(w,h,l))
 m.premultiply(base);g.setMatrixAt(g.count,m);g.setColorAt(g.count++,col(c))
}
function glow(x,y,z,w,h,l,c){box(x,y,z,w,h,l,c,0,0,0,lit)}
function line(x,y,z,X,Y,Z,d,c,g=target){
 let dx=X-x,dy=Y-y,dz=Z-z
 box((x+X)/2,(y+Y)/2,(z+Z)/2,hypot(dx,dy,dz)+d*.25,d,d,c,atan2(dz,dx),0,atan2(dy,hypot(dx,dz)),g)
}
function flush(g){g.instanceMatrix.needsUpdate=true;if(g.instanceColor)g.instanceColor.needsUpdate=true}
const navy=0x183446,ink=0x142639,black=0x242734,red=0xd93425,rust=0x95332b,sunflower=0xffb31f,orange=0xfe6b24,cream=0xffefd0,white=0xfffcf1,slate=0x536471,metal=0xacc2c5,teal=0x147879,glass=0x315a70,wood=0x966245,oak=0xc88c53,road=0x61666b,stone=0xbcad98,grass=0x84a24b
const stones=[0x746f6b,0x968d80,0xb2a495,0x897e72,0xa19584,0x817f78],trees=[0x28583d,0x3a743f,0x548d42,0x759e45],cobs=[0xd7c39f,0xcbb997,0xdac9aa,0xbca88b]
const choice=a=>pick(a,rnd())
function rock(x,y,z,k){box(x,y,z,k*1.2,k*.9,k,choice(stones),rnd()*.9,.08,rnd()*.28)}
function pine(x,y,z,k){
 box(x,y+k*.86,z,.28*k,1.7*k,.29*k,wood)
 for(let i=0;i<4;i++){let d=(1.94-i*.38)*k;box(x+i*.11*k,y+k*(1.18+i*.57),z,d,.88*k,d,trees[i],.24+i*.58)}
}
function rail(x,y,z,n,a=0){
 group(x,y,z,a,()=>{for(let i=0;i<=n;i+=1.5)box(i,y*.0+.52,0,.12,1.04,.12,navy)
 for(let i of [.45,1])box(n/2,i,0,n,.085,.09,i==1?cream:navy)})
}
function pier(x,z,w,l,y=1.5){
 box(x,(y-3.8)/2,z,w,y+3.8,l,0x625a53)
 box(x,y-.14,z,w+.14,.28,l+.14,stone)
 for(let i=0;i<w-.1;i+=2){
 let X=x-w/2+i+1
 for(let j=0;j<3;j++)box(X,y-.6-.62*j,z+l/2,1.97,.59,.2,choice(stones))
 box(X,-.78,z+l/2,2,1.05,.29,0x385550)
 box(X,y-.05,z+l/2,1.96,.22,.48,choice(cobs))
 if(i%4==0){box(X,y-1.05,z+l/2+.21,.42,2.7,.4,wood);box(X,y+.16,z+l/2+.21,.47,.26,.42,black)}
 }
}
function cabin(x,y,z,w,l,h,c,roof){
 group(x,y,z,0,()=>{
 box(0,h/2,0,w,h,l,c)
 for(let i=0;i<6;i++)box(0,h+.22*i,0,w+.1,.23,l*(1-i/6),c)
 for(let s of [-1,1]){
 box(0,h+.62,s*l*.27,w+.7,.28,l*.63,roof,0,s*.46)
 for(let i=-w/2;i<=w/2;i+=1.1)box(i,h+.77,s*l*.27,.075,.09,l*.62,slate,0,s*.46)
 for(let i=-w/2+1;i<w/2;i+=2){
 box(i,h*.54,s*(l/2+.05),1.35,h*.49,.14,navy)
 box(i,h*.54,s*(l/2+.15),.12,h*.5,.1,cream)
 box(i,h*.55,s*(l/2+.15),1.4,.09,.1,cream)}
 }
 box(-w*.31,h+1.4,0,.66,2,.66,rust);box(-w*.31,h+2.4,0,.81,.17,.81,stone)
 })
}
function pot(x,y,z){
 box(x,y+.33,z,.96,.65,.75,wood)
 for(let j of [-.31,.31])box(x+j,y+.34,z,.09,.7,.8,navy)
 box(x,y+.36,z+.39,.95,.07,.04,oak)
}
function lamp(x,z){box(x,3.38,z,.13,3.9,.13,navy);box(x,5.4,z,.48,.65,.48,cream);box(x,5.8,z,.64,.16,.64,navy)}
const lamps=[[-37,-10],[-21,-10],[-10,-10],[.5,-10],[9,-10],[17,-8],[24,-7],[29,-10],[36,-10],[16,20],[26,20],[-24,19]]
function build(){
 seed=724;target=solid;solid.count=coast.count=0
 // sandstone and deep-water section
 for(let i=0;i<6;i++){let z=20+i+.5,x=34+sqrt(36-(i+.5)**2)
 for(let s of [-1,1]){box(0,-3.2,s*z,x*2,2.5,1.01,0x14526a);box(0,-4.4,s*z,x*2-.3,.55,1.01,navy)}}
 box(0,-3.2,0,80,2.5,40,0x115269);box(0,-4.4,0,79.7,.55,40,navy)
 pier(0,-16,78,14);pier(0,-24,72,2);pier(0,-25.3,68,.7)
 for(let i=0;i<950;i++){let x=rnd()*77-38.5,z=-22+rnd()*12;box(x,1.512,z,.4+rnd()*.6,.028,.41,choice(cobs))}
 // paved loop
 for(let z of [-12,-22]){box(-9.5,1.55,z,58,.08,3.2,road);for(let i=-37;i<19;i+=3)box(i,1.61,z,1.25,.035,.12,cream)}
 for(let x of [-37.4,18])box(x,1.56,-17,3,.12,13,road)
 for(let i=0;i<4;i++){let x=[-30,-20,-10,0][i];pier(x,-5.9,1.6,6);for(let j=0;j<9;j++)box(x,1.58,-8.6+j*.67,1.7,.17,.61,j%3==1?wood:oak)}
 // bridgehead and coastal road
 pier(21,-2.5,8,13);pier(25,21,24,6);pier(25,24.7,20,1.5)
 function asphalt(z,l){
 box(21,1.61,z,5,.2,l,road)
 for(let s of [-1,1])box(21+s*2.32,1.72,z,.12,.026,l,white)
 for(let j=.5;j<l;j+=2)box(21,1.73,z-l/2+j,.1,.04,.96,sunflower)}
 asphalt(-10.7,29.4);asphalt(21.7,7.4)
 for(let x of [17.7,24.3]){rail(x,1.5,-8,12,PI/2);rail(x,1.5,18,6,PI/2)}
 for(let i=0;i<8;i++)for(let z of [3.9,18])box(17.5+i,1.56,z,.92,.35,.44,i%2?black:sunflower)
 for(let z of [3,19])for(let x of [18,24]){box(x,.49,z,1.4,3.6,2.1,slate);box(x,2,z,1.56,.88,2.2,metal)}
 cabin(28,1.6,22,4.8,3.7,2.7,cream,red)
 for(let j=0;j<4;j++){pine(31+rnd()*5,1.5,19+rnd()*4,1.1+rnd()*.62);rock(34+rnd()*4,0,17+rnd()*7,1+rnd()*1.6)}
 for(let j=0;j<32;j++)rock(13+rnd()*23,-.38,24+rnd()*1.2,1+rnd())
 // steel lifting gear
 for(let x of [18,24]){
 for(let z of [1.2,3.6])box(x,5.5,z,.53,8.4,.62,rust)
 for(let i=0;i<4;i++)line(x,2+2*i,i%2?1.2:3.6,x,4+2*i,i%2?3.6:1.2,.29,orange)
 box(x,10,2.4,1,.7,3.3,red);box(x,10.5,2.4,.42,.45,.42,cream)
 }
 box(21,9.4,2,6.5,.6,.6,rust);box(21,10,2,6.8,.26,.64,red)
 // Customs market, loading apron and tiled roof
 cabin(-10,1.6,-17.4,16,6,3.9,0xe3bc83,0xb4442d)
 for(let i=0;i<8;i++){
 let x=-17+i*2;box(x,3.47,-14.31,1.87,3.3,.15,glass);box(x,4.92,-14.15,1.84,.14,.12,cream)
 box(x,2.32,-13.88,1.78,.93,.82,wood);box(x,2.86,-13.84,1.76,.26,.84,white)
 for(let j=0;j<3;j++)box(x-.6+j*.51,3.04,-13.81,.34,.13,.55,j==1?0xe78e79:metal,.23)
 for(let j=0;j<2;j++){box(x-.5+j,4.68,-13.67,1,.14,1.5,j?cream:red,0,.23);box(x-.5+j,4.38,-13,1,.32,.12,j?cream:red)}
 }
 box(-10,5.71,-14,7.8,1.53,.25,navy)
 word('FISH MARKET',-10,5.76,-13.82,.157,cream)
 for(let i=0;i<4;i++)box(-16+i*4,6.7,-16.45,2,.19,1.58,glass,0,.46)
 // arched shed
 cabin(-27,1.6,-17.4,11,6.7,4.8,0x447777,navy)
 for(let i=0;i<10;i++)box(-32+i*1.1,4,-13.9,.14,4.8,.22,0x95b2a2)
 box(-26.8,3.76,-13.7,7,4.2,.37,ink)
 for(let i=-3;i<=3;i++)box(-26.8+i,5.8+(3-abs(i))*.23,-13.7,1,.55,.42,ink)
 for(let z of [-14,-10])box(-25,1.64,z,13,.1,.16,navy)
 // rail hoist
 for(let x of [-28,-22]){
 box(x,4.73,-9.6,.45,6.7,.47,sunflower)
 line(x,2,-10,x,8,-7.6,.29,orange)
 box(x,8.2,-8,.54,.61,8,sunflower)
 for(let i=0;i<4;i++)box(x,2+i*.36,-9.6,.46,.18,.51,black)}
 box(-25,8.1,-4.5,6.4,.6,.5,sunflower)
 box(-28,7.6,-6,1.65,1.65,1.9,sunflower);box(-28,7.82,-5.95,1.72,.81,1.92,glass)
 // Harbourmaster
 cabin(5,1.6,-17,9,5.8,3.3,cream,navy)
 for(let [y,w,h,c] of [[5,4.1,7,cream],[8,5.9,.45,navy],[8.5,5.1,.66,cream],[9.56,5.1,1.56,glass],[10.56,5.6,.47,white],[10.93,5.2,.36,red],[11.3,3.9,.4,rust],[11.67,2,.4,red],[13,.14,3,navy]])box(7,y,-17,w,h,w,c)
 for(let i=-2;i<=2;i++){box(7+i,9.5,-14.4,.1,1.6,.16,cream);box(9.61,9.5,-17+i,.15,1.6,.13,cream)}
 rail(4,8.2,-14,6);rail(10,8.2,-20,6,PI/2)
 // kiosk, benches, parking
 cabin(15,1.56,21,3.3,3.3,2.52,0xf6c05d,teal)
 for(let i=0;i<6;i++)box(13.7+i*.53,3.6,22.91,.53,.19,1.2,i%2?teal:white,0,.24)
 for(let z of [19,23.5]){box(17,2.2,z,1.7,.12,.62,oak);for(let x of [16.4,17.6])box(x,1.9,z,.14,.6,.5,navy)}
 box(31,1.57,-17,12,.11,9,road)
 for(let j=0;j<6;j++){box(26+2*j,1.65,-18,.12,.05,5,white);if(j<5&&j!=2)group(27+j*2,1.64,-18,PI/2,()=>car(j))}
 for(let x of [13,32]){box(x,.6,-7,4,.52,6,slate,0,.38);for(let j of [-1,1])box(x+j,.88,-7,.18,.19,6,metal,0,.38)}
 for(let x of [-35,-33]){box(x,2.8,-16,1.4,2.5,1.45,white);box(x,3.25,-16,1.45,.42,1.5,red)}
 for(let x of [-14,-4,6]){box(x,1.92,-9,.19,1,.19,navy);box(x,2.75,-9,1.95,1.08,.18,navy);word('B'+(1+(x+14)/10),x,2.75,-8.87,.17,cream)}
 for(let i=0;i<33;i++)pot(choice([-35,-20,12,26])+rnd()*2,1.66+(i%2)*.62,-15-rnd()*4)
 // Red and porcelain lighthouse on the western skerries
 for(let i=0;i<90;i++){let a=rnd()*TAU,r=sqrt(rnd());rock(-30+cos(a)*8.3*r,.6-r*r*1.1,18+sin(a)*6*r,1.55+rnd()*2.3)}
 pier(-30,18,10,7,2.15)
 box(-30,2.2,18,10,.22,6.8,grass)
 cabin(-26,2.33,18,4,4,2.8,white,red)
 for(let i=0;i<14;i++){
 let w=4.9-i*.146
 box(-31,2.74+i*.82,17,w,.84,w,floor(i/3)%2?red:white)
 if(i%3==1){box(-31,2.74+i*.82,17+w/2,.55,.78,.13,navy);box(-31+w/2,2.74+i*.82,17,.13,.78,.47,navy)}
 }
 for(let [y,w,h,c] of [[14,3.9,.56,navy],[14.45,4.95,.37,ink],[15,3.45,.68,red],[16,3,1.68,0xffcc63],[17,3.96,.37,navy],[17.38,3.24,.49,red],[17.82,2.48,.48,red],[18.21,1.26,.34,rust],[18.9,.19,1.1,ink]])box(-31,y,17,w,h,w,c)
 for(let i of [-1,1]){rail(-33.25,14.53,17+2.25*i,4.5);rail(-31+2.25*i,14.53,14.75,4.5,PI/2)
 for(let j of [-1,1])box(-31+i*1.47,16,17+j*1.47,.22,2,.21,ink)}
 pine(-34,2.2,19,1.57);pine(-28,2.2,20,1.15)
 for(let i=0;i<38;i++){let x=-35+rnd()*70;if(abs(x-21)>3)pine(x,1.55,-23.56-rnd()*1.4,.78+rnd()*1.18)}
 for(let x of [-37,-19,13,25,36])for(let i=0;i<4;i++)pine(x+rnd()*2,1.58,-15-rnd()*5,.7+rnd()*.73)
 for(let i=0;i<135;i++){let x=rnd()*75-37;box(x,1.7,-9.22-rnd()*.48,.25,.28,.28,i%4?grass:0xe78288)}
 for(let [x,z] of lamps)lamp(x,z)
 box(12,6.3,-10,.18,9.7,.18,navy)
 for(let x of [-15,-5]){box(x,.84,22,7,.68,1.8,wood);for(let j=0;j<9;j++)box(x-3.2+j*.8,1.24,22,.74,.23,1.97,oak)}
 rail(-22,1.54,-9.1,4.5);rail(25.5,1.54,18,9)
 target=coast
 for(let j=0;j<70;j++){
 let x=-105+j*3,z=-40+5*sin(j*.31)
 box(x,0,z-12,3.1,7,24,0x7d8367);box(x,3.5,z-12,3.1,.28,23,grass)
 box(x,3.72,z-6,3.1,.15,5,road);box(x,3.83,z-6,1.4,.08,.14,cream)
 if(j%4==0){box(x,7,z-10,.26,7,.25,wood);line(x,10.3,z-10,x+12,10.3,-50+5*sin((j+4)*.31),.1,navy)}
 for(let i=0;i<4;i++){rock(x,1,z+rnd()*3,2+rnd()*3);pine(x+rnd()*3,3.8,z-12-rnd()*10,1+rnd()*2)}
 box(x,0,-83,4,15+sin(j*.35)*6+rnd()*6,30,0x698480)
 }
 cabin(0,3.8,-48,5,2.5,2.1,teal,red)
 for(let i=0;i<8;i++){let x=(i%2?1:-1)*(77+rnd()*19),z=-20+rnd()*72;for(let j=0;j<20;j++)rock(x+rnd()*7,0,z+rnd()*5,1+rnd()*3);box(x,2.8,z,.4,5,.4,red);box(x,5,z,1,.8,1,white)}
 flush(solid);flush(coast);target=live
}
const glyphs={F:'75544',I:'72227',S:'74617',H:'55755',M:'57755',A:'25755',R:'65655',K:'55655',E:'74647',T:'72222',B:'65656',1:'26227',2:'71747',3:'71717'}
function word(s,x,y,z,k,c){[...s].forEach((v,i)=>{if(glyphs[v])for(let j=0;j<5;j++)for(let f=0;f<3;f++)if(glyphs[v][j]&(4>>f))box(x+(i*4-s.length*2+f+1)*k,y+(2-j)*k,z,k,k,.09,c)})}

function car(i,service=false){
 let c=service?[red,sunflower,teal,white,orange,navy,white,red,sunflower,teal,orange,white][i]:[red,cream,teal,sunflower,white,navy][i%6],L=service?3:2.8
 box(0,.49,0,L,.53,1.32,c)
 box(service?.87:0,.94,0,service?1.02:1.74,.52,1.18,glass)
 box(service?.87:0,1.25,0,service?1.06:1.81,.17,1.26,c)
 for(let k of [-1,1])for(let f of [-1,1]){box(.93*k,.28,.64*f,.55,.55,.19,black);box(L*.5*k,.6,.43*f,.08,.21,.28,k>0?cream:red)}
 if(service){
 if(i==0){box(-.52,1.16,0,1.74,1,1.15,white);box(-.53,1.13,0,.3,1.03,1.21,red)}
 else if(i==1){box(1.48,1.03,0,.16,1.83,1,black);box(1.81,.35,0,.8,.12,.9,black);pot(1.81,.43,0)}
 else if(i==2){box(-.81,.91,0,.91,.55,.81,oak)}
 else{box(-.54,1.24,0,1.93,1.12,1.37,c);box(-.56,1.25,0,1.82,.51,1.44,i==8?glass:i==6?red:cream)}
 if(i>=4&&i<=7)glow(.74,1.49,0,.35,.21,.71,sin(tm*8)>0?orange:0x4cb4ff)
 }
}
const ocean=new T.Mesh(cube,new T.MeshStandardMaterial({color:0xffffff,roughness:.95,metalness:0}))
let uniform={time:{value:0},gale:{value:0},beyond:{value:0}}
ocean.material.onBeforeCompile=sh=>{
 Object.assign(sh.uniforms,uniform)
 sh.vertexShader='varying vec3 coords;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n coords=(modelMatrix*vec4(transformed,1.)).xyz;')
 sh.fragmentShader=`varying vec3 coords;uniform float time,gale,beyond,dusk;uniform sampler2D basin;
 float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);}
`+sh.fragmentShader.replace('#include <color_fragment>',`
 vec2 p=coords.xz;float t=time;
 if(beyond<.5&&length(max(abs(p)-vec2(34.,20.),0.))>6.)discard;
 float a=noise(p*vec2(.17,.31)+vec2(t*.11,0.)),b=noise(p*vec2(.64,2.4)+vec2(t*.43,t*.32));
 float shallows=clamp(.43+a*.47-.022*clamp(p.y,-16.,20.)-.012*min(abs(p.x+12.),34.),0.,1.);
 vec3 water=mix(vec3(.006,.116,.217),vec3(.012,.46,.435),shallows);
 if(gale<.5)water*=.94+.15*noise(p*.065+vec2(.08*time,0.));
 float ripple=smoothstep(.63,.94,b)*(.16+gale*.16);
 float nearwall=min(abs(p.y+9.)+max(0.,abs(p.x)-38.)*2.,abs(length((p-vec2(-30.,18.))*vec2(.8,1.))-6.));
 if(p.x>13.&&p.x<37.)nearwall=min(nearwall,abs(p.y-18.));
 vec2 cell=(p+vec2(41.,27.))/vec2(82.,54.);
 vec3 field=texture2D(basin,cell).rgb;
 float inset=1.-smoothstep(.36,.495,max(abs(cell.x-.5),abs(cell.y-.5)));
 float glint=smoothstep(.55,.95,noise(vec2(p.x*.9-t*.5,p.y*3.1+t*.2)))*(.09+.17*gale);
 water+=inset*(field.r*.9+abs(field.g-.5)*.46+field.b*.28)*vec3(.69,.99,.94);
 water+=vec3(1.,.79,.44)*glint*pow(max(0.,1.-abs(p.x+4.+2.*a)/19.),4.)*(.24+dusk);
 diffuseColor.rgb=water*(.68+.45*a+.31*b)+vec3(.32,.79,.77)*(ripple+smoothstep(.84,.98,b)*.53+.33*(1.-smoothstep(.05,1.55,nearwall-a*.7)));`)
}
ocean.receiveShadow=true;scene.add(ocean)
function seaFx(x,y,z,w,h,l,c,a=0){box(x,y,z,w,h,l,c,a,0,0,surf)}
function beam(x,y,z,a,len,k,c){
 for(let j=1;j<len;j+=.8)box(x+j*cos(a),y-.06*j,z+j*sin(a),.86,.24+j*.022,k+j*.103,c,a,0,0,cloud)
}
function vessel(b){
 let {x,z,L,W,i,v,st,load}=b,show=(P.ext&&roaming())||camera==pers
 if(!show&&(abs(x)>40+L*.26||abs(z)>27))return
 let t=tm+i*29,run=v>.1,f=clamp(v/4),hull=[white,red,teal,navy,white,0x92352a,orange,sunflower,cream,black][i],deck=[0x197997,white,sunflower,orange,0x2577ab,rust,orange,orange,wood,orange][i],foil=i==4?clamp((v-3)/3):0
 let motion=floats[i],y=sea+.19+motion.h+foil*.91-load*.016
 if(st=='Turnaround'&&b.service<1.5)z+=.19*sin(b.service*6)*Math.exp(-b.service*2)
 if(i==8&&st=='Cruising'){x+=sin(t*.34)*1.22;z+=cos(t*.34)*1.6}
 let yaw=b.a+(i==2&&b.show&&run&&x<0?sin(t)*1.7:0)
 group(x,y,z,yaw,()=>{
 let a=L/2
 for(let r=0;r<5;r++){
 let k=r<2?.82+r*.09:r==4?.52:1
 let X=-a+L*(r+.5)/5
 box(X,.12,0,L/5+.03,.89,W*k,hull)
 box(X,-.18,0,L/5+.08,.27,W*k+.06,i==1?navy:rust)
 box(X,.59,0,L/5+.05,.17,W*k+.03,deck)
 box(X,.42,0,L/5+.06,.115,W*k+.09,i==0?teal:cream)
 }
 for(let j of [-1,1]){
 for(let k=0;k<3;k++)box(-a*.59+k*.47*a,.84,j*W*.45,.08,.49,.08,metal)
 box(-.1*a,1.07,j*W*.45,a*1.07,.067,.085,cream)
 box(-.56*a,.27,W*.46*j,.36,.62,.19,black)
 glow(.14*a,1.51,j*W*.405,.23,.19,.18,j==1?0x32ffa0:0xff3827)
 if(foil>0)box(0,-.82,.72*j,.17,1.75,.19,slate)
 }
 if(i==8){
 box(-.52,1,0,1.8,.63,1.36,wood);box(0,3.8,0,.14,7,.14,wood)
 group(0,1,0,.28*sin(t*.65),()=>{
 for(let k=0;k<12;k++){let w=(12-k)*.18;box(-w/2-.15,.73+k*.407,0,w,.43,.095,k%4==0?0xfdb968:white);box(w/2+.19,.24+k*.35,0,w*.85,.38,.09,cream)}
 })
 }else if(i==7){
 group(0,.77,0,t*.44,()=>{box(-.98,.67,0,1.61,1.43,1.62,sunflower);box(-.68,1.06,0,1.13,.65,1.71,glass)
 line(0,0,0,2.66,3.5,0,.31,orange);line(2.66,3.5,0,3.9,1.53+sin(t),0,.28,sunflower);box(3.9,1.1+sin(t),0,.75,.74,.82,black)})
 }else if(i==3&&b.under&&abs(x-21)<8&&abs(z-11)<4){
 box(.16,.81,0,1.49,.33,1.1,white);box(.16,1,0,1.44,.15,1.1,glass)
 }else if(i==9){
 box(.21,1,0,.7,.92,1,slate);box(-1.87,.48,0,.45,.89,.59,black);person(-.4,.68,0,2,0,.64)
 }else{
 let X=i==5?-2.47:i==1?.9:-.25,w=W*.74,l=L*(i==5?.27:i==0?.69:.42),h=i==5?2.22:i==3?1:1.53
 box(X,.72+h*.3,0,l,h*.6,w,white)
 box(X,.72+h*.77,0,l+.05,h*.39,w+.075,night?0xffb640:glass)
 for(let k=0;k<=5;k++)box(X-l/2+l*k/5,.72+h*.77,0,.11,h*.47,w+.15,white)
 box(X,.73+h,0,l+.27,.18,w+.27,deck)
 box(X,.96+h,0,.72,.34,.59,cream)
 box(X,1.58+h,0,.085,1.7,.085,navy)
 box(X,2+h,0,.12,.1,.94,cream)
 glow(X,2.44+h,0,.18,.17,.18,i==6&&sin(t*11)>0?0x369dff:0xffde86)
 if(i==0&&P.cam==6){
 box(2.99,2.83,0,.24,.46,2.7,navy)
 for(let k of [-1,1])box(2.97,3.36,k*1.01,.15,1.56,.11,ink)
 for(let j=0;j<5;j++)glow(2.86,2.96,j*.4-.8,.08,.17,.24,j%2?0x84f8cc:0xffad46)
 }
 if(S.w==8)box(X,h+.9,0,l+.21,.17,w+.18,white)
 if(i==5){for(let k=0;k<3;k++)for(let j=0;j<2;j++)box(-.63+k*1.34,1.16,-.62+j*1.24,1.27,1,1.15,[red,teal,orange,navy][(j+k)%4])}
 if(i==1){for(let k of [-1,1]){line(-2.26,.68,k,-1.5,3,k,.13,white);line(-1.5,3,k,.79,4.32,0,.064,black)}
 for(let k=0;k<min(4,load);k++)pot(-1.1-floor(k/2),.7,k%2-.5)}
 if(![3,4,5].includes(i))box(-a*.68,1.73,0,.49,2.05,.62,navy)
 if(i==2&&(b.show||S.events[6]))for(let j of [-1,1])for(let k=0;k<23;k++){let r=k/23;seaFx(1+r*4,2+10*r-12*r*r,j*r*3,.31,.24,.28,white)}
 }
 if(run){
 for(let k=0;k<24;k++){
 let r=(k/24+t*.65)%1,side=k%2?1:-1
 seaFx(-a*.73-r*v*1.16,.07-foil*.93,side*(r*.94+W*.24),.52+r*.66,.08,.18+.24*r,white,side*-.24)
 if(k<12)seaFx(a-r*a,.18+.22*f*sin(r*PI)-foil*.93,(.21+r)*W*.52*side,.56,.12,.19,white,-side*.48)
 }
 if(![8,9,4].includes(i))for(let k=0;k<5;k++){let r=(k*.2+t*.39)%1;box(-a*.67-r*1.47,2.9+1.57*r,0,.19+.46*r,.29+.39*r,.29+.27*r,S.w==8?white:slate,0,0,0,cloud)}
 }
 },motion.r+.017*sin(t*1.3)*(1+wind*.05),motion.p+.016*cos(t*2)+f*(i==3?.139:.036))
 if(!run&&b.hz<0&&abs(z-b.hz)<.2&&b.mooring>.25){
 for(let j of [-1,1]){let h=1.1+y*.4-.27*b.mooring
 line(x+j*W/2,y+.7,z-1.42,x+j*1.62,h,z-2.8,.071,wood);line(x+j*1.62,h,z-2.8,x+j*1.75,1.83,-9,.071,wood)}
 if(st=='Turnaround'&&b.service>2&&b.service<26){line(x,y+.8,z-1,x,1.61,-9.9,.56,stone)
 if(i==0)for(let k=0;k<3;k++){let r=clamp((b.service-2-k*1.25)/5);person(x+.13*k,lerp(y+1.11,1.64,r),lerp(z-1,-13,r),5+k,r*14,.78);box(x+.48,1.9,lerp(z-1,-13,r),.32,.51,.29,wood)}}
 }
 for(let k=0;k<6;k++)seaFx(x+sin(k+t)*.32,sea+.04,z+k*.37,W*.74,.03,.26,hull)
}
function person(x,y,z,i,t,k=1){
 let c=[orange,sunflower,navy,red,teal,cream,0x6f8ca2,0xc4694e,white][i%9],skin=[0xd98959,0xffc082,0xaf6645][i%3],h=sin(t)*.19*k
 for(let a of [-1,1]){
 box(x+a*.121*k,y+.23*k,z+h*a,.17*k,.49*k,.22*k,navy,0,h*a*2)
 let wave=i%8==0&&S.lift>.4||S.events[6]>0
 box(x+a*.278*k,y+(wave?.97:.65)*k,z-a*h,.14*k,.52*k,.19*k,skin,0,-a*h*2,wave?sin(tm*5)*.52:0)
 }
 box(x,y+.7*k,z,.45*k,.56*k,.32*k,c)
 box(x,y+1.14*k,z,.365*k,.38*k,.36*k,skin)
 box(x,y+1.34*k,z,.43*k,.16*k,.44*k,i%2?navy:wood)
 if(wet>.3&&i%3){box(x,y+1.61*k,z,1.16*k,.15*k,1.12*k,c);box(x,y+1.73*k,z,.79*k,.14*k,.81*k,c)}
 if(night&&i%3==0)glow(x,y+.75*k,z,.5*k,.12*k,.34*k,sunflower)
}
function bridgeModel(){
 let a=S.lift*S.lift*(3-2*S.lift)*1.39
 group(21,1.69,4,0,()=>{
 box(0,0,7,5.42,.49,14,road);box(0,-.36,7,5.87,.24,14,rust)
 for(let i=0;i<5;i++){
 box(0,-.53,1.4+2.8*i,5.59,.22,.21,red)
 for(let k of [-1,1])line(k*2.52,-.54,2.8*i,0,-.54,2.8*i+2.8,.17,orange)}
 for(let k of [-1,1])box(2.6*k,-.61,7,.23,.39,14,rust)
 for(let i=0;i<7;i++)box(0,.26,i*2+1,.12,.04,1.29,sunflower)
 for(let k of [-1,1]){
 for(let i=0;i<7;i++)line(2.67*k,.38+1.76*(i%2),2*i,2.67*k,.38+1.76*(1-i%2),2*i+2,.26,orange)
 for(let h of [.25,2.18])box(2.67*k,h,7,.37,.31,14,red)
 box(2.67*k,.21,-1.37,.48,.64,3,rust)
 box(2.67*k,.21,-2.61,.93,1.3,1.73,navy)}
 },-a)
 for(let k of [-1,1]){let x=21+2.55*k,z=k<0?1:21
 box(x,2.34,z,.42,1.31,.47,sunflower)
 for(let j=0;j<9;j++){let r=(j+.5)*.53,b=(1-S.gate)*1.5;box(x-r*cos(b)*k,2.82+r*sin(b),z,.54,.18,.18,j%2?red:white,0,0,-b*k)}
 glow(x,3.19,z,.34,.39,.37,S.gate?sin(tm*8)>0?red:orange:0x51ff9a)
 for(let Z of [4,18])glow(21+k*3,2.78,Z,.38,.39,.4,S.lift==1?0x27ff68:red)}
 for(let c of S.cars)if(c.d>2.7&&c.d<50.9)group(21-c.dir*1.08,c.d>0&&abs((c.d-27)*c.dir-11)<7?1.95:1.74,(c.d-27)*c.dir,c.dir*PI/2,()=>car(floor(c.d/54)+2+(c.dir+1)/2))
}
function activity(){
 let t=tm;seed=91;bridgeModel()
 for(let [i,c] of S.vans.entries()){
 let [x,z,yaw]=locateVan(c)
 if(c.base&&i==10&&S.w!=8)continue
 group(x,1.66,z,yaw,()=>car(i,true))
 }
 let g=S.ships[1],q=S.lot,working=q&&q.state==1,z=working?q.z:-5.1,y=working?q.y+.67:5.1
 let sway=working?.125*sin(t*2.6):0
 box(-25,8,z,2,.59,1,sunflower);for(let j of [-1,1])line(-25+j,8,z,-25+j*.38+sway,y,z,.093,black)
 box(-25+sway,y,z,.45,.37,.49,orange)
 for(let j of [-1,1]){
 box(-26.8+j*(2.33+.79*cos(t*.18)),3.7,-13.39,2.64,4,.3,wood)
 box(-10+j*(.57+S.door*.85),3.12,-13.25,1.15,3.1,.18,teal)}
 for(let k=0;k<8;k++){let x=12+(k+.5)*.49*(S.dir==1?1:-1);box(x,10.27+.16*sin(t*4-k*.57),-10+.21*cos(t*3-k*.45),.54,1.32-k*.134,.12,k<3?red:white)}
 if(S.m>245&&S.m<1275)for(let i=0;i<7;i++)person(-16+i*2.1+sin(t*.53+i)*.49,1.92,-13.6,i,t*3)
 person(7+sin(t*.69),8.24,-14.21,0,t*4)
 for(let i=0;i<4;i++)person(-29+i+sin(t+i),1.64,-13.04,i,t*5,.87)
 for(let i=0;i<32+(S.events[6]?21:0);i++){
 let x=-36+(i*13.71+sin(t*.15+i)*2.6+38)%53,z=-9.89+(i%2)*.38
 if(i>=23){x=26+(i*1.41)%10;z=18.73+i%3*.51}
 let resident=S.locals[i]
 if(resident){x=resident.x;z=resident.z;if(z<-13.9||z>=22)continue}
 person(x,1.63,z,i,resident?resident.stride:t*3+i,.72+(i%4)*.096)
 if(i%7==1)box(x,2.61,z+.27,.41,.28,.33,black)}
 for(let i=0;i<4;i++)person(14.5+i*.77,1.59,23.39,i,t*2,.8)
 if(S.events[11])person(-36+21*clamp(1-S.events[11]/35),1.61,-10,2,t*10)
 // resident wildlife

 let cat=-9+sin(t*.38)*4;box(cat,1.92,-13,.84,.34,.36,orange);box(cat+.43,2.13,-13,.4,.46,.36,orange);box(cat-.46,2.22,-13,.11,.66,.13,rust,0,0,.35)
 for(let i=0;i<0;i++){
 let a=t*.28+i*17,h=7+3*sin(i*23)+sin(t+i),x=(i<7&&abs(g.x)<34?g.x:-3)+sin(a)*(9+i*1.5),z=(i<7?g.z:5)+cos(a)*7
 if(camera==pers&&camera.position.distanceToSquared(pos.set(x,h,z))<14)continue;group(x,h,z,-a,()=>{box(0,0,0,.74,.24,.39,white);box(.45,0,0,.23,.13,.13,sunflower);for(let k of [-1,1]){let u=sin(t*4+i)*.46;box(0,u*.45,k*.58,.37,.12,.94,white,0,-k*u);box(0,u,k*1.13,.23,.115,.39,ink,0,k*.2)}})
 }
 for(let j=0;j<7;j++)for(let k of [-1,1]){
 let x=-36+j*12+(j==6&&k==-1&&S.events[17]?2*sin(tm*.36):0),z=11+k*4.36,c=k>0?red:0x22aa69,h=sea+sin(t*1.6+j)*.11
 box(x,h+.23,z,.81,.52,.84,c);box(x,h+.74,z,.29,.92,.29,cream);glow(x,h+1.26,z,.38,.33,.38,(t+j*.44)%3<.78?white:c)
 if(j==1&&k==-1){box(x,h+1.62,z,.74,.58,.39,black);box(x+.3,h+2,z,.25,.7,.23,black)}
 }
 for(let i=0;i<23;i++){let a=t+i*8;box(-22+(i*13)%53+sin(a)*.48,2+sin(t*5+i)*.35,-9+.55*cos(a),.17,.11,.18,S.season==1?sunflower:cream)}
 if(P.ext&&roaming()){
 for(let i=0;i<7;i++){let x=-93+(i*33+t*4)%187;group(x,3.83,-46+5*sin((x+105)/3*.31),.48*cos((x+105)/3*.31),()=>car(i))}
 let x=94-(t*.92)%188;box(x,1,67,22,2.6,5,navy);box(x+7,4,67,4,5,4,white);for(let i=0;i<5;i++)box(x-8+3*i,3,67,2.94,2.4,4,i%2?red:sunflower)
 }
}

let skyTop='#bad8ea',skyBottom='#edf4ef'
function environment(){
 let t=tm,w=S.w,angle=TAU*(S.m/1440-.25),rise=sin(angle)+[0,.19,-.05,-.2][S.season],d=clamp((rise+.17)*3.4),gold=clamp(1-abs(rise-.095)*3.6),gray=[0,.08,.6,.64,.78,.75,.85,.43,.51][w],snow=w==8,ext=(P.ext&&roaming())||camera==pers
 daylight=d;night=d<.45;wind=S.wind;sea=S.water;wet=S.wet
 skyTop='#'+rgb(0x152642).lerp(rgb(0x92c6e0),d).lerp(rgb(0xf5b57c),gold*.66).lerp(rgb(0x859da9),gray*.9).getHexString()
 skyBottom='#'+rgb(0x455c77).lerp(rgb(0xe4f2ed),d).lerp(rgb(0xffdca4),gold).getHexString()
 scene.fog=new T.FogExp2(rgb(skyBottom),w==5?(camera==iso?.0012+.0073*S.fog:.008+.029*S.fog):camera==iso?.0004:.008+gray*.008)
 sun.position.set(-52*cos(angle),max(17,66*rise),30)
 sun.intensity=(.31+2.25*d)*(1-gray*.81)+(P.reduced||!P.lightning?0:S.flash*5)
 sun.color.set(0xfff0d8).lerp(rgb(0xff9e5a),gold).lerp(rgb(0x8dbaff),1-d)
 sky.intensity=1.53+.6*d+(P.reduced||!P.lightning?0:S.flash*2)
 sky.color.set(0x86abe4).lerp(rgb(0xfffcf6),d)
 mat.color.set(0xffffff).lerp(rgb(0xb8cadc),wet*.7)
 coast.visible=ext
 ocean.scale.set(ext?520:80,sea+1.6,ext?500:52);ocean.position.y=(sea-1.6)/2
 uniform.time.value=t;uniform.beyond.value=+ext;uniform.gale.value=wind/32
 let a=t*.59
 glow(-31,16,17,3.1,1.41,3.1,0xffdf74)
 if(night||S.fog>.22){beam(-31,16,17,a,42,1,0xffe49b);beam(-31,16,17,a+PI,30,1,cream)
 for(let [x,z] of lamps){glow(x,5.48,z,.53,.68,.54,0xffdf83);for(let k=0;k<5;k++)seaFx(x+sin(tm+k)*.24,sea+.13,z+1.4+k*.54,.89,.06,.21,0xffba49)}
 for(let i=0;i<8;i++)glow(-17+i*2,3.77,-14.12,1.71,1.71,.13,0xffb74c)
 if(!S.events[15]||S.events[15]<34)glow(7,9.52,-17,5.16,1.3,5.16,S.events[15]?orange:0xffd38a)
 for(let i=0;i<5;i++)glow(1+i*2,3.4,-14,1.19,1.4,.16,0xffd38a)
 }
 for(let i=0;i<500;i++){
 let x=rnd()*77-38.5,z=rnd()*32-7
 if(z>16&&(abs(x)>13))continue
 let u=sin(i*8+t*1.25+x)*.5+.5
 if(u>.58)seaFx(x+sin(t+i),sea+.028,z,.29+u*u*1.35,.04,.068+u*.073,i%5?0x80dddc:cream)
 }
 if(wet>0)for(let i=0;i<100;i++)seaFx(rnd()*73-36,1.664,-13+rnd()*3,2.3*wet,.02,.46,night&&i%5==0?sunflower:0x718da0)
 if([3,4,6,8].includes(w))for(let i=0;i<(w==3?420:1390);i++){
 let x=rnd()*77-38,z=rnd()*49-24,h=(rnd()*24+24-t*(snow?2.2:17)%24)%24
 if(x>S.front&&S.front<41)continue;box(x+h*wind*.013,h,z,snow?.18:.045,snow?.16:.74,.047,white,0,0,-wind*.013,surf)
 if(snow&&i%3==0)box(x,1.69,-9-rnd()*13,.69,.057,.39,white)}
 if(w==5)for(let i=0;i<floor(118*S.fog);i++)box((rnd()*100+t*.92)%100-50,rnd()*6,rnd()*52-26,7,.22,.61,white,0,0,0,cloud)
 if(w==7||S.events[9])for(let i=0;i<90;i++){let u=(i*.31+t*.69)%1;seaFx(-38+rnd()*76,sea+10*u*(1-u),-7-3*u,.15,.21,.15,white)}
}
function resize(){
 const box=$('view'),d=min(devicePixelRatio||1,1.75);art=artFit(box,canvas,P.raw)
 for(const id of ['sky','glass']){const c=$(id);c.style.width=canvas.style.width;c.style.height=canvas.style.height;if(P.raw){const f=artFit(box,c,false);if(id==='sky')art=f}}
 $('glass').width=art.w;$('glass').height=art.h
 const w=P.raw?Math.round(box.clientWidth*d):art.w,h=P.raw?Math.round(box.clientHeight*d):art.h,n=P.raw?4:0
 if(rt.samples!==n){rt.samples=n;rt.dispose()}
 rt.setSize(w,h);R.setPixelRatio(1);R.setSize(w,h,false)
 const s=canvas.getBoundingClientRect();W=s.width||box.clientWidth;H=s.height||box.clientHeight
}
function avoidSpan(eye,at){
 let [x,y,z]=at
 if(x>7&&x<33&&z>-4&&z<26){
 if(x<18)return [x-6,7+y,z+6]
 if(x>24)return [x+7,7+y,z+6]
 return [x>21?31:11,y+6,z+3]
 }
 if(x< -21&&z>6&&z<24)return [x+4,8+y,z-8]
 if(x< -21&&z< -2&&z> -16)return [x+6.4,9+y,z+6]
 return eye}
let focusVessel=()=>S.ships[P.sel]
function cameras(){
 let b=focusVessel(),f=S.ships[0],a=P.yaw,p=P.pitch,r=W/H,x=P.pan[0],z=P.pan[1],t=tm
 direct()
 b=focusVessel()
 camera=P.cam==0||P.cam==8?iso:pers
 if(camera==iso){
 let width=max(104,63*r)/P.zoom*(P.cam==8?1.4:1)*(P.ext&&roaming()?1.13:1)
 if(P.cam==8){p=.93;a+=P.reduced?0:t*.042}
 Object.assign(iso,{left:-width/2,right:width/2,top:width/2/r,bottom:-width/2/r})
 iso.position.set(x+104*sin(a)*cos(p),1.3+104*sin(p),z+104*cos(a)*cos(p));iso.lookAt(x,1.3,z)
 }else{
 let active=S.ships[S.owner]||b,at=[active.x,1.4,active.z],eye
 if(P.cam==1){eye=[37.5,2.58,15];at=[12,2.86,8]}
 if(P.cam==2){eye=[-19,3.22,-8.4];at=[-27,5,13]}
 if(P.cam==3){eye=[6.9,10.53,-10.56];at=[clamp(active.x,-17,22),1,clamp(active.z,4,15)]}
 if(P.cam==4){eye=b.z<0&&abs(b.x)<40?[b.x+6,6.6,b.z+10]:[b.x-11*cos(b.a+.48),7,b.z-11*sin(b.a+.48)];at=[b.x,1.3,b.z];eye=avoidSpan(eye,at)}
 if(P.cam==5){let u=S.lift*S.lift*(3-2*S.lift)*1.39;eye=[16.65,4.93+12*sin(u),4+12*cos(u)];at=[3,1.45,10]}
 if(P.cam==6){eye=[f.x+2.44*cos(f.a),sea+3.53,f.z+2.44*sin(f.a)];at=[f.x+20*cos(f.a+.2),sea+3.17,f.z+20*sin(f.a+.2)]}
 if(P.cam==7){eye=[-26.12,7.4,-3.93];at=[-12,1.4,2]}
 if(P.cam==10){eye=[f.x-3.84*cos(f.a),sea+2.94,f.z-3.84*sin(f.a)];at=[f.x-19*cos(f.a),sea+1.37,f.z-19*sin(f.a)]}
 if(P.cam==11){eye=[-20.92,sea+1.08,-2.4];at=[-9,1.74,6]}
 if(P.cam==12){let u=P.reduced?.72:t*.056;eye=[30*sin(u),11+sin(u*3)*2,22*cos(u)+4];at=[3*cos(u),2,0]}
 if(P.cam==13){eye=[-9.8,4.38,-12.84];at=[-15.8,2.81,1]}
 if(P.cam==14){eye=[16.2,6.83,4.56];at=[19.74,2.8,14.48]}
 if(P.cam==15){
 let q=followPoint(),[X,Y,Z]=q
 let side=Z<0?1:-1
 eye=[X+6.4,Y+5.75,Z+side*9.6];at=[X,Y+.53,Z]
 if(P.follow==2&&S.passenger.stage==0)eye=[X+7,Y+6,Z+11];eye=avoidSpan(eye,at)
 }
 if(P.cam==9){
 eye=P.free
 at=[eye[0]-sin(a)*cos(p),eye[1]-sin(p),eye[2]-cos(a)*cos(p)]
 }
 pers.aspect=r;pers.fov=clamp(60/P.zoom,14,90);pers.position.set(...eye);pers.lookAt(...at)
 }
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
function draw(){
 tm=S.t;for(let g of [live,lit,surf,cloud])g.count=0
 cameras();environment();waterTick();activity();details();peopleAndWildlife();glitter();shoreline()
 if(![6,13,14].includes(P.cam))$('glass').getContext('2d').clearRect(0,0,art.w,art.h)
 for(let b of S.ships)vessel(b)
 for(let g of [live,lit,surf,cloud])flush(g)
 {
 post.uniforms.dither.value=+P.dither;post.uniforms.pers.value=+(camera==pers);post.uniforms.raw.value=+P.raw
 R.setRenderTarget(rt);R.render(scene,camera);post.uniforms.edgeFade.value=+parish.land.visible;post.uniforms.unproject.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse);R.setRenderTarget(null);R.render(fx,flat)
 }
}
const lampsFX=[[-10,5,-11,89],[-26,6,-7,69],[20,6,3,73],[22,6,19,87],[-31,9,17,60],[5,6,-10,75],[30,5,-9,63]].map(([x,y,z,intensity])=>{let l=new T.PointLight(0xffb258,0,16,2);l.position.set(x,y,z);scene.add(l);return [l,intensity]})
const star=new T.PointLight(0xffdd85,0,28,1.65);scene.add(star)
function details(){
 let t=tm,s=S,light=clamp(1-daylight+.12*(S.w==5))
 for(let [l,n] of lampsFX)l.intensity=light*n
 star.position.set(-31+cos(t*.59)*14,7,17+sin(t*.59)*14);star.intensity=light*108
 // Pier signals, quay runoff and approach marks
 for(let j=0;j<8;j++){
 for(let a of [-1,1]){
 let x=a*(37-j*2.19),z=a==1?16.25:5.74
 if((a==1&&x<25)||(a==-1&&x>-25))continue
 let litNow=(floor(t*3)+j)%6<2
 box(x,sea+.19,z,.41,.36,.41,navy)
 glow(x,sea+.43,z,.25,.23,.25,litNow?0xffffad:0x389977)
 }
 }
 for(let x of [-32,-21,-12,-1,9,28]){
 box(x,1.05,-8.76,1.22,.53,.41,slate)
 for(let j=0;j<5;j++)box(x-.45+j*.23,1.07,-8.53,.11,.37,.08,ink)
 if(wet>.27)for(let j=0;j<3;j++){let r=(j/3+t*1.44)%1;seaFx(x,lerp(.89,sea,r),-8.48+r*.52,.36,.39,.23,0xb5eae8)}
 for(let j=0;j<8;j++)seaFx(x+j*.54+sin(t+j)*.37,sea+.09,-8.59+cos(t*.47+x+j)*.19,.42,.05,.19,0x426c47)
 }
 for(let i of [0,1,2,3]){
 let x=-30+i*10
 for(let j=0;j<8;j++){let a=j*PI/4;box(x+.44*cos(a),1.79,-5+.41*sin(a),.36,.097,.1,cream,a+PI/2)}
 box(x,2.14,-3.1,.09,1.47,.1,black)
 for(let j=0;j<3;j++)box(x+.12*(j+1)*s.dir,2.73,-3.1+.12*sin(t*3+i+j),.22,.4-j*.07,.08,i%2?red:teal)
 }
 for(let x of [-29,-19,-9,1]){box(x,sea+.23,-1.88,.45,.49,.46,sunflower);box(x,sea+.43,-1.88,.46,.12,.47,black)}
 if(s.w==8){for(let x of [-23,-31,-15,-8,0,6,17,30])box(x,1.78,-9,.84,.19,.49,white)}
 if(s.events[1]){for(let j=0;j<2;j++)person(17+j*.56,1.65,1.43,1,t*3);if(sin(t*19)>.5)glow(17.8,2.49,1.61,.34,.17,.11,0xffc46a)}
 if(s.events[5]){group(-33,1.69,-19,0,()=>car(0,true));line(-33,2,-19,-34,1.8,-16,.09,black)}
 if(s.events[2]){box(14.19,.79,-7,.69,.54,1.1,0xa6aaa7);box(14.19,1.04,-6.46,.5,.45,.41,slate)}
 if(s.events[6]){for(let k=0;k<50;k++){let u=k/49;box(-26+u*38,8+6*(u-.5)**2+.21*sin(5*t+u*5),-10,.62,.58,.11,[red,white,teal,sunflower][k%4])}}
 for(let k=0;k<5;k++){
 let ph=t*.74+k,range=night?1:2.5
 if(night||s.season==1)for(let j=0;j<4;j++)glow(lamps[k][0]+range*sin(ph+j*2),night?5.3+sin(ph*4+j)*.6:2.2+.53*cos(ph*j),-10+cos(ph+j),.12,.13,.135,night?0xffc35e:0xff8658)
 }
 let g=s.ships[1]
 if(s.season==2)for(let i=0;i<35;i++)if(abs(2*i-56)>3)box(-35+2*i,3.54+sin(i*7),-24,1.39,1.61,1.42,i%2?0xb97932:0xdcac44,.38)
 for(let b of s.ships){
 if(b.hz<0&&b.st=='Inbound'&&b.route.length==1){
 person(b.hx+1.68,1.58,-9.39,1,t*4)
 for(let k of [-1,1]){let y=2.95+.41*sin(t*4);line(b.hx+1.68,2.43,-9.4,b.hx+1.68+k*.75,y,-9.4,.053,white);box(b.hx+1.68+k*.87,y,-9.4,.45,.38,.11,k>0?red:sunflower)}
 }
 if(b.st=='Turnaround'&&b.hz<0&&b.service>17&&b.service<25){
 group(b.x+1.7,1.65,-10.17,PI,()=>{box(0,.34,0,1.24,.69,.84,red);box(0,.77,0,.95,.24,.59,cream)})
 line(b.x+1.7,2,-10.17,b.x+1,sea+1,b.z-1,.13,black)
 person(b.x+1.52,1.61,-9.36,0,t*3)
 }
 if(b.splash>0)for(let j=0;j<37;j++){let r=(j*.21+t*1.17)%1;seaFx(b.x+cos(j)*r*3,sea+r*(1-r)*10*b.splash,b.z+sin(j)*r*3,.19,.33,.21,white)}
 if(b.drill&&(b.st=='Cruising'||b.st=='Outbound')&&abs(b.x)>32){
 let x=b.x-6*cos(b.a),z=b.z-6*sin(b.a)
 line(b.x,sea+.5,b.z,x,sea+.4,z,.095,cream);box(x,sea+.28,z,2.2,.69,1.12,sunflower,b.a)}
 }
 // Crews shift work from the trawler hold to the auction and refrigerated truck
 if(g.st=='Turnaround'&&g.service>13&&g.service<28){let a=clamp((g.service-14)/9);pot(-25+11*a,1.73,-10.4-a*3.25);person(-25.77+11*a,1.67,-10.4-a*3.25,1,t*7)}
 let watch=s.m>340&&s.m<1240
 if(watch){
 for(let i=0;i<6;i++){
 let a=.5+.5*sin((t+i*22)*.072),x=-17+a*6
 person(x,1.63,-10.51,i+2,t*5,.93);box(x+.39,1.97,-10.51,.31,.65,.35,[navy,red,teal][i%3])
 }
 for(let j=0;j<2;j++)for(let i=0;i<4;i++)box(-33+i*.78,1.91+.18*sin(t*2+i),-10+j*.61,.68,.12,.55,teal)
 }
 for(let k=0;k<2;k++){
 let x=-19+k*3;for(let j=0;j<3;j++)line(x,1.75+j*.32,-9.71,x+2,1.77+j*.28,-9.54,.05,teal)
 person(x+.18,1.65,-9.78,3+k,t*4,.8)
 }
}

// A finite water field backed by a small wave equation grid. Obstacles reflect energy.
const NX=164,NZ=108,NW=NX*NZ,mem=new Float32Array(NW),vel=new Float32Array(NW),foam=new Float32Array(NW),mask=new Float32Array(NW),waterPix=new Uint8Array(NW*4)
let seaMap=new T.DataTexture(waterPix,NX,NZ,T.RGBAFormat);seaMap.minFilter=seaMap.magFilter=T.LinearFilter;seaMap.needsUpdate=true
uniform.basin={value:seaMap};uniform.dusk={value:0}
const index=(x,z)=>clamp(Math.round((x+41)*2),1,NX-2)+NX*clamp(Math.round((z+27)*2),1,NZ-2)
for(let k=0;k<NW;k++){
 let x=k%NX/2-41,z=floor(k/NX)/2-27
 mask[k]=z< -9||abs(x-21)<4&&z<4||x>13&&x<37&&z>18||hypot(x+30,z-18)<5.1?0:.16+.055*clamp((z+9)/21)
}
let prevWave=0
const floats=Array.from({length:10},()=>({h:0,p:0,r:0}))
function waterTick(){
 let steps=clamp(floor((S.t-prevWave)*15),0,5)
 if(steps==0)return
 prevWave=S.t-(S.t-prevWave)%(1/15)
 for(let it=0;it<steps;it++){
 for(let b of S.ships)if(b.v>.04&&abs(b.x)<39&&abs(b.z)<25){
 let a=b.a+(b.gear<0?PI:0),u=cos(a),v=sin(a),p=clamp(b.v/3),xx=b.x-b.L*.37*u,zz=b.z-b.L*.37*v
 for(let side of [-1,1]){
 let k=index(xx-v*b.W*.32*side,zz+u*b.W*.32*side)
 vel[k]-=.054*p;foam[k]=min(1,foam[k]+p*.39)
 let j=index(b.x+b.L*.33*u-side*b.W*.4*v,b.z+b.L*.33*v+side*b.W*.4*u)
 vel[j]+=.067*p;foam[j]=max(foam[j],p*.49)
 }}
 for(let n=0;n<7;n++){let j=index(-39+((S.t*37+n*21)%78),25);vel[j]+=.012*sin(S.t*2+n)*S.wind/12}
 for(let i=NX+1;i<NW-NX-1;i++){
 let h=mem[i];if(!mask[i])continue
 let q=(mask[i-1]?mem[i-1]:h)+(mask[i+1]?mem[i+1]:h)+(mask[i-NX]?mem[i-NX]:h)+(mask[i+NX]?mem[i+NX]:h)-4*h
 vel[i]=.962*(vel[i]+mask[i]*q-.022*h)
 }
 for(let i=NX+1;i<NW-NX-1;i++){
 let u=vel[i];mem[i]=clamp(mem[i]+u,-.24,.24)
 foam[i]=clamp(foam[i]*.958+max(0,abs(u)-.038)*.58)
 }
 }
 for(let i=0;i<NW;i++){waterPix[i*4]=floor(foam[i]*255);waterPix[i*4+1]=floor(128+mem[i]*500);waterPix[i*4+2]=floor(clamp(abs(vel[i])*8)*255);waterPix[i*4+3]=255}
 seaMap.needsUpdate=true
 for(let b of S.ships){
 let v=floats[b.i],a=cos(b.a),c=sin(b.a),r=b.L*.4,w=b.W*.5
 let wave=(x,z)=>mem[index(x,z)]+(.032+.0039*wind)*sin(x*.87+z*.51+S.t*2.2)+.055*cos(x*.29-z*.75-S.t*.96)
 let fore=wave(b.x+r*a,b.z+r*c),aft=wave(b.x-r*a,b.z-r*c),port=wave(b.x+w*c,b.z-w*a),starboard=wave(b.x-w*c,b.z+w*a)
 let f=(1-Math.exp(-steps*.38))/(1+b.load*.034)
 v.h=lerp(v.h,(fore+aft+port+starboard)*.25,f);v.p=lerp(v.p,(fore-aft)/b.L,f);v.r=lerp(v.r,(port-starboard)/b.W+(b.i==1?b.load*.004:0),f)
 }
}
function moreLand(){
 let before=target;target=solid
 // quay stair, steel ladders, mooring rings, hand-set coursing
 for(let x of [-37,-22,-12,-2,8,27,35]){
 for(let side of [-1,1])box(x+.4*side,.58,-8.62,.083,3.24,.08,metal)
 for(let i=0;i<9;i++)box(x,-.76+i*.33,-8.63,.84,.093,.09,metal)
 }
 for(let k=0;k<7;k++)box(-23.15,1.62-k*.24,17.21+k*.52,1.46,.32,.55,stone)
 for(let j=0;j<16;j++){let x=-33+j*4.38;box(x,-2.18,25.95,.3,1.5,.11,0x154962)}
 for(let x of [-35,-21,10,28]){
 box(x,2.27,-9.36,.12,1.52,.12,navy)
 for(let j=0;j<8;j++){let a=j*PI/4;box(x+.394*sin(a),2.87+.394*cos(a),-9.27,.34,.176,.13,j%2?red:white,0,0,-a)}
 }
 // More character on the eastern point
 for(let x of [32.3,34.6]){
 box(x,4.22,21,.117,5.5,.14,cream)
 line(x,6.83,21,x-1.25,2.6,20,.048,wood)
 for(let k=0;k<6;k++)box(x+.24,6.68-k*.22,21,.76-k*.12,.23,.085,k%2?cream:red)
 }
 for(let k=0;k<7;k++){let x=26+k*1.22
 box(x,1.72,18.7,1.08,.21,.45,wood);box(x,1.56,18.6,.11,.72,.14,black)}
 // inset shed floor, interior counter, tide board
 for(let j=0;j<4;j++){
 box(-28.9+j*1.44,2.14,-13.13,1.33,.97,.56,wood)
 box(-28.9+j*1.44,2.7,-13.13,1.39,.13,.68,oak)
 box(-28.9+j*1.44,2.86,-13.14,.66,.18,.18,metal)}
 box(16.83,.23,3.4,.17,3.16,.37,white)
 for(let k=0;k<8;k++)box(16.72,-.97+k*.34,3.4,.11,.169,.34,red)
 target=coast
 for(let k=0;k<18;k++){
 let x=-72+k*8.63,z=-55+5*sin((x+105)*.103)
 box(x,3.75,z,7.4,.39,8.8,grass)
 cabin(x,3.95,z,5.3,4.37,3.13+(k%3)*.6,[cream,0xe7bb80,0x8bb9a4,0xd26b53][k%4],k%3?rust:navy)
 if(k%2)pine(x+3.4,3.8,z+1,1.43)
 }
 for(let i=0;i<29;i++){let a=i*.086,x=-63+18*cos(a),z=39+6*sin(a);rock(x,-.45,z,1.2+rnd()*1.7)}
 for(let x of [-48,-42,-36]){pier(x,-30,1.5,5,1);rail(x-.69,1,-32,4.5,PI/2)}
 pier(-42,-34,16,3,1.35)
 cabin(-44,1.5,-34,6.3,3.91,2.5,cream,teal)
 flush(solid);flush(coast);target=before
}
function peopleAndWildlife(){
 let t=tm,s=S,q=s.lot,p=s.passenger,bus=s.bus
 if(q&&q.state<5){
 let x=q.x,z=q.z
 if(q.state===2)group(x+1.65,1.67,z,PI,()=>car(1,true))
 if(q.state>0)for(let j of [-1,1]){pot(x+j*.52,q.y,z);box(x+j*.52,q.y+.69,z,.86,.14,.61,white);box(x+j*.52,q.y+.82,z,.58,.159,.23,metal,.41)}
 }
 if(p.stage>0&&p.stage<4){let [x,y,z]=passengerXYZ(s);person(x,y,z,4,p.stage==2?0:t*6);box(x+.42,y+.37,z,.45,.68,.27,red);line(x+.32,y+.67,z,x+.43,y+.84,z,.07,navy)}
 if(bus.phase&&coast.visible){
 let x=11+54*(bus.phase==1?1-clamp(bus.age/19):bus.phase==3?-clamp(bus.age/14):0)
 group(x,3.88,-46+5*sin((x+105)/3*.31),PI+.47*cos((x+105)/3*.31),()=>{car(8,true);box(-1.98,.87,0,1.82,1.76,1.35,sunflower);box(-1.98,1.21,0,1.94,.59,1.39,glass)})
 }
 if(s.walk>0){
 let z=1.1+(6-s.walk)*3.24;person(18.99,1.97,z,2,t*6,.91)
 for(let j of [-1,1])box(19.38,2.23,z+.52*j,.16,.62,.58,black)
 box(19.37,2.47,z,.15,.18,1.31,red)}
 if(s.tug>0&&s.ships[5].st=='Inbound'){
 let c=s.ships[5];if(abs(c.x)<36&&c.z>6&&abs(c.x-21)>5){
 group(c.x,sea+.39,c.z+2.51,PI,()=>{box(0,0,0,2.7,.8,1.17,navy);box(0,.71,0,1.21,.71,.97,orange);box(0,1.19,0,.91,.27,.89,glass);box(.15,.21,-.77,1.8,.51,.32,black)})}}
 if(s.events[12]){box(-16,2.07,-9.9,.86,.76,.42,orange);box(-16,2.57,-9.9,.32,.19,.1,navy)}
 if(s.events[14]||s.bell){box(-9,4.05,-12.9,.44,.52,.34,sunflower);box(-9,3.75,-12.9,.61,.12,.38,oak)}
 if(s.events[16])for(let j=0;j<4;j++)pot(-19+j*.89,1.64,-13.8)
 if(s.events[17])box(34+sin(t*.37),sea+.19,7+.91*cos(t*.44),.39,.42,1.22,orange,t*.2)
 if(s.events[18]){box(24+3*sin(t*.41),sea+.15,14+cos(t*.3),.69,.38,1.23,slate,t);box(24+3*sin(t*.41),sea+.44,14.5+cos(t*.3),.5,.48,.51,slate)}
 let dog=-7+1.6*cos(.33*t);box(dog,1.94,-10.06,.81,.41,.44,wood);box(dog+.41,2.23+s.dog*.061,-10.06,.53,.47,.44,oak)
 if(s.dog>0)box(dog-.54,2.15,-10.06,.38,.12,.12,white,0,0,sin(t*11))
 if(s.events[9])for(let j=0;j<8;j++)box(-36+j,1.94,-9.7,.47,.72,.42,j%2?orange:white)
 if(s.season==1&&s.m>501&&s.m<1150&&s.w<4){
 for(let j=0;j<7;j++){let x=13.21+j%3*1.55,z=23.57+floor(j/3)*.43;person(x,1.67,z,j,0,.78)}
 }
 // The western inlet has its own rowing and sailing club.
 if(coast.visible){
 for(let j=0;j<5;j++){
 let a=t*.035+j*.87,x=-49+10*cos(a),z=36+4*sin(a),y=sea+.31+.064*sin(t+j)
 group(x,y,z,a+PI/2,()=>{box(0,0,0,3.7,.54,.94,j%2?white:orange);person(0,.19,0,j,0,.63)
 if(j==0||j==3){for(let k of [-1,1])line(.16,.74,.24*k,.84+sin(t*3),.12+.19*cos(t*3),k*2.1,.073,oak)}
 else{box(.34,1.67,0,.079,3.74,.081,wood);for(let k=0;k<7;k++)box(-.51+k*.12,1+k*.32,0,1.51-k*.22,.35,.081,k<2?red:white)}
 })}
 if(false)for(let i=0;i<3;i++){
 let r=t%156,h=sin(2*r-i*.69);box(-23+3.84*r-i*1.45,sea+h*.8,38+i,1.81,.59,.63,slate,0,0,.49*cos(2*r-i*.69))}
 }
 if(night)for(let i=0;i<31;i++){let a=t*(.48+i*.01)+i*23;seaFx(-23+(i%5)+cos(a)*1.88,sea+.05,-6+sin(a),.28,.055,.103,metal,a)}
}
function glitter(){
 const t=tm
 uniform.dusk.value=1-daylight
 for(let k=0;k<67;k++){let x=-37+k*1.1
 box(x,sea+.11,-8.82,.84,.31,.18,0x44675a)
 if(k%7==0)for(let j=0;j<4;j++)box(x+.09*j,.53+j*.18,-8.76,.13,.126,.12,stone)
 }
 if(night||S.w==5)for(let [x,z,c] of [[-31,17,0xffdc88],[-15,-8,0xffb95a],[5,-8,0xffc664],[18,4,0xff6140],[24,4,0x4ae69c],[14,18,0xffcc69]]){
 for(let i=0;i<15;i++){let a=i/15,m=sin(t*2.1+i*23+x);seaFx(x+.37*m+a*.7,sea+.091,z+a*6,.18+(1-a)*.94*(1+.54*m),.026,.088+abs(m)*.072,c)}
 }
 // Spray drifts across the harbour in bands.
 if(S.w==5||S.fog>.08)for(let k=0;k<83;k++){
 let x=(k*47+t*1.1)%94-47,z=13*sin(k*13)
 if(x>S.front+17)continue
 box(x,.8+sin(k*86+t*.21)*.6,z,7+cos(k)*4,.38,1.31,white,.13,0,0,cloud)}
 for(let j=0;j<14;j++)if(S.drain>.1){let x=-36+j*4;seaFx(x,1.675,-10.62,1.18*S.drain,.025,.67,night?0xffc262:0x80abc0)}
 if(S.snow>.04)for(let k=0;k<55;k++){let i=k%10,j=floor(k/10);box(-17+i*1.58,5.95+.28*j,-14.1-j*.55,1.58*S.snow,.13,.71,white,0,.46)}
 if(P.cam==6||P.cam==13||P.cam==14){
 let c=$('glass').getContext('2d');c.clearRect(0,0,art.w,art.h)
 if(S.rain>.05){
 c.fillStyle='#b2d4e54a';for(let i=0;i<230*S.rain;i++){let x=floor((i*.618%1)*art.w),y=floor(((i*7.281+t*.073)%1)*art.h);c.fillRect(x,y,1,1+i%5)}
 let a=.68*sin(t*2.3);c.fillStyle='#1a3343';for(let k=0;k<art.h*.85;k++)c.fillRect(floor(art.w*.5+k*sin(a)),floor(art.h-k*cos(a)),3,2)}
 }
}


const clips=[[0.069, 4.935, "Kittiwake, Slack Water. Inbound approved, follow the leading lights.", 0], [5.0915, 4.67, "Kittiwake, hold outside the east marks. The channel is occupied.", 0], [9.849, 4.05, "Kittiwake, outbound passage approved. Keep to the fairway.", 0], [13.986500000000001, 3.425, "Kittiwake, reduce to no wake speed inside the harbour.", 0], [17.499, 3.855, "Kittiwake, cleared to enter the basin. Mind the cross current.", 0], [21.441499999999998, 3.355, "Kittiwake, stay on channel twelve for harbour control.", 0], [24.884, 3.945, "Kittiwake, we have you on radar. Proceed at minimum speed.", 0], [28.9165, 3.555, "Kittiwake, approach from the west. The tide has turned.", 0], [32.559000000000005, 3.045, "Kittiwake, stand by for emergency traffic.", 0], [35.691500000000005, 3.05, "Kittiwake, keep a sharp lookout for the dredger.", 0], [38.829, 2.735, "Kittiwake, return to your assigned berth.", 0], [41.651500000000006, 3.43, "Kittiwake, you're clear of the harbour. Safe passage.", 0], [0.069, 4.385, "Kittiwake, bridge control. Road signals red, gates closing.", 1], [4.5415, 3.17, "Kittiwake, the road is clear. Raising the span.", 1], [7.799, 3.09, "Kittiwake, bridge fully open. You may pass.", 1], [10.976500000000001, 2.86, "Kittiwake, stern clear. Lowering the bridge.", 1], [13.924000000000001, 3.93, "Kittiwake, stand by. Engineers are attending a gear fault.", 1], [17.941499999999998, 3.6, "Kittiwake, passage suspended. Bridge under repair.", 1], [21.628999999999998, 2.76, "Kittiwake, keep clear of the counterweight.", 1], [24.476499999999998, 3.605, "Kittiwake, road traffic released. Bridge is down.", 1], [28.169, 3.495, "Kittiwake, request received. Wait for the green light.", 1], [31.7515, 3.1, "Kittiwake, bridge lights are on for low visibility.", 1], [34.939, 3.69, "Kittiwake, bridge test complete. All systems normal.", 1], [38.7165, 3.38, "Kittiwake, full lift requested for mast clearance.", 1], [0.069, 4.21, "Slack Water, Kittiwake inbound. Requesting a bridge lift.", 2], [4.3665, 3.37, "Harbour control, Kittiwake ready for departure.", 2], [7.824, 3.1, "Kittiwake, standing by at the holding buoy.", 2], [11.011500000000002, 2.845, "Kittiwake entering the fairway, dead slow.", 2], [13.944, 2.935, "Kittiwake clear of the bridge. Thank you.", 2], [16.9665, 3.67, "Kittiwake approaching the quay. Stand by for lines.", 2], [20.724, 3.435, "Kittiwake underway. Switching to channel sixteen.", 2], [24.246499999999997, 4.58, "Kittiwake to harbour. Requesting priority passage for rescue.", 2], [28.913999999999998, 3.87, "Kittiwake reporting poor visibility at the outer marks.", 2], [32.871500000000005, 3.955, "Kittiwake to the quay. Requesting fuel and stores.", 2], [36.914, 3.53, "Kittiwake returning to the basin. All aboard.", 2], [40.5315, 2.725, "Kittiwake passing the skerries. Over.", 2], [0.069, 3.759625, "Kittiwake, quay team ready. Bring her alongside.", 3], [3.916125, 3.1571875, "Kittiwake, bow and stern lines secured.", 3], [7.1608125, 3.95025, "Kittiwake, gangway is down. Welcome to Slack Water.", 3], [11.198562500000001, 2.8446875, "Kittiwake, hold for a late passenger.", 3], [14.13075, 3.7589375, "Kittiwake, deck clear. Stand by for the hoist.", 3], [17.9771875, 4.132, "Kittiwake, fuel hose connected. Engines off please.", 3], [22.1966875, 4.3204375, "Kittiwake, final checks complete. Ready to sail.", 3], [26.604625, 3.5285625, "Kittiwake, all lines off. Have a good trip.", 3], [30.2206875, 3.1234375, "Kittiwake, mind the seal on the slipway.", 3], [33.431625000000004, 2.9021875, "Kittiwake, engineering crew on the way.", 3], [36.4213125, 3.1325, "Kittiwake, cargo landed and accounted for.", 3], [39.641312500000005, 3.684, "Kittiwake, gangway up. All passengers aboard.", 3], [0.069, 4.56, "Gannet, Slack Water. Inbound approved, follow the leading lights.", 4], [4.7165, 4.315, "Gannet, hold outside the east marks. The channel is occupied.", 4], [9.119000000000002, 3.685, "Gannet, outbound passage approved. Keep to the fairway.", 4], [12.8915, 3.025, "Gannet, reduce to no wake speed inside the harbour.", 4], [16.004, 3.48, "Gannet, cleared to enter the basin. Mind the cross current.", 4], [19.5715, 2.955, "Gannet, stay on channel twelve for harbour control.", 4], [22.614, 3.56, "Gannet, we have you on radar. Proceed at minimum speed.", 4], [26.261499999999998, 3.195, "Gannet, approach from the west. The tide has turned.", 4], [29.544, 2.625, "Gannet, stand by for emergency traffic.", 4], [32.2565, 2.67, "Gannet, keep a sharp lookout for the dredger.", 4], [35.014, 2.33, "Gannet, return to your assigned berth.", 4], [37.4315, 2.995, "Gannet, you're clear of the harbour. Safe passage.", 4], [0.069, 4.21, "Gannet, bridge control. Road signals red, gates closing.", 5], [4.3665, 3.04, "Gannet, the road is clear. Raising the span.", 5], [7.494, 2.96, "Gannet, bridge fully open. You may pass.", 5], [10.541500000000001, 2.755, "Gannet, stern clear. Lowering the bridge.", 5], [13.384, 3.845, "Gannet, stand by. Engineers are attending a gear fault.", 5], [17.316499999999998, 3.46, "Gannet, passage suspended. Bridge under repair.", 5], [20.864, 2.57, "Gannet, keep clear of the counterweight.", 5], [23.5215, 3.5, "Gannet, road traffic released. Bridge is down.", 5], [27.108999999999998, 3.315, "Gannet, request received. Wait for the green light.", 5], [30.511499999999998, 3.02, "Gannet, bridge lights are on for low visibility.", 5], [33.619, 3.54, "Gannet, bridge test complete. All systems normal.", 5], [37.246500000000005, 3.295, "Gannet, full lift requested for mast clearance.", 5], [0.069, 4.01, "Slack Water, Gannet inbound. Requesting a bridge lift.", 6], [4.1665, 3.165, "Harbour control, Gannet ready for departure.", 6], [7.419, 2.835, "Gannet, standing by at the holding buoy.", 6], [10.341500000000002, 2.67, "Gannet entering the fairway, dead slow.", 6], [13.099, 2.66, "Gannet clear of the bridge. Thank you.", 6], [15.8465, 3.435, "Gannet approaching the quay. Stand by for lines.", 6], [19.369, 3.25, "Gannet underway. Switching to channel sixteen.", 6], [22.7065, 4.35, "Gannet to harbour. Requesting priority passage for rescue.", 6], [27.144, 3.655, "Gannet reporting poor visibility at the outer marks.", 6], [30.886499999999998, 3.76, "Gannet to the quay. Requesting fuel and stores.", 6], [34.734, 3.3, "Gannet returning to the basin. All aboard.", 6], [38.121500000000005, 2.565, "Gannet passing the skerries. Over.", 6], [0.069, 3.3103125, "Gannet, quay team ready. Bring her alongside.", 7], [3.4668125, 2.7011875, "Gannet, bow and stern lines secured.", 7], [6.2555, 3.494625, "Gannet, gangway is down. Welcome to Slack Water.", 7], [9.837625000000001, 2.390875, "Gannet, hold for a late passenger.", 7], [12.316, 3.3063125, "Gannet, deck clear. Stand by for the hoist.", 7], [15.7098125, 3.6781875, "Gannet, fuel hose connected. Engines off please.", 7], [19.4755, 3.8665, "Gannet, final checks complete. Ready to sail.", 7], [23.429499999999997, 3.073375, "Gannet, all lines off. Have a good trip.", 7], [26.590374999999998, 2.666625, "Gannet, mind the seal on the slipway.", 7], [29.3445, 2.449375, "Gannet, engineering crew on the way.", 7], [31.881375, 2.6854375, "Gannet, cargo landed and accounted for.", 7], [34.6543125, 3.229125, "Gannet, gangway up. All passengers aboard.", 7], [0.069, 5.115, "Bollard Four, Slack Water. Inbound approved, follow the leading lights.", 8], [5.2715, 4.845, "Bollard Four, hold outside the east marks. The channel is occupied.", 8], [10.204, 4.215, "Bollard Four, outbound passage approved. Keep to the fairway.", 8], [14.5065, 3.625, "Bollard Four, reduce to no wake speed inside the harbour.", 8], [18.218999999999998, 4.035, "Bollard Four, cleared to enter the basin. Mind the cross current.", 8], [22.3415, 3.53, "Bollard Four, stay on channel twelve for harbour control.", 8], [25.959, 4.115, "Bollard Four, we have you on radar. Proceed at minimum speed.", 8], [30.1615, 3.745, "Bollard Four, approach from the west. The tide has turned.", 8], [33.994, 3.225, "Bollard Four, stand by for emergency traffic.", 8], [37.3065, 3.225, "Bollard Four, keep a sharp lookout for the dredger.", 8], [40.619, 2.91, "Bollard Four, return to your assigned berth.", 8], [43.6165, 3.61, "Bollard Four, you're clear of the harbour. Safe passage.", 8], [0.069, 4.48, "Bollard Four, bridge control. Road signals red, gates closing.", 9], [4.6365, 3.3, "Bollard Four, the road is clear. Raising the span.", 9], [8.024000000000001, 3.185, "Bollard Four, bridge fully open. You may pass.", 9], [11.2965, 2.965, "Bollard Four, stern clear. Lowering the bridge.", 9], [14.349, 4.035, "Bollard Four, stand by. Engineers are attending a gear fault.", 9], [18.4715, 3.67, "Bollard Four, passage suspended. Bridge under repair.", 9], [22.229, 2.87, "Bollard Four, keep clear of the counterweight.", 9], [25.1865, 3.75, "Bollard Four, road traffic released. Bridge is down.", 9], [29.023999999999997, 3.635, "Bollard Four, request received. Wait for the green light.", 9], [32.746500000000005, 3.19, "Bollard Four, bridge lights are on for low visibility.", 9], [36.024, 3.785, "Bollard Four, bridge test complete. All systems normal.", 9], [39.8965, 3.535, "Bollard Four, full lift requested for mast clearance.", 9], [0.069, 4.465, "Slack Water, Bollard Four inbound. Requesting a bridge lift.", 10], [4.6215, 3.355, "Harbour control, Bollard Four ready for departure.", 10], [8.064, 3.25, "Bollard Four, standing by at the holding buoy.", 10], [11.4015, 2.985, "Bollard Four entering the fairway, dead slow.", 10], [14.474, 2.995, "Bollard Four clear of the bridge. Thank you.", 10], [17.5565, 3.86, "Bollard Four approaching the quay. Stand by for lines.", 10], [21.503999999999998, 3.6, "Bollard Four underway. Switching to channel sixteen.", 10], [25.191499999999998, 4.535, "Bollard Four to harbour. Requesting priority passage for rescue.", 10], [29.814, 3.855, "Bollard Four reporting poor visibility at the outer marks.", 10], [33.7565, 3.845, "Bollard Four to the quay. Requesting fuel and stores.", 10], [37.689, 3.505, "Bollard Four returning to the basin. All aboard.", 10], [41.2815, 2.71, "Bollard Four passing the skerries. Over.", 10], [0.069, 3.744625, "Bollard Four, quay team ready. Bring her alongside.", 11], [3.901125, 3.1321875, "Bollard Four, bow and stern lines secured.", 11], [7.1208124999999995, 3.924625, "Bollard Four, gangway is down. Welcome to Slack Water.", 11], [11.1329375, 2.8203125, "Bollard Four, hold for a late passenger.", 11], [14.040750000000001, 3.7461875, "Bollard Four, deck clear. Stand by for the hoist.", 11], [17.8744375, 4.107375, "Bollard Four, fuel hose connected. Engines off please.", 11], [22.0693125, 4.307625, "Bollard Four, final checks complete. Ready to sail.", 11], [26.4644375, 3.4918125, "Bollard Four, all lines off. Have a good trip.", 11], [30.04375, 3.0985, "Bollard Four, mind the seal on the slipway.", 11], [33.22975, 2.8870625, "Bollard Four, engineering crew on the way.", 11], [36.2043125, 3.11825, "Bollard Four, cargo landed and accounted for.", 11], [39.4100625, 3.658625, "Bollard Four, gangway up. All passengers aboard.", 11], [0.069, 5.065, "Pilot One, Slack Water. Inbound approved, follow the leading lights.", 12], [5.2215, 4.79, "Pilot One, hold outside the east marks. The channel is occupied.", 12], [10.099, 4.125, "Pilot One, outbound passage approved. Keep to the fairway.", 12], [14.3115, 3.545, "Pilot One, reduce to no wake speed inside the harbour.", 12], [17.944, 3.98, "Pilot One, cleared to enter the basin. Mind the cross current.", 12], [22.011499999999998, 3.475, "Pilot One, stay on channel twelve for harbour control.", 12], [25.573999999999998, 4.06, "Pilot One, we have you on radar. Proceed at minimum speed.", 12], [29.7215, 3.68, "Pilot One, approach from the west. The tide has turned.", 12], [33.489000000000004, 3.17, "Pilot One, stand by for emergency traffic.", 12], [36.746500000000005, 3.17, "Pilot One, keep a sharp lookout for the dredger.", 12], [40.004000000000005, 2.835, "Pilot One, return to your assigned berth.", 12], [42.926500000000004, 3.55, "Pilot One, you're clear of the harbour. Safe passage.", 12], [0.069, 4.39, "Pilot One, bridge control. Road signals red, gates closing.", 13], [4.5465, 3.2, "Pilot One, the road is clear. Raising the span.", 13], [7.834, 3.095, "Pilot One, bridge fully open. You may pass.", 13], [11.0165, 2.85, "Pilot One, stern clear. Lowering the bridge.", 13], [13.954, 3.92, "Pilot One, stand by. Engineers are attending a gear fault.", 13], [17.961499999999997, 3.59, "Pilot One, passage suspended. Bridge under repair.", 13], [21.639, 2.79, "Pilot One, keep clear of the counterweight.", 13], [24.5165, 3.605, "Pilot One, road traffic released. Bridge is down.", 13], [28.209, 3.495, "Pilot One, request received. Wait for the green light.", 13], [31.7915, 3.1, "Pilot One, bridge lights are on for low visibility.", 13], [34.979, 3.675, "Pilot One, bridge test complete. All systems normal.", 13], [38.7415, 3.45, "Pilot One, full lift requested for mast clearance.", 13], [0.069, 4.345, "Slack Water, Pilot One inbound. Requesting a bridge lift.", 14], [4.5015, 3.49, "Harbour control, Pilot One ready for departure.", 14], [8.079, 3.145, "Pilot One, standing by at the holding buoy.", 14], [11.3115, 2.97, "Pilot One entering the fairway, dead slow.", 14], [14.369000000000002, 2.975, "Pilot One clear of the bridge. Thank you.", 14], [17.4315, 3.775, "Pilot One approaching the quay. Stand by for lines.", 14], [21.294, 3.545, "Pilot One underway. Switching to channel sixteen.", 14], [24.9265, 4.55, "Pilot One to harbour. Requesting priority passage for rescue.", 14], [29.564, 3.86, "Pilot One reporting poor visibility at the outer marks.", 14], [33.511500000000005, 3.915, "Pilot One to the quay. Requesting fuel and stores.", 14], [37.514, 3.5, "Pilot One returning to the basin. All aboard.", 14], [41.1015, 2.745, "Pilot One passing the skerries. Over.", 14], [0.069, 3.766875, "Pilot One, quay team ready. Bring her alongside.", 15], [3.923375, 3.156, "Pilot One, bow and stern lines secured.", 15], [7.166875, 3.95875, "Pilot One, gangway is down. Welcome to Slack Water.", 15], [11.213125000000002, 2.84425, "Pilot One, hold for a late passenger.", 15], [14.144875, 3.7698125, "Pilot One, deck clear. Stand by for the hoist.", 15], [18.002187499999998, 4.130625, "Pilot One, fuel hose connected. Engines off please.", 15], [22.2203125, 4.3308125, "Pilot One, final checks complete. Ready to sail.", 15], [26.638624999999998, 3.534625, "Pilot One, all lines off. Have a good trip.", 15], [30.260749999999998, 3.1219375, "Pilot One, mind the seal on the slipway.", 15], [33.4701875, 2.9096875, "Pilot One, engineering crew on the way.", 15], [36.467375000000004, 3.1403125, "Pilot One, cargo landed and accounted for.", 15], [39.6951875, 3.6928125, "Pilot One, gangway up. All passengers aboard.", 15], [0.069, 5.145, "Skimmer Nine, Slack Water. Inbound approved, follow the leading lights.", 16], [5.3015, 4.855, "Skimmer Nine, hold outside the east marks. The channel is occupied.", 16], [10.244000000000002, 4.29, "Skimmer Nine, outbound passage approved. Keep to the fairway.", 16], [14.621500000000001, 3.63, "Skimmer Nine, reduce to no wake speed inside the harbour.", 16], [18.339, 4.045, "Skimmer Nine, cleared to enter the basin. Mind the cross current.", 16], [22.4715, 3.545, "Skimmer Nine, stay on channel twelve for harbour control.", 16], [26.104, 4.125, "Skimmer Nine, we have you on radar. Proceed at minimum speed.", 16], [30.316499999999998, 3.8, "Skimmer Nine, approach from the west. The tide has turned.", 16], [34.204, 3.235, "Skimmer Nine, stand by for emergency traffic.", 16], [37.526500000000006, 3.235, "Skimmer Nine, keep a sharp lookout for the dredger.", 16], [40.849000000000004, 2.92, "Skimmer Nine, return to your assigned berth.", 16], [43.856500000000004, 3.62, "Skimmer Nine, you're clear of the harbour. Safe passage.", 16], [0.069, 4.465, "Skimmer Nine, bridge control. Road signals red, gates closing.", 17], [4.6215, 3.3, "Skimmer Nine, the road is clear. Raising the span.", 17], [8.009, 3.17, "Skimmer Nine, bridge fully open. You may pass.", 17], [11.2665, 2.915, "Skimmer Nine, stern clear. Lowering the bridge.", 17], [14.269, 3.985, "Skimmer Nine, stand by. Engineers are attending a gear fault.", 17], [18.3415, 3.655, "Skimmer Nine, passage suspended. Bridge under repair.", 17], [22.084, 2.855, "Skimmer Nine, keep clear of the counterweight.", 17], [25.0265, 3.7, "Skimmer Nine, road traffic released. Bridge is down.", 17], [28.814, 3.595, "Skimmer Nine, request received. Wait for the green light.", 17], [32.496500000000005, 3.175, "Skimmer Nine, bridge lights are on for low visibility.", 17], [35.759, 3.75, "Skimmer Nine, bridge test complete. All systems normal.", 17], [39.596500000000006, 3.515, "Skimmer Nine, full lift requested for mast clearance.", 17], [0.069, 4.495, "Slack Water, Skimmer Nine inbound. Requesting a bridge lift.", 18], [4.6514999999999995, 3.585, "Harbour control, Skimmer Nine ready for departure.", 18], [8.324000000000002, 3.235, "Skimmer Nine, standing by at the holding buoy.", 18], [11.646500000000001, 2.995, "Skimmer Nine entering the fairway, dead slow.", 18], [14.729000000000001, 3.03, "Skimmer Nine clear of the bridge. Thank you.", 18], [17.8465, 3.78, "Skimmer Nine approaching the quay. Stand by for lines.", 18], [21.714, 3.57, "Skimmer Nine underway. Switching to channel sixteen.", 18], [25.371499999999997, 4.615, "Skimmer Nine to harbour. Requesting priority passage for rescue.", 18], [30.073999999999998, 3.855, "Skimmer Nine reporting poor visibility at the outer marks.", 18], [34.0165, 3.975, "Skimmer Nine to the quay. Requesting fuel and stores.", 18], [38.079, 3.475, "Skimmer Nine returning to the basin. All aboard.", 18], [41.6415, 2.745, "Skimmer Nine passing the skerries. Over.", 18], [0.069, 3.8166875, "Skimmer Nine, quay team ready. Bring her alongside.", 19], [3.9731875, 3.204125, "Skimmer Nine, bow and stern lines secured.", 19], [7.2648125, 3.9959375, "Skimmer Nine, gangway is down. Welcome to Slack Water.", 19], [11.34825, 2.8920625, "Skimmer Nine, hold for a late passenger.", 19], [14.3278125, 3.81825, "Skimmer Nine, deck clear. Stand by for the hoist.", 19], [18.233562499999998, 4.1784375, "Skimmer Nine, fuel hose connected. Engines off please.", 19], [22.499499999999998, 4.3786875, "Skimmer Nine, final checks complete. Ready to sail.", 19], [26.965687499999998, 3.5728125, "Skimmer Nine, all lines off. Have a good trip.", 19], [30.625999999999998, 3.170375, "Skimmer Nine, mind the seal on the slipway.", 19], [33.883875, 2.9588125, "Skimmer Nine, engineering crew on the way.", 19], [36.9301875, 3.1895625, "Skimmer Nine, cargo landed and accounted for.", 19], [40.20725, 3.73, "Skimmer Nine, gangway up. All passengers aboard.", 19], [0.069, 5.11, "Coaster Four, Slack Water. Inbound approved, follow the leading lights.", 20], [5.2665, 4.84, "Coaster Four, hold outside the east marks. The channel is occupied.", 20], [10.194, 4.21, "Coaster Four, outbound passage approved. Keep to the fairway.", 20], [14.4915, 3.595, "Coaster Four, reduce to no wake speed inside the harbour.", 20], [18.174, 4.03, "Coaster Four, cleared to enter the basin. Mind the cross current.", 20], [22.2915, 3.53, "Coaster Four, stay on channel twelve for harbour control.", 20], [25.909, 4.11, "Coaster Four, we have you on radar. Proceed at minimum speed.", 20], [30.1065, 3.715, "Coaster Four, approach from the west. The tide has turned.", 20], [33.909000000000006, 3.22, "Coaster Four, stand by for emergency traffic.", 20], [37.2165, 3.22, "Coaster Four, keep a sharp lookout for the dredger.", 20], [40.524, 2.88, "Coaster Four, return to your assigned berth.", 20], [43.4915, 3.605, "Coaster Four, you're clear of the harbour. Safe passage.", 20], [0.069, 4.595, "Coaster Four, bridge control. Road signals red, gates closing.", 21], [4.7515, 3.425, "Coaster Four, the road is clear. Raising the span.", 21], [8.264000000000001, 3.3, "Coaster Four, bridge fully open. You may pass.", 21], [11.6515, 3.08, "Coaster Four, stern clear. Lowering the bridge.", 21], [14.819, 4.15, "Coaster Four, stand by. Engineers are attending a gear fault.", 21], [19.0565, 3.79, "Coaster Four, passage suspended. Bridge under repair.", 21], [22.933999999999997, 2.985, "Coaster Four, keep clear of the counterweight.", 21], [26.0065, 3.865, "Coaster Four, road traffic released. Bridge is down.", 21], [29.959, 3.76, "Coaster Four, request received. Wait for the green light.", 21], [33.8065, 3.305, "Coaster Four, bridge lights are on for low visibility.", 21], [37.199000000000005, 3.9, "Coaster Four, bridge test complete. All systems normal.", 21], [41.1865, 3.65, "Coaster Four, full lift requested for mast clearance.", 21], [0.069, 4.61, "Slack Water, Coaster Four inbound. Requesting a bridge lift.", 22], [4.7665, 3.515, "Harbour control, Coaster Four ready for departure.", 22], [8.369000000000002, 3.445, "Coaster Four, standing by at the holding buoy.", 22], [11.9015, 3.155, "Coaster Four entering the fairway, dead slow.", 22], [15.144, 3.06, "Coaster Four clear of the bridge. Thank you.", 22], [18.2915, 3.98, "Coaster Four approaching the quay. Stand by for lines.", 22], [22.358999999999998, 3.785, "Coaster Four underway. Switching to channel sixteen.", 22], [26.2315, 4.61, "Coaster Four to harbour. Requesting priority passage for rescue.", 22], [30.929, 3.965, "Coaster Four reporting poor visibility at the outer marks.", 22], [34.981500000000004, 3.98, "Coaster Four to the quay. Requesting fuel and stores.", 22], [39.049, 3.64, "Coaster Four returning to the basin. All aboard.", 22], [42.776500000000006, 2.875, "Coaster Four passing the skerries. Over.", 22], [0.069, 3.9114375, "Coaster Four, quay team ready. Bring her alongside.", 23], [4.0679375, 3.299, "Coaster Four, bow and stern lines secured.", 23], [7.4544375, 4.0943125, "Coaster Four, gangway is down. Welcome to Slack Water.", 23], [11.63625, 2.987125, "Coaster Four, hold for a late passenger.", 23], [14.710875000000001, 3.9130625, "Coaster Four, deck clear. Stand by for the hoist.", 23], [18.7114375, 4.2769375, "Coaster Four, fuel hose connected. Engines off please.", 23], [23.075875, 4.4655, "Coaster Four, final checks complete. Ready to sail.", 23], [27.628875, 3.6586875, "Coaster Four, all lines off. Have a good trip.", 23], [31.3750625, 3.2651875, "Coaster Four, mind the seal on the slipway.", 23], [34.72775, 3.0571875, "Coaster Four, engineering crew on the way.", 23], [37.872437500000004, 3.288, "Coaster Four, cargo landed and accounted for.", 23], [41.247937500000006, 3.82825, "Coaster Four, gangway up. All passengers aboard.", 23], [0.069, 5.05, "Lifeboat One, Slack Water. Inbound approved, follow the leading lights.", 24], [5.2065, 4.955, "Lifeboat One, hold outside the east marks. The channel is occupied.", 24], [10.249, 4.21, "Lifeboat One, outbound passage approved. Keep to the fairway.", 24], [14.5465, 3.675, "Lifeboat One, reduce to no wake speed inside the harbour.", 24], [18.308999999999997, 4.11, "Lifeboat One, cleared to enter the basin. Mind the cross current.", 24], [22.5065, 3.605, "Lifeboat One, stay on channel twelve for harbour control.", 24], [26.198999999999998, 4.19, "Lifeboat One, we have you on radar. Proceed at minimum speed.", 24], [30.476499999999998, 3.81, "Lifeboat One, approach from the west. The tide has turned.", 24], [34.374, 3.28, "Lifeboat One, stand by for emergency traffic.", 24], [37.7415, 3.3, "Lifeboat One, keep a sharp lookout for the dredger.", 24], [41.129000000000005, 2.965, "Lifeboat One, return to your assigned berth.", 24], [44.1815, 3.645, "Lifeboat One, you're clear of the harbour. Safe passage.", 24], [0.069, 4.815, "Lifeboat One, bridge control. Road signals red, gates closing.", 25], [4.9715, 3.62, "Lifeboat One, the road is clear. Raising the span.", 25], [8.679, 3.515, "Lifeboat One, bridge fully open. You may pass.", 25], [12.281500000000001, 3.275, "Lifeboat One, stern clear. Lowering the bridge.", 25], [15.644, 4.345, "Lifeboat One, stand by. Engineers are attending a gear fault.", 25], [20.0765, 4.025, "Lifeboat One, passage suspended. Bridge under repair.", 25], [24.189, 3.175, "Lifeboat One, keep clear of the counterweight.", 25], [27.4515, 4.03, "Lifeboat One, road traffic released. Bridge is down.", 25], [31.569, 3.925, "Lifeboat One, request received. Wait for the green light.", 25], [35.581500000000005, 3.52, "Lifeboat One, bridge lights are on for low visibility.", 25], [39.189, 4.1, "Lifeboat One, bridge test complete. All systems normal.", 25], [43.3765, 3.89, "Lifeboat One, full lift requested for mast clearance.", 25], [0.069, 4.74, "Slack Water, Lifeboat One inbound. Requesting a bridge lift.", 26], [4.8965, 3.77, "Harbour control, Lifeboat One ready for departure.", 26], [8.754000000000001, 3.49, "Lifeboat One, standing by at the holding buoy.", 26], [12.3315, 3.405, "Lifeboat One entering the fairway, dead slow.", 26], [15.824000000000002, 3.385, "Lifeboat One clear of the bridge. Thank you.", 26], [19.296499999999998, 4.26, "Lifeboat One approaching the quay. Stand by for lines.", 26], [23.644, 3.98, "Lifeboat One underway. Switching to channel sixteen.", 26], [27.711499999999997, 5.025, "Lifeboat One to harbour. Requesting priority passage for rescue.", 26], [32.824000000000005, 4.355, "Lifeboat One reporting poor visibility at the outer marks.", 26], [37.2665, 4.37, "Lifeboat One to the quay. Requesting fuel and stores.", 26], [41.724000000000004, 3.925, "Lifeboat One returning to the basin. All aboard.", 26], [45.7365, 3.16, "Lifeboat One passing the skerries. Over.", 26], [0.069, 3.8905, "Lifeboat One, quay team ready. Bring her alongside.", 27], [4.047000000000001, 3.292, "Lifeboat One, bow and stern lines secured.", 27], [7.4265, 3.9336875, "Lifeboat One, gangway is down. Welcome to Slack Water.", 27], [11.4476875, 2.980625, "Lifeboat One, hold for a late passenger.", 27], [14.515812500000001, 3.893875, "Lifeboat One, deck clear. Stand by for the hoist.", 27], [18.4971875, 4.1159375, "Lifeboat One, fuel hose connected. Engines off please.", 27], [22.700625, 4.3045625, "Lifeboat One, final checks complete. Ready to sail.", 27], [27.0926875, 3.6608125, "Lifeboat One, all lines off. Have a good trip.", 27], [30.840999999999998, 3.24575, "Lifeboat One, mind the seal on the slipway.", 27], [34.17425, 2.8998125, "Lifeboat One, engineering crew on the way.", 27], [37.1615625, 3.1239375, "Lifeboat One, cargo landed and accounted for.", 27], [40.373000000000005, 3.6684375, "Lifeboat One, gangway up. All passengers aboard.", 27], [0.069, 4.98, "Scoop Six, Slack Water. Inbound approved, follow the leading lights.", 28], [5.1365, 4.78, "Scoop Six, hold outside the east marks. The channel is occupied.", 28], [10.004000000000001, 4.125, "Scoop Six, outbound passage approved. Keep to the fairway.", 28], [14.216500000000002, 3.51, "Scoop Six, reduce to no wake speed inside the harbour.", 28], [17.814, 3.93, "Scoop Six, cleared to enter the basin. Mind the cross current.", 28], [21.8315, 3.425, "Scoop Six, stay on channel twelve for harbour control.", 28], [25.343999999999998, 4.02, "Scoop Six, we have you on radar. Proceed at minimum speed.", 28], [29.4515, 3.64, "Scoop Six, approach from the west. The tide has turned.", 28], [33.179, 3.1, "Scoop Six, stand by for emergency traffic.", 28], [36.3665, 3.125, "Scoop Six, keep a sharp lookout for the dredger.", 28], [39.579, 2.8, "Scoop Six, return to your assigned berth.", 28], [42.4665, 3.47, "Scoop Six, you're clear of the harbour. Safe passage.", 28], [0.069, 4.755, "Scoop Six, bridge control. Road signals red, gates closing.", 29], [4.9115, 3.555, "Scoop Six, the road is clear. Raising the span.", 29], [8.554, 3.49, "Scoop Six, bridge fully open. You may pass.", 29], [12.1315, 3.24, "Scoop Six, stern clear. Lowering the bridge.", 29], [15.459000000000001, 4.31, "Scoop Six, stand by. Engineers are attending a gear fault.", 29], [19.8565, 3.92, "Scoop Six, passage suspended. Bridge under repair.", 29], [23.864, 3.115, "Scoop Six, keep clear of the counterweight.", 29], [27.066499999999998, 4.0, "Scoop Six, road traffic released. Bridge is down.", 29], [31.154, 3.885, "Scoop Six, request received. Wait for the green light.", 29], [35.1265, 3.46, "Scoop Six, bridge lights are on for low visibility.", 29], [38.674, 4.09, "Scoop Six, bridge test complete. All systems normal.", 29], [42.8515, 3.79, "Scoop Six, full lift requested for mast clearance.", 29], [0.069, 4.44, "Slack Water, Scoop Six inbound. Requesting a bridge lift.", 30], [4.5965, 3.615, "Harbour control, Scoop Six ready for departure.", 30], [8.299000000000001, 3.075, "Scoop Six, standing by at the holding buoy.", 30], [11.461500000000001, 3.035, "Scoop Six entering the fairway, dead slow.", 30], [14.584000000000001, 2.905, "Scoop Six clear of the bridge. Thank you.", 30], [17.5765, 3.855, "Scoop Six approaching the quay. Stand by for lines.", 30], [21.519, 3.59, "Scoop Six underway. Switching to channel sixteen.", 30], [25.1965, 4.55, "Scoop Six to harbour. Requesting priority passage for rescue.", 30], [29.834, 3.925, "Scoop Six reporting poor visibility at the outer marks.", 30], [33.846500000000006, 3.885, "Scoop Six to the quay. Requesting fuel and stores.", 30], [37.819, 3.5, "Scoop Six returning to the basin. All aboard.", 30], [41.4065, 2.83, "Scoop Six passing the skerries. Over.", 30], [0.069, 3.89625, "Scoop Six, quay team ready. Bring her alongside.", 31], [4.0527500000000005, 3.2930625, "Scoop Six, bow and stern lines secured.", 31], [7.4333124999999995, 4.0869375, "Scoop Six, gangway is down. Welcome to Slack Water.", 31], [11.607750000000001, 2.98125, "Scoop Six, hold for a late passenger.", 31], [14.6765, 3.89575, "Scoop Six, deck clear. Stand by for the hoist.", 31], [18.65975, 4.267, "Scoop Six, fuel hose connected. Engines off please.", 31], [23.01425, 4.456, "Scoop Six, final checks complete. Ready to sail.", 31], [27.55775, 3.6559375, "Scoop Six, all lines off. Have a good trip.", 31], [31.301187499999997, 3.2480625, "Scoop Six, mind the seal on the slipway.", 31], [34.63675, 3.06975, "Scoop Six, engineering crew on the way.", 31], [37.794000000000004, 3.2690625, "Scoop Six, cargo landed and accounted for.", 31], [41.1505625, 3.8206875, "Scoop Six, gangway up. All passengers aboard.", 31], [0.069, 4.745, "Tern Two, Slack Water. Inbound approved, follow the leading lights.", 32], [4.9014999999999995, 4.49, "Tern Two, hold outside the east marks. The channel is occupied.", 32], [9.479000000000001, 3.995, "Tern Two, outbound passage approved. Keep to the fairway.", 32], [13.5615, 3.29, "Tern Two, reduce to no wake speed inside the harbour.", 32], [16.939, 3.675, "Tern Two, cleared to enter the basin. Mind the cross current.", 32], [20.7015, 3.175, "Tern Two, stay on channel twelve for harbour control.", 32], [23.964, 3.79, "Tern Two, we have you on radar. Proceed at minimum speed.", 32], [27.8415, 3.545, "Tern Two, approach from the west. The tide has turned.", 32], [31.474, 2.815, "Tern Two, stand by for emergency traffic.", 32], [34.3765, 2.88, "Tern Two, keep a sharp lookout for the dredger.", 32], [37.344, 2.595, "Tern Two, return to your assigned berth.", 32], [40.026500000000006, 3.26, "Tern Two, you're clear of the harbour. Safe passage.", 32], [0.069, 4.31, "Tern Two, bridge control. Road signals red, gates closing.", 33], [4.4665, 3.04, "Tern Two, the road is clear. Raising the span.", 33], [7.594, 3.015, "Tern Two, bridge fully open. You may pass.", 33], [10.6965, 2.675, "Tern Two, stern clear. Lowering the bridge.", 33], [13.459000000000001, 3.745, "Tern Two, stand by. Engineers are attending a gear fault.", 33], [17.2915, 3.48, "Tern Two, passage suspended. Bridge under repair.", 33], [20.858999999999998, 2.61, "Tern Two, keep clear of the counterweight.", 33], [23.5565, 3.54, "Tern Two, road traffic released. Bridge is down.", 33], [27.183999999999997, 3.37, "Tern Two, request received. Wait for the green light.", 33], [30.6415, 3.0, "Tern Two, bridge lights are on for low visibility.", 33], [33.729, 3.6, "Tern Two, bridge test complete. All systems normal.", 33], [37.4165, 3.215, "Tern Two, full lift requested for mast clearance.", 33], [0.069, 3.96, "Slack Water, Tern Two inbound. Requesting a bridge lift.", 34], [4.1165, 3.18, "Harbour control, Tern Two ready for departure.", 34], [7.384, 2.805, "Tern Two, standing by at the holding buoy.", 34], [10.2765, 2.81, "Tern Two entering the fairway, dead slow.", 34], [13.174000000000001, 2.765, "Tern Two clear of the bridge. Thank you.", 34], [16.0265, 3.61, "Tern Two approaching the quay. Stand by for lines.", 34], [19.724, 3.35, "Tern Two underway. Switching to channel sixteen.", 34], [23.1615, 4.47, "Tern Two to harbour. Requesting priority passage for rescue.", 34], [27.718999999999998, 3.795, "Tern Two reporting poor visibility at the outer marks.", 34], [31.601499999999998, 3.835, "Tern Two to the quay. Requesting fuel and stores.", 34], [35.524, 3.395, "Tern Two returning to the basin. All aboard.", 34], [39.0065, 2.695, "Tern Two passing the skerries. Over.", 34], [0.069, 3.5534375, "Tern Two, quay team ready. Bring her alongside.", 35], [3.7099375, 2.9425, "Tern Two, bow and stern lines secured.", 35], [6.7399375, 3.739625, "Tern Two, gangway is down. Welcome to Slack Water.", 35], [10.5670625, 2.6316875, "Tern Two, hold for a late passenger.", 35], [13.28625, 3.5569375, "Tern Two, deck clear. Stand by for the hoist.", 35], [16.930687499999998, 3.9226875, "Tern Two, fuel hose connected. Engines off please.", 35], [20.940875, 4.111875, "Tern Two, final checks complete. Ready to sail.", 35], [25.140249999999998, 3.3239375, "Tern Two, all lines off. Have a good trip.", 35], [28.5516875, 2.9086875, "Tern Two, mind the seal on the slipway.", 35], [31.547874999999998, 2.7064375, "Tern Two, engineering crew on the way.", 35], [34.3418125, 2.9216875, "Tern Two, cargo landed and accounted for.", 35], [37.351, 3.4733125, "Tern Two, gangway up. All passengers aboard.", 35], [0.069, 4.94, "Rib Seven, Slack Water. Inbound approved, follow the leading lights.", 36], [5.0965, 4.675, "Rib Seven, hold outside the east marks. The channel is occupied.", 36], [9.859, 4.105, "Rib Seven, outbound passage approved. Keep to the fairway.", 36], [14.0515, 3.43, "Rib Seven, reduce to no wake speed inside the harbour.", 36], [17.569, 3.865, "Rib Seven, cleared to enter the basin. Mind the cross current.", 36], [21.5215, 3.315, "Rib Seven, stay on channel twelve for harbour control.", 36], [24.924, 3.96, "Rib Seven, we have you on radar. Proceed at minimum speed.", 36], [28.9715, 3.61, "Rib Seven, approach from the west. The tide has turned.", 36], [32.669000000000004, 2.99, "Rib Seven, stand by for emergency traffic.", 36], [35.746500000000005, 3.05, "Rib Seven, keep a sharp lookout for the dredger.", 36], [38.884, 2.72, "Rib Seven, return to your assigned berth.", 36], [41.691500000000005, 3.4, "Rib Seven, you're clear of the harbour. Safe passage.", 36], [0.069, 4.285, "Rib Seven, bridge control. Road signals red, gates closing.", 37], [4.4415, 3.1, "Rib Seven, the road is clear. Raising the span.", 37], [7.629, 3.035, "Rib Seven, bridge fully open. You may pass.", 37], [10.7515, 2.85, "Rib Seven, stern clear. Lowering the bridge.", 37], [13.689, 3.935, "Rib Seven, stand by. Engineers are attending a gear fault.", 37], [17.711499999999997, 3.53, "Rib Seven, passage suspended. Bridge under repair.", 37], [21.329, 2.655, "Rib Seven, keep clear of the counterweight.", 37], [24.0715, 3.56, "Rib Seven, road traffic released. Bridge is down.", 37], [27.718999999999998, 3.38, "Rib Seven, request received. Wait for the green light.", 37], [31.1865, 3.095, "Rib Seven, bridge lights are on for low visibility.", 37], [34.369, 3.615, "Rib Seven, bridge test complete. All systems normal.", 37], [38.0715, 3.41, "Rib Seven, full lift requested for mast clearance.", 37], [0.069, 4.315, "Slack Water, Rib Seven inbound. Requesting a bridge lift.", 38], [4.4715, 3.405, "Harbour control, Rib Seven ready for departure.", 38], [7.9639999999999995, 3.115, "Rib Seven, standing by at the holding buoy.", 38], [11.166500000000001, 2.885, "Rib Seven entering the fairway, dead slow.", 38], [14.139000000000001, 2.815, "Rib Seven clear of the bridge. Thank you.", 38], [17.0415, 3.71, "Rib Seven approaching the quay. Stand by for lines.", 38], [20.839, 3.49, "Rib Seven underway. Switching to channel sixteen.", 38], [24.4165, 4.51, "Rib Seven to harbour. Requesting priority passage for rescue.", 38], [29.014, 3.885, "Rib Seven reporting poor visibility at the outer marks.", 38], [32.9865, 3.91, "Rib Seven to the quay. Requesting fuel and stores.", 38], [36.984, 3.515, "Rib Seven returning to the basin. All aboard.", 38], [40.5865, 2.68, "Rib Seven passing the skerries. Over.", 38], [0.069, 3.545, "Rib Seven, quay team ready. Bring her alongside.", 39], [3.7015, 2.947, "Rib Seven, bow and stern lines secured.", 39], [6.736, 3.7380625, "Rib Seven, gangway is down. Welcome to Slack Water.", 39], [10.5615625, 2.6361875, "Rib Seven, hold for a late passenger.", 39], [13.285250000000001, 3.5523125, "Rib Seven, deck clear. Stand by for the hoist.", 39], [16.9250625, 3.921375, "Rib Seven, fuel hose connected. Engines off please.", 39], [20.9339375, 4.1098125, "Rib Seven, final checks complete. Ready to sail.", 39], [25.131249999999998, 3.319875, "Rib Seven, all lines off. Have a good trip.", 39], [28.538625, 2.9123125, "Rib Seven, mind the seal on the slipway.", 39], [31.5384375, 2.6928125, "Rib Seven, engineering crew on the way.", 39], [34.31875, 2.928875, "Rib Seven, cargo landed and accounted for.", 39], [37.335125000000005, 3.4726875, "Rib Seven, gangway up. All passengers aboard.", 39], [0.069, 4.805, "All stations, a distress call off the headland. Keep channel sixteen clear.", 40], [4.9615, 4.455, "All stations. Rescue exercise in progress. This is a drill.", 40], [9.504000000000001, 4.08, "All stations, attention. There is a fault on the lifting bridge.", 40], [13.6715, 3.395, "All stations. Regatta traffic in the outer sound.", 40], [17.154, 2.965, "Slack Water. Flood tide setting east.", 40], [20.2065, 2.83, "Slack Water. Ebb tide setting west.", 40], [23.124, 3.9, "Slack Water marine weather. Clear skies and good visibility.", 40], [27.1115, 3.995, "Slack Water marine weather. Broken cloud. Visibility good.", 40], [31.194, 4.125, "Slack Water marine weather. Overcast. Moderate conditions.", 40], [35.4065, 3.77, "Slack Water marine weather. Light rain crossing the sound.", 40], [39.264, 4.29, "Slack Water marine weather. Heavy rain and spray. Visibility poor.", 40], [43.6415, 4.365, "Slack Water marine weather. Fog warning. Radar approaches only.", 40], [0.069, 5.22, "Slack Water marine weather. Thunderstorms. Suspend all crane operations.", 41], [5.3765, 4.465, "Slack Water marine weather. Gale warning. Secure all mooring lines.", 41], [9.929, 3.925, "Slack Water marine weather. Winter showers. Ice on the quay.", 41], [13.941500000000001, 3.39, "Kittiwake here. Copy the clearance. Moving now.", 41], [17.419, 2.88, "Kittiwake copies. Holding position.", 41], [20.386499999999998, 3.825, "Kittiwake, wait at the outer marks. Traffic in the fairway.", 41], [24.299, 3.86, "Kittiwake, clearance confirmed. Come ahead at dead slow.", 41], [28.246499999999997, 4.68, "Slack Water, this is Kittiwake. Returning to harbour. Request a berth.", 41], [33.014, 3.565, "Kittiwake, keep well clear until the span is locked.", 41], [36.6665, 3.775, "Kittiwake to the bridge. Stern clear. Much obliged.", 41], [40.529, 3.24, "Gannet here. Copy the clearance. Moving now.", 41], [43.856500000000004, 2.63, "Gannet copies. Holding position.", 41], [0.069, 3.355, "Gannet, wait at the outer marks. Traffic in the fairway.", 42], [3.5115, 3.485, "Gannet, clearance confirmed. Come ahead at dead slow.", 42], [7.084, 4.41, "Slack Water, this is Gannet. Returning to harbour. Request a berth.", 42], [11.5815, 3.375, "Gannet, keep well clear until the span is locked.", 42], [15.044, 3.54, "Gannet to the bridge. Stern clear. Much obliged.", 42], [18.671499999999998, 3.57, "Bollard Four here. Copy the clearance. Moving now.", 42], [22.329, 2.845, "Bollard Four copies. Holding position.", 42], [25.261499999999998, 3.99, "Bollard Four, wait at the outer marks. Traffic in the fairway.", 42], [29.339, 4.04, "Bollard Four, clearance confirmed. Come ahead at dead slow.", 42], [33.4665, 4.83, "Slack Water, this is Bollard Four. Returning to harbour. Request a berth.", 42], [38.384, 3.675, "Bollard Four, keep well clear until the span is locked.", 42], [42.1465, 3.665, "Bollard Four to the bridge. Stern clear. Much obliged.", 42], [0.069, 3.45, "Pilot One here. Copy the clearance. Moving now.", 43], [3.6065, 2.94, "Pilot One copies. Holding position.", 43], [6.634, 3.94, "Pilot One, wait at the outer marks. Traffic in the fairway.", 43], [10.6615, 3.995, "Pilot One, clearance confirmed. Come ahead at dead slow.", 43], [14.744000000000002, 4.7, "Slack Water, this is Pilot One. Returning to harbour. Request a berth.", 43], [19.531499999999998, 3.595, "Pilot One, keep well clear until the span is locked.", 43], [23.214, 3.735, "Pilot One to the bridge. Stern clear. Much obliged.", 43], [27.0365, 3.525, "Skimmer Nine here. Copy the clearance. Moving now.", 43], [30.648999999999997, 2.95, "Skimmer Nine copies. Holding position.", 43], [33.6865, 4.005, "Skimmer Nine, wait at the outer marks. Traffic in the fairway.", 43], [37.779, 4.07, "Skimmer Nine, clearance confirmed. Come ahead at dead slow.", 43], [41.9365, 4.75, "Slack Water, this is Skimmer Nine. Returning to harbour. Request a berth.", 43], [0.069, 3.66, "Skimmer Nine, keep well clear until the span is locked.", 44], [3.8165, 3.8, "Skimmer Nine to the bridge. Stern clear. Much obliged.", 44], [7.704, 3.645, "Coaster Four here. Copy the clearance. Moving now.", 44], [11.4365, 3.04, "Coaster Four copies. Holding position.", 44], [14.564, 3.99, "Coaster Four, wait at the outer marks. Traffic in the fairway.", 44], [18.6415, 4.04, "Coaster Four, clearance confirmed. Come ahead at dead slow.", 44], [22.769, 4.96, "Slack Water, this is Coaster Four. Returning to harbour. Request a berth.", 44], [27.816499999999998, 3.79, "Coaster Four, keep well clear until the span is locked.", 44], [31.694, 3.8, "Coaster Four to the bridge. Stern clear. Much obliged.", 44], [35.581500000000005, 3.92, "Lifeboat One here. Copy the clearance. Moving now.", 44], [39.589000000000006, 3.365, "Lifeboat One copies. Holding position.", 44], [43.0415, 4.07, "Lifeboat One, wait at the outer marks. Traffic in the fairway.", 44], [0.069, 3.965, "Lifeboat One, clearance confirmed. Come ahead at dead slow.", 45], [4.1215, 5.14, "Slack Water, this is Lifeboat One. Returning to harbour. Request a berth.", 45], [9.349, 4.0, "Lifeboat One, keep well clear until the span is locked.", 45], [13.4365, 4.19, "Lifeboat One to the bridge. Stern clear. Much obliged.", 45], [17.714, 3.55, "Scoop Six here. Copy the clearance. Moving now.", 45], [21.351499999999998, 2.905, "Scoop Six copies. Holding position.", 45], [24.343999999999998, 3.9, "Scoop Six, wait at the outer marks. Traffic in the fairway.", 45], [28.3315, 3.925, "Scoop Six, clearance confirmed. Come ahead at dead slow.", 45], [32.344, 4.76, "Slack Water, this is Scoop Six. Returning to harbour. Request a berth.", 45], [37.191500000000005, 3.94, "Scoop Six, keep well clear until the span is locked.", 45], [41.219, 3.705, "Scoop Six to the bridge. Stern clear. Much obliged.", 45], [45.011500000000005, 3.41, "Tern Two here. Copy the clearance. Moving now.", 45], [0.069, 2.81, "Tern Two copies. Holding position.", 46], [2.9665, 3.685, "Tern Two, wait at the outer marks. Traffic in the fairway.", 46], [6.739, 3.66, "Tern Two, clearance confirmed. Come ahead at dead slow.", 46], [10.486500000000001, 4.55, "Slack Water, this is Tern Two. Returning to harbour. Request a berth.", 46], [15.124, 3.435, "Tern Two, keep well clear until the span is locked.", 46], [18.6465, 3.655, "Tern Two to the bridge. Stern clear. Much obliged.", 46], [22.389, 3.34, "Rib Seven here. Copy the clearance. Moving now.", 46], [25.816499999999998, 2.89, "Rib Seven copies. Holding position.", 46], [28.794, 3.76, "Rib Seven, wait at the outer marks. Traffic in the fairway.", 46], [32.6415, 3.87, "Rib Seven, clearance confirmed. Come ahead at dead slow.", 46], [36.599000000000004, 4.715, "Slack Water, this is Rib Seven. Returning to harbour. Request a berth.", 46], [41.401500000000006, 3.46, "Rib Seven, keep well clear until the span is locked.", 46], [0.069, 3.73, "Rib Seven to the bridge. Stern clear. Much obliged.", 47], [3.8865, 4.21, "Harbour, Gannet here. Heavy today. Can we have the hoist berth?", 47], [8.184000000000001, 3.21, "Gannet, the hoist is yours. Deck crew standing by.", 47], [11.4815, 4.25775, "Catch weighed and tagged. Send the next pallet to the scales.", 47], [15.82675, 4.045, "Kittiwake to the quay. Is that the last bus on the ridge?", 47], [19.95925, 3.58125, "One more passenger on the steps. Give us a moment.", 47], [23.628, 3.135, "All aboard Kittiwake. Ready to close up.", 47], [26.8505, 3.97, "Coaster Four, stand by for depth. We need a little more water.", 47], [30.907999999999998, 3.085, "Bollard Four. Stand by to assist the coaster.", 47], [34.0805, 3.625, "Bollard Four. Tow is fast. Taking up the slack.", 47], [37.793, 4.3044375, "Maintenance to bridge. Power isolated. Inspecting the drive.", 47], [42.184937500000004, 3.015, "Engineers clear. Starting the test cycle.", 47], [0.069, 3.63, "Rescue crew away. Stand by for medical transfer.", 48], [3.7864999999999998, 4.435, "Lifeboat One. Survivor aboard. Returning to the slip.", 48], [8.309000000000001, 3.255, "Exercise complete. Resume normal traffic.", 48], [11.6515, 2.795, "Sailing committee, the course is now open.", 48], [14.534, 3.195, "Road held. Checking the deck for pedestrians.", 48], [17.816499999999998, 3.505, "Visibility improving. Resume visual approaches.", 48], [21.409, 3.3279375, "Ice plant running. Auction opens at six.", 48], [24.8244375, 3.155, "Attention all craft. The outer buoy is adrift.", 48], [28.066937499999998, 3.275, "Rib Seven. Buoy secured. Back on station.", 48], [31.4294375, 4.12, "Scoop Six reports survey complete. Fairway depth restored.", 48], [35.6369375, 3.4, "Gate interlocks confirmed. Locking pins released.", 48], [39.1244375, 3.909125, "Quay to harbour. Shutting down the crane until the squall clears.", 48], [0.069, 3.35, "Pilot launch cleared to meet the ship at the outer station.", 49], [3.5065, 3.5661875, "Fuel transfer complete. Hose disconnected.", 49], [7.1601875, 3.345, "Slack Water. The last bus will wait for the watch.", 49], [10.5926875, 3.86, "Bridge control. Low craft may transit under the closed deck.", 49], [14.5401875, 3.525, "Harbour, Tern Two. We need a full opening for the mast.", 49], [18.1526875, 4.025, "Traffic approaching from the west. Keep the turning basin clear.", 49], [22.2651875, 3.675, "Slack Water, could you repeat the last transmission?", 49]],listeners=['Promenade railing','Harbourmaster tower','Fish market','Boat shed','Bridge booth','Ferry wheelhouse','Free camera','Follow camera'],channels=['Auto monitor','12 · Harbour','14 · Bridge','16 · Distress','Weather & tide','Radio off'],freq=[0,12,14,16,20,-1]
let A,master,enabled=false,lastCall,until=0,spoken=null,limiter,noiseBuffer,early,wetSpace,spatial,eq,eq2,sceneGain,echoSend,roomSend,tapOut
const buses={},beds=[],motors=[],cache=new Map(),heard=new Set(),staged=new WeakSet()
let timer={},seatIndex=-1,head=[-19,-9,0],tuned=-1,duck=0,rule=0,token=0,away=false,adoptAt=0,currentVoice=null
const clampPan=u=>clamp(u,-.96,.96)
function ear(){
 let f=S.ships[0],cf=P.cam==6?5:P.cam==3?1:P.cam==7?3:P.cam==5?4:P.cam==13?2:6
 let i=P.listen==7?cf:P.listen
 let e=[[-19,-9,PI],[7,-17,PI],[-10,-16,PI],[-25,-14,PI],[21,3,PI],[f.x,f.z,f.a+PI/2],camera==iso?[...P.pan,P.yaw]:[camera.position.x,camera.position.z,atan2(-camera.matrixWorld.elements[8],-camera.matrixWorld.elements[10])+PI]][i]
 return [...e,i]
}
const smooth=(p,v,d=.125)=>p.setTargetAtTime(v,A.currentTime,d)
function gain(v,dest){let n=A.createGain();n.gain.value=v;if(dest)n.connect(dest);return n}
function filter(k,hz,q=.6){let f=A.createBiquadFilter();f.type=k;f.frequency.value=hz;f.Q.value=q;return f}
function roomIR(index){
 let seconds=[.88,.43,1.16,1.62,.38,.49,.92][index]
 let verb=A.createConvolver(),ir=A.createBuffer(2,floor(A.sampleRate*seconds),A.sampleRate)
 for(let c=0;c<2;c++){let v=ir.getChannelData(c),b=0
 for(let i=0;i<v.length;i++){b=.53*b+.47*(2*Math.random()-1);v[i]=(i>A.sampleRate*.012?1:0)*b*(1-i/v.length)**4}}
 verb.buffer=ir;let send=gain(0,verb);roomSend.connect(send);verb.connect(sceneGain);smooth(send.gain,[.13,.21,.39,.45,.22,.29,.11][index],.32)
 if(wetSpace){let old=wetSpace;smooth(old[0].gain,0,.27);setTimeout(()=>{roomSend.disconnect(old[0]);old[1].disconnect()},2300)}
 wetSpace=[send,verb];seatIndex=index
}
function mp(x,z){
 let dx=x-head[0],dz=z-head[1],r=hypot(dx,dz),i=seatIndex,h=1
 if(i==2&&z> -14)h=.22+.59*S.door
 if(i==1||i==4||i==5)h=i==5&&r<3?1:.51
 if(i==3&&z> -10)h=.66
 if(x*head[0]<0&&z< -13&&head[1]>-11)h*=.44
 if(head[1]<-9&&z>0)h*=.77
 return {dist:r,pan:clampPan((dx*cos(head[2])-dz*sin(head[2]))/max(4,r)),vol:h/(1+r*.043+r*r*.00056),hz:clamp(16500*h*h/(1+r*.042),720,17500)}
}
function trackBuffer(buf,kind,bus,base,band=2200,wide=false){
 let n=A.createBufferSource(),f=filter(kind,band,.72),shade=filter('lowpass',15000),v=gain(0),p=A.createStereoPanner()
 n.buffer=buf;n.loop=true;n.connect(f).connect(shade).connect(v).connect(p);p.connect(buses[bus]);p.connect(roomSend)
 let hp
 if(wide&&A.createPanner){hp=A.createPanner();hp.panningModel='HRTF';hp.rolloffFactor=0;hp.distanceModel='inverse';v.connect(hp);hp.connect(buses[bus])}
 n.start(0,buf.duration*Math.random());return {n,f,v,p,shade,base,hp}
}
function place(o,x,z,amp){
 let m=mp(x,z);smooth(o.shade.frequency,m.hz);smooth(o.p.pan,m.pan,.07)
 let field=o.hp&&P.profile==0&&m.dist<32
 if(o.hp){
 if(o.hp.positionX){smooth(o.hp.positionX,m.pan);smooth(o.hp.positionZ,-sqrt(1-m.pan*m.pan))}
 if(o.hrtf!==field){o.v.disconnect();o.v.connect(field?o.hp:o.p);if(field)o.hp.connect(roomSend);else try{o.hp.disconnect(roomSend)}catch{}o.hrtf=field}
 }
 smooth(o.v.gain,o.base*m.vol*amp,.12);return m.dist
}
function renderMotor(i){
 let rate=24000,buf=A.createBuffer(1,rate*2,rate),a=buf.getChannelData(0),fire=[42,28,34,62,69,22,45,26,18,79][i],cyl=[6,4,6,8,8,6,6,4,2,6][i],twin=i==0||i==6
 let air=0
 for(let n=0;n<a.length;n++){
 let t=n/rate,p=fire*t+.023*sin(PI*t*7)+.018*sin(PI*t*11),age=p%1,accent=1+.13*sin(floor(p)*TAU/cyl)
 air=.71*air+.29*(Math.random()-.5)
 let bang=accent*Math.exp(-age*6.8)*(.48*sin(age*TAU*2.2)+.38*sin(age*TAU*6.72)+air*1.27)
 a[n]=.6*Math.tanh(.47*sin(TAU*p)+.27*sin(2*TAU*p)+bang+.17*sin(p*9*TAU)*Math.exp(-age*7)+(twin?.36*sin(TAU*(p+t*.5)):0))
 }
 for(let j=0;j<220;j++)a[a.length-220+j]=lerp(a[a.length-220+j],a[0],j/220)
 return buf
}
function setup(){
 A=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'})
 limiter=A.createDynamicsCompressor();limiter.threshold.value=-5;limiter.knee.value=3;limiter.ratio.value=16;limiter.attack.value=.003;limiter.release.value=.21
 master=gain(0,limiter);tapOut=gain(.83,LW.output(A));limiter.connect(tapOut)
 eq=filter('lowshelf',135);eq2=filter('peaking',660,.8);eq.connect(eq2).connect(master);sceneGain=gain(1,eq)
 for(let key of ['motor','water','air','crowd','machine','wild','music','vhf'])buses[key]=gain(1,key=='vhf'?master:sceneGain)
 roomSend=gain(1);roomIR(P.listen>6?6:P.listen)
 for(let [lag,pan,level] of [[.061,-.72,.096],[.124,.63,.069],[.293,.11,.052]]){
 let dl=A.createDelay(.5),p=A.createStereoPanner();p.pan.value=pan;dl.delayTime.value=lag
 roomSend.connect(dl).connect(filter('lowpass',2400)).connect(p).connect(gain(level,sceneGain))
 }
 noiseBuffer=A.createBuffer(1,A.sampleRate*5,A.sampleRate)
 let sample=noiseBuffer.getChannelData(0);for(let k=0;k<sample.length;k++)sample[k]=Math.random()*2-1
 for(let b of S.ships){
 let o=trackBuffer(renderMotor(b.i),'lowpass','motor',.29,560,b.i<3)
 motors.push(o)
 }
 for(let [f,bus,amp] of [[282,'water',.25],[570,'water',.19],[850,'air',.095],[3650,'air',.12],[1580,'air',.18],[400,'crowd',.087],[222,'machine',.13],[3500,'water',.071],[148,'water',.18],[1970,'machine',.084]])beds.push(trackBuffer(noiseBuffer,'bandpass',bus,amp,f))
}
function hit(type,f,g,d,x,z,bus='machine',lag=0,end=f,cut=0,attack=.004){
 if(!enabled||!A||!P.speed)return
 let m=mp(x,z),t=A.currentTime+lag+m.dist/343,n=type=='noise'?A.createBufferSource():A.createOscillator(),a=gain(0),p=A.createStereoPanner()
 if(type=='noise'){n.buffer=noiseBuffer;n.loop=true}else{n.type=type;n.frequency.setValueAtTime(f,t);n.frequency.exponentialRampToValueAtTime(end,t+d*.8)}
 let fil=filter(type=='noise'?'bandpass':'lowpass',min(m.hz,cut||f*4),type=='noise'?.87:.64)
 p.pan.value=m.pan;n.connect(fil).connect(a).connect(p);p.connect(buses[bus]);p.connect(roomSend)
 a.gain.setValueAtTime(.00001,t);a.gain.linearRampToValueAtTime(max(.00001,g*m.vol),t+min(d*.22,attack));a.gain.exponentialRampToValueAtTime(.00001,t+d)
 n.start(t,type=='noise'?Math.random()*4:0);n.stop(t+d+.025);n.onended=()=>{p.disconnect();n.disconnect()}
}
function chime(x,z,f=719,amp=.11){
 for(let [k,w,d] of [[1,1,2.4],[2.04,.52,1.56],[2.74,.31,1.2],[4.29,.26,.67],[5.35,.13,.5]])hit('sine',f*k,amp*w,d,x,z,'machine',0,f*k*.999)
 hit('noise',2800,.067,.14,x,z,'machine',0,0,2800)
}
function horn(b){
 if(!A||!enabled)return
 let x=b?.x??-31,z=b?.z??17,f=b?218-b.L*14:73,d=b?1.51:3.86
 hit('noise',431,.14,.64,x,z,'machine',0,0,590,.1)
 for(let k of [1,1.5,2,3.01,4.03,5,7]){
 let n=A.createOscillator(),v=gain(0),p=A.createStereoPanner(),m=mp(x,z),t=A.currentTime+.12+m.dist/343
 p.pan.value=m.pan;n.connect(v).connect(p);p.connect(buses.machine);p.connect(roomSend)
 n.frequency.setValueAtTime(f*k*.95,t);n.frequency.exponentialRampToValueAtTime(f*k,t+.13);n.frequency.setValueAtTime(f*k,t+d*.76);n.frequency.exponentialRampToValueAtTime(f*k*.897,t+d)
 v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(m.vol*.23/k,t+.19);v.gain.setTargetAtTime(0,t+d*.79,.14)
 n.start(t);n.stop(t+d+1);n.onended=()=>p.disconnect()
 }
 if(!b)hit('triangle',72,.083,2.3,12,-32,'machine',d-.29,68,320,.21)
}
function foley([t,id,x,z,k]){
 let tone=(f,a,d,lag=0,to=f)=>hit('sine',f,a*k,d,x,z,'machine',lag,to)
 let air=(f,a,d,lag=0)=>hit('noise',f,a*k,d,x,z,'machine',lag,0,f)
 switch(id){
 case 'thunder':air(82,1.36,6.6,1.25);air(237,.65,2.3,1.15);tone(71,.28,4.8,1.3,26);break
 case 'start':air(326,.29,.7);for(let j=0;j<6;j++)tone(98,.121,.28,.081*j,49);air(615,.14,1.2,.4);break
 case 'wheels':for(let j=0;j<9;j++){air(1333,.081,.26,j*.154);tone(240,.04,.14,j*.154,167)}break
 case 'auction':chime(x,z,929);break
 case 'lock':case 'pin':case 'dock':case 'crate':case 'clutch':
 tone(id=='crate'?203:118,.198,.73,0,51);tone(279,.079,.24,.089,117);air(436,.26,.47);air(1560,.14,.12,.1);break
 case 'winch':tone(187,.061,3.9,0,773);air(1490,.11,2);break
 case 'brake':air(2550,.138,.86);tone(826,.021,.51,0,486);break
 case 'shutdown':tone(96,.069,.87,0,38);air(560,.071,.37);break
 default:air(1860,.15,.17);tone(387,.068,.21)
 }
}
function monitored(){return S.radio.find(c=>!P.channel||freq[P.channel]==c[1])}
function bank(id){
 if(cache.has(id))return cache.get(id)
 if(cache.size>3)cache.delete(cache.keys().next().value)
 let o=new OfflineAudioContext(1,1,16000)
 let promise=fetch(new URL('voices-'+id+'.mp3',import.meta.url)).then(r=>r.arrayBuffer()).then(b=>o.decodeAudioData(b))
 cache.set(id,promise);return promise
}
async function transmit(c,replay=false){
 let ticket=++token,[start,d,txt,j]=clips[c[2]];heard.add(c[7]);until=A.currentTime+.56
 try{
 let buf=await bank(j)
 if(ticket!=token||!enabled||!replay&&!validCall(S,c))return
 if(spoken)try{spoken.stop()}catch{}
 let n=A.createBufferSource(),v=gain(/Slack Water/.test(txt)?0:P.clean?.95:1.32),p=A.createStereoPanner()
 let t=A.currentTime+.1
 p.pan.value=P.receiver?.26:0
 n.buffer=buf;n.playbackRate.value=c[4]==2?(.955+.013*(max(0,c[3])%8)):1
 d=min(d,buf.duration-start)
 if(P.clean)n.connect(v)
 else{let high=filter('highpass',318),low=filter('lowpass',3140),boost=filter('peaking',1610,1.1);boost.gain.value=2.5;n.connect(high).connect(low).connect(boost).connect(v)}
 v.connect(p).connect(buses.vhf);if(P.receiver)p.connect(roomSend)
 n.start(t,start,d);let span=d/n.playbackRate.value
 if(!P.clean){hit('noise',2150,.101,.165,...head.slice(0,2),'vhf',0,0,2730);hit('noise',2140,.116,.19,...head.slice(0,2),'vhf',span+.09,0,2250);hit('sine',1090,.024,.128,...head.slice(0,2),'vhf',span+.11)}
 n.onended=()=>p.disconnect();spoken=n;lastCall=c;until=t+span+.23;duck=until;currentVoice=txt
 }catch(e){until=0;note('The voices could not load')}
}
async function sound(){
 if(!A)setup()
 await A.resume();enabled=!enabled;away=false
 if(enabled){adoptAt=S.t-5;emit(S,'relay',...head.slice(0,2));if(!S.radio.length||S.t-S.radio[0][0]>5)talk(S,null,0,6+S.w,20)}
 else{token++;try{spoken?.stop()}catch{}until=0;smooth(master.gain,0,.04)}
 LW.sound(enabled)
}
function mix(){
 if(!A||!enabled)return
 let t=A.currentTime,play=P.speed&&!away
 smooth(master.gain,play?P.volume*(P.profile==2?.72:1.214):0,.07)
 if(!play)return
 let [x,z,yaw,seat]=ear();if(seat!=seatIndex)roomIR(seat)
 head[0]=lerp(head[0],x,.19);head[1]=lerp(head[1],z,.19);head[2]+=wrap(yaw-head[2])*.32
 smooth(eq.gain,P.profile==1?-5:P.profile==2?-2:1);smooth(eq2.gain,P.profile==1?3:0)
 smooth(limiter.threshold,P.profile==2?-18:-5)
 for(let k in buses)smooth(buses[k].gain,P.levels[k]*(k!='vhf'&&duck>t?.72:1))
 let shortlist=S.ships.map(b=>[b,b.rpm/(8+hypot(b.x-head[0],b.z-head[1]))]).sort((a,b)=>b[1]-a[1])
 for(let [j,[b]] of shortlist.entries()){
 let o=motors[b.i],r=place(o,b.x,b.z,j<(W<550?3:6)?(b.i==8?.15:1)*b.rpm*(1+.42*b.loadPower):0)
 let dop=clamp(((o.last??r)-r)*.017,-.05,.05);o.last=r
 smooth(o.n.playbackRate,.58+b.rpm*1.52+dop+.012*sin(t*11+b.i),.092)
 smooth(o.f.frequency,243+735*b.rpm+330*b.loadPower)
 }
 let close=shortlist[0][0],rain=S.rain,lift=S.lift>0&&S.lift<1&&S.lift!==.5
 let arr=[[-21,11,.71+.29*sin(t*1.38)],[8,6,.79+.31*cos(t*1.76)],[x,z,.17+S.wind*.022],[x,z,rain],[x+4,z-3,rain*(seat==2||seat==3?1.22:.49)],[-10,-14,S.m>292&&S.m<1210?.73:.19],[21,4,lift?1:0],[close.x,close.z,close.v*.15],[x-7,z+6,.33+wind*.015],[-25,-9,S.lot?.state==1?.68:.05]]
 arr.forEach(([x,z,a],j)=>place(beds[j],x,z,a))
 smooth(beds[2].f.frequency,420+27*S.wind+154*sin(t*.33));smooth(beds[6].f.frequency,140+302*S.lift)
 for(let e of S.stamps)if(!staged.has(e)){staged.add(e);if(S.t-e[0]<1.42)foley(e)}
 let every=(key,dt,fn)=>{if(!(timer[key]>t)){fn();timer[key]=t+dt}}
 if(S.gate>0&&S.gate<1)every('bridge',.59,()=>chime(21,3,652,.093))
 if(S.fog>.42)every('fog',22,()=>horn())
 every('slap',.41+Math.random()*1.64,()=>{let g=130+Math.random()*260;hit('noise',g,.19+S.wind*.005,1.46,x+Math.random()*21-11,z+7,'water',0,0,g,.12)})
 every('gull',night?38:5+Math.random()*15,()=>{let u=abs(S.ships[1].x)<35?S.ships[1].x:-16;for(let i=0;i<3;i++){hit('triangle',914+i*88,.033,.57,u+i,6,'wild',i*.23,1520-i*136,3380,.089);hit('sine',1845+i*156,.011,.5,u+i,6,'wild',i*.23,2800-i*261)}})
 every('chain',7+Math.random()*7,()=>{let f=232+S.wind*8;hit('triangle',f,.039,.67,-5,18,'water',0,f*.71);chime(-5,18,1402,.016)})
 if(!night)every('tools',4+Math.random()*11,()=>{chime(-25,-14,1104,.03);hit('noise',900,.08,.46,-26,-15,'machine',.35,0,1600);hit('noise',1930,.042,.22,-10,-15,'crowd',.77,0,1644)})
 if(P.music)every('music',13+Math.random()*11,()=>{let n=[110,146.83,164.81,196,220,293.66][floor(t/16)%6];for(let [i,h] of [1,1.5,2,3.01].entries())hit('sine',n*h,.071/h,9,x-3+2*i,z,'music',i*.63,n*h*.997,4000,.84)})
 if(S.w==6&&S.rain>.3)every('tin',.35+Math.random()*.7,()=>hit('noise',4370,.053,.39,x-3,z-2,'air',0,0,3720))
 if(S.dog>0)every('dog',1.88,()=>{hit('triangle',327,.049,.29,-7,-10,'wild',0,147,1190);hit('noise',540,.102,.32,-7,-10,'wild',0,0,540)})
 if(S.events[18]||S.events[2])every('seal',6.1,()=>hit('noise',650,.18,.81,S.events[2]?13:24,S.events[2]?-7:14,'wild',0,0,685,.085))
 if(S.events[15])every('generator',1.31,()=>hit('triangle',96,.044,1.67,6,-17,'machine',0,95,323))
 if(S.ships[2].show||S.events[6])every('cannon',1.21,()=>hit('noise',2400,.18,1.87,S.ships[2].x,S.ships[2].z,'water',0,0,2340,.26))
 if(S.drain>.24)every('drains',1.35,()=>hit('noise',1500,.09,1.65,-12,-9,'water',0,0,1340,.12))
 if(S.m>240&&S.m<1220)every('market',2+Math.random()*3,()=>{
 let x=-17+Math.random()*14
 for(let k=0;k<4;k++){let freq=135+Math.random()*75;hit('triangle',freq,.018,.34,x,-14,'crowd',k*.16,freq*1.22,1250,.042)}
 if(Math.random()<.3){hit('sine',2900,.032,.31,-10,-14,'crowd',0,2860);hit('sine',3340,.031,.19,-9,-14,'crowd',.13,3300)}
 })
 if(P.channel==5)return
 let call=S.radio.filter(c=>c[7]&&!heard.has(c[7])&&c[0]>=adoptAt&&S.t-c[0]<(c[1]==16?20:8)&&(!P.channel||freq[P.channel]==c[1])&&validCall(S,c)).sort((a,b)=>b[6]-a[6]||a[0]-b[0])[0]
 if(call&&(t>=until||call[1]==16&&lastCall?.[1]!=16))transmit(call)
 if(heard.size>180)heard.delete(heard.values().next().value)
}
document.addEventListener('visibilitychange',()=>{away=document.hidden;if(!A)return;if(away){A.suspend()}else if(enabled){A.resume().catch(()=>{});adoptAt=S.t-1}})
document.addEventListener('pointerdown',()=>{if(enabled&&A?.state!='running')A.resume().catch(()=>{})})
let followSubject=null,inspectItem=null,manualUntil=0,priorShot=0,lastBook='',lastShown=-1
const stopNames=['In the cliff bus','Walking to customs','Waiting at berth 1','Crossing the gangway','In the ferry cabin']
function pointOf(o){
 if(!o)return [0,1,0]
 if(o.type=='person'){let v=S.locals[o.i];return [v.x,2,v.z]}
 if(o.type=='van'){let [x,z]=locateVan(S.vans[o.i]);return [x,2,z]}
 if(o.type=='ship'){let b=S.ships[o.i];return [b.x,1,b.z]}
 return o.point
}
function followPoint(){
 if(P.follow==1){let q=S.lot,b=S.ships[1]
 if(!q||q.state==5&&S.t-q.end>22)return [b.x,sea+1,b.z]
 if(q.state==5)return pointOf({type:'van',i:3})
 return [q.x,q.y,q.z]}
 if(P.follow==2)return S.passenger.stage==0?[11,2,-12]:passengerXYZ(S)
 if(P.follow==3){let e=S.stamps.filter(v=>v[1]!='clutch').at(-1);return e?[e[2],2,e[3]]:[-31,10,17]}
 return pointOf(followSubject||{type:'ship',i:P.sel})
}
function direct(){
 if(!cinema||!P.autoCam||P.reduced||performance.now()<manualUntil||P.cam==15||S.t-lastCut<7)return
 let choices=[],b=S.ships[S.owner],q=S.lot
 function shot(index,weight){if(index!=P.cam)choices.push({index,score:weight-(index==priorShot?4:0)})}
 if(S.events[0]){P.sel=6;shot(4,14)}
 if(S.gate&&S.lift<1)shot(14,12)
 if(S.lift>.24)shot(5,11)
 if(q&&q.state<2)shot(7,13)
 if(q&&q.state==3)shot(13,10)
 if(b&&abs(b.x)<31){P.sel=b.i;shot(4,9);if(b.z>8)shot(1,8)}
 if(S.fog>.2||night)shot(2,8)
 if(S.ships[0].v>.5)shot(10,8)
 shot(0,6);shot(12,6);shot(3,5)
 let next=choices.sort((a,b)=>b.score-a.score)[0]
 if(next.score<9&&S.t-lastCut<15)return
 priorShot=P.cam;P.cam=next.index;lastCut=S.t;P.zoom=1;$('camera').value=P.cam
}

// ---- The interface
const plain=s=>String(s).replaceAll(' · ',', ')
const click=(id,f)=>$(id).onclick=f,change=(id,f)=>$(id).onchange=e=>f(+e.target.value)
const text=(id,s)=>{if($(id).textContent!==String(s))$(id).textContent=s},press=(id,v)=>$(id).setAttribute('aria-pressed',!!v),check=(id,v)=>{if($(id).checked!==!!v)$(id).checked=!!v}
const pickAt=(id,n)=>{if(+$(id).value!==n)$(id).value=n}
function opts(id,a,n){$(id).replaceChildren(...a.map((v,j)=>new Option(v,j)));$(id).value=n}
const row=(a,b)=>{const e=document.createElement('div'),v=document.createElement('b');e.className='data';e.append(a);v.textContent=b;e.append(v);return e}
const callLine=(who,what,at)=>LW.call(who,what,at),callAt=c=>S.stopped?null:S.m-(S.t-c[0])
const fill=(id,rows)=>{const e=$(id),now=rows.map(r=>r.textContent).join('|');if(e.dataset.now===now)return;e.dataset.now=now;e.replaceChildren(...rows)}
const open=i=>!$('p'+i).hidden
const camerasList=['Isometric','Channel mouth','Promenade','Harbour tower','Behind the boat','Bridge leaf','Ferry wheelhouse','Hoist','Drone','Free camera','Ferry stern','Waterline','Gull flight','Fish market','Bridge booth','Story camera'],
presets=['Misty dawn catch','Ferry rush hour','Golden hour drawbridge','Atlantic gale','Midnight lighthouse','Harbour regatta','Winter frost quay','The night watch','A day at Slack Water','Surprise me','First ice','Two minutes to sail','The last lift','Behind the glass','After the gale','The quiet watch']
let messageAt=-99,shownCall=null
function note(s){$('note').textContent=plain(s)}
function changeCam(n){manualUntil=performance.now()+14000;if(n!=15)P.follow=0;P.cam=n;$('camera').value=n;P.zoom=1;P.pan=[0,0];P.yaw=.48;P.pitch=n==9?.27:.525;lastCut=S.t}
// Dragging in a fixed view hands you the free camera, exactly where that view stood.
function freeHere(){
 if(P.cam===8){const a=P.yaw+(P.reduced?0:tm*.042),z=P.zoom;changeCam(0);P.yaw=a;P.zoom=z;return}
 if(camera===iso||P.cam===9)return
 const d=pers.getWorldDirection(new V);P.free=pers.position.toArray();P.yaw=atan2(-d.x,-d.z);P.pitch=Math.asin(clamp(-d.y,-1,1));P.zoom=clamp(60/pers.fov,.5,5);P.follow=0;P.cam=9;$('camera').value=9;manualUntil=performance.now()+20000
}
const turnBy=(x,y)=>{if(P.cam===9){P.yaw+=x*.0045;P.pitch=clamp(P.pitch-y*.0045,-1.46,1.43)}else{P.yaw-=x*.008;P.pitch=clamp(P.pitch+y*.006,.16,1.43)}}
function status(b){
 if(b.st=='Turnaround')return b.service<3?'Tying up':b.service<7?'Gangway':b.service<16?b.i==1?(S.w==6?'Hoist held':'Unloading'):'Boarding':b.service<23?'Refuelling':'Inspecting'
 if(b.st=='Ready'&&(b.i==3&&S.events[2]||b.i==0&&S.events[11]))return b.i==3?'Seal delay':'Boarding'
 if(b.i==7&&b.leg==4&&!b.v&&b.st=='Outbound')return 'Dredging'
 if(b.st=='Cruising'&&b.rescue)return 'On rescue'
 if(b.st=='Cruising'&&b.leg==b.workLeg&&!b.served)return b.action
 if(b.st=='Holding'&&b.why?.includes('deeper'))return 'Tide hold'
 if(b.st=='Outbound'&&!b.v&&S.gate)return 'Bridge hold'
 return b.st
}
const eta=b=>clock(S.m+projectArrival(S,b)+max(0,b.timer))
function select(i,card=true){P.sel=i;if(card)showItem({type:'ship',i});information()}
function describe(o){
 if(o.type=='ship'){let b=S.ships[o.i];return [b.name,[b.role,status(b).toLowerCase(),b.why||(b.v>.05?b.v.toFixed(1)+' kt':'berth '+b.berth)].join(', ')]}
 if(o.type=='person'){let p=S.locals[o.i];return [p.name+', '+p.job.toLowerCase(),p.routine+'. Shift starts at '+clock(p.shift)+'.']}
 if(o.type=='van'){let v=S.vans[o.i];return [jobs[o.i],v.task+', '+(v.park>0?'unloading':v.speed?'on the way':v.base?'parked':'giving way')+'. '+v.runs+(v.runs==1?' trip':' trips')+' so far.']}
 if(o.type=='crate')return ['Catch '+(S.lot?.n||''),S.lot?stages[S.lot.state]+', '+S.lot.w+' t, '+floor(S.lot.fresh)+'% fresh':'Waiting for the first landing']
 if(o.type=='mark')return ['Channel buoy '+(o.i+1),(o.i%2?'Red':'Green')+' side of the channel, '+abs(S.current).toFixed(1)+' kt of current']
 return [o.title,o.description()]
}
function inspect(dist){
 let near=null,r=W<500?14:20
 function test(o){let d=dist(...pointOf(o));if(d<r){r=d;near=o}}
 if(S.lot&&S.lot.state<5)test({type:'crate',point:[S.lot.x,S.lot.y,S.lot.z]})
 for(let p of [{title:'Slack Water Light',point:[-31,13,17],description:()=>S.fog>.42?'Foghorn sounding, low visibility':'Lens turning, one sweep every 10.6 s'},{title:'Market',point:[-10,5.3,-14],description:()=>S.fish.toFixed(1)+' t landed, '+S.ice+' crates of ice'},{title:'Bridge',point:[21,8,3],description:()=>S.lift==1?'Open for boats':S.walk?'Cyclist crossing':S.gate?'Road signals red':'Open for cars'},{title:'Watchtower',point:[7,9,-17],description:()=>S.fog>.58?'Working by radar':'Working by eye'},{title:'Boatyard',point:[-26,6,-12],description:()=>S.wind>23?'Hoist stopped for wind':'Rail hoist and engine bay'}])test(p)
 for(let i=0;i<14;i++)test({type:'mark',i,point:[-36+floor(i/2)*12,S.water+1,i%2?15.36:6.64]})
 S.vans.forEach((v,i)=>test({type:'van',i}));S.locals.forEach((p,i)=>test({type:'person',i}))
 if(near)showItem(near)
}
function showItem(o){inspectItem=o;$('card').hidden=false;cardText()}
function cardText(){if(!inspectItem)return;let [a,b]=describe(inspectItem);text('cardName',a);text('cardText',b)}
function hideItem(){$('card').hidden=true;inspectItem=null}
function startTrail(n,subject){
 if(!n){P.follow=0;changeCam(0);return}
 changeCam(15);P.follow=n;followSubject=subject
 if(n==1){P.sel=1;if(!S.lot)request(S,S.ships[1])}
 if(n==3&&!enabled)note('Turn the sound on to hear it too')
 information()
}
function setting(i,m,w,season){S.m=m;S.w=w;S.season=season;S.events[3]=0;S.change=S.t+200;log(S,presets[i+10]);talk(S,null,0,6+w,20)}
function startScene(j){
 setting(j,[238,459,1091,925,389,1406][j],[1,1,0,6,2,0][j],[0,1,2,2,0,3][j])
 if(j==0){order(S,11,'First ice',28);emit(S,'start',-12,-15)}
 if(j==1){fire(S,11);request(S,S.ships[0])}
 if(j==2){S.manual=30;request(S,S.ships[5])}
 if(j==3){S.front=11;S.rain=.69}
 if(j==4){S.wet=1;S.drain=.76;order(S,9,'Clear debris',40)}
 if(j==5)fire(S,18)
 P.listen=[2,0,4,4,3,0][j];$('listen').value=P.listen
 changeCam([13,3,1,14,11,2][j]);LW.go(1)
}
function preset(n){
 if(n>9)startScene(n-10)
 else{
 let i=n==9?floor(Math.random()*9):n
 S.m=[372,493,1105,922,4,811,546,1296,340][i];S.w=[5,1,0,7,0,0,8,3,1][i];S.season=[0,1,2,2,1,1,3,2,0][i];S.events[3]=0;S.change=S.t+200
 if(i==5)fire(S,6)
 if(i==1||i==0)request(S,S.ships[i==1?0:1])
 if(i==2)S.manual=32
 if(i==6)S.wet=.3
 LW.go(1);log(S,presets[i]);talk(S,null,0,6+S.w,20);changeCam(0)
 }
 P.preset=n;note(presets[n]);information()
}

// ---- Small pictures. Every mark is a whole square.
const pen=(id,w,h)=>{const c=$(id);if(c.width!==w){c.width=w;c.height=h}const x=c.getContext('2d');return (a,b,c1,d,col)=>{x.fillStyle=col;x.fillRect(Math.round(a),Math.round(b),Math.round(c1),Math.round(d))}}
const levelAt=m=>(.44+.29*cos(S.moon*2*TAU))*sin((S.day*1440+S.m+S.tide+m)*TAU/745)
function radar(){
 const w=270,h=200,r=pen('radar',w,h),X=x=>w/2+x*2.6,Z=z=>h/2+z*2.6
 r(0,0,w,h,'#142236')
 for(let k=1;k<6;k++){const R=k*27;for(let i=0;i<k*22;i++){const a=i/(k*22)*TAU;r(w/2+R*cos(a)-.5,h/2+R*sin(a)-.5,1,1,'#4a6a86')}}
 for(let [x,z,a,b] of [[-39,-25,78,16],[17,-9,8,13],[13,18,24,7],[-36,14,12,8],[-20,21,19,1]])r(X(x),Z(z),a*2.6,b*2.6,'#3c5568')
 for(let [flag,x,z,a,b] of [[1,-39,7,34,8],[2,-36,0,50,5],[4,16,6,10,10],[8,26,6,14,10],[16,-5,5,21,10]])if(S.reserve&flag)for(let i=0;i<a*2.6;i+=4)for(let j=(i/4%2)*2;j<b*2.6;j+=4)r(X(x)+i,Z(z)+j,1,1,'#ffb347')
 for(let x=-41;x<41;x+=3)r(X(x),Z(11),4,1,S.owner<0?'#5fd0b8':'#ffc37d')
 r(X(20.2),Z(4),4,Z(18)-Z(4),S.lift==1?'#8be5c7':'#ff8d6d')
 const sweep=P.reduced?1:tm*.87;for(let k=6;k<125;k+=2)for(let j=0;j<4;j++)r(w/2+k*cos(sweep-j*.04),h/2+k*sin(sweep-j*.04),1,1,['#8be5c7','#4f9d92','#35716f','#274f58'][j])
 for(let b of S.ships){const x=clamp(X(b.x),5,w-6),y=clamp(Z(b.z),5,h-6),me=b.i==P.sel;for(let k=2;k<8;k++)r(x+k*cos(b.a),y+k*sin(b.a),1,1,me?'#ffd05a':'#8be5c7');r(x-2,y-2,4,4,me?'#ffd05a':'#8be5c7');if(me){r(x-5,y-5,10,1,'#ffd05a');r(x-5,y+4,10,1,'#ffd05a');r(x-5,y-5,1,10,'#ffd05a');r(x+4,y-5,1,10,'#ffd05a')}}
}
// The bridge from the side, looking down the channel: road left to right, the boat coming at you.
function bridgeView(){
 const w=270,h=122,r=pen('span',w,h),X=z=>24+(z+8)*6.4,road=62,water=98-S.water*9
 const day=1-(1-daylight)*.75,skyC='#'+rgb(0x142236).lerp(rgb(0x8fc6e0),day*.9-.18).getHexString()
 r(0,0,w,h,skyC);for(let i=0;i<4;i++)r((i*83+17+floor(tm*.5)*2)%300-30,12+i*9,30+i*6,3,'#ffffff3a')
 const b=S.ships.filter(v=>transiting(v)&&abs(v.x-21)<34&&abs(v.z-11)<4).sort((a,b)=>abs(a.x-21)-abs(b.x-21))[0]
 r(0,water,w,h-water,'#1d6f86');for(let i=0;i<34;i++)r((i*53+floor(tm*3)*2+i*i)%w,water+4+(i*7)%24,8+i%9,1,'#5fb9bd')
 if(b){const k=1.25-abs(b.x-21)/40,c=X(11),W0=b.W*9*k,H0=11*k,col=['#fff0d2','#d9442f','#ffb31f','#3aa08d','#fff0d2','#3c4d66','#f2673a','#ffb31f','#7a4a36','#e8eef2'][b.i];
  r(c-W0/2,water-H0*.75,W0,H0,'#25364d');r(c-W0/2,water-H0*.75,W0,3*k,col);r(c-W0*.3,water-H0*1.9,W0*.6,H0*1.2,'#fff6e2');r(c-W0*.24,water-H0*1.65,W0*.48,H0*.4,'#2b4a63');if(b.i==8){r(c-1,8,2,water-20,'#6b4a35');r(c-16,20,32,32,'#fff6e2')}else r(c-1,water-H0*2.7,2,H0*.9,'#25364d');r(c-W0/2-3,water,W0+6,2,'#e9fbf6')}
 for(let x of [X(3),X(19)]){r(x-9,road+6,18,h-road,'#6f6a72');for(let y=road+12;y<h;y+=8)r(x-9,y,18,1,'#55525d');r(x-9,water-1,18,2,'#4d7f6a')}
 r(0,road,X(3),7,'#4b5568');r(0,road,X(3),2,'#c9d3dc');r(X(19),road,w-X(19),7,'#4b5568');r(X(19),road,w-X(19),2,'#c9d3dc')
 const a=S.lift*S.lift*(3-2*S.lift)*1.39,L=X(19)-X(3);for(let i=0;i<L;i+=1){const x=X(3)+i*cos(a),y=road-i*sin(a);r(x,y,2,6,i%14<2?'#a62f22':'#d9442f');if(i%2==0)r(x-4*sin(a),y-4*cos(a),2,2,'#ffe9cf')}
 r(X(3)-22,road-30,20,30,'#fff0d2');r(X(3)-24,road-34,24,5,'#d9442f');r(X(3)-18,road-24,12,9,'#2b4a63')
 for(let c of S.cars){const z=c.dir==1?27-c.d:-27+c.d,x=X(z);if(S.lift>.01&&z>4&&z<18)continue;r(x-6,road-7,12,6,['#ffb31f','#3aa08d','#e8eef2'][S.cars.indexOf(c)%3]);r(x-3,road-10,6,4,'#2b4a63')}
 for(let x of [X(-.5),X(22.5)]){r(x,road-15,2,15,'#25364d');const up=1-S.gate;for(let i=0;i<20;i+=1)r(x+(x<w/2?1:-1)*i*cos(up*1.4),road-13-i*sin(up*1.4),2,2,floor(i/4)%2?'#fff6e2':'#d9442f');r(x-1,road-19,4,4,S.gate>.02?(floor(tm*2)%2?'#ff5a3c':'#7d2a22'):'#58d39a')}
}
function tideView(){
 const w=270,h=92,r=pen('curve',w,h),Y=v=>46-v*44;r(0,0,w,h,'#142236')
 for(let x=0;x<w;x+=2){const m=(x-34)*3.6,v=levelAt(m),y=Y(v);r(x,y,2,h-y,x<34?'#2a5670':'#2f86a0');r(x,y,2,2,x<34?'#6d94a5':'#bff0ea')}
 for(let k=-1;k<16;k++){const x=34+(k*60-S.m%60)/3.6;if(x>0)r(x,h-4,1,4,'#e6edf4')}
 for(let y=4;y<h;y+=4)r(34,y,1,2,'#ffd05a');r(31,Y(levelAt(0))-3,7,7,'#ffd05a')
}
const nextTide=high=>{let k=1;while(k<800&&!(high?levelAt(k)>=levelAt(k-1)&&levelAt(k)>levelAt(k+1):levelAt(k)<=levelAt(k-1)&&levelAt(k)<levelAt(k+1)))k++;return clock(S.m+k)}
function skydraw(){
 const w=art.w,h=art.h,cv=$('sky'),c=cv.getContext('2d');if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 const a=rgb(skyTop),z=rgb(skyBottom),n=18;for(let i=0;i<n;i++){const y=floor(i*h/n);c.fillStyle='#'+rgb(0).copy(a).lerp(z,i/(n-1)).getHexString();c.fillRect(0,y,w,h);if(i)for(let x=y%2;x<w;x+=2)c.fillRect(x,y-1,1,1)}
 if(!parish.land.visible||camera===pers){
 seed=800
 if(night&&S.fog<.4){c.fillStyle='#ffefc3';for(let i=0;i<120;i++)c.fillRect(floor(rnd()*w),floor(rnd()*h*.62),1,1);if(tm%61<1&&!P.reduced)c.fillRect(floor(w*.17+tm%61*120),floor(h*.09+tm%61*35),9,1)}
 if(S.w!=0)for(let i=0;i<9;i++){const x=floor((rnd()*w+(P.reduced?0:tm*wind*.3))%(w+140))-90,y=floor(h*(.05+rnd()*.24)),k=.8+rnd()*.9;c.fillStyle=night?'#ffffff16':S.w>3?'#ffffff3d':'#ffffff9e';for(const [p,q,u,v] of [[0,8,74,6],[8,3,40,5],[18,-2,20,5],[50,5,16,3]])c.fillRect(x+floor(p*k),y+floor(q*k),floor(u*k),floor(v*k)+1)}
 }
}

// ---- What the panel says
function said(){
 const c=enabled&&A?.currentTime<until&&lastCall?lastCall:monitored()
 if(c&&c!==shownCall){shownCall=c;messageAt=performance.now()}
 const show=c&&P.sub&&performance.now()-messageAt<8000;$('caption').hidden=!show
 if(show){const who=caller(c),t=clips[c[2]][2];if($('caption').dataset.t!==t){$('caption').dataset.t=t;$('caption').replaceChildren(...callLine(who,t).childNodes)}}
}
const caller=c=>c[1]==20?'Marine weather':['Harbour Master','Bridge Operator',S.ships[c[3]]?.name,'Dockhands'][c[4]]||'Harbour Master'
const windFrom=()=>((atan2(-cos(S.windAngle),sin(S.windAngle))*180/PI)+360)%360
function information(){
 const b=focusVessel(),st=S.ships,owner=st[S.owner],go=v=>v?v.name+', '+eta(v):'Channel clear'
 const inn=st.filter(v=>v.st=='Inbound'||v.st=='Holding'||v.st=='At sea').sort((a,b)=>(b.st=='Inbound')-(a.st=='Inbound')),out=st.filter(v=>v.st=='Outbound'||v.st=='Ready'||v.st=='Moored').sort((a,b)=>(b.st=='Outbound')-(a.st=='Outbound')||a.timer-b.timer)
 text('clock',clock(S.m));text('in',go(inn[0]));text('out',go(out[0]))
 text('ticker',S.events[0]?'Lifeboat called out':S.lift>0&&S.lift<1?'Bridge moving':owner?owner.name+(owner.st=='Inbound'?' coming in':' going out'):inn[0]?inn[0].name+' due at '+eta(inn[0]):'All quiet')
 pickAt('season',S.season);pickAt('weather',S.w)
 if(open(0))LW.sky({min:S.m,air:S.fog>.55?'Radar only':S.snow>.3?'Snow on the quay':S.wet>.3?'Wet quay':'Dry quay',from:windFrom(),kt:S.wind})
 if(open(1)){check('evolve',S.auto);check('clockrun',!S.stopped);check('extended',P.ext);check('cuts',P.autoCam);const e=S.events.findIndex(v=>v>0);LW.event(events[e],S.events[e])}
 if(open(2)){text('count',st.filter(transiting).length+' moving');for(const v of st){const e=$('fleet').children[v.i];e.setAttribute('aria-pressed',v===b);[v.name,status(v),eta(v)].forEach((t,k)=>{if(e.children[k].textContent!==t)e.children[k].textContent=t})}}
 if(open(3)){radar();text('lane',S.hold?'All boats held':owner?'Channel in use':'Channel clear');pickAt('target',b.i);fill('stats',[row('Doing',b.why||status(b)),row('Speed',b.v.toFixed(1)+' kt'),row('Load',b.load.toFixed(1)+' t'),row('Fuel',floor(b.fuel)+'%'),row('Berth',b.berth)])}
 if(open(4)){bridgeView();text('spanNow',S.events[1]?'Gear jammed':S.lift==1?'Open for boats':S.lift>0?'Moving':S.gate>0?'Gates closing':'Open for cars');check('hold',S.hold)
 const next=st.filter(v=>needs(v)&&(transiting(v)||v.st=='Holding')).sort((a,b)=>projectArrival(S,a)-projectArrival(S,b))[0]
 fill('spanRows',[row('Next boat',next?next.name:'None waiting'),row('Cars waiting',S.gate>0?S.cars.filter(c=>{const s=c.dir==1?26:5;return c.d<=s+.1&&c.d>s-9}).length:0),row('Opened',S.lifts+(S.lifts==1?' time':' times')),row('Wind on the leaf',floor(S.wind)+' kt')])}
 if(open(5)){tideView();const low=levelAt(0)+S.depth;text('levelNow',(S.water+1.8).toFixed(2)+' m, '+(levelAt(6)>levelAt(0)?'rising':'falling'));fill('tideRows',[row('Next high water',nextTide(true)),row('Next low water',nextTide(false)),row('Current',abs(S.current).toFixed(1)+' kt '+(S.current<0?'going out':'coming in')),row('Way in',S.dir>0?'East channel first':'West channel first'),row('Coaster-4',low<-.36?'Too shallow for it':'Deep enough')])}
 if(open(6)){const q=S.lot,g=st[1];[...$('steps').children].forEach((e,i)=>{e.dataset.now=!!q&&i===q.state;e.dataset.done=!!q&&i<q.state});text('lotNow',q?'Catch '+q.n+', '+q.w+' t for '+q.buyer+'. '+floor(q.fresh)+'% fresh.':'Gannet brings the next catch, due at '+eta(g)+'.')
 fill('store',[row('Landed so far',S.fish.toFixed(1)+' t'),row('In the cold store',S.cold.toFixed(1)+' t'),row('Ice',S.ice+' crates'),row('Boat fuel',floor(S.fuel)+' L')]);check('keep',S.marketHold);[15,30,60].forEach((n,i)=>$('ferry').children[i].setAttribute('aria-pressed',S.ferry===n))}
 if(open(7)){fill('feed',S.radio.filter(c=>!P.channel||freq[P.channel]==c[1]).slice(0,14).map(c=>callLine(caller(c),clips[c[2]][2],callAt(c))))}
 if(open(8)){press('pixel',!P.raw);press('raw',P.raw);check('gentle',P.reduced);}
 if(open(9)){pickAt('trail',P.cam==15&&P.follow<4?P.follow:0);fill('history',S.log.slice(0,16).map(([t,m])=>callLine(t,m)));fill('people',S.locals.filter(p=>p.working).slice(0,9).map(p=>row(p.name,p.routine)));fill('past',(S.history||[]).slice(-14).reverse().map(([m,w,h,v])=>row(clock(m),weather[w]+', '+(h+1.8).toFixed(2)+' m')))}
 cardText();said()
}
function save(told){if(storageIssue)return;try{localStorage.slackWaterV2=LW.asLeft(()=>JSON.stringify({s:S,p:P}));if(told)LW.saved(S.day+1,S.m)}catch{LW.cannotSave()}}
function capture(){
 draw();skydraw();const o=document.createElement('canvas');o.width=canvas.width;o.height=canvas.height;o.dataset.pixel=canvas.dataset.pixel;const c=o.getContext('2d');c.imageSmoothingEnabled=false
 for(const id of ['sky','sea','glass'])c.drawImage($(id),0,0,o.width,o.height)
 const a=document.createElement('a');a.download='Slack-Water-'+clock(S.m).replace(':','')+'.png';a.href=artPhoto(o);a.click()
}
function theatre(on=!cinema){
 cinema=on;document.body.classList.toggle('cine',on)
 if(on){lastCut=S.t;manualUntil=0;document.documentElement.requestFullscreen?.().catch(()=>{})}
 else{if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});if(P.autoCam)changeCam(0)}
}
function priority(){let b=focusVessel();S.hold=false;request(S,b);log(S,b.name+' asked to go first');note(b.name+' goes first');information()}
opts('camera',camerasList,P.cam);opts('preset',presets,0);opts('event',events,0);opts('weather',weather,S.w);opts('season',seasons,S.season);opts('target',S.ships.map(b=>b.name),P.sel)
opts('channel',['All','Harbour','Bridge','Distress','Weather'],P.channel>4?P.channel=0:P.channel);opts('listen',listeners,P.listen);opts('trail',['Nothing','The catch','Eva','The sounds'],0)
$('fleet').replaceChildren(...S.ships.map(b=>{const e=document.createElement('button');e.innerHTML='<b></b><span></span><time></time>';e.onclick=()=>select(b.i);return e}))
change('camera',changeCam);change('weather',v=>{S.events[3]=0;S.w=v;S.change=S.t+150;talk(S,null,0,6+v,20)});change('season',v=>S.season=v)
click('turnWind',()=>{S.windAngle+=PI/2;note('The wind is turning');information()})
$('hour').oninput=e=>{S.m=+e.target.value;information()}
click('setScene',()=>preset(+$('preset').value));click('trigger',()=>{let i=+$('event').value;fire(S,i);note(events[i]);information()})
for(const [id,f] of Object.entries({evolve:v=>{S.auto=v;S.change=S.t+60},clockrun:v=>S.stopped=!v,extended:v=>P.ext=v,cuts:v=>P.autoCam=v,hold:v=>{S.hold=v;log(S,v?'All boats held':'Boats moving again')},keep:v=>{S.marketHold=v;log(S,v?'Next catch kept on ice':'Catch released')},subs:v=>P.sub=v,gentle:v=>P.reduced=v}))$(id).onchange=e=>{f(e.target.checked);information()}
$('subs').checked=P.sub;P.clean=P.receiver=false;P.lightning=true;P.profile=0
click('send',priority);click('watch',()=>changeCam(4))
click('horn',async()=>{if(!enabled)await sound();horn(focusVessel())});click('foghorn',async()=>{if(!enabled)await sound();horn()})
click('raise',()=>{S.manual=60;log(S,'Bridge lift asked for');note('Raising once the road is clear')});click('lower',()=>{S.manual=0;log(S,'Bridge to close when safe');note('Lowering once the channel is clear')})
click('turnTide',()=>{S.tide+=372.5;note('The tide has turned');information()})
click('callBoat',()=>{request(S,S.ships[1]);log(S,'Gannet called in');note('Gannet is called in')});click('lorry',()=>{order(S,3,'Market collection',29);S.vans[3].wait=0;log(S,'Fish lorry sent');note('The fish lorry is on its way')})
click('ice',()=>{S.ice+=40;order(S,11,'Deliver ice',28,6);log(S,'40 crates of ice ordered');note('40 crates of ice ordered')});click('book',()=>{S.booking={when:S.t+30,vessel:1};log(S,'Gannet booked for '+clock(S.m+30));note('Gannet booked for '+clock(S.m+30))})
;[...$('ferry').children].forEach((e,i)=>e.onclick=()=>{S.ferry=[15,30,60][i];information()})
$('radar').onclick=e=>{let r=e.target.getBoundingClientRect(),d=Infinity,i=0;for(let b of S.ships){let a=hypot(clamp(135+b.x*2.6,5,264)-e.offsetX*270/r.width,clamp(100+b.z*2.6,5,194)-e.offsetY*200/r.height);if(a<d){d=a;i=b.i}}select(i,false)}
change('target',i=>select(i,false));change('trail',i=>startTrail(i));change('listen',v=>P.listen=v)
change('channel',v=>{P.channel=v;token++;try{spoken?.stop()}catch{};lastCall=null;until=0;if(v==4)talk(S,null,0,6+S.w,20);information()})
LW.slider('vol',()=>P.volume,v=>P.volume=v);LW.slider('mix-music',()=>P.music?P.levels.music:0,v=>{P.levels.music=v;P.music=v>0})
for(const k of ['motor','water','air','machine','wild','crowd','vhf'])LW.slider('mix-'+k,()=>P.levels[k],v=>P.levels[k]=v)
LW.speakersMenu()
click('pixel',()=>{P.raw=false;resize();information()});click('raw',()=>{P.raw=true;resize();information()})
click('left',()=>{if(camera!==iso)changeCam(0);P.yaw+=PI/4});click('right',()=>{if(camera!==iso)changeCam(0);P.yaw-=PI/4})
click('spot',()=>{let m=focusVessel().name+', '+status(focusVessel()).toLowerCase();S.seen.unshift(m);S.seen.length=min(80,S.seen.length);log(S,'Saw '+m);note('Added to the log')})
click('cardClose',hideItem);click('cardGo',()=>{const o=inspectItem;hideItem();if(o.type=='ship'){P.sel=o.i;changeCam(4)}else startTrail(o.type=='crate'?1:4,o)})
click('save',()=>save(true));LW.fresh('harbour',()=>{discard=true;localStorage.removeItem('slackWaterV2');localStorage.freshV2='yes'})
LW.files({name:'Slack-Water',place:'harbour',day:()=>S.day+1,data:()=>JSON.stringify({s:S,p:P}),check:d=>d.s&&d.p,take:d=>{
 const orig=S,oldP=JSON.parse(JSON.stringify(P))
 try{restore(d);if(!Array.isArray(S.ledger)||S.radio.some(c=>!clips[c[2]]))throw Error();localStorage.slackWaterV2=JSON.stringify({s:S,p:P})}catch{S=orig;P=oldP;throw Error()}
 discard=true;location.reload()}})
document.documentElement.classList.toggle('dark',!!P.dark);click('theme',()=>{P.dark=document.documentElement.classList.toggle('dark');LW.theme(P.dark)})
click('shot',capture);click('sound',sound)
click('cinema',()=>theatre(true));click('exit',()=>theatre(false));document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&cinema)theatre(false)})
function zoom(k){P.zoom=clamp(P.zoom*k,.5,5);manualUntil=performance.now()+20000}
click('plus',()=>zoom(1.18));click('minus',()=>zoom(1/1.18))
import('../shared/move.js').then(({steer,slide,within})=>steer({el:canvas,can:()=>{freeHere();return true},cursorZoom:()=>camera===iso,wake:()=>{manualUntil=performance.now()+20000;lastCut=S.t},
 turn:turnBy,
 move:(x,y)=>{
  if(P.cam===9){const k=.05/P.zoom,a=P.yaw,p=P.pitch,u=y*k,v=-x*k,f=P.free;f[0]=clamp(f[0]+v*cos(a)-u*sin(a)*cos(p),-95,95);f[2]=clamp(f[2]-v*sin(a)-u*cos(a)*cos(p),-85,85);f[1]=clamp(f[1]-u*sin(p),1.2,58);return}
  const [a,b]=slide(P.yaw,P.cam===8?.93:P.pitch,(iso.right-iso.left)/W,x,y);P.pan=within(P.pan[0]+a,P.pan[1]+b,70)},
 zoom:k=>{const was=P.zoom;zoom(k);return P.zoom/was},home:()=>changeCam(0)}))
const points=new Map();let travel=0
canvas.onpointerdown=e=>{if(e.button&&e.pointerType==='mouse')return;canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY]);travel=points.size>1?80:0;lastCut=S.t;manualUntil=performance.now()+20000}
canvas.onpointermove=e=>{const p=points.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];points.set(e.pointerId,[e.clientX,e.clientY]);travel+=hypot(dx,dy);if(travel>4&&points.size===1){freeHere();turnBy(dx,dy)}}
canvas.onpointercancel=e=>points.delete(e.pointerId)
canvas.onpointerup=e=>{
 if(!points.delete(e.pointerId)||travel>6)return
 let r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top
 function dist(X,Y,Z){let v=new V(X,Y,Z).project(camera);return v.z>1?1e9:hypot(x-W*(v.x+1)/2,y-H*(1-v.y)/2)}
 if(dist(12,10,-10)<23){$('turnTide').click();return}
 let b=null,D=W<550?14:20
 for(let o of S.ships){let d=dist(o.x,sea+1,o.z);if(d<D){b=o;D=d}}
 if(!b)return inspect(dist)
 if(b.i==P.sel&&enabled)horn(b);select(b.i)
}
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||document.querySelector('dialog[open]'))return;const k=e.key.toLowerCase();if(k==='escape')hideItem()})
if(!S.radio.length){let active=S.ships[S.owner];if(active?.st=='Inbound')talk(S,active,0,4);else talk(S,null,0,6+S.w,20);radioStep(S);if(!S.log.length)log(S,'Gannet inbound, east channel')}
if(migrated)text('saveNote','Your earlier harbour was brought over.');if(storageIssue)text('saveNote','This browser cannot save. Use Save a file to keep this harbour.')
let last=performance.now(),acc=0,uiAt=0,saveAt=14000,discard=false,first=true
LW.speed((rate,off)=>P.speed=off?0:rate);LW.sound(false);LW.theme(P.dark);build();moreLand();resize();new ResizeObserver(resize).observe($('view'));addEventListener('resize',resize);information()
function frame(t){
 requestAnimationFrame(frame)
 let delta=min(.25,max(0,(t-last)/1000));last=t
 acc+=delta*P.speed
 while(acc>=.05){tick(S,.05);acc-=.05}
 draw();skydraw()
 if(t>uiAt){uiAt=t+160;information()}
 if(t>saveAt){save();saveAt=t+17000}
 if(first){first=false;$('loading').hidden=true}
}
setInterval(()=>{if(enabled)mix()},72)
addEventListener('pagehide',()=>{if(!discard)save()})
// The whole island on the home page, and your own view back when you step inside
LW.home({kept:[()=>({cam:P.cam,zoom:P.zoom,yaw:P.yaw,pitch:P.pitch,pan:[...P.pan],free:[...P.free],follow:P.follow,raw:P.raw}),k=>Object.assign(P,k)],
 front(){Object.assign(P,{cam:0,zoom:1,yaw:.48,pitch:.525,pan:[0,0],follow:0,raw:false})},after(){resize()}})
requestAnimationFrame(frame)
