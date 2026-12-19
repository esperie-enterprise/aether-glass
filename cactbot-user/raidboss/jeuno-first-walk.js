// Actionable gap-fill overlay for Jeuno: The First Walk (ZoneId: 1248)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'Jeuno: The First Walk',
    zoneId: ZoneId.JeunoTheFirstWalk ?? 1248,
    mergeWithUpstream: true,
    triggers: [
      // Prishe of the Distant Chains
      {
        id: 'Jeuno First Walk Prishe Crystalline Thorns',
        type: 'StartsUsing',
        netRegex: { id: '9FF4', source: 'Prishe of the Distant Chains', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Avoid Floor Thorns — Align for Knockback',
          },
        },
      },
      // Fafnir the Forgotten
      {
        id: 'Jeuno First Walk Fafnir Hurricane Wing Outer Ring 2',
        type: 'StartsUsing',
        netRegex: { id: '9F82', source: 'Fafnir the Forgotten', capture: false },
        durationSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Rings out to in',
          },
        },
      },
      {
        id: 'Jeuno First Walk Fafnir Hurricane Wing Inner Ring 2',
        type: 'StartsUsing',
        netRegex: { id: '9F87', source: 'Fafnir the Forgotten', capture: false },
        durationSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Rings in to out',
          },
        },
      },
      {
        id: 'Jeuno First Walk Fafnir Horrid Roar Puddles',
        type: 'StartsUsing',
        netRegex: { id: '9F92', source: 'Fafnir the Forgotten', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Move Out of Puddles',
          },
        },
      },
      // Ark Angels
      {
        id: 'Jeuno First Walk Angels Tachi Yukikaze',
        type: 'StartsUsing',
        netRegex: { id: 'A079', source: 'Ark Angel GK', capture: false },
        suppressSeconds: 3,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Ice Grid Lines',
          },
        },
      },
      {
        id: 'Jeuno First Walk Angels Tachi Kasha',
        type: 'StartsUsing',
        netRegex: { id: 'A07B', source: 'Ark Angel GK', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Get Out of Big Circle!',
          },
        },
      },
      {
        id: 'Jeuno First Walk Angels Concerted Dissolution',
        type: 'StartsUsing',
        netRegex: { id: 'A07C', source: 'Ark Angel GK', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Expanding Cones',
          },
        },
      },
      {
        id: 'Jeuno First Walk Angels Lights Chain',
        type: 'StartsUsing',
        netRegex: { id: 'A07D', source: 'Ark Angel GK', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Get Inside Donut!',
          },
        },
      },
      {
        id: 'Jeuno First Walk Angels Rampage',
        type: 'StartsUsing',
        netRegex: { id: 'A070', source: 'Ark Angel MR', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Dash Lines => Out of Final Circle!',
          },
        },
      },
      {
        id: 'Jeuno First Walk Angels Cross Reaver',
        type: 'StartsUsing',
        netRegex: { id: 'A084', source: 'Ark Angel HM', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Cross AoE — Go Diagonal!',
          },
        },
      },
      {
        id: 'Jeuno First Walk Angels Mighty Strikes Clone AoEs',
        type: 'StartsUsing',
        netRegex: { id: 'A081', source: 'Ark Angel HM', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Avoid Clone Circle AoEs + Kite Tether',
          },
        },
      },
      {
        id: 'Jeuno First Walk Angels Mighty Strikes Critical Reaver',
        type: 'StartsUsing',
        netRegex: { id: 'A194', source: 'Ark Angel HM', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Multi-Hit Raidwide x4 — Mitigate & Heal!',
          },
        },
      },
      {
        id: 'Jeuno First Walk Angels Divine Dominion',
        type: 'StartsUsing',
        netRegex: { id: 'A086', source: 'Ark Angel EV', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Avoid Dominion Puddles',
          },
        },
      },
      // Shadow Lord
      {
        id: 'Jeuno First Walk Shadow Lord Nightfall',
        type: 'StartsUsing',
        netRegex: { id: 'A0B8', source: 'Shadow Lord', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Phase Transition — Prep Big Mitigation (Tera Slash Soon)',
          },
        },
      },
    ],
  });
})();
