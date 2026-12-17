import { useEffect, useRef, useState } from 'react'
import { jsx, jsxs } from 'react/jsx-runtime'
import {
  COMPOSER_AREAS, host, Popover, PopoverContent, PopoverTrigger,
  atom, Input, STATUSBAR_AREAS, setAccentOverride, Switch, Tip, useComposerSession, useTheme, useValue
} from '@hermes/plugin-sdk'

// Claude Code Theme: a Claude Code-inspired look for Hermes Desktop. CSS + SDK slots only.
const STYLE_ID = 'claude-code-theme-css'

const CSS = `
/* Palette: Claude's warm ivory (light) and warm charcoal (dark) */
:root {
  --ccl-bg: #faf9f5; --ccl-sidebar: #f5f4ed; --ccl-card: #ffffff; --ccl-subtle: #f5f4ed; --ccl-hover: #f0eee6;
  --ccl-bubble: #f0eee6; --ccl-row-active: #ebe9e0; --ccl-row-open: #f3f1ea;
  --ccl-border: #e5e3d8; --ccl-border-strong: #d6d3c6; --ccl-divider: #ebe9e0;
  --ccl-text: #141413; --ccl-code: #1f1e1d; --ccl-muted: #83827d; --ccl-icon: #5e5d59;
  --ccl-check: var(--ccl-text); --ccl-selection: rgba(201,100,66,0.18);
  --ccl-accent: #c96442; --ccl-accent-hover: #b5552f; --ccl-accent-hi: #e8a588;
  --ccl-send-bg: var(--ccl-accent); --ccl-send-fg: #ffffff;
  --ccl-ok: #2c7a39; --ccl-warn: #b7791f; --ccl-danger: #bf4d43;
  --ccl-shadow: rgba(40,30,20,0.08); --ccl-shadow-sm: rgba(40,30,20,0.06); --ccl-shadow-xs: rgba(40,30,20,0.04);
}
:root.dark {
  --ccl-bg: #262624; --ccl-sidebar: #1f1e1d; --ccl-card: #30302e; --ccl-subtle: #2b2b29; --ccl-hover: #3a3936;
  --ccl-bubble: #1f1e1d; --ccl-row-active: #3a3936; --ccl-row-open: #30302e;
  --ccl-border: #3e3d39; --ccl-border-strong: #4d4c47; --ccl-divider: #353431;
  --ccl-text: #f5f4ef; --ccl-code: #e8e6dc; --ccl-muted: #9c9a92; --ccl-icon: #b0aea5;
  --ccl-selection: rgba(217,119,87,0.30);
  --ccl-accent: #d97757; --ccl-accent-hover: #e08a6d; --ccl-accent-hi: #f2c4ad;
  --ccl-send-bg: var(--ccl-accent); --ccl-send-fg: #ffffff;
  --ccl-ok: #4eba65; --ccl-warn: #e0a33a; --ccl-danger: #e06c5f;
  --ccl-shadow: rgba(0,0,0,0.45); --ccl-shadow-sm: rgba(0,0,0,0.35); --ccl-shadow-xs: rgba(0,0,0,0.25);
}
/* One surface colour everywhere */
:root, .dark {
  --ui-chat-surface-background: var(--ccl-bg) !important;
  --ui-sidebar-surface-background: var(--ccl-bg) !important;
  --dt-background: var(--ccl-bg) !important;
}
/* Hide the statue chat backdrop regardless of the Appearance toggle */
img[src*='filler-bg0'] {
  display: none !important;
}
/* Side-panel file viewer. The whole ZONE (tab strip + editor) is the card;
   [data-tree-group] wraps both. Only zones holding a file viewer qualify. */
[data-tree-group]:has(aside :is(.cm-editor, .preview-source-code, [data-preview-markdown])) {
  background: var(--ccl-card) !important;
  border: 1px solid var(--ccl-border) !important;
  border-radius: 16px !important;
  box-shadow: 0 2px 12px var(--ccl-shadow) !important;
  margin: 6px 12px 8px 4px !important;
  overflow: hidden !important;
}
[data-tree-group]:has(aside :is(.cm-editor, .preview-source-code, [data-preview-markdown])) :is([data-zone-tabstrip], [data-panel-header], [data-zone-body], aside) {
  background: var(--ccl-card) !important;
}
/* The inner editor goes flat: no second card inside the first. */
aside:is(:has(.cm-editor), :has(.preview-source-code), :has([data-preview-markdown])) {
  background: var(--ccl-card) !important;
  border: 0 !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  margin: 0 !important;
}
aside:is(:has(.cm-editor), :has(.preview-source-code), :has([data-preview-markdown])) .border-b {
  border-bottom-color: var(--ccl-divider) !important;
}
aside .bg-background,
aside .cm-editor,
aside .cm-editor .cm-gutters,
aside .cm-scroller,
aside .preview-source-code,
aside .preview-source-code pre,
aside [data-preview-markdown] {
  background: var(--ccl-card) !important;
}
aside .cm-editor .cm-gutters {
  border-right: 0 !important;
  color: var(--ccl-muted) !important;
}
aside .cm-editor .cm-content,
aside .preview-source-code {
  font-family: 'JetBrains Mono', 'SF Mono', Menlo, Consolas, var(--dt-font-mono), monospace !important;
}
aside .cm-editor .cm-content { color: var(--ccl-code) !important; caret-color: var(--ccl-code) !important; }
aside .cm-editor .cm-cursor { border-left-color: var(--ccl-code) !important; }
aside .cm-editor .cm-activeLine,
aside .cm-editor .cm-activeLineGutter {
  background: var(--ccl-subtle) !important;
}
aside .cm-editor .cm-selectionBackground,
aside .cm-editor.cm-focused .cm-selectionBackground {
  background: var(--ccl-selection) !important;
}
/* Left sidebar: selected row + icon colours */
:root, .dark {
  --ui-row-active-background: var(--ccl-row-active) !important;
  --ui-row-open-background: var(--ccl-row-open) !important;
}
[data-tour='sessions-sidebar'] :is(.bg-\\(--ui-row-active-background\\), .bg-\\(--ui-row-open-background\\)) {
  border-radius: 6px !important;
}
[data-tour='sessions-sidebar'] .bg-\\(--ui-row-active-background\\) {
  color: var(--ccl-text) !important;
}
[data-tour='sessions-sidebar'] button:not([data-row-actions] button) svg {
  color: var(--ccl-icon) !important;
}
/* Working-session arc: same corners as the selected row */
.arc-border.arc-row, :root.dark .arc-border.arc-row {
  --arc-radius: 6px !important;
}
[data-tour='sessions-sidebar'] [data-working='true'],
.arc-border.arc-row { border-radius: 6px !important; }
/* Dropdown menus (filter/sort etc.): white rounded popover */
:is([data-slot='dropdown-menu-content'], [data-slot='dropdown-menu-sub-content'], [role='menu'][data-radix-menu-content]) {
  background: var(--ccl-card) !important;
  border: 1px solid var(--ccl-border) !important;
  border-radius: 12px !important;
  box-shadow: 0 2px 4px var(--ccl-shadow-sm), 0 6px 16px var(--ccl-shadow) !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  padding: 4px !important;
  min-width: 200px !important;
}
:is([data-slot='dropdown-menu-item'], [data-slot='dropdown-menu-checkbox-item'], [data-slot='dropdown-menu-radio-item'], [data-slot='dropdown-menu-sub-trigger']) {
  border-radius: 8px !important;
  min-height: 28px !important;
  padding-inline: 8px !important;
  font-size: 13px !important;
  color: var(--ccl-text) !important;
}
:is([data-slot='dropdown-menu-item'], [data-slot='dropdown-menu-checkbox-item'], [data-slot='dropdown-menu-radio-item'], [data-slot='dropdown-menu-sub-trigger']):is([data-highlighted], [data-state='open']) {
  background: var(--ccl-hover) !important;
  color: var(--ccl-text) !important;
}
[role='menu'] :is([data-slot='dropdown-menu-item'], [data-slot='dropdown-menu-sub-trigger']) svg { color: var(--ccl-muted) !important; }
[role='menu'] :is([data-slot='dropdown-menu-checkbox-item'], [data-slot='dropdown-menu-radio-item']) [data-state='checked'] svg,
[role='menu'] [data-state='checked'] > span svg { color: var(--ccl-check) !important; }
[data-slot='dropdown-menu-label'] {
  color: var(--ccl-muted) !important;
  font-size: 12px !important;
  font-weight: 500 !important;
  text-transform: none !important;
  letter-spacing: 0 !important;
  padding: 6px 8px 2px !important;
}
[data-slot='dropdown-menu-separator'] {
  background: var(--ccl-divider) !important;
  margin: 4px 6px !important;
  height: 1px !important;
}
/* User message: right-aligned, fit-content, soft grey, no border */
[data-slot='aui_user-message-root'] {
  align-items: flex-end !important;
}
/* The bubble's parent is a full-width row that pushes it right; the bubble sizes to its text
   as a flex item. (width: fit-content inside a shrink-to-fit parent collapsed to one letter,
   because Hermes's wrap-anywhere makes the text's narrowest width a single character.) */
[data-slot='aui_user-message-root'] :has(.composer-human-message) {
  width: 100% !important;
  max-width: 100% !important;
}
[data-slot='aui_user-message-root'] :has(> .composer-human-message) {
  display: flex !important;
  justify-content: flex-end !important;
}
[data-slot='aui_user-message-root'] .composer-human-message,
[data-slot='aui_user-message-root'] .composer-human-message * {
  overflow-wrap: break-word !important;
  word-break: normal !important;
}
[data-slot='aui_user-message-root'] .composer-human-message {
  width: auto !important;
  flex: 0 1 auto !important;
  max-width: min(85%, 640px) !important;
  margin-left: auto !important;
  background: var(--ccl-bubble) !important;
  border: 0 !important;
  border-radius: 12px !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  padding: 10px 18px !important;
  color: var(--ccl-text) !important;
}
[data-slot='aui_user-message-root'] .composer-human-message::before,
[data-slot='aui_user-message-root'] .composer-human-message::after {
  display: none !important;
}

/* Composer: style ONLY the inner surface (root wrapper stays untouched,
   otherwise you get two borders). White, one pale border, soft halo. */
[data-slot='composer-root'] {
  --composer-fill: var(--ccl-card) !important;
}
[data-slot='composer-surface'] {
  background: var(--ccl-card) !important;
  border: 1px solid var(--ccl-border) !important;
  border-radius: 16px !important;
  box-shadow: 0 1px 3px var(--ccl-shadow-xs), 0 4px 16px var(--ccl-shadow-xs) !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  outline: none !important;
}
[data-slot='composer-surface']:focus-within {
  border-color: var(--ccl-border-strong) !important;
}
[data-slot='composer-surface'] button[type='submit'] {
  background: var(--ccl-send-bg) !important;
  color: var(--ccl-send-fg) !important;
  border-radius: 9999px !important;
}
[data-slot='composer-surface'] button[type='submit']:hover:not(:disabled) {
  background: var(--ccl-accent-hover) !important;
}
[data-slot='composer-surface'] button[type='submit']:disabled {
  opacity: 0.45 !important;
}
[data-slot='composer-surface'] :is(textarea, [contenteditable='true']) {
  caret-color: var(--ccl-accent) !important;
}
::selection { background: var(--ccl-selection); }
/* ── v1.0 "Portal" shell ──
   Portal paints its brand gesture (rings, selected outlines, primary fills, composer underline) from
   its own --portal-raw-* tokens and mixes a navy tint into dark surfaces; the skin accent override
   never reaches those, so they are set here directly. */
:root[data-shell='portal'],
:root[data-shell='portal'][data-portal-accent] {
  /* Brand accent: Claude orange (fill, ink on fill, thin-mark ink on light / dark). */
  --portal-raw-accent: #c96442;
  --portal-raw-accent-on: #ffffff;
  --portal-raw-accent-ink-light: #b5552f;
  --portal-raw-accent-ink-dark: #d97757;
  --portal-raw-blue-ink-dark: #d97757;

  /* Drop the navy/blue tint the dark surfaces mix in; neutral greys instead. */
  --portal-surface-tint: transparent;
  --portal-raw-navy: #262624;
  --portal-raw-navy-channels: 38 38 36;
  --portal-raw-elevated-dark: #30302e;
  --portal-raw-floating-dark: #353431;
  --portal-raw-thumb-canvas-dark: #30302e;
  --portal-raw-thumb-dark-preview: #2b2b29;
  --portal-raw-loading-subtitle-dark: #9c9a92;
  --portal-raw-loading-subtitle-light: #83827d;
  --portal-raw-shadow-navy-10: rgb(0 0 0 / 0.1);

  /* Sidebar agent cards: neutral greys in place of the lavender veil / cobalt ramp. */
  --portal-raw-agent-idle-from: rgb(255 250 240 / 0.04);
  --portal-raw-agent-idle-to: rgb(255 255 255 / 0.02);
  --portal-raw-agent-idle-rim: rgb(255 255 255 / 0.10);
  --portal-raw-agent-idle-highlight: rgb(255 255 255 / 0.06);
  --portal-raw-agent-chat-from: rgb(255 255 255 / 0.08);
  --portal-raw-agent-chat-to: rgb(255 255 255 / 0.04);
  --portal-raw-agent-chat-rim: rgb(255 255 255 / 0.16);
  --portal-raw-agent-bot-from: #3a3936;
  --portal-raw-agent-bot-to: #2b2b29;
  --portal-raw-agent-bot-rim: rgb(255 255 255 / 0.22);

  /* Open chat pill: neutral slate instead of the blue-tinted one. */
  --portal-raw-slate-selected: #3a3936;
}

/* Portal paints the stage, sidebar and window canvas from near-black veils over its artwork
   (85-98% black mixes), so the warm palette never shows. Flat warm surfaces instead; no artwork. */
:root[data-shell='portal'] {
  --artwork-image: linear-gradient(transparent) !important;
  --artwork-over: linear-gradient(transparent) !important;
  --artwork-panel-noise: linear-gradient(transparent) !important;
  --artwork-stage-noise: linear-gradient(transparent) !important;
  --portal-surface-canvas: var(--ccl-sidebar) !important;
  --portal-artwork-ground-vanilla: var(--ccl-sidebar) !important;
  --portal-artwork-ground-wing: var(--ccl-sidebar) !important;
  --portal-artwork-ground-photo: var(--ccl-sidebar) !important;
  --portal-artwork-ground-karborn: var(--ccl-sidebar) !important;
  --portal-artwork-ground-light: var(--ccl-sidebar) !important;
  --portal-surface-stage-veil: var(--ccl-bg) !important;
  --portal-surface-stage-veil-conversation: var(--ccl-bg) !important;
  --portal-surface-stage: var(--ccl-bg) !important;
  --portal-page-background: var(--ccl-bg) !important;
  --portal-sidebar-background: var(--ccl-sidebar) !important;
  --portal-page-sidebar-background: var(--ccl-sidebar) !important;
  --portal-sidebar-panel-background: var(--ccl-sidebar) !important;
  --portal-composer-fill: var(--ccl-card) !important;
}

/* Portal's spectrum (brand → red → yellow) composer edge and voice glow: not Claude.
   The composer's own border already darkens on focus, so the edge can go. */
:root[data-shell='portal'] .portal-composer-edge { display: none !important; }
:root[data-shell='portal'] [data-portal-composer] .portal-voice-glow {
  background: var(--ccl-accent) !important;
}

/* Light mode: the agent card wash is mixed from raw blue directly. */
:root[data-shell='portal']:not(.dark) {
  --portal-sidebar-agent-fill: linear-gradient(rgb(0 0 0 / 0.03), rgb(0 0 0 / 0.03));
  --portal-sidebar-agent-fill-open: linear-gradient(rgb(0 0 0 / 0.05), rgb(0 0 0 / 0.05));
  --portal-sidebar-agent-fill-bot: var(--portal-sidebar-agent-fill-open);
  --portal-sidebar-agent-rule: rgb(0 0 0 / 0.08);
  --portal-sidebar-agent-rule-open: rgb(0 0 0 / 0.16);
  --portal-sidebar-agent-rule-bot: var(--portal-sidebar-agent-rule-open);
}

/* Link / image / session chips use the skin's secondary accent (Portal: lavender). */
:root[data-shell='portal'] :is([data-ref='url'], [data-ref='image'], [data-ref='session'], [data-ref='theme']) {
  --ref-color: #b5552f;
}
:root.dark[data-shell='portal'] :is([data-ref='url'], [data-ref='image'], [data-ref='session'], [data-ref='theme']) {
  --ref-color: #d97757;
}

/* Code in the chat (fenced blocks, inline code, user inline code): same mono as the file viewer */
:is([data-slot='aui_assistant-message-content'], [data-slot='aui_user-message-root'], [data-slot='aui_reasoning-text']) :is(code, pre, kbd, samp),
[data-slot='code-card'], [data-slot='code-card'] *,
[data-slot='aui_user-inline-code'] {
  font-family: 'JetBrains Mono', 'SF Mono', Menlo, Consolas, var(--dt-font-mono), monospace !important;
}
[data-slot='aui_assistant-message-content'] :not(pre) > code,
[data-slot='aui_user-inline-code'] {
  background: var(--ccl-subtle) !important;
  border: 1px solid var(--ccl-divider) !important;
  color: var(--ccl-code) !important;
}

/* Portal indents lists 1.125rem and the message box clips overflow; with a monospace UI font
   "1." / "10." no longer fit and lose their left edge. Give numbered lists room for two digits. */
:root[data-shell='portal'] :is([data-slot='aui_assistant-message-content'], [data-room-transcript]) .aui-md ol {
  padding-inline-start: 2.25rem !important;
}
:root[data-shell='portal'] :is([data-slot='aui_assistant-message-content'], [data-room-transcript]) .aui-md ul {
  padding-inline-start: 1.375rem !important;
}

/* Tool calls, Claude Code style: a dot ahead of each tool row.
   Done = green, error = red, running = blinking muted. Hermes's own glyph is hidden. */
[data-tool-row] [data-slot='tool-glyph'] > * { display: none !important; }
[data-tool-row] [data-slot='tool-glyph']::before,
[data-tool-row] .items-center:not(:has(> [data-slot='tool-glyph'])) > [data-slot='tool-title']::before {
  content: '';
  display: inline-block;
  width: 7px; height: 7px;
  border-radius: 50%;
  background: var(--ccl-ok);
  flex-shrink: 0;
}
[data-tool-row] .items-center:not(:has(> [data-slot='tool-glyph'])) > [data-slot='tool-title']::before {
  margin-right: 8px;
  vertical-align: 1px;
}
[data-tool-row] [data-slot='tool-glyph']:has(.text-destructive)::before { background: var(--ccl-danger); }
[data-tool-row] [data-slot='tool-glyph']:has(.text-ds-warning)::before { background: var(--ccl-warn); }
[data-tool-row] [data-slot='tool-glyph']:has([role='status'])::before {
  background: var(--ccl-muted);
  animation: ccl-blink 1s steps(1, end) infinite;
}
/* Expanded tool output hangs off a ⎿ connector */
[data-tool-row][data-tool-open] [data-slot='tool-entry-body'] {
  position: relative;
  padding-left: 1.4rem !important;
}
[data-tool-row][data-tool-open] [data-slot='tool-entry-body']::before {
  content: '⎿';
  position: absolute;
  left: 0.45rem; top: 0.35rem;
  color: var(--ccl-muted);
  font-family: 'JetBrains Mono', monospace;
  line-height: 1;
}

/* Thinking row: "✻ Thinking" in muted italic */
[data-slot='aui_thinking-disclosure'] > :not([data-slot='aui_thinking-body']) .min-w-0.items-center > span:first-child {
  font-style: italic;
}
[data-slot='aui_thinking-disclosure'] > :not([data-slot='aui_thinking-body']) .min-w-0.items-center > span:first-child::before {
  content: '✻';
  font-style: normal;
  margin-right: 6px;
  color: var(--ccl-accent);
}

/* Working indicator shimmer */
.ccl-shimmer {
  background: linear-gradient(90deg, var(--ccl-accent) 0%, var(--ccl-accent) 40%, var(--ccl-accent-hi) 50%, var(--ccl-accent) 60%, var(--ccl-accent) 100%);
  background-size: 250% 100%;
  -webkit-background-clip: text; background-clip: text;
  color: transparent !important;
  animation: ccl-shimmer 2s linear infinite;
}
@keyframes ccl-shimmer { from { background-position: 100% 0; } to { background-position: 0% 0; } }
@keyframes ccl-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.2; } }
@media (prefers-reduced-motion: reduce) {
  .ccl-shimmer { animation: none; color: var(--ccl-accent) !important; background: none; }
  [data-tool-row] [data-slot='tool-glyph']:has([role='status'])::before { animation: none; }
}
`

