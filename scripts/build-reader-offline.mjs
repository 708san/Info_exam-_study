// Generate a content-addressed cache list from public build assets only.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const reader=path.join(root,'reader');
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);
const m=JSON.parse(fs.readFileSync(path.join(root,'src/manifest.json'),'utf8'));
const assets=['index.html','reader.mjs','reader.css','offline.mjs','offline-sw.js','manifest.webmanifest','../icon-192.png','../icon-512.png','../src/manifest.json',...m.chapters.map(p=>'../src/'+p),'../src/'+m.questions,...walk(path.join(reader,'vendor')).map(p=>path.relative(reader,p).split(path.sep).join('/'))].sort();
const hash=createHash('sha256');for(const p of assets){hash.update(p+'\0');hash.update(fs.readFileSync(path.resolve(reader,p)))}
const version=hash.digest('hex').slice(0,24);
fs.writeFileSync(path.join(reader,'offline-assets.js'),'self.AP_READER_CACHE='+JSON.stringify('ap-reader-offline-'+version)+';\nself.AP_READER_ASSETS='+JSON.stringify(assets)+';\n');
console.log('Offline allowlist: '+assets.length+' assets '+version);
