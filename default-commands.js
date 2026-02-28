/**
 * default-commands.js
 * Built-in commands for popular sites + global commands.
 * Each command: { name, action, url?, code?, prompt?, source }
 * action: 'url' | 'newtab' | 'js'
 * url may contain {input} placeholder → triggers input mode
 */

const DEFAULT_COMMANDS_BY_SITE = {
  'bilibili.com': [
    { name: 'Bilibili: My Space',      action: 'url', url: 'https://space.bilibili.com',                          source: 'bilibili' },
    { name: 'Bilibili: Home',          action: 'url', url: 'https://www.bilibili.com',                            source: 'bilibili' },
    { name: 'Bilibili: Dynamic Feed',  action: 'url', url: 'https://t.bilibili.com',                              source: 'bilibili' },
    { name: 'Bilibili: Trending',      action: 'url', url: 'https://www.bilibili.com/v/popular/rank/all',         source: 'bilibili' },
    { name: 'Bilibili: History',       action: 'url', url: 'https://www.bilibili.com/account/history',            source: 'bilibili' },
    { name: 'Bilibili: Favorites',     action: 'url', url: 'https://www.bilibili.com/account/fav',               source: 'bilibili' },
    { name: 'Bilibili: Watch Later',   action: 'url', url: 'https://www.bilibili.com/watchlater/',               source: 'bilibili' },
    { name: 'Bilibili: Search',        action: 'url', url: 'https://search.bilibili.com/all?keyword={input}',    source: 'bilibili', prompt: 'Search Bilibili for...' },
  ],

  'youtube.com': [
    { name: 'YouTube: Home',           action: 'url', url: 'https://www.youtube.com',                            source: 'youtube' },
    { name: 'YouTube: Subscriptions',  action: 'url', url: 'https://www.youtube.com/feed/subscriptions',        source: 'youtube' },
    { name: 'YouTube: Trending',       action: 'url', url: 'https://www.youtube.com/feed/trending',             source: 'youtube' },
    { name: 'YouTube: Watch Later',    action: 'url', url: 'https://www.youtube.com/playlist?list=WL',          source: 'youtube' },
    { name: 'YouTube: History',        action: 'url', url: 'https://www.youtube.com/feed/history',              source: 'youtube' },
    { name: 'YouTube: Liked Videos',   action: 'url', url: 'https://www.youtube.com/playlist?list=LL',          source: 'youtube' },
    { name: 'YouTube: Search',         action: 'url', url: 'https://www.youtube.com/results?search_query={input}', source: 'youtube', prompt: 'Search YouTube for...' },
  ],

  'github.com': [
    { name: 'GitHub: Dashboard',       action: 'url', url: 'https://github.com',                                source: 'github' },
    { name: 'GitHub: Pull Requests',   action: 'url', url: 'https://github.com/pulls',                         source: 'github' },
    { name: 'GitHub: Issues',          action: 'url', url: 'https://github.com/issues',                        source: 'github' },
    { name: 'GitHub: Notifications',   action: 'url', url: 'https://github.com/notifications',                 source: 'github' },
    { name: 'GitHub: Explore',         action: 'url', url: 'https://github.com/explore',                       source: 'github' },
    { name: 'GitHub: Stars',           action: 'url', url: 'https://github.com/stars',                         source: 'github' },
    { name: 'GitHub: Gists',           action: 'url', url: 'https://gist.github.com',                          source: 'github' },
    { name: 'GitHub: New Repository',  action: 'url', url: 'https://github.com/new',                           source: 'github' },
    { name: 'GitHub: Search',          action: 'url', url: 'https://github.com/search?q={input}',              source: 'github', prompt: 'Search GitHub for...' },
  ],

  'twitter.com': [
    { name: 'Twitter: Home',           action: 'url', url: 'https://twitter.com/home',                         source: 'twitter' },
    { name: 'Twitter: Explore',        action: 'url', url: 'https://twitter.com/explore',                      source: 'twitter' },
    { name: 'Twitter: Notifications',  action: 'url', url: 'https://twitter.com/notifications',                source: 'twitter' },
    { name: 'Twitter: Messages',       action: 'url', url: 'https://twitter.com/messages',                     source: 'twitter' },
    { name: 'Twitter: Bookmarks',      action: 'url', url: 'https://twitter.com/i/bookmarks',                  source: 'twitter' },
  ],

  'x.com': [
    { name: 'X: Home',                 action: 'url', url: 'https://x.com/home',                               source: 'x' },
    { name: 'X: Explore',              action: 'url', url: 'https://x.com/explore',                            source: 'x' },
    { name: 'X: Notifications',        action: 'url', url: 'https://x.com/notifications',                      source: 'x' },
    { name: 'X: Messages',             action: 'url', url: 'https://x.com/messages',                           source: 'x' },
    { name: 'X: Bookmarks',            action: 'url', url: 'https://x.com/i/bookmarks',                        source: 'x' },
    { name: 'X: Search',               action: 'url', url: 'https://x.com/search?q={input}',                   source: 'x', prompt: 'Search X for...' },
  ],

  'reddit.com': [
    { name: 'Reddit: Home',            action: 'url', url: 'https://www.reddit.com',                           source: 'reddit' },
    { name: 'Reddit: Popular',         action: 'url', url: 'https://www.reddit.com/r/popular',                 source: 'reddit' },
    { name: 'Reddit: All',             action: 'url', url: 'https://www.reddit.com/r/all',                     source: 'reddit' },
    { name: 'Reddit: Saved',           action: 'url', url: 'https://www.reddit.com/saved',                     source: 'reddit' },
    { name: 'Reddit: Inbox',           action: 'url', url: 'https://www.reddit.com/message/inbox',             source: 'reddit' },
    { name: 'Reddit: Search',          action: 'url', url: 'https://www.reddit.com/search?q={input}',          source: 'reddit', prompt: 'Search Reddit for...' },
  ],

  'linkedin.com': [
    { name: 'LinkedIn: Feed',          action: 'url', url: 'https://www.linkedin.com/feed',                    source: 'linkedin' },
    { name: 'LinkedIn: My Network',    action: 'url', url: 'https://www.linkedin.com/mynetwork',               source: 'linkedin' },
    { name: 'LinkedIn: Jobs',          action: 'url', url: 'https://www.linkedin.com/jobs',                    source: 'linkedin' },
    { name: 'LinkedIn: Messaging',     action: 'url', url: 'https://www.linkedin.com/messaging',               source: 'linkedin' },
    { name: 'LinkedIn: Notifications', action: 'url', url: 'https://www.linkedin.com/notifications',           source: 'linkedin' },
  ],

  'notion.so': [
    { name: 'Notion: Home',            action: 'url', url: 'https://www.notion.so',                            source: 'notion' },
  ],

  'mail.google.com': [
    { name: 'Gmail: Inbox',            action: 'url', url: 'https://mail.google.com/mail/u/0/#inbox',          source: 'gmail' },
    { name: 'Gmail: Sent',             action: 'url', url: 'https://mail.google.com/mail/u/0/#sent',           source: 'gmail' },
    { name: 'Gmail: Drafts',           action: 'url', url: 'https://mail.google.com/mail/u/0/#drafts',         source: 'gmail' },
    { name: 'Gmail: Compose',          action: 'url', url: 'https://mail.google.com/mail/u/0/#compose',        source: 'gmail' },
    { name: 'Gmail: Starred',          action: 'url', url: 'https://mail.google.com/mail/u/0/#starred',        source: 'gmail' },
  ],
};

