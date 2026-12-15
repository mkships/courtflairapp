import {copyText} from './site.js';
import {profiles, addProfiles, reviewPrompt} from './review.js';

const $ = selector => document.querySelector(selector);
const players = {
  near: 'I start nearest the camera. Focus on my decisions.',
  far: 'I start at the far end of the court. Focus on my decisions.',
  both: 'Review both players. Label them by their starting ends and follow them through any changes of ends.'
};
const focuses = {
  point: 'Trace the sequence that changed control, if any. Identify the best attack and defensive escape when visible. Give one practical lesson.',
  serve: 'Review serve placement, the return and the server’s first shot after the return. If the point ends early, explain why. Do not invent a missing shot.',
  recovery: 'After each shot, compare the recovery position with the angles available to the opponent. Identify the most costly gap.',
  choice: 'Find the toughest shot choice. Compare the target, margin and risk of two plausible options given the time available.'
};
for (const id of ['#style', '#near-style', '#far-style']) addProfiles($(id));
const selected = new URLSearchParams(location.search).get('style');
if (Object.hasOwn(profiles,selected)) $('#style').value = selected;
function update() {
  const both = $('#player').value === 'both';
  $('#solo-style').hidden = both;
  $('#both-styles').hidden = !both;
  $('#export-note').hidden = !$('#overlay').checked;
  $('#prompt').textContent = reviewPrompt({
    player: players[$('#player').value],
    plans: both ? {'Near player': $('#near-style').value, 'Far player': $('#far-style').value} : {'My plan': $('#style').value},
    focus: focuses[$('input[name=focus]:checked').value],
    question: $('#question').value.trim(),
    scores: $('#ratings').checked,
    overlay: $('#overlay').checked
  });
}
$('.settings').oninput = update;
$('#copy').onclick = () => copyText($('#copy'), $('#prompt').textContent, () => {
  $('#next').textContent = 'Copied. Now paste it into your AI agent, attach your clip and send.';
});
for (const b of document.querySelectorAll('.starters button')) b.onclick = () => { $('#question').value = b.textContent; update(); };
$('#reset').onclick = () => {
  $('#player').selectedIndex = 0;
  for (const id of ['#style', '#near-style', '#far-style']) $(id).selectedIndex = 0;
  $('input[value=point]').checked = true;
  $('#question').value = '';
  $('#ratings').checked = true;
  $('#overlay').checked = false;
  update();
};
update();
