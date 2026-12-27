(function (root) {
  'use strict';
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = require('./yinghua-time');
    return;
  }
  const T=root.YinghuaTime, G=root.YinghuaGuides;
  if(!T||!G||!root.LearningFeedback||!document.getElementById('sound')){
    document.getElementById('stage').textContent='挑战资源没有加载完整，请联网刷新。本机已有进度会保留。';
    return;
  }
  const {total, group, title, rounds, position, valid} = T;
  const num = n => String(n).padStart(2, '0');
  const Q = root.YinghuaQuestions, F = root.LearningFeedback;
  const $ = s => document.querySelector(s);
  const stage = $('#stage');
  let log = F.create(title, rounds), run = log.checkpoint.timed;
  let timer, shown, wake, study;
  const labels = ['未核对','独立做对','需要订正','未完成'];
  const ids = fn => Array.from({length:total}, (_, i) => fn(i)).join('');
  const svg = (view, label, shapes) => `<svg class="diagram" viewBox="0 0 ${view}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">${shapes}</g></svg>`;
  const dot = (x,y,r=4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor"/>`;
  const txt = (x,y,s) => `<text x="${x}" y="${y}">${s}</text>`;
  const path = (d,fill='none') => `<path d="${d}" fill="${fill}"/>`;
  const green = '#98d5b6', amber = '#ffda79';
  const figures = {
    court: svg('400 275','活动场边界及内侧防滑带。图上长 7.5 厘米、宽 4.5 厘米，实际带宽 1.5 米。',
      path('M27 41H327V221H27Z',green) + path('M42 56H312V206H42Z','#fffdf6') +
      txt(177,27,'图上 7.5 cm') + '<text transform="translate(351 131) rotate(90)">图上 4.5 cm</text>' +
      path('M175 212V238H122') + txt(192,259,'实际宽 1.5 m')),
    sail: svg('400 270','A 左上、B 右上、C 右下、D 左下。E 在上边，F 在右边。黄色三角形为照亮区域。',
      path('M58 35H338V235H58Z') + path('M58 235L178 35L338 115Z',amber) +
      txt(44,32,'A')+txt(354,32,'B')+txt(354,243,'C')+txt(43,245,'D')+txt(178,23,'E')+txt(355,119,'F')+
      txt(118,23,'6')+txt(319,79,'4')+txt(198,261,'14')+txt(31,138,'10')),
    grid: svg('370 268','四列三行。以左下角 S 为坐标原点，每格长一单位。右上角为 T。从 (2,1) 到 (3,1) 的这一条边封闭。',
      path('M49 30H321V234H49Z M117 30V234M185 30V234M253 30V234 M49 98H321M49 166H321') +
      '<path d="M185 166H253" stroke="#b44222" stroke-width="5" stroke-dasharray="7 5"/>' +
      '<path d="M207 154L231 178M207 178L231 154" stroke="#b44222" stroke-width="5"/>' +
      dot(49,234,6)+dot(321,30,6)+dot(185,166)+dot(253,166)+txt(28,247,'S')+txt(343,29,'T')),
    leaf: svg('360 284','A 在左上，C 在右下。两段弧连接右上角 B 和左下角 D。绿色区域为两弧之间的叶片。',
      path('M73 34H289V250H73Z') + path('M289 34A216 216 0 0 1 73 250A216 216 0 0 1 289 34Z',green) +
      txt(56,32,'A')+txt(305,32,'B')+txt(305,259,'C')+txt(56,259,'D')+txt(180,25,'12 cm')),
    tank: svg('404 268','水量折线图。起初 24 升，第 4 分钟末 84 升，第 8 分钟末 60 升。两段都是直线。',
      path('M51 32V220H379 M370 214L379 220L370 226 M45 41L51 32L57 41') +
      '<path d="M51 52H195V220M51 100H339V220" stroke="#98a9a6" stroke-dasharray="5 5"/>' +
      '<path d="M51 172L195 52L339 100" stroke="#13816e" stroke-width="5"/>' +
      dot(51,172)+dot(195,52)+dot(339,100)+txt(70,22,'水量 / 升')+txt(30,59,'84')+
      txt(30,107,'60')+txt(30,178,'24')+txt(46,244,'0')+txt(195,244,'4')+txt(339,244,'8')+txt(264,262,'时间 / 分钟')),
    angle: svg('360 300','B、A、D 依次在同一直线上。BP 和 CP 分别平分 B 角和 C 角，两线相交于 P。',
      path('M271.35 31.78L50 261H284L219.95 85.02 M50 261L195.68 199.16L284 261') +
      path('M244.26 59.84A35 35 0 0 1 231.92 117.90') +
      txt(201,80,'A')+txt(36,279,'B')+txt(298,279,'C')+txt(285,30,'D')+txt(196,187,'P')+txt(295,97,'116°')),
    canvas: svg('400 285','B 在左下，C 在右下，D 在 BC 上，E 在 AD 上。绿色区域为三角形 ACE。',
      path('M40 234L232 34L360 234Z M232 34L168 234 M40 234L184 184') + path('M232 34L360 234L184 184Z',green) +
      txt(232,24,'A')+txt(29,255,'B')+txt(371,255,'C')+txt(168,258,'D')+txt(169,178,'E')+
      txt(156,147,'36')+txt(233,224,'18'))
  };

  function question(q) {
    const table = q.data ? '<table>' + q.data.map((row,i) => {
      const cell = i ? 'td' : 'th';
      return '<tr>' + row.split('|').map(s=>`<${cell}>${s}</${cell}>`).join('') + '</tr>';
    }).join('') + '</table>' : '';
    const drawing = figures[q.figure] || '';
    return `<div class="problem ${q.figure?'visual':''}"><div class="words"><p>${q.text}</p>${table}<p class="ask">${q.ask}</p></div>${drawing}</div>`;
  }

  function clockFace() {
    return `<svg viewBox="0 0 360 360" aria-hidden="true" class="dial">
      <circle cx="180" cy="180" r="155" fill="#103f39" stroke="#7bafa2" stroke-width="1.4"/>
      <circle cx="180" cy="180" r="121" fill="none" stroke="#47756b" stroke-dasharray="2 6"/>
      ${ids(i=>`<path transform="rotate(${i*15} 180 180)" d="M180 35V${i%3?45:55}" stroke="${i%3?'#83b5a7':'#ffdc79'}" stroke-width="${i%3?3:6}"/>`)}
      <path d="M180 61A119 119 0 0 1 283 239L180 180Z" fill="#285e53"/>
      <path d="M180 61A119 119 0 0 1 283 239" stroke="#ffda79" stroke-width="5" fill="none"/>
      <g stroke-linecap="round"><path d="M112 142L180 180" stroke="#fff7df" stroke-width="11"/>
      <path d="M180 180L280 121" stroke="#ffda79" stroke-width="7"/></g>
      <circle cx="180" cy="180" r="10" fill="#ffda79" stroke="#103f39" stroke-width="4"/>
      <text x="180" y="239" text-anchor="middle" font-size="23" letter-spacing="2" fill="#fff9e8">05:00</text>
    </svg>`;
  }
  const restart = '<button data-action="restart" class="quiet">重新开一场</button>';
  function landing() {
    shown = 'home';
    soundLabel();
    stage.innerHTML = `<section class="hero">
      <div><span class="kicker">好奇心小站　/　原创模拟</span>
      <h1>英华大屏<br>限时数学挑战</h1>
      <p>桌上放好纸和笔，按题号留下你的思路。<br>每题独占屏幕 5 分钟，到时自动换题。</p></div>${clockFace()}</section>
      <section class="setup"><fieldset><legend>选择节奏</legend>
        <label><input type="radio" name="pace" value="full" checked><span>连续 24 题<small>120 分钟 · 全程不间断</small></span></label>
        <label><input type="radio" name="pace" value="split"><span>分 3 轮完成<small>每轮 8 题 · 40 分钟，轮间可休息</small></span></label>
      </fieldset><button class="go" data-action="start">开始挑战　→</button></section>
      <div class="rules"><b>开场前</b><span>无需输入答案，遇到难题可标记。刷新或切到后台仍计时，请让屏幕保持常亮。<br>剩 30 秒、5 秒和到时有提示音，可在右上方关闭。全场结束后开放图解和乱序练习。家庭自编练习，未经校方命题或认证。</span></div>`;
  }
  function start(split, offset=0) {
    primeAudio();
    study = null;
    run = {split, offset, start:Date.now(), flags:offset?run.flags:[], marks:Array(total).fill(0)};
    log.point({timed:run});
    sync();
  }
  function track(i) {
    return `<div class="track" aria-label="第 ${i+1} 题，共 24 题">${ids(j=>`<i class="${j===i?'now':j<i?'past':''}"></i>`)}</div>`;
  }
  function live(i) {
    shown = i;
    soundLabel();
    stage.innerHTML = `<section class="board"><div class="head">
      <div class="index"><span>第</span> <strong>${num(i+1)}</strong> / 24 题</div>
      <div class="badge">${run.split?'分轮':'连续'}　·　第 ${1+Math.floor(i/group)} 组</div>
      <div class="clock"><span>本题剩余</span> <time role="timer"></time></div></div>
      <div class="rail"><div></div></div>
      <article aria-live="polite">${question(Q[i])}</article>
      <div class="actions"><button data-action="flag" aria-pressed="false"></button>
      <span>${i===total-1?'时间到自动进入解析':run.split&&(i+1)%group===0?'时间到进入轮间休息':'时间到自动换题'} · 在纸上写下第 ${i+1} 题</span></div></section>
      ${track(i)}<div class="tiny">离开页面仍计时。${restart}</div>`;
    updateFlag();
    window.scrollTo(0,0);
    keepAwake();
  }
  function updateFlag() {
    const flagged = run.flags.includes(shown);
    const btn = $('[data-action="flag"]');
    btn.setAttribute('aria-pressed',String(flagged));
    btn.textContent = flagged ? '★ 已标记回看' : '☆ 标记回看';
  }
  function intermission(index) {
    shown = 'break';
    stage.innerHTML = `<section class="rest"><span class="kicker">轮间休息　/　已计时 ${index} 题</span>
      <h1>停笔，伸个懒腰。</h1><p>下一轮从第 ${index+1} 题开始。现在可以离开，回来再开下一轮。<br>第 24 题结束后，所有解析和变式一起开放。</p>
      <button class="go" data-action="continue">开始下一轮 · 40 分钟　→</button></section>${track(index)}<div class="tiny">${restart}</div>`;
    window.scrollTo(0,0);
  }
  function summary(k) {
    const marks = run.marks.slice(k*group,(k+1)*group);
    return marks.map((v,j)=>num(k*group+j+1)+' '+labels[v]+(run.flags.includes(k*group+j)?' ★':'')).join('　');
  }
  function sync() {
    clearTimeout(timer);
    if (!valid(run)||Number.isSafeInteger(run.stopped)) return landing();
    const now = Date.now(), p = position(run,now);
    try { cue(p,now); } catch { enabled=false; soundLabel(); }
    if (p.phase==='review' && shown!=='review') {
      study=T.studyFor(run);
      run.study=study;
    }
    // Checkpoint contains the deadline. Catch up even across multiple missed rounds.
    for (let k=log.index; k<Math.floor(p.index/group); k++) log.finish(k,summary(k));
    if (p.phase !== 'running') {
      releaseWake();
      if (p.phase==='break') {
        if (shown!=='break') intermission(p.index);
      } else if (shown!=='review') review();
      return;
    }
    if (shown !== p.index) live(p.index);
    $('time').textContent = num(Math.floor(p.seconds/60))+':'+num(p.seconds%60);
    $('.clock').classList.toggle('ending',p.seconds<=30);
    $('.rail div').style.width = (p.seconds/3)+'%';
    timer = setTimeout(sync, 1000 - Math.max(0, now-run.start) % 1000);
  }

  // A cue never drives the clock. After suspension do not replay missed reminders.
  const sound=$('#sound'), soundKey='curiosity-station:yinghua:sound';
  let audio, enabled=true, lastTick;
  try { enabled=localStorage.getItem(soundKey)!=='off'; } catch {}
  function soundLabel() {
    sound.setAttribute('aria-pressed',String(enabled));
    sound.textContent=!enabled?'提示音关':audio?.state==='running'?'提示音开':
      typeof shown==='number'?'点按启用提示音':'提示音开';
    sound.hidden=shown==='review';
  }
  async function primeAudio(){
    if(!enabled)return;
    try {
      audio ??= new (window.AudioContext||window.webkitAudioContext)();
      audio.onstatechange=soundLabel;
      if(audio.state!=='running') await audio.resume();
    } catch { enabled=false; }
    soundLabel();
  }
  soundLabel();
  sound.onclick=()=>{
    enabled=!(enabled && (shown==='home'||shown==='break'||audio?.state==='running'));
    try { localStorage.setItem(soundKey,enabled?'on':'off'); } catch {}
    soundLabel();
    if(enabled)primeAudio();
  };
  function cue(p,now){
    const old=lastTick;
    lastTick={...p,now,start:run.start};
    if(!enabled||document.hidden||audio?.state!=='running'||!old||old.start!==run.start||
      old.phase!=='running'||now-old.now>2000||now<=old.now)return;
    const notes=p.index===old.index+1?[659,880]:old.index===p.index&&p.seconds<old.seconds?
      p.seconds===30?[523]:p.seconds===5?[784,784]:[]:[];
    notes.forEach((hz,j)=>{
      const o=audio.createOscillator(), g=audio.createGain(), at=audio.currentTime+j*.19;
      o.frequency.value=hz;
      g.gain.setValueAtTime(.0001,at);
      g.gain.exponentialRampToValueAtTime(.085,at+.012);
      g.gain.exponentialRampToValueAtTime(.0001,at+.17);
      o.connect(g).connect(audio.destination);
      o.start(at);o.stop(at+.18);
    });
  }

  function scoring(value){
    return `<div class="score"><b>纸面自评</b>${labels.slice(1).map((s,j)=>
      `<button class="m${j+1}" data-mark="${j+1}" aria-pressed="${value===j+1}">${s}</button>`).join('')}</div>`;
  }
  function model(i){
    const f=G.frame(i,study.step);
    return `<div class="view">${f.svg}</div><div class="explain">
      <div class="step">图解　${study.step?'2 / 2':'1 / 2'}</div>
      <h3>${f.prompt}</h3><p>${f.note}</p>
      <button data-action="flip">${study.step?'← 回看第一步':'看下一步　→'}</button>
    </div>`;
  }
  function walkthrough(i){
    const q=Q[i],lesson=F.courses.find(c=>c[0]===q.link);
    return `<article class="paper">
      <div class="topic"><span>第 ${num(i+1)} 题</span><h2>${q.topic}</h2></div>
      ${question(q)}
      <section class="discovery" aria-label="破题与图解" aria-live="polite">${model(i)}</section>
      <details class="worked" ${study.worked?'open':''}><summary>规范解法与答案</summary>
        <ol>${q.steps.map(s=>`<li>${s}</li>`).join('')}</ol>
        <div class="answer"><b>答案</b><strong>${q.answer}</strong></div>
        ${lesson?`<a class="related" href="${F.esc(lesson[2])}">回到相关课 · ${F.esc(lesson[1])} ↗</a>`:''}
      </details>${scoring(run.marks[i])}
    </article>`;
  }
  function transfer(i){
    const source=study.order[i],q=Q[source],v=G.variant(source,q);
    return `<article class="paper solo"><div class="topic"><span>挑战 ${num(i+1)}</span>
        <h2>换个情境，自己试试</h2></div>
      <div class="task ${v.svg?'has-figure':''}"><p>${v.text}</p>${source===22?
        `<div class="movable">${v.svg}<label>移动 E 点<input id="move-point" type="range" min="20" max="85" value="50" aria-label="沿 AD 移动 E 点"></label></div>`:v.svg}</div>
      <div class="check-work">${study.reveal?
        `<div class="reason"><h3>核对思路</h3><p>${q.solution}</p></div>
          ${scoring(study.results[i])}<button class="quiet" data-action="check">收起解析</button>`:
        '<span>先在纸上写下依据和答案。</span><button class="go" data-action="check">我写好了，核对思路</button>'}
      </div>
    </article>`;
  }
  const inTransfer=()=>study.mode==='transfer';
  function current(){return inTransfer()?study.cursor:study.q;}
  function review(){
    if (position(run,Date.now()).phase!=='review') return;
    shown='review';
    soundLabel();
    const i=current(),solo=inTransfer(),marks=solo?study.results:run.marks;
    const star=j=>!solo&&run.flags.includes(j);
    stage.innerHTML=`<section class="review-top"><div><h1>${solo?'独立迁移':'对照纸面，逐题复盘'}</h1>
      <p>${solo?'24 道变式已打乱 · 编号与原题无关 · 不限时':'24 题计时结束 · ★ 场上标记'}　<span class="tally">${T.tally(marks)}</span></p></div>${restart}</section>
      <div class="modes"><button data-action="review" aria-pressed="${!solo}">原题图解</button>
      <button data-action="transfer" aria-pressed="${solo}">独立迁移</button>
      <span>${solo?'自评单独保存，空白题可以稍后再做。':'先看图找关系，再对照规范解法。'}</span></div>
      <nav class="jump" aria-label="选择题号">${ids(j=>`<button class="m${marks[j]}" data-jump="${j}" aria-label="第 ${j+1} 题，${labels[marks[j]]}${star(j)?'，已标记':''}" aria-current="${i===j}">${num(j+1)}${star(j)?'<sup>★</sup>':''}</button>`)}</nav>
      ${solo?transfer(i):walkthrough(i)}
      <div class="turn"><button data-jump="${i-1}" ${i===0?'disabled':''}>← 上一题</button><a href="records.html">学习记录</a>
      ${i===total-1&&!solo?'<button class="go" data-action="transfer">进入独立迁移　→</button>':
        `<button class="go" data-jump="${(i+1)%total}">${i===total-1?'回到第 1 题':'下一题'}　→</button>`}</div>`;
    if(run.stopped==null&&!solo)root.OlympiadReview?.(log,'yinghua',stage);
    const details=$('details.worked');
    if(details)details.addEventListener('toggle',()=>{
      if(!details.isConnected||details.open===study.worked)return;
      study.worked=details.open;log.save();
    });
    window.scrollTo(0,0);
  }
  function reviewAction(action,jump,mark){
    const solo=inTransfer(),i=current();
    if(action==='review'||action==='transfer'){
      if(study.mode===action)return;
      study.mode=action;
    } else if(jump!==undefined&&Q[+jump]){
      if(i===+jump)return;
      if(solo){study.cursor=+jump;study.reveal=false;}
      else{study.q=+jump;study.step=0;study.worked=false;}
    } else if(action==='flip'&&!solo){
      study.step=1-study.step;
      log.save();
      $('.discovery').innerHTML=model(i);
      $('[data-action=flip]').focus({preventScroll:true});
      return;
    } else if(action==='check'&&solo){
      study.reveal=!study.reveal;
      log.save();
      const value=$('#move-point')?.value;
      $('.solo').outerHTML=transfer(i);
      if(value){
        $('#move-point').value=value;
        $('.movable .model').outerHTML=G.moving(Number(value)/100);
      }
      return;
    } else if(mark && (!solo||study.reveal)){
      const marks=solo?study.results:run.marks;
      const v=marks[i]===+mark?0:+mark;
      marks[i]=v;
      if(!solo)log.records[Math.floor(i/group)].self=summary(Math.floor(i/group));
      log.save();
      document.querySelectorAll('[data-mark]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.mark===v)));
      const nav=$('.jump [data-jump="'+i+'"]');
      nav.className='m'+v;
      nav.setAttribute('aria-label','第 '+(i+1)+' 题，'+labels[v]+(!solo&&run.flags.includes(i)?'，已标记':''));
      $('.tally').textContent=T.tally(marks);
      return;
    } else return;
    log.save();
    review();
  }


  stage.addEventListener('input',e=>{
    if(e.target.id==='move-point')$('.movable .model').outerHTML=G.moving(e.target.valueAsNumber/100);
  });
  stage.addEventListener('click', e=>{
    const button = e.target.closest('button');
    if (!button) return;
    const {action,jump,mark} = button.dataset;
    if (action==='start' && shown==='home') {
      if (log.active && run !== null) log = F.create(title,rounds,true);
      start($('input[name="pace"]:checked').value==='split');
    } else if (action==='restart') {
      const box = $('#reset-box');
      box.returnValue = '';
      box.showModal();
    } else if (action==='continue' && shown==='break') {
      start(true,run.offset+group);
    } else if (action==='flag' && typeof shown==='number') {
      if (position(run,Date.now()).index!==shown) return sync();
      run.flags = run.flags.includes(shown) ? run.flags.filter(n=>n!==shown) : run.flags.concat(shown);
      log.draft(Math.floor(shown/group),{flags:'本组回看标记 '+(run.flags.filter(n=>Math.floor(n/group)===Math.floor(shown/group)).map(n=>num(n+1)).join('、')||'无')});
      updateFlag();
    } else if (shown==='review' && position(run,Date.now()).phase==='review') {
      reviewAction(action,jump,mark);
    }
  });
  $('#reset-box').addEventListener('close',e=>{
    if (e.target.returnValue!=='reset') return;
    clearTimeout(timer);
    releaseWake();
    // An abandoned attempt must not keep accumulating elapsed time in history.
    if(valid(run)&&position(run,Date.now()).phase!=='review'){
      run.stopped=Date.now();
      log.save();
    }
    // Persist a ready state, leaving previous attempts in the original session.
    log = F.create(title,rounds,true);
    study = null;
    run = null;
    log.point({timed:null});
    landing();
    window.scrollTo(0,0);
  });

  const full = $('#expand');
  full.hidden = !document.fullscreenEnabled;
  full.onclick = async()=>{
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { full.hidden = true; }
  };
  document.addEventListener('fullscreenchange',()=>{full.textContent=document.fullscreenElement?'退出全屏':'全屏显示';});
  async function keepAwake() {
    if (!navigator.wakeLock || document.hidden || typeof shown!=='number' || wake) return;
    try {
      const lock = await navigator.wakeLock.request('screen');
      if (wake || typeof shown!=='number') { await lock.release(); return; }
      wake = lock;
      lock.addEventListener('release',()=>{ if(wake===lock) wake=null; });
    } catch { /* The browser may refuse. The absolute clock still works. */ }
  }
  function releaseWake() { if (wake) wake.release().catch(()=>{}); wake=null; }
  function restore() {
    if (F.storageError) return sync();
    const next = F.create(title,rounds);
    if (next.active) {
      log = next;
      run = log.checkpoint.timed;
      shown = null;
      sync();
    }
  }
  document.addEventListener('visibilitychange',()=>{
    if (!document.hidden && valid(run)) {sync();keepAwake();}
  });
  window.addEventListener('pageshow',e=>{if(e.persisted) restore();});
  window.addEventListener('storage',e=>{
    if (e.key?.startsWith('curiosity-station:learning:v1:') && e.newValue) {
      try { if(JSON.parse(e.newValue).courseId==='yinghua') restore(); } catch { /* not a readable record */ }
    }
  });
  if (Q?.length===total) sync();
  else stage.textContent='题目没有加载完整，请联网刷新后再开始。';
})(globalThis);
