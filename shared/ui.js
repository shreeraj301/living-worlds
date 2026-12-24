// The site's own dropdowns, buttons, sliders, hints and questions. Loads before the engine.
(()=>{
const root=document.documentElement,NS='http://www.w3.org/2000/svg';
const COL={n:'#172438',w:'#fffef8',y:'#ffcb47',o:'#f58a2c',g:'#a9b7c6',d:'#6f8094',b:'#3f86d6',p:'#d9e4ec'};
function art(rows,recolour,navy){ // one square per letter. Lines take the text colour, so they show on any background
 const s=document.createElementNS(NS,'svg');s.setAttribute('viewBox',`0 0 ${Math.max(...rows.map(r=>r.length))} ${rows.length}`);s.setAttribute('shape-rendering','crispEdges');s.setAttribute('aria-hidden','true');
 let out='';rows.forEach((r,y)=>{for(let x=0;x<r.length;){const c=r[x];let n=1;while(r[x+n]===c)n++;if(c!=='.')out+=`<rect x="${x}" y="${y}" width="${n}" height="1" fill="${recolour||(c==='n'&&!navy?'currentColor':COL[c])}"/>`;x+=n}});
 s.innerHTML=out;return s}
const TICK=['......nn','.....nn.','nn..nn..','.nnnn...','..nn....'];
const cloud=(f,s='n')=>['....'+s.repeat(4)+'....','..'+s+s+f.repeat(4)+s+'...','.'+s+f.repeat(7)+s+'..',s+f.repeat(9)+s+'.',s+f.repeat(9)+s+'.','.'+s.repeat(9)+'..'];
const pad='............';
const SKY=[
 ['.....nn.....','..n......n..','....nnnn....','...nyyyyn...','n.nyyyyyyn.n','n.nyyyyyyn.n','...nyyyyn...','....nnnn....','..n......n..','.....nn.....'],
 ['......nnn...','.....nyyyn..','.....nyyyyn.',...cloud('w'),pad],
 [pad,pad,...cloud('g'),pad,pad],
 [...cloud('w'),pad,'...b....b...','...b....b...',pad,pad].slice(0,10),
 [...cloud('d'),'..b..b..b...','..b..b..b...','.b..b..b....','.b..b..b....'],
 [pad,'.ggggggggg..',pad,'..dddddddddd','............','gggggggg....',pad,'...ddddddddd',pad,'.gggggggg...'],
 [...cloud('d'),'.....yy.....','....yyy.....','.....yy.....','....yy......'],
 [pad,'.......nn...','.........n..','nnnnnnnnn...',pad,'nnnnnnnnnnn.','...........n','nnnnn....nn.','.....n......','...nn.......'],
 [...cloud('w'),'..b...b.....','.bbb.bbb.b..','..b...b.bbb.','.........b..']];

// Section icons, 11 squares each way
const ICONS={
/*world icons*/
'bbrace':["nn.........","nnnnnnnnnnn","nn.nn.nn.nn","nn.nn.nn.nn","nnn..n..n.n","nnn..n..n.n","nn.nn.nn.nn","nn.nn.nn.nn","nnnnnnnnnnn","nn.........","nn........."],
'bbpit':["...nnnnn...","..nnnnnnn..",".nnn...nnn.","nnn.n.n.nnn","nn...n...nn","nn.nnnnn.nn","nn...n...nn","nnn.n.n.nnn",".nnn...nnn.","..nnnnnnn..","...nnnnn..."],
'bbcar':["...........","nn.........","nn...nn....","nnn.nnnn...","nnnnnn.nn..","nnnnnnnnnnn",".nn.nnn.nnn","nnnnnnnnnnn","n..n...n..n","n..n...n..n",".nn.....nn."],
'fleet':["nnnnnnnnn..",".....n.....","..nnnnnn..n",".nn..nnnnnn","nn...nnnnnn","nnnnnnnn..n",".nnnnnn....","..n..n.....","nnnnnnnnn..","...........","..........."],
'crane':["nnnnnnnnnn.","n.nn.n..nn.","nnnnnnnn.n.","...nn....n.","...nn....n.","...nn...nnn","...nn...nnn","...nn...nnn","...nn......","..nnnn.....","nnnnnnnn..."],
'drill':["..nnnnnnn..","....nnn....","....nnn....","..nnnnnnn..","....nnn....","..nnnnnnn..","...nnnnn...","...nn.nn...","....nnn....","....n.n....",".....n....."],
'swell':["...........","....nnnn...","..nnnnnnn..",".nnnn..nnn.","nnnn....nn.","nnnn...nn..","nnnnn......","nnnnnnnn..n","nnnnnnnnnnn",".nnnnnnnnn.","..........."],
'tmlaunch':["...........","nnnnnnnnnnn","n.........n","n.nnn.....n","n..n......n","n..n..nnn.n","n..n......n","n.........n","nnnnnnnnnnn","..nn...nn..","..........."],
'tmrocket':[".....n.....","....nnn....","...nnnnn...","...nn.nn...","...n...n...","...nn.nn...","...nnnnn...","..nnnnnnn..",".nnnnnnnnn.",".nn.nnn.nn.",".n..n.n..n."],
'tmfuel':["..nnnn.....",".nnnnnn....",".n....n.n..",".n....n.nn.",".nnnnnn..n.",".nnnnnnn.n.",".nnnnnn.nn.",".nnnnnn.nn.",".nnnnnn....","nnnnnnnn...","..........."],
'tmpad':["nnn........","n.n....n...","nnn...nnn..","n.nnn.nnn..","nnn...nnn..","n.nnn.nnn..","nnn...nnn..","n.n..nnnnn.","nnn..n.n.n.","nnnnnnnnnnn","nn.......nn"],
'usships':["...........","..nnnnnn...",".nnnnnnnn.n","nnnnnnnnnnn","nnnnnnnnnnn","nnnnnnnnnnn",".nnnnnnnn.n","..nnnnnn...","...n..n....","...nnnn....","..........."],
'usdock':["..n........",".nnn.......","..n.nnnnnn.","..nnnnnnnnn","..n.nnnnnn.",".nnn..nn...","..n........",".n.n.......",".nnn..nnn..",".n.n.n...n.","nnnnnnnnnnn"],
'uscargo':["...........",".nnnnnnnnn.",".n..nnn..n.",".n..nnn..n.",".n..n.n..n.",".n.......n.",".n..nnn..n.",".nnnnnnnnn.","...........","nnnnnnnnnnn",".n.n.n.n.n."],
'usmap':["nnnnnnnnnnn","n...n....nn","n.n..n..nnn","n....n.nn.n","nn..nnnn..n","n.nnnn....n","nnn..n..n.n","nn...n....n","n.n..nn...n","n.....n.n.n","nnnnnnnnnnn"],
/*end world icons*/
wyvern:['n.........n','nn.......nn','nnn..n..nnn','nnnn.n.nnnn','nnnnnnnnnnn','nn.nnnnn.nn','n...nnn...n','....nnn....','.....n.....','.....nn....','......nn...'],
mount:['...n.......','...nn......','..nnnnn....','.nn.nnnnn..','.nnnnnnnnn.','.nnn.......','nnnn.......','nnnnn......','.nnnnn.....','..nnnnnn...','...nnnnnn..'],
ramp:['.nn........','.nnnn......','.nnnnnn....','.nnnn......','.nn........','.n.........','.n.........','nnnnnnnnnnn','nnnnnnnnnnn','.nn...nn...','.n.....n...'],
map:['...........','....n......','...nnn.....','..nnnnn.n..','..nn.nnnnn.','.nn...nnnnn','.n..n..nnnn','nn.nnn..nnn','n.nnnnn..nn','.nnnnnnn..n','...........'],
keep:['...........','nnnnnnnnnnn','nn.......nn','n.n.....n.n','n..n...n..n','n...n.n...n','n....n....n','n.........n','n.........n','nnnnnnnnnnn','...........'],
trains:['..nnnnnnn..','.nnnnnnnnn.','.n.......n.','.n.......n.','.n.......n.','.nnnnnnnnn.','.n.nnnnn.n.','.nnnnnnnnn.','..nnnnnnn..','.nn.....nn.','nn.......nn'],
ring:['...nnnnn...','..nn...nn..','.nn.n.n.nn.','nn...n...nn','n..n...n..n','n.n.nnn.n.n','n..n...n..n','nn...n...nn','.nn.n.n.nn.','..nn...nn..','...nnnnn...'],
rails:['n...n......','nnnnn......','n...n......','nnnnn...nn.','n...n..nnn.','nnnnn.nnn..','n...nnnn...','nnnnnnn....','n...nn.....','nnnnn......','n...n......'],
realms:['...nnnnn...','..n.n.n.n..','.n..n.n..n.','.nnnnnnnnn.','n..n...n..n','n..n...n..n','n..n...n..n','.nnnnnnnnn.','.n..n.n..n.','..n.n.n.n..','...nnnnn...'],
ships:['.....n.....','.....nn....','.....nnn...','.....nnnn..','.....nnnnn.','.....n.....','nnnnnnnnnnn','.nnnnnnnnn.','..nnnnnnn..','...........','nn.nnn.nnn.'],
bridge:['........nn.','.......nn..','......nn...','nn...nn..nn','nn..nn...nn','nn.nn....nn','nnnn.....nn','nnnnn.nnnnn','.nn.....nn.','.nn.....nn.','.nn.....nn.'],
tide:['...........','..nnn...nnn','.nn.nn.nn..','nn...nnn...','...........','..nnn...nnn','.nn.nn.nn..','nn...nnn...','...........','nnnnnnnnnnn','...........'],
quay:['...........','...........','...nnnn...n','.nnnnnnn.nn','nn.nnnnnnn.','nnnnnnnnnn.','.nnnnnnn.nn','...nnnn...n','...........','...........','...........'],
sky:['.....n.....','.n...n...n.','..n.....n..','....nnn....','...nnnnn...','nn.nnnnn.nn','...nnnnn...','....nnn....','..n.....n..','.n...n...n.','.....n.....'],
auto:['...nnnnn.n.','..n.....nn.','.n.....nnn.','n..........','n....n.....','n....n....n','.....nnn..n','..........n','.nnn.....n.','.nn.....n..','.n.nnnnn...'],
flights:['.....n.....','....nnn....','....nnn....','....nnn....','.nnnnnnnnn.','nnnnnnnnnnn','....nnn....','....nnn....','.....n.....','...nnnnn...','...........'],
tower:['.....n.....','.....n.....','..nnnnnnn..','..n.n.n.n..','..nnnnnnn..','...nnnnn...','....nnn....','....n.n....','....nnn....','....n.n....','...nnnnn...'],
plan:['...nnnnn...','..n.....n..','.n...n...n.','n....n....n','n....n....n','n....nnnn.n','n.........n','n.........n','.n.......n.','..n.....n..','...nnnnn...'],
radar:['...nnnnn...','..n..n..n..','.n...n.n.n.','n....nn...n','n....n....n','n....nnnnnn','n.........n','n..nn.....n','.n.nn....n.','..n.....n..','...nnnnn...'],
radio:['n........n.','.n......n..','..n....n...','nnnnnnnnnnn','n.........n','n.nnn.n.n.n','n.nnn.....n','n.nnn.n.n.n','n.........n','nnnnnnnnnnn','...........'],
view:['...........','...nnnnn...','.nn.....nn.','n...nnn...n','n..nn.nn..n','n..nnnnn..n','n...nnn...n','.nn.....nn.','...nnnnn...','...........','...........'],
log:['nnnnn.nnnnn','n...nnn...n','n.n..n..n.n','n....n....n','n.n..n..n.n','n....n....n','n.n..n..n.n','n....n....n','nnnn.n.nnnn','....nnn....','...........'],
crew:['...nnnnn...','..nnnnnnn..','.nnnnnnnnn.','...n.n.n...','...nnnnn...','....nnn....','..nnnnnnn..','.nnnn.nnnn.','.nnnn.nnnn.','.nnnnnnnnn.','...........'],
units:['...........','.nnnnnn....','.nnnnnn....','.nnnnnnnn..','.nnnnnn..n.','.nnnnnn..n.','nnnnnnnnnnn','nnnnnnnnnnn','..n.n..n.n.','...n....n..','...........'],
station:['....nnn....','....n.n....','....n.n..n.','....n.n....','....nnn..n.','....nnn....','....nnn..n.','...nnnnn...','...nnnnn...','...nnnnn...','....nnn....'],
heat:['.....n.....','....nn.....','....nnn..n.','.n.nnnn.nn.','.nnnnnnnnn.','nnnnn.nnnnn','nnnn...nnnn','nnn.....nnn','nnn.....nnn','.nnn...nnn.','...nnnnn...'],
bays:['...........','.nnnnnnnnn.','.n.......n.','.n.nnnnn.n.','.n.nnnnn.n.','.n.......n.','nnnnnnnnnnn','n.........n','n.nnnnnnn.n','n.........n','nnnnnnnnnnn'],
yard:['.nnn.......','.nnn.......','.nnn...nnn.','.nnn...nnn.','.nnn...nnn.','.nnn.n.nnn.','nnnnnnnnnnn','n.nn.nn.nnn','nnnnnnnnnnn','nnnn...nnnn','nnnn...nnnn'],
stars:['.....n.....','.....n.....','....nnn....','....nnn....','nnnnnnnnnnn','..nnnnnnn..','...nnnnn...','...nnnnn...','..nnn.nnn..','..n.....n..','...........']};

// Cursors
const cur=(rows,hot,fall)=>{const s=art(rows,'',true);s.setAttribute('xmlns',NS);s.setAttribute('width',rows[0].length*2);s.setAttribute('height',rows.length*2);return `url("data:image/svg+xml,${encodeURIComponent(s.outerHTML)}") ${hot},${fall}`};
root.style.setProperty('--c-arrow',cur(['n..........','nn.........','nwn........','nwwn.......','nwwwn......','nwwwwn.....','nwwwwwn....','nwwwwwwn...','nwwwwwwwn..','nwwwwwnnnn.','nwwnwwn....','nwn.nwwn...','nn..nwwn...','.....nn....'],'1 1','default'));
root.style.setProperty('--c-hand',cur(['....nn......','...nwwn.....','...nwwn.....','...nwwnnn...','...nwwnwwnn.','.nnnwwnwwnwn','nwwnwwwwwwwn','nwwwwwwwwwwn','.nwwwwwwwwwn','.nwwwwwwwwn.','..nwwwwwwwn.','..nnnnnnnnn.'],'9 1','pointer'));
root.style.setProperty('--c-move',cur(['.....nnn.....','....nwwwn....','...nnnwnnn...','..n..nwn..n..','.nnn.nwn.nnn.','nwnnnnwnnnnwn','nwwwwwwwwwwwn','nwnnnnwnnnnwn','.nnn.nwn.nnn.','..n..nwn..n..','...nnnwnnn...','....nwwwn....','.....nnn.....'],'13 13','grab'));

// Watch a value the engine sets from code.
function follow(el,props,run){for(const p of props){const d=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),p);Object.defineProperty(el,p,{configurable:true,get(){return d.get.call(this)},set(v){d.set.call(this,v);run()}})}}

