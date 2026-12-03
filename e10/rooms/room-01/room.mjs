// E10 · Room 1 · Living room, ground floor.
// Root: E10_PinkTeddyHouse -> Room_01_LivingRoom (ADR-003 hierarchy).
import { E10_B0 as B } from '../../spec/envelope.mjs';
import { buildArchitecture } from './architecture.mjs';
import { buildFireplace } from './fireplace.mjs';
import { buildInterior } from './interior.mjs';

export function buildRoom01(kit) {
  const root = kit.node('E10_PinkTeddyHouse');
  const room = kit.node('Room_01_LivingRoom', root);
  buildArchitecture(kit, room);
  buildFireplace(kit, room);
  buildInterior(kit, room);
  return { root, room };
}
