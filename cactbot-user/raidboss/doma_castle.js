// Actionable strategy-augmented triggers & timeline for Doma Castle (ZoneId: 1144)
// Preserves all 4 upstream triggers + 1 timelineTrigger and adds missing callouts for Rearguard, Hexadrone, and Grynewaht.
// All ability, headmarker, and effect IDs verified from upstream doma_castle.ts & doma_castle.txt.

(() => {
  Options.Triggers.push({
    id: 'DomaCastle',
    zoneId: ZoneId.DomaCastle ?? 1144,
    overrideTimelineFile: true,
    timelineFile: 'doma_castle.txt',
    initData: () => ({
      seenTowers: false,
    }),
    timelineTriggers: [
      {
        id: 'Doma Castle Magitek Rearguard Cermet Pile',
        regex: /Cermet Pile/,
        beforeSeconds: 4,
        alertText: (data, _matches, output) => {
          if (data.role === 'tank')
            return output.tankCleave();
          return output.avoidFront();
        },
        outputStrings: {
          tankCleave: { en: 'Untelegraphed Tank Cleave (Cermet Pile) — Mitigate & Face Away' },
          avoidFront: { en: 'Tank Cleave Incoming — Stay Out of Front!' },
        },
      },
    ],
    triggers: [
      // --------------------- Magitek Rearguard ---------------------
      {
        id: 'Doma Castle Magitek Rearguard Garlean Fire',
        type: 'StartsUsing',
        netRegex: { id: '209E', source: 'Magitek Rearguard', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Line of Rolling Fire AoEs (Garlean Fire)!' },
        },
      },
      {
        id: 'Doma Castle Magitek Rearguard Magitek Ray',
        type: 'StartsUsing',
        netRegex: { id: '20A1', source: 'Rearguard Bit', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Bit Line Lasers Across Arena' },
        },
      },
      {
        id: 'Doma Castle Magitek Rearguard Mines',
        type: 'AddedCombatant',
        netRegex: { name: 'Rearguard Mine', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Moving Mines Spawning — Find Open Lane & Dodge Lasers!' },
        },
      },

      // --------------------- Magitek Hexadrone ---------------------
      {
        id: 'Doma Castle Magitek Hexadrone Circle Of Death',
        type: 'StartsUsing',
        netRegex: { id: '20A2', source: 'Magitek Hexadrone', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Out of Boss Circle AoE (Knockback)!' },
        },
      },
      {
        id: 'Doma Castle Magitek Hexadrone 2-Tonze Magitek Missile',
        type: 'HeadMarker',
        netRegex: { id: '003E' },
        response: Responses.stackMarkerOn(),
      },
      {
        id: 'Doma Castle Magitek Hexadrone Magitek Missiles',
        type: 'StartsUsing',
        netRegex: { source: 'Magitek Hexadrone', id: '20A4', capture: false },
        suppressSeconds: 4,
        alertText: (data, _matches, output) => {
          return data.seenTowers ? output.getTowers() : output.getTower();
        },
        run: (data) => {
          data.seenTowers = true;
        },
        outputStrings: {
          getTower: { en: 'Soak Tower — At Least 1 Player Inside!' },
          getTowers: { en: 'Soak All Towers — 1 Player in Each!' },
        },
      },
      {
        id: 'Doma Castle Magitek Hexadrone Bits',
        type: 'AddedCombatant',
        netRegex: { name: 'Hexadrone Bit', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Chain Mine Grid — Stand Between Red Laser Lines!' },
        },
      },

      // ------------------- Hypertuned Grynewaht --------------------
      {
        id: 'Doma Castle Hypertuned Grynewaht Chainsaw',
        type: 'StartsUsing',
        netRegex: { id: '20A8', source: 'Hypertuned Grynewaht', capture: false },
        suppressSeconds: 5,
        alertText: (data, _matches, output) => {
          if (data.role === 'tank')
            return output.tank();
          return output.party();
        },
        outputStrings: {
          tank: { en: 'Multi-Hit Frontal Cone (Chainsaw) — Mitigate & Face Away' },
          party: { en: 'Chainsaw Frontal Cleave — Stay Behind Boss!' },
        },
      },
      {
        id: 'Doma Castle Hypertuned Grynewaht Gunsaw',
        type: 'StartsUsing',
        netRegex: { id: '20AA', source: 'Hypertuned Grynewaht', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Out of Gunsaw Line Blast!' },
        },
      },
      {
        id: 'Doma Castle Hypertuned Grynewaht Delay-Action Charge',
        type: 'HeadMarker',
        netRegex: { id: '0063' },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out — Timed Bomb on YOU!' },
        },
      },
      {
        id: 'Doma Castle Hypertuned Grynewaht Thermobaric Charge',
        type: 'GainsEffect',
        netRegex: { effectId: '4E5' },
        condition: Conditions.targetIsYou(),
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Proximity Charge on YOU — Drop at Edge & Run Away!' },
        },
      },
      {
        id: 'Doma Castle Hypertuned Grynewaht Clean Cut',
        type: 'StartsUsing',
        netRegex: { id: '20B1', source: 'Magitek Chakram', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Sawblade Chakram Line Across Arena!' },
        },
      },
      {
        id: 'Doma Castle Hypertuned Grynewaht Magitek Bits',
        type: 'AddedCombatant',
        netRegex: { name: 'Retuned Magitek Bit', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bits Spawning — Stand in Safe Grid Space Between Lasers!' },
        },
      },
    ],
  });
})();
