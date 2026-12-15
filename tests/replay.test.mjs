import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {matches, paris, scoreboard} from '../js/matches.js';
import {shots} from '../js/rg2025.js';
import {fragment, linkedTime, momentAt, switchTime} from '../js/replay.js';
import {indexScore} from '../js/scoring.js';

test('every Classic has a page, media, scoreboard, and a shareable chronological shot list', async () => {
  for (const match of matches) {
    for (const file of [match.path+'/index.html',match.live,match.cover,match.tactical].filter(Boolean)) {
      assert.ok(existsSync(new URL('..'+file,import.meta.url)),file);
    }
    const {shots} = await match.loadShots();
    assert.equal(shots.length,match.count);
    assert.equal(shots[0].player,match.server);
    assert.match(scoreboard(match),new RegExp(match.server+' <i'));
    for (const [i,s] of shots.entries()) {
      assert.equal(s.id,i+1);
      assert.ok(s.contact<s.bounce && s.bounce<(shots[i+1]?.contact ?? match.chapters?.[0].start ?? 34.67));
      assert.equal(indexScore(s.ratings),s.score);
      assert.equal(momentAt(s.bounce,shots,match.chapters).shot,s);
      assert.equal(linkedTime(fragment({shot:s}),shots,match.chapters),s.bounce);
      if (s.zone) assert.ok((s.zone[0]-500)*(s.zone[2]-500)<0);
    }
  }
});
test('Paris uses eight neutral estimates and stops before the dead ball', () => {
  assert.deepEqual(shots.map(s=>s.score),[90,93,77,92,95,79,96,59]);
  assert.equal(momentAt(14.5,shots).shot.id,8);
  assert.equal(linkedTime('#shot-9',shots),undefined);
  assert.equal(linkedTime('#review-5',shots),undefined);
});
test('replays and recap follow their own clock and switch back to the corresponding bounce', () => {
  const {chapters} = paris;
  for (const [time,id] of [[15.37,8],[15.38,5],[23.77,5],[23.78,7],[32.18,8],[40.42,undefined],[47.7,undefined]]) {
    const moment = momentAt(time, shots, chapters);
    assert.equal(moment.shot?.id,id);
    if (moment.chapter) {
      assert.equal(linkedTime(fragment(moment),shots,chapters),moment.chapter.start);
      assert.equal(switchTime(time,shots,chapters),shots[(id ?? 8)-1].bounce);
    } else assert.equal(switchTime(time,shots,chapters),time);
  }
});
