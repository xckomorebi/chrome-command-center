# CLAUDE.md — Chrome Command Center

## Project overview

A Chrome extension (Manifest V3) that adds a VS Code-like command palette to every page.
No build step, no bundler — plain JavaScript files loaded by the manifest in dependency order.

## Architecture

### Content script loading order (manifest.json)
```
default-commands.js  →  dsl-parser.js  →  content.js
```
All three run in the same content script context, so globals defined in earlier files are available in later ones. Do not add ES module `import`/`export` syntax.

### Key files

| File | Purpose |
|------|---------|
| `content.js` | Main UI — `CommandCenter` class, Shadow DOM, fuzzy search, keyboard handling |
| `default-commands.js` | `DEFAULT_COMMANDS_BY_SITE` map + `GLOBAL_COMMANDS` array + `getDefaultCommands(hostname)` |
| `dsl-parser.js` | `parseUserDSL(dslText, hostname)` — parses user DSL into command objects |
| `background.js` | Service worker — opens options on icon click, seeds default DSL on install |
| `options.html/js/css` | Settings page — DSL editor, built-ins browser, DSL reference tab |

### Command object shape
```js
{
  name:    string,           // display name
  action:  'url' | 'newtab' | 'js',
  url?:    string,           // may contain {input} placeholder
  code?:   string,           // JS source for action:'js'
  prompt?: string,           // hint text shown in input mode
  source:  string,           // 'custom' | 'bilibili' | 'github' | 'global' | …
}
```

### DSL format
```
[hostname]           # section header; [*] matches all pages
Name = URL           # navigate current tab
Name = newtab: URL   # open in new tab
Name = js: <code>    # execute JS
Name = URL | Prompt  # URL with custom input prompt text
{input}              # placeholder → triggers input mode
```

## Development guidelines

### Adding new built-in site commands
Edit `default-commands.js`:
1. Add a new key to `DEFAULT_COMMANDS_BY_SITE` with the hostname pattern as the key.
2. Add the same site label to `BUILTIN_FOR_OPTIONS` in `options.js` so it appears in the "Built-in Commands" tab.

### Styling the palette
All palette CSS lives as a template literal inside `content.js` (the `STYLES` constant). It is injected into a Shadow DOM root, so it is fully isolated from the host page. Do not create a separate CSS file for content script styles.

### Shadow DOM
The palette host element is appended to `document.documentElement` (not `document.body`) so it survives SPA body replacements. The shadow root is `mode: 'open'`.

### Keyboard capture
The keydown listener uses **capture phase** (`addEventListener('keydown', handler, true)`) to run before page scripts. Always keep navigation and shortcut keys handled in the capture phase.

### Storage
- `chrome.storage.sync` — user DSL (`userCommandsDSL` key)
- A `storage.onChanged` listener in `content.js` reloads commands live when the DSL is saved.

### No build step
There is no package.json, webpack, or TypeScript compilation. Load the folder directly in `chrome://extensions` with Developer mode enabled. After changing any JS or CSS file, click the reload button on the extensions page and hard-refresh the target tab.

## Common tasks

### Test the extension locally
1. Open `chrome://extensions`
2. Enable Developer mode
3. Load unpacked → select this folder
4. Open any page, press `Cmd+Shift+P`

### Add a command to an existing site
In `default-commands.js`, append to the appropriate array inside `DEFAULT_COMMANDS_BY_SITE`. Mirror it in `options.js` `BUILTIN_FOR_OPTIONS` for the settings UI.

### Add a new global command
Append to `GLOBAL_COMMANDS` in `default-commands.js` and mirror in `options.js`.

### Add a new DSL feature
1. Extend the parser in `dsl-parser.js` (`parseUserDSL`)
2. Handle the new action/field in `content.js` (`CommandCenter._exec`)
3. Update the DSL reference in `options.html` and `README.md`

## Constraints

- **MV3 only** — no `eval` in service workers, no remote code, no `document.write`.
- Content script JS code is executed via `new Function(code)()` (global scope, no local variable access). This is intentional; user-written JS commands run on the page.
- The `view-source:CURRENT` special URL is resolved at runtime to `view-source:<current URL>`.
- `chrome.storage.sync` item limit is 8 KB. The default DSL is well under that; warn users if they approach the limit.
