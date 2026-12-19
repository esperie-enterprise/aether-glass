// Actionable strategy-augmented triggers & timeline for Sigmascape V3.0 Normal (O7N - Guardian, ZoneId: 750)
// Preserves all 9 upstream triggers + 1 timelineTrigger and adds Ultros/Dadaluma/Bibliotaph phase alerts, Missiles, Tentacles, Chain/Main Cannon, and Aura Cannon.
// All ability, effect, headmarker, and NPC IDs verified from upstream o7n.ts & o7n.txt.

(() => {
  Options.Triggers.push({
    id: 'SigmascapeV30',
    zoneId: ZoneId.SigmascapeV30 ?? 750,
    overrideTimelineFile: true,
    timelineFile: 'o7n.txt',
    initData: () => ({}),
    timelineTriggers: [
      {
        id: 'O7N Chakra Burst Towers',
        regex: /Chakra Burst/,
        beforeSeconds: 9,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Soak Glowing Chakra Towers (1 Player Each)!' },
        },
      },
      {
        id: 'O7N Chain Cannon',
        regex: /Chain Cannon/,
        beforeSeconds: 4,
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Chain Cannon — Keep Moving to Kite Rapid AoEs!' },
        },
      },
      {
        id: 'O7N Main Cannon',
        regex: /Main Cannon/,
        beforeSeconds: 4,
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Main Cannon — Run Far Away from Proximity Marker!' },
        },
      },
      {
        id: 'O7N Aura Cannon',
        regex: /Aura Cannon/,
        beforeSeconds: 4,
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Dadaluma Frontal Line AoE (Aura Cannon)!' },
        },
      },
    ],
    triggers: [
      {
        id: 'O7N Diffractive Plasma',
        type: 'StartsUsing',
        netRegex: { id: '276E', source: 'Guardian', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Diffractive Plasma) — Mitigate & Heal!' },
        },
      },
      {
        id: 'O7N Magitek Ray',
        type: 'StartsUsing',
        netRegex: { id: '276B', source: 'Guardian', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Off Front Line (Magitek Ray — Untelegraphed)!' },
        },
      },
      {
        id: 'O7N Arm And Hammer',
        type: 'StartsUsing',
        netRegex: { id: '276C', source: 'Guardian' },
        alertText: (data, matches, output) => {
          if (data.me === matches.target)
            return output.onYou();
          return output.onOther({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          onYou: { en: 'Tankbuster (Arm and Hammer) on YOU — Mitigate!' },
          onOther: { en: 'Tankbuster on ${player} — Mitigate / Heal!' },
        },
      },
      {
        id: 'O7N Shockwave',
        type: 'StartsUsing',
        netRegex: { id: '2766', source: 'Guardian', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback (Shockwave) — Get Close to Boss or Arm\'s Length! Avoid Electric Wall!' },
        },
      },
      {
        id: 'O7N Diffractive Laser',
        type: 'GainsEffect',
        // Air Force Simulation effect happens ~3 seconds before Diffractive Laser (2761) starts casting.
        netRegex: { effectId: '5D2', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Air Force Loaded — Get OUT from Boss (Diffractive Laser)!' },
        },
      },
      {
        id: 'O7N Ultros Simulation',
        type: 'GainsEffect',
        netRegex: { effectId: '5D1', target: 'Guardian', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ultros Loaded — Watch for Ink Puddles & Tentacle Slams!' },
        },
      },
      {
        id: 'O7N Dadaluma Simulation',
        type: 'GainsEffect',
        netRegex: { effectId: '5D3', target: 'Guardian', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dadaluma Loaded — Get Close to Boss for Incoming Knockback!' },
        },
      },
      {
        id: 'O7N Bibliotaph Simulation',
        type: 'GainsEffect',
        netRegex: { effectId: '5D4', target: 'Guardian', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bibliotaph Loaded — Prep to Soak 3-Person Demon Towers!' },
        },
      },
      {
        id: 'O7N Prey',
        type: 'HeadMarker',
        netRegex: { id: '001E' },
        alertText: (data, matches, output) => {
          if (data.me === matches.target)
            return output.onYou();
          return output.onOther({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          onYou: { en: 'Prey on YOU — Move to Safe Edge Away from Party!' },
          onOther: { en: 'Prey on ${player} — Stay Clear!' },
        },
      },
      {
        id: 'O7N Bomb Deployment',
        type: 'StartsUsing',
        netRegex: { id: '2762', source: 'Guardian', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stand in Glowing Bomb Circle to Defuse!' },
        },
      },
      {
        id: 'O7N Demon Simulation',
        type: 'StartsUsing',
        netRegex: { id: '2752', source: 'Guardian', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Soak Demon Towers with 3 Players Each!' },
        },
      },
      {
        id: 'O7N Missile Simulation',
        type: 'Ability',
        netRegex: { id: '2764', source: 'Guardian', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Missiles Spawning — Dodge Moving Missiles Across Arena!' },
        },
      },
      {
        id: 'O7N Tentacle Simulation',
        type: 'Ability',
        netRegex: { id: '275E', source: 'Guardian', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tentacles Spawning — Dodge Line Slams (Wallop)!' },
        },
      },
      {
        id: 'O7N Boss Jump Cannons',
        type: 'Ability',
        netRegex: { id: '2937', source: 'Guardian', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Guardian Untargetable — Kite Chain Cannon, Then Run from Main Cannon!' },
        },
      },
      {
        id: 'O7N Kill Phase Adds',
        type: 'AddedCombatant',
        // 7018 = Air Force, 7110 = Dadaluma, 7111 = Ultros, 7113 = Bibliotaph
        netRegex: { npcNameId: ['7018', '7110', '7111', '7113'] },
        suppressSeconds: 3,
        alertText: (_data, matches, output) => output.kill({ name: matches.name }),
        outputStrings: {
          kill: { en: 'Off-Tank Grab & Burn ${name} Add!' },
        },
      },
    ],
  });
})();
