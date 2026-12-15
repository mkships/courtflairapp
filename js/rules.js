/* CourtFlair: ratings, styles and coaching copy. Tune the game here. */

/* ============================================================
   RULEBOOK: every rating the coach uses. Edit these numbers.
   Scores are 0-100. Intents are the shot plans the app detects:
   drive_deep, drive_line, angle, approach, loop_deep, slice_deep,
   drop, short_middle, lob, pass, dip, into_net_player,
   volley, drop_volley, lob_volley
   ============================================================ */
const RULES = {
  // Overall decision weights are shared with the calculator in scoring.js.
  fundamentalsMix: { shot: 0.45, target: 0.25, recovery: 0.30 },

  // Layer 1: is this shot sensible for the ball you were given? (style-independent)
  shotForSituation: {
    attack:  { drive_deep:90, drive_line:85, angle:80, approach:95, loop_deep:60, slice_deep:65, drop:75, short_middle:20, lob:70, pass:90, dip:80, into_net_player:20 },
    neutral: { drive_deep:90, drive_line:60, angle:60, approach:50, loop_deep:85, slice_deep:80, drop:40, short_middle:15, lob:75, pass:75, dip:65, into_net_player:15 },
    defend:  { drive_deep:55, drive_line:20, angle:25, approach:15, loop_deep:95, slice_deep:85, drop:15, short_middle:10, lob:90, pass:45, dip:40, into_net_player:10 },
    volley:  { volley:90, drop_volley:80, lob_volley:35 }
  },

  // Layer 2: how much each style values each shot plan
  styleIntent: {
    agg:  { drive_deep:90, drive_line:85, angle:75, approach:80, loop_deep:45, slice_deep:55, drop:55, short_middle:20, lob:60, pass:90, dip:65, into_net_player:20, volley:85, drop_volley:70, lob_volley:30 },
    all:  { drive_deep:80, drive_line:70, angle:85, approach:95, loop_deep:60, slice_deep:80, drop:85, short_middle:20, lob:75, pass:85, dip:85, into_net_player:20, volley:95, drop_volley:95, lob_volley:45 },
    cp:   { drive_deep:85, drive_line:55, angle:65, approach:45, loop_deep:68, slice_deep:85, drop:50, short_middle:20, lob:88, pass:95, dip:90, into_net_player:20, volley:60, drop_volley:55, lob_volley:45 },
    moon: { drive_deep:55, drive_line:40, angle:50, approach:35, loop_deep:95, slice_deep:65, drop:45, short_middle:20, lob:95, pass:70, dip:60, into_net_player:20, volley:55, drop_volley:50, lob_volley:55 }
  },
  // Situation-specific overrides for a style ("situation.intent")
  styleSituation: {
    agg:  { 'attack.loop_deep':35, 'attack.slice_deep':40, 'defend.loop_deep':85, 'defend.slice_deep':80 },
    all:  { 'attack.approach':100, 'defend.slice_deep':90, 'defend.loop_deep':80 },
    cp:   { 'neutral.drive_deep':92, 'attack.drive_deep':90, 'attack.approach':60, 'defend.slice_deep':95, 'defend.loop_deep':85, 'defend.drive_deep':70 },
    moon: { 'neutral.loop_deep':100, 'attack.drive_deep':75, 'attack.approach':50, 'defend.loop_deep':100 }
  },
  // Where each style likes to stand after the shot
  styleBand: {
    agg:  { net:80, nml:20, base:95, deep:50 },
    all:  { net:95, nml:20, base:90, deep:60 },
    cp:   { net:35, nml:20, base:95, deep:75 },
    moon: { net:30, nml:20, base:60, deep:95 }
  },

  // Layer 3: shot plan vs the opponent's style (missing = matchupDefault)
  matchup: {
    agg:  { loop_deep_bh:92, slice_deep:80, drive_deep_center:80, drive_line:50, angle:55, approach:70, drop:60 },
    all:  { drive_deep:80, drive_deep_center:80, loop_deep:70, slice_deep:55, drop:35, approach:80, lob:88, pass:85, dip:85, into_net_player:15 },
    cp:   { angle:82, drop:85, loop_deep:78, slice_deep:72, drive_deep_center:72, drive_deep:58, drive_line:48, approach:50, volley:72, into_net_player:15 },
    moon: { approach:90, drop:85, angle:80, loop_deep:45, drive_line:55, drive_deep:70, volley:85 }
  },
  matchupDefault: 65,

  // ---- SERVE (you pick placement: wide / body / T, and type: flat / slice / kick) ----
  // Layer 1: serve type for first (1) and second (2) serves
  // Layer 1 mix for serves: serve type matters most (double faults), then placement, then recovery
  serveMix: { shot: 0.55, target: 0.25, recovery: 0.20 },
  serveType: { 1: { flat:85, slice:88, kick:75 }, 2: { flat:20, slice:65, kick:95 } },
  // Layer 1: placement base (+8 when it goes to their backhand)
  servePlace: { wide:85, body:75, T:85 },
  // Layer 2: serve type by style ('second.x' = second-serve override)
  serveStyle: {
    agg:  { flat:92, slice:75, kick:55, 'second.kick':85, 'second.slice':70, 'second.flat':35 },
    all:  { flat:72, slice:92, kick:85, 'second.kick':92 },
    cp:   { flat:62, slice:90, kick:85, 'second.kick':95, 'second.slice':80, 'second.flat':25 },
    moon: { flat:45, slice:75, kick:95, 'second.kick':100 }
  },
  // Layer 2: where each style goes after serving (net = serve-and-volley)
  serveBand: {
    agg:  { net:70, nml:20, base:95, deep:55 },
    all:  { net:95, nml:20, base:85, deep:55 },
    cp:   { net:30, nml:20, base:95, deep:72 },
    moon: { net:25, nml:20, base:65, deep:95 }
  },
  // Layer 3: serve vs returner style. Keys: type_place, type_bh, place, type; serve_volley blends in when you rush the net
  serveMatchup: {
    agg:  { kick_bh:90, body:85, flat_wide:55, slice_wide:60, serve_volley:70 },
    all:  { kick_bh:85, body:78, slice_wide:80, serve_volley:60 },
    cp:   { body:84, kick_bh:80, slice_wide:70, flat_wide:52, flat_T:58, serve_volley:42 },
    moon: { slice_wide:88, flat_wide:85, flat_T:80, kick:50, serve_volley:88 }
  },
  // Simulation odds (not scoring): fault chance per serve
  serveFault: { 1: { flat:.36, slice:.26, kick:.18 }, 2: { flat:.30, slice:.14, kick:.06 } }
};

