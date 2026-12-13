import {test,expect} from '@playwright/test';
import fs from 'node:fs';
test('local PDF, real rendering, progress, reopen, backup, re-register',async({page},testInfo)=>{
 const external=[];const uploads=[];const errors=[];page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:8000/')&&!r.url().startsWith('blob:')&&!r.url().startsWith('data:'))external.push(r.url());if(!['GET','HEAD'].includes(r.method()))uploads.push(r.method()+' '+r.url())});
 page.on('dialog',d=>d.accept());
 const status=page.locator('#status');const wait=()=>expect(status).toContainText('表示中：',{timeout:30000});
 await page.addInitScript(()=>localStorage.setItem('ap-pdf-view-mode','single'));await page.goto('http://127.0.0.1:8000/reader/');
 await expect(status).toContainText('PDFを登録してください',{timeout:30000});await expect(page.locator('#files')).toBeEnabled({timeout:30000});
 await page.locator('#files').setInputFiles({name:'synthetic-reader.pdf',mimeType:'application/pdf',buffer:fs.readFileSync('qa/synthetic-reader.pdf')});
 await wait();await expect(page.locator('#total')).toHaveText('/ 3');
 await expect(page.locator('#sections option')).toHaveCount(3);
 const nonwhite=await page.locator('#paper').evaluate(c=>{const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let i=0;i<pixels.length;i+=4)if(pixels[i]>200&&pixels[i+1]<40&&pixels[i+2]<40&&pixels[i+3]>0)return true;return false});
 expect(nonwhite).toBe(true);
 await page.locator('#annotate').click();await page.locator('#annotationLayer').click({position:{x:25,y:30}});await page.locator('#annotationLayer').click({position:{x:100,y:65}});await expect(page.locator('.pdf-highlight')).toHaveCount(1);await page.locator('#pinNote').click();await page.locator('#annotationLayer').click({position:{x:75,y:95}});await expect(page.locator('.pdf-pin')).toHaveCount(1);await page.locator('#annotationList textarea').nth(1).fill('position note');await page.locator('#mark').click();await expect(page.locator('#mark')).toContainText('解除');
 await page.locator('#memo').fill('private synthetic memo');
 await page.locator('#read').click();await expect(page.locator('#progress')).toContainText('1 / 2節');await expect(page.locator('#chapterProgress button').first()).toHaveText('Chapter 1 1/1節');
 await page.locator('#sectionDone').click();await expect(page.locator('#progress')).toContainText('0 / 2節');await page.locator('#read').click();await expect(page.locator('#progress')).toContainText('1 / 2節');
 await page.locator('#round').fill('2');await page.locator('#round').press('Tab');await expect(page.locator('#progress')).toContainText('0 / 2節');
 await page.locator('#understanding').selectOption('review');await expect(page.locator('#reviewCount')).toHaveText('1ページ');await expect(page.locator('#reviewList button')).toHaveText('1ページ · 要復習');
 await page.locator('#next').click();await expect(page.locator('#page')).toHaveValue('2');
 await page.locator('#memo').fill('page two memo');await page.locator('#zoom').selectOption('1.5');
 await expect.poll(()=>page.locator('#paper').evaluate(c=>parseFloat(c.style.width)/Math.max(100,document.querySelector('#viewport').clientWidth-16))).toBeGreaterThan(1.4);
 await page.locator('#suppButton').click();await expect(page.locator('#suggestions')).toContainText('該当候補なし',{timeout:30000});const manual=page.locator('details').filter({has:page.locator('summary',{hasText:'目次がない場合・範囲の調整'})});await page.getByText('目次がない場合・範囲の調整',{exact:true}).click();await page.locator('#sectionName').fill('応用数学');await page.locator('#sectionStart').fill('2');await page.locator('#addSection').click();await expect(page.locator('#suggestions article').first()).toBeVisible({timeout:30000});await expect(page.locator('#sectionGuide')).toContainText('応用数学：理解の道筋');await expect(page.locator('#sectionGuide')).toContainText('条件付き確率');await page.locator('#suggestions article').first().getByText('詳しい説明・図解・計算例',{exact:true}).click();await expect(page.locator('#suggestions article').first().locator('h4').first()).toBeVisible();await page.locator('#query').fill('待ち行列');await page.locator('#search').click();await expect(page.locator('#results article').first()).toBeVisible({timeout:30000});
 await page.locator('#results article .link-unit').first().click();await expect(page.locator('#links article')).toHaveCount(1);
 await page.locator('#links article').getByText('関連する確認問題',{exact:true}).click();await page.locator('#links .practice-choice').first().click();await expect(page.locator('#practiceProgress')).toContainText('1問に挑戦');
 const downloaded=page.waitForEvent('download');await page.locator('#backup').click();const download=await downloaded;const saved=testInfo.outputPath('records.json');await download.saveAs(saved);
 const data=JSON.parse(fs.readFileSync(saved,'utf8'));expect(data.records[0].notes['2']).toBe('page two memo');expect(data.records[0].annotations['1']).toHaveLength(2);expect(data.records[0].annotations['1'][1].text).toBe('position note');expect(data.records[0].rounds['1'].read).toEqual([]);expect(data.records[0].rounds['1'].sectionRead).toEqual(['1:Chapter 1']);expect(data.records[0].rounds['2'].understanding['1']).toBe('review');expect(Object.values(data.records[0].rounds['2'].practice)[0].attempts).toBe(1);
 await page.reload();await wait();await expect(page.locator('#page')).toHaveValue('2');await expect(page.locator('#zoom')).toHaveValue('1.5');await expect(page.locator('#memo')).toHaveValue('page two memo');await expect(page.locator('#links article')).toHaveCount(1);await page.locator('#prev').click();await expect(page.locator('#page')).toHaveValue('1');await expect(page.locator('.pdf-highlight')).toHaveCount(1);await expect(page.locator('.pdf-pin')).toHaveCount(1);await page.locator('#next').click();await expect(page.locator('#page')).toHaveValue('2');
 await page.locator('#forget').click();await expect(status).toContainText('PDFを削除しました');await page.locator('#files').setInputFiles({name:'synthetic-reader.pdf',mimeType:'application/pdf',buffer:fs.readFileSync('qa/synthetic-reader.pdf')});await wait();await expect(page.locator('#page')).toHaveValue('2');
 await page.locator('#memo').fill('changed');await page.locator('#restore').setInputFiles({name:'records.json',mimeType:'application/json',buffer:fs.readFileSync(saved)});await expect(status).toContainText('復元しました');await expect(page.locator('#memo')).toHaveValue('page two memo');
 expect(external).toEqual([]);expect(uploads).toEqual([]);expect(errors).toEqual([]);
});

