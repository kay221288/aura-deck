(() => {
const scroller = document.getElementById('snap-scroller');
const acts = Array.from(document.querySelectorAll('.act'));
const navChapters = Array.from(document.querySelectorAll('.nav-ch'));
const secCountEl = document.getElementById('sec-count');
const pagerCountEl = document.getElementById('pager-count');
const sideRail = document.getElementById('side-rail');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let activeAct = 0;
let lastAnimatedAct = -1;
let summonsPlayedOnce = false;
const pad = (n) => String(n).padStart(2, '0');
const within = (v, limit) => Math.max(-limit, Math.min(limit, v));

function playActEntrance(idx) {
  if (reducedMotion || typeof window.gsap === 'undefined' || idx < 2 || idx === lastAnimatedAct) return;
  lastAnimatedAct = idx;
  const sec = acts[idx];
  const wrap = sec?.querySelector('.act-wrap');
  if (!wrap) return;
  const kids = Array.from(wrap.children);
  window.gsap.fromTo(
    kids,
    { y: 20, opacity: 0.25 },
    { y: 0, opacity: 1, duration: 0.54, stagger: 0.065, ease: 'expo.out', overwrite: 'auto', clearProps: 'transform,opacity' }
  );
}

function playAudio(id, vol = 0.55) {
  const el = document.getElementById(id);
  if (!el) return;
  el.volume = vol;
  el.currentTime = 0;
  el.play().catch(() => {});
}

/* Build Right-Edge Vertical Gold Progress Rail */
const railDots = acts.map((act, i) => {
  const btn = document.createElement('button');
  btn.className = `rail-dot${i === 0 ? ' active' : ''}`;
  btn.type = 'button';
  btn.title = `Slide ${pad(i + 1)}`;
  btn.setAttribute('aria-label', `Jump to slide ${i + 1}`);
  btn.addEventListener('click', () => jumpToAct(i));
  sideRail?.appendChild(btn);
  return btn;
});

/* ==================== Snap-Scroll Navigation ==================== */
function updateActUI(idx) {
  activeAct = idx;
  const sec = acts[idx];
  const navGroup = sec?.dataset.nav || '0';
  navChapters.forEach((b) => b.classList.toggle('active', b.dataset.group === navGroup));
  railDots.forEach((d, i) => d.classList.toggle('active', i === idx));

  const label = `${pad(idx + 1)} / ${pad(acts.length)}`;
  if (secCountEl) secCountEl.textContent = label;
  if (pagerCountEl) pagerCountEl.textContent = label;

  const lv = document.getElementById('lens-v-sec');
  const ls = document.getElementById('lens-s-sec');
  if (lv) lv.textContent = label;
  if (ls) ls.textContent = label;
  playActEntrance(idx);

  // Pause inline act clips whenever navigating away from Page 04 (#s2), without interrupting open full-film modal
  if (sec?.id !== 's2' && !loreModal?.classList.contains('open')) {
    stopLoreMedia();
  }
}

function jumpToAct(idx) {
  const clamped = Math.max(0, Math.min(acts.length - 1, idx));
  const target = acts[clamped];
  target?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  if (target?.id) history.replaceState(null, '', `#${target.id}`);
  updateActUI(clamped);
}

/* ==================== PAGE 01: CLOSED CURTAINS -> DRAMATIC GOLD CINEMA WALL ==================== */
const premiereSec = document.getElementById('s0-curtain');
const curtainLayer = document.getElementById('stage-curtain-layer');
const drapeLeft = document.getElementById('drape-left');
const drapeRight = document.getElementById('drape-right');
const seamFlash = document.getElementById('curtain-seam-flash');
const curtainSeal = document.getElementById('curtain-seal-overlay');
const cinemaCone = premiereSec?.querySelector('.cinema-light-cone');
const cinemaTrackWrap = premiereSec?.querySelector('.cinema-poster-track-wrap');
const audioSummons = document.getElementById('audio-summons');
let curtainsOpened = false;
let curtainTl = null;

function openCurtains() {
  if (!premiereSec) return;
  curtainsOpened = true;
  premiereSec.classList.add('curtains-open');
  summonsPlayedOnce = true;

  if (audioSummons) {
    audioSummons.currentTime = 0;
    audioSummons.volume = 0.92;
    audioSummons.play().catch(() => {});
  }

  if (typeof window.gsap !== 'undefined' && !reducedMotion) {
    curtainTl?.kill();
    const g = window.gsap;
    curtainTl = g.timeline({ defaults: { ease: 'expo.out' } });
    curtainTl
      .addLabel('ignite', 0)
      .to(curtainSeal, {
        opacity: 0,
        scale: 1.05,
        duration: 0.34,
        onComplete: () => { if (curtainSeal) curtainSeal.style.visibility = 'hidden'; },
      }, 'ignite')
      .fromTo(seamFlash, { opacity: 0, scaleY: 0.1 }, { opacity: 1, scaleY: 1, duration: 0.2, ease: 'power3.out' }, 'ignite')
      .to(seamFlash, { opacity: 0, duration: 0.36 }, 'ignite+=0.18')
      .addLabel('part', 0.06)
      // Slide drapes completely off-screen and hide layer so zero red/gold edge stripes remain
      .to(drapeLeft, { xPercent: -104, duration: 0.95, ease: 'expo.out' }, 'part')
      .to(drapeRight, { xPercent: 104, duration: 0.95, ease: 'expo.out' }, 'part')
      .to(curtainLayer, {
        opacity: 0,
        duration: 0.22,
        onComplete: () => { if (curtainLayer) curtainLayer.style.visibility = 'hidden'; },
      }, 'part+=0.58')
      .fromTo(cinemaTrackWrap, { scale: 1.03, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.72, clearProps: 'transform' }, 'part+=0.14')
      .addLabel('lamp', 0.26)
      .fromTo(cinemaCone, { opacity: 0 }, { opacity: 0.88, duration: 0.09, ease: 'none' }, 'lamp')
      .to(cinemaCone, { opacity: 0.52, duration: 0.06, ease: 'none' }, 'lamp+=0.09')
      .to(cinemaCone, { opacity: 1, duration: 0.38, ease: 'power2.out' }, 'lamp+=0.15');
  } else {
    if (drapeLeft) drapeLeft.style.transform = 'translateX(-104%)';
    if (drapeRight) drapeRight.style.transform = 'translateX(104%)';
    if (curtainLayer) { curtainLayer.style.opacity = '0'; curtainLayer.style.visibility = 'hidden'; }
    if (curtainSeal) { curtainSeal.style.opacity = '0'; curtainSeal.style.visibility = 'hidden'; }
  }
}

document.getElementById('btn-open-curtains')?.addEventListener('click', openCurtains);

/* ==================== PAGE 02: DUOLINGO x DRESS TO IMPRESS = AURA (SMOOTH, ZERO-FREEZE) ==================== */
let hookStep = 0;
let hookTl = null;
const hookStage = document.getElementById('hook-stage');
const hookStep1 = document.getElementById('hook-step-1');
const hookOpX = document.getElementById('hook-op-x');
const hookStep2 = document.getElementById('hook-step-2');
const hookOpEq = document.getElementById('hook-op-eq');
const hookStep3 = document.getElementById('hook-step-3');
const hookHeadline = document.getElementById('hook-headline');
const hookPromptLabel = document.getElementById('hook-prompt-label');
const hookDots = [1, 2, 3].map((n) => document.getElementById(`hd-${n}`));
const hookBeam = document.getElementById('hook-beam');
const hookSheen = document.getElementById('hook-child-sheen');
const hookPills = Array.from(document.querySelectorAll('#hook-pills span'));
const burstDuo = document.getElementById('burst-duo');
const burstDti = document.getElementById('burst-dti');
const logoDuo = document.getElementById('logo-duo-img');
const logoDti = document.getElementById('logo-dti-img');

function updateHookText(step) {
  hookDots.forEach((d, i) => d?.classList.toggle('on', i < step));
  if (hookHeadline) {
    if (step === 0) hookHeadline.innerHTML = 'What if...';
    else if (step === 1) hookHeadline.innerHTML = 'What if <em>Duolingo</em>...';
    else if (step === 2) hookHeadline.innerHTML = 'What if <em>Duolingo</em> &amp; <em>Dress To Impress</em>...';
    else hookHeadline.innerHTML = 'Had a child? <em>AURA: Fit &amp; Clash.</em>';
  }
  if (hookPromptLabel) {
    hookPromptLabel.textContent = step < 3
      ? `CLICK OR PRESS NEXT (→) · ${step} / 3`
      : 'CLICK OR PRESS NEXT (→) TO ENTER ACT 01';
  }
}

function resetHookTransients(g) {
  g.set([burstDuo, burstDti], { opacity: 0, scale: 0.4 });
  g.set(hookSheen, { opacity: 0, xPercent: 0 });
}

function setHookStep(step, animate = true) {
  const prev = hookStep;
  hookStep = Math.max(0, Math.min(3, step));
  hookStep1?.classList.toggle('revealed', hookStep >= 1);
  hookOpX?.classList.toggle('revealed', hookStep >= 2);
  hookStep2?.classList.toggle('revealed', hookStep >= 2);
  hookOpEq?.classList.toggle('revealed', hookStep >= 3);
  hookStep3?.classList.toggle('revealed', hookStep >= 3);
  updateHookText(hookStep);

  const g = window.gsap;
  if (!g || reducedMotion) {
    if (hookStep1) hookStep1.style.opacity = hookStep >= 1 ? '1' : '0';
    if (hookOpX) hookOpX.style.opacity = hookStep >= 2 ? '1' : '0';
    if (hookStep2) hookStep2.style.opacity = hookStep >= 2 ? '1' : '0';
    if (hookOpEq) hookOpEq.style.opacity = hookStep >= 3 ? '1' : '0';
    if (hookStep3) hookStep3.style.opacity = hookStep >= 3 ? '1' : '0';
    if (hookSheen) hookSheen.style.opacity = '0';
    return;
  }

  // Finish or cleanly stop any in-flight timeline so no card/sheen can ever freeze mid-way
  if (hookTl) {
    hookTl.kill();
    hookTl = null;
  }
  resetHookTransients(g);

  if (!animate || hookStep < prev) {
    g.set(hookStep1, { opacity: hookStep >= 1 ? 1 : 0, x: 0, scale: 1 });
    g.set(hookOpX, { opacity: hookStep >= 2 ? 1 : 0, scale: 1, rotation: 0 });
    g.set(hookStep2, { opacity: hookStep >= 2 ? 1 : 0, x: 0, scale: 1 });
    g.set(hookOpEq, { opacity: hookStep >= 3 ? 1 : 0, scale: 1 });
    g.set(hookStep3, { opacity: hookStep >= 3 ? 1 : 0, y: 0, scale: 1 });
    g.set(hookBeam, { opacity: hookStep >= 3 ? 1 : 0 });
    g.set(hookPills, { opacity: hookStep >= 3 ? 1 : 0, y: 0 });
    return;
  }

  hookTl = g.timeline({ defaults: { ease: 'expo.out', force3D: true } });

  if (hookStep === 1) {
    playAudio('sfx-stamp', 0.42);
    hookTl
      .fromTo(hookHeadline, { y: 14, opacity: 0.3 }, { y: 0, opacity: 1, duration: 0.36 }, 0)
      .fromTo(hookStep1, { x: -96, scale: 1.06, opacity: 0 }, { x: 0, scale: 1, opacity: 1, duration: 0.5 }, 0)
      .fromTo(logoDuo, { scale: 1.24, rotation: -6 }, { scale: 1, rotation: 0, duration: 0.42 }, 0.04)
      .fromTo(burstDuo, { scale: 0.4, opacity: 0.85 }, { scale: 2.3, opacity: 0, duration: 0.52, ease: 'power3.out' }, 0.06);
  } else if (hookStep === 2) {
    playAudio('sfx-stamp', 0.45);
    g.set(hookStep1, { opacity: 1, x: 0, scale: 1 });
    hookTl
      .fromTo(hookHeadline, { y: 14, opacity: 0.3 }, { y: 0, opacity: 1, duration: 0.36 }, 0)
      .fromTo(hookOpX, { scale: 2.1, rotation: -40, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 0.4 }, 0)
      .fromTo(hookStep2, { x: 96, scale: 1.06, opacity: 0 }, { x: 0, scale: 1, opacity: 1, duration: 0.5 }, 0.04)
      .fromTo(logoDti, { scale: 1.22, rotation: 4 }, { scale: 1, rotation: 0, duration: 0.42 }, 0.08)
      .fromTo(burstDti, { scale: 0.4, opacity: 0.85 }, { scale: 2.3, opacity: 0, duration: 0.52, ease: 'power3.out' }, 0.1);
  } else if (hookStep === 3) {
    playAudio('sfx-crown', 0.5);
    g.set([hookStep1, hookStep2], { opacity: 1, x: 0, scale: 1 });
    g.set(hookOpX, { opacity: 1, scale: 1, rotation: 0 });
    hookTl
      .to(hookStep1, { x: 16, duration: 0.14, ease: 'power2.in' }, 0)
      .to(hookStep2, { x: -16, duration: 0.14, ease: 'power2.in' }, 0)
      .to([hookStep1, hookStep2], { x: 0, duration: 0.42, ease: 'expo.out' }, 0.14)
      .fromTo(hookBeam, { opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1, duration: 0.56 }, 0.14)
      .fromTo(hookOpEq, { scale: 2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.36 }, 0.14)
      .fromTo(hookHeadline, { y: 14, opacity: 0.35 }, { y: 0, opacity: 1, duration: 0.44 }, 0.14)
      .fromTo(hookStep3, { y: 24, scale: 0.96, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.54 }, 0.16)
      .fromTo(hookPills, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.34, stagger: 0.07 }, 0.28)
      .fromTo(
        hookSheen,
        { xPercent: 0, opacity: 0.95 },
        {
          xPercent: 440,
          opacity: 0,
          duration: 0.72,
          ease: 'power2.inOut',
          onComplete: () => g.set(hookSheen, { opacity: 0, xPercent: 0 }),
        },
        0.26
      );
  }
}

function stepNext() {
  if (activeAct === 0 && !curtainsOpened) {
    openCurtains();
    return;
  }
  if (activeAct === 1 && hookStep < 3) {
    setHookStep(hookStep + 1, true);
    return;
  }
  jumpToAct(activeAct + 1);
}

function stepPrev() {
  if (activeAct === 1 && hookStep > 0) {
    setHookStep(hookStep - 1, false);
    return;
  }
  jumpToAct(activeAct - 1);
}

hookStage?.addEventListener('click', () => {
  if (hookStep < 3) {
    setHookStep(hookStep + 1, true);
  } else {
    jumpToAct(2);
  }
});

document.querySelectorAll('[data-jump]').forEach((el) => {
  el.addEventListener('click', () => jumpToAct(Number(el.dataset.jump)));
});
document.getElementById('pager-prev')?.addEventListener('click', stepPrev);
document.getElementById('pager-next')?.addEventListener('click', stepNext);

const actObserver = new IntersectionObserver(
  (entries) => {
    let best = null;
    entries.forEach((e) => {
      if (e.isIntersecting && (!best || e.intersectionRatio > best.intersectionRatio)) best = e;
    });
    if (best) updateActUI(Number(best.target.dataset.idx || 0));
  },
  { root: scroller, threshold: [0.55] }
);
acts.forEach((a) => actObserver.observe(a));

/* Optional Ambient Atelier Music */
const btnBgm = document.getElementById('btn-bgm');
const atelierBgm = document.getElementById('atelier-bgm');
if (btnBgm && atelierBgm) {
  atelierBgm.volume = 0.2;
  btnBgm.addEventListener('click', () => {
    if (atelierBgm.paused) {
      atelierBgm.play().then(() => btnBgm.classList.add('active-m')).catch(() => {});
    } else {
      atelierBgm.pause();
      btnBgm.classList.remove('active-m');
    }
  });
}

/* ==================== PAGE 03: GOLDEN EMBERS & SUMMONS ==================== */
function initEmbers() {
  if (reducedMotion) return;
  const canvas = document.getElementById('embers-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = 0;
  let h = 0;
  const resize = () => {
    w = canvas.width = canvas.offsetWidth || window.innerWidth;
    h = canvas.height = canvas.offsetHeight || window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize);

  const embers = Array.from({ length: 48 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 0.8 + Math.random() * 1.8,
    vy: 0.2 + Math.random() * 0.44,
    vx: (Math.random() - 0.5) * 0.16,
    a: 0.22 + Math.random() * 0.54,
  }));

  function tick() {
    if (!document.hidden && acts[activeAct]?.id === 's1') {
      ctx.clearRect(0, 0, w, h);
      for (const p of embers) {
        p.y -= p.vy;
        p.x += p.vx;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        ctx.fillStyle = `rgba(251, 198, 106, ${p.a})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    requestAnimationFrame(tick);
  }
  tick();
}

const heroSec = document.getElementById('s1');
function triggerSummons() {
  if (!audioSummons || !heroSec) return;
  summonsPlayedOnce = true;
  if (!audioSummons.paused) {
    audioSummons.pause();
    audioSummons.currentTime = 0;
    heroSec.classList.remove('summoning');
    return;
  }
  heroSec.classList.add('summoning');
  audioSummons.currentTime = 0;
  audioSummons.volume = 0.9;
  audioSummons.play().catch(() => {});
}
audioSummons?.addEventListener('ended', () => { heroSec?.classList.remove('summoning'); });

/* Film & Official Movie Poster Lightbox */
const posterModal = document.getElementById('poster-modal');
const posterModalImg = document.getElementById('poster-modal-img');
const posterModalTitle = document.getElementById('poster-modal-title');
const posterModalNav = document.getElementById('poster-modal-nav');
const posterModalCount = document.getElementById('poster-modal-count');
const cinemaFrames = Array.from(document.querySelectorAll('.cinema-poster-track .cinema-frame'));
const CINEMA_POSTERS = [];
cinemaFrames.forEach((frame) => {
  const idx = Number(frame.dataset.posterIdx);
  const img = frame.querySelector('img');
  if (!Number.isNaN(idx) && img && !CINEMA_POSTERS[idx]) {
    CINEMA_POSTERS[idx] = {
      src: img.getAttribute('src') || '',
      title: frame.dataset.posterTitle || img.alt || 'AURA Cinema Poster',
    };
  }
});

let activePosterIdx = -1;

function showPosterContent(src, title, galleryIdx = -1) {
  activePosterIdx = galleryIdx;
  if (posterModalImg) {
    posterModalImg.src = src;
    posterModalImg.alt = title;
  }
  if (posterModalTitle) posterModalTitle.textContent = title;
  const inGallery = galleryIdx >= 0 && CINEMA_POSTERS.length > 0;
  if (posterModalNav) posterModalNav.hidden = !inGallery;
  if (inGallery && posterModalCount) {
    posterModalCount.textContent = `${pad(galleryIdx + 1)} / ${pad(CINEMA_POSTERS.length)}`;
  }
}

function openPoster(src, title, galleryIdx = -1) {
  showPosterContent(src, title, galleryIdx);
  posterModal?.classList.add('open');
  document.body.classList.add('is-poster-open');
  playAudio('sfx-click', 0.24);
}

function stepPoster(delta) {
  if (activePosterIdx < 0 || !CINEMA_POSTERS.length) return;
  const next = (activePosterIdx + delta + CINEMA_POSTERS.length) % CINEMA_POSTERS.length;
  const item = CINEMA_POSTERS[next];
  if (item) {
    showPosterContent(item.src, item.title, next);
    playAudio('sfx-click', 0.2);
  }
}

function closePoster() {
  posterModal?.classList.remove('open');
  document.body.classList.remove('is-poster-open');
  activePosterIdx = -1;
}

cinemaFrames.forEach((frame) => {
  const openThis = () => {
    const idx = Number(frame.dataset.posterIdx);
    const item = CINEMA_POSTERS[idx];
    const img = frame.querySelector('img');
    const src = item?.src || img?.getAttribute('src') || '';
    const title = item?.title || frame.dataset.posterTitle || img?.alt || 'AURA Cinema Poster';
    if (src) openPoster(src, title, Number.isNaN(idx) ? -1 : idx);
  };
  frame.addEventListener('click', openThis);
  frame.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openThis();
    }
  });
});

document.getElementById('poster-prev')?.addEventListener('click', () => stepPoster(-1));
document.getElementById('poster-next')?.addEventListener('click', () => stepPoster(1));
document.getElementById('btn-finale-poster')?.addEventListener('click', () => {
  openPoster('./assets/poster-cover.webp', 'THE SECRET ORDER OF THE GOLDEN EYE · DECEMBER 27 · DELTA A-10', -1);
});
document.getElementById('close-poster')?.addEventListener('click', closePoster);
posterModal?.addEventListener('click', (e) => { if (e.target === posterModal) closePoster(); });

/* ==================== PAGE 04: SANCTUM LORE — 3-ACT TRIPTYCH + FULL LORE FILM ==================== */
const loreCards = Array.from(document.querySelectorAll('#lore-triptych .lore-act-card'));
const loreModal = document.getElementById('lore-modal');
const loreFullVideo = document.getElementById('lore-full-video');
const loreModalPlay = document.getElementById('lore-modal-play');
const loreModalMute = document.getElementById('lore-modal-mute');

function syncLoreModalButtons() {
  if (!loreFullVideo) return;
  if (loreModalPlay) loreModalPlay.textContent = loreFullVideo.paused ? '▶ PLAY' : '❚❚ PAUSE';
  if (loreModalMute) loreModalMute.textContent = loreFullVideo.muted ? 'UNMUTE' : 'MUTE';
}

function stopLoreActs() {
  loreCards.forEach((card, i) => {
    const vid = card.querySelector('.lore-act-video');
    const btn = card.querySelector('.lore-clip-btn');
    if (vid) vid.pause();
    card.classList.remove('is-playing');
    if (btn) btn.textContent = `▶ PLAY ACT ${['I', 'II', 'III'][i] || i + 1}`;
  });
}

function stopLoreMedia() {
  stopLoreActs();
  if (loreFullVideo) {
    loreFullVideo.pause();
    syncLoreModalButtons();
  }
}

loreCards.forEach((card, i) => {
  const actNum = ['I', 'II', 'III'][i] || String(i + 1);
  const clipSrc = card.dataset.actClip;
  const media = card.querySelector('.lore-act-media');
  const vid = card.querySelector('.lore-act-video');
  const btn = card.querySelector('.lore-clip-btn');

  const toggleActClip = () => {
    if (!vid || !clipSrc) return;
    const willPlay = !card.classList.contains('is-playing');
    stopLoreActs();
    if (willPlay) {
      if (vid.getAttribute('src') !== clipSrc) {
        vid.src = clipSrc;
        vid.load();
      }
      card.classList.add('is-playing');
      if (btn) btn.textContent = `❚❚ PAUSE ACT ${actNum}`;
      vid.currentTime = 0;
      vid.muted = false;
      vid.play().catch(() => {
        vid.muted = true;
        vid.play().catch(() => {});
      });
    }
  };

  media?.addEventListener('click', toggleActClip);
  btn?.addEventListener('click', toggleActClip);
});

function openLoreFilm() {
  stopLoreActs();
  if (atelierBgm && !atelierBgm.paused) {
    atelierBgm.pause();
    btnBgm?.classList.remove('active-m');
  }
  loreModal?.classList.add('open');
  if (!loreFullVideo) return;
  if (!loreFullVideo.getAttribute('src')) {
    loreFullVideo.src = './assets/lore.mp4';
  }
  if (loreFullVideo.readyState === 0) {
    loreFullVideo.load();
  }
  try { loreFullVideo.currentTime = 0; } catch {}
  loreFullVideo.muted = false;
  const attempt = loreFullVideo.play();
  if (attempt && typeof attempt.catch === 'function') {
    attempt.then(syncLoreModalButtons).catch(() => {
      // If unmuted autoplay is blocked, start muted so the film still plays immediately
      loreFullVideo.muted = true;
      loreFullVideo.play().then(syncLoreModalButtons).catch(syncLoreModalButtons);
    });
  } else {
    syncLoreModalButtons();
  }
}

function closeLoreFilm() {
  loreFullVideo?.pause();
  loreModal?.classList.remove('open');
  syncLoreModalButtons();
}

document.getElementById('btn-open-lore-film')?.addEventListener('click', openLoreFilm);
document.getElementById('close-lore-modal')?.addEventListener('click', closeLoreFilm);
loreModal?.addEventListener('click', (e) => { if (e.target === loreModal) closeLoreFilm(); });
loreModalPlay?.addEventListener('click', () => {
  if (!loreFullVideo) return;
  if (loreFullVideo.paused) loreFullVideo.play().then(syncLoreModalButtons).catch(syncLoreModalButtons);
  else { loreFullVideo.pause(); syncLoreModalButtons(); }
});
loreModalMute?.addEventListener('click', () => {
  if (!loreFullVideo) return;
  loreFullVideo.muted = !loreFullVideo.muted;
  syncLoreModalButtons();
});
['play', 'pause', 'volumechange', 'ended'].forEach((ev) => {
  loreFullVideo?.addEventListener(ev, syncLoreModalButtons);
});

/* ==================== PAGE 05: FOUNTAIN-PEN OATH CONTRACT (EXACT LOGIN CONTRACT LOOK) ==================== */
const oathFrame = document.getElementById('oath-frame');
const oathCanvas = document.getElementById('oath-canvas');
const sigArea = document.getElementById('sig-area');
const sigClear = document.getElementById('sig-clear');
const waxSealImg = document.getElementById('wax-seal-img');
const waxSealRing = document.getElementById('wax-seal-ring');

if (oathCanvas) {
  const ctx = oathCanvas.getContext('2d');
  let drawing = false;
  let lastPt = null;

  function resizeCanvas() {
    const rect = oathCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    oathCanvas.width = Math.max(1, Math.floor(rect.width * dpr));
    oathCanvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#25150c';
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const getPt = (e) => {
    const r = oathCanvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  oathCanvas.addEventListener('pointerdown', (e) => {
    if (oathCanvas.width <= 1) resizeCanvas();
    drawing = true;
    oathCanvas.setPointerCapture(e.pointerId);
    lastPt = getPt(e);
    sigArea?.classList.add('is-signed');
    if (sigClear) sigClear.hidden = false;
  });

  oathCanvas.addEventListener('pointermove', (e) => {
    if (!drawing || !lastPt) return;
    const pt = getPt(e);
    const dist = Math.hypot(pt.x - lastPt.x, pt.y - lastPt.y);
    ctx.lineWidth = Math.max(0.75, Math.min(1.85, 1.85 - dist * 0.045));
    ctx.beginPath();
    ctx.moveTo(lastPt.x, lastPt.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPt = pt;
  });

  const stopDraw = () => { drawing = false; lastPt = null; };
  oathCanvas.addEventListener('pointerup', stopDraw);
  oathCanvas.addEventListener('pointercancel', stopDraw);

  sigClear?.addEventListener('click', () => {
    ctx.clearRect(0, 0, oathCanvas.width, oathCanvas.height);
    sigArea?.classList.remove('is-signed');
    sigClear.hidden = true;
    if (waxSealImg) { waxSealImg.hidden = true; waxSealImg.classList.remove('is-stamped'); }
    if (waxSealRing) { waxSealRing.hidden = true; waxSealRing.classList.remove('is-stamped'); }
    oathFrame?.classList.remove('is-stamping');
  });

  document.getElementById('seal-btn')?.addEventListener('click', () => {
    if (!waxSealImg) return;
    waxSealImg.hidden = false;
    if (waxSealRing) waxSealRing.hidden = false;
    waxSealImg.classList.remove('is-stamped');
    waxSealRing?.classList.remove('is-stamped');
    oathFrame?.classList.remove('is-stamping');
    void waxSealImg.offsetWidth;
    waxSealImg.classList.add('is-stamped');
    waxSealRing?.classList.add('is-stamped');
    oathFrame?.classList.add('is-stamping');
    playAudio('sfx-stamp', 0.68);
  });
}

/* ==================== PAGE 07: FOUR DIVINE POWERS ==================== */
const POWER_SPECS = {
  1: {
    kicker: '01 · THE SHEARS (SIGHT)',
    title: 'Style Academy & Gate',
    pct: '20%',
    width: '20%',
    img: './assets/screen-learn_lesson.webp',
    rows: [
      ['Gate', 'Clear Ch. I for Clash voting &amp; entry; Ch. II + L2 to create.'],
      ['Lessons', '3 chapters, 17 visual drills, 3 exams (Cutting, Dye, Textile).'],
      ['SQL', '<code>aura_grant_lesson()</code> · 1 chapter/day cap.'],
    ],
  },
  2: {
    kicker: '02 · GOLDEN HANGER (VAULT)',
    title: 'Wardrobe & Paid Gemini Tidy',
    pct: '80%',
    width: '80%',
    img: './assets/screen-wardrobe.webp',
    rows: [
      ['Vault', 'Messy uploads → velvet-curtain studio cutouts across 6 slots.'],
      ['Paid Gemini', '<code>gemini-2.5-flash-image</code> 1:1 regeneration + alpha strip.'],
      ['Cost Gate', 'Clean Fit Coins (1 free/day + Polar packs, auto-refund).'],
    ],
  },
  3: {
    kicker: '03 · THE SCALES (TRIAL)',
    title: 'Inspection Rack & Clash Arena',
    pct: '80%',
    width: '80%',
    img: './assets/screen-verify.webp',
    rows: [
      ['Fit-Check', '2–10 owned pieces checked vs mirror selfie (+ Diary mode).'],
      ['Elo Engine', 'Atomic zero-sum Elo · <code>CHECK (entry_a &lt; entry_b)</code>.'],
      ['Arena', 'Gender scopes (All/M/F) · Practice Clash · YuNet head-blur.'],
    ],
  },
  4: {
    kicker: '04 · THE CROWN (ASCENSION)',
    title: 'Cabinet, Diary & Elo Ranks',
    pct: '80%',
    width: '80%',
    img: './assets/screen-leaderboard.webp',
    rows: [
      ['Ranks', '6 stylist tiers · immutable <code>aura_rewards</code>.'],
      ['Live Vault', 'Winner’s Cabinet + flippable Weekly Style Diary book.'],
      ['Daily Loop', 'Streak (+5→+35/day) + 12-icon Weather &amp; Dress Me.'],
    ],
  },
};

const powersStage = document.getElementById('powers-stage');
const powersPanel = document.getElementById('powers-reveal-panel');
const powersHint = document.getElementById('powers-hint');
const compassNodes = Array.from(document.querySelectorAll('.compass-node'));
const compassTabs = Array.from(document.querySelectorAll('.compass-tab'));
const specPanel = document.getElementById('compass-spec-panel');
let activePowerId = null;

function closePowerPanel() {
  activePowerId = null;
  powersStage?.classList.remove('is-revealed');
  powersPanel?.setAttribute('aria-hidden', 'true');
  compassNodes.forEach((n) => n.classList.remove('active'));
  compassTabs.forEach((t) => t.classList.remove('active'));
  if (powersHint) powersHint.textContent = 'CLICK ANY STAINED-GLASS MEDALLION OR PRESS KEYS [1]–[4]';
}

function selectPower(id, allowToggle = false) {
  if (allowToggle && activePowerId === id && powersStage?.classList.contains('is-revealed')) {
    closePowerPanel();
    return;
  }
  const spec = POWER_SPECS[id];
  if (!spec) return;
  activePowerId = id;
  powersStage?.classList.add('is-revealed');
  powersPanel?.setAttribute('aria-hidden', 'false');
  compassNodes.forEach((n) => n.classList.toggle('active', Number(n.dataset.power) === id));
  compassTabs.forEach((t) => t.classList.toggle('active', Number(t.dataset.power) === id));
  if (powersHint) powersHint.textContent = 'CLICK ANOTHER MEDALLION TO SWITCH · CLICK × OR ESC TO RE-CENTER';
  playAudio('sfx-click', 0.22);

  if (specPanel) {
    specPanel.style.opacity = '0.35';
    requestAnimationFrame(() => {
      document.getElementById('spec-kicker').textContent = spec.kicker;
      document.getElementById('spec-title').textContent = spec.title;
      document.getElementById('spec-pct').textContent = spec.pct;
      document.getElementById('spec-meter-fill').style.width = spec.width;
      document.getElementById('spec-preview-img').src = spec.img;
      document.getElementById('spec-table').innerHTML = spec.rows.map(([k, v]) => `<div class="spec-row"><dt>${k}</dt><dd>${v}</dd></div>`).join('');
      specPanel.style.opacity = '1';
    });
  }
}

compassNodes.forEach((n) => {
  const id = Number(n.dataset.power);
  n.addEventListener('click', () => selectPower(id, true));
});
compassTabs.forEach((t) => t.addEventListener('click', () => selectPower(Number(t.dataset.power), false)));
document.getElementById('btn-close-power')?.addEventListener('click', closePowerPanel);

/* ==================== PAGE 08: STYLE ACADEMY PENDULUM SWING PHYSICS (SWIPE + MOUSE SWEEP) ==================== */
const academyRail = document.getElementById('academy-rail');
const chRows = {
  '1': document.getElementById('learn-rail-ch1'),
  '2': document.getElementById('learn-rail-ch2'),
  '3': document.getElementById('learn-rail-ch3'),
};
let activeChapterKey = '1';

const SWING_STIFF = 55;
const SWING_DAMP = 4.5;
const SWING_MAX = 14;
const swingBodies = new Map();
let swingRaf = 0;
let swingThen = 0;

function pushTag(tag, speed) {
  if (!tag?.classList?.contains('swing-tag') || reducedMotion) return;
  const body = swingBodies.get(tag) || { angle: 0, speed: 0 };
  body.speed = within(body.speed + speed, 115);
  swingBodies.set(tag, body);
  if (!swingRaf) {
    swingThen = performance.now();
    swingRaf = requestAnimationFrame(stepSwing);
  }
}

function stepSwing(now) {
  const dt = Math.min(0.032, Math.max(0, now - swingThen) / 1000);
  swingThen = now;
  for (const [tag, body] of swingBodies) {
    body.speed -= (SWING_STIFF * body.angle + SWING_DAMP * body.speed) * dt;
    body.angle = within(body.angle + body.speed * dt, SWING_MAX);
    const rest = !tag.isConnected || (Math.abs(body.angle) < 0.08 && Math.abs(body.speed) < 0.8);
    tag.style.rotate = rest ? '' : `${body.angle.toFixed(2)}deg`;
    if (rest) swingBodies.delete(tag);
  }
  swingRaf = swingBodies.size ? requestAnimationFrame(stepSwing) : 0;
}

function initAcademySwing() {
  if (!academyRail || reducedMotion) return;
  let lastMouse = null;
  let swipe = null;

  const tagAtPoint = (x, y) => document.elementFromPoint(x, y)?.closest?.('.swing-tag') || null;
  const visibleTags = () => {
    const row = chRows[activeChapterKey] || chRows['1'];
    return row ? Array.from(row.querySelectorAll('.swing-tag')) : [];
  };

  // Mouse sweep across tags — exact damped-spring feel from src/lib/swing.js
  academyRail.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || swipe?.active) return;
    const tag = e.target?.closest?.('.swing-tag');
    const prev = lastMouse;
    lastMouse = { x: e.clientX, t: e.timeStamp, tag };
    if (!tag || !prev || tag === prev.tag) return;
    const dt = Math.max(8, e.timeStamp - prev.t);
    const speed = -within(((e.clientX - prev.x) / dt) * 62, 95);
    pushTag(tag, speed);
    pushTag(tag.previousElementSibling, speed * 0.25);
    pushTag(tag.nextElementSibling, speed * 0.25);
  }, { passive: true });

  // Pointer/Touch swipe & drag across the rail
  academyRail.addEventListener('pointerdown', (e) => {
    const tag = e.target?.closest?.('.swing-tag');
    swipe = { active: true, lastX: e.clientX, lastT: e.timeStamp, lastTag: tag, moved: false };
    if (tag) pushTag(tag, 38);
  }, { passive: true });

  window.addEventListener('pointermove', (e) => {
    if (!swipe?.active) return;
    const dx = e.clientX - swipe.lastX;
    const dt = Math.max(8, e.timeStamp - swipe.lastT);
    if (Math.abs(dx) > 3) swipe.moved = true;
    const speed = -within((dx / dt) * 70, 105);
    const hit = tagAtPoint(e.clientX, e.clientY);
    if (hit && hit !== swipe.lastTag) {
      pushTag(hit, speed);
      pushTag(hit.previousElementSibling, speed * 0.28);
      pushTag(hit.nextElementSibling, speed * 0.28);
      swipe.lastTag = hit;
    } else if (Math.abs(dx) > 2) {
      // Gentle rail-wide inertia sway while dragging horizontally
      visibleTags().forEach((t, i) => pushTag(t, speed * (0.28 + (i % 2) * 0.06)));
    }
    swipe.lastX = e.clientX;
    swipe.lastT = e.timeStamp;
  }, { passive: true });

  const endSwipe = () => {
    if (swipe) swipe.active = false;
  };
  window.addEventListener('pointerup', endSwipe, { passive: true });
  window.addEventListener('pointercancel', endSwipe, { passive: true });

  // Wheel horizontal swipe (trackpad two-finger swipe over the rail)
  academyRail.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 4) {
      const speed = -within(e.deltaX * 1.4, 80);
      visibleTags().forEach((t, idx) => setTimeout(() => pushTag(t, speed), idx * 24));
    }
  }, { passive: true });
  // Horizontal rail scroll on phone/narrow viewports swings every hanging tag
  Object.values(chRows).forEach((row) => {
    if (!row) return;
    let lastScroll = 0;
    row.addEventListener('scroll', () => {
      const dx = row.scrollLeft - lastScroll;
      lastScroll = row.scrollLeft;
      const speed = -within(dx * 1.8, 56);
      row.querySelectorAll('.swing-tag').forEach((t) => pushTag(t, speed));
    }, { passive: true });
  });
}
initAcademySwing();

document.querySelectorAll('#chapter-tabs .atelier-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#chapter-tabs .atelier-pill').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const ch = btn.dataset.ch || '1';
    activeChapterKey = ch;
    Object.entries(chRows).forEach(([key, row]) => {
      if (row) row.style.display = key === ch ? '' : 'none';
    });
    playAudio('sfx-click', 0.25);
    const activeRow = chRows[ch];
    activeRow?.querySelectorAll('.swing-tag').forEach((t, i) => {
      setTimeout(() => pushTag(t, 36 - i * 3), i * 35);
    });
  });
});

/* ==================== PAGE 09: CLEAN FIT STUDIO REGENERATION (PAID GEMINI API) ==================== */
const curtainFrame = document.getElementById('laser-curtain');
const curtainCleanWrap = document.getElementById('curtain-clean-wrap');
const rougeLine = document.getElementById('rouge-laser-line');
const scanPctEl = document.getElementById('scan-pct');
const cvSteps = Array.from(document.querySelectorAll('#cv-step-list .cv-step'));
let curtainPos = 50;

function setCurtain(pct) {
  curtainPos = Math.max(4, Math.min(96, pct));
  const cleanVisible = Math.round(100 - curtainPos);
  if (curtainCleanWrap) curtainCleanWrap.style.clipPath = `inset(0 0 0 ${curtainPos}%)`;
  if (rougeLine) rougeLine.style.left = `${curtainPos}%`;
  if (scanPctEl) scanPctEl.textContent = `${cleanVisible}%`;
  curtainFrame?.setAttribute('aria-valuenow', String(cleanVisible));
  cvSteps.forEach((step) => step.classList.toggle('lit', cleanVisible >= Number(step.dataset.threshold || 0)));
}

if (curtainFrame) {
  let dragging = false;
  const updateFromPointer = (clientX) => {
    const r = curtainFrame.getBoundingClientRect();
    setCurtain(((clientX - r.left) / r.width) * 100);
  };
  curtainFrame.addEventListener('pointerdown', (e) => {
    dragging = true;
    curtainFrame.setPointerCapture(e.pointerId);
    updateFromPointer(e.clientX);
  });
  curtainFrame.addEventListener('pointermove', (e) => { if (dragging) updateFromPointer(e.clientX); });
  curtainFrame.addEventListener('pointerup', () => { dragging = false; });
  curtainFrame.addEventListener('pointercancel', () => { dragging = false; });
  curtainFrame.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); setCurtain(curtainPos - 6); }
    if (e.key === 'ArrowRight') { e.preventDefault(); setCurtain(curtainPos + 6); }
  });
  setCurtain(50);
}

document.querySelectorAll('#pair-switch .atelier-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#pair-switch .atelier-pill').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const key = btn.dataset.pair;
    document.getElementById('curtain-messy').src = `./assets/messy-${key}.webp`;
    document.getElementById('curtain-clean').src = `./assets/clean-${key}.webp`;
    playAudio('sfx-click', 0.25);
  });
});

const jetonWell = document.getElementById('jeton-well');
const jetonStatus = document.getElementById('jeton-status');
const spendJeton = () => {
  jetonWell?.classList.add('spent');
  if (jetonStatus) jetonStatus.textContent = '0 / 1 Free Coin — Top Up or Resets 00:00 UTC';
  playAudio('sfx-drop', 0.55);
};
const resetJeton = () => {
  jetonWell?.classList.remove('spent');
  if (jetonStatus) jetonStatus.textContent = '1 / 1 Daily Free Coin Ready';
};
jetonWell?.addEventListener('click', () => (jetonWell.classList.contains('spent') ? resetJeton() : spendJeton()));
document.getElementById('btn-spend-jeton')?.addEventListener('click', spendJeton);
document.getElementById('btn-reset-jeton')?.addEventListener('click', resetJeton);

/* ==================== PAGE 10: CHEAT VS VERIFIED INSPECTION RACK ==================== */
const btnMismatch = document.getElementById('btn-test-mismatch');
const btnVerified = document.getElementById('btn-test-verified');
const hangers = [1, 2, 3].map((n) => document.getElementById(`hanger-${n}`));
const rackLaser = document.getElementById('rack-laser');
const selfieLaser = document.getElementById('selfie-laser');
const selfieFrame = document.getElementById('selfie-frame');
const verdictDrawer = document.getElementById('verdict-drawer');
const verdictImg = document.getElementById('verdict-mascot-img');
const verdictKicker = document.getElementById('verdict-kicker');
const verdictText = document.getElementById('verdict-text');
const verdictMeta = document.getElementById('verdict-meta');
const rackBadge = document.getElementById('rack-telemetry-badge');
const selfieTag = document.getElementById('selfie-tag');
let scanDoneTimer = 0;

function setVerdictMascot(src, animClass = '') {
  if (!verdictImg) return;
  verdictImg.classList.remove('is-scanning', 'is-mismatch-shake', 'is-verified-nod');
  verdictImg.src = src;
  if (animClass) {
    void verdictImg.offsetWidth;
    verdictImg.classList.add(animClass);
  }
}

function runLaserSweep(isEmerald, onDone) {
  clearTimeout(scanDoneTimer);
  hangers.forEach((h) => h?.classList.remove('is-mismatch', 'is-verified'));
  verdictDrawer?.classList.remove('is-fail', 'is-pass');
  selfieFrame?.classList.remove('is-blurred');
  setVerdictMascot('./assets/closet-scanning.webp', 'is-scanning');
  [rackLaser, selfieLaser].forEach((l) => {
    if (!l) return;
    l.classList.toggle('emerald', isEmerald);
    if (typeof window.gsap !== 'undefined' && !reducedMotion) {
      window.gsap.killTweensOf(l);
      window.gsap.fromTo(
        l,
        { top: '0%', opacity: 1 },
        { top: '100%', opacity: 0.9, duration: 0.72, ease: 'power3.out', onComplete: () => window.gsap.set(l, { opacity: 0 }) }
      );
    }
  });
  playAudio('sfx-laser', 0.35);
  scanDoneTimer = setTimeout(onDone, reducedMotion ? 20 : 520);
}

btnMismatch?.addEventListener('click', () => {
  btnMismatch.classList.add('active');
  btnVerified?.classList.remove('active');
  if (rackBadge) rackBadge.textContent = 'SCANNING · ROUGE 999 CHECK';
  runLaserSweep(false, () => {
    hangers[1]?.classList.add('is-mismatch');
    verdictDrawer?.classList.add('is-fail');
    setVerdictMascot('./assets/closet-shocked.webp', 'is-mismatch-shake');
    if (rackBadge) rackBadge.textContent = 'REJECTED · HANGER #02 MISMATCH';
    if (verdictKicker) verdictKicker.textContent = 'C.L.O.S.E.T. REJECTION · ARCHIVE MISMATCH';
    if (verdictText) verdictText.textContent = '“You selected charcoal tailored trousers, yet your mirror selfie is giving me... sweatpants.”';
    if (verdictMeta) verdictMeta.innerHTML = 'VLM: FAIL (HANGER #02)<br/>COSINE: 0.41 &lt; 0.80';
    if (selfieTag) selfieTag.textContent = 'MISMATCH FLAGGED · ENTRY BLOCKED';
  });
});

btnVerified?.addEventListener('click', () => {
  btnVerified.classList.add('active');
  btnMismatch?.classList.remove('active');
  if (rackBadge) rackBadge.textContent = 'SCANNING · ATELIER EMERALD';
  runLaserSweep(true, () => {
    hangers.forEach((h, i) => setTimeout(() => h?.classList.add('is-verified'), reducedMotion ? 0 : i * 95));
    selfieFrame?.classList.add('is-blurred');
    playAudio('sfx-stamp', 0.55);
    verdictDrawer?.classList.add('is-pass');
    setVerdictMascot('./assets/closet-approving.webp', 'is-verified-nod');
    if (rackBadge) rackBadge.textContent = 'VERIFIED · 3 / 3 ARCHIVE MATCH';
    if (verdictKicker) verdictKicker.textContent = 'FIT-CHECK VERIFIED · READY FOR CLASH';
    if (verdictText) verdictText.textContent = '3/3 owned garments confirmed · Gemini Flash + FashionCLIP fallback.';
    if (verdictMeta) verdictMeta.innerHTML = 'VLM: GEMINI FLASH PASS<br/>COSINE: 0.89 (FALLBACK OK)';
    if (selfieTag) selfieTag.textContent = 'VERIFIED · BLUR_HEADS.PY ACTIVE';
  });
});

/* ==================== PAGE 11: CLASH ARENA (SINGLE THEME, CLEAN ELO) ==================== */
let eloA = 1000;
let eloB = 1000;

const flapA = Array.from(document.querySelectorAll('#flap-a .flap-digit'));
const flapB = Array.from(document.querySelectorAll('#flap-b .flap-digit'));
const deltaAEl = document.getElementById('delta-a');
const deltaBEl = document.getElementById('delta-b');
const contenderA = document.getElementById('contender-a');
const contenderB = document.getElementById('contender-b');

function renderFlap(digits, val) {
  const s = String(Math.max(0, Math.round(val))).padStart(4, '0');
  digits.forEach((el, i) => {
    if (el.textContent !== s[i]) {
      el.classList.remove('flipping');
      void el.offsetWidth;
      el.classList.add('flipping');
      setTimeout(() => { el.textContent = s[i]; }, reducedMotion ? 0 : 120);
    }
  });
}

function castVote(winner) {
  const expA = 1 / (1 + 10 ** ((eloB - eloA) / 400));
  const delta = Math.round(32 * ((winner === 'a' ? 1 : 0) - expA));
  eloA += delta;
  eloB -= delta;

  renderFlap(flapA, eloA);
  renderFlap(flapB, eloB);

  contenderA?.classList.toggle('is-winner', winner === 'a');
  contenderA?.classList.toggle('is-loser', winner === 'b');
  contenderB?.classList.toggle('is-winner', winner === 'b');
  contenderB?.classList.toggle('is-loser', winner === 'a');

  if (deltaAEl && deltaBEl) {
    deltaAEl.textContent = delta >= 0 ? `+${delta} ELO · WINNER` : `${delta} ELO`;
    deltaBEl.textContent = -delta >= 0 ? `+${-delta} ELO · WINNER` : `${-delta} ELO`;
    deltaAEl.className = `elo-delta ${delta >= 0 ? 'up' : 'down'}`;
    deltaBEl.className = `elo-delta ${-delta >= 0 ? 'up' : 'down'}`;
  }

  playAudio('sfx-crown', 0.45);
}

contenderA?.addEventListener('click', () => castVote('a'));
contenderB?.addEventListener('click', () => castVote('b'));

document.getElementById('btn-reset-elo')?.addEventListener('click', () => {
  eloA = 1000;
  eloB = 1000;
  renderFlap(flapA, 1000);
  renderFlap(flapB, 1000);
  contenderA?.classList.remove('is-winner', 'is-loser');
  contenderB?.classList.remove('is-winner', 'is-loser');
  if (deltaAEl) { deltaAEl.textContent = 'BASE ELO'; deltaAEl.className = 'elo-delta'; }
  if (deltaBEl) { deltaBEl.textContent = 'BASE ELO'; deltaBEl.className = 'elo-delta'; }
});

/* ==================== PAGE 12: MEET C.L.O.S.E.T. INTERACTIVE FUNCTIONS + WEATHER & DRESS ME WINDOWS ==================== */
const closetFnCards = Array.from(document.querySelectorAll('#closet-fn-grid .closet-fn-card'));
const closetFnImg = document.getElementById('closet-fn-img');
const closetFnTag = document.getElementById('closet-fn-tag');
const closetFnQuote = document.getElementById('closet-fn-quote');
const closet3dStage = document.getElementById('closet-3d-stage');
const deckCallBtn = document.getElementById('deck-closet-call-btn');
const deckCallMenu = document.getElementById('deck-closet-menu');

function selectClosetFn(idx, customTag = '', customQuote = '') {
  const card = closetFnCards[idx];
  if (!card) return;
  closetFnCards.forEach((c) => {
    const on = c === card;
    c.classList.toggle('is-active', on);
    c.setAttribute('aria-selected', String(on));
  });
  if (closetFnTag) closetFnTag.textContent = customTag || card.dataset.fnTag || '';
  if (closetFnQuote) closetFnQuote.textContent = customQuote || card.dataset.fnQuote || '';
  if (closetFnImg && card.dataset.fnImg) closetFnImg.src = card.dataset.fnImg;
  playAudio('sfx-click', 0.24);
}

function toggleClosetCallMenu(force) {
  if (!deckCallBtn || !deckCallMenu) return;
  const open = typeof force === 'boolean' ? force : deckCallMenu.hidden;
  deckCallMenu.hidden = !open;
  deckCallBtn.setAttribute('aria-expanded', String(open));
  if (closet3dStage) closet3dStage.dataset.called = open ? '1' : '0';
  playAudio('sfx-click', 0.25);
}

/* Interactive Weather & Forecast Modal */
const weatherModal = document.getElementById('weather-modal');
const weatherVoiceAudio = document.getElementById('weather-voice-audio');
const weatherIconEl = document.getElementById('deck-weather-icon');
const weatherTempEl = document.getElementById('deck-weather-temp');
const weatherLocEl = document.getElementById('deck-weather-loc');
const weatherLineEl = document.getElementById('deck-weather-line');
const weatherPicksEl = document.getElementById('deck-weather-picks');
const weatherHandoffEl = document.getElementById('deck-weather-handoff');
const btnWeatherMute = document.getElementById('btn-weather-mute');
let weatherMuted = false;
let activeWeatherKey = 'cold';

const WEATHER_PRESETS = {
  cold: {
    temp: '14°C',
    loc: 'Hsinchu · Clear · 18 km/h wind',
    icon: './assets/weather/icons/sunny-wind.webp',
    alt: 'Clear and brisk',
    audio: './assets/weather/weather_cold_ok.mp3',
    line: '“Winter is coming, honey, and the wind is disrespectful. Layer this jacket over your top before you freeze to death.”',
    picks: [
      { img: './assets/garment-03_coat.webp', name: 'Charcoal Coat' },
      { img: './assets/garment-05_shirt.webp', name: 'Ivory Shirt' },
      { img: './assets/garment-04_trousers.webp', name: 'Tailored Trousers' },
      { img: './assets/garment-06_loafers.webp', name: 'Leather Loafers' },
    ],
  },
  rain: {
    temp: '17°C',
    loc: 'Hsinchu · Light rain · 4.2 mm',
    icon: './assets/weather/icons/light-rain.webp',
    alt: 'Light rain',
    audio: './assets/weather/weather_rain_ok.mp3',
    line: '“It’s pouring outside, darling, and we are NOT doing wet-dog chic. Grab this outerwear and closed shoes—consider it a fashion forecast.”',
    picks: [
      { img: './assets/clean-jacket.webp', name: 'Weather Jacket' },
      { img: './assets/garment-01_blazer.webp', name: 'Velvet Blazer' },
      { img: './assets/garment-04_trousers.webp', name: 'Charcoal Trousers' },
      { img: './assets/clean-boots.webp', name: 'Rain Boots' },
    ],
  },
  hot: {
    temp: '31°C',
    loc: 'Hsinchu · Clear · 6 km/h wind',
    icon: './assets/weather/icons/sunny.webp',
    alt: 'Warm and sunny',
    audio: './assets/weather/weather_hot_ok.mp3',
    line: '“Thirty-one degrees and blazing. Some like it hot, darling, I prefer breathable. Throw on this light fit and survive.”',
    picks: [
      { img: './assets/garment-02_slip_dress.webp', name: 'Silk Slip Dress' },
      { img: './assets/clean-tee.webp', name: 'Breathable Tee' },
      { img: './assets/garment-06_loafers.webp', name: 'Leather Loafers' },
    ],
  },
};

function playWeatherVoice(src) {
  if (!weatherVoiceAudio || weatherMuted || !src) return;
  weatherVoiceAudio.pause();
  weatherVoiceAudio.src = src;
  weatherVoiceAudio.volume = 0.88;
  weatherVoiceAudio.currentTime = 0;
  weatherVoiceAudio.play().catch(() => {});
}

function renderWeatherPreset(key, shouldSpeak = false) {
  const preset = WEATHER_PRESETS[key] || WEATHER_PRESETS.cold;
  activeWeatherKey = key;
  document.querySelectorAll('#deck-weather-presets .deck-weather-pill').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.weatherPreset === key);
  });
  if (weatherIconEl) { weatherIconEl.src = preset.icon; weatherIconEl.alt = preset.alt; }
  if (weatherTempEl) weatherTempEl.textContent = preset.temp;
  if (weatherLocEl) weatherLocEl.textContent = preset.loc;
  if (weatherLineEl) weatherLineEl.textContent = preset.line;
  if (weatherPicksEl) {
    weatherPicksEl.innerHTML = preset.picks
      .map((p) => `<li class="deck-weather-pick"><img src="${p.img}" alt="${p.name}" /><span>${p.name}</span></li>`)
      .join('');
  }
  if (weatherHandoffEl) { weatherHandoffEl.hidden = true; weatherHandoffEl.textContent = ''; }
  if (shouldSpeak) playWeatherVoice(preset.audio);
}

function openWeatherModal() {
  toggleClosetCallMenu(false);
  closeDressModal();
  selectClosetFn(0);
  renderWeatherPreset(activeWeatherKey, true);
  weatherModal?.classList.add('open');
}

function closeWeatherModal() {
  weatherModal?.classList.remove('open');
  if (weatherVoiceAudio) { weatherVoiceAudio.pause(); weatherVoiceAudio.currentTime = 0; }
}

document.querySelectorAll('#deck-weather-presets .deck-weather-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    playAudio('sfx-click', 0.2);
    renderWeatherPreset(btn.dataset.weatherPreset || 'cold', true);
  });
});
document.getElementById('btn-weather-replay')?.addEventListener('click', () => {
  weatherMuted = false;
  if (btnWeatherMute) btnWeatherMute.setAttribute('aria-pressed', 'false');
  playWeatherVoice((WEATHER_PRESETS[activeWeatherKey] || WEATHER_PRESETS.cold).audio);
});
btnWeatherMute?.addEventListener('click', () => {
  weatherMuted = !weatherMuted;
  btnWeatherMute.setAttribute('aria-pressed', String(weatherMuted));
  if (weatherMuted && weatherVoiceAudio) weatherVoiceAudio.pause();
  else playWeatherVoice((WEATHER_PRESETS[activeWeatherKey] || WEATHER_PRESETS.cold).audio);
});
document.getElementById('btn-weather-wear')?.addEventListener('click', () => {
  playAudio('sfx-stamp', 0.55);
  if (weatherHandoffEl) {
    weatherHandoffEl.textContent = 'Pre-loaded onto Verify Fit rack → Style Diary or Clash (shoes included)';
    weatherHandoffEl.hidden = false;
  }
});
document.getElementById('close-weather-modal')?.addEventListener('click', closeWeatherModal);
weatherModal?.addEventListener('click', (e) => { if (e.target === weatherModal) closeWeatherModal(); });

/* Interactive Stitched-Leather Dress Me Modal */
const dressModal = document.getElementById('dress-me-modal');
const dressSlotsEl = document.getElementById('deck-dress-slots');
const dressFootEl = document.getElementById('deck-dress-foot');

const DRESS_POOL = [
  [
    { name: 'Velvet Blazer', meta: 'Outerwear · Burgundy', img: './assets/garment-01_blazer.webp', isShoe: false },
    { name: 'Charcoal Coat', meta: 'Outerwear · Charcoal', img: './assets/garment-03_coat.webp', isShoe: false },
    { name: 'Studio Jacket', meta: 'Outerwear · Olive', img: './assets/clean-jacket.webp', isShoe: false },
  ],
  [
    { name: 'Ivory Poplin Shirt', meta: 'Top · Ivory', img: './assets/garment-05_shirt.webp', isShoe: false },
    { name: 'Silk Slip Dress', meta: 'Dress · Champagne', img: './assets/garment-02_slip_dress.webp', isShoe: false },
    { name: 'Atelier Studio Tee', meta: 'Top · White', img: './assets/clean-tee.webp', isShoe: false },
  ],
  [
    { name: 'Charcoal Trousers', meta: 'Bottom · Charcoal', img: './assets/garment-04_trousers.webp', isShoe: false },
    { name: 'Tailored Overcoat', meta: 'Outerwear · Charcoal', img: './assets/garment-03_coat.webp', isShoe: false },
    { name: 'Atelier Studio Jacket', meta: 'Outerwear · Olive', img: './assets/clean-jacket.webp', isShoe: false },
  ],
  [
    { name: 'Leather Loafers', meta: 'Shoes · Espresso', img: './assets/garment-06_loafers.webp', isShoe: true },
    { name: 'Atelier Boots', meta: 'Shoes · Noir', img: './assets/clean-boots.webp', isShoe: true },
  ],
];

const dressState = {
  indices: [0, 0, 0, 0],
  locked: [false, false, false, false],
};
const DRESS_SCORES = [92, 88, 90, 86, 94];

function renderDressBoard(shuffledSlots = []) {
  if (!dressSlotsEl) return;
  const shuffleSet = new Set(shuffledSlots);
  dressSlotsEl.innerHTML = DRESS_POOL.map((pool, slotIdx) => {
    const item = pool[dressState.indices[slotIdx] % pool.length];
    const locked = dressState.locked[slotIdx];
    const swing = shuffleSet.has(slotIdx) ? ' is-shuffling' : '';
    const visual = item.isShoe
      ? `<div class="deck-dress-shoe-stage${swing}"><div class="deck-dress-photo is-shoe"><img src="${item.img}" alt="${item.name}" /></div><span class="deck-dress-shelf" aria-hidden="true"></span></div>`
      : `<div class="deck-dress-hang${swing}"><img class="deck-dress-hanger" src="./assets/hanger.webp" alt="" aria-hidden="true" /><div class="deck-dress-photo"><img src="${item.img}" alt="${item.name}" /></div></div>`;
    return `<li class="deck-dress-slot${locked ? ' is-locked' : ''}">
      <button type="button" class="deck-dress-lock${locked ? ' is-locked' : ''}" data-dress-lock="${slotIdx}" aria-pressed="${locked}">
        <span class="lbl-lock">Lock</span>
        <img class="deck-dress-lock-img is-locked-img" src="./assets/dress/toggle-locked.webp" alt="" aria-hidden="true" />
        <img class="deck-dress-lock-img is-unlocked-img" src="./assets/dress/toggle-unlocked.webp" alt="" aria-hidden="true" />
        <span class="lbl-unlock">Unlocked</span>
      </button>
      ${visual}
      <strong class="deck-dress-name">${item.name}</strong>
      <small class="deck-dress-meta">${item.meta}</small>
    </li>`;
  }).join('');

  dressSlotsEl.querySelectorAll('[data-dress-lock]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const i = Number(btn.dataset.dressLock);
      dressState.locked[i] = !dressState.locked[i];
      playAudio('sfx-click', 0.22);
      renderDressBoard();
    });
  });

  if (dressFootEl && !dressFootEl.classList.contains('is-confirmed')) {
    const sum = dressState.indices.reduce((a, b) => a + b, 0);
    const score = DRESS_SCORES[sum % DRESS_SCORES.length];
    const lockedCount = dressState.locked.filter(Boolean).length;
    dressFootEl.textContent = `${lockedCount ? `${lockedCount} locked · ` : ''}Atelier Score: ${score}% Harmony · Ready for ‘90s Retro’`;
  }
}

function openDressModal() {
  toggleClosetCallMenu(false);
  closeWeatherModal();
  selectClosetFn(0);
  if (dressFootEl) dressFootEl.classList.remove('is-confirmed');
  renderDressBoard();
  dressModal?.classList.add('open');
}

function closeDressModal() {
  dressModal?.classList.remove('open');
}

document.getElementById('btn-deck-dress-shuffle')?.addEventListener('click', () => {
  if (dressFootEl) dressFootEl.classList.remove('is-confirmed');
  const unlocked = dressState.locked.map((l, i) => (l ? -1 : i)).filter((i) => i >= 0);
  if (!unlocked.length) {
    playAudio('sfx-click', 0.2);
    if (dressFootEl) dressFootEl.textContent = 'All pieces are locked — unlock a piece to shuffle, darling.';
    return;
  }
  unlocked.forEach((i) => {
    dressState.indices[i] = (dressState.indices[i] + 1) % DRESS_POOL[i].length;
  });
  playAudio('sfx-click', 0.28);
  renderDressBoard(unlocked);
});

document.getElementById('btn-deck-dress-lockin')?.addEventListener('click', () => {
  playAudio('sfx-stamp', 0.58);
  if (dressFootEl) {
    dressFootEl.classList.add('is-confirmed');
    dressFootEl.textContent = 'Locked in! Pre-loaded onto Verify Fit rack → Style Diary or Clash';
  }
});

document.getElementById('close-dress-modal')?.addEventListener('click', closeDressModal);
dressModal?.addEventListener('click', (e) => { if (e.target === dressModal) closeDressModal(); });

closetFnCards.forEach((card, idx) => {
  card.addEventListener('click', (e) => {
    const pop = e.target?.closest?.('[data-open-modal]');
    if (pop) {
      e.stopPropagation();
      if (pop.dataset.openModal === 'dress') openDressModal();
      else if (pop.dataset.openModal === 'weather') openWeatherModal();
      return;
    }
    selectClosetFn(idx);
  });
  card.addEventListener('keydown', (e) => {
    if (e.target === card && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      selectClosetFn(idx);
    }
  });
});

deckCallBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  toggleClosetCallMenu();
});
document.querySelectorAll('#deck-closet-menu .deck-menu-item').forEach((item) => {
  item.addEventListener('click', () => {
    const modalKind = item.dataset.openModal;
    if (modalKind === 'dress') {
      openDressModal();
      return;
    }
    if (modalKind === 'weather') {
      openWeatherModal();
      return;
    }
    selectClosetFn(Number(item.dataset.fnIndex || 0), item.dataset.customTag || '', item.dataset.customQuote || '');
    toggleClosetCallMenu(false);
  });
});
document.addEventListener('click', (e) => {
  if (deckCallMenu && !deckCallMenu.hidden && !e.target.closest?.('#deck-call-wrap, #closet-3d-stage')) {
    toggleClosetCallMenu(false);
  }
});

const playClosetQuip = () => playAudio('closet-quip-audio', 0.85);
document.getElementById('btn-closet-voice')?.addEventListener('click', playClosetQuip);
closet3dStage?.addEventListener('click', playClosetQuip);

/* ==================== PAGE 13: LIVING 4-LAYER ARCHITECTURE MACHINE ==================== */
const machineNodes = Array.from(document.querySelectorAll('#machine-stage .machine-node'));
const machinePipes = [0, 1, 2].map((i) => document.getElementById(`pipe-${i}`));
const machineLeds = [0, 1, 2, 3].map((i) => document.getElementById(`led-${i}`));
const machineFoots = [0, 1, 2, 3].map((i) => document.getElementById(`mfoot-${i}`));
const machineTraceText = document.getElementById('machine-trace-text');
const traceBtns = Array.from(document.querySelectorAll('#machine-trace-btns .aura-btn'));

const MACHINE_TRACES = {
  upload: {
    foots: ['POST /items/tidy-image', 'images.py + COIN GATE', 'gemini-2.5-flash-image', 'STORAGE + wardrobe_items'],
    steps: [
      'REGENERATE · LAYER 01 BROWSER — Streams uploaded garment photo with JWT.',
      'REGENERATE · LAYER 02 FASTAPI — <8 MB check, EXIF strip, spends 1 Clean Fit Coin.',
      'REGENERATE · LAYER 03 AI VISION — Paid Gemini Image API regenerates 3:4 garment + flood-fill alpha strip.',
      'REGENERATE · LAYER 04 SUPABASE — Stores studio WebP & original photo_url; errors refund coin.',
    ],
  },
  verify: {
    foots: ['SELECT 2–10 GARMENTS', 'OWNERSHIP JWT CHECK', 'GEMINI VLM + BLUR_HEADS', 'aura_submit_verified_entry()'],
    steps: [
      'FIT-CHECK · LAYER 01 BROWSER — Selects 2–10 pieces + mirror selfie (Clash or Diary).',
      'FIT-CHECK · LAYER 02 FASTAPI — Verifies server-side garment ownership.',
      'FIT-CHECK · LAYER 03 AI VISION — Gemini VLM + FashionCLIP fallback + YuNet head-blur.',
      'FIT-CHECK · LAYER 04 SUPABASE — aura_submit_verified_entry() queues verified Clash fit.',
    ],
  },
  vote: {
    foots: ['CLICK LEATHER VOTE', 'POST /clash/vote', 'BLURRED PAIR SERVED', 'aura_cast_vote() ELO'],
    steps: [
      'ELO VOTE · LAYER 01 BROWSER — Picks winning mirror + optional Critique Chip.',
      'ELO VOTE · LAYER 02 FASTAPI — Enforces 7-day history window & daily cap.',
      'ELO VOTE · LAYER 03 AI VISION — Serves head-blurred pairs for craft-only judging.',
      'ELO VOTE · LAYER 04 SUPABASE — Atomic zero-sum Elo + pg_cron 60s settle.',
    ],
  },
};

let currentTraceKey = 'upload';
let machineLayer = 0;
let machineTimer = null;

function setMachineLayer(idx, firePipe = false) {
  machineLayer = idx % 4;
  const tr = MACHINE_TRACES[currentTraceKey];
  machineNodes.forEach((n, i) => {
    const active = i === machineLayer;
    n.classList.toggle('is-active', active);
    if (machineLeds[i]) machineLeds[i].textContent = active ? 'ACTIVE' : i < machineLayer ? 'DONE' : 'READY';
    if (machineFoots[i] && tr?.foots[i]) machineFoots[i].textContent = tr.foots[i];
  });
  if (machineTraceText && tr?.steps[machineLayer]) {
    machineTraceText.textContent = tr.steps[machineLayer];
  }
  if (firePipe && machineLayer > 0) {
    const p = machinePipes[machineLayer - 1];
    if (p) {
      p.classList.remove('pulsing');
      void p.offsetWidth;
      p.classList.add('pulsing');
    }
  }
}

function runTraceSequence(key) {
  currentTraceKey = key;
  traceBtns.forEach((b) => {
    const on = b.dataset.trace === key;
    b.classList.toggle('aura-btn--crimson', on);
    b.classList.toggle('active', on);
  });
  setMachineLayer(0, false);
  playAudio('sfx-click', 0.25);
  if (machineTimer) clearInterval(machineTimer);
  machineTimer = setInterval(() => {
    if (!document.hidden && acts[activeAct]?.id === 's11') {
      setMachineLayer((machineLayer + 1) % 4, true);
    }
  }, 2100);
}

machineNodes.forEach((n) => {
  n.addEventListener('click', () => {
    const idx = Number(n.dataset.layer || 0);
    setMachineLayer(idx, idx > 0);
    playAudio('sfx-click', 0.25);
  });
});
traceBtns.forEach((b) => b.addEventListener('click', () => runTraceSequence(b.dataset.trace || 'upload')));

if (!reducedMotion) {
  runTraceSequence('upload');
} else {
  setMachineLayer(0, false);
}

/* ==================== PAGE 15 (NICE TO HAVE): VELVET TRAY TILT & CABINET TOGGLE ==================== */
if (!reducedMotion) {
  document.querySelectorAll('#badges-grid .medal-slot').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
      card.style.transform = `perspective(520px) rotateY(${((x - 0.5) * 14).toFixed(2)}deg) rotateX(${((0.5 - y) * 14).toFixed(2)}deg)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
}

const btnShowTray = document.getElementById('btn-show-tray');
const btnShowCab = document.getElementById('btn-show-cab');
const viewTray = document.getElementById('view-velvet-tray');
const viewCab = document.getElementById('view-winners-cab');

btnShowTray?.addEventListener('click', () => {
  btnShowTray.classList.add('aura-btn--crimson', 'active');
  btnShowCab?.classList.remove('aura-btn--crimson', 'active');
  if (viewTray) viewTray.style.display = 'flex';
  if (viewCab) viewCab.style.display = 'none';
});
btnShowCab?.addEventListener('click', () => {
  btnShowCab.classList.add('aura-btn--crimson', 'active');
  btnShowTray?.classList.remove('aura-btn--crimson', 'active');
  if (viewTray) viewTray.style.display = 'none';
  if (viewCab) viewCab.style.display = 'grid';
});

/* Page 16 AR Outfit Try-On Concept Switcher */
const arMirrorImg = document.getElementById('ar-mirror-img');
const arScanLine = document.getElementById('ar-scan-line');
const arHudChip = document.getElementById('ar-hud-chip');
const arFitBtns = Array.from(document.querySelectorAll('#s10 .ar-fit-btn'));

arFitBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    arFitBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
    const nextSrc = btn.dataset.arImg;
    const nextHud = btn.dataset.arHud;
    if (arMirrorImg && nextSrc) arMirrorImg.src = nextSrc;
    if (arHudChip && nextHud) arHudChip.textContent = nextHud;
    if (arScanLine && !reducedMotion) {
      arScanLine.classList.remove('is-sweeping');
      void arScanLine.offsetWidth;
      arScanLine.classList.add('is-sweeping');
    }
    playAudio('sfx-shimmer', 0.35);
  });
});

