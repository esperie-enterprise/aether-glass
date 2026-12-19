// Supplemental strategy triggers for Containment Bay S1T7 (Unreal) (Sephirot Unreal, ZoneId: 1090)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream sephirot-un.ts and sephirot-un.txt.

(() => {
  Options.Triggers.push({
    id: 'ContainmentBayS1T7Unreal',
    zoneId: ZoneId.ContainmentBayS1T7Unreal ?? 1090,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'SephirotUn Ein Sof Ohr',
        type: 'Ability',
        netRegex: { id: '769E', source: 'Sephirot', capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ein Sof Ohr — Heavy Phase Transition Raidwide, Mitigate & Heal!' },
        },
      },
      {
        id: 'SephirotUn Pillar Of Severity',
        type: 'Ability',
        netRegex: { id: '76B2', source: 'Sephirot', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Pillar of Severity — Ride Coronal Wind Updraft!' },
        },
      },
      {
        id: 'SephirotUn Impact Of Hod',
        type: 'Ability',
        netRegex: { id: '76BA', source: 'Sephirot', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Impact of Hod — Arm Sweep Knockback, Stay Safe Side!' },
        },
      },
    ],
  });
})();
