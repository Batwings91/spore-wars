# Ship and Workshop foundation — Phase 1

## Workshop product illustrations

The seven 77-unit tiles share their bounds with the pointer hit tests. Six portraits come from assets/workshop_parts.webp. The spare ship reuses the painted HD hull. The portraits identify equipment families, while the ship preview below shows the candidate tier and its fitted positions. The earlier equipment drawings remain available while the sheet loads or if unavailable.

OpenAI image generation under 640K Games direction produced exec-93d47c32-e28c-4283-868b-ada123015033.png without reference material. The transparent sheet is 768 × 512, WebP quality 93. The Seeker Orb and laser use complementary clips where the fin and grip share horizontal coordinates.

### Product sheet generation prompt

Landscape 3:2 game equipment atlas of exactly SIX isolated product illustrations laid out in a precise regular grid of THREE columns TWO rows. Every cell square. Each product fills 80% of its cell. Clean transparent space between and around. NO labels, text, lettering, frames, scenery, floor or shadows. Original beautifully hand painted 90s arcade sci-fi hardware, glossy ivory titanium, worn dark navy gunmetal recesses, gold trim, bold specular edges. Distinct chunky silhouettes very clear at small size. Dynamic three-quarter perspective. TOP LEFT: one massive twin-barrel silver autocannon with twin dark muzzles pointing diagonally toward upper right, ribbed brass ammo feed. TOP MIDDLE: luminous translucent sky BLUE hexagonal shield emblem with metallic frame and bright honeycomb grid across the face, upright pointed bottom. TOP RIGHT: single chunky gold and white jet turbine engine seen from exhaust side, bright blue jet exhaust pointing diagonally down left. BOTTOM LEFT: one rectangular four-tube missile launcher pod carrying FOUR protruding bright red pointed missile warheads pointing diagonally upper right. BOTTOM MIDDLE: spherical hovering gold and dark steel seeker drone with a single vivid ORANGE luminous central camera lens and little swept fins. BOTTOM RIGHT: long sleek single silver ion laser lance with a blazing bright turquoise exposed energy rail and luminous cyan muzzle pointing diagonally upper right. Glossy bright detailed objects designed for dark background. Keep products fully separate and completely inside canvas.

## HD review update, 24 December 2026

Flight and Workshop use the same painted assembly. The existing player_hd.webp fuselage covers the centre gun receivers. A continuous wing supports the outer ports and changes span with the fitted hardware. The two-part cannon scales the barrel and receiver separately. The previous procedural hardware remains available if the sheet fails to load. The ship suite checks unbanked port positions for all six tiers.

OpenAI image generation used player_hd.webp as a visual reference under 640K Games direction. Source exec-2d44f80b-34d2-4ca1-8d0c-6d8f13015be3.png was encoded as assets/armament.webp at 560 × 709 and quality 93.

### Original generation prompt

Use this spacecraft ONLY as paint style and palette reference. Create a transparent sprite atlas of exactly four SEPARATE modular hardware parts to fit this fighter, no complete ship. Strict straight overhead plan view, noses point straight up. Premium polished airbrushed silver white titanium with gold trim, deep navy recessed edges, specular highlights, bold panel seams, tiny cyan lights. TOP THIRD: one wide continuous perfectly symmetrical horizontal WING assembly only, spans entire width, broad white armour swept slightly forward toward tips, gold leading edges, centre is plain rectangular bridge hidden under fuselage, squared blunt tips designed as hardpoints. NO cockpit, no engines. Clear transparent horizontal gap. LOWER TWO THIRDS: three individual vertical weapons side by side, equal height, evenly spaced with generous transparent gaps. LEFT: single slender long dark steel cannon barrel pointing straight UP, top muzzle, bottom half a tapered white and gold aerodynamic armoured socket with deep contact shadow. MIDDLE: chunky armoured silver and gold missile pod, red tipped exposed missile at top, louvres below. RIGHT: streamlined dark silver laser lance with brilliant cyan emitter at top, gold trim. All isolated. No writing, no flames, no scenery. Maintain space between every part.

## Original foundation

**Date:** 2026-09-08
**Status:** implemented foundation; sustained side lasers remain Phase 2

This phase implements the approved ship/shop portion of `visual-direction-20260908.md` without adding new binary artwork. The existing AI-assisted trader and modular player hull remain the production images. The equipment-wall tiles, state frames and locked side-laser hardpoint marker are original 640K Games runtime Canvas composition; their ship thumbnails reuse the live hull and procedural module renderers.

## Equipment contract

`src/weapons.js` owns `EQUIPMENT`, `SHIP_MOUNTS` and the six `GUN` profiles. A product record supplies its save key, loadout slot, owned tiers, prices, effect copy, gameplay profile and module renderer. `savedLoadout()` produces the installed launch fit; `candidateLoadout()` clones a complete fit and overrides only one unlocked candidate slot. The title Workshop uses the saved launch fit, while a checkpoint Workshop uses the actual in-run weapon, remaining shield and run-owned Orb. `drawShipAssembly()` calls the same module hooks for the Workshop and flight.

Primary shot origins and velocities live in `GUN[].shots`; `GUN_PORTS` is derived from those records. Rocket rendering and launch logic both read `SHIP_MOUNTS.ordnance`. This makes shop art, ship hardware and projectile origins testable as one contract rather than parallel tables.

## Workshop layout

The 640×360 screen keeps the illustrated salesman on the left. The right equipment wall uses four square columns with six focusable entries: Primary, Shield, Engine, Rocket Pods, Seeker Orb and Side Laser. The lower strip shows the complete candidate ship plus short ownership, price and effect text. Focus, locked, ready, shortfall and equipped states use text/brackets as well as colour. Pointer/touch hit bounds are derived from the same tile geometry used for drawing.

The Side Laser record reserves `sideWeapon` mounts and a `sideLaser` loadout key, but it is locked, has no cost, does not override previews and has a no-op renderer. No laser can be bought, equipped or fired before the sustained beam, charge and heat/cooldown gameplay exists.

## Rocket ordnance and migration

Twin rocket pods are Mk I ordnance, not a primary-gun side effect. They install immediately, remain visible at every primary tier, alternate the shared left/right mounts and use a three-second (180 fixed-tick) reload, a two-live cap and the existing homing/reacquisition behavior. Pod rockets are lethal on impact: each deals exactly the remaining health of the enemy, ground fixture, boss part, boss hull or open Lattice node it hits. The Seeker Orb's support missiles retain their normal one-point damage. The slower rhythm keeps pod rockets as readable punctuation beside rapid primary fire.

The storage key remains `640k.sporewars.v3`. Fresh saves default `rockets` to 0. When an existing v3 object lacks the field, migration preserves its cores, best score, weapon, shield, engine and Orb values and grants `rockets:1`. This player-favouring default retains a capability that all existing players previously received automatically after reaching Twin during a run. The migrated field is written back immediately.

## Asset provenance

No new image, audio or font file was created. The equipment grid and marker are original code-drawn UI, using the existing project palette, bitmap alphabet and credited hull/module artwork. `CREDITS.txt` records this runtime composition.
