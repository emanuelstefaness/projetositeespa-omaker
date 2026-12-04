import * as T from 'three';
import {CASES,galleryPhase} from './Gallery';
import type {Carousel} from './helix/carousel';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {BRAND,COLOR_KEYS,visualTime,flowField} from './art-direction';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { atmosphere, clamp, mix, segment, smooth } from './timeline';
import { BENCH, FACTORY, cameraRig, objectRoute, particleJourney } from './journey';
import { buildEnvironments } from './environments';
import { createHead } from './head';
import {loadAnatomy,sampleBrain} from './anatomy';

const ACCENT = 0xa1f01f, INK = 0x063a70, OPENING_FRAME = .225;
type Part = {mesh:T.Mesh; wire:T.LineSegments; source:Float32Array; base:T.Vector3; side:number; joint:boolean};
export type SceneOptions = { fabricationEnd:number; reduced:boolean };

/** One persistent world. Every pose is a pure function of timeline progress. */
export async function createScene(canvas:HTMLCanvasElement) {
  const anatomy=await loadAnatomy();
  const renderer = new T.WebGLRenderer({ canvas, antialias:true, alpha:true, powerPreference:'high-performance' });
  const baseDpr=Math.min(devicePixelRatio, innerWidth<700 ? 1.25 : 1.75);
  renderer.setPixelRatio(baseDpr);
  renderer.setClearColor(0xf2f1ed,0);
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=.93;
  renderer.localClippingEnabled=true;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene = new T.Scene();
  const background=new T.Color(BRAND.blue);
  const colorStops=COLOR_KEYS.map(k=>({...k,value:new T.Color(k.color)}));
  const studio=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer);
  const environment=pmrem.fromScene(studio,.04);scene.environment=environment.texture;scene.environmentIntensity=.45;
  studio.dispose();pmrem.dispose();
  scene.background=background;scene.fog=new T.Fog(background,18,66);
  const camera = new T.PerspectiveCamera(34,1,.035,120);
  const moveCamera=cameraRig(camera);
  const hemi=new T.HemisphereLight(0xffffff,0x848d9c,2.2); scene.add(hemi);
  const key=new T.DirectionalLight(0xfffaf2,3.1); key.position.set(-4,7,8);scene.add(key);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.1,far:30});key.shadow.bias=-.0004;key.shadow.normalBias=.02;
  const rim=new T.DirectionalLight(0xcad9ee,2.4);rim.position.set(6,2,-5);scene.add(rim);
  const world = new T.Group();scene.add(world);
  const sculpture=createHead(anatomy.headImage);
  const brainCloud=sampleBrain(anatomy.brain,innerWidth<700?15120:30240);
  const head=sculpture.group;world.add(head);
  // Live tuning of the head image placement: window.__headGroup / __headUniforms in ?debug=1.
  if(new URLSearchParams(location.search).get('debug')==='1')Object.assign(window,{__headUniforms:sculpture.material.uniforms,__headGroup:sculpture.group});

  const productPivot=new T.Group();world.add(productPivot);
  const product=new T.Group();product.position.y=1.6;productPivot.add(product);
  const parts:Part[]=[];
  const clipPlane=new T.Plane(new T.Vector3(0,-1,0),-20);
  const limeMaterial=new T.MeshStandardMaterial({color:0xa1f01f,roughness:.42,metalness:.1,clippingPlanes:[clipPlane]});
  const white=new T.MeshStandardMaterial({color:0xe8ece3,roughness:.44,metalness:.05,clippingPlanes:[clipPlane]});
  const metal=new T.MeshStandardMaterial({color:0x778590,roughness:.27,metalness:.8,clippingPlanes:[clipPlane]});
  const rubber=new T.MeshStandardMaterial({color:0x142735,roughness:.85,clippingPlanes:[clipPlane]});
  const layerTextureCanvas=document.createElement('canvas');layerTextureCanvas.width=64;layerTextureCanvas.height=256;
  const layerContext=layerTextureCanvas.getContext('2d')!;
  for(let y=0;y<256;y++){const shade=y%4===0?160:205+Math.round(Math.sin(y*7.3)*5);layerContext.fillStyle=`rgb(${shade},${shade},${shade})`;layerContext.fillRect(0,y,64,1);}
  const layerTexture=new T.CanvasTexture(layerTextureCanvas);layerTexture.wrapS=layerTexture.wrapT=T.RepeatWrapping;
  limeMaterial.bumpMap=layerTexture;limeMaterial.bumpScale=.0025;white.bumpMap=layerTexture;white.bumpScale=.002;
  function add(geometry:T.BufferGeometry,mat:T.MeshStandardMaterial,x:number,y:number,z:number,side=0,joint=false) {
    const mesh=new T.Mesh(geometry,mat);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;product.add(mesh);
    // Rounded surfaces have no sharp edges. Use their exact outer bounds
    // for readable construction outlines, then extrude those same vertices.
    geometry.computeBoundingBox();
    const size=geometry.boundingBox!.getSize(new T.Vector3());
    const outline=geometry instanceof RoundedBoxGeometry ? new T.BoxGeometry(size.x,size.y,size.z) : geometry;
    const edgeGeometry=new T.EdgesGeometry(outline,25);
    if(outline!==geometry)outline.dispose();
    const source=new Float32Array(edgeGeometry.getAttribute('position').array);
    const wire=new T.LineSegments(edgeGeometry,new T.LineBasicMaterial({color:ACCENT,transparent:true,opacity:.85}));
    wire.position.copy(mesh.position);product.add(wire);
    parts.push({mesh,wire,source,base:mesh.position.clone(),side,joint});
  }
  function box(w:number,h:number,d:number){return new RoundedBoxGeometry(w,h,d,2,.055);}
  add(new T.CylinderGeometry(1.03,1.14,.24,48),white,0,-1.45,0);
  add(new T.CylinderGeometry(.83,.89,.16,48),rubber,0,-1.26,0);
  add(new T.CylinderGeometry(.76,.76,.23,48),limeMaterial,0,-1.09,0);
  add(box(.82,1.1,.8),white,0,-.48,0);
  add(box(.64,.77,.05),limeMaterial,0,-.43,.43);
  add(box(1.72,.43,.92),limeMaterial,0,.22,0);
  add(box(1.41,.12,.75),metal,0,.49,0);
  for(const side of [-1,1]){
    add(box(.32,.95,.38),white,side*.61,.93,0,side,true);
    add(box(.65,.25,.38),white,side*.43,1.46,0,side,true);
    add(box(.17,.35,.43),rubber,side*.17,1.40,0,side,true);
    add(box(.15,.72,.20),metal,side*.36,.85,-.15,side,true);
    const hub=new T.CylinderGeometry(.18,.18,.12,24);hub.rotateX(Math.PI/2);
    add(hub,metal,side*.61,.57,.25);
    const screw=new T.CylinderGeometry(.062,.062,.14,6);screw.rotateX(Math.PI/2);
    add(screw,rubber,side*.61,.57,.32);
  }
  for(const x of [-.57,.57])for(const z of [-.5,.5])add(new T.CylinderGeometry(.055,.055,.05,6),metal,x,-1.30,z);
  for(const side of [-1,1])for(let i=0;i<4;i++)add(box(.018,.035,.28),rubber,side*.417,-.68+i*.14,0);
  const specimen=new T.Group();product.add(specimen);
  const specimenWire=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(.24,.24,.24)),new T.LineBasicMaterial({color:INK}));specimen.add(specimenWire);
  // Small engraved plate on the prototype.
  const labelCanvas=document.createElement('canvas');labelCanvas.width=256;labelCanvas.height=100;
  const labelCtx=labelCanvas.getContext('2d')!;labelCtx.fillStyle='#a1f01f';labelCtx.fillRect(0,0,256,100);labelCtx.fillStyle='#063a70';labelCtx.font='bold 36px monospace';labelCtx.textAlign='center';labelCtx.fillText('M—01',128,47);labelCtx.font='17px monospace';labelCtx.fillText('ESPAÇO MAKER',128,77);
  const labelTexture=new T.CanvasTexture(labelCanvas);labelTexture.colorSpace=T.SRGBColorSpace;
  const label=new T.Mesh(new T.PlaneGeometry(.56,.22),new T.MeshBasicMaterial({map:labelTexture,clippingPlanes:[clipPlane]}));label.position.set(0,-.43,.462);product.add(label);

  const sheet=new T.Group();world.add(sheet);
  const paper=new T.Mesh(new T.BoxGeometry(4.5,4.9,.035),new T.MeshStandardMaterial({color:0xffffff,roughness:.96}));sheet.add(paper);
  const gridPoints:T.Vector3[]=[];
  for(let i=-2;i<=2;i++) { const v=i*.9; gridPoints.push(new T.Vector3(v,-2.2,.025),new T.Vector3(v,2.2,.025),new T.Vector3(-2.05,v,.025),new T.Vector3(2.05,v,.025)); }
  const grid=new T.LineSegments(new T.BufferGeometry().setFromPoints(gridPoints),new T.LineBasicMaterial({color:0x063a70,transparent:true,opacity:.075}));sheet.add(grid);
  const dimensionPts=[-1.35,-1.6,.04,-1.35,1.65,.04,-1.48,-1.6,.04,-1.22,-1.6,.04,-1.48,1.65,.04,-1.22,1.65,.04,-1.12,-1.9,.04,1.12,-1.9,.04,-1.12,-2.02,.04,-1.12,-1.78,.04,1.12,-2.02,.04,1.12,-1.78,.04];
  const dimsGeom=new T.BufferGeometry();dimsGeom.setAttribute('position',new T.Float32BufferAttribute(dimensionPts,3));
  const dims=new T.LineSegments(dimsGeom,new T.LineBasicMaterial({color:INK,transparent:true,opacity:.65}));sheet.add(dims);
  const noteCanvas=document.createElement('canvas');noteCanvas.width=1024;noteCanvas.height=1024;const ctx=noteCanvas.getContext('2d')!;
  ctx.fillStyle='#063a70';ctx.font='22px monospace';ctx.fillText('M—01 / GARRA ARTICULADA',64,80);ctx.font='16px monospace';ctx.fillText('ESTUDO DE PROTÓTIPO                 ESC. 1:2',64,116);ctx.fillText('112 mm',440,960);ctx.save();ctx.translate(100,570);ctx.rotate(-Math.PI/2);ctx.fillText('164 mm',0,0);ctx.restore();ctx.fillText('ESPAÇO MAKER  /  CTP',64,995);
  const noteTex=new T.CanvasTexture(noteCanvas);noteTex.colorSpace=T.SRGBColorSpace;
  const notes=new T.Mesh(new T.PlaneGeometry(4.5,4.9),new T.MeshBasicMaterial({map:noteTex,transparent:true,depthWrite:false}));notes.position.z=.04;sheet.add(notes);
  const table=new T.Mesh(new RoundedBoxGeometry(7.6,5.9,.18,3,.065),new T.MeshStandardMaterial({color:0xe4e2d8,roughness:.78}));table.position.z=-.2;table.receiveShadow=true;paper.receiveShadow=true;sheet.add(table);
  sheet.position.copy(BENCH);sheet.rotation.x=-Math.PI/2;
  const environments=buildEnvironments(world,sheet);

  // A real moving build plane clips all material in world space.
  const fabrication=new T.Group();world.add(fabrication);
  const railMat=new T.MeshStandardMaterial({color:0x8a9195,metalness:.7,roughness:.35});
  const rail=new T.Mesh(new T.BoxGeometry(4.4,.09,.11),railMat);fabrication.add(rail);
  const nozzle=new T.Group();fabrication.add(nozzle);
  const housing=new T.Mesh(box(.42,.32,.32),new T.MeshStandardMaterial({color:INK,roughness:.4}));housing.position.y=.24;nozzle.add(housing);
  const tip=new T.Mesh(new T.ConeGeometry(.10,.23,12),new T.MeshStandardMaterial({color:0x9b7434,metalness:.8,roughness:.3}));tip.rotation.z=Math.PI;tip.position.y=-.02;nozzle.add(tip);
  const buildLine=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(-1.22,0,.65),new T.Vector3(1.22,0,.65)]),new T.LineBasicMaterial({color:ACCENT}));fabrication.add(buildLine);
  // Fine physical grooves visible on the fabricated base.
  const layerLines=new T.Group();product.add(layerLines);
  const layerMat=new T.LineBasicMaterial({color:0x476b18,transparent:true,opacity:.3,clippingPlanes:[clipPlane]});
  for(let i=0;i<14;i++){
    const pts=[];for(let j=0;j<=64;j++) {const a=j/64*Math.PI*2;pts.push(new T.Vector3(.765*Math.cos(a),-1.2+i*.016,.765*Math.sin(a)));}
    layerLines.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),layerMat));
  }
  // Soft contact shadow, generated locally (no external images).
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=128;shadowCanvas.height=128;const sc=shadowCanvas.getContext('2d')!;
  const gradient=sc.createRadialGradient(64,64,4,64,64,64);gradient.addColorStop(0,'rgba(6,30,50,.25)');gradient.addColorStop(1,'rgba(6,30,50,0)');sc.fillStyle=gradient;sc.fillRect(0,0,128,128);
  const shadowMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false});
  const shadow=new T.Mesh(new T.PlaneGeometry(5,3),shadowMat);world.add(shadow);

  const particles=particleJourney(scene,parts,brainCloud);
  canvas.dataset.brainCount=String(brainCloud.count);
  const totalEdges=parts.reduce((sum,part)=>sum+part.source.length/6,0);
  let accumulated=0;const drawingRanges=parts.map(part=>{const start=accumulated/totalEdges;accumulated+=part.source.length/6;return [start,accumulated/totalEdges];});

  let width=0,height=0,lastP=-1,disposed=false,lastRaw=0,lastOptions:SceneOptions={fabricationEnd:.88,reduced:false},loopRaf=0;
  function resize(){width=canvas.clientWidth;height=canvas.clientHeight;renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();carousel?.resize(width,height);lastP=-1;}
  // Helical gallery (src/helix): its own scene and camera on this renderer. Built and compiled in the background
  // shortly after the opening, so the first frame of the passage does not stall.
  let carousel:Carousel|null=null,carouselLoading=false;
  function loadCarousel(){
    if(carouselLoading||disposed)return;carouselLoading=true;
    import('./helix/carousel.js').then(m=>m.createCarousel(renderer,CASES,baseDpr)).then(async created=>{
      if(disposed){created.dispose();return;}
      created.resize(width,height);await created.compile();if(disposed){created.dispose();return;}
      carousel=created;lastP=-1;render(lastRaw,lastOptions);
      if(new URLSearchParams(location.search).get('debug')==='1')Object.assign(window,{__helix:created});
    }).catch(error=>console.warn('Hélice indisponível:',error));
  }
  const carouselTimer=setTimeout(loadCarousel,2500);
  // The final title of the narrative becomes the particles that are drawn into the axis.
  const finalTitle=(hold:boolean)=>{const el=canvas.closest('.stage')?.querySelector<HTMLElement>('.narrative h2');if(!el||!el.textContent?.includes('MAKER'))return null;return !hold||el.closest<HTMLElement>('.narrative')?.dataset.reading==='hold'?el:null;};
  const PASSAGE_FROM=new T.Color(BRAND.blue),PASSAGE_TO=new T.Color('#03121c');
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
  function render(raw:number,options:SceneOptions) {
    lastRaw=raw;lastOptions=options;
    const global=options.reduced?1:clamp(raw),p=visualTime(global),fabricationEnd=visualTime(options.fabricationEnd);
    if(lastP===raw || disposed)return;lastP=raw;
    if(raw>1){
      const g=clamp(raw-1),phase=galleryPhase(g),stage=canvas.closest<HTMLElement>('.stage');
      world.visible=false;canvas.dataset.gallery=g.toFixed(4);canvas.dataset.transition=phase.transition.toFixed(4);
      if(!carousel){
        // Not built yet (direct link or a very fast skip): hold the final colour of the narrative.
        loadCarousel();background.set(BRAND.blue);(scene.fog as T.Fog).color.copy(background);stage?.style.setProperty('--scene-bg',background.getStyle());
        renderer.render(scene,camera);canvas.dataset.helix='loading';return;
      }
      if(phase.transition<1)carousel.prepareWord(finalTitle(false),canvas.getBoundingClientRect());
      const state=carousel.render(phase.transition,phase.index);
      stage?.style.setProperty('--scene-bg',background.copy(PASSAGE_FROM).lerp(PASSAGE_TO,smooth(phase.transition,.05,.55)).getStyle());
      canvas.dataset.helix='ready';canvas.dataset.active=String(state.active);canvas.dataset.position=state.s.toFixed(3);canvas.dataset.tier=state.tier;
      canvas.dataset.drawcalls=String(renderer.info.render.calls);canvas.dataset.triangles=String(renderer.info.render.triangles);return;
    }
    carousel?.leave();
    if(raw>=.9){loadCarousel();if(carousel&&raw>=.985)carousel.prepareWord(finalTitle(true),canvas.getBoundingClientRect());}
    canvas.dataset.gallery='0';
    const mobile=width<700,dark=atmosphere(p);
    const stop=Math.max(1,colorStops.findIndex(k=>k.p>=global));
    const a=colorStops[stop-1],b=colorStops[stop];
    background.copy(a.value).lerp(b.value,smooth(global,a.p,b.p));
    // Once the particles overlap completely, their flat color is equivalent to
    // the clear pass. Avoid rendering the hidden world and hundreds of layers.
    const filled=flowField(global)===1;
    if(filled)background.set(BRAND.lime);
    world.visible=!filled&&global<.975;
    // The drawing bench sits beyond the brain: during the approach its white paper would flash at
    // the frame edge. It is only needed after the field has turned green.
    sheet.visible=global>=.128;
    canvas.closest<HTMLElement>('.stage')?.style.setProperty('--scene-bg',background.getStyle());
    (scene.fog as T.Fog).color.copy(background);
    moveCamera(p,mobile);
    // Keep the subject clear of the reading column while preserving its path.
    // Opening: the profile sits on the right third, as in the reference; it eases into the approach offset.
    const openingFrame=OPENING_FRAME*(1-smooth(global,.018,.055));
    const headFrame=.24*smooth(global,.018,.055)*(1-smooth(global,.13,.18))+openingFrame;
    const paperReading=smooth(global,.22,.30)*(1-smooth(global,.414,.44));
    const paperFrame=.21*paperReading;
    const testFrame=.20*smooth(global,.612,.632)*(1-smooth(global,.692,.72));
    const buildFrame=.23*smooth(global,.72,.75)*(1-smooth(global,.84,.90));
    if(!mobile){
      const reading=smooth(global,.613,.632)*(1-smooth(global,.688,.718));
      const subject=objectRoute.getPoint(smooth(p,.67,.79));
      camera.position.lerp(subject.clone().add(new T.Vector3(5,3.7,8.4)),reading);
      const orientation=camera.quaternion.clone();camera.lookAt(subject.add(new T.Vector3(0,1.6,0)));
      camera.quaternion.copy(orientation.slerp(camera.quaternion,reading));
      camera.setViewOffset(width,height,-width*(headFrame+paperFrame+testFrame+buildFrame),0,width,height);
      camera.fov=mix(camera.fov,mix(65,61,smooth(global,.32,.395)),paperReading);
      camera.fov=mix(camera.fov,mix(44,39,smooth(global,.65,.69)),reading);camera.fov=mix(camera.fov,52,buildFrame/.23);camera.updateProjectionMatrix();
    }
    else camera.clearViewOffset();
    const lift=smooth(p,.52,.65),travel=smooth(p,.67,.79);
    const build=segment(p,.79,fabricationEnd);
    const testOpen=.28*Math.sin(segment(global,.595,.65)*Math.PI)+.18*Math.sin(segment(global,.655,.71)*Math.PI);
    const open=Math.sin(segment(p,.938,1)*Math.PI)*.38+testOpen;
    const attempt=smooth(global,.625,.645),correction=smooth(global,.655,.685);
    specimen.position.set(0,1.4-.75*attempt+.75*correction,.03);
    specimen.rotation.z=.25*attempt*(1-correction);
    specimen.scale.setScalar(smooth(global,.585,.605)*(1-smooth(global,.705,.72)));
    canvas.dataset.experiment=global<.625?'exploring':global<.65?'testing':global<.685?'learning':'refined';
    // The head is a flat picture: it fades while the camera closes in, before passing through its plane.
    const headOpacity=1-smooth(global,.05,.092);
    sculpture.material.uniforms.uOpacity.value=headOpacity;
    head.visible=p<.28&&headOpacity>0;
    environments.update(global);
    sheet.position.y=BENCH.y-8*smooth(global,.58,.615);
    (scene.fog as T.Fog).near=mix(13.5,18,smooth(p,.08,.28));
    (scene.fog as T.Fog).far=mix(16,66,smooth(p,.08,.28));
    const clearing=smooth(global,.963,.974);(scene.fog as T.Fog).near*=1-clearing;(scene.fog as T.Fog).far=mix((scene.fog as T.Fog).far,.01,clearing);
    objectRoute.getPoint(travel,productPivot.position);
    productPivot.rotation.set(mix(-Math.PI/2,0,lift),-.18*smooth(p,.92,1),0);
    const explode=Math.sin(segment(p,.67,.79)*Math.PI)*.65*(1-smooth(global,.61,.63));
    parts.forEach((part,index)=>{
      const arr=part.wire.geometry.getAttribute('position') as T.BufferAttribute;
      const range=drawingRanges[index];
      const ink=segment(p,.40+range[0]*.12,.40+range[1]*.12);
      const depth=mix(.002,1,smooth(p,.52+range[0]*.025,.625+range[0]*.025));
      for(let i=0;i<arr.count;i++){
        const x=part.source[i*3],y=part.source[i*3+1],z=part.source[i*3+2];
        arr.setXYZ(i,x,y,z*depth);
        if(i%2===1){const stroke=clamp(ink*(arr.count/2)-Math.floor(i/2));arr.setXYZ(i,mix(arr.getX(i-1),x,stroke),mix(arr.getY(i-1),y,stroke),mix(arr.getZ(i-1),z*depth,stroke));}
      }
      arr.needsUpdate=true;part.wire.geometry.computeBoundingSphere();
      part.wire.scale.set(1,1,1);
      const lineMaterial=part.wire.material as T.LineBasicMaterial;
      lineMaterial.color.setHex(INK);lineMaterial.color.lerp(new T.Color(0xd7e1df),dark*(1-smooth(global,.61,.63)));
      lineMaterial.opacity=mix(.9,0,smooth(p,.87,.94));
      part.wire.visible=p>=.40&&p<.94;
      part.mesh.visible=p>=.79;part.mesh.scale.z=depth;
      part.mesh.position.copy(part.base);part.wire.position.copy(part.base);
      const spread=part.side*explode;
      part.mesh.position.x+=spread;part.wire.position.x+=spread;
      const verticalOffset=explode*(index<3?-.22*(3-index):part.joint?.18:.08);
      part.mesh.position.y+=verticalOffset;part.wire.position.y+=verticalOffset;
      part.wire.position.z=part.base.z*depth;
      if(part.joint){
        const angle=-part.side*open,dx=part.base.x-part.side*.61,dy=part.base.y-.52;
        const x=part.side*.61+dx*Math.cos(angle)-dy*Math.sin(angle),y=.52+dx*Math.sin(angle)+dy*Math.cos(angle);
        part.mesh.position.set(x+spread,y+verticalOffset,part.base.z);part.wire.position.copy(part.mesh.position);part.wire.position.z*=depth;
        part.mesh.rotation.z=angle;part.wire.rotation.z=angle;
      }
    });
    label.visible=p>=.79;layerLines.visible=p>=.79;
    clipPlane.constant=mix(-.02,3.4,build);
    if(p>=fabricationEnd)clipPlane.constant=100;
    dims.geometry.setDrawRange(0,Math.floor(dimensionPts.length/3*segment(p,.48,.52)/2)*2);
    (notes.material as T.MeshBasicMaterial).opacity=segment(p,.47,.52);
    (grid.material as T.LineBasicMaterial).opacity=.085*segment(p,.39,.415);
    const scanHeight=p<.79?mix(4.3,.13,smooth(p,.765,.79)):p<=fabricationEnd?mix(.13,3.55,build):mix(3.55,4.3,smooth(p,fabricationEnd,.98));
    fabrication.position.copy(FACTORY);fabrication.position.y=scanHeight-8*smooth(global,.91,.97);fabrication.position.z-=11*smooth(global,.91,.97);fabrication.scale.setScalar(mix(.001,1,smooth(global,.70,.74)));
    rail.position.y=.45;nozzle.position.set(Math.sin(build*Math.PI*36)*.83,0,0);
    buildLine.visible=p>=.79&&p<fabricationEnd;
    shadow.position.copy(productPivot.position);shadow.position.y+=.025;shadow.rotation.x=-Math.PI/2;shadowMat.opacity=smooth(p,.52,.67)*.7;
    // Lighting follows the subject, but has no clock-driven movement.
    key.target.position.copy(head.position).lerp(productPivot.position,smooth(p,.20,.40));key.position.copy(key.target.position).add(new T.Vector3(-4,7,8));
    key.target.updateMatrixWorld();rim.position.copy(productPivot.position).add(new T.Vector3(6,3,-5));rim.target.position.copy(productPivot.position);rim.target.updateMatrixWorld();
    hemi.intensity=mix(.85,.65,dark);key.intensity=mix(1.8,1.6,dark);
    world.updateMatrixWorld(true);
    const particleState=particles.update(p,camera,height*renderer.getPixelRatio(),p<.79?-100:mix(-.02,3.4,build),global);
    renderer.render(scene,camera);
    canvas.dataset.progress=global.toFixed(4);canvas.dataset.visualTime=p.toFixed(4);canvas.dataset.drawcalls=String(renderer.info.render.calls);
    canvas.dataset.camera=camera.position.toArray().map(n=>n.toFixed(4)).join(',');
    canvas.dataset.particles=particleState;canvas.dataset.fov=camera.fov.toFixed(2);
    canvas.dataset.build=build.toFixed(4);canvas.dataset.triangles=String(renderer.info.render.triangles);
    canvas.dataset.product=productPivot.position.toArray().map(n=>n.toFixed(4)).join(',');
  }
  // The brain is alive while it is on screen: redraw on the clock only then.
  function loop(now:number){
    loopRaf=requestAnimationFrame(loop);
    if(disposed||paused||document.hidden||lastOptions.reduced||(lastRaw>=.128&&lastRaw<=1))return;
    particles.setTime(now/1000);lastP=-1;render(lastRaw,lastOptions);
  }
  let paused=false;   // página de área aberta por cima: nada de redesenhar no relógio
  loopRaf=requestAnimationFrame(loop);
  function invalidate(){lastP=-1;}
  function dispose(){disposed=true;clearTimeout(carouselTimer);carousel?.dispose();carousel=null;cancelAnimationFrame(loopRaf);observer.disconnect();particles.dispose();const geometries=new Set<T.BufferGeometry>(),materials=new Set<T.Material>(),textures=new Set<T.Texture>();scene.traverse(o=>{const obj=o as T.Mesh;if(obj.geometry)geometries.add(obj.geometry);if(obj.material)(Array.isArray(obj.material)?obj.material:[obj.material]).forEach(m=>materials.add(m));});materials.forEach(m=>{Object.values(m).forEach(v=>{if(v instanceof T.Texture)textures.add(v);});m.dispose();});geometries.forEach(g=>g.dispose());textures.forEach(t=>t.dispose());environment.dispose();renderer.dispose();}
  const gallery={pick:(x:number,y:number)=>carousel?.pick(x,y)??null,hover:(i:number|null)=>carousel?.hover(i),pointer:(x:number,y:number)=>carousel?.pointer(x,y),
    rect:(i:number)=>carousel?.rect(i)??null,
    openCard:(i:number)=>carousel?.openCard(i)??null,setCard:(u:number,h:boolean)=>carousel?.setCard(u,h),closeCard:()=>carousel?.closeCard(),redraw:()=>{lastP=-1;render(lastRaw,lastOptions);},pause:(on:boolean)=>{paused=on;if(!on){lastP=-1;render(lastRaw,lastOptions);}}};
  return {render,invalidate,dispose,gallery};
}
