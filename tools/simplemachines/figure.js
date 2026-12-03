/* Original teaching models using the vendored Colorfigures engine.
 * Evidence: OpenStax College Physics 2e §§9.2, 9.5. Geometry is illustrative/NTS.
 * Lever: rigid light beam, pin in a floor-mounted fork; load hangs from a collar.
 * The lab compares torque at a horizontal test position, not a dynamics simulation.
 * Pulley: grooved wheel rotates around the pin, between two cheeks and a bridge.
 * Fixed bridge attaches to ceiling; moving bridge carries the box. A single moving
 * pulley has an upward free-end pull. Rope is continuous over/under the groove.
 * Parts: board, supports, beam/collars/pin/load OR stand, cheeks/bridge/pin/wheel,
 * rope, endpoint grips, load link and box. Minor fasteners are omitted, not invented.
 * Only the cheeks fade in see-through; the working wheel/axle remain real geometry.
 */
(function(){
 'use strict';
 const type=document.documentElement.dataset.machine,M=window.SimpleMachines;
 const st=Object.assign(M.sanitize({},type),{xr:0,xrT:0,pal:'mint'});
 const paint={beam:matOf('#65a99e'),load:matOf('#d99650'),rope:matOf('#c78132'),support:matOf('#7898ae')};
 const put=(p,b,svg)=>p.push({box:b,at:boxMid(b),svg});
 function block(p,a,b,m){put(p,[a,b],box(...a,...b,m));}
 function bar(p,a,b,r,m){put(p,[a.map((v,i)=>Math.min(v,b[i])-r),a.map((v,i)=>Math.max(v,b[i])+r)],rod(a,b,r,m));}
 function arrow(a,b,col){const q=P(...b),p=P(...a),d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<.01)return '';const x=(q[0]-p[0])/d,y=(q[1]-p[1])/d;
  return `<path d="${pd([a,b],false)}" fill="none" stroke="${col}" stroke-width="3"/>`+fill(sp([q,[q[0]-5*x+2.5*y,q[1]-5*y-2.5*x],[q[0]-5*x-2.5*y,q[1]-5*y+2.5*x]]),col);}
 function leverScene(s){const p=[],xa=40-s.a*40,xb=40+s.b*40,z=60;
  block(p,[31,17,3],[49,43,8],paint.support);
  for(const y of [23,34])block(p,[38.5,y,8],[41.5,y+3,60],paint.support);
  block(p,[4,27,58],[96,33,62],paint.beam);bar(p,[40,21,60],[40,39,60],2,METAL);
  for(const x of [xa,xb])block(p,[x-2,26,57],[x+2,34,63],DARK);
  bar(p,[xa,30,57],[xa,30,35],.6,DARK);block(p,[xa-6,24,23],[xa+6,36,35],paint.load);
  const a=s.angle*Math.PI/180,endpoint=[xb+20*Math.sin(a),30,z-20*Math.cos(a)];
  return board(0,10,124,50,3,4)+byDepth(p)+arrow([xa,30,57],[xa,30,40],'#a8652b')+(s.force>0?arrow([xb,30,z],endpoint,'#2e7366'):'')+xrCallouts([{at:[40,39,60],text:'支点 O'},{at:[xa,30,35],text:'负载'},{at:[xb,30,63],text:'施力点'}],[4,116,10,50,0,80]);
 }
 function pulleyScene(s){const p=[],q=M.rig(s.kind,s.height),x=35,y=q.cy,z=q.z,k=ease(s.xr),fixed=s.kind==='fixed';
  block(p,[5,76,3],[13,84,128],paint.support);
  block(p,[5,fixed?25:62,128],[49,84,133],paint.support);
  function wheel(x0,x1,r,m){let svg=cylX(x0,x1,y,z,r,m,toneI,.8,48);const front=x1===37.5&&vis([1,0,0]),back=x0===32.5&&vis([-1,0,0]);if(front||back){const a=.4+(fixed?1:-1)*q.h/q.r,xx=front?x1+.02:x0-.02;svg+=`<path d="${pd([[xx,y+4*Math.cos(a),z+4*Math.sin(a)],[xx,y+11*Math.cos(a),z+11*Math.sin(a)]],false)}" fill="none" stroke="#fff1c2" stroke-width="3"/>`;}put(p,[[x0,y-r,z-r],[x1,y+r,z+r]],svg);}
  wheel(32.5,34,15,paint.beam);wheel(34,36,13.5,paint.beam);wheel(36,37.5,15,paint.beam);
  // Segments individually depth-sort around the continuous groove.
  const arc=Array.from({length:33},(_,i)=>{const a=Math.PI*i/32;return [x,y+q.r*Math.cos(a),z+(fixed?1:-1)*q.r*Math.sin(a)];});
  const path=[[x,y+q.r,q.anchor],...arc,[x,y-q.r,q.free]];
  for(let i=1;i<path.length;i++)bar(p,path[i-1],path[i],.55,paint.rope);
  bar(p,[27,y,z],[43,y,z],1.6,METAL);
  const low=fixed?z-3:z-20,high=fixed?z+20:z+3;
  for(const a of [29,39])put(p,[[a,y-3,low],[a+2,y+3,high]],`<g opacity="${1-.84*k}">${box(a,y-3,low,a+2,y+3,high,paint.support)}</g>`);
  const bridgeZ=fixed?z+18:z-20;block(p,[29,y-3,bridgeZ],[41,y+3,bridgeZ+2],paint.support);
  if(fixed)bar(p,[x,y,bridgeZ+2],[x,y,128],1.1,DARK);
  const loadY=fixed?y+14:y,top=fixed?q.loadHook-6:q.loadHook-10;
  bar(p,[x,loadY,fixed?q.loadHook:bridgeZ],[x,loadY,top],.7,DARK);
  block(p,[25,loadY-9,top-14],[45,loadY+9,top],paint.load);
  bar(p,[30,y-14,q.free],[40,y-14,q.free],1.2,DARK);
  if(!fixed)bar(p,[x,y+14,128],[x,y+14,132],1.1,DARK);
  const tags=[{at:[43,y,z],text:fixed?'轴固定':'轴随箱升降'},{at:[x,loadY,top-7],text:'箱子'},{at:[x,y-14,q.free],text:'自由端'}];
  if(k>.6)tags.splice(0,1,{at:[43,y,z],text:'轮轴'},{at:[37,y+12,z],text:'带槽轮'});
  return board(0,16,60,90,3,4)+byDepth(p)+xrCallouts(tags,[5,49,25,84,0,133]);
 }
 const ui=mountFigure({fig:type==='lever'?'L':'P',title:type==='lever'?'杠杆实验架':'吊箱装置',size:type==='lever'?[126,62,84]:[64,96,140],turn:'full',palette:'mint',state:st,scene:type==='lever'?leverScene:pulleyScene,buttons:[],credit:false});
 xrMount(()=>ui,()=>'',{labelsOnly:type==='lever'});
 document.querySelector('header').remove();document.querySelector('.controls').hidden=true;
 const view=document.createElement('div');view.className='machine-camera';view.innerHTML='<button id="front">复原视角</button><button id="side">侧面看</button>';
 document.body.append(view);document.querySelector('#front').onclick=()=>{setCam(45,PITCH0);ui.render();};document.querySelector('#side').onclick=()=>{setCam(type==='lever'?90:0,12);ui.render();};
 document.querySelector('#lblb').textContent='零件名称';if(document.querySelector('#xrb'))document.querySelector('#xrb').textContent='透看轮轴';
 const style=document.createElement('style');style.textContent='html,body{height:100%;overflow:hidden}body{padding:12px 18px 5px;background:#f5f1e7;font:14px system-ui}.stage{max-width:690px;width:100%;flex:1;min-height:0;display:flex;align-items:center;justify-content:center}#fig{max-width:690px;max-height:440px!important;width:100%;touch-action:none}.controls,.mcap{display:none!important}.vset{top:0!important;right:0}.machine-camera{display:flex;gap:12px;margin:3px auto 5px}button{min-height:38px;padding:6px 12px}#art{filter:none}.zwrap{width:100%}';document.head.append(style);
 window.MechanicsFigure={set(raw){const next=M.sanitize(raw,type);Object.assign(st,next);ui.render();},camera(y,p){setCam(y,p);ui.render();},state:st};
 // The host owns motion and persistence. No perpetual turntable or autoplay.
 window.GAME_KEYS=true;document.querySelector('#fig').setAttribute('tabindex','0');document.querySelector('#fig').addEventListener('keydown',e=>{const d={ArrowLeft:[-15,0],ArrowRight:[15,0],ArrowUp:[0,8],ArrowDown:[0,-8]}[e.key];if(d){e.preventDefault();setCam(YAW+d[0],PITCH+d[1]);ui.render();}});
})();
