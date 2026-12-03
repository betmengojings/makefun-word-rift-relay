[![make.fun badge](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![make.fun rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/betmengojings/makefun-word-rift-relay/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![make.fun reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/betmengojings/makefun-word-rift-relay/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![make.fun entry](https://img.shields.io/badge/make.fun-entry-FF2A6D?style=for-the-badge)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![make.fun bounty](https://img.shields.io/badge/make.fun_bounty-%24100_%C2%B7_10_places_paid-FF2A6D?style=for-the-badge)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![make.fun maker](https://img.shields.io/badge/make.fun_maker-betmengojing-FF2A6D?style=for-the-badge)](https://make.fun/profile)

# Word Rift Relay

An original word game built for make.fun's "Build a Word Game People Want to
Play" bounty ($100 in USDC). Every word you play hands you the start of the
next one — and a rift is opening while you think.

## The game

You are dealt a word, for example **STAR**. Play a word that **starts with
the last two letters** of the word before it: STAR → **AR**ROW → **OW**NER →
**ER**ASER …

- **The rift letter.** From link 3 on, each link also demands one letter
  somewhere in your word. It narrows the search without ending the run: the
  game only demands a letter at least two legal words carry.
- **Scoring.** Exactly 1 point per new letter past the two-letter overlap, so
  longer words pay more and no word can be farmed.
- **The clock.** Each link has a timer (24 s at first) that shrinks as the
  chain grows. A timeout is a strike.
- **Strikes.** A word that starts wrong, repeats a word already in the chain,
  misses the rift letter, or is not in the game's 2,007-word list costs one
  strike — and the game always says exactly which rule it broke. Three
  strikes and the rift stays open: you lose.
- **Winning.** Chain **15 links** to close the rift and win. A genuine dead
  end (no list word can continue) is never punished: +5 bonus and a fresh
  seed word is dealt into the same chain.
- **Hints.** Three per run; a hint names one word that would link in now.
- **Controls.** Type on a physical keyboard or tap the on-screen letter
  keys (touch works), Enter / "Link it" submits, Backspace edits. The page
  is responsive on desktop, tablet and mobile, loads with no network and
  never reloads.

The word list is the referee: 2,007 common English words in
`game/src/words.js`, hand-picked so chains can actually run — for almost
every two-letter ending, a word in the list begins with it.

## Play it locally

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

Open <http://localhost:8080> in a desktop browser. No build step, no
install, no network: `game/index.html` and its ES modules are the whole game.

Deterministic scenes for screenshots: `?seed=1`,
`?shot=start&seed=1`, `?shot=play&seed=1`, `?shot=end&seed=1`.

## Hand-in (what main.ts does)

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` there with the vendored
`vendor/makefun-game.ts` library, exactly as the make.fun grader runs it.

## Layout

- `game/index.html` — the page, its style, and the how-to-play panel
- `game/src/words.js` — the word list and the seed words
- `game/src/world.js` — the rules: chain, referee, rift letter, clock, strikes
- `game/src/config.js` — every tuning number in one place
- `game/src/render.js` — DOM rendering of the chain, clock and feedback
- `game/src/input.js` — keyboard and on-screen touch keys
- `game/src/shots.js` — the deterministic screenshot scenes
- `game/src/main.js` — boot and the game loop
- `screenshots/` — three real renders of the game (title, mid-chain, win)

## License

MIT — see `LICENSE`.
