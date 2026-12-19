// Supplemental strategy triggers for The Minstrel's Ballad: Zodiark's Fall (Zodiark EX, ZoneId: 993)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream zodiark-ex.ts and zodiark-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'TheMinstrelsBalladZodiarksFall',
    zoneId: ZoneId.TheMinstrelsBalladZodiarksFall ?? 993,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'ZodiarkEx Apomnemoneumata',
        type: 'Ability',
        netRegex: { id: ['6D7A', '6D7B'], source: 'Zodiark', capture: false },
        suppressSeconds: 10,
        response: Responses.bigAoe(),
      },
      {
        id: 'ZodiarkEx Apomnemoneumata Add Enrage',
        type: 'Ability',
        netRegex: { id: '67E8', source: 'Zodiark', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Add Phase Enrage — Kill Remaining Adds!' },
        },
      },
      {
        id: 'ZodiarkEx Phlegethon',
        type: 'StartsUsing',
        netRegex: { id: '67EB', source: 'Zodiark', capture: false },
        suppressSeconds: 6,
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Phlegethon x3 — Keep Moving Out of Baited Puddles!' },
        },
      },
      {
        id: 'ZodiarkEx Apomnemoneumata Enrage',
        type: 'StartsUsing',
        netRegex: { id: '67F5', source: 'Zodiark', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Apomnemoneumata Enrage — Burn Zodiark Now!' },
        },
      },
    ],
  });
})();
