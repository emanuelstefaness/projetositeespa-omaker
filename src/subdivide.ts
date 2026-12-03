import * as T from 'three';

/** Loop subdivision of the supplied mesh connectivity. This refines the asset;
 * it does not fit a new head, invent facial features or stretch its axes. */
export function refineSurface(input:T.BufferGeometry,iterations=2){
 let geometry=input;
 for(let pass=0;pass<iterations;pass++){
  const position=geometry.getAttribute('position'),index=geometry.getIndex()!;
  const count=position.count,neighbors=Array.from({length:count},()=>new Set<number>());
  const edges=new Map<number,{a:number;b:number;opposite:number[];vertex:number}>();
  const key=(a:number,b:number)=>Math.min(a,b)*count+Math.max(a,b);
  function edge(a:number,b:number,c:number){
   neighbors[a].add(b);neighbors[b].add(a);
   const k=key(a,b),e=edges.get(k);if(e)e.opposite.push(c);else edges.set(k,{a,b,opposite:[c],vertex:0});
  }
  for(let i=0;i<index.count;i+=3){const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);edge(a,b,c);edge(b,c,a);edge(c,a,b);}
  const boundary=Array.from({length:count},()=>[] as number[]);
  for(const e of edges.values())if(e.opposite.length===1){boundary[e.a].push(e.b);boundary[e.b].push(e.a);}
  const output:number[]=[],faces:number[]=[];
  const component=(i:number,axis:number)=>axis===0?position.getX(i):axis===1?position.getY(i):position.getZ(i);
  for(let i=0;i<count;i++)for(let axis=0;axis<3;axis++){
   const v=component(i,axis),rim=boundary[i],n=neighbors[i].size;
   if(rim.length===2)output.push(.75*v+.125*(component(rim[0],axis)+component(rim[1],axis)));
   else if(rim.length||n<3)output.push(v);
   else{const beta=(5/8-Math.pow(3/8+Math.cos(2*Math.PI/n)/4,2))/n;let sum=0;for(const j of neighbors[i])sum+=component(j,axis);output.push((1-n*beta)*v+beta*sum);}
  }
  for(const e of edges.values()){
   e.vertex=output.length/3;
   for(let axis=0;axis<3;axis++){
    const endpoints=component(e.a,axis)+component(e.b,axis);
    output.push(e.opposite.length===2?3/8*endpoints+1/8*(component(e.opposite[0],axis)+component(e.opposite[1],axis)):.5*endpoints);
   }
  }
  for(let i=0;i<index.count;i+=3){
   const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2),ab=edges.get(key(a,b))!.vertex,bc=edges.get(key(b,c))!.vertex,ca=edges.get(key(c,a))!.vertex;
   faces.push(a,ab,ca,ab,b,bc,ca,bc,c,ab,bc,ca);
  }
  const refined=new T.BufferGeometry();refined.setAttribute('position',new T.Float32BufferAttribute(output,3));refined.setIndex(faces);
  geometry.dispose();geometry=refined;
 }
 geometry.computeVertexNormals();geometry.computeBoundingBox();return geometry;
}
