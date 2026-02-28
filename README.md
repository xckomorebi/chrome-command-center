# Chrome Command Center

A VS Code-like command palette for Chrome. Press **`Cmd+Shift+P`** (Mac) or **`Ctrl+Shift+P`** (Win/Linux) on any page to open it.

![palette screenshot placeholder](docs/screenshot.png)

---

## Features

- **Fuzzy search** with character highlighting across all commands
- **Site-specific commands** — relevant commands surface automatically based on the current hostname (Bilibili, YouTube, GitHub, Twitter/X, Reddit, LinkedIn, Gmail, Notion…)
- **25+ global commands** — scroll, copy URL/title, toggle dark mode, font size, go back/forward, print, and more
- **Template commands** — any command with `{input}` in its URL or JS code prompts for a value before running (great for search)
- **Fully customizable** via a simple DSL — write your own commands that combine with the built-ins
- **Shadow DOM isolation** — the palette never inherits or pollutes page styles
- **Synced settings** — custom commands sync across devices via Chrome storage

---

## Installation

1. Download or clone this repository.
2. Open **`chrome://extensions`** in Chrome.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the project folder.
5. The extension is active immediately — try pressing `Cmd+Shift+P` on any page.

The toolbar icon opens the **Settings** page where you can write custom commands.

---

## Built-in commands

| Site | Commands |
|------|----------|
| bilibili.com | My Space, Home, Dynamic Feed, Trending, History, Favorites, Watch Later, Search |
| youtube.com | Home, Subscriptions, Trending, Watch Later, History, Liked Videos, Search |
| github.com | Dashboard, Pull Requests, Issues, Notifications, Explore, Stars, Gists, New Repository, Search |
| twitter.com / x.com | Home, Explore, Notifications, Messages, Bookmarks, Search |
| reddit.com | Home, Popular, All, Saved, Inbox, Search |
| linkedin.com | Feed, My Network, Jobs, Messaging, Notifications |
| mail.google.com | Inbox, Sent, Drafts, Compose, Starred |
| **All sites** | Search Google/YouTube/GitHub, Go Back/Forward, Reload, Scroll Top/Bottom, Copy URL/Title, Toggle Dark Mode, Font Size, Print, Open Settings… |

---

## Custom commands (DSL)

Open **Settings** (click the toolbar icon or run "Open Command Center Settings") and write commands in the **Custom Commands** editor. Your commands appear **first** in the palette.

### Syntax

```
# comment

[hostname]           # section — matches pages whose hostname contains this string
[*]                  # matches every page

Name = URL           # navigate current tab
Name = newtab: URL   # open URL in new tab
Name = js: <code>    # execute JavaScript on the page
Name = URL | Prompt  # custom text shown in the input field
```

### Template commands — `{input}`

Any URL or JS snippet containing `{input}` switches the palette to **input mode** when selected. The user types a value, presses `Enter`, and `{input}` is replaced before execution.

```
# Prompts "Search Bilibili for…" then navigates
Search = https://search.bilibili.com/all?keyword={input} | Search Bilibili for…

# Custom prompt label after ' | '
Search Docs = https://docs.example.com/search?q={input} | Search the docs…
```

### Full example

```
[bilibili.com]
My Space      = https://space.bilibili.com/12345678
Scroll Up     = js: window.scrollTo({top:0,behavior:'smooth'})
Search        = https://search.bilibili.com/all?keyword={input} | Search Bilibili…

[github.com]
My Profile    = https://github.com/your-username
My Org        = https://github.com/your-org
New PR        = https://github.com/pulls

[youtube.com]
My Channel    = https://www.youtube.com/channel/YOUR_CHANNEL_ID

[*]
Dashboard     = https://my-app.example.com/dashboard
Dark Mode     = js: document.documentElement.classList.toggle('dark')
Alert Test    = js: alert('{input}') | Message to show
```

### Saving

- Click **Save** in the Settings page, or press **`Cmd/Ctrl+S`** inside the editor.
- Changes take effect immediately on already-open tabs (storage listener reloads commands live).

---

## Keyboard shortcuts

| Key | Action |
|-----|--------|
| `Cmd+Shift+P` / `Ctrl+Shift+P` | Open / close the palette |
| `↑` / `↓` or `Tab` / `Shift+Tab` | Navigate commands |
| `Enter` | Run selected command |
| `Esc` | Close palette (or go back from input mode) |

---

## File structure

```
chrome-command-center/
├── manifest.json          MV3 manifest
├── background.js          Service worker — opens options, seeds default DSL
├── default-commands.js    Built-in commands (getDefaultCommands)
├── dsl-parser.js          User DSL parser (parseUserDSL)
├── content.js             Palette UI — Shadow DOM, CommandCenter class
├── options.html           Settings page markup
├── options.js             Settings page logic
├── options.css            Settings page styles
└── icons/
    └── icon.svg           Extension icon (>_ monogram)
```

---

## Privacy

- No network requests are made by the extension itself.
- Only `chrome.storage.sync` is used (to store your custom commands DSL).
- No analytics, no tracking.
