import assert from 'node:assert/strict';
import { test } from 'node:test';

// Mirrors forEczar in src/components/ui/AppText.tsx (that module imports react-native, which node cannot load).
const forEczar = (text: string) => text.replace(/[ṛṝḷḹṅṭḍṇṣṃḥṚṜḶḸṄṬḌṆṢṂḤ]/g, c => c.normalize('NFD'));

void test('R2-MHB-03: IAST is decomposed only where Eczar lacks a glyph, and the spelling is unchanged', () => {
  for (const word of ['Mahābhārata', 'Yudhiṣṭhira', 'Śrī Kṛṣṇa', 'Bhīṣma', 'ā ī ū ṛ ṝ ḷ ṅ ñ ṭ ḍ ṇ ś ṣ ṃ ḥ']) {
    const out = forEczar(word);
    assert.equal(out.normalize('NFC'), word, `${word} reads the same`);
    assert.ok(!/[ṛṝḷḹṅṭḍṇṣṃḥ]/.test(out), `${word}: no letter left for a fallback font`);
  }
  assert.equal(forEczar('Mahābhārata'), 'Mahābhārata');
});
