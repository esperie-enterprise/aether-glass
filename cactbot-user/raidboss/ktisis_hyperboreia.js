// Actionable gap-fill overlay for Ktisis Hyperboreia (ZoneId: 974)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline stay intact.
// All ability IDs verified directly from upstream ktisis_hyperboreia.ts and ktisis_hyperboreia.txt.

(() => {
  Options.Triggers.push({
    id: 'KtisisHyperboreia',
    zoneId: ZoneId.KtisisHyperboreia ?? 974,
    mergeWithUpstream: true,
    triggers: [
      // --------------------------- Lyssa ---------------------------
      {
        id: 'Ktisis Lyssa Frostbite and Seek',
        type: 'StartsUsing',
        netRegex: { id: '6257', source: 'Lyssa', capture: false },
        durationSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Watch Snowy Footprints — Get Behind Invisible Boss',
          },
        },
      },
      {
        id: 'Ktisis Lyssa Icicall',
        type: 'StartsUsing',
        netRegex: { id: '625A', source: 'Lyssa', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Ice Pillars Spawning — Dodge Pillar Line Cleaves',
          },
        },
      },
      {
        id: 'Ktisis Lyssa Pillar Pierce',
        type: 'StartsUsing',
        netRegex: { id: '631F', source: 'Ice Pillar', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Shattering Ice Pillar Lines',
          },
        },
      },

      // ------------------------ Ladon Lord -------------------------
      {
        id: 'Ktisis Ladon Lord Pyric Sphere',
        type: 'StartsUsing',
        netRegex: { id: ['6490', '6491'], source: 'Pyric Sphere', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Cardinal (+) Orb Cross Lines',
          },
        },
      },

      // -------------------------- Hermes ---------------------------
      {
        id: 'Ktisis Hermes Hermetica',
        type: 'StartsUsing',
        netRegex: { id: ['6520', '6525', '6527'], source: 'Hermes' },
        durationSeconds: 6,
        alertText: (_data, matches, output) => {
          if (matches.id === '6520')
            return output.single();
          if (matches.id === '6525')
            return output.double();
          return output.quadruple();
        },
        outputStrings: {
          single: {
            en: 'Dodge Wind Portal Lanes',
          },
          double: {
            en: '2x Wind Portals — Dodge Facing Lanes',
          },
          quadruple: {
            en: '4x Sequential Wind Portals — Watch Order & Dodge',
          },
        },
      },
      {
        id: 'Ktisis Hermes Meteor',
        type: 'StartsUsing',
        netRegex: { id: '6522', source: 'Hermes', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Meteors Dropping — Track Unbroken Meteor',
          },
        },
      },
      {
        id: 'Ktisis Hermes Double',
        type: 'StartsUsing',
        netRegex: { id: '6524', source: 'Hermes', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Double — Next Mechanic Fires Twice',
          },
        },
      },
      {
        id: 'Ktisis Hermes Quadruple',
        type: 'StartsUsing',
        netRegex: { id: '6526', source: 'Hermes', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Quadruple — 4x Sequential Wind Portals Next',
          },
        },
      },
      {
        id: 'Ktisis Hermes True Aero II',
        type: 'StartsUsing',
        netRegex: { id: ['6528', '6529'], source: 'Hermes', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Spread => Move Out of Follow-up Circles',
          },
        },
      },
    ],
  });
})();
