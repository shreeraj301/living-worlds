// Shared behaviour for every world page. Loads before the engine.
(()=>{
const root=document.documentElement,embedded=parent!==window&&/[?&]embed\b/.test(location.search);
const $=s=>document.querySelector(s),up=m=>parent.postMessage({world:root.dataset.world,...m},location.origin);
if(embedded)root.classList.add('preview');
// The home page shows the floating island. The land around it appears once someone steps inside.
window.roaming=()=>!root.classList.contains('preview');
// Building a world takes a while. Waiting on this between two steps lets the page answer the mouse.
window.breathe=()=>new Promise(r=>setTimeout(r));

// The engines draw through requestAnimationFrame. Holding those callbacks puts a world to sleep.
let asleep=false,held=[];const raf=window.requestAnimationFrame.bind(window);
window.requestAnimationFrame=f=>raf(now=>asleep?held.push(f):f(now));
function sleep(on){
 if(asleep===on)return;asleep=on;
 if(!on){document.dispatchEvent(new Event('visibilitychange'));const list=held;held=[];list.forEach(f=>requestAnimationFrame(f))}
}
const soundOn=()=>$('#sound').getAttribute('aria-pressed')==='true';
const isDark=()=>!!$('html.dark,body.dark');
const remember=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{return null}};

addEventListener('DOMContentLoaded',()=>{
 // Tabs
 const tabs=[...document.querySelectorAll('.rail button')],panes=[...document.querySelectorAll('.pane')];
 const open=i=>{tabs.forEach((b,k)=>{b.setAttribute('aria-selected',k===i);b.tabIndex=k===i?0:-1});panes.forEach((p,k)=>p.hidden=k!==i);if(panes[i].dataset.open)$(panes[i].dataset.open).click()};
 tabs.forEach((b,i)=>{b.onclick=()=>open(i);b.onkeydown=e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();const n=(i+d+tabs.length)%tabs.length;open(n);tabs[n].focus()}});
 tabs.forEach((b,k)=>b.setAttribute('aria-selected',k===0));panes.forEach((p,k)=>p.hidden=k!==0);
 // Smaller tabs inside a section
 document.querySelectorAll('[data-swap]').forEach(g=>{const bs=[...g.children],go=i=>{bs.forEach((b,k)=>{b.setAttribute('aria-pressed',k===i);document.getElementById(b.dataset.show).hidden=k!==i})};bs.forEach((b,i)=>b.onclick=()=>go(i));go(0)});
 // Button rows that stand in for a longer list the engine owns
 const rows=[...document.querySelectorAll('[data-for]')].map(row=>{
  const list=document.getElementById(row.dataset.for),bs=[...row.children];
  bs.forEach((b,i)=>b.onclick=()=>{list.selectedIndex=i;list.dispatchEvent(new Event('change'));mark()});
  const mark=()=>bs.forEach((b,i)=>b.setAttribute('aria-pressed',i===list.selectedIndex));return mark});
 // Keys, the same in every world: Space pauses, C next camera, F cinema, M sound, Escape leaves cinema.
 addEventListener('keydown',e=>{
  if(root.classList.contains('preview')||e.ctrlKey||e.metaKey||e.altKey||$('dialog[open]'))return;
  const at=e.target.closest?.('button,a,input,select,textarea,.pick,[role=listbox]'),k=e.key.toLowerCase(),stop=()=>{e.preventDefault();e.stopImmediatePropagation()};
  if(k==='escape'){if($('.cine')){stop();$('#exit').click()}return}
  if(e.repeat)return;
  if(k===' '){if(!at){stop();$('#pause').click()}return}
  if(at?.matches('input:not([type=checkbox],[type=range]),select,textarea,.pick,[role=listbox]'))return;
  if(k==='m'){stop();$('#sound').click()}
  else if(k==='f'){stop();$($('.cine')?'#exit':'#cinema').click()}
  else if(k==='c'){stop();const c=$('#camera');c.selectedIndex=(c.selectedIndex+1)%c.options.length;c.dispatchEvent(new Event('change'))}
 },true);
 // In cinema the Exit button shows while the mouse moves
 let still;addEventListener('pointermove',()=>{if(!$('.cine'))return;root.classList.add('awake');clearTimeout(still);still=setTimeout(()=>root.classList.remove('awake'),2200)});
 // Moving between worlds
 document.addEventListener('click',e=>{const a=e.target.closest('a[data-go]');if(!a||!embedded||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();up({type:'go',to:a.dataset.go})});
 $('#theme').addEventListener('click',()=>setTimeout(()=>remember('living-worlds.theme',isDark()?'dark':'light')));
 const text=s=>$(s)?.textContent.trim()||'';
 let ready=false;
 function check(){
  if(!$('#loading').hidden)return;
  ready=true;
  const want=remember('living-worlds.theme');if(want&&(want==='dark')!==isDark())$('#theme').click();
  if(embedded)up({type:'ready'});
 }
 const watch=setInterval(()=>{if(!ready){check();return}if(asleep)return;rows.forEach(f=>f());
  if(embedded)up({type:'status',clock:text('#clock').slice(0,5),now:text('#ticker')})},ready?500:120);
 addEventListener('error',()=>{if(!ready&&embedded)up({type:'failed'})});
 addEventListener('message',e=>{
  if(!embedded||e.origin!==location.origin||e.source!==parent)return;const m=e.data;
  if(m.type==='sleep'||m.type==='wake')sleep(m.type==='sleep');
  if(m.type==='enter'){root.classList.remove('preview');sleep(false);$('.bar h1').focus({preventScroll:true})}
  if(m.type==='preview'){root.classList.add('preview');if(ready&&soundOn())$('#sound').click();if($('.cine'))$('#exit').click()}
 });
});
})();
