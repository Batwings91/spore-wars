# Changelog

## 2026-12-29 - Confirmed steering fix and GitHub Pages update

- Omar confirmed steering on his iPhone 13 Pro in Safari on itch.io. The ChatGPT in-app browser occasionally opens Pause. The trigger is unconfirmed. Pause on loss of focus remains enabled.
- The rebuilt release matched all 67 files in the working Pointer ZIP. Pages keeps the family feedback page and serves the game at play.html with refreshed input and main script URLs. No change to saves or game balance.

## 2026-12-29 - Follow-up on embedded iPhone steering

- Omar reported the first hotfix still failed on his iPhone. Published Spore-Wars-Pass47-Pointer.zip on itch.io (embed 22152935), keeping the previous build hidden. Added canvas pointer capture for steering, retaining touch movement and independent action taps.
- With touchmove suppressed in Chrome the earlier build stayed still and the new build steered. Suppressing pointermove instead also allowed steering. Release audit and ship-smoke passed. General smoke passed alone after a navigation timeout. Reviewed screenshots. A scripted WebKit pointer drag, Bomb and Pause passed on the public build. The cause on the physical iPhone remains unconfirmed.

## 2026-12-29 - itch.io touch steering hotfix

- Published Spore-Wars-Pass47-Touch.zip on itch.io with fullscreen launch. Kept the prior ZIP hidden for rollback. Only index.html changed in the package.
- Release the menu touch on Launch and recover on a fresh touch if the steering finger disappeared. Keep active steering during second-finger actions.
- Release audit, ship-smoke and general smoke passed. Signed-out WebKit on the live page recovered steering after a simulated missing touchend and accepted Bomb and Pause. The original iPhone 13 Pro report matched these symptoms. Physical retest pending.

## 2026-12-26 - Pass 47 private release candidate

- Shortened the skippable DOS intro, prioritised menu art and moved large PNGs out of the initial HTML (now 552,467 bytes). Both builders and package checks agree.
- Refreshed the draft copy, Wilds background, six screenshots and gameplay loop. Corrected the Tyrian licence from the archived pack. Kept payments off and gameplay unchanged.
- All nine package suites passed. Cold title took 3.45 seconds at 4 Mbps and 2.82 at 12 Mbps locally. Verified the painted menu in the itch.io draft. See TESTING.md for limits and remaining human checks.

## 2026-12-26 - Pass 46 pickup motion and currency
- Removed the position-driven vibration from falling rewards. Kept fractional coin and Repair positions, slowed the capsule pulse and disabled these flourishes under reduced effects.
- Reworked Core artwork across flight, the HUD and Exchange with a gold stamp, cut rim, shallow turn and integrated quantity badge. Cache poses on demand at the current rendering resolution.
- Preserved gameplay timing, rewards, collection radii, prices, saves and controls. Updated campaign checks and release instructions. Keep itch.io in Draft.

## 2026-12-26 - Private itch.io storefront
- Uploaded Spore-Wars-RC-6c5be8b.zip to the 640K Games draft. Added the Wilds launch image. Replaced the initial AI-assisted avatar with the studio master 640k-icon@8x.png to match the in-game DOS badge. No public release.
- The extracted ZIP passed the release audit and eight local Chrome suites including silent audio. The existing dist folder differed from the ZIP and was left untouched.
- Checked hosted launch, movement, bomb, pause/resume and mute persistence. Restored music and effects. Automated Chrome stayed at 960 by 540, but Omar confirmed fullscreen works in manual play and approved the branding. Speaker and phone checks remain open.

## 2026-12-26 - Pass 45 itch.io preparation
- Built and verified the Core coin release from 6c5be8b. Fixed a width-dependent campaign test without changing gameplay. See TESTING.md for package checks.
- Added a storefront concept, original AI-assisted cover, branded banner, background, six gameplay stills, silent loop, listing and rights review under docs/itch and docs/store-hd.md. Keep itch.io in Draft. No portal release.

## 2026-12-26 - Pass 44 Core coins
- Replaced the ambiguous spiked Core with a bevelled gold credit mark, denomination labels and metallic pickup sound. Matched the run and bank totals and Exchange prices.
- Preserved rewards, reach, difficulty, saves, other pickups and threats. Added regression checks, updated credits and reviewed touch layouts. See TESTING.md for results and human checks.

## 2026-12-26 - Pass 43 release candidate and family playtest
- Verified both standard builders and the extracted ZIP from 7af0e97. Recorded file parity, checksum, browser checks, timings and remaining human checks in TESTING.md.
- Added a stalled-clock diagnostic and optional silent Web Audio destination to audio-smoke. Silent output passed. The default headless output stalled. Firefox reached wave one.
- Kept gameplay and saves unchanged. Pages uses the family playtest and feedback labels for Pass 43. No portal publication.

## 2026-12-26 - Pass 42 Orb guidance, pod upgrades and core pacing
- Explained automatic homing fire and run duration on Orb pickup. Extended its notice to 150 ticks. The Exchange explains permanent ownership.
- Added Mk II and Mk III pods, reload comparisons and magazine bands. Preserved damage, missile caps and existing installs. Twelve permanent tiers cost 1,630 cores.
- Reduced surplus core values on waves 6-15 after 260 collected this run. Protected early purchases and fixed rewards. See TESTING.md for matched scripted trials and remaining human questions.
- All ten Chrome suites passed after updating the old budget assertion. Reviewed both new screenshots. Family playtest uses the existing Pages link.

## 2026-12-26 - Pass 41 first-launch sound hotfix
- Reproduced both switches off on the old Pages game with only 640k.mute=1 on the host. The original player's browser state is unknown.
- Isolated sound and music settings, kept returning pilots' preferences and added a touch-release retry for browser audio activation. No save reset or balance changes.
- All ten Chrome suites passed, including fresh and returning profiles, mute, volume, fallback and Web Audio output checks.

## 2026-12-26 - Pass 41 Foundry pacing and boss counters
- Shortened the opening with three ships, added crossing patrols, a staggered battery and frigate escorts, and retained longer recovery intervals after a loss.
- Added Battleship feints, alternating Mech volleys and destructible Matriarch pods. Raised the first three hulls and reduced rapid repeat bomb damage while preserving bullet clearance.
- All ten Chrome suites passed, including new campaign checks. Source audit counted 93 assets and 53 AI entries. Desktop render probe on waves 6/11 recorded 0.56/0.67 ms painted and 0.80/0.69 ms fallback. See TESTING.md for scripted results and human checks.
- Family playtest requested on a separate GitHub Pages snapshot. No portal release or Pass 42 changes.

## 2026-12-26 - Pass 40 turret warnings and organic wreckage
- Replaced ground warning rings with heated vents and muzzle flares, plus a Foundry charging sound. Preserved the 45-tick warning, aim and firing rules.
- Replaced three organic wrecks with four painted designs and contact shadows. Removed detached organic hit dots, anchored Wilds fans and moved flight shadows above floor debris.
- Updated credits, art provenance and tests. Ten development suites, source credit checks and both rendering modes passed. See TESTING.md for desktop measurements. The exact moving overlap reported in Level 3 still needs player confirmation.

## 2026-12-26 - Pass 39 title music and boss arrivals
- Arranged the existing FM score for the hangar with a gesture prompt and independent music control. Kept the recorded gameplay theme and fallback.
- Added nine synthesised cues across five boss entrances. The Mech platform slides into place before descent and impact. Kept combat, saves and boss timing unchanged.
- Added audio regression checks and updated credits. Ten development suites and source asset disclosure checks passed. Physical listening remains open.

## 2026-12-26 - Private release candidate verification
- Built both standard packages from fc8d72b and compared them with the extracted ZIP. Recorded test results, loading times and open human and compatibility checks in TESTING.md. No gameplay changes or publication.

## 2026-12-26 - Pass 38 title credits and disclosure
- Added a scrollable credits viewer with section navigation and source and licence links. Replaced the partial title attribution with a disclosure covering licensed art, AI contributions and music.
- Added browser checks for exact text, touch scrolling, keyboard navigation, retry and return to the title. Kept the existing hangar artwork pending cover review.

## 2026-12-26 - Pass 37 sector supplies
- Added a 150-core reserve ship and 40-core bomb to sector Workshops, with stock limits, balance previews and receipts. Preserved 75-core spare sales and permanent upgrade prices.
- Limited ship purchases to one per run after matched replay tests. Added keyboard, pointer, fallback, transaction and reset checks. See TESTING.md for balance limits and human checks.

## 2026-12-26 - Pass 36 boss pacing
- Spaced Battleship turret shots, removed its normal escorts and separated the seven-shot fan from the sweep. Preserved replay opening pressure.
- Extended only the Warden and Brood Mother fights. Preserved warnings, guard duration, pod limits and bay destruction.
- Added campaign checks and recorded matched pilots, gun comparisons and remaining replay and no-purchase risks in TESTING.md.

