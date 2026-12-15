import {court} from './court.js';
import {copyText} from './site.js';
import {matches, scoreboard} from './matches.js';
import {metrics} from './scoring.js';
import {fragment, linkedTime, momentAt, switchTime} from './replay.js';

const $ = selector => document.querySelector(selector);
const match = matches.find(m => m.id === $('#main').dataset.match);
const {shots} = await match.loadShots();
$('#headboard').insertAdjacentHTML('afterbegin', scoreboard(match));
$('.viewer').innerHTML = `
    <div id="versions" hidden>
      <div class="cut-switch" role="group" aria-label="Video version">
        <button data-cut="live">Live <span>${match.duration}</span></button>
        <button data-cut="tactical">Tactical <span>${match.tacticalDuration}</span></button>
      </div>
      <span id="cut-description"></span>
    </div>
    <video playsinline preload="metadata" aria-label="${match.players.join(' vs ')} rally with ball tracking and estimated shot ratings" controls></video>
    <div class="court-map" hidden></div>
    <div id="chapters" role="group" aria-label="Jump to tactical analysis" hidden></div>
    <div class="timeline" aria-label="Jump to a shot" role="group"></div>
    <p class="key"><span class="k-n"></span>${shots[0].player} <span class="k-f"></span>${shots[1].player}</p>
    <div class="transport between">
      <button id="prev" class="textlink"><cf-icon name="back"></cf-icon>Previous</button>
      <span id="position"></span>
      <button id="next" class="textlink">Next<cf-icon name="arrow"></cf-icon></button>
    </div>
    <div class="readout">
      <div>
        <p id="player" class="label"></p>
        <h2 id="stroke"></h2>
        <p id="note"></p>
        <p id="option" hidden></p>
        <button class="textlink" id="share" aria-describedby="share-hint" aria-live="polite"><cf-icon name="link"></cf-icon><span id="share-label">Copy shot link</span></button>
        <span class="share-hint" id="share-hint">Opens the replay at the bounce.</span>
      </div>
      <div>
        <a href="/index#method" class="between"><strong>Shot rating <cf-icon name="launch"></cf-icon></strong><span class="score"><b id="rating"></b>/100</span></a>
        <div id="bars"></div>
        <p id="control" hidden></p>
      </div>
    </div>
    <div id="recap" hidden></div>
    <p class="fine">Paths and ratings are estimates from a single broadcast angle.</p>
    <details class="transcript"><summary>Full transcript <cf-icon name="down"></cf-icon></summary><ol></ol></details>
`;
const video = $('video');
const timeline = $('.timeline');
const shareLabel = $('#share-label');
const params = new URLSearchParams(location.search);
let tactical = !!match.tactical && params.get('cut') === 'tactical';
let current, pending, frame;
const chapters = () => tactical ? match.chapters : [];
const locationFor = (hash = '') => location.pathname + (tactical ? '?cut=tactical' : '') + hash;

timeline.style.setProperty('--columns', shots.length);
timeline.style.setProperty('--compact', shots.length > 13 ? 13 : shots.length);
for (const shot of shots) {
  const marker = document.createElement('button');
  marker.textContent = shot.id;
  marker.title = 'Shot ' + shot.id + ' · ' + shot.player + ' · ' + shot.stroke;
  marker.setAttribute('aria-label', marker.title);
  marker.className = shot.player === shots[0].player ? 'k-n' : 'k-f';
  marker.onclick = () => jump(shot.bounce);
  timeline.append(marker);
  const row = document.createElement('li');
  row.textContent = `0:${shot.contact.toFixed(2).padStart(5,'0')} · ${shot.player} · ${shot.note} (${shot.score}/100)`;
  $('.transcript ol').append(row);
}

if (match.tactical) {
  $('#versions').hidden = false;
  for (const chapter of match.chapters) {
    const button = document.createElement('button');
    button.textContent = (chapter.shot ? 'Shot '+chapter.shot+' · ' : '') + chapter.label;
    button.onclick = () => jump(chapter.start);
    $('#chapters').append(button);
  }
  const {outcome, title, note} = match.recap;
  $('#recap').innerHTML = `<p class="label">${outcome}</p><h2>${title}</h2><p>${note}</p>`;
  for (const button of document.querySelectorAll('[data-cut]')) {
    button.onclick = () => {
      const next = button.dataset.cut === 'tactical';
      if (next === tactical) return;
      const time = switchTime(pending ?? video.currentTime, shots, chapters());
      const resume = !video.paused && !video.ended;
      const sharing = !!location.hash;
      tactical = next;
      load(time, resume);
      history.replaceState(null, '', locationFor(sharing ? fragment(current) : ''));
    };
  }
}

