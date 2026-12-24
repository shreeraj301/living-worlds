// Hot Metal engine. The interface around it lives in index.html and ../shared.
import * as THREE from 'three';
import {createHotMetalValley} from './hot-metal-valley.js';

// Colours of the works. Left: the number in the model. Right: what is painted.
const PAINT={0x201e20:0x2a2c3a,0x373334:0x4a4a58,0x46565a:0x5f7489,0x708281:0x9fb1bf,0x2c3b41:0x3c4d62,0xd7ceb5:0xefe0c2,0x777363:0xa8987c,0xc49b28:0xf2b32e,0xe3ba45:0xffd257,0x193337:0x1f5561,0x8c4933:0xb5512f,0x754331:0xa84a35,0x4d3830:0x7d5540,0x838071:0xb9ab92,0x25525a:0x21687a,
0x655644:0xa5673f,0x5e5447:0x985c3b,0x5d5045:0x8a5338,0x534942:0x7c4a36,0x453f3d:0x6d4236,0x393737:0x5e3b36,0x343036:0x503437,0x4d4844:0x5d6272,0x1b2326:0x363a4a,0x456061:0x2f7a7c,0x383737:0x9a8d7c,0x3d3a39:0x94877a,0x3b3938:0x8e8274,0x413d39:0x9f917d,0x393738:0x91867a,0x293e45:0x4b6472,0xb4bfc1:0xeef3f5,0x52624b:0x4d8250,0x6c7651:0x75a356,0x858357:0x9aa14e,
0x212529:0x2b3040,0x4f606b:0x5c7186,0x9caab4:0xb3c1cb,0x16181b:0x1c1f2c,0x376370:0x2f7d94,0xa2463a:0xd0452f,0x567a57:0x4f9a5b,0x405d76:0x3f6fae,0x7a5773:0x9a5c94,0x954b2c:0xb5512f,0xd69828:0xf0a12a,0xf3b340:0xffc23d};
// Every surface shares these: snow that settles on top faces, seasons in the greens, and the orange light of the furnace.
const AIR={snow:{value:0},season:{value:0},heat:{value:0},sway:{value:0}};
function weathered(m){
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{uSnow:AIR.snow,uSeason:AIR.season,uHeat:AIR.heat});
  s.vertexShader='varying vec3 vAt,vUp;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  mat4 mm=modelMatrix;
  #ifdef USE_INSTANCING
  mm=modelMatrix*instanceMatrix;
  #endif
  vAt=(mm*vec4(position,1.)).xyz;vUp=normalize(mat3(mm)*normal);`);
  s.fragmentShader='varying vec3 vAt,vUp;uniform float uSnow,uSeason,uHeat;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  {vec3 c=diffuseColor.rgb;
  if(c.g>c.r*1.12&&c.g>c.b*1.3){
   if(uSeason==0.)diffuseColor.rgb=c*vec3(1.06,1.12,.92);
   if(uSeason==2.)diffuseColor.rgb=mix(c,vec3(c.g*1.5,c.g*.78,c.b*.5),.66+.22*sin(vAt.x*.7+vAt.z*1.1));
   if(uSeason==3.)diffuseColor.rgb=mix(c,vec3(dot(c,vec3(.33)))*vec3(1.15,1.,.86),.7);
  }
  bool wetc=c.b>c.r*1.7&&c.b>.045;
  if(uSnow>.01&&vUp.y>.6&&!wetc){
   float n=.5+.25*sin(vAt.x*.83+sin(vAt.z*.51)*2.)+.25*sin(vAt.z*1.17+vAt.x*.31);
   float far=smoothstep(14.,70.,length(vAt.xz));
   n+=.8*(1.-smoothstep(22.,30.,length(vAt.xz-vec2(-56.,1.)))); // the slag heap is warm, so snow does not lie on it
   diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.6,.64,.68),vec3(.82,.9,.96),far),smoothstep(n-.16,n+.16,uSnow*1.12)*.93);
  }}`).replace('#include <opaque_fragment>',`
  if(uHeat>.004){vec3 to=vec3(-13.,3.,1.)-vAt;float d=length(to);
   outgoingLight+=diffuseColor.rgb*vec3(1.9,.62,.14)*uHeat*max(0.,dot(normalize(vUp),to/d)+.12)*22./(22.+d*d*.055);}
  #include <opaque_fragment>`);
 };
 m.customProgramCacheKey=()=>'weathered';return m;
}

