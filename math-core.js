/* 積木玩數學：未來分數、小數、幾何活動共用的純數學邏輯。
   這裡不操作 DOM，方便用 Node.js 直接測試；畫面元件只負責呈現與互動。 */
var MathCore = (function () {
  'use strict';

  function assertInteger(value, name) {
    if (!Number.isInteger(value)) throw new TypeError(name + ' 必須是整數');
  }

  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { var t = a % b; a = b; b = t; }
    return a || 1;
  }

  /* 分數一律以整數分子／分母保存，比較時交叉相乘，避免浮點誤差。 */
  function fraction(numerator, denominator) {
    assertInteger(numerator, '分子');
    assertInteger(denominator, '分母');
    if (denominator === 0) throw new RangeError('分母不能是 0');
    if (denominator < 0) { numerator = -numerator; denominator = -denominator; }
    var divisor = gcd(numerator, denominator);
    return { numerator: numerator / divisor, denominator: denominator / divisor };
  }

  function addFractions(a, b) {
    return fraction(
      a.numerator * b.denominator + b.numerator * a.denominator,
      a.denominator * b.denominator
    );
  }

  function subtractFractions(a, b) {
    return addFractions(a, fraction(-b.numerator, b.denominator));
  }

  function multiplyFractions(a, b) {
    return fraction(a.numerator * b.numerator, a.denominator * b.denominator);
  }

  function divideFractions(a, b) {
    if (b.numerator === 0) throw new RangeError('除數不能是 0');
    return fraction(a.numerator * b.denominator, a.denominator * b.numerator);
  }

  function compareFractions(a, b) {
    var left = a.numerator * b.denominator;
    var right = b.numerator * a.denominator;
    return left < right ? -1 : left > right ? 1 : 0;
  }

  function fractionsEqual(a, b) { return compareFractions(a, b) === 0; }

  function mixedFraction(value) {
    var normalized = fraction(value.numerator, value.denominator);
    var sign = normalized.numerator < 0 ? -1 : 1;
    var absolute = Math.abs(normalized.numerator);
    return {
      sign: sign,
      whole: Math.floor(absolute / normalized.denominator),
      numerator: absolute % normalized.denominator,
      denominator: normalized.denominator
    };
  }

  /* 小數一律以「百分之一」為內部單位保存：0.37 保存為 37。
     一位小數也使用同一單位（0.3 = 30），加減與比較都只做整數運算。 */
  function decimalFromHundredths(hundredths) {
    assertInteger(hundredths, '小數的百分之一單位');
    return { hundredths: hundredths };
  }

  function decimalFromTenths(tenths) {
    assertInteger(tenths, '小數的十分之一單位');
    return { hundredths: tenths * 10 };
  }

  function decimalFromFraction(value) {
    var normalized = fraction(value.numerator, value.denominator);
    var scaled = normalized.numerator * 100;
    if (scaled % normalized.denominator !== 0) {
      throw new RangeError('這個分數不能精確表示到百分位');
    }
    return { hundredths: scaled / normalized.denominator };
  }

  function addDecimals(a, b) { return { hundredths: a.hundredths + b.hundredths }; }
  function subtractDecimals(a, b) { return { hundredths: a.hundredths - b.hundredths }; }
  function compareDecimals(a, b) {
    return a.hundredths < b.hundredths ? -1 : a.hundredths > b.hundredths ? 1 : 0;
  }

  function formatDecimal(value, options) {
    var hundredths = value.hundredths;
    assertInteger(hundredths, '小數的百分之一單位');
    var sign = hundredths < 0 ? '-' : '';
    var absolute = Math.abs(hundredths);
    var whole = Math.floor(absolute / 100);
    var fractionPart = String(absolute % 100).padStart(2, '0');
    if (!options || options.trimTrailingZeros !== false) fractionPart = fractionPart.replace(/0+$/, '');
    return sign + whole + (fractionPart ? '.' + fractionPart : '');
  }

  function decimalParts(value) {
    var hundredths = value.hundredths;
    assertInteger(hundredths, '小數的百分之一單位');
    var absolute = Math.abs(hundredths);
    return {
      sign: hundredths < 0 ? -1 : 1,
      ones: Math.floor(absolute / 100),
      tenths: Math.floor((absolute % 100) / 10),
      hundredths: absolute % 10
    };
  }

  /* 幾何初期使用整數格點。面積可用 shoelace 公式；
     周長只接受水平／垂直邊，避免在簡單幾何階段默默計算斜邊長。 */
  function validatePolygon(points) {
    if (!Array.isArray(points) || points.length < 3) throw new TypeError('多邊形至少需要 3 個頂點');
    points.forEach(function (point, index) {
      if (!point || !Number.isInteger(point.x) || !Number.isInteger(point.y)) {
        throw new TypeError('第 ' + (index + 1) + ' 個頂點必須使用整數格點');
      }
    });
  }

  function polygonArea(points) {
    validatePolygon(points);
    var sum = 0;
    for (var i = 0; i < points.length; i++) {
      var current = points[i];
      var next = points[(i + 1) % points.length];
      sum += current.x * next.y - next.x * current.y;
    }
    return Math.abs(sum) / 2;
  }

  function isOrthogonalPolygon(points) {
    validatePolygon(points);
    for (var i = 0; i < points.length; i++) {
      var current = points[i];
      var next = points[(i + 1) % points.length];
      if (current.x !== next.x && current.y !== next.y) return false;
      if (current.x === next.x && current.y === next.y) return false;
    }
    return true;
  }

  function orthogonalPerimeter(points) {
    if (!isOrthogonalPolygon(points)) throw new RangeError('周長計算只接受水平／垂直邊的多邊形');
    var total = 0;
    for (var i = 0; i < points.length; i++) {
      var current = points[i];
      var next = points[(i + 1) % points.length];
      total += Math.abs(next.x - current.x) + Math.abs(next.y - current.y);
    }
    return total;
  }

  return {
    fraction: fraction,
    addFractions: addFractions,
    subtractFractions: subtractFractions,
    multiplyFractions: multiplyFractions,
    divideFractions: divideFractions,
    compareFractions: compareFractions,
    fractionsEqual: fractionsEqual,
    mixedFraction: mixedFraction,
    decimalFromHundredths: decimalFromHundredths,
    decimalFromTenths: decimalFromTenths,
    decimalFromFraction: decimalFromFraction,
    addDecimals: addDecimals,
    subtractDecimals: subtractDecimals,
    compareDecimals: compareDecimals,
    formatDecimal: formatDecimal,
    decimalParts: decimalParts,
    polygonArea: polygonArea,
    isOrthogonalPolygon: isOrthogonalPolygon,
    orthogonalPerimeter: orthogonalPerimeter
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = MathCore;
