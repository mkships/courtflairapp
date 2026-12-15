import './site.js';
import {mountReplay} from './court.js';
import {shots} from './ao2017.js';

// Compare each guess with the recorded stroke.
const rounds = [
  {id:4, question:'Nadal has stretched you wide on the backhand. How did Federer recover?', actual:1, plans:[
    ['Drive down the line','Take it early and follow it in.','Changing direction on the stretch gives you little margin and leaves a long run to cover the pass.'],
    ['Slice deep crosscourt','Float it back and recover behind the baseline.','The longer diagonal and slower flight buy time to get back into position.'],
    ['Loop through the middle','Aim high and recover to the center.','Taking away the angles helps, though it takes a good lift to find depth from here.']
  ]},
  {id:12, question:'Nadal has sent a deep forehand to your backhand. Where did Federer send it?', actual:0, plans:[
    ['Angle it crosscourt','Take it early and cover the crosscourt reply.','Early contact steals time and makes Nadal defend outside the singles line.'],
    ['Drive deep through the center','Hold the baseline and cover both wings.','A deep ball through the middle cuts off the angles and lets you hold the baseline.'],
    ['Drop it short','Soften the ball and move forward.','The ball is pushing you back. From so far behind the net it is hard to disguise the drop.']
  ]},
  {id:18, question:'A short backhand gives you a forehand inside the court. Where is the opening?', actual:2, plans:[
    ['Loop high to the middle','Retreat to the baseline.','A high reset gives Nadal time to recover just when you have an opening.'],
    ['Drive behind Nadal','Stay inside the court to take the next ball early.','Catching him moving can work, but it relies on reading his first recovery step.'],
    ['Drive down the line','Hit deep and move up to cover the reply.','Sending Nadal across the court forces a running forehand with a low contact point.']
  ]},
  {id:26, question:'Nadal has returned your angle crosscourt. How did Federer finish the point?', actual:1, plans:[
    ['Go crosscourt again','Hit behind him and hold the baseline.','You might catch Nadal moving, but the longer diagonal also gives him more time.'],
    ['Drive down the line','Attack the open court and follow forward.','Nadal is still covering the crosscourt angle. A straight drive gives him the least time to reach the ball.'],
    ['Try a drop shot','Move in to cover the counter-drop.','A delicate change of pace risks sitting up when a large target is already open.']
  ]}
];
const video = document.querySelector('video');
const draw = mountReplay(video);
const box = document.querySelector('#decision');
const sound = document.querySelector('#sound');
const replay = document.querySelector('#replay');
let turn = 0;
const results = [];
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
      replay.lastElementChild.textContent = 'Try playback again';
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
  sound.innerHTML = `<cf-icon name="${video.muted ? 'mute' : 'sound'}"></cf-icon><span>${video.muted ? 'Sound off' : 'Sound on'}</span>`;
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
  replay.lastElementChild.textContent = 'Replay the lead-up';
  render(`<p class="label">Your guess</p>
    <h3>${round.question}</h3>
    <p class="hint">Pick the shot you think he hits.</p>
    ${round.plans.map(([label,plan])=>`<button class="plan"><b>${label}</b><small>${plan}</small></button>`).join('')}`);
  box.querySelectorAll('.plan').forEach((button,i) => button.onclick = () => answer(i));
  playClip();
}
function answer(i) {
  const round = rounds[turn];
  const [label,,why] = round.plans[i];
  const actual = round.plans[round.actual][0];
  answered = true;
  results.push({label, actual});
  replay.lastElementChild.textContent = 'Replay the shot';
  render(`<p class="label">${i === round.actual ? 'You called it' : 'Federer hit something else'}</p>
    <h3>${actual}</h3><p>${shots[round.id-1].note}</p>
    ${i !== round.actual ? `<div class="reveal"><b>Your guess · ${label}</b><p>${why}</p></div>` : ''}
    <div class="actions"><button class="btn dark">${turn === rounds.length-1 ? 'See your results' : 'Next shot'} <cf-icon name="arrow"></cf-icon></button></div>`);
  box.querySelector('button').onclick = () => ++turn < rounds.length ? ask() : finish();
  playClip();
}
function finish(){
  replay.disabled = true;
  const right = results.filter(call => call.label === call.actual).length;
  render(`<p class="label">You called ${right} of ${rounds.length}</p><h2>Down the line.</h2>
    <p>Federer had pulled Nadal wide with his previous forehand. When the reply came back crosscourt, the line was open.</p>
    <div class="calls">${results.map(call => `<div><span>${call.label===call.actual?'You called it':'You guessed '+call.label.toLowerCase()}</span><b>${call.actual}</b></div>`).join('')}</div>
    <div class="actions"><button class="btn dark"><cf-icon name="replay"></cf-icon>Play again</button><a class="textlink" href="/game">Find your playing style in Tennis DNA<cf-icon name="arrow"></cf-icon></a></div>`);
  box.querySelector('button').onclick = () => {turn = 0; results.length = 0; ask();};
}
replay.disabled = true;
draw(shots[0]);
render(`<p class="label">Federer vs Nadal</p><h2>Predict the next shot</h2>
  <p>The rally pauses four times. Each time, pick the shot you think Federer hits next. Then see what he hit and why.</p>
  <div class="actions"><button class="btn dark"><cf-icon name="play"></cf-icon>Start rally</button></div>`,false);
box.querySelector('button').onclick = ask;
