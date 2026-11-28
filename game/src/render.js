// Everything the player sees, drawn with canvas paths: the turkey,
// the farmer, the farm and the kitchen, the HUD and every screen.
// No images, no fonts from the network — only canvas shapes and the
// system font stack, so the game renders identically offline.
import { GROUND_Y, GOAL_METERS, TURKEY, VIEW } from './config.js';
import { currentStage } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export const START_BUTTON = { x: 330, y: 428, width: 300, height: 56 };
export const RESTART_BUTTON = { x: 330, y: 420, width: 300, height: 56 };

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawCloud(ctx, x, y, scale, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#fff7e8';
  ellipse(ctx, x, y, 34 * scale, 16 * scale);
  ellipse(ctx, x + 26 * scale, y + 4 * scale, 26 * scale, 13 * scale);
  ellipse(ctx, x - 26 * scale, y + 5 * scale, 24 * scale, 12 * scale);
  ctx.restore();
}

function drawBackground(ctx, world) {
  const stage = currentStage(world);
  const camera = world.cameraX;
  const gradient = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  gradient.addColorStop(0, stage.skyTop);
  gradient.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y + 2);

  // Low autumn sun and drifting clouds.
  ctx.fillStyle = '#fff3c4';
  ellipse(ctx, 810 - (camera * 0.02) % 200, 86, 44, 44);
  ctx.fillStyle = '#ffe08a';
  ellipse(ctx, 810 - (camera * 0.02) % 200, 86, 34, 34);
  drawCloud(ctx, 180 - (camera * 0.05) % 1200, 70, 1, 0.9);
  drawCloud(ctx, 520 - (camera * 0.08) % 1200, 110, 0.8, 0.8);
  drawCloud(ctx, 860 - (camera * 0.04) % 1200, 48, 1.1, 0.85);

  // Rolling hills, far and near, in the stage palette.
  ctx.fillStyle = stage.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW.width; x += 60) {
    ctx.lineTo(x, GROUND_Y - 70 - Math.sin((x + camera * 0.3) * 0.006) * 26);
  }
  ctx.lineTo(VIEW.width, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = stage.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW.width; x += 60) {
    ctx.lineTo(x, GROUND_Y - 34 - Math.sin((x + camera * 0.55) * 0.009 + 2) * 16);
  }
  ctx.lineTo(VIEW.width, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Barn silhouette in the farmyard and barn stages; a farmhouse
  // window glow once the turkey reaches the kitchen stage.
  const barnX = 700 - ((camera * 0.7) % 1600);
  if (world.stageIndex < 2) {
    ctx.fillStyle = '#8e3b22';
    ctx.fillRect(barnX, GROUND_Y - 150, 150, 150);
    ctx.beginPath();
    ctx.moveTo(barnX - 12, GROUND_Y - 150);
    ctx.lineTo(barnX + 75, GROUND_Y - 210);
    ctx.lineTo(barnX + 162, GROUND_Y - 150);
    ctx.closePath();
    ctx.fillStyle = '#5d2a18';
    ctx.fill();
    ctx.fillStyle = '#f7e8c8';
    ctx.fillRect(barnX + 58, GROUND_Y - 84, 34, 84);
    ctx.strokeStyle = '#5d2a18';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(barnX + 58, GROUND_Y - 42);
    ctx.lineTo(barnX + 92, GROUND_Y - 42);
    ctx.moveTo(barnX + 75, GROUND_Y - 84);
    ctx.lineTo(barnX + 75, GROUND_Y);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#5d2a18';
    ctx.fillRect(barnX, GROUND_Y - 120, 130, 120);
    ctx.fillStyle = '#ffd76a';
    ctx.fillRect(barnX + 18, GROUND_Y - 96, 26, 30);
    ctx.fillRect(barnX + 84, GROUND_Y - 96, 26, 30);
  }

  // Autumn trees marching past.
  for (let i = 0; i < 8; i += 1) {
    const treeX = ((i * 173 - camera * 0.85) % 1400 + 1400) % 1400 - 100;
    const colours = ['#c96a1e', '#d98a2b', '#a84e1f'];
    ctx.fillStyle = '#6e4423';
    ctx.fillRect(treeX - 4, GROUND_Y - 66, 9, 66);
    ctx.fillStyle = colours[i % 3];
    ellipse(ctx, treeX, GROUND_Y - 84, 34, 30);
    ellipse(ctx, treeX - 22, GROUND_Y - 62, 22, 18);
    ellipse(ctx, treeX + 22, GROUND_Y - 62, 22, 18);
  }

  // Ground and a fence line that scrolls with the world.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = stage.groundTop;
  ctx.fillRect(0, GROUND_Y, VIEW.width, 10);
  ctx.strokeStyle = stage.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y + 34);
  ctx.lineTo(VIEW.width, GROUND_Y + 34);
  ctx.stroke();
  ctx.fillStyle = '#7a4a1d';
  for (let x = -((camera * 1) % 90); x < VIEW.width; x += 90) {
    ctx.fillRect(x, GROUND_Y + 8, 5, 5);
    ctx.fillRect(x, GROUND_Y + 40, 5, 5);
  }
}

