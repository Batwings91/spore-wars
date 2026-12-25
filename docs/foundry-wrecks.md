# Foundry ground wreckage

OpenAI image generation under 640K Games direction used the mechanical gun in ground_sentries.webp as reference. Source exec-00e4a387-c2c8-4d39-8af9-427ad93bfc7b.png was encoded at 768 × 768, WebP quality 91, as assets/foundry_wrecks.webp.

The four 384-pixel cells in reading order contain a single gun, twin gun, bunker and scrap. The last cell supplies loose metal on the floor and tumbling Foundry fragments. The existing wreck seed sets the angles so pieces do not move between frames. Heat and smoke follow the simulation. If the sheet is missing, the original drawings remain available.

Run world-smoke for the three wrecks, scrap selection, state preservation and fallback. The capture is foundry-painted-wrecks.png.

## Original generation prompt

Create a SQUARE transparent atlas of FOUR isolated painted game sprites in equal 2x2 cells, generous transparent gutters. Use ONLY the left mechanical gun in the reference as design inspiration. Direct overhead orthographic view. AAA finely hand-painted gritty sci-fi industrial salvage, dark gunmetal, scorched bronze yellow stripe markings, bright chipped steel edges overhead light, crushed torn armour, charred interiors, NO glow or fire, NO floor, no text or living matter. TOP LEFT: destroyed circular cannon base, shattered toothed ring with soot-black hollow centre, broken hydraulic legs and detached snapped cannon barrel lying diagonally beside it. TOP RIGHT: collapsed industrial twin cannon with fractured steel drum, bent gun tubes, torn copper wire and broken struts, black hollow blasted centre. BOTTOM LEFT: large ruined rectangular armoured bunker with roof blown out leaving dark crater, thick broken steel plating and yellow black hazard stripes. Around each of these 3 wrecks scatter loose small nuts and jagged fragments. BOTTOM RIGHT: a small loose pile of industrial debris only, broken gear, twisted metal shards, bolts and torn hazard panel. Separate complete sprites floating on transparency. Make each readable small with bold value contrast.
