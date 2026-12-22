(function (root) {
  'use strict';
  const total = 24, group = 8, duration = 300000;
  const title = '英华大屏限时数学挑战';
  const rounds = ['第 01–08 题','第 09–16 题','第 17–24 题'];

  // Keep the original deadline when a browser throttles timers or restores a tab.
  function position(run, now) {
    const length = run.split ? group : total;
    if(Number.isSafeInteger(run.stopped))now=run.stopped;
    const elapsed = Math.max(0, now - run.start);
    const passed = Math.min(length, Math.floor(elapsed / duration));
    const index = run.offset + passed;
    if (index === total) return {phase:'review', index};
    if (passed === length) return {phase:'break', index};
    return {phase:'running', index, seconds: Math.ceil(((passed + 1) * duration - elapsed) / 1000)};
  }
  function valid(run) {
    return run && typeof run.split === 'boolean' && Number.isSafeInteger(run.start) && run.start > 0 &&
      (run.offset === 0 || (run.split && [8,16].includes(run.offset))) &&
      Array.isArray(run.flags) && run.flags.every(i => Number.isInteger(i) && i >= 0 && i < total) &&
      Array.isArray(run.marks) && run.marks.length === total && run.marks.every(n => [0,1,2,3].includes(n));
  }
  const questionIndex = n => Number.isInteger(n) && n >= 0 && n < total;
  function deckValid(s) {
    return !!s && questionIndex(s.q) && questionIndex(s.cursor) &&
      Array.isArray(s.order) && s.order.length===total && new Set(s.order).size===total &&
      s.order.every(questionIndex) && Array.isArray(s.results) && s.results.length===total &&
      s.results.every(n=>[0,1,2,3].includes(n)) && ['review','transfer'].includes(s.mode) &&
      [0,1].includes(s.step) && typeof s.worked==='boolean' && typeof s.reveal==='boolean';
  }
  function studyFor(run) {
    if (deckValid(run.study)) return run.study;
    // One random cycle keeps every position different from the source question number.
    const order=Array.from({length:total},(_,i)=>i);
    for(let i=total-1;i>0;i--){
      const j=Math.floor(Math.random()*i);
      [order[i],order[j]]=[order[j],order[i]];
    }
    return {q:run.flags[0]??0,step:0,worked:false,mode:'review',cursor:0,order,
      results:Array(total).fill(0),reveal:false};
  }
  function tally(marks) {
    return '已核对 '+marks.filter(Boolean).length+'/24 · 自评独立做对 '+marks.filter(v=>v===1).length;
  }
  function progress(session,now=Date.now()) {
    const run=session?.checkpoint?.timed;
    if(!valid(run)) return '未开始';
    const p=position(run,now);
    if(Number.isSafeInteger(run.stopped))return '已中止 · 计时到第 '+Math.min(total,p.index+(p.phase==='running'?1:0))+' 题';
    if(p.phase==='running') return '计时中 · 第 '+(p.index+1)+' 题';
    if(p.phase==='break') return '轮间休息 · 已计时 '+p.index+' 题';
    return '计时结束 · '+tally(run.marks);
  }
  const api={total,group,duration,title,rounds,position,valid,progress,tally,studyFor,deckValid};
  if(typeof module!=='undefined' && module.exports) module.exports=api;
  else root.YinghuaTime=api;
})(globalThis);
