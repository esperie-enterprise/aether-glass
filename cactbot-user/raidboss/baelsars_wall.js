// Supplemental strategy triggers for Baelsar's Wall (ZoneId: 1114)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream baelsars_wall.ts and baelsars_wall.txt.

(() => {
  Options.Triggers.push({
    id: 'BaelsarsWall',
    zoneId: ZoneId.BaelsarsWall ?? 1114,
    mergeWithUpstream: true,
    triggers: [
      // -------------------- Magitek Predator ---------------------
      {
        id: 'Baelsar Magitek Missile',
        type: 'Ability',
        netRegex: { id: '1CB4', source: 'Magitek Predator', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Magitek Missile — Spread Away from Targeted Circle AoEs!' },
        },
      },

      // --------------------- Armored Weapon ----------------------
      {
        id: 'Baelsar Diffractive Laser',
        type: 'StartsUsing',
        netRegex: { id: '1CBB', source: 'Armored Weapon', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Diffractive Laser — Move Out of Frontal Cleave!' },
        },
      },
      {
        id: 'Baelsar Distress Beacon',
        type: 'StartsUsing',
        netRegex: { id: '1CBE', source: 'Armored Weapon', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Distress Beacon — Kill Reinforcements (Stun Needle Burst)!' },
        },
      },
      {
        id: 'Baelsar Magitek Bit',
        type: 'StartsUsing',
        netRegex: { id: '1CBD', source: 'Armored Weapon', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Magitek Bits Active — Watch Cross-Arena Laser Lines!' },
        },
      },
      {
        id: 'Baelsar Assault Cannon',
        type: 'StartsUsing',
        netRegex: { id: '1CC0', source: 'Magitek Bit', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Assault Cannon — Stand in Safe Gaps Between Bit Lasers!' },
        },
      },

      // ----------------------- The Griffin -----------------------
      {
        id: 'Baelsar Sanguine Blade',
        type: 'StartsUsing',
        netRegex: { id: '1CC5', source: 'The Griffin', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Sanguine Blade — Get Behind The Griffin (Half-Room Cleave)!' },
        },
      },
      {
        id: 'Baelsar Lionshead',
        type: 'StartsUsing',
        netRegex: { id: '1CCA', source: 'The Griffin', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Lionshead (Raidwide) — Burn One Blade for Safe Spot!' },
        },
      },
      {
        id: 'Baelsar Big Boot Kick',
        type: 'Ability',
        netRegex: { id: '1CC7', source: 'The Griffin' },
        suppressSeconds: 5,
        alertText: (data, matches, output) => {
          if (data.me === matches.target)
            return output.onYou();
          return output.onPlayer({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          onYou: { en: 'Big Boot Knockback on YOU — Reposition to Safe Spot!' },
          onPlayer: { en: 'Big Boot Knockback on ${player}' },
        },
      },
      {
        id: 'Baelsar Corrosion',
        type: 'StartsUsing',
        netRegex: { id: '1CCC', source: 'Blade Of The Griffin', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Corrosion — Stand in Safe Corner Where Blade Was Destroyed!' },
        },
      },
    ],
  });
})();
