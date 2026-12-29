# SPORE WARS — project brief

**Studio:** 640K Games (brand; domains/itch handle to register).
**Owner:** non-coder, 50, grew up on C64/Amiga/early-90s PC. Owner decides; assistants (Claude Code, ChatGPT) build and review.
**Read this file first in every session. Append to CHANGELOG.md when you change something.**

## What it is
A vertical-scrolling shoot-'em-up in the style of 1991–95 PC games (Xenon 2 / Tyrian era), HTML5 + Canvas, no framework, no dependencies.
Target platforms, in order: **itch.io → CrazyGames (Basic Launch) → Poki**. Revenue model: portal ad revenue + rewarded video ("continue", "double cores"), *not* our own site. Own website is a later phase once a game has traction.
Budget: effectively £0/month for tools; keep everything free-licensed.

## Layout
```
index.html          dev build — loads src/*.js in order plus ./assets/. Serve over http (see below); file:// won't fetch the music.
src/                the game code, one topic per file (core, sprites, weapons, scene, audio, ads, input, scores, game, world encounters, bosses, play, screens, main); see ARCHITECTURE.md
assets/             final game sprites (already palette-reduced/outlined), music
tools/build.js      release build → dist/ (build.py is the identical Python version; use whichever runtime the machine has)
tools/serve.js      dev server on port 8000 (or python3 -m http.server 8000)
tools/smoke.js      headless regression run; see TESTING.md
tools/world-smoke.js focused living-fauna and split-route regression; see TESTING.md
tools/ecosystem-smoke.js focused six-family and Brood Lattice Playwright regression; see TESTING.md
dist/               release artefact, NOT committed (gitignored): dist/index.html with small PNGs embedded, dist/assets/ (larger PNGs, WebP,
                    audio loaded after boot), and CREDITS.txt. Build at release time and zip the folder with index.html at the root.
docs/               palette256.json, contact sheets, extracted Tyrian sprites (docs/tyrian-sprites/, IDs like A050 match the index sheets)
CREDITS.txt         licence/attribution for every third-party asset. Keep it accurate; it ships with the game.
(logo)              the 640K Games logo lives outside this repo in `../Logo` (its own git repo; gen.js is the source). Copy exports into assets/ as needed. © 640K Games, not CC.
CHANGELOG.md        one entry per session
```
Run locally: `node tools/serve.js` (or `python3 -m http.server 8000`) in the project folder, open `http://localhost:8000/index.html`.
Debug URL params: `?god=1` (invulnerable), `?wave=4` (start at wave N; bosses arrive when `(level+1)%5===0`, so `?wave=4` gives an immediate boss).

## Pass 47 - mobile steering update

