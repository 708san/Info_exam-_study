// Structural checks, not a certification of syllabus coverage or pedagogical quality.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const m=JSON.parse(fs.readFileSync('src/manifest.json','utf8'));
const units=new Map(m.chapters.flatMap(p=>JSON.parse(fs.readFileSync('src/'+p,'utf8')).deep.map(u=>[u.id,u])));
const source=fs.readFileSync('reader/reader.mjs','utf8');
const match=source.match(/const studyGuides=(\[[^\n]+\]);/);
assert(match,'Guide data not found');
const guides=JSON.parse(match[1]);
const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[\s・、。／/()（）:：]+/g,'');
const titles=new Set();
for(const row of guides){
 assert.equal(row.length,7);
 const [name,goal,steps,example,question,answer,ids]=row;
 assert(!titles.has(normalize(name)),'Duplicate guide '+name);titles.add(normalize(name));
 for(const str of [name,goal,example,question,answer])assert(typeof str==='string'&&str.trim().length>0,name+' missing text');
 assert(steps.length>=3,name+' lacks learning sequence');
 for(const step of steps)assert(step.length===2&&step.every(x=>typeof x==='string'&&x.trim().length>0),name+' invalid step');
 assert(ids.length>=2&&new Set(ids).size===ids.length,name+' duplicate or missing links');
 for(const id of ids){assert(units.has(id),name+' references missing unit '+id);assert(units.get(id).textbook?.length,name+' links unit without detailed textbook '+id)}
}
console.log('Guide structure and references: '+guides.length+' guides, '+guides.reduce((n,g)=>n+g[6].length,0)+' links; content coverage not certified');

const dives=JSON.parse(source.match(/const studyGuideDeepDives=(\[[^\n]+\]);/)[1]);const diveTitles=new Set();for(const [topic,title,body,visual,question,answer] of dives){assert(titles.has(normalize(topic)));assert(!diveTitles.has(title));diveTitles.add(title);assert([title,body,question,answer].every(s=>typeof s==='string'&&s.trim().length>0));assert(['table','flow','blocks'].includes(visual.type));}console.log('Audited deep-dive content structure: '+dives.length+' lessons');

// Every basic guide must have at least one worked supplement. Structural check only.
const coveredTopics=new Set(dives.map(d=>normalize(d[0])));
for(const [name] of guides)assert(coveredTopics.has(normalize(name)),'No worked supplement for '+name);
for(const [topic,title,body,visual] of dives){if(visual.type==='table'){assert(Array.isArray(visual.headers)&&visual.headers.length>=2,title+' missing headers');assert(Array.isArray(visual.rows)&&visual.rows.length>=2,title+' missing rows');for(const row of visual.rows)assert(row.length===visual.headers.length,title+' row/header mismatch')}}
console.log('Worked supplements cover all '+guides.length+' guide topics; educational adequacy not certified');

const paths=JSON.parse(source.match(/const studyPaths=(\[[^\n]+\]);/)[1]);const pathTopics=new Set();for(const path of paths){const [topic,prior,terms,bridge,visual,route,checks,next]=path;assert(titles.has(normalize(topic))&&!pathTopics.has(topic));pathTopics.add(topic);assert([prior,bridge,next].every(s=>typeof s==='string'&&s.trim().length>0));assert(terms.length>=3&&terms.every(s=>s.includes('：')));assert(['table','flow','blocks'].includes(visual.type));if(visual.type==='table')for(const row of visual.rows)assert.equal(row.length,visual.headers.length);const g=guides.find(g=>g[0]===topic);assert(route.length>=3&&new Set(route.map(r=>r[0])).size===route.length);assert.deepEqual(g[6].slice(0,route.length),route.map(r=>r[0]));for(const [id,desc] of route)assert(units.has(id)&&desc.length>0);assert(checks.length>=2&&checks.every(c=>c.length===3&&c.every(s=>typeof s==='string'&&s.trim().length>0)));}for(const [topic] of guides.slice(0,10))assert(pathTopics.has(topic));console.log('Structured learning paths: '+paths.length+' topics, '+paths.reduce((n,p)=>n+p[6].length,0)+' transfer checks; structural verification only');