class FoundrySim {
  constructor(seed=7) {
    this.watchdogAt=0;this.rng=(Number(seed)>>>0)||7;this.elapsed=0;this.clock=6.2;this.time=6.2;this.day=1;this.dayRuns=true;this.heat=402;this.bay=1;this.temp=1520;this.tonnage=0;this.weather='Industrial Fog';this.season='Spring';this.shift='Day';this.weatherAuto=true;this.weatherAt=52;this.weatherHistory=[];this.eventLog=[];this.queue=[];this.wind={dir:270,speed:8};this.windTarget=270;this.windSpeed=8;this.windAt=27;this.windHold=0;
    this.phase='Ready to tap';this.phaseId='ready';this.phaseAge=0;this.quench=0;this.pour=0;this.steam=.17;this.sparks=0;this.magnet=0;this.mill=0;this.tip=0;this.gates=0;this.visibility=.78;this.rare=null;this.rareAt=84;this.cooldowns={};this.cadence=13;this.requestedBay=null;this.operatorHold=0;this.role='Autonomous';this.inventory={scrap:440,coke:270,coil:18};this.bays=Array.from({length:3},()=>({temp:32,phase:'Available',age:0}));this.crane={x:-12,z:-2.5,y:5.55,sx:0,sz:0,tilt:0,loaded:false,vx:0,vz:0,wx:0,wz:0};this.train={x:-16,moving:false,speed:0,destination:-16,trip:'staged',slack:0,coupled:true};this.roadLock=false;this.crewLock=false;this.bayLock=null;this.status='Furnace crew preparing for first tap';
    this.roadPath=[{x:17,z:6.4},{x:-17,z:6.4},{x:-17,z:-8},{x:12,z:-8},{x:12,z:11.5},{x:17,z:11.5}];
    this.roadLength=0;this.roadPath.forEach((p,i)=>{const q=this.roadPath[(i+1)%this.roadPath.length];p.at=this.roadLength;p.len=Math.hypot(q.x-p.x,q.z-p.z);this.roadLength+=p.len;});
    const types=[['Slag-Cat 2','slag',3.9],['Coil-Haul 5','coil',3.55],['Scrap 11','dump',3.3],['Fork 3','forklift',2.75],['Works 10','pickup',3.9],['Fire-8','fire',3.6],['Aid 1','ambulance',3.55],['Shift 6','bus',3.3],['Bowser 2','bowser',3.15],['Sweep 4','sweeper',2.85],['Lance 12','service',3.15],['Canteen 7','van',3.6]];
    this.road=types.map(([id,kind,max],i)=>({id,kind,max,s:(i*this.roadLength/types.length+2)%this.roadLength,v:0,x:0,z:0,angle:0,steer:0,loaded:false,fuel:100,wait:0}));
    this.crew=['Floor Foreman','Crane Operator','Furnace Melter','Rail Switcher','Slag Driver','Metallurgist','Millwright','Safety Inspector','Shift Worker','Visitor','Canteen Staff'].map((role,i)=>({role,id:i+1,x:-13+i*2.2,z:-4.85,routine:i===9?'Gallery':i===10?'Canteen':'On shift',experience:0}));
    this.metrics={cycles:0,railPasses:0,events:0,recovered:0,gantryHours:0,violations:0,roadEdits:0,slagTips:0,coilLoads:0};
    this.rareNames=['Emergency Tap-Out','Excessive Ladle Sway','Quench-Tower Steamout','Rail Crossing Fault','Scrap-Pile Avalanche','Refractory Brick Delivery','Open-Plant Heritage Day','Visiting Heavy Scrap Train','Thermal Fire Drill','Molten Rain-Steam Surge','Gantry Rail Inspection','Late Shift-Change Bus'];
    this.weatherNames=['Clear','Partly Cloudy','Overcast','Light Rain','Heavy Rain','Industrial Fog','Thunderstorm','Strong Wind','Snow'];
    this.applyRoadPositions();this.updateViews();
    this.emit('dispatch','PULPIT · Hot Metal calling. Heat Four-Zero-Two is staged for first tap.','Tap House');
  }
  rand(){let x=this.rng|0;x^=x<<13;x^=x>>>17;x^=x<<5;this.rng=x>>>0;return this.rng/4294967296;}
  clamp(x,a=0,b=1){return Math.min(b,Math.max(a,x));}
  toward(x,g,k){return x<g?Math.min(g,x+k):Math.max(g,x-k);}
  emit(type,text,channel='Gantry Floor'){
    const e={type,text,channel,time:this.time,day:this.day};
    this.queue.push(e);if(this.queue.length>40)this.queue.shift();
    this.eventLog.push(e);if(this.eventLog.length>90)this.eventLog.shift();
  }
  drain(){return this.queue.splice(0);}
  snapshot(){const o={};for(const k of Object.keys(this))if(!['queue','weatherNames','rareNames','roadPath','roadLength','units','schedule'].includes(k))o[k]=this[k];return JSON.parse(JSON.stringify({version:1,...o}));}
  restore(obj){
    if(!obj||obj.version!==1||!Number.isFinite(obj.elapsed)||!Number.isFinite(obj.clock)||!obj.crane||!obj.train||obj.road?.length!==12||obj.bays?.length!==3||!this.weatherNames.includes(obj.weather))return false;
    for(const k of Object.keys(this.snapshot()))if(k!=='version'&&Object.hasOwn(obj,k))this[k]=JSON.parse(JSON.stringify(obj[k]));
    this.queue=[];this.applyRoadPositions();this.updateViews();return true;
  }
  setWeather(name,manual=false){
    if(!this.weatherNames.includes(name))return false;
    const changed=this.weather!==name;this.weather=name;if(manual)this.weatherAuto=false;
    this.weatherAt=this.elapsed+36+this.rand()*75;
    if(changed){this.weatherHistory.push({day:this.day,time:this.time,name});if(this.weatherHistory.length>40)this.weatherHistory.shift();
      this.emit(name==='Thunderstorm'?'thunder':'weather','SAFETY · '+name.toUpperCase()+(name==='Thunderstorm'?'. Overhead travel paused.':'. Advisory copied around the yard.'),'Safety / Quench');}
    return changed;
  }
  setPhase(id,label,type,text,channel){
    this.phaseId=id;this.phase=label;this.phaseAge=0;
    if(text)this.emit(type,text,channel);
  }
  action(name,value){
    const n=String(name).toLowerCase().replace(/[ _-]+/g,'');
    switch(n){
      case 'weather': if(value==='Auto'||value==='auto'){this.weatherAuto=true;this.weatherAt=this.elapsed+12;return true;}return this.setWeather(value,true);
      case 'hour':this.time=((value%24)+24)%24;this.clock=(this.day-1)*24+this.time;return true;
      case 'season': if(['Spring','Summer','Autumn','Winter'].includes(value)){this.season=value;return true;}return false;
      case 'preset':return this.preset(value);
      case 'role':this.role=value||'Autonomous';return true;
      case 'quench':case 'triggerquench':this.quench=1;this.emit('quench','QUENCH · Water on. Expect white-out around the tower.','Safety / Quench');return true;
      case 'pour':case 'triggerpour':
        if(this.phaseId==='ready')this.phaseAge=Math.max(this.phaseAge,this.cadence-1);
        if(this.phaseId==='idle')this.phaseAge=Math.max(this.phaseAge,10);
        this.emit('operator','FOREMAN · Priority pour requested. Gantry interlocks remain active.');return true;
      case 'wind':case 'windsock':
        this.windTarget=Number.isFinite(value)?((value%360)+360)%360:(this.wind.dir+95+this.rand()*65)%360;this.windSpeed=7+this.rand()*12;this.windAt=this.elapsed+85;return true;
      case 'bay':case 'bookbay': this.requestedBay=this.clamp(Number(value)||0,0,2)|0;this.emit('operator','PULPIT · F'+(this.requestedBay+1)+' entered in the next-free bay queue.');return true;
      case 'rail':case 'clearcrossing': if(this.train.trip==='staged' && ['idle','quench','roll'].includes(this.phaseId)){this.train.destination=20.5;this.train.trip='out';}this.emit('operator','SWITCHER · Crossing request copied. Road clearance takes priority over movement.','Hot-Metal Rail');return true;
      case 'pauselift':case 'pause':this.operatorHold=this.operatorHold>.15?0:15;this.emit('operator',this.operatorHold?'PULPIT · Operator hold requested.':'PULPIT · Operator hold released.');return true;
      case 'cadence':this.cadence=this.clamp(Number(value)||13,5,50);return true;
      case 'delivery':return this.startRare(7,true);
      case 'heritage':return this.startRare(6,true);
      case 'event':return this.startRare(Number.isInteger(value)?value:this.rareNames.findIndex(x=>x.toLowerCase()===String(value).toLowerCase()),true);
      default:return false;
    }
  }
  preset(name){
    const k=String(name).toLowerCase(), picks={
      'dawn first tap':[6.2,'Industrial Fog','Spring',8],'peak steel output':[11.3,'Clear','Summer',5],
      'golden hour smelt':[17.5,'Partly Cloudy','Autumn',8],'rain-steam deluge':[15.4,'Heavy Rain','Spring',9],
      'midnight molten glow':[.25,'Industrial Fog','Winter',8],'open-plant day':[10.35,'Partly Cloudy','Summer',10],
      'winter frost & fire':[17.2,'Snow','Winter',12],'the graveyard shift':[3.5,'Overcast','Autumn',11],
      'a day at hot metal':[5.65,'Clear','Spring',13]};
    const p=k==='surprise me'?Object.values(picks)[Math.floor(this.rand()*9)]:picks[k];if(!p)return false;
    this.clock=(this.day-1)*24+p[0];this.time=p[0];this.season=p[2];this.cadence=p[3];this.setWeather(p[1]);this.weatherAt=this.elapsed+200;
    if(k==='open-plant day')this.startRare(6,true);
    if(k==='rain-steam deluge')this.startRare(9,true);
    return true;
  }
  startRare(i,forced=false){
    if(i<0||i>=this.rareNames.length||(!forced&&(this.rare||this.elapsed<(this.cooldowns[i]||0))))return false;
    if(this.rare){this.emit('recovery','SAFETY · '+this.rare.name+' reported clear.','Safety / Quench');this.metrics.recovered++;}
    const length=[20,16,20,24,21,24,42,44,26,26,24,34][i];
    this.rare={i,name:this.rareNames[i],left:length,duration:length};this.cooldowns[i]=this.elapsed+210+this.rand()*175;this.metrics.events++;
    const eventText=[
      'MELTER · Priority tap-out. Fire Eight to the hot apron.','CRANE · Ladle oscillating. Braking and damping.',
      'QUENCH · White-out at the cab. Holding overhead travel.','SWITCHER · Gates latched down. Millwright en route.',
      'MAGNET · Scrap spill. Service lane narrowed until pickup.','PULPIT · Refractory brick convoy now on site.',
      'FOREMAN · Open-plant Day under way. Visitors behind the line.','SWITCHER · Visiting heavy gondolas entering under rail priority.',
      'FIRE EIGHT · Foam monitor exercise. Safety has the lane.','QUENCH · Cloudburst at Bay Two. Stand back from the fresh molds.',
      'MILLWRIGHT · Testing overhead rail. Suspend the next lift.','FOREMAN · Incoming bus late. Day crew hold at the canteen.'];
    if(i===0&&this.phaseId==='ready')this.phaseAge=Math.max(this.cadence-1,this.phaseAge);
    if(i===1){this.crane.wx+=.24;this.crane.wz-=.16;}
    if(i===2||i===9)this.quench=1;
    if(i===5){this.inventory.coke+=48;this.inventory.scrap+=30;}
    if(i===7){this.train.visiting=true;this.train.requested=true;}
    if(i===9)this.setWeather('Heavy Rain');
    this.emit(i===2||i===9?'quench':i===7?'rail':i===0||i===8?'alarm':'rare',eventText[i],i===7||i===3?'Hot-Metal Rail':i===1||i===10?'Gantry Floor':'Safety / Quench');
    return true;
  }
  applyRoadPositions(){
    for(const r of this.road){
      let i=this.roadPath.findIndex(p=>r.s>=p.at&&r.s<p.at+p.len);if(i<0)i=0;
      const a=this.roadPath[i],b=this.roadPath[(i+1)%6],t=this.clamp((r.s-a.at)/a.len);
      r.x=a.x+(b.x-a.x)*t;r.z=a.z+(b.z-a.z)*t;r.angle=Math.atan2(b.x-a.x,b.z-a.z);r.seg=i;
      r.steer=i<6?Math.sin(t*Math.PI)*.06+(1-this.clamp((1-t)*a.len,0,3)/3)*.33:0;
      r.loaded=r.kind==='slag'?(this.phaseId==='tip'||this.phaseId==='roll'&&this.phaseAge<3):r.kind==='coil'?(this.phaseId==='mill'||this.inventory.coil>14):r.kind==='dump'&&this.rare?.i===5;
    }
  }
  driveRoad(dt){
    const len=this.roadLength, crossingS=this.roadPath[3].at+16.7, gateAt=crossingS-3.3;
    for(const r of this.road){
      let gap=len;for(const other of this.road){if(other===r)continue;const d=(other.s-r.s+len)%len;if(d<gap)gap=d;}
      const toGate=(gateAt-r.s+len)%len;
      let free=Math.max(0,gap-3.25),block=(this.roadLock || this.gates>.08)&&toGate<16;
      if(block)free=Math.min(free,toGate);
      if(this.rare?.i===4&&r.seg===1)free=Math.min(free,2);
      if(this.crewLock&&r.seg===0&&Math.abs(r.x+13)<3)free=Math.min(free,1.2);
      const active=r.kind==='fire'&&[0,8].includes(this.rare?.i), vMax=active?r.max*1.22:r.loaded?r.max*.78:r.max;
      const target=Math.min(vMax,Math.sqrt(Math.max(0,2*5*free)));
      r.v=this.toward(r.v,target,(target<r.v?7:1.8)*dt);
      const delta=Math.min(free,r.v*dt);r.s=(r.s+delta)%len;
      if(delta<.002){r.wait+=dt;}else {r.wait=0;r.fuel=Math.max(60,r.fuel-dt*.0019);}
    }
    this.applyRoadPositions();
  }
  moveAxis(val,vel,target,max,acc,dt){
    const diff=target-val;
    if(Math.abs(diff)<.001&&Math.abs(vel)<.06)return [target,0];
    const vGoal=Math.sign(diff)*Math.min(max,Math.sqrt(2*acc*Math.abs(diff)));
    const next=this.toward(vel,vGoal,acc*dt), move=next*dt;
    return (move*diff>0&&Math.abs(move)>Math.abs(diff))?[target,0]:[val+move,next];
  }
  driveRail(dt){
    const t=this.train,x=t.x, towardRight=t.destination>x+.02, willCross=t.destination>18||x>7.8, needsLock=x>6||towardRight&&t.destination>18;
    const occupied=this.road.some(r=>Math.abs(r.x-12)<1.1&&r.z>6.1&&r.z<11.15);
    this.roadLock=Boolean(willCross&&needsLock||this.rare?.i===3);
    this.gates=this.toward(this.gates,this.roadLock?1:0,dt*(this.roadLock?1.2:.75));
    const hasAuthority=this.gates>.999&&!occupied&&this.rare?.i!==3;
    const trackGoal=willCross&&!hasAuthority?(x<12?Math.min(t.destination,7.6):Math.max(t.destination,18.7)):t.destination;
    const prev=t.speed;[t.x,t.speed]=this.moveAxis(x,t.speed,trackGoal,4.0,.88,dt);t.moving=Math.abs(t.speed)>.07;
    if(Math.abs(t.speed-prev)>.1)t.slack+=Math.sign(t.speed-prev)*.013;
    t.slack=this.toward(t.slack,t.speed*.035,.18*dt);
    const onCross=t.x>8.8&&t.x<18.7;
    if(onCross&&occupied)this.metrics.violations++;
    if(t.trip==='out'&&Math.abs(t.x-20.5)<.02){
      t.trip='turn';t.pause=t.visiting?4.5:2.1;this.metrics.railPasses++;
      this.emit('crossing','SWITCHER · East portal reached. Changing ends.','Hot-Metal Rail');
    }
    if(t.trip==='turn'){t.pause-=dt;if(t.pause<=0){t.trip='back';t.destination=-16;}}
    if(t.trip==='back'&&Math.abs(t.x+16)<.02){t.trip='staged';t.visiting=false;this.metrics.railPasses++;
      this.emit('crossing','SWITCHER · Torpedo spotted at Tap House. Road released.','Hot-Metal Rail');}
    if(t.requested&&t.trip==='staged'&&['idle','quench','roll','mill'].includes(this.phaseId)){t.trip='out';t.destination=20.5;t.requested=false;}
  }
  driveCrane(tx,tz,ty,halt,dt){
    const c=this.crane,px=c.vx,pz=c.vz;
    const speed=this.weather==='Strong Wind'?1.25:2.65;
    if(halt){tx=c.x;tz=c.z;ty=c.y;c.vx=this.toward(c.vx,0,1.6*dt);c.vz=this.toward(c.vz,0,1.6*dt);}
    else {[c.x,c.vx]=this.moveAxis(c.x,c.vx,tx,speed,1.45,dt);[c.z,c.vz]=this.moveAxis(c.z,c.vz,tz,speed*.87,1.8,dt);c.y=this.toward(c.y,ty,dt*1.03);}
    const active=c.loaded||this.rare?.i===1,length=this.clamp(6.35-c.y,1.1,5.4),g=8.7;
    const windDir=this.wind.dir*Math.PI/180, gust=this.wind.speed*.0015*Math.sin(this.elapsed*.87)*Number(active);
    const k=(halt||this.phaseId==='damp')?1.34:.68;
    c.wx+=(-g/length*Math.sin(c.sx)-k*c.wx-(c.vx-px)/dt*.095+Math.cos(windDir)*gust)*dt;
    c.wz+=(-g/length*Math.sin(c.sz)-k*c.wz-(c.vz-pz)/dt*.095+Math.sin(windDir)*gust)*dt;
    c.sx=this.clamp(c.sx+c.wx*dt,-.57,.57);c.sz=this.clamp(c.sz+c.wz*dt,-.57,.57);
    if(Math.abs(c.vx)+Math.abs(c.vz)>.08)this.metrics.gantryHours+=dt/3600;
  }
  clockAndClimate(dt){
    const op=this.rare?.i;
    this.elapsed+=dt;if(this.dayRuns)this.clock+=dt/60;this.time=this.clock%24;this.day=(this.clock/24|0)+1;
    this.shift=this.time>=6&&this.time<14?'Day':this.time>=14&&this.time<22?'Swing':'Graveyard';
    for(const b of this.bays){b.temp=Math.max(23,b.temp-(b.temp-23)*dt*.048);b.age+=dt;if(b.phase==='Poured')b.phase='Cooling';if(b.phase==='Cooling'&&b.temp<380)b.phase='Available';}
    if(this.rare){this.rare.left-=dt;if(this.rare.left<=0){const name=this.rare.name;this.rare=null;this.metrics.recovered++;
        this.emit('recovery','SAFETY · '+name+' cleared. Resuming the regular schedule.','Safety / Quench');}}
    if(this.elapsed>this.rareAt&&!this.rare){this.startRare(Math.floor(this.rand()*12));this.rareAt=this.elapsed+48+this.rand()*90;}
    if(this.weatherAuto&&this.elapsed>this.weatherAt){
      const cold=this.season==='Winter', list=cold?[0,1,2,3,5,7,8,8]:[0,1,1,2,3,4,5,6,7];
      this.setWeather(this.weatherNames[list[Math.floor(this.rand()*list.length)]]);
    }
    if(this.elapsed>this.windAt){this.windTarget=this.rand()*360;this.windSpeed=this.weather==='Strong Wind'?23+this.rand()*9:4+this.rand()*10;this.windAt=this.elapsed+26+this.rand()*78;}
    const turn=(this.windTarget-this.wind.dir+540)%360-180;this.wind.dir=(this.wind.dir+this.clamp(turn,-dt*15,dt*15)+360)%360;
    this.wind.speed=this.toward(this.wind.speed,this.weather==='Strong Wind'?Math.max(this.windSpeed,22):this.windSpeed,dt*1.5);
    this.windHold=Math.abs(turn)<16?this.windHold+dt:0;
    this.operatorHold=Math.max(0,this.operatorHold-dt);this.quench=Math.max(0,this.quench-dt*(op===2?.071:.113));
    const rain=['Heavy Rain','Thunderstorm'].includes(this.weather)?.55:this.weather==='Light Rain'?.23:this.weather==='Snow'?.15:0;
    const hot=Math.max(...this.bays.map(b=>b.temp))>480||this.phaseId==='pour'||this.phaseId==='tap';
    this.steam=this.toward(this.steam,this.clamp(Math.max(this.quench*.97,op===2?.9:0,op===9?.85:0,rain*Number(hot),this.weather==='Industrial Fog'?.34:.075)),dt*.65);
    this.visibility=this.clamp(1-this.steam*(op===2?.88:.61)-(this.weather==='Industrial Fog'?.16:0)-(rain>.4?.16:0),.08,1);
  }
  chooseBay(){
    const suggested=this.requestedBay??((this.heat-401)%3+3)%3;
    const sustained=this.windHold>9&&this.wind.speed>13;
    const safe=sustained&&suggested===1?(Math.cos(this.wind.dir*Math.PI/180)>0?2:0):suggested;
    const order=[safe,(safe+1)%3,(safe+2)%3];
    return order.find(i=>this.bays[i].phase==='Available')??null;
  }
  tickHeat(dt){
    const c=this.crane, ids=this.phaseId, a=this.phaseAge+=dt, op=this.rare?.i;
    const blocked=this.weather==='Thunderstorm'||this.visibility<.29||op===10||this.operatorHold>0;
    const metalLock=Boolean(c.loaded&&(['travel','damp','lower','pour'].includes(ids)));
    this.crewLock=metalLock||op===8;
    const pathClear=!this.crew.some(p=>p.z>-3.3&&p.z<-1.7&&Math.abs(p.x-c.x)<1.65);
    const bx=[-5,2,9][this.bay], sway=Math.hypot(c.sx,c.sz), settled=sway<.049&&Math.hypot(c.wx,c.wz)<.105;
    const at=(x,z,y)=>Math.abs(c.x-x)<.09&&Math.abs(c.z-z)<.09&&Math.abs(c.y-y)<.09;
    let tx=c.x,tz=-2.5,ty=c.y,hold=blocked,tilt=0,fire=0,pour=0;
    this.status=blocked?(this.weather==='Thunderstorm'?'Lightning watch · overhead pause':this.visibility<.29?'Cab obscured by steam':op===10?'Overhead inspection · lifts held':'Foreman lift hold'):this.phase;
    switch(ids){
      case 'ready':
        tx=-15;ty=5.55;
        if(a>=this.cadence&&this.train.trip==='staged'&&at(-15,tz,5.55)&&!blocked){
          const b=this.chooseBay();if(b!==null){this.bay=b;this.bayLock=b;this.requestedBay=null;this.bays[b].phase='Booked';
            this.setPhase('tap','Tapping furnace','tap','MELTER · Heat '+this.heat+' going to tap. Bay F'+(b+1)+' reserved.','Tap House');}
        }break;
      case 'tap':
        tx=-15;ty=5.55;fire=.83;
        if(a>7.5){this.setPhase('hook','Hooking ladle','lift','CRANE · Bridge spotted at Tap House. Lowering the empty hook.');}
        break;
      case 'hook':
        tx=-15;ty=.94;
        if(at(tx,tz,ty)&&!blocked&&settled){c.loaded=true;this.setPhase('hoist','Hoisting ladle','lift','CRANE · Ladle engaged. Hoisting clear of the hearth.');}
        break;
      case 'hoist':
        tx=-15;ty=5.55;
        if(at(tx,tz,ty)&&!blocked)this.setPhase('travel','Bridging hot metal','motor','FOREMAN · Apron clear. Bridge moving toward F'+(this.bay+1)+'.');
        break;
      case 'travel':
        tx=bx;ty=5.55;hold=hold||!pathClear;
        if(at(tx,tz,ty)&&!blocked&&pathClear)this.setPhase('damp','Damping ladle sway','motor','CRANE · Holding over the bay to damp the swing.');
        break;
      case 'damp':
        tx=bx;ty=5.55;
        if(!blocked&&settled&&a>1.3&&pathClear)this.setPhase('lower','Lowering into bay','lift','PULPIT · Sway below limit. Bay floor stays closed.');
        break;
      case 'lower':
        tx=bx;ty=1.89;
        if(sway>.13)hold=true;
        if(at(tx,tz,ty)&&!blocked&&settled&&pathClear){
          this.bays[this.bay].phase='Pouring';this.bays[this.bay].temp=this.temp;this.bays[this.bay].age=0;
          this.setPhase('pour','Casting ingots','pour','FOREMAN · Stand clear. Pouring into Bay F'+(this.bay+1)+'.','Gantry Floor');
        }break;
      case 'pour':
        tx=bx;ty=1.89;tilt=blocked?.1:(Math.sin(Math.PI*this.clamp(a/10.5))*.94+.13);fire=blocked?.05:.93;pour=blocked?0:this.clamp(a/1.4)*this.clamp((11.5-a)/1.5);
        if(blocked){this.phaseAge-=dt;this.bays[this.bay].temp=Math.max(1260,this.bays[this.bay].temp);}
        else this.bays[this.bay].temp=Math.max(this.bays[this.bay].temp,this.temp-95);
        if(a>=11.5&&!blocked){
          const tons=24+Math.floor(this.rand()*8);this.tonnage+=tons;this.bays[this.bay].phase='Poured';this.bays[this.bay].age=0;
          this.inventory.scrap=Math.max(0,this.inventory.scrap-22);this.inventory.coke=Math.max(0,this.inventory.coke-11);
          c.loaded=false;
          this.setPhase('tip','Clearing residual slag','slag','SLAG-CAT TWO · Mold fill confirmed. Taking slag to the cooling pit.','Safety / Quench');
        }break;
      case 'tip':
        tx=bx;ty=5.55;fire=.22;this.tip=Math.sin(Math.PI*this.clamp(a/10));
        if(a>10){this.metrics.slagTips++;this.tip=0;this.quench=1;this.setPhase('quench','Quenching coke','quench','QUENCH · Water on. Large plume expected on the west side.','Safety / Quench');}
        break;
      case 'quench':
        tx=-15;ty=5.55;fire=.22;
        if(a>10){
          if(this.train.trip==='staged'){this.train.trip='out';this.train.destination=20.5;
            this.emit('rail','SWITCHER · Hot-metal consist outbound. Closing road crossing.','Hot-Metal Rail');}
          this.setPhase('roll','Moving cooled ingots','ingot','METALLURGIST · Surface temperature falling. Ingot Three shuttling to the mill.','Tap House');}
        break;
      case 'roll':
        tx=-15;ty=5.55;this.mill=this.clamp(a/6);
        if(a>10)this.setPhase('mill','Rolling and loading coils','mill','MILL · Coils rolling off stand. Coil-Haul Five ready at the loading lane.','Tap House');
        break;
      case 'mill':
        tx=-15;ty=5.55;this.mill=this.clamp((12-a)/5);
        if(a>12){this.metrics.coilLoads++;this.inventory.coil=Math.max(0,this.inventory.coil+4-3);this.setPhase('idle','Heat complete','complete','PULPIT · Heat '+this.heat+' closed. Released Bay F'+(this.bay+1)+'.');this.bayLock=null;this.metrics.cycles++;}
        break;
      case 'idle':
        tx=-15;ty=5.55;this.mill=0;
        if(a>10&&this.train.trip==='staged'){this.heat++;this.temp=1490+Math.floor(this.rand()*64);if(this.inventory.coke<55){this.inventory.coke+=110;this.emit('delivery','YARD · Coke bunker replenished.','Safety / Quench');}if(this.inventory.scrap<52){this.inventory.scrap+=135;this.emit('delivery','YARD · Scrap cache replenished.','Safety / Quench');}
          this.setPhase('ready','Ready to tap','dispatch','MELTER · Heat '+this.heat+' ready for next tap.','Tap House');}
        break;
    }
    this.pour=this.toward(this.pour,pour,dt*2.4);this.sparks=this.toward(this.sparks,Math.max(fire,op===8?.4:0),dt*1.4);
    this.magnet=this.clamp(op===4?.7+Math.sin(this.elapsed*3)*.3:(Math.sin(this.elapsed*.52)+1)*.5);
    c.tilt=this.toward(c.tilt,tilt,dt*1.15);
    if(this.phaseAge>90&&this.elapsed>(this.watchdogAt||0)){
      this.watchdogAt=this.elapsed+90;this.metrics.roadEdits++;this.operatorHold=0;
      if(!blocked&&['ready','idle'].includes(ids)&&Math.abs(this.train.speed)<.03&&this.train.trip!=='staged'){this.train.destination=-16;this.train.trip='back';}
      this.emit('recovery','PULPIT · Watchdog has reissued standby. Active safety locks remain in force.','Safety / Quench');
    }
    if(c.loaded&&this.crane.y<1.65&&!['hoist','hook'].includes(ids)&&Math.abs(c.vx)+Math.abs(c.vz)>.07)this.metrics.violations++;
    this.driveCrane(tx,tz,ty,hold,dt);
  }
  updateViews(){
    const k=this.phaseId,r=this.rare?.i;
    this.schedule=[0,1,2].map((v)=>({heat:this.heat+v,bay:v?(this.bay+v)%3:this.bay,temp:v?1520+((this.heat+v)%11-5)*4:this.temp,phase:v?'Scheduled':this.phase,alloy:['Structural','Rebar','Plate'][(this.heat+v)%3]}));
    this.units=[['Gantry 1','Crane',this.phase],['Torpedo 4','Rail',this.train.moving?'Rolling':this.train.trip==='turn'?'Changing ends':'Standing'],['Slag-Cat 2','Haul',k==='tip'?'Tipping slag':'Circuit'],['Magnet 7','Scrap',r===4?'Clearing spill':'Sorting'],['Coil-Haul 5','Haul',k==='mill'?'Loading coils':'Circuit'],['Ingot-3','Rail',k==='roll'?'Transferring':'Standing'],['Shunter 9','Rail',this.train.moving?'Coupled':'Standing'],['Skimmer 6','Yard',k==='quench'?'Skimming pit':'Standby'],['Fire-8','Safety',[0,8].includes(r)?'Responding':'Standby'],['Rail-Check 1','Safety',r===3||r===10?'Inspecting':'Standby']].map(([id,kind,phase])=>({id,kind,phase}));
    const transit=k==='roll'?this.clamp(this.phaseAge/10):k==='mill'?1-this.clamp(this.phaseAge/10):0;
    this.ingot={x:[-5,2,9][this.bay]+(12-[-5,2,9][this.bay])*transit,z:-4.1-transit*2.5,loaded:k==='roll'};
    this.railCheck=[3,10].includes(r)?1:0;this.workload=this.clamp(this.pour+.35*this.mill+.2*Number(Boolean(this.rare)));
  }
  step(seconds){
    if(!Number.isFinite(seconds)||seconds<=0)return;
    const n=Math.max(1,Math.ceil(seconds/.06)),dt=seconds/n;
    for(let i=0;i<n;i++){
      this.clockAndClimate(dt);this.driveRail(dt);this.driveRoad(dt);this.tickHeat(dt);
      const weather=this.weather==='Heavy Rain'||this.weather==='Thunderstorm';
      for(const p of this.crew){
        const fixed=p.id===2||p.id===10||p.id===11, hot=this.crewLock&&(p.id===1||p.id===3||p.id===6);
        const shelter=weather&&!fixed&&p.id%2===0;
        const breakTime=(this.time>12.7&&this.time<13.5)||this.rare?.i===11;
        const stretch=(Math.sin(this.elapsed*.145+p.id*.8)*1.2);
        const goal=hot?-5.4:shelter?-6.3:breakTime&&!fixed?-7.15:p.id===10?3.15:p.id===11?-9:-4.7+Math.sin(p.id)*.5;
        p.z=this.toward(p.z,goal,dt*.64);
        p.x=this.toward(p.x,-13+(p.id-1)*2.2+(fixed?0:stretch),dt*.64);
        p.routine=p.id===10?'Gallery':p.id===11?'Canteen':hot?'Clear of load':shelter?'Taking shelter':breakTime?'On break':p.id===7&&this.railCheck?'Inspection':'On shift';
        p.experience+=dt/360;
      }
    }
    this.updateViews();
  }
}

