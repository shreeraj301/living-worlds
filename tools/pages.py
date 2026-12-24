"""Writes index.html for the home page and for each world that has the shared interface."""
import json,re,pathlib
ROOT=pathlib.Path(__file__).resolve().parent.parent
W=[dict(slug=a,name=b,clock=c,now=d) for a,b,c,d in re.findall(r"slug:'(.*?)',name:'(.*?)',clock:'(.*?)',now:'(.*?)'",(ROOT/'shared/worlds.js').read_text())]
# The last one is the cafe. It is in the list, but it opens Buy Me a Coffee and has no page made here.
CAFE=W.pop(); COFFEE='https://buymeacoffee.com/madebyshreeraj'
assert len(W)==10 and CAFE['slug']=='flat-white'
# What search engines, tabs and shared links read. Every world has its own icon and its own picture.
SITE='https://living-worlds.shreerajnarwade.com/'
def head(title,desc,path,icon,up):
    e=lambda s:s.replace('&','&amp;').replace('"','&quot;')
    return f'''<title>{title}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{SITE}{path}">
<link rel="icon" href="{up}shared/icons/{icon}.svg" type="image/svg+xml"><link rel="alternate icon" href="{up}shared/icons/{icon}.png" type="image/png" sizes="48x48"><link rel="apple-touch-icon" href="{up}apple-touch-icon.png"><link rel="manifest" href="{up}site.webmanifest">
<meta name="theme-color" content="#101b2a"><meta name="author" content="Shreeraj Narwade">
<meta property="og:type" content="website"><meta property="og:site_name" content="Living Worlds"><meta property="og:title" content="{title}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{SITE}{path}">
<meta property="og:image" content="{SITE}shared/share/{icon}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{e(ALT[icon])}"><meta name="twitter:card" content="summary_large_image">'''
ALT={'home':'An oil rig on a floating square of sea. Dawn on the left turns into day, dusk and a starry night on the right.',**{w['slug']:w['name']+', a small pixel art world on a floating island' for w in W}}
P={'back':'M20 12H5M11 6l-6 6 6 6','photo':'M4 7h4l1.500-2.500h5L16 7h4v12H4zM15.500 13a3.500 3.500 0 1 1-7 0 3.500 3.500 0 1 1 7 0','cinema':'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5','next':'M9 5l7 7-7 7','enter':'M4 12h15M13 6l6 6-6 6','out':'M7 17 17 7M8 7h9v9'}
ic=lambda n:f'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"><path d="{P[n]}"/></svg>'
sw=lambda i,t,extra='',c='':f'<label class="sw">{t}{extra}<input type="checkbox" id="{i}"{c}></label>'
lab=lambda t,n='':f'<div class="lab"><span>{t}</span>{n}</div>'
sel=lambda i,t:f'<select id="{i}" aria-label="{t}"></select>'
grp=lambda t,body,n='':f'<div>{lab(t,n)}{body}</div>'
seasons='<div class="seg" data-for="season" role="group" aria-label="Season"><button>Spring</button><button>Summer</button><button>Autumn</button><button>Winter</button></div>'
def world(slug,desc,html,scene,view,stage,board,panes,extra=''):
    k=[w['slug'] for w in W].index(slug); w=W[k]; nx=W[(k+1)%10]
    return f'''<!doctype html>
<html lang="en" data-world="{slug}"{html}>
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
{head(w['name']+', Living Worlds',desc,slug+'/',slug,'../')}
<link rel="preload" href="../shared/fonts/Field.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="../shared/base.css"><link rel="stylesheet" href="../shared/world.css"><link rel="stylesheet" href="../shared/ui.css"><link rel="stylesheet" href="world.css">
<script type="importmap">{{"imports":{{"three":"../shared/three.module.js"}}}}</script>
<script src="../shared/ui.js"></script><script src="../shared/parts.js"></script><script src="../shared/shell.js"></script>
</head>
<body>
<div class="w">
<section class="scene" id="{scene}" aria-label="Scene">
<div class="view" id="{view}">{stage}
<div class="load" id="loading">Loading {w['name']}</div>
<div class="bar top"><a class="back" href="../#{slug}" data-go="home" aria-label="All worlds"><svg aria-hidden="true" viewBox="-1 -1 10 9" shape-rendering="crispEdges"><path d="M3 0h1v2h4v3h-4v2h-1v-1h-1v-1h-1v-1h-1v-1h1v-1h1v-1h1z"/></svg></a><h1 class="name" tabindex="-1">{w['name']}</h1>
<button class="key" id="shot" aria-label="Save a photo">{ic('photo')}</button><button class="key" id="cinema" aria-label="Cinema mode">{ic('cinema')}</button></div>
<button class="btn leave" id="exit">Exit</button>
<div class="bar low">{LOW}</div>
</div>
<div class="board">{board}</div>
</section>
<aside class="panel" aria-label="Controls">
<div class="head"><a href="../{nx['slug']}/" data-go="{nx['slug']}"><span>Next: {nx['name']}</span>{ic('next')}</a><button id="sound" aria-label="Turn sound on"></button><button id="theme" aria-label="Switch to dark"></button></div>
<div class="rail" role="tablist" aria-label="Control sections" aria-orientation="vertical">{''.join(f'<button role="tab" id="t{i}" aria-controls="p{i}" data-icon11="{a}">{t}</button>' for i,(a,t,_,_2) in enumerate(panes))}</div>
{''.join(f'<div class="pane" role="tabpanel" id="p{i}" aria-labelledby="t{i}"{o}>{b}</div>' for i,(_,_2,o,b) in enumerate(panes))}
</aside>
</div>
<div hidden>{extra}</div>
<script type="module" src="world.js"></script>
</body>
</html>
'''
def cells(a,b,c): return f'<div>{a}</div><div>{b}</div><div>{c}</div>'
act=lambda i,t,do,pr:f'<select id="{i}" aria-label="{t}" data-as="menu" data-does="{do}" data-prompt="{pr}"></select>'
grow=lambda t,body,n='':f'<div class="grow">{lab(t,n)}{body}</div>'
note=lambda i:f'<span class="note" id="{i}"></span>'
# ---- Sections every world has, written once. A world only passes what is its own.
LOW='<div class="box" role="group" aria-label="Speed"><button class="txt" id="pause" aria-label="Pause"></button>'+''.join(f'<button id="speed{n}">{n}×</button>' for n in (1,2,5,10))+'</div><div class="pair"><select id="camera" aria-label="Camera" data-as="menu"></select><div class="box step"><button id="minus" aria-label="Zoom out">−</button><button id="plus" aria-label="Zoom in">+</button></div></div>'
SKY=('sky','Sky','','<div>'+lab('Time of day','<output id="nowAt"></output>')+'<input type="range" id="hour" min="0" max="1439" aria-label="Time of day"></div>'
  +grow('Weather','<select id="weather" aria-label="Weather" data-as="sky"></select>',note('air'))
  +grp('Season',seasons+'<div hidden>'+sel('season','Season')+'</div>')
  +grp('Wind','<button class="btn full1" id="turnWind">Turn the wind</button>',note('windNow')))
