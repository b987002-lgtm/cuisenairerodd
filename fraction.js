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
    return String(html).split(/(<[^>]+>)/g).map(function(part){
      if(part.charAt(0)==='<')return part;
      return part
        .replace(/(\d+)又(\d+)\/(\d+)/g,function(_,whole,n,d){return whole+' '+fracHTML(n,d);})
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
  function operationShapes(shape, d, a, b, sign, caption) {
    return stage('<div class="operation-shapes">' +
      shapeHTML(shape,d,a,{small:true}) + '<span class="operation-sign">' + sign + '</span>' +
      shapeHTML(shape,d,b,{small:true}) + '<span class="operation-sign">=</span><span class="fraction-zone">?</span></div>',
      caption, '每一小份一樣大');
  }

  function option(value,label,wide){return{value:String(value),label:label==null?String(value):label,wide:!!wide};}
  function fractionOptions(correct,candidates){
    var seen={},options=[];
    [correct].concat(candidates||[]).concat([F(1,2),F(1,3),F(1,4),F(2,3),F(3,4),F(1,6),F(5,6),F(3,8),F(5,8)]).forEach(function(candidate){
      if(options.length>=4||!candidate||candidate.numerator<0)return;
      var f=F(candidate.numerator,candidate.denominator),key=f.numerator+'/'+f.denominator;
      if(!seen[key]){seen[key]=true;options.push(option(key,displayF(f)));}
    });
    return shuffle(options);
  }

  function rawFractionOptions(correct,candidates){
    var seen={},options=[];
    [correct].concat(candidates||[]).forEach(function(f){
      if(options.length>=4||!f||f.numerator<0||f.denominator<=0)return;
      var key=f.numerator+'/'+f.denominator;
      if(!seen[key]){seen[key]=true;options.push(option(key,fracHTML(f.numerator,f.denominator)));}
    });
    return shuffle(options);
  }
  function numberOptions(correct,candidates){
    return shuffle([correct].concat(candidates).filter(function(v,i,list){return v>=0&&list.indexOf(v)===i;}).slice(0,4).map(function(v){return option(v);}));
  }
  function textOptions(correct,wrongs){
    return shuffle([option('correct',correct,true)].concat(wrongs.map(function(text,i){return option('wrong'+(i+1),text,true);})));
  }
  function pictureOptions(items){
    return shuffle(items.map(function(item){return option(item.value,item.label,true);}));
  }
  function step(prompt,options,answer,feedback,wrong){return{prompt:prompt,options:options,answer:String(answer),feedback:feedback,wrong:wrong};}
  function question(prompt,visual,steps){
    var last=steps[steps.length-1];
    return{prompt:prompt,visual:visual,steps:steps,options:last.options||[],answer:last.answer,feedback:last.feedback,wrong:last.wrong,miss:0};
  }
  function fractionStep(correct,candidates,feedback,wrong){
    var f=F(correct.numerator,correct.denominator);
    return step('塗色部分是幾分之幾？',fractionOptions(f,candidates),
      f.numerator+'/'+f.denominator,feedback,wrong||'先數全部有幾份，再數塗色有幾份。');
  }

  function mixedDisplay(f) {
    var value = F(f.numerator, f.denominator);
    if (value.denominator === 1) return String(value.numerator);
    var whole = Math.floor(value.numerator / value.denominator);
    var rem = value.numerator % value.denominator;
    return whole && rem ? whole + ' ' + fracHTML(rem, value.denominator) : fracHTML(value.numerator, value.denominator);
  }
  function mixedPlain(f) {
    var value = F(f.numerator, f.denominator);
    var whole = Math.floor(value.numerator / value.denominator);
    var rem = value.numerator % value.denominator;
    return whole && rem ? whole + '又' + rem + '/' + value.denominator : plainF(value);
  }
  function rationalOptions(correct, candidates) {
    var seen = {}, options = [];
    [correct].concat(candidates || []).concat([F(1,2),F(3,2),F(5,4),F(7,3),F(2,3),F(5,6)]).forEach(function(candidate){
      if(options.length>=4||!candidate||candidate.numerator<=0)return;
      var f=F(candidate.numerator,candidate.denominator),key=f.numerator+'/'+f.denominator;
      if(!seen[key]){seen[key]=true;options.push(option(key,mixedDisplay(f)));}
    });
    return shuffle(options);
  }
  function amountShapes(shape,d,numerator,caption,label){
    var whole=Math.floor(numerator/d),rem=numerator%d,html='<div class="shape-row">';
    for(var i=0;i<whole;i++)html+='<div class="shape-box">'+shapeHTML(shape,d,d,{small:true})+'<span>1</span></div>';
    if(rem)html+='<div class="shape-box">'+shapeHTML(shape,d,rem,{small:true})+'<span>'+rem+'/'+d+'</span></div>';
    html+='</div>';
    return stage(html,caption,label||'超過一個整體');
  }
  function equationStage(html,caption,label){
    return stage('<div class="equation-card">'+html+'</div>',caption,label||'算式推導');
  }
  function multiply(a,b){return MathCore.multiplyFractions(a,b);}
  function divide(a,b){return MathCore.divideFractions(a,b);}
  function reciprocal(f){return F(f.denominator,f.numerator);}
  function operationAnswerStep(a,b,op,unit){
    var result=op==='×'?multiply(a,b):divide(a,b);
    return step('最後算出答案是多少？',rationalOptions(result,[
      op==='×'?divide(a,b):multiply(a,b),
      F(result.numerator+result.denominator,result.denominator),
      F(Math.max(1,result.numerator-1),result.denominator)
    ]),result.numerator+'/'+result.denominator,
      '對了！'+mixedPlain(a)+' '+op+' '+mixedPlain(b)+' = '+mixedPlain(result)+(unit?'（'+unit+'）':'')+'。',
      '檢查有沒有先化成假分數、除法有沒有只顛倒除數、最後有沒有約分。');
  }
  function transformDivisionStep(a,b){
    return step('除法要轉成乘以除數的倒數，選出正確算式。',
      textOptions(mixedPlain(a)+' × '+mixedPlain(reciprocal(b)),[
        mixedPlain(a)+' × '+mixedPlain(b),
        mixedPlain(reciprocal(a))+' × '+mixedPlain(b),
        mixedPlain(a)+' ÷ '+mixedPlain(reciprocal(b))
      ]),'correct','對了！被除數不變，只顛倒除數。','只有除數要顛倒。');
  }

  function interactionStep(prompt,interaction,feedback,wrong){
    return{prompt:prompt,options:[],answer:'done',interaction:interaction,feedback:feedback,wrong:wrong};
  }
  function paintStep(prompt,shape,parts,target,feedback,options){
    options=options||{};
    return interactionStep(prompt,{type:'paint',shape:shape,parts:parts,target:target,
      initial:options.initial||[],locked:options.locked||[],alt:options.alt||[],
      unit:options.unit||'份',verb:options.verb||'塗色'},feedback,
      options.wrong||'數一數現在有幾份，再想想目標是幾份。');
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
      '把紙條一張一張鋪上去，看總長度是不是剛好。');
  }
  function flipStep(a,b){
    return interactionStep('動手把除法改成乘法：點一下需要顛倒的那個分數。',
      {type:'flip',a:a,b:b},'對了！被除數不變，只顛倒除數，÷ 變成 ×。',
      '不要顛倒被除數；只有除數要上下交換。');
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
      {label:'分子',visual:shapeStage('square',8,3,'塗色 3 份。'),text:'分子在上面，表示取了幾份。這裡分子是 3，所以是 3/8。'},
      {label:'單位分數個數',visual:shapeStage('circle',4,3,'3/4 是 3 個 1/4。'),text:'每一小份是 1/4，塗了 3 小份，就是 3 個 1/4，寫成 3/4。'}
    ];
    if(level===4)return[
      {label:'同分母比較',visual:twoShapes(shapeHTML('square',8,3,{small:true}),shapeHTML('square',8,5,{small:true}),'?','每份一樣大，塗色份數越多，分數越大。'),text:'3/8 和 5/8 每份一樣大，5 份比 3 份多，所以 5/8 比較大。'},
      {label:'單位分數比較',visual:twoShapes(shapeHTML('circle',3,1,{small:true}),shapeHTML('circle',6,1,{small:true}),'?','同一個整體，切得越細，每份越小。'),text:'1/3 比 1/6 大。分母越大，代表切得越細，每一份越小。'},
      {label:'接近一個整體',visual:shapeStage('square',8,7,'只差 1 份就塗滿。'),text:'7/8 只差 1/8 就到 1，所以很接近一個整體。'}
    ];
    if(level===5)return[
      {label:'1/2 的不同切法',visual:twoShapes(shapeHTML('circle',2,1,{small:true}),shapeHTML('circle',4,2,{small:true}),'=','塗色面積一樣大。'),text:'1/2 和 2/4 塗色面積一樣，所以是等值分數。'},
      {label:'再切細一點',visual:twoShapes(shapeHTML('square',3,2,{small:true}),shapeHTML('square',6,4,{small:true}),'=','每一份再切成 2 小份。'),text:'2/3 的每一份再切成 2 小份，變成 4/6，塗色面積不變。'},
      {label:'不是等值',visual:twoShapes(shapeHTML('circle',2,1,{small:true}),shapeHTML('circle',3,2,{small:true}),'≠','塗色面積不一樣。'),text:'1/2 和 2/3 不一樣大。等值不是分子、分母各加 1。'}
    ];
    if(level===6)return[
      {label:'2/6 + 3/6',visual:operationShapes('square',6,2,3,'+','2 小份加 3 小份。'),text:'每一小份都是 1/6，2 份加 3 份是 5 份，所以 2/6+3/6=5/6。分母不變。'},
      {label:'加到一個整體',visual:operationShapes('circle',4,3,1,'+','3 小份加 1 小份，剛好塗滿。'),text:'3/4+1/4=4/4，也就是 1 個整體。'},
      {label:'還差多少到 1',visual:shapeStage('square',8,5,'已塗 5/8，還剩 3 小份。'),text:'5/8 再加 3/8 就塗滿，所以還差 3/8 到 1。'}
    ];
    if(level===8)return[
      {label:'1又1/4',visual:amountShapes('circle',4,5,'1 個完整圓形，再加 1/4 個圓形。'),text:'5/4 超過一個整體，可以寫成 1又1/4，這叫做帶分數。'},
      {label:'假分數化帶分數',visual:amountShapes('square',3,7,'7 個 1/3 可以組成 2 個整體，還剩 1/3。'),text:'7/3 = 2又1/3。先拿出完整的整體，剩下的是分數部分。'},
      {label:'帶分數化假分數',visual:amountShapes('circle',4,9,'2 個整體是 8/4，再加 1/4。'),text:'2又1/4 = 8/4+1/4 = 9/4。'}
    ];
    if(level===9)return[
      {label:'整數乘分數',visual:stage('<div class="shape-row">'+shapeHTML('square',4,3,{small:true})+shapeHTML('square',4,3,{small:true})+shapeHTML('square',4,3,{small:true})+'</div>','3 個 3/4 合起來。','分數乘法'),text:'3 × 3/4 是 3 個 3/4，共有 9 個 1/4，所以是 9/4 = 2又1/4。'},
      {label:'分數乘分數',visual:shapeStage('square',12,2,'把 2/3 再取 1/4，塗色是全部的 2/12。'),text:'1/4 × 2/3 = 2/12 = 1/6。分子乘分子，分母乘分母，最後約分。'},
      {label:'先約分',visual:equationStage(fracHTML(3,4)+' × '+fracHTML(2,3)+' = '+fracHTML(1,2),'分子和分母有共同因數時可以先約分。'),text:'3/4 × 2/3，3 和 3 約掉、2 和 4 約成 1 和 2，答案是 1/2。'}
    ];
    if(level===10)return[
      {label:'均分',visual:amountShapes('circle',3,7,'7 個薄餅平均分給 3 人。','均分'),text:'7 ÷ 3 = 7/3 = 2又1/3。均分給 3 人，就是乘以 1/3。'},
      {label:'包含',visual:stage('<div class="shape-row">'+shapeHTML('square',5,1,{small:true})+'</div>','1 個方格裡有 5 個 1/5。','包含'),text:'1 ÷ 1/5 = 5。1 裡面包含 5 個 1/5。'},
      {label:'除以分數',visual:equationStage(fracHTML(3,5)+' ÷ '+fracHTML(5,6)+' = '+fracHTML(3,5)+' × '+fracHTML(6,5),'只顛倒除數。'),text:'被除數不變，除數顛倒後改乘法，再約分。'}
    ];
    if(level===11)return[
      {label:'帶分數乘法',visual:equationStage(mixedDisplay(F(9,4))+' × '+mixedDisplay(F(4,3))+' = '+fracHTML(9,4)+' × '+fracHTML(4,3),'先化成假分數。'),text:'2又1/4 × 1又1/3 = 9/4 × 4/3 = 3。'},
      {label:'帶分數除法',visual:equationStage(mixedDisplay(F(7,4))+' ÷ '+mixedDisplay(F(14,5))+' = '+fracHTML(7,4)+' × '+fracHTML(5,14),'先化成假分數，只顛倒除數。'),text:'1又3/4 ÷ 2又4/5 = 5/8。'},
      {label:'先估算',visual:equationStage(mixedDisplay(F(9,2))+' ÷ '+mixedDisplay(F(5,4))+' 大約在 3 和 4 之間','用乘法檢查商的範圍。'),text:'1又1/4×3=3又3/4，×4=5，所以商在 3 和 4 之間。'}
    ];
    return[
      {label:'5/8 - 2/8',visual:shapeStage('square',8,5,'原來塗 5 小份，拿走 2 小份。'),text:'5 個 1/8 拿走 2 個，剩 3 個，所以 5/8-2/8=3/8。分母不變。'},
      {label:'1 - 3/8',visual:shapeStage('circle',8,8,'一個整體平均分成 8 份，就是 8/8。'),text:'1 可以看成 8/8，8/8-3/8=5/8。'},
      {label:'常見錯誤',visual:stage('<div class="equation-card">'+fracHTML(5,8)+' - '+fracHTML(2,8)+' ≠ '+fracHTML(3,0)+'</div>','分母不能相減。'),text:'每一小份還是 1/8，大小沒有變，所以分母仍然是 8。'}
    ];
  }

  function demosFor(level){
    if(level===2)return demosForOld(2).concat(demosForOld(3).slice(0,1));
    return demosForOld(level>=3?level+1:level);
  }
  function generateCombinedLevel2(){
    var recognize=generateLevel2(),complete=generateLevel3();
    return recognize.slice(0,5).concat(complete.slice(0,4),[complete[8],complete[9],complete[11]]);
  }
  function generateLevel1(){
    var qs=[];
    [
      ['circle',4],['square',6],['circle',3],['square',8]
    ].forEach(function(item){
      var shape=item[0],d=item[1];
      var unequal=shape==='circle'?[1,2,3,2].slice(0,d):[1,2,1,2,1,2,1,2].slice(0,d);
      qs.push(question('哪一個圖是平均分成 '+d+' 份？',stage('','看每一份是不是一樣大。','平均分'),[
        step('選出平均分的圖。',pictureOptions([
          {value:'equal',label:shapeHTML(shape,d,1,{small:true})},
          {value:'unequal',label:shapeHTML(shape,d,1,{small:true,proportions:unequal})},
          {value:'whole',label:shapeHTML(shape,1,1,{small:true})},
          {value:'other',label:shapeHTML(shape,d===4?2:4,1,{small:true})}
        ]),'equal','對了！'+d+' 份每一份都一樣大。','不要只數塊數，要看每一份大小。')
      ]));
    });
    [
      ['circle',2],['square',3],['circle',4],['square',6],['circle',8],['square',10]
    ].forEach(function(item){
      var shape=item[0],d=item[1];
      qs.push(question('圖中塗色 1 份，是幾分之幾？',shapeStage(shape,d,1,'整體已經平均分成 '+d+' 份，塗色 1 份。'),[
        fractionStep(F(1,d),[F(d,1),F(1,d+1),F(2,d)],'對了！整體平均分成 '+d+' 份，塗色 1 份是 1/'+d+'。')
      ]));
    });
    qs.push(question('哪一個圖不能說每一塊都是 1/3？',stage('','找不等分的圖。','平均分'),[
      step('選出不等分的圖。',pictureOptions([
        {value:'unequal',label:circleSVG(3,1,{small:true,proportions:[1,2,3]})},
        {value:'equal',label:circleSVG(3,1,{small:true})},
        {value:'half',label:circleSVG(2,1,{small:true})},
        {value:'quarter',label:squareSVG(4,1,{small:true})}
      ]),'unequal','對了！三塊不一樣大，不是平均分成 3 份。','每一塊一樣大，才是平均分。')
    ]));
    qs.push(question('「切成 4 塊，每一塊一定是 1/4。」對嗎？',
      shapeStage('square',4,1,'四塊寬度不一樣。','想一想',{proportions:[1,2,3,2]}),[
      step('判斷這句話。',textOptions('不對，還要每一塊一樣大',['對，只要有 4 塊就可以','對，塗色就是 1/4','不對，因為是方塊']),
        'correct','對了！平均分是分數的前提。','圖中有 4 塊，但大小不同。')
    ]));
    return qs;
  }

  function generateLevel2(){
    var items=[
      ['circle',4,3],['square',6,5],['circle',3,2],['square',8,3],
      ['circle',6,4],['square',4,1],['circle',8,5],['square',10,7],
      ['circle',5,2],['square',12,5]
    ];
    var qs=items.map(function(item,index){
      var shape=item[0],d=item[1],n=item[2];
      var shaded=index===3?[0,2,5]:n;
      return question('塗色部分是幾分之幾？',shapeStage(shape,d,shaded,'先數全部份數，再數塗色份數。'),[
        fractionStep(F(n,d),[F(d,n),F(1,d),F(n,d+1),F(d-n,d)],
          '對了！全部 '+d+' 份，塗色 '+n+' 份，是 '+n+'/'+d+'。')
      ]);
    });
    qs.push(question('沒有塗色的部分是幾分之幾？',shapeStage('circle',8,3,'全部 8 份，塗色 3 份。'),[
      step('沒有塗色的部分是幾分之幾？',fractionOptions(F(5,8),[F(3,8),F(5,3),F(8,5)]),'5/8',
        '對了！沒有塗色有 5 份，所以是 5/8。','先算全部 8 份減塗色 3 份。')
    ]));
    qs.push(question('哪一個圖表示 2/3？',stage('','全部 3 份，塗色 2 份。','選圖'),[
      step('選出正確的圖。',pictureOptions([
        {value:'correct',label:circleSVG(3,2,{small:true})},
        {value:'wrong1',label:circleSVG(3,1,{small:true})},
        {value:'wrong2',label:squareSVG(4,2,{small:true})},
        {value:'wrong3',label:squareSVG(6,2,{small:true})}
      ]),'correct','對了！全部 3 份，塗色 2 份。','分母看全部份數，分子看塗色份數。')
    ]));
    return qs;
  }

  function generateLevel3(){
    var qs=[];
    [
      ['circle',8,3],['square',6,5],['circle',4,3],['square',10,7],['circle',6,4],['square',12,5]
    ].forEach(function(item){
      var shape=item[0],d=item[1],n=item[2];
      qs.push(question('看圖選出完整分數。',shapeStage(shape,d,n,'全部 '+d+' 份，塗色 '+n+' 份。分子寫在上面，分母寫在下面。'),[
        step('哪一個完整分數正確？',rawFractionOptions({numerator:n,denominator:d},[{numerator:d,denominator:n},{numerator:d-n,denominator:d},{numerator:n,denominator:d+1}]),
          n+'/'+d,
          '對了！完整分數是 '+n+'/'+d+'。上面是分子，下面是分母。',
          '不要把分子和分母顛倒；一次看完整個分數。')
      ]));
    });
    [
      ['circle',3,2],['square',6,5]
    ].forEach(function(item){
      var shape=item[0],d=item[1],n=item[2];
      qs.push(question('哪一個圖表示 '+n+'/'+d+'？',stage('<div class="equation-card">'+fracHTML(n,d)+'</div>','先看完整分數：全部 '+d+' 份，塗色 '+n+' 份。','完整分數'),[
        step('選出正確的圖。',pictureOptions([
          {value:'correct',label:shapeHTML(shape,d,n,{small:true})},
          {value:'wrong1',label:shapeHTML(shape,d,d-n,{small:true})},
          {value:'wrong2',label:shapeHTML(shape,d+2,n,{small:true})},
          {value:'wrong3',label:shapeHTML(shape,Math.max(2,n),Math.min(n,Math.max(1,n-1)),{small:true})}
        ]),'correct','對了！全部 '+d+' 份，塗色 '+n+' 份，是 '+n+'/'+d+'。','一次對照完整分數和圖形。')
      ]));
    });
    qs.push(question('3/4 是幾個 1/4？',shapeStage('circle',4,3,'完整分數 3/4 的每一小份是 1/4。'),[
      step('選出正確答案。',numberOptions(3,[4,1,7]),3,'對了！3/4 是 3 個 1/4。','看完整分數上面的分子。')
    ]));
    qs.push(question('已經塗了 5/8，還差多少才是一個整體？',shapeStage('square',8,5,'完整分數是 5/8，數沒有塗色的份數。'),[
      step('還差的完整分數是多少？',fractionOptions(F(3,8),[F(5,8),F(3,5),F(8,8)]),'3/8',
        '對了！5/8 再加 3/8 就是一個整體。','數沒有塗色的份數，再寫成完整分數。')
    ]));
    qs.push(question('哪一個完整分數和圖形相符？',shapeStage('circle',6,4,'全部 6 份，塗色 4 份。'),[
      step('選出正確的完整分數。',textOptions('4/6',['6/4','2/6','4/2']),
        'correct','對了！分子在上、分母在下，完整分數是 4/6。','不要把上下顛倒。')
    ]));
    qs.push(question('哪一句話正確？',stage('<div class="equation-card">'+fracHTML(5,8)+'</div>','看完整分數的上下位置。','完整分數'),[
      step('選出正確說法。',textOptions('5 在上面是分子，8 在下面是分母',['8 在上面是分子，5 在下面是分母','5 和 8 都叫分子','5 和 8 都叫分母']),
        'correct','對了！完整分數中，分子在上、分母在下。','先看分數線上下。')
    ]));
    return qs;
  }


  function compareQuestion(shape,d,a,b){
    var answer=a>b?F(a,d):F(b,d);
    return question('哪一個分數比較大？',
      twoShapes(shapeHTML(shape,d,a,{small:true}),shapeHTML(shape,d,b,{small:true}),'?','每份一樣大，比較塗色份數。'),[
      step('選出比較大的分數。',rawFractionOptions({numerator:Math.max(a,b),denominator:d},[{numerator:a,denominator:d},{numerator:b,denominator:d},{numerator:1,denominator:d}]),
        Math.max(a,b)+'/'+d,
        '對了！同分母時，每份一樣大，分子越大，分數越大。','先看每一份是不是一樣大。')
    ]);
  }
  function compareUnlikeQuestion(a,b,showCommon){
    var cmp=MathCore.compareFractions(a,b);
    var larger=cmp>0?a:b,sign=cmp>0?'>':'<';
    var steps=[];
    if(showCommon){
      var common=a.denominator*b.denominator;
      var left=F(a.numerator*b.denominator,common),right=F(b.numerator*a.denominator,common);
      steps.push(step('先化成同分母，哪一組正確？',
        textOptions(plainF(a)+' = '+plainF(left)+'，'+plainF(b)+' = '+plainF(right),[
          plainF(a)+' = '+plainF(right)+'，'+plainF(b)+' = '+plainF(left),
          plainF(a)+' = '+(a.numerator+1)+'/'+common+'，'+plainF(b)+' = '+(b.numerator+1)+'/'+common,
          '分母不同，不能比較'
        ]),'correct','對了！化成同分母後，每一份一樣大，就能比較分子。','分子和分母要乘以同一個數。'));
    }
    steps.push(step('選出正確的比較符號。',textOptions(sign,[sign==='>'?'<':'>','=','不能比較']),
      'correct','對了！'+plainF(a)+' '+sign+' '+plainF(b)+'。','可以用圖形、基準或同分母比較。'));
    return question('比較 '+plainF(a)+' 和 '+plainF(b)+'。',
      twoShapes(shapeHTML('square',a.denominator,a.numerator,{small:true}),shapeHTML('square',b.denominator,b.numerator,{small:true}),'?',
        '兩個整體一樣大，但切成的份數不同。'),steps);
  }
  function generateLevel4(){
    function obvious(a,b,reason){
      var cmp=MathCore.compareFractions(a,b),sign=cmp>0?'>':'<';
      return question('比較 '+plainF(a)+' 和 '+plainF(b)+'。',
        twoShapes(shapeHTML('square',a.denominator,a.numerator,{small:true}),shapeHTML('square',b.denominator,b.numerator,{small:true}),'?',
          '兩個整體一樣大，看圖就能判斷。'),[
        step('選出正確的比較符號。',textOptions(sign,[sign==='>'?'<':'>','=','不能比較']),
          'correct','對了！'+plainF(a)+' '+sign+' '+plainF(b)+'。'+reason,'先看圖形大小，或和一半、一個整體比較。')
      ]);
    }
    return [
      compareQuestion('square',8,3,5),
      compareQuestion('circle',6,5,2),
      question('哪一個單位分數比較大？',twoShapes(circleSVG(3,1,{small:true}),circleSVG(6,1,{small:true}),'?','同一個整體，切得越細，每份越小。'),[
        step('選出比較大的單位分數。',fractionOptions(F(1,3),[F(1,6),F(1,2),F(2,3)]),'1/3',
          '對了！1/3 的每一份比 1/6 大。','分母越大，每一份越小。')
      ]),
      obvious(F(7,8),F(1,3),'左邊接近一個整體，右邊只有三分之一。'),
      obvious(F(1,4),F(2,3),'左邊小於一半，右邊大於一半。'),
      obvious(F(3,4),F(1,5),'左邊大於一半，右邊小於一半。'),
      obvious(F(2,5),F(4,5),'分母相同，分子大的比較大。'),
      obvious(F(3,8),F(3,4),'分子相同，分母小的每一份比較大。'),
      obvious(F(5,6),F(1,2),'左邊接近一個整體，右邊剛好一半。'),
      question('哪一個最接近一個整體？',stage('<div class="shape-row">'+[F(1,2),F(3,4),F(7,8),F(2,3)].map(function(f){return shapeHTML('square',f.denominator,f.numerator,{small:true});}).join('')+'</div>','看哪一個只差最少。','比較分數'),[
        step('選出最接近 1 的分數。',fractionOptions(F(7,8),[F(1,2),F(3,4),F(2,3)]),'7/8',
          '對了！7/8 只差 1/8 就到 1。','看距離一個整體還差多少。')
      ]),
      question('哪一個比 1/2 大？',stage('<div class="shape-row">'+[F(2,5),F(3,5),F(4,9),F(5,12)].map(function(f){return shapeHTML('square',f.denominator,f.numerator,{small:true});}).join('')+'</div>','用 1/2 當基準。','比較分數'),[
        step('選出比 1/2 大的分數。',fractionOptions(F(3,5),[F(2,5),F(4,9),F(5,12)]),'3/5',
          '對了！3/5 超過一半。','分子超過分母的一半。')
      ]),
      question('由小到大排，哪一個順序正確？',stage('<div class="shape-row">'+[F(1,4),F(1,2),F(3,4)].map(function(f){return shapeHTML('square',f.denominator,f.numerator,{small:true});}).join('')+'</div>','看圖形塗色面積。','排序'),[
        step('選出正確順序。',textOptions('1/4 < 1/2 < 3/4',['3/4 < 1/2 < 1/4','1/2 < 1/4 < 3/4','1/4 < 3/4 < 1/2']),
          'correct','對了！塗色面積由小到大就是這個順序。','直接看圖形大小。')
      ])
    ];
  }

  function equivalentQuestion(a,b,c,d,shape,operate){
    return question('兩個圖的塗色面積一樣大嗎？',
      twoShapes(shapeHTML(shape,b,a,{small:true}),shapeHTML(shape,d,c,{small:true}),'?','比較塗色面積。'),[
      
      step('判斷是否等值。',textOptions('一樣大，是等值分數',['左邊比較大','右邊比較大','切法不同，所以不能比較']),
        'correct','對了！'+a+'/'+b+' = '+c+'/'+d+'，塗色面積一樣。','把兩個圖的塗色面積對齊看。')
    ]);
  }
  function generateLevel5(){
    var qs=[
      equivalentQuestion(1,2,2,4,'circle',true),
      equivalentQuestion(1,2,3,6,'square',true),
      equivalentQuestion(2,3,4,6,'circle'),
      equivalentQuestion(3,4,6,8,'square')
    ];
    [
      [F(1,2),F(3,6),[F(2,3),F(1,4),F(3,4)]],
      [F(1,3),F(2,6),[F(1,4),F(2,5),F(3,6)]],
      [F(2,3),F(8,12),[F(3,4),F(2,6),F(5,6)]],
      [F(3,4),F(9,12),[F(4,5),F(3,8),F(6,12)]]
    ].forEach(function(item){
      var base=item[0],correct=item[1];
      qs.push(question('哪一個分數和 '+plainF(base)+' 一樣大？',
        shapeStage('circle',base.denominator,base.numerator,'找塗色面積一樣的分數。'),[
        step('選出等值分數。',fractionOptions(correct,item[2]),
          correct.numerator+'/'+correct.denominator,
          '對了！'+plainF(base)+' = '+plainF(correct)+'。','每一份再切細，塗色面積不變。')
      ]));
    });
    [
      ['1/2 = □/6',3],['2/3 = □/6',4],['3/4 = □/8',6]
    ].forEach(function(item){
      var den=+item[0].match(/(\d+)\s*$/)[1];
      qs.push(question(item[0]+'，空格是多少？',stage('<div class="equation-card">'+item[0]+'</div>','每一份切成 2 小份，塗色面積要和左邊一樣大。','等值分數'),[
        step('空格是多少？',numberOptions(item[1],[item[1]+1,item[1]-1,item[1]+2]),item[1],
          '對了！空格是 '+item[1]+'。','看分母變成幾倍，分子也要變成幾倍。')
      ]));
    });
    qs.push(question('哪一組不是等值分數？',stage('<div class="shape-row">'+shapeHTML('circle',2,1,{small:true})+shapeHTML('circle',3,2,{small:true})+'</div>','左邊 1/2，右邊 2/3，塗色面積不一樣。','等值分數'),[
      step('選出不是等值的一組。',textOptions('1/2 和 2/3',['1/2 和 2/4','1/3 和 2/6','3/4 和 6/8']),
        'correct','對了！2/3 比 1/2 大。分子、分母各加 1 不會等值。','等值是每一份再平均切細。')
    ]));
    return qs;
  }

  function additionQuestion(shape,d,a,b,scaffold,word){
    var result=F(a+b,d),steps=[];
    if(scaffold){
      steps.push(step('每一小份是幾分之幾？',fractionOptions(F(1,d),[F(1,a+b),F(d,1),F(1,d+1)]),'1/'+d,
        '對了！整體平均分成 '+d+' 份，每小份是 1/'+d+'。','先看分母。'));
    }
    steps.push(step('一共塗了幾小份？答案是多少？',
      fractionOptions(result,[F(a+b,d+d),F(a+b+1,d),F(Math.max(0,a+b-1),d)]),
      result.numerator+'/'+result.denominator,
      '對了！'+a+'/'+d+' + '+b+'/'+d+' = '+plainF(result)+'。分母不變，只把分子相加。',
      '每一小份大小不變，分母不能相加。'));
    return question(word||('計算：'+a+'/'+d+' + '+b+'/'+d),
      operationShapes(shape,d,a,b,'+','把塗色小份合起來數。'),steps);
  }
  function generateLevel6(){
    return [
      additionQuestion('square',6,2,3,true),
      additionQuestion('circle',4,1,2,true),
      additionQuestion('square',8,3,4,false),
      additionQuestion('circle',5,2,2,false),
      additionQuestion('square',10,3,5,false),
      additionQuestion('circle',6,1,4,false),
      additionQuestion('square',8,5,3,true),
      additionQuestion('circle',4,3,1,false),
      additionQuestion('square',12,5,4,false),
      additionQuestion('circle',6,2,2,false,'一塊蛋糕上午吃了 2/6，下午吃了 2/6，一共吃了幾分之幾？'),
      question('已經塗了 5/8，還差多少到 1？',shapeStage('square',8,5,'數沒有塗色的小份。'),[
        step('選出還差的分數。',fractionOptions(F(3,8),[F(5,8),F(3,5),F(8,8)]),'3/8',
          '對了！5/8+3/8=8/8，也就是 1。','還剩 3 小份。')
      ]),
      question('□/6 + 2/6 = 5/6，空格是多少？',operationShapes('square',6,3,2,'+','想一想幾小份加 2 小份等於 5 小份。'),[
        step('填入分子。',numberOptions(3,[2,5,7]),3,'對了！3/6+2/6=5/6。','分母不變，只看分子。')
      ])
    ];
  }

  function subtractionQuestion(shape,d,a,b,scaffold,word){
    var result=F(a-b,d),steps=[];
    if(scaffold){
      steps.push(step('每一小份是幾分之幾？',fractionOptions(F(1,d),[F(1,a),F(d,1),F(1,d+1)]),'1/'+d,
        '對了！每一小份是 1/'+d+'。','先看分母。'));
    }
    steps.push(step('拿走後還剩幾小份？答案是多少？',
      fractionOptions(result,[F(a-b,Math.max(1,d-b)),F(a-b+1,d),F(Math.max(0,a-b-1),d)]),
      result.numerator+'/'+result.denominator,
      '對了！'+a+'/'+d+' - '+b+'/'+d+' = '+plainF(result)+'。分母不變，只把分子相減。',
      '每一小份大小不變，分母不能相減。'));
    return question(word||('計算：'+a+'/'+d+' - '+b+'/'+d),
      shapeStage(shape,d,a,'原來塗 '+a+' 小份，要拿走 '+b+' 小份。'),steps);
  }
  function generateLevel7(){
    return [
      subtractionQuestion('square',8,5,2,true),
      subtractionQuestion('circle',6,5,3,true),
      subtractionQuestion('square',10,7,4,false),
      subtractionQuestion('circle',4,3,1,false),
      subtractionQuestion('square',12,9,5,false),
      subtractionQuestion('circle',5,4,2,false),
      question('計算：1 - 3/8',shapeStage('circle',8,8,'一個整體平均分成 8 份，就是 8/8。'),[
        step('先把 1 看成幾分之幾？',fractionOptions(F(8,8),[F(1,8),F(3,8),F(8,3)]),'1/1',
          '對了！1 = 8/8。','整體平均分成 8 份，全部塗滿是 8/8。'),
        step('8/8 - 3/8 = 多少？',fractionOptions(F(5,8),[F(3,8),F(5,5),F(8,8)]),'5/8',
          '對了！還剩 5 小份，是 5/8。','分母不變，分子相減。')
      ]),
      question('一條緞帶用了 3/8，還剩幾分之幾？',shapeStage('square',8,3,'塗色是用掉的部分。'),[
        step('選出剩下的分數。',fractionOptions(F(5,8),[F(3,8),F(5,3),F(8,8)]),'5/8',
          '對了！1-3/8=5/8。','數沒有塗色的小份。')
      ]),
      subtractionQuestion('square',6,4,1,false,'一塊蛋糕有 4/6，吃掉 1/6，還剩幾分之幾？'),
      question('7/10 - □/10 = 3/10，空格是多少？',shapeStage('square',10,7,'想一想拿走幾小份會剩 3 小份。'),[
        step('填入分子。',numberOptions(4,[3,7,10]),4,'對了！7/10-4/10=3/10。','分母不變，只看分子。')
      ]),
      question('判斷：5/8 - 2/8 = 3/0，對嗎？',shapeStage('square',8,5,'每一小份還是 1/8。'),[
        step('選出正確判斷。',textOptions('不對，答案是 3/8',['對，分母也要相減','不對，答案是 7/8','不對，答案是 3/16']),
          'correct','對了！分母不變，只把分子相減。','每一小份大小沒有變。')
      ]),
      subtractionQuestion('circle',12,11,4,false)
    ];
  }

  function generateLevel8(){
    var qs=[];
    [
      ['circle',4,5],['square',3,7],['circle',6,8],['square',8,11]
    ].forEach(function(item,index){
      var shape=item[0],d=item[1],n=item[2],result=F(n,d);
      qs.push(question('圖中合起來是多少？',amountShapes(shape,d,n,'先看完整整體，再看剩下幾小份。'),[
        step('選出帶分數。',rationalOptions(result,[F(n,d+1),F(n-d,d),F(n+1,d)]),
          result.numerator+'/'+result.denominator,
          '對了！'+n+'/'+d+' = '+mixedPlain(result)+'。','先數有幾個完整整體。')
      ]));
    });
    [
      [F(7,3)],[F(9,4)],[F(11,5)],[F(13,6)]
    ].forEach(function(item,index){
      var f=item[0];
      qs.push(question('把 '+plainF(f)+' 化成帶分數。',amountShapes('square',f.denominator,f.numerator,'把小份組成完整整體，再看剩下幾小份。'),[
        step('選出帶分數。',rationalOptions(f,[F(f.numerator-f.denominator,f.denominator),F(f.numerator+1,f.denominator),F(f.denominator,f.numerator)]),
          f.numerator+'/'+f.denominator,'對了！'+plainF(f)+' = '+mixedPlain(f)+'。','分子裡包含幾個分母，就是幾個整體。')
      ]));
    });
    [
      [F(9,4)],[F(7,3)],[F(11,4)],[F(13,5)]
    ].forEach(function(item,index){
      var f=item[0];
      qs.push(question('把 '+mixedPlain(f)+' 化成假分數。',amountShapes('circle',f.denominator,f.numerator,'完整整體也要換成相同大小的小份。'),[
        step('選出假分數。',rationalOptions(f,[F(f.numerator-f.denominator,f.denominator),F(f.numerator+1,f.denominator),F(f.denominator,f.numerator)]),
          f.numerator+'/'+f.denominator,'對了！'+mixedPlain(f)+' = '+plainF(f)+'。','先把整體換成相同分母的小份，再加分數部分。')
      ]));
    });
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
      return stage('<div class="equation-card">'+mixedDisplay(a)+' × '+mixedDisplay(b)+'</div>',
        '把一個整體切成 '+a.denominator+' 列、'+b.denominator+' 行，共 '+(a.denominator*b.denominator)+' 格；重疊塗色有 '+(a.numerator*b.numerator)+' 格。','面積模型');
    }
    return stage('<div class="equation-card">'+mixedDisplay(a)+' × '+mixedDisplay(b)+' = '+fracHTML(a.numerator,a.denominator)+' × '+fracHTML(b.numerator,b.denominator)+'</div>',
      '先把帶分數化成假分數，再分子乘分子、分母乘分母，最後約分。','帶分數乘法');
  }
  function multiplicationQuestion(a,b,scaffold,word){
    var steps=[];
    if(scaffold){
      steps.push(step('分數乘法要怎樣計算？',textOptions('分子乘分子，分母乘分母，再約分',[
        '分子加分子，分母加分母','只乘分子，分母不變','把第二個分數顛倒後相乘'
      ]),'correct','對了！分數乘法是分子乘分子、分母乘分母。','乘法不用顛倒任何一個分數。'));
    }
    steps.push(operationAnswerStep(a,b,'×',''));
    return question(word||('計算：'+mixedPlain(a)+' × '+mixedPlain(b)),multiplicationVisual(a,b),steps);
  }
  function generateLevel9(){
    return [
      multiplicationQuestion(F(3),F(3,4),true,'3 個 3/4 合起來是多少？'),
      multiplicationQuestion(F(4),F(2,3),false),
      multiplicationQuestion(F(1,2),F(1,3),true,'1/2 的 1/3 是多少？'),
      multiplicationQuestion(F(1,4),F(2,3),true),
      multiplicationQuestion(F(3,4),F(2,3),true),
      multiplicationQuestion(F(5,6),F(3,5),false),
      multiplicationQuestion(F(7,8),F(4,7),false),
      multiplicationQuestion(F(9,10),F(5,6),false),
      multiplicationQuestion(F(6),F(5,6),false,'一條緞帶長 5/6 公尺，6 條接起來多長？'),
      multiplicationQuestion(F(8),F(3,4),false,'8 的 3/4 是多少？'),
      multiplicationQuestion(F(2,3),F(9,10),false),
      multiplicationQuestion(F(5,8),F(4,5),false)
    ];
  }

  function divisionQuestion(a,b,scaffold,word,visual,interaction){
    var steps=[];
    if(interaction)steps.push(interaction);
    if(scaffold)steps.push(flipStep(a,b));
    steps.push(operationAnswerStep(a,b,'÷',''));
    return question(word||('計算：'+mixedPlain(a)+' ÷ '+mixedPlain(b)),
      visual||equationStage(mixedDisplay(a)+' ÷ '+mixedDisplay(b)+' = ?',
        '被除數是 '+mixedPlain(a)+'，除數是 '+mixedPlain(b)+'。先想均分或包含，再把除數顛倒改成乘法。','分數除法'),steps);
  }
  function generateLevel10(){
    return [
      divisionQuestion(F(7),F(3),true,'7 個薄餅均分給 3 人，每人多少個？',amountShapes('circle',3,21,'圖中有 7 個完整薄餅；每個切成 3 小份，共有 21 個 1/3。','均分'),shareStep('自己動手：把 21 個 1/3 薄餅平均分給 3 人。',21,3,'個 1/3','分好了！每人 7 個 1/3，也就是 2又1/3 個。')),
      divisionQuestion(F(2),F(3),true,'2 個薄餅均分給 3 人，每人多少個？',amountShapes('circle',3,6,'圖中有 2 個完整薄餅；每個切成 3 小份，共有 6 個 1/3。','均分'),shareStep('自己動手：把 6 個 1/3 薄餅平均分給 3 人。',6,3,'個 1/3','分好了！每人 2 個 1/3，也就是 2/3 個。')),
      divisionQuestion(F(3,5),F(5),true,'3/5 個薄餅均分給 5 人，每人多少個？',shapeStage('square',5,3,'把每一小份再切成 5 份，3/5 共有 15 個 1/25。','均分'),shareStep('自己動手：把 15 個 1/25 平均分給 5 人。',15,5,'個 1/25','分好了！每人 3 個 1/25，也就是 3/25 個。')),
      divisionQuestion(F(1),F(1,5),true,'1 個方格需要幾張 1/5 格長的紙條？',shapeStage('square',5,1,'目標長度是 5 個 1/5，每張紙條長 1 個 1/5。','包含'),coverStep('自己動手：鋪紙條到目標長度 5。',5,1,'鋪好了！需要 5 張 1/5 格長的紙條。')),
      divisionQuestion(F(1),F(2,5),true,'1 個方格需要幾張 2/5 格長的紙條？',shapeStage('square',5,2,'目標長度是 5 個 1/5，每張紙條長 2 個 1/5。','包含'),coverStep('自己動手：鋪紙條到目標長度 5。',5,2,'鋪好了！2 張整紙條再加半張，一共 2又1/2 張。')),
      divisionQuestion(F(2),F(1,5),false,'2 個方格需要幾張 1/5 格長的紙條？',shapeStage('square',5,5,'目標長度是 10 個 1/5，每張紙條長 1 個 1/5。','包含'),coverStep('自己動手：鋪紙條到目標長度 10。',10,1,'鋪好了！需要 10 張。')),
      divisionQuestion(F(12),F(3,4),true),
      divisionQuestion(F(7),F(2,5),false),
      divisionQuestion(F(3,5),F(5,6),true),
      divisionQuestion(F(7,8),F(3,4),false),
      divisionQuestion(F(5,6),F(2,3),false),
      divisionQuestion(F(9),F(3,8),false)
    ];
  }

  function generateLevel11(){
    var errorQ=question('小明算 2又1/4 × 1又1/3 = 2×1 + 1/4×1/3。他錯在哪裡？',
      equationStage(mixedDisplay(F(9,4))+' × '+mixedDisplay(F(4,3)),'帶分數乘法不能把整數部分和分數部分分開乘。','找錯誤'),[
      step('選出正確做法。',textOptions('先把帶分數化成假分數，再相乘',['整數和分數分開乘是正確的','把第二個帶分數顛倒','先把兩個分數相加']),
        'correct','對了！2又1/4=9/4，1又1/3=4/3，再相乘。','帶分數乘除先化成假分數。'),
      operationAnswerStep(F(9,4),F(4,3),'×','')
    ]);
    var estimateQ=question('不先精算，4又1/2 ÷ 1又1/4 的商大約在哪裡？',
      equationStage(mixedDisplay(F(9,2))+' ÷ '+mixedDisplay(F(5,4)),'用乘法檢查。','估算'),[
      step('選出商的範圍。',textOptions('在 3 和 4 之間',['在 1 和 2 之間','在 5 和 6 之間','小於 1']),
        'correct','對了！1又1/4×3=3又3/4，×4=5，所以商在 3 和 4 之間。','想除數乘以幾次接近被除數。'),
      flipStep(F(9,2),F(5,4)),
      operationAnswerStep(F(9,2),F(5,4),'÷','')
    ]);
    return [
      errorQ,estimateQ,
      multiplicationQuestion(F(5,3),F(6,5),true,'計算：1又2/3 × 1又1/5'),
      multiplicationQuestion(F(5,2),F(6,5),false,'計算：2又1/2 × 1又1/5'),
      multiplicationQuestion(F(7,3),F(9,14),false,'計算：2又1/3 × 9/14'),
      divisionQuestion(F(7,4),F(14,5),true,'計算：1又3/4 ÷ 2又4/5'),
      divisionQuestion(F(8,3),F(4,3),true,'計算：2又2/3 ÷ 1又1/3'),
      divisionQuestion(F(10,3),F(5,6),false,'計算：3又1/3 ÷ 5/6'),
      divisionQuestion(F(15,4),F(5,8),false,'計算：3又3/4 ÷ 5/8'),
      multiplicationQuestion(F(11,4),F(8,11),false,'計算：2又3/4 × 8/11'),
      divisionQuestion(F(21,5),F(7,10),false,'一條緞帶長 4又1/5 公尺，每段剪成 7/10 公尺，可以剪幾段？'),
      multiplicationQuestion(F(13,6),F(9,13),false,'計算：2又1/6 × 9/13')
    ];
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
        html+='<div class="interaction-status">現在'+it.verb+' <strong>'+state.selected.length+'</strong> '+it.unit+'／目標 '+it.target+' '+it.unit+'。點色塊可以塗色，再點一次取消。</div>';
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
        html+='</div><div class="interaction-status">已塗 <strong>'+state.selected.length+'</strong> 個 1/'+it.parts+'／目標 '+it.target+' 個。點每一小份塗色。</div>';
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
        html+='</div><div class="interaction-status">已分出 <strong>'+used+'</strong>／'+it.total+' '+it.pieceLabel+'。每一人要一樣多。</div>';
      }else if(it.type==='cover'){
        var length=state.strips*it.strip;
        html+='<div class="cover-track"><div class="cover-target" style="width:'+Math.min(100,it.target*18)+'%"><span>目標長度 '+it.target+'</span></div><div class="cover-strips">';
        for(var s2=0;s2<Math.floor(state.strips);s2++)html+='<span style="width:'+(it.strip*18)+'%">'+it.strip+'</span>';
        if(state.strips%1)html+='<span class="partial" style="width:'+(it.strip*9)+'%">'+(it.strip/2)+'</span>';
        html+='</div></div><div class="interaction-status">已鋪 <strong>'+state.strips+'</strong> 張，總長度 '+length+'／目標 '+it.target+'。</div>';
        html+='<div class="interaction-controls"><button type="button" data-action="cover-minus">拿走半張</button><button type="button" data-action="cover-plus">鋪半張紙條</button></div>';
      }else if(it.type==='flip'){
        html+='<div class="flip-equation"><span>'+mixedDisplay(it.a)+'</span><span data-flip-sign>'+(state.flipped?'×':'÷')+'</span><button type="button" class="flip-fraction" data-action="flip" aria-label="點我顛倒除數">'+mixedDisplay(state.flipped?reciprocal(it.b):it.b)+'</button><span>= ?</span></div>';
        html+='<div class="interaction-status">點右邊的除數，把它上下顛倒；左邊被除數不要動。</div>';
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
      CR.delay(function(){busy=false;if(stepIndex+1<Q[qi].steps.length)stepIndex++;else{qi++;stepIndex=0;}renderQ();},1700);
    }
    function renderQ(){
      if(qi>=Q.length)return renderEnd();
      var q=Q[qi],current=q.steps[stepIndex],html=CR.dots(Q.length,qi);
      html+='<h2>'+q.prompt+'</h2>'+q.visual;
      if(q.steps.length>1)html+='<div class="step-label">第 '+(stepIndex+1)+' 步／共 '+q.steps.length+' 步</div>';
      html+='<h3>'+current.prompt+'</h3>';
      if(current.interaction){
        html+=interactionHTML(current);
      }else{
        html+='<div class="fraction-line"><span style="font-weight:900">答案拖到這裡，或直接點選項：</span><div class="fraction-zone" data-drop="1">?</div></div>';
        html+='<div class="fraction-options">'+current.options.map(function(item){
          return '<div class="fraction-card'+(item.wide?' wide':'')+'" data-drag="'+item.value+'">'+item.label+'</div>';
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
    function onDrop(value,zone,element){
      if(busy||zone.dataset.done)return;
      var q=Q[qi],current=q.steps[stepIndex];
      if(String(value)===current.answer){
        zone.innerHTML=element.innerHTML;zone.dataset.done='1';element.remove();advance(current);
      }else{
        q.miss=1;
        if(CR.miss(formatFractions(current.wrong),zone))busy=true;
      }
    }
    CR.draggable({canStart:function(){return!busy;},zoneEnabled:function(zone){return!zone.dataset.done;},onDrop:onDrop});
    var show=CR.bindActivityTabs(function(){return Q.length>0;},newRound);
    learn.addEventListener('click',function(event){
      if(event.target.closest('#go')){show(true);return;}
      var button=event.target.closest('[data-demo]');if(!button)return;
      demoIndex=+button.dataset.demo;renderLearn();
    });
    play.addEventListener('click',function(event){
      if(event.target.id==='again'){newRound();return;}
      if(busy||qi>=Q.length)return;
      var q=Q[qi],current=q.steps[stepIndex];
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
