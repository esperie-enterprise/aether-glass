// Actionable gap-fill overlay for Origenics (ZoneId: 1208)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'Origenics',
    zoneId: ZoneId.Origenics ?? 1208,
    mergeWithUpstream: true,
    triggers: [
      // ------------------------ Herpekaris -------------------------
      {
        id: 'Origenics Herpekaris Vasoconstrictor',
        type: 'StartsUsing',
        netRegex: { id: '8E6B', source: 'Herpekaris', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Poison Pods Dropping — Note Safe Spots Between Pods',
          },
        },
      },
      {
        id: 'Origenics Herpekaris Pod Burst',
        type: 'StartsUsing',
        netRegex: { id: '9676', source: 'Herpekaris', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Exploding Poison Pods + Side Cleave',
          },
        },
      },

      // ------------------------- Deceiver --------------------------
      {
        id: 'Origenics Deceiver Initialize Androids',
        type: 'StartsUsing',
        netRegex: { id: '8E0B', source: 'Deceiver', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Androids Spawning — Find Flickering Safe Lane',
          },
        },
      },
      {
        id: 'Origenics Deceiver Initialize Turrets',
        type: 'StartsUsing',
        netRegex: { id: '8E0C', source: 'Deceiver', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Turrets Spawning — Watch Flickering Safe Lanes',
          },
        },
      },
      {
        id: 'Origenics Deceiver Electray',
        type: 'StartsUsing',
        netRegex: { id: '95B0', source: 'Deceiver', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Spread Out (Electray)',
          },
        },
      },

      // ------------------ Ambrose the Undeparted -------------------
      {
        id: 'Origenics Ambrose Whorl of the Mind',
        type: 'StartsUsing',
        netRegex: { id: '8E56', source: 'Ambrose [Tt]he Undeparted', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Spread Out (Whorl of the Mind)',
          },
        },
      },
    ],
  });
})();
