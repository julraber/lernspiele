// Avatar für den Praktikumsausweis: ein Brustbild als Vektorgrafik (viewBox 0 0 200 200).
// Jede Eigenschaft ist eine Zahl, die eine Variante aus den Listen unten auswählt.

let uid = 0;

// ---------------------------------------------------------------- Farben

function mix(hex, to, t) {
  const a = hex.match(/\w\w/g).map((h) => parseInt(h, 16));
  const b = to.match(/\w\w/g).map((h) => parseInt(h, 16));
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
const dark = (c, t = 0.25) => mix(c, '#1a1410', t);
const light = (c, t = 0.25) => mix(c, '#ffffff', t);

export const SKINS = [
  { name: 'Sehr hell', c: '#f7dcc8' },
  { name: 'Hell', c: '#ecc19f' },
  { name: 'Mittel', c: '#d69e78' },
  { name: 'Dunkel', c: '#a8704b' },
  { name: 'Sehr dunkel', c: '#6e4329' },
];
export const HAIR_COLORS = [
  { name: 'Schwarz', c: '#2a2220' },
  { name: 'Dunkelbraun', c: '#4b3022' },
  { name: 'Hellbraun', c: '#8b5b37' },
  { name: 'Blond', c: '#d6ad66' },
  { name: 'Rot', c: '#a8532f' },
];
export const EYE_COLORS = [
  { name: 'Braun', c: '#6d4428' },
  { name: 'Dunkelbraun', c: '#3c2416' },
  { name: 'Blau', c: '#4a80b8' },
  { name: 'Grün', c: '#5c8a48' },
  { name: 'Grau', c: '#7f8c98' },
];
const LIPSTICKS = [null, '#c9746f', '#b8323a', '#8c2d4f'];
const SHADOWS = [null, '#9a6a4c', '#c98a98', '#6e8fb8'];

// ---------------------------------------------------------------- Hintergründe

function bgOffice(id) {
  return `
  <rect width="200" height="200" fill="#e6ecf1"/>
  <rect x="0" y="150" width="200" height="50" fill="#d8dfe6"/>
  <g>
    <rect x="18" y="20" width="100" height="92" rx="3" fill="#f7f9fb"/>
    <rect x="22" y="24" width="92" height="84" fill="url(#${id}sky)"/>
    <g fill="#9fb6c9">
      <rect x="24" y="70" width="12" height="38"/><rect x="38" y="58" width="16" height="50"/><rect x="56" y="76" width="10" height="32"/>
      <rect x="68" y="50" width="18" height="58"/><rect x="88" y="66" width="14" height="42"/><rect x="104" y="78" width="10" height="30"/>
    </g>
    <g fill="#c8d8e5">
      <rect x="41" y="62" width="3" height="4"/><rect x="47" y="62" width="3" height="4"/><rect x="41" y="70" width="3" height="4"/><rect x="47" y="78" width="3" height="4"/>
      <rect x="72" y="56" width="3" height="4"/><rect x="78" y="56" width="3" height="4"/><rect x="72" y="64" width="3" height="4"/><rect x="78" y="72" width="3" height="4"/><rect x="72" y="80" width="3" height="4"/>
      <rect x="91" y="70" width="3" height="4"/><rect x="96" y="78" width="3" height="4"/>
    </g>
    <rect x="66" y="24" width="4" height="84" fill="#f7f9fb"/>
    <rect x="22" y="62" width="92" height="3" fill="#f7f9fb"/>
    <rect x="14" y="110" width="108" height="6" rx="2" fill="#cfd8e1"/>
  </g>
  <g>
    <rect x="140" y="34" width="52" height="4" rx="1" fill="#b99a76"/>
    <rect x="144" y="16" width="6" height="18" fill="#0f7c80"/><rect x="151" y="20" width="5" height="14" fill="#e3b04b"/><rect x="157" y="14" width="7" height="20" fill="#c8655a"/><rect x="165" y="22" width="5" height="12" fill="#7f9aa9" transform="rotate(-12 167 28)"/>
    <circle cx="182" cy="28" r="6" fill="#9cc2a0"/>
  </g>
  <g>
    <path d="M166 150 L170 120 L186 120 L190 150 Z" fill="#c98f62"/>
    <path d="M166 150 L190 150 L189 156 L167 156 Z" fill="#b07a52"/>
    <path d="M178 122 C170 104 160 100 152 96 C162 98 172 104 178 116 C176 100 180 88 188 80 C184 92 182 104 182 118 C186 106 194 100 200 98 C192 104 186 112 184 122 Z" fill="#5f8f5a"/>
    <path d="M178 120 C172 108 166 104 158 100" stroke="#4c7a49" stroke-width="1" fill="none"/>
  </g>
  <defs><linearGradient id="${id}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bcd8ec"/><stop offset="1" stop-color="#e6f0f6"/></linearGradient></defs>`;
}

function bgPark(id) {
  return `
  <defs><linearGradient id="${id}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9cc9e8"/><stop offset="1" stop-color="#dcecf2"/></linearGradient></defs>
  <rect width="200" height="200" fill="url(#${id}sky)"/>
  <g fill="#fff" opacity="0.9"><ellipse cx="40" cy="30" rx="18" ry="7"/><ellipse cx="52" cy="26" rx="12" ry="8"/><ellipse cx="160" cy="22" rx="16" ry="6"/><ellipse cx="170" cy="18" rx="10" ry="7"/></g>
  <path d="M0 120 C40 104 80 112 110 106 C140 100 170 108 200 102 L200 200 L0 200 Z" fill="#a9cf8f"/>
  <path d="M0 140 C50 128 90 138 130 130 C160 124 180 130 200 126 L200 200 L0 200 Z" fill="#8fbf74"/>
  <g>
    <rect x="22" y="80" width="6" height="44" fill="#7a5a3e"/>
    <circle cx="25" cy="70" r="22" fill="#5e9a58"/><circle cx="12" cy="80" r="14" fill="#5e9a58"/><circle cx="38" cy="80" r="14" fill="#5e9a58"/>
    <circle cx="20" cy="62" r="10" fill="#76b06c"/><circle cx="34" cy="70" r="6" fill="#76b06c"/>
  </g>
  <g>
    <rect x="170" y="74" width="6" height="40" fill="#7a5a3e"/>
    <circle cx="173" cy="64" r="20" fill="#4f8a4c"/><circle cx="186" cy="74" r="13" fill="#4f8a4c"/><circle cx="160" cy="74" r="12" fill="#4f8a4c"/>
    <circle cx="168" cy="56" r="8" fill="#6aa462"/>
  </g>
  <path d="M86 200 C92 170 104 150 112 136 L122 136 C118 152 116 172 124 200 Z" fill="#e5d4b0"/>
  <g fill="#f4d35e"><circle cx="58" cy="150" r="2"/><circle cx="64" cy="156" r="2"/><circle cx="146" cy="148" r="2"/></g>
  <g fill="#e98fa0"><circle cx="70" cy="146" r="2"/><circle cx="150" cy="156" r="2"/></g>`;
}

function bgNight(id) {
  return `
  <defs><linearGradient id="${id}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2a48"/><stop offset="1" stop-color="#3a4a6e"/></linearGradient></defs>
  <rect width="200" height="200" fill="url(#${id}sky)"/>
  <circle cx="160" cy="34" r="12" fill="#f3ead2"/><circle cx="165" cy="31" r="11" fill="#26355a"/>
  <g fill="#f3ead2"><circle cx="30" cy="20" r="1"/><circle cx="62" cy="36" r="1.2"/><circle cx="96" cy="14" r="1"/><circle cx="128" cy="28" r="0.8"/><circle cx="186" cy="60" r="1"/><circle cx="14" cy="52" r="0.8"/></g>
  <g fill="#2a3656">
    <rect x="0" y="92" width="28" height="108"/><rect x="26" y="70" width="30" height="130"/><rect x="54" y="104" width="24" height="96"/>
    <rect x="124" y="84" width="26" height="116"/><rect x="148" y="62" width="30" height="138"/><rect x="176" y="98" width="24" height="102"/>
  </g>
  <rect x="38" y="60" width="6" height="10" fill="#2a3656"/><path d="M161 62 L163 46 L165 62 Z" fill="#2a3656"/>
  <g fill="#f2c76e">
    <rect x="6" y="100" width="4" height="5"/><rect x="16" y="112" width="4" height="5"/><rect x="6" y="124" width="4" height="5"/>
    <rect x="32" y="78" width="4" height="5"/><rect x="44" y="78" width="4" height="5"/><rect x="32" y="92" width="4" height="5"/><rect x="44" y="104" width="4" height="5"/><rect x="38" y="118" width="4" height="5"/>
    <rect x="60" y="112" width="4" height="5"/><rect x="68" y="124" width="4" height="5"/>
    <rect x="130" y="92" width="4" height="5"/><rect x="140" y="104" width="4" height="5"/><rect x="130" y="118" width="4" height="5"/>
    <rect x="154" y="70" width="4" height="5"/><rect x="166" y="70" width="4" height="5"/><rect x="154" y="84" width="4" height="5"/><rect x="166" y="98" width="4" height="5"/><rect x="160" y="112" width="4" height="5"/>
    <rect x="182" y="106" width="4" height="5"/><rect x="190" y="120" width="4" height="5"/>
  </g>
  <g fill="#8fa0c4" opacity="0.6"><rect x="16" y="100" width="4" height="5"/><rect x="60" y="124" width="4" height="5"/><rect x="140" y="92" width="4" height="5"/><rect x="190" y="106" width="4" height="5"/></g>`;
}

function bgBeach(id) {
  return `
  <defs>
    <linearGradient id="${id}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1a982"/><stop offset="0.55" stop-color="#f8d29a"/><stop offset="1" stop-color="#fbe6bd"/></linearGradient>
    <linearGradient id="${id}sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5f9fb3"/><stop offset="1" stop-color="#3f7f96"/></linearGradient>
  </defs>
  <rect width="200" height="200" fill="url(#${id}sky)"/>
  <circle cx="58" cy="104" r="22" fill="#fbe3a6"/><circle cx="58" cy="104" r="16" fill="#fff1c9"/>
  <g fill="#f6bfa1" opacity="0.8"><ellipse cx="150" cy="40" rx="24" ry="4"/><ellipse cx="166" cy="48" rx="16" ry="3"/><ellipse cx="30" cy="56" rx="18" ry="3"/></g>
  <rect x="0" y="110" width="200" height="40" fill="url(#${id}sea)"/>
  <g stroke="#fbe3a6" stroke-width="1.4" stroke-linecap="round" opacity="0.8"><path d="M40 116 L76 116"/><path d="M46 122 L70 122"/><path d="M52 128 L64 128"/></g>
  <g stroke="#a9d2dd" stroke-width="1" stroke-linecap="round" opacity="0.6"><path d="M110 120 L126 120"/><path d="M150 130 L170 130"/><path d="M12 136 L28 136"/></g>
  <path d="M0 146 C40 140 80 148 120 142 C150 138 180 144 200 140 L200 200 L0 200 Z" fill="#ecd3a2"/>
  <path d="M0 146 C40 140 80 148 120 142 C150 138 180 144 200 140" stroke="#fff6e4" stroke-width="2" fill="none" opacity="0.8"/>
  <g>
    <path d="M178 200 C176 170 172 140 166 112" stroke="#7a5a3e" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M166 112 C150 106 140 110 132 118 C146 110 156 110 166 114 Z" fill="#4f8a4c"/><path d="M166 112 C176 100 188 98 198 102 C186 102 176 106 168 114 Z" fill="#5e9a58"/>
    <path d="M166 112 C160 96 152 90 142 88 C154 94 160 102 164 114 Z" fill="#5e9a58"/><path d="M166 112 C170 98 178 90 190 86 C180 94 172 102 168 114 Z" fill="#4f8a4c"/>
  </g>`;
}

function bgStudio(id) {
  return `
  <defs><radialGradient id="${id}st" cx="0.5" cy="0.45" r="0.7"><stop offset="0" stop-color="#eef3f6"/><stop offset="1" stop-color="#c9d4dc"/></radialGradient></defs>
  <rect width="200" height="200" fill="url(#${id}st)"/>
  <circle cx="100" cy="86" r="62" fill="none" stroke="#ffffff" stroke-width="10" opacity="0.9"/>
  <circle cx="100" cy="86" r="62" fill="none" stroke="#dfe6ec" stroke-width="2"/>
  <g>
    <rect x="8" y="24" width="30" height="40" rx="3" fill="#f7f9fb" stroke="#c3cdd6"/>
    <path d="M23 64 L23 150 M23 150 L12 168 M23 150 L34 168 M23 150 L23 168" stroke="#5b6573" stroke-width="2" fill="none" stroke-linecap="round"/>
    <rect x="164" y="28" width="28" height="36" rx="3" fill="#f7f9fb" stroke="#c3cdd6"/>
    <path d="M178 64 L178 150 M178 150 L168 168 M178 150 L188 168" stroke="#5b6573" stroke-width="2" fill="none" stroke-linecap="round"/>
  </g>`;
}

export const BACKGROUNDS = [
  { name: 'Büro', draw: bgOffice },
  { name: 'Park', draw: bgPark },
  { name: 'Stadt bei Nacht', draw: bgNight },
  { name: 'Strand', draw: bgBeach },
  { name: 'Fotostudio', draw: bgStudio },
];

// ---------------------------------------------------------------- Oberteile

const BODY = 'M18 200 C20 172 40 156 76 148 Q100 162 124 148 C160 156 180 172 182 200 Z';
const SHADE_L = 'M18 200 C20 176 34 162 56 154 C46 170 44 186 46 200 Z';
const SHADE_R = 'M182 200 C180 176 166 162 144 154 C154 170 156 186 154 200 Z';

function lanyard() {
  return `<path d="M86 150 C88 168 92 186 95 200 M114 150 C112 168 108 186 105 200" stroke="#0f7c80" stroke-width="4" fill="none"/>
  <path d="M86 150 C88 168 92 186 95 200" stroke="#3fa1a4" stroke-width="1" fill="none" opacity="0.7"/>`;
}

function topHoodie(id) {
  const c = '#4f78a6';
  return `
  <path d="${BODY}" fill="${c}"/>
  <path d="${SHADE_L}" fill="${dark(c, 0.18)}"/><path d="${SHADE_R}" fill="${dark(c, 0.18)}"/>
  <path d="M66 152 C74 170 126 170 134 152 C128 148 120 146 114 146 C110 158 90 158 86 146 C80 146 72 148 66 152 Z" fill="${dark(c, 0.28)}"/>
  <path d="M70 152 C80 164 120 164 130 152" stroke="${light(c, 0.2)}" stroke-width="1.2" fill="none"/>
  <path d="M92 160 L90 188 M108 160 L110 188" stroke="#eef2f6" stroke-width="2" fill="none" stroke-linecap="round"/>
  <rect x="88.5" y="186" width="3" height="6" rx="1" fill="#c9d2dc"/><rect x="108.5" y="186" width="3" height="6" rx="1" fill="#c9d2dc"/>
  <path d="M64 200 L70 184 L130 184 L136 200" stroke="${dark(c, 0.25)}" stroke-width="1.5" fill="none"/>
  <g stroke="${dark(c, 0.22)}" stroke-width="1" fill="none" opacity="0.8"><path d="M52 170 C56 180 58 190 58 200"/><path d="M148 170 C144 180 142 190 142 200"/><path d="M76 176 C80 178 84 178 86 176"/></g>`;
}

function topTee(id) {
  const c = '#ece6d8';
  return `
  <path d="${BODY}" fill="${c}"/>
  <path d="${SHADE_L}" fill="${dark(c, 0.1)}"/><path d="${SHADE_R}" fill="${dark(c, 0.1)}"/>
  <path d="M78 148 Q100 166 122 148" stroke="${dark(c, 0.2)}" stroke-width="4" fill="none"/>
  <path d="M50 160 C46 172 44 186 44 200 M150 160 C154 172 156 186 156 200" stroke="${dark(c, 0.15)}" stroke-width="1" fill="none"/>
  <g transform="translate(100 182)">
    <circle cx="6" cy="-6" r="5" fill="#e3a74b"/>
    <path d="M-14 6 L-4 -6 L2 0 L6 -3 L14 6 Z" fill="#0f7c80"/>
    <path d="M-4 -6 L-1 -2.5 L-6 -1 Z" fill="#fff" opacity="0.7"/>
  </g>
  <g stroke="${dark(c, 0.14)}" stroke-width="0.8" fill="none"><path d="M70 172 C74 176 78 178 82 178"/><path d="M128 174 C124 178 120 180 116 180"/></g>`;
}

function topShirt(id) {
  const c = '#a9c7dd';
  return `
  <defs><pattern id="${id}chk" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${c}"/><path d="M0 0 H8 M0 0 V8" stroke="${light(c, 0.35)}" stroke-width="1.6"/><path d="M4 0 V8 M0 4 H8" stroke="${dark(c, 0.08)}" stroke-width="0.6"/></pattern></defs>
  <path d="${BODY}" fill="url(#${id}chk)"/>
  <path d="${SHADE_L}" fill="${dark(c, 0.2)}" opacity="0.5"/><path d="${SHADE_R}" fill="${dark(c, 0.2)}" opacity="0.5"/>
  <path d="M100 160 L100 200" stroke="${dark(c, 0.2)}" stroke-width="1.2"/>
  <path d="M103 160 L103 200" stroke="${dark(c, 0.12)}" stroke-width="0.8"/>
  <g fill="#f4f7fa" stroke="${dark(c, 0.25)}" stroke-width="0.6"><circle cx="101.5" cy="170" r="1.8"/><circle cx="101.5" cy="184" r="1.8"/><circle cx="101.5" cy="198" r="1.8"/></g>
  <path d="M78 146 L100 162 L92 172 L72 152 Z" fill="${light(c, 0.55)}" stroke="${dark(c, 0.25)}" stroke-width="0.8"/>
  <path d="M122 146 L100 162 L108 172 L128 152 Z" fill="${light(c, 0.55)}" stroke="${dark(c, 0.25)}" stroke-width="0.8"/>
  <path d="M116 176 H132 V190 C132 192 130 193 124 193 C118 193 116 192 116 190 Z" fill="none" stroke="${dark(c, 0.25)}" stroke-width="0.9"/>`;
}

function topStripes(id) {
  const c = '#2f3e5c';
  return `
  <defs>
    <clipPath id="${id}clip"><path d="${BODY}"/></clipPath>
    <pattern id="${id}str" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${c}"/><rect y="6" width="10" height="4" fill="#f1ede4"/></pattern>
  </defs>
  <path d="${BODY}" fill="url(#${id}str)"/>
  <g clip-path="url(#${id}clip)">
    <path d="${SHADE_L}" fill="#000" opacity="0.14"/><path d="${SHADE_R}" fill="#000" opacity="0.14"/>
  </g>
  <path d="M76 148 Q100 164 124 148" stroke="${c}" stroke-width="7" fill="none"/>
  <path d="M77 148 Q100 162 123 148" stroke="${light(c, 0.2)}" stroke-width="1" fill="none" stroke-dasharray="1.5 1.5"/>`;
}

function topJacket(id) {
  const c = '#5b7fa9';
  return `
  <path d="${BODY}" fill="${c}"/>
  <path d="M78 148 Q100 168 122 148 L114 200 L86 200 Z" fill="#f2efe8"/>
  <path d="M80 150 Q100 164 120 150" stroke="#d8d3c8" stroke-width="2" fill="none"/>
  <path d="${SHADE_L}" fill="${dark(c, 0.2)}"/><path d="${SHADE_R}" fill="${dark(c, 0.2)}"/>
  <path d="M74 146 L92 176 L86 200 L78 200 L68 156 Z" fill="${light(c, 0.08)}" stroke="${dark(c, 0.3)}" stroke-width="0.8"/>
  <path d="M126 146 L108 176 L114 200 L122 200 L132 156 Z" fill="${light(c, 0.08)}" stroke="${dark(c, 0.3)}" stroke-width="0.8"/>
  <path d="M74 146 L66 160 L80 166 Z M126 146 L134 160 L120 166 Z" fill="${dark(c, 0.12)}"/>
  <g fill="none" stroke="#e7b073" stroke-width="0.8" stroke-dasharray="2 1.5">
    <path d="M70 158 L82 196"/><path d="M130 158 L118 196"/>
    <path d="M48 176 H70 V186 H48 Z"/><path d="M130 176 H152 V186 H130 Z"/>
  </g>
  <path d="M46 174 H72 L70 180 H48 Z M128 174 H154 L152 180 H130 Z" fill="${dark(c, 0.15)}"/>
  <g fill="#c98b4a"><circle cx="59" cy="178" r="1.4"/><circle cx="141" cy="178" r="1.4"/></g>`;
}

export const TOPS = [
  { name: 'Hoodie', draw: topHoodie },
  { name: 'T-Shirt', draw: topTee },
  { name: 'Hemd', draw: topShirt },
  { name: 'Ringelpulli', draw: topStripes },
  { name: 'Jeansjacke', draw: topJacket },
];

// ---------------------------------------------------------------- Kopf

const FACE = 'M100 46 C125 46 135 63 135 86 C135 111 123 130 100 134 C77 130 65 111 65 86 C65 63 75 46 100 46 Z';

function head(id, skin) {
  const sh = dark(skin, 0.18);
  return `
  <defs>
    <radialGradient id="${id}face" cx="0.42" cy="0.38" r="0.7"><stop offset="0" stop-color="${light(skin, 0.12)}"/><stop offset="0.7" stop-color="${skin}"/><stop offset="1" stop-color="${dark(skin, 0.1)}"/></radialGradient>
  </defs>
  <path d="M86 116 L86 150 C92 156 108 156 114 150 L114 116 Z" fill="${sh}"/>
  <path d="M86 124 C92 140 108 140 114 124 L114 136 C108 146 92 146 86 136 Z" fill="${dark(skin, 0.3)}" opacity="0.45"/>
  <g>
    <ellipse cx="65" cy="90" rx="7.5" ry="11" fill="${skin}"/>
    <path d="M66 83 C61 84 61 96 66 97" stroke="${sh}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <ellipse cx="135" cy="90" rx="7.5" ry="11" fill="${skin}"/>
    <path d="M134 83 C139 84 139 96 134 97" stroke="${sh}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  </g>
  <path d="${FACE}" fill="url(#${id}face)"/>
  <path d="M135 86 C135 111 123 130 100 134 C116 126 126 112 128 92 C129 82 128 70 124 60 C131 66 135 76 135 86 Z" fill="${sh}" opacity="0.35"/>
  <path d="M90 132 C96 135 104 135 110 132" stroke="${sh}" stroke-width="1" fill="none" opacity="0.5"/>`;
}

// Augen: Form (3), Farbe (5)
const EYE_SHAPES = [
  { name: 'Mandelförmig', s: 'M-9 0 Q-1 -7.5 9 -0.5 Q1 5 -9 0 Z', r: 4.2, lid: 'M-9.5 0 Q-1 -8.2 9.5 -0.8' },
  { name: 'Schmal', s: 'M-9.5 0 Q0 -5.2 9.5 -0.5 Q0 3.6 -9.5 0 Z', r: 3.8, lid: 'M-10 0 Q0 -5.9 10 -0.6' },
  { name: 'Groß und rund', s: 'M-8.5 0 Q0 -9.5 8.5 0 Q0 7.5 -8.5 0 Z', r: 5, lid: 'M-9 0.2 Q0 -10.3 9 0.2' },
];

function eye(id, x, y, a, side, female, makeup) {
  const sh = EYE_SHAPES[a.eyes] || EYE_SHAPES[0];
  const ec = (EYE_COLORS[a.eyeColor] || EYE_COLORS[0]).c;
  const flip = side === 'r' ? -1 : 1;
  const cid = `${id}e${side}`;
  const lashes = female
    ? `<path d="M5.5 -3.6 Q7.5 -5.2 8.6 -6.2 M8 -2 Q10 -2.8 11.2 -3.4" stroke="#2a201b" stroke-width="0.9" fill="none" stroke-linecap="round"/>`
    : '';
  const shadow = makeup && SHADOWS[a.shadow] ? `<path d="M-10 -1 Q-1 -15 11 -2 Q0 -8 -10 -1 Z" fill="${SHADOWS[a.shadow]}" opacity="0.6"/>` : '';
  return `
  <g transform="translate(${x} ${y}) scale(${flip} 1)">
    ${shadow}
    <path d="M-10 4 Q0 9 10 3" stroke="#000" stroke-opacity="0.08" stroke-width="2.4" fill="none"/>
    <clipPath id="${cid}"><path d="${sh.s}"/></clipPath>
    <path d="${sh.s}" fill="#fbfaf7"/>
    <g clip-path="url(#${cid})">
      <circle cx="0.5" cy="-0.5" r="${sh.r}" fill="${ec}"/>
      <circle cx="0.5" cy="-0.5" r="${sh.r}" fill="none" stroke="${dark(ec, 0.35)}" stroke-width="0.9"/>
      <circle cx="0.5" cy="-0.5" r="${sh.r * 0.62}" fill="${light(ec, 0.18)}" opacity="0.5"/>
      <circle cx="0.5" cy="-0.5" r="${sh.r * 0.42}" fill="#15110f"/>
      <circle cx="-1" cy="-2" r="${sh.r * 0.28}" fill="#fff"/>
      <circle cx="2.2" cy="1" r="${sh.r * 0.12}" fill="#fff" opacity="0.8"/>
      <path d="M-10 -10 L10 -10 L10 -2 Q0 -6 -10 -2 Z" fill="#000" opacity="0.08"/>
    </g>
    <path d="${sh.lid}" stroke="#2a201b" stroke-width="${female ? 2 : 1.6}" fill="none" stroke-linecap="round"/>
    ${lashes}
    <path d="M-7 3.2 Q0 5.6 7 2.6" stroke="#2a201b" stroke-width="0.6" fill="none" opacity="0.5"/>
  </g>`;
}

function brows(hc, g) {
  const female = g === 'w';
  const w = female ? 2.2 : g === 'd' ? 2.7 : 3.2;
  const c = dark(hc, 0.1);
  return `
  <path d="M74 75 Q83 ${female ? 69 : 70} 93 74" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>
  <path d="M126 75 Q117 ${female ? 69 : 70} 107 74" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
}

const NOSES = [
  { name: 'Klein', draw: (sh) => `<path d="M97 104 Q100 106.5 103 104" stroke="${sh}" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M101 92 Q103 99 102 103" stroke="${sh}" stroke-width="1" fill="none" opacity="0.6"/><circle cx="99" cy="101" r="1.6" fill="#fff" opacity="0.25"/>` },
  { name: 'Gerade', draw: (sh) => `<path d="M103 84 L105 101 Q106 105 102 106" stroke="${sh}" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M93 104 Q95 107.5 99 106.5 M107 104 Q105 107.5 101 106.5" stroke="${sh}" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M101 86 L102 100" stroke="#fff" stroke-width="1.6" opacity="0.2" stroke-linecap="round"/>` },
  { name: 'Breit', draw: (sh) => `<path d="M92 99 Q87.5 105.5 93.5 107.5 M108 99 Q112.5 105.5 106.5 107.5" stroke="${sh}" stroke-width="1.6" fill="none" stroke-linecap="round"/><ellipse cx="96.3" cy="106.2" rx="2" ry="1.2" fill="${sh}" opacity="0.8"/><ellipse cx="103.7" cy="106.2" rx="2" ry="1.2" fill="${sh}" opacity="0.8"/><path d="M95 107.6 Q100 109.4 105 107.6" stroke="${sh}" stroke-width="1" fill="none" opacity="0.6"/><ellipse cx="100" cy="102" rx="3.6" ry="2.6" fill="#fff" opacity="0.18"/>` },
];

const LIPS = [
  { name: 'Schmal', up: 'M89 117 Q94 114.5 100 116 Q106 114.5 111 117 Q100 118.2 89 117 Z', low: 'M89.5 117.2 Q100 122.5 110.5 117.2 Q100 119 89.5 117.2 Z' },
  { name: 'Mittel', up: 'M88 117 Q94 112.5 100 115 Q106 112.5 112 117 Q100 118.6 88 117 Z', low: 'M88.5 117.4 Q100 125 111.5 117.4 Q100 119.4 88.5 117.4 Z' },
  { name: 'Voll', up: 'M87 117 Q93 111 100 114 Q107 111 113 117 Q100 119 87 117 Z', low: 'M87.5 117.6 Q100 128 112.5 117.6 Q100 120 87.5 117.6 Z' },
];

function mouth(a, skin, female) {
  const l = LIPS[a.lips] || LIPS[1];
  const base = female && LIPSTICKS[a.lipstick] ? LIPSTICKS[a.lipstick] : mix(dark(skin, 0.15), '#c0605a', 0.35);
  return `
  <path d="${l.low}" fill="${light(base, 0.08)}"/>
  <path d="${l.up}" fill="${dark(base, 0.08)}"/>
  <path d="M88 117.2 Q100 119.2 112 117.2" stroke="${dark(base, 0.45)}" stroke-width="1" fill="none" stroke-linecap="round"/>
  <path d="M86.5 116.4 Q87.5 115.4 88.5 116.6 M113.5 116.4 Q112.5 115.4 111.5 116.6" stroke="${dark(skin, 0.3)}" stroke-width="0.8" fill="none"/>
  <ellipse cx="100" cy="120.6" rx="4" ry="1.2" fill="#fff" opacity="0.25"/>`;
}

function blush(a) {
  const k = [0, 0.32, 0.55][a.blush] || 0;
  if (!k) return '';
  return `<g fill="#e2707a" opacity="${k}"><ellipse cx="80" cy="105" rx="9" ry="5.5"/><ellipse cx="120" cy="105" rx="9" ry="5.5"/></g>
  <g fill="#f19aa3" opacity="${k}"><ellipse cx="80" cy="104" rx="5" ry="3"/><ellipse cx="120" cy="104" rx="5" ry="3"/></g>`;
}

// ---------------------------------------------------------------- Bart

export const BEARDS = [
  { name: 'Kein Bart', draw: () => '' },
  {
    name: 'Dreitagebart',
    draw: (id, hc) => `
    <defs><pattern id="${id}stub" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="0.55" fill="${hc}"/><circle cx="2.5" cy="2.3" r="0.45" fill="${hc}"/></pattern></defs>
    <path d="M68 100 C70 120 82 133 100 135 C118 133 130 120 132 100 C128 112 120 118 112 114 C106 111 94 111 88 114 C80 118 72 112 68 100 Z" fill="url(#${id}stub)" opacity="0.75"/>
    <path d="M86 113 C92 109 108 109 114 113 L112 115 C106 112 94 112 88 115 Z" fill="url(#${id}stub)" opacity="0.8"/>`,
  },
  {
    name: 'Schnurrbart',
    draw: (id, hc) => `
    <path d="M86 115 C88 109 96 108 100 111 C104 108 112 109 114 115 C110 113 106 113 100 114 C94 113 90 113 86 115 Z" fill="${hc}"/>
    <path d="M90 112 L95 111.5 M105 111.5 L110 112" stroke="${light(hc, 0.25)}" stroke-width="0.8" stroke-linecap="round"/>`,
  },
  {
    name: 'Kinnbart',
    draw: (id, hc) => `
    <path d="M87 115 C89 109 97 108 100 111 C103 108 111 109 113 115 C109 113 105 113 100 114 C95 113 91 113 87 115 Z" fill="${hc}"/>
    <path d="M90 124 C92 122 108 122 110 124 C110 132 106 138 100 139 C94 138 90 132 90 124 Z" fill="${hc}"/>
    <path d="M95 128 L96 135 M100 127 L100 137 M105 128 L104 135" stroke="${light(hc, 0.2)}" stroke-width="0.7" stroke-linecap="round"/>`,
  },
  {
    name: 'Vollbart',
    draw: (id, hc) => `
    <path d="M66 98 C66 122 80 140 100 142 C120 140 134 122 134 98 C131 108 126 114 116 116 C110 112 104 111 100 112 C96 111 90 112 84 116 C74 114 69 108 66 98 Z" fill="${hc}"/>
    <path d="M86 115 C88 109 96 108 100 111 C104 108 112 109 114 115 C110 113 106 113 100 114 C94 113 90 113 86 115 Z" fill="${dark(hc, 0.15)}"/>
    <path d="M88 118 Q100 126 112 118 Q100 122 88 118 Z" fill="#000" opacity="0.15"/>
    <g stroke="${light(hc, 0.22)}" stroke-width="0.8" stroke-linecap="round" fill="none"><path d="M76 120 C79 126 82 130 86 133"/><path d="M124 120 C121 126 118 130 114 133"/><path d="M96 130 L97 138"/><path d="M104 130 L103 138"/><path d="M71 108 L73 114"/><path d="M129 108 L127 114"/></g>`,
  },
];

// ---------------------------------------------------------------- Frisuren (hinten, vorne)

const strands = (hc, d) => `<g stroke="${light(hc, 0.28)}" stroke-width="1.1" fill="none" stroke-linecap="round" opacity="0.8">${d.map((p) => `<path d="${p}"/>`).join('')}</g>`;
const darkStrands = (hc, d) => `<g stroke="${dark(hc, 0.3)}" stroke-width="1" fill="none" stroke-linecap="round" opacity="0.7">${d.map((p) => `<path d="${p}"/>`).join('')}</g>`;

export const HAIR_M = [
  {
    name: 'Kurz',
    back: () => '',
    front: (hc) => `
    <path d="M63 90 C60 58 78 40 100 40 C122 40 140 58 137 90 C134 76 130 68 122 63 C110 66 92 64 80 66 C72 70 66 78 63 90 Z" fill="${hc}"/>
    <path d="M80 66 C92 64 110 66 122 63 C116 60 106 58 98 59 C90 60 84 62 80 66 Z" fill="${dark(hc, 0.2)}"/>
    ${strands(hc, ['M78 50 C86 46 96 44 106 45', 'M70 60 C74 54 80 50 88 48', 'M112 46 C120 48 128 54 131 62'])}
    ${darkStrands(hc, ['M68 80 C68 74 70 70 74 68', 'M132 80 C132 74 130 70 126 66'])}`,
  },
  {
    name: 'Seitenscheitel',
    back: () => '',
    front: (hc) => `
    <path d="M62 92 C56 54 80 36 104 37 C130 38 144 58 138 94 C135 78 132 68 124 62 C112 60 94 56 82 64 C72 70 66 80 62 92 Z" fill="${hc}"/>
    <path d="M84 40 C80 52 76 62 70 74 C80 62 92 58 104 58 C116 58 126 60 132 66 C126 56 116 50 104 48 C96 47 90 44 84 40 Z" fill="${light(hc, 0.1)}"/>
    <path d="M84 40 C82 46 80 50 78 54" stroke="${dark(hc, 0.35)}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    ${strands(hc, ['M88 50 C100 48 112 50 124 56', 'M84 58 C96 54 108 54 120 58', 'M106 42 C116 42 126 46 132 52'])}
    ${darkStrands(hc, ['M66 84 C66 76 68 72 72 68'])}`,
  },
  {
    name: 'Locken',
    back: (hc) => `<g fill="${dark(hc, 0.12)}"><circle cx="66" cy="78" r="9"/><circle cx="134" cy="78" r="9"/><circle cx="64" cy="92" r="7"/><circle cx="136" cy="92" r="7"/></g>`,
    front: (hc) => {
      const pts = [[72, 64, 10], [84, 52, 11], [100, 47, 12], [116, 52, 11], [128, 64, 10], [92, 60, 8], [108, 60, 8], [70, 76, 7], [130, 76, 7], [100, 58, 7]];
      return `<g fill="${hc}">${pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
      <g fill="none" stroke="${light(hc, 0.3)}" stroke-width="1.1" stroke-linecap="round" opacity="0.85">${pts.map(([x, y, r]) => `<path d="M${x - r * 0.5} ${y - r * 0.2} A${r * 0.55} ${r * 0.55} 0 0 1 ${x + r * 0.35} ${y - r * 0.5}"/>`).join('')}</g>
      <g fill="none" stroke="${dark(hc, 0.3)}" stroke-width="0.9" opacity="0.6">${pts.map(([x, y, r]) => `<path d="M${x - r * 0.6} ${y + r * 0.45} A${r * 0.7} ${r * 0.7} 0 0 0 ${x + r * 0.6} ${y + r * 0.45}"/>`).join('')}</g>`;
    },
  },
  {
    name: 'Tolle',
    back: () => '',
    front: (hc) => `
    <path d="M64 86 C63 74 66 66 72 62 L74 82 Z M136 86 C137 74 134 66 128 62 L126 82 Z" fill="${dark(hc, 0.05)}" opacity="0.75"/>
    <path d="M70 66 C66 44 84 28 104 30 C120 32 132 40 132 52 C134 60 130 64 126 66 C114 60 96 60 80 64 Z" fill="${hc}"/>
    <path d="M86 34 C98 30 116 32 126 42 C116 38 104 38 94 42 C90 40 88 38 86 34 Z" fill="${light(hc, 0.15)}"/>
    ${strands(hc, ['M80 48 C90 38 104 36 118 40', 'M76 58 C88 50 102 48 116 52', 'M98 36 C108 36 118 40 124 46'])}
    ${darkStrands(hc, ['M82 62 C94 58 108 58 122 62'])}`,
  },
  {
    name: 'Mittellang',
    back: (hc) => `<path d="M62 76 C60 96 62 112 68 122 L132 122 C138 112 140 96 138 76 Z" fill="${dark(hc, 0.15)}"/>`,
    front: (hc) => `
    <path d="M60 104 C54 64 74 38 100 38 C126 38 146 64 140 104 C136 92 134 80 128 70 C120 62 110 62 100 66 C90 62 80 62 72 70 C66 80 64 92 60 104 Z" fill="${hc}"/>
    <path d="M100 40 L100 64" stroke="${dark(hc, 0.3)}" stroke-width="1.2"/>
    ${strands(hc, ['M96 44 C86 48 76 58 70 74', 'M104 44 C114 48 124 58 130 74', 'M90 46 C80 54 72 66 68 84', 'M110 46 C120 54 128 66 132 84'])}`,
  },
];

export const HAIR_W = [
  {
    name: 'Lang offen',
    back: (hc) => `<path d="M60 70 C52 110 52 150 58 178 C78 184 122 184 142 178 C148 150 148 110 140 70 Z" fill="${dark(hc, 0.12)}"/>
    ${darkStrands(hc, ['M66 120 C64 140 64 160 66 176', 'M134 120 C136 140 136 160 134 176'])}`,
    front: (hc) => `
    <path d="M60 120 C52 72 72 40 100 40 C128 40 148 72 140 120 C138 96 134 78 126 66 C118 58 108 56 100 60 C92 56 82 58 74 66 C66 78 62 96 60 120 Z" fill="${hc}"/>
    <path d="M100 42 C98 50 96 56 92 62" stroke="${dark(hc, 0.3)}" stroke-width="1.2" fill="none"/>
    ${strands(hc, ['M94 46 C82 52 72 66 68 90', 'M106 46 C118 52 128 66 132 90', 'M88 50 C78 60 72 74 70 100', 'M112 50 C122 60 128 74 130 100'])}`,
  },
  {
    name: 'Pferdeschwanz',
    back: (hc) => `<path d="M128 56 C150 58 160 80 156 110 C154 130 146 146 138 156 C142 136 144 116 140 96 C138 82 134 72 128 66 Z" fill="${hc}"/>
    ${strands(hc, ['M142 70 C150 86 152 104 148 126', 'M136 80 C142 96 144 116 140 140'])}
    <rect x="124" y="56" width="10" height="8" rx="3" fill="#0f7c80" transform="rotate(30 129 60)"/>`,
    front: (hc) => `
    <path d="M63 92 C60 56 80 40 100 40 C120 40 140 56 137 92 C134 78 128 68 120 64 C106 62 90 64 80 70 C72 76 66 84 63 92 Z" fill="${hc}"/>
    <path d="M78 56 C88 46 104 44 118 50 C108 50 96 54 86 60 C82 62 78 64 74 68 Z" fill="${light(hc, 0.12)}"/>
    ${strands(hc, ['M80 52 C92 46 108 46 122 52', 'M74 62 C84 54 98 52 112 54'])}
    ${darkStrands(hc, ['M66 84 C67 76 70 70 76 66'])}`,
  },
  {
    name: 'Bob',
    back: (hc) => `<path d="M60 76 C56 100 58 120 64 130 L136 130 C142 120 144 100 140 76 Z" fill="${dark(hc, 0.12)}"/>`,
    front: (hc) => `
    <path d="M58 128 C50 80 68 40 100 40 C132 40 150 80 142 128 C138 128 134 126 132 122 C134 100 132 84 128 76 C118 72 108 72 100 72 C90 72 80 72 72 76 C68 84 66 100 68 122 C66 126 62 128 58 128 Z" fill="${hc}"/>
    <path d="M72 76 C80 72 92 72 100 72 C108 72 120 72 128 76 L128 72 C116 66 84 66 72 72 Z" fill="${dark(hc, 0.2)}"/>
    ${strands(hc, ['M78 48 C90 44 110 44 122 48', 'M66 70 C70 58 80 50 92 48', 'M134 70 C130 58 120 50 108 48', 'M62 100 C62 110 63 118 64 124', 'M138 100 C138 110 137 118 136 124'])}`,
  },
  {
    name: 'Lange Locken',
    back: (hc) => {
      const c = dark(hc, 0.1);
      return `<path d="M58 70 C46 110 48 150 56 176 C80 186 120 186 144 176 C152 150 154 110 142 70 Z" fill="${c}"/>
      <g fill="${c}">${[[52, 120], [50, 140], [54, 160], [148, 120], [150, 140], [146, 160], [66, 178], [86, 182], [114, 182], [134, 178]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9"/>`).join('')}</g>
      <g fill="none" stroke="${light(hc, 0.2)}" stroke-width="1" opacity="0.7">${[[52, 120], [54, 160], [148, 120], [146, 160], [86, 182], [114, 182]].map(([x, y]) => `<path d="M${x - 4} ${y - 2} A5 5 0 0 1 ${x + 3} ${y - 4}"/>`).join('')}</g>`;
    },
    front: (hc) => `
    <path d="M60 116 C52 70 72 40 100 40 C128 40 148 70 140 116 C138 94 132 78 124 68 C116 62 108 62 100 64 C92 62 84 62 76 68 C68 78 62 94 60 116 Z" fill="${hc}"/>
    <g fill="${hc}"><circle cx="66" cy="96" r="7"/><circle cx="134" cy="96" r="7"/><circle cx="64" cy="110" r="6"/><circle cx="136" cy="110" r="6"/></g>
    <g fill="none" stroke="${light(hc, 0.3)}" stroke-width="1.1" stroke-linecap="round" opacity="0.85"><path d="M78 52 A10 10 0 0 1 92 46"/><path d="M108 46 A10 10 0 0 1 122 52"/><path d="M68 70 A8 8 0 0 1 76 60"/><path d="M124 60 A8 8 0 0 1 132 70"/><path d="M62 94 A5 5 0 0 1 68 90"/><path d="M132 90 A5 5 0 0 1 138 94"/></g>`,
  },
  {
    name: 'Dutt',
    back: () => '',
    front: (hc) => `
    <circle cx="100" cy="32" r="15" fill="${hc}"/>
    <path d="M88 28 C94 20 106 20 112 28 M90 36 C96 30 104 30 110 36" stroke="${light(hc, 0.28)}" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    <path d="M86 40 C92 44 108 44 114 40" stroke="#0f7c80" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M63 90 C60 58 80 42 100 42 C120 42 140 58 137 90 C134 76 128 68 120 64 C106 60 94 60 80 64 C72 68 66 78 63 90 Z" fill="${hc}"/>
    ${strands(hc, ['M80 54 C88 48 98 46 100 46', 'M120 54 C112 48 102 46 100 46', 'M72 66 C78 58 88 54 98 52', 'M128 66 C122 58 112 54 102 52'])}
    <path d="M68 78 C66 86 66 96 70 104" stroke="${hc}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`,
  },
];

