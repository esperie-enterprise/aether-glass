// Actionable strategy-augmented triggers & timeline for Kugane Ohashi (Yojimbo / Gilgamesh, ZoneId: 806)
// Preserves all 4 upstream triggers and adds actionable callouts for dragon heads, Gekko/Kasha,
// Enchain chains, Zanma Zanmai 1 HP, Epic Stormsplitter, and all major trial mechanics.
// All ability and headmarker IDs verified from upstream yojimbo.ts & yojimbo.txt.

(() => {
  Options.Triggers.push({
    id: 'KuganeOhashi',
    zoneId: ZoneId.KuganeOhashi ?? 806,
    overrideTimelineFile: true,
    timelineFile: 'yojimbo.txt',
    initData: () => ({}),
    triggers: [
      {
        id: 'Yojimbo Wakizashi',
        type: 'StartsUsing',
        netRegex: { id: '3827', source: 'Yojimbo' },
        suppressSeconds: 4,
        response: Responses.tankBuster(),
      },
      {
        id: 'Yojimbo Inoshikacho',
        type: 'StartsUsing',
        netRegex: { id: '3829', source: 'Yojimbo', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Butterflies Spawning — Dodge Floor AoEs!' },
        },
      },
      {
        id: 'Yojimbo Metta-giri',
        type: 'StartsUsing',
        netRegex: { id: '3828', source: 'Yojimbo', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Metta-giri) — Mitigate' },
        },
      },
      {
        id: 'Yojimbo Yukikaze',
        type: 'StartsUsing',
        netRegex: { id: '3832', source: 'Yojimbo', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Ice Line Grid (Yukikaze)!' },
        },
      },
      {
        id: 'Yojimbo Gekko',
        type: 'HeadMarker',
        netRegex: { id: '0090' },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Gekko Circle on YOU — Spread, Then Step Into Spot for Kasha Donut!' },
        },
      },
      {
        id: 'Yojimbo Kasha',
        type: 'StartsUsing',
        netRegex: { id: '3834', source: ['Gilgamesh', 'Yojimbo'], capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Step Into Safe Donut Centers (Kasha)!' },
        },
      },
      {
        id: 'Yojimbo Bitter End',
        type: 'StartsUsing',
        netRegex: { id: ['31DE', '382E'], source: ['Yojimbo', 'Embodiment'], capture: false },
        suppressSeconds: 4,
        alertText: (data, _matches, output) => {
          if (data.role === 'tank')
            return output.tank();
          return output.party();
        },
        outputStrings: {
          tank: { en: 'Frontal Tank Cleave (Bitter End) — Mitigate & Face Away' },
          party: { en: 'Frontal Cleave (Bitter End) — Stay Out of Front!' },
        },
      },
      {
        id: 'Yojimbo Dorito',
        type: 'HeadMarker',
        netRegex: { id: '0037' },
        condition: Conditions.targetIsYou(),
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dorito Stack on YOU — Stack Tightly with Other Marked Players!' },
        },
      },
      {
        id: 'Yojimbo Tiny Song',
        type: 'StartsUsing',
        netRegex: { id: '3835', source: 'Yojimbo', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tiny Song — Dorito Marked Players Stack Together!' },
        },
      },
      {
        id: 'Yojimbo Dragons Lair',
        type: 'StartsUsing',
        netRegex: { id: '3836', source: 'Yojimbo', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dragon Heads Crossing — Stand in Open Gap Between Heads!' },
        },
      },
      {
        id: 'Yojimbo Dragon Night',
        type: 'StartsUsing',
        netRegex: { id: '3838', source: 'Yojimbo', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Dragon Night) — Mitigate & Heal' },
        },
      },
      {
        id: 'Yojimbo Giga Jump',
        type: 'HeadMarker',
        netRegex: { id: '0057' },
        condition: Conditions.targetIsYou(),
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Proximity Marker on YOU — Drop Far at Edge & Run Back!' },
        },
      },
      {
        id: 'Yojimbo Ame-no-Murakumo',
        type: 'StartsUsing',
        netRegex: { id: '383D', source: 'Gilgamesh', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Transition Raidwide (Ame-no-Murakumo) — Shield & Mitigate!' },
        },
      },
      {
        id: 'Yojimbo Electrogenetic Force',
        type: 'StartsUsing',
        netRegex: { id: '383F', source: 'Yojimbo', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Lightning Floor Circles (Electrogenetic Force)!' },
        },
      },
      {
        id: 'Yojimbo Enchain',
        type: 'HeadMarker',
        netRegex: { id: '0005' },
        condition: Conditions.targetIsYou(),
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enchain on YOU — Move Away from Boss to Weaken Chains!' },
        },
      },
      {
        id: 'Yojimbo Enchain Cast',
        type: 'StartsUsing',
        netRegex: { id: '3841', source: 'Yojimbo', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Iron Chains — DPS Burn Chains to Free Tanks & Healers!' },
        },
      },
      {
        id: 'Yojimbo Hells Gate',
        type: 'StartsUsing',
        netRegex: { id: '3842', source: 'Yojimbo', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Finish Breaking Iron Chains Before Hell\'s Gate Finishes!' },
        },
      },
      {
        id: 'Yojimbo Masamune',
        type: 'StartsUsing',
        netRegex: { id: '3843', source: 'Yojimbo', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Straight Line Charge (Masamune)!' },
        },
      },
      {
        id: 'Yojimbo Zanma Zanmai',
        type: 'StartsUsing',
        netRegex: { id: '3844', source: 'Yojimbo', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Party Dropping to 1 HP (Zanma Zanmai) — Healers Top Up Fast!' },
        },
      },
      {
        id: 'Yojimbo Epic Stormsplitter',
        type: 'StartsUsing',
        netRegex: { id: '3845', source: 'Yojimbo', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Center Blue Line First => Step Into Center Safe Strip!' },
        },
      },
    ],
  });
})();
