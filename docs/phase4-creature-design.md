# Phase 4 creature ecosystem and Brood Lattice

Date: 2026-09-08

## Painted Rammer and Hunter

OpenAI image generation under 640K Games direction produced exec-7bebbb4f-e2b9-4c1f-84f9-61b0341fb58a.png. The runtime sheet assets/late_creatures.webp is 768 × 840 at quality 93. The Hunter's central socket and fang also supply the overlapping arm sections. Both enemies retain procedural fallbacks. The painted Rammer faces down, so its charge rotation subtracts half a turn from the old shell angle.

### Original generation prompt

Transparent game sprite sheet. Exactly TWO separate painted alien creatures vertically stacked, clear gap, no text, no floor or shadows. Precise orthographic overhead view, symmetrical facing DOWN towards bottom edge. Beautiful high contrast 1990s sci-fi airbrush cover painting with bold readable forms for a tiny shooter, ivory edge light from top left, deep plum black recesses, purple burgundy ridged glossy bone chitin, small burning orange amber organ at exact centre of each. Upper creature fills upper half only: RAMMER, wide heavy armoured trilobite beetle crescent shield silhouette width 1.6 times height, two massive domed overlapping shell pauldrons flanking a central forward pointed ramming prow at bottom, worn scratched pearly bone edges. Lower creature centered lower half only: HUNTER, compact diamond shaped violet fleshy squid mantle as tall as wide, menacing tapered crown at top and three short ivory fang sockets below, NO limbs or tentacles (attached separately by engine). Clean isolated silhouettes. Full margins.

## Silhouette study

`docs/phase4-creature-silhouettes.png` is an original six-cell design reference generated with OpenAI's built-in image generation tool under 640K Games art direction. It is not loaded by the game. It was used to audit scale-readability and prevent the late roster from collapsing into one repeated body plan.

The cells map to runtime families as follows:

1. Carapace Rammer (`k=9`): broad painted crescent shell, heavy drift, brace, then a locked charge.
2. Tendril Hunter (`k=10`): small painted mantle with three long articulated hooks, stalk, visible contraction, then an elastic lunge. The rendered endpoints and damaging endpoints use the same `hunterTendrils()` result.
3. Spore Ray (`k=5`): the existing credited `spore_skimmer.webp` core inside a new wide procedural membrane, banking sweep and three-shot warm barb volley.
4. Seeder (`k=6`): existing credited `seeder_body.webp`, slow advance and paired biological shot pattern.
5. Needle Larva (`k=7`): existing credited `needle_body.webp`, thin fast corkscrew/dart motion and single precision channel.
6. Colony Mass (`k=8`): existing credited `colony_body.webp`, slow asymmetric mass and independently legible three-shot organ volley.

The production implementation deliberately reuses the four approved painted bodies where they already fit the grammar and adds procedural anatomy where a silhouette was missing. All six remain original Spore Wars forms. Missing WebPs retain the existing procedural fallbacks.

## Wave 18 and 23 painted tissue

Original OpenAI image generation under 640K Games direction, without reference art. Source exec-7efcb1f5-7610-4e99-85d6-d6978c2cadab.png was encoded as assets/brood_tissue.webp at 960 × 960, quality 93. The island uses a recessed layer beneath the ribs and both layers are clipped to the three collision rectangles. The right side of the sheet supplies the vessel and the closed, exposed and ruptured buds. See ecosystem-smoke for the boundary, cache, fallback and state checks.

### Generation prompt

Square transparent sprite atlas for an overhead alien shooter. Five separated sprites. LEFT HALF fills full height with one tall solid organic island barrier, a thick elongated RECTANGULAR column of living tissue, width 40 percent of image height. Broad flat ends slightly narrower than its chunky straight sided central two thirds, completely solid filled silhouette. Paired interlocking weathered ivory ribs curling inwards from both edges over dark wine red sinew, a sinuous pulsing artery down the centre, a few submerged amber cysts. Massive tactile bone with sharp rim highlights, rich shadow crevices. RIGHT HALF contains four independent parts, separated by clear transparent space: at top right ONE long thin horizontal straight burgundy vein cord ribbed with tiny capillaries, uniform width, blunt ends. Under this cord, THREE circular organic nodes stacked vertically in a single column on the right, equal size. First a dark tightly CLOSED fleshy bud, second an OPEN fleshy bud with a very bright blazing yellow orange glowing nucleus, third a destroyed ruptured husk with black charred hollow middle. All three are circular, surrounded by curled burgundy petals. No text, no scenery, no boxes, no ground shadow, no particles. High contrast realistic painted 1990s airbrush sci-fi game illustration. All objects fully visible. Strict straight overhead.

## Brood Lattice contract

The Brood Lattice caches painted vessels and resting buds on a canvas. Active and destroyed organs are drawn separately. The procedural cache remains available during loading and if the sheet fails. Eleven irregularly positioned nodes vary in radius, depth and colour temperature; only three are interactive. It appears faintly in the Brood Heart background before its wave-23 set-piece, then arrives after 180 fixed ticks. A travelling warm pulse reaches one selected node, which pushes forward for a 42-tick tell before a 150-tick targetable window.

Only a clearly rimmed open node accepts main shots, rockets, twin side lasers or megabombs. Non-interactive nodes remain background-only. Destroyed targets become split shells with biological impacts. Destroying all three yields 300 score and releases exactly three core pickups once. Boss/checkpoint/menu/life transitions clear the set-piece, and pause freezes every timer and position.

## Exact image-generation prompt

```text
Use case: stylized-concept
Asset type: original game creature silhouette design sheet for Spore Wars
Primary request: Create one clean 2-by-3 silhouette sheet containing exactly six radically different original alien creature families, viewed top-down for a vertical shooter. Panel 1: carapace rammer, an extremely broad shield-like crescent shell with a tiny recessed core and rear stabilizing lobes. Panel 2: tendril hunter, a very small asymmetrical central knot with three extremely long articulated hook tendrils and one shorter counter-limb. Panel 3: spore ray, a very wide thin leaf/manta diamond with swept lateral fins and two trailing root tails. Panel 4: seeder, a heavy pear-shaped abdomen with three small detached-but-nearby seed pods in a trailing arc. Panel 5: needle larva, an extremely thin segmented corkscrew body with a single enlarged spearhead at the front. Panel 6: colony mass, a large irregular multi-lobed cluster with several unequal satellite organs fused by short bridges.
Scene/backdrop: flat warm light-gray design-sheet background, six equal cells separated by fine gray rules.
Style/medium: pure filled black silhouette study, crisp hard edges, no shading, no texture, no color, no outlines inside the silhouettes.
Composition/framing: landscape sheet, 2 rows by 3 columns, one centered creature per cell, generous consistent padding; each creature faces upward; include only small plain black numerals 1 through 6 in the upper-left corners outside the creatures.
Constraints: exactly six creatures and exactly six cells; every silhouette must remain instantly distinguishable when reduced to roughly 40 pixels tall; original anatomy only; strong negative space; no text other than numerals 1–6; no logos; no watermark.
Avoid: recognizable creatures or sprites from any commercial game; spacecraft shapes; humanoids; insects with ordinary bilateral legs; repeated red balls; bead grids; realistic biological diagrams; internal details; perspective views; backgrounds or scenery.
```

Generated 2026-09-08 with OpenAI built-in image generation. No uploaded reference image and no third-party asset pack were used.