// ---------------------------------------------------------------- Zusammensetzen

export const DEFAULT = {
  m: { g: 'm', bg: 0, skin: 1, top: 0, hair: 1, hairColor: 1, eyes: 0, eyeColor: 0, nose: 0, lips: 1, beard: 0, blush: 0, shadow: 0, lipstick: 0 },
  w: { g: 'w', bg: 1, skin: 1, top: 4, hair: 0, hairColor: 2, eyes: 0, eyeColor: 2, nose: 0, lips: 1, beard: 0, blush: 1, shadow: 0, lipstick: 0 },
  d: { g: 'd', bg: 4, skin: 2, top: 1, hair: 4, hairColor: 0, eyes: 0, eyeColor: 3, nose: 1, lips: 1, beard: 0, blush: 0, shadow: 0, lipstick: 0 },
};

export const GENDERS = [
  { g: 'm', name: 'Männlich' },
  { g: 'w', name: 'Weiblich' },
  { g: 'd', name: 'Divers' },
];

// Bei divers stehen alle Frisuren und alle Extras zur Wahl
export const hairsFor = (g) => (g === 'w' ? HAIR_W : g === 'm' ? HAIR_M : [...HAIR_M, ...HAIR_W]);
export const allowed = (c, g) => !c.only || c.only === g || g === 'd';

