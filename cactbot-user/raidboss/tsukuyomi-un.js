// Actionable gap-fill overlay for Tsukuyomi's Pain (Unreal, ZoneId: 1318)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'TsukuyomisPainUnreal',
    zoneId: ZoneId.TsukuyomisPainUnreal ?? 1318,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'TsukuyomiUn Overlay Nightbloom',
        type: 'StartsUsing',
        netRegex: { id: ['B13B', 'B15C'], source: 'Tsukuyomi', capture: true },
        suppressSeconds: 6,
        alertText: (_data, matches, output) => {
          if (matches.id === 'B13B')
            return output.adds();
          return output.moon();
        },
        outputStrings: {
          adds: {
            en: 'Heavy Transition Raidwide — Prepare for Add Phase',
          },
          moon: {
            en: 'Heavy Transition Raidwide — Moon Phase Starting!',
          },
        },
      },
      {
        id: 'TsukuyomiUn Overlay Concentrativity',
        type: 'StartsUsing',
        netRegex: { id: 'B13C', source: 'Specter of Zenos', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Add Phase Raidwide — Mitigate & Pick Up Specter of Zenos',
          },
        },
      },
      {
        id: 'TsukuyomiUn Overlay Unmoving Troika',
        type: 'StartsUsing',
        netRegex: { id: 'B158', source: 'Specter Of Zenos', capture: false },
        alertText: (data, _matches, output) => {
          if (data.role === 'tank')
            return output.tank();
          return output.other();
        },
        outputStrings: {
          tank: {
            en: '3-Hit Cleave Tankbuster — Mitigate & Face Zenos Away',
          },
          other: {
            en: 'Avoid Front of Specter of Zenos (3-Hit Cleave)',
          },
        },
      },
      {
        id: 'TsukuyomiUn Overlay Lunar Halo',
        type: 'StartsUsing',
        netRegex: { id: 'B14A', source: 'Moonlight', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Lunar Halo Donut — Stand Inside Moonlight Orb or Far',
          },
        },
      },
      {
        id: 'TsukuyomiUn Overlay Antitwilight Perilune',
        type: 'StartsUsing',
        netRegex: { id: ['B14B', 'B14C'], source: 'Tsukuyomi', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Moon Explosion — Stand in Safe Small Moon Color!',
          },
        },
      },
      {
        id: 'TsukuyomiUn Overlay Zashiki-Asobi',
        type: 'StartsUsing',
        netRegex: { id: 'B139', source: 'Tsukuyomi', capture: false },
        durationSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dancing Fans — Dodge Outer Fan AoEs => Move Center',
          },
        },
      },
      {
        id: 'TsukuyomiUn Overlay Lunacy Enrage',
        type: 'StartsUsing',
        netRegex: { id: 'B154', source: 'Tsukuyomi', capture: false },
        durationSeconds: 8,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Enrage (Lunacy) — Burn Tsukuyomi!',
          },
        },
      },
    ],
  });
})();
