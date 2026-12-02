(function(root){
 'use strict';
 const id='courtyard',title='庭院里的第四块花圃';
 const tasks=[
  {title:'由三块花圃找第四块',context:'凸四边形ABCD的对角线AC、BD相交于内部点O。三角形AOB、BOC、COD的面积依次为12、18、30平方米，求DOA面积。'},
  {title:'分界点移动后，检查证明的条件',context:'8米×6米的矩形，内部点P连接四个顶点。观察面积数的乘积，核对A、P、C和B、P、D是否共线。试验不代替一般证明。'},
  {title:'从纸板称重记录重建关系',context:'同材质、同厚度、面密度均匀的纸板RSTU沿对角线切成四片，交点P。RSP、STP、TUP质量分别6、10、15克，求URP质量并说明依据。'}
 ];
 function bounded(v,a,b){if(!Number.isFinite(v)||v<a||v>b)throw new RangeError('outside model domain');return v;}
 function point(p){return Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);}
 function cross(a,b,c){if(![a,b,c].every(point))throw new TypeError('finite points');return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);}
 function area(a,b,c){return Math.abs(cross(a,b,c))/2;}
 function foot(p,a,c){if(![p,a,c].every(point))throw new TypeError('finite points');const dx=c[0]-a[0],dy=c[1]-a[1],den=dx*dx+dy*dy;if(!den)throw new RangeError('nonzero baseline');const t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/den;return [a[0]+t*dx,a[1]+t*dy];}
 function turn(p,angle){const t=angle*Math.PI/180;return [p[0]*Math.cos(t)-p[1]*Math.sin(t),p[0]*Math.sin(t)+p[1]*Math.cos(t)];}
 function sectors(p,centre){return [[p[0],p[1],centre],[p[1],p[2],centre],[p[2],p[3],centre],[p[3],p[0],centre]];}
 function garden(angle=0,skew=1.5){bounded(angle,-30,30);bounded(skew,-3,3);const raw=[[-6,0],[skew,4],[9,0],[-skew*5/3,-20/3]],vertices=raw.map(p=>turn(p,angle)),O=[0,0],triangles=sectors(vertices,O);return {vertices,O,triangles,areas:triangles.map(t=>area(...t)),feet:[foot(vertices[1],vertices[0],vertices[2]),foot(vertices[3],vertices[0],vertices[2])]};}
 function fan(x=4,y=3){bounded(x,1,7);bounded(y,1,5);const vertices=[[0,0],[8,0],[8,6],[0,6]],P=[x,y],triangles=sectors(vertices,P),areas=triangles.map(t=>area(...t));return {vertices,P,triangles,areas,products:[areas[0]*areas[2],areas[1]*areas[3]],ac:Math.abs(cross(vertices[0],P,vertices[2]))<1e-9,bd:Math.abs(cross(vertices[1],P,vertices[3]))<1e-9};}
 function paper(){const vertices=[[-3,0],[1,4],[5,0],[-1.5,-6]].map(p=>turn(p,62)),P=[0,0],triangles=sectors(vertices,P);return {vertices,P,triangles,relativeAreas:triangles.map(t=>area(...t))};}
 function mass(layers=1){if(![1,2].includes(layers))throw new RangeError('layers');return {original:9,current:9*layers};}
 function sanitize(raw){const v=raw&&typeof raw==='object'?raw:{},int=(k,a,b,d)=>Number.isInteger(v[k])?Math.max(a,Math.min(b,v[k])):d,grid=(k,a,b,step,d)=>Number.isFinite(v[k])?Math.round(Math.max(a,Math.min(b,v[k]))/step)*step:d;return {page:int('page',0,2,0),step:int('step',0,2,0),angle:grid('angle',-30,30,1,0),skew:grid('skew',-3,3,.5,1.5),x:grid('x',1,7,.25,4),y:grid('y',1,5,.25,3),layers:v.layers===2?2:1,opened:[0,1,2].map(i=>v.opened?.[i]===true),hint:v.hint===true};}
 const api={id,title,tasks,cross,area,foot,turn,sectors,garden,fan,paper,mass,sanitize};if(typeof module==='object'&&module.exports)module.exports=api;else root.Courtyard=api;
})(typeof window==='object'?window:globalThis);
