#!/usr/bin/env python3
"""
Compiles cactbot raidboss triggers (.js/.ts) and timelines (.txt) into AetherGlass
zero-regex-first IR (`aether-ir.json`).

Sources scanned:
  1. IINACT user triggers: ~/Library/Application Support/XIV on Mac/pluginConfigs/IINACT/cactbot_user/raidboss/
  2. Local cactbot Dawntrail (07-dt) data if available (optional --cactbot-dir)

Usage:
  python3 scripts/compile_cactbot_ir.py --out ~/.config/aether-glass/aether-ir.json
"""

import argparse
import datetime
import json
import os
import re
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

RESPONSES_MAP: Dict[str, Tuple[str, str]] = {
    "aoe": ("info", "aoe"),
    "bigAoe": ("alert", "big aoe"),
    "bleedAoe": ("info", "aoe + bleed"),
    "tankBuster": ("alert", "Tank Buster"),
    "tankBusterSwap": ("alert", "Tank Buster Swap"),
    "tankCleave": ("alert", "Tank Cleave"),
    "miniBuster": ("info", "Mini Buster"),
    "stackMarker": ("info", "Stack"),
    "stackMarkerOn": ("info", "Stack"),
    "doritoStack": ("alert", "Stack"),
    "stackMiddle": ("info", "Stack Middle"),
    "spread": ("info", "Spread"),
    "spreadThenStack": ("alert", "Spread => Stack"),
    "stackThenSpread": ("alert", "Stack => Spread"),
    "lookAway": ("alarm", "Look Away"),
    "lookTowards": ("alert", "Look Towards"),
    "knockback": ("alert", "Knockback"),
    "knockbackOn": ("alert", "Knockback"),
    "awayFromFront": ("alert", "Away From Front"),
    "getBehind": ("alert", "Get Behind"),
    "getIn": ("alert", "Get In"),
    "getOut": ("alert", "Get Out"),
    "getUnder": ("info", "Get Under"),
    "getInThenOut": ("alert", "In => Out"),
    "getOutThenIn": ("alert", "Out => In"),
    "getMiddle": ("info", "Get Middle"),
    "goLeft": ("alert", "Left"),
    "goRight": ("alert", "Right"),
    "goFront": ("alert", "Front"),
    "goBack": ("alert", "Back"),
    "goSides": ("alert", "Sides"),
    "goFrontOrSides": ("alert", "Front or Sides"),
    "goWest": ("alert", "West"),
    "goEast": ("alert", "East"),
    "stopEverything": ("alarm", "Stop Everything!"),
    "stopMoving": ("alarm", "Stop Moving!"),
    "killAdds": ("info", "Kill Adds"),
    "killExtraAdd": ("info", "Kill Add"),
    "interruptIfPossible": ("alert", "Interrupt"),
    "stunIfPossible": ("alert", "Stun"),
    "moveAway": ("info", "Move"),
    "moveAround": ("info", "Keep Moving"),
    "breakChains": ("info", "Break Chains"),
    "stepIn": ("info", "Step In"),
    "outOfMelee": ("info", "Out of Melee"),
    "getTogether": ("info", "Stack Together"),
    "dorito": ("alert", "Stack"),
    "preyOn": ("info", "Prey"),
    "meteors": ("alert", "Meteors"),
    "wakeUp": ("alarm", "Wake Up!"),
}

TYPE_TO_ACT_CODE = {
    "GameLog": "00",
    "AddedCombatant": "03",
    "RemovedCombatant": "04",
    "StartsUsing": "20",
    "Ability": "21",
    "WasDefeated": "25",
    "GainsEffect": "26",
    "HeadMarker": "27",
    "LosesEffect": "30",
    "ActorControl": "33",
    "NameToggle": "34",
    "Tether": "35",
    "SystemLogMessage": "41",
    "MapEffect": "257",
    "InCombat": "260",
    "CombatantMemory": "261",
    "StartsUsingExtra": "263",
    "AbilityExtra": "264",
    "NpcYell": "266",
    "BattleTalk2": "267",
    "ActorSetPos": "271",
    "SpawnNpcExtra": "272",
    "ActorControlExtra": "273",
    "ActorControlSelfExtra": "274",
}

