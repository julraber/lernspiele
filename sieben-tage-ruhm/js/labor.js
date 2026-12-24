// Algorithmus-Labor: Die Kinder wechseln die Seite und stellen selbst ein, was Zapplo nach oben spült.
// Vier Regler, ein Feed aus zwölf Beiträgen, drei Testpersonen.
import { LABOR } from './inhalte.js';
import * as Sp from './speicher.js';
import { laborFeed, laborStimme, aufmerksamkeit, punkteBeitrag } from './regeln.js';
import { icon, algo } from './grafik.js';
import { stimmungsGesicht } from './bilder.js';
import { esc, zahl, ansage } from './ui.js';

const L = () => window.Lernspiele;
const STATUS = {
  zufrieden: { text: 'Zufrieden', icon: 'haken' },
  fehlt: { text: 'Geht so', icon: 'info' },
  genervt: { text: 'Genervt', icon: 'x' },
};
const STARTWERT = aufmerksamkeit(laborFeed(LABOR.start));
// höchste mögliche Aufmerksamkeit: die vier aufregendsten Beiträge ganz oben
const MAXWERT = LABOR.beitraege.map((b) => b.werte.streit * 3 + b.werte.neu * 2).sort((a, b) => b - a).slice(0, LABOR.sichtbar).reduce((s, x) => s + x, 0);

