import './site.js';
import {matches} from './matches.js';

const library = document.querySelector('.match-library');
for (const match of matches) {
  const [a,b] = match.players;
  const card = document.createElement('article');
  card.id = match.id;
  card.className = 'match-card '+match.surface;
  card.innerHTML = `
    <a class="cover" href="${match.path}?watch=1" aria-label="Play ${a} vs ${b}">
      <img src="${match.cover}" alt="" width="1280" height="720">
      <span class="match-play"><cf-icon name="play"></cf-icon>${match.duration}</span>
    </a>
    <div class="match-meta">
      <p class="label">${match.event} · ${match.round}</p>
      <span>${match.count} shots</span>
    </div>
    <h2>${a} <i>vs</i> ${b}</h2>
    <p class="story">${match.story}</p>
    <a class="btn dark" href="${match.path}" aria-label="Watch breakdown of ${a} vs ${b}">Watch breakdown <cf-icon name="arrow"></cf-icon></a>`;
  library.append(card);
}
