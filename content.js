/**
 * content.js — Chrome Command Center
 * Injects a VS Code-like command palette into every page.
 * Opens with Cmd+Shift+P (Mac) or Ctrl+Shift+P (Win/Linux).
 *
 * Uses Shadow DOM so page styles never leak in or out.
 * Depends on: default-commands.js, dsl-parser.js (loaded first by manifest).
 */

(function () {
  if (window.__chromeCommandCenterInit) return;
  window.__chromeCommandCenterInit = true;

  // ─────────────────────────────────────────────────────────────
  // Styles (inlined so they live inside Shadow DOM)
  // ─────────────────────────────────────────────────────────────
  const STYLES = `
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :host {
      all: initial;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'SF Pro Display', Roboto, Helvetica, sans-serif;
      font-size: 13px;
    }

    /* ── Overlay ── */
    .overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.45);
      display: flex;
      align-items: flex-start;
      justify-content: center;
      padding-top: 15vh;
      z-index: 2147483647;
    }
    .overlay.hidden { display: none; }

    /* ── Panel ── */
    .panel {
      width: 640px;
      max-width: min(90vw, 640px);
      background: #1e1e1e;
      border: 1px solid #454545;
      border-radius: 6px;
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(255,255,255,0.04);
      overflow: hidden;
      animation: appear 0.12s cubic-bezier(0.16, 1, 0.3, 1);
    }

    @keyframes appear {
      from { opacity: 0; transform: translateY(-10px) scale(0.97); }
      to   { opacity: 1; transform: translateY(0)     scale(1);    }
    }

    /* ── Search bar ── */
    .search-bar {
      display: flex;
      align-items: center;
      padding: 0 14px;
      border-bottom: 1px solid #3c3c3c;
      gap: 10px;
    }

    .search-bar-icon {
      color: #858585;
      font-size: 15px;
      flex-shrink: 0;
      line-height: 1;
    }

    .search-input {
      flex: 1;
      padding: 13px 0;
      background: transparent;
      border: none;
      color: #d4d4d4;
      font-size: 14px;
      font-family: inherit;
      outline: none;
      line-height: 1.4;
      min-width: 0;
    }
    .search-input::placeholder { color: #5a5a5a; }

    .back-btn {
      display: flex;
      align-items: center;
      gap: 5px;
      background: none;
      border: 1px solid #454545;
      border-radius: 4px;
      color: #858585;
      font-size: 11px;
      font-family: inherit;
      padding: 3px 8px;
      cursor: pointer;
      flex-shrink: 0;
      line-height: 1.5;
    }
    .back-btn:hover { background: #2d2d2d; color: #cccccc; border-color: #606060; }

    /* ── Command list ── */
    .command-list {
      max-height: 376px;
      overflow-y: auto;
      overscroll-behavior: contain;
    }
    .command-list::-webkit-scrollbar { width: 5px; }
    .command-list::-webkit-scrollbar-track { background: transparent; }
    .command-list::-webkit-scrollbar-thumb { background: #3c3c3c; border-radius: 3px; }

    /* ── Command item ── */
    .cmd-item {
      display: flex;
      align-items: center;
      padding: 7px 14px;
      gap: 9px;
      cursor: pointer;
      color: #cccccc;
      line-height: 1.5;
      user-select: none;
    }
    .cmd-item:hover,
    .cmd-item.selected { background: #094771; }

    .cmd-icon {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      color: #858585;
      opacity: 0.7;
    }
    .cmd-item.selected .cmd-icon { color: #75beff; opacity: 1; }

    .cmd-name {
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 13px;
    }
    .cmd-name mark {
      background: none;
      color: #9cdcfe;
      font-weight: 600;
    }
    .cmd-item.selected .cmd-name mark { color: #c5e3ff; }

    .cmd-badge {
      font-size: 11px;
      color: #6a6a6a;
      background: #252526;
      padding: 1px 6px;
      border-radius: 3px;
      flex-shrink: 0;
      max-width: 90px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .cmd-item.selected .cmd-badge { background: #143d5c; color: #8cb8cf; }

    /* ── Input mode ── */
    .input-mode-context {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 7px 14px;
      color: #5a5a5a;
      font-size: 12px;
      border-bottom: 1px solid #252526;
      background: #1a1a1a;
    }
    .input-mode-context .cmd-label {
      color: #cccccc;
      font-weight: 500;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      flex: 1;
    }
    .input-mode-context .esc-hint {
      font-size: 11px;
      opacity: 0.5;
      flex-shrink: 0;
    }

    /* ── Empty state ── */
    .empty {
      padding: 28px 16px;
      text-align: center;
      color: #5a5a5a;
      font-size: 13px;
    }

    /* ── Footer ── */
    .footer {
      display: flex;
      gap: 14px;
      padding: 5px 14px;
      border-top: 1px solid #252526;
      background: #1a1a1a;
    }
    .footer-hint {
      display: flex;
      align-items: center;
      gap: 4px;
      color: #4a4a4a;
      font-size: 11px;
    }
    .kbd {
      display: inline-flex;
      align-items: center;
      background: #252526;
      border: 1px solid #3c3c3c;
      border-radius: 3px;
      padding: 1px 5px;
      font-size: 10px;
      font-family: inherit;
      color: #6a6a6a;
      line-height: 1.6;
    }
  `;

  // ─────────────────────────────────────────────────────────────
  // Utility
  // ─────────────────────────────────────────────────────────────
  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /** Fuzzy match score — higher is better, 0 = no match */
  function fuzzyScore(str, pattern) {
    const s = str.toLowerCase();
    const p = pattern.toLowerCase();
    let score = 0, si = 0, pi = 0, lastMatch = -2;

    while (si < s.length && pi < p.length) {
      if (s[si] === p[pi]) {
        score += 1;
        if (si === lastMatch + 1) score += 3;                            // consecutive
        if (si === 0 || ' :-/\\._'.includes(s[si - 1])) score += 2;    // word-start
        lastMatch = si;
        pi++;
      }
      si++;
    }
    return pi === p.length ? score : 0;
  }

  /** Wrap fuzzy-matched characters in <mark> */
  function fuzzyHighlight(str, pattern) {
    const sLow = str.toLowerCase();
    const pLow = pattern.toLowerCase();
    const matched = new Set();
    let si = 0, pi = 0;

    while (si < sLow.length && pi < pLow.length) {
      if (sLow[si] === pLow[pi]) { matched.add(si); pi++; }
      si++;
    }
    if (pi < pLow.length) return esc(str);

    return Array.from(str).map((ch, i) =>
      matched.has(i) ? `<mark>${esc(ch)}</mark>` : esc(ch)
    ).join('');
  }

  // ─────────────────────────────────────────────────────────────
  // CommandCenter class
  // ─────────────────────────────────────────────────────────────
  class CommandCenter {
    constructor() {
      this.isOpen        = false;
      this.commands      = [];      // all commands for current page
      this.filtered      = [];      // currently shown
      this.selectedIdx   = 0;
      this.mode          = 'search'; // 'search' | 'input'
      this.pendingCmd    = null;
      this.lastActiveElement = null; // focused element before palette opened

      // DOM refs
      this.host          = null;
      this.shadow        = null;
      this.overlay       = null;
      this.panel         = null;
      this.searchIcon    = null;
      this.backBtn       = null;
      this.searchInput   = null;
      this.commandList   = null;

      this._init();
    }

    async _init() {
      this._buildUI();
      await this._loadCommands();
      this._bindKeys();
      this._watchStorage();
    }

    // ── Build UI ──────────────────────────────────────────────

    _buildUI() {
      // Shadow host appended to <html> so it survives body replacements
      this.host = document.createElement('div');
      this.host.id = 'chrome-cc-host';
      this.shadow = this.host.attachShadow({ mode: 'open' });

      const style = document.createElement('style');
      style.textContent = STYLES;
      this.shadow.appendChild(style);

      // Overlay
      this.overlay = this._el('div', 'overlay hidden');
      this.overlay.addEventListener('click', e => {
        if (e.target === this.overlay) this.close();
      });

      // Panel
      this.panel = this._el('div', 'panel');

      // Search bar
      const bar = this._el('div', 'search-bar');

      this.searchIcon = this._el('span', 'search-bar-icon');
      this.searchIcon.textContent = '⌕';

      this.backBtn = this._el('button', 'back-btn');
      this.backBtn.textContent = '← back';
      this.backBtn.style.display = 'none';
      this.backBtn.addEventListener('click', () => this._exitInputMode());

      this.searchInput = this._el('input', 'search-input');
      this.searchInput.type = 'text';
      this.searchInput.placeholder = 'Type a command…';
      this.searchInput.autocomplete = 'off';
      this.searchInput.spellcheck = false;
      this.searchInput.addEventListener('input', () => {
        if (this.mode === 'search') this._filter();
      });

      bar.append(this.searchIcon, this.searchInput, this.backBtn);

      // Command list
      this.commandList = this._el('div', 'command-list');

      // Footer
      const footer = this._el('div', 'footer');
      footer.innerHTML = `
        <span class="footer-hint"><kbd class="kbd">↑↓</kbd> navigate</span>
        <span class="footer-hint"><kbd class="kbd">↵</kbd> select</span>
        <span class="footer-hint"><kbd class="kbd">Esc</kbd> close</span>
      `;

      this.panel.append(bar, this.commandList, footer);
      this.overlay.appendChild(this.panel);
      this.shadow.appendChild(this.overlay);

      document.documentElement.appendChild(this.host);
    }

    _el(tag, cls) {
      const el = document.createElement(tag);
      if (cls) el.className = cls;
      return el;
    }

    // ── Load commands ─────────────────────────────────────────

    async _loadCommands() {
      const hostname = window.location.hostname;
      const defaults = typeof getDefaultCommands === 'function'
        ? getDefaultCommands(hostname) : [];

      let userCmds = [];
      try {
        const res = await chrome.storage.sync.get(['userCommandsDSL']);
        if (res.userCommandsDSL && typeof parseUserDSL === 'function') {
          userCmds = parseUserDSL(res.userCommandsDSL, hostname);
        }
      } catch (_) { /* storage unavailable on some pages */ }

      this.commands = [...userCmds, ...defaults];
    }

    // ── Keyboard handling ─────────────────────────────────────

    _bindKeys() {
      document.addEventListener('keydown', e => {
        const isMac = /mac/i.test(navigator.userAgent);
        const mod   = isMac ? e.metaKey : e.ctrlKey;

        // Toggle shortcut: Cmd/Ctrl + Shift + P
        if (mod && e.shiftKey && e.key.toLowerCase() === 'p') {
          e.preventDefault();
          e.stopPropagation();
          this.toggle();
          return;
        }

        if (!this.isOpen) return;

        switch (e.key) {
          case 'Escape':
            e.preventDefault(); e.stopPropagation();
            this.mode === 'input' ? this._exitInputMode() : this.close();
            break;
          case 'ArrowDown':
            if (this.mode === 'search') { e.preventDefault(); e.stopPropagation(); this._move(1); }
            break;
          case 'ArrowUp':
            if (this.mode === 'search') { e.preventDefault(); e.stopPropagation(); this._move(-1); }
            break;
          case 'Enter':
            e.preventDefault(); e.stopPropagation();
            this.mode === 'input' ? this._runWithInput() : this._runSelected();
            break;
          case 'Tab':
            if (this.mode === 'search') { e.preventDefault(); e.stopPropagation(); this._move(e.shiftKey ? -1 : 1); }
            break;
        }
      }, /* capture */ true);
    }

    _watchStorage() {
      try {
        chrome.storage.onChanged.addListener((changes, ns) => {
          if (ns === 'sync' && changes.userCommandsDSL) this._loadCommands();
        });
      } catch (_) {}
    }

    // ── Open / Close ──────────────────────────────────────────

    toggle() { this.isOpen ? this.close() : this.open(); }

    open() {
      this.isOpen = true;
      // Remember what had focus before we steal it, so js: commands
      // (e.g. insert-at-cursor) can target the right element.
      this.lastActiveElement = (() => {
        const el = document.activeElement;
        return (el && el !== document.body && el !== document.documentElement) ? el : null;
      })();
      this.mode = 'search';
      this.pendingCmd = null;
      this.backBtn.style.display = 'none';
      this.searchIcon.style.display = '';
      this.searchInput.value = '';
      this.searchInput.placeholder = 'Type a command…';
      this.overlay.classList.remove('hidden');
      this._filter();
      requestAnimationFrame(() => this.searchInput.focus());
    }

    close() {
      this.isOpen = false;
      this.overlay.classList.add('hidden');
      this.mode = 'search';
      this.pendingCmd = null;
    }

    // ── Filter & Render ───────────────────────────────────────

    _filter() {
      const q = this.searchInput.value.trim();
      if (!q) {
        this.filtered = this.commands.slice(0, 30);
      } else {
        this.filtered = this.commands
          .map(cmd => ({ cmd, score: fuzzyScore(cmd.name, q) }))
          .filter(({ score }) => score > 0)
          .sort((a, b) => b.score - a.score)
          .slice(0, 30)
          .map(({ cmd }) => cmd);
      }
      this.selectedIdx = 0;
      this._render();
    }

    _render() {
      this.commandList.innerHTML = '';

      if (this.filtered.length === 0) {
        const empty = this._el('div', 'empty');
        empty.textContent = this.searchInput.value.trim()
          ? 'No commands match — try a different query'
          : 'No commands available for this page';
        this.commandList.appendChild(empty);
        return;
      }

      const q = this.searchInput.value.trim();
      this.filtered.forEach((cmd, i) => {
        const item = this._el('div', 'cmd-item' + (i === this.selectedIdx ? ' selected' : ''));

        const icon = this._el('span', 'cmd-icon');
        icon.textContent = this._icon(cmd);

        const name = this._el('span', 'cmd-name');
        name.innerHTML = q ? fuzzyHighlight(cmd.name, q) : esc(cmd.name);

        const badge = this._el('span', 'cmd-badge');
        badge.textContent = cmd.source || 'built-in';

        item.append(icon, name, badge);

        item.addEventListener('click', () => {
          this.selectedIdx = i;
          this._runSelected();
        });
        item.addEventListener('mousemove', () => {
          if (this.selectedIdx !== i) {
            this.selectedIdx = i;
            this._updateSel();
          }
        });

        this.commandList.appendChild(item);
      });
    }

    _icon(cmd) {
      if (cmd.action === 'js') return '⚡';
      if (cmd.action === 'newtab') return '⧉';
      if (cmd.url && cmd.url.includes('{input}')) return '⌕';
      return '→';
    }

    _updateSel() {
      this.commandList.querySelectorAll('.cmd-item').forEach((el, i) => {
        el.classList.toggle('selected', i === this.selectedIdx);
      });
    }

    _move(delta) {
      const n = this.filtered.length;
      if (!n) return;
      this.selectedIdx = (this.selectedIdx + delta + n) % n;
      this._updateSel();
      this.commandList.querySelectorAll('.cmd-item')[this.selectedIdx]
        ?.scrollIntoView({ block: 'nearest' });
    }

    // ── Execute ───────────────────────────────────────────────

    _runSelected() {
      const cmd = this.filtered[this.selectedIdx];
      if (!cmd) return;

      if ((cmd.url && cmd.url.includes('{input}')) ||
          (cmd.code && cmd.code.includes('{input}'))) {
        this._enterInputMode(cmd);
      } else {
        this.close();
        this._exec(cmd);
      }
    }

    _exec(cmd, inputVal = null) {
      // Special: open options page
      if (cmd.action === 'js' && cmd.code && cmd.code.includes('openOptions')) {
        chrome.runtime.sendMessage({ action: 'openOptions' });
        return;
      }

      // view-source shortcut
      if (cmd.action === 'newtab' && cmd.url === 'view-source:CURRENT') {
        window.open('view-source:' + window.location.href, '_blank');
        return;
      }

      let url = cmd.url;
      if (inputVal !== null && url) {
        url = url.replace(/\{input\}/g, encodeURIComponent(inputVal));
      }

      if (cmd.action === 'js') {
        // Restore focus to the element that had it before the palette
        // opened, so document.activeElement / insertText target it.
        const el = this.lastActiveElement;
        if (el && document.contains(el)) el.focus();
        try {
          // Replace {input} in JS code too
          let code = cmd.code;
          if (inputVal !== null) {
            code = code.replace(/\{input\}/g, inputVal.replace(/'/g, "\\'"));
          }
          // Run in global scope
          (new Function(code))();
        } catch (err) {
          // Pages with a CSP that blocks eval (no 'unsafe-eval') reject
          // new Function. Fall back to chrome.scripting.executeScript,
          // which runs in the page's MAIN world and bypasses page CSP.
          const isEvalBlocked = err instanceof EvalError ||
            /Content Security Policy|unsafe-eval/i.test(String(err && err.message));
          if (isEvalBlocked) {
            chrome.runtime.sendMessage(
              { action: 'execJs', code: cmd.code, input: inputVal },
              (resp) => {
                if (chrome.runtime.lastError) {
                  console.error('[CommandCenter] execJs failed:', chrome.runtime.lastError.message);
                } else if (resp && !resp.ok) {
                  console.error('[CommandCenter] execJs failed:', resp.error);
                }
              }
            );
          } else {
            console.error('[CommandCenter] JS command failed:', err);
          }
        }
      } else if (cmd.action === 'newtab') {
        window.open(url, '_blank');
      } else {
        window.location.href = url;
      }
    }

    // ── Input mode ────────────────────────────────────────────

    _enterInputMode(cmd) {
      this.mode = 'input';
      this.pendingCmd = cmd;
      this.searchInput.value = '';
      this.searchInput.placeholder = cmd.prompt || 'Type and press Enter…';

      // Show back button, hide search icon
      this.backBtn.style.display = 'flex';
      this.searchIcon.style.display = 'none';

      this.commandList.innerHTML = '';
      const ctx = this._el('div', 'input-mode-context');
      ctx.innerHTML = `
        <span>→</span>
        <span class="cmd-label">${esc(cmd.name)}</span>
        <span class="esc-hint">Esc to go back</span>
      `;
      this.commandList.appendChild(ctx);
      this.searchInput.focus();
    }

    _exitInputMode() {
      this.mode = 'search';
      this.pendingCmd = null;
      this.backBtn.style.display = 'none';
      this.searchIcon.style.display = '';
      this.searchInput.value = '';
      this.searchInput.placeholder = 'Type a command…';
      this._filter();
    }

    _runWithInput() {
      const cmd = this.pendingCmd;
      const val = this.searchInput.value;
      this.close();
      this._exec(cmd, val);
    }
  }

  // ─────────────────────────────────────────────────────────────
  // Handle messages from background (e.g., openOptions)
  // ─────────────────────────────────────────────────────────────
  try {
    chrome.runtime.onMessage.addListener((msg) => {
      if (msg && msg.action === 'openOptions') {
        chrome.runtime.openOptionsPage();
      }
    });
  } catch (_) {}

  // ─────────────────────────────────────────────────────────────
  // Boot
  // ─────────────────────────────────────────────────────────────
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new CommandCenter());
  } else {
    new CommandCenter();
  }
})();
