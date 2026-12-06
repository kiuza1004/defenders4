'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');

function checkFileExists(rel) {
  const full = path.join(ROOT, rel);
  assert.ok(fs.existsSync(full), `Missing required file: ${rel}`);
  return full;
}

function checkSyntax(rel) {
  const full = checkFileExists(rel);
  const src = fs.readFileSync(full, 'utf8');
  new vm.Script(src, { filename: rel });
  console.log(`  [OK] Syntax valid: ${rel}`);
}

function checkDomIds(htmlRel, jsRels) {
  const html = fs.readFileSync(path.join(ROOT, htmlRel), 'utf8');
  let totalChecked = 0;
  for (const jsRel of jsRels) {
    const src = fs.readFileSync(path.join(ROOT, jsRel), 'utf8');
    const matches = [...src.matchAll(/document\.getElementById\(['"]([a-zA-Z0-9_-]+)['"]\)/g)];
    for (const m of matches) {
      const id = m[1];
      // Dynamically injected modal/canvas IDs created inside JS are allowed if referenced via id="${id}" or id='${id}' in JS
      const inHtml = html.includes(`id="${id}"`) || html.includes(`id='${id}'`);
      const inJsTemplate = src.includes(`id="${id}"`) || src.includes(`id='${id}'`) || src.includes(`id = '${id}'`) || src.includes(`id = "${id}"`);
      assert.ok(inHtml || inJsTemplate, `DOM id="${id}" referenced in ${jsRel} not found in ${htmlRel}`);
      totalChecked += 1;
    }
  }
  console.log(`  [OK] DOM IDs verified (${totalChecked} refs): ${htmlRel}`);
}

console.log('=== Defenders 4 Unified Build & Integrity Verification ===');

// 1. Required files
const requiredFiles = [
  'index.html',
  'style.css',
  'hub.js',
  'era-bridge.js',
  'manifest.json',
  'sw.js',
  '.nojekyll',
  'icon-192.png',
  'icon-512.png',
  'medieval/index.html',
  'medieval/style.css',
  'medieval/art.js',
  'medieval/game.js',
  'medieval/icon-192.png',
  'modern/index.html',
  'modern/style.css',
  'modern/js/config.js',
  'modern/js/sound.js',
  'modern/js/art.js',
  'modern/js/renderer.js',
  'modern/js/customizer.js',
  'modern/js/game.js',
  'modern/icon-192.png',
  'space/index.html',
  'space/style.css',
  'space/art.js',
  'space/game.js',
  'space/icon-192.png'
];
requiredFiles.forEach(checkFileExists);
console.log(`  [OK] All ${requiredFiles.length} required files exist`);

// 1b. All 51 high-detail character sprite PNGs check
const spriteManifest = {
  medieval: [
    'knight', 'warrior', 'archer', 'cleric',
    'goblin', 'orc', 'skeleton', 'bat', 'golem', 'darkmage', 'berserker', 'ironknight',
    'boss_troll', 'boss_lich', 'boss_ifrit', 'boss_dragon', 'boss_balrog'
  ],
  modern: [
    'vanguard', 'antitank', 'sniper', 'medic',
    'militia', 'humvee', 'rpg_trooper', 'drone', 'apc', 'artillery', 'specops', 'mbt',
    'boss_juggernaut', 'boss_carrier', 'boss_thermobaric', 'boss_gunship', 'boss_railmech'
  ],
  space: [
    'aegis', 'striker', 'railgun', 'repair',
    'raider', 'corsair', 'sniper_drone', 'interceptor', 'dread_hulk', 'jammer_ship', 'rammer', 'iron_frigate',
    'boss_krag', 'boss_wraith', 'boss_nova', 'boss_leviathan', 'boss_emperor'
  ]
};
let spriteCount = 0;
for (const [era, ids] of Object.entries(spriteManifest)) {
  for (const id of ids) {
    const full = checkFileExists(`${era}/sprites/${id}.png`);
    const stat = fs.statSync(full);
    assert.ok(stat.size > 10000, `Sprite ${era}/sprites/${id}.png is unexpectedly small (${stat.size} bytes)`);
    spriteCount += 1;
  }
}
console.log(`  [OK] All ${spriteCount} high-detail character sprite PNGs verified`);

// 2. Manifest check
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
assert.strictEqual(manifest.short_name, 'Defenders 4');
assert.strictEqual(manifest.start_url, './index.html');
console.log('  [OK] manifest.json valid');

// 3. Hub links & era bridge wiring
const hubHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
['./medieval/index.html', './modern/index.html', './space/index.html'].forEach((href) => {
  assert.ok(hubHtml.includes(`href="${href}"`), `Hub index.html missing link to ${href}`);
});
['medieval/index.html', 'modern/index.html', 'space/index.html'].forEach((eraHtmlRel) => {
  const html = fs.readFileSync(path.join(ROOT, eraHtmlRel), 'utf8');
  assert.ok(html.includes('id="hubBackBtn"'), `${eraHtmlRel} missing hubBackBtn`);
  assert.ok(html.includes('data-hub-home="1"'), `${eraHtmlRel} missing data-hub-home="1"`);
  assert.ok(html.includes('src="../era-bridge.js"'), `${eraHtmlRel} missing ../era-bridge.js`);
  assert.ok(html.includes('href="../manifest.json"'), `${eraHtmlRel} should link ../manifest.json`);
});
console.log('  [OK] Hub navigation links and back-to-hub bridges verified');

// 4. Space SW registration check (must point to unified ../sw.js)
const spaceJs = fs.readFileSync(path.join(ROOT, 'space/game.js'), 'utf8');
assert.ok(spaceJs.includes("register('../sw.js'"), 'space/game.js must register unified ../sw.js');
console.log('  [OK] Unified Service Worker scope verified');

// 5. JS Syntax validation across all modules
[
  'hub.js',
  'era-bridge.js',
  'sw.js',
  'medieval/art.js',
  'medieval/game.js',
  'modern/js/config.js',
  'modern/js/sound.js',
  'modern/js/art.js',
  'modern/js/renderer.js',
  'modern/js/customizer.js',
  'modern/js/game.js',
  'space/art.js',
  'space/game.js',
  'scripts/serve.js',
  'scripts/gen-icons.js'
].forEach(checkSyntax);

// 6. DOM ID cross-checks
checkDomIds('index.html', ['hub.js']);
checkDomIds('medieval/index.html', ['medieval/game.js']);
checkDomIds('modern/index.html', ['modern/js/game.js']);
checkDomIds('space/index.html', ['space/game.js']);

// 7. Storage key isolation check
const medievalJs = fs.readFileSync(path.join(ROOT, 'medieval/game.js'), 'utf8');
const modernCfgJs = fs.readFileSync(path.join(ROOT, 'modern/js/config.js'), 'utf8');
assert.ok(medievalJs.includes("'defenders1_bookmarks_v1'"), 'Medieval bookmark key missing');
assert.ok(spaceJs.includes("'defenders2_bookmarks_v1'"), 'Space bookmark key missing');
assert.ok(modernCfgJs.includes("'defenders3_bookmarks_v1'"), 'Modern bookmark key missing');
console.log('  [OK] Era storage keys isolated (defenders1 / defenders2 / defenders3)');

// 8. Headless runtime smoke test for Modern (Defenders 3) module
const noop = () => {};
const fakeGrad = () => ({ addColorStop: noop });
const fakeCtx = new Proxy({}, { get: (_, prop) => (String(prop).includes('Gradient') ? fakeGrad : noop) });
const fakeEl = () => ({
  classList: { add: noop, remove: noop, toggle: noop, contains: () => true },
  addEventListener: noop,
  appendChild: noop,
  removeChild: noop,
  setAttribute: noop,
  getAttribute: () => null,
  querySelector: () => fakeEl(),
  querySelectorAll: () => [],
  children: [],
  getBoundingClientRect: () => ({ width: 1280, height: 480, left: 0, top: 0 }),
  getContext: () => fakeCtx,
  style: {},
  dataset: {},
  parentElement: { getBoundingClientRect: () => ({ width: 1280, height: 480 }) },
  width: 1280,
  height: 480,
  textContent: '',
  innerHTML: ''
});

function createSandbox() {
  const store = {};
  const sb = {
    console,
    Math,
    Date,
    JSON,
    Object,
    Array,
    Set,
    Number,
    String,
    Boolean,
    performance: { now: () => 1000 },
    requestAnimationFrame: noop,
    setTimeout: noop,
    clearTimeout: noop,
    localStorage: { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = v; }, removeItem: (k) => { delete store[k]; } },
    document: {
      getElementById: () => fakeEl(),
      querySelector: () => fakeEl(),
      querySelectorAll: () => [],
      createElement: () => fakeEl(),
      documentElement: { style: { setProperty: noop, removeProperty: noop } },
      addEventListener: noop
    },
    window: { addEventListener: noop, innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1 },
    navigator: {}
  };
  sb.window.window = sb.window;
  sb.window.localStorage = sb.localStorage;
  return sb;
}

// Modern smoke test
const modernSb = createSandbox();
vm.createContext(modernSb);
for (const f of ['modern/js/config.js', 'modern/js/sound.js', 'modern/js/art.js', 'modern/js/renderer.js', 'modern/js/customizer.js', 'modern/js/game.js']) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), modernSb, { filename: f });
}
const modernSim = vm.runInContext(`
  const g = new DefendersGame();
  g.closeGameMenu();
  g.cost = 55;
  g.deployHero('vanguard', 1, 1);
  g.deployHero('antitank', 1, 6);
  g.spawnNextEnemy('militia', 1, 'west');
  g.spawnNextEnemy('mbt', 1, 'east');
  for (let i = 0; i < 40; i++) g.update(0.05);
  g.renderer.render(g);
  ({ heroes: g.heroes.length, waves: CONFIG.WAVES.length });
`, modernSb);
assert.strictEqual(modernSim.waves, 100);
assert.ok(modernSim.heroes >= 2);
console.log('  [OK] Modern module headless simulation passed:', JSON.stringify(modernSim));