## 2026-12-26 - Pass 35 formation pacing and replay variety
- Added staggered pairs, chevrons, columns, pincers and gapped lines between existing groups. Foundry support banks away. Losing a ship restores breathing room. Replay varies the flanking window and retains the original middle-sector roster.
- Protected split and Lattice choices. Kept bosses, collision rules, drop tables, equipment, debug starts and save format intact.
- Extended campaign checks across all ordinary waves, both modes, pause, recovery and fallback turns. Eight development suites passed. Scripted casual quiet time fell from 36/45% to 13/14% in waves 2/3. See TESTING.md for the matched comparisons, reduced novice shop access and replay uncertainty. No human playtest or release build.

## 2026-12-26 - Pass 34 opening and flight readability
- Display Starting DOS before preloads. Automatically reach the title and skip the timed intro on return. Added title FX toggle and explicit audio unlock on gestures.
- Limit drag speed by engine tier, retain small movements and separate action fingers. Brighten small hostile rounds and use reward-coloured streaks. Kept HUD sizes after 800 x 450 review.
- Eight development suites passed. Disposable package builders matched, 93/93 assets credited. Packaged general, startup and flight checks passed. Chrome 4/12 Mbps first content 0.39/0.09 s, cold title 14.35/7.26 s, cached return 0.80/0.63 s. A 4 Mbps reload re-fetching HTML took 6.62 s.
- Desktop render probe waves 6/11 in ms before to after: painted 0.72/0.54 to 0.53/0.68, fallback 0.56/0.57 to 0.85/0.84. Single samples under varying load. Physical touch and listening remain unverified. No publication.

## 2026-12-26 - Pass 33 player protection and replay access
- Unlock Harder Replay on the title after campaign completion outside practice. Keep normal Launch and successive victory difficulty intact.
- Protect victory from rapid skip input and require confirmation after Escape on defeat. Early defeat bests support immediate retry and optional initials.
- Move island rewards clear of lance wings. All eight development suites reported success. Reviewed 800 x 450 title and defeat captures. No release build or publication.

## 2026-09-19 — Smoother wall fauna and painted organic aftermath
- Smoothed wall creatures, scenery and ground anchoring with fractional rendering; eased opening/recovery poses and added stronger anchored breathing, sway and firing recoil. Scrolling speed/direction and all attack logic remain unchanged.
- Replaced flat biological wreck polygons with three original painted remains, and organic spore shots/snapping tongues with authored artwork. Retained procedural fallbacks, smoke, damage/collision, lifecycle rules and side-laser behaviour.
- Added provenance/full prompts and complete asset credits/disclosure. World, campaign and general smoke suites passed; desktop/small-screen/fallback captures reviewed. General smoke: 62 FPS, no page errors. Active wave-11 render probe: 0.38 ms painted before/after, 0.36/0.35 ms fallback (desktop diagnostic, not phone performance); used the existing optional pipe transport and excluded the unavailable external portal SDK from the probe error count.
- Release output was not rebuilt or uploaded; review the development index.html.

## 2026-09-19 — Painted wall fauna
- Replaced the procedural Level 2 edge enemies with original painted Spore Spitter and Snap Bloom artwork, including distinct idle/charged and folded/open states, subtle breathing and clean left/right mirroring.
- Retained their exact timing, collision, suppression and lifecycle behaviour plus the procedural missing-image fallback; added focused smoke coverage, asset provenance, credits and release-audit disclosure.

## 2026-09-19 — Lethal pod rockets
- Made each purchased pod rocket deal exactly its impact target's remaining health, guaranteeing a kill against air enemies, ground fixtures, boss parts/hulls and open Lattice nodes while retaining the three-second cadence, homing and two-live cap.
- Kept Seeker Orb missiles at one damage and updated the Workshop description, regression coverage and gameplay documentation to make the distinction explicit.

## 2026-09-19 — Desktop release checklist pass
- Made both release builders emit byte-identical LF HTML and package `CREDITS.txt`; added `tools/release-audit.js` to enforce the 8 MB initial-download target, deferred-asset parity, exhaustive asset credits and the runtime AI disclosure.
- Expanded the credits into an exact runtime asset manifest and updated the disclosure for every AI-assisted runtime illustration, AI coding assistance, and the absence of AI-generated music, voices or sampled sound.
- Updated the README roadmap to reflect the completed bosses, chain/pause/high-score work and CrazyGames v3 hooks; the remaining order is itch.io, CrazyGames, Poki, then optional portrait layout.
- Hardened all browser smoke drivers with timeouts and an optional Playwright pipe fallback for Node/Chrome CDP stalls; updated the general and campaign runs for initials entry and rewarded core doubling.

## 2026-09-19 — Cross-platform line endings
- Added a repository-wide text policy (`text=auto eol=lf`) and renormalized tracked text so Windows and non-Windows builds use the same committed line endings.

## 2026-09-19 — Local DOS high-score table
- Added a sanitized local top 10 under its own versioned storage key while leaving the compatible `save.best` field and v3 save record unchanged; an existing best migrates once as an anonymous legacy row.
- Added a modal three-initial entry for new run bests with direct typing, arrow controls and touch arrows/SAVE, including terminal victory and explicit mid-run exit handling.
- Added title and Fleet Lost score tables. Continued runs update their existing row instead of duplicating it or asking for initials twice.
- Added `tools/highscore-smoke.js` coverage and documented migration, persistence and manual input checks.

## 2026-09-19 — CrazyGames rewarded-ad hooks
- Added an optional CrazyGames HTML5 SDK v3 adapter with explicit initialization, environment-safe itch/dev fallback, constrained `continue` and `doubleCores` rewards, and no reward on real SDK errors.
- Routed the Fleet Lost C/Continue action and a new one-use sector-results double-core offer through the adapter, including keyboard and touch states, pending feedback and retryable unavailable messaging.
- Added ad-time freeze/input blocking, reversible external audio mute, CrazyGames `muteAudio` settings support and deduplicated gameplay start/stop reporting without sending focus-only lifecycle events.
- Added `tools/ads-smoke.js` coverage and documented portal behavior and manual preview checks.

## 2026-09-09 — Damage feedback, valuable salvage and Workshop buyback
- Player bullets and rockets now show short `-damage` numbers at the impact point on air units, ground units, boss hulls/turrets and open Brood Lattice nodes.
- Fixed core pickup text being positioned after the pickup moved off-screen. Every collection now flashes `+N CORE(S)` at the actual pickup point.
- Added visibly distinct 2-, 5- and 10-core salvage: 90% of core drops remain value 1, with 8% value 2, 1.5% value 5 and 0.5% value 10.
- Added contextual Workshop selling. Purchased equipment tiers sell back one tier at a time for 50% of that tier's price; optional live systems are removed safely. Sector Workshops can also sell spare ships for 75 cores while always retaining the final ship.
- Expanded the painted and fallback salesman idle with stronger breathing, periodic blinking, a swinging earring and a claw-tap flourish.

## 2026-09-08 — Workshop clarity, integrated modules and material wreckage
- Raised ordinary bomb drops from 2% to 4% using the no-drop band and added a 22-eligible-kill drought ceiling; other pickup odds, the starting bomb, capacity and boss rewards are unchanged.
- Replaced the unexplained CHAIN panel with a KILL STREAK score-multiplier readout that states the kills needed for the next tier.
- Enlarged Workshop product art, put prices in every purchasable tile, replaced NEED with shaded NOT FITTED states and added a larger whole-ship / next-launch preview. Purchases hold on the installed configuration instead of silently advancing to the next tier.
- Renamed the checkpoint Workshop return action to MENU. Sector results initially select Upgrade / Workshop and select Proceed after returning from the shop.
- Rebuilt player gun, pod, lance and engine housings with curved layered metalwork and under-hull connectors while preserving all shared mount and projectile origins.
- Added world-aware ground hit marks and wrecks: Foundry units spark, scorch and smoke; infected and biological units splatter, leak and bubble in stage-specific fluids. Infected Salvage edge units gained rooted supports, sacs and integrated organic gun housings.

## 2026-09-08 — Review follow-ups for the equipment and ecosystem update
- Fauna decor tiles are built on first use with one stage resident (was five 880×720 canvases at boot). Route-lane placement runs once per tick.
- tools/ecosystem-smoke.js runs on the DevTools harness; Playwright is no longer needed anywhere.
- The Workshop now says the side laser widens the hull (28 units less dodge room per side); the mechanic itself is unchanged.

## 2026-09-08 — Phase 4 creature ecosystem and Brood Lattice
- Added original Carapace Rammer and Tendril Hunter families with distinct tells, shared visible/damaging tendril geometry and authored late-wave introductions; widened the Spore Ray silhouette and gave it a warm three-barb volley.
- Added the wave-23 Brood Lattice: eleven varied cached nodes, travelling pulse, three sequential target windows, main/rocket/side-laser/bomb damage, split-shell destruction and an exactly-once three-core reward. Earlier Brood Heart waves foreshadow it below combat contrast.
- Refinished the Living Labyrinth split with cached embedded ribs/organs while preserving its three exact collision rectangles and mature-ship clearance. Added the six-family silhouette study, exact prompt/provenance and focused browser regression/screenshots.

