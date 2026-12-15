import {dnaScore} from './scoring.js';

// Each style is an independent fit out of 100. They aren't probabilities.
export function rankStyles(decisions) {
  if (!decisions.length) return [];
  return Object.keys(decisions[0].ev.styleAll).map(key => ({
    key,
    mean: decisions.reduce((sum,d) => sum + d.ev.styleAll[key].score, 0) / decisions.length
  })).sort((a,b) => b.mean - a.mean);
}

// Compare every decision under ONE style for the entire tiebreak.
// A change of leader must also update the alternatives in the match log.
export function applyStyle(decisions, style) {
  for (const d of decisions) {
    const ev = d.ev;
    ev.S = ev.styleAll[style];
    ev.total = dnaScore([ev.F.score, ev.S.score, ev.M.score]);
    d.best = d.alternatives[style];
  }
}

const areas = [
  ['Shot choice', ev => ev.F.shot.score,
    'Have a partner mix short and deep feeds. Call “attack” or “reset” before each bounce. Aim for eight sound calls out of ten.'],
  ['Target', ev => ev.F.target.score,
    'Mark a deep crosscourt target a racquet length inside the lines. Land six of ten neutral balls there before changing direction.'],
  ['Recovery', ev => ev.F.recovery.score,
    'Play ten crosscourt balls. After each hit, split-step between the two likely replies as your partner makes contact. Aim to be set on eight.'],
  ['Matchup', ev => ev.M.score,
    'Try two patterns against the same opponent for five points each. Count how often each earns a short reply before picking one to repeat.']
];

export function profile(decisions) {
  if (!decisions.length) return null;
  const ranking = rankStyles(decisions);
  const top = ranking[0].key;
  const fits = ranking.filter(s => ranking[0].mean - s.mean <= 2).map(s => s.key);
  const skills = areas.map(([name,read,drill]) => ({
    name, drill, score: Math.round(decisions.reduce((sum,d) => sum + read(d.ev),0) / decisions.length)
  })).sort((a,b) => a.score - b.score);
  const example = decisions.reduce((a,b) => a.ev.styleAll[top].score >= b.ev.styleAll[top].score ? a : b);
  return {fits, top, example, focus:skills[0], strength:skills.at(-1)};
}