# Low-frequency mechanic line types where lineType-only O(1) bucketing is already ultra-fast
LOW_FREQ_MECHANIC_CODES = {"03", "04", "25", "27", "33", "34", "35", "41", "257", "260", "261", "266", "267", "271", "272", "273", "274"}


def load_zone_id_map(cactbot_root: Optional[Path]) -> Dict[str, int]:
    zone_map: Dict[str, int] = {
        "TheClyteum": 1345,
        "WindurstTheThirdWalk": 1368,
        "TenderValley": 1208,
        "TheAgelessNecropolis": 1295,
        "AacCruiserweightM3": 1260,
        "TheWindwardWilds": 1300,
        "TheWindwardWildsExtreme": 1306,
        "Recollection": 1270,
        "SanDoriaTheSecondWalk": 1292,
        "TheMerchantsTale": 1315,
        "TheMerchantsTaleAdvanced": 1316,
    }
    if not cactbot_root:
        return zone_map
    zid_file = cactbot_root / "resources" / "zone_id.ts"
    if zid_file.is_file():
        text = zid_file.read_text(encoding="utf-8", errors="replace")
        for m in re.finditer(r"^\s*['\"]?([A-Za-z0-9_]+)['\"]?\s*:\s*(\d+)\s*,", text, re.MULTILINE):
            zone_map[m.group(1)] = int(m.group(2))
    return zone_map


def parse_hex_list(val_str: str) -> List[str]:
    return [m.upper() for m in re.findall(r"['\"]([0-9A-Fa-f]{1,8})['\"]", val_str)]