function apply() {
  let el = document.getElementById(STYLE_ID)
  if (!el) {
    el = document.createElement('style')
    el.id = STYLE_ID
    document.head.appendChild(el)
  }
  el.textContent = CSS
  return () => el.remove()
}


// ── Context window + plan limits (context ring + popover) ──
// Claude-style warnings: amber from 70%, red from 90%.
const levelColor = pct => pct >= 90 ? 'var(--ccl-danger)' : pct >= 70 ? 'var(--ccl-warn)' : 'var(--ccl-text)'
const fmtK = n => n >= 1e6 ? (n / 1e6).toFixed(n % 1e6 ? 1 : 0) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'k' : String(n || 0)

function Bar({ pct, color }) {
  return jsx('div', { style: { height: 6, borderRadius: 3, background: 'var(--ccl-divider)', overflow: 'hidden' },
    children: jsx('div', { style: { width: Math.min(100, Math.max(0, pct)) + '%', height: '100%', background: color || 'var(--ccl-text)' } }) })
}

function Ring({ pct }) {
  const r = 7, c = 2 * Math.PI * r
  return jsxs('svg', { width: 18, height: 18, viewBox: '0 0 18 18', children: [
    jsx('circle', { cx: 9, cy: 9, r, fill: 'none', stroke: 'var(--ccl-border)', strokeWidth: 2.2 }),
    jsx('circle', { cx: 9, cy: 9, r, fill: 'none', stroke: levelColor(pct), strokeWidth: 2.2,
      strokeDasharray: c, strokeDashoffset: c * (1 - Math.min(1, pct / 100)), strokeLinecap: 'round', transform: 'rotate(-90 9 9)' })
  ] })
}

