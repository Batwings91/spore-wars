# Rocket pod comparison

Decision 24 still applies to ordinary play. For a private comparison append `?podTrial=1` to the game URL. This does not grant equipment or store a preference. The trial caps a purchased rocket hitting the boss hull at 5% of maximum hull HP rounded down, minimum one point. Boss turrets and brood chambers take up to eight. All impacts stop at the target's remaining HP. The reload, live projectile limit, targeting and price stay the same. The Seeker Orb and other weapons are unchanged.

## Scripted test

Thirty fights in headless Chrome using the development game. All start at the warning, with TRIPLE, no orb, no lasers, invulnerability and no bombs. For each run set the random seed to 2026 (LCG multiplier 1664525, increment 1013904223, unsigned 32-bit state). Use a fresh page per ruleset, start each run with newRun(), set the stage, set level to the boss wave minus one and t to zero, then call startBossWarning(). Advance stepLogic() until bossDying. Count simulation steps from the first tick at combat height, including slow motion. Phase two counts steps that started in the second phase. The parked player stays at the starting point. The tracking player is centred under the boss every combat tick, even if this exceeds normal steering speed.

Rows show steps at 60 per nominal second. Run parked then tracking, in campaign order. Alternate no pods then current pods for each boss on the default page. Repeat both patterns with pods on the trial page. These are individual scenarios, not difficulty estimates.

| Steering | Boss | No pods | Current | Capped | Phase two current | Phase two capped |
|---|---|---:|---:|---:|---:|---:|
| Parked | Battleship | 441 | 459 | 420 | 185 | 195 |
| Parked | Assault Mech | 1262 | 649 | 982 | 125 | 458 |
| Parked | Seed Matriarch | 822 | 822 | 802 | 425 | 405 |
| Parked | Tendril Warden | 1571 | 106 | 1367 | 0 | 580 |
| Parked | Brood Mother | 876 | 28 | 732 | 0 | 337 |
| Tracking | Battleship | 349 | 349 | 349 | 167 | 167 |
| Tracking | Assault Mech | 522 | 512 | 512 | 258 | 258 |
| Tracking | Seed Matriarch | 646 | 587 | 587 | 295 | 295 |
| Tracking | Tendril Warden | 652 | 108 | 650 | 0 | 331 |
| Tracking | Brood Mother | 741 | 28 | 663 | 0 | 347 |

All ten capped fights retained at least 75% of their no-pod duration and at least two seconds of phase two. In this setup the current rule skipped phase two for two bosses. The earlier audit reported four. Escorts, firing angles and pod readiness affect which object a rocket hits. Play both rules with normal damage and human steering before deciding whether to change the default.
