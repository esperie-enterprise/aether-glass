// Supplemental strategy triggers for The Vault (ZoneId: 1066)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream the_vault.ts and the_vault.txt.

(() => {
  Options.Triggers.push({
    id: 'TheVault',
    zoneId: ZoneId.TheVault ?? 1066,
    mergeWithUpstream: true,
    triggers: [
      // ---------------------- Ser Grinnaux -----------------------
      {
        id: 'The Vault Dimensional Collapse',
        type: 'StartsUsing',
        netRegex: { id: '1028', source: 'Ser Grinnaux', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dimensional Collapse — Move Out of Floor Telegraphs!' },
        },
      },
      {
        id: 'The Vault Hyperdimensional Slash',
        type: 'StartsUsing',
        netRegex: { id: '1026', source: 'Ser Grinnaux', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Hyperdimensional Slash — Dodge Line AoE & Avoid Edge Rifts!' },
        },
      },
      {
        id: 'The Vault Dimensional Rip',
        type: 'StartsUsing',
        netRegex: { id: '102C', source: 'Ser Grinnaux', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dimensional Rip — Move Out of Dark Gravity Puddle!' },
        },
      },

      // ---------------------- Ser Charibert ----------------------
      {
        id: 'The Vault Heavensflame',
        type: 'StartsUsing',
        netRegex: { id: '1031', source: 'Ser Charibert', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavensflame — Move Out of Fire Circles!' },
        },
      },
    ],
  });
})();
