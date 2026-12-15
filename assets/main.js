import { COPY, STYLES, ITEMS, BASE_PRICE } from './content.js';
import { createRoom } from './room.js';

const html = document.documentElement;
const LANG = html.dataset.lang === 'en' ? 'en' : 'ar';
const T = COPY[LANG];

html.setAttribute('dir', T.dir);
html.setAttribute('lang', LANG);
document.title = T.title;
const metaDesc = document.querySelector('meta[name="description"]');
if (metaDesc) metaDesc.setAttribute('content', T.desc);

const money = (n) => '$' + n.toLocaleString('en-US');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

/* ---------------- i18n ---------------- */
const flat = (obj, prefix = '') => Object.entries(obj).reduce((acc, [k, v]) => {
  const key = prefix ? `${prefix}.${k}` : k;
  if (v && typeof v === 'object' && !Array.isArray(v)) Object.assign(acc, flat(v, key));
  else acc[key] = v;
  return acc;
}, {});

const DICT = flat({
  nav: T.nav,
  hero: T.hero,
  cfg: T.cfg,
  st: T.st,
  why: { title: T.why.title },
  faq: { title: T.faq.title },
  book: T.book,
  footer: { tagline: T.footer.tagline, rights: T.footer.rights, demo: T.footer.demo }
});
T.chapters.forEach((c, i) => {
  DICT[`ch.${i}.title`] = c.title;
  DICT[`ch.${i}.desc`] = c.desc || '';
});

function applyI18n() {
  $$('[data-i18n]').forEach((el) => {
    const v = DICT[el.dataset.i18n];
    if (typeof v === 'string') el.textContent = v;
  });
  $$('[data-i18n-html]').forEach((el) => {
    const v = DICT[el.dataset.i18nHtml];
    if (typeof v === 'string') el.innerHTML = v;
  });
  const langLink = $('#langLink');
  if (langLink) {
    langLink.textContent = T.nav.lang;
    langLink.href = LANG === 'ar' ? 'en.html' : 'index.html';
  }
}

/* ---------------- icons ---------------- */
const ICONS = {
  screens: '<rect x="2" y="4" width="6" height="16" rx="1.5"/><rect x="9" y="3" width="6" height="18" rx="1.5"/><rect x="16" y="4" width="6" height="16" rx="1.5"/>',
  sound: '<rect x="6" y="2" width="12" height="20" rx="3"/><circle cx="12" cy="9" r="2"/><circle cx="12" cy="16" r="3.2"/>',
  desk: '<rect x="2" y="7" width="20" height="10" rx="2"/><path d="M6 7v10M10 7v10M14 7v10M18 7v10"/>',
  tower: '<rect x="7" y="2" width="10" height="20" rx="2"/><circle cx="12" cy="7" r="1.6"/><path d="M10 13h4M10 17h4"/>',
  chair: '<path d="M8 3h8v9H8z"/><path d="M6 12h12l-2 5H8z"/><path d="M12 17v4"/>',
  light: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"/>'
};
const icon = (k) => `<svg class="opt-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${ICONS[k] || ''}</svg>`;

/* ---------------- state ---------------- */
const state = {
  items: { screens: true, sound: true, desk: true, tower: true, chair: true, light: true },
  style: 'capsule'
};
const styleById = (id) => STYLES.find((s) => s.id === id) || STYLES[0];
const total = () => BASE_PRICE + ITEMS.reduce((n, it) => n + (state.items[it.id] ? it.price : 0), 0);

/* ---------------- build dynamic UI ---------------- */
function buildOptions() {
  const wrap = $('#opts');
  wrap.innerHTML = '';
  ITEMS.forEach((it) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'opt' + (state.items[it.id] ? ' is-on' : '');
    b.dataset.id = it.id;
    b.setAttribute('role', 'switch');
    b.setAttribute('aria-checked', String(state.items[it.id]));
    b.innerHTML = `
      <div class="opt-top">${icon(it.icon)}<span class="switch"></span></div>
      <span class="opt-name">${it[LANG].name}</span>
      <span class="opt-price">${money(it.price)}</span>`;
    b.addEventListener('click', () => {
      state.items[it.id] = !state.items[it.id];
      b.classList.toggle('is-on', state.items[it.id]);
      b.setAttribute('aria-checked', String(state.items[it.id]));
      syncRoomItems();
      syncTotals();
    });
    wrap.appendChild(b);
  });
}

