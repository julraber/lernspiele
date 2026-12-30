// Kleine Fassaden im selben Maßstab. Fenster werden gemeinsam mit dem Viertel beleuchtet.
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
const panes = (x, y, n, w, h) =>
  repeat(n, (i) => `<rect class="lamp" x="${x + i * (w + 4)}" y="${y}" width="${w}" height="${h}" rx="2"/>`);
const shop = (cafe) => `
<path fill="#734955" d="M22 28V10H33V28"/>
<path fill="${cafe ? '#72c6b8' : '#f1bc86'}" d="M16 33H104V96H16Z"/>
<path fill="${cafe ? '#287282' : '#b15850'}" d="M7 39L22 15H98L113 39Z"/>
<path stroke="#ffe0a2" d="M23 18H97"/>
<rect x="30" y="23" width="60" height="22" rx="8" fill="#57364a"/>
${cafe ? '<path fill="#ffeac1" d="M48 27H68Q68 41 58 41T48 27ZM68 28H74Q75 35 67 35"/>' : '<ellipse fill="#ffbf60" cx="60" cy="33" rx="19" ry="7"/><path stroke="#a76233" d="M49 28l4 5m5-6 4 5m5-5 4 5"/>'}
${panes(22, 59, 3, 13, 23)}<path fill="#423554" d="M76 96V57H98V96Z"/>${panes(80, 62, 1, 14, 18)}
<path d="M12 86H72V92H12Z" fill="#a6644c"/>
${repeat(9, (i) => `<path fill="${i % 2 ? '#ffedcc' : cafe ? '#218d86' : '#df6255'}" d="M${15 + i * 10} 45h10l${i - 3} 10q-5 10-11 0Z"/>`)}
${repeat(6, (i) => `<circle cx="${21 + i * 9}" cy="84" r="4" fill="${i % 2 ? '#e78296' : '#6dc091'}"/>`)}`;
// Weiche Lichtquerschnitte in zunehmender Entfernung vom Lampenhaus.
// Die vordere Hälfte liegt über der Fassade, die hintere hinter dem Dach.
function beams(layer) {
  return `<g class="beacon ${layer}" stroke="none" fill="url(#strahl)">${repeat(
    2,
    (side) =>
      `<g style="--side:${side ? -1 : 1}">${repeat(23, (i) => {
        const t = (i + 1) / 23;
        return `<circle cx="60" cy="25" r="${6 + 24 * t}" opacity="${0.48 * (1 - t) ** 1.25}" style="--reach:${125 * t}px"/>`;
      })}</g>`,
  )}</g>`;
}
export const art = [
  `<path fill="#e1ae80" d="M8 96V51H112V96Z"/><path d="M3 53L13 34H107L117 53Z" fill="#50788b"/>
${panes(13, 62, 2, 9, 20)}${panes(85, 62, 2, 9, 20)}
<path fill="#f3d09e" d="M38 96V32L60 13 82 32V96Z"/><path fill="#c85a45" d="M28 34L60 5 92 34 85 39 60 17 35 39Z"/>
<circle cx="60" cy="40" r="13" fill="#fff3cd"/><g fill="none" stroke-width="2.8">
<path class="clock-hour" d="M60 40L67 44"/>
<path class="clock-minute" d="M60 40V30"/>
</g><circle cx="60" cy="40" r="1.8" fill="#112437" stroke="none"/>
<path class="lamp" d="M46 96V75a14 14 0 0128 0V96Z"/><path d="M6 96H114" stroke-width="3"/> `,
  `<path d="M81 57L85 9H99L103 57Z" fill="#b3594e"/><path stroke="#ffdda5" stroke-width="5" d="M84 17H100M84 28H100"/>
<path d="M7 96V47L41 26V46L75 26V46L110 26V96Z" fill="#ab6962"/>
<path stroke="#f59d69" d="M12 48L38 32M46 48L72 32M80 48L106 32"/>
${panes(13, 53, 6, 12, 10)}<path fill="#486073" d="M16 96V70H64V96Z"/><path stroke="#98b9be" d="M18 77H62M18 84H62M18 91H62"/>
<circle cx="87" cy="80" r="13" fill="#ffc056" stroke-dasharray="5 3" stroke-width="5"/><circle cx="87" cy="80" r="5" fill="#344752"/>`,
  shop(false),
  `<path d="M40 72L60 12 80 72M49 44H71L43 65H77L49 44" fill="none" stroke="#bfd3de" stroke-width="4"/>
<circle cx="60" cy="14" r="6" fill="#ff8776"/>${repeat(3, (i) => `<g transform="translate(60 14) scale(${1 + i * 0.7})"><path class="broadcast" style="--step:${i}" fill="none" stroke="#ffe699" stroke-linecap="round" stroke-width="${3.5 / (1 + i * 0.7)}" d="M-12 -8Q-21 0 -12 8M12 -8Q21 0 12 8"/></g>`)}
<path fill="#6ba6b7" d="M10 97V68H110V97Z"/><rect x="6" y="61" width="108" height="8" rx="3" fill="#e17766"/>
${panes(16, 75, 6, 11, 15)}<rect x="40" y="56" width="40" height="19" rx="5" fill="#22364f"/>
<path d="M46 65H51L54 61 58 71 63 59 67 65H74" stroke="#ffb38b" fill="none"/>`,
  `<defs>
 <radialGradient id="strahl"><stop stop-color="#fffad1"/><stop offset=".58" stop-color="#ffeb9c" stop-opacity=".55"/><stop offset="1" stop-color="#ffe599" stop-opacity="0"/></radialGradient></defs>
 ${beams('rear')}
 <path fill="#f6e5c4" d="M39 93L48 35H72L81 93Z"/>
<path d="M44 57L74 44 76 57 42 71ZM40 81L78 67 80 81 53 94H39Z" fill="#e35749"/>
<path fill="#283f56" d="M33 35H87L77 42H43Z"/><rect class="lamp" x="44" y="17" width="32" height="17"/>
<path d="M54 17V34M66 17V34M60 2V12M36 35V27H43M84 35V27H77" fill="none"/>
<path fill="#ea6654" d="M37 18L60 6 83 18Z"/><path d="M56 93V81Q60 76 64 81V93Z" fill="#263845"/>
<g stroke="#192e42" stroke-width="1.5" stroke-linejoin="round">
<path fill="#526578" d="M15 101L28 89 44 87 55 91 75 86 90 91 104 102Z"/>
<path fill="#94a1a1" d="M15 101L28 89 44 87 35 96Z"/>
<path fill="#37495e" d="M35 101L50 90 64 92 70 101Z"/>
<path fill="#82929b" d="M64 92L75 86 90 91 81 96Z"/>
<path fill="#637687" d="M79 101L91 94 102 96 110 102Z"/>
</g>${beams('front')}`,
  `<path d="M32 98L60 47 88 98M21 98H99" stroke="#eda363" fill="none" stroke-width="6"/><circle cx="60" cy="47" r="38" stroke="#f9b883" stroke-width="4" fill="none"/>
<g class="wheel">${repeat(12, (i) => `<g transform="rotate(${i * 30} 60 47)"><path d="M60 47V9" stroke="#bce2de"/><circle cx="60" cy="9" r="7" fill="${['#f37d72', '#72cec1', '#ffd17a'][i % 3]}"/><circle class="lamp" cx="60" cy="9" r="3"/></g>`)}</g><circle cx="60" cy="47" r="8" fill="#ffaf56"/>`,
  shop(true),
  `<path fill="#572e51" d="M10 92V30L60 9 110 30V92Z"/>
<path fill="#e25c65" d="M13 34H47Q43 60 25 65L36 91H13ZM107 34H73Q77 60 95 65L84 91H107Z"/>
<path d="M7 33L60 6 113 33Z" fill="#985582"/><path fill="#ffdb75" d="M60 10L63 17H71L65 22 67 29 60 25 53 29 55 22 49 17H57Z"/>
${repeat(9, (i) => `<circle class="lamp" cx="${16 + i * 11}" cy="37" r="3"/>`)}
<path d="M60 89V62L70 55" stroke="#ffe5c5" fill="none"/><circle cx="70" cy="55" r="4"/>
<path fill="#ad725c" d="M4 88H116V97H4Z"/><path d="M35 97H85V102H35Z" fill="#d2a581"/>${panes(10, 91, 3, 6, 3)}${panes(84, 91, 3, 6, 3)}`,
];

// Bewegte Details sind rein dekorativ. Ihre Startzeiten sind versetzt.
art[1] += repeat(
  4,
  (i) => `<circle class="smoke" cx="92" cy="8" r="6" fill="#d3e2ea" stroke="none" style="--step:${i}"/>`,
);
art[6] += repeat(
  3,
  (i) =>
    `<path class="steam" d="M${51 + i * 7} 25q-5 -5 0 -10t0 -10" fill="none" stroke="#fff8d6" stroke-width="2.6" stroke-linecap="round" style="--step:${i}"/>`,
);
art[7] += repeat(
  4,
  (i) =>
    `<g transform="translate(${[38, 76, 53, 88][i]} 24)"><g class="music-note" style="--step:${i}" fill="${['#ffdf78', '#9bffef'][i % 2]}" stroke="none"><ellipse rx="4.3" ry="3.3"/><path d="M1 -1V-16L11 -13V-8L4 -11V0Z"/></g></g>`,
);
