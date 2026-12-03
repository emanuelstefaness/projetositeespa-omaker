import * as T from 'three';
import {BRAIN_CENTER} from './anatomy';

/** Placement of the supplied head illustration (a static picture; only the brain moves).
 * height: world height of the whole image. offset: image centre relative to the brain centre.
 * bottomFade: the cut of the shoulders dissolves between these heights (0 = bottom, 1 = top). */
export const headImageConfig={
 height:9.51,
 offset:new T.Vector2(-.12,-1.91),
 depth:0,
 bottomFade:[.02,.26] as [number,number],
};

/** The illustration on a plane in the scene, so it grows with the camera during the approach.
 * It is drawn before the particles and never writes depth, so it cannot hide or tint the brain. */
export function createHead(texture:T.Texture,config=headImageConfig){
 texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;
 const image=texture.image as {width:number;height:number};
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,depthTest:true,toneMapped:false,
  uniforms:{uMap:{value:texture},uOpacity:{value:1},uFade:{value:new T.Vector2(...config.bottomFade)}},
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   uniform sampler2D uMap;uniform float uOpacity;uniform vec2 uFade;varying vec2 vUv;
   void main(){
    vec4 color=texture2D(uMap,vUv);
    color.a*=smoothstep(uFade.x,uFade.y,vUv.y)*uOpacity;
    gl_FragColor=color;
    #include <colorspace_fragment>
   }`,
 });
 const mesh=new T.Mesh(new T.PlaneGeometry(config.height*image.width/image.height,config.height),material);
 mesh.renderOrder=1;
 const group=new T.Group();group.add(mesh);
 group.position.set(BRAIN_CENTER.x+config.offset.x,BRAIN_CENTER.y+config.offset.y,BRAIN_CENTER.z+config.depth);
 return {group,material};
}
