// ── Tab switching ──────────────────────────────────────────────
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', () => {
    const tabId = item.dataset.tab;

    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));

    item.classList.add('active');
    document.getElementById('tab-' + tabId)?.classList.add('active');

    if (tabId === 'defaults') renderDefaultsTab();
  });
});

// ── DSL Editor ────────────────────────────────────────────────
const editor    = document.getElementById('dsl-editor');
const stats     = document.getElementById('toolbar-stats');
const statusEl  = document.getElementById('save-status');

const EXAMPLE_DSL = `# Chrome Command Center — Custom Commands
#
# SYNTAX
#   [hostname]              Section for a specific site
#   [*]                     Applies to every page
#   Name = https://…        Navigate current tab to URL
#   Name = newtab: https:/  Open URL in a new tab
#   Name = js: <code>       Run JavaScript on the page
#   Name = URL | Prompt     Custom prompt text for {input} commands
#
# TEMPLATE (prompts user for input before running):
#   Search = https://example.com/search?q={input}
#
# Lines starting with # are comments.
# ─────────────────────────────────────────────────────────────

[bilibili.com]
# My Space     = https://space.bilibili.com/YOUR_UID
# Search       = https://search.bilibili.com/all?keyword={input} | Search Bilibili…

[github.com]
# My Profile   = https://github.com/YOUR_USERNAME
# My Org       = https://github.com/YOUR_ORG

[youtube.com]
# My Channel   = https://www.youtube.com/channel/YOUR_CHANNEL_ID

[*]
# My Dashboard = https://example.com/dashboard
`;

// Load saved DSL
chrome.storage.sync.get(['userCommandsDSL'], ({ userCommandsDSL }) => {
  editor.value = userCommandsDSL || EXAMPLE_DSL;
  updateStats();
});

// Live stats
editor.addEventListener('input', updateStats);

function updateStats() {
  const lines = editor.value.split('\n').length;
  const cmds  = (editor.value.match(/^\s*[^#\[\s][^=]*=/gm) || []).length;
  stats.textContent = `${lines} lines · ${cmds} command${cmds !== 1 ? 's' : ''}`;
}

// Save
document.getElementById('btn-save').addEventListener('click', save);
editor.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key === 's') { e.preventDefault(); save(); }
  // Tab inserts spaces
  if (e.key === 'Tab') {
    e.preventDefault();
    const s = editor.selectionStart, end = editor.selectionEnd;
    editor.value = editor.value.slice(0, s) + '  ' + editor.value.slice(end);
    editor.selectionStart = editor.selectionEnd = s + 2;
  }
});

async function save() {
  try {
    await chrome.storage.sync.set({ userCommandsDSL: editor.value });
    showStatus('✓ Saved', 'success');
  } catch (err) {
    showStatus('✗ Failed to save: ' + err.message, 'error');
  }
}

function showStatus(msg, type) {
  statusEl.textContent = msg;
  statusEl.className = 'save-status ' + type;
  clearTimeout(statusEl._timer);
  statusEl._timer = setTimeout(() => {
    statusEl.textContent = '';
    statusEl.className = 'save-status';
  }, 3000);
}

// Reset
document.getElementById('btn-reset').addEventListener('click', () => {
  if (confirm('Reset to the example template? This will discard your current commands.')) {
    editor.value = EXAMPLE_DSL;
    updateStats();
    save();
  }
});

// ── Defaults tab ───────────────────────────────────────────────
const GLOBAL_CMDS_INFO = {
  'bilibili.com': 'Bilibili',
  'youtube.com':  'YouTube',
  'github.com':   'GitHub',
  'twitter.com':  'Twitter',
  'x.com':        'X (Twitter)',
  'reddit.com':   'Reddit',
  'linkedin.com': 'LinkedIn',
  'notion.so':    'Notion',
  'mail.google.com': 'Gmail',
  '*':            'Global (all sites)',
};

