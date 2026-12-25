// Gemeinsame Bedienelemente der oberen Leiste: zurück zur Übersicht, Musik und Konto-Menü.
// Auf der Übersicht direkt eingebaut, in den Spielen über /gemeinsam/spiel.js.

const PFADE = {
  zurueck: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  musik: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  musikAus: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/><path d="m2 2 20 20"/>',
  mond: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  sonne: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  person: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
  runter: '<path d="m6 9 6 6 6-6"/>',
  links: '<path d="m15 18-6-6 6-6"/>',
  rechts: '<path d="m9 18 6-6-6-6"/>',
  klassen: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  schloss: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>',
  stift: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/>',
  schluessel: '<path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4"/><path d="m21 2-9.6 9.6"/><circle cx="7.5" cy="15.5" r="5.5"/>',
  verwaltung: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/>',
  notiz: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 13h4"/><path d="M10 17h4"/>',
  abmelden: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
};
export const icon = (name, g = 16) => `<svg class="ic" width="${g}" height="${g}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PFADE[name] || ''}</svg>`;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function hubFinden() {
  try {
    return window.top.Lernspiele || null;
  } catch {
    return null;
  }
}

// In einem Spiel: „Alle Lernspiele“ ersetzt den alten Link und steht mit Musik, Design und Konto in einer Gruppe am Ende der Leiste.
// Was zum Spiel gehört (Punkte, Sterne), steht links davon.
export function inSpiel(doc = document) {
  const hub = hubFinden();
  if (!hub || doc.querySelector('.ls-leiste')) return;
  const kopf = doc.querySelector('header.topbar');
  if (!kopf) return;
  const alt = kopf.querySelector('.hub-link');
  const ort = alt?.parentElement || kopf.querySelector('.wrap') || kopf;
  kopf.querySelectorAll('.legal-link').forEach((a) => (a.hidden = true));
  if (alt) alt.hidden = true;

  const zurueck = doc.createElement('button');
  zurueck.type = 'button';
  zurueck.className = 'ls-btn ls-zurueck';
  zurueck.title = 'Zur Übersicht aller Lernspiele';
  zurueck.innerHTML = `${icon('zurueck')}<span>Alle Lernspiele</span>`;
  zurueck.addEventListener('click', () => hub.zurUebersicht());

  const box = einbauen(doc, hub);
  box.classList.add('ls-im-spiel', 'ls-mit-zurueck');
  box.prepend(zurueck);
  ort.append(box);
}

