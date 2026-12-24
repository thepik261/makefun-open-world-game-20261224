// character-and-vehicle.js — draws the hooded lantern courier and the sail-cart Sky-Barge.
export function drawSkyBarge(ctx, barge, cam, state) {
  const x = (barge.x - cam.x) * cam.zoom + 640, y = (barge.y - cam.y) * cam.zoom + 360;
  if (x < -260 || x > 1540 || y < -260 || y > 980) return;
  const speed = Math.hypot(barge.vx, barge.vy);
  ctx.save(); ctx.translate(x, y);
  // Dust / wake trail behind a moving barge.
  if (speed > 40) {
    for (let i = 1; i <= 6; i++) {
      ctx.fillStyle = `rgba(232,216,168,${0.34 - i*0.045})`;
      ctx.beginPath(); ctx.ellipse(-barge.dirX*i*26, 22 - barge.dirY*i*14 + Math.sin(state.time*9+i)*3,
        16 + i*6, 8 + i*2.5, 0, 0, 7); ctx.fill();
    }
  }
  ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(6,30,86,17,0,0,7); ctx.fill();
  const flip = barge.dirX < -0.15 ? -1 : 1;
  ctx.scale(flip, 1);
  // Wheels with spokes, turning with travel.
  for (const wx of [-48, 48]) {
    ctx.save(); ctx.translate(wx, 22); ctx.rotate(barge.wheel);
    ctx.strokeStyle = "#5e4428"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(0,0,19,0,7); ctx.stroke();
    ctx.lineWidth = 4;
    for (let i=0;i<3;i++){ const a=i*Math.PI/3; ctx.beginPath(); ctx.moveTo(-18*Math.cos(a),-18*Math.sin(a)); ctx.lineTo(18*Math.cos(a),18*Math.sin(a)); ctx.stroke(); }
    ctx.restore();
  }
  // Hull: a boat-shaped cart with painted trim and seed crates.
  ctx.fillStyle = "#8a5a34";
  ctx.beginPath(); ctx.moveTo(-84,-6); ctx.quadraticCurveTo(-70,26,-34,28); ctx.lineTo(46,28);
  ctx.quadraticCurveTo(82,24,90,-14); ctx.lineTo(70,-18); ctx.quadraticCurveTo(0,-4,-66,-16); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#b87a44"; ctx.fillRect(-72,-20,152,12);
  ctx.fillStyle = "#ffd166"; ctx.fillRect(-72,-20,152,4);
  ctx.fillStyle = "#6e4a2a"; ctx.fillRect(-64,-44,34,26); ctx.fillRect(-58,-66,24,24);
  ctx.strokeStyle = "#4a3428"; ctx.lineWidth=2.5; ctx.strokeRect(-64,-44,34,26); ctx.strokeRect(-58,-66,24,24);
  ctx.fillStyle = "#ff8c5a"; ctx.beginPath(); ctx.arc(-46,-54,6,0,7); ctx.fill(); // ember seed crate glow
  // Mast and billowing sail — the barge's "sky" wing.
  ctx.strokeStyle = "#5e4428"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(8,24); ctx.lineTo(8,-138); ctx.stroke();
  const billow = 26 + Math.min(38, speed*0.09) + Math.sin(state.time*3.2)*7;
  ctx.fillStyle = "#fff6e0"; ctx.strokeStyle = "#d8c49a"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(12,-136);
  ctx.quadraticCurveTo(12+billow+62, -96, 12+billow+34, -34);
  ctx.quadraticCurveTo(40, -52, 12, -40); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#e84f6a"; ctx.beginPath(); ctx.moveTo(12,-136); ctx.lineTo(58,-124); ctx.lineTo(12,-110); ctx.closePath(); ctx.fill();
  // Lantern on the stern.
  ctx.strokeStyle = "#5e4428"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-78,-14); ctx.lineTo(-78,-52); ctx.stroke();
  const flick = 0.85 + Math.sin(state.time*13)*0.15;
  ctx.fillStyle = `rgba(255,201,60,${0.35*flick})`; ctx.beginPath(); ctx.arc(-78,-62,26,0,7); ctx.fill();
  ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(-78,-62,11,0,7); ctx.fill();
  ctx.strokeStyle = "#5e4428"; ctx.lineWidth=2.5; ctx.strokeRect(-87,-73,18,22);
  ctx.restore();
  // Name plate so the vehicle reads instantly in screenshots.
  if (!state.riding) {
    ctx.save(); ctx.textAlign = "center"; ctx.font = "800 19px system-ui,sans-serif";
    const label = "⛵ Sky-Barge — press E to board";
    const w = ctx.measureText(label).width + 24;
    ctx.fillStyle = "rgba(16,24,32,.8)"; ctx.beginPath(); ctx.roundRect(x-w/2, y-196, w, 32, 16); ctx.fill();
    ctx.strokeStyle = "#e8a2ff"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.fillText(label, x, y-174); ctx.restore();
  }
}

