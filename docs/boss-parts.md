# Painted boss transformations

Original OpenAI image generation under 640K Games direction. No reference assets. Source exec-9c04423c-4aaa-4b4d-9f30-522d95ddf295.png was encoded at quality 91 as assets/boss_parts.webp (1536 × 1024). The deferred sheet is shared between the two mechanical bosses and the three biological bosses. The source rectangles live in BOSS_PARTS in src/bosses.js.

- Battleship — six radiators extend behind the hull. The shutters and paired reactor channels use the same vent. Rotating guns retain their original aim and recoil. Destroyed mounts use the Foundry wreck sheet when present.
- Assault Mech — four induction vanes deploy from the shoulders. The piston and barrel crops supply articulated legs and gun sleeves.
- Seed Matriarch — twelve barbed petals spiral out in alternating lengths.
- Tendril Warden — two segmented sickles sit between four original painted blades. The artTrial=0 comparison still bypasses painted scythes.
- Brood Mother — five pairs of branching membranes open from top to bottom.

The phase clock, damage and attack simulation stay independent of drawing. The campaign suite checks each set of rear parts after the half-health transition and draws again with the sheet absent.

## Original generation prompt

Transparent square game sprite atlas, exactly SIX separate parts in two rows of three equal cells. Precise orthographic overhead view, richly detailed high contrast airbrush painted arcade science fiction, bold silhouettes, dramatic bevel lighting. Each part fully visible centered in its own cell with generous transparent gaps. No background shadow or text. TOP ROW industrial parts in battered grey titanium, ochre yellow paint and dark steel. TOP LEFT one round battleship gun turret facing straight DOWN with short heavy barrel and red muzzle, concentric mechanical rings. TOP CENTRE one horizontal rectangular radiator cassette with three long bright orange incandescent parallel horizontal vents surrounded by gunmetal fins and yellow end plates. TOP RIGHT one long narrow vertical articulated mech arm pointing UP, circular hinge bottom, hydraulic cylinders, ivory steel armour, glowing cyan induction rail up middle ending in luminous cyan tip. BOTTOM ROW alien parts in dark burgundy and ivory bone. BOTTOM LEFT single elongated vertical flower petal, narrow base at TOP, pointed barbed tip pointing DOWN, glossy magenta membrane, branching golden veins and fiery amber flecks. BOTTOM CENTRE one horizontally extended right wing of alien dragon, thick vertical root on left and long point at right, scalloped burgundy membrane, curved ivory claw spars, tiny glowing jade green embedded organ near right tip. BOTTOM RIGHT a long horizontal single ivory segmented sickle claw, thick purple organic tendon on left, ridged blade curving down to sharp needle tip at far right. All six separate, evenly spaced, completely isolated.
