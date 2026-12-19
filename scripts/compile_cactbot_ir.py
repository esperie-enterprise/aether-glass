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
    "goRightThenLeft": ("alert", "Go Right => Left"),
    "goLeftThenRight": ("alert", "Go Left => Right"),
    "getTowers": ("alert", "Get Towers!"),
    "goFrontBack": ("alert", "Go Front / Back"),
    "healerGroups": ("info", "Healer Groups"),
    "sharedTankBuster": ("alert", "Shared Tank Buster"),
    "getBackThenFront": ("alert", "Back => Front"),
    "getFrontThenBack": ("alert", "Front => Back"),
    "getSidesThenFrontBack": ("alert", "Sides => Front/Back"),
    "getFrontBackThenSides": ("alert", "Front/Back => Sides"),
    "getIntercards": ("info", "Intercards"),
    "protean": ("info", "Protean"),
    "rolePositions": ("info", "Role Positions"),
    "hpTo1Aoe": ("alert", "HP to 1 AOE — Heal!"),
    "drawIn": ("alert", "Draw In"),
    "interrupt": ("alert", "Interrupt!"),
    "stun": ("alert", "Stun!"),
    "stunOrInterruptIfPossible": ("alert", "Stun / Interrupt!"),
    "lookAwayFromSource": ("alarm", "Look Away!"),
    "lookAwayFromTarget": ("alarm", "Look Away!"),
    "earthshaker": ("alert", "Earthshaker"),
    "meteorOnYou": ("alarm", "Meteor on YOU"),
    "stackPartner": ("info", "Partner Stack"),
    "stackInTower": ("alert", "Stack in Tower"),
    "awayFrom": ("alert", "Move Away"),
    "goMiddle": ("info", "Go Middle"),
    "stackMarker": ("info", "Stack"),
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
            m_p1 = re.search(r"\b(?:param1|data0)\s*:\s*['\"]([0-9A-Fa-f]+)['\"]", body)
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


def extract_trigger_objects(source_text: str, array_key: str = "triggers") -> List[str]:
    """Extracts top-level `{ ... }` objects inside `<array_key>: [ ... ]`."""
    m = re.search(rf"\b{re.escape(array_key)}\s*:\s*\[", source_text)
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


