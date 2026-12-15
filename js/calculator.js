import './site.js';
import {indexScore, videoWeights} from './scoring.js';

const examples = [
  {
    name:'Defensive slice on the run',
    note:'You’re outside the sideline on your backhand. Your opponent is waiting just inside the baseline.',
    ratings:[86,92,82],
    reason:'The crosscourt slice buys you time to get back. It lands deep enough to keep your opponent from stepping in, but it sits up just enough for them to stay on the attack.',
    plans:{
      neutral:[92,'A lower bounce would make them lift the reply. That’s your chance to get back on level terms.'],
      agg:[92,'Even a big hitter needs time here. Recover first, then look for a forehand you can take early.'],
      all:[92,'Hold off on coming in. From this far wide, you’d leave the line open for a pass.'],
      cp:[94,'This is your shot. Get back to the middle of the baseline and make them hit one more ball.'],
      moon:[92,'The slice gives you the same time to recover that you usually get from a high loop.']
    }
  },
  {
    name:'Short ball to the forehand',
    note:'You drive into the open corner and follow the ball to the net. Your opponent reaches it on the run.',
    ratings:[56,85,75],
    reason:'You found the opening, but the drive landed near the service line. The extra time let your opponent set up a passing shot.',
    plans:{
      neutral:[85,'Aim deeper before moving in. You want the next ball above net height.'],
      agg:[78,'Holding the baseline would leave you a second forehand to attack. Rushing forward gives that up.'],
      all:[90,'Following the drive puts you in position for a volley. Split-step as they hit to cover the pass.'],
      cp:[76,'You win more points from the baseline. A deeper drive and a step back to the middle keeps you in the rally.'],
      moon:[74,'Staying back and hitting a high, deep ball next would give you more time to cover the open court.']
    }
  },
  {
    name:'Flat second serve out wide',
    note:'Your first serve went long. You hit another flat serve and it catches the outside edge of the box.',
    ratings:[90,44,77],
    reason:'The serve dragged the returner off court. The risk was the flat flight over the high part of the net with no serve left.',
    plans:{
      neutral:[44,'Keep the wide target. Add spin to give the ball more room to drop.'],
      agg:[48,'The angle opens up your first forehand. A slice serve can create that angle with more margin.'],
      all:[44,'The wide angle also opens up a crosscourt return. Cover it before closing in.'],
      cp:[36,'A double fault is a free point, and you win by not giving those away. Hit the kick.'],
      moon:[38,'A kick serve gives you more time to settle behind the baseline for a long rally.']
    }
  }
];
const $ = selector => document.querySelector(selector);
const select = $('#example');
const style = $('#style');
examples.forEach(({name},i) => select.add(new Option(name,i)));
const names = ['Shot placement','Shot selection','Ball trajectory'];
const changes = [
  ['The new landing spot puts the receiver under more pressure.', 'The receiver has more room to set up the reply.'],
  ['This choice leaves you better prepared for the likely reply.', 'A different choice would leave you less court to cover.'],
  ['The new flight gives the receiver less chance to attack.', 'The flight gives the receiver a more comfortable contact.']
];
function load(keepFlight=false){
  const previous = [...document.querySelectorAll('#inputs input')];
  const example = examples[select.selectedIndex];
  const [selection,advice] = example.plans[style.value];
  const initial = [...example.ratings];
  initial[1] = selection;
  $('#note').textContent = example.note;
  $('#review').href = '/lab?style='+style.value;
  $('#inputs').innerHTML = names.map((name,i) => `
    <label><span class="between">${name} · ${videoWeights[i]}% <strong></strong></span>
      <input type="range" min="0" max="100" value="${keepFlight && i!==1 ? previous[i].value : initial[i]}" aria-label="${name}"></label>`).join('');
  function update(){
    const ratings = [...document.querySelectorAll('#inputs input')].map(input => {
      input.previousElementSibling.querySelector('strong').textContent = input.value;
      return Number(input.value);
    });
    const impact = ratings.map((n,i) => (n-initial[i])*videoWeights[i]);
    const biggest = impact.reduce((a,b,i) => Math.abs(b)>Math.abs(impact[a]) ? i : a,0);
    const changed = impact[biggest] !== 0;
    $('#score').value = indexScore(ratings);
    $('#reset').disabled = !changed;
    $('#reason').textContent = changed ? names[biggest]+' makes the biggest difference. '+changes[biggest][impact[biggest]>0?0:1] : example.reason;
    $('#advice').textContent = changed ? 'The original shot rated '+indexScore(initial)+'/100. '+(ratings[1]===selection ? advice : 'Reset the ratings to see why the original decision fit this situation.') : advice;
  }
  $('#inputs').oninput = update;
  update();
}
style.onchange = () => load(true);
select.onchange = $('#reset').onclick = () => load();
load();