def auto(extra=''): return ('auto','Auto','',grp('Scene',act('preset','Scene','#setScene','Choose a scene'))
  +'<div class="grow">'+lab('Runs by itself')+'<div class="rows">'+sw('evolve','Changing weather')+sw('clockrun','The day goes by')+sw('extended','Extended world')+sw('cuts','Moving camera in cinema')+'</div></div>'
  +grp('Make something happen','<div class="stack">'+act('event','Event','#trigger','Start an event')+extra+'</div>')+'<p class="fine" id="eventNow"></p>')
def radio(mix): return ('radio','Radio','','<div class="seg" data-swap role="group" aria-label="Radio"><button data-show="rc">Calls</button><button data-show="rm">Sound mix</button></div>'
  +'<div class="grow part leaf" id="rc">'+grp('Channel','<select id="channel" aria-label="Channel" data-as="buttons" data-cols="2"></select>')+'<div class="log" id="feed" role="log" aria-label="Radio calls" data-fit="first"></div>'+grp('Listen from','<select id="listen" aria-label="Listen from" data-as="menu"></select>')+sw('subs','Radio subtitles')+'</div>'
  +'<div class="grow part leaf" id="rm"><div>'+''.join(f'<label class="mix">{t}<input id="{i}" type="range" min="0" max="100"><output></output></label>' for i,t in [('vol','All')]+[('mix-'+a,b) for a,b in mix])+'</div>'+grp('Playing on','<select id="profile" aria-label="Playing on" data-as="buttons"></select>')+'</div>')
def view(*play): return ('view','View','',grp('Turn the world','<div class="two"><button class="btn" id="left">Turn left</button><button class="btn" id="right">Turn right</button></div>')
  +grp('Drawn as','<div class="seg" role="group" aria-label="Drawn as"><button id="pixel">Pixel art</button><button id="raw">3D art</button></div>')+sw('gentle','Reduced motion')
  +'<div class="grow guide">'+lab('How to play')+'<div class="fine">'+''.join(f'<p>{x}</p>' for x in play)+'<p>Drag to turn, right-drag to move, scroll to zoom. Double click resets.</p><p>Space pauses, C changes the camera, F is cinema, M is sound.</p></div></div>')
def log(place,**tabs):
    names=list(tabs); return ('log','Log','','<div class="seg" data-swap role="group" aria-label="Log">'+''.join(f'<button data-show="{k}">{tabs[k][0]}</button>' for k in names)+'</div>'
  +''.join(f'<div class="grow" id="{k}">{tabs[k][1]}</div>' for k in names)
  +'<div><div class="two"><button class="btn" id="save">Save</button><button class="btn" id="fresh">Start fresh</button><button class="btn" id="export">Save a file</button><button class="btn" id="import">Open a file</button></div><p class="fine" id="saveNote" role="status" style="margin-top:10px">Saves stay in this browser.</p></div>')
