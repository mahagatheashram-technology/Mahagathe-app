import assert from 'node:assert/strict';
import { test } from 'node:test';

import { deliveredVakyams } from './content/vakyams';
import { vakyamDocuments } from './content/vakyamDocuments';

const letters = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

void test('R2-GV-01: every delivered Vākyam opens its own full source document', () => {
  for (const v of deliveredVakyams) {
    const doc = vakyamDocuments[v.id];
    assert.ok(doc, `${v.id} has a document`);
    assert.equal(doc.sourcePdf, v.sourcePdf, `${v.id} keeps its source association`);
    assert.ok(letters(doc.saying).includes(letters(v.text)), `${v.id}: the document's saying is this Vākyam`);
    assert.ok(doc.paragraphs.length >= 3, `${v.id}: the whole teaching, not a summary`);
    assert.ok(doc.paragraphs.every(p => p.trim() === p && p.length > 0));
  }
  assert.equal(Object.keys(vakyamDocuments).length, deliveredVakyams.length);
});
