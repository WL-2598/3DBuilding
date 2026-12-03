// Embeds image files as glTF textures. The base directory is a parameter so a
// project keeps its own artwork (E02 study swatches stay in E02, E10 art in e10).
import fs from 'node:fs';

export function createTextureApi({ G, store, bytes, base, extension = 'jpg', mimeType = 'image/jpeg', files = {} }) {
  if (!base) {
    return {
      texture() {
        throw new Error('This kit was created without a texture base directory.');
      },
    };
  }

  function texture(name) {
    const cached = store.textures.get(name);
    if (cached !== undefined) return cached;
    const file = files[name] ?? `${name}.${extension}`;
    const mime = file.endsWith('.png') ? 'image/png' : mimeType;
    const data = fs.readFileSync(new URL(file, base));
    const image = G.images.push({ bufferView: bytes(data), mimeType: mime }) - 1;
    const id = G.textures.push({ source: image }) - 1;
    store.textures.set(name, id);
    return id;
  }

  return { texture };
}
