// Actionable gap-fill overlay for The Dying Gasp (Hades Normal, ZoneId: 847)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream hades.ts and hades.txt.

(() => {
  Options.Triggers.push({
    id: 'TheDyingGasp',
    zoneId: ZoneId.TheDyingGasp ?? 847,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'Hades Shadow Spread Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['4154', '4157', '415D'], source: 'Hades', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Shadow Spread — Dodge Cones & Step Into First Safe Cone!' },
        },
      },
      {
        id: 'Hades Ancient Aero Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4595', source: 'Shadow .f .he Ancients', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback From Add — Reposition Center / Arm\'s Length!' },
        },
      },
      {
        id: 'Hades Ancient Dark IV Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4597', source: 'Hades', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },
      {
        id: 'Hades Captivity Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4168', source: 'Hades', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Captivity — Prepare to Destroy Ascian Prisons!' },
        },
      },
      {
        id: 'Hades Chorus Of The Lost Overlay',
        type: 'StartsUsing',
        netRegex: { id: '416C', source: 'Hades', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Burn Ascian Prison & Gaol Add Before Cast Finishes!' },
        },
      },
      {
        id: 'Hades Black Cauldron Overlay',
        type: 'Ability',
        netRegex: { id: '415A', source: 'Hades', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide — Heal Up & Burn Boss!' },
        },
      },
      {
        id: 'Hades The Dark Devours Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4177', source: 'Hades', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Repeated Raidwides (x5) — Heal Through & Burn!' },
        },
      },
    ],
  });
})();
