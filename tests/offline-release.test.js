'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..');
const scope='https://example.org/curiosity-station/';
function worker(){
  const ctx=vm.createContext({self:{registration:{scope},addEventListener(type,fn){if(type==='message')this.onMessage=fn;}},URL,Set,Map,Request,Response});
  vm.runInContext(fs.readFileSync(path.join(root,'sw.js'),'utf8'),ctx);
  return ctx;
}
test('the single release cache contains the complete portal, backup and units helper under the original PWA identity',()=>{
  const {name,core}=vm.runInContext('({name:CACHE,core:CORE_FILES})',worker());
  assert.equal(name,'curiosity-station-v227');
  assert.equal(new Set(core).size,core.length);
  for(const file of ['./','index.html','app.webmanifest','learning-feedback.js','learning-backup.js','answer-units.js','olympiad.css','olympiad.js','olympiad-counting.js','olympiad-motion.js','olympiad-numbers.js'])
    assert.ok(core.includes(file),file);
  for(const file of core)assert.ok(fs.existsSync(path.join(root,file)),file);
  const manifest=JSON.parse(fs.readFileSync(path.join(root,'app.webmanifest')));
  for(const key of ['id','start_url','scope'])assert.equal(manifest[key],'./');
});
test('a failed runtime write cannot replace a successful new lesson response with a stale one',async()=>{
  for(const old of [null,new Response('previous')]){
    const ctx=worker();
    ctx.caches={open:async()=>({match:async()=>old,put:async()=>{throw new Error('quota');}})};
    ctx.fetch=async()=>new Response('current');
    const response=await ctx.currentOrNetwork(new Request(scope+'repair-content.js'));
    assert.equal(await response.text(),'current');
  }
});

test('only home pages from before the games link are refreshed, once and after activation', async()=>{
  const ctx=worker();
  const visited=[];
  const pages=['','index.html#games','courses.html','records.html','repair.html?round=direction-01','blaze-soccer.html'].map((path,i)=>({
    id:String(i),url:scope+path,navigate:async url=>visited.push(url)
  }));
  ctx.self.clients={matchAll:async()=>pages};
  for(const prior of [[],['curiosity-station-v220'],['curiosity-station-v219','curiosity-station-v226']]){
    await ctx.findLegacyHomes(prior);
    assert.equal(vm.runInContext('legacyHomeIds.size',ctx),0);
  }
  await ctx.findLegacyHomes(['curiosity-station-v219']);
  assert.deepEqual(visited,[]);
  ctx.cacheStatus=async()=>({coreCached:1,coreTotal:1});
  ctx.cacheUrls=async()=>({pageReady:true});
  for(const source of [...pages,...pages]){
    let complete;
    ctx.self.onMessage({source,data:{type:'CACHE_URLS',urls:[source.url]},waitUntil:promise=>{complete=promise;}});
    await complete;
  }
  assert.deepEqual(visited,[scope,scope+'index.html#games']);
});
