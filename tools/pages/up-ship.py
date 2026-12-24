page=world('up-ship','A pixel art airship port above a city on a river. Bring the great ships in, clear the pads and send the parcels on.',
 '','stage','scene',
 '<canvas id="screen" tabindex="0" aria-label="Up Ship airship port above the city. Drag to turn, right-drag to move, scroll to zoom, click a ship, a train, a boat or a person to see what it is doing."></canvas><div class="say" id="caption" hidden></div><div class="say toast" id="note" role="status" data-toast></div><div class="card" id="card" hidden><b id="cardName"></b><p id="cardText"></p><div><button id="cardDo" hidden></button><button id="cardGo">Follow</button><button id="cardClose">Close</button></div></div>',
 cells('<div class="k">Next ship</div><b class="v s" id="nextShip"></b>','<b class="t" id="clock">17:02</b><span class="n" id="ticker">Zephyr is about to leave</span>','<div class="k">Parcels today</div><b class="v" id="parcels">214</b>'),[
 SKY,
 auto(),
 ('usships','Ships','','<div>'+lab('Aurora',note('cutNow'))+'<canvas id="cutArt" width="270" height="104" aria-label="Aurora cut open, with every room, lamp and person on board. Click a room to look into it."></canvas></div>'
  +grow('Ten craft','<div class="fleet" id="fleet" role="group" aria-label="Ten craft"></div>',note('aloft'))
  +'<button class="btn primary" id="goIn">Go inside Aurora</button><div class="two"><button class="btn" id="send">Send out</button><button class="btn" id="watch">Follow</button></div>'),
 ('usdock','Dock','','<div>'+lab('The deck from above',note('dockNow'))+'<canvas id="dockArt" width="270" height="150" aria-label="The deck from above with the mast, the three pads, the hangar and every ship"></canvas></div>'
  +'<ol class="steps seven" id="steps">'+''.join(f'<li>{x}</li>' for x in ('Near','Lines','Lock','Stairs','Fill','Load','Go'))+'</ol>'
  +'<div class="grow"><div class="rows" id="dockRows"></div></div>'+sw('shut','Close the airspace')
  +'<div class="two"><button class="btn primary" id="clearIn">Clear one in</button><button class="btn" id="clearOut">Clear one out</button></div>'),
 ('uscargo','Cargo','','<div>'+lab('In the sorting hall',note('beltNow'))+'<canvas id="beltArt" width="270" height="128" aria-label="Parcels come up in the lift, ride the belts, wait on the shelves and leave on a cart"></canvas></div>'
  +'<div class="grow"><div class="rows" id="beltRows"></div></div>'+grp('Next parcels go to','<select id="route" aria-label="Next parcels go to" data-as="menu"></select>')
  +'<div class="two"><button class="btn primary" id="rush">Parcel rush</button><button class="btn" id="roof">Lift the roof</button></div>'),
 ('usmap','Air map','','<div>'+lab('The city',note('mapNow'))+'<canvas id="mapArt" width="270" height="190" aria-label="Map of the city with the river, the railway, the port and every ship in the air. Click a place to look at it."></canvas></div>'
  +'<div class="grow"><div class="rows" id="mapRows"></div></div>'+grp('Look at','<select id="place" aria-label="Look at" data-as="menu"></select>')
  +'<div class="two"><button class="btn primary" id="lookThere">Go down there</button><button class="btn" id="backUp">Back up</button></div>'),
 radio([('ships','Ships'),('machines','Machines'),('weather','Weather'),('city','City'),('music','Music'),('speech','Radio')]),
 view('Click a ship, a train, a boat or a person to see what it is doing.','Click the windsock to turn the wind. A great ship answers with its horn.'),
 log('port',la=('Arrivals','<div class="rows" id="arrivals" data-fit="first"></div>'),ls=('Ships','<div class="rows" id="shipLog"></div>'),le=('Events','<div class="log" id="history" role="log" aria-label="Port log" data-fit="first"></div>'))],
 EVERY('Port'))
