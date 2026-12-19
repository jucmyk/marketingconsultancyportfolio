/* Yuliia's Portfolio: desktop + one browser window with a tab per project.
   Change SITE to your real address once it's on GitHub Pages,
   e.g. "yourname.github.io/portfolio". */
{
const SITE = 'jucmyk.github.io/marketingconsultancyportfolio';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const desktop = $('#desktop'), browser = $('#browser'), docwin = $('#docwin');
const tabsEl = $('#tabs'), viewport = $('#viewport'), urlEl = $('#url');
const ntMenu = $('#ntMenu'), ntList = $('#ntList'), newTab = $('#newTab');
const appName = $('#appName'), appMenus = $('#appMenus');
const pages = $$('.page');
const pageById = id => pages.find(p => p.dataset.id === id);

let open = [];        // ids of open tabs, in order
let active = null;    // id of the tab in front
let hist = [], hpos = -1;
const scrollPos = {}; // remember scroll per tab

/* ---------- photos: show a placeholder box until a real file exists ---------- */
for (const img of $$('img[data-src]:not(.photo img)')) { img.loading = 'lazy'; img.decoding = 'async'; img.src = img.dataset.src; }
for (const img of $$('.photo img')) {
  const fig = img.parentElement;
  fig.dataset.label = fig.classList.contains('big') ? 'Project photo\nImage to be added' : 'Photo or project file\nTo be added';
  fig.classList.add('empty');
  img.addEventListener('load', () => fig.classList.remove('empty'));
  img.addEventListener('error', () => fig.classList.add('empty'));
  img.src = img.dataset.src;
}

/* ---------- menu bar ---------- */
const MENUS = {
  Finder: 'File   Edit   View   Go   Window   Help',
  Chrome: 'File   Edit   View   History   Bookmarks   Profiles   Tab   Window   Help',
  Word: 'File   Edit   View   Insert   Format   Tools   Table   Window   Help'
};
const setApp = name => {
  appName.textContent = name;
  appMenus.textContent = MENUS[name].replace(/ {3}/g, '   ');
};
const clock = $('#clock');
const tick = () => {
  const d = new Date();
  const day = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).replace(',', '');
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  clock.textContent = day + '  ' + time;
};
tick(); setInterval(tick, 15000);

/* ---------- URL hash (so a link can open a project directly) ---------- */
const setHash = h => {
  try { history.replaceState(null, '', h ? '#' + h : location.pathname + location.search); } catch (e) {}
};

/* ---------- state of what's on screen ---------- */
const refresh = () => {
  const bOpen = !browser.hidden, tOpen = !docwin.hidden;
  desktop.classList.toggle('busy', bOpen || tOpen);
  document.body.classList.toggle('inapp', bOpen);
  $('#runD').classList.toggle('on', tOpen);
  document.body.classList.toggle('indoc', tOpen);
  if (tOpen && (!bOpen || +docwin.style.zIndex > +browser.style.zIndex)) { setApp('Word'); setHash('read-before-use'); }
  else if (bOpen) { setApp('Chrome'); setHash(active); }
  else { setApp('Finder'); setHash(''); }
};
let z = 50;
const front = el => { el.style.zIndex = ++z; };