test('848-page multi-book offline learning and resume',async({page,context,browserName})=>{
 test.setTimeout(240000);
 const status=page.locator('#status');const wait=()=>expect(status).toContainText('表示中：',{timeout:60000});
 await page.addInitScript(()=>localStorage.setItem('ap-pdf-view-mode','single'));await page.goto('http://127.0.0.1:8000/reader/');
 await expect(page.locator('#files')).toBeEnabled({timeout:30000});
 const big=fs.readFileSync('qa/synthetic-reader-large.pdf');expect(big.length).toBeGreaterThan(23000000);
 await page.locator('#files').setInputFiles({name:'synthetic-large.pdf',mimeType:'application/pdf',buffer:big});await wait();await expect(page.locator('#total')).toHaveText('/ 848');
 await page.locator('#page').fill('848');await page.locator('#page').press('Tab');await expect(page.locator('#page')).toHaveValue('848');await expect(page.locator('#next')).toBeDisabled();
 await page.locator('#memo').fill('last page');await page.locator('#mark').click();
 await page.locator('#files').setInputFiles({name:'synthetic-reader.pdf',mimeType:'application/pdf',buffer:fs.readFileSync('qa/synthetic-reader.pdf')});await wait();await expect(page.locator('#total')).toHaveText('/ 3');await expect(page.locator('#books option')).toHaveCount(3);
 await page.locator('#books').selectOption({label:'synthetic-large.pdf'});await wait();await expect(page.locator('#total')).toHaveText('/ 848');await expect(page.locator('#memo')).toHaveValue('last page');
 await page.locator('#offlinePrepare').click();await expect(page.locator('#offlineStatus')).toContainText('オフライン準備済み',{timeout:120000});
 if(browserName==='webkit')fs.writeFileSync('qa/.server-unavailable','1');else await context.setOffline(true);try{await page.reload();await wait();await expect(page.locator('#page')).toHaveValue('848');await expect(page.locator('#memo')).toHaveValue('last page');
 await page.locator('#prev').click();await expect(page.locator('#page')).toHaveValue('847');await expect(page.locator('#next')).toBeEnabled();
 await page.locator('#suppButton').click();await page.locator('#query').fill('待ち行列');await page.locator('#search').click();await expect(page.locator('#results article').first()).toBeVisible({timeout:30000});
 await page.locator('#memo').fill('offline note');await page.reload();await wait();await expect(page.locator('#page')).toHaveValue('847');await expect(page.locator('#memo')).toHaveValue('offline note');
 }finally{fs.rmSync('qa/.server-unavailable',{force:true});await context.setOffline(false)}
});

