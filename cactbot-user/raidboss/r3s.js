// Actionable gap-fill overlay for AAC Light-heavyweight M3 (Savage, ZoneId: 1230)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'AacLightHeavyweightM3Savage',
    zoneId: ZoneId.AacLightHeavyweightM3Savage ?? 1230,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'R3S Overlay Doping Draught',
        type: 'StartsUsing',
        netRegex: { id: ['9407', '9427', '9998'], source: 'Brute Bomber', capture: true },
        infoText: (_data, matches, output) => {
          if (matches.id === '9407')
            return output.first();
          if (matches.id === '9427')
            return output.second();
          return output.final();
        },
        outputStrings: {
          first: {
            en: 'Doping Draught — Attacks Empowered with Knockback',
          },
          second: {
            en: 'Doping Draught — Prepare for 10-Hit Bombarian Special',
          },
          final: {
            en: 'Final Doping Draught — Enrage Phase Incoming!',
          },
        },
      },
      {
        id: 'R3S Overlay Final Fusedown',
        type: 'StartsUsing',
        netRegex: { id: '9406', source: 'Brute Bomber', capture: false },
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Raidwide + Short/Long Fuse Bombs — Check Debuff Timer',
          },
        },
      },
      {
        id: 'R3S Overlay Fusefield',
        type: 'StartsUsing',
        netRegex: { id: '93EE', source: 'Brute Bomber', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Raidwide + Fusefield — Short Fuses Intercept First',
          },
        },
      },
      {
        id: 'R3S Overlay Fuse or Foe',
        type: 'StartsUsing',
        netRegex: { id: '9403', source: 'Brute Bomber', capture: false },
        durationSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Fuse or Foe — Prepare for Rotating Infernal Spin',
          },
        },
      },
      {
        id: 'R3S Overlay Infernal Spin',
        type: 'StartsUsing',
        netRegex: { id: '9BAF', source: 'Brute Bomber', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Infernal Spin — Rotate with Safe Cone & Dodge Rings',
          },
        },
      },
      {
        id: 'R3S Overlay Special Bombarian Special Enrage',
        type: 'StartsUsing',
        netRegex: { id: '942B', source: 'Brute Bomber', capture: false },
        durationSeconds: 8,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Enrage (Special Bombarian Special) — Burn Boss!',
          },
        },
      },
    ],
  });
})();
