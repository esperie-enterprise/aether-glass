// Actionable gap-fill overlay for The Tower of Babil (ZoneId: 969)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline stay intact.
// All ability IDs verified directly from upstream the_tower_of_babil.ts and the_tower_of_babil.txt.

(() => {
  Options.Triggers.push({
    id: 'TheTowerOfBabil',
    zoneId: ZoneId.TheTowerOfBabil ?? 969,
    mergeWithUpstream: true,
    triggers: [
      // ------------------------- Barnabas --------------------------
      {
        id: 'Tower Of Babil Barnabas Thundercall',
        type: 'StartsUsing',
        netRegex: { id: '62ED', source: 'Barnabas', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Thunderballs Spawning — Stand in Middle Ring for Next Out',
          },
        },
      },

      // ------------------------- Dr. Lugae -------------------------
      {
        id: 'Tower Of Babil Lugae Magitek Missile',
        type: 'Ability',
        netRegex: { id: '62F6', source: 'Lugae', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Baited Ground Missiles',
          },
        },
      },
      {
        id: 'Tower Of Babil Lugae Magitek Ray',
        type: 'StartsUsing',
        netRegex: { id: '62FC', source: 'Lugae', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Frontal Line Laser',
          },
        },
      },

      // --------------------------- Anima ---------------------------
      {
        id: 'Tower Of Babil Anima Pater Patriae',
        type: 'StartsUsing',
        netRegex: { id: '6306', source: 'Anima', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Go to Sides (Wide Center Line AoE)',
          },
        },
      },
      {
        id: 'Tower Of Babil Anima Imperatum',
        type: 'StartsUsing',
        netRegex: { id: '6309', source: 'Anima', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Heavy Raidwide + Phase Transition — Mitigate',
          },
        },
      },
      {
        id: 'Tower Of Babil Anima Obliviating Claw',
        type: 'Ability',
        netRegex: { id: '630C', source: 'Iron Nail', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Falling Nails — Track First Dash Lane',
          },
        },
      },
      {
        id: 'Tower Of Babil Anima Charnel Claw',
        type: 'Ability',
        netRegex: { id: '630D', source: 'Iron Nail', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Claws Dashing — Move Into Safe Lane',
          },
        },
      },
      {
        id: 'Tower Of Babil Anima Oblivion',
        type: 'StartsUsing',
        netRegex: { id: '630F', source: 'Anima', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Heavy Raidwide — Mitigate & Heal',
          },
        },
      },
      {
        id: 'Tower Of Babil Anima Erupting Pain',
        type: 'StartsUsing',
        netRegex: { id: ['6307', '6308'], source: 'Anima', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Spread — Expanding Circles on Everyone',
          },
        },
      },
    ],
  });
})();
