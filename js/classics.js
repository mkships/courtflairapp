import './site.js';
import {indexScore, videoWeights, metrics} from './scoring.js';
import {sequence} from './review.js';

const $ = selector => document.querySelector(selector);
// Start and bounce zones for the diagram, not line-call measurements.
const zones = {
  5: [42,192,557,109],
  6: [598,100,178,190],
  7: [74,217,467,75],
  8: [608,26,72,124]
};
const steps = sequence.map(({shot, player, control, ratings}, i) => {
  const button = document.createElement('button');
  button.innerHTML = `<small>Shot 0${shot}</small><b>${player} <span>${indexScore(ratings)}</span></b><small>Control · ${control}</small>`;
  button.onclick = () => showStep(i);
  $('#sequence').append(button);
  return button;
});
function showStep(i) {
  const {shot, title, seen, read, ratings} = sequence[i];
  steps.forEach((b,j) => b.setAttribute('aria-pressed', i === j));
  const [x1,y1,x2,y2] = zones[shot];
  for (const [key,value] of Object.entries({x1,y1,x2,y2})) $('#clay-direction').setAttribute(key,value);
  $('#clay-origin').setAttribute('cx',x1);
  $('#clay-origin').setAttribute('cy',y1);
  $('#clay-bounce').setAttribute('transform',`translate(${x2} ${y2})`);
  $('#shot-title').textContent = 'Shot '+shot+' · '+title;
  $('#observed').textContent = seen;
  $('#inferred').textContent = 'Tactical read · '+read;
  $('#components').innerHTML = metrics.map((name,j) =>
    `<dt>${name} · ${videoWeights[j]}%</dt><dd>${ratings[j]}</dd>`).join('')+
    `<dt>Shot rating</dt><dd>${indexScore(ratings)}/100</dd>`;
}
showStep(0);
