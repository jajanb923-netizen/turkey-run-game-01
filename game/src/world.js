// The game world: the turkey, the farmer's hunt, the hazards and the
// pickups of three stages, farmyard -> barn -> kitchen. Pure rules —
// no drawing and no sound here, so the screenshot stager can run the
// exact same world forward without a screen.
import { FARMER, GOAL_METERS, GOAL_PX, GROUND_Y, PX_PER_METER, SCORES, STAGES, TURKEY } from './config.js';
import { boxesOverlap, clamp, makeRandom, randomInt, randomPick } from './random.js';

export const EVENT_NONE = 0;
export const EVENT_HIT = 1;
export const EVENT_SPOTTED = 2;
export const EVENT_CAUGHT = 4;
export const EVENT_ESCAPED = 8;
export const EVENT_OVER = 16;
export const EVENT_STAGE = 32;
export const EVENT_PICKUP = 64;
export const EVENT_HIDDEN = 128;

export const FARMER_PATROL = 'patrol';
export const FARMER_SUSPICIOUS = 'suspicious';
export const FARMER_CHASE = 'chase';
export const FARMER_SEARCH = 'search';
export const FARMER_EXHAUSTED = 'exhausted';

const STEP = 1 / 60;

function makeTurkey() {
  return {
    x: 120,
    y: GROUND_Y - TURKEY.height,
    vx: 0,
    vy: 0,
    width: TURKEY.width,
    height: TURKEY.height,
    onGround: true,
    jumpsUsed: 0,
    facing: 1,
    lives: TURKEY.maxLives,
    hidden: false,
    hideBale: null,
    invulnerable: 0,
    dashTime: 0,
    dashCooldown: 0,
    runCycle: 0,
    moving: false,
  };
}

function makeFarmer() {
  return {
    x: -420,
    y: GROUND_Y - FARMER.height,
    vx: 0,
    width: FARMER.width,
    height: FARMER.height,
    state: FARMER_PATROL,
    stateTime: 0,
    facing: 1,
    throwTimer: 4,
    searchX: 0,
    stride: 0,
    tired: 0,
    retreating: false,
  };
}

export function createWorld(seed) {
  const world = {
    seed,
    random: makeRandom(seed),
    time: 0,
    status: 'playing',
    score: 0,
    best: 0,
    distanceMeters: 0,
    stageIndex: 0,
    stageBanner: 0,
    cameraX: 0,
    turkey: makeTurkey(),
    farmer: makeFarmer(),
    obstacles: [],
    pickups: [],
    knives: [],
    pumpkins: [],
    nextSpawnX: 500,
    nextCornX: 700,
    alert: 0,
    lastHurt: '',
    banner: '',
    bannerTime: 0,
    shake: 0,
  };
  seedInitialField(world);
  return world;
}

export function resetWorld(world, seed) {
  const fresh = createWorld(seed === undefined ? world.seed : seed);
  Object.keys(fresh).forEach((key) => {
    world[key] = fresh[key];
  });
}

function stageFor(meters) {
  for (let i = STAGES.length - 1; i >= 0; i -= 1) {
    if (meters >= STAGES[i].fromMeters) return i;
  }
  return 0;
}

function seedInitialField(world) {
  // A friendly opening: two hay bales to learn hiding, corn to chase,
  // and the farmer still a long way behind the turkey.
  addObstacle(world, 'hay', 420);
  addObstacle(world, 'fence', 640);
  addPickupArc(world, 640, 3);
  addObstacle(world, 'hay', 900);
  addObstacle(world, 'mud', 1080);
  addPickupLine(world, 1120, 4);
  world.nextSpawnX = 1350;
  world.nextCornX = 1500;
}

function addObstacle(world, kind, x) {
  const sizes = {
    fence: { width: 26, height: 52 },
    mud: { width: 150, height: 10 },
    hay: { width: 78, height: 62 },
    pitchfork: { width: 24, height: 58 },
    oven: { width: 120, height: 96 },
  };
  const size = sizes[kind];
  const obstacle = {
    kind,
    x,
    y: GROUND_Y - size.height,
    width: size.width,
    height: size.height,
    flameOn: false,
    flameTimer: 1.2 + world.random() * 0.8,
    passed: false,
  };
  world.obstacles.push(obstacle);
  return obstacle;
}

function addPickup(world, kind, x, y) {
  world.pickups.push({ kind, x, y, width: 26, height: 26, taken: false, bob: world.random() * 6 });
}

