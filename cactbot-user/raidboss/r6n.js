// Actionable strategy-augmented triggers & timeline for AAC Cruiserweight M2 Normal (Sugar Riot, ZoneId: 1258)
// Preserves all 6 existing upstream triggers + adds Single Style (Paint Bomb, Winged Bomb, Arrow Lines),
// Double Style, Sugarscape Desert/River, Layer phases, Spray Pain, and Highlightning.
// All ability/headmarker IDs verified from upstream r6n.ts and r6n.txt.

(() => {
  const headMarkerData = {
    spreadMarker: '008B',
    stack: '0131',
    tankbuster: '0156',
    fireStack: '024C',
    lightningSpread: '024D',
  };

  Options.Triggers.push({
    id: 'AacCruiserweightM2',
    zoneId: ZoneId.AacCruiserweightM2 ?? 1258,
    overrideTimelineFile: true,
    timelineFile: 'r6n.txt',
    initData: () => ({
      colorRiotTargets: [],
    }),
    triggers: [
      {
        id: 'R6N Mousse Mural',
        type: 'StartsUsing',
        netRegex: { id: 'A66F', source: 'Sugar Riot', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Mousse Mural) — Mitigate & Heal' },
        },
      },
      {
        id: 'R6N Single Style Paint Bomb',
        type: 'StartsUsing',
        netRegex: { id: 'A654', source: 'Sugar Riot', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Paint Bombs — Move AWAY from Pudding Icons!' },
        },
      },
      {
        id: 'R6N Single Style Heaven Bomb',
        type: 'StartsUsing',
        netRegex: { id: 'A656', source: 'Sugar Riot', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Winged Bombs — Stand NEAR Initial Pudding Icons (Bombs Jump Away!)' },
        },
      },
      {
        id: 'R6N Single Style Sweet Shot',
        type: 'StartsUsing',
        netRegex: { id: ['A658', 'A65A'], source: 'Sugar Riot', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Arrow Lines — Find Safe Lane Between Arrows!' },
        },
      },
      {
        id: 'R6N Double Style',
        type: 'StartsUsing',
        netRegex: { id: ['A65F', 'A660', 'A661', 'A662'], source: 'Sugar Riot', capture: false },
        suppressSeconds: 4,
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Double Style — Watch Tethered Bombs & Arrow Lines for Safe Spot!' },
        },
      },
      {
        // cast is self-targeted on boss
        id: 'R6N Pudding Party',
        type: 'HeadMarker',
        netRegex: { id: headMarkerData.stack, capture: true },
        alertText: (data, matches, output) =>
          output.text({ player: data.party.member(matches.target) }),
        outputStrings: {
          text: { en: 'Multi-Hit Stack on ${player} — Stay Stacked!' },
        },
      },
      {
        // cast is self-targeted on boss
        id: 'R6N Color Riot',
        type: 'HeadMarker',
        netRegex: { id: headMarkerData.tankbuster, capture: true },
        infoText: (data, matches, output) => {
          data.colorRiotTargets.push(matches.target);
          if (data.colorRiotTargets.length < 2)
            return;

          if (data.colorRiotTargets.includes(data.me))
            return output.cleaveOnYou();
          return output.avoidCleave();
        },
        run: (data) => {
          if (data.colorRiotTargets.length >= 2)
            data.colorRiotTargets = [];
        },
        outputStrings: {
          cleaveOnYou: Outputs.tankCleaveOnYou,
          avoidCleave: Outputs.avoidTankCleave,
        },
      },
      {
        id: 'R6N Sugarscape Desert',
        type: 'StartsUsing',
        netRegex: { id: 'A668', source: 'Sugar Riot', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Desert Phase — Prepare for Sun DoT, Cacti & Quicksand' },
        },
      },
      {
        id: 'R6N Desert Layer Sun',
        type: 'StartsUsing',
        netRegex: { id: 'A669', source: 'Sugar Riot', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Desert Sun Rising — Heal Ongoing Party DoT' },
        },
      },
      {
        id: 'R6N Desert Layer Cacti',
        type: 'StartsUsing',
        netRegex: { id: 'A66A', source: 'Sugar Riot', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Cacti Growing — Find Safe Pockets Between Cacti!' },
        },
      },
      {
        id: 'R6N Desert Layer Sinkhole',
        type: 'StartsUsing',
        netRegex: { id: 'A66C', source: 'Sugar Riot', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Quicksand Sinkhole — Stay Out of Quicksand & Dodge Cacti!' },
        },
      },
      {
        id: 'R6N Spray Pain',
        type: 'StartsUsing',
        netRegex: { id: 'A66B', source: 'Sugar Riot', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Cacti Exploding — Stay in Safe Pockets!' },
        },
      },
      {
        id: 'R6N Mousse Touch-up',
        type: 'StartsUsing',
        netRegex: { id: 'A675', source: 'Sugar Riot', capture: false },
        suppressSeconds: 5,
        response: Responses.spread(),
      },
      {
        id: 'R6N Sugarscape River',
        type: 'StartsUsing',
        netRegex: { id: 'A663', source: 'Sugar Riot', capture: false },
        durationSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'River Phase — Fire Stacks IN Water / Thunder Spreads ON Land!' },
        },
      },
      {
        id: 'R6N Taste of Fire',
        type: 'StartsUsing',
        netRegex: { id: ['A65B', 'A65C'], source: 'Sugar Riot', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.stacks(),
        outputStrings: {
          stacks: { en: 'Healer Groups — Stack IN Water!' },
        },
      },
      {
        id: 'R6N Taste of Thunder',
        type: 'StartsUsing',
        netRegex: { id: ['A65D', 'A65E'], source: 'Sugar Riot', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.spread(),
        outputStrings: {
          spread: { en: 'Spread Out — Stay OUT of Water (On Land)!' },
        },
      },
      {
        id: 'R6N River Layer Lightning',
        type: 'StartsUsing',
        netRegex: { id: 'A664', source: 'Sugar Riot', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Lightning Storm — Keep Moving Out of Falling Lightning Circles!' },
        },
      },
      {
        id: 'R6N River Layer Storm Cloud',
        type: 'StartsUsing',
        netRegex: { id: 'A666', source: 'Sugar Riot', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Storm Cloud Spawning — Move to Opposite Side of Cloud!' },
        },
      },
      {
        id: 'R6N Highlightning',
        type: 'StartsUsing',
        netRegex: { id: 'A667', source: 'Tempest Piece', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Giant Cloud AoE — Move Away from Storm Cloud!' },
        },
      },
    ],
  });
})();
