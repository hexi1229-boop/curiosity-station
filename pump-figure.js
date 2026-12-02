/*
 * AIR / A ONE-WAY JOURNEY — original educational figure, Colorfigures engine.
 * Sources read 2026-12-02: OpenStax College Physics 2e 13.3; JP2006226270A.
 * Conceptual pump: two explicit base check valves; real pumps may use a cup seal
 * for intake. Tyre connector is held open; base delivery valve prevents return.
 * Paths: atmosphere -> intake seat -> lower chamber -> delivery seat -> hose -> tyre.
 * Supports: barrel bolted to foot; rod passes cap bushing and is fixed to piston;
 * valve seats fixed in base manifold; hose attached to manifold and tyre stem.
 * 3D geometry in illustrative units, NOT engineering dimensions. Pump model is
 * isothermal/quasi-static with finite dead volume, fixed inflated tyre volume.
 * Parts: foot, two tread pads, base manifold, barrel, cap & rod guide, piston seal,
 * piston disc, rod, wooden handle & grips, two seats/discs/springs and housings,
 * segmented hose, connector, valve stem, tyre tread ring, rim, spokes, hub.
 */
const pm=PumpModel;
let pumpUI, pumpAuto=0, pumpSerial=0, pumpClock=0, pumpDragging=null;
const pumpState=Object.assign(pm.create(2),{xr:0,xrT:0,pal:'mint',initialTire:2});
const pumpMat={teal:matOf('#429b8c'),rubber:matOf('#3c4349'),blue:matOf('#6499ca'),orange:matOf('#e89944'),wood:matOf('#b67e4e')};
const pumpHose=[[41,52,11],[49,52,11],[57,56,9],[66,58,6],[78,53,5],[88,40,7],[98,22,10],[102,12,14]];
const pumpStages={
 ready:['01','先猜一猜','轮胎里已经有压力。刚开始下压，空气就能进去吗？','先点「慢放一个来回」，或拖动把手自己试。'],
 compression:['02','先关门，再压缩','活塞下移，空气被困在越来越小的空间里。','进气阀关着；筒压还不够高，出气阀也关着。'],
 delivery:['03','压过轮胎，才送气','筒内压力略高于轮胎侧，出气阀被推开。','继续下压，空气经过软管进入轮胎。'],
 expansion:['04','先让残余空气膨胀','回拉开始时，筒底还留着高压空气。','容积变大、筒压降低；这时两个阀都还关着。'],
 intake:['05','外界空气推门进来','筒压略低于外界，进气阀打开。','轮胎侧的出气阀关着，里面的空气不会倒流回来。'],
 stop:['—','停住，看一眼','活塞停住，当前模型没有持续气流。','比较筒压和胎压，再轻推一小段，看哪个阀会打开。']
};
function pumpPart(list,bounds,svg){list.push({box:bounds,at:boxMid(bounds),svg});}
function pumpRod(list,a,b,r,m){pumpPart(list,[a.map((v,i)=>Math.min(v,b[i])-r),a.map((v,i)=>Math.max(v,b[i])+r)],rod(a,b,r,m,toneI,.9));}
function pumpRing(list,cx,cy,cz,R,r,material,n=40){
 const vertex=(a,b)=>[cx+r*Math.sin(b),cy+(R+r*Math.cos(b))*Math.cos(a),cz+(R+r*Math.cos(b))*Math.sin(a)];
 for(let i=0;i<n;i++)for(let j=0;j<8;j++){
  const a=i/n*Math.PI*2,b=j/8*Math.PI*2,aa=(i+1)/n*Math.PI*2,bb=(j+1)/8*Math.PI*2;
  const pts=[vertex(a,b),vertex(aa,b),vertex(aa,bb),vertex(a,bb)],mid=avg(pts);
  const nr=[Math.sin((b+bb)/2),Math.cos((b+bb)/2)*Math.cos((a+aa)/2),Math.cos((b+bb)/2)*Math.sin((a+aa)/2)];
  if(vis(nr))pumpPart(list,[pts[0].map((_,k)=>Math.min(...pts.map(p=>p[k]))),pts[0].map((_,k)=>Math.max(...pts.map(p=>p[k])))],face(pd(pts),toneI(nr,material)));
 }
}
function pumpValve(list,x,isOpen,isInlet,k){
 const col=isInlet?pumpMat.blue:pumpMat.orange;
 const housing=cylX(x-3,x+8,52,11,4.2,METAL,toneI,.9);
 const parts=[];
 pumpRing(parts,x-.45,52,11,2.8,.5,DARK,16);
 const lift=isOpen?2.7:0;
 pumpPart(parts,[[x+.05+lift,49,8],[x+.8+lift,55,14]],cylX(x+.05+lift,x+.8+lift,52,11,3,col,toneI,.8));
 const coils=Array.from({length:29},(_,i)=>[x+1+lift+(5-lift)*i/28,52+1.25*Math.cos(i/28*8*Math.PI),11+1.25*Math.sin(i/28*8*Math.PI)]);
 pumpPart(parts,[[x+1+lift,50.7,9.7],[x+6,53.3,12.3]],line(coils,.75));
 pumpPart(list,[[x-3,47.8,6.8],[x+8,56.2,15.2]],`<g opacity="${1-.88*k}">${housing}</g>`+(k>.01?`<g opacity="${k}">${byDepth(parts)}</g>`:''));
}
function pumpFlow(points,col,phase){
 let result=`<path d="${pd(points,false)}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linecap="round"/>`;
 for(let j=0;j<3;j++){
  const t=((phase+j/3)%1)*(points.length-1),i=Math.min(points.length-2,Math.floor(t)),a=points[i],b=points[i+1],u=t-i;
  const q=P(...a.map((v,k)=>v+(b[k]-v)*u));
  result+=`<circle cx="${q[0]}" cy="${q[1]}" r="${2*INK_K}" fill="#fff9e9" stroke="${col}" stroke-width="1.4"/>`;
 }
 const a=P(...points.at(-2)),b=P(...points.at(-1)),len=Math.hypot(b[0]-a[0],b[1]-a[1])||1,dx=(b[0]-a[0])/len,dy=(b[1]-a[1])/len;
 result+=fill(sp([b,[b[0]-5*dx+2.5*dy,b[1]-5*dy-2.5*dx],[b[0]-5*dx-2.5*dy,b[1]-5*dy+2.5*dx]]),col);
 return result;
}
function pumpScene(st,m){
 const k=ease(st.xr||0),z=14.8+59.2*st.volume,parts=[];
 let s=fill(pd(on(PZ(.05),ellUV(32,54,26,38,32))),'#d1d6c9')+fill(pd(on(PZ(.05),ellUV(104,31,13,35,32))),'#d1d6c9');
 pumpPart(parts,[[14,23,0],[42,80,5]],box(14,23,0,42,80,5,DARK,toneI,1.2));
 for(const y of [25,65]){
  pumpPart(parts,[[15,y,5],[41,y+13,6]],box(15,y,5,41,y+13,6,pumpMat.rubber,toneI,.6));
  for(let n=0;n<5;n++)pumpPart(parts,[[18+n*4,y,6],[18+n*4,y+13,6]],line([[18+n*4,y,6.15],[18+n*4,y+13,6.15]],.6));
 }
 pumpPart(parts,[[21,43,5],[39,61,14]],`<g opacity="${1-.9*k}">${box(21,43,5,39,61,14,METAL,toneI,1)}</g>`);
 const outer=cyl(30,52,14,82,9.5,m,tone,1.8,32);
 let inn='';
 if(k>.001){
  const inner=[];
  // Gas tint occupies the lower chamber only; more pressure -> denser warm tint.
  const gcol=mix('#afd4e0','#e9a057',Math.min(1,(pm.pressure(st)-1)/3));
  inn+=`<g opacity=".22">${cyl(30,52,14,z-.8,7.7,matOf(gcol),toneI,0,24)}</g>`;
  const count=Math.max(5,Math.round(22*st.gas));
  for(let i=0;i<count;i++){
   const angle=i*2.3999,r=5.5*Math.sqrt(((i*13)%23)/23),h=15+((i*.618)%1)*(z-16);
   const q=P(30+r*Math.cos(angle),52+r*Math.sin(angle),h);
   inn+=`<circle cx="${q[0]}" cy="${q[1]}" r="${1.25*INK_K}" fill="#487d94" opacity=".75"/>`;
  }
  pumpPart(inner,[[22.2,44.2,z-.8],[37.8,59.8,z+1.6]],cyl(30,52,z-.8,z+1.6,7.8,DARK,toneI,1));
  pumpPart(inner,[[23,45,z+1.6],[37,59,z+3]],cyl(30,52,z+1.6,z+3,7,METAL,toneI,.8));
  pumpRod(inner,[30,52,z+3],[30,52,82],1.6,METAL);
  inn+=byDepth(inner);
 }
 const barrel=`<g opacity="${1-.92*k}">${outer}</g>`+`<g opacity="${k}">${inn}</g>`;
 pumpPart(parts,[[20.5,42.5,14],[39.5,61.5,82]],barrel);
 pumpPart(parts,[[20,42,80],[40,62,85]],`<g opacity="${1-.75*k}">${cyl(30,52,80,85,10,DARK,toneI,1.1)}</g>`);
 pumpRod(parts,[30,52,85],[30,52,z+69],1.65,METAL);
 pumpPart(parts,[[25,27,z+66],[35,77,z+74]],act('handle',rod([30,28,z+70],[30,76,z+70],4,pumpMat.wood,toneI,1.3)));
 for(const y of [27,68])pumpPart(parts,[[25.5,y,z+65.5],[34.5,y+10,z+74.5]],act('handle',rod([30,y,z+70],[30,y+10,z+70],4.5,DARK,toneI,1)));
 pumpValve(parts,14,st.inlet,true,k);pumpValve(parts,42,st.outlet,false,k);
 // Incoming port stays open to atmosphere. Outlet runs to a seated connector.
 pumpRod(parts,[5,52,11],[11,52,11],2.5,METAL);
 for(let i=0;i<pumpHose.length-1;i++)pumpRod(parts,pumpHose[i],pumpHose[i+1],2.0,pumpMat.orange);
 pumpRing(parts,102,30,34,28,5.5,pumpMat.rubber);
 pumpRing(parts,102,30,34,22.8,1.6,METAL,36);
 for(let i=0;i<16;i++){
  const a=i/16*Math.PI*2;
  pumpRod(parts,[102,30,34],[102,30+22*Math.cos(a),34+22*Math.sin(a)],.35,METAL);
 }
 pumpRod(parts,[98,30,34],[106,30,34],3.2,METAL);
 pumpRod(parts,[102,12,14],[102,10,12],1.3,METAL);
 pumpRod(parts,[102,14,16],[102,10,12],2.8,DARK);
 s+=byDepth(parts);
 if(k>.6){
  if(st.inlet)s+=pumpFlow([[0,52,11],[14,52,11],[23,52,11],[30,52,15],[30,52,Math.min(z-2,40)]],'#3077a1',pumpClock);
  if(st.outlet)s+=pumpFlow([[30,52,18],[30,52,11],...pumpHose,[102,10,12]],'#bb641c',pumpClock);
  s+=xrCallouts([
   {at:[30,52,z],text:'活塞',on:st.phase!=='stop'&&st.phase!=='ready'},
   {at:[30,52,Math.max(17,(z+14)/2)],text:'筒内空气',on:st.phase==='compression'},
   {at:[15,52,11],text:'进气阀',on:st.inlet},
   {at:[43,52,11],text:'出气阀',on:st.outlet},
   {at:[102,45,58],text:'轮胎',on:st.outlet}
  ],[14,110,12,78,5,145]);
 }
 return s+act('handle',`<path d="${pd([[30,27,z+70],[30,78,z+70]],false)}" stroke="transparent" stroke-width="${32*INK_K}" fill="none" stroke-linecap="round"/>`);
}

