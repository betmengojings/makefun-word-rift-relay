// The rules and state of Word Rift Relay, with no drawing and no browser in
// it: the chain of words, the two-letter overlap every new word must start
// with, the rift letter it must also contain, the clock, strikes, hints and
// score. step() runs the clock; submit() is the referee for one typed word
// and always answers with a plain reason, so the player learns the rule from
// the rejection itself.
import { CHAIN_TO_WIN, CLOCK, DEAD_END_BONUS, HINTS_PER_RUN, OVERLAP, RIFT_FROM_LINK, STRIKES_TO_LOSE } from './config.js';
import { SEEDS, WORDS, WORD_SET } from './words.js';

export const RESULT_OK = 'ok';
export const RESULT_WIN = 'win';
export const RESULT_DEAD_END = 'dead-end';

/** The two letters the next word must start with: the tail of the last word. */
export function requiredStart(word) {
  return word.slice(-OVERLAP);
}

/** Every list word that could legally continue the chain right now. */
export function continuations(state) {
  const start = requiredStart(state.chain[state.chain.length - 1]);
  return WORDS.filter((word) =>
    word.startsWith(start)
    && !state.used.has(word)
    && (state.riftLetter === '' || word.includes(state.riftLetter)));
}

/** Seconds allowed for the link the player is about to play (1-based). */
export function clockForLink(linkNumber) {
  return Math.max(CLOCK.floor, CLOCK.first - CLOCK.stepDown * (linkNumber - 1));
}

export function createWorld(random) {
  const state = {
    chain: [],
    used: new Set(),
    input: '',
    score: 0,
    strikes: 0,
    hintsLeft: HINTS_PER_RUN,
    hintWord: '',
    riftLetter: '',
    clockLeft: 0,
    clockFull: 1,
    over: false,
    won: false,
    message: '',
    messageKind: 'info',
  };

  /** Pick the rift letter for the next link: one letter some continuation uses. */
  function dealRiftLetter() {
    state.riftLetter = '';
    if (state.chain.length + 1 < RIFT_FROM_LINK) return;
    const options = continuations(state);
    if (options.length === 0) return;
    const word = options[Math.floor(random() * options.length)];
    const letter = word[Math.floor(random() * word.length)];
    // Only demand a letter that at least two continuations carry, so the
    // demand narrows the choice without quietly ending the run.
    const carriers = options.filter((option) => option.includes(letter));
    if (carriers.length >= 2) state.riftLetter = letter;
  }

  function dealClock() {
    state.clockFull = clockForLink(state.chain.length);
    state.clockLeft = state.clockFull;
  }

  function startLink() {
    state.input = '';
    state.hintWord = '';
    dealRiftLetter();
    dealClock();
  }

  /** A seed word this chain has not used yet, so a chain never repeats itself. */
  function freshSeed() {
    const fresh = SEEDS.filter((seed) => !state.used.has(seed));
    const pool = fresh.length > 0 ? fresh : SEEDS;
    return pool[Math.floor(random() * pool.length)];
  }

  function reset() {
    const seed = SEEDS[Math.floor(random() * SEEDS.length)];
    state.chain = [seed];
    state.used = new Set([seed]);
    state.score = 0;
    state.strikes = 0;
    state.hintsLeft = HINTS_PER_RUN;
    state.over = false;
    state.won = false;
    state.message = `Chain from ${seed.toUpperCase()}: play a word starting with ${requiredStart(seed).toUpperCase()}.`;
    state.messageKind = 'info';
    startLink();
  }

  function strike(reason) {
    state.strikes += 1;
    state.input = '';
    state.hintWord = '';
    if (state.strikes >= STRIKES_TO_LOSE) {
      state.over = true;
      state.won = false;
      state.message = `${reason} That is strike three — the rift stays open.`;
    } else {
      state.message = `${reason} Strike ${state.strikes} of ${STRIKES_TO_LOSE} — the clock restarts, same letters.`;
      dealClock();
    }
    state.messageKind = 'bad';
    return null;
  }

  /**
   * The referee. Returns RESULT_OK, RESULT_WIN, RESULT_DEAD_END, or null when
   * the word cost a strike. state.message always says what happened and why.
   */
  function submit() {
    const word = state.input.trim().toLowerCase();
    const start = requiredStart(state.chain[state.chain.length - 1]);
    if (word.length <= OVERLAP) return strike(`Too short — play a whole word starting with ${start.toUpperCase()}.`);
    if (!word.startsWith(start)) return strike(`It must start with ${start.toUpperCase()} — the last two letters of ${state.chain[state.chain.length - 1].toUpperCase()}.`);
    if (!WORD_SET.has(word)) return strike(`${word.toUpperCase()} is not in the word list — the list is the referee.`);
    if (state.used.has(word)) return strike(`${word.toUpperCase()} is already in this chain — no replays.`);
    if (state.riftLetter !== '' && !word.includes(state.riftLetter)) return strike(`The rift demands the letter ${state.riftLetter.toUpperCase()} somewhere in the word.`);

    const points = word.length - OVERLAP;
    state.score += points;
    state.chain.push(word);
    state.used.add(word);
    state.message = `${word.toUpperCase()} links in: +${points} points, one per new letter.`;
    state.messageKind = 'good';

    if (state.chain.length - 1 >= CHAIN_TO_WIN) {
      state.over = true;
      state.won = true;
      state.message = `${word.toUpperCase()} closes the rift — chain complete! Final score ${state.score}.`;
      return RESULT_WIN;
    }
    if (continuations({ ...state, riftLetter: '' }).length === 0) {
      // A genuine dead end: nobody could continue from here. Pay the bonus
      // and deal a fresh seed rather than punishing a good word.
      state.score += DEAD_END_BONUS;
      state.message = `Dead end — no word starts with ${requiredStart(word).toUpperCase()}. Bonus +${DEAD_END_BONUS}, fresh seed dealt.`;
      const seed = freshSeed();
      state.chain.push(seed);
      state.used.add(seed);
      startLink();
      return RESULT_DEAD_END;
    }
    startLink();
    return RESULT_OK;
  }

  /** Spend a hint: name one word that fits right now (never the only secret). */
  function useHint() {
    if (state.hintsLeft <= 0 || state.over) return;
    const options = continuations(state);
    if (options.length === 0) return;
    state.hintsLeft -= 1;
    state.hintWord = options[Math.floor(random() * options.length)];
    state.message = `Hint: ${state.hintWord.toUpperCase()} would link in. ${state.hintsLeft} hint(s) left.`;
    state.messageKind = 'info';
  }

  /** Run the clock down; returns true on the step the time runs out. */
  function step(dt) {
    if (state.over) return false;
    state.clockLeft -= dt;
    if (state.clockLeft > 0) return false;
    strike('Time! The clock ran out.');
    return true;
  }

  reset();
  return { state, reset, submit, useHint, step };
}