function addPickupArc(world, centreX, count) {
  for (let i = 0; i < count; i += 1) {
    const offset = (i - (count - 1) / 2) * 44;
    addPickup(world, 'corn', centreX + offset, GROUND_Y - 120 + Math.abs(offset) * 0.55);
  }
}

function addPickupLine(world, startX, count) {
  for (let i = 0; i < count; i += 1) {
    addPickup(world, 'corn', startX + i * 46, GROUND_Y - 34);
  }
}

function spawnAhead(world) {
  const stage = STAGES[world.stageIndex];
  const horizon = world.cameraX + 1500;
  while (world.nextSpawnX < horizon) {
    const x = world.nextSpawnX;
    const roll = world.random();
    if (world.stageIndex === 2) {
      if (roll < 0.34) addObstacle(world, 'oven', x);
      else if (roll < 0.58) addObstacle(world, 'pitchfork', x);
      else if (roll < 0.74) addObstacle(world, 'hay', x);
      else addObstacle(world, 'fence', x);
    } else if (world.stageIndex === 1) {
      if (roll < 0.3) addObstacle(world, 'hay', x);
      else if (roll < 0.55) addObstacle(world, 'fence', x);
      else if (roll < 0.75) addObstacle(world, 'pitchfork', x);
      else addObstacle(world, 'mud', x);
    } else if (roll < 0.3) {
      addObstacle(world, 'fence', x);
    } else if (roll < 0.52) {
      addObstacle(world, 'hay', x);
    } else if (roll < 0.74) {
      addObstacle(world, 'mud', x);
    } else {
      addObstacle(world, 'fence', x);
    }
    if (world.random() < 0.5) addPickupArc(world, x + 90, 3);
    if (world.random() < stage.pumpkinChance) {
      world.pumpkins.push({
        x: x + 430,
        y: GROUND_Y - 34,
        width: 36,
        height: 34,
        vx: -130 - world.random() * 50,
        spin: 0,
        active: true,
      });
    }
    if (world.random() < 0.1) addPickup(world, 'feather', x + 60, GROUND_Y - 150);
    if (world.random() < 0.05) addPickup(world, 'pie', x + 40, GROUND_Y - 34);
    world.nextSpawnX = x + randomInt(world.random, stage.obstacleGapMin, stage.obstacleGapMax);
  }
  while (world.nextCornX < horizon) {
    if (world.random() < 0.7) addPickupLine(world, world.nextCornX, randomInt(world.random, 3, 5));
    world.nextCornX += randomInt(world.random, 380, 620);
  }
}

function nearestHay(world, x, range) {
  let best = null;
  for (const obstacle of world.obstacles) {
    if (obstacle.kind !== 'hay') continue;
    const centre = obstacle.x + obstacle.width / 2;
    if (Math.abs(centre - x) < range && (!best || Math.abs(centre - x) < Math.abs(best.x + best.width / 2 - x))) best = obstacle;
  }
  return best;
}

function hurtTurkey(world, events, cause) {
  const turkey = world.turkey;
  if (turkey.invulnerable > 0 || world.status !== 'playing') return events;
  world.lastHurt = cause;
  turkey.lives -= 1;
  turkey.invulnerable = 2;
  turkey.hidden = false;
  turkey.hideBale = null;
  turkey.vx = cause === 'farmer' ? 320 : -260;
  turkey.vy = -320;
  turkey.onGround = false;
  world.shake = 0.35;
  world.banner = cause === 'farmer' ? 'CAUGHT BY THE FARMER!' : cause === 'oven' ? 'TOO HOT! THE OVEN BITES!' : 'OUCH! THAT HURT!';
  world.bannerTime = 1.4;
  if (cause === 'farmer') {
    world.farmer.x = turkey.x - 380;
    world.farmer.state = FARMER_PATROL;
    world.farmer.stateTime = 0;
    events |= EVENT_CAUGHT;
  }
  events |= EVENT_HIT;
  if (turkey.lives <= 0) {
    world.status = 'caught';
    events |= EVENT_OVER;
  }
  return events;
}

