export function createCarePackageStore(db, bucket) {
  const root = db.collection('_privateKeepsakes').doc('care-package');
  const contentDoc = root.collection('content').doc('mystery');
  const attempts = root.collection('attempts');

  return {
    async readState() {
      const snap = await root.get();
      return snap.exists ? snap.data() : null;
    },

    async writeState(patch) {
      await root.set(patch, { merge: true });
      const snap = await root.get();
      return snap.exists ? snap.data() : null;
    },

    async readRevealContent() {
      const snap = await contentDoc.get();
      if (!snap.exists) return null;
      const data = snap.data();
      if (typeof data?.json === 'string') {
        try {
          return JSON.parse(data.json);
        } catch {
          return null;
        }
      }
      return data?.payload && typeof data.payload === 'object' ? data.payload : null;
    },

    async writeRevealContent(payload) {
      await contentDoc.set({ json: JSON.stringify(payload) });
    },

    async readRevealImage(name) {
      if (!/^[a-z0-9_-]{1,40}\.(?:jpg|jpeg|png|webp)$/i.test(String(name || ''))) {
        return null;
      }
      try {
        const [bytes] = await bucket.file(`_private/keepsakes/care-package/${name}`).download();
        return bytes;
      } catch (error) {
        if (Number(error?.code) === 404) return null;
        throw error;
      }
    },

    async takeAttempt(id, now) {
      return db.runTransaction(async (transaction) => {
        const ref = attempts.doc(id);
        const current = (await transaction.get(ref)).data();
        const fresh = !current || now >= current.resetAt;
        const count = fresh ? 0 : current.count;
        if (count >= 12) return false;
        transaction.set(ref, {
          count: count + 1,
          resetAt: fresh ? now + 900000 : current.resetAt,
        });
        return true;
      });
    },
  };
}