function buildYard(scene){
 const yard=new THREE.Group(); yard.name='Hot Metal'; scene.add(yard);
 const mats={}, unit=new THREE.BoxGeometry(1,1,1), batches=new Map(), dummy=new THREE.Object3D(); let seed=47107;
 const R=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 function mat(hex,emit=0,metal=0){const k=[hex,emit,metal].join('/');return mats[k]??(mats[k]=weathered(new THREE.MeshStandardMaterial({color:PAINT[hex]??hex,roughness:.85,metalness:0,emissive:emit>.2?hex:0,emissiveIntensity:emit})));}
 const ink=mat(0x201e20), coal=mat(0x373334), steel=mat(0x46565a,.01,.27), edge=mat(0x708281,.01,.28), iron=mat(0x2c3b41,.01,.33), white=mat(0xd7ceb5,.025), floor=mat(0x777363), yellow=mat(0xc49b28,.04), yellow2=mat(0xe3ba45,.08), oil=mat(0x193337), rust=mat(0x8c4933), brick=mat(0x754331), wood=mat(0x4d3830), concrete=mat(0x838071), darkWindow=mat(0x25525a,.12,.27), coldGlass=mat(0x54918e,.22), warmGlass=mat(0xf0a84a,.75), lowRed=mat(0xbd471d,.54), hot=mat(0xff6a21,1.45), whiteHot=mat(0xffc858,1.35);
 function B(g,m,x,y,z,w,h,d,ry=0,rz=0,rx=0){const o=new THREE.Mesh(unit,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
 function S(g,m,x,y,z,w,h,d,ry=0,rz=0,rx=0,shadow=true){const k=g.uuid+'/'+m.uuid+'/'+shadow;let a=batches.get(k);if(!a){a={g,m,shadow,s:[]};batches.set(k,a)}a.s.push([x,y,z,w,h,d,ry,rz,rx]);}
 function buildBatches(){for(const {g,m,shadow,s} of batches.values()){const o=new THREE.InstancedMesh(unit,m,s.length);o.castShadow=shadow;o.receiveShadow=true;s.forEach((v,i)=>{dummy.position.set(v[0],v[1],v[2]);dummy.scale.set(v[3],v[4],v[5]);dummy.rotation.set(v[8],v[6],v[7]);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);});o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();g.add(o);}}
 function label(g,text,x,y,z,w,h,opt={}){const c=document.createElement('canvas');c.width=256;c.height=64;const f=c.getContext('2d');f.fillStyle=opt.bg||'#2b2d28';f.fillRect(0,0,256,64);f.strokeStyle=opt.border||'#d4aa37';f.lineWidth=4;f.strokeRect(3,3,250,58);f.font='bold '+(text.length>21?15:text.length>13?20:29)+'px monospace';f.fillStyle=opt.fg||'#f1d790';f.textAlign='center';f.textBaseline='middle';f.fillText(text,128,33,240);const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.magFilter=THREE.NearestFilter;tx.minFilter=THREE.NearestFilter;const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tx,side:THREE.DoubleSide}));o.position.set(x,y,z);if(opt.floor)o.rotation.x=-Math.PI/2;g.add(o);return o;}
 function bars(g,x,z,n,axis=0,matl=yellow){for(let i=0;i<=n;i++){const u=i*.82;S(g,matl,x+(axis===0?u:0),.48,z+(axis?u:0),.08,.96,.08);}const l=n*.82;for(let j=0;j<2;j++)S(g,matl,x+(axis===0?l*.5:0),.43+j*.31,z+(axis?l*.5:0),axis?.07:l+.08,.08,axis?l+.08:.07);}
 function coil(g,x,y,z,r,m=steel){for(let k=0;k<10;k++){let a=k*Math.PI/5;S(g,m,x+Math.sin(a)*r,y+Math.cos(a)*r,z,.41*r,.45*r,r*1.15,0,-a);}S(g,ink,x,y,z,r*.75,r*.65,r*.97);}
 const strata=[mat(0x655644),mat(0x5e5447),mat(0x5d5045),mat(0x534942),mat(0x453f3d),mat(0x393737),mat(0x343036)];
 for(let layer=0;layer<7;layer++)for(let row=-13;row<=13;row++){const corner=Math.max(0,Math.abs(row)-9), w=44-layer*.68-Math.max(0,corner*corner*.38);if(w>0)S(yard,strata[layer],0,-.25-layer*.48,row*(1-layer*.016),w,.49,1.002*(1-layer*.016),0,0,0,layer>0);}
 const top=[mat(0x383737),mat(0x3d3a39),mat(0x3b3938),mat(0x413d39),mat(0x393738)];
 for(let z=-12.7;z<13.3;z+=2.1)for(let x=-20.8;x<22;x+=2.1){if(Math.abs(x)>19.8&&Math.abs(z)>11.1)continue;S(yard,top[(R()*top.length)|0],x,.006,z,2.08,.017,2.08,0,0,0,false);}
 for(let i=0;i<210;i++){const x=(R()-.5)*41,z=(R()-.5)*25;S(yard,R()<.72?ink:floor,x,.019,z,.05+R()*.35,.009,.022+R()*.047,R()*6,0,0,false);if(i<33&&z>-4&&z<5)S(yard,R()<.7?lowRed:hot,x,.026,z,.12+R()*.65,.011,.025,R()*7,0,0,false);}
 const tarmac=mat(0x4d4844), lane=mat(0xbca57b), teal=mat(0x456061), crossDark=mat(0x1b2326);
 for(const z of [6.4,-8])S(yard,tarmac,0,.028,z,39,.038,1.95,0,0,0,false);
 for(const x of [-19.15,12,18.75])S(yard,tarmac,x,.029,.2,1.96,.038,17.0,0,0,0,false);
 for(const z of [6.4,-8])for(let x=-18;x<19;x+=2.6)S(yard,lane,x,.055,z,.56,.01,.047,0,0,0,false);
 for(const x of [-19.15,12,18.75])for(let z=-7;z<7;z+=2.3)S(yard,lane,x,.055,z,.045,.01,.61,0,0,0,false);
 for(const x of [-19.1,12,18.7])for(const z of [5.02,7.78,9.67])for(let i=-4;i<=4;i++)S(yard,white,x+i*.17,.061,z,.088,.012,.16,0,0,0,false);
 for(let x=-20;x<20;x+=.68)if(Math.abs(x-12)>1.55)S(yard,coal,x,.07,8.7,.25,.15,1.67,0,0,0,false);
 for(const z of [8.13,9.27]){S(yard,edge,0,.175,z,43,.12,.095);S(yard,ink,0,.09,z,43,.035,.23);}
 S(yard,crossDark,12,.097,8.7,2.45,.08,.81);
 for(const x of [-11,-7,-3,1,5,9,16]){S(yard,ink,x,.076,10.46,2.3,.12,.65);S(yard,lowRed,x,.144,10.46,2.05,.035,.43);for(let i=0;i<8;i++)S(yard,iron,x-.91+i*.26,.194,10.46,.105,.08,.66);}
 for(const x of [-19.7,-16.3,-12.9,-9.5,16.9,20.3]){S(yard,concrete,x,.29,7.9,2.8,.52,.19);for(let i=0;i<3;i++)S(yard,edge,x-1.15+i*1.12,.62,7.9,.071,.23,.22);}

 // Gantry runways and cooling bays.
 for(const z of [-6.3,6.3]){
  S(yard,iron,0,5.99,z,37,.54,.28);S(yard,steel,0,6.03,z,37,.10,.63);S(yard,edge,0,6.34,z,37,.10,.39);S(yard,ink,0,6.45,z,37,.10,.13);
  const pz=z+Math.sign(z)*.92;
  for(const x of [-17.4,-10.4,-3.4,3.6,14.7,18.15]){S(yard,floor,x,.19,pz,.83,.38,.79);S(yard,steel,x,3.03,pz,.28,5.75,.29);S(yard,iron,x,3.03,pz,.45,5.75,.085);S(yard,steel,x,5.70,(z+pz)*.5,.30,.17,1.42);S(yard,edge,x,5.2,(z+pz)*.5,.16,1.13,.15,0,.0,Math.sign(z)*.65); S(yard,yellow,x,.56,pz,.37,.25,.41);}
  for(let x=-17;x<18;x+=2)S(yard,rust,x,6.25,z+.33,.16,.22,.14);
 }
 for(let bi=0;bi<3;bi++){const x=[-5,2,9][bi];S(yard,concrete,x,.075,-2.5,5.64,.15,5.08);S(yard,coal,x,.164,-2.55,4.87,.045,3.72);S(yard,ink,x,.21,-2.75,4.04,.053,2.93);
  for(const xx of [-2.4,2.4]){S(yard,steel,x+xx,.215,-2.5,.14,.22,4.18);S(yard,darkWindow,x+xx-.2,.178,-2.48,.19,.015,3.94);}
  for(const zz of [-4.55,-.47])S(yard,steel,x,.209,zz,4.9,.22,.16);
  for(let i=0;i<9;i++)S(yard,yellow,x-2.0+i*.49,.162,.05,.23,.014,.16,-.3,0,0,false);
  label(yard,'F'+(bi+1),x,.166,.52,1.51,.57,{floor:true});bars(yard,x-2.26,-5.15,5,0);
  for(const zz of [-3.82,-3.14,-2.47,-1.8,-1.12])S(yard,iron,x,.255,zz,3.68,.11,.17);
 }
 label(yard,'HOT METAL',-16,.078,11.47,6.1,.78,{floor:true});
 for(const x of [-19.1,18.85])S(yard,yellow,x,.05,-.9,1.01,.015,.10,0,0,0,false);
 const fx=-15,fz=-2.5, pi=Math.PI; const face=fz+1.78;
 S(yard,concrete,fx,.15,fz,6.42,.3,4.55);S(yard,brick,fx,1.71,fz-.99,5.1,3.1,2.46);S(yard,iron,fx,3.42,fz-.6,5.95,.30,3.37);
 for(const dx of [-2.6,2.6]){for(const dz of [-1.68,1.64])S(yard,iron,fx+dx,1.73,fz+dz,.23,3.29,.26);S(yard,steel,fx+dx,1.91,fz,.19,.13,3.88);}
 for(const dx of [-2.6,-1.3,0,1.3,2.6])S(yard,edge,fx+dx,3.48,fz-.14,.1,.095,4.05);
 S(yard,coal,fx,3.58,fz-.12,6.44,.23,4.15);S(yard,steel,fx,3.72,fz-.20,5.68,.16,3.55);S(yard,rust,fx,3.44,fz+1.94,6.5,.21,.12);
 S(yard,ink,fx,1.36,face-.29,3.5,1.90,.56);S(yard,lowRed,fx,1.35,face-.01,2.92,1.36,.12);S(yard,hot,fx,1.22,face+.055,2.15,.77,.09);S(yard,whiteHot,fx,1.05,face+.103,1.86,.31,.035);
 const doors=[];for(const dir of [-1,1]){const o=new THREE.Group();o.position.set(fx+dir*1.43,1.44,face+.07);o.userData.homeX=o.position.x;o.userData.homeY=o.position.y;o.userData.dir=dir;B(o,iron,0,0,0,.72,1.66,.22);B(o,rust,0,-.06,.132,.57,1.21,.046);for(const dy of [-.52,.45])B(o,edge,0,dy,.16,.65,.07,.043);yard.add(o);doors.push(o);}
 for(const dx of [-1.9,1.9]){S(yard,darkWindow,fx+dx,2.14,face,.52,.29,.09);S(yard,hot,fx+dx,1.77,face+.055,.16,.14,.08);}
 for(let i=0;i<13;i++){S(yard,i%4===0?edge:brick,fx-2.19+i*.365,.58,face+.43,.30,.29,.84);}
 label(yard,'TAP HOUSE',fx,2.83,face+.19,3.43,.48);
 for(let i=0;i<6;i++){const y=3.9+i*.54;const w=[3.86,3.56,3.4,3.0,2.58,2.37][i];S(yard,i%2===0?rust:iron,fx-.25,y,fz-1.15,w,.55,w*.7);S(yard,edge,fx-.25,y+.22,fz-1.15,w*1.012,.092,w*.74);}
 for(const [x,z,h,d] of [[-17.65,-4.9,10.65,1.08],[-15.25,-4.88,8.48,.71],[-18.4,-4.94,7.9,.61]]){S(yard,brick,x,h*.51,z,d,h,d);for(let y=2;y<h;y+=1.55)S(yard,rust,x,y,z,d+.10,.16,d+.10);S(yard,iron,x,h,z,d*1.20,.4,d*1.18);S(yard,ink,x,h+.22,z,d*.73,.035,d*.73);for(let y=.63;y<h;y+=.42)S(yard,edge,x+.11,y,z+d*.55,.25,.059,.09);}
 S(yard,iron,-16.48,5.45,-4.87,2.05,.35,.37);S(yard,rust,-15.31,5.44,-3.97,.38,.36,2.39);S(yard,iron,-12.31,4.04,-3.38,2.2,.36,.4);S(yard,steel,-11.21,2.18,-3.38,.41,3.73,.44);
 const qx=-13,qz=-9.1;S(yard,concrete,qx,.19,qz,4.8,.38,4.15);
 for(const dx of [-1.64,1.64])for(const dz of [-1.38,1.38]){S(yard,iron,qx+dx,2.64,qz+dz,.35,4.95,.35);S(yard,edge,qx+dx,.31,qz+dz,.62,.25,.62);}
 for(const dz of [-1.39,1.39]){S(yard,steel,qx,2.31,qz+dz,3.9,.14,.19,0,.76);S(yard,steel,qx,2.31,qz+dz,3.9,.14,.19,0,-.76);}
 for(let i=0;i<6;i++){const y=4.52+i*.65,w=3.68-i*.225,d=3.24-i*.17;S(yard,i%2?wood:brick,qx,y,qz,w,.72,d);S(yard,iron,qx,y+.31,qz,w+.13,.10,d+.16);for(let j=0;j<11;j++)S(yard,j%3===0?rust:wood,qx-w*.43+j*w*.086,y,qz+d*.507,.091,.62,.06);}
 S(yard,edge,qx,7.97,qz,3.01,.19,2.55);S(yard,ink,qx,8.09,qz,2.40,.055,1.94);S(yard,iron,qx,7.98,qz+1.28,3.07,.23,.18);
 label(yard,'COKE QUENCH',qx,4.94,qz+1.663,3.04,.46);for(let i=0;i<13;i++)S(yard,edge,qx+1.92,.44+i*.48,qz+1.22,.26,.059,.08);
 for(const dx of [-2.52,2.47]){S(yard,darkWindow,qx+dx,.13,qz,.24,.15,5.7);S(yard,edge,qx+dx+.26,.21,qz,.12,.23,5.6);}S(yard,teal,qx,.114,qz-2.91,5.24,.13,.38);
 const windsock=new THREE.Group();windsock.name='windsock';windsock.position.set(-9.1,5.12,-10.4);yard.add(windsock);S(yard,edge,-9.1,2.6,-10.4,.092,5.0,.105);
 for(let i=0;i<6;i++){const w=.32-i*.028;const o=B(windsock,i%2?white:rust,.18+i*.20,-.06-i*i*.011,0,.20,w,w,0,-.12*i);o.castShadow=false;}for(let i=0;i<5;i++)B(windsock,iron,.035,-.14-i*.103,.02,.043,.059,.035);

 const px=-4.11,pz=-10.65;for(const dx of [-1.11,1.11])for(const dz of [-.85,.85]){S(yard,steel,px+dx,1.79,pz+dz,.24,3.57,.23);S(yard,concrete,px+dx,.24,pz+dz,.58,.47,.55);}
 S(yard,iron,px,3.51,pz,3.15,.28,2.21);S(yard,oil,px,4.19,pz,2.82,1.26,1.97);S(yard,steel,px,4.95,pz,3.24,.22,2.34);S(yard,edge,px,5.08,pz,3.04,.071,2.24);
 const glass=[];for(let i=0;i<5;i++){const x=px-1.16+i*.58;let win=B(yard,i===1||i===2?warmGlass:coldGlass,x,4.23,pz+1.01,.51,.68,.035);win.castShadow=false;glass.push(win);S(yard,iron,x+.28,4.22,pz+1.045,.076,.80,.055);}for(let i=0;i<3;i++)S(yard,i===0?warmGlass:coldGlass,px+1.43,4.25,pz-.61+i*.62,.063,.68,.54);
 for(let i=0;i<11;i++)S(yard,edge,px-1.96+i*.11,.27+i*.275,pz+1.14,.58,.083,.3);
 label(yard,'PULPIT',px,3.78,pz+1.025,1.92,.29);S(yard,edge,px-.98,5.7,pz+.43,.065,1.25,.052);S(yard,edge,px-.98,6.31,pz+.43,.61,.076,.07);
 const beacon=new THREE.Group();beacon.position.set(px+.72,5.27,pz+.70);yard.add(beacon);B(beacon,iron,0,-.025,0,.52,.12,.43);B(beacon,warmGlass,0,.116,0,.30,.29,.29);B(beacon,hot,.04,.12,.166,.16,.13,.04);
 const mx=10,mz=-10.5;S(yard,concrete,mx,.10,mz,7.94,.20,4.65);S(yard,coal,mx,1.61,mz-1.53,7.30,3.23,.75);
 for(const side of [-1,1]){S(yard,iron,mx+side*3.05,1.21,mz,1.46,2.42,4);for(let j=0;j<3;j++)S(yard,edge,mx+side*(2.45+j*.48),1.22,mz+2.014,.06,2.43,.10);}
 for(let i=-6;i<=6;i++){const h=4.11-Math.pow(Math.abs(i)/6,1.58)*1.44;S(yard,i%3===0?iron:steel,mx+i*.565,h-.19,mz,.57,.45,4.41);S(yard,edge,mx+i*.565,h+.045,mz+.09,.083,.042,4.55);S(yard,rust,mx+i*.565,h-.26,mz+2.27,.57,.14,.13);}
 S(yard,ink,mx,1.22,mz-1.12,4.4,2.45,.094);for(const x of [mx-1.35,mx+1.32])S(yard,lowRed,x,1.1,mz-1.04,.62,.55,.1);
 const millDoors=[];for(const dir of [-1,1]){const o=new THREE.Group();o.position.set(mx+dir*2,1.17,mz+2.06);o.userData.homeX=o.position.x;o.userData.dir=dir;B(o,iron,0,0,0,1.14,2.33,.125);for(let j=0;j<7;j++)B(o,j%3?edge:steel,0,-1+j*.31,.074,1.07,.085,.05);yard.add(o);millDoors.push(o);}
 label(yard,'ROLLING MILL',mx,3.13,mz+2.38,3.03,.44);
 for(let i=0;i<5;i++)coil(yard,14.35+(i%2)*.91,.44+Math.floor(i/4)*.99,-8.8+Math.floor(i/2)*1.06,.46,i%2?edge:steel);
 S(yard,concrete,-17.4,.11,2.7,4.50,.22,3.13);S(yard,ink,-17.4,.204,2.7,3.74,.09,2.26);bars(yard,-19.49,1.35,5,0);
 for(let i=0;i<63;i++){const x=-17.45+(R()-.5)*3.4,z=2.71+(R()-.5)*1.99,h=.14+R()*.42;S(yard,[rust,edge,iron,steel][i%4],x,.26+h*.5+R()*.13,z,.14+R()*.33,h,.16+R()*.35,R()*pi, R()*.89);}
 for(const [x,z] of [[16.9,2.4],[-9,-9.66],[1,-10.6]])for(let i=0;i<5;i++)S(yard,i%2?brick:rust,x+(i%3)*.26,.14+Math.floor(i/3)*.28,z+Math.floor(i/3)*.20,.26,.27,.51);
 S(yard,concrete,15.91,.17,-3.99,4.4,.30,3.0);S(yard,rust,15.91,1.14,-4.44,3.91,1.90,1.72);S(yard,iron,15.91,2.15,-4.37,4.35,.21,2.40);S(yard,iron,15.91,1.85,-3.24,4.32,.09,.93);
 for(const dx of [-1.24,-.43,.43,1.23])S(yard,warmGlass,15.91+dx,1.20,-3.565,.67,.47,.059);label(yard,'SHIFT CANTEEN',15.91,1.73,-3.53,2.98,.29);
 for(let i=0;i<3;i++){const z=-5+i*.74;S(yard,lane,20.07,.03,z,1.82,.012,.05,0,0,0,false);if(i!==1){S(yard,i?teal:rust,20.10,.24,z+.31,1.17,.41,.48);S(yard,darkWindow,20.22,.49,z+.31,.64,.14,.40);}}
 const gx=-4.9,gz=11.81;S(yard,iron,gx,.71,gz,9.28,1.34,2.05);S(yard,concrete,gx,1.45,gz,9.53,.18,2.15);bars(yard,gx-4.58,gz-.99,11,0,iron);bars(yard,gx-4.58,gz+.99,11,0,yellow);
 for(const zz of [gz-1.01,gz+1.01]){for(let i=0;i<12;i++)S(yard,steel,gx-4.58+i*.82,1.87,zz,.071,.86,.073);S(yard,edge,gx,2.25,zz,9.20,.07,.071);S(yard,steel,gx,1.79,zz,9.20,.07,.071);}
 for(let i=0;i<8;i++)S(yard,i%2?steel:edge,gx+4.66+i*.24,1.48-i*.172,gz,.29,.169,1.27);
 label(yard,'MOLTEN METAL - KEEP CLEAR',gx,.74,gz+1.036,6.44,.47);label(yard,'VISITOR GALLERY',gx+1.02,2.29,gz+1.054,2.4,.39);
 const leaves=[mat(0x52624b),mat(0x6c7651),mat(0x858357)];
 for(const z of [-12.52,12.76]){for(let i=0;i<41;i++){const x=-20.5+i*1.02;if(z>0&&(Math.abs(x+5)<5.5||Math.abs(x-12)<1.85))continue;S(yard,steel,x,.63,z,.065,1.26,.065);S(yard,edge,x,.47,z,.995,.038,.025);S(yard,edge,x,.99,z,.995,.038,.025);}}
 for(const [x,z] of [[-20,-9.6],[-20,.42],[-20,10],[20.55,-9.48],[20.8,-.89],[17.91,10.93],[19.16,11.02],[7.04,11.86],[-8.75,-12.27],[.16,-12.16]]){const h=2.26+R()*.79;S(yard,wood,x,h*.5,z,.105,h,.11);for(let i=0;i<5;i++){const w=.65+Math.sin(i/4*pi)*.45;S(yard,leaves[i%3],x+(R()-.5)*.16,h-.62+i*.31,z+(R()-.5)*.19,w,.52,w*.8);}}
 for(let i=0;i<85;i++){const x=(R()-.5)*40.2,z=(R()>.5?1:-1)*(11.7+R()*.7);S(yard,leaves[i%3],x,.076,z,.036,.14+R()*.14,.043,0,(R()-.5)*.93);}
 const lights=[];for(const [x,z] of [[-10.81,5.1],[4.7,4.7],[15.5,4.8],[18.8,-8.8],[-10.25,-7.4]]){S(yard,iron,x,1.6,z,.09,3.2,.10);S(yard,edge,x+.21,3.17,z,.50,.081,.091);S(yard,yellow,x+.41,3.095,z,.37,.16,.23);S(yard,warmGlass,x+.44,2.995,z,.25,.045,.16);}
 for(const [x,y,z,c,power,dist] of [[-15,1.1,-.62,0xff6827,19,6.8],[-5,2.8,3.9,0xffb658,10,8],[8.2,2.9,3.9,0xffc276,11,8]]){const o=new THREE.PointLight(c,power,dist,2);o.position.set(x,y,z);yard.add(o);lights.push(o);}

 const wet=new THREE.Group(),snow=new THREE.Group();yard.add(wet,snow);wet.visible=false;snow.visible=false;
 const wetM=mat(0x293e45,.14,.40), reflection=mat(0xb76738,.4,.35), paleSnow=mat(0xb4bfc1,.08);
 for(let i=0;i<20;i++){const x=-18+R()*37,z=-6+R()*17;if(Math.abs(z-8.7)<1)continue;S(wet,wetM,x,.065,z,.45+R()*1.3,.018,.17+R()*.63,0,0,0,false);if(x<-8||Math.abs(z-4)<2)S(wet,reflection,x+.10,.076,z,.21+R()*.71,.011,.064,0,0,0,false);}
 for(let i=0;i<40;i++){const x=(R()-.5)*41,z=(R()>.48?-1:1)*(11.65+R()*.61);S(snow,paleSnow,x,.038,z,.19+R()*.71,.039,.1+R()*.44,0,0,0,false);}
 for(const [x,y,z,w,d] of [[-15,3.8,-2.58,5.4,3.3],[-4.11,5.135,-10.65,2.9,2],[15.91,2.265,-4.37,4.13,2.23],[10,4.16,-10.5,1.08,4.08]])S(snow,paleSnow,x,y,z,w,.085,d,0,0,0,false);
 const pop=24, personBody=new THREE.InstancedMesh(unit,white,pop), personHead=new THREE.InstancedMesh(unit,white,pop), personLeg=new THREE.InstancedMesh(unit,ink,pop*2);
 for(const o of [personBody,personHead,personLeg]){o.frustumCulled=false;yard.add(o);}
 const hue=[0xefc752,0xaac153,0xe98f42,0xa9c8cc,0xdd8667,0x779d9c];for(let i=0;i<pop;i++){personBody.setColorAt(i,new THREE.Color(hue[i%hue.length]));personHead.setColorAt(i,new THREE.Color(i%4===0?0xd59670:0xe0b465));}personBody.instanceColor.needsUpdate=true;personHead.instanceColor.needsUpdate=true;
 const timer={t:0};

 function inst(o,i,x,y,z,w,h,d,ry=0,rz=0){dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,ry,rz);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);}
 function update(sim,dt=1/60){timer.t+=Math.min(.2,Math.max(0,dt||0));const t=timer.t,weather=String(sim?.weather??''),rain=/rain|thunder/i.test(weather),cold=/snow/i.test(weather),night=(sim?.time??12)<6.1||(sim?.time??12)>18.55;wet.visible=rain||cold;snow.visible=cold;
  lights[0].intensity=13+15*(sim?.sparks||0)+(night?7:0);lights[1].intensity=night?14:3;lights[2].intensity=night?17:4;
  const shift=(Number(sim?.wind?.dir)||0)*Math.PI/180;windsock.rotation.y=-shift;for(let k=0;k<6;k++){const o=windsock.children[k];o.rotation.z=-.085*k+Math.sin(t*6-k*.63)*.19*(k/6);}
  beacon.rotation.y=t*(sim?.pour>.1?8:3);doors.forEach(o=>o.position.x=o.userData.homeX+o.userData.dir*(.5*(sim?.sparks||0)));
  for(const o of millDoors)o.position.x=o.userData.homeX+o.userData.dir*(.55+Math.sin(t*.08)*.28);
  for(let i=0;i<pop;i++){let x,y,z;const p=(t*(i%3+2)*.08+i*.72),s=Math.sin(p);let a=s>0?0:pi;if(i<9){x=-8.94+i*.87+.26*Math.sin(p*.46);z=11.85+(i%3)*.17;y=1.54;}else if(i<18){x=-16+(i-9)*3.52+.9*s;z=rain&&i>13?-11.85:-11.9+(i%3)*.97;y=0;}else{x=13.93+(i-18)*.63+.38*s;z=-3.18+(i%3)*.38;y=0;}
   inst(personBody,i,x,y+.38,z,.18,.30,.125,a);inst(personHead,i,x,y+.57,z,.144,.143,.136,a);
   for(let j=0;j<2;j++)inst(personLeg,i*2+j,x+(j?1:-1)*.053,y+.145,z,.066,.25,.08,a,(j?1:-1)*Math.sin(t*5+i)*.16);
  }for(const o of [personBody,personHead,personLeg])o.instanceMatrix.needsUpdate=true;
 }
 buildBatches();update({},0);
 return {yard,glass,windsock,beacon,doors,millDoors,lights,wet,snow,update,points:{quench:[-13,8.13,-9.1],furnace:[-15,1.2,-.62],pulpit:[-4.11,4.4,-9.6],gallery:[-4.9,2.1,11.81],mill:[10,1.3,-8.24],scrap:[-17.4,.4,2.7],crossing:[12,.15,8.7]}};
}


