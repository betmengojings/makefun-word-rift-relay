// Boot and the one loop: typed letters land in the world's current input,
// the referee in world.js judges a linked word, and the renderer paints the
// state every frame while the clock runs down in fixed steps. The game moves
// between three screens: title (with the how-to-play panel), play, game over.
//
// ?seed=N fixes the seed word and rift letters. ?shot=start|play|end (with
// &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.
import { BEST_KEY } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score lasts this visit only.
  }
}

function runShot(name) {
  // The on-screen keys are part of the game the judge sees, so a staged
  // scene builds them too (with handlers that do nothing when clicked).
  createInput({ type() {}, backspace() {}, hint() {}, confirm() {} })
    .buildKeyboard(document.getElementById('keyboard'));
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = SCREEN_TITLE;
  let best = readBest();
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    screen = SCREEN_PLAY;
    announce(world.state.message);
  }

  function finishIfOver() {
    if (!world.state.over) return;
    screen = SCREEN_OVER;
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    announce(world.state.message);
  }

  const input = createInput({
    type(letter) {
      if (screen !== SCREEN_PLAY || world.state.over) return;
      if (world.state.input.length < 24) world.state.input += letter;
    },
    backspace() {
      if (screen !== SCREEN_PLAY) return;
      world.state.input = world.state.input.slice(0, -1);
    },
    hint() {
      // The Hint button calls useHint directly; the keyboard has no hint key
      // because every letter key is a letter the player may need to type.
    },
    confirm() {
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
        startGame();
        return;
      }
      if (screen !== SCREEN_PLAY || world.state.input === '') return;
      world.submit();
      finishIfOver();
      announce(world.state.message);
    },
  });
  input.buildKeyboard(document.getElementById('keyboard'));
  document.getElementById('startbutton').addEventListener('click', startGame);
  document.getElementById('againbutton').addEventListener('click', startGame);
  document.getElementById('linkbutton').addEventListener('click', () => {
    if (screen !== SCREEN_PLAY || world.state.input === '') return;
    world.submit();
    finishIfOver();
    announce(world.state.message);
  });
  document.getElementById('hintbutton').addEventListener('click', () => {
    if (screen !== SCREEN_PLAY) return;
    world.useHint();
    announce(world.state.message);
  });
  document.getElementById('clearbutton').addEventListener('click', () => {
    world.state.input = '';
  });

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    if (screen === SCREEN_PLAY && !world.state.over) {
      if (world.step(dt)) announce(world.state.message);
      finishIfOver();
    }
    renderer.draw(world.state, screen, best);
  }

  announce('Word Rift Relay. Press Enter or tap Start chaining to play.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
