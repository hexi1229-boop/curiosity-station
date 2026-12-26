// Text matching checks transcription only. It never gives an open interpretation a grade.
(function (root) {
  'use strict';
  function makeVerseLesson(lesson) {
    const {poems,tasks}=lesson;
    function excerpt(id,first) {
      return poems[id].lines.flatMap(line=>line.match(/[^，。？！]+/gu)).slice(first,first+2).join('　');
    }
    const clean = text => text.replace(/[\s，。！？；、,.!?;“”‘’《》]/gu,'');
    // Only compare fixed lines. An unseen poem or an explanation needs a human reader.
    function compare(index, answer) {
      const raw = clean(answer);
      const task = tasks[index];
      for (const id of task.targets || task.books) {
        const poem = poems[id], pair = clean(poem.lines[poem.pair]);
        if (raw===pair) return {id, kind:'same'};
        if (poem.variant&&raw===clean(poem.variant.text)) return {id,kind:'variant'};
        if (raw.length===pair.length) {
          const i = [...pair].findIndex((v,i)=>v!==raw[i]);
          if (raw.slice(i+1)===pair.slice(i+1)) return {id,kind:'check',word:pair[i],position:i+1};
        }
      }
      const known=Object.values(poems).find(p=>p.lines.some(line=>clean(line)===raw));
      return {id:task.scene,kind:known?'elsewhere':'open'};
    }
    return {...lesson,compare,excerpt};
  }
  if(typeof module!=='undefined'&&module.exports)module.exports=makeVerseLesson;
  else root.makeVerseLesson=makeVerseLesson;
})(typeof window!=='undefined'?window:globalThis);
