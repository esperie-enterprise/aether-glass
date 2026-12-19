// Actionable gap-fill overlay for Delubrum Reginae (Savage) (DRS, ZoneId: 937)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream delubrum_reginae_savage.ts and delubrum_reginae_savage.txt.

(() => {
  const drsOverlayTankBusterOnParty = (data, matches) => {
    if (matches.target === data.me)
      return true;
    if (data.role !== 'healer')
      return false;
    return data.party.inParty(matches.target);
  };

  Options.Triggers.push({
    id: 'DelubrumReginaeSavage',
    zoneId: ZoneId.DelubrumReginaeSavage ?? 937,
    mergeWithUpstream: true,
    triggers: [
      // --- Slimes & Golems / Trash ---
      {
        id: 'DelubrumSav Golem Core Combustion Overlay',
        type: 'Ability',
        netRegex: { id: '5745', source: 'Bicolor Golem', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Golem AoE (Core Combustion) — Mitigate & Position on Color Pad' },
        },
      },
      {
        id: 'DelubrumSav Golem Metamorphose Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5558', source: 'Bicolor Golem', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Golem Color Shift (Metamorphose) — Interrupt When Matching Pad!' },
        },
      },
      {
        id: 'DelubrumSav Reaper Death Scythe Overlay',
        type: 'Ability',
        netRegex: { id: '5747', source: 'Grim Reaper', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Grim Reaper Point-Blank Cleave (Death Scythe)!' },
        },
      },

      // --- Trinity Seeker ---
      {
        id: 'DelubrumSav Seeker Seasons Of Mercy Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5AC7', source: ['Trinity Seeker', 'Seeker Avatar'], capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Falling Circles — Then Look Away & Get Out!' },
        },
      },
      {
        id: 'DelubrumSav Seeker Merciful Breeze Overlay',
        type: 'Ability',
        netRegex: { id: '5AC8', source: 'Trinity Seeker', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Falling AoEs (Merciful Breeze)' },
        },
      },
      {
        id: 'DelubrumSav Seeker Iron Rose Overlay',
        type: 'Ability',
        netRegex: { id: '5AD9', source: 'Seeker Avatar', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Avatar Line AoEs (Iron Rose)!' },
        },
      },
      {
        id: 'DelubrumSav Seeker Phantom Edge Overlay',
        type: 'Ability',
        netRegex: { id: '5ABD', source: 'Trinity Seeker', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Phantom Edge — Watch Safe Tiles & Barricades' },
        },
      },
      {
        id: 'DelubrumSav Seeker Verdant Tempest Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5BBA', source: 'Trinity Seeker', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE (Verdant Tempest) — Burn Trinity Seeker Immediately!' },
        },
      },

      // --- Dahu & Marchosias ---
      {
        id: 'DelubrumSav Dahu Reverberating Roar Overlay',
        type: 'Ability',
        netRegex: { id: '576D', source: 'Dahu', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Falling Rocks (Reverberating Roar)' },
        },
      },
      {
        id: 'DelubrumSav Dahu Firebreathe Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5774', source: 'Dahu', capture: false },
        suppressSeconds: 5,
        response: Responses.awayFromFront(),
      },
      {
        id: 'DelubrumSav Dahu Firebreathe Rotating Overlay',
        type: 'Ability',
        netRegex: { id: '576B', source: 'Dahu', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Rotating Flame Cone — Stay Behind Dahu!' },
        },
      },
      {
        id: 'DelubrumSav Dahu Head Down Overlay',
        type: 'Ability',
        netRegex: { id: '5768', source: 'Marchosias', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Marchosias Add Line Charges!' },
        },
      },
      {
        id: 'DelubrumSav Dahu Hunters Claw Overlay',
        type: 'Ability',
        netRegex: { id: '5769', source: 'Marchosias', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Away From Marchosias Adds!' },
        },
      },
      {
        id: 'DelubrumSav Dahu Burn Overlay',
        type: 'Ability',
        netRegex: { id: '5463', source: 'Dahu', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },

      // --- Stygimoloch Warrior (1v1 Duel) ---
      {
        id: 'DelubrumSav Warrior Surge Of Vigor Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5796', source: 'Stygimoloch Warrior', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Damage Buff — Use Lost Dispel Immediately!' },
        },
      },
      {
        id: 'DelubrumSav Warrior Unrelenting Charge Overlay',
        type: 'Ability',
        netRegex: { id: '5799', source: 'Stygimoloch Warrior', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '3x Charge Dashes — Dodge Boss Path!' },
        },
      },
      {
        id: 'DelubrumSav Warrior Entrapment Overlay',
        type: 'Ability',
        netRegex: { id: ['577D', '5780'], source: 'Stygimoloch Warrior', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Hidden Traps Placed — Use Lost Perception & Find Safe Path!' },
        },
      },
      {
        id: 'DelubrumSav Warrior Lethal Blow Overlay',
        type: 'Ability',
        netRegex: { id: '577F', source: 'Stygimoloch Warrior', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Lethal Blow — Dodge Frontal Cleave Through Safe Traps!' },
        },
      },
      {
        id: 'DelubrumSav Warrior Crazed Rampage Overlay',
        type: 'Ability',
        netRegex: { id: '5798', source: 'Stygimoloch Warrior', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback Combo — Angle Safely Into Cleared Corner!' },
        },
      },
      {
        id: 'DelubrumSav Warrior Focused Tremor Overlay',
        type: 'Ability',
        netRegex: { id: '578E', source: 'Stygimoloch Warrior', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Expanding Ground Tremors!' },
        },
      },
      {
        id: 'DelubrumSav Warrior Forceful Strike Overlay',
        type: 'Ability',
        netRegex: { id: '5792', source: 'Stygimoloch Warrior', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Diagonal Arena Cleave — Step Off Diagonal!' },
        },
      },
      {
        id: 'DelubrumSav Warrior Surging Flood Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5783', source: 'Stygimoloch Warrior', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },
      {
        id: 'DelubrumSav Warrior Flailing Strike Overlay',
        type: 'Ability',
        netRegex: { id: '578C', source: 'Stygimoloch Warrior', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Rapid Multi-Hit Strikes — Mitigate & Heal!' },
        },
      },
      {
        id: 'DelubrumSav Warrior Leaping Spark Overlay',
        type: 'Ability',
        netRegex: { id: '578A', source: 'Stygimoloch Warrior', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '3x Lightning Leaps — Keep Moving Out of AoEs!' },
        },
      },
      {
        id: 'DelubrumSav Warrior Suns Ire Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '577A', source: 'Stygimoloch Warrior', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE (Sun\'s Ire) — Burn Stygimoloch Warrior Immediately!' },
        },
      },

      // --- Queen's Guard ---
      {
        id: 'DelubrumSav Guard Relentless Battery Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['5825', '5844'], source: ['Queen\'s Warrior', 'Queen\'s Gunner'], capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Relentless Battery — Combo Mechanics Starting!' },
        },
      },
      {
        id: 'DelubrumSav Guard Rapid Sever Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['5832', '5842'], source: ['Queen\'s Warrior', 'Queen\'s Soldier'] },
        condition: drsOverlayTankBusterOnParty,
        suppressSeconds: 4,
        response: Responses.tankBuster(),
      },
      {
        id: 'DelubrumSav Guard Shot In The Dark Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5855', source: 'Queen\'s Gunner' },
        condition: drsOverlayTankBusterOnParty,
        suppressSeconds: 4,
        response: Responses.tankBuster(),
      },
      {
        id: 'DelubrumSav Guard Sniper Shot Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5850', source: 'Gun Turret' },
        condition: drsOverlayTankBusterOnParty,
        suppressSeconds: 4,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Lethal Turret Tankbuster (Sniper Shot) — Invuln / Heavy Mit!' },
        },
      },
      {
        id: 'DelubrumSav Guard Great Ball Of Fire Overlay',
        type: 'Ability',
        netRegex: { id: '583B', source: 'Queen\'s Soldier', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Fireballs Spawning — Watch Tether Swaps (Fool\'s Gambit)' },
        },
      },
      {
        id: 'DelubrumSav Guard Fools Gambit Overlay',
        type: 'Ability',
        netRegex: { id: '583C', source: 'Queen\'s Soldier', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Fireballs Moving — Dodge Final Explosion Zones!' },
        },
      },
      {
        id: 'DelubrumSav Guard Double Gambit Overlay',
        type: 'Ability',
        netRegex: { id: ['5837', '5A1B'], source: 'Queen\'s Soldier', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Soldier Clones Spawning — Watch Tethered Real Clones!' },
        },
      },
      {
        id: 'DelubrumSav Guard Secrets Revealed Overlay',
        type: 'Ability',
        netRegex: { id: ['5B6F', '5B8B'], source: 'Queen\'s Soldier', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Real Clones Tethered — Move Away From Real Avatars!' },
        },
      },
      {
        id: 'DelubrumSav Guard Pawn Off Overlay',
        type: 'Ability',
        netRegex: { id: ['5839', '5A1D'], source: 'Soldier Avatar', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Real Soldier Avatars Exploding — Get Out!' },
        },
      },
      {
        id: 'DelubrumSav Guard Automatic Turret Overlay',
        type: 'Ability',
        netRegex: { id: ['5845', '584A', '5A26', '5A2B'], source: 'Queen\'s Gunner', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Turrets Spawning — Track Reflection Arrows for Laser Path' },
        },
      },
      {
        id: 'DelubrumSav Guard Reading Overlay',
        type: 'Ability',
        netRegex: { id: ['584B', '5A2C'], source: 'Queen\'s Gunner', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Directional Shield — Point Open Side Toward Gunner!' },
        },
      },
      {
        id: 'DelubrumSav Guard Turrets Tour Overlay',
        type: 'Ability',
        netRegex: { id: ['5846', '5848', '584E', '5A27', '5A2F'], source: ['Queen\'s Gunner', 'Automatic Turret'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bouncing Turret Lasers Firing — Dodge Beams!' },
        },
      },
      {
        id: 'DelubrumSav Guard Strongpoint Defense Overlay',
        type: 'StartsUsing',
        netRegex: { id: '581E', source: 'Queen\'s Knight', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Directional Shields Active — Attack Unshielded Side & Soak Spheres!' },
        },
      },
      {
        id: 'DelubrumSav Guard Spiteful Spirit Overlay',
        type: 'Ability',
        netRegex: { id: '582E', source: 'Queen\'s Warrior', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },
      {
        id: 'DelubrumSav Guard Fracture Spheres Overlay',
        type: 'Ability',
        netRegex: { id: '5B95', source: 'Spiritual Sphere', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Soak Spiritual Sphere Towers!' },
        },
      },
      {
        id: 'DelubrumSav Guard Blood And Bone Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['5823', '5833', '5843', '5856', '5909', '5B9D', '5B9F'], source: ['Queen\'s Knight', 'Queen\'s Warrior', 'Queen\'s Soldier', 'Queen\'s Gunner'], capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE (Blood And Bone) — Burn Queen\'s Guard Immediately!' },
        },
      },

      // --- Bozjan Phantom ---
      {
        id: 'DelubrumSav Phantom Manipulate Miasma Overlay',
        type: 'Ability',
        netRegex: { id: '57B3', source: 'Bozjan Phantom', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Miasma Lanes Spawning — Find Safe Green/Purple Lane' },
        },
      },
      {
        id: 'DelubrumSav Phantom Invert Miasma Overlay',
        type: 'Ability',
        netRegex: { id: '59EE', source: 'Bozjan Phantom', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Miasma Inverted — Swap Safe Lane!' },
        },
      },
      {
        id: 'DelubrumSav Phantom Summon Adds Overlay',
        type: 'Ability',
        netRegex: { id: '57C0', source: 'Bozjan Phantom', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ghost Adds Spawning — Tanks Grab & Burn Adds!' },
        },
      },
      {
        id: 'DelubrumSav Phantom Malediction Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '57C1', source: 'Bozjan Phantom', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE (Malediction of Ruin) — Burn Bozjan Phantom Immediately!' },
        },
      },

      // --- Trinity Avowed ---
      {
        id: 'DelubrumSav Avowed Flames Of Bozja Overlay',
        type: 'Ability',
        netRegex: { id: ['597E', '5939'], source: 'Trinity Avowed', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Arena Fire — Move to Narrow Safe Edge!' },
        },
      },
      {
        id: 'DelubrumSav Avowed Quick March Overlay',
        type: 'Ability',
        netRegex: { id: ['5981', '5BB3'], source: 'Trinity Avowed', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Forced March Incoming — Align Into Correct Temperature Tile!' },
        },
      },
      {
        id: 'DelubrumSav Avowed Elemental Brand Overlay',
        type: 'Ability',
        netRegex: { id: ['597D', '5BB1', '5BB2'], source: 'Trinity Avowed', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Elemental Brands Assigned — Balance Hot/Cold Temperature' },
        },
      },
      {
        id: 'DelubrumSav Avowed Unseen Eye Overlay',
        type: 'Ability',
        netRegex: { id: ['5980', '5BB4'], source: 'Trinity Avowed', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Edge Clones Spawning — Check Safe Row & Column!' },
        },
      },
      {
        id: 'DelubrumSav Avowed Glory Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5954', source: 'Trinity Avowed', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE (Glory Of Bozja) — Burn Trinity Avowed Immediately!' },
        },
      },

      // --- Stygimoloch Lord ---
      {
        id: 'DelubrumSav Lord Memory Of Labyrinth Overlay',
        type: 'StartsUsing',
        netRegex: { id: '57C3', source: 'Stygimoloch Lord', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Labyrinth Phase — Kill Adds & Dodge Traps / Fireballs!' },
        },
      },
      {
        id: 'DelubrumSav Lord Monk Entrapment Overlay',
        type: 'Ability',
        netRegex: { id: '57DB', source: 'Stygimoloch Monk', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Labyrinth Traps Placed — Watch Lost Perception & Avoid!' },
        },
      },
      {
        id: 'DelubrumSav Lord Mana Flame Overlay',
        type: 'Ability',
        netRegex: { id: '57DE', source: 'Ball Of Fire', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Labyrinth Fireball AoEs (Mana Flame)' },
        },
      },
      {
        id: 'DelubrumSav Lord Rending Bolt Overlay',
        type: 'Ability',
        netRegex: { id: '57CB', source: 'Stygimoloch Lord', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Lightning Circles (Rending Bolt)!' },
        },
      },
      {
        id: 'DelubrumSav Lord Rush Overlay',
        type: 'Ability',
        netRegex: { id: '57D9', source: 'Stygimoloch Lord', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Charging Across Arena — Dodge Charge Path!' },
        },
      },
      {
        id: 'DelubrumSav Lord Crushing Hoof Overlay',
        type: 'Ability',
        netRegex: { id: '57D5', source: 'Stygimoloch Lord', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Proximity AoE (Crushing Hoof) — Move Away From Impact!' },
        },
      },

      // --- The Queen ---
      {
        id: 'DelubrumSav Queen Queens Will Overlay',
        type: 'Ability',
        netRegex: { id: '59E6', source: 'The Queen', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Chess March — Track Guard Final Cross Tiles' },
        },
      },
      {
        id: 'DelubrumSav Queen Northswains Glow Overlay',
        type: 'Ability',
        netRegex: { id: ['59F3', '59F4'], source: 'The Queen', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Glowing Line Intersections — Stand Clear of Explosions!' },
        },
      },
      {
        id: 'DelubrumSav Queen Beck And Call Overlay',
        type: 'Ability',
        netRegex: { id: ['5B99', '5B9A', '5B9B', '5B9C'], source: 'The Queen', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Guards Moving — Dodge Final Cross Lasers!' },
        },
      },
      {
        id: 'DelubrumSav Queen Queens Edict Overlay',
        type: 'Ability',
        netRegex: { id: '59EC', source: 'The Queen', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Exact Tile Count to Glowing Safe Tile!' },
        },
      },
      {
        id: 'DelubrumSav Queen Queens Justice Overlay',
        type: 'Ability',
        netRegex: { id: '59EB', source: 'The Queen', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },
      {
        id: 'DelubrumSav Queen Gunnhildrs Blades Overlay',
        type: 'Ability',
        netRegex: { id: '5B21', source: 'The Queen', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Gunnhildr\'s Blades — Stay on Safe Tile & Mitigate!' },
        },
      },
      {
        id: 'DelubrumSav Queen Maelstroms Bolt Overlay',
        type: 'Ability',
        netRegex: { id: '59EF', source: 'The Queen', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ball Lightning Phase — Kill Orb & Hide Inside Safe Bubble!' },
        },
      },
      {
        id: 'DelubrumSav Queen Relentless Play Overlay',
        type: 'Ability',
        netRegex: { id: '59FC', source: 'The Queen', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Relentless Play — Two Guards Summoned for Combo Mechanics!' },
        },
      },
      {
        id: 'DelubrumSav Queen Optimal Play Overlay',
        type: 'Ability',
        netRegex: { id: ['59FF', '5A00'], source: 'Queen\'s Knight', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knight Sword/Shield — Get Under (Shield) or Out (Sword)!' },
        },
      },
      {
        id: 'DelubrumSav Queen Heavens Wrath Overlay',
        type: 'Ability',
        netRegex: { id: '59F6', source: 'The Queen', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heaven\'s Wrath Knockback — Arm\'s Length or Align Safely!' },
        },
      },
      {
        id: 'DelubrumSav Queen Lots Cast Overlay',
        type: 'Ability',
        netRegex: { id: ['5A0D', '5B89'], source: ['Aetherial Burst', 'Aetherial Bolt'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tethered Aetherial Orbs — Stack/Spread Per Orb Type!' },
        },
      },
      {
        id: 'DelubrumSav Queen Unlucky Lot Overlay',
        type: 'Ability',
        netRegex: { id: '5A06', source: 'Aetherial Sphere', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Aetherial Sphere Exploding — Move Away!' },
        },
      },
      {
        id: 'DelubrumSav Queen Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5B5A', source: 'The Queen', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE (Gods Save The Queen) — Burn The Queen Immediately!' },
        },
      },
    ],
  });
})();