export function drawCourier(ctx, player, cam, state) {
  const x = (player.x - cam.x) * cam.zoom + 640, y = (player.y - cam.y) * cam.zoom + 360;
  const hop = player.hop > 0 ? Math.sin(player.hop * Math.PI) * 26 : 0;
  const walk = player.moving ? Math.sin(state.time * (player.sprinting ? 15 : 10)) : 0;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = "rgba(0,0,0,.28)";
  ctx.beginPath(); ctx.ellipse(0, 6, 24 - hop*0.25, 8 - hop*0.1, 0, 0, 7); ctx.fill();
  // Lantern glow pool — bigger at night.
  const night = state.nightAmount ?? 0;
  if (night > 0.15 || state.shot === "quest") {
    const r = 130 + night*90 + Math.sin(state.time*9)*8;
    const g = ctx.createRadialGradient(26,-34-hop,8,26,-34-hop,r);
    g.addColorStop(0,"rgba(255,201,60,.5)"); g.addColorStop(1,"rgba(255,201,60,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(26,-34-hop,r,0,7); ctx.fill();
  }
  ctx.translate(0, -hop);
  const flip = player.dirX < -0.15 ? -1 : 1;
  ctx.scale(flip, 1);
  // Legs in a walk cycle, boots first.
  ctx.strokeStyle = "#3a4a5e"; ctx.lineWidth = 11; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-6,-26); ctx.lineTo(-6 + walk*15, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(7,-26); ctx.lineTo(7 - walk*15, -2); ctx.stroke();
  ctx.fillStyle = "#5e3a22";
  ctx.beginPath(); ctx.ellipse(-4 + walk*15, 0, 10, 5, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(9 - walk*15, 0, 10, 5, 0, 0, 7); ctx.fill();
  // Cloak body with a swinging hem.
  const sway = walk * 5;
  ctx.fillStyle = "#2e7a6e";
  ctx.beginPath(); ctx.moveTo(-19,-20+sway*0.3); ctx.quadraticCurveTo(-22,-66,0,-72);
  ctx.quadraticCurveTo(22,-66,19,-20-sway*0.3); ctx.quadraticCurveTo(0,-10,-19,-20+sway*0.3); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#3a9a8a"; ctx.beginPath(); ctx.moveTo(-19,-20); ctx.quadraticCurveTo(-22,-66,0,-72);
  ctx.quadraticCurveTo(-4,-44,-6,-16); ctx.closePath(); ctx.fill();
  // Satchel of Ember Seeds on the back.
  ctx.fillStyle = "#8a5a34"; ctx.beginPath(); ctx.roundRect(-30,-58,24,28,6); ctx.fill();
  ctx.fillStyle = "#ff8c5a"; ctx.beginPath(); ctx.arc(-18,-58,7,0,7); ctx.fill();
  ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(-18,-58,3.5,0,7); ctx.fill();
  // Belt + scarf.
  ctx.fillStyle = "#5e4428"; ctx.fillRect(-17,-38,34,7);
  ctx.fillStyle = "#e84f6a"; ctx.beginPath(); ctx.moveTo(-8,-70); ctx.quadraticCurveTo(-34,-64+sway,-40,-46+sway);
  ctx.quadraticCurveTo(-24,-52,-10,-58); ctx.closePath(); ctx.fill();
  // Hooded head, face turned toward travel.
  ctx.fillStyle = "#256557"; ctx.beginPath(); ctx.arc(0,-82,21,0,7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-6,-100); ctx.quadraticCurveTo(6,-118,16,-102); ctx.quadraticCurveTo(4,-102,-6,-100); ctx.fill();
  ctx.fillStyle = "#f2c79b"; ctx.beginPath(); ctx.arc(5,-80,14,0,7); ctx.fill();
  ctx.fillStyle = "#4a3428"; ctx.beginPath(); ctx.arc(10,-80,2.6,0,7); ctx.fill();
  ctx.fillStyle = "#e88a7a"; ctx.beginPath(); ctx.arc(13,-73,4,0,7); ctx.fill();
  // Arm holding the lantern out front.
  ctx.strokeStyle = "#2e7a6e"; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(12,-58); ctx.lineTo(30,-44 + walk*3); ctx.stroke();
  ctx.strokeStyle = "#5e4428"; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(30,-44 + walk*3); ctx.lineTo(32,-34 + walk*3); ctx.stroke();
  const flick = 0.85 + Math.sin(state.time*12)*0.15;
  ctx.fillStyle = `rgba(255,201,60,${0.4*flick})`; ctx.beginPath(); ctx.arc(32,-22+walk*3,24,0,7); ctx.fill();
  ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(32,-22+walk*3,10,0,7); ctx.fill();
  ctx.strokeStyle = "#5e4428"; ctx.lineWidth = 2.5; ctx.strokeRect(23,-33+walk*3,18,22);
  ctx.restore();
  // Flare ring when the lantern flares at wolves.
  if (state.flare > 0) {
    ctx.save(); ctx.strokeStyle = `rgba(255,224,130,${state.flare})`; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(x, y-40, (1-state.flare)*230 + 40, 0, 7); ctx.stroke(); ctx.restore();
  }
}
