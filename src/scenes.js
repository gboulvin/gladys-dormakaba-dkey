// Scene actions, keyed like the manifest `scene_actions`. Fields arrive
// resolved; returned outputs must be declared scalars; throwing fails this
// action only.

import { createLogger } from '@gladysassistant/integration-sdk';
import { lastKnown, lock, refreshLock, unlockLock } from './devices/lock.js';

const logger = createLogger({ name: 'scenes' });

function assertLock(gladys, fields, config) {
  if (!lock.owns(gladys, { external_id: fields.device }, config)) {
    throw new Error(`Unknown lock: ${fields.device}`);
  }
}

export const SCENE_ACTIONS = {
  async unlock_door(gladys, { fields, config }) {
    assertLock(gladys, fields, config);
    logger.info('Scene action unlock_door');
    await unlockLock(gladys, config);
    return { unlocked: true };
  },

  async refresh_lock(gladys, { fields, config }) {
    assertLock(gladys, fields, config);
    await refreshLock(gladys, config, { emit: false });
    return { locked: lastKnown().locked === true };
  },
};
