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
const styles = {
  neutral: 'No playing style specified. Assess the situation without assuming a style.',
  agg: 'I play as an aggressive baseliner. Check whether I took time away and recovered for the next drive.',
  all: 'I play all-court tennis. Check whether my approach earned a manageable volley and I covered the pass.',
  cp: 'I play as a counterpuncher. Check whether I sent the ball back deep off the opponent’s pace, recovered to the baseline and passed or lobbed when they came in.',
  moon: 'I play as a moonballer. Check whether height and depth gave me time to reset and pushed the opponent back.'
};
const selected = new URLSearchParams(location.search).get('style');
if (Object.hasOwn(styles,selected)) $('#style').value = selected;
const ratings = 'Estimate placement (40%), selection (35%) and trajectory (25%) out of 100 per shot. Show all three and the weighted CourtFlair Index. Round ties to even. Leave uncertain scores and incomplete totals blank.';
function update() {
  const both = $('#player').value === 'both';
  $('#style').disabled = both;
  if (both) $('#style').value = 'neutral';
  $('#export-note').hidden = !$('#overlay').checked;
  $('#prompt').textContent = [
    'Review this tennis clip. '+players[$('#player').value],
    'Chart each contact with time, hitter, stroke and landing zone. Flag uncertainty. Don’t guess speed, spin or height.',
    both ? 'Assess each player’s recovery and options against the opponent without assuming a style.' : styles[$('#style').value] + ' Apply this only to me. Judge selection by the available time, recovery, opponent position and how the choice sets up my next shot. Explain any style adjustment. Never change placement or trajectory for style.',
    focuses[$('input[name=focus]:checked').value],
    $('#question').value.trim(),
    $('#ratings').checked && ratings,
    $('#overlay').checked && 'If you can edit video, export a new MP4 at the original aspect ratio with the audio in sync. Add a short ball trail and mark verified bounces. Leave gaps when tracking is uncertain. Show the shot number and stroke' + ($('#ratings').checked ? ' with estimated Index scores.' : '.') + ' If rendering is unavailable, give me a timestamped edit list.',
    'Suggest one alternative with its tradeoff and finish with one practice drill and a measurable target.'
  ].filter(Boolean).join('\n\n');
}
$('.settings').oninput = update;
$('#copy').onclick = () => copyText($('#copy'), $('#prompt').textContent, () => {
  $('#next').textContent = 'Copied. Now paste it into your AI agent, attach your clip and send.';
});
for (const b of document.querySelectorAll('.starters button')) b.onclick = () => { $('#question').value = b.textContent; update(); };
$('#reset').onclick = () => {
  $('#player').selectedIndex = 0;
  $('#style').selectedIndex = 0;
  $('input[value=point]').checked = true;
  $('#question').value = '';
  $('#ratings').checked = true;
  $('#overlay').checked = false;
  update();
};
update();
