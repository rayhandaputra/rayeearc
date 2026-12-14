import assert from 'node:assert/strict';
import {
  GLOW_LABELS,
  fillGlowVars,
  glowIntlLocale,
  glowWeekdayName,
  resolveGlowLabel,
  type GlowKey,
} from './i18n';

const enKeys = Object.keys(GLOW_LABELS.EN).sort();
const idKeys = Object.keys(GLOW_LABELS.ID).sort();
assert.deepEqual(idKeys, enKeys, 'ID dictionary must mirror EN keys');

assert.equal(resolveGlowLabel('EN', 'nav.today'), 'Today');
assert.equal(resolveGlowLabel('ID', 'nav.today'), 'Hari ini');
assert.equal(
  resolveGlowLabel('ID', 'does.not.exist' as GlowKey),
  'does.not.exist',
  'unknown key falls back to the key itself',
);

assert.equal(fillGlowVars('{done} of {total}', { done: 2, total: 5 }), '2 of 5');
assert.equal(fillGlowVars('{done} of {total}', { done: 2 }), '2 of {total}');
assert.equal(fillGlowVars('plain text'), 'plain text');

assert.equal(glowIntlLocale('EN'), 'en-US');
assert.equal(glowIntlLocale('ID'), 'id-ID');
assert.equal(glowWeekdayName('id-ID', 'Saturday'), 'Sabtu');
assert.equal(glowWeekdayName('en-US', 'Saturday'), 'Saturday');
assert.equal(glowWeekdayName('en-US', 'not-a-day'), 'not-a-day');

console.log('glow i18n check: ok');