function renderDefaultsTab() {
  const container = document.getElementById('defaults-list');
  if (container.dataset.rendered) return;
  container.dataset.rendered = 'true';

  const searchInput = document.getElementById('defaults-search');

  // Build command list from default-commands.js context
  // We use chrome.runtime to run a tiny script in a throwaway tab,
  // or we can just reconstruct the data here directly.
  // Since DEFAULT_COMMANDS_BY_SITE and GLOBAL_COMMANDS are not in this page's scope,
  // we reconstruct them inline for display purposes.
  const ALL_SITES = Object.entries(BUILTIN_FOR_OPTIONS);

  function render(filter) {
    container.innerHTML = '';
    for (const [pattern, { label, cmds }] of ALL_SITES) {
      const visible = filter
        ? cmds.filter(c => c.name.toLowerCase().includes(filter.toLowerCase()))
        : cmds;
      if (!visible.length) continue;

      const group = document.createElement('div');
      group.className = 'defaults-site-group';

      const heading = document.createElement('div');
      heading.className = 'defaults-site-label';
      heading.textContent = label + (pattern !== '*' ? ` — ${pattern}` : '');
      group.appendChild(heading);

      visible.forEach(cmd => {
        const row = document.createElement('div');
        row.className = 'defaults-command-row';

        const icon = document.createElement('span');
        icon.className = 'defaults-cmd-icon';
        icon.textContent = cmd.action === 'js' ? '⚡'
          : cmd.url && cmd.url.includes('{input}') ? '⌕'
          : cmd.action === 'newtab' ? '⧉' : '→';

        const name = document.createElement('span');
        name.className = 'defaults-cmd-name';
        name.textContent = cmd.name;

        const type = document.createElement('span');
        type.className = 'defaults-cmd-type';
        type.textContent = cmd.action === 'js' ? 'js'
          : cmd.url && cmd.url.includes('{input}') ? 'search'
          : cmd.action === 'newtab' ? 'new tab' : 'url';

        row.append(icon, name, type);
        group.appendChild(row);
      });

      container.appendChild(group);
    }

    if (!container.children.length) {
      container.innerHTML = '<p style="color:#888;padding:20px 0">No commands match your filter.</p>';
    }
  }

  searchInput.addEventListener('input', () => render(searchInput.value.trim()));
  render('');
}

