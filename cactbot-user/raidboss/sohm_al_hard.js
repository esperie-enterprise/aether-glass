// Supplemental strategy triggers for Sohm Al (Hard) (ZoneId: 617)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream sohm_al_hard.ts and sohm_al_hard.txt.

(() => {
  Options.Triggers.push({
    id: 'SohmAlHard',
    zoneId: ZoneId.SohmAlHard ?? 617,
    mergeWithUpstream: true,
    triggers: [
      // -------------------- The Leightonward ---------------------
      {
        id: 'Sohm Al Hard Spore Sac',
        type: 'StartsUsing',
        netRegex: { id: '1C2F', source: 'The Leightonward', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spore Sacs Spawning — Kill Small Pods & Avoid Large Pod!' },
        },
      },
      {
        id: 'Sohm Al Hard Small Glorious Blaze',
        type: 'StartsUsing',
        netRegex: { id: '1C33', source: 'Small Spore Sac', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Small Spore Pod Exploding — Dodge Circle AoE!' },
        },
      },

      // ---------------------- Lava Scorpion ----------------------
      {
        id: 'Sohm Al Hard Realm Shaker',
        type: 'StartsUsing',
        netRegex: { id: '1C41', source: 'Lava Scorpion', capture: false },
        suppressSeconds: 5,
        response: Responses.getOut(),
      },
      {
        id: 'Sohm Al Hard Molten Silk Ring',
        type: 'StartsUsing',
        netRegex: { id: '1C42', source: 'Lava Scorpion', capture: false },
        suppressSeconds: 5,
        response: Responses.getIn(),
      },
      {
        id: 'Sohm Al Hard Molten Silk Front',
        type: 'StartsUsing',
        netRegex: { id: '1C43', source: 'Lava Scorpion', capture: false },
        suppressSeconds: 5,
        response: Responses.getBehind(),
      },
      {
        id: 'Sohm Al Hard Molten Silk Back',
        type: 'StartsUsing',
        netRegex: { id: '1C44', source: 'Lava Scorpion', capture: false },
        suppressSeconds: 5,
        response: Responses.goFront(),
      },
    ],
  });
})();
