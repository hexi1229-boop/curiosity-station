/* Optional proof panels for the five recent maths lessons; no answer gates. */
(function(root){
  'use strict';
  const label='展开完整推理';
  const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function html(log,index,content,prompt){return '<p class="proof-observe"><b>先观察一处变化：</b>'+esc(prompt)+'</p><details class="lesson-proof" data-lesson-proof'+(log.checkpoint.proofPanels?.[index]===true?' open':'')+'><summary>需要时展开完整推理</summary><div class="proof">'+content+'</div></details>';}
  function bind(host,log,index){const panel=host.querySelector('[data-lesson-proof]');if(!panel)return;let previous=panel.open;panel.addEventListener('toggle',()=>{if(panel.open===previous)return;previous=panel.open;if(panel.open&&!log.records[index].helps.some(h=>h.label===label))log.help(index,label);log.point({proofPanels:{...log.checkpoint.proofPanels,[index]:panel.open}});});}
  function workbench(log,index){const text='打开工作台（含观察数据）';if(!log.records[index].helps.some(h=>h.label===text))log.help(index,text);}
  const api={html,bind,workbench};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LessonProof=api;
})(typeof window!=='undefined'?window:globalThis);
