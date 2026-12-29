# Testing

## Pass 47 steering hotfix, 29 December 2026

Omar confirmed steering in the public itch.io build on an iPhone 13 Pro in Safari. In ChatGPT’s browser, Pause occasionally appeared during play. The trigger remains unknown. Test those environments separately.

Run ship-smoke.js for a missing Launch release, a lost steering release, pointer motion without touchmove, cancellation and second-finger actions. Run smoke.js for the wider game flow. For a physical check, launch in landscape, drag immediately, fire a bomb with another finger, lift and re-drag, then pause and resume. Check steering again after returning from another app.

Blocking touchmove in a scripted Chrome test reproduced stationary flight with working buttons on the earlier build. The Pointer build steered with either movement stream individually blocked. These simulations do not establish which events Safari delivered on the phone.

## Pass 47 - private candidate

Both builders produced matching payloads. The extracted ZIP passed release checks (67 files, 93 credited assets) and flight, startup, audio, campaign, ship, world, ecosystem, smoke and credits checks. Test missing and stalled images as well as normal startup. Flight requires the painted title within five seconds on a cold load.

Local Chrome, one throttled sample per speed, in seconds.

| Mbps | Pass 46 cold title | Pass 47 cold title | Pass 47 warm title |
| --- | --- | --- | --- |
| 4 | 14.334 | 3.451 | 0.600 |
| 12 | 7.304 | 2.825 | 0.577 |

These timings exclude the storefront. The hosted draft reached the painted menu. Two scripted seeds with invulnerability and pickups reached the finale from both basic and fully equipped starts. With damage enabled and no purchases, one reached the finale and one died in sector three. Human difficulty remains unmeasured by this test.

Before launch, check real speakers after first input, landscape phone controls, fullscreen pause and tab return, saved settings after reload and late waves 18–19 by hand.

## Pass 46 - pickup motion and Core art

Passed on the extracted ZIP in Chrome: general, campaign, ship, world, ecosystem, audio (silent sink), startup, credits and flight. Ads and high scores passed against source. First content / cold title / warm title in seconds: 0.26 / 14.33 / 0.62 at 4 Mbps and 0.09 / 7.30 / 0.57 at 12 Mbps. The automatic cold title still exceeds five seconds. The live itch.io Draft reached wave one, collected W and two Cores, showed Twin and the new HUD coin, and paused. The prior ZIP is hidden with downloads disabled. No physical phone or speaker check this pass.

Standard ZIP `Spore-Wars-Pass46.zip`, 13,337,718 bytes, SHA-256 `93b3e6c15f388704591e56f1ac78bf3c9448ace48e06a4cd3fab70b4e89e1996`. Both builders passed the release audit (93 assets, 53 AI disclosures). The extracted ZIP matched both builds. Use this archive instead of the older root dist folder.

Campaign smoke checks the drift bound over 360 ticks, all 25 cached angles, aspect ratio, reduced effects, fallback, score and collection. Inspect 46-coins, 46-pickups and 46-prices. Compare a Repair and single Core together, all four denominations and the smallest price icons. Test on a phone in landscape before publishing.

Local Chrome comparison against the Pass 45 ZIP used identical scripted drops at 1280 × 720 and 800 × 450. A separate canvas probe sampled 100 frames per setting at widths 960, 1920 and 720. B, S, W and single Core centres advanced 1.3707–1.4293 logical units per tick, 1.4 with reduced effects (0.0001 tolerance for float transforms). No reversal. The probe supplied 1.4 units of descent each tick.

Software Chrome at 800 × 450, 80 coins with values 1/1/1/2/1/1/5/10 repeated, 8 batches of 60 draws with one pixel readback per frame. Median of the last seven batches was 0.893 ms per frame previously and 0.208 ms with cached faces and badges. First batch 0.930 vs 0.788 ms. One local drawing benchmark only. Physical hardware performance may differ.

## Pass 45 - game revision 6c5be8b

Clean standard builds from Node and Python matched the extracted ZIP across all 54 files. Spore-Wars-RC-6c5be8b.zip is 13,335,773 bytes. SHA-256 6d364bd36cf789d04a0ffd4b8da18d4c4e7beaecb4487b4a307d0b19c5bcd16b. Both audits passed at 3.02 MiB initial with 93 credited assets and 53 AI disclosures.

Chrome passed general, ship, campaign, world, ecosystem, audio (SILENT_SINK=1), credits and startup checks against the extracted package. Scores and ad stubs passed their source checks. The campaign fixture previously counted coins by width and missed tilted faces. The corrected test counts by invariant height and still requires all eight draws across both rendering paths. Flight passed with first content / cold title / warm title at 0.41 / 14.37 / 0.62 seconds (4 Mbps) and 0.08 / 7.33 / 0.70 (12 Mbps). One local throttled run each.

The first embedded launch probe sent Enter before the menu was ready. Waiting for the title input window confirmed wave one in fullscreen and return to 960 by 540. Store preview images loaded at 1280 and 390 CSS pixels with no horizontal overflow. The 14 promotional files matched their archive after reopening. Physical speakers, phone and Safari checks, real itch.io embed acceptance and rights sign-off remain open. Do not infer player feedback from scripted captures.

## Pass 44 - Core recognition

A returning phone tester identified the Core beside Repair as the specific source of confusion. Ask what the coin does before explaining it. Check that the amount collected matches the run total and that players connect it to Workshop prices. The new design still needs human feedback.

Campaign smoke covers all denominations with and without trial art, fixed faces under reduced effects and exactly-once credit and scoring. Review 44-coins and 44-prices. Audio smoke meters the pickup and checks mute. All ten suites passed on source after two concurrent Chrome timeouts were rerun separately. The 720 by 405 touch fixture reproduced the Repair pairing and shop prices. Audio used SILENT_SINK=1. A temporary release build passed the asset audit. The Pass 43 ZIP remains unchanged.

## Pass 43 - family release candidate, 26 December 2026

Game source 7af0e9706fb3d003a62bee586a3e8b3677a9e8de. The standard ZIP and Pages use the same game files. Pages serves separate scripts with cache versions and the bilingual form. The ZIP contains the inlined standalone build with index.html at its root. Serve it over HTTP for testing. Neither the ZIP nor generated dist files are committed.

- Local Spore-Wars-RC-7af0e97.zip, 13,335,115 bytes. SHA-256 `72f5cbaf74fc638b7fa9f641ae56d86255c88a0f4a9de5e5a6aa1be6130f1aa9`.
- Export tracked game files into two clean folders. Run tools/build.js with Node and tools/build.py with Python separately. Both passed tools/release-audit.js at 3.02 MiB initial, 93 credited assets and 53 disclosed AI assets. All 54 files matched by path and bytes across both builders and ZIP extraction. Existing dist and older candidates left intact.
- Chrome against the extracted ZIP passed general, ship, campaign, world, ecosystem, startup and credits checks. High scores and ads passed their source checks. Reviewed title, wave one, Orb pickup, pod upgrade, flight, final boss, ending and portrait credits captures. Firefox 156 reached the title and wave one in a local iframe with synthetic Enter. This was a startup check only.
- Audio initially reported unexpected signal after mute. Both flags were set but the default headless Chrome audio clock froze at 0.012 seconds with a stale sample. The revised audio-smoke test reports this stall explicitly. With SILENT_SINK=1 the full suite passed against the ZIP. This option uses Chrome's silent Web Audio destination with the game graph and analyser intact. It verifies the mix digitally. Default device playback remains unverified on this host.
- Flight smoke passed with a local ten-minute cache. One throttled run per connection, in seconds from navigation. First paint / cold title / return title were 0.27 / 14.34 / 0.58 at 4 Mbps and 0.07 / 7.31 / 0.63 at 12 Mbps. These are local package timings, not GitHub latency.

Before wider publication, collect family feedback, check real device sound and touch, Safari, permissions for redistribution and portal embeds. Ask whether the opening held attention, the first three bosses felt fair, the Orb was understood and saving for faster pods felt worthwhile. Keep scripted results separate from human feedback.

## Pass 42

Run ship-smoke. Inspect 42-orb and 42-pods. Check timed launches, no credit for repeated taps, shortfalls, sales one tier at a time, save round trips, all 12 prices, the 259/260 threshold and each roll boundary. In human play collect an Orb on wave 6 or later and confirm the message is legible before another pickup replaces it. Compare the permanent version after a restart. Look for faster launches from alternating mounts without stacking extra missiles. Ask whether saving for Mk III still feels worthwhile.

Matched audit pilot trials against 3f38dd2, seeds 1-30 per profile, fresh normal kit, same balanced purchase plan through Mk I, no Continue or doubles. Upper middle sorted values, sector figures only for pilots clearing that sector. The first trial reduced rewards from wave 6 immediately and learner clears fell from 13 to 9. The selected rule protects 260 run cores, the combined price of engine I, Twin, shield I and pods I. It does not guarantee a purchase.

