import './site.js';
import {indexScore, videoWeights, metrics} from './scoring.js';
import {examples, assess, addProfiles, sequence} from './review.js';

const $ = selector => document.querySelector(selector);
const select = $('#example');
const style = $('#style');
addProfiles(style);
examples.forEach(({name},i) => select.add(new Option(name,i)));
const names = ['Shot placement','Shot selection','Ball trajectory'];
$('#inputs').innerHTML = names.map((name,i) => `
  <label><span class="between">${name} · ${videoWeights[i]}% <strong></strong></span>
    <input type="range" min="0" max="100" aria-label="${name}"></label>`).join('');
const sliders = [...document.querySelectorAll('#inputs input')];

function load(keepExecution=false) {
  const example = examples[select.selectedIndex];
  const {ratings:initial, advice} = assess(example, style.value);
  $('#note').textContent = example.note;
  $('#review').href = '/lab?style='+style.value;
  sliders.forEach((s,i) => {
    if (!keepExecution || i === 1) s.value = initial[i];
  });
  function update(){
    const ratings = sliders.map(input => {
      input.previousElementSibling.querySelector('strong').textContent = input.value;
      return Number(input.value);
    });
    const changed = ratings.some((n,i) => n !== initial[i]);
    const score = indexScore(ratings);
    const neutral = example.ratings[1];
    $('#score').value = score;
    $('#reset').disabled = !changed;
    $('#comparison').textContent = changed ? 'Custom ratings · Original estimate '+indexScore(initial)+'/100'
      : style.value === 'neutral' ? 'Neutral estimate'
      : neutral === initial[1] ? 'Selection stays at '+neutral+' · No style change'
      : 'Selection '+neutral+' → '+initial[1]+'  ·  Index '+indexScore(example.ratings)+' → '+score;
    $('#reason').textContent = changed ? 'You changed '+names.filter((_,i) => ratings[i] !== initial[i]).map(n => n.toLowerCase()).join(' and ')+'. Each component contributes its weighted share.' : example.reason;
    $('#advice').textContent = changed ? 'Reset the sliders to see the tactical explanation for this shot.' : advice;
  }
  $('#inputs').oninput = update;
  update();
}
style.onchange = () => load(true);
select.onchange = $('#reset').onclick = () => load();
load();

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
  $('#shot-title').textContent = 'Shot '+shot+' · '+title;
  $('#observed').textContent = seen;
  $('#inferred').textContent = 'Tactical read · '+read;
  $('#components').innerHTML = metrics.map((name,j) =>
    `<dt>${name} · ${videoWeights[j]}%</dt><dd>${ratings[j]}</dd>`).join('')+
    `<dt>Estimated Index</dt><dd>${indexScore(ratings)}/100</dd>`;
}
showStep(2);