test('existing database v1 migrates without losing PDF or study record',async({page,browserName})=>{
 const bytes=Array.from(fs.readFileSync('qa/synthetic-reader.pdf'));
 await page.goto('http://127.0.0.1:8000/qa/migration-seed.html');
 await page.evaluate(async ({bytes,blob})=>{
  const data=new Uint8Array(bytes);const id=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),x=>x.toString(16).padStart(2,'0')).join('');
  await new Promise((resolve,reject)=>{const req=indexedDB.open('ap-pdf-study-v1',1);req.onupgradeneeded=()=>{for(const s of ['books','records','settings'])req.result.createObjectStore(s,{keyPath:'id'})};req.onerror=()=>reject(req.error);req.onsuccess=()=>{const d=req.result,tx=d.transaction(['books','records','settings'],'readwrite');tx.objectStore('books').put({id,name:'legacy.pdf',...(blob?{blob:new Blob([data],{type:'application/pdf'})}:{bytes:data.buffer})});tx.objectStore('records').put({id,page:2,zoom:1,scrollTop:0,scrollLeft:0,round:2,notes:{2:'legacy memo'},marks:[2],rounds:{2:{read:[2],understanding:{}}},sections:[],links:{}});tx.objectStore('settings').put({id:'last',value:id});tx.oncomplete=()=>{d.close();resolve()};tx.onerror=()=>reject(tx.error)}});
 },{bytes,blob:browserName!=='webkit'});
 await page.addInitScript(()=>localStorage.setItem('ap-pdf-view-mode','single'));await page.goto('http://127.0.0.1:8000/reader/');
 await expect(page.locator('#status')).toContainText('表示中：legacy.pdf',{timeout:30000});await expect(page.locator('#page')).toHaveValue('2');await expect(page.locator('#memo')).toHaveValue('legacy memo');await expect(page.locator('#progress')).toContainText('0 / 2節');await expect(page.locator('#books option')).toHaveCount(2);
});

