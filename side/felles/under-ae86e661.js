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
