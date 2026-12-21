// Actionable strategy-augmented triggers for The Merchant's Tale (Normal Variant Dungeon, ZoneId: 1315 / 0x523)
// Covers all 6 bosses across all 13 routes (Rukhkh, Genie of the Lamp, Pari of Plenty,
// Lone Swordmaster, Darya the Sea-maid, and Secret Route 13 boss Deadly Dandan) plus key route trash/mini-bosses.
// Every Action/Effect/Tether ID verified directly via XIVAPI v2 & live Zone 0x523 ACT logs.

(() => {
  const pariArenaCenterX = -760.0;

  const pariFableflightSafeHalf = (id, x) => {
    const isEast = x > pariArenaCenterX + 5.0;
    const isWest = x < pariArenaCenterX - 5.0;
    const isRight = id === 'B174';
    const isLeft = id === 'B175';
    if (!isEast && !isWest)
      return undefined;
    if ((isEast && isRight) || (isWest && isLeft))
      return 'South';
    if ((isEast && isLeft) || (isWest && isRight))
      return 'North';
    return undefined;
  };

  // Safe perpendicular/opposite compass direction from an enemy beam/wave heading
  const dirFromHeading = (h) => {
    const s = Math.sin(h);
    const c = Math.cos(h);
    if (Math.abs(c) > Math.abs(s))
      return c > 0 ? 'South' : 'North';
    return s > 0 ? 'East' : 'West';
  };

  const oppositeAxisFromHeading = (h) => {
    const s = Math.sin(h);
    const c = Math.cos(h);
    if (Math.abs(c) > 0.85)
      return 'East / West';
    if (Math.abs(s) > 0.85)
      return 'North / South';
    return (s * c > 0) ? 'NE / SW' : 'NW / SE';
  };

  const triggerSet = {
    id: 'TheMerchantsTale',
    zoneId: ZoneId.TheMerchantsTale ?? 1315,
    initData: () => ({
      pariChains: [],
    }),
    triggers: [
      // ======================= ROUTE MINI-BOSSES & TRASH =======================
      {
        id: 'Merchants Tale Stone Puppet Magnetic Rock',
        type: 'StartsUsing',
        netRegex: { source: 'Stone Puppet', id: 'B299', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Magnetic Rock — Watch Pull/Push & Dodge Rock AoEs' },
        },
      },
      {
        id: 'Merchants Tale Trash Self-destruct',
        type: 'StartsUsing',
        netRegex: { id: 'B29A', capture: false },
        suppressSeconds: 4,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Self-destruct — Interrupt or Get Out!' },
        },
      },
      {
        id: 'Merchants Tale Trash Sanguine Bite',
        type: 'StartsUsing',
        netRegex: { id: 'B29B', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Frontal Cleave (Sanguine Bite)' },
        },
      },
      {
        id: 'Merchants Tale Trash Bubble Shower',
        type: 'StartsUsing',
        netRegex: { id: 'B2A1', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Frontal Cone (Bubble Shower)' },
        },
      },
      {
        id: 'Merchants Tale Trash Sewer Water',
        type: 'StartsUsing',
        netRegex: { id: ['B2A5', 'B2A6'], capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Half-Room Cleave — Move to Safe Side' },
        },
      },
      {
        id: 'Merchants Tale Trash Worse Breath',
        type: 'StartsUsing',
        netRegex: { id: 'B2A7', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Worse Breath — Get Behind Mob!' },
        },
      },
      {
        id: 'Merchants Tale Trash Water III',
        type: 'StartsUsing',
        netRegex: { id: 'B2A8', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Water AoE' },
        },
      },
      {
        id: 'Merchants Tale Trash Lumbering Leap',
        type: 'StartsUsing',
        netRegex: { id: 'B2A9', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Leap AoE' },
        },
      },
      {
        id: 'Merchants Tale Trash Wild Horn',
        type: 'StartsUsing',
        netRegex: { id: 'B2AB', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Frontal Cone (Wild Horn)' },
        },
      },
      {
        id: 'Merchants Tale Trash Overpower',
        type: 'StartsUsing',
        netRegex: { id: 'B2AC', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Frontal Cone (Overpower)' },
        },
      },
      {
        id: 'Merchants Tale Trash 100-tonze Swipe',
        type: 'StartsUsing',
        netRegex: { id: ['B2B0', 'B2B1'], capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Behind Mob (Frontal Swipe)' },
        },
      },
      {
        id: 'Merchants Tale Trash 100-tonze Swing',
        type: 'StartsUsing',
        netRegex: { id: 'B2B2', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Out (Point-Blank Swing)' },
        },
      },
      {
        id: 'Merchants Tale Trash Eye of the Beholder',
        type: 'StartsUsing',
        netRegex: { id: 'B2B3', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get In (Donut AoE)' },
        },
      },
      {
        id: 'Merchants Tale Trash The Fixer',
        type: 'StartsUsing',
        netRegex: { id: 'B2C7', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide — Mitigate' },
        },
      },

      // ======================= BOSS 1A: RUKHKH =======================
      {
        id: 'Rukhkh Sonic Howl',
        type: 'StartsUsing',
        netRegex: { source: 'Rukhkh', id: 'B2C1', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide — Mitigate (Sonic Howl)' },
        },
      },
      {
        id: 'Rukhkh Streaming Sands',
        type: 'StartsUsing',
        netRegex: { source: 'Rukhkh', id: 'B2C4', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide — Mitigate (Streaming Sands)' },
        },
      },
      {
        id: 'Rukhkh Beaksbane',
        type: 'StartsUsing',
        netRegex: { source: 'Rukhkh', id: 'B2C5' },
        response: Responses.tankBuster(),
      },
      {
        id: 'Rukhkh Biting Scratch',
        type: 'StartsUsing',
        netRegex: { source: 'Rukhkh', id: ['B2C3', 'B9E4'], capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Wide Frontal Cone — Get Behind Boss' },
        },
      },
      {
        id: 'Rukhkh Sphere of Sand',
        type: 'StartsUsing',
        netRegex: { source: 'Rukhkh', id: 'B2B4', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Sand Pearls Spawning — Watch Detonation Order' },
        },
      },
      {
        id: 'Rukhkh Sand Pearl Sphere Shatter',
        type: 'StartsUsing',
        netRegex: { source: 'Sand Pearl', id: ['B2B5', 'B2B6'], capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Away from Sand Pearls (Sphere Shatter)' },
        },
      },
      {
        id: 'Rukhkh Sandplume',
        type: 'StartsUsing',
        netRegex: { source: 'Rukhkh', id: ['B2B7', 'B2B8', 'B6F4'], capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Sandplume Fan AoEs' },
        },
      },
      {
        id: 'Rukhkh Sand Burst',
        type: 'StartsUsing',
        netRegex: { source: 'Rukhkh', id: 'B6F3', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Sand Burst AoEs' },
        },
      },
      {
        id: 'Rukhkh Banishing Mist',
        type: 'StartsUsing',
        netRegex: { source: 'Rukhkh', id: ['B2B9', 'B2BA'], capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Vanishing — Watch Arena Edges for Ambush' },
        },
      },
      {
        id: 'Rukhkh Large Explosive Big Burst',
        type: 'StartsUsing',
        netRegex: { source: 'Large Explosive', id: 'B2BE', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Giant Bomb Exploding — Get Far Away!' },
        },
      },
      {
        id: 'Rukhkh Windborne Seeds',
        type: 'StartsUsing',
        netRegex: { source: 'Rukhkh', id: 'B2C0', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Windborne Seeds — Dodge Seed AoEs' },
        },
      },

      // ======================= BOSS 1B: GENIE OF THE LAMP =======================
      {
        id: 'Genie Supernatural Surprise',
        type: 'StartsUsing',
        netRegex: { id: 'A94F', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide — Mitigate (Supernatural Surprise)' },
        },
      },
      {
        id: 'Genie Rub Burn',
        type: 'StartsUsing',
        netRegex: { id: 'A950' },
        response: Responses.tankBuster(),
      },
      {
        id: 'Genie Parade of Wonders',
        type: 'StartsUsing',
        netRegex: { id: 'A951', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide — Watch Summoned Hazards' },
        },
      },
      {
        id: 'Genie Explosive Ending',
        type: 'StartsUsing',
        netRegex: { id: 'A952', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide — Mitigate' },
        },
      },
      {
        id: 'Genie Glower Power',
        type: 'StartsUsing',
        netRegex: { id: ['A94A', 'A94B', 'A94C', 'A95E'], capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Line Lasers (Glower Power)' },
        },
      },
      {
        id: 'Genie Spectacular Sparks',
        type: 'StartsUsing',
        netRegex: { id: ['A953', 'A954', 'A955'], capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Spark Line AoEs' },
        },
      },
      {
        id: 'Genie Fabulous Firecrackers',
        type: 'StartsUsing',
        netRegex: { id: ['A957', 'A958', 'A959', 'A95A'], capture: false },
        suppressSeconds: 4,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Check Glowing Arm — Dodge Half-Room Cleave' },
        },
      },
      {
        id: 'Genie A Sailor Tale',
        type: 'StartsUsing',
        netRegex: { id: 'A95C', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Watch Ship & Wave Lanes' },
        },
      },
      {
        id: 'Genie Chart Course',
        type: 'StartsUsing',
        netRegex: { id: 'A95F', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Chart Course — Dodge Voyage Charge Paths' },
        },
      },
      {
        id: 'Genie Hoard Wealth',
        type: 'StartsUsing',
        netRegex: { id: 'A96C', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Frontal Cone — Get Behind Boss' },
        },
      },
      {
        id: 'Genie Lamp Lighting',
        type: 'StartsUsing',
        netRegex: { id: 'B212', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Lamp Lighting — Dodge Line AoEs' },
        },
      },

      // ======================= FINAL BOSS A: PARI OF PLENTY (LEFT) =======================
      {
        id: 'Pari Normal Heat Burst',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B1CB', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide — Mitigate (Heat Burst)' },
        },
      },
      {
        id: 'Pari Normal Fire of Victory',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B1CE' },
        response: Responses.tankCleave(),
      },
      {
        id: 'Pari Normal Scouring Scorn',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B1B1', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide — Mitigate' },
        },
      },
      {
        id: 'Pari Normal Fireflight',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B16E', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Carpet Sweep — Dodge Flight Line => Under Boss' },
        },
      },
      {
        id: 'Pari Normal Left/Right Fireflight',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: ['B172', 'B173'] },
        durationSeconds: 7,
        alertText: (_data, matches, output) =>
          matches.id === 'B172' ? output.rightFire() : output.leftFire(),
        outputStrings: {
          rightFire: { en: 'Right Sweep — Stay Left of Carpet => Under Boss' },
          leftFire: { en: 'Left Sweep — Stay Right of Carpet => Under Boss' },
        },
      },
      {
        id: 'Pari Normal Left/Right Fableflight',
        type: 'StartsUsing',
        netRegex: { id: ['B174', 'B175'] },
        durationSeconds: 7,
        alertText: (_data, matches, output) => {
          const safeHalf = pariFableflightSafeHalf(matches.id, parseFloat(matches.x));
          if (safeHalf === 'North')
            return output.northSafe();
          if (safeHalf === 'South')
            return output.southSafe();
          return matches.id === 'B174' ? output.rightFire() : output.leftFire();
        },
        outputStrings: {
          northSafe: { en: 'North Half Safe (Dodge Carpet Sweep)' },
          southSafe: { en: 'South Half Safe (Dodge Carpet Sweep)' },
          rightFire: { en: 'Right Fableflight — Stay Left of Carpet' },
          leftFire: { en: 'Left Fableflight — Stay Right of Carpet' },
        },
      },
      {
        id: 'Pari Normal Fireflight Three Nights',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: ['B193', 'B194'] },
        durationSeconds: 8,
        alertText: (_data, matches, output) =>
          matches.id === 'B193' ? output.rightWheel() : output.leftWheel(),
        outputStrings: {
          rightWheel: { en: '3x Wheel Sweeps (Right) — Dodge Opposite Each Turn' },
          leftWheel: { en: '3x Wheel Sweeps (Left) — Dodge Opposite Each Turn' },
        },
      },
      {
        id: 'Pari Normal Sun Circlet',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B186', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Under Boss (Donut AoE)' },
        },
      },
      {
        id: 'Pari Normal Doubling Chains',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B093', capture: false },
        durationSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stack Center for Chains (Prepare to Break)' },
        },
      },
      {
        id: 'Pari Normal Charmed Chains Reset',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B08F', capture: false },
        run: (data) => {
          data.pariChains = [];
        },
      },
      {
        id: 'Pari Normal Charmed Chains Tether',
        type: 'Tether',
        netRegex: { id: '0009' },
        condition: (data, matches) => matches.source === data.me || matches.target === data.me,
        preRun: (data, matches) => {
          data.pariChains.push(matches);
        },
        delaySeconds: 0.3,
        alertText: (data, _matches, output) => {
          const chain = data.pariChains.find((c) => c.source === data.me || c.target === data.me);
          if (chain === undefined)
            return;
          const partner = chain.source === data.me ? chain.target : chain.source;
          return output.chainedTo({ player: data.party.member(partner) });
        },
        run: (data) => {
          data.pariChains = [];
        },
        outputStrings: {
          chainedTo: { en: 'Chained to ${player} — Run Opposite to Break' },
        },
      },
      {
        id: 'Pari Normal Burning Chains On You',
        type: 'GainsEffect',
        netRegex: { effectId: '301' },
        condition: Conditions.targetIsYou(),
        suppressSeconds: 2,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Break Chains — Move Apart!' },
        },
      },
      {
        id: 'Pari Normal Charming Baubles',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B1B7', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Watch Baubles — Dodge Cross Beams' },
        },
      },
      {
        id: 'Pari Normal Burning Gleam',
        type: 'StartsUsing',
        netRegex: { id: ['B1BA', 'B1BB', 'B1BC'], capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Cross Fire Beams' },
        },
      },
      {
        id: 'Pari Normal Chilling Gleam',
        type: 'StartsUsing',
        netRegex: { id: 'B1BD', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Cross Frost Beams' },
        },
      },
      {
        id: 'Pari Normal Spurning Flames',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B1A8', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide — Prepare for Sparks & Pillars' },
        },
      },
      {
        id: 'Pari Normal Impassioned Sparks',
        type: 'StartsUsing',
        netRegex: { id: ['B1AB', 'B1AE'], capture: false },
        suppressSeconds: 5,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bait & Dodge Sparks => Soak Towers' },
        },
      },
      {
        id: 'Pari Normal Burning Pillar',
        type: 'StartsUsing',
        netRegex: { id: 'B1D6', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Soak Flame Towers' },
        },
      },
      {
        id: 'Pari Normal Strong Wind',
        type: 'StartsUsing',
        netRegex: { id: ['B1C3', 'B1C4'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Strong Wind — Watch Wind Sprites & Dodge' },
        },
      },
      {
        id: 'Pari Normal Gale Cannon',
        type: 'StartsUsing',
        netRegex: { id: ['B1C6', 'B1C8', 'B1C9', 'B1CA'], capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Wind/Dive AoE' },
        },
      },

      // ======================= FINAL BOSS B: LONE SWORDMASTER (MIDDLE) =======================
      {
        id: 'Lone Swordmaster Normal Steelsbreath Release',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: ['B628', 'B62E'], capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide — Mitigate (Steelsbreath Release)' },
        },
      },
      {
        id: 'Lone Swordmaster Normal Concentrativity',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B634', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide + Knockback — Mitigate / Arm\'s Length' },
        },
      },
      {
        id: 'Lone Swordmaster Normal Sting of the Scorpion',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B635' },
        response: Responses.tankBuster(),
      },
      {
        id: 'Lone Swordmaster Normal Malefic Quartering',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B610', capture: false },
        durationSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Check True-North Ring — Keep Red Quadrant Away from Beams' },
        },
      },
      {
        id: 'Lone Swordmaster Normal Malefic Alignment',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: ['B618', 'B619'], capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ring Updating — Check New Red Quadrant' },
        },
      },
      {
        id: 'Lone Swordmaster Normal Vanishing Horizon',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B615', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Vanishing Beams — Dodge Lines & Protect Red Side' },
        },
      },
      {
        id: 'Lone Swordmaster Normal Shifting Horizon',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B625', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Shifting Beams — Dodge Lines & Protect Red Side' },
        },
      },
      {
        id: 'Lone Swordmaster Normal Lash of Light',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B616', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Cone Slashes (Lash of Light)' },
        },
      },
      {
        id: 'Lone Swordmaster Normal Will of the Underworld',
        type: 'StartsUsing',
        netRegex: { id: ['B617', 'B9D3'] },
        suppressSeconds: 4,
        alertText: (_data, matches, output) => {
          const h = parseFloat(matches.heading);
          if (Number.isNaN(h))
            return output.fallback();
          return output.safe({ axis: oppositeAxisFromHeading(h) });
        },
        outputStrings: {
          safe: { en: 'Half-Room Beam — Safe Side: ${axis} (Align Ring)' },
          fallback: { en: 'Half-Room Beam — Align Safe Malefic Side' },
        },
      },
      {
        id: 'Lone Swordmaster Normal Unyielding Will',
        type: 'StartsUsing',
        netRegex: { source: 'Force of Will', id: 'BE0B', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Force of Will — Face Safe Quadrant Toward Origin' },
        },
      },
      {
        id: 'Lone Swordmaster Normal Earth-rending Eight',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B61A', capture: false },
        suppressSeconds: 4,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge 8-Way Star Lines & Ground AoEs' },
        },
      },
      {
        id: 'Lone Swordmaster Normal Waiting Wounds',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B61D', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '3x Delayed AoEs — Stand in 3rd => Move Into 1st' },
        },
      },
      {
        id: 'Lone Swordmaster Normal Heavens Confluence',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: ['B621', 'B624', 'B9C8', 'B9C9'], capture: false },
        suppressSeconds: 4,
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavens\' Confluence — Watch Sword Ring (In / Out)' },
        },
      },
      {
        id: 'Lone Swordmaster Normal Magnetism',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B62A', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Magnetism — Check Pull vs Push' },
        },
      },
      {
        id: 'Lone Swordmaster Normal Repel',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B62B', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback (Repel) — Arm\'s Length / Align Safe' },
        },
      },
      {
        id: 'Lone Swordmaster Normal Attract',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B62C', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Draw-In (Attract) — Prepare to Move Out' },
        },
      },
      {
        id: 'Lone Swordmaster Normal Plummet',
        type: 'StartsUsing',
        netRegex: { id: ['B62F', 'B630', 'B631'], capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Falling Blade AoEs' },
        },
      },
      {
        id: 'Lone Swordmaster Normal Maw of the Wolf',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: ['B632', 'B633'], capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Frontal Line Slash (Maw of the Wolf)' },
        },
      },
      {
        id: 'Lone Swordmaster Normal Crusher of Lions',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'BB79', capture: false },
        suppressSeconds: 4,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Crusher of Lions — Dodge Conal Cleaves' },
        },
      },

      // ======================= FINAL BOSS C: DARYA THE SEA-MAID (RIGHT) =======================
      {
        id: 'Darya Normal Piercing Plunge',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B2EB', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide — Mitigate (Piercing Plunge)' },
        },
      },
      {
        id: 'Darya Normal Familiar Call',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B2CB', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Sea Creatures Spawning on Edges — Watch Score Next' },
        },
      },
      {
        id: 'Darya Normal Echoed Serenade',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: ['B2CC', 'B2CD'], capture: false },
        suppressSeconds: 5,
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Memorize Score Order — Dodge Creature Line AoEs' },
        },
      },
      {
        id: 'Darya Normal Swimming in the Air',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B2D0', capture: false },
        durationSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Watch Overhead — Prepare to Dodge Water Drops' },
        },
      },
      {
        id: 'Darya Normal Hydrofall',
        type: 'StartsUsing',
        netRegex: { id: 'B2D1', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Hydrofall Circles' },
        },
      },
      {
        id: 'Darya Normal Sunken Treasure',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B2D2', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Water Orbs — Stand by Late Cracks => Move Into First' },
        },
      },
      {
        id: 'Darya Normal Aqua Spear',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B2D7', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Water Spears' },
        },
      },
      {
        id: 'Darya Normal Big Wave',
        type: 'StartsUsing',
        netRegex: { id: 'B2DA' },
        suppressSeconds: 4,
        durationSeconds: 6,
        alertText: (_data, matches, output) => {
          const h = parseFloat(matches.heading);
          if (Number.isNaN(h))
            return output.fallback();
          return output.wave({ dir: dirFromHeading(h) });
        },
        outputStrings: {
          wave: { en: 'Big Wave Sweeping ${dir} — Dodge Perpendicular!' },
          fallback: { en: 'Big Wave — Watch Wave Direction & Dodge' },
        },
      },
      {
        id: 'Darya Normal Ceaseless Current',
        type: 'StartsUsing',
        netRegex: { id: 'B2DD' },
        suppressSeconds: 5,
        durationSeconds: 7,
        alertText: (_data, matches, output) => {
          const h = parseFloat(matches.heading);
          if (Number.isNaN(h))
            return output.fallback();
          return output.exa({ axis: oppositeAxisFromHeading(h) });
        },
        outputStrings: {
          exa: { en: 'Exaflare Waves — Safe Lanes: ${axis} (Step Into Cleared)' },
          fallback: { en: 'Exaflare Waves — Step Into Cleared Lanes' },
        },
      },
      {
        id: 'Darya Normal Surging Current',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B2DF', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Side/Cross Wave' },
        },
      },
      {
        id: 'Darya Normal Receding Twin Tides',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B2E1', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Out then In (Point-Blank => Donut)' },
        },
      },
      {
        id: 'Darya Normal Encroaching Twin Tides',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B2E4', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'In then Out (Donut => Point-Blank)' },
        },
      },
      {
        id: 'Darya Normal Aqua Ball',
        type: 'StartsUsing',
        netRegex: { id: ['B2E7', 'B2DB'], capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bait & Dodge Water Puddles' },
        },
      },
      {
        id: 'Darya Normal Hydrocannon',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B2E9', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Line Cannon' },
        },
      },
      {
        id: 'Darya Normal Alluring Order',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B2EC', capture: false },
        durationSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Forced March — Face Safe Direction!' },
        },
      },

      // ======================= SECRET BOSS (ROUTE 13): DEADLY DANDAN =======================
      {
        id: 'Deadly Dandan Devour',
        type: 'StartsUsing',
        netRegex: { id: ['B215', 'B22E'], capture: false },
        suppressSeconds: 5,
        durationSeconds: 6,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Devour — Watch Arrow Path & Dodge Dash!' },
        },
      },
      {
        id: 'Deadly Dandan Spit',
        type: 'StartsUsing',
        netRegex: { id: 'B222', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Wide Frontal Spit — Get Behind Boss' },
        },
      },
      {
        id: 'Deadly Dandan Tidal Guillotine',
        type: 'StartsUsing',
        netRegex: { id: 'B224', capture: false },
        durationSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tidal Guillotine — Move Away from Eruption Zone' },
        },
      },
      {
        id: 'Deadly Dandan Stinging Tentacle',
        type: 'StartsUsing',
        netRegex: { id: 'B227', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Rotating Tentacle Lines — Watch Spin & Pre-Position' },
        },
      },
      {
        id: 'Deadly Dandan Maw of the Deep',
        type: 'StartsUsing',
        netRegex: { id: 'B229', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Out (Maw of the Deep)' },
        },
      },
      {
        id: 'Deadly Dandan Strewn Bubbles',
        type: 'StartsUsing',
        netRegex: { id: 'B22B', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Strewn Bubbles Spawning — Do Not Touch Bubbles!' },
        },
      },
      {
        id: 'Deadly Dandan Murky Waters',
        type: 'StartsUsing',
        netRegex: { id: 'B22F', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide — Mitigate (Murky Waters)' },
        },
      },
      {
        id: 'Deadly Dandan Swallowed Sea',
        type: 'StartsUsing',
        netRegex: { id: 'B230', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Wide Frontal Cleave — Get Behind Boss' },
        },
      },
    ],
  };

  Options.Triggers.push(triggerSet);
})();
