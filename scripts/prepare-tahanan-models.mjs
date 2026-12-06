import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Manual asset preparation only. Runtime/builds use the checked-in derivatives.
// Install the listed tools into an isolated prefix, then pass --tools <prefix>.
const toolsIndex = process.argv.indexOf('--tools');
assert.ok(toolsIndex >= 0 && process.argv[toolsIndex + 1], 'Pass --tools <prefix> containing @gltf-transform/core, extensions, functions, meshoptimizer, draco3dgltf and sharp');
const require = createRequire(resolve(process.argv[toolsIndex + 1], 'package.json'));
const dependency = async name => import(pathToFileURL(require.resolve(name)).href);
const [{ NodeIO }, { ALL_EXTENSIONS }, transforms, meshopt, dracoModule, sharpModule] = await Promise.all([
  dependency('@gltf-transform/core'), dependency('@gltf-transform/extensions'), dependency('@gltf-transform/functions'),
  dependency('meshoptimizer'), dependency('draco3dgltf'), dependency('sharp'),
]);
const draco = dracoModule.default || dracoModule;
const sharp = sharpModule.default || sharpModule;
await meshopt.MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco.createDecoderModule(),
  'draco3d.encoder': await draco.createEncoderModule(),
});
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = resolve(root, 'public/models/tahanan');
await mkdir(output, { recursive: true });
const inputs = [
  { id: 'capybara', source: 'src/assets/sidebyside-capybara-web.glb', target: 170000 },
  { id: 'flowers', source: 'public/models/gantsilyo.glb', target: 350000 },
  { id: 'avocadoria', source: 'public/models/avocadoria.glb', target: 300000 },
];
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const triangleCount = document => document.getRoot().listMeshes().reduce((total, mesh) => total + mesh.listPrimitives().reduce((count, primitive) => count + (primitive.getIndices()?.getCount() || primitive.getAttribute('POSITION').getCount()) / 3, 0), 0);
const manifest = { version: 1, purpose: 'Mobile derivatives for Tahanan; original model files remain unchanged.', models: [] };
for (const input of inputs) {
  const source = resolve(root, input.source);
  const original = await readFile(source);
  const document = await io.read(source);
  const before = { triangles: triangleCount(document), bounds: transforms.getBounds(document.getRoot().listScenes()[0]) };
  await document.transform(transforms.dedup(), transforms.weld());
  if (before.triangles > input.target) {
    await document.transform(transforms.simplify({ simplifier: meshopt.MeshoptSimplifier, ratio: input.target / before.triangles, error: 0.002, lockBorder: true }));
  }
  await document.transform(
    transforms.prune(),
    transforms.textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024], quality: 88 }),
    transforms.draco({ method: 'edgebreaker', encodeSpeed: 5, decodeSpeed: 5 }),
  );
  const triangles = triangleCount(document);
  assert.ok(triangles < 650000, `${input.id} exceeds phone geometry budget: ${triangles}`);
  const path = resolve(output, `${input.id}.glb`);
  await io.write(path, document);
  const bytes = await readFile(path);
  assert.ok(bytes.length < 4 * 1024 ** 2, `${input.id} exceeds 4 MB`);
  const checked = await io.read(path);
  const bounds = transforms.getBounds(checked.getRoot().listScenes()[0]);
  for (const side of ['min', 'max']) for (let axis = 0; axis < 3; axis++) {
    const extent = before.bounds.max[axis] - before.bounds.min[axis];
    assert.ok(Math.abs(bounds[side][axis] - before.bounds[side][axis]) < Math.max(extent * 0.02, 0.0001), `${input.id} bounds changed excessively`);
  }
  assert.equal(sha(await readFile(source)), sha(original), 'Original was modified');
  manifest.models.push({ id: input.id, source: input.source, sourceSha256: sha(original), sourceBytes: original.length, sourceTriangles: before.triangles, file: `${input.id}.glb`, sha256: sha(bytes), bytes: bytes.length, triangles, bounds });
  console.log(`${input.id}: ${before.triangles} -> ${triangles} triangles; ${bytes.length} bytes; original unchanged`);
}
await writeFile(resolve(output, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
