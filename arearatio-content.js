'use strict';
(function(root){
  const title='斜线没给长度，面积怎么求？';
  const choices=[['same','始终是24平方厘米'],['grow','越向右斜，面积越大'],['shrink','越向右斜，面积越小']];
  const tasks=[
    {title:'顶点滑走了，面积会跟着变吗？',context:'BC固定为8厘米，A在距BC所在直线6厘米的平行线上移动。三角形ABC的面积怎样变化？'},
    {title:'两次分割，蓝色小块有多大？',context:'三角形ABC面积60平方米；D在BC上，BD:DC=2:3；E在AD上，AE:ED=1:2。求三角形BDE面积。各点互不重合，图形只作示意。'},
    {title:'只量到一块玻璃，整块能算出来吗？',context:'三角形玻璃RST中，U在ST上，SU:UT=3:2；V是RU的中点。三角形SUV面积9平方米，求整块RST面积。各点互不重合，图形只作示意。'}
  ];
  const hints=[
    ['面积公式里用的是哪条底、哪一条对应的高？斜边长度是不是高？','平行线间的垂直距离始终是6厘米。即使垂足落在BC的延长线上，底8和对应高6仍不变。'],
    ['先找一个既包含蓝色小块、又能与整块建立面积关系的三角形。','先比较ABD和ADC：它们到BC所在直线的高相同。再比较BAE和BDE：把AE、ED当底，看看共同的顶点在哪里。'],
    ['小块SUV与哪个相邻三角形能组成更大的一块？先用中点这个条件。','比较RSV和USV：RV、VU在同一条直线上且等长。得到RSU面积后，再比较RSU与RUT，注意这次换了哪条底。']
  ];
  function point(p){return Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);}
  function area(a,b,c){if(![a,b,c].every(point))throw new TypeError('finite points');return Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/2;}
  function between(a,b,t){if(!point(a)||!point(b)||!Number.isFinite(t)||t<0||t>1)throw new RangeError('segment fraction');return a.map((x,i)=>x+(b[i]-x)*t);}
  function foot(p,a,b){if(![p,a,b].every(point))throw new TypeError('finite points');const v=[b[0]-a[0],b[1]-a[1]],den=v[0]**2+v[1]**2;if(!den)throw new RangeError('nonzero baseline');const t=((p[0]-a[0])*v[0]+(p[1]-a[1])*v[1])/den;return a.map((x,i)=>x+t*v[i]);}
  function slide(x=2,h=6){if(!Number.isFinite(x)||x< -2||x>10||![4,6].includes(h))throw new RangeError('slide bounds');const A=[x,h],B=[0,0],C=[8,0],Q=[x+8,h];return {A,B,C,Q,H:[x,0],height:h,area:area(A,B,C)};}
  function garden(){const A=[2,10],B=[0,0],C=[12,0],D=between(B,C,2/5),E=between(A,D,1/3);return {A,B,C,D,E};}
  function glass(){const R=[4,6],S=[0,0],T=[10,0],U=between(S,T,3/5),V=between(R,U,1/2);return {R,S,T,U,V};}
  function number(v){const s=String(v??'').trim().replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296)).replace(/．/g,'.');return /^\d{1,3}(?:\.\d{1,2})?$/.test(s)?Number(s):null;}
  function judge(i,v){if(i===0)return choices.some(c=>c[0]===v)?v==='same':null;if(![1,2].includes(i))return null;const n=number(v);return n===null?null:n===[0,16,30][i];}
  function sanitize(raw){const v=raw&&typeof raw==='object'?raw:{},txt=x=>typeof x==='string'?x.slice(0,600):'',ls=(x,f)=>Array.from({length:3},(_,i)=>f(Array.isArray(x)?x[i]:undefined)),bound=(x,min,max,d)=>Number.isInteger(x)&&x>=min&&x<=max?x:d;const answers=ls(v.answers,txt);if(!choices.some(c=>c[0]===answers[0]))answers[0]='';return {page:bound(v.page,0,3,0),answers,reasons:ls(v.reasons,txt),hints:ls(v.hints,x=>bound(x,0,2,0)),x:Number.isFinite(v.x)&&v.x>=-2&&v.x<=10?v.x:2,height:[4,6].includes(v.height)?v.height:6,copy:v.copy===true,step:[bound(v.step?.[0],0,2,0),bound(v.step?.[1],0,2,0)]};}
  function revised(last,answer,reason){return !last||last.answer.replace(/^暂时不确定；/,'')!==answer.trim()||last.explanation!==reason.trim();}
  const L={id:'arearatio',title,tasks,choices,hints,area,between,foot,slide,garden,glass,number,judge,sanitize,revised};root.AreaRatioLesson=L;if(typeof module!=='undefined'&&module.exports)module.exports=L;
})(typeof window!=='undefined'?window:globalThis);
