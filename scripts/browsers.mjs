// Starts the browsers that the checks and the pictures need. Both are optional, and a missing one is said in one plain line.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

/** The small program that takes pictures with the WebKit of macOS. It is compiled on first use. Returns null if that is not possible here. */
export function webkit() {
  const source = join(root, 'scripts/shot.swift'), out = join(root, 'build/shot');
  if (process.platform !== 'darwin') { console.log('WebKit: skipped, this needs macOS.'); return null; }
  if (existsSync(out) && statSync(out).mtimeMs >= statSync(source).mtimeMs) return out;
  mkdirSync(join(root, 'build'), { recursive: true });
  try { execFileSync('swiftc', ['-O', source, '-o', out], { stdio: ['ignore', 'ignore', 'pipe'] }); return out; }
  catch { console.log('WebKit: skipped, swiftc did not work. It comes with the command line tools of Xcode.'); return null; }
}

const CHROMES = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/usr/bin/google-chrome', '/usr/bin/chromium', 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'];
/** Runs code in a page inside a Chrome without a window and with an empty profile. Returns the text the code returns, or null without Chrome. */
export function chrome(html, code) {
  const app = CHROMES.find(p => p && existsSync(p));
  if (!app) { console.log('Chrome: skipped, not found. Set CHROME to its path.'); return null; }
  const dir = mkdtempSync(join(tmpdir(), 'beetles-chrome-')), file = join(dir, 'page.html');
  try {
    writeFileSync(file, html.replace('</body>', () => `<script type="module">let text; try { text = await (async () => { ${code} })(); } catch (e) { text = 'page error: ' + e; } const p = document.createElement('pre'); p.id = 'answer'; p.textContent = btoa(unescape(encodeURIComponent(text))); document.body.append(p);</script></body>`));
    const dom = execFileSync(app, ['--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-background-networking', `--user-data-dir=${join(dir, 'profile')}`, '--virtual-time-budget=60000', '--timeout=90000', '--dump-dom', pathToFileURL(file).href], { encoding: 'utf8', maxBuffer: 1e9, timeout: 120000, stdio: ['ignore', 'pipe', 'ignore'] });
    const m = dom.match(/<pre id="answer">([^<]*)<\/pre>/);
    return m ? Buffer.from(m[1], 'base64').toString('utf8') : 'page error: no answer came back';
  } catch (e) { return `page error: Chrome stopped (${e.code || e.status})`; } finally { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
}