// account_lines are pre-rendered text from Hermes; keep only the useful rows.
function parseLimits(lines) {
  if (!lines || !lines.length) return { rows: [], note: 'No limit data from this provider.' }
  const rows = [], notes = []
  for (const raw of lines.slice(1)) {
    const l = raw.replace(/\*\*/g, '').trim()
    if (/^Provider:/i.test(l)) continue
    if (/^Unavailable:/i.test(l)) { notes.push(l.replace(/^Unavailable:\s*/i, 'Unavailable: ')); continue }
    // Hermes format: "Label: 97% remaining (3% used) • resets in 35m"
    const m = l.match(/^(.*?):\s*\d+%\s*remaining\s*\((\d+)%\s*used\)(?:\s*•\s*(.*))?$/i)
    if (m) rows.push({ label: m[1], pct: parseFloat(m[2]), reset: m[3] ? m[3].replace(/^resets/i, 'Resets') : '' })
    else notes.push(l)
  }
  return { rows, note: notes.join(' ') }
}

function UsageMeter() {
  const usage = useValue(host.state.focusedUsage)
  const sid = useValue(host.state.focusedSessionId)
  const [limits, setLimits] = useState(null)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open || !sid) return
    let live = true
    host.request('session.usage', { session_id: sid })
      .then(r => { if (live) setLimits(parseLimits(r?.account_lines)) })
      .catch(() => { if (live) setLimits({ rows: [], note: 'Could not fetch limits.' }) })
    return () => { live = false }
  }, [open, sid])
  if (!usage || !usage.context_max) return null
  const used = usage.context_used || 0, max = usage.context_max
  const pct = usage.context_percent ?? (used / max) * 100
  const muted = { color: 'var(--ccl-muted)', fontSize: 12 }
  return jsxs(Popover, { open, onOpenChange: setOpen, children: [
    jsx(PopoverTrigger, { asChild: true, children: jsx('button', {
      type: 'button', title: 'Context window', 'data-slot': 'ccl-usage-trigger',
      style: { display: 'grid', placeItems: 'center', width: 26, height: 26, borderRadius: 8, background: 'transparent', border: 0, cursor: 'pointer' },
      children: jsx(Ring, { pct }) }) }),
    jsx(PopoverContent, { side: 'top', align: 'end', 'data-slot': 'ccl-usage-popover',
      style: { width: 340, padding: 14, background: 'var(--ccl-card)', border: '1px solid var(--ccl-border)', borderRadius: 12,
        boxShadow: '0 2px 4px var(--ccl-shadow-sm), 0 6px 16px var(--ccl-shadow)', color: 'var(--ccl-text)', fontSize: 13 },
      children: jsxs('div', { style: { display: 'grid', gap: 10 }, children: [
        jsxs('div', { style: { display: 'flex', justifyContent: 'space-between' }, children: [
          jsx('span', { style: muted, children: 'Context window' }),
          jsx('span', { style: { fontVariantNumeric: 'tabular-nums' },
            children: `${usage.context_estimated ? '~' : ''}${fmtK(used)} / ${fmtK(max)} (${Math.round(pct)}%)` })] }),
        jsx(Bar, { pct, color: levelColor(pct) }),
        jsx('div', { style: { height: 1, background: 'var(--ccl-divider)', margin: '2px 0' } }),
        jsx('span', { style: muted, children: 'Your usage limits' }),
        !limits ? jsx('span', { style: muted, children: 'Loading…' }) :
          jsxs('div', { style: { display: 'grid', gap: 10 }, children: [
            ...limits.rows.map(r => jsxs('div', { style: { display: 'grid', gap: 5 }, children: [
              jsxs('div', { style: { display: 'flex', gap: 8, alignItems: 'baseline' }, children: [
                jsx('span', { style: { flex: 1 }, children: r.label }),
                r.reset ? jsx('span', { style: muted, children: r.reset }) : null,
                jsx('span', { style: { fontVariantNumeric: 'tabular-nums', minWidth: 32, textAlign: 'right' }, children: Math.round(r.pct) + '%' })] }),
              jsx(Bar, { pct: r.pct, color: levelColor(r.pct) })] }, r.label)),
            limits.note ? jsx('span', { style: muted, children: limits.note }) : null] })
      ] }) })
  ] })
}

