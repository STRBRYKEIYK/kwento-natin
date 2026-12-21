export const CLOCK_PATH = '/date/api/doomsday-clock';

// Sharing deliberately has no data store or location handlers until independent
// identities, private rules and the consent-controlled map pass release checks.
export function createDoomsdayClockApi({ now = Date.now, journeyApi, journeyStore } = {}) {
  return async (req, res) => {
    res.setHeader('Cache-Control', 'private, no-store, max-age=0');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const path = (req.originalUrl || req.url || '').split('?')[0];
    if (journeyApi && path.startsWith(`${CLOCK_PATH}/journey/`)) return journeyApi(req,res);
    if (path === `${CLOCK_PATH}/time`) {
      if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ error: 'method_not_allowed' }); }
      return res.status(200).json({ now: now() });
    }
    if (path === `${CLOCK_PATH}/capabilities`) {
      if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ error: 'method_not_allowed' }); }
      try {
        const config = await journeyStore?.readConfig();
        const enabled = Boolean(config?.enabled && config?.privacyVerified);
        return res.status(200).json({ sharingEnabled: enabled, reason: enabled ? null : 'verified_participants_not_configured' });
      } catch { return res.status(503).json({sharingEnabled:false,reason:'temporarily_unavailable'}); }
    }
    // Never route a journey request to the permissive legacy calendar API.
    // A caller-provided role, token-shaped string or shared gift link authorizes nothing.
    return res.status(401).json({ error: 'private_journey_unavailable' });
  };
}
