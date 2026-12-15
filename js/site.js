import './icons.js';
import {court, hasMedia} from './court.js';
if (hasMedia) document.documentElement.classList.add('local-media');

const classic = '/classics/federer-nadal-ao-2017';
const logo = `<a class="logo" href="/" aria-label="CourtFlair home">
  <svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="17" fill="#d9f24b"/>
  <path d="M2.5 11Q17 18 2.5 25M33.5 11Q19 18 33.5 25" fill="none" stroke="#0a3426" stroke-width="2.6" transform="rotate(-32 18 18)"/></svg>CourtFlair</a>`;
const links = [[classic+'/play','Rally IQ','target'], ['/game','Tennis DNA','dna'], ['/classics','Classics','classics'], ['/index','Shot ratings','chart'], ['/lab','Video review','video']];
const here = location.pathname.replace(/\/$/, '') || '/';
function link([path, text, icon], withIcon) {
  const active = here === path || (path === '/classics' && here === classic);
  return `<a href="${path}" ${active ? 'aria-current="page"' : ''}>${withIcon ? `<cf-icon name="${icon}"></cf-icon>` : ''}${text}</a>`;
}

const header = document.querySelector('header');
header.classList.add('site-header');
header.innerHTML = `<div class="wrap mast">
  ${logo}
  <nav id="nav" aria-label="Main">
    ${links.slice(0,-1).map(l => link(l, true)).join('')}
  </nav>
  <a class="mast-cta" href="/lab"${here === '/lab' ? ' aria-current="page"' : ''}><cf-icon name="video"></cf-icon>Video review</a>
  <button class="burger" aria-expanded="false" aria-label="Open menu" aria-controls="nav"><cf-icon name="menu"></cf-icon></button>
</div>`;
const menu = document.querySelector('.burger');
const nav = document.querySelector('#nav');

function toggle(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  menu.innerHTML = `<cf-icon name="${open?'close':'menu'}"></cf-icon>`;
}
menu.onclick = () => toggle(!nav.classList.contains('open'));
for (const event of ['click','focusin']) document.addEventListener(event, e => {

  if (!e.composedPath().includes(nav.parentElement) && nav.classList.contains('open')) toggle(false);
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (nav.classList.contains('open')) { toggle(false); menu.focus(); }
});
const footer = document.querySelector('footer');
footer.classList.add('site-footer');
footer.innerHTML = `<div class="wrap foot">${logo}
  <nav aria-label="Footer">${links.map(l => link(l)).join('')}</nav></div>`;

const feature = document.querySelector('.feature');
if (feature) {
  const cover = hasMedia
    ? '<img src="/media/point.webp" width="1280" height="720" alt="Ball tracking over the Melbourne hard court"><span class="disc"><cf-icon name="play"></cf-icon></span><span class="duration">0:35</span>'
    : court({id:24, player:'Federer',direction:'Short crosscourt angle'});
  feature.innerHTML = `
    <a class="cover" href="${classic}${hasMedia ? '?watch=1' : ''}" aria-label="Federer vs Nadal shot chart">
      ${cover}
    </a>
    <div>
      <p class="label">${here==='/'?'Featured rally':'Melbourne, January 2017'}</p>
      <h2>Federer <i>vs</i> Nadal</h2>
      <p class="meta">Australian Open 2017 <span>Final</span> <span>26 shots</span></p>
      <p>Federer pulls Nadal wide two shots before the winner. Step through all 26 shots to see how the line opened.</p>
      <div class="actions"><a class="btn dark" href="${classic}">${hasMedia ? 'Watch' : 'View'} breakdown <cf-icon name="arrow"></cf-icon></a>
      <a class="textlink" href="${classic}/play"><cf-icon name="target"></cf-icon>Rally IQ</a></div>
    </div>`;
}

export async function copyText(button, text, done) {
  const original = button.innerHTML;
  try {
    await navigator.clipboard.writeText(text);
    button.innerHTML = '<cf-icon name="check"></cf-icon>Copied';
    button.disabled = true;
    done?.();
    setTimeout(() => { button.innerHTML = original; button.disabled = false; }, 1600);
  } catch {
    window.prompt('Copy this text', text);
  }
}