function buildMachines(scene){
 const group=(p,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
 const mat=(color,emissive=0,emissiveIntensity=0)=>weathered(new THREE.MeshStandardMaterial({color:PAINT[color]??color,emissive,emissiveIntensity,roughness:.8,metalness:0}));
 const A=mat(0xd69828),Y=mat(0xf3b340),B=mat(0xffd07a),R=mat(0x954b2c),D=mat(0x212529),T=mat(0x4f606b),S=mat(0x9caab4),K=mat(0x16181b),G=mat(0x376370),W=mat(0xede2c7),H=mat(0xa2463a),V=mat(0x567a57),U=mat(0x405d76),P=mat(0x7a5773),N=mat(0xf9f3e4), fire=mat(0xff7824,0xff4908,2.5),bright=mat(0xffd372,0xff9a26,3.7),core=mat(0xffebb0,0xffbe4a,4.1),alarm=mat(0xff3520,0xff1806,2.6),off=mat(0x5b2c26),lamp=mat(0xffdb97,0xffbd65,1.5);
 const cube=new THREE.BoxGeometry(),pp=cube.attributes.position,nn=cube.attributes.normal,ii=cube.index;
 function kit(obj,parts){
  const m=new Map(),p=new THREE.Vector3(),n=new THREE.Vector3(),q=new THREE.Quaternion(),e=new THREE.Euler();
  for(const [c,x,y,z,w,h,d,rx=0,ry=0,rz=0] of parts){let v=m.get(c);if(!v){v={p:[],n:[],i:[]};m.set(c,v)}const b=v.p.length/3;q.setFromEuler(e.set(rx,ry,rz));
   for(let j=0;j<pp.count;j++){p.set(pp.getX(j)*w,pp.getY(j)*h,pp.getZ(j)*d).applyQuaternion(q);n.fromBufferAttribute(nn,j).applyQuaternion(q);v.p.push(p.x+x,p.y+y,p.z+z);v.n.push(n.x,n.y,n.z)}for(let j=0;j<ii.count;j++)v.i.push(b+ii.getX(j));}
  for(const [c,v] of m){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(v.p,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(v.n,3));geo.setIndex(v.i);geo.computeBoundingSphere();const mesh=new THREE.Mesh(geo,c);mesh.castShadow=mesh.receiveShadow=c.emissiveIntensity===0;obj.add(mesh)}
  return obj
 }
 const box=(p,m,x,y,z,w,h,d,shadow=false)=>{const o=new THREE.Mesh(cube,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=o.receiveShadow=shadow;p.add(o);return o};
 const up=new THREE.Vector3(0,1,0),va=new THREE.Vector3(),vb=new THREE.Vector3();
 function link(o,x0,y0,z0,x1,y1,z1,w){va.set(x0,y0,z0);vb.set(x1,y1,z1).sub(va);const l=vb.length();o.position.copy(va).addScaledVector(vb,.5);o.quaternion.setFromUnitVectors(up,l>.001?vb.multiplyScalar(1/l):up);o.scale.set(w,Math.max(.001,l),w)}
 const bridge=group(scene,0,6.4,0);bridge.name='Gantry 1 Bridge';
 const girders=[[D,1.13,.14,0,.52,.12,12.65],[Y,1.41,.65,0,.07,.06,12.65],[A,1.41,.4,0,.063,.055,12.65]];
 for(const x of [-.73,.73]){girders.push([A,x,.50,0,.26,.93,13.32],[Y,x,.92,0,.42,.14,13.46],[Y,x,.09,0,.42,.14,13.46],[S,x,1.01,0,.085,.07,13.32]);for(let z=-6;z<=6;z++)girders.push([B,x,.49,z,.35,.72,.073]);}
 for(let z=-6;z<=6;z++)girders.push([Y,1.41,.42,z,.06,.61,.06]);
 for(const s of [-1,1]){girders.push([Y,0,.39,s*6.29,2.78,.54,.73],[D,0,-.02,s*6.26,2.22,.20,.61]);for(const x of [-1.01,1.01])girders.push([T,x,-.045,s*6.23,.42,.23,.43],[R,x*1.37,.36,s*6.23,.22,.33,.44]);}
 for(let i=0;i<8;i++)girders.push([i%2?D:Y,-1.30+i*.37,.45,6.671,.376,.25,.033]);
 kit(bridge,girders);
 const trolley=kit(group(bridge),[[D,0,.99,0,1.93,.14,1.40],[Y,0,1.15,0,1.68,.29,1.29],[A,0,1.34,-.19,1.02,.31,.75],[T,-.49,1.40,-.16,.74,.28,.36],[D,.52,1.38,.23,.37,.28,.61],[Y,1.24,.33,.40,.68,.81,.64],[G,1.24,.37,.73,.54,.46,.04],[G,1.594,.37,.39,.04,.45,.52],[D,1.24,.75,.40,.72,.10,.70],[lamp,-.78,.81,.34,.23,.09,.16],[alarm,1.24,1.51,.40,.17,.13,.17]]);
 const ropes=[box(scene,T,0,0,0,1,1,1,true),box(scene,T,0,0,0,1,1,1,true)];
 const hook=kit(group(scene),[[Y,0,-.06,0,.59,.13,.35],[D,0,-.18,0,.16,.29,.16],[S,.09,-.32,0,.32,.09,.14],[S,.23,-.26,0,.09,.16,.14]]);
 const ladle=kit(group(hook,0,-.45,0),[[D,0,-.46,0,.81,.21,.80],[T,0,-.25,0,1.02,.30,.98],[D,0,-.02,0,1.23,.19,1.12],[T,0,.105,.54,1.27,.11,.12],[T,0,.105,-.54,1.27,.11,.12],[T,-.59,.105,0,.13,.11,1.04],[T,.59,.105,0,.13,.11,1.04],[R,0,-.19,.51,.95,.15,.057],[R,0,-.19,-.51,.95,.15,.057],[S,-.67,-.15,0,.20,.16,.23],[S,.67,-.15,0,.20,.16,.23],[S,-.69,.06,0,.09,.42,.10],[S,.69,.06,0,.09,.42,.10],[S,0,.33,0,1.43,.08,.10],[T,.69,.05,.43,.25,.11,.39],[bright,0,.085,0,1.04,.042,.93],[fire,.61,.084,.40,.24,.039,.23]]);
 const stream=[box(scene,fire,0,0,0,1,1,1),box(scene,bright,0,0,0,1,1,1),box(scene,core,0,0,0,1,1,1)], outlet=new THREE.Vector3();
 const bogie=(o,x,z=.59)=>{o.push([D,x,.23,0,.71,.29,1.10]);for(const j of [-1,1])for(const s of [-1,1])o.push([K,x+j*.21,.16,z*s,.30,.30,.14],[S,x+j*.21,.16,(z+.075)*s,.10,.10,.031])};
 const torpedo=group(scene,20,0,8.7);torpedo.name='Torpedo 4';
 const rail=[[D,0,.34,0,4.61,.16,1.22],[H,0,.66,0,3.62,.44,1.15],[D,0,.95,0,3.90,.37,1.43],[T,0,1.16,0,3.37,.22,1.22],[R,0,.72,.70,3.40,.08,.10],[R,0,.72,-.70,3.40,.08,.10]];
 for(const s of [-1,1]){bogie(rail,s*1.55);rail.push([T,s*2.03,.82,0,.36,.46,1.07],[D,s*2.31,.33,0,.29,.14,.24],[S,s*1.21,.96,0,.14,.50,1.47],[H,s*.52,.85,0,.14,.48,1.48],[D,s*.59,1.29,0,.52,.17,.74],[fire,s*.59,1.386,0,.36,.04,.55],[bright,s*.59,1.418,0,.17,.018,.40]);}
 kit(torpedo,rail);
 const shunter=group(scene,16,0,8.7);shunter.name='Shunter 9';
 const loco=[[D,0,.36,0,3.05,.19,1.22],[Y,-.62,.79,0,1.67,.67,.95],[A,-1.23,.94,0,.43,.56,1.04],[V,.67,.91,0,.91,.89,1.08],[D,.67,1.41,0,1.10,.13,1.19],[T,-.62,1.15,-.19,.45,.16,.28],[D,-.62,1.27,-.19,.22,.19,.23],[G,.70,1.12,.551,.5,.33,.036],[G,.70,1.12,-.551,.5,.33,.036],[G,1.12,1.12,0,.04,.33,.74],[lamp,-1.49,.96,0,.09,.18,.18],[H,1.53,.55,0,.12,.16,.48],[Y,-1.55,.50,0,.14,.23,1.12],[D,1.62,.32,0,.28,.14,.23]];
 for(const x of [-.86,.81])bogie(loco,x,.56);
 for(let j=0;j<6;j++)loco.push([j%2?D:W,-1.63,.5,(j-2.5)*.16,.044,.21,.147]);
 kit(shunter,loco);
 const visiting=kit(group(scene),[[D,0,.32,0,3.25,.16,1.09],[T,0,.67,0,3.19,.59,1.03],[H,0,.65,.54,3.22,.20,.075],[H,0,.65,-.54,3.22,.20,.075],[S,-.6,1.08,0,.70,.40,.76,.02,.38,.14],[T,.4,1.02,.16,.67,.32,.59,.03,.16,-.15],[R,.98,1.03,-.09,.42,.34,.70,.2,.3,.12],[K,-1.08,.18,.56,.41,.33,.14],[K,1.08,.18,.56,.41,.33,.14],[K,-1.08,.18,-.56,.41,.33,.14],[K,1.08,.18,-.56,.41,.33,.14]]);
 const crossings=[];
 for(const s of [-1,1]){
  const base=kit(group(scene,12-s*1.45,0,8.7+s*1.24),[[D,0,.14,0,.42,.27,.45],[A,0,.39,0,.30,.70,.30],[D,0,1.11,0,.12,1.30,.15],[D,0,1.61,.015,.63,.21,.18],[W,0,1.96,0,.50,.074,.096,0,0,.69],[W,0,1.96,0,.50,.074,.096,0,0,-.69]]);
  const lights=[box(base,off,-.20,1.61,.128,.18,.15,.056),box(base,off,.20,1.61,.128,.18,.15,.056),box(base,off,-.2,1.61,-.101,.18,.15,.056),box(base,off,.2,1.61,-.101,.18,.15,.056)];
  const bar=group(base,0,.68,0);const bars=[];for(let i=0;i<13;i++)bars.push([i%2?W:H,(i+.5)*.205*s,0,0,.209,.083,.10]);kit(bar,bars);
  crossings.push({s,bar,lights});
 }
 const paint={slag:A,coil:U,dump:Y,forklift:Y,pickup:V,fire:H,ambulance:N,bus:W,bowser:U,sweeper:V,service:W,van:P};
 const fleet=new Map();
 function vehicle(kind){
  const g=group(scene),back=group(g,0,0,.11),lift=group(back,0,.68,-.36),load=group(lift);g.name=kind;
  const c=paint[kind]||A,w=(kind==='slag'||kind==='fire'||kind==='bus')?1.10:.85,n=.59,h=kind==='slag'?.51:.43;
  const nose=[[D,0,.27,.21,w,.20,1.26],[c,0,.45,n,w,.32,.60],[G,0,.72,n+.05,w*.89,.25,.48],[c,0,.89,n+.04,w*1.02,.10,.56],[W,0,.49,n+.28,w*.89,.073,.028],[D,0,.29,1.02,w*1.04,.092,.08],[lamp,-w*.33,.47,n+.31,.15,.094,.037],[lamp,w*.33,.47,n+.31,.15,.094,.037]];
  const chassis=[[D,0,.28,-.75,w,.20,1.45],[c,0,.40,-.78,w*1.04,.14,1.47],[H,-w*.38,.38,-1.51,.14,.10,.038],[H,w*.38,.38,-1.51,.14,.10,.038]];
  for(const s of [-1,1]){nose.push([K,s*(w*.49),.22,.65,.18,h,.43],[S,s*(w*.49+.10),.23,.65,.036,.16,.16]);for(const z of [-.68,-1.15])chassis.push([K,s*(w*.49),.22,z,.18,h,.37],[T,s*(w*.49+.10),.23,z,.034,.15,.15]);}
  if(kind==='slag'){
   chassis.push([D,-.53,.57,-.67,.15,.35,1.19],[D,.53,.57,-.67,.15,.35,1.19],[Y,-.50,.75,-.70,.13,.13,1.16],[Y,.50,.75,-.70,.13,.13,1.16]);
   kit(lift,[[D,0,-.07,-.4,.68,.31,.71],[R,0,.11,-.4,.88,.23,.83],[T,0,.25,-.79,.88,.10,.09],[T,0,.25,-.01,.88,.10,.09],[T,-.41,.25,-.4,.09,.10,.76],[T,.41,.25,-.4,.09,.10,.76],[S,0,-.21,-.55,.14,.33,.16,0,0,.26]]);
   kit(load,[[fire,0,.24,-.4,.71,.074,.67],[bright,.04,.28,-.45,.45,.03,.39]]);
  }else if(kind==='coil'){
   for(const z of [-.26,-.76,-1.26])kit(load,[[T,0,-.08,z,.68,.29,.43],[S,0,.14,z,.54,.13,.41],[T,0,-.27,z,.52,.10,.40],[D,0,-.04,z-.224,.27,.21,.029],[D,0,-.04,z+.224,.27,.21,.029],[S,0,.23,z,.08,.038,.45]]);
   load.position.z=.33;
  }else if(kind==='dump'){
   chassis.push([c,0,.57,-.77,.88,.28,1.18],[A,-.42,.75,-.78,.091,.24,1.16],[A,.42,.75,-.78,.091,.24,1.16]);
   kit(load,[[S,-.17,.18,-.18,.26,.28,.48,0,.23,.1],[T,.19,.15,-.62,.23,.29,.49,.12,.35,.15],[R,.05,.12,-.82,.36,.21,.33,.38,.04,0]]);
  }else if(['bus','ambulance','service','van','fire'].includes(kind)){
   const tall=kind==='fire'?.58:.67;chassis.push([c,0,.48+tall*.47,-.62,w*.96,tall,1.61],[kind==='fire'?T:W,0,.52+tall,-.62,w,.072,1.62]);
   for(const s of [-1,1])for(let j=0;j<3;j++)chassis.push([kind==='fire'?S:G,s*w*.486,.82,-.15-j*.43,.042,.26,.28]);
   if(['fire','ambulance'].includes(kind)){nose.push([alarm,-.26,1.01,.61,.24,.15,.15],[alarm,.26,1.01,.61,.24,.15,.15]);chassis.push([H,0,.54,-1.45,.52,.16,.044]); if(kind==='fire')chassis.push([D,0,1.18,-.55,.19,.31,.20],[S,0,1.34,-.25,.14,.14,.55]);}
  }else if(kind==='bowser'){
   chassis.push([S,0,.73,-.72,.79,.43,1.28],[T,0,1.01,-.72,.60,.18,1.19],[U,0,.83,-.72,.84,.10,1.32],[S,0,1.15,-.63,.19,.11,.24]);
  }else if(kind==='forklift'){
   nose.push([D,-.33,.85,.93,.09,1.20,.09],[D,.33,.85,.93,.09,1.20,.09],[D,0,1.23,.92,.74,.07,.09],[S,-.22,.22,1.24,.12,.083,.71],[S,.22,.22,1.24,.12,.083,.71]);chassis.push([A,0,.54,-.60,.82,.39,.88]);
   kit(load,[[R,0,.22,1.33,.63,.17,.51],[A,0,.33,1.32,.56,.13,.43],[W,0,.39,1.32,.58,.045,.43]]);load.position.set(0,-.62,.43);
  }else if(kind==='sweeper'){
   chassis.push([T,0,.63,-.68,.75,.41,1.11],[S,0,.53,-1.48,.58,.14,.19]);for(const s of [-1,1])chassis.push([D,s*.51,.15,-1.24,.29,.14,.31],[Y,s*.51,.23,-1.24,.31,.062,.33]);
  }else{
   chassis.push([c,-.43,.56,-.73,.09,.27,1.20],[c,.43,.56,-.73,.09,.27,1.20],[c,0,.57,-1.35,.86,.26,.08]);kit(load,[[A,0,.12,-.31,.66,.26,.46],[W,0,.264,-.31,.70,.05,.47]]);
  }
  kit(g,nose);kit(back,chassis);return {g,back,lift,load,kind};
 }
 const magnet=group(scene,-17.4,0,2.72);magnet.name='Magnet 7';
 kit(magnet,[[K,-.56,.19,0,.36,.35,1.40],[K,.56,.19,0,.36,.35,1.40],[T,-.59,.21,0,.33,.13,1.16],[T,.59,.21,0,.33,.13,1.16],[A,0,.42,0,1.20,.29,1.44],[D,0,.58,0,1.06,.11,1.12]]);
 const turn=kit(group(magnet,0,.60,0),[[Y,.04,.24,-.24,1.13,.39,.85],[A,.52,.21,-.29,.24,.29,.80],[G,-.22,.55,-.10,.45,.42,.48],[Y,-.22,.83,-.10,.55,.09,.56],[D,.39,.57,.10,.12,.32,.12],[D,0,.36,.2,.68,.33,.23]]);
 const magBoom=kit(group(turn,0,.39,.19),[[A,0,.20,.60,.22,.30,1.31,-.30],[Y,0,.48,1.24,.22,.22,1.10,.50],[S,0,.13,.64,.11,.13,.97,-.22],[D,0,.22,1.69,.24,.19,.19]]);
 const magLine=box(turn,T,0,0,0,1,1,1), head=kit(group(turn),[[D,0,.08,0,.49,.24,.52],[H,0,-.08,0,.67,.14,.66],[alarm,0,.23,0,.115,.13,.115]]);
 const scrap=kit(group(head),[[S,-.13,-.27,-.11,.19,.26,.41,.29,.47,0],[T,.08,-.37,.13,.22,.26,.52,-.32,.49,.09],[R,.23,-.25,-.17,.47,.13,.23,0,.19,.26]]);
 const ingot=kit(group(scene),[[T,0,.22,0,1.22,.16,.68],[Y,0,.31,0,1.15,.10,.63],[D,-.38,.12,.35,.26,.26,.13],[D,.38,.12,.35,.26,.26,.13],[D,-.38,.12,-.35,.26,.26,.13],[D,.38,.12,-.35,.26,.26,.13],[lamp,.58,.35,0,.09,.115,.15]]);ingot.name='Ingot-3';
 const ingotLoad=kit(group(ingot),[[bright,0,.45,0,.72,.26,.51],[core,0,.595,0,.67,.045,.47]]);
 const check=kit(group(scene),[[D,0,.17,0,1.32,.23,.62],[W,0,.34,0,1.22,.18,.68],[Y,.34,.57,0,.58,.31,.60],[G,.37,.81,0,.46,.24,.48],[Y,.35,.94,0,.58,.07,.55],[alarm,-.32,.49,0,.13,.16,.14],[D,-.39,.12,.38,.24,.24,.12],[D,.39,.12,.38,.24,.24,.12],[D,-.39,.12,-.38,.24,.24,.12],[D,.39,.12,-.38,.24,.24,.12]]);check.name='Rail-Check 1';
 const skimmer=vehicle('sweeper');skimmer.g.name='Skimmer 6';skimmer.g.scale.setScalar(.73);skimmer.g.visible=false;
 const molds=[-5,2,9].map(x=>{const g=kit(group(scene,x,0,-2.5),[[D,0,.16,0,2.43,.22,1.65],[T,0,.285,.8,2.54,.12,.10],[T,0,.285,-.8,2.54,.12,.10],[T,-1.18,.285,0,.11,.12,1.55],[T,1.18,.285,0,.11,.12,1.55]]), top=mat(0xffb13d,0xff6822,2),rim=mat(0xff7f21,0xff4814,1.5),pieces=[];
  for(const a of [-.67,0,.67])for(const z of [-.37,.37])pieces.push(kit(group(g,a,0,z),[[rim,0,.32,0,.53,.23,.59],[top,0,.462,0,.46,.078,.51]]));return {top,rim,pieces};
 });
 const light=new THREE.PointLight(0xff671f,9,10,1.65);scene.add(light);
 const tap=box(scene,fire,-15,.60,-1.11,.14,1.03,.14);tap.visible=false;
 const safe=(x,d=0)=>Number.isFinite(x)?x:d,lim=x=>Math.max(0,Math.min(1,x));
 function update(sim,t=0,dt=0){
  const c=sim.crane||{},x=safe(c.x,-13),z=safe(c.z,-2.5),y=safe(c.y,4.6),sx=safe(c.sx),sz=safe(c.sz), coilY=7.27,len=Math.max(.10,coilY-y),hx=x+Math.sin(sx)*len,hz=z+Math.sin(sz)*len,hy=coilY-Math.cos(Math.hypot(sx,sz))*len;
  bridge.position.x=x;trolley.position.z=z;hook.position.set(hx,hy,hz);hook.rotation.set(-sz,0,sx);
  for(let i=0;i<2;i++){const s=i===0?-1:1;link(ropes[i],x+s*.21,coilY,z,hx+s*.22,hy+.005,hz,.035);}
  ladle.visible=!!c.loaded;ladle.rotation.z=-safe(c.tilt);
  const p=lim(safe(sim.pour));
  if(p>.012&&ladle.visible){ladle.updateWorldMatrix(true,false);outlet.set(.65,.10,.45);ladle.localToWorld(outlet);for(let i=0;i<3;i++){const o=stream[i],off=(i-1)*.062,noise=Math.sin(t*12+i*1.8)*.038;o.visible=true;link(o,outlet.x+off,outlet.y,outlet.z+noise,x+.17+off,.49,-2.31+off,.059+p*(.14-i*.022));}}
  else for(const o of stream)o.visible=false;
  light.position.set(hx,hy-.64,hz);light.intensity=c.loaded?8*lim((safe(sim.temp,1400)-600)/920)+14*p:0;
  tap.visible=/tapp?ing|tap.out/i.test(sim.phase||'')&&!c.loaded;tap.scale.y=.64+safe(sim.sparks)*.62;
  const tr=sim.train||{};torpedo.position.x=safe(tr.x,19);shunter.position.x=torpedo.position.x-4.02+safe(tr.slack);
  visiting.visible=!!tr.visiting;visiting.position.set(torpedo.position.x-7.56,0,8.7);
  const down=lim(safe(sim.gates));for(const {s,bar,lights} of crossings){bar.rotation.z=s*Math.PI*.5*(1-down);const side=Math.floor(t*2.3)%2;lights.forEach((o,i)=>o.material=down>.11&&i%2===side?alarm:off);}
  const live=new Set(); for(const v of sim.road||[]){const id=v.id||v.kind;if(!id)continue;live.add(id);if(!fleet.has(id))fleet.set(id,vehicle(v.kind));const q=fleet.get(id);
   q.g.visible=v.hidden!==true;q.g.position.set(safe(v.x),0,safe(v.z));q.g.rotation.y=safe(v.angle);q.back.rotation.y=-safe(v.steer)*.53;
   q.lift.rotation.x=(q.kind==='slag'?lim(safe(v.tip,safe(sim.tip))):0)*1.25;q.load.visible=!!v.loaded;
  }
  for(const [id,q] of fleet)if(!live.has(id))q.g.visible=false;
  const ms=lim(safe(sim.magnet,.5+.5*Math.sin(t*.49)));turn.rotation.y=1.27*Math.sin(t*.36+ms*.77);magBoom.rotation.x=(.5-ms)*.45;
  head.position.set(0,Math.max(-.27,.87-ms*1.04),1.91);link(magLine,0,1.12,1.88,0,head.position.y+.19,1.91,.031);scrap.visible=ms>.17&&ms<.92;
  const u=sim.ingot||{};ingot.position.set(safe(u.x,-12.1),0,safe(u.z,-3.7));ingot.rotation.y=safe(u.angle);ingotLoad.visible=!!u.loaded;
  const cx=9.0+Math.sin(t*.47)*1.27;check.visible=!!sim.railCheck&&[torpedo.position.x,shunter.position.x,visiting.visible?visiting.position.x:999].every(px=>Math.abs(px-cx)>4.1);check.position.set(cx,0,8.7);
  const rare=sim.rare?.name||'';skimmer.g.visible=/avalanche|inspection/i.test(rare);skimmer.g.position.set(-11+Math.sin(t*.36)*1.26,0,3.5);skimmer.g.rotation.y=Math.PI*.55;
  molds.forEach(({top,rim,pieces},i)=>{const temp=safe(sim.bays?.[i]?.temp),h=lim((temp-350)/1200);
   top.color.setHSL(.068+.045*h,.22+.76*h,.23+.42*h);top.emissive.setHSL(.025+.047*h,.90,.31);top.emissiveIntensity=h*2.4;
   rim.color.setHSL(.055+.022*h,.25+.64*h,.16+.45*h);rim.emissive.setHSL(.022+.034*h,.89,.29);rim.emissiveIntensity=h*1.65;
   pieces.forEach((o,j)=>{o.visible=temp>55||(p>.014&&sim.bay===i&&p*6.5>j);});
  });
 }
 return {update,bridge,trolley,hook,ladle,torpedo,shunter,magnet,ingot,pickables:[]};
}

class FoundryAudio {
  static channels=['Auto monitor','Gantry Floor','Hot-Metal Rail','Tap House','Safety / Quench'];
  static listeners=['Visitor safety gallery','Melt-shop pulpit tower','Inside Gantry 1 cab','Tap-house floor','Torpedo 4 footplate','Canteen terrace','Free camera'];
  static roles=['Crane Operator','Rail Switcher','Furnace Melter','Floor Foreman'];
  static tails=[
    ['hook is empty and high.','bridge moving to the next bay.','stand clear of the ladle.','holding while sway settles.','trolley aligned with the mold.','ladle coming down.','pour complete, returning empty.','path is occupied, holding travel.'],
    ['switcher is ready.','crossing gates are lowering.','crossing is locked for hot metal.','torpedo coming through.','coupler is seated.','train is clear of the road.','crossing remains on hold.','inspection car returning to siding.'],
    ['furnace is ready to tap.','tap house ready for the ladle.','metal is flowing.','watch the sample at the tap.','ladle ready for pickup.','mold is filling.','casting is cooling.','pulpit, tap is closed.'],
    ['stay behind the barrier.','quench water coming on.','steam is moving through the bay.','cab visibility is reduced.','crane is on a weather hold.','clear to resume when the lane opens.','fire crew is standing by.','inspection complete, yard clear.']
  ];
  static lineFor(channel,index) {
    const c=((channel|0)%4+4)%4, i=((index|0)%128+128)%128;
    return 'Heat '+(400+(i>>3))+', '+FoundryAudio.tails[c][i&7];
  }
  constructor(){this.ctx=null;this.muted=true;this.voices=true;this.ch=0;this.li=0;this.free=[0,-16];this.loops={};this.ones=new Set();this.last=new Map();this.lastRadio=-99;this.prev={};this.vol=.76;this.mix={air:1,machine:1,metal:1,speech:1};this.hook=[0,0];}
  async start() {
    if(!this.ctx)this._init();
    if(!this.ctx)return false;
    try{await this.ctx.resume();this.setMuted(false);return this.ctx.state==='running';}catch(e){return false;}
  }
  setMuted(v){this.muted=!!v;if(this.ctx){this.master.gain.cancelScheduledValues(this.ctx.currentTime);this.master.gain.setTargetAtTime(v?0:this.vol,this.ctx.currentTime,.045);if(v)for(const n of this.ones){try{n.stop();}catch(e){}}}}
  setVolume(v){this.vol=Math.max(0,Math.min(1,+v||0));if(!this.muted)this.setMuted(false);}
  setListener(v){this.li=typeof v==='number'?Math.max(0,Math.min(6,v|0)):Math.max(0,FoundryAudio.listeners.findIndex(s=>s.toLowerCase()===String(v).toLowerCase()));}
  setFreePosition(x,z){if(Number.isFinite(x)&&Number.isFinite(z))this.free=[x,z];}
  setChannel(v){this.ch=typeof v==='number'?Math.max(0,Math.min(4,v|0)):Math.max(0,FoundryAudio.channels.findIndex(s=>s.toLowerCase()===String(v).toLowerCase()));this.radioPriority=this.ch!==0;}
  setVoices(v){this.voices=!!v;}
  _init(){
    const C=globalThis.AudioContext||globalThis.webkitAudioContext;if(!C)return;
    const a=this.ctx=new C(), c=a.createDynamicsCompressor();
    c.threshold.value=-16;c.knee.value=20;c.ratio.value=4;c.attack.value=.004;c.release.value=.16;
    this.master=a.createGain();this.master.gain.value=0;this.master.connect(c).connect(LW.output(a));
    this.dry=a.createGain();this.dry.connect(this.master);
    this.reverb=a.createConvolver();this.wet=a.createGain();this.wet.gain.value=.16;
    const ir=a.createBuffer(2,Math.ceil(.46*a.sampleRate),a.sampleRate);
    for(let k=0;k<2;k++){const b=ir.getChannelData(k);for(let i=0;i<b.length;i++){const q=i/b.length;b[i]=(Math.random()*2-1)*Math.exp(-8*q)*Math.min(1,i/1300)*.46;}}
    this.reverb.buffer=ir;this.reverb.connect(this.wet).connect(this.master);
    this.noise=a.createBuffer(1,Math.ceil(3.3*a.sampleRate),a.sampleRate);
    const b=this.noise.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1;
    for(const [key,wave,hz,mode,cut] of [
      ['furnace','noise',1,'lowpass',154],['hearth','sine',47,'lowpass',240],
      ['crane','triangle',125,'lowpass',810],['traction','sawtooth',28,'lowpass',220],
      ['rail','sawtooth',31,'lowpass',210],['steam','noise',1,'bandpass',1280],
      ['rain','noise',1,'highpass',1020],['wind','noise',1,'bandpass',156],
      ['pour','noise',1,'bandpass',745],['warning','triangle',430,'lowpass',1450]
    ])this._loop(key,wave,hz,mode,cut);
    this._loadBank();
  }
  async _loadBank(){
    const voices=await (await fetch(new URL('voices.json',import.meta.url))).json();if(!this.ctx)return;
    this.bank=voices.map(v=>{
      const bytes=atob(v.data), a=this.ctx.createBuffer(1,bytes.length,v.rate), s=a.getChannelData(0);
      for(let i=0;i<s.length;i++){const u=255-bytes.charCodeAt(i), sign=u&128, n=(((u&15)<<3)+132)<<((u>>4)&7);s[i]=((sign?132-n:n-132)/32768);}
      return {audio:a,cues:v.cues};
    });
  }
  _panner(){return this.ctx.createStereoPanner?this.ctx.createStereoPanner():null;}
  _wire(input){const p=this._panner();if(p){input.connect(p);p.connect(this.dry);p.connect(this.reverb);}else{input.connect(this.dry);input.connect(this.reverb);}return p;}
  _loop(key,wave,hz,mode,cut){
    const a=this.ctx, n=wave==='noise'?a.createBufferSource():a.createOscillator(), f=a.createBiquadFilter(), g=a.createGain();f.type=mode;f.frequency.value=cut;f.Q.value=mode==='bandpass'?.65:.6;g.gain.value=0;
    if(wave==='noise'){n.buffer=this.noise;n.loop=true;}else{n.type=wave;n.frequency.value=hz;}
    n.connect(f).connect(g);const p=this._wire(g);n.start(0,wave==='noise'?Math.random()*2:0);this.loops[key]={n,f,g,p};
  }
  _location(sim){
    return [[11,11],[14,-7],[sim.crane?.x||0,sim.crane?.z||0],[-15,-2.5],[sim.train?.x||0,8.7],[18,11],this.free][this.li]||[0,9];
  }
  _geo(x,z){
    const d=Math.hypot(x-this.listen[0],z-this.listen[1]), p=Math.max(-.96,Math.min(.96,(.82*(x-this.listen[0])-.57*(z-this.listen[1]))/13));
    return [1/(1+(d/11)**1.38),p];
  }
  _at(key,gain,x,z,hz,cut){
    const n=this.loops[key];if(!n)return;
    const [att,pan]=this._geo(x,z),t=this.ctx.currentTime;
    n.g.gain.setTargetAtTime(Math.max(.00002,gain*att*this.mix[{rain:'air',wind:'air',crane:'machine',traction:'machine',rail:'machine'}[key]||'metal']),t,.12);
    if(n.p)n.p.pan.setTargetAtTime(pan,t,.19);
    if(hz&&n.n.frequency)n.n.frequency.setTargetAtTime(hz,t,.08);
    if(cut)n.f.frequency.setTargetAtTime(cut,t,.18);
  }
  update(sim,dt){
    this.sim=sim;this.listen=this._location(sim);
    if(!this.ctx||this.muted||this.ctx.state!=='running')return;
    const t=this.ctx.currentTime;
    const [x,z]=[Number(sim.crane?.x)||0,Number(sim.crane?.z)||0];
    const [ax,az]=this.hook;this.hook=[x,z];
    const speed=Math.min(4,Math.hypot(x-ax,z-az)/Math.max(.03,dt||.03));
    const train=sim.train||{}, rain=/Rain|Thunderstorm/.test(sim.weather||''), heavy=/Heavy|Thunderstorm/.test(sim.weather||'');
    const pour=Math.max(0,Math.min(1,Number(sim.pour)||0)), steam=Math.max(0,Math.min(1,Number(sim.steam)||0)), gates=Number(sim.gates)||0;
    this._at('furnace',.20+pour*.11,-15,-2.5,0,156+42*Math.sin(t*.63));
    this._at('hearth',.09,-15,-2.5,45+1.1*Math.sin(t*.72));
    this._at('crane',.016+speed*.055,x,z,129+speed*47,920+speed*80);
    const vehicle=sim.road?.find(v=>v.loaded)||sim.road?.[0];
    this._at('traction',vehicle?.loaded?.valueOf()? .089 : .055,vehicle?.x||0,vehicle?.z||6,29+3*Math.sin(t*2.5));
    this._at('rail',train.moving?.valueOf()? .16 : .037,train.x||0,8.7,31+(Math.abs(train.v||0)*2)+3.1*Math.sin(t*3.2));
    this._at('steam',steam*.35,-13,-9,0,1070+420*steam);
    this._at('rain',rain?(heavy?.20:.10):.00002,this.listen[0]+1,this.listen[1]-1);
    this._at('wind',.026+Math.min(.06,(Number(sim.wind?.speed)||0)*.0024),this.listen[0]-5,this.listen[1]+4,0,182+53*Math.sin(t*.41));
    this._at('pour',pour*.28,x,z,0,715+235*pour);
    this._at('warning',pour>.18?.034*(.56+.44*Math.sin(t*5.7)**4):0,x,z,475+66*Math.sin(t*5.7));
    this.wet.gain.setTargetAtTime([.14,.21,.095,.25,.075,.1,.12][this.li]||.14,t,.2);
    if(gates>.21&&t>(this.bellAt||0)){this.bellAt=t+.78;this._strike('bell',12,8.7,.69);}
    if(pour>.2&&!(this.prev.pour>.2))this._strike('slag',x,z,.62);
    if(steam>.36&&!(this.prev.steam>.36))this._strike('steam',-13,-9,.64);
    if(heavy&&pour>.15&&t>(this.sizzleAt||0)){this.sizzleAt=t+.95;this._strike('sizzle',x,z,.59);}
    if(sim.weather==='Thunderstorm'&&this.prev.weather!=='Thunderstorm')this._strike('thunder',-24,-16,.9,.65+Math.random()*.8);
    this.prev={pour,steam,weather:sim.weather};
  }
  _voice(n){this.ones.add(n);n.onended=()=>this.ones.delete(n);}
  _burst(wave,hz,endHz,gain,dur,when,x,z,mode,cut,offset=0){
    const a=this.ctx;if(!a||this.muted||this.ones.size>=32)return;
    const n=wave==='noise'?a.createBufferSource():a.createOscillator(), g=a.createGain(), f=a.createBiquadFilter(), [att,pan]=this._geo(x,z);
    if(wave==='noise'){n.buffer=this.noise;}else{n.type=wave;n.frequency.value=hz;if(endHz)n.frequency.exponentialRampToValueAtTime(endHz,when+dur*.87);}
    f.type=mode;f.frequency.value=cut;f.Q.value=.67;g.gain.setValueAtTime(.0001,when);
    g.gain.exponentialRampToValueAtTime(Math.max(.0001,att*gain),when+Math.min(.025,dur*.17));g.gain.exponentialRampToValueAtTime(.0001,when+dur);
    n.connect(f).connect(g);const p=this._wire(g);if(p)p.pan.value=pan;
    this._voice(n);n.start(when,wave==='noise'?offset:0);n.stop(when+dur+.018);
  }
  _strike(key,x,z,amp=1,delay=0){
    if(!this.ctx||this.muted)return;this.listen??=[0,9];const t=this.ctx.currentTime, u=t+delay;
    if(t-(this.last.get(key)??-99)<(key==='thunder'?4:key==='bell'?.22:.42))return;this.last.set(key,t);
    const o=(wave,hz,end,g,d,when,mode,cut)=>this._burst(wave,hz,end,g*amp*this.mix[{thunder:'air',sizzle:'air',bell:'machine',fault:'machine'}[key]||'metal'],d,u+when,x,z,mode,cut,wave==='noise'?Math.random()*.75:0);
    if(key==='bell'){o('sine',697,684,.27,.34,0,'lowpass',2000);o('sine',1121,1100,.12,.22,0,'lowpass',2200);}
    else if(key==='thunder'){o('noise',0,0,.9,2.18,0,'lowpass',101);o('sine',52,24,.32,1.55,.13,'lowpass',160);}
    else if(key==='steam'||key==='sizzle'){o('noise',0,0,key==='steam'?.52:.18,key==='steam'?1.1:.33,0,'bandpass',key==='steam'?1100:2390);}
    else if(key==='scrap'){[0,.041,.095,.17].forEach((n,i)=>{o('triangle',618+i*205,421+i*131,.16/(i*.3+1),.23,n,'bandpass',1180+i*290);o('noise',0,0,.25,.14,n,'bandpass',1600+i*190);});}
    else if(key==='slag'){o('noise',0,0,.5,.48,0,'lowpass',275);o('triangle',88,38,.27,.58,0,'lowpass',245);}
    else if(key==='fault'){o('triangle',370,271,.19,.24,0,'bandpass',650);o('triangle',294,254,.19,.26,.31,'bandpass',650);}
    else {o('noise',0,0,.18,.13,0,'bandpass',1550);o('sine',952,928,.065,.11,.01,'bandpass',1100);}
  }
  _channel(v){if(Number.isFinite(v))return Math.max(0,Math.min(3,v|0));const s=String(v||'').toLowerCase();return /rail|switch|cross/.test(s)?1:/tap|melt|furnace/.test(s)?2:/safe|weather|quen|foreman|fire/.test(s)?3:0;}
  _tail(c,s){const hit=arr=>{const i=arr.findIndex(v=>v.test(s));return i;};
    return hit([
      [/hook|empty/,/slew|moving|travel to/,/clear|warning/,/sway|damp/,/align|bay booked/,/lower/,/pour complete|returning/,/occupied|hold/],
      [/switcher|ready/,/lower|close/,/lock|priority/,/moving|torpedo|train/,/coupl/,/clear|open/,/fault|hold/,/inspect/],
      [/ready to tap|scheduled|ready/,/tap house|approach/,/flow|tapping/,/sample/,/filled|pickup|lift/,/pour|cast/,/cool/,/closed|complete/],
      [/barrier|heritage|visitor/,/quench/,/steam/,/visibil|fog/,/storm|wind|weather|pause/,/clear|resum/,/fire|drill/,/inspect|repair|recover/]
    ][c]);}
  playEvent(event){
    if(!event||!this.ctx||this.muted||this.ctx.state!=='running')return;this.listen??=[0,9];
    const c=this._channel(event.channel), s=(String(event.type||'')+' '+String(event.text||'')).toLowerCase(), x=Number(this.sim?.crane?.x)||0,z=Number(this.sim?.crane?.z)||0;
    if(/thunder|lightning/.test(s))this._strike('thunder',-24,-16,1,Math.max(.3,Number(event.delay)||.9));
    if(/avalanche|scrap.+drop|magnet.+snap|coupler|coupling/.test(s))this._strike('scrap',/scrap|magnet/.test(s)?15:(this.sim?.train?.x||0),/scrap|magnet/.test(s)?-8:8.7);
    if(/steamout|quench.*(fire|burst|start)|water coming/.test(s))this._strike('steam',-13,-9,.9);
    if(/tip|slag.*dump/.test(s))this._strike('slag',16,4,.9);
    if(/fault|emergency|drill/.test(s))this._strike('fault',x,z,.85);
    const t=this.ctx.currentTime;
    if((this.ch&&this.ch!==c+1)||!event.text||t-this.lastRadio<(this.radioPriority?2.85:4.25))return;
    this.lastRadio=t;
    const actor=[x,this.sim?.train?.x||0,-15,13][c];
    this._strike('radio',actor,-1,.35);
    if(!this.voices||!this.bank||this.ones.size>=27)return;
    const id=this._tail(c,s);if(id<0)return;
    const m=s.match(/\b(?:heat|ht)[\s#-]*(\d{2,7})\b/);
    const heat=m?.[1] || (/heat|tapp|mold|lin|pulpit|ladle|pour/.test(s)?String(this.sim?.heat||402):'');
    const parts=heat?[0,...Array.from(heat.slice(-5),d=>1+Number(d)),11+id]:[11+id];
    const track=this.bank[c];let when=t+.13;
    const speaker=this.ctx.createGain(), hp=this.ctx.createBiquadFilter(), lp=this.ctx.createBiquadFilter(), a=this.ctx;
    hp.type='highpass';hp.frequency.value=315;lp.type='lowpass';lp.frequency.value=2870;speaker.gain.value=.43*this.mix.speech;
    hp.connect(lp).connect(speaker);const p=this._wire(speaker);if(p)p.pan.value=.14*(c-1.5);
    for(const k of parts){const cue=track.cues[k];if(!cue)continue;const n=a.createBufferSource();n.buffer=track.audio;n.connect(hp);this._voice(n);n.start(when,cue[0],cue[1]);when+=cue[1]+(k===0?.055:k<11?.026:.015);}
    this.lastRadio=t+Math.max(0,when-t-1.1);
  }
  stop(){this.setMuted(true);if(this.ctx){this.ctx.close().catch(()=>{});this.ctx=null;this.ones.clear();this.loops={};}}
}

const $=id=>document.getElementById(id), clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,f)=>a+(b-a)*f, ease=x=>(x=clamp(x),x*x*(3-2*x));
const scene=new THREE.Scene(), sun=new THREE.DirectionalLight(0xfff0d8,3), hemi=new THREE.HemisphereLight(0xe6f1ff,0x8f7668,1.7), haze=new THREE.Color();
scene.fog=new THREE.Fog(0xffffff,100,400);scene.add(hemi,sun,sun.target);
Object.assign(sun.shadow.camera,{left:-46,right:46,top:40,bottom:-40,near:1,far:190});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0005;sun.shadow.normalBias=.07;sun.castShadow=true;
const hotLights=[[-15,2.2,-.6],[-5,1.4,-2.5],[2,1.4,-2.5],[9,1.4,-2.5]].map(p=>{const s=new THREE.PointLight(0xff7a30,0,15,1.6);s.position.set(...p);scene.add(s);return s});
const yard=buildYard(scene), machines=buildMachines(scene);
const mat=weathered(new THREE.MeshLambertMaterial()), lit=new THREE.MeshBasicMaterial();
const valley=createHotMetalValley({T:THREE,scene,mat,lit});scene.add(valley.land,valley.wildlife);

// Drawing
const view=$('view');
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
renderer.setPixelRatio(1);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.setClearColor(0,0);
const canvas=renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('aria-label','Hot Metal steel works. Drag to turn, scroll to zoom, click a bay to pour there.');view.prepend(canvas);
const FAR=620,iso=new THREE.OrthographicCamera(-1,1,1,-1,1,FAR), perspective=new THREE.PerspectiveCamera(48,1,.2,FAR);
const cameraNames=['Isometric','Tap house','Visitor gallery','Pulpit tower','Follow the crane','Above the ladle','Slag truck','Trackside','Drone','Free camera'];
const cameraPos=new THREE.Vector3(), cameraAim=new THREE.Vector3(), targetPos=new THREE.Vector3(), targetAim=new THREE.Vector3();
let aspect=1,art={w:800,h:500},raw=false,roam=[0,0],wide=true,extended=false,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,camChoice=0,shownCam=0,orbit=.775,pitch=.62,scale=1,interactionTime=0,cameraReady=false;
const near={minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,generateMipmaps:false};
const primary=new THREE.WebGLRenderTarget(8,8,{depthBuffer:true,type:THREE.HalfFloatType,...near});primary.depthTexture=new THREE.DepthTexture(8,8,THREE.UnsignedIntType);
const swatches=`14182a 1f2638 2c3548 3c475c 52607a 6e7d94 95a3b3 c1cad0 e8ebe6 fffaf0 2a211f 43332d 5f4a3e 7d6553 9c8370 bba28a d8c4a6 efe0c2 3d1a1e 5e2526 82322a a64431 c65b3c de7d54 efa47a 9c1c12 e03c14 f7621a ff8b22 ffb238 ffd75e fff0a6 6b4a16 96701f c29a2c e6c23e f7e27a 16302c 23483a 356448 4d8250 75a356 a5c068 d3d98c 5a5a34 7f7c46 0f2f3c 17495a 216878 35909a 62b8b4 a4dcd0 1c2b57 2d4785 4a6fb5 7fa4d6 b5d0ec 2c2148 48356b 6c5190 9a7cb0 c7aecb d46a76 f0a3a0`.split(' ');
const rgb=swatches.map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255));
function lab([r,g,b]){const l=Math.cbrt(.41222147*r+.53633254*g+.05144599*b),m=Math.cbrt(.21190350*r+.68069955*g+.107397*b),s=Math.cbrt(.08830246*r+.28171884*g+.62997870*b);return new THREE.Vector3(.21045426*l+.79361778*m-.00407204*s,1.9779985*l-2.4285922*m+.4505937*s,.02590404*l+.7827718*m-.8086758*s)}
const skyCanvas=document.createElement('canvas'),skyTex=new THREE.CanvasTexture(skyCanvas);Object.assign(skyTex,near);skyTex.colorSpace=THREE.SRGBColorSpace;
const quant=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,toneMapped:false,uniforms:{col:{value:primary.texture},dep:{value:primary.depthTexture},sky:{value:skyTex},palette:{value:rgb.map(a=>new THREE.Vector3(...a))},labs:{value:rgb.map(a=>lab(a.map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)))},persp:{value:0}},
vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`out vec4 outColor;uniform sampler2D col,dep,sky;uniform vec3 palette[64],labs[64];uniform float persp;
const int bayer[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
vec3 oklab(vec3 v){vec3 t=pow(max(vec3(dot(v,vec3(.41222147,.53633254,.05144599)),dot(v,vec3(.2119035,.68069955,.107397)),dot(v,vec3(.08830246,.28171884,.6299787))),vec3(.000001)),vec3(1./3.));return vec3(dot(t,vec3(.21045426,.79361778,-.00407204)),dot(t,vec3(1.9779985,-2.4285922,.4505937)),dot(t,vec3(.02590404,.7827718,-.8086758)));}
float z(ivec2 p,ivec2 s){float d=texelFetch(dep,clamp(p,ivec2(0),s-1),0).x;return persp>.5?.2*${FAR}./(${FAR}.-d*(${FAR}.-.2)):1.+d*${FAR-1}.;}
void main(){ivec2 s=textureSize(col,0),p=ivec2(gl_FragCoord.xy);vec4 c=texelFetch(col,p,0);
vec3 back=texelFetch(sky,ivec2(p.x/2,p.y/2),0).rgb;
vec3 base=c.rgb;base=mix(base,.72+.28*(1.-exp(-(base-.72)/.28)),step(.72,base));
base+=back*(1.-clamp(c.a,0.,1.));
if(c.a<.01){outColor=vec4(mix(back*12.92,1.055*pow(back,vec3(1./2.4))-.055,step(.0031308,back)),1.);return;}
float d=z(p,s),m=max(max(z(p+ivec2(1,0),s),z(p+ivec2(-1,0),s)),max(z(p+ivec2(0,1),s),z(p+ivec2(0,-1),s)));
float limit=persp>.5?.16+d*.05:1.05;float edge=smoothstep(limit,limit*2.2,m-d)*(1.-smoothstep(150.,330.,persp>.5?d*1.6:d-90.));
base=mix(base,base*vec3(.16,.17,.27),.86*edge);
vec3 w=oklab(base);w.x+=((float(bayer[(p.y&3)*4+(p.x&3)])+.5)/16.-.5)*.026*(1.-edge);
float best=9.;vec3 o=palette[0];for(int i=0;i<64;i++){vec3 q=(labs[i]-w)*vec3(1.,2.1,2.1);float v=dot(q,q);if(v<best){best=v;o=palette[i];}}outColor=vec4(o,1.);}`});
const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),quant),fx=new THREE.Scene(),flat=new THREE.Camera();quad.frustumCulled=false;fx.add(quad);
let skyAt=-9;
function resize(){
 const w=Math.max(10,view.clientWidth),h=Math.max(10,view.clientHeight);aspect=w/h;art=artFit(view,canvas,raw);
 renderer.setPixelRatio(raw?Math.min(devicePixelRatio||1,1.75):1);renderer.setSize(raw?w:art.w,raw?h:art.h,false);primary.setSize(art.w,art.h);
 skyCanvas.width=Math.ceil(art.w/2);skyCanvas.height=Math.ceil(art.h/2);skyTex.dispose();skyAt=-9;
}
new ResizeObserver(resize).observe(view);window.addEventListener('resize',resize);

