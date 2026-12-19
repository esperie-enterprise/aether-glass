// Actionable gap-fill overlay for The Meso Terminal (ZoneId: 1292)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'themesoterminal',
    zoneId: ZoneId.TheMesoTerminal ?? 1292,
    mergeWithUpstream: true,
    triggers: [
      // -------------------- Chirurgeon General ---------------------
      {
        id: 'Meso Terminal Chirurgeon No Mans Land',
        type: 'StartsUsing',
        netRegex: { id: 'AB1C', source: 'Chirurgeon General', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Spheres & Aerosol Spawning — Check Safe Side',
          },
        },
      },
      {
        id: 'Meso Terminal Chirurgeon Sensory Deprivation',
        type: 'StartsUsing',
        netRegex: { id: 'AB15', source: 'Chirurgeon General', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Telegraphs Hidden — Remember Safe Side & Knockback',
          },
        },
      },

      // ----------------------- Executioners ------------------------
      {
        id: 'Meso Terminal Executioners Lawless Pursuit',
        type: 'Ability',
        netRegex: { id: 'AA39', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: '1v1 Duels Starting — Fight Your Tethered Executioner',
          },
        },
      },
      {
        id: 'Meso Terminal Executioners Dismemberment',
        type: 'StartsUsing',
        netRegex: { id: 'AA42', capture: true },
        condition: (data, matches) =>
          !data.playerExecutionerId || data.playerExecutionerId === matches.sourceId,
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Blade Line AoEs',
          },
        },
      },
      {
        id: 'Meso Terminal Executioners Peal of Judgment',
        type: 'StartsUsing',
        netRegex: { id: 'AA49', capture: true },
        condition: (data, matches) =>
          !data.playerExecutionerId || data.playerExecutionerId === matches.sourceId,
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Sweeping Lightning Lines',
          },
        },
      },
      {
        id: 'Meso Terminal Executioners Serial Torture',
        type: 'StartsUsing',
        netRegex: { id: 'AA4D', capture: true },
        condition: (data, matches) =>
          !data.playerExecutionerId || data.playerExecutionerId === matches.sourceId,
        suppressSeconds: 6,
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Combo: Dodge Lines => Flails => In/Out',
          },
        },
      },

      // --------------------- Immortal Remains ----------------------
      {
        id: 'Meso Terminal Immortal Remains Memento',
        type: 'StartsUsing',
        netRegex: { id: 'AB21', source: 'Immortal Remains', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Memory Projections Spawning — Watch Arena Edges',
          },
        },
      },
      {
        id: 'Meso Terminal Immortal Remains Electray',
        type: 'StartsUsing',
        netRegex: { id: 'AB22', source: 'Bygone Aerostat', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Cross Lasers (Electray)',
          },
        },
      },
    ],
  });
})();
