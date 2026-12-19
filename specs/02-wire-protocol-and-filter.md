# 02 — Wire Protocol & Zero-Regex Pre-Filter Specification

## 1. OverlayPlugin WebSocket Wire Protocol

Verified against cactbot's `resources/overlay_plugin_api.ts` and `resources/netlog_defs.ts`, and confirmed against the user's live IINACT configuration (`~/Library/Application Support/XIV on Mac/pluginConfigs/IINACT/RainbowMage.OverlayPlugin.config.json`: `WSServerIP = 127.0.0.1`, `WSServerPort = 10501`, `WSServerRunning = true`).

### 1.1 Connection URL Convention
- **Cactbot overlays:** `?OVERLAY_WS=ws://127.0.0.1:10502/ws` (filtered)
- **Modern unfiltered overlays:** `?OVERLAY_WS=ws://127.0.0.1:10502/ws/raw` (unfiltered)
- **Legacy OverlayPlugin / Kagerou overlays:** `?HOST_PORT=ws://127.0.0.1:10502` (no path component; Kagerou appends `/MiniParse`, which both `aether-proxy` and `BuiltInProxy` forward unfiltered to upstream `ws://127.0.0.1:10501/MiniParse`; `/BeforeLogLineRead` is likewise forwarded unfiltered)
- **Same-origin HTTP reverse proxy (`/remote/<host>/<path>`):** Both Rust `aether-proxy` (`reqwest` + `rustls-tls`) and Swift `BuiltInProxy` proxy `https://<host>/<path>` over `http://127.0.0.1:10502/remote/<host>/<path>` with a bounded 16 MB in-memory cache so `WKWebView` connects to `ws://127.0.0.1:10502/ws` without WebKit Mixed Content blocking.

### 1.2 Client → Upstream Messages (Always Forwarded Untouched)
Overlays send JSON frames over WebSocket:
- Event subscription: `{"call":"subscribe","events":["LogLine","ChangeZone","PartyChanged","ChangePrimaryPlayer",...]}`
- RPC handler calls: `{"call":"cactbotLoadUser","overlayName":"raidboss","rseq":0}`
- Combatant queries / TTS / storage: `{"call":"getCombatants","rseq":1}`, `{"call":"cactbotSay","text":"...","rseq":2}`, `{"call":"loadData",...}`

**Invariant:** Every Client → Upstream message (Text, Binary, Ping, Pong, Close) MUST be forwarded verbatim without inspection or mutation.

### 1.3 Upstream → Client Messages
IINACT sends two categories of JSON frames:
1. **Non-`LogLine` frames (ALWAYS forwarded untouched):**
   - RPC replies containing `"rseq"`: `{"rseq":0,"userLocation":"..."}`
   - Structured events: `ChangeZone`, `ChangePrimaryPlayer`, `PartyChanged`, `CombatData`, `EnmityTargetData`, `onPlayerChangedEvent`, `onUserFileChanged`, etc.
2. **`LogLine` event frames (filtered on `/ws`, untouched on `/ws/raw`):**
   ```json
   {
     "type": "LogLine",
     "line": ["20", "2026-12-19T13:15:19.100+07:00", "40001438", "Eye of the Scorpion", "BF00", "Eyes on Me", "..."],
     "rawLine": "20|2026-12-19T13:15:19.100+07:00|40001438|Eye of the Scorpion|BF00|Eyes on Me|..."
   }
   ```

### 1.4 Fast-Path Detection Rule
Before parsing JSON on any Upstream → Client text frame:
1. Check substring `text.contains("\"LogLine\"")`. If `false`, immediately return `(forward: true, wasLogLine: false)` — zero JSON parsing overhead for `CombatData`, `rseq` responses, and non-log events.
2. Parse JSON and verify `obj["type"] == "LogLine"`. If not (or parse fails), return `(forward: true, wasLogLine: false)` (fail-open).
3. Extract up to the first 6 fields from `obj["line"]` (array of strings) or, if absent, split `obj["rawLine"]` by `'|'` taking the first 6 fields.
4. Evaluate `should_forward_log_fields(&fields)`.

---

