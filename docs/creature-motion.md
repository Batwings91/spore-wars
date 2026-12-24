# Creature motion · 24 December 2026

The new limbs are original Canvas paths by 640K Games using the existing painted bodies. No new image generation, external artwork, audio or runtime dependency.

- Spore Ray wings flex out of phase, brace during the 36-tick aiming window and fold back on release. Each wing has its own leading edge and ribs.
- Seeders reach with paired hooks. Colonies move two pairs independently. Needle larvae swim with three alternating strokes per side. Their amber lights intensify over the final 45 ticks inside firing range. A short kick follows the actual shot.
- Lurkers spread their tentacle roots before firing and draw them back on damage. The original tip positions still determine contact damage. Crawler knees tuck when hit.
- The Seed Matriarch opens hooked filaments around the volley. The Tendril Warden unfurls paired outer tendrils during its safe-lane warning. New appendages are decorative. Neither boss gains contact damage or additional projectiles.

## Verification

Run ecosystem-smoke for the mixed Ray, Seeder, Needle and Colony volley. Check no early fire, nine projectiles, ten ticks of recoil, frozen poses during pause and unchanged state on render. Inspect wave parameters 5, 10, 14, 15, 19 and 20. Existing Rammer, Hunter and Brood Mother attacks were left alone.

The ignored tools/smoke-out/poses.gif shows a controlled lineup on the Wilds background before and after. Ray, Seeder, Needle and Colony appear above the Matriarch and Warden in each half. It samples every other tick, with simulated hits, a common charge clock and release. Positions are fixed to isolate limb motion. Playback is slowed to 60 ms per frame. It is not a live encounter or a store trailer.