EVERY=lambda place:f'<button id="setScene"></button><button id="trigger"></button><input type="file" accept=".json" id="infile" aria-label="{place} file">'

cross=world('crosswind','A pixel art airfield that runs itself. Work the tower, follow a flight or watch the day go by.',
 '','frame','stage',
 '<canvas id="sky" tabindex="0" aria-label="Crosswind airfield. Drag to turn, scroll to zoom, click an aircraft to send it."></canvas><button class="btn float" id="stopFollow" hidden></button><canvas id="gauges" width="530" height="100" aria-hidden="true" hidden></canvas><div class="say" id="glassHUD" hidden></div><div class="say" id="caption" hidden></div><div class="say toast" id="note" role="status" data-toast></div><span class="tip" id="tip" hidden></span>',
 cells('<div class="k">Departures</div><b class="v" id="dep">00</b>','<b class="t" id="clock">10:00</b><span class="n" id="ticker">All aircraft parked</span>','<div class="k">Arrivals</div><b class="v" id="arr">00</b>'),[
 SKY,
 auto(),
 ('flights','Flights','',grp('Tower','<div class="seg" id="dispatch" role="group" aria-label="Tower"><button>Manual</button><button id="auto">Auto</button></div>','<span class="note" id="opState"></span>')
  +'<div>'+lab('Traffic')+'<div class="seg" id="demand" role="group" aria-label="Traffic" hidden><button>Quiet</button><button>Normal</button><button>Busy</button></div></div>'
  +grow('Aircraft','<div class="rows" id="planes"></div>')+'<div class="stack"><button class="btn primary" id="send">Send one up</button>'+act('visitor','Visitor','#invite','Invite a visitor')+'</div>'),
 ('tower','Tower',' data-open="#tabs button:nth-child(2)"',grp('Runway','<select id="runChoice" aria-label="Runway"><option>By wind</option><option>09</option><option>27</option></select>')
  +grp('Open','<select id="hours" aria-label="Opening hours"><option>All day</option><option>06 to 22</option><option>09 to 22</option></select>')
  +sw('clearance','Approve departures')+grow('Clearances','<div class="rows" id="trafficList"></div>')),
 ('plan','Plan',' data-open="#tabs button:nth-child(2)"','<div class="grow">'+lab('Schedule a flight')+'<div class="spread">'+sel('scheduleAircraft','Aircraft to schedule')+'<select id="offset" aria-label="When"><option value="15">15 sec</option><option value="60">1 min</option><option value="180">3 min</option></select><button class="btn primary" id="book">Schedule</button></div></div>'
  +'<div class="grow">'+lab('Move an arrival')+'<div class="spread">'+sel('arrival','Arrival')+'<select id="gate" aria-label="Stand" data-cols="2"></select>'+'<button class="btn" id="reassign">Assign stand</button></div></div>'),
 ('radar','Radar',' data-open="#tabs button:nth-child(1)"','<canvas id="scope" width="640" height="354" aria-label="Radar. Click a track to inspect it."></canvas><select id="target" aria-label="Aircraft to inspect" data-as="menu"></select><div class="grow"><div class="rows" id="numbers" data-fit="first"></div></div><div class="two actions"><button id="track">Follow</button><button id="collect">Log sighting</button></div>'+sw('spotSwitch','Click to inspect')),
 radio([('aircraft','Aircraft'),('weather','Weather'),('field','Ground'),('radio','Radio')]),
 view('Click a parked aircraft to send it out. Click a flying one for a low pass.','Click the windsock to turn the wind.'),
 log('field',lb=('Board','<p class="fine" id="noBoard">Turn the tower to Auto to see planned flights.</p><section id="strip" hidden><div id="strips"></div><p class="fine totals"><span><b id="legs">0</b> flights</span><span><b id="circuits">0</b> touch and go</span><span><b id="misses">0</b> go-arounds</span></p></section>'),lf=('Field','<div class="log" id="history" role="log" aria-label="Field log" data-fit="first"></div>'),lr=('Hours','<div class="rows" id="records" data-fit="first"></div>'),ls=('Seen','<div class="rows" id="seen" data-fit="first"></div>'))],
 EVERY('Field')+'<div id="tabs"><button></button><button></button><button></button></div><button id="invite"></button><button id="spotMode"></button><p id="audioNote"></p><input type="checkbox" id="palette" checked><input type="checkbox" id="dither" checked><input type="checkbox" id="outline" checked>')
(ROOT/'crosswind/index.html').write_text(cross,encoding='utf8')