| Scripted measure | Before | Pass 42 |
| --- | --- | --- |
| Casual earnings by sector | 114 / 149 / 149 / 128 / 132 | 114 / 149 / 130 / 129 / 132 |
| Casual run cores | 675 | 656 |
| Casual clears | 30/30 | 30/30 |
| Learner clears | 13/30 | 14/30 |

A separate first replay learner trial with a fully equipped Mk III ship cleared 9/30, with 13 runs ending on waves 18-19. Different equipment and replay rules prevent a direct comparison with normal play. These are scripted checks, not human difficulty estimates.

## Pass 41 audio follow-up

Run audio-smoke with fresh profiles. Check clean touch defaults and a desktop first visit with only shared mute and zero volumes. Both must start on at 1. Verify independent migration from bootSeen or a v3 save, reload after changing preferences, malformed settings, no writes to shared keys, browser activation, portal mute and missing-track fallback. On Pages, open the family link, launch the game and interact inside the new tab. Check title music and gameplay effects on real devices. The output meter cannot verify speaker volume or browser tab mute.

## Pass 41

Campaign smoke exercises crossings, staggered battery, escort recovery, blast chains and reset, bow feints, locked alternating rail widths and pod loss. Ship smoke checks rocket damage against all five updated hull values. In a fresh human run, check the first weapon still comes early, crossings and battery feel readable, and wave 4 builds towards the ship. Compare four quick bombs with spaced blasts. Try dodging both rail widths, then compare leaving both pods alive with breaking them. Check whether the extra time means more decisions, especially with upgraded weapons.

Scripted tuning trial against Pass 40 (8ed5699), before the final battery overlap check. Audit fast.js and bot.js, seeds starting at 1, fresh normal kits, balanced purchases, no Continue or doubles. Times use the upper middle sorted result at 60 ticks/s. The first Exchange includes opening play and combat.

| Measure | Pass 40 | Pass 41 |
| --- | --- | --- |
| Novice first Exchange | 76/100 | 68/100 |
| Learner first Exchange / Mech / Matriarch clears (60) | 60 / 51 / 39 | 59 / 51 / 43 |
| Casual first Exchange seconds (30) | 127.1 | 107.5 |
| Casual active boss seconds (30), first three | 10.1 / 10.7 / 10.9 | 11.0 / 13.1 / 12.9 |

Pass 41 full clears were 30/30 casual, 30/30 competent, 24/60 learner and 4/60 fully equipped first replay learners. Of the replay runs, 30 ended on waves 18-19. The casual pilot took fewer Mech hits (0.77 to 0.20 per fight). Longer fights do not establish human difficulty. Recheck novice attrition and the Mech with Omar. These are simulations, not release acceptance.

## Pass 40

Desktop render probe on waves 6 and 11, milliseconds per frame. Painted before 0.51 / 0.76, after 0.69 / 0.53. Fallback before 0.64 / 0.50, after 0.50 / 0.53. Single diagnostic runs with three ground units and no wrecks. Wrecks are exercised by the separate visual fixtures. These timings do not measure phone performance.

Run world-smoke, audio-smoke and the general and campaign checks. Inspect 40-turrets, 40-wilds, organic-art-salvage, organic-art-small and organic-art-fallback. The four wrecks in 40-wilds are a comparison fixture spanning multiple environments. Check the first and last charge ticks, single and double bearings, silence when muted, all four atlas crops, fractional root movement and absence of separate organic hit marks. Watch waves 2, 6 and 11 in motion with effects full and reduced. Confirm the warm muzzle remains distinct from hostile shots and that incoming green volleys stay visible above rooted scenery.

## Pass 39

Run node tools/audio-smoke.js with the startup suite's Chrome and Playwright setup. The test meters the Web Audio output before browser mute. It checks title playback, independent mute and volume, reload, portal mute, Workshop silence, recorded loop handover, touch and missing-track fallback. It checks all nine entrance events against simulation ticks, pause, render independence and non-silent buffers. Inspect 39-mech-24, 39-mech-75 and 39-mech-180. Campaign smoke covers fallback art and unchanged entry times.

Listen on speakers and headphones from a fresh and returning launch. Check browser gesture prompts, both TEST buttons, the full title variation, focus changes and pause. Try waves 4, 9, 14, 19 and 24. Listen for the announcement before each entrance and a distinct metal lock and landing on wave 9. Compare reduced effects. Automated measurements do not judge the mix.

## Private release candidate, 26 December 2026

Source fc8d72b on codex/hd-foundation. The Node and Python standard builders ran in separate clean folders with tracked game files. Both passed release-audit.js (3.01 MB initial, 93 credited assets, 53 disclosed AI assets). All 54 output files matched byte for byte across builders and after ZIP extraction. The local Spore-Wars-RC-fc8d72b.zip is 13,312,822 bytes. SHA-256 is 8861f7347e29cc9864a950b0a6a1f20dc3108b560a1340dbca533a5e0e0013fb. Generated files remain outside version control. The earlier dist folder was left alone.

With URL pointing to the extracted index.html, smoke, startup-smoke, credits-smoke, ship-smoke, campaign-smoke, ecosystem-smoke and world-smoke passed in Chrome. The highscore and ads checks passed against source. Reviewed fresh title, opening play, Mother, ending and portrait credits captures. Flight-smoke passed with a cache-enabled local server. Seconds from navigation in a single throttled Chrome run follow.

| Connection | First text | Cold title | Return title |
| --- | ---: | ---: | ---: |
| 4 Mbps | 0.39 | 14.24 | 0.68 |
| 12 Mbps | 0.09 | 7.27 | 0.60 |

Chrome decoded all four audio files with non-zero signal. Decoded peaks exceeded unity on contact and music before game gain. Listen for distortion, speech clarity and mix balance over a complete loop. This check cannot establish audible clipping or playback quality.

Keep private pending player feedback, rights and store review. Firefox automation timed out and then failed to create a browser tab on this machine. Check Firefox and Safari, real phones, actual host embeds and audio. No human sessions or portal approval are represented here. For five fresh players, record first-sector completion or voluntary retry (target four), interest in another session (target three), perceived loading freezes, unexplained damage and serious save or progression faults. Record behaviour before offering guidance.

## Pass 38

Run node tools/credits-smoke.js with the startup suite's Chrome and Playwright setup. Check no prefetch, first request failure and retry, complete text parity, licence and source link targets, section jumps, scrolling, input isolation, close and reopen, and the unlocked replay shortcut. Inspect 02-title, 02b-scores, 38-credits and 38-phone. Also check Close and Escape, scrolling on physical phones and external links inside each host's actual iframe before publication. Automated checks compare URLs locally and do not visit external sites.

## Pass 37

Run ship-smoke for the eight-tile Exchange. At each of the four breaks start with all twelve upgrades, three ships, one bomb and 150 cores. Both purchases should be affordable individually. Check insufficient funds, duplicate actions, sale after buying, last-ship protection, bomb capacity, pointer selection, keyboard navigation, departure and replay reset. Check shop-reserve, shop-bomb and shop-four-ships. The title and defeat shops allow previews only for these two items.

Matched replay probe using the Pass 35 loader and learner, full kit, loop 1, seeds 1-30, no Continue or doubling. After normal purchases at each break, try one ship then one bomb using buy(), clearing the receipt between selections. Count only actual debits.

| Policy | Ships bought | Bombs bought | Losses on 18-19 | Wins |
| --- | ---: | ---: | ---: | ---: |
| Skip supplies | 0 | 0 | 16 | 3 |
| Allow another ship each break (rejected) | 80 | 0 | 2 | 24 |
| One purchased ship per run | 29 | 0 | 11 | 11 |

This is a scripted sensitivity check. It cannot show whether people value bombs or how long a bank lasts across careers. Two useful purchases depend on free stock space and an unused reserve purchase. A player with six bombs and a spent ship allowance can still accumulate surplus cores. Check with people who use bombs and those who hoard them. Test saving for permanent upgrades versus buying a ship, losing it and returning to the next break. No temporary gun tier was added because a fully armed ship already reaches Siege.

## Pass 36

Use the Pass 35 pilot protocol below against 72cd890 and this pass. Extend novice to seeds 1-100 and stop after the first Exchange. For no purchases use an empty plan and kit. Active seconds use the upper middle winning duration at 60 ticks/s including the guard, excluding entry and death. These are scripted comparisons only.

