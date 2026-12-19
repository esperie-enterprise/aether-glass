// Actionable gap-fill overlay for The Minstrel's Ballad: Hades's Elegy (Hades EX, ZoneId: 885)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream hades-ex.ts and hades-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'TheMinstrelsBalladHadessElegy',
    zoneId: ZoneId.TheMinstrelsBalladHadessElegy ?? 885,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'HadesEx Ancient Double Overlay',
        type: 'StartsUsing',
        netRegex: { id: '47A5', source: 'Hades', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ancient Double — Shadow Spread & Bad Faith Hit Twice' },
        },
      },
      {
        id: 'HadesEx Broken Faith Overlay',
        type: 'Ability',
        netRegex: { id: '47B1', source: 'Hades', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Falling Purple Orbs — Watch Safe Gaps' },
        },
      },
      {
        id: 'HadesEx Ancient Dark IV Overlay',
        type: 'StartsUsing',
        netRegex: { id: '47B7', source: 'Hades', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },
      {
        id: 'HadesEx Universal Manipulation Overlay',
        type: 'StartsUsing',
        netRegex: { id: '47C8', source: 'Ascian Prime\'s Shade', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide + Debuffs — Prepare Doom / Shriek / Circle / Lightning' },
        },
      },
      {
        id: 'HadesEx Ancient Eruption Overlay',
        type: 'Ability',
        netRegex: { id: '47D2', source: 'Ascian Prime\'s Shade', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Baited Ground Puddles (Ancient Eruption)' },
        },
      },
      {
        id: 'HadesEx Shadow Flare Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '47D4', source: 'Ascian Prime\'s Shade', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE (Ascian Prime) — Burn Boss Immediately!' },
        },
      },
      {
        id: 'HadesEx Again The Majestic Overlay',
        type: 'StartsUsing',
        netRegex: { id: '47D5', source: 'Hades', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Phase 4 Opener — Prepare for Comets & Gaol' },
        },
      },
      {
        id: 'HadesEx Again The Martyr Overlay',
        type: 'Ability',
        netRegex: { id: '47DE', source: 'Hades', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback + Fire/Ice Stacks Incoming — Check Markers' },
        },
      },
      {
        id: 'HadesEx Again The Abyssal Celebrant Overlay',
        type: 'Ability',
        netRegex: { id: '47E2', source: 'Hades', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bident + Shadow Spread + Line Stacks Incoming' },
        },
      },
      {
        id: 'HadesEx Dark Seal Overlay',
        type: 'Ability',
        netRegex: { id: '47E9', source: 'Hades', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dark Seal Portals — Dodge Expanding Circles During Stream / Purgation!' },
        },
      },
      {
        id: 'HadesEx Titanomachy Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '47EF', source: 'Hades', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE (Titanomachy) — Burn Hades Immediately!' },
        },
      },
      {
        id: 'HadesEx Life In Captivity Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4948', source: 'Hades', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Active Time Maneuver — Mash Buttons & Prepare Final Phase!' },
        },
      },
    ],
  });
})();