test('continuous reader scroll, full width, zoom, bookmarks and page resume',async({page})=>{
 await page.goto('http://127.0.0.1:8000/reader/');
 await expect(page.locator('#files')).toBeEnabled({timeout:30000});
 await page.locator('#files').setInputFiles({name:'continuous.pdf',mimeType:'application/pdf',buffer:fs.readFileSync('qa/synthetic-reader.pdf')});
 await expect(page.locator('#total')).toHaveText('/ 3');await expect(page.locator('.continuous-page[data-page="1"] canvas')).toBeVisible({timeout:30000});
 await expect(page.locator('.continuous-page[data-page="2"] canvas')).toBeAttached({timeout:30000});
 expect(await page.locator('.continuous-page[data-page="1"]').evaluate(e=>e.getBoundingClientRect().width/document.querySelector('#viewport').clientWidth)).toBeGreaterThan(.95);
 await expect(page.locator('#study')).not.toHaveAttribute('inert','',{timeout:30000});
 await page.locator('#viewport').evaluate(v=>{const p=v.querySelector('[data-page="2"]');v.scrollTop+=p.getBoundingClientRect().top-v.getBoundingClientRect().top});
 await expect(page.locator('#page')).toHaveValue('2',{timeout:15000});
 await page.locator('#mark').click();await expect(page.locator('#mark')).toContainText('解除');await page.locator('#memo').fill('continuous memo');
 await page.locator('#annotationToolsToggle').click();await page.locator('#annotate').click();await page.locator('.continuous-page[data-page="2"] .continuous-annotations').click({position:{x:20,y:30}});await page.locator('.continuous-page[data-page="2"] .continuous-annotations').click({position:{x:110,y:60}});await expect(page.locator('.continuous-page[data-page="2"] .pdf-highlight')).toHaveCount(1);

 await page.locator('#zoom').selectOption('2.5');await expect.poll(()=>page.locator('.continuous-page[data-page="2"]').evaluate(e=>e.getBoundingClientRect().width/document.querySelector('#viewport').clientWidth)).toBeGreaterThan(2.4);
 await expect(page.locator('#page')).toHaveValue('2');
 await page.reload();await expect(page.locator('#page')).toHaveValue('2',{timeout:30000});await expect(page.locator('#memo')).toHaveValue('continuous memo');await expect(page.locator('#zoom')).toHaveValue('2.5');await expect(page.locator('#mark')).toContainText('解除');await expect(page.locator('.continuous-page[data-page="2"] .pdf-highlight')).toHaveCount(1,{timeout:30000});
 await page.locator('#viewMode').click();await expect(page.locator('#paper')).toBeVisible();await expect(page.locator('#page')).toHaveValue('2');
});
test('continuous large PDF keeps only nearby canvases',async({page})=>{
 test.setTimeout(180000);
 await page.goto('http://127.0.0.1:8000/reader/');await expect(page.locator('#files')).toBeEnabled({timeout:30000});
 await page.locator('#files').setInputFiles({name:'large.pdf',mimeType:'application/pdf',buffer:fs.readFileSync('qa/synthetic-reader-large.pdf')});
 await expect(page.locator('#total')).toHaveText('/ 848',{timeout:60000});await expect(page.locator('.continuous-page[data-page="1"] canvas')).toBeAttached({timeout:30000});
 await page.locator('#page').fill('400');await page.locator('#page').press('Tab');await expect(page.locator('.continuous-page[data-page="400"] canvas')).toBeAttached({timeout:30000});
 await expect.poll(()=>page.locator('#pageStack canvas').count()).toBeLessThanOrEqual(5);
 await expect(page.locator('.continuous-page[data-page="1"] canvas')).toHaveCount(0,{timeout:30000});
 await expect(page.locator('#study')).not.toHaveAttribute('inert','',{timeout:30000});
 await page.locator('#viewport').evaluate(v=>{const p=v.querySelector('[data-page="401"]');v.scrollTop+=p.getBoundingClientRect().top-v.getBoundingClientRect().top});
 await expect.poll(()=>page.locator('#viewport').evaluate(v=>{const p=v.querySelector('[data-page="401"]');return Math.abs(p.getBoundingClientRect().top-v.getBoundingClientRect().top)}),{message:'Page 401 physically reaches scroll viewport top'}).toBeLessThan(12);
 await expect(page.locator('#page')).toHaveValue('401',{timeout:15000});
 await page.locator('#memo').fill('page 401 note');await page.reload();await expect(page.locator('#page')).toHaveValue('401',{timeout:30000});await expect(page.locator('#memo')).toHaveValue('page 401 note');

});

