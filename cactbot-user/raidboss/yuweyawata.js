// Actionable gap-fill overlay for Yuweyawata Field Station (ZoneId: 1242)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'YuweyawataFieldStation',
    zoneId: ZoneId.YuweyawataFieldStation ?? 1242,
    mergeWithUpstream: true,
    triggers: [
      // --------------------- Lindblum Zaghnal ----------------------
      {
        id: 'Yuweyawata Lindblum Zaghnal Gore',
        type: 'StartsUsing',
        netRegex: { id: ['A132', '9EB6'], source: 'Lindblum Zaghnal' },
        infoText: (_data, matches, output) =>
          matches.id === 'A132' ? output.pillar() : output.adds(),
        outputStrings: {
          pillar: {
            en: 'Boss Charging Pillar — Prepare to Dodge Electric Lines',
          },
          adds: {
            en: 'Add Phase Starting — Prepare to Kill Raw Electrope',
          },
        },
      },
      {
        id: 'Yuweyawata Lindblum Zaghnal Line Voltage',
        type: 'StartsUsing',
        netRegex: { id: ['9EB1', 'A0A1'], source: 'Lindblum Zaghnal', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Glowing Electric Line AoEs',
          },
        },
      },

      // -------------------- Overseer Kanilokka ---------------------
      {
        id: 'Yuweyawata Overseer Kanilokka Dark II',
        type: 'StartsUsing',
        netRegex: { id: '9ECE', source: 'Overseer Kanilokka', capture: false },
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Pie-Slice Cones — Move Into First Hit',
          },
        },
      },

      // ------------------------- Lunipyati -------------------------
      {
        id: 'Yuweyawata Lunipyati Boulder Dance',
        type: 'StartsUsing',
        netRegex: { id: '9E9F', source: 'Lunipyati', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Bouncing Boulder Trails (Follow Curved Arrows)',
          },
        },
      },
      {
        id: 'Yuweyawata Lunipyati Leaping Earth',
        type: 'StartsUsing',
        netRegex: { id: '9E9E', source: 'Lunipyati', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Radiating Earth Circles — Move Into Cleared Spots',
          },
        },
      },
    ],
  });
})();
