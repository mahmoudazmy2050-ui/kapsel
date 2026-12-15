/* KAPSEL — photoreal room layer.
   Photographs carry the room; the 3D canvas keeps the live configurator. */
(() => {
  const stage = document.getElementById('photoStage');
  if (!stage) return;
  const photos = Array.from(stage.querySelectorAll('.photo'));
  const byId = {};
  photos.forEach((p) => { byId[p.dataset.st] = p; });
  const cfg = document.getElementById('configure');
  const chapters = Array.from(document.querySelectorAll('.chapter'));
  const list = document.getElementById('styleList');
  const mq = window.matchMedia('(max-width: 760px)');

  /* zoom-in per chapter: [scale, transform-origin, extra translateY] */
  const POSES = [
    [1.06, '50% 52%'],
    [1.46, '50% 40%'],
    [2.05, '28% 44%'],
    [1.78, '58% 66%'],
    [1.24, '50% 26%'],
  ];

  let active = 'capsule';
  function show(id) {
    if (!byId[id] || id === active) return;
    byId[active].classList.remove('is-on');
    active = id;
    byId[id].classList.add('is-on');
  }
  if (byId.capsule) byId.capsule.classList.add('is-on');

  if (list) {
    new MutationObserver(() => {
      const on = list.querySelector('.style-card.is-on');
      if (on) show(on.dataset.id || 'capsule');
    }).observe(list, { subtree: true, attributes: true, attributeFilter: ['class'] });
  }

  let ticking = false;
  function frame() {
    ticking = false;
    const vh = window.innerHeight;
    const y = window.scrollY || window.pageYOffset;

    if (cfg) {
      const r = cfg.getBoundingClientRect();
      const confOn = r.top < vh * 0.6 && r.bottom > vh * 0.4;
      stage.classList.toggle('is-off', confOn);
      document.body.classList.toggle('cfg-live', confOn);
    }

    let pose = null;
    for (let i = 0; i < chapters.length; i++) {
      const r = chapters[i].getBoundingClientRect();
      if (r.top < vh * 0.62 && r.bottom > vh * 0.38) { pose = POSES[i] || POSES[0]; break; }
    }
    let scale, origin;
    if (pose) { scale = pose[0]; origin = pose[1]; }
    else if (y < vh * 0.9) { scale = 1.04 + (y / vh) * 0.07; origin = '50% 50%'; }
    else { scale = 1.1; origin = '50% 50%'; }
    if (mq.matches) scale = 1 + (scale - 1) * 0.55;

    const t = `scale(${scale.toFixed(3)})`;
    photos.forEach((p) => { p.style.transform = t; p.style.transformOrigin = origin; });
  }
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  frame();
})();
