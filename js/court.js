// Schematic landing zones based on the written shot descriptions, not measured coordinates.
// Nadal plays from the left, Federer from the right. The singles sidelines are at y=90 and 360.
const landings = [
  [683,104], [161,343], [823,329], [190,117], [827,106], [170,254],
  [739,134], [166,208], [804,235], [302,120], [829,334], [245,103],
  [683,346], [250,100], [728,312], [191,336], [699,140], [837,108],
  [730,159], [309,230], [815,109], [177,333], [824,117], [306,346],
  [754,125], [168,107]
];
// Even-numbered shots travel to the left half of the court.
export function court(shot) {
  const i = shot.id - 1;
  const [x, y] = shot.zone ? shot.zone.slice(2) : landings[i];
  const clay = !!shot.zone;
  const startX = clay ? shot.zone[0] : shot.player === 'Nadal' ? 107 : 893;
  const startY = clay ? shot.zone[1] : i ? landings[i-1][1] : 250;
  return `<svg role="img" aria-label="Illustrative court. Shot ${shot.id}, ${shot.player}, ${shot.direction}" viewBox="0 0 1000 450">
    <rect width="1000" height="450" fill="${clay ? '#934229' : '#0c293e'}"/>
    <g fill="none" stroke="#e5faff" stroke-width="3">
      <path fill="${clay ? '#c56a44' : '#295d91'}" d="M144 45h712v360H144z"/>
      <path d="M144 90h712M144 360h712M308 90v270M692 90v270M308 225h384"/>
      <path stroke="#09243b" stroke-width="13" d="M500 31v388"/>
      <path d="M500 31v388"/>
    </g>
    <g fill="white" font-family="Arial,sans-serif" font-size="21" font-weight="bold" letter-spacing="3" text-anchor="middle">
      <text transform="translate(48 225) rotate(-90)">${clay ? 'ALCARAZ' : 'NADAL'}</text>
      <text transform="translate(952 225) rotate(90)">${clay ? 'SINNER' : 'FEDERER'}</text>
    </g>
    <g stroke="#dafa51" fill="none">
      <path d="M${startX} ${startY}L${x} ${y}" stroke-dasharray="10 7" stroke-width="4"/>
      <circle cx="${x}" cy="${y}" r="25" stroke-width="3"/>
      <circle cx="${x}" cy="${y}" r="10" fill="#dafa51"/>
    </g>
    <circle cx="${startX}" cy="${startY}" r="11" fill="white"/>
  </svg>`;
}

// Use the recording and stills in /media when they are deployed; otherwise fall back to the diagrams.
export const hasMedia = !!document.querySelector('.feature, .challenge video') && await fetch('/media/rally.mp4',{method:'HEAD'})
  .then(r => r.ok && r.headers.get('content-type')?.startsWith('video/')).catch(() => false);

export function mountReplay(video) {
  const diagram = document.createElement('div');
  diagram.className = 'court-map';
  video.before(diagram);
  let current;
  function show(shot) {
    current = shot;
    if (video.hidden) diagram.innerHTML = court(shot) +
      `<span>Illustrative placement · Shot ${shot.id} · ${shot.player}</span>`;
  }
  function useDiagram() {
    video.hidden = true;
    diagram.hidden = false;
    document.querySelectorAll('.media-only').forEach(el=>el.hidden=true);
    if (current) show(current);
  }
  if (hasMedia) {
    video.hidden = false;
    diagram.hidden = true;
    video.onerror = useDiagram;
    video.poster = '/media/analysis.webp';
    video.src = '/media/rally.mp4';
  } else useDiagram();
  return show;
}