light=world('first-light','A pixel art observatory in the Alps. Follow the night shift, open the domes and track the sky.',
 '','stage','view',
 '<div class="say" id="caption" hidden></div><div class="say toast" id="note" role="status" data-toast></div>',
 cells('<div class="k">Road</div><b class="v s" id="sub"></b>','<b class="t" id="clock">16:17</b><span class="n" id="ticker"></span>','<div class="k">Dome and laser</div><b class="v s" id="lock"></b>'),[
 SKY,
 auto(),
 ('crew','Crew','','<div>'+lab('Take a role')+sel('role','Role')+'</div><div class="grow"><div id="commands" class="stack"></div></div>'),
 ('units','Units','',grp('Unit',sel('unit','Unit'))+'<div class="grow"><div class="rows" id="stats"></div></div>'),
 ('station','Station','','<div class="grow">'+lab('On the ridge')+'<div class="rows" id="met"></div></div><div>'+lab('Seeing over time','<span class="note">arcseconds</span>')+'<canvas width="560" height="100" id="seeing" aria-label="Seeing over time"></canvas></div>'),
 ('stars','Stars','','<div class="scopebox"><canvas id="scope" width="240" height="240" aria-label="All-sky camera"></canvas></div><div class="grow"><div class="rows" id="obs"></div></div><div>'+lab('Road')+'<canvas width="560" height="70" id="strip" aria-label="Vehicles on the road"></canvas><div class="fine" id="bays"></div></div>'),
 radio([('air','Weather'),('machine','Machines'),('road','Road'),('speech','Radio')]),
 view('Click a dome to send it to a new target.','Click the balloon deck, the dish or a vehicle to follow it.'),
 log('ridge',lh=('Ridge','<div class="log" id="history" role="log" aria-label="Ridge log" data-fit="first"></div>'),lt=('Tonight','<div id="schedule"></div><div class="rows" id="hours"></div>'),lc=('Found','<div class="rows" id="archive" data-fit="first"></div>'),lp=('People','<div class="rows" id="people" data-fit="first"></div>'))],
 EVERY('Ridge'))
light=light.replace('<select id="role" aria-label="Role"></select>','<select id="role" aria-label="Role"><option value="0">Summit runs itself</option><option value="1">Lead astronomer</option><option value="2">Observatory director</option><option value="3">Night photographer</option></select>')
(ROOT/'first-light/index.html').write_text(light,encoding='utf8')

hot=world('hot-metal','A pixel art steel works in its own valley. Tap the furnace, carry the ladle and pour, or let the crew run the shift.',
 '','stage','view',
 '<div class="say" id="caption" hidden></div><div class="say toast" id="note" role="status" data-toast></div>',
 cells('<div class="k">Heat</div><b class="v" id="heat">402</b>','<b class="t" id="clock">06:12</b><span class="n" id="ticker">Heat 402, ready to tap</span>','<div class="k">Steel cast</div><b class="v" id="cast">0 t</b>'),[
 SKY,
 auto(),
 ('heat','Heat','','<div>'+lab('This heat')+'<ol class="steps" id="steps">'+''.join(f'<li>{x}</li>' for x in ('Ready','Tap','Carry','Pour','Slag','Cool','Roll'))+'</ol></div><p class="fine" id="stepNow"></p>'
  +grow('Coming up','<div class="rows" id="schedule"></div>')+'<div class="two"><button class="btn primary" id="pour">Pour now</button><button class="btn" id="quench">Quench coke</button></div>'),
 ('bays','Bays','',grow('Pour into','<div class="bays">'+''.join(f'<button data-bay><b>Bay {n}</b><span></span><i></i></button>' for n in (1,2,3))+'</div>')
  +grow('Crane','<div class="rows" id="crane"></div>')+sw('hold','Hold all lifts')+grp('Pace','<select id="cadence" aria-label="Pace"><option>Slow</option><option selected>Normal</option><option>Fast</option></select>')),
 ('yard','Yard','','<canvas id="map" width="640" height="376" aria-label="Map of the works with the crane, bays, trucks and train"></canvas>'
  +grow('On site','<div class="rows" id="stock"></div>')+'<div class="two"><button class="btn" id="rail">Send the train</button><button class="btn" id="scrap">Order scrap</button></div>'),
 ('units','Units','',grp('Machine','<select id="unit" aria-label="Machine" data-as="menu"></select>')+'<div class="grow"><div class="rows" id="inspect"></div></div><button class="btn primary" id="follow">Watch it</button>'),
 radio([('air','Weather'),('machine','Machines'),('metal','Steel'),('speech','Radio')]),
 view('Click a casting bay to pour there next.','Click the quench tower for a cloud of steam, or the windsock to turn the wind.'),
 log('works',lc=('Works','<div class="log" id="history" role="log" aria-label="Shift log" data-fit="first"></div>'),lt=('Totals','<div class="rows" id="totals"></div>'))],
 EVERY('Works'))
(ROOT/'hot-metal/index.html').write_text(hot,encoding='utf8')

