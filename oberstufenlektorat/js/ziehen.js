// Bausteine mit Maus oder Finger ziehen.
// Ziehbar ist jedes Element mit data-zieh und data-b (Nummer des Bausteins).
// Ziele haben data-ziel="linie" oder data-ziel="ablage". In der Linie zählen nur Elemente mit data-b.
// Tippen ohne Bewegung bleibt ein normaler Klick.

export function ziehbar(root, ablegen) {
  let z = null;
  let klickWeg = false;

  const aufraeumen = () => {
    if (!z) return;
    z.geist?.remove();
    z.el.classList.remove('quelle');
    markierungWeg();
    z = null;
  };
  const markierungWeg = () => {
    root.querySelectorAll('.einf').forEach((e) => e.classList.remove('einf'));
    root.querySelectorAll('.einf-ende, .ziel-aktiv').forEach((e) => e.classList.remove('einf-ende', 'ziel-aktiv'));
  };

  root.addEventListener('pointerdown', (ev) => {
    const el = ev.target.closest('[data-zieh]');
    if (!el || ev.button !== 0) return;
    z = { el, id: Number(el.dataset.b), x: ev.clientX, y: ev.clientY, pid: ev.pointerId, aktiv: false, ziel: null };
  });

  root.addEventListener('pointermove', (ev) => {
    if (!z || ev.pointerId !== z.pid) return;
    if (!z.aktiv) {
      if (Math.hypot(ev.clientX - z.x, ev.clientY - z.y) < 6) return;
      const r = z.el.getBoundingClientRect();
      z.aktiv = true;
      z.dx = z.x - r.left;
      z.dy = z.y - r.top;
      z.geist = z.el.cloneNode(true);
      z.geist.classList.add('geist');
      z.geist.removeAttribute('id');
      z.geist.style.width = `${r.width}px`;
      document.body.appendChild(z.geist);
      z.el.classList.add('quelle');
      try { z.el.setPointerCapture(z.pid); } catch { /* egal */ }
    }
    ev.preventDefault();
    z.geist.style.transform = `translate(${ev.clientX - z.dx}px, ${ev.clientY - z.dy}px)`;
    markierungWeg();
    const ziel = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('[data-ziel]');
    if (!ziel || !root.contains(ziel)) { z.ziel = null; return; }
    if (ziel.dataset.ziel === 'linie') {
      const teile = [...ziel.querySelectorAll('[data-b]')].filter((e) => e !== z.el);
      let pos = teile.findIndex((e) => {
        const r = e.getBoundingClientRect();
        return ev.clientY < r.top || (ev.clientY <= r.bottom && ev.clientX < r.left + r.width / 2);
      });
      if (pos < 0) pos = teile.length;
      if (pos < teile.length) teile[pos].classList.add('einf');
      else ziel.classList.add('einf-ende');
      z.ziel = { art: 'linie', pos };
    } else {
      ziel.classList.add('ziel-aktiv');
      z.ziel = { art: 'ablage', pos: 0 };
    }
  });

  const ende = (ev, abbruch) => {
    if (!z || ev.pointerId !== z.pid) return;
    const { aktiv, id, ziel } = z;
    aufraeumen();
    if (!aktiv) return;
    // Der Klick, der auf das Loslassen folgt, gehört noch zum Ziehen
    klickWeg = true;
    setTimeout(() => { klickWeg = false; }, 0);
    if (!abbruch && ziel) ablegen(id, ziel.art, ziel.pos);
  };
  root.addEventListener('pointerup', (ev) => ende(ev, false));
  root.addEventListener('pointercancel', (ev) => ende(ev, true));
  root.addEventListener('click', (ev) => {
    if (klickWeg) { ev.stopPropagation(); ev.preventDefault(); klickWeg = false; }
  }, true);
}
