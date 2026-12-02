/* Teaching model: single-acting piston pump, two check valves, isothermal gas.
 * P is absolute pressure in units of atmospheric pressure; gas amount is P*V.
 * Tyre volume fixed after inflation; dead space and valve cracking pressure retained.
 * No tyre rating, flow-time prediction, thermal simulation or universal pump layout implied.
 */
(function(root){
  'use strict';
  const MIN_V=.12, MAX_V=1, TIRE_V=6, CRACK=.02;
  function create(tirePressure=2){
    return {position:1,volume:1,gas:1,tireGas:tirePressure*TIRE_V,
      inlet:false,outlet:false,inflow:0,outflow:0,totalIn:0,totalOut:0,
      phase:'ready',lastPhase:'ready'};
  }
  function pressure(s){return s.gas/s.volume;}
  function tirePressure(s){return s.tireGas/TIRE_V;}
  function stop(s){s.lastPhase=s.phase;s.inlet=s.outlet=false;s.inflow=s.outflow=0;s.phase='stop';return s;}
  function move(s,position){
    if(!Number.isFinite(position)) throw new TypeError('Position must be finite');
    const next=Math.max(0,Math.min(1,position)), old=s.position;
    if(Math.abs(next-old)<1e-12)return s;
    s.inlet=s.outlet=false;s.inflow=s.outflow=0;
    s.position=next;s.volume=MIN_V+(MAX_V-MIN_V)*next;
    const p=pressure(s),pt=tirePressure(s);
    if(p < 1-CRACK){
      s.inflow=(1-CRACK)*s.volume-s.gas;s.gas+=s.inflow;
      s.totalIn+=s.inflow;s.inlet=true;s.phase='intake';
    }else if(p>pt+CRACK){
      s.outflow=(p-pt-CRACK)/(1/s.volume+1/TIRE_V);
      s.gas-=s.outflow;s.tireGas+=s.outflow;s.totalOut+=s.outflow;
      s.outlet=true;s.phase='delivery';
    }else{s.phase=next<old?'compression':'expansion';}
    s.lastPhase=s.phase;
    return s;
  }
  const api={create,move,stop,pressure,tirePressure,MIN_V,MAX_V,TIRE_V,CRACK};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.PumpModel=api;
})(typeof globalThis!=='undefined'?globalThis:this);