function buildStyles() {
  const wrap = $('#styleList');
  wrap.innerHTML = '';
  STYLES.forEach((s) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'style-card' + (state.style === s.id ? ' is-on' : '');
    b.dataset.id = s.id;
    b.innerHTML = `<span class="swatch" style="background:${s.swatch}"></span>
      <span><span class="style-name">${s.name}</span><span class="style-fin">${s[LANG].finish}</span></span>`;
    b.addEventListener('click', () => selectStyle(s.id));
    wrap.appendChild(b);
  });
}

function buildStats() {
  $('#statsRow').innerHTML = T.stats.map((s) => `<div class="stat"><k>${s.k}</k><span>${s.v}</span></div>`).join('');
}

function buildWhy() {
  $('#whyGrid').innerHTML = T.why.items.map((w) => `<div class="why-card"><i></i><b>${w.t}</b><p>${w.d}</p></div>`).join('');
}

function buildFaq() {
  const wrap = $('#faqList');
  wrap.innerHTML = '';
  T.faq.items.forEach((f, i) => {
    const item = document.createElement('div');
    item.className = 'faq-item';
    item.innerHTML = `<button class="faq-q" type="button"><span>${f.q}</span><i></i></button><div class="faq-a"><p>${f.a}</p></div>`;
    const btn = $('.faq-q', item);
    const panel = $('.faq-a', item);
    btn.addEventListener('click', () => {
      const open = item.classList.contains('is-open');
      $$('.faq-item').forEach((el) => { el.classList.remove('is-open'); $('.faq-a', el).style.height = '0px'; });
      if (!open) {
        item.classList.add('is-open');
        panel.style.height = panel.scrollHeight + 'px';
      }
    });
    wrap.appendChild(item);
  });
}

function buildSteps() {
  $('#steps').innerHTML = T.book.steps.map((s) => `<li><span class="s-n">${s.n}</span><span><b>${s.t}</b><span>${s.d}</span></span></li>`).join('');
}

function buildFoot() {
  const cols = T.footer.cols.map((c) => `<div class="foot-col"><h4>${c.t}</h4>${c.l.map((x) => `<a href="#top">${x}</a>`).join('')}</div>`);
  cols.push(`<div class="foot-col"><h4>${LANG === 'ar' ? 'كلمنا' : 'Talk to us'}</h4><a href="mailto:hello@kapsel.studio">${T.footer.contact}</a></div>`);
  $('#footCols').innerHTML = cols.join('');
}

function buildSelects() {
  const room = $('#fRoom');
  room.innerHTML = T.book.roomOpts.map((o, i) => `<option value="${o}"${i === 1 ? ' selected' : ''}>${o}</option>`).join('');
  const st = $('#fStyle');
  st.innerHTML = STYLES.map((s) => `<option value="${s.id}">${s.name} — ${s[LANG].finish}</option>`).join('');
  st.addEventListener('change', () => selectStyle(st.value));
}

