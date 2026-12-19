// Actionable gap-fill overlay for Vanguard (ZoneId: 1198)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'Vanguard',
    zoneId: ZoneId.Vanguard ?? 1198,
    mergeWithUpstream: true,
    triggers: [
      // ------------------- Vanguard Commander R8 -------------------
      {
        id: 'Vanguard VC-R8 Aerial Offensive',
        type: 'StartsUsing',
        netRegex: { id: '8EDA', source: 'Vanguard Sentry R8', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Sentry Drop Zones (Sides / Corners)',
          },
        },
      },

      // ------------------------- Protector -------------------------
      {
        id: 'Vanguard Protector Search and Destroy',
        type: 'StartsUsing',
        netRegex: { id: '9122', source: 'Protector', capture: false },
        durationSeconds: 7,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Turret Line Lasers & Ground Circles',
          },
        },
      },
      {
        id: 'Vanguard Protector Fulminous Fence',
        type: 'StartsUsing',
        netRegex: { id: '911D', source: 'Protector', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Electric Fences Spawning — Do Not Touch Barriers',
          },
        },
      },
      {
        id: 'Vanguard Protector Battery Circuit',
        type: 'StartsUsing',
        netRegex: { id: '9127', source: 'Protector', capture: false },
        durationSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Rotate With Beam — Dodge Center Pulse & Ground Circles',
          },
        },
      },
      {
        id: 'Vanguard Protector Motion Sensor',
        type: 'StartsUsing',
        netRegex: { id: '911E', source: 'Protector', capture: false },
        durationSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Turret Lines — Acceleration Bomb Incoming',
          },
        },
      },

      // ------------------ Zander the Snakeskinner ------------------
      {
        id: 'Vanguard Zander Soulbane Saber',
        type: 'StartsUsing',
        netRegex: { id: '8EDE', source: 'Zander the Snakeskinner', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Half-Room Line Cleave — Avoid Expanding Burst',
          },
        },
      },
      {
        id: 'Vanguard Zander Syntheslean',
        type: 'StartsUsing',
        netRegex: { id: '914E', source: 'Zander the Snakeskinner', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Get Behind / Flank (Wide Front Cone)',
          },
        },
      },
      {
        id: 'Vanguard Zander Syntheslither',
        type: 'StartsUsing',
        netRegex: { id: ['8EE3', '8EE8'], source: 'Zander the Snakeskinner', capture: false },
        suppressSeconds: 4,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Trace Zigzag Path — Dodge Sword Cleave Sides',
          },
        },
      },
    ],
  });
})();
