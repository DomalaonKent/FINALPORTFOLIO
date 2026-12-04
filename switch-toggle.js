// Run from project root:  node switch-toggle.js
const fs = require('fs');
const path = require('path');

const MAIN_CSS = `.theme-btn {
  position: relative; flex-shrink: 0;
  width: 52px; height: 28px; padding: 0; margin-left: 12px;
  border: none; border-radius: 999px;
  background: var(--nav-active-bg);
  cursor: pointer; transition: background 0.3s ease;
}
.theme-btn::after {
  content: ''; position: absolute; top: 3px; left: 3px;
  width: 22px; height: 22px; border-radius: 50%;
  background: var(--bg);
  transition: transform 0.3s ease, background 0.3s ease;
}
[data-theme="dark"] .theme-btn::after { transform: translateX(24px); }
.theme-btn:focus-visible { outline: 2px solid var(--text-muted); outline-offset: 3px; }
.theme-btn .theme-icon, .theme-btn .theme-label { display: none; }`;

const SUB_CSS = `.theme-btn{position:relative;flex-shrink:0;width:52px;height:28px;padding:0;border:0;border-radius:999px;background:var(--ink);cursor:pointer;transition:background .3s ease}
.theme-btn::after{content:'';position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:var(--cream);transition:transform .3s ease,background .3s ease}
[data-theme="dark"] .theme-btn::after{transform:translateX(24px)}
.theme-btn:focus-visible{outline:2px solid var(--ink-light);outline-offset:3px}
.theme-btn .theme-icon,.theme-btn .theme-label{display:none}`;

const SKIP = new Set(['node_modules', '.git']);
let changed = 0;

function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    if (SKIP.has(f)) continue;
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) { walk(p); continue; }
    const ext = path.extname(f);
    if (!['.html', '.css', '.js'].includes(ext) || f === 'switch-toggle.js') continue;

    const orig = fs.readFileSync(p, 'utf8');
    let s = orig;

    if (ext === '.html') {
      s = s.replace(/<button class="theme-btn"([^>]*)>[\s\S]*?<\/button>/g, (m, attrs) => {
        if (!/aria-label/.test(attrs)) attrs += ' aria-label="Toggle light and dark mode"';
        return `<button class="theme-btn"${attrs}></button>`;
      });
    }
    if (ext === '.html' || ext === '.js') {
      // buang yung icon/label text updates (wala na silang laman)
      s = s.replace(/^[ \t]*(?:btn|document)\.querySelector\('\.theme-(?:icon|label)'\)\.textContent[^\n]*\r?\n/gm, '');
    }
    if (ext === '.css') {
      if (f === 'style.css') {
        s = s.replace(/\.theme-btn\s*\{[^}]*\}/, MAIN_CSS);
      } else if (/\.theme-btn\{/.test(s)) {
        s = s.replace(/\.theme-btn\{[^}]*\}\r?\n\.theme-btn:hover\{[^}]*\}/, SUB_CSS);
      }
    }

    if (s !== orig) { fs.writeFileSync(p, s); changed++; console.log('updated', p); }
  }
}
walk(process.cwd());
console.log('\nDone. Files updated:', changed);