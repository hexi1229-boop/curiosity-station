'use strict';
(function(){
  const host=document.querySelector('#word-task'),L=window.WordChoiceLesson,F=window.LearningFeedback;
  if(!host||!L||!F)return;
  const esc=F.esc;
  let log=F.create(L.title,L.tasks),state=L.sanitizeState(log.checkpoint.wordchoice),view=Math.min(log.index,3);
  const word=id=>L.words.find(w=>w.id===id)?.text||'暂未选择';
  const evidence=(ids,rows)=>ids.map(id=>rows.find(r=>r.id===id)?.text||rows.find(r=>r.id===id)?.label).filter(Boolean).join('；')||'未选依据';
  function save(){log.point({wordchoice:state});}
  function message(text){const el=host.querySelector('.word-message');if(el)el.textContent=text;}
  function go(index){if(index>log.index)return;view=index;render(true);}
  function input(id,key,index){
    const el=host.querySelector('#'+id);if(!el)return;
    el.value=state[key];el.disabled=log.records[index].done;
    el.addEventListener('input',()=>{state[key]=el.value.slice(0,800);log.draft(index,{[id]:state[key]});save();});
  }
  function field(id,label){return '<label class="word-field" for="'+id+'">'+label+'<textarea id="'+id+'" rows="2" maxlength="800" placeholder="一句话就好；暂时说不清也可以先留空。"></textarea></label>';}
  function wordButtons(key,locked=false){return '<div class="word-options" role="group" aria-label="选择词语">'+L.words.map(w=>'<button data-word="'+w.id+'" aria-pressed="'+(state[key]===w.id)+'"'+(locked?' disabled':'')+'>'+w.text+'</button>').join('')+'</div>';}
  function choices(key,rows,locked=false){return '<div class="word-evidence" role="group" aria-label="选择支持判断的材料">'+rows.map(r=>'<button data-evidence="'+r.id+'" aria-pressed="'+state[key].includes(r.id)+'"'+(locked?' disabled':'')+'>'+esc(r.text||r.label+'：'+r.after)+'</button>').join('')+'</div>';}
  function bindChoices(key){host.querySelectorAll('[data-evidence]').forEach(button=>button.onclick=()=>{const id=button.dataset.evidence;state[key]=state[key].includes(id)?state[key].filter(x=>x!==id):[...state[key],id];button.setAttribute('aria-pressed',String(state[key].includes(id)));save();});}
  function help(index,label,body){return '<details class="word-help" data-help="'+esc(label)+'"><summary>'+esc(label)+'</summary><p>'+body+'</p></details>';}
  function bindHelp(index){host.querySelectorAll('[data-help]').forEach(el=>el.addEventListener('toggle',()=>{if(el.open)log.help(index,el.dataset.help);}));}
  function snapshot(index){const r=log.records[index];return r.first?'<div class="word-snapshot"><strong>第一次的想法已经留住</strong><span>'+esc(r.first.answer)+'</span>'+(r.first.explanation?'<p>'+esc(r.first.explanation)+'</p>':'')+'</div>':'';}
  function shell(title,body){host.innerHTML='<section class="word-card"><h2 tabindex="-1">'+title+'</h2>'+body+'<p class="word-message" role="status" aria-live="polite"></p></section>';}
  function dictionary(){return '<div class="word-map">'+L.words.map(w=>'<article><h3>'+w.text+'</h3><b>'+esc(w.focus)+'</b><p>'+esc(w.note)+'</p><small>'+esc(w.example)+'</small></article>').join('')+'</div>';}
  function coldAnswer(){return '我选“'+word(state.coldWord)+'”；原文依据：'+evidence(state.coldEvidence,L.cold.evidence);}
  function cold(){
    const r=log.records[0];
    shell('先不查词义，走进这段文字',
      '<div class="word-paper"><h3>'+L.cold.title+'</h3><span class="word-note">本课原创短文 · 全文</span>'+L.cold.paragraphs.map(p=>'<p>'+esc(p)+'</p>').join('')+'</div>'+
      '<p>如果把“这里的海真大”换成“这里的海面真＿＿”，你想先试哪个词？</p>'+wordButtons('coldWord',r.done)+
      '<p>再点一句或几句原文：是什么让你这样选？</p>'+choices('coldEvidence',L.cold.evidence,r.done)+
      field('cold-reason','我想突出什么？这句原文怎样支持我？')+
      (!r.done?'<div class="word-actions"><button class="primary" id="cold-save">'+(r.first?'保存修改，再对照':'留住我的判断')+'</button><button id="cold-skip">暂时拿不准，先看怎样比较</button></div>':'')+
      snapshot(0)+(r.first?'<div class="word-response"><h3>先别急着找“唯一正确词”</h3><p>“辽阔”“广阔”都能表现海面的大。后文从小船写到黑点，再写到水天相接，尤其突出了向远处展开的感觉。“宽阔”也可写水面；“壮阔”则把雄伟的感受带进来，需要看整段能否支撑这种着眼点。</p><p>“运鱼车并排驶过”说明的是码头道路，不能直接拿来证明海面的特点。找依据时，先确认它写的还是同一个对象。</p><p>末尾的“再看一眼”能支持留恋、愿意停留；单凭这些话，还不能断定作者有“征服大海”等更具体的心愿。</p></div><div class="word-actions"><button class="primary" id="cold-next">去换词比较</button></div>':'')
    );
    input('cold-reason','coldReason',0);bindChoices('coldEvidence');
    host.querySelectorAll('[data-word]').forEach(button=>button.onclick=()=>{state.coldWord=button.dataset.word;host.querySelectorAll('[data-word]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));save();});
    const submit=skip=>{
      if(!skip&&!state.coldWord){message('先试选一个词，或点“暂时拿不准”。');return;}
      log.submit(0,skip?'暂时拿不准；'+coldAnswer():coldAnswer(),null,state.coldReason);
      log.help(0,'首答后对照选词与原文依据');save();render();
      host.querySelector('.word-response')?.scrollIntoView({block:'nearest'});
    };
    host.querySelector('#cold-save')?.addEventListener('click',()=>submit(false));
    host.querySelector('#cold-skip')?.addEventListener('click',()=>submit(true));
    host.querySelector('#cold-next')?.addEventListener('click',()=>{if(!r.done){if(L.isRevision(r.attempts.at(-1),coldAnswer(),state.coldReason))log.submit(0,coldAnswer(),null,state.coldReason);log.finish(0,'已对照，继续比较');}go(1);});
  }
  function sea(){return '<svg viewBox="0 0 720 150" role="img" aria-label="同一海面两种观察：平远的水天线与有力量的浪头。文字才是判断依据。"><rect width="720" height="150" fill="#e4efeb"/><path d="M0 65H720V150H0Z" fill="#b6d0cb"/><path d="M0 65H720" stroke="#6e9792"/><g class="calm" fill="none" stroke="#6d9893" stroke-width="2"><path d="M50 100q60 -10 120 0m65 22q60 -12 120 0m70 -25q80 -9 160 0"/><path d="M310 78h20l-6 5h-8Z" fill="#547a77"/><path d="M520 68h6" stroke-width="3"/></g><g class="surf" fill="#4f8784" stroke="#f4faf6" stroke-width="4"><path d="M0 120Q55 120 80 82Q120 35 135 87Q108 75 104 105Q110 125 160 125Q205 125 235 80Q280 25 296 82Q267 71 264 103Q280 130 330 125L330 150H0Z"/><path d="M340 119Q400 125 432 85Q475 30 490 88Q460 75 460 108Q490 128 540 120Q605 110 640 78Q675 42 695 96L720 150H340Z"/></g></svg>';}
  function updateLab(){
    const w=L.words.find(w=>w.id===state.labWord),s=L.scenes[state.labScene];
    const lab=host.querySelector('.word-lab');lab.dataset.scene=state.labScene;
    host.querySelector('#lab-word').textContent=w.text;
    host.querySelector('#lab-line').textContent=s.line;
    host.querySelector('#lab-cue').textContent='对应的原句：'+s.cue;
    host.querySelector('#lab-reading').textContent=L.comparison(state.labScene,state.labWord);
    host.querySelectorAll('[data-word]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.word===state.labWord)));
    host.querySelectorAll('[data-scene]').forEach(b=>{if(b.tagName==='BUTTON')b.setAttribute('aria-pressed',String(b.dataset.scene===state.labScene));});
  }
  function lab(){
    const r=log.records[1];
    shell('同一片海，词语把目光带向哪里？',
      '<div class="word-response"><h3>先看一个短示例</h3><p>“桥面＿＿，两辆车可以从容交会。”后半句让我们注意桥面够不够宽，“宽阔”就很贴切。方法不是背“桥面＝宽阔”，而是看后文在强调什么。</p></div>'+dictionary()+
      '<p><strong>轮到你换着看。</strong>词语可以换，后文也可以换。下面的比较会同步更新。</p>'+wordButtons('labWord')+
      '<div class="word-options word-scene-switch" role="group" aria-label="更换后文">'+Object.entries(L.scenes).map(([id,s])=>'<button data-scene="'+id+'" aria-pressed="'+(state.labScene===id)+'">'+s.name+'</button>').join('')+'</div>'+
      '<div class="word-lab" data-scene="'+state.labScene+'">'+sea()+'<div class="word-lab-caption"><p class="word-sentence">眼前，是一片<mark id="lab-word"></mark>的海面。</p><p id="lab-line"></p><p id="lab-cue" class="word-cue"></p><p id="lab-reading" class="word-reading" role="status" aria-live="polite"></p></div></div>'+
      field('lab-reason','我换了什么？哪几个字让感受变了？')+
      help(1,'需要一点比较提示','先只换词，读出着眼点；再只换后文，找支持这个词的字句。一次只改一处，更容易发现差别。')+
      '<p class="word-note">四个词不是互不重叠的四个格子。“更贴切”取决于对象、上下文与想强调的意思。没有必须点满几次的要求。</p>'+
      '<div class="word-actions"><button class="primary" id="lab-next">'+(r.done?'回到校园通知':'留住这次比较，换个场景')+'</button></div>'
    );
    updateLab();input('lab-reason','labReason',1);bindHelp(1);
    function change(key,value){state[key]=value;const choice=state.labScene+':'+state.labWord;if(!state.labSeen.includes(choice)){state.labSeen.push(choice);log.note(1,'亲手比较：'+L.scenes[state.labScene].name+' / '+word(state.labWord));}log.help(1,r.done?'完成后回看词语比较':'词语与上下文同步讲解');save();updateLab();}
    host.querySelectorAll('[data-word]').forEach(b=>b.onclick=()=>change('labWord',b.dataset.word));
    host.querySelectorAll('button[data-scene]').forEach(b=>b.onclick=()=>change('labScene',b.dataset.scene));
    host.querySelector('#lab-next').onclick=()=>{if(!r.done){log.submit(1,'停在：'+L.scenes[state.labScene].name+' / '+word(state.labWord)+'；亲手比较过 '+state.labSeen.length+' 种组合',null,state.labReason);log.finish(1,state.labSeen.length?'已留比较记录':'未操作比较，先继续');save();}go(2);};
  }
  function transferAnswer(){return '通道更'+word(state.transferA)+'，阅读的天地更'+word(state.transferB)+'；依据：'+evidence(state.transferEvidence,L.transfer.rows);}
  function select(id,key,label,locked){return '<label for="'+id+'">'+label+'<select id="'+id+'"'+(locked?' disabled':'')+'><option value="">先选择</option>'+L.words.map(w=>'<option value="'+w.id+'"'+(state[key]===w.id?' selected':'')+'>'+w.text+'</option>').join('')+'</select></label>';}
  function transfer(){
    const r=log.records[2];
    shell('不看词义卡，读一份新通知',
      '<div class="word-paper"><h3>'+L.transfer.title+'</h3><p>'+L.transfer.intro+'</p><span class="word-note">本课原创 · 数据只属于这份任务材料</span></div>'+
      '<div class="word-table-wrap"><table class="word-table"><caption>改造前后记录</caption><thead><tr><th scope="col">项目</th><th scope="col">之前</th><th scope="col">现在</th></tr></thead><tbody>'+L.transfer.rows.map(row=>'<tr><th scope="row">'+row.label+'</th><td>'+row.before+'</td><td>'+row.after+'</td></tr>').join('')+'</tbody></table></div>'+
      '<p>校刊想概括变化：“通道更＿＿，阅读的天地更＿＿。”分别试一个词，再从表里点出依据。</p><div class="word-row">'+select('transfer-a','transferA','通道更……',r.done)+select('transfer-b','transferB','阅读的天地更……',r.done)+'</div>'+choices('transferEvidence',L.transfer.rows,r.done)+
      field('transfer-reason','哪条信息支持你的选词？这份通知想让同学知道什么？')+
      (!r.done?help(2,'卡住了，再看一条提示','先分清真实通行空间和比喻的“阅读天地”。表中哪一项真的变宽了？哪几项改变的是活动与选择？再看通知开头和参加方式。')+'<div class="word-actions"><button class="primary" id="transfer-save">'+(r.first?'留住修改，再对照':'留住我的独立判断')+'</button><button id="transfer-skip">暂时说不清，先如实记录</button></div>':'')+
      snapshot(2)+(r.first?'<div class="word-response"><h3>对照材料，而不是只对一个词</h3><p>'+L.transfer.reference+'</p><p>'+L.transfer.purpose+'</p><p class="word-note">这是参考读法。网页没有自动评定你的解释；可以修改，也可以记下仍不确定的地方。</p></div>'+(r.done?'<div class="word-actions"><button class="primary" id="show-result">查看这次记录</button></div>':'<div class="word-actions"><button class="primary" data-finish="已对照，认为依据说清了">我对照过，先收好</button><button data-finish="对照后仍需帮助">还需帮助，也先收好</button></div>'):'')
    );
    for(const [id,key] of [['transfer-a','transferA'],['transfer-b','transferB']])host.querySelector('#'+id).onchange=event=>{state[key]=event.target.value;save();};
    input('transfer-reason','transferReason',2);bindChoices('transferEvidence');bindHelp(2);
    function submit(skip){if(!skip&&(!state.transferA||!state.transferB)){message('两处都试选一下，或点“暂时说不清”如实记录。');return;}log.submit(2,(skip?'暂时说不清；':'')+transferAnswer(),null,state.transferReason);log.help(2,'提交后查看参考读法');save();render();host.querySelector('.word-response')?.scrollIntoView({block:'nearest'});}
    host.querySelector('#transfer-save')?.addEventListener('click',()=>submit(false));
    host.querySelector('#transfer-skip')?.addEventListener('click',()=>submit(true));
    host.querySelectorAll('[data-finish]').forEach(button=>button.onclick=()=>{if(L.isRevision(r.attempts.at(-1),transferAnswer(),state.transferReason))log.submit(2,transferAnswer(),null,state.transferReason);log.finish(2,button.dataset.finish);save();view=3;render(true);});
    host.querySelector('#show-result')?.addEventListener('click',()=>{view=3;render(true);});
  }
  function finish(){
    host.innerHTML='<section class="word-complete"><h2 tabindex="-1">今天留住一个办法</h2><p><strong>看对象 → 看上下文 → 比较侧重点 → 回到原句说依据。</strong></p><p>词语有交叠，合理选择可能不止一个；作者的用意也要从整段、整份材料中寻找依据。</p><p class="word-note">已收好的是本次过程，不是“已经掌握”的证书。以后换一段新文字，再看看这个办法还用不用得上。</p><div class="word-actions"><a href="courses.html?group=school&amp;subject=语文">回到语文课程</a><a href="poememotion.html">接着看：景物与诗人心情</a><a href="records.html">查看或导出学习记录</a><button id="word-restart">另开一次，保留旧记录</button></div></section>'+log.html();
    host.querySelector('#word-restart').onclick=()=>{log=F.create(L.title,L.tasks,true);state=L.sanitizeState({});view=0;save();render(true);};
  }
  function render(focus=false){
    document.querySelectorAll('.word-nav [data-go]').forEach(b=>{const n=Number(b.dataset.go);b.disabled=n>log.index;if(n===view)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
    if(view===0)cold();else if(view===1)lab();else if(view===2)transfer();else finish();
    if(view===1&&!log.records[1].done)log.help(1,'短示例与四词侧重点');
    if(focus)host.querySelector('h2')?.focus();
  }
  document.querySelectorAll('.word-nav [data-go]').forEach(button=>button.onclick=()=>{const index=Number(button.dataset.go);if(index<=log.index){if(index<log.index)log.help(index,'回看已完成环节');go(index);}});
  render();
})();
