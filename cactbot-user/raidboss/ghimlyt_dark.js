// Supplemental strategy triggers for The Ghimlyt Dark (ZoneId: 1174)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream ghimlyt_dark.ts and ghimlyt_dark.txt.

(() => {
  Options.Triggers.push({
    id: 'TheGhimlytDark',
    zoneId: ZoneId.TheGhimlytDark ?? 1174,
    mergeWithUpstream: true,
    triggers: [
      // --------------- Mark III-B Magitek Colossus ---------------
      {
        id: 'Ghimlyt Dark Colossus Exhaust',
        type: 'StartsUsing',
        netRegex: { id: '3770', source: 'Mark III-B Magitek Colossus', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Off Center Line (Exhaust)!' },
        },
      },

      // ----------------------- Prometheus ------------------------
      {
        id: 'Ghimlyt Dark Prometheus Needle Gun',
        type: 'StartsUsing',
        netRegex: { id: '345A', source: 'Prometheus', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Out of Frontal Cone (Needle Gun)!' },
        },
      },
      {
        id: 'Ghimlyt Dark Prometheus Oil Shower',
        type: 'StartsUsing',
        netRegex: { id: '3456', source: 'Prometheus', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Behind Boss (270° Oil Shower)!' },
        },
      },
      {
        id: 'Ghimlyt Dark Prometheus Tunnel',
        type: 'StartsUsing',
        netRegex: { id: '3457', source: 'Prometheus', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Burrowing — Watch Outer Wall Glow for Line Laser!' },
        },
      },

      // -------------- Annia & Julia Quo Soranus ------------------
      {
        id: 'Ghimlyt Dark Annia Angry Salamander',
        type: 'StartsUsing',
        netRegex: { id: '372C', source: 'Annia Quo Soranus', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Off Line AoE (Angry Salamander)!' },
        },
      },
      {
        id: 'Ghimlyt Dark Julia Commence Air Strike',
        type: 'StartsUsing',
        netRegex: { id: '3716', source: 'Julia Quo Soranus', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ceruleum Canisters Dropping — Move Far Away!' },
        },
      },
      {
        id: 'Ghimlyt Dark Annia Roundhouse',
        type: 'StartsUsing',
        netRegex: { id: '3718', source: 'Annia Quo Soranus', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Out of Boss Circle (Roundhouse)!' },
        },
      },
      {
        id: 'Ghimlyt Dark Annia Stunning Sweep',
        type: 'StartsUsing',
        netRegex: { id: '3712', source: 'Annia Quo Soranus', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Out of Boss Circle (Stunning Sweep)!' },
        },
      },
      {
        id: 'Ghimlyt Dark Julia The Order',
        type: 'StartsUsing',
        netRegex: { id: ['3713', '3714', '39BA'], source: 'Julia Quo Soranus', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Duo Combo — Watch Cross Lines & Safe Quadrants!' },
        },
      },
      {
        id: 'Ghimlyt Dark Annia Order To Fire',
        type: 'StartsUsing',
        netRegex: { id: ['372D', '372E'], source: 'Annia Quo Soranus', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Missile Ground Circles' },
        },
      },
      {
        id: 'Ghimlyt Dark Duo Quaternity',
        type: 'StartsUsing',
        netRegex: { id: ['3733', '3989'], source: 'Soranus Duo', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Cross Line AoEs (Quaternity)!' },
        },
      },
      {
        id: 'Ghimlyt Dark Duo Crossbones',
        type: 'StartsUsing',
        netRegex: { id: '3C80', source: 'Soranus Duo', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Diagonal X-Line AoEs (Crossbones)!' },
        },
      },
      {
        id: 'Ghimlyt Dark Duo Crosshatch',
        type: 'StartsUsing',
        netRegex: { id: '371B', source: 'Annia Quo Soranus', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Crosshatch Incoming — Dodge Criss-Cross Arena Dashes!' },
        },
      },
      {
        id: 'Ghimlyt Dark Annia Artificial Boost',
        type: 'StartsUsing',
        netRegex: { id: '3730', source: 'Annia Quo Soranus', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Powering Up — Prepare to Burn Imperial Authority!' },
        },
      },
      {
        id: 'Ghimlyt Dark Annia Imperial Authority',
        type: 'StartsUsing',
        netRegex: { id: '3732', source: 'Annia Quo Soranus', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage Cast (Imperial Authority) — Burn Boss Down Now!' },
        },
      },
    ],
  });
})();
