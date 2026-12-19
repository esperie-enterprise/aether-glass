// Actionable strategy-augmented triggers & timeline for Kugane Castle (ZoneId: 662)
// Preserves all 6 upstream triggers + 2 timelineTriggers and adds Clearout, Clockwork Medium, Tatami-Gaeshi, Juji Shuriken, Iai-Giri, Metta-Giri, Inoshikacho, Fragility, Zanmato, and Dragonfire.
// All ability, headmarker, and tether IDs verified from upstream kugane_castle.ts & kugane_castle.txt.

(() => {
  Options.Triggers.push({
    id: 'KuganeCastle',
    zoneId: ZoneId.KuganeCastle ?? 662,
    overrideTimelineFile: true,
    timelineFile: 'kugane_castle.txt',
    initData: () => ({}),
    timelineTriggers: [
      {
        id: 'Kugane Castle Issen',
        regex: /Issen/,
        beforeSeconds: 4,
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tank Cleave (Issen) — Mitigate & Face Boss Away!' },
        },
      },
      {
        id: 'Kugane Castle Wakizashi',
        regex: /Wakizashi/,
        beforeSeconds: 4,
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tankbuster (Wakizashi) — Mitigate!' },
        },
      },
      {
        id: 'Kugane Castle Fragility Inner',
        regex: /Fragility \(inner\)/,
        beforeSeconds: 4,
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Butterflies — Dodge Inner Circles First, Then Step In!' },
        },
      },
      {
        id: 'Kugane Castle Zanmato',
        regex: /Zanmato/,
        beforeSeconds: 5,
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Zanmato) — Mitigate & Heal!' },
        },
      },
    ],
    triggers: [
      // -------------------------- Zuiko-Maru --------------------------
      {
        id: 'Kugane Castle Clearout',
        type: 'StartsUsing',
        netRegex: { id: '1E92', source: 'Zuiko-Maru', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Off Front Cone (Clearout)!' },
        },
      },
      {
        id: 'Kugane Castle Kenki Release',
        type: 'StartsUsing',
        netRegex: { id: '1E93', source: 'Zuiko-Maru', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Kenki Release) — Mitigate & Heal!' },
        },
      },
      {
        id: 'Kugane Castle Helm Crack',
        type: 'HeadMarker',
        netRegex: { id: '003E' },
        alertText: (data, matches, output) => {
          if (data.me === matches.target)
            return output.onYou();
          return output.onOther({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          onYou: { en: 'Stack Marker (Helm Crack) on YOU — Stay Still & Share!' },
          onOther: { en: 'Stack on ${player} (Helm Crack)!' },
        },
      },
      {
        // The tether has no actual skill name,
        // but the Harakiri Kosho uses Cordage on the tether target after about 4 seconds.
        id: 'Kugane Castle Cordage',
        type: 'Tether',
        netRegex: { id: '0011' },
        condition: Conditions.targetIsYou(),
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Harakiri Tether on YOU — Kite Bomb Add to Outer Edge!' },
        },
      },

      // -------------------------- Dojun-Maru --------------------------
      {
        id: 'Kugane Castle Clockwork Medium',
        type: 'StartsUsing',
        netRegex: { id: '1E99', source: 'Dojun-Maru', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ninja Clones Spawning — Watch Floor Lines & Burn Adds!' },
        },
      },
      {
        id: 'Kugane Castle Tatami-Gaeshi',
        type: 'StartsUsing',
        netRegex: { id: '1E9D', source: 'Elite Onmitsu', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Step Off Highlighted Floor Strips (Tatami-Gaeshi)!' },
        },
      },
      {
        id: 'Kugane Castle Juji Shuriken',
        type: 'StartsUsing',
        netRegex: { id: ['1E98', '1EA0'], source: ['Dojun-Maru', 'Elite Onmitsu'], capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Line Shuriken AoEs!' },
        },
      },
      {
        id: 'Kugane Castle Clockwork Raiton',
        type: 'HeadMarker',
        netRegex: { id: '005F' },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out — Lightning AoE on YOU!' },
        },
      },

      // --------------------------- Yojimbo ----------------------------
      {
        id: 'Kugane Castle Iai-Giri',
        type: 'StartsUsing',
        netRegex: { id: '1EA2', source: 'Yojimbo', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get OUT Away from Boss (Iai-Giri)!' },
        },
      },
      {
        id: 'Kugane Castle Metta-Giri',
        type: 'StartsUsing',
        netRegex: { id: '1EA3', source: 'Yojimbo', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Metta-Giri) — Mitigate & Heal!' },
        },
      },
      {
        id: 'Kugane Castle Inoshikacho',
        type: 'StartsUsing',
        netRegex: { id: '1EA5', source: 'Yojimbo', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Butterflies Spawning — Dodge Inner Circles, Then Outer!' },
        },
      },
      {
        id: 'Kugane Castle Gratuity',
        type: 'Ability',
        netRegex: { id: '1EAE', source: 'Kageyama', capture: false },
        suppressSeconds: 15, // No point in notifying repeatedly
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Grab Gold Piles Before Daigoro to Weaken Zanmato!' },
        },
      },
      {
        id: 'Kugane Castle Dragons Lair',
        type: 'Ability',
        netRegex: { id: '1EA6', source: 'Yojimbo', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Kill Dragon\'s Head Adds Fast & Dodge Line Fire!' },
        },
      },
      {
        id: 'Kugane Castle Dragonfire',
        type: 'StartsUsing',
        netRegex: { id: '1EAB', source: 'Dragon\'s Head', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Dragon\'s Head Line Fire!' },
        },
      },
    ],
  });
})();
