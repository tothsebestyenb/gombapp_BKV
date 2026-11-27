const fs = require('node:fs');
const path = require('node:path');

const pages = [
  ['projektterv', 'H1', 'Projektterv', 'PROJEKTTERV'],
  ['vizio', 'H2', 'Vízió (Vision) dokumentum', 'VÍZIÓ DOKUMENTUM'],
  ['szoftver-kovetelmeny', 'H3', 'Szoftverkövetelmény-specifikáció', 'SZOFTVERKÖVETELMÉNY-SPECIFIKÁCIÓ'],
  ['felhasznaloi-dokumentacio', 'H3', 'Felhasználói dokumentáció', 'FELHASZNÁLÓI DOKUMENTÁCIÓ'],
  ['analizis-modell', 'H4', 'Analízis modell', 'ANALÍZIS MODELL'],
  ['rendszertervezes', 'H4', 'Rendszertervezés', 'RENDSZERTERVEZÉS']
];
const members = [
  ['Biliczki Bence', 'EY25VM', 'bence.biliczki@student.uni-miskolc.hu'],
  ['Jancsurák Napsugár', 'DBANML', 'napsugar.jancsurak@student.uni-miskolc.hu'],
  ['Boda Noémi', 'HLNWIU', 'noemi.boda@student.uni-miskolc.hu'],
  ['Gaál Botond', 'COP0ZM', 'botond.gaal@student.uni-miskolc.hu'],
  ['Tóth Sebestyén Bence', 'EEBYCX', 'sebestyen.bence.toth@student.uni-miskolc.hu']
];

for (const [slug, milestone, title, heading] of pages) {
  const file = path.join(__dirname, '..', 'feladat_weblapok', `${slug}.html`);
  const html = fs.readFileSync(file, 'utf8');
  const cover = `<header class="document-header document-cover">
  <div class="document-cover__metadata">
    <p><span>Csoport neve:</span> Boldog Kicsi Vendégmunkások (BKV)</p>
    <p><span>Feladat sorszáma:</span> ${milestone}</p>
    <p><span>Feladat címe:</span> ${title}</p>
  </div>
  <h1 class="document-cover__title">${heading}</h1>
  <div class="document-cover__supervisor">
    <p>Gyakorlatvezető:</p>
    <p class="document-cover__supervisor-name">Sátán Ádám</p>
  </div>
  <p class="document-cover__members-label">Csoport tagok:</p>
  <div class="table-scroll document-cover__members" tabindex="0" role="region" aria-label="Csoporttagok">
    <table>
      <caption class="visually-hidden">A BKV csoport tagjai és elérhetőségeik</caption>
      <thead class="visually-hidden"><tr><th scope="col">Név</th><th scope="col">Neptun-kód</th><th scope="col">E-mail-cím</th></tr></thead>
      <tbody>
${members.map(([name, neptun, email]) => `        <tr><th scope="row">${name}</th><td>${neptun}</td><td><a href="mailto:${email}">${email}</a></td></tr>`).join('\n')}
      </tbody>
    </table>
  </div>
</header>`;
  if (!/<header class="document-header\b/.test(html)) throw new Error(`Missing header: ${slug}`);
  const updated = html.replace(/<header class="document-header\b[^"]*">[\s\S]*?<\/header>/, cover);
  fs.writeFileSync(file, updated);
  console.log(`${slug}: ${milestone}, címlap elkészült`);
}