test('resume checkpoint restores latest position if IndexedDB transaction was interrupted',async({page})=>{
 await page.goto('http://127.0.0.1:8000/reader/');await expect(page.locator('#files')).toBeEnabled({timeout:30000});
 await page.locator('#files').setInputFiles({name:'checkpoint.pdf',mimeType:'application/pdf',buffer:fs.readFileSync('qa/synthetic-reader.pdf')});
 await expect(page.locator('#total')).toHaveText('/ 3');await expect(page.locator('#study')).not.toHaveAttribute('inert','');
 // Simulate a checkpoint newer than the durable record, without modifying PDF bytes.
 await page.evaluate(async()=>{const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('ap-pdf-study-v1');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});const id=await new Promise((resolve,reject)=>{const r=db.transaction('settings').objectStore('settings').get('last');r.onsuccess=()=>resolve(r.result.value);r.onerror=()=>reject(r.error)});db.close();sessionStorage.setItem('qa-checkpoint-id',id)});
 await page.addInitScript(()=>{const id=sessionStorage.getItem('qa-checkpoint-id');if(id){localStorage.setItem('ap-pdf-resume-v1:'+id,JSON.stringify({revision:Date.now()+100000,page:3,zoom:1.5,scrollTop:0,scrollLeft:0,note:'recovered note'}));sessionStorage.removeItem('qa-checkpoint-id')}});
 await page.reload();await expect(page.locator('#page')).toHaveValue('3',{timeout:30000});await expect(page.locator('#memo')).toHaveValue('recovered note');await expect(page.locator('#zoom')).toHaveValue('1.5');
});

test('quick study panels return to the same PDF position, jump from outline and memo, work in focus mode',async({page})=>{
 await page.goto('http://127.0.0.1:8000/reader/');await expect(page.locator('#files')).toBeEnabled({timeout:30000});
 await page.locator('#files').setInputFiles({name:'quick.pdf',mimeType:'application/pdf',buffer:fs.readFileSync('qa/synthetic-reader.pdf')});
 await expect(page.locator('#total')).toHaveText('/ 3');await expect(page.locator('#study')).not.toHaveAttribute('inert','',{timeout:30000});
 await page.locator('#outlineButton').click();await expect(page.locator('#quickStudy')).toBeVisible();await expect(page.locator('#quickBody #outlineList button')).toHaveCount(2);
 await page.locator('#outlineQuery').fill('Chapter 2');await expect(page.locator('#outlineList button')).toHaveCount(1);await page.locator('#outlineList button').click();
 await expect(page.locator('#quickStudy')).not.toBeVisible();await expect(page.locator('#page')).toHaveValue('3');await expect(page.locator('.continuous-page[data-page="3"] canvas')).toBeAttached({timeout:30000});
 await page.locator('#memoButton').click();await expect(page.locator('#quickBody #memo')).toBeVisible();await page.locator('#memo').fill('third page review');await expect(page.locator('#memoPages button')).toContainText('3ページ');
 await page.locator('#quickStudy [data-panel="outlinePanel"]').click();await expect(page.locator('#quickBody #outlineList')).toBeVisible();await expect(page.locator('#quickContext')).toContainText('3 / 3');
 await page.locator('#quickClose').click();await expect(page.locator('#quickStudy')).not.toBeVisible();await expect(page.locator('#page')).toHaveValue('3');
 await page.locator('#focusRead').click();await expect(page.locator('#focusRead')).toHaveAttribute('aria-pressed','true');await expect(page.locator('#study')).not.toHaveAttribute('inert','',{timeout:30000});
 await page.locator('#suppButton').click();await expect(page.locator('#quickBody #query')).toBeVisible();await page.locator('#query').fill('待ち行列');await page.locator('#search').click();await expect(page.locator('#results article').first()).toBeVisible({timeout:30000});
 await page.locator('#quickClose').click();await expect(page.locator('#page')).toHaveValue('3');await expect(page.locator('#focusRead')).toHaveAttribute('aria-pressed','true');
 await page.locator('#prev').click();await expect(page.locator('#page')).toHaveValue('2');await expect(page.locator('#study')).not.toHaveAttribute('inert','',{timeout:30000});
 await page.locator('#memoButton').click();await page.locator('#memoPages button').click();await expect(page.locator('#page')).toHaveValue('3');await expect(page.locator('#quickStudy')).not.toBeVisible();
});

