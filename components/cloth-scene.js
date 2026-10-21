// پارچه‌ی متحرک با شیدر سفارشی (بدون تکسچر). فقط با import() پویا لود می‌شود.
// بدون وابستگی به اسکرول: با زمان و لمس/ماوس زنده است.
import { WebGLRenderer, Scene, PerspectiveCamera, PlaneGeometry, ShaderMaterial, Mesh, Vector2, Vector3 } from "three";

const rgb = (hex) => new Vector3(((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255);

const vertex = /* glsl */ `
uniform float uTime; uniform vec2 uMouse; uniform float uAmp; uniform float uPull;
varying vec3 vPos; varying vec3 vNormal; varying vec2 vUv;
float H(vec2 p){
  float w1 = sin(p.x*0.55 + uTime*0.7 + sin(p.y*0.8 + uTime*0.4)*1.2);
  float w2 = sin(p.y*0.9 - uTime*0.55 + p.x*0.3)*0.5;
  float w3 = sin((p.x+p.y)*1.5 + uTime*1.1)*0.12;
  float d = distance(p, uMouse*vec2(9.0, 5.0));
  return (w1 + w2 + w3)*uAmp + exp(-d*d*0.05)*uAmp*(0.72 + uPull*1.1);
}
void main(){
  vUv = uv; vec3 p = position;
  float e = 0.06;
  float h = H(p.xy);
  vec3 nl = normalize(vec3(-(H(p.xy+vec2(e,0.0))-H(p.xy-vec2(e,0.0)))/(2.0*e), -(H(p.xy+vec2(0.0,e))-H(p.xy-vec2(0.0,e)))/(2.0*e), 1.0));
  vNormal = normalize(normalMatrix*nl);
  p.z += h;
  vec4 mv = modelViewMatrix*vec4(p,1.0);
  vPos = mv.xyz;
  gl_Position = projectionMatrix*mv;
}`;

const fragment = /* glsl */ `
precision highp float;
uniform vec3 uC1; uniform vec3 uC2; uniform float uStage;
varying vec3 vPos; varying vec3 vNormal; varying vec2 vUv;
void main(){
  vec3 n = normalize(vNormal);
  vec3 v = normalize(-vPos);
  vec3 l = normalize(vec3(0.45, 0.7, 0.8));
  float diff = max(dot(n,l), 0.0);
  float fres = pow(1.0 - max(dot(n,v), 0.0), 3.0);
  vec3 base = mix(uC1, uC2, smoothstep(0.0, 1.0, uStage));
  vec2 g = vUv*vec2(260.0, 150.0);
  float fade = 1.0 - smoothstep(0.45, 1.0, max(fwidth(g.x), fwidth(g.y)));
  float cell = mod(floor(g.x) + floor(g.y), 2.0);
  float weave = mix(0.5+0.5*sin(g.x*6.2831), 0.5+0.5*sin(g.y*6.2831), cell);
  float tex = 1.0 - 0.09*fade*(1.0-weave);
  vec3 col = base*(0.2 + 1.1*diff)*tex + fres*base*1.3 + pow(max(dot(reflect(-l,n), v), 0.0), 28.0)*0.16;
  float vig = smoothstep(1.35, 0.25, length(vUv-0.5)*1.5);
  gl_FragColor = vec4(col*vig, 1.0);
}`;

export function createClothScene(container, { staticFrame = false, onSlow, colors } = {}) {
  const small = window.innerWidth < 800;
  const renderer = new WebGLRenderer({ antialias: !small, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.25 : 1.5));
  renderer.setClearColor(0x0e0e0e, 1);
  renderer.domElement.setAttribute("aria-hidden", "true");
  container.appendChild(renderer.domElement);
  // fwidth در WebGL2 همیشه هست؛ در WebGL1 نیاز به extension دارد، پس ClothHero فقط WebGL2 را می‌پذیرد.

  const scene = new Scene();
  const camera = new PerspectiveCamera(42, 1, 0.1, 80);
  camera.position.set(0, 0, 9);

  const uniforms = {
    uTime: { value: 0 }, uAmp: { value: 1 }, uStage: { value: 0.25 }, uPull: { value: 0 }, uMouse: { value: new Vector2(0, 0) },
    uC1: { value: rgb(colors?.c1 ?? 0xd01a2c) }, uC2: { value: rgb(colors?.c2 ?? 0x4a4a4e) },
  };
  const seg = small ? [64, 40] : [128, 76];
  const mesh = new Mesh(
    new PlaneGeometry(26, 15, seg[0], seg[1]),
    new ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms })
  );
  mesh.rotation.set(-0.62, 0, -0.12);
  mesh.position.set(0, -0.6, -2);
  scene.add(mesh);

  const resize = () => {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = "100%"; renderer.domElement.style.height = "100%";
    camera.aspect = w / h; camera.updateProjectionMatrix();
    if (staticFrame) renderer.render(scene, camera);
  };
  const ro = new ResizeObserver(resize); resize();
  ro.observe(container);

  let raf = 0, running = false, mx = 0, my = 0, tmx = 0, tmy = 0, pull = 0, tpull = 0, t0 = 0;
  // محافظ نرخ فریم: ۲۰ فریم اول (کامپایل شیدر) نادیده گرفته می‌شود؛ اگر بیش از ۶۰٪ از ۱۰۰ فریم بعدی
  // بالای ۴۰ میلی‌ثانیه (کمتر از ۲۵ فریم در ثانیه) باشد، انیمیشن می‌ایستد و آخرین فریم می‌ماند.
  const WARMUP_FRAMES = 20, SAMPLE_FRAMES = 100, SLOW_FRAME_MS = 40, SLOW_SHARE = 0.6;
  let frames = 0, slowFrames = 0, lastT = 0, degraded = false;
  const setPointer = (e) => {
    const r = container.getBoundingClientRect();
    tmx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
    tmy = -((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
  };
  const onMove = (e) => setPointer(e);
  const onDown = (e) => { setPointer(e); tpull = 1; };
  const onUp = () => { tpull = 0; };
  if (!staticFrame) {
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
  }

  const frame = (t) => {
    raf = requestAnimationFrame(frame);
    if (!t0) t0 = t;
    if (lastT && frames < WARMUP_FRAMES + SAMPLE_FRAMES) {
      frames++;
      if (frames > WARMUP_FRAMES && t - lastT > SLOW_FRAME_MS) slowFrames++;
    }
    lastT = t;
    const s = (t - t0) * 0.001;
    mx += (tmx - mx) * 0.07; my += (tmy - my) * 0.07; pull += (tpull - pull) * 0.08;
    uniforms.uTime.value = s;
    uniforms.uStage.value = 0.3 + 0.3 * Math.sin(s * 0.12);
    uniforms.uAmp.value = 0.95 + pull * 0.25;
    uniforms.uPull.value = pull;
    uniforms.uMouse.value.set(mx, my);
    mesh.rotation.x = -0.62 + my * 0.04;
    renderer.render(scene, camera);
    if (frames === WARMUP_FRAMES + SAMPLE_FRAMES && slowFrames > SAMPLE_FRAMES * SLOW_SHARE) {
      degraded = true;
      stop();
      onSlow?.();
    }
  };
  const start = () => { if (!running && !staticFrame && !degraded) { running = true; lastT = 0; raf = requestAnimationFrame(frame); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()));
  io.observe(container);
  const onVis = () => (document.hidden ? stop() : start());
  document.addEventListener("visibilitychange", onVis);
  if (staticFrame) renderer.render(scene, camera);

  return () => {
    stop(); io.disconnect(); ro.disconnect();
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
    document.removeEventListener("visibilitychange", onVis);
    mesh.geometry.dispose(); mesh.material.dispose();
    renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
  };
}
