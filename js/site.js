import {court, hasMedia} from './court.js';
if (hasMedia) document.documentElement.classList.add('local-media');

const classic = '/classics/federer-nadal-ao-2017';
const paths = {
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  launch: 'M5 19 19 5M5 5h14v14',
  down: 'm6 9 6 6 6-6',
  menu: 'M2 8h20M2 16h20',
  close: 'm5 5 14 14M5 19 19 5',
  play: 'M6 4.8a1 1 0 0 1 1.5-.87l12 7.2a1 1 0 0 1 0 1.74l-12 7.2A1 1 0 0 1 6 19.2Z',
  target: 'M12 2v5m0 10v5M2 12h5m10 0h5M12 4a8 8 0 1 0 .01 0M12 11a1 1 0 1 0 .01 0',
  copy: 'M9 9h11v12H9zM5 15H3V3h11v2',
  link: 'M10 13a5 5 0 0 0 7 .3l4-4a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7-.3l-4 4a5 5 0 0 0 7 7l2-2',
  clock: 'M12 2a10 10 0 1 0 .01 0M12 6v6l4 2',
};
customElements.define('cf-icon', class extends HTMLElement {
  connectedCallback() {
    const name = this.getAttribute('name');
    this.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="${name === 'play' ? 'currentColor':'none'}"
      stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
  }
});
const logo = `<a class="logo" href="/" aria-label="CourtFlair home">
  <svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="17" fill="#d9f24b"/>
  <path d="M2.5 11Q17 18 2.5 25M33.5 11Q19 18 33.5 25" fill="none" stroke="#0a3426" stroke-width="2.6" transform="rotate(-32 18 18)"/></svg>CourtFlair</a>`;
const links = [['/', 'Home'], ['/classics', 'Classics'], ['/game', 'Play a match'], [classic+'/play','Play the Rally'], ['/index','Index'], ['/lab','Lab']];
const here = location.pathname.replace(/\/$/, '') || '/';
function link([path, text]) {
  const active = here === path || (path === '/classics' && here === classic);
  return `<a href="${path}" ${active ? 'aria-current="page"' : ''}>${text}</a>`;
}

document.querySelector('header').innerHTML = `<div class="wrap mast">
  ${logo}
  <nav id="nav" aria-label="Main">
    ${links.slice(0,2).map(link).join('')}
    <details><summary>Play <cf-icon name="down"></cf-icon></summary>
      <div class="dropdown">${links.slice(2,4).map(link).join('')}</div>
    </details>
    ${links.slice(4).map(link).join('')}
  </nav>
  <a class="btn dark" href="/game">Play a match <cf-icon name="launch"></cf-icon></a>
  <button class="burger" aria-expanded="false" aria-label="Toggle menu" aria-controls="nav"><cf-icon name="menu"></cf-icon></button>
</div>`;
const menu = document.querySelector('.burger');
const nav = document.querySelector('#nav');
const play = nav.querySelector('details');
function toggle(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  menu.innerHTML = `<cf-icon name="${open?'close':'menu'}"></cf-icon>`;
  if (!open) play.open = false;
}
menu.onclick = () => toggle(!nav.classList.contains('open'));
for (const event of ['click','focusin']) document.addEventListener(event, e => {
  if (!play.contains(e.target)) play.open = false;
  if (!e.composedPath().includes(nav.parentElement) && nav.classList.contains('open')) toggle(false);
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (play.open) { play.open = false; play.querySelector('summary').focus(); }
  else if (nav.classList.contains('open')) { toggle(false); menu.focus(); }
});
document.querySelector('footer').innerHTML = `<div class="wrap foot">${logo}
  <nav aria-label="Footer">${links.slice(1).map(link).join('')}</nav></div>`;

const feature = document.querySelector('.feature');
if (feature) {
  const cover = hasMedia
    ? '<img src="/media/point.webp" width="1280" height="720" alt="Ball tracking over the Melbourne hard court"><span class="disc"><cf-icon name="play"></cf-icon></span><span class="duration">0:35</span>'
    : court({id:24, player:'Federer',direction:'Short crosscourt angle'});
  feature.innerHTML = `
    <a class="cover" href="${classic}${hasMedia ? '?watch=1' : ''}" aria-label="Explore the Federer vs Nadal breakdown">
      ${cover}
    </a>
    <div>
      <p class="label">${here==='/'?'Featured classic':'Classic 01'}</p>
      <h2>Federer <i>vs</i> Nadal</h2>
      <p class="meta">Australian Open 2017 <span>Final</span> <span>26 shots</span></p>
      <p>A short ball, a sudden change of direction and one last opening down the line. Follow the point shot by shot, or make the calls yourself.</p>
      <div class="actions"><a class="btn dark" href="${classic}">${hasMedia ? 'Watch' : 'Explore'} breakdown <cf-icon name="arrow"></cf-icon></a>
      <a class="textlink" href="${classic}/play"><cf-icon name="target"></cf-icon>Play the Rally</a></div>
    </div>`;
}

export async function copyText(button, text) {
  const original = button.innerHTML;
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = 'Copied!';
    button.disabled = true;
    setTimeout(() => { button.innerHTML = original; button.disabled = false; }, 1600);
  } catch {
    window.prompt('Copy this text', text);
  }
}
