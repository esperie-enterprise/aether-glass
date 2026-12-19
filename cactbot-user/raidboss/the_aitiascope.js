// Actionable gap-fill overlay for The Aitiascope (ZoneId: 978)
// Uses mergeWithUpstream: true so ALL upstream triggers and timeline stay intact.
// All ability IDs verified directly from upstream the_aitiascope.ts and the_aitiascope.txt.

(() => {
  Options.Triggers.push({
    id: 'TheAitiascope',
    zoneId: ZoneId.TheAitiascope ?? 978,
    mergeWithUpstream: true,
    triggers: [
      // ------------------- Livia the Undeterred --------------------
      {
        id: 'Aitiascope Livia Aglaea Shot',
        type: 'StartsUsing',
        netRegex: { id: '6445', source: 'Livia the Undeterred', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Aether Orbs Spawning — Dodge Orb Line/Cross AoEs',
          },
        },
      },
      {
        id: 'Aitiascope Livia Odi et Amo',
        type: 'StartsUsing',
        netRegex: { id: '644B', source: 'Livia the Undeterred', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Spread Circles => Stack Next',
          },
        },
      },
      {
        id: 'Aitiascope Livia Disparagement',
        type: 'StartsUsing',
        netRegex: { id: '644A', source: 'Livia the Undeterred', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Get Behind Boss (Frontal Cone)',
          },
        },
      },

      // ------------------ Rhitahtyn the Unshakable -----------------
      {
        id: 'Aitiascope Rhitahtyn Tartarean Spark',
        type: 'StartsUsing',
        netRegex: { id: '6457', source: 'Rhitahtyn the Unshakable', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Targeted Line AoE',
          },
        },
      },
      {
        id: 'Aitiascope Rhitahtyn Vexillatio',
        type: 'StartsUsing',
        netRegex: { id: '644E', source: 'Rhitahtyn the Unshakable', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Crystal Walls Forming — Stay Center & Spot Cracked Crystal',
          },
        },
      },

      // --------------------- Amon the Undying ----------------------
      {
        id: 'Aitiascope Amon Thundaga Forte',
        type: 'StartsUsing',
        netRegex: { id: '645A', source: 'Amon the Undying', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Move to Edge (Proximity) => Dodge Lightning Waves',
          },
        },
      },
      {
        id: 'Aitiascope Amon Strophe Antistrophe',
        type: 'StartsUsing',
        netRegex: { id: ['645D', '645E'], source: 'Amon the Undying', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Portals Rising — Stand at Thin Edges (Avoid Flat Faces)',
          },
        },
      },
      {
        id: 'Aitiascope Amon Epode',
        type: 'StartsUsing',
        netRegex: { id: '645F', source: 'Amon the Undying', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Wide Portal Line Beams',
          },
        },
      },
      {
        id: 'Aitiascope Amon Eruption Forte',
        type: 'StartsUsing',
        netRegex: { id: ['6085', '6468'], source: 'Amon the Undying', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Keep Moving — Dodge Baited Eruption Circles',
          },
        },
      },
    ],
  });
})();