pumpUI=mountFigure({fig:'01',title:'空气的单行道',size:[125,92,149],turn:'full',palette:'mint',state:pumpState,scene:pumpScene,
 buttons:[
  {label:'慢放一个来回',onClick:()=>pumpPlay()},
  {label:'下压一小段',onClick:()=>pumpNudge(-.12)},
  {label:'上拉一小段',onClick:()=>pumpNudge(.12)},
  {label:'重置',onClick:()=>pumpReset()}
 ],params(st,q){
  const n=Number(q.get('position'));if(q.has('position')&&Number.isFinite(n))pm.move(st,Math.max(0,Math.min(1,n)));
 }});
xrMount(()=>pumpUI,()=> '');

const pumpStyle=document.createElement('style');pumpStyle.textContent=`
 :root{--paper:#f7f4eb;--ink:#233b38;--muted:#62716c;--rule:#d9ded4}
 body{display:block;padding:28px 36px 40px;font:16px/1.65 -apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif;background-image:none}
 body>header{max-width:1240px;margin:0 auto 22px;display:block}
 .eyebrow{font-size:12px;font-weight:750;letter-spacing:.18em;color:#64877b;display:flex;justify-content:space-between}
 header h1{font-size:clamp(28px,3.2vw,42px);line-height:1.25;letter-spacing:-.04em;margin:13px 0 10px;font-weight:800;color:#233b38}
 header h1 em{font-style:normal;color:#388779}
 .sub{font-size:16px;color:#64746f;margin:0;max-width:800px}
 .lab{max-width:1240px;margin:auto;display:grid;grid-template-columns:minmax(0,1.8fr) minmax(295px,1fr);gap:22px;align-items:start}
 .stage{max-width:none;min-width:0;background:#eeeade;border:1px solid #d5dbce;border-radius:26px;overflow:hidden;padding:0 14px 14px}
 .stage-caption{display:flex;justify-content:space-between;padding:17px 8px 0;font-size:12px;color:#6b7b73;letter-spacing:.04em}
 #fig{max-width:none!important;width:100%;height:555px!important;max-height:none!important;margin:0;overflow:visible;touch-action:none}
 #art{filter:none!important}
 .zwrap{margin:0 -6px}.zchip{right:15px!important;bottom:12px!important}
 .actions{position:static;display:flex;flex-direction:row;flex-wrap:wrap;max-width:none;gap:8px;margin:16px 0 0;order:3}
 .act{font-size:14px;font-weight:650;padding:10px 14px;border:1px solid #c0cfc5;background:#fafaf4;border-radius:12px;min-height:44px}
 .actions .stepwrap:first-child .act{background:#235c50;border-color:#235c50;color:#fff}
 .act:hover{filter:brightness(.97)}
 .vset{position:static!important;margin:0!important}.vrow{display:flex;flex-wrap:wrap;gap:8px}
 .vset .act[aria-pressed=true]{background:#c8e3d5;color:#205247;border-color:#6ea28d}
 .controls{display:none}.mcap,.made-with{display:none}
 .lab-controls{border-top:1px solid #d8dccc;padding:14px 8px 0}
 .slider-label{display:flex;justify-content:space-between;gap:12px;font-size:13px;color:#63776c}
 #stroke{height:32px;accent-color:#2b8070;touch-action:pan-y;margin:6px 0 0}
 .viewline{display:flex;gap:7px;align-items:center;flex-wrap:wrap;margin-top:12px}.viewline button{font-size:12px;min-height:40px;padding:8px 12px;border:1px solid #bec9bf;background:#f9f7f0;border-radius:10px}
 .panel{display:flex;flex-direction:column;gap:15px}
 .reading,.pressure-card,.try-card{background:#fffdf7;border:1px solid #d9dfd5;border-radius:22px;padding:23px}
 .phase{font-size:11px;font-weight:750;letter-spacing:.13em;color:#6c8d7b;margin-bottom:8px}
 .reading h2{font-size:24px;line-height:1.35;letter-spacing:-.03em;margin:0 0 13px}.reading p{margin:0;font-size:15px}.reading .why{margin-top:12px;color:#69796f;font-size:14px}
 .pressure-card h3,.try-card h3{font-size:15px;margin:0 0 12px}.pressure-card small{font-size:11px;line-height:1.5;color:#78847b;display:block;margin-top:12px}
 .gauge{margin:12px 0}.gauge-top{display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px}.gauge-top b{font-variant-numeric:tabular-nums}.track{height:9px;background:#e9ece5;border-radius:5px;overflow:hidden}.bar{height:100%;width:0;border-radius:5px;background:#5588aa}.bar.tire{background:#d0954e}
 .valves{display:flex;gap:8px;margin:14px 0 0}.valve{flex:1;background:#eff1ea;border-radius:10px;padding:9px 8px;font-size:12px;text-align:center}.valve.on{background:#d7ece0;color:#1b6550;font-weight:700}
 .valve svg{display:block;width:100%;height:63px}.valve span{display:block}.valve-caption{font-size:10px;color:#6c7e72;margin:7px 0 0}
 .meter-foot{display:flex;justify-content:space-between;font-size:12px;color:#66786c;margin-top:12px}
 .try-card{background:#f0e6cc;border-color:#e5d7b4}.try-card p{font-size:14px;margin:0 0 12px}.try-card button{font-size:13px;border-radius:10px;border:1px solid #c5b487;padding:9px 13px;min-height:44px;background:#fff9e9}.try-card button[aria-pressed=true]{background:#7d6034;border-color:#7d6034;color:white}
 .teaching-note{max-width:1240px;margin:23px auto 0;border-top:1px solid #d3dbcf;padding-top:17px;display:grid;grid-template-columns:1.45fr 1fr;gap:28px;color:#6d7d71;font-size:13px}
 .teaching-note p{margin:0}.teaching-note b{color:#375b4d}.teaching-note details{font-size:12px}.teaching-note summary{cursor:pointer;color:#3a5f50}.teaching-note a{color:#326d60}.attribution{max-width:1240px;margin:18px auto 0;display:flex;justify-content:space-between;gap:15px;font-size:11px;color:#8b9587}.attribution a{color:inherit}
 :focus-visible{outline:3px solid #4c9280!important;outline-offset:3px}.toast{font-family:inherit!important}
 @media(min-width:1500px){#fig{height:570px!important}}
 @media(max-width:1000px){body{padding:24px}.lab{grid-template-columns:minmax(0,1.3fr) minmax(280px,1fr);gap:16px}.reading,.pressure-card,.try-card{padding:18px}#fig{height:455px!important}.stage{padding:0 10px 12px}.act{padding:9px 11px;font-size:13px}header h1{font-size:32px}.reading h2{font-size:21px}}
 @media(max-width:860px){.lab{grid-template-columns:1fr}.panel{display:grid;grid-template-columns:1fr 1fr}.try-card{grid-column:1/-1}#fig{height:480px!important}.actions{justify-content:center}.teaching-note{grid-template-columns:1fr;gap:10px}}
 @media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
 `;document.head.appendChild(pumpStyle);

