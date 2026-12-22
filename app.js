/* Matematică cl. a VI-a – setările aplicației de lecții.
   Paginile (lecții, teorie, exerciții, glosar, progres) vin din nucleul comun shared/lectii.v1.js. */
Lectii.start({
  // jurnalul de răspunsuri (shared/statistici.v1.js); cheia ține semnele și soluția: „(−2)³” nu e „2³”, „A ∪ B” nu e „A ∩ B”
  statistici: { app: 'matematica', eticheta: 'Matematică', text: s => MATH.plain(s), cheie: q => q.q + ' | ' + Exercitii.solutie(q) },
  resetare: ['mat6-xp', 'stat:matematica'], // „Resetează progresul” șterge și punctele, și statisticile
  cheie: 'mat6-v1', // progresul salvat al elevilor rămâne același
  titlu: 'Matematică – clasa a VI-a',
  // notația matematică e în math.js
  rich: str => MATH.rich(str),
  plain: str => MATH.plain(str),
  // fiecare exemplu pe rândul lui: un separator ca „·” s-ar citi drept înmulțire
  exList: (t, label, { h, rich }) => (t.examples || []).flatMap((e, i) => [i ? h('br') : label, rich(e)]),
  acelasiRaspuns: (val, a, q) => MATH.sameAnswer(val, a, q.exact),
  butoaneAcasa: ({ h }) => [h('a', { class: 'btn', href: '#/practice' }, '🧮 Antrenament'), h('a', { class: 'btn ghost', href: '#/review' }, '🎯 Recapitulare mixtă')],
  rute: {
    // ---------- antrenament cu numere noi ----------
    practice(id, { h, render, runQuiz }) {
      const list = window.GEN || [];
      const g = list.find(x => x.id === id);
      if (!g) {
        const groups = [...new Set(list.map(x => x.group))];
        return render(h('h1', {}, 'Antrenament'),
          h('p', { class: 'muted' }, 'Exerciții cu numere noi de fiecare dată. Nu intră în greșelile reținute.'),
          groups.map(name => h('section', {}, h('h2', {}, name), h('div', { class: 'grid' }, list.filter(x => x.group === name).map(x =>
            h('a', { class: 'card', href: '#/practice/' + x.id }, h('div', { style: 'font-size:28px' }, x.icon), h('h3', { style: 'margin:.2em 0' }, x.title), h('div', { class: 'muted' }, x.blurb)))))));
      }
      const body = h('div');
      const start = () => { body.replaceChildren(); runQuiz(body, Array.from({ length: 10 }, (_, i) => Object.assign(g.make(), { key: 'gen:' + g.id + ':' + i, gen: true, sec: 'Antrenament: ' + g.title })), null); };
      render(h('div', { class: 'crumbs' }, h('a', { href: '#/practice' }, 'Antrenament'), ' › ' + g.title),
        h('h1', {}, `${g.icon} ${g.title}`), h('p', { class: 'muted' }, g.blurb),
        h('div', { class: 'row' }, h('button', { class: 'btn', onclick: start }, '🎲 Alte 10 exerciții')), body);
      start();
    },
  },
  texte: {
    grupe: 'Capitole', unit: 'Capitolul', abr: 'C', peGrupe: 'Pe capitole',
    unitGata: '🎉 Ai acoperit toate noțiunile din acest capitol!',
    printUnit: '🖨 Fișe printabile pentru tot capitolul', fiseDin: 'Toate fișele din capitol',
    temeIntro: 'Alege o temă și recapitulezi, într-un singur loc, lecțiile care o tratează din toate capitolele: teorie, flashcarduri și exerciții.',
    faraTeorieLista: '📝 doar aplicații', faraTeorieScurt: '📝 doar aplicații',
    faraTeorie: { titlu: '📝 Lecție de aplicații', text: 'Această lecție nu are încă teorie sau exerciții în aplicație.', indemn: 'Lucrează exercițiile din manual.' },
    fisaFaraTeorie: 'Lecție de aplicații.',
    teorieGoala: 'Această lecție nu introduce noțiuni noi. Exersează din fila „Exersează”.',
    important: '★ De reținut · ',
    indiciu: 'Cum scrii: fracție 3/4 · număr zecimal 0,5 · număr negativ -7',
    subsolFisa: 'Matematică cl. a VI-a · după manualul Grup Editorial (OM 5268/2023)',
  },
});
