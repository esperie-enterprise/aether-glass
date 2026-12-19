// Actionable strategy-augmented triggers & timeline for Malikah's Well (ZoneId: 836)
// Preserves all 8 existing triggers + adds Flail Smash, Earthshake, Wellbore, Geyser Eruption,
// Heretic's Fork, Breaking Wheel, Crystal Nail, Censure (Cross/Donut), and Rhapsodic Nail/Final sequences.
// All ability/headmarker IDs verified from upstream malikahs_well.ts and malikahs_well.txt.

(() => {
  Options.Triggers.push({
    id: 'MalikahsWell',
    zoneId: ZoneId.MalikahsWell ?? 836,
    overrideTimelineFile: true,
    timelineFile: 'malikahs_well.txt',
    initData: () => ({}),
    triggers: [
      // -------------------- Boss 1: Greater Armadillo ----------------------
      {
        id: 'Malikah Stone Flail',
        type: 'StartsUsing',
        netRegex: { id: '3CE5', source: 'Greater Armadillo' },
        response: Responses.tankBuster(),
      },
      {
        id: 'Malikah Head Toss Stack',
        type: 'HeadMarker',
        netRegex: { id: '003E' },
        response: Responses.stackMarkerOn(),
      },
      {
        id: 'Malikah Right Round',
        type: 'StartsUsing',
        netRegex: { id: '3CE7', source: 'Greater Armadillo', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get OUT Away From Boss (Point-Blank Cleave + Knockback!)' },
        },
      },
      {
        id: 'Malikah Flail Smash',
        type: 'StartsUsing',
        netRegex: { id: '3CE9', source: 'Greater Armadillo', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Center Proximity AoE — Run to Outer Edge!' },
        },
      },
      {
        id: 'Malikah Earthshake',
        type: 'StartsUsing',
        netRegex: { id: '3E39', source: 'Greater Armadillo', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Expanding Ring AoEs — Step Back Into Center After Flail Smash' },
        },
      },
      {
        id: 'Malikah Deep Draught',
        type: 'StartsUsing',
        netRegex: { id: '4188', source: 'Pack Armadillo' },
        condition: (data) => data.CanSilence(),
        response: Responses.interrupt('info'),
      },

      // -------------------- Boss 2: Amphibious Talos -----------------------
      {
        id: 'Malikah Efface',
        type: 'StartsUsing',
        netRegex: { id: '3CEB', source: 'Amphibious Talos' },
        response: Responses.tankBuster(),
      },
      {
        id: 'Malikah Wellbore',
        type: 'StartsUsing',
        netRegex: { id: '3CED', source: 'Amphibious Talos', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get OUT to Outer Ring (Center Point-Blank AoE!)' },
        },
      },
      {
        id: 'Malikah Geyser Eruption',
        type: 'StartsUsing',
        netRegex: { id: '3CEE', source: 'Amphibious Talos', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Water Geysers Spawning — Dodge Circles & Line Up for Knockback' },
        },
      },
      {
        id: 'Malikah High Pressure',
        type: 'StartsUsing',
        netRegex: { id: '3CEC', source: 'Amphibious Talos', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback — Aim Between Water Geysers or Use Arm\'s Length / Surecast!' },
        },
      },
      {
        id: 'Malikah Swift Spill',
        type: 'StartsUsing',
        netRegex: { id: '3CEF', source: 'Amphibious Talos', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Rotating Water Beam — Get Behind Boss & Follow Rotation!' },
        },
      },

      // ------------------------- Boss 3: Storge ----------------------------
      {
        id: 'Malikah Intestinal Crank',
        type: 'StartsUsing',
        netRegex: { id: '3CF1', source: 'Storge', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Intestinal Crank) — Mitigate & Heal' },
        },
      },
      {
        id: 'Malikah Heretic\'s Fork',
        type: 'StartsUsing',
        netRegex: { id: '3CF2', source: 'Storge', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Cross Laser AoE — Move to Diagonals (Intercardinals!)' },
        },
      },
      {
        id: 'Malikah Breaking Wheel',
        type: 'StartsUsing',
        netRegex: { id: '3CF5', source: 'Storge', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Donut AoE — Get IN Under Boss!' },
        },
      },
      {
        id: 'Malikah Crystal Nail',
        type: 'StartsUsing',
        netRegex: { id: '3CF6', source: 'Storge', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '4 Nails Dropping — Dodge Circles & Watch Next Pattern' },
        },
      },
      {
        id: 'Malikah Censure Cross',
        type: 'StartsUsing',
        netRegex: { id: '3CF8', source: 'Storge', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Nails Copying Cross — Dodge Diagonally Around Glowing Nails!' },
        },
      },
      {
        id: 'Malikah Censure Donut',
        type: 'StartsUsing',
        netRegex: { id: '3E37', source: 'Storge', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Nails Copying Donut — Move Inside Each Glowing Nail in Order!' },
        },
      },
      {
        id: 'Malikah Nail Heretic\'s Fork',
        type: 'StartsUsing',
        netRegex: { id: '3CF9', source: 'Rhapsodic Nail', capture: false },
        suppressSeconds: 3,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Nail Cross Firing — Stand Diagonal!' },
        },
      },
      {
        id: 'Malikah Nail Breaking Wheel',
        type: 'StartsUsing',
        netRegex: { id: '3CFA', source: 'Rhapsodic Nail', capture: false },
        suppressSeconds: 3,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Nail Donut Firing — Get Inside Glowing Nail!' },
        },
      },
      {
        id: 'Malikah Final Heretic\'s Fork',
        type: 'StartsUsing',
        netRegex: { id: '3E0E', source: 'Storge', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Cross Firing — Stand Diagonal From Boss!' },
        },
      },
      {
        id: 'Malikah Final Breaking Wheel',
        type: 'StartsUsing',
        netRegex: { id: '3E0F', source: 'Storge', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Donut Firing — Get IN Under Boss!' },
        },
      },
    ],
  });
})();
