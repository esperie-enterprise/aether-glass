// Windurst: The Third Walk (ZoneId 1368 — Patch 7.5 Echoes of Vana'diel Alliance Raid #3)
// Enhanced actionable callouts for ALL 4 bosses + trash + mini-bosses.
// 100% pure ES6 JavaScript — compatible with AetherGlass Native Engine (JSC / boa_engine) AND standard cactbot.

Options.Triggers.push({
  id: 'WindurstThirdWalkEnhanced',
  zoneId: ZoneId.WindurstTheThirdWalk ?? 1368,
  timelineFile: 'windurst-third-walk.txt',
  triggers: [
    // =========================================================================
    // BOSS 1: SHANTOTTO THE DEMON
    // =========================================================================
    {
      id: 'Windurst Shantotto Flare Play',
      type: 'StartsUsing',
      netRegex: { id: 'C427', capture: false },
      infoText: 'Raidwide AOE — Mitigate',
    },
    {
      id: 'Windurst Shantotto Vidohunir',
      type: 'HeadMarker',
      netRegex: { id: '023A', capture: true },
      alertText: (data, matches) => {
        if (matches.target === data.me)
          return 'Shared Tankbuster on YOU — Stack with Tanks!';
        if (data.role === 'tank')
          return 'Shared Tankbuster — Stack with ' + (matches.target || 'MT');
        return 'Shared Tankbuster — Move Away from Tanks';
      },
    },
    {
      id: 'Windurst Shantotto Empirical Research',
      type: 'StartsUsing',
      netRegex: { id: 'C41E', capture: false },
      alertText: 'Move Out of Front — Rotating Beam!',
    },
    {
      id: 'Windurst Shantotto Superior Stone II',
      type: 'StartsUsing',
      netRegex: { id: 'C411', capture: false },
      infoText: 'Raidwide AOE + Rising Stone Walls',
    },
    {
      id: 'Windurst Shantotto Superior Stone Crusher',
      type: 'MapEffect',
      netRegex: { flags: '00800040', capture: true },
      durationSeconds: 7,
      alertText: (_data, matches) => {
        if (matches.flags !== '00800040')
          return;
        const map = {
          '3E': 'Wall Gap: Go EAST Close!',
          '3F': 'Wall Gap: Go EAST Close!',
          '40': 'Wall Gap: Go WEST Close!',
          '41': 'Wall Gap: Go WEST Far!',
          '42': 'Wall Gap: Go EAST Far!',
        };
        return map[(matches.location || '').toUpperCase()];
      },
    },
    {
      id: 'Windurst Shantotto Diagrammatic Doorway Start',
      type: 'StartsUsing',
      netRegex: { id: 'C418', capture: false },
      run: (data) => {
        data.leyCollectionActive = true;
        data.leyLocations = {};
        data.fireLocations = [];
        data.fireCount = 0;
      },
    },
    {
      id: 'Windurst Shantotto Ley Line Collect',
      type: 'ActorSetPos',
      netRegex: { id: '4[0-9A-F]{7}', capture: true },
      condition: (data) => !!data.leyCollectionActive,
      run: (data, matches) => {
        data.leyLocations = data.leyLocations || {};
        data.leyLocations[matches.id] = {
          x: parseFloat(matches.x),
          y: parseFloat(matches.y),
        };
      },
    },
    {
      id: 'Windurst Shantotto Ley Line Tether Store',
      type: 'Tether',
      netRegex: { id: ['017F', '0180'], capture: true },
      run: (data, matches) => {
        const locs = data.leyLocations || {};
        const s = locs[matches.sourceId];
        const t = locs[matches.targetId];
        if (!s || !t)
          return;
        const dx = t.x - s.x;
        const dy = t.y - s.y;
        const dir = Math.abs(dx) >= Math.abs(dy)
          ? (dx >= 0 ? 'EAST' : 'WEST')
          : (dy >= 0 ? 'SOUTH' : 'NORTH');
        data.fireLocations = data.fireLocations || [];
        data.fireLocations.push(dir);
      },
    },
    {
      id: 'Windurst Shantotto Circumscribed Fire Initial',
      type: 'StartsUsing',
      netRegex: { id: 'C419', capture: false },
      preRun: (data) => {
        data.fireCount = (data.fireCount || 0) + 1;
      },
      alertText: 'Get UNDER Shantotto (Donut)!',
    },
    {
      id: 'Windurst Shantotto Circumscribed Fire Count',
      type: 'StartsUsing',
      netRegex: { id: 'C41A', capture: false },
      run: (data) => {
        data.fireCount = (data.fireCount || 0) + 1;
      },
    },
    {
      id: 'Windurst Shantotto Circumscribed Fire Follow',
      type: 'Ability',
      netRegex: { id: ['C419', 'C41A'], capture: false },
      suppressSeconds: 1,
      condition: (data) => {
        const limit = data.seenFirstBlizzard ? 6 : 4;
        return (data.fireCount || 0) < limit;
      },
      infoText: (data) => {
        const list = data.fireLocations || [];
        const nextDir = list.shift();
        if (nextDir)
          return 'Move ' + nextDir + ' — Get Under!';
        return 'Follow Shantotto — Get Under!';
      },
    },
    {
      id: 'Windurst Shantotto Localized Blizzard',
      type: 'Ability',
      netRegex: { id: 'C41A', capture: false },
      delaySeconds: 0.4,
      suppressSeconds: 1,
      condition: (data) => {
        const target = data.seenFirstBlizzard ? 6 : 4;
        return (data.fireCount || 0) >= target;
      },
      alarmText: 'GET OUT! (Point-Blank Blizzard)',
      run: (data) => {
        data.leyCollectionActive = false;
        data.seenFirstBlizzard = true;
        data.fireCount = 0;
        data.leyLocations = {};
        data.fireLocations = [];
      },
    },
    {
      id: 'Windurst Shantotto Thunder and Error',
      type: 'HeadMarker',
      netRegex: { id: '022E', capture: true },
      condition: Conditions.targetIsYou(),
      alertText: 'Spread Circles — Do Not Overlap!',
    },
    {
      id: 'Windurst Shantotto Large Specimen',
      type: 'StartsUsing',
      netRegex: { id: 'C40A', capture: false },
      suppressSeconds: 2,
      alertText: 'Move Away from Proximity Meteor!',
    },
    {
      id: 'Windurst Shantotto Stardust Specimen',
      type: 'HeadMarker',
      netRegex: { id: '013E', capture: true },
      alertText: (data, matches) => {
        if (matches.target === data.me)
          return 'Stack Marker on YOU!';
        return 'Stack on ' + (matches.target || 'Party') + '!';
      },
    },
    {
      id: 'Windurst Shantotto Shockwave',
      type: 'StartsUsing',
      netRegex: { id: 'C40B', capture: false },
      delaySeconds: 5.0,
      alertText: 'Big Raidwide AOE — Mitigate & Heal!',
    },
    {
      id: 'Windurst Shantotto Hollow King Final Exam Super Nova',
      type: 'HeadMarker',
      netRegex: { id: '0131', capture: true },
      alertText: (data, matches) => {
        if (matches.target === data.me)
          return '3-Hit Stack on YOU — Stay Stacked!';
        return '3-Hit Stack on ' + (matches.target || 'Party') + ' — Stay Stacked!';
      },
    },
    {
      id: 'Windurst Shantotto Easterly Winds',
      type: 'GainsEffect',
      netRegex: { effectId: '1516', capture: true },
      condition: Conditions.targetIsYou(),
      durationSeconds: 7,
      alarmText: 'Knockback WEST — Stand East of Wall (or Arm\'s Length)!',
    },
    {
      id: 'Windurst Shantotto Westerly Winds',
      type: 'GainsEffect',
      netRegex: { effectId: '1517', capture: true },
      condition: Conditions.targetIsYou(),
      durationSeconds: 7,
      alarmText: 'Knockback EAST — Stand West of Wall (or Arm\'s Length)!',
    },

    // =========================================================================
    // TRASH: AL ZAHBI / BESIEGED (Boss 1 -> Boss 2)
    // =========================================================================
    {
      id: 'Windurst Lamia Pinning Shot',
      type: 'HeadMarker',
      netRegex: { id: '01F2', capture: true },
      alertText: (data, matches) => {
        if (matches.target === data.me)
          return 'Giant Tankbuster on YOU — Move Away from Party!';
        return 'Giant Tank Cleave — Stay Away from ' + (matches.target || 'Tank');
      },
    },
    {
      id: 'Windurst Nemean Lion Fulmination Khalkeos',
      type: 'StartsUsing',
      netRegex: { id: 'C3AC', capture: false },
      infoText: 'Raidwide AOE',
    },
    {
      id: 'Windurst Medusa Left Shadow Slash',
      type: 'StartsUsing',
      netRegex: { id: 'C3B3', capture: false },
      alertText: 'Go RIGHT (Safe Side)!',
    },
    {
      id: 'Windurst Medusa Right Shadow Slash',
      type: 'StartsUsing',
      netRegex: { id: 'C3B2', capture: false },
      alertText: 'Go LEFT (Safe Side)!',
    },
    {
      id: 'Windurst Medusa Petrifaction',
      type: 'StartsUsing',
      netRegex: { id: 'C3B6', capture: false },
      alarmText: 'LOOK AWAY from Medusa!',
    },
    {
      id: 'Windurst Medusa Bellowing Grunt',
      type: 'StartsUsing',
      netRegex: { id: ['C3B7', 'C3B4'], capture: false },
      infoText: 'Raidwide AOE',
    },

    // =========================================================================
    // BOSS 2: ALEXANDER RESURRECTED
    // =========================================================================
    {
      id: 'Windurst Alexander Banishga IV',
      type: 'StartsUsing',
      netRegex: { id: 'C3F1', capture: false },
      infoText: 'Raidwide AOE — Spread Soon',
    },
    {
      id: 'Windurst Alexander Banishga Spread',
      type: 'HeadMarker',
      netRegex: { id: '00D7', capture: true },
      condition: Conditions.targetIsYou(),
      alertText: 'Spread Circles!',
    },
    {
      id: 'Windurst Alexander Divine Arrow Clockwise',
      type: 'HeadMarker',
      netRegex: { id: ['02B3', '02B4', '02B5', '02B6'], capture: false },
      delaySeconds: 6,
      durationSeconds: 6,
      alertText: 'Get BEHIND Boss => Rotate CLOCKWISE!',
    },
    {
      id: 'Windurst Alexander Divine Arrow Counterclockwise',
      type: 'HeadMarker',
      netRegex: { id: ['02B7', '02B8', '02B9', '02BA'], capture: false },
      delaySeconds: 6,
      durationSeconds: 6,
      alertText: 'Get BEHIND Boss => Rotate COUNTERCLOCKWISE!',
    },
    {
      id: 'Windurst Alexander Radiant Sacrament',
      type: 'StartsUsing',
      netRegex: { id: 'C3DC', capture: false },
      alertText: 'Crossing Laser Grid — Dodge Glowing Lanes!',
    },
    {
      id: 'Windurst Alexander Divine Spear Collect',
      type: 'StartsUsingExtra',
      netRegex: { id: 'C3DF', capture: true },
      run: (data, matches) => {
        data.spearEntities = data.spearEntities || [];
        data.spearEntities.push({
          x: Math.round(parseFloat(matches.x)),
          y: Math.round(parseFloat(matches.y)),
          heading: parseFloat(matches.heading),
        });
      },
    },
    {
      id: 'Windurst Alexander Divine Spear Call',
      type: 'StartsUsing',
      netRegex: { id: 'C3DF', capture: false },
      delaySeconds: 0.5,
      suppressSeconds: 2,
      durationSeconds: 6,
      alertText: (data) => {
        const list = data.spearEntities || [];
        data.spearEntities = [];
        if (list.length < 4)
          return 'Avoid Spear Triangles!';
        const center = list.filter((e) => Math.abs(e.x) <= 2 && Math.abs(e.y - 360) <= 2);
        if (center.length === 0) {
          const north = list.find((e) => Math.abs(e.x) <= 2 && e.y < 345);
          if (!north)
            return 'Pinwheel: Dodge Spear Triangles!';
          return north.heading > 0
            ? 'Pinwheel: Lean CLOCKWISE Close!'
            : 'Pinwheel: Lean COUNTERCLOCKWISE Close!';
        }
        if (center.length >= 2) {
          const h1 = center[0].heading;
          const h2 = center[1].heading;
          const sum = Math.round(h1 + h2);
          if (sum === 0 && Math.abs(h1) < 1.5)
            return 'Safe: Go NORTH Close!';
          if (sum === 0 && Math.abs(h1) > 1.5)
            return 'Safe: Go SOUTH Close!';
          return sum < 0 ? 'Safe: Go EAST Close!' : 'Safe: Go WEST Close!';
        }
        return 'Avoid Spear Triangles!';
      },
    },
    {
      id: 'Windurst Alexander Impartial Ruling Left',
      type: 'StartsUsing',
      netRegex: { id: 'C3E0', capture: false },
      durationSeconds: 6,
      alertText: 'Go RIGHT, then LEFT!',
    },
    {
      id: 'Windurst Alexander Impartial Ruling Right',
      type: 'StartsUsing',
      netRegex: { id: 'C3E1', capture: false },
      durationSeconds: 6,
      alertText: 'Go LEFT, then RIGHT!',
    },
    {
      id: 'Windurst Alexander Perfect Defense',
      type: 'StartsUsing',
      netRegex: { id: 'C3E5', capture: false },
      infoText: 'Adds Phase — Kill Gordius Systems!',
    },
    {
      id: 'Windurst Alexander Karmic Shielding',
      type: 'StartsUsing',
      netRegex: { id: 'C5FE', capture: false },
      suppressSeconds: 2,
      durationSeconds: 6,
      alarmText: 'STOP! Attack ONLY Unshielded Gordius!',
    },
    {
      id: 'Windurst Alexander Divine Judgment',
      type: 'StartsUsing',
      netRegex: { id: 'C3E9', capture: false },
      alertText: 'Big Raidwide AOE — Heal & Mitigate!',
    },
    {
      id: 'Windurst Alexander Mega Holy',
      type: 'HeadMarker',
      netRegex: { id: '024E', capture: true },
      alertText: (data, matches) => {
        if (matches.target === data.me)
          return '3-Hit Stack on YOU — Stay Stacked!';
        return '3-Hit Stack on ' + (matches.target || 'Party') + ' — Stay Stacked!';
      },
    },
    {
      id: 'Windurst Alexander Divine Bolt',
      type: 'HeadMarker',
      netRegex: { id: '01D7', capture: true },
      alertText: (data, matches) => {
        if (matches.target === data.me)
          return 'Laser Tankbuster on YOU — Aim Away!';
        return 'Laser Tankbuster — Avoid ' + (matches.target || 'Tank') + ' Line!';
      },
    },

    // =========================================================================
    // MINI-BOSS: AW'AERN & AW'ZDEI
    // =========================================================================
    {
      id: 'Windurst Awaern Auroral Wind',
      type: 'HeadMarker',
      netRegex: { id: '008B', capture: true },
      condition: Conditions.targetIsYou(),
      alertText: 'Spread Circles!',
    },
    {
      id: 'Windurst Awaern Impact Stream',
      type: 'StartsUsing',
      netRegex: { id: 'C535', capture: false },
      infoText: 'Raidwide AOE',
    },
    {
      id: 'Windurst Awzdei Optic Induration',
      type: 'StartsUsing',
      netRegex: { id: 'C3BA', capture: false },
      infoText: 'Dodge Beam Line!',
    },

    // =========================================================================
    // BOSS 3: PROMATHIA
    // =========================================================================
    {
      id: 'Windurst Promathia Empty Salvation',
      type: 'StartsUsing',
      netRegex: { id: 'C48D', capture: false },
      infoText: 'Raidwide AOE',
    },
    {
      id: 'Windurst Promathia Wheel Bastion Track On',
      type: 'StartsUsing',
      netRegex: { id: ['C491', 'C492'], capture: false },
      run: (data) => {
        data.wheelBastionActive = true;
      },
    },
    {
      id: 'Windurst Promathia Wheel Bastion Track Off',
      type: 'Ability',
      netRegex: { id: ['C493', 'C494'], capture: false },
      run: (data) => {
        data.wheelBastionActive = false;
      },
    },
    {
      id: 'Windurst Promathia Penance On',
      type: 'StartsUsing',
      netRegex: { id: 'C49C', capture: false },
      suppressSeconds: 5,
      run: (data) => {
        data.penanceActive = true;
      },
    },
    {
      id: 'Windurst Promathia Penance Off',
      type: 'Ability',
      netRegex: { id: 'C49C', capture: false },
      delaySeconds: 5,
      suppressSeconds: 5,
      run: (data) => {
        data.penanceActive = false;
      },
    },
    {
      id: 'Windurst Promathia Malevolent Blessing Left',
      type: 'StartsUsing',
      netRegex: { id: 'C497', capture: false },
      preRun: (data) => {
        data.blessingSafe = 'RIGHT';
      },
      alertText: (data) => {
        if (!data.wheelBastionActive)
          return 'Go RIGHT (Half-Room Cleave)!';
      },
    },
    {
      id: 'Windurst Promathia Malevolent Blessing Right',
      type: 'StartsUsing',
      netRegex: { id: 'C496', capture: false },
      preRun: (data) => {
        data.blessingSafe = 'LEFT';
      },
      alertText: (data) => {
        if (!data.wheelBastionActive)
          return 'Go LEFT (Half-Room Cleave)!';
      },
    },
    {
      id: 'Windurst Promathia Malevolent Blessing Clear',
      type: 'Ability',
      netRegex: { id: ['C496', 'C497'], capture: false },
      delaySeconds: 5,
      run: (data) => {
        data.blessingSafe = null;
      },
    },
    {
      id: 'Windurst Promathia Wheel of Impregnability',
      type: 'Ability',
      netRegex: { id: 'C491', capture: false },
      delaySeconds: 5.5,
      durationSeconds: 5.5,
      alertText: (data) => {
        if (data.penanceActive)
          return 'Get OUT + BEHIND => Dodge Lasers!';
        if (data.blessingSafe)
          return 'Get OUT + Go ' + data.blessingSafe + '!';
        return 'Get OUT of Melee!';
      },
    },
    {
      id: 'Windurst Promathia Bastion of Twilight',
      type: 'Ability',
      netRegex: { id: 'C492', capture: false },
      delaySeconds: 5.5,
      durationSeconds: 5.5,
      alertText: (data) => {
        if (data.penanceActive)
          return 'Get UNDER + BEHIND => Dodge Lasers!';
        if (data.blessingSafe)
          return 'Get UNDER + Go ' + data.blessingSafe + '!';
        return 'Get UNDER + BEHIND Boss!';
      },
    },
    {
      id: 'Windurst Promathia Shinryu Comet Dark Nova',
      type: 'HeadMarker',
      netRegex: { id: '0158', capture: true },
      suppressSeconds: 4,
      alertText: (data, matches) => {
        if (matches.target === data.me)
          return 'Tankbuster Circle on YOU — Move Away!';
        if (data.role === 'tank')
          return 'Tankbuster Circles — Spread Tanks!';
        return 'Avoid Tankbuster Circles!';
      },
    },
    {
      id: 'Windurst Promathia Meteor',
      type: 'HeadMarker',
      netRegex: { id: '01D2', capture: true },
      condition: Conditions.targetIsYou(),
      alertText: 'Spread Circles!',
    },
    {
      id: 'Windurst Promathia Infernal Deliverance Towers',
      type: 'StartsUsing',
      netRegex: { id: 'C49E', capture: false },
      suppressSeconds: 2,
      alertText: 'SOAK TOWERS!',
    },
    {
      id: 'Windurst Promathia Infernal Deliverance Puddles',
      type: 'Ability',
      netRegex: { id: 'C49F', capture: false },
      suppressSeconds: 5,
      infoText: 'Move Out of Puddles!',
    },
    {
      id: 'Windurst Promathia Fleeting Eternity Mode',
      type: 'StartsUsing',
      netRegex: { id: 'C48E', capture: false },
      run: (data) => {
        data.earthboundHeavenActive = false;
      },
    },
    {
      id: 'Windurst Promathia Earthbound Heaven Mode',
      type: 'StartsUsing',
      netRegex: { id: 'C49D', capture: false },
      run: (data) => {
        data.earthboundHeavenActive = true;
      },
    },
    {
      id: 'Windurst Promathia Explosion Collect',
      type: 'StartsUsingExtra',
      netRegex: { id: 'C490', capture: true },
      run: (data, matches) => {
        const x = Math.round(parseFloat(matches.x));
        const y = Math.round(parseFloat(matches.y));
        const pts = [
          { loc: 'S', x: -820, y: -805 },
          { loc: 'SW', x: -833, y: -813 },
          { loc: 'SE', x: -807, y: -813 },
          { loc: 'NW', x: -833, y: -828 },
          { loc: 'NE', x: -807, y: -828 },
          { loc: 'N', x: -820, y: -835 },
        ];
        let found = 'UNK';
        for (let i = 0; i < pts.length; i++) {
          if (Math.abs(pts[i].x - x) <= 2 && Math.abs(pts[i].y - y) <= 2) {
            found = pts[i].loc;
            break;
          }
        }
        data.explosionLocs = data.explosionLocs || [];
        data.explosionLocs.push(found);
      },
    },
    {
      id: 'Windurst Promathia Explosion Safe Call',
      type: 'StartsUsing',
      netRegex: { id: 'C490', capture: false },
      delaySeconds: 0.5,
      suppressSeconds: 1.5,
      durationSeconds: 4.5,
      alertText: (data) => {
        const locs = data.explosionLocs || [];
        data.explosionLocs = [];
        if (locs.length === 0 || locs.indexOf('UNK') >= 0)
          return 'Dodge Puddle Explosions!';
        if (data.earthboundHeavenActive) {
          if (locs.indexOf('N') >= 0 && locs.indexOf('S') >= 0)
            return 'Safe: Go WEST!';
          if (locs.indexOf('NE') >= 0 && locs.indexOf('SW') >= 0)
            return 'Safe: Go SOUTHEAST!';
          if (locs.indexOf('NW') >= 0 && locs.indexOf('SE') >= 0)
            return 'Safe: Go NORTHEAST!';
          return 'Dodge Puddle Explosions!';
        }
        if (locs.length === 4) {
          const all = ['N', 'NE', 'SE', 'S', 'SW', 'NW'];
          const safe = all.filter((d) => locs.indexOf(d) < 0);
          if (safe.length === 2)
            return 'Safe: ' + safe[0] + ' / ' + safe[1] + '!';
        }
        if (locs.indexOf('N') >= 0 || locs.indexOf('S') >= 0)
          return 'Safe: EAST / WEST!';
        if (locs.indexOf('NE') >= 0 || locs.indexOf('SW') >= 0)
          return 'Safe: NW / SE!';
        if (locs.indexOf('SE') >= 0 || locs.indexOf('NW') >= 0)
          return 'Safe: SW / NE!';
        return 'Dodge Puddle Explosions!';
      },
    },
    {
      id: 'Windurst Promathia Empty Thinker CW',
      type: 'StartsUsing',
      netRegex: { id: 'C4B0', capture: false },
      suppressSeconds: 5,
      infoText: 'Empty Thinker: Rotate CLOCKWISE!',
    },
    {
      id: 'Windurst Promathia Empty Thinker CCW',
      type: 'StartsUsing',
      netRegex: { id: 'C4B1', capture: false },
      suppressSeconds: 5,
      infoText: 'Empty Thinker: Rotate COUNTERCLOCKWISE!',
    },
    {
      id: 'Windurst Promathia Empty Weeper Auroral Drape',
      type: 'StartsUsing',
      netRegex: { id: 'C4B3', capture: false },
      suppressSeconds: 5,
      infoText: 'Empty Weeper: Go To Safe Corner!',
    },
    {
      id: 'Windurst Promathia Empty Wanderer Beleaguer',
      type: 'StartsUsing',
      netRegex: { id: 'C4AF', capture: false },
      suppressSeconds: 5,
      infoText: 'Empty Wanderer: Dodge 2 => 1!',
    },
    {
      id: 'Windurst Promathia Deadly Rebirth',
      type: 'StartsUsing',
      netRegex: { id: 'C4AB', capture: false },
      alertText: 'Big Raidwide AOE + Stun!',
    },

    // =========================================================================
    // BOSS 4: SHINRYU PARADOX & THE HOLLOW KING
    // =========================================================================
    {
      id: 'Windurst Shinryu Cosmic Breath',
      type: 'StartsUsing',
      netRegex: { id: 'BFD1', capture: false },
      alertText: 'Go LOWER Platform!',
    },
    {
      id: 'Windurst Shinryu Cosmic Tail',
      type: 'StartsUsing',
      netRegex: { id: 'BFD4', capture: false },
      alertText: 'Go UPPER Platform!',
    },
    {
      id: 'Windurst Shinryu Atomic Tail',
      type: 'StartsUsing',
      netRegex: { id: ['BFE8', 'BFEA'], capture: false },
      suppressSeconds: 5,
      alertText: 'Go UPPER Platform!',
    },
    {
      id: 'Windurst Shinryu Waning Light',
      type: 'GainsEffect',
      netRegex: { effectId: '14E8', capture: true },
      condition: Conditions.targetIsYou(),
      infoText: 'LIGHT Debuff — Light Platform Safe Later',
      run: (data) => {
        data.myAspect = 'light';
      },
    },
    {
      id: 'Windurst Shinryu Waxing Dark',
      type: 'GainsEffect',
      netRegex: { effectId: '14E9', capture: true },
      condition: Conditions.targetIsYou(),
      infoText: 'DARK Debuff — Dark Platform Safe Later',
      run: (data) => {
        data.myAspect = 'dark';
      },
    },
    {
      id: 'Windurst Shinryu Twilight Nebula',
      type: 'StartsUsing',
      netRegex: { id: 'BFD9', capture: false },
      durationSeconds: 6,
      alarmText: (data) => {
        if (data.myAspect === 'light')
          return 'Go UP to LIGHT Platform!';
        if (data.myAspect === 'dark')
          return 'Go DOWN to DARK Platform!';
        return 'Match Platform to Your Light/Dark Debuff!';
      },
    },
    {
      id: 'Windurst Shinryu Vortex Look Away',
      type: 'HeadMarker',
      netRegex: { id: '02A8', capture: true },
      condition: Conditions.targetIsYou(),
      durationSeconds: 6,
      alarmText: 'LOOK AWAY! (Crossed Eye)',
    },
    {
      id: 'Windurst Shinryu Vortex Look Towards',
      type: 'HeadMarker',
      netRegex: { id: '02A9', capture: true },
      condition: Conditions.targetIsYou(),
      durationSeconds: 6,
      alarmText: 'LOOK AT BOSS! (Question Eye)',
    },
    {
      id: 'Windurst Shinryu Vortex Stillness Pause',
      type: 'HeadMarker',
      netRegex: { id: '02AA', capture: true },
      condition: Conditions.targetIsYou(),
      durationSeconds: 6,
      alarmText: 'STOP EVERYTHING! Don\'t Move or Attack!',
    },
    {
      id: 'Windurst Shinryu Vortex Motion Play',
      type: 'HeadMarker',
      netRegex: { id: '02AB', capture: true },
      condition: Conditions.targetIsYou(),
      durationSeconds: 6,
      alarmText: 'KEEP MOVING! Don\'t Stop!',
    },
    {
      id: 'Windurst Hollow King Clashing Track',
      type: 'GainsEffect',
      netRegex: { effectId: '4F7', capture: true },
      condition: Conditions.targetIsYou(),
      run: (data) => {
        data.tookTrailTower = true;
      },
    },
    {
      id: 'Windurst Hollow King Celestial Trail Towers',
      type: 'StartsUsing',
      netRegex: { id: 'BFF4', capture: false },
      suppressSeconds: 8,
      condition: (data) => !data.tookTrailTower,
      alertText: 'SOAK A TOWER (1 Player Each)!',
    },
    {
      id: 'Windurst Hollow King Empty Proclamation',
      type: 'StartsUsing',
      netRegex: { id: 'C01B', capture: false },
      alertText: 'Big Raidwide AOE — Mitigate & Heal!',
    },
    {
      id: 'Windurst Hollow King Left Swordscross',
      type: 'StartsUsing',
      netRegex: { id: 'C000', capture: false },
      alertText: 'Go NORTHWEST (Safe Corner)!',
    },
    {
      id: 'Windurst Hollow King Right Swordscross',
      type: 'StartsUsing',
      netRegex: { id: 'BFFF', capture: false },
      alertText: 'Go NORTHEAST (Safe Corner)!',
    },
    {
      id: 'Windurst Hollow King Twin Blaze Left',
      type: 'StartsUsing',
      netRegex: { id: 'C005', capture: false },
      alertText: 'Get IN + Go LEFT!',
    },
    {
      id: 'Windurst Hollow King Twin Blaze Right',
      type: 'StartsUsing',
      netRegex: { id: 'C006', capture: false },
      alertText: 'Get IN + Go RIGHT!',
    },
    {
      id: 'Windurst Hollow King Cataclysmic Blade',
      type: 'StartsUsing',
      netRegex: { id: 'C009', capture: false },
      alertText: 'Avoid Sword Cones!',
    },

    // =========================================================================
    // GAP-FILL ACTIONABLE TRIGGERS (ALL 4 BOSSES)
    // =========================================================================
    {
      id: 'Windurst Shantotto Groundbreaking Quake',
      type: 'StartsUsing',
      netRegex: { id: 'C413', capture: false },
      infoText: 'Stone Walls Slamming — Stand in Safe Gap!',
    },
    {
      id: 'Windurst Shantotto Meteoric Rhyme',
      type: 'StartsUsing',
      netRegex: { id: 'C406', capture: false },
      infoText: 'Falling Meteor Puddles — Keep Moving & Watch Proximity!',
    },
    {
      id: 'Windurst Alexander Divine Arrow Rings In To Out',
      type: 'StartsUsing',
      netRegex: { id: 'C3D3', capture: false },
      suppressSeconds: 5,
      alertText: 'Rings In to Out — Start Out, Step In!',
    },
    {
      id: 'Windurst Alexander Divine Arrow Rings Out To In',
      type: 'StartsUsing',
      netRegex: { id: 'C3D8', capture: false },
      suppressSeconds: 5,
      alertText: 'Rings Out to In — Start In, Step Out!',
    },
    {
      id: 'Windurst Alexander Gordius Shock',
      type: 'StartsUsing',
      netRegex: { id: 'C3E8', capture: false },
      suppressSeconds: 5,
      infoText: 'Gordius AoEs — Out of Chariot / In on Donut!',
    },
    {
      id: 'Windurst Alexander Reinforcements',
      type: 'StartsUsing',
      netRegex: { id: 'C3EA', capture: false },
      infoText: 'Tethered Adds — Dodge Electrify Circles (2 => 1)!',
    },
    {
      id: 'Windurst Promathia False Genesis',
      type: 'StartsUsing',
      netRegex: { id: 'C4A7', capture: false },
      alarmText: 'Get Into a Safe Square Platform + Mitigate!',
    },
    {
      id: 'Windurst Promathia Empty Seed',
      type: 'StartsUsing',
      netRegex: { id: 'C4AD', capture: false },
      suppressSeconds: 5,
      alarmText: 'Knockback — Angle Into Corner Wall or Arm\'s Length!',
    },
    {
      id: 'Windurst Promathia Deadly Rebirth Enrage',
      type: 'StartsUsing',
      netRegex: { id: 'C4AC', capture: false },
      alarmText: 'Intermission Enrage — Burn Memory Receptacle!',
    },
    {
      id: 'Windurst Shinryu Hollow King Starflare',
      type: 'StartsUsing',
      netRegex: { id: ['BFE4', 'C016'], capture: false },
      suppressSeconds: 5,
      alertText: 'Crossing Grid Lines x2 — Dodge 1 => 2!',
    },
    {
      id: 'Windurst Hollow King Burst',
      type: 'StartsUsing',
      netRegex: { id: 'C012', capture: false },
      alertText: 'Expanding Ring Waves — Dodge Out => Step In!',
    },
    {
      id: 'Windurst Hollow King Cosmic Flame',
      type: 'StartsUsing',
      netRegex: { id: 'C00E', capture: false },
      alertText: 'Exaflares — Dodge Travelling Circles!',
    },
    {
      id: 'Windurst Hollow King Atomic Ray',
      type: 'StartsUsing',
      netRegex: { id: 'C00C', capture: false },
      alertText: 'Timer Line AoEs — Watch Crossing Lines!',
    },
  ],
});
