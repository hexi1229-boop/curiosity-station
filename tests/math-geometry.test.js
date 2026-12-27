'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const cards=require('../math-geometry');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const nums=str=>str.match(/-?\d+(?:\.\d+)?/g).map(Number);
const close=(v,target,tol=1e-6)=>assert.ok(Math.abs(v-target)<tol,v+' ≠ '+target);
const rad=degrees=>degrees*Math.PI/180;
const point=d=>[Math.cos(rad(d)),Math.sin(rad(d))];
const origin=[0,0],east=[1,0];
function angle([x,y],[a,b],[u,v]){
  const cross=(x-a)*(v-b)-(y-b)*(u-a),dot=(x-a)*(u-a)+(y-b)*(v-b);
  return Math.atan2(Math.abs(cross),dot)*180/Math.PI;
}

test('eight next-day cards, five optional same-day transfers; original sketches show only the givens',()=>{
  assert.deepEqual(Object.keys(cards).sort(),['angle180','math','parallel','polygon360','repair-direction-01','rigidmotion','scale','triangle180']);
  const files=new Set(),prompts=new Set();
  for(const [id,pair] of Object.entries(cards)){
    assert.equal(pair.length,2);
    assert.equal(pair[0]===null,['repair-direction-01','rigidmotion','scale'].includes(id));
    assert.ok(pair[1]);
    for(const q of pair.filter(Boolean)){
      for(const k of ['scene','hint','answer','why','bridge']){
        assert.ok(q[k].trim());
        assert.doesNotMatch(q[k],/<[^>]*>/);
      }
      assert.ok(!q.scene.includes(q.answer)&&!q.scene.includes(q.hint));
      prompts.add(q.scene.replace(/[\d\s]/g,''));
      for(const [kind,label] of [['sketch','alt'],['figure','caption']])if(q[kind]){
        assert.match(q[kind],/^assets\/mg-[a-z-]+\.svg$/);
        assert.ok(q[label]?.trim());
        const svg=read(q[kind]);
        assert.match(svg,/<title>.+<\/title>/);
        assert.doesNotMatch(svg,/<script|href=|\son\w+=/i);
        if(kind==='sketch'){
          assert.equal(q.draw,true);
          assert.doesNotMatch(q.alt+svg,/75°|55°|50°|1\/2|一半/);
        }
        files.add(q[kind]);
      }
    }
  }
  assert.equal(files.size,10);assert.equal(prompts.size,13);
});

test('crossed bars: enumerate every pair before inferring position; compare incoming and outgoing headings',()=>{
  const possible=new Set();
  for(let t=1;t<180;t++){
    const rays=[0,t,180,180+t].map(point);
    const angles=rays.map((ray,i)=>Math.round(angle(ray,origin,rays[(i+1)%4])));
    for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)if(angles[i]+angles[j]===134){
      assert.equal(j-i,2);possible.add(angles.join(','));
    }
  }
  assert.deepEqual([...possible].sort(),['113,67,113,67','67,113,67,113']);
  assert.deepEqual(nums(cards.angle180[0].answer).slice(0,2),[67,113]);
  close(angle([-1,0],origin,point(-(74+106))),0);
  assert.match(cards.angle180[1].answer,/直走/);
});

test('pipe and bridge diagrams: recover slopes from the drawings and check both orientations',()=>{
  const [pipes,bridge]=cards.parallel;
  const lines=read(pipes.figure).match(/<path d="M41 [^"]+/)[0].split('M').slice(1).map(s=>{
    const [x,y,u,v]=nums(s);
    return Math.atan2(y-v,u-x)*180/Math.PI;
  });
  assert.equal(lines.length,4);
  [60,60,60,120].forEach((x,i)=>close(lines[i],x,.001));
  assert.match(pipes.answer,/不能/);
  assert.match(pipes.why,/左上方也可以/);
  const [[northX,northY],[southX,southY]]=Array.from(read(bridge.figure).matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)"/g),m=>[+m[1],+m[2]]);
  close(angle([northX-southX,northY-southY],origin,east),68,.001);
  close(angle([southX-northX,southY-northY],origin,east),nums(bridge.answer)[0],.001);
});

