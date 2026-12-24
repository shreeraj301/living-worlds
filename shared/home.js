import {worlds} from './worlds.js';
const $=s=>document.querySelector(s),home=$('.home'),list=$('.list'),frames=$('.frames'),links=[...list.children],stills=[...document.querySelectorAll('.stage img')];
const canRun=matchMedia('(min-width:900px) and (prefers-reduced-motion:no-preference)'),mouse=matchMedia('(hover:hover)');
const url=w=>new URL(w.slug+'/',document.baseURI).href;
const KEEP=3,DWELL=200;
let at=-1,inside=false,timer=0,next=-1;
const running=new Map; // slug -> {frame,ready,used}

function show(i){
 if(i===at)return;at=i;const w=worlds[i];home.style.cursor='';
 links.forEach((a,k)=>k===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
 $('.foot h2').textContent=w.name;const go=$('.enter');go.href=links[i].href;go.target=w.go?'_blank':'';go.classList.toggle('out',!!w.go);
 stills[i].loading='eager';
 paint();clearTimeout(timer);timer=setTimeout(()=>start(w),DWELL);
}
function paint(){
 const w=worlds[at],r=running.get(w.slug),live=!!r?.ready;
 stills.forEach((s,k)=>{s.classList.toggle('on',k===at);s.classList.toggle('gone',k===at&&live)});
 for(const [slug,o] of running){const on=slug===w.slug;o.frame.classList.toggle('on',on);o.frame.inert=!(on&&inside);if(o.ready)send(o,on?'wake':'sleep')}
}
const send=(o,type,more)=>o.frame.contentWindow?.postMessage({type,...more},location.origin);
function start(w){
 if(!w.live||!(canRun.matches||inside))return;
 let r=running.get(w.slug);
 if(!r){
  const f=document.createElement('iframe');f.ariaLabel=w.name;f.allow='autoplay; fullscreen';f.src=url(w)+'?embed';f.inert=true;
  r={frame:f,ready:false};running.set(w.slug,r);frames.append(f);
 }
 r.used=performance.now();
 for(const [slug,o] of running)if(o!==r&&!o.ready){o.frame.remove();running.delete(slug)} // left before it was built
 while(running.size>KEEP){const [slug,o]=[...running].filter(([s])=>s!==worlds[at].slug).sort((a,b)=>a[1].used-b[1].used)[0];o.frame.remove();running.delete(slug)}
 paint();
}
// The tab shows the world you are in
const mark=n=>document.querySelectorAll('link[rel~=icon]').forEach(l=>l.href=l.href.replace(/[^/]+(\.\w+)$/,n+'$1'));
function enter(i,push=true){
 const w=worlds[i];
 if(!w.live||!canRun.matches){location.href=links[i].href;return}
 inside=true;menu(false);show(i);start(w);document.title=w.name+', Living Worlds';mark(w.slug);home.classList.add('inside');
 if(push)history.pushState({w:w.slug},'',url(w));
 for(const [s,o] of running)if(o.ready)send(o,s===w.slug?'enter':'preview');
 paint();if(running.get(w.slug).ready)running.get(w.slug).frame.focus();
}
function leave(){
 inside=false;home.classList.remove('inside');document.title='Living Worlds';mark('home');
 for(const o of running.values())if(o.ready)send(o,'preview');
 if(next>=0){show(next);next=-1}
 paint();links[at].focus({preventScroll:true});
}
addEventListener('message',e=>{
 if(e.origin!==location.origin)return;const m=e.data,r=running.get(m.world);if(!r||e.source!==r.frame.contentWindow)return;
 const i=worlds.findIndex(w=>w.slug===m.world);
 if(m.type==='ready'){r.ready=true;if(inside&&i===at){send(r,'enter');r.frame.inert=false;r.frame.focus()}paint()}
 if(m.type==='status'){links[i].querySelector('time').textContent=m.clock;links[i].querySelector('span span').textContent=m.now}
 if(m.type==='failed'&&inside&&i===at)location.href=links[i].href;
 if(m.type==='over')home.style.cursor=m.on?'var(--c-hand)':'';
 if(m.type==='go'){const to=worlds.findIndex(w=>w.slug===m.to);
  if(worlds[to]?.go&&!inside)show(to);else if(to<0||worlds[to].go){next=to;history.state?.w?history.back():leave()}else enter(to)}
});
addEventListener('popstate',()=>{const i=worlds.findIndex(w=>w.slug===history.state?.w);i<0?inside&&leave():enter(i,false)});
links.forEach((a,i)=>{
 a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!inside)show(i)});
 a.addEventListener('focus',()=>{if(!inside&&canRun.matches&&mouse.matches)show(i)});
 a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;const open=mouse.matches&&canRun.matches||i===at;if(open&&worlds[i].go)return;e.preventDefault();open?enter(i):show(i)});
});
list.addEventListener('keydown',e=>{const d={ArrowDown:1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();links[(at+d+links.length)%links.length].focus()});
// Before you step inside, the picture itself takes no clicks, so a world that has something to press is told where the mouse is.
for(const type of ['pointermove','click'])home.addEventListener(type,e=>{
 if(inside||!worlds[at].taps)return;const r=running.get(worlds[at].slug);if(!r?.ready)return;
 const off=e.target.closest('a,button,nav');if(off&&type==='click')return;send(r,type==='click'?'tap':'point',off?{x:-1,y:-1}:{x:e.clientX,y:e.clientY})});
$('.enter').addEventListener('click',e=>{if(worlds[at].go||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();enter(at)});
// The title turns over once when the site opens, and shows who made it. Pressing it turns it again and opens the links.
const who=$('#who'),me=$('#me'),brand=$('.brand');let turned=0;
const turn=on=>{clearTimeout(turned);brand.classList.toggle('over',on)};
const menu=on=>{turn(on);me.hidden=!on;who.setAttribute('aria-expanded',on)};
who.addEventListener('click',()=>menu(me.hidden));
addEventListener('pointerdown',e=>{if(!me.hidden&&!brand.contains(e.target))menu(false)});
addEventListener('blur',()=>{if(!me.hidden&&document.activeElement?.tagName==='IFRAME')menu(false)});
brand.addEventListener('keydown',e=>{if(e.key==='Escape'&&!me.hidden){menu(false);who.focus()}});
brand.addEventListener('focusout',e=>{if(!me.hidden&&e.relatedTarget&&!brand.contains(e.relatedTarget))menu(false)});
try{if(!sessionStorage.met&&matchMedia('(prefers-reduced-motion:no-preference)').matches){sessionStorage.met=1;turned=setTimeout(()=>{if(inside)return;turn(true);turned=setTimeout(()=>turn(false),2600)},1500)}}catch{}
show(Math.max(0,worlds.findIndex(w=>'#'+w.slug===location.hash)));