/* ---------------- totals / summary ---------------- */
let shownTotal = 0;
function syncTotals(animate = true) {
  const t = total();
  const el = $('#total');
  const sum = $('#summaryTotal');
  if (animate) {
    const from = shownTotal || t;
    const start = performance.now();
    const dur = 480;
    const step = (now) => {
      const k = Math.min(1, (now - start) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      const v = Math.round(from + (t - from) * e);
      el.textContent = money(v);
      sum.textContent = money(v);
      if (k < 1) requestAnimationFrame(step);
      else shownTotal = t;
    };
    requestAnimationFrame(step);
  } else {
    el.textContent = money(t);
    sum.textContent = money(t);
    shownTotal = t;
  }
  const names = ITEMS.filter((it) => state.items[it.id]).map((it) => it[LANG].name);
  $('#summaryBuild').textContent = names.length === ITEMS.length
    ? T.book.full
    : (names.length ? names.join(' · ') : T.cfg.base);
}

/* ---------------- room ---------------- */
let room = null;
function syncRoomItems() {
  if (!room) return;
  const map = {};
  Object.entries(state.items).forEach(([k, v]) => { map[k] = v; });
  room.setItems(map);
}

function selectStyle(id) {
  state.style = id;
  const s = styleById(id);
  html.style.setProperty('--accent', s.accent);
  $$('.style-card').forEach((c) => c.classList.toggle('is-on', c.dataset.id === id));
  const head = $('#styleHeadline em');
  if (head) head.textContent = s.name + '.';
  const sel = $('#fStyle');
  if (sel) sel.value = id;
  if (room) room.setStyle(s);
}

/* ---------------- chapters ---------------- */
const CHAPTER_ITEMS = [
  {},
  { screens: true, tower: true },
  { screens: true, tower: true, sound: true },
  { screens: true, tower: true, sound: true, desk: true, chair: true },
  { screens: true, tower: true, sound: true, desk: true, chair: true, light: true }
];
const CHAPTER_POSE = ['ch0', 'ch1', 'ch2', 'ch3', 'ch4'];
let mode = 'story';
let chapter = -1;

function chapterData(i) {
  const c = T.chapters[i];
  return {
    num: c.n,
    label: c.label,
    titleLines: c.title.split('<br>').map((s) => s.replace(/<[^>]+>/g, '')),
    bullets: c.bullets || []
  };
}

function setChapter(i) {
  if (i === chapter) return;
  chapter = i;
  if (!room) return;
  if (mode === 'story') {
    room.setItems(CHAPTER_ITEMS[i] || {});
    room.setPose(CHAPTER_POSE[i] || 'hero');
    room.setChapterContent(chapterData(i), LANG);
    room.setTextVisible(i > 0);
  }
}

/* ---------------- loader ---------------- */
function hideLoader() {
  const el = $('#loader');
  if (!el || el.classList.contains('is-done')) return;
  el.classList.add('is-done');
  setTimeout(() => { el.style.display = 'none'; }, 900);
}
function loaderProgress(p) {
  const bar = $('#loaderBar');
  const pct = $('#loaderPct');
  if (bar) bar.style.width = Math.round(p * 100) + '%';
  if (pct) pct.textContent = String(Math.round(p * 100)).padStart(2, '0');
}

/* ---------------- boot ---------------- */
function boot() {
  applyI18n();
  buildOptions();
  buildStyles();
  buildStats();
  buildWhy();
  buildFaq();
  buildSteps();
  buildFoot();
  buildSelects();
  selectStyle(state.style);
  syncTotals(false);

  let p = 0;
  const tick = setInterval(() => { p = Math.min(0.9, p + 0.08); loaderProgress(p); }, 90);

  try {
    room = createRoom({
      canvas: $('#scene'),
      art: { city: 'assets/art/city.jpg', mecha: 'assets/art/mecha.jpg', corridor: 'assets/art/corridor.jpg' }
    });
    room.setStyle(styleById(state.style));
    room.start();
  } catch (err) {
    console.warn('WebGL unavailable', err);
    $('#stage').style.background = 'radial-gradient(60% 50% at 50% 60%,#123 0%,#05060a 70%)';
  }

  const ready = () => {
    clearInterval(tick);
    loaderProgress(1);
    setTimeout(hideLoader, 260);
    if (room) {
      room.setItems(CHAPTER_ITEMS[0]);
      room.setPose('hero');
      room.setTextVisible(false);
    }
  };
  const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise((r) => setTimeout(r, 2200))]).then(ready);
  setTimeout(hideLoader, 5000);

  initScroll();
  initPointer();
  initForm();
  initAnchors();
}

