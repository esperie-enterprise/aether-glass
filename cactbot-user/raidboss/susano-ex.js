// Supplemental strategy triggers for The Pool of Tribute (Extreme) (Susano EX, ZoneId: 677)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream susano-ex.ts and susano-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'ThePoolOfTributeExtreme',
    zoneId: ZoneId.ThePoolOfTributeExtreme ?? 677,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'SusEx Rasen Kaikyo',
        type: 'Ability',
        netRegex: { id: '202D', source: 'Susano', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Rasen Kaikyo — Move Out of Water Whirlpools!' },
        },
      },
      {
        id: 'SusEx Seasplitter',
        type: 'Ability',
        netRegex: { id: '25BD', source: 'Susano', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Seasplitter — Stay Off Center Arena Fissure!' },
        },
      },
      {
        id: 'SusEx Ame-No-Murakumo',
        type: 'Ability',
        netRegex: { id: ['2032', '218C'], source: 'Susano', capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ame-No-Murakumo — Heavy Phase Transition Raidwide, Mitigate & Heal!' },
        },
      },
      {
        id: 'SusEx Ukehi',
        type: 'Ability',
        netRegex: { id: '2036', source: 'Susano', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ukehi Multi-Raidwide — Heavy Mitigation & Healing!' },
        },
      },
      {
        id: 'SusEx The Hidden Gate',
        type: 'Ability',
        netRegex: { id: '2034', source: 'Susano', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Hidden Gate — Track Trapped Player Rock & Burn Immediately!' },
        },
      },
    ],
  });
})();
