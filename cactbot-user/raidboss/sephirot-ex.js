// Supplemental strategy triggers for Containment Bay S1T7 (Extreme) (Sephirot EX, ZoneId: 524)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream sephirot-ex.ts and sephirot-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'ContainmentBayS1T7Extreme',
    zoneId: ZoneId.ContainmentBayS1T7Extreme ?? 524,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'SephirotEx Ein Sof Ohr',
        type: 'Ability',
        netRegex: { id: '1571', source: 'Sephirot', capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ein Sof Ohr — Heavy Phase Transition Raidwide, Mitigate & Heal!' },
        },
      },
      {
        id: 'SephirotEx Force Field',
        type: 'Ability',
        netRegex: { id: '1587', source: 'Sephirot', capture: false },
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Force Field — Check Orange (Might) / Green (Magic) Debuffs!' },
        },
      },
      {
        id: 'SephirotEx Life Force Spirit',
        type: 'Ability',
        netRegex: { id: ['157A', '157B'], source: 'Sephirot', capture: false },
        suppressSeconds: 6,
        response: Responses.aoe(),
      },
      {
        id: 'SephirotEx Pillar Of Severity',
        type: 'Ability',
        netRegex: { id: '1585', source: 'Sephirot', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Pillar of Severity — Ride Coronal Wind Updraft!' },
        },
      },
      {
        id: 'SephirotEx Impact Of Hod',
        type: 'Ability',
        netRegex: { id: '172C', source: 'Sephirot', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Impact of Hod — Arm Sweep Knockback, Stay Safe Side!' },
        },
      },
    ],
  });
})();