// The sky. Hard bands with a pixel weave between them, and the next valley behind the smoke.
const pen=skyCanvas.getContext('2d'),SKIES={
 day:['3f7fae','5f9fc4','86bccf','b3d3cf','dcdfc3','f1dcae'],dawn:['4b4a86','7a6aa0','b98aa8','e3a59a','f4c08e','fbdca4'],
 dusk:['2b2a5c','5b3a78','97456f','d2593f','f58a35','ffc65c'],night:['0d1228','161d3c','232750','35305c','4d385a','71463f'],
 grey:['56687c','6b7d8e','8495a0','9eaaad','b6bbb4','cbc6b4'],smog:['857a78','978a80','a99a88','bcab91','cdbb98','dcc99f']};
const hex=s=>[0,2,4].map(i=>parseInt(s.slice(i,i+2),16)),table=Object.fromEntries(Object.entries(SKIES).map(([k,v])=>[k,v.map(hex)]));
const noise=(x,k)=>Math.sin(x*1.7+k)*.5+Math.sin(x*.61+k*2.3)*.8+Math.sin(x*4.3+k*1.1)*.16;
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const seedy=i=>{const x=Math.sin(i*127.1+3.7)*43758.5;return x-Math.floor(x)};
let day={light:1,dusk:0,dawn:0,grey:0,smog:0};
const blend3=i=>{const c=[0,1,2].map(k=>{let v=mix(table.night[i][k],table.day[i][k],day.light);v=mix(v,table.dusk[i][k],day.dusk);v=mix(v,table.dawn[i][k],day.dawn);v=mix(v,mix(table.night[i][k],table.grey[i][k],Math.max(day.light,.16)),day.grey);return mix(v,mix(table.night[i][k]*1.3,table.smog[i][k],Math.max(day.light,.2)),day.smog)});return c};
const css=(c,a=1)=>`rgba(${c.map(v=>Math.round(clamp(v,0,255))).join()},${a})`,toward=(a,b,f)=>a.map((v,i)=>mix(v,b[i],f));
function paintSky(sim,t){
 const w=skyCanvas.width,h=skyCanvas.height,cols=[0,1,2,3,4,5].map(blend3),heat=AIR.heat.value;
 const glowC=[255,120,40];cols[5]=toward(cols[5],glowC,heat*.42*(1-day.light*.75));cols[4]=toward(cols[4],glowC,heat*.2*(1-day.light*.75));
 const im=pen.createImageData(w,h),d=im.data,steps=20,ramp=Array.from({length:steps+1},(_,i)=>{const f=i/steps*5,k=Math.min(4,f|0);return toward(cols[k],cols[k+1],f-k)});
 for(let y=0;y<h;y++){const v=clamp(Math.pow(y/h,.92)*1.18,0,.9999)*steps,k=v|0,f=v-k;for(let x=0;x<w;x++){const c=ramp[f*16>BAY[(y&3)*4+(x&3)]+.5?Math.min(steps,k+1):k],q=(y*w+x)*4;d[q]=c[0];d[q+1]=c[1];d[q+2]=c[2];d[q+3]=255}}
 pen.putImageData(im,0,0);
 const R=(x,y,a,b,c)=>{pen.fillStyle=c;pen.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(a)),Math.max(1,Math.round(b)))},pan=(orbit-.775)*w*.55,wrap=(x,m)=>((x%m)+m)%m;
 const clear=1-Math.max(day.grey,day.smog),dark=1-day.light;
 if(dark>.4&&clear>.3)for(let i=0;i<90;i++){const x=wrap(seedy(i)*w*1.3-pan*.4,w),y=seedy(i+200)**1.4*h*.6;pen.globalAlpha=(dark-.3)*(.45+.55*Math.sin(t*1.3+i*4)**2);R(x,y,1,1,i%7?'#f4ecd0':'#a9c3ff')}
 pen.globalAlpha=1;
 // Sun or moon
 const hr=sim.time,up=clamp((hr-5.4)/13.6),sx=w*(.9-.74*up)-pan*.3,sy=h*(.6-.5*Math.sin(Math.PI*up)),ball=(x,y,r,c)=>{for(let j=-r;j<=r;j++){const l=Math.floor(Math.sqrt(r*r-j*j+r*.6));R(x-l,y+j,l*2+1,1,c)}};
 if(up>0&&up<1&&clear>.25){pen.globalAlpha=clear*.3;ball(sx,sy,17,css(toward([255,244,196],cols[4],.35)));pen.globalAlpha=clear;ball(sx,sy,11,css(toward([255,248,214],[255,160,74],Math.max(day.dusk,day.dawn*.4))));pen.globalAlpha=1}
 if(dark>.5&&clear>.25){const mx=w*.2-pan*.3,my=h*.2;pen.globalAlpha=clear*dark;ball(mx,my,9,'#f3e7bd');ball(mx+(sim.day%8)-4,my-1,8,css(cols[1]));pen.globalAlpha=1}
 // Long smoke clouds, lit from below when metal is poured
 const drift=t*1.1;
 for(let j=0;j<11;j++){
  const L=w*(.16+seedy(j+9)*.3),x=wrap(seedy(j)*w*1.7+drift*(.5+seedy(j+5))*2-pan*(.5+j*.03),w+L)-L,y=h*(.09+j*.043+seedy(j+40)*.03),th=3+Math.floor(seedy(j+21)*5);
  const c=toward(toward(cols[1],[255,250,238],day.light*.72*(1-day.grey*.6)),cols[3],.22),low=toward(toward(c,cols[4],.55),glowC,heat*.6*dark+day.dusk*.35);
  pen.globalAlpha=.5+.42*Math.max(day.grey,day.dusk*.6,day.light*.5);
  for(let k=0;k<th;k++){const a=Math.abs(k-th*.55)/th,n=L*(1-a*1.05);if(n>3)R(x+(L-n)*.5+seedy(j*7+k)*8,y+k*2,n,2,css(k>th*.6?low:c))}
 }
 pen.globalAlpha=1;
 // Far valley in four layers: moor, town and works, each one closer and darker
 const night=dark>.45;
 for(let j=0;j<4;j++){
  const base=h*(.62+j*.095),c=toward(cols[5],toward([64,78,112],[20,22,44],dark),.24+j*.17),off=pan*(.8+j*.35)+j*170,peak=toward(c,cols[4],.16),amp=[h*.06,h*.042,h*.034,h*.03][j];
  for(let x=0;x<w;x++){const u=(x+off)/74,y=base-amp*noise(u*(1+j*.25),j*3.1);R(x,y,1,h-y,css(c));R(x,y,1,2,css(peak))}
  if(j)for(let i=Math.floor((off-60)/31);i<(off+w)/31+1;i++){
   const s=seedy(i*3.3+j*71),x=i*31+seedy(i+j*50)*17-off,g=base-amp*noise((x+off)/74*(1+j*.25),j*3.1),k=.6+j*.3;
   if(s<.32){const H=(20+seedy(i+7)*26)*k,W=2+j;R(x,g-H,W,H+9,css(c));R(x-1,g-H,W+2,2,css(peak));
    for(let q=0;q<9;q++){const f=(t*.035+q/9+s)%1;pen.globalAlpha=(1-f)*.62;const z=2+f*7*k;R(x+f*(12+vWind.x*22)+Math.sin(q*3+t*.5)*2,g-H-f*30*k-2,z*1.7,z,css(toward(toward(c,[235,225,214],.35+day.light*.25),glowC,heat*.3*dark)))}pen.globalAlpha=1;
    if(night&&s<.2)R(x,g-H+1,1,1,(t*.8+i)%2<1?'#ff5a36':'#7a2a30')}
   else if(s<.52){const W=(10+seedy(i+3)*13)*k,H=(6+seedy(i+4)*7)*k;R(x,g-H,W,H+9,css(c));for(let q=0;q<3;q++)R(x+q*W/3,g-H-2-(q&1),W/3-1,3,css(peak));if(night||day.dusk>.4)for(let q=0;q<3;q++)if(seedy(i*9+q)>.35)R(x+2+q*W/3,g-H*.55,1,1,'#ffc65c')}
   else if(s<.6){const H=15*k,W=9*k;for(let q=0;q<H;q++){const n=W*(.62+.38*Math.abs(q/H-.4)*1.6);R(x-n/2,g-q,n,1,css(c))}}
  }
 }
 skyTex.needsUpdate=true;
}