## 2026-09-08 — Phase 3 living-world encounters
- Added cached low-contrast fauna overlays to Infected Salvage and all later alien worlds, alternating dense edge pockets, sparse growth and quiet/open stretches with no per-frame generated art.
- Added capped wall-mounted spore organs and snap blooms. Their swell/open tells precede distinct slow seed shots or a short harmful reach; attacks, projectiles and animation freeze/suppress and clean up with the existing pause/run/checkpoint lifecycle.
- Added the first reusable Living Labyrinth central-island split in wave 18. Paired chevrons telegraph two 168-unit lanes; shared stepped drawing/collision primitives protect a 136-unit mature-ship footprint, relocate grounded rewards safely and allow airborne combat to remain reachable.
- Added `tools/world-smoke.js` coverage and desktop/narrow captures for fauna, route clearance, collision, cadence, pause, lifecycle cleanup and clean rejoin. All new art is original cached/procedural Canvas work; no raster asset or external reference artwork was added.

## 2026-09-08 — Phase 2 twin side lasers
- Made the Workshop side-weapon slot a 240-core permanent Twin Ion Lance purchase, with saved ownership, candidate/live assembly parity and migration of older v3 saves to an unequipped default.
- Added symmetric ship-mounted emitters with a 150-tick recharge, 48-tick visible wind-up and 36-tick sustained firing window. Two 14-unit bright beam cores pulse damage every six ticks against air, ground and boss targets; bounded sparks, hit flashes and light spill provide impact feedback.
- Kept Mk I rocket pods independent at their existing 180-tick cadence, with projectile origins still derived from the same visible pod mounts. Expanded ship smoke coverage for purchase/equip/save, migration, beam rhythm/footprint/damage, rocket rhythm/origins and desktop/narrow screenshots.

## 2026-09-08 — Phase 1 truthful equipment foundation
- Rebuilt the Workshop stock as a readable four-column square grid while retaining the illustrated trader, persistent cores, full-loadout detail preview and keyboard/touch navigation.
- Centralized equipment tiers, costs, module hooks, gun shot origins and support profiles; live fire, ship assembly and previews now consume the same definitions.
- Separated twin rocket pods into purchasable ordnance with shared visual/launch mounts, a three-second cadence and independent ownership. Existing v3 saves receive Mk I pods; fresh saves do not.
- Added a locked Phase 2 side-laser hardpoint without selling or equipping a nonfunctional beam, plus expanded ship/shop regression coverage and small-viewport screenshots.

## 2026-09-08 — Art documentation consolidation
- Consolidated current art implementation notes in ARCHITECTURE and validation in TESTING; preserved historical entries below.
- Added the other-chat visual synthesis as a dated reference, corrected its current-state summary and distinguished proposed features from accepted implementation.

## 2026-09-08 — Rendering cost review fixes
- World backdrops are rescaled once into offscreen canvases and the Infected Salvage violet tint is baked once, removing two per-frame rescales and a full-playfield 'color' composite.
- Lurker tentacles draw 9 strokes each instead of 42 (three width bands per shading pass); engine housing gradients are cached per tier.
- Brood Mother hull hits show spore puffs rather than metal sparks.
- Removed the unused hit and muzzle_anim strips (nothing has referenced them since the hit-effect rewrite). Added tools/perf-probe.js.

## 2026-09-08 — Five-level campaign
- Added authored waves 16–24, Spore Wilds/Living Labyrinth/Brood Heart progression, three alien enemy behaviours and two distinct boss encounters.
- Moved Brood Mother to wave 25; added final victory and optional harder replay with safe core banking.
- Added level numbering and five soundtrack mixes. Retained Claude's fixes; new procedural scenery/silhouettes await the separate visual redesign.


## 2026-09-08 — Review fixes for the terrain/audio update
- Ground sentries no longer vanish when a boss warning starts: spawning is suppressed and live units fall silent and scroll off. Sentries cannot be shot before they are on screen. Fallback sentry gradients are cached.
- Title TEST buttons are audible with that channel switched off; music keeps playing through sector travel.
- Removed the unreachable procedural drawLurker(); title audio rows no longer overlap the hangar art.
- Docs: restored missing spaces around numbers in TESTING/ARCHITECTURE; DECISIONS #18 records the music change.
- Balance (separate commit, revert alone if disliked): ground kills drop a core 50% of the time instead of always. With ~10 sentries per wave a guaranteed core took first-sector income from ~17 to ~63 cores; this brings it to ~43.

## 2026-09-08 — More salvage and escalating ground encounters
- Increased ordinary core drops to 45% and added one core per destroyed ground enemy.
- Added harmless, scrolling wrecks; increased ground density through each stage.

## 2026-09-08 — Clearer support rocket animation
- Added eased pod opening, doors/readiness cues, launch recoil/backblast and rocket exhaust; combat stats unchanged.


## 2026-09-08 — Longer Foundry and recessed ground emplacements
- Extended the opening stage to five formations per wave; increased ground encounters and added a centred, terrain-mounted weapon with mechanical/infected/organic art.

## 2026-09-08 — Sampled impacts and volume previews
- Replaced routine hit/destruction generators with credited CC0 samples, retaining fallback synthesis.
- Added independently saved music/effects volume levels and five-second main-menu test playback, with touch and keyboard controls.


## 2026-09-08 — Independent music and sound controls
- Added separately remembered music/effects switches to title and HUD, with keyboard and touch support. Preserved legacy mute preference and routed fallback drums with music.

## 2026-09-08 — More terrain sentries and twin emitters
- Shortened ground spawn interval to six seconds, cap three; added paired-barrel/spore-sac variants with slower twin volleys and alternating inset placement.

## 2026-09-07 — Compact adaptive Space Adventure theme
- Replaced Fly with MintoDog’s CC0 loop, encoded to 937 KB (42% smaller).
- Added smooth per-world EQ/echo variations using one recording; kept music gain, mute, ownership and fallback controls. Updated in-game and file attribution.

## 2026-09-07 — Ground mechs and rooted spore sentries
- Added terrain-anchored mechanical, infected and biological side enemies with sparse, telegraphed shots.
- Capped at two outside boss encounters, destructible with guns/rockets/bombs, with procedural fallbacks and normal hull/shield interactions.

## 2026-09-07 — Focus high-tier weapons and clarify damage
- Narrowed SPREAD/STORM and slowed their cadence to 16/18 ticks; earlier guns, per-shot damage, rockets and enemy strength remain unchanged.
- Added explicit shield-loss and hull-percentage floating feedback; verified enemy bullets consume shields before hull.

## 2026-09-07 — Workshop flow, purple salvage, creatures and arrival audio
- Checkpoint Workshop uses CONTINUE; level two is violet from its arrival.
- Redesigned the Lurker body and tendrils; introduced the biological Spore Skimmer in level three alongside returning enemies.
- Replaced FM arrival notes with cached noise-based boss and enemy textures; no new audio download.

## 2026-09-07 — Clear sector break and world arrival
- Enlarged the completion screen with Upgrade / Workshop and Proceed choices and the next destination.
- Added a three-second, pausable departure/fade/arrival sequence before the next wave; combat and run resources remain frozen during travel.

## 2026-09-07 — Hull repair pickups and continuous health bar
- Add green REPAIR capsules: non-guaranteed enemy drops have a 4% repair chance while hull is damaged, taken from previously empty drops. Each repairs one hull point, capped at full health; core/bomb/shield chances and guaranteed weapons are unchanged.
- Replace hull squares with a smoothly animated green/amber/red bar and health percentage. Keep three-hit hull damage; pause freezes the meter, while new ships/new runs/Continue reset it.

## 2026-09-07 — Author the infected and biological sectors
- Extend the formation table through waves 6–9 and 11–14, with four groups per wave: single lurkers among mechanical enemies, crawler introductions before the Mech, then biological formations before the Brood Mother. Cap active lurkers at two.
- Use 4.5-second group intervals and a 2.5-second minimum after the final group. Seeded tracking benchmarks reach boss warnings at 64.0/64.4 seconds; the opening remains 40.5 seconds. Preserve enemy/boss stats, drop rules, boss shortcuts and wave 16+ spawning.

## 2026-09-07 — Authored opening formations
- Give waves 1–4 three small formations each: tracking scouts, lane changes, diving bombers, then aimed-fire frigates. Space groups four seconds apart, with a two-second minimum after the last group and a clear-field requirement before advancing.
- 23 enemies before the first boss; seeded tracking benchmark reaches its warning at 40.5 seconds versus 8.8–10.1 previously. Enemy stats, drop probabilities, boss stats and later-wave pacing are unchanged. Debug wave starts bypass opening formation tracking.

