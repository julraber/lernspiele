// Einstieg: Router, Startseite, Account, Wochenübersicht und Punktestand in der Kopfleiste.
import { TAGE, THEMEN, FIGUREN, NAME_TEILE, FAIRNESS_MAX } from './inhalte.js';
import * as Sp from './speicher.js';
import { icon, zimmer } from './grafik.js';
import { bilderLaden, bildDa, figur } from './bilder.js';
import { spieltag } from './tag.js';
import { bilanzSeite, zeitreiseSeite } from './bilanz.js';
import { laborSeite } from './labor.js';
import { esc, zahl, anzeigen, zaehlerStarten, accountName } from './ui.js';

const app = document.getElementById('app');

function totals() {
  const r = Sp.ergebnis();
  const el = document.getElementById('totals');
  el.innerHTML = `<span class="total">${icon('follower', 16)}<span class="zahl">${zahl(r.follower)}</span></span><span class="total">${icon('kompass', 16)}<span class="zahl">${r.summe}</span></span>`;
  el.setAttribute('aria-label', `${zahl(r.follower)} Follower, ${r.summe} von ${FAIRNESS_MAX} Fairness-Punkten`);
}
document.addEventListener('stand', totals);

function navAktiv(bereich) {
  document.querySelectorAll('.nav-link').forEach((a) => {
    const an = a.dataset.bereich === bereich;
    a.classList.toggle('aktiv', an);
    if (an) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}

function vorschauBanner() {
  if (!Sp.istVorschau()) return '';
  return `<div class="vorschau-banner" role="status">
    <span>${icon('auge', 16)} Vorschau für Lehrkräfte. In der Vorschau wird nichts gespeichert.</span>
    <button class="knopf klein" type="button" data-vorschau-ende>Vorschau beenden</button>
  </div>`;
}
app.addEventListener('click', (e) => {
  if (e.target.closest('[data-vorschau-ende]')) {
    Sp.vorschauBeenden();
    location.hash = '#/';
    route();
  }
});

// ---------- Startseite ohne Account

function start() {
  navAktiv('woche');
  const bild = bildDa('titelbild')
    ? '<img class="titelbild" src="bilder/titelbild.webp" width="1600" height="900" alt="Ein Jugendzimmer am Abend. Jemand sitzt am Schreibtisch vor einem leuchtenden Handy, daneben schaut ein kleiner runder Roboter zu.">'
    : zimmer({ zeit: 'abend', thema: 'backen', algoAuge: 0.7, titel: 'Ein Jugendzimmer am Abend. Auf der Kommode sitzt Algo, der Algorithmus-Roboter.' });
  app.innerHTML = `
    <section class="start">
      <div class="start-text">
        <p class="kicker">Ethik · Klasse 6 und 7 · 45 Minuten</p>
        <h1 class="start-titel">Sieben Tage Ruhm</h1>
        <p class="start-unter">Du baust eine Woche lang einen Account auf der Plattform Zapplo auf. Jeden Tag triffst du eine Entscheidung. Zwei Zahlen sind immer gleich groß zu sehen: deine Follower und deine Fairness.</p>
        <blockquote class="frage-karte">
          <p>Was würdest du für 1.000 Follower tun und was nicht?</p>
        </blockquote>
        <div class="knopfreihe">
          <a class="knopf primaer gross" href="#/account">Account anlegen ${icon('weiter')}</a>
        </div>
        <p class="klein">Zapplo, alle Personen und Firmen sind erfunden.</p>
      </div>
      <figure class="start-bild">${bild}</figure>
    </section>`;
}

// ---------- Account anlegen

let entwurf = null;

function account() {
  navAktiv('woche');
  const st = Sp.get();
  if (!entwurf) entwurf = st.account ? { ...st.account, name: [...st.account.name] } : { figur: null, thema: null, name: [null, null] };
  const e = entwurf;
  const fertig = e.figur !== null && e.thema && e.name[0] && e.name[1];
  const nameText = e.name[0] && e.name[1] ? '@' + e.name[0] + e.name[1] : '@…';

  app.innerHTML = `
    <div class="seiten-kopf"><div><h1 class="titel">Account anlegen</h1><p class="unter">Wähle eine Figur, ein Thema und einen Namen aus zwei Bausteinen.</p></div></div>
    <div class="account">
      <div class="account-form">
        <fieldset class="feld">
          <legend class="feld-titel"><span class="feld-nr">1</span>Figur</legend>
          <div class="figuren">
            ${FIGUREN.map((f, i) => `<button type="button" class="figur-wahl" data-figur="${i}" aria-pressed="${e.figur === i}" aria-label="Figur ${i + 1}: ${esc(f.beschreibung)}">${figur(i, '')}</button>`).join('')}
          </div>
        </fieldset>
        <fieldset class="feld">
          <legend class="feld-titel"><span class="feld-nr">2</span>Thema deines Accounts</legend>
          <div class="themen">
            ${Object.entries(THEMEN).map(([k, t]) => `<button type="button" class="thema-wahl" data-thema="${k}" aria-pressed="${e.thema === k}">${icon(t.icon)}<span>${t.name}</span></button>`).join('')}
          </div>
        </fieldset>
        <fieldset class="feld">
          <legend class="feld-titel"><span class="feld-nr">3</span>Name aus zwei Bausteinen</legend>
          ${NAME_TEILE.map((teile, r) => `<div class="bausteine" role="group" aria-label="${r === 0 ? 'Erster' : 'Zweiter'} Baustein">
            ${teile.map((t) => `<button type="button" class="baustein" data-reihe="${r}" data-teil="${t}" aria-pressed="${e.name[r] === t}">${t}</button>`).join('')}
          </div>`).join('')}
          <p class="klein">Echte Namen braucht es nicht. Der Account ist erfunden.</p>
        </fieldset>
        <div class="knopfreihe">
          <button type="button" class="knopf primaer gross" id="los" ${fertig ? '' : 'disabled'}>${st.account ? 'Speichern' : 'Woche beginnen'} ${icon('weiter')}</button>
          ${st.account ? '<a class="knopf gross" href="#/">Abbrechen</a>' : ''}
        </div>
      </div>
      <div class="handy-spalte">
        <div class="handy"><div class="handy-bildschirm">
          <div class="statusleiste"><span>7:30</span><span class="status-icons"><span></span><span></span><span></span></span></div>
          <div class="app-kopf"><span class="zapplo-marke">zapplo</span></div>
          <div class="profil">
            <div class="profil-bild">${e.figur !== null ? figur(e.figur, '') : `<span class="profil-leer">${icon('person', 28)}</span>`}</div>
            <p class="profil-name">${esc(nameText)}</p>
            <p class="profil-thema">${e.thema ? esc(THEMEN[e.thema].name) : 'Noch kein Thema'}</p>
            <div class="profil-zahlen"><span><b>0</b> Posts</span><span><b>0</b> Follower</span><span><b>0</b> Folge ich</span></div>
            <div class="profil-raster">${Array.from({ length: 6 }, () => '<span></span>').join('')}</div>
          </div>
        </div></div>
      </div>
    </div>`;

  app.querySelectorAll('[data-figur]').forEach((b) => b.addEventListener('click', () => { e.figur = Number(b.dataset.figur); account(); app.querySelector(`[data-figur="${e.figur}"]`).focus(); }));
  app.querySelectorAll('[data-thema]').forEach((b) => b.addEventListener('click', () => { e.thema = b.dataset.thema; account(); app.querySelector(`[data-thema="${e.thema}"]`).focus(); }));
  app.querySelectorAll('[data-reihe]').forEach((b) => b.addEventListener('click', () => {
    e.name[Number(b.dataset.reihe)] = b.dataset.teil;
    account();
    app.querySelector(`[data-reihe="${b.dataset.reihe}"][data-teil="${b.dataset.teil}"]`).focus();
  }));
  app.querySelector('#los').addEventListener('click', () => {
    const neu = !st.account;
    st.account = { figur: e.figur, thema: e.thema, name: [...e.name] };
    if (neu) st.pos = { id: 't1', phase: 'wahl' };
    entwurf = null;
    Sp.speichern();
    location.hash = neu ? '#/tag' : '#/';
  });
}

// ---------- Wochenübersicht

function woche() {
  navAktiv('woche');
  const st = Sp.get();
  const r = Sp.ergebnis();
  const aktuell = st.fertig ? 8 : Sp.aktuellerTag(st);
  const begonnen = Object.keys(st.ent).length > 0 || (st.pos && st.pos.phase !== 'wahl');
  const frei = Sp.allesFrei();
  const tagDelta = (n) => r.ereignisse.filter((x) => x.tag === n).reduce((s, x) => s + x.delta, 0);
  const tagFair = (n) => r.ereignisse.filter((x) => x.tag === n && x.f !== undefined).reduce((s, x) => s + x.f, 0);

  const zeilen = TAGE.map((t) => {
    const erledigt = t.nr < aktuell;
    const istAktuell = t.nr === aktuell;
    let aktion;
    if (erledigt) {
      const d = tagDelta(t.nr);
      aktion = `<span class="tag-ergebnis"><span class="${d < 0 ? 'minus' : ''}">${d >= 0 ? '+' : '−'}${zahl(Math.abs(d))}</span> ${icon('follower', 14)} <span>+${tagFair(t.nr)}</span> ${icon('kompass', 14)}</span>`;
    } else if (istAktuell) {
      aktion = `<a class="knopf primaer" href="#/tag">${st.pos && (st.pos.id !== t.entscheidungen[0] || st.pos.phase !== 'wahl') ? 'Weiterspielen' : 'Beginnen'}</a>`;
    } else if (frei) {
      aktion = `<a class="knopf leise" href="#/vorschau/${t.nr}">Ansehen</a>`;
    } else {
      aktion = `<span class="gesperrt">${icon('schloss', 14)}Noch zu</span>`;
    }
    return `<li class="tag-zeile${istAktuell ? ' aktuell' : ''}${erledigt ? ' erledigt' : ''}">
      <span class="tag-zeile-nr">${erledigt ? icon('haken', 16) : t.nr}</span>
      <span class="tag-zeile-text"><span class="tag-zeile-titel">Tag ${t.nr}: ${esc(t.titel)}</span><span class="tag-zeile-bereich">${esc(t.bereich)}</span></span>
      <span class="tag-zeile-aktion">${aktion}</span>
    </li>`;
  }).join('');

  let haupt;
  if (st.fertig) haupt = `<a class="knopf primaer gross" href="#/bilanz">Bilanz ansehen ${icon('weiter')}</a><a class="knopf gross" href="#/labor">${icon('labor', 16)} Algorithmus-Labor</a>`;
  else {
    haupt = `<a class="knopf primaer gross" href="#/tag">${begonnen ? `Tag ${aktuell} weiterspielen` : 'Tag 1 beginnen'} ${icon('weiter')}</a>`;
    if (Sp.bilanzOffen(st)) haupt += `<a class="knopf gross" href="#/bilanz">Woche beenden</a>`;
  }
  const endeHinweis = !st.fertig && Sp.bilanzOffen(st)
    ? `<p class="klein">„Woche beenden“ öffnet die Bilanz mit den Entscheidungen, die du schon getroffen hast. Weiterspielen kannst du danach trotzdem.</p>`
    : '';
  const lehrkraft = frei && !st.fertig
    ? `<p class="klein">Für Lehrkräfte: <a class="text-link" href="#/bilanz">Bilanz</a> · <a class="text-link" href="#/labor">Algorithmus-Labor</a></p>`
    : '';

  app.innerHTML = `
    ${vorschauBanner()}
    <div class="woche">
      <div class="woche-links">
        <div class="profil-karte">
          <div class="profil-karte-bild">${figur(st.account.figur, '')}</div>
          <div>
            <p class="profil-karte-name">${esc(accountName(st))}</p>
            <p class="klein">Thema: ${esc(THEMEN[st.account.thema].name)} · <a class="text-link" href="#/account">Ändern</a></p>
          </div>
        </div>
        ${anzeigen(r, { heute: null })}
        <div class="knopfreihe">${haupt}</div>
        ${endeHinweis}${lehrkraft}
        <figure class="woche-bild">${zimmer({ zeit: 'morgen', thema: st.account.thema, algoAuge: 0.3 })}</figure>
      </div>
      <div class="woche-rechts">
        <h2 class="abschnitt-titel">Deine Woche auf Zapplo</h2>
        <ol class="tagesliste">${zeilen}</ol>
        <div class="woche-fuss">
          <button type="button" class="knopf leise" id="neustart">${icon('neu', 16)} Neu starten</button>
        </div>
      </div>
    </div>
    <dialog class="dialog" id="neustart-dialog" aria-labelledby="neustart-titel">
      <h2 id="neustart-titel" class="abschnitt-titel">Wirklich neu starten?</h2>
      <p>Dein Account, alle Entscheidungen und dein letzter Post werden gelöscht.</p>
      <div class="knopfreihe"><button type="button" class="knopf primaer" id="neustart-ja">Neu starten</button><button type="button" class="knopf" id="neustart-nein">Abbrechen</button></div>
    </dialog>`;
  zaehlerStarten(app);
  const dlg = app.querySelector('#neustart-dialog');
  app.querySelector('#neustart').addEventListener('click', () => dlg.showModal());
  app.querySelector('#neustart-nein').addEventListener('click', () => dlg.close());
  app.querySelector('#neustart-ja').addEventListener('click', () => {
    dlg.close();
    Sp.neuStarten();
    entwurf = null;
    location.hash = '#/';
    route();
  });
}

// ---------- Router

let aufraeumen = null;

function route() {
  if (aufraeumen) { aufraeumen(); aufraeumen = null; }
  const teile = location.hash.replace(/^#\/?/, '').split('/');
  const st = Sp.get();
  window.scrollTo(0, 0);

  if (teile[0] === 'vorschau' && Sp.allesFrei()) {
    Sp.vorschauStarten(Number(teile[1]) || 1);
    location.replace('#/tag');
    return;
  }
  if (Sp.istVorschau() && teile[0] !== 'tag') Sp.vorschauBeenden();

  if (teile[0] === 'ende') { location.replace('#/bilanz'); return; }
  if (teile[0] === 'labor') { navAktiv(null); laborSeite(app); }
  else if (teile[0] === 'account') account();
  else if (!st.account) start();
  else if (teile[0] === 'tag') {
    if (st.fertig) { location.replace('#/bilanz'); return; }
    navAktiv('tag');
    aufraeumen = spieltag(app, { banner: vorschauBanner, fertig: () => { location.hash = '#/bilanz'; } });
  } else if (teile[0] === 'bilanz' && (Sp.bilanzOffen(st) || Sp.allesFrei())) { navAktiv('woche'); bilanzSeite(app, { banner: vorschauBanner }); }
  else if (teile[0] === 'zeitreise' && (Sp.bilanzOffen(st) || Sp.allesFrei())) { navAktiv('woche'); zeitreiseSeite(app, { banner: vorschauBanner, schritt: teile[1] }); }
  else woche();
  app.querySelector('h1[tabindex="-1"]')?.focus({ preventScroll: true });
  totals();
}

window.addEventListener('hashchange', route);
bilderLaden().then(() => {
  route();
  Sp.melden();
});
