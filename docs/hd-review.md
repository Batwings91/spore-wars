# Spore Wars | HD development review · 24 December 2026

Baseline `7db9069` on master. Review branch `codex/hd-foundation`. This is a playable HD candidate for private review. Public release remains with the owner.

## What I would change first

1. **Make the first minute sell the game.** The ship in the hangar promises more than the old 79×100 hull in flight. The starter gun was easy to lose against the floor. Two scout-only waves consumed over a minute even with quick clears. The first weapon reward looked like an orange explosion, with points obscuring the W. This pass addresses each issue. Keep auto-fire, the opening guaranteed weapon and the first two scout waves. In a scripted tracking run the second wave started at about 26 s and the third at 52 s. The pilot reached Triple, lost two ships and had 13 cores by a minute. That is one input trace, not evidence of average player skill. Check how often new players recognise the W, dodge the first bunker and afford the 20-core engine.
2. **Make threats readable when crowded.** The worlds and trader carry the art direction. The starter enemy sprites, rocket silhouettes and explosion strips show their age next to them. Shots now stay above blasts and pickups. The compact HUD still demands reading at the edges. Reduce stacked bonus messages around the final boss and test danger colours with real players. Keep the high-contrast white/cyan player fire. The weapon, shield and bomb capsules now have colour and letter cues.
3. **Test the value of upgrades across several real runs.** Pulse through Siege change shape, spread, damage and rate. Twin and Triple have high immediate value. Storm can miss small targets. Siege rewards lining up. Lances visibly cost lateral room. Rocket Pods at 90 cores can end a boss encounter on contact with the hull, which competes strongly with a 240-core lance or 120-core Orb. Record boss survival times by loadout before considering a balance change. Pod damage, one-damage Orb, laser wall rules, shields, bomb cap, chain thresholds, rewards, prices and purchase persistence stay intact.
4. **Preserve the merchant and improve decisions.** The shared preview is a strength. Text previously escaped the detail panel and long status labels crossed tile borders. This pass wraps descriptions, enlarges the ship and brightens the parts. Future work should show which part changed in a busy loadout. Verify spare-ship sales at a real checkpoint. The high-score initials, one Continue, banked cores and harder replay provide useful reasons to replay. The second run still repeats the same encounters with more health.
5. **Hold publication for listening, hardware and portal checks.** The boot sequence has character, but the old prompt appeared over three seconds after input became available and claimed any key worked. Enter and tap are now shown when ready. Sound and music have separate controls, tab ownership and fallback paths. A single track with changing mix may become repetitive. Listen through a loop and a boss with headphones and phone speakers, including tab changes and Safari AAC support. No listening verdict or audio change in this pass.

## Campaign review

| Sector | What works | Next test or art priority |
| --- | --- | --- |
| Orbital Foundry | Dark steel lanes and the Battleship's individually targetable turrets teach aiming. | Seven groups per wave. Scout pairs now arrive every four seconds on waves 1–2 subject to the existing enemy cap. Watch the first aimed shot from behind a pickup. |
| Infected Salvage | The mechanical wrecks and purple growth bridge the worlds well. Lurker tentacles and lunging crawlers change routes. | Check the Snap Bloom's reach against wall contrast. Keep the Mech's aim lock legible when the player has sustained beams. |
| Spore Wilds | Seeders, skimmers and the Matriarch's aimed fan create movement across the lane. | Separate the firing organ from the orange background with stronger anticipation on the next art pass. |
| Living Labyrinth | The Warden's moving safe lane and split routes are the clearest spatial change. | The illustrated tendrils still move less than the fallback. Articulate them independently and test full-width ships through the split. |
| Brood Heart | Lattice windows, mixed families and the Brood Mother's sacs make a convincing finale. | The instructions, target and pickup messages can converge. Test phase readability with all modules equipped and when returning from Continue. |

## Rendering and asset audit

The 640×360 simulation, 60 Hz updates, bounds and save schema remain. One display transform rasterises paths and glyphs directly into the selected buffer. CSS fits the entire 16:9 rectangle even between sizes. The world texture is sampled at source resolution instead of discarding detail in an 880-wide copy. Reflection and the anchored ground and wall scroll share the same reference distance. The engine sockets, airbrake, banking response and thrust change independently of the gun origins. This is still a single illustrated hull with moving fittings. Multiple painted bank angles would improve it further.

