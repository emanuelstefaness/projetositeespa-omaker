import * as T from 'three';
import {MeshSurfaceSampler} from 'three/examples/jsm/math/MeshSurfaceSampler.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Bake every GLTF node transform before aligning the two independent assets. */
async function geometryFrom(url:string){
 const gltf=await new GLTFLoader().loadAsync(url);gltf.scene.updateMatrixWorld(true);
 const geometries:T.BufferGeometry[]=[],materials=new Set<T.Material>(),textures=new Set<T.Texture>();
 gltf.scene.traverse(object=>{
  if(!(object as T.Mesh).isMesh)return;const mesh=object as T.Mesh;
  const g=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld).toNonIndexed();
  for(const key of Object.keys(g.attributes))if(key!=='position'&&key!=='normal')g.deleteAttribute(key);
  if(!g.getAttribute('normal'))g.computeVertexNormals();geometries.push(g);
  (Array.isArray(mesh.material)?mesh.material:[mesh.material]).forEach(m=>materials.add(m));
  mesh.geometry.dispose();
 });
 const merged=mergeGeometries(geometries,false);geometries.forEach(g=>g.dispose());
 materials.forEach(m=>{Object.values(m).forEach(v=>{if(v instanceof T.Texture)textures.add(v);});m.dispose();});
 textures.forEach(t=>{t.source.data?.close?.();t.dispose();});
 if(!merged)throw new Error(`Não foi possível preparar a anatomia: ${url}`);
 merged.computeBoundingBox();return merged;
}
export async function loadAnatomy(){
 // The head is a supplied illustration (static); only the brain is geometry, sampled into particles.
 const [headImage,brain]=await Promise.all([new T.TextureLoader().loadAsync('/models/espaco-maker-head.webp'),geometryFrom('/models/cerebro-humano-anatomico.glb')]);
 const brainCenter=brain.boundingBox!.getCenter(new T.Vector3());
 brain.translate(-brainCenter.x,-brainCenter.y,-brainCenter.z).rotateY(Math.PI/2).rotateZ(-.10).scale(.82,.82,.82).translate(.12,.78,0);
 brain.computeBoundingBox();
 return {headImage,brain};
}

const BASE_HEAD=new T.Matrix4().compose(new T.Vector3(2.35,.2,0),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-.30),new T.Vector3(1.52,1.52,1.52));
/** World centre of the brain. The sculpture grows around it, so the particle route keeps its origin. */
export const BRAIN_CENTER=new T.Vector3(.12,.78,0).applyMatrix4(BASE_HEAD);
export const HEAD_SCALE=1.75;
export const HEAD_MATRIX=new T.Matrix4().makeTranslation(BRAIN_CENTER.x,BRAIN_CENTER.y,BRAIN_CENTER.z)
 .multiply(new T.Matrix4().makeScale(HEAD_SCALE,HEAD_SCALE,HEAD_SCALE))
 .multiply(new T.Matrix4().makeTranslation(-BRAIN_CENTER.x,-BRAIN_CENTER.y,-BRAIN_CENTER.z))
 .multiply(BASE_HEAD);
export type BrainCloud={positions:Float32Array;normals:Float32Array;seeds:Float32Array;count:number};
export function sampleBrain(geometry:T.BufferGeometry,count=30240):BrainCloud{
 geometry.applyMatrix4(HEAD_MATRIX);
 let state=0x51c11a;
 const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
 const sampler=new MeshSurfaceSampler(new T.Mesh(geometry)).setRandomGenerator(random).build();
 const positions=new Float32Array(count*3),normals=new Float32Array(count*3),seeds=new Float32Array(count);
 const point=new T.Vector3(),normal=new T.Vector3();
 for(let i=0;i<count;i++){
  sampler.sample(point,normal);const seed=random();
  if(i%173===0)point.addScaledVector(normal,.015+seed*.035);
  point.toArray(positions,i*3);normal.normalize().toArray(normals,i*3);seeds[i]=seed;
 }
 geometry.dispose();return {positions,normals,seeds,count};
}
