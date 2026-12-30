/* ======================================================================
   CONFIG: everything you may want to personalise is in this block.
   In any message:  {name} = recipientName,  *word* = golden italics,
                    \n     = new line
   ====================================================================== */
const CONFIG = {
  recipientName: "Snigdha",            // Her name, e.g. "Aanya". Empty: "Hey, you…"
  nickname: "",                 // Used in the letter: "Dear …,". Empty: uses her name
  senderName: "",               // Your name, revealed near the end. Empty: stays a secret
  birthdayDate: "",             // Shown above the cake, e.g. "14 February". Empty: hidden
  language: "hinglish",               // "en" or "hinglish" (texts are in MESSAGES below)

  // Up to three. Put files in assets/images/. Empty: painted scenes are shown instead.
  // e.g. { src: "assets/images/one.jpg", alt: "Us at the beach" }
  photos: [],

  music: {
    src: "",                    // e.g. "assets/audio/song.mp3" (use music you have rights to)
    volume: 0.55,               // 0 to 1
    builtIn: true,              // No file? Play a soft generated melody. false: hide music
  },

  animationIntensity: 1,        // Parallax strength: 0 (still) to 1.3
  particleDensity: 1,           // Petals, fireflies, dust: 0 to 2
  showConfession: true,         // false: leaves out the "that someone is me" lines

  palette: {
    night: "#070b1f",
    lavender: "#a896d8",
    rose: "#c9828f",
    gold: "#f3c67a",
    moon: "#f6f1ff",
  },
};

const MESSAGES = {
  en: {
    hello: "Hey, {name}…",
    helloNoName: "Hey, you…",
    before: "Before you scroll,\nI want to tell you something.",
    scroll: "Scroll to discover",
    special: ["Out of all the ordinary days…", "Today is a little *different.*", "Because someone special\nwas born today."],
    little: ["Maybe you don't realize it…", "But your *smile* makes things\nfeel a little brighter.", "And some people are special\nwithout even trying."],
    dear: "Dear {name},",
    letter: ["So today,\nI just want to wish you…", "More happiness than you expect.", "More smiles than you can count.", "More memories worth keeping.", "And everything your heart\nquietly hopes for."],
    birthday: "Happy Birthday,\n{name}.",
    birthdayNoName: "Happy\nBirthday.",
    wishButton: "Make a Wish ✨",
    wishDone: "Wish sent. Keep it a secret.\nThat's how they come true.",
    hidden: ["Oh… one more thing."],
    confession: ["You probably didn't know this…", "But someone genuinely enjoys\nseeing you *happy.*", "And that someone is me."],
    stay: "Stay the beautiful person you are.",
    signature: "— From someone who thinks you're special.",
    end: "Some people make ordinary days\nfeel a little less ordinary.",
    endBirthday: "Happy Birthday, {name}.",
    endBirthdayNoName: "Happy Birthday.",
    replay: "Replay",
    musicTap: "Tap for music",
    musicOn: "Music on",
    musicOff: "Music off",
  },
  hinglish: {
    hello: "Hey, {name}…",
    helloNoName: "Hey, tum…",
    before: "Scroll karne se pehle,\nek baat batani hai.",
    scroll: "Dheere se scroll karo",
    special: ["Itne saare aam dinon mein…", "Aaj ka din thoda *alag* hai.", "Kyunki aaj kisi khaas ka\njanam hua tha."],
    little: ["Shayad tumhe pata bhi nahi…", "Par tumhari *smile* se\nsab kuch thoda aur\nroshan lagta hai.", "Kuch log bas khaas hote hain,\nbina koshish kiye."],
    dear: "Dear {name},",
    letter: ["Toh aaj,\nbas itni si dua hai…", "Ummeed se zyada khushiyan.", "Ginti se zyada muskurahatein.", "Sambhaal ke rakhne wali yaadein.", "Aur woh sab, jo tumhara dil\nchupke se chahta hai."],
    birthday: "Happy Birthday,\n{name}.",
    birthdayNoName: "Happy\nBirthday.",
    wishButton: "Make a Wish ✨",
    wishDone: "Wish pahunch gayi.\nKisi ko batana mat, tabhi poori hogi.",
    hidden: ["Oh… ek baat aur."],
    confession: ["Shayad tumhe pata nahi tha…", "Par kisi ko tumhe *khush* dekhna\nsach mein accha lagta hai.", "Aur woh koi, main hoon."],
    stay: "Jaisi ho, waisi hi rehna.",
    signature: "— Kisi aise ki taraf se, jiske liye tum khaas ho.",
    end: "Kuch log aam dinon ko bhi\nkhaas bana dete hain.",
    endBirthday: "Happy Birthday, {name}.",
    endBirthdayNoName: "Happy Birthday.",
    replay: "Phir se dekho",
    musicTap: "Tap for music",
    musicOn: "Music on",
    musicOff: "Music off",
  },
};
/* ==================== end of the part you need to edit ==================== */

