# Spore Wars | 640K Games

## Short description

Fly from a silent orbital foundry into the heart of a living colony. Salvage weapons, dodge snapping walls and fight five bosses in a retro vertical shooter.

## Store copy

The machines have started growing teeth.

Take a single Pulse cannon into the Foundry. Catch the glowing W to upgrade your gun, slip between incoming shots and keep the kill streak going. When the colony closes in, spend a megabomb to clear a path.

Fight through 25 waves across five worlds. Pick apart a battleship turret by turret, thread the safe lane through the Living Labyrinth and silence the Brood Mother. Bring your cores to the Salvage Exchange between sectors. Spend them on a faster engine, shields, homing rockets or twin ion lances. Some upgrades change the ship you launch with next time.

Finish the campaign to take on a tougher run. Beat your best score and leave your initials on the local leaderboard. Progress is saved in this browser on this site when storage is available. Clearing site data may remove it.

**Controls**

Press Enter or tap to start. Steer with the arrow keys or WASD. Your ship fires automatically. B or X drops a bomb. With Twin Ion Lances fitted, press Space or L or tap the meter from 40% charge to fire early. P or Escape pauses. Q opens the Workshop from the title. M toggles effects and N toggles music. On touchscreens, drag to move and tap the bomb panel to fire. If your phone is locked in portrait, tap Rotate game and hold the phone sideways.

**Feedback wanted**

Which upgrade did you buy first? When you lost a ship, could you tell what hit you? Please include your browser and device with any performance reports.

## Suggested itch.io listing

- Title *Spore Wars*. Creator *640K Games*. Free HTML5 game. Start with a private draft and a 16:9 embed with fullscreen available. Hold the mobile-friendly flag until physical device tests.
- Suggested tags include shoot-em-up, arcade, sci-fi, singleplayer and retro. Show the hangar cover, Battleship, merchant, Matriarch and Warden. Keep the GIF below the first paragraph.
- 640K Games used OpenAI image generation for selected illustrations and AI coding assistants during development. OpenAI Sound generated the five spoken boss names and five creature and machinery cues. The main music is Space Adventure by MintoDog. Disclose generated graphics, voice, effects and coding assistance in the current form. No live AI or player data is needed to generate art.
- Art by 640K Games with licensed work by Skorpio, Daniel Cook, chabull and LuminousDragonGames. Music by MintoDog. Impact recordings by Brian MacIntosh and Spring Spring. Include [the full credits](../CREDITS.txt) with the game and make the text accessible on the listing. Replace repository-relative links with the actual hosted credits before submission.

## Release preparation checked 24 December 2026

1. [itch.io HTML5](https://itch.io/docs/creators/html5) takes a ZIP with index.html at its root. Use the standard build. Review the [AI disclosure guidance](https://itch.io/docs/creators/quality-guidelines) when preparing the draft. Test fullscreen, audio unlock and save isolation on the hosted origin.
2. [CrazyGames](https://docs.crazygames.com/requirements/intro/) makes the SDK optional at Basic Launch and offers no monetisation there. Use the same standard ZIP for that stage. It grants Continue and Double Cores free. The separate --crazygames build enables the v3 script for preview. Test mute, focus, lifecycle, failed ads, reward exactly once and recovery in the real dashboard before any live ad placement. Check [portal viewports](https://docs.crazygames.com/requirements/gameplay/). A passing local mock is insufficient.
3. [Poki requirements](https://developers.poki.com/guide/requirements-quality) call for the Poki SDK, tablet and phone controls, incognito handling and no unauthorised external requests or ad systems. Plan a dedicated integration, review studio branding and remove the boot interstitial for that build. No Poki package is approved.
4. The source links in CREDITS.txt were reviewed for both Skorpio kits, chabull's explosions, the space layers, the track and both impact samples. Keep the [CC BY-SA licence](https://creativecommons.org/licenses/by-sa/3.0/) with the modified Skorpio sprites. [Daniel Cook's original release](https://lostgarden.com/2007/04/05/free-game-graphics-tyrian-ships-and-tiles/) permits use in games. The earlier OpenGameArt link could not be verified. Retain the attribution and reconcile the precise licence version and any additional source packs against the original downloads on the owner's Mac before publication. The runtime manifest checks filenames, not rights or original file provenance.
5. Review the art and coding disclosures, owner account and branding, hardware tests and third-party terms before publishing. No uploads, ad activation or agreements have been made.

## Local materials

- Run `node tools/build.js` then `node tools/release-audit.js` for the standard edition. For the SDK preview, build with `node tools/build.js --crazygames`. Archive the contents of dist after each build. Restore the standard build last. Avoid rebuilding while tests use dist.
- The ignored `tools/smoke-out/` folder contains `Spore-Wars-HD-itch.zip`, `Spore-Wars-HD-SDK-preview.zip` and `Spore-Wars-HD-press.zip`. The press kit is separate from the game upload. Covers combine the original credited hangar and studio font. Gameplay images and the silent clip use actual Canvas output. The boss captures used debug shortcuts. No new third-party promotional artwork was added.
