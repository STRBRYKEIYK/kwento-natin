import { createHash, randomBytes } from 'node:crypto';
import { SHARING_DURATIONS_MINUTES } from './shared/journey-policy.js';
import { verifyJourneyPin } from './journey-pin.js';

export const JOURNEY_PATH = '/date/api/doomsday-clock/journey';
export const JOURNEY_END = Date.parse('2026-12-23T23:59:59+08:00');
const SESSION_MS = 3 * 86400000;
export const FRESH_MS = 120000, LAST_KNOWN_MS = 1800000;
const ORIGINS = new Set(['https://chica.keicodes.dev','https://chica-keicodes-dev.web.app','https://chica-keicodes-dev.firebaseapp.com']);
export const journeyDigest = value => createHash('sha256').update(value).digest('hex');
const secret = () => randomBytes(32).toString('base64url');
const isToken = value => typeof value === 'string' && /^[a-zA-Z0-9_-]{43}$/.test(value);
const cookie = (token, seconds) => `__session=${token}; Path=${JOURNEY_PATH}; Max-Age=${seconds};${seconds === 0 ? ' Expires=Thu, 01 Jan 1970 00:00:00 GMT;' : ''} HttpOnly; Secure; SameSite=Strict`;
const readCookie = req => String(req.headers?.cookie || '').split(';').map(v=>v.trim()).find(v=>v.startsWith('__session='))?.slice(10);
const active = (share, now) => share && share.expiresAt > now && share.leaseId;
const fail = (status, code) => { const error = new Error(code); error.status = status; throw error; };
const expiring = (data, expiresAt) => ({ ...data, expiresAt, expireAt: new Date(expiresAt) });

// Consent lease (share-${role}) and ephemeral location fix (fix-${role}) live in
// separate documents so a 30-minute fix TTL sweep can never delete an active lease.
export function projectShare(role, share, fix, now) {
  if (!active(share, now)) return { role, status: 'not-sharing' };
  const base = { role, status: 'waiting', expiresAt: share.expiresAt, checkIn: share.checkIn || null };
  if (!fix || fix.leaseId !== share.leaseId) {
    return share.hasFix ? { ...base, status: 'no-recent-update' } : base;
  }
  const age = Math.max(now - fix.capturedAt, now - fix.receivedAt);
  if (age >= LAST_KNOWN_MS) return { ...base, status: 'no-recent-update' };
  if (age >= FRESH_MS) {
    return {
      ...base,
      status: 'last-known',
      fix: {
        lat: Math.round(fix.lat * 100) / 100,
        lng: Math.round(fix.lng * 100) / 100,
        accuracyMeters: Math.max(1000, fix.accuracyMeters),
        capturedAt: fix.capturedAt,
        receivedAt: fix.receivedAt,
      },
    };
  }
  return {
    ...base,
    status: fix.accuracyMeters <= 1000 ? 'live' : 'approximate',
    fix: {
      lat: fix.lat,
      lng: fix.lng,
      accuracyMeters: fix.accuracyMeters,
      capturedAt: fix.capturedAt,
      receivedAt: fix.receivedAt,
    },
  };
}

