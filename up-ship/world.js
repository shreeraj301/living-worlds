// Up Ship engine. The interface around it lives in index.html and ../shared.
import * as T from 'three';
import {settle} from '../shared/season.js';
import {createCity,G,real} from './up-ship-city.js';
const $=s=>document.getElementById(s)
const {PI,sin,cos,hypot,atan2,abs,min,max,floor,exp,sqrt}=Math,tau=2*PI,rad=PI/180
const clamp=(v,l=0,h=1)=>min(h,max(l,v)),mix=(a,b,f)=>a+(b-a)*f,turn=(a,b)=>atan2(sin(b-a),cos(b-a)),mod=(x,n)=>((x%n)+n)%n,ease=x=>(x=clamp(x),x*x*(3-2*x))
const list=s=>s.split('|'),times=(n,f)=>Array.from({length:n},(_,i)=>f(i))
// Where the lift stops down in the city
const LOW=-35.7
// What the visitor has chosen. The world itself lives in S.
const C={weather:1,auto:true,season:2,extended:true,raw:false,reduced:matchMedia('(prefers-reduced-motion:reduce)').matches,subs:true,cuts:true,dark:false,ear:0,channel:0,mix:{vol:.7,ships:1,machines:1,weather:1,city:1,music:.6,speech:1}}
// Angles in the world run from east to south. This is where the wind comes from, in degrees.
const windFrom=a=>mod(a/rad+270,360)

const names = list(
    "Zephyr|Hex|Dart|City lift|Goliath|Magpie|Medic|Spider|Aurora|Balloon",
  );
  
const cities = list(
    "Cloudspire|Northreach|Copper Basin|Meridian Central|Glasswater|Highgarden|Blackridge|Ember Works|Westhaven|Observatory Nine|Old Quarter|Aerium International",
  );
  const goods = list(
    "Letters|Medicine|Machine parts|Suitcases|Flowers|Fruit|Telescopes|Batteries|Sandbags|Lenses|Coffee|Seedlings",
  );
  const visitors = list(
    "A freighter|A mail drone|A tanker|A survey ship|A courier|A rescue drone|A tour ship|A parts carrier|A research ship|A city inspector|A private ship|A tug",
  );
  
const events = list(
    "Medical flight|The wind turns|A drone runs low|Fog on the deck|A load swings|Gas delivery|Race of small ships|A new mail plane|Lightning on the mast|Lift brake check|Falcon on a pad|Parcel rush|An unplanned visitor|An old airship calls|A strap comes loose|A drone gets lost|Flypast|Crew left waiting|Power cut|The sorting belt jams|Broken antenna|Blocked drain|A pad stops charging|A cart breaks down|Warm air over the city|Double rainbow|Shooting stars|Fireworks over the river|Hail|Hot air balloons|Lost suitcase|School visit|A captain retires|Party on deck|Film crew|A cat on the cart",
  );
  
const jobs = list(
    "Parcel cart|Gas cart|Battery cart|Steps|Ballast cart|Sweeper|Fire cart|First aid cart|Parcel cart|Flatbed|De-icer|Coffee cart",
  );
  
const crew = list("Mira Sen|Emil Voss|Aya Mori|Theo Bell|Leena Rao|Otto Klein|June Vale|Sami Noor");
  const PX = [-10, 0, 10],
    PZ = 6.4,
    MX = -4,
    MZ = -1.5,
    D = [1, 2, 5, 6],
    A = [0, 4, 8],
    sx = [1, 1, 1, 1, 1.19, 1, 1, 1, 1.12, 1];
  const weatherData = [
    [0, 0, 0, 0, 10],
    [0.38, 0, 0.07, 0, 14],
    [0.87, 0, 0.16, 0, 17],
    [0.8, 0.38, 0.18, 0, 15],
    [0.97, 0.92, 0.32, 0, 24],
    [0.86, 0, 0.93, 0, 7],
    [1, 1, 0.35, 0, 34],
    [0.53, 0, 0.12, 0, 48],
    [0.87, 0, 0.22, 0.93, 11],
  ];
  
let S,
    fx = () => {};
  function rand() {
    S.seed = (1664525 * S.seed + 1013904223) >>> 0;
    return S.seed / 4294967296;
  }
  const ri = (n) => floor(rand() * n),
    live = (i) => S.active[i] > S.t,
    remaining = (i) => max(0, S.active[i] - S.t);
  function push(a, x, n = 80) {
    a.unshift(x);
    if (a.length > n) a.pop();
  }
  function log(msg) {
    push(S.log, [S.time / 60, msg], 60);
  }
  function say(ch, id, kind, arg = "") {
    radio(ch, id, kind, arg);
  }
  function unit(i) {
    return {
      id: i,
      name: names[i],
      reg: "M" + (i % 2 ? "Q" : "Z") + "-" + (120 + i * 37),
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      heading: 0,
      pitch: 0,
      bank: 0,
      state: "Away",
      age: 0,
      eta: 15 + i * 9,
      p: -1,
      bat: 88 - i,
      trim: 0,
      lift: 1,
      sway: 0,
      rate: 0,
      rope: 0,
      gear: 0,
      tilt: 0,
      rot: 0,
      power: 0.1,
      route: i,
      load: 0,
      hours: 0,
      trips: 0,
      request: -1,
      hold: false,
      wear: 0,
      patch: 0,
    };
  }
  function fresh(seed = 120221) {
    S = { seed };
    S = {
      seed,
      t: 0,
      time: 17.03 * 3600,
      clockOn: true,
      shut: false,
      nextRoute: -1,
      event: -1,
      arrived: [],
      far: 0,
      day: 1,
      last: 0,
      units: times(10, unit),
      air: 0,
      next: 8,
      wait: 0,
      dir: -0.23,
      angle: -0.23,
      wind: -0.23,
      sector: 0,
      flip: 0,
      windUntil: 55,
      w: [0.2, 0, 0.03, 0, 13],
      wet: 0,
      snow: 0,
      weatherAt: 160,
      resources: [86, 94, 86, 90, 93],
      damage: 0,
      work: -1,
      repair: 0,
      sorted: 1268,
      daily: 214,
      flights: 0,
      high: 0,
      queue: 37,
      batches: [],
      serial: 0,
      active: Array(36).fill(0),
      cool: Array(36).fill(0),
      rare: 170,
      lastEvent: -1,
      strike: 0,
      flash: 0,
      reserve: [-1, -1, -1],
      locks: ["", "", ""],
      pred: [false, false, false],
      ground: [false, false, false],
      tugs: times(12, (i) => ({ i, s: mod(10 + i * 6.4, 77.2), x: 0, z: 0, stop: 0, wait: 0, park: 0 })),
      log: [],
      stations: times(12, (i) => ({ nm: 9 + ri(45), delay: 0, stock: 30 + ri(60), demand: ri(25) })),
      guests: times(12, (i) => ({
        i,
        reg: "T" + (i + 1) + "-" + (142 + ri(750)),
        year: 1988 + ri(38),
        hours: ri(8500),
        patch: 0,
        route: i,
        at: 30 + ri(510),
        visits: 0,
        until: 0,
      })),
      roster: times(48, (i) => ({
        i,
        name:
          crew[i] ||
          list("Nia|Leon|Sora|Uma|Eli|Hugo|Noa|Ari|Anu|Lin")[i % 10] +
            " " +
            list("Park|Ross|Das|Ray|Cho|Gray|Chan")[i % 7],
        role: [0, 2, 3, 11, 12, 5, 8, 3][i] ?? i % 13,
        start: i < 8 ? 6 : mod(5 + floor(i / 13) * 6 + (i % 4), 24),
        x: -16,
        z: 6,
        y: 0,
        action: "Arriving",
        until: 0,
        friend: (i + 1) % 48,
        visits: 0,
      })),
      autoLift: true,
      clear: true,
    };
    S.seed = seed + 1234;
    let a = S.units[0];
    Object.assign(a, { x: MX, y: 10.5, z: MZ, state: "Moored", age: 50, heading: S.dir, load: 24, gate: 0.8 });
    Object.assign(S.units[1], { x: 10, z: 8, y: 5, state: "Final", p: 2, load: 6, rope: 1.4 });
    S.reserve[2] = 1;
    Object.assign(S.units[2], { x: -10, z: PZ, y: 0.55, state: "Charging", p: 0, bat: 69 });
    S.reserve[0] = 2;
    Object.assign(S.units[3], { x: -17.8, z: 6, y: -9, state: "Rising", load: 12 });
    Object.assign(S.units[5], { state: "Orbit", x: 23, y: 8, z: 14 });
    Object.assign(S.units[7], { state: "Inspecting" });
    Object.assign(S.units[9], { state: "Winched" });
    for (let i = 0; i < 10; i++) batch(i * 3);
    S.next = 8;
    S.units[8].eta = 0;
    S.units[8].load = 31;
    S.wait = 3;
    S.guests[4].at = 100;
    log("Zephyr is at the mast. The evening shift is on deck.");
    weather(1);
    S.weatherAt = 260;
    for (let v of S.tugs) lane(v);
    for (let r of S.roster) {
      person(r, 0);
      r.x = r.tx;
      r.z = r.tz;
      r.y = r.ty;
    }
  }
  function weather(i) {
    C.weather = i;
    S.weatherAt = S.t + 150 + ri(60);
    say(3, -1, "met", ["Clear skies over the city", "A few clouds", "Overcast", "Light rain on the way", "Heavy rain on the way", "Fog coming up from the river", "Storm over the city. All small craft to the hangar", "Strong wind. The airspace is closing", "Snow"][i]);
  }
  function breeze(other) {
    return cos(S.dir + 0.44) > 0 === !other ? -0.85 + rand() * 0.8 : 2.35 + rand() * 0.45;
  }
  function wind(a = breeze()) {
    S.dir = a;
    S.windUntil = S.t + 55 + ri(65);
    say(3, -1, "wind", LW.wind(windFrom(a), S.w[4]).toLowerCase());
  }
  function enter(u, state) {
    u.age = 0;
    u.state = state;
    u.eta = 0;
  }
  function request(id) {
    let u = S.units[id];
    if (A.includes(id)) {
      S.next = id;
      S.wait = min(S.wait, 1);
      if (id !== S.air) u.eta = 0;
      if (S.air === id) {
        if (u.state === "Moored") u.age = max(51, u.age);
        else S.clear = true;
      } else if (S.air >= 0 && S.units[S.air].state === "Moored")
        S.units[S.air].age = max(51, S.units[S.air].age);
    } else if (D.includes(id)) {
      u.hold = false;
      if (u.state === "Away") {
        u.eta = 0;
        u.called = true;
      } else if (u.state === "Charging") u.age = 19;
    } else if (id === 3) {
      S.liftGo = true;
    } else if (id === 9) S.probe = S.t + 36;
    else S.inspect = S.t + 20;
  }
  function event(i) {
    let d = [
      46, 29, 36, 49, 23, 46, 95, 52, 6, 15, 26, 74, 70, 60, 28, 30, 33, 86, 31, 38, 45, 53, 37, 24, 68, 41,
      70, 46, 24, 60, 39, 60, 46, 64, 60, 22,
    ][i];
    S.active[i] = S.t + d;
    S.cool[i] = S.t + d + 310 + ri(320);
    S.lastEvent = S.event = i;
    log(events[i] + ".");
    say(i === 8 || i === 3 ? 3 : i === 11 || i === 19 || i === 30 ? 4 : 0, -1, "event", events[i]);
    if (i === 0 || i === 2 || i === 7) {
      let u = S.units[i === 0 ? 6 : i === 2 ? 1 : 5];
      if (i === 2) u.bat = 8;
      if (i === 7) {
        u.request = 1;
        if (u.state === "Final" && u.p !== 1) divert(u, "Test approach");
      }
      u.hold = false;
      if (u.state === "Away") u.eta = 0;
    }
    if (i === 1) wind(S.angle + (sin(S.angle) > 0 ? -1 : 1) * (PI - 0.01));
    if (i === 4) {
      let u = S.units[1];
      u.rate = 2.1;
      if (u.state === "Away") u.eta = 0;
    }
    if (i === 5) S.liftGo = true;
    if (i === 6 || i === 12 || i === 13) request(i === 12 ? 4 : 8);
    if (i === 8) bolt();
    if (i === 11) S.queue += 52;
    if (i === 20 || i === 21 || i === 22 || i === 23) {
      S.work = i - 20;
      S.repair = S.t + d;
    }
    if (i === 30) batch(0, 3);
    if (i === 15) {
      S.guests[9].until = S.t + 26;
      S.tugs[9].park = 0;
    }
    if (i === 32 && S.air >= 0) S.units[S.air].retiring = true;
    if (i === 33) S.queue += 8;
    if (i === 34) S.film = true;
    if (i === 3 || i === 8) S.spacing = S.t + 7;
    if (i === 13) {
      S.guests[6].at = S.t;
    }
  }
  function bolt() {
    S.flash = 1;
    S.boltAt = S.t;
    fx("thunder", MX, 10, MZ, 1, 1.25);
  }
  function eligible(i) {
    let h = S.time / 3600;
    return (
      S.cool[i] < S.t &&
      (![1, 8, 14, 32].includes(i) || S.air >= 0) &&
      (![6, 13, 29, 31, 33].includes(i) || (h > 7 && h < 19)) &&
      (![11, 17, 26, 27].includes(i) || h < 4 || h > 20) &&
      (i !== 8 || C.weather === 6) &&
      (i !== 25 || (S.wet > 0.22 && S.w[1] < 0.2)) &&
      (![27, 29].includes(i) || S.w[1] + S.w[3] + S.w[2] < 0.4) &&
      ![7, 21, 24, 28].includes(i) &&
      !(i === 8) &&
      (i !== 4 || S.units[1].state === "Orbit")
    );
  }
  function batch(age = 0, route = S.nextRoute >= 0 && rand() < 0.6 ? S.nextRoute : ri(12)) {
    if (S.batches.length < 40)
      S.batches.push({ id: ++S.serial, age, route, n: 2 + ri(8), stage: 0, carrier: -1 });
  }
  function load(u) {
    let b =
      S.batches.find((b) => b.stage === 4 && (b.route === 1 || b.route === 5)) ||
      S.batches.find((b) => b.stage === 4);
    if (b) {
      b.stage = 5;
      b.carrier = u.id;
      u.route = b.route;
      u.load = b.n;
      u.batch = b.id;
    } else {
      u.load = 0;
      u.route = ri(12);
    }
  }
  function off(u) {
    u.wear += 0.016;
    S.flights++;
    let dest = S.stations[u.route];
    enter(u, "Away");
    u.eta = 15 + dest.nm * (A.includes(u.id) ? 1.45 : 0.34) + dest.delay + (u.id === 6 ? 125 : 0);
    u.trip = u.eta;
    u.called = false;
    u.p = -1;
    u.request = -1;
    u.hold = false;
  }
  function economy() {
    let s = S.t,
      h = S.time / 3600,
      R = S.resources;
    let shift = floor(h / 8);
    if (S.shift !== shift) {
      if (S.shift != null) {
        log("The " + ["night", "day", "evening"][shift] + " shift begins. " + S.roster[shift * 13].name + " has the tower.");
      }
      S.shift = shift;
    }
    if (floor(s) % 27 === 0) {
      let destination = S.stations.reduce((a, b) => (a.demand > b.demand ? a : b));
      batch(0, S.nextRoute >= 0 ? S.nextRoute : S.stations.indexOf(destination));
    }
    if (floor(s) % 45 === 0 && S.work === -1) {
      let worn = D.map((i) => S.units[i]).find((u) => u.wear > 0.46);
      if (worn) {
        worn.wear = 0.02;
        worn.patch++;
        S.work = 6;
        S.repair = s + 16;
        log(worn.name + " has a new battery.");
      }
    }
    R[3] = clamp(R[3] - 0.03, 0, 100);
    R[4] = max(0, R[4] - 0.007);
    S.barometer = mix(S.barometer || 935, 948 - S.w[0] * 23 - S.w[4] * 0.15, 0.05);
    S.temp = mix(
      S.temp ?? 11,
      C.weather === 8 ? -2 : [13, 26, 14, -4][C.season] + 8 * S.sun - 4 * S.w[1],
      0.08,
    );
    S.humidity = clamp(36 + S.w[0] * 47 + S.w[1] * 15 + S.w[2] * 16, 25, 100);
    if (s > (S.gull || 0)) {
      S.gull = s + 45 + ri(120);
      fx("bird", -5, 11, -3, 0.5);
    }
    if (S.work >= 0 && s >= S.repair) {
      R[4] = max(0, R[4] - 3);
      S.work = -1;
      S.damage *= 0.64;
      log("Repairs done.");
    }
    S.damage = clamp(S.damage + 0.00012 + S.w[1] * 0.00025);
    if (S.damage > 0.72 && S.work < 0) {
      S.work = ri(9);
      S.repair = s + 32;
      log(tasks[S.work] + ".");
    }
    R[1] = clamp(
      R[1] + (live(18) ? -0.6 : 0.1 + S.heat * 0.21) - S.reserve.filter((i) => i >= 0).length * 0.065,
      0,
      100,
    );
    R[2] = clamp(R[2] + S.w[1] * 0.06 - 0.009, 0, 100);
    if (R.some((n) => n < 15) && !live(5)) event(5);
    if (ri(live(11) ? 2 : h < 5 ? 12 : 5) === 0) S.queue += ri(6) + 1;
    if (S.queue > 0 && !live(19) && !live(18) && S.batches.filter((b) => b.stage < 4).length < 8) {
      batch();
      S.queue = max(0, S.queue - 3);
    }
    S.queue = min(240, S.queue);
    for (let b of S.batches) {
      if (b.stage < 4 && !(live(19) && b.stage === 2) && !(live(30) && b.route === 3 && b.stage === 3)) {
        b.age += live(11) ? 1.6 : 1;
        let stage = b.age < 4 ? 0 : b.age < 8 ? 1 : b.age < 20 ? 2 : b.age < 28 ? 3 : 4;
        if (stage === 4 && b.stage !== 4) {
          b.tug = [0, 8, 11][b.id % 3];
        }
        if (stage === 3 && b.stage !== 3) {
          S.sorted += b.n;
          S.daily += b.n;
          fx("belt", -13, 1, -2, 0.35);
        }
        b.stage = stage;
      }
      if (b.stage === 5) {
        let u = S.units[b.carrier];
        if ((u.state === "Away" && u.eta < u.trip * 0.55) || u.batch !== b.id) {
          b.stage = 6;
          b.end = s + 35;
          S.stations[b.route].stock += b.n;
        }
      }
      if (b.stage === 4 && b.age++ > 150) {
        b.stage = 6;
        b.end = s + 10;
        b.carrier = 3;
      }
    }
    S.batches = S.batches.filter((b) => !b.end || s < b.end);
    for (let g of S.guests)
      if (s > g.at) {
        g.visits++;
        g.hours += 2;
        g.until = s + 34;
        g.at = s + 380 + ri(575) + S.stations[g.route].delay;
        if (g.visits % 4 === 0) g.patch++;
        log(visitors[g.i] + " passes over, from " + cities[g.route] + ".");
      }
    S.stations.forEach((a, i) => {
      a.delay = max(0, Math.round(32 * (S.w[0] - 0.55 + sin(i * 2 + s * 0.009) * 0.6)));
      a.stock = clamp(a.stock - 0.045, 0, 110);
      a.demand = floor(110 - a.stock);
    });
    if (s > S.rare) {
      let choices = times(36, (i) => i).filter(eligible);
      if (choices.length) event(choices[ri(choices.length)]);
      S.rare = s + 70 + ri(115);
    }
    if (C.auto && s > S.weatherAt) {
      let w = ri(10);
      weather(w > 7 ? (C.season === 3 ? 8 : 1) : w === 6 && C.season !== 1 ? 3 : w);
    }
    if (s > S.windUntil) wind();
    if (C.weather === 6 && s > S.strike) {
      S.strike = s + 9 + ri(16);
      if (S.strike > 0) bolt();
    }
    if (ri(150) === 1) say(3, -1, "wind", LW.wind(windFrom(S.wind), S.w[4]).toLowerCase());
    if (ri(140) === 1) say(4, -2, "social");
    for (let r of S.roster) person(r, 1);
  }
  const tasks = list(
    "Fixing the antenna|Clearing a drain|Mending a pad|Towing a cart|Oiling the mast|Painting the deck|Changing batteries|Checking cables|Mending a roof",
  );
  function person(r, move) {
    r.px = r.x;
    r.pz = r.z;
    let i = r.i,
      j = r.role,
      h = S.time / 3600,
      shift = mod(h - r.start, 24),
      home = shift > (j >= 6 && j <= 8 ? 5 : 11),
      rain = S.w[1] > 0.25;
    if (
      r.until <= S.t ||
      linePost(r) ||
      (C.weather === 6 && r.action !== "Sheltering" && ri(3) === 0) ||
      (r.action === "Off shift" && !home)
    ) {
      let a = rand() * 2 - 1,
        b = rand() * 2 - 1;
      r.px = r.x;
      r.pz = r.z;
      let targets = [
        [-9.5 + a * 2, -8 + b * 0.85, 6.65, "Watching the sky"],
        [-4 + a, -3 + b, 0, "Checking the lines"],
        [-5 + a * 2, -1 + b, 0, "Working on deck"],
        [10 + a * 3, -4.4 + b, 0, "Changing a battery"],
        [-13 + a * 2, -2 + b * 2, 0, "Sorting"],
        [-15.7 + a, 5.8 + b, 0, "Unloading"],
        [13 + a * 2, 1 + b, 0, "Boarding"],
        [14 + a * 1.7, 3 + b, 0, "Watching the ships"],
        [14 + a * 1.3, 4 + b * 0.4, 0, "Taking pictures"],
        [MX + 0.64, MZ, live(20) ? 5 : 0, "Checking the mast"],
        [14 + a * 1.7, 1 + b, 0, "Coffee break"],
        [14, -0.45, 0, "Serving"],
        [16, -3 + a, 0, "Reading the wind"],
      ];
      let dest = targets[j];
      if (((shift > 4 && shift < 4.5) || ri(16) === 0) && j !== 11) dest = targets[10];
      if (j === 3 && S.units[2].state === "Charging")
        dest = [PX[S.units[2].p] + 1.7, PZ - 1, 0, "Changing a battery"];
      if (j === 9 && S.work >= 0) {
        dest = [
          ...[
            [16, -3],
            [-6, 11],
            [0, 4],
            [S.tugs[9].x, S.tugs[9].z],
            [MX, MZ],
            [9, 2],
            [8, -5],
            [-16, 5],
            [-13, -3],
          ][S.work],
          0,
          tasks[S.work],
        ];
      }
      if (r.friend < i && S.roster[r.friend].action === "Coffee break" && ri(3) === 0) dest = targets[10];
      if (j === 6 && S.air === 8 && S.units[8].state === "Moored") dest = [MX + 1, MZ + 1, 0, "Boarding"];
      if (j === 0 && shift < 1 && i > 2) dest = [-8.3, -6.38, 6.65, "Taking over"];
      if (j === 5 && live(9)) dest = [-16.2, 4.7, 0, "Checking brake"];
      if (home) dest = [-16, 6, 0, "Off shift"];
      if ((live(6) || live(31) || live(32) || live(33) || live(34)) && j >= 6 && j <= 8)
        dest = [14 + a * 2, 3 + b, 0, live(34) ? "Filming" : "Watching the show"];
      if (live(30) && j === 6) dest = [-13 + a, -1 + b, 0, "Looking for a bag"];
      if (live(17) && j === 6) dest = [-13 + a, -2, 0, "Waiting"];
      if (C.weather === 6 && !linePost(r)) dest = [-13 + a * 2, -1 + b, 0, "Sheltering"];
      dest = linePost(r) || dest;
      if (r.action === "Off shift" && dest[3] !== "Off shift") r.visits++;
      [r.tx, r.tz, r.ty, r.action] = dest;
      r.until = S.t + (linePost(r) ? 1 : 5 + ri(19));
    }
    if (r.action === "Off shift" && hypot(r.x + 16, r.z - 6) < 0.5) {
      r.aboard = S.units[3].state !== "Deck";
      r.walk = false;
      return;
    }
    r.aboard = false;
    let tx = r.tx,
      tz = r.tz;
    if ((r.z > 3.55 || r.tz > 3.55) && abs(r.x - r.tx) > 4 && r.y < 0.2 && r.ty < 0.2) {
      if (r.z > 3.55) {
        tx = r.x > 0 ? 16 : -16;
        tz = 3.36;
      } else {
        tx = r.tx;
        tz = 3.36;
      }
    }
    let dx = tx - r.x,
      dz = tz - r.z,
      d = hypot(dx, dz);
    r.walk = d > 0.15;
    r.umbrella = rain && r.y < 1 && r.action !== "Sheltering" && j >= 6;
    let f = min(1, (move * 1.3) / (d || 1));
    r.x += dx * f;
    r.z += dz * f;
    r.y += clamp(r.ty - r.y, -1, 1) * move;
  }

  // The swept capsule is shared by the radar, the tug interlock and the tower.
  function shadow(p, a = S.angle, extra = 0) {
    if (S.air < 0) return false;
    let u = S.units[S.air];
    if ((u.state === "Outbound" && u.y > 17) || (u.state === "Inbound" && u.far > 30)) return false;
    if (u.id === 4) return true;
    let x = PX[p] - u.x,
      z = PZ - u.z,
      t = clamp(x * cos(a) + z * sin(a), 2, 19 * sx[u.id]);
    return hypot(x - t * cos(a), z - t * sin(a)) < 4.9 + extra;
  }
  function swept(p, next) {
    let delta = turn(S.angle, next);
    for (let k = 0; k <= 6; k++) if (shadow(p, S.angle + (delta * k) / 6, 0.25)) return true;
    return false;
  }
  // Why nobody may fly right now. Empty when the airspace is open.
  function closed() {
    if (C.weather === 6 || live(8)) return "Lightning close by";
    if (S.w[4] > 40) return "Wind " + Math.round(S.w[4]) + " kt, the limit is 40";
    if (S.shut) return "Closed by you";
    return "";
  }
  const came = (u) => {
    u.trips++;
    push(S.arrived, [S.time / 60, u.name, cities[u.route]], 30);
  };
  // Free floor on the deck, away from pads, lanes and walls
  const walls = [
    [-17, -6, -8.4, 3], [-12, -11, -7.4, -6], [3.9, -11.6, 14.6, -3.2], [-4, -11.2, 3, -8.3], [12, -2, 16.8, 4.6], [-0.3, -5.4, 4.4, -1.7], [-8.8, -5.6, -5.9, -3],
  ];
  const open = (x, z) =>
    abs(x) < 15.4 && abs(z) < 10.3 && !(z > 1.1 && z < 3.1) && z < 9.7 && hypot(x - MX, z - MZ) > 2.4 && !PX.some((p) => hypot(x - p, z - PZ) < 4.2) && !walls.some((b) => x > b[0] && x < b[2] && z > b[1] && z < b[3]);
  let spotsFor = 99, spotsAt;
  // Two lines, two people on each. They stand where there is room, whatever side the ship comes from.
  function lineSpots(a = S.angle) {
    if (abs(a - spotsFor) < 0.03) return spotsAt;
    spotsFor = a;
    spotsAt = [];
    for (let s of [1, -1]) {
      let best = [3, 2.2];
      find: for (let al of [7.4, 6.4, 5.4, 4.4, 3.4]) for (let la of [4.6, 3.8, 3, 2.2]) if (open(MX + cos(a) * al - sin(a) * la * s, MZ + sin(a) * al + cos(a) * la * s)) { best = [al, la]; break find; }
      for (let k of [0, 0.95]) spotsAt.push([MX + cos(a) * (best[0] + k * 0.3) - sin(a) * (best[1] + k) * s, MZ + sin(a) * (best[0] + k * 0.3) + cos(a) * (best[1] + k) * s]);
    }
    return spotsAt;
  }
  const CREW = [1, 28, 15, 41];
  function linePost(r) {
    let k = CREW.indexOf(r.i), u = S.units[S.air];
    if (k < 0 || !u || !(u.state === "Capture" || (u.state === "Inbound" && u.far < 74 && !u.held) || (u.state === "Moored" && u.age < 1.6))) return null;
    return [...lineSpots()[k], 0, u.state === "Inbound" ? "Waiting for the line" : "Holding the line"];
  }
  function air(dt) {
    let s = S.t, shut = closed();
    // A storm: the next great ship runs for the mast and rides it out there
    let storm = C.weather === 6 && !S.shut;
    if (S.air < 0) {
      S.wait -= dt;
      if (storm) { S.wait = 0; if (S.next === 4) S.next = 8; S.units[S.next].eta = 0; }
      let u = S.units[S.next];
      if (S.wait > 0 || u.eta > 0) return;
      if (u.id === 4 && S.reserve.some((v) => v >= 0)) { S.deckHold = s + 6; return; }
      S.deckHold = 0;
      S.air = u.id;
      S.angle = S.wind;
      enter(u, "Inbound");
      Object.assign(u, { far: storm ? 48 : 96, load: 12 + ri(30), gate: 0, held: false, horn: false, vy: 0, y: 28 });
      say(2, u.id, "arrive", cities[u.route]);
      log(u.name + " is coming in from " + cities[u.route] + ".");
    }
    let u = S.units[S.air], id = u.id, st = u.state, a = u.age, w = S.w[4], vx = u.x, vz = u.z, d = 0;
    if (st === "Inbound") {
      u.held = S.shut && u.far > 14;
      let v = u.held ? clamp((u.far - 80) * 0.25, -3, 3) : clamp(u.far * 0.12 + 0.9, 0.9, 4.6) * (id === 4 ? 0.85 : storm ? 1.3 : 1);
      if (abs(u.far - 80) < 45 || !u.held) S.angle += clamp(turn(S.angle, S.wind), -0.05, 0.05) * dt * clamp((u.far - 20) / 30);
      d = u.far = max(5, u.far - dt * v);
      u.eta = d > 31 ? (d - 31) / 4.6 + 9.4 : Math.log((0.12 * d + 0.9) / 1.5) / 0.12;
      if (d < 56 && !u.horn) { u.horn = true; fx("horn", u.x, u.y, u.z, 1.4); }
      if (d <= 5) { enter(u, "Capture"); say(0, -1, "hook", u.name); fx("throw", u.x, 8, u.z); }
    } else if (st === "Capture") {
      d = 5 * (1 - ease((a - 3.4) / 4.2));
      if (a >= 1.5 && a - dt < 1.5) fx("rope", MX, 1, MZ, 1.6);
      if (a >= 2.4 && a - dt < 2.4) fx("rope", MX, 1, MZ, 1.6);
      if (a >= 3.4 && a - dt < 3.4) fx("winch", MX, 6, MZ, 1.4);
      if (a >= 7.4 && a - dt < 7.4) fx("chain", MX, 9, MZ);
      if (a > 8.4) {
        enter(u, "Moored");
        came(u);
        log(u.name + " is locked on.");
        say(2, id, "secured");
        fx("lock", MX, 8, MZ, 1.6);
      }
    } else if (st === "Moored") {
      // In rough weather the ship stays on the mast and swings with the wind
      S.yaw = clamp(((S.yaw || 0) + turn(S.angle, S.wind) * dt * (0.22 + w * 0.012)) * exp(-dt * 1.4), -0.05 - w * 0.006, 0.05 + w * 0.006);
      let next = S.angle + S.yaw * dt;
      if (!PX.some((x, p) => S.reserve[p] >= 0 && shadow(p, next) && !shadow(p))) S.angle = next;
      u.gate = clamp((u.gate || 0) + dt * (S.rough || a > 49 || a < 2 ? -0.2 : 0.17));
      if (a >= 4 && a - dt < 4) { fx("bell", MX, 5, MZ); say(0, -2, "stairs"); }
      if (a >= 33 && a - dt < 33) fx("belt", MX, 9, MZ);
      if (a > 8 && a < 22) { S.resources[0] = max(0, S.resources[0] - dt * 0.24); S.resources[2] = max(0, S.resources[2] - dt * 0.14); }
      if (a >= 24 && a - dt < 24) { S.queue += u.load; u.load = 0; say(4, -2, "unload"); }
      if (a >= 40 && a - dt < 40) { u.patch++; u.wear = 0; load(u); say(4, -2, "load", cities[u.route]); }
      if (a >= 57 && u.gate === 0 && !live(14) && !shut) {
        enter(u, "Outbound");
        log(u.name + " leaves for " + cities[u.route] + ".");
        say(2, id, "release");
        fx("lock", MX, 9, MZ);
        fx("horn", MX, 12, MZ, 0.8);
      }
    } else {
      u.gate = 0;
      let f = ease((a - 3) / 6) * (3 + a * 0.12);
      u.x -= cos(S.angle) * dt * f;
      u.z -= sin(S.angle) * dt * f;
      if (a > (storm ? 11 : 22)) {
        if (u.retiring) { log("The captain of " + u.name + " has flown the last trip."); u.retiring = false; }
        S.air = -1;
        S.wait = storm ? 0 : 5;
        off(u);
        if (S.next === id) S.next = live(6) ? 8 : A.filter((i) => i !== id).sort((x, y) => S.units[x].eta - S.units[y].eta)[0];
        return;
      }
    }
    if (st === "Inbound" || st === "Capture") { u.x = MX + d * cos(S.angle); u.z = MZ + d * sin(S.angle); }
    // Gusts push the tail about, more in a storm
    u.heading = S.angle + (st === "Moored" ? (C.reduced ? 0 : 1) * sin(s * 0.7) * 0.0011 * w * (S.rough ? 3.4 : 1) + sin(s * 1.73) * 0.0005 * w : sin(s * 0.5) * 0.02 * clamp(d / 20));
    u.vx = (u.x - vx) / dt;
    u.vz = (u.z - vz) / dt;
    // The mast grows taller before the hull swings over the tower
    let rise = clamp((1.14 - abs(turn(S.angle, -2.23))) * 2.2) * 7.65;
    let height = st === "Outbound" ? min(30, 10.6 + rise + u.age * 1.6) : 10.5 + rise + d * 0.19;
    u.trim = mix(u.trim, (u.load / 40 - 0.5) * 0.032 - 0.02 * S.w[1] + 0.012 * sin(s) + (S.rough && !C.reduced ? 0.07 * sin(s * 1.1) : 0), dt * 0.5);
    u.lift = 1 + clamp((height - u.y) * 0.25 - u.vy * 0.25, -0.34, 0.34);
    u.vy += ((u.lift - 1) * 8 + 0.18 * sin(s * 1.6) - 0.14 * u.vy) * dt;
    u.y += u.vy * dt;
    u.pitch = u.trim + u.vy * 0.025;
    u.power = st === "Moored" ? 0.07 : min(1, 0.26 + hypot(u.vx, u.vz) * 0.19);
    u.rot += dt * u.power * 22;
  }
  // Small craft wait out rough weather in the hangar. One way in, the same way out.
  const DOOR = [[12.4, 4.2, 13.6], [9.2, 2.6, 1], [9.2, 1.4, -5]],
    bay = (k) => [6.6 + (k % 2) * 5, 0.72, -6.1 - (k > 1 ? 1.9 : 0)];
  function tuck(u, dt, rough, spd) {
    let k = D.indexOf(u.id), st = u.state;
    if (rough && !["Away", "Shelter", "Hangar", "Leaving"].includes(st)) { vacate(u); u.leg = 0; enter(u, "Shelter"); st = "Shelter"; }
    if (!["Shelter", "Hangar", "Leaving"].includes(st)) return false;
    u.rope = mix(u.rope, 0, dt * 3);
    if (st === "Hangar") {
      u.power = 0;
      u.bat = min(100, u.bat + dt * 3);
      if (!rough && u.age > 3 + k * 3) { u.leg = 2; enter(u, "Leaving"); }
      return true;
    }
    let [x, y, z] = u.leg < 3 ? DOOR[u.leg] : bay(k);
    steer(u, x, y, z, dt, u.leg < 1 ? spd : 3.4);
    u.rot += dt * (8 + u.power * 65);
    if (hypot(u.x - x, u.z - z) < 0.9 && abs(u.y - y) < 1.3) {
      if (st === "Leaving") { if (u.leg-- === 0) enter(u, "Orbit"); }
      else if (u.leg < 3) u.leg++;
      else if (hypot(u.x - x, u.z - z) < 0.2) { Object.assign(u, { x, y, z, vx: 0, vy: 0, vz: 0, bank: 0, pitch: 0, tilt: 0 }); enter(u, "Hangar"); }
    }
    return true;
  }
  function lane(v) {
    let s = mod(v.s, 77.2);
    if (s < 30) {
      v.x = 15 - s;
      v.z = 10.7;
      v.a = PI;
    } else if (s < 38.6) {
      v.x = -15;
      v.z = 40.7 - s;
      v.a = -PI / 2;
    } else if (s < 68.6) {
      v.x = s - 53.6;
      v.z = 2.1;
      v.a = 0;
    } else {
      v.x = 15;
      v.z = s - 66.5;
      v.a = PI / 2;
    }
  }
  function ground(dt) {
    S.ground.fill(false);
    let a = S.units[S.air];
    for (let v of S.tugs) {
      let gap = min(...S.tugs.map((q) => (q === v ? 80 : mod(q.s - v.s, 77.2)))),
        p = PX.findIndex((x) => abs(x - v.x) < 2.6),
        next = PX.findIndex((x) => abs(x - v.x - cos(v.a) * 2.2) < 2.5),
        busy = next >= 0 && S.reserve[next] >= 0 && S.units[S.reserve[next]].state !== "Charging";
      let brake =
        (busy && p < 0) ||
        (a && a.gate > 0.35 && hypot(v.x - MX - 4 * cos(S.angle), v.z - MZ - 4 * sin(S.angle)) < 2.6) ||
        (live(23) && v.i === 9);
      let dock = a && a.state === "Moored" && a.age < 27 && [0, 1, 3, 4].includes(v.i);
      if (dock && v.z < 2.2 && abs(v.x + 4) < 0.16 && v.park <= S.t) {
        v.stop = 2.8;
        v.park = S.t + 32;
      }
      // Request a link before leaving the service lane. A final approach owns it first.
      if (
        p >= 0 &&
        v.z <= 2.14 &&
        abs(v.x - PX[p]) < 0.1 &&
        v.park < S.t &&
        [0, 2, 7, 8, 9].includes(v.i) &&
        S.reserve[p] < 0 &&
        !S.locks[p] &&
        !S.pred[p]
      ) {
        v.stop = 3.1;
        v.link = p;
        v.park = S.t + 18;
        v.job = jobs[v.i];
        fx("belt", v.x, 0.23, v.z, 0.29);
      }
      if (v.stop > 0) v.stop -= dt;
      v.dock = v.stop > 0 && v.link != null ? 1.31 * sin((PI * v.stop) / 3.1) : 0;
      if (v.stop <= 0) v.link = null;
      if ((brake && (v.wait < 6 || (live(23) && v.i === 9) || busy)) || gap < 2.7 || v.stop > 0) {
        v.wait += dt;
        v.moving = false;
      } else {
        v.s = mod(v.s + dt * (dock ? 2 : 1.34), 77.2);
        v.moving = true;
        if (!brake) v.wait = 0;
        lane(v);
      }
      // Only the four crossing links intrude into the pad safety strip.
      if (p >= 0 && v.z <= 2.15 && abs(v.x - PX[p]) < 1.25 && v.stop > 0) S.ground[p] = true;
    }
  }
  function vacate(u) {
    if (u.p >= 0 && S.reserve[u.p] === u.id) S.reserve[u.p] = -1;
    u.p = -1;
  }
  function divert(u, why) {
    let p = u.p;
    if (p >= 0) {
      say(1, -1, "hold", u.name);
      vacate(u);
    }
    enter(u, "Orbit");
    u.retry = S.t + 3;
  }
  function steer(u, x, y, z, dt, speed) {
    let dx = x - u.x,
      dz = z - u.z,
      d = hypot(dx, dz),
      f = min(1.35, speed / max(0.01, d)),
      s = S.t;
    let k = u.id === 1 ? 2.25 : 3.7,
      therm = S.heat * max(0, sin(s * 0.76 + u.id)) ** 16 * clamp((u.y - 1) * 0.6);
    let gust = 0.01 * S.w[4] * clamp(d * 0.3);
    u.vx += ((dx * f - u.vx) * k + gust * cos(S.wind)) * dt;
    u.vz += ((dz * f - u.vz) * k + gust * sin(S.wind)) * dt;
    u.vy += (clamp((y - u.y) * 4, -7, 7) - u.vy * 3.2 + therm * 5) * dt;
    u.x += dt * u.vx;
    u.z += dt * u.vz;
    u.y = max(0.49, u.y + dt * u.vy);
    let v = hypot(u.vx, u.vz);
    if (v > 0.1) {
      let da = turn(u.heading, atan2(u.vz, u.vx));
      u.heading += clamp(da, -2, 2) * dt * 2;
      u.bank = mix(u.bank, clamp(da * v * 0.095, -0.58, 0.58), dt * 4);
    } else u.bank *= 1 - dt * 3;
    u.pitch = mix(u.pitch, -clamp(v * 0.046, 0, 0.33), dt * 2);
    u.tilt = mix(u.tilt, clamp(v * 0.17) * 1.44, dt * 1.4);
    u.power = clamp(0.55 + u.vy * 0.11 + v * 0.045, 0.15, 1);
  }
  function drones(dt) {
    let s = S.t,
      shut = closed(),
      rough = shut && !S.shut,
      priority = live(0) ? 6 : live(2) ? 1 : 0;
    S.rough = !!rough;
    for (let p = 0; p < 3; p++) {
      let lock = shadow(p)
        ? "Hull lock"
        : s < S.deckHold
          ? "Heavy hold"
          : live(8)
            ? "Reset"
            : live(10) && p === 1
              ? "Falcon"
              : S.birds > s
                ? "Birds"
                : live(22) && p === 1
                  ? "Service"
                  : S.ground[p]
                    ? "Tug"
                    : "";
      S.locks[p] = lock;
      S.pred[p] = S.air >= 0 && swept(p, S.angle + clamp(turn(S.angle, S.wind), -0.55, 0.55));
    }
    for (let id of priority === 6 ? [6, 1, 2, 5] : D) {
      let u = S.units[id],
        a = u.age,
        p = u.p,
        st = u.state,
        urgent = id === priority,
        spd = id === 2 ? 9 : id === 1 ? 4.5 : 6;
      if (tuck(u, dt, rough, spd)) continue;
      if (st === "Away") {
        if (shut || u.eta > 0 || (id === 6 && !u.called && !live(0) && ri(410) > 0)) continue;
        u.called = false;
        u.x = S.sector ? -32 : 32;
        u.z = 17 + id;
        u.y = 5 + id;
        u.load = ri(8) + 1;
        u.bat = max(48, u.bat);
        if (live(2) && id === 1) u.bat = 9;
        enter(u, "Orbit");
        say(2, id, "arrive", cities[u.route]);
        came(u);
        continue;
      }
      if (
        st === "Final" &&
        (S.locks[p] ||
          S.pred[p] ||
          (priority && !urgent) ||
          u.hold ||
          (live(4) && id === 1) ||
          (live(15) && id === 2))
      ) {
        divert(u, S.locks[p] || "Traffic");
        continue;
      }
      if (st === "Orbit") {
        let phase = s * 0.19 + id * 1.72,
          alt = 4.6 + id * 0.96;
        steer(
          u,
          cos(phase) * (14 + id * 0.64),
          alt + sin(s * 2 + id) * 0.15,
          17 + id * 0.8 + sin(phase) * 3.5,
          dt,
          spd,
        );
        let pref = u.request >= 0 ? [u.request] : [id % 3, (id + 1) % 3, (id + 2) % 3];
        let ready = pref.find(
          (j) =>
            !S.locks[j] &&
            !S.pred[j] &&
            S.reserve[j] < 0 &&
            !S.tugs.some((v) => v.z < 2.3 && abs(v.x - PX[j]) < 1.3 && v.stop > 0),
        );
        let legal =
          (!priority || urgent || S.units[priority].state === "Charging") &&
          !u.hold &&
          !(live(4) && id === 1) &&
          !(live(15) && id === 2) &&
          !shut &&
          s > (u.retry || 0) &&
          s > (S.spacing || 0);
        if (ready != null && legal && a > 1) {
          u.p = ready;
          S.reserve[ready] = id;
          enter(u, "Final");
          S.spacing = s + 1.3 + S.heat * 2;
          say(1, -1, "clear", u.name + ", pad " + (ready + 1));
          fx("clear", PX[ready], 1, PZ);
        } else if (a > 90 && !shut) {
          log(u.name + " gives up and flies to " + cities[u.route] + ".");
          off(u);
          continue;
        }
      } else if (st === "Final") {
        let d = hypot(PX[p] - u.x, PZ - u.z);
        steer(u, PX[p], d > 1.5 ? 4.3 : 0.55, PZ, dt, spd);
        u.eta = d / spd + max(0, u.y - 0.55) * 0.63;
        if (u.y < 0.62 && d < 0.25) {
          u.x = PX[p];
          u.z = PZ;
          u.y = 0.55;
          u.vx = u.vy = u.vz = u.bank = u.pitch = 0;
          enter(u, "Charging");
          S.queue += u.load;
          u.load = 0;
          fx("lock", u.x, 0, PZ);
          say(1, id, "land", p + 1);
        } else if (a > 45) divert(u, "Go around");
      } else if (st === "Charging") {
        u.power = max(0.025, u.power - dt * 0.38);
        u.bat = min(100, u.bat + dt * (live(18) ? 2 : 6));
        u.tilt *= 0.85;
        if (!(shut && a < 400) && (a > (id === 2 ? 9 : 15) || S.pred[p] || S.locks[p] || (priority && !urgent))) {
          load(u);
          enter(u, "Climb");
          fx("clear", u.x, 1, PZ);
        }
      } else if (st === "Climb") {
        steer(u, PX[p], 5.8, PZ + clamp(a - 1) * 6, dt, spd);
        if (u.z > 10.5) {
          vacate(u);
          enter(u, "Departure");
          say(1, id, "depart", cities[u.route]);
        }
      } else if (st === "Departure") {
        steer(u, S.sector ? 42 : -42, 8 + id, 20 + id, dt, spd);
        if (abs(u.x) > 34 || a > 22) {
          off(u);
          continue;
        }
      }
      if (u.state !== "Charging") u.bat = max(2, u.bat - dt * (0.36 + u.power * 0.2));
      u.rot += dt * (8 + u.power * 65);
      let len = id === 1 ? clamp((u.y - 0.8) / 1.6) * 1.68 : 0;
      u.rope = mix(u.rope, len, dt * 3);
      u.rate +=
        dt *
        (-6 * u.sway -
          1.1 * u.rate +
          u.bank * 1.3 +
          sin(s * 1.5) * S.w[4] * 0.006 +
          (live(4) ? 1.8 * sin(s * 2.6) : 0));
      u.sway += dt * u.rate;
    }
  }
  function mechanisms(dt) {
    let u = S.units[3],
      up = u.state === "Rising",
      travel = up || u.state === "Lowering",
      dest = up ? 0 : LOW,
      a = u.age;
    if (travel) {
      let v = live(9) ? 0 : Math.sign(dest - u.y) * min(3.6, sqrt(3 * abs(dest - u.y)));
      u.vy += clamp(v - u.vy, -dt * 1.8, dt * 1.8);
      u.y = clamp(u.y + dt * u.vy, LOW, 0);
      u.door = 0;
      u.eta = abs(dest - u.y) / 3;
      if (abs(u.y - dest) < 0.04 || a > 75) {
        u.y = dest;
        u.vy = 0;
        enter(u, up ? "Deck" : "City");
        u.announced = false;
        u.trips++;
        fx("hinge", u.x, u.y, 6);
        fx("bell", u.x, u.y, 6);
        if (up) {
          S.queue += u.load;
          S.arrivals = S.t + 4;
          S.resources = S.resources.map((n) => min(100, n + (live(5) ? 48 : 0.35)));
          if (live(5)) log("The gas is up. Tanks are filling.");
        }
      }
    } else {
      let go = (S.autoLift || S.liftGo || live(5)) && a > 7;
      u.door = clamp((u.door || 0) + dt * (go ? -1 : 1));
      if (go && u.door > 0.93 && !u.announced) {
        u.announced = true;
        fx("lift", u.x, u.y, 6);
      }
      if (go && u.door === 0) {
        enter(u, u.y < 0 ? "Rising" : "Lowering");
        u.load = live(5) ? 24 : ri(15);
        S.liftGo = false;
        fx("winch", u.x, u.y, 6);
      }
    }
    let b = S.units[9],
      active = ((S.next === 4 && S.air !== 4) || S.probe > S.t || sineCycle(100) < 0.24) && !S.rough;
    if (!active && b.state === "Sampling") b.trips++;
    b.state = active ? "Sampling" : "Winched";
    b.vy = mix(b.vy, clamp((active ? 13 : 1.1) - b.y, -1.1, 1.1), dt * 2);
    b.y += dt * b.vy;
    b.x = 16 + b.y * cos(S.wind) * 0.16;
    b.z = -5 + b.y * sin(S.wind) * 0.16;
    let r = S.units[7],
      ship = S.units[S.air],
      on = ship && ship.state === "Moored" && ((ship.age > 12 && ship.age < 46) || S.inspect > S.t);
    if (!on && r.state === "Inspecting") r.trips++;
    r.state = on ? "Inspecting" : "Docked";
    let d = on ? clamp((ship.age - 12) / 4) * clamp((46 - ship.age) / 5) : 0;
    let k = d * (8 + 5 * sin(S.t * 0.34));
    r.x = MX + k * cos(S.angle);
    r.z = MZ + k * sin(S.angle);
    r.y = 0.6 + d * (ship ? ship.y + 2.83 - (k - 9.3) ** 2 * 0.022 : 0);
    r.heading = S.angle;
  }
  function sineCycle(n) {
    return (S.t % n) / n;
  }
  function tick(dt = step) {
    let old = floor(S.t);
    S.t += dt;
    if (S.clockOn) S.time += dt * 60;
    if (S.time >= 86400) {
      S.time -= 86400;
      S.day++;
      S.daily = S.flights = S.high = 0;
      if (S.day % 7 === 0) C.season = (C.season + 1) % 4;
    }
    if (floor(S.t) > old) economy();
    let w = S.w,
      t = S.t,
      windy = C.weather === 7;
    for (let i = 0; i < 5; i++)
      w[i] = mix(w[i], i === 2 && live(3) ? 0.99 : weatherData[C.weather][i], dt * (live(3) ? 0.64 : 0.18));
    S.wind = S.dir + (0.16 + windy * 0.4) * sin(t * (windy ? 0.25 : 0.079)) + sin(t * 1.2) * w[4] * 0.002;
    S.high = max(S.high, w[4]);
    S.flip = cos(S.wind) < 0 !== !!S.sector ? S.flip + dt : 0;
    if (S.flip > 10) {
      S.sector = 1 - S.sector;
      S.flip = 0;
      say(0, -1, "sector", S.sector ? "east" : "west");
    }
    S.sun = sin((S.time / 86400 - 0.25) * tau) + [0, 0.13, 0, -0.15][C.season];
    S.heat = clamp(S.sun) * (1 - w[0]) * [0.84, 1, 0.56, 0.24][C.season];
    S.wet = clamp(S.wet + dt * (w[1] * 0.075 + live(21) * 0.1 - 0.003 - S.heat * 0.012));
    S.snow = clamp(S.snow + dt * (w[3] * 0.05 - 0.002 - 0.011 * S.heat));
    S.flash = max(0, S.flash - dt * 2.4);
    for (let u of S.units) {
      u.age += dt;
      if (u.state === "Away") u.eta = max(0, u.eta - dt);
      else u.hours += dt / 60;
    }
    ground(dt);
    air(dt);
    drones(dt);
    mechanisms(dt);
    if (S.air >= 0) {
      let u = S.units[S.air];
      S.mastY =
        u.state === "Inbound"
          ? min(u.y, 10.5 + clamp((1.14 - abs(turn(S.angle, -2.23))) * 2.2) * 7.65)
          : u.state === "Outbound"
            ? max(10.5, (S.mastY || 10.5) - dt)
            : u.y;
    } else S.mastY = 10.5;
  }

  
