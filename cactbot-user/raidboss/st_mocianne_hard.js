// Supplemental strategy triggers for Saint Mocianne's Arboretum (Hard) (ZoneId: 788)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream st_mocianne_hard.ts and st_mocianne_hard.txt.

(() => {
  Options.Triggers.push({
    id: 'SaintMociannesArboretumHard',
    zoneId: ZoneId.SaintMociannesArboretumHard ?? 788,
    mergeWithUpstream: true,
    triggers: [
      // ------------------------- Nullchu -------------------------
      {
        id: 'St Mocianne Hard Nullchu Odious Air',
        type: 'StartsUsing',
        netRegex: { id: '2E49', source: 'Nullchu', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Behind Boss (Frontal Cone — Odious Air)!' },
        },
      },
      {
        id: 'St Mocianne Hard Nullchu Odious Atmosphere',
        type: 'StartsUsing',
        netRegex: { id: '2E50', source: 'Nullchu', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stay Behind Boss (Persistent Frontal Poison Cone)!' },
        },
      },

      // ------------------------- Lakhamu -------------------------
      {
        id: 'St Mocianne Hard Silt Golem Rockslide',
        type: 'StartsUsing',
        netRegex: { id: '3134', source: 'Silt Golem', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Silt Golem Line AoEs (Rockslide)!' },
        },
      },
      {
        id: 'St Mocianne Hard Lakhamu Earthquake',
        type: 'StartsUsing',
        netRegex: { id: '312E', source: 'Lakhamu', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Out => In (Inner Then Outer Earthquake)!' },
        },
      },

      // ------------------------ Tokkapchi ------------------------
      {
        id: 'St Mocianne Hard Tokkapchi Bog Bequest',
        type: 'StartsUsing',
        netRegex: { id: '313B', source: 'Tokkapchi', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide + Arena Mud — Stand on Clean Platform!' },
        },
      },
      {
        id: 'St Mocianne Hard Tokkapchi From Mud',
        type: 'StartsUsing',
        netRegex: { id: '313D', source: 'Tokkapchi', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Mud Slimes Spawning — Dodge & Burn Adds' },
        },
      },
    ],
  });
})();