(() => {
"use strict";
const $ = (s) => document.querySelector(s);
const M = MESSAGES[CONFIG.language] || MESSAGES.en;
const NAME = CONFIG.recipientName.trim();
const P = CONFIG.palette;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const POWER = calm ? 0 : Math.min(1.3, Math.max(0, CONFIG.animationIntensity));
const world = $("#world"), content = $("#content");

/* ---------- helpers ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);
/* value at u from [[u, value], …], eased between stops */
function keys(u, k) {
  if (u <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (u <= k[i][0]) {
      const [a, x] = k[i - 1], [b, y] = k[i];
      return x + (y - x) * smooth((u - a) / (b - a));
    }
  }
  return k[k.length - 1][1];
}
function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => "#" + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");
function el(parent, cls, html = "", tag = "div") {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  e.innerHTML = html;
  parent.append(e);
  return e;
}
function put(e, x, y, s = 1, r = 0) {
  e.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)` + (s !== 1 ? ` scale(${s.toFixed(3)})` : "") + (r ? ` rotate(${r.toFixed(2)}deg)` : "");
}
function fade(e, o) {
  e.style.opacity = o.toFixed(3);
  e.style.visibility = o < 0.004 ? "hidden" : "visible";
}
for (const k in P) document.documentElement.style.setProperty("--" + k, P[k]);
document.documentElement.lang = CONFIG.language === "hinglish" ? "hi-Latn" : "en";

/* ---------- colours ---------- */
const C = {
  cool: [mix(P.night, P.lavender, 0.27), mix(P.night, P.lavender, 0.18), mix(P.night, P.lavender, 0.1), mix(P.night, "#000000", 0.25)],
  warm: [mix(P.rose, P.lavender, 0.25), mix(P.rose, P.night, 0.38), mix(P.rose, P.night, 0.62), mix(P.rose, P.night, 0.84)],
};
const SKY = [
  [P.night, mix(P.night, P.lavender, 0.13), mix(P.night, P.lavender, 0.4)],
  [mix(P.night, P.lavender, 0.32), mix(P.night, P.lavender, 0.72), mix(P.lavender, P.rose, 0.55)],
  [mix(P.night, P.rose, 0.42), mix(P.rose, P.night, 0.2), mix(P.gold, P.rose, 0.25)],
  [mix(P.night, P.rose, 0.09), mix(P.night, P.rose, 0.27), mix(P.night, P.rose, 0.5)],
  [mix(P.night, P.lavender, 0.1), mix(P.night, P.rose, 0.36), mix(P.rose, P.gold, 0.35)],
  [P.night, mix(P.night, P.lavender, 0.12), mix(P.night, P.lavender, 0.36)],
];
const SKY_IN = [null, [0.5, 1.15], [1.8, 2.3], [2.85, 3.2], [3.85, 4.2], [4.88, 5.2]];

/* ---------- SVG scenery (generated, so no image files to load) ---------- */
let uid = 0;
function noise1(seed) {
  const r = rng(seed), v = Array.from({ length: 512 }, r);
  return (x) => { const i = Math.floor(x), f = smooth(x - i); return v[i & 511] * (1 - f) + v[(i + 1) & 511] * f; };
}
/* a mountain silhouette; sharp > 0 makes peaks, 0 makes rolling hills */
function ridgeLine(w, h, scale, sharp, seed) {
  const n = noise1(seed), pts = [];
  for (let x = 0; x <= w + 8; x += 7) {
    let y = 0, amp = 0.62, f = 1 / scale;
    for (let o = 0; o < (sharp ? 5 : 2); o++) {
      const v = n(x * f + o * 37);
      y += amp * (sharp && o < 3 ? 1 - Math.abs(2 * v - 1) : v);
      amp *= 0.42; f *= 2.15;
    }
    pts.push([x, h * (1 - clamp(sharp ? 0.3 + y * 0.66 : 0.14 + y * 0.8, 0.05, 1))]);
  }
  return pts;
}
const pathOf = (pts, w, h) => "M0 " + h + "L" + pts.map((p) => p[0] + " " + p[1].toFixed(1)).join("L") + `L${w + 8} ${h}Z`;
function gradientPath(d, top, bottom, w, h) {
  const id = "g" + uid++;
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs><path d="${d}" fill="url(#${id})"/></svg>`;
}
function starField(n, seed, max) {
  const r = rng(seed);
  let s = "";
  for (let i = 0; i < n; i++) {
    const y = r() * r() * 100 + r() * 12;
    s += `<circle cx="${(r() * 100).toFixed(2)}%" cy="${y.toFixed(2)}%" r="${(0.35 + r() * r() * max).toFixed(2)}" fill="${r() > 0.82 ? P.gold : P.moon}" opacity="${(0.25 + r() * 0.7).toFixed(2)}"/>`;
  }
  return `<svg width="100%" height="100%">${s}</svg>`;
}
/* a cloud painted from soft puffs: lit crowns over a shaded belly */
function cloud(w, seed, light, shade) {
  const r = rng(seed), h = w * 0.42, a = "c" + uid++, b = "c" + uid++;
  const soft = (id, c, o) => `<radialGradient id="${id}"><stop stop-color="${c}" stop-opacity="${o}"/><stop offset=".45" stop-color="${c}" stop-opacity="${o * 0.62}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  let under = "", over = "";
  for (let i = 0; i < 20; i++) {
    const t = r(), hump = Math.sin(t * Math.PI), rad = w * (0.07 + 0.12 * hump * (0.5 + r() * 0.6));
    const x = w * (0.1 + 0.8 * t), y = h * (0.78 - hump * 0.42 * r());
    under += `<ellipse cx="${x.toFixed()}" cy="${(y + rad * 0.3).toFixed()}" rx="${(rad * 1.5).toFixed()}" ry="${(rad * 0.75).toFixed()}" fill="url(#${b})"/>`;
    over += `<ellipse cx="${x.toFixed()}" cy="${(y - rad * 0.28).toFixed()}" rx="${(rad * 1.1).toFixed()}" ry="${(rad * 0.78).toFixed()}" fill="url(#${a})"/>`;
  }
  return `<svg class="drift" width="${w}" height="${h}"><defs>${soft(a, light, 0.5)}${soft(b, shade, 0.55)}</defs>${under}${over}</svg>`;
}
/* a blossom tree, grown branch by branch */
function tree(size, seed, bark, petals, lean = 0) {
  const r = rng(seed), widths = {}, tips = [];
  (function grow(x, y, ang, len, w, d) {
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len, bend = (r() - 0.5) * len * 0.35;
    (widths[d] ||= { w, d: "" }).d += `M${x.toFixed(1)} ${y.toFixed(1)}Q${((x + x2) / 2 + bend).toFixed(1)} ${((y + y2) / 2).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    if (d >= 3) tips.push([x2, y2]);
    if (d >= 6) return;
    const kids = d < 1 ? 3 : 2;
    for (let i = 0; i < kids; i++) grow(x2, y2, ang + (i - (kids - 1) / 2) * (0.62 + r() * 0.3) + (r() - 0.5) * 0.3 - Math.cos(ang) * 0.05, len * (0.7 + r() * 0.16), w * 0.62, d + 1);
  })(size * 0.5, size, -Math.PI / 2 + lean, size * 0.24, size * 0.034, 0);
  let s = Object.values(widths).map((v) => `<path d="${v.d}" stroke-width="${Math.max(0.7, v.w).toFixed(1)}"/>`).join("");
  s = `<g fill="none" stroke="${bark}" stroke-linecap="round">${s}</g>`;
  for (const [x, y] of tips) {
    const n = 1 + Math.floor(r() * 2);
    for (let i = 0; i < n; i++) s += `<circle cx="${(x + (r() - 0.5) * size * 0.055).toFixed(1)}" cy="${(y + (r() - 0.5) * size * 0.055).toFixed(1)}" r="${(size * (0.006 + r() * 0.015)).toFixed(1)}" fill="${petals[Math.floor(r() * petals.length)]}" opacity="${(0.55 + r() * 0.45).toFixed(2)}"/>`;
  }
  return `<svg class="sway" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${s}</svg>`;
}
function flowers(w, h) {
  const r = rng(77), tones = [mix(P.lavender, P.night, 0.35), P.lavender, mix(P.lavender, P.moon, 0.35), mix(P.lavender, P.rose, 0.5)];
  let stems = "", heads = "";
  for (let i = 0; i < w / 11; i++) {
    const x = r() * w, tall = h * (0.4 + r() * 0.55), lean = (r() - 0.5) * 26, c = tones[Math.floor(r() * 4)];
    stems += `M${x.toFixed()} ${h}Q${x.toFixed()} ${(h - tall * 0.6).toFixed()} ${(x + lean).toFixed()} ${(h - tall).toFixed()}`;
    let bud = "";
    for (let j = 0; j < 6; j++) {
      const t = 1 - j * 0.075, bx = x + lean * t * t, by = h - tall * t, z = 1.6 + j * 0.55;
      bud += `M${(bx - z).toFixed(1)} ${by.toFixed(1)}a${z.toFixed(1)} ${(z * 1.25).toFixed(1)} 0 1 0 ${(2 * z).toFixed(1)} 0a${z.toFixed(1)} ${(z * 1.25).toFixed(1)} 0 1 0 ${(-2 * z).toFixed(1)} 0`;
    }
    heads += `<path d="${bud}" fill="${c}"/>`;
  }
  return `<svg width="${w}" height="${h}"><path d="${stems}" stroke="${mix(P.night, P.lavender, 0.3)}" stroke-width="1.5" fill="none"/>${heads}</svg>`;
}
/* the girl with the lantern who walks through the story */
function figure(h, ink) {
  return `<svg width="${h * 0.62}" height="${h}" viewBox="0 0 62 100"><defs><radialGradient id="lamp"><stop stop-color="#ffe7b0"/><stop offset=".18" stop-color="${P.gold}" stop-opacity=".65"/><stop offset="1" stop-color="${P.gold}" stop-opacity="0"/></radialGradient></defs>
  <circle cx="11" cy="53" r="34" fill="url(#lamp)" opacity=".75"/>
  <g fill="${ink}"><path d="M28 82l-1 17h4l1-17zM36 82l1 17h4l-1-17z"/><path d="M29 24c-3 8-3 14-4 20-2 14-7 28-11 40 10 4 26 4 35 0-4-13-9-27-10-40 0-8-1-14-3-20z"/>
  <circle cx="32" cy="14" r="7.5"/><path d="M25 14c-1-10 15-12 16-1 1 9 5 15 2 27-3 3-8 0-9-6-1-7-2-10-9-20z"/></g>
  <path d="M29 28Q22 38 12 42" stroke="${ink}" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M11 42v5" stroke="${ink}"/>
  <rect x="7.5" y="47" width="7" height="10" rx="2" fill="#ffe7b0" stroke="${ink}"/></svg>`;
}
/* painted scenes for the frames when there are no photos */
function painting(i) {
  const sk = [[P.night, P.lavender], [mix(P.night, P.rose, 0.55), P.gold], [mix(P.night, P.lavender, 0.5), P.rose]][i % 3];
  const id = "p" + uid++, hill = (h, sc, seed, c) => `<path transform="translate(0 ${300 - h})" d="${pathOf(ridgeLine(200, h, sc, i === 1 ? 0 : 1, seed), 200, h)}" fill="${c}"/>`;
  const art = [
    () => `<circle cx="126" cy="98" r="60" fill="${P.moon}" opacity=".1"/><circle cx="126" cy="98" r="27" fill="${P.moon}"/>` + hill(120, 70, 5, mix(P.night, P.lavender, 0.5)) + `<rect y="222" width="200" height="80" fill="${mix(P.night, P.lavender, 0.2)}"/>` +
      [0, 1, 2, 3, 4, 5].map((k) => `<rect x="${126 - 25 + k * 3.4}" y="${229 + k * 11}" width="${50 - k * 6.8}" height="2.2" rx="1" fill="${P.moon}" opacity="${0.8 - k * 0.11}"/>`).join(""),
    () => `<circle cx="84" cy="150" r="95" fill="${P.gold}" opacity=".28"/><circle cx="84" cy="150" r="34" fill="#fff0cc"/>` + hill(130, 130, 9, mix(P.rose, P.night, 0.25)) + hill(80, 100, 12, mix(P.rose, P.night, 0.6)) + `<g transform="translate(78 118) scale(.62)">${tree(200, 21, mix(P.rose, P.night, 0.82), [P.rose, mix(P.rose, P.moon, 0.45), P.moon])}</g>`,
    () => `<circle cx="66" cy="112" r="20" fill="#ffe9c9"/><circle cx="66" cy="112" r="58" fill="${P.gold}" opacity=".2"/>` + hill(150, 90, 31, mix(P.lavender, P.rose, 0.4)) + hill(100, 80, 35, mix(P.lavender, P.night, 0.4)) + hill(52, 90, 38, mix(P.night, P.lavender, 0.22)) +
      `<path d="M112 84q7-7 12 0q5-7 12 0M140 66q5-5 9 0q4-5 9 0M96 62q4-4 7 0q3-4 7 0" fill="none" stroke="${mix(P.night, P.lavender, 0.2)}" stroke-width="1.8" stroke-linecap="round"/>`,
  ][i % 3]();
  return `<svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${sk[0]}"/><stop offset=".8" stop-color="${sk[1]}"/></linearGradient></defs><rect width="200" height="300" fill="url(#${id})"/>${art}</svg>`;
}
const CANDLES = [116, 138, 160, 182, 204];
function cakeSVG() {
  const tier = (x, y, w, h, id) => {
    const r = rng(w), e = w * 0.075, n = Math.round(w / 15), dw = w / n;
    let drip = `M${x} ${y}`, pearls = "";
    for (let i = 0; i < n; i++) {
      const d = Math.sin(((i + 0.5) / n) * Math.PI) * e * 0.9 + 6 + r() * 13;
      drip += `v${d.toFixed(1)}a${dw / 2} ${dw / 2} 0 0 0 ${dw} 0v${(-d).toFixed(1)}`;
    }
    const m = Math.floor(w / 9);
    for (let i = 0; i <= m; i++) pearls += `<circle cx="${(x + 4 + (i / m) * (w - 8)).toFixed(1)}" cy="${(y + h - 2 + Math.sqrt(1 - (2 * i / m - 1) ** 2) * e * 0.95).toFixed(1)}" r="4" fill="#fff1dc"/>`;
    const body = `M${x} ${y}v${h}a${w / 2} ${e} 0 0 0 ${w} 0v${-h}z`;
    return `<path d="${body}" fill="url(#${id})"/><path d="${drip}z" fill="#fff4e4"/><ellipse cx="${x + w / 2}" cy="${y}" rx="${w / 2}" ry="${e}" fill="#fff9ef"/>${pearls}<path d="${body}" fill="url(#side)" opacity=".45"/>`;
  };
  const rose = (x, y, s, c) => [0, 72, 144, 216, 288].map((a) => `<ellipse cx="${x}" cy="${y - s * 0.62}" rx="${s * 0.52}" ry="${s * 0.68}" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`).join("") + `<circle cx="${x}" cy="${y}" r="${s * 0.3}" fill="${P.gold}"/>`;
  const pink = mix(P.rose, P.moon, 0.42), lil = mix(P.lavender, P.moon, 0.35);
  return `<svg viewBox="0 0 320 322"><defs>
  <linearGradient id="t1"><stop stop-color="${mix(P.rose, P.night, 0.34)}"/><stop offset=".45" stop-color="${mix(P.rose, P.moon, 0.42)}"/><stop offset="1" stop-color="${mix(P.rose, P.night, 0.4)}"/></linearGradient>
  <linearGradient id="t2"><stop stop-color="${mix(P.lavender, P.night, 0.36)}"/><stop offset=".45" stop-color="${mix(P.lavender, P.moon, 0.5)}"/><stop offset="1" stop-color="${mix(P.lavender, P.night, 0.4)}"/></linearGradient>
  <linearGradient id="side"><stop stop-color="${P.night}" stop-opacity=".5"/><stop offset=".3" stop-color="${P.night}" stop-opacity="0"/><stop offset=".7" stop-color="${P.night}" stop-opacity="0"/><stop offset="1" stop-color="${P.night}" stop-opacity=".55"/></linearGradient>
  <linearGradient id="gd"><stop stop-color="#8a5b3d"/><stop offset=".45" stop-color="#ffe2a6"/><stop offset="1" stop-color="#85563c"/></linearGradient>
  <radialGradient id="cl"><stop stop-color="#ffdc97" stop-opacity=".85"/><stop offset=".4" stop-color="${P.gold}" stop-opacity=".25"/><stop offset="1" stop-color="${P.gold}" stop-opacity="0"/></radialGradient>
  <linearGradient id="fl" x2="0" y2="1"><stop stop-color="#ffb65c"/><stop offset=".6" stop-color="#ffe9ac"/><stop offset="1" stop-color="#fffdf2"/></linearGradient></defs>
  <path d="M146 276h28l5 30c1 5 18 6 22 12h-82c4-6 21-7 22-12z" fill="url(#gd)"/>
  <ellipse cx="160" cy="279" rx="146" ry="15" fill="#7a4e3c"/><ellipse cx="160" cy="274" rx="146" ry="15" fill="url(#gd)"/>
  ${tier(46, 186, 228, 72, "t1")}${tier(88, 112, 144, 72, "t2")}
  ${rose(82, 190, 11, pink)}${rose(102, 199, 8, lil)}${rose(238, 190, 11, lil)}${rose(217, 199, 8, pink)}${rose(216, 116, 8, pink)}
  <circle class="candlelight" cx="160" cy="66" r="150" fill="url(#cl)"/>
  ${CANDLES.map((x, i) => {
    const y = 108 + (i % 2) * 6, l = x - 3.5;
    return `<path d="M${l} ${y - 38}h7v38a3.5 1.5 0 0 1-7 0z" fill="${i % 2 ? lil : "#fff3dc"}"/><path d="M${l} ${y - 26}l7-5M${l} ${y - 14}l7-5M${l} ${y - 3}l7-5" stroke="${P.rose}" stroke-width="1.5"/><path d="M${x} ${y - 38}v-5" stroke="#4a2b33" stroke-width="1.3"/>
    <path class="smoke" style="animation-delay:${0.35 + i * 0.13}s" d="M${x} ${y - 46}q-5-8 0-15t0-15"/>
    <g class="flame-wrap" style="transition-delay:${i * 0.13}s"><path class="flame" style="animation-delay:${-i * 0.37}s" d="M${x} ${y - 62}c5 8 6.5 11 6.5 15a6.5 6.5 0 0 1-13 0c0-4 1.5-7 6.5-15z" fill="url(#fl)"/></g>`;
  }).join("")}</svg>`;
}