test('reconstruct the missing vertex from the two surviving slopes, without reading the answer diagram',()=>{
  const [sign,lamp]=cards.triangle180;
  const [a,b,x,y,u,c,d]=nums(read(sign.sketch).match(/<path d="([^"]+)"/)[1]);
  const p=[x,y],q=[u,y],left=[a,b],right=[c,d];
  close(angle(left,p,q),130,.001);close(angle(right,q,p),125,.001);
  const t=(u-x)/((x-a)/(b-y)+(c-u)/(d-y));
  const tip=[x+t*(x-a)/(b-y),y-t];
  close(angle(left,tip,right),nums(sign.answer)[0],.001);
  for(let i=1;i<76;i++){
    const choices=[];
    for(let inc=0;inc<90;inc++)if(i+inc+76-i+inc+90===180)choices.push(inc);
    assert.deepEqual(choices,nums(lamp.answer));
  }
});

test('glass: count each polygon boundary in the figure; find the missing angle from exterior turns',()=>{
  const [glass,medal]=cards.polygon360;
  const coords=nums(read(glass.figure).match(/<path d="([^"]+)" stroke/)[1]);
  const points=Array.from({length:coords.length/2},(_,i)=>coords.slice(2*i,2*i+2));
  assert.deepEqual(nums(glass.answer),[points.length]);
  const cuts=points.map((p,i)=>p[0]===220?i:-1).filter(i=>i>=0);
  assert.equal(cuts.length,2);
  const span=cuts[1]-cuts[0];assert.deepEqual([span+1,points.length-span+1],[5,5]);
  const possible=[];
  for(let n=3;n<=12;n++)for(let missing=1;missing<180;missing++)if(n*180-760-missing===360)possible.push([n,missing]);
  assert.deepEqual(possible,[[7,140]]);assert.match(medal.answer,/七边形.*140°/);
});

test('four tiles: count exposed edges and disprove congruence by comparing the farthest corners',()=>{
  const lengths=[];
  for(const [x,y] of [[3,0],[2,1]]){
    const squares=[[0,0],[1,0],[2,0],[x,y]];
    let rim=0;
    for(const [i,j] of squares)for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
      if(!squares.some(([u,v])=>u===i+dx&&v===j+dy))rim++;
    }
    assert.equal(rim,10);
    const corners=squares.flatMap(([i,j])=>[[i,j],[i+1,j],[i,j+1],[i+1,j+1]]);
    lengths.push(Math.max(...corners.flatMap(([a,b])=>corners.map(([u,v])=>(a-u)**2+(b-v)**2))));
  }
  assert.deepEqual(lengths,[17,13]);
  assert.match(cards.rigidmotion[1].answer,/不一定/);
  assert.doesNotMatch(cards.rigidmotion[1].hint,/一字|拐弯|一排|L 形/);
});

test('badge: shoelace area in both orientations; cutouts: compare each drawn disk',()=>{
  const [badge,paper]=cards.math;
  for(const file of [badge.sketch,badge.figure]){
    const svg=read(file);
    const vertices=svg.match(/points="([^"]+)"/)[1].split(' ').map(nums);
    const [x,y,r]=nums(svg.match(/<circle [^>]+>/)[0]);
    const [left,top,width,height]=nums(svg.match(/<rect [^>]+>/)[0]);
    assert.deepEqual([x-left,y-top,width,height],[r,r,2*r,2*r]);
    let twice=0;
    vertices.forEach(([a,b],i)=>{
      const [u,v]=vertices[(i+1)%4];
      close(Math.hypot(a-x,b-y),r,.001);close(Math.hypot(a-u,b-v),r*Math.SQRT2,.001);
      twice+=a*v-u*b;
    });
    close(Math.abs(twice)/2/width/height,.5,.00001);
  }
  assert.match(badge.answer,/1\/2/);
  const [big,...small]=Array.from(read(paper.figure).matchAll(/<circle [^>]*r="([\d.]+)"/g),m=>+m[1]).slice(0,5);
  assert.equal(small.length,4);
  close(small.reduce((s,r)=>s+Math.PI*r*r,0),Math.PI*big*big);
  close(small.reduce((s,r)=>s+2*Math.PI*r,0)/(2*Math.PI*big),nums(paper.answer)[0]);
  assert.match(paper.answer,/总面积一样/);
});

test('scale and bearings: try real lengths in whole metres, then check both directions in a fixed frame',()=>{
  const lengths=[];
  for(let metres=1;metres<=100;metres++)if(metres*100/600*2===6)lengths.push(metres);
  assert.deepEqual(lengths,nums(cards.scale[1].answer));
  const [out,back]=[point(90+38),point(-52)];
  for(const i of [0,1])close(out[i]*900+back[i]*900,0);
  assert.match(cards['repair-direction-01'][1].answer,/^吻合/);
});
