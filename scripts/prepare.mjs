import {existsSync,statSync,lstatSync,readFileSync,writeFileSync,mkdirSync,copyFileSync,readdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {render,renderCase} from '../src/render.mjs';
import {visuals} from '../src/visuals.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const src=resolve(root,'src'),dist=resolve(root,'dist');
mkdirSync(resolve(dist,'assets/icons'),{recursive:true});
const data=JSON.parse(readFileSync(resolve(src,'content.json'),'utf8'));
const resume=resolve(dist,'Anubhav-Kumar-Thakur-Resume.pdf'),max=5*1024*1024;
let available=false;
if(existsSync(resume)){
 const stat=lstatSync(resume);
 if(!stat.isFile()||stat.isSymbolicLink()||stat.size<20||stat.size>max)throw Error('Résumé must be a regular PDF file no larger than 5 MiB.');
 const bytes=readFileSync(resume);
 if(!bytes.subarray(0,5).equals(Buffer.from('%PDF-'))||!bytes.subarray(Math.max(0,bytes.length-2048)).includes(Buffer.from('%%EOF')))throw Error('Invalid PDF signature or missing end marker. No deployment was produced.');
 available=true;
}
const orgDir=resolve(src,'org'),orgs=existsSync(orgDir)?readdirSync(orgDir).filter(x=>/^[a-z-]+\.png$/.test(x)):[];
mkdirSync(resolve(dist,'assets/org'),{recursive:true});
for(const org of orgs)copyFileSync(resolve(orgDir,org),resolve(dist,'assets/org',org));
const iconDir=resolve(src,'icons'),icons=existsSync(iconDir)?readdirSync(iconDir).filter(x=>/^[a-z0-9]+\.svg$/.test(x)):[];
for(const icon of icons)copyFileSync(resolve(iconDir,icon),resolve(dist,'assets/icons',icon));
for(const name of ['style.css','app.js'])copyFileSync(resolve(src,name),resolve(dist,name));
for(const name of ['at.svg','social-card.png','network.svg'])copyFileSync(resolve(src,name),resolve(dist,'assets',name));
const media=resolve(src,'project-media');
if(existsSync(media))for(const name of readdirSync(media).filter(x=>/^[a-z0-9-]+\.jpg$/.test(x)))copyFileSync(resolve(media,name),resolve(dist,'assets',name));
for(const [name,svg] of Object.entries(visuals))writeFileSync(resolve(dist,'assets','project-'+name+'.svg'),svg);
writeFileSync(resolve(dist,'index.html'),render(data,available,icons,orgs));
mkdirSync(resolve(dist,'projects'),{recursive:true});
for(const x of data.projects)writeFileSync(resolve(dist,'projects',x.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.html'),renderCase(x,data.profile));
writeFileSync(resolve(dist,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+data.profile.site+'/sitemap.xml\n');
writeFileSync(resolve(dist,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>'+data.profile.site+'/</loc></url>'+data.projects.map(x=>'<url><loc>'+data.profile.site+'/projects/'+x.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.html</loc></url>').join('')+'</urlset>');
console.log('Portfolio generated; résumé '+(available?'published':'not published')+'.');

