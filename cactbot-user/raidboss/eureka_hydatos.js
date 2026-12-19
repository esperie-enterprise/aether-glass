// Actionable mechanic/strategy overlay for The Forbidden Land, Eureka Hydatos — Baldesion Arsenal (ZoneId: 827)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timelines remain untouched.
// All ability IDs verified directly from upstream eureka_hydatos.ts and eureka_hydatos.txt.

(() => {
  Options.Triggers.push({
    id: 'TheForbiddenLandEurekaHydatos',
    zoneId: ZoneId.TheForbiddenLandEurekaHydatos ?? 827,
    mergeWithUpstream: true,
    triggers: [
      // --- Art (West Branch) ---
      {
        id: 'BA Art Acallam Na Senorach Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3935', source: 'Art', capture: false },
        condition: (data) => data.side === 'west',
        response: Responses.aoe(),
      },

      // --- Owain (East Branch) ---
      {
        id: 'BA Owain Acallam Na Senorach Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3946', source: 'Owain', capture: false },
        condition: (data) => data.side === 'east',
        response: Responses.aoe(),
      },
      {
        id: 'BA Owain Spiritcull Overlay',
        type: 'StartsUsing',
        netRegex: { id: '393E', source: 'Owain', capture: false },
        condition: (data) => data.side === 'east',
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Prepare for Spreads & Dorito Stacks' },
        },
      },

      // --- Raiden ---
      {
        id: 'BA Raiden Spirits of the Fallen Overlay',
        type: 'StartsUsing',
        netRegex: { id: '387A', source: 'Raiden', capture: false },
        condition: (data) => data.sealed,
        response: Responses.aoe(),
      },
      {
        id: 'BA Raiden Thundercall Overlay',
        type: 'StartsUsing',
        netRegex: { id: '387F', source: 'Raiden', capture: false },
        condition: (data) => data.sealed,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Outer Ring Electrified — Stay Away from Wall' },
        },
      },
      {
        id: 'BA Raiden Ultimate Zantetsuken Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3878', source: 'Raiden', capture: false },
        condition: (data) => data.sealed,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Kill Lightning Spears Before Cast Finishes!' },
        },
      },
      {
        id: 'BA Raiden Booming Lament Overlay',
        type: 'StartsUsing',
        netRegex: { id: '387D', source: 'Raiden', capture: false },
        condition: (data) => data.sealed,
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Targeted Circle AoE' },
        },
      },
      {
        id: 'BA Raiden Cloud to Ground Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3870', source: 'Raiden', capture: false },
        condition: (data) => data.sealed,
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Exaflares — Dodge Into Cleared Path' },
        },
      },
      {
        id: 'BA Raiden Bitter Barbs Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3874', source: 'Raiden', capture: false },
        condition: (data) => data.sealed,
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tethers — Run Apart to Break Chains' },
        },
      },

      // --- Absolute Virtue ---
      {
        id: 'BA AV Medusa Javelin Overlay',
        type: 'StartsUsing',
        netRegex: { id: '379B', source: 'Absolute Virtue', capture: false },
        condition: (data) => data.sealed,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Wide Cone Cleave' },
        },
      },
      {
        id: 'BA AV Explosive Impulse Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['3793', '3794'], source: ['Relative Virtue', 'Absolute Virtue'], capture: false },
        condition: (data) => data.sealed,
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Proximity AoE — Move Away from Markers' },
        },
      },
      {
        id: 'BA AV Meteor Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '396C', source: 'Absolute Virtue', capture: false },
        condition: (data) => data.sealed,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage — Burn Boss!' },
        },
      },

      // --- Proto Ozma ---
      {
        id: 'BA Ozma Holy Knockback Overlay',
        type: 'StartsUsing',
        netRegex: { id: '37A9', source: 'Proto Ozma', capture: false },
        condition: (data) => data.sealed,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback — Arms Length / Stand Close to Ozma' },
        },
      },
      {
        id: 'BA Ozma Shooting Star Knockback Overlay',
        type: 'StartsUsing',
        netRegex: { id: '37B7', source: 'Proto Ozma', capture: false },
        condition: (data) => data.sealed,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Big Knockback — Arms Length / Hug Button Toward Ozma' },
        },
      },
      {
        id: 'BA Ozma Shooting Star Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '396D', source: 'Proto Ozma', capture: false },
        condition: (data) => data.sealed,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage — Burn Boss!' },
        },
      },
    ],
  });
})();
