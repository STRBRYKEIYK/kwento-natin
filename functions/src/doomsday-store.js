export function createDoomsdayStore(db) {
  const docRef = db.doc('_chica/doomsdayInvite');

  return {
    async readBooking() {
      const snap = await docRef.get();
      return snap.exists ? snap.data() : null;
    },

    async writeBooking(record) {
      await docRef.set(record);
      return record;
    },
  };
}
