// wolves-and-weather.js — roaming wolves, the day-to-dawn sky, and biome weather.
import { WOLF_HOMES, biomeAt, distanceBetween, seededRandom } from "./world-data.js";

export function spawnWolves() {
  return WOLF_HOMES.map(([x, y], i) => ({ x, y, homeX: x, homeY: y, vx: 0, vy: 0,
    angle: i * 1.7, scared: 0, phase: i * 2.3 }));
}

export function updateWolves(state, dt) {
  const p = state.player;
  for (const w of state.wolves) {
    const d = distanceBetween(w.x, w.y, p.x, p.y);
    w.scared = Math.max(0, w.scared - dt);
    let tx, ty, speed;
    if (w.scared > 0) { tx = w.x + (w.x - p.x); ty = w.y + (w.y - p.y); speed = 360; }
    else if (d < 430 && !state.riding) { tx = p.x; ty = p.y; speed = 238; }        // chase on foot
    else if (d < 430 && state.riding) { tx = w.homeX; ty = w.homeY; speed = 200; } // barge scares them off
    else { w.angle += dt * 0.35; tx = w.homeX + Math.cos(w.angle)*260; ty = w.homeY + Math.sin(w.angle)*190; speed = 95; }
    const dx = tx - w.x, dy = ty - w.y, len = Math.hypot(dx, dy) || 1;
    w.vx += (dx/len*speed - w.vx) * Math.min(1, dt*3);
    w.vy += (dy/len*speed - w.vy) * Math.min(1, dt*3);
    w.x += w.vx*dt; w.y += w.vy*dt;
    // A catch costs a heart and sends the courier back to the last lit landmark.
    if (d < 62 && !state.riding && w.scared <= 0 && state.mode === "play" && !state.dialogue) {
      p.health -= 1; w.scared = 3;
      state.audio?.growl();
      if (p.health <= 0) {
        p.health = 5; p.x = state.lastLandmark.x + 120; p.y = state.lastLandmark.y + 90;
        state.toast = "The wolves dragged you back to " + state.lastLandmark.name + ". Lantern up, courier!";
      } else state.toast = "A wolf snapped at you! Press F for a lantern flare, Space to hop away.";
      state.hurtFlash = 1;
    }
  }
}

