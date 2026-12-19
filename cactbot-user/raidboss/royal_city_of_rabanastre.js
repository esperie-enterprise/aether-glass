// Supplemental strategy triggers for The Royal City of Rabanastre (ZoneId: 734)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream royal_city_of_rabanastre.ts and royal_city_of_rabanastre.txt.

(() => {
  Options.Triggers.push({
    id: 'TheRoyalCityOfRabanastre',
    zoneId: ZoneId.TheRoyalCityOfRabanastre ?? 734,
    mergeWithUpstream: true,
    triggers: [
      // ===================== MATEUS, THE CORRUPT =====================
      {
        id: 'Rab Mateus Flash-Freeze',
        type: 'StartsUsing',
        netRegex: { id: '2647', source: 'Mateus, The Corrupt', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'Rab Mateus Rebind',
        type: 'StartsUsing',
        netRegex: { id: '2635', source: 'Mateus, The Corrupt', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Flood Phase — Step on Bubbles to Clear Breathless & Kill Toads!' },
        },
      },
      {
        id: 'Rab Mateus Dualcast',
        type: 'StartsUsing',
        netRegex: { id: '263C', source: 'Mateus, The Corrupt', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dualcast — Avoid Ice Skaters & Find Blizzard IV Safe Corner!' },
        },
      },
      {
        id: 'Rab Mateus Snowpierce',
        type: 'StartsUsing',
        netRegex: { id: '2640', source: 'Icicle', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Snowpierce — Dodge Icicle Line AoEs!' },
        },
      },
      {
        id: 'Rab Mateus Dendrite',
        type: 'StartsUsing',
        netRegex: { id: '2645', source: 'Mateus, The Corrupt', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dendrite — Kill Blizzard Spheres & Dodge Ice Lines!' },
        },
      },
      {
        id: 'Rab Mateus Frostwave',
        type: 'StartsUsing',
        netRegex: { id: '2641', source: 'Mateus, The Corrupt', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },

      // ===================== HASHMAL, BRINGER OF ORDER =====================
      {
        id: 'Rab Hashmal Control Tower',
        type: 'StartsUsing',
        netRegex: { id: ['25C1', '266D'], source: 'Hashmal, Bringer Of Order', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tower Spawning — Watch Orange Cut Side & Dodge Fall!' },
        },
      },
      {
        id: 'Rab Hashmal Sanction',
        type: 'StartsUsing',
        netRegex: { id: ['25C3', '2703'], source: 'Hashmal, Bringer Of Order', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tower Falling — Move Opposite Glowing Cut Side!' },
        },
      },
      {
        id: 'Rab Hashmal Towerfall',
        type: 'StartsUsing',
        netRegex: { id: ['25C4', '25CA'], source: ['Control Tower', 'Submission Tower'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Towerfall — Get Out of Falling Tower Path!' },
        },
      },
      {
        id: 'Rab Hashmal Command Tower',
        type: 'StartsUsing',
        netRegex: { id: '25BC', source: 'Hashmal, Bringer Of Order', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Command Tower Phase — Burn Tower & Sand Spheres!' },
        },
      },
      {
        id: 'Rab Hashmal Earth Shaker',
        type: 'StartsUsing',
        netRegex: { id: '25C8', source: 'Command Tower', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Earth Shaker — Dodge Cone AoEs from Tower!' },
        },
      },
      {
        id: 'Rab Hashmal Impact',
        type: 'StartsUsing',
        netRegex: { id: '25C7', source: 'Command Tower', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'Rab Hashmal Landwaster',
        type: 'StartsUsing',
        netRegex: { id: '25C5', source: 'Hashmal, Bringer Of Order', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },
      {
        id: 'Rab Hashmal Golem Demolish',
        type: 'StartsUsing',
        netRegex: { id: '25D6', source: 'Pennantstone Golem', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },

      // ===================== ROFOCALE =====================
      {
        id: 'Rab Rofocale Crush Helm',
        type: 'StartsUsing',
        netRegex: { id: '2680', source: 'Rofocale', capture: false },
        suppressSeconds: 5,
        condition: (data) => data.role === 'tank' || data.role === 'healer',
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Multi-Hit Tankbuster (Crush Helm) — Heavy Mitigation & Heal!' },
        },
      },
      {
        id: 'Rab Rofocale Cry Of Victory',
        type: 'StartsUsing',
        netRegex: { id: ['2675', '274C'], source: 'Rofocale', capture: false },
        suppressSeconds: 5,
        response: Responses.getBehind(),
      },
      {
        id: 'Rab Rofocale Crush Weapon',
        type: 'StartsUsing',
        netRegex: { id: '2683', source: 'Rofocale', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Crush Weapon — Keep Moving Out of Chasing AoEs!' },
        },
      },
      {
        id: 'Rab Rofocale Embrace',
        type: 'StartsUsing',
        netRegex: { id: '2685', source: 'Rofocale', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Embrace — Watch & Avoid Glowing Floor Traps!' },
        },
      },
      {
        id: 'Rab Rofocale Pomp And Circumstance',
        type: 'StartsUsing',
        netRegex: { id: '268D', source: 'Rofocale', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Pomp and Circumstance (Proximity) — Move Away from Rofocale!' },
        },
      },
      {
        id: 'Rab Rofocale Dark Geas',
        type: 'StartsUsing',
        netRegex: { id: '2688', source: 'Rofocale', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dark Geas — Extinguish Dark Circles Around Arena!' },
        },
      },
      {
        id: 'Rab Rofocale Maverick',
        type: 'StartsUsing',
        netRegex: { id: ['2689', '2726', '2734'], source: 'Rofocale', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Maverick — Watch Arena Edge & Dodge Charge Lines!' },
        },
      },

      // ===================== ARGATH THADALFUS =====================
      {
        id: 'Rab Argath Crush Weapon',
        type: 'StartsUsing',
        netRegex: { id: '2628', source: 'Argath Thadalfus', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Crush Weapon — Keep Moving Out of Chasing AoEs!' },
        },
      },
      {
        id: 'Rab Argath Soulfix',
        type: 'StartsUsing',
        netRegex: { id: '262A', source: 'Argath Thadalfus', capture: false },
        suppressSeconds: 5,
        response: Responses.getOut(),
      },
      {
        id: 'Rab Argath Unrelenting',
        type: 'StartsUsing',
        netRegex: { id: '262B', source: 'Argath Thadalfus', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Unrelenting — Dodge Between Expanding Cone Waves!' },
        },
      },
      {
        id: 'Rab Argath Judgment Blade',
        type: 'StartsUsing',
        netRegex: { id: '2629', source: 'Argath Thadalfus', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'Rab Argath Gnawing Dread',
        type: 'StartsUsing',
        netRegex: { id: '2621', source: 'Argath Thadalfus', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Gnawing Dread — Spinning Arrow! Tap Movement to Steer!' },
        },
      },
      {
        id: 'Rab Argath Coldblood Hole In One',
        type: 'StartsUsing',
        netRegex: { id: '2626', source: 'Argath Thadalfus', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Coldblood — Steer Into Small Safe Circle Under Argath!' },
        },
      },
      {
        id: 'Rab Argath Coldblood Proximity',
        type: 'StartsUsing',
        netRegex: { id: '2627', source: 'Argath Thadalfus', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Coldblood (Proximity) — Move Away from Argath Landing!' },
        },
      },
      {
        id: 'Rab Argath Royal Blood',
        type: 'StartsUsing',
        netRegex: { id: '261E', source: 'Argath Thadalfus', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Royal Blood — Kill Shade Adds!' },
        },
      },
      {
        id: 'Rab Argath Empty Soul',
        type: 'StartsUsing',
        netRegex: { id: '261F', source: 'Argath Thadalfus', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Empty Soul — Burn All Void Shards Before Dark Ultima!' },
        },
      },
      {
        id: 'Rab Argath Dark Ultima',
        type: 'StartsUsing',
        netRegex: { id: '2620', source: 'Argath Thadalfus', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },
    ],
  });
})();
