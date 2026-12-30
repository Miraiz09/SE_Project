// ใช้ตัวทดสอบของ Node ได้เลย ไม่มีแพ็กเกจเสริม เรียกจากโฟลเดอร์โปรเจกต์ด้วย node --test tests/starter.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');
const read = (name) => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');

// ใช้หน่วยความจำของการทดสอบแทนข้อมูลที่บันทึกในเบราว์เซอร์ของทีม
function fixture() {
  const saved = new Map();
  const sandbox = vm.createContext({
    window: {},
    crypto: webcrypto,
    localStorage: {
      getItem: (key) => saved.get(key) ?? null,
      setItem: (key, value) => saved.set(key, value),
    },
  });
  vm.runInContext(read('data.js'), sandbox);
  vm.runInContext(read('model.js'), sandbox);
  return sandbox;
}

test('index.html โหลดโค้ดและ CSS ของทุกคนตามลำดับ และไฟล์มีอยู่จริง', () => {
  const html = read('index.html');
  const scriptNames = [...html.matchAll(/<script defer src="([^"]+)"/g)].map((match) => match[1]);
  const sections = ['auth', 'profile', 'search', 'summary', 'diary'];
  assert.equal(scriptNames.at(-1), 'app.js');
  assert.ok(scriptNames.indexOf('data.js') >= 0);
  assert.ok(scriptNames.indexOf('data.js') < scriptNames.indexOf('model.js'));
  for (const name of sections) {
    const file = `features/${name}/view.js`;
    const css = `features/${name}/style.css`;
    assert.ok(scriptNames.indexOf(file) > scriptNames.indexOf('ui.js'), file);
    assert.ok(html.includes(`href="${css}"`));
    assert.ok(read(css).trim().length);
  }
  for (const file of scriptNames) new vm.Script(read(file), { filename: file });
});

test('เพิ่ม แก้ และลบย้อนหลังได้โดยยอดของวันนี้ยังเท่าเดิม', () => {
  const db = fixture();
  const user = db.getActiveProfile();
  const day = db.offsetDateKey(-10);
  const today = db.offsetDateKey(0);
  const summary = () => db.summaryFor(user, day);
  const original = db.summaryFor(user, today).totals.kcal;
  const meal = { foodId: 'FD01', meal: 'กลางวัน', qty: 1 };
  assert.equal(db.updateLog(user.id, day, null, meal), true);
  const id = summary().entries[0].id;
  assert.equal(summary().totals.kcal, 550);
  assert.equal(summary().totals.vitC, 18);
  db.updateLog(user.id, day, id, { ...meal, qty: 2 });
  assert.equal(summary().entries.length, 1);
  assert.equal(summary().totals.kcal, 1100);
  assert.equal(db.loadState().logs[user.id][day][0].qty, 2);
  assert.equal(db.updateLog(user.id, day, id, null), true);
  assert.equal(summary().entries.length, 0);
  assert.equal(db.summaryFor(user, today).totals.kcal, original);
});

test('ปฏิเสธรายการผิดและการบันทึกข้ามโปรไฟล์', () => {
  const db = fixture();
  const user = db.getActiveProfile();
  const day = db.offsetDateKey(-10);
  const meal = { foodId: 'FD01', meal: 'เช้า', qty: 1 };
  for (const qty of [0, -1, 21, NaN, 1.234]) {
    assert.equal(db.updateLog(user.id, day, null, { ...meal, qty }), false);
  }
  assert.equal(db.updateLog(user.id, db.offsetDateKey(1), null, meal), false);
  assert.equal(db.updateLog(user.id, day, null, { ...meal, foodId: 'missing' }), false);
  assert.equal(db.updateLog('EL_MOM_PORN', day, null, meal), false);
  assert.equal(db.getDayLogs(user.id, day).length, 0);
  assert.equal(db.getDayLogs('EL_MOM_PORN', day).length, 0);
});

test('ตัวอย่างอาหารที่ไม่มีข้อมูลไม่ทำให้ผลรวมกลายเป็น NaN', () => {
  const db = fixture();
  const user = db.getActiveProfile();
  const day = db.offsetDateKey(-10);
  for (const foodId of ['FD01', 'FD02', 'FD99']) {
    db.updateLog(user.id, day, null, { foodId, meal: 'เย็น', qty: 1 });
  }
  const s = db.summaryFor(user, day);
  assert.equal(s.totals.kcal, 930);
  assert.equal(s.totals.missingItems.length, 1);
  assert.ok(s.vitamins.every((v) => Number.isFinite(v.value)));
});

test('กรณีไม่ระบุอายุและเพศไม่แสดงเป้าหมาย และรายการแนะนำไม่ซ้ำกัน', () => {
  const db = fixture();
  const user = db.getActiveProfile();
  const day = db.offsetDateKey(-10);
  const incomplete = db.summaryFor({ ...user, age: null, sex: '' }, day);
  assert.equal(incomplete.target, null);
  assert.equal(db.suggested(incomplete.vitamins).length, 0);
  const picks = db.suggested(db.summaryFor(user, day).vitamins);
  assert.ok(picks.length > 0);
  assert.equal(new Set(picks.map((p) => p.food.id)).size, picks.length);
});