## 2026-09-07 — Boss victory transition
- Harden smoke-test readiness and assert play/pause/resume states; allow an alternate debugging port for isolated runs.
- Announce level completion during the existing salvage sweep, then fade/slide in the results panel and count up earned cores. No reward, boss timing or balance changes.
- Early Enter/tap/Q finishes the tally without choosing an action. Returning from Workshop shows completed results immediately and never repeats banking.

## 2026-09-07 — Bitmap text and overlay presentation
- Extend the studio Logo 5x7 alphabet into a complete printable ASCII font with lowercase; render all game text through cached bitmap strips, removing system-font variation.
- Lighten translucent panels and use consistent selected rows on pause, exit confirmation, game over and level completion. Touch targets, menu actions and gameplay remain unchanged.

## 2026-09-07 — Ship hull health
- Add three hull segments per ship. Shields absorb hits first; unshielded hits remove one segment with 40 ticks of protection. Only hull depletion loses a life and reduces the weapon level.
- Fresh ships, new runs and Continue restore hull; checkpoints and Workshop visits preserve damage. Add a HULL meter and increase spacing below LIVES.

## 2026-09-07 — HUD clarity
- Rename SHIPS to LIVES and show how many hits the shield protects against; pause explains that an unshielded hit costs a life. Existing damage and pause controls are unchanged.
- Replace the numeric bomb count with six lit/empty bomb silhouettes in a taller panel; extend its touch target to match.
- Title illustration credit now reads “Illustrated by 640k games.”; third-party credits remain intact.

## 2026-09-06 — Split index.html into src/*.js
- The game script is now eleven files under src/ (core, sprites, weapons, scene, audio, input, game, bosses, play, screens, main), loaded by index.html in that order. Each is a contiguous slice of the old IIFE body: no code reordered or changed. build.js/build.py inline them for dist/. Verified headless on both the dev build and the built dist.

## 2026-09-06 — Release build under 8 MB, fractional scaling, credits disclosure
- dist/ is now a folder: index.html with the PNG sprites inlined (~2.5 MB initial download) plus dist/assets/ holding the WebP illustrations and the music, loaded after boot. Core sprites gate the boot screen; illustrations use their fallbacks until they arrive. dist/ is no longer committed (built at release). build.js/build.py updated identically; tools/serve.js added for machines without Python.
- Removed assets/nebula_bg.png (208 KB, referenced by nothing).
- Canvas scales fractionally below 2× so a 1080p window fills; integer steps from 2× up.
- CREDITS.txt: upfront AI-generated content disclosure; the closing line no longer claims the music.

## 2026-09-06 — Review fixes: collisions, audio, render loop, Battleship scaling
- A shot now hits one enemy per tick and spent shots skip the enemy loop; before, a spent shot (y=-99) could kill a scout still queued above the screen at y=-104, and a live shot hit every overlapping enemy at once.
- Lurker tentacle tips no longer explode (and play the boom) every tick while the ship is invulnerable.
- Music is ducked, not stopped, when leaving active play: pause, menus and focus changes resume the track at the same position. A late track decode starts silent if music is off. Losing window focus now pauses a live run.
- Drawing moved out of `stepLogic()` into `render()`, once per animation frame: catch-up steps on a slow device no longer triple the draw cost. `shake`/`flash` decay per logic step; the boot beep fires from `bootBeep()`.
- Balance: the Battleship's health scales with its own appearance count (waves 5/20/35), not with every boss fought. First fight unchanged at 198; second fight 364 instead of 532, which had been tougher than the second Brood Mother (480).
- Add `tools/smoke.js`, a headless Chrome regression run with no npm dependencies (see TESTING.md).

## 2026-09-06 — Match Workshop previews to fitted equipment

- Workshop tiles now show the actual ship fitted with the next tier: twin/triple gun mounts, one/two shield layers and one/two/three engine cooling bands. Preview and live equipment share renderers; prices, effects and purchase timing are unchanged.

## 2026-09-06 — Refined trader merchandise layout
- Replace text-heavy rows with compact square merchandise tiles, fitted-ship previews, smaller regular-weight type and a separate detail/purchase area. Cards select; Buy confirms a purchase. Left/Right browse products; Down selects Back from any product, Up restores the previous product.
- Give the trader backdrop a very subtle breathing-like drift, with interface elements fixed. No price or effect changes.

## 2026-09-06 — Alien salvage trader presentation
- Add an original illustrated alien salesman and salvage booth, encoded as quality-86 WebP (180,930 bytes). Retain a procedural merchant/counter fallback.
- Present existing upgrades as product cards with icons, permanent levels, exact next benefits, price and core shortfall. Match pointer regions to cards and Back; preserve keyboard navigation and all purchase rules.

## 2026-09-06 — Consistent menu keyboard navigation
- Up/Down (or W/S) moves selection and Enter activates it across title, pause, exit confirmation, level completion, Workshop and game over. Workshop Back is selectable; unavailable Continue is omitted.
- Pause now defaults to Resume; select Main menu to open the safe exit confirmation. Preserve Esc/P resume and direct shortcuts. Menu arrows no longer set ship movement keys.

## 2026-09-06 — Boss-sector completion and Workshop breaks
- End each five-wave boss sector with a safe reward sweep, then a frozen Level complete screen. Bank only newly earned cores; show the amount and spendable balance.
- Offer Workshop or Next level, with no automatic advance. Checkpoint Workshop returns to the completion screen and preserves the active run; purchases retain existing effects, explained on screen.
- Stop next-wave spawning during reward collection; clear escort/projectile hazards after boss death. Retain idempotent banking after spending, Continue and later deaths.

## 2026-09-06 — Deployable homing support rockets
- Gun level four deploys two side launchers over 24 logic ticks. Alternate one 1-damage homing rocket every 120 ticks, with at most three active, limited turning and a 180-tick lifetime. Prefer unassigned forward enemies; target an active boss when no regular enemy qualifies.
- Reuse existing shot collisions, rewards and boss part handling. Reset rockets on ship loss, Continue, menu exit and new runs; freeze updates with normal pause logic.
- First playable art is original procedural metal pods and a cached white/cyan missile; no external assets added. Main-gun balance is unchanged.

## 2026-09-06 — Controlled upper-tier weapon output
- Narrow Spread/Storm lateral projectile speeds and fire both every 14 logic ticks. Storm projectiles deal 2 damage instead of 3. Theoretical combined output becomes approximately 43/51 damage per second, versus Triple at 36.
- Preserve tiers 1–3, projectile origins/counts/forward speeds, enemy and boss stats, drops and upgrade visuals. Balance requires player validation; homing support remains a separate next step.

## 2026-09-06 — Distinct upgraded gun hardware
- Differentiate gun tiers with progressively larger metal housings, twin rails, long lance barrels, cooling fins and upper-tier cyan charge strips. Muzzles remain at existing shot origins.
- Presentation only: damage, rate, spread, pickups and enemy fire are unchanged. Rocket pods remain a separate planned addition.

## 2026-09-06 — Bomb capacity, supply and organic boss wording
- Carry up to six bombs; show the numeric inventory out of six and report BOMB FULL when a pickup cannot add stock. Still start with one.
- Halve ordinary random bomb drops from 4% to 2%; retain core/shield probabilities, guaranteed weapon timing and boss rewards.
- Rename the organic boss on screen to Brood Mother; replace launch-bay instructions with spore-sac wording. Encounter behaviour and internal identifiers are unchanged.

## 2026-09-06 — Prevent accidental exits from paused runs
- Esc/P toggle pause and resume. Enter while paused opens a confirmation with Keep playing selected; exiting requires choosing Return to main menu. Escape cancels confirmation and resumes.
- Add explicit touch buttons, ignore held confirmation keys and briefly guard touch confirmation against double taps. Clear held movement/drag input on pause changes; preserve core banking.

## 2026-09-06 — Studio branding from the master logo
- Use the 640K Games prompt wordmark (2 logic px per cell, 4 on screen) as the boot-screen banner and the title-screen studio line, and the square icon (2x) as the HUD badge. Both are transparent PNG exports of the Logo repo SVGs, added to the asset pack; the previous text renders when they are missing.
- Title footer credit reads "Illustrations: AI-assisted" now that several illustrations are AI-assisted, not just the menu. CREDITS.txt records the logo as © 640K Games, outside the CC licences.
- No gameplay, input, audio, save, balance or dist/ changes; a stale render-size comment corrected.

## 2026-09-06 — Coordinate audio between game tabs
- Opening/focusing a game copy silences other updated copies on the same origin using BroadcastChannel and a storage-event fallback. Silenced copies cannot restart audio on their next frame.
- Mute the entire audio output and suspend its context on blur/hide; close on page exit. Explicit focus or input restores ownership without changing the saved mute preference.