// Musik-Knopf und Konto-Menü bauen
export function einbauen(doc, hub = hubFinden()) {
  const box = doc.createElement('div');
  box.className = 'ls-leiste';
  box.innerHTML = `
    <div class="ls-spieler" hidden>
      <div class="ls-spieler-feld" role="group" aria-label="Musik">
        <input type="range" class="ls-spieler-laut" min="0" max="100" step="1" aria-label="Lautstärke der Musik">
        <button type="button" class="ls-spieler-pfeil" data-schritt="-1" aria-label="Vorheriger Sender">${icon('links')}</button>
        <span class="ls-spieler-name" aria-live="polite"></span>
        <button type="button" class="ls-spieler-pfeil" data-schritt="1" aria-label="Nächster Sender">${icon('rechts')}</button>
      </div>
      <button type="button" class="ls-btn ls-icon ls-musik"></button>
    </div>
    <button type="button" class="ls-btn ls-icon ls-thema"></button>
    <button type="button" class="ls-btn ls-konto" aria-haspopup="true" aria-expanded="false"></button>`;
  const musikBtn = box.querySelector('.ls-musik');
  const kontoBtn = box.querySelector('.ls-konto');
  const themaBtn = box.querySelector('.ls-thema');
  const menue = doc.createElement('div');
  menue.className = 'ls-menue';
  menue.hidden = true;
  menue.setAttribute('role', 'menu');
  doc.body.append(menue);

  const spieler = box.querySelector('.ls-spieler');
  const spielerLaut = box.querySelector('.ls-spieler-laut');
  const musikZeigen = () => {
    const m = hub.musik;
    spieler.hidden = !m.vorhanden();
    const an = m.an();
    const sender = m.sender?.() || [];
    spieler.querySelector('.ls-spieler-name').textContent = m.aktuellerSender?.() || 'Musik';
    spieler.classList.toggle('ls-ein-sender', sender.length < 2);
    if (doc.activeElement !== spielerLaut) spielerLaut.value = an ? Math.round(m.lautstaerke() * 100) : 0;
    const name = menue.querySelector('.ls-sender-name');
    if (name) name.textContent = m.aktuellerSender?.() || '';
    musikBtn.innerHTML = icon(an ? 'musik' : 'musikAus', 18);
    musikBtn.setAttribute('aria-label', an ? 'Musik ausschalten' : 'Musik einschalten');
    musikBtn.title = an ? 'Musik aus' : 'Musik an';
    musikBtn.classList.toggle('ls-aus', !an);
    const regler = menue.querySelector('.ls-laut input[type="range"]');
    if (regler && doc.activeElement !== regler) regler.value = Math.round(m.lautstaerke() * 100);
    const schalter = menue.querySelector('[data-musik]');
    if (schalter) schalter.checked = an;
  };
  // Player: Mit der Maus über der Note gleitet er auf, beim Verlassen wieder zu.
  // Auf Touch-Geräten öffnet der erste Tipp, danach schaltet die Note die Musik.
  let zuTimer = 0;
  const spielerAuf = () => {
    clearTimeout(zuTimer);
    spieler.classList.add('ls-offen');
  };
  const spielerZu = (sofort) => {
    clearTimeout(zuTimer);
    if (sofort) spieler.classList.remove('ls-offen');
    else zuTimer = setTimeout(() => {
      if (!spieler.contains(doc.activeElement) || doc.activeElement === musikBtn) spieler.classList.remove('ls-offen');
    }, 220);
  };
  spieler.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && spielerAuf());
  spieler.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse') return;
    doc.activeElement?.blur?.();
    spielerZu();
  });
  spieler.addEventListener('focusin', (e) => e.target.matches(':focus-visible') && spielerAuf());
  spieler.addEventListener('focusout', (e) => !spieler.contains(e.relatedTarget) && spielerZu(true));
  doc.addEventListener('pointerdown', (e) => !spieler.contains(e.target) && spielerZu(true));
  let tippArt = 'mouse';
  musikBtn.addEventListener('pointerdown', (e) => (tippArt = e.pointerType));
  const handy = doc.defaultView.matchMedia('(max-width: 560px)');
  musikBtn.addEventListener('click', () => {
    // Am Handy schaltet die Note direkt, den Sender wählt man dort im Menü
    if (tippArt !== 'mouse' && !handy.matches && !spieler.classList.contains('ls-offen')) {
      spielerAuf();
      return;
    }
    hub.musik.umschalten();
  });
  spielerLaut.addEventListener('input', () => hub.musik.setzeLautstaerke(spielerLaut.value / 100));
  spieler.addEventListener('click', (e) => {
    const pfeil = e.target.closest('[data-schritt]');
    if (pfeil) hub.musik.senderWechseln?.(Number(pfeil.dataset.schritt));
  });
  spieler.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      spielerZu(true);
      musikBtn.focus();
    }
  });
  const abmeldenMusik = hub.musik.beobachten(musikZeigen);
  // Spielseite wird verlassen: nicht weiter beobachten
  doc.defaultView.addEventListener('pagehide', () => abmeldenMusik?.());

  // Helles oder dunkles Design
  const themaZeigen = () => {
    const dunkel = hub.thema?.aktuell() === 'dunkel';
    themaBtn.hidden = !hub.thema;
    themaBtn.innerHTML = icon(dunkel ? 'sonne' : 'mond', 18);
    themaBtn.setAttribute('aria-label', dunkel ? 'Helles Design einschalten' : 'Dunkles Design einschalten');
    themaBtn.title = dunkel ? 'Helles Design' : 'Dunkles Design';
    const schalter = menue.querySelector('[data-thema]');
    if (schalter) schalter.checked = dunkel;
  };
  themaBtn.addEventListener('click', () => hub.thema.umschalten());
  const abmeldenThema = hub.thema?.beobachten(themaZeigen);
  doc.defaultView.addEventListener('pagehide', () => abmeldenThema?.());
  themaZeigen();

  const kontoZeigen = () => {
    const k = hub.konto();
    kontoBtn.hidden = !k;
    if (!k) return;
    const name = k.art === 'lehrkraft' ? k.anzeigename : k.name;
    // Die Figur erscheint nur, wenn auf schmalen Bildschirmen der Name wegfällt
    kontoBtn.innerHTML = `<span class="ls-figur">${icon('person')}</span><span class="ls-name"><span class="ls-vorsatz">Angemeldet als </span>${esc(name)}</span>${icon('runter', 14)}`;
    kontoBtn.setAttribute('aria-label', `Konto von ${name}, Menü öffnen`);
  };
  kontoZeigen();
  musikZeigen();

  const zu = () => {
    menue.hidden = true;
    kontoBtn.setAttribute('aria-expanded', 'false');
  };
  const auf = () => {
    menue.innerHTML = menueInhalt(hub, !!doc.querySelector('.ls-zurueck'));
    menue.hidden = false;
    kontoBtn.setAttribute('aria-expanded', 'true');
    const r = kontoBtn.getBoundingClientRect();
    const breite = menue.offsetWidth;
    menue.style.top = `${Math.round(r.bottom + 8)}px`;
    menue.style.left = `${Math.round(Math.max(8, Math.min(r.right - breite, doc.documentElement.clientWidth - breite - 8)))}px`;
    musikZeigen();
    menue.querySelector('button, input')?.focus({ preventScroll: true });
  };
  kontoBtn.addEventListener('click', () => (menue.hidden ? auf() : zu()));
  doc.addEventListener('pointerdown', (e) => {
    if (!menue.hidden && !menue.contains(e.target) && !kontoBtn.contains(e.target)) zu();
  });
  doc.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menue.hidden) {
      zu();
      kontoBtn.focus();
    }
  });
  doc.defaultView.addEventListener('resize', zu);

  menue.addEventListener('input', (e) => {
    if (e.target.matches('.ls-laut input[type="range"]')) hub.musik.setzeLautstaerke(e.target.value / 100);
  });
  menue.addEventListener('change', (e) => {
    if (e.target.matches('[data-musik]')) hub.musik.umschalten();
    if (e.target.matches('[data-thema]')) hub.thema.umschalten();
    if (e.target.matches('[data-frei]')) {
      hub.allesFreiSetzen(e.target.checked);
      zu();
    }
  });
  menue.addEventListener('click', (e) => {
    const pfeil = e.target.closest('[data-schritt]');
    if (pfeil) return hub.musik.senderWechseln?.(Number(pfeil.dataset.schritt));
    const b = e.target.closest('[data-geh]');
    if (!b) return;
    const ziel = b.dataset.geh;
    zu();
    if (ziel === 'abmelden') hub.abmelden();
    else if (ziel === 'uebersicht') hub.zurUebersicht();
    else if (ziel === 'impressum' || ziel === 'datenschutz') hub.oeffneSeite(ziel);
    else hub.oeffneLehrkraft(ziel);
  });
  return box;
}

