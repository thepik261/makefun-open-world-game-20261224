// hud-minimap-and-map.js — quest panel, compass, minimap, full map and title/help screens.
import { WORLD, LANDMARKS, ROUTES, TITLE, biomeAt, BIOME_COLORS } from "./world-data.js";
import { questHeadline, questDistanceMetres, currentTarget, wrapText } from "./quest-and-dialogue.js";

function panel(ctx, x, y, w, h, stroke = "rgba(255,209,102,.75)") {
  ctx.fillStyle = "rgba(13,20,28,.82)";
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = 2.5; ctx.stroke();
}
export function dawnClockText(state) {
  const mins = Math.max(0, Math.round((1 - state.dayT) * 480));
  return `${Math.floor(mins/60)}:${String(mins%60).padStart(2,"0")} to dawn`;
}

export function drawQuestPanel(ctx, state) {
  ctx.save(); panel(ctx, 16, 14, 402, 132);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd166"; ctx.font = "800 19px system-ui,sans-serif";
  ctx.fillText(`✦ QUEST · Seeds ${state.delivered.length}/7`, 34, 44);
  ctx.fillStyle = "#ffffff"; ctx.font = "700 22px system-ui,sans-serif";
  wrapText(ctx, questHeadline(state), 34, 76, 368, 27);
  const t = currentTarget(state);
  ctx.font = "700 20px system-ui,sans-serif"; ctx.fillStyle = "#aef2ff";
  ctx.fillText(t ? `➤ ${questDistanceMetres(state)} m   ·   ${dawnClockText(state)}` : dawnClockText(state), 34, 132);
  // Seed pips, one per landmark, top-right of the panel.
  LANDMARKS.forEach((lm, i) => {
    ctx.fillStyle = state.delivered.includes(lm.id) ? "#ffd166" : "rgba(255,255,255,.22)";
    ctx.strokeStyle = lm.color; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(268 + i * 20, 38, 7.5, 0, 7); ctx.fill(); ctx.stroke();
  });
  ctx.restore();
}

export function drawHeartsStaminaAndShards(ctx, state) {
  ctx.save();
  panel(ctx, 16, 158, 402, 52, "rgba(255,255,255,.35)");
  ctx.textAlign = "left"; ctx.font = "800 24px system-ui,sans-serif";
  let hearts = "";
  for (let i = 0; i < 5; i++) hearts += i < state.player.health ? "♥" : "♡";
  ctx.fillStyle = "#ff7a90"; ctx.fillText(hearts, 32, 193);
  ctx.fillStyle = "#ffe98a"; ctx.font = "800 21px system-ui,sans-serif";
  const got = state.shards.filter(s => s.taken).length;
  ctx.fillText(`◆ Dawn Shards ${got}/20`, 196, 192);
  // Stamina bar.
  ctx.fillStyle = "rgba(255,255,255,.22)"; ctx.beginPath(); ctx.roundRect(32, 198, 150, 8, 4); ctx.fill();
  ctx.fillStyle = "#7fd08a"; ctx.beginPath(); ctx.roundRect(32, 198, 150 * state.player.stamina/100, 8, 4); ctx.fill();
  ctx.restore();
}

export function drawCompass(ctx, state) {
  const t = currentTarget(state);
  ctx.save(); panel(ctx, 470, 14, 340, 46, "rgba(255,255,255,.35)");
  ctx.textAlign = "center"; ctx.font = "800 21px system-ui,sans-serif";
  const dirs = ["W","NW","N","NE","E","SE","S","SW"];
  dirs.forEach((d, i) => {
    ctx.fillStyle = d === "N" ? "#ffd166" : "rgba(255,255,255,.75)";
    ctx.fillText(d, 505 + i*39, 45);
  });
  if (t) {
    const ang = Math.atan2(t.y - state.player.y, t.x - state.player.x); // 0=E, -PI/2=N
    const frac = ((ang + Math.PI) / (2*Math.PI)); // W..E across the strip roughly
    const x = 492 + frac * 296;
    ctx.fillStyle = "#ffd166";
    ctx.beginPath(); ctx.moveTo(x, 18); ctx.lineTo(x-8, 6+14); ctx.lineTo(x+8, 20); ctx.closePath(); ctx.fill();
    ctx.font = "800 15px system-ui,sans-serif"; ctx.fillText("✦", x, 58 - 14);
  }
  ctx.restore();
}