// ── Working indicator: "✻ Pondering… (12s · ↓ 1.2k tokens)" above the composer while a turn runs ──
// Same sparkle cycle Claude Code uses (ping-pongs).
const GLYPHS = ['·', '✢', '✳', '✶', '✻', '✽', '✻', '✶', '✳', '✢']

const VERBS = [
  'Pondering', 'Noodling', 'Cogitating', 'Percolating', 'Ruminating', 'Scheming',
  'Conjuring', 'Brewing', 'Marinating', 'Simmering', 'Tinkering', 'Wrangling',
  'Finagling', 'Spelunking', 'Moseying', 'Bamboozling', 'Discombobulating',
  'Flibbertigibbeting', 'Hornswoggling', 'Lollygagging', 'Shenaniganing',
  'Puttering', 'Mulling', 'Contemplating', 'Smooshing', 'Vibing', 'Whirring',
  'Herding cats', 'Reticulating splines', 'Consulting the oracle', 'Untangling',
  'Combobulating', 'Befuddling', 'Doodling', 'Fermenting', 'Incubating',
  'Jitterbugging', 'Manifesting', 'Musing', 'Pontificating', 'Schlepping',
  'Shimmying', 'Sussing', 'Synthesizing', 'Transmuting', 'Wibbling', 'Zigzagging',
  'Channeling Hermes', 'Fetching winged sandals', 'Delivering messages', 'Beeping'
]

