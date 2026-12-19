// Supplemental strategy triggers for The Fractal Continuum (Hard) (ZoneId: 743)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream fractal_continuum_hard.ts and fractal_continuum_hard.txt.

(() => {
  Options.Triggers.push({
    id: 'TheFractalContinuumHard',
    zoneId: ZoneId.TheFractalContinuumHard ?? 743,
    mergeWithUpstream: true,
    triggers: [
      // ------------------------ Motherbit ------------------------
      {
        id: 'Fractal Hard Motherbit Electrochemical Transfer',
        type: 'StartsUsing',
        netRegex: { id: '27A4', source: 'Motherbit', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Prototype Bits Moving — Watch Laser Safe Lanes & Burn Bits' },
        },
      },

      // ------------------- The Ultima Warrior --------------------
      {
        id: 'Fractal Hard Ultima Warrior Primordial Aether',
        type: 'StartsUsing',
        netRegex: { id: '2796', source: 'The Ultima Warrior', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Absorbing Primal — Prepare for Primal Mechanic' },
        },
      },

      // -------------------- The Ultima Beast ---------------------
      {
        id: 'Fractal Hard Ultima Beast Flare Star',
        type: 'StartsUsing',
        netRegex: { id: '27BD', source: 'The Ultima Beast', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Away from Flare Star Proximity Markers!' },
        },
      },
      {
        id: 'Fractal Hard Ultima Beast Light Pillar',
        type: 'StartsUsing',
        netRegex: { id: '27B7', source: 'The Ultima Beast', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Keep Moving — Dodge Chasing Light Pillars!' },
        },
      },
      {
        id: 'Fractal Hard Ultima Beast Forborn Beast',
        type: 'StartsUsing',
        netRegex: { id: '27B1', source: 'The Ultima Beast', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Empowering — Faster Death Spin & Aether Bend Incoming' },
        },
      },
    ],
  });
})();