sea=world('slack-water','A pixel art harbour with a real tide. Lift the bridge, land the catch and bring the boats in.',
 '','stage','view',
 '<canvas id="sky" aria-hidden="true"></canvas><canvas id="sea" tabindex="0" aria-label="Slack Water harbour. Drag to turn, right-drag to move, scroll to zoom, click a boat to pick it."></canvas><canvas id="glass" aria-hidden="true"></canvas><div class="say" id="caption" hidden></div><div class="say toast" id="note" role="status" data-toast></div><div class="card" id="card" hidden><b id="cardName"></b><p id="cardText"></p><div><button id="cardGo">Watch</button><button id="cardClose">Close</button></div></div>',
 cells('<div class="k">Going out</div><b class="v s" id="out"></b>','<b class="t" id="clock">08:36</b><span class="n" id="ticker">Gannet due at 08:39</span>','<div class="k">Coming in</div><b class="v s" id="in"></b>'),[
 SKY,
 auto(),
 ('ships','Boats','',grow('Ten boats','<div class="fleet" id="fleet"></div>','<span class="note" id="count"></span>')+'<div class="two"><button class="btn primary" id="send">Let it go first</button><button class="btn" id="watch">Watch it</button></div>'),
 ('radar','Radar','','<canvas id="radar" width="270" height="200" aria-label="Radar. Click a boat to pick it."></canvas>'
  +'<div>'+lab('Boat','<span class="note" id="lane"></span>')+'<select id="target" aria-label="Boat" data-as="menu"></select></div><div class="grow"><div class="rows" id="stats"></div></div><div class="two"><button class="btn" id="horn">Sound its horn</button><button class="btn" id="spot">Log a sighting</button></div>'),
 ('bridge','Bridge','','<div>'+lab('Lifting bridge','<span class="note" id="spanNow"></span>')+'<canvas id="span" width="270" height="122" aria-label="The bridge from the side, with its road, gates and the boat in the channel"></canvas></div>'
  +'<div class="two"><button class="btn primary" id="raise">Raise</button><button class="btn" id="lower">Lower</button></div><div class="grow"><div class="rows" id="spanRows"></div></div>'+sw('hold','Hold all boats')+'<button class="btn" id="foghorn">Sound the foghorn</button>'),
 ('tide','Tide','','<div>'+lab('Water level','<span class="note" id="levelNow"></span>')+'<canvas id="curve" width="270" height="92" aria-label="Water level from two hours ago to fourteen hours ahead"></canvas></div>'
  +'<div class="grow"><div class="rows" id="tideRows"></div></div><button class="btn primary" id="turnTide">Turn the tide</button><p class="fine">The current pushes every boat sideways. Coaster-4 sits so deep that it waits for enough water.</p>'),
 ('quay','Quay','','<div>'+lab('The catch')+'<ol class="steps" id="steps">'+''.join(f'<li>{x}</li>' for x in ('Hold','Hoist','Carry','Auction','Store','Sold'))+'</ol></div><p class="fine" id="lotNow"></p>'
  +'<div class="grow"><div class="rows" id="store"></div></div>'+sw('keep','Keep the next catch on ice')
  +'<div><div class="two"><button class="btn primary" id="callBoat">Call Gannet</button><button class="btn" id="book">Book in 30 min</button><button class="btn" id="lorry">Send the lorry</button><button class="btn" id="ice">Order ice</button></div></div>'
  +grp('Ferry leaves every','<div class="seg" id="ferry" role="group" aria-label="Ferry leaves every"><button>15 min</button><button>30 min</button><button>1 hour</button></div>')),
 radio([('motor','Engines'),('water','Water'),('air','Weather'),('machine','Machines'),('wild','Animals'),('crowd','People'),('music','Music'),('vhf','Radio')]),
 view('Click a boat, a person or a van to see what it is doing.','Click the picked boat again to sound its horn.'),
 log('harbour',lh=('Harbour','<div class="log" id="history" role="log" aria-label="Harbour log" data-fit="first"></div>'),lp=('People','<div class="rows" id="people"></div>'+grp('Follow a story','<select id="trail" aria-label="Follow a story" data-as="buttons" data-cols="2"></select>')),lw=('Weather','<div class="rows short" id="past" data-fit="first"></div>'))],
 EVERY('Harbour'))
(ROOT/'slack-water/index.html').write_text(sea,encoding='utf8')

