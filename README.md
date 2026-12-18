# Hotel Inspector! (Electron Configurations)

Puzzle game for CHEM 3A (Ch 3) and CHEM 1A (OpenStax 6.4). Live at https://itsdrdan.github.io/electronstacker/ (the repo keeps its first name; v1 was the falling-electron game "Electron Stacker!").

Current version: 2.4 (missed kinds of mistakes come back in Daily Inspection days later, a "What you practiced" summary after every level, weak-spot medals, longer streaks with a late checkout, a guest book on the periodic table, side-by-side layout on big displays and sideways phones, double-tap guards; v2.3: write the configuration after each fix, 🧲 unpaired-electron bonus in CHEM 1A, two-mistake rooms, missed rooms come back, weak-spot card, 📅 Daily Inspection with a streak, Present to class with rooms, tools/test-play.js; v2.2 🧪 Table, v2.1 fix-it step)

Every guest at the Orbital Hotel gets a room: an orbital diagram with at most one planted mistake. Tap the row (subshell) with the mistake, or tap ✅ Room is right, then pick the rule it breaks: Aufbau (incl. 4s before 3d), Pauli, Hund, the electron count, 4s leave first (cations) or the exception (Cr, Cu; Mo, Ag in 1A). The room then gets fixed with the reason and the right configuration. Inspector School (9 lessons) → Inspection Levels (12 in 3A, 14 in 1A) → Inspector Rush (90 s).

- Mistakes are made by `makeRoom(id, kind, rows)` in the CORE block. `faults(board, species)` is a separate check of every rule a board breaks; tools/check.js makes thousands of rooms and checks each breaks exactly its one rule, the fixed room is the hand-checked diagram, and nothing changes inside the noble-gas core.
- Heavier atoms show their noble-gas core as a line under the diagram ("always right").
- Deep links: `?course=1A|3A`, `?mode=learn|stack|rush|daily`, `&level=N`, `?try=<room kind>` (three rooms of one kind, no lives: pauli, hundPair, hundSpin, aufbauJump, aufbauLow, d4s, count, ion4s, exc, ok, double, mag), `&present` (Present to class). Deep links open on the game card. `?mute=1` silences sound.
- **vet.html**: Dr. Dan's vetting checklist for the Study Hub (https://itsdrdan.github.io/electronstacker/vet.html): one muted link per mode, lesson, level and room kind, a tick box beside each and a notes box (saved in that browser only). Rebuild it after changing lessons, levels or room kinds: `node tools/make-vet.js`.
- Check: `node tools/check.js`. In the browser console, `audit()` plans every level 30 times and checks each room.

Reuses: the configuration engine from Periodic Trends (`neutralCfg`, `ionCfg`, `cfgText`), the class method cards `econf.*` in `games/brand/methods.v1.js`, and `game-template.html` (tour, track, present, party, button standard). Structure follows Salt Mine.

## Versions
- v1.0 (2026-12-16): first release.
