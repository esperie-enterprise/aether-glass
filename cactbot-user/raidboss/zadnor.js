// Actionable mechanic/strategy overlay for Zadnor — The Dalriada (ZoneId: 975)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timelines remain untouched.
// All ability IDs verified directly from upstream zadnor.ts and zadnor.txt.

(() => {
  Options.Triggers.push({
    id: 'Zadnor',
    zoneId: ZoneId.Zadnor ?? 975,
    mergeWithUpstream: true,
    triggers: [
      // --- The Dalriada: Sartauvoir The Inferno (Top) ---
      {
        id: 'Zadnor Sartauvoir Pyrokinesis P2 Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Sartauvoir The Inferno', id: '5E82', capture: false },
        response: Responses.aoe(),
      },
      {
        id: 'Zadnor Sartauvoir Thermal Gust Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Sartauvoir The Inferno', id: '5E74', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Line AoEs' },
        },
      },
      {
        id: 'Zadnor Sartauvoir Grand Crossflame Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Sartauvoir The Inferno', id: '5E7A', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Cross AoE — Go to Diagonals' },
        },
      },
      {
        id: 'Zadnor Sartauvoir Burn Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Sartauvoir The Inferno', id: '5E7F', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Transition AoEs — Heal Up' },
        },
      },
      {
        id: 'Zadnor Sartauvoir Immolate Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Sartauvoir The Inferno', id: '5E80', capture: false },
        response: Responses.bigAoe(),
      },

      // --- The Dalriada: 4th Legion Blackburn (Bottom 1) ---
      {
        id: 'Zadnor Blackburn Field Support Overlay',
        type: 'StartsUsing',
        netRegex: { source: '4th Legion Blackburn', id: '5F0C', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Soldiers Spawning — Watch Line AoEs' },
        },
      },
      {
        id: 'Zadnor Blackburn Surface Missile Overlay',
        type: 'StartsUsing',
        netRegex: { source: '4th Legion Blackburn', id: ['5F10', '5F11'], capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Targeted Circle AoEs' },
        },
      },

      // --- The Dalriada: 4th Legion Augur (Bottom 2) ---
      {
        id: 'Zadnor Augur Void Call Overlay',
        type: 'StartsUsing',
        netRegex: { source: '4th Legion Augur', id: '5F1E', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Serpents Spawning — Watch Knockback + Out / Donut' },
        },
      },
      {
        id: 'Zadnor Augur Flaming Cyclone Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Stormborne Zirnitra', id: '5F19', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Away from Red Serpent' },
        },
      },
      {
        id: 'Zadnor Augur 74 Degrees Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Waveborne Zirnitra', id: '5F17', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Inside Blue Serpent Donut' },
        },
      },

      // --- The Dalriada: Tamed Alkonost & Tamed Carrion Crow (Bottom 3) ---
      {
        id: 'Zadnor Alkonost Painful Gust Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Tamed Alkonost', id: '5F2C', capture: false },
        suppressSeconds: 5,
        response: Responses.getOut(),
      },
      {
        id: 'Zadnor Alkonost Frigid Pulse Overlay',
        type: 'StartsUsing',
        netRegex: { source: ['Tamed Alkonost', 'Tamed Alkonost\'s Shadow'], id: ['5F2A', '5F2D'], capture: false },
        suppressSeconds: 5,
        response: Responses.getIn(),
      },
      {
        id: 'Zadnor Alkonost Foreshadowing Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Tamed Alkonost', id: '5F30', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Watch Shadow AoEs (In / Out)' },
        },
      },
      {
        id: 'Zadnor Carrion Crow Broadside Barrage Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Tamed Carrion Crow', id: '5F25', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Half-Room Cleave — Get Behind Crow' },
        },
      },

      // --- The Dalriada: 4th-Make Cuchulainn ---
      {
        id: 'Zadnor Cuchulainn Ghastly Aura Overlay',
        type: 'StartsUsing',
        netRegex: { source: '4th-Make Cuchulainn', id: '614D', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Reversed Controls Soon — Watch Movement' },
        },
      },

      // --- The Dalriada: Saunion & Dawon The Younger ---
      {
        id: 'Zadnor Dawon Touchdown Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Dawon The Younger', id: '5DC6', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Proximity AoE — Away from Center' },
        },
      },
      {
        id: 'Zadnor Dawon Frigid Pulse Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Dawon The Younger', id: '607D', capture: false },
        response: Responses.getIn(),
      },
      {
        id: 'Zadnor Saunion Spiral Scourge Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Saunion', id: '5DB2', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Avoid Saunion Spirals' },
        },
      },
      {
        id: 'Zadnor Dawon Obey Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Dawon The Younger', id: '5DC9', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Follow Dawon Jumps — Dodge Donut / Cross' },
        },
      },
      {
        id: 'Zadnor Dawon Pentagust Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Dawon The Younger', id: '5DD1', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge 5-Way Cones' },
        },
      },

      // --- The Dalriada: The Diablo Armament ---
      {
        id: 'Zadnor Diablo Aetherochemical Laser Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'The Diablo Armament', id: ['5CA4', '5CA5'], capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Sequential Lasers — Stand in 2nd, Step Into 1st' },
        },
      },
      {
        id: 'Zadnor Diablo Ruinous Pseudomen Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'The Diablo Armament', id: '61A3', capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Trace Matching Gate Beams — Then Get Under Boss' },
        },
      },
      {
        id: 'Zadnor Diablo Magitek Bit Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'The Diablo Armament', id: '5CAC', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bits Spawning — Stand Behind Bit Arrows' },
        },
      },
      {
        id: 'Zadnor Diablo Assault Cannon Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Diabolic Bit', id: '5CAE', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Bit Line Lasers' },
        },
      },
      {
        id: 'Zadnor Diablo Light Pseudopillar Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'The Diablo Armament', id: '5CB1', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Keep Moving — Dodge Sequential Pillars' },
        },
      },
      {
        id: 'Zadnor Diablo Advanced Nox Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'The Diablo Armament', id: '5CC0', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Chasing Nox AoEs' },
        },
      },
    ],
  });
})();