// ---- The drawing kit. Everything is a box; boxes that never move are written once.
// Colours are stored as square roots, so the dark blues of the night keep their steps.
T.ShaderChunk.colorspace_fragment='gl_FragColor.rgb=sqrt(max(gl_FragColor.rgb,vec3(0.)));'
T.ShaderChunk.fog_vertex=`
#ifdef USE_FOG
 #ifdef USE_INSTANCING
  vFogDepth=-(modelViewMatrix*vec4(instanceMatrix[3].xyz,1.)).z;
 #else
  vFogDepth=-mvPosition.z;
 #endif
#endif`
T.ShaderChunk.fog_fragment=`
#ifdef USE_FOG
 gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,clamp((vFogDepth-fogNear)/(fogFar-fogNear),0.,1.));
#endif`
const canvas=$('screen'),scene=new T.Scene,ortho=new T.OrthographicCamera(-30,30,20,-20,-60,760),persp=new T.PerspectiveCamera(60,1,.1,620),V=T.Vector3,Color=T.Color
const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:true})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false
const sun=new T.DirectionalLight(0xffffff,PI),ambient=new T.HemisphereLight(0xffffff,0xffffff,PI)
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:.5,far:130});sun.shadow.normalBias=.035;sun.shadow.bias=-.00027
scene.fog=new T.Fog(0xffffff,100,400)
const cube=new T.BoxGeometry,colCache=new Map,paint=new Color,co=c=>{if(typeof c!=='string')return paint.set(c);if(!colCache.has(c))colCache.set(c,new Color('#'+c));return colCache.get(c)}
const gray='a8a294',ink='24303a',ivory='fff1cd',rust='eb602b',steel='5c6a74',lemon='ffb52e',teal='338988',glass='78c6cd',white='fff9e6',coal='172736',moss='687843',berry='b23a78'
const port=new T.Group,batches=[];scene.add(port,sun,ambient,sun.target)
function batchMesh(n,mat,shadow=true,to=port){const m=new T.InstancedMesh(cube,mat,n);m.count=m.base=0;m.frustumCulled=false;m.castShadow=m.receiveShadow=shadow;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.setColorAt(0,paint);to.add(m);if(to===port)batches.push(m);return m}
const veil=(opacity,more={})=>new T.MeshBasicMaterial({transparent:true,opacity,depthWrite:false,...more})
const solid=new T.MeshLambertMaterial,bulbs=new T.MeshBasicMaterial
const buildings=batchMesh(5200,solid),lid=batchMesh(160,solid),lit=batchMesh(1500,bulbs,false),mov=batchMesh(3600,solid),trans=batchMesh(140,new T.MeshLambertMaterial({transparent:true,opacity:.42,depthWrite:false}),false),steam=batchMesh(420,veil(.42),false)
// The roof and the back wall of the tower: they step aside for the camera in there
const cap=batchMesh(90,solid),capGlass=batchMesh(4,trans.material,false)
const fixed=new Set([buildings,lid,trans,cap,capGlass])
// The sides you only see after a turn: windows, doors, pipes and ladders
function backs(){
 frame(-12.8,0,-1.46)
 for(let i=0;i<5;i++){box(-2.7+i*1.35,2.5,-4.17,.98,1.2,.08,ivory);box(-2.7+i*1.35,2.5,-4.22,.8,1,.08,'285264');box(-2.7+i*1.35,2.5,-4.27,.8,.09,.05,ivory)}
 box(2.7,.95,-4.2,1.1,1.9,.12,rust);box(-1.6,.55,-4.4,2.4,1.1,.5,steel);for(let i=0;i<4;i++)box(-2.5+i*.6,.55,-4.68,.12,.9,.06,ink);box(3.3,2,-4.3,.18,4,.18,'7f8c94');box(0,3.62,-4.2,7.3,.24,.1,rust)
 for(let i=0;i<3;i++){const z=-2.6+i*2.5;box(-3.78,1.2,z,.1,2.1,1.7,i===1?teal:lemon);for(let j=0;j<4;j++)box(-3.85,.45+j*.5,z,.05,.07,1.7,ink);box(-3.8,3,z,.08,.5,1.7,'285264')}
 box(-3.8,2.42,0,.14,.14,7.9,rust);pop()
 frame(-9.7,0,-8.65)
 for(let j=0;j<4;j++){box(0,1.3+j*1.35,-1.99,1.9,.72,.09,ivory);box(0,1.3+j*1.35,-2.04,1.7,.54,.09,'285264');box(1.86,1.3+j*1.35,.2,.09,.72,1.9,ivory);box(1.91,1.3+j*1.35,.2,.09,.54,1.7,'285264')}
 for(const z of [-1.1,-.6])box(-2.1,2.9,z,.07,5.6,.07,ink);for(let j=0;j<11;j++)box(-2.1,.4+j*.5,-.85,.07,.06,.5,ink);box(-2.1,1,1.2,.08,1.8,1,'7b4041')
 pop();frame(-11.8,3.4,-8.35,PI/2);text3('UP',0,1.5,0,.44,ivory);pop()
 frame(9.2,0,-7.52)
 for(let i=-3;i<=3;i++){box(i*1.35,1.7,-3.8,.24,3.4,.2,steel);if(i<3)box(i*1.35+.67,2.2,-3.78,.8,.9,.08,'285264')}
 for(let k=0;k<4;k++)box(0,3.5+k*.42,-3.66,9-k*k*.72,.4,.16,k%2?'8b8f8c':'9aa09c');box(0,.5,-3.82,9.6,.2,.12,rust);frame(0,4.3,-3.8,PI);text3('H-2',0,-.05,0,.16,ivory);pop()
 for(const j of [-1,1]){for(let i=-2;i<=2;i++)box(j*5.06,1.5,i*1.5,.1,3,.2,steel);for(let i=0;i<4;i++)box(j*5.05,1.9,-2.25+i*1.5,.08,.8,.9,'285264');box(j*5.08,.5,0,.08,.18,7.4,rust)}
 pop()
 // What the city sees when it looks up
 for(let i=-4;i<=4;i++)box(i*2.9,-4.93,0,.3,.24,16.4,i%2?steel:'3c4954');for(const z of [-5.4,5.4])box(0,-5.05,z,25,.2,.4,'3c4954');box(0,-5,0,25,.3,.7,rust)
 for(const x of [-9.4,9.4]){box(x,-5.05,0,3.4,.26,3.4,'7f8c94');box(x,-5.2,0,2.5,.14,2.5,ink);for(const j of [-1,1])box(x+j*1.5,-5.2,0,.2,.12,3.2,lemon);glow(x,-5.32,0,1.2,.1,1.2,'ffe2a0')}
 frame(0,-5.12,3,0,1,PI);text3('UP SHIP',0,0,0,.42,ivory,true);pop()
 rooms()
}
// Two rooms you can look into: the sorting hall with its roof off, and the control room up in the tower
const bagTone=i=>trims[i%6]
function rooms(){
 B=buildings;frame(-12.8,0,-1.46)
 // Floor of the hall: dark tiles, a yellow line where people walk
 box(-.05,.035,-.05,6.9,.05,7.7,'4a6a6c');for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if((i+j)%2)box(i*.98-.05,.063,j*1.08-.05,.95,.01,1.04,'557678');for(const x of [-2.42,.0,2.42])for(const s of [-1,1])box(x+s*.4,.075,0,.07,.012,7.3,lemon)
 // Pigeonholes over the whole back wall: one column for each city
 box(0,2.72,-3.78,6.5,1.76,.2,'7b5a44');for(let i=0;i<12;i++)for(let j=0;j<4;j++){box(-2.98+i*.54,2.08+j*.42,-3.66,.46,.34,.06,'3a2c30');if(seed(i*4+j+60)>.3)box(-2.98+i*.54+.06*(seed(i+j)-.5),1.99+j*.42,-3.58,.2+seed(i*3+j)*.18,.14+seed(i+j*5)*.12,.16,bagTone(i+j*2))}for(let i=0;i<12;i++)box(-2.98+i*.54,3.68,-3.62,.34,.14,.05,bagTone(i));box(0,.9,-3.72,6.3,1.2,.1,'39535a');box(0,.3,-3.4,6.2,.1,.5,'a87a52')
 for(let i=0;i<9;i++)box(-2.8+i*.7,.52,-3.4,.42+.1*(i%2),.34,.36,bagTone(i*5+1))
 // Racks along the left wall, with parcels and a clock above
 for(const y of [.55,1.25,1.95])box(-3.12,y,-.6,.56,.07,4.6,steel);for(const z of [-2.85,-1.35,.15,1.65])box(-3.12,1.15,z,.5,2.3,.08,ink)
 for(let i=0;i<21;i++){const r=.24+seed(i+90)*.16;box(-3.1,.6+floor(i/7)*.7+r/2,-2.6+(i%7)*.66,.4,r,.34+seed(i+12)*.18,bagTone(i*7+2));box(-2.9,.6+floor(i/7)*.7+r/2,-2.6+(i%7)*.66,.03,r+.01,.07,ivory)}
 box(-3.34,2.9,-.6,.08,.7,.7,ivory);box(-3.29,2.9,-.6,.04,.56,.56,'fffbe8');box(-3.26,2.98,-.6,.03,.24,.05,ink);box(-3.26,2.9,-.52,.03,.05,.2,ink);box(-3.36,2.8,1.5,.05,.9,.7,teal);box(-3.33,2.9,1.5,.04,.4,.44,lemon)
 // Weighing and wrapping
 box(-2.75,.42,3,1.1,.1,.9,'a87a52');for(const a of [-1,1])for(const b of [-1,1])box(-2.75+a*.45,.2,3+b*.35,.09,.4,.09,ink);box(-2.95,.54,3,.44,.14,.44,steel);box(-2.95,.9,2.8,.4,.42,.08,ivory);box(-2.95,.74,3.02,.3,.26,.28,'c93b28');box(-2.4,.54,3.1,.16,.16,.5,'d9b98a');box(-2.4,.56,2.7,.2,.2,.2,'f3e4c4')
 for(const [x,z,c] of [[2.95,-3,0],[2.98,-2.3,3],[2.9,3.2,1]]){box(x,.32,z,.6,.6,.55,'c9b48c');box(x,.66,z,.4,.14,.36,'b39a82');box(x,.4,z+.29,.3,.2,.02,bagTone(c))}
 // Two roof beams stay when the roof is off, with lamps on them
 for(const z of [-2.1,1.5]){box(0,3.66,z,7,.12,.14,steel);for(const x of [-1.48,1.48]){box(x,3.42,z,.05,.4,.05,ink);box(x,3.2,z,.52,.1,.52,rust);glow(x,3.12,z,.36,.08,.36,'fff0c0')}}
 pop()
 // Up in the tower: desks with screens, a strip board, a round radar table, a shelf, coffee
 frame(-9.7,6.66,-8.65)
 box(0,.05,0,6.2,.1,3.7,'35505a');for(let i=0;i<4;i++)box(-2.2+i*1.5,.105,0,.05,.01,3.6,'2b434d')
 for(let i=0;i<4;i++){const x=-2.1+i*1.4;box(x,.56,1.32,1.24,.08,.6,'e6d3b0');box(x,.3,1.5,1.2,.5,.2,'285264');box(x-.26,.84,1.5,.46,.38,.07,ink);glow(x-.26,.84,1.455,.4,.31,.02,i%2?'2b6a72':'1a5a6a');for(let k=0;k<4;k++)glow(x-.4+k*.09,.76+.07*((k*3+i)%4),1.44,.06,.03,.02,['7bffb3','ffcb47','7cf7e7'][(k+i)%3]);box(x+.3,.8,1.5,.36,.3,.07,ink);glow(x+.3,.8,1.455,.3,.23,.02,i%2?'8a4a2a':'335a8a');box(x+.05,.62,1.18,.34,.03,.14,ink);box(x+.48,.65,1.2,.09,.12,.09,[rust,lemon,ivory,teal][i])
  if(i%3){box(x,.3,.72,.42,.08,.42,berry);box(x,.56,.52,.4,.46,.07,berry);box(x,.14,.72,.07,.28,.07,ink)}}
 // Strip board on the back wall: one strip for each craft
 box(2.98,.72,-.95,.08,1.36,1.5,'39434d');for(let i=0;i<4;i++)for(let j=0;j<5;j++)box(2.92,.3+j*.23,-1.5+i*.37,.04,.16,.31,['f3e4c4','ffcb47','9ef7e1','f0a5c4'][(i*3+j)%4]);box(2.98,.72,.45,.08,1,.9,'f0dcb4');box(2.93,.72,.36,.03,.94,.14,'5fa9a7');box(2.93,.84,.6,.03,.05,.4,'c4553a')
 box(-2.7,.38,-1.1,.62,.76,.9,'a87a52');box(-2.7,.78,-1.1,.68,.06,.96,'e6d3b0');box(-2.75,.98,-1.35,.26,.34,.24,ink);box(-2.7,.9,-1.35,.1,.12,.3,'c93b28');for(let i=0;i<3;i++)box(-2.62+.12*(i%2),.87,-1+i*.18,.1,.12,.1,[ivory,teal,lemon][i]);box(-2.7,.2,.1,.4,.4,.4,wall);for(let i=0;i<7;i++)box(-2.7+(seed(i)-.5)*.5,.55+seed(i+3)*.5,.1+(seed(i+6)-.5)*.5,.18,.2,.16,i%2?'669e4c':'35704e')
 box(0,.11,-.45,2.4,.02,1.6,berry);box(0,.125,-.45,2.1,.02,1.3,'8a2a5e')
 box(.9,.3,-.35,.36,.6,.36,'285264');box(.9,.64,-.35,1.1,.1,1.1,ink);box(.9,.64,-.35,1.3,.1,.8,ink);box(.9,.64,-.35,.8,.1,1.3,ink);glow(.9,.7,-.35,1,.03,1,'14444c');glow(.9,.7,-.35,1.16,.028,.7,'14444c');glow(.9,.7,-.35,.7,.028,1.16,'14444c')
 pop()
}

let B = buildings,
    stack = times(19, () => new T.Matrix4()),
    depth = 0,
    mat = new T.Matrix4(),
    q = new T.Quaternion(),
    euler = new T.Euler(),
    pos = new V(),
    scale = new V(),
    up = new V(0, 1, 0),
    vec = new V();
  function frame(x, y, z, yaw = 0, sc = 1, bank = 0, pitch = 0) {
    mat.compose(pos.set(x, y, z), q.setFromEuler(euler.set(bank, -yaw, pitch, "YXZ")), scale.setScalar(sc));
    stack[depth + 1].multiplyMatrices(stack[depth], mat);
    depth++;
  }
  function pop() {
    depth--;
  }
  function add(m, c) {
    if (depth) mat.premultiply(stack[depth]);
    m.setMatrixAt(m.count, mat);
    m.setColorAt(m.count++, co(c));
  }
  function box(x, y, z, a, b, d, c, m = B, yaw = 0, roll = 0, pitch = 0) {
    if (yaw || roll || pitch)
      mat.compose(pos.set(x, y, z), q.setFromEuler(euler.set(roll, -yaw, pitch, "YXZ")), scale.set(a, b, d));
    else mat.makeScale(a, b, d).setPosition(x, y, z);
    add(m, c);
  }
  function rod(x, y, z, X, Y, Z, r, c, m = B) {
    vec.set(X - x, Y - y, Z - z);
    let l = max(0.001, vec.length());
    mat.compose(
      pos.set((x + X) / 2, (y + Y) / 2, (z + Z) / 2),
      q.setFromUnitVectors(up, vec.normalize()),
      scale.set(r, l, r),
    );
    add(m, c);
  }
  function ring(x, y, z, r, n, width, h, c, m = B, skip = 0, spin = 0) {
    for (let i = 0; i < n; i++) {
      if (skip && i % skip === 0) continue;
      let a = (i * tau) / n + spin;
      box(x + r * cos(a), y, z + r * sin(a), width, h, ((r * tau) / n) * (skip ? 0.8 : 1.035), c, m, a);
    }
  }
  function glow(x, y, z, a, b, d, c) {
    box(x, y, z, a, b, d, c, lit);
  }
  function seed(i) {
    let x = sin(i * 37.751 + 92) * 42637.87;
    return x - floor(x);
  }
  function finish() {
    for (let b of batches) {
      if (b.instanceColor) {
        b.instanceMatrix.needsUpdate = true;
        b.instanceColor.needsUpdate = true;
      }
      b.base = b.count;
    }
  }
  const font = {
    0: "75557",
    1: "26227",
    2: "71747",
    3: "71717",
    4: "55711",
    5: "74717",
    6: "74757",
    7: "71111",
    8: "75757",
    9: "75717",
    V: "55552",
    M: "57755",
    Z: "71247",
    H: "55755",
    F: "74644",
    A: "25755",
    R: "65655",
    T: "72222",
    C: "74447",
    O: "75557",
    S: "74717",
    E: "74647",
    I: "72227",
    L: "44447",
    N: "57775",
    U: "55557",
    B: "65656",
    P: "75744",
    G: "74557",
    D: "65556",
    "-": "00700",
  };
  function text3(str, x, y, z, k, c, flat = false, m = B) {
    for (let j = 0; j < str.length; j++) {
      let g = font[str[j]];
      if (!g) continue;
      for (let i = 0; i < 5; i++)
        for (let h = 0; h < 3; h++)
          if (g[i] & (4 >> h))
            box(
              x + (4 * j - str.length * 2 + 1 + h) * k,
              y + (flat ? 0 : 2 - i) * k,
              z + (flat ? i - 2 : 0) * k,
              k * 1.01,
              flat ? 0.027 : k * 1.01,
              flat ? k * 1.01 : 0.045,
              c,
              m,
            );
    }
  }
  
