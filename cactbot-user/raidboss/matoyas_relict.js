// Actionable gap-fill overlay for Matoya's Relict (ZoneId: 933)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream matoyas_relict.ts and matoyas_relict.txt.

(() => {
  Options.Triggers.push({
    id: 'MatoyasRelict',
    zoneId: ZoneId.MatoyasRelict ?? 933,
    mergeWithUpstream: true,
    triggers: [
      // -------------------------- Boss 1: Mudman -----------------------------
      {
        id: 'Matoyas Mudman Petrified Peat Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5480', source: 'Mudman', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Guide Tethered Mudballs Into Floor Holes!' },
        },
      },
      {
        id: 'Matoyas Mudman Brittle Breccia Overlay',
        type: 'StartsUsing',
        netRegex: { id: '548D', source: 'Mudman', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Expanding Earth Cleaves' },
        },
      },

      // --------------------------- Boss 2: Nixie -----------------------------
      {
        id: 'Matoyas Nixie Splish-Splash Overlay',
        type: 'StartsUsing',
        netRegex: { id: '598D', source: 'Nixie', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Water Spout Geysers' },
        },
      },

      // ----------------------- Boss 3: Mother Porxie -------------------------
      {
        id: 'Matoyas Porxie Barbeque Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5B23', source: 'Mother Porxie', capture: false },
        suppressSeconds: 6,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Fight Suction! Run Away From Fire Zone & Dodge Debris!' },
        },
      },
      {
        id: 'Matoyas Porxie To A Crisp Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5924', source: 'Mother Porxie', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stay Out of Front Fire Zone!' },
        },
      },
      {
        id: 'Matoyas Porxie Sprite Buffet Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5926', source: 'Aeolian Cave Sprite', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Wind Line AoEs While Fighting Suction' },
        },
      },
    ],
  });
})();
