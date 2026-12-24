// player-movement.js — input, walking/sprinting/hopping, barge driving and collision.
import { WORLD, biomeAt, isDeepWater, isMountain, distanceBetween } from "./world-data.js";

export const keysDown = new Set();
export function attachKeyboard(onKey) {
  addEventListener("keydown", e => {
    if (["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"].includes(e.code)) e.preventDefault();
    if (!e.repeat) onKey(e.code);
    keysDown.add(e.code);
  });
  addEventListener("keyup", e => keysDown.delete(e.code));
}
export function readMoveAxis() {
  let x = 0, y = 0;
  if (keysDown.has("KeyA") || keysDown.has("ArrowLeft")) x -= 1;
  if (keysDown.has("KeyD") || keysDown.has("ArrowRight")) x += 1;
  if (keysDown.has("KeyW") || keysDown.has("ArrowUp")) y -= 1;
  if (keysDown.has("KeyS") || keysDown.has("ArrowDown")) y += 1;
  const len = Math.hypot(x, y) || 1;
  return { x: x/len, y: y/len, active: x !== 0 || y !== 0 };
}

// Can this body stand here? Feet stop at deep water; the barge stops at forest and peaks.
export function canStandAt(x, y, riding) {
  if (x < 90 || y < 90 || x > WORLD.width - 90 || y > WORLD.height - 90) return false;
  if (isMountain(x, y)) return false;
  const b = biomeAt(x, y);
  if (riding) return b !== "forest" && b !== "snow"; // sail-cart needs open ground or shallows
  return !isDeepWater(b);
}

export function updatePlayerMovement(state, dt) {
  const p = state.player, barge = state.barge;
  const axis = readMoveAxis();
  let ax = axis.x, ay = axis.y, active = axis.active;
  // Click-waypoint steering when no keys are held.
  if (!active && state.waypoint) {
    const dx = state.waypoint.x - p.x, dy = state.waypoint.y - p.y, d = Math.hypot(dx, dy);
    if (d < 36) state.waypoint = null;
    else { ax = dx/d; ay = dy/d; active = true; }
  }
  const wantSprint = keysDown.has("ShiftLeft") || keysDown.has("ShiftRight");
  p.sprinting = wantSprint && active && !state.riding && p.stamina > 1;
  if (p.sprinting) p.stamina = Math.max(0, p.stamina - dt*30);
  else p.stamina = Math.min(100, p.stamina + dt*18);
  if (p.hop > 0) p.hop = Math.max(0, p.hop - dt*2.4);

  const body = state.riding ? barge : p;
  const biome = biomeAt(body.x, body.y);
  let topSpeed = state.riding ? 560 : (p.sprinting ? 430 : 255);
  if (state.riding && isDeepWater(biome)) topSpeed = 190;      // barge floats, slowly
  if (!state.riding && biome === "snow") topSpeed *= 0.78;
  if (!state.riding && biome === "dunes") topSpeed *= 0.86;
  const accel = state.riding ? 2.2 : 9;                        // barge has weight; feet are nimble
  body.vx += ((active ? ax*topSpeed : 0) - body.vx) * Math.min(1, dt*accel);
  body.vy += ((active ? ay*topSpeed : 0) - body.vy) * Math.min(1, dt*accel);
  if (Math.abs(body.vx) > 12) body.dirX = Math.sign(body.vx);
  body.dirY = body.vy;
  p.moving = Math.hypot(body.vx, body.vy) > 30;

  // Slide along obstacles axis-by-axis instead of sticking.
  const nx = body.x + body.vx*dt, ny = body.y + body.vy*dt;
  if (canStandAt(nx, body.y, state.riding)) body.x = nx; else body.vx *= 0.25;
  if (canStandAt(body.x, ny, state.riding)) body.y = ny; else body.vy *= 0.25;

  if (state.riding) {
    p.x = barge.x; p.y = barge.y - 6; p.dirX = barge.dirX;
    barge.wheel += Math.hypot(barge.vx, barge.vy) * dt / 19 * (barge.dirX < 0 ? -1 : 1);
    if (p.moving && Math.random() < dt*8) state.audio?.sailCreak();
  } else if (p.moving) {
    p.stepTimer = (p.stepTimer || 0) + dt * (p.sprinting ? 2.6 : 1.9);
    if (p.stepTimer > 1) { p.stepTimer = 0; state.audio?.footstep(biome); }
  }
  state.distanceTravelled += Math.hypot(body.vx, body.vy) * dt / 10;
}

// E near the barge boards or alights; returns true when it handled the key.
export function tryBoardOrAlight(state) {
  const p = state.player, barge = state.barge;
  if (state.riding) {
    state.riding = false;
    p.x = barge.x + 70; p.y = barge.y + 40; p.vx = p.vy = 0;
    if (!canStandAt(p.x, p.y, false)) { p.x = barge.x; p.y = barge.y + 90; }
    state.toast = "On foot again — the barge waits here.";
    return true;
  }
  if (distanceBetween(p.x, p.y, barge.x, barge.y) < 190) {
    state.riding = true; p.x = barge.x; p.y = barge.y;
    state.toast = "Aboard the Sky-Barge! Faster — but it cannot enter pine forest or deep snow.";
    state.audio?.chime(660);
    return true;
  }
  return false;
}