def strip_typescript(code: str) -> str:
    """
    Pure-Python TypeScript-to-ES6 stripper tailored to cactbot raidboss `.ts` files.
    Preserves strings, template literals, regex literals, and comments while removing:
      - `import ...` statements
      - `interface ... { ... }` and `type ... = ...;` declarations
      - `export ` / `export default ` modifiers
      - `as const` and `as <Type>` assertions
      - Postfix non-null assertions (`expr!`) without touching `!=`, `!==`, or prefix `!expr`
      - Variable/parameter/return type annotations (`const x: T =`, `(a: T, b?: U): R =>`)
      - Generic call arguments (`new Set<T>()`, `new Map<K, V>()`, `Array<T>()`)
    """
    # 1. Strip import lines/blocks (top-level)
    code = re.sub(r"(?m)^\s*import\s+[\s\S]*?\bfrom\s+['\"][^'\"]+['\"]\s*;?\s*$", "", code)
    code = re.sub(r"(?m)^\s*import\s+['\"][^'\"]+['\"]\s*;?\s*$", "", code)

    # 2. Remove `export interface ... { ... }`, `export type ... = ...;`, and convert TS `enum` -> JS object
    out_parts: List[str] = []
    i = 0
    n = len(code)

    def skip_balanced(src: str, pos: int, open_ch: str, close_ch: str) -> int:
        depth = 0
        s_len = len(src)
        in_s: Optional[str] = None
        while pos < s_len:
            c = src[pos]
            if in_s:
                if c == "\\":
                    pos += 2
                    continue
                if c == in_s:
                    in_s = None
                pos += 1
                continue
            if c == "/" and pos + 1 < s_len and src[pos + 1] == "/":
                nl = src.find("\n", pos)
                pos = s_len if nl == -1 else nl + 1
                continue
            if c == "/" and pos + 1 < s_len and src[pos + 1] == "*":
                end = src.find("*/", pos + 2)
                pos = s_len if end == -1 else end + 2
                continue
            if c in ("'", '"', "`"):
                in_s = c
                pos += 1
                continue
            if c == open_ch:
                depth += 1
            elif c == close_ch:
                depth -= 1
                if depth == 0:
                    return pos + 1
            pos += 1
        return pos

    def convert_enum_body(enum_name: str, body: str) -> str:
        # Convert TS enum to sequential assignments so self-referencing members (e.g. `B = Foo.A | 1`) work!
        body = re.sub(r"//[^\n]*", "", body)
        body = re.sub(r"/\*[\s\S]*?\*/", "", body)
        stmts: List[str] = [f"var {enum_name} = {{}};"]
        next_num = 0
        for item in body.split(","):
            it = item.strip()
            if not it:
                continue
            if "=" in it:
                k, v = it.split("=", 1)
                k, v = k.strip(), v.strip()
                stmts.append(f"{enum_name}.{k} = {v};")
                try:
                    next_num = int(v.replace("_", ""), 0) + 1
                except ValueError:
                    pass
            else:
                stmts.append(f"{enum_name}.{it} = {next_num};")
                next_num += 1
        return " ".join(stmts)

    while i < n:
        m_enum = re.match(r"(?:export\s+)?(?:const\s+)?enum\s+([A-Za-z_][A-Za-z0-9_]*)\s*\{", code[i:])
        if m_enum and (i == 0 or code[i - 1] in "\n\r; "):
            brace_pos = i + m_enum.end() - 1
            end_pos = skip_balanced(code, brace_pos, "{", "}")
            enum_body = code[brace_pos + 1 : end_pos - 1]
            out_parts.append(convert_enum_body(m_enum.group(1), enum_body))
            i = end_pos
            continue
        m_iface = re.match(r"(?:export\s+)?interface\s+[A-Za-z_][A-Za-z0-9_]*[^{]*\{", code[i:])
        if m_iface and (i == 0 or code[i - 1] in "\n\r; "):
            brace_pos = i + m_iface.end() - 1
            i = skip_balanced(code, brace_pos, "{", "}")
            continue
        m_type = re.match(r"(?:export\s+)?type\s+[A-Za-z_][A-Za-z0-9_]*(?:\s*<[^>]*>)?\s*=", code[i:])
        if m_type and (i == 0 or code[i - 1] in "\n\r; "):
            pos = i + m_type.end()
            depth = 0
            in_s: Optional[str] = None
            while pos < n:
                c = code[pos]
                if in_s:
                    if c == "\\":
                        pos += 2
                        continue
                    if c == in_s:
                        in_s = None
                    pos += 1
                    continue
                if c in ("'", '"', "`"):
                    in_s = c
                    pos += 1
                    continue
                if c in "{[(<":
                    depth += 1
                elif c in "}])>":
                    if depth > 0:
                        depth -= 1
                elif c == ";" and depth == 0:
                    pos += 1
                    break
                pos += 1
            i = pos
            continue
        out_parts.append(code[i])
        i += 1
    code = "".join(out_parts)

    # 3. Token-aware pass: protect strings, regexes, and comments, transform only code segments
    segments: List[Tuple[bool, str]] = []  # (is_code, text)
    i = 0
    n = len(code)
    buf: List[str] = []
    prev_non_ws = ""

    def flush_code() -> None:
        if buf:
            segments.append((True, "".join(buf)))
            buf.clear()

    while i < n:
        c = code[i]
        nxt = code[i + 1] if i + 1 < n else ""
        # Line comment
        if c == "/" and nxt == "/":
            flush_code()
            nl = code.find("\n", i)
            end = n if nl == -1 else nl
            segments.append((False, code[i:end]))
            i = end
            continue
        # Block comment
        if c == "/" and nxt == "*":
            flush_code()
            end = code.find("*/", i + 2)
            end = n if end == -1 else end + 2
            segments.append((False, code[i:end]))
            i = end
            continue
        # String or template literal
        if c in ("'", '"', "`"):
            flush_code()
            quote = c
            j = i + 1
            while j < n:
                ch = code[j]
                if ch == "\\":
                    j += 2
                    continue
                if ch == quote:
                    j += 1
                    break
                j += 1
            lit = code[i:j]
            if quote == "`" and "${" in lit:
                # Strip TypeScript non-null `!` inside template literal `${...}` interpolations
                lit = re.sub(
                    r"\$\{([^}]+)\}",
                    lambda m: "${" + re.sub(r"([A-Za-z0-9_$\)\]])!(?!=)", r"\1", m.group(1)) + "}",
                    lit,
                )
            segments.append((False, lit))
            prev_non_ws = quote
            i = j
            continue
        # Regex literal heuristic: `/` after operator/punctuation/return/sync
        if c == "/" and prev_non_ws in ("", "(", "[", "{", ",", ":", ";", "=", "!", "?", "&", "|", "+", "-", "*", "%", "\n"):
            flush_code()
            j = i + 1
            in_class = False
            while j < n:
                ch = code[j]
                if ch == "\\":
                    j += 2
                    continue
                if ch == "[":
                    in_class = True
                elif ch == "]":
                    in_class = False
                elif ch == "/" and not in_class:
                    j += 1
                    while j < n and code[j].isalpha():
                        j += 1
                    break
                elif ch == "\n":
                    break
                j += 1
            segments.append((False, code[i:j]))
            prev_non_ws = "/"
            i = j
            continue

        buf.append(c)
        if not c.isspace():
            prev_non_ws = c
        i += 1
    flush_code()

    # Reassemble with placeholder tokens for non-code segments so regexes operate safely across code!
    placeholders: List[str] = []
    code_only_parts: List[str] = []
    for is_code, seg in segments:
        if is_code:
            code_only_parts.append(seg)
        else:
            idx = len(placeholders)
            placeholders.append(seg)
            code_only_parts.append(f"__AETH_TOK_{idx}__")
    s = "".join(code_only_parts)

    # 4. Strip `export ` prefix on declarations
    s = re.sub(r"\bexport\s+(?=(?:const|let|var|function|async)\b)", "", s)

    # 5. Strip `as const` and `as <Type>` assertions
    s = re.sub(r"\bas\s+const\b", "", s)
    # Strip `as Record<...>` / `as keyof typeof X` / `as SomeType[]` / `as (A | B)`
    s = re.sub(
        r"\bas\s+(?:readonly\s+)?(?:keyof\s+typeof\s+[A-Za-z0-9_$.]+|[A-Za-z_][A-Za-z0-9_$.]*(?:\s*<[^;{}()]*>)?(?:\s*\[\s*\])*|\([^)]*\)(?:\s*\[\s*\])*)",
        "",
        s,
    )
    # Repeat once for chained `as unknown as Foo`
    s = re.sub(
        r"\bas\s+(?:readonly\s+)?(?:keyof\s+typeof\s+[A-Za-z0-9_$.]+|[A-Za-z_][A-Za-z0-9_$.]*(?:\s*<[^;{}()]*>)?(?:\s*\[\s*\])*)",
        "",
        s,
    )

    # 6. Strip generic type args on calls and generic arrow functions:
    #    `new Set<string>(` / `Array<number>(` / `const fn = <T extends Foo>(x) =>`
    s = re.sub(
        r"\b(new\s+[A-Za-z_][A-Za-z0-9_]*|[A-Za-z_][A-Za-z0-9_]*)\s*<[^;<>{}()]+?>\s*\(",
        r"\1(",
        s,
    )
    s = re.sub(r"(=\s*(?:async\s+)?)<[A-Za-z_][^;<>{}()]*>\s*\(", r"\1(", s)

    # 7. Strip type annotations on `const`/`let`/`var` declarations:
    #    e.g. `const foo: Record<string, { prox: 'close' | 'far'; dir: Dir }> =`
    def strip_var_types(text: str) -> str:
        res: List[str] = []
        pos = 0
        t_len = len(text)
        pat = re.compile(
            r"\b(const|let|var)\s+([A-Za-z_$][A-Za-z0-9_$]*|\[[^\]]*\]|\{[^}]*\})\s*:"
        )
        while pos < t_len:
            m = pat.search(text, pos)
            if not m:
                res.append(text[pos:])
                break
            res.append(text[pos : m.start()])
            res.append(f"{m.group(1)} {m.group(2)}")
            # Scan forward across balanced brackets/angles/braces until `=` or `;` or `\n` at depth 0
            scan = m.end()
            d_brace = d_brack = d_paren = d_angle = 0
            while scan < t_len:
                ch = text[scan]
                if ch == "{":
                    d_brace += 1
                elif ch == "}":
                    if d_brace > 0:
                        d_brace -= 1
                elif ch == "[":
                    d_brack += 1
                elif ch == "]":
                    if d_brack > 0:
                        d_brack -= 1
                elif ch == "(":
                    d_paren += 1
                elif ch == ")":
                    if d_paren > 0:
                        d_paren -= 1
                elif ch == "<":
                    d_angle += 1
                elif ch == ">":
                    # Ignore `=>` inside function type annotations
                    if scan > 0 and text[scan - 1] == "=":
                        pass
                    elif d_angle > 0:
                        d_angle -= 1
                elif d_brace == 0 and d_brack == 0 and d_paren == 0 and d_angle == 0:
                    if ch == "=" and (scan + 1 >= t_len or text[scan + 1] != ">"):
                        res.append(" ")
                        break
                    if ch == ";":
                        break
                scan += 1
            pos = scan
        return "".join(res)

    s = strip_var_types(s)

    # 8. Strip parameter & return types on arrow functions and `function foo(...)`
    def strip_fn_params(params_str: str) -> str:
        # Split top-level commas, strip `: Type` on each param (preserving default `= val`)
        parts: List[str] = []
        cur: List[str] = []
        depth = 0
        for ch in params_str:
            if ch in "([{<":
                depth += 1
            elif ch in ")]}>":
                if depth > 0:
                    depth -= 1
            if ch == "," and depth == 0:
                parts.append("".join(cur))
                cur.clear()
            else:
                cur.append(ch)
        if cur:
            parts.append("".join(cur))
        cleaned: List[str] = []
        for p in parts:
            ps = p.strip()
            if not ps:
                continue
            # Parameter like `data: Data`, `matches?: NetMatches['Ability']`, `x = 1`, `{ a, b }: Obj`
            m_p = re.match(r"^(\.\.\.)?([A-Za-z_$][A-Za-z0-9_$]*)\s*\??\s*:", ps)
            if m_p:
                prefix = (m_p.group(1) or "") + m_p.group(2)
                # Keep default value if `=` exists at top level after the type
                rest_p = ps[m_p.end():]
                eq_idx = -1
                d = 0
                for idx_c, ch in enumerate(rest_p):
                    if ch in "([{<":
                        d += 1
                    elif ch in ")]}>":
                        if d > 0:
                            d -= 1
                    elif ch == "=" and d == 0 and (idx_c + 1 >= len(rest_p) or rest_p[idx_c + 1] != ">"):
                        eq_idx = idx_c
                        break
                if eq_idx >= 0:
                    cleaned.append(prefix + " " + rest_p[eq_idx:].strip())
                else:
                    cleaned.append(prefix)
            else:
                cleaned.append(ps)
        return ", ".join(cleaned)

    # Arrow functions: `(params): ReturnType =>` or `(params) =>`
    def strip_arrow_and_named_fns(text: str) -> str:
        # Strip `function name(params): RetType {`
        def repl_named(m: re.Match) -> str:
            return f"{m.group(1)}({strip_fn_params(m.group(2))}) {{"

        text = re.sub(
            r"((?:async\s+)?function\s+[A-Za-z_$][A-Za-z0-9_$]*)\s*(?:<[^>]*>)?\s*\(([^)]*)\)\s*(?::\s*[^{]+?)?\{",
            repl_named,
            text,
        )

        # Strip `(params): RetType =>` where params has `:` or `?` or return type has `:`
        out: List[str] = []
        pos = 0
        t_len = len(text)
        while pos < t_len:
            ch = text[pos]
            if ch == "(":
                # Do NOT treat a function call `foo(...)` as an arrow parameter list!
                prev_idx = pos - 1
                while prev_idx >= 0 and text[prev_idx].isspace():
                    prev_idx -= 1
                is_call = prev_idx >= 0 and (text[prev_idx].isalnum() or text[prev_idx] in "_$)]")
                if is_call and prev_idx >= 4 and text[prev_idx - 4 : prev_idx + 1] == "async":
                    is_call = False
                if is_call and prev_idx >= 5 and text[prev_idx - 5 : prev_idx + 1] == "return":
                    is_call = False
                if not is_call:
                    end_p = skip_balanced(text, pos, "(", ")")
                    inner = text[pos + 1 : end_p - 1]
                    # Scan ahead past optional `: ReturnType` (allowing balanced `{...}` / `<...>` / `(...)`) to `=>`
                    scan = end_p
                    while scan < t_len and text[scan].isspace():
                        scan += 1
                    has_ret = False
                    arrow_end = -1
                    if scan + 1 < t_len and text[scan : scan + 2] == "=>":
                        arrow_end = scan + 2
                    elif scan < t_len and text[scan] == ":":
                        has_ret = True
                        scan += 1
                        d_b = d_k = d_p = d_a = 0
                        while scan < t_len:
                            c2 = text[scan]
                            if c2 == "{":
                                d_b += 1
                            elif c2 == "}":
                                if d_b > 0:
                                    d_b -= 1
                            elif c2 == "[":
                                d_k += 1
                            elif c2 == "]":
                                if d_k > 0:
                                    d_k -= 1
                            elif c2 == "(":
                                d_p += 1
                            elif c2 == ")":
                                if d_p > 0:
                                    d_p -= 1
                            elif c2 == "<":
                                d_a += 1
                            elif c2 == ">":
                                if scan > 0 and text[scan - 1] == "=" and d_b == 0 and d_k == 0 and d_p == 0 and d_a == 0:
                                    arrow_end = scan + 1
                                    break
                                elif d_a > 0:
                                    d_a -= 1
                            elif d_b == 0 and d_k == 0 and d_p == 0 and d_a == 0 and c2 in ";,":
                                break
                            scan += 1
                    if arrow_end > 0 and (":" in inner or "?" in inner or has_ret):
                        if ";" not in inner and not inner.strip().startswith("{"):
                            out.append(f"({strip_fn_params(inner)}) =>")
                            pos = arrow_end
                            continue
            out.append(ch)
            pos += 1
        return "".join(out)

    s = strip_arrow_and_named_fns(s)

    # 9. Strip postfix TypeScript non-null assertions `!` (never touching `!=`, `!==`, or prefix `!x`)
    #    Valid non-null `!` immediately follows `)`, `]`, or identifier char and is not followed by `=`
    prev = None
    while prev != s:
        prev = s
        s = re.sub(r"([A-Za-z0-9_$\)\]])!(?!=)", r"\1", s)

    # 10. Restore protected non-code tokens (strings, regexes, comments)
    s = re.sub(r"__AETH_TOK_(\d+)__", lambda m: placeholders[int(m.group(1))], s)
    return s


