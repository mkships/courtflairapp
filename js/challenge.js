import './site.js';
import {mountReplay} from './court.js';
import {shots} from './ao2017.js';

// An editorial rubric for whole tactical plans, independent of the shot-quality Index.
const rounds = [
  {id:4, question:'Nadal has stretched you wide on the backhand. How do you recover?', actual:1, plans:[
    ['Drive down the line','Take it early and follow it in.',1,'Changing direction on the stretch gives you little margin and leaves a long run to cover the pass.'],
    ['Slice deep crosscourt','Float it back and recover behind the baseline.',3,'The longer diagonal and slower flight buy time to get back into position.'],
    ['Loop through the middle','Aim high and recover to centre.',2,'Taking away the angles helps, though it takes a good lift to find depth from here.']
  ]},
  {id:12, question:'Nadal has sent a deep forehand to your backhand. Where do you take it?', actual:0, plans:[
    ['Angle it crosscourt','Take it early and shade toward the next angle.',3,'Early contact steals time and makes Nadal defend outside the singles line.'],
    ['Drive deep through centre','Hold the baseline and cover both wings.',3,'Playing deep at the body limits the angles and keeps you close to the baseline.'],
    ['Drop it short','Soften the ball and move forward.',1,'The ball is pushing you back. From so far behind the net it is hard to disguise the drop.']
  ]},
  {id:18, question:'A short backhand gives you a forehand inside the court. Where is the opening?', actual:2, plans:[
    ['Loop high to the middle','Retreat to the baseline.',1,'A high reset gives Nadal time to recover just when you have an opening.'],
    ['Drive behind Nadal','Stay inside the court to take the next ball early.',2,'Catching him moving can work, but it relies on reading his first recovery step.'],
    ['Drive down the line','Hit deep and move up to cover the reply.',3,'Sending Nadal across the court forces a running forehand with a low contact point.']
  ]},
  {id:26, question:'Nadal has returned your angle crosscourt. How do you finish the point?', actual:1, plans:[
    ['Go crosscourt again','Hit behind him and hold the baseline.',2,'The diagonal offers margin and may wrong-foot him, but leaves more court for him to defend from.'],
    ['Drive down the line','Attack the open court and follow forward.',3,'Nadal is still covering the crosscourt angle. A straight drive gives him the least time to reach the ball.'],
    ['Try a drop shot','Move in to cover the counter-drop.',1,'A delicate change of pace risks sitting up when a large target is already open.']
  ]}
];
const video = document.querySelector('video');
const draw = mountReplay(video);
const box = document.querySelector('#decision');
const sound = document.querySelector('#sound');
const replay = document.querySelector('#replay');
let turn = 0;
let points = 0;
let answered = false;
let stopAt;
let playing = false;
let frame;

function render(content,focus=true) {
  box.innerHTML = content;
  if (focus) {
    box.focus({preventScroll:true});
    if (matchMedia('(max-width:900px)').matches) {
      document.querySelector('.stage').scrollIntoView({block:'start'});
    }
  }
}
function clip(start, end) {
  video.pause();
  stopAt = end;
  video.currentTime = start;
  playing = true;
  video.play().catch(error => {
    if (error.name !== 'AbortError') {
      playing = false;
      replay.textContent = 'Try playback again';
    }
  });
}
function pauseOnCue() {
  if (!playing || video.seeking || video.currentTime < stopAt) return;
  playing = false;
  video.pause();
  if (video.currentTime > stopAt + .05) video.currentTime = stopAt;
}
video.addEventListener('timeupdate',pauseOnCue);
function checkCue() {
  pauseOnCue();
  if (playing) frame = requestAnimationFrame(checkCue);
}
video.onplaying = () => {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(checkCue);
};
video.onended = () => {playing = false;};
sound.onclick = () => {
  video.muted = !video.muted;
  sound.textContent = video.muted ? 'Sound off' : 'Sound on';
  sound.setAttribute('aria-pressed',String(!video.muted));
};
function playClip() {
  const shot = shots[rounds[turn].id-1];
  draw(answered ? shot : shots[shot.id-2]);
  if (video.hidden) return;
  const next = shots[shot.id];
  if (answered) clip(shot.contact-.28,next ? next.contact-.1 : video.duration);
  else clip(turn ? shots[rounds[turn-1].id].contact-.1 : 0,shot.contact-.16);
}
replay.onclick = playClip;
function ask() {
  const round = rounds[turn];
  answered = false;
  replay.disabled = false;
  replay.textContent = 'Replay lead-in';
  render(`<p class="label">Decision ${turn+1} / ${rounds.length} · Shot ${round.id}</p>
    <h3>${round.question}</h3>
    <p class="hint">Choose Federer’s next move.</p>
    ${round.plans.map(([label,plan])=>`<button class="plan"><b>${label}</b><small>${plan}</small></button>`).join('')}`);
  box.querySelectorAll('.plan').forEach((button,i) => button.onclick = () => answer(i));
  playClip();
}
function answer(i) {
  const round = rounds[turn];
  const [label,,score,why] = round.plans[i];
  answered = true;
  points += score;
  replay.textContent = 'Replay shot';
  render(`<p class="label">Your call · ${score} / 3 points</p>
    <h3>${label}</h3><p>${why}</p>
    <div class="reveal"><b>${i===round.actual?'You picked Federer’s shot.':'Federer’s choice · '+round.plans[round.actual][0]}</b>
    <p>${shots[round.id-1].note}</p></div>
    <button class="btn dark">${turn===rounds.length-1?'See results':'Next decision'} <cf-icon name="arrow"></cf-icon></button>`);
  box.querySelector('button').onclick = () => ++turn < rounds.length ? ask() : finish();
  playClip();
}
function finish(){
  replay.disabled = true;
  render(`<p class="label">Your tactical score</p><h2>${points} <em>/ ${rounds.length*3}</em></h2>
    <p>Each plan earns 1–3 points for how well it fits the situation. Several choices can work. This score is separate from the shot Index.</p>
    <div class="actions"><button class="btn dark">Play again</button><a class="textlink" href="/game">Play a match ↗</a></div>`);
  box.querySelector('button').onclick = () => {turn = points = 0; ask();};
}
replay.disabled = true;
draw(shots[0]);
render(`<p class="label">Federer vs Nadal</p><h2>You’re <em>Federer.</em></h2>
  <p>Take over at four key moments in the rally. Choose a target, a shot and a recovery plan, then see how Federer played it.</p>
  <p>Earn up to three points per choice. A different tactic can earn full marks, too.</p>
  <div class="actions"><button class="btn dark"><cf-icon name="play"></cf-icon>Start rally</button></div>`,false);
box.querySelector('button').onclick = ask;
