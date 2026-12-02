/* Concept geometry, not a manufacturer's drawing. All views share this inventory. */
(function(root){
  'use strict';
  function buildParts(){
    const G=TechnicalGeometry,parts=[],centers=[[-44,-44],[44,-44],[44,44],[-44,44]];
    const frame=G.part('frame','Frame');
    const outline=[[-66,-7],[-18,-7],[-18,-18],[-7,-18],[-7,-66],[7,-66],[7,-18],[18,-18],[18,-7],[66,-7],[66,7],[18,7],[18,18],[7,18],[7,66],[-7,66],[-7,18],[-18,18],[-18,7],[-66,7]];
    G.extrude(frame,outline,{depth:5});
    const c=Math.SQRT1_2;G.transform(frame,{origin:[0,0,-5],xAxis:[c,c,0],yAxis:[-c,c,0],zAxis:[0,0,1]});parts.push(frame);
    const battery=G.part('battery','Battery',[0,0,-34]);G.box(battery,[-15,-9,-16],[15,9,-5],{radius:2});parts.push(battery);
    const control=G.part('control','Control module',[0,0,28]);G.box(control,[-10,-7,0],[10,7,4],{radius:1});parts.push(control);
    centers.forEach(([x,y],i)=>{
      const motor=G.part('motor-'+i,'Motor '+(i+1));
      G.lathe(motor,[[0,0],[0,6],[2,7],[9,7],[10,6],[10,2],[14,2],[14,0]],{segments:48,creaseAngle:25});
      G.transform(motor,{origin:[x,y,0],...G.along('z')});motor.explosion=[0,0,24];parts.push(motor);
      const prop=G.part('prop-'+i,'Propeller '+(i+1));
      G.lathe(prop,[[12,0],[12,5.5],[16,5.5],[16,0]],{axis:'z',segments:48,creaseAngle:25});
      for(let side=0;side<2;side++){
        const blade=G.piece(),pitch=(i%2?1:-1)*Math.PI/15,cp=Math.cos(pitch),sp=Math.sin(pitch),sign=side?-1:1;
        G.extrude(blade,[[4,-2],[12,-4],[24,-2.5],[27,0],[24,2],[7,3]],{depth:.9});
        G.transform(blade,{origin:[0,0,13.5],xAxis:[sign,0,0],yAxis:[0,sign*cp,sp],zAxis:[0,-sign*sp,cp]});G.merge(prop,blade);
      }
      G.transform(prop,{origin:[x,y,0]});prop.explosion=[0,0,65];parts.push(prop);
    });
    return parts;
  }
  root.RotorAssembly={buildParts};
  root.DrawingModels??={};
  root.DrawingModels.rotor=(parameters,options)=>{
    const parts=buildParts(),trails=parts.filter(p=>p.id.startsWith('prop-')).map(p=>{
      const motor=parts.find(m=>m.id==='motor-'+p.id.split('-')[1]),v=motor.vertices;
      const x=(Math.min(...v.map(a=>a[0]))+Math.max(...v.map(a=>a[0])))/2,y=(Math.min(...v.map(a=>a[1]))+Math.max(...v.map(a=>a[1])))/2;
      return {a:[x,y,14],b:[x,y,14],from:p.id,to:'frame'};
    });
    return TechnicalProjection.render(parts,{...options,camera:{azimuth:-118,elevation:28,roll:0},trails});
  };
})(self);
