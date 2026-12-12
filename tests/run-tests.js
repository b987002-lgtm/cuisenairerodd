'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const curriculum = require(path.join(root, 'curriculum.js'));
const math = require(path.join(root, 'math-core.js'));

// common.js 在瀏覽器使用 localStorage/location；測試時提供最小替身。
const storage = new Map();
global.localStorage = {
  getItem: (key) => storage.has(key) ? storage.get(key) : null,
  setItem: (key, value) => storage.set(key, String(value)),
  removeItem: (key) => storage.delete(key)
};
global.location = { pathname: '/cuisenaire-level1.html', search: '' };
global.document = {
  getElementById: () => null,
  querySelector: () => null
};
const CR = require(path.join(root, 'common.js'));

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('ok -', name);
}

test('課程註冊表保留 34 個計分活動與自由排列區', () => {
  assert.equal(curriculum.countableActivities().length, 34);
  assert.equal(curriculum.activities.length, 35);
  assert.equal(curriculum.activeModules().map((m) => m.id).join(','), 'addsub,mul,div,free');
  assert.deepEqual(
    curriculum.modules.filter((m) => m.status === 'planned').map((m) => m.id),
    ['fraction', 'decimal', 'geometry']
  );
});

test('活動 ID、檔案與分組都有效且不重複', () => {
  const ids = new Set();
  const files = new Set();
  for (const activity of curriculum.activities) {
    assert.ok(!ids.has(activity.id), `重複 ID: ${activity.id}`);
    assert.ok(!files.has(activity.file), `重複檔案: ${activity.file}`);
    ids.add(activity.id);
    files.add(activity.file);
    assert.equal(activity.id, activity.file.replace(/\.html$/, ''));
    assert.ok(fs.existsSync(path.join(root, activity.file)), `找不到 ${activity.file}`);
    const module = curriculum.moduleById(activity.module);
    assert.ok(module, `找不到單元 ${activity.module}`);
    assert.ok(module.groups.some((group) => group.id === activity.group), `找不到分組 ${activity.group}`);
  }
});

test('最佳星星不會被重玩的較低成績覆寫', () => {
  storage.clear();
  CR.recordCompletion('cuisenaire-level1', 3);
  const record = CR.recordCompletion('cuisenaire-level1', 1);
  assert.equal(record.stars, 3);
  assert.equal(record.lastStars, 1);
  assert.equal(record.attempts, 2);
  assert.ok(record.firstCompletedAt);
});

test('舊進度格式可讀取，完成統計忽略未知活動', () => {
  storage.clear();
  storage.set('blocks-math-student-progress-v1', JSON.stringify({
    completed: {
      'cuisenaire-level1': { stars: 2, at: 123 },
      'deleted-old-level': { stars: 3, at: 456 }
    }
  }));
  const summary = CR.progressSummary(['cuisenaire-level1', 'cuisenaire-level2']);
  assert.deepEqual(summary, { done: 1, total: 2, stars: 2 });
  const record = CR.recordCompletion('cuisenaire-level1', 1);
  assert.equal(record.stars, 2);
  assert.equal(record.firstCompletedAt, 123);
});

test('同一輪重複呼叫 stars 只記錄一次', () => {
  storage.clear();
  CR.reset(() => {});
  assert.equal(CR.stars(), 3);
  assert.equal(CR.stars(), 3);
  assert.equal(CR.progress().completed['cuisenaire-level1'].attempts, 1);
});

test('固定種子可重現隨機序列', () => {
  CR.setSeed('teacher-demo');
  const first = [CR.rnd(1, 100), CR.rnd(1, 100), CR.shuffle([1, 2, 3, 4, 5])];
  CR.setSeed('teacher-demo');
  const second = [CR.rnd(1, 100), CR.rnd(1, 100), CR.shuffle([1, 2, 3, 4, 5])];
  assert.deepEqual(first, second);
  CR.setSeed(null);
});

