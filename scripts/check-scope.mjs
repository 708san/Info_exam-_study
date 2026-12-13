// Node >=18. Recompute lexical candidates from the current published HTML; do not assign semantic pass.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const h=read('index.html');
const d=JSON.parse(h.match(/<script[^>]*id="course-data"[^>]*>([\s\S]*?)<\/script>/)[1]);
const cov=JSON.parse(read('curriculum/coverage.json'));
const q=JSON.parse(read('curriculum/lexical-review-queue.json'));
const norm=s=>String(s).normalize("NFKC").toLowerCase().replace(/[\s・‐‑–—-]/g,"").replace(/センサー/g,"センサ").replace(/モーター/g,"モータ").replace(/二分/g,"2分");
const corpus=d.chapters.flatMap(c=>c.deep.map(u=>({id:u.id,text:norm(JSON.stringify([u.title,u.textbook,u.explain,u.walkthrough,u.worked]))})));
const units=new Set(corpus.map(x=>x.id));
const categories=new Set(cov.legacyCategories.map(x=>x.id));
assert.equal(categories.size,cov.legacyCategories.length,'duplicate category');
const ids=new Set(), findings=[];
for(const o of cov.officialItems){
 assert.ok(!ids.has(o.id),'duplicate objective '+o.id);ids.add(o.id);
 assert.ok(categories.has(o.category),'unknown category '+o.category);
 assert.ok(o.unitCandidates.length&&o.unitCandidates.every(x=>units.has(x)),'invalid candidates '+o.id);
 for(const k of o.keywords){
  assert.ok(k.term.trim()&&!ids.has(k.id),'invalid or duplicate keyword '+k.id);ids.add(k.id);
  const hits=corpus.filter(u=>u.text.includes(norm(k.term))).map(u=>u.id);
  assert.deepEqual(hits,k.lexicalHits,'stale lexical hits '+k.id);
  if(!hits.length)findings.push(k.id);
 }
}
assert.deepEqual(findings,q.findings.map(x=>x.id),'stale review queue');
const metrics={groups:cov.officialItems.length,keywords:cov.officialItems.reduce((n,o)=>n+o.keywords.length,0),noLiteralHits:findings.length,categories:new Set(cov.officialItems.map(o=>o.category)).size};
assert.deepEqual(metrics,q.metrics,'metrics mismatch');
console.log(JSON.stringify({...metrics,semanticQuality:'not evaluated'},null,2));
