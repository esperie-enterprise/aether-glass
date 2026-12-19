// Actionable gap-fill overlay for The Dead Ends (ZoneId: 973)
// Uses mergeWithUpstream: true so ALL upstream triggers and timeline stay intact.
// All ability IDs verified directly from upstream the_dead_ends.ts and the_dead_ends.txt.

(() => {
  Options.Triggers.push({
    id: 'TheDeadEnds',
    zoneId: ZoneId.TheDeadEnds ?? 973,
    mergeWithUpstream: true,
    triggers: [
      // --------------------- Caustic Grebuloff ---------------------
      {
        id: 'DeadEnds Grebuloff Necrotic Fluid',
        type: 'Ability',
        netRegex: { id: '653F', source: 'Weeping Miasma', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Blown Miasma Clouds (Stand Upwind)',
          },
        },
      },
      {
        id: 'DeadEnds Grebuloff Cough Up',
        type: 'StartsUsing',
        netRegex: { id: '653D', source: 'Caustic Grebuloff', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge 3x Baited Ground Circles',
          },
        },
      },
      {
        id: 'DeadEnds Grebuloff Wave of Nausea',
        type: 'StartsUsing',
        netRegex: { id: '6EBB', source: 'Caustic Grebuloff', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Get Under Boss (Donut AoE)',
          },
        },
      },

      // ------------------------ Peacekeeper ------------------------
      {
        id: 'DeadEnds Peacekeeper Electromagnetic Repellant',
        type: 'StartsUsing',
        netRegex: { id: '6EC8', source: 'Peacekeeper', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Get Out — Avoid Center Static Puddle',
          },
        },
      },
      {
        id: 'DeadEnds Peacekeeper No Future Circles',
        type: 'StartsUsing',
        netRegex: { id: '6545', source: 'Peacekeeper', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Ground Circles => Spread After',
          },
        },
      },
      {
        id: 'DeadEnds Peacekeeper Peacefire',
        type: 'StartsUsing',
        netRegex: { id: '654D', source: 'Peacekeeper', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Rotating Outer Circles (Follow Explosions)',
          },
        },
      },

      // --------------------------- Ra-la ---------------------------
      {
        id: 'DeadEnds Ra-la Prance',
        type: 'StartsUsing',
        netRegex: { id: '6551', source: 'Ra-la', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Stand in 4th Circle => Move Into 1st',
          },
        },
      },
      {
        id: 'DeadEnds Ra-la Lifesbreath',
        type: 'StartsUsing',
        netRegex: { id: '6554', source: 'Ra-la', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Go to Sides => Dodge Golden Butterfly Facing Lanes',
          },
        },
      },
    ],
  });
})();
