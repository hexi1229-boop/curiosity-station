(function(root){
  'use strict';
  const title='打气筒：给空气修一条单行道';
  const tasks=[
    {title:'下压就能送气吗？',context:'轮胎已有压力，先保留自己的判断。'},
    {title:'同样的位置，为什么一个送气、一个没送？',context:'用打气筒比较两种起始胎压，并把操作与解释放在一起。'},
    {title:'换成收纳袋抽气，阀门朝哪边开？',context:'换入口、出口和信息形式，依据绝对压力读数判断方向。'}
  ];
  const predictions=['刚开始下压，就一定有空气进入轮胎。','先把筒内空气压到足够高的压强，才能送气。','轮胎已经有压力，所以打气筒永远压不进去。'];
  const routes=['袋子 → 气室；气室 → 外界','外界 → 气室；气室 → 袋子','两边都能来回通，不需要止回'];
  const valves=['袋侧进气阀开，外侧出气阀关','两个阀都关','袋侧进气阀关，外侧出气阀开'];
  const transfer={bag:60,chamber:40,outside:100,crack:2};
  function judgeTransfer(route,valve){
    if(!Number.isInteger(route)||route<0||route>2||!Number.isInteger(valve)||valve<0||valve>2)throw new RangeError('Choose both answers');
    return route===0&&valve===0;
  }
  function sanitize(raw={}){
    const s={page:0,model:null,seen:[],example:false};
    if(!raw||typeof raw!=='object')return s;
    if(Number.isInteger(raw.page)&&raw.page>=0&&raw.page<=2)s.page=raw.page;
    s.example=raw.example===true;
    s.seen=Array.isArray(raw.seen)?[...new Set(raw.seen.filter(v=>['compression','delivery','expansion','intake'].includes(v)))]:[];
    const m=raw.model;
    if(m&&typeof m==='object'&&[m.position,m.gas,m.tireGas,m.totalIn,m.totalOut].every(Number.isFinite)&&
      m.position>=0&&m.position<=1&&m.gas>0&&m.gas<=1.01&&m.tireGas>=6&&m.tireGas<=61&&
      m.totalIn>=0&&m.totalOut>=0&&[2,3.5].includes(m.initialTire)){
      const volume=.12+.88*m.position;
      // Whitelist values; never restore arbitrary properties or animated callbacks.
      s.model={position:m.position,volume,gas:m.gas,tireGas:m.tireGas,totalIn:m.totalIn,totalOut:m.totalOut,
        initialTire:m.initialTire,inlet:false,outlet:false,inflow:0,outflow:0,phase:'stop',lastPhase:'stop',xr:m.xr===1?1:0,xrT:m.xr===1?1:0};
    }
    return s;
  }
  const api={id:'pump',title,tasks,predictions,routes,valves,transfer,judgeTransfer,sanitize};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.PumpLesson=api;
})(typeof window!=='undefined'?window:globalThis);