function updateTurkey(world, input, dt) {
  const turkey = world.turkey;
  if (world.status !== 'playing') return;
  turkey.invulnerable = Math.max(0, turkey.invulnerable - dt);
  turkey.dashCooldown = Math.max(0, turkey.dashCooldown - dt);

  // Hiding: duck behind a hay bale while the farmer loses the trail.
  const bale = nearestHay(world, turkey.x + turkey.width / 2, 70);
  if (input.hide && bale && turkey.onGround) {
    if (!turkey.hidden) {
      turkey.hidden = true;
      turkey.hideBale = bale;
    }
  } else if (!input.hide || !bale) {
    turkey.hidden = false;
    turkey.hideBale = null;
  }
  if (turkey.hidden) {
    turkey.vx = 0;
    turkey.x = bale.x + bale.width / 2 - turkey.width / 2;
    return;
  }

  const inMud = world.obstacles.some(
    (o) => o.kind === 'mud' && turkey.x + turkey.width > o.x && turkey.x < o.x + o.width && turkey.onGround,
  );
  const topSpeed = TURKEY.runSpeed * (inMud ? 0.45 : 1);
  if (input.right) {
    turkey.vx = Math.min(topSpeed, turkey.vx + TURKEY.accel * dt);
    turkey.facing = 1;
  } else if (input.left) {
    turkey.vx = Math.max(-topSpeed * 0.7, turkey.vx - TURKEY.accel * dt);
    turkey.facing = -1;
  } else {
    const friction = TURKEY.friction * dt;
    turkey.vx = Math.abs(turkey.vx) <= friction ? 0 : turkey.vx - Math.sign(turkey.vx) * friction;
  }
  if (input.dash && turkey.dashCooldown <= 0 && turkey.dashTime <= 0) {
    turkey.dashTime = TURKEY.dashTime;
    turkey.dashCooldown = TURKEY.dashCooldown;
  }
  if (turkey.dashTime > 0) {
    turkey.dashTime -= dt;
    turkey.vx = turkey.facing * TURKEY.dashSpeed;
  }
  // Two jumps: the turkey can flap once more in mid-air, so a fence
  // right behind another one, or a pumpkin rolling in under a jump,
  // is still survivable. Landing resets the count.
  if (input.jump && (turkey.onGround || turkey.jumpsUsed < 2)) {
    turkey.vy = -TURKEY.jumpVelocity;
    turkey.onGround = false;
    turkey.jumpsUsed += 1;
  }
  turkey.vy += TURKEY.gravity * dt;
  turkey.x += turkey.vx * dt;
  turkey.y += turkey.vy * dt;
  turkey.x = Math.max(0, turkey.x);
  turkey.moving = Math.abs(turkey.vx) > 20;
  if (turkey.moving && turkey.onGround) turkey.runCycle += dt * Math.abs(turkey.vx) * 0.045;

  // Land on the ground and on top of solid obstacles.
  if (turkey.y + turkey.height >= GROUND_Y) {
    turkey.y = GROUND_Y - turkey.height;
    turkey.vy = 0;
    turkey.onGround = true;
    turkey.jumpsUsed = 0;
  }
  for (const obstacle of world.obstacles) {
    if (obstacle.kind === 'mud') continue;
    const feet = turkey.y + turkey.height;
    const wasAbove = feet - turkey.vy * dt <= obstacle.y + 10;
    if (wasAbove && turkey.vy >= 0 && turkey.x + turkey.width > obstacle.x + 4 && turkey.x < obstacle.x + obstacle.width - 4) {
      if (feet >= obstacle.y && feet <= obstacle.y + 26) {
        turkey.y = obstacle.y - turkey.height;
        turkey.vy = 0;
        turkey.onGround = true;
        turkey.jumpsUsed = 0;
      }
    }
  }
}

