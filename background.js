// Open options page when extension icon is clicked
chrome.action.onClicked.addListener(() => {
  chrome.runtime.openOptionsPage();
});

// Execute a user js: command in the page's MAIN world.
// Used as a fallback when the page CSP blocks eval/new Function in the
// content script's isolated world (chrome.scripting bypasses page CSP).
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || msg.action !== 'execJs') return;
  const tabId = sender.tab && sender.tab.id;
  if (!tabId) {
    sendResponse({ ok: false, error: 'no tab id' });
    return;
  }
  chrome.scripting.executeScript({
    target: { tabId },
    world: 'MAIN',
    func: (code, input) => {
      const src = input == null
        ? code
        : code.replace(/\{input\}/g, JSON.stringify(String(input)));
      try {
        (0, eval)(src); // indirect eval → global scope; MAIN world has no extension CSP
        return { ok: true };
      } catch (err) {
        return { ok: false, error: String(err) };
      }
    },
    args: [msg.code, msg.input ?? null],
  })
    .then((results) => sendResponse((results && results[0] && results[0].result) || { ok: true }))
    .catch((err) => sendResponse({ ok: false, error: String(err) }));
  return true; // async sendResponse
});

// Set default DSL on first install
chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  if (reason === 'install') {
    const defaultDSL = `# Chrome Command Center — Custom Commands
#
# SYNTAX
#   [hostname]              Section for a site (e.g. [github.com])
#   [*]                     Applies to every page
#   Name = https://...      Navigate current tab to URL
#   Name = newtab: https:// Open URL in a new tab
#   Name = js: <code>       Execute JavaScript on the page
#
# TEMPLATE COMMANDS (prompts for input before running)
#   Search = https://example.com/search?q={input}
#
# Lines starting with # are comments.
# ─────────────────────────────────────────────────────────────

[bilibili.com]
# My Channel = https://space.bilibili.com/YOUR_UID

[github.com]
# My Profile = https://github.com/YOUR_USERNAME

[youtube.com]
# My Channel = https://www.youtube.com/channel/YOUR_CHANNEL_ID

[*]
# My Dashboard = https://example.com/dashboard
`;
    await chrome.storage.sync.set({ userCommandsDSL: defaultDSL });
  }
});