// Medieval smoke test
const medievalSb = createSandbox();
vm.createContext(medievalSb);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'medieval/art.js'), 'utf8'), medievalSb, { filename: 'medieval/art.js' });
vm.runInContext(fs.readFileSync(path.join(ROOT, 'medieval/game.js'), 'utf8'), medievalSb, { filename: 'medieval/game.js' });
const medievalSim = vm.runInContext(`
  const g = new DefendersGame();
  g.update(0.05);
  ({ wave: g.waveIndex + 1, waves: CONFIG.WAVES.length });
`, medievalSb);
assert.strictEqual(medievalSim.waves, 100);
console.log('  [OK] Medieval module headless simulation passed:', JSON.stringify(medievalSim));

// Space smoke test
const spaceSb = createSandbox();
vm.createContext(spaceSb);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'space/art.js'), 'utf8'), spaceSb, { filename: 'space/art.js' });
vm.runInContext(fs.readFileSync(path.join(ROOT, 'space/game.js'), 'utf8'), spaceSb, { filename: 'space/game.js' });
const spaceSim = vm.runInContext(`
  const g = new Defenders2Game();
  g.update(0.05);
  ({ wave: g.waveIndex + 1, waves: CONFIG.WAVES.length });
`, spaceSb);
assert.strictEqual(spaceSim.waves, 100);
console.log('  [OK] Space module headless simulation passed:', JSON.stringify(spaceSim));

console.log('=== Defenders 4 Unified Verification PASSED ===');
