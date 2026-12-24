// One way of moving for every world.
// Drag turns. Right-drag, Shift and drag, or two fingers move. Scroll or pinch zooms to the cursor.
// W A S D or the arrow keys move, Q and E turn, + and - zoom, 0 or a double click goes back to the start.

// How far the camera's target slides for a drag of dx, dy screen pixels. Unit is world size per pixel.
export function slide(turn,tilt,unit,dx,dy){
 const s=Math.sin(turn),c=Math.cos(turn),v=dy*unit/Math.max(.25,Math.sin(tilt)),h=dx*unit;
 return [-c*h-s*v,s*h-c*v];
}
export const within=(x,z,r)=>{const d=Math.hypot(x,z);return d>r?[x*r/d,z*r/d]:[x,z]};

// w: {el, can, turn(px,py), move(px,py), zoom(k) returning the real factor, home, wake, ownDouble when the world has its own double click,
// cursorZoom when zooming should only sometimes slide towards the cursor}
export function steer(w){
 const el=w.el,can=w.can||(()=>true),wake=w.wake||(()=>{}),fingers=new Map;let grab=null,pair=null,done=new Set;
 const stop=e=>{e.stopImmediatePropagation();e.preventDefault()};
 const middle=()=>{const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]};
 function zoomAt(k,x,y){wake();const [cx,cy]=middle(),real=w.zoom(k)||1;if((w.cursorZoom||can)()&&Math.abs(real-1)>.0001)w.move((x-cx)*(1-real),(y-cy)*(1-real))}
 const spread=()=>{const [a,b]=[...fingers.values()];return {x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,d:Math.hypot(a[0]-b[0],a[1]-b[1])}};
 const opt={capture:true,passive:false};
 el.addEventListener('contextmenu',e=>e.preventDefault());
 el.addEventListener('pointerdown',e=>{
  if(e.target!==el)return;
  if(e.pointerType==='touch'){fingers.set(e.pointerId,[e.clientX,e.clientY]);if(fingers.size===2){pair=spread();fingers.forEach((_,id)=>done.add(id))}return}
  if(e.button===2||e.button===1||e.button===0&&e.shiftKey){stop(e);if(!can())return;grab={id:e.pointerId,x:e.clientX,y:e.clientY};el.setPointerCapture(e.pointerId);el.style.cursor='move';wake()}
 },opt);
 el.addEventListener('pointermove',e=>{
  if(grab&&e.pointerId===grab.id){stop(e);w.move(e.clientX-grab.x,e.clientY-grab.y);grab.x=e.clientX;grab.y=e.clientY;return}
  if(!fingers.has(e.pointerId))return;
  fingers.set(e.pointerId,[e.clientX,e.clientY]);
  if(pair&&fingers.size===2){stop(e);const now=spread();if(can())w.move(now.x-pair.x,now.y-pair.y);if(pair.d>8)zoomAt(now.d/pair.d,now.x,now.y);pair=now;wake()}
  else if(done.has(e.pointerId))stop(e);
 },opt);
 const end=e=>{
  if(grab&&e.pointerId===grab.id){stop(e);grab=null;el.style.cursor='';return}
  fingers.delete(e.pointerId);if(fingers.size<2)pair=null;
  // After two fingers, letting go must not count as a click
  if(done.delete(e.pointerId)&&e.type==='pointerup'){stop(e);el.dispatchEvent(new PointerEvent('pointercancel',{pointerId:e.pointerId,bubbles:true}))}
 };
 el.addEventListener('pointerup',end,opt);el.addEventListener('pointercancel',end,opt);
 el.addEventListener('wheel',e=>{if(e.target!==el)return;stop(e);const step=e.deltaMode?e.deltaY*24:e.deltaY;zoomAt(Math.exp(-Math.max(-240,Math.min(240,step))*(e.ctrlKey?.01:.0012)),e.clientX,e.clientY)},opt);
 if(w.home&&!w.ownDouble)el.addEventListener('dblclick',e=>{if(e.target===el){stop(e);wake();w.home()}},opt);

 // Keys. Held keys glide, so nothing jumps.
 const held=new Set,does={w:[0,1],s:[0,-1],a:[1,0],d:[-1,0],arrowup:[0,1],arrowdown:[0,-1],arrowleft:[1,0],arrowright:[-1,0]};let vx=0,vy=0,vt=0,last=0,going=false;
 const busy=e=>e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]')||e.target.closest?.('input,select,textarea,.pick,[role=tab],[role=listbox],[contenteditable]')&&e.target!==el;
 function glide(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;let x=0,y=0,t=0;
  for(const k of held){const d=does[k];if(d){x+=d[0];y+=d[1]}else t+=k==='q'?1:-1}
  const f=1-Math.exp(-dt*11);vx+=(x*620-vx)*f;vy+=(y*620-vy)*f;vt+=(t*260-vt)*f;
  if(can()){w.move(vx*dt,vy*dt);if(Math.abs(vt)>1)w.turn(vt*dt,0)}
  if(held.size||Math.abs(vx)+Math.abs(vy)+Math.abs(vt)>4)requestAnimationFrame(glide);else{going=false;vx=vy=vt=0}
 }
 addEventListener('keydown',e=>{
  if(document.documentElement.classList.contains('preview')||busy(e))return;const k=e.key.toLowerCase();
  if((does[k]||k==='q'||k==='e')&&can()){stop(e);wake();held.add(k);if(!going){going=true;last=performance.now();requestAnimationFrame(glide)}}
  else if(k==='+'||k==='='||k==='-'){stop(e);const [x,y]=middle();zoomAt(k==='-'?1/1.18:1.18,x,y)}
  else if(k==='0'&&w.home){stop(e);wake();w.home()}
 },true);
 addEventListener('keyup',e=>held.delete(e.key.toLowerCase()),true);addEventListener('blur',()=>held.clear());
}
