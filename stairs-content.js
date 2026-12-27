'use strict';
(function(root){
  const title='登顶踩旗，有多少条不同路线？';
  function ways(n,blocked=-1){
    if(!Number.isInteger(n)||n<0||n>30)throw new RangeError('n must be an integer from 0 to 30');
    const a=[1];
    for(let i=1;i<=n;i++)a[i]=i===blocked?0:(a[i-1]||0)+(a[i-2]||0);
    return a[n];
  }
  function routes(n,blocked=-1){
    if(!Number.isInteger(n)||n<0||n>12)throw new RangeError('enumerate at most 12 steps');
    const found=[];
    function walk(at,path){if(at===n){found.push(path);return;}for(const step of [1,2])if(at+step<=n&&at+step!==blocked)walk(at+step,[...path,step]);}
    walk(0,[]);return found;
  }
  function validPath(path,n,complete=false){return Array.isArray(path)&&path.length<=n&&path.every(x=>x===1||x===2)&&(complete?path.reduce((a,b)=>a+b,0)===n:path.reduce((a,b)=>a+b,0)<=n);}
  function integer(value){const s=String(value??'').trim().replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296));return /^\d{1,8}$/.test(s)?Number(s):null;}
  function append(path,step,n){return validPath(path,n)&&[1,2].includes(step)&&path.reduce((a,b)=>a+b,0)+step<=n?[...path,step]:null;}
  function addRoute(list,path,n){if(!validPath(path,n,true))return {paths:list,added:false};const key=path.join(',');return list.some(p=>p.join(',')===key)?{paths:list,added:false}:{paths:[...list,[...path]],added:true};}
  // With only 1- and 2-cell bricks, only a 2-cell brick starting at cell 2 straddles the joint.
  function crossesJoint(tiles){return tiles[0]===1&&tiles[1]===2;}
  function bridgeRoutes(joint){return routes(5).filter(path=>!joint||!crossesJoint(path));}
  const tasks=[
    {title:'亲手找走法',context:'4 级楼梯，每次走 1 级或 2 级；顺序不同算不同走法。先留首答，再看整理方法。'},
    {title:'证明为什么能相加',context:'从最后一步分类，说明两类不重复、不遗漏；比较 4、5、6 级的同一关系。'},
    {title:'换成铺砖再判断',context:'用长 1 格或 2 格的砖铺满 5 格桥，砖不能跨过第 2 格和第 3 格之间的伸缩缝。'}
  ];
  const proofChoices=[
    {id:'last',text:'最后一步只能是 1 级或 2 级，两类不会重合；去掉最后一步，分别对应前面的走法。'},
    {id:'pattern',text:'前几个数恰好能相加，后面一定也照着加。'},
    {id:'double',text:'每次有两个选择，所以每多一级就乘 2。'}
  ];
  const tileChoices=[
    {id:'end',text:'按最右端一块砖分：长 1 留下 4 格，长 2 留下 3 格。'},
    {id:'count',text:'只有两种砖，所以总共只有两种铺法。'},
    {id:'double',text:'每格选一种砖，所以把 2 连乘 5 次。'}
  ];
  function sanitize(raw){
    const v=raw&&typeof raw==='object'?raw:{};
    const text=x=>typeof x==='string'?x.slice(0,600):'';
    const path=(x,n)=>validPath(x,n)?[...x]:[];
    const unique=[];for(const p of Array.isArray(v.paths)?v.paths.slice(0,20):[])if(validPath(p,4,true)&&!unique.some(q=>q.join(',')===p.join(',')))unique.push([...p]);
    return {path:path(v.path,4),paths:unique,guess:text(v.guess),coldReason:text(v.coldReason),n:[4,5,6].includes(v.n)?v.n:5,last:v.last===2?2:1,attached:v.attached!==false,proofChoice:proofChoices.some(c=>c.id===v.proofChoice)?v.proofChoice:'',proofReason:text(v.proofReason),tiles:path(v.tiles,5),tileAnswer:text(v.tileAnswer),tileChoice:tileChoices.some(c=>c.id===v.tileChoice)?v.tileChoice:'',tileReason:text(v.tileReason),blockedAnswer:text(v.blockedAnswer),blockedFirst:v.blockedFirst&&typeof v.blockedFirst.answer==='string'?{answer:text(v.blockedFirst.answer)}:null};
  }
  function revised(last,answer,reason){return !last||last.answer.replace(/^暂时不确定；/,'').replace(/^(5 格长桥共有 .*? 种铺法)；思路：.*$/,'$1')!==answer.trim()||last.explanation!==reason.trim();}
  const L={id:'stairs',title,tasks,proofChoices,tileChoices,ways,routes,crossesJoint,bridgeRoutes,validPath,integer,append,addRoute,sanitize,revised};
  root.StairsLesson=L;if(typeof module!=='undefined'&&module.exports)module.exports=L;
})(typeof window!=='undefined'?window:globalThis);
