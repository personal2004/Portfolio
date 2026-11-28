/* Kowsalya M portfolio: motion layer (GSAP + ScrollTrigger + Lenis + Howler).
   Content is fully visible without this file; everything here is progressive enhancement. */
(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  const D = document.documentElement, reading = D.dataset.read === '1';
  const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };

  /* ---------- Howler: soft, professional sound. ON by default; visitors can switch it off from the bottom bar.
     Browsers only allow audio after the first click, tap or key press, so the ambient pad starts then. ---------- */
  const H5 = location.protocol === 'file:';   // WebAudio when hosted (low latency); HTML5 audio when opened from disk
  let on = !reading && store.get('snd') !== '0', ambOn = false, tick, amb, NOTES = [], last = -1;
  if (window.Howl) {
    tick = new Howl({ src: ['sounds/tick.wav'], volume: .08, html5: H5 });
    amb = new Howl({ src: ['sounds/ambient.wav'], volume: 0, loop: true, html5: true });
    NOTES = [1, 2, 3, 4, 5, 6].map(n => new Howl({ src: [`sounds/n${n}.wav`], volume: .3, html5: H5 }));
  }
  const play = h => on && h && h.play();
  const note = () => { if (!on || !NOTES.length) return; let i; do { i = Math.random() * NOTES.length | 0; } while (i === last); last = i; NOTES[i].play(); };
  const sb = $('#snd');
  const label = () => { if (sb) { sb.setAttribute('aria-pressed', on); sb.textContent = on ? 'Sound on' : 'Sound off'; } };
  const startAmb = () => { if (!amb || !on) return; ambOn = true; if (!amb.playing()) amb.play(); amb.fade(amb.volume(), .1, 2000); };
  const stopAmb = () => { if (!amb) return; amb.fade(amb.volume(), 0, 700); setTimeout(() => !on && amb.pause(), 750); };
  label();
  sb && sb.addEventListener('click', () => { on = !on; store.set('snd', on ? '1' : '0'); label(); if (on) { startAmb(); note(); } else stopAmb(); });
  addEventListener('pointerdown', e => { if (!e.target.closest('#snd')) note(); }, { passive: true });
  const first = () => { if (!ambOn) startAmb(); removeEventListener('pointerdown', first); removeEventListener('keydown', first); };
  addEventListener('pointerdown', first); addEventListener('keydown', first);
  if (fine) $$('.col,.card,.prog>div,.stats div').forEach(e => e.addEventListener('mouseenter', () => play(tick)));

  /* ---------- Reading mode ---------- */
  const rd = $('#rd');
  if (rd) {
    rd.setAttribute('aria-pressed', reading); rd.textContent = reading ? 'Reading mode: on' : 'Reading mode';
    rd.addEventListener('click', () => { try { localStorage.rd = reading ? '0' : '1'; } catch (e) {} location.reload(); });
  }
  /* soft spotlight that follows the pointer on cards */
  if (fine) $$('.col,.card,.role,.prog>div').forEach(e => e.addEventListener('pointermove', ev => {
    const r = e.getBoundingClientRect(); e.style.setProperty('--mx', ev.clientX - r.left + 'px'); e.style.setProperty('--my', ev.clientY - r.top + 'px');
  }));

  /* ---------- 3D skills sphere: spins on its own, drag to turn it ---------- */
  const ob = $('#orbit');
  if (ob && !reading) {
    const W = ['JavaScript', 'TypeScript', 'Python', 'React.js', 'Next.js', 'Node.js', 'Express.js', 'MongoDB', 'HTML', 'CSS', 'Machine Learning', 'Deep Learning', 'RAG', 'Agentic AI', 'Git', 'GitHub', 'MERN Stack', 'Training'];
    const els = W.map(t => { const e = document.createElement('span'); e.textContent = t; ob.appendChild(e); return e; });
    const n = W.length, P = W.map((_, i) => { const y = 1 - i / (n - 1) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
    let ay = .006, ax = .002, tay = .006, tax = .002, drag = false, px = 0, py = 0, R = 0, vis = true;
    const size = () => { R = ob.clientWidth * .4; }; size(); addEventListener('resize', size);
    const frame = () => {
      const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
      P.forEach((p, i) => {
        const x1 = p[0] * cy + p[2] * sy, z1 = -p[0] * sy + p[2] * cy, y1 = p[1] * cx - z1 * sx, z2 = p[1] * sx + z1 * cx, l = Math.hypot(x1, y1, z2) || 1;
        p[0] = x1 / l; p[1] = y1 / l; p[2] = z2 / l;
        const d = (p[2] + 1) / 2, e = els[i];
        e.style.transform = `translate(-50%,-50%) translate(${p[0] * R}px,${p[1] * R}px) scale(${.62 + .5 * d})`;
        e.style.opacity = .3 + .7 * d; e.style.zIndex = Math.round(d * 10);
      });
    };
    frame();
    if (!reduce) {
      new IntersectionObserver(en => { vis = en[0].isIntersecting; }).observe(ob);
      ob.addEventListener('pointerdown', e => { drag = true; px = e.clientX; py = e.clientY; ob.setPointerCapture(e.pointerId); });
      ob.addEventListener('pointermove', e => { if (!drag) return; ay = (e.clientX - px) * .005; ax = -(e.clientY - py) * .005; px = e.clientX; py = e.clientY; });
      ob.addEventListener('pointerup', () => { drag = false; });
      ob.addEventListener('pointerenter', () => { tay = .0025; tax = .001; });
      ob.addEventListener('pointerleave', () => { tay = .006; tax = .002; });
      const loop = () => { requestAnimationFrame(loop); if (!vis || document.hidden) return; if (!drag) { ay += (tay - ay) * .05; ax += (tax - ax) * .05; } frame(); };
      loop();
    }
  }

  if (!window.gsap || reduce || reading) return;
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Lenis smooth scroll, driven by the GSAP ticker ---------- */
  let lenis;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: .1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href'), t = id.length > 1 && $(id);
      if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -70, duration: 1.6 }); }
    }));
  }

  /* ---------- Hero intro + scroll-out ---------- */
  const h1 = $('h1');
  h1.innerHTML = h1.textContent.trim().split(/\s+/).map(w => `<span class="w"><span>${w}</span></span>`).join(' ');
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.from('.w>span', { yPercent: 115, duration: 1.2, stagger: .07, delay: .1 })
    .from('.hero .badge,.hero .cta', { y: 26, opacity: 0, duration: .9, stagger: .12, clearProps: 'all' }, .45)
    .from('.frame', { y: 70, opacity: 0, scale: .94, duration: 1.3, clearProps: 'transform,opacity' }, .3)
    .from('.chip', { scale: .5, opacity: 0, duration: .8, stagger: .2, ease: 'back.out(2)', clearProps: 'transform,opacity' }, 1.1);
  /* React Bits-style effects: gradient words in the headline, blur-in words in the intro */
  $$('.w').slice(-3).forEach(w => w.classList.add('gt'));
  const lede = $('.hero .lede');
  lede.innerHTML = lede.textContent.trim().split(/\s+/).map(w => `<span class="bw">${w}</span>`).join(' ');
  gsap.set('.bw', { opacity: 0, y: 12, filter: 'blur(8px)' });
  tl.to('.bw', { opacity: 1, y: 0, filter: 'blur(0px)', duration: .7, stagger: .03, ease: 'power2.out', clearProps: 'filter,transform' }, .55);
  gsap.fromTo('.photo img', { scale: 1.06, yPercent: 0 }, { yPercent: 2, ease: 'none',
    scrollTrigger: { trigger: '.photo', scrub: true, start: 'top bottom', end: 'bottom top' } });
  gsap.to('.hero>.wrap:first-child', { y: -90, opacity: .15, scale: .97, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* ---------- Scroll progress + chapter indicator ---------- */
  gsap.to('#bar', { scaleX: 1, ease: 'none', scrollTrigger: { scrub: .2, start: 0, end: 'max' } });
  const chap = $('#chap'), cn = $('b', chap), ct = $('span', chap);
  [['top', 'Intro'], ['colleges', 'Colleges'], ['programs', 'Training'], ['experience', 'Experience'], ['projects', 'Projects'], ['skills', 'Skills'], ['contact', 'Contact']]
    .forEach(([id, name], i) => ScrollTrigger.create({ trigger: '#' + id, start: 'top 55%', end: 'bottom 55%',
      onToggle: s => { if (s.isActive) gsap.to(chap, { opacity: 0, y: 6, duration: .2, onComplete: () => {
        cn.textContent = String(i + 1).padStart(2, '0'); ct.textContent = name; gsap.to(chap, { opacity: 1, y: 0, duration: .3 }); } }); } }));

  /* ---------- Headlines light up word by word as you scroll ---------- */
  $$('.head h2,.contact h2').forEach(h => {
    h.innerHTML = h.textContent.trim().split(/\s+/).map(w => `<span class="wd">${w}</span>`).join(' ');
    gsap.fromTo($$('.wd', h), { opacity: .12 }, { opacity: 1, stagger: .12, ease: 'none',
      scrollTrigger: { trigger: h, start: 'top 85%', end: 'top 35%', scrub: true } });
  });

  /* ---------- Count-up stats ---------- */
  $$('.stats b').forEach(el => {
    const txt = el.textContent, m = txt.match(/\d+/); if (!m) return;
    const o = { v: 0 };
    gsap.to(o, { v: +m[0], duration: 1.8, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      onUpdate: () => { el.textContent = txt.replace(m[0], Math.round(o.v)); } });
  });

  /* ---------- 3D tilt reveals ---------- */
  const items = '.col,.card,.role';
  gsap.set(items, { opacity: 0, y: 50, rotationX: -18, transformPerspective: 800, transformOrigin: '50% 100%' });
  ScrollTrigger.batch(items, { start: 'top 92%', once: true,
    onEnter: b => gsap.to(b, { opacity: 1, y: 0, rotationX: 0, duration: 1, stagger: .07, ease: 'power3.out', clearProps: 'transform,opacity' }) });

  /* ---------- Team photo settles in as it scrolls into view ---------- */
  gsap.from('.team img', { scale: 1.14, duration: 1.8, ease: 'power3.out', clearProps: 'transform',
    scrollTrigger: { trigger: '.team', start: 'top 88%', once: true } });

  /* ---------- 3D tilt on project cards ---------- */
  if (fine) $$('.card:not(.feat)').forEach(c => {
    const rx = gsap.quickTo(c, 'rotationX', { duration: .5, ease: 'power3' }), ry = gsap.quickTo(c, 'rotationY', { duration: .5, ease: 'power3' });
    c.addEventListener('pointerenter', () => gsap.set(c, { transformPerspective: 900 }));
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - .5) * 12); rx(-((e.clientY - r.top) / r.height - .5) * 12); });
    c.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });

  /* ---------- Programs: pinned horizontal scroll on desktop, simple reveal on mobile ---------- */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    const sec = $('#programs'), prog = $('.prog', sec);
    sec.classList.add('hz');
    const pad = () => (innerWidth - Math.min(1120, innerWidth - 40)) / 2;
    const dist = () => Math.max(0, prog.scrollWidth - innerWidth + pad() * 2);
    gsap.to(prog, { x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: sec, pin: true, scrub: 1, start: 'top top', end: () => '+=' + dist(), invalidateOnRefresh: true, anticipatePin: 1 } });
    return () => sec.classList.remove('hz');
  });
  mm.add('(max-width: 899px)', () => {
    gsap.set('.prog>div', { opacity: 0, y: 36 });
    ScrollTrigger.batch('.prog>div', { start: 'top 92%', once: true,
      onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: .8, stagger: .08, clearProps: 'transform,opacity' }) });
  });

  /* ---------- Scroll-velocity skew on card grids + skills strip speed-up ---------- */
  const skewSet = gsap.quickSetter('.cols,.three', 'skewY', 'deg');
  const tr = $('#track'); let sv = 0, mq;
  if (tr) {
    tr.style.animation = 'none';
    mq = gsap.to(tr, { xPercent: -50, duration: 40, ease: 'none', repeat: -1 });
    $('.mq').addEventListener('mouseenter', () => mq.pause());
    $('.mq').addEventListener('mouseleave', () => mq.resume());
  }
  gsap.ticker.add(() => {
    const v = lenis ? lenis.velocity : 0;
    sv += (gsap.utils.clamp(-3, 3, -v * .12) - sv) * .1; skewSet(sv);
    if (mq) mq.timeScale(gsap.utils.interpolate(mq.timeScale(), 1 + Math.min(Math.abs(v), 25) * .4, .08));
  });

  /* ---------- Magnetic buttons ---------- */
  if (fine) $$('.btn').forEach(b => {
    const x = gsap.quickTo(b, 'x', { duration: .4, ease: 'power3' }), y = gsap.quickTo(b, 'y', { duration: .4, ease: 'power3' });
    b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .25); y((e.clientY - r.top - r.height / 2) * .35); });
    b.addEventListener('mouseleave', () => { x(0); y(0); });
  });

  /* ---------- Magical butterfly cursor: glowing, flaps faster as you move, and leaves sparkling fairy dust ---------- */
  const cur = $('#cur');
  if (fine && cur) {
    const st = $('.st', cur), tag = $('.cd', cur), lab = $('.cl', cur), dc = $('#dust'), c2 = dc.getContext('2d');
    D.classList.add('hascur');
    const fitD = () => { dc.width = innerWidth; dc.height = innerHeight; }; fitD(); addEventListener('resize', fitD); dc.style.display = 'block';
    const tx = gsap.quickSetter(tag, 'x', 'px'), ty = gsap.quickSetter(tag, 'y', 'px');
    const P = [], COL = ['255,255,255', '245,208,254', '216,180,254', '253,230,138', '165,243,252'];
    const spawn = (x, y, n, spd, spread) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.283, s = Math.random() * spd;
        P.push({ x: x + (Math.random() - .5) * spread, y: y + (Math.random() - .5) * spread, vx: Math.cos(a) * s, vy: Math.sin(a) * s - .15, l: 0, m: 40 + Math.random() * 55, r: 2 + Math.random() * 4.5, c: COL[(Math.random() * COL.length) | 0], w: Math.random() * 6.28, dot: Math.random() < .3 });
      }
      if (P.length > 260) P.splice(0, P.length - 260);
    };
    const star = (x, y, r, rot) => {
      c2.save(); c2.translate(x, y); c2.rotate(rot); c2.beginPath(); c2.moveTo(0, -r);
      c2.quadraticCurveTo(r * .12, -r * .12, r, 0); c2.quadraticCurveTo(r * .12, r * .12, 0, r);
      c2.quadraticCurveTo(-r * .12, r * .12, -r, 0); c2.quadraticCurveTo(-r * .12, -r * .12, 0, -r); c2.fill(); c2.restore();
    };
    let lx = 0, ly = 0, bx = 0, by = 0, pbx = 0, pby = 0, vx = 0, vy = 0, rot = 0, tgt = 0, flying = false, seen = false, n = 0;
    addEventListener('pointermove', e => {
      if (!seen) { seen = true; bx = pbx = lx = e.clientX; by = pby = ly = e.clientY; }
      cur.style.opacity = 1; tx(e.clientX); ty(e.clientY);
      vx = e.clientX - lx; vy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
    }, { passive: true });
    gsap.ticker.add(t => {
      n++; bx += (lx - bx) * .16; by += (ly - by) * .16;
      const sp = Math.hypot(vx, vy), bs = Math.hypot(bx - pbx, by - pby); pbx = bx; pby = by;
      if (sp > 2) tgt = Math.atan2(vy, vx) * 180 / Math.PI + 90;
      rot += (((tgt - rot + 540) % 360) - 180) * .12;
      gsap.set(st, { x: bx, y: by, rotation: rot + Math.sin(t * 3) * 4 });
      const f = bs > 1.5; if (f !== flying) { flying = f; cur.classList.toggle('fly', f); }
      if (seen) { if (f) spawn(bx, by, Math.min(5, 1 + (bs / 4 | 0)), .9, 30); else if (n % 6 === 0) spawn(bx, by, 1, .4, 40); }
      /* draw fairy dust */
      c2.clearRect(0, 0, dc.width, dc.height); c2.globalCompositeOperation = 'lighter';
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i]; if (++p.l > p.m) { P.splice(i, 1); continue; }
        p.x += p.vx; p.y += p.vy; p.vy += .02; p.vx *= .985; p.w += .2;
        const k = 1 - p.l / p.m, al = k * (.65 + .35 * Math.sin(p.w));
        c2.fillStyle = `rgba(${p.c},${al})`;
        if (p.dot) { c2.beginPath(); c2.arc(p.x, p.y, p.r * .5 * k + .5, 0, 6.283); c2.fill(); } else star(p.x, p.y, p.r * (.5 + k), p.w * .15);
        c2.fillStyle = `rgba(${p.c},${al * .16})`; c2.beginPath(); c2.arc(p.x, p.y, p.r * 2.2, 0, 6.283); c2.fill();
      }
      vx *= .85; vy *= .85;
    });
    document.addEventListener('pointerover', e => {
      const t = e.target.closest('a,button,.col,.card,.prog>div,.role');
      cur.classList.remove('hov', 'card');
      if (!t) return;
      if (t.matches('a,button')) {
        const h = t.getAttribute('href') || '';
        lab.textContent = t.dataset.cur || (t.hasAttribute('download') ? 'Save' : /^mailto:/.test(h) ? 'Email' : /^tel:/.test(h) ? 'Call' : t.target === '_blank' ? 'Visit' : t.matches('#tools button') ? '' : h.startsWith('#') ? 'Go' : 'Open');
        cur.classList.add('hov');
      } else cur.classList.add('card');
    });
    addEventListener('pointerdown', e => {
      cur.classList.add('down');
      const rp = document.createElement('div'); rp.className = 'rp'; rp.style.left = e.clientX + 'px'; rp.style.top = e.clientY + 'px'; document.body.appendChild(rp);
      gsap.fromTo(rp, { scale: .4, opacity: .9 }, { scale: 5, opacity: 0, duration: .8, ease: 'power2.out', onComplete: () => rp.remove() });
      spawn(e.clientX, e.clientY, 46, 6, 6);
    });
    addEventListener('pointerup', () => cur.classList.remove('down'));
    D.addEventListener('mouseleave', () => { cur.style.opacity = 0; });
  }

  addEventListener('load', () => ScrollTrigger.refresh());
})();
