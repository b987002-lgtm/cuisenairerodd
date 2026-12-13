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
  function formatFractions(html){
    return String(html).split(/(<[^>]+>)/g).map(function(part){
      if(part.charAt(0)==='<')return part;
      return part.replace(/(\d+)\/(\d+)/g,function(_,n,d){return frac(n,d);});
    }).join('');
  }
  function board(h,small){
    var wholes=Math.floor(h/100),rem=h%100,html='<div class="decimal-boards'+(small?' small':'')+'">';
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
  function stage(visual,caption,label){return '<div class="decimal-stage"><div class="whole-label">'+(label||'小數')+'</div>'+legend()+visual+'<div class="fraction-caption">'+caption+'</div></div>';}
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
    return CR.shuffle([correct].concat(wrongs).map(function(n){return {value:String(n),label:tenRod(n,true),wide:true};}));
  }
  function options(correct,wrongs,wide){
    var vals=[correct].concat(wrongs).filter(function(v,i,a){return a.indexOf(v)===i;});
    return CR.shuffle(vals.map(function(v){return {value:String(v),label:String(v),wide:!!wide};}));
  }
  function pictureOptions(correct,wrongs){
    return CR.shuffle([correct].concat(wrongs).map(function(h){return {value:String(h),label:board(h,true),wide:true};}));
  }
  function q(prompt,visual,steps){return {prompt:prompt,visual:visual,steps:steps,miss:0};}
  function step(prompt,opts,answer,feedback,wrong){return {prompt:prompt,options:opts,answer:String(answer),feedback:feedback,wrong:wrong||'再看一次圖形和每一小份代表多少。'};}
  function decimalStep(h,wrongs,feedback,force2){
    return step('選出完整小數。',options(fmt(h,force2),wrongs.map(function(x){return typeof x==='number'?fmt(x,force2):x;})),
      fmt(h,force2),feedback||('對了！圖中合起來是 '+fmt(h,force2)+'。'));
  }
  function demosFor(level){
    var data={
      1:[['1 根 10 數棒',10,'一塊百格板是 1。1 根 10 數棒蓋住一直行，是 0.1。'],['3 根 10 數棒',30,'3 根 10 數棒是 3 個 0.1，合起來是 0.3。'],['10 根 10 數棒',100,'10 根 10 數棒正好蓋滿百格板，所以是 1。']],
      2:[['換成百格板',1,'這一關開始把一塊百格板看成 1。百格板平均分成 100 小格，1 小格是 0.01。'],['5 根 1 數棒',5,'5 根 1 數棒是 0.05，十分位要用 0 佔位。'],['23 根 1 數棒',23,'23 根 1 數棒可以看成 2 根 10 數棒和 3 根 1 數棒，是 0.23。']],
      3:[['1.2',120,'1 塊百格板和 2 根 10 數棒，合起來是 1.2。'],['1.47',147,'1 塊百格板、4 根 10 數棒、7 根 1 數棒，合起來是 1.47。'],['2.09',209,'2 塊百格板和 9 根 1 數棒；沒有 10 數棒，十分位寫 0，所以是 2.09。']],
      4:[['1.47 的位值',147,'1 在個位是 1，4 在十分位是 0.4，7 在百分位是 0.07。'],['2.09 的 0',209,'2.09 的 0 在十分位，表示沒有 10 數棒，不能省略。'],['0.3 = 0.30',30,'3 根 10 數棒也可以看成 30 根 1 數棒，所以 0.3 = 0.30。']],
      6:[['0.34 和 0.28',34,'先比十分位：3 比 2 大，所以 0.34 比 0.28 大。'],['0.6 和 0.06',60,'0.6 是 6 根 10 數棒，0.06 是 6 根 1 數棒，所以 0.6 比較大。'],['2.18 和 2.5',250,'個位都是 2，再比十分位：5 比 1 大，所以 2.5 比較大。']],
      7:[['合併數棒',63,'0.28 + 0.35：8 根 1 數棒加 5 根，滿 10 根換 1 根 10 數棒，合起來是 0.63。'],['滿 10 換位',143,'0.86 + 0.57：10 根 10 數棒換 1 塊百格板，合起來是 1.43。'],['不夠減先拆開',174,'2.09 - 0.35：把 1 根 10 數棒拆成 10 根 1 數棒再減，剩下 1.74。']],
      8:[['先換同單位',135,'1.35 公尺 = 135 公分。1 公尺 = 100 公分，先換成相同單位再比較。'],['重量換算',36,'0.36 公斤 = 360 公克。1 公斤 = 1000 公克。'],['容量換算',34,'0.34 公升 = 340 毫升。1 公升 = 1000 毫升。']]
    };
    if(level===1)return [
      {label:'10 數棒是 1',visual:tenRodStage(10,'先把一根 10 數棒看成 1，平均分成 10 小段。','先看看'),text:'10 數棒平均分成 10 小段，每一小段是 0.1。'},
      {label:'1 小段是 0.1',visual:tenRodStage(1,'塗色 1 小段，就是 1 個 0.1。','先看看'),text:'1 小段是 0.1，也可以看成 1 根 1 數棒的長度。'},
      {label:'3 小段是 0.3',visual:tenRodStage(3,'塗色 3 小段，就是 3 個 0.1，合起來是 0.3。','先看看'),text:'0.3 是 3 個 0.1。'}
    ];
    if(level===5)return [
      {label:'0.3 在數線上',visual:stage(numberLine(0,100,30,true),'0 到 1 平均分成 10 大格，0.3 在第 3 大格。','數線'),text:'0.3 是 3 個 0.1。'},
      {label:'放大找 0.34',visual:stage(numberLine(30,40,34,true),'把 0.3 到 0.4 放大，再分成 10 小格，0.34 在第 4 小格。','數線'),text:'0.34 介於 0.3 和 0.4 之間。'},
      {label:'1.47 的位置',visual:stage(numberLine(140,150,147,true),'1.47 介於 1.4 和 1.5 之間，比較接近 1.5。','數線'),text:'先找十分位，再找百分位。'}
    ];
    if(level===8)return [
      {label:'用尺量長度',visual:unitStage(ruler(5,3.4),'長度用尺量：只標整數公分，自己數小格。'),text:'1 公尺 = 100 公分，1 公分 = 10 毫米。'},
      {label:'用秤量重量',visual:unitStage(scaleVisual('0.36 公斤'),'重量用秤量：先看單位，再換算。'),text:'1 公斤 = 1000 公克。'},
      {label:'用量杯量容量',visual:unitStage(cupVisual('0.34 公升',34),'容量用水杯／量杯量：看水位和刻度。'),text:'1 公升 = 1000 毫升。'}
    ];
    return data[level].map(function(d){return {label:d[0],visual:boardStage(d[1],d[2],'先看看'),text:d[2]};});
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
  function generateLevel1(){
    var qs=[1,3,7,9,4,6].map(function(n){
      return q('10 數棒塗色 '+n+' 小段，合起來是多少？',tenRodStage(n,'10 數棒是 1，每一小段是 0.1。','認識 0.1'),[
        step('選出完整小數。',options(fmt(n*10),[fmt((n+1)*10),fmt((n-1)*10),'0.0'+n]),fmt(n*10),
          '對了！'+n+' 小段是 '+n+' 個 0.1，合起來是 '+fmt(n*10)+'。','先數塗色的小段。')
      ]);
    });
    qs.push(q('哪一個圖表示 0.8？',tenRodStage(0,'10 數棒平均分成 10 小段，要塗色 8 小段。','選圖'),[
      step('選出正確的圖。',tenRodOptions(8,[1,7,9]),8,'對了！8 小段是 8 個 0.1，也就是 0.8。','數塗色的小段。')
    ]));
    qs.push(q('0.7 是幾個 0.1？',tenRodStage(7,'數一數塗色有幾小段。','認識 0.1'),[
      step('選出正確答案。',options('7 個',['1 個','10 個','70 個']),'7 個','對了！0.7 是 7 個 0.1。')
    ]));
    qs.push(q('已經塗了 0.6，還差多少到 1？',tenRodStage(6,'10 數棒還沒有塗色的部分。','認識 0.1'),[
      step('選出還差的小數。',options('0.4',['0.3','0.5','1.4']),'0.4','對了！還差 4 小段，也就是 0.4。')
    ]));
    qs.push(q('0.3 用分數表示是哪一個？',tenRodStage(3,'0.3 是把 10 數棒平均分成 10 份，取 3 份。','小數與分數'),[
      step('選出完整分數。',options(frac(3,10),[frac(3,100),frac(10,3),frac(1,3)]),frac(3,10),'對了！0.3 是 3/10。')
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
    var qs=[1,5,23,47,8,36].map(function(h){
      return q('圖中合起來是多少？',boardStage(h,'一根 1 數棒是 0.01。','認識 0.01'),[
        decimalStep(h,[h*10,(h%10)*10+Math.floor(h/10),h+10],'對了！'+h+' 根 1 數棒合起來是 '+fmt(h,true)+'。',true)
      ]);
    });
    qs.push(q('哪一個圖表示 0.05？',stage('','5 根 1 數棒是 0.05。','選圖'),[
      step('選出正確的圖。',pictureOptions(5,[50,15,55]),5,'對了！0.05 是 5 根 1 數棒。','0.5 是 5 根 10 數棒，不一樣。')
    ]));
    qs.push(q('10 根 1 數棒可以換成什麼？',boardStage(10,'10 小格正好是一直行。','換一換'),[
      step('選出正確答案。',options('1 根 10 數棒，也就是 0.1',['1 根 1 數棒，也就是 0.01','10 根 10 數棒，也就是 1','1 塊百格板，也就是 1'],true),
        '1 根 10 數棒，也就是 0.1','對了！10 個 0.01 合起來是 0.1。')
    ]));
    qs.push(q('0.23 是幾個 0.01？',boardStage(23,'把 10 數棒也看成 1 數棒來數。','認識 0.01'),[
      step('選出正確答案。',options('23 個',['2 個','3 個','230 個']),'23 個','對了！0.23 是 23 個 0.01。')
    ]));
    qs.push(q('0.47 用分數表示是哪一個？',boardStage(47,'0.47 是把 1 平均分成 100 份，取 47 份。','小數與分數'),[
      step('選出完整分數。',options(frac(47,100),[frac(47,10),frac(100,47),frac(4,7)]),frac(47,100),'對了！0.47 是 47/100。')
    ]));
    qs.push(q('已經有 0.95，還差多少到 1？',boardStage(95,'還差幾根 1 數棒才蓋滿？','認識 0.01'),[
      step('選出還差的小數。',options('0.05',['0.5','0.15','1.05']),'0.05','對了！0.95 再加 0.05 就是 1。')
    ]));
    qs.push(q('哪一句話正確？',boardStage(5,'5 根 1 數棒只蓋住 5 小格。','想一想'),[
      step('選出正確說法。',options('0.05 的十分位要用 0 佔位',['0.05 可以寫成 0.5','0.05 是 5 根 10 數棒','0.05 比 0.5 大'],true),
        '0.05 的十分位要用 0 佔位','對了！0.05 和 0.5 不一樣大。')
    ]));
    return qs;
  }
  function generateLevel3(){
    var values=[120,147,209,180,263,105,234,70,305];
    var qs=values.map(function(h){
      var wrongs=[h+10,h-10,h+100];
      if(h===209)wrongs=[290,29,219];
      if(h===105)wrongs=[150,15,115];
      return q('圖中合起來是多少？',boardStage(h,'先看百格板，再看 10 數棒和 1 數棒。','讀寫小數'),[
        decimalStep(h,wrongs,'對了！圖中合起來是 '+fmt(h)+'。')
      ]);
    });
    qs.push(q('哪一個圖表示 2.63？',stage('','2 塊百格板、6 根 10 數棒、3 根 1 數棒。','選圖'),[
      step('選出正確的圖。',pictureOptions(263,[236,163,260]),263,'對了！2.63 是 2 塊百格板、6 根 10 數棒、3 根 1 數棒。')
    ]));
    qs.push(q('1.8 用分數表示是哪一個？',boardStage(180,'1.8 是 1 又十分之八。','小數與分數'),[
      step('選出完整分數。',options('1'+frac(8,10),['1'+frac(8,100),frac(18,100),'1'+frac(10,8)]),'1'+frac(8,10),'對了！1.8 是 1 又 8/10。')
    ]));
    qs.push(q('2.34 用分數表示是哪一個？',boardStage(234,'2.34 是 2 又百分之三十四。','小數與分數'),[
      step('選出完整分數。',options('2'+frac(34,100),['2'+frac(34,10),frac(234,10),'2'+frac(43,100)]),'2'+frac(34,100),'對了！2.34 是 2 又 34/100。')
    ]));
    return qs;
  }
  function generateLevel4(){
    return [
      q('1.47 裡面的 4 表示多少？',boardStage(147,'4 在十分位，是 4 根 10 數棒。','位值'),[
        step('選出正確答案。',options('0.4',['4','0.04','0.47']),'0.4','對了！十分位的 4 表示 0.4。')]),
      q('1.47 裡面的 7 表示多少？',boardStage(147,'7 在百分位，是 7 根 1 數棒。','位值'),[
        step('選出正確答案。',options('0.07',['7','0.7','0.47']),'0.07','對了！百分位的 7 表示 0.07。')]),
      q('2.09 裡面的 0 表示什麼？',boardStage(209,'2.09 沒有 10 數棒。','位值'),[
        step('選出正確說法。',options('十分位是 0，表示沒有 10 數棒',['這個 0 可以省略，寫成 2.9','百分位是 0','個位是 0'],true),
          '十分位是 0，表示沒有 10 數棒','對了！0 是佔位，不能省略。')]),
      q('3.26 可以拆成哪一個？',boardStage(326,'3 塊百格板、2 根 10 數棒、6 根 1 數棒。','小數的組成'),[
        step('選出正確組成。',options('3 + 0.2 + 0.06',['3 + 2 + 6','3 + 0.02 + 0.6','0.3 + 0.2 + 0.06'],true),
          '3 + 0.2 + 0.06','對了！個位、十分位、百分位要分清楚。')]),
      q('哪一個小數和 0.3 一樣大？',boardStage(30,'3 根 10 數棒也可以看成 30 根 1 數棒。','位值'),[
        step('選出正確答案。',options('0.30',['0.03','0.33','3.0']),'0.30','對了！0.3 = 0.30，末尾的 0 不改變大小。')]),
      q('哪一個小數和 1.80 一樣大？',boardStage(180,'1.80 末尾的 0 在百分位。','位值'),[
        step('選出正確答案。',options('1.8',['1.08','1.88','18.0']),'1.8','對了！1.80 = 1.8。')]),
      q('0.07 裡面十分位的 0 可以省略嗎？',boardStage(7,'0.07 是 7 根 1 數棒，沒有 10 數棒。','位值'),[
        step('選出正確說法。',options('不可以，省略會變成 0.7，大小不一樣',['可以，0.07 和 0.7 一樣大','可以，變成 7','不可以，因為所有 0 都不能省略'],true),
          '不可以，省略會變成 0.7，大小不一樣','對了！十分位的 0 是佔位，不能省略；只有小數末尾的 0 可以省略。')]),
      q('5.00 可以寫成哪一個？',boardStage(500,'5 塊百格板，沒有多出來的數棒。','位值'),[
        step('選出正確答案。',options('5',['0.5','50','0.05']),'5','對了！5.00 就是 5。')]),
      q('哪一個數的 7 在百分位？',stage('<div class="equation-card">0.73　2.17　10.73　7.20</div>','小數點後第二位是百分位。','位值'),[
        step('選出正確答案。',options('2.17',['0.73','10.73','7.20']),'2.17','對了！2.17 的 7 在百分位，表示 0.07。')]),
      q('哪一個數的 7 表示 0.7？',stage('<div class="equation-card">2.87　0.73　2.17　10.37</div>','0.7 是 7 根 10 數棒。','位值'),[
        step('選出正確答案。',options('0.73',['2.87','2.17','10.37']),'0.73','對了！0.73 的 7 在十分位，表示 0.7。')]),
      q('用 5、4、1、9 組成最大的一位小數。',stage('<div class="equation-card">5　4　1　9</div>','一位小數只有十分位。','組成小數'),[
        step('選出最大的小數。',options('954.1',['945.1','951.4','154.9']),'954.1','對了！先把大數字放在高位，最後一位放十分位。')]),
      q('用 2、0、9 組成最小的二位小數。',stage('<div class="equation-card">2　0　9</div>','二位小數有十分位和百分位，整數部分可以是 0。','組成小數'),[
        step('選出最小的小數。',options('0.29',['0.92','2.09','9.20']),'0.29','對了！先把 0 放在個位，再把 2 放在十分位、9 放在百分位。')])
    ];
  }
  function generateLevel5(){
    function lineQ(prompt,start,end,mark,answer,wrongs,feedback,labels){
      return q(prompt,stage(numberLine(start,end,mark,false,labels||[start,end]),
        '數線只標出起點和終點；先判斷每一格代表多少，再自己數格。','數線'),[
        step('選出記號表示的小數。',options(answer,wrongs),answer,feedback,'先判斷每一格是 0.1 還是 0.01，再從起點數格。')]);
    }
    function positionQ(prompt,start,end,positions,answer,feedback){
      var markers=positions.map(function(v,i){return {value:v,label:'ABCD'[i]};});
      return q(prompt,stage(numberLine(start,end,null,false,[start,end],markers),
        '數線只標出起點和終點；先判斷每一格代表多少，再數到正確位置。','找位置'),[
        step('選出正確的位置。',options(answer,['A','B','C','D'].filter(function(x){return x!==answer;})),answer,feedback,
          '從起點開始，一格一格數。')]);
    }
    return [
      lineQ('數線上的記號是多少？',0,100,30,'0.3',['0.2','0.4','0.03'],'對了！每一格是 0.1，從 0 數 3 格是 0.3。',[0,50,100]),
      lineQ('數線上的記號是多少？',0,100,80,'0.8',['0.7','0.9','0.08'],'對了！每一格是 0.1，從 0 數 8 格是 0.8。',[0,50,100]),
      lineQ('數線上的記號是多少？',100,200,160,'1.6',['1.5','1.7','1.06'],'對了！每一格是 0.1，從 1 數 6 格是 1.6。',[100,150,200]),
      lineQ('把 0.3 到 0.4 放大，記號是多少？',30,40,34,'0.34',['0.33','0.35','0.43'],'對了！每一小格是 0.01，從 0.3 數 4 格是 0.34。'),
      lineQ('把 0.3 到 0.4 放大，記號是多少？',30,40,37,'0.37',['0.36','0.38','0.73'],'對了！每一小格是 0.01，從 0.3 數 7 格是 0.37。'),
      lineQ('把 0 到 0.1 放大，記號是多少？',0,10,5,'0.05',['0.04','0.06','0.5'],'對了！每一小格是 0.01，從 0 數 5 格是 0.05。'),
      lineQ('把 2.0 到 2.1 放大，記號是多少？',200,210,209,'2.09',['2.08','2.10','2.90'],'對了！每一小格是 0.01，從 2.0 數 9 格是 2.09。'),
      positionQ('0.37 應該落在哪一個位置？',30,40,[33,35,37,39],'C','對了！從 0.3 數 7 小格，位置 C 是 0.37。'),
      positionQ('1.24 應該落在哪一個位置？',120,130,[121,124,127,129],'B','對了！從 1.2 數 4 小格，位置 B 是 1.24。'),
      q('1.47 在哪兩個一位小數之間？',stage(numberLine(100,200,147,false,[100,150,200]),
        '先看 1.47 的十分位，再判斷它落在哪兩個一位小數之間。','數線'),[
        step('選出正確範圍。',options('1.4 和 1.5 之間',['1.3 和 1.4 之間','1.5 和 1.6 之間','1.6 和 1.7 之間'],true),
          '1.4 和 1.5 之間','對了！1.47 的十分位是 4，所以在 1.4 和 1.5 之間。','先看十分位。')]),
      q('0.62 比較接近哪一個一位小數？',stage(numberLine(60,70,62,false,[60,70]),
        '看記號離左端和右端哪一邊比較近。','數線'),[
        step('選出比較接近的小數。',options('0.6',['0.7','0.5','0.8']),'0.6','對了！0.62 只離 0.6 兩小格，離 0.7 有八小格。','數記號到兩端的格數。')]),
      q('1.47 比較接近哪一個一位小數？',stage(numberLine(140,150,147,false,[140,150]),
        '看記號離左端和右端哪一邊比較近。','數線'),[
        step('選出比較接近的小數。',options('1.5',['1.4','1.3','1.6']),'1.5','對了！1.47 離 1.5 三小格，離 1.4 七小格。','數記號到兩端的格數。')])
    ];
  }
  function generateLevel6(){
    function compare(a,b,reason){
      var sign=a>b?'>':'<';
      var visual=Math.max(a,b)>=300
        ? '<div class="decimal-compare"><div><strong>'+fmt(a)+'</strong></div><div class="compare-sign">?</div><div><strong>'+fmt(b)+'</strong></div></div>'
        : '<div class="decimal-compare"><div>'+board(a,true)+'<strong>'+fmt(a)+'</strong></div><div class="compare-sign">?</div><div>'+board(b,true)+'<strong>'+fmt(b)+'</strong></div></div>';
      return q('比較 '+fmt(a)+' 和 '+fmt(b)+'。',
        stage(visual,'先比個位，再比十分位，最後比百分位。','比較小數'),[
        step('選出正確的比較符號。',options(sign,[sign==='>'?'<':'>','=','不能比較']),sign,'對了！'+fmt(a)+' '+sign+' '+fmt(b)+'。'+reason,'不要只看小數位數，要一位一位比。')
      ]);
    }
    var qs=[
      compare(34,28,'十分位 3 比 2 大。'),
      compare(60,6,'0.6 是 6 根 10 數棒，0.06 是 6 根 1 數棒。'),
      compare(218,250,'個位相同，十分位 1 比 5 小。'),
      compare(130,127,'十分位相同，百分位 0 比 7 小。'),
      compare(490,890,'個位 4 比 8 小。'),
      compare(360,320,'十分位 6 比 2 大。'),
      compare(209,227,'十分位 0 比 2 小。'),
      compare(83,90,'十分位 8 比 9 小。')
    ];
    qs.push(q('把 2.3、3.3、2.8 由小到大排列。',stage('<div class="equation-card">2.3　3.3　2.8</div>','先比個位，再比十分位。','排序'),[
      step('選出正確順序。',options('2.3 < 2.8 < 3.3',['2.8 < 2.3 < 3.3','3.3 < 2.8 < 2.3','2.3 < 3.3 < 2.8'],true),
        '2.3 < 2.8 < 3.3','對了！先看個位，2.3 和 2.8 再比十分位。')]));
    qs.push(q('把 0.51、0.59、0.50 由小到大排列。',stage('<div class="equation-card">0.51　0.59　0.50</div>','十分位相同，再比百分位。','排序'),[
      step('選出正確順序。',options('0.50 < 0.51 < 0.59',['0.51 < 0.50 < 0.59','0.59 < 0.51 < 0.50','0.50 < 0.59 < 0.51'],true),
        '0.50 < 0.51 < 0.59','對了！百分位 0、1、9 依序變大。')]));
    qs.push(q('把 4.32、4.85、4.20 由大到小排列。',stage('<div class="equation-card">4.32　4.85　4.20</div>','個位相同，先比十分位。','排序'),[
      step('選出正確順序。',options('4.85 > 4.32 > 4.20',['4.32 > 4.85 > 4.20','4.20 > 4.32 > 4.85','4.85 > 4.20 > 4.32'],true),
        '4.85 > 4.32 > 4.20','對了！十分位 8 最大，3 和 2 再分大小。')]));
    qs.push(q('哪一個小數最大？',stage('<div class="equation-card">0.83　1.01　0.90　0.99</div>','先看個位。','比較小數'),[
      step('選出最大的小數。',options('1.01',['0.83','0.90','0.99']),'1.01','對了！只有 1.01 的個位是 1。')]));
    return qs;
  }

  function pairStage(a,b,caption,label){
    return stage('<div class="decimal-pair">'+board(a,true)+board(b,true)+'</div>',caption,label||'小數加減');
  }
  function calcQ(prompt,a,b,op,answer,wrongs,feedback){
    return q(prompt,pairStage(a,b,fmt(a)+' '+op+' '+fmt(b)+'，先看數棒再計算。'),[
      step('選出正確答案。',options(fmt(answer),wrongs.map(function(x){return fmt(x);})),fmt(answer),feedback,
        '相同位值才能相加減；滿 10 要換位，不夠減要先拆開。')]);
  }
  function generateLevel7(){
    return [
      calcQ('0.3 + 0.4 = ?',30,40,'+',70,[60,80,34],'對了！3 根 10 數棒加 4 根，是 7 根，也就是 0.7。'),
      calcQ('1.2 + 0.5 = ?',120,50,'+',170,[160,180,125],'對了！百格板不變，2 根 10 數棒加 5 根，合起來是 1.7。'),
      calcQ('0.24 + 0.35 = ?',24,35,'+',59,[49,69,58],'對了！10 數棒和 1 數棒分開合併，是 0.59。'),
      calcQ('1.26 + 0.42 = ?',126,42,'+',168,[158,178,167],'對了！小數點對齊，依位值相加，是 1.68。'),
      calcQ('0.28 + 0.35 = ?',28,35,'+',63,[53,73,62],'對了！8 根 1 數棒加 5 根，滿 10 根換 1 根 10 數棒，合起來是 0.63。'),
      calcQ('1.47 + 0.36 = ?',147,36,'+',183,[173,193,182],'對了！百分位滿 10 先換位，合起來是 1.83。'),
      calcQ('0.86 + 0.57 = ?',86,57,'+',143,[133,153,142],'對了！10 根 10 數棒換 1 塊百格板，合起來是 1.43。'),
      calcQ('0.9 - 0.4 = ?',90,40,'-',50,[40,60,54],'對了！9 根 10 數棒拿走 4 根，剩下 0.5。'),
      calcQ('1.47 - 0.23 = ?',147,23,'-',124,[114,134,123],'對了！10 數棒、1 數棒分開拿走，剩下 1.24。'),
      calcQ('1.2 - 0.7 = ?',120,70,'-',50,[40,60,57],'對了！把 1 塊百格板拆成 10 根 10 數棒再減，剩下 0.5。'),
      calcQ('2.09 - 0.35 = ?',209,35,'-',174,[164,184,173],'對了！把 1 根 10 數棒拆成 10 根 1 數棒再減，剩下 1.74。'),
      q('已經有 0.65，還差多少到 1？',boardStage(65,'想一想：0.65 再加多少會變成一整塊百格板？','還差多少'),[
        step('選出還差的小數。',options('0.35',['0.25','0.45','0.34']),'0.35','對了！0.65 + 0.35 = 1。','百分位要補到滿 10。')])
    ];
  }

  function unitStage(visual,caption){
    return '<div class="decimal-stage"><div class="whole-label">生活中的小數</div>'+visual+'<div class="fraction-caption">'+caption+'</div></div>';
  }
  function scaleVisual(label){
    return '<div class="unit-visual scale-visual" aria-label="秤上顯示 '+label+'"><div class="scale-pan"></div><div class="scale-body"><div class="scale-display">'+label+'</div><div class="scale-label">秤</div></div></div>';
  }
  function cupVisual(label,percent){
    return '<div class="unit-visual cup-visual" aria-label="量杯裡有 '+label+'"><div class="cup"><div class="cup-water" style="height:'+percent+'%"></div><span class="cup-mark" style="bottom:25%"></span><span class="cup-mark" style="bottom:50%"></span><span class="cup-mark" style="bottom:75%"></span></div><div class="unit-caption">'+label+'</div></div>';
  }
  function roadVisual(label){
    return '<div class="unit-visual road-visual" aria-label="路標顯示 '+label+'"><div class="road-sign">'+label+'</div><div class="road"></div></div>';
  }
  function heightVisual(){
    return '<div class="unit-visual height-visual" aria-label="身高尺"><div class="height-ruler"><span>1.28 公尺</span><span>1.35 公尺</span><span>1.42 公尺</span></div></div>';
  }
  function ruler(end,mark){
    var html='<div class="decimal-ruler"><div class="ruler-object" style="width:'+(mark/end*100)+'%"></div><div class="ruler-axis">';
    for(var i=0;i<=end*10;i++){
      var major=i%10===0;
      html+='<span class="ruler-tick'+(major?' major':'')+'" style="left:'+(i/(end*10)*100)+'%"></span>';
      if(major)html+='<span class="ruler-label" style="left:'+(i/(end*10)*100)+'%\">'+(i/10)+'</span>';
    }
    return html+'</div><div class="fraction-caption">直尺只標整數公分；每 1 公分分成 10 小格，自己數小格。</div></div>';
  }
  function unitQ(prompt,visual,answer,wrongs,feedback,wide){
    return q(prompt,unitStage(visual,'先換成相同單位，再比較或計算。'),[
      step('選出正確答案。',options(answer,wrongs,wide),answer,feedback,'先想兩個單位之間是 10 倍、100 倍還是 1000 倍。')]);
  }
  function generateLevel8(){
    return [
      unitQ('萬字夾長多少公分？',ruler(5,3.4),'3.4 公分',['3.3 公分','3.5 公分','0.34 公分'],'對了！從 3 公分再數 4 小格，是 3.4 公分。'),
      unitQ('刀片長多少公分？',ruler(10,7.8),'7.8 公分',['7.7 公分','7.9 公分','0.78 公分'],'對了！從 7 公分再數 8 小格，是 7.8 公分。'),
      unitQ('0.6 公分是多少毫米？',ruler(1,0.6),'6 毫米',['0.6 毫米','60 毫米','600 毫米'],'對了！1 公分 = 10 毫米，0.6 公分 = 6 毫米。'),
      unitQ('1.35 公尺是多少公分？',ruler(2,1.35),'135 公分',['13.5 公分','1350 公分','1.35 公分'],'對了！1 公尺 = 100 公分，1.35 公尺 = 135 公分。'),
      unitQ('哪一個比較長？',ruler(4,3.46),'3 公尺 46 公分',['34.6 公分','一樣長','不能比較'],'對了！3 公尺 46 公分 = 346 公分，比 34.6 公分長。',true),
      unitQ('0.36 公斤是多少公克？',scaleVisual('0.36 公斤'),'360 公克',['36 公克','3600 公克','3.6 公克'],'對了！1 公斤 = 1000 公克，0.36 公斤 = 360 公克。'),
      unitQ('580 公克是多少公斤？',scaleVisual('580 公克'),'0.58 公斤',['5.8 公斤','0.85 公斤','58 公斤'],'對了！580 公克換成公斤是 0.58 公斤。'),
      unitQ('0.34 公升是多少毫升？',cupVisual('0.34 公升',34),'340 毫升',['34 毫升','3400 毫升','3.4 毫升'],'對了！1 公升 = 1000 毫升，0.34 公升 = 340 毫升。'),
      unitQ('360 毫升是多少公升？',cupVisual('360 毫升',36),'0.36 公升',['3.6 公升','0.63 公升','36 公升'],'對了！360 毫升換成公升是 0.36 公升。'),
      unitQ('1.25 公里是多少公尺？',roadVisual('1.25 公里'),'1250 公尺',['125 公尺','12500 公尺','12.5 公尺'],'對了！1 公里 = 1000 公尺，1.25 公里 = 1250 公尺。'),
      unitQ('三位小朋友身高 1.35 公尺、1.42 公尺、1.28 公尺，由矮到高是哪一個順序？',heightVisual(),
        '1.28、1.35、1.42',['1.35、1.28、1.42','1.42、1.35、1.28','1.28、1.42、1.35'],
        '對了！先比十分位，再比百分位：1.28 < 1.35 < 1.42。',true),
      unitQ('0.58 公斤、360 公克、0.36 公斤，由輕到重是哪一個順序？',scaleVisual('0.58 公斤／360 公克／0.36 公斤'),
        '360 公克、0.36 公斤、0.58 公斤',['0.58 公斤、360 公克、0.36 公斤','0.36 公斤、0.58 公斤、360 公克','360 公克、0.58 公斤、0.36 公斤'],
        '對了！360 公克 = 0.36 公斤，和 0.36 公斤一樣重，都比 0.58 公斤輕。',true)
    ];
  }
  var generators={1:generateLevel1,2:generateLevel2,3:generateLevel3,4:generateLevel4,5:generateLevel5,6:generateLevel6,7:generateLevel7,8:generateLevel8};
  function init(level){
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
      html+='<h2>'+item.prompt+'</h2>'+item.visual+'<h3>'+current.prompt+'</h3>';
      html+='<div class="fraction-line"><span style="font-weight:900">答案拖到這裡，或直接點選項：</span><div class="fraction-zone" data-drop="1">?</div></div>';
      html+='<div class="fraction-options">'+current.options.map(function(opt){
        return '<div class="fraction-card'+(opt.wide?' wide':'')+'" data-drag="'+opt.value+'">'+opt.label+'</div>';
      }).join('')+'</div><p class="msg" id="msg" aria-live="polite"></p>';
      play.innerHTML=formatFractions(html);
    }
    function renderEnd(){
      var stars=CR.stars(),starText='';
      for(var i=0;i<3;i++)starText+=i<stars?'★':'☆';
      play.innerHTML='<div class="res"><h2>完成小數關卡 D'+level+'！</h2><div class="stars" aria-label="'+stars+' 顆星">'+starText+'</div><p>你完成了這一關，真棒！</p><div class="fraction-line" style="justify-content:center"><button type="button" class="btn main" id="again">再玩一次</button><a class="btn" href="index.html" style="text-decoration:none;display:inline-flex;align-items:center">回首頁</a></div></div>';
    }
    function onDrop(value,zone,element){
      if(busy||zone.dataset.done)return;
      var item=Q[qi],current=item.steps[0];
      if(String(value)===current.answer){
        busy=true;zone.innerHTML=element.innerHTML;zone.dataset.done='1';element.remove();
        say(formatFractions(current.feedback),'ok');
        CR.delay(function(){busy=false;qi++;renderQ();},1700);
      }else{
        item.miss=1;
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
    play.addEventListener('click',function(event){if(event.target.id==='again')newRound();});
    renderLearn();
  }
  return{init:init,generateQuestions:function(level){return generators[level]();},demosFor:demosFor,_test:{board:board,formatFractions:formatFractions,fmt:fmt}};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=DecimalActivity;
