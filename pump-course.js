(function(){
  'use strict';
  const L=PumpLesson,F=LearningFeedback,log=F.create(L.title,L.tasks);
  const saved=L.sanitize(log.checkpoint.pump),state=pumpDemo.state;
  let current=saved.page,seen=new Set(saved.seen),example=saved.example,timer=0,ready=false;
  const $=id=>document.getElementById(id);
  const el=(tag,cls,html)=>{const n=document.createElement(tag);n.className=cls;n.innerHTML=html;return n;};
  const choiceHTML=(items,key)=>items.map((s,i)=>`<button type="button" data-choice="${key}" data-value="${i}" aria-pressed="false">${s}</button>`).join('');
  const header=document.querySelector('header');
  document.body.classList.add('pump-course');document.title=L.title+' · 马斯克的太空学校';
  header.before(el('nav','pump-topnav','<a href="index.html">← 好奇心小站</a><a href="courses.html?group=explore">马斯克的太空学校</a><a href="records.html">学习记录</a>'));
  header.querySelector('.eyebrow span').textContent='马斯克的太空学校 / 空气与机械';
  header.append(el('div','course-meta','<span>约 10–15 分钟</span><span>六年级可探索 · 衔接大气压强与做功</span><span>先判断 → 动手验证 → 独立迁移</span>'));
  const tabs=el('nav','pump-tabs','<button type="button" data-page="0">① 先判断</button><button type="button" data-page="1">② 原理与实验</button><button type="button" data-page="2">③ 换个情境</button>');
  tabs.setAttribute('aria-label','课程环节，可直接进入');header.after(tabs);
  const intro=el('section','pump-pane',`
    <div class="pump-intro-grid"><article class="pump-paper"><p class="pump-kicker">一筒空气，怎么挤进更“满”的轮胎？</p>
    <h2>刚开始下压，空气就能送进去吗？</h2><p>把手在顶端，气室与外界的绝对压力都是 <b>1</b>；轮胎内是 <b>2</b>。两只止回阀都已关上。</p>
    <svg class="pump-schematic" viewBox="0 0 500 225" role="img" aria-label="起始气室压力为1，轮胎压力为2，中间出气阀关闭">
    <rect x="40" y="42" width="165" height="137" rx="15" fill="#dceceb" stroke="#658c82" stroke-width="2"/><path d="M55 60H190M122 60V14M85 14H159" stroke="#486559" stroke-width="9"/><text x="122" y="116" text-anchor="middle" font-size="23" fill="#27483d">气室：1</text><path d="M205 146H297" stroke="#b78444" stroke-width="12"/><path d="M248 128V164" stroke="#38564a" stroke-width="8"/>
    <circle cx="375" cy="119" r="73" fill="#f0e5ce" stroke="#596661" stroke-width="15"/><text x="375" y="126" text-anchor="middle" font-size="22" fill="#27483d">轮胎：2</text><text x="250" y="208" text-anchor="middle" font-size="16" fill="#68796a">此刻出气阀关闭</text></svg>
    <p class="pump-fine">这里的“压力”指气体压强。绝对压力从真空算起；把外界压力记作 1，是为了方便比较。</p></article>
    <article class="pump-paper"><h2>先留一个自己的判断</h2><div class="pump-choices" id="prediction">${choiceHTML(L.predictions,'prediction')}</div>
    <label class="pump-note-label" for="prediction-reason">为什么？用一句话说说，也可以先留空。</label><textarea class="pump-note-input" id="prediction-reason" rows="2" maxlength="500" placeholder="我觉得……因为……"></textarea>
    <button type="button" class="p-action p-primary" id="save-prediction">留下判断，看解释</button><p class="pump-status" id="prediction-status" role="status"></p>
    <div class="pump-answer" id="prediction-answer" hidden><h3>先压缩，再送气</h3><p>刚下压时，筒内压力仍不够高。进气阀阻止空气逃回外界，出气阀也还关着。活塞继续压缩空气，筒压超过轮胎侧压力、足以顶开出气阀，空气才进入轮胎。</p><p>轮胎有压力并不意味着“永远进不去”：关键是<strong>哪一边压力更高</strong>，以及阀门允许哪个方向。</p></div>
    <div class="pump-row"><button type="button" class="p-action" id="go-experiment">直接看原理与实验 →</button></div><p class="pump-fine">不必答对才能继续。也可以先看讲解，再回来改判断；首次答案会保留。</p></article></div>`);
  const experiment=el('section','pump-pane',`
    <div class="pump-workguide"><p><b>先找压力差，再看阀门允许的方向。</b></p><p>点“下压一小段”，先看空气被压缩；继续下压，等出气阀打开。再往上拉，留意为什么没有立刻进气。也可以拖动把手或用滑杆。</p></div>`);
  const lab=document.querySelector('.lab'),note=document.querySelector('.teaching-note');
  const live=el('p','pump-live','');live.id='pump-live';document.querySelector('.slider-label').after(live);
  experiment.append(lab);
  experiment.append(el('section','pump-bridge',`
    <article><p class="pump-kicker">把过程连起来</p><h2>人提供能量，阀门管方向</h2>
    <ol><li><b>下压：</b>人对活塞做功。气体被压缩，压强升高；足够高时，空气流向轮胎。</li><li><b>回拉：</b>筒底残余空气先膨胀、降压；低于外界后，外界空气推动进气阀，补进来。</li><li><b>止回：</b>反向的压差把阀片压回阀座，阻止倒流。阀门不是根据“手在上拉还是下压”发号施令。</li></ol>
    <details class="pump-help" data-help-index="1" data-help-label="同位置对照示例"><summary>给我一个短示例：只改变起始胎压</summary>
    <p>两次都从把手顶端开始，下压到同一位置。先看胎压 2，再看胎压 3.5。图中定格的是到达此位置的动作瞬间。</p><div class="pump-row"><button class="p-action" type="button" id="compare-low">① 胎压 2，同位置</button><button class="p-action" type="button" id="compare-high">② 胎压 3.5，同位置</button></div>
    <p>低胎压这次已在送气；高胎压这次尚未送气。阀门看的是压差，<b>同一个把手位置不保证相同的阀门状态</b>。试着自己再多压一点，找到变化。</p></details></article>
    <article><p class="pump-kicker">把操作和解释放在一起</p><h2>你改变了什么？</h2><p class="pump-snapshot" id="experiment-snapshot"></p>
    <label class="pump-note-label" for="experiment-reason">记一句发现（可选）</label><textarea id="experiment-reason" class="pump-note-input" rows="3" maxlength="500" placeholder="我把……改成……，看到……，因为……"></textarea>
    <details class="pump-help" data-help-index="1" data-help-label="比较两边压力的提示"><summary>还没抓住原因，给我一点提示</summary><p>空气要进轮胎，就比较筒内和轮胎侧；空气要进气筒，就比较外界和筒内。然后看止回阀有没有允许这个方向。</p></details>
    <button type="button" class="p-action" id="save-experiment">收好这次观察</button><p class="pump-status" id="experiment-status" role="status"></p>
    <p class="pump-fine">操作过程自动保存在本设备。这里不会自动评判你的解释，也不把看过动画算作已经掌握。</p><button type="button" class="p-action p-primary" id="go-transfer">换个装置，自己判断 →</button></article>`));
  experiment.append(note);
  const transfer=el('section','pump-pane',`
    <div class="pump-intro-grid"><article class="pump-paper"><p class="pump-kicker">换了任务，原理还管用吗？</p><h2>这次，给收纳袋抽气</h2><p>希望空气从袋里出来，再排到室外。下面是一个时刻的读数；管道连好，但阀门方向需要你来选。</p>
    <svg class="pump-schematic" viewBox="0 0 500 200" role="img" aria-label="收纳袋、气室、外界依次相连，阀门方向尚未选择">
    <path d="M20 49Q20 35 35 35H118Q133 35 133 49L143 153Q143 168 125 168H28Q10 168 10 153Z" fill="#e3ebd9" stroke="#708773" stroke-width="2"/><path d="M25 46H119M26 55H118" stroke="#708773" stroke-width="3"/><text x="77" y="109" text-anchor="middle" font-size="20" fill="#344c40">收纳袋</text>
    <path d="M140 118H215M310 118H385" stroke="#b2b9a7" stroke-width="8"/><rect x="215" y="60" width="95" height="105" rx="14" fill="#d9e9e4" stroke="#708773" stroke-width="2"/><text x="262" y="120" text-anchor="middle" font-size="20" fill="#344c40">气室</text><circle cx="430" cy="118" r="47" fill="#f2e7ce" stroke="#b4aa8e" stroke-width="2"/><text x="430" y="125" text-anchor="middle" font-size="20" fill="#344c40">外界</text></svg>
    <table class="pump-table"><caption>同一时刻 · 绝对压力（kPa）</caption><thead><tr><th scope="col">收纳袋</th><th scope="col">气室</th><th scope="col">外界</th></tr></thead><tbody><tr><td>60</td><td>40</td><td>100</td></tr></tbody></table>
    <p class="pump-fine">kPa 是压强单位；只需比较大小。本题假定正向压差大于 2 kPa 时阀门打开，反向不通。忽略管道损失。</p>
    <details class="pump-help" data-help-index="2" data-help-label="抽气任务提示"><summary>需要一点提示</summary><p>先由“把空气移出袋子”确定单向阀方向，再比较两侧压力。外界压力大，也不能穿过禁止反向流动的阀门。</p></details></article>
    <article class="pump-paper"><h3>① 两只阀允许哪个方向？</h3><div class="pump-choices" id="route">${choiceHTML(L.routes,'route')}</div>
    <h3>② 在这组读数下，哪个阀能打开？</h3><div class="pump-choices" id="valve">${choiceHTML(L.valves,'valve')}</div>
    <label class="pump-note-label" for="transfer-reason">选一个阀，说说你比较了哪两边（可选）</label><textarea class="pump-note-input" id="transfer-reason" rows="2" maxlength="500" placeholder="我比较……和……；空气能／不能……因为……"></textarea>
    <button type="button" class="p-action p-primary" id="save-transfer">核对这次判断</button><p class="pump-status" id="transfer-status" role="status"></p>
    <details class="pump-help" id="transfer-answer" data-help-index="2" data-help-label="抽气任务完整推理"><summary>看完整推理</summary><p><b>方向：</b>袋子 → 气室 → 外界。袋侧压强 60 大于气室 40，差 20，大于开启需要的 2，所以袋侧进气阀打开。</p><p><b>外侧阀关着：</b>虽然外界 100 大于气室 40，但这只阀只允许气室 → 外界，不能反向进气。</p><p>接着下压活塞：气室压力超过袋侧时，袋侧阀阻止回流；继续升到超过外界 100 加上开启压差 2，外侧阀才打开，把空气排出去。</p></details></article></div>
    <div class="pump-synthesis"><h2>漂亮的共同点：换了目标，同一条因果链</h2><p>给轮胎打气，空气走“外界 → 气室 → 轮胎”；给袋子抽气，走“袋子 → 气室 → 外界”。</p><p><b>人做功改变气体状态，压差推动流动，单向阀决定可走的方向。</b>“充气”和“抽气”看起来相反，却能用同一种活塞与阀门配合解释。</p><p>如果去掉一个止回阀，回程会出现什么可能的倒流？可以只在心里想一想，再回到实验看那扇门为什么要关。</p></div>`);
  intro.id='pump-judgment';experiment.id='pump-experiment';transfer.id='pump-transfer';
  const panes=[intro,experiment,transfer];let previous=tabs;panes.forEach(p=>{p.tabIndex=-1;previous.after(p);previous=p;});
  document.querySelector('.attribution').remove();
  const records=el('details','pump-record-toggle','<summary>本课学习回看：首次答案、提示和自己的解释</summary><div id="pump-feedback"></div>');transfer.after(records);
  records.after(el('footer','pump-footer','<span id="offline-status">正在检查离线可用性…</span><span>进度在本设备保存 · <a href="records.html">学习记录</a></span><a href="https://april-zhu.com/colorfigures" target="_blank" rel="noopener">插图引擎 Colorfigures · April Zhu</a>'));
  const selected={prediction:-1,route:-1,valve:-1};
  const draftKeys=[['prediction-reason',0,'reason'],['experiment-reason',1,'reason'],['transfer-reason',2,'reason']];
  const choiceIndex={prediction:0,route:2,valve:2};
  function select(key,n){selected[key]=n;document.querySelectorAll(`[data-choice="${key}"]`).forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.value)===n));}
  Object.keys(selected).forEach(k=>{const n=log.records[choiceIndex[k]].draft[k];if(Number.isInteger(n)&&n>=0&&n<=2)select(k,n);});
  draftKeys.forEach(([id,i,k])=>{const v=log.records[i].draft[k];if(typeof v==='string')$(id).value=v.slice(0,500);$(id).addEventListener('input',()=>log.draft(i,{[k]:$(id).value}));});
  document.querySelectorAll('[data-choice]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.choice,n=Number(b.dataset.value);select(k,n);log.draft(choiceIndex[k],{[k]:n});}));
  function modelData(){const s=state;return {position:s.position,gas:s.gas,tireGas:s.tireGas,totalIn:s.totalIn,totalOut:s.totalOut,initialTire:s.initialTire,xr:s.xrT===1?1:0};}
  function persist(){clearTimeout(timer);timer=0;log.point({pump:{page:current,model:modelData(),seen:[...seen],example}});}
  function feedback(){$('pump-feedback').innerHTML=log.html();}
  records.addEventListener('toggle',()=>{if(records.open)feedback();});
  function helpOnce(i,label){if(!log.records[i].helps.some(h=>h.label===label))log.help(i,label);}
  function submit(i,answer,correct,reason){
    if(log.records[i].done)log.reopen(i);log.submit(i,answer,correct,reason);
    // Record answer exposure after capturing the attempt, before marking it complete.
    // A later correction must not look like an unaided attempt.
    if(i===0)helpOnce(0,'提交后显示压差讲解');
    if(i===2)helpOnce(2,'抽气任务完整推理');
    log.finish(i);feedback();persist();
  }
  function show(n,focus=false){
    if(current===1&&n!==1){pumpCancel();pm.stop(state);const spin=$('vspin');if(spin.getAttribute('aria-pressed')==='true')spin.click();document.querySelector('.zp')?.click();pumpUI.render();}
    current=n;panes.forEach((p,i)=>p.hidden=i!==n);tabs.querySelectorAll('[data-page]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.page)===n));
    if(ready){if(n===1){if(!log.records[0].first)log.help(0,'先看了原理与实验');log.help(1,'随课原理讲解');}persist();}
    if(n===1)pumpUI.render();if(focus){panes[n].focus({preventScroll:true});tabs.scrollIntoView({block:'start',behavior:'instant'});}
  }
  tabs.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>show(Number(b.dataset.page),true)));
  $('go-experiment').onclick=()=>show(1,true);$('go-transfer').onclick=()=>show(2,true);
  $('save-prediction').onclick=()=>{
    if(selected.prediction<0){$('prediction-status').textContent='先选一个判断，或直接进入原理与实验。';return;}
    submit(0,L.predictions[selected.prediction],selected.prediction===1,$('prediction-reason').value);
    $('prediction-answer').hidden=false;$('prediction-status').textContent=selected.prediction===1?'这个判断抓住了压差条件。首次答案已保留。':'先保留这次判断，再看下面的原因。改选也不会覆盖首次答案。';
  };
  if(log.records[0].first)$('prediction-answer').hidden=false;
  function snapshot(){return `把手位置 ${Math.round(state.position*100)}% · 气室容积 ${Math.round(state.volume*100)}% · 筒压 ${pm.pressure(state).toFixed(2)} · 胎压 ${pm.tirePressure(state).toFixed(2)} · 进气阀${state.inlet?'开':'关'} / 出气阀${state.outlet?'开':'关'}`;}
  function compare(p){example=true;log.help(1,'同位置对照示例');pumpReset(p);pumpReveal();pm.move(state,.4);pumpUI.render();lab.scrollIntoView({block:'start',behavior:'instant'});}
  $('compare-low').onclick=()=>compare(2);$('compare-high').onclick=()=>compare(3.5);
  $('save-experiment').onclick=()=>{submit(1,snapshot(),null,$('experiment-reason').value);$('experiment-status').textContent='已收好当前操作和解释；解释留给你们回看，不自动判“掌握”。';};
  $('save-transfer').onclick=()=>{
    if(selected.route<0||selected.valve<0){$('transfer-status').textContent='这次有两个判断：流向和当前开闭。各选一个再核对，也可以直接看完整推理。';return;}
    const correct=L.judgeTransfer(selected.route,selected.valve);
    submit(2,`方向：${L.routes[selected.route]}；此刻：${L.valves[selected.valve]}`,correct,$('transfer-reason').value);
    $('transfer-status').textContent=correct?'两个判断都成立。再对照推理，看看自己的理由是否也说清了。':'至少有一处需要再比较。下面的推理会把“流向”和“压差”分开讲。';
    $('transfer-answer').open=true;
  };
  document.querySelectorAll('[data-help-index]').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)helpOnce(Number(d.dataset.helpIndex),d.dataset.helpLabel);}));
  if(saved.model){Object.assign(state,saved.model);$('low').setAttribute('aria-pressed',state.initialTire===2);$('high').setAttribute('aria-pressed',state.initialTire===3.5);$('xrb').setAttribute('aria-pressed',state.xr===1);}
  let signature=JSON.stringify(modelData());const render=pumpUI.render;
  pumpUI.render=()=>{render();$('experiment-snapshot').textContent=snapshot();live.textContent=`筒内 ${pm.pressure(state).toFixed(2)} / 轮胎 ${pm.tirePressure(state).toFixed(2)} · 进气阀${state.inlet?'开':'关'}，出气阀${state.outlet?'开':'关'}`;if(['compression','delivery','expansion','intake'].includes(state.phase))seen.add(state.phase);
    const next=JSON.stringify(modelData());if(ready&&next!==signature){signature=next;clearTimeout(timer);timer=setTimeout(persist,300);}};
  show(current);feedback();pumpUI.render();ready=true;
  addEventListener('pagehide',()=>{if(timer)persist();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer)persist();});
  window.pumpCourse={log,show,get page(){return current;}};
})();
