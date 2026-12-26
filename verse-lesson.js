(function () {
  'use strict';
  const {title,tasks,poems,compare,excerpt,frames,focus,book,later,review,other,extra}=window.VerseLesson;
  const F=window.LearningFeedback, esc=F.esc;
  const $=selector=>document.querySelector(selector);
  const host=$('#lesson'), chapters=$('#chapters');
  let log=F.create(title,tasks);
  let page=log.checkpoint.page;
  if (!Number.isInteger(page)||page<0||page>tasks.length||(page===tasks.length&&log.index<tasks.length)) page=log.index;
  const oral='已口答或写在纸上',unsure='还没想起，先读原诗';
  const numerals=['一','二','三','四'];
  function motion(paused) {
    document.body.classList.toggle('paused',paused);
    $('#motion').textContent=paused?'播放画面':'暂停画面';
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function respectMotion() {motion(reduced.matches);$('#motion').hidden=reduced.matches;}
  respectMotion();
  reduced.addEventListener?.('change',respectMotion);
  $('#motion').onclick=()=>motion(!document.body.classList.contains('paused'));
  if(later) {
    $('#after-rain').textContent=later.text;
    $('.later').addEventListener('toggle',function(){
      if(this.open)log.help(later.index,'打开隔天换景题');
    });
    $('.later details').addEventListener('toggle',function(){
      if(this.open)log.help(later.index,'对照隔天换景题诗句');
    });
  }
  if(extra) {
    const panel=$('#extra');
    panel.hidden=true;
    $('.later').addEventListener('toggle',function(){
      if(this.open)renderExtra();
      panel.hidden=!this.open;
    });
  }
  $('#book').onclick=()=>book.pages.forEach(i=>log.help(i,'打开《'+book.name+'》字帖'));
  function go(i) {
    document.querySelectorAll('.later,.later details').forEach(el=>{el.open=false;});
    page=i;
    log.point({page});
    render();
    window.scrollTo(0,0);
    host.querySelector('h2')?.focus({preventScroll:true});
  }
  function nav() {
    chapters.innerHTML=tasks.map((t,i)=>`<button data-page="${i}" ${i===page?'aria-current="step"':''}>
      <span>${log.records[i].done?'✓':'0'+(i+1)}</span>${t.title}</button>`).join('')+
      (log.index===tasks.length?`<button data-page="4" ${page===4?'aria-current="step"':''}><span aria-hidden="true">↺</span>回看</button>`:'');
  }
  chapters.onclick=e=>{
    const btn=e.target.closest('[data-page]');
    if(btn)go(Number(btn.dataset.page));
  };
  function picture(view,caption) {
    $('#landscape').innerHTML=window.verseArt(view);
    $('#caption').textContent=caption;
  }
  function render() {
    nav();
    if(page===tasks.length) {summary();return;}
    const t=tasks[page],r=log.records[page];
    const reading=!!r.first&&!r.draft.$editing;
    host.innerHTML=`<article class="spread">
      <div class="leaf">
        <figure><div id="landscape"></div><figcaption id="caption"></figcaption></figure>
        <div id="controls"></div>
      </div>
      <div class="right">
        <div class="folio">第${numerals[page]}幕　/　${reading?'翻开诗笺':'先凭记忆'}</div>
        <h2 tabindex="-1">${t.context}</h2>
        <div id="panel"></div>
      </div>
    </article>`;
    if(reading)readPoem(t,r);
    else {picture(t.scene,t.caption);compose(t,r);}
  }
  function compose(t,r) {
    const panel=$('#panel');
    panel.innerHTML=`<div class="write">
      <label for="verse">我的题诗</label>
      <textarea rows="2" id="verse" maxlength="160" placeholder="写下想到的两句，也可以只写记得的部分。"></textarea>
      <label for="why">哪个字最贴这幅画？<small>选填</small></label>
      <input id="why" maxlength="240" placeholder="说说你在画里看见或听到了什么。">
      <p id="alert" role="alert"></p>
      <div class="actions"><button class="solid" id="reveal">${r.first?'保留修改':'写好了'}，翻开诗笺 →</button>
        <button id="hint"></button></div>
      <div id="clue" role="status"></div>
      <div class="bypass">${r.first?'<button id="cancel">返回上一次的诗笺</button>':'<button id="oral">已口答或写在纸上</button><button id="unsure">还没学过或想不起，先读</button>'}</div>
    </div>`;
    // The inputs are the only draft fields. Rebind on a new panel so one action saves once.
    F.watchDraft(panel,log,page);
    let level=[1,2].includes(r.draft.$level)?r.draft.$level:0;
    function clue() {
      $('#hint').textContent=level?'再看篇名':'给我一点线索';
      $('#hint').hidden=level===2;
      $('#clue').textContent=t.hints.slice(0,level).join(' ');
    }
    clue();
    $('#hint').onclick=()=>{
      level++;
      log.help(page,level===1?'情境线索':'篇名提示');
      log.draft(page,{$level:level});
      clue();
    };
    function reveal(mode) {
      const v=$('#verse').value.trim(),why=$('#why').value.trim();
      if(!v&&!mode) {
        $('#alert').textContent=r.first?'写下要修改的诗句，或返回上一次的诗笺。':'可以先写几个字。已经说过或想先读，也可以用下面的入口。';
        $('#verse').focus();return;
      }
      const last=r.attempts.at(-1);
      if(last&&last.answer===v&&last.explanation===why) {
        log.draft(page,{$editing:false});render();return;
      }
      if(r.done)log.reopen(page);
      if(mode===unsure)log.help(page,'先读原诗');
      log.submit(page,v||mode,null,why);
      if(mode&&v)log.note(page,mode+'，已保留写下的部分');
      log.help(page,'翻开诗笺');
      log.draft(page,{$editing:false});
      render();
    }
    $('#reveal').onclick=()=>reveal('');
    if(r.first)$('#cancel').onclick=()=>{log.draft(page,{$editing:false});render();};
    else {
      $('#oral').onclick=()=>reveal(oral);
      $('#unsure').onclick=()=>reveal(unsure);
    }
  }
  function lineHtml(str,poem) {
    const words=Object.keys(poem.words);
    // These labels are fixed editorial text, never user input.
    return str.split(new RegExp('('+words.join('|')+')','g')).map(word=>words.includes(word)?
      `<button class="word" aria-pressed="false">${word}</button>`:word).join('');
  }
  function feedback(attempt,match,t) {
    if([oral,unsure].includes(attempt.answer))return '读完全篇，找一处和画面相合的字。再试着把那两句连起来读。';
    if(match.kind==='same')return '两句用字和《'+poems[match.id].name+'》里的选句一致。哪个字能帮你认出原来的画？';
    if(match.kind==='variant')return poems[match.id].variant.note;
    if(match.kind==='check')return '与《'+poems[match.id].name+'》里的选句只差一个字。去掉标点数到第 '+match.position+' 个，本页写作“'+match.word+'”。可按手里的课本复核。';
    if(match.kind==='elsewhere')return '诗句能在本课找到。'+other[tasks.indexOf(t)];
    return '也可以选别的诗。先用课本核对原句，再指给同伴看，哪一处词和眼前的景物、时刻或心情相合。';
  }
  function changeScene(change,r) {
    const {prompt,options}=change;
    const panel=$('#change');
    panel.innerHTML=`<h3>换个条件试试 <small>可选 · 对读时略去标点</small></h3><p>${prompt}</p>
      <div class="choices">${options.map(([k,start],i)=>`<button data-pick="${i}">${excerpt(k,start)}</button>`).join('')}</div>
      <p id="response" role="status"></p>`;
    function choose(i) {
      panel.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.pick)===i)));
      $('#response').textContent=options[i][2];
    }
    if(Number.isInteger(r.draft.$pick)&&options[r.draft.$pick])choose(r.draft.$pick);
    panel.onclick=e=>{
      const btn=e.target.closest('[data-pick]');
      if(!btn)return;
      const i=Number(btn.dataset.pick);
      if(r.draft.$pick===i)return;
      if(!Number.isInteger(r.draft.$pick))log.note(page,'换条件时首次选择了“'+btn.textContent+'”');
      log.draft(page,{$pick:i});
      choose(i);
    };
  }
  function readPoem(t,r) {
    const attempt=r.attempts.at(-1),match=compare(page,attempt.answer);
    const selected=t.books.includes(r.draft.$poem)?r.draft.$poem:match.id;
    const next=log.records.every((x,i)=>x.done||i===page);
    $('#panel').innerHTML=`<section id="reading">
      <div class="booktabs">${t.books.length===1?'':t.books.map(k=>`<button data-poem="${k}">${poems[k].lens}</button>`).join('')}</div>
      <div id="poem"></div>
      <div id="gloss" role="status"></div>
    </section>`;
    $('.spread').insertAdjacentHTML('afterend',`<div class="compare">
        <div><h3>我留下的诗句</h3><p class="myline">${esc(attempt.answer)}</p>
          ${attempt.explanation?`<p>${esc(attempt.explanation)}</p>`:''}
          <p class="check">${feedback(attempt,match,t)}</p></div>
        <div><h3 id="model-title">我会这样配</h3><p id="model"></p><p id="contrast"></p></div>
      </div>
      ${t.change?'<section id="change"></section>':''}
      <div class="actions finish"><button id="revise">再改一改</button>
        <button class="solid" id="next">${next?'收好，看看四幅画':'收好，去下一幕'} →</button></div>`);
    if(t.change)changeScene(t.change,r);
    function select(k) {
      const poem=poems[k];
      document.querySelectorAll('[data-poem]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.poem===k)));
      $('#poem').innerHTML=`<h3>${lineHtml(poem.name,poem)}</h3><div class="byline">${poem.by}　·　${poem.book}</div>`+
        poem.lines.map((s,i)=>`<p class="${i===poem.pair?'ink':''}">${lineHtml(s,poem)}</p>`).join('');
      $('#model-title').textContent=(t.targets&&!t.targets.includes(k))?'换幅画再读':'我会这样配';
      $('#model').textContent=poem.model;
      $('#contrast').textContent=poem.contrast;
      $('#gloss').textContent='点有虚线的字，读注释、看画面。';
      const choices=frames[k]||[];
      $('#controls').innerHTML=choices.map(([id,label])=>`<button data-view="${id}">${label}</button>`).join('');
      function show(view,caption) {
        picture(view,caption);
        document.querySelectorAll('[data-view]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.view===view)));
      }
      show(k,poem.caption);
      $('#controls').onclick=e=>{
        const frame=choices.find(([id])=>id===e.target.dataset.view);
        if(!frame)return;
        show(frame[0],frame[2]);
        $('#poem').querySelectorAll('.word').forEach(el=>el.setAttribute('aria-pressed','false'));
        $('#gloss').textContent='对照这幅画，哪几个字写了眼前的景象？点一点诗里的字。';
      };
      $('#poem').onclick=e=>{
        const b=e.target.closest('.word');
        if(!b)return;
        const word=b.textContent;
        document.querySelectorAll('.word').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
        $('#gloss').textContent=word+'　·　'+poem.words[word];
        const frame=choices.find(([id])=>id===focus[word]);
        if(frame)show(frame[0],frame[2]);
        log.help(page,'点读「'+word+'」');
      };
    }
    select(selected);
    $('.booktabs').onclick=e=>{
      const k=e.target.dataset.poem;
      if(!t.books.includes(k))return;
      log.draft(page,{$poem:k});
      select(k);
    };
    $('#revise').onclick=()=>{log.draft(page,{$editing:true,$poem:''});go(page);};
    $('#next').onclick=()=>{
      if(!r.done)log.finish(page);
      const after=log.records.findIndex((x,i)=>!x.done&&i>page);
      go(after>=0?after:log.index);
    };
  }
  function renderExtra() {
    // Optional review has a separate checkpoint; the four original attempts stay intact.
    const saved=log.checkpoint.extra;
    const valid=saved&&Array.isArray(saved.order)&&saved.order.length===extra.length&&
      new Set(saved.order).size===extra.length&&saved.order.every(i=>Number.isInteger(i)&&extra[i])&&
      Number.isInteger(saved.at)&&saved.at>=0&&saved.at<extra.length;
    const state=valid?saved:{order:extra.map((_,i)=>i),at:0};
    if(!valid) {
      for(let i=extra.length-1;i>0;--i){
        const j=Math.floor(Math.random()*(i+1));
        [state.order[i],state.order[j]]=[state.order[j],state.order[i]];
      }
      log.point({extra:state});
    }
    const task=extra[state.order[state.at]],poem=poems[task.id];
    const answer=$('#extra-answer'),result=$('#extra-result'),reveal=$('#extra-reveal'),next=$('#extra-next');
    $('#extra-count').textContent='无题画　'+(state.at+1)+' / '+extra.length;
    $('#extra-task').textContent=task.prompt;
    answer.value=typeof state.answer==='string'?state.answer:'';
    answer.oninput=()=>log.point({extra:{...state,answer:answer.value}});
    function show(shown) {
      answer.readOnly=shown;
      result.hidden=next.hidden=!shown;
      reveal.hidden=shown;
      if(shown) {
        // A standalone SVG keeps the gradients independent from the main illustration.
        $('#extra-picture').src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(window.verseArt(task.view));
        $('#extra-line').textContent=poem.lines[task.pair];
        $('#extra-by').textContent=poem.by+'《'+poem.name+'》';
        $('#extra-note').textContent=task.why;
      }
      next.textContent=state.at+1===extra.length?'重新洗牌':'再抽一张 →';
    }
    show(state.shown===true);
    reveal.onclick=()=>{
      const i=tasks.findIndex(t=>t.books.includes(task.id));
      log.note(i,'无题画 · '+task.prompt+'　'+(answer.value.trim()||'未填写，直接对照'));
      log.help(i,'查看无题画参考');
      log.point({extra:{...state,answer:answer.value,shown:true}});
      show(true);
      next.focus({preventScroll:true});
    };
    next.onclick=()=>{
      log.point({extra:state.at+1<extra.length?{order:state.order,at:state.at+1}:null});
      renderExtra();
      $('#extra-task').focus();
    };
  }
  function summary() {
    host.innerHTML=`<section id="summary"><div class="folio">四幅画　/　回看</div>
      <h2 tabindex="-1">诗里有哪一个字，换掉就不像了？</h2>
      <p>以后碰到情境填诗，先圈出题里不能漏的条件。把想到的诗读回画面，指一指哪个字对上了。两组都像，就换掉一个条件试一试。</p>
      <div class="strip">${tasks.map((t,i)=>`<button data-back="${i}"><b>${t.title} ↗</b>${review[i]}</button>`).join('')}</div>
      <details><summary>看我的首答和修改</summary>${log.html()}</details>
      <button class="solid" id="restart">换张空白诗笺，再来一轮</button></section>`;
    document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>go(Number(b.dataset.back)));
    $('#restart').onclick=()=>{
      log=F.create(title,tasks,true);
      go(0);
    };
  }
  render();
})();
