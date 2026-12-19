// Supplemental strategy triggers for Alphascape V4.0 (Savage) (O12S - Omega-M/F & Final Omega, ZoneId: 805)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream o12s.ts and o12s.txt.

(() => {
  Options.Triggers.push({
    id: 'AlphascapeV40Savage',
    zoneId: ZoneId.AlphascapeV40Savage ?? 805,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'O12S Suppression Optical Laser',
        type: 'Ability',
        netRegex: { id: ['3345', '3346', '3347', '3349', '334A'], source: ['Omega-M', 'Omega', 'Optical Unit'], capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Optical Laser — Check Outer Eye & Dodge Wide Arena Beam!' },
        },
      },
      {
        id: 'O12S Efficient Bladework',
        type: 'Ability',
        netRegex: { id: ['3329', '332A'], source: 'Omega-M', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Efficient Bladework — Get Out of Omega-M!' },
        },
      },
      {
        id: 'O12S Firewall',
        type: 'Ability',
        netRegex: { id: '3339', source: 'Omega', capture: false },
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Firewall — Split to Assigned Omega-M / Omega-F Boss!' },
        },
      },
      {
        id: 'O12S Fundamental Synergy',
        type: 'Ability',
        netRegex: { id: '333D', source: 'Omega', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Fundamental Synergy — Check Number/Symbol Partner & Prepare Electric Slide!' },
        },
      },
      {
        id: 'O12S Operational Synergy',
        type: 'Ability',
        netRegex: { id: '3341', source: 'Omega', capture: false },
        suppressSeconds: 8,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Operational Synergy — Prepare for Blizzard Cross & Fire Spread!' },
        },
      },
      {
        id: 'O12S Optimized Blizzard III',
        type: 'Ability',
        netRegex: { id: ['3332', '3333'], source: 'Omega', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Optimized Blizzard III — Dodge Cardinal Cross (Go Diagonals)!' },
        },
      },
      {
        id: 'O12S Optimized Fire III',
        type: 'Ability',
        netRegex: { id: ['3335', '3336', '3379'], source: ['Omega-M', 'Omega'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Optimized Fire III — Spread Out!' },
        },
      },
      {
        id: 'O12S Cosmo Memory Variant',
        type: 'Ability',
        netRegex: { id: ['3343', '33EC'], source: 'Omega', capture: false },
        suppressSeconds: 6,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Cosmo Memory — Tank LB3 / Heavy Mitigation!' },
        },
      },
      {
        id: 'O12S Savage Wave Cannon',
        type: 'Ability',
        netRegex: { id: '336D', source: 'Omega', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Savage Wave Cannon — Heavy Tankbuster on Marked Tank!' },
        },
      },
      {
        id: 'O12S Patch',
        type: 'Ability',
        netRegex: { id: '3376', source: 'Omega', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Patch — Break Tethers One at a Time (Magic Vuln)!' },
        },
      },
      {
        id: 'O12S Hello World',
        type: 'Ability',
        netRegex: { id: '336E', source: 'Omega', capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Hello, World — Heavy Raidwide + Debuff Roles Assigned!' },
        },
      },
      {
        id: 'O12S Critical Error',
        type: 'Ability',
        netRegex: { id: ['337E', '3373'], source: 'Omega', capture: false },
        suppressSeconds: 6,
        response: Responses.bigAoe(),
      },
      {
        id: 'O12S Index And Archive Peripheral',
        type: 'Ability',
        netRegex: { id: '339A', source: 'Omega', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Index & Archive Peripheral — Watch Rotating Arm Lasers & Bait Puddles!' },
        },
      },
      {
        id: 'O12S Final Delta Attack',
        type: 'Ability',
        netRegex: { id: '3378', source: 'Omega', capture: false },
        suppressSeconds: 8,
        response: Responses.bigAoe(),
      },
      {
        id: 'O12S Colossal Blow',
        type: 'Ability',
        netRegex: { id: '3360', source: 'Left Arm Unit', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Colossal Blow — Dodge Glowing Left Arm Circles!' },
        },
      },
      {
        id: 'O12S Program Omega',
        type: 'Ability',
        netRegex: { id: '360A', source: 'Omega', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Program Omega — Final Phase! Prepare for Heavy Raidwides & Enrage!' },
        },
      },
      {
        id: 'O12S Ion Efflux Enrage',
        type: 'StartsUsing',
        netRegex: { id: '337C', source: 'Omega', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ion Efflux Enrage — Burn Final Omega Now!' },
        },
      },
    ],
  });
})();