const STYLES = {
  agg:  { name:'Aggressive Baseliner', lower:'aggressive baseliner', blurb:'Takes the ball early and hits hard to the corners.', short:'Takes the ball early and hits hard to the corners.' },
  all:  { name:'All-Court', lower:'all-court player', blurb:'Mixes slice, angles and drops, then comes to the net.', short:'Mixes slice, angles and drops, then comes to the net.' },
  cp:   { name:'Counterpuncher', lower:'counterpuncher', blurb:'Gets every ball back deep and uses your pace.', short:'Gets every ball back deep and uses your pace.' },
  moon: { name:'Moonballer', lower:'moonballer', blurb:'Loops high and heavy from well behind the baseline.', short:'Loops high and heavy from well behind the baseline.' }
};

/* Style icons: a player figure in the pose that sums up each style, hitting toward the right.
   Thick strokes are the body, the thin oval is the racquet, the dot is the ball. */
function styleIcon(k, size = ''){
  const head = (x, y) => `<circle cx="${x}" cy="${y}" r="2.7" fill="currentColor" stroke="none"/>`;
  const ball = (x, y) => `<circle cx="${x}" cy="${y}" r="1.7" fill="currentColor" stroke="none"/>`;
  const racquet = (x, y, turn) => `<ellipse cx="${x}" cy="${y}" rx="2.7" ry="3.7" transform="rotate(${turn} ${x} ${y})" stroke-width="1.5"/>`;
  const art = {
    // leaning into a forehand drive, racquet through the ball at hip height
    agg:  head(13.5,6.2) + '<path d="M15 10.8L12.2 19M12.2 19L8 23.5L5 29M12.2 19L17 23.2L17.5 29M15 11L9.2 14.4M15 11L21.6 13.8"/>'
          + '<path d="M21.6 13.8L24 12.6" stroke-width="1.8"/>' + racquet(26.6,11.2,62) + ball(30.2,17.6)
          + '<path d="M22.5 19.2H26.5M24 21.8H27.5" stroke-width="1.3" opacity=".55"/>',
    // lunging forward to volley, racquet up in front, right at the net
    all:  head(13,6.6) + '<path d="M14.2 11L12.6 18.6M12.6 18.6L18.4 22.4L19.4 29M12.6 18.6L7.6 23.6L3.6 28.4M14.2 11L9.4 14.6M14.2 11L20 10.6"/>'
          + '<path d="M20 10.6L21.8 9" stroke-width="1.8"/>' + racquet(23.8,6.4,28) + ball(27.2,3.4)
          + '<path d="M29.8 19V29" stroke-width="2" opacity=".55"/>',
    // stretched low and wide, racquet reaching out to dig the ball back
    cp:   head(11.6,10.4) + '<path d="M13.6 14.2L10 20.6M10 20.6L3 28.8M10 20.6L16.6 23.2L16.4 29M13.6 14.2L8 15.6M13.6 14.2L21.4 18"/>'
          + '<path d="M21.4 18L23.6 19" stroke-width="1.8"/>' + racquet(26.8,20.6,-66) + ball(30.4,15.4),
    // upright, swinging up to a high finish, with the ball looping away
    moon: head(8.6,10) + '<path d="M8.8 14L8.8 21M8.8 21L5.6 29M8.8 21L12.2 29M8.8 14.4L5 18.4M8.8 14.4L13 9.2"/>'
          + '<path d="M13 9.2L14.2 7.4" stroke-width="1.8"/>' + racquet(15.8,4.6,32)
          + '<path d="M19.4 7.4Q26.6 -2.4 29.8 13.6" stroke-width="1.5" stroke-dasharray="2 2" opacity=".7"/>' + ball(30,16.2)
  }[k];
  return `<span class="sicon ${size} s-${k}" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round">${art}</svg></span>`;
}