// Architectural kit. One unit represents roughly two metres on the deck.
  const trims = [rust, teal, lemon, "c93b28", "597891", ivory],
    wall = "c9bfab",
    slate = "4b5962",
    pane = "285264";
  function slab(x, y, z, w, h, d, c, r = 1) {
    box(x, y, z, w - 2 * r, h, d, c);
    box(x, y, z, w, h, d - 2 * r, c);
    for (let i of [-1, 1])
      for (let j of [-1, 1])
        for (let k = 0; k < 5; k++) {
          let f = r * sqrt(1 - ((k + 0.5) / 5) ** 2);
          box(x + i * (w / 2 - r + f / 2), y, z + j * (d / 2 - r + ((k + 0.5) * r) / 5), f, h, r / 5, c);
        }
  }
  function crate(x, y, z, c = rust, k = 1) {
    frame(x, y, z, 0, k);
    box(0, 0.4, 0, 1.36, 0.8, 0.94, c);
    box(0, 0.08, 0, 1.45, 0.16, 1, ink);
    for (let a of [-0.46, 0.46]) box(a, 0.46, 0, 0.086, 0.79, 1.01, slate);
    box(-0.1, 0.49, 0.49, 0.39, 0.2, 0.03, ivory);
    pop();
  }
  function rail(x, y, z, len, ang = 0, H = 0.68, wind = false) {
    frame(x, y, z, ang);
    for (let j = 0; j <= ceil(len / 1.7); j++)
      box((j * len) / ceil(len / 1.7), H / 2, 0, 0.065, H, 0.065, steel);
    box(len / 2, H, 0, len, 0.068, 0.068, ink);
    box(len / 2, H * 0.44, 0, len, 0.043, 0.043, steel);
    if (wind) box(len / 2, H * 0.5, 0, len, H, 0.04, glass, trans);
    pop();
  }
  const ceil = Math.ceil;
  function vent(x, y, z, w = 1) {
    box(x, y + 0.34, z, w, 0.68, w, gray);
    for (let i = -2; i <= 2; i++) box(x, y + 0.7, z + i * w * 0.15, w * 0.78, 0.055, w * 0.076, ink);
  }
  function tank(x, y, z, r, h, c) {
    for (let i = 0; i < 3; i++)
      box(x, y + h * 0.5, z, r * [1.96, 1.62, 1.04][i], h, r * [1.04, 1.62, 1.96][i], c);
    for (let a of [0.1, 0.86]) ring(x, y + h * a, z, r, 12, 0.119, 0.18, slate);
    box(x, y + h, z, r * 1.13, 0.25, r * 1.1, steel);
    box(x, y + h + 0.24, z, 0.17, 0.36, 0.17, rust);
  }
  function tree(x, y, z, n) {
    box(x, y + 0.28, z, 1.38, 0.56, 1.25, wall);
    box(x, y + 0.56, z, 1.25, 0.04, 1.13, "504237");
    for (let i = 0; i < 10; i++)
      box(
        x + seed(n + i) * 1 - 0.5,
        y + 0.68 + seed(n * 18 + i) * 0.48,
        z + seed(n * 5 + i) - 0.5,
        0.42,
        0.32 + seed(i) * 0.52,
        0.4,
        [moss, "91aa49", "4c6241", "859249", "b1923c"][i % 5],
      );
  }
  function padModel(x, p) {
    frame(x, 0, PZ);
    box(0, 0.027, 0, 7.64, 0.055, 7.65, steel);
    for (let i = 0; i < 5; i++) {
      let r = sqrt(1 - (i / 5) ** 2) * 7.48;
      box(0, 0.056 + i * 0.001, 0, r, 0.045, 1.51 * (i + 1), "687379");
    }
    ring(0, 0.09, 0, 3.52, 40, 0.14, 0.044, ivory);
    ring(0, 0.096, 0, 3.13, 32, 0.16, 0.04, lemon, B, 4);
    ring(0, 0.092, 0, 2.28, 28, 0.32, 0.042, ink);
    ring(0, 0.119, 0, 2.28, 32, 0.095, 0.026, teal);
    for (let j of [-1, 1]) {
      for (let i = -1; i <= 1; i++) box(j * 3.35, 0.09, i * 1.15, 0.52, 0.06, 0.94, ink);
      for (let i = -1; i <= 1; i++)
        box(j * 3.55, 0.095, j * 3.35 + i * 0.22, 0.56, 0.045, 0.1, lemon, B, -0.47);
    }
    text3("V" + (p + 1), 0, 0.117, 0.1, 0.346, white, true);
    for (let k = -3; k <= 3; k++) box(k * 0.37, 0.085, -3.85, 0.17, 0.06, 0.33, lemon);
    pop();
  }
  function tower() {
    frame(-9.7, 0, -8.65);
    box(0, 3.35, 0, 3.62, 6.7, 3.9, wall);
    box(-1.71, 3.24, 0.3, 0.7, 6.48, 4, rust);
    box(0, 3.8, 1.98, 2.38, 4.64, 0.14, ink);
    for (let i = 0; i < 7; i++) box(0.2, 1.54 + i * 0.62, 2.08, 2.14, 0.17, 0.19, steel);
    box(0, 6.38, 0, 7.52, 0.56, 5.34, wall);
    box(0, 6.04, 0, 5.54, 0.32, 4.52, steel);
    box(0, 7.54, 0, 6.55, 1.92, 3.96, pane, capGlass);
    B = cap;
    box(0, 7.33, -1.93, 6.36, 1.58, 0.15, "39434d");
    for (let i = 0; i < 5; i++) box(-2.3 + i * 1.15, 7.6, -2.03, 0.8, 0.7, 0.06, pane);
    B = buildings;
    for (let j of [-1, 1]) {
      B = j < 0 ? cap : buildings;
      for (let i = -3; i <= 3; i++) box(i * 1.02, 7.49, j * 2, 0.085, 1.86, 0.1, ink);
      B = buildings;
      for (let i = -2; i <= 2; i++) box(j * 3.17, 7.49, i, 0.11, 1.86, 0.085, ink);
    }
    B = cap;
    box(0, 8.53, 0, 7.27, 0.35, 4.74, ink);
    box(0, 8.82, 0, 7.58, 0.25, 4.96, ivory);
    box(0, 8.27, 2.07, 6.57, 0.14, 0.21, rust);
    rail(-3.65, 6.65, 2.58, 7.3);
    rail(3.63, 6.65, -2.4, 5, PI / 2);
    vent(-2, 8.9, 0, 1.6);
    box(0.8, 9.38, 0, 2.15, 0.92, 1.74, wall);
    for (let i = 0; i < 3; i++) {
      let x = -2.93 + i * 0.58;
      box(x, 10.19, -1, 0.082, 2.6 + i, 0.082, steel);
      box(x, 11.55 + i / 2, -1, 0.14, 0.33, 0.14, rust);
    }
    box(1, 10.4, 0, 0.27, 2.1, 0.27, ink);
    box(1, 11.4, 0, 0.8, 0.2, 0.8, white);
    B = buildings;
    pop();
  }
  function hub() {
    frame(-12.8, 0, -1.46);
    box(0, 2, -4, 7.34, 4, 0.28, wall);
    box(-3.57, 1.87, 0, 0.32, 3.74, 8, gray);
    box(0, 1.96, 3.82, 6.75, 3.8, 0.09, glass, trans);
    box(3.56, 2, -1.38, 0.05, 3.7, 5.15, glass, trans);
    for (let i = -3; i <= 3; i++) box(3.6, 1.89, i * 1.25, 0.14, 3.78, 0.12, ink);
    B = lid;
    for (let i = -3; i <= 3; i++) box(i * 1.14, 1.89, 3.87, 0.134, 3.78, 0.14, ink);
    for (let j of [0, 1, 2]) box(0, 0.46 + j * 1.28, 3.9, 7.27, 0.12, 0.11, steel);
    box(0, 3.87, 0, 8, 0.52, 8.52, wall);
    box(0, 4.19, 0, 7.6, 0.15, 8.1, "3f6f74");
    box(0, 3.59, 4, 7.65, 0.56, 0.32, rust);
    text3("SORT", -0.92, 3.6, 4.19, 0.082, white);
    for (let j = 0; j < 3; j++) {
      vent(-2.45, 4.22, 2.5 - j * 2.21, 1.45);
      box(0.55, 4.43, 1.7 - j * 1.8, 3.49, 0.33, 1.27, pane);
      for (let k = 0; k < 6; k++) box(-0.88 + k * 0.56, 4.62, 1.7 - j * 1.8, 0.04, 0.05, 1.31, steel);
    }
    rail(-3.83, 4.15, 4.05, 7.66);
    B = buildings;
    for (let j of [-1, 1]) {
      box(j * 1.48, 0.52, 0, 1.35, 0.41, 6.3, steel);
      for (let i = -9; i <= 9; i++) box(j * 1.48, 0.77, i * 0.34, 1.34, 0.08, 0.2, ink);
    }
    for (let j = 0; j < 6; j++) glow(-2.5 + j, 0.99 + ((0.2 * j) % 1), -3.8, 0.7, 0.51, 0.08, "68fdd1");
    pop();
  }
  function hangar() {
    frame(9.2, 0, -7.52);
    box(0, 1.7, -3.62, 10, 3.4, 0.26, ink);
    for (let j of [-1, 1]) {
      box(j * 4.76, 1.5, 0, 0.54, 3, 7.4, wall);
      for (let i = 0; i < 8; i++) {
        let y = 2.9 + 2.3 * sqrt(1 - ((7 - i) / 8) ** 2),
          x = (7.5 - i) * 0.617 * j;
        box(x, y, 0, 0.68, 0.63, 7.67, gray);
        box(x, y, 3.88, 0.66, 0.66, 0.35, i > 4 ? rust : wall);
        for (let k = -1; k <= 1; k++) box(x, y + 0.34, k * 2.85, 0.66, 0.12, 0.15, steel);
      }
      for (let k = -1; k <= 1; k++) {
        box(j * 4.4, 1.65, k * 2.6, 0.61, 3.3, 0.26, steel);
        glow(j * 4.3, 1.9, k * 2.6 + 0.16, 0.27, 1.89, 0.19, "7af9e4");
      }
    }
    box(0, 4.2, 3.72, 8.03, 1.36, 0.33, ink);
    text3("H-2", 0, 4.26, 3.93, 0.156, ivory);
    box(0, 0.37, 0.52, 4.2, 0.74, 2.94, steel);
    rail(-4.89, 0, 4, 1.06);
    for (let i = 0; i < 4; i++) {
      crate(-3.4, (i % 2) * 0.84, -2 + floor(i / 2) * 1.23, trims[i]);
      glow(2.65 + i * 0.33, 1.15, -1, 0.19, 0.57, 0.59, "61ffbf");
    }
    pop();
    for (let j = 0; j < 3; j++) {
      tank(-2.7 + j * 2.22, 0, -9.72, 0.91, 3.93 - (j % 2) * 0.78, j === 1 ? rust : ivory);
      box(-2.7 + j * 2.22, 1.76, -8.8, 1.02, 0.49, 0.18, teal);
    }
    for (let k = 0; k < 2; k++) {
      box(-0.65, 0.43 + k * 0.6, -8.22, 6.5, 0.17, 0.18, steel);
      box(2.58, 0.85, -8.22, 0.15, 1.02, 0.18, steel);
    }
    for (let i = 0; i < 6; i++) {
      let x = 15 + (i % 2),
        z = -10 + floor(i / 2) * 1.4;
      box(x, 0.89, z, 0.86, 1.78, 1.22, ink);
      glow(x, 1.56, z + 0.63, 0.58, 0.1, 0.04, "69f7c5");
    }
  }
  function architecture() {
    B = buildings;
    slab(0, -1.1, 0, 35.8, 2.1, 24.7, wall, 2.35);
    slab(0, -2.52, 0, 34, 0.84, 23.06, slate, 2.1);
    slab(0, -3.45, 0, 30.4, 1.27, 20.45, gray, 2);
    slab(0, -4.41, 0, 26, 0.79, 17, ink, 1.5);
    slab(0, -0.163, 0, 35.53, 0.32, 24.49, "c6bca4", 2.04);
    for (let j of [-1, 1]) {
      for (let i = -7; i <= 7; i++) {
        let x = i * 2;
        box(x, -1.17, j * 12.356, 0.047, 2.03, 0.06, "938879");
        box(x, -2.56, j * 11.13, 1.37, 1.04, 1.32, gray);
        box(x, -3.49, j * 10.41, 0.68, 1.35, 1.58, steel);
        box(x, -1.29, j * 12.38, 1.51, 0.32, 0.09, ink);
        box(x, -1.29, j * 12.45, 1.28, 0.09, 0.05, steel);
        if (i % 3 === 0) {
          box(x, -0.3, j * 12.39, 0.92, 0.29, 0.4, steel);
          glow(x, -0.28, j * 12.62, 0.68, 0.11, 0.06, "ffbd52");
        }
      }
      for (let i = -5; i <= 5; i++) {
        box(j * 17.93, -1, i * 1.9, 0.11, 1.63, 0.95, slate);
        box(j * 16.78, -2.81, i * 1.9, 1.8, 1.2, 1.16, gray);
      }
      box(0, -2.67, j * 11.88, 28, 0.16, 0.17, rust);
      for (let i = -2; i <= 2; i++) {
        box(i * 5, -4.4, j * 7.23, 3.32, 1.91, 3.11, steel);
        box(i * 5, -5.44, j * 7.23, 2.57, 0.36, 2.57, ink);
        glow(i * 5, -5.61, j * 7.23, 1.89, 0.08, 1.89, "65cfdd");
      }
      box(j * 17.5, 0.25, -1, 0.43, 0.62, 18, wall);
    }
    box(0, -1.05, 12.53, 6.79, 1.75, 0.23, ink);
    text3("UP SHIP", 0, -1, 12.69, 0.24, ivory);
    for (let i = -2; i <= 2; i++) box(i * 7, 0.009, 0, 0.05, 0.018, 22.2, "a29a8b");
    for (let i of [-7.2, -0.6]) box(0, 0.01, i, 34, 0.014, 0.05, "a29a8b");
    for (let i = 0; i < 150; i++) {
      let x = seed(i + 26) * 33 - 16,
        z = seed(i + 802) * 22 - 11;
      box(x, 0.021, z, 0.2 + seed(i + 71) * 0.7, 0.022, 0.16 + seed(i + 9) * 0.2, "a69f90");
    }
    rail(-15, 0, -12, 30);
    rail(17.48, 0.46, -10, 19, PI / 2);
    rail(-17.5, 0.48, -10, 13, PI / 2);
    for (let j of [-1, 1]) {
      rail(j < 0 ? -15 : 2, 0.02, 11.94, 13);
      box(j * 8.5, 0.086, 11.99, 13, 0.21, 0.29, wall);
    }
    for (let k = 0; k < 2; k++) {
      box(0, 0.029, k ? 2.1 : 10.7, 30, 0.04, 1.28, "8f8e86");
      for (let i = -14; i <= 14; i++) box(i, 0.058, k ? 2.1 : 10.7, 0.52, 0.025, 0.079, ivory);
    }
    for (let x of [-15, -5, 5, 15]) {
      box(x, 0.035, 6.4, 1.24, 0.038, 8.6, gray);
      for (let j of [-1, 1])
        for (let i = 0; i < 4; i++) box(x, 0.07, 6.4 + j * (2.8 + i * 0.2), 0.93, 0.025, 0.09, lemon);
    }
    for (let i = 0; i < 3; i++) padModel(PX[i], i);
    ring(MX, 0.065, MZ, 3.78, 58, 0.15, 0.03, rust, B, 4);
    ring(MX, 0.075, MZ, 3.42, 52, 0.085, 0.04, ivory);
    for (let i = 0; i < 18; i++) {
      let a = (i * tau) / 18;
      box(MX + 2 * cos(a), 0.083, MZ + 2 * sin(a), 0.65, 0.09, 0.46, i % 2 ? lemon : ink, B, a);
    }
    tower();
    hub();
    hangar();
    for (let i = 0; i < 7; i++) {
      let x = (i % 3) * 1.48 + 0.6,
        z = -4.64 + floor(i / 3) * 1.13;
      crate(x, 0, z, trims[i % 5]);
      if (i < 3) crate(x, 0.83, z, trims[i + 2]);
    }
    for (let j of [-1, 1])
      for (let k of [-1, 1]) {
        let x = MX + j * 0.67,
          z = MZ + k * 0.67;
        box(x, 4.26, z, 0.22, 8.52, 0.22, steel);
        for (let i = 0; i < 5; i++) rod(x, i * 1.6, z, MX - j * 0.67, i * 1.6 + 1.6, z, 0.117, rust);
        box(x, 0.57, z, 0.63, 1.14, 0.63, ink);
        box(x, 1, z, 0.67, 0.42, 0.67, lemon);
      }
    for (let i = 0; i < 6; i++) box(MX, 1.4 * i + 0.45, MZ, 1.62, 0.16, 1.62, steel);
    for (let i = 0; i < 18; i++) box(MX, 0.36 + i * 0.43, MZ + 0.84, 0.57, 0.065, 0.15, ivory);
    box(MX, 8.48, MZ, 2.13, 0.41, 2.13, ink);
    box(MX, 9.42, MZ, 0.97, 1.66, 0.97, rust);
    box(MX, 10.36, MZ, 1.22, 0.64, 1.19, steel);
    for (let j of [-1, 1]) {
      rod(MX, 6, MZ, MX + j * 2.8, 0.32, MZ + 1.64, 0.055, ink);
      for (let i = 0; i < 3; i++) box(MX + j * 2.8, 0.25 + i * 0.16, MZ + 1.7, 0.93, 0.2, 0.62, "ae9261");
    }
    frame(14, 0, -0.83);
    box(0, 0.9, 0, 3.16, 1.8, 1.45, teal);
    box(0, 1.16, 0.77, 2.86, 0.95, 0.15, ink);
    box(0, 0.74, 1, 3.33, 0.12, 0.51, wall);
    for (let i = 0; i < 9; i++) box(-1.6 + i * 0.4, 2, 0, 0.41, 0.28, 2.24, i % 2 ? ivory : rust);
    text3("CAFE", 0, 1.68, 0.91, 0.102, white);
    pop();
    rail(12.31, 0, 4.48, 4.6, 0, 1, true);
    rail(16.9, 0, 0.11, 4.42, PI / 2, 1, true);
    for (let i = 0; i < 5; i++)
      tree(
        ...[
          [16, -2],
          [12, 0.07],
          [16, 8],
          [16, -11],
          [-16, -9],
        ][i].flatMap((n, j) => (j ? [n] : [n, 0])),
        i + 3,
      );
    box(16, 2.6, -3.12, 0.12, 5.2, 0.12, ink);
    box(16, 4.75, -3.12, 0.2, 0.45, 0.2, ivory);
    for (let j of [-1, 1]) {
      let z = 6 + j * 1.53;
      box(-17.8, -2.3, z, 0.32, 10, 0.32, steel);
      box(-17.8, -2.3, z + 0.23, 0.13, 10, 0.13, rust);
      for (let i = 0; i < 4; i++) box(-17.8, -i * 2, z, 0.96, 0.25, 0.6, gray);
    }
    box(-17.72, 2.48, 6, 2.5, 0.53, 3.9, lemon);
    box(-17.72, 2.13, 6, 2.45, 0.22, 3.78, ink);
    text3("L1", -17.7, 2.51, 8, 0.11, ink);
    backs();
    finish();
    B = mov;
  }

  
function rotor(x, y, z, r, t, c = ink, duct = false) {
    frame(x, y, z);
    box(0, 0, 0, 0.25, 0.27, 0.25, c);
    for (let k = 0; k < 2; k++) box(0, 0.16, 0, r * 2, 0.072, 0.12, k ? steel : ink, B, t + (k * PI) / 2);
    if (duct) ring(0, 0.12, 0, r, 10, 0.079, 0.1, steel);
    box(0, 0.23, 0, 0.18, 0.1, 0.18, lemon);
    pop();
  }
  function drone(id, t, tilt = 0, rope = 0, sway = 0) {
    let c = id === 1 ? lemon : id === 5 ? rust : id === 6 ? white : teal,
      n = id === 1 ? 6 : id === 5 ? 2 : 4;
    if (id === 5) {
      box(0, 0, 0, 1.15, 0.18, 4.25, live(7) ? teal : ivory);
      box(1.1, 0.25, 0, 0.65, 0.76, 0.22, rust);
      box(1.1, 0.38, 0, 0.42, 0.1, 1.36, white);
    }
    box(0, 0, 0, id === 5 ? 2.8 : 1.55, 0.59, 1.09, c);
    box(-0.72, 0.02, 0, 0.38, 0.39, 0.89, coal);
    box(0, 0.36, 0, 1, 0.16, 0.75, ink);
    for (let j of [-1, 1]) {
      box(0, -0.37, j * 0.43, 1.25, 0.18, 0.155, ink);
      glow(-0.64, 0.02, j * 0.59, 0.15, 0.12, 0.12, j > 0 ? "ff5030" : "36ffc7");
    }
    for (let i = 0; i < n; i++) {
      let a = ((i + 0.5) * tau) / n,
        x = cos(a) * 1.5,
        z = sin(a) * (n === 2 ? 1.97 : 1.5);
      rod(0, 0.05, 0, x, 0.2, z, 0.146, steel);
      frame(x, 0.25, z, 0, 1, 0, tilt);
      rotor(0, 0, 0, n === 2 ? 1 : 0.68, t * (i % 2 ? 1 : -1), c, n === 6);
      pop();
    }
    if (id === 6) {
      glow(0, 0.51, 0, 0.44, 0.21, 0.37, sin(t * 0.53) > 0 ? "318fff" : "c5fdff");
      box(0, 0, 0.57, 0.73, 0.16, 0.05, rust);
      box(0, 0, 0.57, 0.17, 0.48, 0.05, rust);
    }
    if (id === 1 && rope > 0.08) {
      frame(0, -0.18, 0, 0, 1, sway);
      for (let j of [-1, 1]) rod(0, 0, j * 0.4, 0, -rope, j * 0.49, 0.045, ink);
      crate(0, -rope - 0.6, 0, rust, 0.87);
      pop();
    }
  }
  function cart(v) {
    let i = v.i,
      c = [lemon, ivory, teal, wall, "5497b8", rust, "bf3724", white, lemon, rust, teal, "996138"][i];
    frame(v.x, 0.095, v.z + (v.dock || 0), v.a);
    box(0, 0.26, 0, 1.86, 0.32, 0.92, c);
    for (let j of [-1, 1]) for (let k of [-1, 1]) box(j * 0.61, 0.17, k * 0.43, 0.38, 0.34, 0.19, ink);
    box(0.63, 0.57, 0, 0.51, 0.38, 0.79, ink);
    glow(0.88, 0.63, 0, 0.09, 0.12, 0.49, "fed56e");
    if ([0, 8, 11].includes(i)) {
      let cargo = S.batches.find((b) => b.stage === 4 && b.tug === i);
      crate(-0.24, 0.44, 0, cargo ? trims[cargo.route % 6] : i === 11 ? moss : rust, 0.71);
    }
    if (i === 1 || i === 4) box(-0.25, 0.75, 0, 1.14, 0.7, 0.75, c);
    if (i === 3)
      for (let j = 0; j < 5; j++) box(-0.73 + j * 0.245, 0.53 + j * 0.13, 0, 0.28, 0.18, 0.77, white);
    if (i === 2) for (let j = 0; j < 3; j++) glow(-0.56 + j * 0.3, 0.61, 0, 0.18, 0.33, 0.64, "59f5c5");
    if (i === 5 || i === 10) box(1, 0.16, 0, 0.22, 0.34, 1.31, steel);
    if (i === 6 || i === 7) {
      glow(0.6, 0.83, 0, 0.32, 0.2, 0.21, i === 6 ? "ff4e17" : "51a7ff");
      box(-0.27, 0.61, 0, 1.17, 0.37, 0.67, ivory);
    }
    pop();
  }
  function human(r, x, y, z, a = 0, sc = 1, arms = 0) {
    let j = r.role,
      i = r.i,
      jacket = [
        pane,
        ivory,
        rust,
        lemon,
        teal,
        rust,
        "805979",
        "c75842",
        "417b85",
        lemon,
        "816a48",
        teal,
        "5f86a8",
      ][j],
      walk = r.walk ? sin(S.t * 8 + i) * 0.14 : 0;
    frame(x, y, z, a, sc);
    for (let k of [-1, 1]) {
      box(k * 0.086, 0.181, k * walk, 0.12, 0.362, 0.14, ink);
      if (!arms) box(k * 0.202, 0.49, k * walk * 0.5, 0.098, 0.32, 0.13, jacket);
    }
    box(0, 0.51, 0, 0.327, 0.39, 0.24, jacket);
    box(0, 0.827, 0.01, 0.26, 0.27, 0.25, ["d59661", "edaf78", "915730"][i % 3]);
    box(0, 0.974, 0, 0.31, 0.12, 0.3, j < 6 ? (i % 2 ? lemon : ivory) : ink);
    if ([2, 3, 4, 9].includes(j)) box(0, 0.47, 0, 0.35, 0.078, 0.269, "fff07a", night > 0.35 ? lit : B);
    if (r.umbrella) {
      box(0.13, 1, 0.12, 0.04, 0.89, 0.04, ink);
      slab(0, 1.29, 0, 1.02, 0.12, 1, trims[i % 6], 0.29);
      box(0, 1.39, 0, 0.63, 0.16, 0.63, trims[i % 6]);
    }
    if (j === 8 || (live(34) && j === 7)) {
      box(0, 0.76, 0.26, 0.34, 0.22, 0.29, ink);
      if (!C.reduced && mod(S.t + i, 11) < 0.15) glow(0, 0.87, 0.43, 0.3, 0.3, 0.06, white);
    }
    if (j === 3) glow(0.32, 0.58, 0.19, 0.33, 0.2, 0.19, "7bffb3");
    if (arms) for (let k of [-1, 1]) rod(k * 0.2, 0.62, 0.05, k * 0.17, arms > 1 ? 1.16 : 0.66, 0.36, 0.13, jacket);
    if (j === 6) box(0.33, 0.26, -0.34, 0.36, 0.47, 0.25, rust);
    if (j === 10 || j === 0) box(0.27, 0.69, 0.17, 0.12, 0.2, 0.12, white);
    pop();
  }

  
// ---- What the city and the picture share: light, haze, time, weather
const uni=o=>Object.fromEntries(Object.entries(o).map(([k,value])=>[k,{value}]))
const AIR=uni({uSunDir:new V(0,1,0),uSunCol:new V,uSkyCol:new V,uGndCol:new V,uHaze:new V,uMistCol:new V,uShip:new V(1,0,1),uFlare:new V,uShipAt:new T.Vector4,uFlareAt:new T.Vector4,uFog:new T.Vector2(160,450),uDrift:new T.Vector2,uT:0,uDay:1,uDusk:0,uGold:0,uLamp:0,uSleep:0,uThick:1,uShade:0,uMist:0,uWet:0,uFlash:0,uGloom:0,uPort:1,uHour:12,uWay:new T.Vector2(0,-1),uSlope:1.6,uRain:0,uIce:0,uWind:.3,uMoonDir:new V,uAir:new V,uAirHi:new V,uCalm:0})
const city=await createCity({T,scene,settle,air:AIR})