export function drawWolf(ctx, w, cam, state) {
  const x = (w.x - cam.x) * cam.zoom + 640, y = (w.y - cam.y) * cam.zoom + 360;
  if (x < -140 || x > 1420 || y < -140 || y > 860) return;
  const run = Math.sin(state.time*13 + w.phase);
  ctx.save(); ctx.translate(x, y); ctx.scale(w.vx < -10 ? -1 : 1, 1);
  ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(0,16,40,10,0,0,7); ctx.fill();
  ctx.strokeStyle = "#4a5058"; ctx.lineWidth = 9; ctx.lineCap = "round";
  [[-24,run*12],[24,-run*12],[-14,-run*12],[32,run*12]].forEach(([lx,off])=>{
    ctx.beginPath(); ctx.moveTo(lx,2); ctx.lineTo(lx+off,18); ctx.stroke(); });
  ctx.fillStyle = "#5d666f"; ctx.beginPath(); ctx.ellipse(0,-8,44,21,0,0,7); ctx.fill();
  ctx.fillStyle = "#767f88"; ctx.beginPath(); ctx.ellipse(-4,-14,34,14,0,0,7); ctx.fill();
  ctx.strokeStyle = "#5d666f"; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(-40,-12); ctx.quadraticCurveTo(-66,-22+run*4,-74,-6+run*6); ctx.stroke(); // tail
  ctx.fillStyle = "#5d666f"; ctx.beginPath(); ctx.arc(44,-20,19,0,7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(54,-14); ctx.lineTo(78,-6); ctx.lineTo(54,2); ctx.closePath(); ctx.fill(); // snout
  ctx.fillStyle = "#2b2f34"; ctx.beginPath(); ctx.arc(76,-7,4.5,0,7); ctx.fill();
  ctx.fillStyle = "#4a5058";
  ctx.beginPath(); ctx.moveTo(32,-34); ctx.lineTo(38,-52); ctx.lineTo(46,-34); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(46,-34); ctx.lineTo(54,-50); ctx.lineTo(60,-32); ctx.closePath(); ctx.fill();
  ctx.fillStyle = w.scared > 0 ? "#fff" : "#ffb03a"; ctx.beginPath(); ctx.arc(48,-22,4,0,7); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(62,0); ctx.lineTo(66,8); ctx.lineTo(70,0); ctx.closePath(); ctx.fill(); // fang
  ctx.restore();
}

// Day cycle: state.dayT 0 = golden afternoon, 0.5 = deep night, 1 = dawn. ~8 minutes.
export function skyTintFor(dayT) {
  const stops = [
    [0.00, [255,190,90,0.10]], [0.28, [255,120,70,0.22]], [0.45, [24,32,72,0.52]],
    [0.72, [16,24,60,0.58]], [0.90, [255,140,90,0.25]], [1.00, [255,214,140,0.12]],
  ];
  for (let i = 0; i < stops.length - 1; i++) {
    const [t0,c0] = stops[i], [t1,c1] = stops[i+1];
    if (dayT >= t0 && dayT <= t1) {
      const f = (dayT - t0) / (t1 - t0);
      const c = c0.map((v,j)=>Math.round(v + (c1[j]-v)*f));
      return { css: `rgba(${c[0]},${c[1]},${c[2]},${c[3]/100})`, night: Math.max(0, (c[3]-18)/40) };
    }
  }
  return { css: "rgba(255,214,140,.12)", night: 0 };
}
export function drawSkyAndStars(ctx, state) {
  const sky = skyTintFor(state.dayT);
  state.nightAmount = sky.night;
  ctx.fillStyle = sky.css; ctx.fillRect(0,0,1280,720);
  if (sky.night > 0.25) {
    const rnd = seededRandom(4242);
    ctx.fillStyle = `rgba(255,255,255,${sky.night*0.85})`;
    for (let i=0;i<130;i++){ const x=rnd()*1280, y=rnd()*420;
      ctx.globalAlpha = 0.4 + Math.abs(Math.sin(state.time*2+i))*0.6;
      ctx.fillRect(x, y, 2.6, 2.6); }
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#f6efce"; ctx.beginPath(); ctx.arc(1140,86,30,0,7); ctx.fill();
    ctx.fillStyle = "rgba(24,32,72,.55)"; ctx.beginPath(); ctx.arc(1156,78,26,0,7); ctx.fill();
  }
}

// Snow at Frostspire, ember ash at the Forge, coastal rain in passing showers.
export function drawWeather(ctx, state) {
  const biome = biomeAt(state.player.x, state.player.y);
  const kind = biome === "snow" ? "snow" : biome === "ember" ? "ash"
    : (biome === "sea" || biome === "sand") && Math.sin(state.time*0.05) > 0.55 ? "rain" : null;
  if (!kind) return;
  const rnd = seededRandom(kind === "snow" ? 11 : kind === "ash" ? 22 : 33);
  ctx.save();
  for (let i = 0; i < 150; i++) {
    const seedX = rnd()*1280, seedY = rnd()*720, sp = 40 + rnd()*90;
    if (kind === "rain") {
      const x = (seedX + state.time*260) % 1280, y = (seedY + state.time*620) % 720;
      ctx.strokeStyle = "rgba(190,225,255,.55)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x-7,y+22); ctx.stroke();
    } else {
      const x = (seedX + Math.sin(state.time + i)*36 + state.time*(kind==="ash"?26:14)) % 1280;
      const y = (seedY + state.time*sp) % 720;
      ctx.fillStyle = kind === "snow" ? "rgba(255,255,255,.92)" : "rgba(255,140,70,.85)";
      ctx.beginPath(); ctx.arc(x < 0 ? x+1280 : x, y, kind==="snow" ? 3.4 : 2.8, 0, 7); ctx.fill();
    }
  }
  ctx.restore();
}
