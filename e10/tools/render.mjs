#!/usr/bin/env node
// Headless preview renderer for E10 assets.
// Loads a GLB in three.js inside a real (software) WebGL2 context and writes
// PNG screenshots. Used for the review screenshots in the deliverables.
//
//   node e10/tools/render.mjs <glb> <out-dir> [--views=a,b,c] [--size=WxH]
//
// Requires the shared tooling described in docs/design/winter-town/
// production-pipeline.md (puppeteer-core + @sparticuz/chromium + LD_LIBRARY_PATH).
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');

const args = process.argv.slice(2);
const glbPath = args[0];
const outDir = args[1] ?? path.join(repo, 'e10/results');
const opt = Object.fromEntries(args.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const size = (opt.size ?? '1280x800').split('x').map(Number);
const views = (opt.views ?? 'overview,closeup').split(',');
const contextGlbPaths = (opt['context-glbs'] ?? '').split(',').filter(Boolean);
const contextGlbs = contextGlbPaths.map((file) => fs.readFileSync(file).toString('base64'));

if (!glbPath) {
  console.error('usage: node e10/tools/render.mjs <glb> [outDir] [--views=...] [--size=WxH]');
  process.exit(2);
}

const glb = fs.readFileSync(glbPath);
const page_html = `<!doctype html><html><head><meta charset="utf-8"><style>
  html,body{margin:0;background:#0b0a0c;overflow:hidden}
  canvas{display:block}
</style></head><body>
<script type="importmap">{"imports":{
  "three":"/vendor/three/build/three.module.js",
  "three/addons/":"/vendor/three/examples/jsm/"
}}</script>
<script type="module">
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const bin = Uint8Array.from(atob(window.__GLB__), c => c.charCodeAt(0));
const contextBins = (window.__CONTEXT_GLBS__ ?? []).map(s => Uint8Array.from(atob(s), c => c.charCodeAt(0)));
const loader = new GLTFLoader();
const renderer = new THREE.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
renderer.setPixelRatio(1);
renderer.setSize(window.innerWidth, window.innerHeight);
// No tone mapping: the review rig should show the authored albedo, not a film
// curve that turns warm cream into cold blue in the shadows.
renderer.toneMapping = THREE.NoToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0a0c);
const camera = new THREE.PerspectiveCamera(45, window.innerWidth/window.innerHeight, 0.05, 200);
window.__render = async (spec) => {
  const g = await loader.parseAsync(bin.buffer, '');
  const root = g.scene;
  scene.background = new THREE.Color(spec.background ?? 0x0b0a0c);
  // remove previous model and any render-only context from the last view
  for (const c of [...scene.children]) {
    if (c.name === 'MODEL' || c.name === 'PREVIEW_CONTEXT' || c.name.startsWith('CONTEXT_MODEL_')) scene.remove(c);
  }
  root.name = 'MODEL';
  scene.add(root);
  const modelRoots = [root];
  for (let i = 0; i < contextBins.length; i += 1) {
    const contextBuffer = contextBins[i].buffer.slice(
      contextBins[i].byteOffset,
      contextBins[i].byteOffset + contextBins[i].byteLength,
    );
    const context = await loader.parseAsync(contextBuffer, '');
    context.scene.name = 'CONTEXT_MODEL_' + i;
    scene.add(context.scene);
    modelRoots.push(context.scene);
  }
  // Optional context is render-only. Room 2 deliberately does not duplicate
  // Room 1's loft deck, but its screenshots can show this neutral contact plane.
  if (spec.previewGround || spec.previewNorthWall) {
    const context = new THREE.Group();
    context.name = 'PREVIEW_CONTEXT';
    if (spec.previewGround) {
      const groundSpec = spec.previewGround;
      const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(groundSpec.width, groundSpec.depth),
        new THREE.MeshStandardMaterial({
          color: groundSpec.color ?? '#72583f',
          roughness: groundSpec.roughness ?? 0.92,
          metalness: 0.0,
          side: THREE.DoubleSide,
        }),
      );
      ground.rotation.x = -Math.PI / 2;
      ground.position.set(groundSpec.centerX ?? 0, groundSpec.y, groundSpec.centerZ ?? 0);
      context.add(ground);
    }
    if (spec.previewNorthWall) {
      const wallSpec = spec.previewNorthWall;
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(wallSpec.points.flat(), 3));
      geometry.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4]);
      geometry.computeVertexNormals();
      const wall = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
        color: wallSpec.color ?? '#8c6849',
        roughness: wallSpec.roughness ?? 0.92,
        metalness: 0.0,
        side: THREE.DoubleSide,
      }));
      context.add(wall);
    }
    scene.add(context);
  }
  // Review renders show the joinery closed; the hinge clips stay in the GLB for
  // the interactive viewer. Doors and window leaves are reset to identity.
  if (spec.closedWindows) {
    for (const modelRoot of modelRoots) modelRoot.traverse((o) => {
      if (o.name && (o.name.startsWith('WindowLeaf_') || o.name.startsWith('FrontDoorLeaf'))) {
        o.rotation.set(0, 0, 0);
        o.quaternion.set(0, 0, 0, 1);
      }
    });
  }
  if (spec.hideNodes) {
    const hidden = new Set(spec.hideNodes);
    scene.traverse((o) => { if (hidden.has(o.name)) o.visible = false; });
  }
  // lights from spec
  for (const c of [...scene.children]) if (c.isLight) scene.remove(c);
  for (const L of spec.lights ?? []) {
    let light;
    if (L.type === 'point') light = new THREE.PointLight(L.color, L.intensity, L.distance ?? 12, 2);
    else if (L.type === 'dir') light = new THREE.DirectionalLight(L.color, L.intensity);
    else light = new THREE.HemisphereLight(L.sky ?? 0x223355, L.ground ?? 0x111111, L.intensity);
    if (L.pos) light.position.set(...L.pos);
    scene.add(light);
  }
  camera.fov = spec.fov ?? 45;
  camera.position.set(...spec.pos);
  camera.lookAt(new THREE.Vector3(...spec.target));
  camera.updateProjectionMatrix();
  scene.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
  // let textures settle
  renderer.render(scene, camera);
  await new Promise(r => requestAnimationFrame(r));
  renderer.render(scene, camera);
  return renderer.domElement.toDataURL('image/png');
};
window.__ready = true;
</script></body></html>`;

// Tiny static server: the page, three.js from node_modules, and the GLB data.
const toolsModules = path.join(here, 'node_modules');
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/') {
    res.writeHead(200, { 'content-type': 'text/html' });
    res.end(page_html.replace(
      '<script type="importmap">',
      `<script>window.__GLB__=${JSON.stringify(glb.toString('base64'))};window.__CONTEXT_GLBS__=${JSON.stringify(contextGlbs)};</script><script type="importmap">`));
    return;
  }
  const rel = url.pathname;
  const file = rel.startsWith('/vendor/')
    ? path.join(repo, 'node_modules', rel.slice('/vendor/'.length))
    : rel.startsWith('/tools/')
    ? path.join(toolsModules, rel.slice('/tools/'.length))
    : path.join(repo, rel);
  const allowed = file.startsWith(repo) || file.startsWith(toolsModules);
  if (allowed && fs.existsSync(file)) {
    const type = file.endsWith('.js') ? 'text/javascript' : 'application/octet-stream';
    res.writeHead(200, { 'content-type': type });
    fs.createReadStream(file).pipe(res);
    return;
  }
  res.writeHead(404); res.end('not found');
});

await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const browser = await puppeteer.launch({
  args: [...chromium.args, '--enable-unsafe-swiftshader'],
  executablePath: await chromium.executablePath(),
  headless: 'shell',
  defaultViewport: { width: size[0], height: size[1] },
});
const page = await browser.newPage();
page.on('console', (m) => { if (m.type() === 'error') console.error('[page]', m.text()); });
await page.setViewport({ width: size[0], height: size[1] });
await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'load' });
await page.waitForFunction('window.__ready === true', { timeout: 30000 });

const specs = JSON.parse(fs.readFileSync(path.join(here, 'views.json'), 'utf8'));
fs.mkdirSync(outDir, { recursive: true });
for (const view of views) {
  const spec = specs[view];
  if (!spec) { console.warn('unknown view', view); continue; }
  const data = await page.evaluate((s) => window.__render(s), spec);
  const file = path.join(outDir, `${path.basename(glbPath, '.glb')}-${view}.png`);
  fs.writeFileSync(file, Buffer.from(data.split(',')[1], 'base64'));
  console.log('wrote', path.relative(repo, file));
}
await browser.close();
server.close();
