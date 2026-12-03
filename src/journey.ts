import * as T from 'three';
import {HELIX} from './Gallery';
import {CAMERA_KEYS,atmosphere,clamp,mix,segment,smooth} from './timeline';
import {BRAIN_CENTER,HEAD_SCALE,type BrainCloud} from './anatomy';
import {BRAND,flowField} from './art-direction';

export const BENCH=new T.Vector3(12,-1,-10);
export const FACTORY=new T.Vector3(25,0,-24);
export const ideaRoute=new T.CatmullRomCurve3([
 new T.Vector3(2.1,1.35,.45),new T.Vector3(3.8,1.5,-.7),new T.Vector3(6.3,1.8,-4),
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
  const following=smooth(p,.165,.19)*(1-smooth(p,.285,.375));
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
export function particleJourney(scene:T.Scene,parts:OutlinePart[],brain:BrainCloud){
 const columns=24,rows=18,count=columns*rows,totalCount=brain.count,positions=new Float32Array(totalCount*3),colors=new Float32Array(totalCount*3),sizes=new Float32Array(totalCount);
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(positions,3));geometry.setAttribute('color',new T.BufferAttribute(colors,3));geometry.setAttribute('aSize',new T.BufferAttribute(sizes,1));
 const field=new Float32Array(totalCount*3),guide=new Float32Array(totalCount),detail=new Float32Array(totalCount);
 const routeData=new Float32Array(count*4);
 const routeTexture=new T.DataTexture(routeData,count,1,T.RGBAFormat,T.FloatType);
 routeTexture.minFilter=routeTexture.magFilter=T.NearestFilter;routeTexture.needsUpdate=true;
 for(let i=0;i<totalCount;i++){guide[i]=((i%count)+.5)/count;detail[i]=i>=count?1:0;}
 const helixCount=Math.min(totalCount,HELIX.density),helix=new Float32Array(totalCount*3),helixRegion=new Float32Array(totalCount);
 for(let i=0;i<totalCount;i++){
  const t=i/(helixCount-1),a=t*Math.PI*2*HELIX.turns,seed=brain.seeds[i];
  const strand=i%5,angle=strand<3?a+seed*.45:seed*Math.PI*2;
  const radius=strand<3?HELIX.radius+(seed-.5)*.35:HELIX.core*Math.sqrt(seed);
  helixRegion[i]=strand<3?1:0;
  helix.set([Math.cos(angle)*radius,(t-.5)*HELIX.height,Math.sin(angle)*radius],i*3);
 }
 geometry.setAttribute('aHelixRegion',new T.BufferAttribute(helixRegion,1));
 geometry.setAttribute('aHelix',new T.BufferAttribute(helix,3));
 geometry.setAttribute('aBrain',new T.BufferAttribute(brain.positions,3));
 geometry.setAttribute('aBrainNormal',new T.BufferAttribute(brain.normals,3));
 geometry.setAttribute('aSeed',new T.BufferAttribute(brain.seeds,1));
 geometry.setAttribute('aGuide',new T.BufferAttribute(guide,1));geometry.setAttribute('aDetail',new T.BufferAttribute(detail,1));
 const hash=(n:number)=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
 for(let i=0;i<count;i++){
  const cell=(i*173)%count,seed=hash(i+17);
  field.set([((cell%columns+.5+(hash(i+71)-.5)*.72)/columns)*2-1,(Math.floor(cell/columns)+.5+(hash(i+137)-.5)*.72)/rows*2-1,seed],i*3);
 }
 for(let i=count;i<totalCount;i++)field.set(field.subarray((i%count)*3,(i%count)*3+3),i*3);
 geometry.setAttribute('aField',new T.BufferAttribute(field,3));
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,uniforms:{
  uGallery:{value:0},uFormation:{value:0},uOrbit:{value:0},uRoutes:{value:routeTexture},uBrainRelease:{value:0},uTime:{value:0},uMotion:{value:HEAD_SCALE},uDetails:{value:1},uProjectionScale:{value:800},uFlow:{value:0},uGather:{value:0},uFillSize:{value:120},uCore:{value:new T.Vector2()},uLime:{value:new T.Color(BRAND.lime)},
 },vertexShader:`
  attribute vec3 color;attribute float aSize;attribute vec3 aField;
  attribute float aHelixRegion;attribute vec3 aHelix;uniform float uGallery,uFormation,uOrbit;attribute vec3 aBrain,aBrainNormal;attribute float aSeed,aGuide,aDetail;
  varying vec3 vColor;varying float vVisible,vAlpha,vBrain,vFill;
  uniform sampler2D uRoutes;uniform float uBrainRelease,uDetails,uTime,uMotion;
  uniform float uProjectionScale,uFlow,uGather,uFillSize;uniform vec2 uCore;uniform vec3 uLime;
  void main(){
   if(uGallery>.5){
    float a=uOrbit+uTime*${HELIX.ambient.toFixed(3)};mat2 turn=mat2(cos(a),-sin(a),sin(a),cos(a));
    vec3 h=aHelix;h.xz=turn*h.xz;h.xz*=mix(.08,1.,uFormation);h.y*=mix(.05,1.,uFormation);
    h.x+=sin(uTime*.4+aSeed*30.)*.015;
    vec4 mv=modelViewMatrix*vec4(h,1.);gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp(${(HELIX.pointSize*12).toFixed(1)}/max(1.,-mv.z),1.5,4.);vColor=mix(vec3(.24,.65,.85),uLime,aHelixRegion)*mix(.65,1.35,aSeed);
    vAlpha=uFormation*${HELIX.intensity.toFixed(2)};vVisible=1.;vBrain=.4;vFill=0.;return;
   }
   vec4 route=texture2D(uRoutes,vec2(aGuide,.5));
   // Living brain: every point breathes along its surface normal and drifts slowly around it.
   vec3 n=normalize(aBrainNormal);float phase=aSeed*43.98;
   vec3 drift=n*sin(uTime*1.7+phase)*.030
    +vec3(sin(uTime*.83+phase*1.3),cos(uTime*1.07+phase*.7),sin(uTime*.71+phase*2.1))*.022;
   vec3 living=aBrain+drift*uMotion;
   // Impulses travelling across the cortex.
   float pulse=pow(.5+.5*sin(dot(aBrain,vec3(1.9,1.3,.7))*2.2-uTime*2.6+aSeed*.8),8.);
   vec3 source=uBrainRelease>=1.?(aDetail>.5?route.xyz:position):mix(living,route.xyz,uBrainRelease);
   vec4 mv=modelViewMatrix*vec4(source,1.);vec4 clip=projectionMatrix*mv;
   vBrain=1.-uBrainRelease;vAlpha=mix(1.,uDetails,aDetail);
   float f=clamp((uFlow-aField.z*.12)/(1.-aField.z*.12),0.,1.);
   vec2 original=clip.xy/max(.01,clip.w);
   // Approach: the brain opens outward from its centre, never contracting first.
   float approach=uGather*uGather;
   vec2 zoomed=uCore+(original-uCore)*(1.+approach*2.6);
   vFill=f;
   gl_Position=clip;
   if(uFlow>0.||uGather>0.){
    vec2 spreading;
    if(aDetail>.5)spreading=clamp(uCore+(zoomed-uCore)*(1.+f*1.8),vec2(-3.),vec2(3.));
    else{
     spreading=mix(clamp(zoomed,vec2(-2.),vec2(2.)),aField.xy,smoothstep(0.,.86,f));
     spreading+=vec2(cos(aField.z*23.+f*2.),sin(aField.z*31.-f*2.))*.12*sin(f*3.14159265);
    }
    gl_Position=vec4(spreading,0.,1.);
   }
   float routeSize=aDetail>.5?route.w:aSize;
   float normalSize=clamp(routeSize*uProjectionScale/max(.1,-mv.z),0.,7.);
   float brainSize=min(46.,mix(.029,.042,aSeed)*(1.+pulse*.55)*(1.+approach*1.4)*uProjectionScale/max(.1,-mv.z));
   normalSize=mix(normalSize,brainSize,vBrain);
   float fillSize=aDetail>.5?normalSize*(1.+2.2*f):uFillSize;
   gl_PointSize=mix(normalSize,fillSize,pow(f,1.65));
   float facing=max(0.,dot(n,normalize(cameraPosition-aBrain)));
   vAlpha*=mix(1.,.42+.58*pow(facing,.55),vBrain*(1.-f));
   // A sparse set of wide, faint points: the green haze between the folds.
   float haze=step(aSeed,.07)*vBrain*(1.-f);
   gl_PointSize*=1.+haze*7.;vAlpha*=mix(1.,.045,haze);
   if(aDetail>.5)vAlpha*=1.-smoothstep(.45,1.,f);
   vec3 brainColor=uLime*mix(.75,1.6,pow(facing,.65))*mix(.85,1.15,aSeed)*(1.+pulse*.8);
   vec3 routeColor=mix(color,uLime,aDetail);
   vVisible=max(step(.00001,route.w),step(.001,vBrain));
   vColor=mix(mix(routeColor,brainColor,vBrain),uLime,smoothstep(0.,.55,uFlow));
  }`,fragmentShader:`
  varying vec3 vColor;varying float vVisible,vAlpha,vBrain,vFill;
  void main(){if(vVisible<.5)discard;float d=length(gl_PointCoord-.5);if(d>.5)discard;
   float glow=exp(-d*d*26.)*.95,disc=1.-smoothstep(.46,.5,d);
   gl_FragColor=vec4(vColor,mix(mix(disc,glow,vBrain),disc,smoothstep(.2,.8,vFill))*vAlpha);
   #include <colorspace_fragment>
  }`});
 const points=new T.Points(geometry,material);points.frustumCulled=false;scene.add(points);
 const core=new T.Vector3();
 const total=parts.reduce((sum,p)=>sum+p.source.length/6,0);
 const samples=Array.from({length:count},(_,i)=>{
  let segmentIndex=Math.min(total-1,Math.floor(i/(count-1)*(total-1))),part=0;
  while(segmentIndex>=parts[part].source.length/6){segmentIndex-=parts[part].source.length/6;part++;}
  return{part,vertex:segmentIndex*2,fraction:(i*.61803398875)%1,seed:((i*73.17)%101)/101};
 });
 const temp=new T.Vector3(),dest=new T.Vector3(),cloud=new T.Vector3(),bright=new T.Color(0xc5ff6c),ink=new T.Color(0x063a70),lime=new T.Color(0xa1f01f),c=new T.Color();
 return {
  dispose(){routeTexture.dispose();},
  gallery(formation:number,orbit:number){material.uniforms.uGallery.value=1;material.uniforms.uFormation.value=formation;material.uniforms.uOrbit.value=orbit;geometry.setDrawRange(0,helixCount);points.visible=true;points.renderOrder=0;material.depthTest=true;},
  setTime(seconds:number){material.uniforms.uTime.value=seconds;},
  update(p:number,camera:T.PerspectiveCamera,pixelHeight:number,buildHeight:number,progress:number){
   material.uniforms.uGallery.value=0;
   const expansion=flowField(progress);
   // The brain stays whole until the lime field covers the screen; the swap to
   // the travelling particles happens there, out of sight.
   const released=progress>=.128?1:0;
   material.uniforms.uBrainRelease.value=released;
   material.uniforms.uDetails.value=1-released;
   geometry.setDrawRange(0,released?count:totalCount);
   material.uniforms.uFlow.value=expansion;
   material.uniforms.uGather.value=released?0:smooth(progress,.075,.128);
   material.uniforms.uFillSize.value=Math.hypot(pixelHeight*camera.aspect/columns,pixelHeight/rows)*2.0;
   core.copy(BRAIN_CENTER).project(camera);
   material.uniforms.uCore.value.set(clamp(core.x,-.8,.8),clamp(core.y,-.8,.8));
   // While it is the brain, it is drawn last and untouched by the shell (whose depth prepass
   // would otherwise hide it). Afterwards the original ordering returns.
   material.depthTest=expansion===0&&!!released;points.renderOrder=!released?10:expansion>0?5:0;
   // The living brain glows (additive). Flat colour is needed once it becomes the lime field.
   material.blending=expansion===0&&!released?T.AdditiveBlending:T.NormalBlending;
   const dark=atmosphere(p);material.uniforms.uProjectionScale.value=pixelHeight/(2*Math.tan(T.MathUtils.degToRad(camera.fov/2)));
   samples.forEach((sample,i)=>{
    const ratio=i/(count-1),phi=i*2.399963,seed=sample.seed;
    const organize=smooth(p,0,.12),r=mix(.32,.18,organize)*(.25+.75*seed);
    cloud.set(2.1+Math.cos(phi+p*19)*r,1.35+Math.sin(phi*.73+p*24)*r,.45+Math.sin(phi*1.31+p*21)*r);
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
    c.copy(i%13===0?ink:lime);if(i%13!==0)c.lerp(bright,.2);else c.lerp(bright,dark);
    colors.set([c.r,c.g,c.b],i*3);
    const physical=p<.79?1:clamp((temp.y-buildHeight)/.08);
    const birth=i<120?1:smooth(p,.015+ratio*.035,.045+ratio*.04);
    sizes[i]=mix(.026,.011,inkArrival)*(.7+seed*.6)*physical*birth;
   });
   // Preserve the original transparent sorting anchor. Unused detail-buffer
   // slots at zero must not change particle ordering in the later scenes.
   if(!geometry.boundingSphere){
    const guideGeometry=new T.BufferGeometry();guideGeometry.setAttribute('position',new T.BufferAttribute(positions.subarray(0,count*3),3));
    guideGeometry.computeBoundingSphere();geometry.boundingSphere=guideGeometry.boundingSphere!.clone();guideGeometry.dispose();
   }
   for(let i=0;i<count;i++){routeData[i*4]=positions[i*3];routeData[i*4+1]=positions[i*3+1];routeData[i*4+2]=positions[i*3+2];routeData[i*4+3]=sizes[i];}
   routeTexture.needsUpdate=true;
   (geometry.attributes.position as T.BufferAttribute).addUpdateRange(0,count*3);(geometry.attributes.color as T.BufferAttribute).addUpdateRange(0,count*3);(geometry.attributes.aSize as T.BufferAttribute).addUpdateRange(0,count);
   geometry.attributes.position.needsUpdate=true;geometry.attributes.color.needsUpdate=true;geometry.attributes.aSize.needsUpdate=true;
   points.visible=p<.94&&expansion<1;
   return Array.from(positions.slice(0,9)).map(x=>x.toFixed(4)).join(',');
  }
 };
}