let shut=null,count=0;
function dress(sel){
 if(sel.dataset.done||sel.closest('[hidden]:not(.pane):not(.leaf)'))return;sel.dataset.done='1';
 const n=sel.options.length,does=sel.dataset.does,ask0=sel.dataset.prompt,as=sel.dataset.as||(n<=5?'buttons':'menu'),name=sel.getAttribute('aria-label')||sel.closest('label,div')?.querySelector('.lab,.label')?.textContent.trim()||'Choose';
 sel.classList.add('menu-of');sel.tabIndex=-1;sel.setAttribute('aria-hidden','true');
 const choose=i=>{if(does){sel.selectedIndex=i;sel.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector(does).click();sync()}else if(sel.selectedIndex!==i){sel.selectedIndex=i;sel.dispatchEvent(new Event('change',{bubbles:true}))}else sync()};
 let sync;
 if(as==='menu'){
  const b=document.createElement('button'),t=document.createElement('span'),id='m'+ ++count;b.type='button';b.className='pick';b.append(t);
  b.setAttribute('role','combobox');b.setAttribute('aria-haspopup','listbox');b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',id);sel.after(b);
  sync=()=>{const v=ask0||sel.options[sel.selectedIndex]?.text||'';if(t.textContent!==v)t.textContent=v;b.setAttribute('aria-label',name+', '+v)};
  let list=null,at=0,typed='',typedAt=0;
  const point=i=>{at=(i+sel.options.length)%sel.options.length;[...list.children].forEach((o,k)=>o.classList.toggle('at',k===at));const o=list.children[at];b.setAttribute('aria-activedescendant',o.id);o.scrollIntoView({block:'nearest'})};
  const close=()=>{if(!list)return;list.remove();list=null;shut=null;b.setAttribute('aria-expanded','false');b.removeAttribute('aria-activedescendant')};
  const open=()=>{
   shut?.();list=document.createElement('div');list.id=id;list.className='menu'+(b.closest('.bar')?' scene-menu':'');list.setAttribute('role','listbox');list.setAttribute('aria-label',name);
   [...sel.options].forEach((o,i)=>{const e=document.createElement('div');e.id=id+'-'+i;e.setAttribute('role','option');e.setAttribute('aria-selected',!ask0&&i===sel.selectedIndex);const s=document.createElement('span');s.textContent=o.text;e.append(s);if(!ask0&&i===sel.selectedIndex)e.append(art(TICK,'currentColor'));
    e.onpointermove=()=>at!==i&&point(i);e.onclick=()=>{choose(i);close()};list.append(e)});
   document.body.append(list);
   const r=b.getBoundingClientRect(),below=innerHeight-r.bottom-16,above=r.top-16,need=list.scrollHeight+6,up=need>below&&above>below,room=up?above:below;
   // A long list tightens its rows before it ever scrolls.
   if(need>room)[...list.children].forEach(o=>{o.style.minHeight=Math.max(26,Math.floor((room-18)/list.children.length))+'px';o.style.paddingBlock='0'});
   list.style.left=r.left+'px';list.style.width=r.width+'px';list.style.maxHeight=Math.min(need,up?above:below)+'px';
   list.style[up?'bottom':'top']=(up?innerHeight-r.top+8:r.bottom+(b.closest('.bar')?12:8))+'px';
   b.setAttribute('aria-expanded','true');shut=close;point(Math.max(0,sel.selectedIndex))};
  b.onclick=()=>list?close():open();
  b.onblur=()=>setTimeout(()=>{if(document.activeElement!==b)close()},120);
  b.onkeydown=e=>{const k=e.key;
   if(!list){if(k==='ArrowDown'||k==='ArrowUp'){e.preventDefault();open()}return}
   if(k==='Escape'){e.preventDefault();e.stopPropagation();close()}else if(k==='Tab')close();
   else if(k==='ArrowDown'||k==='ArrowUp'){e.preventDefault();point(at+(k==='ArrowDown'?1:-1))}
   else if(k==='Home'||k==='End'){e.preventDefault();point(k==='Home'?0:-1)}
   else if(k==='Enter'||k===' '){e.preventDefault();choose(at);close()}
   else if(k.length===1){const now=performance.now();typed=(now-typedAt<700?typed:'')+k.toLowerCase();typedAt=now;const i=[...sel.options].findIndex(o=>o.text.toLowerCase().startsWith(typed));if(i>=0)point(i)}
   if(k!=='Tab')e.stopPropagation()};
 }else{
  const g=document.createElement('div');g.className='opts'+(as==='sky'?' sky':'');g.setAttribute('role','group');g.setAttribute('aria-label',name);sel.after(g);
  const say=o=>o.text;
  const draw=()=>{g.replaceChildren(...[...sel.options].map((o,i)=>{const b=document.createElement('button');b.type='button';if(as==='sky'&&SKY[i])b.append(art(SKY[i]));b.append(say(o));b.onclick=()=>choose(i);return b}));
   if(as!=='sky'){const k=sel.options.length,long=Math.max(...[...sel.options].map(o=>o.text.length)),cols=+sel.dataset.cols||(k<=3&&long<12?k:k===4&&long<8?4:2);g.style.gridTemplateColumns=`repeat(${cols},minmax(0,1fr))`;if(k%cols)g.firstChild.classList.add('wide')}};
  draw();
  sync=()=>{if(g.children.length!==sel.options.length)draw();[...g.children].forEach((b,i)=>{b.setAttribute('aria-pressed',i===sel.selectedIndex);const t=say(sel.options[i]);if(b.lastChild.data!==t)b.lastChild.data=t})};
 }
 follow(sel,['selectedIndex','value'],()=>sync());sel.addEventListener('change',()=>sync());
 new MutationObserver(()=>sync()).observe(sel,{childList:true,subtree:true,characterData:true});sync();
}
function slide(r){
 if(r.dataset.done)return;r.dataset.done='1';
 const f=()=>r.style.setProperty('--v',((r.value-r.min)/(r.max-r.min)*100).toFixed(1)+'%');follow(r,['value'],f);r.addEventListener('input',f);f();
}
// Hints replace the browser's title boxes.
const quiet=e=>{const t=e.getAttribute('title');if(t===null)return;e.removeAttribute('title');if(!t)return;e.dataset.hint=t;if(e.matches('button,a,input')&&!e.getAttribute('aria-label')&&!e.textContent.trim())e.setAttribute('aria-label',t)};
let hint,wait=0;
// Pointing at a section says what is set there now.
const now=e=>{const p=document.getElementById(e.getAttribute('aria-controls'));if(!p)return '';
 const on=[...p.querySelectorAll('.seg [aria-pressed=true],.seg .active,.opts [aria-pressed=true],.pick span')].filter(x=>!x.closest('[hidden]:not(.pane)')&&!x.closest('.pick')?.previousElementSibling?.dataset.prompt).map(x=>x.textContent.trim()),sw=[...p.querySelectorAll('.sw')].filter(x=>x.querySelector(':checked')).map(x=>x.firstChild.textContent.trim());
 return [...on,...sw].filter(Boolean).slice(0,4).join(', ')};
