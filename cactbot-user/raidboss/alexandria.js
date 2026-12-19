// Actionable gap-fill overlay for Alexandria (ZoneId: 1199)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'Alexandria',
    zoneId: ZoneId.Alexandria ?? 1199,
    mergeWithUpstream: true,
    triggers: [
      // -------------------------- Amalgam --------------------------
      {
        id: 'Alexandria Amalgam Voltburst',
        type: 'StartsUsing',
        netRegex: { id: '8DF0', source: 'Amalgam', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge 3x Baited Ground Circles',
          },
        },
      },

      // ------------------------ Eliminator -------------------------
      {
        id: 'Alexandria Eliminator Subroutine Claw',
        type: 'StartsUsing',
        netRegex: { id: '8FA4', source: 'Eliminator', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Claw Spawning — Watch Hand Laser + Side Cleave',
          },
        },
      },
      {
        id: 'Alexandria Eliminator Subroutine Elimbit',
        type: 'StartsUsing',
        netRegex: { id: '8FA7', source: 'Eliminator', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Elimbit Spawning — Watch Donut + Side Cleave',
          },
        },
      },
      {
        id: 'Alexandria Eliminator Subroutine Adds Or Combo',
        type: 'StartsUsing',
        netRegex: { id: '8FAD', source: 'Eliminator', capture: false },
        durationSeconds: 6,
        alertText: (data, _matches, output) => {
          if (!data.alexandriaSeenAddPhase)
            return output.killAdds();
          return output.combo();
        },
        run: (data) => {
          data.alexandriaSeenAddPhase = true;
        },
        outputStrings: {
          killAdds: {
            en: 'Kill All Lightning Generators Fast (Avoid Lasers)',
          },
          combo: {
            en: 'Claw + Elimbit Combo Spawning — Find Safe Spot',
          },
        },
      },
    ],
  });
})();
