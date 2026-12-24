// world-data.js — every place, road and collectible in Emberfall Vale, as plain data.
export const WORLD = { width: 4800, height: 3200 };
export const TITLE = "Emberfall Vale — 7 Landmarks, 3 Routes & 1 Sky-Barge to Dawn";

// Quest order is the array order: carry one Ember Seed to each keeper before dawn.
export const LANDMARKS = [
  { id:"port",        name:"Lantern Port",          short:"LP", x:650,  y:2450, keeper:"Mara the Harbourmaster", icon:"⚓", color:"#ffd166",
    line:"Seven seeds, one night, courier. Light every landmark before dawn — start with my harbour lantern!" },
  { id:"pinewatch",   name:"Pinewatch Tower",       short:"PT", x:1500, y:880,  keeper:"Old Fen, Pinewatcher",   icon:"▲", color:"#7fd08a",
    line:"You climbed the Pinewood Trail! This seed will keep the tower lamp burning through the wolf-dark." },
  { id:"bell",        name:"Sunken Bell",           short:"SB", x:2380, y:1980, keeper:"Sister Wren of the Lake",icon:"♪", color:"#7fd4e8",
    line:"The bell under the lake hums when a seed nears. Listen — it is already singing for dawn." },
  { id:"observatory", name:"Glass Dune Observatory",short:"GO", x:3680, y:2120, keeper:"Astrologer Qamar",       icon:"✦", color:"#f2b879",
    line:"Through my glass dome I saw your lantern crossing the dunes. The stars approve of your route." },
  { id:"frostspire",  name:"Frostspire",            short:"FS", x:3950, y:620,  keeper:"Yrsa of the High Snow",  icon:"❄", color:"#dcefff",
    line:"Few couriers reach the spire on foot. This seed will melt a path for spring itself." },
  { id:"forge",       name:"Ember Forge",           short:"EF", x:4280, y:2780, keeper:"Borin the Ember-Smith",  icon:"♨", color:"#ff8c5a",
    line:"Mind the ash-wolves, courier. Set the seed in the forge-heart and watch the mountain breathe fire." },
  { id:"dock",        name:"Sky-Barge Dock",        short:"SD", x:2720, y:1080, keeper:"Captain Lume",           icon:"⛵", color:"#e8a2ff",
    line:"Last seed, last lantern. Plant it here and the whole vale sails into dawn together!" },
];

// Three named ways across the vale; each is a polyline the roads are drawn along.
export const ROUTES = [
  { name:"Coastal Road",  color:"#e8d8a8", width:34, points:[[650,2450],[1150,2620],[1750,2480],[2380,1980],[3000,2280],[3680,2120],[4050,2500],[4280,2780]] },
  { name:"Pinewood Trail",color:"#c9a86a", width:26, points:[[650,2450],[900,1900],[1200,1350],[1500,880],[2050,900],[2720,1080],[3350,820],[3950,620]] },
  { name:"Ember Pass",    color:"#d98a5a", width:28, points:[[2380,1980],[2720,1080],[3200,1450],[3680,2120],[3950,620],[4280,2780]] },
];

// 20 Dawn Shards hidden off the roads, for couriers who wander.
export const SHARD_SPOTS = [
  [520,1700],[980,1150],[1350,2050],[1750,1550],[1980,620],[2250,1420],[2620,2480],[2950,1750],
  [3150,1050],[3400,2620],[3550,1580],[3820,1180],[4120,1750],[4450,2250],[4550,2950],[1050,2920],
  [2050,2850],[2900,2950],[1600,420],[4300,420],
];

// Wolf packs: forest, dunes and ember fields.
export const WOLF_HOMES = [
  [1250,1050],[1700,1150],[1400,700],[3300,1900],[3900,2400],[4050,2950],[4500,2600],[3100,1350],
];

export const LAKE = { x:2380, y:1720, rx:560, ry:340 };
export const RIVER = [[2380,1400],[2250,1050],[2050,760],[1750,520],[1400,300],[1100,60]];

export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export function distanceBetween(ax, ay, bx, by) { return Math.hypot(bx - ax, by - ay); }
export function metresBetween(ax, ay, bx, by) { return Math.round(distanceBetween(ax, ay, bx, by) / 10); }

// Which biome a world point belongs to — drives colour, collision and weather.
export function biomeAt(x, y) {
  const coast = 380 + Math.sin(y * 0.0021) * 130 + Math.sin(y * 0.007) * 40;
  if (x < coast) return "sea";
  if (x < coast + 150) return "sand";
  const lakeD = ((x - LAKE.x) / LAKE.rx) ** 2 + ((y - LAKE.y) / LAKE.ry) ** 2;
  if (lakeD < 0.82) return "lake";
  if (lakeD < 1.12) return "shore";
  for (let i = 0; i < RIVER.length - 1; i++) {
    const [ax, ay] = RIVER[i], [bx, by] = RIVER[i + 1];
    const t = Math.max(0, Math.min(1, ((x-ax)*(bx-ax)+(y-ay)*(by-ay)) / ((bx-ax)**2+(by-ay)**2)));
    if (Math.hypot(x-(ax+(bx-ax)*t), y-(ay+(by-ay)*t)) < 55) return "river";
  }
  if (distanceBetween(x, y, 3950, 620) < 780 || (y < 620 && x > 3100)) return "snow";
  if (x > 3750 && y > 2250) return "ember";
  if (x > 2950 && y > 1400 && y < 2750) return "dunes";
  const forestD = ((x - 1500) / 950) ** 2 + ((y - 950) / 720) ** 2;
  if (forestD < 1) return "forest";
  if (y < 700) return "highland";
  return "meadow";
}
export const BIOME_COLORS = {
  sea:"#2e7fb8", sand:"#ecd9a0", lake:"#3d9bc4", shore:"#e6d49a", river:"#4aa8cc",
  snow:"#eef4fb", ember:"#5a3a34", dunes:"#e8b96e", forest:"#4e8a4a", highland:"#8fae6b", meadow:"#77b85e",
};
export function isDeepWater(b) { return b === "sea" || b === "lake"; }
export function isMountain(x, y) {
  // Frostspire's peak and the ember crags block everyone; paths wind around them.
  return distanceBetween(x, y, 3950, 470) < 230 || distanceBetween(x, y, 4520, 2620) < 200;
}
