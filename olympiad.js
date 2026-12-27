/* Optional, one problem at a time. The original lesson owns its record and progress. */
(function(root){
  'use strict';
  const day = ms => {
    const d=new Date(ms);
    return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
  };
  const time = value => Number.isSafeInteger(value)&&value>0?value:0;
  function attempt(log,key){
    const v=log.checkpoint?.olympiad?.[key]||{};
    return {scene:typeof v.scene==='string'?v.scene.slice(0,500):'',beforeHint:typeof v.beforeHint==='string'?v.beforeHint.slice(0,240):'',
      text:typeof v.text==='string'?v.text.slice(0,240):'',hint:v.hint===true,
      shown:time(v.shown),route:['paper','wrote','read'].includes(v.route)?v.route:'',
      self:['clear','unsure'].includes(v.self)?v.self:''};
  }
  function pick(history,cards,now,skip,timer){
    const today=day(now),earliest=new Date(now);
    // Next local day, with two grace days for missed visits. No backlog.
    earliest.setDate(earliest.getDate()-3);
    if(skip===today||history.some(s=>day(attempt(s,'later').shown)===today))return null;
    // Do not serve an older attempt from a course that has since been restarted.
    const latest=new Map();
    for(const s of history){
      if(!cards[s.courseId]?.[1]||!s.records?.length)continue;
      if(!latest.has(s.courseId)||s.updatedAt>latest.get(s.courseId).updatedAt)latest.set(s.courseId,s);
    }
    const choices=[];
    for(const s of latest.values()){
      const first=attempt(s,'now'),later=attempt(s,'later');
      if(later.shown)continue;
      const done=s.records.every(r=>r.done);
      if(s.courseId==='yinghua'){
        const run=s.checkpoint?.timed;
        if(!done||!timer?.valid(run)||run.stopped!=null||timer.position(run,now).phase!=='review')continue;
      }
      // Opening the page or looking at a hint alone does not schedule a review.
      // The repair hub also offers single questions. Language answers cannot trigger math.
      const visit=['repair','repair-direction-01'].includes(s.courseId)&&s.checkpoint?.mathVisit;
      const individual=visit&&s.records[visit.index]?.done&&time(visit.at);
      const anchor=Math.max(first.shown,done?time(s.completedAt):0,individual||0);
      if(!anchor||day(anchor)>=today||day(anchor)<day(earliest))continue;
      const last=individual?s.records[visit.index]:s.records.at(-1),needs=first.self==='unsure'||first.hint||first.route==='read'||
        last.first?.correct===false||last.first?.helped||String(last.first?.answer).startsWith('暂时不确定')||/仍需|有疑问|没想|不确定/.test(last.self);
      choices.push({session:s,anchor,needs:!!needs});
    }
    choices.sort((a,b)=>Number(b.needs)-Number(a.needs)||b.anchor-a.anchor);
    return choices[0]?.session||null;
  }
  if(typeof module==='object'&&module.exports){module.exports={day,attempt,pick};return;}
  const F=root.LearningFeedback,cards=root.OlympiadCards;
  if(!F||!cards||typeof HTMLDialogElement==='undefined')return;
  const home=document.querySelector('#continue-card');
  const skipKey='curiosity-station:olympiad:skip-day';
  let dismissed=0;
  function skipDay(){
    try{return Number(localStorage.getItem(skipKey))||dismissed;}catch{return dismissed;}
  }
  function el(tag,cls,text){
    const node=document.createElement(tag);
    node.className=cls;
    if(text!==undefined)node.textContent=text;
    return node;
  }
  function button(text,fn,cls=''){
    const b=el('button','om-action '+cls,text);
    b.type='button';b.onclick=fn;return b;
  }
  // A temporary drawing layer, kept with the problem until the dialog closes.
  // SVG coordinates follow the same background through changes of orientation.
  function workspace(task){
    const section=el('div','om-workspace'),surface=el('div','om-surface');
    if(task.sketch){
      const image=el('img','om-material');
      // Reserve the SVG's real aspect ratio before the first network response.
      if(task.size)[image.width,image.height]=task.size;
      image.alt=task.alt;
      image.onerror=()=>{image.replaceWith(el('p','om-alt',task.alt));};
      image.src=task.sketch;surface.append(image);
    }
    section.append(surface);
    if(!task.draw)return section;
    const ns='http://www.w3.org/2000/svg',ink=document.createElementNS(ns,'svg');
    ink.setAttribute('viewBox','0 0 1000 1000');ink.setAttribute('preserveAspectRatio','none');
    ink.setAttribute('aria-hidden','true');surface.append(ink);
    let active=null;
    const startText=task.sketch?'在图上画':'打开草稿纸';
    const pen=button(startText,()=>{
      const enabled=surface.classList.toggle('om-drawing');
      surface.hidden=false;pen.setAttribute('aria-pressed',String(enabled));
      pen.textContent=enabled?'收笔，继续滚动':startText;
      active=null;
    },'om-pen');
    pen.setAttribute('aria-pressed','false');
    const undo=button('撤销',()=>{ink.lastElementChild?.remove();active=null;undo.disabled=!ink.childElementCount;},'om-plain');
    undo.disabled=true;
    if(!task.sketch){surface.classList.add('om-paper');surface.hidden=true;}
    const tools=el('div','om-row');
    tools.append(pen,undo,el('span','','选做 · 关窗后笔迹清空'));
    section.append(tools);
    function point(e){
      const r=ink.getBoundingClientRect();
      const p=ink.createSVGPoint();
      p.x=(e.clientX-r.left)*1000/r.width;p.y=(e.clientY-r.top)*1000/r.height;
      return p;
    }
    ink.onpointerdown=e=>{
      if(active||e.button!==0||!surface.classList.contains('om-drawing'))return;
      ink.setPointerCapture(e.pointerId);
      const line=document.createElementNS(ns,'polyline'),p=point(e);
      line.points.appendItem(p);line.points.appendItem(p);
      ink.append(line);
      active={id:e.pointerId,line};undo.disabled=false;
    };
    ink.onpointermove=e=>{
      if(active?.id!==e.pointerId)return;
      const points=active.line.points;
      if(points.length>=3000)return;
      points.appendItem(point(e));
    };
    ink.onlostpointercapture=ink.onpointercancel=ink.onpointerup=e=>{if(active?.id===e.pointerId)active=null;};
    return section;
  }
  function present(id,log,key,onClose){
    if(document.querySelector('.om-dialog'))return;
    const later=key==='later',task=cards[id][later?1:0],state=attempt(log,key);
    state.scene=task.scene;
    const box=el('dialog','om-dialog');
    box.setAttribute('aria-labelledby','om-title');
    const close=()=>box.close();
    box.onclose=()=>{box.remove();onClose();};
    const title=el('h2','','你想从哪里入手？');title.id='om-title';
    const head=el('div','om-head');
    head.append(el('strong','',later?'隔天回想　/　只这一题':'换个场景　/　只这一题'),button('关闭 ×',close,'om-plain'));
    const scene=el('p','om-scene',task.scene);
    const work=el('div','om-work'),notice=el('p','om-notice');
    notice.setAttribute('role','status');
    box.append(head,title,scene);
    if(task.sketch||task.draw)box.append(workspace(task));
    box.append(work,notice);
    function save(){
      const part={now:attempt(log,'now'),later:attempt(log,'later'),[key]:{...state}};
      log.point({olympiad:part});
      notice.textContent=F.storageError?'本机暂时无法保存，可以继续口答和核对。':'';
    }
    function result(focus){
      title.textContent='回到条件，核对你的想法';
      work.replaceChildren();
      const route=state.route==='read'?'直接看了讲解':state.route==='paper'?'自报已口答或写在纸上':'自己的想法';
      const prior=el('p','om-prior',route+(state.hint?' · 用过提示':'')+(state.text?'　'+state.text:''));
      const answer=el('h3','om-result',task.answer);answer.tabIndex=-1;
      if(state.beforeHint&&state.beforeHint!==state.text)work.append(el('p','om-prior','看提示前　'+state.beforeHint));
      work.append(prior,answer,el('p','om-why',task.why));
      if(task.figure){
        const proof=el('details','om-bridge'),img=el('img','om-figure');
        img.src=task.figure;img.alt=task.caption;
        proof.append(el('summary','','展开图解，自己核一遍'),img);
        work.append(proof);
      }
      const bridge=el('details','om-bridge');
      bridge.append(el('summary','','和原课有什么联系？'),el('p','',task.bridge));
      work.append(bridge);
      const options=el('div','om-row');
      const response=el('p','om-small');
      function reflect(value){
        const message=value==='clear'?'我能讲清依据':'还想再理一理';
        if(value!==state.self){state.self=value;save();}
        for(const b of options.children)b.setAttribute('aria-pressed',String(b.textContent===message));
        response.textContent=value==='clear'?'想想看，哪条条件一改，你的第一步也得跟着改？':'把最拿不准的那一步留着，今天可以先到这里。';
      }
      options.append(button('我能讲清依据',()=>reflect('clear')),button('还想再理一理',()=>reflect('unsure')));
      work.append(el('p','om-small','可选自评 · 口答和思路不自动判分'),options,response);
      if(state.self)reflect(state.self);
      if(later&&home){
        const row=F.courses.find(r=>r[0]===id);
        const link=el('a','om-origin','想回看原课？'+row[1]+' ↗');link.href=row[2];
        work.append(link);
      }
      work.append(button(later?'今天到这里':'收好，回到原课',close,'om-main'));
      if(focus)answer.focus();
    }
    if(state.shown)result(false);
    else{
      const text=el('textarea','om-idea');
      text.rows=2;text.maxLength=240;text.value=state.text;text.id='om-idea';
      const prompt=el('label','om-small','先想好第一步和理由。可以口答、用纸笔，或在这里写一句。');
      prompt.htmlFor=text.id;
      const light=el('p','om-light',task.hint);
      light.hidden=!state.hint;
      const assist=button('给一点线索',()=>{state.beforeHint=state.text;state.hint=true;light.hidden=false;assist.hidden=true;save();light.focus();},'om-plain');
      light.tabIndex=-1;assist.hidden=state.hint;
      function reveal(route){
        if(state.shown)return;
        state.route=route;state.shown=Date.now();
        save();
        result(true);
      }
      const check=button('',()=>reveal(state.text.trim()?'wrote':'paper'),'om-main');
      const sync=()=>{check.textContent=state.text.trim()?'留住想法，核对依据':'已口答或写在纸上，核对依据';};
      sync();text.oninput=()=>{state.text=text.value;sync();save();};
      const tools=el('div','om-row');
      tools.append(assist,button('暂时没思路，看看讲法',()=>reveal('read'),'om-plain'));
      work.append(prompt,text,tools,light,check);
    }
    document.body.append(box);box.showModal();
  }

  function mount(log,id,container){
    if(!container)document.querySelector('.om-bar')?.remove();
    const now=cards[id]?.[0],revisit=attempt(log,'later').shown;
    if(!cards[id]||(!now&&!revisit))return;
    const bar=el('aside','om-bar');
    bar.append(el('span','',now?'换个场景 · 选做，口答就好':'上次的隔天回想'));
    if(now){
      const go=button('',()=>present(id,log,'now',update),'om-open');
      function update(){
        go.textContent=attempt(log,'now').shown?'回看这次思路 ↗':'独立试一题 →';
      }
      update();bar.append(go);
    }
    if(revisit)bar.append(button('回看隔天题',()=>present(id,log,'later',()=>{}),'om-plain'));
    if(container)container.append(bar);
    else document.querySelector('main')?.after(bar);
  }

  if(home){
    const bar=el('aside','om-bar om-home');
    home.after(bar);
    function refresh(){
      if(document.querySelector('.om-dialog'))return;
      const s=pick(F.history(),cards,Date.now(),skipDay(),root.YinghuaTime);
      bar.hidden=!s;
      if(!s)return;
      const start=button('自己试试 →',()=>{
        const current=pick(F.history(),cards,Date.now(),skipDay(),root.YinghuaTime);
        if(!current)return refresh();
        const log=F.create(current.title,current.records);
        present(current.courseId,log,'later',refresh);
      },'om-open');
      const skip=button('今天跳过',()=>{
        dismissed=day(Date.now());
        try{localStorage.setItem(skipKey,String(dismissed));}catch{ /* Session only. */ }
        refresh();
      },'om-plain');
      bar.replaceChildren(el('span','','隔天回想 · 今天只推荐一题，随时可停'),start,skip);
    }
    refresh();
    for(const event of ['pageshow','storage','focus'])root.addEventListener(event,refresh);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
  }else if(document.querySelector('#lesson-frame')){
    // The standalone circle lesson writes through its existing sandbox bridge.
    // Only attach after its five questions, never create an empty competing attempt.
    if(new URLSearchParams(location.search).get('topic')!=='math')return;
    function circle(){
      if(document.querySelector('.om-dialog'))return;
      document.querySelector('.om-bar')?.remove();
      const s=F.history().find(x=>x.courseId==='math');
      if(s?.records.every(r=>r.done))mount(F.create(s.title,s.records),'math',document.body);
    }
    circle();
    for(const event of ['storage','pageshow'])root.addEventListener(event,circle);
  }else{
    // The timed challenge mounts only in its final review, never during the clock.
    document.addEventListener('lesson-session',e=>{
      const {log,id}=e.detail;
      if(id!=='yinghua'&&cards[id])mount(log,id);
    });
    root.OlympiadReview=mount;
  }
})(globalThis);