def extract_js_preamble_and_init(source_text: str) -> Optional[str]:
    """
    Extracts all top-level helper constants, maps, and functions defined before `triggerSet`
    plus `initData` from inside `triggerSet`, transpiled cleanly from TypeScript to ES6.
    """
    parts: List[str] = []
    m_ts = re.search(r"\b(?:const|let|var)\s+triggerSet\b|Options\.Triggers\.push\s*\(", source_text)
    if m_ts and m_ts.start() > 0:
        header = source_text[: m_ts.start()].strip()
        # Unwrap outer IIFE `(() => { ...` or `(function() { ...` used in cactbot_user files
        header = re.sub(r"^(?://[^\n]*\n|\s)*\(\s*(?:\(\s*\)\s*=>|function\s*\(\s*\))\s*\{\s*", "", header)
        # Avoid redeclaring runtime shim `UnreachableCode` or shadowing real `callOverlayHandler`
        header = re.sub(
            r"\bclass\s+UnreachableCode\b[^{]*\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}",
            "",
            header,
        )
        header = re.sub(
            r"\b(?:const|let|var)\s+callOverlayHandler\s*=\s*\([^)]*\)\s*=>\s*\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}\s*;?",
            "",
            header,
        )
        header = re.sub(r"\bconst\s+callOverlayHandler\s*=", "var callOverlayHandler =", header)
        if header:
            cleaned_header = strip_typescript(header).strip()
            if cleaned_header:
                parts.append(cleaned_header)

    # Extract `initData: () => { ... }` or `initData: () => ({ ... })` from triggerSet
    m_init = re.search(r"\binitData\s*:\s*(\([^)]*\)\s*(?::[^=]+)?=>\s*)", source_text)
    if m_init:
        body_start = m_init.end()
        if body_start < len(source_text):
            open_ch = source_text[body_start]
            if open_ch in ("{", "("):
                close_ch = "}" if open_ch == "{" else ")"
                depth = 0
                pos = body_start
                in_s: Optional[str] = None
                while pos < len(source_text):
                    c = source_text[pos]
                    if in_s:
                        if c == "\\":
                            pos += 2
                            continue
                        if c == in_s:
                            in_s = None
                        pos += 1
                        continue
                    if c in ("'", '"', "`"):
                        in_s = c
                        pos += 1
                        continue
                    if c == open_ch:
                        depth += 1
                    elif c == close_ch:
                        depth -= 1
                        if depth == 0:
                            pos += 1
                            break
                    pos += 1
                init_fn_src = m_init.group(1) + source_text[body_start:pos]
                cleaned_init = strip_typescript(init_fn_src).strip()
                parts.append(f"var __aetherInitData = {cleaned_init}; __aetherResetData();")

    combined = "\n".join(p for p in parts if p)
    return combined if combined else None