// Steam, sparks, rain and leaves
const vWind=new THREE.Vector2(.6,0),cube=new THREE.BoxGeometry(),obj3=new THREE.Object3D(),paint=new THREE.Color();
function particles(n,material,order){const m=new THREE.InstancedMesh(cube,material,n);m.frustumCulled=false;m.renderOrder=order;m.setColorAt(0,paint);m.count=0;scene.add(m);return m}
const soft=o=>new THREE.MeshBasicMaterial({transparent:true,opacity:o,depthWrite:false});
const steamMesh=particles(120,new THREE.MeshLambertMaterial({transparent:true,opacity:.86}),11),sparkMesh=particles(150,lit,12),rainMesh=particles(520,soft(.62),13),dustMesh=particles(60,lit,10);
const crewMesh=particles(108,mat,0);crewMesh.castShadow=true;
const puddles=particles(30,new THREE.MeshLambertMaterial({color:0xffffff}),0);
function put(m,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){if(m.count>=m.instanceMatrix.count)return;obj3.position.set(x,y,z);obj3.scale.set(w,h,d);obj3.rotation.set(rx,ry,rz);obj3.updateMatrix();m.setMatrixAt(m.count,obj3.matrix);m.setColorAt(m.count++,paint.set(c))}
const done=m=>{m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true};
const flow=Array.from({length:520},(_,i)=>Array.from({length:7},(_,k)=>seedy(i*7.31+k*13.7)));
let wetness=0,steamNow=.1;
const now={t:0,dt:0};
function climate(sim,t,dt){
 const w=sim.weather,h=sim.time,bell=(c,r)=>ease(1-Math.abs(((h-c+36)%24)-12)/r),light=ease((h-5.2)/1.7)*ease((19.4-h)/1.9);
 const wet=/Rain|Thunder/.test(w),heavy=/Heavy|Thunder/.test(w),snowing=w==='Snow',fog=w==='Industrial Fog';
 const go=(k,v,r=.7)=>day[k]=dt?mix(day[k],v,1-Math.exp(-dt*r)):v;
 go('light',light,3);go('dusk',bell(18.35,1.75),3);go('dawn',bell(6.1,1.35),3);go('grey',({Clear:0,'Partly Cloudy':.1,Overcast:.72,'Light Rain':.66,'Heavy Rain':.9,Thunderstorm:.98,'Strong Wind':.25,Snow:.62})[w]??0);go('smog',fog?.72:0);
 const warm=Math.max(day.dusk,day.dawn*.7),cover=Math.max(day.grey*.62,day.smog*.4),L=day.light;
 wetness=clamp(wetness+(wet?dt*.05:-dt*.014));AIR.season.value=['Spring','Summer','Autumn','Winter'].indexOf(sim.season);
 const deep=snowing?.92:sim.season==='Winter'?.58:0;AIR.snow.value=dt?AIR.snow.value+clamp(deep-AIR.snow.value,-dt*.03,dt*.05):deep;
 const furnace=clamp(.16+(sim.sparks||0)*.55+(sim.pour||0)*.75);AIR.heat.value=mix(AIR.heat.value,furnace*(1-L*.72),dt?1-Math.exp(-dt*3):1);
 const flash=w==='Thunderstorm'&&!reduced&&(t*.13)%1<.016?1:0,p=clamp((h-5.5)/13.5);
 if(L+warm>.12)sun.position.set(mix(58,-46,p),12+58*Math.sin(Math.PI*clamp(p,.06,.94)),40+8*Math.sin(p*5));else sun.position.set(-24,52,44);
 sun.color.set(0xfff3df).lerp(paint.set(0xff9a4e),warm*.82).lerp(paint.set(0x9cc0ff),(1-L)*(1-warm));
 sun.intensity=(mix(.62,3.05,Math.max(L,warm*.72)))*(1-cover)+flash*4;
 hemi.color.set(0xe8f2ff).lerp(paint.set(0xe7a6c0),warm*.6).lerp(paint.set(0x78a8e4),(1-L)*(1-warm*.6));hemi.groundColor.set(0xa98b78).lerp(paint.set(0x46587a),1-L);
 hemi.intensity=mix(1.02,1.95,L)+warm*.12+cover*.35+flash*2;
 for(let i=0;i<hotLights.length;i++)hotLights[i].intensity=((i===0?46+90*(sim.sparks||0):Math.max(0,((sim.bays[i-1]?.temp??20)-240)*.05))+(i===sim.bay+1?130*sim.pour:0))*(1.15-L*.62);
 const c=blend3(5);haze.setRGB(c[0]/255,c[1]/255,c[2]/255,THREE.SRGBColorSpace);scene.fog.color.copy(haze);
 const persp=shownCam!==0&&shownCam!==8,d0=persp?0:CAM_D,thick=fog?.62:heavy?.24:snowing?.3:0;scene.fog.near=d0+(persp?26:62)*(1-thick);scene.fog.far=d0+(persp?330:300)*(1-thick*.72);
 if(day.smog>.02){const s=day.smog/.72;scene.fog.near=mix(scene.fog.near,d0+(persp?4:-34),s);scene.fog.far=mix(scene.fog.far,d0+(persp?95:88),s)}
 const a=(sim.wind.dir||0)*Math.PI/180,k=clamp(sim.wind.speed/9,.15,2.6);vWind.x=mix(vWind.x,Math.sin(a)*k,.03);vWind.y=mix(vWind.y,-Math.cos(a)*k,.03);
 if(yard.windsock)yard.windsock.rotation.y=-a;yard.beacon.rotation.y=reduced?0:t*4.2;
 const bayX=[-5,2,9][sim.bay]??2,pour=sim.pour||0,flare=sim.sparks||0;steamNow=mix(steamNow,sim.steam||0,.05);
 [steamMesh,sparkMesh,rainMesh,dustMesh,crewMesh,puddles].forEach(m=>m.count=0);
 // The quench plume: hard white puffs that turn grey as they rise
 const white=toward([255,252,244],[255,150,80],AIR.heat.value*.4),shade=n=>((Math.round(clamp(white[0]*n,0,255))<<16)|(Math.round(clamp(white[1]*n,0,255))<<8)|Math.round(clamp(white[2]*n,0,255)));
 const nq=Math.round(22+steamNow*74);
 for(let i=0;i<nq;i++){const f=flow[i],q=(t*(.1+f[0]*.05)+f[1])%1,s=(.5+q*2.5)*(.7+steamNow*.75)*Math.min(1,(1-q)*3.2),r=(.35+q*1.7)*(.7+steamNow);
  put(steamMesh,-13+(f[2]-.5)*r*2+vWind.x*q*q*6,8.2+q*(6+steamNow*8),-9.1+(f[3]-.5)*r*2+vWind.y*q*q*6,s*(1+f[4]*.4),s*.8,s*(1+f[5]*.4),shade(1-q*.16),0,f[2],0)}
 if(wet||snowing)for(let i=0;i<16;i++){const f=flow[i+200],q=(t*.3+f[1])%1;put(steamMesh,bayX+(f[2]-.5)*3,.3+q*3,-2.5+(f[3]-.5)*3,.3+q*.8,.3+q*.5,.3+q*.8,shade(.96))}
 const ns=Math.round(Math.max(pour*.9,flare)*150*(reduced?.3:1));
 for(let i=0;i<ns;i++){const f=flow[i],q=(t*(.38+f[0]*.63)+f[1])%1,a=f[2]*6.28,k=1.4+f[3]*3.2,x=pour>.03?bayX:-15;put(sparkMesh,x+Math.cos(a)*q*k+vWind.x*q*q,.17+Math.max(0,(pour>.03?1:1.8)+q*(5+f[4]*6.5)-8*q*q),(pour>.03?-2.5:-.4)+Math.sin(a)*q*k+vWind.y*q*q,.09+f[5]*.05,.1+f[6]*.16,.09,q<.3?0xfff0a6:q<.62?0xffb238:0xf7621a,0,0,a)}
 if(wet||snowing){const n=heavy?520:snowing?420:260;for(let i=0;i<n;i++){const f=flow[i],q=(t*(snowing?.075:.55+f[3]*.4)+f[0])%1,B=extended?92:50;put(rainMesh,(f[1]-.5)*B+q*vWind.x*(snowing?7:4),24*(1-q)-3,(f[2]-.5)*B+q*vWind.y*(snowing?7:4),snowing?.13:.05,snowing?.13:.9+f[4]*.5,snowing?.13:.05,snowing?0xffffff:0xb5d0ec,0,0,snowing?0:-vWind.x*.09)}}
 for(let i=0;i<53;i++){const f=flow[i+60],q=(t*.08+f[0])%1;if(i<26&&sim.season==='Autumn')put(dustMesh,(f[1]-.5)*46+vWind.x*q*8,.2+Math.sin(q*3.14)*2.4,(f[2]-.5)*28+vWind.y*q*8,.14,.05,.18,i%2?0xde7d54:0xc29a2c,q*9,q*13,f[3]*4);
  if(i>=33&&L<.3&&!wet)put(dustMesh,-3+(f[1]-.5)*30+Math.sin(t*2+f[0]*41)*.7,3.1+Math.sin(t+f[3]*21)*.4,4.9+Math.cos(t*1.7+f[1]*15)*.6,.08,.06,.08,0xffe79a)}
 if(wetness>.05||wet)for(let i=0;i<30;i++){const f=flow[i],s=clamp(wetness*1.6+.2);put(puddles,f[0]*37-18.5,.055,f[1]*22-11,(.9+f[3]*2.6)*s,.02,(.4+f[4]*1)*s,((Math.round(c[0]*.8)<<16)|(Math.round(c[1]*.82)<<8)|Math.round(c[2]*.9)))}
 const people=heavy?17:26,shift=sim.time>=6&&sim.time<18;
 for(let i=0;i<people;i++){const f=flow[i],q=(t*(.016+f[2]*.015)+f[4])%1,visitor=i>20,worker=i<4,x=worker?-17.1+i*.77+Math.sin(t*.31+i)*.18:visitor?3.8+(i-21)*1.27:mix(-19,20,q),z=worker?.9:visitor?11.54:(i%2?5.1:-7.36),k=visitor||worker?0:Math.sin(t*5+i)*.28;
  put(crewMesh,x,.56,z,.26,.42,.2,visitor?[0x35909a,0xc65b3c,0x7fa4d6][i%3]:worker?0xc1cad0:shift?0xffb238:0xf7621a);put(crewMesh,x,.9,z,.22,.24,.22,[0xefa47a,0x9c6a4a,0xd8a47a][i%3]);if(!visitor)put(crewMesh,x,1.04,z,.27,.1,.27,worker?0xfffaf0:0xffd75e);put(crewMesh,x-.07,.18,z,.09,.36,.12,0x2d4785,k);put(crewMesh,x+.07,.18,z,.09,.36,.12,0x2d4785,-k)}
 [steamMesh,sparkMesh,rainMesh,dustMesh,crewMesh,puddles].forEach(done);
 const still=reduced;
 Object.assign(now,{dt:t-now.t,t,dayT:h*3600,dark:1-L,dusk:day.dusk,season:AIR.season.value,snow:AIR.snow.value,rain:wet?(heavy?1:.5):0,fog:fog?1:0,thunder:w==='Thunderstorm',wx:vWind.x*2.4,wz:vWind.y*2.4,pour,steam:steamNow,furnace:AIR.heat.value,smog:day.smog,shift:Math.abs(h-6)<.35||Math.abs(h-18)<.35,heritage:sim.rare?.i===6,extended:extended||persp,still,cx:sim.crane.x,cz:sim.crane.z,sparks:flare});
 valley.update(now);
}
const CAM_D=230,free={};
function getCam(sim,t,dt){
 const c=sim.crane,tr=sim.train,id=shownCam,cx=[-5,2,9][sim.bay]??2;targetAim.set(0,1.8,0);
 if(id===9){targetPos.set(free.x,free.y,free.z);targetAim.set(free.x-Math.sin(free.yaw)*Math.cos(free.el)*20,free.y-Math.sin(free.el)*20,free.z-Math.cos(free.yaw)*Math.cos(free.el)*20)}
 if(id===0){const d=CAM_D;targetPos.set(Math.cos(orbit)*Math.cos(pitch)*d,Math.sin(pitch)*d+1.8,Math.sin(orbit)*Math.cos(pitch)*d);targetPos.x+=roam[0];targetPos.z+=roam[1];targetAim.x+=roam[0];targetAim.z+=roam[1]}
 if(id===1){targetPos.set(-9.2,2.5,6.2);targetAim.set(-15.4,2.4,-2.4)}
 if(id===2){targetPos.set(5.6,4.6,14.6);targetAim.set(cx-2,1.6,-3)}
 if(id===3){targetPos.set(1.2,9.6,-12.4);targetAim.set(cx*.6,.2,1.5)}
 if(id===4){targetPos.set(c.x+5.2,9.4,c.z+6.4);targetAim.set(c.x,3.4,c.z)}
 if(id===5){targetPos.set(c.x+2.6,15.5,c.z+7.4);targetAim.set(c.x+Math.sin(c.sx??0),1.4,c.z)}
 if(id===6){const u=sim.road.find(r=>r.kind==='slag');const s=Math.sin(u.angle),k=Math.cos(u.angle),l=Math.hypot(u.x,u.z)||1;targetPos.set(u.x-u.x/l*4.4-s*2.4,2.9,u.z-u.z/l*4.4-k*2.4);targetAim.set(u.x+s*.8,.8,u.z+k*.8)}
 if(id===7){targetPos.set(clamp(tr.x+6,-20,20),1.7,13.4);targetAim.set(tr.x,.9,8.4)}
 if(id===8){targetPos.set(Math.cos(orbit+t*.035)*CAM_D*.62,CAM_D*.78,Math.sin(orbit+t*.035)*CAM_D*.62);targetAim.set(0,.6,0)}
 if(!cameraReady||reduced){cameraPos.copy(targetPos);cameraAim.copy(targetAim);cameraReady=true}else{const a=1-Math.exp(-dt*7);cameraPos.lerp(targetPos,a);cameraAim.lerp(targetAim,a)}
 const ortho=id===0||id===8,cam=ortho?iso:perspective;
 if(ortho){const half=(id===8?22:19.4)*(extended?1.42:1)/scale*(aspect<1.58?1.58/aspect:1);Object.assign(iso,{left:-half*aspect,right:half*aspect,top:half,bottom:-half})}else{perspective.aspect=aspect;perspective.fov=clamp(50/scale,16,95)}
 cam.position.copy(cameraPos);cam.lookAt(cameraAim);cam.updateProjectionMatrix();return cam;
}
let shadowAt=-10;
function draw(sim,t,dt,real){
 extended=wide&&roaming();
 climate(sim,t,dt);machines.update(sim,t,dt||.0001);
 const cam=getCam(sim,t,real);renderer.shadowMap.needsUpdate=t-shadowAt>.2;if(renderer.shadowMap.needsUpdate)shadowAt=t;
 if(Math.abs(t-skyAt)>.16||!dt){paintSky(sim,t);skyAt=t}
 if(raw){scene.background=skyTex;renderer.setRenderTarget(null);renderer.render(scene,cam);return}
 scene.background=null;renderer.setRenderTarget(primary);renderer.render(scene,cam);quant.uniforms.persp.value=+!!cam.isPerspectiveCamera;renderer.setRenderTarget(null);renderer.render(fx,flat);
}

