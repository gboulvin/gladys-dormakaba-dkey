// -----------------------------------------------------------------------------
// Device type: Dormakaba dKey lock.
//
// The lock is identified by its Bluetooth address, the unique id the platform
// gives it: external ids are forever, never derived from a label.
// A dKey unlocks on command then relocks by itself: only "unlock" (0) is
// accepted, locking remotely is refused.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { readStatus, unlock } from '../dkey.js';

const logger = createLogger({ name: 'lock' });

export const DEVICE_TYPE = 'lock';
const FEATURE = { LOCK: 'lock', BATTERY: 'battery' };

// Scene trigger key (declared in the manifest). Published keys are forever.
export const LOCK_STATE_CHANGED_TRIGGER = 'lock_state_changed';

// Last known state, to fire a trigger on a CHANGE only, and for the widget.
const memory = { locked: null, battery: null, error: null };

export function lastKnown() {
  return { ...memory };
}

export function resetMemory() {
  Object.assign(memory, { locked: null, battery: null, error: null });
}

function ids(gladys, config) {
  return gladys.externalIds(DEVICE_TYPE, config.address);
}

export function featureIds(gladys, config) {
  const { feature } = ids(gladys, config);
  return { lock: feature(FEATURE.LOCK), battery: feature(FEATURE.BATTERY) };
}

async function publishStatus(gladys, config, status, { emit }) {
  const features = featureIds(gladys, config);
  await gladys.publishState(features.lock, status.locked ? 1 : 0);
  if (status.battery !== null) {
    await gladys.publishState(features.battery, status.battery);
  }
  const changed = memory.locked !== null && memory.locked !== status.locked;
  memory.locked = status.locked;
  memory.battery = status.battery;
  memory.error = null;
  // Never fire the trigger as a consequence of a command received from Gladys
  // (`emit: false`): a scene bound to it could loop through the integration.
  if (emit && changed) {
    await gladys.publishSceneEvent(LOCK_STATE_CHANGED_TRIGGER, {
      device: ids(gladys, config).device,
      state: status.locked ? 'locked' : 'unlocked',
    });
  }
}

/** Read the lock and publish it. Records the failure for the widget. */
export async function refreshLock(gladys, config, { emit = true } = {}) {
  try {
    await publishStatus(gladys, config, await readStatus(config), { emit });
  } catch (err) {
    memory.error = err.message;
    throw err;
  }
}

/** Unlock and publish the confirmed state. */
export async function unlockLock(gladys, config) {
  try {
    await unlock(config);
  } catch (err) {
    memory.error = err.message;
    throw err;
  }
  await publishStatus(gladys, config, { locked: false, battery: memory.battery }, { emit: false });
}

export const lock = {
  key: DEVICE_TYPE,
  sceneTriggers: [LOCK_STATE_CHANGED_TRIGGER],

  // [] until the user filled in a valid address.
  buildDevices(gladys, config) {
    if (!config.address) {
      return [];
    }
    const id = ids(gladys, config);
    return [
      {
        name: 'Dormakaba dKey',
        external_id: id.device,
        should_poll: true,
        poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
        features: [
          {
            name: 'Lock',
            external_id: id.feature(FEATURE.LOCK),
            category: DEVICE_FEATURE_CATEGORIES.LOCK,
            type: DEVICE_FEATURE_TYPES.LOCK.BINARY,
            min: 0,
            max: 1,
            read_only: false,
            has_feedback: true,
            keep_history: true,
          },
          {
            name: 'Battery',
            external_id: id.feature(FEATURE.BATTERY),
            category: DEVICE_FEATURE_CATEGORIES.BATTERY,
            type: DEVICE_FEATURE_TYPES.BATTERY.INTEGER,
            unit: DEVICE_FEATURE_UNITS.PERCENT,
            min: 0,
            max: 100,
            read_only: true,
            has_feedback: false,
            keep_history: true,
          },
        ],
      },
    ];
  },

  owns(gladys, device, config) {
    return Boolean(config.address) && device.external_id === ids(gladys, config).device;
  },

  async onPoll(gladys, config) {
    await refreshLock(gladys, config);
  },

  async onSetValue(gladys, { feature, value, config }) {
    if (feature.external_id !== featureIds(gladys, config).lock) {
      throw new Error(`Feature ${feature.external_id} is read-only`);
    }
    if (value !== 0) {
      throw new Error('A dKey relocks by itself and cannot be locked remotely.');
    }
    logger.info('Unlock command received');
    await unlockLock(gladys, config);
  },

  actions: {
    async test_connection(gladys, { config }) {
      try {
        await refreshLock(gladys, config, { emit: false });
      } catch (err) {
        return {
          en: `Lock unreachable: ${err.message}`,
          fr: `Serrure injoignable : ${err.message}`,
          de: `Schloss nicht erreichbar: ${err.message}`,
          es: `Cerradura inaccesible: ${err.message}`,
        };
      }
      return {
        en: 'The lock answered.',
        fr: 'La serrure a répondu.',
        de: 'Das Schloss hat geantwortet.',
        es: 'La cerradura ha respondido.',
      };
    },
  },
};