def extract_const_hex_symbols(source_text: str) -> Tuple[Dict[str, List[str]], Dict[Tuple[str, str], str]]:
    """
    Extracts top-level hex constants:
      - `syms[name] = [HEX, ...]` for scalar hex consts, hex arrays, and hex-keyed objects
      - `prop_map[(objName, key)] = HEX` for string-valued objects like `headMarkerData = { vidohunir: '023A' }`
    """
    syms: Dict[str, List[str]] = {}
    prop_map: Dict[Tuple[str, str], str] = {}
    for m in re.finditer(r"\bconst\s+([A-Za-z_][A-Za-z0-9_]*)\s*=\s*['\"]([0-9A-Fa-f]{1,8})['\"]", source_text):
        syms[m.group(1)] = [m.group(2).upper()]
    for m in re.finditer(r"\bconst\s+([A-Za-z_][A-Za-z0-9_]*)\s*(?::[^=]+)?=\s*\[([^\]]+)\]", source_text, re.DOTALL):
        ids = parse_hex_list(m.group(2))
        if ids:
            syms[m.group(1)] = ids
    for m in re.finditer(r"\bconst\s+([A-Za-z_][A-Za-z0-9_]*)\s*(?::[^=]+)?=\s*\{([^}]+)\}", source_text, re.DOTALL):
        obj_name = m.group(1)
        body = m.group(2)
        keys = [
            (k1 or k2).upper()
            for k1, k2 in re.findall(r"(?:['\"]([0-9A-Fa-f]{2,8})['\"]|\b([0-9A-Fa-f]{3,8}))\s*:", body)
        ]
        if keys:
            syms[obj_name] = list(dict.fromkeys(keys))
        # Also collect named properties pointing to hex strings (e.g. 'vidohunir': '023A')
        vals: List[str] = []
        for km in re.finditer(r"(?:['\"]([A-Za-z0-9_]+)['\"]|\b([A-Za-z_][A-Za-z0-9_]*))\s*:\s*['\"]([0-9A-Fa-f]{2,8})['\"]", body):
            k = km.group(1) or km.group(2)
            v = km.group(3).upper()
            prop_map[(obj_name, k)] = v
            vals.append(v)
        if vals and obj_name not in syms:
            syms[obj_name] = list(dict.fromkeys(vals))
    # Also resolve `const foo = Object.keys(bar)` or `const foo = [...bar, 'ABCD']`
    for m in re.finditer(r"\bconst\s+([A-Za-z_][A-Za-z0-9_]*)\s*(?::[^=]+)?=\s*Object\.(?:keys|values)\(\s*([A-Za-z_][A-Za-z0-9_]*)\s*\)", source_text):
        if m.group(2) in syms:
            syms[m.group(1)] = syms[m.group(2)]
    return syms, prop_map


