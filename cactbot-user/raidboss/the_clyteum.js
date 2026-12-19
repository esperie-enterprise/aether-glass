// Actionable strategy-augmented triggers & timeline for The Clyteum (ZoneId: 1345)
// All ability/effect IDs verified from upstream cactbot the_clyteum.ts / the_clyteum.txt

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
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Raidwide (Arena Walls Shrink)',
          },
        },
      },
      {
        id: 'Clyteum Eye of the Scorpion Petrifying Beam',
        type: 'StartsUsing',
        // C3FF (C401) shifts beam toward boss's right -> boss's left is safe.
        // C400 (C402) shifts beam toward boss's left -> boss's right is safe.
        netRegex: { id: ['C3FF', 'C400'], source: 'Eye of the Scorpion' },
        durationSeconds: 6,
        alertText: (_data, matches, output) => {
          const dx = parseFloat(matches.x) - scorpionCenterX;
          const dy = parseFloat(matches.y) - scorpionCenterY;
          const isBossLeftSafe = matches.id === 'C3FF';

          if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10) {
            if (dy < 0)
              return isBossLeftSafe ? output.goCorner({ dir: output.dirNE() }) : output.goCorner({ dir: output.dirNW() });
            return isBossLeftSafe ? output.goCorner({ dir: output.dirSW() }) : output.goCorner({ dir: output.dirSE() });
          }
          if (Math.abs(dx) > 10) {
            if (dx < 0)
              return isBossLeftSafe ? output.goCorner({ dir: output.dirNW() }) : output.goCorner({ dir: output.dirSW() });
            return isBossLeftSafe ? output.goCorner({ dir: output.dirSE() }) : output.goCorner({ dir: output.dirNE() });
          }
          return isBossLeftSafe ? output.bossLeft() : output.bossRight();
        },
        outputStrings: {
          dirNE: Outputs.dirNE,
          dirNW: Outputs.dirNW,
          dirSE: Outputs.dirSE,
          dirSW: Outputs.dirSW,
          goCorner: {
            en: 'Safe Corner: ${dir} (Avoid Beam)',
          },
          bossLeft: {
            en: 'Boss Left Safe (Avoid Beam)',
          },
          bossRight: {
            en: 'Boss Right Safe (Avoid Beam)',
          },
        },
      },
      {
        id: 'Clyteum Eye of the Scorpion Motion Scanner',
        type: 'StartsUsing',
        netRegex: { id: 'BEFD', source: 'Eye of the Scorpion', capture: false },
        durationSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Pink Scanner Sweeping — Dodge or Freeze Inside',
          },
        },
      },
      {
        id: 'Clyteum Eye of the Scorpion Motion Tracker',
        type: 'GainsEffect',
        netRegex: { effectId: '1447' },
        condition: Conditions.targetIsYou(),
        suppressSeconds: 3,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'STOP MOVING & ACTING (Motion Tracker)',
          },
        },
      },
      {
        id: 'Clyteum Eye of the Scorpion Ballistic Missile',
        type: 'StartsUsing',
        netRegex: { id: 'BF01', source: 'Eye of the Scorpion', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Ground Missile Circles',
          },
        },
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
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Spread (Missile AoE on YOU)',
          },
        },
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
        netRegex: { id: ['BEE5', 'BEE6'], source: 'Chort' },
        durationSeconds: 6,
        alertText: (_data, matches, output) =>
          matches.id === 'BEE6' ? output.twoRolls() : output.oneRoll(),
        outputStrings: {
          oneRoll: {
            en: 'Boss Rolling (1x) — Step Out of Line Dash',
          },
          twoRolls: {
            en: 'Boss Rolling (2x) — Dodge Both Edge Dashes',
          },
        },
      },
      {
        id: 'Clyteum Chort Bodyweight Exorcism Center Slam',
        type: 'StartsUsing',
        netRegex: { id: 'BEEE', source: 'Chort', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Get Out of Center (Slam AoE)',
          },
        },
      },
      {
        id: 'Clyteum Chort Basic Vomit',
        type: 'StartsUsing',
        netRegex: { id: 'C4B9', source: 'Chort', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Get Behind Boss (Frontal Cone)',
          },
        },
      },
      {
        id: 'Clyteum Chort Bodyweight Exorcism Multi-Stack',
        type: 'StartsUsing',
        netRegex: { id: 'BEEF', source: 'Chort', capture: false },
        durationSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Stack x4 — Follow Boss Jumps Together',
          },
        },
      },
      {
        id: 'Clyteum Chort Evil Emission',
        type: 'StartsUsing',
        netRegex: { id: 'C4F1', source: 'Chort', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Spread Out (Evil Emission)',
          },
        },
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
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Raidwide (Stay Inside Arena)',
          },
        },
      },
      {
        id: 'Clyteum Malphas Scrap Meddle',
        type: 'StartsUsing',
        netRegex: { id: 'BF19', source: 'Malphas', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Puppets Repositioning — Watch Gargoyles & Byblos',
          },
        },
      },
      {
        id: 'Clyteum Malphas Puppet Strings',
        type: 'StartsUsing',
        netRegex: { id: 'BF1A', source: 'Malphas', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Puppet Activating — Watch Tethered Type',
          },
        },
      },
      {
        id: 'Clyteum Malphas Puppet Pair',
        type: 'StartsUsing',
        netRegex: { id: 'BF1B', source: 'Malphas', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Both Puppets — Dodge Large Cones + Small Circles',
          },
        },
      },
      {
        id: 'Clyteum Malphas Puppet Mastery',
        type: 'StartsUsing',
        netRegex: { id: 'BF1D', source: 'Malphas', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Puppets Rotating — Dodge New Cone + Circle Safe Spot',
          },
        },
      },
      {
        id: 'Clyteum Malphas Cast-off Halo',
        type: 'StartsUsing',
        netRegex: { id: ['BF26', 'BF2B'], capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Away from Small Gargoyle Puppets (Circles)',
          },
        },
      },
      {
        id: 'Clyteum Malphas Metallic Miasma',
        type: 'StartsUsing',
        netRegex: { id: ['BF28', 'BF2E'], capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Avoid Large Byblos Cones',
          },
        },
      },
      {
        id: 'Clyteum Malphas Void Dark',
        type: 'StartsUsing',
        netRegex: { id: 'C489', source: 'Malphas', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Get Behind / Flank (180° Front Cleave)',
          },
        },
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
        durationSeconds: 6,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'KEEP MOVING Until Countdown Ends!',
          },
        },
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
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Spread Out (Wire AoE on YOU)',
          },
        },
      },
    ],
  });
})();
