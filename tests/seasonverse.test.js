'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const L=require('../seasonverse-content.js'),C=require('../catalog.js'),F=require('../learning-feedback.js');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const reference=[
  ['宋 · 苏轼','惠崇春江晚景','竹外桃花三两枝，春江水暖鸭先知。蒌蒿满地芦芽短，正是河豚欲上时。'],
  ['唐 · 贺知章','咏柳','碧玉妆成一树高，万条垂下绿丝绦。不知细叶谁裁出，二月春风似剪刀。'],
  ['宋 · 杨万里','小池','泉眼无声惜细流，树阴照水爱晴柔。小荷才露尖尖角，早有蜻蜓立上头。'],
  ['宋 · 杨万里','晓出净慈寺送林子方','毕竟西湖六月中，风光不与四时同。接天莲叶无穷碧，映日荷花别样红。'],
  ['唐 · 杜牧','山行','远上寒山石径斜，白云生处有人家。停车坐爱枫林晚，霜叶红于二月花。'],
  ['唐 · 柳宗元','江雪','千山鸟飞绝，万径人踪灭。孤舟蓑笠翁，独钓寒江雪。']
];
test('seasonverse / complete texts, word boundaries and grade-appropriate readings',()=>{
  assert.equal(Object.keys(L.poems).length,6);
  for(const [by,name,full] of reference){
    const p=Object.values(L.poems).find(p=>p.name===name);
    assert.equal(p.by,by);
    assert.equal(p.lines.join(''),full);
    const words=Object.keys(p.words);
    const anchors=(name+full).match(new RegExp(words.join('|'),'gu'));
    assert.deepEqual(new Set(anchors),new Set(words));
  }
  assert.match(L.poems.pond.words.小荷,/嫩荷叶/);
  assert.match(L.poems.hill.words.坐,/因为/);
  assert.match(L.poems.hill.words.红于,/比较/);
  assert.match(L.poems.snow.words.蓑笠翁,/suō.*lì.*wēng/);
});
test('seasonverse / a related poem is not a match for the original scene',()=>{
  L.tasks.forEach((t,i)=>assert.deepEqual(L.compare(i,L.poems[t.scene].lines[L.poems[t.scene].pair]),{id:t.scene,kind:'same'}));
  assert.deepEqual(L.compare(0,'竹外桃花三两支 春江水暖鸭先知'),{id:'river',kind:'check',position:7,word:'枝'});
  assert.equal(L.compare(0,'不知细叶谁裁出？二月春风似剪刀。').kind,'elsewhere');
  assert.equal(L.compare(1,'接天莲叶无穷碧，映日荷花别样红。').kind,'elsewhere');
  assert.equal(L.compare(3,'千山鸟飞绝，万径人踪灭。').kind,'elsewhere');
  assert.equal(L.compare(3,'千里冰封，万里雪飘。').kind,'open');
  assert.equal(L.compare(2,'停车坐爱枫林晚,霜叶红于二月花').kind,'same');
});
test('seasonverse / alternatives only after the first two responses, unseen transfer and distinct review pairs',()=>{
  const avoid=reference.flatMap(([by,name,full])=>[by.slice(4),name,...full.split(/[，。]/).filter(Boolean)]);
  const assertBlind=prompt=>avoid.forEach(s=>assert.ok(!prompt.includes(s),s));
  for(const [i,t] of L.tasks.entries()){
    assertBlind(t.title+t.context+t.caption);
    assert.equal(!!t.change,i<2);
    if(t.change){
      const choices=t.change.options.map(([id,offset,why])=>{
        assert.ok(t.books.includes(id)&&why);return L.excerpt(id,offset);
      });
      assert.equal(new Set(choices).size,3);
    }
  }
  const lines=tasks=>tasks.map(({id,pair})=>L.poems[id].lines[pair]);
  const book=lines(L.tasks.map(t=>({id:t.scene,pair:L.poems[t.scene].pair})));
  const review=lines(L.extra);
  L.extra.forEach(t=>assertBlind(t.prompt));
  assert.equal(new Set([...book,...review]).size,8);
  assert.ok(review.every(Boolean));
});
test('seasonverse / each close reading can switch between two original, local illustrations',()=>{
  const ctx={window:{}};
  vm.runInNewContext(read('seasonverse-art.js'),ctx);
  const art=ctx.window.verseArt;
  const views=new Set();
  for(const [id,p] of Object.entries(L.poems)){
    const ids=L.frames[id].map(f=>f[0]);
    assert.ok(ids.includes(id));
    for(const word of Object.keys(p.words))if(L.focus[word])assert.ok(ids.includes(L.focus[word]),word);
    assert.ok(new Set(ids.map(art)).size>1);
    ids.forEach(v=>views.add(v));
  }
  for(const id of views){
    const svg=art(id);
    assert.match(svg,/^<svg .*aria-label=".+?"/);
    assert.doesNotMatch(svg,/undefined|NaN|href="(?!#)|<script/);
  }
});
test('seasonverse / catalog, independent history and printable resource preserve the site entrance',()=>{
  const matches=C.select({group:'school',subject:'语文',query:'古诗词情境迁移 四季景物'});
  assert.deepEqual(matches.map(c=>c.id),['seasonverse']);
  assert.equal(matches[0].tasks,L.tasks.length);
  assert.deepEqual(F.courses.filter(c=>c[0]==='seasonverse'),[['seasonverse',L.title,'seasonverse.html']]);
  const page=read('seasonverse.html');
  for(const m of page.matchAll(/(?:href|src)="([^"?#]+)/g))assert.ok(fs.existsSync(path.join(__dirname,'..',m[1])),m[1]);
  assert.equal(page.match(/assets\/seasonverse-week10\.pdf/g).length,2);
  assert.equal(read('assets/seasonverse-week10.pdf').slice(0,5),'%PDF-');
  for(const key of ['id','scope','start_url'])assert.equal(JSON.parse(read('app.webmanifest'))[key],'./');
});
