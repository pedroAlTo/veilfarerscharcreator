import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {lampLevel,fadingLevel} from '../public/station-lights.mjs';
const manifest=JSON.parse(readFileSync(new URL('../public/download/downloads.json',import.meta.url)));
test('12.8 books and 1.1 starter PDFs match their manifest checksums',()=>{
 assert.equal(manifest.release,'12.8');
 const ids=['corebook','keepers-companion','rust-and-steel','alien-species','hearts-in-the-void','first-crossing','first-crossing-table-kit','first-crossing-color-maps'];
 for(const id of ids){
  const item=manifest.items.find(x=>x.id===id);assert.ok(item);
  assert.equal(item.version,id.startsWith('first-crossing')?'1.1':'12.8');
  const data=readFileSync(new URL('../public'+item.file,import.meta.url));
  assert.equal(data.subarray(0,5).toString(),'%PDF-');
  assert.equal(data.length,item.bytes);assert.equal(createHash('sha256').update(data).digest('hex'),item.sha256);
 }
 assert.ok(manifest.items.every(item=>item.file.endsWith('.pdf')));
});
test('station starts unevenly and settles; reduced motion remains steady',()=>{
 assert.equal(lampLevel(0,6),0);
 assert.ok(lampLevel(.3,0)>lampLevel(.5,0));
 assert.ok(lampLevel(1,0)>lampLevel(1.2,0));
 for(let seed=0;seed<20;seed++)for(let t=0;t<60;t+=.07){
  const level=lampLevel(t,seed);assert.ok(level>=0&&level<=1);assert.equal(lampLevel(t,seed,true),1);
 }
});
test('previous sector fades from its actual level and reaches darkness',()=>{
 for(const initial of [0,.12,.5,1]){
  assert.equal(fadingLevel(initial,0),initial);
  let previous=initial;
  for(let t=0;t<2;t+=.02){const value=fadingLevel(initial,t);assert.ok(value<=previous);previous=value;}
  assert.equal(fadingLevel(initial,1.1),0);
 }
});

test('both published catalogues match and the homepage separates invitations from feedback',()=>{
 const read=path=>readFileSync(new URL('../public/'+path,import.meta.url),'utf8');
 assert.deepEqual(JSON.parse(read('rules-data/downloads.json')),manifest);
 const home=read('index.html');
 const invite=home.match(/<dialog [^>]+data-cta-notice="invite"[\s\S]*?<\/dialog>/)?.[0];
 assert.ok(invite);
 assert.match(invite,/name="veilfarers-invitation" method="POST" action="\/" data-netlify="true"/);
 assert.match(invite,/name="email" type="email" required/);
 assert.match(invite,/data-cta-owner="invite"/);
 assert.match(home,/data-cta-title="Books 12\.8"/);
 assert.match(home,/data-invite-link hidden/);
 assert.ok(manifest.items.filter(x=>x.version==='12.8').length===5);
 for(const name of ['corebook','keepers-companion','rust-and-steel','hearts-in-the-void','alien-archives']){
  const page=read('books/'+name+'.html');
  assert.equal((page.match(/data-vf-download-version="12\.8"/g)||[]).length,2);
  assert.doesNotMatch(page,/_12\.06\.pdf/);
 }
});