## 2026-09-06 — Stop music outside active play
- Start music only during active gameplay; stop it on pause, game over and menus. Stop/disconnect the recorded loop immediately and silence the synth music bus.
- Stop music and suspend audio when hidden; close the audio context on page exit/refresh. Late track decoding cannot restart a stopped loop.

## 2026-09-06 — Earlier first Workshop upgrade
- Lower the first Engine tune from 50 to 20 cores, targeting roughly two well-collected first-boss runs. Later engine tiers remain 120/190 cores; weapon/shield prices, drop rates and upgrade effects are unchanged.

## 2026-09-06 — Core currency explanation
- Identify core pickups and the run total; explain saved cores and permanent Workshop upgrades on the game-over and Workshop screens. Currency values, banking, prices and upgrade effects are unchanged.

## 2026-09-06 — Gameplay HUD presentation
- Replace heavy grey gameplay bevels with dark instrument panels, fine separators, smaller regular-weight labels and a quieter studio signature. Keep every gameplay value and existing bomb/sound touch area.
- Scope code changes to drawPanels(); no balance, input, save or timing changes.

## 2026-09-06 — Smaller illustrated assets
- Re-encoded the menu hangar, lurker and crawler as quality-90 WebP, keeping original dimensions and exact alpha. Combined artwork shrinks from 3,510,036 to 722,142 bytes (79.4% smaller).
- Compared original/compressed artwork side by side; verified transparency byte-for-byte and validated an in-memory release build. No game code or dist files changed.

## 2026-09-06 — Organic Mothership visual identity
- Add an original living carrier with a narrow armoured spine, ribbed wings and two spore chambers. Render the chambers separately from the same image at the existing launch-bay coordinates.
- Open chambers before scout launches, split their shells when destroyed, and brighten the spine before the existing volley. Preserve the safe-gap warning, hitboxes, attacks, health, escort cap and rewards.
- Retain original sprite/procedural fallbacks. Encode art as quality-86 WebP with preserved alpha; exclude the separate dist/ change.

## 2026-09-06 — Infected Mech visual identity
- Add an original pale-armoured industrial chassis invaded by alien tissue, with four articulated mechanical legs, twin aiming cannons and phase-two reactor heat.
- Brace the legs during the existing aiming pause; align charge and recoil with the existing lock and firing timers. Retain the original normal/fire sprites and procedural fallback.
- Preserve movement, attacks, hitboxes, damage, health and rewards. Encode the new body as quality-86 WebP with preserved alpha; leave dist/ unchanged.

## 2026-09-06 — Battleship visual identity
- Add an original painted industrial dreadnought hull with steel/ochre armour and a recessed reactor that heats in phase two. Encode as quality-86 WebP with preserved alpha.
- Draw aiming gun emplacements, charge cues and scorched destroyed sockets at the existing turret coordinates. Retain the original sprite and procedural fallbacks; preserve all attacks, collision bounds, health, rewards and timing.
- Leave other bosses and dist/ unchanged.

## 2026-09-05 — World progression presentation
- Add painted Orbital Foundry, Infected Salvage and Spore Heart scenery for waves 1–5, 6–10 and 11 onward. Three original AI-assisted backgrounds total approximately 675 KB using quality-82 WebP encoding.
- Fade between environments over 150 logic ticks when the existing next stage begins, with a small temporary stage heading. Reflect alternate background repeats to join edges; retain cached procedural scenery if an image fails.
- Pause freezes scenery and fades; new runs reset the presentation and debug starts select the matching world. No encounter, balance, collision, weapon or timing changes. Leave dist/ untouched.

## 2026-09-05 — Crawler artwork
- Add original segmented bronze/olive carapace art, six articulated hooked legs and an amber organ that brightens during the existing lunge.
- Mirror the drawing with its travel direction; retain the procedural fallback. Movement, lunge timing, damage and collision logic are unchanged. Encode artwork as lossless WebP.

## 2026-09-05 — Wave-six lurker artwork
- Encode the hangar and lurker as lossless WebP and support PNG/WebP in both builders. Visible pixels and alpha match the source PNGs; projected build is 8.20 MB raw / 6.10 MB gzip.
- Add an original AI-assisted armoured body with breathing motion, shaded articulated tendrils and a visible firing-organ charge.
- Align rendered tendril tips with the existing collision coordinates; retain the original procedural drawing if the image is unavailable. Health, attacks, movement and collision logic are unchanged.

## 2026-09-05 — Player weapon readability
- Give all five gun levels exclusive white/cyan bolt shapes and matching visible gun mounts and muzzle flashes. Cache procedural bolt artwork once; retain separate enemy plasma visuals.
- Show the new gun level on pickup and label maximum-level pickups as a +100 score reward. Damage, cadence, shot trajectories and pickup timing are unchanged.

## 2026-09-05 — Menu and overlay presentation
- Playtest polish: smaller regular-weight footer credits and lighter translucent panels (55% opacity).
- Add an original AI-assisted hangar illustration, live menu buttons, pointer hover and a procedural title fallback. Remove the gameplay HUD from the title screen.
- Replace central movement hints and boss warnings with compact edge notices; use translucent pause/game-over panels and a slimmer boss health display.
- Keep combat balance, the playfield, fixed timestep and saved progression unchanged.

## 2026-09-05 — Pause and touch menu review fixes
- Block megabombs while paused for pointer input as well as keyboard input.
- Clear the previous run's scene when tapping main menu after game over, matching the keyboard path.

## 2026-09-05 — Handover build (Battleship baseline)
- Docs split: README (overview/roadmap), ARCHITECTURE, DECISIONS, TESTING, CHANGELOG, CREDITS.
- Split single-file build into index.html + assets/ + tools/build.py (dist/ is the release artefact).
- ChatGPT patch adopted: fixed 60 Hz timestep (no forced step per rAF); megabomb turret kills now award +150 and explode.
- Battleship boss every 5th wave: warning, turrets, bow fan, phase-2 sweep, death sequence, guaranteed drops.
- Six-layer parallax background (LuminousDragonGames), 256-colour master palette, Skorpio ship/alien art, Tyrian bolts/icons, chabull explosions.
- Music: "Fly" (Alexandr Zhelanov) streamed via Web Audio with tight loop. Boss track removed by request.
- Debug: ?god=1 and ?wave=N URL parameters.

## 2026-09-05 — Faster death-to-retry flow
- Accept a fresh retry press or tap immediately after game over instead of discarding input during the first half-second.

## 2026-09-05 — Opening wave progression
- Centre the first scout group and introduce diving bombers on wave 3, then aimed-fire frigates on wave 4 before the unchanged wave-5 Battleship. Enemy counts, stats, pickup rules, and wave timing are unchanged.

## 2026-09-05 — Battleship readability and opening balance
- Add a bow charge ring before fan volleys and a marker for the next phase-2 sweep shot.
- Reduce the first Battleship hull health by 20%, slow its aimed turret shots from 2.6 to 2.2, and increase turret shot intervals from 110/70 to 150/100 ticks. Later Battleships, fan volleys, sweep shots, and rewards are unchanged.

## 2026-09-05 — Score kill chain
- Enemy and turret kills refresh a 240-tick chain; every third kill raises the score multiplier, capped at x4. Bomb kills count, retaining their existing base scores.
- Expiry, ship loss, Continue, and a new run reset the chain; shields preserve it. Add a HUD multiplier and countdown bar. Cores, pickups, and boss-completion bonuses remain unmultiplied.

## 2026-09-05 — Combat pressure playtest
- Add one enemy to standard waves up to the existing cap of eight, and one scout escort to lurker/crawler waves. Reduce wave minimum intervals from 150/110 to 120/90 ticks.
- Restore first-Battleship hull health to 198 at wave 5 and turret intervals to 130/85 ticks, retaining slower aimed shots and attack cues. Multiplier rules and later boss stats are unchanged.
- Keep regular weapon drops at nine kills through wave 5, then space them fifteen kills apart. Boss weapon drops restart that counter to avoid an immediate follow-up upgrade.

## 2026-09-05 — Assault Mech boss
- Add the Mech at waves 10, 25, 40, and onward in that slot of the planned three-boss rotation. Other boss waves retain the Battleship until the Mothership is added.
- The Mech moves, locks a visible aim point for 45 ticks, then fires a six-shot twin-cannon spread. Below half health it moves and attacks faster. Reuse the existing walk/fire sprites with a procedural fallback.
- Retain common bomb damage, death sequence, rewards, Continue, and wave progression; use smaller Mech collision bounds matching its sprite.

## 2026-09-05 — Mothership boss
- Complete the three-boss rotation with the Mothership at waves 15, 30, 45, and onward. Reuse the existing sprite with a procedural fallback.
- Two destructible bays launch scouts with a six-escort cap. Slow volleys leave a two-lane gap marked 45 ticks before firing; phase 2 increases launch and volley frequency. Disable generic boss reinforcements for this encounter.
- Retain shared bomb damage, scoring, death rewards, Continue, and wave progression; size hull collision bounds for the larger carrier.

