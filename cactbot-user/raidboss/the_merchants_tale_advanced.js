// Actionable strategy-augmented triggers & timeline for The Merchant's Tale (Advanced) (ZoneId: 1316)
// Covers all 3 Advanced bosses: Pari of Plenty, Lone Swordmaster, and Darya the Sea-maid.
// All ability/effect/tether IDs verified directly from the_merchants_tale_advanced.txt & upstream cactbot.

(() => {
  const pariArenaCenterX = -760.0;
  const pariFalseFlameRightFableflight = 'B174';
  const pariFalseFlameLeftFableflight = 'B175';

  const pariFalseFlameFableflightSafeHalf = (id, x) => {
    const threshold = 5.0;
    const isEast = x > pariArenaCenterX + threshold;
    const isWest = x < pariArenaCenterX - threshold;
    const isLeft = id === pariFalseFlameLeftFableflight;
    const isRight = id === pariFalseFlameRightFableflight;
    if (!isEast && !isWest)
      return undefined;
    if (isEast && isRight)
      return 'South';
    if (isEast && isLeft)
      return 'North';
    if (isWest && isRight)
      return 'North';
    if (isWest && isLeft)
      return 'South';
    return undefined;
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
    id: 'TheMerchantsTaleAdvanced',
    zoneId: ZoneId.TheMerchantsTaleAdvanced ?? 1316,
    overrideTimelineFile: true,
    timelineFile: 'the_merchants_tale_advanced.txt',
    initData: () => ({
      pariChains: [],
      pariFalseFlameSafeHalf: undefined,
    }),
    triggers: [
      // ======================= PARI OF PLENTY =======================
      {
        id: 'Pari Heat Burst',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B1CC', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide — Mitigate' },
        },
      },
      {
        id: 'Pari Fire Of Victory',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B1CE' },
        response: Responses.tankCleave(),
      },
      {
        id: 'Pari Scouring Scorn',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B1B2', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide — Mitigate' },
        },
      },
      {
        id: 'Pari Left/Right Fireflight',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: ['B172', 'B173'] },
        durationSeconds: 7,
        alertText: (_data, matches, output) =>
          matches.id === 'B172' ? output.rightFire() : output.leftFire(),
        outputStrings: {
          rightFire: { en: 'Right Sweep (3x) — Stay Left of Carpet => Under Boss' },
          leftFire: { en: 'Left Sweep (3x) — Stay Right of Carpet => Under Boss' },
        },
      },
      {
        id: 'Pari Fireflight Fact and Fiction',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: ['B7B1', 'B7B2'] },
        durationSeconds: 7,
        alertText: (_data, matches, output) =>
          matches.id === 'B7B1' ? output.rightFire() : output.leftFire(),
        outputStrings: {
          rightFire: { en: 'Right Sweep (Fact & Fiction) — Dodge Opposite => Under Boss' },
          leftFire: { en: 'Left Sweep (Fact & Fiction) — Dodge Opposite => Under Boss' },
        },
      },
      {
        id: 'Pari Fireflight Four Long Nights',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: ['B195', 'B196'] },
        durationSeconds: 8,
        alertText: (_data, matches, output) =>
          matches.id === 'B195' ? output.rightWheel() : output.leftWheel(),
        outputStrings: {
          rightWheel: { en: '4x Wheel Sweeps (Right) — Dodge Opposite Each Turn' },
          leftWheel: { en: '4x Wheel Sweeps (Left) — Dodge Opposite Each Turn' },
        },
      },
      {
        id: 'Pari Doubling Center For Chains',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B093', capture: false },
        durationSeconds: 4,
        alertText: (_data, _matches, output) => output.centerForChains(),
        outputStrings: {
          centerForChains: {
            en: 'Stack Center for Chains (Prepare to Break)',
          },
        },
      },
      {
        id: 'Pari Charmed Chains Reset',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B08F', capture: false },
        run: (data) => {
          data.pariChains = [];
        },
      },
      {
        id: 'Pari Charmed Chains Tether',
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
          chainedTo: {
            en: 'Chained to ${player} — Run Opposite to Break',
          },
        },
      },
      {
        id: 'Pari Burning Chains On You',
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
        id: 'Pari Sun Circlet',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B187', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Under Boss (Donut AoE)' },
        },
      },
      {
        id: 'Pari False Flame Fableflight',
        type: 'StartsUsing',
        netRegex: { id: [pariFalseFlameRightFableflight, pariFalseFlameLeftFableflight] },
        durationSeconds: 10,
        alertText: (data, matches, output) => {
          data.pariFalseFlameSafeHalf = pariFalseFlameFableflightSafeHalf(
            matches.id,
            parseFloat(matches.x),
          );
          if (data.pariFalseFlameSafeHalf === 'North')
            return output.northSafe();
          if (data.pariFalseFlameSafeHalf === 'South')
            return output.southSafe();
        },
        outputStrings: {
          northSafe: { en: 'North Half Safe (Dodge Carpet Sweep + Baubles)' },
          southSafe: { en: 'South Half Safe (Dodge Carpet Sweep + Baubles)' },
        },
      },
      {
        id: 'Pari Charmed Fableflight',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B7B0', capture: false },
        durationSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Double Carpet Sweep + Baubles — Watch Safe Half' },
        },
      },
      {
        id: 'Pari Charming Baubles',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B1B8', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Watch Fiery Baubles — Dodge Cross Beams' },
        },
      },
      {
        id: 'Pari Spurning Flames',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B1A9', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide — Prepare for Sparks & Pillars' },
        },
      },
      {
        id: 'Pari Impassioned Sparks',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B1AB', capture: false },
        durationSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bait Sparks & Dodge Ground AoEs => Soak Towers' },
        },
      },
      {
        id: 'Pari Fire Well',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B1D8', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stack Together (Fire Well)' },
        },
      },

      // ====================== LONE SWORDMASTER ======================
      {
        id: 'Lone Swordmaster Steelsbreath Release',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: ['BC08', 'B659'], capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide — Mitigate (Avoid Arena Edge)' },
        },
      },
      {
        id: 'Lone Swordmaster Sting of the Scorpion',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B636' },
        response: Responses.tankBuster(),
      },
      {
        id: 'Lone Swordmaster Malefic Quartering',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B637', capture: false },
        durationSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Check True-North Ring — Keep Red Quadrant Away from Beams' },
        },
      },
      {
        id: 'Lone Swordmaster Malefic Portent',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B63C', capture: false },
        durationSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ring Active — Face Safe Quadrant Into Incoming Cleaves' },
        },
      },
      {
        id: 'Lone Swordmaster Shifting Horizon',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B63E', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Line Beams — Protect Red Quadrant (True North)' },
        },
      },
      {
        id: 'Lone Swordmaster Malefic Alignment',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B650', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ring Updating — Check New Red Quadrant' },
        },
      },
      {
        id: 'Lone Swordmaster Cardinal Horizons',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B652', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Cardinal Beams — Dodge Lines & Protect Red Side' },
        },
      },
      {
        id: 'Lone Swordmaster Vanishing Horizon',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B65A', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Vanishing Beams + Chains — Break Chains & Align Safe Side' },
        },
      },
      {
        id: 'Lone Swordmaster Near to Heaven',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: ['B9CA', 'B9CC'], capture: false },
        suppressSeconds: 4,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Near Bait — Check Swords (1 Sword=Spread, 2=Stack)' },
        },
      },
      {
        id: 'Lone Swordmaster Far from Heaven',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: ['B9CB', 'B9CD'], capture: false },
        suppressSeconds: 4,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Far Bait — Check Swords (1 Sword=Spread, 2=Stack)' },
        },
      },
      {
        id: 'Lone Swordmaster Echoing Heat',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B64A', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stack Tight => Bait 3x Fire Puddles & Rotate Together' },
        },
      },
      {
        id: 'Lone Swordmaster Echoing Hush',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B69B', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Repeating Sword Slashes' },
        },
      },
      {
        id: 'Lone Swordmaster Wolf Crossing',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B64C', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Cross Slashes' },
        },
      },
      {
        id: 'Lone Swordmaster Echoing Eight',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: ['B64E', 'B655'], capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge 8-Way Star Lines' },
        },
      },
      {
        id: 'Lone Swordmaster Waiting Wounds',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B653', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '3x Delayed AoEs — Stand in 3rd => Move Into 1st' },
        },
      },
      {
        id: 'Lone Swordmaster Resounding Silence',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B656', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Echoing AoE — Watch Safe Wedge' },
        },
      },
      {
        id: 'Lone Swordmaster Maw of the Wolf',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B657', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Boss Frontal/Line Slash' },
        },
      },

      // ===================== DARYA THE SEA-MAID =====================
      {
        id: 'Darya Piercing Plunge',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B30D', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide — Mitigate' },
        },
      },
      {
        id: 'Darya Familiar Call',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B2CB', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Sea Creatures Spawning on Edges — Watch Score Next' },
        },
      },
      {
        id: 'Darya Echoed Serenade',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B2CD', capture: false },
        durationSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Memorize Score Order — Dodge 4x Creature Line AoEs' },
        },
      },
      {
        id: 'Darya Sunken Treasure',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B2F4', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Water Orbs — Stand by Late Cracks => Move Into First' },
        },
      },
      {
        id: 'Darya Hydrobullet',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B2F7', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out (Hydrobullet AoEs)' },
        },
      },
      {
        id: 'Darya Hydrocannon',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B2E9', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Line Cannon' },
        },
      },
      {
        id: 'Darya Aqua Spear',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B2F9', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Water Spears' },
        },
      },
      {
        id: 'Darya Sea Shackles',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B2FD', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Sea Shackles — Check Close vs Stretch Tether!' },
        },
      },
      {
        id: 'Darya Tidal Wave',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B2FB', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '2x Tidal Waves — Dodge Across & Keep Tether Distance' },
        },
      },
      {
        id: 'Darya Swimming in the Air',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B2F1', capture: false },
        durationSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Watch Overhead — Prepare for Spread / Stack' },
        },
      },
      {
        id: 'Darya Ceaseless Current',
        type: 'StartsUsing',
        netRegex: { id: 'B300' },
        suppressSeconds: 5,
        durationSeconds: 8,
        alertText: (_data, matches, output) => {
          const h = parseFloat(matches.heading);
          if (Number.isNaN(h))
            return output.fallback();
          return output.exa({ axis: oppositeAxisFromHeading(h) });
        },
        outputStrings: {
          exa: { en: '5x Exaflare Waves — Safe Lanes: ${axis} (Step Into Cleared)' },
          fallback: { en: '5x Exaflare Waves — Step Into Cleared Lanes' },
        },
      },
      {
        id: 'Darya Surging Current',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B302', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Side/Cross Wave' },
        },
      },
      {
        id: 'Darya Alluring Order',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B7F2', capture: false },
        durationSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Forced March — Face Safe Direction!' },
        },
      },
      {
        id: 'Darya Aqua Ball',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B30A', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bait & Dodge 3x Water Puddles' },
        },
      },
      {
        id: 'Darya Encroaching Twin Tides',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B307', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'In then Out (Donut => Point-Blank + Add Lines)' },
        },
      },
      {
        id: 'Darya Receding Twin Tides',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B304', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Out then In (Point-Blank => Donut + Add Lines)' },
        },
      },
      {
        id: 'Pari Curse',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B1D0', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide + Pari\'s Curse — Check Spread (Solitude) vs Stack (Companionship)' },
        },
      },
      {
        id: 'Pari Fire Powder',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B1D1', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Fire Powder — Dodge Expanding Flame Puddles' },
        },
      },
      {
        id: 'Lone Swordmaster Unyielding Will',
        type: 'StartsUsing',
        netRegex: { source: 'Force of Will', id: 'BE0C', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Force of Will Attack — Face Safe Quadrant Toward Origin' },
        },
      },
      {
        id: 'Lone Swordmaster Will of the Underworld',
        type: 'StartsUsing',
        netRegex: { source: 'Force of Will', id: ['B65B', 'BA92'] },
        suppressSeconds: 4,
        alertText: (_data, matches, output) => {
          const h = parseFloat(matches.heading);
          if (Number.isNaN(h))
            return output.fallback();
          return output.safe({ axis: oppositeAxisFromHeading(h) });
        },
        outputStrings: {
          safe: { en: 'Half-Room Beam — Safe Side: ${axis} (Align Ring)' },
          fallback: { en: 'Directional Half-Room Cleave — Align Safe Malefic Side' },
        },
      },
      {
        id: 'Lone Swordmaster Steelsbreath Bonds',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B65C', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Steelsbreath Bonds — Manage Tethers & Malefic Alignment' },
        },
      },
    ],
  };

  Options.Triggers.push(triggerSet);
})();