// Inline snapshot of built-in commands for display in the options page
// (mirrors default-commands.js — update both if adding new sites)
const BUILTIN_FOR_OPTIONS = {
  'bilibili.com': { label: 'Bilibili', cmds: [
    { name: 'Bilibili: My Space',      action: 'url', url: 'https://space.bilibili.com' },
    { name: 'Bilibili: Home',          action: 'url', url: 'https://www.bilibili.com' },
    { name: 'Bilibili: Dynamic Feed',  action: 'url', url: 'https://t.bilibili.com' },
    { name: 'Bilibili: Trending',      action: 'url', url: 'https://www.bilibili.com/v/popular/rank/all' },
    { name: 'Bilibili: History',       action: 'url', url: 'https://www.bilibili.com/account/history' },
    { name: 'Bilibili: Favorites',     action: 'url', url: 'https://www.bilibili.com/account/fav' },
    { name: 'Bilibili: Watch Later',   action: 'url', url: 'https://www.bilibili.com/watchlater/' },
    { name: 'Bilibili: Search',        action: 'url', url: 'https://search.bilibili.com/all?keyword={input}' },
  ]},
  'youtube.com': { label: 'YouTube', cmds: [
    { name: 'YouTube: Home',           action: 'url' },
    { name: 'YouTube: Subscriptions',  action: 'url' },
    { name: 'YouTube: Trending',       action: 'url' },
    { name: 'YouTube: Watch Later',    action: 'url' },
    { name: 'YouTube: History',        action: 'url' },
    { name: 'YouTube: Liked Videos',   action: 'url' },
    { name: 'YouTube: Search',         action: 'url', url: 'https://www.youtube.com/results?search_query={input}' },
  ]},
  'github.com': { label: 'GitHub', cmds: [
    { name: 'GitHub: Dashboard',       action: 'url' },
    { name: 'GitHub: Pull Requests',   action: 'url' },
    { name: 'GitHub: Issues',          action: 'url' },
    { name: 'GitHub: Notifications',   action: 'url' },
    { name: 'GitHub: Explore',         action: 'url' },
    { name: 'GitHub: Stars',           action: 'url' },
    { name: 'GitHub: Gists',           action: 'url' },
    { name: 'GitHub: New Repository',  action: 'url' },
    { name: 'GitHub: Search',          action: 'url', url: 'https://github.com/search?q={input}' },
  ]},
  'twitter.com': { label: 'Twitter', cmds: [
    { name: 'Twitter: Home',           action: 'url' },
    { name: 'Twitter: Explore',        action: 'url' },
    { name: 'Twitter: Notifications',  action: 'url' },
    { name: 'Twitter: Messages',       action: 'url' },
    { name: 'Twitter: Bookmarks',      action: 'url' },
  ]},
  'x.com': { label: 'X (Twitter)', cmds: [
    { name: 'X: Home',                 action: 'url' },
    { name: 'X: Explore',              action: 'url' },
    { name: 'X: Notifications',        action: 'url' },
    { name: 'X: Messages',             action: 'url' },
    { name: 'X: Bookmarks',            action: 'url' },
    { name: 'X: Search',               action: 'url', url: 'https://x.com/search?q={input}' },
  ]},
  'reddit.com': { label: 'Reddit', cmds: [
    { name: 'Reddit: Home',            action: 'url' },
    { name: 'Reddit: Popular',         action: 'url' },
    { name: 'Reddit: All',             action: 'url' },
    { name: 'Reddit: Saved',           action: 'url' },
    { name: 'Reddit: Inbox',           action: 'url' },
    { name: 'Reddit: Search',          action: 'url', url: 'https://www.reddit.com/search?q={input}' },
  ]},
  'linkedin.com': { label: 'LinkedIn', cmds: [
    { name: 'LinkedIn: Feed',          action: 'url' },
    { name: 'LinkedIn: My Network',    action: 'url' },
    { name: 'LinkedIn: Jobs',          action: 'url' },
    { name: 'LinkedIn: Messaging',     action: 'url' },
    { name: 'LinkedIn: Notifications', action: 'url' },
  ]},
  'mail.google.com': { label: 'Gmail', cmds: [
    { name: 'Gmail: Inbox',            action: 'url' },
    { name: 'Gmail: Sent',             action: 'url' },
    { name: 'Gmail: Drafts',           action: 'url' },
    { name: 'Gmail: Compose',          action: 'url' },
    { name: 'Gmail: Starred',          action: 'url' },
  ]},
  '*': { label: 'Global', cmds: [
    { name: 'Search: Google',          action: 'url', url: 'https://www.google.com/search?q={input}' },
    { name: 'Search: YouTube',         action: 'url', url: 'https://www.youtube.com/results?search_query={input}' },
    { name: 'Search: GitHub',          action: 'url', url: 'https://github.com/search?q={input}' },
    { name: 'Go Back',                 action: 'js' },
    { name: 'Go Forward',              action: 'js' },
    { name: 'Reload Page',             action: 'js' },
    { name: 'Hard Reload',             action: 'js' },
    { name: 'Scroll to Top',           action: 'js' },
    { name: 'Scroll to Bottom',        action: 'js' },
    { name: 'Copy Page URL',           action: 'js' },
    { name: 'Copy Page Title',         action: 'js' },
    { name: 'Copy Title + URL',        action: 'js' },
    { name: 'Toggle Dark Mode',        action: 'js' },
    { name: 'Increase Font Size',      action: 'js' },
    { name: 'Decrease Font Size',      action: 'js' },
    { name: 'Reset Font Size',         action: 'js' },
    { name: 'Print Page',              action: 'js' },
    { name: 'View Page Source',        action: 'newtab' },
    { name: 'Focus First Input',       action: 'js' },
    { name: 'Open: Google',            action: 'newtab' },
    { name: 'Open: Gmail',             action: 'newtab' },
    { name: 'Open: GitHub',            action: 'newtab' },
    { name: 'Open: YouTube',           action: 'newtab' },
    { name: 'Open Command Center Settings', action: 'js' },
  ]},
};
