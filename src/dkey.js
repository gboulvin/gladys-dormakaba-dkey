// -----------------------------------------------------------------------------
// Dormakaba dKey driver.
//
// A dKey lock talks Bluetooth Low Energy only (local access, no cloud). The
// driver is split in two:
//   - this module: a stable API (readStatus, unlock) used by the rest of the
//     code, with error handling;
//   - a TRANSPORT, injected with setTransport(): the object that really talks
//     to the lock. It exposes
//       readStatus({ address, activation_code }) -> { locked: boolean, battery?: number }
//       unlock({ address, activation_code })     -> void
//
// The default transport is NOT a Bluetooth implementation: the SDK is the only
// runtime dependency of the project and Node has no built-in BLE, so no real
// radio exchange is shipped yet. It fails with a clear message instead of
// pretending. Tests inject a fake transport.
// -----------------------------------------------------------------------------

export class DKeyError extends Error {
  constructor(message) {
    super(message);
    this.name = 'DKeyError';
  }
}

const unavailableTransport = {
  async readStatus() {
    throw new DKeyError('No Bluetooth transport is available in this build.');
  },
  async unlock() {
    throw new DKeyError('No Bluetooth transport is available in this build.');
  },
};

let transport = unavailableTransport;

/** Plug the object that talks to the lock (`null` restores the default). */
export function setTransport(next) {
  transport = next ?? unavailableTransport;
}

function credentials(config) {
  if (!config.address || !config.activation_code) {
    throw new DKeyError('Address and activation code are required.');
  }
  return { address: config.address, activation_code: config.activation_code };
}

/** Read the lock: `{ locked, battery }` (battery is `null` when unknown). */
export async function readStatus(config) {
  const status = await transport.readStatus(credentials(config));
  const battery = Number.isFinite(status?.battery) ? status.battery : null;
  return { locked: status?.locked !== false, battery };
}

/** Ask the lock to unlock (a dKey relocks by itself, it cannot be locked remotely). */
export async function unlock(config) {
  await transport.unlock(credentials(config));
}