// ---- The three ships. Each hull is written once and then only moved.
const SHIPS={0:{skin:'fff1cd',c:rust,name:'UP-1',band:null},4:{skin:'d9c39a',c:'a8402a',name:'G4',band:'8a5a3a'},8:{skin:'fff3dc',c:'a5316c',name:'A8',band:'e8a93c'}}
const hullR=f=>3.27*(1-(2*f-1)**2)**.57*(1.21-.47*f)
function hullOf(id,paintAs,small){
 const g=new T.Group,k=SHIPS[id],c=paintAs||k.c,skin=k.skin,grand=id===8&&!small,hull=batchMesh(small?170:980,solid,!small,g),lights=batchMesh(small?20:210,bulbs,false,g),rings=batchMesh(small?1:60,bulbs,false,g);port.add(g)
 const n=small?18:40,h=small?5:13;B=hull
 for(let i=0;i<n;i++){const f=(i+.5)/n,u=f*20.4,r=hullR(f)
  for(let j=0;j<h;j++){const v=(j+.5)/h*2-1,d=r*sqrt(1-v*v)
   let tone=f<.047||f>.8&&f<.87||f>.951||v<-.55?c:v<-.38?ink:v>.86?'fffbe8':v<-.16?'e8d4ad':skin;if(k.band&&abs(v-.08)<.1&&f>.05&&f<.8)tone=k.band
   if(!small&&i%8===3&&v>-.3&&f<.8)tone=mixHex(skin,'c9b48c')
   box(u,v*r,0,20.4/n+.007,r*2/h+.007,d*2,tone)
   if(!small&&i%8===3&&abs(v)<.8&&v>-.36&&f>.12&&f<.78)box(u,v*r,0,20.4/n+.02,r*2/h+.02,d*2+.06,id===8?'ffb765':'f39e52',rings)}}
 for(const j of [-1,1]){
  for(let i=0;i<6;i++){box(18.16+i*.45,j*(1.55+i*.27),0,.47,2.35+i*.18,.3,i===3?ivory:c);box(18.21+i*.46,0,j*(1.85+i*.23),.48,.24,2.76,i===3?ivory:c)}
  const l=grand?12.4:8.81,x0=grand?9.4:10;box(x0,-3.41,j*.68,l,.85,.22,ink);box(x0,-4.01,j*.68,l-.24,.36,.25,c)
  const w=grand?16:11;for(let i=0;i<w;i++){const x=x0-l/2+.6+i*(l-1.1)/(w-1);box(x,-3.45,j*.83,.54,.55,.08,'285264');box(x,-3.45,j*.86,.5,.5,.08,i%5===2?'fff0c0':'ffcc6f',lights)}
  if(small)continue
  // Aurora has a second row of cabins inside the hull, and a promenade
  if(grand){for(let i=0;i<17;i++){const x=3.4+i*.72,r=hullR(x/20.4),z=r*sqrt(1-.0484);box(x,-.22*r,j*(z+.02),.36,.42,.12,'285264');box(x,-.22*r,j*(z+.06),.34,.4,.1,i%4===1?'fff0c0':'ffc86a',lights)}box(x0,-4.32,j*.98,l-1,.1,.5,'f3e4c4');for(let i=0;i<9;i++)box(x0-l/2+1+i*(l-2)/8,-4.05,j*1.2,.06,.5,.06,'e8a93c')}
  for(const x of [6.05,13.85]){rod(x,-2.2,j*1.85,x+.45,-3.86,j*.77,.09,steel);rod(x,-1.51,j*2.4,x,-2.35,j*3,.21,ink);box(x,-2.31,j*3,.86,.64,.68,steel);box(x-.45,-2.31,j*3,.3,.42,.46,lemon);box(x,-2.18,j*3.37,.23,.16,.11,j>0?'ff4221':'45ffb7',lights)}
  for(const x of [3.13,15.17]){const r=hullR(x/20.4);for(let k=-5;k<5;k++){const a=(k+.5)*PI/10;box(x,sin(a)*r,j*cos(a)*r,.125,r*.339,.102,'ac9680',B,0,-j*a)}}
  frame(8.9,.42,j*3.42,j===1?0:PI);text3(k.name,0,.35,0,.27,id===8?'a5316c':ink);pop()}
 const l=grand?12.3:8.77,x0=grand?9.4:10;box(x0,-3.6,0,l,1.09,1.42,'c9bfab');box(x0-l/2-.1,-3.48,0,.6,.67,1.38,'285264');box(x0-l/2-.2,-3.44,0,.5,.5,1.2,'ffe2a0',lights);box(x0,-4.23,0,l-1.1,.19,1.23,steel);box(.03,0,0,.46,.81,.81,steel)
 if(grand)for(let i=0;i<13;i++){const x=1.4+i*1.42,r=hullR(x/20.4);box(x,r+.12,0,.2,.2,.2,i%2?'ffe6a8':'ff9ac0',lights)}
 box(20.52,4.48,0,.2,.24,.24,'ff5b39',lights)
 for(const m of [hull,lights,rings]){m.base=m.count;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}
 return {g,hull,lights,rings,id}
}
const mixHex=(a,b,k=.5)=>new Color('#'+a).lerp(new Color('#'+b),k).getHexString()
architecture()
// The signs are written once more in light, for the evening
const signs=batchMesh(420,bulbs,false);B=signs;text3('UP SHIP',0,-1,12.71,.24,'ffe2a0');text3('CAFE',14,1.68,.1,.102,'fff0c0');text3('H-2',9.2,4.26,-3.56,.156,'ffe2a0');text3('L1',-17.7,2.51,8.02,.11,'fff0c0');frame(-11.82,3.4,-8.35,PI/2);text3('UP',0,1.5,.03,.44,'ffe2a0');pop();signs.base=signs.count;signs.instanceMatrix.needsUpdate=signs.instanceColor.needsUpdate=true;fixed.add(signs)
const sortSign=batchMesh(50,bulbs,false);B=sortSign;text3('SORT',-13.72,3.6,2.74,.082,'fff0c0');sortSign.base=sortSign.count;sortSign.instanceMatrix.needsUpdate=sortSign.instanceColor.needsUpdate=true;fixed.add(sortSign)
const hulls=Object.fromEntries(A.map(i=>[i,hullOf(i)])),guests=[hullOf(0,'338988',true),hullOf(0,'a5316c',true),hullOf(4,'c93b28',true)]
B=mov
// Snow settles on the deck, the roofs and the hulls with the shared code. Steel here is blue, so its test for water is off.
const coats=[]
// Every hull is a lantern: the bays between the rings glow, the light breathes from nose to tail, and the horn sends a wave of it down the ship.
const HEART=uni({uBeat:new T.Vector4(0,0,-9,1)})
const NOISE=`float hh(vec2 p){p=mod(p,vec2(211.,223.));return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1)),f.x),f.y);}
`
// Lamps that shine on the deck: they draw paths on it when it is wet
const PATHS=[[-12.6,2.9,1],[-9,-5.4,0],[9.2,-3,1],[14,.9,1],[MX,MZ,0],[-10,PZ,2],[0,PZ,2],[10,PZ,2]].map(p=>new V(...p))
// Where snow stays away: pads, paths, the foot of the mast, the warm floor before the hangar, vents and roof windows.
// Everything else goes white as a whole. A thaw eats in from the bare places and the roof edges.
function drifts(s,hull){
 s.vertexShader='varying vec2 vBox,vHalf;\n'+s.vertexShader.replace('vAt=(mm*',`vHalf=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[2].xyz))*.5;vBox=position.xz*2.*vHalf;vAt=(mm*`)
 s.fragmentShader='varying vec2 vBox,vHalf;uniform float uLamp,uDay;\n'+NOISE+s.fragmentShader.replace('bool water=c.b>c.r*1.7&&c.b>.045;','bool water=vAt.y<-1.;float gap=9.;')
 .replace(/float n=\.5\+\.25\*sin[^;]*;n\+=[^;]*;/,hull?'float n=.16;':`vec2 p=floor(vAt.xz*5.)/5.+.1,e=vHalf-abs(vBox);float n,rim=min(e.x,e.y);
  if(vAt.y<.2){
   gap=min(min(abs(p.y-2.1)-.72,abs(p.y-10.7)-.66),min(length(p-vec2(${MX}.,${MZ.toFixed(1)}))-2.7,length(vec2(mod(p.x+5.,10.)-5.,p.y-6.4))-3.95));
   gap=min(gap,max(abs(p.x-9.2)-4.3,abs(p.y+2.2)-1.5));gap=min(gap,max(abs(p.x-14.)-1.9,abs(p.y-.8)-.7));
   n=gap<0.?9.:.66-.52*smoothstep(0.,2.4,gap)+(nn(p*.9)-.5)*.10;}
  else{bool warm=abs(p.x+15.25)<.85&&vAt.y>3.&&min(min(abs(p.y-1.04),abs(p.y+1.17)),abs(p.y+3.38))<.8||abs(p.x+12.25)<1.76&&vAt.y>4.4&&min(min(abs(p.y-.24),abs(p.y+1.56)),abs(p.y+3.36))<.66;gap=rim;
   n=warm?9.:min(vHalf.x,vHalf.y)>1.?.56-.46*smoothstep(0.,1.5,rim)+(nn(p*.9)-.5)*.08:.24;}`)
 .replace(/diffuseColor\.rgb=mix\(c,vec3\(\.8,\.87,\.95\)[^;]*;/,`float deep=uSnow*1.24-n;
  if(deep>0.){vec3 w=deep<.05||gap<.2?vec3(.62,.74,.90):vec3(.90,.95,.99);diffuseColor.rgb=w*mix(vec3(1.),vec3(.62,.86,1.10),uLamp*(1.-uDay*.7));}`)}
for(const set of [[buildings,lid,cap],[...Object.values(hulls).map(h=>h.hull),...guests.map(h=>h.hull)]]){const fake=[],hull=set[0]!==buildings;for(const m of set)fake.push({isInstancedMesh:true,count:999,get material(){return m.material},set material(v){m.material=v}})
 const lay=settle(T,{children:fake},solid),coat=fake[0].material,first=coat.onBeforeCompile;coat.customProgramCacheKey=()=>hull?'us-hull':'us-port'
 coat.onBeforeCompile=s=>{first(s);drifts(s,hull);s.uniforms.uLamp=AIR.uLamp;s.uniforms.uDay=AIR.uDay
  if(hull){Object.assign(s.uniforms,HEART);s.vertexShader='varying vec3 vL;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=(instanceMatrix*vec4(position,1.)).xyz;');s.fragmentShader='varying vec3 vL;uniform vec4 uBeat;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`#include <opaque_fragment>
 {float bay=1.-abs(fract((vL.x-1.785)/4.08)-.5)*2.,low=smoothstep(3.4,-2.4,vL.y),g=uBeat.x*(.30+.70*bay)*(.42+.58*low)*step(vL.x,16.4)*(1.+uBeat.w*.20*sin(uBeat.y-vL.x*.42));g+=(.25+uBeat.x*.6)*max(0.,1.-abs(vL.x-uBeat.z)/2.6);gl_FragColor.rgb+=diffuseColor.rgb*vec3(1.15,.66,.27)*g;}`);return}
  // Rain makes the deck a dull mirror: the sky lies on it in long streaks, every lamp as a broken path towards you
  Object.assign(s.uniforms,{uWet:AIR.uWet,uWay:AIR.uWay,uSkyCol:AIR.uSkyCol,uPaths:{value:PATHS}})
  s.fragmentShader='uniform float uWet;uniform vec2 uWay;uniform vec3 uSkyCol,uPaths[8];\n'+s.fragmentShader.replace('#include <opaque_fragment>',`#include <opaque_fragment>
 if(uWet>.1&&vUp.y>.5&&vAt.y<.2&&vAt.y>-.4){vec2 p=floor(vAt.xz*5.)/5.+.1,side=vec2(-uWay.y,uWay.x);float a=dot(p,side),l=dot(p,uWay),r=nn(vec2(a*1.5,l*.34)+4.),b=nn(vec2(a*2.6,l*3.1));
  if(r>.60-.10*uWet)gl_FragColor.rgb=mix(gl_FragColor.rgb,uSkyCol*(r>.68?.62:.44),uWet*(r>.68?.62:.40));
  for(int i=0;i<8;i++){vec2 q=p-uPaths[i].xy;float f=-dot(q,uWay),k=abs(dot(q,side));bool pad=uPaths[i].z>1.5;if(f>0.&&f<6.5&&k<(pad?.5:.75)+.05*f&&b>.34+f*.055)gl_FragColor.rgb+=(pad?vec3(.10,.42,.44):vec3(.85,.47,.15))*uWet*uLamp*(1.-f/8.);}}`)}
 coats.push([lay,coat])}
const lanterns=[[-12,3.1,2,0xffad42,30],[-9,8,-6.1,0xffb04e,24],[9,3,-3.3,0xffc368,32],[14,2,.6,0xffb052,22],[-4,6,-1.5,0xff8439,22],[0,2,PZ,0x7fffe0,0]].map(([x,y,z,c,k])=>{const l=new T.PointLight(c,0,9,1.65);l.position.set(x,y,z);scene.add(l);return [l,k]})
const underglow=new T.PointLight(0xffb765,0,16,1.5);scene.add(underglow)
const shipPoint=(n,up=0,out=0)=>{const u=S.units[S.air];return u?[u.x+cos(u.heading)*n-sin(u.heading)*out,u.y+up,u.z+sin(u.heading)*n+cos(u.heading)*out]:[MX,9,MZ]}

// ---- The hour and the weather
let day=1,night=0,dusk=0,gold=0,lampOn=0,gloom=0,fogged=0,stormy=0,drift=0
const v3=(a,b,c)=>[a,b,c],LIGHT={day:[v3(1.3,1.17,.95),v3(.46,.54,.64),v3(.34,.31,.29)],dawn:[v3(2.2,1.36,.86),v3(.56,.58,.72),v3(.42,.38,.40)],gold:[v3(2.5,1.40,.58),v3(.62,.55,.61),v3(.45,.36,.33)],dusk:[v3(1.25,.50,.36),v3(.33,.30,.56),v3(.25,.185,.30)],night:[v3(.13,.20,.42),v3(.088,.135,.285),v3(.052,.072,.150)]}
const HAZE={day:v3(.80,.90,.93),gold:v3(.97,.86,.70),dawn:v3(.93,.86,.85),dusk:v3(.68,.55,.70),night:v3(.15,.225,.40),grey:v3(.75,.81,.84),greyNight:v3(.17,.235,.37)}
// What the air does to the city below, by hour and weather: this keeps the port and its ship in front
// Two tones for each: what lies in shade, what catches the light
const VEIL={gold:[v3(.19,.13,.40),v3(.88,.47,.55)],dawn:[v3(.25,.22,.46),v3(.86,.65,.78)],dusk:[v3(.13,.10,.31),v3(.74,.37,.47)],night:[v3(.045,.075,.19),v3(.30,.43,.68)],rain:[v3(.075,.115,.175),v3(.45,.55,.65)],storm:[v3(.045,.045,.125),v3(.34,.35,.54)],grey:[v3(.20,.31,.38),v3(.68,.78,.80)],snow:[v3(.20,.33,.52),v3(.76,.86,.95)]}
// By day each season has its own air: young green, sea blue, ochre, ice
const YEAR=[[v3(.06,.29,.33),v3(.55,.78,.64)],[v3(.05,.27,.42),v3(.46,.77,.82)],[v3(.11,.23,.33),v3(.60,.69,.64)],[v3(.16,.30,.48),v3(.70,.82,.92)]]
const blend=(out,a,b,k)=>{for(let i=0;i<3;i++)out[i]=mix(a[i],b[i],k);return out},t1=[0,0,0],t2=[0,0,0],t3=[0,0,0],hz=[0,0,0]
function hour(dt){
 const w=S.w,h=mod(S.time/3600,24),up=S.sun,cl=w[0]*(1-.35*clamp(1-w[1]*3)*(w[0]<.6)),a=AIR,storm=C.weather===6||live(8)
 gloom=mix(gloom,clamp(w[1]*.62+(storm?.35:0)+w[2]*.05),clamp(dt*.6));fogged=mix(fogged,clamp((w[2]-.42)*2),clamp(dt*.7));stormy=mix(stormy,+(C.weather===6),clamp(dt*.6))
 day=clamp((up+.17)*3.4);night=1-day;gold=clamp(1.25-abs(up-.2)*4.6)*(1-cl*.8);dusk=clamp(1.15-abs(up+.05)*5.4)*(1-cl*.72)
 lampOn=clamp(max((.17-up)/.25,gloom*1.7-.38,fogged*.9-.2,w[3]>.4&&up<.35?.6:0))
 a.uLamp.value=live(18)?lampOn*.35:lampOn;a.uSleep.value=.78*(h>12?ease((h-21.8)/3):h<3?ease((h+2.2)/3):1-ease((h-5)/1.8));a.uHour.value=h
 const dim=mix(1,1,day)*(1-.46*gloom*mix(.5,1,day));[a.uSunCol,a.uSkyCol,a.uGndCol].forEach((u,i)=>{blend(t1,LIGHT.night[i],LIGHT.day[i],day);blend(t1,t1,(h<12?LIGHT.dawn:LIGHT.gold)[i],gold*.95);blend(t1,t1,LIGHT.dusk[i],dusk*.95);const k=i?dim*(1+.10*cl*day):mix(1,dim,day)*(1-.8*cl)*(1-.8*fogged);u.value.set(t1[0]*k,t1[1]*k,t1[2]*k)})
 const th=tau*(h/24-.25);a.uSunDir.value.set(cos(th),max(.17,abs(up)),.30+.16*sin(3.6+h/24*4));if(up<-.03)a.uSunDir.value.set(.42,.72,.5);a.uSunDir.value.normalize()
 a.uFlash.value=C.reduced?0:S.flash*.8;a.uShade.value=clamp(1-abs(w[0]-.42)*2.6)*day;a.uGloom.value=gloom;a.uDay.value=day;a.uDusk.value=max(dusk,gold*.55);a.uGold.value=gold*(1-dusk);a.uWet.value=S.wet*(1-S.snow);a.uPort.value=(1-cl)*(day>.3?1:.5)
 a.uRain.value=w[1];a.uIce.value=clamp((S.cold-.35)*1.5);a.uWind.value=clamp(w[4]/36);a.uThick.value=mix(1,.84,fogged);a.uMist.value=clamp((h<12?ease((h-3.4)/1.6)*(1-ease((h-7.4)/2.4)):0)*.95*(1-w[1])*(w[4]<22)+(live(24)?.8:0));a.uT.value=C.reduced?0:S.t%5000
 if(!C.reduced)drift+=dt*.014;a.uDrift.value.set(cos(S.wind)*-drift,sin(S.wind)*-drift)
 blend(hz,HAZE.night,HAZE.day,day);blend(hz,hz,h<12?HAZE.dawn:HAZE.gold,gold*.85);blend(hz,hz,HAZE.dusk,dusk*.85);blend(t2,HAZE.greyNight,HAZE.grey,day);blend(hz,hz,t2,clamp(cl*.6+fogged*.7+gloom*.4));const gl=1-.32*gloom*day;a.uHaze.value.set(hz[0]*gl+S.flash*.1*!C.reduced,hz[1]*gl,hz[2]*gl)
 blend(t3,[.10,.14,.27],[.74,.80,.84],day);blend(t3,t3,h<12?[.88,.76,.76]:[.90,.68,.60],max(dusk,gold)*.6);a.uMistCol.value.set(...t3)
 for(let i=0;i<2;i++){blend(t3,VEIL.night[i],YEAR[C.season][i],day);blend(t3,t3,(h<12?VEIL.dawn:VEIL.gold)[i],gold*.95);blend(t3,t3,VEIL.dusk[i],dusk);blend(t3,t3,VEIL.grey[i],clamp(cl*.8)*day);blend(t3,t3,VEIL.rain[i],clamp(gloom*2.2-.35)*(1-.5*S.snow)*mix(.35,1,day));blend(t3,t3,VEIL.storm[i],stormy*mix(.5,1,day));blend(t3,t3,VEIL.snow[i],clamp(S.cold*1.2-.2)*day*.8);(i?a.uAirHi:a.uAir).value.set(...t3)}a.uCalm.value=mix(a.uCalm.value,down||camID===4&&aloft?0:1-.42*day*(1-gold)*(1-cl)*(1-gloom),leap?1:clamp(dt*3))*(1-.5*fogged)
 // The city keeps the light of the sky. The port has its own floodlights, warm and from the tower side.
 const lift=1+.16*gold,fl=a.uLamp.value*(1-day*(.8-.42*gloom)),beam=a.uSunCol.value,sk=a.uSkyCol.value,gr=a.uGndCol.value;sun.position.copy(a.uSunDir.value).multiplyScalar(60);sun.color.setRGB(beam.x*lift+.86*fl,beam.y*lift+.52*fl,beam.z*lift+.20*fl,T.LinearSRGBColorSpace);ambient.color.setRGB(sk.x*lift+.08*fl,sk.y*lift+.05*fl,sk.z+.05*fl,T.LinearSRGBColorSpace);ambient.groundColor.setRGB(gr.x+.34*fl,gr.y+.17*fl,gr.z+.07*fl,T.LinearSRGBColorSpace);
 {const age=S.t-hornAt,rough=S.w[4]>30&&!C.reduced?.16*sin(S.t*9)*sin(S.t*2.3):0;HEART.uBeat.value.set(clamp(lampOn*1.05)*(live(18)?.25:.62)*(1+rough)+(C.reduced?0:S.flash*.4),C.reduced?0:S.t*1.15%6.2832,C.reduced||age>2.2||age<0?-9:age*12-2,C.reduced?0:1)}
ambient.intensity=PI*(1+a.uFlash.value*2)
 scene.fog.color.setRGB(...a.uHaze.value,T.LinearSRGBColorSpace);solid.color.setScalar(1-.22*S.wet*(1-S.snow));for(const [,c] of coats)c.color.copy(solid.color)
}

// ---- Everything on the deck that moves
const crewIdle={role:2,i:0}
function rope(a,b,sag,r=.07,c='2c3640',n=7){let p=a;for(let i=1;i<=n;i++){const k=i/n,q=[mix(a[0],b[0],k),mix(a[1],b[1],k)-sag*4*k*(1-k),mix(a[2],b[2],k)];rod(...p,...q,r,c);p=q}}
function walkOf(r){const f=clamp(S.t%1);return [mix(r.px??r.x,r.x,f),mix(r.pz??r.z,r.z,f)]}
let peek=false
function dynamic(){
 for(const m of batches)m.count=m.base
 if(camID===4&&aloft){for(const m of [lid,signs,sortSign,cap,capGlass])m.visible=false;for(const i of A)hulls[i].g.visible=false;for(const h of guests)h.g.visible=false;for(const m of cones)m.visible=false;for(const m of batches)if(!fixed.has(m))m.count=0;return}
 const t=S.t,still=C.reduced,w=S.w,rain=w[1],phi=S.angle,a=S.units[S.air],storm=live(8),power=!live(18),glowing=lampOn>.18
 B=mov;lid.visible=!peek;cap.visible=capGlass.visible=camID!==2&&!(camID===4&&aloft);signs.visible=lampOn>.2&&power;sortSign.visible=signs.visible&&!peek
 for(let p=0;p<3;p++){
  const x=PX[p],u=S.units[S.reserve[p]],color=storm?ink:S.locks[p]||S.rough?'ff502b':u?u.state==='Charging'?'6cffaf':'ffbd34':'7df8fe'
  for(const j of [-1,1])for(let k=-1;k<=1;k++){box(x+j*3.35,.15,k*1.15+PZ,.18,.05,.74,color,lit);for(let i=0;i<2;i++)box(x+j*.34,.13,3.94+PZ-i*.34,.83,.06,.15,color,lit,j*.47)}
  ring(x,.155,PZ,2.29,24,.103,.04,color,lit,3,still?0:t*.26);if(lampOn>.3||w[2]>.4)for(let k=1;k<7;k++)glow(x,.23,11+k*.13,.15,.1,.1,color)}
 // The head of the mast turns with the ship
 const mastY=S.mastY||10.5;if(mastY>10.6)box(MX,(mastY+7.9)*.5,MZ,.7,mastY-9.5,.7,steel)
 frame(MX,mastY-.99,MZ,a?a.heading:phi);box(0,0,0,1.24,.4,1.35,lemon);box(-.62,1.88,0,.12,4.91,.12,steel);glow(-.62,4.35,0,.3,.3,.3,storm?white:still||sin(t*4)>0?'ff3119':'973624');pop()
 for(const i of A){const h=hulls[i],u=S.units[i],on=i===S.air;h.g.visible=on&&!(u.state==='Outbound'&&u.age>21.6)&&!(camID===4&&i===8);if(!on||camID===4&&i===8)continue
  h.g.position.set(u.x,u.y,u.z);h.g.rotation.set(0,-u.heading,u.pitch,'YXZ');h.g.scale.setScalar(sx[i]);h.lights.visible=lampOn>.12&&(power||i);h.rings.visible=lampOn>.52
  frame(u.x,u.y,u.z,u.heading,sx[i],0,u.pitch);for(const j of [-1,1])for(const x of [6.05,13.85])for(let k=0;k<3;k++)box(x+.53,-2.31,j*3,.087,2.14,.117,ink,B,0,(still?0:u.rot)+k*PI/3)
  if(u.patch%3===1)box(12.35,.9,2.98,1,.59,.12,'d9b98a');pop()}
 AIR.uShipAt.value.set(a?a.x:0,a?a.y:0,a?a.z:0,a?1:0);if(a)AIR.uShip.value.set(cos(a.heading),sin(a.heading),sx[S.air])
 if(a)arrival(a,t,mastY)
 searchlights(a)
 for(const i of D){const u=S.units[i];if(u.state==='Away')continue;frame(u.x,u.y,u.z,u.heading,i===2?.78:1,u.bank,u.pitch);drone(i,u.rot,u.tilt,u.rope,u.sway);pop()}
 // Spider walks the hull, the weather balloon hangs on its winch
 const r=S.units[7],v=S.units[9];frame(r.x,r.y,r.z,r.heading);box(0,0,0,.61,.33,.55,rust);for(let i=-2;i<=1;i++)for(const j of [-1,1])rod(i*.17,0,j*.15,i*.21+.11*sin(t*8+i),-.32,j*.55,.08,steel);glow(0,.21,0,.26,.12,.2,'8dfadd');pop()
 frame(v.x,v.y,v.z,PI/2,.62);for(let i=-4;i<=4;i++){const q=sqrt(1-(i/5)**2);box(0,i*.29,0,2.34*q,.3,2.3*q,i===0||i===-2?rust:ivory)}box(0,-1.58,0,.62,.4,.62,ink);pop();rod(v.x,v.y-.88,v.z,16,.2,-5,.041,steel)
 for(const c of S.tugs)cart(c)
 if(live(33))for(let i=0;i<19;i++)box(12.3+i*.25,1.52+sin(i*.31)*.24,4.48,.23,.32,.08,trims[i%6])
 if(live(34))for(const j of [12.6,15.6]){box(j,1.18,1,.057,2.32,.057,steel);glow(j,2.27,1,.67,.48,.24,white)}
 if(S.work>=0){const q=S.roster.find(p=>p.role===9&&p.action!=='Off shift');if(q)glow(q.x,q.y+.17,q.z,.54,.15,.54,still||sin(t*8)>0?'ff8213':'ffdb73')}
 // The lift, from the deck down to the railway station
 const l=S.units[3],gate=l.door||0
 // On the home page the rails stop short, clear of the name of the world
 if(roaming())for(const j of [-1,1]){const z=6+j*1.53;box(-17.8,-14.8,z,.32,15,.32,steel);box(-17.8,-14.8,z+.23,.13,15,.13,rust);for(let i=4;i<12;i++)box(-17.8,-i*2,z,.96,.25,.6,gray)}
 if(roaming()||l.y>-5.6){frame(-17.86,l.y,6);box(0,.04,0,2.28,.24,2.84,ink);box(0,1.96,0,2.31,.24,2.84,lemon)
 for(const j of [-1,1]){box(0,1,j*1.31,2.15,1.78,.14,glass,trans);box(0,.42,j*1.36,2.23,.63,.13,rust);for(const k of [-1,1])box(k,1,j*1.31,.16,1.84,.14,lemon);box(.99,1,j*(.62+gate*.64),.13,1.77,1.19,steel)}
 glow(0,1.79,0,1.8,.06,.2,'ffe4a3');if(live(5))tank(0,.18,0,.54,1.43,ivory);else crate(0,.15,-.46,teal,.86);human(S.roster[5],0,.22,.7);pop()}
 if(roaming()&&C.extended)box(-17.1,LOW-l.y+1,6,.57,2.38,2.16,steel)
 rod(-17.19,2,6,-17.19,(roaming()?l.y:max(l.y,-6))+2,6,.05,ink)
 // The hangar: its shutter goes up when somebody has to come in
 const busy=D.some(i=>['Shelter','Hangar','Leaving'].includes(S.units[i].state)&&S.units[i].state!=='Hangar'||S.units[i].state==='Hangar'&&S.units[i].age<3),want=busy?1:S.rough?0:.75;S.shutter=mix(S.shutter??.75,want,.06);const up=S.shutter
 for(let k=0;k<9;k++)box(9.2,3.49-k*.37*(1-up),-3.47,8.32,.32,.14,k===8?rust:steel)
 if(!D.some(i=>['Shelter','Hangar','Leaving'].includes(S.units[i].state))){frame(9.18,1.39,-7.2,0,.87);drone(2,still?0:t*.27);pop()}
 for(const j of [-1,1]){const b=still?0:sin(t*1.3+j);rod(9+j*2,.2,-5.55,9+j*1.17,1.89+b*.26,-6.8,.17,lemon);if(j>0)glow(10,1.85+b*.25,-6.83,.47,.28,.39,'63ffaf');box(-9.21,1.42,-.24+j*(.61+.52*(still?0:sin(t*.41))),.14,2.71,1.26,teal);rod(-12.7,1,-2,-12.7+j*1.31,1.88+.43*(still?0:sin(t+j)),-2+.6*cos(t),.19,rust)}
 // Parcels on the belts, then on the rack
 let slot=0
 for(const b of S.batches){if(b.stage===2)crate(-12.8+(b.id%2?1.49:-1.49),.84,-4.24+(b.age-8)*.46,trims[b.route%6],.57);if((b.stage===3||b.stage===4)&&slot<12){crate(-8+(slot%2)*1.23,.08+floor(slot/4)*.64,-4.8+floor(slot/2)%2,trims[b.route%6],.76);slot++}if(b.stage===1)crate(-16.2+(b.age-4)*.55,.1,4.4,trims[b.route%6],.62)}
 for(let j=0;j<4;j++)box(-12.63+j*.46,2.12,-1,.3,.15,.1,'75f7db',lit)
 if(camID!==2)for(let i=0;i<4;i++)box(-8.68,11.67,-8.65,.19,.39,1.41,i%2?'ffd476':'fc5424',lit,(still?0:t*2.3)+i*PI/2)
 if(glowing){
  for(let i=0;i<8;i++){if(!peek)glow(-16+i*.89,3.14,2.53,.65,.109,.13,power?'ffda76':'973323');if(camID!==2)glow(-12+i*.81,7.92,-6.59,.64,.094,.12,'ffd680')}
  for(const j of [-1,1])for(const k of [-1,1]){glow(MX+j*.69,7.68,MZ+k*.68,.16,.16,.16,'ff8042');glow(9.2+j*3.95,3.71,-3.58+k*.13,.13,.34,.13,'ffca6e')}
  for(let i=0;i<9;i++){glow(5.3+i*.97,3.39,-3.52,.84,.083,.1,'81ffe4');glow(-16+i*3.91,.26,12.04,.3,.16,.16,i%2?'ff9f5d':'93fff1')}
  glow(14,1.67,.09,2.96,.087,.09,'ffda81');for(let i=0;i<19;i++)glow(-14+i*1.55,.117,10.73,.29,.05,.067,'ffae58');for(let i=0;i<7;i++)glow(12.4+i*.53,1.95+.1*sin(i*2.6),.42,.15,.15,.15,i%2?'ffd27a':'ff9ac0')
  if(power)for(let i=0;i<7;i++)glow(-2.55+i*.85,-.18,12.72,.5,.1,.06,'ffd27a')}
 // Windsock and flags
 for(let i=0;i<11;i++){const q=S.wind+(still?0:.11*sin(t*6-i*.65)),d=i*.246;box(16+cos(q)*d,5.13-.027*i*(24/max(4,w[4]))+(still?0:.05*sin(t*5+i)),-3.12+sin(q)*d,.287,.52-d*.128,.5-d*.14,i%4<2?rust:ivory,B,q)}
 for(const j of [-1,1]){box(j*15,1.34,11.52,.068,2.63,.068,ink);for(let i=1;i<6;i++)box(j*15+cos(S.wind)*.16*i,2.24+(still?0:.05*sin(i-t*5)),11.52+sin(S.wind)*.16*i,.18,.67,.09,j===1?berry:rust,B,S.wind)}
 // People
 for(const u of S.roster){if(u.action==='Off shift'&&u.aboard)continue;const [x,z]=walkOf(u),moving=hypot(u.x-(u.px??u.x),u.z-(u.pz??u.z))>.05,post=u.action==='Holding the line'||u.action==='Waiting for the line',face=moving?atan2(u.z-u.pz,u.x-u.px)-PI/2:post?atan2(MZ+sin(phi)*5-z,MX+cos(phi)*5-x)-PI/2:still?u.i:sin(u.i+t*.3);u.walk=moving;human(u,x,u.y+.1,z,-face*0+face,u.role===7?.73:.96,u.action==='Holding the line'?1:u.action==='Waiting for the line'&&a&&(a.state==='Capture'||a.far<14)?2:0)}
 cat(t,rain);birds(t);indoors(t)
 // Lightning: one bolt into the mast, one forked over the city behind it
 if(S.flash>.08&&!still&&S.t-S.boltAt<.5)for(let k=0;k<11;k++)rod(MX-.55+1.2*sin(k*2.1+S.boltAt),mastY+3+k*1.6,MZ+cos(k*3)*.8,MX-.55+1.2*sin((k+1)*2.1+S.boltAt),mastY+4.6+k*1.6,MZ+cos((k+1)*3)*.8,.3,'f4ffff',lit)
 if(S.flash>.08&&!still&&S.t-S.boltAt<.5){const e=S.boltAt,x0=-34+seed(floor(e*7))*62,z0=-62-seed(floor(e*5))*16,at=k=>[x0+2.6*sin(k*2.3+e)+k*.5,-40+k*3.2,z0+cos(k*1.7+e)];for(let k=0;k<17;k++)rod(...at(k),...at(k+1),k%5===4?.75:.55,'f4ffff',lit);for(const [q,s] of [[5,1],[9,-1],[12,1]])for(let k=0;k<4;k++){const p=at(q);rod(p[0]+s*k*1.9,p[1]-k*1.7,p[2],p[0]+s*(k+1)*1.9,p[1]-(k+1)*1.7-(k%2),p[2],.32,'dff4ff',lit)}}
 passers(t)
 if(depth!==0)throw Error('A frame was left open')
}
// Hands in the sorting hall, and the radar in the tower. The radar shows what is really in the air.
const hand={role:4,i:0},DESKS=[[-.7,.62,0,'26396b','edaf78','372c38',5,true],[.7,.62,0,'fff6dc','915730','26313b',7,true],[.2,-.75,-PI/2,'338988','d59661','b5763f',9,false]]
function indoors(t){
 const jam=live(19)||live(18),go=(a,b,v,o,rest)=>pace(a,b,v,o,rest)
 const at=(role,i,x,z,yaw,arms,walk)=>{hand.role=role;hand.i=i;hand.walk=walk;human(hand,-12.8+x,.08,-1.46+z,yaw,.96,arms)}
 at(4,2,0,2.7,(C.reduced?0:sin(t*.8)>0?1:-1)*PI/2,1);at(11,4,-2.05,2.85,PI/2,1)
 const p=go(-2.5,2.5,.7,2,3);at(10,7,p.x,-2.95,p.walk?p.yaw:PI,p.walk?1:2,p.walk);if(p.walk)crate(-12.8+p.x+(p.yaw<0?.42:-.42),.6,-1.46-2.95,bagTone(floor(S.t/9)),.3)
 const c=go(-2.6,2.7,.6,11,5),face=c.yaw?(c.yaw<0?0:PI):0;at(5,1,2.62,c.x,face,1,c.walk);frame(-12.8+2.62,.08,-1.46+c.x+(face?-.75:.75));box(0,.2,0,.6,.08,.8,steel);box(0,.42,0,.46,.36,.5,bagTone(jam?0:3));box(0,.5,face?.36:-.36,.5,.6,.05,ink);pop()
 // Two controllers at their desks and one at the radar, day and night
 for(const [x,z,yaw,top,skin,hair,i,sit] of DESKS)folk({x:-9.7+x,y:6.76,z:-8.65+z,yaw,k:.9,i,sit,top,skin,hair,legs:'26313b',phones:sit,arms:sit&&(C.reduced||mod(t+i*2,7)<4)||!sit?1:0,dress:i===5})
 // Radar: ten steps to the edge of the disc
 const X=-8.8,Y=7.39,Z=-9,a=C.reduced?1:t*1.4;rod(X,Y,Z,X+cos(a)*.52,Y,Z+sin(a)*.52,.03,'7bffb3',lit);for(let k=1;k<4;k++)rod(X,Y-.005,Z,X+cos(a-k*.12)*.5,Y-.005,Z+sin(a-k*.12)*.5,.03,['3fb58a','2a8a74','1f6a66'][k-1],lit)
 for(const u of S.units){if(!(D.includes(u.id)||A.includes(u.id)&&S.air===u.id)||u.state==='Away'||hypot(u.x,u.z)>120)continue;const q=hypot(u.x,u.z),r=min(.5,q/110*.5+.03),b=atan2(u.z,u.x);box(X+cos(b)*r,Y+.02,Z+sin(b)*r,A.includes(u.id)?.11:.06,.02,A.includes(u.id)?.11:.06,A.includes(u.id)?'ff9ac0':'ffe091',lit)}
}
// The moment people remember: two lines through the air, four pairs of hands, the nose on its lock, the stairs out
function arrival(u,t,mastY){
 const st=u.state,a=u.age,id=u.id,spots=lineSpots(),phi=u.heading,grand=id===8
 const lines=st==='Capture'||st==='Moored'||st==='Outbound'&&a<1.4
 if(lines)for(let k=camID===4?1:0;k<2;k++){
  const at=.3+k*.9,s=k?-1:1,from=shipPoint(5.4,-2.7,s*1.9*sx[id]),b=spots[k*2],hand=[b[0],st==='Capture'?1.05:.36,b[1]],age=st==='Capture'?a-at:9
  if(age<0)continue
  if(st==='Outbound'){const q=1-a/1.4,end=[mix(from[0],hand[0],q),mix(from[1]-2,hand[1],q),mix(from[2],hand[2],q)];rope(from,end,.6,.16,'f3e4c4');continue}
  if(age<1.15){const q=age/1.15,end=[mix(from[0],hand[0],q),mix(from[1],hand[1],q)+4.6*q*(1-q)*1.9,mix(from[2],hand[2],q)];rope(from,end,-.7*(1-q)*2,.17,'fff6dc',8);box(...end,.5,.5,.5,'ff7a2a');if(lampOn>.3)glow(...end,.3,.3,.3,'ffe2a0')}
  else{const slack=st==='Capture'?1.3*(1-ease((a-3.2)/1.6)):.18;rope(from,hand,slack,.17,'fff6dc',8);const c=spots[k*2+1];if(st==='Capture'||a<2)rod(...hand,c[0],.95,c[1],.15,'fff6dc');if(st==='Moored'){box(b[0],.2,b[1],.3,.4,.3,ink);box(b[0],.42,b[1],.46,.1,.46,lemon)}}
 }
 // The bow cable runs from the mast head to the nose
 if(st==='Capture'&&a>2.2||st==='Moored'){const n=shipPoint(.1,-.1),h=[MX,mastY-.1,MZ],q=st==='Moored'?1:clamp((a-2.2)/1);rope(h,[mix(h[0],n[0],q),mix(h[1],n[1],q),mix(h[2],n[2],q)],st==='Moored'?0:.4*(1-ease((a-3)/2)),.12,steel,4)}
 // Stairs from the foot of the mast up to the gondola
 const f=ease(u.gate||0)
 if(f>.01){const lift=(mastY-sx[id]*4.15)/6.35,n=ceil(17*f);frame(MX,0,MZ,phi)
  for(let i=0;i<n;i++){box(1+i*.33,.31+i*.34*lift,0,.52,.26,1.29,'d9cfb8');for(const j of [-1,1]){box(1+i*.33,.69+i*.34*lift,j*.64,.078,.85,.067,grand?berry:rust);if(lampOn>.25&&i%3===1)glow(1+i*.33,1.16+i*.34*lift,j*.64,.14,.14,.14,'ffd27a')}}
  for(const j of [-1,1])rod(1,1,j*.64,1+f*5.4,1+f*5.6*lift,j*.64,.078,ink);if(a<27&&st==='Moored')rod(-.6,.42,2,6.4,6.23*lift,.8,.153,teal)
  if(grand){box(.1,.05,1.7,1.3,.05,3.6,berry);for(const j of [-1,1])for(let i=0;i<3;i++){box(.1+j*.85,.45,.5+i*1.2,.09,.9,.09,'e8a93c');glow(.1+j*.85,.95,.5+i*1.2,.2,.2,.2,'ffe2a0')}}
  // Passengers come down, later others go up
  for(let i=0;i<14;i++){const down=i<8,k=down?(a-7-i*1.35)/9:(a-29-(i-8)*1.6)/9;if(st!=='Moored'||k<0||k>1||f<.95)continue;const q=down?k:1-k,s=clamp(q/.55),y=mix(.31+16*.34*lift,.15,s),x=q<.55?mix(6.3,1,s):mix(1,.1,clamp((q-.55)/.12)),z=q<.55?(i%2?.24:-.24):mix(0,3.6,(q-.55)/.45);crewIdle.role=i%4===3?7:i%3?6:8;crewIdle.i=i*3+1;crewIdle.walk=true;crewIdle.umbrella=S.w[1]>.3;human(crewIdle,x,y+.12,z,q<.55?(down?PI/2:-PI/2):down?0:PI,i%4===3?.7:.94)}
  pop()}
 crewIdle.umbrella=false
 if(st==='Capture'||st==='Moored'&&a<3)for(const [x,y,z] of [[-11.6,10.2,-7],[13.4,5.4,-4.2]])glow(x,y,z,.6,.6,.6,'fff6d8')
}
// Two searchlights keep the bow in sight after dark. Soft at the sides, and they fade in four steps.
const LAMPS=[[-11.6,10.2,-7],[13.4,5.4,-4.2]],beamMat=new T.ShaderMaterial({uniforms:uni({uOn:0}),transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying float vK,vE;void main(){vK=uv.y;vec3 n=normalize(normalMatrix*normal);vec4 v=modelViewMatrix*vec4(position,1.);vE=abs(dot(n,normalize(mix(-v.xyz,vec3(0.,0.,1.),projectionMatrix[3][3]))));gl_Position=projectionMatrix*v;}',fragmentShader:'varying float vK,vE;uniform float uOn;void main(){float k=(1.-vK)*(1.-vK)*smoothstep(.15,.95,vE);gl_FragColor=vec4(vec3(1.,.90,.70)*floor(k*4.+.5)/4.*uOn,1.);}'}),cones=LAMPS.map(p=>{const g=new T.CylinderGeometry(2.1,.25,1,20,1,true);g.translate(0,.5,0);const m=new T.Mesh(g,beamMat);m.position.set(...p);m.visible=false;port.add(m);return m}),upward=new V(0,1,0),reach=new V
function searchlights(u){const k=lampOn*(1-day),on=u&&camID!==4&&k>.15&&(u.state==='Inbound'&&u.far<40||u.state==='Capture');beamMat.uniforms.uOn.value=.3*clamp(k*1.5);for(const m of cones){m.visible=!!on;if(!on)continue;reach.set(...shipPoint(3,-1)).sub(m.position);const l=reach.length();m.scale.set(1,min(l,30),1);m.quaternion.setFromUnitVectors(upward,reach.normalize())}}
function cat(t,rain){const p=live(35)?[S.tugs[8].x,1.17,S.tugs[8].z]:rain>.2?[12.56,.18,0]:[13+cos(t*.18)*1.75,.2,2.98+sin(t*.2)];frame(...p,C.reduced?0:t*.18);box(0,0,0,.61,.26,.28,ink);box(.32,.14,0,.28,.31,.31,ink);box(-.33,.15,0,.077,.47,.09,ink);for(const j of [-1,1])box(.39,.32,j*.103,.09,.12,.08,coal);pop()}
// One falcon lives on the tower. Now and then it flies two rounds and comes back. Two pigeons live off the café.
function birds(t){
 if(camID===2)return
 const lap=64,k=mod(t+30,lap),rough=S.rough||S.w[1]>.5||night>.85||C.reduced,home=live(10)?[0,.32,PZ]:[-11.47,12.92,-9.65]
 let x=home[0],y=home[1],z=home[2],yaw=-.6,open=0,flap=0,bank=0
 if(!rough&&!live(10)&&k<26){const q=k/26,out=ease(k/3.4)*(1-ease((k-22.4)/3.6)),p=2.9+q*tau*2,R=21+4*sin(p*2),X=cos(p)*R,Z=sin(p)*R*.8,Y=19.5+2.5*sin(p*1.5);x=mix(x,X,out);y=mix(y,Y,ease(k/2.4)*(1-ease((k-23)/3)));z=mix(z,Z,out);const e=.02,p2=p+e,R2=21+4*sin(p2*2);yaw=atan2(sin(p2)*R2*.8-Z,cos(p2)*R2-X);open=clamp(k*3)*clamp((26-k)*3);flap=sin(t*(k<4||k>22?17:sin(t*.8)>.2?0:12))*(k<4||k>22?1:.75);bank=.35*out}
 frame(x,y,z,yaw,1.15,bank);box(0,0,0,.62,.22,.24,'5a6272');box(-.4,-.02,0,.42,.08,.2,'3c4350');box(.34,.09,0,.24,.22,.22,'3c4350');box(.34,-.02,0,.2,.12,.2,'f3e4c4');box(.48,.07,0,.12,.08,.1,lemon);box(.05,-.1,0,.46,.1,.2,'e6d3b0')
 for(const j of [-1,1])if(open<.2)box(-.08,.06,j*.15,.56,.18,.08,'48505f');else{const f=flap*.55;box(.04,.05+sin(f)*.24,j*(.12+.26*cos(f)),.32,.07,.56,'5a6272',B,0,-j*f);box(-.1,.05+sin(f)*.5+sin(f*1.5)*.22,j*(.12+.5*cos(f)+.3*cos(f*1.5)),.22,.06,.66,'3c4350',B,j*.28,-j*f*1.5)}pop()
 for(let i=0;i<2;i++){const u=t*.5+i*2.4,s=mod(u,6),hop=s>5.2&&!C.reduced?sin((s-5.2)/.8*PI):0,at=floor(u/6)+i*5,px=mix(11.5+seed(at)*4,11.5+seed(at+1)*4,ease((s-5.2)/.8)),pz=mix(3.3+seed(at+40)*.9,3.3+seed(at+41)*.9,ease((s-5.2)/.8));if(S.rough||S.w[1]>.4||night>.9)continue;frame(px,.2+hop*.9,pz,seed(at+7)*6);box(0,0,0,.36,.2,.2,i?'c9ccd6':'8e98ac');box(.18,.14+(hop?0:.04*(sin(t*7+i)>.4)),0,.14,.16,.14,'6f7f9e');box(-.22,0,0,.18,.08,.16,'5d6880');if(hop)for(const j of [-1,1])box(0,.12*sin(t*24),j*.22,.24,.05,.34,'aeb6c6',B,0,-j*.5*sin(t*24));pop()}
}
// Ships that only pass by, small and far behind the port
function passers(t){
 let n=0;const here=S.guests.filter(g=>g.until>t).map(g=>g.i);if(live(6)||live(16))here.push(0,6,10)
 for(const h of guests)h.g.visible=false
 if(S.rough)return
 for(const i of here.slice(0,3)){const g=S.guests[i],p=g.until>t?(t-g.until+34)/34:mod(t*.013+i*.22,1),k=.3+.05*(i%4),x=p*132-70,y=6+sin(i)*3,z=-24-i*1.6
  if([1,4,5,9,11].includes(i)){frame(x,y,z,-.12,.62);drone(i%2?2:6,t*29);pop();continue}
  const h=guests[n++%3];h.g.visible=true;h.g.position.set(x,y,z);h.g.rotation.set(0,PI-.14,.02*sin(t*.6+i),'YXZ');h.g.scale.setScalar(k);h.lights.visible=lampOn>.12}
}

// ---- 150 colours, chosen by eye: brick, plaster, leaf, river, haze and a long blue night
const inks=('111325 182338 23314b 314461 425979 597496 7995b0 a6bccb 191c29 26313b 39434d 505962 6b7377 858c8d a4a7a1 c9c9bb 372c38 56444a 745951 957565 b5957b cab49a e6d3b0 fff0d1 '+
'463445 7b4041 ad4431 dc5225 f5722e ff9942 ffc357 ffe091 1a3546 1c515b 26696c 338988 5fa9a7 87ced0 9ef7e1 e9fff5 283839 424c38 596542 747c46 91a359 b0b96a d7d58b fbf6a7 '+
'373153 594969 7e6580 a38998 c9a39c eab699 fdd4a9 fffbee 303f72 3c64a0 5395cd 7ac3ef b4d9e5 d3e1e0 e7e6d9 ffffff '+
'f0dcb4 e8b98a f4ead2 df9f7c e9cf8c c9d6c4 d98a6e f2c9a4 b9cdd0 c4553a a8452f d0693f e08a5a 8e3b30 b5573f 6e3632 b39a82 9a8474 7f6c66 655a60 d8bf9a c4a684 '+
'9cc25e 7fae52 669e4c 4f8842 35704e 2c5a48 b4d26a 86a867 5c8a5e dfa33e c4742e c85f30 f0c04e b08a3e 1f4f5c 2b6a72 3c8a8a 5fae9e 96cdb4 173e50 245a66 '+
'cfe0e4 b4ccd6 9bb8c8 f3d7b0 e6b894 cf9a8c b98088 0f1730 15203f 1c2b52 263a68 33507f 456893 5f86ac 86a9c4 3a3350 54425a 7a5550 b5763f e8a24a ffd27a fff0c0 '+
'4785ba 5699c7 6baad3 85bddd a3d1e6 c2e3ec e0f0eb f6c1a0 e79a86 c98592 a2769a 776394 5a5488 454a7c 4a8f9c 6aaab2 86bfc0 a6d2cc 35747f 5a9ea2 d97a50 e39266 c96a45 b8583a a89070 bfa680 d9c39c 6f8a52 5e1f45 8a2a5e b23a78 d4679a f0a5c4 e6eef4 c9d8e6 a5bbd0 7f9cba 2a4a5e 34506a 41486a 4c5678 6a6f92 8f8aa6 233a4a c0a4c6 d6b6c6 a594c2 8483b8 b0748c 94566e 3a4658 4b596d 5d6c81 718196 8796a9 9fadbd').split(' ').map(k=>k.match(/../g).map(q=>parseInt(q,16)))
function lab([r,g,b]){[r,g,b]=[r,g,b].map(x=>(x/=255)<.04045?x/12.92:((x+.055)/1.055)**2.4);const l=Math.cbrt(.41222147*r+.53633254*g+.05144599*b),m=Math.cbrt(.2119035*r+.68069955*g+.10739696*b),s=Math.cbrt(.08830246*r+.28171884*g+.6299787*b);return [.210454*l+.793618*m-.004072*s,1.977998*l-2.428592*m+.450594*s,.025904*l+.782772*m-.808676*s]}
const shelf=(()=>{const data=new Uint8Array(32768*4),L=inks.map(lab);for(let i=0;i<32768;i++){const [r,g,b]=lab([i%32*255/31,(i>>5)%32*255/31,(i>>10)*255/31]);let m=1e8,k=0;for(let j=0;j<L.length;j++){const a=L[j],d=(r-a[0])**2+((g-a[1])**2+(b-a[2])**2)*1.25;if(d<m){m=d;k=j}}data.set(inks[k],i*4);data[i*4+3]=255}const t=new T.DataTexture(data,1024,32);t.needsUpdate=true;return t})()

// ---- The pixel pass: ink on the edges, one of the colours above, sky, rain, snow, lamps in the mist
const HALOS=9,lens=uni({pic:null,deep:null,shelf,dims:new T.Vector2,raw:0,scale:1,flakes:0,slant:0,stars:0,meteor:0,flash:0,rainbow:0,home:0,flat_:1,rise:new V,fwd:new V,rgt:new V,upw:new V,tang:new T.Vector2,turnBy:0,phase:.4,ball:new T.Vector2,moon:new T.Vector2,cover:0,aloft:0,inkK:1,mist:0,wipe:new V(0,-1,0),halo:times(HALOS,()=>new T.Vector4),hue:times(HALOS,()=>new V)})
const post=new T.ShaderMaterial({uniforms:{...AIR,...lens},glslVersion:T.GLSL3,depthTest:false,depthWrite:false,vertexShader:`out vec2 uvp;void main(){uvp=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
precision highp float;precision highp int;
uniform sampler2D pic,deep,shelf;uniform vec2 dims,tang,uFog,ball,moon;uniform vec3 fwd,rgt,upw,uSunDir,uHaze;uniform vec4 halo[${HALOS}];uniform vec3 hue[${HALOS}];
uniform vec3 uAir,uAirHi,wipe,rise;uniform float aloft,inkK,mist;uniform float uCalm,uLamp,uGold,raw,scale,flakes,slant,stars,meteor,flash,rainbow,home,flat_,turnBy,phase,cover,uDay,uDusk,uRain,uGloom,uT;
in vec2 uvp;out vec4 outColor;
float h(vec2 a){a=mod(a,vec2(619.,641.));return fract(sin(dot(a,vec2(39.4,73.6)))*14561.93);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1)),f.x),f.y);}
float far(ivec2 p){float z=texelFetch(deep,clamp(p,ivec2(0),ivec2(dims)-1),0).x;return flat_>.5?-60.+820.*z:.1*620./(620.-z*619.9);}
const vec3 DAY[7]=vec3[7](vec3(.88,.94,.92),vec3(.76,.89,.91),vec3(.64,.83,.90),vec3(.52,.75,.87),vec3(.42,.67,.83),vec3(.34,.59,.78),vec3(.28,.52,.73));
const vec3 DUSK[7]=vec3[7](vec3(1.,.84,.58),vec3(1.,.71,.48),vec3(.95,.57,.49),vec3(.79,.47,.56),vec3(.58,.41,.60),vec3(.41,.37,.59),vec3(.31,.32,.54));
const vec3 GOLD[7]=vec3[7](vec3(1.,.91,.70),vec3(1.,.85,.66),vec3(.98,.76,.66),vec3(.90,.68,.70),vec3(.74,.62,.76),vec3(.56,.56,.76),vec3(.42,.50,.72));
const vec3 NIGHT[7]=vec3[7](vec3(.24,.34,.52),vec3(.19,.28,.46),vec3(.15,.23,.40),vec3(.12,.18,.34),vec3(.095,.15,.29),vec3(.075,.12,.25),vec3(.062,.10,.215));
// Clouds are stacks of columns on a flat foot
vec4 cloud(vec2 q,float px,float at){
 float n=4.+8.*cover,span=flat_>.5?2.1:6.2832;vec4 o=vec4(0.);
 for(int i=0;i<13;i++){float f=float(i)+at;if(float(i)>=n)break;
  float w=.10+.20*h(vec2(f,3.)),x=mod(q.x-h(vec2(f,1.))*span-uT*(.0016+.0011*h(vec2(f,8.)))+span*.5,span)-span*.5;if(abs(x)>w)continue;
  float base=flat_>.5?-.1+.92*h(vec2(f,2.)):.07+.62*h(vec2(f,2.))*h(vec2(f,2.)),col=floor(x/.021),r=1.-(col*.021/w)*(col*.021/w),top=floor(r*(.35+.65*h(vec2(col,f*7.)))*(.05+.12*h(vec2(f,5.)))/.012)*.012,y=q.y-base;
  if(y>-px&&y<top)o=vec4(1.,y>top*.45?1.:.55,1.,1.);
  if(y<-px*3.&&y>-px*5.-.006&&abs(x-.05)<w*.55)o=vec4(1.,.8,1.,1.);}
 return o;}
