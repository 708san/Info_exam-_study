// Assemble only explicitly public site assets. No input PDFs, fixture data or backup files.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url)),out=path.join(root,'dist-reader');
const m=JSON.parse(fs.readFileSync(path.join(root,'src/manifest.json'),'utf8'));
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);
const files=['index.html','sw.js','manifest.webmanifest','icon-192.png','icon-512.png','textbook.pdf','.nojekyll','reader/index.html','reader/reader.css','reader/reader.mjs','reader/offline.mjs','reader/offline-sw.js','reader/offline-assets.js','reader/manifest.webmanifest','src/manifest.json',...m.chapters.map(p=>'src/'+p),'src/'+m.questions,...walk(path.join(root,'reader/vendor')).map(p=>path.relative(root,p))];
if(files.some(p=>/AP_tokuten|Touanyoushi|synthetic-reader|records\.json|private/i.test(p)))throw Error('Unexpected private or QA asset');
fs.rmSync(out,{recursive:true,force:true});for(const p of files){const dst=path.join(out,p);fs.mkdirSync(path.dirname(dst),{recursive:true});fs.copyFileSync(path.join(root,p),dst)}
const index=path.join(out,'index.html'),html=fs.readFileSync(index,'utf8');
const needle='<span class="hero-label">オフライン対応 / 保存は端末内</span>';
if(!html.includes(needle))throw Error('Old app navigation anchor changed');
const link='<a href="./reader/" style="color:white;display:inline-block;padding:8px 12px;border:1px solid currentColor;border-radius:8px">PDF学習室（試用版）</a>';
fs.writeFileSync(index,html.includes(link)?html:html.replace(needle,link+needle));
console.log('Public preview package: '+files.length+' allowlisted files');
