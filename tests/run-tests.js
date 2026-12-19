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

test('課程註冊表保留 61 個計分活動與自由排列區', () => {
  assert.equal(curriculum.countableActivities().length, 61);
  assert.equal(curriculum.activities.length, 62);
  assert.equal(curriculum.activeModules().map((m) => m.id).join(','), 'addsub,mul,div,fraction,decimal,geometry,free');
  assert.deepEqual(
    curriculum.modules.filter((m) => m.status === 'planned').map((m) => m.id),
    []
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

test('分數乘除核心正確處理倒數與帶分數', () => {
  assert.deepEqual(math.multiplyFractions(math.fraction(3,5), math.fraction(6,5)), math.fraction(18,25));
  assert.deepEqual(math.divideFractions(math.fraction(7,4), math.fraction(14,5)), math.fraction(5,8));
  assert.deepEqual(math.divideFractions(math.fraction(1,1), math.fraction(2,5)), math.fraction(5,2));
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
  assert.equal(htmlFiles.length, 63);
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

test('61 個活動都已使用共用拖曳、頁籤與計時基礎', () => {
  for (const activity of curriculum.countableActivities()) {
    const html = fs.readFileSync(path.join(root, activity.file), 'utf8');
    assert.match(html, /common\.css\?v=6/);
    assert.match(html, /common\.js\?v=8/);
    if (activity.module === 'fraction') {
      assert.match(html, /fraction\.css\?v=9/);
      assert.match(html, /fraction\.js\?v=20/);
      assert.match(html, /FractionActivity\.init\(\d+\)/);
    } else if (activity.module === 'decimal') {
      assert.match(html, /decimal\.css\?v=10/);
      assert.match(html, /decimal\.js\?v=13/);
      assert.match(html, /DecimalActivity\.init\(\d+\)/);
    } else if (activity.module === 'geometry') {
      assert.match(html, /geometry\.css\?v=6/);
      assert.match(html, /geometry\.js\?v=22/);
      assert.match(html, /GeometryActivity\.init\(\d+\)/);
    } else {
      // 加減乘除 35 關共用 rods.css / rods.js（版號同步），拖曳經 Rods.bindDrag 或專屬 CR.draggable
      assert.match(html, /rods\.css\?v=4/);
      assert.match(html, /rods\.js\?v=2/);
      assert.match(html, /Rods\.bindDrag\(|CR\.draggable\(/);
      assert.match(html, /CR\.bindActivityTabs\(/);
      assert.doesNotMatch(html, /var \$=function|function wrong\(txt,z\)/);
    }
    assert.doesNotMatch(html, /setTimeout\(|Math\.random|function endDrag|claude:search/);
  }
  const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(index, /curriculum\.js\?v=14/);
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

test('分數 F1～F10 依序認識、等值、加減、帶分數與乘除，且沒有自己塗色或分割', () => {
  global.MathCore = math;
  global.CR = CR;
  delete require.cache[require.resolve(path.join(root, 'fraction.js'))];
  const fractionActivity = require(path.join(root, 'fraction.js'));
const decimalActivity = require(path.join(root, 'decimal.js'));
  for (let level = 1; level <= 10; level++) {
    const demos = fractionActivity.demosFor(level);
    assert.ok(demos.length >= 3);
    for (let seed = 1; seed <= 20; seed++) {
      CR.setSeed('fraction-basic-' + level + '-' + seed);
      const questions = fractionActivity.generateQuestions(level);
      assert.equal(questions.length, 12, `F${level} 題數 ${questions.length}`);
      const interactions = questions.flatMap((q) => q.steps.filter((step) => step.interaction));
      assert.ok(interactions.every((step) => !['paint','cutPaint','buildAmount','gridPaint'].includes(step.interaction.type)), `F${level} 不應有自己塗色或分割`);
      if (level === 3) assert.ok(questions.every((q) => !/通分|同分母後|化成同分母/.test(q.prompt + q.visual + q.steps.map((step) => step.prompt + step.feedback).join(' '))), 'F3 比較不應要求通分');
      const allText = questions.map((q) => q.prompt + q.visual + q.steps.map((s) => s.prompt + s.feedback + s.wrong).join(' ')).join(' ');
      if (level <= 6) assert.doesNotMatch(allText, /÷|×|倒數|均分給|鋪滿|紙條/, `F${level} 不應出現分數乘除內容`);
      for (const q of questions) {
        assert.ok(q.prompt && q.visual && q.steps.length >= 1);
        for (const current of q.steps) {
          if (current.interaction) {
            assert.ok(current.interaction.type && current.feedback && current.wrong, `F${level} 操作步驟不完整`);
            continue;
          }
          const values = current.options.map((item) => item.value);
          assert.equal(new Set(values).size, values.length, `F${level} 選項重複 ${values}`);
          assert.equal(values.filter((value) => value === current.answer).length, 1, `F${level} 答案不唯一 ${q.prompt}`);
          const fractionValues = values.filter((value) => /^\d+\/\d+$/.test(value));
          const normalized = fractionValues.map((value) => {
            const f = math.fraction(...value.split('/').map(Number));
            return f.numerator + '/' + f.denominator;
          });
          assert.equal(new Set(normalized).size, normalized.length, `F${level} 出現等值選項 ${values}`);
        }
      }
    }
  }
  const f11Prompts = fractionActivity.generateQuestions(10).map((q) => q.prompt.replace(/^計算：/, ''));
  assert.equal(new Set(f11Prompts).size, f11Prompts.length, 'F10 不應有重複計算題');
  const integerQuestion = fractionActivity.generateQuestions(8).find((q) => q.prompt.includes('的 3/4'));
  assert.doesNotMatch(integerQuestion.visual, /帶分數/);
  const formatted = fractionActivity._test.formatFractions('3/8、2又1/4、□/6、5/□');
  assert.equal((formatted.match(/fraction-stack/g) || []).length, 4);
  assert.doesNotMatch(formatted.replace(/<[^>]+>/g, ''), /\d+\/\d+/);
  CR.setSeed(null);
});

test('小數 D1～D8 只到百分位且每關 12 題', () => {
  const decimalActivity = require(path.join(root, 'decimal.js'));
  const d1Text = JSON.stringify(decimalActivity.generateQuestions(1)) + JSON.stringify(decimalActivity.demosFor(1));
  assert.doesNotMatch(d1Text, /hundred-board|百格板/, 'D1 不應直接用百格板解釋 0.1');
  assert.match(d1Text, /10 數棒是 1/);
  assert.match(JSON.stringify(decimalActivity.demosFor(2)), /百格板/);
  const d5 = decimalActivity.generateQuestions(5);
  assert.ok(d5.every((q) => (q.visual.match(/tick-label/g) || []).length <= 3), 'D5 練習數線不應標出答案刻度');
  assert.ok(d5.some((q) => q.prompt.includes('應該落在哪一個位置')), 'D5 應有反向找位置題');
  for (let level = 1; level <= 8; level++) {
    const questions = decimalActivity.generateQuestions(level);
    assert.equal(questions.length, 12, `D${level} 應有 12 題`);
    const text = JSON.stringify(questions);
    if (level <= 6) assert.doesNotMatch(text, /千分|小數加法|小數減法|單位換算/, `D${level} 不應出現未定範圍`);
    assert.doesNotMatch(text.replace(/<[^>]+>/g, ' '), /\d+\.\d{3,}/, `D${level} 不應出現千分位小數`);
    for (const q of questions) {
      assert.ok(q.steps[0].options.some((o) => o.value === q.steps[0].answer), `D${level} 答案不在選項中`);
      assert.equal(new Set(q.steps[0].options.map((o) => o.value)).size, q.steps[0].options.length, `D${level} 出現重複選項`);
    }
  }
  for (const q of decimalActivity.generateQuestions(5)) {
    if (q.prompt.includes('記號是多少')) assert.match(q.visual, /class="marker"[^>]*>\?</, 'D5 練習數線記號不應直接顯示答案');
  }
  const d8Text = JSON.stringify(decimalActivity.generateQuestions(8)) + JSON.stringify(decimalActivity.demosFor(8));
  assert.doesNotMatch(d8Text, /hundred-board|百格板|10 數棒|1 數棒/, 'D8 不應使用百格板或數棒圖');
  assert.match(d8Text, /decimal-ruler/); assert.match(d8Text, /scale-visual/); assert.match(d8Text, /cup-visual/);
  const d6Large = decimalActivity.generateQuestions(6).filter((q) => /4\.9|3\.6/.test(q.prompt));
  for (const q of d6Large) assert.doesNotMatch(q.visual, /hundred-board/, 'D6 大數字比較不應堆滿百格板');
});

test('幾何 G1～G8 每關 12 題且範圍正確', () => {
  const geometryActivity = require(path.join(root, 'geometry.js'));
  for (let level = 1; level <= 8; level++) {
    const questions = geometryActivity.generateQuestions(level);
    assert.equal(questions.length, 12, `G${level} 應有 12 題`);
    assert.doesNotMatch(JSON.stringify(questions), /五邊形|六邊形|量角器|角度|銳角|鈍角|內角/, `G${level} 不應出現未定範圍`);
    if (level <= 4) assert.doesNotMatch(JSON.stringify(questions), /周長|面積|平方公分/, `G${level} 不應出現周長面積`);
    for (const q of questions) {
      assert.ok(q.steps[0].options.some((o) => o.value === q.steps[0].answer), `G${level} 答案不在選項中`);
      assert.equal(new Set(q.steps[0].options.map((o) => o.value)).size, q.steps[0].options.length, `G${level} 出現重複選項`);
      assert.equal(new Set(q.steps[0].options.map((o) => String(o.label))).size, q.steps[0].options.length, `G${level} 出現相同圖案選項（雙重正確）：${q.prompt}`);
      // 圖片選項題：題幹上方不能再放答案圖，否則不用思考、直接配對
      if (level <= 6 && !q.prompt.startsWith('左邊是') && q.steps[0].options.some((o) => String(o.label).includes('geo-svg'))) {
        assert.doesNotMatch(q.visual, /geo-svg/, `G${level} 圖片選項題洩答：${q.prompt}`);
      }
      // 正方形也是長方形／菱形，文字選項不能同時出現造成雙重正確
      if (q.steps[0].answer === '正方形') {
        const values = q.steps[0].options.map((o) => o.value);
        assert.ok(!values.includes('長方形') && !values.includes('菱形'), `G${level} 正方形題有雙重正確選項`);
      }
    }
    if (level >= 7) for (const q of questions) assert.match(q.visual, /geo-svg/, `G${level} 每題都要有圖案：${q.prompt}`);
    if (level === 8) assert.ok(questions.some(q => q.visual.includes('M28 50 L112 50')), '正方形水平對稱軸位置正確');
    if (level === 7) assert.ok(questions.filter(q => q.prompt.includes('L 形')).every(q => (q.visual.match(/geo-text/g)||[]).length >= 6), 'L 形每條外邊都有長度標示');
    if (level >= 5 && level <= 7) for (const q of questions) assert.doesNotMatch(q.prompt + q.visual, /\d×\d/, `G${level} 長寬應標在圖上，不用文字寫尺寸：${q.prompt}`);
    if (level === 8) assert.ok(questions.some(q => q.visual.includes('M28 50 L112 50')), '正方形水平對稱軸位置正確');
    if (level === 7) assert.ok(questions.filter(q => q.prompt.includes('L 形')).every(q => (q.visual.match(/geo-text/g)||[]).length >= 6), 'L 形每條外邊都有長度標示');
    if (level >= 5 && level <= 7) for (const q of questions) assert.doesNotMatch(q.prompt, /(^|，)(長|寬|邊長|每邊) \d|三邊是 \d/, `G${level} 長寬只標在圖上，題幹不重寫尺寸：${q.prompt}`);
    if (level === 8) for (const q of questions) for (const o of q.steps[0].options) {
      if (String(o.label).includes('geo-svg')) assert.ok(!q.visual.includes(String(o.label)), `G8 題幹圖洩答或與選項重複：${q.prompt}`);
    }
    const text = JSON.stringify(questions);
    assert.doesNotMatch(text, /幾個邊/, `G${level} 量詞應為幾條邊`);
    assert.doesNotMatch(text, /aria-label="(三角形|四邊形|五邊形|六邊形|長方形|正方形|圓形)"/, `G${level} aria-label 直接寫出圖形名稱洩答`);
  }
  assert.match(JSON.stringify(geometryActivity.generateQuestions(1)), /幾條邊/);
  // G1 圖片題不得有第二個正確圖形：全直線題的干擾圖都要有曲邊；閉合題的干擾圖都不能閉合
  const g1 = geometryActivity.generateQuestions(1);
  const straightQ = g1.find((q) => q.prompt.includes('全是直線'));
  assert.deepEqual(straightQ.steps[0].options.map((o) => o.value).sort(), ['curved', 'curvedQuad', 'oneCurve', 'triangle']);
  const closedQ = g1.find((q) => q.prompt.includes('閉合圖形'));
  assert.deepEqual(closedQ.steps[0].options.map((o) => o.value).sort(), ['cross', 'lines', 'open', 'triangle']);
  assert.doesNotMatch(JSON.stringify(g1), /aria-label="[^"]*(一樣長|平行|閉合)/, 'aria-label 不應寫出定義洩答');
  const g8 = geometryActivity.generateQuestions(8);
  const eqAxisQ = g8.find((q) => q.prompt.includes('等邊三角形有幾條對稱軸'));
  assert.equal((eqAxisQ.visual.match(/M[\d.]+ [\d.]+ L[\d.]+ [\d.]+/g) || []).length, 3, 'G8 等邊三角形應畫出 3 條對稱軸');
  assert.ok(eqAxisQ.visual.includes('M126.6 100.9 L37.4 50.1') && eqAxisQ.visual.includes('M13.4 100.9 L102.6 50.1'), 'G8 等邊三角形斜對稱軸應準確通過頂點與對邊中點');
  const g6 = geometryActivity.generateQuestions(6);
  const halfQ = g6.find((q) => q.prompt.includes('長方形的一半'));
  assert.match(halfQ.visual, /geo-dash/, 'G6 長方形一半應畫出分割斜線');
});

test('幾何 G1 第 8、9 題題型不同且多 seed 不重複', () => {
  global.CR = CR;
  delete require.cache[require.resolve(path.join(root, 'geometry.js'))];
  const geometryActivity = require(path.join(root, 'geometry.js'));
  for (let seed = 1; seed <= 100; seed++) {
    CR.setSeed('g1-q8q9-' + seed);
    const questions = geometryActivity.generateQuestions(1);
    assert.equal(questions.length, 12, 'G1 應有 12 題');
    // 第 8 題綜合判斷真正的三角形；第 9 題診斷曲邊為何不是三角形。
    assert.equal(questions[7].prompt, '哪一個是真正的三角形？');
    assert.equal(questions[8].prompt, '這個圖形不能叫三角形，是因為什麼？');
    assert.notEqual(questions[7].prompt, questions[8].prompt, 'G1 第 8、9 題題幹不可相同');
    assert.notEqual(questions[7].visual, questions[8].visual, 'G1 第 8、9 題提示不可相同');
    assert.match(questions[8].steps[0].answer, /彎的，不是直線/);
    assert.match(questions[8].visual, /geo-svg/, 'G1 第 9 題要有圖');
    assert.equal(new Set(questions.map((q) => q.prompt)).size, 12, 'G1 同輪題幹不可重複');
    for (const q of [questions[7], questions[8]]) {
      const values = q.steps[0].options.map((o) => o.value);
      assert.equal(new Set(values).size, values.length, `G1 選項重複：${q.prompt}`);
      assert.equal(values.filter((v) => v === q.steps[0].answer).length, 1, `G1 答案不唯一：${q.prompt}`);
    }
  }
  CR.setSeed(null);
});

test('完成畫面的下一關依單元註冊順序，單元最後一關沒有下一關', () => {
  assert.equal(CR.nextActivityFor(curriculum, 'cuisenaire-level12').id, 'cuisenaire-level16');
  assert.equal(CR.nextActivityFor(curriculum, 'cuisenaire-level21').id, 'cuisenaire-level13'); // 加法結束後接減法
  assert.equal(CR.nextActivityFor(curriculum, 'cuisenaire-level20'), null);
  assert.equal(CR.nextActivityFor(curriculum, 'cuisenaire-fraction1').id, 'cuisenaire-fraction2');
  assert.equal(CR.nextActivityFor(curriculum, 'cuisenaire-geometry8'), null);
  assert.equal(CR.nextActivityFor(curriculum, 'cuisenaire-free'), null);
  assert.equal(CR.nextActivityFor(curriculum, 'not-exist'), null);
  // 只要順著 next 走，每個單元都能走完所有計分活動且不重複。
  for (const module of curriculum.activeModules()) {
    const countable = curriculum.activitiesFor(module.id).filter((a) => a.countsTowardProgress);
    if (!countable.length) continue;
    let cursor = countable[0], seen = 0;
    while (cursor && seen <= countable.length) { seen++; cursor = CR.nextActivityFor(curriculum, cursor.id); }
    assert.equal(seen, countable.length, module.id);
  }
});

test('小數與幾何題目：每關 12 題、選項不重複、答案唯一', () => {
  global.MathCore = math;
  global.CR = CR;
  for (const [file, name] of [['decimal.js', 'decimal'], ['geometry.js', 'geometry']]) {
    delete require.cache[require.resolve(path.join(root, file))];
    const engine = require(path.join(root, file));
    for (let level = 1; level <= 8; level++) {
      for (let seed = 1; seed <= 30; seed++) {
        CR.setSeed(name + '-' + level + '-' + seed);
        const questions = engine.generateQuestions(level);
        assert.equal(questions.length, 12, `${name} ${level} 題數`);
        for (const q of questions) {
          assert.ok(q.prompt && q.steps.length >= 1);
          for (const step of q.steps) {
            if (step.interaction) continue;
            const values = step.options.map((o) => o.value);
            assert.equal(new Set(values).size, values.length, `${name} ${level} 選項重複 ${values}`);
            assert.equal(values.filter((v) => v === step.answer).length, 1, `${name} ${level} 答案不唯一`);
          }
        }
      }
    }
  }
  CR.setSeed(null);
});



test('分數小數幾何 26 關隨機出題：多 seed 檢查且題目有變化', () => {
  global.MathCore = math;
  global.CR = CR;
  const engines = [
    ['fraction.js', 10, 'F'],
    ['decimal.js', 8, 'D'],
    ['geometry.js', 8, 'G']
  ];
  for (const [file, levels, prefix] of engines) {
    delete require.cache[require.resolve(path.join(root, file))];
    const engine = require(path.join(root, file));
    for (let level = 1; level <= levels; level++) {
      const rounds = new Set();
      for (let seed = 1; seed <= 50; seed++) {
        CR.setSeed('random-' + prefix + level + '-' + seed);
        const questions = engine.generateQuestions(level);
        assert.equal(questions.length, 12, `${prefix}${level} 應有 12 題`);
        const signatures = questions.map((q) => q.prompt + '|' + q.visual + '|' + q.steps.map((st) => st.answer || st.interaction?.type).join(','));
        assert.equal(new Set(signatures).size, 12, `${prefix}${level} 同輪有完全重複題目`);
        rounds.add(signatures.join('||'));
        for (const q of questions) for (const step of q.steps) {
          if (step.interaction) continue;
          const values = step.options.map((o) => o.value);
          assert.equal(new Set(values).size, values.length, `${prefix}${level} 選項重複`);
          assert.equal(values.filter((v) => v === step.answer).length, 1, `${prefix}${level} 答案不唯一或不在選項`);
        }
      }
      assert.ok(rounds.size >= 45, `${prefix}${level} 不同 seed 題目變化不足：${rounds.size}/50`);
      CR.setSeed('random-' + prefix + level + '-1');
      const again = engine.generateQuestions(level).map((q) => q.prompt + q.visual).join('|');
      CR.setSeed('random-' + prefix + level + '-1');
      assert.equal(engine.generateQuestions(level).map((q) => q.prompt + q.visual).join('|'), again, `${prefix}${level} 同 seed 應可重現`);
    }
  }
  CR.setSeed(null);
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
    'cuisenaire-level4.html': /\.pair-row\{[^}]*--u:clamp\(13px,4vw,22px\)/,
    'cuisenaire-level6.html': /\.pair-row\{[^}]*--u:clamp\(9px,2\.55vw,20px\)/,
    'cuisenaire-level7.html': /\.pair-row\{[^}]*--u:clamp\(10px,3\.3vw,20px\)/,
    'cuisenaire-level10.html': /\.pair-row\{[^}]*--u:clamp\(8px,2\.6vw,14px\)/
  };
  for (const [file, pattern] of Object.entries(expected)) {
    assert.match(fs.readFileSync(path.join(root, file), 'utf8'), pattern, file);
  }
});

test('回饋訊息的分數以分子在上、分母在下顯示，不外露 HTML 程式碼', () => {
  const msg = { innerHTML: '', className: '' };
  const originalDocument = global.document;
  global.document = { getElementById: (id) => (id === 'msg' ? msg : null), querySelector: () => null };
  try {
    // fraction.js / decimal.js 傳入 say 的是 formatFractions 轉好的上下分數 span。
    CR.say('對了！全部 8 份，塗色 5 份，是 <span class="fraction-stack" aria-label="8 分之 5"><span class="num">5</span><span class="den">8</span></span>。', 'ok');
    assert.match(msg.innerHTML, /<span class="fraction-stack" aria-label="8 分之 5"><span class="num">5<\/span><span class="den">8<\/span><\/span>/);
    assert.doesNotMatch(msg.innerHTML, /&lt;span/);
    assert.equal(msg.className, 'msg ok');
    // 一般文字中的 <（比較大小）與其他標籤仍要跳脫，不能被當成 HTML。
    CR.say('對了！0.28 < 0.84。<b>不是標籤</b>', 'ok');
    assert.match(msg.innerHTML, /0\.28 &lt; 0\.84/);
    assert.doesNotMatch(msg.innerHTML, /<b>/);
  } finally {
    global.document = originalDocument;
  }
});

test('幾何標示圖形依標示長度等比例繪製（三角形、組合圖、比較圖）', () => {
  global.MathCore = math;
  global.CR = CR;
  delete require.cache[require.resolve(path.join(root, 'geometry.js'))];
  const geometryActivity = require(path.join(root, 'geometry.js'));
  let triangles = 0, combs = 0, compares = 0;
  const near = (a, b) => Math.abs(a - b) <= Math.max(0.04 * b, 0.15);
  for (let seed = 1; seed <= 60; seed++) {
    for (const level of [5, 6, 7]) {
      CR.setSeed('scale-' + level + '-' + seed);
      for (const q of geometryActivity.generateQuestions(level)) {
        const nums = [...q.visual.matchAll(/class="geo-text"[^>]*>(\d+)</g)].map((m) => Number(m[1]));
        if (q.prompt === '圖中三角形的周長是多少？' && nums.length === 3) {
          triangles++;
          const pts = q.visual.match(/<polygon points="([^"]+)"/)[1].split(' ').map((p) => p.split(',').map(Number));
          // 點序：頂點、右下、左下；標示在 SVG 中的順序：底邊、左邊、右邊。
          const labels = [nums[1], nums[2], nums[0]]; // 左邊、右邊、底邊
          const drawn = [
            Math.hypot(pts[0][0] - pts[2][0], pts[0][1] - pts[2][1]),
            Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]),
            Math.hypot(pts[1][0] - pts[2][0], pts[1][1] - pts[2][1])
          ];
          const scale = drawn[2] / labels[2];
          drawn.forEach((edge, i) => assert.ok(near(edge, labels[i] * scale),
            `三角形邊長比例不一致：標示 ${labels} 畫出 ${drawn.map((v) => v.toFixed(1))}`));
        } else if (q.prompt === '圖中拼起來的圖形，周長是多少？' && nums.length === 2) {
          combs++;
          const rect = q.visual.match(/<rect x="[\d.]+" y="[\d.]+" width="([\d.]+)" height="([\d.]+)"/);
          assert.ok(near(Number(rect[1]) / Number(rect[2]), nums[0] / nums[1]),
            `組合圖長寬比例不一致：標示 ${nums} 畫出 ${rect[1]}x${rect[2]}`);
        } else if (/哪一個周長比較長|哪一個面積比較大/.test(q.prompt) && nums.length === 3) {
          compares++;
          const rects = [...q.visual.matchAll(/<rect x="[\d.]+" y="[\d.]+" width="([\d.]+)" height="([\d.]+)"/g)];
          assert.equal(rects.length, 2);
          const [l, w, s] = nums;
          const rectW = Number(rects[0][1]), rectH = Number(rects[0][2]), squareSide = Number(rects[1][1]);
          assert.ok(near(rectW / rectH, l / w), `比較圖長方形比例不一致：標示 ${nums}`);
          assert.ok(near(squareSide / s, rectW / l), `比較圖兩圖比例尺不一致：標示 ${nums} 正方形邊 ${squareSide} 長方形寬 ${rectW}`);
        }
      }
    }
  }
  assert.ok(triangles > 0 && combs > 0 && compares > 0, `抽查題數不足 ${triangles}/${combs}/${compares}`);
  CR.setSeed(null);
});

test('先看看示範：D7借位順序、F8重疊圖、除法分鏡、L8湊十、幾何判斷依據', () => {
  const dec = require(path.join(root, 'decimal.js'));
  const d7 = JSON.stringify(dec.demosFor(7));
  assert.match(d7, /先拆.*百格板.*10 根 10 數棒|拆 1 塊百格板/);
  assert.match(d7, /1\.74/);
  const frac = require(path.join(root, 'fraction.js'));
  const f8 = JSON.stringify(frac.demosFor(8));
  assert.match(f8, /重疊/);
  for (const f of ['cuisenaire-division.html','cuisenaire-division2.html','cuisenaire-division3.html']) {
    const html = fs.readFileSync(path.join(root, f), 'utf8');
    assert.match(html, /餘數/); assert.match(html, /拆/);
  }
  assert.match(fs.readFileSync(path.join(root,'cuisenaire-level8.html'),'utf8'), /湊十法/);
  const geo = require(path.join(root, 'geometry.js'));
  const g4 = JSON.stringify(geo.demosFor(4));
  assert.match(g4, /正方形也是長方形/);
  const g7 = JSON.stringify(geo.demosFor(7));
  assert.match(g7, /27/);
});

test('先看看複查：面積模型雙色帶樣式有效、L8 答案不被裁切', () => {
  const css = fs.readFileSync(path.join(root, 'fraction.css'), 'utf8');
  assert.match(css, /^\.area-cell\.row-band\{/m);
  assert.doesNotMatch(css, /^"\.area-cell/m);
  const l8 = fs.readFileSync(path.join(root, 'cuisenaire-level8.html'), 'utf8');
  assert.match(l8, /\.pair-row\{--u:/);
  const l6 = fs.readFileSync(path.join(root, 'cuisenaire-level6.html'), 'utf8');
  assert.match(l6, /左邊對齊比長度/);
});

test('關卡14示範每列有數棒圖案', () => {
  const html = fs.readFileSync(path.join(root, 'cuisenaire-level14.html'), 'utf8');
  assert.match(html, /demoStoryboard/); assert.match(html, /挖空橘棒/); assert.match(html, /找回白棒/); assert.match(html, /makeRod10\('',true,false\)/);
});

test('先看看A批：D5/D6/D8、F3/F9/F10、乘法6/7/8示範', () => {
  const dec = fs.readFileSync(path.join(root, 'decimal.js'), 'utf8');
  assert.match(dec, /compareStage\(60,6/); assert.match(dec, /位值對齊/);
  assert.match(dec, /自己數格找 0\.7/); assert.match(dec, /numberLine\(0,100,70,false,\[0,50,100\]\)/);
  assert.match(dec, /3\.4 公分 = 34 毫米/); assert.match(dec, /0\.36 公斤 = 0\.36 × 1000 = 360 公克/);
  assert.match(dec, /0\.34 公升 = 0\.34 × 1000 = 340 毫升/);
  const fra = fs.readFileSync(path.join(root, 'fraction.js'), 'utf8');
  assert.match(fra, /用一半判斷/); assert.match(fra, /同分子比較/);
  assert.match(fra, /每一個人分到的量/); assert.match(fra, /為什麼要把右邊的數上下翻/);
  assert.match(fra, /整數和分數分開乘是錯的/); assert.match(fra, /3\/2 × 5\/2 = 15\/4/);
  for (const [file, base] of [['cuisenaire-mul5.html',6],['cuisenaire-mul6.html',7],['cuisenaire-mul7.html',8]]) {
    const html = fs.readFileSync(path.join(root, file), 'utf8');
    assert.match(html, new RegExp('每根 ' + base + ' 棒是黃色 5 加'));
    assert.doesNotMatch(html, /連加：/);
    // 拆解說明要展開在被點的那一列正下方，不能只放在整張表最下面（手機上看不到）
    assert.match(html, /if\(sel===i\)h\+='<div class="info">'\+infoText\(i\)/);
    assert.match(html, new RegExp('n>1&&n!==' + base));
  }
  // 「3/8 < 5/8」的 < 不能把後面的分數誤判成標籤而漏轉上下分數
  const fracAct = require(path.join(root, 'fraction.js'));
  const lt = fracAct._test.formatFractions('<div>3/8 < 5/8。</div>');
  assert.equal((lt.match(/fraction-stack/g) || []).length, 2);
  assert.doesNotMatch(lt.replace(/<\/?[a-zA-Z][^>]*>/g, ''), /\d+\/\d+/);
  // D8 量杯刻度要有數字標籤，水位說明不能宣稱對齊不存在的 0.34 刻度
  assert.match(dec, /cup-mark-label/);
  assert.doesNotMatch(dec, /水位到 0\.34 公升的刻度/);
});


test('先看看B+C批：重組圖、操作示範、找法、位值中間步、不借位判斷、G8補完整', () => {
  const read = f => fs.readFileSync(path.join(root, f), 'utf8');
  assert.match(read('cuisenaire-level12.html'), /10 個一換成 1 根橘棒/);
  assert.match(read('cuisenaire-level12.html'), /class="regroup"/);
  assert.match(read('cuisenaire-level21.html'), /regroupOnes/);
  assert.match(read('cuisenaire-level21.html'), /10 根橘棒換成 1 塊百格板/);
  const l2 = read('cuisenaire-level2.html');
  for (const t of ['拖曳排序','插入','補缺']) assert.match(l2, new RegExp(t));
  const l5 = read('cuisenaire-level5.html');
  assert.match(l5, /\[4,5,6,7,8,9,10\]/);
  assert.match(l5, /找法，一步一步來/);
  assert.doesNotMatch(l5, /pairs\.forEach\(function\(p\)\{\s*h\+='<span class="found-item">/);
  assert.match(read('cuisenaire-level7.html'), /\[4,5\],\[4,6\]/);
  for (const f of ['cuisenaire-level10.html','cuisenaire-level11.html','cuisenaire-level16.html'])
    assert.match(read(f), /個十.*就是|個百.*也就是/);
  for (const f of ['cuisenaire-level15.html','cuisenaire-level19.html']) {
    assert.match(read(f), /不用借位/);
    assert.match(read(f), /分位減/);
  }
  const geo = read('geometry.js');
  assert.doesNotMatch(geo, /symExample\('heart'\)/);
  assert.match(geo, /一般平行四邊形沒有對稱軸/);
  assert.match(geo, /補另一半/);
  assert.match(geo, /等邊三角形有 3 條對稱軸/);
});

test('全面檢查修正迴歸', () => {
  const readF = f => fs.readFileSync(path.join(root, f), 'utf8');
  // 分數：F7假分數選項、F5/F6未約分、F2/F4示範補齊
  const fr = readF('fraction.js');
  assert.match(fr, /rawFractionOptions/);
  assert.match(fr, /單位分數個數/);
  assert.match(fr, /同乘/);
  // 除法：不洩商、不變形、不公布餘數
  for (const f of ['cuisenaire-division2.html','cuisenaire-division3.html','cuisenaire-division.html']) {
    const h = readF(f);
    assert.doesNotMatch(h, /每人最多只能分/);
    assert.doesNotMatch(h, /記得加.*餘數/);
  }
  // 乘法：列內展開、干擾項同倍數
  for (let i=1;i<=10;i++) assert.match(readF('cuisenaire-mul'+i+'.html'), /sel===i/);
  assert.match(readF('cuisenaire-mul9.html'), /eleven/);
  // 加減：L9不洩答、L14分鏡隨組、L20保證借位
  assert.doesNotMatch(readF('cuisenaire-level9.html'), /需要 \d+ 根橘棒/);
  assert.match(readF('cuisenaire-level14.html'), /demoStoryboard\(DEMOS\[sel\]\)/);
  assert.match(readF('cuisenaire-level20.html'), /to<bo \|\| tt<bt/);
  // 小數幾何：G8一般平行四邊形、無斜斜的定義、D8細刻度
  const geo = readF('geometry.js');
  assert.match(geo, /一般平行四邊形沒有對稱軸/);
  assert.doesNotMatch(geo, /斜斜的/);
  assert.match(readF('decimal.js'), /cup-tick/);
});

test('關卡18：10根橘棒只挖橘棒、個位自己想', () => {
  const html = fs.readFileSync(path.join(root, 'cuisenaire-level18.html'), 'utf8');
  assert.match(html, /100 是 10 根橘/);
  assert.match(html, /個位自己想/);
  assert.match(html, /40 − 7 ＝ 33/);
  assert.match(html, /data-hollow-tens/);
  assert.doesNotMatch(html, /data-hollow-ones|hollowOnes|白 1|白色 1|9 根橘/);
  assert.match(html, /q\.phase='hollow';q\.hollowTens=Array\(10\)\.fill\(false\)/);
  assert.match(html, /hollowCount\(q\.hollowTens\)===q\.bt/);
  assert.match(html, /for\(var i=0;i<10;i\+\+\)h\+=tenRod\(i>=10-takenTens\)/);
  assert.match(html, /storyboard/);
  assert.doesNotMatch(html, /多扣|找零|補到整十|加回來/);
  // 答案正確性：挖 bt 根剩 t=10-bt 根是 t*10，再減個位 bo = 100-b
  for (let b = 11; b <= 99; b++) {
    if (b % 10 === 0) continue;
    const t = 10 - Math.floor(b / 10);
    assert.equal(t * 10 - (b % 10), 100 - b);
  }
});

test('關卡22用加法算減法：兩段跳躍和等於差', () => {
  const html = fs.readFileSync(path.join(root, 'cuisenaire-level22.html'), 'utf8');
  assert.match(html, /36\+4=40/);
  assert.match(html, /40\+34=74/);
  assert.match(html, /4\+34=38/);
  assert.match(html, /numberLine/);
  // 註冊在減法組、關卡18之後，首頁計分總數 61
  const sub = curriculum.activitiesFor('addsub').filter((a) => a.group === 'sub');
  const ids = sub.map((a) => a.id);
  assert.equal(ids[ids.indexOf('cuisenaire-level18') + 1], 'cuisenaire-level22');
  assert.equal(curriculum.countableActivities().length, 61);
  const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(index, /curriculum\.js\?v=14/);
  // 每題兩段和 = 差：減數個位非 0、需借位時第一段到整十
  for (let b = 12; b <= 88; b++) {
    if (b % 10 === 0) continue;
    for (let a = b + 1; a <= 99; a++) {
      const mid = Math.ceil(b / 10) * 10;
      const j1 = mid - b, j2 = a - mid;
      assert.equal(j1 + j2, a - b, `${a}-${b}`);
      assert.ok(j1 >= 1 && j1 <= 9, `${a}-${b} 第一段`);
    }
  }
});

test('關卡17錢幣找零：橘色10元白色1元、付整十拿找零', () => {
  const html = fs.readFileSync(path.join(root, 'cuisenaire-level17.html'), 'utf8');
  // 10 元橘色、1 元白色，圓幣標數字，不用 50 元幣
  assert.match(html, /\.coin10\{[^}]*background:#fb8c00/);
  assert.match(html, /\.coin1\{[^}]*background:#f5f5f5/);
  assert.match(html, /border-radius:50%/);
  assert.match(html, /aria-label="橘色 10 元">10/);
  assert.match(html, /aria-label="白色 1 元">1/);
  assert.doesNotMatch(html, /coin50|50 元硬幣|50元幣/);
  // 示範分鏡 73−48
  assert.match(html, /7 個橘色 10 元＋3 個白色 1 元/);
  assert.match(html, /付 5 個橘色 10 元/); assert.doesNotMatch(html, /DEMOS|pair-row/); assert.match(html, /關卡幫你算/);
  assert.match(html, /老闆找 2 個白色 1 元/);
  assert.match(html, /先算 73 − 50 ＝ 23/);
  assert.match(html, /再算 23 ＋ 2 ＝ 25。所以 73 − 48 ＝ 25/);
  // 三步分開：先多減選剩額 → 領找零 → 加法選答案，不出現合併算式
  assert.doesNotMatch(html, /73\s*−\s*50\s*[+＋]\s*2/);
  assert.doesNotMatch(html, /−'\+q\.ru\+' \+/);
  assert.doesNotMatch(html, /ansStr|buildC/);
  assert.ok(html.indexOf('④ 先算多減完剩多少') < html.indexOf('⑤ 再領老闆的找零'), '示範先多減再領找零');
  assert.ok(html.indexOf('⑤ 再領老闆的找零') < html.indexOf('⑥ 最後做加法'), '示範領找零再加法');
  assert.match(html, /q\.phase='subtract'/); assert.match(html, /q\.phase='change'/); assert.match(html, /q\.phase='add'/);
  assert.match(html, /q\.mid=q\.a-q\.ru/);
  assert.match(html, /第一步：先多減完/); assert.match(html, /第二步：領找零/); assert.match(html, /第三步：做加法/);
  // 練習自己點付錢、點找零，點錯可恢復；只有最後選答案錯才扣愛心
  assert.match(html, /data-pay=/);
  assert.match(html, /data-change=/);
  assert.match(html, /q\.paid\[i\]=!q\.paid\[i\]/);
  assert.match(html, /Array\(q\.d\)/); assert.doesNotMatch(html, /changeDone|拿好了/);
  assert.match(html, /paidCount\(q\)===q\.payT/);
  assert.match(html, /changeCount\(q\)===q\.d/);
  // 金額正確性：付整十 ru、找零 d=ru-b、剩 a-ru+d=a-b，錢包夠付
  for (let a = 21; a <= 99; a++) {
    for (let b = 11; b <= 89; b++) {
      if (a <= b || (a % 10) >= (b % 10)) continue;
      const d = 10 - (b % 10), ru = b + d;
      if (a - ru < 0) continue;
      assert.equal(ru % 10, 0, `${a}-${b} 付整十`);
      assert.equal(ru - b, d, `${a}-${b} 找零`);
      assert.ok(Math.floor(a / 10) >= ru / 10, `${a}-${b} 10元夠付`);
      assert.equal((a - ru) + d, a - b, `${a}-${b} 答案`);
      const walletLeft = (Math.floor(a / 10) - ru / 10) * 10 + (a % 10) + d;
      assert.equal(walletLeft, a - b, `${a}-${b} 錢包剩餘`);
    }
  }
});


test('rods.js 共用數棒元件與流程 helper 行為不變', () => {
  global.CR = CR;
  global.shuffle = CR.shuffle;
  global.say = CR.say;
  const Rods = require(path.join(root, 'rods.js'));
  assert.equal(Rods.colors[10], '#fb8c00');
  assert.equal(Rods.names[1], '白');
  assert.equal(
    Rods.rod(3, { textColor: true }),
    '<span class="rod" style="--c:#7ed957;--t:#1a1a1a" aria-label="淺綠棒 3">' +
      '<span class="cell"></span><span class="cell"></span><span class="cell"></span></span>');
  assert.equal(Rods.rod(2, { aria: null }).includes('aria-label'), false);
  assert.equal(Rods.starsText(2), '★★☆');
  assert.match(Rods.goButton(), /id="go"/);
  assert.match(Rods.endButtons('回去看示範', 'ㄏㄨㄟˊ', 'Back', true, true), /type="button" class="btn main" id="again"/);
  CR.setSeed('rods-test');
  const opts = Rods.multipleOptions(42, 7);
  assert.equal(opts.length, 4);
  assert.ok(opts.includes(42));
  assert.ok(opts.every((v) => v % 7 === 0));
  CR.setSeed(null);
  const qs = Rods.makeRoundQuestions(['A', 'B'], (code, prev) => ({ code, ans: prev + 1 }), 'ans');
  assert.deepEqual(qs.map((q) => q.ans), [1, 2]);
  const rodsCss = fs.readFileSync(path.join(root, 'rods.css'), 'utf8');
  assert.match(rodsCss, /@keyframes sh/);
  assert.match(rodsCss, /\.pair-row\[aria-pressed="true"\]/);
});

test('易懂A級修正：小數分數選項純文字、頁首收合、提醒黏底', () => {
  const dec = fs.readFileSync(path.join(root, 'decimal.js'), 'utf8');
  assert.match(dec, /plainFrac/);
  const css = fs.readFileSync(path.join(root, 'common.css'), 'utf8');
  assert.match(css, /body\.is-practice/);
  assert.match(css, /position:sticky/);
  const geo = fs.readFileSync(path.join(root, 'geometry.js'), 'utf8');
  assert.doesNotMatch(geo, /再看一次圖形的邊/);
  const l9 = fs.readFileSync(path.join(root, 'cuisenaire-level9.html'), 'utf8');
  assert.doesNotMatch(l9, /ㄔㄥˊ ㄙㄜˋ/);
});

test('易懂BC：注音引擎與點選選項', () => {
  const common = fs.readFileSync(path.join(root,'common.js'),'utf8');
  assert.match(common, /zhuyinHTML/); assert.match(common, /annotateZhuyin/);
  assert.match(CR.zhuyinHTML('數一數'), /ㄕㄨˇ/);
  assert.match(CR.zhuyinHTML('一個'), /ㄧˊ/);
  const frac = fs.readFileSync(path.join(root,'fraction.js'),'utf8'); assert.doesNotMatch(frac, /答案拖到這裡/);
  const rods = fs.readFileSync(path.join(root,'rods.js'),'utf8'); assert.match(rods, /softMiss/);
});

test('顏色：十位橘#fb8c00、百位黃#eab308，無深橘深黃', () => {
  const files = fs.readdirSync(root).filter(f => /\.(html|css|js)$/.test(f));
  for (const f of files) {
    const c = fs.readFileSync(path.join(root, f), 'utf8');
    assert.doesNotMatch(c, /#c2410c|#a16207|#e58a2e/i, f);
  }
  assert.match(fs.readFileSync(path.join(root,'rods.css'),'utf8'), /\.tens\{color:#fb8c00\}/);
  assert.match(fs.readFileSync(path.join(root,'rods.css'),'utf8'), /\.hundreds\{color:#eab308/);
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