test('section completion persists across pages and rounds without recording page completion',async({page})=>{page.on('dialog',d=>d.accept());await page.goto('http://127.0.0.1:8000/reader/');await expect(page.locator('#files')).toBeEnabled({timeout:30000});await page.locator('#files').setInputFiles({name:'section.pdf',mimeType:'application/pdf',buffer:fs.readFileSync('qa/synthetic-reader.pdf')});await expect(page.locator('#total')).toHaveText('/ 3');await expect(page.locator('#study')).not.toHaveAttribute('inert','');await page.locator('#read').click();await expect(page.locator('#read')).toContainText('この節は読了');await page.locator('#next').click();await expect(page.locator('#page')).toHaveValue('2');await expect(page.locator('#read')).toContainText('この節は読了');await page.locator('#outlineButton').click();await expect(page.locator('#progress')).toContainText('1 / 2節');await page.locator('#round').fill('2');await page.locator('#round').press('Tab');await expect(page.locator('#progress')).toContainText('0 / 2節');await page.locator('#quickClose').click();await expect(page.locator('#read')).toHaveText('この節を読了');await page.reload();await expect(page.locator('#page')).toHaveValue('2',{timeout:30000});await expect(page.locator('#read')).toHaveText('この節を読了')});

test('processor learning guide, structured explanation and diagrams',async({page})=>{await page.addInitScript(()=>localStorage.setItem('ap-pdf-view-mode','single'));await page.goto('http://127.0.0.1:8000/reader/');await expect(page.locator('#files')).toBeEnabled({timeout:30000});await page.locator('#files').setInputFiles({name:'processor-guide.pdf',mimeType:'application/pdf',buffer:fs.readFileSync('qa/synthetic-reader.pdf')});await expect(page.locator('#status')).toContainText('表示中：',{timeout:30000});await page.getByText('目次がない場合・範囲の調整',{exact:true}).click();await page.locator('#sectionName').fill('2-1-1 プロセッサ');await page.locator('#sectionStart').fill('1');await page.locator('#addSection').click();await page.locator('#suppButton').click();await expect(page.locator('#sectionGuide')).toContainText('プロセッサ：理解の道筋');await expect(page.locator('#sectionGuide')).toContainText('N×CPI÷f');await page.locator('#sectionGuide').getByText('解答と理由を確認',{exact:true}).click();await expect(page.locator('#sectionGuide')).toContainText('3+4=7周期');const first=page.locator('#suggestions article').first();await expect(first).toContainText('CPU・命令実行・性能指標',{timeout:30000});await first.getByText('詳しい説明・図解・計算例',{exact:true}).click();await expect(first.locator('.supp-visual').first()).toBeVisible();await expect(first.locator('table').first()).toBeVisible();});

