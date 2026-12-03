import 'three/examples/jsm/math/MeshSurfaceSampler.js';
// Three r180 implements this method; the installed @types declaration omits it.
declare module 'three/examples/jsm/math/MeshSurfaceSampler.js' {
 interface MeshSurfaceSampler {setRandomGenerator(randomFunction:()=>number):this;}
}
