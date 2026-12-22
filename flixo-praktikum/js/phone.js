// Handy-Bildschirme, in Code gebaut, damit die Schrift scharf und echt bleibt
import { icon, mark } from './icons.js';
import { pic, topicThumb, esc } from './ui.js';
import { PROTOCOL } from './content.js';

function frame(inner, { time = '22:47', cls = '' } = {}) {
  return `<div class="phone ${cls}" role="img" aria-label="Handy-Bildschirm">
    <div class="phone-screen">
      <div class="status"><span>${time}</span><span class="island"></span><span class="sys">${icon('activity', 14)}<span class="batt"><i></i></span></span></div>
      ${inner}
    </div>
  </div>`;
}

const appBar = (title, right = '') => `<div class="app-bar">${mark(20)}<b>${title}</b>${right}</div>`;

function notif(app, when, text) {
  return `<div class="notif"><div class="notif-head">${mark(16)}<span>${app}</span><span class="meta">${when}</span></div><p>${esc(text)}</p></div>`;
}

const SCREENS = {
  streak: () =>
    frame(`
      ${notif('Flixo', 'jetzt', 'Deine Flamme mit Tom erlischt in 2 Stunden. Schick ihm schnell ein Video!')}
      <div class="streak">
        <span class="streak-flame">${icon('flame', 56)}</span>
        <span class="streak-no">47</span>
        <span class="meta">Tage am Stück mit Tom</span>
        <span class="streak-bar"><i style="width:84%"></i></span>
        <span class="meta">noch 1 Std. 58 Min.</span>
      </div>`),

  scroll: () =>
    frame(`
      ${appBar('Für dich')}
      <div class="feed-scroll">
        ${['gaming', 'tiere', 'fussball', 'musik'].map((t) => `<div class="fs-item">${topicThumb(t)}<span class="fs-line"></span><span class="fs-line short"></span></div>`).join('')}
        <div class="loader"><span class="spin"></span><span class="meta">Lädt weitere Videos</span></div>
      </div>`),

  autoplay: () =>
    frame(
      `
      <div class="video">
        ${topicThumb('tiere', 'full')}
        <div class="video-shade"></div>
        <div class="countdown">
          <span class="meta-inv">Nächstes Video in</span>
          <span class="count">3</span>
          <div class="up-next">${topicThumb('kochen', 'mini')}<span>Pfannkuchen-Turm</span></div>
          <span class="cancel">Abbrechen</span>
        </div>
      </div>`,
      { cls: 'dark' },
    ),

  push: () =>
    frame(
      `
      <div class="lock">
        <span class="lock-date">Donnerstag, 18. Dezember</span>
        <span class="lock-time">22:47</span>
        <div class="lock-stack">
          ${notif('Flixo', 'jetzt', 'Lisa und 4 andere haben neue Videos gepostet. Verpass nichts!')}
          ${notif('Flixo', 'vor 16 Min.', '12 Leute haben dein Foto geliked')}
          ${notif('Flixo', 'vor 42 Min.', 'Ben ist jetzt live')}
        </div>
      </div>`,
      { cls: 'dark lockscreen' },
    ),

  protocol: () =>
    frame(
      `
      ${appBar('Protokoll: Jonas', '<span class="meta push-right">intern</span>')}
      <ul class="proto">
        ${PROTOCOL.map((p) => `<li>${icon(p.icon, 16)}<span>${esc(p.text)}</span></li>`).join('')}
      </ul>`,
      { time: '23:14' },
    ),
};

export const phoneWith = (inner, opts) => frame(inner, opts);
export { appBar };
export const PHONES = Object.keys(SCREENS);
export const phone = (name) => (SCREENS[name] ? SCREENS[name]() : '');
// pic wird in den Bildschirmen über topicThumb genutzt
export { pic };
