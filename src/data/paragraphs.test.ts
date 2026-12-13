import assert from 'node:assert/strict';
import test from 'node:test';

import { deliveredEpisodes } from './content/mahabharata';
import { openToExplorers, splitIntoParagraphs } from './paragraphs';

test('every delivered episode splits into paragraphs without changing a word', () => {
  for (const episode of deliveredEpisodes) {
    const paragraphs = splitIntoParagraphs(episode.story);
    assert.equal(paragraphs.join(' '), episode.story.trim(), episode.title);
    assert.ok(paragraphs.length >= 2 && paragraphs.length <= 3, `${episode.title}: ${paragraphs.length} paragraphs`);
  }
});

test('short texts stay whole', () => {
  assert.deepEqual(splitIntoParagraphs('One. Two.'), ['One. Two.']);
  assert.deepEqual(splitIntoParagraphs('  '), []);
});

test('quoted sentence ends are kept with their sentence', () => {
  assert.deepEqual(splitIntoParagraphs('He said, “Go.” She went. They waited. It ended.', 2), ['He said, “Go.” She went.', 'They waited. It ended.']);
});

test('explorers read Ādi episodes 1–3 only', () => {
  assert.equal(openToExplorers({ seasonId: 'adi', number: 3 }), true);
  assert.equal(openToExplorers({ seasonId: 'adi', number: 4 }), false);
  assert.equal(openToExplorers({ seasonId: 'sabha', number: 1 }), false);
});