const tell=e=>{const side=e.closest('.rail'),t=side?now(e):e.dataset.hint||e.getAttribute('aria-label');if(!t)return;hint.textContent=t;const r=e.getBoundingClientRect(),h=hint.getBoundingClientRect();
 if(side&&innerWidth>=900){hint.style.left=r.left-h.width-12+'px';hint.style.top=r.top+r.height/2-h.height/2+'px';hint.classList.add('on');return}
 hint.style.left=Math.max(8,Math.min(innerWidth-h.width-8,r.left+r.width/2-h.width/2))+'px';hint.style.top=(r.bottom+h.height+18<innerHeight?r.bottom+12:r.top-h.height-10)+'px';hint.classList.add('on')};
const hush=()=>{clearTimeout(wait);hint?.classList.remove('on')};

window.ask=(title,text,yes)=>new Promise(done=>{
 const d=document.createElement('dialog');d.className='ask';d.setAttribute('aria-labelledby','askt');d.innerHTML='<h2 id="askt"></h2><p></p><div><button class="btn" value="no">Cancel</button><button class="btn primary" value="yes"></button></div>';
 d.querySelector('h2').textContent=title;d.querySelector('p').textContent=text;d.querySelector('.primary').textContent=yes;
 d.querySelectorAll('button').forEach(b=>b.onclick=()=>d.close(b.value));d.onclose=()=>{d.remove();done(d.returnValue==='yes')};d.onkeydown=e=>e.stopPropagation();
 document.body.append(d);d.showModal()});

