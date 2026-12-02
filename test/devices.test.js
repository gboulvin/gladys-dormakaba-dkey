import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  DEVICE_BLUEPRINTS,
  buildDiscoveredDevices,
  createPoller,
  findBlueprintByDevice,
} from '../src/devices/index.js';
import { LOCK_STATE_CHANGED_TRIGGER, featureIds, lock } from '../src/devices/lock.js';
import { setTransport, readStatus } from '../src/dkey.js';
import { normalizeConfig } from '../src/config.js';
import { config, useFakeTransport } from './helpers.js';

afterEach(() => setTransport(null));

test('no device is published until an address is configured', () => {
  const gladys = createFakeGladys();
  assert.deepEqual(buildDiscoveredDevices(gladys, normalizeConfig()), []);
});

test('Gladys accepts the discovery payload', async () => {
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
  assert.equal(gladys.fake.discoveredDevices.length, 1);
});

test('every feature carries the columns Gladys needs to create it', () => {
  const gladys = createFakeGladys();
  for (const device of buildDiscoveredDevices(gladys, config)) {
    for (const feature of device.features) {
      assert.ok(feature.name, 'name');
      assert.ok(Number.isFinite(feature.min) && Number.isFinite(feature.max));
      assert.ok(feature.min <= feature.max);
      assert.equal(typeof feature.read_only, 'boolean');
      assert.equal(typeof feature.has_feedback, 'boolean');
    }
  }
});

test('the external id is built from the Bluetooth address', () => {
  const gladys = createFakeGladys();
  const [device] = buildDiscoveredDevices(gladys, config);
  assert.equal(device.external_id, gladys.externalIds('lock', 'AA:BB:CC:DD:EE:FF').device);
  assert.equal(findBlueprintByDevice(gladys, device, config), lock);
  assert.equal(findBlueprintByDevice(gladys, { external_id: 'other' }, config), undefined);
});

test('a poll publishes the state and battery, and fires no event on the first read', async () => {
  useFakeTransport({ locked: true, battery: 70 });
  const gladys = createFakeGladys();
  await lock.onPoll(gladys, config);
  const features = featureIds(gladys, config);
  const published = Object.fromEntries(
    gladys.fake.states.map((s) => [
      s.featureExternalId ?? s.device_feature_external_id ?? s.external_id,
      s.state,
    ]),
  );
  assert.equal(published[features.lock], 1);
  assert.equal(published[features.battery], 70);
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('a state change seen by a poll fires one lock_state_changed event', async () => {
  const fake = useFakeTransport();
  const gladys = createFakeGladys();
  await lock.onPoll(gladys, config);
  fake.status.locked = false;
  await lock.onPoll(gladys, config);
  await lock.onPoll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 1);
  assert.equal(gladys.fake.sceneEvents[0].key, LOCK_STATE_CHANGED_TRIGGER);
  assert.equal(gladys.fake.sceneEvents[0].data.state, 'unlocked');
});

test('onSetValue 0 unlocks, without firing the trigger', async () => {
  const fake = useFakeTransport();
  const gladys = createFakeGladys();
  await lock.onPoll(gladys, config);
  const feature = { external_id: featureIds(gladys, config).lock };
  await lock.onSetValue(gladys, { feature, value: 0, config });
  assert.equal(fake.unlocks, 1);
  const lockState = gladys.fake.states.findLast((s) =>
    JSON.stringify(s).includes(feature.external_id),
  );
  assert.equal(lockState.state, 0);
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('onSetValue refuses to lock remotely and to write the battery', async () => {
  const fake = useFakeTransport();
  const gladys = createFakeGladys();
  const features = featureIds(gladys, config);
  await assert.rejects(
    lock.onSetValue(gladys, { feature: { external_id: features.lock }, value: 1, config }),
  );
  await assert.rejects(
    lock.onSetValue(gladys, { feature: { external_id: features.battery }, value: 0, config }),
  );
  assert.equal(fake.unlocks, 0);
});

test('the poller honours poll_frequency', async (t) => {
  useFakeTransport();
  t.mock.timers.enable({ apis: ['Date'] });
  const gladys = createFakeGladys();
  const device = { external_id: gladys.externalIds('lock', config.address).device };
  const poll = createPoller();
  assert.equal(await poll(gladys, device, config), true);
  t.mock.timers.tick(60_000);
  assert.equal(await poll(gladys, device, config), false);
  t.mock.timers.tick(250_000);
  assert.equal(await poll(gladys, device, config), true);
});

test('the test_connection action reports success and failure in four languages', async () => {
  const fake = useFakeTransport();
  const gladys = createFakeGladys();
  const ok = await lock.actions.test_connection(gladys, { config });
  assert.deepEqual(Object.keys(ok), ['en', 'fr', 'de', 'es']);
  fake.fail = true;
  const ko = await lock.actions.test_connection(gladys, { config });
  assert.match(ko.en, /out of range/);
});

test('the default transport fails with a clear error and needs credentials', async () => {
  await assert.rejects(readStatus(config), /No Bluetooth transport/);
  await assert.rejects(readStatus(normalizeConfig()), /required/);
});

test('every blueprint exposes the required shape', () => {
  for (const bp of DEVICE_BLUEPRINTS) {
    assert.equal(typeof bp.buildDevices, 'function');
    assert.equal(typeof bp.owns, 'function');
  }
});
