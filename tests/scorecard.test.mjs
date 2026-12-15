// Run with node --test on Node 22.7+.
import test from 'node:test';
import assert from 'node:assert/strict';
import {shots} from '../js/ao2017.js';
import {indexScore, dnaScore} from '../js/scoring.js';

test('shot times, player order and Index agree with the published scorecard', () => {
  assert.equal(shots.length, 26);
  for (const [i, shot] of shots.entries()) {
    assert.equal(shot.id, i + 1);
    assert.equal(shot.player, i % 2 ? 'Federer' : 'Nadal');
    assert.ok(shot.contact < shot.bounce);
    assert.ok(shot.bounce < (shots[i+1]?.contact ?? 34.67));
    assert.equal(indexScore(shot.ratings), shot.score);
  }
});
test('calculator rounds half points to even and respects endpoints', () => {
  assert.equal(indexScore([0,0,0]), 0);
  assert.equal(indexScore([100,100,100]), 100);
  assert.equal(indexScore([99,99,97]), 98);
  assert.equal(indexScore([99,99,93]), 98);
});

test('video and game weights use different meanings and totals', () => {
  assert.deepEqual([[100,0,0],[0,100,0],[0,0,100]].map(dnaScore), [40,40,20]);
  assert.deepEqual([[100,0,0],[0,100,0],[0,0,100]].map(indexScore), [40,35,25]);
});
