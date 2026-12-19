// Actionable strategy-augmented triggers & timeline for The Aetherochemical Research Facility (ZoneId: 1110)
// Preserves 100% of upstream aetherochemical_research_facility.ts triggers and adds full boss callouts.
// All ability IDs and combatant names verified from upstream .ts & .txt files.

(() => {
  Options.Triggers.push({
    id: 'TheAetherochemicalResearchFacility',
    zoneId: ZoneId.TheAetherochemicalResearchFacility ?? 1110,
    overrideTimelineFile: true,
    timelineFile: 'aetherochemical_research_facility.txt',
    initData: () => ({}),
    timelineTriggers: [
      {
        id: 'Facility Bastardbluss',
        regex: /Bastardbluss/,
        beforeSeconds: 4,
        response: Responses.tankBuster(),
      },
      {
        id: 'Facility Hood Swing',
        regex: /Hood Swing/,
        beforeSeconds: 4,
        response: Responses.tankBuster(),
      },
      {
        id: 'Facility Chthonic Hush',
        regex: /Chthonic Hush/,
        beforeSeconds: 4,
        response: Responses.tankCleave(),
      },
      {
        id: 'Facility Height Of Chaos',
        regex: /Height Of Chaos/,
        beforeSeconds: 4,
        response: Responses.tankCleave(),
      },
    ],
    triggers: [
      // ------------------- Regula van Hydrus --------------------
      {
        id: 'Facility Regula Judgment',
        type: 'StartsUsing',
        netRegex: { id: '10DD', source: 'Regula van Hydrus', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Judgment Stun Blast — Heal Target' },
        },
      },
      {
        id: 'Facility Regula Magitek Turret',
        type: 'StartsUsing',
        netRegex: { id: '10E0', source: 'Regula van Hydrus', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Kill Magitek Turrets ASAP (Intercept Tethers)' },
        },
      },
      {
        id: 'Facility Regula Magitek Slug',
        type: 'StartsUsing',
        netRegex: { id: '10DB', source: 'Regula van Hydrus', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Line AoE (Magitek Slug) — Step Aside' },
        },
      },
      {
        id: 'Facility Regula Magitek Spread',
        type: 'StartsUsing',
        netRegex: { id: '10DC', source: 'Regula van Hydrus', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Behind Regula (Wide Frontal Cone)' },
        },
      },
      {
        id: 'Facility Regula Aetherochemical Grenado',
        type: 'StartsUsing',
        netRegex: { id: '10E2', source: 'Magitek Turret II', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Aetherochemical Grenado — Dodge Turret Circle AoE!' },
        },
      },
      {
        id: 'Facility Regula Turret Self-Detonate',
        type: 'StartsUsing',
        netRegex: { id: '10E3', source: ['Magitek Turret I', 'Magitek Turret II'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Turret Self-Detonate — Burn Turrets Fast / Mitigate!' },
        },
      },

      // ----------------------- Harmachis ------------------------
      {
        id: 'Facility Harmachis Steel Scales',
        type: 'StartsUsing',
        netRegex: { id: '10EA', source: 'Harmachis', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Damage Up — Mitigate Hood Swing' },
        },
      },
      {
        id: 'Facility Harmachis Riddle of the Sphinx',
        type: 'StartsUsing',
        netRegex: { id: '10E4', source: 'Harmachis', capture: false },
        suppressSeconds: 3,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Out of Ground Circle AoE' },
        },
      },
      {
        id: 'Facility Harmachis Ka',
        type: 'StartsUsing',
        netRegex: { id: '10E6', source: 'Harmachis', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Frontal Cone (Ka) — Stay Behind Boss' },
        },
      },
      {
        id: 'Facility Petrifaction',
        type: 'StartsUsing',
        netRegex: { id: '10EB', source: 'Harmachis', capture: false },
        response: Responses.lookAway(),
      },
      {
        id: 'Facility Inertia Stream',
        type: 'Ability',
        netRegex: { id: '10ED', source: 'Harmachis' },
        condition: (data) => data.role !== 'tank',
        response: Responses.stackMarkerOn(),
      },
      {
        id: 'Facility Harmachis Gaseous Bomb',
        type: 'StartsUsing',
        netRegex: { id: '10F0', source: 'Harmachis', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stack Together (Gaseous Bomb)' },
        },
      },

      // ----------------- Igeyorhm & Lahabrea --------------------
      {
        id: 'Facility Dark Orb',
        type: 'StartsUsing',
        netRegex: { id: '10FC', source: ['Igeyorhm', 'Lahabrea'] },
        response: Responses.tankBuster(),
      },
      {
        id: 'Facility Ascians End Of Days',
        type: 'StartsUsing',
        netRegex: { id: '10FD', source: ['Igeyorhm', 'Lahabrea'], capture: false },
        suppressSeconds: 3,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Line AoE (End of Days) — Dodge Out of Path' },
        },
      },
      {
        id: 'Facility Ascians Sea Of Pitch',
        type: 'StartsUsing',
        netRegex: { id: '10FB', source: ['Igeyorhm', 'Lahabrea'], capture: false },
        suppressSeconds: 3,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Out of Dark Puddles (Sea of Pitch)' },
        },
      },
      {
        id: 'Facility Ascians Blizzard Sphere',
        type: 'StartsUsing',
        netRegex: { id: '10F5', source: 'Igeyorhm', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Ice & Fire Sphere Bursts' },
        },
      },
      {
        id: 'Facility Ascians Permafrost',
        type: 'StartsUsing',
        netRegex: { id: '10F4', source: 'Igeyorhm', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ice Floor (Permafrost) — Stop Moving to Avoid Slide' },
        },
      },
      {
        id: 'Facility Ascians Shadow Flare',
        type: 'StartsUsing',
        netRegex: { id: ['10FA', '1381'], source: ['Igeyorhm', 'Lahabrea'], capture: false },
        suppressSeconds: 3,
        response: Responses.aoe(),
      },
      {
        id: 'Facility Ascians Dark Blizzard II',
        type: 'StartsUsing',
        netRegex: { id: '10F2', source: 'Igeyorhm', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dark Blizzard II — Dodge Ice Circle AoEs!' },
        },
      },
      {
        id: 'Facility Ascians Dark Fire II',
        type: 'StartsUsing',
        netRegex: { id: '10F7', source: 'Lahabrea', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dark Fire II — Dodge Fire Circles (Watch Ice Floor)!' },
        },
      },

      // ---------------------- Ascian Prime ----------------------
      {
        id: 'Facility Shadow Flare',
        type: 'StartsUsing',
        netRegex: { id: '1109', source: 'Ascian Prime', capture: false },
        response: Responses.aoe(),
      },
      {
        id: 'Facility Ascian Prime Ancient Eruption',
        type: 'StartsUsing',
        netRegex: { id: '1103', source: 'Ascian Prime', capture: false },
        suppressSeconds: 3,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Out of Ground Circles (Ancient Eruption)' },
        },
      },
      {
        id: 'Facility Ascian Prime Spheres',
        type: 'AddedCombatant',
        netRegex: { name: 'Firesphere', capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Burn Blizzardsphere & Firesphere Orbs ASAP' },
        },
      },
      {
        id: 'Facility Ascian Prime Ancient Circle',
        type: 'StartsUsing',
        netRegex: { id: '1102', source: 'Ascian Prime', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get In Center (Ancient Circle Donut)' },
        },
      },
      {
        id: 'Facility Annihilation',
        type: 'StartsUsing',
        netRegex: { id: '110A', source: 'Ascian Prime', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide (Annihilation) — Mitigate & Heal' },
        },
      },
      {
        id: 'Facility Universal Manipulation',
        type: 'StartsUsing',
        netRegex: { id: '1105', source: 'Ascian Prime' },
        delaySeconds: (_data, matches) => Math.max(0, parseFloat(matches.castTime) - 6),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stand in Dark Void Portal Now!' },
        },
      },
      {
        id: 'Facility Ascian Prime Entropic Flame',
        type: 'StartsUsing',
        netRegex: { id: '1107', source: 'Ascian Prime', capture: false },
        suppressSeconds: 3,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Line AoE (Entropic Flame) — Dodge Sides' },
        },
      },
      {
        id: 'Facility Chaosphere',
        type: 'AddedCombatant',
        netRegex: { name: 'Chaosphere', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Avoid Your Tethered Orb — Pop Another Player\'s Orb' },
        },
      },
    ],
  });
})();