const pickVerb = prev => {
  let v = prev
  while (v === prev) v = VERBS[Math.floor(Math.random() * VERBS.length)]
  return v
}

const fmtTime = s => (s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`)

function Working() {
  const prefs = useValue($prefs)
  // Follow THIS composer's session (tiles each get their own banner).
  const { sessionId } = useComposerSession()
  const busyMap = useValue(host.state.busyBySession)
  const focusedBusy = useValue(host.state.busy)
  const busy = sessionId && sessionId in busyMap ? !!busyMap[sessionId] : focusedBusy
  const usage = useValue(host.state.focusedUsage)
  const [tick, setTick] = useState(0)
  const [verb, setVerb] = useState(() => pickVerb(''))
  const start = useRef(0)
  const base = useRef(null)
  const on = busy && prefs.working

  // Reset clock + token baseline at the start of each turn.
  useEffect(() => {
    if (!on) return
    start.current = Date.now()
    base.current = host.state.focusedUsage.get()?.output ?? null
    setVerb(v => pickVerb(v))
    // One verb per turn, like Claude Code.
    const anim = setInterval(() => setTick(t => t + 1), 120)
    return () => clearInterval(anim)
  }, [on])

  if (!on) return null

  const secs = Math.floor((Date.now() - start.current) / 1000)
  const out = usage?.output ?? 0
  if (base.current == null && usage) base.current = out
  const delta = Math.max(0, out - (base.current ?? out))
  const meta = [fmtTime(secs)]
  if (delta > 0) meta.push(`↓ ${fmtK(delta)} tokens`)
  meta.push('esc to interrupt')

  return jsx(Tip, {
    label: usage ? `Session: ${fmtK(usage.total ?? 0)} tokens total` : 'Working',
    children: jsxs('span', {
      className: 'flex items-center gap-1.5 px-3 pb-1.5 pt-1 text-[0.8125rem] font-mono',
      children: [
        jsx('span', {
          style: { color: 'var(--ccl-accent)', width: '1ch', display: 'inline-block', textAlign: 'center' },
          children: GLYPHS[tick % GLYPHS.length]
        }),
        jsx('span', { className: 'ccl-shimmer', children: `${verb}…` }),
        jsx('span', { className: 'text-(--ui-text-tertiary)', children: `(${meta.join(' · ')})` })
      ]
    })
  })
}

// ── Accent setting (per light/dark, stored per user) ──
const DEFAULTS = { accentEnabled: false, accentLight: '#2d2d2b', accentDark: '#e7e7e7', working: true }
const HEX = /^#[0-9a-f]{6}$/i
let store = null
const $prefs = atom(DEFAULTS)
function setPref(key, value) {
  const next = { ...$prefs.get(), [key]: value }
  $prefs.set(next)
  store && store.set('prefs', next)
}

function AccentSync() {
  const prefs = useValue($prefs)
  const { resolvedMode } = useTheme()
  useEffect(() => {
    const hex = resolvedMode === 'dark' ? prefs.accentDark : prefs.accentLight
    setAccentOverride(prefs.accentEnabled && HEX.test(hex) ? hex : null)
  }, [prefs, resolvedMode])
  return null
}

function ColorField({ label, prefKey }) {
  const prefs = useValue($prefs)
  const value = prefs[prefKey]
  return jsxs('label', { style: { display: 'flex', alignItems: 'center', gap: 10 }, children: [
    jsx('span', { style: { width: 120, fontSize: 13 }, children: label }),
    jsx('input', { type: 'color', value: HEX.test(value) ? value : '#000000', disabled: !prefs.accentEnabled,
      onChange: e => setPref(prefKey, e.target.value),
      style: { width: 32, height: 28, padding: 0, border: '1px solid var(--ccl-border)', borderRadius: 6, background: 'none' } }),
    jsx(Input, { value, disabled: !prefs.accentEnabled, style: { width: 110 },
      onChange: e => setPref(prefKey, e.target.value.trim()) })
  ] })
}

function SettingsPage() {
  const prefs = useValue($prefs)
  return jsxs('div', { style: { display: 'grid', gap: 16, maxWidth: 480 }, children: [
    jsxs('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' }, children: [
      jsxs('div', { children: [
        jsx('div', { style: { fontSize: 14, fontWeight: 500 }, children: 'Custom accent colour' }),
        jsx('div', { style: { fontSize: 12, color: 'var(--ccl-muted)' }, children: 'Off: use the active skin\'s accent.' })] }),
      jsx(Switch, { checked: prefs.accentEnabled, onCheckedChange: v => setPref('accentEnabled', v) })] }),
    jsx(ColorField, { label: 'Light mode', prefKey: 'accentLight' }),
    jsx(ColorField, { label: 'Dark mode', prefKey: 'accentDark' }),
    jsx('button', { type: 'button', onClick: () => { $prefs.set(DEFAULTS); store && store.set('prefs', DEFAULTS) },
      style: { justifySelf: 'start', fontSize: 12, color: 'var(--ccl-muted)', background: 'none', border: 0, cursor: 'pointer', textDecoration: 'underline' },
      children: 'Reset to defaults' }),
    jsxs('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--ccl-divider)', paddingTop: 16 }, children: [
      jsxs('div', { children: [
        jsx('div', { style: { fontSize: 14, fontWeight: 500 }, children: 'Working indicator' }),
        jsx('div', { style: { fontSize: 12, color: 'var(--ccl-muted)' }, children: '✻ Pondering… (12s · ↓ 1.2k tokens · esc to interrupt) above the composer while a turn runs.' })] }),
      jsx(Switch, { checked: prefs.working !== false, onCheckedChange: v => setPref('working', v) })] })
  ] })
}

export default {
  id: 'claude-code-theme',
  name: 'Claude Code Theme',
  register(ctx) {
    store = ctx.storage
    $prefs.set({ ...DEFAULTS, ...store.get('prefs', {}) })
    ctx.onDispose(apply())
    ctx.register({ id: 'usage-meter', area: COMPOSER_AREAS.actions, order: 100, render: () => jsx(UsageMeter, {}) })
    ctx.register({ id: 'working', area: 'composer.top', order: 5, render: () => jsx(Working, {}) })
    ctx.register({ id: 'accent-sync', area: STATUSBAR_AREAS.right, order: 999, render: () => jsx(AccentSync, {}) })
    ctx.onDispose(() => setAccentOverride(null))
    ctx.registerSettingsPage({ id: 'appearance', title: 'Claude Code Theme', icon: 'paintcan', render: () => jsx(SettingsPage, {}) })
  }
}