const INTENT = {
  drive_deep:'Deep drive', drive_line:'Drive near the line', angle:'Short angle', approach:'Approach and close the net',
  loop_deep:'Heavy loop', slice_deep:'Slice', drop:'Drop shot', short_middle:'Short ball down the middle',
  lob:'Lob', pass:'Passing shot', dip:'Dipping ball at their feet', into_net_player:'Ball at the net player',
  volley:'Volley into space', drop_volley:'Drop volley', lob_volley:'Lob volley',
  serve_flat:'Flat serve', serve_slice:'Slice serve', serve_kick:'Kick serve'
};

const SERVE_NOTES = {
  '1.flat':'A flat first serve is your best chance of a free point.',
  '1.slice':'A slice first serve gives you margin and movement.',
  '1.kick':'A kick first serve rarely misses, but it rarely wins the point outright.',
  '2.flat':'A flat second serve has no margin. Expect double faults.',
  '2.slice':'A slice second serve has fair margin, but it stays lower over the net than a kick.',
  '2.kick':'A kick second serve clears the net with room and bounces high. It is the safest choice.'
};
const SERVE_STYLE_NOTES = {
  agg: {
    flat:'A flat serve gets you a forehand on the next ball.',
    slice:'A slice works, but you win more points with pace and a forehand.',
    kick:'On a first serve, a kick gives the returner time you would rather take away.',
    'second.kick':'A kick second serve lets you start the rally on even terms.',
    'second.flat':'A flat second serve costs you double faults, however hard you like to hit.',
    'band.net':'Serve-and-volley is a change-up for you, not your main pattern.',
    'band.deep':'Backing up after the serve gives away the forehand you served for.'
  },
  all: {
    flat:'A flat serve works, but you get more from mixing spins.',
    slice:'A slice that pulls them wide sets up your first volley.',
    kick:'A kick gives you time to get forward.',
    'band.net':'Serve-and-volley is how an all-court player wins quick points.',
    'band.deep':'Backing up after the serve gives away the time the serve earned.'
  },
  cp: {
    flat:'A flat serve brings more faults than a counterpuncher wants.',
    slice:'A slice with margin starts the rally, which is where you win points.',
    kick:'A kick is hard to attack, so you get the rally you want.',
    'second.kick':'A kick second serve keeps the double faults away.',
    'second.flat':'A flat second serve gives away the free points you rely on your opponent to give you.',
    'band.net':'Serve-and-volley takes a counterpuncher away from the baseline rally.',
    'band.deep':'A step behind the baseline is fine, but any deeper and the return pins you back.'
  },
  moon: {
    flat:'A flat serve adds risk your game does not need.',
    slice:'A slice with margin suits your game.',
    kick:'A heavy kick with margin sets up your high ball.',
    'band.net':'A moonballer wins from the back of the court, not at the net.',
    'band.base':'The baseline is playable, but you have more time a step behind it.'
  }
};
const SERVE_MATCH_NOTES = {
  agg: {
    kick_bh:'A high kick to the backhand lifts the ball above where an aggressive returner likes to hit.',
    body:'A serve into the body leaves a big hitter no room to swing.',
    flat_wide:'A flat serve out wide gives a big hitter pace to send back.',
    slice_wide:'A wide slice gives an aggressive returner room to swing.',
    serve_volley:'Coming in against a big returner risks a pass hit with your own pace.'
  },
  all: {
    kick_bh:'A high kick to the backhand is hard to chip and charge.',
    body:'A serve into the body takes away their chip angles.',
    slice_wide:'A slice out wide pulls them off the court before they can come in.',
    serve_volley:'An all-court returner chips the ball low at your feet as you come in.'
  },
  cp: {
    body:'A serve into the body gives a counterpuncher no angle to redirect.',
    kick_bh:'A high kick to the backhand has little pace for them to use.',
    slice_wide:'A wide slice moves them, but they are quick enough to get it back.',
    flat_wide:'A counterpuncher blocks a flat wide serve back with your pace.',
    flat_T:'A counterpuncher blocks a flat serve back deep down the middle.',
    serve_volley:'A counterpuncher passes well. Coming in behind the serve is a risk.'
  },
  moon: {
    slice_wide:'A moonballer returns from deep, so the wide slice angle is open.',
    flat_wide:'They stand so deep that a flat wide serve is past them before they reach it.',
    flat_T:'A flat serve down the T gets through before a deep returner can react.',
    kick:'A kick bounces up to the height a deep moonballer likes.',
    serve_volley:'A moonballer returns slow and high, which you can volley away.'
  }
};