test('database, network and security guides match section names and support understanding',async({page})=>{await page.addInitScript(()=>localStorage.setItem('ap-pdf-view-mode','single'));await page.goto('http://127.0.0.1:8000/reader/');await expect(page.locator('#files')).toBeEnabled({timeout:30000});await page.locator('#files').setInputFiles({name:'technical-guides.pdf',mimeType:'application/pdf',buffer:fs.readFileSync('qa/synthetic-reader.pdf')});await expect(page.locator('#status')).toContainText('表示中：',{timeout:30000});await page.getByText('目次がない場合・範囲の調整',{exact:true}).click();for(const [title,term,unit] of [['3-3-3 データ操作','GROUP BY','SQL・結合・集計・NULL'],['3-4-3 通信プロトコル','サブネット','TCP/IPの階層とカプセル化'],['3-5-5 セキュリティ実装技術','デジタル署名','暗号・ハッシュ・署名・公開鍵基盤']]){await page.locator('#sectionName').fill(title);await page.locator('#sectionStart').fill('1');await page.locator('#addSection').click();if(!(await page.locator('#suppPanel').evaluate(e=>e.open)))await page.locator('#suppButton').click();await expect(page.locator('#sectionGuide')).toContainText(term);await expect(page.locator('#suggestions article').first()).toContainText(unit,{timeout:30000});await page.locator('#sectionGuide').getByText('解答と理由を確認',{exact:true}).click();await expect(page.locator('#sectionGuide details[open]')).toBeVisible();}});

test('development and project management section guides expose worked reasoning',async({page})=>{await page.addInitScript(()=>localStorage.setItem('ap-pdf-view-mode','single'));await page.goto('http://127.0.0.1:8000/reader/');await expect(page.locator('#files')).toBeEnabled({timeout:30000});await page.locator('#files').setInputFiles({name:'management-guide.pdf',mimeType:'application/pdf',buffer:fs.readFileSync('qa/synthetic-reader.pdf')});await expect(page.locator('#status')).toContainText('表示中：',{timeout:30000});await page.getByText('目次がない場合・範囲の調整',{exact:true}).click();for(const [title,term,unit] of [['4-1-4 統合・テスト','境界値分析','テスト技法・網羅率・境界値'],['5-1-6 プロジェクトの時間','クリティカルパス','WBS・スケジュール・クリティカルパス'],['5-1-7 プロジェクトのコスト','CV=EV−AC','EVM・進捗と費用の統合管理']]){await page.locator('#sectionName').fill(title);await page.locator('#sectionStart').fill('1');await page.locator('#addSection').click();if(!(await page.locator('#suppPanel').evaluate(e=>e.open)))await page.locator('#suppButton').click();await expect(page.locator('#sectionGuide')).toContainText(term);await expect(page.locator('#suggestions article').first()).toContainText(unit,{timeout:30000});await page.locator('#sectionGuide').getByText('解答と理由を確認',{exact:true}).click();await expect(page.locator('#sectionGuide details[open]')).toBeVisible();}});

test('service, strategy, accounting and law guides have examples and explanations',async({page})=>{await page.addInitScript(()=>localStorage.setItem('ap-pdf-view-mode','single'));await page.goto('http://127.0.0.1:8000/reader/');await expect(page.locator('#files')).toBeEnabled({timeout:30000});await page.locator('#files').setInputFiles({name:'business-guides.pdf',mimeType:'application/pdf',buffer:fs.readFileSync('qa/synthetic-reader.pdf')});await expect(page.locator('#status')).toContainText('表示中：',{timeout:30000});await page.getByText('目次がない場合・範囲の調整',{exact:true}).click();for(const [title,term,unit] of [['6-1-5 ファシリティマネジメント','PUE','設備管理・電源・データセンター効率'],['7-2-1 システム化計画','正味現在価値','システム化計画・要件・調達の実現性'],['9-1-3 会計・財務','損益分岐点','財務三表・損益・キャッシュフロー'],['9-2-1 知的財産権','利用許諾','知的財産権・特許・著作権・商標']]){await page.locator('#sectionName').fill(title);await page.locator('#sectionStart').fill('1');await page.locator('#addSection').click();if(!(await page.locator('#suppPanel').evaluate(e=>e.open)))await page.locator('#suppButton').click();await expect(page.locator('#sectionGuide')).toContainText(term);await expect(page.locator('#suggestions article').first()).toContainText(unit,{timeout:30000});await page.locator('#sectionGuide').getByText('解答と理由を確認',{exact:true}).click();await expect(page.locator('#sectionGuide details[open]')).toBeVisible();}});
