// Actionable strategy-augmented triggers & timeline for The Akh Afah Amphitheatre (Shiva Hard, ZoneId: 377)
// Preserves all upstream shiva-hm.ts triggers & timelineTriggers, adding Frost Staff/Blade stances,
// Ice Soldier adds, Icicle Impact, Absolute Zero, Heavenly Strike, Diamond Dust, and Weapon Melt callouts.
// All ability/headmarker IDs verified from upstream shiva-hm.ts & shiva-hm.txt.

(() => {
  Options.Triggers.push({
    id: 'TheAkhAfahAmphitheatreHard',
    zoneId: ZoneId.TheAkhAfahAmphitheatreHard ?? 377,
    overrideTimelineFile: true,
    timelineFile: 'shiva-hm.txt',
    initData: () => ({}),
    timelineTriggers: [
      {
        id: 'ShivaHm Absolute Zero',
        regex: /Absolute Zero/,
        beforeSeconds: 5,
        // These are usually doubled, so avoid spamming.
        suppressSeconds: 10,
        response: Responses.aoe(),
      },
      {
        id: 'ShivaHm Icebrand',
        regex: /Icebrand/,
        beforeSeconds: 5,
        response: Responses.tankCleave(),
      },
    ],
    triggers: [
      {
        id: 'ShivaHm Hailstorm Marker',
        type: 'HeadMarker',
        netRegex: { id: '001D' },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Hailstorm on YOU — Spread Out Away from Party!' },
        },
      },
      {
        id: 'ShivaHm Glacier Bash',
        type: 'StartsUsing',
        netRegex: { id: '9A1', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Behind Shiva — Frontal Stun Cleave (Glacier Bash)!' },
        },
      },
      {
        id: 'ShivaHm Permafrost',
        type: 'StartsUsing',
        netRegex: { id: '999', capture: false },
        suppressSeconds: 4,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'STOP MOVING — Slippery Ice Floor (Permafrost)!' },
        },
      },
      {
        id: 'ShivaHm Ice Boulder',
        type: 'Ability',
        netRegex: { id: '9A3' },
        condition: Conditions.targetIsNotYou(),
        suppressSeconds: 3,
        infoText: (data, matches, output) =>
          output.text({ player: data.party.member(matches.target) }),
        outputStrings: {
          text: { en: 'Free ${player} — Burn Ice Boulder!' },
        },
      },
      {
        id: 'ShivaHm Frost Staff',
        type: 'Ability',
        netRegex: { id: '995', source: 'Shiva', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Frost Staff — Prepare to Spread (Hailstorm) & Heal Raidwide' },
        },
      },
      {
        id: 'ShivaHm Frost Blade',
        type: 'Ability',
        netRegex: { id: '993', source: 'Shiva', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Frost Blade — Tank Cleave (Icebrand) Soon, Stay Behind Boss!' },
        },
      },
      {
        id: 'ShivaHm Ice Soldiers',
        type: 'AddedCombatant',
        netRegex: { name: 'Ice Soldier', capture: false },
        suppressSeconds: 15,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Kill Ice Soldiers Fast — Burn Adds Before Diamond Dust!' },
        },
      },
      {
        id: 'ShivaHm Icicle Impact',
        type: 'Ability',
        netRegex: { id: '99E', source: 'Shiva', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Icicle Impact — Move into Safe Gaps Between Ice Circles!' },
        },
      },
      {
        id: 'ShivaHm Absolute Zero Cast',
        type: 'Ability',
        netRegex: { id: '99C', source: 'Shiva', capture: false },
        suppressSeconds: 8,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Absolute Zero) — Mitigate & Heal Party' },
        },
      },
      {
        id: 'ShivaHm Heavenly Strike',
        type: 'Ability',
        netRegex: { id: '9A0', source: 'Shiva', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback (Heavenly Strike) — Stay Away from Outer Ice Wall' },
        },
      },
      {
        id: 'ShivaHm Diamond Dust',
        type: 'Ability',
        netRegex: { id: '98A', source: 'Shiva', capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Diamond Dust — Do NOT Touch Outer Ice Wall After Transition!' },
        },
      },
      {
        id: 'ShivaHm Melt',
        type: 'Ability',
        netRegex: { id: ['C7F', '994'], source: 'Shiva', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Weapon Melt — Watch for Permafrost (Stop Moving) or Icicles' },
        },
      },
    ],
  });
})();