export function laborSeite(app) {
  const st = Sp.get();
  const regler = { ...LABOR.start, ...(st.labor || {}) };

  const reglerHtml = LABOR.regler.map((r) => `
    <div class="regler">
      <div class="regler-zeile">
        <label class="regler-name" for="regler-${r.id}">${esc(r.name)}</label>
        <span class="regler-stufe" id="stufe-${r.id}">${LABOR.stufen[regler[r.id]]}</span>
      </div>
      <p class="klein" id="text-${r.id}">${esc(r.text)}</p>
      <input type="range" class="regler-band" id="regler-${r.id}" data-regler="${r.id}" min="0" max="${LABOR.stufen.length - 1}" step="1" value="${regler[r.id]}" aria-describedby="text-${r.id}" aria-valuetext="${LABOR.stufen[regler[r.id]]}">
    </div>`).join('');

  const postHtml = (b) => `<li class="feed-post" data-id="${b.id}">
      <span class="mini-avatar" aria-hidden="true">${esc(b.von[0].toUpperCase())}</span>
      <span class="feed-inhalt"><span class="feed-von">@${esc(b.von)}</span><span class="feed-text">${esc(b.text)}</span></span>
      <span class="feed-punkte" title="Punkte im Feed"></span>
    </li>`;

  app.innerHTML = `
    <div class="seiten-kopf"><div>
      <p class="kicker">${icon('labor', 16)} Für Schnellere</p>
      <h1 class="titel" tabindex="-1">Algorithmus-Labor</h1>
      <p class="unter">${esc(LABOR.intro)}</p>
    </div></div>
    <blockquote class="frage-karte labor-auftrag"><p>${esc(LABOR.auftrag)}</p></blockquote>

    <div class="labor">
      <div class="labor-links">
        <div class="karte regler-karte">
          <div class="regler-kopf">
            <div><h2 class="abschnitt-titel">Was kommt nach oben?</h2><p class="klein">Je weiter rechts, desto mehr zählt es.</p></div>
            <span class="regler-algo" id="labor-algo" aria-hidden="true"></span>
          </div>
          ${reglerHtml}
          <button type="button" class="knopf leise klein" id="labor-zapplo">${icon('neu', 16)} So sortiert Zapplo</button>
        </div>
        <div class="anzeigen labor-anzeigen" role="group" aria-label="Ergebnis">
          <div class="anzeige">
            <p class="anzeige-titel">${icon('personen', 16)}Zufrieden</p>
            <p class="anzeige-zahl"><span id="labor-zufrieden">0</span><span class="anzeige-max"> von ${LABOR.personen.length}</span></p>
            <p class="anzeige-unter">Testpersonen</p>
          </div>
          <div class="anzeige">
            <p class="anzeige-titel">${icon('auge', 16)}Aufmerksamkeit</p>
            <p class="anzeige-zahl" id="labor-aufm">0</p>
            <p class="anzeige-unter" id="labor-aufm-unter"></p>
          </div>
        </div>
        <div id="labor-geschafft" aria-live="polite"></div>
      </div>

      <div class="handy-spalte labor-handy">
        <div class="handy"><div class="handy-bildschirm">
          <div class="statusleiste"><span>16:05</span><span class="status-icons"><span></span><span></span><span></span></span></div>
          <div class="app-kopf"><span class="zapplo-marke">zapplo</span><span class="app-profil">Für dich</span></div>
          <div class="feed">
            <ol class="feed-liste" id="feed-oben" aria-label="Die ersten ${LABOR.sichtbar} Beiträge"></ol>
            <p class="feed-grenze">Ab hier scrollen nur noch wenige weiter</p>
            <ol class="feed-liste unten" id="feed-unten" start="${LABOR.sichtbar + 1}" aria-label="Weitere Beiträge"></ol>
          </div>
          <div hidden id="feed-vorrat">${LABOR.beitraege.map(postHtml).join('')}</div>
        </div></div>
      </div>

      <div class="labor-personen">
        <h2 class="abschnitt-titel">Testpersonen</h2>
        <p class="klein abstand-unten">Sie sehen die ersten ${LABOR.sichtbar} Beiträge und sagen, wie es ihnen damit geht.</p>
        <ul class="personen-liste" id="labor-personen" aria-live="polite"></ul>
      </div>
    </div>

    <div class="knopfreihe abstand">
      ${st.account ? `<a class="knopf" href="#/${Sp.bilanzOffen(st) ? 'bilanz' : ''}">${icon('zurueck')} ${Sp.bilanzOffen(st) ? 'Zur Bilanz' : 'Zur Woche'}</a>` : `<a class="knopf" href="#/">${icon('zurueck')} Zum Spiel</a>`}
    </div>`;

  const oben = app.querySelector('#feed-oben');
  const unten = app.querySelector('#feed-unten');
  const posts = Object.fromEntries([...app.querySelectorAll('#feed-vorrat .feed-post')].map((el) => [el.dataset.id, el]));
  const ruhig = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function aktualisieren({ animieren = true, ansagen = false } = {}) {
    const feed = laborFeed(regler);

    // Feed neu ordnen, die Beiträge gleiten an ihren neuen Platz
    const vorher = {};
    if (animieren && !ruhig()) for (const [id, el] of Object.entries(posts)) if (el.isConnected && el.offsetParent) vorher[id] = el.getBoundingClientRect().top;
    feed.forEach((b, i) => {
      const el = posts[b.id];
      el.querySelector('.feed-punkte').textContent = zahl(punkteBeitrag(b, regler));
      (i < LABOR.sichtbar ? oben : unten).appendChild(el);
    });
    for (const [id, top] of Object.entries(vorher)) {
      const el = posts[id];
      const dy = top - el.getBoundingClientRect().top;
      if (!dy) continue;
      el.style.transition = 'none';
      el.style.transform = `translateY(${dy}px)`;
      el.getBoundingClientRect();
      el.style.transition = 'transform 320ms var(--kurve)';
      el.style.transform = '';
    }

    // Testpersonen
    const stimmen = LABOR.personen.map((p) => ({ p, s: laborStimme(p, feed) }));
    app.querySelector('#labor-personen').innerHTML = stimmen.map(({ p, s }) => `
      <li class="person-karte ${s.stimmung}">
        <span class="person-gesicht">${stimmungsGesicht(p.id, s.stimmung === 'genervt' ? 'genervt' : 'freundlich', '')}</span>
        <div class="person-inhalt">
          <p class="person-kopf"><span class="person-name">${esc(p.name)}, ${p.alter}</span><span class="person-status">${icon(STATUS[s.stimmung].icon, 14)}${STATUS[s.stimmung].text}</span></p>
          <p class="person-text">„${esc(s.text)}“</p>
          ${s.beitrag && s.stimmung === 'genervt' ? `<p class="klein">Wegen: ${esc(s.beitrag.text)}</p>` : ''}
        </div>
      </li>`).join('');
    const zufrieden = stimmen.filter((x) => x.s.stimmung === 'zufrieden').length;
    app.querySelector('#labor-zufrieden').textContent = zufrieden;

    // Aufmerksamkeit im Vergleich zu Zapplo
    const a = aufmerksamkeit(feed);
    const prozent = Math.round(((a - STARTWERT) / STARTWERT) * 100);
    app.querySelector('#labor-aufm').textContent = zahl(a);
    app.querySelector('#labor-aufm-unter').textContent = prozent === 0 ? 'So viel wie bei Zapplo' : `${prozent > 0 ? '+' : '−'}${Math.abs(prozent)} % gegenüber Zapplo`;
    app.querySelector('#labor-algo').innerHTML = algo(Math.max(0.12, Math.min(1, a / MAXWERT)), '');

    // Geschafft?
    const box = app.querySelector('#labor-geschafft');
    if (zufrieden === LABOR.personen.length) {
      box.innerHTML = `<div class="karte labor-geschafft">
        <p class="labor-geschafft-titel">${icon('haken', 18)} ${esc(LABOR.geschafft)}</p>
        <p>Dein Feed bringt Zapplo ${prozent < 0 ? `${Math.abs(prozent)} Prozent weniger` : 'genauso viel'} Aufmerksamkeit${prozent < 0 ? ' als vorher' : ''}.</p>
        <p class="klein">${esc(LABOR.aufmerksamkeit)}</p>
      </div>`;
      if (!st.laborGeschafft && !Sp.istVorschau()) {
        st.laborGeschafft = true;
        L()?.geloest?.('labor', 'Algorithmus-Labor');
      }
    } else box.innerHTML = '';

    if (ansagen) ansage(`${zufrieden} von ${LABOR.personen.length} zufrieden. ${stimmen.map(({ p, s }) => `${p.name}: ${STATUS[s.stimmung].text}`).join('. ')}.`);
  }

  app.querySelectorAll('[data-regler]').forEach((band) => {
    band.addEventListener('input', () => {
      const id = band.dataset.regler;
      regler[id] = Number(band.value);
      band.setAttribute('aria-valuetext', LABOR.stufen[regler[id]]);
      app.querySelector(`#stufe-${id}`).textContent = LABOR.stufen[regler[id]];
      aktualisieren();
    });
    band.addEventListener('change', () => {
      st.labor = { ...regler };
      Sp.speichern();
      aktualisieren({ animieren: false, ansagen: true });
    });
  });
  app.querySelector('#labor-zapplo').addEventListener('click', () => {
    Object.assign(regler, LABOR.start);
    app.querySelectorAll('[data-regler]').forEach((band) => {
      const id = band.dataset.regler;
      band.value = regler[id];
      band.setAttribute('aria-valuetext', LABOR.stufen[regler[id]]);
      app.querySelector(`#stufe-${id}`).textContent = LABOR.stufen[regler[id]];
    });
    st.labor = { ...regler };
    Sp.speichern();
    aktualisieren({ ansagen: true });
  });

  aktualisieren({ animieren: false });
}