/* ---------------- scroll ---------------- */
function initScroll() {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lenis = null;
  if (window.Lenis && !reduced) {
    lenis = new Lenis({ duration: 1.05, smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.4 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;
  }

  // hero intro
  const heroBits = [$('.hero .eyebrow'), $('.hero-title'), $('.hero-sub'), $('.hero-actions')];
  if (!reduced) {
    gsap.from(heroBits.filter(Boolean), {
      y: 26, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: 0.09, delay: 0.35
    });
  }

  // chapters
  $$('.chapter').forEach((el) => {
    const i = Number(el.dataset.ch);
    ScrollTrigger.create({
      trigger: el,
      start: 'top 60%',
      end: 'bottom 40%',
      onEnter: () => { mode = 'story'; setChapter(i); el.classList.add('is-in'); },
      onEnterBack: () => { mode = 'story'; setChapter(i); el.classList.add('is-in'); },
      onLeave: () => el.classList.remove('is-in'),
      onLeaveBack: () => el.classList.remove('is-in')
    });
  });

  // configure
  ScrollTrigger.create({
    trigger: '#configure',
    start: 'top 70%',
    end: 'bottom 30%',
    onEnter: () => { mode = 'config'; if (room) { room.setPose('config'); room.setTextVisible(false); syncRoomItems(); } },
    onEnterBack: () => { mode = 'config'; if (room) { room.setPose('config'); room.setTextVisible(false); syncRoomItems(); } },
    onLeaveBack: () => { mode = 'story'; }
  });

  // styles
  ScrollTrigger.create({
    trigger: '#styles',
    start: 'top 70%',
    end: 'bottom 30%',
    onEnter: () => { mode = 'config'; if (room) { room.setPose('styles'); room.setTextVisible(false); syncRoomItems(); } },
    onEnterBack: () => { mode = 'config'; if (room) { room.setPose('styles'); room.setTextVisible(false); syncRoomItems(); } }
  });

  // nav state
  $$('.nav-links a').forEach((a) => {
    const id = a.getAttribute('href');
    const target = id && id.length > 1 ? $(id) : null;
    if (!target) return;
    ScrollTrigger.create({
      trigger: target,
      start: 'top 55%',
      end: 'bottom 45%',
      onToggle: (self) => a.classList.toggle('is-active', self.isActive)
    });
  });

  // fade document sections in
  if (!reduced) {
    $$('.stat, .why-card, .faq-item, .book-card').forEach((el) => {
      gsap.from(el, {
        y: 24, opacity: 0, duration: 0.8, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });
  }

  ScrollTrigger.refresh();
}

function initAnchors() {
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const el = $(id);
      if (!el) return;
      e.preventDefault();
      if (window.__lenis) window.__lenis.scrollTo(el, { offset: -10, duration: 1.2 });
      else el.scrollIntoView({ behavior: 'smooth' });
    });
  });
}

/* ---------------- pointer ---------------- */
function initPointer() {
  const move = (x, y) => {
    if (!room) return;
    room.pointer.tx = (x / window.innerWidth) * 2 - 1;
    room.pointer.ty = (y / window.innerHeight) * 2 - 1;
  };
  window.addEventListener('pointermove', (e) => move(e.clientX, e.clientY), { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (e.touches[0]) move(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
}

/* ---------------- form ---------------- */
function initForm() {
  const form = $('#bookForm');
  const ok = $('#bookOk');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#fName');
    const email = $('#fEmail');
    let bad = false;
    [name, email].forEach((f) => {
      const valid = f.value.trim() && (f.type !== 'email' || /.+@.+\..+/.test(f.value));
      f.style.borderColor = valid ? '' : '#ff6b6b';
      if (!valid) bad = true;
    });
    if (bad) return;
    form.hidden = true;
    ok.hidden = false;
  });
}

/* ---------------- tabs ---------------- */
function initTabs() {
  $$('.tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const to = tab.dataset.tab === 'styles' ? '#styles' : '#configure';
      const el = $(to);
      if (el) {
        if (window.__lenis) window.__lenis.scrollTo(el, { offset: -10, duration: 1.1 });
        else el.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

/* ---------------- go ---------------- */
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { boot(); initTabs(); });
else { boot(); initTabs(); }
