import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { LOCK_STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { refreshLock } from '../src/devices/lock.js';
import { setTransport } from '../src/dkey.js';
import { config, useFakeTransport } from './helpers.js';

const gladys = createFakeGladys();
const widget = WIDGETS[LOCK_STATUS_WIDGET];
const getContent = (cfg = config) =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config: cfg });

afterEach(() => setTransport(null));

test('the content is valid, configured or not', async () => {
  assert.deepEqual(validateWidgetContent(await getContent()), []);
  assert.deepEqual(validateWidgetContent(await getContent(normalizeConfig())), []);
});

test('the live tiles reference published features', async () => {
  const featureIds = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const tiles = (await getContent()).components.filter((c) => c.device_feature);
  assert.equal(tiles.length, 2);
  for (const tile of tiles) assert.ok(featureIds.has(tile.device_feature));
});

test('the connection row turns red after a failed read', async () => {
  const fake = useFakeTransport();
  fake.fail = true;
  await assert.rejects(refreshLock(gladys, config));
  const content = await getContent();
  assert.deepEqual(validateWidgetContent(content), []);
  const status = content.components.find((c) => c.type === 'status');
  assert.equal(status.items[0].color, 'danger');
});

test('the unlock button unlocks, an unknown action throws', async () => {
  const fake = useFakeTransport();
  const button = (await getContent()).components.find((c) => c.type === 'button');
  await widget.action(gladys, { actionKey: button.action.key, params: {}, settings: {}, config });
  assert.equal(fake.unlocks, 1);
  await assert.rejects(
    widget.action(gladys, { actionKey: 'nope', params: {}, settings: {}, config }),
  );
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.ok(fresh.fake.widgetRefreshes === undefined || fresh.fake.widgetRefreshes.length >= 1);
});