vec3 puff(float k){float dk=clamp(uDusk-uGold*.55,0.,1.)*(1.-cover*.5),l=max(uDay,dk);vec3 hi=mix(vec3(.40,.48,.66),mix(vec3(1.,.985,.95),vec3(1.,.82,.66),uDusk),l),lo=mix(vec3(.12,.18,.34),mix(vec3(.66,.79,.87),vec3(.60,.40,.58),uDusk),l);lo=mix(lo,vec3(.80,.62,.74),uGold*(1.-cover*.6));hi=mix(hi,vec3(1.,.92,.78),uGold*(1.-cover*.6));vec3 c=mix(lo,hi,floor(k*4.+.5)/4.);return mix(c,vec3(dot(c,vec3(.33)))*.95,cover*cover*.55);}
vec3 sky(vec2 uv){
 vec2 n=uv*2.-1.;float el,az,px=2.2/dims.y*max(1.,scale)*(flat_<.5?tang.y/.58:1.);
 if(flat_<.5){vec3 d=normalize(fwd+rgt*n.x*tang.x+upw*n.y*tang.y);el=asin(clamp(d.y,-1.,1.));az=atan(d.x,-d.z);}
 else{el=home>.5?mix(-.06,.98,uv.y):mix(-.10,.30,uv.y);az=uv.x*1.15*dims.x/dims.y*.8+turnBy;}
 float b=clamp(el*7.2+.35,0.,6.),row=fract(b),i0=floor(b);if(row>1.-px*4.&&mod(floor(uv.x*dims.x/scale),2.)<1.)i0+=1.;int k=int(min(i0,6.));
 vec3 day=DAY[k];float g=dot(day,vec3(.33));day=mix(day,vec3(g)*vec3(.93,.98,1.02)*.97,cover*cover*.85);
 float dk=clamp(uDusk-uGold*.55,0.,1.)*(1.-cover*.5);vec3 c=mix(NIGHT[k],day,uDay);float warm=uGold*(1.-cover*.5)+dk;c=mix(c,mix(GOLD[k],DUSK[k],dk/max(.001,warm)),smoothstep(.04,.62,warm));vec2 at=vec2(az,el);
 if(flat_<.5)c=mix(c,uHaze,1.-smoothstep(-.02,.09,el));
 if(stars>.02&&el>.02){vec2 cell=floor(at*26.),o=vec2(h(cell),h(cell+9.))*.8+.1;vec2 e=abs(at*26.-cell-o)/26.;float m=h(cell+21.);if(m>.45&&e.x<px*.62&&e.y<px*.62)c=mix(c,m>.93?vec3(1.,.95,.8):vec3(.72,.80,.94),stars*(m>.8?1.:.62)*(.8+.2*sin(uT*1.7+m*40.)));}
 vec2 sd=flat_<.5?vec2(mod(az-atan(uSunDir.x,-uSunDir.z)+3.1416,6.2832)-3.1416,el-asin(uSunDir.y)):(uv-ball)*vec2(dims.x/dims.y,1.)*.95;
 float L=length(floor(sd/px+.5)*px);if(cover<.93&&uDay>.2){if(L<.062)c=mix(vec3(1.,.96,.80),vec3(1.,.80,.50),uDusk);else if(L<.088)c=mix(c,mix(vec3(1.,.97,.86),vec3(1.,.77,.52),uDusk),.45);}
 vec2 md=flat_<.5?vec2(mod(az-atan(uSunDir.x,-uSunDir.z)+3.1416,6.2832)-3.1416,el-asin(uSunDir.y)*.8):(uv-moon)*vec2(dims.x/dims.y,1.)*.95;md=floor(md/px+.5)*px;
 if(uDay<.2&&cover<.93&&length(md)<.047){c=length(md-vec2(phase,.012))<.043?mix(c,vec3(.36,.44,.60),.5):vec3(.96,.95,.86);if(length(md+vec2(.012,-.008))<.011)c*=.93;}
 for(int j=0;j<(home>.5?1:1);j++){vec4 q=cloud(at,px,0.);if(q.a>0.){vec3 hi=mix(vec3(.40,.47,.62),mix(vec3(1.,.985,.94),vec3(1.,.83,.68),uDusk),max(uDay,dk)),lo=mix(vec3(.26,.34,.52),mix(vec3(.84,.90,.92),vec3(.86,.60,.62),uDusk),max(uDay,dk));vec3 z=q.y>.9?hi:lo;z=mix(z,vec3(dot(z,vec3(.33)))*.93,cover*cover*.7);c=mix(c,z,.92);}}
 // On the home page the port floats above a bank of cloud
 if(home>.5)for(int i=0;i<3;i++){float f=float(i),x=uv.x*dims.x/dims.y*(1.+f*.12)+f*.37+uT*.0012*(1.+f*.5)+turnBy*.2,col=floor(x/.030),y=.20-f*.075+.085*sin(col*.21+f*2.)+.045*sin(col*.53+f)+.02*h(vec2(col,f));y=floor(y/.016)*.016;
  if(uv.y<y){vec3 hi=mix(vec3(.24,.32,.50),mix(vec3(1.,.985,.95),vec3(1.,.80,.66),uDusk),max(uDay,dk)),lo=mix(vec3(.15,.21,.37),mix(vec3(.80,.88,.92),vec3(.80,.55,.60),uDusk),max(uDay,dk));float s=(f+1.)/3.;c=mix(mix(c,hi,.55+.45*s),lo,uv.y<y-.05-.02*h(vec2(col,f+5.))?.55:0.);c=mix(c,vec3(dot(c,vec3(.33)))*.95,cover*cover*.6);}}
 // Above the weather: rows of cloud to the horizon, the near ones pass faster
 if(aloft>.5&&el<.12)for(int i=0;i<9;i++){float f=float(i),q=f/8.,base=.02-.13*q-.42*q*q,cell=.0045+.0075*q,x=az+f*1.7+uT*(.002+.016*q*q),col=floor(x/cell),X=col*cell,s1=17.-9.*q,amp=.022+.058*q;
  float y=amp*(.50*abs(sin(X*s1+f*2.1))+.34*abs(sin(X*s1*2.3+f*4.))+.62*(.5+.5*sin(X*s1*.31+f*5.)));float step_=.004+.005*q;y=base+floor(y/step_)*step_;
  if(el<y){float in_=y-el,z=in_<step_*1.5?1.:in_<amp*(.22+.16*sin(X*s1*3.3+f*3.))?.78:in_<amp*(.62+.2*sin(X*s1*2.1+f))?.52:.27;c=mix(puff(z),uHaze,.62*(1.-smoothstep(0.,.5,q)));
   if(uDay<.35&&z<.4&&q>.3&&h(vec2(col+f*7.,floor(el/cell)))>.992)c=vec3(1.,.78,.42);}}
 c*=1.-.32*uGloom*uDay;
 if(meteor>.5&&el>.05){float st=mod(uT,1.9);vec2 ds=uv-vec2(.15+.6*h(vec2(floor(uT/1.9),4.))+st*.35,.96-st*.22);if(st<.7&&abs(ds.y+ds.x*.55)<px*.8&&ds.x<0.&&ds.x>-.09)c=vec3(1.,.97,.85);}
 return c+flash*.4;}
void main(){
 ivec2 p=clamp(ivec2(uvp*dims),ivec2(0),ivec2(dims)-1);vec2 uv=(vec2(p)+.5)/dims;float d=far(p);vec3 c;vec4 s=texelFetch(pic,p,0);
 // How high above the city this spot is: the haze lies below the port
 float up=flat_>.5?rise.x+rise.y*(uv.y-.5)-rise.z*d:rise.x+(fwd.y+upw.y*(uv.y*2.-1.)*tang.y)*d,below=smoothstep(-16.,-29.,up);
 if(s.a<.5){c=sky(uv);}
 else{
  c=pow(max(s.rgb,vec3(0.)),vec3(.909));
  if(raw<.5){float e=0.;bool city=flat_>.5&&below>.5,wet=s.a>.86&&s.a<.94;float a=flat_>.5?(city?1.7:.74):max(.17,d*.028*inkK),b=flat_>.5?(city?5.:2.25):max(.39,d*.074*inkK);
   for(int k=0;k<4;k++){ivec2 o=k==0?ivec2(1,0):k==1?ivec2(0,-1):k==2?ivec2(0,1):ivec2(-1,0);e=max(e,smoothstep(a,b,far(p+o)-d)*(k<2?1.:.6));}
   e*=1.-.95*smoothstep(uFog.x,uFog.y,d);if(wet)e=0.;
   c=mix(c,c*vec3(.42,.44,.52)+vec3(.02,.03,.05),e*(city?.66-.34*uCalm:.74));}
  // The air between the port and the city: it takes colour and contrast from everything far below, and leaves the lamps alone
  float q=uCalm*(flat_>.5?below:max(smoothstep(30.,110.,d)*below,smoothstep(130.,220.,d))*.85);if(q>.01){float l=dot(c,vec3(.32,.55,.13)),lamp=min(1.,uLamp*(1.+uGloom))*smoothstep(.20,.46,c.r-c.b)*smoothstep(.55,.8,c.r);lamp=max(lamp*(1.-.8*step(.05,flash)),step(.05,flash)*step(.88,min(c.r,c.b)));vec3 a=mix(mix(uAir,uAirHi,clamp((l-.08)*1.32,0.,1.)),c*(.55+.45*uAirHi),.24+.34*clamp((max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)))*1.4,0.,1.));a=mix(a,mix(uAir,uAirHi,clamp((l-.05)*1.5,0.,1.)),.72*uGloom);c=mix(c,a,q*(1.-.85*lamp));
   // Fog fills the streets first. It stands in three steps, thicker with every step down and back.
   if(mist>.02&&flat_>.5){float f=clamp((-29.-up)/14.,0.,1.)*.46+clamp((d-206.)/74.,0.,1.)*.56+(vn(vec2(uv.x*7.+uT*.02,uv.y*13.))-.5)*.34,k=clamp(floor(f*3.+.35),0.,3.);vec3 z=mix(vec3(.13,.19,.33)+k*.022,vec3(.60,.69,.75)+k*vec3(.068,.060,.050),uDay);z=mix(z,uHaze,.35*max(uDusk,uGold));c=mix(c,z,below*mist*(k<.5?.26:k<1.5?.46:k<2.5?.66:.80)*(1.-.55*lamp));}}
 }
 vec2 f=floor(vec2(p)/scale);
 if(rainbow>.01&&s.a>.5){float r=length((uv-vec2(.42,-.55))*vec2(dims.x/dims.y,1.)),q=(r-1.16)/.075;if(q>0.&&q<1.){int i=int(q*5.);vec3 z=i==0?vec3(.55,.45,.85):i==1?vec3(.40,.70,.90):i==2?vec3(.50,.85,.55):i==3?vec3(1.,.85,.45):vec3(.95,.50,.45);c=mix(c,z,rainbow*.34*below);}}
 for(int i=0;i<${HALOS};i++)if(halo[i].z>1.){float r=length(vec2(p)-halo[i].xy)/halo[i].z,k=floor(max(0.,1.-r)*4.+.35)/4.;c+=(1.-c)*hue[i]*k*k*halo[i].w;}
 if(uRain>.03){for(int i=0;i<2;i++){float z=float(i),l=15.+z*9.;vec2 r=vec2(floor(f.x+f.y*slant*(1.+z*.3)),f.y+floor(uT*(210.+z*90.)));float a=h(vec2(r.x,z)),k=floor((r.y+a*97.)/(l*5.));if(h(vec2(r.x,k+z*31.))<uRain*(.21-z*.07)&&mod(r.y+a*97.,l*5.)<l*.55)c=mix(c,mix(vec3(.45,.55,.72),vec3(.86,.93,.96),uDay),.42);}}
 if(flakes>.03){for(int i=0;i<3;i++){float z=float(i),g=17.+z*6.;vec2 r=f+vec2(floor(uT*(slant*26.+4.*sin(z*2.))*(1.+z*.4)),floor(uT*(16.+z*11.)));r.x+=floor(3.*sin(r.y*.05+z));vec2 q=floor(r/g);float a=h(q+z*7.);vec2 o=floor(vec2(h(q+1.),h(q+2.))*(g-3.));vec2 e=r-q*g-o;float w=1.+step(1.5,z);if(a<flakes*.72&&e.x>=0.&&e.y>=0.&&e.x<w&&e.y<w)c=mix(c,mix(vec3(.62,.70,.86),vec3(1.),uDay),.9);}}
 // The passage: a bank of cloud rolls over the picture and off again
 if(wipe.y>wipe.x){float A=dims.x/dims.y,yy=uv.y-wipe.z;for(int i=0;i<4;i++){float f=float(i),col=floor((uv.x*A+f*.41)/.034),b=.075*sin(col*.23+f*2.+wipe.z)+.045*sin(col*.57+f)+.03*h(vec2(col,f)),top=floor((wipe.y-f*.085+b)/.014)*.014,foot=floor((wipe.x+f*.085-b*.8)/.014)*.014;if(uv.y<top&&uv.y>foot)c=puff(i==0?1.:i==1?.75:i==2?.5:.5);if(i==3&&uv.y<top&&uv.y>foot){for(int j=0;j<5;j++){float g=float(j),row=.27,p=yy*(1.+g*.0)+g*.054,n=floor(p/row),cc=floor((uv.x*A*(1.+g*.1)+n*.37+g*.21)/.04),e=.10+.05*sin(cc*.37+n*3.+g)+.03*sin(cc*.9+g*2.)+.02*h(vec2(cc,n+g*9.)),q=p-n*row;if(q<e)c=puff(q>e-.022?.98:q>e*.45?.72-.08*g*.5:.35);}}}}
 if(raw<.5){ivec3 v=ivec3(round(clamp(c,0.,1.)*31.));c=texelFetch(shelf,ivec2(v.x+v.y*32,v.z),0).rgb;}
 outColor=vec4(c,1.);
}`})
const postScene=new T.Scene,flatCam=new T.OrthographicCamera(-1,1,1,-1,0,1);postScene.add(new T.Mesh(new T.PlaneGeometry(2,2),post))

// ---- Cameras
const CAMS=['Isometric','Watching deck','Control tower','Landing pads','Inside Aurora','City lift','Top of the mast','Under the port','City rooftop','Train window','Drone','Free camera'],FREE=11,HOME=[.44,.56]
const roam=new V,free=new V(-30,20,36),eye=new V,look=new V;let camID=0,az=HOME[0],el=HOME[1],zoom=1,anchor=null,down=false,view=ortho,boxW=1,boxH=1,aspect=1,spanW=60,spanH=44,cityLook=null
const inside=()=>C.extended&&roaming()
// Walls that can hide somebody on the deck from the camera: x0, z0, x1, z1, height
const tallOnDeck=[[-17,-6,-8.4,3,4.6],[-13.6,-11.4,-5.8,-5.6,9.4],[4,-11.6,14.6,-3.2,5.4],[-4,-11,3,-8.4,4.2],[12.2,-1.8,15.8,.4,2.2]]
function hidden(p,a,e){
 const dx=sin(a)*cos(e),dy=sin(e),dz=cos(a)*cos(e)
 for(const [x0,z0,x1,z1,h] of tallOnDeck){if(p.x>x0&&p.x<x1&&p.z>z0&&p.z<z1)continue;for(let s=.8;s<16;s+=.7){const y=p.y+dy*s;if(y>h)break;const x=p.x+dx*s,z=p.z+dz*s;if(x>x0&&x<x1&&z>z0&&z<z1)return true}}
 const u=S.units[S.air];if(u)for(let n=1;n<20;n+=1.5){const [x,y,z]=shipPoint(n*sx[S.air]),r=hullR(n/20.4)*sx[S.air]+.3,ox=x-p.x,oy=y-p.y,oz=z-p.z,k=ox*dx+oy*dy+oz*dz;if(k>1&&hypot(ox-dx*k,oy-dy*k,oz-dz*k)<r)return true}
 return false
}
let clearAt=0
function clearSide(p,now){if(now<clearAt)return;clearAt=now+700;if(!hidden(p,az,el))return;for(const e of [el,.8,1.1,.4])for(const q of [0,.6,-.6,1.2,-1.2,1.9,-1.9,2.6,-2.6,PI])if(!hidden(p,az+q,e)){azGoal=az+q;elGoal=e;return}}
let azGoal=null,elGoal=null
// The plain view leans and widens a little, so that the ship on the mast is never cut by the frame
const fit={x:0,y:0,k:1}
function frameShip(dt,w,hgt){
 const u=S.units[S.air];let x=0,y=0,k=1
 if(u&&!anchor&&!cityLook&&zoom<1.1&&hypot(roam.x,roam.z)<6&&(u.state==='Moored'||u.state==='Capture'||u.state==='Inbound'&&u.far<20||u.state==='Outbound'&&u.age<5)){
  let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const n of [0,10,21]){const [X,Y,Z]=shipPoint(n*sx[S.air]),U=X*cos(az)-Z*sin(az),v=(Y-3.6)*cos(el)-(X*sin(az)+Z*cos(az))*sin(el),r=n===10?4.6:n?5:1;a=min(a,U-r*.4);b=max(b,U+r*.4);c=min(c,v-r);d=max(d,v+r)}
  const over=(lo,hi,l,h,m)=>{const p=max(0,hi-h),q=max(0,l-lo);return clamp(p-q,-m,m)};x=over(a,b,-w/2+2,w/2-2,4);y=over(c,d,-hgt/2+5,hgt/2-3.2,5)
  k=clamp(max((b-x+2)/(w/2),(-a+x+2)/(w/2),(d-y+3.2)/(hgt/2),(-c+y+5)/(hgt/2)),1,1.32)}
 const q=leap?1:clamp(dt*1.4);fit.x=mix(fit.x,x,q);fit.y=mix(fit.y,y,q);fit.k=mix(fit.k,k,q)}
function aim(dt){
 const now=performance.now(),k=min(1,dt*6),wide=inside()
 if(anchor){const p=anchor();if(p){if(p.y>-3&&p.y<9&&p.small)clearSide(p,now);if(look.distanceTo(p)>70)roam.copy(p);else roam.lerp(p,k)}else{anchor=null;roam.set(0,0,0);zoom=1}}
 if(azGoal!==null){az+=turn(az,azGoal)*min(1,dt*7);el+=(elGoal-el)*min(1,dt*7);if(abs(turn(az,azGoal))+abs(elGoal-el)<.01)azGoal=null}
 if(!camID){
  view=ortho;spanW=max(wide?63:54,(wide?41:38)*aspect);frameShip(dt,spanW,spanW/aspect);spanW*=fit.k/zoom;spanH=spanW/aspect
  if(anchor||cityLook)look.copy(roam);else look.set(roam.x,(wide?3.6:3.2)+roam.y,roam.z).add(tmp.set(fit.x*cos(az)-fit.y*sin(az)*sin(el),fit.y*cos(el),-fit.x*sin(az)-fit.y*cos(az)*sin(el)))
  const d=150;eye.set(sin(az)*cos(el),sin(el),cos(az)*cos(el)).multiplyScalar(d).add(look)
  Object.assign(ortho,{left:-spanW/2,right:spanW/2,top:spanH/2,bottom:-spanH/2});ortho.position.copy(eye);ortho.lookAt(look);ortho.updateProjectionMatrix()
  // Looking down at the city, the port steps aside when it would stand in the way
  down=look.y<-14;const q=-look.y/max(.1,sin(el)),x=look.x+sin(az)*cos(el)*q,z=look.z+cos(az)*cos(el)*q;port.visible=!(down&&abs(x)<22+spanW*.5&&abs(z)<16+spanW*.5)
 }else{
  view=persp;down=false;port.visible=true;const t=C.reduced?0:S.t,l=S.units[3],u=S.units[S.air];let fov=60
  const set=(a,b,f)=>{eye.set(...a);look.set(...b);fov=f||60}
  if(camID===1)set([4.9,1.75,10.2],u?shipPoint(6,-3.6):[-6,6,-4],72)
  else if(camID===2)set([-13.2,11.9,-14.9],[-8.5,7.5,-7.4],49)
  else if(camID===3)set([6.2,1.7,12.1],[-1.6,3.4,1.5],66)
  else if(camID===4)fov=denView()
  else if(camID===5)set([-18.5,l.y+1.35,7.75],[-46,l.y-9,15],72)
  else if(camID===6)set([MX-3.4,(S.mastY||10.5)+4.4,MZ+5.6],u?shipPoint(13,-6):[8,-4,8],64)
  else if(camID===7)set([25,-20,31],[-2,-6,0],58)
  else if(camID===8)set([-43,-35.6,37],[-4,-17,0],64)
  else if(camID===9){const r=city.trains.find(r=>r.on&&hypot(r.x,r.z)<230);if(r){const c=cos(r.yaw),s=sin(r.yaw),o=r.x*c-r.z*s>0?-1:1,p=real(r.x+s*2+c*1*o,r.y+1.75,r.z+c*2-s*1*o,tmp);set([p.x,p.y,p.z],[p.x+s*24-c*o*30*-1,p.y-3,p.z+c*24+s*o*30*-1],70)}else{const p=real(-27,city.PLAT+2,16.4,tmp);set([p.x,p.y,p.z],[-34,p.y-1,-18],66)}}
  else if(camID===10){const q=t*.045+.6;set([66*sin(q),26+6*sin(q*1.7),66*cos(q)],[0,-6,0],50)}
  else{eye.copy(free);look.set(free.x-sin(az)*cos(el),free.y-sin(el),free.z-cos(az)*cos(el));fov=58}
  persp.position.copy(eye);persp.aspect=aspect;persp.fov=clamp(fov/zoom,12,96);persp.up.set(0,1,0);persp.lookAt(look);persp.updateProjectionMatrix()
 }
 view.updateMatrixWorld()
}
let buffer
function size(){
 const box=$('scene'),d=min(devicePixelRatio||1,1.75);if(!box.clientWidth||!box.clientHeight)return
 const {w,h}=artFit(box,canvas,C.raw),rw=C.raw?Math.round(box.clientWidth*d):w,rh=C.raw?Math.round(box.clientHeight*d):h
 renderer.setPixelRatio(1);renderer.setSize(rw,rh,false);buffer?.dispose()
 buffer=new T.WebGLRenderTarget(rw,rh,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthTexture:new T.DepthTexture(rw,rh,T.UnsignedIntType),samples:C.raw?4:0})
 lens.pic.value=buffer.texture;lens.deep.value=buffer.depthTexture;lens.dims.value.set(rw,rh);lens.scale.value=C.raw?max(1,rw/w):1;lens.raw.value=+C.raw
 const r=canvas.getBoundingClientRect();boxW=r.width||box.clientWidth;boxH=r.height||box.clientHeight;aspect=rw/rh
}

// ---- One frame
const world={near:null},tmp=new V
// Is this place in the picture? Keeps the crowd small.
function near(x,z,r){
 if(!camID){const a=x-look.x,b=z-look.z,u=a*cos(az)-b*sin(az),v=(G+3-look.y)*cos(el)-(a*sin(az)+b*cos(az))*sin(el);return abs(u)<spanW/2+r&&abs(v)<spanH/2+r}
 const a=x-eye.x,b=z-eye.z,fx=look.x-eye.x,fz=look.z-eye.z,l=hypot(fx,fz)||1,k=(a*fx+b*fz)/l;return k>-r&&k<190&&abs(a*fz-b*fx)/l<k*1.1+r+8
}
let leap=true,shadowAt=-1
function draw(dt){
 if(leap)dt=3
 if(camID===4&&!way&&farOff()!==aloft)pass(()=>aloft=farOff(),aloft?-1:1)
 travel(performance.now());aboard(dt);aim(dt);hour(dt);dynamic()
 const high=camID===4&&aloft
 const w=S.w,wide=inside(),flat=!camID,a=AIR
 for(const [lay] of coats)lay(S.cold,dt)
 // Haze starts behind the port, and closes in with rain, snow and fog
 const near0=flat?150:0,thick=clamp(w[1]*.55+w[3]*.5);a.uFog.value.set(near0+mix(mix(flat?2:40,flat?-6:24,thick),flat?-34:7,fogged),near0+mix(mix(flat?320:270,flat?215:190,thick),flat?104:96,fogged));if(down)a.uFog.value.set(near0+mix(30,-10,fogged),near0+mix(330,120,fogged));scene.fog.near=flat?near0+30:a.uFog.value.x;scene.fog.far=flat?near0+mix(330,150,fogged):a.uFog.value.y;lens.mist.value=fogged*!high
 const f=look.x-eye.x,g=look.z-eye.z,l=hypot(f,g)||1;a.uWay.value.set(f/l,g/l);a.uSlope.value=clamp(l/max(1,eye.y-look.y),.4,5)
 Object.assign(world,{t:S.t,extended:wide&&!high,season:C.season,snow:S.cold,rain:w[1],dark:lampOn,storm:!!S.rough&&C.weather!==7,still:C.reduced,hour:mod(S.time/3600,24),wx:cos(S.wind)*w[4]*.16,wz:sin(S.wind)*w[4]*.16,near,jump:leap,lowView:!!(down||cityLook||anchor),fireworks:live(27)?46-remaining(27):-1,balloons:live(29)?60-remaining(29):-1,balloonsFor:60});leap=false
 city.update(world);const e=city.flash;a.uFlareAt.value.set(e.x,e.y,e.z,C.reduced?e.k*.4:e.k||0);a.uFlare.value.set(e.c.r*2.4,e.c.g*2.4,e.c.b*2.4)
 lanterns.forEach(([q,k],i)=>q.intensity=i===5?lampOn*26:lampOn*k*(live(18)?.17:1));const u=S.units[S.air];if(u){underglow.position.set(...shipPoint(9,-5.4));underglow.intensity=lampOn*(S.air===8?70:34)}else underglow.intensity=0
 for(const b of batches)if(!fixed.has(b)){b.visible=b.count>0;for(const [m,n] of [[b.instanceMatrix,16],[b.instanceColor,3]]){m.clearUpdateRanges();m.addUpdateRange(0,b.count*n);m.needsUpdate=true}}
 const q=lens;q.flat_.value=+flat;q.home.value=+!roaming();q.aloft.value=+high;q.inkK.value=camID===4?.42:1;q.rise.value.set(eye.y,cos(el)*spanH,sin(el));q.flakes.value=w[3]>.25?w[3]:live(28)?.7:0;q.slant.value=clamp((cos(S.wind)*cos(az)-sin(S.wind)*sin(az))*w[4]*-.014,-.7,.7);q.stars.value=clamp((.5-day)*2.4)*(1-clamp((w[0]-.35)*2));q.meteor.value=+(night>.5&&live(26));q.flash.value=a.uFlash.value;q.rainbow.value=live(25)?clamp(remaining(25)/4)*clamp((41-remaining(25))/4)*day:0;q.turnBy.value=az+.3;q.phase.value=.09*cos((S.day+S.time/86400)*PI/14)||.02;q.cover.value=clamp(max(w[0],fogged));const h=mod(S.time/3600,24);q.ball.value.set(.14+.72*clamp((h-5)/14),.62+.26*max(0,S.sun));q.moon.value.set(.16+.6*clamp(mod(h-17,24)/14),.84-.1*abs(mod(h-17,24)/7-1))
 if(!flat){view.getWorldDirection(q.fwd.value);q.rgt.value.setFromMatrixColumn(view.matrixWorld,0);q.upw.value.setFromMatrixColumn(view.matrixWorld,1);const z=Math.tan(persp.fov*PI/360);q.tang.value.set(z*aspect,z)}
 halos()
 const now=performance.now();if(now-shadowAt>110||shadowAt<0){shadowAt=now;renderer.shadowMap.needsUpdate=true}
 renderer.setRenderTarget(buffer);renderer.setClearColor(0,0);renderer.render(scene,view);renderer.setRenderTarget(null);renderer.render(postScene,flatCam)
}
// Soft rings of light in steps round the brightest lamps. In fog they are what you see first.
function halos(){
 const on=clamp(lampOn*.8+fogged*.7*(1-day))*(1-.55*day*fogged),t=C.reduced?1:S.t,u=S.units[S.air],k=1+fogged*1.1;let n=0
 const put=(x,y,z,r,s,c)=>{const o=lens.halo.value[n],v=lens.hue.value[n];n++;tmp.set(x,y,z).project(view);const d=camID?eye.distanceTo(tmp.set(x,y,z)):1;tmp.set(x,y,z).project(view);const px=camID?r*lens.dims.value.y/(2*d*Math.tan(persp.fov*PI/360)):r*lens.dims.value.x/spanW;o.set((tmp.x+1)/2*lens.dims.value.x,(tmp.y+1)/2*lens.dims.value.y,abs(tmp.z)>1||!port.visible?0:min(px,lens.dims.value.y*.3),s*on);v.set(...c)}
 const warm=[1,.70,.34],red=[1,.26,.16],cool=[.45,1,.9]
 if(camID===4){if(!aloft)put(MX-.62,(S.mastY||10.5)+3.36,MZ,1.6*k,.4,red);while(n<HALOS)lens.halo.value[n++].z=0;return}
 if(camID!==2)put(-8.68,11.67,-8.65,3.2*k,.5,warm);put(MX-.62,(S.mastY||10.5)+3.36,MZ,2.4*k,(C.reduced||sin(t*4)>0?.6:.15),red);put(14,1.9,.2,2.6*k,.34,warm);put(9.2,3.2,-3.4,3.4*k,.3,warm)
 if(u&&h0(u)){const s=sx[S.air];put(...shipPoint(3.4*s,-3.4*s),3.6*k,.55,warm);put(...shipPoint(10*s,-3.6*s,1.2),6.4*k,S.air===8?.42:.26,warm);put(...shipPoint(20.5*s,4.4*s),2.2*k,.5,red)}
 if(fogged>.3){put(0,.4,PZ,3.4*k,.4,cool);put(-16,-.2,12.4,2.6*k,.4,warm)}
 while(n<HALOS)lens.halo.value[n++].z=0
}
const h0=u=>u.state!=='Outbound'||u.age<20

// ---- Inside Aurora. The great ship cut open from nose to tail: the second place in this world.
// Everything is measured along the hull, nose at 0 and tail at 20.4. People are smaller here, so there is room for four floors.
const den=new T.Group;den.visible=false;scene.add(den)
const LAMP_N=17,denU=uni({uBulb:times(LAMP_N,()=>new T.Vector4),uIn:new V(1,1,1),uGlowIn:0,uBreath:0})
const denMat=new T.MeshBasicMaterial({fog:false}),panes=new T.MeshBasicMaterial({fog:false})
denMat.onBeforeCompile=s=>{Object.assign(s.uniforms,denU)
 s.vertexShader='varying vec3 vL,vN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=(instanceMatrix*vec4(position,1.)).xyz;vN=normalize(mat3(instanceMatrix)*normal);')
 s.fragmentShader=`varying vec3 vL,vN;uniform vec4 uBulb[${LAMP_N}];uniform vec3 uIn;uniform float uGlowIn,uBreath;\n`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float side=vN.y>.55?1.:vN.y<-.5?.5:abs(vN.z)>.6?.86:.68,pool=0.;
 for(int i=0;i<${LAMP_N};i++){vec4 b=uBulb[i];pool=max(pool,b.w*(1.-length((vL.xy-b.xy)*vec2(1.,1.12))/b.z));}
  if(vL.y>.12&&vL.x>1.8&&vL.x<17.6)pool=max(pool,(.86-.30*abs(vL.y-1.2))*(.94+.10*sin(uBreath-vL.x*.42)));
 pool=floor(clamp(pool,0.,1.)*6.+.5)/6.;
 diffuseColor.rgb*=side*(uIn*(.74+.26*smoothstep(-1.4,.5,vL.z))+vec3(1.42,.90,.44)*pool*uGlowIn);`)}
function denBatch(n,mat){const m=new T.InstancedMesh(cube,mat,n);m.count=m.base=0;m.frustumCulled=false;m.setColorAt(0,paint);m.instanceMatrix.setUsage(T.DynamicDrawUsage);den.add(m);return m}
const denFix=denBatch(2600,denMat),denOut=denBatch(900,solid),denPane=denBatch(90,panes),denLit=denBatch(260,bulbs),denMov=denBatch(2200,denMat),denMoves=[denMov,denLit]
denOut.castShadow=false
const wood='8a5a3a',brass='e8a93c',cloth='fff6dc',dusky='3a2f4c'
// name, from, to, floor, height, wall, lower wall, floor colour, back wall
const ROOMS=[
 ['Bow',1.75,4.4,-1.3,1.3,'5c6a74','39434d','7b5a44',-1.0],['Reading room',4.4,7,-1.3,1.3,'35704e','1f4f3c','8e3b30',-1.25],['Ballroom',7,12.2,-1.3,1.3,'8a2a5e','5e1f45','c4742e',-1.25],['Winter garden',12.2,14.6,-1.3,1.3,'9bc8c0','4f8842','b39a82',-1.2],['Steering gear',14.6,17.2,-1.3,1.3,'6a6f92','41486a','505962',-1.0],
 ['Mail hold',4.5,6.6,-2.74,1.36,'b5855a','7b5a44','a8804e',-1.0],['Cabin 1',6.6,7.7,-2.74,1.36,'e8b98a','b5673f','8e3b30',-1.0],['Cabin 2',7.7,8.8,-2.74,1.36,'86bfc0','35747f','2a4a5e',-1.0],['Cabin 3',8.8,9.9,-2.74,1.36,'d7b0c0','8a5a78','5a4468',-1.0],['Cabin 4',9.9,11,-2.74,1.36,'c9cf9c','6f8a52','5c6a3c',-1.0],['Laundry',11,13.4,-2.74,1.36,'b9d6dc','5f93b0','7f8f98',-1.0],
 ['Wheelhouse',3.25,5.2,-4.12,1.06,'2b6a72','1a3546','745951',-.72],['Radio room',5.2,7,-4.12,1.06,'dfa33e','8a5a3a','745951',-.72],['Dining room',7,12,-4.12,1.06,'a5316c','6e2348','c98a4a',-.72],['Galley',12,14.1,-4.12,1.06,'f0e6d0','86bfc0','c9c0ae',-.72],['Luggage',14.1,15.6,-4.12,1.06,'b5957b','745951','745951',-.72]]
