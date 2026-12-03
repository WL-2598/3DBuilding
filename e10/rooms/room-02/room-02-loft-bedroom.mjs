#!/usr/bin/env node
// E10 · Room 2 build entry (ADR-001, ADR-002).
// Generates e10/assets/e10-pink-teddy-house-room-02-loft-bedroom-v001.glb.
import { createKit } from '../../../shared/generator/index.mjs';
import { E10_B0 } from '../../spec/envelope.mjs';
import { registerRoom02Materials } from './materials.mjs';
import { buildRoom02 } from './room.mjs';

const kit = createKit({
  generator: `E10 Pink Teddy House · room-02-loft-bedroom ${E10_B0.version} · shared-generator v001`,
  textureBase: new URL('../../textures/', import.meta.url),
  seed: 20261203,
  emitColor: false,
  tangentMode: 'none',
  weldVerts: false,
  worldUV: true,
});

registerRoom02Materials(kit);
const { root } = buildRoom02(kit);
void root;
kit.save(new URL('../../assets/e10-pink-teddy-house-room-02-loft-bedroom-v001.glb', import.meta.url));
console.log('Room 2 exported:', kit.G.nodes.length, 'nodes,', kit.G.meshes.length, 'meshes,', kit.G.materials.length, 'materials');