| Measure | Pass 35 | Pass 36 |
| --- | ---: | ---: |
| Novice first Exchange | 57/100 | 76/100 |
| Learner wins | 14/60 | 19/60 |
| Casual wins with / without purchases | 29 / 27 of 30 | 30 / 23 of 30 |
| Competent wins with / without purchases | 30 / 30 of 30 | 30 / 30 of 30 |
| Replay learner losses on 18-19 | 35/60 | 35/60 |
| Replay learner wins | 8/60 | 5/60 |
| Casual Battleship hits per attempt | 2.90 | 1.87 |
| Casual Warden / Mother seconds | 9.9 / 8.6 | 13.9 / 13.8 |
| Casual Warden / Mother seconds without purchases | 12.3 / 11.5 | 20.7 / 23.4 |
| Competent Warden / Mother seconds | 9.2 / 8.8 | 13.9 / 13.8 |
| Competent Warden / Mother seconds without purchases | 11.0 / 11.4 | 21.1 / 22.4 |

Casual phase-two Mother volleys rose from two to four (minimum three this pass). A 760/1150 hull trial lasted 15.0/14.8 seconds but only 17/30 casual pilots won without purchases. Keep 700/1050 for human review. The 80/100 opening goal remains unmet, the Battleship still hits more than the Warden (0.43) and the finale is not consistently longest. Replay losses cluster before the changed late bosses. Test the split and crossfire separately before adjusting them.

Gun probe during tuning, no purchases, invulnerable stationary ship, seven starting lanes from 20% to 80% in 10% steps, 180 updates each, drops cleared. Sum kills against isolated support flights (16 group 2, 24 groups 1 and 2), then hull damage against an active Mother before the guard. No primary damage or flight changes between trials.

| Gun | Column | Pincer | Gapped line | Hull |
| --- | ---: | ---: | ---: | ---: |
| Pulse | 2 | 6 | 4 | 45 |
| Twin | 5 | 7 | 6 | 93 |
| Triple | 8 | 8 | 6 | 380 |
| Spread | 10 | 12 | 10 | 358 |
| Storm | 9 | 12 | 11 | 388 |
| Siege | 9 | 12 | 11 | 558 |

Siege leads on hull. Spread leads on the column and ties on the pincer. Storm has no unique win here. Leave guns unchanged pending moving-player tests.

Campaign smoke compares warning bearings and sweep boundaries with actual shots, checks escorts, turret timing and rocket caps in both modes. Ship smoke checks hull, salvage and mount damage. Human checks still needed on keyboard and touch. Try a fresh run to the shop, read the Warden lane, break both Mother bays, count gap changes and repeat the finale without pods. Check whether the longer encounters reward dodging.

## Pass 35

Campaign smoke checks every ordinary wave in both modes, group counts, exactly one replay flanking pair, flight timing, pause, bank-away exit, opening recovery, crowded fields, split and Lattice suppression. Inspect support-wave-2/6/16/24 and support-turn-fallback. Play waves 2 and 3 with all ships and after a loss. Check the approach to the wave 18 split and the wave 19 crossfire on replay with a human player.

Comparison with fdee03e using fast.js and bot.js from the 26 December Opus archive. Create a fresh loader per seed, pass an empty kit on normal and all ten tiers on replay loop 1. Use the balanced purchase order in batch.js, no Continue or doubling. Seeds 1-60 for novice, learner and replay learner. Seeds 1-30 for casual and competent. Count the first Exchange via earn, wins via victory. Quiet is summed quiet ticks divided by summed wave ticks. Density is summed en divided by summed ticks for ordinary waves 6-24. The harness counts air, ground and wall enemies, omitting the island and Lattice. These keyboard simulations do not estimate human success.

| Measure | Pass 34 | Pass 35 |
| --- | ---: | ---: |
| Novice first Exchange | 40/60 | 38/60 |
| Learner first Exchange | 59/60 | 58/60 |
| Learner wins | 13/60 | 14/60 |
| Casual wins | 29/30 | 29/30 |
| Competent wins | 30/30 | 30/30 |
| Replay learner wins | 11/60 | 8/60 |
| Replay learner losses on 18-19 | 36/60 | 35/60 |
| Casual quiet share waves 2 / 3 | 36% / 45% | 13% / 14% |
| Competent quiet share waves 2 / 3 | 36% / 47% | 14% / 15% |
| Later density casual / competent / learner | 1.50 / 1.44 / 1.66 | 1.89 / 1.83 / 2.09 |

Upper middle first-sector earnings among casual arrivals rose from 114 to 125. The upper middle gun on Battleship arrival stayed Storm. More kills can accelerate upgrades and income despite unchanged drop rules. Stronger pilots remain just below the proposed two-target average. Retain the recovery and route gaps pending human review. Discard intermediate replay results with duplicate flank spawns.

## Pass 34

Run node tools/flight-smoke.js with the startup suite's Chrome and Playwright setup. Set URL to a packaged copy on a cache-enabled local server for the repeat visit measurement. tools/serve.js disables caching. Check cold first content under 2 seconds at 4 and 12 Mbps, automatic title and warm repeat title under 5 seconds. The test also checks every engine tier, diagonal limits, stationary drag and shot centres across all worlds. Inspect 34-flight captures at 800 x 450. Check real touch separately.

General smoke covers unattended startup. Startup smoke checks FX selection and replay on a return visit. Inspect shield text, title controls, shot outlines and pickup streaks with and without effects. Run the waves 6 and 11 performance probe with art and blocked WebP. Timings are desktop diagnostics.

## Pass 33

Startup smoke covers optional initials, Continue updating a single row, rapid ending skip, replay after reload, normal launch, assisted isolation and both island lanes with six rewards and both ship widths. Inspect 33-early and 33-title at 800 × 450. General smoke checks Escape then Enter on defeat. Also try Up then Enter from unlocked Launch, a quick anonymous retry, wave 6 mandatory initials and a fresh victory with Double Cores. Check physical touch separately.

## Defeat and early discharge

Ship smoke checks Space discharge and repeat suppression, last-hit input, the first 30 ticks of keyboard and pointer protection, Continue selection, upgrade shortfall, full equipment and Workshop focus. Manually check entering initials and immediately pressing Space before selecting Continue. Check Space also resumes from pause without firing.

## Pass 30 flight and mobile interface

Ship smoke checks portrait rotation, steering, a second finger on the bomb caption, pause, resume and upright restoration. Also tap the actual Rotate game button in a portrait browser, check natural landscape and verify both orientations on hardware. Inspect a simultaneous boss warning and upgrade, one remaining hull segment, a seven-digit score and the checkpoint wallet after spending.

## Pass 29 painted equipment

Ship smoke exercises all twelve flight kit cells in live rendering, checks combat state and removes the atlas for fallback coverage. Compare Pulse through Siege, the missile and the Orb pulse at 1280 × 720 and 800 × 450. Check the repair cross, trailing Orb, depleted bomb slots and both lance emitters. Check the opening with the extra sheet on a cold connection.

## Pass 28 startup and progress

Run the seven release suites plus `node tools/startup-smoke.js` with Playwright, Chrome and URL set to the local package. The extra check uses disposable profiles. It covers missing and stalled opening art, damaged records with and without a backup, invalid tiers, blocked storage and practice runs. Check a cold launch on 4 Mbps with 80 ms latency and 12 Mbps with 45 ms latency. Press Enter promptly and check for the painted hangar and Foundry. Verify the 800 × 450 lance panel with a full loadout.

## Pass 27 side scenery

World smoke checks five sector fixtures, penetration, burst count, rewards, missing art and recycling. Check swinging grabs in waves 1 and 6, then breathing nests in 11, 16 and 21. Verify a bomb leaves empty shells and normal flower rewards.

## Pass 26 visual checks

Check round pad proportions, painted shots and missing-sheet fallback in campaign play. Watch a full flower attack for drifting roots or doubled outlines. Wave 18 should give one PASS EITHER SIDE cue and show tissue at every solid edge. Run campaign, world and ecosystem smoke tests together for coverage.

## Pass 25 Exchange

Check a fresh balance of 95 cores. Pods should be five short, Orb should show Buy 85, and previewing either must preserve the bank. With engine 3, primary 1, shield 1 and pods installed, check 6/12, FULL 3/3 and Mk II available for 150. Check receipts, resale, spare ships and that all twelve permanent tiers cost 1,630 in total.

Repeat the Pass 22 seed protocol on 0602017 and the packaged game. Of 91 competent fresh pilots reaching the Exchange, 89 → 64 could afford pods and 3 → 91 could afford the Orb. Campaign completions were 0 → 0 of 100 novice, 30 → 35 of 100 competent and 40 → 40 of 40 expert. For seeds 1–40 with competent steering, pods-first pilots already owning engine 1, primary 1, shield 1 and pods finished 32 → 35 runs. Fresh pilots prioritising support, primary, defence, ordnance and side weapon in order reached wave 10 in 24 → 30 runs but finished 2 → 1. The scripted plan waits for its next purchase. Test actual purchase choices with humans.

