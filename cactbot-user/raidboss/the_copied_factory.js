// Actionable mechanic/strategy overlay for The Copied Factory (ZoneId: 882)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timelines remain untouched.
// All ability IDs verified directly from upstream the_copied_factory.ts and the_copied_factory.txt.

(() => {
  Options.Triggers.push({
    id: 'TheCopiedFactory',
    zoneId: ZoneId.TheCopiedFactory ?? 882,
    mergeWithUpstream: true,
    triggers: [
      // --- Serial-Jointed Command Model ---
      {
        id: 'Copied Serial Systematic Siege Overlay',
        type: 'StartsUsing',
        netRegex: { id: '48B2', source: 'Serial-Jointed Command Model', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Edge Adds — Dodge Orb Lanes' },
        },
      },
      {
        id: 'Copied Serial Energy Bombardment Overlay',
        type: 'StartsUsing',
        netRegex: { id: '48B8', source: 'Serial-Jointed Command Model', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Ground Circles' },
        },
      },
      {
        id: 'Copied Serial Systematic Targeting Overlay',
        type: 'StartsUsing',
        netRegex: { id: '48C4', source: 'Serial-Jointed Command Model', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tracking Lasers — Move Away from Party' },
        },
      },
      {
        id: 'Copied Serial Systematic Airstrike Overlay',
        type: 'StartsUsing',
        netRegex: { id: '48B9', source: 'Serial-Jointed Command Model', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Moving Airstrike Lines' },
        },
      },
      {
        id: 'Copied Serial Systematic Suppression Overlay',
        type: 'StartsUsing',
        netRegex: { id: '48C6', source: 'Serial-Jointed Command Model', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Edge Lasers Incoming — Watch Add Positions' },
        },
      },
      {
        id: 'Copied Serial Energy Ring Overlay',
        type: 'StartsUsing',
        netRegex: { id: '48BB', source: 'Serial-Jointed Command Model', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Out => In (Expanding Rings)' },
        },
      },

      // --- Hobbes ---
      {
        id: 'Copied Hobbes Ring Laser Overlay',
        type: 'StartsUsing',
        netRegex: { id: '47FF', source: 'Hobbes', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Concentric Ring Lasers (Step Into Exploded)' },
        },
      },

      // --- Goliath Tank & Flight Unit Minibosses ---
      {
        id: 'Copied Goliath Energy Ring Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4932', source: 'Goliath Tank', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Expanding Energy Rings' },
        },
      },
      {
        id: 'Copied Flight Unit Area Bombing Maneuver Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4942', source: 'Flight Unit', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Carpet Bombing AoEs' },
        },
      },
      {
        id: 'Copied Flight Unit Lightfast Blade Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4940', source: 'Flight Unit', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Behind Flight Unit (Wide Cleave)' },
        },
      },

      // --- Engels ---
      {
        id: 'Copied Engels Surface Missile Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4733', source: 'Engels', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Ground Missiles => Watch Next Smash' },
        },
      },
      {
        id: 'Copied Engels Wide-Angle Diffuse Laser Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4740', source: 'Engels', capture: false },
        response: Responses.bigAoe(),
      },
      {
        id: 'Copied Engels Area Bombardment Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4750', source: 'Engels', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Ground Bombardment + Wall Saws' },
        },
      },
      {
        id: 'Copied Engels Crushing Wheel Overlay',
        type: 'StartsUsing',
        netRegex: { id: '474B', source: ['Marx L', 'Marx R'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Kill Marx Claws Fast (Crushing Wheel!)' },
        },
      },

      // --- 9S-Operated Walking Fortress ---
      {
        id: 'Copied 9S Ground-To-Ground Missile Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['48F8', '4974'], source: '9S-Operated Walking Fortress', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Ground Missiles' },
        },
      },
      {
        id: 'Copied 9S Undock Overlay',
        type: 'Ability',
        netRegex: { id: ['48D5', '4B37'], source: '9S-Operated Walking Fortress', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Undock — Watch Flight Unit Divebomb Lanes!' },
        },
      },
      {
        id: 'Copied 9S Anti-Personnel Missile Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4B11', source: '9S-Operated Walking Fortress', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread / Dodge Missiles' },
        },
      },
    ],
  });
})();
