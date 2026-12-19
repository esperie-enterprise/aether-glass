// Actionable strategy-augmented triggers & timeline for Sohm Al (ZoneId: 1064)
// Preserves 100% of upstream sohm_al.ts triggers and adds full boss callouts.
// All ability IDs, headmarker IDs, and combatant names verified from upstream sohm_al.ts & sohm_al.txt.

(() => {
  Options.Triggers.push({
    id: 'SohmAl',
    zoneId: ZoneId.SohmAl ?? 1064,
    overrideTimelineFile: true,
    timelineFile: 'sohm_al.txt',
    initData: () => ({}),
    timelineTriggers: [
      {
        id: 'Sohm Al Raskovnik Bloody Caress',
        regex: /Bloody Caress/,
        beforeSeconds: 4,
        response: Responses.tankBuster('info'),
      },
      {
        id: 'Sohm Al Myath Third Leg Forward',
        regex: /Third Leg Forward/,
        beforeSeconds: 4,
        response: Responses.tankBuster('info'),
      },
      {
        id: 'Sohm Al Tioman Abyssic Buster',
        regex: /Abyssic Buster/,
        beforeSeconds: 4,
        response: Responses.tankCleave(),
      },
    ],
    triggers: [
      // ----------------------- Raskovnik ------------------------
      {
        id: 'Sohm Al Raskovnik Acid Rain',
        type: 'StartsUsing',
        netRegex: { id: 'ED7', source: 'Raskovnik', capture: false },
        suppressSeconds: 3,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Out of Ground Circles (Acid Rain)' },
        },
      },
      {
        id: 'Sohm Al Raskovnik Phytobeam',
        type: 'StartsUsing',
        netRegex: { id: 'ED5', source: 'Raskovnik', capture: false },
        suppressSeconds: 3,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Line AoE (Phytobeam) — Step Aside' },
        },
      },
      {
        id: 'Sohm Al Raskovnik Sweet Scent',
        type: 'StartsUsing',
        netRegex: { id: '1395', source: 'Raskovnik', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Kill Hornets ASAP Before Boss Eats Them' },
        },
      },
      {
        id: 'Sohm Al Raskovnik Floral Trap',
        type: 'StartsUsing',
        netRegex: { id: '1391', source: 'Raskovnik', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Pull-In (Floral Trap) — Run Out Immediately After!' },
        },
      },
      {
        id: 'Sohm Al Raskovnik Flower Devour',
        type: 'StartsUsing',
        netRegex: { id: '1392', source: 'Raskovnik', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Out of Boss (Flower Devour)' },
        },
      },
      {
        id: 'Sohm Al Raskovnik Spit',
        type: 'StartsUsing',
        netRegex: { id: '1393', source: 'Raskovnik', capture: false },
        response: Responses.aoe(),
      },
      {
        id: 'Sohm Al Raskovnik Leafstorm',
        type: 'StartsUsing',
        netRegex: { id: 'ED6', source: 'Raskovnik', capture: false },
        response: Responses.aoe(),
      },

      // ------------------------- Myath --------------------------
      {
        id: 'Sohm Al Myath Overbite',
        type: 'StartsUsing',
        netRegex: { id: 'EDB', source: 'Myath' },
        response: Responses.tankBuster(),
      },
      {
        id: 'Sohm Al Myath Razor Scales',
        type: 'StartsUsing',
        netRegex: { id: 'EDC', source: 'Myath', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Frontal Cone (Razor Scales) — Stay Behind Boss' },
        },
      },
      {
        id: 'Sohm Al Myath Primordial Roar',
        type: 'StartsUsing',
        netRegex: { id: 'EE2', source: 'Myath', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide AoE — Slimes Spawning (Red=Stack, Blue=Spread)' },
        },
      },
      {
        id: 'Sohm Al Myath Stack',
        type: 'HeadMarker',
        netRegex: { id: '003E' },
        response: Responses.stackMarkerOn(),
      },
      {
        id: 'Sohm Al Myath Spread',
        type: 'HeadMarker',
        netRegex: { id: '008C' },
        condition: Conditions.targetIsYou(),
        response: Responses.spread(),
      },
      {
        id: 'Sohm Al Myath Chyme',
        type: 'AddedCombatant',
        netRegex: { name: 'Chyme Of The Mountain', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Kill Chyme of the Mountain Add ASAP!' },
        },
      },

      // ------------------------- Tioman -------------------------
      {
        id: 'Sohm Al Tioman Chaos Blast',
        type: 'StartsUsing',
        netRegex: { id: 'EE5', source: 'Tioman', capture: false },
        suppressSeconds: 3,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Circle + Cross Line AoEs (Chaos Blast)' },
        },
      },
      {
        id: 'Sohm Al Tioman Comet',
        type: 'StartsUsing',
        netRegex: { id: 'EE6', source: 'Tioman', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Comets Incoming — Marked Players Drop at Outer Edge' },
        },
      },
      {
        id: 'Sohm Al Tioman Meteor',
        type: 'HeadMarker',
        netRegex: { id: '0007' },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Comet on YOU — Drop at Edge, Then Run Far Away!' },
        },
      },
      {
        id: 'Sohm Al Tioman Meteor Impact',
        type: 'StartsUsing',
        netRegex: { id: '1387', source: 'Tioman', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Far Away from Comets (Proximity Blast)' },
        },
      },
      {
        id: 'Sohm Al Tioman Heavensfall',
        type: 'StartsUsing',
        netRegex: { id: 'EE7', source: 'Tioman', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Wing Phase — Burn Both Wings & Dodge Ground AoEs!' },
        },
      },
      {
        id: 'Sohm Al Tioman Dark Star',
        type: 'StartsUsing',
        netRegex: { id: 'EE4', source: 'Tioman', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide AoE (Dark Star) — Mitigate & Burn Wings' },
        },
      },
    ],
  });
})();
