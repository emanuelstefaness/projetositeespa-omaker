import * as T from 'three';
import {BENCH,FACTORY} from './journey';

/** Static spatial anchors make the camera's travel and scale perceptible. */
export function buildEnvironments(world:T.Group,sheet:T.Group){
 const steel=new T.MeshStandardMaterial({color:0x73818b,metalness:.58,roughness:.48});
 const pale=new T.MeshStandardMaterial({color:0xd8d9d4,roughness:.83});
 const navy=new T.MeshStandardMaterial({color:0x163c58,roughness:.66,metalness:.25});
 const red=new T.MeshStandardMaterial({color:0x991426,roughness:.6});
 function box(parent:T.Group,w:number,h:number,d:number,x:number,y:number,z:number,mat:T.Material){const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat);mesh.position.set(x,y,z);parent.add(mesh);return mesh;}
 // Drafting tools live on the same horizontal work surface as the paper.
 box(sheet,.48,4.2,.045,2.85,0,.04,steel);
 const ticks:T.Vector3[]=[];
 for(let i=0;i<42;i++){const y=-2.05+i*.1;ticks.push(new T.Vector3(2.65,y,.069),new T.Vector3(2.65+(i%5===0?.25:.13),y,.069));}
 sheet.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(ticks),new T.LineBasicMaterial({color:0x152b39})));
 const pencil=new T.Group();pencil.position.set(-2.85,.1,.08);pencil.rotation.z=-.28;sheet.add(pencil);
 const body=new T.Mesh(new T.CylinderGeometry(.052,.052,2.5,6),red);pencil.add(body);
 const tip=new T.Mesh(new T.ConeGeometry(.052,.23,6),new T.MeshStandardMaterial({color:0xbfa589}));tip.position.y=1.365;pencil.add(tip);
 const lead=new T.Mesh(new T.ConeGeometry(.018,.08,6),navy);lead.position.y=1.51;pencil.add(lead);
 const caliper=new T.Group();caliper.position.set(3.2,-1.9,.08);caliper.rotation.z=-.7;sheet.add(caliper);
 box(caliper,.1,1.8,.07,0,0,0,steel);box(caliper,.6,.12,.1,-.2,.5,0,steel);box(caliper,.6,.12,.1,-.2,-.2,0,steel);
 for(const x of [-3.5,3.5])for(const y of [-2.4,2.4])box(sheet,.14,.14,2.4,x,y,-1.4,steel);
 const benchFloor=new T.Mesh(new T.PlaneGeometry(13,11),pale);benchFloor.rotation.x=-Math.PI/2;benchFloor.position.copy(BENCH).add(new T.Vector3(0,-2.65,0));world.add(benchFloor);
 const benchGrid=new T.GridHelper(13,26,0x718088,0xb4bdbd);benchGrid.position.copy(benchFloor.position).y+=.005;world.add(benchGrid);
 // Thresholds are real objects. Their different depths create natural parallax.
 const frameLine=new T.LineBasicMaterial({color:0x6d7e88,transparent:true,opacity:.32});
 for(const [x,y,z,angle] of [[5,1,-3,-.6],[8,1,-6,-.65],[17,1,-14,-.65],[21,1,-20,-.5]]){
  const g=new T.EdgesGeometry(new T.BoxGeometry(7,6,.20));const frame=new T.LineSegments(g,frameLine);frame.position.set(x,y,z);frame.rotation.y=angle;world.add(frame);
 }
 const lab=new T.Group();lab.position.copy(FACTORY);world.add(lab);
 box(lab,13,.18,14,0,-.38,0,pale);
 const labGrid=new T.GridHelper(12,24,0x61707b,0xb0b8b8);labGrid.position.y=-.28;lab.add(labGrid);
 box(lab,4.8,.25,4.2,0,-.15,0,navy);
 box(lab,4.3,.06,3.8,0,.008,0,steel);
 // The gantry is discovered during the approach, not introduced by an opacity cut.
 box(lab,.15,4.8,.18,-2.3,2.25,-1.65,steel);box(lab,.15,4.8,.18,2.3,2.25,-1.65,steel);
 box(lab,4.8,.18,.2,0,4.55,-1.65,navy);
 box(lab,.15,.18,3.5,-2.3,4.55,0,steel);box(lab,.15,.18,3.5,2.3,4.55,0,steel);
 // Rear storage and structural uprights provide a far plane behind the prototype.
 box(lab,10,.12,1.2,0,1.4,-5,steel);box(lab,10,.12,1.2,0,3.3,-5,steel);
 for(const x of [-4.8,0,4.8])box(lab,.10,6,.12,x,2,-5.4,steel);
 for(let i=0;i<5;i++)box(lab,.8,.65,.7,-3.8+i*1.7,1.78,-5,i%2===0?pale:navy);
 const spool=new T.Group();spool.position.set(-3.5,.7,-1);lab.add(spool);
 for(const z of [-.28,.28]){const disc=new T.Mesh(new T.CylinderGeometry(.65,.65,.06,40),navy);disc.rotation.x=Math.PI/2;disc.position.z=z;spool.add(disc);}
 const filament=new T.Mesh(new T.CylinderGeometry(.48,.48,.5,40),red);filament.rotation.x=Math.PI/2;spool.add(filament);
 const wall=new T.Mesh(new T.PlaneGeometry(17,8),new T.MeshStandardMaterial({color:0xdfe3df,roughness:.9}));wall.position.set(0,3,-6.2);lab.add(wall);
 return {lab,frameLine};
}