/* ---------- tabs ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const renderTabs = () => {
  tabsEl.innerHTML = open.map(id => {
    const p = pageById(id);
    return `<div class="tab${id === active ? ' on' : ''}" role="tab" tabindex="0" aria-selected="${id === active}" data-id="${id}">
      <span class="badge">${esc(p.dataset.badge)}</span><span class="tname">${esc(p.dataset.tab)}</span>
      <span class="tx" role="button" aria-label="Close tab" data-close="${id}">×</span></div>`;
  }).join('');
  $('#back').disabled = hpos <= 0;
  $('#fwd').disabled = hpos >= hist.length - 1;
};

const show = (id, fromHistory) => {
  if (active && active !== id) scrollPos[active] = viewport.scrollTop;
  active = id;
  for (const p of pages) p.hidden = p.dataset.id !== id;
  urlEl.textContent = SITE + '/' + id;
  viewport.style.scrollBehavior = 'auto';
  viewport.scrollTop = scrollPos[id] || 0;
  viewport.style.scrollBehavior = '';
  if (!fromHistory) { hist = hist.slice(0, hpos + 1); if (hist[hpos] !== id) { hist.push(id); hpos = hist.length - 1; } }
  renderTabs(); updateRail(); refresh();
  const t = $(`.tab[data-id="${id}"]`); t && t.scrollIntoView({ block: 'nearest', inline: 'nearest' });
};

const openProject = id => {
  if (!pageById(id)) return;
  if (!open.includes(id)) open.push(id);
  browser.hidden = false; front(browser);
  hideHint(); $$('.ic').forEach(x => x.classList.remove('sel'));
  show(id);
};

const closeTab = id => {
  const i = open.indexOf(id);
  if (i < 0) return;
  open.splice(i, 1);
  hist = hist.filter(h => h !== id); hpos = Math.min(hpos, hist.length - 1);
  delete scrollPos[id];
  if (!open.length) { active = null; browser.hidden = true; renderTabs(); refresh(); return; }
  if (active === id) show(open[Math.min(i, open.length - 1)], true); else renderTabs();
};

tabsEl.addEventListener('click', e => {
  const c = e.target.closest('[data-close]');
  if (c) { e.stopPropagation(); closeTab(c.dataset.close); return; }
  const t = e.target.closest('.tab'); if (t) show(t.dataset.id);
});
tabsEl.addEventListener('auxclick', e => { const t = e.target.closest('.tab'); if (t && e.button === 1) closeTab(t.dataset.id); });
tabsEl.addEventListener('keydown', e => {
  const t = e.target.closest('.tab'); if (!t) return;
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(t.dataset.id); }
});

/* ---------- "+" menu: open another project in a new tab ---------- */
const closeMenu = () => { ntMenu.hidden = true; newTab.setAttribute('aria-expanded', 'false'); };
const openMenu = () => {
  const rest = pages.filter(p => !open.includes(p.dataset.id));
  ntList.innerHTML = rest.length
    ? rest.map(p => `<button class="nti" data-id="${p.dataset.id}"><img src="${esc(p.dataset.folder)}" alt=""><span>${esc(p.dataset.label)}</span><i>↗</i></button>`).join('')
    : '<p class="ntnone">All projects are already open.</p>';
  const bar = newTab.parentElement.getBoundingClientRect(), b = newTab.getBoundingClientRect();
  ntMenu.style.setProperty('--ntx', Math.max(8, Math.min(b.left - bar.left - 10, bar.width - 290)) + 'px');
  ntMenu.hidden = false; newTab.setAttribute('aria-expanded', 'true');
};
newTab.addEventListener('click', e => { e.stopPropagation(); ntMenu.hidden ? openMenu() : closeMenu(); });
$('#ntClose').addEventListener('click', closeMenu);
ntList.addEventListener('click', e => { const b = e.target.closest('.nti'); if (b) { closeMenu(); openProject(b.dataset.id); } });
document.addEventListener('click', e => { if (!ntMenu.hidden && !e.target.closest('#ntMenu')) closeMenu(); });

/* ---------- toolbar ---------- */
$('#back').addEventListener('click', () => { if (hpos > 0) { hpos--; show(hist[hpos], true); } });
$('#fwd').addEventListener('click', () => { if (hpos < hist.length - 1) { hpos++; show(hist[hpos], true); } });
$('#reload').addEventListener('click', () => { viewport.scrollTop = 0; });

/* ---------- window buttons ---------- */
const toDesktop = () => { browser.hidden = true; docwin.hidden = true; closeMenu(); refresh(); };
$('#bClose').addEventListener('click', () => { open = []; active = null; hist = []; hpos = -1; browser.hidden = true; closeMenu(); renderTabs(); refresh(); });
$('#bMin').addEventListener('click', () => { browser.hidden = true; closeMenu(); refresh(); });
$('#bMax').addEventListener('click', () => { browser.classList.toggle('max'); updateRail(); });
for (const a of $$('.todesk')) a.addEventListener('click', e => { e.preventDefault(); toDesktop(); });
browser.addEventListener('pointerdown', () => { if (+browser.style.zIndex < z) { front(browser); refresh(); } });

$('#dMax').addEventListener('click', () => docwin.classList.toggle('max'));
const wc = $('#wc'); wc.textContent = $('#sheet').textContent.trim().split(/\s+/).length + ' words';
const mailBtn = $('#dkMail'); mailBtn.classList.add('nudge');
const openAbout = () => { mailBtn.classList.remove('nudge'); docwin.hidden = false; front(docwin); hideHint(); refresh(); };
$('#dClose').addEventListener('click', () => { docwin.hidden = true; refresh(); });
$('#dMin').addEventListener('click', () => { docwin.hidden = true; refresh(); });
docwin.addEventListener('pointerdown', () => { if (+docwin.style.zIndex < z) { front(docwin); refresh(); } });

