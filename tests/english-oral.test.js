'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const L=require('../activewords-content.js');

// Resume a saved checkpoint, run the real lesson button handlers, re-read the saved record.
function resume(id,index,state){
  const store=new Map(),nodes=new Map();
  const localStorage={get length(){return store.size;},key:i=>[...store.keys()][i],getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
  function node(key){
    if(!nodes.has(key))nodes.set(key,{
      dataset:{},querySelector:node,querySelectorAll:()=>[],focus(){},scrollIntoView(){},
      addEventListener(event,fn){this['on'+event]=fn;},removeEventListener(){}
    });
    return nodes.get(key);
  }
  const window={localStorage,addEventListener(){}};
  const ctx={window,document:node('document'),requestAnimationFrame:fn=>fn(),console};
  const run=file=>vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..',file+'.js'),'utf8'),ctx);
  run('learning-feedback');
  run(id+'-content');
  const F=window.LearningFeedback,lesson=window.ActiveWordsLesson||window.PersuadeLesson;
  const log=F.create(lesson.title,lesson.tasks);
  for(let i=0;i<index;i++)log.finish(i);
  log.point({[id]:state});
  run(id);
  return {node,record:()=>F.history()[0].records[index],checkpoint:()=>F.history()[0].checkpoint[id]};
}

const natural='We got stuck. We gave short passes a try, and our plan worked much better.';
test('E03 sports retelling accepts natural variants, paraphrases and oral-only self reports without awarding points',()=>{
  for(const sportText of [natural,'They intercepted our passes. We switched tactics and drew level.', 'We tied!', '']){
    const {node,record}=resume('activewords',2,{sportText,sportSpoken:true});
    node('#sport-oral-submit').onclick();
    assert.equal(record().done,true,sportText);
    assert.equal(record().first.correct,null);
    if(sportText)assert.equal(record().first.answer,sportText);
    else assert.match(record().first.answer,/未留文字/);
  }
});

test('E03 a phrase list is no evidence of speech and revisions preserve the original words',()=>{
  const pile='got stuck gave it a try worked better';
  const {node,record}=resume('activewords',2,{sportText:pile});
  node('#sport-oral-submit').onclick();
  assert.equal(record().done,false);
  assert.equal(record().first.answer,pile);
  assert.equal(record().first.correct,null);
  const field=node('#sport-text');
  field.value=natural;
  field.oninput();
  node('#sport-spoken').onchange({target:{checked:true}});
  node('#sport-oral-submit').onclick();
  assert.equal(record().done,true);
  assert.equal(record().first.answer,pile);
  assert.equal(record().attempts.at(-1).answer,natural);
  assert.match(record().self,/自报/);
  assert.doesNotMatch(record().self,/至少|达标|掌握/);
});

test('E03 rover accepts unlisted vocabulary, without replacing the content checklist with a word quota',()=>{
  const transferText='A sensor mistook shade for rocks. Recalibration fixed it.';
  const state={transferText,transferSpoken:true,transferChecks:['problem','finding','result']};
  for(const transferChecks of [[],state.transferChecks]){
    const {node,record}=resume('activewords',3,{...state,transferChecks});
    node('#transfer-submit').onclick();
    assert.equal(record().first.answer,transferText);
    assert.equal(record().first.correct,null);
    assert.equal(record().done,transferChecks.length===3);
    if(record().done)assert.match(record().self,/自报/);
  }
});

test('E03 guided recall still checks target forms, accepting common modifiers and rejecting missing elements',()=>{
  assert.deepEqual(L.extractChunks(natural),['stuck','try','better']);
  assert.deepEqual(L.gradeInputs({stuck:'got stuck',try:'give it a try',figure:'figure it out',better:'work better'}),
    {stuck:true,try:true,figure:true,better:true});
  assert.deepEqual(L.gradeInputs({stuck:'stuck',try:'give it try',figure:'figure it',better:'better'}),
    {stuck:false,try:false,figure:false,better:false});
});

test('E02 accepts a concise clarification with full-width punctuation and still checks the selected purpose',()=>{
  for(const transferIntent of ['offline','appearance']){
    const question='May we show a downloaded video？';
    const {node,record,checkpoint}=resume('persuade',2,{transferQuestion:question,transferIntent});
    node('#transfer-question-submit').onclick();
    assert.equal(record().first?.explanation,question);
    assert.equal(record().first.correct,null);
    assert.equal(checkpoint().phase2==='decision',transferIntent==='offline');
  }
});

test('E02 short natural replies work, yet the time constraint still rules out the eight-minute demo',()=>{
  const transferReply='Agreed. A video works offline.';
  for(const transferPlan of ['video','live']){
    const {node,record,checkpoint}=resume('persuade',2,{phase2:'decision',transferReply,transferPlan,transferIntent:'offline',transferChecks:['choice','fact','reply']});
    node('#transfer-response-submit').onclick();
    assert.equal(record().first?.explanation,transferReply);
    assert.equal(record().first.correct,null);
    assert.equal(checkpoint().phase2==='oral',transferPlan==='video');
  }
});

test('E02 correcting the selected purpose does not force an already valid question to be rewritten',()=>{
  const question='May we play an offline video?';
  const {node,record,checkpoint}=resume('persuade',2,{
    transferQuestion:question,transferRejectedQuestion:question,transferIntent:'offline'
  });
  node('#transfer-question-submit').onclick();
  assert.equal(checkpoint().phase2,'decision');
  assert.equal(record().first.correct,null);
  assert.match(record().notes.join(' '),/只改了目的/);
});

test('E03 matching even three chunks is never a speaking grade',()=>{
  const pile='got stuck gave it a try worked better';
  const {node,record}=resume('activewords',2,{sportText:pile,sportSpoken:true});
  node('#sport-oral-submit').onclick();
  assert.equal(record().first.correct,null);
  assert.equal(record().done,true);
  assert.match(record().self,/自报/);
  assert.doesNotMatch(record().self,/至少|达标|掌握/);
  assert.match(record().notes.join(' '),/仅供回看/);
});