function updateFarmer(world, dt) {
  const farmer = world.farmer;
  const turkey = world.turkey;
  farmer.stateTime += dt;
  farmer.stride += dt;
  const gap = turkey.x - farmer.x;
  const turkeyVisible = !turkey.hidden && world.status === 'playing';
  const stage = STAGES[world.stageIndex];

  let speed = FARMER.patrolSpeed;
  if (farmer.state === FARMER_PATROL) {
    if (turkeyVisible && gap > 0 && gap < FARMER.spotRange) {
      farmer.state = FARMER_SUSPICIOUS;
      farmer.stateTime = 0;
    }
  } else if (farmer.state === FARMER_SUSPICIOUS) {
    speed = FARMER.suspiciousSpeed;
    if (turkeyVisible && gap < FARMER.chaseRange) {
      farmer.state = FARMER_CHASE;
      farmer.stateTime = 0;
    } else if (!turkeyVisible || gap > FARMER.spotRange * 1.4) {
      farmer.state = FARMER_PATROL;
      farmer.stateTime = 0;
    }
  } else if (farmer.state === FARMER_CHASE) {
    speed = FARMER.chaseSpeed;
    if (farmer.stateTime > FARMER.chaseTime) {
      farmer.state = FARMER_EXHAUSTED;
      farmer.stateTime = 0;
      farmer.tired = 1;
    } else if (!turkeyVisible) {
      farmer.state = FARMER_SEARCH;
      farmer.stateTime = 0;
      farmer.searchX = turkey.x;
    }
  } else if (farmer.state === FARMER_SEARCH) {
    speed = FARMER.searchSpeed;
    farmer.x += (farmer.searchX > farmer.x ? 1 : -1) * speed * dt;
    farmer.facing = farmer.searchX > farmer.x ? 1 : -1;
    if (farmer.stateTime > FARMER.searchTime || Math.abs(farmer.searchX - farmer.x) < 20) {
      // Nothing found: fall back and resume trailing from behind,
      // instead of standing on the hiding spot forever.
      farmer.retreating = true;
      farmer.state = FARMER_PATROL;
      farmer.stateTime = 0;
    }
    return;
  } else if (farmer.state === FARMER_EXHAUSTED) {
    speed = FARMER.exhaustedSpeed;
    farmer.tired = Math.max(0, 1 - farmer.stateTime / FARMER.exhaustedTime);
    if (farmer.stateTime > FARMER.exhaustedTime) {
      farmer.state = FARMER_PATROL;
      farmer.stateTime = 0;
    }
  }

  // The farmer always closes in on the turkey; he never drifts ahead.
  // After a fruitless search he falls back first, so he cannot stall
  // on top of the turkey's hiding spot while it waits him out.
  if (farmer.retreating) {
    farmer.x -= speed * 0.6 * dt;
    farmer.facing = -1;
    if (gap > 300) farmer.retreating = false;
  } else if (gap > 60) {
    farmer.x += speed * dt;
    farmer.facing = 1;
  } else if (gap < -40) {
    farmer.x -= speed * 0.5 * dt;
    farmer.facing = -1;
  } else if (!turkeyVisible) {
    farmer.state = FARMER_SEARCH;
    farmer.stateTime = 0;
    farmer.searchX = turkey.x;
  }
  farmer.x = Math.min(farmer.x, turkey.x + 40);

  // In the barn and the kitchen the farmer hurls his carving knife.
  farmer.throwTimer -= dt;
  if (farmer.throwTimer <= 0 && world.status === 'playing' && turkeyVisible && gap > 80 && gap < 620) {
    farmer.throwTimer = stage.knifeEverySeconds * (0.8 + world.random() * 0.5);
    const flight = clamp(gap / 520, 0.5, 1.1);
    world.knives.push({
      x: farmer.x + farmer.width - 10,
      y: farmer.y + 30,
      vx: 430 * flight,
      vy: -260,
      rotation: 0,
      width: 34,
      height: 10,
      active: true,
      nearMissed: false,
    });
  }
}

function updateHazards(world, dt) {
  for (const obstacle of world.obstacles) {
    if (obstacle.kind !== 'oven') continue;
    obstacle.flameTimer -= dt;
    if (obstacle.flameTimer <= 0) {
      obstacle.flameOn = !obstacle.flameOn;
      obstacle.flameTimer = obstacle.flameOn ? 1.3 + world.random() * 0.4 : 1.5 + world.random() * 0.6;
    }
  }
  for (const pumpkin of world.pumpkins) {
    if (!pumpkin.active) continue;
    pumpkin.x += pumpkin.vx * dt;
    pumpkin.spin += dt * 6;
    if (pumpkin.x < world.cameraX - 200) pumpkin.active = false;
  }
  for (const knife of world.knives) {
    if (!knife.active) continue;
    knife.vy += 1400 * dt;
    knife.x += knife.vx * dt;
    knife.y += knife.vy * dt;
    knife.rotation += dt * 14;
    if (knife.y > GROUND_Y + 40 || knife.x > world.cameraX + 1400) knife.active = false;
  }
}

