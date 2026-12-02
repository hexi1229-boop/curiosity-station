(function(root){
 'use strict';
 const id='shore',title='河岸边的停靠点';
 const tasks=[
  {title:'为补给队选择岸边地点',context:'A、B在一条笔直岸边的同一侧。平地无障碍，从A沿直线走到岸段上的P，再沿直线到B，选择使总路程最短的P。图中1格为1米，A=(1,2)、B=(9,4)，允许岸段为y=0、-2≤x≤12。'},
  {title:'解释最短方案为何成立',context:'轴对称保距、两点之间线段最短；对任意岸边P说明AP+PB≥A′B，并检查等号对应的点确实在允许岸段上。不用试数替代证明。'},
  {title:'在限定位置完成布线',context:'墙面为x=0，设备U=(4,2)、V=(3,9)，单位米。线缆U→P→V由两条直线组成，接点P只能在L=(0,0)至H=(0,3)的闭线段上（含端点）。平面无障碍、不另计接头余量，求合法位置中总长最短的P。'}
 ];
 const A=[1,2],B=[9,4],U=[4,2],V=[3,9],H=[0,3],L=[0,0];
 function valid(p){return Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);}
 function dist(a,b){if(!valid(a)||!valid(b))throw TypeError('finite points required');return Math.hypot(a[0]-b[0],a[1]-b[1]);}
 function reflect(p,vertical=false){if(!valid(p)||typeof vertical!=='boolean')throw TypeError('point and axis required');return vertical?[-p[0],p[1]]:[p[0],-p[1]];}
 function bounded(v,a,b){if(!Number.isFinite(v)||v<a||v>b)throw RangeError('position outside allowed segment');return v;}
 function crossing(a,b,vertical=false){if(!valid(a)||!valid(b)||typeof vertical!=='boolean')throw TypeError('finite points required');const axis=vertical?0:1,delta=b[axis]-a[axis];if(delta===0)throw RangeError('no unique crossing');const t=-a[axis]/delta;return a.map((v,i)=>v+t*(b[i]-v));}
 function main(x){bounded(x,-2,12);const P=[x,0],mirror=reflect(A),ideal=crossing(mirror,B);return {A,B,P,mirror,ideal,legs:[dist(A,P),dist(P,B)],total:dist(A,P)+dist(P,B),lower:dist(mirror,B)};}
 function wiring(y){bounded(y,0,3);const P=[0,y],mirror=reflect(U,true),ideal=crossing(mirror,V,true);return {U,V,L,H,P,mirror,ideal,legs:[dist(U,P),dist(P,V)],total:dist(U,P)+dist(P,V),freeMinimum:dist(mirror,V),legalMinimum:dist(U,H)+dist(H,V)};}
 // For Q below H, ray U′H exits triangle U′QV at an interior point R of QV.
 function boundaryProof(y){bounded(y,0,3);const m=wiring(y);if(y===3)return {...m,R:null,equal:true};const x=(3-y)/((9-y)/3-.25),R=[x,3+x/4];return {...m,R,equal:false,chain:[dist(m.mirror,m.P)+dist(m.P,R)+dist(R,V),dist(m.mirror,R)+dist(R,V),dist(m.mirror,H)+dist(H,R)+dist(R,V),dist(m.mirror,H)+dist(H,V)]};}
 function sanitize(raw){const v=raw&&typeof raw==='object'?raw:{},int=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max?n:0,pos=(n,a,b,d)=>Number.isFinite(n)?Math.max(a,Math.min(b,n)):d;return {page:int(v.page,2),step:int(v.step,3),x:pos(v.x,-2,12,6),y:pos(v.y,0,3,1),opened:[0,1,2].map(i=>v.opened?.[i]===true),hint:[0,2].map(i=>v.hint?.[i===0?0:1]===true)};}
 const api={id,title,tasks,A,B,U,V,H,L,dist,reflect,crossing,main,wiring,boundaryProof,sanitize};if(typeof module==='object'&&module.exports)module.exports=api;else root.Shore=api;
})(typeof window==='object'?window:globalThis);
