// Actionable strategy-augmented triggers for The Occult Crescent: North Horn & Forked Tower: Magic (ZoneId: 1346)
// Preserves upstream CE/Phantom Job tracking (strictly verified CE IDs & Effect IDs from occult_crescent_north_horn.ts)
// and adds instant encounter briefing callouts when entering Forked Tower: Magic bosses & North Horn CEs.

(() => {
  const ceIds = {
    manyMouthsToFeed: '39B',
    doubledTrouble: '398',
    quarriedAway: '397',
    forbiddenFolios: '39A',
    cursedResurgence: '3B9',
    imbalancedDiet: '3BF',
    webOfTerror: '3CA',
    aBeastUnleashed: '3C0',
    darkArtistry: '3A8',
    familiarTactics: '390',
    appallingBehavior: '3BA',
    tinyTerror: '3CC',
    lostOnTheWind: '3A9',
    aheadOfTheCompetition: '3BC',
    acceptNoImitators: '3CB',
    // Forked Tower: Magic & Extreme share CE IDs
    twoHeadedAevis: '389',
    lowerVestibule: '38D',
    swordDancer: '38A',
    centralMezzanine: '38E',
    necrophobia: '38B',
    upperVeil: '38F',
    theIndex: '38C',
  };

  const ceBriefings = {
    twoHeadedAevis: 'FTM Boss 1: Two-headed Aevis — Watch Dual Breath Cleaves & Split Stacks',
    lowerVestibule: 'FTM Lower Vestibule — Interrupt Casters & Dodge Traps',
    swordDancer: 'FTM Boss 2: Sword Dancer — Track Spinning Blade Lanes & Safe Wedges',
    centralMezzanine: 'FTM Central Mezzanine — Clear Adds & Avoid Patrol AoEs',
    necrophobia: 'FTM Boss 3: Necrophobia — Kill 4x Barriers First, Esuna Doom & Dodge Void Waves',
    upperVeil: 'FTM Upper Veil — Watch Floor Hazards & Stun/Interrupt',
    theIndex: 'FTM Final Boss: The Index — Read Page/Rune Tells & Respect Forced Positions',
    manyMouthsToFeed: 'CE: Many Mouths to Feed — Watch Frontal Chomp & Spreads',
    doubledTrouble: 'CE: Doubled Trouble — Watch Twin Boss Cleaves & Overlap',
    quarriedAway: 'CE: Quarried Away — Dodge Falling Boulders & Earth Shakers',
    forbiddenFolios: 'CE: Forbidden Folios — Dodge Book Lines & Page Flips',
    cursedResurgence: 'CE: Cursed Resurgence — Watch Gaze Attacks & Undead Adds',
    imbalancedDiet: 'CE: Imbalanced Diet — Watch Scale/Weight Safe Side',
    webOfTerror: 'CE: Web of Terror — Avoid Sticky Webs & Bait Lines',
    aBeastUnleashed: 'CE: A Beast Unleashed — Dodge Charges & Wide Cones',
    darkArtistry: 'CE: Dark Artistry — Watch Painted Floor Patterns',
    familiarTactics: 'CE: Familiar Tactics — Follow Tethered Familiar Safe Spots',
    appallingBehavior: 'CE: Appalling Behavior — Watch Knockbacks & Gaze',
    tinyTerror: 'CE: Tiny Terror — Dodge Fast Chasing AoEs',
    lostOnTheWind: 'CE: Lost on the Wind — Watch Wind Knockback Direction',
    aheadOfTheCompetition: 'CE: Ahead of the Competition — Stay Ahead of Sweeping Lanes',
    acceptNoImitators: 'CE: Accept No Imitators — Identify Real Boss vs Clones',
  };

  const phantomJobEffectIds = [
    '1092', '1106', '1107', '1108', '1109', '1110', '1111',
    '110A', '110B', '110C', '110D', '110E', '110F',
    '12C3', '12C4', '12C5',
    '14D0', '14D1', '14D2', '14D3', '14D4', '14D5', '14D6', '14D7',
  ];

  Options.Triggers.push({
    id: 'TheOccultCrescentNorthHorn',
    zoneId: ZoneId.TheOccultCrescentNorthHorn ?? 1346,
    overrideTimelineFile: true,
    timelineFile: 'occult_crescent_north_horn.txt',
    initData: () => ({}),
    resetWhenOutOfCombat: false,
    triggers: [
      {
        id: 'Occult Crescent North Horn Critical Encounter',
        type: 'ActorControl',
        netRegex: { command: '80000014' },
        durationSeconds: 9,
        infoText: (data, matches, output) => {
          if (matches.data0 === '00') {
            data.StopCombat();
            delete data.ce;
            return;
          }

          delete data.ce;
          const ceId = matches.data0.toUpperCase();
          for (const key in ceIds) {
            if (ceIds[key] === ceId) {
              data.ce = key;
              const briefing = ceBriefings[key];
              if (briefing)
                return output.briefing({ text: briefing });
              return;
            }
          }
        },
        outputStrings: {
          briefing: { en: '${text}' },
        },
      },
      {
        id: 'Occult Crescent North Horn Phantom Job Tracker',
        type: 'GainsEffect',
        netRegex: { effectId: [...phantomJobEffectIds], capture: true },
        condition: Conditions.targetIsYou(),
        run: (data, matches) => {
          data.phantomJob = matches.effectId;
          const jobData = matches.count?.padStart(4, '0');
          if (jobData === undefined)
            return;
          data.phantomJobLevel = parseInt(jobData.slice(2), 16);
        },
      },
    ],
  });
})();