// Shared world->map projection so minimap and full map always match the world.
function paintMapTerrain(ctx, mx, my, mw, mh) {
  const cell = 8;
  for (let py = 0; py < mh; py += cell) for (let px = 0; px < mw; px += cell) {
    const wx = px/mw * WORLD.width, wy = py/mh * WORLD.height;
    ctx.fillStyle = BIOME_COLORS[biomeAt(wx, wy)];
    ctx.fillRect(mx+px, my+py, cell+1, cell+1);
  }
}
function mapPoint(mx, my, mw, mh, x, y) { return { x: mx + x/WORLD.width*mw, y: my + y/WORLD.height*mh }; }
function paintRoutesOnMap(ctx, mx, my, mw, mh, labels) {
  ctx.save(); ctx.lineJoin = ctx.lineCap = "round";
  for (const route of ROUTES) {
    ctx.strokeStyle = "rgba(70,48,28,.8)"; ctx.lineWidth = labels ? 7 : 4;
    ctx.beginPath(); route.points.forEach(([x,y],i)=>{ const p = mapPoint(mx,my,mw,mh,x,y); i ? ctx.lineTo(p.x,p.y) : ctx.moveTo(p.x,p.y); }); ctx.stroke();
    ctx.strokeStyle = route.color; ctx.lineWidth = labels ? 4 : 2.2;
    ctx.beginPath(); route.points.forEach(([x,y],i)=>{ const p = mapPoint(mx,my,mw,mh,x,y); i ? ctx.lineTo(p.x,p.y) : ctx.moveTo(p.x,p.y); }); ctx.stroke();
  }
  if (labels) {
    ctx.font = "800 19px system-ui,sans-serif"; ctx.textAlign = "center";
    const spots = [[1180,2760,"Coastal Road"],[1180,1080,"Pinewood Trail"],[3260,1620,"Ember Pass"]];
    for (const [x,y,name] of spots) {
      const p = mapPoint(mx,my,mw,mh,x,y), w = ctx.measureText(name).width + 20;
      ctx.fillStyle = "rgba(13,20,28,.85)"; ctx.beginPath(); ctx.roundRect(p.x-w/2,p.y-16,w,32,16); ctx.fill();
      ctx.strokeStyle = "#e8d8a8"; ctx.lineWidth=2; ctx.stroke();
      ctx.fillStyle = "#ffe9b0"; ctx.fillText(name, p.x, p.y+7);
    }
  }
  ctx.restore();
}
function paintQuestLineOnMap(ctx, state, mx, my, mw, mh, time) {
  const t = currentTarget(state); if (!t) return;
  const a = mapPoint(mx,my,mw,mh,state.player.x,state.player.y);
  const b = mapPoint(mx,my,mw,mh,t.x,t.y);
  ctx.save(); ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 4;
  ctx.setLineDash([12,9]); ctx.lineDashOffset = -time*50;
  ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(b.x,b.y,10+Math.sin(time*5)*3,0,7); ctx.fill();
  ctx.restore();
}

export function drawMinimap(ctx, state) {
  const mx = 1012, my = 14, mw = 252, mh = 196;
  ctx.save(); panel(ctx, mx-8, my-8, mw+16, mh+44);
  ctx.save(); ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 10); ctx.clip();
  paintMapTerrain(ctx, mx, my, mw, mh);
  paintRoutesOnMap(ctx, mx, my, mw, mh, false);
  paintQuestLineOnMap(ctx, state, mx, my, mw, mh, state.time);
  for (const lm of LANDMARKS) {
    const p = mapPoint(mx,my,mw,mh,lm.x,lm.y);
    ctx.fillStyle = state.delivered.includes(lm.id) ? "#ffd166" : "#fff";
    ctx.strokeStyle = "#33404f"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(p.x,p.y,11,0,7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#22303e"; ctx.font = "900 11px system-ui,sans-serif"; ctx.textAlign="center";
    ctx.fillText(lm.short, p.x, p.y+4);
  }
  // Barge + player arrow.
  const bp = mapPoint(mx,my,mw,mh,state.barge.x,state.barge.y);
  ctx.font = "17px system-ui,sans-serif"; ctx.fillText("⛵", bp.x, bp.y+6);
  const pp = mapPoint(mx,my,mw,mh,state.player.x,state.player.y);
  const ang = Math.atan2(state.player.vy || 0.001, (state.player.vx || 0) + (state.player.dirX||1)*0.001);
  ctx.save(); ctx.translate(pp.x, pp.y); ctx.rotate(state.player.moving ? ang : (state.player.dirX<0?Math.PI:0));
  ctx.fillStyle = "#e84f6a"; ctx.strokeStyle="#fff"; ctx.lineWidth=2.5;
  ctx.beginPath(); ctx.moveTo(14,0); ctx.lineTo(-9,-8); ctx.lineTo(-5,0); ctx.lineTo(-9,8); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.restore();
  ctx.fillStyle = "#fff"; ctx.font = "800 18px system-ui,sans-serif"; ctx.textAlign="left";
  ctx.fillText("MAP  ·  M = full map", mx+2, my+mh+30);
  ctx.fillStyle = "#ffd166"; ctx.textAlign="right"; ctx.fillText("N ↑", mx+mw-2, my+mh+30);
  ctx.restore();
}

