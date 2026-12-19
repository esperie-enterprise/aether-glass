// Actionable mechanic/strategy overlay for The Tower at Paradigm's Breach (ZoneId: 966)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timelines remain untouched.
// All ability IDs verified directly from upstream the_tower_at_paradigms_breach.ts and .txt.

(() => {
  Options.Triggers.push({
    id: 'TheTowerAtParadigmsBreach',
    zoneId: ZoneId.TheTowerAtParadigmsBreach ?? 966,
    mergeWithUpstream: true,
    triggers: [
      // --- Knave of Hearts ---
      {
        id: 'Paradigm Knave Stacking The Deck Overlay',
        type: 'StartsUsing',
        netRegex: { id: '60F0', source: 'Copied Knave', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Watch Clone Sequence (Follow-Up Cleave / Knockback)' },
        },
      },
      {
        id: 'Paradigm Knave Spheroids Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5EA8', source: 'Knave Of Hearts', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Edge Spheroids — Dodge Cross Beams' },
        },
      },
      {
        id: 'Paradigm Knave Light Leap Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5EAE', source: 'Knave Of Hearts', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Proximity Leap — Move Away from Landing Edge' },
        },
      },

      // --- Hansel & Gretel ---
      {
        id: 'Paradigm Hansel Gretel Passing Lance Overlay',
        type: 'StartsUsing',
        netRegex: { id: '61BC', source: ['Hansel', 'Gretel'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Passing Lance — Dodge Edge Charge Lanes' },
        },
      },
      {
        id: 'Paradigm Hansel Gretel Wandering Trail Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5C5A', source: ['Hansel', 'Gretel'], capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Moving Saw Discs' },
        },
      },
      {
        id: 'Paradigm Hansel Gretel Breakthrough Overlay',
        type: 'StartsUsing',
        netRegex: { id: '61BA', source: ['Hansel', 'Gretel'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Breakthrough — Dodge Edge Charge & Knockback' },
        },
      },
      {
        id: 'Paradigm Hansel Gretel Hungry Lance Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5C71', source: ['Hansel', 'Gretel'], capture: false },
        suppressSeconds: 5,
        response: Responses.getBehind(),
      },
      {
        id: 'Paradigm Hansel Gretel Seed Of Magic Beta Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5C7C', source: ['Hansel', 'Gretel'], capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Ground AoEs (Seed of Magic)' },
        },
      },

      // --- Trash: 2P-Operated Flight Unit & Serial-Jointed Model ---
      {
        id: 'Paradigm 2P Flight Unit Lightfast Blade Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5BFE', source: '2P-Operated Flight Unit', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Behind Flight Units (Wide Cleaves)' },
        },
      },
      {
        id: 'Paradigm 2P Flight Unit Standard Laser Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5BFF', source: '2P-Operated Flight Unit', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Flight Unit Line Lasers' },
        },
      },
      {
        id: 'Paradigm Serial-Jointed High-Powered Laser Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5C09', source: 'Serial-Jointed Model', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Add Line Lasers' },
        },
      },

      // --- Red Girl ---
      {
        id: 'Paradigm Red Girl Generate Barrier Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['6004', '6005'], source: 'Red Girl', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'White / Black Barriers Spawning' },
        },
      },
      {
        id: 'Paradigm Red Girl Shockwave Overlay',
        type: 'StartsUsing',
        netRegex: { id: '600E', source: 'Red Girl', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Color Markers — Spread / Break Opposite-Color Barriers' },
        },
      },
      {
        id: 'Paradigm Red Girl Point White Black Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['601F', '6020'], source: ['White Lance', 'Black Lance'], capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Colored Lance Lines (Hide Behind Same-Color Wall)' },
        },
      },
      {
        id: 'Paradigm Red Girl Vortex Overlay',
        type: 'StartsUsing',
        netRegex: { id: '6017', source: 'Red Girl', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Center Pull — Prepare for Barriers & Meteor' },
        },
      },
      {
        id: 'Paradigm Red Girl Recreate Meteor Overlay',
        type: 'StartsUsing',
        netRegex: { id: '6147', source: 'Red Girl', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Meteor Spawning — Prepare Same-Color Barrier LOS' },
        },
      },
      {
        id: 'Paradigm Red Girl Wipe White Black Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['600C', '600D'], source: 'Red Girl', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Hide Behind Matching-Color Barrier NOW!' },
        },
      },
      {
        id: 'Paradigm Red Girl Diffuse Energy Overlay',
        type: 'StartsUsing',
        netRegex: { id: '6023', source: 'Red Girl', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Rotate with Spinning Clone Cones' },
        },
      },
      {
        id: 'Paradigm Red Girl Sublime Transcendence Overlay',
        type: 'StartsUsing',
        netRegex: { id: '620A', source: 'Red Girl', capture: false },
        response: Responses.bigAoe(),
      },
      {
        id: 'Paradigm Red Girl Childs Play Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['6024', '6025'], source: 'Red Girl', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Forced March — Check Chain Arrow & Avoid Pylons!' },
        },
      },

      // --- False Idol & Her Inflorescence ---
      {
        id: 'Paradigm False Idol Rhythm Rings Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['5BD4', '5C0B'], source: ['False Idol', 'Her Inflorescence'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Watch Edge Rings — Dodge Laser Lanes' },
        },
      },
      {
        id: 'Paradigm False Idol Seed Of Magic Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5BDE', source: 'False Idol', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Ground Circle AoEs' },
        },
      },
      {
        id: 'Paradigm False Idol Eminence Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5DD5', source: 'False Idol', capture: false },
        response: Responses.bigAoe(),
      },
      {
        id: 'Paradigm Her Inflorescence Pervasion Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5BE0', source: 'Her Inflorescence', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Floor Transparent — Watch Buildings Below' },
        },
      },
      {
        id: 'Paradigm Her Inflorescence Distortion Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['5BE9', '6058'], source: 'Her Inflorescence', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ring Debuff — Align Matching Ring Color Toward Center Waves!' },
        },
      },
      {
        id: 'Paradigm Her Inflorescence The Final Song Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5BEA', source: 'Her Inflorescence', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Final Song — Align Matching Ring Color Toward Center!' },
        },
      },
      {
        id: 'Paradigm Her Inflorescence Pillar Impact Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5BF0', source: 'Her Inflorescence', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Pillar Knockbacks (2x) — Stand Near Dropping Pillars!' },
        },
      },
      {
        id: 'Paradigm Her Inflorescence Towerfall Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['5BF3', '5BF4'], source: 'Her Inflorescence', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Towerfall — Dodge Falling Pillar Path!' },
        },
      },
    ],
  });
})();
