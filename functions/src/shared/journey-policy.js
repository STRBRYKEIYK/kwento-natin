export const DEFAULT_SHARING_MINUTES = 24 * 60;

// Keep shorter existing leases/clients compatible; a new session may never exceed 24 hours.
export const SHARING_DURATIONS_MINUTES = Object.freeze([30, 60, 240, DEFAULT_SHARING_MINUTES]);