/* ==================== PAGE 14: LIVE VIP QR CODE ==================== */
function renderQr() {
  const host = document.getElementById('vip-qr');
  if (!host || typeof window.qrcode !== 'function') return;
  const qr = window.qrcode(0, 'M');
  qr.addData('https://aura-fit-clash.onrender.com');
  qr.make();
  host.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0 });
}

/* ==================== SECRET JUDGE LENSES (V, S) & LIVE DEMO PORTAL (L) ==================== */
const lensV = document.getElementById('lens-vision');
const lensS = document.getElementById('lens-systems');
const livePortal = document.getElementById('live-portal');
const portalIframe = document.getElementById('portal-iframe');
const btnLensV = document.getElementById('btn-lens-v');
const btnLensS = document.getElementById('btn-lens-s');
const btnPortalL = document.getElementById('btn-portal-l');

function toggleLens(which) {
  const isV = which === 'v';
  const target = isV ? lensV : lensS;
  const other = isV ? lensS : lensV;
  const willOpen = !target?.classList.contains('open');
  other?.classList.remove('open');
  other?.setAttribute('aria-hidden', 'true');
  target?.classList.toggle('open', willOpen);
  target?.setAttribute('aria-hidden', String(!willOpen));
  btnLensV?.classList.toggle('active-v', isV && willOpen);
  btnLensS?.classList.toggle('active-s', !isV && willOpen);
}

