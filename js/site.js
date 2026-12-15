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
if (footer) {
footer.classList.add('site-footer');
const groups = [['Play', [links[0], links[1]]], ['Learn', [links[2], links[3]]], ['Review', [links[4], ['/lab/courtflair-review/SKILL.md','Download the skill']]]];
footer.innerHTML = `<div class="wrap foot">
  <div class="foot-about">${logo}<p>Shot-by-shot tennis analysis: for pro rallies here, and for your own clips through your AI agent.</p></div>
  <nav aria-label="Footer">${groups.map(([title, items]) => `<div><b>${title}</b>${items.map(l => l[0].endsWith('.md') ? `<a href="${l[0]}" download="SKILL.md">${l[1]}</a>` : link(l)).join('')}</div>`).join('')}</nav>
  <p class="foot-note">Shot ratings are estimates based on the available footage.</p></div>`;
}

// The score when the rally started: fifth set, Federer up 4-3, Nadal serving at deuce.
export const scoreboard = `<table class="board" aria-label="Score when the rally started">
  <thead><tr><th scope="col">Fifth set, deuce</th><th scope="col">1</th><th scope="col">2</th><th scope="col">3</th><th scope="col">4</th><th scope="col">5</th><th scope="col"><span class="sr">Game</span></th></tr></thead>
  <tbody><tr><th scope="row">Federer</th><td><b>6</b></td><td>3</td><td><b>6</b></td><td>3</td><td class="live">4</td><td class="pts">40</td></tr>
  <tr><th scope="row">Nadal <i title="Serving" aria-label="serving"></i></th><td>4</td><td><b>6</b></td><td>1</td><td><b>6</b></td><td class="live">3</td><td class="pts">40</td></tr></tbody>
</table>`;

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
      <p class="label">${here==='/'?'Featured rally':'Full replay'}</p>
      <h2>Federer <i>vs</i> Nadal</h2>
      <p class="meta">Australian Open 2017 <span>Final</span> <span>26 shots</span></p>
      <p>Federer pulls Nadal wide on shot 24. Two shots later, he has room to hit the winner down the line.</p>
      ${scoreboard}
      <div class="actions"><a class="btn dark" href="${classic}">${hasMedia ? 'Watch' : 'View'} breakdown <cf-icon name="arrow"></cf-icon></a>
      <a class="textlink" href="${classic}/play"><cf-icon name="target"></cf-icon>Rally IQ</a></div>
    </div>`;
}

// Replace each browser select with a listbox drawn in the site's style. The select stays in the
// page, hidden, so labels, values and change events keep working for the code that reads it.
function dropdown(select) {
  const wrap = document.createElement('div');
  wrap.className = 'cf-select';
  select.before(wrap);
  const label = document.querySelector(`label[for="${select.id}"]`);
  if (label && !label.id) label.id = select.id + '-label';
  const button = document.createElement('button');
  button.type = 'button';
  button.id = select.id + '-button';
  button.setAttribute('role', 'combobox');
  button.setAttribute('aria-haspopup', 'listbox');
  button.setAttribute('aria-controls', select.id + '-list');
  if (label) button.setAttribute('aria-labelledby', `${label.id} ${button.id}`);
  const list = document.createElement('ul');
  list.id = select.id + '-list';
  list.setAttribute('role', 'listbox');
  list.hidden = true;
  wrap.append(button, list, select);
  select.tabIndex = -1;
  select.setAttribute('aria-hidden', 'true');
  let active = 0;

  function sync() {
    const chosen = select.options[select.selectedIndex];
    button.innerHTML = `<span>${chosen ? chosen.text : ''}</span><cf-icon name="down"></cf-icon>`;
    button.disabled = select.disabled;
    list.innerHTML = [...select.options].map((o, i) =>
      `<li role="option" id="${select.id}-option-${i}" aria-selected="${i === select.selectedIndex}"><span>${o.text}</span>${i === select.selectedIndex ? '<cf-icon name="check"></cf-icon>' : ''}</li>`).join('');
    mark(active);
  }
  function mark(i) {
    active = Math.max(0, Math.min(select.options.length - 1, i));
    [...list.children].forEach((li, n) => li.classList.toggle('active', n === active));
    if (!list.hidden) {
      button.setAttribute('aria-activedescendant', `${select.id}-option-${active}`);
      list.children[active]?.scrollIntoView({block: 'nearest'});
    } else button.removeAttribute('aria-activedescendant');
  }
  function open(show) {
    list.hidden = !show;
    button.setAttribute('aria-expanded', show);
    mark(show ? select.selectedIndex : active);
  }
  function choose(i) {
    const changed = i !== select.selectedIndex;
    select.selectedIndex = i;
    open(false);
    if (changed) for (const type of ['input', 'change']) select.dispatchEvent(new Event(type, {bubbles: true}));
  }
  // Code elsewhere sets these directly, so keep the drawn control in step with them.
  for (const prop of ['value', 'selectedIndex', 'disabled']) {
    const native = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, prop)
      || Object.getOwnPropertyDescriptor(HTMLElement.prototype, prop);
    Object.defineProperty(select, prop, {
      get() { return native.get.call(select); },
      set(v) { native.set.call(select, v); sync(); }
    });
  }
  new MutationObserver(sync).observe(select, {childList: true});
  button.onclick = () => open(list.hidden);
  label?.addEventListener('click', e => { e.preventDefault(); button.focus(); });
  list.onclick = e => { const li = e.target.closest('li'); if (li) { choose([...list.children].indexOf(li)); button.focus(); } };
  list.onmousemove = e => { const li = e.target.closest('li'); if (li) mark([...list.children].indexOf(li)); };
  button.onkeydown = e => {
    const closed = list.hidden;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); closed ? open(true) : mark(active + (e.key === 'ArrowDown' ? 1 : -1)); }
    else if (e.key === 'Home' && !closed) { e.preventDefault(); mark(0); }
    else if (e.key === 'End' && !closed) { e.preventDefault(); mark(select.options.length - 1); }
    else if ((e.key === 'Enter' || e.key === ' ') && !closed) { e.preventDefault(); choose(active); }
    else if (e.key === 'Escape' && !closed) { e.stopPropagation(); open(false); }
    else if (e.key === 'Tab' && !closed) open(false);
  };
  document.addEventListener('pointerdown', e => { if (!list.hidden && !wrap.contains(e.target)) open(false); });
  button.setAttribute('aria-expanded', 'false');
  sync();
}
document.querySelectorAll('select').forEach(dropdown);

export async function copyText(button, text, done) {
  // Keep the live shot number if playback advances during the confirmation.
  const original = [...button.childNodes];
  try {
    await navigator.clipboard.writeText(text);
    button.innerHTML = '<cf-icon name="check"></cf-icon>Copied';
    button.disabled = true;
    done?.();
    setTimeout(() => { button.replaceChildren(...original); button.disabled = false; }, 1600);
  } catch {
    window.prompt('Copy this text', text);
  }
}