/* ---------- desktop icons: click selects, double-click opens (tap opens on touch) ---------- */
const coarse = matchMedia('(pointer:coarse)');
const go = id => id === 'read-before-use' ? openAbout() : openProject(id);
document.addEventListener('click', e => { const a = e.target.closest('[data-go]'); if (!a) return; e.preventDefault(); go(a.dataset.go); });
for (const ic of $$('.ic')) {
  ic.addEventListener('click', e => {
    $$('.ic').forEach(x => x.classList.toggle('sel', x === ic));
    if (coarse.matches || e.detail >= 2 || e.detail === 0) go(ic.dataset.open);
  });
}
desktop.addEventListener('pointerdown', e => { if (!e.target.closest('.ic')) $$('.ic').forEach(x => x.classList.remove('sel')); });
const hint = $('#hint');
if (coarse.matches) hint.textContent = 'Tap a folder to open it';
const hideHint = () => hint.classList.add('gone');

/* ---------- dock ---------- */
const bump = el => { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); };
$('#dkDesk').addEventListener('click', toDesktop);
// cursor: show desktop and make the project folders jump, as a playful hint
$('#dkBrowser').addEventListener('click', () => {
  browser.hidden = true; docwin.hidden = true; closeMenu(); refresh();
  const icons = $$('.ic').filter(x => x.dataset.open !== 'read-before-use');
  icons.forEach((ic, i) => { ic.classList.remove('look'); void ic.offsetWidth; ic.style.setProperty('--d', (i * 0.18) + 's'); ic.classList.add('look'); });
  setTimeout(() => icons.forEach(ic => ic.classList.remove('look')), 2600);
});
$('#dkMail').addEventListener('click', openAbout);
$('#dkTrash').addEventListener('click', e => bump(e.currentTarget));



/* ---------- Instagram-style carousels ---------- */
for (const car of $$('.carousel')) {
  const track = $('.track', car), slides = $$('figure', track), count = $('.ccount', car);
  const prev = $('.cprev', car), next = $('.cnext', car);
  const step = () => slides[1] ? slides[1].offsetLeft - slides[0].offsetLeft : track.clientWidth;
  const sync = () => {
    const s = step(), first = Math.round(track.scrollLeft / s);
    const shown = Math.max(1, Math.round(track.clientWidth / s));
    const last = Math.min(slides.length, first + shown);
    count.textContent = (shown > 1 ? (first + 1) + '–' + last : last) + ' / ' + slides.length;
    prev.disabled = track.scrollLeft < 4;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
  };
  prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
  next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
  track.addEventListener('scroll', sync, { passive: true });
  track.addEventListener('keydown', e => { if (e.key === 'ArrowRight') next.click(); if (e.key === 'ArrowLeft') prev.click(); });
  track.tabIndex = 0;
  const carObserver = new ResizeObserver(sync); carObserver.observe(track);
}

/* ---------- phone mockups: swipe one slide at a time ---------- */
for (const ph of $$('.igp')) {
  const track = $('.slides', ph), n = $$('figure', track).length, num = $('.n', ph);
  const dots = $$('.dots i', ph), prev = $('.arr.p', ph), next = $('.arr.nx', ph);
  const sync = () => {
    const i = Math.round(track.scrollLeft / (track.clientWidth || 1));
    num.textContent = (i + 1) + '/' + n;
    dots.forEach((d, k) => d.classList.toggle('on', k === i));
    prev.disabled = i <= 0; next.disabled = i >= n - 1;
  };
  prev.addEventListener('click', () => track.scrollBy({ left: -track.clientWidth }));
  next.addEventListener('click', () => track.scrollBy({ left: track.clientWidth }));
  track.addEventListener('scroll', sync, { passive: true });
  track.tabIndex = 0;
  track.setAttribute('aria-label', ph.getAttribute('aria-label') + '. Use the arrow keys to move between slides');
  track.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); } if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); } });
  sync();
}

/* ---------- Desktop button shrinks to an arrow once you scroll ---------- */
{ const db = $('.deskbtn'); viewport.addEventListener('scroll', () => db.classList.toggle('mini', viewport.scrollTop > 240), { passive: true }); }

