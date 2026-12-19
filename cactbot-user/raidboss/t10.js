// Actionable strategy-augmented triggers & timeline for The Final Coil of Bahamut - Turn 1 (T10, ZoneId: 193)
// Preserves all 5 upstream t10.ts triggers, adding Critical Rip tankbuster, Electric Burst raidwide,
// Crackle Hiss frontal cleave, and Spike Flail rear cleave callouts.
// All ability/headmarker/tether IDs verified from upstream t10.ts & t10.txt.

(() => {
  Options.Triggers.push({
    id: 'TheFinalCoilOfBahamutTurn1',
    zoneId: ZoneId.TheFinalCoilOfBahamutTurn1 ?? 193,
    overrideTimelineFile: true,
    timelineFile: 't10.txt',
    initData: () => ({}),
    triggers: [
      {
        id: 'T10 Phase Change',
        type: 'StartsUsing',
        netRegex: { id: 'B5D', source: 'Imdugud', capture: false },
        sound: 'Long',
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Add Phase (Electrocharge) — Separate Sons & Daughters, Avoid Deaths!' },
        },
      },
      {
        id: 'T10 Heat Lightning',
        type: 'StartsUsing',
        netRegex: { id: 'B5F', source: 'Imdugud', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out (Heat Lightning) — Hit Players Do NOT Soak Next Charge/Tether!' },
        },
      },
      {
        id: 'T10 Wild Charge',
        type: 'HeadMarker',
        netRegex: { id: '001F' },
        alarmText: (data, matches, output) => {
          if (data.me === matches.target)
            return output.chargeOnYou();
        },
        infoText: (data, matches, output) => {
          if (data.me !== matches.target)
            return output.chargeOn({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          chargeOn: { en: 'Line Up for Charge on ${player} (OT in Front, No Debuffed Players)!' },
          chargeOnYou: { en: 'Wild Charge on YOU — Stand Behind Party Line (OT in Front)!' },
        },
      },
      {
        id: 'T10 Prey',
        type: 'HeadMarker',
        netRegex: { id: '001E' },
        alertText: (data, matches, output) => {
          if (data.me === matches.target)
            return output.preyOnYou();
          return output.preyOn({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          preyOnYou: { en: 'Prey on YOU — Use Mitigation & Stay Topped!' },
          preyOn: { en: 'Prey on ${player} — Shield & Top Up!' },
        },
      },
      {
        id: 'T10 Cyclonic Tether',
        type: 'Tether',
        netRegex: { id: '0015', source: 'Imdugud' },
        alarmText: (data, matches, output) => {
          if (data.me === matches.target)
            return output.cyclonicOnYou();
        },
        infoText: (data, matches, output) => {
          if (data.me !== matches.target)
            return output.cyclonicOn({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          cyclonicOn: { en: 'Stack on ${player} (Cyclonic Tether — 3+ Clean Players)!' },
          cyclonicOnYou: { en: 'Cyclonic Tether on YOU — Stack with 2+ Clean Players!' },
        },
      },
      {
        id: 'T10 Critical Rip',
        type: 'StartsUsing',
        netRegex: { id: 'B56', source: 'Imdugud', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Tankbuster (Critical Rip) — Big Mitigation & Shields!' },
        },
      },
      {
        id: 'T10 Electric Burst',
        type: 'StartsUsing',
        netRegex: { id: 'B5E', source: 'Imdugud', capture: false },
        suppressSeconds: 4,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide (Electric Burst) — Shield & Mitigate!' },
        },
      },
      {
        id: 'T10 Crackle Hiss',
        type: 'Ability',
        netRegex: { id: 'B55', source: 'Imdugud', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Frontal Cone Cleave (Crackle Hiss) — Stay Away from Front' },
        },
      },
      {
        id: 'T10 Spike Flail',
        type: 'Ability',
        netRegex: { id: 'B57', source: 'Imdugud', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Rear Tail Cleave (Spike Flail) — Stay on Flanks' },
        },
      },
    ],
  });
})();