function menueInhalt(hub, imSpiel) {
  const k = hub.konto();
  if (!k) return '';
  const lk = k.art === 'lehrkraft';
  const schule = lk ? k.schule?.name : k.schule;
  const eintrag = (ziel, sym, text) => `<button type="button" class="ls-eintrag" role="menuitem" data-geh="${ziel}">${icon(sym)}<span>${text}</span></button>`;
  return `
    <div class="ls-kopf">
      <b>${esc(lk ? k.anzeigename : k.name)}</b>
      <span>${lk ? `${k.superadmin ? 'Superadmin' : k.admin ? 'Schuladmin' : 'Lehrkraft'} · ${esc(k.benutzername)}` : `Klasse ${esc(k.klasse)}`}</span>
      ${schule ? `<span>${esc(schule)}</span>` : ''}
    </div>
    ${imSpiel ? `<div class="ls-gruppe ls-nur-klein">${eintrag('uebersicht', 'zurueck', 'Alle Lernspiele')}</div>` : ''}
    ${lk ? `
      <div class="ls-gruppe">
        ${eintrag('#/klassen', 'klassen', 'Meine Klassen')}
        ${eintrag('#/rueckmeldungen', 'notiz', 'Rückmeldungen aus den Spielen')}
        ${k.superadmin ? eintrag('#/schulen', 'verwaltung', 'Schulen und Lehrkräfte') : k.admin ? eintrag('#/lehrkraefte', 'verwaltung', 'Lehrkräfte verwalten') : ''}
      </div>
      <label class="ls-schalter">
        <span><b>Alles freischalten</b><small>Alle Level und Aufgaben in den Spielen offen</small></span>
        <input type="checkbox" role="switch" data-frei ${hub.allesFrei() ? 'checked' : ''}>
      </label>
      <div class="ls-gruppe">
        ${eintrag('#/konto/name', 'stift', 'Anzeigename ändern')}
        ${eintrag('#/konto/passwort', 'schluessel', 'Passwort ändern')}
      </div>` : ''}
    ${hub.musik.vorhanden() ? `
      <div class="ls-laut">
        <label class="ls-schalter-klein"><span>Musik</span><input type="checkbox" role="switch" data-musik ${hub.musik.an() ? 'checked' : ''}></label>
        <input type="range" min="0" max="100" step="1" aria-label="Lautstärke der Musik">
      </div>
      ${(hub.musik.sender?.() || []).length > 1 ? `
      <div class="ls-laut ls-sender">
        <span>Sender</span>
        <button type="button" class="ls-spieler-pfeil" data-schritt="-1" aria-label="Vorheriger Sender">${icon('links')}</button>
        <span class="ls-sender-name">${esc(hub.musik.aktuellerSender())}</span>
        <button type="button" class="ls-spieler-pfeil" data-schritt="1" aria-label="Nächster Sender">${icon('rechts')}</button>
      </div>` : ''}` : ''}
    ${hub.thema ? `
      <div class="ls-laut ls-nur-klein">
        <label class="ls-schalter-klein"><span>Dunkles Design</span><input type="checkbox" role="switch" data-thema ${hub.thema.aktuell() === 'dunkel' ? 'checked' : ''}></label>
      </div>` : ''}
    <div class="ls-gruppe">
      ${eintrag('abmelden', 'abmelden', 'Abmelden')}
    </div>
    <div class="ls-fuss">
      <button type="button" data-geh="impressum">Impressum</button>
      <button type="button" data-geh="datenschutz">Datenschutz</button>
    </div>`;
}