document.querySelector('header').innerHTML='<div class="eyebrow"><span>好奇心小站 / 机制观察室</span><span>TRUTH · BEAUTY · CURIOSITY</span></div><h1>打气筒：给空气修一条<em>单行道</em></h1><p class="sub">空气为什么能进入已经有压力的轮胎？拉一拉、推一推，看两扇“小门”怎样配合。</p>';
const pumpLab=document.createElement('main');pumpLab.className='lab';
const pumpStage=document.querySelector('.stage');pumpStage.before(pumpLab);pumpLab.append(pumpStage);
const pumpCaption=document.createElement('div');pumpCaption.className='stage-caption';pumpCaption.innerHTML='<span>单作用活塞泵 · 简化机构</span><span>拖动把手打气 / 拖动空白转动视角</span>';pumpStage.prepend(pumpCaption);
const pumpControls=document.createElement('div');pumpControls.className='lab-controls';pumpControls.innerHTML='<div class="slider-label"><label for="stroke">把手位置</label><span>← 下压　上拉 →</span></div><input id="stroke" type="range" min="0" max="100" value="100" step="0.5" aria-label="把手位置，下压或上拉"><div class="viewline" id="viewline"></div>';
pumpStage.append(pumpControls);pumpControls.append(document.getElementById('btns'));
const pumpView=document.getElementById('viewline');pumpView.append(document.querySelector('.vset'));
for(const id of ['vreset','vspin'])pumpView.append(document.getElementById(id));
document.getElementById('xrb').textContent='看内部';document.getElementById('lblb').textContent='部件名称';
document.getElementById('vreset').textContent='复原视角';document.getElementById('vspin').textContent='旋转观察';
document.getElementById('fig').setAttribute('aria-label','可旋转的立体打气筒与轮胎；下方滑杆可改变活塞位置');
const pumpPanel=document.createElement('aside');pumpPanel.className='panel';pumpPanel.innerHTML=`
 <section class="reading"><div class="phase" id="phase"></div><h2 id="stepTitle"></h2><p id="stepText"></p><p class="why" id="stepWhy"></p></section>
 <section class="pressure-card"><h3>看压力，别只看把手方向</h3>
 <div class="gauge"><div class="gauge-top"><span>筒内</span><b id="pc">1.00</b></div><div class="track"><div class="bar" id="pcbar"></div></div></div>
 <div class="gauge"><div class="gauge-top"><span>轮胎侧</span><b id="pt">2.00</b></div><div class="track"><div class="bar tire" id="ptbar"></div></div></div>
 <div class="valves"><div class="valve" id="vin"><span id="vinName"></span><svg id="insetIn" viewBox="0 0 140 65" aria-label="进气阀特写"></svg></div><div class="valve" id="vout"><span id="voutName"></span><svg id="insetOut" viewBox="0 0 140 65" aria-label="出气阀特写"></svg></div></div><p class="valve-caption">阀门特写：阀片离开阀座，空气才有通路。弹簧画在右侧。</p>
 <div class="meter-foot"><span id="volume"></span><span id="amount"></span></div>
 <small>相对数值：外界绝对压力 = 1；两条共用 0–<span id="scale">5</span> 刻度。不是日常胎压表的表压，也不是充气建议。</small></section>
 <section class="try-card"><h3>换个条件再看</h3><p>轮胎起始压力更高，出气阀会更早打开，还是要压得更深？切换会重置这次实验。</p><div class="row"><button id="low" aria-pressed="true">起始胎压 2</button><button id="high" aria-pressed="false">起始胎压 3.5</button></div></section>`;