## Pass 24 audio mix

Compare at fixed playback volume in Chrome. Render a 48-tick charge and 36-tick burst alone, then repeat over rapid main fire and a short 12-tick burst. Check the gun level recovers after firing, pause and mute. At default settings the isolated mono 24 kHz offline render measured charge RMS −38.2 to −34.3 dBFS and full burst −28.3 to −22.2 dBFS versus 3fa5405. Check each spoken name over music and impacts, with sound at zero, and with external mute. Confirm the backing level returns after each name and after cancellation. Check small speakers on a real phone separately.

## Enemy audio

Check waves 5, 10, 15, 20 and 25 for one spoken name per warning. Compare the spider ratchet with a spitter gulp. Check dense formations, pause during speech, sound mute, music-only mute, external mute and a blocked contact.wav request. Existing plasma and siren cues should survive a missing file.

## Industrial machinery

World smoke checks shot pass-through, one hit per passing shot, lance and bomb damage, the missing damage atlas, fixture recycling and the six-core ceiling in each industrial sector. Check waves 1 and 6 visually for slowing, sparks, broken blades and grounded ram wrecks.

## Pass 23 boss comparison

Campaign smoke covers threshold overrun, shots, rockets, bombs, lances, mount damage, pause, each signature attack and reopening. Check the countdown and deflection feedback during normal and reduced effects play.

Repeat the Pass 22 protocol on 78526d9 and Pass 23. The first Exchange changed from 33 to 20 novice, 94 to 91 competent and 40 to 40 expert runs. Wins changed from 0 to 0, 40 to 30 and 40 to 40 respectively. Median combat seconds for competent victories by boss in campaign order were 7.8 → 9.4, 9.0 → 11.5, 10.2 → 12.2, 10.3 → 11.3 and 8.2 → 10.0. These include shield time and exclude entrance and destruction. Different runs survive to later bosses. Test whether new players understand when to dodge and when damage resumes.

## Pass 22 opening comparison

Use the supplied Opus playability archive's harness/simcore.js in a fresh browser context with animation frames disabled and assets ready. Run SIM.run({seed,skill,buy:'pods'}) without alt.js on 1960c60 and the changed build. Seeds 1–100 for novice and competent, 1–40 for expert. No Continue or doubled rewards. Count the first boss via bosses.length, the Exchange via shops.length and completion via end === 'complete'.

| Bot | First boss | First Exchange | Campaign wins | Median sector 1 cores including deaths |
| --- | --- | --- | --- | --- |
| Novice (100) | 10 → 84 | 2 → 33 | 0 → 0 | 54 → 74.5 |
| Competent (100) | 87 → 100 | 66 → 94 | 12 → 40 | 107.5 → 103 |
| Expert (40) | 40 → 40 | 40 → 40 | 39 → 40 | 115 → 100.5 |

These simulated results compare builds. Verify the first boss difficulty and first purchase with human players.

## Pass 17 balance comparison

Run `node tools/balance.js example 30` against the served game with Playwright on NODE_PATH. The JSON in tools/smoke-out uses 30 seeds per policy. It records one row per reached sector. Normal damage covers a simple collector, predictive steering with no purchases, pre-equipped pods and two purchase orders. Two invulnerable controls isolate income and affordability across all 25 waves. Only compare completion rates under normal damage. Ticks count active combat, excluding descent and death. No Continue, sale, retained currency or Double Cores. Check natural difficulty and whether new equipment feels rewarding in human play separately.

## Foundry wall spiders

World smoke checks the first climb, clearance, pause and missing artwork, fixed aim, shot count, withdrawal, rocket targeting, debris, reward, boss suppression and a shorter climb with close-range suppression. Check waves 1–3 for no spiders and slower ground spawns. Watch the left edge of wave 4 and check that the turret turns and glows before firing. Compare both industrial sectors with reduced effects enabled. Fans, lamps and rams should stop cycling while attacks remain visible.

## Early progression and combat

Ship smoke checks milestone crossings, early rewards, boss limits and bomb availability. Compare B / X with tap during five incoming shots within 150 units. Check a 20-second reminder cooldown, priority over core notices and paused clocks. World smoke checks flower damage and rewards. On Wave 18 inspect the two illuminated routes and the exposed painted rib tips.

## HD startup and Exchange

Check the timed DOS text and studio wordmark with Enter and tap. In the Exchange, compare both ships, confirm the banked total, price and shortfall, and check the receipt after a purchase and a sale. Ship smoke verifies an 80-core purchase from 125, the 155-core shortfall for the next tier, and a 40-core refund. Check the equipment grid and sector return on a phone.

## Brood Mother and wall spacing

Campaign smoke checks the painted crest against the warning strip and both intact chamber crops. Inspect Wave 25 with `?wave=24`. Watch the chambers swell before firing and check that split rims mark disabled chambers. World smoke runs the two wall spawners for 1,800 ticks on each of the 16 ordinary waves from 6 to 24, checking clearance and minimum spawn counts. It also blocks both sides and checks retries in each spawn order. During normal play check whether changing which side fires first affects difficulty.

## Flight depth

World smoke checks the foreground sheet, reusable shadow mask, paused scenes in all five worlds, reduced movement and missing edge artwork. In motion, check that scenery at the sides passes the floor without obscuring sentries, route arrows or lattice nodes. Reduced effects should remove differential scrolling, sway and light pulses. Compare the fighter and boss shadows against both pale ribs and dark metal.

## Boss destruction and salvage

Campaign smoke checks the three failure waves, immediate kill credit, pause, delayed scatter and automatic recovery with a moving fighter. Inspect all five bosses during the first 40 simulation ticks after detonation. The score strip appears at tick 40, three upgrades and six cores fan out from tick 60 and home in from tick 88. The sector ends at tick 200. Check that reduced effects removes the brief tinted flash.

## Painted arrivals and Megabomb

Campaign smoke checks each entrance against its existing attack clock, renders without the arrival atlas and checks that reduced effects suppresses the Megabomb echo. Inspect the doors, landing pad, petals, tendons and ribs during descent. Check that the expanding blast leaves the fighter visible and the studio logo remains legible in the hangar footer.

## Campaign ending

Campaign smoke compares replay and normal flankers, volleys and gap safety for all five bosses. On replay check both flankers charge together, killing one cancels its fire, the second volley is closer and neither shoots on exit. Check the wave 18 island routes and wave 19 crossfire with a human pilot.

Campaign smoke checks final banking, the four scenes with and without artwork, the parked pose, natural completion, initials, skip input and replay. From Wave 25, watch the Heart rupture, the fighter bank across the horizon and the colony appear. Check the shell separates against a continuous starfield and the landing gear extends, compresses and settles on the deck. Check the captions on a phone and listen for the blast, flight and arrival cues. Repeat with reduced effects and mute enabled. A single tap or Enter should skip to results without starting a new run.

## Combat clarity on the HD branch

During boss fights check the fixed strip for name, percentage and attack instruction. Trigger an upgrade during a warning and check that both lines fit at 844 × 390. The Warden lane must match the unmarked lane. The Brood Mother gap takes priority over the sac objective until the volley fires. Confirm that hits on separate targets stay separate, and that defeat shows the dim world without guidance or combat numbers. Campaign smoke covers warning thresholds, priority, damage grouping and defeat. Ship smoke covers touch controls.

## Stability regressions

- During play, pause and press R or tap Reduce flashes and shake. Resume and fire a bomb. Confirm that the ring and enemy reactions remain, with no playfield tint or camera movement. Reload and confirm the setting persists. With reduction off, check that bomb and hit overlays share a 25% opacity ceiling. Ordinary pickups should never flash the field.
- World smoke checks the centre of a painted Lurker moving in 0.1-unit increments. Check motion on a high-refresh display separately. The simulation still advances at 60 ticks per second.

- Ship smoke emulates an 844×390 touch screen. Keep steering with one finger through five bomb activations, including cancellation. Check pause, resume and the confirmed exit during travel. Repeat on a real landscape phone for reach and comfort.

- In world-smoke, test wave 18 island contact on one hull point with three lives and with one. Check that the island clears, exactly one life is lost and the clock advances in play or Fleet Lost.
- In campaign-smoke, check repeated page hides during pause, sector rewards, Fleet Lost, Continue, quit and reloading. Also try switching tabs midway through a sector. On return, the checkpoint bonus must still include all cores from that sector. Reload preserves the best score and earned currency without resuming the run.