/* ---------- text ---------- */
/* messages go in as text, never HTML, so names can hold any character */
function write(p, text, name = NAME) {
  let i = 0;
  text.split("\n").forEach((line, li) => {
    if (li) p.append(document.createElement("br"));
    let em = false;
    line.split(" ").forEach((word, wi) => {
      if (wi) p.append(" ");
      const s = document.createElement("span");
      s.className = "w";
      s.style.setProperty("--i", i++);
      if (word.startsWith("*")) em = true;
      const ends = word.length > 1 && word.endsWith("*");
      const inner = em ? s.appendChild(document.createElement("em")) : s;
      word.replace(/\*/g, "").split("{name}").forEach((part, k) => {
        if (k) { const n = document.createElement("span"); n.className = "name"; n.textContent = name; inner.append(n); }
        inner.append(part);
      });
      if (ends) em = false;
      p.append(s);
    });
  });
}
const para = (parent, text, cls = "", name) => { const p = el(parent, cls, "", "p"); write(p, text, name); return p; };

/* ---------- storyboard: lengths are in screens of scrolling ---------- */
const beats = [], marks = [0];
let at = 0;
function beat(texts, o) {
  const e = el(content, "beat " + (o.align || ""));
  e.style.top = o.top + "%";
  texts.forEach(([t, cls]) => t && para(e, t, cls));
  const b = { e, a: at, b: at + (o.len || 1.15), words: [...e.querySelectorAll(".w")], ...o };
  beats.push(b);
  at = b.b;
  return b;
}
const pick = (key) => (NAME ? M[key] : M[key + "NoName"]);

