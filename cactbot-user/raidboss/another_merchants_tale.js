// Actionable strategy-augmented triggers for Another Merchant's Tale (Criterion Dungeon, ZoneId: 1317 / 0x525)
// Covers all 3 Criterion bosses in boss-rush order: Darya the Sea-maid, Lone Swordmaster, and Pari of Plenty.
// Every Action/Effect/Tether ID verified directly via XIVAPI v2.

(() => {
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
    id: 'AnotherMerchantsTale',
    zoneId: ZoneId.AnotherMerchantsTale ?? 1317,
    initData: () => ({
      pariChains: [],
    }),
    triggers: [
      // ===================== BOSS 1: DARYA THE SEA-MAID =====================
      {
        id: 'AMT Darya Piercing Plunge',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B32E', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide — Mitigate (Piercing Plunge)' },
        },
      },
      {
        id: 'AMT Darya Piercing Plunge Enrage',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B330', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage Cast — Burn Boss!' },
        },
      },
      {
        id: 'AMT Darya Familiar Call',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B2CB', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Sea Creatures Spawning — Map Safe Quadrant Lanes' },
        },
      },
      {
        id: 'AMT Darya Echoed Serenade',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: ['B2CD', 'B314'], capture: false },
        suppressSeconds: 4,
        durationSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Memorize Score Order — Dodge Creature Cleaves' },
        },
      },
      {
        id: 'AMT Darya Swimming in the Air',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B315', capture: false },
        durationSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Watch Overhead — Prepare for Spread / Stack & Drops' },
        },
      },
      {
        id: 'AMT Darya Hydrofall',
        type: 'StartsUsing',
        netRegex: { id: 'B316', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Hydrofall Circles' },
        },
      },
      {
        id: 'AMT Darya Hydrobullet',
        type: 'StartsUsing',
        netRegex: { id: 'B318', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out (Hydrobullet 15y AoEs)' },
        },
      },
      {
        id: 'AMT Darya Sunken Treasure',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B319', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Water Orbs — Stand by Late Cracks => Move Into First' },
        },
      },
      {
        id: 'AMT Darya Aqua Spear',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B31C', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Water Spears' },
        },
      },
      {
        id: 'AMT Darya Sea Shackles',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B320', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Sea Shackles — Check Close vs Stretch Tether!' },
        },
      },
      {
        id: 'AMT Darya Tidal Wave',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B2FB', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '2x Tidal Waves — Dodge Across & Keep Tether Distance' },
        },
      },
      {
        id: 'AMT Darya Alluring Order',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B325', capture: false },
        durationSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Forced March — Face Safe Direction!' },
        },
      },
      {
        id: 'AMT Darya Ceaseless Current',
        type: 'StartsUsing',
        netRegex: { id: 'B327' },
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
        id: 'AMT Darya Surging Current',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B329', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Side/Cross Wave' },
        },
      },
      {
        id: 'AMT Darya Aqua Ball',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B32B', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bait & Dodge 3x Water Puddles' },
        },
      },
      {
        id: 'AMT Darya Hydrocannon',
        type: 'StartsUsing',
        netRegex: { id: 'B32D', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Line Cannon (Hydrocannon)' },
        },
      },
      {
        id: 'AMT Darya Receding Twin Tides',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B304', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Out then In (Point-Blank => Donut + Add Lines)' },
        },
      },
      {
        id: 'AMT Darya Encroaching Twin Tides',
        type: 'StartsUsing',
        netRegex: { source: 'Darya the Sea-maid', id: 'B307', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'In then Out (Donut => Point-Blank + Add Lines)' },
        },
      },

      // ===================== BOSS 2: LONE SWORDMASTER =====================
      {
        id: 'AMT Lone Swordmaster Steelsbreath Release',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: ['B65E', 'B680'], capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide — Mitigate (Avoid Arena Edge)' },
        },
      },
      {
        id: 'AMT Lone Swordmaster Sting of the Scorpion',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B690' },
        response: Responses.tankBuster(),
      },
      {
        id: 'AMT Lone Swordmaster Malefic Quartering',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B665', capture: false },
        durationSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Check True-North Ring — Keep Red Quadrant Away from Beams' },
        },
      },
      {
        id: 'AMT Lone Swordmaster Malefic Portent',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B66A', capture: false },
        durationSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ring Active — Face Safe Quadrant Into Incoming Cleaves' },
        },
      },
      {
        id: 'AMT Lone Swordmaster Malefic Alignment',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: ['B683', 'B684'], capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ring Updating — Check New Red Quadrant' },
        },
      },
      {
        id: 'AMT Lone Swordmaster Shifting Horizon',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B66C', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Shifting Beams — Dodge Lines & Protect Red Quadrant' },
        },
      },
      {
        id: 'AMT Lone Swordmaster Steel Horizon',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B681', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Steel Horizon — Dodge Beams & Protect Red Quadrant' },
        },
      },
      {
        id: 'AMT Lone Swordmaster Vanishing Horizon',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B686', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Vanishing Beams + Chains — Break Chains & Align Safe Side' },
        },
      },
      {
        id: 'AMT Lone Swordmaster Cardinal Horizons',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B68D', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Cardinal Beams — Dodge Lines & Protect Red Side' },
        },
      },
      {
        id: 'AMT Lone Swordmaster Lash of Light',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B66D', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Cone Slashes (Lash of Light)' },
        },
      },
      {
        id: 'AMT Lone Swordmaster Echoing Orbit',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: ['B670', 'B672'], capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get In (Donut — Echoing Orbit)' },
        },
      },
      {
        id: 'AMT Lone Swordmaster Echoing Hush',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: ['B671', 'B69B'], capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Out (Point-Blank — Echoing Hush)' },
        },
      },
      {
        id: 'AMT Lone Swordmaster Echoing Eight',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: ['B673', 'B677'], capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge 8-Way Star Lines' },
        },
      },
      {
        id: 'AMT Lone Swordmaster Wolf Crossing',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B675', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Cross Slashes' },
        },
      },
      {
        id: 'AMT Lone Swordmaster Waiting Wounds',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B679', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '3x Delayed AoEs — Stand in 3rd => Move Into 1st' },
        },
      },
      {
        id: 'AMT Lone Swordmaster Maw of the Wolf',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B67B', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Boss Frontal/Line Slash' },
        },
      },
      {
        id: 'AMT Lone Swordmaster Fangs of the Underworld',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B67D', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Fangs of the Underworld — Watch Safe Quadrant & Dodge' },
        },
      },
      {
        id: 'AMT Lone Swordmaster Silent Heat',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'B685', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stack Tight => Bait Puddles & Rotate Together' },
        },
      },
      {
        id: 'AMT Lone Swordmaster Plummet',
        type: 'StartsUsing',
        netRegex: { id: ['B687', 'B688', 'B689', 'B68A'], capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Falling Blade AoEs' },
        },
      },
      {
        id: 'AMT Lone Swordmaster Mortal Fate',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: ['B68E', 'B691'], capture: false },
        suppressSeconds: 5,
        durationSeconds: 7,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Mortal Fate — Align Safe Quadrant & Heavy Mit!' },
        },
      },
      {
        id: 'AMT Lone Swordmaster Near to Heaven',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: ['B9CE', 'B9D0'], capture: false },
        suppressSeconds: 4,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Near Bait — Check Swords (1 Sword=Spread, 2=Stack)' },
        },
      },
      {
        id: 'AMT Lone Swordmaster Far from Heaven',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: ['B9CF', 'B9D1'], capture: false },
        suppressSeconds: 4,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Far Bait — Check Swords (1 Sword=Spread, 2=Stack)' },
        },
      },
      {
        id: 'AMT Lone Swordmaster Will of the Underworld',
        type: 'StartsUsing',
        netRegex: { id: ['B682', 'B69C', 'B69D', 'B9D4', 'B9D5', 'BA93'] },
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
        id: 'AMT Lone Swordmaster Unyielding Will',
        type: 'StartsUsing',
        netRegex: { source: 'Force of Will', id: 'BE0D', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Force of Will — Face Safe Quadrant Toward Origin' },
        },
      },
      {
        id: 'AMT Lone Swordmaster Crusher of Lions',
        type: 'StartsUsing',
        netRegex: { source: 'Lone Swordmaster', id: 'BB7D', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Crusher of Lions — Dodge Conal Cleaves' },
        },
      },
      {
        id: 'AMT Lone Swordmaster Steelsbreath Bonds',
        type: 'Ability',
        netRegex: { source: 'Lone Swordmaster', id: 'B68B', capture: false },
        suppressSeconds: 5,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Steelsbreath Bonds — Manage Tethers & Malefic Alignment' },
        },
      },

      // ===================== BOSS 3: PARI OF PLENTY =====================
      {
        id: 'AMT Pari Heat Burst',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B1CD', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide — Mitigate (Heat Burst)' },
        },
      },
      {
        id: 'AMT Pari Fire of Victory',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B1CF' },
        response: Responses.tankCleave(),
      },
      {
        id: 'AMT Pari Scouring Scorn',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: ['B1B3', 'B1B5'], capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide — Mitigate (Scouring Scorn)' },
        },
      },
      {
        id: 'AMT Pari Spurning Flames',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: ['B1AA', 'B1B4'], capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide — Prepare for Sparks & Towers' },
        },
      },
      {
        id: 'AMT Pari Curse',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B1EF', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide + Pari\'s Curse — Check Spread vs Stack' },
        },
      },
      {
        id: 'AMT Pari Sun Circlet',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B188', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Under Boss (Donut AoE)' },
        },
      },
      {
        id: 'AMT Pari Fireflight Emberlight',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: ['B17A', 'B17B', 'B7B3', 'B7B4'], capture: false },
        suppressSeconds: 5,
        durationSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Emberlight Carpet Sweep — Dodge Opposite => Pairs/Spread' },
        },
      },
      {
        id: 'AMT Pari Fireflight Pyrelight',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: ['B17C', 'B17D', 'B7B5', 'B7B6'], capture: false },
        suppressSeconds: 5,
        durationSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Pyrelight Carpet Sweep — Dodge Opposite => Stack/In' },
        },
      },
      {
        id: 'AMT Pari Fableflight',
        type: 'StartsUsing',
        netRegex: { id: ['B17E', 'B17F', 'B189', 'B18A', 'B18B', 'B18C', 'B210', 'B211'], capture: false },
        suppressSeconds: 5,
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Fableflight — Watch Carpet Safe Half + Baubles' },
        },
      },
      {
        id: 'AMT Pari Charmed Fableflight',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B7B0', capture: false },
        durationSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Double Carpet Sweep + Baubles — Watch Safe Half' },
        },
      },
      {
        id: 'AMT Pari Four Long Nights',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: ['B19B', 'B19C', 'B7B7', 'B7B8'], capture: false },
        suppressSeconds: 5,
        durationSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '4x Wheel Sweeps — Dodge Opposite Each Turn' },
        },
      },
      {
        id: 'AMT Pari Wheel of Fableflight',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: ['B1A6', 'B1A7'], capture: false },
        suppressSeconds: 5,
        durationSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Wheel of Fableflight — Dodge Opposite Each Turn' },
        },
      },
      {
        id: 'AMT Pari Doubling Center For Chains',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: ['B093', 'B7C1'], capture: false },
        suppressSeconds: 4,
        durationSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stack Center for Chains (Prepare to Break)' },
        },
      },
      {
        id: 'AMT Pari Charmed Chains Reset',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B08F', capture: false },
        run: (data) => {
          data.pariChains = [];
        },
      },
      {
        id: 'AMT Pari Charmed Chains Tether',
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
        id: 'AMT Pari Burning Chains On You',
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
        id: 'AMT Pari Charming Baubles',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: ['B1BE', 'B1BF'], capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Watch Fiery Baubles — Dodge Cross Beams' },
        },
      },
      {
        id: 'AMT Pari Burning Gleam',
        type: 'StartsUsing',
        netRegex: { id: ['B1EB', 'B1EC'], capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Cross Fire Beams' },
        },
      },
      {
        id: 'AMT Pari Impassioned Sparks',
        type: 'StartsUsing',
        netRegex: { id: ['B1AB', 'B1AF', 'B1B0'], capture: false },
        suppressSeconds: 5,
        durationSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bait Sparks & Dodge Ground AoEs => Soak Towers' },
        },
      },
      {
        id: 'AMT Pari Burning Pillar Towers',
        type: 'StartsUsing',
        netRegex: { id: ['B1D7', 'B1DC', 'B1DE'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Soak Towers (Role Assignments)' },
        },
      },
      {
        id: 'AMT Pari Scattered Kindling',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: 'B1E0', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out (Scattered Kindling)' },
        },
      },
      {
        id: 'AMT Pari Kindled Flame',
        type: 'StartsUsing',
        netRegex: { source: 'Pari of Plenty', id: ['B1E2', 'B1E4'], capture: false },
        suppressSeconds: 4,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Partner Pairs / Stack (Kindled Flame)' },
        },
      },
    ],
  };

  Options.Triggers.push(triggerSet);
})();
