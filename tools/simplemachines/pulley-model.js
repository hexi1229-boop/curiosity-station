/* Illustrative grooved pulley block; all dimensions are concept units, NTS.
 * See evidence.md. Shared axle and bore centers: [0,0,0], axis X.
 */
(function(root){
 'use strict';
 function buildParts(){const G=TechnicalGeometry,p=[];
  const wheel=G.part('wheel','带槽轮');
  G.lathe(wheel,[[-2.5,2],[-2.5,15],[-1,15],[-1,13.5],[1,13.5],[1,15],[2.5,15],[2.5,2]],{segments:96,creaseAngle:20});p.push(wheel);
  const axle=G.part('axle','轮轴');G.lathe(axle,[[-8,0],[-8,3],[-6,3],[-6,1.6],[8,1.6],[8,0]],{segments:48,creaseAngle:20});axle.explosion=[-68,0,0];p.push(axle);
  for(const [id,x,dx] of [['back',-6,-34],['front',4,34]]){const cheek=G.part(id,id==='back'?'后侧板':'前侧板'),hole=Array.from({length:48},(_,i)=>[2*Math.cos(i*Math.PI/24),2*Math.sin(i*Math.PI/24)]);
   G.extrude(cheek,[[-3,-20],[3,-20],[3,3],[-3,3]],{depth:2,holes:[hole]});G.transform(cheek,{origin:[x,0,0],...G.plane('yz')});cheek.explosion=[dx,0,0];p.push(cheek);}
  const bridge=G.part('bridge','连接横梁',[0,0,-28]);G.box(bridge,[-6,-3,-22],[6,3,-20]);p.push(bridge);
  const stop=G.part('retainer','轴端挡圈',[68,0,0]);G.lathe(stop,[[6,1.6],[6,3],[8,3],[8,1.6]],{segments:48,creaseAngle:20});p.push(stop);
  return p;
 }
 root.PulleyAssembly={buildParts};root.DrawingModels??={};
 root.DrawingModels.pulley=(parameters,options)=>TechnicalProjection.render(buildParts(),{...options,camera:{azimuth:35,elevation:22,roll:0},trails:[{a:[-5,0,0],b:[0,0,0],from:'back',to:'wheel'},{a:[0,0,0],b:[5,0,0],from:'wheel',to:'front'},{a:[-9,0,0],b:[-5,0,0],from:'axle',to:'back'},{a:[5,0,0],b:[7,0,0],from:'front',to:'retainer'}]});
})(self);
