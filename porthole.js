(function(){
  'use strict';
  const M=window.PortholeLesson,F=window.LearningFeedback;
  const book=F.create(M.title,M.tasks);
  const state=M.restore(book.checkpoint.porthole);
  const $=id=>document.getElementById(id);
  const trial=book.records[2];
  const player=$('time');
  let animation=0,scale,origin,drag;
  const fmt=n=>Number(n.toFixed(2));
  const X=t=>53+39*t,Y=a=>195-5.5*a;
  const line=(x1,y1,x2,y2)=>'<path stroke="currentColor" d="M'+x1+' '+y1+'L'+x2+' '+y2+'"/>';
  const label=(x,y,s)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="currentColor">'+s+'</text>';
  function rect(id,x,w){
    const el=$(id);
    el.setAttribute('x',x);
    el.setAttribute('y',103-2*scale);
    el.setAttribute('width',w);
    el.setAttribute('height',4*scale);
  }
  function save(){
    book.point({porthole:{...state}});
    $('warning').textContent=F.storageError?'本机保存失败，仍可继续。重要想法请另存。':'';
  }
  function axes(){
    let a='';
    for(const area of [0,8,16,24,32]){
      const y=Y(area);
      a+='<path stroke="#d3e0dd" d="M53 '+y+'H443"/>'+label(32,y+5,area);
    }
    for(let t=0;t<=10;t++)a+=line(X(t),195,X(t),200)+label(X(t),218,t);
    $('axes').innerHTML=a+line(53,10,53,195)+line(53,195,443,195)+label(94,12,'平方厘米')+label(418,235,'时间 / 秒');
  }
  function setup(w){
    scale=state.step?16:22;
    origin=260-4*scale;
    const top=103-2*scale,bottom=103+2*scale;
    let a=line(origin,top-11,520-origin,top-11)+label(260,top-20,'舷窗宽 8 cm');
    for(let i=0;i<=8;i++){
      const x=origin+i*scale;
      a+=line(x,bottom+3,x,bottom+(i%2?8:12));
      if(i%2===0)a+=label(x,bottom+31,i);
    }
    $('trackBase').innerHTML=a+label(520-origin+30,bottom+31,'cm');
    rect('windowBox',origin,8*scale);
    if(!state.step)return;
    const f=M.frame(w,0);
    player.max=f.end;
    const path='M53 195L'+X(f.rise)+' '+Y(f.peak)+'H'+X(f.fall)+'L'+X(f.end)+' 195';
    $('curve').setAttribute('d',path);
    $('wash').setAttribute('d',path+'Z');
    for(const b of $('widths').querySelectorAll('button'))b.setAttribute('aria-pressed',Number(b.dataset.width)===w);
    const stops=[[f.start,'刚亮'],[f.rise,w===8?'完全对齐':'刚到最大']];
    if(w!==8)stops.push([f.fall,'最后保持最大']);
    stops.push([f.last,'最后还亮']);
    $('stops').replaceChildren(...stops.map(([t,caption])=>{
      const b=document.createElement('button');
      b.textContent=caption;
      b.onclick=()=>seek(t);
      return b;
    }));
    const flat=w===4?'从 2 秒到 4 秒，整块滤片都在窗内。它遮住的地方在变，重叠宽始终是 4 厘米，窗还没被盖满。':
      w===8?'第 4 秒末，两者恰好重合。再走一点，左边就会露出来。最大值只出现一瞬间，灯却能亮 5 秒。':
      '从 4 秒到 6 秒，整扇窗都被滤片盖住。滤片比窗宽，多出来的 4 厘米正好够它再走 2 秒。';
    $('reason').innerHTML='<h3>换成宽 '+w+' 厘米的滤片，窗内至少要有多宽的蓝色？</h3>'+
      '<p>上下对齐，高一直是 4 厘米。要让面积至少有 12 平方厘米，重叠宽就得至少有 <b>12 ÷ 4 = 3 厘米</b>。当较窄的一块完全落在另一块的范围内，两者重叠得最宽。这里能重叠 '+f.peak/4+' 厘米，够了。</p>'+
      '<div class="pair">'+still(f.start,'刚亮')+still(f.last,'最后还亮')+'</div>'+
      '<p>从开始到完全离开，前沿要走过窗宽再加一个片宽，一共用 <b>（8 ＋ '+w+'）÷ 2 = '+f.end+' 秒</b>。</p>'+
      '<p>刚亮时，前沿已进入 3 厘米，用了 3 ÷ 2 = 1.5 秒。最后还亮时，后沿还差 3 厘米出窗，离结束也差 1.5 秒。所以到 <b>'+f.end+' − 1.5 = '+f.last+' 秒</b> 时仍亮，再过一点才灭。</p>'+
      '<p>两次之间，重叠宽先增加，达到最大后再减小，始终不小于 3 厘米。图上两次碰到虚线之间，灯共亮了 <strong>'+f.last+' − 1.5 = '+(f.last-f.start)+' 秒</strong>。</p>'+
      '<p class="observe">'+flat+'</p>';
  }
  function still(t,caption){
    const f=M.frame(state.w,t),k=11,x=143;
    const block=(start,len,fill,stroke)=>'<rect x="'+(x+k*start)+'" y="10" width="'+k*len+'" height="44" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2"/>';
    return '<div><svg viewBox="0 0 374 85" aria-hidden="true">'+block(f.back,f.w,'#47799f','#9cc8ed')+block(f.left,3,'#5ee7fa','none')+
      block(0,8,'none','#ffd687')+label(x+k*(f.left+1.5),78,'3 cm')+'</svg><button data-seek="'+t+'">'+caption+' · '+t+' 秒</button></div>';
  }
  function draw(f){
    rect('filterBox',origin+f.back*scale,f.w*scale);
    rect('light',origin+f.left*scale,f.length*scale);
    $('motionLabel').setAttribute('transform','translate('+(origin+(f.back+f.w/2)*scale)+' 198)');
    $('glassLabel').textContent='滤片 '+f.w+' cm';
    const grip=$('grip');
    grip.setAttribute('x',origin+f.back*scale);
    grip.setAttribute('y',63);
    grip.setAttribute('width',state.step===1?f.w*scale:0);
    grip.setAttribute('height',80);
    $('stamp').textContent='t = '+f.t+' 秒';
    $('lamp').classList.toggle('on',f.on);
    $('lamp').textContent=f.on?'灯亮':'灯灭';
    if(!state.step)return;
    player.value=f.t;
    $('timer').textContent=f.t+' / '+f.end+' 秒';
    $('phase').textContent=f.phase;
    $('readingNow').textContent=fmt(f.length)+' cm × 4 cm = '+fmt(f.area)+' cm²';
    $('cursor').setAttribute('d','M'+X(f.t)+' 195V'+Y(f.area));
    $('dot').setAttribute('cx',X(f.t));
    $('dot').setAttribute('cy',Y(f.area));
    $('observe').textContent=f.t===0?'前沿刚碰到左窗框。点播放，留意亮蓝区域与图上的圆点。':
      f.t===f.end?'后沿刚离开右窗框，全程结束。试试换一块滤片，看看图上最高的地方有什么变化。':
      f.t===f.start?'前沿走进了 3 厘米。面积恰好 12 平方厘米，灯刚亮。':
      f.t===f.last?'后沿还差 3 厘米才离开。灯仍然亮着，向右再走一点就灭了。':
      f.t<f.rise?'前沿在窗内，后沿还在窗外。每多走 1 厘米，就多出 4 平方厘米蓝色。':
      f.t>f.fall?'前沿已经出窗，后沿还在窗内。每多走 1 厘米，就少了 4 平方厘米蓝色。':
      f.w===4?'整个滤片都在窗内。左边让出多少，右边就补进多少，面积保持 16 平方厘米。':
      f.w===8?'恰好完全重合！向前或向后挪一点点，面积都会变小。':'整个窗口都被盖住了。滤片继续往右走，窗里依然全是蓝色。';
  }
  function pause(){
    cancelAnimationFrame(animation);
    animation=0;
    $('play').textContent=state.t===Number(player.max)?'重播':'播放';
  }
  function seek(t,persist=true){
    state.t=t;
    pause();
    draw(M.frame(state.w,t));
    if(persist)save();
  }
  $('play').onclick=()=>{
    if(animation)return seek(state.t);
    const end=Number(player.max);
    if(state.t===end)seek(0);
    const from=state.t,base=performance.now();
    const interval=matchMedia('(prefers-reduced-motion: reduce)').matches?250:50;
    $('play').textContent='暂停';
    function tick(now){
      const t=fmt(from+Math.floor(Math.max(0,now-base)/interval)*interval/1000);
      if(t>=end)return seek(end);
      if(state.t!==t){state.t=t;draw(M.frame(state.w,t));}
      animation=requestAnimationFrame(tick);
    }
    animation=requestAnimationFrame(tick);
  };
  $('rewind').onclick=()=>seek(0);
  player.oninput=()=>seek(Number(player.value),false);
  player.onchange=save;
  const grip=$('grip');
  grip.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||drag)return;
    pause();
    grip.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,t:state.t,pxPerSecond:2*scale*$('track').getScreenCTM().a};
  };
  grip.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const t=drag.t+(e.clientX-drag.x)/drag.pxPerSecond;
    const target=M.frame(state.w,Math.round(t*20)/20).t;
    if(target!==state.t)seek(target,false);
  };
  grip.onlostpointercapture=e=>{
    if(drag?.id===e.pointerId){drag=null;save();}
  };
  $('widths').onclick=e=>{
    if(!e.target.dataset.width)return;
    state.w=Number(e.target.dataset.width);
    setup(state.w);
    seek(0);
  };
  $('reason').onclick=e=>{if(e.target.dataset.seek)seek(Number(e.target.dataset.seek));};
  $('proof').ontoggle=()=>{
    if($('proof').open){if(animation)seek(state.t);book.help(1,'看过两个亮灯时刻的推导');}
  };
  function display(){
    const i=state.step;
    for(const b of document.querySelectorAll('[data-step]')){
      if(+b.dataset.step===i)b.setAttribute('aria-current','step');
      else b.removeAttribute('aria-current');
      b.textContent=b.textContent.replace(/ ✓$/,'')+(book.records[+b.dataset.step].done?' ✓':'');
    }
    $('instrument').hidden=i===2;
    $('mission').hidden=i!==2;
    for(const id of ['intro','reading','guessPanel'])$(id).hidden=i!==0;
    for(const id of ['chart','controls','lab'])$(id).hidden=i!==1;
    if(i<2){
      setup(i?state.w:4);
      draw(i?M.frame(state.w,state.t):M.frame(4,1));
    }
    pause();
  }
  function go(i){
    state.step=i;
    display();save();
    if(document.querySelector('.steps').getBoundingClientRect().top<0)document.querySelector('.steps').scrollIntoView();
  }
  for(const b of document.querySelectorAll('[data-step]'))b.onclick=()=>go(+b.dataset.step);
  $('experiment').onclick=()=>{
    book.submit(0,$('guess').value);
    book.finish(0,'读过装置说明');
    state.w=4;state.t=0;
    go(1);
  };
  $('independent').onclick=()=>{
    book.finish(1,'离开观测台时，滤片宽 '+state.w+' 厘米，计时 '+state.t+' 秒');
    go(2);
  };
  for(const [i,id] of [[0,'guess'],[2,'answer'],[2,'idea']]){
    const el=$(id),value=book.records[i].draft[id];
    if(typeof value==='string')el.value=value;
    el.oninput=()=>book.draft(i,{[id]:el.value});
  }
  const feedback=$('feedback');
  const clue='把队伍画成一条带子。第一次盖住整个拍摄区和最后一次盖住时，带子的两端各在哪儿？';
  $('hint').onclick=()=>{book.help(2,'两张照片');feedback.textContent=clue;};
  function reveal(){
    $('solution').hidden=false;
    $('trialButtons').hidden=true;
    for(const el of $('trial').elements)el.disabled=true;
    feedback.textContent=trial.attempts.at(-1)?.correct?'秒数对了！再看看你的理由和图是否吻合。':'一起看图核对。口答和思路由你自己判断。';
    display();
  }
  $('trial').onsubmit=e=>{
    e.preventDefault();
    const value=$('answer').value,correct=M.judge(value);
    if(correct===null){feedback.textContent='请填数字，单位用秒。还没有记作一次作答。';return;}
    book.submit(2,value,correct,$('idea').value);
    if(correct){
      book.finish(2,'秒数正确，思路自核');
      reveal();
    }else{
      book.help(2,'首答后区分全程与所求时段');
      feedback.textContent='再看一下。队首刚到拍摄区时，整段拍摄区都在队伍里吗？可以改一改再核对。';
    }
  };
  $('show').onclick=()=>{
    book.help(2,'主动查看巡游图解');
    if($('idea').value.trim())book.note(2,$('idea').value.trim());
    book.finish(2,'查看图解，自行核对');
    reveal();
  };
  axes();
  if(trial.done)reveal();
  else if(trial.first)feedback.textContent='上次的答案还需要调整，可以继续试。';
  if(!trial.done)display();
  for(const event of ['visibilitychange','pagehide'])window.addEventListener(event,()=>{if(animation)seek(state.t);});
})();