// Interface
const KEY='hot-metal.world.1',fixed=1/30;
const weathers=['Clear','Partly Cloudy','Overcast','Light Rain','Heavy Rain','Industrial Fog','Thunderstorm','Strong Wind','Snow'],weatherNames=LW.skies;
const seasons=['Spring','Summer','Autumn','Winter'];
const scenes=[['Dawn first tap','Dawn First Tap'],['Full output','Peak Steel Output'],['Golden hour','Golden Hour Smelt'],['Rain on hot steel','Rain-Steam Deluge'],['Midnight glow','Midnight Molten Glow'],['Open day','Open-Plant Day'],['Winter frost and fire','Winter Frost & Fire'],['Graveyard shift','The Graveyard Shift'],['A day at Hot Metal','A Day at Hot Metal'],['Surprise me','Surprise Me']];
const events=['Emergency tap','Swinging ladle','Steam white-out','Crossing fault','Scrap pile slides','Brick delivery','Open day','Heavy scrap train','Fire drill','Cloudburst on a pour','Crane inspection','Late shift bus'];
const units=[['Gantry 1','Overhead crane'],['Torpedo 4','Torpedo wagon'],['Slag-Cat 2','Slag truck'],['Magnet 7','Scrap magnet'],['Coil-Haul 5','Coil truck'],['Ingot-3','Ingot car'],['Shunter 9','Shunter'],['Skimmer 6','Skimmer'],['Fire-8','Fire engine'],['Rail-Check 1','Track inspector']];
const channels=['All','Crane floor','Hot rail','Tap house','Safety'],listens=['Visitor gallery','Pulpit tower','Crane cab','Tap house floor','Torpedo wagon','Canteen terrace','Where the camera is'];
const steps=[['Ready',['ready','idle']],['Tap',['tap','hook']],['Carry',['hoist','travel','damp','lower']],['Pour',['pour']],['Slag',['tip']],['Cool',['quench']],['Roll',['roll','mill']]];
const says={ready:'ready to tap',tap:'tapping the furnace',hook:'hooking the ladle',hoist:'lifting the ladle',travel:'crossing the floor',damp:'steadying the ladle',lower:'lowering the ladle',pour:'pouring',tip:'clearing the slag',quench:'quenching coke',roll:'moving ingots',mill:'rolling coils',idle:'complete'};
const fill=(id,list)=>$(id).replaceChildren(...list.map(x=>new Option(x)));
LW.speakersMenu();fill('camera',cameraNames);fill('weather',weatherNames);fill('season',seasons);fill('preset',scenes.map(s=>s[0]));fill('event',events);fill('unit',units.map(u=>u[1]));fill('channel',channels);fill('listen',listens);
let sim=new FoundrySim(70402),paused=false,speed=1,mute=true,cuts=true,subs=true,cinema=false,clockT=0,prev=performance.now(),accum=0,nextHud=-1,nextSave=20,nextShot=0,messageAt=-99,calls=[],resetting=false;
const audio=new FoundryAudio(),fmt=n=>Number(n||0).toLocaleString('en-IN',{maximumFractionDigits:0}),pad=n=>String(n).padStart(2,'0'),timeText=h=>{const m=Math.floor((((h%24)+24)%24)*60+.00001);return pad(Math.floor(m/60)%24)+':'+pad(m%60)};
function save(manual){
 if(resetting)return;
 try{localStorage.setItem(KEY,JSON.stringify({scene:sim.snapshot(),ui:{wide,subs,cuts,vol:audio.vol,mix:audio.mix,listen:$('listen').selectedIndex,channel:$('channel').selectedIndex}}));if(manual)LW.saved(sim.day,sim.time*60)}
 catch{if(manual)LW.cannotSave()}
}
// First visit opens on an autumn evening: furnace glow, low sun, starlings
const opening=()=>{sim.season='Autumn';sim.weather='Partly Cloudy';sim.action('hour',17.67)};opening();
try{const z=JSON.parse(localStorage.getItem(KEY)||'null');if(z&&sim.restore(z.scene)){const u=z.ui||{};wide=u.wide!==false;subs=u.subs!==false;cuts=u.cuts!==false;audio.vol=u.vol??(u.level??76)/100;Object.assign(audio.mix,u.mix);$('listen').selectedIndex=u.listen||0;$('channel').selectedIndex=u.channel||0}}catch{}
const press=(id,v)=>$(id).setAttribute('aria-pressed',!!v),check=(id,v)=>{if($(id).checked!==!!v)$(id).checked=!!v},text=(id,v)=>{if($(id).textContent!==String(v))$(id).textContent=v};
function sync(){
 press('pixel',!raw);press('raw',raw);check('extended',wide);check('gentle',reduced);check('subs',subs);check('cuts',cuts);
 LW.sound(!mute);LW.theme(document.documentElement.classList.contains('dark'));
 audio.setListener($('listen').selectedIndex);audio.setChannel($('channel').selectedIndex);
}
const act=(n,v)=>{sim.action(n,v);nextHud=-1},note=s=>$('note').textContent=s;
// Moving inside a fixed view hands you the free camera, exactly where that view stood.
function freeHere(){
 if(shownCam===0||shownCam===9)return true;
 const d=cameraAim.clone().sub(cameraPos).normalize(),at=cameraPos.clone(),k=scale;if(shownCam===8){at.addScaledVector(d,CAM_D*.62)}setCam(9);
 Object.assign(free,{x:at.x,y:at.y,z:at.z,yaw:Math.atan2(-d.x,-d.z),el:Math.asin(clamp(-d.y,-1,1))});if(!cinema)scale=clamp(k,.6,3);return true;
}
function look(x,y){if(shownCam===9){free.yaw+=x*.0045;free.el=clamp(free.el-y*.0045,-1.4,1.46)}else{orbit+=x*.007;pitch=clamp(pitch+y*.006,.2,1.3)}}
function setCam(v,by=true){if(v===9)Object.assign(free,{x:18,y:13,z:27,yaw:.6,el:.36});if(by){camChoice=v;interactionTime=clockT+20}shownCam=v;cameraReady=false;if($('camera').selectedIndex!==v)$('camera').selectedIndex=v}
$('camera').onchange=e=>{scale=1;setCam(e.target.selectedIndex)};
LW.speed((rate,off)=>{speed=rate;paused=off;accum=0});
$('pixel').onclick=()=>{raw=false;resize();sync()};$('raw').onclick=()=>{raw=true;resize();sync()};
$('extended').onchange=e=>{wide=e.target.checked;shadowAt=-9;save()};$('gentle').onchange=e=>{reduced=e.target.checked;cameraReady=false};$('subs').onchange=e=>{subs=e.target.checked;nextHud=-1};
$('cuts').onchange=e=>{cuts=e.target.checked};$('clockrun').onchange=e=>{sim.dayRuns=e.target.checked};
$('evolve').onchange=e=>{sim.weatherAuto=e.target.checked;sim.weatherAt=sim.elapsed+60;nextHud=-1};
$('theme').onclick=()=>{document.documentElement.classList.toggle('dark');sync()};
$('hour').oninput=e=>{act('hour',+e.target.value/60);nextHud=-1};
$('weather').onchange=e=>{const auto=sim.weatherAuto;act('weather',weathers[e.target.selectedIndex]);sim.weatherAuto=auto;sim.weatherAt=sim.elapsed+150};
$('season').onchange=e=>act('season',seasons[e.target.selectedIndex]);$('turnWind').onclick=()=>{act('wind');note('The wind is turning')};
$('setScene').onclick=()=>{act('preset',scenes[$('preset').selectedIndex][1]);setCam(0);LW.go(1);note(scenes[$('preset').selectedIndex][0])};
$('trigger').onclick=()=>{act('event',$('event').selectedIndex);note(events[$('event').selectedIndex])};
$('pour').onclick=()=>{act('pour');note(sim.phaseId==='ready'?'The crew is getting ready to tap':'A pour is already under way')};$('quench').onclick=()=>act('quench');
$('hold').onchange=e=>{if(e.target.checked!==sim.operatorHold>.15)act('pauseLift')};
$('cadence').onchange=e=>act('cadence',[34,13,5][e.target.selectedIndex]);
$('rail').onclick=()=>{act('rail');note(sim.train.trip==='out'?'Train cleared to leave':'The train waits until the ladle is safe')};$('scrap').onclick=()=>{act('event',7);note('A scrap train is on its way')};
$('follow').onclick=()=>{const i=$('unit').selectedIndex;setCam([4,7,6,4,8,5,7,8,8,7][i]);note('Watching the '+units[i][1].toLowerCase())};
$('unit').onchange=()=>nextHud=-1;$('listen').onchange=$('channel').onchange=()=>{sync();nextHud=-1};
LW.slider('vol',()=>audio.vol,v=>audio.setVolume(v));for(const k in audio.mix)LW.slider('mix-'+k,()=>audio.mix[k],v=>audio.mix[k]=v);
$('sound').onclick=async()=>{if(mute){const ok=await audio.start();if(!ok){note('Sound could not start in this browser');return}mute=false;audio.setMuted(false)}else{mute=true;audio.setMuted(true)}sync()};
$('left').onclick=()=>{if(shownCam)setCam(0);orbit+=Math.PI/4;interactionTime=clockT+20};$('right').onclick=()=>{if(shownCam)setCam(0);orbit-=Math.PI/4;interactionTime=clockT+20};
const zoom=k=>{scale=clamp(scale*k,.45,4.5);interactionTime=clockT+20};
import('../shared/move.js').then(({steer,slide,within})=>steer({el:canvas,can:freeHere,cursorZoom:()=>shownCam===0,wake:()=>{interactionTime=clockT+20},
 turn:look,
 move:(x,y)=>{if(shownCam===9){const k=.045/scale,s=Math.sin(free.yaw),c=Math.cos(free.yaw);free.x=clamp(free.x-x*k*c-y*k*s,-60,60);free.z=clamp(free.z+x*k*s-y*k*c,-60,60);return}
  const unit=(iso.right-iso.left)/canvas.clientWidth,[a,b]=slide(Math.PI/2-orbit,pitch,unit,x,y),[c,d]=within(roam[0]+a,roam[1]+b,62);
  for(const v of [cameraPos,cameraAim]){v.x+=c-roam[0];v.z+=d-roam[1]}roam=[c,d]},
 zoom:k=>{const was=scale;zoom(k);return scale/was},home:()=>{roam=[0,0];scale=1;orbit=.775;pitch=.62;setCam(0)}}));$('minus').onclick=()=>zoom(1/1.18);$('plus').onclick=()=>zoom(1.18);
