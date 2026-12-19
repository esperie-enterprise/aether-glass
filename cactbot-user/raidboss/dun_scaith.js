// Supplemental strategy triggers for Dun Scaith (ZoneId: 627)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream dun_scaith.ts and dun_scaith.txt.

(() => {
  Options.Triggers.push({
    id: 'DunScaith',
    zoneId: ZoneId.DunScaith ?? 627,
    mergeWithUpstream: true,
    triggers: [
      // ===================== DEATHGAZE HOLLOW =====================
      {
        id: 'Dun Scaith Void Blizzard III',
        type: 'StartsUsing',
        netRegex: { id: ['1C74', '1C75'], source: 'Deathgaze Hollow', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Void Blizzard III — Dodge Ice Cones into Safe Gaps!' },
        },
      },
      {
        id: 'Dun Scaith Void Aero IV',
        type: 'StartsUsing',
        netRegex: { id: ['1C7C', '1C7D'], source: 'Deathgaze Hollow', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Void Aero IV — Stand Behind Ice Pillar (Knockback)!' },
        },
      },

      // ===================== FERDIAD HOLLOW =====================
      {
        id: 'Dun Scaith Jesters Reap',
        type: 'StartsUsing',
        netRegex: { id: '1E41', source: 'Ferdiad Hollow', capture: false },
        suppressSeconds: 5,
        response: Responses.getBehind(),
      },
      {
        id: 'Dun Scaith Flameflow',
        type: 'StartsUsing',
        netRegex: { id: '1CA7', source: 'Ferdiad Hollow', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Flameflow (Raidwide) — Check Puddle Color & Mitigate!' },
        },
      },
      {
        id: 'Dun Scaith Jesters Reward',
        type: 'StartsUsing',
        netRegex: { id: '1CA3', source: 'Ferdiad Hollow', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Half-Room Cleave — Move Behind Ferdiad!' },
        },
      },
      {
        id: 'Dun Scaith Jesters Jig',
        type: 'StartsUsing',
        netRegex: { id: '1CA4', source: 'Ferdiad Hollow', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },

      // ===================== PROTO ULTIMA =====================
      {
        id: 'Dun Scaith Aetherochemical Laser',
        type: 'StartsUsing',
        netRegex: { id: ['1D96', '1D97', '1D98'], source: 'Proto Ultima', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Aetherochemical Lasers — Dodge Sequential Line AoEs!' },
        },
      },
      {
        id: 'Dun Scaith Eikonizer',
        type: 'StartsUsing',
        netRegex: { id: '1DAD', source: 'Proto Ultima', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'Dun Scaith Aetherial Pool Flare Star',
        type: 'Ability',
        netRegex: { id: '1DA3', source: 'Proto Ultima', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Flare Star Orbs — Avoid Expanding Circles!' },
        },
      },
      {
        id: 'Dun Scaith Citadel Buster',
        type: 'StartsUsing',
        netRegex: { id: '1DAB', source: 'Proto Ultima', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Citadel Buster — Get Out of Front Line!' },
        },
      },
      {
        id: 'Dun Scaith Touchdown',
        type: 'StartsUsing',
        netRegex: { id: '1D9C', source: 'Proto Ultima', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Touchdown (Proximity AoE) — Move Away from Landing Spot!' },
        },
      },
      {
        id: 'Dun Scaith Supernova Enrage',
        type: 'StartsUsing',
        netRegex: { id: '1DA9', source: 'Proto Ultima', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Supernova Enrage Casting — Burn Aether Collectors Fast!' },
        },
      },

      // ===================== SCATHACH =====================
      {
        id: 'Dun Scaith Thirty Sickles',
        type: 'StartsUsing',
        netRegex: { id: '1D31', source: 'Scathach', capture: false },
        suppressSeconds: 5,
        response: Responses.getOut(),
      },
      {
        id: 'Dun Scaith Shadesmite',
        type: 'StartsUsing',
        netRegex: { id: '1D1D', source: 'Scathach', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Shadesmite (Proximity) — Move Away from Landing Marker!' },
        },
      },
      {
        id: 'Dun Scaith Blinding Shadow',
        type: 'StartsUsing',
        netRegex: { id: '1D34', source: 'Scathach', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },

      // ===================== DIABOLOS & DIABOLOS HOLLOW =====================
      {
        id: 'Dun Scaith Diabolos Camisado',
        type: 'StartsUsing',
        netRegex: { id: '1C0D', source: 'Diabolos' },
        suppressSeconds: 5,
        response: Responses.tankBuster(),
      },
      {
        id: 'Dun Scaith Dream Shroud',
        type: 'Ability',
        netRegex: { id: '1DB1', source: 'Diabolos Hollow', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Diabolos Hollow — Burn Crit Shield & Heavy Tank Mitigation!' },
        },
      },
      {
        id: 'Dun Scaith Hollowshield',
        type: 'StartsUsing',
        netRegex: { id: '1C1E', source: 'Diabolos Hollow', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Hollowshield — Break Shield (Boss Auto-Crits Tanks!)' },
        },
      },
      {
        id: 'Dun Scaith Pavor Inanis',
        type: 'StartsUsing',
        netRegex: { id: '1C1F', source: 'Diabolos Hollow', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'Dun Scaith Hollow Terror',
        type: 'StartsUsing',
        netRegex: { id: '1C21', source: 'Diabolos Hollow', capture: false },
        suppressSeconds: 5,
        response: Responses.getIn(),
      },
      {
        id: 'Dun Scaith Double Edge',
        type: 'StartsUsing',
        netRegex: { id: '1C2B', source: 'Diabolos Hollow', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Double Edge — Heavy Boss Damage Up! Mitigate, Heal & Burn!' },
        },
      },
    ],
  });
})();
