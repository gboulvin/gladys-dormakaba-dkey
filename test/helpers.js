import { setTransport } from '../src/dkey.js';
import { resetMemory } from '../src/devices/lock.js';
import { normalizeConfig } from '../src/config.js';

export const config = normalizeConfig({
  address: 'AA:BB:CC:DD:EE:FF',
  activation_code: '123456',
});

/** Install a fake BLE transport; returns it with a call log. */
export function useFakeTransport(initial = { locked: true, battery: 80 }) {
  const fake = {
    status: { ...initial },
    unlocks: 0,
    fail: false,
    async readStatus() {
      if (fake.fail) throw new Error('out of range');
      return { ...fake.status };
    },
    async unlock() {
      if (fake.fail) throw new Error('out of range');
      fake.unlocks += 1;
      fake.status.locked = false;
    },
  };
  resetMemory();
  setTransport(fake);
  return fake;
}
