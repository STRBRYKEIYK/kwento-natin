import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { onRequest } from 'firebase-functions/v2/https';
import { defineJsonSecret } from 'firebase-functions/params';
import notifyDate, { channels } from './shared/notifications.js';
import notifyVoucher from './shared/voucher-notifications.cjs';
import { createApi } from './api.js';
import { createStore } from './store.js';
import { createKeepsakeApi, KEEPSAKE_PATH } from './auth/keepsake.js';
import { createKeepsakeStore } from './private-keepsake-store.js';
import { createCarePackageApi, CARE_PACKAGE_PATH } from './care-package.js';
import { createCarePackageStore } from './care-package-store.js';
import { createDoomsdayApi, DOOMSDAY_PATH } from './doomsday.js';
import { createDoomsdayStore } from './doomsday-store.js';
import { createDoomsdayClockApi, CLOCK_PATH } from './doomsday-clock.js';
import { createDoomsdaySecretApi, SECRET_PATH } from './doomsday-secret.js';
import { createDoomsdaySecretStore } from './doomsday-secret-store.js';
import { createJourneyApi } from './journey.js';
import { createJourneyStore } from './journey-store.js';

initializeApp({ storageBucket: 'chica-keicodes-dev.firebasestorage.app' });
const db = getFirestore();
const bucket = getStorage().bucket();
const store = createStore(db, bucket);
const notificationConfig = defineJsonSecret('CHICA_NOTIFICATIONS');
const keepsakeApi = createKeepsakeApi({ store: createKeepsakeStore(db, bucket), reportError: error => console.error('Private keepsake unavailable:', error.name) });
const carePackageApi = createCarePackageApi({ store: createCarePackageStore(db, bucket), reportError: error => console.error('Care package mystery API unavailable:', error.name) });
const doomsdayStore = createDoomsdayStore(db);
const journeyStore = createJourneyStore(db);
const doomsdayClockApi = createDoomsdayClockApi({journeyStore,journeyApi:createJourneyApi({store:journeyStore})});
const doomsdaySecretApi = createDoomsdaySecretApi({
  store: createDoomsdaySecretStore(db, bucket),
  reportError: error => console.error('Doomsday secret API unavailable:', error.name),
});
let api;
let doomsdayApi;

export const chicaApi = onRequest({ region: 'asia-southeast1', memory: '256MiB', minInstances: 0, maxInstances: 1, concurrency: 20, timeoutSeconds: 60, secrets: [notificationConfig], invoker: 'public' }, (req, res) => {
  const path = (req.originalUrl || req.url || '').split('?')[0];
  if (path === SECRET_PATH || path.startsWith(`${SECRET_PATH}/`)) return doomsdaySecretApi(req, res);
  if (path === CLOCK_PATH || path.startsWith(`${CLOCK_PATH}/`)) return doomsdayClockApi(req, res);
  if (path === KEEPSAKE_PATH || path.startsWith(`${KEEPSAKE_PATH}/`)) return keepsakeApi(req, res);
  if (path === CARE_PACKAGE_PATH || path.startsWith(`${CARE_PACKAGE_PATH}/`)) return carePackageApi(req, res);
  if (path === DOOMSDAY_PATH || path.startsWith(`${DOOMSDAY_PATH}/`)) {
    if (!doomsdayApi) {
      const config = notificationConfig.value();
      doomsdayApi = createDoomsdayApi({
        doomsdayStore,
        dateStore: store,
        notifyDate: message => notifyDate(message, config.scheduler || {}),
      });
    }
    return doomsdayApi(req, res);
  }
  if (!api) {
    const config = notificationConfig.value();
    api = createApi({ store, notifyDate: message => notifyDate(message, config.scheduler || {}), notifyVoucher: (text, subject) => notifyVoucher(text, subject, config.vouchers || {}), channels: () => channels(config.scheduler || {}) });
  }
  return api(req, res);
});
