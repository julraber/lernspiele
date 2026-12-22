/* Gemeinsamer Baustein für jedes Spiel. Im <head> jedes Spiels vor allen anderen Skripten einbinden:
     <script src="/gemeinsam/spiel.js"></script>
   Er sorgt dafür, dass
   - ein direkt geöffnetes Spiel über die Übersicht startet (dort sind Anmeldung und Musik),
   - jedes Konto seinen eigenen Spielstand hat (window.Lernspiele.schluessel),
   - der Spielstand der Kinder auf dem Server liegt und auf jedem Gerät weitergeht,
   - Lehrkräfte mit „Alles freischalten“ alles öffnen können (window.Lernspiele.allesFrei),
   - die Leiste des Spiels Musik, Konto-Menü und den Weg zur Übersicht bekommt. */
(function () {
  'use strict';
  var SITZUNG = 'lernspiele-sitzung';
  var spiel = location.pathname.split('/').filter(Boolean)[0] || '';
  var pfad = location.pathname.replace(/^\//, '') + location.search + location.hash;

  var hub = null;
  try {
    if (window.top !== window.self && window.top.location.origin === location.origin) hub = window.top.Lernspiele || null;
  } catch (e) {
    hub = null;
  }

  function stoppen(weiterleiten) {
    // Ohne Konto wird nichts gespeichert, was später einem Kind gehören könnte
    window.Lernspiele = { schluessel: function (b) { return b + '@weg'; }, allesFrei: false, konto: null, gestoppt: true };
    document.documentElement.style.visibility = 'hidden';
    if (weiterleiten) location.replace(weiterleiten);
    // Rest der Seite nicht mehr laden (nicht beim Weiterleiten, das würde die Weiterleitung abbrechen)
    else try { window.stop(); } catch (e) { /* alter Browser */ }
  }

  // Direkt geöffnet (oder in einer fremden Seite): über die Übersicht starten
  if (!hub) {
    stoppen(window.top === window.self ? '/?spiel=' + encodeURIComponent(pfad) : null);
    return;
  }

  var sitzung = null;
  try {
    sitzung = JSON.parse(localStorage.getItem(SITZUNG));
  } catch (e) {
    sitzung = null;
  }
  if (!sitzung || !sitzung.token || !sitzung.konto || sitzung.ablauf < Date.now()) {
    hub.anmeldungNoetig();
    stoppen();
    return;
  }
  var konto = sitzung.konto;
  var zeichen = (konto.art === 'lehrkraft' ? 'l' : 's') + konto.id;
  var istKind = konto.art === 'schueler';

  // ---------- Spielstand pro Konto, bei Kindern zusätzlich auf dem Server
  var beobachtet = {}; // Schlüssel im Speicher → Grundname
  var Speicher = window.Storage && window.Storage.prototype;
  var setzen = Speicher.setItem;
  var entfernen = Speicher.removeItem;
  var lesen = Speicher.getItem;
  var zeit = 0;
  var offen = false;

  function hochladen(beimVerlassen) {
    clearTimeout(zeit);
    if (!offen || !istKind) return;
    offen = false;
    var daten = {};
    var leer = true;
    Object.keys(beobachtet).forEach(function (k) {
      var v = lesen.call(localStorage, k);
      if (v !== null) {
        daten[beobachtet[k]] = v;
        leer = false;
      }
    });
    var jetzt = Date.now();
    try {
      fetch('/api/spielstand/' + encodeURIComponent(spiel), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + sitzung.token },
        body: JSON.stringify({ daten: leer ? null : daten, geaendert: jetzt }),
        keepalive: !!beimVerlassen,
      }).catch(function () { offen = true; });
    } catch (e) {
      offen = true;
    }
  }
  function vormerken(k) {
    if (!beobachtet[k]) return;
    setzen.call(localStorage, k + '#zeit', String(Date.now()));
    offen = true;
    clearTimeout(zeit);
    zeit = setTimeout(hochladen, 2500);
  }
  Speicher.setItem = function (k, v) {
    setzen.call(this, k, v);
    if (this === localStorage) vormerken(String(k));
  };
  Speicher.removeItem = function (k) {
    entfernen.call(this, k);
    if (this === localStorage) vormerken(String(k));
  };
  window.addEventListener('pagehide', function () { hochladen(true); });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') hochladen(true);
  });

  // ---------- Fortschritt und Fehler für die Auswertung der Lehrkräfte (nur bei Kindern)
  var ereignisse = [];
  var fortschrittNeu = null;
  var fortschrittText = '';
  var meldeZeit = 0;
  function melden(beimVerlassen) {
    clearTimeout(meldeZeit);
    if (!istKind || (!ereignisse.length && !fortschrittNeu)) return;
    var teil = ereignisse.splice(0, 60);
    var body = { ereignisse: teil };
    if (fortschrittNeu) body.fortschritt = fortschrittNeu;
    fortschrittNeu = null;
    try {
      fetch('/api/meldungen/' + encodeURIComponent(spiel), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + sitzung.token },
        body: JSON.stringify(body),
        keepalive: !!beimVerlassen,
      }).catch(function () { /* verloren: Fehlerzahlen sind keine Spielstände */ });
    } catch (e) { /* egal */ }
    if (ereignisse.length) meldeZeit = setTimeout(melden, 1500);
  }
  function vormerkenMeldung() {
    clearTimeout(meldeZeit);
    meldeZeit = setTimeout(melden, 4000);
  }
  function ereignis(art, aufgabe, titel, antwort) {
    if (!istKind || !aufgabe) return;
    var e = { a: String(aufgabe).replace(/[^\w.:-]/g, '-').slice(0, 60), art: art };
    if (titel) e.t = String(titel).slice(0, 120);
    if (antwort) e.w = String(antwort).slice(0, 80);
    ereignisse.push(e);
    if (ereignisse.length >= 50) melden(); else vormerkenMeldung();
  }
  window.addEventListener('pagehide', function () { melden(true); });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') melden(true);
  });

  var allesFrei = false;
  if (!istKind) {
    try {
      allesFrei = localStorage.getItem('lernspiele-alles-frei') !== '0';
    } catch (e) {
      allesFrei = true;
    }
  }

  window.Lernspiele = {
    konto: konto,
    token: sitzung.token,
    spiel: spiel,
    allesFrei: allesFrei,
    // Schlüssel für den Speicher des Spiels. sync: false für Dinge, die nicht auf den Server sollen.
    schluessel: function (grundname, optionen) {
      var k = grundname + '@' + zeichen;
      if (!optionen || optionen.sync !== false) beobachtet[k] = grundname;
      return k;
    },
    jetztSpeichern: function () { hochladen(false); },
    // Eine Aufgabe wurde falsch beantwortet. antwort nur bei festen Auswahllisten, nie Freitext.
    falsch: function (aufgabe, titel, antwort) { ereignis('falsch', aufgabe, titel, antwort); },
    // Eine Aufgabe ist gelöst
    geloest: function (aufgabe, titel) { ereignis('geloest', aufgabe, titel); },
    // Zusammenfassung des Spielstands: { geloest, gesamt, sterne, sterneMax, stand }
    fortschritt: function (f) {
      if (!istKind || !f) return;
      var text = JSON.stringify(f);
      if (text === fortschrittText) return;
      fortschrittText = text;
      fortschrittNeu = f;
      vormerkenMeldung();
    },
  };

  // ---------- Verbindung zur Übersicht
  // Der erste Klick im Spiel erlaubt dem Browser die Musik
  ['pointerdown', 'keydown'].forEach(function (ev) {
    document.addEventListener(ev, function () { try { hub.geste(); } catch (e) { /* egal */ } }, { capture: true });
  });
  // Die Übersicht merkt sich, wo im Spiel man ist
  window.addEventListener('hashchange', function () {
    try { hub.ort(location.pathname.replace(/^\//, '') + location.search + location.hash); } catch (e) { /* egal */ }
  });

  // Leiste: Musik, Konto-Menü und der Weg zur Übersicht
  document.documentElement.classList.add('embedded', 'ls-eingebettet');
  var css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = '/gemeinsam/leiste.css';
  document.head.appendChild(css);
  function leiste() {
    import('/gemeinsam/leiste.js').then(function (m) { m.inSpiel(document); }).catch(function () { /* ohne Leiste weiter */ });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', leiste);
  else leiste();
})();
