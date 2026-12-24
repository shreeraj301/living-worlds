// Crosswind • attach land to terrain and birds to scene after the host's bake().
export function createSurroundings({ T, scene, mat, lit }) {
  const land=new T.Group(), birds=new T.Group(), cube=new T.BoxGeometry();
  land.name='Millwater valley'; birds.name='Airfield birds';
  const {sin,cos,PI,atan2,abs,min,max,sqrt,hypot,floor}=Math, tau=2*PI;
  const sat=x=>max(0,min(1,x)), ease=x=>(x=sat(x),x*x*(3-2*x)), mix=(a,b,k)=>a+(b-a)*k;
  let seed=27919;
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647, pick=a=>a[floor(rnd()*a.length)];
  const p=new T.Object3D(), root=new T.Object3D(), color=new T.Color(), frost=new T.Color(0xe2edf1);
  const batches=[];
  function batch(parent,material,n,name) {
    const b=new T.InstancedMesh(cube,material,n);
    b.name=name; b.count=0; b.frustumCulled=false; b.receiveShadow=material===mat;
    parent.add(b); batches.push(b); return b;
  }
  const stone=0x99948a,cream=0xe7d4af,wood=0x805740,slate=0x465267,clay=0xa55c42,
    dark=0x293746,glass=0x41617a,creamLight=0xffe697,water=0x428fa8,straw=0xbab668,grass=0x799564;
  const solid=[], leaves=[], ice=[], lamps=[], changing=[], smoke=[];
  // y is the top surface. Records are compiled to instance buffers once.
  function box(x,y,z,w,h,d,c,a=0,snow=0,set=solid,tilt=0){
    const r={x,y:y-h/2,z,w,h,d,c,a,snow,tilt};
    set.push(r);return r;
  }
  function line(x,z,u,v,w,y,h,c,snow=0){
    return box((x+u)/2,y,(z+v)/2,hypot(u-x,v-z)+.08,h,w,c,-atan2(v-z,u-x),snow);
  }
  function path(nodes,w,y,c,h=.67){
    for(let i=2;i<nodes.length;i+=2)line(nodes[i-2],nodes[i-1],nodes[i],nodes[i+1],w,y+.075*(i%4===0),h,c,.38);
  }
  const road=x=>-89+15*sin(x/65);
  const stream=[-900,-312,-370,-232,-295,-190,-227,-189,-173,-148,-130,-135,-92,-142,-39,-113,4,-109,43,-119,70,-104,89,-75,106,-57,132,-44,140,-19,147,6,164,32,191,55,199,81,182,111,184,139,229,167,238,203,220,257,268,330,303,455,330,910];
  function dry(x,z,gap=0){
    if(((x-143)/(36+gap))**2+(z/(43+gap))**2<1)return false;
    for(let j=2;j<stream.length;j+=2){
      let a=stream[j-2],b=stream[j-1],u=stream[j]-a,v=stream[j+1]-b;
      let f=sat(((x-a)*u+(z-b)*v)/(u*u+v*v));
      if((x-a-u*f)**2+(z-b-v*f)**2<(11+gap)**2)return false;
    }
    return true;
  }
  // A continuous floodplain, broken into irregular parcels by warped nearest centres.
  box(0,-11.48,0,2600,18,2600,0x758757,0,1);
  const sites=[];
  for(let j=-5;j<=5;j++)for(let k=-5;k<=5;k++){
    let x=j*77+rnd()*47-23,z=k*69+rnd()*43-20;
    sites.push([x,z,pick([0x849763,0x849765,0x7b915f,0x70895d,0x949f67,0xa99e6d,0x988c68,0x789565,0x9d9a6b])]);
  }
  function parcel(x,z){
    x+=sin(z*.043)*7+9*cos(x*.026+z*.021);z+=sin(x*.04)*5;
    let m=1e7,r;
    for(const a of sites){let d=(a[0]-x)**2+1.21*(a[1]-z)**2;if(d<m){m=d;r=a}}
    return r;
  }
  for(let z=-394;z<=398;z+=8){
    let a=-400,b=parcel(a,z);
    for(let x=-396;x<=400;x+=4){
      const q=parcel(x,z);
      if(q===b&&x!==400)continue;
      if(!(z>-53&&z<53&&a>-99&&x<99)){
        box((x+a)/2,-11.34,z,x-a,1,8,b[2],0,1);
        if(abs(x)<290&&abs(z)<255&&dry(x,z,4)&&abs(z-road(x))>11&&abs(z-31)>18&&
          !(abs(x)<117&&abs(z)<66||x>97&&x<226&&z<-55&&z>-177||x>-186&&x<132&&z>56&&z<167||abs(z+166)<8||abs(x+161)<12||x<-100&&x>-145&&z<0))
          box(x,-9.4+rnd(),z,2+rnd()*2,3.5,8.2,0x476338,rnd()*.21,.7);
      }
      b=q;a=x;
    }
  }
  // Ragged stepped ridges. Keep open notches at both runway ends.
  for(let layer=0;layer<3;layer++)for(let i=0;i<49;i++){
    const a=(i+.31*layer)*tau/49,r=373+layer*143+35*sin(5*a)+32*rnd(),x=r*cos(a),z=r*sin(a),
      h=(19+layer*18+36*rnd()+14*cos(8*a))*sat(abs(z-31)/126+layer*.6);
    if(h<8)continue;
    for(let j=0;j<7;j++)box(x+j*3,-11+h*(j+1)/7,z+j*2,134-j*18,h/7+3,107-j*15,
      layer===0?(j===3?0x709484:0x50756a):layer===1?0x72899a:0x99b1ba,a,.58);
  }
  function tree(x,z,type=0,n=1,y=-11.3){
    let h=min(n*(type===1?12:type===2?10:7.6),abs(x)<152&&z>-72&&z<112?10.87:30),w=n*(type===1?3.1:5.7),a=rnd()*.45;
    const pine=type===2;
    box(x,y+h*.71,z,1.26*n,h*.74,1.25*n,wood,a,.15);
    box(x+.74*n,y+.16,z-.45*n,w*.97,.65,w*.8,0x596b47,a,.62);
    if(pine){
      for(let j=0;j<3;j++)box(x,y+h*(.58+.21*j),z,w*(1-.29*j),h*.35,w*(1-.29*j),j===2?0x47775a:0x2c5849,a,.84);
    }else{
      let c=type===3?0x659241:pick([0x47743d,0x56814a,0x3d703e,0x719344,0x638344]);
      box(x+.64*n,y+h*.73,z,1*n,h*.32,1*n,wood,a,.25,solid,.7);
      box(x,y+h*.86,z,w,h*.51,w*.86,c,a,.6,leaves);
      box(x-.49*n,y+h,z+.38*n,w*.72,h*.36,w*.68,type===3?[0xffc6bf,0x84a54a,0xbb7f37,wood]:[c+0x101409,c+0x121203,pick([0xc07d33,0xb35e39,0xb9a14c]),wood],a,.7,leaves);
      if(type!==1){
        const sign=sin(x*z)>0?1:-1;
        box(x+sign*w*.37,y+h*.76,z+w*.29,w*.6,h*.31,w*.54,
          type===3?[0xf9a8a1,0x709845,0xa58034,wood]:[c,c+0x0b0b03,0x9f643a,wood],a+.12,.74,leaves);
      }
    }
  }
  // Stream terraces overlap in depth. Narrow glints follow the current.
  for(let j=2;j<stream.length;j+=2){
    let x=stream[j-2],z=stream[j-1],u=stream[j],v=stream[j+1],a=atan2(v-z,u-x),len=hypot(u-x,v-z);
    for(let k=0;k<3;k++){
      const pad= k===0?24:k===1?20:15;
      box((x+u)/2,-10.99+k*.15+(j%4?0:.075),(z+v)/2,len+pad*.48,.9,pad,k===0?0x90935f:k===1?0x569f9f:water,-a,k?0:.85);
    }
    if(abs(x)>370||z>350)continue;
    for(let m=0;m<len;m+=4+rnd()*6){
      const f=m/len,b=mix(x,u,f),d=mix(z,v,f),s=rnd()>.5?1:-1;
      let xx=b-s*10*sin(a),zz=d+s*10*cos(a);
      if(xx>108&&xx<177&&abs(zz)<43||abs(zz-road(xx))<9||abs(zz+166)<6||abs(zz-31)<13)continue;
      if(rnd()<.28&&!(xx>95&&xx<172&&zz>-49))tree(xx-s*5*sin(a),zz+s*5*cos(a),1,.67+rnd()*.42);
      else box(xx,-10.16+rnd()*.76,zz,1.4+rnd()*3,2,2,pick([0xb4ae90,0x627e46,0x68874c]),-a,.83);
    }
  }
  for(let i=-10;i<=10;i++){
    let z=i*4,w=69*sqrt(1-(i/10.6)**2),x=143+3*sin(i*.5);
    box(x,-10.59,z,w,.88,4,0x539d9d);
    box(x,-10.51,z,w-8,.9,4,0x3988a4);
    for(let s of [-1,1]){
      let b=x+s*w/2;
      box(b-s*1.5,-10.31,z,3+rnd()*6,.71,4,0xc5e3e4,0,0,ice);
      if(abs(z-31)<12||z<-30||z>12&&s>0||s===1&&abs(z+9)<7)continue;
      if(rnd()<.7)box(b,-9.69,z,3.1,1.7,2.8,0xb6b294,.45,.7);
      for(let k=0;k<3;k++)box(b+rnd()*3-1,-9+rnd(),z+k-1,.7,3,.74,pick([0x688337,0x98a44c,0xb29950]),.13,.5);
    }
  }
  // Jetty, mooring posts, skiff and fishing pole.
  for(let i=0;i<14;i++)box(165+i*1.26,-9.65,-9,1.19,1.2,5, i%3?0x9e744a:0xb48b60,0,.8);
  for(let x of [165,171,177])for(let s of [-1,1])box(x,-8.88,-9+s*2.42,.85,3,.85,wood,0,.85);
  box(168,-9.85,-4,8,1,3.2,0x733d31);box(168,-9.43,-4,6.5,.6,2.7,cream);
  box(168,-9.31,-4,5,.7,1.7,wood);box(168,-9.2,-4,1,.7,2,cream);
  box(163,-7.25,-10,6,.62,.64,wood,0,0,solid,-.68);
  // Shelf follows the rounded island. Expose the south and east cuts.
  for(let i=0;i<23;i++){
    let x=-88+8*i,len=min(-road(x)-65,12+5*sin(i*.6)+rnd()*3);
    for(let j=0;j<4;j++)box(x,-8.9+j*2.39+rnd()*.51,-57-len*(4-j)/8,8,12,len*(4-j)/4+1,
      [0x536b40,0x698840,0x799749,0x84a745][j],0,.88);
    if(i%3!==1)box(x,-4.2+rnd()*2,-59-len*.6,4+rnd()*3,4.7,3,i%2?0x587a39:stone,.2,.74);
  }
  for(let i=0;i<14;i++){
    let z=47-8*i,x=-100+max(0,abs(z)-43)*.53;
    if(z<-4&&z>-29)continue;
    for(let j=0;j<4;j++){
      let len=(4-j)*(z<-29?2.4:4.3)+rnd()*2;
      box(x-len/2,-8.6+j*2.27+rnd()*.42,z,len+3,12,8,[0x6d764e,0x637c40,0x768e47,0x84a44a][j],0,.82);
    }
    box(x-8,-2-rnd()*2,z,3+rnd()*4,5.5,3.4,i%3?0x4a7438:stone,.32,.8);
  }
  // The host shuttle travels (-99,-7) to (-133,-72).
  for(let j=0;j<35;j++){
    const f=(j+.5)/35;
    box(-99-34*f,.05-10.3*f,-7-65*f,2.19,11,10,0x626b76, -atan2(65,34));
  }
  path([-133,-72,-143,-85,-143,road(-143)],9,-10.72,slate);
  for(let i=0;i<120;i++){
    const x=-360+i*6,z=road(x),a=-atan2(15*cos(x/65),65);
    box(x,-10.79+.08*(i%2),z,6.39,.86,10.7,0x59616a,a,.19);
    box(x,-10.61,z,2.8,.65,.64,0xd8ceaa,a,.6);
  }
  for(let s of [-1,1]){
    box(89,-9.37,road(89)+s*5.7,33,2.7,1.23,stone,-.046,.8);
    for(let x of [74,81,97,104])box(x,-8.76,road(x)+s*5.7,2.14,4,2.13,0xb1aa98,0,.74);
  }
  // Mill village. Lanes meet at the stone square under the clock.
  const lane=0xa59a7b;
  path([115,road(115),119,-108,154,-116,204,-110,218,road(218)],5,-10.89,lane);
  path([155,road(155),154,-117,151,-143,128,-154,128,-195,155,-214],5,-10.93,lane);
  path([151,-143,190,-139,204,-110],4,-10.83,lane);
  box(155,-10.64,-116,22,.84,20,0xb9aa8d,.1,.74);
  tree(160,-119,0,1.46,-10.62);
  function lamp(x,z){
    box(x,-5,z,.63,6.5,.63,slate);
    box(x,-4.13,z,1.56,.95,1.56,slate,0,.67);
    box(x,-4.96,z,1.22,1.48,1.22,creamLight,0,0,lamps);
  }
  for(let i=0;i<6;i++)lamp(116+i*18,road(116+i*18)-7.2);
  lamp(150,-121);lamp(132,-163);
  function house(x,z,w,d,h,a,roof,kind,wall=cream){
    const b=-11.1,c=cos(a),s=sin(a);
    function part(u,y,v,W,H,D,C,sn=0,set=solid){
      return box(x+c*u+s*v,b+y,z-s*u+c*v,W,H,D,C,a,sn,set);
    }
    part(0,.06,0,w+4,.6,d+4,0x6d834e,.86);
    part(0,h,0,w,h+.32,d,wall,.4);
    part(0,1,0,w+.42,1.15,d+.42,stone,.55);
    let levels=kind===2?5:4;
    for(let k=0;k<levels;k++)part(0,h+.92+k*1.05,0,w+1.6-(kind===1?k*1.8:0),1.17,(d+1.8)*(1-k/levels),roof,.98);
    if(kind===3||kind===5){
      part(-w*.33,h*.69,d*.45,w*.45,h*.76,d*.54,wall);
      part(-w*.33,h*.69+.86,d*.45,w*.5,1,d*.65,roof,1);
    }
    part(w*.29,h+4.93,-1,1.9,5,1.85,0x926954,.7);
    if(kind===5)smoke.push([x+c*w*.29-s,b+h+4.93,z-s*w*.29-c]);
    part(0,3.34,d/2,2.13,3.43,.68,pick([wood,wood,0x41787b,0x435e66]));
    for(let side of [-1,1])for(let j=0;j<(h>6?2:1);j++){
      let y=3.69+3*j;
      for(let face of [-1,1]){
        if((kind===3||kind===5)&&side<0&&face===1&&!j)continue;
        part(side*w*.29,y,face*d*.5,1.91,1.93,.67,glass);
        part(side*w*.29,y-.16,face*(d*.5+.15),1.31,1.47,.65,0xffce77,0,lamps);
      }
    }
    if(kind===4)for(let j=-3;j<=3;j++)part(j*1.59,4.24,d*.5+1.38,1.59,.77,3.21,j%2?cream:0x3b8a87,.9);
    else part(0,1.1,-d*.5-2.6,w+3,1.38,.94,stone,.88);
    if(kind===2)part(-w*.39,h+2.9,1.4,2,2,2.5,slate,.88);
  }
  for(const row of [
    [109,-96,10,8,5,.34,clay,0],[127,-93,11,9,7,-.21,slate,3],[142,-94,12,9,7,-.1,clay,4],
    [168,-94,11,9,5,.16,0x82644a,1],[185,-99,12,8,7,-.31,slate,5],
    [206,-95,9,11,5,1.23,clay,0],[116,-123,10,9,7,.23,slate,2],
    [133,-127,12,9,5,.13,clay,3],[176,-124,13,9,7,-.2,clay,4],[194,-120,10,8,5,.53,slate,1],
    [133,-143,9,10,5,1.42,clay,2],[165,-152,12,8,5,.2,slate,0],
    [184,-152,12,8,6,-.2,clay,1],[209,-134,12,9,7,1.27,0x785346,3]
  ])house(...row);
  for(let [x,z] of [[113,-111],[128,-115],[141,-139],[176,-108],[194,-92],[209,-122],[200,-145],[158,-144],[119,-141],[174,-142],[147,-84]])tree(x,z,1,1.1);
  house(154,-133,19,9,8,.07,slate,0,0xc7bf9f);
  box(149,8,-130,7.8,19.4,7.8,0xd9ceb3,0,.54);
  box(149,8.9,-130,9,1,9,slate,0,.9);
  for(let j=0;j<5;j++)box(149,11.21+j*2.2,-130,7.5-j*1.51,2.4,7.5-j*1.51,0x405567,0,.9);
  box(149,22,-130,.68,2.7,.68,0xd3a655);
  for(let s of [-1,1]){
    box(149,6,-130+s*4,3.51,3.51,.68,cream);
    box(149,5.75,-130+s*4.41,.63,1.83,.63,slate);
    box(149+s*4,6,-130,.68,3.51,3.51,cream);
  }
  for(let x of [129,137,166,175]){
    let z=x<150?-106:-108;
    box(x,-9.41,z,4.3,1.71,2.1,x%3?slate:clay,.2,.72);box(x,-8.6,z,2.44,.93,1.9,glass,.2,.75);
  }
  // Rails, station and level crossing
  box(0,-10.57,-166,1650,1.5,7,0x777675,0,.5);
  for(let s of [-1,1])box(0,-10.34,-166+s*1.54,1648,.64,.62,slate);
  for(let j=-104;j<=104;j++)box(3*j,-10.48,-166,1,.71,5,0x635144,0,.67);
  box(128,-10.24,-166,6,1.3,9,wood,0,.7);
  for(let s of [-1,1]){box(128+4*s,-6,-166+5*s,.75,5.5,.73,cream);box(128+4*s,-6,-166+5*s,1.24,1.24,1.24,clay)}
  box(162,-9.4,-174,50,2,8,stone,0,.9);
  house(160,-182,25,10,7,0,0x794d38,4);
  for(let x=144;x<=180;x+=9)box(x,-4,-172,.86,5.6,.86,slate);
  box(162,-3.39,-173,40,.92,6,0x537273,0,.98);
  // The farm access runs under the western approach.
  path([-162,road(-162),-157,-32,-153,24,-159,68,-130,94,-74,96,-34,119,29,138,100,137,164,161],4.7,-10.92,0xb49d71);
  box(-104,-11.06,85,73,.69,31,0x958865,.04,.93);
  house(-120,83,14,11,6,-.16,slate,5);
  house(-89,83,21,14,8,.04,0x594751,0,0xad392e);
  box(-89,-4.5,90,8.1,6.63,.94,cream);
  box(-89,-4.8,90.2,7,6.27,.97,0x804134);
  for(let s of [-1,1])box(-89,-4.65,90.8,8.16,.69,.62,cream,0,0,solid,s*.67);
  for(let x of [-70,-62]){
    box(x,1,81,6.5,12.5,6.5,0x939fa0,0,.5);
    box(x,2.1,81,7,1.3,7,slate,0,.86);box(x,3.5,81,4.8,1.55,4.8,0x758087,0,.8);
    for(let j=1;j<=3;j++)box(x,1-j*3,81,6.8,.7,6.8,0x646d75);
  }
  for(let [x,z] of [[-133,76],[-135,86],[-105,80],[-76,70],[-52,85],[-33,78],[-156,99]])tree(x,z,1,.85);
  function fence(x,z,u,v){
    line(x,z,u,v,.66,-9.6,.63,wood,.8);
    const n=Math.ceil(hypot(x-u,z-v)/6);
    for(let j=0;j<n;j++)box(mix(x,u,j/n),-9.11,mix(z,v,j/n),.86,2.46,.86,wood,0,.85);
  }
  fence(-131,100,-76,100);fence(-131,100,-131,137);fence(-131,137,-76,137);fence(-76,137,-76,100);
  box(-103.5,-10.98,118.5,55,.71,37,0x7e9c55,0,1);
  box(-30,-11.07,143,76,.73,39,[straw,straw,0x987657,0x877558],0,1);
  for(let j=0;j<12;j++)box(-30,-10.95,126+j*3,75,.67,1.36,0xa9a566,0,.97);
  for(let j=0;j<4;j++)for(let i=0;i<8;i++)tree(-21+i*7.8+j,75+j*8,3,.78+.09*sin(i*6+j));
  for(let j=0;j<12;j++)box(76+j*.8,-10.87,91+j*3,54-abs(j-5)*2,.82,2,[0x73904e,0x857597,0xae9558,grass],-.095,1);
  for(let j=0;j<30;j++){
    let x=39+rnd()*75,z=65+rnd()*15;
    box(x,-10.65,z,3+rnd()*2,.86,1.24,0x82994a,.07,.91);
  }
  // Woods have uneven density and taper towards the open fields.
  for(const [cx,cz,r,n] of [[-172,3,38,40],[-200,89,36,48],[-94,177,45,62],[47,175,44,46],[148,130,32,32],[235,77,42,49],[218,-41,32,46],[256,-139,46,55],[72,-155,33,26],[-81,-190,54,75],[-239,-73,42,67],[-28,-85,13,12],[-83,-69,18,22],[43,-68,10,8],[-130,53,12,12],[105,68,13,16],[-46,72,11,13],[-166,150,22,18],[32,-218,55,44],[165,-233,42,38],[-284,12,34,26],[5,210,31,31],[-138,-111,14,12]]){
    for(let i=0;i<n;i++){
      let a=rnd()*tau,f=sqrt(rnd()),x=cx+r*f*cos(a),z=cz+r*f*sin(a);
      if(!dry(x,z,4)||abs(z-31)<19||abs(z-road(x))<10||abs(z+166)<8||abs(x)<106&&abs(z)<64||abs(x+156)<8&&z<82||abs(x+143)<9&&z<0||z>84&&z<110&&x>-157&&x<0||z>113&&z<166&&x>-137&&x<9)continue;
      let size=(f>.84?.71:f>.54?1:1.28)*(abs(x)<150&&abs(z)<110?.78:1);
      tree(x,z,pick([0,0,2,2,1]),size);
    }
  }
  // Windmill on the ridge above the north bank
  for(let j=0;j<6;j++)box(-137+j*2,-6+j*4.9,-228+j,98-j*15,5.4,71-j*10,0x61815c,.1,.83);
  for(let j=0;j<4;j++)box(-127,22+j*3,-223,11-j,3.7,11-j,cream,0,.74);
  box(-127,33,-223,10,2.2,10,clay,0,1);box(-127,35,-223,6,2.2,6,clay,0,.9);
  // Break up flat pasture with grass flecks, seams and small pools of shade.
  function hedge(x,z,u,v){
    const n=Math.ceil(hypot(u-x,v-z)/3.35),a=-atan2(v-z,u-x);
    for(let k=0;k<n;k++){
      let f=(k+.5)/n,b=mix(x,u,f),d=mix(z,v,f);
      box(b,-9.92+rnd()*.81,d,3.6,2.48,1.57+rnd()*.92,pick([0x4d7344,0x547840,0x648449]),a,.76);
      box(b+.41,-11.17,d-.68,3.54,.65,3.44,0x66784b,a,.9);
    }
  }
  hedge(-68,120,-3,122);hedge(2,122,18,128);
  hedge(-70,125,-70,152);hedge(-152,70,-144,59);hedge(-143,59,-109,66);
  hedge(38,86,99,90);hedge(101,91,111,112);hedge(52,129,97,133);
  hedge(-29,75,-25,100);hedge(-20,105,37,108);
  hedge(-178,-79,-180,-24);hedge(-180,-24,-212,-9);
  hedge(106,-87,103,-112);hedge(119,-82,146,-87);
  hedge(178,-86,204,-92);hedge(110,-132,116,-148);
  hedge(-85,-117,-46,-104);hedge(-41,-101,2,-94);
  for(let j=0;j<11;j++){
    box(-130+sin(j*.11)*3,-11.14,-41+j*4.5,28-j*.97,.66,2.7,j%2?0x7a9252:0x879c5b,.12,.91);
    box(-191-j,-11.13,50+j*4,48-j,.66,2.51,0xa8a064,.23,.95);
  }
  for(let i=0;i<1290;i++){
    let x=rnd()*484-242,z=rnd()*358-179;
    if(!dry(x,z,4)||abs(z-road(x))<7||abs(z+166)<6||abs(x)<110&&abs(z)<61||x<-100&&x>-150&&z<7&&z>-74||
       x>100&&z<-72&&z>-158||x>-137&&x<-52&&z>70&&z<106||x>-72&&x<14&&z>119&&z<165||abs(x+157)<9)continue;
    box(x,-11.19,z,1.2+rnd()*3.4,.69,.73+rnd()*.74,pick([0x74894d,0x89975b,0x728751,0x91a260]),.12,.96);
    if(i%6===1)box(x+.73,-10.62,z+.22,.7,.79,.68,pick([0xb1ad65,0x738848,0x64803f]),0,.91);
  }
  for(let j=2;j<stream.length;j+=2){
    let x=stream[j-2],z=stream[j-1],u=stream[j],v=stream[j+1],a=atan2(v-z,u-x),len=hypot(u-x,v-z);
    if(abs(x)>325||z>299)continue;
    for(let m=3;m<len;m+=4+rnd()*5){
      let f=m/len,b=mix(x,u,f),d=mix(z,v,f),sg=rnd()<.5?1:-1;
      if(abs(d-road(b))<12||abs(d+166)<8||abs(d)<53&&b>106&&b<185)continue;
      box(b-sg*4*sin(a),-10.43,d+sg*4*cos(a),1.83+rnd()*3,.65,.66,0x67a8b1,-a);
      if(abs(d-31)>15&&abs(d+166)>20&&abs(d-road(b))>17)
        box(b-sg*11*sin(a),-9.72+rnd(),d+sg*11*cos(a),2+rnd()*4,2.86,2.65,sg===1?0x5d7b44:0x557955,-a,.88);
    }
  }
  // Stone abutments and stone coping on the road bridge.
  for(let h of [-1,1])for(let j=-3;j<=3;j++){
    box(89+j*4.5,-9.15,road(89+j*4.5)+h*5.76,4.37,.68,1.69,0xbdb5a6,-.045,.92);
    if(abs(j)>1)box(89+j*4.5,-9.76,road(89+j*4.5)+h*6,4.1,2.8,1.86,0x827e75,-.045,.6);
  }
  for(let i=0;i<14;i++){
    const x=-350+i*51,z=road(x);
    if(!dry(x,z-10,4)||abs(x)<133||x>91&&x<220)continue;
    tree(x,z-11,1,1.1);
  }
  for(let j=0;j<28;j++){
    const x=-131+34*j/27,z=-69+62*j/27;
    if(j>21)continue;
    box(x-5,-9.9+9.6*j/27+.7,z+2,.79,1.64,.74,stone,0,.66);
  }
  function compile(rows,material,name){
    const mesh=batch(land,material,rows.length,name);
    for(const r of rows){
      p.position.set(r.x,r.y,r.z);p.scale.set(r.w,r.h,r.d);p.rotation.set(0,r.a,r.tilt,'YZX');p.updateMatrix();
      mesh.setMatrixAt(mesh.count,p.matrix);
      const colors=Array.isArray(r.c)?r.c.map(n=>new T.Color(n)):[new T.Color(r.c)];
      mesh.setColorAt(mesh.count,colors[0]);
      if(r.snow||colors.length>1)changing.push({mesh,i:mesh.count,colors,weight:r.snow});
      mesh.count++;
    }
    return mesh;
  }
  const ground=compile(solid,mat,'Valley'),leaf=compile(leaves,mat,'Canopies'),shore=compile(ice,mat,'Shore ice');
  // Progressive illumination needs only a change to instance count.
  for(let i=lamps.length-1;i>0;i--){let j=floor(rnd()*(i+1)),q=lamps[i];lamps[i]=lamps[j];lamps[j]=q}
  const lights=compile(lamps,lit,'Lamplight'),moving=batch(land,mat,300,'Village life'),
    signals=batch(land,lit,48,'Train lighting'),flock=batch(birds,mat,1750,'Birds');
  const dyn=[moving,signals,flock];
  for(const b of dyn){
    b.setColorAt(0,color);b.instanceMatrix.setUsage(T.DynamicDrawUsage);b.instanceColor.setUsage(T.DynamicDrawUsage);
  }
  function flush(b){b.instanceMatrix.needsUpdate=true;b.instanceColor.needsUpdate=true}
  function pose(x,y,z,a=0,pitch=0,bank=0){
    root.position.set(x,y,z);root.rotation.set(bank,-a,pitch,'YZX');root.updateMatrix();
  }
  let dest=moving;
  function part(x,y,z,w,h,d,c,roll=0,tilt=0,yaw=0,b=dest){
    p.position.set(x,y,z);p.scale.set(w,h,d);p.rotation.set(roll,yaw,tilt,'YZX');p.updateMatrix();
    p.matrix.premultiply(root.matrix);b.setMatrixAt(b.count,p.matrix);b.setColorAt(b.count++,color.set(c));
  }
  let oldClimate=-1,lightTime=-1;
  function landscape(s){
    const t=s.still?0:s.t,season=s.season,snow=floor(24*max(s.snow,season===3?.54:0)),key=season*32+snow;
    if(key!==oldClimate){
      oldClimate=key;shore.visible=season===3||snow>17;leaf.visible=season!==3;
      for(let i=0;i<changing.length;i++){
        const r=changing[i];color.copy(r.colors[season]||r.colors[0]);
        if(season===2&&r.weight===1&&color.g>color.r*1.13)color.b=max(color.b,color.g*.71);
        color.lerp(frost,r.weight*snow/24);
        r.mesh.setColorAt(r.i,color);
      }
      ground.instanceColor.needsUpdate=leaf.instanceColor.needsUpdate=true;
    }
    const night=s.dark+s.dusk*.64;
    if(night<.18)lightTime=-1;
    else if(lightTime<0||lightTime>t)lightTime=t;
    lights.count=floor(lamps.length*(night<.18?0:s.dark>.56||s.still?1:.08+.92*sat((t-lightTime)/60)));
    dest=moving;moving.count=signals.count=0;
    let u=(t+46)%104,tx=u*15-740;
    if(tx<800){
      for(let j=0;j<2;j++){
        pose(tx-j*24,-10.32,-166);
        part(0,.7,0,20,1.4,4.2,dark);
        part(0,2.56,0,23,2.35,5,0x277779);
        part(0,4.16,0,23,2.2,4.97,cream);
        part(0,5.46,0,22.56,.8,5.12,slate);
        for(let k=-4;k<=4;k++)part(k*2.42,4.16,0,1.76,1.51,5.1,night>.21?0xffd88d:glass,0,0,0,night>.21?signals:moving);
        part(11.5,4.1,0,.65,1.51,4,glass);
        for(let h=-1;h<=1;h+=2)part(j?-11.51:11.51,2,h*1.7,.64,.76,.76,j?0xf45836:creamLight,0,0,0,signals);
      }
    }
    if(abs(tx-142)<84)partSignal();
    pose(-127,29,-217.1);
    for(let i=0;i<4;i++){
      let a=t*(.21+min(.25,hypot(s.wx,s.wz)*.023))+i*PI/2;
      part(cos(a)*6,sin(a)*6,0,12,1,1,wood,0,a);
      part(cos(a)*8-sin(a),sin(a)*8+cos(a),0,7.7,1.85,.87,cream,0,a);
    }
    part(0,0,0,2.23,2.23,2.2,slate);
    if(season!==3){
      let lap=(t+47)%336,j=floor(lap/28),f=(lap%28)/28,side=j%2?-1:1;
      let prog=sat(f/.9),a=ease((f-.9)*10)*PI;
      for(let k=0;k<=j;k++){
        let n=k===j?prog:1;
        if(n>.01){pose(-30+(k%2?1:-1)*34*(1-n),-10.84,126+3*k);part(0,0,0,68*n,.64,2.3,0x79553e)}
      }
      pose(-30+side*(68*prog-34+1.5*sin(a)),-10.51,126+3*j+1.5*(1-cos(a)),side===1?a:PI-a);
      part(0,1.24,0,5,1.64,2.76,0x3e763c);part(-1,2.74,0,2.41,1.84,2.54,glass);
      part(-1,3.83,0,3,.66,3,straw);part(1.8,2.51,.75,.62,2.6,.62,dark);
      part(-3,.29,0,1.44,.86,3.1,wood);
      for(let k=-1;k<=1;k+=2){part(-1.5,.95,k*1.42,2.17,2.17,1,dark);part(1.72,.7,k*1.42,1.43,1.43,.72,dark)}
    }
    for(let i=0;i<13;i++){
      let a=t*.34+i*44,b=sin(a*.61);
      pose(-124+i%5*9+2.6*cos(a*.39),-10.99,106+floor(i/5)*10+3*sin(a*.45),i*7+.42*b);
      part(0,1.09,0,2.54,1.63,1.64,0xf1ebd8);part(1.33,1.16+.56*b,0,1,1.02,.98,dark,0,b*.53);
      for(let k=-1;k<=1;k+=2)part(.78*k,.4,0,.66,.86,1.28,slate);
    }
    if(night<.7&&!s.rain){
      let a=t*.12,z=23+38*cos(a);
      pose(-153-(z<24?(24-z)*4/56:(z-24)*6/44)+1.23*sin(a),-10.89,z,atan2(-38*sin(a),1.23*cos(a)+(z<24?-2.71:5.18)*sin(a)));
      for(let k=-1;k<=1;k+=2)part(.97*k,.67,0,1.21,1.24,.67,dark);
      part(0,1.23,0,1.82,.65,.7,straw);part(0,2,0,.86,1.5,.86,clay,0,-.28);part(.37,3.1,0,.86,.86,.86,cream);
    }
    for(let i=0;i<smoke.length;i++){
      let q=smoke[i];pose(q[0],q[1],q[2]);
      for(let j=0;j<5;j++){
        let f=(t*.124+j*.2+i*.13)%1,w=.81+1.44*sin(f*PI);
        part(f*f*s.wx+sin(f*7),1+f*10,f*f*s.wz,w,w,w,0xbfc3b9);
      }
    }
    pose(-110,-11,90);
    part(0,2.84,0,12,.62,.62,wood);
    for(let k=-1;k<=1;k+=2)part(6*k,1.5,0,.64,3,.68,wood);
    for(let j=-2;j<=2;j++){
      let a=.49*Math.tanh(s.wz*.3)+.28*sin(3*t+j);
      part(j*2,2-.18*cos(a),-sin(a),1.57,1.97,.61,j%2?cream:0x7399aa,a,0,.17*sin(t+j));
    }
    if(s.dayT>21300&&s.dayT<39500&&season!==3&&hypot(s.wx,s.wz)<5&&!s.rain&&s.fog<.24&&s.dark<.35){
      pose(-102+(t%420)*.52,46+4*sin(t*.11),-130+6*sin(t*.04));
      part(0,0,0,3.3,2.67,3.3,wood);part(0,2.6,0,1.2,3.1,1.2,slate);
      for(let i=0;i<7;i++){
        let w=15-abs(i-4)*2.54;
        part(0,5+2.47*i,0,w,2.52,w,i===2||i===5?cream:0xd0853f);
      }
    }
    if(season!==3)for(let k=0;k<27;k++){
      let f=(t*.19+k*.38)%1;
      pose(143+sin(k*27)*22+f*2,-10.41,cos(k*7.65)*24);
      part(0,-.31,0,.73+2.92*sin(PI*f),.64,.64,0x74b9c2);
    }
    flush(moving);flush(signals);
  }
  function partSignal(){
    pose(128,-5.67,-166);
    part(4,0,5,1,1,1,0xff4d28,0,0,0,signals);
    part(-4,0,-5,1,1,1,0xff4d28,0,0,0,signals);
  }
// Body coordinates: +X rostral, +Y dorsal, +Z starboard. Ranges below are
  // model units. The span is optically exaggerated for the 800 px colour pass.
  const all=[], profiles=[
    // span, mass scale, cruise airspeed, wingbeat Hz, glide ratio, aspect
    [6.6,.75,17,4.65,9,7.6], [8.5,1.16,12,2.14,14,9.2],
    [12.3,1.38,10.2,1.42,15,6.1], [7.6,1.52,13,2.65,10,7.4], [3,1,0,0,1,1]
  ];
  const clip=(x,a,b)=>max(a,min(b,x)), wrap=a=>atan2(sin(a),cos(a));
  birds.userData.flock=all;
  function addBird(k,i){
    const spec=profiles[k],phase=rnd()*tau;
    all.push({kind:k,i,span:spec[0],mass:spec[1],cruise:spec[2],hz:spec[3]*(.92+.16*rnd()),
      glide:spec[4],aspect:spec[5],phase,beat:phase,seed:rnd(),sweep:0,stroke:0,
      x:0,y:0,z:0,vx:0,vy:0,vz:0,a:0,pitch:0,bank:0,visible:false,
      flaring:0,blend:1,work:0,thermal:0,dive:0,freq:0,lift:0,drag:0,
      hx:0,hy:0,hz0:0,perchAngle:0,alarm:-100,until:-1,other:false,away:0,
      path:i*(k===1?tau/5:i>=6?PI/2:PI/3)+.4,tx:0,ty:0,tz:0,px:0,py:0,pz:0,
      lastX:0,lastZ:0,stage:0,wetSince:-1,clearSince:-1,strikeX:0,strikeY:0,strikeZ:0});
  }
  // House rule: at most four birds in view, one or two kinds that belong here, never a flock.
  // Two swallows and a kite by day, an owl by night. Three gulls come only for the birds-on-strip event.
  addBird(0,0);addBird(0,1);
  for(let i=0;i<3;i++)addBird(1,i);
  addBird(2,0);
  addBird(4,0);

  // Batch a complete skeleton in local coordinates. Each oriented box joins
  // two actual joints. Rotate the chord about the bone to set feather incidence.
  // Matrix scratch is shared by every bone.
  const local=new T.Matrix4(),world=new T.Matrix4(),ink=0x1c2c44,ivory=0xfffbe1,pearl=0xe2edf2;
  // Reuse the host colour conversion for every possible channel value.
  const channel=new Float32Array(256);
  for(let i=0;i<256;i++)channel[i]=color.set(i*65793).r;
  function writeVane(tint){
    const j=flock.count++;
    flock.setMatrixAt(j,world);
    const rgb=flock.instanceColor.array;
    rgb[j*3]=channel[tint>>16];rgb[j*3+1]=channel[(tint>>8)&255];rgb[j*3+2]=channel[tint&255];
  }
  flock.setColorAt(0,color);
  function segment(x,y,z,X,Y,Z,chord,thick,tint,twist=0){
    let u=X-x,v=Y-y,w=Z-z,len=sqrt(u*u+v*v+w*w)||.001;
    u/=len;v/=len;w/=len;
    const m=sqrt(v*v+w*w)||.001,ny=w/m,nz=-v/m;
    const c=cos(twist),s=sin(twist),a=m,b=nz*u,d=-ny*u;
    const L=len+.095;
    local.set((a*c)*chord,-a*s*thick,u*L,(x+X)*.5,
      (b*c+ny*s)*chord,(ny*c-b*s)*thick,v*L,(y+Y)*.5,
      (d*c+nz*s)*chord,(nz*c-d*s)*thick,w*L,(z+Z)*.5, 0,0,0,1);
    world.multiplyMatrices(root.matrix,local);
    writeVane(tint);
  }
  function block(x,y,z,w,h,d,tint,tilt=0,yaw=0,roll=0){
    if(tilt||yaw||roll){part(x,y,z,w,h,d,tint,roll,tilt,yaw);return}
    local.set(w,0,0,x,0,h,0,y,0,0,d,z,0,0,0,1);
    world.multiplyMatrices(root.matrix,local);
    writeVane(tint);
  }
  // The humerus draws back. The radius and ulna lead forward to the wrist.
  // During recovery the manus folds in and the tips follow the wrist late.
  function wing(b,h,open,up,beat,power,flare){
    const k=b.kind,sw=k===0,g=k===1,r=k===2;
    const R=b.span*.5,fold=1-open,tipFlex=sin(beat-.98),load=cos(beat);
    const sail=r?.115:g?.205:sw?.08:.045;
    const arm=sail+power*(.86*sin(beat)+.075)+.28*flare+.08*h*b.bank;
    const fore=arm+.11+power*(-.27*load+.13*up)-.35*fold;
    const tip=(g?-.31:sw?-.16:r?.02:-.11)+.12*flare+power*(.87*tipFlex-.24*up)-.2*h*b.bank;
    const span=R*(1-.49*fold),base=.065*R;
    let ex=-R*(.02+.078*up+.15*fold),ey=.13+span*.229*sin(arm),ez=base+span*.229*cos(arm);
    let wx=R*((sw?.131:g?.11:r?.057:.068)-.16*up-.4*fold-.11*b.dive);
    let wy=ey+span*.287*sin(fore),wz=ez+span*.287*cos(fore)*(1-.19*up);
    let length=span*.438*(1-.27*up),sweep=sw?.51:g?.34:r?.135:.24;
    let tx=wx-R*(sweep+.14*up+.15*b.dive+.13*fold-.09*flare);
    let ty=wy+length*sin(tip),tz=wz+length*cos(tip);
    const mantle=sw?0x255583:g?0xc6d6de:r?0xb76230:0x907c66;
    const trailing=sw?0x173a69:g?0x95aabe:r?0x653633:0x665552;
    const light=sw?0x5296ba:g?0xfffdf2:r?0xe5994b:0xb6ab94;
    const terminal=sw?0x152b50:g?0x26354e:r?0x42282a:0x373741;
    const C=R*(sw?.26:g?.28:r?.337:.32),q=h*(.08+flare*.32+power*(.13*load-.28*up));
    segment(.12,.105,h*base,ex,ey,h*ez,C*1.14,.24,mantle,q);
    segment(ex,ey,h*ez,wx,wy,h*wz,C,.216,mantle,q);
    // Alternating vanes make a scalloped trailing edge. Pale coverts follow the wrist.
    for(let j=0;j<3;j++){
      let f=j/3,F=(j+1)/3;
      let x1=mix(ex,wx,f)-C*(.48+.08*sin(j)),y1=mix(ey,wy,f)-.045;
      let x2=mix(ex,wx,F)-C*(.48+.08*sin(j+1)),y2=mix(ey,wy,F)-.045;
      segment(x1,y1,h*mix(ez,wz,f),x2,y2,h*mix(ez,wz,F),C*(sw?.36:.58),.16,j===1&&r?0x914733:trailing,q);
    }
    segment(ex+C*.27,ey+.045,h*ez,wx+C*.26,wy+.052,h*wz,C*.39,.205,light,q);
    // The primary group tapers to sickles on swallows, black tips on gulls
    // and slotted fingers on the kite. Inner feathers open under braking.
    const mx=mix(wx,tx,.57),my=mix(wy,ty,.57),mz=mix(wz,tz,.57);
    segment(wx,wy,h*wz,mx,my,h*mz,C*(sw?.73:g?.79:.94),.195,g?pearl:mantle,q*.45);
    if(r){
      segment(wx-.42,wy-.04,h*wz,mx-.58,my-.04,h*mz,C*.62,.18,0xf5c790,q);
      segment(wx-.15,wy+.07,h*wz,mx-.29,my+.07,h*mz,C*.39,.154,0xe6ad73,q*.46);
      segment(wx+.34,wy+.081,h*wz,mx+.32,my+.06,h*mz,C*.194,.146,0x914628,q*.42);
      segment(mx-.22,my-.02,h*(mz-.29),tx-.22,ty-.025,h*(tz-.78),C*.85,.17,0x61332c,q*.62);
      segment(.22,.21,h*base,ex+.13,ey+.12,h*ez,C*.52,.092,0x964424,q);
      for(let j=0;j<3;j++){
        let s=j*.39;
        segment(.63-s,.293,h*(base+.01),ex+.42-s,ey+.137,h*(ez-.14*j),.24,.074,j%2?0xbe5c2a:0xd27d41,q);
      }
      for(let j=0;j<4;j++){
        let f=(j+.7)*.206;
        segment(mix(ex,wx,f)-.41,mix(ey,wy,f)+.121,h*mix(ez,wz,f),
          mix(ex,wx,f+.13)-.52,mix(ey,wy,f+.13)+.118,h*mix(ez,wz,f+.13),
          .58-.06*j,.074,j%2?0xd47a3e:0x884125,q);
      }
      for(let j=0;j<5;j++){
        const f=j/4,spread=1+.28*flare+.14*up;
        const px=mx+.65-f*1.53,py=my-.06,pz=mz-.14*f,
          ix=tx+.71-2.84*f*spread,iy=ty+.18*sin(f*PI)-.22*f,iz=tz-.09+.31*sin(PI*f)-.76*f*f;
        const ax=mix(px,ix,.604),ay=mix(py,iy,.604),az=mix(pz,iz,.604);
        segment(px,py,h*pz,ax,ay,h*az,.56,.181,j%2?0x562f26:terminal,q*.81);
        segment(ax,ay,h*az,ix-.082,iy+.073,h*iz,.323,.134,terminal,q*.81);
      }
    }else{
      const sx=mix(mx,tx,.6),sy=mix(my,ty,.6),sz=mix(mz,tz,.6);
      segment(mx,my,h*mz,sx,sy,h*sz,C*(sw?.52:g?.61:.68),.166,terminal,q*.46);
      segment(sx,sy,h*sz,tx-.08,ty+.035,h*tz,C*(sw?.262:g?.356:.436),.135,terminal,q*.46);
      segment(.08,.13,h*base,ex-C*.32,ey-.026,h*ez,C*.9,.175,mantle,q);
      segment(ex,ey+.118,h*ez,wx-.09,wy+.103,h*wz,C*.22,.091,sw?0x266b98:g?0xdfe7e4:0x6a554b,q);
      if(sw){
        segment(wx-.105,wy-.035,h*wz,mx-.219,my-.06,h*(mz-.02),C*.52,.135,trailing,q);
        segment(.12,.231,h*base,ex+.1,ey+.144,h*ez,.302,.069,0x21416b,q);
      }
      if(!sw){
        segment(wx-C*.39,wy-.026,h*wz,tx-C*.381,ty-.047,h*(tz-.36),C*.41,.15,trailing,q);
        segment(mx-C*.46,my-.04,h*mz,tx-C*.654,ty-.05,h*(tz-.64),C*.25,.15,terminal,q);
        if(g)segment(tx-.07,ty+.01,h*tz,mix(tx,sx,.46)-.029,mix(ty,sy,.46)+.053,h*mix(tz,sz,.46),.216,.119,ivory,q);
        else segment(mx-.41,my+.126,h*mz,sx-.491,sy+.107,h*sz,.15,.055,0x776357,q);
      }
    }
  }
  function drawBird(b,t,still,scale){
    const k=b.kind,sw=k===0,g=k===1,r=k===2,go=k===3,owl=k===4;
    let f=b.blend,rest=1-f,phase=b.beat,flare=b.flaring;
    let preen=still?0:ease((sin(t*.71+b.phase)-.78)*5)*rest;
    let peck=still?0:max(0,sin(t*2.14+b.i))**10*rest*(1-preen);
    let hop=sw&&!still?.37*max(0,1-abs(((t+b.seed*7)%6.4)-1)*5)**.72*rest:0;
    const breathing=still?0:.032*sin(4.1*t+b.phase)*rest;
    const up=max(0,cos(phase))*b.work;
    const flap=.046*sin(phase-.52)*b.work;
    const M=sw?.98:g?1.18:r?1.62:go?1.21:1;
    let opt=mix(1,scale,f);
    pose(b.x,b.y+hop+breathing+flap,b.z,b.a,b.pitch+.16*flare-.28*peck,b.bank);
    // Keep the full body transform for the feather pass.
    root.scale.set(opt,opt,opt);root.updateMatrix();
    if(owl){
      const a=still?.25:.96*Math.tanh(2.3*sin(.54*t));
      block(0,.12,0,1.25,1.76,1.36,0x8d5836);
      block(.43,.18,0,.8,1.37,1.04,0xf2cc8e);
      block(-.73,-.37,0,1.14,.44,.88,wood,.39);
      for(let h=-1;h<=1;h+=2){
        block(-.14,.08,h*.69,.93,1.37,.41,wood,.32);
        block(-.305,-.201,h*.801,.68,.82,.229,0x74422e,.42);
        block(.174,.402,h*.786,.44,.234,.205,0xdba166,.25);
        block(.11,-.692,h*.38,.344,.382,.365,0xc08e58);
        for(let j=0;j<3;j++){
          block(.304,-.866,h*(.21+j*.168),.44,.166,.124,0xebae57,-.14);
          block(.521,-.932,h*(.21+j*.168),.096,.179,.112,ink,-.24);
          block(.846,.496-.389*j,h*(.32-.07*j),.062,.188,.109,0x9a643e,.16);
        }
      }
      block(.807,.21,0,.126,.42,.14,0xbf7b4a);
      pose(b.x,b.y+1.26+breathing,b.z,b.a+a);
      block(0,0,0,1.47,1.26,1.79,wood);
      for(let h=-1;h<=1;h+=2){
        block(.65,0,.4*h,.48,.93,.82,cream);
        block(.812,-.382,h*.324,.29,.328,.526,0xf5d39e);
        block(.936,.378,.43*h,.256,.168,.798,0xe6b578,0,0,h*.212);
        block(1.078,.136,h*.389,.058,.084,.084,ivory);
        block(.88,.065,.43*h,.17,.49,.47,0xffb333);
        block(.991,.066,.43*h,.15,.32,.26,ink);
        block(-.12,.73,h*.71,.54,.503,.31,wood,0,0,h*.47);
      }
      block(.96,-.2,0,.38,.37,.22,0xd08836,-.48);
      block(1.094,-.326,0,.18,.236,.171,ink,-.23);return;
    }
    // A slender keel and two tapering tail roots keep the outline legible
    // head-on. The paired rectrices spread in a bank and fan in the flare.
    const dorsal=sw?0x205183:g?0xe8f1ee:r?0xb85c29:0x897865;
    const belly=sw?ivory:g?0xfffef2:r?0xeaaa60:0xd3cbb9;
    const face=sw?0x19385e:g?0xfffef5:r?0xebd4ad:0x242b36;
    const body=sw?.617:g?.818:r?.99:.879;
    block(.036*M,-.012,0,1.27*M,.51*M,body,belly);
    block(.138*M,-.232*M,0,.89*M,.228*M,body*.821,belly,.026);
    block(-.51*M,-.17*M,0,.44*M,.214*M,body*.812,belly,-.214);
    block(-.09*M,.157*M,0,1.48*M,.39*M,body*.92,dorsal);
    block(-.76*M,.04*M,0,.66*M,.4*M,body*.66,g||go?pearl:dorsal,.06);
    if(sw||r){
      const gap=(sw?.386:.337)+.22*flare+.1*abs(b.bank)-.18*b.dive,run=(sw?1.39:1.85)*(.76+.24*f);
      for(let h=-1;h<=1;h+=2){
        block(-.85*M-run*.43,.09*M+h*b.bank*.085,h*(.125+run*.44*sin(gap)),
          run,.155*M,r?.63:.197,r?0xac532c:0x173252,-.12-.28*flare,h*gap-b.bank*.16);
      }
      if(r){
        for(let h=-1;h<=1;h+=2)block(-2.108,.16,h*.238,1.22,.185,.446,0xd77e36,-.13,h*.231);
        block(-1.15*M,.095,0,1.11,.21,.81,0xd87c37,-.15);
        for(let h=-1;h<=1;h+=2){
          block(-1.44*M,.34+h*b.bank*.085,h*.43,1.23,.086,.16,0xe99246,-.13,h*gap);
          block(-1.72*M,.393+h*b.bank*.085,h*.62,.143,.087,.49,0x6e3428,-.14,h*gap);
        }
      }
      if(sw)block(-1.16,.081,0,.686,.176,.46,0x254069,-.1);
    }else{
      block(-1.12*M,.083,0,.79,.22,body*.83,go?ink:pearl,-.08-.19*flare);
      for(let h=-1;h<=1;h+=2)block(-1.14*M,.098,h*(.27+.18*flare),.69,.17,.36,go?ivory:pearl,-.08-.19*flare,h*(.23+.39*flare));
    }
    // Mantle over the wing roots, narrowing to the rump.
    block(-.152*M,.361*M,0,1.14*M,.136*M,body*.72,dorsal,.041);
    block(.427*M,.354*M,0,.45*M,.152*M,body*.56,r?0xd6824c:dorsal,-.1);
    for(let side=-1;side<=1;side+=2){
      block(-.16*M,.305*M,side*body*.385,1.09*M,.144*M,body*.21,r?0x864121:dorsal,.082,side*.074);
      if(r){
        block(-.18*M,.442*M,side*.172,.91*M,.06,.114,0x934124,.046,side*.095);
        block(.616,.687,side*.193,.673,.058,.161,0xf1b66e,-.061,side*.11);
        block(.929,.443,side*.301,.646,.12,.146,0xdc9647,.019,side*.148);
      }
    }
    const neck=go?1.68:g?.66:r?.66:.32;
    const reach=neck*(1-.53*rest-.66*preen);
    let rise=go?.27:g?.18:.115;
    rise+=rest*(sw?.23:.42)-.48*peck+.16*preen-b.pitch*.39;
    let hx=M*.48+reach,hy=.07+rise,hz=0;
    if(go||g||r){
      block(M*.43+reach*.44,.04+rise*.48,0,reach+.41,go?.365:.47*M,go?.4:.49*M,go?ink:belly,atan2(rise,reach+.16));
    }
    if(f<.72&&!g||!sw&&flare>.33){
      for(let h=-1;h<=1;h+=2){
        block(-.12,-.47,h*.16,.165,.64,.16,sw?wood:0xb98445,-.26+.53*flare);
        block(.005,-.76,h*.16,.44,.14,.23,sw?wood:0xdba143);
      }
    }
    if(f<.14){
      for(let h=-1;h<=1;h+=2){
        block(-.34*M,.14,h*body*.44,1.41*M,.46*M,.33,g?0xa3b7c7:dorsal,.165);
        block(-1.01*M,.02,h*body*.33,.74*M,.235,.29,sw?ink:0x4b607c,.13);
        block(-.39*M,.28,h*body*.53,.7*M,.14,.24,g?pearl:0x528ab1,.15);
      }
    }else{
      const open=ease((f-.09)/.79);
      wing(b,-1,open,up,phase,b.work,flare);wing(b,1,open,up,phase,b.work,flare);
    }
    // Stabilised head. Turn about the base of the neck, independent of roll.
    let look=still?0:.57*Math.tanh(3*sin(t*1.46+b.i))*rest+preen*2.28+.21*b.bank;
    local.makeTranslation(hx-.24,hy,hz);
    root.matrix.multiply(local);
    local.makeRotationY(-look);root.matrix.multiply(local);
    local.makeRotationZ(-b.pitch*.73-.59*peck-.54*preen);root.matrix.multiply(local);
    local.makeRotationX(-b.bank*.79);root.matrix.multiply(local);
    const H=sw?.535:g?.72:r?.865:.65;
    block(.23,.036,0,H,H*.86,H*.9,face);
    block(.27,-H*.3,0,H*.83,H*.38,H*.82,sw?0xdf723e:go?ivory:belly);
    for(let h=-1;h<=1;h+=2){
      if(go)block(.15,-.08,h*.27,.32,.23,.106,ivory);
      if(r||sw||go)block(.23+H*.23,.09,h*H*.451,H*.32,H*.313,.09,r?0xffb52c:0xb4c6c8);
      block(.23+H*.24,.09,h*H*.502,H*.21,H*.213,.104,0x101925);
      if(r){
        block(.27,.23,h*.38,.61,.105,.154,0xffefc6,-.18);
        block(.08,-.032,h*.367,.31,.085,.105,0x8c695a,.29);
      }
      if(sw||go)block(.23+H*.261,.112,h*(H*.502+.057),.052,.052,.026,ivory);
    }
    block(.24+H*.68,-.03,0,sw?.27:go?.49:.52,sw?.12:.205,sw?.15:.24,go?ink:sw?0x402931:0xffaf21,r?-.14:0);
    if(r){
      block(1.082,-.118,0,.214,.24,.23,ink,-.38);
      block(1.085,-.255,0,.115,.14,.16,ink,.22);
      block(.126,.397,0,.63,.122,.586,0xffebc9,-.11);
      block(-.198,.27,0,.396,.24,.645,0xe6c597,.18);
      block(.084,.472,0,.425,.038,.137,0xb98a5f,-.065);
    }
    if(g)block(.94,-.092,0,.16,.112,.252,0xcf4225);
    if(sw){
      block(.344,-.134,0,.392,.262,.489,0xc54a30);
      block(.469,.165,0,.103,.143,.389,0xdb6b3d);
    }
  }
  let crossing=-100,wasStrike=false,frame=-1,mode=-1,baseScale=1;
  function roost(b,s){
    const i=b.i;
    if(b.kind===1){
      b.hx=s.extended?122+i*9.7:-75+i*10;b.hz0=s.extended?(b.other?-17:16):48;
      b.hy=s.extended?-10.16:.81;b.perchAngle=-.21+.29*sin(i*8);return;
    }
    if(i>=6){
      b.hx=39+(i-6)*8;b.hz0=b.other?-50:-29.8;
      b.hy=10.74+Math.round(9*sqrt(1-((b.hx-51)/2)**2/68));
      b.perchAngle=b.other?-PI/2:PI/2;
    }else{
      b.hx=-40+i*11+(b.other?4:0);b.hz0=55;b.hy=3.13;b.perchAngle=-1.17+.23*sin(i*7);
    }
  }
  function alarm(b,t){
    b.alarm=t;b.until=t+16+11*b.seed;b.other=!b.other;
    b.lastX=b.x;b.lastZ=b.z;b.lastY=b.y;
  }
  function plan(b,s,t,dt,reset){
    const k=b.kind,i=b.i,roof=k===0&&i>=6,g=k===1;
    const night=s.dark>.58,down=s.still||s.rain>.02||s.fog>.35||s.thunder;
    let x=0,y=0,z=0,a=0,f=1,flare=0,dive=0,thermal=0;
    if(k===4){
      if(!night)return false;
      x=51;y=19.7;z=-29.8;a=1.25;f=0;
    }else if(night)return false;
    else if(k===3){
      if(down||!s.extended||(s.season!==0&&s.season!==2))return false;
      const q=(t+31)%212,d=s.season===0?1:-1,row=(i+1)>>1;
      if(q>87)return false;
      const lag=t-row*.63;
      x=d*(q*12-407-row*9)+.8*sin(i+lag*.51);
      z=-92+(i%2?1:-1)*row*9.94+6*sin(.15*lag)+.66*sin(.63*lag+i);
      y=39+2.2*sin(.16*lag)+.54*sin(.77*t+i)+7*ease((44-abs(x+39))/23)*ease((z+64)/15);a=d>0?0:PI;
    }else if(k===2){
      if(down||s.season===3||s.snow>.1)return false;
      const u=t*.195-1.12,rad=52+7*sin(.071*t);
      thermal=1.37*sin(.087*t+.7);
      x=cos(u)*rad-7+3*sin(t*.11)+1.25*s.wx;
      z=17+sin(u)*rad*.78+s.wz;
      y=53-6*cos(.087*t+.7)+2*sin(t*.21);a=atan2(.78*cos(u),-sin(u));
    }else{
      const stamp=t-crossing,forced=g&&stamp>=0&&stamp<20&&!down;
      if(g&&(stamp<0||stamp>38))return false;
      if(!down&&!forced&&!reset&&t>b.until+3){
        for(let j=0;j<s.planes.length;j++){
          const p=s.planes[j],dx=b.x-p.x,dz=b.z-p.z;
          if(p.moving&&dx*dx+dz*dz+(b.y-p.y)**2<2025){
            b.away=atan2(dz,dx);alarm(b,t);break;
          }
        }
      }
      roost(b,s);
      const period=g?58+3*i:31+1.97*i;
      const react=t<b.until&&!down;
      let age=(t+period*(.146+((i*7)%11)*.082))%period;
      if(b.until>0)age=react?t-b.alarm:(t-b.until+period*.74)%period;
      if(down){if(b.wetSince<0)b.wetSince=t;b.clearSince=-1}
      else if(b.wetSince>=0){b.wetSince=-1;b.clearSince=t}
      const flight=react?b.until-b.alarm:.72*period;
      let launch=react?2.8:g?6.1:3.37,approach=g?7.7:5.3;
      let u=ease(age/launch),v=ease((flight-age)/approach);
      if(b.clearSince>=0)u*=ease((t-b.clearSince)/launch);
      f=u*v;
      let lift=ease(f*2.08);
      flare=ease((age-flight+2.2)/1.25)*ease((flight-age+.02)/.79);
      // Traverse the ellipse by distance, with separate lead/lag and wind
      // correction, so the tight end of a turn does not act as a brake.
      const rx=g?(s.extended?54:59):roof?20:55,rz=g?33:roof?16:13;
      let w=b.path;
      if(reset)w=i*(g?tau/5:roof?PI/2:PI/3)+.4+t*(g?.247:roof?.72:.43);
      const speed=b.cruise*(roof?.79:1);
      const arc=hypot(rx*sin(w),rz*cos(w));
      let wind=(-rx*sin(w)*s.wx+rz*cos(w)*s.wz)/max(arc,1);
      const rate=(speed*(1+.06*sin(t*.92+i))+.24*wind)/max(arc,rx*.54);
      w+=dt*rate;b.path=w%tau;
      const slant=sin(t*.68+b.phase);
      x=(g?(s.extended?106:1):roof?47:1)+rx*cos(w);
      z=(g?(s.extended?6:18):roof?-38:58)+rz*sin(w)+(g?2:3)*slant;
      a=atan2(rz*cos(w),-rx*sin(w));
      if(g)y=21+2.15*i+3.1*sin(.48*t+i);
      else if(roof)y=29+(i-6)*2.7+2.41*sin(2*w);
      else{
        let hunt=((t+i*2.3)%12.4)-4.9;
        dive=ease((hunt+2.4)/2.5)*ease((2.25-hunt)/2.05)*ease((z-50)/9);
        y=13.7+1.7*i+2.3*sin(2*w+i)+slant*1.5-9.4*dive;
      }
      if(react&&age<launch){
        const thrust=sin(PI*u)*14;
        x=mix(b.lastX,x,u)+cos(b.away)*thrust;z=mix(b.lastZ,z,u)+sin(b.away)*thrust;
        y=mix(b.lastY,y,lift)+sin(PI*u)*6;f=max(f,(1-u)*b.blend);
      }else{
        x=mix(b.hx,x,f);z=mix(b.hz0,z,f);y=mix(b.hy,y,lift);
      }
      if(down){
        if(b.stage!==1){b.lastX=b.x;b.lastZ=b.z;b.lastY=b.y}
        b.stage=1;
        let h=reset||s.still?0:1-ease((t-b.wetSince)/(g?6:4.5));
        if(s.still||reset)b.wetSince=t-10;
        x=mix(b.hx,b.lastX,h);z=mix(b.hz0,b.lastZ,h);y=mix(b.hy,b.lastY,ease(2.3*h));
        f=h;flare=4*h*(1-h);
      }else b.stage=0;
      if(forced){
        const j=ease(stamp/5.4),p=ease((stamp-13.4)/6.6),v=sat((stamp-5.4)/8);
        x=mix(mix(b.strikeX,-28+i*12+v*9,j),x,p);
        z=mix(mix(b.strikeZ,60-60*v,j),z,p);
        y=mix(mix(b.strikeY,6.7+i%2*1.72+.71*sin(t+i),ease(stamp/2))+17*sin(PI*j),y,p)+20*sin(PI*p);
        f=1;flare=0;
      }
      if(g&&stamp>20){x+=(stamp-20)*9;y+=(stamp-20)*2.2}
      if(f<.02)a=b.perchAngle;
      if(f>.012){
        if(abs(x+39)<17&&abs(z+34)<19)y=max(y,46);
        if(abs(x+5)<32&&abs(z+42)<16)y=max(y,21);
        if(abs(x-51)<22&&abs(z+40)<18&&!roof)y=max(y,25);
        if(abs(x-81)<15&&abs(z+41)<14)y=max(y,20);
        if(abs(x-59)<14&&abs(z-51)<9)y=max(y,9);
        if(s.runway&&!forced)y=max(y,23*ease((23-abs(z-31))/11));
        if(g&&s.extended&&x<113&&x>83&&abs(z)<65)y=max(12,y);
      }
    }
    b.tx=x;b.ty=y;b.tz=z;b.flaring=flare;b.dive=dive;b.thermal=thermal;
    if(reset||s.still){
      b.x=b.px=x;b.y=b.py=y;b.z=b.pz=z;b.a=a;b.bank=b.pitch=0;
      b.vx=b.vz=b.vy=0;b.beat=b.phase+t*tau*b.hz;b.blend=f;b.work=0;
    }
    b.goal=f;
    return true;
  }
  // Point-mass flight controller. Guide paths specify the local velocity demand.
  // Integrate forces with air-relative speed, induced drag, banked lift,
  // gravity and a stroke-dependent thrust budget. All steps use simulation time.
  function integrate(b,s,t,dt){
    const k=b.kind,home=b.goal<.001,flockFlight=k===3;
    if(k===4||s.still||dt<=0)return;
    const damp=1-Math.exp(-dt*8);
    let dx=b.tx-b.x,dy=b.ty-b.y,dz=b.tz-b.z;
    let qx=(b.tx-b.px)/dt,qy=(b.ty-b.py)/dt,qz=(b.tz-b.pz)/dt;
    b.px=b.tx;b.py=b.ty;b.pz=b.tz;
    const speed=hypot(b.vx,b.vz),airX=b.vx-s.wx,airZ=b.vz-s.wz;
    let V=hypot(airX,airZ),target=sat(b.goal*3.5);
    const near=home&&hypot(dx,dz)<.7&&abs(dy)<.55;
    if(near){
      const settle=1-Math.exp(-dt*12);
      b.x+=dx*settle;b.y+=dy*settle;b.z+=dz*settle;
      b.a+=wrap(b.perchAngle-b.a)*damp;b.pitch*=1-damp;b.bank*=1-damp;
      b.vx=b.vz=b.vy=0;b.blend=max(0,b.blend-3.2*dt);b.work*=1-damp;return;
    }
    const g=9.81,wingLoad=(k===2?.67:k===0?.74:.83)*b.cruise;
    const airPressure=clip((V/wingLoad)**2,.06,5.5);
    const cross=k===1&&t-crossing>=0&&t-crossing<20;
    const chase=clip(hypot(qx,qz),0,cross?53:k===0?27:19);
    let goal=atan2(qz+dz*3.6,qx+dx*3.6),course=atan2(b.vz,b.vx);
    let err=wrap(goal-course);
    let turn=clip(err*5.2,-2.45,2.45);
    const velocityGoal=min(cross?54:k===0?32:26,hypot(dx,dz)*2.3+chase);
    const demand=atan2(turn*max(1,speed),g);
    const bank=clip(demand,-1.02,1.02)*sat(speed*.26)*(1-.55*b.flaring);
    b.bank+=wrap(bank-b.bank)*(1-Math.exp(-dt*(k===0?7.9:4.7)));
    let climb=clip(qy+dy*3.6,-13,14);
    const request=clip((climb-b.vy)*4.5,-15,26);
    let cl=clip((1+request/g-b.thermal/g)/(airPressure*max(.45,cos(b.bank))),-.28,1.52);
    const drag=g/b.glide*(.48*airPressure+.52*airPressure*cl*cl*8/b.aspect)*(1+1.36*b.flaring);
    const gap=velocityGoal-speed;
    const burst=k===0?sin(2.13*t+b.phase)+.42*sin(4*t+b.i):sin(t*.86+b.phase);
    let power=k===2?(b.thermal<-.92&&burst>.92?.67:0):flockFlight?.82:
      sat((k===0?.49:.17)+.92*burst+.052*gap+.048*climb-.66*b.dive);
    if(b.goal<.89||t-b.alarm<1.81)power=max(power,.8);
    b.work+=(power-b.work)*(1-Math.exp(-dt*(k===0?14:8)));
    b.freq=b.hz*(.87+.19*b.work+.18*b.flaring);
    b.beat=(b.beat+dt*tau*b.freq)%tau;
    let downbeat=max(0,-cos(b.beat));
    const assist=max(0,1-airPressure*.72)*b.work;
    b.lift=g*(airPressure*cl+assist*(1.21+.6*downbeat));
    b.drag=drag;
    const vertical=b.lift*cos(b.bank)-g+b.thermal;
    const accelY=clip(vertical+(request-vertical)*(.53+.37*(1-target))+.74*b.work*(downbeat-.32),-16,27);
    b.vy=clip(b.vy+accelY*dt,-14,15);
    const thrust=drag*.72+b.work*(3.3+2.9*downbeat);
    let force=clip(gap*5.1+thrust-drag-.35*b.vy,-30,cross?39:24);
    const tangent=course+turn*dt;
    let v=max(0,speed+force*dt);
    const correction=1-Math.exp(-dt*(abs(err)>1.1?5:2.6));
    b.vx=mix(cos(tangent)*v,cos(goal)*velocityGoal,correction)+s.wx*.09*dt;
    b.vz=mix(sin(tangent)*v,sin(goal)*velocityGoal,correction)+s.wz*.09*dt;
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
    b.blend=mix(b.blend,home?sat(hypot(dx,dy,dz)*1.7):max(target,.24),min(1,dt*14));
    const track=atan2(b.vz-s.wz*.22,b.vx-s.wx*.22);
    b.a+=wrap(track-b.a)*min(1,dt*17);
    b.pitch+=damp*(clip(atan2(b.vy,max(3,speed)),-.63,.57)+.07*b.work-.04-b.pitch);
  }
  function clearances(b,s){
    if(b.kind===4||s.still)return;
    let x=b.x,y=b.y,z=b.z;
    const flight=b.blend>.12;
    if(flight){
      if(abs(x+39)<12&&abs(z+34)<14)y=max(y,45);
      if(abs(x+5)<28&&abs(z+42)<12)y=max(y,19);
      if(abs(x-51)<20&&abs(z+40)<15&&b.kind!==0)y=max(y,22);
      if(abs(x-60)<10&&abs(z-51)<7)y=max(y,8);
      if(b.kind===1&&s.extended&&x>103&&x<121&&abs(z)<65)y=max(y,-10.16+13*ease((121-x)/17));
      if(abs(x)<104&&abs(z)<60)y=max(y,2.3);
      for(let j=0;j<s.planes.length;j++){
        const a=s.planes[j],d=hypot(x-a.x,z-a.z);
        if(d<26&&abs(y-a.y)<17)y=max(y,(a.y+14)*ease((26-d)/12));
      }
    }
    if(b.kind===0&&b.i>=6&&abs(x-51)<18.7&&abs(z+40)<13){
      const strip=min(8,max(0,floor((abs(x-51)-.6)/2+.5)));
      y=max(y,10.74+Math.round(9*sqrt(1-strip*strip/68))+(abs(z+40)<.87||abs(z+48)<.87||abs(z+32)<.87?.29:0));
    }
    if(y>b.y&&b.vy<0)b.vy*=.55;
    b.y=y;
  }
  function space(s){
    // Split avoidance by flight state. A landing bird yields to a resting one.
    for(let pass=0;pass<5;pass++){
      let changed=false;
      for(let i=0;i<all.length;i++){
        let b=all[i];if(!b.visible)continue;
        for(let j=0;j<i;j++){
          let o=all[j];if(!o.visible)continue;
          let x=b.x-o.x,y=b.y-o.y,z=b.z-o.z,r=max(b.span,o.span)*max(1,baseScale)+.07;
          if(abs(x)>r||abs(z)>r||abs(y)>r)continue;
          let d=sqrt(x*x+y*y+z*z);
          if(d>=r)continue;
          if(d<.001){y=1;d=1}
          const move=(r/d-1),k=b.blend<.08?0:o.blend<.08?1:.5;
          b.x+=x*k*move;b.y+=y*k*move;b.z+=z*k*move;
          o.x-=x*(1-k)*move;o.y-=y*(1-k)*move;o.z-=z*(1-k)*move;
          changed=true;
        }
      }
      for(let i=0;i<all.length;i++)if(all[i].visible)clearances(all[i],s);
      if(!changed)break;
    }
  }
  function update(s){
    land.visible=!!s.extended;
    if(land.visible)landscape(s);
    let state=s.season+4*(s.dark>.58)+8*(s.rain>.02||s.fog>.35||!!s.thunder)+16*!!s.still+32*!!s.extended+64*(s.snow>.1);
    if(s.t===frame&&state===mode&&s.birdStrike===wasStrike)return;
    if(s.birdStrike&&!wasStrike){
      crossing=s.t;
      for(let i=2;i<5;i++){
        let b=all[i];b.strikeX=-96+i*9;b.strikeY=26;b.strikeZ=92;
      }
    }
    const reset=frame<0||s.t<frame||s.t-frame>.65;
    const elapsed=reset?0:max(0,s.t-frame),steps=max(1,Math.ceil(elapsed*45-.00001)),dt=elapsed/steps;
    wasStrike=s.birdStrike;mode=state;frame=s.t;
    for(let step=1;step<=steps;step++){
      const t=s.t-(steps-step)*dt;
      for(let i=0;i<all.length;i++){
        const b=all[i],start=reset||!b.visible;
        b.visible=plan(b,s,t,dt,start);
        if(b.visible&&!start)integrate(b,s,t,dt);
      }
      if(!s.still)space(s);
    }
    flock.count=0;dest=flock;
    for(let i=0;i<all.length;i++){
      const b=all[i];if(!b.visible)continue;
      drawBird(b,s.still?0:s.t,s.still,baseScale);
    }
    root.scale.setScalar(1);flush(flock);
  }
  function dispose(){
    land.removeFromParent();birds.removeFromParent();
    for(const m of batches)m.dispose();
    cube.dispose();land.clear();birds.clear();
  }
  return {land,birds,update,dispose};
}
