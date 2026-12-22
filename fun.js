/* Setările părții jucăușe pentru matematică; codul e în shared/fun.v1.js */
Fun.start({
  cheie: 'mat6-scene',
  robot: true, // mascota e robotul asistentului: schimbarea decorului nu pune animalul în locul lui
  sectiuni: ['practice'],
  sfaturi: [
    'Inventează un exemplu cu numerele tale.',
    'Rezolvă întâi pe caiet, pas cu pas. Apoi scrie răspunsul!',
    'Verifică rezultatul: pune-l înapoi în problemă.',
    'La geometrie, desenează figura înainte să rezolvi.',
  ],
  // nori pufoși care trec de la stânga la dreapta (în locul păsărilor și frunzelor)
  nori(s, el) {
    if (!s.air.length) return [];
    return [[8, 1.15, 95, 0], [24, .8, 140, 40], [40, 1.4, 115, 75], [58, .95, 160, 20], [74, .7, 125, 100]].map(([top, size, dur, delay], i) => {
      const n = el('cloud');
      n.style.cssText = `top:${top}%;--s:${size};animation-duration:${dur}s;animation-delay:${-delay}s;opacity:${i % 2 ? .8 : .95}`;
      return n;
    });
  },
});

// XP, niveluri, insigne și zile la rând (shared/recompense.v1.js); plăcuța stă în antet, lângă butonul de temă
Recompense.start({
  cheie: 'mat6-xp',
  loc: p => document.getElementById('theme').before(p),
  josPeTelefon: true,
  insigne: [{ id: 'antrenat', ic: '🧮', nume: 'Antrenat', desc: '25 de exerciții generate rezolvate corect', numara: ev => ev.tip === 'raspuns' && ev.ok && ev.q && ev.q.gen, prag: 25 }],
});
