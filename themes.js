/* Teme de recapitulare: fiecare temă strânge lecțiile care o tratează, din toate capitolele. */
(function () {
  const L = (u, ...ks) => ks.map(k => `u${u}-l${k}`);
  window.THEMES = [
    { id: 'multimi', icon: '🫧', title: 'Mulțimi', blurb: 'Elemente, relații între mulțimi, reuniune, intersecție, diferență, mulțimile ℕ, ℤ și ℚ.',
      lessons: [...L(1, 1, 2, 3, 4), ...L(3, 1), ...L(4, 1)] },
    { id: 'divizibilitate', icon: '➗', title: 'Divizibilitate', blurb: 'Criterii de divizibilitate, numere prime, descompunere în factori, c.m.m.d.c. și c.m.m.m.c.',
      lessons: L(1, 5, 6, 7, 8, 9) },
    { id: 'rapoarte', icon: '⚖️', title: 'Rapoarte, proporții, procente', blurb: 'Proporții, mărimi direct și invers proporționale, regula de trei simplă, procente.',
      lessons: L(2, 1, 2, 3, 4, 5, 6) },
    { id: 'date', icon: '📊', title: 'Grafice și probabilități', blurb: 'Reprezentarea datelor, frecvențe și probabilități.',
      lessons: L(2, 7, 8) },
    { id: 'ordonare', icon: '📍', title: 'Axa numerelor, modul, comparare', blurb: 'Reprezentare pe axă, opus, modul, ordonarea numerelor întregi și raționale.',
      lessons: [...L(3, 1, 2), ...L(4, 1, 2, 3)] },
    { id: 'calcul', icon: '🧮', title: 'Operații și ordinea lor', blurb: 'Adunare, scădere, înmulțire, împărțire și paranteze în ℤ și ℚ.',
      lessons: [...L(3, 3, 4, 5, 7, 8), ...L(4, 4, 5, 7)] },
    { id: 'puteri', icon: '🚀', title: 'Puteri', blurb: 'Puterile numerelor întregi și raționale și regulile de calcul.',
      lessons: [...L(3, 6), ...L(4, 6)] },
    { id: 'ecuatii', icon: '🔍', title: 'Ecuații, inecuații, probleme', blurb: 'Ecuații în ℤ și ℚ, inecuații și probleme rezolvate cu ele.',
      lessons: [...L(3, 9, 10, 11), ...L(4, 8, 9)] },
    { id: 'unghiuri', icon: '📐', title: 'Unghiuri', blurb: 'Unghiuri suplementare, complementare, opuse la vârf, adiacente și la centru.',
      lessons: [...L(5, 1, 2, 3, 4, 13), ...L(6, 2)] },
    { id: 'drepte', icon: '🛤️', title: 'Drepte paralele și perpendiculare', blurb: 'Axioma paralelelor, secante, perpendiculare, mediatoare și simetrie.',
      lessons: L(5, 5, 6, 7, 8, 9, 10, 11) },
    { id: 'cerc', icon: '⭕', title: 'Cercul', blurb: 'Elementele cercului, unghiul la centru, poziții relative.',
      lessons: L(5, 12, 13, 14) },
    { id: 'triunghi', icon: '🔺', title: 'Triunghiul și liniile importante', blurb: 'Clasificare, suma unghiurilor, construcții, bisectoare, mediatoare, înălțimi, mediane.',
      lessons: L(6, 1, 2, 3, 4, 5, 6, 7) },
    { id: 'congruenta', icon: '👯', title: 'Triunghiuri congruente', blurb: 'Criterii de congruență, metoda triunghiurilor congruente și aplicații.',
      lessons: L(6, 8, 9, 10, 11, 12) },
    { id: 'speciale', icon: '⭐', title: 'Triunghiuri speciale', blurb: 'Triunghiul isoscel, echilateral, dreptunghic și teorema lui Pitagora.',
      lessons: L(6, 13, 14, 15) }
  ];
})();