// 1 Mystery
const intro = beat([[pick("hello"), "hero"], [M.before, "soft"]], { top: 33, len: 1.15, timed: true });
intro.e.classList.add("intro");
const hintBox = el(content, "");
hintBox.id = "hint";
const hintInner = el(hintBox, "hint", "<span></span><svg viewBox='0 0 16 44' aria-hidden='true'><path d='M8 1v41M2 36l6 6 6-6'/></svg>");
hintInner.firstChild.textContent = M.scroll;
at += 0.35; marks.push(at - 0.2);
// 2 Special
beat([[M.special[0]]], { top: 24, align: "left" });
beat([[M.special[1]]], { top: 30, align: "right" });
beat([[M.special[2]]], { top: 24 });
at += 0.3; marks.push(at - 0.15);
// 3 Little things
const littleAt = at;
beat([[M.little[0]]], { top: 15, align: "left" });
beat([[M.little[1]]], { top: 14 });
beat([[M.little[2]]], { top: 15 });
marks.push(at);
// 4 Letter
const letterAt = at + 0.1;
const letter = el(content, "", "", "section");
letter.id = "letter";
const dear = CONFIG.nickname.trim() || NAME;
if (dear) para(letter, M.dear, "open", dear);
M.letter.forEach((t, i) => para(letter, t, i ? "" : "open"));
const letterLines = [...letter.children].map((p, i) => ({ a: letterAt + 0.55 + i * 0.55, words: [...p.querySelectorAll(".w")] }));
const letterEnd = letterAt + 0.55 + letterLines.length * 0.55 + 0.75;
at = letterEnd + 0.1; marks.push(at);
// 5 Celebration
at += 0.25;
const cakeAt = at;
beat([[CONFIG.birthdayDate, "soft"], [pick("birthday"), "hero"]], { top: 11, len: 2.7 });
const cakeEnd = at;
const cake = el(content, "", cakeSVG());
cake.id = "cake";
cake.style.setProperty("--ground", C.warm[3]);
cake.setAttribute("aria-hidden", "true");
const wish = el(content, "", "<p id='wishText' role='status'></p><button class='btn primary' type='button'></button>");
wish.id = "wish";
const wishBtn = wish.querySelector("button"), wishText = wish.querySelector("p");
wishBtn.textContent = M.wishButton;
marks.push(at);
at += 0.45;
// 6 Hidden message
M.hidden.forEach((t) => beat([[t]], { top: 36 }));
let meAt = Infinity;
if (CONFIG.showConfession) {
  M.confession.forEach((t, i) => {
    const b = beat([[t]], { top: 34, len: i === 2 ? 1.35 : 1.15 });
    if (i === 2) meAt = b.a;
  });
}
beat([[M.stay], [CONFIG.showConfession ? M.signature : "", "soft"], [CONFIG.senderName.trim(), "hero"]], { top: 27, len: 1.7 });
at += 0.35; marks.push(at);
// 7 End
const end = beat([[M.end, "soft"], [pick("endBirthday")]], { top: 41, len: 1, last: true });
const actions = el(end.e, "actions", "<button class='btn' type='button'></button><button class='btn' type='button'></button>");
const [replayBtn, endMusic] = actions.children;
replayBtn.textContent = M.replay;
const TOTAL = at;
marks.push(TOTAL);
const track = $("#track");
track.style.height = (TOTAL + 1) * 100 + "vh";
track.style.height = (TOTAL + 1) * 100 + "lvh";

/* frames */
const frames = [0, 1, 2].map((i) => {
  const e = el(content, "frame", `<div>${painting(i)}</div>`);
  e.setAttribute("aria-hidden", "true");
  return e;
});
let photosAsked = false;
function loadPhotos() {
  photosAsked = true;
  CONFIG.photos.slice(0, 3).forEach((ph, i) => {
    if (!ph || !ph.src) return;
    const img = new Image();
    img.decoding = "async";
    img.alt = ph.alt || "";
    // swapped in only once loaded, so a wrong path leaves the painting in place
    img.onload = () => { frames[i].firstChild.replaceChildren(img); frames[i].removeAttribute("aria-hidden"); };
    img.src = ph.src;
  });
}

