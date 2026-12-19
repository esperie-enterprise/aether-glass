// Actionable gap-fill overlay for Dohn Mheg (ZoneId: 821)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream dohn_mheg.ts and dohn_mheg.txt.

(() => {
  Options.Triggers.push({
    id: 'DohnMheg',
    zoneId: ZoneId.DohnMheg ?? 821,
    mergeWithUpstream: true,
    triggers: [
      // ------------ Boss 1: Aenc Thon, Lord of the Lingering Gaze ------------
      {
        id: 'Dohn Mheg Hydrofall Overlay',
        type: 'StartsUsing',
        netRegex: { id: '22A7', source: 'Aenc Thon, Lord of the Lingering Gaze', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Water Puddles' },
        },
      },
      {
        id: 'Dohn Mheg Laughing Leap Overlay',
        type: 'StartsUsing',
        netRegex: { id: '2294', source: 'Aenc Thon, Lord of the Lingering Gaze', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Leap Circle AoE' },
        },
      },

      // -------------------------- Boss 2: Griaule ----------------------------
      {
        id: 'Dohn Mheg Swinge Overlay',
        type: 'StartsUsing',
        netRegex: { id: '22CA', source: 'Griaule', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Behind / Sides (Frontal Cone)' },
        },
      },
      {
        id: 'Dohn Mheg Fodder Overlay',
        type: 'StartsUsing',
        netRegex: { id: '22C1', source: 'Griaule', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Intercept Sapling Tethers — Block Boss Feed!' },
        },
      },
      {
        id: 'Dohn Mheg Coiling Ivy Overlay',
        type: 'StartsUsing',
        netRegex: { id: '22C5', source: 'Griaule', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Ground Vine AoEs' },
        },
      },

      // ----------- Boss 3: Aenc Thon, Lord of the Lengthsome Gait ------------
      {
        id: 'Dohn Mheg Funambulists Fantasia Overlay',
        type: 'StartsUsing',
        netRegex: { id: '34BA', source: 'Aenc Thon, Lord of the Lengthsome Gait', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Cross Tightrope Carefully & Break Boss Shield!' },
        },
      },
      {
        id: 'Dohn Mheg Malaise Overlay',
        type: 'StartsUsing',
        netRegex: { id: '34ED', source: 'Aenc Thon, Lord of the Lengthsome Gait', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Bile Puddles' },
        },
      },
      {
        id: 'Dohn Mheg Bile Bombardment Overlay',
        type: 'StartsUsing',
        netRegex: { id: '34EE', source: 'Shade of Fear', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread / Dodge Ground Circles' },
        },
      },
      {
        id: 'Dohn Mheg Corrosive Bile Overlay',
        type: 'StartsUsing',
        netRegex: { id: '34EB', source: 'Aenc Thon, Lord of the Lengthsome Gait', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Wide Frontal Cone — Step Out of Front!' },
        },
      },
      {
        id: 'Dohn Mheg Flailing Tentacles Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3680', source: 'Aenc Thon, Lord of the Lengthsome Gait', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stand Between Tentacle Slam Lines' },
        },
      },
    ],
  });
})();
