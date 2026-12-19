// Actionable strategy-augmented triggers & timeline for Xelphatol (ZoneId: 1113)
// Preserves 100% of upstream xelphatol.ts triggers and augments with full boss mechanics.
// All ability and headmarker IDs verified from upstream xelphatol.ts & xelphatol.txt.

(() => {
  Options.Triggers.push({
    id: 'Xelphatol',
    zoneId: ZoneId.Xelphatol ?? 1113,
    overrideTimelineFile: true,
    timelineFile: 'xelphatol.txt',
    initData: () => ({}),
    timelineTriggers: [
      {
        id: 'Xelphatol Short Burst',
        regex: /Short Burst/,
        beforeSeconds: 4,
        suppressSeconds: 5,
        response: Responses.tankBuster(),
      },
      {
        id: 'Xelphatol On Low',
        regex: /On Low/,
        beforeSeconds: 5,
        response: Responses.tankCleave(),
      },
      {
        id: 'Xelphatol Ixali Aero Buster',
        regex: /Ixali Aero \(buster\)/,
        beforeSeconds: 4,
        response: Responses.tankBuster(),
      },
    ],
    triggers: [
      // ---------------------- Nuzal Hueloc ----------------------
      {
        id: 'Xelphatol Wind Blast',
        type: 'StartsUsing',
        netRegex: { id: '19C7', source: 'Nuzal Hueloc', capture: false },
        suppressSeconds: 3,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Line AoE (Wind Blast) — Dodge Sides' },
        },
      },
      {
        id: 'Xelphatol Long Burst',
        type: 'StartsUsing',
        netRegex: { id: '19C8', source: 'Nuzal Hueloc', capture: false },
        response: Responses.aoe(),
      },
      {
        id: 'Xelphatol Lift',
        type: 'StartsUsing',
        netRegex: { id: '19C9', source: 'Nuzal Hueloc', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Kill Airstones First, Then Floating Turret' },
        },
      },
      {
        id: 'Xelphatol Air Raid',
        type: 'Ability',
        netRegex: { id: '19CA', source: 'Nuzal Hueloc', capture: false },
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Air Raid AoEs — Finish Adds' },
        },
      },
      {
        id: 'Xelphatol Hot Blast',
        type: 'StartsUsing',
        netRegex: { id: '19CC', source: 'Floating Turret', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stand Directly Under Boss Balloon' },
        },
      },

      // ---------------------- Dotoli Ciloc ----------------------
      {
        id: 'Xelphatol On High',
        type: 'StartsUsing',
        netRegex: { id: '19CF', source: 'Dotoli Ciloc', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback — Stand Behind Wooden Barrier / Arm\'s Length' },
        },
      },
      {
        id: 'Xelphatol Dark Wings',
        type: 'HeadMarker',
        netRegex: { id: '0017' },
        condition: Conditions.targetIsYou(),
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tornado Puddle on YOU — Drop Away from Barriers' },
        },
      },
      {
        id: 'Xelphatol Swiftfeather',
        type: 'StartsUsing',
        netRegex: { id: '19D1', source: 'Dotoli Ciloc', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Haste — Watch Fast Frontal Cleave (On Low)' },
        },
      },

      // --------------------- Tozol Huatotl ----------------------
      {
        id: 'Xelphatol Ixali Aero II',
        type: 'StartsUsing',
        netRegex: { id: '19D4', source: 'Tozol Huatotl', capture: false },
        suppressSeconds: 3,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Line AoE (Ixali Aero II) — Dodge Sides' },
        },
      },
      {
        id: 'Xelphatol Ixali Aero AOE',
        type: 'StartsUsing',
        netRegex: { id: '19D5', source: 'Tozol Huatotl', capture: false },
        response: Responses.aoe(),
      },
      {
        id: 'Xelphatol Bill',
        type: 'HeadMarker',
        netRegex: { id: '0046' },
        condition: Conditions.targetIsYou(),
        response: Responses.spread(),
      },
      {
        id: 'Xelphatol Hawk',
        type: 'HeadMarker',
        netRegex: { id: '003E' },
        response: Responses.stackMarkerOn(),
      },
      {
        id: 'Xelphatol Summon Garuda',
        type: 'StartsUsing',
        netRegex: { id: '19D7', source: 'Tozol Huatotl', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Garuda Summoned — Watch Arena AoEs' },
        },
      },
      {
        id: 'Xelphatol Eye Of The Storm',
        type: 'StartsUsing',
        netRegex: { id: '19DB', source: 'Garuda', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get In Center (Outer Ring AoE)' },
        },
      },
      {
        id: 'Xelphatol Mistral Song',
        type: 'StartsUsing',
        netRegex: { id: '19DC', source: 'Garuda', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Behind Garuda (Frontal Cone)' },
        },
      },
      {
        id: 'Xelphatol Wicked Wheel',
        type: 'StartsUsing',
        netRegex: { id: '19DD', source: 'Garuda', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Out of Garuda (Point-Blank AoE)' },
        },
      },
      {
        id: 'Xelphatol Aerial Blast',
        type: 'StartsUsing',
        netRegex: { id: '19DE', source: 'Garuda', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide (Aerial Blast) — Mitigate' },
        },
      },
    ],
  });
})();
