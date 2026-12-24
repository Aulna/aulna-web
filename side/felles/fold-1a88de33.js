{
  // Menyen, den samme som på forsiden. Den tar fargen fra feltet rett under.
  const $ = (s, r = document) => r.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const topp = $('.topp'), panel = $('.panel'), knapp = $('[data-meny]'), sprak = $('.sprak');
  let ved = 0, felter = [], hoyde = 72;
  const apen = () => panel.classList.contains('apen');
  const sett = (a) => { topp.classList.toggle('apen', a); panel.classList.toggle('apen', a); knapp.setAttribute('aria-expanded', a); ved = scrollY; if (a && sprak) sprak.open = false; };
  const lukk = () => { if (apen()) sett(false); };
  knapp.addEventListener('click', () => sett(!apen()));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (apen()) { knapp.focus(); lukk(); }
    if (sprak?.open) { sprak.open = false; $('summary', sprak).focus(); }
  });
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.panel,[data-meny]')) lukk();
    if (sprak && !e.target.closest('.sprak')) sprak.open = false;
  });
  function farg() {
    if (apen() && Math.abs(scrollY - ved) > 60) lukk();
    topp.classList.toggle('nede', scrollY > 8);
    for (const [s, del] of [['v', 0.25], ['h', 0.75]]) {
      const x = innerWidth * del, y = hoyde + 1;
      const f = felter.filter(({ el }) => { const r = el.getBoundingClientRect(); return r.top <= y && r.bottom > y && r.left <= x && r.right > x; }).pop();
      if (!f) continue;
      topp.style.setProperty('--m' + s, f.f);
      topp.style.setProperty('--k' + s, f.k);
    }
  }
  function mal() {
    hoyde = parseFloat(getComputedStyle(document.body).getPropertyValue('--topp'));
    felter = $$('[data-felt]').map((el) => { const s = getComputedStyle(el); return { el, f: s.backgroundColor, k: s.color }; });
    farg();
  }
  addEventListener('scroll', farg, { passive: true });
  addEventListener('resize', mal);
  mal();

  // Kopier handlelisten, én vare per linje. Slik tar Aulna den imot.
  $$('[data-kopier]').forEach((k) => {
    const t = $('span', k), foer = t.textContent;
    k.addEventListener('click', async () => {
      await navigator.clipboard.writeText([...document.querySelectorAll('#' + k.dataset.kopier + ' li')].map((l) => l.textContent.trim()).join('\n'));
      t.textContent = k.dataset.ferdig;
      setTimeout(() => { t.textContent = foer; }, 2500);
    });
  });
}

