# Electron Stacker! (Electron Configurations)

Arcade game for CHEM 3A (Ch 3) and CHEM 1A (OpenStax 6.4). Will be live at https://itsdrdan.github.io/electronstacker/

Current version: 1.0

One electron at a time falls down the chute. Tap an orbital box on the energy ladder to drop it in, and tap ⇅ to flip its spin. Aufbau, Pauli and Hund decide whether it stays; every refused drop says why. Electron School (9 lessons) → Stack Levels (14 in 3A, 16 in 1A) → Stack Rush (90 s).

- Heavier atoms start with their noble-gas core filled in gray. Shorthand levels ask for the core first and the noble-gas configuration at the end.
- Cations start as the whole atom: tap the electrons that leave (highest n first, 4s leave first). Anions add electrons.
- Bonus levels: Cr and Cu (both courses), Mo and Ag (1A).
- Deep links: `?course=1A|3A`, `?mode=learn|stack|rush`, `&level=N`. `?mute=1` silences sound.
- Check: `node tools/check.js`. It compares the configuration engine with `periodictrends/index.html` (when that clone is next to this repo), checks every configuration in play against a hand-checked list (full, shorthand and unpaired electrons), plays every species with the right moves and with random taps, checks each rule's reason, the configuration choices and the level rows. In the browser console, `audit()` runs a short version.

Reuses: the configuration engine from Periodic Trends (`neutralCfg`, `ionCfg`, `cfgText`), the class method cards `econf.*` in `games/brand/methods.v1.js`, and `game-template.html` (tour, track, present, party, button standard). Structure follows Salt Mine.

## Versions
- v1.0 (2026-12-16): first release.