addEventListener('DOMContentLoaded',()=>{
 hint=document.createElement('div');hint.className='hint';hint.setAttribute('aria-hidden','true');document.body.append(hint);
 const scan=n=>{if(n.nodeType!==1)return;const all=q=>[...(n.matches(q)?[n]:[]),...n.querySelectorAll(q)];
  all('select').forEach(s=>s.options.length?dress(s):new MutationObserver((_,o)=>{if(s.options.length){o.disconnect();dress(s)}}).observe(s,{childList:true}));
  all('input[type=range]').forEach(slide);all('[title]').forEach(quiet)};
 document.querySelectorAll('[data-icon11]').forEach(e=>e.prepend(art(ICONS[e.dataset.icon11])));
 scan(document.body);
 new MutationObserver(l=>{for(const m of l){if(m.type==='attributes')quiet(m.target);else m.addedNodes.forEach(scan)}}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['title']});
 document.addEventListener('pointerdown',e=>{hush();if(shut&&!e.target.closest('.menu,.pick'))shut()},true);
 document.addEventListener('scroll',e=>{hush();if(shut&&!e.target.closest?.('.menu'))shut()},true);addEventListener('resize',()=>shut?.());
 document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;hush();const b=e.target.closest('[data-hint],.key,.back,.head button,.step button,.txt,.rail button');if(b)wait=setTimeout(()=>tell(b),450)});
 document.addEventListener('focusin',e=>{hush();if(e.target.matches(':focus-visible')&&e.target.closest('[data-hint],.key,.back,.head button,.step button,.txt,.rail button'))tell(e.target)});
 document.addEventListener('focusout',hush);
});

