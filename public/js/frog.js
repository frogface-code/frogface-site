// FROGFACE hero: the 3D frog head rendered live as an inverted 1-bit
// Bayer-threshold halftone (same look as the reel) that turns to look at the pointer.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const GRID = 120;          // dither grid, same as the reel (120 cells across)
const FISHEYE = 0.35;      // barrel strength for the ~70° fisheye feel
const EXPOSURE = 1.7;      // brightness before thresholding
const MAX_YAW = 0.75, MAX_PITCH = 0.35; // how far the head turns (radians)

export function mountFrog(host, modelUrl, onFail = () => {}) {
  const canvas = document.createElement('canvas');
  canvas.className = 'frog-canvas';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'FROGFACE frog head that follows your cursor');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false }); }
  catch { return false; }
  renderer.setPixelRatio(1);
  renderer.setSize(GRID, GRID, false);

  // pass 1: shaded frog into a GRID x GRID target
  const rt = new THREE.WebGLRenderTarget(GRID * 2, GRID * 2, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 100);
  camera.position.set(0, 0, 4.4);
  scene.add(new THREE.AmbientLight(0xffffff, 0.5));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(-1.2, 1.5, 2.5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 0.6);
  rim.position.set(2, -0.5, -1);
  scene.add(rim);
  const pivot = new THREE.Group();
  scene.add(pivot);

  // pass 2: fisheye + luminance + Bayer 4x4 threshold, white dots on black
  const post = new THREE.Scene();
  const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const postMat = new THREE.ShaderMaterial({
    uniforms: { tSrc: { value: rt.texture }, uGrid: { value: GRID }, uFish: { value: FISHEYE }, uExp: { value: EXPOSURE } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `
      uniform sampler2D tSrc; uniform float uGrid, uFish, uExp; varying vec2 vUv;
      float bayer4(vec2 p){
        int x = int(mod(p.x, 4.)), y = int(mod(p.y, 4.));
        int i = x + y * 4;
        int m[16] = int[16](0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5);
        return (float(m[i]) + .5) / 16.;
      }
      void main(){
        vec2 cell = floor(vUv * uGrid);
        vec2 uv = (cell + .5) / uGrid;
        vec2 c = uv * 2. - 1.;
        float r2 = dot(c, c);
        c *= 1. - uFish * .25 * r2;            // barrel (fisheye) distortion
        uv = c * .5 + .5;
        float l = dot(texture2D(tSrc, uv).rgb, vec3(.299, .587, .114)) * uExp;
        float on = step(bayer4(cell), l);
        gl_FragColor = vec4(vec3(on), 1.);
      }`,
  });
  post.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat));

  // pointer -> target angles
  let tx = 0, ty = 0, lastMove = -1e9;
  const onMove = (x, y) => {
    const r = canvas.getBoundingClientRect();
    const nx = ((x - (r.left + r.width / 2)) / (innerWidth / 2));
    const ny = ((y - (r.top + r.height / 2)) / (innerHeight / 2));
    tx = Math.max(-1, Math.min(1, nx)); ty = Math.max(-1, Math.min(1, ny));
    lastMove = performance.now();
  };
  addEventListener('pointermove', e => onMove(e.clientX, e.clientY), { passive: true });
  addEventListener('touchmove', e => { const t = e.touches[0]; if (t) onMove(t.clientX, t.clientY); }, { passive: true });

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let yaw = 0, pitch = 0, visible = true, ready = false;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(host);

  const onModel = gltf => {
    const model = gltf.scene;
    model.traverse(o => {
      if (o.isMesh) o.material = new THREE.MeshLambertMaterial({ vertexColors: !!o.geometry.attributes.color });
    });
    // center + normalise size (model is ~3cm, Y-up, facing +Z)
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
    model.position.sub(mid);
    const s = 2 / Math.max(size.x, size.y, size.z);
    pivot.scale.setScalar(s);
    pivot.add(model);
    ready = true;
    host.classList.add('live');
  };
  // model ships as a base64 GLB inside a JS module (works on any static host)
  import(new URL(modelUrl, document.baseURI).href).then(({ default: b64 }) => {
    const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(bin.buffer, '', onModel, e => { console.error(e); onFail(); });
  }).catch(e => { console.error(e); onFail(); });

  const clock = new THREE.Clock();
  (function loop() {
    requestAnimationFrame(loop);
    if (!ready || !visible) return;
    const t = clock.getElapsedTime();
    const idle = performance.now() - lastMove > 2500;
    // when the pointer rests, drift softly so the head never fully stops
    const wx = idle && !reduce ? Math.sin(t * .6) * .45 : tx;
    const wy = idle && !reduce ? Math.sin(t * .43 + 1) * .3 : ty;
    yaw += (wx * MAX_YAW - yaw) * .08;
    pitch += (wy * MAX_PITCH - pitch) * .08;
    pivot.rotation.set(pitch, yaw, reduce ? 0 : Math.sin(t * .8) * .04);
    renderer.setRenderTarget(rt);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(post, postCam);
  })();

  host.appendChild(canvas);
  return true;
}
