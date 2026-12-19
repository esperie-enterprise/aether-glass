// User triggers and timeline for The Clyteum (ZoneId: 1345)
// Auto-loaded by cactbot from cactbot_user/raidboss/

(() => {
  const scorpionCenterX = -615;
  const scorpionCenterY = 575;

  Options.Triggers.push({
    id: 'TheClyteum',
    zoneId: ZoneId.TheClyteum ?? 1345,
    overrideTimelineFile: true,
    timelineFile: 'the_clyteum.txt',
    triggers: [
      // ----------------------- Eye of the Scorpion -----------------------
      {
        id: 'Clyteum Eye of the Scorpion Eyes on Me',
        type: 'StartsUsing',
        netRegex: { id: 'BF00', source: 'Eye of the Scorpion', capture: false },
        response: Responses.aoe(),
      },
      {
        id: 'Clyteum Eye of the Scorpion Petrifying Beam',
        type: 'StartsUsing',
        // C3FF (C401) shifts beam toward boss's right -> boss's left is safe.
        // C400 (C402) shifts beam toward boss's left -> boss's right is safe.
        netRegex: { id: ['C3FF', 'C400'], source: 'Eye of the Scorpion' },
        alertText: (_data, matches, output) => {
          const dx = parseFloat(matches.x) - scorpionCenterX;
          const dy = parseFloat(matches.y) - scorpionCenterY;
          const isBossLeftSafe = matches.id === 'C3FF';

          if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10) {
            if (dy < 0) {
              // Boss at North, facing South
              return isBossLeftSafe ? output.dirNE() : output.dirNW();
            }
            // Boss at South, facing North
            return isBossLeftSafe ? output.dirSW() : output.dirSE();
          }
          if (Math.abs(dx) > 10) {
            if (dx < 0) {
              // Boss at West, facing East
              return isBossLeftSafe ? output.dirNW() : output.dirSW();
            }
            // Boss at East, facing West
            return isBossLeftSafe ? output.dirSE() : output.dirNE();
          }
          return isBossLeftSafe ? output.bossLeft() : output.bossRight();
        },
        outputStrings: {
          dirNE: Outputs.dirNE,
          dirNW: Outputs.dirNW,
          dirSE: Outputs.dirSE,
          dirSW: Outputs.dirSW,
          bossLeft: {
            en: 'Boss Left',
          },
          bossRight: {
            en: 'Boss Right',
          },
        },
      },
      {
        id: 'Clyteum Eye of the Scorpion Motion Scanner',
        type: 'StartsUsing',
        netRegex: { id: 'BEFD', source: 'Eye of the Scorpion', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Avoid Scanner / Stop Moving',
          },
        },
      },
      {
        id: 'Clyteum Eye of the Scorpion Motion Tracker',
        type: 'GainsEffect',
        netRegex: { effectId: '1447' },
        condition: Conditions.targetIsYou(),
        response: Responses.stopEverything(),
      },
      {
        id: 'Clyteum Eye of the Scorpion Penetrator Missile',
        type: 'StartsUsing',
        netRegex: { id: 'BF05', source: 'Eye of the Scorpion' },
        response: Responses.stackMarkerOn(),
      },
      {
        id: 'Clyteum Eye of the Scorpion Anti-personnel Missile',
        type: 'StartsUsing',
        netRegex: { id: 'BF03', source: 'Eye of the Scorpion' },
        condition: Conditions.targetIsYou(),
        response: Responses.spread(),
      },

      // ------------------------------ Chort ------------------------------
      {
        id: 'Clyteum Chort Ripples of Gloom',
        type: 'StartsUsing',
        netRegex: { id: 'BEF4', source: 'Chort', capture: false },
        response: Responses.aoe(),
      },
      {
        id: 'Clyteum Chort Mortifying Flesh',
        type: 'StartsUsing',
        netRegex: { id: ['BEE5', 'BEE6'], source: 'Chort', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Avoid Rolling Charges',
          },
        },
      },
      {
        id: 'Clyteum Chort Basic Vomit',
        type: 'StartsUsing',
        netRegex: { id: 'C4B9', source: 'Chort', capture: false },
        response: Responses.awayFromFront(),
      },
      {
        id: 'Clyteum Chort Bodyweight Exorcism Multi-Stack',
        type: 'StartsUsing',
        netRegex: { id: 'BEEF', source: 'Chort', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Stack x4 (Follow Jumps)',
          },
        },
      },
      {
        id: 'Clyteum Chort Evil Emission',
        type: 'StartsUsing',
        netRegex: { id: 'C4F1', source: 'Chort', capture: false },
        response: Responses.spread(),
      },
      {
        id: 'Clyteum Chort Profane Pressure',
        type: 'StartsUsing',
        netRegex: { id: 'BEF7', source: 'Chort' },
        response: Responses.stackMarkerOn(),
      },

      // ----------------------------- Malphas -----------------------------
      {
        id: 'Clyteum Malphas Rubbish Disposal',
        type: 'StartsUsing',
        netRegex: { id: 'BF18', source: 'Malphas', capture: false },
        response: Responses.aoe(),
      },
      {
        id: 'Clyteum Malphas Void Dark',
        type: 'StartsUsing',
        netRegex: { id: 'C489', source: 'Malphas', capture: false },
        response: Responses.awayFromFront(),
      },
      {
        id: 'Clyteum Malphas Gluttonous Wire',
        type: 'StartsUsing',
        netRegex: { id: 'BF22', source: 'Malphas' },
        response: Responses.stackMarkerOn(),
      },
      {
        id: 'Clyteum Malphas String Up',
        type: 'StartsUsing',
        netRegex: { id: 'BF23', source: 'Malphas', capture: false },
        response: Responses.moveAround('alert'),
      },
      {
        id: 'Clyteum Malphas Shadow Play',
        type: 'StartsUsing',
        netRegex: { id: 'C48A', source: 'Malphas' },
        response: Responses.tankBuster(),
      },
      {
        id: 'Clyteum Malphas Wrathful Wire',
        type: 'StartsUsing',
        netRegex: { id: 'BF20', source: 'Malphas' },
        condition: Conditions.targetIsYou(),
        response: Responses.spread(),
      },
    ],
  });
})();