## 2. Authoritative Pre-Filter Rules

### 2.1 Player Entity ID Rule
In FFXIV network memory and ACT logs, entity IDs are 8-character uppercase hex strings:
- **Players:** `10xxxxxx` (`len == 8 && starts_with("10")`)
- **Bosses / NPCs / Adds / Invisible Mechanic Actors:** `40xxxxxx`
- **Environment / System:** `E0000000` (or empty)

```
is_player_id(id) := (id.len == 8) && id.starts_with("10")
```

### 2.2 Kept Player Raid-Utility Abilities (`KEPT_PLAYER_ABILITIES`)
Even though player-sourced `21`/`22` lines are dropped, cactbot triggers occasionally watch defensive/hate/interrupt utility skills. These exact hex ability IDs MUST be kept even when `sourceId` is a player:

| Ability ID (Hex) | Skill Name |
| :--- | :--- |
| `1D6D` | Provoke |
| `1D71` | Shirk |
| `1D6F` | Reprisal |
| `1D7D` | Feint |
| `1D88` | Addle |
| `1D72` | Interject |
| `1D7F` | Head Graze |

### 2.3 Kept System / Boss Chat Codes (`KEPT_CHAT_CODES`)
On line type `00` (`00|ts|chatCode|speaker|text`), player chat (Say, Party, FC, Novice Network, etc.) is dropped, while the following game/system/NPC codes MUST be kept:

| Chat Code | Purpose |
| :--- | :--- |
| `0839` | Arena seal/unseal & duty system messages |
| `0044` | NPC / boss dialogue |
| `0039` | System messages |
| `003D` | NPC dialogue |
| `00B9` | Boss emote / dialogue |
| `0038` | Echo (`/e`, used for custom triggers & cactbot test commands) |
| `003E` | Loot / system notices |
| `083B` | Instance system messages |
| `001D` | Custom emotes (used by Middle La Noscea test timeline `/poke`) |

### 2.4 Line-Type Decision Table (`should_forward_log_fields`)

| ACT Code | Name | Rule | Rationale |
| :--- | :--- | :--- | :--- |
| `24` | `NetworkDoT` | **DROP** | High-frequency 3s DoT/HoT ticks; unused by raidboss |
| `31` | `NetworkGauge` | **DROP** | Player job gauge updates; unused by raidboss |
| `37` | `NetworkEffectResult` | **DROP** | Redundant post-action HP/MP confirmation packets |
| `38` | `StatusEffect` | **DROP** | Periodic full status-list snapshots |
| `39` | `NetworkUpdateHP` | **DROP** | Constant HP/MP/position ticks |
| `42` | `StatusList3` | **DROP** | Periodic extra status snapshots |
| `250` | `ProcessInfo` | **DROP** | ACT diagnostic telemetry |
| `251` | `Debug` | **DROP** | ACT debug output |
| `252` | `PacketDump` | **DROP** | Raw packet dumps |
| `270` | `ActorMove` | **DROP** | Continuous movement packets (huge volume, unused by raidboss) |
| `00` | `GameLog` / Chat | **KEEP** iff `fields[2] ∈ KEPT_CHAT_CODES` | Preserves seal/unseal, boss dialogue, `/e`, test emotes; drops player chat |
| `20` | `StartsUsing` | **KEEP** iff `!is_player_id(fields[2])` | Drops player spell casts; keeps 100% of boss/NPC cast bars |
| `21`, `22` | `Ability` / `AOEAbility` | **KEEP** if `!is_player_id(fields[2])` OR `fields[4] ∈ KEPT_PLAYER_ABILITIES` | Drops player rotations/auto-attacks; keeps 100% of boss/NPC hits + utility skills |
| `26`, `30` | `GainsEffect` / `LosesEffect` | **KEEP** iff `!is_player_id(fields[5])` | `fields[5]` is `sourceId`; drops player buffs/heals, keeps all boss/environment debuffs & mechanics (even when `targetId` is a player!) |
| `261` | `CombatantMemory` | **DROP** iff `fields[2] == "Change"` AND `is_player_id(fields[3])` | Drops high-frequency player memory `Change` spam; keeps `Add`/`Remove` and all NPC memory updates |
| `263`, `264` | `StartsUsingExtra` / `AbilityExtra` | **KEEP** iff `!is_player_id(fields[2])` | Keeps boss cast facing/position metadata; drops player metadata |
| `271` | `ActorSetPos` | **KEEP** iff `!is_player_id(fields[2])` | Keeps boss teleports/repositioning; drops player position snaps |
| **All other codes** | `01`, `02`, `03`, `04`, `11`, `12`, `25`, `27`, `33`, `34`, `35`, `41`, `257`, `260`, `266`, `267`, `268`, `269`, `272`, `273`, `274`, etc. | **ALWAYS KEEP** (fail-open default) | Forward-compatible with future Dawntrail/8.0 ACT line types |