const FUND_NOTES = {
  'defend.drive_line':'You are on the run. A drive at the line from here misses more often than it lands.',
  'defend.drive_deep':'You can drive a defensive ball, but height and depth give you more time.',
  'defend.angle':'Short angles hit on the stretch rarely land.',
  'defend.approach':'Coming in behind a defensive ball gives them an easy pass.',
  'defend.drop':'A drop shot hit from deep and on the run floats, and they put it away.',
  'defend.loop_deep':'A high, deep ball gives you time to recover when you are stretched.',
  'defend.slice_deep':'A deep slice gives you time to recover.',
  'defend.pass':'Passing on the run is hard. A lob gives you more margin.',
  'attack.approach':'The ball sat up short. Hitting through it and coming in is the standard play.',
  'attack.loop_deep':'The ball sat up, and a loop gives back the time you earned.',
  'attack.slice_deep':'A slice off a short, high ball is safe, but it lets them back into the point.',
  'attack.drive_deep':'You stepped in and hit through the short ball.',
  'attack.drive_line':'A short ball with open court is the right time to go for the line.',
  'attack.drop':'A drop shot from inside the court is hard to read.',
  'neutral.drive_line':'Going for the line off a neutral ball risks an error for little gain.',
  'neutral.approach':'Coming in off a neutral ball leaves you open to the pass.',
  'neutral.drop':'A drop shot from the baseline off a neutral ball is easy to read.',
  'neutral.drive_deep':'A deep drive keeps a neutral rally in your favor.',
  'neutral.loop_deep':'A deep ball that clears the net by a lot gives them nothing to attack.',
  'neutral.angle':'An angle off a neutral ball can work, but it opens your court too.',
  '*.short_middle':'A short ball in the middle lets them attack.',
  '*.into_net_player':'A ball hit at the net player is an easy volley for them.',
  '*.pass':'A pass into the open side.',
  '*.dip':'A ball low at their feet makes the net player volley up.',
  '*.lob':'A lob over the net player.',
  'volley.volley':'A volley into the open space.',
  'volley.drop_volley':'A drop volley works when they are pinned deep.',
  'volley.lob_volley':'A lob volley from the net rarely comes off.'
};