/* ---------- building the world ---------- */
let W = 0, H = 0, L = {};
function build() {
  W = world.clientWidth; H = world.clientHeight; uid = 1000;
  world.replaceChildren();
  L = { skies: SKY.map((s) => { const e = el(world, "fill"); e.style.background = `linear-gradient(${s[0]},${s[1]} 52%,${s[2]} 92%)`; return e; }) };
  const area = clamp((W * H) / 330000, 0.8, 3), r = rng(3);
  L.star1 = el(world, "stars", starField(150 * area, 11, 0.9));
  L.star2 = el(world, "stars", starField(46 * area, 12, 1.9));
  for (let i = 0; i < 12; i++) el(L.star2, "twinkle").style.cssText = `left:${r() * 100}%;top:${r() * 55}%;animation-delay:${-r() * 4}s`;
  // the candle lights come back as a constellation
  const con = [[4, 31], [18, 18], [32, 27], [44, 12], [57, 20]], cw = Math.min(W * 0.8, 560);
  L.con = el(world, "", `<svg width="${cw}" height="${cw * 0.5}" viewBox="0 0 100 50"><path pathLength="1" d="M${con.map((c) => c.join(" ")).join("L")}" fill="none" stroke="${P.gold}" stroke-width=".25" stroke-dasharray="1" opacity=".7"/>${con.map((c) => `<circle cx="${c[0]}" cy="${c[1]}" r="2.6" fill="${P.gold}" opacity=".18"/><circle cx="${c[0]}" cy="${c[1]}" r=".8" fill="#fff0cf"/>`).join("")}</svg>`);
  L.con.style.cssText = `left:${(W - cw) / 2}px;top:${H * 0.05}px;opacity:0`;
  L.conPath = L.con.querySelector("path");
  L.light = el(world, "light", `<div class="glow cool"></div><div class="glow warm"></div>
    <svg class="disc" viewBox="0 0 100 100"><defs><radialGradient id="mn" cx=".4" cy=".36"><stop stop-color="#fffdf8"/><stop offset=".7" stop-color="${P.moon}"/><stop offset="1" stop-color="${mix(P.moon, P.lavender, 0.45)}"/></radialGradient></defs><circle cx="50" cy="50" r="50" fill="url(#mn)"/><g fill="${P.lavender}" opacity=".2"><circle cx="36" cy="34" r="11"/><circle cx="60" cy="28" r="6"/><circle cx="66" cy="56" r="13"/><circle cx="38" cy="66" r="8"/><circle cx="52" cy="80" r="5"/><circle cx="20" cy="52" r="5"/></g></svg>
    <svg class="disc" viewBox="0 0 100 100"><defs><radialGradient id="sn"><stop stop-color="#fffbe9"/><stop offset=".75" stop-color="#ffe6b0"/><stop offset="1" stop-color="${P.gold}"/></radialGradient></defs><circle cx="50" cy="50" r="50" fill="url(#sn)"/></svg>
    <svg class="disc ring" viewBox="0 0 100 100"><circle pathLength="1" cx="50" cy="50" r="68"/></svg>`);
  [L.cool, L.warm, L.disc, L.sun, L.ring] = L.light.children;
  L.shoot = el(world, "shoot");

  // things that pass upward as she scrolls: [at (screens), x (vw), size, speed, warm, near]
  const cw1 = clamp(W * 0.9, 300, 900), list = [];
  const floaters = [[0.2, -12, 1, 0.16, 0], [0.9, 52, 0.8, 0.2, 0], [2.1, -26, 1.1, 0.24, 0], [3.4, 48, 0.9, 0.22, 0], [4.9, 40, 1, 0.24, 1], [6.6, -24, 1.1, 0.26, 1], [TOTAL - 5, 50, 0.9, 0.17, 0], [TOTAL - 1.1, -22, 1, 0.15, 0],
    [0.95, -30, 1.4, 0.62, 0, 1], [littleAt - 0.35, 35, 1.4, 0.7, 0, 1], [letterAt - 0.2, -40, 1.7, 0.85, 1, 1], [letterAt + 0.45, 28, 1.6, 0.72, 1, 1], [letterAt + 1.6, -46, 1.5, 0.6, 1, 1], [letterAt + 2.7, 36, 1.5, 0.66, 1, 1], [letterEnd + 0.15, -30, 1.7, 0.85, 1, 1], [cakeEnd + 0.25, 10, 1.5, 0.7, 0, 1]];
  const addClouds = (near) => floaters.forEach((f, i) => {
    if (!!f[5] !== near) return;
    const w = cw1 * f[2], tone = f[4] ? [mix(P.gold, P.moon, 0.35), mix(P.rose, P.night, 0.35)] : [mix(P.lavender, P.moon, 0.5), mix(P.lavender, P.night, 0.45)];
    const e = el(world, "", cloud(Math.round(w / 3), 40 + i, tone[0], tone[1]));   // soft, so a third of the size is enough
    e.style.cssText = `left:0;top:0;width:${w / 3}px;height:${w * 0.14}px;transform-origin:0 0`;
    list.push({ e, p: f[0], x: (f[1] * W) / 100, h: w * 0.42, v: f[3], s: 3, o: near ? 0.8 : 0.5 });
  });
  addClouds(false);

  const RW = Math.ceil(W * 2.2);
  const ridge = (hf, scale, sharp, seed, i) => {
    const h = Math.round(H * hf), pts = ridgeLine(RW, h, scale, sharp, seed), d = pathOf(pts, RW, h), e = el(world, "ridge");
    e.style.height = h + "px";
    e.innerHTML = gradientPath(d, C.cool[i], mix(C.cool[i], i < 3 ? P.lavender : P.night, i < 3 ? 0.22 : 0.5), RW, h) + gradientPath(d, C.warm[i], mix(C.warm[i], i < 3 ? P.gold : P.night, i < 3 ? 0.3 : 0.4), RW, h);
    e.warm = e.lastChild;
    e.ground = (x) => h - pts[clamp(Math.round(x / 7), 0, pts.length - 1)][1];
    return e;
  };
  const near = clamp(W * 0.55, 230, 520);
  L.r1 = ridge(0.42, near, 1, 5, 0);
  // a second lantern, far away, lit when "someone" is revealed
  const fx = W * 0.72 + 0.5 * 0.6 * W * POWER * 0.82;
  L.far = el(L.r1, "", `<svg width="90" height="90" viewBox="0 0 90 90"><defs><radialGradient id="fr"><stop stop-color="#fff1c9"/><stop offset=".1" stop-color="${P.gold}" stop-opacity=".9"/><stop offset=".3" stop-color="${P.gold}" stop-opacity=".25"/><stop offset="1" stop-color="${P.gold}" stop-opacity="0"/></radialGradient></defs><circle cx="45" cy="45" r="45" fill="url(#fr)"/></svg>`);
  L.far.style.cssText = `position:absolute;left:${fx - 45}px;bottom:${L.r1.ground(fx) - 42}px;width:90px;height:90px;opacity:0`;
  L.r2 = ridge(0.33, near * 0.8, 1, 9, 1);
  L.r3 = ridge(0.25, near * 0.9, 1, 23, 2);
  L.birds = el(world, "", `<svg width="150" height="70" fill="none" stroke="${mix(P.night, P.rose, 0.3)}" stroke-width="2" stroke-linecap="round"><path d="M10 40q9-10 16 0q7-10 16 0M56 22q7-8 13 0q6-8 13 0M70 54q6-7 11 0q5-7 11 0M112 34q5-6 9 0q4-6 9 0"/></svg>`);
  L.birds.style.cssText = "left:0;top:0;width:150px;height:70px";
  L.hill = ridge(0.16, W * 0.9 + 200, 0, 4, 3);
  const stand = (html, x, size) => { const e = el(L.hill, "", html); e.style.cssText = `position:absolute;left:${x - size / 2}px;bottom:${L.hill.ground(x) - 5}px;width:${size}px;height:${size}px`; return e; };
  const fh = clamp(H * 0.1, 62, 110), bloom = [P.rose, mix(P.rose, P.moon, 0.4), mix(P.lavender, P.moon, 0.3), mix(P.rose, P.lavender, 0.5)];
  const pan = 1.1 * 0.6 * W * POWER, big = Math.min(H * 0.42, W * 0.85, 430), ink = mix(C.cool[3], "#000000", 0.35);
  L.girlA = stand(figure(fh, ink), W * 0.3 + fh * 0.2, fh);
  stand(tree(big, 6, ink, bloom, 0.05), W * 0.8 + pan * 0.03, big);
  stand(tree(big * 0.62, 14, ink, bloom, -0.06), W * 0.9 + pan, big * 0.62);
  L.girlB = stand(figure(fh, ink), W * 0.34 + pan, fh);

  // sky lanterns for the celebration
  [[0.0, 8, 0.8, 0.34], [0.3, 82, 1, 0.42], [0.8, 20, 0.55, 0.26], [1.1, 70, 0.6, 0.28], [1.5, 4, 1.15, 0.5], [1.8, 86, 0.75, 0.34], [2.3, 30, 0.6, 0.28], [2.5, 60, 0.9, 0.4]].forEach((a) => {
    const e = el(world, "lantern", "<b></b><i></i>");
    list.push({ e, p: cakeAt + a[0], x: (a[1] * W) / 100 - 17, h: 60, v: a[3], o: 0.9, s: a[2], sway: 14 });
  });
  const fhg = clamp(H * 0.2, 110, 210);
  L.flowers = el(world, "ridge", flowers(RW, fhg));
  L.flowers.style.height = fhg + "px"; L.flowers.h = fhg;
  addClouds(true);
  // a blossom branch sweeping past the lens
  const bs = Math.min(W * 1.05, 620);
  L.branch = el(world, "", tree(bs, 31, mix(P.night, P.lavender, 0.1), bloom, 0.2));
  L.branch.style.cssText = `left:${W - bs * 0.5}px;top:${-bs * 0.42}px;width:${bs}px;height:${bs}px`;
  L.leakA = el(world, "leak"); L.leakB = el(world, "leak");
  L.leakA.style.background = "radial-gradient(circle,rgba(255,190,140,.34),transparent 62%)";
  L.leakB.style.background = "radial-gradient(circle,rgba(190,160,255,.3),transparent 62%)";
  el(world, "fill vignette");
  L.list = list;
  const VH = content.clientHeight, fw = W < 600 ? Math.min(W * 0.42, VH * 0.26) : Math.min(W * 0.21, VH * 0.31, 300);
  frames.forEach((f, i) => { f.w = fw * [1, 0.86, 0.72][i]; f.style.width = f.w + "px"; f.style.height = f.w * 1.45 + "px"; });
  setupCanvas();
}

