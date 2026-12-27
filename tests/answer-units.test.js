'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const R=require('../repair-content'),G=require('../rigidmotion-content'),C=require('../massconservation-content'),A=require('../aicoding-content');
const questions=R.rounds.flatMap(r=>r.questions).filter(q=>['number','pair','fraction'].includes(q.kind));
const find=id=>questions.find(q=>q.id===id);

test('方向题的角度与长度按各自单位判分，显式错误单位不能被吞掉',()=>{
  const angle=find('direction-complement'),length=find('direction-scale');
  for(const value of ['50','50°','５０度','５０ °'])assert.equal(R.grade(angle,value),true,value);
  for(const value of ['50天','50h','50公里','50°°','50°C','5 0','５０.1°','0x32','5e1','5⁰',''])assert.equal(R.grade(angle,value),false,value);
  for(const value of ['4.5','４．５厘米','4.5 cm'])assert.equal(R.grade(length,value),true,value);
  for(const value of ['4.5小时','4.5米','4.5cm²','4.5°','4.5厘米厘米'])assert.equal(R.grade(length,value),false,value);
});

test('错题修复站所有数值题都允许裸数字与当前单位，拒绝交叉替换，双栏独立核对',()=>{
  for(const q of questions){
    const bare=q.kind==='fraction'?q.expected.join('/'):q.kind==='pair'?q.expected.map(String):String(q.expected);
    assert.equal(R.grade(q,bare),true,q.id);
    for(const unit of new Set([q.unit,'份','天','分钟','小时','度','台','厘米','倍'].filter(Boolean))){
      const typed=Array.isArray(bare)?[bare[0],bare[1]+unit]:bare+unit;
      assert.equal(R.grade(q,typed),q.unit===unit,q.id+' '+unit);
    }
  }
  assert.equal(R.grade(find('progress'),'12 h'),true);
  assert.equal(R.grade(find('progress'),'12天'),false);
  assert.equal(R.grade(find('water-tanks'),['６ 分钟','2min']),true);
  assert.equal(R.grade(find('warehouses'),['2小时','6天']),false);
});

test('分数保留等值与带分数，不能用错单位、零分母或近似小数冒充精确分数',()=>{
  const q=find('math01-transfer');
  for(const value of ['32/6','５又１／３ 小时','5 1/3h'])assert.equal(R.grade(q,value),true,value);
  for(const value of ['16/3倍','16/0','5.3333333333','16/3/1'])assert.equal(R.grade(q,value),false,value);
});

test('图形搬动校验长度、角度及面积倍数，不能把进制或错误量纲当作正确',()=>{
  const answers={lengthAnswer:'７．２厘米',angleAnswer:'64°',scaleLengthAnswer:'10.8 cm',scaleAreaAnswer:'2.25倍'};
  const result=G.gradeTransfer(answers);
  for(const key of ['length','angle','scaleLength','scaleArea'])assert.equal(result[key],true,key);
  const wrong=G.gradeTransfer({lengthAnswer:'7.2克',angleAnswer:'0x40',scaleLengthAnswer:'10.8°',scaleAreaAnswer:'2.25厘米'});
  for(const key of ['length','angle','scaleLength','scaleArea'])assert.equal(wrong[key],false,key);
});

test('质量守恒和沙暴电量允许全角、匹配单位，拒绝单位串用及十六进制',()=>{
  for(const value of ['１．６克','1.60 g'])assert.equal(C.gradeCopper({copperOxygenMass:value}).mass,true,value);
  for(const value of ['1.6kg','1.6kg克','1.6格'])assert.equal(C.gradeCopper({copperOxygenMass:value}).mass,false,value);
  assert.equal(A.gradeTransfer({routeEnergy:'４格',neededEnergy:'６'}).energy,true);
  for(const value of ['4天','0x4','4格格'])assert.equal(A.gradeTransfer({routeEnergy:value,neededEnergy:'6'}).energy,false,value);
});

test('四个浏览器入口都先加载单位处理；旧页面缺少新脚本时仍能提交裸数字',()=>{
  const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
  const cases=[
    ['repair',w=>w.RepairLesson.grade(find('direction-complement'),'50')],
    ['rigidmotion',w=>w.RigidMotionLesson.gradeTransfer({angleAnswer:'64'}).angle],
    ['massconservation',w=>w.MassConservationLesson.gradeCopper({copperOxygenMass:'1.6'}).mass],
    ['aicoding',w=>w.AICodingLesson.gradeTransfer({routeEnergy:'4',neededEnergy:'6'}).energy]
  ];
  for(const [id,works] of cases){
    const html=read(id+'.html'),script=id+'-content.js';
    const unitsPosition=html.indexOf('src="answer-units.js"');
    assert.ok(unitsPosition>=0 && unitsPosition<html.indexOf('src="'+script+'"'),id);
    const context=vm.createContext({window:{}});
    vm.runInContext(read(script),context);
    assert.ok(works(context.window),id);
  }
});
