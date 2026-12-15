import {mountReplay} from './court.js';
import {copyText, scoreboard} from './site.js';
document.querySelector('#headboard')?.insertAdjacentHTML('afterbegin', scoreboard);
import {shots} from './ao2017.js';
import {metrics} from './scoring.js';

const $ = selector => document.querySelector(selector);
const video = $('video');
const draw = mountReplay(video);
const timeline = $('.timeline');
const shareLabel = $('#share-label');
let current;
for (const shot of shots) {
  const marker = document.createElement('button');
  marker.textContent = shot.id;
  marker.title = 'Shot ' + shot.id + ' · ' + shot.player + ' · ' + shot.stroke;
  marker.setAttribute('aria-label', marker.title);
  marker.className = shot.player === 'Nadal' ? 'k-n' : 'k-f';
  marker.onclick = () => select(shot);
  timeline.append(marker);
  const row = document.createElement('li');
  row.textContent = `0:${shot.contact.toFixed(2).padStart(5,'0')} · ${shot.player} · ${shot.note} (${shot.score}/100)`;
  $('.transcript ol').append(row);
}

function show(shot) {
  if (shot === current) return;
  current = shot;
  draw(shot);
  for (const marker of timeline.children) {
    marker.setAttribute('aria-pressed', String(Number(marker.textContent) === shot.id));
  }
  $('#position').textContent = 'Shot ' + shot.id + ' of ' + shots.length;
  $('#player').textContent = shot.player + ' · ' + shot.direction;
  $('#stroke').textContent = shot.stroke;
  $('#note').textContent = shot.note;
  shareLabel.textContent = 'Copy link to shot ' + shot.id;
  $('#share-hint').textContent = video.hidden ? 'Opens the shot diagram and analysis.' : 'Opens the replay at the bounce.';
  $('#rating').textContent = shot.score;
  $('#bars').innerHTML = metrics.map((metric,i) =>
    `<div class="metric">${metric}<progress max="100" value="${shot.ratings[i]}" aria-label="${metric}"></progress><strong>${shot.ratings[i]}</strong></div>`
  ).join('');
  $('#prev').disabled = shot.id === 1;
  $('#next').disabled = shot.id === shots.length;
}

function select(shot) {
  if (!shot) return;
  video.pause();
  if (!video.hidden) video.currentTime = shot.bounce;
  show(shot);
  history.replaceState(null,'','#shot-'+shot.id);
}
function sync() {
  if (!video.hidden && !video.seeking) show(shots.findLast(s => video.currentTime >= s.contact) || shots[0]);
}
$('#prev').onclick = () => select(shots[current.id - 2]);
$('#next').onclick = () => select(shots[current.id]);
$('#share').onclick = () => copyText($('#share'), location.origin + location.pathname + '#shot-' + current.id);
video.ontimeupdate = sync;
video.onseeked = sync;
video.onplay = () => history.replaceState(null,'',location.pathname);
if (video.requestVideoFrameCallback) {
  let frame;
  function follow() {
    sync();
    frame = video.requestVideoFrameCallback(follow);
  }
  video.addEventListener('play', follow);
  video.addEventListener('pause', () => video.cancelVideoFrameCallback(frame));
}
function jump() {
  const id = Number(location.hash.match(/^#shot-(\d+)$/)?.[1]);
  if (shots[id-1]) {
    select(shots[id-1]);
    $('.viewer').scrollIntoView({block:'start'});
  }
}
show(shots[0]);
window.addEventListener('hashchange', jump);
if (video.hidden || video.readyState) jump();
else video.addEventListener('loadedmetadata', jump, {once:true});
if (!video.hidden && !location.hash && new URLSearchParams(location.search).has('watch')) {
  video.muted = true;
  video.play().catch(() => {}); // Native controls remain available if autoplay is off.
}