export function normalize(a) {
  const base = DEFAULT[a && DEFAULT[a.g] ? a.g : 'm'];
  return { ...base, ...(a || {}) };
}

// viewBox-Ausschnitte für die Vorschaubilder im Editor
export const CROPS = {
  full: '0 0 200 200',
  head: '44 18 112 112',
  eyes: '66 64 68 36',
  nose: '80 82 40 32',
  mouth: '80 102 40 26',
  cheeks: '62 82 76 40',
  beard: '58 84 84 62',
  top: '10 118 180 82',
};

export function avatarSvg(input, { crop = 'full', cls = 'avatar-svg', label = 'Avatar', background = true } = {}) {
  const a = normalize(input);
  const id = `av${++uid}_`;
  const female = a.g === 'w';
  const makeup = a.g !== 'm';
  const bearded = a.g !== 'w';
  const skin = (SKINS[a.skin] || SKINS[1]).c;
  const hc = (HAIR_COLORS[a.hairColor] || HAIR_COLORS[1]).c;
  const hairs = hairsFor(a.g);
  const hair = hairs[a.hair] || hairs[0];
  const bg = BACKGROUNDS[a.bg] || BACKGROUNDS[0];
  const top = TOPS[a.top] || TOPS[0];
  const nose = NOSES[a.nose] || NOSES[0];
  const beard = bearded ? BEARDS[a.beard] || BEARDS[0] : BEARDS[0];
  return `<svg class="${cls}" viewBox="${CROPS[crop] || crop}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
    ${background ? bg.draw(id) : ''}
    ${hair.back(hc)}
    ${top.draw(id)}
    ${lanyard()}
    ${head(id, skin)}
    ${makeup ? blush(a) : ''}
    ${brows(hc, a.g)}
    ${eye(id, 83, 89, a, 'l', female, makeup)}
    ${eye(id, 117, 89, a, 'r', female, makeup)}
    ${beard.draw(id, dark(hc, 0.05))}
    ${nose.draw(dark(skin, 0.32))}
    ${mouth(a, skin, makeup)}
    ${bearded && (a.beard === 2 || a.beard === 3) ? BEARDS[a.beard].draw(id, dark(hc, 0.05)).split('<path').slice(0, 2).join('<path') : ''}
    ${hair.front(hc)}
  </svg>`;
}

