// Supplemental strategy triggers for The Swallow's Compass (ZoneId: 768)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream swallows_compass.ts and swallows_compass.txt.

(() => {
  Options.Triggers.push({
    id: 'TheSwallowsCompass',
    zoneId: ZoneId.TheSwallowsCompass ?? 768,
    mergeWithUpstream: true,
    triggers: [
      // ------------------------- Otengu --------------------------
      {
        id: 'Swallows Compass Otengu Yama-Kagura',
        type: 'StartsUsing',
        netRegex: { id: '2B96', source: 'Otengu', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Off Boss Front Line (Yama-Kagura)!' },
        },
      },
      {
        id: 'Swallows Compass Tengu Ember Flames Of Hate',
        type: 'StartsUsing',
        netRegex: { id: '2B98', source: 'Tengu Ember', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Away from Exploding Fireballs!' },
        },
      },

      // ---------------------- Daidarabotchi ----------------------
      {
        id: 'Swallows Compass Daidarabotchi Tributary',
        type: 'StartsUsing',
        netRegex: { id: '2BA0', source: 'Daidarabotchi', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Out of Water Cone AoEs (Tributary)!' },
        },
      },

      // --------------------- Qitian Dasheng ----------------------
      {
        id: 'Swallows Compass Qitian Equal Of Heaven',
        type: 'Ability',
        netRegex: { id: '2BB4', source: 'Qitian Dasheng', capture: false },
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Burn Monkey Adds Fast — Pulsing Raidwide Damage!' },
        },
      },
      {
        id: 'Swallows Compass Qitian Second Heaven',
        type: 'StartsUsing',
        netRegex: { id: '2BB1', source: 'Qitian Dasheng', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },
      {
        id: 'Swallows Compass Qitian Splitting Hairs',
        type: 'Ability',
        netRegex: { id: ['2BB2', '2BB3'], source: 'Qitian Dasheng', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Splitting — Watch Both Clones for Staffs & Tethers!' },
        },
      },
    ],
  });
})();
