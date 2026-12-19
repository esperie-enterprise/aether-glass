// Actionable strategy-augmented triggers & timeline for The Second Coil of Bahamut - Turn 3 (T8, ZoneId: 357)
// Preserves all 7 upstream t8.ts triggers & landmine counter, adding Ballistic Missile (Inertia Stream),
// Diffusion Ray, Critical Surge, and Atomic Ray enrage callouts.
// All ability/headmarker/tether/log IDs verified from upstream t8.ts & t8.txt.

(() => {
  Options.Triggers.push({
    id: 'TheSecondCoilOfBahamutTurn3',
    zoneId: ZoneId.TheSecondCoilOfBahamutTurn3 ?? 357,
    overrideTimelineFile: true,
    timelineFile: 't8.txt',
    initData: () => ({
      landmines: {},
    }),
    triggers: [
      {
        id: 'T8 Stack',
        type: 'HeadMarker',
        netRegex: { id: '0011' },
        alertText: (data, matches, output) => {
          if (data.me === matches.target)
            return output.stackOnYou();
          return output.stackOn({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          stackOnYou: { en: 'Gaseous Bomb on YOU — Stack with Party!' },
          stackOn: { en: 'Stack on ${player} (Gaseous Bomb)!' },
        },
      },
      {
        // Landmines have been scattered...
        id: 'T8 Landmine Start',
        type: 'SystemLogMessage',
        netRegex: { id: '8E6', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        run: (data) => {
          data.landmines = {};
        },
        outputStrings: {
          text: { en: 'Landmines Scattered — Pop All 3 Safely (Avoid Allagan Field Player)!' },
        },
      },
      {
        id: 'T8 Landmine Explosion',
        type: 'Ability',
        netRegex: { id: '7D1', source: 'Allagan Mine' },
        infoText: (data, matches, output) => {
          if (matches.target in data.landmines)
            return;
          const num = Object.keys(data.landmines).length + 1;
          return output.landmine({ num: num });
        },
        tts: (data, matches, output) => {
          if (matches.target in data.landmines)
            return;
          const num = Object.keys(data.landmines).length + 1;
          return output.landmineTTS({ num: num });
        },
        run: (data, matches) => {
          if (matches.target)
            data.landmines[matches.target] = true;
        },
        outputStrings: {
          landmine: { en: 'Landmine ${num} / 3' },
          landmineTTS: { en: '${num}' },
        },
      },
      {
        id: 'T8 Homing Missile Warning',
        type: 'Tether',
        netRegex: { id: '0005', target: 'The Avatar' },
        suppressSeconds: 6,
        infoText: (data, matches, output) =>
          output.text({ player: data.party.member(matches.source) }),
        outputStrings: {
          text: { en: 'Homing Missile Tether (${player}) — Intercept & Take Away from Party!' },
        },
      },
      {
        id: 'T8 Brainjack',
        type: 'StartsUsing',
        netRegex: { id: '7C3', source: 'The Avatar' },
        alertText: (data, matches, output) => {
          if (data.me === matches.target)
            return output.brainjackOnYou();
        },
        infoText: (data, matches, output) => {
          if (data.me !== matches.target)
            return output.brainjackOn({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          brainjackOn: { en: 'Brainjack on ${player} — Stay Clear & OT Provoke!' },
          brainjackOnYou: { en: 'Brainjack on YOU — Confusion Soon (OT Provoke Boss)!' },
        },
      },
      {
        id: 'T8 Allagan Field',
        type: 'StartsUsing',
        netRegex: { id: '7C4', source: 'The Avatar' },
        alertText: (data, matches, output) => {
          if (data.me === matches.target)
            return output.allaganFieldOnYou();
        },
        infoText: (data, matches, output) => {
          if (data.me !== matches.target)
            return output.allaganFieldOn({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          allaganFieldOn: { en: 'Allagan Field on ${player} — Shield Heavily & Keep Damage Off!' },
          allaganFieldOnYou: { en: 'Allagan Field on YOU — Avoid All Damage (Mines/Towers)!' },
        },
      },
      {
        id: 'T8 Dreadnaught',
        type: 'AddedCombatant',
        netRegex: { name: 'Clockwork Dreadnaught', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dreadnaught Add — OT Grab, Face Away & Burn Fast!' },
        },
      },
      {
        id: 'T8 Inertia Stream Ballistic',
        type: 'Ability',
        netRegex: { id: '7C9', source: 'The Avatar', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ballistic Missile — Small Circle = 2 Total, Large Circle = 3 Total!' },
        },
      },
      {
        id: 'T8 Diffusion Ray',
        type: 'Ability',
        netRegex: { id: '7C2', source: 'The Avatar', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Frontal Cleave (Diffusion Ray) — Stay Behind Boss' },
        },
      },
      {
        id: 'T8 Critical Surge',
        type: 'Ability',
        netRegex: { id: '7C5', source: 'Allagan Field', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Allagan Field Detonated (Critical Surge) — Heal Party' },
        },
      },
      {
        id: 'T8 Atomic Ray Enrage',
        type: 'Ability',
        netRegex: { id: '7C8', source: 'The Avatar', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE (Atomic Ray) — Burn Boss!' },
        },
      },
    ],
  });
})();
