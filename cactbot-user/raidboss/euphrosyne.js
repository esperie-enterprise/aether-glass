// Actionable mechanic/strategy overlay for Euphrosyne (ZoneId: 1118)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timelines remain untouched.
// All ability IDs verified directly from upstream euphrosyne.ts and euphrosyne.txt.

(() => {
  Options.Triggers.push({
    id: 'Euphrosyne',
    zoneId: ZoneId.Euphrosyne ?? 1118,
    mergeWithUpstream: true,
    triggers: [
      // --- Nophica ---
      {
        id: 'Euphrosyne Nophica Matrons Plenty Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7C08', source: 'Nophica', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Floor Changing — Flowers = Out, Grass = In' },
        },
      },
      {
        id: 'Euphrosyne Nophica Floral Haze Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7DEB', source: 'Nophica', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Forced March Debuffs — Check Facing Arrow' },
        },
      },
      {
        id: 'Euphrosyne Nophica Sowing Circle Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7C11', source: 'Nophica', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Expanding Earth Lines (Step Into Exploded)' },
        },
      },
      {
        id: 'Euphrosyne Nophica Matrons Breath Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7C1F', source: 'Nophica', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Match Flower Color (Stand in Matching Blue/Gold Ring)' },
        },
      },

      // --- Althyk & Nymeia ---
      {
        id: 'Euphrosyne Althyk Mythril Greataxe Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7A46', source: 'Althyk', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Behind Althyk (Wide Frontal Cone)' },
        },
      },
      {
        id: 'Euphrosyne Althyk Time and Tide Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7A39', source: 'Althyk', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Time Accelerated — Tethered Mechanic Resolves Early' },
        },
      },
      {
        id: 'Euphrosyne Nymeia Hydrorythmos Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7A3F', source: 'Nymeia', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Out of Center => Step In (Expanding Waves)' },
        },
      },
      {
        id: 'Euphrosyne Althyk Neikos Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7A4C', source: 'Althyk', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage — Burn Bosses!' },
        },
      },

      // --- Halone ---
      {
        id: 'Euphrosyne Halone Lochos Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7D5B', source: 'Halone', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move to Safe Quadrant (Avoid Spear Lines)' },
        },
      },
      {
        id: 'Euphrosyne Halone Will of the Fury Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7D5D', source: 'Halone', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Start In => Move Out (Contracting Rings)' },
        },
      },
      {
        id: 'Euphrosyne Halone Glacial Spear Niphas Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7D69', source: 'Glacial Spear', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Ice Circles (Kill Glacial Spear)' },
        },
      },
      {
        id: 'Euphrosyne Halone Glacial Spear Cheimon Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7D6A', source: 'Glacial Spear', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Rotate Around Glacial Spear (Spinning Cleave)' },
        },
      },
      {
        id: 'Euphrosyne Halone Furys Aegis Overlay',
        type: 'Ability',
        netRegex: { id: '7D6E', source: 'Halone', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Multi-Hit Transition Raidwide — Mitigate & Heal!' },
        },
      },
      {
        id: 'Euphrosyne Halone Chalaza Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7D65', source: 'Halone', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Moving Ice AoEs' },
        },
      },

      // --- Menphina ---
      {
        id: 'Euphrosyne Menphina Selenain Mysteria Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7ABC', source: 'Menphina', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Add Phase — Kill Ice Sprites' },
        },
      },
      {
        id: 'Euphrosyne Menphina Rise of the Twin Moons Overlay',
        type: 'StartsUsing',
        netRegex: { id: '8064', source: 'Menphina', capture: false },
        response: Responses.bigAoe(),
      },
      {
        id: 'Euphrosyne Menphina Playful Orbit Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['7BE2', '7BE3'], source: 'Menphina', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Hound Leaping — Watch Hound Claw + Boss Cleave' },
        },
      },
      {
        id: 'Euphrosyne Menphina Midnight Frost Front Unattached Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['7BE4', '7F0A', '7F0B'], source: 'Menphina', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Behind Boss (Watch Hound Cleave)' },
        },
      },
      {
        id: 'Euphrosyne Menphina Midnight Frost Back Unattached Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['7BE6', '7BE7', '7F0C', '7F0D'], source: 'Menphina', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Go Front of Boss (Watch Hound Cleave)' },
        },
      },
      {
        id: 'Euphrosyne Menphina Cratering Chill Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7BEE', source: 'Menphina', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Proximity AoE — Get Away from Impact' },
        },
      },
      {
        id: 'Euphrosyne Menphina Winter Solstice Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7BED', source: 'Menphina', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ice Floor (Slide!) — Watch Next Cleave' },
        },
      },
    ],
  });
})();
