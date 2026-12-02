import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { LOCK_STATE_CHANGED_TRIGGER, lock } from '../src/devices/lock.js';
import { setTransport } from '../src/dkey.js';
import { config, useFakeTransport } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const keysOf = (list) => (list ?? []).map((entry) => entry.key);
const declaration = (list, key) => manifest[list].find((entry) => entry.key === key);

afterEach(() => setTransport(null));

test('unlock_door unlocks the lock and returns its declared outputs', async () => {
  const fake = useFakeTransport();
  const gladys = createFakeGladys();
  const device = gladys.externalIds('lock', config.address).device;
  const outputs = await SCENE_ACTIONS.unlock_door(gladys, { fields: { device }, config });
  assert.deepEqual(outputs, { unlocked: true });
  assert.equal(fake.unlocks, 1);
  assert.deepEqual(keysOf(declaration('scene_actions', 'unlock_door').outputs), ['unlocked']);
});

test('unlock_door fails on an unknown lock and on an unreachable one', async () => {
  const fake = useFakeTransport();
  const gladys = createFakeGladys();
  await assert.rejects(SCENE_ACTIONS.unlock_door(gladys, { fields: { device: 'nope' }, config }));
  fake.fail = true;
  const device = gladys.externalIds('lock', config.address).device;
  await assert.rejects(
    SCENE_ACTIONS.unlock_door(gladys, { fields: { device }, config }),
    /out of range/,
  );
});

test('refresh_lock reads the lock and returns the declared outputs', async () => {
  useFakeTransport({ locked: true, battery: 50 });
  const gladys = createFakeGladys();
  const device = gladys.externalIds('lock', config.address).device;
  const outputs = await SCENE_ACTIONS.refresh_lock(gladys, { fields: { device }, config });
  assert.deepEqual(outputs, { locked: true });
  assert.deepEqual(keysOf(declaration('scene_actions', 'refresh_lock').outputs), ['locked']);
});

test('lock_state_changed data only carries declared keys', async () => {
  const fake = useFakeTransport();
  const gladys = createFakeGladys();
  await lock.onPoll(gladys, config);
  fake.status.locked = false;
  await lock.onPoll(gladys, config);
  const [{ key, data }] = gladys.fake.sceneEvents;
  assert.equal(key, LOCK_STATE_CHANGED_TRIGGER);
  const trigger = declaration('scene_triggers', key);
  const declared = [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
  for (const [name, value] of Object.entries(data)) {
    assert.ok(declared.includes(name), `data.${name} is not declared`);
    assert.notEqual(typeof value, 'object');
  }
  assert.equal(data.device, gladys.externalIds('lock', config.address).device);
  const options = trigger.fields.find((f) => f.key === 'state').options.map((o) => o.value);
  assert.ok(options.includes(data.state));
});
