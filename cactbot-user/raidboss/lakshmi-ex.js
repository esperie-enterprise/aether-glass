// Supplemental strategy triggers for Emanation (Extreme) (Lakshmi EX, ZoneId: 720)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream lakshmi-ex.ts and lakshmi-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'EmanationExtreme',
    zoneId: ZoneId.EmanationExtreme ?? 720,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'LakshmiEx Add Tail Slap',
        type: 'Ability',
        netRegex: { id: '258C', source: 'Dreaming Kshatriya', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tail Slap — Dodge Dreaming Kshatriya Cleave!' },
        },
      },
      {
        id: 'LakshmiEx Add Inner Demons',
        type: 'Ability',
        netRegex: { id: '258D', source: 'Dreaming Kshatriya', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Inner Demons — Move Out of Add Circle AoE!' },
        },
      },
      {
        id: 'LakshmiEx Blissful Spear',
        type: 'Ability',
        netRegex: { id: ['214F', '2151', '2154', '2156', '2166'], source: 'Lakshmi', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Blissful Spear — Dodge Cross / Line AoE Lanes!' },
        },
      },
      {
        id: 'LakshmiEx Blissful Hammer',
        type: 'Ability',
        netRegex: { id: ['21DC', '21DD'], source: 'Lakshmi', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Blissful Hammer — Drop Growing Circles Away & Dodge!' },
        },
      },
      {
        id: 'LakshmiEx Jagadishwari',
        type: 'Ability',
        netRegex: { id: '2342', source: 'Lakshmi', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Jagadishwari — Use Vril Duty Action Now & Mitigate!' },
        },
      },
      {
        id: 'LakshmiEx Alluring Embrace',
        type: 'Ability',
        netRegex: { id: '2343', source: 'Lakshmi', capture: false },
        suppressSeconds: 6,
        response: Responses.aoe(),
      },
      {
        id: 'LakshmiEx Divine Denial Enrage',
        type: 'StartsUsing',
        netRegex: { id: '2560', source: 'Lakshmi', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Divine Denial Enrage — Burn Lakshmi Now!' },
        },
      },
    ],
  });
})();
