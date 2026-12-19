// Actionable gap-fill overlay for Dragonsong's Reprise (Ultimate) (ZoneId: 968)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream dragonsongs_reprise_ultimate.txt.

(() => {
  Options.Triggers.push({
    id: 'DragonsongsRepriseUltimate',
    zoneId: ZoneId.DragonsongsRepriseUltimate ?? 968,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'DSR Holy Shield Bash Overlay',
        type: 'StartsUsing',
        netRegex: { id: '62D1', source: 'Ser Adelphel', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tankbuster Stun + Bladedance — Mitigate / Invuln (Holy Shield Bash)' },
        },
      },
      {
        id: 'DSR Heavensblaze Stack Overlay',
        type: 'StartsUsing',
        netRegex: { id: '62DD', source: 'Ser Charibert', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Party Stack (Heavensblaze)' },
        },
      },
      {
        id: 'DSR Ultimate End Prep Overlay',
        type: 'Ability',
        netRegex: { id: '63BD', source: 'King Thordan', capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide Incoming — Mitigate (Ultimate End)' },
        },
      },
      {
        id: 'DSR Aetheric Burst Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['63C3', '6B88'], source: 'King Thordan', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage — Burn King Thordan!' },
        },
      },
      {
        id: 'DSR Final Chorus Raidwide Overlay',
        type: 'StartsUsing',
        netRegex: { id: '6708', source: 'Nidhogg', capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Phase 3 Raidwide — Mitigate (Final Chorus)' },
        },
      },
      {
        id: 'DSR Revenge of the Horde Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['7436', '6722', '6D21'], source: ['Nidhogg', 'Hraesvelgr'], capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage — Burn Boss!' },
        },
      },
      {
        id: 'DSR Spear Pierce Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '69B5', source: 'Spear of the Fury', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spear Enrage — Burn Spear of the Fury!' },
        },
      },
      {
        id: 'DSR Wroth Flames Overlay',
        type: 'StartsUsing',
        netRegex: { id: '6D45', source: 'Nidhogg', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Wroth Flames — Prepare Akh Morn Bait & Dodge Cauterize' },
        },
      },
      {
        id: 'DSR Phase 7 Alternative End Transition Overlay',
        type: 'Ability',
        netRegex: { id: '71E4', source: ['King Thordan', 'Nidhogg'], capture: false },
        suppressSeconds: 15,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Phase 7 Transition — Heavy Mitigation & Shields (Alternative End)' },
        },
      },
      {
        id: 'DSR P7 Exaflare Edge Overlay',
        type: 'StartsUsing',
        netRegex: { id: '6D9B', source: 'Dragon-king Thordan', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Exaflare\'s Edge — Dodge Exaflares' },
        },
      },
      {
        id: 'DSR P7 Akh Morn Edge Overlay',
        type: 'StartsUsing',
        netRegex: { id: '6D93', source: 'Dragon-king Thordan', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Akh Morn\'s Edge — Tower Stacks + Heavy Mitigation' },
        },
      },
      {
        id: 'DSR P7 Morn Afah Edge Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '6E2E', source: 'Dragon-king Thordan', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Final Enrage — Burn Dragon-king Thordan!' },
        },
      },
    ],
  });
})();