def parse_timeline_file(txt_path: Path) -> List[Dict[str, Any]]:
    if not txt_path.is_file():
        return []

    raw_lines = txt_path.read_text(encoding="utf-8", errors="replace").splitlines()
    hidden_labels = set()
    labels_to_time: Dict[str, float] = {}

    # Pass 1: collect hideall and label definitions
    for ln in raw_lines:
        s = ln.strip()
        if not s or s.startswith("#"):
            continue
        m_hide = re.match(r'^hideall\s+"([^"]+)"', s)
        if m_hide:
            hidden_labels.add(m_hide.group(1))
            continue
        m_lbl = re.match(r'^(\d+(?:\.\d+)?)\s+label\s+"([^"]+)"', s)
        if m_lbl:
            labels_to_time[m_lbl.group(2)] = float(m_lbl.group(1))

    entries: List[Dict[str, Any]] = []
    for ln in raw_lines:
        s = ln.strip()
        if not s or s.startswith("#") or s.startswith("hideall"):
            continue
        if re.match(r"^\d+(?:\.\d+)?\s+label\s+", s):
            continue

        m = re.match(r'^(\d+(?:\.\d+)?)\s+"([^"]+)"(.*)$', s)
        if not m:
            continue

        t = float(m.group(1))
        label = m.group(2)
        rest = m.group(3).strip()

        # Strip trailing comment (#...) only if outside quotes/regex
        comment_idx = None
        in_quote = False
        in_regex = False
        for i, ch in enumerate(rest):
            if ch == '"' and not in_regex:
                in_quote = not in_quote
            elif ch == "/" and not in_quote:
                in_regex = not in_regex
            elif ch == "#" and not in_quote and not in_regex:
                comment_idx = i
                break
        if comment_idx is not None:
            rest = rest[:comment_idx].strip()

        sync_line_type: Optional[str] = None
        sync_ids: List[str] = []
        sync_param1: Optional[str] = None
        sync_regex: Optional[str] = None

        # Structured cactbot NetRegex timeline syncs: e.g. StartsUsing { id: "BF00", ... }
        m_struct = re.search(
            r"\b(StartsUsing|Ability|GainsEffect|HeadMarker|SystemLogMessage|ActorControl|InCombat|MapEffect|GameLog)\s*\{([^}]*)\}",
            rest,
        )
        if m_struct:
            ev_name = m_struct.group(1)
            body = m_struct.group(2)
            sync_line_type = TYPE_TO_ACT_CODE.get(ev_name)
            m_id = re.search(
                r"\b(?:id|effectId|command)\s*:\s*(\[[^\]]+\]|['\"][^'\"]+['\"])",
                body,
            )
            if m_id:
                sync_ids = parse_hex_list(m_id.group(1))
            m_p1 = re.search(r"\bparam1\s*:\s*['\"]([0-9A-Fa-f]+)['\"]", body)
            if m_p1:
                sync_param1 = m_p1.group(1).upper()
            # Never emit an unconstrained syncLineType (e.g. MapEffect/InCombat without parsed IDs)
            # that would falsely match every single line of that ACT code!
            if not sync_ids and not sync_param1:
                sync_line_type = None
        else:
            m_sync = re.search(r"\bsync\s+/([^/]+)/", rest)
            if m_sync:
                sync_regex = m_sync.group(1)

        win_before, win_after = 2.5, 2.5
        m_win = re.search(r"\bwindow\s+(\d+(?:\.\d+)?)(?:\s*,\s*(\d+(?:\.\d+)?))?", rest)
        if m_win:
            win_before = float(m_win.group(1))
            win_after = float(m_win.group(2)) if m_win.group(2) else win_before

        duration: Optional[float] = None
        m_dur = re.search(r"\bduration\s+(\d+(?:\.\d+)?)", rest)
        if m_dur:
            duration = float(m_dur.group(1))

        jump_target: Optional[float] = None
        m_jmp = re.search(r'\b(?:forcejump|jump)\s+(?:"([^"]+)"|(\d+(?:\.\d+)?))', rest)
        if m_jmp:
            if m_jmp.group(1) and m_jmp.group(1) in labels_to_time:
                jump_target = labels_to_time[m_jmp.group(1)]
            elif m_jmp.group(2):
                jump_target = float(m_jmp.group(2))

        entry: Dict[str, Any] = {
            "time": t,
            "label": label,
            "windowBefore": win_before,
            "windowAfter": win_after,
            "isHidden": (label in hidden_labels) or label.startswith("--"),
        }
        if sync_line_type:
            entry["syncLineType"] = sync_line_type
        if sync_ids:
            entry["syncIds"] = sync_ids
        if sync_param1:
            entry["syncParam1"] = sync_param1
        if sync_regex:
            entry["syncRegex"] = sync_regex
        if duration is not None:
            entry["duration"] = duration
        if jump_target is not None:
            entry["jump"] = jump_target

        entries.append(entry)

    entries.sort(key=lambda e: e["time"])
    return entries


def extract_trigger_objects(source_text: str) -> List[str]:
    """Extracts top-level `{ ... }` objects inside `triggers: [ ... ]`."""
    m = re.search(r"\btriggers\s*:\s*\[", source_text)
    if not m:
        return []
    i = m.end()
    n = len(source_text)
    objs: List[str] = []
    bracket_depth = 1
    brace_depth = 0
    obj_start = -1
    in_str: Optional[str] = None
    in_line_comment = False
    in_block_comment = False

    while i < n and bracket_depth > 0:
        ch = source_text[i]
        nxt = source_text[i + 1] if i + 1 < n else ""

        if in_line_comment:
            if ch == "\n":
                in_line_comment = False
            i += 1
            continue
        if in_block_comment:
            if ch == "*" and nxt == "/":
                in_block_comment = False
                i += 2
            else:
                i += 1
            continue
        if in_str:
            if ch == "\\":
                i += 2
                continue
            if ch == in_str:
                in_str = None
            i += 1
            continue

        if ch == "/" and nxt == "/":
            in_line_comment = True
            i += 2
            continue
        if ch == "/" and nxt == "*":
            in_block_comment = True
            i += 2
            continue
        if ch in ("'", '"', "`"):
            in_str = ch
            i += 1
            continue

        if brace_depth == 0:
            if ch == "[":
                bracket_depth += 1
            elif ch == "]":
                bracket_depth -= 1
            elif ch == "{":
                brace_depth = 1
                obj_start = i
        else:
            if ch == "{":
                brace_depth += 1
            elif ch == "}":
                brace_depth -= 1
                if brace_depth == 0 and obj_start >= 0:
                    objs.append(source_text[obj_start : i + 1])
                    obj_start = -1
        i += 1
    return objs


