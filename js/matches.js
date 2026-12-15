// Match and point context shared by the library, home feature and replay pages.
// Scores are the scoreboard at the start of the point.
export const melbourne = {
  loadShots:() => import('./ao2017.js'),
  id:'melbourne-2017', path:'/classics/federer-nadal-ao-2017',
  event:'Australian Open 2017', round:'Final', surface:'hard',
  players:['Federer','Nadal'], server:'Nadal', situation:'Fifth set, deuce',
  sets:[[6,3,6,3,4],[4,6,3,6,3]], points:[40,40],
  cover:'/media/point.webp', live:'/media/rally.mp4', duration:'0:35', count:26,
  story:'At deuce in the fifth set, Federer pulls Nadal wide. Two shots later, he has room to hit down the line.',
  game:'/classics/federer-nadal-ao-2017/play'
};
export const paris = {
  loadShots:() => import('./rg2025.js'),
  id:'paris-2025', path:'/classics/alcaraz-sinner-rg-2025',
  event:'Roland Garros 2025', round:'Final', surface:'clay',
  players:['Alcaraz','Sinner'], server:'Alcaraz', situation:'Fourth set',
  sets:[[4,6,6,3],[6,7,4,5]], points:[0,40],
  cover:'/media/rg2025.webp', live:'/media/rg2025-live.mp4', duration:'0:15', count:8,
  story:'Facing the first of three championship points, Alcaraz uses depth to recover and a short angle to attack.',
  tactical:'/media/rg2025-tactical.mp4', tacticalDuration:'0:48',
  recap:{
    outcome:'Championship point saved',
    title:'Depth first, then width',
    note:'Alcaraz recovers with the deep forehand on shot 5. Sinner’s shorter reply lets him attack the angle on shot 7. On the run, Sinner sends the next ball long.'
  },
  // The extended cut starts with the full point. These are editorial cuts on its own clock.
  chapters:[
    {start:15.38, shot:5, label:'Reset'},
    {start:23.78, shot:7, label:'Angle'},
    {start:32.18, shot:8, label:'Defence'},
    {start:40.42, label:'Summary'}
  ]
};
export const matches = [melbourne, paris];

export function scoreboard({players, server, situation, sets, points}) {
  const columns = sets[0].map((_,i) => `<th scope="col">${i+1}</th>`).join('');
  const rows = players.map((name,i) => {
    const serve = name === server ? ' <i title="Serving" aria-label="serving"></i>' : '';
    const cells = sets[i].map((games,j) => {
      if (j === sets[i].length - 1) return `<td class="live">${games}</td>`;
      return games > sets[1-i][j] ? `<td><b>${games}</b></td>` : `<td>${games}</td>`;
    }).join('');
    return `<tr><th scope="row">${name}${serve}</th>${cells}<td class="pts">${points[i]}</td></tr>`;
  }).join('');
  return `<table class="board" aria-label="Score when the rally started">
    <thead><tr><th scope="col">${situation}</th>${columns}<th scope="col"><span class="sr">Game</span></th></tr></thead>
    <tbody>${rows}</tbody></table>`;
}
