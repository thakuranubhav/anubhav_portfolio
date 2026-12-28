import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const htmlPath = new URL('../dist/index.html', import.meta.url);
const filename = 'Anubhav-Kumar-Thakur-Resume.pdf';
const pdfPath = new URL('../dist/' + filename, import.meta.url);
if (!existsSync(pdfPath)) {
  console.log('No résumé was included in this build.');
  process.exit(0);
}
const original = readFileSync(htmlPath, 'utf8');
const navMarker = '<!-- optional-resume-nav -->';
const sectionMarker = '<!-- optional-resume-section -->';
if (!original.includes(navMarker) || !original.includes(sectionMarker)) {
  throw new Error('Missing résumé insertion markers in dist/index.html');
}
const nav = '<a href="#resume">Résumé</a>';
const section = '<section id="resume" class="section shell" aria-labelledby="resume-title">' +
  '<div class="resume-panel reveal"><div><h2 id="resume-title">Résumé</h2>' +
  '<p>A one-page overview of my experience, projects, and technical skills.</p></div>' +
  '<div class="actions"><a class="button primary" href="' + filename +
  '" download="' + filename + '">Download résumé (PDF)</a></div></div></section>';
writeFileSync(htmlPath, original.replace(navMarker, navMarker+'\n'+nav).replace(sectionMarker, sectionMarker+'\n'+section));
console.log('Résumé download enabled. The PDF is public on the deployed site.');