def extract_const_hex_symbols(source_text: str) -> Dict[str, List[str]]:
    """Extracts top-level `const foo = 'ABCD'`, `const bar = ['A1','B2']`, and object key maps."""
    syms: Dict[str, List[str]] = {}
    for m in re.finditer(r"\bconst\s+([A-Za-z_][A-Za-z0-9_]*)\s*=\s*['\"]([0-9A-Fa-f]{1,8})['\"]", source_text):
        syms[m.group(1)] = [m.group(2).upper()]
    for m in re.finditer(r"\bconst\s+([A-Za-z_][A-Za-z0-9_]*)\s*(?::[^=]+)?=\s*\[([^\]]+)\]", source_text, re.DOTALL):
        ids = parse_hex_list(m.group(2))
        if ids:
            syms[m.group(1)] = ids
    for m in re.finditer(r"\bconst\s+([A-Za-z_][A-Za-z0-9_]*)\s*(?::[^=]+)?=\s*\{([^}]+)\}", source_text, re.DOTALL):
        keys = [k.upper() for k in re.findall(r"['\"]([0-9A-Fa-f]{2,8})['\"]\s*:", m.group(2))]
        if keys:
            syms[m.group(1)] = keys
    return syms


def resolve_id_expr(expr: str, syms: Dict[str, List[str]]) -> Tuple[List[str], Optional[str]]:
    """Resolves hex literal(s), regex pattern (e.g. 'ABA[EF]'), or const symbol/Object.keys(...) references."""
    # Direct regex string like 'ABA[EF]' or '1234|5678'
    m_re = re.match(r"^\s*['\"]([^'\"]*[\[\(\|\.\?\+][^'\"]*)['\"]\s*$", expr)
    if m_re:
        return [], m_re.group(1)
    # Object.keys(foo)
    m_keys = re.search(r"Object\.keys\(\s*([A-Za-z_][A-Za-z0-9_]*)\s*\)", expr)
    if m_keys and m_keys.group(1) in syms:
        return syms[m_keys.group(1)], None
    ids = parse_hex_list(expr)
    # Resolve any identifier tokens inside expr (e.g. `limitCutIds` or `[constA, constB]`)
    for ident in re.findall(r"\b([A-Za-z_][A-Za-z0-9_]*)\b", expr):
        if ident in syms:
            ids.extend(syms[ident])
    # Deduplicate preserving order
    dedup = list(dict.fromkeys(ids))
    return dedup, None


