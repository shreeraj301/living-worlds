// The parts every world shares: speeds, sky names, the words around the clock and the wind, the round buttons, saving to a file.
// A world never writes its own version of these, so they cannot drift apart.
(()=>{
const $=id=>document.getElementById(id);
const line=d=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const solid=d=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="${d}"/></svg>`;
const text=(e,s)=>{if(e.textContent!==s)e.textContent=s},two=n=>String(n).padStart(2,'0');
const SPEAKERS='living-worlds.speakers';let speakers=0,chain=null;try{speakers=Math.min(2,Math.max(0,+localStorage.getItem(SPEAKERS)||0))}catch{}
const LW=window.LW={
 speeds:[1,2,5,10],
 skies:['Clear','Partly cloudy','Overcast','Light rain','Heavy rain','Fog','Storm','Strong wind','Snow'],
 seasons:['Spring','Summer','Autumn','Winter'],
 // Speed bar. Pausing keeps the chosen speed marked, and Resume goes back to it.
 rate:1,paused:false,
 speed(set){
  const show=()=>{for(const n of LW.speeds)$('speed'+n).setAttribute('aria-pressed',n===LW.rate);const b=$('pause');b.setAttribute('aria-label',LW.paused?'Resume':'Pause');b.innerHTML=solid(LW.paused?'M7 4l13 8-13 8z':'M6 4h4v16H6zM14 4h4v16h-4z')};
  LW.go=(rate=LW.rate,paused=false)=>{LW.rate=rate;LW.paused=paused;show();set(rate,paused)};
  for(const n of LW.speeds)$('speed'+n).onclick=()=>LW.go(n);$('pause').onclick=()=>LW.go(LW.rate,!LW.paused);LW.go(1);
 },
 sound(on){const b=$('sound');b.setAttribute('aria-pressed',!!on);b.setAttribute('aria-label',on?'Turn sound off':'Turn sound on');b.innerHTML=line('M4 9h4l5-4v14l-5-4H4z'+(on?'M17 9a4 4 0 0 1 0 6M19.500 6.500a8 8 0 0 1 0 11':'M17 10l4 4M21 10l-4 4'))},
 theme(dark){const b=$('theme');b.setAttribute('aria-label',dark?'Switch to light':'Switch to dark');b.innerHTML=line(dark?'M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500 19 19M19 5l-1.500 1.500M6.500 17.500 5 19M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0':'M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z')},
 hm(min){const m=((Math.floor(min+1e-6)%1440)+1440)%1440;return two(Math.floor(m/60))+':'+two(m%60)},
 part:min=>min<300||min>=1240?'night':min<420?'dawn':min<720?'morning':min<1030?'afternoon':'evening',
 wind:(from,kt)=>['North','North east','East','South east','South','South west','West','North west'][Math.round(from/45+8)%8]+', '+Math.round(kt)+' kt',
 // The Sky section: time, what the ground is like, wind.
 sky({min,air,from,kt}){const h=$('hour');if(!h.matches(':active')&&document.activeElement!==h)h.value=Math.floor(min);text($('nowAt'),LW.hm(min)+', '+LW.part(min));text($('air'),air);text($('windNow'),LW.wind(from,kt))},
 event(name,secs){text($('eventNow'),name?name+(secs>0?', '+Math.ceil(secs)+' s left.':'.'):'Nothing unusual right now.')},
 // One line of radio or log: time and name in gold, then the words.
 call(who,what,min){const e=document.createElement('div'),b=document.createElement('b');b.textContent=(min==null?'':(typeof min==='string'?min:LW.hm(min))+' ')+who;e.append(b,' ',LW.plain(what));return e},
 plain:s=>String(s).replaceAll(' · ',', ').replaceAll(' → ',': '),
 slider(id,get,set){const e=$(id),say=()=>e.nextElementSibling.textContent=e.value+'%';e.value=Math.round(get()*100);say();e.oninput=()=>{set(e.value/100);say()}},
 saved(day,min){text($('saveNote'),'Saved. Day '+day+', '+LW.hm(min)+'.')},
 cannotSave(){text($('saveNote'),'This browser does not allow saving.')},
 // The home page always shows the whole floating island, straight on and in pixel art. Whatever someone left inside waits here until they step in again.
 // kept: what the world saves. view: the rest of the camera. Each is [read, write].
 home({kept,view=[()=>0,()=>{}],front,after}){
  let mine=null;
  const check=()=>{const out=!roaming();if(out===!!mine)return;if(out){mine=[kept[0](),view[0]()];front()}else{const [k,v]=mine;mine=null;view[1](v);kept[1](k)}after()};
  LW.asLeft=fn=>{if(!mine)return fn();const now=kept[0]();kept[1](mine[0]);try{return fn()}finally{kept[1](now)}};
  new MutationObserver(check).observe(document.documentElement,{attributes:true,attributeFilter:['class']});check();
 },
 asLeft:fn=>fn(),
 // Save a file, Open a file. take(data) throws when the file is not from this world.
 files({name,place,day,data,check,take}){
  $('export').onclick=()=>{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([data()],{type:'application/json'}));a.href=u;a.download=name+'-Day-'+day()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),4000)};
  $('import').onclick=()=>$('infile').click();
  $('infile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
   try{if(f.size>4e6)throw Error();const next=JSON.parse(await f.text());if(!check(next))throw Error();
    if(!await ask('Open this '+place+'?','It takes the place of the one you are in now.','Open it'))return;await take(next)}
   catch{text($('saveNote'),'That file could not be opened. Nothing was changed.')}};
 },
 fresh(place,clear){$('fresh').onclick=()=>ask('Start fresh?','This clears the '+place+' saved in this browser.','Start fresh').then(ok=>{if(ok){try{clear()}catch{}location.reload()}})},
 // Playing on: headphones, a phone speaker, or quietly at night. One choice for every world.
 get speakers(){return speakers},
 speakersMenu(){const s=$('profile');s.replaceChildren(...['Headphones','Phone','Night'].map((n,i)=>new Option(n,i)));s.value=speakers;s.addEventListener('change',()=>{speakers=+s.value;try{localStorage.setItem(SPEAKERS,speakers)}catch{}chain?.()})},
 output(ctx){const cut=ctx.createBiquadFilter(),press=ctx.createDynamicsCompressor(),vol=ctx.createGain();cut.type='highpass';cut.connect(press).connect(vol).connect(ctx.destination);
  chain=()=>{const t=ctx.currentTime,s=(p,v)=>p.setTargetAtTime(v,t,.06);s(cut.frequency,[12,190,55][speakers]);s(press.threshold,[-3,-16,-32][speakers]);s(press.ratio,[3,4,7][speakers]);s(vol.gain,[1,1.2,.72][speakers])};chain();return cut},
};
})();
