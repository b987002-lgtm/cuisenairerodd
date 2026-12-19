/* 積木玩數學：認識分數與同分母加減。
   教學順序：圓形／方塊平均切塊 → 認識塗色分數 → 分子與分母 →
   比較 → 等值分數 → 同分母加法 → 同分母減法。
   F1～F7 不做分數乘除與異分母加減；F8 介紹帶分數，F9～F11 再進入乘除。 */
var FractionActivity = (function () {
  'use strict';

  function F(n, d) { return MathCore.fraction(n, d == null ? 1 : d); }
  function shuffle(list) { return CR.shuffle(list.slice()); }
  function fracHTML(n, d) {
    return '<span class="fraction-stack" aria-label="' + d + ' 分之 ' + n + '"><span class="num">' + n + '</span><span class="den">' + d + '</span></span>';
  }

  function formatFractions(html) {
    return String(html).split(/(<\/?[a-zA-Z][^>]*>)/g).map(function(part){
      if(part.charAt(0)==='<')return part;
      return part
        .replace(/(\d+)又(\d+)\/(\d+)/g,function(_,whole,n,d){return whole+'又'+fracHTML(n,d);})
        .replace(/□\/(\d+)/g,function(_,d){return fracHTML('□',d);})
        .replace(/(\d+)\/□/g,function(_,n){return fracHTML(n,'□');})
        .replace(/(\d+)\/(\d+)/g,function(_,n,d){return fracHTML(n,d);});
    }).join('');
  }
  function displayF(f) { return f.denominator === 1 ? String(f.numerator) : fracHTML(f.numerator, f.denominator); }
  function plainF(f) { return f.denominator === 1 ? String(f.numerator) : f.numerator + '/' + f.denominator; }
  function stage(inner, caption, label) {
    return '<div class="fraction-stage">' + (label ? '<div class="whole-label">' + label + '</div>' : '') +
      inner + (caption ? '<div class="fraction-caption">' + caption + '</div>' : '') + '</div>';
  }

  function polar(cx, cy, r, angle) {
    var rad = (angle - 90) * Math.PI / 180;
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
  }
  function circleSVG(parts, shaded, options) {
    options = options || {};
    var proportions = options.proportions || Array(parts).fill(1);
    var total = proportions.reduce(function (a,b) { return a+b; }, 0);
    var shadedSet = Array.isArray(shaded) ? shaded : Array.from({length: shaded}, function (_,i) { return i; });
    var angle = options.start || 0, paths = '';
    proportions.forEach(function (size, index) {
      var sweep = size / total * 360;
      var p1 = polar(100,100,88,angle), p2 = polar(100,100,88,angle+sweep);
      var large = sweep > 180 ? 1 : 0;
      var d = proportions.length === 1
        ? 'M100,12 A88,88 0 1,1 99.9,12 Z'
        : 'M100,100 L' + p1[0].toFixed(2) + ',' + p1[1].toFixed(2) +
          ' A88,88 0 ' + large + ',1 ' + p2[0].toFixed(2) + ',' + p2[1].toFixed(2) + ' Z';
      paths += '<path class="part' + (shadedSet.indexOf(index) >= 0 ? ' shaded' : '') + ((options.alt||[]).indexOf(index)>=0?' alt':'') + '" data-part="' + index + '"' + (options.interactive?' tabindex="0" role="button" aria-label="第 '+(index+1)+' 份"':'') + ' d="' + d + '"></path>';
      angle += sweep;
    });
    return '<svg class="shape-svg' + (options.small ? ' small' : '') + '" viewBox="0 0 200 200" role="img" aria-label="圓形分成 ' + parts + ' 份，塗色 ' + shadedSet.length + ' 份">' + paths + '</svg>';
  }
  function gridFor(parts) {
    var grids = {1:[1,1],2:[2,1],3:[3,1],4:[2,2],5:[5,1],6:[3,2],8:[4,2],10:[5,2],12:[4,3]};
    return grids[parts] || [parts,1];
  }
  function squareSVG(parts, shaded, options) {
    options = options || {};
    var shadedSet = Array.isArray(shaded) ? shaded : Array.from({length: shaded}, function (_,i) { return i; });
    var rects = '';
    if (options.proportions) {
      var total = options.proportions.reduce(function(a,b){return a+b;},0), x = 16;
      options.proportions.forEach(function (size,index) {
        var w = size / total * 168;
        rects += '<rect class="part' + (shadedSet.indexOf(index)>=0?' shaded':'') + ((options.alt||[]).indexOf(index)>=0?' alt':'') + '" data-part="' + index + '"' + (options.interactive?' tabindex="0" role="button" aria-label="第 '+(index+1)+' 份"':'') + ' x="' + x.toFixed(2) + '" y="16" width="' + w.toFixed(2) + '" height="168"></rect>';
        x += w;
      });
    } else {
      var grid = gridFor(parts), cols = grid[0], rows = grid[1];
      var w = 168 / cols, h = 168 / rows;
      for (var i=0;i<parts;i++) {
        var col = i % cols, row = Math.floor(i / cols);
        rects += '<rect class="part' + (shadedSet.indexOf(i)>=0?' shaded':'') + ((options.alt||[]).indexOf(i)>=0?' alt':'') + '" data-part="' + i + '"' + (options.interactive?' tabindex="0" role="button" aria-label="第 '+(i+1)+' 份"':'') + ' x="' + (16+col*w) + '" y="' + (16+row*h) + '" width="' + w + '" height="' + h + '"></rect>';
      }
    }
    return '<svg class="shape-svg' + (options.small ? ' small' : '') + '" viewBox="0 0 200 200" role="img" aria-label="方塊分成 ' + parts + ' 份，塗色 ' + shadedSet.length + ' 份">' + rects + '</svg>';
  }
  function shapeHTML(shape, parts, shaded, options) {
    return shape === 'circle' ? circleSVG(parts, shaded, options) : squareSVG(parts, shaded, options);
  }
  function shapeStage(shape, parts, shaded, caption, label, options) {
    return stage('<div class="shape-row"><div class="shape-box">' + shapeHTML(shape,parts,shaded,options) + '</div></div>', caption, label || '一個整體');
  }
  function twoShapes(left, right, sign, caption) {
    return stage('<div class="compare-shapes"><div class="shape-box">' + left + '</div><div class="compare-sign">' + sign + '</div><div class="shape-box">' + right + '</div></div>', caption, '同一個大小的整體');
  }
  function operationShapes(shape, d, a, b, sign, caption, showResult) {
    var result = sign === '+' ? a + b : a - b;
    return stage('<div class="operation-shapes">' +
      shapeHTML(shape,d,a,{small:true}) + '<span class="operation-sign">' + sign + '</span>' +
      shapeHTML(shape,d,b,{small:true}) + '<span class="operation-sign">=</span>' +
      (showResult ? shapeHTML(shape,d,result,{small:true}) : '<span class="fraction-zone">□</span>') + '</div>',
      caption, '每一小份一樣大');
  }

  function option(value,label,wide){return{value:String(value),label:label==null?String(value):label,wide:!!wide};}
  /* 隨機參數一律走 CR.rnd/CR.shuffle，?seed= 可重現同一組題目。 */
  function pick(list){return list[CR.rnd(0,list.length-1)];}
  function pickShape(){return pick(['circle','square']);}
  function gcd(a,b){return b?gcd(b,a%b):a;}
  /* 反覆抽參數直到 key 在本輪未用過；抽不到就用最後一次（參數池都夠大，實務上不會發生）。 */
  function drawUnique(used,make,keyOf){
    var item=null,key='';
    for(var i=0;i<200;i++){item=make();key=keyOf(item);if(!used[key])break;}
    used[key]=true;return item;
  }
  function fractionOptions(correct,candidates){
    var seen={},options=[];
    [correct].concat(candidates||[]).concat([F(1,2),F(1,3),F(1,4),F(2,3),F(3,4),F(1,6),F(5,6),F(3,8),F(5,8),F(2,5),F(3,5),F(7,8),F(1,8),F(4,5)]).forEach(function(candidate){
      if(options.length>=4||!candidate||candidate.numerator<0)return;
      var f=F(candidate.numerator,candidate.denominator),key=f.numerator+'/'+f.denominator;
      if(!seen[key]){seen[key]=true;options.push(option(key,displayF(f)));}
    });
    return shuffle(options);
  }

  /* 保留未約分的寫法（例如圖是 4/6 就選 4/6），但以約分後的值去重，
     避免干擾項與答案等值而變成雙重正確；不足 4 個時用備用分數補齊。 */
  function rawFractionOptions(correct,candidates){
    var seen={},options=[];
    [correct].concat(candidates||[]).concat([
      {numerator:1,denominator:2},{numerator:1,denominator:3},{numerator:2,denominator:3},
      {numerator:1,denominator:4},{numerator:3,denominator:4},{numerator:1,denominator:6},
      {numerator:5,denominator:6},{numerator:3,denominator:8},{numerator:5,denominator:8},
      {numerator:2,denominator:5},{numerator:3,denominator:5},{numerator:7,denominator:8}
    ]).forEach(function(f){
      if(options.length>=4||!f||f.numerator<0||f.denominator<=0)return;
      var reduced=F(f.numerator,f.denominator),key=reduced.numerator+'/'+reduced.denominator;
      if(!seen[key]){seen[key]=true;options.push(option(f.numerator+'/'+f.denominator,fracHTML(f.numerator,f.denominator))); }
    });
    return shuffle(options);
  }
  function numberOptions(correct,candidates){
    var values=[correct].concat(candidates||[]).filter(function(v,i,list){return v>=0&&list.indexOf(v)===i;}).slice(0,4);
    for(var extra=correct+3;values.length<4;extra++)if(values.indexOf(extra)<0)values.push(extra);
    return shuffle(values.map(function(v){return option(v);}));
  }
  function textOptions(correct,wrongs){
    var seen={};seen[correct]=true;
    var unique=(wrongs||[]).filter(function(text){if(seen[text])return false;seen[text]=true;return true;});
    return shuffle([option('correct',correct,true)].concat(unique.map(function(text,i){return option('wrong'+(i+1),text,true);})));
  }
  function pictureOptions(items){
    var seen={},unique=items.filter(function(item){if(seen[item.label])return false;seen[item.label]=true;return true;});
    return shuffle(unique.map(function(item){var o=option(item.value,item.label);o.pic=true;return o;}));
  }
  function step(prompt,options,answer,feedback,wrong){return{prompt:prompt,options:options,answer:String(answer),feedback:feedback,wrong:wrong};}
  function question(prompt,visual,steps){
    var last=steps[steps.length-1];
    return{prompt:prompt,visual:visual,steps:steps,options:last.options||[],answer:last.answer,feedback:last.feedback,wrong:last.wrong,miss:0};
  }
  /* 答案寫法與圖一致：全部 d 份、塗色 n 份就選 n/d，不先約分。 */
  function fractionStep(n,d,candidates,feedback,wrong){
    return step('塗色部分是幾分之幾？',rawFractionOptions({numerator:n,denominator:d},candidates),
      n+'/'+d,feedback,wrong||'先數全部有幾份，再數塗色有幾份。');
  }

  function mixedDisplay(f) {
    var value = F(f.numerator, f.denominator);
    if (value.denominator === 1) return String(value.numerator);
    var whole = Math.floor(value.numerator / value.denominator);
    var rem = value.numerator % value.denominator;
    return whole && rem ? whole + '又' + fracHTML(rem, value.denominator) : fracHTML(value.numerator, value.denominator);
  }
  function mixedPlain(f) {
    var value = F(f.numerator, f.denominator);
    var whole = Math.floor(value.numerator / value.denominator);
    var rem = value.numerator % value.denominator;
    return whole && rem ? whole + '又' + rem + '/' + value.denominator : plainF(value);
  }
  function rationalOptions(correct, candidates) {
    var seen = {}, options = [];
    [correct].concat(candidates || []).concat([F(1,2),F(3,2),F(5,4),F(7,3),F(2,3),F(5,6),F(4,3),F(7,4),F(5,3),F(9,4),F(1,4),F(3,4)]).forEach(function(candidate){
      if(options.length>=4||!candidate||candidate.numerator<=0)return;
      var f=F(candidate.numerator,candidate.denominator),key=f.numerator+'/'+f.denominator;
      if(!seen[key]){seen[key]=true;options.push(option(key,mixedDisplay(f)));}
    });
    return shuffle(options);
  }
  function amountShapes(shape,d,numerator,caption,label,hideLabels){
    /* A18：練習圖不標「1、1、2/5」這類標籤，學生要自己數整體與剩下幾小份；示範才標。 */
    var whole=Math.floor(numerator/d),rem=numerator%d,html='<div class="shape-row">';
    for(var i=0;i<whole;i++)html+='<div class="shape-box">'+shapeHTML(shape,d,d,{small:true})+(hideLabels?'':'<span>1</span>')+'</div>';
    if(rem)html+='<div class="shape-box">'+shapeHTML(shape,d,rem,{small:true})+(hideLabels?'':'<span>'+rem+'/'+d+'</span>')+'</div>';
    html+='</div>';
    return stage(html,caption,label||'超過一個整體');
  }
  /* A20：方塊等值圖一律畫直條：每一份再切細時，塗色仍固定在原來左邊的區域，
     不會因 gridFor 換排法（例如 3 份 3×1 變 6 份 3×2）把粉紅重排到別的位置。 */
  function stripSquare(parts,shaded,options){
    options=options||{};
    return squareSVG(parts,shaded,{small:options.small,proportions:Array(parts).fill(1),alt:options.alt});
  }
  function equationStage(html,caption,label){
    return stage('<div class="equation-card">'+html+'</div>',caption,label||'算式推導');
  }
  function multiply(a,b){return MathCore.multiplyFractions(a,b);}
  function divide(a,b){return MathCore.divideFractions(a,b);}
  function reciprocal(f){return F(f.denominator,f.numerator);}
  function isMixed(f){return f.denominator>1&&f.numerator>f.denominator;}
  function operationAnswerStep(a,b,op,unit){
    var result=op==='×'?multiply(a,b):divide(a,b);
    /* A25：答錯提醒依題型只給一句具體提醒，乘法題不提醒除法、整數乘不提醒翻倒數。 */
    var wrong;
    if(op==='×'){
      if(isMixed(a)||isMixed(b))wrong='先把帶分數化成假分數，再分子乘分子、分母乘分母，最後約分。';
      else if(a.denominator===1||b.denominator===1)wrong='整數乘分子，分母不變，最後再約分。';
      else wrong='分子乘分子、分母乘分母，再約分；乘法不用翻倒數。';
    }else{
      wrong=(isMixed(a)||isMixed(b)?'先化成假分數，':'')+'左邊的數不變，只把右邊的數上下翻，再分子乘分子、分母乘分母。';
    }
    return step('最後算出答案是多少？',rationalOptions(result,[
      op==='×'?divide(a,b):multiply(a,b),
      F(result.numerator+result.denominator,result.denominator),
      F(Math.max(1,result.numerator-1),result.denominator)
    ]),result.numerator+'/'+result.denominator,
      '對了！'+mixedPlain(a)+' '+op+' '+mixedPlain(b)+' = '+mixedPlain(result)+(unit?'（'+unit+'）':'')+'。',
      wrong);
  }
  /* A24：帶分數乘除先由學生自己選出化好的假分數算式，系統不再先化好給他看。
     選項保留原運算符號（除法還沒翻倒數，那是下一步自己翻）。 */
  function convertStep(a,b,op){
    var correct=plainF(a)+' '+op+' '+plainF(b);
    var wrongs=[
      mixedPlain(a)+' '+op+' '+mixedPlain(b),
      plainF(reciprocal(a))+' '+op+' '+plainF(b),
      plainF(a)+' '+op+' '+plainF(reciprocal(b))
    ];
    if(isMixed(a)&&isMixed(b))wrongs.push(plainF(a)+' '+op+' '+mixedPlain(b));
    else if(isMixed(a))wrongs.push(mixedPlain(a)+' '+op+' '+plainF(b));
    return step('先自己把帶分數化成假分數，選出化好的算式。',
      textOptions(correct,wrongs.slice(0,3)),'correct',
      '對了！'+mixedPlain(a)+' = '+plainF(a)+(isMixed(b)?'，'+mixedPlain(b)+' = '+plainF(b):'')+'。',
      '化假分數：整數部分乘分母，再加分子，分母不變；還沒化好的帶分數不能直接算。');
  }
  function transformDivisionStep(a,b){
    return step('除法要改成乘法：把右邊的數上下翻，選出正確算式。',
      textOptions(mixedPlain(a)+' × '+mixedPlain(reciprocal(b)),[
        mixedPlain(a)+' × '+mixedPlain(b),
        mixedPlain(reciprocal(a))+' × '+mixedPlain(b),
        mixedPlain(a)+' ÷ '+mixedPlain(reciprocal(b))
      ]),'correct','對了！左邊的數不變，只把右邊的數上下翻。','只有右邊的數要上下翻，左邊不要動。');
  }

  function interactionStep(prompt,interaction,feedback,wrong){
    return{prompt:prompt,options:[],answer:'done',interaction:interaction,feedback:feedback,wrong:wrong};
  }
  function paintStep(prompt,shape,parts,target,feedback,options){
    options=options||{};
    return interactionStep(prompt,{type:'paint',shape:shape,parts:parts,target:target,
      initial:options.initial||[],locked:options.locked||[],alt:options.alt||[],
      unit:options.unit||'份',verb:options.verb||'塗色'},feedback,
      options.wrong||'數一數現在有幾份，再想想應該有幾份。');
  }
  function cutPaintStep(prompt,shape,targetParts,targetShaded,feedback){
    return interactionStep(prompt,{type:'cutPaint',shape:shape,targetParts:targetParts,target:targetShaded},feedback,
      '先選正確的平均分份數，再塗正確的小份數。');
  }
  function buildAmountStep(prompt,shape,d,numerator,feedback,wholes){
    return interactionStep(prompt,{type:'buildAmount',shape:shape,parts:d,target:numerator,wholes:wholes},feedback,
      '先塗滿完整的整體，再塗剩下的小份。');
  }
  function gridPaintStep(prompt,rows,cols,rowParts,colParts,feedback,caption){
    return interactionStep(prompt,{type:'gridPaint',rows:rows,cols:cols,rowParts:rowParts,colParts:colParts,target:rowParts*colParts,caption:caption},feedback,
      '要塗的是兩條色帶重疊的格子：上面 '+rowParts+' 橫排和左邊 '+colParts+' 直排交會的地方，塗滿、不要塗到外面。');
  }
  function shareStep(prompt,totalPieces,people,pieceLabel,feedback){
    return interactionStep(prompt,{type:'share',total:totalPieces,people:people,pieceLabel:pieceLabel},feedback,
      '每一人要一樣多，而且所有小份都要分完。');
  }
  function coverStep(prompt,targetLength,stripLength,feedback){
    return interactionStep(prompt,{type:'cover',target:targetLength,strip:stripLength},feedback,
      '把紙條一張一張鋪上去，看是不是剛好鋪滿。');
  }
  function flipStep(a,b){
    return interactionStep('動手把除法改成乘法：點一下右邊的數，把它上下翻。',
      {type:'flip',a:a,b:b},'對了！左邊的數不變，只把右邊的數上下翻（分子、分母上下交換），÷ 變成 ×。',
      '不要翻左邊；只有右邊的數要上下交換。');
  }
  /* A23：翻倒數前後都顯示假分數（整數寫成 n/1），上下交換看得見；
     不可翻前帶分數、翻後又化回帶分數（例如 2/9 直接變 4又1/2）。 */
  function flipDisplay(f){return fracHTML(f.numerator,f.denominator);}

  /* F8 示範用面積模型：預先畫好、不讓學生塗色或分割。
     直帶（黃）塗 colNum/colDen，橫帶（粉）塗 rowNum/rowDen，
     兩帶重疊的格子以雙色斜紋表示，格數就是答案的分子，
     全部格數（colDen×rowDen）就是答案的分母。 */
  function areaModelDemo(colNum,colDen,rowNum,rowDen,practice){
    var cells='';
    for(var r=0;r<rowDen;r++)for(var c=0;c<colDen;c++){
      var band=(r<rowNum?' row-band':'')+(c<colNum?' col-band':'');
      cells+='<div class="area-cell'+band+'" style="cursor:default" aria-hidden="true"></div>';
    }
    function swatch(style,label){
      return '<span style="display:inline-flex;align-items:center;gap:6px"><i style="width:18px;height:18px;border:2px solid var(--fg);border-radius:4px;display:inline-block;'+style+'"></i>'+label+'</span>';
    }
    var legend='<div style="display:flex;gap:14px;flex-wrap:wrap;justify-content:center;font-weight:850;margin-bottom:12px">'+
      swatch('background:var(--area-row)','粉色橫帶：'+rowDen+' 橫排塗 '+rowNum+' 橫排，是 '+rowNum+'/'+rowDen)+
      swatch('background:var(--area-col)','黃色直帶：'+colDen+' 直排塗 '+colNum+' 直排，是 '+colNum+'/'+colDen)+
      swatch('background:repeating-linear-gradient(45deg,var(--area-row) 0 8px,var(--area-col) 8px 16px)',practice?'斜紋：兩色重疊的地方':'斜紋：兩色重疊 '+(colNum*rowNum)+' 格')+
      '</div>';
    var grid='<div class="area-grid" role="img" aria-label="一個整體分成 '+colDen+' 直排、'+rowDen+' 橫排'+(practice?'':'，共 '+(colDen*rowDen)+' 格')+'；黃色直帶是 '+colDen+' 分之 '+colNum+'，粉色橫帶是 '+rowDen+' 分之 '+rowNum+(practice?'，斜紋是兩色重疊的地方':'，兩色重疊 '+(colNum*rowNum)+' 格')+'" style="grid-template-columns:repeat('+colDen+',1fr);width:min(300px,80vw);aspect-ratio:1">'+cells+'</div>';
    if(practice){
      /* 練習圖預先畫好、不讓學生塗色或分割；圖說只提示數格方法，不先公布格數與答案。 */
      return stage(legend+grid+'<div class="fraction-eq">'+fracHTML(rowNum,rowDen)+' × '+fracHTML(colNum,colDen)+' = ?</div>',
        '數一數：全部有幾格？斜紋重疊有幾格？重疊格數是答案的分子，全部格數是答案的分母，最後再約分。',
        '面積模型：雙色重疊');
    }
    var equation='<div class="fraction-eq">'+fracHTML(rowNum,rowDen)+' × '+fracHTML(colNum,colDen)+' = '+
      fracHTML(colNum*rowNum,colDen*rowDen)+' = '+displayF(F(colNum*rowNum,colDen*rowDen))+'</div>';
    return stage(legend+grid+equation,
      '全部有 '+colDen+' × '+rowDen+' = '+(colDen*rowDen)+' 格，兩色重疊有 '+colNum+' × '+rowNum+' = '+(colNum*rowNum)+' 格。',
      '面積模型：雙色重疊');
  }
  function demosForOld(level){
    if(level===1)return[
      {label:'圓形平均分',visual:shapeStage('circle',4,1,'圓形平均分成 4 份，每份一樣大。'),text:'一個整體平均分成 4 份，塗色 1 份，就是 1/4。'},
      {label:'方塊平均分',visual:shapeStage('square',6,1,'方塊平均分成 6 份，每份一樣大。'),text:'形狀換成方塊也一樣：平均分成 6 份，取 1 份是 1/6。'},
      {label:'不等分',visual:shapeStage('circle',3,1,'雖然切成 3 塊，但每一塊不一樣大。','不是平均分',{proportions:[1,2,3]}),text:'切成幾塊不夠，還要每一份一樣大，才能用分數表示。'}
    ];
    if(level===2)return[
      {label:'圓形 3/4',visual:shapeStage('circle',4,3,'全部 4 份，塗色 3 份。'),text:'分母寫全部份數 4，分子寫塗色份數 3，所以是 3/4。'},
      {label:'方塊 5/6',visual:shapeStage('square',6,5,'全部 6 份，塗色 5 份。'),text:'全部 6 份，塗色 5 份，是 5/6。'},
      {label:'塗色不相連',visual:shapeStage('square',8,[0,2,5],'塗色位置分散，仍然要數塗色份數。'),text:'不管塗色在哪裡，全部 8 份、塗色 3 份，就是 3/8。'}
    ];
    if(level===3)return[
      {label:'分母',visual:shapeStage('circle',8,3,'整體平均分成 8 份。'),text:'分母在下面，表示整體平均分成幾份。這裡分母是 8。'},
      {label:'分子',visual:shapeStage('square',8,3,'塗色 3 份。'),text:'分子在上面，表示取了幾份。這裡分子是 3，所以是 3/8；分子也表示有 3 個 1/8。'},
      {label:'單位分數個數',visual:shapeStage('circle',4,3,'3/4 是 3 個 1/4。'),text:'每一小份是單位分數 1/4，塗了 3 小份，就是 3 個 1/4，寫成 3/4。分子是幾，就有幾個單位分數。'},
      {label:'還差多少',visual:shapeStage('square',8,5,'已塗 5/8，沒塗的還有 3 小份。'),text:'一個整體是 8/8。已塗 5 小份是 5/8，沒塗的 3 小份是 3/8，所以還差 3/8 才是一個整體。先數沒塗的份數，再寫成完整分數。'}
    ];
    if(level===4)return[
      {label:'同分母比較',visual:twoShapes(shapeHTML('square',8,3,{small:true}),shapeHTML('square',8,5,{small:true}),'?','每份一樣大，塗色份數越多，分數越大。'),text:'3/8 和 5/8 每份一樣大，5 份比 3 份多，所以 5/8 比較大。'},
      {label:'單位分數比較',visual:twoShapes(shapeHTML('circle',3,1,{small:true}),shapeHTML('circle',6,1,{small:true}),'?','同一個整體，切得越細，每份越小。'),text:'1/3 比 1/6 大。分母越大，代表切得越細，每一份越小。'},
      {label:'用一半判斷',visual:twoShapes(shapeHTML('square',8,3,{small:true}),shapeHTML('square',8,5,{small:true}),'<','一半是 4 份：3 份還沒到一半，5 份超過一半。'),text:'先拿一半來比：8 份的一半是 4 份。3/8 塗 3 份，還沒到一半；5/8 塗 5 份，超過一半。所以不用通分就知道 3/8 < 5/8。'},
      {label:'同分子比較',visual:twoShapes(shapeHTML('circle',3,2,{small:true}),shapeHTML('circle',5,2,{small:true}),'>','都是塗 2 份，切成 3 份的每一份比較大。'),text:'分子相同時看每一份大小：2/3 是 2 個大份，2/5 是 2 個小份，所以 2/3 > 2/5。分母越小，每一份越大。'},
      {label:'接近一個整體',visual:shapeStage('square',8,7,'只差 1 份就塗滿。'),text:'7/8 只差 1/8 就到 1，所以很接近一個整體。'}
    ];
    if(level===5)return[
      {label:'1/2 的不同切法',visual:twoShapes(shapeHTML('circle',2,1,{small:true}),shapeHTML('circle',4,2,{small:true}),'=','塗色面積一樣大。'),text:'1/2 和 2/4 塗色面積一樣，所以是等值分數。'},
      {label:'再切細一點',visual:twoShapes(stripSquare(3,2,{small:true}),stripSquare(6,4,{small:true}),'=','每一份再切成 2 小份，塗色還在原來的地方。'),text:'2/3 的每一份再切成 2 小份，變成 4/6，塗色面積不變。'},
      {label:'不是等值',visual:twoShapes(shapeHTML('circle',2,1,{small:true}),shapeHTML('circle',3,2,{small:true}),'≠','塗色面積不一樣。'),text:'1/2 和 2/3 不一樣大。等值不是分子、分母各加 1。'},
      {label:'填空：同乘',visual:equationStage(fracHTML(2,3)+' = '+fracHTML('□',6),'先看分母變成幾倍，分子也要變成幾倍。','等值分數'),text:'2/3 = □/6。先看分母：3 × 2 = 6，每一份切成 2 小份；分子也要同乘 2：2 × 2 = 4，所以 □ = 4，2/3 = 4/6。分子、分母同乘同一個數，分數大小不變。'}
    ];
    if(level===6)return[
      {label:'2/6 + 3/6',visual:operationShapes('square',6,2,3,'+','2 小份加 3 小份，合起來是右邊的 5 小份。',true),text:'每一小份都是 1/6，2 份加 3 份是 5 份，所以 2/6+3/6=5/6。分母不變。'},
      {label:'加到一個整體',visual:operationShapes('circle',4,3,1,'+','3 小份加 1 小份，右邊剛好塗滿一個整體。',true),text:'3/4+1/4=4/4，也就是 1 個整體。'},
      {label:'還差多少到 1',visual:shapeStage('square',8,5,'已塗 5/8，還剩 3 小份。'),text:'5/8 再加 3/8 就塗滿，所以還差 3/8 到 1。'}
    ];
    if(level===8)return[
      {label:'1又1/4',visual:amountShapes('circle',4,5,'1 個完整圓形，再加 1/4 個圓形。'),text:'5/4 超過一個整體，可以寫成 1又1/4，這叫做帶分數。'},
      {label:'假分數化帶分數',visual:amountShapes('square',3,7,'7 個 1/3 可以組成 2 個整體，還剩 1/3。'),text:'7/3 = 2又1/3。先拿出完整的整體，剩下的是分數部分。'},
      {label:'帶分數化假分數',visual:amountShapes('circle',4,9,'2 個整體是 8/4，再加 1/4。'),text:'2又1/4 = 8/4+1/4 = 9/4。'}
    ];
    if(level===9)return[
      {label:'整數乘分數',visual:stage('<div class="shape-row">'+shapeHTML('square',4,3,{small:true})+shapeHTML('square',4,3,{small:true})+shapeHTML('square',4,3,{small:true})+'</div>','3 個 3/4 合起來。','分數乘法'),text:'3 × 3/4 是 3 個 3/4，共有 9 個 1/4，所以是 9/4 = 2又1/4。'},
      {label:'分數乘分數',visual:areaModelDemo(2,3,1,4),text:'粉色橫排是 1/4，黃色直排是 2/3。<br>兩色重疊有 2 格，全部有 12 格。<br>所以 1/4 × 2/3 = 2/12 = 1/6。<br>分子乘分子是重疊格數，分母乘分母是全部格數。'},
      {label:'先約分',visual:equationStage(fracHTML(3,4)+' × '+fracHTML(2,3)+' = '+fracHTML(1,2),'分子和分母有共同因數時可以先約分。'),text:'3/4 × 2/3，3 和 3 約掉、2 和 4 約成 1 和 2，答案是 1/2。'}
    ];
    if(level===10)return[
      {label:'平均分',visual:amountShapes('circle',3,7,'圖中是每一個人分到的量：2 個完整的薄餅，再加 1/3 個。','平均分'),text:'7 個薄餅平均分給 3 人。<br>每人分到 2 個完整的，再加 1/3 個。<br>7 ÷ 3 = 7/3 = 2又1/3。<br>除以 3，就是乘以 1/3。'},
      {label:'裡面有幾個',visual:stage('<div class="shape-row">'+stripSquare(5,[0],{small:true,alt:[1,2,3,4]})+'</div>','1 個方格切成 5 條，每條是 1/5，共有 5 個 1/5。','裡面有幾個'),text:'1 ÷ 1/5 = 5。1 裡面有 5 個 1/5。'},
      {label:'除以分數',visual:equationStage(fracHTML(3,5)+' ÷ '+fracHTML(5,6)+' = '+fracHTML(3,5)+' × '+fracHTML(6,5),'只把右邊的數上下翻。'),text:'為什麼要把右邊的數上下翻？除以 5/6 是問「3/5 裡面有幾個 5/6」。1 裡面有 6/5 個 5/6（因為 5/6 × 6/5 = 1），所以 3/5 裡面有 3/5 × 6/5 個。左邊的數不變，只把右邊的數上下翻（分子、分母上下交換），÷ 改成 ×，再約分：3/5 ÷ 5/6 = 3/5 × 6/5 = 18/25。'}
    ];
    if(level===11)return[
      {label:'帶分數乘法',visual:amountShapes('circle',4,9,'2又1/4 是 2 個完整的，再加 1/4。先化成假分數 9/4。'),text:'2又1/4 × 1又1/3<br>= 9/4 × 4/3 = 3。'},
      {label:'帶分數除法',visual:amountShapes('square',4,7,'1又3/4 是 1 個完整的，再加 3/4。先化成假分數 7/4。'),text:'1又3/4 ÷ 2又4/5<br>= 7/4 × 5/14 = 5/8。'},
      {label:'常見錯誤',visual:equationStage(mixedDisplay(F(3,2))+' × '+mixedDisplay(F(5,2))+' ≠ 1 × 2 + '+fracHTML(1,2)+' × '+fracHTML(1,2),'整數和分數分開乘是錯的：漏乘了中間兩塊。'),text:'錯誤算法：1又1/2 × 2又1/2 把整數、分數分開乘，得到 2 + 1/4 = 2又1/4，這是錯的。正確做法先化成假分數：3/2 × 5/2 = 15/4 = 3又3/4。帶分數乘法一定要先化成假分數。'},
      {label:'先估算',visual:equationStage(mixedDisplay(F(9,2))+' ÷ '+mixedDisplay(F(5,4))+' 大約在 3 和 4 之間','用乘法檢查商的範圍。'),text:'1又1/4 × 3 = 3又3/4，1又1/4 × 4 = 5，所以商在 3 和 4 之間。'}
    ];
    return[
      {label:'5/8 - 2/8',visual:operationShapes('square',8,5,2,'-','左邊原來 5 小份，拿走中間的 2 小份，右邊剩 3 小份。',true),text:'5 個 1/8 拿走 2 個，剩 3 個，所以 5/8-2/8=3/8。分母不變。'},
      {label:'1 - 3/8',visual:operationShapes('circle',8,8,3,'-','一個整體是 8/8，拿走 3 小份，剩 5 小份。',true),text:'1 可以看成 8/8，8/8-3/8=5/8。'},
      {label:'常見錯誤',visual:stage('<div class="equation-card">'+fracHTML(5,8)+' - '+fracHTML(2,8)+' ≠ <span class="wrong-example">'+fracHTML(3,0)+' ✕</span></div>','分母不能相減。'),text:'每一小份還是 1/8，大小沒有變，所以分母仍然是 8。'}
    ];
  }

  function demosFor(level){
    /* B10：F2 示範合併成分子分母一起看的 5 張，不再分開教上下。 */
    if(level===2)return [
      {label:'圓形 3/4',visual:shapeStage('circle',4,3,'全部 4 份，塗色 3 份。'),text:'分母在下面寫全部份數 4，分子在上面寫塗色份數 3，一起看是 3/4。'},
      {label:'方塊 5/6',visual:shapeStage('square',6,5,'全部 6 份，塗色 5 份。'),text:'全部 6 份，塗色 5 份，是 5/6。'},
      {label:'塗色不相連',visual:shapeStage('square',8,[0,2,5],'塗色位置分散，仍然要數塗色份數。'),text:'不管塗色在哪裡，全部 8 份、塗色 3 份，就是 3/8。'},
      {label:'幾個 1/4',visual:shapeStage('circle',4,3,'3/4 是 3 個 1/4。'),text:'每一小份是 1/4，塗了 3 小份，就是 3 個 1/4，寫成 3/4。'},
      {label:'還差多少',visual:shapeStage('square',8,5,'已塗 5/8，沒塗的還有 3 小份。'),text:'一個整體是 8/8。已塗 5 小份，沒塗的 3 小份是 3/8，所以還差 3/8 才是一個整體。'}
    ];
    return demosForOld(level>=3?level+1:level);
  }
  /* ===== F1～F10 題目產生器 =====
     每關固定 12 題、題型順序與原版相同，只用 CR.rnd/CR.shuffle 換數字與圖形參數，
     答案一律由參數計算；同一輪以 used 集合避免參數完全重複。 */
  function unequalProps(d){
    var props=[],big=CR.rnd(0,d-1);
    for(var i=0;i<d;i++)props.push(i===big?pick([2,3]):1);
    return props;
  }
  function scattered(n,d){
    var pos=[],i;
    for(i=0;i<d;i++)pos.push(i);
    for(var tries=0;tries<20;tries++){
      var chosen=shuffle(pos).slice(0,n).sort(function(a,b){return a-b;});
      if(chosen.some(function(v,index){return v!==index;}))return chosen;
    }
    return chosen;
  }
  /* 已約分的真分數 [分子,分母]；從參數池等機率抽，避免偏向小分母 */
  function properPair(minD,maxD){
    var pool=[];
    for(var d=minD;d<=maxD;d++)for(var n=1;n<d;n++)if(gcd(n,d)===1)pool.push([n,d]);
    return pick(pool);
  }
  /* 已約分的帶分數（假分數寫法）[分子,分母]，整數部分 1～maxWhole */
  function mixedPair(maxWhole,maxD){
    var pool=[];
    for(var d=2;d<=maxD;d++)for(var rem=1;rem<d;rem++)if(gcd(rem,d)===1)
      for(var whole=1;whole<=maxWhole;whole++)pool.push([whole*d+rem,d]);
    return pick(pool);
  }
  function pairKey(p){return p[0]+'/'+p[1];}

  function generateLevel1(){
    var qs=[],used={};
    for(var i=0;i<4;i++){
      (function(){
        var item=drawUnique(used,function(){return [pickShape(),pick([2,3,4,5,6,8])];},
          function(v){return 'eq'+v[1];});
        var shape=item[0],d=item[1];
        var otherD=pick([2,3,4,6,8].filter(function(v){return v!==d;}));
        qs.push(question('哪一個圖是平均分成 '+d+' 份？',stage('','看每一份是不是一樣大。','平均分'),[
          step('選出平均分的圖。',pictureOptions([
            {value:'equal',label:shapeHTML(shape,d,1,{small:true})},
            {value:'unequal',label:shapeHTML(shape,d,1,{small:true,proportions:unequalProps(d)})},
            {value:'whole',label:shapeHTML(shape,1,1,{small:true})},
            {value:'other',label:shapeHTML(shape,otherD,1,{small:true})}
          ]),'equal','對了！'+d+' 份每一份都一樣大。','不要只數塊數，要看每一份大小。')
        ]));
      })();
    }
    shuffle([2,3,4,5,6,8]).slice(0,6).forEach(function(d){
      var shape=pickShape();
      qs.push(question('塗色部分是幾分之幾？',shapeStage(shape,d,1,'先數全部有幾份，再數塗色有幾份。'),[
        fractionStep(1,d,[{numerator:2,denominator:d},{numerator:d-1,denominator:d},{numerator:1,denominator:Math.max(2,d-1)}],
          '對了！整體平均分成 '+d+' 份，塗色 1 份是 1/'+d+'。')
      ]));
    });
    var k=pick([3,4,5,6]),kShape=pickShape(),otherShape=kShape==='circle'?'square':'circle';
    qs.push(question('哪一個圖不能說每一塊都是 1/'+k+'？',stage('','找不等分的圖。','平均分'),[
      step('選出不等分的圖。',pictureOptions([
        {value:'unequal',label:shapeHTML(kShape,k,1,{small:true,proportions:unequalProps(k)})},
        {value:'equal',label:shapeHTML(kShape,k,1,{small:true})},
        {value:'equalOther',label:shapeHTML(otherShape,k,1,{small:true})},
        {value:'equalMore',label:shapeHTML(kShape,k,2,{small:true})}
      ]),'unequal','對了！'+k+' 塊不一樣大，不是平均分成 '+k+' 份。','每一塊一樣大，才是平均分。')
    ]));
    var m=pick([3,4,5,6,8]),mShape=pickShape(),shapeName=mShape==='circle'?'圓形':'方塊';
    qs.push(question('「切成 '+m+' 塊，每一塊一定是 1/'+m+'。」對嗎？',
      shapeStage(mShape,m,1,m+' 塊大小不一樣。','想一想',{proportions:unequalProps(m)}),[
      step('判斷這句話。',textOptions('不對，還要每一塊一樣大',
        ['對，只要有 '+m+' 塊就可以','對，塗色那一塊就是 1/'+m,'對，'+shapeName+'切成幾塊就是幾分之一']),
        'correct','對了！平均分是分數的前提。','圖中有 '+m+' 塊，但大小不同。')
    ]));
    return qs;
  }

  /* F2：看圖寫完整分數（分子在上、分母在下，一次呈現完整分數） */
  function generateCombinedLevel2(){
    var qs=[],used={};
    function drawND(allowHalf){
      return drawUnique(used,function(){
        var d=pick([3,4,5,6,8]),n=CR.rnd(1,d-1);
        if(!allowHalf&&2*n===d)n=n>1?n-1:n+1;
        return [n,d];
      },pairKey);
    }
    for(var i=0;i<5;i++){
      (function(index){
        var nd=drawND(true),n=nd[0],d=nd[1],shape=pickShape();
        var shaded=index===2&&n>1&&n<d-1?scattered(n,d):n;
        qs.push(question('塗色部分是幾分之幾？',shapeStage(shape,d,shaded,'先數全部份數，再數塗色份數。'),[
          fractionStep(n,d,[{numerator:d-n,denominator:d},{numerator:1,denominator:d},{numerator:Math.max(1,n-1),denominator:d}],
            '對了！全部 '+d+' 份，塗色 '+n+' 份，是 '+n+'/'+d+'。')
        ]));
      })(i);
    }
    for(var j=0;j<4;j++){
      (function(){
        var nd=drawND(true),n=nd[0],d=nd[1],shape=pickShape();
        qs.push(question('看圖選出完整分數。',shapeStage(shape,d,n,'分子寫在上面，分母寫在下面。'),[
          step('哪一個完整分數正確？',rawFractionOptions({numerator:n,denominator:d},
            [{numerator:d-n,denominator:d},{numerator:1,denominator:d},{numerator:Math.min(d-1,n+1),denominator:d}]),
            n+'/'+d,'對了！完整分數是 '+n+'/'+d+'。上面是分子，下面是分母。',
            '不要把分子和分母顛倒；一次看完整個分數。')
        ]));
      })();
    }
    var unit=drawND(false);
    qs.push(question(unit[0]+'/'+unit[1]+' 是幾個 1/'+unit[1]+'？',
      shapeStage(pickShape(),unit[1],unit[0],'完整分數 '+unit[0]+'/'+unit[1]+' 的每一小份是 1/'+unit[1]+'。'),[
      step('選出正確答案。',numberOptions(unit[0],[unit[1],1,unit[0]+unit[1]]),unit[0],
        '對了！'+unit[0]+'/'+unit[1]+' 是 '+unit[0]+' 個 1/'+unit[1]+'。','看完整分數上面的分子。')
    ]));
    var rest=drawND(false),rn=rest[0],rd=rest[1];
    qs.push(question('已經塗了 '+rn+'/'+rd+'，還差多少才是一個整體？',
      shapeStage(pickShape(),rd,rn,'數沒有塗色的份數，再寫成完整分數。'),[
      step('還差的完整分數是多少？',rawFractionOptions({numerator:rd-rn,denominator:rd},
        [{numerator:rn,denominator:rd},{numerator:Math.max(1,rd-rn-1),denominator:rd},{numerator:Math.min(rd-1,rd-rn+1),denominator:rd}]),
        (rd-rn)+'/'+rd,'對了！'+rn+'/'+rd+' 再加 '+(rd-rn)+'/'+rd+' 就是一個整體。',
        '數沒有塗色的份數，再寫成完整分數。')
    ]));
    var say=drawND(false),sn=say[0],sd=say[1];
    qs.push(question('哪一句話正確？',stage('<div class="equation-card">'+fracHTML(sn,sd)+'</div>','看完整分數的上下位置。','完整分數'),[
      step('選出正確說法。',textOptions(sn+' 在上面是分子，'+sd+' 在下面是分母',
        [sd+' 在上面是分子，'+sn+' 在下面是分母',sn+' 和 '+sd+' 都叫分子',sn+' 和 '+sd+' 都叫分母']),
        'correct','對了！完整分數中，分子在上、分母在下。','先看分數線上下。')
    ]));
    return qs;
  }

  function compareQuestion(shape,d,a,b){
    var bigger=Math.max(a,b),smaller=Math.min(a,b);
    /* 干擾項只能是圖中的較小分數，或明顯更小者（同分母分子更小／單位分數切得更細）；
       不可放比答案大的分數（例如 d/d 或分子比 bigger 大者），否則雙重正確。 */
    var distractors=[{numerator:smaller,denominator:d}];
    if(smaller>=3)distractors.push({numerator:smaller-1,denominator:d},{numerator:smaller-2,denominator:d});
    else if(smaller===2)distractors.push({numerator:1,denominator:d},{numerator:1,denominator:8});
    else distractors.push({numerator:1,denominator:8},{numerator:1,denominator:6});
    return question('哪一個分數比較大？',
      twoShapes(shapeHTML(shape,d,a,{small:true}),shapeHTML(shape,d,b,{small:true}),'?','每份一樣大，比較塗色份數。'),[
      step('選出比較大的分數。',rawFractionOptions({numerator:bigger,denominator:d},distractors),
        bigger+'/'+d,
        '對了！'+a+'/'+d+' 和 '+b+'/'+d+' 每份一樣大，塗 '+bigger+' 份比塗 '+smaller+' 份多，所以 '+bigger+'/'+d+' 比較大。','先看每一份是不是一樣大，再數塗色份數。')
    ]);
  }
  /* F3 比較：一律一眼可判斷（同分母／同分子／單位分數／和一半或一個整體比），不通分 */
  function generateLevel4(){
    var qs=[],used={};
    /* a、b 是 [分子,分母] 原始寫法：同分母／同分子的線索不能被約分消掉 */
    function obvious(a,b,reason){
      var cmp=a[0]*b[1]-b[0]*a[1],sign=cmp>0?'>':'<';
      return question('比較 '+a[0]+'/'+a[1]+' 和 '+b[0]+'/'+b[1]+'。',
        twoShapes(shapeHTML('square',a[1],a[0],{small:true}),shapeHTML('square',b[1],b[0],{small:true}),'?',
          '兩個整體一樣大，看圖就能判斷。'),[
        step('選出正確的比較符號。',textOptions(sign,[sign==='>'?'<':'>','=']),
          'correct','對了！'+a[0]+'/'+a[1]+' '+sign+' '+b[0]+'/'+b[1]+'。'+reason,'先看圖形大小，或和一半、一個整體比較。')
      ]);
    }
    function drawObvious(make){
      return drawUnique(used,make,function(v){return pairKey(v[0])+'|'+pairKey(v[1]);});
    }
    for(var i=0;i<2;i++){
      (function(){
        var item=drawUnique(used,function(){
          /* A19：差距下限，塗色面積差至少約四分之一個整體，一眼可判。 */
          var d,a,b,gap;
          do{d=pick([5,6,8]);a=CR.rnd(1,d-1);b=CR.rnd(1,d-1);gap=2;}while(Math.abs(a-b)<gap);
          return [d,a,b];
        },function(v){return 'same'+v[0]+'-'+Math.min(v[1],v[2])+'-'+Math.max(v[1],v[2]);});
        qs.push(compareQuestion(pickShape(),item[0],item[1],item[2]));
      })();
    }
    var unitDs;
    do{unitDs=shuffle([2,3,4,5,6,8]).slice(0,4).sort(function(x,y){return x-y;});}
    while(unitDs[1]<unitDs[0]*1.5); /* A19：最大與第二大的單位分數差距要一眼可判 */
    var unitSwap=pick([0,1]);
    qs.push(question('哪一個單位分數比較大？',
      twoShapes(circleSVG(unitDs[unitSwap],1,{small:true}),circleSVG(unitDs[1-unitSwap],1,{small:true}),'?','同一個整體，切得越細，每份越小。'),[
      step('選出比較大的單位分數。',fractionOptions(F(1,unitDs[0]),[F(1,unitDs[1]),F(1,unitDs[2]),F(1,unitDs[3])]),
        '1/'+unitDs[0],'對了！1/'+unitDs[0]+' 的每一份比 1/'+unitDs[1]+' 大。','分母越大，每一份越小。')
    ]));
    var near=drawObvious(function(){
      var d=pick([4,5,6,8]),e=pick([3,4,5,6]);
      return pick([0,1])?[[d-1,d],[1,e]]:[[1,e],[d-1,d]];
    });
    var nearLeftBig=near[0][0]*near[1][1]>near[1][0]*near[0][1];
    qs.push(obvious(near[0],near[1],nearLeftBig?'左邊接近一個整體，右邊只有一小份。':'右邊接近一個整體，左邊只有一小份。'));
    function halfPair(){
      var below=properPair(3,8),above=properPair(3,8);
      /* A19：離一半至少約 0.08（例如不用 4/9 對 5/9），看圖就知道在半邊哪一邊。 */
      if(below[0]/below[1]>0.42||above[0]/above[1]<0.58)return halfPair();
      return pick([0,1])?[below,above]:[above,below];
    }
    for(var h=0;h<2;h++){
      var hp=drawObvious(halfPair);
      var leftBig=hp[0][0]*hp[1][1]>hp[1][0]*hp[0][1];
      qs.push(obvious(hp[0],hp[1],leftBig?'左邊大於一半，右邊小於一半。':'左邊小於一半，右邊大於一半。'));
    }
    var sameDen=drawObvious(function(){
      var d,a,b,gap;
      do{d=pick([5,6,8]);a=CR.rnd(1,d-1);b=CR.rnd(1,d-1);gap=2;}while(Math.abs(a-b)<gap);
      return [[a,d],[b,d]];
    });
    qs.push(obvious(sameDen[0],sameDen[1],'分母相同，分子大的比較大。'));
    var sameNum=drawObvious(function(){
      var n,d1,d2;
      do{n=CR.rnd(2,4);d1=CR.rnd(n+1,6);d2=CR.rnd(d1+2,8);}while(n/d1-n/d2<0.08);
      return pick([0,1])?[[n,d1],[n,d2]]:[[n,d2],[n,d1]];
    });
    qs.push(obvious(sameNum[0],sameNum[1],'分子相同，分母小的每一份比較大。'));
    var vsHalf=drawObvious(function(){
      var d=pick([4,5,6,8]);
      return pick([0,1])?[[d-1,d],[1,2]]:[[1,2],[d-1,d]];
    });
    qs.push(obvious(vsHalf[0],vsHalf[1],'一邊接近一個整體，一邊剛好一半。'));
    var pool;
    do{pool=shuffle([[1,2],[2,3],[3,4],[5,6],[7,8],[3,5],[5,8],[2,5],[4,5],[3,8],[1,3]]).slice(0,4);}
    while((function(){var v=pool.map(function(q){return q[0]/q[1];}).sort(function(x,y){return y-x;});return v[0]-v[1]<0.1;})());
    var closest=pool.reduce(function(best,p){return p[0]/p[1]>best[0]/best[1]?p:best;},pool[0]);
    qs.push(question('哪一個最接近一個整體？',
      stage('<div class="shape-row">'+pool.map(function(p){return shapeHTML('square',p[1],p[0],{small:true});}).join('')+'</div>','看哪一個只差最少。','比較分數'),[
      step('選出最接近 1 的分數。',fractionOptions(F(closest[0],closest[1]),
        pool.filter(function(p){return p!==closest;}).map(function(p){return F(p[0],p[1]);})),
        F(closest[0],closest[1]).numerator+'/'+F(closest[0],closest[1]).denominator,
        '對了！'+closest[0]+'/'+closest[1]+' 距離一個整體最近。','看距離一個整體還差多少。')
    ]));
    var aboveHalf=null,belows=[];
    while(!aboveHalf||belows.length<3){
      var cand=properPair(3,8);
      if(cand[0]/cand[1]>=0.6&&!aboveHalf)aboveHalf=cand;
      else if(cand[0]/cand[1]<=0.42&&belows.every(function(p){return pairKey(p)!==pairKey(cand);}))belows.push(cand);
    }
    var halfPool=shuffle([aboveHalf].concat(belows));
    qs.push(question('哪一個比 1/2 大？',
      stage('<div class="shape-row">'+halfPool.map(function(p){return shapeHTML('square',p[1],p[0],{small:true});}).join('')+'</div>','拿 1/2（一半）來比。','比較分數'),[
      step('選出比 1/2 大的分數。',fractionOptions(F(aboveHalf[0],aboveHalf[1]),belows.map(function(p){return F(p[0],p[1]);})),
        aboveHalf[0]+'/'+aboveHalf[1],'對了！'+aboveHalf[0]+'/'+aboveHalf[1]+' 超過一半。','分子超過分母的一半。')
    ]));
    var orderD,nums;
    do{orderD=pick([6,8]);nums=shuffle([1,2,3,4,5,6,7,8,9].filter(function(v){return v<orderD;})).slice(0,3).sort(function(x,y){return x-y;});}
    while(nums[1]-nums[0]<2||nums[2]-nums[1]<2);
    var orderText=nums.map(function(n){return n+'/'+orderD;});
    /* 圖的左右順序不可就是答案（也不可剛好反序）：打亂到既非由小到大、也非由大到小。 */
    var displayNums=shuffle(nums);
    while(displayNums.join(',')===nums.join(',')||displayNums.join(',')===nums.slice().reverse().join(','))displayNums=shuffle(nums);
    qs.push(question('由小到大排，哪一個順序正確？',
      stage('<div class="shape-row">'+displayNums.map(function(n){return shapeHTML('square',orderD,n,{small:true});}).join('')+'</div>','三個圖沒有照大小排好，自己比較塗色面積。','排序'),[
      step('選出正確順序。',textOptions(orderText.join(' < '),[
        [orderText[2],orderText[1],orderText[0]].join(' < '),
        [orderText[1],orderText[0],orderText[2]].join(' < '),
        [orderText[0],orderText[2],orderText[1]].join(' < ')
      ]),'correct','對了！塗色面積由小到大就是這個順序。','直接看圖形大小。')
    ]));
    return qs;
  }

  function equivalentQuestion(a,b,c,d,shape){
    var cmp=MathCore.compareFractions(F(a,b),F(c,d));
    var correct=cmp===0?'一樣大，是等值分數':(cmp>0?'左邊比較大':'右邊比較大');
    var feedback=cmp===0
      ?'對了！'+a+'/'+b+' = '+c+'/'+d+'，塗色面積一樣。'
      :'對了！'+a+'/'+b+(cmp>0?' 比 ':' 比 ')+c+'/'+d+(cmp>0?' 大。':' 小。');
    return question('兩個圖的塗色面積一樣大嗎？',
      twoShapes(shape==='square'?stripSquare(b,a,{small:true}):shapeHTML(shape,b,a,{small:true}),
        shape==='square'?stripSquare(d,c,{small:true}):shapeHTML(shape,d,c,{small:true}),'?','比較塗色面積。'),[
      step('判斷是否等值。',textOptions(correct,
        ['一樣大，是等值分數','左邊比較大','右邊比較大','切法不同，面積一定不同'].filter(function(t){return t!==correct;})),
        'correct',feedback,'把兩個圖的塗色面積對齊看。')
    ]);
  }
  function generateLevel5(){
    var qs=[],used={};
    function drawBase(kind){
      return drawUnique(used,function(){
        var base=properPair(2,4),k=pick([2,3]);
        if(base[1]*k>8)k=2;
        return [base[0],base[1],k];
      },function(v){return kind+v[0]+'/'+v[1];});
    }
    for(var i=0;i<4;i++){
      (function(index){
        var item=drawBase('pic'),a=item[0],b=item[1],k=item[2];
        if(index===3){
          /* 一題不是等值：右邊多塗一小份，面積明顯較大 */
          qs.push(equivalentQuestion(a,b,a*k+1,b*k,pickShape()));
        }else{
          qs.push(equivalentQuestion(a,b,a*k,b*k,pickShape()));
        }
      })(i);
    }
    for(var j=0;j<4;j++){
      (function(){
        var item=drawBase('same'),a=item[0],b=item[1],k=item[2];
        var distractors=[];
        while(distractors.length<3){
          var cand=properPair(2,8);
          if(cand[0]*b===a*cand[1])continue;
          if(distractors.some(function(p){return p[0]*cand[1]===cand[0]*p[1];}))continue;
          distractors.push(cand);
        }
        qs.push(question('哪一個分數和 '+a+'/'+b+' 一樣大？',
          shapeStage(pickShape(),b,a,'找塗色面積一樣的分數。'),[
          step('選出等值分數。',rawFractionOptions({numerator:a*k,denominator:b*k},
            distractors.map(function(p){return {numerator:p[0],denominator:p[1]};})),
            (a*k)+'/'+(b*k),'對了！'+a+'/'+b+' = '+(a*k)+'/'+(b*k)+'。','每一份再切細，塗色面積不變。')
        ]));
      })();
    }
    for(var t=0;t<3;t++){
      (function(){
        var item=drawBase('fill'),a=item[0],b=item[1],k=item[2],answer=a*k;
        qs.push(question(a+'/'+b+' = □/'+(b*k)+'，空格是多少？',
          stage('<div class="equation-card">'+a+'/'+b+' = □/'+(b*k)+'</div>','每一份切成 '+k+' 小份，塗色面積要和左邊一樣大。','等值分數'),[
          step('空格是多少？',numberOptions(answer,[answer+1,answer-1,answer+2]),answer,
            '對了！分母乘以 '+k+'，分子也乘以 '+k+'，空格是 '+answer+'：'+a+'/'+b+' = '+answer+'/'+(b*k)+'。','看分母變成幾倍，分子也要變成幾倍。')
        ]));
      })();
    }
    var nonEq=drawUnique(used,function(){
      var base=properPair(2,5);
      return [base[0],base[1],base[0]+1,base[1]+1];
    },function(v){return 'non'+v[0]+'/'+v[1];});
    var eqPairs=[];
    while(eqPairs.length<3){
      var item=drawBase('eqpair');
      eqPairs.push(item[0]+'/'+item[1]+' 和 '+(item[0]*item[2])+'/'+(item[1]*item[2]));
    }
    /* 圖與圖說不可只秀正確那一組或先說面積不一樣，否則洩答；只給等值的判準提醒。 */
    qs.push(question('哪一組不是等值分數？',
      twoShapes(shapeHTML('circle',2,1,{small:true}),shapeHTML('circle',4,2,{small:true}),'=','等值分數的塗色面積一樣大，分子、分母同乘同一個數。逐組檢查下面的選項。'),[
      step('選出不是等值的一組。',textOptions(nonEq[0]+'/'+nonEq[1]+' 和 '+nonEq[2]+'/'+nonEq[3],eqPairs),
        'correct','對了！分子、分母各加 1 不會等值。','等值是每一份再平均切細。')
    ]));
    return qs;
  }

  /* F5/F6 尚未教約分（約分在 F8 乘法才教）：計算題答案與選項一律用未約分形式，
     分母不變，和示範「分母不變，只把分子相加／相減」一致，避免回饋矛盾。 */
  function additionQuestion(shape,d,a,b,scaffold,word){
    var steps=[];
    if(scaffold){
      steps.push(step('每一小份是幾分之幾？',fractionOptions(F(1,d),[F(1,a+b),F(2,d),F(1,Math.max(2,d-1))]),'1/'+d,
        '對了！整體平均分成 '+d+' 份，每小份是 1/'+d+'。','先看分母。'));
    }
    steps.push(step('一共塗了幾小份？答案是多少？',
      rawFractionOptions({numerator:a+b,denominator:d},
        [{numerator:a,denominator:d},{numerator:b,denominator:d},{numerator:Math.max(0,a+b-1),denominator:d}]),
      (a+b)+'/'+d,
      '對了！'+a+'/'+d+' + '+b+'/'+d+' = '+(a+b)+'/'+d+(a+b===d?'，也就是 1 個整體':'')+'。分母不變，只把分子相加。',
      '每一小份大小不變，分母不能相加。'));
    return question(word||('計算：'+a+'/'+d+' + '+b+'/'+d),
      operationShapes(shape,d,a,b,'+','把塗色小份合起來數。'),steps);
  }
  function generateLevel6(){
    var qs=[],used={};
    function drawAdd(full){
      return drawUnique(used,function(){
        var d=pick([4,5,6,8]),a=CR.rnd(1,d-2);
        return [d,a,full?d-a:CR.rnd(1,d-a-1)];
      },function(v){return 'add'+v[0]+'-'+Math.min(v[1],v[2])+'-'+Math.max(v[1],v[2]);});
    }
    /* [是否分步引導, 是否剛好加到一個整體]，其餘題目和都小於 1 */
    [[true,false],[true,false],[false,false],[false,false],[false,false],
     [false,false],[true,true],[false,true],[false,false]].forEach(function(slot){
      var item=drawAdd(slot[1]);
      qs.push(additionQuestion(pickShape(),item[0],item[1],item[2],slot[0]));
    });
    var word=drawAdd(false),food=pick([['一塊蛋糕','吃了'],['一條緞帶','剪了'],['一瓶果汁','喝了'],['一塊披薩','吃了']]);
    qs.push(additionQuestion(pickShape(),word[0],word[1],word[2],false,
      food[0]+'上午'+food[1]+' '+word[1]+'/'+word[0]+'，下午'+food[1]+' '+word[2]+'/'+word[0]+'，一共'+food[1]+'幾分之幾？'));
    var rest=drawUnique(used,function(){
      var d=pick([5,6,8]);return [d,CR.rnd(1,d-1)];
    },function(v){return 'rest'+v[0]+'-'+v[1];});
    qs.push(question('已經塗了 '+rest[1]+'/'+rest[0]+'，還差多少到 1？',
      shapeStage('square',rest[0],rest[1],'數沒有塗色的小份。'),[
      step('選出還差的分數。',rawFractionOptions({numerator:rest[0]-rest[1],denominator:rest[0]},
        [{numerator:rest[1],denominator:rest[0]},{numerator:Math.max(1,rest[0]-rest[1]-1),denominator:rest[0]},{numerator:Math.min(rest[0]-1,rest[0]-rest[1]+1),denominator:rest[0]}]),
        (rest[0]-rest[1])+'/'+rest[0],
        '對了！'+rest[1]+'/'+rest[0]+'+'+(rest[0]-rest[1])+'/'+rest[0]+'='+rest[0]+'/'+rest[0]+'，也就是 1。','數一數沒有塗色的小份有幾份。')
    ]));
    var miss=drawAdd(false);
    qs.push(question('□/'+miss[0]+' + '+miss[2]+'/'+miss[0]+' = '+(miss[1]+miss[2])+'/'+miss[0]+'，空格是多少？',
      /* A18：缺分子那一圖不預先塗好，學生要自己想幾小份加起來等於總份數。 */
      stage('<div class="operation-shapes">'+stripSquare(miss[0],0,{small:true})+'<span class="operation-sign">+</span>'+
        stripSquare(miss[0],miss[2],{small:true})+'<span class="operation-sign">=</span>'+
        stripSquare(miss[0],miss[1]+miss[2],{small:true})+'</div>',
        '左邊還沒塗色。想一想：幾小份加 '+miss[2]+' 小份，會等於右邊的總份數？','每一小份一樣大'),[
      step('填入分子。',numberOptions(miss[1],[miss[2],miss[1]+miss[2],miss[1]+miss[2]+2]),miss[1],
        '對了！'+miss[1]+'/'+miss[0]+'+'+miss[2]+'/'+miss[0]+'='+(miss[1]+miss[2])+'/'+miss[0]+'。','分母不變，只看分子。')
    ]));
    return qs;
  }

  function subtractionQuestion(shape,d,a,b,scaffold,word){
    var steps=[];
    if(scaffold){
      steps.push(step('每一小份是幾分之幾？',fractionOptions(F(1,d),[F(1,a),F(2,d),F(1,Math.max(2,d-1))]),'1/'+d,
        '對了！每一小份是 1/'+d+'。','先看分母。'));
    }
    steps.push(step('拿走後還剩幾小份？答案是多少？',
      rawFractionOptions({numerator:a-b,denominator:d},
        [{numerator:b,denominator:d},{numerator:a-b+1,denominator:d},{numerator:Math.max(0,a-b-1),denominator:d}]),
      (a-b)+'/'+d,
      '對了！'+a+'/'+d+' - '+b+'/'+d+' = '+(a-b)+'/'+d+'。分母不變，只把分子相減。',
      '每一小份大小不變，分母不能相減。'));
    var remain=[],taken=[],i;
    for(i=0;i<a-b;i++)remain.push(i);
    for(i=a-b;i<a;i++)taken.push(i);
    return question(word||('計算：'+a+'/'+d+' - '+b+'/'+d),
      shapeStage(shape,d,remain,'粉紅是剩下的，黃色是要拿走的 '+b+' 小份。','每一小份一樣大',{alt:taken}),steps);
  }
  function generateLevel7(){
    var qs=[],used={};
    function drawSub(){
      return drawUnique(used,function(){
        var d=pick([4,5,6,8]),a=CR.rnd(2,d),b=CR.rnd(1,a-1);
        return [d,a,b];
      },function(v){return 'sub'+v[0]+'-'+v[1]+'-'+v[2];});
    }
    [true,true,false,false,false,false].forEach(function(scaffold){
      var item=drawSub();
      qs.push(subtractionQuestion(pickShape(),item[0],item[1],item[2],scaffold));
    });
    var whole=drawUnique(used,function(){
      var d=pick([4,5,6,8]);return [d,CR.rnd(1,d-1)];
    },function(v){return 'whole'+v[0]+'-'+v[1];});
    qs.push(question('計算：1 - '+whole[1]+'/'+whole[0],
      shapeStage('circle',whole[0],whole[0],'一個整體平均分成 '+whole[0]+' 份，就是 '+whole[0]+'/'+whole[0]+'。'),[
      step('先把 1 看成幾分之幾？',rawFractionOptions({numerator:whole[0],denominator:whole[0]},
        [{numerator:1,denominator:whole[0]},{numerator:whole[1],denominator:whole[0]},{numerator:whole[0]-1,denominator:whole[0]}]),
        whole[0]+'/'+whole[0],'對了！1 = '+whole[0]+'/'+whole[0]+'。','整體平均分成 '+whole[0]+' 份，全部塗滿是 '+whole[0]+'/'+whole[0]+'。'),
      step(whole[0]+'/'+whole[0]+' - '+whole[1]+'/'+whole[0]+' = 多少？',
        rawFractionOptions({numerator:whole[0]-whole[1],denominator:whole[0]},
          [{numerator:whole[1],denominator:whole[0]},{numerator:Math.max(0,whole[0]-whole[1]-1),denominator:whole[0]},{numerator:whole[0]-1,denominator:whole[0]}]),
        (whole[0]-whole[1])+'/'+whole[0],'對了！還剩 '+(whole[0]-whole[1])+' 小份，是 '+(whole[0]-whole[1])+'/'+whole[0]+'。','分母不變，分子相減。')
    ]));
    var ribbon=drawUnique(used,function(){
      var d=pick([5,6,8]);return [d,CR.rnd(1,d-1)];
    },function(v){return 'ribbon'+v[0]+'-'+v[1];});
    qs.push(question('一條緞帶用了 '+ribbon[1]+'/'+ribbon[0]+'，還剩幾分之幾？',
      shapeStage('square',ribbon[0],ribbon[1],'塗色是用掉的部分。'),[
      step('選出剩下的分數。',rawFractionOptions({numerator:ribbon[0]-ribbon[1],denominator:ribbon[0]},
        [{numerator:ribbon[1],denominator:ribbon[0]},{numerator:Math.max(1,ribbon[0]-ribbon[1]-1),denominator:ribbon[0]},{numerator:Math.min(ribbon[0]-1,ribbon[0]-ribbon[1]+1),denominator:ribbon[0]}]),
        (ribbon[0]-ribbon[1])+'/'+ribbon[0],
        '對了！1-'+ribbon[1]+'/'+ribbon[0]+'='+(ribbon[0]-ribbon[1])+'/'+ribbon[0]+'。','數沒有塗色的小份。')
    ]));
    var cake=drawSub();
    qs.push(subtractionQuestion(pickShape(),cake[0],cake[1],cake[2],false,
      '一塊蛋糕有 '+cake[1]+'/'+cake[0]+'，吃掉 '+cake[2]+'/'+cake[0]+'，還剩幾分之幾？'));
    var miss=drawSub();
    qs.push(question(miss[1]+'/'+miss[0]+' - □/'+miss[0]+' = '+(miss[1]-miss[2])+'/'+miss[0]+'，空格是多少？',
      shapeStage('square',miss[0],miss[1],'想一想拿走幾小份會剩 '+(miss[1]-miss[2])+' 小份。'),[
      step('填入分子。',numberOptions(miss[2],[miss[1]-miss[2],miss[1],miss[0]]),miss[2],
        '對了！'+miss[1]+'/'+miss[0]+'-'+miss[2]+'/'+miss[0]+'='+(miss[1]-miss[2])+'/'+miss[0]+'。','分母不變，只看分子。')
    ]));
    var judge=drawSub();
    qs.push(question('判斷：'+judge[1]+'/'+judge[0]+' - '+judge[2]+'/'+judge[0]+' = '+(judge[1]-judge[2])+'/0，對嗎？',
      shapeStage('square',judge[0],judge[1],'每一小份還是 1/'+judge[0]+'。'),[
      step('選出正確判斷。',textOptions('不對，答案是 '+(judge[1]-judge[2])+'/'+judge[0],
        ['對，分母也要相減','不對，答案是 '+(judge[1]+judge[2])+'/'+judge[0],'不對，答案是 '+(judge[1]-judge[2])+'/'+(judge[0]+judge[0])]),
        'correct','對了！分母不變，只把分子相減。','每一小份大小沒有變。')
    ]));
    var last=drawSub();
    qs.push(subtractionQuestion(pickShape(),last[0],last[1],last[2],false));
    return qs;
  }

  /* F7 帶分數（在乘除之前） */
  function generateLevel8(){
    var qs=[],used={};
    function drawMixed(){
      return drawUnique(used,function(){return mixedPair(2,8);},pairKey);
    }
    for(var i=0;i<4;i++){
      (function(){
        var p=drawMixed(),result=F(p[0],p[1]);
        qs.push(question('圖中合起來是多少？',
          amountShapes(pickShape(),p[1],p[0],'先看完整整體，再看剩下幾小份。',null,true),[
          step('選出帶分數。',rationalOptions(result,[F(p[0]-p[1],p[1]),F(p[0]+1,p[1]),F(p[0]-1,p[1])]),
            result.numerator+'/'+result.denominator,
            '對了！'+p[0]+'/'+p[1]+' = '+mixedPlain(result)+'。','先數有幾個完整整體。')
        ]));
      })();
    }
    for(var j=0;j<4;j++){
      (function(){
        var p=drawMixed(),f=F(p[0],p[1]);
        qs.push(question('把 '+plainF(f)+' 化成帶分數。',
          amountShapes('square',p[1],p[0],'把小份組成完整整體，再看剩下幾小份。',null,true),[
          step('選出帶分數。',rationalOptions(f,[F(p[0]-p[1],p[1]),F(p[0]+1,p[1]),F(p[0]-1,p[1])]),
            f.numerator+'/'+f.denominator,'對了！'+plainF(f)+' = '+mixedPlain(f)+'。','分子裡有幾個分母，就是幾個整體。')
        ]));
      })();
    }
    for(var t=0;t<4;t++){
      (function(){
        var p=drawMixed(),f=F(p[0],p[1]);
        /* 化假分數的選項一律假分數形式（同分母、分子不小於分母），不可用 mixedDisplay
           把答案顯示回帶分數，否則選項裡根本沒有要選的假分數（例如 21/8）。 */
        var numerators=[p[0]+p[1],p[0]+1,p[0]-1].filter(function(n,i,list){
          return n>=p[1]&&n!==p[0]&&list.indexOf(n)===i;
        });
        while(numerators.length<3)numerators.push(p[0]+numerators.length+2);
        qs.push(question('把 '+mixedPlain(f)+' 化成假分數。',
          amountShapes('circle',p[1],p[0],'完整整體也要換成相同大小的小份。',null,true),[
          step('選出假分數。',rawFractionOptions({numerator:p[0],denominator:p[1]},
            numerators.map(function(n){return {numerator:n,denominator:p[1]};})),
            p[0]+'/'+p[1],'對了！'+mixedPlain(f)+' = '+p[0]+'/'+p[1]+'。','先把整體換成相同分母的小份，再加分數部分。')
        ]));
      })();
    }
    return qs;
  }

  function multiplicationVisual(a,b){
    if(a.denominator===1&&a.numerator<=8){
      var html='<div class="shape-row">';
      for(var i=0;i<a.numerator;i++)html+='<div class="shape-box">'+shapeHTML('square',b.denominator,b.numerator,{small:true})+'<span>'+plainF(b)+'</span></div>';
      return stage(html+'</div>','這是 '+a.numerator+' 個 '+plainF(b)+' 合起來；每一小份是 1/'+b.denominator+'。','整數乘分數');
    }
    if(a.denominator===1){
      return stage('<div class="equation-card">'+mixedDisplay(a)+' × '+mixedDisplay(b)+'</div>',
        a.numerator+' 的 '+plainF(b)+'：把 '+a.numerator+' 平均分成 '+b.denominator+' 份，取 '+b.numerator+' 份；也可以算 '+a.numerator+'×'+b.numerator+'÷'+b.denominator+'。','整數乘分數');
    }
    if(a.numerator<=a.denominator&&b.numerator<=b.denominator){
      /* 分數乘分數練習要真的畫面積模型（預先畫好），不能只有圖說宣稱有格子；
         格寬依直排／橫排比例縮放，分母到 10 也不會過高或過密。 */
      return areaModelDemo(b.numerator,b.denominator,a.numerator,a.denominator,true);
    }
    /* A24：圖只給原算式，化假分數由學生在下一步自己選，不先化好給他看。 */
    return stage('<div class="equation-card">'+mixedDisplay(a)+' × '+mixedDisplay(b)+' = ?</div>',
      '先把帶分數化成假分數，再分子乘分子、分母乘分母，最後約分。','帶分數乘法');
  }
  function multiplicationQuestion(a,b,scaffold,word){
    var steps=[];
    if(scaffold){
      steps.push(step('分數乘法要怎樣計算？',textOptions('分子乘分子，分母乘分母，再約分',[
        '分子加分子，分母加分母','只乘分子，分母不變','把第二個分數顛倒後相乘'
      ]),'correct','對了！分數乘法是分子乘分子、分母乘分母。','乘法不用顛倒任何一個分數。'));
    }
    if(isMixed(a)||isMixed(b))steps.push(convertStep(a,b,'×'));
    steps.push(operationAnswerStep(a,b,'×',''));
    return question(word||('計算：'+mixedPlain(a)+' × '+mixedPlain(b)),multiplicationVisual(a,b),steps);
  }
  function generateLevel9(){
    var qs=[],used={};
    function drawOperands(make){
      return drawUnique(used,make,function(v){
        var x=pairKey(v[0]),y=pairKey(v[1]);
        return 'mul'+(x<y?x+'*'+y:y+'*'+x);
      });
    }
    function intTimes(){
      return drawOperands(function(){return [[CR.rnd(2,8),1],properPair(2,8)];});
    }
    function fracTimes(){
      /* A21：面積模型分母上限 6，最多 6×6＝36 格，數得清。 */
      return drawOperands(function(){return [properPair(2,6),properPair(2,6)];});
    }
    var first=intTimes();
    qs.push(multiplicationQuestion(F(first[0][0]),F(first[1][0],first[1][1]),true,
      first[0][0]+' 個 '+first[1][0]+'/'+first[1][1]+' 合起來是多少？'));
    var second=intTimes();
    qs.push(multiplicationQuestion(F(second[0][0]),F(second[1][0],second[1][1]),false));
    var unit=drawOperands(function(){
      var a=CR.rnd(2,6),b=CR.rnd(2,6);
      if(a===b)b=b<6?b+1:b-1;
      return [[1,a],[1,b]];
    });
    qs.push(multiplicationQuestion(F(1,unit[0][1]),F(1,unit[1][1]),true,
      '1/'+unit[0][1]+' 的 1/'+unit[1][1]+' 是多少？'));
    [true,true,false,false,false].forEach(function(scaffold){
      var p=fracTimes();
      qs.push(multiplicationQuestion(F(p[0][0],p[0][1]),F(p[1][0],p[1][1]),scaffold));
    });
    var ribbon=intTimes();
    qs.push(multiplicationQuestion(F(ribbon[0][0]),F(ribbon[1][0],ribbon[1][1]),false,
      '一條緞帶長 '+ribbon[1][0]+'/'+ribbon[1][1]+' 公尺，'+ribbon[0][0]+' 條接起來多長？'));
    var ofInt=drawOperands(function(){return [[pick([4,8,12]),1],[3,4]];});
    qs.push(multiplicationQuestion(F(ofInt[0][0]),F(3,4),false,ofInt[0][0]+' 的 3/4 是多少？'));
    for(var i=0;i<2;i++){
      var p=fracTimes();
      qs.push(multiplicationQuestion(F(p[0][0],p[0][1]),F(p[1][0],p[1][1]),false));
    }
    return qs;
  }

  function divisionQuestion(a,b,scaffold,word,visual,interaction){
    var steps=[];
    if(interaction)steps.push(interaction);
    /* A24：帶分數除法一律自己先化假分數、再自己翻倒數，不因 scaffold 關閉就由系統做完。 */
    if(isMixed(a)||isMixed(b)){steps.push(convertStep(a,b,'÷'));steps.push(flipStep(a,b));}
    else if(scaffold)steps.push(flipStep(a,b));
    steps.push(operationAnswerStep(a,b,'÷',''));
    return question(word||('計算：'+mixedPlain(a)+' ÷ '+mixedPlain(b)),
      visual||equationStage(mixedDisplay(a)+' ÷ '+mixedDisplay(b)+' = ?',
        '左邊是 '+mixedPlain(a)+'，右邊是 '+mixedPlain(b)+'。先想平均分或裡面有幾個，再把右邊的數上下翻，改成乘法。','分數除法'),steps);
  }
  function generateLevel10(){
    var qs=[],used={};
    function drawOperands(make){
      return drawUnique(used,make,function(v){return 'div'+pairKey(v[0])+'/'+pairKey(v[1]);});
    }
    function shareQuestion(cakes,people){
      var total=cakes*people;
      return divisionQuestion(F(cakes),F(people),true,
        cakes+' 個薄餅平均分給 '+people+' 人，每人多少個？',
        amountShapes('circle',people,total,'圖中有 '+cakes+' 個完整薄餅；每個切成 '+people+' 小份，共有 '+total+' 個 1/'+people+'。','平均分'),
        shareStep('自己動手：把 '+total+' 個 1/'+people+' 薄餅平均分給 '+people+' 人。',total,people,'個 1/'+people,
          '分好了！每一人一樣多，而且全部分完了。接著把除法改成乘法，算出每人多少。'));
    }
    var share1=drawOperands(function(){
      var people=CR.rnd(2,4),cakes=CR.rnd(people+1,people+3);
      return [[cakes,1],[people,1]];
    });
    qs.push(shareQuestion(share1[0][0],share1[1][0]));
    var share2=drawOperands(function(){
      var people=CR.rnd(3,5),cakes=CR.rnd(1,people-1);
      return [[cakes,1],[people,1]];
    });
    qs.push(shareQuestion(share2[0][0],share2[1][0]));
    var share3=drawOperands(function(){
      var d=CR.rnd(3,4),n=CR.rnd(1,d-1);
      while(gcd(n,d)!==1)n=CR.rnd(1,d-1);
      return [[n,d],[d,1]];
    });
    (function(){
      var n=share3[0][0],d=share3[0][1],total=n*d;
      qs.push(divisionQuestion(F(n,d),F(d),true,
        n+'/'+d+' 個薄餅平均分給 '+d+' 人，每人多少個？',
        shapeStage('circle',d*d,total,'原來塗色 '+n+'/'+d+'；每一小份再切成 '+d+' 小份，塗色共有 '+total+' 個 1/'+(d*d)+'。','平均分'),
        shareStep('自己動手：把 '+total+' 個 1/'+(d*d)+' 平均分給 '+d+' 人。',total,d,'個 1/'+(d*d),
          '分好了！每一人一樣多，而且全部分完了。接著把除法改成乘法，算出每人多少。')));
    })();
    var cover1=drawOperands(function(){return [[1,1],[1,CR.rnd(3,8)]];});
    (function(){
      var d=cover1[1][1];
      qs.push(divisionQuestion(F(1),F(1,d),true,
        '1 個方格需要幾張 1/'+d+' 格長的紙條？',
        stage('<div class="shape-row">'+stripSquare(d,[0],{small:true,alt:Array.from({length:d-1},function(_,i){return i+1;})})+'</div>',
          '要鋪滿 1 個整體，切成 '+d+' 條，每條是 1/'+d+'；粉紅那條就是一張紙條的長度。','裡面有幾個'),
        coverStep('自己動手：鋪紙條，鋪滿長度 '+d+'。',d,1,'鋪好了！紙條剛好鋪滿。接著把除法改成乘法，算出需要幾張。')));
    })();
    /* 紙條以半張為單位鋪，商必須是半整數 */
    var cover2=drawOperands(function(){
      var pair=pick([[2,5],[2,7],[4,6]]);
      return [[1,1],[pair[0],pair[1]]];
    });
    (function(){
      var a=cover2[1][0],d=cover2[1][1];
      qs.push(divisionQuestion(F(1),F(a,d),true,
        '1 個方格需要幾張 '+a+'/'+d+' 格長的紙條？',
        stage('<div class="shape-row">'+stripSquare(d,Array.from({length:a},function(_,i){return i;}),{small:true,alt:Array.from({length:d-a},function(_,i){return a+i;})})+'</div>',
          '要鋪滿 1 個整體，切成 '+d+' 條；粉紅的 '+a+' 條合起來，就是一張紙條的長度。','裡面有幾個'),
        coverStep('自己動手：鋪紙條，鋪滿長度 '+d+'。',d,a,
          '鋪好了！紙條剛好鋪滿。接著把除法改成乘法，算出需要幾張。')));
    })();
    var cover3=drawOperands(function(){return [[CR.rnd(2,3),1],[1,CR.rnd(3,6)]];});
    (function(){
      var cakes=cover3[0][0],d=cover3[1][1],target=cakes*d;
      qs.push(divisionQuestion(F(cakes),F(1,d),false,
        cakes+' 個方格需要幾張 1/'+d+' 格長的紙條？',
        stage('<div class="shape-row">'+Array.from({length:cakes},function(){return '<div class="shape-box">'+stripSquare(d,d,{small:true})+'</div>';}).join('')+'</div>',
          '要鋪滿 '+cakes+' 個整體，每個切成 '+d+' 條，共有 '+target+' 條 1/'+d+'；每張紙條長 1 條。','裡面有幾個'),
        coverStep('自己動手：鋪紙條，鋪滿長度 '+target+'。',target,1,'鋪好了！紙條剛好鋪滿。接著把除法改成乘法，算出需要幾張。')));
    })();
    function intDivFrac(scaffold){
      var p=drawOperands(function(){return [[CR.rnd(2,12),1],properPair(2,8)];});
      return divisionQuestion(F(p[0][0]),F(p[1][0],p[1][1]),scaffold);
    }
    function fracDivFrac(scaffold){
      var p=drawOperands(function(){return [properPair(2,8),properPair(2,8)];});
      return divisionQuestion(F(p[0][0],p[0][1]),F(p[1][0],p[1][1]),scaffold);
    }
    qs.push(intDivFrac(true));
    qs.push(intDivFrac(false));
    qs.push(fracDivFrac(true));
    qs.push(fracDivFrac(false));
    qs.push(fracDivFrac(false));
    qs.push(intDivFrac(false));
    return qs;
  }

  function generateLevel11(){
    var qs=[],used={};
    function drawOperands(op,make){
      return drawUnique(used,make,function(v){return op+pairKey(v[0])+'|'+pairKey(v[1]);});
    }
    function mixedTimesMixed(scaffold){
      var p=drawOperands('mul',function(){return [mixedPair(2,6),mixedPair(1,6)];});
      return multiplicationQuestion(F(p[0][0],p[0][1]),F(p[1][0],p[1][1]),scaffold,
        '計算：'+mixedPlain(F(p[0][0],p[0][1]))+' × '+mixedPlain(F(p[1][0],p[1][1])));
    }
    function mixedTimesProper(){
      var p=drawOperands('mul',function(){return [mixedPair(2,6),properPair(3,8)];});
      return multiplicationQuestion(F(p[0][0],p[0][1]),F(p[1][0],p[1][1]),false,
        '計算：'+mixedPlain(F(p[0][0],p[0][1]))+' × '+mixedPlain(F(p[1][0],p[1][1])));
    }
    function mixedDivMixed(scaffold){
      var p=drawOperands('div',function(){return [mixedPair(3,6),mixedPair(1,6)];});
      return divisionQuestion(F(p[0][0],p[0][1]),F(p[1][0],p[1][1]),scaffold,
        '計算：'+mixedPlain(F(p[0][0],p[0][1]))+' ÷ '+mixedPlain(F(p[1][0],p[1][1])));
    }
    function mixedDivProper(word){
      var p=drawOperands('div',function(){return [mixedPair(3,6),properPair(3,8)];});
      var a=F(p[0][0],p[0][1]),b=F(p[1][0],p[1][1]);
      return divisionQuestion(a,b,false,word
        ?'一條緞帶長 '+mixedPlain(a)+' 公尺，每段剪成 '+mixedPlain(b)+' 公尺，可以剪幾段？'
        :'計算：'+mixedPlain(a)+' ÷ '+mixedPlain(b));
    }
    var late=[];
    var err=drawOperands('mul',function(){return [mixedPair(2,6),mixedPair(1,6)];});
    (function(){
      var a=F(err[0][0],err[0][1]),b=F(err[1][0],err[1][1]);
      var aw=Math.floor(a.numerator/a.denominator),ar=a.numerator%a.denominator;
      var bw=Math.floor(b.numerator/b.denominator),br=b.numerator%b.denominator;
      late.push(question('小明算 '+mixedPlain(a)+' × '+mixedPlain(b)+' = '+aw+'×'+bw+' + '+ar+'/'+a.denominator+'×'+br+'/'+b.denominator+'。他錯在哪裡？',
        equationStage(mixedDisplay(a)+' × '+mixedDisplay(b),'帶分數乘法不能把整數部分和分數部分分開乘。','找錯誤'),[
        step('選出正確做法。',textOptions('先把帶分數化成假分數，再相乘',
          ['整數和分數分開乘是正確的','把第二個帶分數顛倒','先把兩個分數相加']),
          'correct','對了！帶分數乘法先化成假分數，再相乘。','帶分數乘除先化成假分數。'),
        convertStep(a,b,'×'),
        operationAnswerStep(a,b,'×','')
      ]));
    })();
    var est=drawOperands('div',function(){
      for(var tries=0;tries<200;tries++){
        var bp=mixedPair(1,5),ap=mixedPair(4,5);
        var quotient=(ap[0]/ap[1])/(bp[0]/bp[1]);
        if(quotient>2&&quotient<5&&Math.abs(quotient-Math.round(quotient))>0.15)return [ap,bp];
      }
      return [[9,2],[5,4]];
    });
    (function(){
      var a=F(est[0][0],est[0][1]),b=F(est[1][0],est[1][1]);
      var m=Math.floor((a.numerator/a.denominator)/(b.numerator/b.denominator));
      var low=multiply(b,F(m)),high=multiply(b,F(m+1));
      late.push(question('不先精算，'+mixedPlain(a)+' ÷ '+mixedPlain(b)+' 的商大約在哪裡？',
        equationStage(mixedDisplay(a)+' ÷ '+mixedDisplay(b),'用乘法檢查。','估算'),[
        step('選出商的範圍。',textOptions('在 '+m+' 和 '+(m+1)+' 之間',
          ['在 '+(m-1)+' 和 '+m+' 之間','在 '+(m+1)+' 和 '+(m+2)+' 之間','小於 1']),
          'correct','對了！'+mixedPlain(b)+'×'+m+'='+mixedPlain(low)+'，×'+(m+1)+'='+mixedPlain(high)+'，所以商在 '+m+' 和 '+(m+1)+' 之間。',
          '想右邊的數乘以幾次，會接近左邊的數。'),
        convertStep(a,b,'÷'),
        flipStep(a,b),
        operationAnswerStep(a,b,'÷','')
      ]));
    })();
    qs.push(mixedTimesMixed(true));
    qs.push(mixedTimesMixed(false));
    qs.push(mixedTimesProper());
    qs.push(mixedDivMixed(true));
    qs.push(mixedDivMixed(true));
    qs.push(mixedDivProper(false));
    qs.push(mixedDivProper(false));
    qs.push(mixedTimesProper());
    qs.push(mixedDivProper(true));
    qs.push(mixedTimesProper());
    return qs.concat(late);
  }

  var generators={1:generateLevel1,2:generateCombinedLevel2,3:generateLevel4,4:generateLevel5,5:generateLevel6,6:generateLevel7,7:generateLevel8,8:generateLevel9,9:generateLevel10,10:generateLevel11};

  function init(level){
    var learn=document.getElementById('learn'),play=document.getElementById('play');
    var demos=demosFor(level),demoIndex=0,Q=[],qi=0,stepIndex=0,busy=false;
    function renderLearn(){
      var demo=demos[demoIndex],html='<h2>先看看，點一點</h2><div class="demo-btns">';
      demos.forEach(function(item,index){html+='<button type="button" data-demo="'+index+'" aria-pressed="'+(index===demoIndex)+'">'+item.label+'</button>';});
      html+='</div>'+demo.visual+'<div class="info">'+demo.text+'</div>';
      html+='<div class="fraction-line"><button type="button" class="btn main" id="go">我看懂了，開始練習</button></div>';
      learn.innerHTML=formatFractions(html);
    }
    function newRound(){Q=generators[level]();qi=0;stepIndex=0;busy=false;CR.reset(newRound);renderQ();}
    function interactionState(current){
      if(current._state)return current._state;
      var it=current.interaction,state={};
      if(it.type==='paint')state.selected=(it.initial||[]).slice();
      if(it.type==='cutPaint'){state.parts=2;state.selected=[];}
      if(it.type==='buildAmount')state.selected=[];
      if(it.type==='gridPaint')state.selected=[];
      if(it.type==='share')state.bins=Array(it.people).fill(0);
      if(it.type==='cover')state.strips=0;
      if(it.type==='flip')state.flipped=false;
      current._state=state;return state;
    }
    function interactionHTML(current){
      var it=current.interaction,state=interactionState(current),html='<div class="interaction-box" data-interaction="'+it.type+'">';
      if(it.type==='paint'){
        html+='<div class="shape-row"><div class="shape-box">'+shapeHTML(it.shape,it.parts,state.selected,{interactive:true,alt:it.alt})+'</div></div>';
        html+='<div class="interaction-status">現在'+it.verb+' <strong>'+state.selected.length+'</strong> '+it.unit+'／要塗 '+it.target+' '+it.unit+'。點色塊可以塗色，再點一次取消。</div>';
      }else if(it.type==='cutPaint'){
        html+='<div class="cut-controls" aria-label="選擇平均分份數">';
        [2,3,4,5,6,8,10].forEach(function(n){html+='<button type="button" data-action="cut" data-value="'+n+'" aria-pressed="'+(state.parts===n)+'">切 '+n+' 份</button>';});
        html+='</div><div class="shape-row"><div class="shape-box">'+shapeHTML(it.shape,state.parts,state.selected,{interactive:true})+'</div></div>';
        html+='<div class="interaction-status">現在切成 <strong>'+state.parts+'</strong> 份，塗色 <strong>'+state.selected.length+'</strong> 份。</div>';
      }else if(it.type==='buildAmount'){
        var wholes=it.wholes||Math.ceil(it.target/it.parts);
        html+='<div class="shape-row">';
        for(var w=0;w<wholes;w++){
          var selected=state.selected.filter(function(i){return Math.floor(i/it.parts)===w;}).map(function(i){return i%it.parts;});
          html+='<div class="shape-box" data-whole="'+w+'">'+shapeHTML(it.shape,it.parts,selected,{small:true,interactive:true})+'<span>整體 '+(w+1)+'</span></div>';
        }
        html+='</div><div class="interaction-status">已塗 <strong>'+state.selected.length+'</strong> 個 1/'+it.parts+'／要塗 '+it.target+' 個。點每一小份塗色。</div>';
      }else if(it.type==='gridPaint'){
        html+='<div class="area-grid" style="grid-template-columns:repeat('+it.cols+',1fr)">';
        for(var i=0;i<it.rows*it.cols;i++){
          var row=Math.floor(i/it.cols),col=i%it.cols,band=(row<it.rowParts?' row-band':'')+(col<it.colParts?' col-band':'');
          html+='<button type="button" class="area-cell'+band+(state.selected.indexOf(i)>=0?' selected':'')+'" data-action="cell" data-value="'+i+'" aria-label="第 '+(row+1)+' 橫排第 '+(col+1)+' 直排"></button>';
        }
        html+='</div><div class="interaction-status">'+(it.caption||'')+' 已塗 <strong>'+state.selected.length+'</strong> 格／全部 '+(it.rows*it.cols)+' 格。</div>';
      }else if(it.type==='share'){
        var used=state.bins.reduce(function(a,b){return a+b;},0);
        html+='<div class="share-bins">';
        state.bins.forEach(function(count,index){
          html+='<div class="share-bin"><div class="share-person">'+['小美','阿明','小華','小安','小玲'][index]+'</div><div class="share-pieces">'+('●'.repeat(count)||'—')+'</div><strong>'+count+' '+it.pieceLabel+'</strong><div><button type="button" data-action="share-minus" data-value="'+index+'">−</button><button type="button" data-action="share-plus" data-value="'+index+'">＋ 放一份</button></div></div>';
        });
        html+='</div><div class="interaction-controls"><button type="button" data-action="share-round">每人放一份</button><button type="button" data-action="share-round-minus">每人拿走一份</button></div>';
        html+='<div class="interaction-status">已分出 <strong>'+used+'</strong>／'+it.total+' '+it.pieceLabel+'。每一人要一樣多。</div>';
      }else if(it.type==='cover'){
        var length=state.strips*it.strip;
        /* A22：紙條寬度照目標長度等比例縮放，鋪滿剛好 100%，不溢出框外。 */
        var unitPct=100/it.target;
        html+='<div class="cover-track"><div class="cover-target" style="width:100%"><span>要鋪滿長度 '+it.target+'</span></div><div class="cover-strips">';
        for(var s2=0;s2<Math.floor(state.strips);s2++)html+='<span style="width:'+(it.strip*unitPct)+'%">'+it.strip+'</span>';
        if(state.strips%1)html+='<span class="partial" style="width:'+(it.strip*unitPct/2)+'%">'+(it.strip/2)+'</span>';
        html+='</div></div><div class="interaction-status">已鋪 <strong>'+state.strips+'</strong> 張，總長度 '+length+'／要塗 '+it.target+'。</div>';
        html+='<div class="interaction-controls"><button type="button" data-action="cover-whole">鋪一整張</button><button type="button" data-action="cover-plus">鋪半張</button><button type="button" data-action="cover-minus">拿走半張</button></div>';
      }else if(it.type==='flip'){
        html+='<div class="flip-equation"><span>'+flipDisplay(it.a)+'</span><span data-flip-sign>'+(state.flipped?'×':'÷')+'</span><button type="button" class="flip-fraction" data-action="flip" aria-label="點我把右邊的數上下翻">'+flipDisplay(state.flipped?reciprocal(it.b):it.b)+'</button><span>= ?</span></div>';
        html+='<div class="interaction-status">'+(state.flipped
          ?'上下交換好了：右邊的數原來上面是 '+it.b.numerator+'、下面是 '+it.b.denominator+'，翻過來上面是 '+it.b.denominator+'、下面是 '+it.b.numerator+'。'
          :((it.a.denominator===1||it.b.denominator===1)?'整數可以看成幾分之一，例如 '+(it.b.denominator===1?it.b.numerator:it.a.numerator)+' 是 '+(it.b.denominator===1?it.b.numerator:it.a.numerator)+'/1。':'')+'點右邊的數，把它上下翻；左邊的數不要動。')+'</div>';
      }
      html+='<div class="interaction-controls"><button type="button" data-action="clear">重新操作</button><button type="button" class="btn main" data-action="check">我做好了，檢查</button></div></div>';
      return html;
    }
    function interactionCorrect(current){
      var it=current.interaction,state=interactionState(current);
      if(it.type==='paint')return state.selected.length===it.target;
      if(it.type==='cutPaint')return state.parts===it.targetParts&&state.selected.length===it.target;
      if(it.type==='buildAmount')return state.selected.length===it.target;
      if(it.type==='gridPaint')return state.selected.length===it.target&&state.selected.every(function(i){return Math.floor(i/it.cols)<it.rowParts&&(i%it.cols)<it.colParts;});
      if(it.type==='share')return state.bins.reduce(function(a,b){return a+b;},0)===it.total&&state.bins.every(function(v){return v===state.bins[0];});
      if(it.type==='cover')return Math.abs(state.strips*it.strip-it.target)<0.0001;
      if(it.type==='flip')return state.flipped;
      return false;
    }
    function advance(current){
      busy=true;say(formatFractions(current.feedback),'ok');
      var msg=document.getElementById('msg');
      if(msg){
        var btn=document.createElement('button');
        btn.type='button';btn.id='nextBtn';btn.className='btn main next-btn';
        btn.textContent=stepIndex+1<Q[qi].steps.length?'下一步':(qi+1<Q.length?'下一題':'看結果');
        msg.appendChild(document.createElement('br'));msg.appendChild(btn);btn.focus();
      }
    }
    function goNext(){
      busy=false;
      if(stepIndex+1<Q[qi].steps.length)stepIndex++;else{qi++;stepIndex=0;}
      renderQ();
    }
    function renderQ(){
      if(qi>=Q.length)return renderEnd();
      var q=Q[qi],current=q.steps[stepIndex],html=CR.dots(Q.length,qi);
      html+='<h2>'+q.prompt+'</h2>'+q.visual;
      if(q.steps.length>1){
        html+='<div class="step-label">第 '+(stepIndex+1)+' 步／共 '+q.steps.length+' 步</div>';
        html+='<h3>'+current.prompt+'</h3>';
      }
      if(current.interaction){
        html+=interactionHTML(current);
      }else{
        var symbolRow=current.options.every(function(item){var t=String(item.label).replace(/<[^>]*>/g,'').trim();return /^[<>=]+$/.test(t)||/^[A-D]$/.test(t);});
        html+='<p class="choice-hint">點一個答案</p>';
        html+='<div class="fraction-options'+(symbolRow?' symbols symbols-'+current.options.length:'')+'">'+current.options.map(function(item){
          return '<button type="button" class="fraction-card'+(item.wide&&!symbolRow?' wide':'')+(item.pic?' pic':'')+'" data-choice="'+item.value+'">'+item.label+'</button>';
        }).join('')+'</div>';
      }
      html+='<p class="msg" id="msg" aria-live="polite"></p>';
      play.innerHTML=formatFractions(html);
    }
    function renderEnd(){
      var stars=CR.stars(),starText='';
      for(var i=0;i<3;i++)starText+=i<stars?'★':'☆';
      play.innerHTML='<div class="res"><h2>完成分數關卡 F'+level+'！</h2><div class="stars" aria-label="'+stars+' 顆星">'+starText+'</div><p>你完成了這一關，真棒！</p><div class="fraction-line" style="justify-content:center"><button type="button" class="btn main" id="again">再玩一次</button><a class="btn" href="index.html" style="text-decoration:none;display:inline-flex;align-items:center">回首頁</a></div></div>';
    }
    function choose(value,element){
      if(busy)return;
      var q=Q[qi],current=q.steps[stepIndex];
      if(String(value)===current.answer){
        element.classList.add('selected');advance(current);
      }else{
        q.miss=1;element.classList.add('wrong');element.disabled=true;
        if(CR.miss(formatFractions(current.wrong),element))busy=true;
      }
    }
    var show=CR.bindActivityTabs(function(){return Q.length>0;},newRound);
    learn.addEventListener('click',function(event){
      if(event.target.closest('#go')){show(true);return;}
      var button=event.target.closest('[data-demo]');if(!button)return;
      demoIndex=+button.dataset.demo;renderLearn();
    });
    play.addEventListener('click',function(event){
      if(event.target.id==='again'){newRound();return;}
      if(event.target.id==='nextBtn'){goNext();return;}
      if(busy||qi>=Q.length)return;
      var q=Q[qi],current=q.steps[stepIndex];
      var choice=event.target.closest('[data-choice]');
      if(choice){choose(choice.dataset.choice,choice);return;}
      if(!current.interaction)return;
      var it=current.interaction,state=interactionState(current);
      var part=event.target.closest('[data-part]');
      if(part){
        var index=+part.dataset.part;
        if(it.type==='buildAmount'){
          var whole=+part.closest('[data-whole]').dataset.whole;index=whole*it.parts+index;
        }
        if(it.type==='paint'&&(it.locked||[]).indexOf(index)>=0){say('這一塊已經固定，不能取消。','');return;}
        var at=state.selected.indexOf(index);
        if(at>=0)state.selected.splice(at,1);else state.selected.push(index);
        renderQ();return;
      }
      var button=event.target.closest('[data-action]');if(!button)return;
      var action=button.dataset.action,value=+button.dataset.value;
      if(action==='cut'){state.parts=value;state.selected=[];}
      else if(action==='cell'){var pos=state.selected.indexOf(value);if(pos>=0)state.selected.splice(pos,1);else state.selected.push(value);}
      else if(action==='share-plus'){if(state.bins.reduce(function(a,b){return a+b;},0)<it.total)state.bins[value]++;}
      else if(action==='share-minus'){if(state.bins[value]>0)state.bins[value]--;}
      else if(action==='share-round'){if(state.bins.reduce(function(a,b){return a+b;},0)+it.people<=it.total)state.bins=state.bins.map(function(v){return v+1;});}
      else if(action==='share-round-minus'){if(state.bins.every(function(v){return v>0;}))state.bins=state.bins.map(function(v){return v-1;});}
      else if(action==='cover-whole'){state.strips+=1;}
      else if(action==='cover-plus'){state.strips+=0.5;}
      else if(action==='cover-minus'){state.strips=Math.max(0,state.strips-0.5);}
      else if(action==='flip'){state.flipped=!state.flipped;}
      else if(action==='clear'){delete current._state;}
      else if(action==='check'){
        if(interactionCorrect(current))advance(current);
        else{q.miss=1;if(CR.miss(formatFractions(current.wrong),button))busy=true;}
        return;
      }
      renderQ();
    });
    play.addEventListener('keydown',function(event){
      var part=event.target.closest&&event.target.closest('[data-part]');
      if(part&&(event.key==='Enter'||event.key===' ')){event.preventDefault();part.dispatchEvent(new MouseEvent('click',{bubbles:true}));}
    });
    renderLearn();
  }

  return{init:init,generateQuestions:function(level){return generators[level]();},demosFor:demosFor,_test:{circleSVG:circleSVG,squareSVG:squareSVG,formatFractions:formatFractions}};
})();

if(typeof module!=='undefined'&&module.exports)module.exports=FractionActivity;