rift=world('mind-the-rift','A pixel art station where every platform leads to another world. Open the ring, bring the trains in and ride one through.',
 '','stage','scene',
 '<canvas id="screen" tabindex="0" aria-label="Mind the Rift station. Drag to turn, right-drag to move, scroll to zoom, click a train, a person or a truck to pick it."></canvas><div class="say" id="caption" hidden></div><div class="say toast" id="note" role="status" data-toast></div><div class="card" id="card" hidden><b id="cardName"></b><p id="cardText"></p><div><button id="cardGo">Watch</button><button id="cardClose">Close</button></div></div>',
 cells('<div class="k">Train</div><b class="v s" id="train"></b>','<b class="t" id="clock">08:13</b><span class="n" id="ticker">Seal check</span>','<div class="k">Ring</div><b class="v s" id="ring"></b>'),[
 SKY,
 auto('<button class="btn primary" id="fix" hidden></button>'),
 ('trains','Trains','',grow('Timetable','<div class="fleet" id="trains"></div>','<span class="note" id="berthed"></span>')
  +grp('Which train comes next','<select id="destination" aria-label="Which train comes next" data-as="menu"></select>')+'<div class="two"><button class="btn primary" id="ride">Ride through</button><button class="btn" id="chase">Watch it</button></div>'),
 ('ring','Ring','','<div>'+lab('The ring','<span class="note" id="ringNow"></span>')+'<canvas id="ringArt" width="270" height="150" aria-label="The ring from the track, with its twelve blades and its charge"></canvas></div>'
  +'<div class="two"><button class="btn primary" id="openRing">Open it</button><button class="btn" id="flip">Swap the order</button></div>'+sw('held','Hold it shut')+'<div class="grow"><div class="rows" id="ringRows"></div></div>'
  +grp('Power','<div class="seg" id="power" role="group" aria-label="Power"><button>Saving</button><button>Normal</button><button>High</button></div>')),
 ('rails','Yard','','<div>'+lab('From above','<span class="note" id="roadNow"></span>')+'<canvas id="yard" width="270" height="136" aria-label="Map of the yard with its rails, road, trains, trucks and people"></canvas></div>'
  +'<div class="grow"><div class="rows" id="yardRows"></div></div>'+grp('Next train goes to platform','<div class="seg" id="berth" role="group" aria-label="Next train goes to platform"><button>Any</button><button>1</button><button>2</button><button>3</button></div>')
  +'<div class="two"><button class="btn" id="washNext">Extra wash</button><button class="btn" id="coolantIn">Order coolant</button></div>'),
 ('realms','Realms','','<div>'+lab('Visit the far platform')+'<div class="fleet" id="realms"></div></div><div class="grow">'+lab('<span id="farName"></span>')+'<div class="rows" id="farRows"></div></div><button class="btn" id="homeView">Come back</button>'),
 ('crew','Crew','','<div class="seg" data-swap role="group" aria-label="Crew"><button data-show="cp">People</button><button data-show="ct">Trouble</button></div>'
  +'<div class="grow part leaf" id="cp">'+grp('On shift','<select id="person" aria-label="Person" data-as="menu"></select>')+'<div class="rows push" id="personRows"></div><div class="two"><button class="btn primary" id="follow">Follow</button><button class="btn" id="walk">Go on foot</button></div></div>'
  +'<div class="grow part leaf" id="ct"><div class="rows push">'+''.join(sw('block_'+k,t) for k,t in (('scanner','Scanner out'),('fitter','Fitter late'),('stairs','Stairs blocked'),('relief','Relief late'),('door','Platform door stuck')))+sw('sand','Sand on the rails')+sw('empty','Next train runs empty')+'</div><div>'+lab('Slope of the track','<span class="note" id="gradeNow"></span>')+'<input type="range" id="grade" min="-8" max="8" step="1" aria-label="Slope of the track"></div><p class="fine">Trains brake later on wet rails, on ice and downhill.</p></div>'),
 radio([('engine','Machines'),('weather','Weather'),('life','Animals'),('music','Music'),('speech','Radio')]),
 view('Click the ring to open it, or the windsock to turn the wind.','Click a train, a person or a truck to see what it is doing.'),
 log('station',lh=('Station','<div class="log" id="history" role="log" aria-label="Station log" data-fit="first"></div>'),ls=('Stories',lab('What events left behind',note('found'))+'<div class="rows" id="stories" data-fit="first"></div>'))],
 EVERY('Station'))
(ROOT/'mind-the-rift/index.html').write_text(rift,encoding='utf8')