pumpLab.append(pumpPanel);
const pumpNote=document.createElement('section');pumpNote.className='teaching-note';pumpNote.innerHTML='<p><b>抓住这条关系：</b>人对活塞做功，让筒内空气先被压缩；压力差推动空气，止回阀限制流向。上拉补充空气，下压送入轮胎，来回重复。</p><details><summary>模型边界与知识来源</summary><p>本图把进、出气止回阀集中画在底座，便于观察。活塞上方与外界连通，图中略去通气细孔。实际产品可能用活塞皮碗间隙进气，阀门位置与结构也不同。连接头保持轮胎气门通畅，靠图中的出气止回阀防倒流。</p><p>计算采用缓慢、近似等温的理想气体模型，保留筒底余隙；轮胎已撑开，体积近似不变。真实快速打气会升温，还有摩擦、泄漏和流动阻力。送气量的 1 份，指外界压力下最大气室容积的一筒空气。蓝色小点与流动圆点只作示意，不是分子尺度模拟。</p><p>来源：<a href="https://openstax.org/books/college-physics-2e/pages/13-3-the-ideal-gas-law" target="_blank" rel="noopener">OpenStax：理想气体与轮胎充气</a>；<a href="https://patents.google.com/patent/JP2006226270A/en" target="_blank" rel="noopener">活塞泵结构实例</a>。离线时外部来源链接需要联网。</p></details>';
pumpLab.after(pumpNote);
const pumpFoot=document.createElement('footer');pumpFoot.className='attribution';pumpFoot.innerHTML='<span>互动样机 · 拖动与压力变化同步 · 本文件可离线打开</span><a href="https://april-zhu.com/colorfigures" target="_blank" rel="noopener">Illustration engine: Colorfigures / April Zhu</a>';pumpNote.after(pumpFoot);