The [itch.io release](https://640kgames.itch.io/spore-wars) uses Spore-Wars-Pass47-Pointer.zip. The original v1.0.0 tag predates the steering fix. On a phone, open the game in Safari or Chrome, turn sideways and drag in the play area. A second finger can tap Bomb. If the game pauses unexpectedly inside ChatGPT, open it in the phone’s browser.

[Play directly on GitHub Pages](https://batwings91.github.io/spore-wars/play.html) or [open the family feedback page](https://batwings91.github.io/spore-wars/). Pages uses separate scripts. The itch.io ZIP contains index.html, assets and CREDITS.txt. See [test results](TESTING.md) and [store notes](docs/store-hd.md).

## Pass 46 - pickup motion and Core artwork

[Family playtest and feedback](https://batwings91.github.io/spore-wars/) · [Private itch.io draft](https://640kgames.itch.io/spore-wars)

The previous draft used Spore-Wars-Pass46.zip. Falling rewards now drift gently and the gold Core has a raised stamp, moving reflection and integrated quantity badge. Reduced effects stops the drift, capsule pulse and coin turn. No changes to collection, scoring, saves or prices. See [release checks](TESTING.md).

## Pass 45 - previous itch.io preparation

[Storefront materials and settings](docs/store-hd.md) and [local visual concept](docs/itch/preview.html). Spore-Wars-RC-6c5be8b.zip was the previous candidate. Spore-Wars-Store-45.zip is a separate working pack. Keep itch.io in Draft.

## Pass 44 - Core coins

[Family playtest and feedback](https://batwings91.github.io/spore-wars/). Collect the gold C coins to spend in the Salvage Exchange. The same mark appears by the run total, bank and prices. An unmarked coin is worth one Core. Larger coins show their value. Reduced effects keeps the faces still.

## Pass 43 - previous family release candidate

[Play and give feedback in English or Hungarian](https://batwings91.github.io/spore-wars/). The Pass 43 ZIP predates the new coins. Feedback is shared manually. Existing saves carry over.

The local candidate is `Spore-Wars-RC-7af0e97.zip`. Its name identifies the game revision. Pass 43 changes verification and documentation only. See TESTING.md for the checksum, compatibility and audio limits. No itch.io or portal release has been made.

## Pass 42 - Seeker Orb, Rocket Pods and run cores

The Seeker Orb follows your ship and automatically fires a homing missile every 1.5 seconds when it has a target and a free shot. A pickup lasts for the run, even after losing a ship. Buying it for 85 cores keeps it for future runs.

Rocket Pods now have three marks. Each price buys the next step. Existing fitted pods start at Mk I.

| Pods | Cost | Reload | Sell back one tier |
| --- | ---: | ---: | ---: |
| Mk I | 100 | 3.0 s | 50 |
| Mk II | 150 | 2.6 s | 75 |
| Mk III | 210 | 2.2 s | 105 |

All marks keep the same two-missile limit and damage. On waves 6-15, ordinary core pickups roll lower values more often after you collect 260 cores in the run. Boss pickups still count towards the total. Shop spending and past savings do not affect it.

## Pass 41 - first-launch audio fix

New players start with both channels on at full volume. Click or tap the game or press an arrow key if the browser waits for interaction. M toggles effects and N toggles music. Check both volume bars if the switches are on but the game is silent. Existing Spore Wars players retain their previous settings, including mute and zero volume.

## Pass 41 - Foundry and first three bosses

With three ships, the Foundry moves from quick scout kills to crossing patrols, a staggered gun battery and escorted frigates. Losing a ship restores longer gaps for subsequent groups and drops the extra formations.

- Battleship. Break the centre gun to stop its second-phase feints after bow volleys.
- Assault Mech. Let it lock on, then move. Watch for alternating narrow and wide volleys in the second phase on a normal run.
- Seed Matriarch. Break the two pods to stop escorts. The seed fan stays dangerous.
- Bombs still clear hostile shots. Against these three hulls, wait three seconds of game time after a damaging blast to get full damage again.

## Pass 40 - terrain and turret warnings

Watch for the vents lighting up and a bright flare where each shot will emerge. Foundry guns also make a rising electrical sound. Aim still locks for 45 ticks. In the Spore Wilds the edge plants now move with the floor. Broken shells leave painted debris without stray coloured dots.

## Pass 39 - hangar music and boss entrances

The title plays a slower rendition of the existing FM score. If the browser blocks automatic sound, click or tap the hangar, or use an arrow key. Music and effects retain separate volume and mute settings. Launch switches to Space Adventure. Each boss has an entrance sound after its spoken warning. Try ?wave=9 for the Assault Mech platform, lock, descent and landing.

## Pass 38 - in-game credits

Choose Credits between FX and High Scores on the title screen. Scroll or jump to a section for the AI disclosure, artists, music, licence links and full asset list. Close or Escape returns to Launch. The viewer reads CREDITS.txt on demand. Keep it beside index.html when hosting.

## Pass 37 - sector supplies

At a sector break, spend banked cores on one spare ship for 150 (once per run, four ships maximum) or an extra bomb for 40 (up to six). Select an item to preview the balance, then choose Buy. Selling a spare brings back 75 cores and does not restore your purchase allowance. Supplies expire with the run. Permanent upgrades still carry over.

## Pass 36 - boss pacing

On normal difficulty the Battleship fires slower, staggered turret shots without escorts. Its second phase sends seven shots in a fan and leaves a break in the sweep around each volley. Harder Replay keeps the original opening boss. The Tendril Warden and Brood Mother last longer in both modes. Watch the safe lanes and destroy the launch bays to slow the final attack.

## Pass 35 - supporting formations

Look for staggered pairs, columns, Vs, pincers and lines with a centre gap. Opening support ships bank away before the lower lane. Losing a ship in the Foundry restores the earlier spacing for subsequent groups and stops extra flights there. Harder Replay varies when its flanking frigates arrive. Boss attacks and equipment prices are unchanged.

## Pass 34 - opening, controls and visibility

The first visit shows Starting DOS immediately, then opens the title automatically when the sequence and opening art are ready. Press a key or tap to skip once ready. Return visits bypass the sequence when browser storage is available. Use FX on the title or the pause menu to reduce flashes and shake.

Drag or use arrows/WASD to steer. Small drags keep their precision. Faster swipes are limited by the fitted engine. Warm, bright-centred rounds are hostile. Short coloured streaks mark pickups.

## Pass 33 — replay and retries

Complete wave 25 outside practice to unlock Harder Replay on the title in this browser. Press Up from Launch or tap Harder Replay to start the first harder campaign. Winning again still offers a tougher run directly from victory. Launch always starts normal difficulty.

At Fleet Lost, Escape highlights Main Menu. Confirm with Enter or choose Continue if available. New bests on defeat in waves 1–5 are saved as --- immediately. Choose Add Initials to sign the score or Retry to fly again.

## HD review build
Main guns fire automatically. With Twin Ion Lances fitted, press Space or L or tap the meter from 40% charge to fire early. At full charge the lances fire automatically.
See [the assessment, capture guide and release checks](docs/hd-review.md). The display adapts from 720p to 4K. Both builders default to the self-contained package. Add `--crazygames` for SDK preview only.

## Architecture
See `ARCHITECTURE.md`. Decisions and their reasons: `DECISIONS.md`. How to test: `TESTING.md`.

## Asset sources & licences (details in CREDITS.txt)
- Skorpio (OGA) Space Ship Construction Kit 1 & 2, Alien Ships, Mechs — **CC-BY-SA 3.0**. Derived sprites in assets/ are CC-BY-SA; game code is not affected.
- Daniel Cook, Remastered Tyrian Graphics — **CC BY 3.0 US** (bolts, plasma, pickup icons). Do not use in a clone of his games.
- chabull, explosions — **CC-BY 3.0**.
- LuminousDragonGames, Parallax Space Scene — **CC0** (background layers px_*).
- Kenney packs — **CC0** (not currently used in-game; UI/particles reserve).
- Music "Space Adventure" — MintoDog — **CC0**; compressed AAC with per-world EQ/echo variations.
- Never use Commodore/MS-DOS/brand names or any real game's characters/art. Retro *style* only.
- Raw source packs are on the owner's Mac (Downloads), not in this repo.

## Done
Boot screen, title and Workshop, six gun states, independent rocket pods, twin sustained side lasers, shields, persistent upgrades, megabomb, pickup fanfare, a 25-wave five-stage campaign, five bosses, painted/fallback scenery, synthesised SFX, streamed music, separate audio controls, touch controls, local DOS high scores, CrazyGames rewarded-ad hooks, fixed timestep and debug params.

## Next (agreed order)
1. Publish the verified desktop package and store page on itch.io (cover, GIF, description, AI disclosure and credits/links).
2. Use the self-contained package for CrazyGames Basic Launch. Test the separate v3 SDK preview build before Full Launch. Basic Launch has no monetisation.
3. Add the Poki adapter and complete Poki submission after the CrazyGames release is stable; re-check current official portal requirements at that point.
4. Treat portrait phone layout as a separate post-itch layout project; landscape desktop/mobile remains the release layout.
5. Later ideas: enemy ladder (cruiser/destroyer/heavycruiser unused so far), Tyrian ground/wall tiles for a surface stage, Human fleet as second faction, better logo/font, CC0 SFX pack from OGA if synth SFX not good enough.

## Working agreement between assistants
- One assistant edits at a time; commit with a clear message before handing over. Read the diff of the other's last commit before continuing.
- Prefer small, reviewable changes over rewrites. Keep the src/ file layout and load order (ARCHITECTURE.md); no framework or bundler.
- Don't rebalance and refactor in the same commit.
- Never regress: the procedural fallbacks, touch controls, mute persistence, and the debug params must keep working.
- Build dist/ (`node tools/build.js` or `python3 tools/build.py`) at release time only; it is not committed.

## Current campaign (2026-09-08)
Five levels / 25 waves: Orbital Foundry, Infected Salvage, Spore Wilds, Living Labyrinth and Brood Heart. Bosses at 5/10/15/20/25; Workshop breaks between levels and campaign victory after 25. Harder replay starts a fresh run from level 1 with increased enemy HP; normal Launch resets difficulty. Six late biological families and the wave-23 Brood Lattice now complete the Phase 4 ecosystem pass. See docs/campaign-20260908.md and docs/phase4-creature-design.md. This supersedes the earlier rotating/endless roadmap.
