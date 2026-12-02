(function(root){
 'use strict';
 const id='terminal',title='酷霸的运算终端';
 const tasks=[
  {title:'从三份记录提出规律',context:'3T2=34、5T3=567、2T4=2345。左右输入均为1至5的整数；终端有固定规则，可自行查询，猜测要解释全部记录。'},
  {title:'选一次能区分猜测的查询',context:'旧记录(2,2)→4、(3,3)→6、(4,4)→8。候选A为两数相加，B为左数翻倍；在这两个候选中设计查询，不声称穷尽一切规则。'},
  {title:'根据维修票据重建另一台机器的规律',context:'新机器左右输入均为1至5，记录(2,1)→7、(2,3)→9、(4,1)→13。预测(3,2)的输出并说明依据，可继续查询或看参考。'}
 ];
 const seeds=[[[3,2],[5,3],[2,4]],[[2,2],[3,3],[4,4]],[[2,1],[2,3],[4,1]]];
 const panels=['observe','compare','connect','rule','probe','transfer-hint','transfer-rule'];
 function integer(n,min,max){if(!Number.isInteger(n)||n<min||n>max)throw new RangeError('integer outside input domain');return n;}
 function concatenate(a,b){integer(a,1,12);integer(b,1,5);const terms=Array.from({length:b},(_,i)=>a+i);return {terms,output:terms.join('')};}
 function query(stage,a,b){integer(stage,0,2);integer(a,1,5);integer(b,1,5);return stage===0?concatenate(a,b).output:String(stage===1?2*a:3*a+b);}
 function predictions(a,b){integer(a,1,5);integer(b,1,5);return [a+b,2*a];}
 const same=(x,y)=>Array.isArray(x)&&Array.isArray(y)&&x.length===2&&y.length===2&&x[0]===y[0]&&x[1]===y[1];
 function validPair(p){return Array.isArray(p)&&p.length===2&&p.every(n=>Number.isInteger(n)&&n>=1&&n<=5);}
 function cleanPairs(raw){const out=[];if(Array.isArray(raw))for(const p of raw.slice(0,100)){if(!validPair(p))continue;const at=out.findIndex(q=>same(p,q));if(at>=0)out.splice(at,1);out.push([...p]);}return out;}
 function addRun(runs,pair){if(!validPair(pair))throw new RangeError('query pair');return [...cleanPairs(runs).filter(p=>!same(p,pair)),[...pair]];}
 function survivors(runs){return ['A','B'].filter((_,i)=>[...seeds[1],...cleanPairs(runs)].every(([a,b])=>predictions(a,b)[i]===Number(query(1,a,b))));}
 function inspect(a,b,runs){const expected=predictions(a,b),actual=Number(query(1,a,b));return {expected,actual,distinguishes:expected[0]!==expected[1],remaining:survivors(runs)};}
 function sanitize(raw){const v=raw&&typeof raw==='object'?raw:{},defaults=[[4,3],[2,2],[3,2]];return {page:Number.isInteger(v.page)?Math.max(0,Math.min(2,v.page)):0,inputs:defaults.map((p,i)=>validPair(v.inputs?.[i])?[...v.inputs[i]]:p),runs:[0,1,2].map(i=>cleanPairs(v.runs?.[i])),open:panels.filter(k=>Array.isArray(v.open)&&v.open.includes(k)),motion:v.motion!==false};}
 const api={id,title,tasks,seeds,panels,concatenate,query,predictions,same,validPair,cleanPairs,addRun,survivors,inspect,sanitize};if(typeof module==='object'&&module.exports)module.exports=api;else root.TerminalLesson=api;
})(typeof window==='object'?window:globalThis);
