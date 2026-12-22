const SAFE_STORAGE_NAME = /^[a-z0-9_-]{1,32}\.(?:jpg|jpeg|png|webp|glb)$/i;

export function createDoomsdaySecretStore(db, bucket) {
  const revealDoc = db
    .collection('_privateKeepsakes')
    .doc('doomsday-secret')
    .collection('content')
    .doc('reveal');

  const fileFor = name => bucket.file(`_private/keepsakes/doomsday-secret/${name}`);

  return {
    async readReveal() {
      const snap = await revealDoc.get();
      if (!snap.exists) return null;
      const data = snap.data();
      if (typeof data?.json === 'string') {
        try {
          return JSON.parse(data.json);
        } catch {
          return null;
        }
      }
      return null;
    },

    async readAssetMeta(name) {
      if (!SAFE_STORAGE_NAME.test(String(name || ''))) return null;
      try {
        const [meta] = await fileFor(name).getMetadata();
        const size = Number(meta?.size);
        if (!Number.isFinite(size) || size < 0) return null;
        return { size, contentType: meta?.contentType || null };
      } catch (error) {
        if (Number(error?.code) === 404) return null;
        throw error;
      }
    },

    openAssetStream(name, range) {
      if (!SAFE_STORAGE_NAME.test(String(name || ''))) return null;
      const options = range ? { start: range.start, end: range.end } : undefined;
      return fileFor(name).createReadStream(options);
    },
  };
}
