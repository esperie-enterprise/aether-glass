// Actionable strategy-augmented triggers & timeline for Sigmascape V2.0 (Savage / O6S, ZoneId: 753)
// Preserves all 6 upstream triggers and adds actionable Savage callouts for every painting counter
// (Fire->Blue/Waterfall, Earth->Black/Float, Water->Yellow/Boulder, Lullaby->All 4 Siren),
// plus Poltergeist/Divine Lure, Demonic Pain tethers, Demonic Spout/Storm, Easterlies, and Last Kiss.
// All ability, effect, and headmarker IDs verified from upstream o6s.ts & o6s.txt.

(() => {
  Options.Triggers.push({
    id: 'SigmascapeV20Savage',
    zoneId: ZoneId.SigmascapeV20Savage ?? 753,
    overrideTimelineFile: true,
    timelineFile: 'o6s.txt',
    initData: () => ({
      lastKiss: undefined,
    }),
    triggers: [
      {
        id: 'O6S Demonic Howl',
        type: 'StartsUsing',
        netRegex: { id: '282B', source: 'Demon Chadarnook', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Demonic Howl) — Mitigate' },
        },
      },
      {
        id: 'O6S Demonic Shear',
        type: 'StartsUsing',
        netRegex: { id: '2829', source: 'Demon Chadarnook' },
        response: Responses.tankBuster(),
      },
      {
        id: 'O6S Possession',
        type: 'StartsUsing',
        netRegex: { id: '2803', source: 'Demon Chadarnook', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Possessing Painting — Watch Element & Grab Counter Paint!' },
        },
      },
      {
        id: 'O6S Flash Fire',
        type: 'StartsUsing',
        netRegex: { id: '280A', source: 'Portrayal of Fire', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Flash Fire — Grab BLUE Paint => Paint Waterfall (Fire Resist)!' },
        },
      },
      {
        id: 'O6S Flash Gale',
        type: 'StartsUsing',
        netRegex: { id: '2ABA', source: 'Portrayal of Wind', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Flash Gale — Stack / Mitigate Wind Damage!' },
        },
      },
      {
        id: 'O6S Storms Grip',
        type: 'AddedCombatant',
        netRegex: { name: 'The Storm\'s Grip', capture: false },
        condition: (data) => data.role === 'tank',
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Hallowed Wind Stack — Stack in Storm\'s Grip!' },
        },
      },
      {
        id: 'O6S Earthquake',
        type: 'StartsUsing',
        netRegex: { id: '2810', source: 'Portrayal of Earth', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Earthquake — Grab BLACK Paint => Paint Air Force to Float!' },
        },
      },
      {
        id: 'O6S Rock Hard',
        type: 'StartsUsing',
        netRegex: { id: '2812', source: 'Portrayal of Earth', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Rock Hard — Spread & Dodge Earth Rocks!' },
        },
      },
      {
        id: 'O6S Flash Torrent',
        type: 'StartsUsing',
        netRegex: { id: ['2AB9', '280C'], source: ['Portrayal of Water', 'Demon Chadarnook'], capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Water Wave (Flash Torrent) — Grab YELLOW Paint => Hide Behind Boulder!' },
        },
      },
      {
        id: 'O6S Demonic Wave',
        type: 'StartsUsing',
        netRegex: { id: '2830', source: 'Portrayal of Water', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Demonic Wave — Hide Behind Yellow Boulder!' },
        },
      },
      {
        id: 'O6S Flash Flood',
        type: 'StartsUsing',
        netRegex: { id: '2AEA', source: 'Haunt', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Flash Flood — Hide Behind Yellow Boulder!' },
        },
      },
      {
        id: 'O6S Poltergeist',
        type: 'StartsUsing',
        netRegex: { id: '2824', source: 'Goddess Chadarnook', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ghosts Spawning — Tethered Healer Look AT Ghost (Turn Away for Gaze)!' },
        },
      },
      {
        id: 'O6S Divine Lure',
        type: 'StartsUsing',
        netRegex: { id: '2822', source: 'Goddess Chadarnook', capture: false },
        suppressSeconds: 4,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Look Away from Goddess (Divine Lure Gaze)!' },
        },
      },
      {
        id: 'O6S Demonic Pain',
        type: 'StartsUsing',
        netRegex: { id: '2AEC', source: ['Demon Chadarnook', 'Haunt'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tethers (Demonic Pain) — Stretch Far Apart Until Thin!' },
        },
      },
      {
        id: 'O6S Easterlies',
        type: 'AddedCombatant',
        netRegex: { name: 'Easterly', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Easterly Adds Spawning — Watch Featherlance AoEs!' },
        },
      },
      {
        id: 'O6S Featherlance',
        type: 'StartsUsing',
        netRegex: { id: '283E', source: 'Easterly', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Easterly Featherlance AoEs!' },
        },
      },
      {
        id: 'O6S Materialize',
        type: 'StartsUsing',
        netRegex: { id: '282D', source: 'Demon Chadarnook', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Haunts Materializing — Watch Active Painting & Clones!' },
        },
      },
      {
        id: 'O6S Lullaby',
        type: 'StartsUsing',
        netRegex: { id: '2828', source: 'Goddess Chadarnook', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Lullaby — All 4 Colors Paint Center Siren Sketch Now!' },
        },
      },
      {
        id: 'O6S Demonic Storm',
        type: 'StartsUsing',
        netRegex: { id: '2840', source: 'Demon Chadarnook', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Party Stack (Demonic Storm) — Stack Together!' },
        },
      },
      {
        id: 'O6S Demonic Spout',
        type: 'StartsUsing',
        netRegex: { id: ['2834', '2836'], source: 'Demon Chadarnook', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Demonic Spout — Bait Puddles Together => Move Together!' },
        },
      },
      {
        id: 'O6S Demonic Stone',
        type: 'HeadMarker',
        netRegex: { id: '0001' },
        condition: Conditions.targetIsYou(),
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '5x Chasing AoE on YOU (Demonic Stone) — Kite Cleanly Along Edge!' },
        },
      },
      {
        id: 'O6S Last Kiss Cast',
        type: 'StartsUsing',
        netRegex: { id: '2826', source: 'Demon Chadarnook', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Last Kiss Incoming — Marked DPS Pass to Off-Tank Away from Party!' },
        },
      },
      {
        id: 'O6S Last Kiss Tracker',
        type: 'HeadMarker',
        netRegex: { id: '0017' },
        run: (data, matches) => {
          data.lastKiss = matches.target;
        },
      },
      {
        id: 'O6S Last Kiss Marker',
        type: 'HeadMarker',
        netRegex: { id: '0017' },
        condition: Conditions.targetIsYou(),
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Last Kiss on YOU — Pass to Off-Tank Away from Party!' },
        },
      },
      {
        id: 'O6S Last Kiss',
        type: 'GainsEffect',
        netRegex: { effectId: '5BF' },
        condition: (data, matches) => {
          // The person who gets the marker briefly gets the effect, so don't tell them twice.
          return data.me === matches.target && data.lastKiss !== data.me;
        },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Last Kiss on YOU — Stay Isolated Away from Party!' },
        },
      },
      {
        id: 'O6S The Price',
        type: 'StartsUsing',
        netRegex: { id: '2827', source: 'Demon Chadarnook', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'The Price — Last Kiss Detonating, Stay Away from Holder!' },
        },
      },
      {
        id: 'O6S Enrage',
        type: 'StartsUsing',
        netRegex: { id: '284D', source: 'Demon Chadarnook', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE CASTING — Burn Chadarnook!' },
        },
      },
    ],
  });
})();
