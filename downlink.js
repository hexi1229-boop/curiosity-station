(function(){
  'use strict';
  const M=window.Downlink,F=window.LearningFeedback;
  const host=document.getElementById('lesson');
  const book=F.create(M.title,M.tasks);
  const s=M.sanitize(book.checkpoint.downlink);
  const $=selector=>host.querySelector(selector);
  const deadline=15;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let timer=null;

  function sync(){
    book.point({downlink:s});
    $('#warning').textContent=F.storageError?'本机没能保存，仍可继续。重要想法请另存或截图。':'';
  }
  function panel(id,label,content){
    return `<details data-detail="${id}"${s.open.includes(id)?' open':''}><summary>${label}</summary><div class="inside">${content}</div></details>`;
  }
  function heading(id,title){
    return `<div class="heading"><span>${id}</span><h2 tabindex="-1">${title}</h2></div>`;
  }
  const names={A:'星环',B:'冰月',C:'极光'};
  function packetList(){
    return `<table class="packets"><caption>三包影像的工时单　·　单位为分钟</caption>
      <thead><tr><th>影像包</th><th>接收</th><th>处理</th></tr></thead>
      <tbody>${Object.entries(M.packets).map(([id,[a,b]])=>`<tr><th scope="row"><i class="tag ${id}">${id}</i> ${names[id]}</th><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table>`;
  }
  // The lanes refer to the same minute scale. Only the processing lane can have internal gaps.
  function chart(plan,max,mark=false){
    const pct=t=>100*t/max+'%';
    function segment(start,end,id){
      return `<span class="block ${id||'idle'}" style="left:${pct(start)};width:${pct(end-start)}"
        aria-label="${id||'空闲'}，第 ${start} 到 ${end} 分钟"><b>${id||''}</b></span>`;
    }
    function row(jobs){
      return jobs.map(job=>(job.start>job.free?segment(job.free,job.start,''):'')+segment(job.start,job.end,job.id)).join('');
    }
    const ticks=Array.from({length:max/2+1},(_,i)=>`<span style="left:${pct(i*2)}">${i*2}</span>`).join('');
    return `<div class="chart" style="--unit:${pct(1)}">
      <div class="keys"><span>分钟</span><b>接收器</b><b>处理机</b></div>
      <div class="axis"><div class="ticks">${ticks}</div><div class="lane">${row(plan.first)}</div><div class="lane">${row(plan.second)}</div>
      ${mark?`<div class="limit" style="left:${pct(deadline)}"><span>开场</span></div>`:''}
      <div class="needle"></div></div></div>`;
  }
  function intro(){
    return `${heading('01','两台设备，怎样才算完成？')}
      <div class="brief">
        <div><p>从 19:00 起，地面站可以任选一包开始接收。到 19:15，<strong>三包都处理完</strong>才能准时首映。你来安排，最早几点能把三包都准备好？</p>
          <p>站里只有一台接收器和一台处理机。每包先完整接收，再交给处理机，这两步叫两道<strong>工序</strong>。每台一次只能做一包，中途不能打断。两台可以同时做不同的包。</p>
          <p class="sub">接收完可暂存，两台的顺序可以不同。交接、换包都不花时间。</p>
        </div>${packetList()}
      </div>
      <div class="example">
        <h3>读一张值班表</h3>
        <p>试排 A → B → C。把 19:00 记作 0，刻度 7 表示已过 7 分钟。横条两端标出起止时刻。<b>斜纹</b>表示机器在等下一包。</p>
        ${chart(M.plan('ABC','ABC'),18)}
        <div class="choices" aria-label="观察三个时刻">${[7,12,13].map((minute,i)=>`<button data-example="${i}">${M.clock(minute)}</button>`).join('')}</div>
        <p class="explain" id="explain" aria-live="polite"></p>
      </div>
      <p><b>时刻与时长要分开写。</b>例如 A 在 19:06 开始处理，19:08 处理完。用时为 8 − 6 ＝ 2（分钟）。首映看的是最后一包处理完的时刻。</p>`;
  }
  function showExample(){
    const texts=[
      '第 7 分钟，接收器在收 B，处理机在做 A。两台都从第 6 分钟忙到第 8 分钟，钟表只走了 2 分钟。',
      '第 12 分钟，C 已经收完，处理机还在做 B。C 这时只能先存着。此处是影像等机器。',
      '第 13 分钟，B 刚处理完，C 立即接上。开始处理 C 要同时满足两个条件，C 已经到齐，处理机也已经空出来。'
    ];
    $('.needle').style.left=100*[7,12,13][s.example]/18+'%';
    host.querySelectorAll('[data-example]').forEach((b,i)=>b.setAttribute('aria-pressed',i===s.example));
    $('#explain').textContent=texts[s.example];
  }
  function orderRow(key,title){
    return `<div class="order" role="group" aria-label="${title}"><strong>${title}</strong>${M.orders.map(o=>`<button data-row="${key}" data-order="${o}" aria-label="${title} ${o}">${o}</button>`).join('')}</div>`;
  }
  function lab(){
    return `${heading('02','你来当今晚的调度员')}
      <p>每行选一种顺序。比如 CAB 表示先 C，再 A，最后 B。设备严格按各自的队列工作，轮到的包一就绪就开工，不插队。试试看，能否最迟在 19:15 完成？</p>
      <div class="spec">${Object.entries(M.packets).map(([id,[a,b]])=>`<span><i class="tag ${id}">${id}</i> 收 ${a} 分 · 处理 ${b} 分</span>`).join('')}</div>
      ${orderRow('receive','接收器')}${orderRow('process','处理机')}
      <div class="work">
        <div class="summary"><div><span>全部完成</span> <strong id="result"></strong></div><b id="delta"></b></div>
        <div id="scene"></div>
        <div class="controls"><button id="play">播放</button><button id="next">下一时刻</button>
          <input type="range" min="0" step="1" id="minute" aria-label="查看第几分钟"><output for="minute" id="clock"></output>
        </div>
        <div id="now"></div>
      </div>
      <div class="pinbar"><button id="pin">记下这组排法</button><span id="comparison" role="status"></span></div>
      <div id="starts"></div>
      ${panel('compare','如果只改一处，先看哪里？','<p>盯住处理机的斜纹。开头这段在等第一包，中间若停下来，说明下一包还没收到。任选一段，换一下接收顺序，看看等待总时间是否真的缩短。让某一包早到，有时会让另一包来不及。</p>')}`;
  }
  const timing=(a,b)=>b===a?'正好赶上':(a<b?'提前 ':'晚了 ')+Math.abs(a-b)+' 分钟';
  function compare(){
    const target=$('#comparison');
    if(!s.pin){target.textContent='记下一组，再改顺序，比较两次完工时刻。';return;}
    const then=M.plan(...s.pin).end,now=M.plan(s.receive,s.process).end;
    target.textContent=`已记下　收 ${s.pin[0]} · 处理 ${s.pin[1]} · ${M.clock(then)}　`+(now===then?'两组用时相同。':'现在'+timing(now,then)+'。');
  }
  function refreshLab(){
    const p=M.plan(s.receive,s.process);
    host.querySelectorAll('[data-row]').forEach(b=>b.setAttribute('aria-pressed',s[b.dataset.row]===b.dataset.order));
    $('#result').textContent=M.clock(p.end);
    $('#delta').textContent=timing(p.end,deadline);
    $('#delta').classList.toggle('late',p.end>deadline);
    $('#scene').innerHTML=chart(p,24,true);
    $('#minute').max=p.end;
    $('#starts').innerHTML=`<h3>这组排法里，谁在等谁？</h3>
      <p>每包都要等两件事，数据收齐、处理机空出来。排好顺序后，<strong>哪件事发生得晚，就从那一刻开始处理</strong>。两件事同时发生，就能直接接上。</p>
      <table class="log"><caption>相对 19:00 的分钟数</caption>
      <thead><tr><th>包</th><th>已收齐</th><th>机空出</th><th>处理时段</th><th>开工前</th></tr></thead>
      <tbody>${p.second.map(j=>`<tr><th><i class="tag ${j.id}">${j.id}</i></th><td>${j.ready}</td><td>${j.free}</td><td>${j.start} – ${j.end}</td>
        <td>${j.ready>j.free?'机等包 '+(j.ready-j.free)+' 分':j.ready<j.free?'包等候 '+(j.free-j.ready)+' 分':'刚好接上'}</td></tr>`).join('')}</tbody></table>
      <p class="sub">处理机实际工作 12 分钟，斜纹空闲共 ${p.end-12} 分钟。包在暂存区等候时，机器可能在忙，也可能正等另一包。不要把两种等待时间再加一遍。</p>`;
    compare();
    seek(s.minute);
  }
  function seek(min){
    const p=M.plan(s.receive,s.process);
    s.minute=Math.min(p.end,min);
    const t=s.minute,m=M.moment(p,t);
    $('#minute').value=t;
    $('#clock').textContent=M.clock(t);
    $('.needle').style.left=100*t/24+'%';
    $('#next').disabled=t===p.end;
    $('#play').textContent=timer?'暂停':t===p.end?'重播':'播放';
    const a=m.receiving?'正在接收 '+m.receiving:'已全部收齐';
    const b=m.processing?'正在处理 '+m.processing:m.next?'空闲，等 '+m.next+' 收齐':'全部完成';
    $('#now').textContent=`接收器${a}　·　处理机${b}`+(m.wait.length?'　·　暂存 '+m.wait.join('、'):'');
  }
  function pause(){
    clearInterval(timer);
    timer=null;
    if($('#play'))$('#play').textContent=s.minute===Number($('#minute').max)?'重播':'播放';
  }
  function play(){
    if(timer){pause();sync();return;}
    if(s.minute===Number($('#minute').max))seek(0);
    timer=setInterval(()=>{
      seek(s.minute+1);
      if(s.minute===Number($('#minute').max)){pause();sync();}
    },reduced.matches?1100:670);
    $('#play').textContent='暂停';
  }
  function proof(){
    const best=M.plan('BCA','BCA');
    return `${heading('03','排得出来，和证明最快，差哪一步？')}
      <p>用 16 分钟排得出来，只能说明<strong>16 分钟足够</strong>。两台机器各忙 12 分钟，能不能让它们一起开始，一起结束？盯住刚开工和快收工的那一刻。</p>
      <div class="proof">
        <div class="part"><h3>从开头看</h3>
          <p>接收最快的 B 要 2 分钟，处理机至少先等 2 分钟。它还要忙满 2 ＋ 5 ＋ 5 ＝ 12 分钟。</p>
          <div class="bound"><span class="short">等 2</span><span>处理共 12 分钟</span></div>
          <p>总用时记作 T，单位是分钟。<b class="formula">T ≥ 2 ＋ 12 ＝ 14</b>。≥ 读作“大于或等于”。所有排法都至少用 14 分钟，14 就是 T 的一个<b>下界</b>。</p>
        </div>
        <div class="part"><h3>从结尾看</h3>
          <p>接收器得忙 6 ＋ 2 ＋ 4 ＝ 12 分钟。最后一包收齐后，还没处理过它。就算它是处理最快的 A，也至少再花 2 分钟。</p>
          <div class="bound"><span>接收共 12 分钟</span><span class="short">做 2</span></div>
          <p><b>T ≥ 12 ＋ 2 ＝ 14</b>。两条理由说的是同一段总时间，不能相加。要想刚好 14 分钟，只有 B 能让处理机在第 2 分钟开工，也只有 A 能在末尾 2 分钟内处理完。</p>
        </div>
      </div>
      <div class="example witness"><h3>试着把这 14 分钟排满</h3>
        <p>接收按 B → C → A 排好，处理机也照此顺序。看看两个交接点，处理机会不会停下来？</p>
        ${chart(best,14)}
        <p>第 2 分钟开始处理 B。第 7 分钟 B 做完，C 在第 6 分钟就已收齐。第 12 分钟 C 做完，A 刚好到齐。处理机从第 2 分钟一直忙到第 14 分钟。</p>
        <button id="replay">到调度台回放这组排法 →</button>
      </div>
      <p class="conclusion"><strong>最快 19:14 准备好，提前 1 分钟。</strong> 任意排法都至少用 14 分钟，哪怕两条队列不同也一样。上图又确实用 14 分钟做完，两面合起来才是证明。</p>
      ${panel('puzzle','每次都能直接用这两个数里较大的那个吗？',`<p>试想只有两包，一包接收、处理各用 1 分钟，另一包各用 4 分钟。从开头和结尾看都只得到 6 分钟。可是光第二包的两道工序就要先后做 4 ＋ 4 ＝ 8 分钟。</p><p>所以 6 是正确的下界，却达不到。要是排不出来，要继续找限制，不能直接把下界写成答案。</p>`)}
      <p class="takeaway"><b>遇到“最快”</b>　先画出哪些事必须先后做，哪些事可以一起做。用绕不开的等待或工作量说明至少要多久，再给出能做到的时间表。若两端还没碰上，就继续改排法，或寻找更强的理由。</p>`;
  }

  const missions=[
    {
      title:'开门前的工坊',
      question:`<p>9:48，三套手册都可以开印。一台印刷机，一台装订机。每套要整套印完才能装订。店员说 10:00 可以全部取走。你觉得能按时取走吗？最早几点能取？</p>
        <table><caption>每套所需分钟数</caption><thead><tr><th>手册</th><th>甲</th><th>乙</th><th>丙</th></tr></thead>
        <tbody><tr><th>印刷</th><td>3</td><td>5</td><td>4</td></tr><tr><th>装订</th><td>3</td><td>1</td><td>2</td></tr></tbody></table>`,
      hint:'到 10:00，留给最后一套手册装订的时间还有多少？',
      solution:`<p>印完三套至少用 3 ＋ 5 ＋ 4 ＝ 12 分钟。最后印完的一套还得装订，至少 1 分钟。总用时至少 13 分钟。</p>
      <p>两台都按甲、丙、乙的顺序。从 9:48 数起，印刷用第 0–3、3–7、7–12 分钟，装订用第 3–6、7–9、12–13 分钟。每一套开装时都已印完，设备也没重叠。</p>
      <p><b>最早 10:01。</b>即便装订机中间有空闲，也不意味着还能提前。</p>`
    },
    {
      title:'广播站的留言',
      question:`<blockquote>“三份稿子都到了。每份由一位编辑校完后交给一位播音员录音。编辑校完三份共需 12 分钟，播音员录完三份也共需 12 分钟。我们 16:00 就能开工。”</blockquote>
        <p>广播站只有这两个人。每份稿子的两道工序都用正整数分钟。只凭这段留言，你能确定全部做完的最早时刻吗？请给出有说服力的理由。</p>`,
      hint:'把编辑的 12 分钟分给三份稿子，有几种分法？播音员的 12 分钟也可以重新分。',
      solution:`<p><b>不能确定。</b>两张工时单都符合留言，最早完工时刻却不同。下面每对数字依次表示校稿和录音用时，单位为分钟。</p>
        <p><strong>情形一</strong>　三份都是（4，4）。最早第 4 分钟开始录，再录 12 分钟，至少要 16 分钟。校完一份就录一份，录音从第 4 分钟连续到第 16 分钟，最快 16:16。</p>
        <p><strong>情形二</strong>　依次为（2，6）、（4，4）、（6，2）。最早第 2 分钟开录，至少要 14 分钟。按给出的次序校完的时刻是第 2、6、12 分钟，录音时段是 2–8、8–12、12–14。最快 16:14。</p>
        <p>关键在于比较两张工时单各自的<b>最快</b>时刻。只给同一张单的快慢两种排法，不能说明信息不足。</p>`
    },
    {
      title:'旧照片修复室',
      question:`<p>三张底片同时送达。店里只有一台扫描仪和一台修复工作站。每张底片都要先扫完，再送到工作站修复。师傅记得，甲扫描和修复各用 1 分钟，乙各用 7 分钟，丙各用 2 分钟。</p>
      <p>客人只等 16 分钟。能把三张都交给他吗？最少需要几分钟？请把你的理由讲给师傅听。</p>`,
      hint:'在乙刚刚扫完的时刻画一条竖线。甲若排在乙前面，线左边已经花了多少时间？若在乙后面，线右边还有什么必须做？',
      solution:`<p><b>至少 17 分钟，等 16 分钟不够。</b>在乙扫描结束时把时间分成两段。左边只数扫描仪，右边只数修复工作站。</p>
        <div class="cut"><div>切线前<br><b>乙扫描 7 分</b><br>＋ 比乙先扫的扫描时间</div><div>切线后<br><b>乙修复 7 分</b><br>＋ 比乙后扫的修复时间</div></div>
        <p>甲如果先于乙扫描，左边至少多 1 分钟。若晚于乙扫描，甲此时还没有扫描完，修复只能在右边做，右边至少多 1 分钟。丙同理，必有一边至少多 2 分钟。</p>
        <p>同一边数的工作共用同一台设备，不能重叠。两边又被切线分开。因此无论怎样排、修复次序是否相同，都至少要 7 ＋ 7 ＋ 1 ＋ 2 ＝ 17 分钟。</p>
        <div class="ledger">
          <p><b>把切线移一移</b>　扫描仪在乙之前扫过谁？</p>
          <div class="choices" role="group" aria-label="排在乙之前的底片">${['没有','只有甲','只有丙','甲和丙'].map((v,i)=>`<button data-cut="${i}">${v}</button>`).join('')}</div>
          <div class="account" aria-live="polite"></div>
        </div>
        <p>两台都按甲、乙、丙。扫描用 0–1、1–8、8–10 分钟，修复用 1–2、8–15、15–17 分钟，恰好 17 分钟。</p>
        <p class="sub">这里能把甲、丙分别按 1 和 2 算进去，因为它们各自两道工序用时相等。如果两道用时不同，就要分清切线两边各数了哪一道。</p>`
    }
  ];
  function balance(before){
    // These are two disjoint sets of compulsory machine time, not the whole schedule.
    const left=7+before,right=10-before;
    const label=['','甲','丙','甲、丙'];
    host.querySelectorAll('[data-cut]').forEach((button,i)=>button.setAttribute('aria-pressed',i===before));
    $('.account').innerHTML=`<div style="flex:${left}">扫描　${before?label[before]+'＋':''}乙<br>至少 ${left} 分钟</div><div style="flex:${right}">修复　乙${before<3?'＋'+label[3-before]:''}<br>至少 ${right} 分钟</div>`;
  }
  function independent(){
    return `${heading('04','换个地方，接一份新任务')}
      <p>任选一份，先在纸上排一排，或直接说出理由。每道工序由专人或专机负责，一次做一件，做完再换。两道工序可以同时做不同的任务，交接不花时间。第一步做完可暂存，两步的排队顺序可以不同。</p>
      ${missions.map((m,i)=>`<article class="mission"><h3><span>0${i+1}</span>${m.title}</h3>${m.question}
      ${panel('hint'+i,'想听一句提示？','<p>'+m.hint+'</p>')}
      ${panel('solve'+i,'对照推理',m.solution)}</article>`).join('')}`;
  }
  function journal(){
    const r=book.records[s.page];
    return `<div class="savebar"><button id="continue" class="primary">${s.page<3?'读到这里，继续 →':'这次先收好'}</button>
      <small id="done" role="status">${r.done?'这段已读，随时可再看。':'也可以直接切换上方环节。'}</small></div>
      <details class="notes"><summary>记下我的想法（可选）</summary>
        <div class="inside"><label for="draft">口述、纸笔都可以。这里可以保留草稿和改过的想法。</label>
        <textarea id="draft" rows="3" maxlength="1000"></textarea><button id="save">留住这一版</button>
        <p id="saved" role="status"></p></div></details>
      <p id="warning" role="status"></p>`;
  }
  function render(){
    host.innerHTML=`<section class="paper">${[intro,lab,proof,independent][s.page]()}${journal()}</section>`;
    document.querySelectorAll('[data-page]').forEach((button,i)=>{
      if(i===s.page)button.setAttribute('aria-current','step');
      else button.removeAttribute('aria-current');
    });
    if(s.page===0)showExample();
    if(s.page===1)refreshLab();
    if(s.page===3)balance(1);
    const r=book.records[s.page];
    $('#draft').value=typeof r.draft?.text==='string'?r.draft.text.slice(0,1000):'';
    if(r.first)$('#saved').textContent='首次留存　'+r.first.answer;
    if(F.storageError)$('#warning').textContent='本机保存不可用，内容仍可阅读。';
    host.querySelectorAll('[data-detail]').forEach(d=>{
      d.addEventListener('toggle',()=>{
        const key=d.dataset.detail;
        if(!d.isConnected||s.open.includes(key)===d.open)return;
        if(d.open){
          s.open.push(key);
          const label=d.closest('article')?.querySelector('h3')?.textContent||'';
          book.help(s.page,label+' '+d.querySelector('summary').textContent);
        }else s.open=s.open.filter(k=>k!==key);
        sync();
      });
    });
  }
  function go(page){
    pause();s.page=page;
    render();sync();
    $('h2').focus({preventScroll:true});
    document.querySelector('.steps').scrollIntoView({block:'start'});
  }
  document.querySelector('.steps').addEventListener('click',event=>{
    const b=event.target.closest('[data-page]');
    if(b)go(Number(b.dataset.page));
  });
  host.addEventListener('input',event=>{
    if(event.target.id==='minute'){pause();seek(Number(event.target.value));sync();}
    if(event.target.id==='draft'){book.draft(s.page,{text:event.target.value});if(F.storageError)$('#warning').textContent='草稿暂未保存，请先截图。';}
  });
  host.addEventListener('click',event=>{
    const b=event.target.closest('button');
    if(!b)return;
    if(b.hasAttribute('data-cut')){balance(Number(b.dataset.cut));return;}
    if(b.hasAttribute('data-example')){s.example=Number(b.dataset.example);showExample();sync();return;}
    if(b.dataset.row){
      pause();s[b.dataset.row]=b.dataset.order;refreshLab();sync();return;
    }
    switch(b.id){
      case 'play':play();break;
      case 'pin':s.pin=[s.receive,s.process];compare();sync();break;
      case 'next':{
        pause();
        const p=M.plan(s.receive,s.process);
        const ends=[...p.first,...p.second].map(j=>j.end);
        seek(Math.min(...ends.filter(t=>t>s.minute)));sync();break;
      }
      case 'replay':
        s.receive=s.process='BCA';s.minute=0;go(1);
        if(!reduced.matches)play();
        break;
      case 'save':{
        const r=book.records[s.page],text=$('#draft').value.trim();
        if(!text){$('#saved').textContent='空白不记作回答。';return;}
        if(r.attempts.at(-1)?.answer!==text){
          if(r.done)book.reopen(s.page);
          if(r.helps.some(h=>h.phase==='完成后回看'))book.help(s.page,'留存前回看了参考');
          book.submit(s.page,text,null);
          $('#done').textContent='想法已更新，可再收好这一段。';
        }
        $('#saved').textContent=F.storageError?'未能写入本机，请先截图。':'本版已留存。首次留存　'+r.first.answer;
        sync();break;
      }
      case 'continue':
        book.finish(s.page,'已读，不自动判分');
        if(s.page<3)go(s.page+1);
        else {sync();$('#done').textContent=F.storageError?'本机保存未成功。':'这一段已收好。下次可以再换一道。';}
        break;
    }
  });
  function stop(){if(timer){pause();sync();}}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  window.addEventListener('pagehide',stop);
  reduced.addEventListener('change',stop);
  render();
})();
