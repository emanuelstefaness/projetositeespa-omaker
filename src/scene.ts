import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { atmosphere, clamp, mix, segment, smooth } from './timeline';
import { BENCH, FACTORY, cameraRig, objectRoute, particleJourney } from './journey';
import { buildEnvironments } from './environments';
import { createHead } from './head';

const RED = 0xb62637, INK = 0x063a70;
type Part = {mesh:T.Mesh; wire:T.LineSegments; source:Float32Array; base:T.Vector3; side:number; joint:boolean};
export type SceneOptions = { fabricationEnd:number; reduced:boolean };

/** One persistent world. Every pose is a pure function of timeline progress. */
export function createScene(canvas:HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({ canvas, antialias:true, alpha:true, powerPreference:'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth<700 ? 1.25 : 1.75));
  renderer.setClearColor(0xf2f1ed,0);
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.05;
  renderer.localClippingEnabled=true;
  const scene = new T.Scene();
  const background=new T.Color(0xf2f1ed),lightBackground=new T.Color(0xf2f1ed),darkBackground=new T.Color(0x102533);
  scene.background=background;scene.fog=new T.Fog(background,18,66);
  const camera = new T.PerspectiveCamera(34,1,.035,120);
  const moveCamera=cameraRig(camera);
  const hemi=new T.HemisphereLight(0xffffff,0x848d9c,2.2); scene.add(hemi);
  const key=new T.DirectionalLight(0xfffaf2,3.1); key.position.set(-4,7,8);scene.add(key);
  const rim=new T.DirectionalLight(0xcad9ee,2.4);rim.position.set(6,2,-5);scene.add(rim);
  const world = new T.Group();scene.add(world);
  const sculpture=createHead();
  const head=sculpture.group,headMat=sculpture.contourMat;world.add(head);

  const productPivot=new T.Group();world.add(productPivot);
  const product=new T.Group();product.position.y=1.6;productPivot.add(product);
  const parts:Part[]=[];
  const clipPlane=new T.Plane(new T.Vector3(0,-1,0),-20);
  const red=new T.MeshStandardMaterial({color:0x991426,roughness:.54,metalness:.12,clippingPlanes:[clipPlane]});
  const white=new T.MeshStandardMaterial({color:0xe8e7e1,roughness:.48,metalness:.12,clippingPlanes:[clipPlane]});
  const metal=new T.MeshStandardMaterial({color:0x778590,roughness:.27,metalness:.8,clippingPlanes:[clipPlane]});
  const rubber=new T.MeshStandardMaterial({color:0x142735,roughness:.85,clippingPlanes:[clipPlane]});
  function add(geometry:T.BufferGeometry,mat:T.MeshStandardMaterial,x:number,y:number,z:number,side=0,joint=false) {
    const mesh=new T.Mesh(geometry,mat);mesh.position.set(x,y,z);product.add(mesh);
    // Rounded surfaces have no sharp edges. Use their exact outer bounds
    // for readable construction outlines, then extrude those same vertices.
    geometry.computeBoundingBox();
    const size=geometry.boundingBox!.getSize(new T.Vector3());
    const outline=geometry instanceof RoundedBoxGeometry ? new T.BoxGeometry(size.x,size.y,size.z) : geometry;
    const edgeGeometry=new T.EdgesGeometry(outline,25);
    if(outline!==geometry)outline.dispose();
    const source=new Float32Array(edgeGeometry.getAttribute('position').array);
    const wire=new T.LineSegments(edgeGeometry,new T.LineBasicMaterial({color:RED,transparent:true,opacity:.85}));
    wire.position.copy(mesh.position);product.add(wire);
    parts.push({mesh,wire,source,base:mesh.position.clone(),side,joint});
  }
  function box(w:number,h:number,d:number){return new RoundedBoxGeometry(w,h,d,2,.055);}
  add(new T.CylinderGeometry(1.03,1.14,.24,48),white,0,-1.45,0);
  add(new T.CylinderGeometry(.83,.89,.16,48),rubber,0,-1.26,0);
  add(new T.CylinderGeometry(.76,.76,.23,48),red,0,-1.09,0);
  add(box(.82,1.1,.8),white,0,-.48,0);
  add(box(.64,.77,.05),red,0,-.43,.43);
  add(box(1.72,.43,.92),red,0,.22,0);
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
  // Small engraved plate on the prototype.
  const labelCanvas=document.createElement('canvas');labelCanvas.width=256;labelCanvas.height=100;
  const labelCtx=labelCanvas.getContext('2d')!;labelCtx.fillStyle='#b62637';labelCtx.fillRect(0,0,256,100);labelCtx.fillStyle='white';labelCtx.font='bold 36px monospace';labelCtx.textAlign='center';labelCtx.fillText('M—01',128,47);labelCtx.font='17px monospace';labelCtx.fillText('ESPAÇO MAKER',128,77);
  const labelTexture=new T.CanvasTexture(labelCanvas);labelTexture.colorSpace=T.SRGBColorSpace;
  const label=new T.Mesh(new T.PlaneGeometry(.56,.22),new T.MeshBasicMaterial({map:labelTexture,clippingPlanes:[clipPlane]}));label.position.set(0,-.43,.462);product.add(label);

  const sheet=new T.Group();world.add(sheet);
  const paper=new T.Mesh(new T.BoxGeometry(4.5,4.9,.035),new T.MeshStandardMaterial({color:0xffffff,roughness:.96}));sheet.add(paper);
  const gridPoints:T.Vector3[]=[];
  for(let i=-10;i<=10;i++) { const v=i*.2; gridPoints.push(new T.Vector3(v,-2.2,.025),new T.Vector3(v,2.2,.025),new T.Vector3(-2.05,v,.025),new T.Vector3(2.05,v,.025)); }
  const grid=new T.LineSegments(new T.BufferGeometry().setFromPoints(gridPoints),new T.LineBasicMaterial({color:0x063a70,transparent:true,opacity:.075}));sheet.add(grid);
  const dimensionPts=[-1.35,-1.6,.04,-1.35,1.65,.04,-1.48,-1.6,.04,-1.22,-1.6,.04,-1.48,1.65,.04,-1.22,1.65,.04,-1.12,-1.9,.04,1.12,-1.9,.04,-1.12,-2.02,.04,-1.12,-1.78,.04,1.12,-2.02,.04,1.12,-1.78,.04];
  const dimsGeom=new T.BufferGeometry();dimsGeom.setAttribute('position',new T.Float32BufferAttribute(dimensionPts,3));
  const dims=new T.LineSegments(dimsGeom,new T.LineBasicMaterial({color:INK,transparent:true,opacity:.65}));sheet.add(dims);
  const noteCanvas=document.createElement('canvas');noteCanvas.width=1024;noteCanvas.height=1024;const ctx=noteCanvas.getContext('2d')!;
  ctx.fillStyle='#063a70';ctx.font='22px monospace';ctx.fillText('M—01 / GARRA ARTICULADA',64,80);ctx.font='16px monospace';ctx.fillText('ESTUDO DE PROTÓTIPO                 ESC. 1:2',64,116);ctx.fillText('112 mm',440,960);ctx.save();ctx.translate(100,570);ctx.rotate(-Math.PI/2);ctx.fillText('164 mm',0,0);ctx.restore();ctx.fillText('ESPAÇO MAKER  /  CTP',64,995);
  const noteTex=new T.CanvasTexture(noteCanvas);noteTex.colorSpace=T.SRGBColorSpace;
  const notes=new T.Mesh(new T.PlaneGeometry(4.5,4.9),new T.MeshBasicMaterial({map:noteTex,transparent:true,depthWrite:false}));notes.position.z=.04;sheet.add(notes);
  const table=new T.Mesh(new T.BoxGeometry(8,6,.16),new T.MeshStandardMaterial({color:0xd9d8d2,roughness:.92}));table.position.z=-.2;sheet.add(table);
  sheet.position.copy(BENCH);sheet.rotation.x=-Math.PI/2;
  const environments=buildEnvironments(world,sheet);

  // A real moving build plane clips all material in world space.
  const fabrication=new T.Group();world.add(fabrication);
  const railMat=new T.MeshStandardMaterial({color:0x8a9195,metalness:.7,roughness:.35});
  const rail=new T.Mesh(new T.BoxGeometry(4.4,.09,.11),railMat);fabrication.add(rail);
  const nozzle=new T.Group();fabrication.add(nozzle);
  const housing=new T.Mesh(box(.42,.32,.32),new T.MeshStandardMaterial({color:INK,roughness:.4}));housing.position.y=.24;nozzle.add(housing);
  const tip=new T.Mesh(new T.ConeGeometry(.10,.23,12),new T.MeshStandardMaterial({color:0x9b7434,metalness:.8,roughness:.3}));tip.rotation.z=Math.PI;tip.position.y=-.02;nozzle.add(tip);
  const buildLine=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(-1.22,0,.65),new T.Vector3(1.22,0,.65)]),new T.LineBasicMaterial({color:RED}));fabrication.add(buildLine);
  // Fine physical grooves visible on the fabricated base.
  const layerLines=new T.Group();product.add(layerLines);
  const layerMat=new T.LineBasicMaterial({color:0x7e1525,transparent:true,opacity:.3,clippingPlanes:[clipPlane]});
  for(let i=0;i<14;i++){
    const pts=[];for(let j=0;j<=64;j++) {const a=j/64*Math.PI*2;pts.push(new T.Vector3(.765*Math.cos(a),-1.2+i*.016,.765*Math.sin(a)));}
    layerLines.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),layerMat));
  }
  // Soft contact shadow, generated locally (no external images).
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=128;shadowCanvas.height=128;const sc=shadowCanvas.getContext('2d')!;
  const gradient=sc.createRadialGradient(64,64,4,64,64,64);gradient.addColorStop(0,'rgba(6,30,50,.25)');gradient.addColorStop(1,'rgba(6,30,50,0)');sc.fillStyle=gradient;sc.fillRect(0,0,128,128);
  const shadowMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false});
  const shadow=new T.Mesh(new T.PlaneGeometry(5,3),shadowMat);world.add(shadow);

  const particles=particleJourney(scene,parts);
  const totalEdges=parts.reduce((sum,part)=>sum+part.source.length/6,0);
  let accumulated=0;const drawingRanges=parts.map(part=>{const start=accumulated/totalEdges;accumulated+=part.source.length/6;return [start,accumulated/totalEdges];});

  let width=0,height=0,lastP=-1,disposed=false;
  function resize(){width=canvas.clientWidth;height=canvas.clientHeight;renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();lastP=-1;}
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
  function render(raw:number,options:SceneOptions) {
    const p=options.reduced?1:clamp(raw);
    if(lastP===p || disposed)return;lastP=p;
    const mobile=width<700,dark=atmosphere(p);
    background.copy(lightBackground).lerp(darkBackground,dark);
    canvas.closest<HTMLElement>('.stage')?.style.setProperty('--scene-bg',background.getStyle());
    (scene.fog as T.Fog).color.copy(background);
    moveCamera(p,mobile);
    const lift=smooth(p,.52,.65),travel=smooth(p,.67,.79);
    const build=segment(p,.79,options.fabricationEnd);
    const open=Math.sin(segment(p,.938,1)*Math.PI)*.38;
    head.position.set(2.35,.2,0);head.scale.setScalar(1.35);head.rotation.y=-.30;
    headMat.color.setHex(dark>.5?0xc89096:0x9a5360);
    environments.frameLine.opacity=.32*smooth(p,.08,.20);
    (scene.fog as T.Fog).near=mix(13.5,18,smooth(p,.08,.28));
    (scene.fog as T.Fog).far=mix(16,66,smooth(p,.08,.28));
    objectRoute.getPoint(travel,productPivot.position);
    productPivot.rotation.set(mix(-Math.PI/2,0,lift),-.18*smooth(p,.92,1),0);
    const explode=Math.sin(segment(p,.67,.79)*Math.PI)*.65;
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
      lineMaterial.color.setHex(INK);lineMaterial.color.lerp(new T.Color(0xd7e1df),dark);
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
    if(p>=options.fabricationEnd)clipPlane.constant=100;
    dims.geometry.setDrawRange(0,Math.floor(dimensionPts.length/3*segment(p,.48,.52)/2)*2);
    (notes.material as T.MeshBasicMaterial).opacity=segment(p,.47,.52);
    (grid.material as T.LineBasicMaterial).opacity=.085*segment(p,.39,.415);
    const scanHeight=p<.79?mix(4.3,.13,smooth(p,.765,.79)):p<=options.fabricationEnd?mix(.13,3.55,build):mix(3.55,4.3,smooth(p,options.fabricationEnd,.98));
    fabrication.position.copy(FACTORY);fabrication.position.y=scanHeight;
    rail.position.y=.45;nozzle.position.set(Math.sin(build*Math.PI*36)*.83,0,0);
    buildLine.visible=p>=.79&&p<options.fabricationEnd;
    shadow.position.copy(productPivot.position);shadow.position.y+=.025;shadow.rotation.x=-Math.PI/2;shadowMat.opacity=smooth(p,.52,.67)*.7;
    // Lighting follows the subject, but has no clock-driven movement.
    key.target.position.copy(productPivot.position);key.position.copy(key.target.position).add(new T.Vector3(-4,7,8));
    key.target.updateMatrixWorld();rim.position.copy(productPivot.position).add(new T.Vector3(6,3,-5));rim.target.position.copy(productPivot.position);rim.target.updateMatrixWorld();
    hemi.intensity=mix(2.2,1.4,dark);key.intensity=mix(3.1,2.4,dark);
    world.updateMatrixWorld(true);
    const particleState=particles.update(p,camera,height*renderer.getPixelRatio(),p<.79?-100:mix(-.02,3.4,build));
    renderer.render(scene,camera);
    canvas.dataset.progress=p.toFixed(4);canvas.dataset.drawcalls=String(renderer.info.render.calls);
    canvas.dataset.camera=camera.position.toArray().map(n=>n.toFixed(4)).join(',');
    canvas.dataset.particles=particleState;canvas.dataset.fov=camera.fov.toFixed(2);
    canvas.dataset.product=productPivot.position.toArray().map(n=>n.toFixed(4)).join(',');
  }
  function invalidate(){lastP=-1;}
  function dispose(){disposed=true;observer.disconnect();const geometries=new Set<T.BufferGeometry>(),materials=new Set<T.Material>(),textures=new Set<T.Texture>();scene.traverse(o=>{const obj=o as T.Mesh;if(obj.geometry)geometries.add(obj.geometry);if(obj.material)(Array.isArray(obj.material)?obj.material:[obj.material]).forEach(m=>materials.add(m));});materials.forEach(m=>{Object.values(m).forEach(v=>{if(v instanceof T.Texture)textures.add(v);});m.dispose();});geometries.forEach(g=>g.dispose());textures.forEach(t=>t.dispose());renderer.dispose();}
  return {render,invalidate,dispose};
}
