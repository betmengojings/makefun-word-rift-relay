// Drawing only, with the DOM: the world's state in, the page updated out.
// Every word is shown whole and readable — the chain as chips with each
// word's last two letters picked out in gold (the baton the next word must
// take), the current word huge with its tail underlined, the typed answer
// under it with the required opening letters already lit in teal.
import { CHAIN_TO_WIN, STRIKES_TO_LOSE } from './config.js';
import { requiredStart } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

function el(id) {
  return document.getElementById(id);
}

/** One chain chip: the word, its last two letters in gold. */
function chip(word, isLast) {
  const span = document.createElement('span');
  span.className = isLast ? 'chip last' : 'chip';
  const head = document.createElement('span');
  head.textContent = word.slice(0, -2).toUpperCase();
  const tail = document.createElement('span');
  tail.className = 'tail';
  tail.textContent = word.slice(-2).toUpperCase();
  span.appendChild(head);
  span.appendChild(tail);
  return span;
}

function fillChain(container, chain) {
  container.textContent = '';
  chain.forEach((word, index) => {
    container.appendChild(chip(word, index === chain.length - 1));
  });
}

export function createRenderer() {
  const screens = {
    [SCREEN_TITLE]: el('screen-title'),
    [SCREEN_PLAY]: el('screen-play'),
    [SCREEN_OVER]: el('screen-over'),
  };
  const fields = {
    bestLine: el('bestline'),
    score: el('score'),
    links: el('links'),
    hints: el('hints'),
    strikes: el('strikes'),
    clockbar: el('clockbar'),
    chain: el('chain'),
    currentWord: el('currentword'),
    riftLine: el('riftline'),
    typed: el('typed'),
    message: el('message'),
    overTitle: el('overtitle'),
    finalScore: el('finalscore'),
    finalChain: el('finalchain'),
    overLine: el('overline'),
  };
  let shownScreen = '';

  function drawPlay(state) {
    fields.score.textContent = `Score ${state.score}`;
    fields.links.textContent = `Link ${state.chain.length - 1} / ${CHAIN_TO_WIN}`;
    fields.hints.textContent = `Hints ${state.hintsLeft}`;
    fields.strikes.textContent = '●'.repeat(state.strikes) + '○'.repeat(STRIKES_TO_LOSE - state.strikes);
    const fraction = Math.max(0, state.clockLeft / state.clockFull);
    fields.clockbar.style.width = `${Math.round(fraction * 100)}%`;
    fields.clockbar.className = fraction < 0.3 ? 'low' : '';
    fields.clockbar.id = 'clockbar';
    fillChain(fields.chain, state.chain);
    const current = state.chain[state.chain.length - 1];
    fields.currentWord.textContent = '';
    const head = document.createElement('span');
    head.textContent = current.slice(0, -2).toUpperCase();
    const tail = document.createElement('span');
    tail.className = 'tail';
    tail.textContent = current.slice(-2).toUpperCase();
    fields.currentWord.appendChild(head);
    fields.currentWord.appendChild(tail);
    if (state.riftLetter !== '') {
      fields.riftLine.textContent = 'The rift demands this letter somewhere in your word: ';
      const letter = document.createElement('span');
      letter.className = 'letter';
      letter.textContent = state.riftLetter.toUpperCase();
      fields.riftLine.appendChild(letter);
    } else {
      fields.riftLine.textContent = 'No rift letter yet — any word with the right start links in.';
    }
    const typed = state.input.toUpperCase();
    const start = requiredStart(current).toUpperCase();
    fields.typed.textContent = '';
    const lit = document.createElement('span');
    lit.className = 'head';
    lit.textContent = typed.startsWith(start) ? start : typed.slice(0, 2);
    fields.typed.appendChild(lit);
    fields.typed.appendChild(document.createTextNode(typed.slice(lit.textContent.length) || ''));
    if (typed === '') fields.typed.textContent = 'type your word…';
    fields.message.textContent = state.message;
    fields.message.className = state.messageKind;
    fields.message.id = 'message';
  }

  function drawOver(state, best) {
    fields.overTitle.textContent = state.won ? '🎉 Rift closed — you win!' : 'The rift stays open';
    fields.finalScore.textContent = `Score ${state.score} · Best ${best} · ${state.chain.length - 1} links chained`;
    fillChain(fields.finalChain, state.chain);
    fields.overLine.textContent = state.won
      ? 'Fifteen links and the chain held from the first word to the last. Play again and a new seed word opens a different rift — no two chains run the same way twice.'
      : `${state.message} The whole chain is above: every word really did hand its last two letters to the next. One more run starts from a fresh seed word.`;
  }

  /** Paint the current screen: title, play or game over. */
  function draw(state, screen, best) {
    if (screen !== shownScreen) {
      shownScreen = screen;
      for (const name of Object.keys(screens)) screens[name].classList.toggle('hidden', name !== screen);
    }
    if (screen === SCREEN_TITLE) fields.bestLine.textContent = `Best score: ${best}`;
    else if (screen === SCREEN_PLAY) drawPlay(state);
    else if (screen === SCREEN_OVER) drawOver(state, best);
  }

  return { draw };
}