## Run the dev build
```
cd spore-wars
python3 -m http.server 8000
# open http://localhost:8000/index.html
```
Do **not** open `index.html` by double-clicking: `file://` blocks the music fetch (images still load). The same applies to `dist/index.html`, whose illustrations and music are separate files: serve `dist/` over http (`node tools/serve.js` then `http://localhost:8000/dist/index.html`).

## Query-string shortcuts (dev and dist)
| Param | Effect |
|---|---|
| `?god=1` | player never takes damage |
| `?wave=N` | start at wave N (level counter = N). Bosses trigger when `(level+1)%5===0`, so `?wave=4`, `?wave=9`, `?wave=14` give an immediate boss |
| `?god=1&wave=4` | both — the standard boss-testing URL |
Mute and volume persist in `localStorage['640k.sporewars.audio.v1']`; save data in `localStorage['640k.sporewars.v3']`. When deliberately resetting a test profile, clear the primary record and its .backup and .damaged siblings. Positive wave starts, god mode and the pod trial read the normal loadout but cannot persist progression or scores. Existing v3 records without `rockets` migrate to Mk I pods; a fresh save starts without them.

## Rewarded ads

Run `node tools/ads-smoke.js`. It covers the SDK-free itch/dev stub, CrazyGames v3 initialization, the two allowed reward kinds, finished versus failed ads, SDK `muteAudio` changes, ad-time mute restoration and deduplicated gameplay start/stop calls.

On an ordinary hosted build (SDK environment `disabled` or script blocked), lose the fleet and use both Enter on `CONTINUE [C] / FREE` and the C shortcut; Continue must happen immediately and only once. Complete a sector with cores, select `DOUBLE CORES / FREE` by keyboard and touch, and verify exactly the displayed checkpoint amount is added once, persists after refresh and cannot be claimed again on that results screen. Zero-core checkpoints must show a disabled explanation.

Build with `node tools/build.js --crazygames` for the CrazyGames SDK preview. In that preview, verify the game freezes and all audio mutes only after `adStarted`. A completed video grants the selected reward; `unfilled`, adblock, cooldown and Basic Launch errors show `AD UNAVAILABLE` and grant nothing. Audio and input recover after both finish and error. SDK-requested `muteAudio` must override the in-game sound/music switches. Confirm gameplay start on Launch, Continue, resume and next-sector arrival; gameplay stop on user pause, results, game over and menus; focus changes must not emit extra gameplay events.

## Local high scores

General smoke opens High Scores from Launch with Up and Enter, then checks Escape restores Launch. On touch, tap High Scores and Close Scores. Check the painted title, hangar and text fallback with deferred art disabled.

Run `node tools/highscore-smoke.js`. It covers migration from `save.best`, sanitization, top-10 ordering/capping, direct letter entry, same-run updates after Continue, persistence and the keyboard/touch/title/game-over wiring.

With an existing v3 save and no `640k.sporewars.scores.v1`, refresh and confirm the old best appears once as `---` while `save.best` is unchanged. Beat that score and lose the fleet: menu controls must be blocked by the initials modal. Type three letters or use arrow keys, then Enter; repeat with touch arrows and SAVE. The new row must lead both title and Fleet Lost tables after refresh. Continue that run, exceed the submitted score and lose again: the same initials row must update rather than duplicate or prompt again. Fill more than ten qualifying runs and confirm only the best ten remain. Also verify a campaign victory and an explicit mid-run Main Menu preserve a qualifying score through the same modal.

## Manual smoke test (do this before every commit that touches gameplay)
1. Boot screen shows DOS text, then "Press Enter or tap to continue" (not stuck on "Loading graphics…").
2. Title: LAUNCH / WORKSHOP / SOUND buttons work by keyboard (Enter, Q, M) and by click/tap. Up/down moves the highlight; Enter on SOUND toggles mute and stays on the menu. Footer text stays inside the playfield.
2b. Esc: Workshop to title; Fleet Lost to title (touch: tap the 'main menu' line). In play, Esc pauses (bombs blocked, scene frozen); Esc/P/Space or Resume resumes; Up/Down selects Resume or Main menu; Enter activates the selection. Main menu opens exit confirmation with Keep playing selected. Esc from confirmation resumes. Only selecting Return to main menu and confirming ends the run and banks cores exactly once. Held keys and double taps must not accidentally exit.
2c. Title: hover highlights the matching button; clicking its visible rectangle activates it. Clicking the hangar or gaps does not launch. Hide menu_hangar.webp to verify the procedural title and buttons still work.
2e. HUD: verify score/best, ships, wave/boss, KILL STREAK / SCORE multiplier with next-tier kill count, all gun levels, shields and bomb counts. Check SOUND and BOMB by keyboard and touch; labels must fit their panels.
2d. Movement hint stays at the bottom edge; incoming boss notice stays at the top. Pause/game-over panels leave the scene visible. Clicking BOMB while paused spends nothing; it works after resuming.
3. Play: arrows/WASD move, auto-fire on, ship banks when moving sideways, no console errors.
4. First kill drops a `W`; pickup shows flash + slow-mo + banner.
4b. Check PULSE/TWIN/TRIPLE/SPREAD/STORM: each has a distinct white/cyan bolt shape and 1/2/3/5/6 visible mounts. Enemy fire stays visually separate. Upgrades show the level; a spare W at STORM before Battleship victory gives +100 score. Collect the victory W at STORM for SIEGE. Further W pickups give +100 score. Losing a ship reduces the visible gun level as before.
4c. Use ?god=1&wave=5 to inspect lurkers: shaded carapace, moving tendrils and a firing organ brightening during the 25 ticks before firing. Pause freezes animation. Block lurker_body.webp to verify the original procedural fallback. With god mode off, check the visible tips match their dangerous reach.
4d. Use ?god=1&wave=8 for crawlers: head faces travel direction, hooked legs animate and amber organ brightens during a lunge. Block crawler_body.webp to verify its procedural fallback. Collision and lunge behaviour should feel unchanged.
4e. World scenery: normal start = Orbital Foundry; ?god=1&wave=5 = Infected Salvage; ?god=1&wave=10 = Spore Wilds. Clear bosses 5 and 10: the next wave blends into its environment over 2.5 s and briefly names the stage at the upper edge. Pause during the blend: scenery and fade freeze. Continue retains the world; a fresh normal run returns to Foundry. Waves after 15 remain organic. Block each world_*.webp to inspect its procedural fallback. Watch a full scrolling repeat for gaps or seams; scenery is decorative and must not change collisions or obscure enemy fire.
4f. With Rocket Pods fitted, the side pods unfold and alternate small homing rockets every three seconds. Verify each pod rocket destroys the air enemy, ground fixture, boss part/hull or open Lattice node it hits except for boss hulls, which take up to 10% of maximum HP; also verify expired/dead targets, no-target idle, at most two active, pause freezing and cleanup after ship loss/Continue/new run/menu. Primary gun tier does not control the pods; Seeker Orb missiles remain one-damage support fire.
5. `X` fires megabomb (screen flash, ring, bullets cleared). BOMB panel tap works on touch. New runs start at 1 / 6; pickups fill to 6 / 6, never seven, and say BOMB FULL at capacity. Firing spends one; pause blocks spending. Ordinary eligible kills have a 4% bomb chance and the 22nd eligible roll without one must force a bomb; guaranteed weapon drops do not count toward the drought. Core/shield/repair/Orb probabilities remain unchanged.
6. `?wave=4`: warning banner + siren, Battleship enters, health bar, turrets die individually (+150), phase 2 at 50%, death sequence, drops W/S/B + cores, a Level complete screen follows the reward sweep; Up/Down selects Workshop or Next level; Enter activates the highlighted option. Q/tap opens Workshop, Q/Esc or selecting Back returns to completion. Reopening the shop must not bank cores again; spending followed by Continue/death must add only new earnings. Starting gun/shield purchases remain for future runs; engine applies immediately.
6b. Battleship art: three gun mounts aim towards the player and brighten before firing; destroyed mounts become scorched sockets. Below half health, the central reactor heats up. Check gun positions against incoming player shots and emitted plasma. Block battleship_hull.webp for the original sprite, then boss_battleship.png for the procedural hull.
6c. Use ?god=1&wave=9 for the infected Mech. Its legs walk during movement and brace during the aim lock; the two muzzle cues align with the existing yellow aim lines and shot origins. Check recoil when it fires, phase-two heat and pause freezing the pose. Block mech_body.webp to restore the original normal/fire sprites, then block both boss_mech.png and boss_mech_fire.png to check the procedural fallback. Legs are decorative; collision behaviour is unchanged.
6d. Use ?god=1&wave=24 for the organic Mothership. Warning/health bar say BROOD MOTHER; instructions say DESTROY SPORE SACS then SPORE SACS RUPTURED; victory says BROOD MOTHER DEFEATED. Check that shots can reach both spore chambers, each opens before launching a scout, and each becomes a split shell when destroyed. Both destroyed bays must stop escort launches. Spine charge must accompany the existing 45-tick volley warning and two-lane safe gap. Pause freezes the animation. Block mothership_body.webp for the original sprite, then boss_mothership.png for its procedural fallback.
7. Game over → Enter restarts in under 2 s; `[C]` continue works once. Core pickups say `+1 CORE`, `+2 CORES`, `+5 CORES` or `+10 CORES` at the visible collection point; HUD adds the full value. Game over shows the saved run total and available balance; Workshop explains permanent upgrades and when cores are saved. Confirm Continue adds only newly collected cores to the balance on another death.
8. Mute toggles and persists across reload. Music starts on Launch, stops on pause/game over/menu, and restarts on resume/retry/Continue. Hide the tab: audio stops; return to active play: music resumes. Refresh during music: boot/menu stay silent. Test with the music fetch delayed or blocked: pausing before decode completes must not restart music; synth fallback must also stop.
8b. Open two updated game tabs at the same origin. Starting/focusing the second must silence the first, which must remain silent on later frames. Refocus or click the first to transfer audio back. Blur, hide, refresh and close must stop all audio from that copy. Repeat with BroadcastChannel unavailable to check storage events. Saved mute preference must remain unchanged.
9. Resize the window. Check full 16:9 fit, centre and edge taps, clean type and world scroll across 720p, 1080p, 1440p and 4K. Simulate sustained slow frames and confirm the display drops one step without moving the player. Check the coarse-pointer 1080p cap on a high-density phone.
10. Branding: the boot screen prints the `C:\>640K GAMES_` banner before the (c) line, the title shows the same wordmark top-left, and the HUD bottom-right shows the square icon. Block assets/logo_prompt.png and logo_icon.png: all three fall back to text and the game still boots.

