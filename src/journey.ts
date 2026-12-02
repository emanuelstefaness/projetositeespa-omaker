import * as T from 'three';
import {CAMERA_KEYS,atmosphere,clamp,mix,segment,smooth} from './timeline';

export const BENCH=new T.Vector3(12,-1,-10);
export const FACTORY=new T.Vector3(25,0,-24);
export const ideaRoute=new T.CatmullRomCurve3([
 new T.Vector3(2.35,.8,.1),new T.Vector3(3.8,1.5,-.7),new T.Vector3(6.3,1.8,-4),
 new T.Vector3(9.5,.6,-6.4),new T.Vector3(12,.2,-9),new T.Vector3(12,-.91,-10),
],false,'catmullrom',.5);
export const objectRoute=new T.CatmullRomCurve3([
 new T.Vector3(12,-.94,-8.4),new T.Vector3(15,.7,-12),new T.Vector3(20,.5,-17),FACTORY,
],false,'catmullrom',.5);

export function cameraRig(camera:T.PerspectiveCamera){
 const path=new T.CatmullRomCurve3(CAMERA_KEYS.map(k=>new T.Vector3(...k.pos as [number,number,number])),false,'catmullrom',.35);
 const gaze=new T.CatmullRomCurve3(CAMERA_KEYS.map(k=>new T.Vector3(...k.look as [number,number,number])),false,'catmullrom',.35);
 const target=new T.Vector3(),lead=new T.Vector3(),tangent=new T.Vector3(),followPosition=new T.Vector3();
 return (p:number,mobile:boolean)=>{
  let i=CAMERA_KEYS.findIndex(k=>k.p>p)-1;if(i<0)i=p>=1?CAMERA_KEYS.length-2:0;
  const a=CAMERA_KEYS[i],b=CAMERA_KEYS[i+1],t=segment(p,a.p,b.p),u=(i+t)/(CAMERA_KEYS.length-1);
  path.getPoint(u,camera.position);gaze.getPoint(u,target);
  // Stay alongside the actual particle convoy, rather than looking ahead
  // at a room while the protagonist falls behind the camera.
  const following=smooth(p,.075,.135)*(1-smooth(p,.285,.375));
  if(following>0){
   const at=segment(p,.134,.382);
   ideaRoute.getPoint(at,lead);ideaRoute.getTangent(at,tangent);
   followPosition.copy(lead).addScaledVector(tangent,-3.1).add(new T.Vector3(.45,.65,.35));
   camera.position.lerp(followPosition,following);target.lerp(lead,following);
  }
  if(mobile){target.x+=2.35*(1-smooth(p,0,.065))+1.7*smooth(p,.92,1);camera.position.y+=.15;}
  const top=smooth(p,.32,.40)*(1-smooth(p,.52,.61));
  camera.up.set(0,1-top,-top).normalize();camera.lookAt(target);camera.rotateZ(mix(a.bank,b.bank,t));
  camera.fov=mix(a.fov,b.fov,smooth(t,0,1))+(mobile?8:0);camera.updateProjectionMatrix();
 };
}

type OutlinePart={source:Float32Array;base:T.Vector3;wire:T.LineSegments};
export function particleJourney(scene:T.Scene,parts:OutlinePart[]){
 const count=432,positions=new Float32Array(count*3),colors=new Float32Array(count*3),sizes=new Float32Array(count);
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(positions,3));geometry.setAttribute('color',new T.BufferAttribute(colors,3));geometry.setAttribute('aSize',new T.BufferAttribute(sizes,1));
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uProjectionScale:{value:800}},vertexShader:`attribute vec3 color; attribute float aSize; varying vec3 vColor; varying float vVisible; uniform float uProjectionScale; void main(){vColor=color;vVisible=step(.00001,aSize);vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(aSize*uProjectionScale/max(.1,-mv.z),0.,7.);}`,fragmentShader:`varying vec3 vColor; varying float vVisible; void main(){if(vVisible<.5)discard;float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(vColor,1.-smoothstep(.38,.5,d));}`});
 const points=new T.Points(geometry,material);points.frustumCulled=false;scene.add(points);
 const total=parts.reduce((sum,p)=>sum+p.source.length/6,0);
 const samples=Array.from({length:count},(_,i)=>{
  let segmentIndex=Math.min(total-1,Math.floor(i/(count-1)*(total-1))),part=0;
  while(segmentIndex>=parts[part].source.length/6){segmentIndex-=parts[part].source.length/6;part++;}
  return{part,vertex:segmentIndex*2,fraction:(i*.61803398875)%1,seed:((i*73.17)%101)/101};
 });
 const temp=new T.Vector3(),dest=new T.Vector3(),cloud=new T.Vector3(),red=new T.Color(0xb62637),bright=new T.Color(0xed6a70),ink=new T.Color(0x063a70),lime=new T.Color(0x8cba39),c=new T.Color();
 return {
  update(p:number,camera:T.PerspectiveCamera,pixelHeight:number,buildHeight:number){
   const dark=atmosphere(p);material.uniforms.uProjectionScale.value=pixelHeight/(2*Math.tan(T.MathUtils.degToRad(camera.fov/2)));
   samples.forEach((sample,i)=>{
    const ratio=i/(count-1),phi=i*2.399963,seed=sample.seed;
    const organize=smooth(p,0,.12),r=mix(.43,.18,organize)*(.25+.75*seed);
    cloud.set(2.35+Math.cos(phi+p*19)*r,.8+Math.sin(phi*.73+p*24)*r,.1+Math.sin(phi*1.31+p*21)*r);
    const lag=i%53===0?.085:seed*.028;
    const travel=segment(p,.12+lag,.37+ratio*.025);
    ideaRoute.getPoint(travel,temp);
    const spread=Math.sin(Math.PI*travel)*(.08+.40*seed),wave=p*46+phi;
    temp.x+=Math.sin(wave)*spread;temp.y+=Math.cos(wave*.8)*spread;temp.z+=Math.cos(wave*1.3)*spread;
    temp.lerp(cloud,1-smooth(p,.105,.145));
    const part=parts[sample.part],v=sample.vertex;
    // Particle targets use the exact same flattened/extruded edge coordinates.
    const source=part.source,f=sample.fraction,depth=mix(.002,1,smooth(p,.52,.65));
    dest.set(mix(source[v*3],source[(v+1)*3],f),mix(source[v*3+1],source[(v+1)*3+1],f),mix(source[v*3+2],source[(v+1)*3+2],f)*depth);
    dest.applyMatrix4(part.wire.matrixWorld);
    const inkArrival=smooth(p,.365+ratio*.095,.405+ratio*.115);
    temp.lerp(dest,inkArrival);
    positions.set([temp.x,temp.y,temp.z],i*3);
    c.copy(i%21===0?lime:i%9===0?ink:red);if(i%9!==0)c.lerp(bright,dark*.6);else c.lerp(new T.Color(0xc2cfd4),dark);
    colors.set([c.r,c.g,c.b],i*3);
    const physical=p<.79?1:clamp((temp.y-buildHeight)/.08);
    const birth=i<120?1:smooth(p,.015+ratio*.035,.045+ratio*.04);
    sizes[i]=mix(.026,.011,inkArrival)*(.7+seed*.6)*physical*birth;
   });
   geometry.attributes.position.needsUpdate=true;geometry.attributes.color.needsUpdate=true;geometry.attributes.aSize.needsUpdate=true;
   points.visible=p<.94;
   return Array.from(positions.slice(0,9)).map(x=>x.toFixed(4)).join(',');
  }
 };
}