export function createJourneyApi({ store, now = Date.now, allowedOrigins = ORIGINS, reportError = () => {} }) {
  return async (req, res) => {
    res.setHeader('Cache-Control','private, no-store, max-age=0');
    res.setHeader('Vary','Cookie, Origin');
    res.setHeader('X-Robots-Tag','noindex, nofollow, noarchive');
    res.setHeader('Cross-Origin-Resource-Policy','same-origin');
    res.setHeader('X-Content-Type-Options','nosniff');
    const path = (req.originalUrl || req.url || '').split('?')[0].slice(JOURNEY_PATH.length);
    const read = path === '/state';
    if (!['/session','/state','/share/start','/share/update','/share/stop','/check-in','/logout'].includes(path)) return res.status(404).json({error:'not_found'});
    if (req.method !== (read ? 'GET' : 'POST')) return res.status(405).json({error:'method_not_allowed'});
    const fetchSite = req.headers?.['sec-fetch-site'];
    if (!read && (!allowedOrigins.has(req.headers?.origin) || (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none'))) return res.status(403).json({error:'origin'});
    if (!read && !String(req.headers?.['content-type']||'').toLowerCase().startsWith('application/json')) return res.status(415).json({error:'json_required'});
    if (!read && (!req.body || typeof req.body !== 'object' || Array.isArray(req.body) || Buffer.byteLength(JSON.stringify(req.body)) > 2048)) return res.status(400).json({error:'invalid_body'});
    const token = readCookie(req);
    if (path !== '/session' && !isToken(token)) return res.status(401).json({error:'sign_in_required'});
    const code = req.body?.code;
    const fixedPin = typeof code === 'string' && /^\d{4}$/.test(code);
    if (path === '/session' && ((!fixedPin && !isToken(code)) || req.body?.acceptPrivateView !== true)) return res.status(401).json({error:'invalid_invitation'});
    const sessionId = isToken(token) ? `session-${journeyDigest(token)}` : 'session-none';
    const inviteId = path === '/session' && !fixedPin ? `invite-${journeyDigest(code)}` : 'invite-none';
    const attemptId = `attempt-${journeyDigest(String(req.ip || req.socket?.remoteAddress || 'unknown'))}`;
    const newToken = path === '/session' ? secret() : null;
    const newSessionId = newToken ? `session-${journeyDigest(newToken)}` : 'session-none';
    try {
      const result = await store.transact([sessionId,inviteId,attemptId,newSessionId,'member-chico','member-chica','share-chico','share-chica','fix-chico','fix-chica','pin-chico','pin-chica','pin-attempts'], async tx => {
        const time = now(), config = tx.config;
        if (!config?.enabled || !config?.privacyVerified || !config.version) fail(503,'setup_required');
        if (time >= JOURNEY_END) fail(410,'event_ended');
        const cleanShares = {};
        const cleanFixes = {};
        for (const role of ['chico','chica']) {
          const shareId = `share-${role}`, fixId = `fix-${role}`;
          const share = tx.get(shareId), fix = tx.get(fixId);
          if (share && !active(share,time)) {
            tx.delete(shareId); tx.delete(fixId);
            cleanShares[role] = null; cleanFixes[role] = null;
          } else if (!share) {
            if (fix) tx.delete(fixId);
            cleanShares[role] = null; cleanFixes[role] = null;
          } else if (fix && (fix.leaseId !== share.leaseId || time - Math.min(fix.capturedAt,fix.receivedAt) >= LAST_KNOWN_MS)) {
            // Deleting an expired fix never touches the consent lease's expireAt.
            tx.delete(fixId);
            cleanShares[role] = share; cleanFixes[role] = null;
          } else {
            cleanShares[role] = share; cleanFixes[role] = fix || null;
          }
        }
        if (path === '/session') {
          const attempts = tx.get(attemptId);
          const count = attempts?.expiresAt > time ? attempts.count : 0;
          if (count >= 12) return {status:429,error:'try_later'};
          tx.set(attemptId, expiring({count:count+1},time+900000));
          let role;
          if (fixedPin) {
            const failures = tx.get('pin-attempts');
            // An event-wide failure budget also limits guesses from rotating IPs.
            const failedCount = failures?.version === config.version ? failures.count : 0;
            if (failedCount >= 10) return {status:429,error:'pin_locked'};
            const records = { chico: tx.get('pin-chico'), chica: tx.get('pin-chica') };
            if (!records.chico || !records.chica) return {status:503,error:'setup_required'};
            role = await verifyJourneyPin(code, records, config.version, time);
            if (!role) {
              tx.set('pin-attempts', expiring({count:failedCount+1,version:config.version},JOURNEY_END));
              return {status:401,error:'invalid_invitation'};
            }
          } else {
            const invite = tx.get(inviteId);
            if (!invite || invite.usedAt || invite.version !== config.version || invite.expiresAt <= time || !['chico','chica'].includes(invite.role)) return {status:401,error:'invalid_invitation'};
            role = invite.role;
            tx.set(inviteId,{...invite,usedAt:time});
          }
          const expiresAt = Math.min(time+SESSION_MS,JOURNEY_END);
          const session = expiring({role,version:config.version,csrf:secret()},expiresAt);
          tx.set(newSessionId,session);
          tx.set(`member-${role}`,expiring({sessionId:newSessionId},expiresAt));
          tx.delete(`share-${role}`);
          tx.delete(`fix-${role}`);
          return {status:200,sessionCreated:true,expiresAt};
        }
        const session = tx.get(sessionId);
        if (!session || session.expiresAt <= time || session.version !== config.version || !['chico','chica'].includes(session.role) || tx.get(`member-${session.role}`)?.sessionId !== sessionId) fail(401,'session_expired');
        const role = session.role, shareId = `share-${role}`, fixId = `fix-${role}`;
        if (!read && req.body.csrf !== session.csrf) fail(403,'csrf');
        let ownShare = cleanShares[role];
        let ownFix = cleanFixes[role];
        if (path === '/logout') {
          tx.delete(sessionId); tx.delete(`member-${role}`); tx.delete(shareId); tx.delete(fixId);
          return {status:200,loggedOut:true};
        }
        if (path === '/share/stop') {
          tx.delete(shareId); tx.delete(fixId);
          ownShare = null; ownFix = null;
        }
        if (path === '/share/start') {
          if (req.body.consentVersion !== 1) fail(400,'consent_required');
          const duration = req.body.durationMinutes;
          if (!SHARING_DURATIONS_MINUTES.includes(duration)) fail(400,'invalid_duration');
          const expiresAt = Math.min(time+duration*60000,session.expiresAt,JOURNEY_END);
          ownShare = expiring({leaseId:secret(),startedAt:time,consentVersion:1,hasFix:false,checkIn:null},expiresAt);
          ownFix = null;
          tx.set(shareId,ownShare);
          tx.delete(fixId);
        }
        if (path === '/share/update') {
          if (!active(ownShare,time) || req.body.leaseId !== ownShare.leaseId) fail(409,'lease_expired');
          const {lat,lng,accuracyMeters,capturedAt} = req.body;
          if (![lat,lng,accuracyMeters,capturedAt].every(Number.isFinite) || Math.abs(lat)>90 || Math.abs(lng)>180 || accuracyMeters<0 || accuracyMeters>100000 || capturedAt>time+10000 || capturedAt<time-60000) fail(400,'invalid_fix');
          if (ownFix && (capturedAt<=ownFix.capturedAt || time-ownFix.receivedAt<15000)) fail(429,'update_too_soon');
          ownFix = {
            leaseId: ownShare.leaseId,
            lat,
            lng,
            accuracyMeters,
            capturedAt,
            receivedAt: time,
            expireAt: new Date(Math.min(ownShare.expiresAt, time + LAST_KNOWN_MS)),
          };
          tx.set(fixId, ownFix);
          if (!ownShare.hasFix) {
            ownShare = { ...ownShare, hasFix: true };
            tx.set(shareId, ownShare);
          }
        }
        if (path === '/check-in') {
          if (!active(ownShare,time)) fail(409,'lease_expired');
          if (![null,'paalis-na','on-my-way','nandito-na'].includes(req.body.status)) fail(400,'invalid_check_in');
          ownShare = {...ownShare,checkIn:req.body.status}; tx.set(shareId,ownShare);
        }
        cleanShares[role] = ownShare;
        cleanFixes[role] = ownFix;
        return {
          status:200,
          body:{
            now:time,
            role,
            csrf:session.csrf,
            sessionExpiresAt:session.expiresAt,
            own:active(ownShare,time)?{leaseId:ownShare.leaseId,expiresAt:ownShare.expiresAt}:null,
            shares:['chico','chica'].map(member=>projectShare(member,cleanShares[member],cleanFixes[member],time)),
          },
        };
      });
      if (result.sessionCreated) res.setHeader('Set-Cookie',cookie(newToken,Math.max(0,Math.floor((result.expiresAt-now())/1000))));
      if (result.loggedOut) res.setHeader('Set-Cookie',cookie('',0));
      return res.status(result.status).json(result.body || (result.error?{error:result.error}:{ok:true}));
    } catch(error) {
      if (!error.status) reportError();
      return res.status(error.status || 503).json({error:error.status?error.message:'temporarily_unavailable'});
    }
  };
}