function show(time, force = false) {
  const next = momentAt(time, shots, chapters());
  const {shot, chapter} = next;
  if (!force && current?.shot === shot && current?.chapter === chapter) return;
  current = next;
  for (const marker of timeline.children) {
    marker.setAttribute('aria-pressed', String(Number(marker.textContent) === shot?.id));
  }
  [...$('#chapters').children].forEach((button,i) => {
    button.setAttribute('aria-pressed', String(match.chapters[i] === chapter));
  });
  $('.readout').hidden = !shot;
  $('#recap').hidden = !!shot;
  $('#prev').disabled = shot?.id === 1;
  $('#next').disabled = !shot || shot.id === shots.length;
  $('#position').textContent = shot ? 'Shot '+shot.id+' of '+shots.length : 'Point summary';
  if (!shot) return;
  if (video.hidden) $('.court-map').innerHTML = court(shot) + '<span>Illustrative placement</span>';
  $('#player').textContent = shot.player + ' · ' + shot.direction;
  $('#stroke').textContent = shot.stroke;
  $('#note').textContent = shot.note;
  $('#option').hidden = !shot.alternative;
  if (shot.alternative) $('#option').textContent = 'Alternative · '+shot.alternative;
  $('#control').hidden = !shot.intent;
  if (shot.intent) $('#control').textContent = `Tactical read · ${shot.intent} / Control · ${shot.control}`;
  shareLabel.textContent = chapter ? 'Copy link to review of shot '+shot.id : 'Copy link to shot '+shot.id;
  $('#share-hint').textContent = video.hidden ? 'Opens the shot diagram and analysis.' :
    chapter ? 'Opens the tactical replay for this shot.' : 'Opens the replay at the bounce.';
  $('#rating').textContent = shot.score;
  $('#bars').innerHTML = metrics.map((metric,i) =>
    `<div class="metric">${metric}<progress max="100" value="${shot.ratings[i]}" aria-label="${metric}"></progress><strong>${shot.ratings[i]}</strong></div>`
  ).join('');
}

function seek(time) {
  if (!video.hidden && video.readyState < 1) pending = time;
  else if (!video.hidden) video.currentTime = time;
  show(time);
}
function jump(time) {
  video.pause();
  seek(time);
  history.replaceState(null,'',locationFor(fragment(current)));
}
$('#prev').onclick = () => jump((current.shot ? shots[current.shot.id-2] : shots.at(-1)).bounce);
$('#next').onclick = () => jump(shots[current.shot.id].bounce);
$('#share').onclick = () => copyText($('#share'), location.origin + locationFor(fragment(current)));

function sync() {
  if (!video.hidden && !video.seeking && pending == null) show(video.currentTime);
}
video.ontimeupdate = sync;
video.onseeked = sync;
video.onloadedmetadata = () => {
  if (pending == null) return;
  const time = pending;
  pending = null;
  if (time) video.currentTime = time;
};
video.onplay = () => {
  history.replaceState(null,'',locationFor());
  if (!video.requestVideoFrameCallback) return;
  if (frame != null) video.cancelVideoFrameCallback(frame);
  function follow() {
    sync();
    if (!video.paused) frame = video.requestVideoFrameCallback(follow);
  }
  frame = video.requestVideoFrameCallback(follow);
};
video.onpause = () => {
  if (frame != null) video.cancelVideoFrameCallback(frame);
};
video.onerror = () => {
  const time = current?.shot?.bounce ?? shots.at(-1).bounce;
  pending = null;
  video.hidden = true;
  $('.court-map').hidden = false;
  $('#chapters').hidden = true;
  show(time, true);
};

function load(time, play) {
  video.pause();
  pending = time;
  video.hidden = false;
  $('.court-map').hidden = true;
  $('#chapters').hidden = !tactical;
  for (const button of document.querySelectorAll('[data-cut]')) {
    button.setAttribute('aria-pressed', String((button.dataset.cut === 'tactical') === tactical));
  }
  $('#cut-description').textContent = tactical ? 'Full point, then three slow-motion replays' : 'Full point at match speed';
  video.src = tactical ? match.tactical : match.live;
  show(time, true);
  if (play) video.play().catch(() => {}); // Native controls remain available.
}
function followLink() {
  const time = linkedTime(location.hash, shots, chapters());
  if (time == null) return;
  jump(time);
  $('.viewer').scrollIntoView({block:'start'});
}
const autoplay = !location.hash && params.has('watch');
if (autoplay) video.muted = true;
load(0, autoplay);
// A thumbnail opens straight into playback. Keep the action and the native controls in view.
if (autoplay && video.getBoundingClientRect().bottom > innerHeight) {
  $('.viewer').scrollIntoView({block:'start'});
}
followLink();
window.addEventListener('hashchange', followLink);