def compile_trigger_block(
    block: str,
    const_syms: Optional[Dict[str, List[str]]] = None,
) -> Tuple[Optional[Dict[str, Any]], Optional[Dict[str, Any]]]:
    """
    Compiles a single cactbot trigger object literal to IR.
    Returns `(native_trigger, js_trigger)`:
      - `native_trigger`: pure zero-JS declarative trigger.
      - `js_trigger`: O(1)-guarded trigger whose JS object literal runs lazily in Apple JavaScriptCore
        only when its `lineType` + ID filter matches.
    """
    syms = const_syms or {}
    m_id = re.search(r"\bid\s*:\s*['\"]([^'\"]+)['\"]", block)
    m_type = re.search(r"\btype\s*:\s*['\"]([A-Za-z0-9_]+)['\"]", block)
    if not m_id or not m_type:
        return None, None

    trig_id = m_id.group(1)
    ev_type = m_type.group(1)
    act_code = TYPE_TO_ACT_CODE.get(ev_type)
    if not act_code:
        return None, None

    # Extract O(1) netRegex fields (shared by both native and JSC-guarded triggers)
    ability_ids: List[str] = []
    effect_ids: List[str] = []
    headmarker_ids: List[str] = []
    tether_ids: List[str] = []
    regex_pattern: Optional[str] = None

    m_nr = re.search(r"\bnetRegex\s*:\s*\{([^}]*)\}", block, re.DOTALL)
    if m_nr:
        nr_body = m_nr.group(1)
        m_ids = re.search(r"\bid\s*:\s*(\[[^\]]+\]|Object\.keys\([^)]+\)|['\"][^'\"]+['\"]|[A-Za-z_][A-Za-z0-9_]*)", nr_body)
        if m_ids:
            ids, id_re = resolve_id_expr(m_ids.group(1), syms)
            if id_re:
                regex_pattern = rf"\|{id_re}\|"
            elif ids:
                if act_code in ("20", "21", "22", "263", "264"):
                    ability_ids = ids
                elif act_code == "27":
                    headmarker_ids = ids
                elif act_code == "35":
                    tether_ids = ids
                elif act_code == "41":
                    regex_pattern = rf"\|(?:{'|'.join(ids)})\|"
        m_eids = re.search(r"\beffectId\s*:\s*(\[[^\]]+\]|Object\.keys\([^)]+\)|['\"][^'\"]+['\"]|[A-Za-z_][A-Za-z0-9_]*)", nr_body)
        if m_eids:
            eids, eid_re = resolve_id_expr(m_eids.group(1), syms)
            if eid_re:
                regex_pattern = rf"\|{eid_re}\|"
            elif eids:
                effect_ids = eids
        m_line = re.search(r"\bline\s*:\s*['\"]([^'\"]+)['\"]", nr_body)
        if m_line:
            regex_pattern = m_line.group(1)
        m_flags = re.search(r"\bflags\s*:\s*['\"]([0-9A-Fa-f]+)['\"]", nr_body)
        if m_flags and act_code == "257" and not regex_pattern:
            regex_pattern = rf"\|{m_flags.group(1)}\|"
        m_name = re.search(r"\bname\s*:\s*['\"]([^'\"]+)['\"]", nr_body)
        if m_name and act_code == "03" and not regex_pattern:
            regex_pattern = re.escape(m_name.group(1))

    has_guard = bool(ability_ids or effect_ids or headmarker_ids or tether_ids or regex_pattern)
    can_use_linetype_guard = (act_code in LOW_FREQ_MECHANIC_CODES)

    def make_js_fallback() -> Optional[Dict[str, Any]]:
        if not (has_guard or can_use_linetype_guard):
            return None
        # Strip basic TypeScript type annotations / non-null `!` on output calls so JSC runs cleanly
        js_src = re.sub(r"\boutput\.([A-Za-z0-9_]+)!\s*\(", r"output.\1(", block)
        js_src = re.sub(r"\bmatches\.([A-Za-z0-9_]+)!", r"matches.\1", js_src)
        js_src = re.sub(r"\bdata\.([A-Za-z0-9_]+)!", r"data.\1", js_src)
        js_src = re.sub(r"\bas\s+const\b", "", js_src)
        entry: Dict[str, Any] = {
            "id": trig_id,
            "lineType": act_code,
            "nonPlayerSourceOnly": act_code in ("20", "21", "22", "26", "30", "263", "264"),
            "jsSource": js_src,
        }
        if ability_ids:
            entry["abilityIds"] = ability_ids
        if effect_ids:
            entry["effectIds"] = effect_ids
        if headmarker_ids:
            entry["headmarkerIds"] = headmarker_ids
        if tether_ids:
            entry["tetherIds"] = tether_ids
        if regex_pattern:
            entry["regex"] = regex_pattern
        return entry

    if not has_guard:
        return None, make_js_fallback()

    # Stateful triggers -> route to O(1)-guarded JavaScriptCore runner
    if re.search(r"\b(preRun|run|promise)\s*:", block):
        return None, make_js_fallback()

    target_self = False
    if re.search(r"\bcondition\s*:\s*Conditions\.targetIsYou\s*\(\s*\)", block):
        target_self = True
    elif re.search(r"\bcondition\s*:", block):
        return None, make_js_fallback()

    # Resolve callout level & text for pure-native triggers
    level: Optional[str] = None
    text: Optional[str] = None

    m_resp = re.search(r"\bresponse\s*:\s*Responses\.([A-Za-z0-9_]+)\s*\(([^)]*)\)", block)
    if m_resp:
        resp_name = m_resp.group(1)
        resp_arg = m_resp.group(2).strip().strip("'\"")
        if resp_name in RESPONSES_MAP:
            level, text = RESPONSES_MAP[resp_name]
            if resp_arg in ("alarm", "alert", "info"):
                level = resp_arg
        else:
            return None, make_js_fallback()
    else:
        for lvl_key, lvl_name in [("alarmText", "alarm"), ("alertText", "alert"), ("infoText", "info")]:
            m_fn = re.search(rf"\b{lvl_key}\s*:\s*([^,\n]+)", block)
            if not m_fn:
                continue
            rhs = m_fn.group(1).strip()
            m_out = re.search(r"output\.([A-Za-z0-9_]+)!?\s*\(\s*\)", rhs)
            if m_out and "=>" in rhs and "{" not in rhs:
                key_name = m_out.group(1)
                m_os = re.search(
                    rf"\b{re.escape(key_name)}\s*:\s*\{{\s*en\s*:\s*['\"]([^'\"]+)['\"]",
                    block,
                    re.DOTALL,
                )
                if m_os:
                    level = lvl_name
                    text = m_os.group(1)
                    break
                m_os_ref = re.search(
                    rf"\b{re.escape(key_name)}\s*:\s*Outputs\.([A-Za-z0-9_]+)",
                    block,
                )
                if m_os_ref and m_os_ref.group(1) in RESPONSES_MAP:
                    level = lvl_name
                    text = RESPONSES_MAP[m_os_ref.group(1)][1]
                    break
            m_lit = re.match(r"^['\"]([^'\"]+)['\"]$", rhs)
            if m_lit:
                level = lvl_name
                text = m_lit.group(1)
                break
            return None, make_js_fallback()

    if not level or not text:
        return None, make_js_fallback()

    suppress = 0.0
    m_sup = re.search(r"\bsuppressSeconds\s*:\s*(\d+(?:\.\d+)?)", block)
    if m_sup:
        suppress = float(m_sup.group(1))

    delay = 0.0
    m_del = re.search(r"\bdelaySeconds\s*:\s*(\d+(?:\.\d+)?)", block)
    if m_del:
        delay = float(m_del.group(1))

    duration = 4.0
    m_dur = re.search(r"\bdurationSeconds\s*:\s*(\d+(?:\.\d+)?)", block)
    if m_dur:
        duration = float(m_dur.group(1))

    compiled: Dict[str, Any] = {
        "id": trig_id,
        "lineType": act_code,
        "nonPlayerSourceOnly": act_code in ("20", "21", "22", "26", "30", "263"),
        "targetSelfOnly": target_self,
        "suppressSeconds": suppress,
        "delaySeconds": delay,
        "level": level,
        "text": text,
        "tts": text,
        "durationSeconds": duration,
    }
    if ability_ids:
        compiled["abilityIds"] = ability_ids
    if effect_ids:
        compiled["effectIds"] = effect_ids
    if headmarker_ids:
        compiled["headmarkerIds"] = headmarker_ids
    if tether_ids:
        compiled["tetherIds"] = tether_ids
    if regex_pattern:
        compiled["regex"] = regex_pattern

    return compiled, None