// Lists show only whole rows that fit. data-fit says where the newest row is: first, last, or lines for plain text.
addEventListener('DOMContentLoaded',()=>document.querySelectorAll('[data-fit]').forEach(el=>{
 const kind=el.dataset.fit,run=()=>{
  if(!el.offsetParent)return;
  if(innerWidth<900){[...el.children].forEach(c=>c.classList.remove('cut'));el.style.maxHeight='';return}
  if(kind==='lines'){el.style.maxHeight='';const l=parseFloat(getComputedStyle(el).lineHeight);el.style.maxHeight=Math.floor(el.parentElement.clientHeight/l)*l+'px';return}
  const c=getComputedStyle(el),room=el.clientHeight-parseFloat(c.paddingTop)-parseFloat(c.paddingBottom),kids=[...el.children];if(kind==='last')kids.reverse();
  kids.forEach(k=>k.classList.remove('cut'));const gap=kids.length>1?Math.max(0,Math.abs(kids[0].offsetTop-kids[1].offsetTop)-(kind==='last'?kids[1]:kids[0]).offsetHeight):0;
  let used=0,full=false;for(const k of kids){used+=k.offsetHeight+(used?gap:0);if(used>room+1)full=true;if(full)k.classList.add('cut')}
  if(kind==='last')el.scrollTop=0};
 new MutationObserver(run).observe(el,{childList:true});new ResizeObserver(run).observe(kind==='lines'?el.parentElement:el)}));
