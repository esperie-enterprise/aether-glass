// Actionable strategy-augmented triggers & timeline for The Pool of Tribute (Susano Normal, ZoneId: 674)
// Preserves all 4 upstream triggers + 1 timelineTrigger and adds Rasen Kaikyo, Seasplitter cast, Dark Clouds / Parting Clouds, Sword Block phase, Ame-no-Murakumo, Dark Levin, and Hidden/Sealed Gate rock gaol.
// All ability and headmarker IDs verified from upstream susano.ts & susano.txt.

(() => {
  Options.Triggers.push({
    id: 'ThePoolOfTribute',
    zoneId: ZoneId.ThePoolOfTribute ?? 674,
    overrideTimelineFile: true,
    timelineFile: 'susano.txt',
    initData: () => ({}),
    timelineTriggers: [
      {
        id: 'Susano Assail',
        regex: /Assail/,
        beforeSeconds: 6,
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tank Mini-Buster (Assail) — Mitigate!' },
        },
      },
      {
        id: 'Susano Ame-No-Murakumo',
        regex: /Ame-No-Murakumo/,
        beforeSeconds: 4,
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Transition Raidwide (Ame-no-Murakumo) — Mitigate & Heal!' },
        },
      },
      {
        id: 'Susano Dark Levin',
        regex: /--Dark Levin--/,
        beforeSeconds: 3,
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Soak Purple Lightning Orbs & Burn Giant Sword!' },
        },
      },
    ],
    triggers: [
      {
        id: 'Susano Brightstorm',
        type: 'HeadMarker',
        netRegex: { id: '003E' },
        alertText: (data, matches, output) => {
          if (data.me === matches.target)
            return output.onYou();
          return output.onOther({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          onYou: { en: 'Stack Marker (Brightstorm) on YOU — Stay Still & Share!' },
          onOther: { en: 'Stack on ${player} (Brightstorm)!' },
        },
      },
      {
        id: 'Susano Seasplitter',
        type: 'HeadMarker',
        netRegex: { id: '0017' },
        condition: Conditions.targetIsYou(),
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback on YOU — Stay Aligned Away from Party!' },
        },
      },
      {
        id: 'Susano Seasplitter Cast',
        type: 'StartsUsing',
        netRegex: { source: 'Susano', id: '25BD', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Huge Arena Slice (Seasplitter) — Move into Safe Lane!' },
        },
      },
      {
        id: 'Susano Ukehi',
        type: 'StartsUsing',
        netRegex: { source: 'Susano', id: '2026', capture: false },
        suppressSeconds: 3,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Ukehi) — Mitigate & Heal!' },
        },
      },
      {
        id: 'Susano Stormsplitter',
        type: 'StartsUsing',
        netRegex: { source: 'Susano', id: '2023' },
        alarmText: (data, matches, output) => {
          if (data.me === matches.target)
            return output.onYou();
          return output.onOther({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          onYou: { en: 'Tankbuster Cleave (Stormsplitter) on YOU — Mitigate & Face Away!' },
          onOther: { en: 'Tankbuster Cleave on ${player} — Stay Away from Front!' },
        },
      },
      {
        id: 'Susano Rasen Kaikyo',
        type: 'StartsUsing',
        netRegex: { source: 'Susano', id: '201D', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Out of Ground Whirlpools (Rasen Kaikyo)!' },
        },
      },
      {
        id: 'Susano Yasakani-No-Magatama',
        type: 'Ability',
        netRegex: { source: 'Susano', id: '25A1', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dark Clouds Spawning — Watch Edge for Line Beams!' },
        },
      },
      {
        id: 'Susano The Parting Clouds',
        type: 'StartsUsing',
        netRegex: { source: 'Dark Cloud', id: '259F', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Cloud Line Beams (Parting Clouds)!' },
        },
      },
      {
        id: 'Susano Sword Block Phase',
        type: 'Ability',
        netRegex: { source: 'Susano', id: '21C6', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Sword Phase — Tank Block Blade\'s Shadow (Spam Button), DPS Burn Sword!' },
        },
      },
      {
        id: 'Susano The Hidden Gate',
        type: 'StartsUsing',
        netRegex: { source: 'Susano', id: '2024', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Rock Gaol — Track Trapped Player & Break Correct Rock!' },
        },
      },
      {
        id: 'Susano The Sealed Gate',
        type: 'StartsUsing',
        netRegex: { source: 'Ama-No-Iwato', id: '2025', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Destroy Trapped Player\'s Rock Fast!' },
        },
      },
    ],
  });
})();