## Browser/device matrix
- Desktop: Chrome, Safari, Firefox (music is AAC; Firefox uses OS decoder — verify).
- iPhone (owner has an iPhone 13, Safari): touch drag, panel taps, audio starts only after first tap (iOS rule).
- High-refresh display (120/144 Hz): game speed must match a 60 Hz display (fixed timestep). Quick check: time 10 waves on each.

## Automated smoke test
```
node tools/smoke.js
```
Needs Node 22+ and a Chrome/Edge install (no npm packages), with the dev build served on port 8000. It drives headless Chrome over the DevTools protocol through boot → title → menu arrows → mute → play → pause → resume → quit via the confirmation → Workshop → Esc, then dies at `?wave=4` and returns to the title. Screenshots land in `tools/smoke-out/` (gitignored); exit code 1 on any page error, rAF starvation, or if the ship never dies. `URL=http://localhost:8000/dist/index.html node tools/smoke.js` tests the release build. Run it before every gameplay commit; look at the screenshots, not just the exit code.

The browser suites use native WebSocket CDP by default. If Playwright is already discoverable through `NODE_PATH`, `tools/cdp-socket.js` automatically uses its pipe transport instead; this avoids a known Node/Chrome combination that opens CDP but never answers commands, without adding a project dependency.

## Release checklist
1. `node tools/build.js` (or `python3 tools/build.py` — same output) → `dist/index.html`, `dist/assets/` and `dist/CREDITS.txt`.
2. `node tools/release-audit.js` enforces the 8 MB initial-download target, exact credit coverage for every file in `assets/`, the complete runtime AI-asset disclosure, packaged credits and deferred-asset parity.
3. Serve the repository over HTTP, set `URL=http://127.0.0.1:8000/dist/index.html`, then run `node tools/smoke.js`, `node tools/campaign-smoke.js`, `node tools/world-smoke.js`, `node tools/ecosystem-smoke.js`, and `node tools/ship-smoke.js`. Also run the browser-independent `node tools/ads-smoke.js` and `node tools/highscore-smoke.js`.
4. Inspect the fresh screenshots in `tools/smoke-out/`, especially title, Fleet Lost, victory, Workshop, narrow layouts and the new high-score modal/table. Zip the contents of `dist/` with `index.html` at the archive root.
5. Commit with a version tag.

## Menu navigation consistency
Check Up/Down and W/S wrapping plus Enter selection on title, pause, exit confirmation, level complete, Workshop (including Back), and game over. Game over defaults to Retry and omits Continue once used. Confirm menu arrows do not move the ship after resuming; touch activates the corresponding visible rows.

## Salvage Exchange
Check the illustrated merchant and seven square equipment tiles at zero funds, affordable funds and maximum tiers. The grid is four columns: Primary/Shield/Engine/Rocket Pods on row one and Seeker Orb/Side Laser/Spare Ship on row two. Each tile must show enlarged product art, its next price or sale value and a focused plus Fitted/Not fitted/Max/Locked state without colour alone. Unfitted art is visibly shaded; there is no Need label. Arrow movement is spatial; Down moves into row two when present and otherwise to Back/Menu, and Up restores the last tile. Pointer/touch must use the visible tile bounds; gaps and the merchant do nothing. Block `trader_shop.webp` to verify the procedural fallback.

The seventh tile is Spare Ship. It is checkpoint-only, shows the number of spare lives, sells one for 75 cores and refuses to sell the final ship. Every purchased equipment tier can be sold down independently for half the price paid for that tier; level-zero starter hardware cannot be sold. Enter/Buy and X/Sell plus both touch buttons must change exactly one tier or life, credit/debit the shown amount, persist equipment changes and hold a visible Installed/Sold confirmation until selection changes. Selling Orb, Rocket Pods or Side Laser removes its live system safely; primary/shield sales affect the next launch. Watch the salesman for obvious breathing, periodic blinks, earring swing and claw taps in both painted and fallback views.

The lower panel must show a larger whole ship with only the candidate slot overridden. It reads Your ship from the title and Next launch from a checkpoint, since primary/shield purchases do not alter the active run. Check primary, shield, engine, rocket, side-laser and Orb candidates while other saved modules remain visible. After purchase, the panel and button must hold on Installed at the tier just bought until selection changes; a second Enter must not buy an unseen next tier. Preview rendering must not change save/current weapon/shields/rocket or laser timers/pod side. Verify affordability, purchase, duplicate/max handling and persistence plus Back/Menu, `player_hull.png` fallback, 640×360 readability and a smaller landscape viewport.

## HUD clarity
Check LIVES and shield protection at zero, one and two charges. The taller bomb panel has six slots in two rows: only available bombs are lit, including zero and full capacity. Tap its lower row to fire; paused taps must spend nothing. Pause defaults to Resume; Enter resumes, Down selects Main menu, Enter opens confirmation, and Esc resumes without exiting. Title illustration credit stays small and third-party attribution remains visible.

## Hull health
Check three hull segments on launch. A shield hit spends only a shield. Unshielded hits reduce hull 3 → 2 → 1; another loses one life and restores hull for the replacement ship. Only ship loss drops weapon level/resets rockets. Repeated collisions during 40-tick protection and god mode do not damage hull. Final death shows empty hull; Continue/new run restores it. Checkpoints and Workshop visits preserve damage. Confirm core banking remains once per earned core.

## Scalable text and overlays
Inspect boot, title, HUD, floating scores, boss labels, pause/confirmation, game over, sector complete and Workshop. Check uppercase/lowercase, punctuation, score alignment, long instructions and quiet credits; the DOS prompt keeps its terminal face and flight labels use the hangar type. Verify selected rows match arrows/Enter/touch and all prior click rectangles. Check desktop and landscape phone readability, full and empty hull/shields, maximum score width and illustration fallbacks.

## Victory presentation
Defeat each boss: LEVEL COMPLETE appears during the existing 200-tick salvage sweep. Pause freezes the announcement; completion fades in over 30 ticks and the banked-core display counts up over 60. Early Enter/tap/Q finishes the tally only, then a second deliberate input can choose Workshop/Next level. Returning from Workshop shows the completed tally without banking again. Check zero/new cores, keyboard and touch, and no automatic next-level launch.

Smoke driver: waits for the actual boot asset gate and checks play/pause/resume states. Set SMOKE_PORT to a free debugging port when running an isolated second test.

## Opening formations
Play a normal run. Waves 1–4 each have seven groups. Check 152/180/196/212 ticks with three ships and 240/240/300/300 for subsequent groups after loss. More than two air enemies hold the next group. The last group still gets 120 ticks and must clear before advancing. Verify a 28-scout clear across the first two waves, dives on wave 3 and frigates in wave 4. Check pause, Continue, fresh launch and ?wave=4. Compare actual kill counts separately from ground fixtures.

