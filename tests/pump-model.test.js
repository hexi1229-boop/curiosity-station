const {test}=require('node:test');
const assert=require('node:assert/strict');
const M=require('../pump-model.js');
const near=(a,b,e=1e-9)=>assert.ok(Math.abs(a-b)<e,`${a} != ${b}`);
test('先压缩、后送气；气量守恒，压力达到下游开启阈值',()=>{
 const s=M.create(2),sum=s.gas+s.tireGas;
 M.move(s,.7);assert.equal(s.phase,'compression');near(s.gas,1);near(M.tirePressure(s),2);
 M.move(s,.3);assert.equal(s.phase,'delivery');assert.ok(s.outflow>0);
 near(s.gas+s.tireGas,sum);near(M.pressure(s)-M.tirePressure(s),M.CRACK);
});
test('回拉先残气膨胀，再吸气；止回阀阻止轮胎倒流',()=>{
 const s=M.create(2);M.move(s,0);const pt=M.tirePressure(s),gas=s.gas;
 M.move(s,.05);assert.equal(s.phase,'expansion');near(s.gas,gas);near(M.tirePressure(s),pt);
 M.move(s,1);assert.equal(s.phase,'intake');near(M.pressure(s),.98);near(M.tirePressure(s),pt);
});
test('更高胎压要压到更小容积，出气阈值符合独立解析式',()=>{
 for(const pt of [2,3.5]){
  const s=M.create(pt),v=1/(pt+M.CRACK),x=(v-M.MIN_V)/(1-M.MIN_V);
  M.move(s,x+.001);assert.equal(s.outlet,false);
  M.move(s,x-.001);assert.equal(s.outlet,true);
 }
 assert.ok(1/(3.5+M.CRACK)<1/(2+M.CRACK));
});
test('停住后无气流，有限空间最大压力受压缩比限制',()=>{
 const s=M.create(10);M.move(s,0);assert.equal(s.outlet,false);near(M.pressure(s),1/M.MIN_V);
 M.stop(s);assert.equal(s.inlet,false);assert.equal(s.outlet,false);near(s.inflow+s.outflow,0);
});
test('不同步长一完整行程结果相同；多周期无气量丢失和负数',()=>{
 const a=M.create(),b=M.create();M.move(a,0);M.move(a,1);
 for(let i=99;i>=0;i--)M.move(b,i/100);
 for(let i=1;i<=100;i++)M.move(b,i/100);
 near(a.tireGas,b.tireGas);near(a.gas,b.gas);
 const initial=b.gas+b.tireGas-b.totalIn;
 for(let i=0;i<40;i++){
  for(let j=0;j<=200;j++){M.move(b,j<=100?1-j/100:(j-100)/100);
   assert.ok(b.gas>0&&b.volume>=M.MIN_V);assert.ok(!(b.inlet&&b.outlet));
   near(b.gas+b.tireGas-b.totalIn,initial,1e-7);
  }
 }
});
test('边界和非法输入不会让模型生成 NaN',()=>{
 const s=M.create();M.move(s,2);near(s.position,1);M.move(s,-2);near(s.position,0);
 assert.throws(()=>M.move(s,NaN),TypeError);assert.throws(()=>M.move(s,Infinity),TypeError);
});

test('重复的滑杆位置保留同一个动作定格，不清空阀门却留下送气文案',()=>{const s=M.create();M.move(s,.3);const before={...s};M.move(s,.3);assert.deepEqual(s,before);});
