const fs = require('node:fs');
const path = require('node:path');
const out = path.join(__dirname, '..', 'feladat_weblapok', 'assets');
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function write(name, title, nodes, edges, columns = 3) {
 const width = 1120, boxWidth = columns === 1 ? 850 : 320;
 const gapX = columns === 1 ? 0 : 40, rowGap = columns === 1 ? 58 : 100;
 const boxHeight = 130, startY = 100;
 const rows = Math.ceil(nodes.length / columns), height = startY + rows * (boxHeight + rowGap) + 30;
 const positions = nodes.map((node,i) => ({x:columns === 1 ? 135 : 40 + (i%columns)*(boxWidth+gapX),y:startY+Math.floor(i/columns)*(boxHeight+rowGap),w:boxWidth,h:boxHeight}));
 let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc"><title id="title">${esc(title)}</title><desc id="desc">${esc(nodes.map(n=>n.join(': ')).join('; '))}</desc><defs><marker id="arrow" markerWidth="9" markerHeight="9" refX="8" refY="4" orient="auto"><path d="M0 0L8 4L0 8" fill="none" stroke="#42694f" stroke-width="1.5"/></marker></defs><rect width="100%" height="100%" rx="12" fill="#f7faf6"/><text x="40" y="48" font-family="Arial, sans-serif" font-size="25" font-weight="700" fill="#153f2b">${esc(title)}</text>`;
 // Route arrows between row boundaries or along the gaps between columns.
 for(const [from,to,label=''] of edges) {
  const a=positions[from],b=positions[to];
  let ax,ay,bx,by,d;
  if (a.y===b.y) {
   ax=a.x+(b.x>a.x?a.w:0); ay=a.y+a.h/2; bx=b.x+(b.x>a.x?0:b.w); by=b.y+b.h/2;
   d=`M${ax},${ay} L${bx},${by}`;
  } else {
   ax=a.x+a.w/2; ay=a.y+(b.y>a.y?a.h:0); bx=b.x+b.w/2; by=b.y+(b.y>a.y?0:b.h);
   const mid=(ay+by)/2; d=`M${ax},${ay} V${mid} H${bx} V${by}`;
  }
  svg+=`<path d="${d}" fill="none" stroke="#42694f" stroke-width="2" marker-end="url(#arrow)"/>`;
  if(label) {
   const x=(ax+bx)/2,y=(ay+by)/2-10;
   svg+=`<rect x="${x-label.length*4.6-7}" y="${y-17}" width="${label.length*9.2+14}" height="26" fill="#f7faf6"/><text x="${x}" y="${y+2}" text-anchor="middle" font-family="Arial, sans-serif" font-size="17" fill="#203027">${esc(label)}</text>`;
  }
 }
 nodes.forEach((node,i)=>{
  const b=positions[i];
  svg+=`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="8" fill="#fff" stroke="#7d9d7b" stroke-width="2"/><path d="M${b.x},${b.y+43} H${b.x+b.w}" stroke="#c9d7cb"/><text x="${b.x+16}" y="${b.y+29}" font-family="Arial, sans-serif" font-size="19" font-weight="700" fill="#153f2b">${esc(node[0])}</text>`;
  node.slice(1).forEach((line,j)=>{svg+=`<text x="${b.x+16}" y="${b.y+70+j*23}" font-family="Arial, sans-serif" font-size="17" fill="#203027">${esc(line)}</text>`;});
 });
 svg+='</svg>';
 fs.writeFileSync(path.join(out,`terv-${name}.svg`),svg);
 console.log(`terv-${name}.svg`);
}