## Later-sector pacing
Play through from the first boss or use ?god=1&wave=5 / ?god=1&wave=10 to inspect formations (debug starts use the saved starting gun, not a carried run loadout). Verify four groups per non-boss wave, single lurker introductions, crawlers in wave 9, and biological enemies throughout waves 11–14. No more than two lurkers should coexist. Pause freezes group timers; Continue retains completed-group tracking; Workshop/checkpoint return waits for Next level. ?wave=9 and ?wave=14 still enter their boss warning immediately. Check that waves 1–4 and 16+ retain their previous formations and enemy stats.

## Repairs and continuous hull meter
Check full green (100%), damaged amber (67%) and critical red (33%), plus an empty bar at final death. Damage/repair animates the fill; pause freezes it. Green + / REPAIR pickups heal exactly one point; full hull never overfills or adds lives. Verify core, bomb and shield drop thresholds and guaranteed weapon drops are unchanged; repair drops occur only while damaged. Existing repair drops collected at full health show HULL FULL. Confirm repair collection during boss salvage sweep, reset on new ship/new run/Continue, and unchanged saved cores.

## Sector break and travel
Clear bosses 5/10/15: results fill most of the playfield and wait indefinitely. The first default is Upgrade / Workshop. Up/Down + Enter or touch selects Upgrade / Workshop or Proceed. Workshop Menu returns to the same completed tally with Proceed selected and never re-banks cores. Proceed launches the ship, fades to the next scenery and introduces its name before arrival; no enemies, firing, damage or bomb spending during the 180-tick sequence. Test Esc/P, Enter Resume, blur, touch pause controls and mute during travel. Verify hull, shields, weapon, bombs, lives and banked cores survive; wave 6/11/16 starts after arrival with the correct world and procedural art fallback. No held menu/touch input should move the arriving ship.

## Workshop, sector identity, enemy and audio follow-up
Check title Workshop BACK versus checkpoint MENU (returns to results, never banks again). Level 2 must reveal violet scenery immediately, remain violet throughout waves 6–10, and use the same colour treatment if world_salvage is blocked; ship/projectile colours stay unchanged. Its left/right sentries and centre bunkers add asymmetrical rooted supports, sacs and integrated organic emitters without changing gameplay. Inspect Lurker body, smooth tentacles and identical tip hit positions with and without its WebP. Wave 11 introduces the Spore Ray alongside lurkers/crawlers; check its wide membrane, banking and three warm barbs after a 36-tick locked-direction tell. Verify 4HP, base score 70, projectile/rocket/beam/bomb hits, ship collision, offscreen removal, drops, pause and painted-core fallback. Compare Brood Mother warning and spawned escort sounds: no FM notes, no clipping or stuck sound, cached replay, mute/blur still silence output.

## High-tier weapons and damage verification
Inject actual enemy shots through update: two shield charges must be spent before hull falls 3→2→1, then one life is lost and a replacement starts full. A second shot during invulnerability must do no damage. Read SHIELD DOWN / HULL DAMAGED 67% / HULL CRITICAL 33% on desktop and phone. Every successful player bullet or rocket must show a brief `-1`, `-2` or `-3` at its actual impact point on normal enemies, ground units, boss hulls/turrets and open Lattice nodes; misses and beams must not flood damage text. Verify 720 fixed ticks emit 60/132/216/225/240 main projectiles for PULSE/TWIN/TRIPLE/SPREAD/STORM respectively; five/six mounts remain visible and outer spread is narrower. Pause, pickups and support rockets remain functional.

## Terrain sentries
Verify mechanical, infected and biological sentries across sectors. Check single, twin and bunker fire, fixed aim during charge and suppression within 90 units or below the firing band. Flying over the body is safe. Shots consume shields or hull. Kills award 40 base points and can drop cores. Sentries do not delay the next aerial wave. Check pause, Continue, new run, quit, checkpoint reset, mobile and fallback rendering.

## Compact adaptive music
Verify AAC decode/loop, a single looping source across worlds, and audible clear/darker/deeper mixes on waves 1/6/11. New run returns to the opening mix; Continue retains current world. Pause/menu/Workshop mute both dry and echo paths; mute persists; blur/hidden/other-tab ownership silence all output. Refresh must return to silent boot/menu. Delayed decode while paused must not make music audible. Listen across the 130.286-second boundary for a gap/click and compare compressed quality on phone speakers/headphones. Block the new file to verify existing procedural fallback. No fly.m4a request or old recording in the release folder.

## Separate music/effects and ground variety
Test all four sound/music combinations, refresh persistence, legacy muted-save migration, title Up/Down wrapping through four choices, Enter, M/N, and HUD touch rows during play/pause/travel. Effects off must retain the recorded melody and fallback drums; music off must retain explosions and silence all fallback voices. Recheck blur/tab ownership and delayed decode while music is off.
Ground units arrive every six seconds after a four-second initial delay, cap at three and alternate sides. Check single/twin emitters in each world, paired barrels/sacs with fallback art, one/two shots, 240/300-tick firing cadence, 45-tick aim warning, point-blank suppression, boss clearing and lifecycle resets. Prior two-unit/nine-second expectations are superseded.

## Foundry extension, centre bunkers and volume preview
Use the Opening formations check above for waves 1–4. Test debug boss skip, Continue group position and pause. Ground starts at wave 1 after 240 ticks. Intervals shorten from 150 to 90 ticks and the cap increases from 6 to 9 within each level. Every third spawn is centred with a recessed appearance across the three art variants. Verify world anchoring, charge/aim, safe body flyover, gun/rocket/bomb destruction, fallback art and boss suppression.
Title audio: test percentages 0/50/100, mute separately, Left/Right/Enter/V, tap minus/level/plus/TEST, all four mute combinations and persisted volumes on refresh. Preview stops after five seconds, on Workshop/Launch, blur/hidden/ownership loss; reload stays silent. Delay music decode beyond preview expiry and block samples for fallback. Confirm actual hit and burst WAV buffers play through effects gain, and changing music volume leaves them unchanged. Listen to new samples on phone and headphones at busy combat levels.

## Salvage, wrecks and rocket presentation
Verify 45% core rolls on ordinary eligible air kills; 4% bombs with a 22-roll drought ceiling, 6%/2% shields and 4% conditional repairs; guaranteed W still takes precedence. Ground gun/rocket/bomb kills each leave exactly one wreck and roll one 50% core, including simultaneous hits. Collect/bank new cores at death/checkpoint/quit; Continue never re-banks old earnings. Check wrecks scroll at scenery speed, remain harmless, persist during boss entrance, cap 20 and clear on lifecycle resets. Ground hit marks cap at 40 and share those anchoring/pause/reset rules. Ground density builds through each stage at 210/180/150/120 ticks with 5/5/5/6 caps and no boss spawns.
At gun level 4, inspect pod opening, ready strip, alternating recoil/flash/backblast and rocket exhaust. First launch still tick 143 with a target; damage 1,120-tick reload,max 3 live rockets unchanged. Pause freezes all cues; reset removes them. Ship silhouette redesign is owned by another chat and is out of scope.

## Five-level campaign
Check all 25 waves, five world names, HUD LEVEL x/5 and wave/boss indicator. Waves15/20 introduce Seed Matriarch/Tendril Warden; final Brood Mother is25. Debug starts4/9/14/19/24 enter each boss. Check all enemy kinds, projectile finite coordinates, targetable new bosses, phase2, bombs and support rockets. New scenery is procedural staging art; existing painted/fallback art must still work.
Defeat each boss: salvage, once-only bank, then Workshop/Proceed for levels1–4. Final boss leads to persistent campaign victory with score, banked cores, Harder replay/Main menu. Arrows/Enter and both touch rectangles work; early input only finishes tally. Victory cannot auto-start wave 26. Harder replay resets run/world/cores marker and starts atwave 1 with increased HP; normal Launch resets difficulty; Continue preserves replay difficulty. Preview fromwave24 must also replay fromwave1. Verify music across five worlds/travel, silent victory and pause safety.

Automated campaign regression: `node tools/campaign-smoke.js` (server on port 8000). Exercises all 25 roster slots, world mapping, bosses/projectiles, checkpoints, final banking, replay/menu and debug finale.

## Longer levels and ground wrecks
Each non-boss wave now has two additional formations, preserving spawn intervals and enemy introductions. Foundry wrecks show torn metal, wiring, collapsed weapons and smoke; Infected Salvage combines metal with tissue and toxic leaks; later stages leave biological splats, bubbles and differently coloured ooze. Ground rendering shares fractional scenery scrolling. Verify no drift or jump on hit/destruction, pause freezes every effect, and wreck/mark limits, rewards and lifecycle resets remain unchanged.

