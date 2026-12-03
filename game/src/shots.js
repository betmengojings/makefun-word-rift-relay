// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// referee forward from a fresh world — the play scene links four real words
// through the real submit() and leaves a fifth half-typed, the end scene
// plays a full winning chain of fifteen links — so every screenshot is what
// a real game looks like, and the same seed always stages the same scene.
import { continuations } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/**
 * Play one legal word through the referee, honestly: of the words that fit
 * now, take the one whose own last two letters open the most continuations —
 * the choice a careful player makes when they look one link ahead.
 */
function playOneLink(world) {
  const options = continuations(world.state);
  if (options.length === 0) return false;
  let best = options[0];
  let bestOpenings = -1;
  for (const option of options) {
    const trial = {
      chain: [...world.state.chain, option],
      used: new Set([...world.state.used, option]),
      riftLetter: '',
    };
    const openings = continuations(trial).length;
    if (openings > bestOpenings) {
      bestOpenings = openings;
      best = option;
    }
  }
  world.state.input = best;
  return world.submit() !== null;
}

/**
 * Set `world` to the named scene (start, play or end; any other name is
 * start) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'play') {
    for (let link = 0; link < 4; link += 1) playOneLink(world);
    world.useHint();
    // The player is typing the very word the hint just named, four letters in.
    world.state.input = world.state.hintWord !== '' ? world.state.hintWord.slice(0, 4) : '';
    world.state.clockLeft = world.state.clockFull * 0.62;
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'end') {
    let guard = 0;
    while (!world.state.over && guard < 40) {
      if (!playOneLink(world)) break;
      guard += 1;
    }
    return { screen: SCREEN_OVER, best: world.state.score };
  }
  return { screen: SCREEN_TITLE, best: 0 };
}
