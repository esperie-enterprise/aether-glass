// Actionable strategy-augmented triggers & timeline for Ala Mhigo (ZoneId: 1146)
// Preserves all 8 upstream triggers + 1 timelineTrigger and adds missing callouts for Scorpion, Aulus, and Zenos.
// All ability and tether IDs verified from upstream ala_mhigo.ts & ala_mhigo.txt.

(() => {
  Options.Triggers.push({
    id: 'AlaMhigo',
    zoneId: ZoneId.AlaMhigo ?? 1146,
    overrideTimelineFile: true,
    timelineFile: 'ala_mhigo.txt',
    initData: () => ({}),
    timelineTriggers: [
      {
        id: 'Ala Mhigo Umoving Troika',
        regex: /Unmoving Troika/,
        beforeSeconds: 5,
        alertText: (data, _matches, output) => {
          if (data.role === 'tank')
            return output.tankCleave();
          return output.avoidFront();
        },
        outputStrings: {
          tankCleave: { en: 'Tank Cleave (Unmoving Troika) — Mitigate & Face Away' },
          avoidFront: { en: 'Tank Cleave Incoming — Stay Out of Front!' },
        },
      },
    ],
    triggers: [
      // --------------------- Magitek Scorpion ----------------------
      {
        id: 'Ala Mhigo Electromagnetic Field',
        type: 'StartsUsing',
        netRegex: { id: '204D', source: 'Magitek Scorpion', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Electromagnetic Field) — Mitigate' },
        },
      },
      {
        id: 'Ala Mhigo Target Search',
        type: 'StartsUsing',
        netRegex: { id: '2046', source: 'Magitek Scorpion', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Target Search — Bait Moving Fire Puddle to Arena Edge!' },
        },
      },
      {
        id: 'Ala Mhigo Lock On',
        type: 'Ability',
        netRegex: { id: '2047', source: 'Magitek Scorpion', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Fire Puddle Locked — Step Out Immediately!' },
        },
      },
      {
        id: 'Ala Mhigo Tail Laser',
        type: 'StartsUsing',
        netRegex: { id: '2048', source: 'Magitek Scorpion', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Go to Boss Flanks/Sides (Front & Back Tail Laser!)' },
        },
      },

      // ---------------------- Aulus Mal Asina ----------------------
      {
        id: 'Ala Mhigo Mana Burst',
        type: 'StartsUsing',
        netRegex: { id: '204F', source: 'Aulus Mal Asina', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Mana Burst) — Mitigate' },
        },
      },
      {
        id: 'Ala Mhigo Order to Charge',
        type: 'StartsUsing',
        netRegex: { id: '2057', source: 'Aulus Mal Asina', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Magitek Bits Moving — Watch Bit Safe Spots' },
        },
      },
      {
        id: 'Ala Mhigo Order to Fire',
        type: 'StartsUsing',
        netRegex: { id: '2058', source: 'Aulus Mal Asina', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bits Firing — Dodge Circles & Step Inside Donuts!' },
        },
      },
      {
        id: 'Ala Mhigo Aetherochemical Grenado',
        type: 'StartsUsing',
        netRegex: { id: '205A', source: 'Prototype Bit', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Bit Circle AoEs' },
        },
      },
      {
        id: 'Ala Mhigo Integrated Aetheromodulator',
        type: 'StartsUsing',
        netRegex: { id: '205B', source: 'Prototype Bit', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Step Inside Bit Donut Safe Zone' },
        },
      },
      {
        id: 'Ala Mhigo Magitek Disruptor',
        type: 'StartsUsing',
        netRegex: { id: '2050', source: 'Aulus Mal Asina', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Out-of-Body Phase — Run Along Tether Back to Your Body!' },
        },
      },
      {
        id: 'Ala Mhigo Mindjack',
        type: 'StartsUsing',
        netRegex: { id: '204E', source: 'Aulus Mal Asina', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Follow Tether to Your Body & Dodge Bit Lasers!' },
        },
      },
      {
        id: 'Ala Mhigo Demimagicks',
        type: 'StartsUsing',
        netRegex: { id: '205D', source: 'Aulus Mal Asina', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out — Do Not Overlap Circles!' },
        },
      },

      // ---------------------- Zenos Yae Galvus ---------------------
      {
        id: 'Ala Mhigo Storm',
        type: 'StartsUsing',
        netRegex: { id: ['2066', '2587'], source: 'Zenos Yae Galvus', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Art of the Storm — Get Out of Blue Circle Around Boss!' },
        },
      },
      {
        id: 'Ala Mhigo Swell',
        type: 'StartsUsing',
        netRegex: { id: ['2065', '2586'], source: 'Zenos Yae Galvus', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback (Swell) — Stand Close to Boss or Arm\'s Length / Surecast!' },
        },
      },
      {
        id: 'Ala Mhigo Sword',
        type: 'StartsUsing',
        netRegex: { id: ['2068', '2588'], source: 'Zenos Yae Galvus', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Art of the Sword — Spread Around Boss (Protean Cones)!' },
        },
      },
      {
        id: 'Ala Mhigo Lightless Spark',
        type: 'Tether',
        netRegex: { id: '0029', source: 'Zenos Yae Galvus' },
        condition: Conditions.targetIsYou(),
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tether Cone on YOU — Aim Out Away from Party!' },
        },
      },
      {
        id: 'Ala Mhigo Vein Splitter',
        type: 'StartsUsing',
        netRegex: { id: ['24B6', '206C'], source: 'Zenos Yae Galvus', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Out of Vein Splitter AoE Around Boss/Clone!' },
        },
      },
      {
        id: 'Ala Mhigo Concentrativity',
        type: 'StartsUsing',
        netRegex: { id: '206D', source: 'Zenos Yae Galvus', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide (Concentrativity) — Mitigate' },
        },
      },
      {
        id: 'Ala Mhigo Sword Adds Phase',
        type: 'Ability',
        netRegex: { id: '206E', source: 'Zenos Yae Galvus', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Burn All 3 Swords Quickly — Dodge Storm / Swell / Sword!' },
        },
      },
      {
        id: 'Ala Mhigo Storm Swell Sword',
        type: 'StartsUsing',
        netRegex: { id: ['206F', '2070'], source: 'Zenos Yae Galvus', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Transition Raidwide (Storm, Swell, Sword) — Mitigate!' },
        },
      },
    ],
  });
})();
