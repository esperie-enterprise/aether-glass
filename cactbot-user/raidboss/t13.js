// Actionable strategy-augmented triggers & timeline for The Final Coil of Bahamut - Turn 4 (T13, ZoneId: 196)
// Preserves all 6 upstream t13.ts triggers, gigaflare counter, and timelineTriggers, adding Megaflare,
// Flare Star, Rage of Bahamut, Flare Breath, Megaflare Dive, Teraflare, Gigaflare Enrage, and Storm Add.
// All ability/headmarker/tether IDs verified from upstream t13.ts & t13.txt.

(() => {
  Options.Triggers.push({
    id: 'TheFinalCoilOfBahamutTurn4',
    zoneId: ZoneId.TheFinalCoilOfBahamutTurn4 ?? 196,
    overrideTimelineFile: true,
    timelineFile: 't13.txt',
    initData: () => ({
      gigaflare: 0,
    }),
    timelineTriggers: [
      {
        id: 'T13 Dive Warning',
        regex: /Megaflare Dive/,
        beforeSeconds: 5,
        response: Responses.stackMiddle(),
      },
      {
        id: 'T13 Teraflare Prep',
        regex: /Teraflare/,
        beforeSeconds: 12,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Teraflare Soon — Stack in Neurolink + Use TANK LB3!' },
        },
      },
    ],
    triggers: [
      {
        id: 'T13 Gigaflare Phase Change',
        type: 'StartsUsing',
        netRegex: { id: 'BB9', source: 'Bahamut Prime', capture: false },
        sound: 'Long',
        alertText: (data, _matches, output) => {
          if (data.gigaflare >= 1 && data.gigaflare <= 2)
            return output.dives();
          return output.raidwide();
        },
        run: (data) => {
          data.gigaflare++;
        },
        outputStrings: {
          dives: { en: 'Heavy Raidwide (Gigaflare) — Mitigate, Then Stack Center for Dives!' },
          raidwide: { en: 'Heavy Raidwide (Gigaflare) — Mitigate & Heal!' },
        },
      },
      {
        id: 'T13 Flatten',
        type: 'StartsUsing',
        netRegex: { id: 'BAE', source: 'Bahamut Prime' },
        alertText: (data, matches, output) => {
          if (matches.target === data.me)
            return output.flattenOnYou();
        },
        infoText: (data, matches, output) => {
          if (matches.target === data.me)
            return;
          return output.flattenOn({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          flattenOn: { en: 'Heavy Tankbuster (Flatten) on ${player} — Shield & Heal Tank!' },
          flattenOnYou: { en: 'Flatten on YOU — Big Mitigation + Watch Flare Breaths!' },
        },
      },
      {
        id: 'T13 Megaflare Share',
        type: 'HeadMarker',
        netRegex: { id: '0027' },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Megaflare Ring on YOU — Stack with Marked Players!' },
        },
      },
      {
        id: 'T13 Earthshaker',
        type: 'HeadMarker',
        netRegex: { id: '0028' },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Earthshaker on YOU — Move to Outer Edge Away from Party (x3)!' },
        },
      },
      {
        id: 'T13 Tempest Wing',
        type: 'Tether',
        netRegex: { id: '0004', target: 'Bahamut Prime' },
        condition: (data, matches) => data.me === matches.source,
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tempest Tether on YOU — Tank Intercept & Keep Knockback Away!' },
        },
      },
      {
        id: 'T13 Akh Morn',
        type: 'StartsUsing',
        netRegex: { id: 'BC2', source: 'Bahamut Prime' },
        alertText: (data, matches, output) => {
          if (matches.target === data.me)
            return output.akhMornOnYou();
        },
        infoText: (data, matches, output) => {
          if (matches.target !== data.me)
            return output.akhMornOn({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          akhMornOn: { en: 'Akh Morn on ${player} — Co-Tank Share & Spam Heal!' },
          akhMornOnYou: { en: 'Multi-Hit Tankbuster (Akh Morn) on YOU — Share with Co-Tank or Invuln!' },
        },
      },
      {
        id: 'T13 Megaflare',
        type: 'StartsUsing',
        netRegex: { id: 'BAF', source: 'Bahamut Prime', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Megaflare — Spread First, Dodge Puddles, Then Stack / Soak Towers!' },
        },
      },
      {
        id: 'T13 Flare Star',
        type: 'StartsUsing',
        netRegex: { id: 'BBB', source: 'Bahamut Prime', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Flare Star Orbs — Rotate Soaking Orbs (Limit Vulnerability Stacks)' },
        },
      },
      {
        id: 'T13 Rage Of Bahamut',
        type: 'Ability',
        netRegex: { id: 'BBD', source: 'Bahamut Prime', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Rage of Bahamut Raidwide — Heavy Heal & Mitigate!' },
        },
      },
      {
        id: 'T13 Flare Breath',
        type: 'Ability',
        netRegex: { id: 'BAD', source: 'Bahamut Prime', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Frontal Cleave (Flare Breath) — Stay Away from Tank' },
        },
      },
      {
        id: 'T13 Megaflare Dive',
        type: 'Ability',
        netRegex: { id: 'BC0', source: 'Bahamut Prime', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Divebombs — Dodge Bahamut & Storm Dive Lanes!' },
        },
      },
      {
        id: 'T13 Teraflare',
        type: 'StartsUsing',
        netRegex: { id: 'BC1', source: 'Bahamut Prime', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'TERAFLARE — Stack in Neurolink + Use TANK LB3!' },
        },
      },
      {
        id: 'T13 Gigaflare Enrage',
        type: 'StartsUsing',
        netRegex: { id: 'BBA', source: 'Bahamut Prime', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE CASTING (Gigaflare) — Burn Bahamut!' },
        },
      },
      {
        id: 'T13 Storm of Meracydia',
        type: 'AddedCombatant',
        netRegex: { name: 'The Storm of Meracydia', capture: false },
        suppressSeconds: 15,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Storm Add (Center) — Kill for Neurolink Before Teraflare!' },
        },
      },
    ],
  });
})();