wyv=world('wyvern-post','A pixel art mountain post where wyverns carry the mail. Send them out, turn the ramp to the wind or ride along.',
 '','stage','scene',
 '<canvas id="screen" tabindex="0" aria-label="Wyvern Post. Drag to turn, right-drag to move, scroll to zoom, click a wyvern to pick it, click the windsock to turn the wind."></canvas><div class="say" id="caption" hidden></div><div class="say toast" id="note" role="status" data-toast></div><div class="card" id="card" hidden><b id="cardName"></b><p id="cardText"></p><div><button id="cardSend">Send out</button><button id="cardGo">Follow</button><button id="cardClose">Close</button></div></div>',
 cells('<div class="k">Going out</div><b class="v s" id="outval"></b>','<b class="t" id="clock">08:32</b><span class="n" id="ticker">The ramp is clear</span>','<div class="k">Coming in</div><b class="v s" id="inval"></b>'),[
 SKY,
 auto(),
 ('wyvern','Flights','',grow('The ten mounts','<div class="fleet" id="fleet" role="group" aria-label="The ten mounts"></div>','<span class="note" id="flying"></span>')
  +'<div class="two"><button class="btn primary" id="send">Send out</button><button class="btn" id="watch">Follow</button></div>'),
 ('mount','Mount','','<div>'+lab('Right now','<span class="note" id="mountNow"></span>')+'<canvas id="mountArt" width="270" height="112" aria-label="The chosen mount"></canvas></div>'
  +'<select id="mount" aria-label="Mount" data-as="menu"></select><div class="grow"><div class="rows" id="mountRows"></div></div><div class="two"><button class="btn primary" id="send2">Send out</button><button class="btn" id="watch2">Follow</button></div>'),
 ('ramp','Ramp','','<div class="two"><button class="btn primary" id="next">Send next</button><button class="btn" id="round">Wave one off</button></div>'
  +sw('manual','Nobody leaves without me')+'<div class="grow"><div class="rows" id="rampRows"></div></div>'
  +grp('Give a roost','<div class="seg" id="roost" role="group" aria-label="Give a roost to the one circling"><button>1</button><button>2</button><button>3</button></div>','<span class="note" id="waiting"></span>')
  +'<button class="btn" id="flip">Turn the ramp round</button>'),
 ('map','Map','','<div>'+lab('The ridge from above')+'<canvas id="map" width="270" height="168" aria-label="Map of the ridge with the ramp, the rising air and every wyvern in the sky"></canvas></div>'
  +'<div class="grow"><div class="rows" id="mapRows"></div></div><p class="fine">Gold rings are rising air. The wyverns climb there before they set off.</p>'),
 ('keep','Keep','','<div>'+lab('In the keep')+'<canvas id="larder" width="270" height="112" aria-label="Meat on hooks, water barrels and the letters waiting"></canvas></div>'
  +'<div class="grow"><div class="rows" id="keepRows"></div></div><div class="two"><button class="btn primary" id="express">Express letter</button><button class="btn" id="restock">Restock</button><button class="btn" id="pageant">Pageant</button><button class="btn" id="drill">Fire drill</button></div>'),
 radio([('air','Weather'),('beasts','Wyverns'),('speech','Radio')]),
 view('Click a wyvern to see what it is doing, then send it out or follow it.','Click the windsock to turn the wind. The ramp turns with it.'),
 log('post',lh=('Post','<div class="log" id="history" role="log" aria-label="Post log" data-fit="first"></div>'),ls=('Deliveries',lab('Bags delivered',note('found'))+'<div class="rows" id="routes" data-fit="first"></div>'))],
 EVERY('Post'))
(ROOT/'wyvern-post/index.html').write_text(wyv,encoding='utf8')

# Newer worlds keep their own page in tools/pages/<slug>.py and their own icons in tools/icons/<slug>.json
u=(ROOT/'shared/ui.js').read_text(encoding='utf8'); marks=('/*world icons*/\n','/*end world icons*/')
own={k:v for f in sorted((ROOT/'tools/icons').glob('*.json')) for k,v in json.loads(f.read_text(encoding='utf8')).items()}
for k,v in own.items(): assert len(v)==11 and all(len(r)==11 for r in v),('icon must be 11 by 11',k)
new=u[:u.index(marks[0])+len(marks[0])]+''.join(f"'{k}':{json.dumps(v,separators=(',',':'))},\n" for k,v in own.items())+u[u.index(marks[1]):]
if new!=u: (ROOT/'shared/ui.js').write_text(new,encoding='utf8')
NEW=[]
for f in sorted((ROOT/'tools/pages').glob('*.py')):
    exec(compile(f.read_text(encoding='utf8'),str(f),'exec'),globals()); NEW.append(f.stem); (ROOT/f.stem/'index.html').write_text(page,encoding='utf8')
