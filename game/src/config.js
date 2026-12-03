// Every tuning number for Word Rift Relay in one place, so the rules in
// world.js read as plain English and the balance is easy to change.

/** Links in the chain that close the rift and win the game. */
export const CHAIN_TO_WIN = 15;

/** Wrong words, replays and timeouts each cost one strike; three ends the run. */
export const STRIKES_TO_LOSE = 3;

/** Seconds on the clock for a link: generous early, tighter as the chain grows. */
export const CLOCK = { first: 24, stepDown: 0.7, floor: 12 };

/** The rift letter appears from this link onward (1-based). */
export const RIFT_FROM_LINK = 3;

/** Letters shared between one word and the next: the overlap the chain hangs on. */
export const OVERLAP = 2;

/** A dead end (no word in the list can continue the chain) pays this bonus. */
export const DEAD_END_BONUS = 5;

/** Hints each run: a hint reveals one word that would fit right now. */
export const HINTS_PER_RUN = 3;

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'word-rift-relay.best';

export const PALETTE = {
  ink: '#17203a',
  paper: '#fdf6e3',
  accent: '#ff2a6d',
  teal: '#0e9594',
  gold: '#f2b134',
  good: '#1d9e75',
  bad: '#d64541',
  muted: '#6b7280',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