// Edge arrow pointing at the quest target when it is off-screen, with metres.
export function drawTargetEdgeArrow(ctx, state, cam) {
  const t = currentTarget(state); if (!t) return;
  const sx = (t.x - cam.x)*cam.zoom + 640, sy = (t.y - cam.y)*cam.zoom + 360;
  if (sx > 60 && sx < 1220 && sy > 36 && sy < 640) return;
  const cx = Math.max(90, Math.min(1190, sx)), cy = Math.max(120, Math.min(600, sy));
  const ang = Math.atan2(sy-360, sx-640);
  ctx.save(); ctx.translate(cx, cy);
  ctx.fillStyle = "rgba(13,20,28,.88)"; ctx.beginPath(); ctx.roundRect(-86,-30,172,60,16); ctx.fill();
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth=3; ctx.stroke();
  ctx.save(); ctx.rotate(ang); ctx.fillStyle="#ffd166";
  ctx.beginPath(); ctx.moveTo(-58,0); ctx.lineTo(-78,-11); ctx.lineTo(-72,0); ctx.lineTo(-78,11); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.fillStyle="#fff"; ctx.font="800 20px system-ui,sans-serif"; ctx.textAlign="center";
  ctx.fillText(`${t.short} ${questDistanceMetres(state)} m`, 16, 8);
  ctx.restore();
}

