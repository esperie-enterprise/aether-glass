// Actionable mechanic/strategy overlay for The Bozjan Southern Front — Castrum Lacus Litore (ZoneId: 920)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timelines remain untouched.
// All ability IDs verified directly from upstream bozjan_southern_front.ts and bozjan_southern_front.txt.

(() => {
  Options.Triggers.push({
    id: 'TheBozjanSouthernFront',
    zoneId: ZoneId.TheBozjanSouthernFront ?? 920,
    mergeWithUpstream: true,
    triggers: [
      // --- Brionac (Top Boss) ---
      {
        id: 'Bozja South Castrum Brionac Lightning Shower Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Brionac', id: '53C4', capture: false },
        condition: (data) => !data.helldiver,
        response: Responses.aoe(),
      },
      {
        id: 'Bozja South Castrum Brionac Voltstream Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Brionac', id: '51DB', capture: false },
        condition: (data) => !data.helldiver,
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Line AoEs (4x)' },
        },
      },
      {
        id: 'Bozja South Castrum Brionac Pole Shift Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Brionac', id: '51D3', capture: false },
        condition: (data) => !data.helldiver,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Orbs Swapping — Move to Final Light Orb' },
        },
      },
      {
        id: 'Bozja South Castrum Brionac Magitek Magnetism Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Brionac', id: '51D5', capture: false },
        condition: (data) => !data.helldiver,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Magnetic Tethers — Pull/Push Into Light Orb' },
        },
      },
      {
        id: 'Bozja South Castrum Brionac Polar Magnetism Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Brionac', id: '51D9', capture: false },
        condition: (data) => !data.helldiver,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Orb Swap + Magnetism — Resolve Into Final Light Orb' },
        },
      },

      // --- 4th Legion Helldiver (Bottom Boss) ---
      {
        id: 'Bozja South Castrum Helldiver Suppressive Formation Overlay',
        type: 'StartsUsing',
        netRegex: { source: '4th Legion Helldiver', id: '51F5', capture: false },
        condition: (data) => data.helldiver,
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Suppressive Line AoEs' },
        },
      },
      {
        id: 'Bozja South Castrum Helldiver Chain Cannon Overlay',
        type: 'StartsUsing',
        netRegex: { source: '4th Legion Helldiver', id: '51FB', capture: false },
        condition: (data) => data.helldiver,
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Aim Line Lasers Away from Tunnel Armor' },
        },
      },
      {
        id: 'Bozja South Castrum Helldiver Dive Formation Overlay',
        type: 'StartsUsing',
        netRegex: { source: '4th Legion Helldiver', id: '51EF', capture: false },
        condition: (data) => data.helldiver,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Soak Sequential Dive Line Stacks (3x)' },
        },
      },
      {
        id: 'Bozja South Castrum Helldiver Surface Missile Overlay',
        type: 'StartsUsing',
        netRegex: { source: '4th Legion Helldiver', id: '51F8', capture: false },
        condition: (data) => data.helldiver,
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Targeted Circle AoEs' },
        },
      },

      // --- Adrammelech ---
      {
        id: 'Bozja South Castrum Adrammelech Burst II Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Adrammelech', id: '4F8A', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Chained Lightning Orb AoEs' },
        },
      },
      {
        id: 'Bozja South Castrum Adrammelech Tornado Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Adrammelech', id: '4F8F', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Avoid Moving Tornadoes' },
        },
      },

      // --- Dawon & Lyon The Beast King ---
      {
        id: 'Bozja South Castrum Dawon Fervid Pulse Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Dawon', id: '5179', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Cross AoE — Go to Diagonals' },
        },
      },
      {
        id: 'Bozja South Castrum Dawon Frigid Pulse Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Dawon', id: '5178', capture: false },
        response: Responses.getIn(),
      },
      {
        id: 'Bozja South Castrum Dawon Obey Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Dawon', id: ['517C', '517D'], capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Follow Dawon Jumps — Dodge Cross / Donut' },
        },
      },
      {
        id: 'Bozja South Castrum Dawon Pentagust Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Dawon', id: '5176', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge 5-Way Cones' },
        },
      },
      {
        id: 'Bozja South Castrum Lyon Call Beast Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Lyon The Beast King', id: '5192', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Adds Spawning — Watch Blown Plumes' },
        },
      },
      {
        id: 'Bozja South Castrum Lyon Raging Winds Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Lyon The Beast King', id: '5164', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'Bozja South Castrum Lyon Heart of Nature Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Lyon The Beast King', id: '515E', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide — Prepare for Earth Rings / Exaflares' },
        },
      },
      {
        id: 'Bozja South Castrum Lyon Natures Pulse Overlay',
        type: 'Ability',
        netRegex: { source: 'Lyon The Beast King', id: '5161', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Step Into Center (Expanding Rings)' },
        },
      },
      {
        id: 'Bozja South Castrum Lyon Natures Blood Overlay',
        type: 'Ability',
        netRegex: { source: 'Lyon The Beast King', id: '515F', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Travelling Earth Exaflares' },
        },
      },
    ],
  });
})();
