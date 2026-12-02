'use strict';
(()=>{
  const root=document.querySelector('#rotor-teaching');if(!root)return;
  const $=s=>root.querySelector(s),$$=s=>root.querySelectorAll(s),M=window.RotorModel;
  let page=0,spacing=0,part='all',view='pair',density=1,rpm=100,velocity='still',phase=0,raf=0,last=0,playing=false;
  const parts={
    all:['整机：各有分工，连成一个整体','这张图画了 11 个主要组件：机架 1 个、电池 1 个、控制/调速模块 1 个、电机 4 个、旋翼 4 个。先看组装状态，再拖动下面的滑杆拆开。'],
    battery:['电池：提供能量','电池把电能送给电机。它供能，却不能在没有空气时，单靠让旋翼转动就把整机托起来。'],
    control:['控制/调速：分配电机的转速','飞控给出指令，电子调速器驱动电机；这里把它们合画为一个功能模块，省略传感器和布线。'],
    motor:['电机：把电能变成转动','四个电机分别带动四副旋翼。轴和轴承等连接把旋翼承受的力传到电机安装座；安装座固定在机架上。内部连接未在图中展开。'],
    prop:['旋翼：直接与空气相互作用','转动的叶片像旋转的机翼，让空气总体向下加速；空气同时给叶片向上的作用力。桨毂固定在电机转轴上，力能沿连接传给机身。'],
    frame:['机架：连接各部件，传递载荷','电机安装在四个机臂末端，电池等部件固定在机架上。空气的力通过旋翼、轴与安装连接传到机架，带动整个无人机。图中省略紧固件。']
  };
  function stop(){playing=false;cancelAnimationFrame(raf);raf=0;last=0;$('#rt-play').textContent='播放连续气流';$('#rt-play').setAttribute('aria-pressed','false');}
  function drawAssembly(){
    $('#rt-drawing').innerHTML=window.RotorDrawing.frames[spacing];
    $('#rt-spacing-value').textContent=`${spacing*25}%`;
    const matches=id=>part==='all'||id===part||id.startsWith(part+'-');
    $('#rt-drawing').querySelectorAll('[data-item]').forEach(e=>{e.style.opacity=matches(e.dataset.item)?'1':'.16';});
    $('#rt-drawing').querySelectorAll('[data-fill]').forEach(e=>{if(!matches(e.dataset.fill))e.style.fill='#f7f7f3';});
    $('#rt-part-title').textContent=parts[part][0];$('#rt-part-detail').textContent=parts[part][1];
    $$('[data-rt-part]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rtPart===part)));
    $$('[data-rt-spacing]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.rtSpacing)===spacing)));
  }
  function drawFlow(){
    const empty=density===0;
    $('#rt-parcels').style.display=empty||view==='drone'?'none':'';
    $('#rt-air-force').style.display=empty||view==='drone'?'none':'';
    $('#rt-drone-force').style.display=empty||view==='air'?'none':'';
    $('#rt-gravity').style.display=view==='drone'?'':'none';
    $('#rt-flow-status').textContent=empty?'真空中没有空气：电机仍可带动旋翼转动，但没有旋翼空气推力。重力仍在。':view==='air'?'只看空气：旋翼给空气向下的力，使通过旋翼的气流总体向下加速。':view==='drone'?'只看整机：空气给旋翼向上的推力，地球给整机向下的重力。这两个力才可以相加求整机的合力。':'这对大小相等、方向相反的力，分别作用在空气和旋翼上，不是在同一个物体上相互抵消。';
    $('#rt-step').disabled=empty;$('#rt-play').disabled=empty;
    $$('[data-rt-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rtView===view)));
    $$('[data-rt-density]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.rtDensity)===density)));
    drawParcels();
  }
  function drawParcels(){
    $$('.rt-air-dot').forEach((e,i)=>{const p=(phase+Math.floor(i/3)/4)%1;const y=25+290*(.3*p+.7*p*p);e.setAttribute('cy',String(y));});
  }
  function tick(now){if(!playing)return;if(last)phase=(phase+Math.min((now-last)/1000,.08)*.35)%1;last=now;drawParcels();raf=requestAnimationFrame(tick);}
  function drawBalance(){
    const m=M.state(rpm,1);$('#rt-rpm-value').textContent=rpm+'%';$('#rt-thrust').textContent=m.thrust.toFixed(1)+' N';$('#rt-net').textContent=(m.net>0?'+':'')+m.net.toFixed(1)+' N';
    const length=m.thrust*7;$('#rt-balance-up').setAttribute('d',`M260 210V${210-length}`);$('#rt-balance-up').style.display=m.thrust?'':'none';
    $('#rt-balance-up-label').textContent=`空气推力 ${m.thrust.toFixed(1)} N ↑`;
    $('#rt-motion').textContent=M.motion(rpm,velocity);
    $$('[data-rt-rpm]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.rtRpm)===rpm)));
    $$('[data-rt-velocity]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rtVelocity===velocity)));
    $('#rt-balance-scene').setAttribute('aria-label',`重力12牛，推力${m.thrust.toFixed(1)}牛。${M.motion(rpm,velocity)}`);
  }
  function show(n){stop();page=n;$$('[data-rt-panel]').forEach(p=>p.hidden=Number(p.dataset.rtPanel)!==page);$$('[data-rt-page]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.rtPage)===page)));}
  $$('[data-rt-page]').forEach(b=>b.onclick=()=>show(Number(b.dataset.rtPage)));
  $$('[data-rt-next]').forEach(b=>b.onclick=()=>{show(Number(b.dataset.rtNext));$('.rt-tabs').scrollIntoView({block:'start'});});
  $('#rt-spacing').oninput=e=>{spacing=Number(e.target.value);drawAssembly();};
  $$('[data-rt-spacing]').forEach(b=>b.onclick=()=>{spacing=Number(b.dataset.rtSpacing);$('#rt-spacing').value=spacing;drawAssembly();});
  $$('[data-rt-part]').forEach(b=>b.onclick=()=>{part=b.dataset.rtPart;drawAssembly();});
  $$('[data-rt-view]').forEach(b=>b.onclick=()=>{view=b.dataset.rtView;drawFlow();});
  $$('[data-rt-density]').forEach(b=>b.onclick=()=>{stop();density=Number(b.dataset.rtDensity);drawFlow();});
  $('#rt-play').onclick=()=>{if(playing){stop();return;}playing=true;$('#rt-play').textContent='暂停气流';$('#rt-play').setAttribute('aria-pressed','true');raf=requestAnimationFrame(tick);};
  $('#rt-step').onclick=()=>{stop();phase=(phase+.12)%1;drawFlow();};
  $('#rt-rpm').oninput=e=>{rpm=Number(e.target.value);drawBalance();};
  $$('[data-rt-rpm]').forEach(b=>b.onclick=()=>{rpm=Number(b.dataset.rtRpm);$('#rt-rpm').value=rpm;drawBalance();});
  $$('[data-rt-velocity]').forEach(b=>b.onclick=()=>{velocity=b.dataset.rtVelocity;drawBalance();});
  $('#rt-open-practice').onclick=()=>{const p=document.querySelector('#rotor-practice');p.open=true;p.scrollIntoView({block:'start'});};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});window.addEventListener('pagehide',stop);
  drawAssembly();drawFlow();drawBalance();show(0);
})();
