'use strict';
(function(root){
  const title='金币怎么分，总有一个宝箱躲不开？';
  const boxes=['甲箱','乙箱','丙箱'];
  function threshold(k,target){if(!Number.isInteger(k)||k<1||k>20||!Number.isInteger(target)||target<1||target>20)throw new RangeError('positive integer groups and target required');return k*(target-1)+1;}
  function sum(counts){return counts.reduce((n,x)=>n+x,0);}
  function validCounts(counts,total,k=3){return Array.isArray(counts)&&counts.length===k&&counts.every(x=>Number.isInteger(x)&&x>=0&&x<=total)&&sum(counts)<=total;}
  function move(counts,total,index,delta){if(!validCounts(counts,total)||!Number.isInteger(index)||index<0||index>=3||![1,-1].includes(delta))return null;const next=[...counts];next[index]+=delta;return validCounts(next,total)?next:null;}
  function describe(counts,total,target){if(!validCounts(counts,total))throw new TypeError('invalid allocation');return {remaining:total-sum(counts),full:sum(counts)===total,reached:counts.map((n,i)=>n>=target?i:-1).filter(i=>i>=0),max:Math.max(...counts)};}
  function integer(value){const s=String(value??'').trim().replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296));return /^\d{1,6}$/.test(s)?Number(s):null;}
  const coldChoices=[{id:'possible',text:'能找到一种分法：每个箱子都不超过 1 枚。'},{id:'forced',text:'找不到：全部分完后，总有一个箱子至少 2 枚。'}];
  const proofChoices=[{id:'cap',text:'若每箱都不到 3 枚，每箱最多 2 枚，三箱合起来最多 6 枚。'},{id:'seen',text:'我把 6 枚分成 3、2、1，所以 6 枚已经能保证。'},{id:'exact',text:'7 枚分进 3 箱，一定有一个箱子恰好 3 枚。'}];
  const groupChoices=[{id:'days',text:'把队员按报名的星期几分成 5 类。'},{id:'people',text:'每位队员各是一类，类别数等于人数。'},{id:'three',text:'目标是 3 人，所以分成 3 类。'}];
  const specifiedChoices=[{id:'seven',text:'还是 7 枚，就能保证甲箱至少 3 枚。'},{id:'never',text:'增加总数也不能保证甲箱：金币仍可全放进其他箱。'}];
  const tasks=[{title:'先猜，再分四枚金币',context:'4 枚金币全部分进 3 个不限容量的箱子。先判断能否使每箱都不超过 1 枚，再自由摆放。'},{title:'六枚与七枚的分界',context:'要保证总有一个箱子至少 3 枚：用反例说明 6 枚不够，用总数矛盾证明 7 枚足够。'},{title:'没有宝箱的训练安排',context:'队员各任选周一至周五的一天训练，每人只选一次。找保证同一天至少 3 人的最少人数，并识别分类依据。'}];
  function sanitize(raw){const v=raw&&typeof raw==='object'?raw:{},text=x=>typeof x==='string'?x.slice(0,600):'',choice=(x,list)=>list.some(c=>c.id===x)?x:'',labTotal=[6,7].includes(v.labTotal)?v.labTotal:6;return {coldChoice:choice(v.coldChoice,coldChoices),coldReason:text(v.coldReason),coldCounts:validCounts(v.coldCounts,4)?[...v.coldCounts]:[0,0,0],labTotal,labCounts:validCounts(v.labCounts,labTotal)?[...v.labCounts]:[0,0,0],minimum:text(v.minimum),proofChoice:choice(v.proofChoice,proofChoices),proofReason:text(v.proofReason),people:text(v.people),group:choice(v.group,groupChoices),transferReason:text(v.transferReason),specified:choice(v.specified,specifiedChoices),specifiedFirst:v.specifiedFirst&&specifiedChoices.some(c=>c.id===v.specifiedFirst.choice)?{choice:v.specifiedFirst.choice}:null};}
  function revised(last,answer,explanation){return !last||last.answer.replace(/^暂时不确定；/,'').replace(/^(最少 .*? 人)；分类：.*$/,'$1')!==answer.trim()||last.explanation!==explanation.trim();}
  function minimumFeedback(value,k,target){const n=integer(value),required=threshold(k,target);if(n===null)return '尚未给出整数判断。';if(n<required)return '还不够保证：可以让每类最多 '+(target-1)+' 个，找到避开目标的分法。';if(n>required)return '这个数足够保证，但不是最少。再找“少一个仍可避开”的分界。';return '最少数量对上了；还要说明少一个不够、多一个足够。';}
  const L={id:'pigeonhole',title,boxes,tasks,coldChoices,proofChoices,groupChoices,specifiedChoices,threshold,sum,validCounts,move,describe,integer,sanitize,revised,minimumFeedback};root.PigeonholeLesson=L;if(typeof module!=='undefined'&&module.exports)module.exports=L;
})(typeof window!=='undefined'?window:globalThis);