/* ---------- full-size viewer for artefacts ---------- */
const lb = $('#lb'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
let lbSet = [], lbI = 0;
const lbShow = () => {
  const img = lbSet[lbI];
  lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt;
  const cap = img.closest('figure')?.querySelector('figcaption')?.textContent || img.alt || '';
  lbCap.textContent = cap + (lbSet.length > 1 ? '  ·  ' + (lbI + 1) + ' / ' + lbSet.length : '');
  $('#lbPrev').hidden = $('#lbNext').hidden = lbSet.length < 2;
};
let lbOpener = null;
const lbOpen = img => {
  if (!img || img.closest('.photo.empty')) return;
  const page = img.closest('.page');
  lbOpener = document.activeElement;
  lbSet = $$('.zoomable:not(.empty) img', page); lbI = Math.max(0, lbSet.indexOf(img));
  lbShow(); lb.hidden = false; $('#lbClose').focus();
};
viewport.addEventListener('click', e => lbOpen(e.target.closest('.zoomable img')));
/* keyboard: images open with Enter or Space; inside a phone, Enter opens the slide on screen */
for (const img of $$('.zoomable img')) {
  if (img.closest('.igp')) continue;
  img.tabIndex = 0; img.setAttribute('role', 'button');
}
viewport.addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  let img = e.target.matches && e.target.matches('.zoomable img') ? e.target : null;
  if (!img && e.target.classList && e.target.classList.contains('slides')) {
    const i = Math.round(e.target.scrollLeft / (e.target.clientWidth || 1));
    img = $$('img', e.target)[i];
  }
  if (img) { e.preventDefault(); lbOpen(img); }
});
const lbClose = () => { lb.hidden = true; lbImg.removeAttribute('src'); if (lbOpener && lbOpener.focus) lbOpener.focus(); };
$('#lbClose').addEventListener('click', lbClose);
lb.addEventListener('click', e => { if (e.target === lb || e.target.tagName === 'FIGURE') lbClose(); });
$('#lbPrev').addEventListener('click', () => { lbI = (lbI - 1 + lbSet.length) % lbSet.length; lbShow(); });
$('#lbNext').addEventListener('click', () => { lbI = (lbI + 1) % lbSet.length; lbShow(); });
document.addEventListener('keydown', e => {
  if (lb.hidden) return;
  if (e.key === 'Escape') { e.stopImmediatePropagation(); lbClose(); }
  else if (e.key === 'ArrowLeft') $('#lbPrev').click();
  else if (e.key === 'ArrowRight') $('#lbNext').click();
}, true);

/* ---------- Esc closes the front-most thing ---------- */
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!ntMenu.hidden) return closeMenu();
  if (!docwin.hidden && (browser.hidden || +docwin.style.zIndex > +browser.style.zIndex)) { docwin.hidden = true; return refresh(); }
  if (!browser.hidden) { browser.hidden = true; refresh(); }
});

/* ---------- always-visible scrollbar, so the page reads as scrollable ---------- */
const rail = $('#rail'), thumb = $('#thumb');
function updateRail() {
  const H = viewport.clientHeight, S = viewport.scrollHeight, R = rail.clientHeight;
  if (!H || S <= H + 2) { rail.style.visibility = 'hidden'; return; }
  rail.style.visibility = '';
  const th = Math.max(36, R * H / S);
  thumb.style.height = th + 'px';
  thumb.style.top = ((R - th) * viewport.scrollTop / (S - H)) + 'px';
}
viewport.addEventListener('scroll', updateRail, { passive: true });
const railObserver = new ResizeObserver(updateRail);
railObserver.observe(viewport);
for (const p of pages) railObserver.observe(p);
thumb.addEventListener('pointerdown', e => {
  e.preventDefault(); thumb.setPointerCapture(e.pointerId); thumb.classList.add('drag');
  const y0 = e.clientY, s0 = viewport.scrollTop;
  const H = viewport.clientHeight, S = viewport.scrollHeight, R = rail.clientHeight, th = thumb.offsetHeight;
  viewport.style.scrollBehavior = 'auto';
  const mv = ev => { viewport.scrollTop = s0 + (ev.clientY - y0) * (S - H) / Math.max(1, R - th); };
  const up = () => { thumb.classList.remove('drag'); viewport.style.scrollBehavior = ''; thumb.removeEventListener('pointermove', mv); thumb.removeEventListener('pointerup', up); };
  thumb.addEventListener('pointermove', mv); thumb.addEventListener('pointerup', up);
});
rail.addEventListener('pointerdown', e => {
  if (e.target === thumb) return;
  const r = rail.getBoundingClientRect();
  viewport.scrollTop = (e.clientY - r.top) / r.height * (viewport.scrollHeight - viewport.clientHeight);
});

/* ---------- start: open whatever the link points to ---------- */
const route = () => {
  const h = location.hash.slice(1);
  if (h === 'read-before-use' || h === 'about') openAbout();
  else if (pageById(h)) openProject(h);
};
addEventListener('hashchange', route);
setApp('Finder');
renderTabs();
route();
}
