// Actionable mechanic/strategy overlay for The Puppets' Bunker (ZoneId: 917)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timelines remain untouched.
// All ability IDs verified directly from upstream the_puppets_bunker.ts and the_puppets_bunker.txt.

(() => {
  Options.Triggers.push({
    id: 'ThePuppetsBunker',
    zoneId: ZoneId.ThePuppetsBunker ?? 917,
    mergeWithUpstream: true,
    triggers: [
      // --- 813P-Operated Aegis Unit ---
      {
        id: 'Puppet Aegis Collider Cannons Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['507B', '507C', '507D'], source: '813P-Operated Aegis Unit', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Rotating Collider Cannons' },
        },
      },
      {
        id: 'Puppet Aegis Aerial Support Swoop Overlay',
        type: 'StartsUsing',
        netRegex: { id: '50D2', source: '813P-Operated Aegis Unit', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Watch Edge Flight Units — Dodge Swoop Lanes' },
        },
      },
      {
        id: 'Puppet Aegis Aerial Support Bombardment Overlay',
        type: 'StartsUsing',
        netRegex: { id: '50D3', source: '813P-Operated Aegis Unit', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Kill Flight Unit Adds Fast!' },
        },
      },
      {
        id: 'Puppet Aegis Flight Unit Saturation Bombing Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5097', source: 'Flight Unit', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Flight Unit Enrage — Burn Adds Now!' },
        },
      },

      // --- Light Artillery Unit x3 ---
      {
        id: 'Puppet Light Long-Barreled Laser Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5212', source: 'Light Artillery Unit', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Long-Barreled Line Lasers' },
        },
      },
      {
        id: 'Puppet Light Authorization No Restrictions Overlay',
        type: 'StartsUsing',
        netRegex: { id: '520E', source: 'Light Artillery Unit', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Ground Circles + Spread' },
        },
      },

      // --- Superior Flight Units ---
      {
        id: 'Puppet Superior Apply Shield Protocol Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['4FA6', '4FA7', '4FA8'], capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Attack Your Alliance\'s Flight Unit (A / B / C)' },
        },
      },
      {
        id: 'Puppet Superior Lethal Revolution Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4FB3', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Away from Flight Units (Huge Point-Blank AoE)' },
        },
      },
      {
        id: 'Puppet Superior Area Bombardment Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4FB7', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Ground Bomb Circles' },
        },
      },
      {
        id: 'Puppet Superior Incendiary Barrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4FAF', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Fire Puddles — Watch Sliding Swipes' },
        },
      },
      {
        id: 'Puppet Superior Anti-Personnel Missile Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4FBB', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Missiles' },
        },
      },
      {
        id: 'Puppet Superior High-Order Explosive Blast Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4FBF', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Star Bomb Line Blasts' },
        },
      },

      // --- 905P-Operated Heavy Artillery Unit ---
      {
        id: 'Puppet Heavy Energy Bombardment Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4FFB', source: '905P-Operated Heavy Artillery Unit', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Ground Circles' },
        },
      },
      {
        id: 'Puppet Heavy Impact Crusher Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4FFD', source: '905P-Operated Heavy Artillery Unit', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge 3x Boss Jumps => Get In After' },
        },
      },
      {
        id: 'Puppet Heavy Activate Suppressive Unit Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4FEE', source: '905P-Operated Heavy Artillery Unit', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bullet-Hell Orbs — Weave Through Moving Orbs' },
        },
      },

      // --- Compound 2P ---
      {
        id: 'Puppet Compound 2P Centrifugal Slice Fix Overlay',
        type: 'StartsUsing',
        netRegex: { id: '51B0', source: 'Compound 2P', capture: false },
        response: Responses.aoe(),
      },
      {
        id: 'Puppet Compound 2P Relentless Spiral Overlay',
        type: 'StartsUsing',
        netRegex: { id: '51A9', source: 'Compound 2P', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge 3x Spiral AoEs' },
        },
      },
      {
        id: 'Puppet Compound 2P Reproduce Overlay',
        type: 'StartsUsing',
        netRegex: { id: '51A1', source: 'Compound 2P', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Clones Spawning — Watch Prime Blade & Teleports' },
        },
      },
      {
        id: 'Puppet Compound 2P Forced Transfer Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['51A2', '543A'], source: 'Compound 2P', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Forced Transfer — Follow Glowing Tether Destination!' },
        },
      },
    ],
  });
})();