def compile_zone_file(
    code_path: Path,
    zone_map: Dict[str, int],
    source_tag: str,
) -> Optional[Dict[str, Any]]:
    text = code_path.read_text(encoding="utf-8", errors="replace")

    # Resolve zoneId
    zone_id: Optional[int] = None
    zone_name = code_path.stem.replace("_", " ").replace("-", " ").title()

    m_zid_fallback = re.search(r"\bzoneId\s*:\s*ZoneId\.([A-Za-z0-9_]+)\s*\?\?\s*(\d+)", text)
    if m_zid_fallback:
        zone_id = int(m_zid_fallback.group(2))
        zone_name = re.sub(r"(?<!^)([A-Z])", r" \1", m_zid_fallback.group(1))
    else:
        m_zid_sym = re.search(r"\bzoneId\s*:\s*ZoneId\.([A-Za-z0-9_]+)", text)
        if m_zid_sym and m_zid_sym.group(1) in zone_map:
            zone_id = zone_map[m_zid_sym.group(1)]
            zone_name = re.sub(r"(?<!^)([A-Z])", r" \1", m_zid_sym.group(1))
        else:
            m_zid_num = re.search(r"\bzoneId\s*:\s*(\d+)", text)
            if m_zid_num:
                zone_id = int(m_zid_num.group(1))

    if zone_id is None:
        return None

    # Resolve timelineFile
    timeline_entries: List[Dict[str, Any]] = []
    m_tl = re.search(r"\btimelineFile\s*:\s*['\"]([^'\"]+)['\"]", text)
    if m_tl:
        tl_path = code_path.parent / m_tl.group(1)
        timeline_entries = parse_timeline_file(tl_path)

    # Extract simple top-level numeric/string consts (e.g. `const scorpionCenterX = -615;`)
    # so JSC triggers referencing fight arena constants work seamlessly.
    preamble_lines: List[str] = []
    for m_const in re.finditer(
        r"^\s*const\s+([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(-?\d+(?:\.\d+)?|['\"][^'\"]+['\"])\s*;",
        text,
        re.MULTILINE,
    ):
        preamble_lines.append(f"const {m_const.group(1)} = {m_const.group(2)};")
    js_preamble = "\n".join(preamble_lines) if preamble_lines else None

    const_syms = extract_const_hex_symbols(text)

    # Compile triggers (pure-native + O(1)-guarded JavaScriptCore triggers)
    blocks = extract_trigger_objects(text)
    compiled_triggers: List[Dict[str, Any]] = []
    js_triggers: List[Dict[str, Any]] = []
    unsupported_count = 0
    for blk in blocks:
        trig, js_trig = compile_trigger_block(blk, const_syms)
        if trig:
            compiled_triggers.append(trig)
        elif js_trig:
            js_triggers.append(js_trig)
        else:
            unsupported_count += 1

    if not compiled_triggers and not js_triggers and not timeline_entries:
        return None

    result: Dict[str, Any] = {
        "zoneId": zone_id,
        "zoneName": zone_name,
        "source": source_tag,
        "totalTriggers": len(blocks),
        "compiledTriggers": len(compiled_triggers),
        "jsTriggerCount": len(js_triggers),
        "hasComplexTriggers": unsupported_count > 0,
        "triggers": compiled_triggers,
        "jsTriggers": js_triggers,
        "timeline": timeline_entries,
    }
    if js_preamble:
        result["jsPreamble"] = js_preamble
    return result


