# Claude Code Theme for Hermes Desktop

> **No affiliation.** This is an independent, Claude Code-inspired theme. It is not affiliated with, endorsed by, or sponsored by Anthropic or Claude Code. "Claude" and "Claude Code" are trademarks of Anthropic.

> **Fork.** This is LalondeCx's fork of [aliilhami/hermes-claude-code-theme](https://github.com/aliilhami/hermes-claude-code-theme). It adds support for the Hermes v1.0 "Portal" shell and a Claude Code-style working indicator. All credit for the original theme goes to Ali İlhami Öztan.

A quiet, warm-neutral look for Hermes Desktop in the spirit of Claude Code: flat surfaces, soft greys, rounded cards, and colour used only where it carries meaning. It also adds a context-window meter next to the model switcher.

![Overview in light mode](docs/overview-light.png)

## What it changes

**Chat**
- Warm Claude colours: ivory in light mode, charcoal in dark mode. Sidebar and chat share one flat background; the faint chat backdrop image is hidden.
- Your messages become right-aligned grey bubbles sized to their text.
- The composer is a single white card with one pale border, rounded corners and an orange round send button.
- Code blocks and inline code in messages use JetBrains Mono.
- Tool calls get a Claude Code-style dot (green done, red error, blinking while running), and opened output hangs off a `⎿` mark.
- The thinking row reads `✻ Thinking` in muted italics.

**Side panel**
- The file viewer (tab strip and editor together) becomes one floating rounded card with a soft shadow.
- Code uses JetBrains Mono (falling back to SF Mono, Menlo or Consolas), quieter line numbers and a subtle current-line highlight.

**Sidebar and menus**
- Selected sessions get a soft grey band with gently rounded corners; the "working" arc follows the same shape.
- Dropdowns and submenus become rounded cards with soft hover rows, quiet section labels and thin dividers.

![Sidebar and filter menus](docs/sidebar-menus.png)

**Portal shell (Hermes v1.0)**
- Portal's brand accent (rings, selected outlines, primary fills, composer underline) becomes Claude orange.
- The navy tint and the artwork behind dark surfaces are replaced with Claude's warm charcoal (light mode: warm ivory).
- The spectrum line under the composer is removed; the voice glow is Claude orange.
- Sidebar agent cards and the open chat become warm grey instead of the lavender/cobalt gradients.
- Link, image and session chips in messages use Claude orange instead of the skin's lavender secondary accent.

## Working indicator

While a turn runs, a line above the composer shows a sparkle, a whimsical verb and the elapsed time and output tokens for that turn, in the style of Claude Code: `✻ Pondering… (12s · ↓ 1.2k tokens · esc to interrupt)`. Like Claude Code, it keeps one verb per turn, with a shimmer across it. Turn it off in the settings page.

## Context meter

A small ring before the model switcher fills as the current chat's context window fills (amber from 70%, red from 90%). Click it to see:

- **Context window:** tokens used, model maximum and percentage.
- **Your usage limits:** session and weekly limits with reset times, when your provider reports them through Hermes.

![Context meter popover](docs/context-meter.png)

The meter only reads what Hermes already knows (`session.usage`). Providers without a usage API show "No limit data from this provider".

## Light and dark

Every colour has a light and a dark value and follows your Appearance setting (Light, Dark or System).

## Settings

**Settings → Plugins → Claude Code Theme**

- **Custom accent colour** (off by default): when on, sets the accent for light and dark mode separately. When off, your skin's accent is used.
- **Working indicator** (on by default): shows or hides the working line above the composer.
- **Reset to defaults.**

## Install

```bash
hermes plugins install LalondeCx/hermes-claude-code-theme
```

Then enable **Claude Code Theme** in Settings → Plugins. To remove it, disable or uninstall it there; nothing else is changed.

## Disclosure

- No network calls of its own, no credentials, no shell commands, no background processes.
- Stores only its own preferences (accent, working indicator), through the plugin storage API.
- Styling targets Hermes Desktop markup with CSS, so a Desktop update may change some details. Issues and pull requests welcome.

## Licence

MIT. See [LICENSE](LICENSE).