function updateCollisions(world) {
  const turkey = world.turkey;
  let events = EVENT_NONE;
  if (world.status !== 'playing' || turkey.hidden) return events;

  // Solid hazards: fences, pitchforks and ovens hurt on a side hit.
  for (const obstacle of world.obstacles) {
    if (obstacle.kind === 'mud' || obstacle.kind === 'hay') continue;
    const box = { x: obstacle.x, y: obstacle.y, width: obstacle.width, height: obstacle.height };
    if (!boxesOverlap(turkey, box)) continue;
    const feet = turkey.y + turkey.height;
    if (feet <= obstacle.y + 12) continue; // landed on top, safe
    events = hurtTurkey(world, events, obstacle.kind === 'oven' ? 'oven' : 'hazard');
    return events;
  }
  // Oven flames burst out of the oven's front at ground level while
  // they burn: do not walk up to a flaming oven, jump over it instead.
  for (const obstacle of world.obstacles) {
    if (obstacle.kind !== 'oven' || !obstacle.flameOn) continue;
    const burst = { x: obstacle.x - 70, y: GROUND_Y - 50, width: 70, height: 50 };
    if (boxesOverlap(turkey, burst)) {
      events = hurtTurkey(world, events, 'oven');
      return events;
    }
  }
  for (const pumpkin of world.pumpkins) {
    if (pumpkin.active && boxesOverlap(turkey, pumpkin)) {
      pumpkin.active = false;
      events = hurtTurkey(world, events, 'pumpkin');
      return events;
    }
  }
  for (const knife of world.knives) {
    if (!knife.active) continue;
    if (boxesOverlap(turkey, knife)) {
      knife.active = false;
      events = hurtTurkey(world, events, 'knife');
      return events;
    }
    if (!knife.nearMissed && Math.abs(knife.x - (turkey.x + turkey.width / 2)) < 60 && Math.abs(knife.y - (turkey.y + turkey.height / 2)) < 70) {
      knife.nearMissed = true;
      world.score += SCORES.nearMiss;
      world.banner = 'CLOSE ONE! +5';
      world.bannerTime = 0.9;
    }
  }
  // Pickups.
  for (const pickup of world.pickups) {
    if (pickup.taken) continue;
    const box = { x: pickup.x - 13, y: pickup.y - 13, width: 26, height: 26 };
    if (!boxesOverlap(turkey, box)) continue;
    pickup.taken = true;
    if (pickup.kind === 'corn') world.score += SCORES.corn;
    else if (pickup.kind === 'feather') world.score += SCORES.feather;
    else if (pickup.kind === 'pie') {
      world.score += SCORES.pie;
      turkey.lives = Math.min(TURKEY.maxLives, turkey.lives + 1);
    }
    events |= EVENT_PICKUP;
  }
  // The farmer's catch.
  const farmer = world.farmer;
  const farmerBox = { x: farmer.x + 8, y: farmer.y, width: farmer.width - 16, height: farmer.height };
  if (boxesOverlap(turkey, farmerBox)) {
    events = hurtTurkey(world, events, 'farmer');
  }
  return events;
}

function pruneBehind(world) {
  const cutoff = world.cameraX - 300;
  world.obstacles = world.obstacles.filter((o) => o.x + o.width > cutoff);
  world.pickups = world.pickups.filter((p) => !p.taken && p.x > cutoff);
  world.knives = world.knives.filter((k) => k.active);
  world.pumpkins = world.pumpkins.filter((p) => p.active);
}

/** Advance the world one fixed step. Returns a bitmask of EVENT_* flags. */
export function stepWorld(world, input, dt) {
  const step = dt || STEP;
  let events = EVENT_NONE;
  if (world.status === 'playing') {
    world.time += step;
    const previousStage = world.stageIndex;
    updateTurkey(world, input, step);
    updateFarmer(world, step);
    updateHazards(world, step);
    events |= updateCollisions(world);

    const meters = Math.max(0, world.turkey.x / PX_PER_METER);
    const gained = meters - world.distanceMeters;
    if (gained > 0) {
      world.distanceMeters = meters;
      world.score += Math.floor(gained * SCORES.meter);
    }
    world.stageIndex = stageFor(world.distanceMeters);
    if (world.stageIndex !== previousStage) {
      world.stageBanner = 2.6;
      events |= EVENT_STAGE;
    }
    world.cameraX = Math.max(0, world.turkey.x - 220);
    world.alert = world.farmer.state === FARMER_CHASE || world.farmer.state === FARMER_SUSPICIOUS ? 1 : Math.max(0, world.alert - step * 2);
    if (world.farmer.state === FARMER_CHASE && world.alert === 1 && world.time % 1 < step * 2) events |= EVENT_SPOTTED;

    if (world.distanceMeters >= GOAL_METERS) {
      world.status = 'escaped';
      world.score += SCORES.escapeBonus;
      events |= EVENT_ESCAPED | EVENT_OVER;
    }
    spawnAhead(world);
    pruneBehind(world);
  }
  world.bannerTime = Math.max(0, world.bannerTime - step);
  world.stageBanner = Math.max(0, world.stageBanner - step);
  world.shake = Math.max(0, world.shake - step);
  return events;
}

/** Stage name and palette for the renderer's current view. */
export function currentStage(world) {
  return STAGES[world.stageIndex];
}

export { randomPick };
