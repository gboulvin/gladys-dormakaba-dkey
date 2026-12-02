// Integration configuration, filled in by the user from the manifest
// `config_schema`. Defaults MUST mirror the manifest `default` values.

export const DEFAULT_CONFIG = {
  address: '',
  activation_code: '',
  // Seconds between two reads of the lock. Gladys polls at most once a minute:
  // slower intervals are applied by skipping polls (see createPoller).
  poll_frequency: 300,
  // Reserved key: only read when the manifest declares both transports.
  GLADYS_PREFER_LOCAL: true,
};

const MAC = /^([0-9A-F]{2}:){5}[0-9A-F]{2}$/;

/**
 * Normalize a Bluetooth address typed by the user: upper case, colon-separated.
 * Returns '' when it is not a valid MAC address.
 */
export function normalizeAddress(value) {
  const hex = String(value ?? '')
    .trim()
    .toUpperCase()
    .replace(/[^0-9A-F]/g, '');
  if (hex.length !== 12) {
    return '';
  }
  const address = hex.match(/../g).join(':');
  return MAC.test(address) ? address : '';
}

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    address: normalizeAddress(raw.address),
    activation_code: String(raw.activation_code ?? '').trim(),
    poll_frequency: Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency),
    GLADYS_PREFER_LOCAL: raw.GLADYS_PREFER_LOCAL !== false,
  };
}