const STYLE_NOTES = {
  agg: {
    drive_deep:'You took it early and hit through the court. That is your game.',
    drive_line:'Changing direction with pace is how you win points.',
    approach:'Coming in to finish after an attacking ball suits your game.',
    loop_deep:'A loop is playable, but an aggressive baseliner takes time away. A loop gives it back.',
    slice_deep:'For you, a slice is for getting out of trouble, not for building a point.',
    volley:'You came in to finish on the volley, as your style does.',
    'attack.loop_deep':'An aggressive baseliner hits a short ball hard instead of looping it.',
    'attack.slice_deep':'An aggressive baseliner hits through a short ball instead of slicing it.',
    'defend.loop_deep':'Aggressive players loop too when they are in trouble.',
    'band.deep':'From that far back you cannot take the ball early.'
  },
  all: {
    approach:'Getting to the net is the aim of an all-court game.',
    drop:'The drop shot is part of the variety you win with.',
    slice_deep:'You build points with the slice.',
    angle:'Angles that use the whole court suit your game.',
    loop_deep:'A loop is playable, but it keeps you away from the net.',
    volley:'You finished at the net, where an all-court player wins points.',
    drop_volley:'A soft drop volley is an all-court shot.',
    'band.deep':'Backing up takes you away from the net, where you win points.'
  },
  cp: {
    pass:'A counterpuncher wins a lot of points with passing shots like this.',
    dip:'A low ball at their feet is how a counterpuncher sets up the pass.',
    lob:'A lob over a net player is a counterpuncher\'s standard reply.',
    drive_deep:'A deep drive off their pace keeps them back.',
    slice_deep:'A low slice gives them no pace to attack.',
    loop_deep:'A loop is playable, but a counterpuncher usually sends the ball back lower and faster.',
    drive_line:'Going for the line risks the errors a counterpuncher waits for the opponent to make.',
    approach:'A counterpuncher wins from the baseline and rarely needs to come in.',
    drop:'A drop shot is a gamble for a player who wins long rallies.',
    volley:'You are away from the baseline, where a counterpuncher is strongest.',
    'neutral.drive_deep':'A steady deep drive, again and again, is the counterpuncher\'s rally ball.',
    'attack.drive_deep':'A counterpuncher drives a short ball deep and keeps the rally going.',
    'defend.slice_deep':'A deep slice on the run gets you back to neutral.',
    'defend.loop_deep':'Height gives you time to recover, though a slice keeps the ball lower.',
    'band.net':'At the net you cannot counterpunch.',
    'band.deep':'A step back is fine, but from deeper you cannot use their pace.'
  },
  moon: {
    loop_deep:'A high, heavy, deep ball is the moonballer\'s main shot.',
    lob:'A deep lob pushes them back and gives you time to recover.',
    approach:'Coming in takes a moonballer away from the high ball and gives them a target.',
    drive_line:'Going for the lines gives up the consistency you win with.',
    drive_deep:'The drive is sound, but you win with height and margin.',
    slice_deep:'A slice stays low. Your game depends on getting the ball up high.',
    pass:'A pass is fine here, though a moonballer more often lobs.',
    volley:'A moonballer is not at home at the net. Get back behind the baseline.',
    'neutral.loop_deep':'A high, heavy ball off a neutral ball is how a moonballer builds every point.',
    'attack.drive_deep':'A moonballer can still step in and drive a short ball deep.',
    'defend.loop_deep':'A high loop from defense gets a moonballer back to a neutral rally.',
    'band.net':'At the net you cannot hit your high ball.',
    'band.base':'The baseline is playable, but you have more time a step or two behind it.'
  }
};