---

## 3. Parity Contract (Rust ↔ Swift)

Both proxy implementations MUST implement the exact decision table above:
- **Rust canonical implementation:** [`proxy/src/filter.rs`](../proxy/src/filter.rs) (`should_forward_log_fields`, `should_forward_raw_line`, `evaluate_ws_message`)
- **Swift fallback implementation:** [`macos/Sources/BuiltInProxy.swift`](../macos/Sources/BuiltInProxy.swift) (`LogFilter`)

Whenever any rule changes, both files and this specification MUST be updated together in the same commit.

---

## 4. Telemetry Contract (`/stats` & `/health`)

### `GET /health`
- Status: `200 OK`, `Content-Type: text/plain`, CORS `*`
- Body: `ok`

### `GET /stats`
- Status: `200 OK`, `Content-Type: application/json`, CORS `*`
- Schema:
  ```json
  {
    "upstream": "ws://127.0.0.1:10501/ws",
    "upstream_reachable": true,
    "active_clients": 1,
    "total_log_lines": 359147,
    "forwarded_log_lines": 19089,
    "dropped_log_lines": 340058,
    "drop_ratio_pct": 94.7
  }
  ```
- Note: `total_log_lines`, `forwarded_log_lines`, and `dropped_log_lines` count only filtered `/ws` `LogLine` events (`dropped + forwarded == total`). Non-`LogLine` messages and `/ws/raw` traffic do not skew the filter ratio.

---

## 5. Verified Real-Log Benchmarks

Measured across 18 real Dawntrail combat logs (~2.03M lines total) from the user's XIV on Mac IINACT session archives:

| Encounter Type | Example Log | Total Lines | Forwarded | Dropped | Drop % | Boss Casts (`20`) Kept | Mechanics (`27/33/35/257/260/266/267/273/274`) Kept |
| :--- | :--- | ---: | ---: | ---: | ---: | :---: | :---: |
| 24-Man Alliance Raid | *San d'Oria: The Second Walk* (`20260117`) | 359,147 | 19,089 | 340,058 | **94.7%** | 693 / 693 (100%) | 880 / 880 (100%) |
| 24-Man Alliance Raid | *San d'Oria: The Second Walk* (`20250907`) | 449,084 | 30,700 | 418,384 | **93.2%** | 891 / 891 (100%) | 1,050 / 1,050 (100%) |
| 8-Man Raid | *AAC Light-heavyweight M3* (`20250425`) | 76,066 | 6,768 | 69,298 | **91.1%** | 343 / 343 (100%) | 237 / 237 (100%) |
| 8-Man Trial | *The Windward Wilds* (`20251011`) | 44,888 | 5,174 | 39,714 | **88.5%** | 365 / 365 (100%) | 81 / 81 (100%) |
| 8-Man Trial | *Recollection* (`20250914`) | 38,416 | 5,006 | 33,410 | **87.0%** | 145 / 145 (100%) | 291 / 291 (100%) |
| 4-Man Dungeon | *Tender Valley* (`20260131`) | 37,618 | 4,474 | 33,144 | **88.1%** | 147 / 147 (100%) | 217 / 217 (100%) |
| **Aggregate (18 logs)** | **All Dawntrail extracts** | **~2,030,000** | — | — | **~90% avg** | **6,774 / 6,774 (100%)** | **6,760 / 6,760 (100%)** |
