// Actionable gap-fill overlay for The Omega Protocol (Ultimate) (ZoneId: 1122)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream the_omega_protocol.txt.

(() => {
  Options.Triggers.push({
    id: 'TheOmegaProtocolUltimate',
    zoneId: ZoneId.TheOmegaProtocolUltimate ?? 1122,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'TOP P1 Atomic Ray Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7AF8', source: 'Omega', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Phase 1 Enrage — Burn Omega!' },
        },
      },
      {
        id: 'TOP P2 Limitless Synergy Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7B38', source: 'Omega', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Limitless Synergy — Tanks Grab Tethers' },
        },
      },
      {
        id: 'TOP P3 Hello World Raidwide Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7B55', source: 'Omega', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide — Mitigate (Hello, World)' },
        },
      },
      {
        id: 'TOP P3 Critical Error Raidwide Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7B64', source: 'Omega', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide — Mitigate (Critical Error)' },
        },
      },
      {
        id: 'TOP P3 Ion Efflux Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7B48', source: 'Omega', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Phase 3 Enrage — Burn Final Omega!' },
        },
      },
      {
        id: 'TOP P4 Blue Screen Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7B7B', source: 'Omega', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Blue Screen — Heavy Mitigation / Burn Below 20%!' },
        },
      },
      {
        id: 'TOP P5 Solar Ray Tankbuster Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['81AC', '81AD'], source: 'Omega-M' },
        suppressSeconds: 5,
        alertText: (data, matches, output) => {
          if (matches.target === data.me)
            return output.onYou();
          return output.onOther({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          onYou: { en: 'Double Tankbuster on YOU — Invuln / Mitigate (Solar Ray)' },
          onOther: { en: 'Double Tankbuster on ${player} (Solar Ray)' },
        },
      },
      {
        id: 'TOP P5 Blind Faith Transition Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7B87', source: 'Omega-M', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Phase 5 Check — Mitigate & Burn (Blind Faith)' },
        },
      },
      {
        id: 'TOP P6 Magic Number LB3 Check Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7BB6', source: 'Alpha Omega', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Magic Number — Tank LB3 + Healer LB3!' },
        },
      },
      {
        id: 'TOP P6 Final Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7BA0', source: 'Alpha Omega', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Final Enrage — Burn Alpha Omega!' },
        },
      },
    ],
  });
})();