const GLOBAL_COMMANDS = [
  // Search
  { name: 'Search: Google',       action: 'url', url: 'https://www.google.com/search?q={input}',       source: 'global', prompt: 'Search Google for...' },
  { name: 'Search: YouTube',      action: 'url', url: 'https://www.youtube.com/results?search_query={input}', source: 'global', prompt: 'Search YouTube for...' },
  { name: 'Search: GitHub',       action: 'url', url: 'https://github.com/search?q={input}',           source: 'global', prompt: 'Search GitHub for...' },

  // Navigation
  { name: 'Go Back',              action: 'js',  code: 'history.back()',                                source: 'global' },
  { name: 'Go Forward',           action: 'js',  code: 'history.forward()',                             source: 'global' },
  { name: 'Reload Page',          action: 'js',  code: 'location.reload()',                             source: 'global' },
  { name: 'Hard Reload',          action: 'js',  code: 'location.reload(true)',                         source: 'global' },

  // Scroll
  { name: 'Scroll to Top',        action: 'js',  code: 'window.scrollTo({top:0,behavior:"smooth"})',   source: 'global' },
  { name: 'Scroll to Bottom',     action: 'js',  code: 'window.scrollTo({top:document.body.scrollHeight,behavior:"smooth"})', source: 'global' },

  // Clipboard
  { name: 'Copy Page URL',        action: 'js',  code: 'navigator.clipboard.writeText(window.location.href)', source: 'global' },
  { name: 'Copy Page Title',      action: 'js',  code: 'navigator.clipboard.writeText(document.title)',       source: 'global' },
  { name: 'Copy Title + URL',     action: 'js',  code: 'navigator.clipboard.writeText(document.title + "\\n" + window.location.href)', source: 'global' },

  // Display
  {
    name: 'Toggle Dark Mode',
    action: 'js',
    code: `(function(){
      const id='__cc_dark';
      const el=document.getElementById(id);
      if(el){el.remove();return;}
      const s=document.createElement('style');
      s.id=id;
      s.textContent='html{filter:invert(1) hue-rotate(180deg)!important}img,video,canvas,svg{filter:invert(1) hue-rotate(180deg)!important}';
      document.head.appendChild(s);
    })()`,
    source: 'global'
  },
  { name: 'Increase Font Size',   action: 'js',  code: 'document.body.style.fontSize=(parseFloat(getComputedStyle(document.body).fontSize)+2)+"px"', source: 'global' },
  { name: 'Decrease Font Size',   action: 'js',  code: 'document.body.style.fontSize=(parseFloat(getComputedStyle(document.body).fontSize)-2)+"px"', source: 'global' },
  { name: 'Reset Font Size',      action: 'js',  code: 'document.body.style.fontSize=""', source: 'global' },

  // Page actions
  { name: 'Print Page',           action: 'js',  code: 'window.print()', source: 'global' },
  { name: 'View Page Source',     action: 'newtab', url: 'view-source:CURRENT', source: 'global' },
  { name: 'Focus First Input',    action: 'js',  code: 'document.querySelector("input:not([type=hidden]),textarea")?.focus()', source: 'global' },
  { name: 'Select All Text',      action: 'js',  code: 'document.execCommand("selectAll")', source: 'global' },

  // Open in new tab
  { name: 'Open: Google',         action: 'newtab', url: 'https://www.google.com',     source: 'global' },
  { name: 'Open: Gmail',          action: 'newtab', url: 'https://mail.google.com',    source: 'global' },
  { name: 'Open: GitHub',         action: 'newtab', url: 'https://github.com',         source: 'global' },
  { name: 'Open: YouTube',        action: 'newtab', url: 'https://www.youtube.com',    source: 'global' },

  // Extension settings
  { name: 'Open Command Center Settings', action: 'js', code: 'chrome.runtime.sendMessage({action:"openOptions"})', source: 'global' },
];

/**
 * Returns commands relevant to the current hostname (site-specific + global).
 */
function getDefaultCommands(hostname) {
  const siteCommands = [];
  for (const [pattern, cmds] of Object.entries(DEFAULT_COMMANDS_BY_SITE)) {
    if (hostname.includes(pattern)) {
      siteCommands.push(...cmds);
    }
  }
  return [...siteCommands, ...GLOBAL_COMMANDS];
}
