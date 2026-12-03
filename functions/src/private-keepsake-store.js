export function createKeepsakeStore(db, bucket) {
  const root = db.collection('_privateKeepsakes').doc('angkutob');
  const sessions = root.collection('sessions');
  const attempts = root.collection('attempts');
  return {
    async readConfig() { return (await root.get()).data(); },
    async readContent() { const json = (await root.collection('content').doc('story').get()).data()?.json; return json ? JSON.parse(json) : null; },
    async putSession(id, value) { await sessions.doc(id).set(value); },
    async readSession(id) { return (await sessions.doc(id).get()).data(); },
    async deleteSession(id) { await sessions.doc(id).delete(); },
    async takeAttempt(id, now) {
      return db.runTransaction(async transaction => {
        const ref = attempts.doc(id);
        const current = (await transaction.get(ref)).data();
        const fresh = !current || now >= current.resetAt;
        const count = fresh ? 0 : current.count;
        if (count >= 12) return false;
        transaction.set(ref, { count: count + 1, resetAt: fresh ? now + 900000 : current.resetAt });
        return true;
      });
    },
    async readImage(id) {
      if (!/^image[123]$/.test(id)) return null;
      try { const [bytes] = await bucket.file(`_private/keepsakes/angkutob/${id}.png`).download(); return bytes; }
      catch (error) { if (Number(error.code) === 404) return null; throw error; }
    },
  };
}
