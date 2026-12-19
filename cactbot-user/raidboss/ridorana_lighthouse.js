// Race-free Construct 7 Math solver overlay for The Ridorana Lighthouse (ZoneId: 776)
// Uses mergeWithUpstream: true so ALL upstream Ridorana Lighthouse triggers & timeline are preserved,
// while fixing Construct 7's Subtract / Divide / Indivisible math hints against the 1ms HP-update race
// and tracking active HP Boost pads (+1/+2/+3/+4 -> effectIds 616/617/618/619).

(() => {
  const ridoranaBoostMap = {
    '616': 1,
    '617': 2,
    '618': 3,
    '619': 4,
  };

  const ridoranaResolveBaseHp = (data) => {
    const boost = data.mathHpBoost || 0;
    if (data.maxHP > 0 && data.maxHP <= 13) {
      const b = data.maxHP - boost;
      if (b >= 1 && b <= 9) {
        data.mathBaseValue = b;
        return b;
      }
    }
    if (data.currentHP > 0 && data.currentHP <= 13) {
      const b = data.currentHP - boost;
      if (b >= 1 && b <= 9) {
        data.mathBaseValue = b;
        return b;
      }
    }
    if (data.mathBaseValue >= 1 && data.mathBaseValue <= 9)
      return data.mathBaseValue;
    return undefined;
  };

  const ridoranaFormatMath = (base, correctMath, output) => {
    if (base === undefined || base < 1 || base > 9)
      return output.fallback();
    const pad = correctMath[base];
    const total = base + pad;
    if (pad === 0)
      return output.stayOut({ hp: base });
    if (pad === 1)
      return output.standIn1({ hp: base, total: total });
    if (pad === 2)
      return output.standIn2({ hp: base, total: total });
    if (pad === 3)
      return output.standIn3({ hp: base, total: total });
    if (pad === 4)
      return output.standIn4({ hp: base, total: total });
    return output.fallback();
  };

  const ridoranaMathOutputs = (ruleLabel) => ({
    stayOut: { en: 'Stay Out (HP ${hp} OK)' },
    standIn1: { en: 'Stand in 1 (HP ${hp} -> ${total})' },
    standIn2: { en: 'Stand in 2 (HP ${hp} -> ${total})' },
    standIn3: { en: 'Stand in 3 (HP ${hp} -> ${total})' },
    standIn4: { en: 'Stand in 4 (HP ${hp} -> ${total})' },
    fallback: { en: ruleLabel },
  });

  Options.Triggers.push({
    id: 'TheRidoranaLighthouse',
    zoneId: ZoneId.TheRidoranaLighthouse ?? 776,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'Ridorana Construct Math Setup',
        type: 'StartsUsing',
        netRegex: { id: '2C6C', source: 'Construct 7', capture: false },
        run: (data) => {
          data.mathBaseValue = 0;
          data.mathHpBoost = 0;
        },
      },
      {
        id: 'Ridorana Construct Math HP Boost Gain',
        type: 'GainsEffect',
        netRegex: { effectId: ['616', '617', '618', '619'] },
        condition: Conditions.targetIsYou(),
        run: (data, matches) => {
          const eid = String(matches.effectId || '').toUpperCase();
          data.mathHpBoost = ridoranaBoostMap[eid] || 0;
        },
      },
      {
        id: 'Ridorana Construct Math HP Boost Lose',
        type: 'LosesEffect',
        netRegex: { effectId: ['616', '617', '618', '619'] },
        condition: Conditions.targetIsYou(),
        run: (data) => {
          data.mathHpBoost = 0;
        },
      },
      {
        id: 'Ridorana Construct Math HP Penalty Lose',
        type: 'LosesEffect',
        netRegex: { effectId: '615' },
        condition: Conditions.targetIsYou(),
        run: (data) => {
          data.mathBaseValue = 0;
          data.mathHpBoost = 0;
        },
      },
      {
        id: 'Ridorana Construct Divide By Five',
        type: 'StartsUsing',
        netRegex: { id: '2CCD', source: 'Construct 7', capture: false },
        alertText: (data, _matches, output) => {
          const correctMath = [-1, 4, 3, 2, 1, 0, 4, 3, 2, 1];
          return ridoranaFormatMath(ridoranaResolveBaseHp(data), correctMath, output);
        },
        outputStrings: ridoranaMathOutputs('Multiple of 5 — Check HP!'),
      },
      {
        id: 'Ridorana Construct Divide By Four',
        type: 'StartsUsing',
        netRegex: { id: '2CCC', source: 'Construct 7', capture: false },
        alertText: (data, _matches, output) => {
          const correctMath = [-1, 3, 2, 1, 0, 3, 2, 1, 0, 3];
          return ridoranaFormatMath(ridoranaResolveBaseHp(data), correctMath, output);
        },
        outputStrings: ridoranaMathOutputs('Multiple of 4 — Check HP!'),
      },
      {
        id: 'Ridorana Construct Divide By Three',
        type: 'StartsUsing',
        netRegex: { id: '2CCA', source: 'Construct 7', capture: false },
        alertText: (data, _matches, output) => {
          const correctMath = [-1, 2, 1, 0, 2, 1, 0, 2, 1, 0];
          return ridoranaFormatMath(ridoranaResolveBaseHp(data), correctMath, output);
        },
        outputStrings: ridoranaMathOutputs('Multiple of 3 — Check HP!'),
      },
      {
        id: 'Ridorana Construct Indivisible',
        type: 'StartsUsing',
        netRegex: { id: '2CCE', source: 'Construct 7', capture: false },
        alertText: (data, _matches, output) => {
          const correctMath = [-1, 1, 0, 0, 1, 0, 1, 0, 3, 2];
          return ridoranaFormatMath(ridoranaResolveBaseHp(data), correctMath, output);
        },
        outputStrings: ridoranaMathOutputs('Prime Number (2, 3, 5, 7, 11) — Check HP!'),
      },
    ],
  });
})();