/* ---------- drawing one moment of the story ---------- */
/* u is the story position: 0-1 is scene 1, 1-2 is scene 2, and so on */
function toU(p) {
  for (let i = 1; i < marks.length; i++) if (p <= marks[i]) return i - 1 + (p - marks[i - 1]) / (marks[i] - marks[i - 1]);
  return marks.length - 1;
}
function words(list, p, a, span) {
  const n = list.length;
  list.forEach((w, i) => {
    const t = smooth(clamp((p - a - (i / n) * span * 0.6) / (span * 0.4)));
    if (w.t === t) return;
    w.t = t; w.style.opacity = t; w.style.transform = calm ? "" : `translateY(${((1 - t) * 14).toFixed(1)}px)`;
  });
}
let wished = false;
function draw(p) {
  const u = toU(p), k = (...s) => keys(u, s), cam = u / 7, VH = content.clientHeight;

  const op = SKY_IN.map((r) => (r ? smooth(clamp((u - r[0]) / (r[1] - r[0]))) : 1));
  const base = op.lastIndexOf(1);                       // skies hidden behind a solid one are skipped
  L.skies.forEach((s, i) => fade(s, i < base ? 0 : op[i]));

  const stars = k([0.5, 1], [1.3, 0.22], [2, 0], [2.95, 0], [3.3, 0.4], [4.3, 0.45], [5.2, 1]);
  fade(L.star1, stars); fade(L.star2, stars);
  put(L.star1, 0, -H * 0.1 * cam * POWER); put(L.star2, 0, -H * 0.3 * cam * POWER);
  fade(L.con, wished ? k([5, 0], [5.25, 1], [6, 1], [6.3, 0.35]) : 0);
  L.conPath.style.strokeDashoffset = 1 - k([5.2, 0], [5.8, 1]);

  // the one light: moon, low sun, lamp behind the letter, candle glow, moon again
  const lx = k([0, 74], [0.8, 66], [1.5, 80], [2.3, 50], [4.8, 50], [5.3, 76], [6, 72], [6.45, 50]);
  const ly = k([0, 19], [0.8, 14], [1.5, 13], [2.3, 57], [3.1, 46], [4, 50], [4.8, 52], [5.3, 17], [6, 15], [6.45, 24]);
  const ls = k([0, 1], [1.5, 0.75], [2.3, 1.7], [3.2, 1.2], [5.3, 0.8], [6, 0.8], [6.5, 1.15]);
  const warm = k([1.6, 0], [2.3, 1], [4.8, 1], [5.2, 0]);
  put(L.light, (lx * W) / 100, (ly * H) / 100, ls);
  fade(L.cool, 1 - warm); fade(L.warm, warm * k([2.8, 1], [3.2, 0.62], [4, 0.62], [4.3, 0.8]));
  const disc = k([2.8, 1], [3.05, 0], [4.95, 0], [5.25, 1]);
  fade(L.disc, disc * (1 - warm)); fade(L.sun, disc * warm);
  L.ring.classList.toggle("on", u > 6.55);

  // the land: each ridge has its own depth, both sideways and up/down
  const sink = k([0, 0.09], [1, 0.07], [1.4, 0], [2.7, 0], [3.15, 0.95], [3.85, 0.95], [4.25, 0.05], [5, 0.05], [5.5, 0.08], [6.5, 0.03]) * H;
  const warmLand = k([1.65, 0], [2.3, 1], [4.8, 1], [5.2, 0]);
  [[L.r1, 0.5], [L.r2, 0.7], [L.r3, 0.9], [L.hill, 1.1]].forEach(([e, d]) => {
    put(e, -cam * d * 0.6 * W * POWER, sink * d);
    fade(e.warm, warmLand);
  });
  // one girl: she changes place while the letter hides the hill
  L.girlA.style.visibility = u < 3.5 ? "visible" : "hidden"; L.girlB.style.visibility = u < 3.5 ? "hidden" : "visible";
  fade(L.far, smooth(clamp((p - meAt - 0.35) / 0.4)));
  put(L.flowers, -cam * 1.5 * 0.6 * W * POWER, L.flowers.h * k([0.6, 1.1], [1.35, 0], [2.6, 0.12], [3, 1.15]));
  L.flowers.style.visibility = u > 0.6 && u < 3 ? "visible" : "hidden";
  const bt = clamp((u - 0.9) / 1.3);
  fade(L.branch, k([0.9, 0], [1.05, 1], [2.05, 1], [2.2, 0]));
  put(L.branch, W * 0.12 * (1 - bt), H * (0.42 - bt * 0.95) * POWER, 1, 205);
  fade(L.birds, k([2.05, 0], [2.2, 1], [2.75, 1], [2.9, 0]));
  put(L.birds, W * keys(u, [[2.05, 0.95], [2.9, -0.2]]), H * keys(u, [[2.05, 0.5], [2.9, 0.4]]), 0.8);

  for (const f of L.list) {
    const y = H * 0.5 - f.h / 2 + (f.p - p) * f.v * H * (0.4 + 0.6 * POWER) * 1.25;
    const out = clamp((y + f.h) / (H * 0.18)) * clamp((H - y) / (H * 0.25));
    fade(f.e, out * f.o * (calm ? clamp(1.2 - Math.abs(f.p - p) * 0.6) : 1));
    if (out > 0) put(f.e, f.x + (f.sway ? Math.sin(p * 2 + f.x) * f.sway : (f.p - p) * W * 0.05 * POWER), y, f.s || 1);
  }
  fade(L.leakA, k([1.6, 0], [2.3, 1], [2.9, 0.6], [4, 0.5], [4.4, 1], [5, 0]));
  put(L.leakA, W * keys(u, [[1.6, 0.5], [5, -0.6]]) - H * 0.3, 0, 6);
  fade(L.leakB, k([0.4, 0.25], [1.3, 1], [2.1, 0], [5, 0], [5.6, 0.6]));
  put(L.leakB, W * keys(u, [[0, -0.6], [2, 0.5], [5, 0.4], [7, -0.3]]) - H * 0.3, 0, 6);

  for (const b of beats) {
    const live = p > b.a - 0.05 && (b.last || p < b.b);
    const gone = b.last ? 0 : smooth(clamp((p - b.b + 0.3) / 0.3));
    const o = live ? (b.timed ? 1 : smooth(clamp((p - b.a) / 0.22))) * (1 - gone) : 0;
    b.e.style.opacity = o;                              // opacity only: screen readers can still read it
    b.e.classList.toggle("live", o > 0.5 && (!b.last || p > b.b - 0.45));
    if (!b.timed) words(b.words, p, b.a, 0.45);
    if (!live) continue;
    const drift = b.last ? 0 : (0.5 - (p - b.a) / (b.b - b.a)) * VH * 0.07 * POWER;
    put(b.e, 0, (b.timed ? drift - VH * 0.035 * POWER : drift) - gone * VH * 0.05 * POWER, 1 + gone * 0.05 * POWER);
    b.e.style.filter = gone > 0.01 && gone < 1 && !calm ? `blur(${(gone * 7).toFixed(1)}px)` : "";
  }
  actions.style.opacity = smooth(clamp((p - end.b + 0.6) / 0.35));
  hintBox.style.opacity = 1 - clamp(p / 0.35);

  // framed pictures travel at three different depths
  const fp = p - littleAt, wide = W >= 600;
  frames.forEach((f, i) => {
    const o = clamp((fp - 0.1 - i * 0.55) / 0.5) * clamp((3.45 - fp) / 0.4);
    fade(f, o);
    if (!o) return;
    const speed = [0.1, 0.16, 0.24][i] * POWER, mid = 1.9 + i * 0.1;
    const cx = (wide ? [0.27, 0.74, 0.5] : [0.27, 0.75, 0.5])[i] * W, top = (wide ? [0.47, 0.5, 0.59] : [0.46, 0.51, 0.71])[i] * VH;
    put(f, cx - f.w / 2 + (fp - mid) * [-0.03, 0.025, 0.012][i] * W * POWER, top + (mid - fp) * speed * VH, 1 + (fp - mid) * 0.025 * POWER, [-3, 2.5, -1][i] + (fp - mid) * [0.8, -0.7, 0.5][i] * POWER);
  });

  // the letter rises, is written, then draws in to become candlelight
  const li = smooth(clamp((p - letterAt) / 0.6)), lo = smooth(clamp((p - letterEnd + 0.45) / 0.5));
  letter.style.opacity = (calm ? li : clamp(li * 12)) * (1 - lo);
  letter.style.transform = `translate(-50%,-50%) perspective(900px) translate3d(0,${(((1 - li) * 0.95 + (letterAt + 2 - p) * 0.018 * li) * VH * POWER).toFixed(1)}px,0) rotateX(${((1 - li) * 10 * POWER).toFixed(2)}deg) scale(${(1 - lo * 0.75 * Math.min(1, POWER)).toFixed(3)})`;
  letterLines.forEach((l) => words(l.words, p, l.a, 0.45));

  const ci = smooth(clamp((p - cakeAt) / 0.55)), co = smooth(clamp((p - cakeEnd + 0.35) / 0.4));
  fade(cake, calm ? ci * (1 - co) : clamp(ci * 12) * clamp((1 - co) * 12));   // slides in solid: a see-through cake shows the tree behind it
  cake.style.transform = `translate(-50%,${(calm ? 0 : (1 - ci + co) * 0.8 * VH).toFixed(1)}px) scale(${(0.9 + ci * 0.1).toFixed(3)})`;
  const wo = smooth(clamp((p - cakeAt - 0.45) / 0.35)) * (1 - co);
  wish.style.opacity = wo;
  wish.classList.toggle("live", wo > 0.5);
  if (!photosAsked && u > 0.9) loadPhotos();
  return u;
}

