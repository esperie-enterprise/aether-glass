// Actionable mechanic/strategy overlay for Delubrum Reginae (ZoneId: 936)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timelines remain untouched.
// All ability IDs verified directly from upstream delubrum_reginae.ts and delubrum_reginae.txt.

(() => {
  const drOverlayTankBusterOnParty = (data, matches) => {
    if (matches.target === data.me)
      return true;
    if (data.role !== 'healer')
      return false;
    return data.party.inParty(matches.target);
  };

  Options.Triggers.push({
    id: 'DelubrumReginae',
    zoneId: ZoneId.DelubrumReginae ?? 936,
    mergeWithUpstream: true,
    triggers: [
      // --- Trinity Seeker ---
      {
        id: 'Delubrum Seeker Act of Mercy Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Trinity Seeker', id: '5AB2', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Cross AoE — Go to Diagonals' },
        },
      },
      {
        id: 'Delubrum Seeker Seasons of Mercy Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Trinity Seeker', id: '5AAA', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Falling AoEs — Then Look Away & Out' },
        },
      },

      // --- Dahu ---
      {
        id: 'Delubrum Dahu Firebreathe Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Dahu', id: '5765', capture: false },
        response: Responses.awayFromFront(),
      },
      {
        id: 'Delubrum Dahu Firebreathe Rotating Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Dahu', id: '5759', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Rotating Flame Cone — Stay Behind Dahu' },
        },
      },
      {
        id: 'Delubrum Dahu Head Down Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Marchosias', id: '5756', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Add Line Charges' },
        },
      },
      {
        id: 'Delubrum Dahu Hunters Claw Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Marchosias', id: '5757', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Away from Adds' },
        },
      },
      {
        id: 'Delubrum Dahu Reverberating Roar Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Dahu', id: '575B', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Falling Rocks' },
        },
      },
      {
        id: 'Delubrum Dahu Tail Swing Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Dahu', id: '575F', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Rear Cleave — Go Front / Sides' },
        },
      },

      // --- Queen's Guard ---
      {
        id: 'Delubrum Guard Strongpoint Defense Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Queen\'s Knight', id: '57F5', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Directional Shields — Attack Unshielded Side' },
        },
      },
      {
        id: 'Delubrum Guard Enrage Cast Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Queen\'s Gunner', id: '5812', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'DPS Check — Kill All Four Guards!' },
        },
      },
      {
        id: 'Delubrum Guard Coat of Arms Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Aetherial Ward', id: '57F6', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Shields Shifting — Attack Open Side' },
        },
      },

      // --- Bozjan Phantom ---
      {
        id: 'Delubrum Phantom Excruciation Fix Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Bozjan Phantom', id: '57B0' },
        condition: drOverlayTankBusterOnParty,
        response: Responses.tankBuster(),
      },
      {
        id: 'Delubrum Phantom Vile Wave Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Bozjan Phantom', id: '57B1', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Half-Room Cleave — Get Behind Boss' },
        },
      },

      // --- Trinity Avowed ---
      {
        id: 'Delubrum Avowed Flames of Bozja Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'Trinity Avowed', id: '597E', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Arena Fire — Move to Narrow Safe Edge' },
        },
      },

      // --- The Queen ---
      {
        id: 'Delubrum Queen Queens Will Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'The Queen', id: '59B9', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Chess March — Track Guard Final Cross Tiles' },
        },
      },
      {
        id: 'Delubrum Queen Beck and Call Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'The Queen', id: '5B99', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Guards Moving — Dodge Final Cross Lasers' },
        },
      },
      {
        id: 'Delubrum Queen Queens Edict Overlay',
        type: 'StartsUsing',
        netRegex: { source: 'The Queen', id: '59BE', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Exact Tile Count to Glowing Safe Tile' },
        },
      },
    ],
  });
})();
