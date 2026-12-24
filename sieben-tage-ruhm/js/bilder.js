// Bilder aus ChatGPT (siehe BILDER.md). Fehlt ein Bild, zeichnet das Spiel einen Vektor-Platzhalter.
// Die Bögen sind 2 × 2 aufgeteilt, jedes Feld wird per background-position ausgeschnitten.
import { bueste, postbild } from './grafik.js';
import { GESICHTER, THEMEN } from './inhalte.js';

const DATEIEN = ['titelbild', 'avatare', 'mila', 'freunde', 'vico-lenny', 'testpersonen', 'postbilder'];
const da = {};

export function bilderLaden() {
  return Promise.all(DATEIEN.map((name) => new Promise((ok) => {
    const img = new Image();
    const fertig = (wert) => { da[name] = wert; ok(); };
    img.onload = () => fertig(true);
    img.onerror = () => fertig(false);
    setTimeout(() => fertig(!!da[name]), 2500);
    img.src = `bilder/${name}.webp`;
  })));
}

export const bildDa = (name) => !!da[name];

const POS = ['0% 0%', '100% 0%', '0% 100%', '100% 100%'];

function bogenFeld(bogen, feld, alt, cls = '') {
  return `<span class="bogen ${cls}" role="img" aria-label="${alt}" style="background-image:url(bilder/${bogen}.webp);background-position:${POS[feld]}"></span>`;
}

// Gesicht einer Person, z. B. gesicht('mila-verletzt')
export function gesicht(schluessel, alt = '') {
  const [bogen, feld] = GESICHTER[schluessel] || [];
  if (bogen && bildDa(bogen)) return bogenFeld(bogen, feld, alt, 'rund');
  const [person, stimmung] = schluessel.split('-');
  return bueste(person, stimmung, alt);
}

// Gesicht mit Stimmung: gibt es das Bild genau so nicht, wird das freundliche Bild derselben Person gezeigt
export function stimmungsGesicht(person, stimmung, alt = '') {
  const genau = `${person}-${stimmung}`;
  const [bogen, feld] = GESICHTER[genau] || GESICHTER[`${person}-freundlich`] || [];
  if (bogen && bildDa(bogen)) return bogenFeld(bogen, GESICHTER[genau] ? feld : GESICHTER[`${person}-freundlich`][1], alt, 'rund');
  return bueste(person, stimmung, alt);
}

// Spielfigur 0 bis 3
export function figur(nr, alt = '') {
  if (bildDa('avatare')) return bogenFeld('avatare', nr, alt, 'rund');
  return bueste(`figur${nr}`, 'freundlich', alt);
}

// Foto für einen Post: 'thema' (Kuchen, Skateboard oder Katze) oder 'mila'
export function foto(art, thema, { sticker = false, unscharf = false } = {}) {
  const feld = art === 'mila' ? 3 : THEMEN[thema].foto;
  const alt = art === 'mila' ? (sticker ? 'Mila schläft im Bus, ihr Gesicht ist mit einem Sticker verdeckt' : 'Mila schläft im Bus') : THEMEN[thema].fotoText;
  let inhalt;
  if (bildDa('postbilder')) {
    inhalt = bogenFeld('postbilder', feld, alt, 'eckig');
    // zweiter Sticker auf dem Spiegelbild im Busfenster
    if (sticker) inhalt += '<span class="foto-sticker" aria-hidden="true"></span><span class="foto-sticker spiegel" aria-hidden="true"></span>';
  } else {
    inhalt = postbild(art === 'mila' ? 'mila' : ['kuchen', 'skateboard', 'katze'][feld], { sticker });
  }
  return `<span class="foto${unscharf ? ' unscharf' : ''}">${inhalt}</span>`;
}
