// Supplemental strategy triggers for The Weeping City of Mhach (ZoneId: 556)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream weeping_city.ts and weeping_city.txt.

(() => {
  Options.Triggers.push({
    id: 'TheWeepingCityOfMhach',
    zoneId: ZoneId.TheWeepingCityOfMhach ?? 556,
    mergeWithUpstream: true,
    triggers: [
      // ===================== ARACHNE EVE =====================
      {
        id: 'Weeping City Silken Spray',
        type: 'StartsUsing',
        netRegex: { id: '1824', source: 'Arachne Eve', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Silken Spray (Rear Cone) — Move Away from Behind Boss!' },
        },
      },
      {
        id: 'Weeping City Tremblor',
        type: 'Ability',
        netRegex: { id: '1837', source: 'Arachne Eve', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tremblor x3 — Heal & Move to Outer Edge for Pitfall!' },
        },
      },
      {
        id: 'Weeping City Widows Embrace',
        type: 'Ability',
        netRegex: { id: '1888', source: 'Arachne Eve', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Leave Webs -> Move to Edge (Pitfall Incoming!)' },
        },
      },
      {
        id: 'Weeping City Pitfall',
        type: 'StartsUsing',
        netRegex: { id: ['1825', '1845'], source: 'Arachne Eve', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Pitfall (Proximity AoE) — Get to Outer Edge!' },
        },
      },
      {
        id: 'Weeping City Implosion',
        type: 'StartsUsing',
        netRegex: { id: '1833', source: 'Arachne Eve', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },

      // ===================== FORGALL =====================
      {
        id: 'Weeping City Megiddo Flame',
        type: 'StartsUsing',
        netRegex: { id: '17C0', source: 'Forgall', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Megiddo Flame — Dodge Line AoEs!' },
        },
      },
      {
        id: 'Weeping City Evil Mist',
        type: 'StartsUsing',
        netRegex: { id: '17C5', source: 'Forgall', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'Weeping City Necropurge',
        type: 'StartsUsing',
        netRegex: { id: ['17BE', '17BF'], source: 'Forgall', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Green Puddles Spawning — Avoid (Step in ONE for Mega Death)' },
        },
      },
      {
        id: 'Weeping City Mana Explosion',
        type: 'StartsUsing',
        netRegex: { id: '17C8', source: 'Forgall', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },

      // ===================== OZMA =====================
      {
        id: 'Weeping City Black Hole',
        type: 'StartsUsing',
        netRegex: { id: '1800', source: 'Ozma', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Black Hole Intermission — Stand on Pads, Kill Echoes, Look Away from Assimilation!' },
        },
      },
      {
        id: 'Weeping City Holy',
        type: 'StartsUsing',
        netRegex: { id: '182E', source: 'Ozma', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Holy (Raidwide + Knockback) — Stay Center / Arm\'s Length!' },
        },
      },

      // ===================== CALOFISTERI =====================
      {
        id: 'Weeping City Dancing Mad Intermission',
        type: 'Ability',
        netRegex: { id: '1818', source: 'Calofisteri', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bijou Phase — Burn Hair Crystals Fast & Dodge Sky Lasers!' },
        },
      },
    ],
  });
})();
