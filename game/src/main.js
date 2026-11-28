// Gobble Dash — entry point. Owns the animation loop, the screen
// state machine (title -> play -> over), the sounds that answer the
// world's events, and the ?shot= scenes the screenshots are taken
// from. The rules live in world.js, the pictures in render.js.
import { VIEW } from './config.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import {
  EVENT_CAUGHT,
  EVENT_ESCAPED,
  EVENT_HIT,
  EVENT_OVER,
  EVENT_PICKUP,
  EVENT_SPOTTED,
  EVENT_STAGE,
  createWorld,
  resetWorld,
  stepWorld,
} from './world.js';
import { RESTART_BUTTON, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, START_BUTTON, drawFrame } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');

const sounds = new SoundBank();
const input = new Input(canvas);
input.onFirstGesture = () => sounds.unlock();

const world = createWorld(20261127);
let screen = SCREEN_TITLE;
let best = 0;
let staged = null;
let lastTime = 0;
let announced = '';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
if (shotName) {
  staged = stageShot(shotName, world);
  screen = staged.screen;
  best = staged.best;
  world.best = best;
}

function announce(text) {
  if (text === announced) return;
  announced = text;
  statusLine.textContent = text;
}

function startGame() {
  resetWorld(world, 20261127 + Math.floor(Math.random() * 100000));
  world.best = best;
  screen = SCREEN_PLAY;
  sounds.gobble();
  announce('The escape is on! Run from the farmer.');
}

function restartGame() {
  startGame();
}

function playEventSounds(events) {
  if (events & EVENT_PICKUP) sounds.pickup();
  if (events & EVENT_SPOTTED) sounds.alarm();
  if (events & EVENT_STAGE) sounds.stage();
  if (events & EVENT_HIT) sounds.hurt();
  if (events & EVENT_CAUGHT) sounds.caught();
  if (events & EVENT_ESCAPED) sounds.escaped();
}

function buttonClicked(button) {
  return input.mouseOver(button);
}

function frame(time) {
  const dt = Math.min(0.05, (time - lastTime) / 1000 || 0);
  lastTime = time;
  const keys = input.snapshot();
  if (keys.mute) {
    const muted = sounds.toggleMute();
    announce(muted ? 'Sound off.' : 'Sound on.');
  }

  if (!staged) {
    if (screen === SCREEN_TITLE) {
      if ((keys.anyKey && (keys.jump || input.held.has('Enter'))) || keys.clicked) {
        if (keys.clicked && !buttonClicked(START_BUTTON)) {
          // A click anywhere on the title starts the escape too.
        }
        sounds.click();
        startGame();
      }
    } else if (screen === SCREEN_PLAY) {
      const events = stepWorld(world, keys, dt);
      playEventSounds(events);
      if (events & EVENT_OVER) {
        best = Math.max(best, world.score);
        world.best = best;
        screen = SCREEN_OVER;
        announce(world.status === 'escaped' ? 'You escaped! Thanksgiving is saved.' : 'Caught! The farmer got the turkey.');
      }
    } else if (screen === SCREEN_OVER) {
      if (keys.anyKey && input.held.has('KeyR')) {
        sounds.click();
        restartGame();
      } else if (keys.clicked && buttonClicked(RESTART_BUTTON)) {
        sounds.click();
        restartGame();
      } else if (keys.clicked) {
        sounds.click();
        restartGame();
      }
    }
  }

  drawFrame(ctx, world, screen);
  requestAnimationFrame(frame);
}

if (staged) {
  // A staged screenshot scene: draw once, fully settled, no loop.
  drawFrame(ctx, world, screen);
  window.__gobbleDash = { world, screen, staged: true };
} else {
  window.__gobbleDash = { world, get screen() { return screen; }, staged: false, startGame, restartGame };
  requestAnimationFrame(frame);
}