const roomAt=n=>ROOMS.find(r=>r[0]===n)
const GX=[3.9,6.5,9.1,11.7,14.3,16.4],RIBS=[2.6,5.2,7.8,10.4,13,15.6,17.5],topR=x=>hullR(x/20.4)
const bags=new T.InstancedMesh(new T.SphereGeometry(1,14,9),denMat,GX.length);bags.frustumCulled=false;den.add(bags)
GX.forEach((x,i)=>bags.setColorAt(i,co(i%2?'f0cf94':'f7dfae')))
// Which lamp hangs where: x, y, reach, room
const HANG=[[3.1,-.3,1.9,0],[5.1,-.35,1.7,1],[6.4,-.35,1.7,1],[8.3,-.2,2.4,2],[10.9,-.2,2.4,2],[13.4,-.3,1.9,3],[15.9,-.3,1.9,4],[5.5,-1.75,1.7,5],[7.15,-1.75,1.2,6],[8.25,-1.75,1.2,7],[9.35,-1.75,1.2,8],[10.45,-1.75,1.2,9],[12.2,-1.75,1.7,10],[4.3,-3.35,1.5,11],[6.1,-3.35,1.4,12],[9.5,-3.4,3.1,13],[13.5,-3.35,2.2,14]]
function rib(x,r,c,w,a0,a1,n=12){for(let i=0;i<n;i++){const a=mix(a0,a1,i/n),b=mix(a0,a1,(i+1)/n);rod(x,sin(a)*r,cos(a)*r,x,sin(b)*r,cos(b)*r,w,c)}}
const denPaneAt=(x,y,z,w,h)=>{box(x,y,z,w+.12,h+.12,.06,'fff1cd');box(x,y+h*.16,z+.05,w,h*.68,.03,'ffffff',denPane);box(x,y-h*.34,z+.05,w,h*.32,.03,'d8e4ea',denPane);box(x,y,z+.08,.04,h,.03,'fff1cd')}
{// The parts that never move
 B=denOut
 // Back half of the skin from outside, seen over the top edge, then nose, tail and fins
 const cut=.62
 for(let i=0;i<40;i++){const u=(i+.5)*.51,r=hullR(u/20.4),tone=u<1||u>16.3&&u<17.8||u>19.4?'a5316c':i%8===3?'dcc79c':'fff3dc',q=min(.98,cut/r),y=r*sqrt(1-q*q)
  for(const s of [-1,1]){const flat=s<0&&u>3.1&&u<15.7,Y=flat?min(y,2.95):y;box(u,s*Y,cut-.05,.52,.17,.2,s>0?tone:u>1?'a5316c':tone);if(!flat||y<2.9)box(u,s*(Y-.12),cut-.02,.52,.08,.16,'8a2a5e')}
  if(r>.3)box(u,r*.985,0,.52,.1,min(1.2,r),tone)
  if(u<1.75||u>17.2){box(u,0,-.1,.52,y*2-.2,1.36*min(1,r/.9),u<1.75?(i<2?'a5316c':'e4cfa6'):tone);if(i%2===0&&u>17)box(u,0,.62,.1,y*1.7,.06,'8a2a5e')}}
 for(let i=0;i<6;i++){for(const j of [-1,1])box(18.16+i*.45,j*(1.55+i*.27),0,.47,2.35+i*.18,.3,i===3?ivory:'a5316c');box(18.21+i*.46,0,-(1.85+i*.23),.48,.24,2.76,i===3?ivory:'a5316c')}
 box(.03,0,0,.46,.81,.81,steel)
 // The gondola from outside: keel, roof line, a rail
 box(9.4,-4.26,-.05,12.5,.16,1.4,'8a2a5e');box(9.4,-4.4,-.05,11.6,.14,1,steel);box(9.4,-3.0,.56,12.5,.1,.12,'f3e4c4');box(9.4,-4.16,.62,12.4,.06,.06,brass)
 for(const x of [3.6,7,12,15.2])rod(x,-3.02,-.4,x+.25,-2.5,-.3,.12,steel)
 // The look-out on top
 box(7.8,3.42,0,1.7,.12,1.2,wood);for(const x of [7,7.4,8.2,8.6])rod(x,3.45,.56,x,3.95,.56,.05,brass);rod(6.98,3.95,.56,8.62,3.95,.56,.06,brass);for(let i=0;i<7;i++){const a=i/6*PI;rod(7.8+cos(a)*.86,3.48+sin(a)*.95,-.4,7.8+cos((i+1)/6*PI)*.86,3.48+max(0,sin((i+1)/6*PI))*.95,-.4,.05,'fff1cd')}
 B=denFix
 // Inside of the skin above the walkway, ribs and long girders
 for(let i=2;i<36;i++){const u=(i+.5)*.51,r=hullR(u/20.4)-.1,n=11;for(let k=0;k<n;k++){const a0=mix(1.4,PI,k/n),a1=mix(1.4,PI,(k+1)/n),a=(a0+a1)/2,y=sin(a)*r,z=cos(a)*r;if(y<.05&&k<n-1)continue;box(u,y,z,.52,r*(a1-a0)+.03,.08,i%8===3?'c9a56c':k%4===2?'e2c48e':'efd6a4',B,0,-a)}}
 for(const x of RIBS){const r=topR(x)-.2;rib(x,r,'7a5a4a',.13,1.38,PI+.02);rib(x,r-.34,'a87a52',.07,1.38,PI+.02);for(let i=0;i<9;i++){const a=mix(1.4,PI,i/8);rod(x,sin(a)*r,cos(a)*r,x,sin(a+.17)*(r-.34),cos(a+.17)*(r-.34),.05,'a87a52')}}
 for(let j=0;j<RIBS.length-1;j++)for(const a of [1.75,2.25,2.75]){const p=topR(RIBS[j])-.3,q=topR(RIBS[j+1])-.3;rod(RIBS[j],sin(a)*p,cos(a)*p,RIBS[j+1],sin(a)*q,cos(a)*q,.08,'8a6248')}
 // The walkway through the gas cells
 box(9.6,.05,-.35,16,.1,1.9,'6e4a38');box(9.6,.05,.6,16,.13,.05,'f3e4c4');box(9.6,-.03,.61,16,.05,.05,'b23a78');for(let i=0;i<13;i++)rod(1.9+i*1.28,.1,.56,1.9+i*1.28,.5,.56,.035,'c98a4a');rod(1.7,.5,.56,17.6,.5,.56,.035,'c98a4a')
 for(const x of GX){const r=topR(x),y0=.92,y1=r-.28,yc=(y0+y1)/2,ry=(y1-y0)/2;if(ry<.2)continue;for(const k of [-.55,0,.55])for(let i=0;i<8;i++){const a=mix(-1.3,1.5,i/8),b=mix(-1.3,1.5,(i+1)/8),w=sqrt(1-k*k*.8),R=ry*1.03;rod(x+k*1.05,yc+sin(a)*R*w,cos(a)*r*.62*w-.35,x+k*1.05,yc+sin(b)*R*w,cos(b)*r*.62*w-.35,.035,'b5763f')}
  box(x,y0-.16,-.2,.24,.14,.24,'c4553a');rod(x,.1,-.2,x,y0-.1,-.2,.08,'c9d6c4')}
 // The long ladder to the look-out
 for(const s of [-.13,.13])rod(7.8+s,.1,.36,7.8+s,3.5,.36,.05,brass);for(let i=0;i<13;i++)box(7.8,.3+i*.26,.36,.26,.04,.04,brass)
 // Below the walkway the skin is dark: the bilge
 for(let i=2;i<36;i++){const u=(i+.5)*.51,r=hullR(u/20.4)-.1;for(let k=0;k<9;k++){const a0=mix(PI-.05,4.95,k/9),a1=mix(PI-.05,4.95,(k+1)/9),a=(a0+a1)/2;box(u,sin(a)*r,cos(a)*r,.52,r*(a1-a0)+.03,.08,i%8===3?'5a4038':k%3===1?'6b4d40':'7a5a4a',B,0,-a)}}
 // Rooms: floor, back wall, panelling, side walls, a pale front edge like a dolls' house
 for(const [n,a,b,y,h,wallC,low,ground,zb] of ROOMS){const w=b-a,m=(a+b)/2,zc=(zb+.58)/2,d=.58-zb;box(m,y-.05,zc,w,.1,d,ground);box(m,y+h/2,zb-.04,w,h,.08,wallC);box(m,y+h*.17,zb+.02,w,h*.34,.05,low);box(m,y+h*.35,zb+.04,w,.035,.06,n.startsWith('Cabin')||n==='Ballroom'||n==='Dining room'?brass:'f3e4c4');box(m,y-.05,.6,w,.13,.05,'f3e4c4');box(m,y-.14,.6,w,.05,.05,'b23a78')
  for(const x of [a,b]){box(x,y+h/2,zc-.12,.06,h,d-.24,'d8bf9a');box(x,y+h/2,.56,.09,h,.07,'f3e4c4')}}
 const F2=-1.3,F1=-2.74,F0=-4.12
 // Bow: the line winch and the round window
 box(2.5,F2+.2,-.3,.8,.12,.7,steel);for(const s of [-1,1])box(2.5+s*.36,F2+.42,-.3,.06,.56,.6,ink);for(let i=0;i<4;i++)box(2.5,F2+.45,-.3,.62,.42,.42,'e6d3b0',B,0,i*PI/8);box(3.9,F2+.3,-.7,.7,.6,.4,'c93b28');box(3.9,F2+.62,-.7,.74,.06,.44,ink);for(let i=0;i<3;i++)ring(3.2+i*.3,F2+.05,.2,.12,8,.05,.07,'f3e4c4');box(3.3,F2+.95,-.94,.05,.5,.05,brass);denPaneAt(2.9,F2+.86,-.96,.4,.36)
 // Reading room: shelves full of books, two armchairs, a globe
 for(let j=0;j<3;j++){box(4.95,F2+.14+j*.34,-1.12,.86,.05,.22,wood);for(let i=0;i<9;i++)box(4.6+i*.088,F2+.28+j*.34,-1.1,.075,.2+.05*(i*7%3),.16,['c4553a','338988','e8a93c','f3e4c4','594969','c93b28'][(i*5+j*3)%6])}
 box(4.52,F2+.55,-1.12,.05,1.1,.24,wood);box(5.4,F2+.55,-1.12,.05,1.1,.24,wood);denPaneAt(6.2,F2+.78,-1.18,.7,.44)
 for(const x of [5.6,6.55]){box(x,F2+.17,-.42,.42,.16,.42,'c4553a');box(x,F2+.36,-.64,.46,.5,.1,'ad4431');for(const s of [-1,1])box(x+s*.22,F2+.27,-.42,.07,.24,.44,'ad4431')}box(6.08,F2+.16,-.45,.24,.32,.24,wood);box(6.08,F2+.34,-.45,.32,.04,.32,brass);box(4.75,F2+.2,.1,.05,.4,.05,brass);box(4.75,F2+.5,.1,.26,.26,.26,'4a8f9c');box(4.75,F2+.52,.1,.28,.08,.2,'91a359');box(5.9,F2+.012,-.2,1.7,.02,1,'dfa33e');box(5.9,F2+.016,-.2,1.5,.02,.8,'8a2a5e')
 // Ballroom: pillars, mirrors, curtains, piano, bar, a chequer of two woods for dancing
 for(let i=0;i<4;i++){const x=7.5+i*1.4;box(x,F2+.65,-1.16,.1,1.3,.08,brass)}for(let i=0;i<3;i++){const x=8.2+i*1.4;denPaneAt(x,F2+.76,-1.18,.62,.5);for(const s of [-1,1])box(x+s*.42,F2+.74,-1.12,.13,.78,.07,'dc5225')}
 for(let i=0;i<9;i++)for(let j=0;j<4;j++)if((i+j)%2)box(8.45+i*.32,F2+.006,-.62+j*.32,.32,.014,.32,'e8a24a')
 frame(7.62,F2,-.4);box(0,.36,-.05,.86,.12,.6,ink);box(-.1,.44,-.1,.66,.05,.46,'2c2030');box(.02,.36,.3,.8,.06,.16,ivory);for(let i=0;i<8;i++)box(-.33+i*.1,.4,.27,.04,.03,.1,ink);for(const [x,z] of [[-.36,.2],[.36,.2],[0,-.3]])box(x,.15,z,.07,.3,.07,ink);box(-.05,.66,-.2,.8,.04,.5,ink,B,0,-.5);pop()
 box(11.62,F2+.24,-.35,.9,.48,.28,'7b4041');box(11.62,F2+.5,-.35,.98,.06,.36,brass);for(let j=0;j<2;j++){box(11.62,F2+.66+j*.28,-1.14,.86,.04,.16,wood);for(let i=0;i<7;i++)box(11.3+i*.11,F2+.76+j*.28,-1.12,.06,.14+.04*(i%3),.06,['5fae9e','e8a24a','c4553a','b4d9e5'][(i+j)%4])}
 // Winter garden: glass wall, beds, a palm, a bench
 for(let i=0;i<4;i++)denPaneAt(12.55+i*.57,F2+.8,-1.12,.42,.72);for(const [x,w] of [[12.7,.7],[14.1,.8]]){box(x,F2+.12,-.86,w,.24,.36,'d97a50');box(x,F2+.25,-.86,w-.08,.04,.28,'504237')}
 for(let i=0;i<22;i++){const x=(i%2?12.4:13.75)+seed(i+5)*.68;box(x,F2+.36+seed(i+9)*.24,-.98+seed(i+3)*.26,.13+seed(i)*.1,.16+seed(i+2)*.14,.14,['669e4c','4f8842','86a867','35704e'][i%4]);if(i%3===0)box(x,F2+.56+seed(i+9)*.2,-.84,.08,.08,.08,['f0a5c4','ffc357','fff6dc'][i%9/3|0])}
 rod(13.35,F2,-.7,13.42,F2+.8,-.7,.09,'8a6248');for(let i=0;i<8;i++){const a=i/8*tau;rod(13.42,F2+.8,-.7,13.42+cos(a)*.42,F2+.86-.12*(i%2),-.7+sin(a)*.34,.09,i%2?'669e4c':'9cc25e')}box(14.05,F2+.2,-.1,.7,.05,.24,wood);for(const s of [-1,1])box(14.05+s*.28,F2+.09,-.1,.06,.18,.22,ink)
 // Steering gear: frames, gauges and pipes. The wheels themselves turn.
 box(16.3,F2+.08,-.45,1.4,.16,.6,ink);for(const x of [15.75,16.85])box(x,F2+.42,-.62,.1,.7,.16,'c93b28');box(15.1,F2+.6,-.86,.66,.76,.16,ink);for(let i=0;i<4;i++)box(14.95+i%2*.3,F2+.42+floor(i/2)*.34,-.76,.22,.22,.04,'fff1cd');for(let i=0;i<3;i++)rod(14.7,F2+1.05+i*.09,-.9,17,F2+1.05+i*.09,-.9,.06,['e8a93c','c4553a','7995b0'][i])
 // Mail hold: shelves and sacks
 for(const y of [.36,.74])box(5.35,F1+y,-.8,1.5,.05,.34,wood);for(const x of [4.62,5.35,6.1])box(x,F1+.55,-.8,.05,1.1,.3,wood)
 // Four cabins: a berth, a basin, a picture, a round window
 for(let i=0;i<4;i++){const x=6.6+i*1.1,c=['c4553a','35747f','8a2a5e','6f8a52'][i];box(x+.66,F1+.14,-.6,.74,.28,.56,wood);box(x+.66,F1+.31,-.6,.72,.08,.54,cloth);box(x+.92,F1+.39,-.6,.18,.08,.4,'ffffff');box(x+.2,F1+.24,-.8,.26,.48,.24,wood);box(x+.2,F1+.5,-.8,.3,.05,.28,ivory);denPaneAt(x+.62,F1+.9,-.96,.34,.32);box(x+.2,F1+.86,-.93,.22,.3,.04,brass);box(x+.2,F1+.86,-.9,.16,.24,.03,c);box(x+.5,F1+.012,-.1,.7,.02,.5,c)}
 // Laundry: drum, tub, ironing board
 box(11.5,F1+.34,-.7,.66,.68,.44,ivory);box(11.5,F1+.34,-.46,.44,.44,.04,ink);box(12.15,F1+.2,-.7,.4,.4,.4,'5395cd');box(12.95,F1+.32,-.35,.62,.05,.24,cloth);for(const s of [-1,1])rod(12.95+s*.2,F1,-.35,12.95-s*.14,F1+.3,-.35,.04,steel);rod(11.06,F1+1.18,-.2,13.34,F1+1.18,-.2,.025,'f3e4c4')
 // Wheelhouse: slanted glass, desk, binnacle. The wheel turns.
 for(let i=0;i<3;i++)denPaneAt(3.62+i*.58,F0+.7,-.68,.44,.5);box(3.24,F0+.62,-.1,.08,.8,1.2,'9ef7e1',denPane);box(3.45,F0+.2,-.25,.3,.4,.7,wood);box(3.45,F0+.42,-.25,.34,.05,.74,brass);box(4.95,F0+.26,-.35,.18,.52,.18,brass);box(4.95,F0+.56,-.35,.28,.2,.1,ink)
 // Radio room: the set, a desk, the chart of the route on the wall
 box(5.62,F0+.22,-.42,.66,.06,.4,wood);for(const s of [-1,1])box(5.62+s*.28,F0+.1,-.42,.06,.2,.34,wood);box(5.6,F0+.44,-.52,.56,.38,.18,ink);box(6.5,F0+.66,-.66,.72,.5,.04,wood);box(6.5,F0+.66,-.63,.64,.42,.03,'f0dcb4');box(6.36,F0+.7,-.61,.2,.16,.02,'91a359');box(6.66,F0+.6,-.61,.18,.12,.02,'91a359');box(6.5,F0+.66,-.61,.05,.4,.02,'5fa9a7')
 // Dining room: wide windows, four tables with white cloths
 for(let i=0;i<6;i++)denPaneAt(7.45+i*.82,F0+.68,-.68,.62,.52);for(let i=0;i<4;i++){const x=7.75+i*1.18;box(x,F0+.14,-.2,.1,.28,.1,ink);box(x,F0+.29,-.2,.5,.05,.44,'ffffff');box(x,F0+.22,-.2,.44,.12,.38,cloth);for(const s of [-1,1]){box(x+s*.42,F0+.15,-.2,.2,.05,.24,wood);box(x+s*.5,F0+.3,-.2,.05,.3,.24,wood);box(x+s*.15,F0+.33,-.14,.13,.02,.13,'d3e1e0');box(x+s*.15,F0+.35,-.14,.07,.03,.07,['e8a24a','c4553a','91a359','fdd4a9'][i])}}
 // Galley: stove, copper pots, tiles, a loaf
 box(12.5,F0+.22,-.46,.74,.44,.4,ink);box(12.5,F0+.45,-.46,.78,.05,.44,steel);box(12.5,F0+.66,-.67,1,.05,.1,wood);for(let i=0;i<4;i++)box(12.14+i*.24,F0+.6,-.64,.15,.12+.03*(i%2),.06,'d97a50');box(13.5,F0+.2,-.4,.8,.4,.36,'86bfc0');box(13.5,F0+.42,-.4,.86,.05,.42,'e8b98a');box(13.3,F0+.49,-.4,.26,.12,.16,'c98a4a');box(13.72,F0+.49,-.36,.14,.12,.14,'c4553a');box(13.6,F0+.8,-.66,.74,.05,.12,wood);for(let i=0;i<5;i++)box(13.32+i*.15,F0+.88,-.64,.1,.12,.08,['f3e4c4','338988','e8a93c'][i%3])
 // Luggage
 for(let i=0;i<9;i++)box(14.42+i%3*.38,F0+.12+floor(i/3)*.24,-.48,.34,.21,.34,['b5673f','35747f','8a2a5e','dfa33e','6e3632'][(i*3)%5]);box(15.3,F0+.5,.1,.06,1,.06,brass)
 for(const m of [denFix,denOut,denPane]){m.base=m.count;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}
}
// ---- Who is on board, and what everyone does at this hour
let aloft=true,denAt={x:0,y:0,z:0,heading:0,pitch:0,roll:0},cast=[],hornAt=-99
const pace=(a,b,v,o,rest=3)=>{const l=abs(b-a)/v,T2=2*(l+rest),q=mod(S.t+o,T2),go=q<l?q/l:q<l+rest?1:q<2*l+rest?1-(q-l-rest)/l:0;return {x:mix(a,b,go),walk:!C.reduced&&(q<l||q>=l+rest&&q<2*l+rest),yaw:q<l?-PI/2:q<l+rest?0:q<2*l+rest?PI/2:0}}
function onBoard(){
 const a=S.units[8],h=mod(S.time/3600,24),here=S.air===8&&!aloft,empty=here&&a.state==='Moored'&&a.age>24&&a.age<33,t=C.reduced?0:S.t,rough=S.rough||S.w[4]>32,late=h>23||h<6.2,meal=h>6.8&&h<9.6||h>11.8&&h<14||h>18&&h<21.6,dance=(h>19.5||h<.8)&&!rough,out=[],F2=-1.3,F1=-2.74,F0=-4.12
 const p=(name,job,x,y,z,yaw,o)=>out.push(Object.assign({name,job,x,y,z,yaw,i:out.length,k:.6,skin:['edaf78','d59661','915730','f2c9a4'][out.length%4],hair:['26313b','745951','b5763f','372c38','d8bf9a'][out.length*3%5],top:'338988',legs:'26313b'},o))
 const crew='26396b',lines=here&&a.state==='Capture'
 p('Ida Holm',lines?'Captain. Bringing the nose to the mast.':here&&a.state==='Moored'?'Captain. Holding her steady at the mast.':rough?'Captain. Riding out the wind.':'Captain. Steering for '+(here&&a.state==='Outbound'||aloft&&a.eta>14?cities[a.route]:'Up Ship')+'.',4.42,F0,-.12,PI/2,{top:crew,cap:'fff6dc',arms:1})
 p('Tomas Reyes','Radio. '+(S.shut||closed()?'Hears that the airspace is closed.':'Listening to the tower.'),5.72,F0+.02,-.1,PI,{top:'c98a4a',sit:true,phones:true})
 const w=pace(7.3,11.6,.55,0,4);p('Nils Aune',meal?'Waiter. Bringing the next plate.':'Waiter. Laying the tables.',w.x,F0,.28,w.yaw,{top:'fff6dc',legs:'111325',walk:w.walk,tray:true})
 p('Bea Okafor','Cook. '+(h<10?'Baking the morning bread.':h<15?'Making lunch.':h<22?'Making dinner.':'Soup for the night crew.'),12.62,F0,-.06,PI,{top:'ffffff',legs:'425979',tall:true,arms:1,stir:true})
 p('Leo Brandt','Mail. Sorting letters for '+cities[a.route]+'.',...(q=>[q.x,F1,-.22,q.walk?q.yaw:PI])(pace(4.9,6.1,.4,7,5)),{top:'c4553a',cap:'c4553a',arms:1,letter:true,walk:pace(4.9,6.1,.4,7,5).walk})
 p('Rosa Pinto','Laundry. '+(late?'Folding the last sheets.':'Ironing the table cloths.'),12.95,F1,-.02,PI,{top:'5fae9e',dress:true,arms:1})
 p('Jonas Lie',lines?'Line crew. The lines are out!':'Line crew. Coiling the landing lines.',3.2,F2,.05,lines?PI/2:-.5+.3*sin(t*.6),{top:'c93b28',cap:'ffb52e',arms:lines?2:1})
 p('Hanna Berg','Engineer. '+(S.w[4]>26?'Working hard to hold the rudder.':'Oiling the steering gear.'),15.55,F2,-.05,PI*.85,{top:'425979',cap:'c93b28',arms:1})
 const g=pace(12.5,14.3,.3,3,7);p('Priya Nair','Gardener. Watering the winter garden.',g.x,F2,-.42,g.walk?g.yaw:PI,{top:'9cc25e',dress:true,arms:1,can:true,walk:g.walk})
 const c1=pace(2,17,.5,0,2),c2=pace(16.8,8.6,.42,20,3);p('Sam Adeyemi','Rigger. Walking the length of the ship.',c1.x,.1,.18,c1.yaw,{top:'ffb52e',cap:'c93b28',walk:c1.walk,lamp:true})
 const up=pace(0,1,.055,4,9);p('Mika Salo','Rigger. Climbing up to the look-out.',7.8,mix(.1,3.02,up.x),.5,PI,{top:'eb602b',cap:'fff6dc',arms:2,walk:up.walk})
 p('Yusuf Demir','Rigger. Feeling every gas cell for leaks.',c2.x,.1,.05,c2.walk?c2.yaw:PI,{top:'338988',cap:'ffb52e',walk:c2.walk,arms:c2.walk?0:2})
 p('Ines Castel',h>19||h<5.5?'Look-out. Counting stars.':S.w[2]>.4?'Look-out. Sees nothing but cloud.':'Look-out. Watching for birds and mail planes.',8.12,3.48,-.02,PI/2,{top:'594969',cap:'f3e4c4',scope:true})
 p('Vera Moss',dance?'Playing for the dancers.':'Practising a slow waltz.',7.66,F2,.28,PI,{top:'111325',sit:true,arms:1,key:true})
 p('Otto Wirth','Bar. '+(dance?'Three lemonades, coming up.':'Polishing glasses.'),11.62,F2,-.66,0,{top:'ffffff',arms:1})
 if(empty)return out
 // Passengers go where the hour takes them
 const tops=['d4679a','7cc3ef','e8a24a','9cc25e','f3e4c4','c4553a','a2769a','5fa9a7'],guest=(job,x,y,z,yaw,o={})=>p('Passenger',job,x,y,z,yaw,Object.assign({top:tops[(out.length*5)%8],dress:out.length%2===0,legs:'463445'},o))
 if(dance)for(let i=0;i<3;i++){const s=t*.9+i*2.1,x=9+i*.95+.16*sin(t*.33+i),z=-.12-.3*(i%2);for(const k of [0,PI])guest('Dancing.',x+.15*sin(s+k),F2+(C.reduced?0:.03*abs(sin(t*3+i))),z+.15*cos(s+k),PI-(s+k),{arms:1,dress:!k})}
 else if(!late){guest('Looking for the coast.',9.6,F2,-.8,PI);guest('Learning the steps before tonight.',10.3,F2,-.1,sin(t*.4)*2)}
 if(!late){guest('Reading a thick novel.',5.6,F2+.03,-.32,0,{sit:true,book:true});if(!meal)guest('Asleep over the newspaper.',6.55,F2+.03,-.32,0,{sit:true,book:true});guest('Smelling the roses.',14.05,F2+.05,.02,0,{sit:true})}
 for(let i=0;i<8;i++){if(late||!meal&&i%3)continue;const T2=floor(i/2),s=i%2?1:-1,x=7.75+T2*1.18;guest(rough?'Holding on to the soup.':meal?(h<10?'Having breakfast.':h<15?'Having lunch.':'Having dinner.'):'Writing a postcard.',x+s*.42,F0-.02,-.2,s>0?PI/2:-PI/2,{sit:true,arms:mod(t+i*1.7,6)<2?1:0,k:.56})}
 for(let i=0;i<4;i++){const x=6.6+i*1.1,sleeping=h>22.4+i*.35||h<6+i*.4;if(sleeping)guest('Sleeping.',x+.62,F1+.36,-.6,0,{lie:true});else if((i+floor(h/2))%4===0)guest('Unpacking.',x+.42,F1,-.1,PI,{arms:1});else if((i+floor(h/2))%4===1)guest('Watching the clouds go by.',x+.62,F1,-.3,PI)}
 return out}
const roomLight=(k,h)=>{const n=ROOMS[k][0],i=n.startsWith('Cabin')?+n[6]-1:-1;return i>=0?(h>22.4+i*.35||h<6+i*.4?.16:h>17||h<8?1:.35):n==='Ballroom'?(h>1.5&&h<6?.3:1):n==='Dining room'?(h>23||h<5.5?.35:1):.95}
function folk(p){
 const w=p.walk?sin(S.t*8+p.i)*.14:0;frame(p.x,p.y,p.z,p.yaw,p.k)
 if(p.lie){box(.42,.2,0,.27,.24,.27,p.skin);box(.55,.22,0,.12,.26,.3,p.hair);box(-.12,.18+(C.reduced?0:.012*sin(S.t*1.4+p.i)),0,.86,.24,.6,p.top);pop();return}
 for(const s of [-1,1]){if(p.sit){box(s*.086,.33,.18,.13,.13,.42,p.legs);box(s*.086,.15,.36,.12,.3,.12,p.legs)}else box(s*.086,.181,s*w,.12,.362,.14,p.legs);if(p.arms)rod(s*.2,.62,.04,s*.17,p.arms>1?1.14:.62+(p.key&&!C.reduced?.05*sin(S.t*7+s*2):0),.36,.12,p.top);else box(s*.202,.49,s*w*.5,.098,.32,.13,p.top)}
 if(p.dress&&!p.sit)box(0,.28,0,.42,.26,.36,p.top);box(0,.51,0,.327,.39,.24,p.top);box(0,.827,.01,.26,.27,.25,p.skin);for(const s of [-1,1])box(s*.062,.84,.14,.04,.05,.02,'111325')
 if(p.tall)box(0,1.08,0,.28,.3,.27,'ffffff');else if(p.cap){box(0,.975,0,.31,.1,.3,p.cap);box(0,.94,.17,.28,.04,.1,ink)}else{box(0,.98,-.01,.31,.12,.3,p.hair);box(0,.86,-.13,.3,p.dress?.36:.2,.07,p.hair)}
 if(p.phones){box(0,1.05,0,.36,.05,.08,ink);for(const s of [-1,1])box(s*.16,.84,0,.07,.16,.14,'c93b28')}
 if(p.tray){box(0,.68,.38,.5,.04,.32,brass);box(-.1,.74,.38,.12,.08,.12,ivory);box(.12,.76,.38,.1,.12,.1,'c4553a')}
 if(p.book){box(0,.62,.34,.36,.05,.24,'fff6dc');box(0,.59,.34,.4,.03,.28,'8a2a5e')}
 if(p.letter)box(0,.66,.4,.24,.16,.03,'fff6dc');if(p.can){box(.1,.6,.46,.2,.18,.2,'7995b0');rod(.1,.62,.5,.1,.5,.78,.05,'7995b0');if(!C.reduced)for(let i=0;i<3;i++)box(.1+.05*(i-1),.42-mod(S.t*1.6+i*.3,.4),.8,.03,.07,.03,'7ac3ef')}
 if(p.lamp){box(.3,.44,.12,.12,.18,.12,'fff0c0',denLit);box(.3,.56,.12,.16,.04,.16,ink)}
 pop()}
// Where Aurora really is. While she is away she sails above the clouds.
const farOff=()=>{const u=S.units[8];return S.air!==8||u.state==='Away'||u.state==='Outbound'&&u.age>15||u.state==='Inbound'&&u.far>62}
function aboard(dt){
 const u=S.units[8],on=camID===4;den.visible=on;for(const m of [buildings,trans])m.visible=!(on&&aloft);if(!on)return
 const t=C.reduced?0:S.t,wild=clamp((S.w[4]-14)/26)+(S.rough?.35:0),h=mod(S.time/3600,24)
 if(aloft)Object.assign(denAt,{x:0,y:0,z:0,heading:.02*sin(t*.11),pitch:(.006+.022*wild)*sin(t*(.4+.3*wild)),roll:.02*wild*sin(t*.7)});else Object.assign(denAt,{x:u.x,y:u.y,z:u.z,heading:u.heading,pitch:u.pitch,roll:u.bank||0})
 den.position.set(denAt.x,denAt.y+(aloft?.18*sin(t*.31):0),denAt.z);den.rotation.set(denAt.roll,-denAt.heading,denAt.pitch,'YXZ');den.scale.setScalar(sx[8]);den.updateMatrixWorld()
 const swing=C.reduced?0:(.03+.34*wild)*sin(t*1.7)
 // Light: the sky comes in from the open side, lamps make pools in every room
 const L=denU,dim=1-.34*gloom,flick=S.flash>.1&&!C.reduced?S.flash*.35:0;L.uBreath.value=C.reduced?0:t*1.15%6.2832;L.uIn.value.set(mix(.20,.86,day)*dim+dusk*.05+gold*.10+flick,mix(.22,.86,day)*dim+flick,mix(.38,.90,day)*dim-gold*.10+flick);L.uGlowIn.value=mix(1.06,.36,day*dim)*(live(18)?.3:1)
 HANG.forEach(([x,y,r,k],i)=>L.uBulb.value[i].set(x+swing*.4,y,r,roomLight(k,h)))
 const hz=AIR.uHaze.value;panes.color.setRGB(min(1,hz.x*mix(1.5,1,day)),min(1,hz.y*mix(1.5,1,day)),min(1,hz.z*mix(1.5,1,day)),T.LinearSRGBColorSpace)
 GX.forEach((x,i)=>{const r=topR(x),y0=.92,y1=r-.28,b=1+(C.reduced?0:.022*sin(t*.8-i*.7));mat.compose(pos.set(x,(y0+y1)/2,-.35),q.identity(),scale.set(1.16*b,(y1-y0)/2*b,r*.62*b));bags.setMatrixAt(i,mat)});bags.instanceMatrix.needsUpdate=true
 const keep=B;for(const m of denMoves)m.count=0;B=denMov
 const lampOf=(x,y,c='fff0c0',s=1)=>{rod(x,y+.34*s,-.3,x+swing*.4,y,-.3,.025,brass);box(x+swing*.4,y,-.3,.2*s,.1*s,.2*s,brass);box(x+swing*.4,y-.09*s,-.3,.14*s,.1*s,.14*s,c,denLit)}
 HANG.forEach(([x,y,,k],i)=>{const on=roomLight(k,h)>.3;if(k===2){const X=x+swing*.5;rod(x,y+.24,-.35,X,y+.02,-.35,.03,brass);box(X,y,-.35,.7,.05,.1,brass);box(X,y,-.35,.1,.05,.5,brass);for(const s of [-1,-.5,.5,1])box(X+s*.32,y+.08,-.35,.07,.12,.07,on?'ffe2a0':'b39a82',denLit)}else if(k!==13&&k!==14)lampOf(x,y+.05,on?'fff0c0':'8c8d8a',k>4&&k<11?.8:1)})
 for(let i=0;i<4;i++){const x=7.75+i*1.18;box(x,-3.76,-.24,.03,.1,.03,brass);box(x,-3.68,-.24,.11,.09,.11,roomLight(13,h)>.4?'ffd27a':'c4a684',denLit)}for(const x of [8.1,9.5,10.9])lampOf(x,-3.2,'ffe2a0',.6);lampOf(13.6,-3.22,'fff0c0',.7)
 // The steering wheel, the rudder gear, dials, drums, washing, pots
 const steer=C.reduced?0:turn(0,S.wind-S.angle)*2.4+.5*sin(t*.5)*(1+wild);frame(4,-3.62,-.06,0,1,0,steer);for(let i=0;i<8;i++){const a=i*PI/4;rod(0,0,0,cos(a)*.4,sin(a)*.4,0,.035,'c98a4a');rod(cos(a)*.31,sin(a)*.31,0,cos(a+PI/4)*.31,sin(a+PI/4)*.31,0,.06,wood)}box(0,0,0,.12,.12,.1,brass);pop();box(4,-3.92,-.1,.12,.4,.12,brass)
 for(const [x,y,r,n,s,c] of [[16,-.72,.42,10,1,'e8a93c'],[16.66,-.88,.27,7,-1.5,'9aa4ac'],[15.1,-.38,0,0,0,'']]){if(!r)continue;frame(x,y,-.3,0,1,0,steer*s);box(0,0,0,r*1.5,r*1.5,.12,c);box(0,0,0,r*1.5,r*1.5,.12,c,B,0,0,PI/4);for(let i=0;i<n;i++){const a=i/n*tau;box(cos(a)*r,sin(a)*r,0,.13,.13,.12,c,B,0,0,a)}box(0,0,.05,r*.5,r*.5,.08,ink);pop()}
 for(let i=0;i<4;i++){const a=(C.reduced?.4:.6+.5*sin(t*(.7+i*.2)+i))+i;box(14.95+i%2*.3+cos(a)*.04,-.88+floor(i/2)*.34+sin(a)*.04,-.73,.09,.025,.02,'c93b28',B,0,0,a)}
 frame(11.5,-2.4,-.42,0,1,0,C.reduced?0:t*2.2);box(0,0,0,.34,.34,.03,'5395cd');box(.06,.08,.02,.14,.1,.03,'f0a5c4');box(-.08,-.06,.02,.12,.12,.03,cloth);pop()
 for(let i=0;i<6;i++){const f=C.reduced?0:.06*sin(t*1.2+i)+swing*.5;box(11.3+i*.36+f*.3,-1.74,-.2,.26,.34+.08*(i%2),.03,['fff6dc','f0a5c4','7ac3ef','fff6dc','e8a24a','9cc25e'][i],B,0,0,f)}
 for(let i=0;i<2;i++){box(12.34+i*.32,-3.6,-.46,.22,.16,.22,i?'c9d6c4':'d97a50');box(12.34+i*.32,-3.94,-.25,.18,.08,.02,'ff9942',denLit);if(!C.reduced)for(let k=0;k<3;k++){const q=mod(t*.5+k/3+i*.4,1);box(12.34+i*.32+.05*sin(q*7+i),-3.48+q*.36,-.46,.12*(1-q*.6),.08,.1,'fff6dc')}}
 // Radio lamps, and a small ship that moves along the chart
 for(let i=0;i<4;i++)box(5.42+i*.12,-3.6,-.41,.06,.06,.02,(C.reduced||sin(t*(2+i)+i*2)>0)?['7bffb3','ffb52e','ff6a3c','7bffb3'][i]:'39434d',denLit);const way=aloft?clamp(1-u.eta/60):.98;box(mix(6.26,6.74,way),-3.46+.05*sin(way*6),-.59,.07,.05,.02,'b23a78');for(let i=0;i<5;i++)box(mix(6.26,6.74,i/4),-3.46+.05*sin(i*1.5),-.6,.03,.02,.02,'c93b28')
 // The parcels she really carries
 const n=S.air===8&&u.state==='Moored'&&u.age>24&&u.age<40?4:clamp(6+floor(u.load/4),6,18);for(let i=0;i<n;i++)box(4.82+i%6*.25,-2.27+floor(i/6)*.38-(i>11?.76:0),-.76+(i>11?.1:0),.2,.17,.22,['eb602b','338988','ffb52e','c93b28','597891','f3e4c4'][(i*5)%6])
 // Look-out telescope
 frame(7.62,3.98,-.02,0,1,0,2.5+(C.reduced?0:.12*sin(t*.3)));box(.18,0,0,.5,.09,.09,brass);box(.44,0,0,.12,.13,.13,ink);pop();rod(7.62,3.48,-.02,7.62,3.96,-.02,.05,ink)
 // Lines that fly out of the bow
 if(S.air===8&&u.state==='Capture')rod(2.6,-.9,.2,2.2,-1.25,.62,.05,'fff6dc')
 for(const p of cast=onBoard())folk(p)
 B=keep;for(const m of denMoves){m.visible=m.count>0;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}
}
// The camera hangs beside the open hull. It can lean, slide and come close.
const den0={x:9.35,y:-.42,a:0,e:.09},seat={...den0}
function denView(){
 if(seatOn!==null){const p=cast[seatOn];if(p){seat.x=mix(seat.x,p.x,.08);seat.y=mix(seat.y,p.y+.45,.08)}else seatOn=null}
 const k=sx[8],D=22.4/(2*Math.tan(.33)*min(aspect,1.75)),c=cos(seat.e),ax=sin(seat.a)*c,ay=sin(seat.e),az2=cos(seat.a)*c
 tmp.set(seat.x,seat.y,.2).applyMatrix4(den.matrixWorld);look.copy(tmp);eye.set(seat.x+ax*D/k,seat.y+ay*D/k,.2+az2*D/k).applyMatrix4(den.matrixWorld);return .66*180/PI}
// The passage between the two places. up: the ship rises, so the cloud comes down past the window.
let way=null
function pass(go,up){if(C.reduced||leap&&!way&&performance.now()<4000){go();return}if(way&&!way.done)way.go();way={at:performance.now(),go,up,done:false}}
function travel(now){
 const w=lens.wipe.value;if(!way){w.set(0,-1,0);return}
 const p=(now-way.at)/2500;if(p>=.5&&!way.done){way.done=true;way.go()}
 if(p>=1){way=null;w.set(0,-1,0);return}
 const a=ease(p*2),b=ease(p*2-1);if(way.up>0)w.set(mix(1.35,-.6,a),p<.5?1.9:mix(1.5,-.45,b),-p*1.5);else w.set(p<.5?-.9:mix(-.5,1.45,b),mix(-.35,1.6,a),p*1.5)}

