/* Figuri SVG generice pentru geometrie (desenate de aplicație, nu preluate din manual). */
(function () {
  'use strict';
  const R = Math.PI / 180;
  const f = n => Math.round(n * 10) / 10;
  // punct la distanța r de (x, y), pe direcția de a grade (0 = dreapta, 90 = sus)
  const at = (x, y, a, r) => [x + r * Math.cos(a * R), y - r * Math.sin(a * R)];
  const line = (a, b, c = 'l') => `<path class="${c}" d="M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}"/>`;
  const poly = (pts, c = 'l') => `<path class="${c}" d="M${pts.map(p => p.map(f).join(' ')).join('L')}Z"/>`;
  const dot = p => `<circle class="p" cx="${f(p[0])}" cy="${f(p[1])}" r="3.2"/>`;
  const txt = (p, s, c = '') => `<text class="${c}" x="${f(p[0])}" y="${f(p[1])}" text-anchor="middle" dominant-baseline="middle">${s}</text>`;
  const circle = (c, r, cls = 'l') => `<circle class="${cls}" cx="${c[0]}" cy="${c[1]}" r="${r}"/>`;
  // arc de unghi cu vârful în v, de la direcția a la b (sens trigonometric)
  const arc = (v, a, b, r, c = 'h') => { const p = at(v[0], v[1], a, r), q = at(v[0], v[1], b, r); return `<path class="${c}" d="M${f(p[0])} ${f(p[1])}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 0 ${f(q[0])} ${f(q[1])}"/>`; };
  const right = (v, a, s = 12) => { const p = at(v[0], v[1], a, s), q = at(p[0], p[1], a + 90, s), r = at(v[0], v[1], a + 90, s); return `<path class="h" d="M${p.map(f)}L${q.map(f)}L${r.map(f)}"/>`; };
  const mid = (a, b, k = 0.5) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  // n liniuțe pe segment: marchează segmente congruente
  const ticks = (a, b, n = 1) => {
    const d = Math.atan2(b[1] - a[1], b[0] - a[0]), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let out = '';
    for (let i = 0; i < n; i++) {
      const m = mid(a, b, 0.5 + (i - (n - 1) / 2) * 6 / len);
      out += line([m[0] - 6 * Math.sin(d), m[1] + 6 * Math.cos(d)], [m[0] + 6 * Math.sin(d), m[1] - 6 * Math.cos(d)], 'h');
    }
    return out;
  };
  // piciorul perpendicularei din p pe dreapta ab
  const foot = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1]; return mid(a, b, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)); };
  const dir = (a, b) => Math.atan2(a[1] - b[1], b[0] - a[0]) / R;
  const rays = (v, list, r = 120) => list.map(([a, name]) => line(v, at(v[0], v[1], a, r)) + (name ? txt(at(v[0], v[1], a, r + 13), name) : '')).join('');
  const label = (v, a, r, s) => txt(at(v[0], v[1], a, r), s, 'hl');

  // triunghiul de bază pentru liniile importante
  const A = [130, 20], B = [30, 185], C = [290, 185];
  const base = () => poly([A, B, C]) + txt([A[0], A[1] - 10], 'A') + txt([B[0] - 12, B[1] + 4], 'B') + txt([C[0] + 12, C[1] + 4], 'C');
  const opposite = [[A, B, C], [B, C, A], [C, A, B]];

  const F = {
    'axa-numere': () => [line([10, 60], [330, 60]), `<path class="p" d="M330 55L342 60L330 65Z"/>`,
      [-4, -3, -2, -1, 0, 1, 2, 3, 4].map(n => line([170 + n * 34, 54], [170 + n * 34, 66]) + txt([170 + n * 34, 82], String(n).replace('-', '−'), n === 0 ? 'hl' : '')).join(''),
      txt([170, 40], 'O', 'hl')].join(''),
    venn: () => [circle([130, 105], 80), circle([210, 105], 80, 'h'), txt([70, 25], 'A'), txt([275, 25], 'B', 'hl'), txt([95, 105], 'A \\ B'), txt([170, 105], 'A ∩ B'), txt([247, 105], 'B \\ A')].join(''),
    'unghiuri-suplementare': () => { const O = [170, 150]; return line([20, 150], [320, 150]) + rays(O, [[60, '']]) + arc(O, 0, 60, 30) + arc(O, 60, 180, 42) + label(O, 30, 52, '60°') + label(O, 120, 62, '120°') + dot(O) + txt([170, 170], '60° + 120° = 180°'); },
    'unghiuri-complementare': () => { const O = [90, 160]; return rays(O, [[0], [90], [35]], 140) + right(O, 0) + arc(O, 0, 35, 55) + arc(O, 35, 90, 45) + label(O, 17, 78, '35°') + label(O, 62, 68, '55°') + dot(O) + txt([170, 182], '35° + 55° = 90°'); },
    'unghiuri-opuse-varf': () => { const O = [170, 100]; return rays(O, [[25], [205], [145], [325]], 140) + arc(O, 25, 145, 28) + arc(O, 205, 325, 28) + arc(O, 145, 205, 40, 'l') + arc(O, 325, 385, 40, 'l') + label(O, 90, 44, '1') + label(O, 270, 44, '2') + label(O, 175, 56, '3') + label(O, 355, 56, '4') + dot(O); },
    'unghiuri-adiacente': () => { const O = [60, 160]; return rays(O, [[0, 'A'], [30, 'B'], [70, 'C']], 190) + arc(O, 0, 30, 70) + arc(O, 30, 70, 52, 'l') + dot(O) + txt([44, 166], 'O'); },
    'unghiuri-in-jurul-punctului': () => { const O = [170, 105]; return rays(O, [[10], [100], [200], [300]], 90) + [[10, 100, '90°'], [100, 200, '100°'], [200, 300, '100°'], [300, 370, '70°']].map(([a, b, s], i) => arc(O, a, b, 24 + i % 2 * 6) + label(O, (a + b) / 2, 52, s)).join('') + dot(O); },
    'drepte-paralele-secanta': () => { const P = [205, 60], Q = [135, 150], a = dir(Q, P); return line([20, 60], [320, 60]) + line([20, 150], [320, 150]) + line(at(Q[0], Q[1], a + 180, 50), at(P[0], P[1], a, 50)) + txt([325, 48], 'a') + txt([325, 138], 'b') + txt([262, 12], 'c') + [[P, [1, 2, 3, 4]], [Q, [5, 6, 7, 8]]].map(([v, ns]) => [[a / 2, ns[0]], [(a + 180) / 2, ns[1]], [a / 2 + 180, ns[2]], [(a + 180) / 2 + 180, ns[3]]].map(([d, n]) => label(v, d, 24, n)).join('') + dot(v)).join(''); },
    'drepte-perpendiculare': () => line([30, 150], [310, 150]) + line([170, 20], [170, 185]) + right([170, 150], 0, 14) + dot([170, 150]) + dot([170, 50]) + txt([188, 48], 'P') + txt([186, 168], 'M') + txt([320, 150], 'd'),
    mediatoare: () => { const a = [50, 150], b = [290, 150], m = [170, 150], p = [170, 50]; return line(a, b) + line([170, 15], [170, 190], 'h') + line(p, a, 'd') + line(p, b, 'd') + ticks(a, m) + ticks(m, b) + ticks(p, a, 2) + ticks(p, b, 2) + right(m, 0) + [a, b, m, p].map(dot).join('') + txt([38, 150], 'A') + txt([302, 150], 'B') + txt([158, 166], 'M') + txt([186, 48], 'P'); },
    'simetrie-axa': () => { const l = [[130, 35], [55, 150], [140, 165]], r = l.map(p => [340 - p[0], p[1]]); return line([170, 10], [170, 190], 'h') + poly(l) + poly(r) + l.map((p, i) => line(p, r[i], 'd')).join('') + l.concat(r).map(dot).join('') + txt([182, 18], 'd', 'hl'); },
    'cerc-elemente': () => { const O = [170, 105], r = 85, p = a => at(170, 105, a, r), A1 = p(180), B1 = p(0), C1 = p(125), D1 = p(55), M = p(290); return circle(O, r) + line(A1, B1) + line(O, M, 'h') + line(C1, D1) + [O, A1, B1, C1, D1, M].map(dot).join('') + txt([170, 90], 'O') + txt([72, 105], 'A') + txt([268, 105], 'B') + txt(p(125).map((v, i) => v - [12, 6][i]), 'C') + txt(p(55).map((v, i) => v - [-12, 6][i]), 'D') + txt(at(170, 105, 290, r + 14), 'M') + label(mid(O, M), 20, 26, 'rază') + txt([120, 118], 'diametru') + txt([170, 52], 'coardă'); },
    'unghi-la-centru': () => { const O = [170, 105]; return circle(O, 85) + rays(O, [[20], [100]], 85) + arc(O, 20, 100, 26) + `<path class="h" d="M${at(170, 105, 20, 85).map(f)}A85 85 0 0 0 ${at(170, 105, 100, 85).map(f)}"/>` + dot(O) + txt([160, 118], 'O') + txt(at(170, 105, 20, 99), 'A') + txt(at(170, 105, 100, 97), 'B') + label(O, 60, 44, '80°') + label(O, 60, 101, '80°'); },
    'dreapta-cerc': () => [[62, 20, 'secantă'], [175, 45, 'tangentă'], [288, 66, 'exterioară']].map(([x, d, s]) => { const O = [x, 95]; return circle(O, 45) + dot(O) + line([x - 52, 95 + d], [x + 52, 95 + d], 'h') + line(O, [x, 95 + d], 'd') + txt([x, 190], s); }).join(''),
    'doua-cercuri': () => [[circle([40, 80], 32) + circle([116, 80], 24), 78, 'exterioare'], [circle([215, 80], 32) + circle([271, 80], 24), 240, 'tangente exterior'], [circle([75, 220], 40) + circle([105, 220], 40, 'h'), 90, 'secante', 285], [circle([250, 220], 45) + circle([270, 220], 25, 'h'), 250, 'tangente interior', 285]].map(([s, x, name, y]) => s + txt([x, y || 135], name)).join(''),
    'triunghi-clasificare': () => poly([[60, 40], [15, 140], [105, 140]]) + poly([[135, 40], [135, 140], [215, 140]]) + right([135, 140], 0) + poly([[240, 85], [270, 140], [340, 140]]) + arc([270, 140], 0, 118.6, 18) + txt([60, 165], 'ascuțitunghic') + txt([175, 165], 'dreptunghic') + txt([290, 165], 'obtuzunghic'),
    'suma-unghiuri': () => base() + arc(B, 0, dir(B, A), 28) + arc(C, dir(C, A), 180, 28) + arc(A, dir(A, B), dir(A, C), 24) + txt([170, 215], '∢A + ∢B + ∢C = 180°'),
    'unghi-exterior': () => { const a = [110, 25], b = [40, 160], c = [230, 160]; return poly([a, b, c]) + line(c, [320, 160], 'd') + arc(c, 0, dir(c, a), 26) + arc(a, dir(a, b), dir(a, c), 22, 'l') + arc(b, 0, dir(b, a), 24, 'l') + txt([110, 13], 'A') + txt([28, 162], 'B') + txt([230, 178], 'C') + label(c, dir(c, a) / 2, 44, 'ext') + txt([170, 195], '∢ext = ∢A + ∢B'); },
    bisectoare: () => { const len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), a = len(B, C), b = len(C, A), c = len(A, B), I = [(a * A[0] + b * B[0] + c * C[0]) / (a + b + c), (a * A[1] + b * B[1] + c * C[1]) / (a + b + c)]; const r = len(I, foot(I, B, C)); return base() + opposite.map(([v, p, q]) => { const k = len(v, p) / (len(v, p) + len(v, q)); return line(v, mid(p, q, k), 'h'); }).join('') + circle(I.map(f), f(r), 'd') + dot(I) + txt([I[0] + 14, I[1] - 8], 'I'); },
    'mediatoare-triunghi': () => { const d = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1])), sq = p => p[0] * p[0] + p[1] * p[1]; const O = [(sq(A) * (B[1] - C[1]) + sq(B) * (C[1] - A[1]) + sq(C) * (A[1] - B[1])) / d, (sq(A) * (C[0] - B[0]) + sq(B) * (A[0] - C[0]) + sq(C) * (B[0] - A[0])) / d]; const r = Math.hypot(A[0] - O[0], A[1] - O[1]); return base() + opposite.map(([, p, q]) => { const m = mid(p, q); return line(mid(m, O, -0.35), mid(m, O, 1.35), 'h') + ticks(p, m) + ticks(m, q); }).join('') + circle(O.map(f), f(r), 'd') + dot(O) + txt([O[0] + 14, O[1] - 8], 'O'); },
    inaltimi: () => base() + opposite.map(([v, p, q]) => { const h = foot(v, p, q); return line(v, h, 'h') + right(h, dir(h, v) - 90, 9); }).join('') + dot([A[0], C[1] - (C[0] - A[0]) * (A[0] - B[0]) / (B[1] - A[1])]) + txt([A[0] + 15, C[1] - (C[0] - A[0]) * (A[0] - B[0]) / (B[1] - A[1]) - 6], 'H'),
    mediane: () => { const G = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3]; return base() + opposite.map(([v, p, q], i) => line(v, mid(p, q), 'h') + ticks(p, mid(p, q), i + 1) + ticks(mid(p, q), q, i + 1)).join('') + dot(G) + txt([G[0] + 15, G[1] - 6], 'G'); },
    congruenta: () => [0, 170].map((dx, i) => { const p = [[60 + dx, 35], [15 + dx, 150], [150 + dx, 150]], n = i ? ['D', 'E', 'F'] : ['A', 'B', 'C']; return poly(p) + ticks(p[0], p[1], 1) + ticks(p[1], p[2], 2) + ticks(p[2], p[0], 3) + txt([p[0][0], p[0][1] - 12], n[0]) + txt([p[1][0], p[1][1] + 15], n[1]) + txt([p[2][0], p[2][1] + 15], n[2]); }).join(''),
    isoscel: () => { const a = [170, 25], b = [90, 165], c = [250, 165]; return poly([a, b, c]) + ticks(a, b) + ticks(a, c) + arc(b, 0, dir(b, a), 26) + arc(c, dir(c, a), 180, 26) + line(a, [170, 165], 'd') + right([170, 165], 0, 10) + txt([170, 13], 'A') + txt([78, 170], 'B') + txt([262, 170], 'C') + txt([170, 181], 'D'); },
    echilateral: () => { const a = [170, 20], b = [85, 167], c = [255, 167]; return poly([a, b, c]) + ticks(a, b) + ticks(a, c) + ticks(b, c) + arc(b, 0, 60, 24) + arc(c, 120, 180, 24) + arc(a, 240, 300, 24) + label(b, 30, 44, '60°') + label(c, 150, 44, '60°') + label(a, 270, 46, '60°'); },
    'dreptunghic-pitagora': () => { const a = [90, 40], b = [90, 160], c = [250, 160]; return poly([a, b, c]) + right(b, 0) + txt([90, 27], 'B') + txt([78, 170], 'A') + txt([263, 170], 'C') + label([90, 100], 180, 36, 'catetă') + label([170, 160], 270, 18, 'catetă') + label([170, 100], 38, 46, 'ipotenuză') + txt([170, 205], 'BC² = AB² + AC²'); }
  };

  const NAMES = Object.keys(F);
  const heights = { 'axa-numere': 100, 'doua-cercuri': 300, 'suma-unghiuri': 230, 'mediatoare-triunghi': 280, 'dreptunghic-pitagora': 220 };
  const svg = name => F[name] && `<svg viewBox="0 0 350 ${heights[name] || 200}" xmlns="http://www.w3.org/2000/svg">${F[name]()}</svg>`;
  function FIG(name) {
    const src = svg(name);
    if (!src) return null;
    const box = document.createElement('div');
    box.innerHTML = src; // sursa e codul de mai sus, nu date externe
    const el = box.firstChild;
    el.setAttribute('class', 'fig'); el.setAttribute('width', '350'); el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Figură ilustrativă');
    return el;
  }
  FIG.names = NAMES; FIG.svg = svg;
  if (typeof module !== 'undefined' && module.exports) module.exports = FIG;
  else window.FIG = FIG;
})();