rows='\n'.join(f'<a href="{w["slug"]}/"><time>{w["clock"]}</time><span><b>{w["name"]}</b><span>{w["now"]}</span></span></a>' for w in W)+f'\n<a href="{COFFEE}" target="_blank" rel="noopener"><time>{CAFE["clock"]}</time><span><b>{CAFE["name"]}</b><span>{CAFE["now"]}</span><span class="sr">Buy me a coffee, opens in a new tab</span></span></a>'
imgs='\n'.join(f'<img src="shared/stills/{w["slug"]}.webp" alt=""{" data-art" if w["slug"] in ("crosswind","slack-water","first-light","hot-metal","mind-the-rift","wyvern-post","flat-white",*NEW) else ""} decoding="async"{" class=on fetchpriority=high" if i==0 else " fetchpriority=low"}>' for i,w in enumerate([*W,CAFE]))
links=''.join(f'<a href="{u}" target="_blank" rel="me noopener">{n}</a>' for n,u in (('Portfolio','https://shreerajnarwade.com/'),('GitHub','https://github.com/shreeraj301'),('LinkedIn','https://www.linkedin.com/in/shreerajnarwade301/'),('X','https://x.com/_shreeraj__'),('Instagram','https://www.instagram.com/madebyshreeraj/')))
(ROOT/'index.html').write_text(f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
{head('Living Worlds','Ten small pixel art worlds that run by themselves in your browser. Pick one, change the weather, move the clock and look around.','','home','')}
<base href="./">
<link rel="preload" href="shared/fonts/Field.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="shared/base.css"><link rel="stylesheet" href="shared/home.css"><link rel="stylesheet" href="shared/ui.css">
<script src="shared/ui.js"></script>
</head>
<body>
<main class="home">
<div class="frames"></div>
<section class="stage" aria-label="Selected world">
{imgs}
<div class="brand"><h1><button id="who" aria-expanded="false" aria-controls="me"><span class="sr">Living Worlds, by Shreeraj Narwade</span><span class="turn name" aria-hidden="true"><span>Living Worlds</span><span aria-hidden="true">Shreeraj Narwade</span></span><span class="turn by" aria-hidden="true"><span>by Shreeraj Narwade</span><span aria-hidden="true">made Living Worlds</span></span></button></h1>
<nav id="me" aria-label="Shreeraj Narwade" hidden>{links}<a href="credits/">Credits</a><a href="{COFFEE}" target="_blank" rel="noopener">Buy me a coffee</a></nav></div>
<div class="foot"><h2 aria-live="polite">Crosswind</h2><a class="enter" href="crosswind/"><span class="here">Enter{ic('enter')}</span><span class="there">Buy me a coffee{ic('out')}</span></a></div>
</section>
<nav class="list" aria-label="Worlds">
{rows}
</nav>
</main>
<script type="module" src="shared/home.js"></script>
</body>
</html>
''',encoding='utf8')
(ROOT/'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {SITE}sitemap.xml\n')
(ROOT/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'<url><loc>{SITE}{s}</loc></url>\n' for s in ['',*[w['slug']+'/' for w in W]])+'</urlset>\n')
(ROOT/'404.html').write_text(f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>No world here, Living Worlds</title><meta name="robots" content="noindex">
<base href="/">
<link rel="icon" href="shared/icons/home.svg" type="image/svg+xml">
<link rel="stylesheet" href="shared/base.css"><link rel="stylesheet" href="shared/home.css"><link rel="stylesheet" href="shared/lost.css">
</head>
<body>
<main class="lost">
<div class="adrift" aria-hidden="true"><img src="shared/icons/home.svg" alt=""></div>
<div class="say"><h1 class="name">No world here</h1><p>This one drifted off, or the address has a typo.</p><a class="enter" href="./">See all ten worlds{ic('enter')}</a></div>
</main>
</body>
</html>
''',encoding='utf8')
(ROOT/'credits').mkdir(exist_ok=True); A=lambda u,t:f'<a href="{u}">{t}</a>'; BY=A('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0'); PIPER=A('https://github.com/rhasspy/piper','Piper')
CREDITS=[('Design','Shreeraj Narwade.'),
 ('3D engine',A('https://threejs.org','three.js')+' r160, MIT licence.'),
 ('Typeface',A('https://github.com/simpals/onest','Onest')+' by the Onest Project Authors, SIL Open Font License.'),
 ('Voices, T Minus',f"{PIPER}, trained on the {A('https://datashare.ed.ac.uk/handle/10283/3443','CSTR VCTK Corpus 0.92')} by Junichi Yamagishi, Christophe Veaux and Kirsten MacDonald, University of Edinburgh, {BY}. Trimmed, levelled and filtered."),
 ('Voices, Mind the Rift',f"{PIPER}, trained on {A('https://www.openslr.org/141/','LibriTTS-R')} by Google and contributors, {BY}. Trimmed, levelled and filtered."),
 ('Voices, Wyvern Post',f"{PIPER} voices Alan, Lessac, Ryan and Amy, and Festival Lite voices AWB, SLT and RMS. Ryan is trained on {A('https://www.kaggle.com/datasets/roholazandie/ryanspeech','RyanSpeech')}, {A('https://creativecommons.org/licenses/by-nc-sa/4.0/','CC BY-NC-SA 4.0')}."),
 ('Voices, Flare Stack','Flite.'),
 ('Other radio voices','Synthetic as well.')]
(ROOT/'credits/index.html').write_text(f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
{head('Credits, Living Worlds','The people, tools and voices behind Living Worlds.','credits/','home','../')}
<link rel="stylesheet" href="../shared/base.css"><link rel="stylesheet" href="../shared/home.css"><link rel="stylesheet" href="../shared/lost.css">
</head>
<body>
<main class="lost thanks">
<h1 class="name">Credits</h1>
<dl>{''.join(f'<div><dt>{k}</dt><dd>{v}</dd></div>' for k,v in CREDITS)}</dl>
<a class="enter" href="../">Back to the worlds{ic('enter')}</a>
</main>
</body>
</html>
''',encoding='utf8')
# Every id an engine asks for has to exist in its page.
for s in('crosswind','first-light','slack-water','mind-the-rift','wyvern-post','hot-metal',*[n for n in NEW if (ROOT/n/'world.js').exists()]):
    js=(ROOT/s/'world.js').read_text(encoding='utf8'); h=(ROOT/s/'index.html').read_text(encoding='utf8')
    ids=set(re.findall(r"\$\('([\w-]+)'\)",js)); have=re.findall(r'id="([\w-]+)"',h)
    print(s,'missing',sorted(ids-set(have)),'double',sorted({x for x in have if have.count(x)>1}))
