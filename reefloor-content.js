(function(root){
  'use strict';
  const normalize=typeof module!=='undefined'?require('./answer-units'):root.answerInUnit;
  const title='深海站的 17 块地板';
  const tasks=[
    {title:'布置检修舱',context:'6×6 方格，舱口固定在左上角。通风口另占一格，放在哪里能让 17 块双格地板铺满？先估计可选的位置数。'},
    {title:'验证所有位置',context:'排除不可能的位置，并说明剩下的每一种都能铺。动手演示不自动判分。'},
    {title:'夜班巡检车',context:'5×5 房间，从（1，2）到（5，5），只能走共边的房间，每间最多一次。含起终点最多能巡查几间？'}
  ];
  const cell=(i,n)=>Number.isInteger(i)&&i>=0&&i<n*n;
  const pos=(i,n=6)=>'（'+(Math.floor(i/n)+1)+'，'+(i%n+1)+'）';
  const color=(i,n=6)=>(Math.floor(i/n)+i%n)%2;
  function adjacent(i,j,n=6){
    return cell(i,n)&&cell(j,n)&&Math.abs(Math.floor(i/n)-Math.floor(j/n))+Math.abs(i%n-j%n)===1;
  }

  // Make a single loop. Leave column 1 for the trip back up to the hatch.
  const loop=[0,1,2,3,4,5, 11,10,9,8,7, 13,14,15,16,17, 23,22,21,20,19,
    25,26,27,28,29, 35,34,33,32,31, 30,24,18,12,6];
  function plan(vent){
    const k=loop.indexOf(vent);
    if(k<1)throw RangeError('Invalid vent');
    const arms=[loop.slice(1,k),loop.slice(k+1)];
    const pairs=[];
    if(arms.every(a=>a.length%2===0)){
      for(const arm of arms)for(let i=0;i<arm.length;i+=2)pairs.push([arm[i],arm[i+1]]);
    }
    return {arms,pairs};
  }
  function free(tiles,vent,i){
    return cell(i,6)&&i!==0&&i!==vent&&!tiles.some(p=>p.includes(i));
  }
  // Fill the current layout row by row. A dead end does not prove impossibility.
  function trial(tiles,vent){
    const more=tiles.slice();
    for(let i=1;i<36;i++){
      if(!free(more,vent,i))continue;
      const j=[i+1,i+6].find(k=>adjacent(i,k)&&free(more,vent,k));
      if(j!==undefined)more.push([i,j]);
    }
    return more;
  }
  const example={vent:22,tiles:[[10,11]]};
  const tour=[1,2,3,4,9,8,7,6,5,10,11,12,13,14,19,18,17,16,15,20,21,22,23,24];
  function canVisit(route,i){
    return route.at(-1)!==24&&adjacent(route.at(-1),i,5)&&!route.includes(i);
  }
  function restore(raw){
    const v=raw||example;
    const vent=cell(v.vent,6)&&v.vent>0?v.vent:35;
    const tiles=[],route=[1];
    if(Array.isArray(v.tiles))for(const p of v.tiles.slice(0,17)){
      if(Array.isArray(p)&&p.length===2&&adjacent(...p)&&p.every(i=>free(tiles,vent,i)))tiles.push(p);
    }
    if(Array.isArray(v.route)&&v.route[0]===1)for(const i of v.route.slice(1,25)){
      if(!canVisit(route,i))break;
      route.push(i);
    }
    return {step:[0,1,2].includes(v.step)?v.step:0,vent,tiles,route,
      phase:[-1,0,1,2,3].includes(v.phase)?v.phase:-1,probe:cell(v.probe,6)&&v.probe>0?v.probe:vent};
  }
  function judge(value){
    const n=normalize(value,'间');
    if(!/^\d+(?:\.0+)?$/.test(n))return null;
    return Number(n)===tour.length;
  }
  const api={title,tasks,example,pos,color,adjacent,loop,plan,trial,tour,canVisit,restore,judge};
  if(typeof module!=='undefined')module.exports=api;
  else root.Reefloor=api;
})(typeof window!=='undefined'?window:globalThis);
