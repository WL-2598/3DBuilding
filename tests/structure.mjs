// Geometry regressions on the exported asset, independently of generator objects.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}});
const b=fs.readFileSync(new URL('../Moonlight.glb',import.meta.url));
const {scene,animations}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'');
scene.updateMatrixWorld(true);
const meshes=[];scene.traverse(n=>{if(n.isMesh)meshes.push(n)});
const bounds=o=>new T.Box3().setFromObject(o);
const [xs,zs]=[[-4.21,-3.03,-1.87,-1.25,0,1.31,1.77,2.78,3.92],[-.35,.72,1.80,2.72,2.72,2.72,1.8,.72,-.35]];
const ground=meshes.filter(o=>o.name.startsWith('Oak_parquet'));assert(ground.length);
for(const o of ground){const pos=o.geometry.attributes.position;for(let j=0;j<pos.count;j++){
 const x=pos.getX(j),z=pos.getZ(j);const i=xs.findIndex((v,k)=>k+1<xs.length&&v<=x&&x<=xs[k+1]);assert(i>=0 && z>=-4.011);const line=zs[i]+(zs[i+1]-zs[i])*(x-xs[i])/(xs[i+1]-xs[i]);assert(z<=line-.109,'floor beyond angled stonework');
}}
const roof=meshes.filter(n=>/slate|snow|fascia|soffit|Rafter_tails|icicles|Sheltered_gold/i.test(n.name)&&!n.name.startsWith('Snowy'));
const sashes=[];scene.traverse(o=>{if(o.userData.motion?.startsWith('Attic sash'))sashes.push(o)});assert.equal(sashes.length,2);
const win=new T.Box3();sashes.forEach(o=>win.union(bounds(o)));let clearance=Infinity;
for(const o of roof){const p=o.geometry.attributes.position;for(let j=0;j<p.count;j+=3){const vs=[j,j+1,j+2];if(Math.max(...vs.map(i=>p.getX(i)))<win.min.x||Math.min(...vs.map(i=>p.getX(i)))>win.max.x||Math.max(...vs.map(i=>p.getZ(i)))<win.min.z)continue;clearance=Math.min(clearance,...vs.map(i=>p.getY(i)-win.max.y))}}
assert(Number.isFinite(clearance)&&clearance>.25,'eave fouls four-light window');
for(const [x,z] of [[2.61,-3.56],[2.46,-3.43],[2.80,-3.67]]){const first=new T.Raycaster(new T.Vector3(x,8,z),new T.Vector3(0,-1,0)).intersectObjects(meshes.filter(o=>o.userData.flame===undefined),false)[0];assert(first && first.point.y<.75,'blocked flue')}
assert.equal(animations.length,29);console.log(`Floor contained; front-window clearance ≥ ${clearance.toFixed(2)} m; chimney sightline clear; ${animations.length} hinge clips.`);
// A quarter view foreshortens glass, but its real head/sill must be level
// and the two jambs plumb at every hinge angle, including after contact.
const leaves=[];scene.traverse(o=>{if(/^(Attic sash|Balcony casement|(?:Left|Right) upper casement|(?:Left|Right) (?:wing|side) French door)/.test(o.userData.motion||''))leaves.push(o)});
assert.equal(leaves.length,11);
for(const obj of leaves){
 const pane=obj.children.find(o=>o.material?.name==='Amber glazing');assert(pane);
 const pts=()=>{let pos=pane.geometry.attributes.position;return [0,1,2,5].map(i=>pane.localToWorld(new T.Vector3().fromBufferAttribute(pos,i)))};
 function rectangle(){const [a,b,c,d]=pts();let x=b.clone().sub(a),y=d.clone().sub(a);assert(Math.abs(x.y)<1e-6 && Math.hypot(y.x,y.z)<1e-6);assert(x.clone().add(d).distanceTo(c)<1e-6);assert(Math.abs(x.dot(y))<1e-6);return [x.length(),y.length()]}
 const closed=rectangle();const pair=obj.userData.motion.startsWith('Attic'),french=obj.userData.operable==='door';const width=french?(obj.userData.motion.includes('wing')?.734:.674):pair?.437:.544;assert(Math.abs(closed[0]-width)<.002,`${obj.name} width ${closed[0]}`);
 const [a,b,c,d]=pts(),u=b.clone().sub(a),v=d.clone().sub(a),n=u.clone().cross(v).normalize();
 for(const X of [.24,.76])for(const Y of [.23,.77]){const origin=a.clone().addScaledVector(u,X).addScaledVector(v,Y).addScaledVector(n,.32),hit=new T.Raycaster(origin,n.clone().negate(),0,.35).intersectObjects(meshes,false)[0];assert(hit?.object===pane,`${obj.name} blocked by ${hit?.object.name}`)}
 const mixer=new T.AnimationMixer(scene),act=mixer.clipAction(animations.find(c=>c.name===obj.userData.motion));act.setLoop(T.LoopOnce,1);act.clampWhenFinished=true;act.play();mixer.update(1);const opened=rectangle();assert(Math.abs(closed[0]-opened[0])<1e-6 && Math.abs(obj.quaternion.y)>.35);act.stop();mixer.update(0);scene.updateMatrixWorld(true);
}
console.log('7 upper window leaves and 4 French doors: rectangular closed/open; 44 unobstructed glazing samples.');
const french=leaves.filter(o=>o.userData.operable==='door');assert.equal(french.length,4);
for(const o of french){assert(Math.abs(bounds(o).min.y-3.044)<.001,`unseated balcony leaf: ${o.name}`)}
const entranceThreshold=meshes.find(m=>m.name==='Entrance_door_seated_threshold');assert(entranceThreshold);
const threshold=bounds(entranceThreshold),landing=bounds(meshes.find(m=>m.name==='Dressed_stone_tread_3'));
assert(Math.abs(threshold.min.y-landing.max.y)<.0001 && threshold.min.z>=landing.min.z && threshold.max.z<=landing.max.z);
for(const piece of ['fascia','crown_cap','bullnose_sill']){
 const candidates=meshes.filter(o=>o.name.endsWith(piece)&&o.name.includes('bay_'));assert.equal(candidates.length,4);
 for(const o of candidates){const p=o.geometry.attributes.position;const edgeCount=new Map();let key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(5)).join(',');for(let i=0;i<p.count;i+=3)for(let j=0;j<3;j++){const edge=[key(i+j),key(i+(j+1)%3)].sort().join('|');edgeCount.set(edge,(edgeCount.get(edge)||0)+1)}assert([...edgeCount.values()].every(n=>n===2),`non-manifold ${o.name}`)}
}
const deck=meshes.filter(o=>/Continuous_slate_bed|Split_slate|Drifted_snow/.test(o.name));
for(const x of [-1.872,-1.869,-.7,0,.71,1.769,1.772])for(const z of [-2.2,-1.652,-1.648,-.652,-.648,.15,1.1]){
 const hits=new T.Raycaster(new T.Vector3(x,8,z),new T.Vector3(0,-1,0)).intersectObjects(deck,false);assert(hits.length,`open roof join ${x},${z}`)
}
console.log('4 balcony doors at deck height, supported entry threshold, 12 closed bay mouldings and 49 roof-junction probes passed.');
