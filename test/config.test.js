import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeAddress, normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeAddress accepts common MAC spellings and rejects the rest', () => {
  assert.equal(normalizeAddress('aa:bb:cc:dd:ee:ff'), 'AA:BB:CC:DD:EE:FF');
  assert.equal(normalizeAddress(' aa-bb-cc-dd-ee-ff '), 'AA:BB:CC:DD:EE:FF');
  assert.equal(normalizeAddress('AABBCCDDEEFF'), 'AA:BB:CC:DD:EE:FF');
  assert.equal(normalizeAddress('not a mac'), '');
  assert.equal(normalizeAddress(undefined), '');
});

test('normalizeConfig coerces form values', () => {
  const config = normalizeConfig({
    address: 'aabbccddeeff',
    activation_code: ' 123 ',
    poll_frequency: '600',
  });
  assert.equal(config.address, 'AA:BB:CC:DD:EE:FF');
  assert.equal(config.activation_code, '123');
  assert.equal(config.poll_frequency, 600);
});

test('GLADYS_PREFER_LOCAL defaults to true and only an explicit false disables it', () => {
  assert.equal(normalizeConfig().GLADYS_PREFER_LOCAL, true);
  assert.equal(normalizeConfig({ GLADYS_PREFER_LOCAL: false }).GLADYS_PREFER_LOCAL, false);
});
