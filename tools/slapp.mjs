// Släpp en ny spelversion till iPhone-appen som självuppdatering (inget nytt App Store-bygge):
//   node tools/slapp.mjs 1.0.1 "Vad som är nytt"
//   node tools/slapp.mjs 1.0.1 --prova      visar om spärren släpper igenom och provbygger paketet, publicerar aldrig
// 1. VERSION i js/config.js.  2. app/paket.mjs bygger app/www och packar app-paket/seatsort-<version>.zip.
// 3. version.json i repots rot: {version, title, zip, sha256}. Appen (js/appupdate.js) läser WEB + version.json, hämtar
//    paketet och byter vid nästa start.  4. commit, tagg v<version>, push (tools/push.sh) → GitHub Pages (~1 min).
// Medan en version ligger hos App Review stoppar skriptet sig självt (regeln i appstore.md).
// Ett nytt App Store-bygge behövs bara när något i app/ (Capacitor, tillägg, Info.plist, appikonen) ändrats.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROVA = process.argv.includes('--prova');
const [V, title = ''] = process.argv.slice(2).filter((a) => a !== '--prova');
if (!/^\d+\.\d+\.\d+$/.test(V || '')) { console.log('använd: node tools/slapp.mjs 1.0.1 "Vad som är nytt" [--prova]'); process.exit(1); }
const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8' }).trim();
// Spärren: inget släpp medan en version ligger hos Apple. Går läget inte att läsa blir det heller inget släpp.
let lage = ''; try { lage = execFileSync(process.execPath, [path.join(ROOT, 'app', 'tools', 'asc-app.mjs'), 'lage'], { cwd: ROOT, encoding: 'utf8' }); } catch { /* oläsbart läge = stopp */ }
const hinder = !/läget läst/.test(lage) ? 'läget i App Store Connect gick inte att läsa'
  : /WAITING_FOR_REVIEW|IN_REVIEW/.test(lage) ? 'en version ligger hos App Review, släpp när den är godkänd'
    : !/READY_FOR_SALE|READY_FOR_DISTRIBUTION/.test(lage) ? 'ingen version är ute i App Store än'
      : git('branch', '--show-current') !== 'master' ? 'släpp från master, inte från en arbetsgren' : '';
// Nytt innehåll går via App Review: är 1.0 den som är ute packas uppdateringen utan 1.1-innehållet (js/config.js INNEHALL)
const UTE = lage.match(/version (\d+(?:\.\d+)+) (?:READY_FOR_SALE|READY_FOR_DISTRIBUTION)/)?.[1] || '1.0';
const [a1, b1] = UTE.split('.').map(Number), env = { ...process.env };
if (a1 === 1 && b1 < 1) env.UTAN_INNEHALL = '1'; else delete env.UTAN_INNEHALL;
console.log(`ute i App Store: ${UTE} → nytt innehåll ${env.UTAN_INNEHALL ? 'avstängt' : 'med'}`);
if (PROVA) {   // packar i tools/out/paket och slutar här: ingen fil i repot ändras, inget committas eller pushas
  console.log(hinder ? `spärren: STOPP, ${hinder}` : 'spärren: fritt att släppa');
  execFileSync(process.execPath, [path.join(ROOT, 'app', 'paket.mjs'), 'tools/out/paket'], { cwd: ROOT, env, stdio: 'inherit' });
  process.exit(0);
}
if (hinder) { console.error(`STOPP: ${hinder}.`); process.exit(1); }
const cfgF = path.join(ROOT, 'js', 'config.js');
fs.writeFileSync(cfgF, fs.readFileSync(cfgF, 'utf8').replace(/export const VERSION = '[^']*';/, `export const VERSION = '${V}';`));
const ut = execFileSync(process.execPath, [path.join(ROOT, 'app', 'paket.mjs')], { cwd: ROOT, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
process.stdout.write(ut);
const { zip, sha256 } = JSON.parse(ut.trim().split('\n').pop());
fs.writeFileSync(path.join(ROOT, 'version.json'), JSON.stringify({ version: V, title, zip, sha256 }, null, 2) + '\n');
git('add', '-A', 'js', 'app-paket', 'version.json');
git('commit', '-q', '-m', `chore(release): ${V}${title ? ' – ' + title : ''}\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`);
git('tag', `v${V}`);
execFileSync('bash', [path.join(ROOT, 'tools', 'push.sh'), 'origin', 'HEAD', `v${V}`], { cwd: ROOT, stdio: 'inherit' });
console.log(`✓ ${V} släppt: Pages om ~1 min, appen vid nästa start (+ en omstart)`);
