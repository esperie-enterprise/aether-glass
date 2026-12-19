// Actionable strategy-augmented triggers & timeline for Castrum Fluminis (Tsukuyomi Normal, ZoneId: 778)
// Preserves all 9 upstream triggers and adds actionable callouts for Nightfall gun/spear, Zashiki-Asobi fans,
// Selenomancy, Lunar Halo donuts, Antitwilight/Perilune floor checks, and Bright/Dark Blade cleaves.
// All ability, effect, headmarker, and NPC IDs verified from upstream tsukuyomi.ts & tsukuyomi.txt.

(() => {
  Options.Triggers.push({
    id: 'CastrumFluminis',
    zoneId: ZoneId.CastrumFluminis ?? 778,
    overrideTimelineFile: true,
    timelineFile: 'tsukuyomi.txt',
    initData: () => ({}),
    triggers: [
      {
        id: 'Tsukuyomi Torment Unto Death',
        type: 'StartsUsing',
        netRegex: { id: ['2BE3', '2EB3'], source: 'Tsukuyomi' },
        response: Responses.tankCleave(),
      },
      {
        id: 'Tsukuyomi Reprimand',
        type: 'StartsUsing',
        netRegex: { id: '2BE2', source: 'Tsukuyomi', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Reprimand) — Mitigate' },
        },
      },
      {
        id: 'Tsukuyomi Zashiki-Asobi',
        type: 'StartsUsing',
        netRegex: { id: '2BEC', source: 'Tsukuyomi', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dancing Fans — Wait on Outer Fan => Step Into Middle After It Explodes!' },
        },
      },
      {
        id: 'Tsukuyomi Nightfall Spear',
        type: 'StartsUsing',
        netRegex: { id: '2BE5', source: 'Tsukuyomi', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Nightfall Spear — Move Out of Front of Boss!' },
        },
      },
      {
        id: 'Tsukuyomi Steel Of The Underworld',
        type: 'StartsUsing',
        netRegex: { id: '2BE7', source: 'Tsukuyomi', capture: false },
        suppressSeconds: 4,
        alertText: (data, _matches, output) => {
          if (data.role === 'tank')
            return output.tank();
          return output.party();
        },
        outputStrings: {
          tank: { en: 'Frontal Cone Cleave (Steel) — Face Boss Away & Mitigate' },
          party: { en: 'Frontal Spear Cone — Stay Behind or Flanks!' },
        },
      },
      {
        id: 'Tsukuyomi Nightfall Gun',
        type: 'StartsUsing',
        netRegex: { id: '2BE4', source: 'Tsukuyomi', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Nightfall Gun — Prepare to Line Stack!' },
        },
      },
      {
        id: 'Tsukuyomi Midnight Haze',
        type: 'AddedCombatant',
        netRegex: { npcNameId: '7230', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Kill Midnight Haze Adds Before They Explode!' },
        },
      },
      {
        id: 'Tsukuyomi Lead Of The Underworld',
        type: 'StartsUsing',
        netRegex: { id: '2BE6', source: 'Tsukuyomi' },
        alertText: (data, matches, output) => {
          if (data.me === matches.target)
            return output.lineStackOnYou();
          return output.lineStackOn({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          lineStackOnYou: { en: 'Line Stack on YOU — Stand Still for Party to Stack!' },
          lineStackOn: { en: 'Line Stack on ${player} — Get in Line with Boss!' },
        },
      },
      {
        id: 'Tsukuyomi Nightbloom Phase 1',
        type: 'StartsUsing',
        netRegex: { id: '2BEE', source: 'Tsukuyomi', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Phase Transition — Kill Specter Adds!' },
        },
      },
      {
        id: 'Tsukuyomi Specter Concentrativity',
        type: 'StartsUsing',
        netRegex: { id: '2BEF', source: 'Specter of Zenos', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Zenos Concentrativity) — Mitigate' },
        },
      },
      {
        id: 'Tsukuyomi Specter Unmoving Troika',
        type: 'StartsUsing',
        netRegex: { id: '2CAB', source: 'Specter of Zenos', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Zenos Frontal Cleave — Mitigate & Stay Out of Front!' },
        },
      },
      {
        id: 'Tsukuyomi Nightbloom',
        type: 'StartsUsing',
        netRegex: { id: '2CB0', source: 'Tsukuyomi', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Transition Raidwide (Nightbloom) — Mitigate & Heal!' },
        },
      },
      {
        id: 'Tsukuyomi Selenomancy',
        type: 'StartsUsing',
        netRegex: { id: '2BF1', source: 'Tsukuyomi', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Moon Floor Active — Swap Black/White Before 5 Stacks!' },
        },
      },
      {
        id: 'Tsukuyomi Lunar Halo',
        type: 'StartsUsing',
        netRegex: { id: '2C73', source: 'Moonlight', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Lunar Halo Donut — Stand Close Under Moonlight Orb!' },
        },
      },
      {
        id: 'Tsukuyomi Antitwilight',
        type: 'StartsUsing',
        netRegex: { id: '2BF8', source: 'Tsukuyomi', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Antitwilight — Stand on BLACK Floor Now!' },
        },
      },
      {
        id: 'Tsukuyomi Perilune',
        type: 'StartsUsing',
        netRegex: { id: '2BF7', source: 'Tsukuyomi', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Perilune — Stand on WHITE Floor Now!' },
        },
      },
      {
        id: 'Tsukuyomi Lunacy',
        type: 'HeadMarker',
        netRegex: { id: '003E' },
        response: Responses.stackMarkerOn(),
      },
      {
        id: 'Tsukuyomi Moonlit Debuff',
        type: 'GainsEffect',
        netRegex: { effectId: '602' },
        condition: (data, matches) => {
          if (matches.target !== data.me)
            return false;
          return parseInt(matches.count, 10) >= 4;
        },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '4+ White Stacks — Move to BLACK Floor Now!' },
        },
      },
      {
        id: 'Tsukuyomi Moonshadowed Debuff',
        type: 'GainsEffect',
        netRegex: { effectId: '603' },
        condition: (data, matches) => {
          if (matches.target !== data.me)
            return false;
          return parseInt(matches.count, 10) >= 4;
        },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '4+ Black Stacks — Move to WHITE Floor Now!' },
        },
      },
      {
        id: 'Tsukuyomi Dance Of The Dead',
        // 2BFD is an unnamed ability that happens ~5 seconds before Dance Of The Dead.
        // Dance Of The Dead has no castbar.
        type: 'Ability',
        netRegex: { id: '2BFD', source: 'Tsukuyomi', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide (Dance of the Dead) — Shield & Mitigate!' },
        },
      },
      {
        id: 'Tsukuyomi Bright Or Dark Blade',
        type: 'StartsUsing',
        netRegex: { id: ['2BF9', '2BFA'], source: 'Tsukuyomi' },
        suppressSeconds: 4,
        alertText: (_data, matches, output) => {
          if (/Bright/i.test(matches.ability))
            return output.bright();
          if (/Dark/i.test(matches.ability))
            return output.dark();
          return output.generic();
        },
        outputStrings: {
          bright: { en: 'Bright Blade — Go Boss RIGHT Flank!' },
          dark: { en: 'Dark Blade — Go Boss LEFT Flank!' },
          generic: { en: 'Half-Room Cleave — Move to Non-Glowing Side!' },
        },
      },
    ],
  });
})();
