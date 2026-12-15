import {copyText} from './site.js';

const $ = selector => document.querySelector(selector);
const players = {
  near: 'I start nearest the camera. Focus on my decisions.',
  far: 'I start at the far end of the court. Focus on my decisions.',
  both: 'Review both players. Label them by their starting ends and follow them through any changes of ends.'
};
const focuses = {
  point: 'Find the shot that changed who controlled the point. Explain how the preceding shot set it up.',
  serve: 'Review serve placement, the return and the server’s first shot after the return. If the point ends early, explain why. Do not invent a missing shot.',
  recovery: 'After each shot, compare the recovery position with the angles available to the opponent. Identify the most costly gap.',
  choice: 'Find the toughest shot choice. Compare the target, margin and risk of two plausible options given the time available.'
};
const ratings = 'Estimate placement (40%), selection (35%) and trajectory (25%) out of 100 per shot. Show all three and the weighted CourtFlair Index. Round ties to even. Leave uncertain scores and incomplete totals blank.';
function update() {
  $('#export-note').hidden = !$('#overlay').checked;
  $('#prompt').textContent = [
    'Review this tennis clip. '+players[$('#player').value],
    'Chart each contact with time, hitter, stroke and landing zone. Flag uncertainty. Don’t guess speed, spin or height.',
    focuses[$('input[name=focus]:checked').value],
    $('#question').value.trim(),
    $('#ratings').checked && ratings,
    $('#overlay').checked && 'If you can edit video, export a new MP4 at the original aspect ratio with the audio in sync. Add a short ball trail and mark verified bounces. Leave gaps when tracking is uncertain. Show the shot number and stroke' + ($('#ratings').checked ? ' with estimated Index scores.' : '.') + ' If rendering is unavailable, give me a timestamped edit list.',
    'Suggest one alternative with its tradeoff and finish with one practice drill and a measurable target.'
  ].filter(Boolean).join('\n\n');
}
$('.settings').oninput = update;
$('#copy').onclick = () => copyText($('#copy'), $('#prompt').textContent);
$('#reset').onclick = () => {
  $('#player').selectedIndex = 0;
  $('input[value=point]').checked = true;
  $('#question').value = '';
  $('#ratings').checked = true;
  $('#overlay').checked = false;
  update();
};
update();
