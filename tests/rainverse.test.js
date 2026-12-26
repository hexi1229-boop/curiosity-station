'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const L=require('../rainverse-content.js'),C=require('../catalog.js'),F=require('../learning-feedback.js');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const references=[
  ['韩愈','早春呈水部张十八员外','天街小雨润如酥，草色遥看近却无。最是一年春好处，绝胜烟柳满皇都。'],
  ['杜甫','春夜喜雨','好雨知时节，当春乃发生。随风潜入夜，润物细无声。野径云俱黑，江船火独明。晓看红湿处，花重锦官城。'],
  ['苏轼','六月二十七日望湖楼醉书','黑云翻墨未遮山，白雨跳珠乱入船。卷地风来忽吹散，望湖楼下水如天。'],
  ['辛弃疾','西江月·夜行黄沙道中','明月别枝惊鹊，清风半夜鸣蝉。稻花香里说丰年，听取蛙声一片。七八个星天外，两三点雨山前。旧时茅店社林边，路转溪桥忽见。'],
  ['李白','黄鹤楼送孟浩然之广陵','故人西辞黄鹤楼，烟花三月下扬州。孤帆远影碧空尽，唯见长江天际流。']
];
test('rainverse: five complete texts, every annotation points to actual words',()=>{
  const all=Object.values(L.poems);
  assert.equal(all.length,5);
  for(const [by,name,text] of references){
    const poem=all.find(p=>p.name===name);
    assert.ok(poem.by.endsWith(by));
    assert.equal(poem.lines.join(''),text);
    for(const key of Object.keys(poem.words))assert.ok((name+text).includes(key),key);
  }
  assert.match(L.poems.path.words['忽见'],/xiàn/);
  assert.match(L.poems.garden.words['发生'],/萌发/);
});
test('rainverse: two spring readings, punctuation, near miss, alternative and a different summer moment',()=>{
  assert.deepEqual(L.compare(0,' 天街小雨润如酥\n草色遥看近却无 '),{id:'street',kind:'same'});
  assert.deepEqual(L.compare(0,'随风潜入夜,润物细无声.'),{id:'garden',kind:'same'});
  assert.deepEqual(L.compare(0,'随风浅入夜，润物细无声。'),{id:'garden',kind:'check',word:'潜',position:3});
  assert.equal(L.compare(0,'青箬笠，绿蓑衣，斜风细雨不须归。').kind,'open');
  assert.equal(L.compare(1,'卷地风来忽吹散，望湖楼下水如天。').kind,'elsewhere');
  assert.equal(L.compare(2,'黑云翻墨未遮山，白雨跳珠乱入船。').kind,'elsewhere');
  assert.equal(L.compare(2,'七八个星天外，两三点雨山前。').kind,'same');
  assert.equal(L.compare(3,'孤帆远影碧空尽，惟见长江天际流。').kind,'variant');
  assert.equal(L.compare(3,'孤帆远影碧空尽，唯见长江天际流。').kind,'same');
});
test('rainverse: comparisons reframe the scene and withdraw on the two independent tasks',()=>{
  const [spring,summer,...transfer]=L.tasks;
  const lines=t=>t.change.options.map(([id,first])=>L.excerpt(id,first));
  assert.deepEqual(lines(spring),['随风潜入夜　润物细无声','天街小雨润如酥　草色遥看近却无']);
  assert.deepEqual(lines(summer),['黑云翻墨未遮山　白雨跳珠乱入船','白雨跳珠乱入船　卷地风来忽吹散','卷地风来忽吹散　望湖楼下水如天']);
  assert.equal(transfer.length,2);
  assert.ok(transfer.every(t=>!t.change));
  for(const task of L.tasks)for(const [by,name] of references){
    assert.ok(!task.context.includes(name)&&!task.context.includes(by));
  }
});
test('rainverse: one school entry, record route, local copybook and unchanged PWA identity',()=>{
  const courses=C.select({subject:'语文',group:'school',query:'古诗词情境迁移 听雨'});
  assert.deepEqual(courses.map(c=>c.id),['rainverse']);
  assert.equal(courses[0].name,L.title);
  assert.equal(courses[0].tasks,L.tasks.length);
  assert.deepEqual(F.courses.filter(c=>c[0]==='rainverse'),[['rainverse',L.title,'rainverse.html']]);
  const html=read('rainverse.html');
  for(const match of html.matchAll(/(?:href|src)="([^"?#]+)/g))assert.ok(fs.existsSync(path.join(__dirname,'..',match[1])),match[1]);
  assert.equal(html.match(/assets\/rainverse-week09\.pdf/g).length,2);
  assert.equal(fs.readFileSync(path.join(__dirname,'../assets/rainverse-week09.pdf')).subarray(0,5).toString(),'%PDF-');
  for(const key of ['id','scope','start_url'])assert.equal(JSON.parse(read('app.webmanifest'))[key],'./');
});
