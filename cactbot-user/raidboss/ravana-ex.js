// Actionable strategy-augmented triggers & timeline for Thok ast Thok (Extreme) (ZoneId: 446)
// Upstream ravana-ex.ts had 0 triggers; this provides full strategy callouts for all phases.
// All ability IDs verified from upstream ravana-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'ThokAstThokExtreme',
    zoneId: ZoneId.ThokAstThokExtreme ?? 446,
    overrideTimelineFile: true,
    timelineFile: 'ravana-ex.txt',
    initData: () => ({}),
    timelineTriggers: [
      {
        id: 'Ravana Ex Clone Dash Soon',
        regex: /Clone Dash 1/,
        beforeSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Clones Dashing in Spawn Order — Dodge Lines!' },
        },
      },
      {
        id: 'Ravana Ex Chandrahas Soon',
        regex: /Chandrahas/,
        beforeSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Chandrahas Ultimate Soon — Group Up, Mitigate & Heal!' },
        },
      },
    ],
    triggers: [
      // ----------------- Core Rotation & Stances ----------------
      {
        id: 'Ravana Ex Blinding Blade',
        type: 'StartsUsing',
        netRegex: { id: 'E9F', source: 'Ravana' },
        alertText: (data, matches, output) => {
          if (data.me === matches.target)
            return output.onYou();
          return output.other();
        },
        outputStrings: {
          onYou: { en: 'Tank Buster Cleave on YOU — Mitigate & Face Away' },
          other: { en: 'Tank Buster Cleave (Blinding Blade) — Stay Behind Boss' },
        },
      },
      {
        id: 'Ravana Ex The Seeing',
        type: 'StartsUsing',
        netRegex: { id: ['EA0', 'EA1', 'EA2'], source: 'Ravana' },
        alertText: (_data, matches, output) => {
          const ability = matches.ability || '';
          if (/Left/i.test(ability))
            return output.seeingLeft();
          if (/Right/i.test(ability))
            return output.seeingRight();
          if (/Wing/i.test(ability))
            return output.seeingWings();
          return output.generic();
        },
        outputStrings: {
          seeingLeft: { en: 'Parry Left — Attack Boss Right Only!' },
          seeingRight: { en: 'Parry Right — Attack Boss Left Only!' },
          seeingWings: { en: 'Parry Flanks/Back — Attack Front Only!' },
          generic: { en: 'Directional Parry — Attack Unshielded Side Only!' },
        },
      },
      {
        id: 'Ravana Ex Atma-Linga',
        type: 'StartsUsing',
        netRegex: { id: 'EA6', source: 'Ravana', capture: false },
        suppressSeconds: 3,
        response: Responses.aoe(),
      },
      {
        id: 'Ravana Ex Tapasya',
        type: 'StartsUsing',
        netRegex: { id: 'EA4', source: 'Ravana', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Triple Frontal Cleave (Tapasya) — Stay Behind Boss' },
        },
      },
      {
        id: 'Ravana Ex Scorpion Avatar',
        type: 'Ability',
        netRegex: { id: 'E81', source: 'Ravana', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Scorpion Stance — Burst DPS (Liberation Phase)' },
        },
      },
      {
        id: 'Ravana Ex Blades of Carnage and Liberation',
        type: 'StartsUsing',
        netRegex: { id: '137A', source: 'Ravana', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Swords Drawn — Prepare for Liberation Mechanics' },
        },
      },

      // -------------- Prelude & First Liberation ----------------
      {
        id: 'Ravana Ex Prelude to Liberation',
        type: 'StartsUsing',
        netRegex: { id: 'EBC', source: 'Ravana', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Out of Center — Then Bait Cross Flames & Spread' },
        },
      },
      {
        id: 'Ravana Ex Prelude Flames',
        type: 'StartsUsing',
        netRegex: { id: 'EBD', source: 'Ravana', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Cross Flames — Prepare to Spread' },
        },
      },
      {
        id: 'Ravana Ex Prelude Circles',
        type: 'StartsUsing',
        netRegex: { id: 'EBF', source: 'Ravana', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread — Avoid Overlapping Circle AoEs!' },
        },
      },
      {
        id: 'Ravana Ex Liberation',
        type: 'StartsUsing',
        netRegex: { id: 'EC0', source: 'Ravana', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '4 Clones Spawning — Watch Spawn Order & Dodge Dashes' },
        },
      },

      // ------------- Dragonfly & Butterfly Phase ----------------
      {
        id: 'Ravana Ex Dragonfly Avatar',
        type: 'Ability',
        netRegex: { id: 'E80', source: 'Ravana', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dragonfly Stance — Burn Warlord Shell Next' },
        },
      },
      {
        id: 'Ravana Ex Warlord Shell',
        type: 'StartsUsing',
        netRegex: { id: 'EB1', source: 'Ravana', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Burn Ravana\'s Shield (Warlord Shell) ASAP!' },
        },
      },
      {
        id: 'Ravana Ex Warlord Flame',
        type: 'StartsUsing',
        netRegex: { id: 'EB2', source: 'Ravana', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Shield Failed (Warlord Flame) — Heavy Mitigation!' },
        },
      },
      {
        id: 'Ravana Ex Bloody Fuller',
        type: 'StartsUsing',
        netRegex: { id: 'EB3', source: 'Ravana', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Butterflies Spawning — Kill Spirit & Moon Ganas ASAP!' },
        },
      },
      {
        id: 'Ravana Ex Chandrahas',
        type: 'StartsUsing',
        netRegex: { id: 'EB5', source: 'Ravana', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Chandrahas Ultimate — Heavy Mitigation & Heals!' },
        },
      },

      // --------------------- Beetle Phase -----------------------
      {
        id: 'Ravana Ex Beetle Avatar',
        type: 'Ability',
        netRegex: { id: 'E82', source: 'Ravana', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Beetle Stance — Knockback & Tethered Orbs Phase' },
        },
      },
      {
        id: 'Ravana Ex Pillars of Heaven',
        type: 'StartsUsing',
        netRegex: { id: 'EB8', source: 'Ravana', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback from Center — Stand Near Boss / Arm\'s Length!' },
        },
      },
      {
        id: 'Ravana Ex Laughing Rose',
        type: 'StartsUsing',
        netRegex: { id: 'EB9', source: 'Ravana', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stack Together with Party (Laughing Rose)' },
        },
      },
      {
        id: 'Ravana Ex Surpanakha',
        type: 'StartsUsing',
        netRegex: { id: 'EBA', source: 'Ravana', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Multi-Hit Frontal Cone (Surpanakha) — Stay Behind Boss!' },
        },
      },
      {
        id: 'Ravana Ex The Rose of Conviction',
        type: 'StartsUsing',
        netRegex: { id: 'EB6', source: 'Ravana', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Purple Tethered Orbs — Kite & Pop Away from Party!' },
        },
      },
      {
        id: 'Ravana Ex The Rose of Hate',
        type: 'StartsUsing',
        netRegex: { id: 'EBB', source: 'Ravana', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Wide Frontal Line AoE (Rose of Hate) — Dodge Sides!' },
        },
      },

      // -------------- Swift & Final Liberation ------------------
      {
        id: 'Ravana Ex Swift Liberation',
        type: 'StartsUsing',
        netRegex: { id: 'EA7', source: 'Ravana', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Swift Liberation — Swords 1-4 Spread at Edges, Watch Charges!' },
        },
      },
      {
        id: 'Ravana Ex Swift Liberation Flames',
        type: 'StartsUsing',
        netRegex: { id: 'EA9', source: 'Ravana', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Cross Flames — Prepare to Spread' },
        },
      },
      {
        id: 'Ravana Ex Swift Liberation Circles',
        type: 'StartsUsing',
        netRegex: { id: 'EAB', source: 'Ravana', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread — Avoid Circle AoEs!' },
        },
      },
      {
        id: 'Ravana Ex Final Liberation',
        type: 'StartsUsing',
        netRegex: { id: 'EAC', source: 'Ravana', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Final Liberation — Double Prey (Pass to Tanks / Separate), Then In -> Out!' },
        },
      },
      {
        id: 'Ravana Ex Final Liberation Double Prey',
        type: 'StartsUsing',
        netRegex: { id: 'EAD', source: 'Ravana', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Double Prey Resolving — Keep Prey Away from Group' },
        },
      },
      {
        id: 'Ravana Ex Final Liberation Outer AoE',
        type: 'StartsUsing',
        netRegex: { id: 'EAE', source: 'Ravana', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get In Center (Outer Ring AoE)!' },
        },
      },
      {
        id: 'Ravana Ex Final Liberation Inner AoE',
        type: 'StartsUsing',
        netRegex: { id: 'EAF', source: 'Ravana', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Out to Edge (Center AoE)!' },
        },
      },
    ],
  });
})();