/* ---------- particles ---------- */
const canvas = $("#particles"), ctx = canvas.getContext("2d");
let DPR = 1, dots = [], burst = [], petalArt = [], glowArt;
function sprite(size, paint) { const c = document.createElement("canvas"); c.width = c.height = size; paint(c.getContext("2d")); return c; }
function setupCanvas() {
  DPR = Math.min(devicePixelRatio || 1, 1.5);
  canvas.width = W * DPR; canvas.height = H * DPR;
  petalArt = [mix(P.rose, P.moon, 0.35), mix(P.rose, P.moon, 0.6), mix(P.lavender, P.moon, 0.45)].map((c) => sprite(48, (g) => {
    const f = g.createLinearGradient(8, 4, 40, 44); f.addColorStop(0, mix(c, "#ffffff", 0.4)); f.addColorStop(1, mix(c, P.rose, 0.45));
    g.fillStyle = f; g.beginPath(); g.moveTo(24, 45); g.bezierCurveTo(2, 32, 6, 8, 20, 5); g.quadraticCurveTo(24, 10, 28, 5); g.bezierCurveTo(42, 8, 46, 32, 24, 45); g.fill();
  }));
  glowArt = sprite(64, (g) => {
    const f = g.createRadialGradient(32, 32, 0, 32, 32, 32), c = rgb(P.gold).join();
    f.addColorStop(0, "#fff6da"); f.addColorStop(0.14, `rgba(${c},.85)`); f.addColorStop(0.4, `rgba(${c},.18)`); f.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = f; g.fillRect(0, 0, 64, 64);
  });
  const r = rng(99), n = clamp(CONFIG.particleDensity, 0, 2) * (W > 768 ? 1.6 : 1);
  dots = [];
  const add = (kind, count) => { for (let i = 0; i < Math.round(count * n); i++) dots.push({ kind, x: r() * W, y: r() * H, z: 0.35 + r() * 0.9, a: r() * 6.28, s: 0.5 + r(), art: petalArt[i % 3] }); };
  if (!calm) { add("petal", 24); add("fly", 16); add("dust", 26); }
}
const LIFE = {
  petal: [[0.8, 0], [1.3, 1], [2.8, 1], [3.2, 0.3], [4, 0.25], [4.4, 0.5], [5.2, 0], [6.3, 0], [6.7, 0.35]],
  fly: [[0, 0.9], [1.2, 0.5], [1.6, 0], [4.95, 0], [5.4, 1]],
  dust: [[1.9, 0], [2.4, 0.7], [3.2, 0.8], [4.2, 1], [5.1, 0]],
};
function particles(u, dt, now, moved) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const life = { petal: keys(u, LIFE.petal), fly: keys(u, LIFE.fly), dust: keys(u, LIFE.dust) }, m = 40;
  for (const d of dots) {
    const o = life[d.kind];
    d.y -= moved * H * (d.kind === "petal" ? 0.85 : 0.4) * d.z * POWER;       // nearer = faster
    d.a += dt * d.s;
    if (d.kind === "petal") { d.y += dt * 26 * d.z; d.x += dt * (Math.sin(d.a * 0.8) * 22 - 12) * d.z; }
    else if (d.kind === "fly") { d.x += Math.cos(d.a * 0.6) * dt * 16; d.y += Math.sin(d.a * 0.9) * dt * 12; }
    else { d.y -= dt * 12 * d.z; d.x += Math.sin(d.a * 0.5) * dt * 7; }
    if (d.y > H + m) d.y -= H + 2 * m; else if (d.y < -m) d.y += H + 2 * m;
    if (d.x > W + m) d.x -= W + 2 * m; else if (d.x < -m) d.x += W + 2 * m;
    if (o < 0.01) continue;
    if (d.kind === "petal") {
      const z = 17 * d.z;
      ctx.save(); ctx.globalAlpha = o * (d.z > 1 ? 0.7 : 0.9); ctx.translate(d.x, d.y); ctx.rotate(d.a * 0.6); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(d.a)));
      ctx.drawImage(d.art, -z / 2, -z / 2, z, z); ctx.restore();
    } else {
      const fly = d.kind === "fly", z = (fly ? 26 : 13) * d.z;
      // fireflies keep to the lower half, near the grass
      ctx.globalAlpha = o * (0.35 + 0.65 * Math.abs(Math.sin(d.a * (fly ? 0.7 : 0.4)))) * (fly ? clamp((d.y / H - 0.38) * 4) : 0.7);
      ctx.drawImage(glowArt, d.x - z / 2, d.y - z / 2, z, z);
    }
  }
  for (const b of burst) {
    b.t += dt; b.vy += b.g * dt; b.vx *= 1 - 0.9 * dt; b.vy *= 1 - 0.6 * dt;
    b.x += (b.vx + Math.sin(now / 500 + b.r) * 14) * dt; b.y += b.vy * dt - moved * H * 0.5;
    ctx.globalAlpha = clamp(b.t * 5) * clamp((b.life - b.t) / 1.2);
    if (b.c) { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r + b.t * 2); ctx.scale(1, Math.cos(b.t * 4 + b.r)); ctx.fillStyle = b.c; ctx.fillRect(-b.z / 2, -b.z / 4, b.z, b.z / 2); ctx.restore(); }
    else ctx.drawImage(glowArt, b.x - b.z, b.y - b.z, b.z * 2, b.z * 2);
  }
  burst = burst.filter((b) => b.t < b.life);
  ctx.globalAlpha = 1;
}
function confetti() {
  if (calm) return;
  const tones = [P.gold, mix(P.rose, P.moon, 0.3), P.lavender, P.moon], n = 44 * clamp(CONFIG.particleDensity, 0, 1.5);
  for (let i = 0; i < n; i++) burst.push({ x: Math.random() * W, y: -20 - Math.random() * H * 0.35, vx: 0, vy: 50, g: 34, r: Math.random() * 6, z: 5 + Math.random() * 5, t: 0, life: 5 + Math.random() * 3, c: tones[i % 4] });
}
function goldRise() {
  if (calm) return;
  const flames = [...cake.querySelectorAll(".flame-wrap")].map((f) => f.getBoundingClientRect());
  for (let i = 0; i < 90; i++) {
    const f = flames[i % flames.length];
    burst.push({ x: f.x + f.width / 2, y: f.y + f.height / 2, vx: (Math.random() - 0.5) * 210, vy: -40 - Math.random() * 190, g: -16, r: Math.random() * 6, z: 4 + Math.random() * 9, t: 0, life: 3 + Math.random() * 3 });
  }
}
function shoot() {
  if (calm || !L.shoot.animate) return;
  const x = W * (0.05 + Math.random() * 0.3), y = H * (0.06 + Math.random() * 0.16), d = Math.min(W * 0.75, 620);
  L.shoot.animate([
    { transform: `translate(${x}px,${y}px) rotate(21deg) scaleX(.2)`, opacity: 0 },
    { opacity: 1, offset: 0.25 },
    { transform: `translate(${x + d}px,${y + d * 0.384}px) rotate(21deg) scaleX(1)`, opacity: 0 },
  ], { duration: 1500, easing: "cubic-bezier(.3,.1,.5,1)" });
}

