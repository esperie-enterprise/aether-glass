// Actionable strategy-augmented triggers & timeline for The Fractal Continuum (ZoneId: 430)
// Preserves 100% of upstream fractal_continuum.ts triggers and adds full boss callouts.
// All ability, effect, headmarker IDs and combatant names verified from upstream .ts & .txt files.

(() => {
  Options.Triggers.push({
    id: 'TheFractalContinuum',
    zoneId: ZoneId.TheFractalContinuum ?? 430,
    overrideTimelineFile: true,
    timelineFile: 'fractal_continuum.txt',
    initData: () => ({}),
    timelineTriggers: [
      {
        id: 'Fractal Atmospheric Displacement',
        regex: /Atmospheric Displacement/,
        beforeSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'Fractal Sanctification',
        regex: /Sanctification/,
        beforeSeconds: 5,
        response: Responses.tankCleave(),
      },
      {
        id: 'Fractal Unholy',
        regex: /Unholy/,
        beforeSeconds: 5,
        response: Responses.aoe(),
      },
    ],
    triggers: [
      // ---------------------- Phantom Ray -----------------------
      {
        id: 'Fractal Rapid Sever',
        type: 'StartsUsing',
        netRegex: { id: 'F7A', source: 'Phantom Ray' },
        response: Responses.tankBuster(),
      },
      {
        id: 'Fractal Double Sever',
        type: 'StartsUsing',
        netRegex: { id: ['F7B', 'F7C'], source: 'Phantom Ray', capture: false },
        suppressSeconds: 3,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Double Sever Cones — Dodge Front/Back or Flanks' },
        },
      },
      {
        id: 'Fractal Overclock Damage Up',
        type: 'StartsUsing',
        netRegex: { id: 'F7F', source: 'Phantom Ray', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Overclocked — Watch Fast Cone & Circle AoEs' },
        },
      },
      {
        id: 'Fractal Atmospheric Compression',
        type: 'StartsUsing',
        netRegex: { id: 'F80', source: 'Phantom Ray', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide + Ground AoEs — Dodge Circles' },
        },
      },

      // ------------------------ Minotaur ------------------------
      {
        id: 'Fractal Slash',
        type: 'StartsUsing',
        netRegex: { id: 'F83', source: 'Minotaur', capture: false },
        response: Responses.awayFromFront(),
      },
      {
        id: 'Fractal Swipe',
        type: 'StartsUsing',
        netRegex: { id: 'F81', source: 'Minotaur', capture: false },
        response: Responses.awayFromFront(),
      },
      {
        id: 'Fractal Small Swing',
        type: 'StartsUsing',
        netRegex: { id: 'F82', source: 'Minotaur', capture: false },
        response: Responses.getOut(),
      },
      {
        id: 'Fractal Disorienting Groan',
        type: 'StartsUsing',
        netRegex: { id: 'F84', source: 'Minotaur', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback from Boss — Stand Close / Arm\'s Length' },
        },
      },
      {
        id: 'Fractal Zoom In',
        type: 'StartsUsing',
        netRegex: { id: 'F86', source: 'Minotaur', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Charging Players (Zoom In) — Move Aside' },
        },
      },
      {
        id: 'Fractal Big Swing',
        type: 'StartsUsing',
        netRegex: { id: 'F87', source: 'Minotaur', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '1111-Tonze Swing — Click Glowing Incubator Cage Now!' },
        },
      },
      {
        id: 'Fractal Feast',
        type: 'HeadMarker',
        netRegex: { id: '0036', target: 'Minotaur', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Cage Activated — Minotaur Distracted (Safe)' },
        },
      },

      // ---------------------- The Curator -----------------------
      {
        id: 'Fractal Aetherochemical Explosive',
        type: 'StartsUsing',
        netRegex: { id: 'F8B', source: 'The Curator', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bomb Debuff Incoming — Healer Ready to Esuna' },
        },
      },
      {
        id: 'Fractal Aetherochemical Bomb',
        type: 'GainsEffect',
        netRegex: { effectId: '2D3', capture: false },
        condition: (data) => data.CanCleanse(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Esuna / Cleanse Aetherochemical Bomb Now!' },
        },
      },
      {
        id: 'Fractal The Educator',
        type: 'StartsUsing',
        netRegex: { id: 'F8D', source: 'The Curator', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Off Glowing Floor Tiles (The Educator)' },
        },
      },
      {
        id: 'Fractal Aetherochemical Mine',
        type: 'StartsUsing',
        netRegex: { id: 'F8F', source: 'Repository Node', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Mines Spawned — Avoid Stepping on Glowing Mines' },
        },
      },
      {
        id: 'Fractal Alarums',
        type: 'AddedCombatant',
        netRegex: { name: 'Clockwork Alarum', capture: false },
        suppressSeconds: 5,
        response: Responses.killAdds(),
      },
    ],
  });
})();
