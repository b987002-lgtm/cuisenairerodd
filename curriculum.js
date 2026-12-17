/* 積木玩數學：單一課程註冊表。
   首頁、進度統計與未來新單元都從這裡讀取活動資料，避免同一活動在多處重複定義。
   既有活動的 id 必須維持為原檔名（不含 .html），因為它同時是 localStorage 進度鍵。 */
var CURRICULUM = (function () {
  'use strict';

  var modules = [
    {
      id: 'addsub', status: 'active', icon: '±',
      titleZh: '加法與減法', subtitleZh: '加法、減法與數棒基礎',
      panelLabel: '加法與減法關卡',
      groups: [
        { id: 'base', name: '基礎', color: 'var(--c-base)' },
        { id: 'add', name: '加法', color: 'var(--c-add)' },
        { id: 'sub', name: '減法', color: 'var(--c-sub)' }
      ]
    },
    {
      id: 'mul', status: 'active', icon: '×',
      titleZh: '乘法', subtitleZh: '一組一組來數',
      panelLabel: '乘法關卡',
      groups: [
        { id: 'mul-base', name: '基礎乘法', color: 'var(--c-mul)' },
        { id: 'mul-adv', name: '進階乘法', color: 'var(--c-mul)' }
      ]
    },
    {
      id: 'div', status: 'active', icon: '÷',
      titleZh: '除法', subtitleZh: '分一分、看一看',
      panelLabel: '除法關卡',
      groups: [
        { id: 'div-base', name: '平均分配', color: 'var(--c-div)' }
      ]
    },
        {
      id: 'fraction', status: 'active', icon: '½',
      titleZh: '分數', subtitleZh: '一個整體，平均分',
      panelLabel: '分數關卡',
      groups: [
        { id: 'fraction-whole', name: '認識分數', color: 'var(--c-fraction, #c65d8f)' },
        { id: 'fraction-compare', name: '比較與等值', color: 'var(--c-fraction, #c65d8f)' },
        { id: 'fraction-operations', name: '同分母加減', color: 'var(--c-fraction, #c65d8f)' },
        { id: 'fraction-advanced', name: '帶分數與乘除', color: 'var(--c-fraction, #c65d8f)' }
      ]
    },
    {
      id: 'decimal', status: 'active', icon: '0.1',
      titleZh: '小數', subtitleZh: '百格板、10 數棒與 1 數棒',
      panelLabel: '小數關卡',
      groups: [
        { id: 'decimal-recognize', name: '認識小數', color: 'var(--c-decimal, #2f7fb8)' },
        { id: 'decimal-place-value', name: '位值與數線', color: 'var(--c-decimal, #2f7fb8)' },
        { id: 'decimal-compare', name: '比較與排序', color: 'var(--c-decimal, #2f7fb8)' },
        { id: 'decimal-operations', name: '小數加減', color: 'var(--c-decimal, #2f7fb8)' },
        { id: 'decimal-applications', name: '生活應用', color: 'var(--c-decimal, #2f7fb8)' }
      ]
    },
    {
      id: 'geometry', status: 'active', icon: '△',
      titleZh: '簡單幾何', subtitleZh: '認識圖形與分類',
      panelLabel: '幾何關卡',
      groups: [
        { id: 'geometry-shapes', name: '形狀與性質', color: 'var(--c-geometry, #7a68b8)' },
        { id: 'geometry-measure', name: '周長與面積', color: 'var(--c-geometry, #7a68b8)' },
        { id: 'geometry-transform', name: '拼圖與對稱', color: 'var(--c-geometry, #7a68b8)' }
      ]
    },
    {
      id: 'free', status: 'active', icon: '▦',
      titleZh: '自由排列', subtitleZh: '自己拿積木排排看',
      panelLabel: '自由排列區',
      groups: [
        { id: 'free-build', name: '自由玩', color: 'var(--accent)' }
      ]
    },
  ];

  function activity(module, group, number, file, titleZh, titleEn, skills) {
    return {
      id: file.replace(/\.html$/, ''),
      module: module,
      group: group,
      number: number,
      file: file,
      titleZh: titleZh,
      titleEn: titleEn,
      skills: skills || [],
      countsTowardProgress: true
    };
  }

  var activities = [
    activity('addsub', 'base', 1, 'cuisenaire-level1.html', '認識數棒', 'Meet the Rods', ['rod.value']),
    activity('addsub', 'base', 2, 'cuisenaire-level2.html', '排列數棒', 'Order the Rods', ['rod.order']),
    activity('addsub', 'base', 3, 'cuisenaire-level3.html', '找好朋友（10）', 'Friends that Make 10', ['number.make-10']),
    activity('addsub', 'base', 4, 'cuisenaire-level4.html', '黃棒加幾', 'Yellow Rod Plus How Many', ['number.decompose-5']),
    activity('addsub', 'base', 5, 'cuisenaire-level5.html', '兩根組合成', 'Make It with Two Rods', ['number.compose']),
    activity('addsub', 'base', 6, 'cuisenaire-level6.html', '找出缺少的數棒', 'Find the Missing Rod', ['number.missing-part']),

    activity('addsub', 'add', 7, 'cuisenaire-level7.html', '10 以內加法', 'Addition within 10', ['addition.within-10']),
    activity('addsub', 'add', 8, 'cuisenaire-level8.html', '跨十加法', 'Addition across 10', ['addition.across-10']),
    activity('addsub', 'add', 9, 'cuisenaire-level9.html', '橘色十棒到 100', 'Orange Tens to 100', ['place-value.tens']),
    activity('addsub', 'add', 10, 'cuisenaire-level10.html', '十的加法', 'Adding Tens', ['addition.tens']),
    activity('addsub', 'add', 11, 'cuisenaire-level11.html', '兩位數加法', 'Two-digit Addition', ['addition.two-digit']),
    activity('addsub', 'add', 12, 'cuisenaire-level12.html', '兩位數加法（進位）', 'Two-digit Addition (Carry)', ['addition.carry']),
    activity('addsub', 'add', 16, 'cuisenaire-level16.html', '三位數加法', 'Three-digit Addition', ['addition.three-digit']),
    activity('addsub', 'add', 21, 'cuisenaire-level21.html', '三位數加法（雙進位）', 'Three-digit Addition (Double Carry)', ['addition.three-digit', 'addition.double-carry']),

    activity('addsub', 'sub', 13, 'cuisenaire-level13.html', '10 的減法', 'Subtracting from 10', ['subtraction.from-10']),
    activity('addsub', 'sub', 14, 'cuisenaire-level14.html', '十幾減幾（破十法）', 'Teen Minus One-digit', ['subtraction.break-10']),
    activity('addsub', 'sub', 15, 'cuisenaire-level15.html', '兩位數減法', 'Two-digit Subtraction', ['subtraction.two-digit']),
    activity('addsub', 'sub', 17, 'cuisenaire-level17.html', '兩位數減法（找零法）', 'Two-digit Subtraction (Change)', ['subtraction.change-method']),
    activity('addsub', 'sub', 18, 'cuisenaire-level18.html', '100 減兩位數', '100 Minus Two-digit', ['subtraction.from-100']),
    activity('addsub', 'sub', 22, 'cuisenaire-level22.html', '兩位數減法（用加法算）', 'Two-digit Subtraction by Adding', ['subtraction.two-digit', 'subtraction.count-up']),
    activity('addsub', 'sub', 19, 'cuisenaire-level19.html', '三位數減法', 'Three-digit Subtraction', ['subtraction.three-digit']),
    activity('addsub', 'sub', 20, 'cuisenaire-level20.html', '三位數減法（借位）', 'Three-digit Subtraction (Borrow)', ['subtraction.borrow']),

    activity('fraction', 'fraction-whole', 1, 'cuisenaire-fraction1.html', '圓形與方塊平均分', 'Equal Parts: Circles and Squares', ['fraction.equal-parts']),
    activity('fraction', 'fraction-whole', 2, 'cuisenaire-fraction2.html', '認識完整分數', 'Recognizing Whole Fractions', ['fraction.recognize', 'fraction.parts']),
    activity('fraction', 'fraction-compare', 3, 'cuisenaire-fraction3.html', '比較分數', 'Comparing Fractions', ['fraction.compare']),
    activity('fraction', 'fraction-compare', 4, 'cuisenaire-fraction4.html', '等值分數', 'Equivalent Fractions', ['fraction.equivalent']),
    activity('fraction', 'fraction-operations', 5, 'cuisenaire-fraction5.html', '同分母加法', 'Adding Fractions', ['fraction.add-same-denominator']),
    activity('fraction', 'fraction-operations', 6, 'cuisenaire-fraction6.html', '同分母減法', 'Subtracting Fractions', ['fraction.subtract-same-denominator']),
    activity('fraction', 'fraction-advanced', 7, 'cuisenaire-fraction7.html', '認識帶分數', 'Mixed Numbers', ['fraction.mixed']),
    activity('fraction', 'fraction-advanced', 8, 'cuisenaire-fraction8.html', '分數乘法', 'Multiplying Fractions', ['fraction.multiply']),
    activity('fraction', 'fraction-advanced', 9, 'cuisenaire-fraction9.html', '分數除法', 'Dividing Fractions', ['fraction.divide']),
    activity('fraction', 'fraction-advanced', 10, 'cuisenaire-fraction10.html', '帶分數乘除綜合', 'Mixed Number Operations', ['fraction.mixed-operations']),
    activity('decimal', 'decimal-recognize', 1, 'cuisenaire-decimal1.html', '認識 0.1：10 數棒', 'Tenths with Ten Rods', ['decimal.tenths']),
    activity('decimal', 'decimal-recognize', 2, 'cuisenaire-decimal2.html', '認識 0.01：1 數棒', 'Hundredths with One Rods', ['decimal.hundredths']),
    activity('decimal', 'decimal-recognize', 3, 'cuisenaire-decimal3.html', '讀寫完整小數', 'Reading and Writing Decimals', ['decimal.read-write']),
    activity('decimal', 'decimal-place-value', 4, 'cuisenaire-decimal4.html', '位值與小數的組成', 'Place Value and Composition', ['decimal.place-value']),
    activity('decimal', 'decimal-place-value', 5, 'cuisenaire-decimal5.html', '小數數線', 'Decimals on a Number Line', ['decimal.number-line']),
    activity('decimal', 'decimal-compare', 6, 'cuisenaire-decimal6.html', '比較與排序', 'Comparing and Ordering Decimals', ['decimal.compare']),
    activity('decimal', 'decimal-operations', 7, 'cuisenaire-decimal7.html', '小數加減', 'Adding and Subtracting Decimals', ['decimal.add-subtract']),
    activity('decimal', 'decimal-applications', 8, 'cuisenaire-decimal8.html', '生活中的小數與單位換算', 'Decimals in Daily Life', ['decimal.units']),
    activity('geometry', 'geometry-shapes', 1, 'cuisenaire-geometry1.html', '何謂三角形', 'What Is a Triangle?', ['geometry.shapes']),
    activity('geometry', 'geometry-shapes', 2, 'cuisenaire-geometry2.html', '三角形分類', 'Classifying Triangles', ['geometry.parts']),
    activity('geometry', 'geometry-shapes', 3, 'cuisenaire-geometry3.html', '四邊形的邊與平行', 'Quadrilateral Sides and Parallel Lines', ['geometry.lines']),
    activity('geometry', 'geometry-shapes', 4, 'cuisenaire-geometry4.html', '四邊形分類', 'Classifying Quadrilaterals', ['geometry.classify']),
    activity('geometry', 'geometry-measure', 5, 'cuisenaire-geometry5.html', '周長', 'Perimeter', ['geometry.perimeter']),
    activity('geometry', 'geometry-measure', 6, 'cuisenaire-geometry6.html', '面積', 'Area', ['geometry.area']),
    activity('geometry', 'geometry-transform', 7, 'cuisenaire-geometry7.html', '組合與分解', 'Combining and Decomposing', ['geometry.combine']),
    activity('geometry', 'geometry-transform', 8, 'cuisenaire-geometry8.html', '對稱', 'Symmetry', ['geometry.symmetry']),
    activity('mul', 'mul-base', 1, 'cuisenaire-mul1.html', '2 的乘法', 'Times 2', ['multiplication.times-2']),
    activity('mul', 'mul-base', 2, 'cuisenaire-mul2.html', '5 的乘法', 'Times 5', ['multiplication.times-5']),
    activity('mul', 'mul-base', 3, 'cuisenaire-mul3.html', '3 的乘法', 'Times 3', ['multiplication.times-3']),
    activity('mul', 'mul-base', 4, 'cuisenaire-mul4.html', '4 的乘法', 'Times 4', ['multiplication.times-4']),
    activity('mul', 'mul-base', 5, 'cuisenaire-mul5.html', '6 的乘法', 'Times 6', ['multiplication.times-6']),
    activity('mul', 'mul-base', 6, 'cuisenaire-mul6.html', '7 的乘法', 'Times 7', ['multiplication.times-7']),
    activity('mul', 'mul-base', 7, 'cuisenaire-mul7.html', '8 的乘法', 'Times 8', ['multiplication.times-8']),
    activity('mul', 'mul-base', 8, 'cuisenaire-mul8.html', '9 的乘法', 'Times 9', ['multiplication.times-9']),
    activity('mul', 'mul-adv', 9, 'cuisenaire-mul9.html', '11 的乘法', 'Times 11', ['multiplication.times-11']),
    activity('mul', 'mul-adv', 10, 'cuisenaire-mul10.html', '十幾的乘法', 'Teen Numbers', ['multiplication.teen']),

    activity('div', 'div-base', 1, 'cuisenaire-division2.html', '2 的除法（平分成兩半）', 'Divide by 2', ['division.by-2']),
    activity('div', 'div-base', 2, 'cuisenaire-division.html', '4 的除法（分給 4 人）', 'Divide by 4', ['division.by-4']),
    activity('div', 'div-base', 3, 'cuisenaire-division3.html', '3 的除法（分給 3 人）', 'Divide by 3', ['division.by-3']),

    {
      id: 'cuisenaire-free', module: 'free', group: 'free-build', number: null,
      file: 'cuisenaire-free.html', titleZh: '自由排列區', titleEn: 'Free Build Area',
      skills: ['place-value.free-build'], countsTowardProgress: false,
      cardLabel: '沒有題目、不計分'
    }
  ];

  function moduleById(id) {
    for (var i = 0; i < modules.length; i++) if (modules[i].id === id) return modules[i];
    return null;
  }

  function activeModules() {
    return modules.filter(function (module) { return module.status === 'active'; });
  }

  function activitiesFor(moduleId) {
    return activities.filter(function (item) { return item.module === moduleId; });
  }

  function activityById(id) {
    for (var i = 0; i < activities.length; i++) if (activities[i].id === id) return activities[i];
    return null;
  }

  function countableActivities() {
    return activities.filter(function (item) { return item.countsTowardProgress; });
  }

  return {
    version: 1,
    modules: modules,
    activities: activities,
    moduleById: moduleById,
    activeModules: activeModules,
    activitiesFor: activitiesFor,
    activityById: activityById,
    countableActivities: countableActivities
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = CURRICULUM;