def resolve_id_expr(
    expr: str,
    syms: Dict[str, List[str]],
    prop_map: Optional[Dict[Tuple[str, str], str]] = None,
) -> Tuple[List[str], Optional[str]]:
    """Resolves hex literal(s), regex pattern, const symbol, `obj['key']` / `obj.key`, or `Object.keys/values(...)`."""
    pmap = prop_map or {}
    # Direct regex string like 'ABA[EF]' or '1234|5678'
    m_re = re.match(r"^\s*['\"]([^'\"]*[\[\(\|\.\?\+][^'\"]*)['\"]\s*$", expr)
    if m_re:
        return [], m_re.group(1)
    # Object.keys(foo) or Object.values(foo)
    m_keys = re.search(r"Object\.(?:keys|values)\(\s*([A-Za-z_][A-Za-z0-9_]*)\s*\)", expr)
    if m_keys and m_keys.group(1) in syms:
        return syms[m_keys.group(1)], None
    ids: List[str] = []
    # Resolve obj['key'] or obj.key lookups first
    for mp in re.finditer(r"\b([A-Za-z_][A-Za-z0-9_]*)(?:\[\s*['\"]([A-Za-z0-9_]+)['\"]\s*\]|\.([A-Za-z_][A-Za-z0-9_]*))", expr):
        obj_n = mp.group(1)
        key_n = mp.group(2) or mp.group(3)
        if (obj_n, key_n) in pmap:
            ids.append(pmap[(obj_n, key_n)])
    if ids:
        # Also include any bare hex literals in the same array expression
        ids.extend(parse_hex_list(expr))
        return list(dict.fromkeys(ids)), None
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
    prop_map: Optional[Dict[Tuple[str, str], str]] = None,
) -> Tuple[Optional[Dict[str, Any]], Optional[Dict[str, Any]]]:
    """
    Compiles a single cactbot trigger object literal to IR.
    Returns `(native_trigger, js_trigger)`:
      - `native_trigger`: pure zero-JS declarative trigger.
      - `js_trigger`: O(1)-guarded trigger whose transpiled ES6 JS object literal runs lazily in
        Apple JavaScriptCore / pure-Rust boa_engine only when its `lineType` + ID filter matches.
    """
    syms = const_syms or {}
    pmap = prop_map or {}
    m_id = re.search(r"\bid\s*:\s*(?:'((?:\\.|[^'\\])+)'|\"((?:\\.|[^\"\\])+)\")", block)
    m_type = re.search(r"\btype\s*:\s*['\"]([A-Za-z0-9_]+)['\"]", block)
    if not m_id or not m_type:
        return None, None

    raw_id = m_id.group(1) if m_id.group(1) is not None else m_id.group(2)
    trig_id = raw_id.replace("\\'", "'").replace('\\"', '"')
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
        val_pat = r"(\[[^\]]+\]|Object\.(?:keys|values)\([^)]+\)|[A-Za-z_][A-Za-z0-9_]*(?:\[[^\]]+\]|\.[A-Za-z0-9_]+)?|['\"][^'\"]+['\"])"
        m_ids = re.search(rf"\bid\s*:\s*{val_pat}", nr_body)
        if m_ids:
            ids, id_re = resolve_id_expr(m_ids.group(1), syms, pmap)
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
        m_eids = re.search(rf"\beffectId\s*:\s*{val_pat}", nr_body)
        if m_eids:
            eids, eid_re = resolve_id_expr(m_eids.group(1), syms, pmap)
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
        js_src = strip_typescript(block)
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
                    rf"\b{re.escape(key_name)}\s*:\s*\{{\s*en\s*:\s*(?:'((?:\\.|[^'\\])+)'|\"((?:\\.|[^\"\\])+)\")",
                    block,
                    re.DOTALL,
                )
                if m_os:
                    level = lvl_name
                    raw_en = m_os.group(1) if m_os.group(1) is not None else m_os.group(2)
                    text = raw_en.replace("\\'", "'").replace('\\"', '"')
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