test('分數核心使用整數運算並正確約分、比較、加減', () => {
  assert.deepEqual(math.fraction(6, 12), { numerator: 1, denominator: 2 });
  assert.deepEqual(math.addFractions(math.fraction(1, 3), math.fraction(1, 4)), { numerator: 7, denominator: 12 });
  assert.deepEqual(math.subtractFractions(math.fraction(5, 8), math.fraction(2, 8)), { numerator: 3, denominator: 8 });
  assert.equal(math.compareFractions(math.fraction(1, 8), math.fraction(1, 4)), -1);
  assert.ok(math.fractionsEqual(math.fraction(2, 4), math.fraction(3, 6)));
  assert.deepEqual(math.mixedFraction(math.fraction(5, 4)), { sign: 1, whole: 1, numerator: 1, denominator: 4 });
  assert.throws(() => math.fraction(1, 0), /分母不能是 0/);
});

test('小數核心以百分之一整數保存，避免浮點誤差', () => {
  const sum = math.addDecimals(math.decimalFromTenths(1), math.decimalFromTenths(2));
  assert.equal(math.formatDecimal(sum), '0.3');
  assert.equal(math.formatDecimal(math.decimalFromFraction(math.fraction(37, 100))), '0.37');
  assert.equal(math.compareDecimals(math.decimalFromTenths(9), math.decimalFromHundredths(10)), 1);
  assert.equal(math.formatDecimal(math.decimalFromHundredths(50)), '0.5');
  assert.equal(math.formatDecimal(math.decimalFromHundredths(50), { trimTrailingZeros: false }), '0.50');
  assert.deepEqual(math.decimalParts(math.decimalFromHundredths(146)), { sign: 1, ones: 1, tenths: 4, hundredths: 6 });
});

test('幾何核心計算面積與正交多邊形周長', () => {
  const rectangle = [{ x: 0, y: 0 }, { x: 6, y: 0 }, { x: 6, y: 4 }, { x: 0, y: 4 }];
  assert.equal(math.polygonArea(rectangle), 24);
  assert.equal(math.orthogonalPerimeter(rectangle), 20);
  const triangle = [{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 0, y: 3 }];
  assert.equal(math.polygonArea(triangle), 6);
  assert.equal(math.isOrthogonalPolygon(triangle), false);
  assert.throws(() => math.orthogonalPerimeter(triangle), /水平／垂直邊/);
});