$('save').onclick=()=>save(true);LW.fresh('works',()=>{resetting=true;localStorage.removeItem(KEY)});
LW.files({name:'Hot-Metal',place:'works',day:()=>sim.day,data:()=>{save();return localStorage.getItem(KEY)},check:d=>d.scene?.version===1&&new FoundrySim(1).restore(d.scene),take:d=>{resetting=true;localStorage.setItem(KEY,JSON.stringify(d));location.reload()}});
$('shot').onclick=()=>{const a=document.createElement('a');a.href=artPhoto(canvas);a.download='Hot-Metal-Heat-'+sim.heat+'.png';a.click()};
function setCinema(v){cinema=v;document.body.classList.toggle('cine',v);if(v){nextShot=clockT+6;interactionTime=0;document.documentElement.requestFullscreen?.().catch(()=>{})}else{if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});scale=1;setCam(camChoice,false)}}
$('cinema').onclick=()=>setCinema(true);$('exit').onclick=()=>setCinema(false);document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&cinema)setCinema(false)});
document.querySelectorAll('[data-bay]').forEach((b,i)=>b.onclick=()=>{act('bay',i);note('Bay '+(i+1)+' is next')});
// Turn, zoom, click
const down=new Map;let dragged=false,pinch=0;const ray=new THREE.Raycaster,cursor=new THREE.Vector2,spot=new THREE.Vector3;
canvas.addEventListener('pointerdown',e=>{if(e.button&&e.pointerType==='mouse')return;canvas.setPointerCapture(e.pointerId);down.set(e.pointerId,{x:e.clientX,y:e.clientY,d:0});if(down.size===1)dragged=false;else{const [a,b]=[...down.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y);dragged=true}});
canvas.addEventListener('pointermove',e=>{const a=down.get(e.pointerId);if(!a)return;const dx=e.clientX-a.x,dy=e.clientY-a.y;a.x=e.clientX;a.y=e.clientY;a.d+=Math.hypot(dx,dy);if(down.size===2){const [p,q]=[...down.values()],d=Math.hypot(p.x-q.x,p.y-q.y);if(pinch>10)zoom(d/pinch);pinch=d;return}if(a.d>4){dragged=true;freeHere();look(dx,dy);interactionTime=clockT+20}});
const lift=e=>down.delete(e.pointerId);canvas.addEventListener('pointercancel',lift);
canvas.addEventListener('pointerup',e=>{lift(e);if(dragged)return;const r=canvas.getBoundingClientRect();cursor.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(cursor,shownCam===0||shownCam===8?iso:perspective);
 const near=(x,y,z,d)=>ray.ray.distanceSqToPoint(spot.set(x,y,z))<d*d;
 if(near(-9.1,5,-10.4,1.1))$('turnWind').click();else if(near(-13,6.7,-9,2.1)){act('quench');note('Water on')}else for(let i=0;i<3;i++)if(near([-5,2,9][i],.2,-2.5,1.9)){act('bay',i);act('pour');note('Bay '+(i+1)+' is next');break}});
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0012))},{passive:false});
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||/INPUT|SELECT|BUTTON|A$/.test(document.activeElement?.tagName||''))return;const k=e.key.toLowerCase();
 if(k.startsWith('arrow')&&document.activeElement===canvas){e.preventDefault();orbit+=k==='arrowleft'?.14:k==='arrowright'?-.14:0;pitch=clamp(pitch+(k==='arrowup'?.08:k==='arrowdown'?-.08:0),.2,1.3)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();audio.setMuted(true)}else{prev=performance.now();accum=0;audio.setMuted(mute)}});addEventListener('pagehide',()=>save());
// Words and pictures in the panel
const split=s=>{const [a,...b]=String(s).split(' · ');return b.length?[a[0]+a.slice(1).toLowerCase(),b.join(' ')]:['Works',s]};
const row=(a,b)=>{const e=document.createElement('div'),v=document.createElement('b');e.className='data';e.append(a);v.textContent=b;e.append(v);return e};
const ink=$('map').getContext('2d');
function drawMap(){
 const w=$('map').width,h=$('map').height,X=x=>Math.round((x+23)/46*w/2)*2,Z=z=>Math.round((z+14)/28*h/2)*2,R=(x,z,a,b,c)=>{ink.fillStyle=c;ink.fillRect(x,z,a,b)};
 R(0,0,w,h,'#142236');for(let x=0;x<w;x+=8)for(let y=(x>>3)%2*8;y<h;y+=16)R(x,y,2,2,'#22334c');
 R(X(-21),Z(-12.6),X(21)-X(-21),Z(12.6)-Z(-12.6),'#22314a');
 for(const z of [-8,6.4])R(X(-19),Z(z)-4,X(19)-X(-19),8,'#3c4d66');for(const x of [-19,12,18.7])R(X(x)-4,Z(-8),8,Z(6.4)-Z(-8),'#3c4d66');
 for(let x=X(-21);x<X(21);x+=8)R(x,Z(8.7)-4,2,8,'#8b6a50');R(X(-21),Z(8.7)-2,X(21)-X(-21),2,'#95a3b3');R(X(-21),Z(8.7)+2,X(21)-X(-21),2,'#95a3b3');
 R(X(-18),Z(-5),X(-12)-X(-18),Z(-.6)-Z(-5),'#a64431');R(X(-16.4),Z(-1.4),X(-13.6)-X(-16.4),6,sim.sparks>.2?'#ffd75e':'#e03c14');R(X(-15),Z(-11),30,24,'#6e7d94');R(X(6),Z(-12.4),X(14)-X(6),26,'#52607a');
 for(let i=0;i<3;i++){const b=sim.bays[i],hot=clamp((b.temp-60)/1300);R(X([-5,2,9][i])-26,Z(-2.5)-20,52,40,sim.bay===i?'#ffcf5a':'#52607a');R(X([-5,2,9][i])-22,Z(-2.5)-16,44,32,hot>.6?'#ffb238':hot>.3?'#f7621a':hot>.08?'#82322a':'#1b2940')}
 for(const v of sim.road)R(X(v.x)-3,Z(v.z)-3,6,6,v.kind==='fire'?'#ff6a4a':'#dfe6ee');
 R(X(sim.train.x)-12,Z(8.7)-5,24,10,'#ff8b22');if(sim.gates>.2)for(const z of [7.2,10.2])R(X(12)-10,Z(z)-2,20,4,(clockT*2)%1<.5?'#ff5a4a':'#ffe9e0');
 const c=sim.crane;R(X(c.x)-4,Z(-6.6),8,Z(6.6)-Z(-6.6),'#f2b32e');R(X(c.x)-8,Z(c.z)-8,16,16,'#fff0c2');if(c.loaded)R(X(c.x)-4,Z(c.z)-4,8,8,'#f7621a');
}
function hud(){
 const id=sim.phaseId,on=i=>!$('p'+i).hidden,busy=sim.rare?.i;
 text('clock',timeText(sim.time));text('heat',sim.heat);text('cast',fmt(sim.tonnage)+' t');text('ticker','Heat '+sim.heat+', '+says[id]);
 if(on(0))LW.sky({min:sim.time*60,air:sim.weather==='Industrial Fog'?'Smoke hangs low':AIR.snow.value>.3?'Snow on the ground':wetness>.3?'Wet ground':'Dry ground',from:sim.wind.dir,kt:sim.wind.speed});
 const w=weathers.indexOf(sim.weather);if($('weather').selectedIndex!==w)$('weather').selectedIndex=w;const s=seasons.indexOf(sim.season);if($('season').selectedIndex!==s)$('season').selectedIndex=s;
 check('evolve',sim.weatherAuto);check('clockrun',sim.dayRuns);
 if(on(1))LW.event(sim.rare&&events[busy],sim.rare?.left);
 if(on(2)){const k=steps.findIndex(x=>x[1].includes(id));[...$('steps').children].forEach((e,i)=>{e.dataset.now=i===k;e.dataset.done=i<k});text('stepNow',(says[id][0].toUpperCase()+says[id].slice(1))+'. '+({ready:'The furnace holds '+fmt(sim.temp)+'°C.',pour:'Bay '+(sim.bay+1)+' is filling.',travel:'Bay '+(sim.bay+1)+' is next.'}[id]||(sim.operatorHold>.2?'Lifts are on hold.':'Steel at '+fmt(sim.temp)+'°C.')));$('schedule').replaceChildren(...sim.schedule.map(x=>row('Heat '+x.heat+', '+x.alloy.toLowerCase(),'Bay '+(x.bay+1))))}
 if(on(3)){document.querySelectorAll('[data-bay]').forEach((e,i)=>{const b=sim.bays[i],f=clamp((b.temp-23)/1500);e.setAttribute('aria-pressed',(sim.requestedBay??sim.bay)===i);e.children[1].textContent=({Available:'Free',Booked:'Booked',Pouring:'Pouring',Poured:'Full',Cooling:'Cooling'}[b.phase]||b.phase)+', '+fmt(b.temp)+'°C';e.children[2].style.setProperty('--f',f.toFixed(3));e.children[2].dataset.hot=f>.62?3:f>.3?2:f>.06?1:0});check('hold',sim.operatorHold>.15);const c=sim.cadence>20?0:sim.cadence>8?1:2;if($('cadence').selectedIndex!==c)$('cadence').selectedIndex=c;const g=sim.crane;$('crane').replaceChildren(row('Swing',(Math.hypot(g.sx,g.sz)*180/Math.PI).toFixed(1)+'°'),row('Hook height',g.y.toFixed(1)+' m'),row('Load',g.loaded?'Full ladle':'Empty'))}
 if(on(4)){drawMap();$('stock').replaceChildren(row('Crossing',sim.gates>.25?'Closed for the train':'Open'),row('Scrap',fmt(sim.inventory.scrap)+' t'),row('Coke',fmt(sim.inventory.coke)+' t'),row('Coils ready',fmt(sim.inventory.coil)))}
 if(on(5)){const [key]=units[$('unit').selectedIndex],u=sim.units.find(x=>x.id===key),v=sim.road.find(x=>x.id===key),c=sim.crane,rail=/Torpedo|Shunter/.test(key),low=s=>s[0]+s.slice(1).toLowerCase();
  $('inspect').replaceChildren(row('Doing',low(u?.phase||'On its round')),row('Speed',(v?Math.abs(v.v)*3.6:rail?Math.abs(sim.train.speed)*3.6:key==='Gantry 1'?Math.hypot(c.vx,c.vz)*3.6:0).toFixed(1)+' km/h'),row('Load',v?(v.loaded?'Loaded':'Empty'):key==='Gantry 1'?(c.loaded?'Full ladle':'Empty'):rail?'Hot metal':'None'),row('Fuel',v?fmt(v.fuel)+'%':'Electric'),row('Works name',key))}
 if(on(8))$('totals').replaceChildren(row('Heats finished',sim.metrics.cycles),row('Steel cast',fmt(sim.tonnage)+' t'),row('Train trips',sim.metrics.railPasses),row('Slag tipped',sim.metrics.slagTips+' times'),row('Coils loaded',sim.metrics.coilLoads),row('Day',sim.day+', '+sim.shift.toLowerCase()+' shift'));
}
function call(e){
 const [who,what]=split(e.text);calls.push({who,what,at:timeText(sim.time),channel:e.channel});if(calls.length>24)calls.shift();messageAt=clockT;
 const k=$('channel').selectedIndex,names=[null,'Gantry Floor','Hot-Metal Rail','Tap House','Safety / Quench'];
 const line=at=>LW.call(who,what,at&&timeText(sim.time));
 if(!k||e.channel===names[k]){$('feed').prepend(line(true));while($('feed').children.length>14)$('feed').lastChild.remove();$('caption').replaceChildren(...line().childNodes)}
 $('history').prepend(line(true));while($('history').children.length>14)$('history').lastChild.remove();
}
function director(){if(!cinema||!cuts||reduced||interactionTime>clockT||clockT<nextShot)return;const want=sim.pour>.06?[5,2][sim.heat%2]:sim.phaseId==='tap'?1:sim.steam>.5?0:sim.gates>.55?7:['hoist','travel'].includes(sim.phaseId)?4:sim.phaseId==='roll'?8:[0,8][Math.floor(clockT/9)%2];if(want!==shownCam)setCam(want,false);nextShot=clockT+9}
function frame(at){
 requestAnimationFrame(frame);if(document.hidden)return;
 const real=clamp((at-prev)/1000,0,.1);prev=at;const run=paused?0:real;clockT+=real;
 if(!paused){accum+=real*speed;let n=0;while(accum>=fixed&&n++<42){sim.step(fixed);accum-=fixed}worldT+=reduced?0:real*Math.min(speed,3)}
 for(const e of sim.drain()){call(e);audio.playEvent(e)}
 if(nextHud<0||clockT>=nextHud){hud();nextHud=clockT+.24}
 if(clockT>nextSave){save();nextSave=clockT+20}
 $('caption').hidden=!subs||clockT-messageAt>8.5;
 director();audio.setFreePosition(cameraPos.x,cameraPos.z);audio.update(sim,real);yard.update(sim,reduced?0:run);
 draw(sim,worldT,first?0:run,real);first=false;
}
let worldT=40,first=true;
sync();setCam(0);resize();hud();
// The whole island on the home page, and your own view back when you step inside
LW.home({kept:[()=>0,()=>{}],view:[()=>({raw,shownCam,camChoice,orbit,pitch,scale,roam:[...roam],free:{...free}}),v=>{({raw,shownCam,camChoice,orbit,pitch,scale,roam}=v);Object.assign(free,v.free)}],
 front(){raw=false;shownCam=camChoice=0;orbit=.775;pitch=.62;scale=1;roam=[0,0]},after(){cameraReady=false;resize()}});
$('loading').hidden=true;requestAnimationFrame(frame);
