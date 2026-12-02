(function(root){
  'use strict';
  const title='同一批积木，两种装法：最少要多少？';
  const tasks=['同一批积木，换两种装法','共同需要的因数，怎样共用','两盏灯，下一次何时同时闪'];
  const pairs=[{id:'4-6',a:4,b:6},{id:'4-9',a:4,b:9},{id:'8-12',a:8,b:12}];
  function factors(n){const out={};for(let p=2;p*p<=n;p++){while(n%p===0){out[p]=(out[p]||0)+1;n/=p;}}if(n>1)out[n]=(out[n]||0)+1;return out;}
  function pair(id){return pairs.find(p=>p.id===id)||pairs[0];}
  function requirements(id){const p=pair(id),a=factors(p.a),b=factors(p.b),need={2:Math.max(a[2]||0,b[2]||0),3:Math.max(a[3]||0,b[3]||0)};return {a,b,need,minimum:2**need[2]*3**need[3],product:p.a*p.b};}
  function pack(n,size){return {full:Math.floor(n/size),rest:n%size};}
  function configuration(id,twos,threes){const p=pair(id),r=requirements(id),n=2**twos*3**threes;return {n,a:pack(n,p.a),b:pack(n,p.b),minimum:r.minimum,status:n%p.a||n%p.b?'short':n===r.minimum?'least':'surplus'};}
  function event(t,offset){return {a:t%6===0,b:t>=offset&&(t-offset)%8===0};}
  function timeline(offset){const a=[],b=[],joint=[];for(let t=0;t<=60;t++){const e=event(t,offset);if(e.a)a.push(t);if(e.b)b.push(t);if(e.a&&e.b)joint.push(t);}return {a,b,joint,first:joint.find(t=>t>0)};}
  function integer(x,min,max,fallback){return Number.isInteger(x)?Math.max(min,Math.min(max,x)):fallback;}
  function sanitize(raw){const x=raw&&typeof raw==='object'?raw:{};return {page:integer(x.page,0,2,0),n:integer(x.n,1,48,12),pair:pair(x.pair).id,twos:integer(x.twos,0,6,3),threes:integer(x.threes,0,4,1),time:integer(x.time,0,60,0),offset:x.offset===2?2:0};}
  const api={title,tasks,pairs,factors,pair,requirements,pack,configuration,event,timeline,sanitize};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.SharedFactors=api;
})(typeof window==='object'?window:globalThis);