## Modular ship presentation
Run `node tools/ship-smoke.js` alongside `node tools/smoke.js`. It checks the equipment catalogue, gun mount/origin derivation, full-loadout candidate overrides, side-laser purchase/equip/save and v3 migration, beam rhythm/footprint/damage, rocket purchasing/cadence/origins, grid keyboard/touch navigation and representative screenshots. Inspect all six gun tiers, attached engines, shield emitters, purchased rocket magazines, Twin Ion Lances and Orb. Block `player_hull.png` for fallback. Check transparent hull edges, live/shop consistency, shields hit/depleted, pause and smaller-viewport sizing.

## Twin side lasers
With `sideLaser=0`, no emitter or beam may appear. Buy the 240-core side-weapon once and verify the saved title loadout and live checkpoint fit both show two modules at `SHIP_MOUNTS.sideWeapon`; duplicate and unaffordable buys spend nothing. An older v3 record without `sideLaser` must migrate to 0 without changing its other fields. In play, verify 150 recharge ticks, 48 ticks of visible aperture wind-up, 36 active ticks and a new active window every 234 ticks thereafter. During the active window the opaque 14-unit cores must align with the two apertures and damage every six ticks; translucent spill must not imply a wider collision area. Check aligned and just-outside air targets, ground sentries, boss parts/hull, piercing, kill rewards, hit flashes/sparks and pause/life/checkpoint resets. At both desktop and narrow landscape sizes, the beams must remain readable without hiding enemy silhouettes or clipping installed emitters at playfield edges.
Ship smoke exercises L at ticks 79, 80, 118, 119, 158, 159, 197 and 198. Check for two, three or five pulses on early release and six at full power. Check the percent, countdown, keyboard repeat, tap during steering, ownership, pause and sector protection. Listen for a rising sweep and stereo crack, beam sustain and tail. Try interrupting wind-up, muting, changing sound volume, pausing and resuming.

The focused smoke capture names are `side-laser-windup`, `side-laser-active` and `side-laser-active-small`.

## Living-world encounters and first split route

Run `node tools/world-smoke.js` with the dev build served on port 8000. It asserts the four-cell painted wall-fauna sheet and fallback, cached decoration, the three-fauna cap, spore-organ tell/aim/fire cadence, snap-bloom tell/active damage, pause freezing, life/Continue/menu cleanup, terrain contact, route telegraph, mature-ship clearance, lane relocation and clean rejoin. Inspect `phase3-salvage-fauna`, `phase3-salvage-fauna-fallback`, `phase3-wilds-fauna`, `phase3-labyrinth-split`, `phase3-labyrinth-split-small` and `phase3-brood-fauna` in `tools/smoke-out/`.

Play Infected Salvage and worlds 3–5 long enough to see a dense fauna pocket, a sparse edge and a quiet/open stretch. Decorative stems/sacs must remain embedded below projectiles. Active edge enemies must use the authored violet Spitter and toothed Snap Bloom art, mirror cleanly at both walls, breathe subtly and switch to their recognisable open state before danger. Spore organs lock aim at 48 ticks and eject one slow warm globule from the visible mouth; snap blooms open for 26 ticks before their 28-tick reach. Block `wall_fauna.png` to check the procedural fallback. Check no active fauna appears in Foundry or attacks during boss/checkpoint suppression.

In Living Labyrinth wave 18, wait four seconds for the paired `SPLIT` chevrons before the central island. With the widest saved fit (side lasers installed), traverse both lanes without touching the solid stepped boundary: each lane is 168 units against the 136-unit ship-plus-margin requirement. Contact should push the ship outside the matching visible rectangle and apply one normal protected hit. Snap blooms must remain folded while the island is active. Ground fixtures and drops inside the structure must move to the nearest lane; airborne enemies, bullets, primary shots, rockets and beams overfly it and remain reachable without purchased equipment. Follow the whole structure through its fully open rejoin. Pause during tells and during the split, then verify world position, organisms and timers are unchanged. Lose a life, Continue, finish a sector and return to menu to verify organisms, seeds and terrain are cleared.

## Phase 4 creature ecosystem and Brood Lattice

Run `node tools/ecosystem-smoke.js` with Playwright available on `NODE_PATH` and the dev build served on port 8000. It asserts the six-family tables and first introductions, Ray/Rammer/Hunter movement and attacks, hunter visible/harmful tip parity, hit radii, the irregular lattice layout, 180-tick schedule, travelling pulse, tell/open windows, background-node immunity, main/rocket/side-laser/bomb damage, exactly-once score/core rewards, pause/lifecycle cleanup and the mature route-clearance regression.

Inspect `phase4-six-family-lineup`, `phase4-refined-split`, `phase4-lattice-foreshadow`, `phase4-lattice-tell`, `phase4-lattice-open`, `phase4-lattice-salvage` and the `-small` salvage capture in `tools/smoke-out/`. At roughly 40 logic pixels, the Rammer must read broad, the Hunter core-small/limb-long, the Ray wide, the Seeder bulbous, the Needle thin and the Colony clustered. Enemy shots stay warm rather than player cyan. The Lattice must look like one irregular connected organism rather than a bead grid; only the pushed-forward ivory/amber-rimmed node is targetable. Verify three core pickups appear after the third split shell and ordinary flight lanes remain open throughout. The silhouette study and exact generation prompt are documented in `docs/phase4-creature-design.md`.

## Siege upgrade and Seeker Orb
Campaign smoke checks Brood Mother gap reversals and the 105/120/135 tick intervals as bays fall. Ship smoke checks stacked pickups, the Battleship unlock, 15/12/9 kill recovery and engine core reach.

Run `node tools/ship-smoke.js` for six tier tables, Siege firing, Orb pickup versus purchased ownership, affordability/duplicate buy, reload, 90-tick launch delay, live missile cap, missing/recovered targets, life loss/Continue and pause. Test natural Orb drops from wave 6 with no Orb; an old save still defaults missing Orb ownership to 0. Confirm existing gun states and core/bomb/repair/shield probabilities stay unchanged. Check large Siege housings and the Orb at screen edges; player collision stays central.

## Earlier side support and ground aftermath
Gun-linked missile expectations here are superseded. With `rockets=0`, no gun tier may reveal pods or launch a rocket. With Mk I equipped, even Pulse must open both pods, alternate launches from `SHIP_MOUNTS.ordnance`, fire every 180 ticks, destroy ordinary targets on impact and cap at two live rockets. Verify exact remaining-health damage text, target loss/reacquisition, air/ground/boss/Lattice targets, one-damage Seeker Orb missiles, pause and lifecycle reset. Ground intervals remain 150/130/110/90 ticks with caps 6/7/8/9; wreck visuals and behavior are unchanged.

## Campaign artwork

Run node tools/campaign-smoke.js and node tools/smoke.js. Before and after drawing changes, run WAVES=6,11 node tools/perf-probe.js (PowerShell: $env:WAVES='6,11'; node tools/perf-probe.js). The probe covers painted and blocked-WebP modes; desktop timings do not establish phone performance.

- Worlds: check immediate stage identity, projectile and final-boss contrast, seams around one and two image heights, ground/wreck anchoring, paused scrolling and mobile readability. Delete the selected IMG.world_* entry and render to verify cached art cannot hide a missing-image fallback.
- Creatures: inspect Seeder, Needle and Colony at actual size, charging and during hit flashes. Check Seeder ct=44/22/0 and offscreen/bottom firing suppression. Block each body WebP to exercise its procedural branch; rendering must not mutate entities or leak canvas state.
- Bosses: use wave=14 for Matriarch and wave=19 for Warden. Inspect approach, breathing, charge, phase 2, hits and death; preserve safe-lane text exactly once. No legacy mech hit overlay or rectangular phase tint may appear. Block each body image for fallback.
- Impacts: check alpha boundaries, no tint leaking into scenery/player/UI, rapid fire, pause and performance. Mechanical hits use sparks; biological hits use puffs. Check guns, rockets and bombs, unchanged damage/rewards, and boss-to-level transitions.

See [ARCHITECTURE.md](ARCHITECTURE.md#campaign-artwork) for asset mappings and rendering contracts.

## Organic animation and aftermath
Run `tools/world-smoke.js`, `tools/campaign-smoke.js` and `tools/smoke.js`. Inspect `organic-art-salvage`, `organic-art-fallback` and `organic-art-small` captures. Verify wall poses ease open and recover, breathing/sway and recoil freeze on pause, and the scenery/organisms/wrecks scroll together without whole-pixel judder. Painted projectiles must keep their luminous heads over the original collision centres; the snap barb ends at the existing reach. Block `ground_wrecks.webp`, `spore_globule.png` and `snap_barb.png` independently for fallbacks. No attack clock, damage, collision, reward or side-laser behaviour changes.
