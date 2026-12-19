/* 小數 D1～D8：D1 先以 10 數棒為 1 認識 0.1；D2 起以百格板為 1 認識 0.01。 */
var DecimalActivity=(function(){
  'use strict';
  function fmt(h,force2){
    var sign=h<0?'-':'',a=Math.abs(h),ones=Math.floor(a/100),r=a%100;
    if(force2||r%10)return sign+ones+'.'+String(r).padStart(2,'0');
    if(r)return sign+ones+'.'+(r/10);
    return sign+ones+'.0';
  }
  function frac(n,d){return '<span class="fraction-stack" aria-label="'+d+' 分之 '+n+'"><span class="num">'+n+'</span><span class="den">'+d+'</span></span>';}
  /* A1：選項值與答案只能用純文字代碼（例如 3/10、1 3/10），不可塞 frac() 的 HTML，
     否則 data-drag 屬性會被引號截斷、永遠判錯。顯示時 formatFractions 會把標籤文字轉成上下分數。 */
  function plainFrac(n,d){return n+'/'+d;}
  function plainMixed(w,n,d){return w+'又'+n+'/'+d;}
  function formatFractions(html){
    return String(html).split(/(<[^>]+>)/g).map(function(part){
      if(part.charAt(0)==='<')return part;
      return part.replace(/(\d+)又(\d+)\/(\d+)/g,function(_,w,n,d){return w+'又'+frac(n,d);}).replace(/(\d+)\/(\d+)/g,function(_,n,d){return frac(n,d);});
    }).join('');
  }
  function board(h,small){
    var wholes=Math.floor(h/100),rem=h%100,total=wholes+((rem||!wholes)?1:0),html='<div class="decimal-boards'+(small?' small':'')+' count-'+total+'">';
    for(var w=0;w<wholes;w++)html+='<div class="hundred-board full" aria-label="一塊百格板，等於 1">'+'<span></span>'.repeat(100)+'</div>';
    if(rem||!wholes){
      html+='<div class="hundred-board" aria-label="百格板上有 '+(Math.floor(rem/10))+' 根 10 數棒和 '+(rem%10)+' 根 1 數棒">';
      for(var i=0;i<100;i++){
        var col=i%10,row=Math.floor(i/10),cls='';
        if(col<Math.floor(rem/10))cls='ten';
        else if(col===Math.floor(rem/10)&&row<rem%10)cls='one';
        html+='<span class="'+cls+'"></span>';
      }
      html+='</div>';
    }
    return html+'</div>';
  }
  function legend(){return '<div class="decimal-legend"><span><i class="swatch board-swatch"></i>百格板 = 1</span><span><i class="swatch ten-swatch"></i>10 數棒 = 0.1</span><span><i class="swatch one-swatch"></i>1 數棒 = 0.01</span></div>';}
  function stage(visual,caption,label){var showLegend=visual.indexOf('hundred-board')>=0;return '<div class="decimal-stage">'+(label&&label!=='先看看'?'<div class="whole-label">'+label+'</div>':'')+(showLegend?legend():'')+visual+(caption?'<div class="fraction-caption">'+caption+'</div>':'')+'</div>';}
  function boardStage(h,caption,label){return stage(board(h),caption,label);}
  function tenRod(count,small){
    var html='<div class="ten-rod-wrap'+(small?' small':'')+'"><div class="ten-rod" aria-label="一根 10 數棒平均分成 10 小段，塗色 '+count+' 小段">';
    for(var i=0;i<10;i++)html+='<span class="'+(i<count?'filled':'')+'"></span>';
    html+='</div><div class="ten-rod-labels"><span>10 數棒 = 1</span><span>每 1 小段 = 0.1</span></div></div>';
    return html;
  }
  function tenRodStage(count,caption,label){
    return '<div class="decimal-stage"><div class="whole-label">'+(label||'認識 0.1')+'</div>'+tenRod(count)+'<div class="fraction-caption">'+caption+'</div></div>';
  }
  function tenRodOptions(correct,wrongs){
    return CR.shuffle([correct].concat(wrongs).map(function(n){return {value:String(n),label:tenRod(n,true),pic:true};}));
  }
  function options(correct,wrongs,wide){
    var vals=[correct].concat(wrongs).filter(function(v,i,a){return a.indexOf(v)===i;});
    return CR.shuffle(vals.map(function(v){return {value:String(v),label:String(v),wide:!!wide};}));
  }
  function pictureOptions(correct,wrongs){
    return CR.shuffle([correct].concat(wrongs).map(function(h){return {value:String(h),label:board(h,true),pic:true};}));
  }
  function q(prompt,visual,steps){return {prompt:prompt,visual:visual,steps:steps,miss:0};}
  function step(prompt,opts,answer,feedback,wrong){return {prompt:prompt,options:opts,answer:String(answer),feedback:feedback,wrong:wrong||'先數圖裡的棒：藍色代表 0.1，橘色代表 0.01。'};}
  function decimalStep(h,wrongs,feedback,force2){
    return step('選出完整小數。',options(fmt(h,force2),wrongs.map(function(x){return typeof x==='number'?fmt(x,force2):x;})),
      fmt(h,force2),feedback||('對了！圖中合起來是 '+fmt(h,force2)+'。'));
  }
  /* D7 示範用：以百格板／10 數棒／1 數棒的「根數」呈現運算過程，
     可表示尚未換位的根數（例如 13 根 1 數棒、19 根 1 數棒），
     board() 只能畫換位完成的標準寫法，無法呈現中間步驟。 */
  function rodIcons(kind,count){
    var style={
      board:'width:56px;height:56px;border:2px solid var(--fg);border-radius:5px;background:repeating-linear-gradient(to right,var(--decimal) 0,var(--decimal) 3px,transparent 3px,transparent 6px),repeating-linear-gradient(to bottom,var(--decimal) 0,var(--decimal) 3px,transparent 3px,transparent 6px),var(--decimal-soft)',
      ten:'width:14px;height:56px;border:2px solid var(--fg);border-radius:3px;background:var(--decimal)',
      one:'width:14px;height:14px;border:2px solid var(--fg);border-radius:3px;background:var(--decimal-one)'
    }[kind];
    if(!count)return '<span style="display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border:2px dashed var(--line);border-radius:5px;font-weight:900">0</span>';
    var html='';
    for(var i=0;i<count;i++)html+='<span style="display:inline-block;'+style+'"></span>';
    return html;
  }
  function rodGroup(kind,count,label){
    return '<div class="rod-group"><div class="rod-group-label">'+label+' × '+count+'</div>'+
      '<div class="rod-group-icons">'+rodIcons(kind,count)+'</div></div>';
  }
  function countPanel(title,boards,tens,ones){
    return '<div class="count-panel">'+
      '<div class="count-panel-title">'+title+'</div>'+
      '<div class="count-panel-row">'+
      rodGroup('board',boards,'百格板')+rodGroup('ten',tens,'10 數棒')+rodGroup('one',ones,'1 數棒')+
      '</div></div>';
  }
  function demoFlow(panels){
    return panels.join('<div style="text-align:center;font-size:1.3rem;font-weight:900;line-height:1.5" aria-hidden="true">↓</div>');
  }
  function operandBoards(a,sign,b){
    function side(h){return '<div style="text-align:center"><div style="font-weight:900;font-size:1.25rem;margin-bottom:6px">'+fmt(h,true)+'</div>'+board(h,true)+'</div>';}
    return '<div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:center">'+
      side(a)+'<div style="font-size:2rem;font-weight:900">'+sign+'</div>'+side(b)+'</div>';
  }
  function alignedDigits(a,b){
    function row(h){
      var t=fmt(h,true),parts=t.split('.');
      return '<div class="align-row"><span>'+parts[0]+'</span><span class="align-dot">.</span><span>'+parts[1][0]+'</span><span>'+parts[1][1]+'</span></div>';
    }
    return '<div class="align-box" aria-label="位值對齊：'+fmt(a,true)+' 和 '+fmt(b,true)+'">'+
      '<div class="align-row align-head"><span>個位</span><span class="align-dot"></span><span>十分位</span><span>百分位</span></div>'+
      row(a)+row(b)+'</div>';
  }
  function compareStage(a,b,caption){
    function side(h){return '<div style="text-align:center"><div style="font-weight:900;font-size:1.25rem;margin-bottom:6px">'+fmt(h)+'</div>'+board(h,true)+'</div>';}
    return stage('<div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:center">'
      +side(a)+'<div style="font-size:1.6rem;font-weight:900">和</div>'+side(b)+'</div>'+alignedDigits(a,b),caption,'先看看');
  }
  function placeStrip(h){
    var t=fmt(h,true),parts=t.split('.');
    function cell(d,label){return '<span class="place-cell"><strong>'+d+'</strong><span aria-hidden="true">↓</span><small>'+label+'</small></span>';}
    return '<div class="place-strip" aria-label="'+t+' 的位值">'+cell(parts[0],'個位')+
      '<span class="place-dot">.</span>'+cell(parts[1][0],'十分位')+cell(parts[1][1],'百分位')+'</div>';
  }
  function boardPlaceStage(h,caption,label){return stage(board(h)+placeStrip(h),caption,label);}
  function demosFor(level){
    var data={
      1:[['1 根 10 數棒',10,'一塊百格板是 1。1 根 10 數棒蓋住一直行，是 0.1。'],['3 根 10 數棒',30,'3 根 10 數棒是 3 個 0.1，合起來是 0.3。'],['10 根 10 數棒',100,'10 根 10 數棒正好蓋滿百格板，所以是 1。']],
      2:[['一整塊百格板',100,'這一關開始把一整塊百格板看成 1。<br>百格板平均分成 100 小格，1 小格是 0.01。'],['23 根 1 數棒',23,'23 根 1 數棒是 2 根 10 數棒和 3 根 1 數棒，是 0.23。'],['5 根 1 數棒',5,'5 根 1 數棒是 0.05，十分位要用 0 佔位。']],
      3:[['1.2',120,'1 塊百格板和 2 根 10 數棒，合起來是 1.2。'],['1.47',147,'1 塊百格板、4 根 10 數棒、7 根 1 數棒，合起來是 1.47。'],['2.09',209,'2 塊百格板和 9 根 1 數棒；沒有 10 數棒，十分位寫 0，所以是 2.09。']],
      4:[['1.47 的位值',147,'1 在個位是 1，4 在十分位是 0.4，7 在百分位是 0.07。'],['2.09 的 0',209,'2.09 的 0 在十分位，表示沒有 10 數棒，不能省略。'],['0.3 = 0.30',30,'3 根 10 數棒也可以看成 30 根 1 數棒，所以 0.3 = 0.30。']],
      6:[['0.34 和 0.28',34,'先比十分位：3 比 2 大，所以 0.34 比 0.28 大。'],['0.6 和 0.06',60,'0.6 是 6 根 10 數棒，0.06 是 6 根 1 數棒，所以 0.6 比較大。'],['2.18 和 2.5',250,'個位都是 2，再比十分位：5 比 1 大，所以 2.5 比較大。']],
      8:[['先換同單位',135,'1.35 公尺 = 135 公分。1 公尺 = 100 公分，先換成相同單位再比較。'],['重量換算',36,'0.36 公斤 = 360 公克。1 公斤 = 1000 公克。'],['容量換算',34,'0.34 公升 = 340 毫升。1 公升 = 1000 毫升。']]
    };
    if(level===1)return [
      {label:'10 數棒是 1',visual:tenRodStage(10,'先把一根 10 數棒看成 1，平均分成 10 小段。','先看看'),text:'10 數棒平均分成 10 小段，每一小段是 0.1。'},
      {label:'1 小段是 0.1',visual:tenRodStage(1,'塗色 1 小段，就是 1 個 0.1。','先看看'),text:'1 小段是 0.1，也可以看成 1 根 1 數棒的長度。'},
      {label:'3 小段是 0.3',visual:tenRodStage(3,'塗色 3 小段，就是 3 個 0.1，合起來是 0.3。','先看看'),text:'0.3 是 3 個 0.1。'}
    ];
    if(level===5)return [
      {label:'0.3 在數線上',visual:stage(demoFlow([numberLine(0,100,30,false,[0,50,100]),numberLine(0,100,30,true,[0,50,100])]),'0 到 1 平均分成 10 大格。從 0 往右一格一格數：0.1、0.2、0.3。','數線'),text:'數 3 大格到 0.3，0.3 是 3 個 0.1。'},
      {label:'放大找 0.34',visual:stage(demoFlow([numberLine(30,40,34,false),numberLine(30,40,34,true)]),'把 0.3 到 0.4 放大，分成 10 小格。從 0.3 往右數 4 小格：0.31、0.32、0.33、0.34。','數線'),text:'0.34 介於 0.3 和 0.4 之間。'},
      {label:'自己數格找 0.7',visual:stage(demoFlow([
          numberLine(0,100,70,false,[0,50,100]),
          numberLine(0,100,70,true,[0,50,100])
        ]),'練習的數線只標 0、0.5、1。先找到已知的 0.5，再往右一格一格數：0.6、0.7，數 2 格就到「？」。','數線'),
        text:'刻度沒有數字時，先找已標出的 0.5；每一大格是 0.1，從 0.5 往右數 2 格是 0.7。放大找百分位也一樣：先找兩端，再一小格一小格數，每一小格是 0.01。'},
      {label:'1.47 的位置',visual:stage(demoFlow([numberLine(140,150,147,false),numberLine(140,150,147,true)]),'先找 1.4 和 1.5，再從 1.4 往右數 7 小格到 1.47。','數線'),text:'先找十分位，再找百分位。1.47 比較接近 1.5。'}
    ];
    if(level===6)return [
      {label:'0.34 和 0.28',visual:compareStage(34,28,'兩數同圖：0.34 是 3 根 10 數棒和 4 根 1 數棒，0.28 是 2 根 10 數棒和 8 根 1 數棒。'),
        text:'位值對齊後先比十分位：0.34 的十分位是 3，0.28 的十分位是 2，3 比 2 大，所以 0.34 > 0.28，不必再比百分位。'},
      {label:'0.6 和 0.06',visual:compareStage(60,6,'0.6 是 6 根 10 數棒（塗滿 6 直行），0.06 只有 6 根 1 數棒（6 小格）。'),
        text:'數字都是 6，位值不一樣：0.6 的 6 在十分位，是 6 個 0.1；0.06 的 6 在百分位，是 6 個 0.01。先比十分位 6 > 0，所以 0.6 > 0.06。'},
      {label:'2.18 和 2.5',visual:compareStage(218,250,'2.18 是 2 塊百格板、1 根 10 數棒、8 根 1 數棒；2.5 是 2 塊百格板、5 根 10 數棒。'),
        text:'個位都是 2，再比十分位：2.5 的十分位是 5，2.18 的十分位是 1，5 比 1 大，所以 2.5 > 2.18。百分位再多也比不上十分位。'}
    ];
    if(level===7)return [
      {label:'合併數棒',
        visual:stage(demoFlow([
          operandBoards(28,'+',35),
          countPanel('先合併：2 根加 3 根 10 數棒，8 根加 5 根 1 數棒',0,5,13),
          countPanel('13 根 1 數棒滿 10 根，換 1 根 10 數棒，還剩 3 根',0,6,3)
        ]),'0.28 + 0.35 = 0.63','先看看'),
        text:'0.28 + 0.35<br>先合併：10 數棒 5 根，1 數棒 13 根。<br>13 根 1 數棒換 1 根 10 數棒，還剩 3 根。<br>合起來是 0.63。'},
      {label:'滿 10 換位',
        visual:stage(demoFlow([
          operandBoards(86,'+',57),
          countPanel('先合併：8 根加 5 根 10 數棒，6 根加 7 根 1 數棒',0,13,13),
          countPanel('先把 10 根 1 數棒換 1 根 10 數棒',0,14,3),
          countPanel('再把 10 根 10 數棒換 1 塊百格板',1,4,3)
        ]),'0.86 + 0.57 = 1.43','先看看'),
        text:'0.86 + 0.57<br>合併後：13 根 10 數棒、13 根 1 數棒。<br>先換 1 數棒，再換 10 數棒。<br>剩下 1 塊百格板、4 根 10 數棒、3 根 1 數棒，是 1.43。'},
      {label:'不夠減先拆開',
        visual:stage(demoFlow([
          operandBoards(209,'-',35),
          countPanel('2.09 沒有 10 數棒：先拆 1 塊百格板成 10 根 10 數棒',1,10,9),
          countPanel('再拆 1 根 10 數棒成 10 根 1 數棒',1,9,19),
          countPanel('拿走 3 根 10 數棒和 5 根 1 數棒',1,6,14),
          countPanel('14 根 1 數棒換回 1 根 10 數棒和 4 根 1 數棒',1,7,4)
        ]),'2.09 - 0.35 = 1.74','先看看'),
        text:'2.09 - 0.35<br>2.09 沒有 10 數棒，先拆 1 塊百格板。<br>再拆 1 根 10 數棒，1 數棒變 19 根。<br>拿走 3 根 10 數棒和 5 根 1 數棒。<br>換回來後剩下 1.74。'}
    ];
    if(level===8)return [
      {label:'用尺量長度',visual:unitStage(ruler(5,3.4),'鉛筆右端對齊 3 公分再多 4 小格，讀作 3.4 公分。'),text:'用尺讀數：先看整數公分是 3，再數小格 4 格，每小格是 0.1 公分，所以是 3.4 公分。換算：1 公分 = 10 毫米，3.4 公分 = 34 毫米。'},
      {label:'用秤量重量',visual:unitStage(scaleVisual('0.36 公斤'),'秤上顯示 0.36，單位是公斤，讀作 0.36 公斤。'),text:'用秤讀數：先看數字 0.36，再看單位公斤。換算：1 公斤 = 1000 公克，0.36 公斤 = 0.36 × 1000 = 360 公克。'},
      {label:'用量杯量容量',visual:unitStage(cupVisual('0.34 公升',34),'左邊細刻度每一小格是 0.01 公升。從 0.25 刻度往上數 9 小格，水位到 0.34。'),text:'用量杯讀數：先找到有數字的 0.25 刻度，再一小格一小格往上數，每一小格是 0.01，數 9 小格到 0.34，單位是公升。換算：1 公升 = 1000 毫升，0.34 公升 = 0.34 × 1000 = 340 毫升。'},
      {label:'看路標換算',visual:unitStage(roadVisual('1.25 公里'),'路標上寫 1.25，單位是公里。'),text:'看路標讀數：先看數字 1.25，再看單位公里。換算：1 公里 = 1000 公尺，1.25 公里 = 1.25 × 1000 = 1250 公尺。'},
      {label:'排序先換同單位',visual:unitStage(scaleVisual('0.45 公斤／380 公克／0.52 公斤'),'單位不一樣，不能直接比數字。'),text:'排序時先換成相同單位：0.45 公斤 = 450 公克，0.52 公斤 = 520 公克。都換成公克是 450、380、520，由輕到重是 380 公克、0.45 公斤、0.52 公斤。身高排序也一樣，先比十分位，再比百分位。'}
    ];
    return data[level].map(function(d){return {label:d[0],visual:(level===4?boardPlaceStage(d[1],'','先看看'):boardStage(d[1],'','先看看')),text:d[2]};});
  }
  function numberLine(start,end,mark,showLabel,labels,markers){
    var html='<div class="decimal-line"><div class="axis"></div>';
    for(var i=0;i<=10;i++){
      var v=start+(end-start)*i/10,left=i*10;
      html+='<span class="tick" style="left:'+left+'%"></span>';
      if(!labels||labels.indexOf(v)>=0)html+='<span class="tick-label" style="left:'+left+'%">'+fmt(v)+'</span>';
    }
    if(mark!=null)html+='<span class="marker" style="left:'+((mark-start)/(end-start)*100)+'%">'+(showLabel?fmt(mark):'?')+'</span>';
    (markers||[]).forEach(function(item){
      html+='<span class="marker" style="left:'+((item.value-start)/(end-start)*100)+'%">'+item.label+'</span>';
    });
    return html+'</div>';
  }
  /* 隨機化工具：全部經 CR.rnd/CR.shuffle，seed 可重現。 */
  function ri(a,b){return CR.rnd(a,b);}
  function pick(arr){return arr[ri(0,arr.length-1)];}
  function sample(arr,n){return CR.shuffle(arr.slice()).slice(0,n);}
  function range(a,b){var r=[];for(var i=a;i<=b;i++)r.push(i);return r;}
  function takeWrongs(correct,candidates){
    var out=[];
    candidates.forEach(function(c){
      c=String(c);
      if(c!==String(correct)&&out.indexOf(c)<0)out.push(c);
    });
    return out.slice(0,3);
  }
  function strOptions(correct,candidates,wide){return options(correct,takeWrongs(correct,candidates),wide);}
  /* 百分位整數 h 的干擾值：去重、排除答案本身、不足時以鄰近值補齊，保證 3 個。 */
  function hWrongs(h,candidates){
    var out=[];
    candidates.concat([h+10,h-10,h+1,h-1,h+100,h+20,h-20]).forEach(function(x){
      if(typeof x==='number'&&x>=0&&x!==h&&out.indexOf(x)<0)out.push(x);
    });
    return out.slice(0,3);
  }
  function hOptions(h,candidates,force2){
    return options(fmt(h,force2),hWrongs(h,candidates).map(function(x){return fmt(x,force2);}));
  }
  function swapTO(h){var w=Math.floor(h/100),t=Math.floor(h%100/10),o=h%10;return w*100+o*10+t;}
  /* 同輪同題型參數不重複：以 key 記錄已用參數，重抽至多 60 次。 */
  function fresh(seen,make,keyOf){
    var v=make();
    for(var i=0;i<60&&seen[keyOf(v)];i++)v=make();
    seen[keyOf(v)]=1;
    return v;
  }
  function permWrongs(sorted,sep){
    return [[sorted[1],sorted[0],sorted[2]],[sorted[2],sorted[1],sorted[0]],[sorted[0],sorted[2],sorted[1]]]
      .map(function(p){return p.join(sep);});
  }

  function generateLevel1(){
    var qs=sample(range(1,9),6).map(function(n){
      return q('10 數棒塗色幾小段？合起來是多少？',tenRodStage(n,'10 數棒是 1，每一小段是 0.1。','認識 0.1'),[
        step('選出完整小數。',strOptions(fmt(n*10),[fmt((n+1)*10),fmt((n-1)*10),'0.0'+n]),fmt(n*10),
          '對了！'+n+' 小段是 '+n+' 個 0.1，合起來是 '+fmt(n*10)+'。','先數藍色塗了幾小段，每小段是 0.1。')
      ]);
    });
    var t=ri(2,9);
    qs.push(q('哪一個圖表示 '+fmt(t*10)+'？',tenRodStage(0,'10 數棒平均分成 10 小段，要塗色 '+t+' 小段。','選圖'),[
      step('選出正確的圖。',tenRodOptions(t,sample(range(1,9).filter(function(x){return x!==t;}),3)),t,
        '對了！'+t+' 小段是 '+t+' 個 0.1，也就是 '+fmt(t*10)+'。','數塗色的小段。')
    ]));
    var n8=ri(2,9);
    qs.push(q(fmt(n8*10)+' 是幾個 0.1？',tenRodStage(n8,'數一數塗色有幾小段。','認識 0.1'),[
      step('選出正確答案。',strOptions(n8+' 個',['1 個','10 個',(n8*10)+' 個',(n8-1)+' 個',(n8+1)+' 個']),n8+' 個',
        '對了！'+fmt(n8*10)+' 是 '+n8+' 個 0.1。')
    ]));
    var n9=ri(1,8),diff=10-n9;
    qs.push(q('已經塗了 '+fmt(n9*10)+'，還差多少到 1？',tenRodStage(n9,'10 數棒還沒有塗色的部分。','認識 0.1'),[
      step('選出還差的小數。',hOptions(diff*10,[(diff-1)*10,(diff+1)*10,diff*10+100]),fmt(diff*10),
        '對了！還差 '+diff+' 小段，也就是 '+fmt(diff*10)+'。')
    ]));
    var n10=ri(1,9);
    qs.push(q(fmt(n10*10)+' 用分數表示是哪一個？',tenRodStage(n10,'把 10 數棒平均分成 10 份，取 '+n10+' 份。','小數與分數'),[
      step('選出完整分數。',strOptions(plainFrac(n10,10),[plainFrac(n10,100),plainFrac(10,n10),plainFrac(1,10),plainFrac(9,10),plainFrac(2,10)]),plainFrac(n10,10),
        '對了！'+fmt(n10*10)+' 是 '+n10+'/10。')
    ]));
    qs.push(q('10 小段全部塗滿，合起來是多少？',tenRodStage(10,'一整根 10 數棒就是 1。','認識 0.1'),[
      step('選出正確答案。',options('1',['0.1','0.10','10']),'1','對了！10 個 0.1 合起來是 1。')
    ]));
    qs.push(q('哪一句話正確？',tenRodStage(1,'先看整根 10 數棒，再看其中 1 小段。','想一想'),[
      step('選出正確說法。',options('10 數棒是 1，每一小段是 0.1',['10 數棒是 0.1，每一小段是 0.01','10 數棒是 10，每一小段是 1','每一小段是 1'],true),
        '10 數棒是 1，每一小段是 0.1','對了！先把 10 數棒看成 1，再平均分成 10 小段。')
    ]));
    return qs;
  }
  function generateLevel2(){
    var seen={},slots=[
      function(){return ri(1,9);},
      function(){return ri(1,9);},
      function(){return ri(1,9)*10+ri(1,9);},
      function(){return ri(1,9)*10+ri(1,9);},
      function(){return ri(1,9);},
      function(){return ri(1,9)*10+ri(1,9);}
    ];
    var qs=slots.map(function(make){
      var h=fresh(seen,make,function(v){return v;});
      return q('圖中合起來是多少？',boardStage(h,'一根 1 數棒是 0.01。','認識 0.01'),[
        step('選出完整小數。',hOptions(h,[h*10,swapTO(h),h+10],true),fmt(h,true),
          '對了！'+h+' 根 1 數棒合起來是 '+fmt(h,true)+'。')
      ]);
    });
    var d=ri(2,9);
    qs.push(q('哪一個圖表示 '+fmt(d,true)+'？',stage('','數一數橘色 1 數棒有幾根，藍色直行是 10 數棒。','選圖'),[
      step('選出正確的圖。',pictureOptions(d,hWrongs(d,[d*10,10+d,11*d])),d,
        '對了！'+fmt(d,true)+' 是 '+d+' 根 1 數棒。',fmt(d*10)+' 是 '+d+' 根 10 數棒，不一樣。')
    ]));
    qs.push(q('10 根 1 數棒可以換成什麼？',boardStage(10,'10 小格正好是一直行。','換一換'),[
      step('選出正確答案。',options('1 根 10 數棒，也就是 0.1',['1 根 1 數棒，也就是 0.01','10 根 10 數棒，也就是 1','1 塊百格板，也就是 1'],true),
        '1 根 10 數棒，也就是 0.1','對了！10 個 0.01 合起來是 0.1。')
    ]));
    var h9=ri(1,9)*10+ri(1,9),t9=Math.floor(h9/10),o9=h9%10;
    qs.push(q(fmt(h9,true)+' 是幾個 0.01？',boardStage(h9,'把 10 數棒也看成 1 數棒來數。','認識 0.01'),[
      step('選出正確答案。',strOptions(h9+' 個',[t9+' 個',o9+' 個',(h9*10)+' 個',(h9+10)+' 個']),h9+' 個',
        '對了！'+fmt(h9,true)+' 是 '+h9+' 個 0.01。')
    ]));
    var h10=ri(1,9)*10+ri(1,9),t10=Math.floor(h10/10),o10=h10%10;
    qs.push(q(fmt(h10,true)+' 用分數表示是哪一個？',boardStage(h10,'把 1 平均分成 100 份，取 '+h10+' 份。','小數與分數'),[
      step('選出完整分數。',strOptions(plainFrac(h10,100),[plainFrac(h10,10),plainFrac(100,h10),plainFrac(t10,o10),plainFrac(o10*10+t10,100)]),plainFrac(h10,100),
        '對了！'+fmt(h10,true)+' 是 '+h10+'/100。')
    ]));
    var diff=ri(2,19),h11=100-diff;
    qs.push(q('已經有 '+fmt(h11,true)+'，還差多少到 1？',boardStage(h11,'還差幾根 1 數棒才蓋滿？','認識 0.01'),[
      step('選出還差的小數。',hOptions(diff,[diff*10,diff+10,100+diff],true),fmt(diff,true),
        '對了！'+fmt(h11,true)+' 再加 '+fmt(diff,true)+' 就是 1。')
    ]));
    var d12=ri(2,9),s12=fmt(d12,true);
    qs.push(q('哪一句話正確？',boardStage(d12,d12+' 根 1 數棒只蓋住 '+d12+' 小格。','想一想'),[
      step('選出正確說法。',strOptions(s12+' 的十分位要用 0 佔位',
        [s12+' 可以寫成 '+fmt(d12*10),s12+' 是 '+d12+' 根 10 數棒',s12+' 比 '+fmt(d12*10)+' 大'],true),
        s12+' 的十分位要用 0 佔位','對了！'+s12+' 和 '+fmt(d12*10)+' 不一樣大。')
    ]));
    return qs;
  }
  function generateLevel3(){
    var seen={},slots=[
      function(){return ri(1,3)*100+ri(1,9)*10;},
      function(){return ri(1,3)*100+ri(1,9)*10+ri(1,9);},
      function(){return ri(1,3)*100+ri(1,9);},
      function(){return ri(1,3)*100+ri(1,9)*10;},
      function(){return ri(1,4)*100+ri(1,9)*10+ri(1,9);},
      function(){return ri(1,3)*100+ri(1,9);},
      function(){return ri(1,4)*100+ri(1,9)*10+ri(1,9);},
      function(){return ri(1,9)*10;},
      function(){return ri(2,4)*100+ri(1,9);}
    ];
    var qs=slots.map(function(make){
      var h=fresh(seen,make,function(v){return v;});
      return q('圖中合起來是多少？',boardStage(h,'先看百格板，再看 10 數棒和 1 數棒。','讀寫小數'),[
        step('選出完整小數。',hOptions(h,[swapTO(h),h%100,h+10,h-10]),fmt(h),
          '對了！圖中合起來是 '+fmt(h)+'。')
      ]);
    });
    var hp=ri(2,3)*100+ri(1,9)*10+ri(1,9),wp=Math.floor(hp/100),tp=Math.floor(hp%100/10),op=hp%10;
    qs.push(q('哪一個圖表示 '+fmt(hp)+'？',stage('','先數百格板，再數藍色 10 數棒和橘色 1 數棒。','選圖'),[
      step('選出正確的圖。',pictureOptions(hp,hWrongs(hp,[swapTO(hp),hp-100,hp-op])),hp,
        '對了！'+fmt(hp)+' 是 '+wp+' 塊百格板、'+tp+' 根 10 數棒、'+op+' 根 1 數棒。')
    ]));
    var w11=ri(1,3),t11=ri(1,9),h11=w11*100+t11*10;
    qs.push(q(fmt(h11)+' 用分數表示是哪一個？',boardStage(h11,'先看整數部分，再看小數部分是十分之幾。','小數與分數'),[
      step('選出完整分數。',strOptions(plainMixed(w11,t11,10),[plainMixed(w11,t11,100),plainFrac(w11*10+t11,100),plainMixed(w11,10,t11)]),plainMixed(w11,t11,10),
        '對了！'+fmt(h11)+' 是 '+w11+'又'+t11+'/10。')
    ]));
    var w12=ri(1,3),pair=sample(range(1,9),2),t12=pair[0],o12=pair[1],h12=w12*100+t12*10+o12;
    qs.push(q(fmt(h12)+' 用分數表示是哪一個？',boardStage(h12,'先看整數部分，再看小數部分是百分之幾。','小數與分數'),[
      step('選出完整分數。',strOptions(plainMixed(w12,t12*10+o12,100),
        [plainMixed(w12,t12*10+o12,10),plainFrac(h12,10),plainMixed(w12,o12*10+t12,100)]),plainMixed(w12,t12*10+o12,100),
        '對了！'+fmt(h12)+' 是 '+w12+'又'+(t12*10+o12)+'/100。')
    ]));
    return qs;
  }
  function generateLevel4(){
    var digits=sample(range(1,9),3),w=digits[0]%4+1;
    while(w===digits[1]||w===digits[2])w=w%4+1;
    var t=digits[1],o=digits[2],h=w*100+t*10+o;
    var w3=ri(1,4),o3=ri(1,9),h3=w3*100+o3;
    var d4=sample(range(1,9),3),w4=d4[0]%4+1;
    while(w4===d4[1]||w4===d4[2])w4=w4%4+1;
    var t4=d4[1],o4=d4[2],h4=w4*100+t4*10+o4;
    var t5=ri(1,9),w6=ri(1,4),t6=ri(1,9),o7=ri(2,9),w8=ri(2,9);
    var d9=ri(2,9),others9=range(0,9).filter(function(x){return x!==d9;});
    var correct9=pick([1,2,3,4].filter(function(x){return x!==d9;}))+'.'+pick(others9)+d9;
    var wrong9=[ '0.'+d9+pick(others9),
      pick([1,2,3].filter(function(x){return x!==d9;}))+'.'+d9+pick(others9),
      d9+'.'+pick(others9)+pick(others9) ];
    wrong9=takeWrongs(correct9,wrong9.concat(['0.'+d9+((d9+1)%10),'1.'+d9+'0',d9+'.0'+((d9+2)%10)]));
    var list9=CR.shuffle([correct9].concat(wrong9));
    var d10=ri(2,9),others10=range(0,9).filter(function(x){return x!==d10;});
    var correct10='0.'+d10+pick(others10);
    var wrong10=takeWrongs(correct10,[
      ri(1,4)+'.'+pick(others10)+d10,
      ri(1,4)+'.'+pick(others10)+d10,
      ri(5,9)+'.'+pick(others10)+d10]);
    var list10=CR.shuffle([correct10].concat(wrong10));
    var dig11=sample(range(1,9),4).sort(function(a,b){return b-a;});
    var ans11=dig11[0]+''+dig11[1]+dig11[2]+'.'+dig11[3];
    var showDig11=CR.shuffle(dig11.slice());
    var dig12=sample(range(1,9),2).sort(function(a,b){return a-b;});
    var ans12='0.'+dig12[0]+dig12[1];
    return [
      q(fmt(h)+' 裡面的 '+t+' 表示多少？',boardPlaceStage(h,'先看數字在哪一個位值。','位值'),[
        step('選出正確答案。',strOptions(fmt(t*10),[String(t),fmt(t),fmt(t*10+o)]),fmt(t*10),
          '對了！十分位的 '+t+' 表示 '+fmt(t*10)+'。')]),
      q(fmt(h)+' 裡面的 '+o+' 表示多少？',boardPlaceStage(h,'先看數字在哪一個位值。','位值'),[
        step('選出正確答案。',strOptions(fmt(o),[String(o),fmt(o*10),fmt(t*10+o)]),fmt(o),
          '對了！百分位的 '+o+' 表示 '+fmt(o)+'。')]),
      q(fmt(h3)+' 裡面的 0 表示什麼？',boardPlaceStage(h3,'先看數字在哪一個位值。','位值'),[
        step('選出正確說法。',strOptions('十分位是 0，表示沒有 10 數棒',
          ['這個 0 可以省略，寫成 '+fmt(w3*100+o3*10),'百分位是 0','個位是 0'],true),
          '十分位是 0，表示沒有 10 數棒','對了！0 是佔位，不能省略。')]),
      q(fmt(h4)+' 可以拆成哪一個？',boardPlaceStage(h4,'依個位、十分位、百分位拆開。','小數的組成'),[
        step('選出正確組成。',strOptions(w4+' + '+fmt(t4*10)+' + '+fmt(o4),
          [w4+' + '+t4+' + '+o4,w4+' + '+fmt(t4)+' + '+fmt(o4*10),fmt(w4*10)+' + '+fmt(t4*10)+' + '+fmt(o4)],true),
          w4+' + '+fmt(t4*10)+' + '+fmt(o4),'對了！個位、十分位、百分位要分清楚。')]),
      q('哪一個小數和 '+fmt(t5*10)+' 一樣大？',boardPlaceStage(t5*10,'想一想小數末尾的 0。','位值'),[
        step('選出正確答案。',strOptions(fmt(t5*10,true),[fmt(t5),fmt(t5*11),fmt(t5*100)]),fmt(t5*10,true),
          '對了！'+fmt(t5*10)+' = '+fmt(t5*10,true)+'，末尾的 0 不改變大小。')]),
      q('哪一個小數和 '+fmt(w6*100+t6*10,true)+' 一樣大？',boardPlaceStage(w6*100+t6*10,'想一想小數末尾的 0。','位值'),[
        step('選出正確答案。',strOptions(fmt(w6*100+t6*10),
          [fmt(w6*100+t6),fmt(w6*100+t6*11),fmt((w6*10+t6)*100)]),fmt(w6*100+t6*10),
          '對了！'+fmt(w6*100+t6*10,true)+' = '+fmt(w6*100+t6*10)+'。')]),
      q(fmt(o7)+' 裡面十分位的 0 可以省略嗎？',boardPlaceStage(o7,'先看數字在哪一個位值。','位值'),[
        step('選出正確說法。',strOptions('不可以，省略會變成 '+fmt(o7*10)+'，大小不一樣',
          ['可以，'+fmt(o7)+' 和 '+fmt(o7*10)+' 一樣大','可以，變成 '+o7,'不可以，因為所有 0 都不能省略'],true),
          '不可以，省略會變成 '+fmt(o7*10)+'，大小不一樣','對了！十分位的 0 是佔位，不能省略；只有小數末尾的 0 可以省略。')]),
      q(fmt(w8*100,true)+' 可以寫成哪一個？',boardPlaceStage(w8*100,'想一想小數末尾的 0。','位值'),[
        step('選出正確答案。',strOptions(String(w8),[fmt(w8*10),String(w8*10),fmt(w8)]),String(w8),
          '對了！'+fmt(w8*100,true)+' 就是 '+w8+'。')]),
      q('哪一個數的 '+d9+' 在百分位？',stage('<div class="equation-card">'+list9.join('　')+'</div>','先看數字在哪一個位值。','位值'),[
        step('選出正確答案。',options(correct9,wrong9),correct9,
          '對了！'+correct9+' 的 '+d9+' 在百分位，表示 '+fmt(d9)+'。')]),
      q('哪一個數的 '+d10+' 表示 '+fmt(d10*10)+'？',stage('<div class="equation-card">'+list10.join('　')+'</div>','先看數字在哪一個位值。','位值'),[
        step('選出正確答案。',options(correct10,wrong10),correct10,
          '對了！'+correct10+' 的 '+d10+' 在十分位，表示 '+fmt(d10*10)+'。')]),
      q('用 '+showDig11.join('、')+' 組成最大的一位小數。',
        stage('<div class="equation-card">'+showDig11.join('　')+'</div>','想一想哪個位值最大。','組成小數'),[
        step('選出最大的小數。',strOptions(ans11,[
          dig11[0]+''+dig11[2]+dig11[1]+'.'+dig11[3],
          dig11[0]+''+dig11[1]+dig11[3]+'.'+dig11[2],
          dig11[3]+''+dig11[2]+dig11[1]+'.'+dig11[0]]),ans11,
          '對了！先把大數字放在高位，最後一位放十分位。')]),
      q('用 '+dig12[0]+'、0、'+dig12[1]+' 組成最小的二位小數。',
        stage('<div class="equation-card">'+dig12[0]+'　0　'+dig12[1]+'</div>','想一想哪個位值最大。','組成小數'),[
        step('選出最小的小數。',strOptions(ans12,['0.'+dig12[1]+dig12[0],dig12[0]+'.0'+dig12[1],dig12[1]+'.'+dig12[0]+'0']),ans12,
          '對了！先把 0 放在個位，再把 '+dig12[0]+' 放在十分位、'+dig12[1]+' 放在百分位。')])
    ];
  }
  function generateLevel5(){
    function lineQ(prompt,start,end,mark,answer,wrongs,feedback,labels){
      return q(prompt,stage(numberLine(start,end,mark,false,labels||[start,end]),
        '數線只標出幾個刻度；先判斷每一格代表多少，再自己數格。','數線'),[
        step('選出記號表示的小數。',options(answer,wrongs),answer,feedback,'先判斷每一格是 0.1 還是 0.01，再從起點數格。')]);
    }
    var seenTenths={};
    function tenthsQ(start){
      /* 數線標出起點、中間、終點，答案不能落在已標出的刻度上，所以 t 不取 5（中間標籤）。 */
      var t=fresh(seenTenths,function(){return pick([2,3,4,6,7,8]);},function(v){return start+'-'+v;}),mark=start+t*10;
      return lineQ('數線上的記號是多少？',start,start+100,mark,fmt(mark),
        takeWrongs(fmt(mark),[fmt(mark-10),fmt(mark+10),fmt(start+t)]),
        '對了！每一格是 0.1，從 '+fmt(start)+' 數 '+t+' 格是 '+fmt(mark)+'。',[start,start+50,start+100]);
    }
    function zoomQ(seen){
      var p=fresh(seen,function(){return [ri(1,8),ri(2,8)];},function(v){return v.join('-');});
      var start=p[0]*10,mark=start+p[1];
      return lineQ('把 '+fmt(start)+' 到 '+fmt(start+10)+' 放大，記號是多少？',start,start+10,mark,fmt(mark),
        takeWrongs(fmt(mark),[fmt(mark-1),fmt(mark+1),fmt(p[1]*10+p[0]),fmt(mark+2),fmt(mark-2)]),
        '對了！每一小格是 0.01，從 '+fmt(start)+' 數 '+p[1]+' 格是 '+fmt(mark)+'。');
    }
    function positionQ(start){
      var target=ri(2,8);
      var offsets=sample(range(1,9).filter(function(x){return x!==target;}),3).concat([target])
        .sort(function(a,b){return a-b;});
      var letter='ABCD'[offsets.indexOf(target)];
      var markers=offsets.map(function(v,i){return {value:start+v,label:'ABCD'[i]};});
      return q(fmt(start+target)+' 應該落在哪一個位置？',
        stage(numberLine(start,start+10,null,false,[start,start+10],markers),
        '數線只標出幾個刻度；先判斷每一格代表多少，再數到正確位置。','找位置'),[
        step('選出正確的位置。',options(letter,['A','B','C','D'].filter(function(x){return x!==letter;})),letter,
          '對了！從 '+fmt(start)+' 數 '+target+' 小格，位置 '+letter+' 是 '+fmt(start+target)+'。','從起點開始，一格一格數。')]);
    }
    function closerQ(start){
      var o=pick([1,2,3,4,6,7,8,9]),mark=start+o;
      var near=o<5?start:start+10,far=o<5?start+10:start;
      return q(fmt(mark)+' 比較接近哪一個一位小數？',stage(numberLine(start,start+10,mark,false,[start,start+10]),
        '看記號離左端和右端哪一邊比較近。','數線'),[
        step('選出比較接近的小數。',strOptions(fmt(near),[fmt(far),fmt(start-10),fmt(start+20)]),fmt(near),
          '對了！'+fmt(mark)+' 離 '+fmt(near)+' '+(o<5?o:10-o)+' 小格，離 '+fmt(far)+' '+(o<5?10-o:o)+' 小格。','數記號到兩端的格數。')]);
    }
    var seenZoom={},w3=ri(1,2),o6=ri(2,8),w7=ri(1,2),o7=ri(2,9),mark7=w7*100+o7;
    var w10=ri(1,2),t10=ri(0,8),o10=ri(1,9),base10=w10*100+t10*10,mark10=base10+o10;
    function rangeText(base){return fmt(base)+' 和 '+fmt(base+10)+' 之間';}
    return [
      tenthsQ(0),
      tenthsQ(0),
      tenthsQ(w3*100),
      zoomQ(seenZoom),
      zoomQ(seenZoom),
      lineQ('把 0 到 0.1 放大，記號是多少？',0,10,o6,fmt(o6),
        takeWrongs(fmt(o6),[fmt(o6-1),fmt(o6+1),fmt(o6*10)]),
        '對了！每一小格是 0.01，從 0 數 '+o6+' 格是 '+fmt(o6)+'。'),
      lineQ('把 '+fmt(w7*100)+' 到 '+fmt(w7*100+10)+' 放大，記號是多少？',w7*100,w7*100+10,mark7,fmt(mark7,true),
        takeWrongs(fmt(mark7,true),[fmt(mark7-1,true),fmt(mark7+1,true),fmt(w7*100+o7*10,true)]),
        '對了！每一小格是 0.01，從 '+fmt(w7*100)+' 數 '+o7+' 格是 '+fmt(mark7,true)+'。'),
      positionQ(ri(1,8)*10),
      positionQ(ri(1,2)*100+ri(0,8)*10),
      q(fmt(mark10)+' 在哪兩個一位小數之間？',stage(numberLine(w10*100,w10*100+100,mark10,false,[w10*100,w10*100+50,w10*100+100]),
        '先看 '+fmt(mark10)+' 的十分位，再判斷它落在哪兩個一位小數之間。','數線'),[
        step('選出正確範圍。',strOptions(rangeText(base10),[rangeText(base10-10),rangeText(base10+10),rangeText(base10+20)],true),
          rangeText(base10),'對了！'+fmt(mark10)+' 的十分位是 '+t10+'，所以在 '+rangeText(base10)+'。','先看十分位。')]),
      closerQ(ri(1,8)*10),
      closerQ(ri(1,2)*100+ri(0,8)*10)
    ];
  }
  function generateLevel6(){
    function reason(a,b){
      var wa=Math.floor(a/100),wb=Math.floor(b/100);
      var ta=Math.floor(a%100/10),tb=Math.floor(b%100/10);
      if(wa!==wb)return '個位 '+wa+' 比 '+wb+' '+(wa>wb?'大':'小')+'。';
      if(ta!==tb)return '個位相同，十分位 '+ta+' 比 '+tb+' '+(ta>tb?'大':'小')+'。';
      return '個位和十分位相同，百分位 '+(a%10)+' 比 '+(b%10)+' '+(a%10>b%10?'大':'小')+'。';
    }
    function compare(a,b,extra){
      var sign=a>b?'>':'<';
      var visual=Math.max(a,b)>=300
        ? alignedDigits(a,b)
        : '<div class="decimal-compare"><div>'+board(a,true)+'<strong>'+fmt(a)+'</strong></div><div class="compare-sign">?</div><div>'+board(b,true)+'<strong>'+fmt(b)+'</strong></div></div>'+alignedDigits(a,b);
      return q('比較 '+fmt(a)+' 和 '+fmt(b)+'。',
        stage(visual,'先比個位，再比十分位，最後比百分位。','比較小數'),[
        step('選出正確的比較符號。',options(sign,[sign==='>'?'<':'>','=']),sign,
          '對了！'+fmt(a)+' '+sign+' '+fmt(b)+'。'+(extra||reason(a,b)),'不要只看小數位數，要一位一位比。')
      ]);
    }
    function maybeSwap(pair){return ri(0,1)?pair:[pair[1],pair[0]];}
    var seen={},pairs=[];
    function addPair(make){
      var p=fresh(seen,make,function(v){return v.join('-');});
      pairs.push(p);return p;
    }
    var p1=addPair(function(){var ts=sample(range(1,9),2);return [ts[0]*10+ri(0,9),ts[1]*10+ri(0,9)];});
    var d2=ri(2,9),p2=addPair(function(){return maybeSwap([d2*10,d2]);});
    var p3=addPair(function(){var w=ri(1,2),ts=sample(range(0,9),2);return [w*100+ts[0]*10+ri(0,9),w*100+ts[1]*10+ri(0,9)];});
    var p4=addPair(function(){var w=ri(1,2),t=ri(1,9),os=sample(range(0,9),2);return [w*100+t*10+os[0],w*100+t*10+os[1]];});
    var p5=addPair(function(){var ws=sample(range(3,9),2),t=ri(1,9);return [ws[0]*100+t*10,ws[1]*100+t*10];});
    var p6=addPair(function(){var w=ri(3,8),ts=sample(range(1,9),2);return [w*100+ts[0]*10,w*100+ts[1]*10];});
    var p7=addPair(function(){var w=ri(1,3);return maybeSwap([w*100+ri(1,9),w*100+ri(1,9)*10+ri(0,9)]);});
    var p8=addPair(function(){var t=ri(1,8);return maybeSwap([t*10+ri(5,9),(t+1)*10+ri(0,4)]);});
    var qs=[compare(p1[0],p1[1]),
      compare(p2[0],p2[1],fmt(d2*10)+' 是 '+d2+' 根 10 數棒，'+fmt(d2)+' 是 '+d2+' 根 1 數棒。'),
      compare(p3[0],p3[1]),compare(p4[0],p4[1]),compare(p5[0],p5[1]),
      compare(p6[0],p6[1]),compare(p7[0],p7[1]),compare(p8[0],p8[1])];
    var w9=ri(1,3),ts9=sample(range(1,9),2).sort(function(a,b){return a-b;});
    var vals9=[w9*100+ts9[0]*10,w9*100+ts9[1]*10,(w9+1)*100+ri(1,9)*10];
    var sorted9=vals9.slice().sort(function(a,b){return a-b;}).map(function(v){return fmt(v);});
    var show9=CR.shuffle(vals9.slice()).map(function(v){return fmt(v);});
    qs.push(q('把 '+show9.join('、')+' 由小到大排列。',stage('<div class="equation-card">'+show9.join('　')+'</div>','先比個位，再比十分位。','排序'),[
      step('選出正確順序。',strOptions(sorted9.join(' < '),permWrongs(sorted9,' < '),true),
        sorted9.join(' < '),'對了！先看個位，個位相同再比十分位。')]));
    var t10=ri(1,8),vals10=sample(range(0,9),3).map(function(o){return t10*10+o;});
    var sorted10=vals10.slice().sort(function(a,b){return a-b;}).map(function(v){return fmt(v,true);});
    var show10=CR.shuffle(vals10.slice()).map(function(v){return fmt(v,true);});
    qs.push(q('把 '+show10.join('、')+' 由小到大排列。',stage('<div class="equation-card">'+show10.join('　')+'</div>','十分位相同，再比百分位。','排序'),[
      step('選出正確順序。',strOptions(sorted10.join(' < '),permWrongs(sorted10,' < '),true),
        sorted10.join(' < '),'對了！百分位由小到大排列。')]));
    var w11=ri(1,4),vals11=sample(range(1,9),3).map(function(t){return w11*100+t*10+ri(0,9);});
    var sorted11=vals11.slice().sort(function(a,b){return b-a;}).map(function(v){return fmt(v,true);});
    var show11=CR.shuffle(vals11.slice()).map(function(v){return fmt(v,true);});
    qs.push(q('把 '+show11.join('、')+' 由大到小排列。',stage('<div class="equation-card">'+show11.join('　')+'</div>','個位相同，先比十分位。','排序'),[
      step('選出正確順序。',strOptions(sorted11.join(' > '),permWrongs(sorted11,' > '),true),
        sorted11.join(' > '),'對了！先比十分位，十分位相同再比百分位。')]));
    var big12=100+ri(1,9),small12=sample(range(11,99),3),vals12=CR.shuffle([big12].concat(small12));
    qs.push(q('哪一個小數最大？',stage('<div class="equation-card">'+vals12.map(function(v){return fmt(v);}).join('　')+'</div>','先看個位。','比較小數'),[
      step('選出最大的小數。',options(fmt(big12),small12.map(function(v){return fmt(v);})),fmt(big12),
        '對了！只有 '+fmt(big12)+' 的個位是 1。')]));
    return qs;
  }

  function pairStage(a,b,op,caption,label){
    /* A28：兩個數各自分框、框上標數字，中間放運算符號，不可混排成一堆。 */
    function side(h){
      var boards=Math.floor(h/100)+(h%100?1:0);
      return '<div class="decimal-operand" style="flex:'+Math.max(1,Math.ceil(boards/2))+' 1 0"><div class="decimal-operand-num">'+fmt(h)+'</div>'+board(h,true)+'</div>';
    }
    return stage('<div class="decimal-pair">'+side(a)+'<div class="decimal-op" aria-label="'+(op==='+'?'加':'減')+'">'+op+'</div>'+side(b)+'</div>',caption,label||'小數加減');
  }
  function calcQ(a,b,op,feedback){
    var answer=op==='+'?a+b:a-b;
    return q(fmt(a)+' '+op+' '+fmt(b)+' = ?',pairStage(a,b,op,fmt(a)+' '+op+' '+fmt(b)+'，先看數棒再計算。'),[
      step('選出正確答案。',hOptions(answer,[answer-10,answer+10,answer-1]),fmt(answer),feedback,
        '相同位值才能相加減；滿 10 要換位，不夠減要先拆開。')]);
  }
  function generateLevel7(){
    var t1=ri(1,8),t2=ri(1,9-t1);
    var w2=ri(1,3),a2t=ri(1,8),b2t=ri(1,9-a2t);
    var a3=ri(1,8)*10+ri(1,8),b3=ri(1,9-Math.floor(a3/10))*10+ri(1,9-(a3%10));
    var w4=ri(1,3),a4t=ri(1,8),a4o=ri(1,8);
    var a4=w4*100+a4t*10+a4o,b4=ri(1,9-a4t)*10+ri(1,9-a4o);
    var a5o=ri(5,9),b5o=ri(10-a5o,9),a5t=ri(1,7),b5t=ri(1,8-a5t);
    var a5=a5t*10+a5o,b5=b5t*10+b5o;
    var w6=ri(1,3),a6o=ri(5,9),b6o=ri(10-a6o,9),a6t=ri(1,7),b6t=ri(1,8-a6t);
    var a6=w6*100+a6t*10+a6o,b6=b6t*10+b6o;
    var a7t=ri(6,9),b7t=ri(11-a7t,9),a7o=ri(5,9),b7o=ri(10-a7o,9);
    var a7=a7t*10+a7o,b7=b7t*10+b7o;
    var a8t=ri(5,9),b8t=ri(1,a8t-1);
    var w9=ri(1,3),a9t=ri(3,9),a9o=ri(3,9),a9=w9*100+a9t*10+a9o;
    var b9=ri(1,a9t)*10+ri(1,a9o);
    var w10=ri(1,2),a10t=ri(0,7),b10t=ri(a10t+1,9),a10=w10*100+a10t*10,b10=b10t*10;
    var w11=ri(2,3),a11o=ri(5,9),a11=w11*100+a11o,b11=ri(2,8)*10+ri(1,a11o-1);
    var h12=ri(6,9)*10+ri(1,9),diff12=100-h12;
    return [
      calcQ(t1*10,t2*10,'+','對了！'+t1+' 根 10 數棒加 '+t2+' 根，是 '+(t1+t2)+' 根，也就是 '+fmt((t1+t2)*10)+'。'),
      calcQ(w2*100+a2t*10,b2t*10,'+','對了！百格板不變，'+a2t+' 根 10 數棒加 '+b2t+' 根，合起來是 '+fmt(w2*100+(a2t+b2t)*10)+'。'),
      calcQ(a3,b3,'+','對了！10 數棒和 1 數棒分開合併，是 '+fmt(a3+b3)+'。'),
      calcQ(a4,b4,'+','對了！小數點對齊，依位值相加，是 '+fmt(a4+b4)+'。'),
      calcQ(a5,b5,'+','對了！'+a5o+' 根 1 數棒加 '+b5o+' 根，滿 10 根換 1 根 10 數棒，合起來是 '+fmt(a5+b5)+'。'),
      calcQ(a6,b6,'+','對了！百分位滿 10 先換位，合起來是 '+fmt(a6+b6)+'。'),
      calcQ(a7,b7,'+','對了！10 根 10 數棒換 1 塊百格板，合起來是 '+fmt(a7+b7)+'。'),
      calcQ(a8t*10,b8t*10,'-','對了！'+a8t+' 根 10 數棒拿走 '+b8t+' 根，剩下 '+fmt((a8t-b8t)*10)+'。'),
      calcQ(a9,b9,'-','對了！10 數棒、1 數棒分開拿走，剩下 '+fmt(a9-b9)+'。'),
      calcQ(a10,b10,'-','對了！把 1 塊百格板拆成 10 根 10 數棒再減，剩下 '+fmt(a10-b10)+'。'),
      calcQ(a11,b11,'-','對了！先把 1 塊百格板拆成 10 根 10 數棒再減，剩下 '+fmt(a11-b11)+'。'),
      q('已經有 '+fmt(h12)+'，還差多少到 1？',boardStage(h12,'想一想：'+fmt(h12)+' 再加多少會變成一整塊百格板？','還差多少'),[
        step('選出還差的小數。',hOptions(diff12,[diff12-10,diff12+10,diff12-1]),fmt(diff12),
          '對了！'+fmt(h12)+' + '+fmt(diff12)+' = 1。','百分位要補到滿 10。')])
    ];
  }

  function unitStage(visual,caption){
    return '<div class="decimal-stage"><div class="whole-label">生活中的小數</div>'+visual+'<div class="fraction-caption">'+caption+'</div></div>';
  }
  function scaleVisual(label,hide){
    return '<div class="unit-visual scale-visual" aria-label="秤"><div class="scale-item" aria-hidden="true"><span></span></div><div class="scale-pan"></div><div class="scale-body"><div class="scale-display">'+(hide?'？':label)+'</div><div class="scale-label">秤（蘋果）</div></div></div>';
  }
  function cupVisual(label,percent,hide){
    var ticks='';
    for(var i=1;i<100;i++){
      if(i%25===0)continue;
      ticks+='<span class="cup-tick'+(i%5===0?' mid':'')+'" style="bottom:'+i+'%"></span>';
    }
    return '<div class="unit-visual cup-visual" aria-label="量杯"><div class="cup"><div class="cup-water" style="height:'+percent+'%"></div>'+ticks+'<span class="cup-mark" style="bottom:25%"></span><span class="cup-mark-label" style="bottom:25%">0.25</span><span class="cup-mark" style="bottom:50%"></span><span class="cup-mark-label" style="bottom:50%">0.5</span><span class="cup-mark" style="bottom:75%"></span><span class="cup-mark-label" style="bottom:75%">0.75</span></div>'+(hide?'':'<div class="unit-caption">'+label+'</div>')+'</div>';
  }
  function roadVisual(label,hide){
    return '<div class="unit-visual road-visual" aria-label="路標"><div class="road-sign">學校 '+(hide?'？ 公里':label)+' →</div><div class="road"></div></div>';
  }
  function heightVisual(values){
    /* A26：柱高照數值比例（1.28 公尺畫 128px），不可固定由左到右愈來愈高。 */
    var vals=values||[128,135,142];
    return '<div class="unit-visual height-visual" aria-label="身高尺"><div class="height-ruler">'+
      vals.map(function(v){return '<span style="height:'+v+'px" aria-label="身高柱"></span>';}).join('')+'</div></div>';
  }
  function ruler(end,mark,unit){
    unit=unit||'公分';
    var html='<div class="decimal-ruler"><div class="ruler-object" style="width:'+(mark/end*100)+'%"></div><div class="ruler-axis">';
    for(var i=0;i<=end*10;i++){
      var major=i%10===0;
      html+='<span class="ruler-tick'+(major?' major':'')+'" style="left:'+(i/(end*10)*100)+'%"></span>';
      if(major)html+='<span class="ruler-label" style="left:'+(i/(end*10)*100)+'%\">'+(i/10)+'</span>';
    }
    return html+'</div><div class="fraction-caption">直尺只標整數'+unit+'；每 1 '+unit+'分成 10 小格，自己數小格。</div></div>';
  }
  function unitQ(prompt,visual,answer,wrongs,feedback,wide){
    var wrong='先換成相同單位，再比較。';
    if(prompt.indexOf('毫米')>=0)wrong='1 公分 = 10 毫米，先想小數點要往哪邊移。';
    else if(prompt.indexOf('公尺')>=0&&prompt.indexOf('公分')>=0)wrong='1 公尺 = 100 公分。';
    else if(prompt.indexOf('公斤')>=0||prompt.indexOf('公克')>=0)wrong='1 公斤 = 1000 公克，先換成同單位。';
    else if(prompt.indexOf('公升')>=0||prompt.indexOf('毫升')>=0)wrong='1 公升 = 1000 毫升，先換成同單位。';
    else if(prompt.indexOf('公里')>=0)wrong='1 公里 = 1000 公尺。';
    else if(prompt.indexOf('身高')>=0)wrong='先比十分位，十分位相同再比百分位。';
    else if(prompt.indexOf('長多少')>=0)wrong='從整數公分往右數小格，每小格 0.1 公分。';
    return q(prompt,unitStage(visual,'先換成相同單位，再比較或計算。'),[
      step('選出正確答案。',options(answer,wrongs,wide),answer,feedback,wrong)]);
  }
  function hundredths(){return ri(1,9)*10+ri(1,9);}
  function generateLevel8(){
    var obj1=pick(['橡皮擦','迴紋針','鉛筆']),w1=ri(2,4),t1=ri(1,9),len1=w1*10+t1;
    var obj2=pick(['鉛筆','膠水棒','彩色筆']),w2=ri(5,9),t2=ri(1,9),len2=w2*10+t2;
    var t3=ri(2,9);
    var h4=ri(1,2)*100+hundredths();
    var m5=ri(2,4),c5=hundredths(),total5=m5*100+c5;
    var h6=hundredths(),h7=hundredths(),h8=hundredths(),h9=hundredths();
    while(h7===h6)h7=hundredths();
    while(h8===h6||h8===h7)h8=hundredths();
    while(h9===h6||h9===h7||h9===h8)h9=hundredths();
    var h10=ri(1,3)*100+hundredths();
    var heights=sample(range(115,155),3),showH=CR.shuffle(heights.slice());
    var sortedH=heights.slice().sort(function(a,b){return a-b;}).map(function(v){return fmt(v);});
    var hs=sample(range(15,95).filter(function(v){return v%10!==0;}),3);
    var items=[
      {h:hs[0],label:fmt(hs[0])+' 公斤'},
      {h:hs[1],label:(hs[1]*10)+' 公克'},
      {h:hs[2],label:fmt(hs[2])+' 公斤'}
    ];
    var showItems=CR.shuffle(items.slice());
    var sortedItems=items.slice().sort(function(a,b){return a.h-b.h;}).map(function(x){return x.label;});
    return [
      unitQ(obj1+'長多少公分？',ruler(w1+2,len1/10),fmt(len1*10)+' 公分',
        takeWrongs(fmt(len1*10)+' 公分',[fmt((len1-1)*10)+' 公分',fmt((len1+1)*10)+' 公分',fmt(len1)+' 公分']),
        '對了！從 '+w1+' 公分再數 '+t1+' 小格，是 '+fmt(len1*10)+' 公分。'),
      unitQ(obj2+'長多少公分？',ruler(10,len2/10),fmt(len2*10)+' 公分',
        takeWrongs(fmt(len2*10)+' 公分',[fmt((len2-1)*10)+' 公分',fmt((len2+1)*10)+' 公分',fmt(len2)+' 公分']),
        '對了！從 '+w2+' 公分再數 '+t2+' 小格，是 '+fmt(len2*10)+' 公分。'),
      unitQ(fmt(t3*10)+' 公分是多少毫米？',ruler(1,t3/10),t3+' 毫米',
        [fmt(t3*10)+' 毫米',(t3*10)+' 毫米',(t3*100)+' 毫米'],
        '對了！1 公分 = 10 毫米，'+fmt(t3*10)+' 公分 = '+t3+' 毫米。'),
      unitQ(fmt(h4)+' 公尺是多少公分？',ruler(Math.floor(h4/100)+1,h4/100,'公尺'),h4+' 公分',
        takeWrongs(h4+' 公分',[fmt(h4*10)+' 公分',(h4*10)+' 公分',fmt(h4)+' 公分']),
        '對了！1 公尺 = 100 公分，'+fmt(h4)+' 公尺 = '+h4+' 公分。'),
      unitQ('哪一個比較長？',ruler(m5+1,total5/100,'公尺'),m5+' 公尺 '+c5+' 公分',
        takeWrongs(m5+' 公尺 '+c5+' 公分',[fmt(total5*10)+' 公分',(total5-10)+' 公分',(m5*100)+' 公分']),
        '對了！'+m5+' 公尺 '+c5+' 公分 = '+total5+' 公分，比 '+fmt(total5*10)+' 公分長。',true),
      unitQ(fmt(h6)+' 公斤是多少公克？',scaleVisual(fmt(h6)+' 公斤',true),(h6*10)+' 公克',
        takeWrongs((h6*10)+' 公克',[h6+' 公克',(h6*100)+' 公克',fmt(h6*10)+' 公克']),
        '對了！1 公斤 = 1000 公克，'+fmt(h6)+' 公斤 = '+(h6*10)+' 公克。'),
      unitQ((h7*10)+' 公克是多少公斤？',scaleVisual((h7*10)+' 公克',true),fmt(h7)+' 公斤',
        takeWrongs(fmt(h7)+' 公斤',[fmt(h7*10)+' 公斤',fmt(swapTO(h7))+' 公斤',h7+' 公斤',fmt(h7+10)+' 公斤']),
        '對了！'+(h7*10)+' 公克換成公斤是 '+fmt(h7)+' 公斤。'),
      unitQ(fmt(h8)+' 公升是多少毫升？',cupVisual(fmt(h8)+' 公升',h8,true),(h8*10)+' 毫升',
        takeWrongs((h8*10)+' 毫升',[h8+' 毫升',(h8*100)+' 毫升',fmt(h8*10)+' 毫升']),
        '對了！1 公升 = 1000 毫升，'+fmt(h8)+' 公升 = '+(h8*10)+' 毫升。'),
      unitQ((h9*10)+' 毫升是多少公升？',cupVisual((h9*10)+' 毫升',h9,true),fmt(h9)+' 公升',
        takeWrongs(fmt(h9)+' 公升',[fmt(h9*10)+' 公升',fmt(swapTO(h9))+' 公升',h9+' 公升',fmt(h9+10)+' 公升']),
        '對了！'+(h9*10)+' 毫升換成公升是 '+fmt(h9)+' 公升。'),
      unitQ(fmt(h10)+' 公里是多少公尺？',roadVisual(fmt(h10)+' 公里',true),(h10*10)+' 公尺',
        takeWrongs((h10*10)+' 公尺',[h10+' 公尺',(h10*100)+' 公尺',fmt(h10*10)+' 公尺']),
        '對了！1 公里 = 1000 公尺，'+fmt(h10)+' 公里 = '+(h10*10)+' 公尺。'),
      unitQ('三位小朋友身高 '+showH.map(function(v){return fmt(v)+' 公尺';}).join('、')+'，由矮到高是哪一個順序？',
        heightVisual(showH),sortedH.join('、'),permWrongs(sortedH,'、'),
        '對了！先比十分位，再比百分位：'+sortedH.join(' < ')+'。',true),
      unitQ(showItems.map(function(x){return x.label;}).join('、')+'，由輕到重是哪一個順序？',
        scaleVisual('',true),
        sortedItems.join('、'),permWrongs(sortedItems,'、'),
        '對了！先換成相同單位再比：'+sortedItems.join('、')+'。',true)
    ];
  }
  var generators={1:generateLevel1,2:generateLevel2,3:generateLevel3,4:generateLevel4,5:generateLevel5,6:generateLevel6,7:generateLevel7,8:generateLevel8};
  function init(level){
    var subEn={5:'First find the tenths, then zoom in to find the hundredths.',
      6:'Compare the ones first, then the tenths, then the hundredths.',
      7:'Regroup when you reach 10; break apart when you cannot subtract.'}[level];
    var subEl=document.querySelector('.sub .en');
    if(subEn&&subEl)subEl.textContent=subEn;
    var learn=document.getElementById('learn'),play=document.getElementById('play');
    var demos=demosFor(level),demoIndex=0,Q=[],qi=0,busy=false;
    function renderLearn(){
      var demo=demos[demoIndex],html='<h2>先看看，點一點</h2><div class="demo-btns">';
      demos.forEach(function(item,index){html+='<button type="button" data-demo="'+index+'" aria-pressed="'+(index===demoIndex)+'">'+item.label+'</button>';});
      html+='</div>'+demo.visual+'<div class="info">'+demo.text+'</div>';
      html+='<div class="fraction-line"><button type="button" class="btn main" id="go">我看懂了，開始練習</button></div>';
      learn.innerHTML=formatFractions(html);
    }
    function newRound(){Q=generators[level]();qi=0;busy=false;CR.reset(newRound);renderQ();}
    function renderQ(){
      if(qi>=Q.length)return renderEnd();
      var item=Q[qi],current=item.steps[0],html=CR.dots(Q.length,qi);
      html+='<h2>'+item.prompt+'</h2>'+item.visual;
      var symbolRow=current.options.every(function(opt){var t=String(opt.label).replace(/<[^>]*>/g,'').trim();return /^[<>=]+$/.test(t)||/^[A-D]$/.test(t);});
      html+='<p class="choice-hint">點一個答案</p>';
      html+='<div class="fraction-options'+(symbolRow?' symbols symbols-'+current.options.length:'')+'">'+current.options.map(function(opt){
        return '<button type="button" class="fraction-card'+(opt.wide&&!symbolRow?' wide':'')+(opt.pic?' pic':'')+'" data-choice="'+opt.value+'">'+opt.label+'</button>';
      }).join('')+'</div><p class="msg" id="msg" aria-live="polite"></p>';
      play.innerHTML=formatFractions(html);
    }
    function renderEnd(){
      var stars=CR.stars(),starText='';
      for(var i=0;i<3;i++)starText+=i<stars?'★':'☆';
      play.innerHTML='<div class="res"><h2>完成小數關卡 D'+level+'！</h2><div class="stars" aria-label="'+stars+' 顆星">'+starText+'</div><p>你完成了這一關，真棒！</p><div class="fraction-line" style="justify-content:center"><button type="button" class="btn main" id="again">再玩一次</button><a class="btn" href="index.html" style="text-decoration:none;display:inline-flex;align-items:center">回首頁</a></div></div>';
    }
    function choose(value,element){
      if(busy)return;
      var item=Q[qi],current=item.steps[0];
      if(String(value)===current.answer){
        busy=true;element.classList.add('selected');
        say(formatFractions(current.feedback),'ok');
        var msg=document.getElementById('msg');
        if(msg){
          var btn=document.createElement('button');
          btn.type='button';btn.id='nextBtn';btn.className='btn main next-btn';
          btn.textContent=qi+1<Q.length?'下一題':'看結果';
          msg.appendChild(document.createElement('br'));msg.appendChild(btn);btn.focus();
        }
      }else{
        item.miss=1;element.classList.add('wrong');element.disabled=true;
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
      if(event.target.id==='nextBtn'){busy=false;qi++;renderQ();return;}
      var choice=event.target.closest('[data-choice]');
      if(choice)choose(choice.dataset.choice,choice);
    });
    renderLearn();
  }
  return{init:init,generateQuestions:function(level){return generators[level]();},demosFor:demosFor,_test:{board:board,formatFractions:formatFractions,fmt:fmt}};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=DecimalActivity;
