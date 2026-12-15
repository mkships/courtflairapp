import './site.js';
import {indexScore, dnaScore, videoWeights, dnaWeights} from './scoring.js';

const examples = [
  {name:'Defensive slice on the run',
    video:[[86,92,82],'The slice lands deep and stays low enough to slow the next attack.'],
    dna:[[88,85,70],'An all-court player slices crosscourt and recovers behind the baseline against a big hitter.']},
  {name:'Short ball to the forehand',
    video:[[56,91,75],'You spot the open corner, but the drive lands close to the service line.'],
    dna:[[89,93,83],'An aggressive baseliner drives into the open corner and follows in against a deep defender.']},
  {name:'Second serve out wide',
    video:[[90,44,77],'A flat second serve clips the sideline. The placement was excellent, but there was little margin.'],
    dna:[[52,40,55],'A moonballer goes for a flat second serve and rushes the net against an all-court returner.']}
];
const models = {
  video:{name:'Video Index', metrics:['Shot placement','Shot selection','Ball trajectory'], weights:videoWeights, score:indexScore},
  dna:{name:'DNA decision score', metrics:['Fundamentals','Style fit','Matchup'], weights:dnaWeights, score:dnaScore}
};
const $ = selector => document.querySelector(selector);
const select = $('#example');
examples.forEach(({name},i) => select.add(new Option(name,i)));
let mode = 'video';

function update() {
  const model = models[mode];
  const ratings = [...document.querySelectorAll('#inputs input')].map(input => {
    input.previousElementSibling.querySelector('strong').textContent = input.value;
    return Number(input.value);
  });
  const original = examples[select.selectedIndex][mode][0];
  $('#reset').disabled = ratings.every((n,i) => n === original[i]);
  $('#kind').textContent = model.name;
  $('#score').value = model.score(ratings);
  $('#formula').textContent = ratings.map((n,i) => n+' × '+model.weights[i]+'%').join(' + ');
}
function load() {
  const model = models[mode];
  const [ratings,note] = examples[select.selectedIndex][mode];
  $('#note').textContent = note;
  $('#inputs').innerHTML = model.metrics.map((name,i) => `
    <label><span class="between">${name} · ${model.weights[i]}% <strong></strong></span>
      <input type="range" min="0" max="100" step="1" value="${ratings[i]}" aria-label="${name}"></label>`).join('');
  update();
}
const switches = document.querySelectorAll('[data-model]');
for (const button of switches) button.onclick = () => {
  if (mode === button.dataset.model) return;
  mode = button.dataset.model;
  switches.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
  load();
};
select.onchange = load;
$('#inputs').oninput = update;
$('#reset').onclick = load;
load();
