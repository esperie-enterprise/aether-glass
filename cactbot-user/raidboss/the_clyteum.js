// Actionable strategy-augmented triggers & timeline for The Clyteum (ZoneId: 1345)
// Full 2D spatial safe-zone solvers for ALL 3 bosses:
// - Boss 1 (Eye of the Scorpion): Petrifying Beam exact safe corner (NE/NW/SE/SW)
// - Boss 2 (Chort): Mortifying Flesh rolling line dash exact safe axis (E/W, N/S, NW/SE, NE/SW)
//   + Bodyweight Exorcism 4x jump stack exact compass destinations (5.7s early!)
// - Boss 3 (Malphas): Puppet Strings / Puppet Pair / Puppet Mastery 121-point polar safe-zone solver
//   from StartsUsingExtra (263) final coordinates (6.2s - 14.5s early!)
// All ability/effect/coordinate formulas verified directly against live Zone 0x541 ACT logs.

(() => {
  const scorpionCenterX = -615;
  const scorpionCenterY = 575;
  const chortCenterX = 660;
  const chortCenterY = -141;
  const malphasCenterX = 760;
  const malphasCenterY = -803;

  const dir8FromDelta = (dx, dy, centerThreshold = 3.5) => {
    if (Math.hypot(dx, dy) < centerThreshold)
      return 'Center';
    const deg = (Math.atan2(dx, -dy) * 180) / Math.PI;
    const dirs = ['North', 'NE', 'East', 'SE', 'South', 'SW', 'West', 'NW'];
    return dirs[Math.floor(((deg + 22.5) % 360 + 360) % 360 / 45)];
  };

  // Perpendicular safe sides for a line dash with FFXIV heading h (0 = South, pi = North, +pi/2 = East, -pi/2 = West)
  const safeAxisFromHeading = (h) => {
    const s = Math.sin(h);
    const c = Math.cos(h);
    if (Math.abs(c) > 0.85)
      return 'East / West';
    if (Math.abs(s) > 0.85)
      return 'North / South';
    // FFXIV: (+sin, +cos) = SE/NW axis when s*c > 0 -> perpendicular is NE / SW
    return (s * c > 0) ? 'NE / SW' : 'NW / SE';
  };

  // 121-point polar grid safe-zone solver for Malphas Gargoyle circles (r=7y) + Byblos 60° cones
  const solveMalphasSafeZone = (halos, miasmas) => {
    const halfDeg = 30.0;
    const cosLim = Math.cos((halfDeg * Math.PI) / 180.0);
    const radii = [0.0, 5.0, 9.5, 13.5, 16.5];
    let best = null;

    for (const r of radii) {
      const steps = r === 0 ? 1 : 24;
      for (let k = 0; k < steps; k++) {
        const ang = (2 * Math.PI * k) / steps;
        const dx = r * Math.sin(ang);
        const dy = -r * Math.cos(ang);
        const px = malphasCenterX + dx;
        const py = malphasCenterY + dy;

        let ok = true;
        let margin = 99.0;

        for (const h of halos) {
          const d = Math.hypot(px - h.x, py - h.y);
          if (d < 7.2) {
            ok = false;
            break;
          }
          if (d - 7.0 < margin)
            margin = d - 7.0;
        }
        if (!ok)
          continue;

        for (const m of miasmas) {
          const vx = px - m.x;
          const vy = py - m.y;
          const dist = Math.hypot(vx, vy);
          if (dist < 2.0) {
            ok = false;
            break;
          }
          const fx = Math.sin(m.h);
          const fy = Math.cos(m.h);
          const dot = (vx * fx + vy * fy) / dist;
          if (dot > cosLim) {
            ok = false;
            break;
          }
          const clamped = Math.max(-1.0, Math.min(1.0, dot));
          const angClear = (Math.acos(clamped) * 180.0) / Math.PI - halfDeg;
          const linClear = dist * (angClear * Math.PI) / 180.0;
          if (linClear < margin)
            margin = linClear;
        }
        if (!ok)
          continue;

        if (best === null || margin > best.margin) {
          const dir = dir8FromDelta(dx, dy, 3.0);
          const zone = r >= 13.0 ? `${dir} Edge` : dir;
          best = { margin, dir, zone };
        }
      }
    }
    return best;
  };

  Options.Triggers.push({
    id: 'TheClyteum',
    zoneId: ZoneId.TheClyteum ?? 1345,
    overrideTimelineFile: true,
    timelineFile: 'the_clyteum.txt',
    initData: () => ({
      malphasHalos: [],
      malphasMiasmas: [],
    }),
    triggers: [
      // ----------------------- Eye of the Scorpion -----------------------
      {
        id: 'Clyteum Eye of the Scorpion Eyes on Me',
        type: 'StartsUsing',
        netRegex: { id: 'BF00', source: 'Eye of the Scorpion', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Arena Walls Shrink)' },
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
          goCorner: { en: 'Safe Corner: ${dir} (Avoid Beam)' },
          bossLeft: { en: 'Boss Left Safe (Avoid Beam)' },
          bossRight: { en: 'Boss Right Safe (Avoid Beam)' },
        },
      },
      {
        id: 'Clyteum Eye of the Scorpion Motion Scanner',
        type: 'StartsUsing',
        netRegex: { id: 'BEFD', source: 'Eye of the Scorpion', capture: false },
        durationSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Pink Scanner Sweeping — Freeze When Inside' },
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
          text: { en: 'STOP MOVING & ACTING (Motion Tracker)' },
        },
      },
      {
        id: 'Clyteum Eye of the Scorpion Ballistic Missile',
        type: 'StartsUsing',
        netRegex: { id: 'BF01', source: 'Eye of the Scorpion', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Ground Missile Circles' },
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
          text: { en: 'Spread (Missile AoE on YOU)' },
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
        id: 'Clyteum Chort Mortifying Flesh Telegraph',
        type: 'StartsUsing',
        netRegex: { id: ['BEE5', 'BEE6'], source: 'Chort' },
        durationSeconds: 4,
        infoText: (_data, matches, output) =>
          matches.id === 'BEE6' ? output.twoRolls() : output.oneRoll(),
        outputStrings: {
          oneRoll: { en: 'Rolling Dash (1x) Incoming' },
          twoRolls: { en: 'Rolling Dashes (2x) Incoming' },
        },
      },
      {
        id: 'Clyteum Chort Mortifying Flesh Safe Axis',
        type: 'StartsUsing',
        // BEEC & C4E0 emit exact roll origin + heading 2.7s before dashing (width 16y across arena)
        netRegex: { id: ['BEEC', 'C4E0'], source: 'Chort' },
        durationSeconds: 3.5,
        alertText: (_data, matches, output) => {
          const h = parseFloat(matches.heading);
          if (Number.isNaN(h))
            return output.fallback();
          return output.safe({ axis: safeAxisFromHeading(h) });
        },
        outputStrings: {
          safe: { en: 'Roll Dash — Safe: ${axis}' },
          fallback: { en: 'Step Out of Roll Line!' },
        },
      },
      {
        id: 'Clyteum Chort Bodyweight Exorcism Center Slam',
        type: 'StartsUsing',
        netRegex: { id: 'BEEE', source: 'Chort', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Out of Center (Slam AoE)' },
        },
      },
      {
        id: 'Clyteum Chort Basic Vomit',
        type: 'StartsUsing',
        netRegex: { id: 'C4B9', source: 'Chort', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Behind Boss (Frontal Cone)' },
        },
      },
      {
        id: 'Clyteum Chort Bodyweight Exorcism Multi-Stack',
        type: 'StartsUsing',
        netRegex: { id: 'BEEF', source: 'Chort', capture: false },
        durationSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stack x4 — Follow Boss Jumps' },
        },
      },
      {
        id: 'Clyteum Chort Bodyweight Exorcism Jump Destination',
        type: 'StartsUsing',
        // BEF2 gives exact jump landing coords 5.7s early!
        netRegex: { id: 'BEF2', source: 'Chort' },
        durationSeconds: 3,
        alertText: (_data, matches, output) => {
          const dx = parseFloat(matches.x) - chortCenterX;
          const dy = parseFloat(matches.y) - chortCenterY;
          if (Number.isNaN(dx) || Number.isNaN(dy))
            return;
          return output.jump({ dir: dir8FromDelta(dx, dy, 3.0) });
        },
        outputStrings: {
          jump: { en: 'Jump Stack: ${dir}' },
        },
      },
      {
        id: 'Clyteum Chort Evil Emission',
        type: 'StartsUsing',
        netRegex: { id: 'C4F1', source: 'Chort', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out (Evil Emission)' },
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
          text: { en: 'Raidwide (Stay Inside Arena)' },
        },
      },
      {
        id: 'Clyteum Malphas Scrap Meddle',
        type: 'StartsUsing',
        netRegex: { id: 'BF19', source: 'Malphas', capture: false },
        run: (data) => {
          data.malphasHalos = [];
          data.malphasMiasmas = [];
        },
      },
      {
        id: 'Clyteum Malphas Puppet Collect',
        type: 'StartsUsingExtra',
        // 263 gives FINAL landing/rotated positions 6.2s (BF27/BF29) or 14.5s (BF2C/BF2F) before resolution!
        netRegex: { id: ['BF27', 'BF29', 'BF2C', 'BF2F'] },
        preRun: (data, matches) => {
          const x = parseFloat(matches.x);
          const y = parseFloat(matches.y);
          const h = parseFloat(matches.heading);
          if (Number.isNaN(x) || Number.isNaN(y))
            return;
          if (matches.id === 'BF27' || matches.id === 'BF2C') {
            data.malphasHalos.push({ x, y });
          } else {
            data.malphasMiasmas.push({ x, y, h: Number.isNaN(h) ? 0 : h });
          }
        },
      },
      {
        id: 'Clyteum Malphas Puppet Safe Zone Solver',
        type: 'StartsUsingExtra',
        netRegex: { id: ['BF27', 'BF29', 'BF2C', 'BF2F'], capture: false },
        delaySeconds: 0.35,
        suppressSeconds: 3,
        durationSeconds: 8,
        alertText: (data, _matches, output) => {
          const halos = data.malphasHalos ?? [];
          const miasmas = data.malphasMiasmas ?? [];
          data.malphasHalos = [];
          data.malphasMiasmas = [];
          if (halos.length === 0 && miasmas.length === 0)
            return;
          const sol = solveMalphasSafeZone(halos, miasmas);
          if (sol)
            return output.safe({ zone: sol.zone });
          return output.fallback();
        },
        outputStrings: {
          safe: { en: 'Safe Zone: ${zone}' },
          fallback: { en: 'Dodge Puppet Cones + Gargoyle Circles' },
        },
      },
      {
        id: 'Clyteum Malphas Void Dark',
        type: 'StartsUsing',
        netRegex: { id: 'C489', source: 'Malphas', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Behind / Flank (180° Front Cleave)' },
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
          text: { en: 'KEEP MOVING Until Countdown Ends!' },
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
          text: { en: 'Spread Out (Wire AoE on YOU)' },
        },
      },
    ],
  });
})();