function pumpUpdate(){
 const st=pumpState,v=pumpStages[st.phase]||pumpStages.ready;
 const set=(id,value)=>{const el=document.getElementById(id);if(el&&el.textContent!==value)el.textContent=value;};
 set('phase',v[0]+' / '+(!pumpAuto&&!pumpDragging&&st.phase!=='ready'&&st.phase!=='stop'?'动作瞬间 · 定格观察':'观察气流'));set('stepTitle',v[1]);set('stepText',v[2]);set('stepWhy',v[3]);
 set('pc',pm.pressure(st).toFixed(2));set('pt',pm.tirePressure(st).toFixed(2));
 const scale=Math.max(5,Math.ceil(Math.max(pm.pressure(st),pm.tirePressure(st))));set('scale',String(scale));
 document.getElementById('pcbar').style.width=pm.pressure(st)/scale*100+'%';
 document.getElementById('ptbar').style.width=pm.tirePressure(st)/scale*100+'%';
 for(const [id,on,name] of [['vin',st.inlet,'进气阀'],['vout',st.outlet,'出气阀']]){set(id+'Name',name+' · '+(on?'开':'关'));document.getElementById(id).classList.toggle('on',on);}
 pumpInset('insetIn',st.inlet,'#4c89aa');pumpInset('insetOut',st.outlet,'#c38438');
 set('volume','气室容积 '+Math.round(st.volume*100)+'%');set('amount','累计送气 '+st.totalOut.toFixed(2)+' 份');
 document.getElementById('stroke').value=String(st.position*100);
 document.querySelector('#btns .act').textContent=pumpAuto?'暂停观察':'慢放一个来回';
}
function pumpInset(id,open,col){
 const el=document.getElementById(id);if(el.dataset.open===String(open))return;el.dataset.open=String(open);
 const x=open?82:60;
 el.innerHTML=`<path d="M8 8H132M8 57H132" fill="none" stroke="#8e9d90" stroke-width="2"/><path d="M56 9V22M56 43V56" stroke="#344f44" stroke-width="5"/><path d="M${x+3} 32L${x+8} 24L${x+13} 40L${x+18} 24L${x+23} 40L${x+28} 32H125" fill="none" stroke="#7c8b80" stroke-width="2"/><rect x="${x-4}" y="18" width="8" height="29" rx="3" fill="${col}" stroke="#344f44" stroke-width="1.5"/>`+(open?`<path d="M13 32H67L74 12H96L111 32H130" fill="none" stroke="${col}" stroke-width="2.2"/><path d="M123 27L130 32L123 37" fill="none" stroke="${col}" stroke-width="2.2"/>`:'<path d="M13 32H42" stroke="#8c9b90" stroke-width="2"/><path d="M36 28L42 32L36 36" fill="none" stroke="#8c9b90" stroke-width="2"/>');
}
const pumpRender=pumpUI.render;pumpUI.render=()=>{pumpRender();pumpUpdate();};
function pumpReveal(){pumpState.xr=pumpState.xrT=1;document.getElementById('xrb').setAttribute('aria-pressed','true');document.documentElement.classList.remove('nolabels');document.getElementById('lblb').setAttribute('aria-pressed','true');}
function pumpCancel(){pumpAuto=0;}
function pumpReset(pt=pumpState.initialTire){
 pumpCancel();const xr=pumpState.xr,pal=pumpState.pal;Object.assign(pumpState,pm.create(pt),{initialTire:pt,xr,xrT:xr,pal});
 document.getElementById('low').setAttribute('aria-pressed',pt===2);document.getElementById('high').setAttribute('aria-pressed',pt===3.5);pumpUI.render();
}
function pumpNudge(dx){pumpCancel();pumpReveal();const target=Math.max(0,Math.min(1,pumpState.position+dx));
 if(target===pumpState.position){pumpUI.flash(dx<0?'已经压到底了，向上拉一段。':'已经拉到顶了，向下压一段。');return;}
 pm.move(pumpState,target);pumpUI.render();
}
function pumpPlay(){
 if(pumpAuto){pumpCancel();pumpUI.render();return;}
 pumpReveal();const token=++pumpSerial;pumpAuto=token;let direction=-1;
 if(pumpState.position<.001)direction=1;
 pumpUI.animate(dt=>{
  if(pumpAuto!==token||document.hidden)return false;
  pumpClock+=dt*.9;const p=pumpState.position+direction*dt/6;
  pm.move(pumpState,p);
  if(direction<0&&p<=0)direction=1;
  else if(direction>0&&p>=1){pumpAuto=0;pm.stop(pumpState);return false;}
  return true;
 });
}
const pumpSlider=document.getElementById('stroke');pumpSlider.addEventListener('input',()=>{pumpCancel();pumpReveal();pm.move(pumpState,Number(pumpSlider.value)/100);pumpClock+=.06;pumpUI.render();});
pumpSlider.addEventListener('change',()=>{pm.stop(pumpState);pumpUI.render();});
document.getElementById('low').onclick=()=>pumpReset(2);document.getElementById('high').onclick=()=>pumpReset(3.5);
const pumpSvg=document.getElementById('fig');
pumpSvg.addEventListener('pointerdown',e=>{
 if(!e.target.closest('[data-act="handle"]'))return;
 e.preventDefault();e.stopPropagation();pumpCancel();pumpReveal();pumpDragging={id:e.pointerId,y:e.clientY,p:pumpState.position};pumpSvg.setPointerCapture(e.pointerId);
},true);
pumpSvg.addEventListener('pointermove',e=>{
 if(!pumpDragging||e.pointerId!==pumpDragging.id)return;e.preventDefault();
 const a=P(30,52,91.904),b=P(30,52,144),ctm=pumpSvg.getScreenCTM();
 const d=(a[1]-b[1])*ctm.d;
 pm.move(pumpState,pumpDragging.p+(pumpDragging.y-e.clientY)/Math.max(70,d));pumpClock+=.025;pumpUI.render();
});
const pumpRelease=e=>{if(pumpDragging&&e.pointerId===pumpDragging.id){pumpDragging=null;pm.stop(pumpState);pumpUI.render();}};
pumpSvg.addEventListener('pointerup',pumpRelease);pumpSvg.addEventListener('pointercancel',pumpRelease);
document.addEventListener('visibilitychange',()=>{if(document.hidden){pumpCancel();pm.stop(pumpState);const b=document.getElementById('vspin');if(b.getAttribute('aria-pressed')==='true')b.click();pumpUI.render();}});
window.pumpDemo={model:pm,state:pumpState,ui:pumpUI,reset:pumpReset};
// Enlarge the actual mechanism; the original generic shell budgets much more empty space.
{const v=pumpSvg.viewBox.baseVal;pumpSvg.setAttribute('viewBox',`${v.width*.12} ${v.height*.015} ${v.width*.78} ${v.height*.84}`);}
pumpUI.render();
