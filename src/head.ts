import * as T from 'three';

/** An asymmetric anatomical loft: the face and the back of the skull have
 * independent profiles. A nose must never deform the back of the head. */
export function createHead(){
 const group=new T.Group();
 // y, front of face, back of skull, half-width across the head.
 const profile=[
  [-1.85,.35,-.66,.42],[-1.6,.27,-.59,.37],[-1.18,.27,-.56,.35],
  [-1.04,.48,-.56,.38],[-.88,.76,-.57,.44],[-.73,.87,-.61,.50],
  [-.57,.80,-.68,.55],[-.47,.86,-.73,.59],[-.40,.84,-.77,.60],
  [-.32,.87,-.80,.62],[-.24,.82,-.85,.64],[-.15,.85,-.90,.66],
  [-.08,.98,-.94,.69],[.04,1.04,-.99,.72],[.20,.93,-1.04,.76],
  [.38,.81,-1.08,.79],[.55,.89,-1.09,.81],[.80,.93,-1.10,.82],
  [1.10,.90,-1.08,.78],[1.40,.75,-.95,.65],[1.61,.45,-.65,.40],
  [1.72,-.12,-.22,.035],
 ];
 function sample(y:number,k:number){
  let i=profile.findIndex(row=>row[0]>=y);i=Math.max(1,i);
  const a=profile[Math.max(0,i-2)],b=profile[i-1],c=profile[i],d=profile[Math.min(profile.length-1,i+1)];
  const h=c[0]-b[0],t=T.MathUtils.clamp((y-b[0])/h,0,1),t2=t*t,t3=t2*t;
  const m1=(c[k]-a[k])/(c[0]-a[0]),m2=(d[k]-b[k])/(d[0]-b[0]);
  return (2*t3-3*t2+1)*b[k]+(t3-2*t2+t)*h*m1+(-2*t3+3*t2)*c[k]+(t3-t2)*h*m2;
 }
 function point(y:number,angle:number){
  const front=sample(y,1),back=sample(y,2),width=sample(y,3);
  const feature=.25*Math.exp(-Math.pow((y-.04)/.2,2))+.06*Math.exp(-Math.pow((y+.4)/.18,2));
  const base=front-feature,center=(back+base)/2,radius=(base-back)/2,c=Math.cos(angle);
  return new T.Vector3(center+radius*c+feature*Math.pow(Math.max(0,c),12),y,width*Math.sin(angle));
 }
 const contourMat=new T.LineBasicMaterial({color:0x995560,transparent:true,opacity:.36});
 const meridianMat=new T.LineBasicMaterial({color:0x995560,transparent:true,opacity:.18});
 const silhouetteMat=new T.LineBasicMaterial({color:0x8d3e4b,transparent:true,opacity:.66});
 const rings:T.Vector3[]=[];
 for(let j=0;j<37;j++){
  const y=T.MathUtils.lerp(-1.85,1.715,j/36);
  for(let k=1;k<=128;k++)rings.push(point(y,(k-1)/128*Math.PI*2),point(y,k/128*Math.PI*2));
 }
 group.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(rings),contourMat));
 const meridians:T.Vector3[]=[];
 for(let j=0;j<10;j++)for(let k=1;k<150;k++){
  const angle=j/10*Math.PI*2;
  meridians.push(point(T.MathUtils.lerp(-1.85,1.715,(k-1)/149),angle),point(T.MathUtils.lerp(-1.85,1.715,k/149),angle));
 }
 group.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(meridians),meridianMat));
 // A continuous face and nape silhouette keeps the anatomy readable.
 for(const angle of [0,Math.PI]){
  const pts=Array.from({length:220},(_,i)=>point(T.MathUtils.lerp(-1.85,1.715,i/219),angle));
  group.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),silhouetteMat));
 }
 const ear=new T.CatmullRomCurve3([
  new T.Vector3(-.36,.25,.74),new T.Vector3(-.54,.20,.78),new T.Vector3(-.59,-.02,.77),
  new T.Vector3(-.47,-.23,.72),new T.Vector3(-.34,-.10,.72),new T.Vector3(-.30,.12,.73),
 ],true,'catmullrom',.4);
 group.add(new T.Line(new T.BufferGeometry().setFromPoints(ear.getPoints(60)),silhouetteMat));
 const eye=new T.CatmullRomCurve3([new T.Vector3(.59,.39,.57),new T.Vector3(.71,.415,.45),new T.Vector3(.78,.39,.32)]);
 group.add(new T.Line(new T.BufferGeometry().setFromPoints(eye.getPoints(24)),silhouetteMat));
 return {group,contourMat};
}
