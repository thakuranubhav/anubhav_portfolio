import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const htmlPath = new URL('../dist/index.html', import.meta.url);
const filename = 'Anubhav-Kumar-Thakur-Resume.pdf';
const pdfPath = new URL('../dist/' + filename, import.meta.url);
const original = readFileSync(htmlPath, 'utf8');
const navMarker = '<!-- optional-resume-nav -->';
const sectionMarker = '<!-- optional-resume-section -->';
if (!original.includes(navMarker) || !original.includes(sectionMarker)) {
  throw new Error('Missing résumé insertion markers in dist/index.html');
}
const navEnd = '<!-- optional-resume-nav-end -->';
const sectionEnd = '<!-- optional-resume-section-end -->';
// A previously built copy is safe to build again, even after removal of the PDF.
function clearBlock(html, start, end) {
  const a=html.indexOf(start), b=html.indexOf(end);
  if(b<0)return html;
  if(a<0||b<a)throw new Error('Invalid résumé block markers');
  return html.slice(0,a+start.length)+html.slice(b+end.length);
}
const clean = clearBlock(clearBlock(original,navMarker,navEnd),sectionMarker,sectionEnd);
if (!existsSync(pdfPath)) {
  if(clean!==original)writeFileSync(htmlPath,clean);
  console.log('No résumé was included in this build.');
  process.exit(0);
}
const nav = '<a href="#resume">Résumé</a>';
const section = '<section id="resume" class="section shell" aria-labelledby="resume-title">' +
  '<div class="resume-panel reveal"><div><h2 id="resume-title">Résumé</h2>' +
  '<p>A one-page overview of my experience, projects, and technical skills.</p></div>' +
  '<div class="actions"><a class="button primary" href="' + filename +
  '" download="' + filename + '">Download résumé (PDF)</a></div></div></section>';
writeFileSync(htmlPath, clean.replace(navMarker, navMarker+'\n'+nav+'\n'+navEnd).replace(sectionMarker, sectionMarker+'\n'+section+'\n'+sectionEnd));
console.log('Résumé download enabled. The PDF is public on the deployed site.');
