// Actionable gap-fill overlay for The Unending Coil of Bahamut (Ultimate) (ZoneId: 733)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream unending_coil_ultimate.txt.

(() => {
  Options.Triggers.push({
    id: 'TheUnendingCoilOfBahamutUltimate',
    zoneId: ZoneId.TheUnendingCoilOfBahamutUltimate ?? 733,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'UCU Aetheric Profusion Overlay',
        type: 'StartsUsing',
        netRegex: { id: '26B1', source: 'Twintania', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get in Neurolink + Mitigate (Aetheric Profusion)' },
        },
      },
      {
        id: 'UCU Nael Megaflare Overlay',
        type: 'StartsUsing',
        netRegex: { id: '26BA', source: 'Nael deus Darnus', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide — Mitigate (Megaflare)' },
        },
      },
      {
        id: 'UCU Seventh Umbral Era Transition Overlay',
        type: 'Ability',
        netRegex: { id: '26D1', source: 'Bahamut Prime', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Phase 3 Transition — Tank LB3 / Heavy Mit for Calamitous Blaze' },
        },
      },
      {
        id: 'UCU Adds Phase Transition Overlay',
        type: 'Ability',
        netRegex: { id: '26E8', source: 'Bahamut Prime', capture: false },
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Adds Phase — Split Twintania & Nael' },
        },
      },
    ],
  });
})();
