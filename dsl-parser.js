/**
 * dsl-parser.js
 *
 * Parses the user's custom command DSL into command objects.
 *
 * SYNTAX
 * ──────
 *   # comment
 *
 *   [hostname]           — section header; use [*] to match all sites
 *
 *   Name = URL           — navigate to URL in current tab
 *   Name = newtab: URL   — open URL in new tab
 *   Name = js: <code>    — execute JavaScript on the page
 *
 * TEMPLATE (prompts for user input before running)
 *   Name = https://example.com/search?q={input}
 *   Name = js: document.title = '{input}'
 *
 * PROMPT TEXT (optional, shown in the input field)
 *   Name = URL  | Enter your search term
 *
 * EXAMPLE
 * ──────
 *   [bilibili.com]
 *   My Space     = https://space.bilibili.com/12345678
 *   Scroll Up    = js: window.scrollTo({top:0,behavior:'smooth'})
 *   Search       = https://search.bilibili.com/all?keyword={input} | Search Bilibili for...
 *
 *   [github.com]
 *   My PRs       = https://github.com/pulls
 *
 *   [*]
 *   Dashboard    = https://my-app.example.com/dashboard
 */

/**
 * @param {string} dslText  - raw DSL string from storage
 * @param {string} hostname - current page hostname
 * @returns {Array<{name:string, action:string, url?:string, code?:string, prompt?:string, source:string}>}
 */
function parseUserDSL(dslText, hostname) {
  const commands = [];
  if (!dslText) return commands;

  const lines = dslText.split('\n');
  let currentPattern = null;

  for (let raw of lines) {
    const line = raw.trim();

    // Skip empty lines and comments
    if (!line || line.startsWith('#')) continue;

    // Section header: [pattern]
    if (line.startsWith('[') && line.endsWith(']')) {
      currentPattern = line.slice(1, -1).trim();
      continue;
    }

    // Command line must be inside a section
    if (currentPattern === null) continue;

    // Must contain '='
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;

    const name = line.slice(0, eqIdx).trim();
    const rest = line.slice(eqIdx + 1).trim();
    if (!name || !rest) continue;

    // Check hostname match
    const patternMatches =
      currentPattern === '*' ||
      hostname.includes(currentPattern) ||
      currentPattern.includes(hostname);
    if (!patternMatches) continue;

    // Split prompt text after ' | '
    const pipeIdx = rest.indexOf(' | ');
    const value  = pipeIdx !== -1 ? rest.slice(0, pipeIdx).trim() : rest;
    const prompt = pipeIdx !== -1 ? rest.slice(pipeIdx + 3).trim() : undefined;

    let cmd;

    if (value.startsWith('js:')) {
      cmd = {
        name,
        action: 'js',
        code: value.slice(3).trim(),
        source: 'custom',
      };
      if (prompt) cmd.prompt = prompt;

    } else if (value.startsWith('newtab:')) {
      cmd = {
        name,
        action: 'newtab',
        url: value.slice(7).trim(),
        source: 'custom',
      };
      if (prompt) cmd.prompt = prompt;

    } else if (value.startsWith('http://') || value.startsWith('https://') || value.includes('{input}')) {
      cmd = {
        name,
        action: 'url',
        url: value,
        source: 'custom',
      };
      if (prompt) cmd.prompt = prompt;

    } else {
      // Treat as URL (user may have omitted https://)
      cmd = {
        name,
        action: 'url',
        url: value.startsWith('//') ? 'https:' + value : 'https://' + value,
        source: 'custom',
      };
      if (prompt) cmd.prompt = prompt;
    }

    commands.push(cmd);
  }

  return commands;
}
