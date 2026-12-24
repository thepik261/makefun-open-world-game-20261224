// quest-and-dialogue.js — the 7 Ember Seed deliveries, keeper dialogue, win and dawn.
import { LANDMARKS, metresBetween, distanceBetween } from "./world-data.js";

export function currentTarget(state) {
  return LANDMARKS.find(l => !state.delivered.includes(l.id)) || null;
}
export function questHeadline(state) {
  const t = currentTarget(state);
  if (!t) return "All 7 lanterns lit — dawn breaks over Emberfall Vale!";
  return `Deliver an Ember Seed to ${t.name}`;
}
export function questDistanceMetres(state) {
  const t = currentTarget(state);
  return t ? metresBetween(state.player.x, state.player.y, t.x, t.y) : 0;
}

// Walking into the target landmark opens its keeper's dialogue.
export function checkArrival(state) {
  const t = currentTarget(state);
  if (!t || state.dialogue || state.mode !== "play") return;
  if (distanceBetween(state.player.x, state.player.y, t.x, t.y) < 215) {
    state.dialogue = { landmark: t, delivered: false };
    state.audio?.chime(880);
  }
}

// E during dialogue plants the seed; E again closes the panel.
export function advanceDialogue(state) {
  if (!state.dialogue) return false;
  const lm = state.dialogue.landmark;
  if (!state.dialogue.delivered) {
    state.dialogue.delivered = true;
    if (!state.delivered.includes(lm.id)) state.delivered.push(lm.id);
    state.lastLandmark = lm;
    state.player.health = Math.min(5, state.player.health + 1);
    state.burst = { x: lm.x, y: lm.y - 90, t: 1 };
    state.audio?.fanfare();
    if (state.delivered.length >= 7) {
      state.mode = "won"; state.dialogue = null;
      state.winStats = { minutes: Math.floor(state.elapsed/60), seconds: Math.floor(state.elapsed%60),
        shards: state.shards.filter(s => s.taken).length, metres: Math.round(state.distanceTravelled) };
    }
  } else {
    state.dialogue = null;
    const next = currentTarget(state);
    state.toast = next ? `Next: ${next.name} — follow the golden route line (M for map).` : "";
  }
  return true;
}

export function drawDialoguePanel(ctx, state) {
  if (!state.dialogue) return;
  const lm = state.dialogue.landmark, done = state.dialogue.delivered;
  ctx.save();
  ctx.fillStyle = "rgba(13,20,28,.92)";
  ctx.beginPath(); ctx.roundRect(240, 462, 800, 180, 18); ctx.fill();
  ctx.strokeStyle = lm.color; ctx.lineWidth = 3.5; ctx.stroke();
  // Keeper portrait medallion.
  ctx.fillStyle = lm.color; ctx.beginPath(); ctx.arc(322, 561, 46, 0, 7); ctx.fill();
  ctx.fillStyle = "#f2c79b"; ctx.beginPath(); ctx.arc(322, 552, 24, 0, 7); ctx.fill();
  ctx.fillStyle = "#4a3428"; ctx.beginPath(); ctx.arc(322, 540, 24, 3.14, 0); ctx.fill();
  ctx.fillStyle = "#33404f"; ctx.beginPath(); ctx.arc(314,552,3,0,7); ctx.arc(330,552,3,0,7); ctx.fill();
  ctx.strokeStyle = "#33404f"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(322, 560, 10, 0.3, 2.8); ctx.stroke();
  ctx.textAlign = "left";
  ctx.fillStyle = lm.color; ctx.font = "800 25px system-ui,sans-serif";
  ctx.fillText(`${lm.icon} ${lm.keeper} — ${lm.name}`, 392, 508);
  ctx.fillStyle = "#ffffff"; ctx.font = "500 22px system-ui,sans-serif";
  wrapText(ctx, done ? `✓ Seed planted! Lanterns lit: ${state.delivered.length}/7. ${lm.line}` : lm.line, 392, 542, 600, 29);
  ctx.fillStyle = "#ffd166"; ctx.font = "800 20px system-ui,sans-serif";
  ctx.fillText(done ? "Press E to continue  →" : "Press E to plant the Ember Seed  ✦", 392, 626);
  ctx.restore();
}
export function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(" "); let line = "", yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxWidth && line) { ctx.fillText(line, x, yy); line = ""; yy += lineHeight; }
    line += w + " ";
  }
  ctx.fillText(line.trim(), x, yy);
  return yy;
}
