// Supplemental triggers for The Final Day (Endsinger Normal, ZoneId: 997)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream endsinger.txt.

(() => {
  Options.Triggers.push({
    id: 'TheFinalDay',
    zoneId: ZoneId.TheFinalDay ?? 997,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'Endsinger Meteor Radiant',
        type: 'StartsUsing',
        netRegex: { id: '6656', source: 'Kakodaimon', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Incoming Meteors — Stand in Safe Gaps Away from Crash Spots!' },
        },
      },
      {
        id: 'Endsinger Meteor Outburst',
        type: 'StartsUsing',
        netRegex: { id: '665C', source: 'Kakodaimon', capture: false },
        response: Responses.spread(),
      },
      {
        id: 'Endsinger Katastrophe',
        type: 'StartsUsing',
        netRegex: { id: '665B', source: 'Kakodaimon', capture: false },
        response: Responses.aoe(),
      },
      {
        id: 'Endsinger Telos',
        type: 'StartsUsing',
        netRegex: { id: '665E', source: 'The Endsinger', capture: false },
        response: Responses.bigAoe(),
      },
      {
        id: 'Endsinger Telomania',
        type: 'StartsUsing',
        netRegex: { id: '665F', source: 'The Endsinger', capture: false },
        durationSeconds: 8,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Telomania — Multi-Hit Raidwide + Bleed (Mitigate & Heal!)' },
        },
      },
    ],
  });
})();