test('HTML 本機連結存在且內嵌 JavaScript 語法正確', () => {
  const htmlFiles = fs.readdirSync(root).filter((file) => file.endsWith('.html'));
  assert.equal(htmlFiles.length, 36);
  for (const file of htmlFiles) {
    const html = fs.readFileSync(path.join(root, file), 'utf8');
    for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const target = match[1].split(/[?#]/)[0];
      if (!target || /^(https?:|mailto:|#)/.test(target)) continue;
      assert.ok(fs.existsSync(path.join(root, target)), `${file} 連結不存在: ${match[1]}`);
    }
    for (const match of html.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/gi)) {
      new vm.Script(match[1], { filename: `${file}:inline-script` });
    }
  }
});

test('34 個活動都已使用共用拖曳、頁籤與計時基礎', () => {
  for (const activity of curriculum.countableActivities()) {
    const html = fs.readFileSync(path.join(root, activity.file), 'utf8');
    assert.match(html, /common\.css\?v=4/);
    assert.match(html, /common\.js\?v=4/);
    assert.match(html, /CR\.draggable\(/);
    assert.match(html, /CR\.bindActivityTabs\(/);
    assert.doesNotMatch(html, /setTimeout\(|Math\.random|function endDrag|claude:search/);
  }
  const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(index, /curriculum\.js\?v=2/);
  assert.match(index, /CURRICULUM\.activeModules\(\)/);
  assert.match(index, /CR\.progressSummary\(/);
  assert.doesNotMatch(index, /var LEVELS|var MUL_LEVELS|var DIV_LEVELS/);
});

test('關卡 21 每題都是三位數加三位數且個位、十位都進位', () => {
  const html = fs.readFileSync(path.join(root, 'cuisenaire-level21.html'), 'utf8');
  assert.match(html, /var ah=rnd\(1,7\), bh=rnd\(1,8-ah\);/);
  assert.match(html, /var at=rnd\(2,9\), bt=rnd\(Math\.max\(2,10-at\),9\);/);
  assert.match(html, /var ao=rnd\(2,9\), bo=rnd\(Math\.max\(2,10-ao\),9\);/);
  const demos = JSON.parse(html.match(/var DEMOS=(\[\[.*?\]\]);/)[1]);
  for (const [a, b] of demos) {
    assert.ok(a >= 100 && a <= 999 && b >= 100 && b <= 999);
    assert.ok((a % 10) + (b % 10) >= 10, `${a}+${b} 個位未進位`);
    assert.ok(Math.floor((a % 100) / 10) + Math.floor((b % 100) / 10) >= 10, `${a}+${b} 十位未進位`);
    assert.ok(a + b <= 999);
  }
  assert.ok(curriculum.activityById('cuisenaire-level21'));
});

test('除法第 3 關除以 3 且被除數不超過 50', () => {
  const html = fs.readFileSync(path.join(root, 'cuisenaire-division3.html'), 'utf8');
  assert.match(html, /48 ÷ 3|48÷3/);
  assert.match(html, /total=rnd\(6,50\);/);
  assert.match(html, /Math\.floor\(total\/3\)/);
  assert.match(html, /total%3/);
  assert.doesNotMatch(html, /÷ 4|× 4|平分給 4|分給 4 人/);
  for (const n of [48, 35, 50]) assert.ok(n <= 50 && Math.floor(n / 3) <= 16);
  assert.equal(48 / 3, 16);
  assert.ok(curriculum.activityById('cuisenaire-division3'));
});

test('自由排列區尺寸不隨積木數量跳動，拖曳圖案維持圖示尺寸', () => {
  const free = fs.readFileSync(path.join(root, 'cuisenaire-free.html'), 'utf8');
  assert.match(free, /999 完整排列/);
  assert.doesNotMatch(free, /function say\([^)]*\)\{[^}]*fit\(\)/);
  assert.doesNotMatch(free, /\$\('num'\)\.textContent=total\(\);fit\(\)/);
  assert.match(free, /g\.style\.width=rect\.width\+'px';g\.style\.height=rect\.height\+'px'/);
  assert.match(free, /\.ghost\{[^}]*transform:none/);
});

test('手機學習頁對照列使用可完整顯示的數棒尺寸', () => {
  const expected = {
    'cuisenaire-level1.html': /--u:clamp\(18px,6vw,40px\)/,
    'cuisenaire-level4.html': /\.pair-row\{[^}]*--u:clamp\(11px,3\.6vw,22px\)/,
    'cuisenaire-level6.html': /\.pair-row\{[^}]*--u:clamp\(10px,3\.1vw,22px\)/,
    'cuisenaire-level7.html': /\.pair-row\{[^}]*--u:clamp\(10px,3\.3vw,20px\)/,
    'cuisenaire-level10.html': /\.pair-row\{[^}]*--u:clamp\(8px,2\.6vw,14px\)/
  };
  for (const [file, pattern] of Object.entries(expected)) {
    assert.match(fs.readFileSync(path.join(root, file), 'utf8'), pattern, file);
  }
});

// 計時器取消是非同步檢查，放在同步測試之後執行。
let delayedRan = false;
CR.delay(() => { delayedRan = true; }, 5);
CR.clearTimers();
setTimeout(() => {
  assert.equal(delayedRan, false);
  passed++;
  console.log('ok - clearTimers 可取消待執行計時器');
  console.log(`\n${passed} tests passed`);
}, 15);