def compile_timeline_trigger_block(block: str) -> Optional[Dict[str, Any]]:
    """Compiles a `timelineTriggers` entry (`regex`, `beforeSeconds`, `response`/text)."""
    m_id = re.search(r"\bid\s*:\s*(?:'((?:\\.|[^'\\])+)'|\"((?:\\.|[^\"\\])+)\")", block)
    if not m_id:
        return None
    raw_id = m_id.group(1) if m_id.group(1) is not None else m_id.group(2)
    trig_id = raw_id.replace("\\'", "'").replace('\\"', '"')

    if re.search(r"\bcondition\s*:\s*false\b", block):
        return None

    m_re = re.search(r"\bregex\s*:\s*/((?:\\/|[^/\n])+)/([a-z]*)", block)
    if not m_re:
        return None
    pattern = m_re.group(1)
    flags = m_re.group(2)
    if "i" in flags:
        pattern = f"(?i){pattern}"

    before_sec = 4.0
    m_bef = re.search(r"\bbeforeSeconds\s*:\s*(\d+(?:\.\d+)?)", block)
    if m_bef:
        before_sec = float(m_bef.group(1))

    suppress = 0.0
    m_sup = re.search(r"\bsuppressSeconds\s*:\s*(\d+(?:\.\d+)?)", block)
    if m_sup:
        suppress = float(m_sup.group(1))

    duration = 4.0
    m_dur = re.search(r"\bdurationSeconds\s*:\s*(\d+(?:\.\d+)?)", block)
    if m_dur:
        duration = float(m_dur.group(1))

    level: Optional[str] = None
    text: Optional[str] = None
    m_resp = re.search(r"\bresponse\s*:\s*Responses\.([A-Za-z0-9_]+)\s*\(\s*(?:['\"]([a-z]+)['\"])?\s*\)", block)
    if m_resp and m_resp.group(1) in RESPONSES_MAP:
        default_lvl, default_txt = RESPONSES_MAP[m_resp.group(1)]
        level = m_resp.group(2) if m_resp.group(2) in ("alarm", "alert", "info") else default_lvl
        text = default_txt
    else:
        for lvl_key, lvl_name in [("alarmText", "alarm"), ("alertText", "alert"), ("infoText", "info")]:
            m_fn = re.search(rf"\b{lvl_key}\s*:\s*([^,\n]+)", block)
            if not m_fn:
                continue
            rhs = m_fn.group(1).strip()
            m_out = re.search(r"output\.([A-Za-z0-9_]+)!?\s*\(\s*\)", rhs)
            if m_out:
                key_name = m_out.group(1)
                m_os = re.search(
                    rf"\b{re.escape(key_name)}\s*:\s*\{{\s*en\s*:\s*(?:'((?:\\.|[^'\\])+)'|\"((?:\\.|[^\"\\])+)\")",
                    block,
                    re.DOTALL,
                )
                if m_os:
                    level = lvl_name
                    raw_en = m_os.group(1) if m_os.group(1) is not None else m_os.group(2)
                    text = raw_en.replace("\\'", "'").replace('\\"', '"')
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

    if not level or not text:
        return None

    return {
        "id": trig_id,
        "regex": pattern,
        "beforeSeconds": before_sec,
        "suppressSeconds": suppress,
        "level": level,
        "text": text,
        "tts": text,
        "durationSeconds": duration,
    }


