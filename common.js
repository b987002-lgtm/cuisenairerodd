/* 積木玩數學：學生端本機進度與共用互動工具。資料只保存在目前裝置的瀏覽器。
   既有活動與未來分數／小數／幾何活動共用這裡的進度、計時、拖曳與活動頁籤流程。 */
var CR = (function () {
  'use strict';

  var MAX = 3;
  var STORE = 'blocks-math-student-progress-v1';
  var missCount = 0;
  var restart = null;
  var pendingRestart = false;
  var recordedStars = null;
  var timers = [];
  var randomState = null;

  function hashSeed(seed) {
    var text = String(seed);
    var hash = 2166136261;
    for (var i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function setSeed(seed) {
    randomState = seed === null || seed === undefined || seed === '' ? null : hashSeed(seed);
  }

  /* 一般使用維持隨機；網址加上 ?seed=123 可重現同一組題目，方便教師指定題組與重現問題。 */
  try {
    if (typeof location !== 'undefined' && typeof URLSearchParams !== 'undefined') {
      setSeed(new URLSearchParams(location.search).get('seed'));
    }
  } catch (e) { /* 不支援 URLSearchParams 時維持一般隨機。 */ }

  function random() {
    if (randomState === null) return Math.random();
    randomState = (randomState + 0x6D2B79F5) >>> 0;
    var value = randomState;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  }

  function rnd(a, b) { return a + Math.floor(random() * (b - a + 1)); }

  function shuffle(array) {
    for (var i = array.length - 1; i > 0; i--) {
      var j = rnd(0, i);
      var temp = array[i]; array[i] = array[j]; array[j] = temp;
    }
    return array;
  }

  function say(text, kind) {
    var message = document.getElementById('msg');
    if (message) {
      /* 分數關卡的回饋文字會先經 formatFractions 轉成上下分數 span 再傳入；
         一般文字先跳脫（例如「0.28 < 0.84」的 < 不能被當成標籤），
         只把分數 span 本身還原成 HTML，學生才看得到分子在上、分母在下，
         而不是原樣的 <span ...> 程式碼。 */
      message.innerHTML = String(text == null ? '' : text)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/&lt;span class="fraction-stack" aria-label="([^"]*)"&gt;&lt;span class="num"&gt;([^&]*)&lt;\/span&gt;&lt;span class="den"&gt;([^&]*)&lt;\/span&gt;&lt;\/span&gt;/g,
          '<span class="fraction-stack" aria-label="$1"><span class="num">$2</span><span class="den">$3</span></span>');
      message.className = 'msg' + (kind ? ' ' + kind : '');
    }
  }

  function zoneAt(x, y) {
    if (!document.elementFromPoint) return null;
    var target = document.elementFromPoint(x, y);
    return target && target.closest ? target.closest('[data-drop]') : null;
  }

  function shake(element) {
    if (!element) return;
    element.classList.remove('shake');
    void element.offsetWidth;
    element.classList.add('shake');
  }

  function hearts() {
    var html = '';
    for (var i = 0; i < MAX; i++) html += i < MAX - missCount ? '❤️' : '🤍';
    return html;
  }

  /* 所有活動切題計時都經由 delay 管理；重新開始時可一次取消，避免舊計時器干擾新一輪。 */
  function delay(callback, milliseconds) {
    var timer = setTimeout(function () {
      timers = timers.filter(function (item) { return item !== timer; });
      callback();
    }, milliseconds);
    timers.push(timer);
    return timer;
  }

  function clearTimers() {
    timers.forEach(function (timer) { clearTimeout(timer); });
    timers = [];
  }

  function readProgress() {
    try {
      var parsed = JSON.parse(localStorage.getItem(STORE) || '{}');
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return { completed: {} };
      if (!parsed.completed || typeof parsed.completed !== 'object' || Array.isArray(parsed.completed)) {
        parsed.completed = {};
      }
      return parsed;
    } catch (e) {
      return { completed: {} };
    }
  }

  function starsFromRecord(record) {
    var value = record && typeof record === 'object' ? record.stars : record;
    value = Number(value);
    if (!isFinite(value)) return 0;
    return Math.max(0, Math.min(MAX, Math.floor(value)));
  }

  function recordCompletion(activityId, stars) {
    if (!activityId) return null;
    stars = Math.max(1, Math.min(MAX, Math.floor(Number(stars) || 1)));
    try {
      var progress = readProgress();
      var previous = progress.completed[activityId];
      var previousObject = previous && typeof previous === 'object' ? previous : {};
      var now = Date.now();
      var record = {};
      Object.keys(previousObject).forEach(function (key) { record[key] = previousObject[key]; });
      record.stars = Math.max(starsFromRecord(previous), stars); /* 首頁永遠顯示最佳星星。 */
      record.lastStars = stars;
      record.attempts = (Number(previousObject.attempts) || 0) + 1;
      record.at = now;
      if (!record.firstCompletedAt) record.firstCompletedAt = previousObject.at || now;
      progress.completed[activityId] = record;
      localStorage.setItem(STORE, JSON.stringify(progress));
      return record;
    } catch (e) {
      return null;
    }
  }

  function progressSummary(activityIds) {
    var completed = readProgress().completed;
    var done = 0;
    var totalStars = 0;
    (activityIds || []).forEach(function (id) {
      var stars = starsFromRecord(completed[id]);
      if (stars > 0) { done++; totalStars += stars; }
    });
    return { done: done, total: (activityIds || []).length, stars: totalStars };
  }

  function reset(restartCallback) {
    clearTimers();
    missCount = 0;
    pendingRestart = false;
    recordedStars = null;
    if (restartCallback) restart = restartCallback;
  }

  function dots(total, current) {
    var html = '<div class="dots" aria-label="第 ' + (current + 1) + ' 題，共 ' + total + ' 題">';
    for (var i = 0; i < total; i++) {
      html += '<i class="' + (i < current ? 'on' : '') + (i === current ? ' cur' : '') + '"></i>';
    }
    return html + '</div><p class="lives" aria-label="還有 ' + (MAX - missCount) + ' 顆愛心">' + hearts() + '</p>';
  }

  function miss(text, element) {
    if (pendingRestart) return true;
    missCount++;
    shake(element);
    var lives = document.querySelector('#play .lives');
    if (lives) lives.textContent = hearts();
    if (missCount >= MAX) {
      pendingRestart = true;
      say('愛心用完了！我們重新挑戰這一關吧。', 'bad');
      delay(function () {
        pendingRestart = false;
        if (restart) restart();
      }, 1800);
      return true;
    }
    say(text + '（還有 ' + (MAX - missCount) + ' 顆愛心）', 'bad');
    return false;
  }

  function stars() {
    if (recordedStars !== null) return recordedStars;
    recordedStars = missCount === 0 ? 3 : missCount === 1 ? 2 : 1;
    var file = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
    if (file) recordCompletion(file, recordedStars);
    return recordedStars;
  }

  function bindActivityTabs(hasQuestions, start) {
    var learn = document.getElementById('learn');
    var play = document.getElementById('play');
    var learnTab = document.getElementById('tL');
    var playTab = document.getElementById('tP');

    function show(practice) {
      learn.hidden = practice;
      play.hidden = !practice;
      learnTab.setAttribute('aria-pressed', String(!practice));
      playTab.setAttribute('aria-pressed', String(practice));
      if (practice && !hasQuestions()) start();
    }

    learnTab.addEventListener('click', function () { show(false); });
    playTab.addEventListener('click', function () { show(true); });
    return show;
  }

  /* 共用拖曳控制器：滑鼠／觸控拖曳、點一下作答、鍵盤選取後放入放置區。
     活動頁只需要提供 onDrop 與少數差異設定，不再各自複製 Pointer Events 程式。 */
  function draggable(options) {
    options = options || {};
    var selector = options.selector || '#play [data-drag]';
    var zoneSelector = options.zoneSelector || '#play [data-drop]';
    var root = options.root || document.getElementById('play') || document.body;
    var drag = null;
    var hot = null;
    var selected = null;

    function valueOf(element) {
      return options.value ? options.value(element) : element.dataset.drag;
    }

    function canStart(element) {
      return !options.canStart || options.canStart(element);
    }

    function zoneEnabled(zone) {
      return !!zone && (!options.zoneEnabled || options.zoneEnabled(zone));
    }

    function zones() {
      return Array.prototype.slice.call(document.querySelectorAll(zoneSelector)).filter(zoneEnabled);
    }

    function findZone(x, y) {
      if (options.zoneAt) return options.zoneAt(x, y);
      if (!document.elementFromPoint) return null;
      var target = document.elementFromPoint(x, y);
      var zone = target && target.closest ? target.closest(zoneSelector) : null;
      return zoneEnabled(zone) ? zone : null;
    }

    function clearSelected() {
      if (selected) {
        selected.classList.remove('kb-selected');
        selected.removeAttribute('aria-pressed');
      }
      selected = null;
    }

    function drop(element, zone) {
      clearSelected();
      if (element && zone && options.onDrop) options.onDrop(valueOf(element), zone, element);
    }

    function tap(element) {
      if (options.onTap) { clearSelected(); options.onTap(element); return; }
      var zone = options.tapZone ? options.tapZone(element) : zones()[0];
      if (zoneEnabled(zone)) drop(element, zone);
    }

    function enhance(scope) {
      if (!scope || !scope.querySelectorAll) return;
      Array.prototype.forEach.call(scope.querySelectorAll(selector), function (element) {
        if (!element.hasAttribute('tabindex')) element.setAttribute('tabindex', '0');
        if (!element.hasAttribute('role')) element.setAttribute('role', 'button');
        if (!element.getAttribute('aria-label') && !element.textContent.trim()) {
          element.setAttribute('aria-label', '選項 ' + valueOf(element));
        }
      });
      Array.prototype.forEach.call(scope.querySelectorAll(zoneSelector), function (zone) {
        if (!zone.hasAttribute('tabindex')) zone.setAttribute('tabindex', '0');
        if (!zone.hasAttribute('role')) zone.setAttribute('role', 'button');
        if (!zone.getAttribute('aria-label')) zone.setAttribute('aria-label', '放置區');
      });
    }

    enhance(document);
    if (typeof MutationObserver !== 'undefined' && root) {
      new MutationObserver(function () { enhance(document); }).observe(root, { childList: true, subtree: true });
    }

    document.addEventListener('pointerdown', function (event) {
      if (drag || event.isPrimary === false || (event.pointerType === 'mouse' && event.button !== 0)) return;
      var element = event.target.closest ? event.target.closest(selector) : null;
      if (!element || !canStart(element)) return;
      event.preventDefault();
      clearSelected();
      var rect = element.getBoundingClientRect();
      var ghost = element.cloneNode(true);
      ghost.classList.add('ghost');
      ghost.setAttribute('aria-hidden', 'true');
      ghost.removeAttribute('id');
      ghost.removeAttribute('tabindex');
      Array.prototype.forEach.call(ghost.querySelectorAll('[id]'), function (node) { node.removeAttribute('id'); });
      ghost.style.left = rect.left + 'px';
      ghost.style.top = rect.top + 'px';
      ghost.style.width = rect.width + 'px';
      ghost.style.height = rect.height + 'px';
      document.body.appendChild(ghost);
      element.classList.add('lifted');
      drag = {
        element: element, ghost: ghost, pointerId: event.pointerId,
        dx: event.clientX - rect.left, dy: event.clientY - rect.top,
        x: event.clientX, y: event.clientY, moved: false
      };
      try { element.setPointerCapture(event.pointerId); } catch (e) { /* 舊瀏覽器仍可由 document 接收事件。 */ }
    });

    document.addEventListener('pointermove', function (event) {
      if (!drag || event.pointerId !== drag.pointerId) return;
      if (Math.abs(event.clientX - drag.x) + Math.abs(event.clientY - drag.y) > 6) drag.moved = true;
      drag.ghost.style.left = (event.clientX - drag.dx) + 'px';
      drag.ghost.style.top = (event.clientY - drag.dy) + 'px';
      var zone = findZone(event.clientX, event.clientY);
      if (hot && hot !== zone) hot.classList.remove('hot');
      if (zone) zone.classList.add('hot');
      hot = zone;
    });

    function endDrag(event, cancelled) {
      if (!drag || event.pointerId !== drag.pointerId) return;
      var finished = drag;
      drag = null;
      finished.ghost.remove();
      finished.element.classList.remove('lifted');
      if (hot) { hot.classList.remove('hot'); hot = null; }
      if (cancelled) return;
      if (!finished.moved) { tap(finished.element); return; }
      var zone = findZone(event.clientX, event.clientY);
      if (zone) drop(finished.element, zone);
    }

    document.addEventListener('pointerup', function (event) { endDrag(event, false); });
    document.addEventListener('pointercancel', function (event) { endDrag(event, true); });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') { clearSelected(); return; }
      if (event.key !== 'Enter' && event.key !== ' ') return;

      var zone = event.target.closest ? event.target.closest(zoneSelector) : null;
      if (selected && zone && zoneEnabled(zone)) {
        event.preventDefault();
        drop(selected, zone);
        return;
      }

      var element = event.target.closest ? event.target.closest(selector) : null;
      if (!element || !canStart(element)) return;
      event.preventDefault();

      if (selected === element && options.onTap) { tap(element); return; }
      var availableZones = zones();
      if (!options.onTap && availableZones.length === 1) { drop(element, availableZones[0]); return; }

      clearSelected();
      selected = element;
      selected.classList.add('kb-selected');
      selected.setAttribute('aria-pressed', 'true');
      if (availableZones[0]) availableZones[0].focus();
    });

    return { clearSelected: clearSelected, enhance: enhance };
  }


  /* 完成畫面自動加上「下一關」：所有活動的結束畫面都使用 .res，
     由這裡統一依課程註冊表順序補上連結，活動頁不必各自實作。 */
  var curriculumLoading = false;

  function currentActivityId() {
    return (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  }

  function nextActivityFor(curriculum, id) {
    var current = curriculum.activityById(id);
    if (!current) return null;
    var list = curriculum.activitiesFor(current.module).filter(function (item) {
      return item.countsTowardProgress;
    });
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i + 1] || null;
    }
    return null;
  }

  function attachNext(result) {
    if (!result || result.querySelector('.next-activity')) return;
    var curriculum = typeof CURRICULUM !== 'undefined' ? CURRICULUM : null;
    if (!curriculum) return;
    var id = currentActivityId();
    if (!curriculum.activityById(id)) return;
    var next = nextActivityFor(curriculum, id);
    var link = document.createElement('a');
    link.className = 'btn main next-activity';
    link.style.cssText = 'text-decoration:none;display:inline-flex;align-items:center;justify-content:center;margin-top:12px';
    if (next) {
      link.href = next.file;
      link.textContent = '下一關：' + next.titleZh + ' →';
    } else {
      link.href = 'index.html';
      link.textContent = '這個單元完成了！回首頁選下一個單元';
    }
    var wrap = document.createElement('div');
    wrap.className = 'next-wrap';
    wrap.style.textAlign = 'center';
    wrap.appendChild(link);
    result.appendChild(wrap);
  }

  function onResultShown(result) {
    if (typeof CURRICULUM !== 'undefined') { attachNext(result); return; }
    if (curriculumLoading) return;
    curriculumLoading = true;
    var script = document.createElement('script');
    script.src = 'curriculum.js?v=13';
    script.onload = function () { attachNext(document.querySelector('#play .res')); };
    document.head.appendChild(script);
  }

  function watchCompletion() {
    if (typeof MutationObserver === 'undefined' || !document.getElementById) return;
    var play = document.getElementById('play');
    if (!play) return;
    new MutationObserver(function () {
      var result = play.querySelector('.res');
      if (result && !result.querySelector('.next-activity')) onResultShown(result);
    }).observe(play, { childList: true, subtree: true });
  }
  watchCompletion();

  return {
    random: random,
    setSeed: setSeed,
    rnd: rnd,
    shuffle: shuffle,
    say: say,
    zoneAt: zoneAt,
    shake: shake,
    delay: delay,
    clearTimers: clearTimers,
    reset: reset,
    dots: dots,
    miss: miss,
    stars: stars,
    progress: readProgress,
    recordCompletion: recordCompletion,
    progressSummary: progressSummary,
    bindActivityTabs: bindActivityTabs,
    draggable: draggable,
    nextActivityFor: nextActivityFor
  };
})();

var rnd = CR.rnd, shuffle = CR.shuffle, say = CR.say, zoneAt = CR.zoneAt;
if (typeof module !== 'undefined' && module.exports) module.exports = CR;
