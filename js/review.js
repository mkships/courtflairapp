// Video review profiles describe goals. They are independent of Tennis DNA scores.
export const profiles = {
  neutral: ['No fixed style', 'Rate neutrally.'],
  agg: ['Aggressive baseliner', 'Look for time taken away and a balanced position for the next drive.'],
  all: ['All-court player', 'Look for an approach that leaves a manageable first volley and covers the pass.'],
  hybrid: ['Aggressive all-courter', 'Consider both a follow-up drive and a move forward. A drop shot can exploit deep positioning. Judge the available options at contact, without stacking bonuses or picking a style after the result.'],
  cp: ['Counterpuncher', 'Look for redirection, depth and recovery against pressure.'],
  moon: ['Moonballer', 'Look for height and depth that buy recovery time and push the opponent back.']
};

export function addProfiles(select) {
  for (const [key, [label]] of Object.entries(profiles)) select.add(new Option(label, key));
}

// Each worked example has one neutral line. Only a genuine choice between sound
// plans gets an adjustment. A difficult contact or a poor plan stays neutral.
export const examples = [
  {
    name:'Approach behind a deep drive',
    note:'You’re inside the baseline on a short forehand. Your opponent is wide and still moving away from centre.',
    ratings:[86,80,82],
    reason:'You drive deep down the line and follow it in. The depth makes a pass harder, but you still need to cover the line.',
    advice:'You could also hold the baseline and attack the next short ball.',
    plans:{
      all:[12,'You can close on the likely crosscourt reply and take the first volley above the net.'],
      agg:[-6,'Moving in gives up a balanced second drive into open court, the better follow-up for this plan.'],
      hybrid:[6,'The deep drive leaves you time to split-step and volley. Staying back for another drive is also viable.'],
      cp:[-4,'Holding the baseline would let you redirect the likely crosscourt reply behind the recovering player.'],
      moon:[-5,'Closing in gives up the chance to use a high, deep follow-up to keep your opponent back.']
    }
  },
  {
    name:'Defensive slice on the run',
    note:'You’re outside the sideline on your backhand. Your opponent is waiting just inside the baseline.',
    ratings:[86,92,82],
    reason:'The deep crosscourt slice buys you time to recover. It sits up enough for your opponent to stay on the attack.',
    advice:'Recovery comes first for every style here. A lower bounce would make your opponent lift the reply.'
  },
  {
    name:'Short approach into a waiting pass',
    note:'You have a low forehand near the service line. Your opponent is balanced and already covering the line.',
    ratings:[56,62,75],
    reason:'You follow a short drive straight in. With the ball below net height at contact, you have to lift it into a comfortable passing zone.',
    advice:'Even a net player needs a better opening. Play deep and wait for a higher ball.'
  },
  {
    name:'Flat second serve out wide',
    note:'Your first serve went long. You’re aiming close to the sideline over the higher part of the net.',
    ratings:[90,44,77],
    reason:'The serve catches the edge of the box and pulls the returner wide. With no serve left, the narrow margin makes the choice risky.',
    advice:'Every style can keep the wide target and add spin for more margin. Landing it does not erase the risk.'
  },
  {
    name:'Drop shot after two deep drives',
    note:'Two deep forehands have pushed your opponent well back. You step inside the baseline with time to hit either deep or short.',
    ratings:[89,87,84],
    reason:'The ball drops close to the net. Your earlier depth makes the change of length hard to cover.',
    advice:'The opening comes from your opponent’s starting position. A deep drive behind them is another option.',
    plans:{
      hybrid:[5,'The threat of another drive keeps your opponent deep. You can move in to cover a short pickup.'],
      all:[4,'Your starting position lets you follow the drop shot and cover a reply near the net.']
    }
  }
];

export function assess(example, style = 'neutral') {
  const [placement, selection, flight] = example.ratings;
  const [delta, advice] = example.plans?.[style] ?? [0, example.advice];
  return {ratings:[placement, selection + delta, flight], advice};
}

// Final four live contacts, neutral for both players. Tactical reads carry no weight.
export const sequence = [
  {shot:5, player:'Alcaraz', control:'Balanced', ratings:[96,95,93], title:'Reset with depth',
    seen:'Sinner’s backhand sends Alcaraz running. His forehand lands near the far baseline. He gets back toward centre.',
    read:'The depth buys recovery time. Going through the middle could also limit Sinner’s angles, but it would move him less.'},
  {shot:6, player:'Sinner', control:'Balanced', ratings:[76,81,81], title:'A shorter reply',
    seen:'Sinner hits from behind the baseline. His crosscourt forehand lands just beyond the service line.',
    read:'The diagonal offers margin under pressure. The shorter bounce gives Alcaraz time to set up. A deeper central ball could narrow his options.'},
  {shot:7, player:'Alcaraz', control:'Alcaraz', ratings:[97,95,95], title:'Attack the angle',
    seen:'Alcaraz sets his feet and sends a shorter forehand close to the sideline. Sinner runs outside the singles court.',
    read:'The reset on shot 5 made this attack possible. Another deep ball through the middle would give Sinner less ground to cover.'},
  {shot:8, player:'Sinner', control:'Alcaraz', ratings:[26,86,74], title:'A sound choice lands long',
    seen:'Sinner reaches the ball on the run. His forehand goes back through the middle and lands beyond the baseline.',
    read:'The middle gives him room on both sides. That explains the 86 for selection. A shorter target adds margin but might let Alcaraz step in.'}
];

export function reviewPrompt({player, plans, focus, question, scores, overlay}) {
  const styles = Object.entries(plans).map(([who, key]) => {
    const [name, goal] = profiles[key] ?? profiles.neutral;
    return who+' — '+name+'. '+goal;
  });
  return [
    'Review this tennis clip. '+player,
    'Chart live shots with contact time, hitter, stroke and landing zone. Separate faults, lets and dead balls. Flag uncertainty. Do not guess speed, spin, precise height or line margins.',
    'Judge the decision at contact using earlier shots, balance, available time, both positions and likely replies. Then assess the actual flight and landing. A winner can be a poor choice and a miss a good one. Judge flat and looping shots by their purpose.',
    'Separate visible movement from inferred intent (attack, construct, defend or reset). Explain pressure, recovery and control shifts without giving them extra weight.',
    ...styles,
    'Start neutral for everyone. Use only stated plans. Change selection alone when sound choices set up different next balls. Explain every change. No style bonus for a forced shot or bad gamble.',
    focus, question,
    scores ? 'Estimate placement (40%), selection (35%) and trajectory (25%) out of 100. Show neutral and adjusted selection when different. Use adjusted selection once. Show all components and the estimated shot rating, rounded once with ties to even. Leave uncertain components and incomplete totals blank.'
      : 'Keep the review qualitative. Omit numerical ratings.',
    overlay && 'If you can edit video, preserve the source and export a separate MP4 with audio in sync. Use a short ball trail, verified bounces, shot number, stroke, tactical state and control'+(scores ? ' plus the estimated shot rating' : '')+'. Stop tracking through uncertainty. Pause at key choices, draw a dashed alternative and label it hypothetical. End with the control sequence and lesson. Otherwise give a timestamped edit list.',
    'Compare one realistic alternative and its tradeoff. Finish with one practice drill and a measurable target.'
  ].filter(Boolean).join('\n\n');
}