// Alle Kategorien des Editors. only: nur für dieses Geschlecht
export const CATEGORIES = [
  { key: 'bg', name: 'Hintergrund', crop: 'full', options: () => BACKGROUNDS.map((b) => b.name) },
  { key: 'skin', name: 'Hautfarbe', crop: 'head', options: () => SKINS.map((s) => s.name) },
  { key: 'top', name: 'Oberteil', crop: 'top', options: () => TOPS.map((t) => t.name) },
  { key: 'hair', name: 'Frisur', crop: 'head', options: (g) => hairsFor(g).map((h) => h.name) },
  { key: 'hairColor', name: 'Haarfarbe', crop: 'head', options: () => HAIR_COLORS.map((h) => h.name) },
  { key: 'eyes', name: 'Augenform', crop: 'eyes', options: () => EYE_SHAPES.map((e) => e.name) },
  { key: 'eyeColor', name: 'Augenfarbe', crop: 'eyes', options: () => EYE_COLORS.map((e) => e.name) },
  { key: 'nose', name: 'Nase', crop: 'nose', options: () => NOSES.map((n) => n.name) },
  { key: 'lips', name: 'Lippen', crop: 'mouth', options: () => LIPS.map((l) => l.name) },
  { key: 'beard', name: 'Bart', crop: 'beard', only: 'm', options: () => BEARDS.map((b) => b.name) },
  { key: 'blush', name: 'Rouge', crop: 'cheeks', only: 'w', options: () => ['Ohne', 'Leicht', 'Kräftig'] },
  { key: 'shadow', name: 'Lidschatten', crop: 'eyes', only: 'w', options: () => ['Ohne', 'Braun', 'Rosé', 'Blau'] },
  { key: 'lipstick', name: 'Lippenstift', crop: 'mouth', only: 'w', options: () => ['Ohne', 'Natur', 'Rot', 'Beere'] },
];

export function randomAvatar(g) {
  const a = { g };
  for (const c of CATEGORIES) {
    if (!allowed(c, g)) continue;
    a[c.key] = Math.floor(Math.random() * c.options(g).length);
  }
  return normalize(a);
}
