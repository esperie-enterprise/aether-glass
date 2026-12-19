// Supplemental strategy triggers for The Orbonne Monastery (ZoneId: 826)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream orbonne_monastery.ts and orbonne_monastery.txt.

(() => {
  Options.Triggers.push({
    id: 'TheOrbonneMonastery',
    zoneId: ZoneId.TheOrbonneMonastery ?? 826,
    mergeWithUpstream: true,
    triggers: [
      // ===================== MUSTADIO =====================
      {
        id: 'Orbonne Mustadio Energy Burst',
        type: 'StartsUsing',
        netRegex: { id: '373B', source: 'Mustadio', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'Orbonne Mustadio Maintenance',
        type: 'StartsUsing',
        netRegex: { id: '3734', source: 'Mustadio', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Maintenance — Watch Tethered Robots/Turrets for Safe Zone!' },
        },
      },
      {
        id: 'Orbonne Mustadio Compress',
        type: 'StartsUsing',
        netRegex: { id: '3740', source: 'Iron Construct', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Iron Construct Column Smash!' },
        },
      },
      {
        id: 'Orbonne Mustadio Satellite Beam',
        type: 'StartsUsing',
        netRegex: { id: '3741', source: 'Early Turret', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Turret Line Beams!' },
        },
      },
      {
        id: 'Orbonne Mustadio Analysis',
        type: 'StartsUsing',
        netRegex: { id: '3735', source: 'Mustadio', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Analysis — Check Open Ring Gap & Prepare to Face Mustadio!' },
        },
      },
      {
        id: 'Orbonne Mustadio Leg Shot',
        type: 'StartsUsing',
        netRegex: { id: '3738', source: 'Mustadio', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Leg Shot — Avoid Landmines on Floor!' },
        },
      },
      {
        id: 'Orbonne Mustadio Ballistic Missile',
        type: 'StartsUsing',
        netRegex: { id: '373C', source: 'Mustadio', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ballistic Missile — Spread Targeted AoEs & Watch Handgonne!' },
        },
      },

      // ===================== AGRIAS =====================
      {
        id: 'Orbonne Agrias Divine Light',
        type: 'StartsUsing',
        netRegex: { id: '3867', source: 'Agrias', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'Orbonne Agrias Cleansing Flame',
        type: 'StartsUsing',
        netRegex: { id: '3864', source: 'Agrias', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Cleansing Flame — Spread & Dodge Targeted AoEs!' },
        },
      },
      {
        id: 'Orbonne Agrias Northswains Strike',
        type: 'StartsUsing',
        netRegex: { id: '3A86', source: 'Agrias', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Northswain\'s Strike — Dodge Wide Line AoEs!' },
        },
      },
      {
        id: 'Orbonne Agrias Hallowed Bolt Rings',
        type: 'StartsUsing',
        netRegex: { id: '385A', source: 'Agrias', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Hallowed Bolt — Watch In/Out & Out/In Lightning Rings!' },
        },
      },
      {
        id: 'Orbonne Agrias Heavenly Judgment',
        type: 'StartsUsing',
        netRegex: { id: '3861', source: 'Agrias', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },

      // ===================== DARK CRUSADER (TRASH) =====================
      {
        id: 'Orbonne Dark Crusader Dark Rite',
        type: 'StartsUsing',
        netRegex: { id: '377F', source: 'Dark Crusader', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dark Rite — Soak Pink Meteor Circles!' },
        },
      },
      {
        id: 'Orbonne Dark Crusader Noahionto',
        type: 'StartsUsing',
        netRegex: { id: '377E', source: 'Dark Crusader', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },

      // ===================== THE THUNDER GOD (CID) =====================
      {
        id: 'Orbonne Cid Shadowblade Cast',
        type: 'StartsUsing',
        netRegex: { id: '375D', source: 'The Thunder God', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Shadowblade — Drop Black Bubbles at Back Edge (Do Not Overlap!)' },
        },
      },
      {
        id: 'Orbonne Cid Colosseum',
        type: 'Ability',
        netRegex: { id: '3762', source: 'The Thunder God', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Add Phase — Split to Alliance Platforms & Burn Ephemeral Knights!' },
        },
      },
      {
        id: 'Orbonne Cid Balance Asunder',
        type: 'Ability',
        netRegex: { id: '36EB', source: 'The Thunder God', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },

      // ===================== ULTIMA, THE HIGH SERAPH =====================
      {
        id: 'Orbonne Ultima Holy IV',
        type: 'StartsUsing',
        netRegex: { id: '389B', source: 'Ultima, The High Seraph', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'Orbonne Ultima Holy IV Ground',
        type: 'StartsUsing',
        netRegex: { id: ['3899', '38C6'], source: 'Ultima, The High Seraph', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Holy IV — Dodge Ground AoE Circles!' },
        },
      },
      {
        id: 'Orbonne Ultima Auralight',
        type: 'StartsUsing',
        netRegex: { id: '3898', source: 'Ultima, The High Seraph', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Auralight — Move Out of Melee & Dodge Ice Wall Lines!' },
        },
      },
      {
        id: 'Orbonne Ultima Grand Cross',
        type: 'StartsUsing',
        netRegex: { id: ['38AC', '38C8'], source: 'Ultima, The High Seraph', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Grand Cross — Dodge Falling Shards & Cross Beams!' },
        },
      },
      {
        id: 'Orbonne Ultima Demi-Aquarius',
        type: 'StartsUsing',
        netRegex: { id: '38BF', source: 'Ultima, The High Seraph', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Demi-Famfrit — Watch Moving Water Jugs!' },
        },
      },
      {
        id: 'Orbonne Ultima Dark Ewer',
        type: 'StartsUsing',
        netRegex: { id: '38CA', source: 'Demi-Famfrit', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dark Ewer — Dodge Water Jugs Crossing Arena!' },
        },
      },
      {
        id: 'Orbonne Ultima Time Eruption Move',
        type: 'Ability',
        netRegex: { id: '38D0', source: 'Demi-Belias', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Into Exploded Fast Clock Tile!' },
        },
      },
      {
        id: 'Orbonne Ultima Control Tower',
        type: 'StartsUsing',
        netRegex: { id: ['38D4', '38D5'], source: 'Demi-Hashmal', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Control Tower — Watch Orange Cut Side & Dodge Fall!' },
        },
      },
      {
        id: 'Orbonne Ultima Towerfall',
        type: 'StartsUsing',
        netRegex: { id: '38D7', source: 'Demi-Hashmal', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Towerfall — Move Opposite Glowing Cut Side!' },
        },
      },
      {
        id: 'Orbonne Ultima Earth Hammer',
        type: 'StartsUsing',
        netRegex: { id: '38D8', source: 'Demi-Hashmal', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Earth Hammer — Move Away from Hammer Drop!' },
        },
      },
      {
        id: 'Orbonne Ultima Demi-Virgo',
        type: 'StartsUsing',
        netRegex: { id: '38C2', source: 'Ultima, The High Seraph', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Demi-Virgo — Watch Line Beams, Soak Foot Pads, or Tank Tethers!' },
        },
      },
      {
        id: 'Orbonne Ultima Ray of Light',
        type: 'StartsUsing',
        netRegex: { id: '38B7', source: 'Dominion', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ray of Light — Dodge Dominion Line Beams (Check March!)' },
        },
      },
      {
        id: 'Orbonne Ultima Embrace',
        type: 'StartsUsing',
        netRegex: { id: '38B8', source: 'Dominion', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Embrace — Avoid Glowing Floor Traps!' },
        },
      },
      {
        id: 'Orbonne Ultima Cataclysm',
        type: 'StartsUsing',
        netRegex: { id: '38A4', source: 'Ultima, The High Seraph', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Cataclysm Knockback & Maze — Navigate Maze & Watch Acceleration Bomb!' },
        },
      },
    ],
  });
})();
