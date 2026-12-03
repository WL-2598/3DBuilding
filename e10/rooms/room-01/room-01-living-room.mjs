#!/usr/bin/env node
// E10 · Room 1 build entry (ADR-001, ADR-002).
// Generates e10/assets/e10-pink-teddy-house-room-01-living-room-v001.glb
import { createKit } from '../../../shared/generator/index.mjs';
import { E10_B0 } from '../../spec/envelope.mjs';
import { buildRoom01 } from './room.mjs';
import { registerRoom01Materials } from './materials.mjs';

const kit = createKit({
  generator: `E10 Pink Teddy House · room-01-living-room ${E10_B0.version} · shared-generator v001`,
  textureBase: new URL('../../textures/', import.meta.url),
  textureFiles: { atlas: 'atlas.png' },
  seed: 20261203,
  emitColor: false,
  tangentMode: 'none',
  weldVerts: false,
  worldUV: true,
});

registerRoom01Materials(kit);
const { root } = buildRoom01(kit);
void root;
kit.save(new URL('../../assets/e10-pink-teddy-house-room-01-living-room-v001.glb', import.meta.url));
console.log('Room 1 exported:', kit.G.nodes.length, 'nodes,', kit.G.meshes.length, 'meshes,', kit.G.materials.length, 'materials');
