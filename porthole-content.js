(function(root){
  'use strict';
  const title='舷窗边的蓝光';
  const tasks=[
    {title:'读懂舷窗装置',context:'窗宽 8 厘米、滤片宽 4 厘米，窗内蓝色面积至少为 12 平方厘米时亮灯。先估计时长。'},
    {title:'蓝灯一共亮了多久？',context:'比较三种宽度的滤片。观测和阅读不判分。'},
    {title:'巡游现场',context:'队伍长 18 米，拍摄区长 12 米，匀速通过共用 15 秒。拍摄区全长都在队首与队尾之间的时间有几秒？'}
  ];
  const widths=[4,8,12];
  // Positions are measured from the left of the window in cm, time in s.
  function frame(w,time){
    const end=(8+w)/2;
    const t=Math.max(0,Math.min(end,time));
    const front=2*t,back=front-w;
    const left=Math.max(0,back);
    const length=Math.min(8,front)-left;
    const area=4*length;
    const rise=Math.min(8,w)/2,fall=Math.max(8,w)/2;
    const phase=t===0?'刚接触':t===end?'刚离开':t<rise?'正在增大':t>fall?'正在减小':
      rise===fall?'瞬间最大':'保持最大';
    return {w,t,end,front,back,left,length,area,phase,rise,fall,peak:Math.min(8,w)*4,
      on:area>=12,start:3/2,last:end-3/2};
  }
  function restore(v){
    const w=widths.includes(v?.w)?v.w:4;
    return {step:[0,1,2].includes(v?.step)?v.step:0,w,
      t:frame(w,Number.isFinite(v?.t)?Math.round(v.t*20)/20:0).t};
  }
  function judge(value){
    const number=normalize(value,'');
    const match=/^(\d+(?:\.\d+)?)(?:\s*[秒s])?$/.exec(number);
    if(!match)return null;
    return /^0*3(?:\.0+)?$/.test(match[1]);
  }
  const api={title,tasks,widths,frame,restore,judge};
  const normalize=typeof module!=='undefined'?require('./answer-units'):root.answerInUnit;
  if(typeof module!=='undefined')module.exports=api;
  else root.PortholeLesson=api;
})(typeof window!=='undefined'?window:globalThis);
