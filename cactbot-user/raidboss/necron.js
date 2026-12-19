// Actionable strategy-augmented triggers & timeline for The Ageless Necropolis (Necron Normal, ZoneId: 1295)
// Preserves all 11 existing triggers + adds Choking Grasp, Soul Reaping, Grand Cross Spread/Towers,
// Specter of Death, Relentless Reaping, and Crop Rotation.
// All ability/headmarker IDs verified from necron.txt.

(() => {
  Options.Triggers.push({
    id: 'TheAgelessNecropolis',
    zoneId: ZoneId.TheAgelessNecropolis ?? 1295,
    overrideTimelineFile: true,
    timelineFile: 'necron.txt',
    initData: () => ({}),
    triggers: [
      {
        id: 'Necron Fear of Death',
        type: 'StartsUsing',
        netRegex: { id: ['ADE9', 'ADFC'], source: 'Necron', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide + Watch Arm Puddles (Line AoEs Next)' },
        },
      },
      {
        id: 'Necron Choking Grasp',
        type: 'StartsUsing',
        netRegex: { id: 'ADEB', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Reaching Arm Line AoEs!' },
        },
      },
      {
        id: 'Necron Cold Grip',
        type: 'StartsUsing',
        // AE43 hits both sides; then ADEE hits West (x=94) after ADED or East (x=106) after ADEC.
        netRegex: { id: ['ADEC', 'ADED'], source: 'Necron' },
        durationSeconds: 7,
        alertText: (_data, matches, output) =>
          output.text({
            mid: output.middle(),
            side: output[matches.id === 'ADED' ? 'east' : 'west'](),
          }),
        outputStrings: {
          middle: Outputs.middle,
          east: Outputs.east,
          west: Outputs.west,
          text: { en: 'Start ${mid} => Dodge ${side} (Away from Glowing Arm!)' },
        },
      },
      {
        id: 'Necron Blue Shockwave',
        type: 'HeadMarker',
        netRegex: { id: '0267' },
        condition: (data, matches) => {
          if (data.me === data.party?.idToName_?.[matches.data0])
            return true;
          return data.role === 'tank';
        },
        alertText: (_data, _matches, output) => output.tankBuster(),
        outputStrings: {
          tankBuster: { en: 'Conal Tankbuster — Point to Corner Away from Party!' },
        },
      },
      {
        id: 'Necron Memento Mori',
        type: 'StartsUsing',
        netRegex: { id: 'ADF4', source: 'Necron', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Avoid Center Laser => Stand Between Perpendicular Hands!' },
        },
      },
      {
        id: 'Necron Soul Reaping',
        type: 'StartsUsing',
        netRegex: { id: 'ADEF', source: 'Necron', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Storing Shape (Donut=In / Circle=Out) for Aetherblight' },
        },
      },
      {
        id: 'Necron Soul Reaping Collect',
        type: 'HeadMarker',
        // 026D => ADF1/B07D (in), 026E => ADF2/B07E (out)
        netRegex: { id: ['026D', '026E'] },
        run: (data, matches) => {
          data.storedReaping = matches.id === '026D' ? 'in' : 'out';
        },
      },
      {
        id: 'Necron Aetherblight',
        type: 'StartsUsing',
        netRegex: { id: 'ADF0', source: 'Necron', capture: false },
        alertText: (data, _matches, output) => {
          const dir = data.storedReaping;
          data.storedReaping = undefined;
          if (dir === 'in')
            return output.in();
          if (dir === 'out')
            return output.out();
          return;
        },
        outputStrings: {
          in: { en: 'Get IN Under Boss (Stored Donut)' },
          out: { en: 'Get OUT Away from Boss (Stored Circle)' },
        },
      },
      {
        id: 'Necron Grand Cross',
        type: 'StartsUsing',
        netRegex: { id: 'ADF5', source: 'Necron', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide — Arena Shrinking + Watch Spinning Orbs!' },
        },
      },
      {
        id: 'Necron Grand Cross Spread',
        type: 'StartsUsing',
        netRegex: { id: 'ADF8', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out + Dodge Orb Line Beams!' },
        },
      },
      {
        id: 'Necron Grand Cross Towers',
        type: 'StartsUsing',
        netRegex: { id: 'ADF7', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Soak Towers + Dodge Orb Line Beams!' },
        },
      },
      {
        id: 'Necron Neutron Ring',
        type: 'StartsUsing',
        netRegex: { id: 'ADFA', source: 'Necron', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide (Arena Restoring) — Mitigate' },
        },
      },
      {
        id: 'Necron Darkness of Eternity',
        type: 'StartsUsing',
        netRegex: { id: 'ADFD', source: 'Necron', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Phase Raidwide — Mitigate & Heal!' },
        },
      },
      {
        id: 'Necron Specter of Death',
        type: 'StartsUsing',
        netRegex: { id: 'AE3D', source: 'Necron', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Specter Hands Spawning — Dodge Line Cleaves' },
        },
      },
      {
        id: 'Necron Relentless Reaping',
        type: 'StartsUsing',
        netRegex: { id: 'ADF3', source: 'Necron', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Memorize 4x Stored Shapes (Donut=In / Circle=Out)' },
        },
      },
      {
        id: 'Necron Crop Rotation',
        type: 'StartsUsing',
        netRegex: { id: 'AE41', source: 'Necron', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Note Starting Shape for 4x Seasons of Blight' },
        },
      },
      {
        id: 'Necron Mass Macabre',
        type: 'StartsUsing',
        netRegex: { id: 'AE04', source: 'Necron', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Soak Towers Together!' },
        },
      },
      {
        id: 'Necron Seasons of Blight',
        type: 'StartsUsing',
        netRegex: { id: 'B06E', source: 'Necron', capture: false },
        durationSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '4x In / Out Sequence — Follow Stored Shapes!' },
        },
      },
    ],
  });
})();
