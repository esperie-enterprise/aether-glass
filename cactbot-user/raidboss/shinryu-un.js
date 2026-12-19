// Actionable gap-fill overlay for Shinryu's Domain (Unreal, ZoneId: 1372)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'ShinryusDomainUnreal',
    zoneId: ZoneId.ShinryusDomainUnreal ?? 1372,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'ShinryuUn Overlay Akh Rhai',
        type: 'StartsUsing',
        netRegex: { id: 'C451', source: 'Shinryu', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Akh Rhai — Move Out of Baited Laser Puddles!',
          },
        },
      },
      {
        id: 'ShinryuUn Overlay Ice Storm',
        type: 'StartsUsing',
        netRegex: { id: ['C44D', 'C484'], source: 'Left Wing', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Raidwide (Ice Storm) — Mitigate & Heal',
          },
        },
      },
      {
        id: 'ShinryuUn Overlay Aerial Blast',
        type: 'StartsUsing',
        netRegex: { id: 'C45A', source: 'Shinryu', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Heavy Raidwide + Center Knockback — Arm\'s Length / Stand Center',
          },
        },
      },
      {
        id: 'ShinryuUn Overlay Touchdown',
        type: 'StartsUsing',
        netRegex: { id: 'C46F', source: 'Shinryu', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Proximity Damage from Center — Move to Outer Corner & Mitigate',
          },
        },
      },
      {
        id: 'ShinryuUn Overlay Tail Spit',
        type: 'StartsUsing',
        netRegex: { id: 'C471', source: 'Shinryu', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Tail Transition Impact — Move Away from Tail & Mitigate',
          },
        },
      },
      {
        id: 'ShinryuUn Overlay Shatter',
        type: 'StartsUsing',
        netRegex: { id: 'C473', source: 'Shinryu', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Platform Shatter — Move to Safe Wing & Heal Up',
          },
        },
      },
      {
        id: 'ShinryuUn Overlay Atomic Ray',
        type: 'StartsUsing',
        netRegex: { id: 'C479', source: 'Shinryu', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Atomic Ray — Stack with Tethered Partner (4 Pairs)',
          },
        },
      },
    ],
  });
})();