def compile_zone_file_multi(
    code_path: Path,
    zone_map: Dict[str, int],
    source_tag: str,
) -> List[Dict[str, Any]]:
    text = code_path.read_text(encoding="utf-8", errors="replace")

    # Resolve zoneId (single scalar or array of ZoneIds)
    resolved_zones: List[Tuple[int, str]] = []
    default_name = code_path.stem.replace("_", " ").replace("-", " ").title()

    m_zid_arr = re.search(r"\bzoneId\s*:\s*\[([^\]]+)\]", text, re.S)
    if m_zid_arr:
        arr_body = m_zid_arr.group(1)
        seen_ids: set = set()
        for m_sym in re.finditer(r"ZoneId\.([A-Za-z0-9_]+)", arr_body):
            sym = m_sym.group(1)
            if sym in zone_map:
                zid = zone_map[sym]
                if zid not in seen_ids:
                    seen_ids.add(zid)
                    zname = re.sub(r"(?<!^)([A-Z])", r" \1", sym).replace("_", " ")
                    resolved_zones.append((zid, zname))
        for m_num in re.finditer(r"(?<![A-Za-z0-9_.])(\d+)(?![A-Za-z0-9_])", arr_body):
            zid = int(m_num.group(1))
            if zid > 0 and zid not in seen_ids:
                seen_ids.add(zid)
                resolved_zones.append((zid, default_name))
    else:
        m_zid_fallback = re.search(r"\bzoneId\s*:\s*ZoneId\.([A-Za-z0-9_]+)\s*\?\?\s*(\d+)", text)
        if m_zid_fallback:
            zid = int(m_zid_fallback.group(2))
            zname = re.sub(r"(?<!^)([A-Z])", r" \1", m_zid_fallback.group(1))
            resolved_zones.append((zid, zname))
        else:
            m_zid_sym = re.search(r"\bzoneId\s*:\s*ZoneId\.([A-Za-z0-9_]+)", text)
            if m_zid_sym and m_zid_sym.group(1) in zone_map:
                zid = zone_map[m_zid_sym.group(1)]
                zname = re.sub(r"(?<!^)([A-Z])", r" \1", m_zid_sym.group(1))
                resolved_zones.append((zid, zname))
            else:
                m_zid_num = re.search(r"\bzoneId\s*:\s*(\d+)", text)
                if m_zid_num:
                    resolved_zones.append((int(m_zid_num.group(1)), default_name))

    if not resolved_zones:
        return []

    # Resolve timelineFile
    timeline_entries: List[Dict[str, Any]] = []
    m_tl = re.search(r"\btimelineFile\s*:\s*['\"]([^'\"]+)['\"]", text)
    if m_tl:
        tl_path = code_path.parent / m_tl.group(1)
        timeline_entries = parse_timeline_file(tl_path)

    # Extract full transpiled ES6 top-level preamble (maps, helpers, constants) + initData()
    js_preamble = extract_js_preamble_and_init(text)

    const_syms, prop_map = extract_const_hex_symbols(text)

    # Compile triggers (pure-native + O(1)-guarded JavaScriptCore triggers)
    blocks = extract_trigger_objects(text)
    compiled_triggers: List[Dict[str, Any]] = []
    js_triggers: List[Dict[str, Any]] = []
    unsupported_count = 0
    for blk in blocks:
        trig, js_trig = compile_trigger_block(blk, const_syms, prop_map)
        if trig:
            compiled_triggers.append(trig)
        elif js_trig:
            js_triggers.append(js_trig)
        else:
            unsupported_count += 1

    # Compile timelineTriggers (fires `beforeSeconds` ahead of matching timeline bars)
    tl_blocks = extract_trigger_objects(text, "timelineTriggers")
    compiled_tl_triggers: List[Dict[str, Any]] = []
    for tblk in tl_blocks:
        ttrig = compile_timeline_trigger_block(tblk)
        if ttrig:
            compiled_tl_triggers.append(ttrig)

    if not compiled_triggers and not js_triggers and not compiled_tl_triggers and not timeline_entries:
        return []

    merge_upstream = bool(re.search(r"\bmergeWithUpstream\s*:\s*true\b", text)) or len(resolved_zones) > 1
    override_tl = bool(re.search(r"\boverrideTimelineFile\s*:\s*true\b", text))

    results: List[Dict[str, Any]] = []
    for zid, zname in resolved_zones:
        result: Dict[str, Any] = {
            "zoneId": zid,
            "zoneName": zname,
            "source": source_tag,
            "totalTriggers": len(blocks),
            "compiledTriggers": len(compiled_triggers),
            "jsTriggerCount": len(js_triggers),
            "hasComplexTriggers": unsupported_count > 0,
            "triggers": list(compiled_triggers),
            "jsTriggers": list(js_triggers),
            "timeline": list(timeline_entries),
        }
        if compiled_tl_triggers:
            result["timelineTriggers"] = list(compiled_tl_triggers)
        if js_preamble:
            result["jsPreamble"] = js_preamble
        if merge_upstream:
            result["_mergeWithUpstream"] = True
        if override_tl:
            result["_overrideTimelineFile"] = True
        results.append(result)
    return results


