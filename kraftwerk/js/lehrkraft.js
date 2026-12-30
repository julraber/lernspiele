import { groups, standard, keys, profiles } from './config.js';
export function panel(game) {
  if (!game?.frei) return '';
  return `<details class="card-form" id="kraftwerk"><summary style="cursor:pointer;font-weight:bold">Konjunktiv-Kraftwerk · Übungen einstellen</summary>
 <p class="muted">Änderungen gelten beim nächsten Spielstart. Eine geänderte Auswahl startet eine neue Runde. Die Fehlerhistorie bleibt erhalten.</p>
 <label>Profil <select name="profil">${Object.keys(profiles)
   .map((p) => '<option>' + p + '</option>')
   .join('')}<option disabled>Individuell</option></select></label>
 ${groups
   .map(
     ([label, fields]) =>
       `<fieldset class="practice"><legend>${label}</legend>${Object.entries(fields)
         .map(([k, v]) => `<label class="check"><input type="checkbox" name="${k}"> ${v}</label>`)
         .join('')}</fieldset>`,
   )
   .join('')}
 <p class="muted">Ersatzformen brauchen Konjunktiv II, Aktiv und Gegenwart. Umformungen brauchen beide Formen. Das Expertenlabor nutzt die freigegebenen Modi und greift für Futur II auf Konjunktiv I zurück.</p>
 <p role="status"></p><button class="btn" type="button">Einstellungen speichern</button></details>`;
}
export function setup(game, save, toast) {
  const box = document.querySelector('#kraftwerk');
  if (!box) return;
  const field = (k) => box.querySelector('[name="' + k + '"]');
  const read = () => Object.fromEntries(keys.map((k) => [k, field(k).checked]));
  const write = (o) => keys.forEach((k) => (field(k).checked = o[k]));
  const profile = field('profil');
  const note = box.querySelector('[role=status]');
  const update = () => {
    const o = read();
    profile.value =
      Object.keys(profiles).find((p) => keys.every((k) => profiles[p][k] === o[k])) || 'Individuell';
    const form = (o.aktiv || o.passiv) && (((o.eins || o.zwei) && (o.jetzt || o.vor)) || (o.eins && o.nach));
    const bonus =
      (o.eins && o.futur && (o.aktiv || (o.komplex && o.passiv))) ||
      (form && o.passiv && (o.komplex || (o.aktiv && o.transfer)));
    const error =
      !form && !o.funktion
        ? 'Bitte eine mögliche Kombination aus Modus, Zeit und Form wählen.'
        : o.extra && !bonus
          ? 'Für das Expertenlabor bitte Futur II mit Konjunktiv I, Passivaufgaben oder Umformungen aktivieren.'
          : '';
    note.textContent = error;
    box.querySelector('button').disabled = !!error;
  };
  write({ ...standard, ...game.einstellungen });
  update();
  box.onchange = (e) => {
    if (e.target === profile) write(profiles[profile.value]);
    update();
  };
  box.querySelector('button').onclick = async () => {
    const controls = box.querySelectorAll('input,select,button');
    controls.forEach((c) => (c.disabled = true));
    try {
      await save(read());
      toast('Kraftwerk gespeichert');
    } catch (e) {
      note.textContent = e.message;
    } finally {
      controls.forEach((c) => (c.disabled = false));
    }
  };
}
export function overview(rows, esc) {
  const map = new Map();
  for (const a of rows) {
    const e = map.get(a.aufgabe) || {
      name: (a.titel || '').replace(/\bK (II?)\b/g, 'Konjunktiv $1'),
      n: 0,
      bad: 0,
    };
    e.n += a.versuche;
    e.bad += a.fehler;
    map.set(a.aufgabe, e);
  }
  if (!map.size) return '';
  const data = [...map.values()].filter((e) => e.n).sort((a, b) => b.bad / b.n - a.bad / a.n);
  return (
    '<details class="card-form"><summary>Konjunktiv-Kraftwerk · Trefferquote je Bereich</summary><p>Alle Versuche einschließlich Korrekturen. ★ kennzeichnet das Expertenlabor.</p><table><thead><tr><th>Bereich</th><th>Richtig</th><th>Quote</th></tr></thead><tbody>' +
    data
      .map(
        (e) =>
          '<tr><td>' +
          esc(e.name) +
          '</td><td>' +
          (e.n - e.bad) +
          ' / ' +
          e.n +
          '</td><td>' +
          Math.round(100 * (1 - e.bad / e.n)) +
          ' %</td></tr>',
      )
      .join('') +
    '</tbody></table></details>'
  );
}
