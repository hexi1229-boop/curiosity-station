(function(root){
 'use strict';
 const finite=(n,min,max)=>{if(!Number.isFinite(n)||n<min||n>max)throw RangeError('model value outside bounds');return n;};
 function lever({load=120,a=.3,b=.9,angle=0,force=40}={}){
  finite(load,1,500);finite(a,.1,1);finite(b,.1,1.5);finite(force,0,1000);if(![0,60,90].includes(angle))throw RangeError('unsupported direction');
  const cosine=angle===0?1:angle===60?.5:0,arm=b*cosine,loadMoment=load*a,effortMoment=force*arm,net=effortMoment-loadMoment;
  return {arm,loadMoment,effortMoment,net,required:arm?loadMoment/arm:null,trend:Math.abs(net)<1e-8?'balanced':net>0?'effort':'load'};
 }
 function pulley({kind='fixed',load=200,gear=0,height=.3}={}){
  if(!['fixed','moving'].includes(kind))throw RangeError('unknown rig');finite(load,1,1000);finite(gear,0,100);finite(height,0,.6);
  const strands=kind==='fixed'?1:2,total=load+(kind==='moving'?gear:0),force=total/strands,distance=strands*height;
  return {strands,total,force,distance,work:force*distance,loadWork:load*height,gearWork:kind==='moving'?gear*height:0,direction:kind==='fixed'?'向下':'向上'};
 }
 // Drawing units are illustrative. The same displacement scale applies to both rigs.
 function rig(kind,height){
  pulley({kind,height});const h=height*70/3,r=14,cy=55;
  const z=kind==='fixed'?100:55+h,loadHook=kind==='fixed'?44+h:36+h,free=kind==='fixed'?44-h:105+2*h,anchor=kind==='fixed'?loadHook:128;
  const ropeLength=(kind==='fixed'?2*z-anchor-free:anchor+free-2*z)+Math.PI*r;
  return {h,r,cy,z,loadHook,free,anchor,ropeLength};
 }
 function sanitize(raw,id){const r=raw&&typeof raw==='object'?raw:{},num=(v,min,max,fallback)=>Number.isFinite(v)&&v>=min&&v<=max?v:fallback;
  return {visitedTransfer:r.visitedTransfer===true||r.page===3,page:Number.isInteger(r.page)&&r.page>=0&&r.page<=3?r.page:0,a:num(r.a,.2,.6,.3),b:num(r.b,.3,1.2,.9),angle:[0,60,90].includes(r.angle)?r.angle:0,force:num(r.force,0,500,40),kind:r.kind==='moving'?'moving':'fixed',height:num(r.height,0,.6,0),gear:[0,40].includes(r.gear)?r.gear:0,open:Array.isArray(r.open)?r.open.filter(k=>['concept','law','derive','teardown','transfer-0','transfer-1','transfer-2'].includes(k)):[],explode:Number.isInteger(r.explode)&&r.explode>=0&&r.explode<=4?r.explode:0};
 }
 const api={lever,pulley,rig,sanitize};if(typeof module==='object'&&module.exports)module.exports=api;else root.SimpleMachines=api;
})(typeof window==='object'?window:globalThis);
