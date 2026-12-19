// Actionable strategy-augmented triggers & timeline for The Dark Inside (Zodiark Normal, ZoneId: 992)
// Preserves all 3 existing upstream triggers + adds Kokytos, Esoteric Sect/Dyad, Paradeigma,
// Phlegethon, Styx, Complete Control, Astral Flow, Adikia, Triple Esoteric Ray, Astral Eclipse,
// and Trimorphos Exoterikos.
// All ability IDs verified from upstream zodiark.ts and zodiark.txt.

(() => {
  Options.Triggers.push({
    id: 'TheDarkInside',
    zoneId: ZoneId.TheDarkInside ?? 992,
    overrideTimelineFile: true,
    timelineFile: 'zodiark.txt',
    initData: () => ({}),
    triggers: [
      {
        id: 'Zodiark Kokytos',
        type: 'StartsUsing',
        netRegex: { id: ['6C27', '6C5F'], source: 'Zodiark', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'HP Drops to 1 (Kokytos) — Healers Top Party Immediately!' },
        },
      },
      {
        id: 'Zodiark Ania',
        type: 'StartsUsing',
        netRegex: { id: '6B62', source: 'Zodiark', capture: true },
        response: Responses.tankBuster(),
      },
      {
        id: 'Zodiark Esoteric Sect',
        type: 'StartsUsing',
        netRegex: { id: '67CC', source: 'Arcane Sigil', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Triangle Sigil (Wide Cone) — Hug Wall/Corner Beside Sigil!' },
        },
      },
      {
        id: 'Zodiark Esoteric Dyad',
        type: 'StartsUsing',
        netRegex: { id: '67CB', source: 'Arcane Sigil', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Square Sigil (Half-Room) — Move to Safe Half!' },
        },
      },
      {
        id: 'Zodiark Paradeigma',
        type: 'StartsUsing',
        netRegex: { id: ['67C8', '67BF'], source: 'Zodiark', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Paradeigma — Watch Behemoth Corners & Python Line Lanes' },
        },
      },
      {
        id: 'Zodiark Phlegethon',
        type: 'StartsUsing',
        netRegex: { id: ['67CF', '67D0'], source: 'Zodiark', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Phlegethon x3 — Spread & Keep Moving Out of Puddles!' },
        },
      },
      {
        id: 'Zodiark Styx',
        type: 'StartsUsing',
        netRegex: { id: ['67DA', '67DB'], source: 'Zodiark', capture: false },
        suppressSeconds: 6,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Styx x5 — Stack Together & Stay Stacked (Mitigate & Heal!)' },
        },
      },
      {
        id: 'Zodiark Complete Control',
        type: 'StartsUsing',
        netRegex: { id: '6734', source: 'Zodiark', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Phase Transition — Prepare for 90° Arena Rotations' },
        },
      },
      {
        id: 'Zodiark Astral Flow',
        type: 'StartsUsing',
        netRegex: { id: ['6EC9', '662F', '6630'], source: 'Zodiark', capture: false },
        suppressSeconds: 5,
        durationSeconds: 6,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Arena Rotating 90° — Follow Arrows to Safe Spot After Turn!' },
        },
      },
      {
        id: 'Zodiark Adikia',
        type: 'StartsUsing',
        netRegex: { id: '67D8', source: 'Zodiark', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Go Extreme North or South Edge (East/West Fist Slams!)' },
        },
      },
      {
        id: 'Zodiark Triple Esoteric Ray',
        type: 'StartsUsing',
        netRegex: { id: '67C4', source: 'Zodiark', capture: false },
        suppressSeconds: 5,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Triple Laser Lines — Stand in 2nd Lane => Step Into Cleared Lane!' },
        },
      },
      {
        id: 'Zodiark Algedon NE',
        type: 'StartsUsing',
        netRegex: { id: '67D1', source: 'Zodiark', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Go NE Corner (Diagonal Knockback Cleave!)' },
        },
      },
      {
        id: 'Zodiark Algedon NW',
        type: 'StartsUsing',
        netRegex: { id: '67D2', source: 'Zodiark', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Go NW Corner (Diagonal Knockback Cleave!)' },
        },
      },
      {
        id: 'Zodiark Astral Eclipse',
        type: 'StartsUsing',
        netRegex: { id: '67C3', source: 'Zodiark', capture: false },
        durationSeconds: 7,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Astral Eclipse — Watch Sky Star Pattern & Stand in Safe Quadrant!' },
        },
      },
      {
        id: 'Zodiark Trimorphos Exoterikos',
        type: 'StartsUsing',
        netRegex: { id: '67C2', source: 'Zodiark', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '3x Sequential Sigils — Dodge Square/Triangle Sigils in Order!' },
        },
      },
    ],
  });
})();
