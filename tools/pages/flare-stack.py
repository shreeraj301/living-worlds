page=world('flare-stack','A pixel art oil rig in the North Sea. Work the crane, drill through the layers, burn the flare and look under the water.',
 '','stage','scene',
 '<canvas id="screen" tabindex="0" aria-label="Flare Stack oil rig. Drag to turn, right-drag to move, scroll to zoom, click a machine or a person to pick it, click the flare to burn it higher."></canvas><div class="say" id="caption" hidden></div><div class="say toast" id="note" role="status" data-toast></div><div class="card" id="card" hidden><b id="cardName"></b><p id="cardText"></p><div><button id="cardSend">Send</button><button id="cardGo">Follow</button><button id="cardClose">Close</button></div></div>',
 cells('<div class="k">Next lift</div><b class="v s" id="next"></b>','<b class="t" id="clock">09:42</b><span class="n" id="ticker">Drilling at 1041 m</span>','<div class="k">Swell</div><b class="v s" id="swell"></b>'),[
 SKY,
 auto(),
 ('fleet','Fleet','','<div>'+lab('From above',note('watched'))+'<canvas id="map" width="270" height="118" aria-label="The rig from above with the helicopter, the boats, the crane and the trucks"></canvas></div>'
  +'<div class="grow"><div class="fleet" id="fleet" role="group" aria-label="Machines"></div></div><div class="two"><button class="btn primary" id="send">Send</button><button class="btn" id="watch">Follow</button></div>'),
 ('crane','Crane','','<div>'+lab('The crane',note('craneNow'))+'<canvas id="craneArt" width="270" height="128" aria-label="The crane from the side with its hook, the load, the deck and the ship"></canvas></div>'
  +'<div class="grow"><div class="rows" id="craneRows"></div></div>'+grp('The ship brings next','<select id="order" aria-label="The ship brings next" data-as="menu"></select>')+sw('hold','Hold all lifts')+'<button class="btn primary" id="lift">Start a lift</button>'),
 ('drill','Drill','','<div>'+lab('Down the well',note('drillNow'))+'<canvas id="drillArt" width="270" height="148" aria-label="The drill going down through the layers of rock, and the drill bit close up"></canvas></div>'
  +'<ol class="steps" id="steps">'+''.join(f'<li>{x}</li>' for x in ('Drill','Stop','Lift','Join','Flush','Check'))+'</ol><div class="grow"><div class="rows" id="drillRows"></div></div>'
  +'<div class="stack"><div class="two"><button class="btn" id="addPipe">Add a pipe</button><button class="btn" id="pull">Pull up</button></div><button class="btn primary" id="burn">Burn it higher</button></div>'),
 ('swell','Sea','','<div>'+lab('Cut through the water',note('seaNow'))+'<canvas id="seaArt" width="270" height="138" aria-label="The sea from the side with the swell, the legs, the tide marks and the diving robot"></canvas></div>'
  +'<div class="grow"><div class="rows" id="seaRows"></div></div>'+grp('Diving robot',act('job','Job for the robot','#sendRobot','Send it to a job'))+'<button class="btn primary" id="dive">Look under water</button>'),
 ('crew','Crew','','<div class="seg" id="team" role="group" aria-label="Team"><button>Deck</button><button>Drill</button><button>Safety</button><button>Inside</button></div>'
  +grow('On board','<div class="fleet" id="people" role="group" aria-label="People"></div>',note('watchNow'))+'<div class="two"><button class="btn primary" id="follow">Follow</button><button class="btn" id="muster">Muster drill</button></div>'),
 radio([('sea','Sea'),('air','Weather'),('boats','Traffic'),('machine','Machines'),('wild','Animals'),('speech','Radio')]),
 view('Click a machine or a person to see what it is doing, then send it or follow it.','Click the flare to burn it higher, or the windsock to turn the wind.'),
 log('rig',lh=('Shift','<div class="log" id="history" role="log" aria-label="Shift log" data-fit="first"></div>'),ls=('Stores','<div class="rows" id="stores"></div>'),lw=('Wildlife','<div class="rows" id="wild"></div>'))],
 EVERY('Rig')+'<button id="sendRobot"></button>')