| Source checked | Native pixels, per cell where relevant | Assessment |
| --- | --- | --- |
| Hangar and trader | 1672×941 | Good at 1080p. Detail still scales up at 4K. |
| Six world images including legacy Heart | 1024×1536 each | 1320 px wide field at 1080p, 2640 at 4K. Replace Foundry first if commissioning higher-resolution scenery. Six 880-square space layers are reserve art. |
| Hull and equipment | 316×400 new, 79×100 and 125×125 fallback | HD hull covers the 237×300 4K flight footprint. Mounts are paths. Bolts and rockets now use 3× caches. |
| Scout, bomber, frigate | 69×103, 79×121, 90×198 | Highest priority for replacement. Cruiser, destroyer and heavy cruiser are reserve sprites. |
| Lurker, crawler, skimmer, Seeder, Needle, Colony | 256×253, 1448×1086, 133×192, 176², 48×160, 180×208 | Preserve the animated limbs. Needle and skimmer have little headroom. The Rammer, Hunter, Ray details and Lattice still use Canvas artwork. |
| Sentries, bunkers, wrecks, wall poses | 128², 192², 192², 192×232 | Wall poses already need magnification at 1080p. Preserve charge timing, anchored remains and fallback paths. Spore and barb images are 96×50 and 160×42. |
| Battleship, Mech, Matriarch, Warden, Mother | 1448×1086, 1619×972, 432×257, 432×279, 1060×1484 | Strong bosses at HD. Warden and Matriarch will benefit most from segmented painted animation. |
| Plasma, pickups, blasts | 24–44×44, 80×84, 42² to 443² per frame | Retain fallback sprites and reserve bolts. Small explosions and 119² smoke still show pixel stair-steps. Studio wordmark 388×60, icon 64², UI alphabet 5×7. |

## Evidence and next session

- Headless Chrome on Windows, local HTTP. Scripted keyboard input, controlled simulation frames for matched captures, real-time play and a high-density 844×390 touch emulation. No physical phone, Safari, Firefox or portal run. The first capture set used the development game. The last set used packaged code. Boss captures use the wave shortcuts and invulnerability.
- The original performance probe could time the boot screen. It now waits for play and isolates third-party script latency. Baseline wave parameter 1 on the 1280-wide browser took 0.35 ms in render calls with paint and 0.51 ms on fallback. The HD development probe at the same viewport across five sectors gave 0.31–0.40 ms painted and 0.30–0.38 ms on fallback. These timings exclude much browser compositing work. A short 1080p test measured 272 animation callbacks and 261 simulation ticks in approximately 4.5 seconds. No sustained 4K frame-rate claim.
- Session outputs in ignored `tools/smoke-out/`. Compare `before-wave0.png` and `final-wave0.png` at 1920×1080 or open `comparison.png`. The comparison uses two same-size crops of each frame, old on left. `boss-4.png` through `boss-24.png` are sampled every fifth wave. See [submission material](store-hd.md) before choosing a package.
- Next, observe fresh players through Foundry and one sale, measure frame pacing on real hardware, then prioritise scout animation and new backdrop masters. Keep campaign and ad-model changes for owner review.

## New art record

OpenAI built-in image generation under 640K Games direction on 24 December 2026. Reference `assets/player_hull.png` from [the existing studio concept](player-hull-20260908.md). Source output `exec-34d85435-8397-4a58-beb1-064087a7da5e.png`, 1115×1411 RGBA. Trimmed transparent margin (Sharp threshold 10), resized to 316×400, WebP quality 93 with alpha quality 100. The 41,828-byte file is deferred. No new third-party pack. Include the AI disclosure and confirm commercial terms with the owner. No claim of exclusive rights over generated art. Exact prompt follows.

> Redraw this original 640K Games player hull as a high resolution hand-painted 2D arcade game sprite. One isolated fully visible spacecraft against transparent alpha, perfectly orthographic directly overhead, nose exactly up. Match reference silhouette and proportions very closely, 79 units wide x 100 tall, stubby swept delta wing tips at 83 percent height, narrow central pointed fuselage, bright amber glass cockpit at 40 percent height, two black engine bells near the back either side of tail. Keep bilateral symmetry. Luminous pale ivory titanium panels in bold chunky sections, rich blue steel shadows, striking golden yellow wing bands, inset dark vents and tiny cyan running lights. Thin dark edge outline, crisp specular edge highlights, high contrast readable when small. Premium 1990s airbrushed sci-fi arcade art. No exhaust, guns, text, letters, insignia, external glows, shadow or background. Centre with modest clear margin on every side.
