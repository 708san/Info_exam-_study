// Node >=18. No external dependencies. Default is a non-writing exact comparison.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../',import.meta.url));
const src=path.join(root,'src');
const read=p=>fs.readFileSync(path.join(src,p),'utf8');
const json=p=>JSON.parse(read(p));
const m=json('manifest.json');
const meta=json(m.metadata);
const parts={...meta,chapters:m.chapters.map(json),questions:json(m.questions),cases:json(m.cases)};
assert.deepEqual(new Set(m.keys),new Set(Object.keys(parts)),'data keys mismatch');
const d=Object.fromEntries(m.keys.map(k=>[k,parts[k]]));
const unique=(a,label)=>assert.equal(new Set(a).size,a.length,'duplicate '+label);
unique(d.chapters.map(c=>c.id),'chapter');
unique(d.chapters.flatMap(c=>c.deep.map(u=>u.id)),'unit');
unique(d.questions.map(q=>q.id),'question');
const payload=JSON.stringify(d);
if (/<\/script/i.test(payload)) throw Error('Unsafe script closing sequence in JSON; escape before integration and retest.');
const html=read(m.prefix)+payload+read(m.suffix);
const target=path.join(root,'index.html');
if(process.argv.length===2||process.argv[2]==='--check'){
 assert.equal(html,fs.readFileSync(target,'utf8'),'Generated HTML differs; inspect before changing published file');
 console.log('Exact HTML match; chapters='+d.chapters.length+'; units='+d.chapters.flatMap(c=>c.deep).length+'; questions='+d.questions.length+'; cases='+d.cases.length);
}else if(process.argv.length===3&&process.argv[2]==='--write'){
 fs.writeFileSync(target,html,'utf8');
 console.log('Generated index.html; run regression tests and review before publishing.');
}else throw Error('Usage: node scripts/build-app.mjs [--check|--write]');
