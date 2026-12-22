// Helles oder dunkles Design. Läuft früh im <head>, damit nichts hell aufblitzt.
// Ohne eigene Wahl folgt die Seite der Einstellung des Geräts.
(function () {
  var SCHLUESSEL = 'lernspiele-thema';
  var system = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function gewaehlt() {
    try {
      var v = localStorage.getItem(SCHLUESSEL);
      if (v === 'hell' || v === 'dunkel') return v;
    } catch (e) { /* Speicher gesperrt */ }
    return null;
  }
  function aktuell() {
    return gewaehlt() || (system && system.matches ? 'dunkel' : 'hell');
  }
  function anwenden(doc, thema) {
    var html = doc.documentElement;
    if (html.classList.contains('dunkel') === (thema === 'dunkel')) return;
    // Beim Umschalten keine eigenen Farbübergänge der Knöpfe abspielen
    html.classList.add('ls-ohne-uebergang');
    html.classList.toggle('dunkel', thema === 'dunkel');
    var win = doc.defaultView || window;
    win.requestAnimationFrame(function () {
      win.requestAnimationFrame(function () { html.classList.remove('ls-ohne-uebergang'); });
    });
  }

  anwenden(document, aktuell());
  // Andere Seiten (Übersicht, Spiel im Rahmen) haben umgeschaltet
  window.addEventListener('storage', function (e) {
    if (e.key === SCHLUESSEL) anwenden(document, aktuell());
  });
  if (system && system.addEventListener) {
    system.addEventListener('change', function () { anwenden(document, aktuell()); });
  }

  window.LernspieleThema = {
    aktuell: aktuell,
    anwenden: anwenden,
    speichern: function (thema) {
      try {
        // Entspricht die Wahl dem Gerät, wieder dem Gerät folgen
        var geraet = system && system.matches ? 'dunkel' : 'hell';
        if (thema === geraet) localStorage.removeItem(SCHLUESSEL);
        else localStorage.setItem(SCHLUESSEL, thema);
      } catch (e) { /* Speicher gesperrt */ }
    },
  };
})();
