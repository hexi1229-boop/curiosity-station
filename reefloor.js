(function(){
  'use strict';
  const M=window.Reefloor,F=window.LearningFeedback;
  const book=F.create(M.title,M.tasks);
  const s=M.restore(book.checkpoint.reefloor);
  const last=book.records[2];
  const example=M.example,stalled=M.trial(example.tiles,example.vent);
  const $=id=>document.getElementById(id);
  const board=$('board');
  let selected=null,moving=false,demo=false;

  function save(){
    book.point({reefloor:s});
    $('warning').textContent=F.storageError?'本机未能保存。可以继续操作，重要想法请另存。':'';
  }
  function pressed(el,on){el.setAttribute('aria-pressed',String(on));}
  function current(group,key){
    for(const el of document.querySelectorAll('[data-'+group+']')){
      if(Number(el.dataset[group])===key)el.setAttribute('aria-current','step');
      else el.removeAttribute('aria-current');
    }
  }

  // Each cell keeps its own button. The transparent SVG only draws joins between cell centres.
  function centre(i,n){return [i%n*100+50,Math.floor(i/n)*100+50];}
  function poly(path,n,cls){
    if(path.length<2)return '';
    return '<polyline class="'+cls+'" pathLength="1" points="'+path.map(i=>centre(i,n).join(',')).join(' ')+'"/>';
  }
  function slab(pair,index){
    const [x,y]=centre(pair[0],6),[u,v]=centre(pair[1],6);
    return '<rect class="slab" style="--order:'+index+'" x="'+(Math.min(x,u)-43)+'" y="'+(Math.min(y,v)-43)+'" width="'+(Math.abs(u-x)+86)+'" height="'+(Math.abs(v-y)+86)+'" rx="20"/>';
  }
  function paint({n=6,holes=[],marks=false,tiles=[],arms=[],trail=[],loop=false,flash=false}){
    const size=n*100;
    const striped=s.step===1&&s.phase===-1;
    if(board.children.length!==n*n+1){
      board.style.setProperty('--n',n);
      const keys=Array.from({length:n*n},(_,i)=>'<button type="button" data-cell="'+i+'"></button>').join('');
      board.innerHTML=keys+'<svg viewBox="0 0 '+size+' '+size+'" aria-hidden="true"></svg>';
    }
    for(let i=0;i<n*n;i++){
      const key=board.children[i];
      const hole=holes.indexOf(i),order=trail.indexOf(i),tile=tiles.find(p=>p.includes(i));
      const type=striped?i%2:M.color(i,n);
      const mark=marks?(type?'◆':'●'):'';
      const icon=hole===0?'舱':hole===1?'风':n===5?(i===1?'起':i===24?'终':''):'';
      let cls=marks?(type?'diamond':'circle'):'';
      if(hole>=0)cls+=hole?' vent':' hatch';
      if(n===5){
        if(order>=0)cls+=' visited';
        if(i===1||i===24)cls+=i===1?' launch':' goal';
        if(i===trail.at(-1))cls+=' here';
      }
      if(s.step===0&&i===selected)cls+=' picked';
      if(tile)cls+=' covered';
      for(const [k,a] of arms.entries())if(a.includes(i))cls+=k?' second':' first';
      key.className=cls;
      const code=icon||(order>=0?String(order+1):tile&&!marks?'':mark);
      key.replaceChildren();
      if(code){
        const glyph=document.createElement('span');
        glyph.textContent=code;
        key.append(glyph);
      }
      if(mark&&(icon||order>=0)){
        const badge=document.createElement('small');
        badge.textContent=mark;
        key.append(badge);
      }
      const info=[M.pos(i,n),icon,marks?(type?'菱形':'圆点'):'',order>=0?'第'+(order+1)+'间':'',
        tile?'与'+M.pos(tile[0]===i?tile[1]:tile[0])+'成对':''].filter(Boolean);
      key.setAttribute('aria-label',info.join(' '));
    }
    const svg=board.lastElementChild;
    svg.setAttribute('class',flash?'show-motion':'');
    svg.innerHTML=(loop?poly([...M.loop,0],6,'tour'):'')+
      arms.map((a,k)=>poly(a,6,k?'arm-b':'arm-a')).join('')+
      tiles.map(slab).join('')+poly(trail,5,'route');

  }
  function captions(title,status,legend,info){
    $('boardTitle').textContent=title;
    $('boardStatus').textContent=status;
    $('legend').textContent=legend;
    $('notice').textContent=info;
  }

  function workshop(note){
    const count=s.tiles.length;
    paint({holes:[0,s.vent],tiles:s.tiles});
    pressed($('move'),moving);
    $('move').textContent=moving?'取消移位':'换通风口';
    $('resetFloor').disabled=$('undo').disabled=count===0;
    $('auto').disabled=count===17;
    const instruction=moving?'点选除舱口外的任一格。挡住新通风口的地板会自动移开。':
      selected!==null?'已选 '+M.pos(selected)+'。再点一个共边的空格，或点原格取消。':
      count===17?'这套铺法可行！换个位置试试，怎样才能一次说清所有位置？':
      '点两个共边的空格放一块，点已铺的就能取回。也可以点“试铺一遍”。';
    captions('检修舱 · 6 × 6','已铺 '+count+' / 17 块','舱口（1，1）　通风口'+M.pos(s.vent)+'　还空 '+(34-2*count)+' 格',note||instruction);
  }
  function place(i){
    if(i===0)return workshop('左上角是固定舱口，不能占用。');
    if(moving){
      s.probe=s.vent=i;
      s.tiles=s.tiles.filter(p=>!p.includes(i));
      moving=false;
    }else if(i===s.vent)return workshop('通风口要留空。想改位置，先点“换通风口”。');
    else if(s.tiles.some(p=>p.includes(i)))s.tiles=s.tiles.filter(p=>!p.includes(i));
    else if(selected===null){selected=i;return workshop();}
    else if(selected!==i){
      if(!M.adjacent(selected,i))return workshop('两格必须共用一条边。请再选一次，或点原格取消。');
      s.tiles.push([selected,i]);
    }
    selected=null;
    workshop();save();
  }
  $('resetFloor').onclick=()=>{moving=false;selected=null;s.tiles=[];workshop();save();};
  $('move').onclick=()=>{selected=null;moving=!moving;workshop();};
  $('undo').onclick=()=>{moving=false;selected=null;s.tiles.pop();workshop();save();};
  $('auto').onclick=()=>{
    moving=false;selected=null;
    s.tiles=M.trial(s.tiles,s.vent);
    book.help(0,'看过一次试铺');
    workshop(s.tiles.length===17?'这套铺法行得通。还有别的位置吗？':
      '保留已铺的地板，按行优先横放，放不了再试竖放。这里卡住了，能说明别的铺法也不行吗？');
    save();
  };

  function proof(flash=false,compare=false){
    const v=s.probe,k=s.phase,striped=k===-1;
    const samples=[[7,8],[15,21]];
    const {pairs,arms}=M.plan(v),ok=M.color(v)===1;
    const [a,b]=arms.map(arm=>arm.length);
    const here='通风口'+M.pos(v);
    const balance=ok?'剩 17 ●、17 ◆':'剩 16 ●、18 ◆';
    const notice='点任一格移动通风口，看看结论是否还成立。';
    current('phase',Math.max(0,k));
    $('modes').hidden=k>0;
    $('compare').hidden=k!==3||v!==example.vent;
    pressed($('compare'),compare);
    $('compare').textContent=compare?'回到沿环的铺法':'对比按行试铺';
    $('example').hidden=striped;
    $('example').textContent=v===example.vent?'换到（6，6）':'换到（4，5）';
    pressed($('stripes'),striped);pressed($('alternate'),!striped);
    let html;
    if(striped){
      paint({marks:true,tiles:samples});
      captions('先拿完整地面做个实验','按列标记','横放一块，竖放一块。','点“每行错开”，看看上下相邻的标记还会不会相同。');
      html='<h2>为什么要给格子做标记？</h2><p>不管通风口在哪儿，剩下的面积都是 6 × 6 − 2 = 34 格。单看面积，35 个位置分不出好坏。</p>'+
        '<p>换个问题。怎么标记，才能让每块地板都盖住一个圆点和一个菱形？</p>'+
        '<div class="rf-call">图中每一列都用同一种标记。横放能盖住一个 ● 和一个 ◆，竖放却盖住了两个 ◆。下一行怎么标才能补上这个漏洞？</div>';
    }else if(k===0){
      paint({holes:[0,v],marks:true,tiles:samples.filter(p=>!p.includes(v))});
      captions('交错标记',balance,here+'　'+(ok?'两种标记一样多':'两种标记不一样多'),notice);
      html='<h2>横放、竖放，都一边一个</h2><p>同一行左右交替，下一行再把两种标记对调。这样，上下左右共边的格子一定不同。给格子加上这样的标记，叫作<b>染色</b>。</p>'+
        '<p>完整地面每行各有 3 个 ● 和 3 个 ◆，各有 18 个。舱口占了一个 ●。每铺一块都同时用掉一个 ● 和一个 ◆，两者的数量差不会变。这样的量叫作<b>不变量</b>。</p>'+
        '<div class="rf-call">17 块地板需要 17 个 ● 和 17 个 ◆。通风口必须占一个 ◆。所以<b>最多有 18 个位置</b>。</div>'+
        '<p>现在'+here+'占的是'+(ok?' ◆，数量刚好。可地板还得两格相邻，能保证铺出来吗？':' ●，再怎么摆都会多出两个 ◆。试着把“风”换到 ◆ 上。')+'</p>';
    }else if(k===1){
      paint({loop:true,marks:true,holes:[0,v],flash});
      captions('先连接全部 36 格','闭合一圈','线暂时穿过两个开口。','沿线走一圈，留意每一步会换成什么标记。');
      html='<h2>给每一格找个邻居</h2><p>剩下的 18 个位置都能铺吗？试着把空格串成一条条链。只要每条链的格子数是偶数，而且前后两格共边，就能从头开始两两配对。</p>'+
        '<p>先把两个开口也算进来。<b>留出第一列当回程路</b>。从舱口沿第一行向右，接着在第 2 到第 6 列来回走，最后沿第一列回到舱口。</p>'+
        '<div class="rf-call">这一圈恰好经过每格一次，末格与首格也共边。把两个开口从圈里拿掉，剩下的格子会怎样分开？</div>'+
        '<p class="rf-small">绕成环有个好处。哪怕舱口搬了家，我们也可以从新的舱口出发，沿这同一条线走一圈。</p>';
    }else if(k===2){
      paint({marks:true,holes:[0,v],arms,flash});
      captions('沿环去掉两个开口',a+' 格 ＋ '+b+' 格','青线 '+a+' 格　橙线 '+b+' 格',a===0||b===0?'两孔在环上相邻，短的一段没有格子，0 也是偶数。':notice);
      html='<h2>数步数，还是数格子？</h2><p>从舱口出发，沿环向两个方向都能走到通风口。每走一步就换一次标记。从 ● 出发，走 1 步到 ◆，走 2 步又到 ●。两端标记不同，就要走奇数步。</p>'+
        '<p>例如走 5 步，连起点在内有 6 格。去掉两个端点，中间剩 4 格。一般地，<b>中间的格数 = 步数 − 1</b>。奇数步就留下偶数格。</p>'+
        '<div class="rf-call">'+here+'与舱口'+(ok?'异色。两条路分别走 '+(a+1)+' 步和 '+(b+1)+' 步。拿掉两端，各剩 '+a+' 格和 '+b+' 格，都是偶数。':'同色。两条路都是偶数步，各剩 '+a+' 格和 '+b+' 格，都是奇数。换到一个 ◆ 上比较。')+'</div>';
    }else{
      paint({holes:[0,v],marks:true,tiles:compare?stalled:pairs,flash});
      if(compare)captions('先放一块，再按行试铺','16 块 · 还空 2 格','通风口仍在（4，5）','第 1 行末格和第 6 行末格相隔太远。换一种安排，能铺满吗？');
      else captions('逐段两两配对',ok?'17 块 · 刚好铺满':'同色孔 · 无解',ok?'第一段 '+a/2+' 块　第二段 '+b/2+' 块':balance,ok?notice:'点任意一个 ◆，看这条环怎样给出完整铺法。');
      html='<h2>同一条环，解决全部位置</h2><p>只要风口放在 ◆ 上，两段就都是偶数格。从每段的一头开始，第 1、2 格铺一块，第 3、4 格铺一块，依次铺下去。相邻两格共边，两段也不会抢同一格。</p>'+
        (compare?'<p>第 2 行最右边先横放一块，再按行试铺，剩下两格不相邻。<b>这种铺法卡住了</b>。取下地板，回到沿环的铺法，通风口不用动。</p>':
        '<p>'+(ok?'这里用了 <b>'+a/2+' ＋ '+b/2+' = 17 块</b>。':'这里两孔都占 ●。数量已经对不上，换一种铺法也没用。')+' 若两个开口在环上紧挨着，空的一段用 0 块就好。</p>')+
        '<div class="rf-call">先排除所有 ●，再为每个 ◆ 构造出铺法。能选的通风口位置恰好有 <strong>18 个</strong>。</div>'+
        '<p class="rf-small">要铺满，两种标记就必须一样多，这叫作必要条件。要证明一定能铺满，我们还给出了沿环配对的办法。</p>';
    }
    $('argument').innerHTML=html;
    $('limits').hidden=k!==3;
    $('advance').textContent=striped?'试着把下一行错开 →':[ok?'这个位置能铺吗？ →':'选（4，5），试着铺出来 →','拿掉两个开口 →','沿线铺地板 →','自己接手巡检车 →'][k];
  }
  function setPhase(k){
    s.phase=k;
    proof(true);save();
  }
  function probe(i){
    if(i===0){$('notice').textContent='这是固定舱口。另选一格做通风口。';return;}
    if(s.phase===-1){$('notice').textContent='现在用整块地面试标记。点“每行错开”后就能换通风口。';return;}
    s.probe=i;proof(true);save();
  }
  $('compare').onclick=()=>proof(true,$('compare').getAttribute('aria-pressed')!=='true');
  $('example').onclick=()=>probe(s.probe===example.vent?35:example.vent);
  $('stripes').onclick=()=>setPhase(-1);
  $('alternate').onclick=()=>setPhase(0);
  for(const b of document.querySelectorAll('[data-phase]'))b.onclick=()=>setPhase(+b.dataset.phase);
function patrol(note='',flash=false){
    const path=demo?M.tour:s.route;
    const at=path.at(-1);
    paint({n:5,trail:path,marks:demo,flash});
    $('back').disabled=$('clear').disabled=demo||path.length===1;
    $('toggle').hidden=!last.done;
    $('toggle').textContent=demo?'看我的路线':'看示范路线';
    const instruction=demo?'菱形出发，圆点结束。切回自己的路线还可以继续走。':
      at===24?'到达终点。可以退回去改走另一条路。':
      '点共边的下一间向前走。走错了可以退一步，也可以在纸上画。';
    captions(demo?'示范路线':'巡检记录','经过 '+path.length+' 间 · 走了 '+(path.length-1)+' 步',
      '起（1，2）　终（5，5）　当前'+M.pos(at,5),note||instruction);
  }
  function visit(i){
    if(demo)return patrol('点“看我的路线”，就能继续操作了。');
    if(i===s.route.at(-2))s.route.pop();
    else if(M.canVisit(s.route,i))s.route.push(i);
    else return patrol(s.route.at(-1)===24?'已经到终点。可以退一步再走。':s.route.includes(i)?'这间已经过了。要改道，可以先退一步。':'下一间必须与当前房间共用一条边。');
    patrol();save();
  }
  $('back').onclick=()=>visit(s.route.at(-2));
  $('clear').onclick=()=>{s.route=[1];patrol();save();};
  $('toggle').onclick=()=>{demo=!demo;patrol('',demo);};
  $('trace').onclick=()=>{
    demo=true;patrol('',true);
    board.scrollIntoView({block:'center'});
  };
  board.onclick=e=>{
    const key=e.target.closest('[data-cell]');
    if(key)[place,probe,visit][s.step](Number(key.dataset.cell));
  };

  function display(){
    moving=false;selected=null;
    current('step',s.step);
    for(const b of document.querySelectorAll('[data-step]'))b.classList.toggle('done',book.records[+b.dataset.step].done);
    [['workshop','tileTools'],['proof','proofTools'],['patrol','routeTools']].forEach(([panel,tools],i)=>{
      $(panel).hidden=$(tools).hidden=i!==s.step;
    });
    [workshop,proof,patrol][s.step]();
  }
  function go(step){
    if(step===1&&s.step!==1){
      book.help(0,'查看检修舱推导');
      book.help(1,'打开验证方案');
    }
    s.step=step;
    display();save();
    const nav=document.querySelector('.rf-steps');
    if(nav.getBoundingClientRect().top<0)nav.scrollIntoView();
  }
  for(const b of document.querySelectorAll('[data-step]'))b.onclick=()=>go(+b.dataset.step);
  $('investigate').onclick=()=>{
    book.submit(0,$('guess').value);
    book.finish(0,'离开试铺时，通风口在'+M.pos(s.vent)+'，已铺 '+s.tiles.length+' 块');
    go(1);
  };
  $('advance').onclick=()=>{
    if(s.phase<0)return setPhase(0);
    if(s.phase===0&&!M.color(s.probe))s.probe=example.vent;
    if(s.phase<3)return setPhase(s.phase+1);
    book.finish(1,'看过排除与构造的结论');
    go(2);
  };
  const feedback=$('feedback');
  function reveal(){
    $('solution').hidden=false;
    $('responses').hidden=true;
    $('answer').readOnly=$('idea').readOnly=true;
    feedback.textContent=last.attempts.at(-1)?.correct?'间数正确！再核对你给出的理由和路线。':'你可以对照路线自己核对，口答和理由不自动判分。';
    document.querySelector('[data-step="2"]').classList.add('done');
  }
  $('attempt').onsubmit=e=>{
    e.preventDefault();
    if(last.done)return;
    const value=$('answer').value,correct=M.judge(value);
    if(correct===null){feedback.textContent='请填整数，单位用“间”。这次还没有记作答案。';return;}
    book.submit(2,value,correct,$('idea').value);
    if(correct){
      book.finish(2,'间数正确，理由和路线自行核对');
      reveal();demo=true;patrol('',true);
    }else{
      book.help(2,'作答后查看思考方向');
      feedback.textContent=Number(window.answerInUnit(value,'间'))>=25?
        '再检查起点和终点。巡查的房间数和走过的步数相差多少？':
        '还能多走几间吗？试试换一次转弯的位置。你可以修改后再核对。';
    }
  };
  $('hint').onclick=()=>{
    book.help(2,'提示 · 看每一步的变化');
    feedback.textContent='从起点走一步，行号加列号的奇偶性会怎样变？想想走完所有房间需要几步。';
  };
  $('show').onclick=()=>{
    book.help(2,'查看巡检推导');
    if($('idea').value.trim())book.note(2,$('idea').value.trim());
    book.finish(2,'已查看，口答或思路自核');
    reveal();demo=true;patrol('',true);
  };
  for(const [i,id] of [[0,'guess'],[2,'answer'],[2,'idea']]){
    const input=$(id),raw=book.records[i].draft[id];
    if(typeof raw==='string')input.value=raw;
    input.oninput=()=>book.draft(i,{[id]:input.value});
  }
  if(last.done){reveal();demo=true;}
  else if(last.first)feedback.textContent='上次的答案还可以再想想。';
  display();
})();
