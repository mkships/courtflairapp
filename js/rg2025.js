import {indexScore} from './scoring.js';

// Neutral estimates for the eight live shots. The return after the out call is a dead ball.
// Times are in seconds from the original cut. Diagram zones are illustrative.
export const shots = [
  {id:1, contact:2.96, bounce:3.40, player:'Alcaraz', stroke:'Wide serve', direction:'To the backhand',
    ratings:[94,87,89], intent:'Construct', control:'Alcaraz', zone:[160,162,677,350],
    note:'The serve takes Sinner beyond the singles line. It opens up the opposite half, but Sinner has a sharp crosscourt return available.'},
  {id:2, contact:3.92, bounce:4.96, player:'Sinner', stroke:'Backhand return', direction:'Angled crosscourt',
    ratings:[95,92,90], intent:'Attack', control:'Sinner', zone:[919,428,283,116],
    note:'Sinner uses the diagonal to pull Alcaraz wide before he can recover from the serve. A central return would give the server more time.'},
  {id:3, contact:5.32, bounce:6.02, player:'Alcaraz', stroke:'Backhand', direction:'Through the middle',
    ratings:[70,83,80], intent:'Defend', control:'Sinner', zone:[149,51,665,239],
    note:'From outside the court, Alcaraz gives himself room on both sides. The ball lands near the service line, leaving Sinner time to change direction.'},
  {id:4, contact:6.61, bounce:7.48, player:'Sinner', stroke:'Backhand', direction:'Down the line',
    ratings:[92,94,91], intent:'Attack', control:'Sinner', zone:[854,304,218,302],
    note:'Alcaraz is still recovering from the backhand corner. Sinner changes direction and sends him running to the open forehand side.'},
  {id:5, contact:7.88, bounce:8.94, player:'Alcaraz', stroke:'Forehand', direction:'Deep crosscourt',
    ratings:[96,95,93], intent:'Reset', control:'Balanced', zone:[84,294,852,158],
    note:'Alcaraz reaches the ball behind the baseline. His deep forehand keeps Sinner back and buys him time to recover toward centre.',
    alternative:'A deep central ball could limit Sinner’s angles, but it would move him less.'},
  {id:6, contact:9.15, bounce:10.04, player:'Sinner', stroke:'Forehand', direction:'Crosscourt',
    ratings:[76,81,81], intent:'Construct', control:'Balanced', zone:[913,143,290,291],
    note:'The diagonal offers Sinner margin under pressure. His forehand lands just beyond the service line, giving Alcaraz time to set his feet.',
    alternative:'A deeper central ball could narrow the angles available to Alcaraz.'},
  {id:7, contact:10.52, bounce:11.26, player:'Alcaraz', stroke:'Forehand', direction:'Short crosscourt',
    ratings:[97,95,95], intent:'Attack', control:'Alcaraz', zone:[134,333,719,103],
    note:'The reset on shot 5 made this attack possible. Alcaraz uses the shorter reply to create a sharp angle and pull Sinner outside the singles line.',
    alternative:'Another deep ball through the middle would give Sinner less ground to cover.'},
  {id:8, contact:11.77, bounce:12.76, player:'Sinner', stroke:'Running forehand', direction:'Long through the middle',
    ratings:[26,86,74], intent:'Defend', control:'Alcaraz', zone:[921,23,134,183],
    note:'On the run, Sinner gives himself room on both sides by aiming through the middle. The choice earns 86 for selection. The ball lands long, lowering placement to 26.',
    alternative:'A shorter target gives Sinner more margin but could invite Alcaraz to step in.'}
].map(shot => ({...shot, score:indexScore(shot.ratings)}));
