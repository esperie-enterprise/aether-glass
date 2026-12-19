// Supplemental triggers for Asphodelos: The Third Circle (P3N, ZoneId: 1006)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream p3n.txt.

(() => {
  Options.Triggers.push({
    id: 'AsphodelosTheThirdCircle',
    zoneId: ZoneId.AsphodelosTheThirdCircle ?? 1006,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'P3N Flames of Undeath',
        type: 'Ability',
        netRegex: { id: '66A3', source: 'Phoinix', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide — Adds Reviving, Prepare for Dead Rebirth' },
        },
      },
      {
        id: 'P3N Searing Breeze',
        type: 'StartsUsing',
        netRegex: { id: '66B7', source: 'Phoinix', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Baited Fire Puddles — Keep Moving!' },
        },
      },
    ],
  });
})();
