// Staged screenshot scenes for ?shot=title|farmyard|kitchen|escaped.
// Each scene plays the REAL world forward from a fresh seed with a
// simple autopilot (run right, jump the hazard ahead, hide in the hay
// when the farmer closes in, dash when he is on top of us), so every
// screenshot is a frame a real game actually reaches, and the same
// seed always gives the same frame.
import { GOAL_PX, GROUND_Y, PX_PER_METER } from './config.js';
import { resetWorld, stepWorld } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const STEP = 1 / 60;
const TITLE_SECONDS = 6;
const FARMYARD_SECONDS = 14;
const KITCHEN_SECONDS = 220;
const ESCAPE_LIMIT_SECONDS = 400;

function emptyInput() {
  return { left: false, right: false, jump: false, hide: false, dash: false, mute: false, anyKey: false, clicked: false, mouseX: 0, mouseY: 0 };
}

function hazardAhead(world, lookAhead) {
  const turkey = world.turkey;
  const front = turkey.x + turkey.width;
  let nearest = null;
  for (const obstacle of world.obstacles) {
    if (obstacle.kind === 'mud' || obstacle.kind === 'hay') continue;
    if (obstacle.x >= front && obstacle.x - front < lookAhead) {
      if (!nearest || obstacle.x < nearest.x) nearest = obstacle;
    }
  }
  for (const pumpkin of world.pumpkins) {
    if (!pumpkin.active) continue;
    if (pumpkin.x >= front - 40 && pumpkin.x - front < lookAhead) {
      if (!nearest || pumpkin.x < nearest.x) nearest = { x: pumpkin.x, width: pumpkin.width, kind: 'pumpkin' };
    }
  }
  return nearest;
}

function nearestHayAhead(world, range) {
  const centre = world.turkey.x + world.turkey.width / 2;
  for (const obstacle of world.obstacles) {
    if (obstacle.kind !== 'hay') continue;
    const baleCentre = obstacle.x + obstacle.width / 2;
    if (baleCentre >= centre - 30 && baleCentre - centre < range) return obstacle;
  }
  return null;
}

/** The autopilot's one decision a step: where to run and what to do. */
export function autopilot(world) {
  const input = emptyInput();
  const turkey = world.turkey;
  const farmer = world.farmer;
  input.right = true;
  const gap = turkey.x - farmer.x;
  const front = turkey.x + turkey.width;
  const speed = Math.max(turkey.vx, 120);

  // Farmer breathing down our neck and a hay bale nearby: hide.
  if (gap < 170 && farmer.state !== 'exhausted') {
    const bale = nearestHayAhead(world, 130);
    if (bale) {
      input.hide = true;
      input.right = Math.abs(turkey.x + turkey.width / 2 - (bale.x + bale.width / 2)) > 12;
      return input;
    }
    if (gap < 150 && turkey.dashCooldown <= 0) input.dash = true;
  }

  // A flaming oven ahead: wait for the burst to die down, then run.
  for (const obstacle of world.obstacles) {
    if (obstacle.kind !== 'oven' || !obstacle.flameOn) continue;
    const distance = obstacle.x - front;
    if (distance > 0 && distance < 230 && turkey.onGround) {
      input.right = false;
      return input;
    }
  }

  // Jump each hazard so the turkey is near the top of its jump while
  // crossing it: time the jump by time-to-arrival, not by distance,
  // so mud and slow-downs cannot make the turkey jump too early.
  // Jump late (0.30s out) so the turkey lands well past the hazard
  // instead of right in front of the next one; ovens are wide, so
  // jump them earlier and land on top of them. The second, mid-air
  // jump is spent only while falling toward a hazard — never while
  // still rising, or it is wasted before the next fence arrives.
  const hazard = hazardAhead(world, 300);
  if (hazard) {
    const closing = hazard.kind === 'pumpkin' ? speed + 180 : speed;
    const timeTo = (hazard.x - front) / closing;
    const window = hazard.kind === 'oven' ? 0.45 : hazard.kind === 'pumpkin' ? 0.42 : 0.3;
    if (turkey.onGround) {
      if (timeTo < window) input.jump = true;
    } else if (turkey.jumpsUsed < 2 && turkey.vy > -100 && timeTo < 0.35) {
      input.jump = true;
    }
  }
  // Knives overhead: keep running, and hop when one is about to land on us.
  for (const knife of world.knives) {
    if (!knife.active) continue;
    if (Math.abs(knife.x - turkey.x) < 120 && knife.y < turkey.y + 80 && knife.vy > 0) {
      input.jump = turkey.onGround || (turkey.jumpsUsed < 2 && turkey.vy > -100);
      break;
    }
  }
  return input;
}

/**
 * Stage the named scene on `world` and return the screen to draw and
 * the best score to show. Names: title, farmyard, kitchen, escaped.
 */
export function stageShot(name, world) {
  // The kitchen scene runs on its own seed: with the main seed the
  // farmer is never close while an oven is on screen, and the shot
  // must show the chase AND the oven together. Each scene is still
  // fully deterministic from its seed.
  resetWorld(world, name === 'kitchen' ? 20261139 : 20261127);
  if (name === 'title') {
    for (let i = 0; i < TITLE_SECONDS / STEP; i += 1) stepWorld(world, emptyInput(), STEP);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'kitchen' ? KITCHEN_SECONDS : name === 'escaped' ? ESCAPE_LIMIT_SECONDS : FARMYARD_SECONDS;
  if (name === 'kitchen') {
    // Run until the kitchen is reached with the farmer on the turkey's
    // tail AND a (flaming) oven on screen ahead: the shot must show
    // the chase, the oven and the danger together.
    for (let i = 0; i < KITCHEN_SECONDS / STEP; i += 1) {
      stepWorld(world, autopilot(world), STEP);
      if (world.status !== 'playing') break;
      const gap = world.turkey.x - world.farmer.x;
      const ovenAhead = world.obstacles.some(
        (o) => o.kind === 'oven' && o.x > world.turkey.x + 100 && o.x < world.turkey.x + 700,
      );
      if (world.stageIndex === 2 && gap < 220 && ovenAhead) break;
    }
    const over = world.status !== 'playing';
    return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.score };
  }
  for (let i = 0; i < limit / STEP; i += 1) {
    const events = stepWorld(world, autopilot(world), STEP);
    if (world.status !== 'playing') break;
    void events;
  }
  const over = world.status !== 'playing';
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.score };
}
