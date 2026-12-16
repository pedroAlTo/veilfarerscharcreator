import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('English and Spanish space-combat pages expose their own canonical and rules/art credits', () => {
  for (const [path, lang, slug, phrases] of [
    ['public/behind-the-veil/space-combat.html', 'en', 'space-combat', ['Space combat', 'I need an idea!', 'FORE · FRONT', 'PORT · ABOVE']],
    ['public/behind-the-veil/space-combat-es.html', 'es', 'space-combat-es', ['Combate espacial', '¡I need an idea!', 'FORE · DELANTE', 'PORT · ARRIBA']],
  ]) {
    const html = read(path);
    assert.match(html, new RegExp(`<html lang="${lang}">`));
    assert.ok(html.includes(`https://veilfarers.com/behind-the-veil/${slug}.html`));
    assert.ok(html.includes('Corebook 12.8'));
    for (const phrase of ['20 / 20', 'Major 6', 'Severe 12', 'Overkill', 'Tier 4 · DC 25', 'Tier 5 · DC 30', 'System Damage', '−2', 'VeilFarers_Rust_and_Steel_12.8.pdf#page=176']) {
      assert.ok(html.includes(phrase), phrase);
    }
    assert.ok(html.includes('Raphael Gonçalves'));
    assert.ok(html.includes('data-space-canvas'));
    assert.match(html, /overkill-pixel\.css/);
    assert.doesNotMatch(html, /core-schematics|naval-combat\.webp/);
    for (const [, src] of html.matchAll(/<img[^>]+src="([^"]+)"/g)) {
      assert.ok(src.startsWith('/assets/behind-the-veil/'), `The article uses an existing sprite: ${src}`);
      assert.ok(existsSync(new URL(`../public${src}`, import.meta.url)), `Missing illustration sprite: ${src}`);
    }
    for (const phrase of phrases) assert.ok(html.includes(phrase), `${path} is missing ${phrase}`);
  }
});

test('the arcade references the eight supplied single-ship sprites and the article index exposes it', () => {
  const game = read('public/space-combat.mjs');
  for (const id of [2, 4, 7, 10, 13, 16, 18, 20]) {
    const name = `public/assets/behind-the-veil/space-combat/ships/ship-${String(id).padStart(2, '0')}.png`;
    assert.ok(existsSync(new URL(`../${name}`, import.meta.url)), `${name} is missing`);
  }
  assert.match(game, /\[2, 4, 7, 10, 13, 16, 18, 20\]/);
  assert.match(read('public/behind-the-veil/index.html'), /data-publication-article="space-combat"/);
  assert.match(read('public/sitemap.xml'), /space-combat-es\.html/);
});

test('naval glossary and interactive examples use the same 12.8 rules as the article', () => {
  const quick = JSON.parse(read('public/reference-data/encyclopedia-quick.json'));
  const entry = id => quick.find(e => e.id === id);
  assert.match(entry('corebook-sensor-lock').definition, /Tier DC/);
  assert.match(entry('corebook-hull').definition, /Major and Severe/);
  assert.match(entry('rust-steel-capital').definition, /once/);
  assert.ok(entry('corebook-starship-combat').aliases.includes('System Damage'));
  for (const id of ['corebook-hull','corebook-mount-rating-mr','corebook-sensor-lock','rust-steel-capital']) {
    assert.ok(entry(id).sources.every(s => s.document.endsWith('12.8')));
  }
  const html = read('public/encyclopedia.html');
  for (const name of ['sensorLockDC(tier)', 'sizeModifier(mult,target)', 'hullLossFromOverflow(damage']) {
    assert.ok(html.includes(name));
  }
});
