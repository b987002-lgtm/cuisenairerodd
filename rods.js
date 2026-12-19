/* 積木玩數學：加減乘除 35 關共用數棒元件與活動流程。
   各關 inline script 只保留該關題型、示範內容與專屬操作；
   這裡集中顏色／名稱、數棒 HTML、按鈕、答對答錯流程與事件綁定。
   載入順序：common.js -> rods.js -> 各關 inline script。 */
var $ = function (id) { return document.getElementById(id); };

var Rods = (function () {
  'use strict';

  var colors = ['', '#f5f5f5', '#e53935', '#7ed957', '#8e24aa', '#fdd835',
    '#1b8a3d', '#1a1a1a', '#8d5524', '#1d3f9e', '#fb8c00'];
  var textColors = ['', '#1a1a1a', '#fff', '#1a1a1a', '#fff', '#1a1a1a',
    '#fff', '#fff', '#fff', '#fff', '#1a1a1a'];
  var names = ['', '白', '紅', '淺綠', '紫', '黃', '深綠', '黑', '棕', '深藍', '橘'];

  function cells(n, label) {
    var h = '';
    for (var i = 0; i < n; i++) h += '<span class="cell">' + (label ? label(i) : '') + '</span>';
    return h;
  }

  /* 橫式數棒。options: textColor 是否加 --t；aria 'name' 只寫名稱、
     null 不寫 aria-label、省略則「名稱棒 數字」；mode 'idx'/'val' 格內數字；
     showNum 第一格顯示數字。 */
  function rod(n, options) {
    options = options || {};
    var style = '--c:' + colors[n] + (options.textColor ? ';--t:' + textColors[n] : '');
    var aria = '';
    if (options.aria === 'name') aria = ' aria-label="' + names[n] + '棒"';
    else if (options.aria !== null) aria = ' aria-label="' + names[n] + '棒 ' + n + '"';
    var label = null;
    if (options.mode === 'idx') label = function (i) { return i + 1; };
    else if (options.mode === 'val') label = function (i) { return i === 0 ? n : ''; };
    else if (options.showNum) label = function (i) { return i === 0 ? n : ''; };
    return '<span class="rod" style="' + style + '"' + aria + '>' + cells(n, label) + '</span>';
  }

  /* 乘法用的直式小棒（高度 h 格）。 */
  function smallRodBar(h, color) {
    return '<span class="smallrod" style="--c:' + color + ';--h:' + h +
      '" aria-label="' + h + ' 格棒"></span>';
  }

  /* 1~5 單根；6~9 黃 5 棒在下、上疊 (n-5) 棒（橫式 cell 版）。 */
  function smallRod(n) {
    if (n <= 5) return rod(n, {});
    var r = n - 5;
    return '<span class="vstack" aria-label="5+' + r + '=' + n + '">' +
      rod(5, {}) + rod(r, {}) + '</span>';
  }

  /* 同上，直式 smallrod 版（無 aria 的內層棒）。 */
  function smallRodBarStack(n) {
    if (n <= 5) {
      return '<span class="smallrod" style="--c:' + colors[n] + ';--h:' + n +
        '" aria-label="' + names[n] + '棒 ' + n + '"></span>';
    }
    var r = n - 5;
    return '<span class="vstack" aria-label="5+' + r + '=' + n + '">' +
      '<span class="smallrod" style="--c:' + colors[5] + ';--h:5"></span>' +
      '<span class="smallrod" style="--c:' + colors[r] + ';--h:' + r + '"></span>' +
      '</span>';
  }

  function orange() {
    return '<span class="rod" style="--c:#fb8c00" aria-label="橘棒 10">' +
      cells(10) + '</span>';
  }

  function board100(withRole) {
    var h = '<span class="board100"' + (withRole ? ' role="img"' : '') +
      ' aria-label="黃色百格板 100">';
    for (var i = 0; i < 100; i++) h += '<i></i>';
    return h + '</span>';
  }

  /* 直式 10 橘棒／1 白棒。compact=true 時 attr 前只在有值時加空白
     （data-piece 版），否則維持原本「空白+attr+空白」的寫法。 */
  function makeRod10(attr, gone, clickable, compact) {
    var mid = compact ? (attr ? ' ' + attr : '') : ' ' + attr;
    return '<span class="rod10' + (gone ? ' gone' : '') +
      (clickable ? ' click-rod' : '') + '"' + mid +
      ' aria-label="10 橘棒' + (gone ? '（已挖空）' : '') + '">' +
      cells(10) + '</span>';
  }
  function makeRod1(attr, gone, clickable, compact) {
    var mid = compact ? (attr ? ' ' + attr : '') : ' ' + attr;
    return '<span class="rod1' + (gone ? ' gone' : '') +
      (clickable ? ' click-rod' : '') + '"' + mid +
      ' aria-label="1 白棒' + (gone ? '（已挖空）' : '') + '">' +
      cells(1) + '</span>';
  }

  function goButton(zh, zy, en) {
    zh = zh || '我看懂了，開始練習';
    zy = zy || 'ㄨㄛˇ ㄎㄢˋ ㄉㄨㄥˇ ㄌㄜ˙，ㄎㄞ ㄕˇ ㄌㄧㄢˋ ㄒㄧˊ';
    en = en || 'I got it — start';
    return '<div class="line" style="margin-top:14px"><button class="btn main" id="go">' +
      zh + '<br><span class="zy" style="font-size:.75rem">' + zy + '</span>' +
      '<br><span class="en" style="font-size:.72rem">' + en + '</span></button></div>';
  }

  function msgHTML() {
    return '<p class="msg" id="msg" aria-live="polite"></p>';
  }

  function arrowHTML(text) {
    return '<p class="arrow">' + text + '</p>';
  }

  function optionsHTML(opts) {
    return '<div class="opts">' + opts.map(function (v) {
      return '<div class="card" data-drag="' + v + '" role="button" aria-label="選項 ' + v + '">' + v + '</div>';
    }).join('') + '</div>';
  }

  function pairRowOpen(i, selected) {
    return '<div class="pair-row" data-pair="' + i + '" aria-pressed="' + selected + '">';
  }

  function starsText(st) {
    var s = '';
    for (var i = 0; i < 3; i++) s += i < st ? '★' : '☆';
    return s;
  }

  function endButtons(backZh, backZy, backEn, backTypeButton, againTypeButton) {
    return '<button ' + (againTypeButton ? 'type="button" ' : '') + 'class="btn main" id="again">再玩一次<br>' +
      '<span class="zy" style="font-size:.75rem;font-weight:500">ㄗㄞˋ ㄨㄢˊ ㄧ ㄘˋ</span><br>' +
      '<span class="en" style="font-size:.72rem;font-weight:500">Play again</span></button>' +
      '<button ' + (backTypeButton ? 'type="button" ' : '') + 'class="btn" id="back">' + backZh + '<br>' +
      '<span class="zy" style="font-size:.75rem">' + backZy + '</span><br>' +
      '<span class="en" style="font-size:.72rem">' + backEn + '</span></button>';
  }

  /* 依 SEQ 出題，prevKey 是傳給下一題 makeQ 的前一題關鍵值欄位。 */
  function makeRoundQuestions(seq, makeQ, prevKey) {
    var questions = [], p = 0;
    seq.forEach(function (code) {
      var q = makeQ(code, p);
      p = q[prevKey];
      questions.push(q);
    });
    return questions;
  }

  /* 乘法干擾項只用 step 的倍數（少一組、多一組、再多/少一組），
     不能靠「不是倍數」先排除，必須真的算出答案。 */
  function multipleOptions(ans, step) {
    var extra = shuffle([ans - 2 * step, ans + 2 * step]).filter(function (v) { return v > 0; });
    return shuffle([ans, ans - step, ans + step, extra[0]]);
  }

  /* B3：答錯不整關重來。前兩次照常扣愛心（星星照算），
     之後只提醒、不扣最後一顆愛心，進度保留。
     common.js 的 CR.miss 扣滿 3 顆會重開整關，所以第 3 次起不呼叫它。
     新的一輪愛心回到 3 顆時，計數自動歸零。 */
  var softMissCount = 0;
  function softMiss(txt, z) {
    var lives = document.querySelector('#play .lives');
    if (lives && (lives.textContent.match(/❤️/g) || []).length >= 3) softMissCount = 0;
    softMissCount++;
    if (softMissCount <= 2) return CR.miss(txt, z);
    if (CR.shake) CR.shake(z);
    say(txt + '（沒關係，慢慢想，愛心留著陪你。）', 'bad');
    return false;
  }

  function createWrong(getQuestion, setBusy) {
    return function (txt, z) {
      getQuestion().miss = 1;
      if (softMiss(txt, z)) setBusy(true);
    };
  }

  function createRight(config) {
    return function (txt) {
      config.setBusy(true);
      say(txt, 'ok');
      CR.delay(function () {
        config.advance();
        config.setBusy(false);
        config.next();
      }, typeof config.delay === 'function' ? config.delay() : config.delay);
    };
  }

  function bindLearnGo(show) {
    $('learn').addEventListener('click', function (e) {
      if (e.target.closest('#go')) { show(true); return; }
    });
  }

  function bindLearnPair(show, select, options) {
    $('learn').addEventListener('click', function (e) {
      if (e.target.closest('#go')) { show(true); return; }
      if (options && options.flip && e.target.closest('#flipBtn')) {
        var card = $('flipCard');
        if (card) {
          card.classList.toggle('flipped');
          e.target.closest('#flipBtn').textContent =
            card.classList.contains('flipped') ? '換回原來的排法 ↺' : '換個排法看 ↻';
        }
        return;
      }
      var row = e.target.closest('.pair-row'); if (!row) return;
      select(+row.dataset.pair);
    });
  }

  function bindLearnDemo(show, select) {
    $('learn').addEventListener('click', function (e) {
      if (e.target.closest('#go')) { show(true); return; }
      var b = e.target.closest('[data-demo]'); if (!b) return;
      select(+b.dataset.demo);
    });
  }

  function bindLearnButtons(show, select) {
    $('learn').addEventListener('click', function (e) {
      if (e.target.closest('#go')) { show(true); return; }
      var b = e.target.closest('button[data-n]'); if (!b) return;
      select(+b.dataset.n);
    });
  }

  function bindPlayStandard(newRound, show) {
    $('play').addEventListener('click', function (e) {
      if (e.target.id === 'again') newRound();
      if (e.target.id === 'back') show(false);
    });
  }

  function bindDrag(isBusy, onDrop, options) {
    options = options || {};
    var config = {
      canStart: function () { return !isBusy(); },
      onDrop: onDrop
    };
    if (options.zoneSelector) config.zoneSelector = options.zoneSelector;
    else config.zoneEnabled = function (zone) { return !zone.dataset.done; };
    CR.draggable(config);
  }

  return {
    colors: colors,
    textColors: textColors,
    names: names,
    rod: rod,
    smallRod: smallRod,
    smallRodBar: smallRodBar,
    smallRodBarStack: smallRodBarStack,
    orange: orange,
    board100: board100,
    makeRod10: makeRod10,
    makeRod1: makeRod1,
    goButton: goButton,
    msgHTML: msgHTML,
    arrowHTML: arrowHTML,
    optionsHTML: optionsHTML,
    pairRowOpen: pairRowOpen,
    starsText: starsText,
    endButtons: endButtons,
    makeRoundQuestions: makeRoundQuestions,
    multipleOptions: multipleOptions,
    createWrong: createWrong,
    softMiss: softMiss,
    createRight: createRight,
    bindLearnGo: bindLearnGo,
    bindLearnPair: bindLearnPair,
    bindLearnDemo: bindLearnDemo,
    bindLearnButtons: bindLearnButtons,
    bindPlayStandard: bindPlayStandard,
    bindDrag: bindDrag
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Rods;
