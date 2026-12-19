// Actionable strategy-augmented triggers & timeline for AAC Cruiserweight M3 Normal (Brute Abombinator, ZoneId: 1260)
// Preserves all 13 existing triggers + adds Stoneringer prep, Spore Sac, Sporesplosion, Crossing Crosswinds, Grappling Ivy.
// All ability/headmarker IDs verified from r7n.txt.

(() => {
  Options.Triggers.push({
    id: 'AacCruiserweightM3',
    zoneId: ZoneId.AacCruiserweightM3 ?? 1260,
    overrideTimelineFile: true,
    timelineFile: 'r7n.txt',
    triggers: [
      {
        id: 'R7N Brutal Impact',
        type: 'StartsUsing',
        netRegex: { id: 'A518', source: 'Brute Abombinator', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '3-Hit Raidwide (Brutal Impact) — Mitigate & Heal' },
        },
      },
      {
        id: 'R7N Stoneringer',
        type: 'StartsUsing',
        netRegex: { id: ['A51A', 'A51B', 'A532', 'A533', 'A54A', 'A54B'], source: 'Brute Abombinator', capture: false },
        suppressSeconds: 3,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Weapon Drawn — Club=Out / Sword=In (Watch Swing)' },
        },
      },
      {
        id: 'R7N Brutish Swing Out',
        type: 'StartsUsing',
        netRegex: { id: ['A51C', 'A534', 'A54D'], source: 'Brute Abombinator', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get OUT Away from Boss (Club Point-Blank!)' },
        },
      },
      {
        id: 'R7N Brutish Swing In',
        type: 'StartsUsing',
        netRegex: { id: ['A51D', 'A539', 'A53D', 'A54F'], source: 'Brute Abombinator', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get IN Under Boss (Sword Donut!)' },
        },
      },
      {
        id: 'R7N Brutal Smash',
        type: 'HeadMarker',
        netRegex: { id: '0258' },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Shared Tankbuster — Tanks Stack Together & Mitigate!' },
        },
      },
      {
        id: 'R7N Spore Sac',
        type: 'StartsUsing',
        netRegex: { id: 'A529', source: 'Brute Abombinator', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spore Sacs Spawning — Find Safe Pocket & Burn Adds!' },
        },
      },
      {
        id: 'R7N Crossing Crosswinds',
        type: 'StartsUsing',
        netRegex: { id: 'A90C', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Add Cross Line AoEs!' },
        },
      },
      {
        id: 'R7N Pulp Smash',
        type: 'HeadMarker',
        netRegex: { id: '00A1' },
        response: Responses.stackMarkerOn(),
      },
      {
        id: 'R7N It Came from the Dirt',
        type: 'StartsUsing',
        netRegex: { id: 'A527', source: 'Brute Abombinator', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Out of Stack Spot Immediately!' },
        },
      },
      {
        id: 'R7N Quarry Swamp',
        type: 'StartsUsing',
        netRegex: { id: 'A52D', source: 'Brute Abombinator', capture: false },
        durationSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'HIDE Behind Petrified Add (Line of Sight Boss!)' },
        },
      },
      {
        id: 'R7N Explosion',
        type: 'StartsUsing',
        netRegex: { id: 'A52E', source: 'Brute Abombinator', capture: false },
        suppressSeconds: 10,
        durationSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Proximity Explosions — Start Near 3rd Marker, Rotate Into 1st!' },
        },
      },
      {
        id: 'R7N Neo Bombarian Special',
        type: 'StartsUsing',
        netRegex: { id: 'A52F', source: 'Brute Abombinator', capture: false },
        durationSeconds: 6,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide + Knockback North to Next Platform!' },
        },
      },
      {
        id: 'R7N Grappling Ivy',
        type: 'StartsUsing',
        netRegex: { id: 'A530', source: 'Brute Abombinator', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Jumping to Wall — Watch Weapon & Safe Side' },
        },
      },
      {
        id: 'R7N Glower Power',
        type: 'StartsUsing',
        netRegex: { id: 'A546', source: 'Brute Abombinator', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Off Front Line + Spread Out!' },
        },
      },
      {
        id: 'R7N Abominable Blink',
        type: 'HeadMarker',
        netRegex: { id: '0147' },
        condition: Conditions.targetIsYou(),
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Flare on YOU — Run Far Away from Party!' },
        },
      },
      {
        id: 'R7N Revenge of the Vines',
        type: 'StartsUsing',
        netRegex: { id: ['A543', 'A638'], source: 'Brute Abombinator', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Revenge of the Vines) — Mitigate' },
        },
      },
      {
        id: 'R7N Sporesplosion',
        type: 'StartsUsing',
        netRegex: { id: 'A544', source: 'Brute Abombinator', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Sequential Spore Explosion Waves!' },
        },
      },
      {
        id: 'R7N Powerslam',
        type: 'StartsUsing',
        netRegex: { id: 'A548', source: 'Brute Abombinator', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Platform Transition Raidwide — Mitigate!' },
        },
      },
      {
        id: 'R7N Lashing Lariat',
        type: 'StartsUsing',
        netRegex: { id: ['A551', 'A553'], source: 'Brute Abombinator' },
        alertText: (_data, matches, output) =>
          matches.id === 'A551' ? output.right() : output.left(),
        outputStrings: {
          left: { en: 'Go Left Side (Half-Arena Charge Right)' },
          right: { en: 'Go Right Side (Half-Arena Charge Left)' },
        },
      },
      {
        id: 'R7N Slaminator',
        type: 'StartsUsing',
        netRegex: { id: 'A557', source: 'Brute Abombinator', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Soak Center Tower Together!' },
        },
      },
    ],
  });
})();