def compile_zone_file(
    code_path: Path,
    zone_map: Dict[str, int],
    source_tag: str,
) -> Optional[Dict[str, Any]]:
    res = compile_zone_file_multi(code_path, zone_map, source_tag)
    return res[0] if res else None


def merge_zone_ir(base: Dict[str, Any], overlay: Dict[str, Any]) -> Dict[str, Any]:
    """
    Merge an additive overlay zone (mergeWithUpstream: true) onto an existing base zone.
    Preserves all upstream triggers, timelineTriggers, preamble/initData, and timeline unless explicitly overridden by ID or timelineFile.
    Safe and idempotent when the same overlay is loaded from both bundled and user directories.
    """
    overlay_ids = {t["id"] for t in overlay.get("triggers", [])} | {
        t["id"] for t in overlay.get("jsTriggers", [])
    }
    merged_triggers = [t for t in base.get("triggers", []) if t["id"] not in overlay_ids] + list(
        overlay.get("triggers", [])
    )
    merged_js = [t for t in base.get("jsTriggers", []) if t["id"] not in overlay_ids] + list(
        overlay.get("jsTriggers", [])
    )

    overlay_tl_ids = {t["id"] for t in overlay.get("timelineTriggers", [])}
    merged_tl_triggers = [
        t for t in base.get("timelineTriggers", []) if t["id"] not in overlay_tl_ids
    ] + list(overlay.get("timelineTriggers", []))

    base_pre = base.get("jsPreamble") or ""
    over_pre = overlay.get("jsPreamble") or ""
    if base_pre and over_pre:
        merged_pre = base_pre if over_pre in base_pre else f"{base_pre}\n{over_pre}"
    else:
        merged_pre = base_pre or over_pre

    use_overlay_tl = bool(overlay.get("timeline")) and (
        overlay.get("_overrideTimelineFile") or not base.get("timeline")
    )
    merged_tl = overlay["timeline"] if use_overlay_tl else base.get("timeline", [])

    base_src = base.get("source", "")
    over_src = overlay.get("source", "")
    merged_src = base_src if (not over_src or over_src in base_src.split("+")) else f"{base_src}+{over_src}"

    merged: Dict[str, Any] = {
        "zoneId": base["zoneId"],
        "zoneName": base.get("zoneName") or overlay.get("zoneName", ""),
        "source": merged_src,
        "totalTriggers": len(merged_triggers) + len(merged_js),
        "compiledTriggers": len(merged_triggers),
        "jsTriggerCount": len(merged_js),
        "hasComplexTriggers": bool(base.get("hasComplexTriggers") or overlay.get("hasComplexTriggers")),
        "triggers": merged_triggers,
        "jsTriggers": merged_js,
        "timeline": merged_tl,
    }
    if merged_tl_triggers:
        merged["timelineTriggers"] = merged_tl_triggers
    if merged_pre:
        merged["jsPreamble"] = merged_pre
    return merged


def apply_zone_entry(zones_by_id: Dict[int, Dict[str, Any]], z: Dict[str, Any]) -> None:
    zid = z["zoneId"]
    if z.get("_mergeWithUpstream") and zid in zones_by_id:
        zones_by_id[zid] = merge_zone_ir(zones_by_id[zid], z)
    else:
        cleaned = {k: v for k, v in z.items() if not k.startswith("_")}
        zones_by_id[zid] = cleaned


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
                    for z in compile_zone_file_multi(ts_path, zone_map, f"cactbot-{exp}"):
                        zid = z["zoneId"]
                        if zid in zones_by_id:
                            zones_by_id[zid] = merge_zone_ir(zones_by_id[zid], z)
                        else:
                            zones_by_id[zid] = {k: v for k, v in z.items() if not k.startswith("_")}

    # 2. Scan repository-bundled custom Dawntrail triggers (cactbot-user/raidboss/)
    bundled_dir = Path(args.bundled_user_dir) if args.bundled_user_dir else None
    if bundled_dir and bundled_dir.is_dir():
        for js_path in sorted(bundled_dir.glob("*.js")):
            for z in compile_zone_file_multi(js_path, zone_map, "aether_bundled"):
                apply_zone_entry(zones_by_id, z)

    # 3. Scan user's local IINACT/ACT cactbot_user/raidboss/ (highest precedence)
    user_dir = Path(args.user_dir) if args.user_dir else None
    if user_dir and user_dir.is_dir():
        for js_path in sorted(user_dir.glob("*.js")):
            for z in compile_zone_file_multi(js_path, zone_map, "cactbot_user"):
                apply_zone_entry(zones_by_id, z)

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
