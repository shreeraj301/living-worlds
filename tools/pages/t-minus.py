page=world('t-minus','A pixel art launch site on the coast. Watch the count, fire the engines and bring the booster home.',
 '','stage','scene',
 '<canvas id="screen" tabindex="0" aria-label="T Minus launch site. Drag to turn, right-drag to move, scroll to zoom, click the rocket, a truck, a boat or a person to see what it is doing."></canvas><div class="say" id="caption" hidden></div><div class="say toast" id="note" role="status" data-toast></div><div class="card" id="card" hidden><b id="cardName"></b><p id="cardText"></p><div><button id="cardDo" hidden></button><button id="cardGo">Follow</button><button id="cardClose">Close</button></div></div>',
 cells('<div class="k">Countdown</div><b class="v" id="count">T-00:50</b>','<b class="t" id="clock">08:12</b><span class="n" id="ticker">Crew going up</span>','<div class="k">On the pad</div><b class="v s" id="onpad"></b>'),[
 SKY,
 auto(),
 ('tmlaunch','Launch','','<div class="count"><b id="countBig"></b><p id="whyNow"></p></div>'
  +'<ol class="steps eight" id="steps">'+''.join(f'<li>{x}</li>' for x in ('Ready','Roll out','Fuel','Crew','Poll','Count','Flight','Landing'))+'</ol>'
  +grow('This flight','<div class="rows" id="nextRows"></div>')+'<button class="btn primary" id="launchNow">Launch now</button><div class="two"><button class="btn" id="testFire">Static fire</button><button class="btn" id="holdCount">Hold</button></div>'),
 ('tmrocket','Rocket','','<div>'+lab('Right now','<span class="note" id="rocketNow"></span>')+'<canvas id="rocketArt" width="270" height="168" aria-label="The rocket as it is now"></canvas></div>'
  +'<div class="grow"><div class="rows" id="rocketRows"></div></div><div class="two"><button class="btn primary" id="rideNow">Ride to space</button><button class="btn" id="chaseNow">Follow it</button></div>'),
 ('tmfuel','Fuel','','<div>'+lab('Oxygen, fuel and the store','<span class="note" id="fuelNow"></span>')+'<canvas id="fuelArt" width="270" height="142" aria-label="Two tanks in the rocket filling up, and the store on the ground"></canvas></div>'
  +'<div class="grow"><div class="rows" id="fuelRows"></div></div><div class="two"><button class="btn primary" id="tanker">Send a tanker</button><button class="btn" id="vent">Vent the tanks</button></div>'),
 ('tmpad','Pad','','<div class="seg" data-swap role="group" aria-label="Pad"><button data-show="pm">Machines</button><button data-show="pw">People</button></div>'
  +'<div class="grow part leaf" id="pm"><canvas id="padArt" width="270" height="99" aria-label="The island from above with every machine that is out"></canvas>'+grow('Machines','<div class="fleet" id="fleet" role="group" aria-label="Machines"></div>','<span class="note" id="roads"></span>')+'<div class="two"><button class="btn primary" id="sendIt">Send it out</button><button class="btn" id="followIt">Follow</button></div></div>'
  +'<div class="grow part leaf" id="pw">'+grow('On site','<div class="fleet two-up" id="folk" role="group" aria-label="People"></div>','<span class="note" id="jobNow"></span>')+'<div><button class="btn primary full1" id="followOne">Follow</button></div></div>'),
 ('radar','Range','','<div>'+lab('The circle','<span class="note" id="circleNow"></span>')+'<canvas id="radarArt" width="270" height="196" aria-label="Map of the coast with the circle that must be empty, boats, trucks and aircraft"></canvas></div>'
  +'<div class="grow"><div class="rows" id="rangeRows"></div></div><div class="two"><button class="btn primary" id="patrol">Send the patrol</button><button class="btn" id="clearSea">Clear the area</button></div>'),
 radio([('rocket','Rocket'),('machine','Machines'),('weather','Weather'),('crowd','People'),('speech','Radio')]),
 view('Click the rocket, a truck, a boat or a person to see what it is doing.','Click the windsock to turn the wind. Ride to space from the Rocket section.'),
 log('launch site',lh=('Range','<div class="log" id="history" role="log" aria-label="Range log" data-fit="first"></div>'),lf=('Flights','<div class="rows" id="flown" data-fit="first"></div>'),lr=('Records','<div class="rows" id="records"></div>'))],
 EVERY('Launch site'))
