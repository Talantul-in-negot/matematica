# Matematică – clasa a VI-a

Aplicație statică (HTML/JS, fără build) pentru manualul „Matematică. Manual pentru clasa a VI-a”
(Grup Editorial; Dorin Linț, Maranda Linț, Sorin Doru Noaghi; aprobat prin OM 5268/2023):
6 capitole, 66 de lecții, 330 de noțiuni cu exemple rezolvate, 607 întrebări, 398 de flashcarduri,
15 antrenamente cu numere noi, 14 teme de recapitulare, glosar, progres și fișe printabile.

## Rulare
`python -m http.server 8766` în acest folder, apoi http://localhost:8766

## Fișiere
- `content/uN.json` – conținutul, un fișier pe capitol; regulile și notația sunt în `content/SPEC.md`
- `data.js` – generat din `content/` cu `python -X utf8 build_data.py --strict` (nu se editează manual)
- `app.js` – setările lecțiilor și pagina Antrenament; `math.js` – fracții, puteri și compararea răspunsurilor
- `gen.js` – antrenamentul; `figures.js` – figurile de geometrie; `themes.js` – temele
- `fun.js`, `fun.css` – setările decorurilor și ale recompenselor
- `helper.js`, `helper.css` – ce răspunde robotul: caută în lecții și te duce la noțiune

Paginile, exercițiile, statisticile, decorul și fereastra robotului vin din repo-ul comun
[`shared`](https://github.com/Talantul-in-negot/shared), încărcat de pe https://talantul-in-negot.github.io/shared/.
De aceea aplicația are nevoie de internet și local, iar o modificare acolo se vede în toate aplicațiile.

## Verificare
- `python -X utf8 build_data.py --strict` verifică structura și recalculează răspunsurile care au câmpul `check`
- `node --test tests/*.test.js` – notația, redarea întregului conținut și antrenamentul
- în browser, pe pagina aplicației: `await import('/tests/e2e.browser.js')`, apoi `window.__e2e`
  (deschide toate paginile și rezolvă toate seturile; datele salvate nu sunt atinse, reîncarcă pagina după test)
- `tests/intrebari.browser.js` (rezultat în `window.__intrebari`) – întrebări obișnuite puse robotului și noțiunea care trebuie să apară prima
- `tests/acces.browser.js` (rezultat în `window.__acces`) – contrastul textului și numele controalelor, pe toate paginile, decorurile și temele

Conținutul urmează structura manualului și este reformulat. PDF-ul manualului nu face parte din proiect.
Aplicație de studiu neoficială.
