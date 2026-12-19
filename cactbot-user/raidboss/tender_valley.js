// User triggers and timeline for Tender Valley (ZoneId: 1203)
// Auto-loaded by cactbot from cactbot_user/raidboss/

Options.Triggers.push({
  id: 'TenderValley',
  zoneId: ZoneId.TenderValley ?? 1203,
  overrideTimelineFile: true,
  timelineFile: 'tender_valley.txt',
  triggers: [
    // -------------------------- Barreltender --------------------------
    {
      id: 'Tender Valley Barreltender Barbed Bellow',
      type: 'StartsUsing',
      netRegex: { id: '9210', source: 'Barreltender', capture: false },
      response: Responses.aoe(),
    },
    {
      id: 'Tender Valley Barreltender Heavyweight Needles',
      type: 'StartsUsing',
      netRegex: { id: '9208', source: 'Barreltender', capture: false },
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: {
        text: {
          en: 'Stand in wide cone',
        },
      },
    },
    {
      id: 'Tender Valley Barreltender Barrel Breaker',
      type: 'StartsUsing',
      netRegex: { id: '920E', source: 'Barreltender', capture: false },
      response: Responses.knockback(),
    },
    {
      id: 'Tender Valley Barreltender Succulent Stomp',
      type: 'StartsUsing',
      netRegex: { id: '920F', source: 'Barreltender' },
      response: Responses.stackMarkerOn(),
    },
    {
      id: 'Tender Valley Barreltender Prickly Right',
      type: 'StartsUsing',
      netRegex: { id: '98F2', source: 'Barreltender', capture: false },
      response: Responses.goLeft(),
    },
    {
      id: 'Tender Valley Barreltender Prickly Left',
      type: 'StartsUsing',
      netRegex: { id: '98F3', source: 'Barreltender', capture: false },
      response: Responses.goRight(),
    },
    {
      id: 'Tender Valley Barreltender Tender Fury',
      type: 'StartsUsing',
      netRegex: { id: '994A', source: 'Barreltender' },
      response: Responses.tankBuster(),
    },
    {
      id: 'Tender Valley Barreltender Tender Drop',
      type: 'StartsUsing',
      netRegex: { id: '920B', source: 'Barreltender', capture: false },
      durationSeconds: 6,
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: {
        text: {
          en: 'Cacti Dropping — Stand Near Small Cacti (Away from Flowers)',
        },
      },
    },
    {
      id: 'Tender Valley Barreltender Needle Storm',
      type: 'StartsUsing',
      netRegex: { id: ['920C', '920D'], source: 'Barreltender', capture: false },
      suppressSeconds: 5,
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: {
        text: {
          en: 'Dodge Cactus Explosions (Away from Flowering Cacti)',
        },
      },
    },

    // --------------------------- Anthracite ---------------------------
    {
      id: 'Tender Valley Anthracite Carbonaceous Combustion',
      type: 'StartsUsing',
      netRegex: { id: '8ECC', source: 'Anthracite', capture: false },
      response: Responses.aoe(),
    },
    {
      id: 'Tender Valley Anthracite Anthrabomb Spread',
      type: 'StartsUsing',
      netRegex: { id: '8EC9', source: 'Anthracite' },
      condition: Conditions.targetIsYou(),
      response: Responses.spread(),
    },
    {
      id: 'Tender Valley Anthracite Burning Coals',
      type: 'StartsUsing',
      netRegex: { id: '8ECB', source: 'Anthracite' },
      response: Responses.stackMarkerOn(),
    },
    {
      id: 'Tender Valley Anthracite Chimney Smack',
      type: 'StartsUsing',
      netRegex: { id: '9644', source: 'Anthracite' },
      response: Responses.tankBuster(),
    },
    {
      id: 'Tender Valley Anthracite Anthrabomb Toss',
      type: 'StartsUsing',
      netRegex: { id: '8EBE', source: 'Anthracite', capture: false },
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: {
        text: {
          en: 'Watch Bombs — Avoid Ground Circles & Shape-Matched Pipe Lines',
        },
      },
    },
    {
      id: 'Tender Valley Anthracite Hot Blast',
      type: 'StartsUsing',
      netRegex: { id: ['8EC1', '8EC7'], source: 'Anthracite', capture: false },
      suppressSeconds: 4,
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: {
        text: {
          en: 'Dodge Pipe Line Blasts & Bomb Circles',
        },
      },
    },
    {
      id: 'Tender Valley Anthracite Carniflagration',
      type: 'StartsUsing',
      netRegex: { id: '8EC3', source: 'Anthracite', capture: false },
      durationSeconds: 8,
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: {
        text: {
          en: '3x Bomb & Pipe Waves — Dodge Safe Lanes, Spread After',
        },
      },
    },

    // ------------------- Greatest Serpent of Tural --------------------
    {
      id: 'Tender Valley Serpent Dubious Tulidisaster',
      type: 'StartsUsing',
      netRegex: { id: '8F8C', source: 'Greatest Serpent of Tural', capture: false },
      response: Responses.aoe(),
    },
    {
      id: 'Tender Valley Serpent Screes of Fury',
      type: 'HeadMarker',
      netRegex: { id: '0155' },
      response: Responses.tankBuster(),
    },
    {
      id: 'Tender Valley Serpent Greatest Labyrinth',
      type: 'StartsUsing',
      netRegex: { id: '8F89', source: 'Greatest Serpent of Tural', capture: false },
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: {
        text: {
          en: 'Slide to blue circle',
        },
      },
    },
    {
      id: 'Tender Valley Serpent Mighty Blorp',
      type: 'HeadMarker',
      netRegex: { id: ['003E', '021E', '021F'] },
      response: Responses.stackMarkerOn(),
    },
    {
      id: 'Tender Valley Serpent Greatest Flood',
      type: 'StartsUsing',
      netRegex: { id: '8F86', source: 'Greatest Serpent of Tural', capture: false },
      response: Responses.knockback(),
    },
    {
      id: 'Tender Valley Serpent Great Torrent Spread',
      type: 'HeadMarker',
      netRegex: { id: '008B' },
      condition: Conditions.targetIsYou(),
      response: Responses.spread(),
    },
    {
      id: 'Tender Valley Serpent Bouncy Council',
      type: 'StartsUsing',
      netRegex: { id: '8F8A', source: 'Greatest Serpent of Tural', capture: false },
      durationSeconds: 6,
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: {
        text: {
          en: 'Lesser Serpents Spawning — Watch Line Arrows & Circles',
        },
      },
    },
    {
      id: 'Tender Valley Serpent Exalted Wobble',
      type: 'StartsUsing',
      netRegex: { id: '8F8D', source: 'Lesser Serpent of Tural', capture: false },
      suppressSeconds: 5,
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: {
        text: {
          en: 'Dodge Lesser Serpent Circle AoEs',
        },
      },
    },
    {
      id: 'Tender Valley Serpent Misplaced Mystery',
      type: 'StartsUsing',
      netRegex: { id: '8F8E', source: 'Lesser Serpent of Tural', capture: false },
      suppressSeconds: 5,
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: {
        text: {
          en: 'Dodge Lesser Serpent Line AoEs',
        },
      },
    },
    {
      id: 'Tender Valley Serpent Moist Summoning',
      type: 'StartsUsing',
      netRegex: { id: '8F87', source: 'Greatest Serpent of Tural', capture: false },
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: {
        text: {
          en: 'Great Serpent Spawning — Prepare for 3x Stack',
        },
      },
    },
    {
      id: 'Tender Valley Serpent Great Torrent Puddles',
      type: 'StartsUsing',
      netRegex: { id: '8F85', source: 'Greatest Serpent of Tural', capture: false },
      durationSeconds: 6,
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: {
        text: {
          en: 'Dodge Moving Water Puddles — Prepare to Spread',
        },
      },
    },
  ],
});
