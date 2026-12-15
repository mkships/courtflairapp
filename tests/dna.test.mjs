import test from 'node:test';
import assert from 'node:assert/strict';
import {rankStyles, applyStyle, profile} from '../js/dna.js';

function shot(agg, all, moon) {
  return {
    ev: {
      styleAll:{agg:{score:agg}, all:{score:all}, moon:{score:moon}},
      F:{score:75, shot:{score:90}, target:{score:80}, recovery:{score:55}},
      M:{score:70}
    },
    alternatives:{agg:'drive',all:'approach',moon:'loop'}
  };
}

test('a change in overall fit rescores past decisions and their suggested alternatives', () => {
  const decisions = [shot(90,60,40)];
  applyStyle(decisions,rankStyles(decisions)[0].key);
  assert.equal(decisions[0].best,'drive');
  assert.equal(decisions[0].ev.total,80);
  decisions.push(shot(30,90,50),shot(40,95,50));
  const result = profile(decisions);
  assert.deepEqual(result.fits,['all']);
  assert.equal(result.example,decisions[2]);
  assert.equal(result.focus.name,'Recovery');
  applyStyle(decisions,result.top);
  assert.equal(decisions[0].best,'approach');
  assert.equal(decisions[0].ev.total,68);
});

test('practice can use a different style and a close discovery result stays mixed', () => {
  const decisions = [shot(92,90,60),shot(90,90,65),shot(91,89,50)];
  applyStyle(decisions,'moon');
  assert.equal(decisions[0].best,'loop');
  assert.deepEqual(profile(decisions).fits,['agg','all']);
  assert.equal(profile([]),null);
});