## 2026-09-05 — Node build script
- Add tools/build.js, a Node port of build.py with byte-identical output (verified against the committed dist/ of a9a621f). Python is not installed on the Windows dev machine, so this is the only way to regenerate dist/ there. Docs updated; debug.log (a Dropbox crash log) gitignored.

## 2026-09-05 — Title and game-over UI fixes
- Title: up/down (W/S) move the selection between LAUNCH / WORKSHOP / SOUND; Enter/Space activates it. Q and M still work as direct hotkeys.
- Esc returns to the title from the Workshop and the Fleet Lost screen (touch: a 'main menu' tap line on Fleet Lost). In play, Esc or P pauses; Enter/Space/P/click resumes; Esc again quits to the title through quitRun(), which banks cores exactly as death does. Bombs are blocked while paused.
- Returning to the title from a run now clears leftover enemies, boss, explosions and floats (clearScene()). drawField() draws the world and the title uses it as a backdrop, so they bled through; this was already reachable via Fleet Lost -> Workshop -> title and Esc made it common.
- Fleet Lost: removed the developer '(ad slot)' label from the continue line; the rewarded-ad hook is now a code comment.
- HUD: the SHIPS box no longer overflows at three lives (spacing 30 to 22); the GUN level meter is five equal pips inside its box instead of an ascending 'signal bars' staircase that poked above it.
- Title footer text is clipped to the playfield so it no longer runs over the side panels; removed credits for assets not in the game (Juhani Junkala's boss track was cut, Kenney packs are unused).

## Longer levels and ground wrecks
Each non-boss wave now has two additional formations, preserving spawn intervals and enemy introductions. Ground wrecks show torn debris, collapsed weapons and faint smoke lasting four seconds. Ground rendering shares the scenery pixel snap. Verify no drift or jump on destruction, pause freezes smoke, and wreck limits, rewards and lifecycle resets remain unchanged.

## Modular ship presentation
Added the approved compact modular player hull, matching metal/brass gun hardware, visible shield emitters, restrained shield outlines and visible rocket magazines. Flight and Workshop now share full ship assembly; previews retain other saved upgrades. Existing gun counts, origins, damage, rates, collision and purchases are preserved.

## Siege upgrade and Seeker Orb
Removed thin weapon support rails and pod outlines. Added SIEGE as the fifth upgrade after Pulse (six gun states total), with large side cannon housings and six focused 3-damage shots every 20 ticks. Added Seeker Orb: 120-core permanent Workshop upgrade that equips immediately; 3% eligible air-kill pickup chance from wave 6 when absent, using previously empty rolls. A trailing orb launches one homing missile every 180 ticks, damage 1, max two live orb missiles independently of the existing three pod missiles. Pickup ownership lasts the run; purchased ownership restores on new runs. Expanded shop to four cards with keyboard/touch navigation.

## Earlier side support and ground aftermath
Removed the floating horizontal pod-door bars. Side missiles now begin at Twin, with reloads 240/210/180/150/120 ticks through Siege and live limits 1/2/2/3/3; damage remains 1. Workshop previews show pods from Twin onward. Ground intervals now 150/130/110/90 ticks with caps 6/7/8/9 across each level, preserving the opening delay and boss suppression. Wrecks have 14 fragments and eight cached soft smoke puffs fading over about seven seconds; scenery anchoring, harmlessness and cap 20 remain. Verify cadence, caps, pause, targeting ground units, reset, and mobile readability.

## Painted Spore Wilds
Replaced level 3 provisional scenery with the approved painted Spore Wilds: mushroom fans, roots and amber pods around a dark central clearing. Deferred WebP loading, existing reflection scroll and procedural fallback retained; no gameplay changes.

## Painted Seeder
Added a painted Seeder with amber incubation sacs, violet chitin and a restrained paired-organ charge glow. Existing movement, attack cadence, HP, collisions and rewards are unchanged; procedural fallback retained.

## Enemy hit feedback
Removed rectangular airborne/ground hit flashes. Brief additive redraws follow the actual rendered artwork, including procedural parts, without Canvas filters (mobile Safari compatible). Small warm sparks or pink/amber spore puffs mark the collision point; bosses use the same impact effects and a gentler existing silhouette flash. Verify alpha boundaries, no tint leaking into scenery/player/UI, fallback art, rapid fire, pause and performance. Damage and collision logic remain unchanged.

## Painted Seed Matriarch
Added painted petal-armoured Seed Matriarch, subtle breathing and seed-organ glow. Preserved attacks/HP/hit area and procedural fallback. Campaign bosses now use their own hit-highlight silhouette rather than a legacy mech overlay; removed their rectangular phase overlay.

## Painted Living Labyrinth
Living Labyrinth (waves 16–20) uses deferred world_labyrinth.webp: ivory chitin ribs over dark wine tissue with a quiet central flight lane. Existing procedural scenery and reflected scrolling remain; encounters and balance are unchanged.

## Painted Needle
Kind 7 now uses deferred needle_body.webp: narrow ivory armour over wine-coloured segments, with the existing pulse and a charge glow. Original procedural fallback, movement, single shot, HP and collision radius remain unchanged.

## Painted Tendril Warden
Kind-3 boss uses deferred warden_body.webp within the existing compact boss bounds, with subtle breathing and amber charge/phase glow. Procedural fallback and safe-lane warning remain. No attack, HP, collision or reward changes.

## Painted Brood Heart
Final level (waves 21–25) uses deferred world_brood.webp: vascular folds, amber incubators and a quiet membrane flight lane. Reflected scrolling and procedural fallback remain unchanged, with no encounter or balance changes. Legacy world_heart asset is retained.

## Painted Colony
Kind 8 uses deferred colony_body.webp: five fused amber spore sacs, ivory ridges and a lower firing mouth. Existing pulse, charge timing and procedural fallback remain. No movement, HP, collision or attack changes.

Final visual review: boss hull impacts use the shared impact effect; Seeder and Matriarch charge glows preserve inherited hit-flash opacity.

## 2026-12-26 — Pass 32 Harder Replay

- Replay adds paired flanking frigates, a mirrored Battleship sweep, wider Mech rails, armed Matriarch escorts, denser Warden fangs and alternating Brood Mother shot speeds. Normal campaign rules and saves unchanged.
- All eight suites and release audit passed. Fully equipped scripted replay clears fell from 189/200 to 137/200 against 034cecc. All 50 normal campaign results matched. Human review recommended on waves 18–19 (31 of 63 replay losses).

## 2026-12-26 — Pass 31 weapon progression and boss balance

- Storm lasts through the Battleship. Its victory W can unlock Siege. Starting gun ranks shorten later recovery and engine ranks extend core collection. The Brood Mother reverses her gap path and fires faster in phase two until bays fall. Hull health, 10% pod cap and prices unchanged.
- All eight suites and release audit passed. Across 650 scripted attempts per build against 090622f, novice first shops stayed 12/50 and returning median Battleship wins took 8.70s vs 7.29s. Fully equipped first replay clears rose from 178/200 to 189/200. Check replay difficulty with people before release.

## 2026-12-26 — Pass 30 flight interface and mobile orientation

- Updated status panels, segmented hull, multiplier, boss warnings and menus with scalable typography. Checkpoints now distinguish cores banked from the current spendable balance.
- Added optional rotation on portrait touch devices and extended bomb taps through the caption. Tested rotated steering, bombing, pause and resume in emulation. Physical phone checks remain open.

## 2026-12-26 — Pass 29 painted weapons and pickups

- Added six painted bolt tiers, homing missile, guided Orb pulse, lance edges and muzzle flares. Matched the Orb, repair capsule and bomb inventory to the painted ship.
- Reused the gun artwork in the Exchange. Kept combat rules and draw fallbacks, added flight kit coverage to ship smoke and compared desktop and small touch captures.

## 2026-12-26 — Pass 28 startup and publication checks

- Prioritised opening art during DOS, added progress and timeout handling, and enlarged compact flight labels. Cold Chrome tests at 4 and 12 Mbps showed the painted title and first floor.
- Added backup recovery, save validation, practice isolation and startup regressions. Corrected the generated audio disclosure in the credits and draft listing. Physical phone, listening and host checks remain open.

## 2026-12-26 — Living side scenery

- Added painted swinging cargo claws and three sector-specific nests. Shots, bombs and lances leave empty grabs or ruptured shells without adding salvage.
- Extended world checks for destruction, pass-through shots and recycling. Preserved industrial cache limits and flower rewards across sectors.

## 2026-12-26 — Painted boss weapons and living scenery

- Added painted boss shots and muzzle flashes, corrected Assault Mech pad proportions and animated wall flowers around fixed roots.
- Replaced duplicate Wave 18 labels with one route cue and lit lanes. Kept the solid island edges visible and added campaign and world regression checks.

## 2026-12-26 — Salvage Exchange progression

- Replaced MAX with distinct installed and full-tier labels. Added permanent upgrade progress, purchase previews and clearer costs.
- Repriced pods to 100, Orb to 85 and the second starting gun upgrade to 225 cores. Halved the Orb reload to 90 ticks. Extended ship checks and compared 320 matched pairs of simulated runs.

## 2026-12-26 — Combat mix and ship computer

- Increased lance charge and discharge levels, added a brighter harmonic and lowered the main gun during bursts.
- Replaced all five boss announcements with a calm female computer voice and dipped music and effects during speech. Preserved creature samples, settings and gameplay timing.

## 2026-12-26 — Boss half-health defences

- Added timed hull protection, painted armour, deflection feedback and a shield countdown for all five bosses. Each advances its signature attack. Turrets and bays stay vulnerable.
- Added campaign regression checks and compared 240 matched simulations per build with Pass 22. See TESTING.md for results.

## 2026-12-26 — Calmer opening waves

- Deferred Foundry spiders to wave 4 and spaced ground sentries further apart on waves 1–3. Kept firing, rewards and bosses unchanged.
- Extended world smoke and compared 240 matched pairs of simulated runs. Novice-like first Exchange visits rose from 2 to 33 in 100. See TESTING.md for all profiles.

## 2026-12-25 — Fleet Lost and lance controls

- Protected Continue with a 30-tick input delay on defeat and after initials. Fleet Lost now shows the cheapest remaining permanent upgrade, cost and shortfall. Workshop opens on that item.
- Added Space alongside L and touch for early lance discharge. Extended ship regressions and checked Continue after initials in Chrome.

## 2026-12-25 — Creature sounds and boss announcements

- Added rate-limited organic calls and mechanical movement and attack sounds. Each boss warning identifies the approaching enemy by name.
- Credited the new Sound recordings and checked the five names, repeat suppression and mute handling with an offline Chrome audio render.

## 2026-12-25 — Destructible industrial machinery

- Fans and hydraulic rams slow, spark, break apart and leave painted wrecks. Passing shots, bombs and Twin Ion Lances can damage them.
- Added hidden two-core caches capped at six cores per industrial sector, credited the new damage atlas and extended world smoke coverage.

## 2026-12-25 — Twin Ion Lances

- Added a live charge meter, countdown and manual discharge by L or tap at 40% charge. Early bursts deliver two, three or five pulses per beam. The full six-pulse automatic cycle and 240-core price are unchanged.
- Added stereo charging and firing effects with a short decay, scaled beam light and impact glow. Extended ship smoke for cue timing, burst strength, lockouts and a second finger while steering.

## 2026-12-25 — Economy and upgrade progression

- Protected opening earnings below 50 cores, redistributed salvage through five sectors, delayed the first Siege drop and made purchased guns and shields useful on replacement ships and sector departures. Prices and save format remain unchanged.
- Raised Battleship HP from 198 to 300 and brought its barrage forward. Capped pod damage on all five hulls at 10% each. Added a seeded campaign simulator and regression checks for rewards, respawns, timing and damage.

## 2026-12-25 — Mechanical wall spiders and industrial scenery

- Added a painted eight-legged Foundry climber with a locking cannon, one dodgeable shot, close-range protection and mechanical salvage. Reserved its path against turret spawns.
- Added layered fans, lamps and working pistons to Foundry and Salvage. Extended world smoke for encounter timing, collision clearance, fallback art and destruction. Captured matched scenes against f7acb8f.

## 2026-12-25 — Early progression and combat balance

- Raised ordinary pickup values through wave 15 and set the first three boss scatters to 60/60/30 cores. Enlarged run totals, marked crossings of 25 and added contextual keyboard and touch bomb prompts.
- Gave the Mech and Matriarch 360/380 HP and a 10% maximum hull damage limit per pod hit. Made both attacking wall flowers destructible and replaced the Wave 18 arrows with illuminated lane labels. Added ship and world regressions and compared staged fights against fc60029.

## 2026-12-25 — Painted power-ups, turret fire and Seed Matriarch

- Added a deferred atlas for gold B, green W and blue S pickups, directional yellow ground shots, a swelling flower muzzle, five warning streaks and barbed seeds. Preserved fallback drawing, timings, rewards and collision points.
- Added campaign coverage for the new sprites and missing sheet. Compared staged pickups, charge and volley frames on the HD review branch.

## 2026-12-25 — HD DOS startup and Salvage Exchange

- Preserved the timed DOS sequence and studio logo with smooth monospaced text. The Exchange compares saved launch fits, highlights banked cores and shows prices, shortfalls, refunds and transaction receipts. Prices and progression are unchanged.
- Verified all seven suites and release audit. Added quote and transaction regression checks and tested touch through purchase, sale and exit on an emulated phone.

## 2026-12-25 — Brood Mother and wall spacing

- Reframed the painted crest and shadow above the original firing spine. Live chambers glow and swell, destroyed chambers leave split shell rims. Aligned phase wings and tendrils.
- Wall fixtures check anchor spacing, switch sides or wait. No overlaps in 28,800 simulated ticks across 16 regular waves. All seven suites and release audit passed. Human difficulty feedback pending.

## 2026-12-25 — Flight depth and moving scenery

- Added cached soft shadows, reflected engine light and five painted foreground pieces scrolling at 1.42 times floor speed. Reduced effects locks the layers together and stops sway and pulsing. Collision and scroll anchors are unchanged.
- All seven suites and release audit passed. World smoke checks mask reuse, pause, reduced movement and missing art. Compared staged desktop scenes and checked the final boss in touch emulation.

## 2026-12-25 — Heart breakup and colony landing

- Split the painted Heart into eleven moving sections over a persistent nebula. Replaced the spiral fallback stars with a seeded scatter. Added a colony landing, gear compression and engine shutdown within the existing 12 seconds.
- Verified natural finish, missing artwork, banking, parked pose and skip during landing. All seven suites and the release audit passed.

## 2026-12-25 — Boss destruction and salvage timing

- Separated the final blast, score strip and salvage fan within the existing 200-tick recovery. Added tinted flashes and painted shockwaves, petals and fragments. Suppressed firing and bomb use during recovery.
- Campaign regression checks pause, delayed collection, moving recovery and reward totals. All seven suites and release audit passed.

## 2026-12-25 — Cinematic arrivals and Megabomb

- Painted five boss entrances and the expanding plasma shockwave. Preserved entry clocks and damage, removed the overlapping bomb label and restored the 640K Games logo to the hangar footer.
- All seven suites and release audit passed. Campaign checks cover painted and fallback arrivals and the reduced-effects blast.

## 2026-12-25 — Painted title and hangar menu

- Added a silver and gold title with a living spore, smooth menu typography and a toggle for local scores. Preserved the DOS boot, hangar and fallback drawing.
- All seven suites and release audit passed, including a keyboard regression check. Verified the score toggle in touch emulation and inspected missing-art rendering.

## 2026-12-24 — Cinematic campaign ending

- Wave 25 now shows the Brood Heart breaking apart, the fighter escaping orbit and the surviving colony at dawn. The 12-second sequence supports skip input and reduced effects. The valley remains behind the results.
- Added campaign checks for final banking, missing artwork, natural completion and keyboard and touch skips. All seven suites and the release audit passed.

## 2026-12-24 — Painted Workshop products

- Added six equipment portraits and a larger painted spare ship. Enlarged all seven tiles and their hit areas, improved selection contrast and preserved the live ship preview and legacy artwork fallback.
- Ship tests cover portraits, tile edges, gaps and fallback. All seven suites and the release audit passed. Reviewed matched desktop and phone-sized captures in tools/smoke-out. Physical phones untested.

## 2026-12-24 — Combat warnings and interface clarity

- Moved boss health, urgent instructions and upgrade notices into a fixed strip. Improved gap and touch cues, grouped nearby hits by target and cleared combat overlays from defeat. Attack clocks and touch bounds are unchanged.
- Added campaign regressions. All seven suites and the release audit passed. Reviewed matched boss, phone and defeat captures in tools/smoke-out. Physical phones untested.

## 2026-12-24 — Painted boss transformations

- Added painted armour and biological parts for all five transformations, with articulated Mech hardware and rotating Battleship mounts. See docs/boss-parts.md. The final boss warning still crosses the wings.
- All seven suites and asset audit passed. Matched 42 frames per boss in tools/smoke-out with identical recorded positions, HP, firing timers and projectile data. Physical phones untested.

## 2026-12-24 — Painted island and Brood Lattice

- Painted the Wave 18 island inside its existing solid boundary and replaced Wave 23 vessels, resting buds, active organs and ruptured husks. Preserved lane markers, target rings, timings and fallbacks.
- Added footprint, cache, organ state and fallback checks. All seven suites and the asset audit passed. Reviewed desktop and small-screen captures in tools/smoke-out. Physical phones untested.

## 2026-12-24 — Painted alien appendages and projectiles

- Painted Lurker hooks, Crawler legs, feeding limbs, Skimmer wings, infected weaponry and plasma. Preserved hit logic, timings and fallback drawings. See docs/alien-parts.md.
- Added ecosystem rendering checks. All seven suites and the release audit passed. Reviewed Wave 7, staged creatures and small-screen captures in tools/smoke-out. Physical phone play untested.

## 2026-12-24 — Painted Foundry wreckage and debris

- Added distinct ruined gun, twin cannon and bunker sprites with scattered hardware, cooling heat and painted tumbling Foundry scrap. Preserved smoke timing, scrolling and fallback art. See docs/foundry-wrecks.md.
- Added world rendering checks and reviewed matched hot, smoking and cold captures in tools/smoke-out. All seven suites and the release audit passed. Physical phones untested.

## 2026-12-24 — Painted fighter wings and weapons

- Integrated painted wings, cannons, pods and laser lances with the existing HD hull in flight and Workshop. Preserved weapon behaviour and procedural fallbacks.
- Added six-tier firing point and hardware checks. All seven suites and release audit passed. Reviewed paired loadouts, banked firing, workshop and small-screen captures in tools/smoke-out. Physical phone play untested.

## 2026-12-24 — Painted Rammer and Tendril Hunter

- Added painted shells, articulated fang sections and charge warnings in src/play.js. Kept the procedural fallbacks and attack geometry. Enabled painted Warden blades and cores by default with artTrial=0 for comparison.
- Added rendering and fallback checks. All seven suites and release audit passed. Reviewed matched attack captures, family line-up and touch screenshots in tools/smoke-out. Physical phone play remains untested.

## 2026-12-24 — Combat visibility and smoother creature motion

- Added a persistent Reduce flashes and shake option in the pause menu (R or tap). Removed pickup flashes, capped combined combat overlays at 25% and kept local warnings and effects. Existing saves and the two trial switches are unchanged.
- Preserved fractional positions for moving creatures, including articulated tips. Added regressions for the Lurker, pause controls, persistence and the flash cap. Physical phones and high-refresh hardware still need evaluation.

## 2026-12-24 — Rocket pod balance trial

- Kept Decision 24 as the default. Added ?podTrial=1 to compare 5% hull damage and eight damage to boss mounts. The Workshop explains the cap when the trial is active.
- Added ship regressions for both rules. All ten capped scenarios reached phase two in a 30-fight scripted comparison. See docs/pod-trial.md for limits and measurements.

## 2026-12-24 — Painted Warden and core trial

- Added optional ?artTrial=1 artwork and campaign checks for six blades, four pickup values, default loading and missing artwork. The 51 KB sheet is only requested for this trial.
- Recorded the source and review method in docs/painted-trial.md. The wider rollout depends on human feedback and device checks.

## 2026-12-24 — Painted artwork cleanup

- Removed extra facial overlays from the painted Matriarch and Warden and simplified Foundry wreckage and sentries. Kept procedural fallbacks and charge warnings. Shortened the streak hint to fit its panel.
- Recessed the guns, reduced pod sizes and added a small bank to equipment without moving shot origins. Matched staged frames are in tools/smoke-out/art-cleanup.png.

## 2026-12-24 — Touch controls

- Added a touch pause button during combat and travel. Track steering by finger identifier so bomb taps and cancelled secondary touches leave the drag intact. Steering sensitivity is unchanged.
- Extended ship-smoke with five bomb taps, cancellation, pause, resume and menu exit in Chrome touch emulation. Hardware testing remains open.

## 2026-12-24 — Critical stability and progress protection

- Fixed both stale island accesses after losing a ship on wave 18. Schedule the next frame before updating and drawing.
- Bank earned cores and best score on pagehide or hidden visibility during play, including pause. Preserve the checkpoint bonus and prevent duplicate banking after Continue or quit. The v3 save format is unchanged.
- Added world and campaign regressions. All seven suites and the release audit passed. Live Chrome checks confirmed respawn, Fleet Lost and two reloads with 37 cores and a best score of 9,999.

## 2026-12-24 — Boss phase transitions

- Added heat radiators, induction vanes, barbed petals, ivory scythes and glowing brood wings. Each form unfolds once on the existing first hit below half health and remains visible during phase two. The new art is decorative and uses the existing boss clock.
- Added campaign checks for the threshold, repeat hits and stable renders. Local staged comparisons in tools/smoke-out/phase-1.gif through phase-5.gif show the previous version on the left.

## 2026-12-24 — Boss entrances

- Added sliding portrait warnings and five arrivals using the existing boss clock. Blast doors, a Mech drop, a flowering rosette, wall tendrils and parting ribs frame the bosses before combat. The new movement is visual only and ends at the existing combat position.
- Added campaign checks for the warning, entry duration, firing clocks and repeated rendering. Local comparisons in tools/smoke-out/entrance-1.gif through entrance-5.gif show staged arrivals through the first volley, original on the left.

## 2026-12-24 — Boss attack effects

- Added seven weapon styles across the five bosses, with muzzle effects at the shot origin and directional warnings. The Warden and Brood Mother leave their safe routes unmarked by firing guides.
- Added campaign checks for release points, weapon types, secondary fire, gap clearance and repeated drawing. The staged comparisons in tools/smoke-out/atk-1.gif through atk-5.gif matched positions, velocities, shot radii and firing clocks across 210 paired frames.

## 2026-12-24 — Boss destruction pass

- Choreographed thirteen bursts per boss, followed the existing 110-tick defeat clock and kept the reward and random draw counts. The hull splits, Mech shoulders eject, petals spiral off, Warden wings snap apart and the Brood Mother sheds its wings in twin streams of spores.
- Added death timing, repeated render, score and core checks in tools/campaign-smoke.js. Staged comparisons are in tools/smoke-out/dead-1.gif through dead-5.gif, original on the left.

## 2026-12-24 — Boss animation pass

- Animated Battleship shutters, Mech bracing, Matriarch petals, Warden hooks and Brood Mother chambers. Added hit reactions and release cues tied to the existing attack clocks.
- Added campaign checks for damage recovery, repeated draws and volley timing. The five staged comparisons in tools/smoke-out/boss-1.gif through boss-5.gif matched on position, health, attack timers and projectile counts across 210 sampled pairs.

## 2026-12-24 — Creature animation pass

- Added linked limbs, flexing Ray membranes, firing-organ lights, recoil and hit reactions across six flying creature types, the Matriarch and the Warden. Kept attack timers, damaging tips, projectile origins and hitboxes unchanged.
- Added a mixed volley, recoil and pause check in ecosystem-smoke. The paired animation in tools/smoke-out/poses.gif is a staged comparison. See [animation notes](docs/creature-motion.md).

## 2026-12-24 — Biological destruction

- Added a painted rupture, tumbling shell and floating pollen to alien deaths, infected ground units, Lattice nodes and organic bosses. Mechanical effects and sound remain unchanged.
- Checked the five boss finales, ground types, mixed bomb kills and matched frames. Added ship-smoke captures with and without the sheet. See [art record](docs/rupture.md).

## 2026-12-24 — Destruction art pass

- Painted nine explosion frames for ordinary kills and boss destruction. Added a pressure wave and spinning fragments with drag, trails and cooling highlights. Preserved reward and projectile visibility, damage rules, timing and fallback strips.
- Added HD and fallback destruction checks to ship-smoke. Both packages passed the asset audit. See [art provenance](docs/detonation.md).

## 2026-12-24 — Foundry fleet art pass

- Replaced the three opening ships with a deferred painted sheet. Added scout banking and a growing frigate charge cue. Original fallback ships and combat rules remain. See [art record](docs/foundry-fleet.md).
- Added a 1080p lineup and fallback check to ship-smoke. Both Fleet ZIP variants passed the release audit.

## 2026-12-24 — HD review candidate

- Added adaptive 720p–4K drawing, full-source world sampling, an original HD hull with banking and vectoring exhaust, higher-resolution projectiles, clear pickup markers and Workshop text wrapping. The existing playfield, saves, pod damage, Orb damage and laser collision rules remain.
- Scout groups on waves 1 and 2 arrive one second sooner. The 25-wave campaign, prices and later timing are unchanged.
- Separated the self-contained game from the optional CrazyGames SDK preview. Checked both archives, the standard package in headless Chrome, five-world performance and fallback rendering, ads and scores. The final smoke, ship, campaign, world and ecosystem suites passed. Touch was emulated.
- See [review and art provenance](docs/hd-review.md) and [store preparation](docs/store-hd.md). Physical devices, listening, original pack verification, live portal testing and owner approval remain. No publication.
