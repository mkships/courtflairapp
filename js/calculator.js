import './site.js';
import {shots, metrics, indexScore} from './ao2017.js';

const $ = selector => document.querySelector(selector);
const select = $('#example');
for (const shot of shots) {
  select.add(new Option(`#${shot.id} · ${shot.player} · ${shot.stroke}`,shot.id));
}
const weights = [40,35,25];
$('#inputs').innerHTML = metrics.map((name,i) => `
  <label><span class="between">${name} · ${weights[i]}% <strong></strong></span>
  <input type="range" id="${name.toLowerCase()}" min="0" max="100" step="1"></label>`).join('');
const sliders = [...document.querySelectorAll('input')];
function update() {
  const ratings = sliders.map(input => {
    input.previousElementSibling.querySelector('strong').textContent = input.value;
    return Number(input.value);
  });
  const original = shots[select.selectedIndex].ratings;
  const changed = ratings.some((n,i) => n !== original[i]);
  $('#kind').textContent = changed ? 'Your adjusted rating' : 'Estimated shot rating';
  $('#score').value = indexScore(ratings);
  $('#formula').textContent = ratings.map((n,i) => n+' × '+weights[i]+'%').join(' + ');
  $('#reset').disabled = !changed;
}
function load() {
  const shot = shots[select.selectedIndex];
  $('#note').textContent = shot.note;
  $('#watch').href = '/classics/federer-nadal-ao-2017#shot-'+shot.id;
  sliders.forEach((input,i) => input.value = shot.ratings[i]);
  update();
}
select.value = '26';
select.onchange = load;
$('#inputs').oninput = update;
$('#reset').onclick = load;
load();