def main() -> int:
    script_dir = Path(__file__).resolve().parent
    default_bundled = script_dir.parent / "cactbot-user" / "raidboss"
    if not default_bundled.is_dir():
        alt_bundled = script_dir / "cactbot-user" / "raidboss"
        if alt_bundled.is_dir():
            default_bundled = alt_bundled

    parser = argparse.ArgumentParser(description="Compile cactbot raidboss files to AetherGlass IR")
    parser.add_argument(
        "--bundled-user-dir",
        default=str(default_bundled),
        help="Repository-bundled custom cactbot triggers (default: <repo>/cactbot-user/raidboss)",
    )
    parser.add_argument(
        "--user-dir",
        default=os.path.expanduser(
            "~/Library/Application Support/XIV on Mac/pluginConfigs/IINACT/cactbot_user/raidboss"
        ),
        help="Optional local user override triggers directory (highest precedence)",
    )
    parser.add_argument(
        "--cactbot-dir",
        default=os.environ.get("CACTBOT_DIR", ""),
        help="Path to upstream OverlayPlugin/cactbot checkout (or set CACTBOT_DIR env var)",
    )
    parser.add_argument(
        "--expansions",
        default="02-arr,03-hw,04-sb,05-shb,06-ew,07-dt",
        help="Comma-separated expansion folders under ui/raidboss/data/",
    )
    parser.add_argument(
        "--out",
        action="append",
        default=[],
        help="Optional monolithic output JSON path (may be passed multiple times)",
    )
    parser.add_argument(
        "--split-dir",
        action="append",
        default=[],
        help="Per-zone split IR directory (writes index.json + zones/<zoneId>.json)",
    )
    args = parser.parse_args()

    if not args.out and not args.split_dir:
        args.split_dir = [os.path.expanduser("~/.config/aether-glass/ir")]

    cactbot_root = Path(args.cactbot_dir) if args.cactbot_dir and Path(args.cactbot_dir).is_dir() else None
    zone_map = load_zone_id_map(cactbot_root)
    zones_by_id: Dict[int, Dict[str, Any]] = {}

    # 1. Scan all requested expansion folders (02-arr through 07-dt)
    if cactbot_root:
        data_root = cactbot_root / "ui" / "raidboss" / "data"
        for exp in [e.strip() for e in args.expansions.split(",") if e.strip()]:
            exp_dir = data_root / exp
            if exp_dir.is_dir():
                for ts_path in sorted(exp_dir.rglob("*.ts")):
                    z = compile_zone_file(ts_path, zone_map, f"cactbot-{exp}")
                    if z:
                        zones_by_id[z["zoneId"]] = z

    # 2. Scan repository-bundled custom Dawntrail triggers (cactbot-user/raidboss/)
    bundled_dir = Path(args.bundled_user_dir) if args.bundled_user_dir else None
    if bundled_dir and bundled_dir.is_dir():
        for js_path in sorted(bundled_dir.glob("*.js")):
            z = compile_zone_file(js_path, zone_map, "aether_bundled")
            if z:
                zones_by_id[z["zoneId"]] = z

    # 3. Scan user's local IINACT/ACT cactbot_user/raidboss/ (highest precedence)
    user_dir = Path(args.user_dir) if args.user_dir else None
    if user_dir and user_dir.is_dir():
        for js_path in sorted(user_dir.glob("*.js")):
            z = compile_zone_file(js_path, zone_map, "cactbot_user")
            if z:
                zones_by_id[z["zoneId"]] = z

    zones_list = sorted(zones_by_id.values(), key=lambda z: z["zoneId"])
    generated_at = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    # Write optional monolithic IR files
    if args.out:
        ir = {"version": 1, "generatedAt": generated_at, "zones": zones_list}
        ir_text = json.dumps(ir, separators=(",", ":"))
        for out_str in args.out:
            out_path = Path(os.path.expanduser(out_str))
            out_path.parent.mkdir(parents=True, exist_ok=True)
            out_path.write_text(ir_text, encoding="utf-8")

    # Write per-zone split IR directories (tiny index.json + compact zones/<id>.json)
    for split_str in args.split_dir:
        split_root = Path(os.path.expanduser(split_str))
        zones_dir = split_root / "zones"
        zones_dir.mkdir(parents=True, exist_ok=True)
        index_zones = []
        for z in zones_list:
            zid = z["zoneId"]
            (zones_dir / f"{zid}.json").write_text(
                json.dumps(z, separators=(",", ":")), encoding="utf-8"
            )
            index_zones.append(
                {
                    "zoneId": zid,
                    "zoneName": z["zoneName"],
                    "hasComplexTriggers": z["hasComplexTriggers"],
                    "source": z["source"],
                }
            )
        index_obj = {"version": 2, "generatedAt": generated_at, "zones": index_zones}
        (split_root / "index.json").write_text(
            json.dumps(index_obj, separators=(",", ":")), encoding="utf-8"
        )

    total_trigs = sum(len(z["triggers"]) for z in zones_list)
    total_js = sum(len(z.get("jsTriggers", [])) for z in zones_list)
    total_tl = sum(len(z["timeline"]) for z in zones_list)
    pure_native = sum(1 for z in zones_list if not z["hasComplexTriggers"])
    print(
        f"Compiled {len(zones_list)} zones across all expansions "
        f"({pure_native} full-native/JSC, {len(zones_list) - pure_native} hybrid) "
        f"-> {total_trigs} native triggers, {total_js} O(1)-guarded JSC triggers, {total_tl} timeline entries"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