function drawFence(ctx, obstacle) {
  ctx.fillStyle = '#8a5a26';
  ctx.fillRect(obstacle.x, obstacle.y, 6, obstacle.height);
  ctx.fillRect(obstacle.x + obstacle.width - 6, obstacle.y, 6, obstacle.height);
  ctx.fillStyle = '#a8763a';
  ctx.fillRect(obstacle.x - 4, obstacle.y + 8, obstacle.width + 8, 8);
  ctx.fillRect(obstacle.x - 4, obstacle.y + 28, obstacle.width + 8, 8);
}

function drawMud(ctx, obstacle) {
  ctx.fillStyle = '#5d3a16';
  ellipse(ctx, obstacle.x + obstacle.width / 2, GROUND_Y - 2, obstacle.width / 2, 9);
  ctx.fillStyle = '#7a4f22';
  ellipse(ctx, obstacle.x + obstacle.width / 2 - 20, GROUND_Y - 3, 26, 5);
  ellipse(ctx, obstacle.x + obstacle.width / 2 + 30, GROUND_Y - 3, 18, 4);
}

function drawHay(ctx, obstacle) {
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height / 2, obstacle.width / 2, obstacle.height / 2);
  ctx.strokeStyle = '#b07f2a';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.ellipse(obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height / 2, obstacle.width / 2 - 6, (obstacle.height / 2 - 6) * (1 - Math.abs(i) * 0.18), 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#e8bd5f';
  ellipse(ctx, obstacle.x + obstacle.width / 2 - 12, obstacle.y + 14, 14, 6);
}

function drawPitchfork(ctx, obstacle) {
  ctx.strokeStyle = '#6b6f75';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height);
  ctx.lineTo(obstacle.x + obstacle.width / 2, obstacle.y + 14);
  ctx.stroke();
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(obstacle.x + obstacle.width / 2 + i * 8, obstacle.y + 16);
    ctx.lineTo(obstacle.x + obstacle.width / 2 + i * 8, obstacle.y);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a5a26';
  ctx.fillRect(obstacle.x + obstacle.width / 2 - 3, obstacle.y + obstacle.height - 12, 6, 12);
}

