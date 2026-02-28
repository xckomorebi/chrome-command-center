// Open options page when extension icon is clicked
chrome.action.onClicked.addListener(() => {
  chrome.runtime.openOptionsPage();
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
