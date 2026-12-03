import {Vector3} from 'three';

// Use the actual, closed glazing normal, not the building's global front.
// Capture the positions once so inspecting an open sash still faces its jamb.
export function upperElevations(model) {
  model.updateMatrixWorld(true);
  const groups = new Map();
  model.traverse(node => {
    const title = node.userData.motion || '';
    let key;
    if (title.startsWith('Attic sash')) key='gable';
    else if (/^Balcony casement [12]$/.test(title)) key='leftWing';
    else if (/^Balcony casement [34]$/.test(title)) key='rightWing';
    else if (title.startsWith('Left upper casement')) key='leftSide';
    else if (title.startsWith('Right upper casement')) key='rightSide';
    else if (title.endsWith('French door')) key=(title.startsWith('Left')?'left':'right')+(title.includes('wing')?'Wing':'Side');
    else return;
    const pane=node.children.find(o=>o.material?.name==='Amber glazing');
    if (!pane) return;
    const pos=pane.geometry.attributes.position;
    const [a,b,c]=[0,1,2].map(i=>pane.localToWorld(new Vector3().fromBufferAttribute(pos,i)));
    const entry=groups.get(key) ?? {center:new Vector3(),normal:new Vector3(),count:0};
    entry.center.add(a.clone().lerp(c,.5));
    entry.normal.add(b.clone().sub(a).cross(c.clone().sub(b)).normalize());
    entry.count++;groups.set(key,entry);
  });
  for(const view of groups.values()){view.center.divideScalar(view.count);view.normal.normalize()}
  return groups;
}
