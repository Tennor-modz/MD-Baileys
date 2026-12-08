// Smoke test for the 11 ported modules.
// Run from the MD-Baileys package root after copying lib/ over:
//   cp -r md-baileys-missing/lib/* .   &&   node test/smoke-test.js
const assert = require('assert');
const { Browsers, getPlatformId } = require('../lib/Utils/browser-utils');
const { makeLockManager } = require('../lib/Utils/lock-manager');
const { defaultReconnectPolicy } = require('../lib/Utils/reconnect');
const nlm = require('../lib/Utils/newsletter-media');
const { proto } = require('../WAProto');
const { encodeSyncActionData, decodeSyncActionData, GroupHistoryToggleMode, GROUP_HISTORY_TOGGLE_ACTION } = require('../lib/Utils/group-history-toggle');
const { processContactAction } = require('../lib/Utils/sync-action-utils');
const { USyncUsernameProtocol } = require('../lib/WAUSync/Protocols/USyncUsernameProtocol');

// 1. Browsers: legacy + v7 styles
assert.deepStrictEqual(Browsers('Chrome'), ['Ubuntu', 'Chrome', '22.04.4']);
assert.deepStrictEqual(Browsers.ubuntu('Chrome'), ['Ubuntu', 'Chrome', '22.04.4']);
assert.deepStrictEqual(Browsers.baileys('Chrome'), ['Baileys', 'Chrome', '6.5.0']);
assert.deepStrictEqual(Browsers.android('Chrome'), ['Chrome', 'Android', '']);
assert.strictEqual(Browsers.appropriate('Chrome')[1], 'Chrome');
assert.strictEqual(getPlatformId('Chrome'), '1');
assert.strictEqual(getPlatformId('firefox'), String(proto.DeviceProps.PlatformType.FIREFOX));
assert.strictEqual(getPlatformId('nonsense'), '1');
console.log('browser-utils OK', Browsers.appropriate('Chrome'));

// 2. lock manager: mutual exclusion + deadlock-free overlapping sets
(async () => {
  const lm = makeLockManager();
  let active = 0, maxActive = 0;
  await Promise.all(['a','b','c'].map(() => lm.withLock({ namespace: 'session', id: 'x' }, async () => {
    active++; maxActive = Math.max(maxActive, active);
    await new Promise(r => setTimeout(r, 20)); active--;
  })));
  assert.strictEqual(maxActive, 1, 'mutex must serialise same ref');
  assert.strictEqual(lm.isLocked({ namespace: 'session', id: 'x' }), false);
  let done = [];
  await Promise.all([
    lm.withLocks([{namespace:'n',id:'1'},{namespace:'n',id:'2'}], async () => { done.push('A'); await new Promise(r=>setTimeout(r,10)); }),
    lm.withLocks([{namespace:'n',id:'2'},{namespace:'n',id:'1'}], async () => { done.push('B'); })
  ]);
  assert.strictEqual(done.length, 2);
  console.log('lock-manager OK (serialised, no deadlock on reversed sets)');

  // 3. reconnect policy
  assert.strictEqual(defaultReconnectPolicy({ statusCode: 515, attempt: 1, isLoggedIn: true }), 0);
  assert.strictEqual(defaultReconnectPolicy({ statusCode: 401, attempt: 1, isLoggedIn: true }), false);
  assert.strictEqual(defaultReconnectPolicy({ initiatedBy: 'local', attempt: 1, isLoggedIn: true }), false);
  assert.strictEqual(defaultReconnectPolicy({ statusCode: 428, attempt: 1, isLoggedIn: false }), false);
  const d1 = defaultReconnectPolicy({ statusCode: 428, attempt: 1, isLoggedIn: true });
  const d4 = defaultReconnectPolicy({ statusCode: 428, attempt: 4, isLoggedIn: true });
  assert.ok(d1 >= 1000 && d1 < 1250 && d4 >= 8000 && d4 < 8250, `${d1} ${d4}`);
  console.log('reconnect OK', d1, d4);

  // 4. newsletter media handles
  const payload = { url: 'https://mmg.whatsapp.net/a', directPath: '/v/a' };
  assert.strictEqual(nlm.isSameNewsletterUpload({ handle: 'h' }, payload), false); // no paths recorded
  nlm.registerNewsletterMediaHandle(payload, 'HANDLE1');
  assert.strictEqual(nlm.newsletterMediaHandles.get(payload).handle, 'HANDLE1');
  assert.strictEqual(nlm.isSameNewsletterUpload(nlm.newsletterMediaHandles.get(payload), payload), true);
  assert.strictEqual(nlm.isSameNewsletterUpload(nlm.newsletterMediaHandles.get(payload), { ...payload, url: 'other' }), false);
  console.log('newsletter-media OK');

  // 5. group-history-toggle: field 97 round-trip through the raw wire
  for (const mode of [GroupHistoryToggleMode.ON, GroupHistoryToggleMode.OFF]) {
    const enc = encodeSyncActionData({ index: Buffer.from(GROUP_HISTORY_TOGGLE_ACTION), value: { groupHistoryToggleAction: { groupHistoryToggleMode: mode } }, version: 3 });
    const dec = decodeSyncActionData(enc);
    assert.strictEqual(dec.value.groupHistoryToggleAction.groupHistoryToggleMode, mode);
    assert.strictEqual(Buffer.from(dec.index).toString(), GROUP_HISTORY_TOGGLE_ACTION);
    assert.strictEqual(dec.version, 3);
  }
  // and confirm plain proto drops it (the reason this module exists)
  const enc2 = encodeSyncActionData({ value: { groupHistoryToggleAction: { groupHistoryToggleMode: 1 } } });
  const plain = proto.SyncActionData.decode(enc2);
  assert.strictEqual(plain.value.groupHistoryToggleAction, undefined);
  console.log('group-history-toggle OK (field 97 survives; plain protobufjs drops it)');

  // 6. sync-action-utils
  const r = processContactAction({ fullName: 'Ada', lidJid: '123@lid' }, '2348012345678@s.whatsapp.net');
  assert.strictEqual(r.length, 2);
  assert.strictEqual(r[0].event, 'contacts.upsert');
  assert.strictEqual(r[0].data[0].name, 'Ada');
  assert.strictEqual(r[0].data[0].phoneNumber, '2348012345678@s.whatsapp.net');
  assert.deepStrictEqual(r[1], { event: 'lid-mapping.update', data: { lid: '123@lid', pn: '2348012345678@s.whatsapp.net' } });
  assert.deepStrictEqual(processContactAction({ fullName: 'X' }, undefined), []);
  console.log('sync-action-utils OK');

  // 7. usync username protocol
  const p = new USyncUsernameProtocol();
  assert.deepStrictEqual(p.getQueryElement(), { tag: 'username', attrs: {} });
  assert.strictEqual(p.getUserElement({}), null);
  assert.strictEqual(p.parser({ tag: 'username', attrs: {}, content: 'adalove' }), 'adalove');
  assert.strictEqual(p.parser({ tag: 'other', attrs: {} }), null);
  console.log('USyncUsernameProtocol OK');
  console.log('\nALL TESTS PASSED');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
