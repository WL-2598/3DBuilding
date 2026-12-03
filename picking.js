import { Raycaster, Vector2, LoopOnce } from 'three';

// Resolve primitive hits (frame or glazing) to the exported hinge node.
export function enablePicking(canvas, camera, model, mixer, clips, enabled) {
  const ray = new Raycaster(), ndc = new Vector2(), actions = new Map();
  const meshes = [];
  model.traverse(node => { if (node.isMesh) meshes.push(node); });
  for (const clip of clips) {
    const action = mixer.clipAction(clip).setLoop(LoopOnce, 1);
    action.clampWhenFinished = true;
    actions.set(clip.name, { action, open: false });
  }
  function target(event) {
    if (!enabled()) return null;
    const r = canvas.getBoundingClientRect();
    ndc.set(2*(event.clientX-r.left)/r.width-1, 1-2*(event.clientY-r.top)/r.height);
    ray.setFromCamera(ndc, camera);
    // Only the nearest visible surface counts: do not activate through walls.
    let obj = ray.intersectObjects(meshes, false)[0]?.object;
    while (obj && !obj.userData.motion) obj = obj.parent;
    return obj && actions.get(obj.userData.motion);
  }
  let press = null;
  canvas.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) { press = null; return; }
    press = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener('pointermove', e => {
    if (press && Math.hypot(e.clientX-press.x,e.clientY-press.y)>5) press=null;
    if (!e.buttons && e.pointerType==='mouse') canvas.style.cursor=target(e)?'pointer':'grab';
  });
  canvas.addEventListener('pointercancel', () => { press=null; });
  canvas.addEventListener('pointerup', e => {
    const start=press; press=null;
    if (!start || e.pointerId!==start.id || Math.hypot(e.clientX-start.x,e.clientY-start.y)>5) return;
    const hit=target(e); if (!hit) return;
    hit.open=!hit.open;
    hit.action.paused=false; hit.action.enabled=true;
    hit.action.timeScale=hit.open?1:-1; hit.action.play();
  });
}