(() => {
const G = 12, SIDER = ['l', 'r', 't', 'b'];
const MIN = { kal: [350, 290], kom: [240, 180], han: [220, 170], tod: [220, 170], mid: [200, 130], uke: [240, 190], vik: [220, 130], maa: [220, 112], lap: [190, 100] };
const NAT = { kal: [2.4, 2.4], kom: [1, 1.6], han: [1, 1.4], tod: [1, 1.3], mid: [1, 1.1], uke: [1, 1.5], vik: [1, 1.1], maa: [1, 0.7], lap: [1, 0.6] };
const blad = (t) => typeof t === 'string', sum = (a) => a.reduce((q, x) => q + x, 0);
const alle = (t) => blad(t) ? [t] : t.k.flatMap(alle);
const les = (s) => { let i = 0; const g = () => { if (s[i + 1] === '(') { const d = s[i]; i += 2; const k = []; for (;;) { k.push(g()); if (s[i++] === ')') return { d, k, w: null }; } } i += 3; return s.slice(i - 3, i); }; return g(); };
const flat = (t) => { if (blad(t)) return t; const k = []; let egne = t.w; t.k.map(flat).forEach((b) => { if (!blad(b) && b.d === t.d) { k.push(...b.k); egne = null; } else k.push(b); }); return k.length === 1 ? k[0] : { d: t.d, k, w: egne && egne.length === k.length ? egne : null }; };
const uten = (t, id) => { if (blad(t)) return t === id ? null : t; const k = t.k.map((b) => uten(b, id)), n = k.filter(Boolean); return n.length ? flat({ d: t.d, k: n, w: n.length === k.length ? t.w : null }) : null; };
const inn = (t, maal, id, side) => { const ny = (b) => ({ d: side === 'l' || side === 'r' ? 'h' : 'v', k: side === 'l' || side === 't' ? [id, b] : [b, id], w: null }); const g = (b) => blad(b) ? (b === maal ? ny(b) : b) : { d: b.d, k: b.k.map(g), w: b.w }; return flat(maal ? g(t) : ny(t)); };
const nat = (t, a) => { if (blad(t)) return NAT[t][a]; const v = t.k.map((b) => nat(b, a)); return (t.d === 'h') === (a === 0) ? sum(v) : Math.max(...v); };
const min = (t, a, f = 1) => { if (blad(t)) return MIN[t][a] * (a ? f : 1); const v = t.k.map((b) => min(b, a, f)); return (t.d === 'h') === (a === 0) ? sum(v) + G * (v.length - 1) : Math.max(...v); };
const del = (t, plass) => { const a = t.d === 'h' ? 0 : 1, fri = plass - G * (t.k.length - 1), v = t.w || t.k.map((b) => nat(b, a)), m = t.k.map((b) => min(b, a)), laast = new Set(); for (;;) { const rest = fri - sum([...laast].map((i) => m[i])), sv = sum(v.filter((_, i) => !laast.has(i))); let ny = false; const s = v.map((x, i) => { if (laast.has(i)) return m[i]; const y = rest * x / sv; if (y < m[i] - 0.5) { laast.add(i); ny = true; } return y; }); if (!ny) return s; } };
const legg = (t, x, y, w, h, ut, sk) => { if (blad(t)) { ut[t] = [x, y, w, h]; return ut; } const r = t.d === 'h', s = del(t, r ? w : h); let p = r ? x : y; t.k.forEach((b, i) => { if (r) legg(b, p, y, s[i], h, ut, sk); else legg(b, x, p, w, s[i], ut, sk); p += s[i]; if (i < t.k.length - 1) sk.push({ t, i, s, r: r ? [p, y, G, h] : [x, p, w, G] }); p += G; }); return ut; };

document.querySelectorAll('.eg').forEach((E) => {
  const W = +E.dataset.b, H = +E.dataset.h, modus = E.dataset.modus, flate = E.querySelector('.flate'), $ = (s) => E.querySelector(s), $$ = (s) => [...E.querySelectorAll(s)];
  const mo = Object.fromEntries($$('.mo').map((m) => [m.dataset.m, m])), plass = $('.plass'), sk = $$('.sk');
  const MAKS = +E.dataset.maks, gaar = (t, f) => alle(t).length <= MAKS && min(t, 0) <= W && min(t, 1, f) <= H;
  let T = les(E.dataset.start), eget = T, skiller = [], former = $$('.form').map((b) => b.dataset.f), form = former.findIndex((f) => f === E.dataset.form), rekke = alle(T);
  const boks = (e, r) => { e.style.left = r[0] + 'px'; e.style.top = r[1] + 'px'; e.style.width = r[2] + 'px'; e.style.height = r[3] + 'px'; };
  // finner en god plass selv: først med luft, så tettere
  const finn = (t, id) => { const ut = legg(t, 0, 0, W, H, {}, []), andre = alle(t).filter((m) => m !== 'kal').sort((a, b) => ut[b][3] - ut[a][3]); const K = [...andre.map((m) => [m, 'b']), ['kal', 'r'], ['kal', 'b'], [null, 'b'], ...andre.map((m) => [m, 'r'])]; for (const f of [1.3, 1]) for (const [m, s] of K) { const n = inn(t, m, id, s); if (gaar(n, f)) return n; } return null; };
  const auto = (ids) => { const a = ids.filter((m) => m !== 'kal'), n = a.length, v = (x) => x.length === 1 ? x[0] : { d: 'v', k: x, w: null }; if (!n) return 'kal'; const K = [{ d: 'h', k: ['kal', v(a)], w: null }]; if (n > 1) K.push({ d: 'h', k: ['kal', v(a.slice(0, Math.ceil(n / 2))), v(a.slice(Math.ceil(n / 2)))], w: null }, { d: 'v', k: ['kal', { d: 'h', k: a, w: null }], w: null }); return K.find((t) => gaar(t, 1.3)) || K.find((t) => gaar(t)) || null; };
  const formet = (f, r) => les(f.replace(/\d\d\d/g, (d) => r[+d[0]]));
  const minier = () => $$('.mini').forEach((m) => { const t = m.dataset.t === 'eget' ? eget : m.dataset.t ? les(m.dataset.t) : formet(m.dataset.f, ['kal', 'kom', 'mid', 'han', 'tod']); const ut = legg(t, 0, 0, W, H, {}, []); [...m.children].forEach((s) => { const r = ut[s.dataset.m]; s.style.display = r ? 'block' : 'none'; if (r) { s.style.left = r[0] / W * 100 + '%'; s.style.top = r[1] / H * 100 + '%'; s.style.width = r[2] / W * 100 + '%'; s.style.height = r[3] / H * 100 + '%'; } }); });
  const tegn = (t = T, drar = null) => {
    skiller = []; const ut = legg(t, 0, 0, W, H, {}, skiller);
    for (const id in mo) { mo[id].classList.toggle('ute', !ut[id]); if (ut[id] && id !== drar) boks(mo[id], ut[id]); }
    plass.style.opacity = drar && ut[drar] ? 1 : 0; if (drar && ut[drar]) boks(plass, ut[drar]);
    sk.forEach((s, i) => { const d = skiller[i]; s.style.display = d && !drar ? 'flex' : 'none'; if (d) { boks(s, d.t.d === 'h' ? [d.r[0] - 12, d.r[1], G + 24, d.r[3]] : [d.r[0], d.r[1] - 12, d.r[2], G + 24]); s.dataset.d = d.t.d; } });
    const ids = alle(t); let ledig = 0;
    $$('.chip').forEach((c) => { const id = c.dataset.m, inne = ids.includes(id); c.classList.toggle('brukt', inne); const ok = !inne && !!finn(t, id); c.classList.toggle('trangt', !inne && !ok); if (ok) ledig++; });
    $$('.hl').forEach((c) => { const id = c.dataset.m, inne = ids.includes(id); c.classList.toggle('paa', inne); c.classList.toggle('trangt', !inne && !auto([...rekke, id])); });
    $$('.form').forEach((b, i) => b.classList.toggle('paa', i === form));
    E.classList.toggle('fullt', !ledig);
  };
  const sett = (t) => { T = t; rekke = alle(T); tegn(); };
  const pkt = (e) => { const r = flate.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };

  // dra en modul eller en brikke fra raden under
  let D = null;
  E.addEventListener('pointerdown', (e) => {
    if (!E.classList.contains('red') || modus !== '1') return; const n = (s) => e.target.closest(s);
    if (n('.bort')) return; const kant = n('.sk'), m = n('.mo') || n('.chip');
    if (kant) { const d = skiller[sk.indexOf(kant)], p = pkt(e); D = { kant: d, p, s: d.s.slice() }; E.classList.add('drar'); }
    else if (m) { const id = m.dataset.m, base = uten(T, id); if (!base || m.classList.contains('trangt')) return; D = { id, base, fra: T, p: pkt(e), chip: m.classList.contains('chip'), ut: legg(base, 0, 0, W, H, {}, []) }; }
    if (D) { E.setPointerCapture(e.pointerId); e.preventDefault(); }
  });
  E.addEventListener('pointermove', (e) => {
    if (!D) return; const p = pkt(e);
    if (D.kant) { const { t, i } = D.kant, a = t.d === 'h' ? 0 : 1, lav = min(t.k[i], a) - D.s[i], hoy = D.s[i + 1] - min(t.k[i + 1], a), q = Math.max(lav, Math.min(hoy, p[a] - D.p[a])); t.w = D.s.slice(); t.w[i] += q; t.w[i + 1] -= q; tegn(); return; }
    const el = mo[D.id];
    if (!D.gang) { if (Math.hypot(p[0] - D.p[0], p[1] - D.p[1]) < 7) return; D.gang = true; el.classList.add('loft'); const b = el.classList.contains('ute') ? [0, 0, 300, 220] : [0, 0, Math.min(el.offsetWidth, 340), Math.min(el.offsetHeight, 250)]; D.b = b; D.til = D.chip ? D.base : T; }
    el.classList.remove('ute'); boks(el, [p[0] - D.b[2] / 2, p[1] - 34, D.b[2], D.b[3]]);
    if (p[1] > H + 34 || p[1] < -60) { if (D.id !== 'kal') D.til = D.base; }
    else {
      const x = Math.max(1, Math.min(W - 1, p[0])), y = Math.max(1, Math.min(H - 1, p[1])), K = [];
      if (x < 20) K.push([null, 'l']); if (x > W - 20) K.push([null, 'r']); if (y < 20) K.push([null, 't']); if (y > H - 20) K.push([null, 'b']);
      Object.entries(D.ut).map(([m, r]) => [m, r, Math.hypot(Math.max(r[0] - x, 0, x - r[0] - r[2]), Math.max(r[1] - y, 0, y - r[1] - r[3]))]).sort((a, b) => a[2] - b[2]).slice(0, 1).forEach(([m, r]) => { const dx = (x - r[0]) / r[2], dy = (y - r[1]) / r[3], n = { l: dx, r: 1 - dx, t: dy, b: 1 - dy }; SIDER.slice().sort((a, b) => n[a] - n[b]).forEach((s) => K.push([m, s])); });
      for (const [m, s] of K) { const n = inn(D.base, m, D.id, s); if (gaar(n)) { D.til = n; break; } }
    }
    const noekkel = JSON.stringify(D.til); if (noekkel !== D.sist) { D.sist = noekkel; tegn(D.til, D.id); }
  });
  const slipp = (e) => {
    if (!D) return; const d = D; D = null; E.classList.remove('drar');
    if (d.kant) return; mo[d.id].classList.remove('loft');
    if (d.gang) { E.dataset.nettopp = '1'; setTimeout(() => delete E.dataset.nettopp, 60); sett(d.til); } else if (d.chip) { const n = finn(T, d.id); if (n) sett(n); }
  };
  E.addEventListener('pointerup', slipp); E.addEventListener('pointercancel', slipp);

  E.addEventListener('click', (e) => {
    const n = (s) => e.target.closest(s); if (E.dataset.nettopp) return;
    if (n('.juster')) { minier(); E.classList.add('velg'); return; }
    if (n('.ferdig')) { eget = T; E.classList.remove('red'); E.classList.remove('bytter'); return; }
    if (n('.endre') || n('[data-lag]')) { sett(eget); E.classList.remove('velg'); E.classList.add('red'); return; }
    if (n('.opp')) { const t = n('.opp').querySelector('.mini').dataset.t; T = t === 'eget' ? eget : les(t); tegn(); E.dataset.o = t; E.classList.remove('velg'); return; }
    if (n('.skj') && !n('.vindu') || n('.lukkv')) { E.classList.remove('velg'); E.classList.remove('bytter'); return; }
    if (!E.classList.contains('red')) return;
    if (n('.form')) { form = former.indexOf(n('.form').dataset.f); const r = [...rekke, ...['kom', 'mid', 'han', 'tod', 'vik'].filter((m) => !rekke.includes(m))].sort((a, b) => (b === 'kal') - (a === 'kal')); T = formet(former[form], r); rekke = r; tegn(); return; }
    if (n('.ny')) { const id = n('.ny').dataset.m, fra = E.felt, r = rekke.slice(), a = r.indexOf(fra), b = r.indexOf(id); if (b >= 0) r[b] = fra; r[a] = id; const t = formet(former[form], r); if (gaar(t)) { T = t; rekke = r; } E.classList.remove('bytter'); tegn(); return; }
    if (modus === '2' && n('.mo') && n('.mo').dataset.m !== 'kal') { E.felt = n('.mo').dataset.m; $$('.ny').forEach((b) => b.classList.toggle('paa', b.dataset.m === E.felt)); E.classList.add('bytter'); return; }
    if (n('.hl')) { const id = n('.hl').dataset.m; if (id === 'kal') return; const r = rekke.includes(id) ? rekke.filter((m) => m !== id) : [...rekke, id], t = auto(r); if (t) { T = t; rekke = r; tegn(); } return; }
    if (e.detail === 0 && n('.chip') && !n('.trangt')) { const t = finn(T, n('.chip').dataset.m); if (t) sett(t); return; }
    if (modus === '1' && n('.bort')) sett(uten(T, n('.mo').dataset.m));
  });
  minier(); tegn(); requestAnimationFrame(() => E.classList.add('klar'));
});
})();