function drawOven(ctx, obstacle, time) {
  ctx.fillStyle = '#3d3d46';
  roundRect(ctx, obstacle.x, obstacle.y, obstacle.width, obstacle.height, 8);
  ctx.fill();
  ctx.fillStyle = '#23232b';
  roundRect(ctx, obstacle.x + 10, obstacle.y + 14, obstacle.width - 20, 34, 5);
  ctx.fill();
  // The oven window glows when the flames are up.
  if (obstacle.flameOn) {
    ctx.fillStyle = '#ff9d2e';
    roundRect(ctx, obstacle.x + 14, obstacle.y + 18, obstacle.width - 28, 26, 4);
    ctx.fill();
    ctx.fillStyle = '#ffd76a';
    roundRect(ctx, obstacle.x + 20, obstacle.y + 23, obstacle.width - 40, 16, 3);
    ctx.fill();
  } else {
    ctx.fillStyle = '#4a3a30';
    roundRect(ctx, obstacle.x + 14, obstacle.y + 18, obstacle.width - 28, 26, 4);
    ctx.fill();
  }
  ctx.fillStyle = '#c8c8d0';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(obstacle.x + 28 + i * 32, obstacle.y + 62, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#23232b';
  ctx.fillRect(obstacle.x + 8, obstacle.y + 76, obstacle.width - 16, 12);
  if (obstacle.flameOn) {
    // Flames burst out of the oven door toward the turkey.
    for (let i = 0; i < 4; i += 1) {
      const flicker = Math.sin(time * 14 + i * 1.9) * 10;
      const flameY = obstacle.y + 34 + i * 12;
      ctx.fillStyle = i % 2 ? '#ff7b1c' : '#ffc93c';
      ctx.beginPath();
      ctx.moveTo(obstacle.x + 2, flameY);
      ctx.quadraticCurveTo(obstacle.x - 42 - flicker, flameY - 4, obstacle.x - 62 - flicker, flameY + 4);
      ctx.quadraticCurveTo(obstacle.x - 30, flameY + 10, obstacle.x + 2, flameY + 9);
      ctx.fill();
    }
  }
}

function drawPumpkin(ctx, pumpkin) {
  ctx.save();
  ctx.translate(pumpkin.x + pumpkin.width / 2, pumpkin.y + pumpkin.height / 2);
  ctx.rotate(pumpkin.spin);
  ctx.fillStyle = '#e07b1f';
  ellipse(ctx, 0, 0, 19, 16);
  ctx.strokeStyle = '#b85c10';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.ellipse(0, 0, 8 + Math.abs(i) * 7, 16, 0, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#4e7a2e';
  ctx.fillRect(-2, -22, 5, 9);
  ctx.restore();
}

function drawPickup(ctx, pickup, time) {
  const bob = Math.sin(time * 3 + pickup.bob) * 4;
  const x = pickup.x;
  const y = pickup.y + bob;
  if (pickup.kind === 'corn') {
    ctx.fillStyle = '#f2c230';
    ellipse(ctx, x, y, 11, 15);
    ctx.strokeStyle = '#d9a41e';
    ctx.lineWidth = 1.5;
    for (let row = -1; row <= 1; row += 1) {
      ctx.beginPath();
      ctx.moveTo(x - 8, y + row * 7);
      ctx.lineTo(x + 8, y + row * 7);
      ctx.stroke();
    }
    ctx.fillStyle = '#5d8a2e';
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 14);
    ctx.lineTo(x, y + 24);
    ctx.lineTo(x + 4, y + 14);
    ctx.closePath();
    ctx.fill();
  } else if (pickup.kind === 'feather') {
    ctx.fillStyle = '#ffcf3f';
    ctx.beginPath();
    ctx.ellipse(x, y, 7, 15, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.ellipse(x + 2, y - 2, 4, 10, 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Pumpkin pie slice: a wedge with a dollop of cream.
    ctx.fillStyle = '#e07b1f';
    ctx.beginPath();
    ctx.moveTo(x - 14, y + 8);
    ctx.lineTo(x + 14, y + 8);
    ctx.lineTo(x + 14, y - 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2a54a';
    ctx.fillRect(x - 14, y + 2, 28, 6);
    ctx.fillStyle = '#fff7e8';
    ellipse(ctx, x - 6, y - 4, 6, 5);
  }
}

function drawKnife(ctx, knife) {
  ctx.save();
  ctx.translate(knife.x + knife.width / 2, knife.y + knife.height / 2);
  ctx.rotate(knife.rotation);
  ctx.fillStyle = '#dfe3ea';
  ctx.beginPath();
  ctx.moveTo(-17, -4);
  ctx.lineTo(10, -4);
  ctx.lineTo(18, 0);
  ctx.lineTo(10, 4);
  ctx.lineTo(-17, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d2a18';
  ctx.fillRect(-24, -4, 8, 8);
  ctx.restore();
}

/** The turkey: brown body, fanned autumn tail, red wattle, worried eye. */
export function drawTurkey(ctx, turkey, time) {
  const x = turkey.x;
  const y = turkey.y;
  const centreX = x + turkey.width / 2;
  const groundY = y + turkey.height;
  const running = turkey.moving && turkey.onGround;
  const legSwing = running ? Math.sin(turkey.runCycle) * 10 : 0;
  const bob = running ? Math.abs(Math.sin(turkey.runCycle)) * 3 : 0;
  const facing = turkey.facing;

  ctx.save();
  if (turkey.invulnerable > 0 && Math.floor(time * 12) % 2 === 0) ctx.globalAlpha = 0.45;
  ctx.translate(centreX, groundY - bob);
  ctx.scale(facing, 1);

  // Tail fan, five autumn feathers.
  const tailColours = ['#c96a1e', '#d98a2b', '#a84e1f', '#e0a53c', '#8a4a20'];
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(-22, -18);
    ctx.rotate(i * 0.34 - 0.5);
    ctx.fillStyle = tailColours[i + 2];
    ctx.beginPath();
    ctx.ellipse(0, -20, 8, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f7e8c8';
    ctx.beginPath();
    ctx.ellipse(0, -34, 3.5, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Legs, scrambling.
  ctx.strokeStyle = '#e09a3e';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -8);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(6, -8);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();

  // Body.
  ctx.fillStyle = '#7a4a22';
  ellipse(ctx, 0, -20, 24, 19);
  ctx.fillStyle = '#96602f';
  ellipse(ctx, 2, -24, 17, 13);
  // Wing, flapping when airborne.
  const wingLift = turkey.onGround ? 0 : -8;
  ctx.fillStyle = '#5d3a16';
  ctx.beginPath();
  ctx.ellipse(-4, -20 + wingLift, 14, 9, -0.4, 0, Math.PI * 2);
  ctx.fill();

  // A puff of feathers when the turkey flaps for its second jump.
  if (!turkey.onGround && turkey.jumpsUsed >= 2) {
    ctx.fillStyle = 'rgba(247, 232, 200, 0.9)';
    ellipse(ctx, -14, 2, 5, 3);
    ellipse(ctx, -4, 4, 4, 2.5);
    ellipse(ctx, 6, 2, 5, 3);
  }
  ctx.fillStyle = '#8a5a2e';
  ellipse(ctx, 20, -38, 12, 11);
  ctx.fillStyle = '#f2b705';
  ctx.beginPath();
  ctx.moveTo(30, -40);
  ctx.lineTo(42, -36);
  ctx.lineTo(30, -33);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d93a2b';
  ellipse(ctx, 26, -29, 4, 7);
  ctx.fillStyle = '#ffffff';
  ellipse(ctx, 23, -42, 4, 4);
  ctx.fillStyle = '#1c1c1c';
  ellipse(ctx, 24, -42, 2, 2);
  ctx.restore();
}

/** The farmer: overalls, plaid shirt, straw hat, and a carving knife. */
export function drawFarmer(ctx, farmer, time) {
  const centreX = farmer.x + farmer.width / 2;
  const groundY = farmer.y + farmer.height;
  const stride = Math.sin(farmer.stride * 9) * (farmer.state === 'chase' ? 12 : 7);
  const exhausted = farmer.state === 'exhausted';

  ctx.save();
  ctx.translate(centreX, groundY);
  ctx.scale(farmer.facing, 1);
  if (exhausted) ctx.translate(0, 6);

  // Legs in blue overalls.
  ctx.strokeStyle = '#2e4a7a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -46);
  ctx.lineTo(-8 + stride, 0);
  ctx.moveTo(8, -46);
  ctx.lineTo(8 - stride, 0);
  ctx.stroke();

  // Plaid shirt torso and overall straps.
  ctx.fillStyle = '#b03a2e';
  roundRect(ctx, -17, -88, 34, 46, 8);
  ctx.fill();
  ctx.strokeStyle = '#7e2a20';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-17, -72);
  ctx.lineTo(17, -72);
  ctx.moveTo(-17, -58);
  ctx.lineTo(17, -58);
  ctx.stroke();
  ctx.fillStyle = '#2e4a7a';
  ctx.fillRect(-13, -88, 6, 30);
  ctx.fillRect(7, -88, 6, 30);

  // Arms: one pumping, one waving the carving knife.
  const armSwing = farmer.state === 'chase' ? -50 : -20;
  ctx.strokeStyle = '#b03a2e';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-14, -80);
  ctx.lineTo(-24, -58 + stride * 0.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(14, -80);
  ctx.lineTo(26, -80 + armSwing * 0.4);
  ctx.stroke();
  // Carving knife in the raised hand.
  ctx.save();
  ctx.translate(26, -80 + armSwing * 0.4);
  ctx.rotate(-0.6);
  ctx.fillStyle = '#dfe3ea';
  ctx.fillRect(0, -3, 26, 6);
  ctx.beginPath();
  ctx.moveTo(26, -3);
  ctx.lineTo(34, 0);
  ctx.lineTo(26, 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d2a18';
  ctx.fillRect(-9, -3, 9, 6);
  ctx.restore();

  // Head with moustache and straw hat.
  ctx.fillStyle = '#f2c79b';
  ellipse(ctx, 0, -98, 13, 13);
  ctx.fillStyle = '#5d3a16';
  ctx.fillRect(-12, -108, 24, 5);
  ctx.fillStyle = '#e8c33c';
  ctx.beginPath();
  ctx.ellipse(0, -108, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a41e';
  ctx.beginPath();
  ctx.ellipse(0, -116, 13, 8, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#1c1c1c';
  ellipse(ctx, 6, -100, 2, 2);
  ellipse(ctx, -6, -100, 2, 2);
  // Angry brows when chasing, sweat when exhausted.
  ctx.strokeStyle = '#1c1c1c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (farmer.state === 'chase' || farmer.state === 'suspicious') {
    ctx.moveTo(1, -106);
    ctx.lineTo(10, -103);
    ctx.moveTo(-1, -106);
    ctx.lineTo(-10, -103);
  }
  ctx.stroke();
  if (exhausted) {
    ctx.fillStyle = '#7ec8e3';
    ellipse(ctx, 14, -108, 3, 5);
    ellipse(ctx, 18, -100, 2, 4);
  }
  ctx.restore();

  // Chase shout.
  if (farmer.state === 'chase') {
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, farmer.x + 34, farmer.y - 18, 74, 26, 10);
    ctx.fill();
    ctx.fillStyle = '#b03a2e';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('COME BACK!', farmer.x + 71, farmer.y - 4);
  }
}

function drawHearts(ctx, lives, maxLives) {
  for (let i = 0; i < maxLives; i += 1) {
    const x = VIEW.width - 34 - i * 34;
    const y = 30;
    ctx.fillStyle = i < lives ? '#e23b2e' : 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    ctx.bezierCurveTo(x - 12, y - 2, x - 7, y - 12, x, y - 5);
    ctx.bezierCurveTo(x + 7, y - 12, x + 12, y - 2, x, y + 8);
    ctx.fill();
  }
}

function drawHud(ctx, world) {
  const stage = currentStage(world);
  // Top bar.
  ctx.fillStyle = 'rgba(40, 20, 8, 0.55)';
  roundRect(ctx, 10, 8, VIEW.width - 20, 52, 12);
  ctx.fill();
  ctx.fillStyle = '#fff7e8';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SCORE ${world.score}`, 24, 26);
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillStyle = '#ffd76a';
  ctx.fillText(`${stage.name}  •  BEST ${Math.max(world.best, world.score)}`, 24, 48);

  // Distance progress: the road to freedom.
  const barX = 300;
  const barWidth = 340;
  const progress = Math.min(1, world.distanceMeters / GOAL_METERS);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, barX, 18, barWidth, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#7ec850';
  roundRect(ctx, barX, 18, Math.max(14, barWidth * progress), 14, 7);
  ctx.fill();
  ctx.fillStyle = '#fff7e8';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${Math.floor(world.distanceMeters)}m / ${GOAL_METERS}m TO FREEDOM`, barX + barWidth / 2, 46);
  // Tiny turkey marker on the bar.
  ctx.fillStyle = '#7a4a22';
  ellipse(ctx, barX + barWidth * progress, 25, 7, 6);

  drawHearts(ctx, world.turkey.lives, TURKEY.maxLives);

  // Alert banner while the farmer is on the hunt.
  if (world.alert > 0) {
    const flashing = Math.floor(world.time * 6) % 2 === 0;
    ctx.fillStyle = flashing ? '#e23b2e' : '#8e1f16';
    roundRect(ctx, VIEW.width / 2 - 90, 68, 180, 30, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.farmer.state === 'chase' ? '!! HE SEES YOU — RUN !!' : '! THE FARMER IS SUSPICIOUS !', VIEW.width / 2, 84);
  }

  // Dash cooldown and controls, bottom of the screen.
  const dashReady = world.turkey.dashCooldown <= 0;
  ctx.fillStyle = 'rgba(40, 20, 8, 0.55)';
  roundRect(ctx, 10, VIEW.height - 34, 190, 24, 8);
  ctx.fill();
  ctx.fillStyle = dashReady ? '#7ec850' : 'rgba(255,255,255,0.4)';
  roundRect(ctx, 14, VIEW.height - 30, dashReady ? 66 : 66 * (1 - world.turkey.dashCooldown / 1.1), 16, 6);
  ctx.fill();
  ctx.fillStyle = '#fff7e8';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('DASH [SHIFT]', 86, VIEW.height - 21);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,247,232,0.85)';
  ctx.fillText('← → move   SPACE jump ×2   SHIFT dash   ↓ hide in hay   M sound', VIEW.width - 12, VIEW.height - 21);

  // Stage banner on entering a new stage.
  if (world.stageBanner > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, world.stageBanner);
    ctx.fillStyle = 'rgba(40, 20, 8, 0.7)';
    roundRect(ctx, VIEW.width / 2 - 190, 150, 380, 64, 14);
    ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(stage.name, VIEW.width / 2, 178);
    ctx.fillStyle = '#fff7e8';
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText(world.stageIndex === 2 ? 'The oven is hot. The knife is out. Run!' : 'Keep running — the farmer is right behind you!', VIEW.width / 2, 202);
    ctx.restore();
  }

  // One-line event banner (caught, close one, too hot...).
  if (world.bannerTime > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, world.bannerTime * 2);
    ctx.fillStyle = '#e23b2e';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.banner, VIEW.width / 2, 130);
    ctx.restore();
  }

  // Hidden hint.
  if (world.turkey.hidden) {
    ctx.fillStyle = 'rgba(40, 20, 8, 0.65)';
    roundRect(ctx, VIEW.width / 2 - 150, VIEW.height - 90, 300, 30, 10);
    ctx.fill();
    ctx.fillStyle = '#fff7e8';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDDEN IN THE HAY — hold still…', VIEW.width / 2, VIEW.height - 74);
  }
}

function drawTitleScreen(ctx, world, time) {
  drawBackground(ctx, world);
  // A warm dusk wash over the farm.
  ctx.fillStyle = 'rgba(60, 25, 5, 0.35)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // Big turkey mascot on the left, farmer peeking on the right.
  const mascot = { x: 110, y: 300, width: 150, height: 120, vx: 0, vy: 0, onGround: true, facing: 1, moving: false, runCycle: 0, invulnerable: 0, jumpsUsed: 0 };
  ctx.save();
  ctx.translate(20, 70);
  ctx.scale(1.6, 1.6);
  ctx.translate(-110, -300);
  drawTurkey(ctx, mascot, time);
  ctx.restore();
  const peeker = { x: 800, y: GROUND_Y - 104, width: 62, height: 104, state: 'patrol', stride: time, facing: -1 };
  drawFarmer(ctx, peeker, time);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff7e8';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.shadowColor = 'rgba(60,25,5,0.8)';
  ctx.shadowBlur = 12;
  ctx.fillText('GOBBLE DASH', VIEW.width / 2, 96);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('— The Great Thanksgiving Escape —', VIEW.width / 2, 140);

  ctx.fillStyle = 'rgba(40, 20, 8, 0.72)';
  roundRect(ctx, 250, 168, 460, 150, 14);
  ctx.fill();
  ctx.fillStyle = '#fff7e8';
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillText('Thanksgiving is coming and YOU are the main course.', VIEW.width / 2, 192);
  ctx.fillText('Outrun the farmer, dodge his carving knife,', VIEW.width / 2, 220);
  ctx.fillText('leap the fences, hide in the hay — and escape', VIEW.width / 2, 248);
  ctx.fillText('the farmyard, the barn and the kitchen!', VIEW.width / 2, 276);
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillStyle = '#ffd76a';
  ctx.fillText('← → run · SPACE jump ×2 · SHIFT dash · ↓ hide in hay', VIEW.width / 2, 306);

  // Start button, pulsing.
  const pulse = 1 + Math.sin(time * 4) * 0.03;
  ctx.save();
  ctx.translate(START_BUTTON.x + START_BUTTON.width / 2, START_BUTTON.y + START_BUTTON.height / 2);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#e23b2e';
  roundRect(ctx, -START_BUTTON.width / 2, -START_BUTTON.height / 2, START_BUTTON.width, START_BUTTON.height, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('▶  START THE ESCAPE', 0, 1);
  ctx.restore();

  ctx.fillStyle = 'rgba(255,247,232,0.9)';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText('Click START or press ENTER  •  M toggles sound', VIEW.width / 2, 508);
  if (world.best > 0) {
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(`BEST SCORE: ${world.best}`, VIEW.width / 2, 340);
  }
}

function drawEndScreen(ctx, world) {
  // Keep the last frame of the run dimmed behind the panel.
  drawWorldScene(ctx, world);
  ctx.fillStyle = 'rgba(30, 12, 4, 0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  const escaped = world.status === 'escaped';
  ctx.fillStyle = escaped ? 'rgba(46, 90, 30, 0.92)' : 'rgba(120, 25, 15, 0.92)';
  roundRect(ctx, 210, 90, 540, 300, 18);
  ctx.fill();
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 3;
  roundRect(ctx, 210, 90, 540, 300, 18);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillText(escaped ? 'YOU ESCAPED!' : 'CAUGHT!', VIEW.width / 2, 140);
  ctx.fillStyle = '#fff7e8';
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText(
    escaped ? 'You outran the farmer and Thanksgiving is saved!' : 'The farmer got you… Thanksgiving dinner is served.',
    VIEW.width / 2,
    182,
  );
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(`SCORE  ${world.score}`, VIEW.width / 2, 232);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText(`Distance  ${Math.floor(world.distanceMeters)}m of ${GOAL_METERS}m`, VIEW.width / 2, 266);
  ctx.fillText(`Best score  ${Math.max(world.best, world.score)}`, VIEW.width / 2, 294);
  ctx.fillStyle = '#ffd76a';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(escaped ? 'Gobble gobble — freedom tastes better than stuffing!' : 'Tip: hide in the hay when he gets close, then dash away.', VIEW.width / 2, 330);
  ctx.fillText('The farmer throws knives in the barn and kitchen — jump them!', VIEW.width / 2, 356);

  const pulse = 1 + Math.sin(world.time * 4) * 0.03;
  ctx.save();
  ctx.translate(RESTART_BUTTON.x + RESTART_BUTTON.width / 2, RESTART_BUTTON.y + RESTART_BUTTON.height / 2);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#e23b2e';
  roundRect(ctx, -RESTART_BUTTON.width / 2, -RESTART_BUTTON.height / 2, RESTART_BUTTON.width, RESTART_BUTTON.height, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('↻  RUN AGAIN  (R)', 0, 1);
  ctx.restore();
}

function drawWorldScene(ctx, world) {
  ctx.save();
  if (world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * world.shake * 18, (Math.random() - 0.5) * world.shake * 18);
  }
  drawBackground(ctx, world);
  ctx.save();
  ctx.translate(-world.cameraX, 0);
  for (const obstacle of world.obstacles) {
    if (obstacle.kind === 'fence') drawFence(ctx, obstacle);
    else if (obstacle.kind === 'mud') drawMud(ctx, obstacle);
    else if (obstacle.kind === 'hay') drawHay(ctx, obstacle);
    else if (obstacle.kind === 'pitchfork') drawPitchfork(ctx, obstacle);
    else if (obstacle.kind === 'oven') drawOven(ctx, obstacle, world.time);
  }
  for (const pumpkin of world.pumpkins) {
    if (pumpkin.active) drawPumpkin(ctx, pumpkin);
  }
  for (const pickup of world.pickups) {
    if (!pickup.taken) drawPickup(ctx, pickup, world.time);
  }
  for (const knife of world.knives) {
    if (knife.active) drawKnife(ctx, knife);
  }
  // The turkey hides INSIDE the hay bale: draw it behind the bale.
  const turkey = world.turkey;
  if (!turkey.hidden) drawTurkey(ctx, turkey, world.time);
  drawFarmer(ctx, world.farmer, world.time);
  if (turkey.hidden) {
    // Just the tail feathers poking out of the hay, comically.
    ctx.save();
    ctx.translate(turkey.x + turkey.width / 2, turkey.hideBale.y + 6);
    ctx.fillStyle = '#c96a1e';
    ctx.beginPath();
    ctx.ellipse(-8, -8, 5, 12, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d98a2b';
    ctx.beginPath();
    ctx.ellipse(4, -10, 5, 13, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  ctx.restore();
}

/** Draw the whole frame for the given screen. */
export function drawFrame(ctx, world, screen) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (screen === SCREEN_TITLE) {
    drawTitleScreen(ctx, world, world.time);
    return;
  }
  if (screen === SCREEN_OVER) {
    drawEndScreen(ctx, world);
    return;
  }
  drawWorldScene(ctx, world);
  drawHud(ctx, world);
}