// Field recorder · local synthesis, radio phrase grammar and adaptive score
  // Master, ships, machines, weather, city, animals, people, radio, announcements, music, clicks
  const base = [0.67, 0.65, 0.65, 0.62, 0.55, 0.45, 0.48, 0.68, 0.5, 0.34, 0.45],
    group = ["vol", "ships", "machines", "weather", "city", "city", "city", "speech", "speech", "music", "machines"];
  let sound = null,
    enabled = false,
    spoken = 0;
  function initAudio() {
    let ctx = new AudioContext({ latencyHint: "interactive" }),
      gain = (v, out) => {
        let n = ctx.createGain();
        n.gain.value = v;
        if (out) n.connect(out);
        return n;
      };
    let master = gain(0),
      lim = ctx.createDynamicsCompressor(),
      meter = ctx.createAnalyser();
    meter.fftSize = 512;
    lim.threshold.value = -12;
    lim.knee.value = 8;
    lim.ratio.value = 12;
    lim.attack.value = 0.004;
    lim.release.value = 0.17;
    let sat = ctx.createWaveShaper();
    sat.curve = Float32Array.from({ length: 2049 }, (_, i) => 0.91 * Math.tanh((i - 1024) / 800));
    master.connect(lim).connect(sat).connect(meter).connect(LW.output(ctx));
    let bus = base.map((_, i) => (i ? gain(0, master) : master)),
      noise = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate);
    let nd = noise.getChannelData(0);
    for (let j = 0; j < nd.length; j++) nd[j] = 2 * Math.random() - 1;
    let ir = ctx.createBuffer(2, floor(ctx.sampleRate * 2.85), ctx.sampleRate);
    for (let j = 0; j < 2; j++) {
      let d = ir.getChannelData(j);
      for (let i = 0; i < d.length; i++) {
        let sec = i / ctx.sampleRate;
        d[i] = (Math.random() - 0.5) * Math.exp(-sec * 2.86) * min(1, sec * 54);
        if (abs(sec - 0.136 - 0.017 * j) < 0.0001 || abs(sec - 0.423 - 0.013 * j) < 0.0002) d[i] *= 9;
      }
    }
    let verb = ctx.createConvolver();
    verb.buffer = ir;
    let wet = gain(0.28, master);
    verb.connect(wet);
    let echo = ctx.createDelay(1);
    echo.delayTime.value = 0.382;
    echo.connect(gain(0.16, verb));
    for (let i = 1; i <= 10; i++) {
      bus[i].connect(gain([0, 0.27, 0.34, 0.16, 0.36, 0.31, 0.24, 0.015, 0.19, 0.48, 0.01][i], verb));
    }
    bus[1].connect(gain(0.26, echo));
    bus[4].connect(gain(0.21, echo));
    let sources = [],
      notes = 0,
      scoreAt = 0,
      phrase = 0,
      nextFoley = 0;
    function tone(freq, wave, out, at, stop, vol, pan = 0, attack = 0.01, ratio = 1) {
      if (notes > 62 || vol < 0.00001) return;
      let n = wave === "noise" ? ctx.createBufferSource() : ctx.createOscillator(),
        p = ctx.createStereoPanner(),
        a = gain(0, p);
      if (wave === "noise") {
        n.buffer = noise;
        n.loop = true;
        let f = ctx.createBiquadFilter();
        f.type = "bandpass";
        f.frequency.value = freq;
        f.Q.value = 0.84;
        n.connect(f).connect(a);
      } else {
        n.frequency.value = freq;
        n.type = wave;
        n.frequency.setValueAtTime(freq, at);
        n.frequency.exponentialRampToValueAtTime(freq * ratio, stop);
        n.connect(a);
      }
      p.pan.value = clamp(pan, -1, 1);
      p.connect(out);
      a.gain.setValueAtTime(0, at);
      a.gain.linearRampToValueAtTime(vol, at + min((stop - at) * 0.28, attack));
      a.gain.exponentialRampToValueAtTime(0.00001, stop);
      notes++;
      n.onended = () => {
        notes--;
        p.disconnect();
        n.disconnect();
      };
      n.start(at);
      n.stop(stop + 0.01);
    }
    function layer(type, busNo, hz, volume, loc, fn, wave = "sine", Q = 0.72) {
      let noisy = wave === "noise",
        n = noisy ? ctx.createBufferSource() : ctx.createOscillator(),
        f = ctx.createBiquadFilter(),
        a = gain(0),
        p = ctx.createStereoPanner(),
        delay = ctx.createDelay(0.5);
      if (noisy) {
        n.buffer = noise;
        n.loop = true;
        n.playbackRate.value = 0.88 + Math.random() * 0.22;
        f.type = "bandpass";
        f.Q.value = Q;
        f.frequency.value = hz;
      } else {
        n.type = wave;
        n.frequency.value = hz;
        f.type = "lowpass";
        f.frequency.value = 3500;
      }
      const spatial = ["ship", "rotor", "lift", "train", "rails", "wash"].includes(type);
      if (spatial) {
        p = ctx.createPanner();
        p.panningModel = "equalpower";
        p.distanceModel = "linear";
        p.refDistance = 1;
        p.maxDistance = 120;
        p.rolloffFactor = 0;
      }
      n.connect(f).connect(a).connect(delay).connect(p).connect(bus[busNo]);
      n.start(0);
      sources.push({ type, spatial, n, f, a, p, delay, hz, volume, loc, fn, noisy, last: null });
    }
    const fixed =
        (...a) =>
        () =>
          a,
      uPos = (i) => () => {
        let u = S.units[i];
        return [u.x, u.y, u.z];
      };
    for (let i of A) {
      let base = i === 0 ? 43 : i === 4 ? 31 : 57;
      for (let j = 0; j < 7; j++)
        layer(
          "ship",
          1,
          base * [1, 1.019, 2, 3.006, 5, 7, 9][j],
          [0.104, 0.046, 0.066, 0.042, 0.019, 0.012, 0.008][j],
          () => {
            let u = S.units[i];
            return [u.x + cos(u.heading) * 9, u.y - 2, u.z + sin(u.heading) * 9 + (j % 2 ? 2 : -2)];
          },
          (t) => {
            let u = S.units[i];
            return [
              i === S.air ? (0.21 + u.power * 0.96) * (0.91 + 0.09 * sin(t * 6 + j)) : 0,
              0.76 + u.power * 0.68 + 0.003 * sin(t * 3 + j),
            ];
          },
          j === 0 ? "triangle" : "sine",
        );
      layer(
        "fabric",
        1,
        169,
        0.24,
        uPos(i),
        (t) => [S.air === i ? 0.13 + S.units[i].power : 0, 0.8 + 0.08 * sin(t)],
        "noise",
      );
    }
    for (let i of D) {
      let count = i === 1 ? 6 : i === 5 ? 2 : 4;
      for (let j = 0; j < count; j++)
        layer(
          "rotor",
          1,
          (i === 1 ? 107 : i === 5 ? 116 : i === 6 ? 186 : 211) * (1 + j * 0.012) * (j % 3 === 2 ? 2 : 1),
          0.023,
          uPos(i),
          (t) => {
            let u = S.units[i];
            return [
              u.state === "Away" ? 0 : u.power * (0.74 + 0.25 * sin(j + t * 5)),
              0.52 + u.power + u.bank * (j % 2 ? 1 : -1) * 0.11 + 0.016 * sin(t * 3 + j) + u.tilt * 0.12,
            ];
          },
          "triangle",
        );
      layer(
        "wash",
        1,
        430,
        0.27,
        uPos(i),
        () => {
          let u = S.units[i];
          return [u.state === "Away" ? 0 : u.power, 0.6 + u.power];
        },
        "noise",
      );
    }
    layer(
      "lift",
      2,
      92,
      0.057,
      uPos(3),
      () => [abs(S.units[3].vy) * 0.52, 0.65 + abs(S.units[3].vy) * 0.34],
      "triangle",
    );
    layer(
      "rails",
      2,
      811,
      0.086,
      uPos(3),
      (t) => [abs(S.units[3].vy) * (0.38 + 0.22 * sin(t * 17)), 1],
      "noise",
      2.4,
    );
    layer(
      "belt",
      2,
      447,
      0.112,
      fixed(-12, 1, -2),
      (t) => [live(19) ? 0 : 0.48 + 0.28 * sin(t * 8) ** 8, 1 + 0.063 * sin(t * 4)],
      "noise",
      2.5,
    );
    layer("fans", 2, 76, 0.022, fixed(10, 1, -7), (t) => [1, 0.97 + 0.016 * sin(t * 0.6)], "triangle");
    layer(
      "winch",
      2,
      337,
      0.043,
      fixed(MX, 7, MZ),
      (t) => [S.air < 0 ? 0 : abs(S.yaw || 0) * 2 + 0.14, 0.74 + 0.093 * sin(t * 2)],
      "triangle",
    );
    layer(
      "wind",
      3,
      127,
      0.28,
      fixed(-5, 12, 2),
      (t) => [0.5 + S.w[4] * 0.021, 0.95 + 0.28 * sin(t * 0.24)],
      "noise",
    );
    layer(
      "gust",
      3,
      631,
      0.139,
      fixed(12, 6, -7),
      (t) => [S.w[4] * 0.015 * (0.72 + 0.3 * sin(t * 0.63)), 0.48 + 0.31 * sin(0.18 * t) + S.w[4] * 0.009],
      "noise",
      2.1,
    );
    for (let j of [-1, 1])
      layer(
        "rain",
        3,
        2640,
        0.094,
        fixed(j * 14, 2, 6),
        (t) => [S.w[1] * (0.93 + 0.12 * sin(0.4 * t + j)), 0.91 + 0.08 * j],
        "noise",
      );
    layer("roof", 3, 683, 0.23, fixed(-10, 5, 0), () => [S.w[1], 0.93], "noise");
    layer(
      "city",
      4,
      186,
      0.226,
      fixed(0, -12, -10),
      (t) => [0.93 - night * 0.49, 0.9 + 0.32 * sin(t * 0.13)],
      "noise",
    );
    layer(
      "train",
      4,
      304,
      0.16,
      () => { let q = city.trains.find((r) => r.on) || city.trains[0]; return [q.x, q.y, q.z]; },
      (t) => [city.trains.some((r) => r.on && !r.stopped) && roaming() ? 1.5 : 0, 0.81 + 0.12 * sin(t * 13)],
      "noise",
    );
    layer(
      "sonde",
      2,
      179,
      1,
      uPos(9),
      (t) => [abs(S.units[9].vy) * 0.017, 0.91 + 0.065 * sin(t * 13)],
      "triangle",
    );
    layer(
      "crawler",
      2,
      579,
      1,
      uPos(7),
      (t) => [S.units[7].state === "Inspecting" ? 0.018 * abs(sin(13 * t)) : 0, 0.95 + 0.18 * sin(t * 4)],
      "noise",
      3.6,
    );
    layer(
      "ferry",
      4,
      63,
      1,
      () => [mod(S.t * 3, 100) - 50, 8, -27],
      (t) => [C.extended && S.guests.some((g) => g.until > S.t) ? 0.018 : 0, 1 + 0.018 * sin(t * 0.36)],
      "triangle",
    );
    layer(
      "crowd",
      6,
      531,
      0.047,
      fixed(13, 1, 2),
      (t) => [0.69 + live(6) * 0.65 - night * 0.44, 1 + 0.2 * sin(t * 2)],
      "noise",
      2.4,
    );
    function listener() {
      let u = S.units[3];
      return [
        [15, 1, 4],
        [-9, 7, -7],
        [-4, 1, -1],
        [9, 2, -6],
        shipPoint(8, -4),
        [u.x, u.y + 1, 6],
        eye.toArray(),
      ][C.ear];
    }
    function cue(name, x = 0, y = 0, z = 0, v = 1, delay = 0) {
      if (!enabled || LW.paused) return;
      let [X, Y, Z] = listener(),
        dist = hypot(X - x, Y - y, Z - z),
        p = (x - X) / (dist + 1),
        at = ctx.currentTime + 0.015 + delay + dist / 236,
        g = v / (1 + dist * 0.053);
      let note = (f, d, k = 0.12, wave = "sine", offset = 0, r = 1, b = 2) =>
        tone(f, wave, bus[b], at + offset, at + offset + d, g * k, p, 0.008, r);
      if (name === "thunder") {
        note(87, 5.4, 1.7, "noise", 0, 1, 3);
        note(48, 3, 0.52, "sine", 0.17, 0.54, 3);
        note(374, 1, 0.5, "noise", 0, 1, 3);
        note(130, 3.9, 0.92, "noise", 0.76, 1, 3);
      }
      if (name === "lock" || name === "belt") {
        note(760, 0.17, 0.26, "noise");
        note(183, 0.25, 0.18, "triangle", 0.03, 0.64);
        note(130, 0.22, 0.14, "noise", 0.14);
      }
      if (name === "winch") {
        note(130, 1.55, 0.082, "triangle", 0, 2.6);
        note(1050, 0.8, 0.137, "noise");
      }
      if (name === "horn") {
        for (let [f, k] of [[73, 0.42], [110, 0.3], [147, 0.16], [220, 0.07]]) note(f, 3.4, k, "triangle", 0, 0.985, 1);
        note(300, 3.1, 0.12, "noise", 0.02, 1, 1);
      }
      if (name === "throw") {
        note(900, 0.5, 0.2, "noise");
        note(900, 0.5, 0.2, "noise", 0.9);
      }
      if (name === "cheer") for (let i = 0; i < 9; i++) note(420 + i * 90, 0.5, 0.05, "noise", i * 0.11, 1, 6);
      if (name === "bang") {
        note(70, 0.9, 0.5, "sine", 0, 0.5, 4);
        note(1500, 0.7, 0.14, "noise", 0.06, 1, 4);
      }
      if (name === "bell" || name === "clear") {
        note(659, 0.81, 0.14, "sine", 0, 1, 8);
        note(name === "bell" ? 493.88 : 987.77, 0.95, 0.11, "sine", 0.18, 1, 8);
      }
      if (name === "bird") {
        for (let i = 0; i < 3; i++)
          note(2200 + i * 195, 0.15, 0.05, "sine", i * 0.147, i === 1 ? 0.81 : 1.34, 5);
      }
      if (name === "coffee") note(3720, 0.86, 0.12, "noise", 0, 1, 6);
      if (name === "train") {
        note(311, 2, 0.056, "triangle", 0, 0.958, 4);
        note(392, 2.3, 0.05, "sine", 0, 0.96, 4);
      }
      if (name === "tap") note(1080, 0.08, 0.065, "sine", 0, 0.61, 10);
      if (name === "steps") {
        note(334, 0.13, 0.26, "noise", 0, 1, 6);
        note(226, 0.15, 0.2, "noise", 0.38, 1, 6);
      }
      if (name === "hinge") {
        note(251, 0.57, 0.052, "triangle", 0, 0.65);
        note(832, 0.57, 0.092, "noise", 0.08);
      }
      if (name === "rope") {
        note(116, 0.92, 0.051, "triangle", 0.04, 1.32);
        note(520, 0.38, 0.18, "noise", 0.15);
      }
      if (name === "chain") {
        for (let j = 0; j < 4; j++) {
          note(2450 - j * 135, 0.14, 0.038, "sine", j * 0.072);
          note(1293, 0.07, 0.087, "noise", j * 0.078);
        }
      }
      if (name === "lift") {
        note(880, 0.53, 0.067, "sine");
        note(873, 0.57, 0.048, "sine", 0.02);
        note(660, 0.42, 0.078, "sine", 0.27);
      }
      if (name === "drop") note(1400, 0.19, 0.06, "sine", 0, 1.52, 3);
    }
    function music(now) {
      if (!C.mix.music || now < scoreAt) return;
      let h = S.time / 3600;
      let movement = live(6)
        ? 10
        : C.season === 3
          ? 9
          : S.w[2] > 0.5
            ? 6
            : S.w[1] > 0.21
              ? 4
              : h < 5
                ? 11
                : h < 7
                  ? 0
                  : h < 10
                    ? 1
                    : h < 14
                      ? 2
                      : h < 17
                        ? 3
                        : h < 19
                          ? 5
                          : h < 21
                            ? 7
                            : 8;
      let motif = [
        [0, 7, 14, 16, 11, 7, 4, 2],
        [0, 4, 7, 14, 16, 19, 11, 7],
        [0, 12, 7, 4, 9, 11, 14, 7],
        [0, 7, 16, 14, 11, 7, 2, 4],
        [-3, 4, 12, 11, 7, 4, 0, -1],
        [0, 11, 14, 16, 19, 11, 7, 2],
        [0, 7, 14, 9, 4, 2, -1, 7],
        [-5, 2, 11, 14, 7, 4, 2, -1],
        [-3, 4, 9, 12, 4, 7, 11, 16],
        [12, 19, 26, 28, 23, 19, 14, 7],
        [0, 4, 7, 11, 14, 19, 16, 7],
        [0, 7, 14, 11, 7, 4, 2, -5],
      ][movement];
      let pace = [1.04, 0.78, 0.81, 1.24, 1.5, 1.02, 1.47, 1.33, 0.92, 1.4, 0.76, 1.86][movement],
        root = [0, -5, -3, -8][phrase % 4],
        hz = (k) => 196 * 2 ** ((root + k) / 12);
      for (let k of [-12, 0, 7, 11])
        for (let det of [1, 1.003])
          tone(
            hz(k) * det,
            "sine",
            bus[9],
            now + 0.04,
            now + pace * 12,
            0.038,
            det > 1 ? 0.43 : -0.43,
            pace * 2.3,
            0.997,
          );
      motif.forEach((n, i) => {
        let at = now + 0.12 + pace * i + (i % 2 ? 0.073 : 0);
        if ((i + phrase) % 5 === 3) return;
        for (let h of [1, 2, 3.008, 5.01])
          tone(
            hz(n) * h,
            "sine",
            bus[9],
            at,
            at + pace * (5.7 / h + 0.21),
            0.112 / h ** 1.9,
            sin(i) * 0.37,
            0.036,
            1.001,
          );
      });
      scoreAt = now + pace * 8 + (++phrase % 4 ? 0 : 42 + Math.random() * 82);
    }
    function update() {
      let now = ctx.currentTime,
        [X, Y, Z] = listener(),
        inside = [1, 3, 4, 5].includes(C.ear),
        duck = now < spoken;
      let aim = (v, k) => v.setTargetAtTime(k, now, 0.093);
      for (let i = 0; i < bus.length; i++)
        aim(
          bus[i].gain,
          C.mix[group[i]] * base[i] * (i === 0 ? (enabled && !LW.paused ? 1.86 : 0) : duck && i !== 7 ? 0.46 : 1),
        );
      aim(wet.gain, [0.39, 0.21, 0.36, 0.56, 0.27, 0.31, 0.44][C.ear]);
      if (!enabled || LW.paused) return;
      for (let o of sources) {
        let [x, y, z] = o.loc(),
          d = hypot(x - X, y - Y, z - Z),
          [v, pitch] = o.fn(now),
          occluded = (inside && d > 5) || (x < -10 && z < 1 && Z > 4),
          vel = o.last ? clamp((d - o.last[0]) / (now - o.last[1] + 0.001), -14, 14) : 0;
        o.last = [d, now];
        let pan = clamp(((x - X) * cos(az) - (z - Z) * sin(az)) / (d + 0.5), -0.96, 0.96);
        if (o.spatial) {
                    aim(o.p.positionX, pan);
          aim(o.p.positionY, (y - Y) / (d + 1));
          aim(o.p.positionZ, ((x - X) * sin(az) + (z - Z) * cos(az)) / (d + 1) - 0.04);
        } else aim(o.p.pan, pan * 0.76);
        aim(o.delay.delayTime, min(0.4, d / 226));
        aim(o.a.gain, (o.volume * v * (occluded ? 0.45 : 1)) / (1 + (d / 15) ** 1.52));
        let freq = max(16, (o.hz * pitch * 240) / (240 + vel));
        if (o.noisy) aim(o.f.frequency, occluded ? min(520, freq) : freq);
        else {
          aim(o.n.frequency, freq);
          aim(o.f.frequency, occluded ? 720 : 5900 / (1 + d * 0.035));
        }
      }
      if (now > nextFoley) {
        nextFoley = now + 0.86 + Math.random() * 3.1;
        let f = floor(Math.random() * 8);
        if (f === 0 && !night && !S.rough) cue("bird", 13, 0.5, 4);
        else if (f === 1) cue("coffee", 14, 1, 1);
        else if (f === 2 && C.extended) cue("train", city.trains[0].x, city.trains[0].y, city.trains[0].z);
        else if (f === 3) cue("rope", MX, 6, MZ);
        else if (f === 7) cue("chain", 16, 2, -3, 0.64);
        else if (S.wet > 0.15) cue("drop", 3, 1, 10);
        else if (f === 4) cue("steps", 13, 1, 3);
        else cue("belt", -13, 1, 1, 0.36);
      }
      music(now);
    }
    function speak(entry) {
      let at = ctx.currentTime,
        vol = C.mix.speech * C.mix.vol;
      if (!enabled || !vol) return;
      let drone = D.includes(entry.id),
        skipper = A.includes(entry.id);
      let words = entry.msg.replace(/ kt/g, " knots");
      spoken = at + clamp(words.length * 0.062, 1.8, 6.4);
      tone(2130, "noise", bus[7], at, at + 0.19, 0.17);
      tone(1410, "sine", bus[7], at + 0.06, at + 0.128, 0.065);
      tone(2840, "noise", bus[7], spoken, spoken + 0.24, 0.11);
      tone(1800, "noise", bus[7], at + 0.15, spoken, 0.026);
      let voices =
        window.speechSynthesis?.getVoices().filter((v) => v.localService && v.lang.startsWith("en")) || [];
      if (voices.length) {
        let utter = new SpeechSynthesisUtterance(words);
        utter.voice = voices[abs(entry.id + 2 + floor(S.time / 28800)) % voices.length];
        utter.pitch = drone ? 1.36 : skipper ? 0.8 : entry.id === -2 ? 0.93 : 1.08;
        utter.rate = drone ? 1.16 : 1;
        utter.volume = clamp(vol);
        speechSynthesis.cancel();
        speechSynthesis.speak(utter);
      } else {
        let root = drone ? 410 : skipper ? 135 : entry.id === -2 ? 178 : 223;
        for (let j = 0; j < min(14, ceil(words.length / 3)); j++) {
          let f = root * (1 + 0.059 * (words.charCodeAt(j * 3) % 6)),
            t = at + 0.15 + j * 0.106;
          tone(f, "triangle", bus[7], t, t + 0.112, 0.044, 0, 0.013, 0.95);
          tone(f * 2, "sine", bus[7], t, t + 0.094, 0.023, 0, 0.015, 1.03);
          tone(1360 + 175 * (j % 4), "noise", bus[7], t, t + 0.059, 0.053, 0, 0.006);
        }
      }
    }
    fx = cue;
    return {
      ctx,
      bus,
      meter,
      update,
      speak,
      
    };
  }

  
// ---- The interface
const storeKey='up-ship.v2',ears=['Watching deck','Control tower','By the mast','Hangar','In the gondola','City lift','Where the camera is'],channelNames=['All','Tower','Ships','Cargo','Weather']
const kinds=['Passenger ship','Cargo drone','Courier drone','Lift','Freight ship','Mail plane','Rescue drone','Hull robot','Night liner','Balloon']
const eventMenu=[27,29,11,12,0,8,3,10,18,19,25,26,33,34,35]
// hour, weather, season, event, which ship and where it is: far out, or minutes at the mast
const SCENES=[['Evening arrival',17.62,1,2,-1,8,46],['Morning mist on the river',6.6,0,0,-1,0,-4],['Parcel rush',10.2,1,1,11,4,-22],['Gale at the mast',14.5,7,2,-1,0,-12],['Storm over the city',19.3,6,1,-1,8,-14],['Midnight lights',23.6,0,1,-1,8,-9],['First snow',15.8,8,3,-1,0,-10],['Fireworks over the river',21.6,0,1,27,8,-5],['Balloons over the city',7.6,0,0,29,0,-16],['Fog and lamps',18.2,5,2,-1,4,60],['A whole day',5.2,1,0,-1,0,-2],['Surprise me']]
let resetting=false,storage=true,cinema=false,picked=8,inspecting=null
const minutes=()=>S.time/60
const data=()=>JSON.stringify({v:2,S,C})
function take(d){
 const sane=x=>x===null||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x)||typeof x==='string'&&x.length<240||typeof x==='object'&&Object.values(x).every(sane)
 if(d?.v!==2||!sane(d.S)||d.S.units?.length!==10||d.S.roster?.length!==48||d.S.tugs?.length!==12||d.S.active?.length!==36||d.S.reserve?.length!==3||d.S.w?.length!==5||!Array.isArray(d.S.log)||!Array.isArray(d.S.arrived)||!Array.isArray(d.S.batches)||!Number.isFinite(d.S.t)||!Number.isFinite(d.S.time)||!(d.C?.weather>=0&&d.C.weather<9)||!(d.C.season>=0&&d.C.season<4))throw Error()
 S=d.S;S.units.forEach((u,i)=>u.name=names[i]);for(const k in C)if(k==='mix'){for(const q in C.mix)if(Number.isFinite(d.C.mix?.[q]))C.mix[q]=clamp(d.C.mix[q])}else if(typeof d.C[k]===typeof C[k])C[k]=d.C[k]
 if(!ears[C.ear])C.ear=0;if(!channelNames[C.channel])C.channel=0;leap=true;hush()}
function save(told){if(resetting)return;try{localStorage.setItem(storeKey,LW.asLeft(data));if(told)LW.saved(S.day,minutes())}catch{if(told)LW.cannotSave()}}
addEventListener('pagehide',()=>save());setInterval(()=>save(),12000)

// ---- Words over the radio. Each kind of call has its own channel.
const said={arrive:[2,'Coming in from $.|On our way in from $.|$ is behind us, your lights are in sight.|Good flight from $. Coming down.'],hook:[1,'$, come ahead slowly. The line crew is ready.|$, throw your lines when you are ready.|$, gently now. We have hands on deck.'],secured:[2,'Nose is locked. Thank you, deck.|Locked on. Engines off.|We are fast on the mast.'],stairs:[1,'Stairs are out, doors can open.|Stairs out. Mind the last step.|Stairs are out. Welcome to Up Ship.'],
 unload:[3,'The hold is empty. Bags go to the sorting hall.|Everything is off. Parcels are on the belt.'],load:[3,'Parcels for $ are on board.|The last bag for $ is on board.'],release:[2,'Letting go. Going up.|Lines are in. Climbing off the mast.|Thank you, Up Ship. We are off.'],hold:[1,'$, go round once more.|$, wait, the pad is not free.|$, stay up there for a moment.'],clear:[1,'$ is yours.|$ is free, come down.|$, lights are on.'],land:[2,'Down on pad $.|On pad $, motors off.'],depart:[2,'Off to $.|Leaving for $.|On the way to $.'],
 wind:[4,'Wind $.'],met:[4,'$.'],sector:[1,'Small craft come in from the $ now.'],event:[1,'All stations. $.'],social:[3,'The cat is asleep on the warm vent again.|Somebody left a coffee on belt two.|Save me a window seat on the last ship.|The train is early today.|Next shift brings the cake.']}
const calls=[],waiting=[];let captionUntil=0,nextCall=0
function radio(ch,id,kind,arg=''){
 const [channel,lines]=said[kind],opts=list(lines),msg=opts[floor(Math.random()*opts.length)].replace('$',arg),who=id>=0?names[id]:channel===4?'Weather':id===-2||channel===3?'Deck':'Tower',c=ch===4&&kind==='event'?3:ch===3&&kind==='event'?4:channel
 calls.unshift([who,msg,minutes(),c]);calls.length=min(calls.length,40)
 if(C.channel&&C.channel!==c||LW.rate>2&&waiting.length)return
 waiting.push({speaker:who,id,msg,at:minutes()});if(waiting.length>3)waiting.shift()}
function speakNext(now){
 if(now>captionUntil&&!$('caption').hidden)$('caption').hidden=true
 if(!waiting.length||now<nextCall||LW.paused)return
 const r=waiting.shift();captionUntil=now+clamp(r.msg.length*70,3000,5600);nextCall=captionUntil+700;$('caption').hidden=!C.subs;$('caption').replaceChildren(...LW.call(r.speaker,r.msg,r.at).childNodes);sound?.speak(r)}
// A jump in time leaves no words behind from the time before
function hush(){calls.length=waiting.length=0;nextCall=captionUntil=0;$('caption').hidden=true;window.speechSynthesis?.cancel()}

// The first evening: Zephyr is about to leave, Aurora is on the way
fresh(120221)
S.arrived=[[1002,'Magpie','Westhaven'],[988,'Hex','Ember Works'],[964,'Zephyr','Meridian Central'],[941,'Dart','Highgarden'],[905,'Goliath','Copper Basin'],[871,'Aurora','Glasswater']]
S.log=[[1021,'The evening shift is on deck.'],[964,'Zephyr is locked on.'],[912,'The gas is up. Tanks are filling.'],[840,'Aya Mori has the tower.']]
S.cold=0;for(const [,n] of S.arrived)S.units[names.indexOf(n)].trips=1

const click=(id,f)=>$(id).onclick=f,change=(id,f)=>$(id).onchange=e=>f(+e.target.value)
const text=(id,v)=>{if($(id).textContent!==String(v))$(id).textContent=v},press=(id,v)=>$(id).setAttribute('aria-pressed',!!v),check=(id,v)=>{if($(id).checked!==!!v)$(id).checked=!!v}
const pickAt=(id,v)=>{if(+$(id).value!==v)$(id).value=v}
function opts(id,a,v,vals){$(id).replaceChildren(...a.map((t,j)=>new Option(t,vals?vals[j]:j)));$(id).value=v}
const row=(a,b)=>{const e=document.createElement('div'),v=document.createElement('b');e.className='data';e.append(a);v.textContent=b;e.append(v);return e}
const fill=(id,rows)=>{const e=$(id),now=rows.map(r=>r.textContent).join('|');if(e.dataset.now===now)return;e.dataset.now=now;e.replaceChildren(...rows)}
const put=(id,a)=>{const e=$(id);if(e.children.length!==a.length){e.replaceChildren(...a.map(([k,v])=>row(k,v)));return}a.forEach(([k,v],i)=>{const c=e.children[i];if(c.firstChild.data!==k)c.firstChild.data=k;if(c.lastChild.textContent!==String(v))c.lastChild.textContent=v})}
const showing=i=>!$('p'+i).hidden
const pressAll=(id,at)=>[...$(id).children].forEach((e,i)=>{const v=String(i===at);if(e.getAttribute('aria-pressed')!==v)e.setAttribute('aria-pressed',v)})
const toast=v=>$('note').textContent=LW.plain(v)

// ---- Cameras
const zoomBy=f=>{zoom=clamp(zoom*f,camID===4?.85:camID?.6:.5,camID===4?5:camID?4:6)}
// Going in or out of the ship leads through the clouds. cut() is the same without the way there.
function selectCam(i){if((i===4)!==(camID===4)){pickAt('camera',i);pass(()=>{if(i===4)aloft=farOff();cut(i);hud()},i===4?1:-1)}else cut(i)}
function cut(i){if(way&&!way.done)way=null;Object.assign(seat,den0);seatOn=null;camID=i;zoom=1;anchor=cityLook=azGoal=null;cutAt=performance.now()+13000;if(!i){roam.set(0,0,0);[az,el]=HOME}if(i===FREE){free.set(-30,20,36);az=-.66;el=.36}pickAt('camera',i)}
// Moving inside a fixed view hands you the free camera, exactly where that view stood.
function freeHere(){
 // A hand on the picture while the clouds pass: be there at once
 if(way&&!way.done){const f=way.go;way=null;f()}
 if(!camID||camID===FREE||camID===4)return true
 const d=persp.getWorldDirection(new V),at=persp.position.clone(),z=clamp(58/persp.fov,.6,4);selectCam(FREE);free.copy(at);az=atan2(-d.x,-d.z);el=Math.asin(clamp(-d.y,-.98,.98));zoom=z;return true}
let cutAt=0
const wake=()=>{cutAt=performance.now()+20000},turnBy=(x,y)=>{azGoal=null;if(camID===4){seat.a=clamp(seat.a-x*.004,-.62,.62);seat.e=clamp(seat.e+y*.003,-.22,.5);return}const k=camID?-.55:1;az-=x*.007*k;el=clamp(el+y*.005*k,camID?-1.4:.16,1.46)}
import('../shared/move.js').then(({steer:handle,slide,within})=>handle({el:canvas,can:freeHere,cursorZoom:()=>!camID,wake,turn:turnBy,
 move:(x,y)=>{
  if(camID===4){const k=22/zoom/boxW;seatOn=null;seat.x=clamp(seat.x-x*k,1.5,19);seat.y=clamp(seat.y+y*k,-3.8,3.8);return}
  if(camID){const k=.07/zoom;free.x=clamp(free.x-x*k*cos(az)-y*k*sin(az),-170,170);free.z=clamp(free.z+x*k*sin(az)-y*k*cos(az),-170,170);const lift=free.y-0;free.y=clamp(lift,G+3,70);return}
  if(anchor){anchor=null;cityLook=roam.y<-14}
  const [a,b]=slide(az,el,spanW/boxW,x,y);[roam.x,roam.z]=within(roam.x+a,roam.z+b,115)},
 zoom:k=>{const was=zoom;zoomBy(k);return zoom/was},home:()=>selectCam(0)}))
function follow(name,get,big){if(!get())return toast(name+' is out of sight right now');cut(0);zoom=big;anchor=get;clearAt=0;roam.copy(get());toast('Following '+name.replace(/^The /,'the ')+'. Press 0 to come back.')}
function lookAt(i){const [name,x,z,about]=city.places[i];cut(0);cityLook=true;real(x,G+3,z,roam);zoom=1.7;az=HOME[0];toast(about)}
const spotOf=i=>()=>{const u=S.units[i];if(u.state==='Away')return null;if(A.includes(i)){if(S.air!==i)return null;const [x,y,z]=shipPoint(9*sx[i],-1);return tmpAt.set(x,y,z)}return Object.assign(tmpAt.set(u.x,u.y+.4,u.z),{small:i!==3})},tmpAt=new V
function watchUnit(i){picked=i;const u=S.units[i];if(u.state==='Away')return toast(u.name+' is away. Call it back first.');follow(u.name,spotOf(i),A.includes(i)?1.35:i===3?2.1:3);if(i===3){az=-1.15;el=.34}}
// Cinema goes where something happens
let shots=[]
function direct(now){
 if(!cinema||!C.cuts||C.reduced||now<cutAt)return
 const u=S.units[S.air],st=u?.state,pool=st==='Capture'?[1,0,6]:st==='Inbound'&&u.far<60?[2,0,1]:st==='Moored'&&u.age<14?[1,0,3]:[0,10,4,8,7,5,9,2,3,...(u&&st==='Moored'?[6]:[])],left=pool.filter(i=>!shots.includes(i)),i=(left.length?left:pool)[floor(Math.random()*(left.length||pool.length))]
 shots=[i,...shots.slice(0,2)];selectCam(i);if(i===0&&st==='Inbound'){zoom=.86}cutAt=now+(st==='Capture'?9000:12000)}

// ---- Small pictures. Every mark is a whole square.
const pen=(id,w,h)=>{const c=$(id);if(c.width!==w){c.width=w;c.height=h}const x=c.getContext('2d');return (a,b,c1,d,col)=>{x.fillStyle=col;x.fillRect(Math.round(a),Math.round(b),Math.round(c1),Math.round(d))}}
const shipTone={0:['#fff1cd','#eb602b'],4:['#d9c39a','#a8402a'],8:['#fff3dc','#a5316c']},craftTone={1:'#ffb52e',2:'#338988',5:'#eb602b',6:'#fffaf0'}
// A hull from above, laid along its real heading in squares of three
function hullMark(r,x,y,a,k,[skin,c],n=26){for(let i=n;i>=0;i--){const f=i/n,u=f*20.4*k,w=hullR(max(.02,min(.98,f)))*k,s=max(3,w*2),X=x+cos(a)*u,Y=y+sin(a)*u;r(X-s/2-1,Y-s/2-1,s+2,s+2,'#1b2838')}for(let i=n;i>=0;i--){const f=i/n,u=f*20.4*k,w=hullR(max(.02,min(.98,f)))*k,s=max(3,w*2),X=x+cos(a)*u,Y=y+sin(a)*u;r(X-s/2,Y-s/2,s,s,f<.07||f>.8?c:skin);if(f>.1&&f<.78)r(X-1,Y-1,3,3,c)}
 for(const s of [-1,1])r(x+cos(a)*19*k-sin(a)*s*3*k-3,y+sin(a)*19*k+cos(a)*s*3*k-3,6,6,c)}