write('attekintes','Az Android-alkalmazás fő komponensei',[
 ['Felület / ViewModel','S1–S9 képernyők','Előnézet és jóváhagyás'],['AppController','Navigáció és vezérlés','Kedvencjelölés'],['Kép-előkészítés','ImageProvider','ImageProcessor → PreparedImage'],
 ['IdentificationManager','identifyPhoto()','Kiértékelés és mentés'],['Helyi tárolás','StorageRepository / PhotoStore','Fotók, fajok, előzmények'],['FavouriteManager','addFavourite / removeFavourite','getFavourites()'],
 ['KindwiseHandler','Azonosítás','Külön fajadat-lekérdezés'],['MushroomMapper','Elérhető adatblokkok','Mushroom → gyorsítótár'],['INaturalistHandler','searchTaxa(query, page)','getTaxonDetails()']
],[[0,1],[1,2],[1,3],[1,4],[1,5],[3,6],[6,7],[8,7],[5,4]]);
write('vezerles','A vezérlés feladatainak elválasztása',[
 ['S2–S4 / ViewModel','Kamera vagy galéria','Küldés / mentés / elvetés'],['ImageProvider','Kép biztosítása','Megszakítás kezelése'],['ImageProcessor','Előkészített JPEG','PreparedImage a cacheDir-ben'],
 ['IdentificationManager','Jóváhagyott fotó','Egy aktív azonosítás'],['StorageRepository','savePhoto','saveIdentification'],['KindwiseHandler','POST /identification','IdentificationResponse'],
 ['S6 / AppController','IdentificationResult','Legfeljebb öt jelölt'],['S7 / fajadatlap','Helyi fajsor + külső adatok','Munkamenet-gyorsítótár'],['S9 / FavouriteManager','Offline Kedvencek','Egyedi fajjelölés']
],[[0,1],[1,2],[0,3],[3,4],[3,5],[3,6],[6,7],[7,8]]);
write('tarolas','Helyi tárolás: komponensek és adatcsoportok',[
 ['IdentificationManager','Azonosítás és mentés'],['Fajadatlap betöltése','getMushroom()','upsertSpecies'],['FavouriteManager','Offline lista','Hozzáadás / eltávolítás'],
 ['PhotoStore','savePhoto','Tartós fotók'],['StorageRepository','Helyi adatok elérése','StorageError jelzése'],['Kedvencjelölések','Egy faj legfeljebb egyszer','Kapcsolat a helyi fajsorral'],
 ['Azonosítási előzmények','saveIdentification','Egy műveletben mentve'],['Helyi fajsorok','Azonosítók és nevek','Megjelenített + tudományos név'],['Munkamenet-gyorsítótár','Betöltött Mushroom objektumok','Elkülönül a tartós tárolástól']
],[[0,3],[0,4],[1,4],[2,5],[4,6],[4,7],[5,7]]);
write('webes','Webes kommunikáció és fajadatok',[
 ['IdentificationManager','Jóváhagyott képből','IdentificationRequest'],['Fajadatlap betöltése','Elérhető fajazonosítók','Külső adatblokkok'],['Lexikon','searchTaxa(query, page)','iNaturalist-találatok'],
 ['KindwiseHandler','Azonosítás + fajadatok','inaturalist_id megfeleltetés'],['HttpClient / ConfigManager','GET / POST; alapcímek','Kindwise Api-Key fejléc'],['INaturalistHandler','Taxonadatok és keresés','Nevek, kép, védettségi adat'],
 ['IdentificationResponse','result.is_mushroom','Suggestion jelöltek'],['MushroomMapper','Adatblokkok egyesítése','Hiányzó adatok jelzése'],['Mushroom','Fajadatlap','Munkamenet-gyorsítótár']
],[[0,3],[1,3],[1,5],[2,5],[3,4],[5,4],[3,6],[3,7],[5,7],[7,8]]);
write('felismeres','A fotótól a találatokig',[
 ['S2 / S3 – Képválasztás','CameraX vagy az Android képválasztója'],
 ['ImageProcessor – Előkészítés','Dekódolás, tájolás, átméretezés, metaadatmentes JPEG'],
 ['S4 – Előnézet és döntés','Elvetés: törlés; mentés későbbre: savePhoto, külső kérés nélkül'],
 ['Jóváhagyott küldés','savePhoto → identifyPhoto(); internet és egy aktív kérés szükséges'],
 ['Kindwise – Azonosítás','Base64 data-URI; similarImages=false; Api-Key fejléc'],
 ['Válasz kiértékelése','is_mushroom, jelöltek, valószínűség szerinti rendezés'],
 ['Helyi mentés és S6 megjelenítés','saveIdentification; mentési hiba mellett is látható találatok'],
 ['S7 – Fajadatlap megnyitása','Helyi fajsor → külön Kindwise/iNaturalist-adatok → Mushroom']
],[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7]],1);
write('kedvencek','Kedvencek módosítása és offline megnyitása',[
 ['S7 – Kedvenc-kapcsoló','AppController.toggleFavourite(shroomId)'],
 ['FavouriteManager – Tagság ellenőrzése','addFavourite vagy removeFavourite; egy faj legfeljebb egyszer'],
 ['Helyi tartós tárolás','Kedvencjelölés + elérhető helyi fajsor és nevek'],
 ['Mentés eredménye','Siker: jelölés frissül. Hiba: nem vált át; a felület jelzi.'],
 ['S9 – Offline lista, újraindítás után is','getFavourites(): megjelenített és tudományos nevek'],
 ['S7 – Megnyitás a Kedvencekből','Helyi alapadatok offline; a külső blokkok kapcsolat esetén töltődnek.']
],[[0,1],[1,2],[2,3],[3,4],[4,5]],1);
write('halozat','Két külön hálózati folyamat',[
 ['Képfelismerés – jóváhagyott fotó','IdentificationRequest a tartós képfájlból'],
 ['KindwiseHandler → HttpClient','POST /api/v1/identification; Api-Key fejléc'],
 ['IdentificationManager','Válaszellenőrzés → kiértékelés → mentés → S6'],
 ['Fajadatlap – S7 megnyitása','getMushroom() / upsertSpecies; ismert külső azonosítók'],
 ['Külön fajadat-lekérdezések','Kindwise: jellemzők, leírás, ehetőség, kép, inaturalist_id'],
 ['iNaturalist – ismert azonosítóval','Nevek, kép, természetvédelmi adat, fajoldal'],
 ['MushroomMapper.toDomain()','Blokkonkénti hibakezelés → Mushroom → munkamenet-gyorsítótár']
],[[0,1],[1,2],[3,4],[4,5],[5,6]],1);
write('allapotok','Az IdentificationManager állapotai',[
 ['Idle','Nincs aktív azonosítás','identifyPhoto() → Sending'],['Sending','Kérés úton → Parsing','Hiba → Failed; megszakítás → Idle'],['Parsing','Válasz feldolgozása és mentése','→ Completed / NoResult / Failed'],
 ['Completed','Legalább egy jelölt tárolva','Eredmény átvétele → Idle'],['NoResult','Érvényes válasz nélküli vagy','a kép nem gombát ábrázol → Idle'],['Failed','Sikertelen azonosítás','→ Idle']
],[[0,1],[1,2],[2,3],[2,4],[2,5]]);
write('hasznalati-esetek','A fő felhasználói műveletek és külső adatforrások',[
 ['Felhasználó','Fiók nélküli Android-használat'],['UC-01 – Felismerés','Fotó, előnézet, jóváhagyás','Kindwise fajjelöltek'],['Kindwise','Azonosítás és fajadatok'],
 ['UC-03 – Lexikon','iNaturalist-keresés','Lapozott találatok'],['UC-02 – Fajadatlap','Helyi nevek + elérhető','Kindwise/iNaturalist-adatok'],['iNaturalist','Taxonkeresés és fajadatok'],
 ['UC-05 – Kedvencek','Helyi lista és jelölések','Offline megnyitás'],['Helyi tárolás','Fajok, fotók, előzmények','Kedvencjelölések'],['Biztonsági tájékoztató','S4, S6 és S7 képernyő','Nem fogyaszthatósági igazolás']
],[[0,1],[1,2],[0,3],[3,4],[4,5],[4,2],[0,6],[6,7],[6,4]]);
const srs = path.join(directory(), 'szoftver-kovetelmeny.html');
function directory() { return path.join(__dirname, '..', 'feladat_weblapok'); }
const html = fs.readFileSync(srs, 'utf8').replace('assets/szoftver-kovetelmeny-2026-doc-1.png','assets/terv-hasznalati-esetek.svg').replace('A GombApp tervezett use case modellje. Az UC-k jelölése a következő alfejezetek azonosítóival egyezik.','A GombAPP fő használati eseteinek és adatforrásainak áttekintése.');
fs.writeFileSync(srs, html);