// Short notes from the engine appear over the scene, then leave.
addEventListener('DOMContentLoaded',()=>document.querySelectorAll('[data-toast]').forEach(e=>{let k=0;new MutationObserver(()=>{e.classList.add('up');clearTimeout(k);k=setTimeout(()=>e.classList.remove('up'),4200)}).observe(e,{childList:true,characterData:true,subtree:true})}));

// Art pixels. About 800 across, each one a whole number of screen pixels, never fewer than 2.
window.artFit=(box,canvas,raw)=>{
 const d=devicePixelRatio||1,P=Math.max(1,Math.round(box.clientWidth*d)),Q=Math.max(1,Math.round(box.clientHeight*d)),s=Math.max(2,Math.round(P/800)),w=Math.ceil(P/s),h=Math.ceil(Q/s);
 canvas.style.width=raw?'100%':w*s/d+'px';canvas.style.height=raw?'100%':h*s/d+'px';canvas.dataset.pixel=raw?'':s;
 return {w,h,s}};
window.artPhoto=canvas=>{ // a saved photo keeps its hard pixels
 const s=+canvas.dataset.pixel||1,o=document.createElement('canvas');o.width=canvas.width*s;o.height=canvas.height*s;const c=o.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(canvas,0,0,o.width,o.height);return o.toDataURL('image/png')};
})();
