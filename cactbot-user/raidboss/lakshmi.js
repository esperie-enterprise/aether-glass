// Supplemental strategy triggers for Emanation (Lakshmi Normal, ZoneId: 719)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream lakshmi.ts and lakshmi.txt.

(() => {
  Options.Triggers.push({
    id: 'Emanation',
    zoneId: ZoneId.Emanation ?? 719,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'Lakshmi Normal Vril Add Phase',
        type: 'Ability',
        netRegex: { id: '2482', source: 'Dreaming Kshatriya', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Kill Dreaming Kshatriyas & Collect Blue Vril Orbs!' },
        },
      },
      {
        id: 'Lakshmi Normal Stotram Base',
        type: 'StartsUsing',
        netRegex: { id: '2483', source: 'Lakshmi', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'Lakshmi Normal Alluring Embrace',
        type: 'Ability',
        netRegex: { id: '2496', source: 'Lakshmi', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Transition Raidwide — Heal Up!' },
        },
      },
      {
        id: 'Lakshmi Normal Chanchala Cast',
        type: 'StartsUsing',
        netRegex: { id: '2484', source: 'Lakshmi', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Chanchala Active — Use Vril Duty Action for Divine Denial!' },
        },
      },
    ],
  });
})();