const MATCH_NOTES = {
  agg: {
    loop_deep_bh:'A high ball to the backhand lifts it above where an aggressive baseliner likes to hit.',
    slice_deep:'A low, skidding slice makes an aggressive baseliner hit up.',
    drive_deep_center:'A deep ball through the middle gives them no angle.',
    drive_line:'Trading pace near the lines suits them more than you.',
    angle:'An angle opens the court for their bigger shot.',
    approach:'Coming in rushes them, but they hit a hard pass.',
    drop:'A drop shot pulls them off the baseline, where they are less sure.'
  },
  all: {
    drop:'A drop shot brings an all-court player forward, where they want to be.',
    slice_deep:'A floating slice is a ball an all-court player can come in on.',
    drive_deep:'A deep drive keeps an all-court player back.',
    drive_deep_center:'A deep drive keeps an all-court player back.',
    loop_deep:'A high, deep ball is hard for them to come in on.',
    approach:'Getting to the net first keeps them away from it.',
    lob:'A lob makes a net player think twice about closing in.',
    pass:'A passing shot makes an all-court player pay for coming in.',
    dip:'A dipping ball makes them volley up.',
    into_net_player:'A ball at chest height is an easy volley for them.'
  },
  cp: {
    angle:'A short angle pulls a counterpuncher off the baseline and gives them no pace.',
    drop:'A drop shot brings a counterpuncher to the net, where they are weakest.',
    loop_deep:'A high, slow ball gives a counterpuncher no pace to use.',
    slice_deep:'A slow slice makes a counterpuncher create their own pace.',
    drive_deep_center:'A deep ball through the middle gives them no angle to redirect.',
    drive_deep:'A counterpuncher sends your pace straight back. A hard drive alone will not get through.',
    drive_line:'A counterpuncher runs down drives to the line and waits for you to miss one.',
    approach:'A counterpuncher passes and lobs well. Come in only behind a very good ball.',
    volley:'A volley into space ends the rally before they can settle into it.',
    into_net_player:'A ball at chest height is an easy volley for them.'
  },
  moon: {
    approach:'Taking their high ball out of the air gives a moonballer less time.',
    drop:'A drop shot pulls a moonballer forward from deep in the court.',
    angle:'An angle drags a moonballer away from their position deep behind the baseline.',
    loop_deep:'Trading loops with a moonballer is playing the rally they want.',
    drive_line:'A moonballer gets drives to the line back all day. Patience works better.',
    drive_deep:'A deep drive keeps them back, but they have time to loop it.',
    volley:'A volley ends the rally before the next moonball.'
  }
};