/* ---------- music ---------- */
const music = (() => {
  const btn = $("#music"), label = btn.querySelector("span"), cfg = CONFIG.music;
  const direct = location.protocol === "file:";       // opened from disk, browsers silence routed audio
  let ac, gain, tag, on = false, started = false, loop, stop;
  const paint = () => {
    btn.setAttribute("aria-pressed", on); endMusic.setAttribute("aria-pressed", on);
    label.textContent = endMusic.textContent = started ? (on ? M.musicOn : M.musicOff) : M.musicTap;
    btn.classList.toggle("quiet", started);
  };
  function level(v, secs) {
    const t = ac.currentTime;
    gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(v, t + secs);
  }
  /* original generated melody: slow chords under a sparse music box */
  function melody() {
    const chords = [[53, 60, 64, 69], [50, 57, 60, 65], [46, 53, 57, 62], [48, 55, 58, 64]], scale = [72, 74, 77, 79, 81, 84], hz = (m) => 440 * 2 ** ((m - 69) / 12), r = rng(5);
    const soft = ac.createBiquadFilter(); soft.type = "lowpass"; soft.frequency.value = 1500; soft.connect(gain);
    const echo = ac.createDelay(1), back = ac.createGain(); echo.delayTime.value = 0.46; back.gain.value = 0.36; echo.connect(back).connect(echo); echo.connect(soft);
    const note = (f, t, len, vol, attack, type) => {
      const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0004, t + len);
      o.connect(g); g.connect(soft); if (type === "sine") g.connect(echo); o.start(t); o.stop(t + len + 0.05);
    };
    let bar = 0, next = ac.currentTime + 0.1;
    (loop = () => {
      while (next < ac.currentTime + 3) {
        chords[bar % 4].forEach((m, i) => note(hz(m), next + i * 0.07, 6.6, 0.085, 1.5, "triangle"));
        for (let i = 0; i < 8; i++) if (i === 0 || r() > 0.48) note(hz(scale[Math.floor(r() * 6)]), next + i * 0.62, 2.6, 0.13, 0.012, "sine");
        next += 4.96; bar++;
      }
    })();
    setInterval(() => ac.state === "running" && loop(), 1000);
  }
  function start() {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    gain = ac.createGain(); gain.gain.value = 0; gain.connect(ac.destination);
    const spare = () => { tag = null; if (!loop && cfg.builtIn) melody(); };
    if (!cfg.src) return spare();
    tag = new Audio(cfg.src); tag.loop = true;
    tag.onerror = spare;                               // missing file: use the built-in melody
    if (direct) tag.volume = cfg.volume; else ac.createMediaElementSource(tag).connect(gain);
  }
  function toggle() {
    if (!started) { start(); started = true; }
    on = !on; clearTimeout(stop);
    if (on) { ac.resume(); if (tag) tag.play().catch(() => {}); level(cfg.volume, 2.5); }
    else { level(0, 1.2); stop = setTimeout(() => { if (tag) tag.pause(); ac.suspend(); }, tag && direct ? 0 : 1300); }
    paint();
  }
  if (cfg.src || cfg.builtIn) btn.onclick = endMusic.onclick = toggle;
  else btn.style.display = endMusic.style.display = "none";
  paint();
  return { hidden(h) { if (!on) return; if (h) { if (tag) tag.pause(); ac.suspend(); } else { ac.resume(); if (tag) tag.play().catch(() => {}); } } };
})();

/* ---------- the clock ---------- */
let pos = -1, lastU = 0, last = 0, nextStar = 0, slow = 0, frame = 0;
const screenful = () => track.offsetHeight / (TOTAL + 1);
const wanted = () => clamp(scrollY / screenful(), 0, TOTAL);
function tick(now) {
  frame = requestAnimationFrame(tick);
  const gap = now - last, dt = Math.min(0.05, gap / 1000);
  // phones that cannot keep up get fewer particles
  if (gap > 26 && gap < 200) slow++; else slow = Math.max(0, slow - 0.5);
  if (slow > 45 && dots.length > 16) { dots = dots.filter((_, i) => i % 2); slow = 0; }
  last = now;
  const to = wanted(), before = pos;
  if (pos < 0 || calm) pos = to; else pos += (to - pos) * (1 - Math.exp(-Math.min(gap, 1000) * 0.0075));
  if (Math.abs(to - pos) < 0.0004) pos = to;
  let u = lastU;
  if (pos !== before) {
    u = draw(pos);
    if (lastU < 4.3 && u >= 4.3 && u < 4.7) confetti();
    if (lastU < 5.15 && u >= 5.15) shoot();
    lastU = u;
  }
  if (now > nextStar && (u < 0.7 || u > 6.3)) { if (nextStar) shoot(); nextStar = now + (nextStar ? 8000 : 3800); }
  if (!calm) particles(u, dt, now, before < 0 ? 0 : pos - before);
}
document.addEventListener("visibilitychange", () => {
  cancelAnimationFrame(frame);
  if (!document.hidden) { last = performance.now(); frame = requestAnimationFrame(tick); }
  music.hidden(document.hidden);
});
let timer;
addEventListener("resize", () => {
  clearTimeout(timer);
  // browser bars change the height only a little; ignore that
  timer = setTimeout(() => { if (world.clientWidth !== W || Math.abs(world.clientHeight - H) > 120) { build(); pos = -1; } }, 180);
});

/* ---------- buttons ---------- */
wishBtn.onclick = () => {
  if (wished) return;
  wished = true;
  goldRise();
  document.body.classList.add("wished");
  wishBtn.classList.add("gone");
  setTimeout(() => { if (wished) { wishText.textContent = M.wishDone; wishText.classList.add("on"); } }, 1500);
};
replayBtn.onclick = () => {
  document.body.classList.remove("go");
  setTimeout(() => {
    wished = false;
    document.body.classList.remove("wished");
    wishBtn.classList.remove("gone");
    wishText.textContent = ""; wishText.classList.remove("on");
    burst = []; lastU = 0; nextStar = 0; pos = -1;
    scrollTo(0, 0);
    setTimeout(() => document.body.classList.add("go"), 350);
  }, calm ? 50 : 1350);
};
// tabbing to a button that is further along brings its scene into view
const jump = (btn, p) => btn.addEventListener("focus", () => { if (Math.abs(wanted() - p) > 1) scrollTo(0, p * screenful()); });
jump(wishBtn, cakeAt + 1.3); jump(replayBtn, TOTAL); jump(endMusic, TOTAL);

/* ---------- begin ---------- */
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
scrollTo(0, 0);
build();
frame = requestAnimationFrame(tick);
const ready = document.fonts ? document.fonts.load("20px Tiro") : Promise.resolve();
Promise.race([ready, new Promise((r) => setTimeout(r, 1800))]).catch(() => {}).then(() => setTimeout(() => document.body.classList.add("go"), 250));
})();