export function drawFullMap(ctx, state) {
  ctx.save();
  ctx.fillStyle = "#0a1018"; ctx.fillRect(0,0,1280,720);
  ctx.textAlign = "center"; ctx.fillStyle = "#ffd166"; ctx.font = "900 34px system-ui,sans-serif";
  ctx.fillText("🗺  EMBERFALL VALE — 7 Landmarks · 3 Routes", 640, 52);
  const mx = 90, my = 74, mw = 900, mh = 600;
  ctx.save(); ctx.beginPath(); ctx.roundRect(mx,my,mw,mh,16); ctx.clip();
  paintMapTerrain(ctx, mx, my, mw, mh);
  paintRoutesOnMap(ctx, mx, my, mw, mh, true);
  paintQuestLineOnMap(ctx, state, mx, my, mw, mh, state.time);
  for (const s of state.shards) if (!s.taken) {
    const p = mapPoint(mx,my,mw,mh,s.x,s.y);
    ctx.fillStyle = "#ffe98a"; ctx.beginPath(); ctx.arc(p.x,p.y,4.5,0,7); ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth=3; ctx.beginPath(); ctx.roundRect(mx,my,mw,mh,16); ctx.stroke();
  for (const lm of LANDMARKS) {
    const p = mapPoint(mx,my,mw,mh,lm.x,lm.y);
    const done = state.delivered.includes(lm.id), isTarget = currentTarget(state)?.id === lm.id;
    ctx.fillStyle = done ? "#ffd166" : isTarget ? "#e84f6a" : "#ffffff";
    ctx.strokeStyle = "#22303e"; ctx.lineWidth=3;
    ctx.beginPath(); ctx.arc(p.x,p.y,17,0,7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#22303e"; ctx.font="900 15px system-ui,sans-serif"; ctx.textAlign="center";
    ctx.fillText(done ? "✓" : lm.short, p.x, p.y+6);
    ctx.font="800 19px system-ui,sans-serif";
    const label = `${lm.icon} ${lm.name}`, w = ctx.measureText(label).width + 20;
    const lx = Math.max(mx+w/2+4, Math.min(mx+mw-w/2-4, p.x)), ly = p.y - 34;
    ctx.fillStyle="rgba(13,20,28,.88)"; ctx.beginPath(); ctx.roundRect(lx-w/2,ly-17,w,34,17); ctx.fill();
    ctx.strokeStyle=lm.color; ctx.lineWidth=2.5; ctx.stroke();
    ctx.fillStyle="#fff"; ctx.fillText(label, lx, ly+7);
  }
  const pp = mapPoint(mx,my,mw,mh,state.player.x,state.player.y);
  ctx.fillStyle="#e84f6a"; ctx.strokeStyle="#fff"; ctx.lineWidth=3;
  ctx.beginPath(); ctx.arc(pp.x,pp.y,11,0,7); ctx.fill(); ctx.stroke();
  ctx.fillStyle="#fff"; ctx.font="800 17px system-ui,sans-serif"; ctx.fillText("YOU", pp.x, pp.y-18);
  // Legend.
  panel(ctx, 1010, 74, 244, 600);
  ctx.textAlign="left"; ctx.fillStyle="#ffd166"; ctx.font="900 23px system-ui,sans-serif";
  ctx.fillText("LEGEND", 1034, 116);
  const rows = [
    ["●  Landmark (✓ = lit)", "#ffffff"], ["✦  Quest target + route", "#ffd166"],
    ["◆  Dawn Shard (20)", "#ffe98a"], ["⛵  Sky-Barge", "#e8a2ff"],
    ["—  Coastal Road", "#e8d8a8"], ["—  Pinewood Trail", "#c9a86a"], ["—  Ember Pass", "#d98a5a"],
    ["♥  Wolves: F = flare", "#ff7a90"],
  ];
  rows.forEach(([text,col],i)=>{ ctx.fillStyle=col; ctx.font="700 19px system-ui,sans-serif";
    wrapText(ctx, text, 1034, 158 + i*52, 205, 24); });
  ctx.fillStyle="#aef2ff"; ctx.font="800 19px system-ui,sans-serif";
  wrapText(ctx, `Seeds ${state.delivered.length}/7 · ${questDistanceMetres(state)} m to target`, 1034, 592, 205, 25);
  ctx.fillStyle="#fff"; ctx.font="700 18px system-ui,sans-serif";
  ctx.fillText("M / Esc — close map", 1034, 650);
  ctx.restore();
}

export function drawBottomControlBar(ctx, state) {
  ctx.save();
  ctx.fillStyle = "rgba(13,20,28,.85)"; ctx.fillRect(0, 682, 1280, 38);
  ctx.fillStyle = "#ffd166"; ctx.fillRect(0, 682, 1280, 2.5);
  ctx.fillStyle = "#ffffff"; ctx.font = "700 19px system-ui,sans-serif"; ctx.textAlign = "center";
  ctx.fillText(state.riding
    ? "⛵ RIDING SKY-BARGE   ·   WASD steer   ·   E alight   ·   M map   ·   H help   ·   click = waypoint"
    : "WASD move  ·  Shift sprint  ·  Space hop  ·  E board / deliver  ·  F lantern flare  ·  M map  ·  H help  ·  click = waypoint", 640, 708);
  ctx.restore();
}

export function drawToast(ctx, state) {
  if (!state.toast || state.toastTimer <= 0) return;
  ctx.save(); ctx.font = "700 21px system-ui,sans-serif"; ctx.textAlign="center";
  const w = Math.min(1060, ctx.measureText(state.toast).width + 44);
  panel(ctx, 640-w/2, 612, w, 46, "rgba(174,242,255,.8)");
  ctx.fillStyle = "#fff"; ctx.fillText(state.toast, 640, 642);
  ctx.restore();
}

export function drawStartScreen(ctx, state) {
  ctx.save();
  ctx.fillStyle = "rgba(10,16,26,.62)"; ctx.fillRect(0,0,1280,720);
  panel(ctx, 240, 92, 800, 500);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd166"; ctx.font = "900 52px system-ui,sans-serif";
  ctx.fillText("🏮 EMBERFALL VALE", 640, 172);
  ctx.fillStyle = "#ffffff"; ctx.font = "800 27px system-ui,sans-serif";
  ctx.fillText("7 Landmarks, 3 Routes & 1 Sky-Barge to Dawn", 640, 216);
  ctx.font = "500 22px system-ui,sans-serif"; ctx.fillStyle = "#dfeaf2";
  wrapText(ctx, "You are the lantern courier. Carry 7 Ember Seeds across coast, pine forest, glass dunes, snow and ember fields — on foot or by Sky-Barge — and light every landmark before dawn. Dodge wolves with your lantern flare, hunt 20 Dawn Shards off the roads, and choose your route: Coastal Road, Pinewood Trail or Ember Pass.", 330, 262, 620, 31);
  ctx.fillStyle = "#aef2ff"; ctx.font = "700 21px system-ui,sans-serif";
  ctx.fillText("WASD move · Shift sprint · Space hop · E board/deliver", 640, 420);
  ctx.fillText("F flare · M map · H help · N sound · click = waypoint", 640, 452);
  const pulse = 1 + Math.sin(state.time*4)*0.03;
  ctx.save(); ctx.translate(640, 522); ctx.scale(pulse, pulse);
  ctx.fillStyle = "#e84f6a"; ctx.beginPath(); ctx.roundRect(-190,-34,380,68,34); ctx.fill();
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth=3.5; ctx.stroke();
  ctx.fillStyle = "#fff"; ctx.font = "900 29px system-ui,sans-serif";
  ctx.fillText("▶  START — Enter / Click", 0, 11); ctx.restore();
  ctx.restore();
}

export function drawHelpOverlay(ctx) {
  ctx.save(); ctx.fillStyle = "rgba(10,16,26,.78)"; ctx.fillRect(0,0,1280,720);
  panel(ctx, 300, 110, 680, 500);
  ctx.textAlign="center"; ctx.fillStyle="#ffd166"; ctx.font="900 36px system-ui,sans-serif";
  ctx.fillText("HOW TO PLAY", 640, 168);
  ctx.textAlign="left"; ctx.fillStyle="#fff"; ctx.font="600 22px system-ui,sans-serif";
  const lines = [
    "🎯  Deliver 7 Ember Seeds, one per landmark, before dawn.",
    "🚶  WASD / arrows move · Shift sprint · Space hop-dodge.",
    "⛵  E boards the Sky-Barge: fast, floats shallows,",
    "       but cannot enter pine forest or deep snow.",
    "🏮  F = lantern flare — scares wolves away.",
    "🗺  M = full map · click sets a waypoint · H = help.",
    "◆   20 Dawn Shards hide off-route. ♥ = health (5).",
    "🌙  Night falls, then dawn: finish all 7 to win!",
  ];
  lines.forEach((l,i)=>ctx.fillText(l, 348, 222 + i*44));
  ctx.textAlign="center"; ctx.fillStyle="#aef2ff"; ctx.font="800 21px system-ui,sans-serif";
  ctx.fillText("H / Esc — back to the vale", 640, 582);
  ctx.restore();
}

export function drawEndScreen(ctx, state) {
  ctx.save(); ctx.fillStyle = "rgba(10,16,26,.66)"; ctx.fillRect(0,0,1280,720);
  panel(ctx, 290, 150, 700, 420);
  ctx.textAlign="center";
  if (state.mode === "won") {
    ctx.fillStyle="#ffd166"; ctx.font="900 48px system-ui,sans-serif";
    ctx.fillText("🌅 DAWN BREAKS — YOU WIN!", 640, 232);
    ctx.fillStyle="#fff"; ctx.font="700 26px system-ui,sans-serif";
    const s = state.winStats || { minutes:0, seconds:0, shards:0, metres:0 };
    ctx.fillText("All 7 landmarks lit across Emberfall Vale.", 640, 286);
    ctx.fillText(`Time ${s.minutes}:${String(s.seconds).padStart(2,"0")}  ·  ◆ Shards ${s.shards}/20  ·  ${s.metres} m travelled`, 640, 336);
    ctx.fillStyle="#aef2ff"; ctx.font="600 22px system-ui,sans-serif";
    ctx.fillText("Try a faster route: Coastal Road, Pinewood Trail or Ember Pass?", 640, 388);
  } else {
    ctx.fillStyle="#ffd166"; ctx.font="900 44px system-ui,sans-serif";
    ctx.fillText("🌅 DAWN CAME FIRST", 640, 232);
    ctx.fillStyle="#fff"; ctx.font="700 26px system-ui,sans-serif";
    ctx.fillText(`You lit ${state.delivered.length} / 7 lanterns. The vale thanks you anyway.`, 640, 292);
    ctx.fillStyle="#aef2ff"; ctx.font="600 22px system-ui,sans-serif";
    ctx.fillText("Tip: ride the Sky-Barge on open ground, walk the forest trails.", 640, 344);
  }
  ctx.fillStyle="#e84f6a"; ctx.beginPath(); ctx.roundRect(450,440,380,64,32); ctx.fill();
  ctx.strokeStyle="#ffd166"; ctx.lineWidth=3.5; ctx.stroke();
  ctx.fillStyle="#fff"; ctx.font="900 27px system-ui,sans-serif";
  ctx.fillText("↻  PLAY AGAIN — Enter", 640, 482);
  ctx.restore();
}
export { TITLE };
