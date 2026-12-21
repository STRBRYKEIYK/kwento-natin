export const JOURNEY_COLLECTION = '_privateDoomsdayJourneys';
export const JOURNEY_ROOM = 'doomsday-2026';

export function createJourneyStore(db) {
  const root = db.collection(JOURNEY_COLLECTION).doc(JOURNEY_ROOM);
  return {
    async readConfig() { return (await root.get()).data(); },
    async transact(ids, action) {
      const unique = [...new Set(ids)];
      return db.runTransaction(async transaction => {
        const refs = unique.map(id => root.collection('dcEphemeral').doc(id));
        const snapshots = await transaction.getAll(root, ...refs);
        const records = new Map(unique.map((id, i) => [id, snapshots[i + 1].data()]));
        const writes = new Map();
        const value = await action({ config: snapshots[0].data(), get: id => records.get(id), set: (id, data) => writes.set(id, data), delete: id => writes.set(id, null) });
        for (const [id, data] of writes) {
          const ref = root.collection('dcEphemeral').doc(id);
          if (data === null) transaction.delete(ref);
          else transaction.set(ref, data);
        }
        return value;
      });
    },
  };
}
