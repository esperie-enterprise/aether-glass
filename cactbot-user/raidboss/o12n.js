// Supplemental strategy triggers for Alphascape V4.0 (O12N, ZoneId: 801)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream o12n.ts and o12n.txt.

(() => {
  Options.Triggers.push({
    id: 'AlphascapeV40',
    zoneId: ZoneId.AlphascapeV40 ?? 801,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'O12N Program Alpha',
        type: 'StartsUsing',
        netRegex: { id: '3308', source: 'Omega-M', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread (Floodlight) => Stack (Spotlight)!' },
        },
      },
      {
        id: 'O12N Efficient Bladework Cast',
        type: 'StartsUsing',
        netRegex: { id: '32FF', source: 'Omega-M', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Out of Omega-M Circle (Efficient Bladework)!' },
        },
      },
      {
        id: 'O12N Subject Simulation F',
        type: 'StartsUsing',
        netRegex: { id: '32F1', source: 'Omega-M', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Swapping to Omega-F — Prepare for Center Knockback (Discharger)!' },
        },
      },
      {
        id: 'O12N Optimized Blizzard III',
        type: 'StartsUsing',
        netRegex: { id: '3303', source: ['Omega', 'Omega-M'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Off Cross Line AoE (Optimized Blizzard III)!' },
        },
      },
      {
        id: 'O12N Synthetic Blades',
        type: 'StartsUsing',
        netRegex: { id: '3301', source: ['Omega', 'Omega-M'], capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Blades Equipped — Superliminal Steel Soon (Front/Back Safe)!' },
        },
      },
      {
        id: 'O12N Superliminal Steel',
        type: 'StartsUsing',
        netRegex: { id: '3305', source: ['Omega', 'Omega-M'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Go Front or Back of Omega-F (Side Cleaves)!' },
        },
      },
      {
        id: 'O12N Synthetic Shield',
        type: 'StartsUsing',
        netRegex: { id: '32FD', source: 'Omega-M', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Shield Equipped — Beyond Strength Donut Soon (Get Under Omega-M)!' },
        },
      },
      {
        id: 'O12N Beyond Strength',
        type: 'StartsUsing',
        netRegex: { id: '3300', source: 'Omega-M', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Under Omega-M (Beyond Strength Donut)!' },
        },
      },
      {
        id: 'O12N Optimized Passage Of Arms',
        type: 'StartsUsing',
        netRegex: { id: '3316', source: 'Omega-M', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Split Phase Beginning — Tanks Separate Omega-M & Omega-F!' },
        },
      },
      {
        id: 'O12N Suppression',
        type: 'StartsUsing',
        netRegex: { id: '331E', source: 'Omega-M', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Find Optical Eye on Edge — Dodge Wide Center Laser!' },
        },
      },
      {
        id: 'O12N Optical Laser',
        type: 'StartsUsing',
        netRegex: { id: '3320', source: 'Optical Unit', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Out of Optical Eye Laser Lane!' },
        },
      },
      {
        id: 'O12N Optimized Sagittarius Arrow',
        type: 'StartsUsing',
        netRegex: { id: '3323', source: 'Omega-M', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Off Wide Line Beam (Sagittarius Arrow)!' },
        },
      },
    ],
  });
})();