{
  // Store skjermer: telefonen som bretter seg ut, de fem oppsettene og målet på tavlen.
  const rolig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const rom = document.querySelector('.rom8'), knapp = document.querySelector('.brett8');
  const sett = (lukket) => { rom.classList.toggle('lukket8', lukket); const [ut, sammen] = knapp.children; ut.hidden = !lukket; sammen.hidden = lukket; };
  knapp.addEventListener('click', () => sett(!rom.classList.contains('lukket8')));
  if (rolig) sett(false); else setTimeout(() => sett(false), 900);

  const knapper = [...document.querySelectorAll('.velg8 button')], bilder = [...document.querySelectorAll('.flate8 picture')];
  knapper.forEach((k, i) => k.addEventListener('click', () => {
    knapper.forEach((x, n) => x.setAttribute('aria-pressed', n === i));
    bilder.forEach((x, n) => { x.classList.toggle('vis', n === i); x.setAttribute('aria-hidden', n !== i); });
  }));

  const tavle = document.querySelector('.tl'), zoom = tavle.querySelector('.zoom8');
  const maal = () => { const b = tavle.clientWidth; if (!b) return; zoom.style.transform = `scale(${b / 1180})`; tavle.style.height = `${(b / 1180) * 836 + tavle.offsetHeight - tavle.clientHeight}px`; };
  new ResizeObserver(maal).observe(tavle.parentElement); maal();

  const film = document.querySelector('.eget8 video');
  new IntersectionObserver(([e]) => { if (!film.offsetWidth || rolig) return; if (e.isIntersecting) film.play().catch(() => {}); else film.pause(); }, { threshold: 0.35 }).observe(film);

  // Filmen med lyd starter bare når noen trykker på den.
  const kino = document.querySelector('.kino8 video'), spill = document.querySelector('.spill8');
  spill.addEventListener('click', () => { spill.hidden = true; kino.controls = true; kino.focus({ preventScroll: true }); kino.play().catch(() => {}); });
  kino.addEventListener('ended', () => { kino.controls = false; kino.load(); spill.hidden = false; });
}