function togglePortal(force) {
  const willOpen = typeof force === 'boolean' ? force : !livePortal?.classList.contains('open');
  livePortal?.classList.toggle('open', willOpen);
  btnPortalL?.classList.toggle('active-l', willOpen);
  if (willOpen && portalIframe && !portalIframe.getAttribute('src')) {
    portalIframe.src = portalIframe.dataset.src || 'https://aura-fit-clash.onrender.com';
  }
}

btnLensV?.addEventListener('click', () => toggleLens('v'));
btnLensS?.addEventListener('click', () => toggleLens('s'));
document.getElementById('close-lens-v')?.addEventListener('click', () => toggleLens('v'));
document.getElementById('close-lens-s')?.addEventListener('click', () => toggleLens('s'));
btnPortalL?.addEventListener('click', () => togglePortal());
document.getElementById('btn-finale-portal')?.addEventListener('click', () => togglePortal(true));
document.getElementById('close-portal')?.addEventListener('click', () => togglePortal(false));

/* Keyboard Choreography */
window.addEventListener('keydown', (e) => {
  if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
  const k = e.key.toLowerCase();

  if (k === 'escape') {
    lensV?.classList.remove('open');
    lensS?.classList.remove('open');
    btnLensV?.classList.remove('active-v');
    btnLensS?.classList.remove('active-s');
    togglePortal(false);
    closePoster();
    closeLoreFilm();
    closeWeatherModal();
    closeDressModal();
    closePowerPanel();
    toggleClosetCallMenu(false);
    return;
  }

  // While any board modal, full lore film, or poster lightbox is open, block slide jumps
  if (weatherModal?.classList.contains('open') || dressModal?.classList.contains('open')) {
    return;
  }
  if (loreModal?.classList.contains('open')) {
    if (k === ' ') {
      e.preventDefault();
      if (loreFullVideo?.paused) loreFullVideo.play().then(syncLoreModalButtons).catch(syncLoreModalButtons);
      else { loreFullVideo?.pause(); syncLoreModalButtons(); }
    }
    return;
  }
  if (posterModal?.classList.contains('open')) {
    if (k === 'arrowright') { e.preventDefault(); stepPoster(1); }
    else if (k === 'arrowleft') { e.preventDefault(); stepPoster(-1); }
    return;
  }
  if (k === 'v') { e.preventDefault(); toggleLens('v'); return; }
  if (k === 's') { e.preventDefault(); toggleLens('s'); return; }
  if (k === 'l') { e.preventDefault(); togglePortal(); return; }

  if (['1', '2', '3', '4'].includes(k)) {
    selectPower(Number(k));
    if (activeAct !== 6) jumpToAct(6);
    return;
  }

  if (activeAct === 0 && !curtainsOpened && ['enter', ' ', 'arrowright', 'arrowdown', 'pagedown'].includes(k)) {
    e.preventDefault();
    openCurtains();
    return;
  }

  if (activeAct === 2 && !summonsPlayedOnce && ['enter', ' '].includes(k)) {
    e.preventDefault();
    triggerSummons();
    return;
  }

  if (['arrowdown', 'pagedown', 'arrowright', ' '].includes(k)) {
    e.preventDefault();
    stepNext();
  } else if (['arrowup', 'pageup', 'arrowleft'].includes(k)) {
    e.preventDefault();
    stepPrev();
  }
});

/* ==================== Boot ==================== */
function boot() {
  initEmbers();
  renderQr();
  window.addEventListener('load', renderQr);
  setHookStep(0);
  const hashId = location.hash ? location.hash.slice(1) : '';
  const target = hashId ? document.getElementById(hashId) : null;
  if (target && target.classList.contains('act')) {
    const idx = Number(target.dataset.idx || 0);
    target.scrollIntoView({ behavior: 'instant', block: 'start' });
    updateActUI(idx);
  } else {
    updateActUI(0);
  }
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
})();
