import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {FACTORY} from './journey';
import {mix,smooth} from './timeline';
import {BRAND} from './art-direction';

/** Only tools and surfaces that participate in the process remain. */
export function buildEnvironments(world:T.Group,sheet:T.Group){
 const steel=new T.MeshStandardMaterial({color:0x9ca9ad,metalness:.8,roughness:.3});
 const navy=new T.MeshStandardMaterial({color:0x063a70,roughness:.45,metalness:.25});
 const lime=new T.MeshStandardMaterial({color:0xa1f01f,roughness:.5});
 function box(parent:T.Group,w:number,h:number,d:number,x:number,y:number,z:number,mat:T.Material){const mesh=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(.045,w*.2,h*.2,d*.2)),mat);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
 // A pencil and a precision ruler establish the scale of the drawing.
 box(sheet,.32,3.7,.04,2.8,-.15,.04,steel);
 const ticks:T.Vector3[]=[];
 for(let i=0;i<37;i++){const y=-1.95+i*.1;ticks.push(new T.Vector3(2.65,y,.068),new T.Vector3(2.65+(i%5===0?.20:.10),y,.068));}
 sheet.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(ticks),new T.LineBasicMaterial({color:0x063a70})));
 const pencil=new T.Group();pencil.position.set(-2.8,.1,.08);pencil.rotation.z=-.28;sheet.add(pencil);
 pencil.add(new T.Mesh(new T.CylinderGeometry(.045,.045,2.5,6),lime));
 const tip=new T.Mesh(new T.ConeGeometry(.045,.23,8),new T.MeshStandardMaterial({color:0xc9b59c,roughness:.8}));tip.position.y=1.365;pencil.add(tip);
 const lead=new T.Mesh(new T.ConeGeometry(.014,.07,8),navy);lead.position.y=1.5;pencil.add(lead);

 const lab=new T.Group();lab.position.copy(FACTORY);world.add(lab);
 const floorMat=new T.MeshStandardMaterial({color:0xe7eae3,roughness:.76});
 const floor=new T.Mesh(new T.CircleGeometry(80,96),floorMat);floor.rotation.x=-Math.PI/2;floor.position.y=-.30;floor.receiveShadow=true;lab.add(floor);
 const bed=box(lab,3.8,.22,3.4,0,-.15,0,navy);
 const buildPlate=box(lab,3.5,.04,3.1,0,-.015,0,steel);
 const machine=new T.Group();lab.add(machine);
 for(const x of [-2.1,2.1]){
  box(machine,.11,4.7,.15,x,2.2,-1.7,steel);
  box(machine,.14,.14,3.3,x,4.5,-.1,navy);
 }
 box(machine,4.4,.17,.20,0,4.5,-1.7,navy);
 const spool=new T.Group();spool.position.set(-3,.5,-1.7);machine.add(spool);
 for(const z of [-.23,.23]){const disc=new T.Mesh(new T.CylinderGeometry(.5,.5,.055,40),navy);disc.rotation.x=Math.PI/2;disc.position.z=z;spool.add(disc);}
 const filament=new T.Mesh(new T.CylinderGeometry(.39,.39,.44,40),lime);filament.rotation.x=Math.PI/2;spool.add(filament);
 const baseFloor=new T.Color(0xe7eae3),blue=new T.Color(BRAND.blue);
 return {lab,bed,update(p:number){
  const emergence=smooth(p,.70,.76),finish=smooth(p,.91,.97);
  bed.scale.setScalar(mix(.001,1,emergence));buildPlate.scale.copy(bed.scale);
  floor.scale.setScalar(mix(.001,1,emergence));
  machine.scale.y=mix(.001,1,smooth(p,.69,.78));machine.position.z=-11*finish;machine.position.y=-8*finish;lab.visible=p>=.70;
  floorMat.color.copy(baseFloor).lerp(blue,finish);
 }};
}
