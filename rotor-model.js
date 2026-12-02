/* Ideal steady, fixed-pitch teaching model. Positive vertical force is upward. */
(function(root){
  'use strict';
  function state(rpm,density){
    if(!Number.isInteger(rpm)||rpm<0||rpm>160||![0,.5,1].includes(density))throw new Error('Outside rotor model');
    const ratio=rpm/100,thrust=12*density*ratio*ratio,weight=12;
    return {rpm,density,thrust,weight,net:thrust-weight,airForce:-thrust,
      massFlow:.5*density*ratio,wakeSpeed:density===0?0:24*ratio,
      balance:Math.abs(thrust-weight)<1e-9,airMoving:density>0&&rpm>0};
  }
  function tilt(thrust,angle,weight=12){
    if(!Number.isFinite(thrust)||thrust<0||thrust>40||!Number.isFinite(angle)||angle<0||angle>80||!Number.isFinite(weight)||weight<=0)throw new Error('Outside tilt model');
    const radians=angle*Math.PI/180,vertical=thrust*Math.cos(radians),horizontal=thrust*Math.sin(radians),netVertical=vertical-weight;
    return {thrust,angle,weight,vertical,horizontal,netVertical,holdsHeight:Math.abs(netVertical)<=.12};
  }
  function parcel(progress,lane){
    if(!Number.isFinite(progress)||progress<0||progress>1||!Number.isInteger(lane)||lane<0||lane>3)throw new Error('Outside flow illustration');
    // Continuous, faster downward movement; positions are illustrative, not CFD.
    const y=40+440*(.2*progress+.8*progress*progress),spread=1-.18*progress;
    return {x:320+(lane-1.5)*42*spread,y};
  }
  function motion(rpm,velocity){
    if(!['still','up'].includes(velocity))throw new Error('Outside velocity scenario');
    const m=state(rpm,1);
    if(m.balance)return velocity==='still'?'原来静止 + 合力为 0：继续静止，这才是悬停。':'原来向上 + 合力为 0：保持向上的速度，匀速上升；不会突然悬停。';
    if(m.net>0)return velocity==='still'?'推力大于重力：从静止开始向上加速。':'推力大于重力：已经向上飞，还会继续向上加速。';
    return velocity==='still'?'推力小于重力：从静止开始向下加速。':'推力小于重力：仍先向上飞，但越来越慢；持续如此才会停下、再下降。';
  }
  root.RotorModel={state,tilt,parcel,motion};
  if(typeof module!=='undefined'&&module.exports)module.exports=root.RotorModel;
})(typeof window!=='undefined'?window:globalThis);
