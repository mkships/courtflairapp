import test from 'node:test';
import assert from 'node:assert/strict';
import {indexScore} from '../js/scoring.js';
import {profiles, examples, assess, sequence, reviewPrompt} from '../js/review.js';

test('style only affects selection, and every adjustment has a rationale', () => {
  for (const shot of examples) {
    assert.deepEqual(assess(shot).ratings, shot.ratings);
    for (const key of Object.keys(profiles)) {
      const {ratings,advice} = assess(shot,key);
      assert.equal(ratings[0],shot.ratings[0]);
      assert.equal(ratings[2],shot.ratings[2]);
      assert.ok(advice && indexScore(ratings) !== null);
      if (ratings[1] !== shot.ratings[1]) assert.notEqual(advice,shot.advice);
    }
  }
  assert.deepEqual(['neutral','all','agg'].map(k=>indexScore(assess(examples[0],k).ratings)),[83,87,81]);
  for (const shot of examples.slice(1,4)) {
    for (const key of Object.keys(profiles)) assert.deepEqual(assess(shot,key).ratings,shot.ratings);
  }
  assert.equal(assess(examples.at(-1),'hybrid').ratings[1],92);
});
test('Paris stays neutral and incomplete rows get no total', () => {
  assert.deepEqual(sequence.map(s=>indexScore(s.ratings)),[95,79,96,59]);
  for(const row of [[40,80],[40,null,80],[40,NaN,80],[20,,90],[100,101,70]]) assert.equal(indexScore(row),null);
});
test('review handles independent profiles and optional ratings and replay', () => {
  const options={player:'Review both',plans:{Near:'hybrid',Far:'neutral'},scores:true,overlay:true};
  const prompt=reviewPrompt(options);
  assert.match(prompt,/Near — Aggressive all-courter/);
  assert.match(prompt,/Far — No fixed style/);
  assert.match(prompt,/40%.*35%.*25%/);
  assert.match(prompt,/dashed alternative/);
  assert.doesNotMatch(reviewPrompt({...options,scores:false}),/estimated shot rating|35%/);
  assert.doesNotMatch(reviewPrompt({...options,overlay:false}),/MP4/);
});
