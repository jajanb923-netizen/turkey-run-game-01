// Gobble Dash — tuning and stage constants.
// One job: every number the world and the renderer agree on lives here,
// so difficulty and feel can be tuned without touching game logic.

export const VIEW = { width: 960, height: 540 };
export const GROUND_Y = 452;
export const GOAL_METERS = 1200;
export const PX_PER_METER = 40;
export const GOAL_PX = GOAL_METERS * PX_PER_METER;

export const TURKEY = {
  width: 58,
  height: 46,
  runSpeed: 285,
  accel: 2400,
  friction: 1800,
  jumpVelocity: 800,
  gravity: 2100,
  dashSpeed: 560,
  dashTime: 0.32,
  dashCooldown: 1.1,
  maxLives: 3,
};

export const FARMER = {
  width: 62,
  height: 104,
  patrolSpeed: 270,
  suspiciousSpeed: 295,
  chaseSpeed: 322,
  searchSpeed: 200,
  exhaustedSpeed: 115,
  spotRange: 430,
  chaseRange: 300,
  catchRange: 52,
  chaseTime: 3.2,
  exhaustedTime: 3.0,
  searchTime: 2.6,
};

// Stages the turkey runs through, farmyard -> barn -> kitchen.
// Each stage changes the palette, the hazards on the ground and how
// often the farmer throws his carving knife.
export const STAGES = [
  {
    name: 'FARMYARD',
    fromMeters: 0,
    toMeters: 400,
    skyTop: '#f7b733',
    skyBottom: '#fde9c8',
    hillFar: '#d99a4e',
    hillNear: '#b5772f',
    ground: '#a86a2c',
    groundTop: '#c98d3f',
    accent: '#7a4a1d',
    knifeEverySeconds: 9,
    pumpkinChance: 0.24,
    obstacleGapMin: 260,
    obstacleGapMax: 420,
  },
  {
    name: 'THE BARN',
    fromMeters: 400,
    toMeters: 800,
    skyTop: '#e08a3c',
    skyBottom: '#f6d9a8',
    hillFar: '#a8642a',
    hillNear: '#7e4a20',
    ground: '#8a5a26',
    groundTop: '#b07a35',
    accent: '#5d3a16',
    knifeEverySeconds: 6.5,
    pumpkinChance: 0.18,
    obstacleGapMin: 240,
    obstacleGapMax: 380,
  },
  {
    name: 'THE KITCHEN',
    fromMeters: 800,
    toMeters: 1200,
    skyTop: '#c96f3f',
    skyBottom: '#f2c184',
    hillFar: '#8a4a30',
    hillNear: '#63331f',
    ground: '#6e3f22',
    groundTop: '#96602f',
    accent: '#472515',
    knifeEverySeconds: 5.0,
    pumpkinChance: 0.1,
    obstacleGapMin: 220,
    obstacleGapMax: 340,
  },
];

export const SCORES = {
  corn: 10,
  feather: 25,
  pie: 50,
  meter: 1,
  nearMiss: 5,
  escapeBonus: 500,
};

export const KEYS = {
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  jump: ['ArrowUp', 'KeyW', 'Space'],
  hide: ['ArrowDown', 'KeyS'],
  dash: ['ShiftLeft', 'ShiftRight', 'KeyX'],
};
