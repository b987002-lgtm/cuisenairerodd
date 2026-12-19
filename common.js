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


  /* ---- 注音（A3/A4/B4/C3/C7/C12/C14）----
     共用字典＋詞彙覆寫，逐字 ruby 注音：練習題幹、故事、答對／答錯提醒、
     完成畫面、自由排列與頁首標題／副標／頁籤都由這裡自動加注音，
     各關 HTML/JS 不必各自寫注音行，舊的 .zy 行（常漏句、對不齊）改為隱藏。
     多音字依詞彙處理（數一數 ㄕㄨˇ／數棒 ㄕㄨˋ、盡量 ㄌㄧㄤˋ／量杯 ㄌㄧㄤˊ、
     空格 ㄎㄨㄥˋ／挖空 ㄎㄨㄥ、應用 ㄧㄥˋ／應該 ㄧㄥ、對稱 ㄔㄣˋ 等，見 ZY_WORD）。
     一、不變調依課本全站統一：一在四聲前讀 ㄧˊ（一個、一樣），
     在一、二、三聲前讀 ㄧˋ（一根、一起、一直），單獨／序數（第一、之一）讀 ㄧ；
     不在四聲前讀 ㄅㄨˊ（不是、不變），其餘讀 ㄅㄨˋ（不一樣、不能）。
     未收錄的中文字不加注音、原樣顯示，不猜讀音。 */
  var ZY_CHAR = {};
  '一ㄧ 七ㄑㄧ 三ㄙㄢ 上ㄕㄤˋ 下ㄒㄧㄚˋ 不ㄅㄨˋ 且ㄑㄧㄝˇ 並ㄅㄧㄥˋ 中ㄓㄨㄥ 主ㄓㄨˇ 之ㄓ 乘ㄔㄥˊ 九ㄐㄧㄡˇ 也ㄧㄝˇ 乾ㄍㄢ 亂ㄌㄨㄢˋ 了ㄌㄜ˙ 事ㄕˋ 二ㄦˋ 互ㄏㄨˋ 五ㄨˇ 些ㄒㄧㄝ 交ㄐㄧㄠ 人ㄖㄣˊ 什ㄕㄣˊ 介ㄐㄧㄝˋ 仍ㄖㄥˊ 他ㄊㄚ 付ㄈㄨˋ 代ㄉㄞˋ 以ㄧˇ 件ㄐㄧㄢˋ 任ㄖㄣˋ 份ㄈㄣˋ 估ㄍㄨ 似ㄙˋ 但ㄉㄢˋ 位ㄨㄟˋ 住ㄓㄨˋ 佔ㄓㄢˋ 何ㄏㄜˊ 作ㄗㄨㄛˋ 你ㄋㄧˇ 併ㄅㄧㄥˋ 使ㄕˇ 來ㄌㄞˊ 例ㄌㄧˋ 依ㄧ 便ㄅㄧㄢˋ 係ㄒㄧˋ 保ㄅㄠˇ 修ㄒㄧㄡ 倉ㄘㄤ 個ㄍㄜˋ 倍ㄅㄟˋ 們ㄇㄣ˙ 倒ㄉㄠˋ 候ㄏㄡˋ 借ㄐㄧㄝˋ 值ㄓˊ 假ㄐㄧㄚˇ 偏ㄆㄧㄢ 做ㄗㄨㄛˋ 停ㄊㄧㄥˊ 側ㄘㄜˋ 備ㄅㄟˋ 傳ㄔㄨㄢˊ 像ㄒㄧㄤˋ 允ㄩㄣˇ 元ㄩㄢˊ 先ㄒㄧㄢ 光ㄍㄨㄤ 克ㄎㄜˋ 免ㄇㄧㄢˇ 入ㄖㄨˋ 內ㄋㄟˋ 全ㄑㄩㄢˊ 兩ㄌㄧㄤˇ 八ㄅㄚ 公ㄍㄨㄥ 六ㄌㄧㄡˋ 共ㄍㄨㄥˋ 其ㄑㄧˊ 具ㄐㄩˋ 冊ㄘㄜˋ 再ㄗㄞˋ 凹ㄠ 出ㄔㄨ 刀ㄉㄠ 分ㄈㄣ 切ㄑㄧㄝ 列ㄌㄧㄝˋ 初ㄔㄨ 判ㄆㄢˋ 別ㄅㄧㄝˊ 到ㄉㄠˋ 制ㄓˋ 刻ㄎㄜˋ 則ㄗㄜˊ 前ㄑㄧㄢˊ 剛ㄍㄤ 剩ㄕㄥˋ 剪ㄐㄧㄢˇ 副ㄈㄨˋ 割ㄍㄜ 加ㄐㄧㄚ 動ㄉㄨㄥˋ 務ㄨˋ 包ㄅㄠ 化ㄏㄨㄚˋ 區ㄑㄩ 十ㄕˊ 升ㄕㄥ 午ㄨˇ 半ㄅㄢˋ 占ㄓㄢˋ 卡ㄎㄚˇ 卻ㄑㄩㄝˋ 原ㄩㄢˊ 去ㄑㄩˋ 參ㄘㄢ 又ㄧㄡˋ 叉ㄔㄚ 友ㄧㄡˇ 反ㄈㄢˇ 取ㄑㄩˇ 受ㄕㄡˋ 口ㄎㄡˇ 古ㄍㄨˇ 句ㄐㄩˋ 另ㄌㄧㄥˋ 只ㄓˇ 叫ㄐㄧㄠˋ 可ㄎㄜˇ 台ㄊㄞˊ 右ㄧㄡˋ 吃ㄔ 各ㄍㄜˋ 合ㄏㄜˊ 同ㄊㄨㄥˊ 名ㄇㄧㄥˊ 向ㄒㄧㄤˋ 否ㄈㄡˇ 吧ㄅㄚ˙ 含ㄏㄢˊ 呈ㄔㄥˊ 周ㄓㄡ 和ㄏㄜˊ 哪ㄋㄚˇ 商ㄕㄤ 問ㄨㄣˋ 喔ㄛ˙ 單ㄉㄢ 嗎ㄇㄚ˙ 器ㄑㄧˋ 囉ㄌㄨㄛ˙ 四ㄙˋ 回ㄏㄨㄟˊ 因ㄧㄣ 固ㄍㄨˋ 圃ㄆㄨˇ 圈ㄑㄩㄢ 圍ㄨㄟˊ 園ㄩㄢˊ 圓ㄩㄢˊ 圖ㄊㄨˊ 在ㄗㄞˋ 地ㄉㄧˋ 均ㄐㄩㄣ 坊ㄈㄤ 坐ㄗㄨㄛˋ 垂ㄔㄨㄟˊ 型ㄒㄧㄥˊ 域ㄩˋ 基ㄐㄧ 堆ㄉㄨㄟ 場ㄔㄤˇ 塊ㄎㄨㄞˋ 塗ㄊㄨˊ 塞ㄙㄞ 填ㄊㄧㄢˊ 壁ㄅㄧˋ 壓ㄧㄚ 外ㄨㄞˋ 多ㄉㄨㄛ 夠ㄍㄡˋ 大ㄉㄚˋ 天ㄊㄧㄢ 太ㄊㄞˋ 失ㄕ 夾ㄐㄧㄚˊ 套ㄊㄠˋ 好ㄏㄠˇ 如ㄖㄨˊ 始ㄕˇ 媽ㄇㄚ 子ㄗˇ 字ㄗˋ 存ㄘㄨㄣˊ 孩ㄏㄞˊ 學ㄒㄩㄝˊ 它ㄊㄚ 宇ㄩˇ 安ㄢ 完ㄨㄢˊ 定ㄉㄧㄥˋ 宣ㄒㄩㄢ 室ㄕˋ 容ㄖㄨㄥˊ 密ㄇㄧˋ 實ㄕˊ 寫ㄒㄧㄝˇ 寬ㄎㄨㄢ 寸ㄘㄨㄣˋ 專ㄓㄨㄢ 對ㄉㄨㄟˋ 導ㄉㄠˇ 小ㄒㄧㄠˇ 少ㄕㄠˇ 尖ㄐㄧㄢ 尚ㄕㄤˋ 就ㄐㄧㄡˋ 尺ㄔˇ 尾ㄨㄟˇ 居ㄐㄩ 屏ㄆㄧㄥˊ 展ㄓㄢˇ 層ㄘㄥˊ 屬ㄕㄨˇ 工ㄍㄨㄥ 左ㄗㄨㄛˇ 差ㄔㄚ 己ㄐㄧˇ 已ㄧˇ 布ㄅㄨˋ 帶ㄉㄞˋ 常ㄔㄤˊ 幕ㄇㄨˋ 幣ㄅㄧˋ 幫ㄅㄤ 干ㄍㄢ 平ㄆㄧㄥˊ 幹ㄍㄢˋ 幾ㄐㄧˇ 序ㄒㄩˋ 底ㄉㄧˇ 度ㄉㄨˋ 座ㄗㄨㄛˋ 庫ㄎㄨˋ 建ㄐㄧㄢˋ 式ㄕˋ 引ㄧㄣˇ 張ㄓㄤ 強ㄑㄧㄤˊ 彈ㄊㄢˊ 彎ㄨㄢ 形ㄒㄧㄥˊ 影ㄧㄥˇ 彼ㄅㄧˇ 往ㄨㄤˇ 待ㄉㄞˋ 很ㄏㄣˇ 律ㄌㄩˋ 後ㄏㄡˋ 得ㄉㄜˊ 從ㄘㄨㄥˊ 徵ㄓㄥ 心ㄒㄧㄣ 必ㄅㄧˋ 忘ㄨㄤˋ 怎ㄗㄣˇ 性ㄒㄧㄥˋ 想ㄒㄧㄤˇ 愈ㄩˋ 意ㄧˋ 愛ㄞˋ 慢ㄇㄢˋ 懂ㄉㄨㄥˇ 應ㄧㄥ 成ㄔㄥˊ 我ㄨㄛˇ 或ㄏㄨㄛˋ 截ㄐㄧㄝˊ 戰ㄓㄢˋ 戲ㄒㄧˋ 所ㄙㄨㄛˇ 手ㄕㄡˇ 才ㄘㄞˊ 打ㄉㄚˇ 扣ㄎㄡˋ 找ㄓㄠˇ 把ㄅㄚˇ 投ㄊㄡˊ 折ㄓㄜˊ 披ㄆㄧ 抽ㄔㄡ 拆ㄔㄞ 拉ㄌㄚ 拖ㄊㄨㄛ 拼ㄆㄧㄣ 拿ㄋㄚˊ 持ㄔˊ 指ㄓˇ 按ㄢˋ 挑ㄊㄧㄠ 挖ㄨㄚ 捲ㄐㄩㄢˇ 掉ㄉㄧㄠˋ 排ㄆㄞˊ 接ㄐㄧㄝ 控ㄎㄨㄥˋ 推ㄊㄨㄟ 提ㄊㄧˊ 插ㄔㄚ 換ㄏㄨㄢˋ 搬ㄅㄢ 摺ㄓㄜˊ 撐ㄔㄥ 擇ㄗㄜˊ 擊ㄐㄧ 操ㄘㄠ 擦ㄘㄚ 擺ㄅㄞˇ 擾ㄖㄠˇ 攏ㄌㄨㄥˇ 收ㄕㄡ 改ㄍㄞˇ 放ㄈㄤˋ 故ㄍㄨˋ 教ㄐㄧㄠˋ 散ㄙㄢˋ 整ㄓㄥˇ 數ㄕㄨˋ 文ㄨㄣˊ 料ㄌㄧㄠˋ 斜ㄒㄧㄝˊ 斤ㄐㄧㄣ 新ㄒㄧㄣ 斷ㄉㄨㄢˋ 方ㄈㄤ 於ㄩˊ 旁ㄆㄤˊ 旋ㄒㄩㄢˊ 既ㄐㄧˋ 明ㄇㄧㄥˊ 易ㄧˋ 星ㄒㄧㄥ 是ㄕˋ 時ㄕˊ 景ㄐㄧㄥˇ 暗ㄢˋ 曲ㄑㄩ 曳ㄧˋ 更ㄍㄥˋ 書ㄕㄨ 最ㄗㄨㄟˋ 有ㄧㄡˇ 朋ㄆㄥˊ 朝ㄔㄠˊ 期ㄑㄧˊ 木ㄇㄨˋ 未ㄨㄟˋ 末ㄇㄛˋ 本ㄅㄣˇ 杯ㄅㄟ 東ㄉㄨㄥ 板ㄅㄢˇ 果ㄍㄨㄛˇ 查ㄔㄚˊ 柱ㄓㄨˋ 核ㄏㄜˊ 根ㄍㄣ 格ㄍㄜˊ 框ㄎㄨㄤ 案ㄢˋ 條ㄊㄧㄠˊ 梯ㄊㄧ 棒ㄅㄤˋ 棕ㄗㄨㄥ 楚ㄔㄨˇ 槽ㄘㄠˊ 樓ㄌㄡˊ 標ㄅㄧㄠ 模ㄇㄛˊ 樣ㄧㄤˋ 樹ㄕㄨˋ 橘ㄐㄩˊ 橙ㄔㄥˊ 機ㄐㄧ 橡ㄒㄧㄤˋ 橫ㄏㄥˊ 檔ㄉㄤˇ 檢ㄐㄧㄢˇ 欄ㄌㄢˊ 權ㄑㄩㄢˊ 次ㄘˋ 正ㄓㄥˋ 此ㄘˇ 步ㄅㄨˋ 段ㄉㄨㄢˋ 母ㄇㄨˇ 每ㄇㄟˇ 比ㄅㄧˇ 毫ㄏㄠˊ 氏ㄕˋ 水ㄕㄨㄟˇ 永ㄩㄥˇ 汁ㄓ 池ㄔˊ 決ㄐㄩㄝˊ 沒ㄇㄟˊ 沿ㄧㄢˊ 法ㄈㄚˇ 洞ㄉㄨㄥˋ 洩ㄒㄧㄝˋ 活ㄏㄨㄛˊ 流ㄌㄧㄡˊ 浮ㄈㄨˊ 消ㄒㄧㄠ 淆ㄒㄧㄠˊ 深ㄕㄣ 混ㄏㄨㄣˋ 淺ㄑㄧㄢˇ 清ㄑㄧㄥ 減ㄐㄧㄢˇ 測ㄘㄜˋ 湊ㄘㄡˋ 準ㄓㄨㄣˇ 溢ㄧˋ 滿ㄇㄢˇ 漏ㄌㄡˋ 為ㄨㄟˋ 無ㄨˊ 然ㄖㄢˊ 照ㄓㄠˋ 熱ㄖㄜˋ 片ㄆㄧㄢˋ 版ㄅㄢˇ 特ㄊㄜˋ 狀ㄓㄨㄤˋ 率ㄌㄩˋ 玩ㄨㄢˊ 玲ㄌㄧㄥˊ 珠ㄓㄨ 現ㄒㄧㄢˋ 理ㄌㄧˇ 瓶ㄆㄧㄥˊ 生ㄕㄥ 產ㄔㄢˇ 用ㄩㄥˋ 由ㄧㄡˊ 界ㄐㄧㄝˋ 留ㄌㄧㄡˊ 略ㄌㄩㄝˋ 畫ㄏㄨㄚˋ 異ㄧˋ 當ㄉㄤ 疊ㄉㄧㄝˊ 瘦ㄕㄡˋ 發ㄈㄚ 白ㄅㄞˊ 百ㄅㄞˇ 的ㄉㄜ˙ 皆ㄐㄧㄝ 皮ㄆㄧˊ 盒ㄏㄜˊ 盡ㄐㄧㄣˋ 盤ㄆㄢˊ 目ㄇㄨˋ 直ㄓˊ 相ㄒㄧㄤ 盾ㄉㄨㄣˋ 省ㄕㄥˇ 看ㄎㄢˋ 真ㄓㄣ 眼ㄧㄢˇ 矛ㄇㄠˊ 知ㄓ 矩ㄐㄩˇ 短ㄉㄨㄢˇ 矮ㄞˇ 破ㄆㄛˋ 碰ㄆㄥˋ 確ㄑㄩㄝˋ 碼ㄇㄚˇ 磚ㄓㄨㄢ 礎ㄔㄨˇ 示ㄕˋ 票ㄆㄧㄠˋ 秀ㄒㄧㄡˋ 秤ㄔㄥˋ 移ㄧˊ 程ㄔㄥˊ 稍ㄕㄠ 種ㄓㄨㄥˇ 稱ㄔㄥ 積ㄐㄧ 空ㄎㄨㄥ 窄ㄓㄞˇ 立ㄌㄧˋ 站ㄓㄢˋ 章ㄓㄤ 端ㄉㄨㄢ 笆ㄅㄚ 符ㄈㄨˊ 第ㄉㄧˋ 筆ㄅㄧˇ 等ㄉㄥˇ 答ㄉㄚˊ 策ㄘㄜˋ 算ㄙㄨㄢˋ 管ㄍㄨㄢˇ 箭ㄐㄧㄢˋ 箱ㄒㄧㄤ 範ㄈㄢˋ 簡ㄐㄧㄢˇ 籤ㄑㄧㄢ 籬ㄌㄧˊ 米ㄇㄧˇ 粉ㄈㄣˇ 精ㄐㄧㄥ 糕ㄍㄠ 糖ㄊㄤˊ 系ㄒㄧˋ 約ㄩㄝ 紅ㄏㄨㄥˊ 紋ㄨㄣˊ 純ㄔㄨㄣˊ 紙ㄓˇ 索ㄙㄨㄛˇ 紫ㄗˇ 細ㄒㄧˋ 紹ㄕㄠˋ 終ㄓㄨㄥ 組ㄗㄨˇ 結ㄐㄧㄝˊ 給ㄍㄟˇ 統ㄊㄨㄥˇ 綁ㄅㄤˇ 經ㄐㄧㄥ 綜ㄗㄨㄥ 綠ㄌㄩˋ 維ㄨㄟˊ 線ㄒㄧㄢˋ 緞ㄉㄨㄢˋ 練ㄌㄧㄢˋ 縮ㄙㄨㄛ 總ㄗㄨㄥˇ 績ㄐㄧ 繞ㄖㄠˋ 繩ㄕㄥˊ 繪ㄏㄨㄟˋ 繼ㄐㄧˋ 續ㄒㄩˋ 缺ㄑㄩㄝ 置ㄓˋ 美ㄇㄟˇ 群ㄑㄩㄣˊ 義ㄧˋ 習ㄒㄧˊ 翻ㄈㄢ 老ㄌㄠˇ 考ㄎㄠˇ 者ㄓㄜˇ 而ㄦˊ 聽ㄊㄧㄥ 背ㄅㄟˋ 胖ㄆㄤˋ 能ㄋㄥˊ 腰ㄧㄠ 腳ㄐㄧㄠˇ 膠ㄐㄧㄠ 自ㄗˋ 至ㄓˋ 致ㄓˋ 與ㄩˇ 般ㄅㄢ 色ㄙㄜˋ 花ㄏㄨㄚ 草ㄘㄠˇ 菜ㄘㄞˋ 華ㄏㄨㄚˊ 菱ㄌㄧㄥˊ 萬ㄨㄢˋ 落ㄌㄨㄛˋ 著ㄓㄜ˙ 蓋ㄍㄞˋ 薄ㄅㄠˊ 薩ㄙㄚˋ 藍ㄌㄢˊ 藏ㄘㄤˊ 蘋ㄆㄧㄥˊ 處ㄔㄨˋ 虛ㄒㄩ 號ㄏㄠˋ 蛋ㄉㄢˋ 蝴ㄏㄨˊ 蝶ㄉㄧㄝˊ 螢ㄧㄥˊ 行ㄒㄧㄥˊ 表ㄅㄧㄠˇ 被ㄅㄟˋ 裁ㄘㄞˊ 補ㄅㄨˇ 裡ㄌㄧˇ 製ㄓˋ 複ㄈㄨˋ 襪ㄨㄚˋ 西ㄒㄧ 要ㄧㄠˋ 覆ㄈㄨˋ 見ㄐㄧㄢˋ 規ㄍㄨㄟ 角ㄐㄧㄠˇ 解ㄐㄧㄝˇ 計ㄐㄧˋ 記ㄐㄧˋ 設ㄕㄜˋ 許ㄒㄩˇ 註ㄓㄨˋ 試ㄕˋ 話ㄏㄨㄚˋ 該ㄍㄞ 詳ㄒㄧㄤˊ 認ㄖㄣˋ 語ㄩˇ 誤ㄨˋ 說ㄕㄨㄛ 課ㄎㄜˋ 請ㄑㄧㄥˇ 謂ㄨㄟˋ 講ㄐㄧㄤˇ 證ㄓㄥˋ 識ㄕˋ 議ㄧˋ 讀ㄉㄨˊ 變ㄅㄧㄢˋ 讓ㄖㄤˋ 負ㄈㄨˋ 責ㄗㄜˊ 買ㄇㄞˇ 貼ㄊㄧㄝ 資ㄗ 賣ㄇㄞˋ 質ㄓˊ 走ㄗㄡˇ 起ㄑㄧˇ 超ㄔㄠ 越ㄩㄝˋ 足ㄗㄨˊ 距ㄐㄩˋ 跨ㄎㄨㄚˋ 路ㄌㄨˋ 跳ㄊㄧㄠˋ 躍ㄩㄝˋ 身ㄕㄣ 車ㄔㄜ 軸ㄓㄡˊ 較ㄐㄧㄠˋ 載ㄗㄞˇ 輕ㄑㄧㄥ 輛ㄌㄧㄤˋ 輪ㄌㄨㄣˊ 輯ㄐㄧˊ 輸ㄕㄨ 轉ㄓㄨㄢˇ 辨ㄅㄧㄢˋ 農ㄋㄨㄥˊ 近ㄐㄧㄣˋ 迴ㄏㄨㄟˊ 送ㄙㄨㄥˋ 逐ㄓㄨˊ 這ㄓㄜˋ 通ㄊㄨㄥ 連ㄌㄧㄢˊ 進ㄐㄧㄣˋ 遇ㄩˋ 遊ㄧㄡˊ 運ㄩㄣˋ 過ㄍㄨㄛˋ 道ㄉㄠˋ 達ㄉㄚˊ 違ㄨㄟˊ 遠ㄩㄢˇ 選ㄩㄢˇ 避ㄅㄧˋ 還ㄏㄞˊ 邊ㄅㄧㄢ 邏ㄌㄨㄛˊ 那ㄋㄚˋ 部ㄅㄨˋ 都ㄉㄡ 鄰ㄋㄧㄣˊ 配ㄆㄟˋ 醒ㄒㄧㄥˇ 里ㄌㄧˇ 重ㄔㄨㄥˊ 量ㄌㄧㄤˊ 針ㄓㄣ 鈕ㄋㄧㄡˇ 鉛ㄑㄧㄢ 鋪ㄆㄨ 錄ㄌㄨˋ 錢ㄑㄧㄢˊ 錯ㄘㄨㄛˋ 鍵ㄐㄧㄢˋ 鏡ㄐㄧㄥˋ 長ㄔㄤˊ 閉ㄅㄧˋ 開ㄎㄞ 間ㄐㄧㄢ 闆ㄅㄢˇ 關ㄍㄨㄢ 阿ㄚ 限ㄒㄧㄢˋ 除ㄔㄨˊ 階ㄐㄧㄝ 隔ㄍㄜˊ 隙ㄒㄧˋ 際ㄐㄧˋ 隨ㄙㄨㄟˊ 隻ㄓ 集ㄐㄧˊ 雖ㄙㄨㄟ 雙ㄕㄨㄤ 雞ㄐㄧ 離ㄌㄧˊ 難ㄋㄢˊ 零ㄌㄧㄥˊ 需ㄒㄩ 非ㄈㄟ 靠ㄎㄠˋ 面ㄇㄧㄢˋ 響ㄒㄧㄤˇ 頁ㄧㄝˋ 頂ㄉㄧㄥˇ 項ㄒㄧㄤˋ 順ㄕㄨㄣˋ 須ㄒㄩ 預ㄩˋ 領ㄌㄧㄥˇ 頭ㄊㄡˊ 顆ㄎㄜ 題ㄊㄧˊ 顏ㄧㄢˊ 顛ㄉㄧㄢ 類ㄌㄟˋ 顯ㄒㄧㄢˇ 風ㄈㄥ 飛ㄈㄟ 飲ㄧㄣˇ 餅ㄅㄧㄥˇ 餘ㄩˊ 館ㄍㄨㄢˇ 饋ㄎㄨㄟˋ 首ㄕㄡˇ 驗ㄧㄢˋ 驟ㄓㄡˋ 骰ㄊㄡˊ 體ㄊㄧˇ 高ㄍㄠ 魚ㄩˊ 鳥ㄋㄧㄠˇ 麼ㄇㄜ˙ 黃ㄏㄨㄤˊ 黏ㄋㄧㄢˊ 黑ㄏㄟ 默ㄇㄛˋ 點ㄉㄧㄢˇ 齊ㄑㄧˊ 厲ㄌㄧˋ 害ㄏㄞˋ 聰ㄘㄨㄥ 努ㄋㄨˇ 力ㄌㄧˋ 油ㄧㄡˊ 獎ㄐㄧㄤˇ 勵ㄌㄧˋ 鼓ㄍㄨˇ 師ㄕ 爸ㄅㄚˋ 哥ㄍㄜ 姐ㄐㄧㄝˇ 弟ㄉㄧˋ 妹ㄇㄟˋ 香ㄒㄧㄤ 蕉ㄐㄧㄠ 葡ㄆㄨˊ 萄ㄊㄠˊ 瓜ㄍㄨㄚ 莓ㄇㄟˊ 桃ㄊㄠˊ 梨ㄌㄧˊ 檸ㄋㄧㄥˊ 檬ㄇㄥˊ 櫻ㄧㄥ 貓ㄇㄠ 狗ㄍㄡˇ 兔ㄊㄨˋ 象ㄒㄧㄤˋ 獅ㄕ 虎ㄏㄨˇ 熊ㄒㄩㄥˊ 猴ㄏㄡˊ 鴨ㄧㄚ 鵝ㄜˊ 豬ㄓㄨ 牛ㄋㄧㄡˊ 羊ㄧㄤˊ 馬ㄇㄚˇ 鹿ㄌㄨˋ 蜜ㄇㄧˋ 蜂ㄈㄥ 螞ㄇㄚˇ 蟻ㄧˇ 蜘ㄓ 蛛ㄓㄨ 青ㄑㄧㄥ 蛙ㄨㄚ 烏ㄨ 龜ㄍㄨㄟ 蝦ㄒㄧㄚ 蟹ㄒㄧㄝˋ 貝ㄅㄟˋ 殼ㄎㄜˊ 珍ㄓㄣ 鑽ㄗㄨㄢˋ 金ㄐㄧㄣ 銀ㄧㄣˊ 銅ㄊㄨㄥˊ 鐵ㄊㄧㄝˇ 鋼ㄍㄤ 石ㄕˊ 沙ㄕㄚ 土ㄊㄨˇ 火ㄏㄨㄛˇ 雨ㄩˇ 雪ㄒㄩㄝˇ 雲ㄩㄣˊ 陽ㄧㄤˊ 月ㄩㄝˋ 亮ㄌㄧㄤˋ 海ㄏㄞˇ 洋ㄧㄤˊ 河ㄏㄜˊ 湖ㄏㄨˊ 山ㄕㄢ 森ㄙㄣ 林ㄌㄧㄣˊ 葉ㄧㄝˋ 田ㄊㄧㄢˊ 野ㄧㄝˇ 橋ㄑㄧㄠˊ 船ㄔㄨㄢˊ 踏ㄊㄚˋ 房ㄈㄤˊ 門ㄇㄣˊ 窗ㄔㄨㄤ 戶ㄏㄨˋ 桌ㄓㄨㄛ 椅ㄧˇ 床ㄔㄨㄤˊ 燈ㄉㄥ 電ㄉㄧㄢˋ 視ㄕˋ 腦ㄋㄠˇ 校ㄒㄧㄠˋ 店ㄉㄧㄢˋ 市ㄕˋ 夜ㄧㄝˋ 餐ㄘㄢ 廳ㄊㄧㄥ 廚ㄔㄨˊ 浴ㄩˋ 臥ㄨㄛˋ 客ㄎㄜˋ 牆ㄑㄧㄤˊ 屋ㄨ 院ㄩㄢˋ 廊ㄌㄤˊ 觀ㄍㄨㄢ 察ㄔㄚˊ 仔ㄗˇ 樂ㄌㄜˋ 歡ㄏㄨㄢ 喜ㄒㄧˇ 哭ㄎㄨ 笑ㄒㄧㄠˋ 怕ㄆㄚˋ 驚ㄐㄧㄥ 奇ㄑㄧˊ 怪ㄍㄨㄞˋ 漂ㄆㄧㄠˋ 淨ㄐㄧㄥˋ 靜ㄐㄧㄥˋ 鬧ㄋㄠˋ 冷ㄌㄥˇ 暖ㄋㄨㄢˇ 涼ㄌㄧㄤˊ 甜ㄊㄧㄢˊ 酸ㄙㄨㄢ 苦ㄎㄨˇ 辣ㄌㄧㄚˋ 鹹ㄒㄧㄢˊ 臭ㄔㄡˋ 軟ㄖㄨㄢˇ 硬ㄧㄥˋ 快ㄎㄨㄞˋ 早ㄗㄠˇ 晚ㄨㄢˇ 今ㄐㄧㄣ 昨ㄗㄨㄛˊ 年ㄋㄧㄢˊ 日ㄖˋ 秒ㄇㄧㄠˇ 春ㄔㄨㄣ 夏ㄒㄧㄚˋ 秋ㄑㄧㄡ 冬ㄉㄨㄥ 季ㄐㄧˋ 節ㄐㄧㄝˊ 禮ㄌㄧˇ 物ㄨˋ 信ㄒㄧㄣ 封ㄈㄥ 郵ㄧㄡˊ 鑰ㄧㄠˋ 匙ㄕˊ 傘ㄙㄢˇ 帽ㄇㄠˋ 衣ㄧ 服ㄈㄨˊ 褲ㄎㄨˋ 鞋ㄒㄧㄝˊ 巾ㄐㄧㄣ 牙ㄧㄚˊ 刷ㄕㄨㄚ 毛ㄇㄠˊ 肥ㄈㄟˊ 皂ㄗㄠˋ 洗ㄒㄧˇ 澡ㄗㄠˇ 睡ㄕㄨㄟˋ 覺ㄐㄩㄝˊ 飯ㄈㄢˋ 喝ㄏㄜ 茶ㄔㄚˊ 咖ㄎㄚ 啡ㄈㄟ 奶ㄋㄞˇ 麵ㄇㄧㄢˋ 湯ㄊㄤ 肉ㄖㄡˋ 豆ㄉㄡˋ 腐ㄈㄨˇ 會ㄏㄨㄟˋ 串ㄔㄨㄢˋ 支ㄓ 彩ㄘㄞˇ 延ㄧㄢˊ 注ㄓㄨˋ 陪ㄆㄟˊ'.split(' ').forEach(function (pair) { ZY_CHAR[pair.charAt(0)] = pair.slice(1); });
  var ZY_WORD = {};
  '數一數:ㄕㄨˇ,ㄧˋ,ㄕㄨˇ;數數看:ㄕㄨˇ,ㄕㄨˇ,ㄎㄢˋ;數數:ㄕㄨˇ,ㄕㄨˇ;數格:ㄕㄨˇ,ㄍㄜˊ;數邊:ㄕㄨˇ,ㄅㄧㄢ;數尖:ㄕㄨˇ,ㄐㄧㄢ;數塗:ㄕㄨˇ,ㄊㄨˊ;數圖:ㄕㄨˇ,ㄊㄨˊ;數記:ㄕㄨˇ,ㄐㄧˋ;數選:ㄕㄨˇ,ㄒㄩㄢˇ;數虛:ㄕㄨˇ,ㄒㄩ;數每:ㄕㄨˇ,ㄇㄟˇ;數後:ㄕㄨˇ,ㄏㄡˋ;數到:ㄕㄨˇ,ㄉㄠˋ;數出:ㄕㄨˇ,ㄔㄨ;數完:ㄕㄨˇ,ㄨㄢˊ;數錯:ㄕㄨˇ,ㄘㄨㄛˋ;數對:ㄕㄨˇ,ㄉㄨㄟˋ;數全:ㄕㄨˇ,ㄑㄩㄢˊ;數沒:ㄕㄨˇ,ㄇㄟˊ;數一:ㄕㄨˇ,ㄧˋ;數兩:ㄕㄨˇ,ㄌㄧㄤˇ;數三:ㄕㄨˇ,ㄙㄢ;數四:ㄕㄨˇ,ㄙˋ;自己數:ㄗˋ,ㄐㄧˇ,ㄕㄨˇ;慢慢數:ㄇㄢˋ,ㄇㄢˋ,ㄕㄨˇ;往上數:ㄨㄤˇ,ㄕㄤˋ,ㄕㄨˇ;直著數:ㄓˊ,ㄓㄜ˙,ㄕㄨˇ;都數:ㄉㄡ,ㄕㄨˇ;都要數:ㄉㄡ,ㄧㄠˋ,ㄕㄨˇ;一排數:ㄧˋ,ㄆㄞˊ,ㄕㄨˇ;條數:ㄊㄧㄠˊ,ㄕㄨˇ;銀行:ㄧㄣˊ,ㄏㄤˊ;長大:ㄓㄤˇ,ㄉㄚˋ;成長:ㄔㄥˊ,ㄓㄤˇ;長高:ㄓㄤˇ,ㄍㄠ;還原:ㄏㄨㄢˊ,ㄩㄢˊ;歸還:ㄍㄨㄟ,ㄏㄨㄢˊ;還給:ㄏㄨㄢˊ,ㄍㄟˇ;記得:ㄐㄧˋ,ㄉㄜ˙;切得:ㄑㄧㄝ,ㄉㄜ˙;排得:ㄆㄞˊ,ㄉㄜ˙;擺得:ㄅㄞˇ,ㄉㄜ˙;看得:ㄎㄢˋ,ㄉㄜ˙;做得:ㄗㄨㄛˋ,ㄉㄜ˙;覺得:ㄐㄩㄝˊ,ㄉㄜ˙;著名:ㄓㄨˋ,ㄇㄧㄥˊ;盡量:ㄐㄧㄣˋ,ㄌㄧㄤˋ;數量:ㄕㄨˋ,ㄌㄧㄤˋ;重量:ㄔㄨㄥˊ,ㄌㄧㄤˋ;容量:ㄖㄨㄥˊ,ㄌㄧㄤˋ;質量:ㄓˊ,ㄌㄧㄤˋ;分量:ㄈㄣˋ,ㄌㄧㄤˋ;空白:ㄎㄨㄥˋ,ㄅㄞˊ;空位:ㄎㄨㄥˋ,ㄨㄟˋ;空格:ㄎㄨㄥˋ,ㄍㄜˊ;愛好:ㄞˋ,ㄏㄠˋ;喜好:ㄒㄧˇ,ㄏㄠˋ;少年:ㄕㄠˋ,ㄋㄧㄢˊ;少女:ㄕㄠˋ,ㄋㄩˇ;教你:ㄐㄧㄠ,ㄋㄧˇ;教我:ㄐㄧㄠ,ㄨㄛˇ;教他:ㄐㄧㄠ,ㄊㄚ;教她:ㄐㄧㄠ,ㄊㄚ;睡覺:ㄕㄨㄟˋ,ㄐㄧㄠˋ;更新:ㄍㄥ,ㄒㄧㄣ;更換:ㄍㄥ,ㄏㄨㄢˋ;應用:ㄧㄥˋ,ㄩㄥˋ;反應:ㄈㄢˇ,ㄧㄥˋ;答應:ㄉㄚ,ㄧㄥˋ;上當:ㄕㄤˋ,ㄉㄤˋ;成為:ㄔㄥˊ,ㄨㄟˊ;作為:ㄗㄨㄛˋ,ㄨㄟˊ;相片:ㄒㄧㄤˋ,ㄆㄧㄢˋ;照相:ㄓㄠˋ,ㄒㄧㄤˋ;看守:ㄎㄢ,ㄕㄡˇ;出差:ㄔㄨ,ㄔㄞ;顛倒:ㄉㄧㄢ,ㄉㄠˇ;倒下:ㄉㄠˇ,ㄒㄧㄚˋ;跌倒:ㄉㄧㄝ,ㄉㄠˇ;轉圈:ㄓㄨㄢˋ,ㄑㄩㄢ;對稱:ㄉㄨㄟˋ,ㄔㄣˋ;薄荷:ㄅㄛˋ,ㄏㄜˊ;假期:ㄐㄧㄚˋ,ㄑㄧˊ;幾乎:ㄐㄧ,ㄏㄨ;了解:ㄌㄧㄠˇ,ㄐㄧㄝˇ;慢慢地:ㄇㄢˋ,ㄇㄢˋ,ㄉㄜ˙;快快地:ㄎㄨㄞˋ,ㄎㄨㄞˋ,ㄉㄜ˙;目的:ㄇㄨˋ,ㄉㄧˋ;首都:ㄕㄡˇ,ㄉㄨ;間隔:ㄐㄧㄢˋ,ㄍㄜˊ;處理:ㄔㄨˇ,ㄌㄧˇ;頭髮:ㄊㄡˊ,ㄈㄚˇ;結實:ㄐㄧㄝ,ㄕˊ;暖和:ㄋㄨㄢˇ,ㄏㄨㄛ˙;供給:ㄍㄨㄥ,ㄐㄧˇ;要求:ㄧㄠ,ㄑㄧㄡˊ;沒收:ㄇㄛˋ,ㄕㄡ;什麼:ㄕㄣˊ,ㄇㄜ˙;怎麼:ㄗㄣˇ,ㄇㄜ˙;我們:ㄨㄛˇ,ㄇㄣ˙;你們:ㄋㄧˇ,ㄇㄣ˙;他們:ㄊㄚ,ㄇㄣ˙;她們:ㄊㄚ,ㄇㄣ˙;它們:ㄊㄚ,ㄇㄣ˙;孩子:ㄏㄞˊ,ㄗ˙;盒子:ㄏㄜˊ,ㄗ˙;杯子:ㄅㄟ,ㄗ˙;桌子:ㄓㄨㄛ,ㄗ˙;椅子:ㄧˇ,ㄗ˙;房子:ㄈㄤˊ,ㄗ˙;兔子:ㄊㄨˋ,ㄗ˙;獅子:ㄕ,ㄗ˙;猴子:ㄏㄡˊ,ㄗ˙;東西:ㄉㄨㄥ,ㄒㄧ;媽媽:ㄇㄚ,ㄇㄚ˙;爸爸:ㄅㄚˋ,ㄅㄚ˙;哥哥:ㄍㄜ,ㄍㄜ˙;姐姐:ㄐㄧㄝˇ,ㄐㄧㄝ˙;弟弟:ㄉㄧˋ,ㄉㄧ˙;妹妹:ㄇㄟˋ,ㄇㄟ˙;第一:ㄉㄧˋ,ㄧ;之一:ㄓ,ㄧ;統一:ㄊㄨㄥˇ,ㄧ;萬一:ㄨㄢˋ,ㄧ;唯一:ㄨㄟˊ,ㄧ;音樂:ㄧㄣ,ㄩㄝˋ;快樂:ㄎㄨㄞˋ,ㄌㄜˋ;乾淨:ㄍㄢ,ㄐㄧㄥˋ;餅乾:ㄅㄧㄥˇ,ㄍㄢ;星期:ㄒㄧㄥ,ㄑㄧ;教小:ㄐㄧㄠ,ㄒㄧㄠˇ;教書:ㄐㄧㄠ,ㄕㄨ;教大家:ㄐㄧㄠ,ㄉㄚˋ,ㄐㄧㄚ'.split(';').forEach(function (entry) {
    var at = entry.indexOf(':');
    ZY_WORD[entry.slice(0, at)] = entry.slice(at + 1).split(',');
  });
  var ZY_MAX_WORD = 4;

  function zyTone(reading) {
    if (!reading) return 0;
    if (reading.indexOf('ˊ') >= 0) return 2;
    if (reading.indexOf('ˇ') >= 0) return 3;
    if (reading.indexOf('ˋ') >= 0) return 4;
    if (reading.indexOf('˙') >= 0) return 5;
    return 1;
  }

  /* 回傳與 text 逐字對齊的讀音陣列（非中文或未收錄為 null）。 */
  function zhuyinReadings(text) {
    text = String(text == null ? '' : text);
    var readings = [];
    var locked = [];
    var i = 0;
    while (i < text.length) {
      var matched = null;
      for (var len = Math.min(ZY_MAX_WORD, text.length - i); len >= 2; len--) {
        var word = text.slice(i, i + len);
        if (ZY_WORD[word]) { matched = word; break; }
      }
      if (matched) {
        ZY_WORD[matched].forEach(function (reading) { readings.push(reading); locked.push(true); });
        i += matched.length;
      } else {
        readings.push(ZY_CHAR[text.charAt(i)] || null);
        locked.push(false);
        i++;
      }
    }
    /* 一、不變調（詞彙覆寫已寫定的讀音不動）。 */
    for (var j = 0; j < text.length; j++) {
      if (locked[j]) continue;
      var ch = text.charAt(j);
      if (ch !== '一' && ch !== '不') continue;
      var nextTone = j + 1 < text.length ? zyTone(readings[j + 1]) : 0;
      if (!nextTone) continue; /* 後面是數字、標點或句尾，讀本調。 */
      if (ch === '一') readings[j] = nextTone === 4 ? 'ㄧˊ' : 'ㄧˋ';
      else if (nextTone === 4) readings[j] = 'ㄅㄨˊ';
    }
    return readings;
  }

  function escapeHTML(text) {
    return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* 純文字轉逐字注音 HTML（先跳脫，注音不進 aria，螢幕閱讀器只讀原文）。 */
  function zhuyinHTML(text) {
    text = String(text == null ? '' : text);
    var readings = zhuyinReadings(text);
    var html = '';
    for (var i = 0; i < text.length; i++) {
      if (readings[i]) {
        html += '<ruby class="zy-ruby">' + escapeHTML(text.charAt(i)) +
          '<rt aria-hidden="true">' + readings[i] + '</rt></ruby>';
      } else {
        html += escapeHTML(text.charAt(i));
      }
    }
    return html;
  }

  var ZY_SKIP = '.zy,.en,ruby,rt,script,style,svg,textarea,input,select,option,' +
    '.fraction-stack,.dots,.lives,[data-no-zy],[aria-hidden="true"]';

  /* 把 root 底下尚未注音的中文文字節點逐字加上 ruby；回傳新加注音的字數。
     已注音（ruby 內）、舊 .zy／英文 .en、圖形 SVG、選項值屬性都不動，
     所以判答、拖曳與進度完全不受影響。 */
  function annotateZhuyin(root) {
    if (!root || typeof document === 'undefined' || !document.createTreeWalker) return 0;
    var nodes = [];
    var walker = document.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */);
    var node;
    while ((node = walker.nextNode())) {
      if (!/[\u4e00-\u9fff]/.test(node.nodeValue)) continue;
      var parent = node.parentElement;
      if (!parent || (parent.closest && parent.closest(ZY_SKIP))) continue;
      nodes.push(node);
    }
    var added = 0;
    nodes.forEach(function (textNode) {
      var text = textNode.nodeValue;
      var readings = zhuyinReadings(text);
      if (!readings.some(function (reading) { return !!reading; })) return;
      var fragment = document.createDocumentFragment();
      var plain = '';
      function flush() {
        if (plain) { fragment.appendChild(document.createTextNode(plain)); plain = ''; }
      }
      for (var i = 0; i < text.length; i++) {
        if (readings[i]) {
          flush();
          var ruby = document.createElement('ruby');
          ruby.className = 'zy-ruby';
          ruby.appendChild(document.createTextNode(text.charAt(i)));
          var rt = document.createElement('rt');
          rt.setAttribute('aria-hidden', 'true');
          rt.textContent = readings[i];
          ruby.appendChild(rt);
          fragment.appendChild(ruby);
          added++;
        } else {
          plain += text.charAt(i);
        }
      }
      flush();
      textNode.parentNode.replaceChild(fragment, textNode);
    });
    return added;
  }

  /* 頁首：標題／副標中文逐字注音，舊 .zy 行（漏句、與中文對不齊）隱藏；
     回首頁與先看看／開始練習頁籤同樣處理，英文輔助行保留。 */
  function annotateHeaderZhuyin() {
    if (typeof document === 'undefined' || !document.querySelectorAll) return;
    Array.prototype.forEach.call(document.querySelectorAll('h1 .zh, .sub .zh'), function (zh) {
      annotateZhuyin(zh);
      var box = zh.closest ? zh.closest('h1, .sub') : null;
      if (box) {
        Array.prototype.forEach.call(box.querySelectorAll('.zy'), function (zy) {
          zy.classList.add('zy-replaced');
        });
      }
    });
    Array.prototype.forEach.call(document.querySelectorAll('.home-btn, .tabs button'), function (btn) {
      annotateZhuyin(btn);
      Array.prototype.forEach.call(btn.querySelectorAll('.zy'), function (zy) {
        zy.classList.add('zy-replaced');
      });
    });
  }

  /* 練習區（#play）與自由排列（#free）內容都是各關動態 render，
     用 MutationObserver 在每次 render 後補注音；注音本身造成的變動
     下一輪找不到未注音中文即停止，不會無限迴圈。先看看示範內文不動。 */
  function initZhuyin() {
    if (typeof document === 'undefined' || !document.getElementById) return;
    annotateHeaderZhuyin();
    ['play', 'free'].forEach(function (id) {
      var root = document.getElementById(id);
      if (!root) return;
      function refresh() {
        annotateZhuyin(root);
        Array.prototype.forEach.call(root.querySelectorAll('.zy'), function (zy) {
          zy.classList.add('zy-replaced');
        });
      }
      refresh();
      if (typeof MutationObserver !== 'undefined') {
        new MutationObserver(refresh)
          .observe(root, { childList: true, subtree: true, characterData: true });
      }
    });
  }

  function say(text, kind) {
    var message = document.getElementById('msg');
    if (message) {
      /* 分數關卡的回饋文字會先經 formatFractions 轉成上下分數 span 再傳入；
         一般文字先跳脫（例如「0.28 < 0.84」的 < 不能被當成標籤），
         只把分數 span 本身還原成 HTML，學生才看得到分子在上、分母在下，
         而不是原樣的 <span ...> 程式碼。 */
      /* 答對／答錯提醒逐字加注音（A3）；分數 span 原樣保留，
         其餘文字先跳脫再注音，「0.28 < 0.84」的 < 不會被當成標籤。 */
      var raw = String(text == null ? '' : text);
      var html = '';
      var last = 0;
      var fracRe = /<span class="fraction-stack" aria-label="([^"]*)"><span class="num">([^<]*)<\/span><span class="den">([^<]*)<\/span><\/span>/g;
      var match;
      while ((match = fracRe.exec(raw))) {
        html += zhuyinHTML(raw.slice(last, match.index));
        html += '<span class="fraction-stack" aria-label="' + escapeHTML(match[1]) +
          '"><span class="num">' + escapeHTML(match[2]) +
          '</span><span class="den">' + escapeHTML(match[3]) + '</span></span>';
        last = fracRe.lastIndex;
      }
      html += zhuyinHTML(raw.slice(last));
      message.innerHTML = html;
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

    /* A2：練習時在 body 標記 is-practice，common.css 據此收合頁首
       （標題注音／英文與副標藏起、頁籤並排縮小），題目與選項進首屏；
       回先看看移除標記，頁首完整恢復。首頁與自由排列沒有頁籤，不會被標記。 */
    function markMode(practice) {
      if (document.body && document.body.classList) {
        document.body.classList.toggle('is-practice', !!practice);
        document.body.classList.toggle('is-learn', !practice);
      }
    }

    function show(practice) {
      learn.hidden = practice;
      play.hidden = !practice;
      learnTab.setAttribute('aria-pressed', String(!practice));
      playTab.setAttribute('aria-pressed', String(practice));
      markMode(practice);
      if (practice && !hasQuestions()) start();
      /* 從示範底部的「開始練習」或完成畫面切換時，回到頂端，
         收合後的頁首＋題目才會完整落在首屏，不停在舊捲動位置。 */
      if (typeof window !== 'undefined' && window.scrollTo) window.scrollTo(0, 0);
    }

    markMode(!play.hidden);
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
      link.innerHTML = zhuyinHTML('下一關：' + next.titleZh + ' →');
    } else {
      link.href = 'index.html';
      link.innerHTML = zhuyinHTML('這個單元完成了！回首頁選下一個單元');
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
  initZhuyin();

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
    nextActivityFor: nextActivityFor,
    zhuyinHTML: zhuyinHTML,
    zhuyinReadings: zhuyinReadings,
    annotateZhuyin: annotateZhuyin
  };
})();

var rnd = CR.rnd, shuffle = CR.shuffle, say = CR.say, zoneAt = CR.zoneAt;
if (typeof module !== 'undefined' && module.exports) module.exports = CR;
