const fs = require('node:fs');
const path = require('node:path');
const directory = path.join(__dirname, '..', 'feladat_weblapok');
const plain = html => html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
const escape = text => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const headingPattern = /<h([1-6])\b([^>]*)>([\s\S]*?)<\/h\1>/g;

for (const filename of fs.readdirSync(directory).filter(name => name.endsWith('.html'))) {
  const file = path.join(directory, filename);
  let html = fs.readFileSync(file, 'utf8');
  const articleMatch = html.match(/<article id="document-content">([\s\S]*?)<\/article>/);
  if (!articleMatch) continue;
  let article = articleMatch[1];

  // Google Docs may split a label across several formatting runs.
  article = article.replace(headingPattern, (whole, level, attrs, body) =>
    /^verzió\s*történet$/i.test(plain(body)) ? '' : whole);
  article = article.replace(/<div class="table-scroll"[^>]*>[\s\S]*?<\/table><\/div>/g, whole => {
    const header = plain(whole.match(/<tr>[\s\S]*?<\/tr>/)?.[0] || '');
    return /Dátum/.test(header) && /Verzió/.test(header) && /Szerző/.test(header) ? '' : whole;
  });

  // Remove the imported, obsolete manual contents list before the actual text.
  const headings = [...article.matchAll(headingPattern)];
  const manual = headings.find(h => plain(h[3]) === 'Tartalomjegyzék');
  if (manual) {
    const starts = headings.filter(h => h.index > manual.index && /^1\.\s/.test(plain(h[3])));
    if (starts.length < 2) throw new Error(`Cannot locate document after old contents: ${filename}`);
    article = article.slice(0, manual.index) + article.slice(starts[1].index);
  }

  // Numeric aliases must point at the actual section, never an old contents entry.
  article = article.replace(/<span id="\d+(?:\.\d+)*"><\/span>/g, '');
  const sections = [];
  const aliases = new Set();
  article = article.replace(headingPattern, (whole, level, attrs, body) => {
    let label = plain(body);
    if (/^\d+(?:[–−-]\d+)?\.\s*ábra\b/i.test(label)) {
      return `<p${attrs} class="figure-caption">${body}</p>`;
    }
    if (filename === 'rendszertervezes.html' && /^2\.5\s+Jogi/.test(label)) {
      body = body.replace('2.5', '2.6');
      label = plain(body);
    }
    const number = label.match(/^(\d+(?:\.\d+)*)(?:\.)?\s+/)?.[1];
    if (!number) return whole;
    const depth = number.split('.').length;
    const id = attrs.match(/\bid="([^"]+)"/)?.[1];
    if (!id) throw new Error(`Heading without ID: ${filename}: ${label}`);
    sections.push({ id, label, depth });
    const alias = aliases.has(number) ? '' : `<span id="${number}"></span>`;
    aliases.add(number);
    return `${alias}<h${Math.min(depth + 1, 6)}${attrs}>${body}</h${Math.min(depth + 1, 6)}>`;
  });

  // A nested list follows the same hierarchy as the document headings.
  let toc = '<nav class="document-toc" aria-label="Tartalomjegyzék">\n<h2>Tartalomjegyzék</h2>\n';
  let depth = 0;
  for (const section of sections) {
    if (section.depth > depth + 1) throw new Error(`Skipped heading level: ${filename}: ${section.label}`);
    if (section.depth > depth) toc += '<ul>\n';
    else {
      toc += '</li>\n';
      while (depth > section.depth) { toc += '</ul></li>\n'; depth--; }
    }
    toc += `<li><a href="#${escape(section.id)}">${section.label}</a>`;
    depth = section.depth;
  }
  if (depth) {
    toc += '</li>\n';
    while (depth > 1) { toc += '</ul></li>\n'; depth--; }
    toc += '</ul>\n';
  }
  toc += '</nav>';
  html = html.replace(articleMatch[0], `<article id="document-content">${article}</article>`);
  html = html.replace(/<nav class="document-toc"[\s\S]*?<\/nav>/, toc);

  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  if (new Set(ids).size !== ids.length) throw new Error(`Duplicate ID in ${filename}`);
  for (const link of html.matchAll(/href="#([^"]+)"/g)) {
    if (!ids.includes(link[1])) throw new Error(`Broken anchor in ${filename}: ${link[1]}`);
  }
  if (/verzió\s*történet/i.test(plain(article))) throw new Error(`Version history remains in ${filename}`);
  fs.writeFileSync(file, html);
  console.log(`${filename}: ${sections.length} fejezet, minden hivatkozás érvényes`);
}