function dockView(){
 const w=270,h=150,r=pen('dockArt',w,h),k=6.1,X=x=>135+x*k,Z=z=>74+z*k*.94,n=day<.45,t=S.t
 r(0,0,w,h,n?'#1c2b4c':'#9cc3cf');for(let j=0;j<9;j++){const x=(j*47+t*(C.reduced?0:2))%320-30;r(x,j*17%h,26,4,n?'#263a62':'#b9d6dc');r(x+6,j*17%h-3,12,3,n?'#263a62':'#b9d6dc')}
 r(X(-17.8)+4,Z(-12.3),35.6*k-8,24.6*k*.94,'#1b2838');r(X(-17.8),Z(-12.3)+4,35.6*k,24.6*k*.94-8,'#1b2838');r(X(-17.8)+3,Z(-12.3)+3,35.6*k-6,24.6*k*.94-6,n?'#4a5568':'#c5bca8')
 for(const z of [2.1,10.7])r(X(-15),Z(z)-3,30*k,6,n?'#3d475a':'#aaa292')
 const block=(x0,z0,x1,z1,c,d)=>{r(X(x0),Z(z0),(x1-x0)*k,(z1-z0)*k*.94,d);r(X(x0)+2,Z(z0)+2,(x1-x0)*k-4,(z1-z0)*k*.94-6,c)}
 block(-17,-5.8,-8.6,2.8,n?'#2f5a60':'#3f7f86','#24303a');for(let i=0;i<3;i++)r(X(-14.6),Z(-4.6+i*2.2),4.6*k,6,n?'#ffd98e':'#7fc0c4');block(-13.4,-11.3,-6,-6,n?'#c9b48c':'#f3e4c4','#24303a');block(4,-11.4,14.4,-3.4,n?'#59646f':'#8f989a','#24303a');r(X(6),Z(-5),6.4*k,5,n?'#ffd98e':'#eb602b')
 for(let i=0;i<3;i++)r(X(-3.4+i*2.2),Z(-10.4),9,9,i===1?'#eb602b':'#fff1cd');block(12.3,-1.8,15.8,.4,'#eb602b','#24303a');r(X(12.6)+3,Z(-1.4),4,7,'#fff1cd');r(X(14)+3,Z(-1.4),4,7,'#fff1cd');r(X(-18.9),Z(4.6),2.3*k,2.8*k,'#ffb52e')
 PX.forEach((p,i)=>{const u=S.units[S.reserve[i]],c=S.locks[i]||S.rough?'#ff6a3c':u?u.state==='Charging'?'#5fd694':'#ffc64a':'#8fe6ea';for(let a=0;a<28;a++)r(X(p)+cos(a/28*tau)*20-1,Z(PZ)+sin(a/28*tau)*19-1,4,4,c);r(X(p)-3,Z(PZ)+5,3,9,n?'#8fa0b4':'#fffaf0')
  for(let q=0;q<i+1;q++)r(X(p)-6+q*5,Z(PZ)+7,3,8,n?'#8fa0b4':'#fffaf0')})
 for(const c of S.tugs)r(X(c.x)-3,Z(c.z)-2,7,5,'#24303a'),r(X(c.x)-2,Z(c.z)-1,5,3,c.i%2?'#eb602b':'#ffb52e')
 r(X(MX)-6,Z(MZ)-6,13,13,'#24303a');r(X(MX)-4,Z(MZ)-4,9,9,'#eb602b')
 const u=S.units[S.air];if(u){const f=u.state==='Capture'?u.age:9;if(f>1.4&&u.state!=='Outbound'&&u.state!=='Inbound')for(const j of [0,2]){const q=lineSpots()[j],p=shipPoint(5.4,0,j?-1.9:1.9);for(let i=0;i<=8;i++)r(X(mix(p[0],q[0],i/8)),Z(mix(p[2],q[1],i/8)),2,2,'#1b2838')}hullMark(r,X(u.x),Z(u.z),u.heading,k*sx[S.air]*.96,shipTone[S.air])}
 for(const i of D){const q=S.units[i];if(q.state==='Away'||abs(q.x)>21||abs(q.z)>13.5)continue;const x=X(q.x),y=Z(q.z);for(const s of [-1,1])for(const v of [-1,1])r(x+s*6-2,y+v*5-2,5,5,'#1b2838');r(x-5,y-4,11,9,'#1b2838');r(x-4,y-3,9,7,craftTone[i])}
}
// Aurora cut open, with the same rooms, lamps and people as the scene
const CX=x=>5+x*12,CY=y=>49-y*12
function cutView(){
 const w=270,h=104,r=pen('cutArt',w,h),n=day<.45,t=C.reduced?0:S.t,hr=mod(S.time/3600,24),sky=n?['#1c2b52','#263a68','#33507f']:dusk>.4?['#c98592','#e79a86','#f6c1a0']:['#85bddd','#a3d1e6','#c2e3ec'],folks=camID===4?cast:onBoard()
 r(0,0,w,h,sky[0]);r(0,40,w,64,sky[1]);r(0,74,w,30,sky[2]);for(let j=0;j<7;j++){const x=mod(j*53-t*(3+j%3*2),330)-40;r(x,6+j*14,34,5,n?'#3c4f7c':'#fff6ea');r(x+8,2+j*14,16,5,n?'#3c4f7c':'#fff6ea')}
 for(const s of [1,0])for(let x=0;x<20.4;x+=.17){const R=hullR(max(.004,min(.996,x/20.4)))*12;r(CX(x)-s*2,49-R-s*2,3+s*4,2*R+s*4,s?'#1b2838':x<1||x>16.6&&x<17.9||x>19.6?'#a5316c':n?'#c4a684':'#f3dcae')}
 for(let i=0;i<5;i++)for(const s of [-1,1])r(CX(18.1+i*.5),49+s*(17+i*3)-14,7,28,i===3?'#fff1cd':'#a5316c')
 for(let x=1.8;x<17.4;x+=.17){const R=hullR(x/20.4)*12-4;r(CX(x),49-R,3,R-1,n?'#6e5140':'#b98f63')}
 for(const x of GX){const R=topR(x)*12-5;for(let i=-6;i<=6;i++){const q=sqrt(1-(i/6.6)**2)*(R-9)/2;r(CX(x)+i*2.1-1,49-10-(R-9)/2-q,3,q*2,n?'#f0c070':'#fbe6b8')}}
 r(CX(3.2)-2,CY(-3.02),12.4*12+4,16,'#1b2838')
 ROOMS.forEach(([,a,b,y,H,c],k)=>{const on=roomLight(k,hr)>.4;r(CX(a),CY(y+H)+1,(b-a)*12,H*12-1,'#'+mixHex(c,on?'ffd27a':'1c2b52',on?(n?.30:.12):.55));r(CX(a),CY(y),(b-a)*12,2,'#1b2838');r(CX(b)-1,CY(y+H),2,H*12,'#1b2838')})
 r(CX(1.8),48,15.8*12,2,'#1b2838');r(CX(7.8)-9,CY(topR(7.8))-3,19,3,'#8a5a3a')
 for(const p of folks){const x=CX(p.x),y=CY(p.y);if(p.lie){r(x-5,y-3,10,3,'#'+p.top);r(x+4,y-4,3,3,'#'+p.skin)}else{r(x-2,y-6,4,6,'#'+p.top);r(x-2,y-9,4,3,'#'+p.skin);r(x-2,y-10,4,2,'#'+(p.cap||p.hair))}}
 if(camID===4){const W=boxW/boxH>1.7?270:min(268,22.4/zoom*12);if(zoom>1.15){const x=clamp(CX(seat.x)-W/2,1,w-W-1),H2=clamp(W*boxH/boxW,20,h-2),y=clamp(CY(seat.y)-H2/2,1,h-H2-1);for(const [a,b,c1,d] of [[x,y,W,2],[x,y+H2-2,W,2],[x,y,2,H2],[x+W-2,y,2,H2]])r(a,b,c1,d,'#fffaf0')}}
}
// The sorting hall from the side: lift, belts, shelves, cart, and the ship that waits
const boxTone=i=>'#'+[rust,teal,lemon,'c93b28','597891','f3e4c4'][i%6]
function beltView(){
 const w=270,h=128,r=pen('beltArt',w,h),n=day<.45,t=S.t,jam=live(19)||live(18)
 r(0,0,w,h,n?'#1c2b4c':'#a8cdd6');r(0,104,w,24,n?'#3d475a':'#b5ab98');r(0,104,w,3,n?'#566178':'#d3c9b4')
 // Lift shaft on the left
 r(4,8,34,120,n?'#2b3850':'#8fa3a8');r(8,8,3,120,'#eb602b');r(31,8,3,120,'#eb602b');const l=S.units[3],y=76-clamp(-l.y/-LOW)*-70;r(7,y,28,28,'#24303a');r(9,y+2,24,20,n?'#ffd98e':'#cfe6e4');r(7,y-3,28,4,'#ffb52e');r(13,y+13,14,9,boxTone(1))
 // The hall
 r(46,12,132,92,'#24303a');r(49,16,126,85,n?'#40506c':'#dfe6da');r(43,8,138,8,n?'#2f5a60':'#3f7f86');for(let i=0;i<4;i++)r(56+i*31,4,18,5,n?'#ffd98e':'#8fd0d0');for(let i=0;i<5;i++)r(55+i*25,20,14,7,n?'#ffd98e':'#a9d0d2')
 const put=(x,y,c,s=11)=>{r(x-1,y-1,s+2,s,'#24303a');r(x,y,s,s-2,c);r(x+s/2-1,y,2,s-2,'#fff1cd')}
 for(const [y,s] of [[58,1],[90,-1]]){r(52,y,120,5,'#24303a');for(let x=0;x<120;x+=8)r(52+((x+(jam?0:t*9*s))%120+120)%120,y+1,4,3,'#7f8f98');for(const x of [58,110,162])r(x,y+5,4,101-y-5,'#59656d')}
 let slot=0,shown=0
 for(const b of S.batches){const c=boxTone(b.route);if(b.stage===1)put(38+(b.age-4)*4,78,c);if(b.stage===2){const q=clamp((b.age-8)/12);b.id%2?put(54+q*108,47,c):put(162-q*108,79,c)}if((b.stage===3||b.stage===4)&&slot<8){put(188+slot%2*14,90-floor(slot/2)*13,c);slot++}}
 // Two arms that push parcels off the belt
 for(let i=0;i<2;i++){const q=jam?0:sin(t*.9+i*2)*6;r(92+i*40,28,4,12,'#ffb52e');r(90+i*40+q,38,8,5,'#24303a')}
 r(184,40,32,3,'#59656d');for(const y of [64,77,90,103])r(185,y,30,2,'#59656d');for(const x of [184,199,214])r(x,40,2,64,'#59656d')
 // Out on deck: a cart, and the hull above it
 const v=S.batches.find(b=>b.stage===4),x=222+(C.reduced?6:((t*5)%34));r(x,96,22,6,'#24303a');r(x+1,92,20,5,'#eb602b');r(x+3,101,5,5,'#24303a');r(x+14,101,5,5,'#24303a');if(v)put(x+5,82,boxTone(v.route),10)
 const u=S.units[S.air];if(u&&u.state==='Moored'){const [a,c]=shipTone[S.air];r(214,26,56,22,'#24303a');r(210,30,60,14,'#24303a');r(214,28,56,18,a);r(212,32,58,12,a);r(214,41,56,5,c);r(226,50,44,9,'#24303a');for(let i=0;i<6;i++)r(229+i*7,52,4,5,n?'#ffcc6f':'#8fc0c8')}
}
// The city from above. The land is drawn once by day and once by night.
const charts=[];const MK=.94,mX=x=>135+x*MK,mZ=z=>95+z*MK
function mapView(){
 const w=270,h=190,c=$('mapArt'),r=pen('mapArt',w,h),g=c.getContext('2d'),n=+(day<.45),t=C.reduced?0:S.t
 if(!charts[n]){const e=charts[n]=document.createElement('canvas');e.width=w;e.height=h;const q=e.getContext('2d'),tones=n?{water:'#2a5f86',hills:'#24405a',street:'#5a6684',rail:'#c98a4a',house:'#34456a',green:'#2f5a58',yard:'#2a3a5c'}:{water:'#4fa3b0',hills:'#8fae66',street:'#f4e6c6',rail:'#8a5a4a',house:'#cf8a68',green:'#9dbb6a',yard:'#dcc49c'};for(let i=0;i<w;i+=2)for(let j=0;j<h;j+=2){q.fillStyle=tones[city.look((i+1-135)/MK,(j+1-95)/MK)];q.fillRect(i,j,2,2)}
  for(const [name,X,Z] of city.places){const x=X*.72,z=Z*.72;q.fillStyle='#1b2838';q.fillRect(Math.round(mX(x))-3,Math.round(mZ(z))-3,7,7);q.fillStyle='#ffcb47';q.fillRect(Math.round(mX(x))-2,Math.round(mZ(z))-2,5,5)}}
 g.drawImage(charts[n],0,0)
 r(mX(-17.8)-1,mZ(-12.3)-1,36*MK+2,25*MK+2,'#1b2838');r(mX(-17.8),mZ(-12.3),36*MK,25*MK,'#fffaf0')
 const line=(x,z,a,c1)=>{for(let d=16;d<190;d+=8){const X=mX(x+cos(a)*d),Y=mZ(z+sin(a)*d);if(X>2&&X<w-2&&Y>2&&Y<h-2)r(X,Y,3,3,c1)}}
 const u=S.units[S.air];line(MX,MZ,S.angle,'#b23a78');for(const i of D){const q=S.units[i];if(q.state==='Departure')line(q.x,q.z,atan2(q.vz,q.vx),craftTone[i])}
 for(const q of city.trains)if(q.on&&abs(q.x)<194&&abs(q.z)<136)r(mX(q.x*.72)-3,mZ(q.z*.72)-3,7,7,'#1b2838'),r(mX(q.x*.72)-2,mZ(q.z*.72)-2,5,5,'#d4679a')
 for(const q of city.boats)if(abs(q.x)<194&&abs(q.z)<136)r(mX(q.x*.72)-1,mZ(q.z*.72)-1,4,4,'#fffaf0')
 if(u)hullMark(r,clamp(mX(u.x),8,w-8),clamp(mZ(u.z),8,h-8),u.heading,MK*sx[S.air],shipTone[S.air],14)
 for(const i of D){const q=S.units[i];if(q.state==='Away')continue;const X=clamp(mX(q.x),4,w-6),Y=clamp(mZ(q.z),4,h-6);r(X-3,Y-3,7,7,'#1b2838');r(X-2,Y-2,5,5,craftTone[i])}
 // The wind, as three streaks that run the right way
 r(w-44,6,38,38,'#1b2838');r(w-42,8,34,34,n?'#24365c':'#dff0ee');for(let j=-1;j<2;j++)for(let i=0;i<4;i++){const d=((i*7+t*(4+S.w[4]*.4)+j*5)%28+28)%28-14,X=w-25+cos(S.wind)*d-sin(S.wind)*j*8,Y=25+sin(S.wind)*d+cos(S.wind)*j*8;if(abs(X-w+25)<15&&abs(Y-25)<15)r(X-1,Y-1,3,3,j?'#5f9fb0':'#b23a78')}
}

// ---- What the panel says
const doing=u=>{
 const s=u.state,i=u.id
 if(A.includes(i))return s==='Away'?u.eta>1?'Away':'Due next':s==='Inbound'?u.held?'Waiting outside':'Coming in':s==='Capture'?u.age<3.2?'Throwing lines':'Being pulled in':s==='Outbound'?'Leaving':S.rough?'Riding it out':u.age<8?'Stairs going out':u.age<24?'Letting people off':u.age<33?'Filling up':u.age<49?'Loading':'Ready to leave'
 return {Away:'Away',Orbit:'Circling',Final:'Landing',Charging:'Charging',Climb:'Taking off',Departure:'Leaving',Shelter:'Into the hangar',Hangar:'In the hangar',Leaving:'Coming out',Rising:'Going up',Lowering:'Going down',Deck:'At the deck',City:'At the station',Inspecting:'On the hull',Docked:'Resting',Sampling:'Feeling the wind',Winched:'On its winch'}[s]||s}
const when=u=>u.state==='Away'&&u.eta>1?LW.hm(minutes()+u.eta):''
const deckNow=()=>C.weather===6?'Storm at the mast':fogged>.4?'Fog on the deck':S.cold>.3?'Snow on the deck':S.w[4]>32?'Wind on the deck':S.wet>.35?'Wet deck':'Dry deck'
const stepNow=()=>{const u=S.units[S.air];if(!u)return -1;return u.state==='Inbound'?0:u.state==='Capture'?u.age<4?1:2:u.state==='Outbound'?6:u.age<8?3:u.age<30?4:u.age<50?5:6}
const flying=()=>S.units.filter(u=>D.includes(u.id)&&['Orbit','Final','Climb','Departure','Shelter','Leaving'].includes(u.state)||A.includes(u.id)&&['Inbound','Capture','Outbound'].includes(u.state))
const waitingNow=()=>D.map(i=>S.units[i]).filter(u=>u.state==='Orbit').sort((a,b)=>b.age-a.age)
function nextUp(){const u=S.units[S.air],q=S.units[S.next===S.air?A.filter(i=>i!==S.air).sort((x,y)=>S.units[x].eta-S.units[y].eta)[0]:S.next];if(closed()&&!S.shut&&u?.state==='Moored')return q.name+', later';if(u&&['Inbound','Capture'].includes(u.state))return u.name+(u.held?', waiting':', now');const left=u?(u.state==='Moored'?max(0,57-u.age)+27:max(0,22-u.age)+5):max(0,S.wait);return q.name+', '+LW.hm(minutes()+max(q.eta,left)+20)}
function happening(){
 const why=closed(),u=S.units[S.air];if(why&&!S.shut)return C.weather===6&&['Inbound','Capture'].includes(u?.state)?u.name+' runs for the mast':'Airspace closed. '+why
 if(u?.state==='Capture')return u.age<1.6?u.name+' throws the lines':u.age<3.4?'Caught. Pull her in':u.name+' is coming in to the mast'
 if(S.event>=0&&live(S.event))return events[S.event]
 if(u?.state==='Inbound')return u.held?u.name+' waits outside':u.name+' is coming in'
 if(why)return 'Airspace closed by you'
 if(u?.state==='Outbound'&&u.age<14)return u.name+' leaves for '+cities[u.route]
 const f=D.map(i=>S.units[i]).find(q=>q.state==='Final');if(f)return f.name+' is landing on pad '+(f.p+1)
 return u?u.name+', '+doing(u).toLowerCase():'The mast is free'
}
function hud(){
 const u=S.units[S.air],why=closed()
 text('clock',LW.hm(minutes()));text('ticker',happening());text('nextShip',nextUp());text('parcels',S.daily.toLocaleString('en'))
 pickAt('season',C.season);pickAt('weather',C.weather)
 if(showing(0))LW.sky({min:minutes(),air:deckNow(),from:windFrom(S.wind),kt:S.w[4]})
 if(showing(1)){check('evolve',C.auto);check('clockrun',S.clockOn);check('extended',C.extended);check('cuts',C.cuts);const on=S.event>=0&&live(S.event);LW.event(on&&events[S.event],on?remaining(S.event):0)}
 if(showing(2)){cutView();text('cutNow',(q=>q.state==='Away'?'Above the clouds':q.state==='Moored'?'At the mast':q.state==='Capture'?'Coming in':doing(q))(S.units[8]));const n1=camID===4?'Back outside':'Go inside Aurora';if(!way)text('goIn',n1);S.units.forEach((q,i)=>{const e=$('fleet').children[i];[q.name,doing(q),when(q)].forEach((v,k)=>{if(e.children[k].textContent!==v)e.children[k].textContent=v})});pressAll('fleet',picked);const n=flying().length;text('aloft',n?n+' in the air':'All down');text('send',outside(S.units[picked])?'Call back':'Send out')}
 if(showing(3)){dockView();const k=stepNow();[...$('steps').children].forEach((e,i)=>{const a=String(i===k),b=String(i<k);if(e.dataset.now!==a)e.dataset.now=a;if(e.dataset.done!==b)e.dataset.done=b})
  text('dockNow',why?'Closed':u?u.name:'Mast is free');check('shut',S.shut||!!why);$('shut').disabled=!!why&&!S.shut;const q=waitingNow()
  put('dockRows',[['Airspace',why||'Open'],...[0,1,2].map(p=>{const c=S.units[S.reserve[p]];return ['Pad '+(p+1),c?c.name+', '+doing(c).toLowerCase():S.locks[p]?'Under the hull':'Free']}),['Waiting',q.length?q.map(c=>c.name).join(', '):'Nobody']])}
 if(showing(4)){beltView();const n=S.batches.filter(b=>b.stage<4).length,s=S.batches.filter(b=>b.stage===4);text('beltNow',live(19)?'Belt is stuck':S.queue>45?'Rush':'');pickAt('route',S.nextRoute);press('roof',peek);text('roof',peek?'Close the roof':'Lift the roof')
  put('beltRows',[['On the belts',n],['On the shelves',s.length],['Waiting downstairs',S.queue],['Next to leave',s[0]?goods[s[0].route]+' for '+cities[s[0].route]:'Nothing yet'],['On board',u&&u.state==='Moored'?u.age<24?u.load+(S.air===4?' crates':' people'):u.age<40?'Empty for now':u.load?u.load+' parcels':'Only letters':'No ship'] ])}
 if(showing(5)){mapView();text('mapNow',LW.wind(windFrom(S.wind),S.w[4]));put('mapRows',[['In the air',flying().length||'Nothing'],['Coming in from',u&&u.state==='Inbound'?cities[u.route]:'Nowhere yet'],['Next train',(()=>{const q=city.trains.reduce((a,b)=>a.due<b.due?a:b);return q.stopped?'At the station':LW.hm(minutes()+q.due)})()]])}
 if(showing(6)){const a=calls.filter(c=>!C.channel||c[3]===C.channel);fill('feed',a.length?a.slice(0,16).map(c=>LW.call(c[0],c[1],c[2])):[LW.call('Tower','No calls yet.',minutes())])}
 if(showing(7)){press('pixel',!C.raw);press('raw',C.raw);check('gentle',C.reduced)}
 if(showing(8)){fill('arrivals',S.arrived.slice(0,14).map(([m,n,c])=>row(n+', from '+c,LW.hm(m))));put('shipLog',S.units.map(q=>[q.name,A.includes(q.id)||D.includes(q.id)?q.trips+(q.trips===1?' flight':' flights'):q.trips+(q.trips===1?' trip':' trips')]));fill('history',S.log.slice(0,16).map(([m,v])=>LW.call('',v,m)))}
 if(inspecting)cardText()
}

// ---- The card for whatever you click
function cardText(){const q=inspecting();if(!q)return hideCard();text('cardName',q[0]);text('cardText',q[1]);$('cardDo').hidden=!q[2];if(q[2])text('cardDo',q[2][0])}
function hideCard(){inspecting=null;$('card').hidden=true}
const goes=u=>u.state==='Away'?'':A.includes(u.id)&&u.state!=='Inbound'||['Climb','Departure','Charging'].includes(u.state)?' Goes to '+cities[u.route]+' next.':' Comes from '+cities[u.route]+'.'
const unitCard=i=>Object.assign(()=>{const u=S.units[i];return [u.name,kinds[i]+'. '+doing(u)+'.'+(A.includes(i)||D.includes(i)?goes(u):''),i===8?['Go inside',()=>{hideCard();selectCam(4)}]:[outside(u)?'Call back':'Send out',()=>send(i)]]},{go:()=>watchUnit(i)})
const personCard=r=>Object.assign(()=>[r.name,r.action+'.'],{go:()=>follow(r.name,()=>{if(r.action==='Off shift'&&r.aboard)return null;const [x,z]=walkOf(r);return Object.assign(tmpAt.set(x,r.y+.7,z),{small:true})},4.2)})
const cityCard=(name,about,get,z=2.6)=>Object.assign(()=>[name,typeof about==='function'?about():about],{go:()=>follow(name,get,z)})

// ---- Orders
let seatOn=null
// A great ship answers with its horn, and a wave of light runs down the hull
function horn(i){if(S.t-hornAt<3)return;hornAt=S.t;fx('horn',...shipPoint(2),1,i===4?.8:1)}
const outside=u=>['Away','Orbit','Inbound','Departure','Outbound'].includes(u.state)
function send(i){
 const u=S.units[i],s=u.state,why=closed();picked=i
 if(i===3){S.liftGo=true;toast(s==='Rising'||s==='Lowering'?'The lift is already moving':'The lift leaves as soon as the doors shut')}
 else if(i===7){S.inspect=S.t+24;toast(S.air>=0?'Spider climbs the hull':'Spider waits for a ship')}
 else if(i===9){S.probe=S.t+36;toast(S.rough?'The balloon stays on its winch in this wind':'The balloon goes up to feel the wind')}
 else if(why&&!S.shut)toast('Nobody flies now. '+why+'.')
 else if(A.includes(i)){
  if(s==='Away'){S.next=i;u.eta=0;S.wait=min(S.wait,1);if(S.air>=0&&S.units[S.air].state==='Moored'){S.units[S.air].age=max(50,S.units[S.air].age);toast(u.name+' is called in. '+S.units[S.air].name+' makes room.')}else toast(u.name+' is on the way in')}
  else if(s==='Moored'){u.age=max(50,u.age);toast(u.name+' pulls in the stairs and leaves')}
  else toast(u.name+' is flying already')
 }else if(s==='Away'){u.eta=0;u.called=true;toast(u.name+' is called back')}
 else if(s==='Orbit')landOne(u)
 else if(s==='Charging'){u.age=99;toast(u.name+' takes off')}
 else toast(u.name+' is busy. '+doing(u)+'.')
 hud()}
function landOne(u){const p=[0,1,2].find(j=>!S.locks[j]&&!S.pred[j]&&S.reserve[j]<0);if(p==null)return toast('Every pad is taken or under the hull');u.request=p;u.retry=0;u.hold=false;u.age=max(u.age,1.1);S.spacing=0;toast(u.name+' may land on pad '+(p+1))}
function clearIn(){const why=closed();if(why)return toast('Not now. '+why+'.');const q=waitingNow()[0];if(q)return landOne(q);if(S.air<0)return send(S.next);const c=D.map(i=>S.units[i]).find(u=>u.state==='Away');if(c)return send(c.id);toast('Nobody is waiting')}
function clearOut(){const why=closed();if(why)return toast('Not now. '+why+'.');const u=S.units[S.air];if(u?.state==='Moored')return send(S.air);const c=D.map(i=>S.units[i]).filter(q=>q.state==='Charging').sort((a,b)=>b.age-a.age)[0];if(c)return send(c.id);toast('Nobody is ready to leave')}
function setTime(m){S.time=m*60;S.sun=sin((S.time/86400-.25)*tau)+[0,.13,0,-.15][C.season];hush()}
function setSky(w){weather(w);if(LW.paused)S.w=weatherData[w].slice()}
function playEvent(i){
 if([26,27].includes(i)&&S.sun>-.12){setTime(1296);toast(events[i]+', later that evening')}else if([25,29].includes(i)&&S.sun<.1){setTime(485);toast(events[i]+', the next morning')}else toast(events[i])
 if([25,26,27,29].includes(i)&&(C.weather>2||i>25&&C.weather>1))setSky(i===25?1:0);event(i);hud()}
function playScene(j){
 hideCard();if(j===SCENES.length-1)j=floor(Math.random()*(SCENES.length-1));const [name,h,w,season,ev,ship,at]=SCENES[j]
 S.active.fill(0);S.event=-1;S.boltAt=-9;S.shut=false;C.season=season;setTime(h*60);S.w=weatherData[w].slice();weather(w);S.wet=[0,0,0,.4,1,.3,1,0,0][w];S.snow=w===8?.55:0;S.strike=S.t+2;S.dir=S.wind=S.angle=-.23;S.yaw=0;S.windUntil=S.t+90;S.rare=S.t+200;hush()
 S.rough=w===6||w===7
 for(const u of S.units)if(A.includes(u.id)&&u.id!==ship&&u.state!=='Away')off(u)
 const u=S.units[ship];S.air=ship;S.next=A.filter(i=>i!==ship)[floor(rand()*2)];Object.assign(u,{vx:0,vy:0,vz:0,trim:0,held:false,heading:S.angle,route:ri(12),load:30})
 if(at>0){enter(u,'Inbound');Object.assign(u,{far:at,gate:0,horn:at<56,x:MX+at*cos(S.angle),z:MZ+at*sin(S.angle),y:10.5+at*.19})}else{enter(u,'Moored');Object.assign(u,{age:-at,x:MX,z:MZ,y:10.5,gate:S.rough||-at<4?0:1})}
 if(S.rough)D.forEach((i,k)=>{const q=S.units[i];if(q.state==='Away')return;vacate(q);const [x,y,z]=bay(k);Object.assign(q,{x,y,z,vx:0,vy:0,vz:0,bank:0,pitch:0,tilt:0,rope:0,power:0});enter(q,'Hangar')})
 if(ship===4)D.forEach(i=>{const q=S.units[i];if(q.p>=0){vacate(q);enter(q,'Orbit');Object.assign(q,{x:18+i,y:6+i,z:18})}})
 if(ev>=0)event(ev);leap=true;cut(0);LW.go(1);toast(name);hud()}

opts('camera',CAMS,0);opts('preset',SCENES.map(s=>s[0]),0);opts('event',eventMenu.map(i=>events[i]),eventMenu[0],eventMenu);opts('weather',LW.skies,C.weather);opts('season',LW.seasons,C.season)
opts('listen',ears,C.ear);opts('channel',channelNames,C.channel);opts('route',['Wherever they are needed',...cities],-1,[-1,...cities.map((_,i)=>i)]);opts('place',city.places.map(p=>p[0]),0)
try{const v=localStorage.getItem(storeKey);if(v)take(JSON.parse(v))}catch{storage=false}
$('fleet').replaceChildren(...S.units.map((u,i)=>{const e=document.createElement('button');e.innerHTML='<b></b><span></span><time></time>';e.onclick=()=>{picked=i;hud()};return e}))
change('camera',selectCam);change('weather',w=>{setSky(w);hud()});change('season',i=>{C.season=i;S.sun=sin((S.time/86400-.25)*tau)+[0,.13,0,-.15][i];hud()})
$('hour').oninput=e=>{setTime(+e.target.value);hud()}
click('turnWind',()=>{wind(breeze(true));toast('The wind is turning. The ship turns with it.');hud()})
click('setScene',()=>playScene(+$('preset').value));click('trigger',()=>playEvent(+$('event').value))
for(const [id,f] of Object.entries({evolve:v=>{C.auto=v;S.weatherAt=S.t+60},clockrun:v=>S.clockOn=v,extended:v=>C.extended=v,cuts:v=>C.cuts=v,subs:v=>{C.subs=v;if(!v)$('caption').hidden=true},gentle:v=>C.reduced=v,shut:v=>{S.shut=v;log(v?'You closed the airspace.':'You opened the airspace.');toast(v?'Airspace closed. Everyone stays where they are.':'Airspace open again')}}))$(id).onchange=e=>{f(e.target.checked);hud()}
$('subs').checked=C.subs
click('send',()=>send(picked));click('goIn',()=>selectCam(camID===4?0:4))
$('cutArt').onclick=e=>{const b=e.target.getBoundingClientRect(),x=((e.clientX-b.left)/b.width*270-5)/12,y=(49-(e.clientY-b.top)/b.height*104)/12,go=()=>{zoom=2.5;seatOn=null;seat.x=clamp(x,2,18.5);seat.y=clamp(y,-3.5,3)};if(camID===4)go();else{selectCam(4);const w=way;if(w){const f=w.go;w.go=()=>{f();go()}}else go()}}
click('watch',()=>watchUnit(picked));click('clearIn',()=>{clearIn();hud()});click('clearOut',()=>{clearOut();hud()})
change('route',i=>{S.nextRoute=i;toast(i<0?'Parcels go where they are needed':'The next parcels go to '+cities[i]);hud()});click('rush',()=>{event(11);toast('A mountain of parcels is on its way up');hud()})
click('roof',()=>{peek=!peek;if(peek){cut(0);zoom=3.1;const at=new V(-12.6,1.2,-1.2);anchor=()=>at;el=.86;toast('The roof is off. Watch the belts.')}else selectCam(0);hud()})
change('place',lookAt);click('lookThere',()=>lookAt(+$('place').value));click('backUp',()=>selectCam(0))
$('mapArt').onclick=e=>{const r=e.target.getBoundingClientRect(),cut=max(0,(190-270*r.height/r.width)/2),x=((e.clientX-r.left)/r.width*270-135)/MK,z=((e.clientY-r.top)/r.height*(190-2*cut)+cut-95)/MK;if(abs(x)<19&&abs(z)<14)return selectCam(0);let i=-1,m=13;city.places.forEach((p,k)=>{const d=hypot(p[1]*.72-x,p[2]*.72-z);if(d<m){m=d;i=k}});if(i>=0){$('place').value=i;lookAt(i)}else{cut(0);cityLook=true;roam.set(x,G+3,z);zoom=1.45;toast('Looking down at the city. Press 0 to come back.')}}
change('listen',i=>C.ear=i);change('channel',i=>{C.channel=i;waiting.length=0;hud()})
for(const [id,k] of [['vol','vol'],...['ships','machines','weather','city','music','speech'].map(k=>['mix-'+k,k])])LW.slider(id,()=>C.mix[k],v=>C.mix[k]=v)
LW.speakersMenu()
click('left',()=>{if(camID===4){seat.a=clamp(seat.a+.31,-.62,.62);return}if(camID)selectCam(0);az+=PI/4});click('right',()=>{if(camID===4){seat.a=clamp(seat.a-.31,-.62,.62);return}if(camID)selectCam(0);az-=PI/4})
click('pixel',()=>{C.raw=false;size();hud()});click('raw',()=>{C.raw=true;size();hud()})
click('plus',()=>zoomBy(1.18));click('minus',()=>zoomBy(1/1.18))
click('cardClose',hideCard);click('cardDo',()=>inspecting?.()[2]?.[1]());click('cardGo',()=>{const f=inspecting.go;hideCard();f()})
click('sound',async()=>{
 try{sound??=initAudio();enabled=!enabled;if(enabled){await sound.ctx.resume();sound.update();fx('bell',15,1,4,.56);if(!waiting.length)say(3,-1,'met',LW.skies[C.weather]+' over the city')}else{window.speechSynthesis?.cancel();sound.update()}}catch{enabled=false;toast('Sound could not start in this browser')}
 LW.sound(enabled)})
document.documentElement.classList.toggle('dark',!!C.dark);click('theme',()=>{C.dark=document.documentElement.classList.toggle('dark');LW.theme(C.dark)})
click('shot',()=>{draw(0);const a=document.createElement('a');a.download='Up-Ship-'+LW.hm(minutes()).replace(':','')+'.png';a.href=artPhoto(canvas);a.click()})
click('save',()=>save(true));LW.fresh('port',()=>{resetting=true;localStorage.removeItem(storeKey)})
LW.files({name:'Up-Ship',place:'port',day:()=>S.day,data,check:d=>{const was=S,p=JSON.stringify(C);try{take(JSON.parse(JSON.stringify(d)));return true}catch{return false}finally{S=was;Object.assign(C,JSON.parse(p))}},take:d=>{take(d);LW.go(1);size();selectCam(0);save();hud();text('saveNote','Opened. Day '+S.day+', '+LW.hm(minutes())+'.')}})
function theater(on){
 cinema=on;cutAt=0;shots=[];hideCard();document.body.classList.toggle('cine',on)
 if(on)document.documentElement.requestFullscreen?.().catch(()=>{});else{if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});selectCam(0)}
}
click('cinema',()=>theater(true));click('exit',()=>theater(false));document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&cinema)theater(false)})
const pointers=new Map;let moved=0
canvas.onpointerdown=e=>{if(e.button&&e.pointerType==='mouse')return;canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);moved=pointers.size>1?80:0}
canvas.onpointermove=e=>{const p=pointers.get(e.pointerId);if(!p)return;pointers.set(e.pointerId,e);const dx=e.clientX-p.clientX,dy=e.clientY-p.clientY;moved+=abs(dx)+abs(dy);if(pointers.size>1||moved<4)return;wake();freeHere();turnBy(dx,dy)}
canvas.onpointercancel=e=>pointers.delete(e.pointerId)
canvas.onpointerup=e=>{
 if(!pointers.delete(e.pointerId)||moved>5||cinema)return
 const r=canvas.getBoundingClientRect(),q=new V;let best=1e9,hit=null
 const test=(x,y,z,reach,make)=>{q.set(x,y,z).project(view);if(abs(q.z)>1)return;const d=hypot((q.x+1)*r.width/2-e.clientX+r.left,(1-q.y)*r.height/2-e.clientY+r.top);if(d<reach&&d<best){best=d;hit=make}}
 const spot=(x,y,z,reach,make)=>{real(x,y,z,tmpAt);test(tmpAt.x,tmpAt.y,tmpAt.z,reach,make)}
 if(camID===4){cast.forEach((p,i)=>{tmpAt.set(p.x,p.y+.35,p.z).applyMatrix4(den.matrixWorld);test(tmpAt.x,tmpAt.y,tmpAt.z,26,()=>Object.assign(()=>{const c=cast[i];return c&&c.name===p.name?[c.name,c.job]:null},{go:()=>{seatOn=i;zoom=3.2;toast('With '+(p.name==='Passenger'?'a passenger':p.name)+'. Press 0 to go back outside.')}}))})
 }else if(port.visible){test(16.6,4.6,-3.1,24,'wind');if(S.air>=0)for(let n=1;n<20;n+=2.5)test(...shipPoint(n*sx[S.air]),30,()=>{picked=S.air;horn(S.air);return unitCard(S.air)});for(const u of S.units)if(!A.includes(u.id)&&u.state!=='Away')test(u.x,u.y+(u.id===3?1:0),u.z,22,()=>{picked=u.id;return unitCard(u.id)})
  for(const p of S.roster)if(!(p.action==='Off shift'&&p.aboard)){const [x,z]=walkOf(p);test(x,p.y+.7,z,11,()=>personCard(p))}}
 if(inside()&&!hit&&camID!==4){city.trains.forEach(t=>{if(t.on)spot(t.x,t.y+1,t.z,30,()=>cityCard('City train',()=>t.stopped?'Waiting under the lift for the next passengers.':'On the way to the port station and out again.',()=>t.on?real(t.x,t.y+1,t.z,tmpAt):null,2.2))});city.boats.forEach(b=>spot(b.x,G-1,b.z,24,()=>cityCard({barge:'Barge',tour:'Tour boat',row:'Rowing boat'}[b.k],{barge:'Carries sand and coal through the city.',tour:'Two hours round the old town, with music.',row:'In no hurry at all.'}[b.k],()=>real(b.x,G+1,b.z,tmpAt),3)));city.vehicles.forEach(v=>{const p=v.path.at(v.s),x=p.x,z=p.z;if(v.kind==='tram')spot(x,G+1.4,z,20,()=>cityCard('Tram','Goes round the old town all day.',()=>{const p=v.path.at(v.s);return real(p.x,G+1.4,p.z,tmpAt)},3))})
  city.places.forEach(([name,x,z,about])=>spot(x,G+3,z,34,()=>cityCard(name,about,()=>real(x,G+3,z,tmpAt),1.8)))}
 if(hit==='wind'){$('turnWind').click();return}
 if(hit){inspecting=hit();$('card').hidden=false;cardText();hud()}else hideCard()
}
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||document.querySelector('dialog[open]'))return;if(e.key==='Escape')hideCard()})
let last=performance.now(),uiAt=0,soundAt=0,first=true
document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden){save();if(enabled)sound.ctx.suspend()}else if(enabled)sound.ctx.resume()})
function step(dt){let left=dt;while(left>1e-4){const q=min(.05,left);tick(q);left-=q}S.cold=max(S.snow,C.season===3?.6:0)}
function loop(now){
 requestAnimationFrame(loop)
 const dt=clamp((now-last)/1000,0,.25);last=now
 if(!LW.paused)step(dt*LW.rate)
 direct(now);draw(dt);speakNext(now)
 if(enabled&&now>soundAt){sound.update();soundAt=now+45}
 if(now-uiAt>160){hud();uiAt=now}
 if(first){first=false;$('loading').hidden=true}
}
LW.speed((rate,off)=>{if(enabled)sound.update();if(off)window.speechSynthesis?.cancel()});LW.sound(false);LW.theme(C.dark);size();new ResizeObserver(size).observe($('scene'));addEventListener('resize',size)
if(!storage)text('saveNote','The last save could not be read, so this is a fresh port.')
step(.05);selectCam(0)
// The whole island on the home page, and your own view back when you step inside
LW.home({kept:[()=>C.raw,k=>C.raw=k],view:[()=>{if(way&&!way.done){const f=way.go;way=null;f()}return {camID,az,el,zoom,anchor,cityLook,seatOn,seat:{...seat},roam:roam.clone(),free:free.clone()}},v=>{if(v.camID===4)aloft=farOff();cut(v.camID);({az,el,zoom,anchor,cityLook,seatOn}=v);Object.assign(seat,v.seat);roam.copy(v.roam);free.copy(v.free)}],
 front(){way=null;cut(0);C.raw=false},after(){leap=true;size()}})
hud();requestAnimationFrame(loop)
