// Ejecutar desde el repositorio con node scripts/test-whatsapp-global.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const source = read('assets/js/whatsapp-global.js');

const events = [];
const window = {};
const link = new EventTarget();
link.dataset = {};
const document = {
  querySelector(selector) {
    assert.equal(selector, 'a.casa-whatsapp-global');
    return link;
  }
};
const load = () => vm.runInNewContext(source, { document, window });
const click = () => link.dispatchEvent(new Event('click', { cancelable: true }));
load();
load(); // Una segunda carga no debe duplicar la medición.
assert.equal(click(), true);
window.plausible = (...args) => events.push(JSON.stringify(args));
link.dispatchEvent(new Event('touchend'));
link.dispatchEvent(new Event('keydown'));
const cancelled = new Event('click', { cancelable: true });
cancelled.preventDefault();
link.dispatchEvent(cancelled);
assert.equal(events.length, 0);
assert.equal(click(), true);
assert.equal(click(), true);
const expected = JSON.stringify(['WhatsApp', { props: { action: 'click_flotante' } }]);
assert.deepEqual(events, [expected, expected]);
vm.runInNewContext(source, { document: { querySelector: () => null }, window });

// En cada página con Plausible debe existir una sola carga del medidor.
let pages = 0;
function review(dir) {
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    if (item.name.startsWith('.') || item.name === 'node_modules') continue;
    const file = path.join(dir, item.name);
    if (item.isDirectory()) review(file);
    if (!item.isFile() || !file.endsWith('.html')) continue;
    const html = fs.readFileSync(file, 'utf8');
    if (!html.includes('class="casa-whatsapp-global"')) continue;
    const enabled = html.includes('plausible.io/js/');
    const scripts = html.match(/<script defer src="\/assets\/js\/whatsapp-global\.js"><\/script>/g) || [];
    assert.equal(scripts.length, enabled ? 1 : 0, file);
    if (!enabled) continue;
    assert.ok(html.includes('plausible.init('), file);
    assert.equal(html.split('class="casa-whatsapp-global"').length, 2, file);
    pages++;
  }
}
review(root);
assert.ok(pages > 0);
console.log('OK. Un evento por clic y cobertura de ' + pages + ' páginas con Plausible.');
