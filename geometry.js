/* 簡單幾何 G1～G8：三角形與四邊形；先不講角度，五邊形以上不做。周長／面積的長寬標在圖上。 */
var GeometryActivity=(function(){
  'use strict';
  var SHAPES={
    triangle:{name:'三角形',points:'60,15 110,95 10,95',alt:'有 3 條直邊的閉合圖形'},
    skinny:{name:'三角形',points:'60,10 78,105 42,105',alt:'有 3 條直邊的閉合圖形'},
    quadrilateral:{name:'四邊形',points:'15,35 110,25 82,72 28,100',alt:'有 4 條直邊的閉合圖形'},
    rectangle:{name:'長方形',points:'15,30 105,30 105,90 15,90',alt:'對邊一樣長的四邊形圖'},
    square:{name:'正方形',points:'30,20 90,20 90,80 30,80',alt:'有 4 條一樣長的邊的四邊形圖'},
    parallelogram:{name:'平行四邊形',points:'38,34 114,34 84,86 8,86',alt:'兩組對邊平行的四邊形圖'},
    trapezoid:{name:'梯形',points:'35,25 85,25 110,95 10,95',alt:'只有一組對邊平行的四邊形圖'},
    rhombus:{name:'菱形',points:'60,8 98,60 60,112 22,60',alt:'有 4 條一樣長的邊、沒有直角的四邊形圖'},
    isosceles:{name:'等腰三角形',points:'60,12 105,98 15,98',alt:'有兩條邊一樣長的三角形圖'},
    equilateral:{name:'等邊三角形',points:'60,14 108,96 12,96',alt:'有三條邊一樣長的三角形圖'},
    scalene:{name:'不等邊三角形',points:'35,15 110,90 12,98',alt:'三條邊都不一樣長的三角形圖'}
  };
  function shape(id,rotate,label){
    var s=SHAPES[id],extra=label?'<text x="60" y="116" text-anchor="middle" class="geo-text">'+label+'</text>':'';
    if(id==='square')extra+='<path d="M30 32 L42 32 L42 20 M78 20 L78 32 L90 32 M90 68 L78 68 L78 80 M42 80 L42 68 L30 68" class="geo-mark"/><text x="60" y="54" text-anchor="middle" class="geo-text geo-right-label">直角</text>';
    if(id==='rectangle')extra+='<path d="M15 42 L27 42 L27 30 M93 30 L93 42 L105 42 M105 78 L93 78 L93 90 M27 90 L27 78 L15 78" class="geo-mark"/><text x="60" y="64" text-anchor="middle" class="geo-text geo-right-label">直角</text>';
    return '<svg class="geo-svg" viewBox="0 0 120 120" role="img" aria-label="圖形"><g transform="rotate('+(rotate||0)+' 60 60)"><polygon points="'+s.points+'" class="geo-shape"/>'+extra+'</g></svg>';
  }
  function custom(kind){
    var inner='';
    if(kind==='open')inner='<path d="M60 15 L110 95 L80 95 M42 95 L10 95 L60 15" class="geo-line"/><circle cx="61" cy="95" r="4" class="geo-gap"/>';
    else if(kind==='curved')inner='<path d="M60 15 Q112 60 105 95 L15 95 Q8 55 60 15 Z" class="geo-shape"/>';
    else if(kind==='curvedQuad')inner='<path d="M25 30 Q60 10 95 30 Q110 60 95 90 Q60 110 25 90 Q10 60 25 30 Z" class="geo-shape"/>';
    else if(kind==='oneCurve')inner='<path d="M20 95 L100 95 L100 35 Q60 5 20 35 Z" class="geo-shape"/>';
    else if(kind==='parallel')inner='<path d="M15 35 L105 35 M15 80 L105 80" class="geo-line"/>';
    else if(kind==='cross')inner='<path d="M15 20 L105 100 M15 100 L105 20" class="geo-line"/>';
    else inner='<path d="M15 95 L105 95 M20 35 L100 55" class="geo-line"/>';
    return '<svg class="geo-svg" viewBox="0 0 120 120" role="img" aria-label="圖形">'+inner+'</svg>';
  }
  function stage(visual,caption,label){
    return '<div class="decimal-stage">'+(label&&label!=='先看看'?'<div class="whole-label">'+label+'</div>':'')+
      (visual?'<div class="geo-stage">'+visual+'</div>':'')+
      (caption?'<div class="fraction-caption">'+caption+'</div>':'')+'</div>';
  }
  function promptStage(caption){return stage('',caption);}
  function options(correct,wrongs,wide){
    return CR.shuffle([correct].concat(wrongs).map(function(v){return {value:String(v),label:String(v),wide:!!wide};}));
  }
  function pictureOptions(items){
    return CR.shuffle(items.map(function(item){return {value:item[0],label:item[1],pic:true};}));
  }
  function q(prompt,visual,answer,opts,feedback,wrong){
    return {prompt:prompt,visual:visual,miss:0,steps:[{prompt:'選出正確答案。',options:opts,answer:String(answer),feedback:feedback,wrong:wrong||'再想一想，慢慢選。'}]};
  }

  function gridGeom(cols,rows){
    var cell=Math.min(26,104/cols,88/rows);
    return {cell:cell,x:(140-cols*cell)/2,y:(120-rows*cell)/2};
  }
  function gridShape(cols,rows,fill){
    var g=gridGeom(cols,rows),cells='';
    for(var y=0;y<rows;y++)for(var x=0;x<cols;x++){
      var on=!fill||fill(x,y);
      cells+='<rect x="'+r1(g.x+x*g.cell)+'" y="'+r1(g.y+y*g.cell)+'" width="'+r1(g.cell)+'" height="'+r1(g.cell)+'" class="'+(on?'geo-cell-on':'geo-cell')+'"/>';
    }
    return '<svg class="geo-svg" viewBox="0 0 140 120" role="img" aria-label="方格圖">'+cells
      +rightMarks(r1(g.x),r1(g.y),r1(g.x+cols*g.cell),r1(g.y+rows*g.cell))
      +'<text x="70" y="'+r1(g.y-4)+'" text-anchor="middle" class="geo-text">'+cols+'</text>'
      +'<text x="70" y="'+r1(g.y+rows*g.cell+14)+'" text-anchor="middle" class="geo-text">'+cols+'</text>'
      +'<text x="'+r1(g.x-8)+'" y="64" text-anchor="middle" class="geo-text">'+rows+'</text>'
      +'<text x="'+r1(g.x+cols*g.cell+8)+'" y="64" text-anchor="middle" class="geo-text">'+rows+'</text></svg>';
  }
  function numQ(prompt,visual,answer,wrongs,feedback,unit,wrong){
    return q(prompt,visual,answer+' '+unit,options(answer+' '+unit,wrongs.map(function(v){return v+' '+unit;})),feedback,wrong);
  }

  function svg(inner){return '<svg class="geo-svg" viewBox="0 0 140 120" role="img" aria-label="圖形">'+inner+'</svg>';}
  function lShape(w,h,cutW,cutH){
    var scale=Math.min(96/w,82/h),W=w*scale,H=h*scale,CW=cutW*scale,CH=cutH*scale;
    var x=(140-W)/2,y=(120-H)/2;
    return svg('<polygon points="'+x+','+y+' '+(x+W)+','+y+' '+(x+W)+','+(y+H-CH)+' '+(x+W-CW)+','+(y+H-CH)+' '+(x+W-CW)+','+(y+H)+' '+x+','+(y+H)+'" class="geo-shape"/><path d="M'+x+' '+(y+H-CH)+' L'+(x+W-CW)+' '+(y+H-CH)+'" class="geo-dash"/>'
      +'<text x="'+(x+W/2)+'" y="'+(y-3)+'" text-anchor="middle" class="geo-text">'+w+'</text>'
      +'<text x="'+(x-8)+'" y="'+(y+H/2)+'" text-anchor="middle" class="geo-text">'+h+'</text>'
      +'<text x="'+(x+(W-CW)/2)+'" y="'+(y+H+13)+'" text-anchor="middle" class="geo-text">'+(w-cutW)+'</text>'
      +'<text x="'+(x+W+8)+'" y="'+(y+(H-CH)/2)+'" text-anchor="middle" class="geo-text">'+(h-cutH)+'</text>'
      +'<text x="'+(x+W-CW/2)+'" y="'+(y+H-CH-3)+'" text-anchor="middle" class="geo-text">'+cutW+'</text>'
      +'<text x="'+(x+W-CW+8)+'" y="'+(y+H-CH/2)+'" text-anchor="middle" class="geo-text">'+cutH+'</text>');
  }
  function axisShape(id,axes){
    var lines='',marks='';
    if(id==='square'){lines='<path d="M70 8 L70 92 M28 50 L112 50 M38 18 L102 82 M102 18 L38 82" class="geo-axis"/>';
      marks=rightMarks(40,20,100,80)+'<text x="70" y="54" text-anchor="middle" class="geo-text geo-right-label">直角</text>';}
    else if(id==='rectangle'){lines='<path d="M70 18 L70 102 M13 60 L127 60" class="geo-axis"/>';
      marks=rightMarks(25,30,115,90)+'<text x="70" y="64" text-anchor="middle" class="geo-text geo-right-label">直角</text>';}
    else if(id==='equilateral')lines='<path d="M70 4 L70 106 M126.6 100.9 L37.4 50.1 M13.4 100.9 L102.6 50.1" class="geo-axis"/>';
    return svg('<g transform="translate(10 0)"><polygon points="'+SHAPES[id].points+'" class="geo-shape"/></g>'+lines+marks);
  }
  function halfShape(kind){
    if(kind==='leftTriangle')return svg('<polygon points="70,15 70,105 25,105" class="geo-shape"/><path d="M70 5 L70 115" class="geo-axis"/>');
    if(kind==='rightTriangle')return svg('<polygon points="70,15 115,105 70,105" class="geo-shape"/>');
    if(kind==='wrongTriangle')return svg('<polygon points="98,15 115,105 70,105" class="geo-shape"/>');
    if(kind==='leftRect')return svg('<rect x="25" y="25" width="45" height="70" class="geo-shape"/>'+rightMarks(25,25,70,95)+'<text x="47" y="64" text-anchor="middle" class="geo-text geo-right-label">直角</text><path d="M70 5 L70 115" class="geo-axis"/>');
    if(kind==='rightRect')return svg('<rect x="70" y="25" width="45" height="70" class="geo-shape"/>'+rightMarks(70,25,115,95)+'<text x="92" y="64" text-anchor="middle" class="geo-text geo-right-label">直角</text>');
    if(kind==='wrongRect')return svg('<rect x="70" y="45" width="45" height="50" class="geo-shape"/>'+rightMarks(70,45,115,95)+'<text x="92" y="74" text-anchor="middle" class="geo-text geo-right-label">直角</text>');
    return svg('<text x="70" y="82" text-anchor="middle" style="font-size:64px;font-weight:900;fill:var(--ink)">'+kind+'</text>');
  }
  function symExample(kind){
    var inner='';
    if(kind==='house')inner='<polygon points="70,18 112,58 96,58 96,102 44,102 44,58 28,58" class="geo-shape"/><path d="M70 8 L70 112" class="geo-axis"/>';
    else if(kind==='tree')inner='<polygon points="70,12 102,62 86,62 108,96 32,96 54,62 38,62" class="geo-shape"/><path d="M70 6 L70 112" class="geo-axis"/>';
    else if(kind==='arrow')inner='<polygon points="70,14 108,58 86,58 86,104 54,104 54,58 32,58" class="geo-shape"/><path d="M70 6 L70 112" class="geo-axis"/>';
    else inner='<path d="M70 104 C30 72 22 48 36 32 C48 19 66 26 70 40 C74 26 92 19 104 32 C118 48 110 72 70 104 Z" class="geo-shape"/><path d="M70 14 L70 112" class="geo-axis"/>';
    return svg(inner);
  }
  /* ===== 隨機化工具：全部經 CR.rnd／CR.shuffle，seed 可重現 ===== */
  function ri(a,b){return CR.rnd(a,b);}
  function pick(list){return list[ri(0,list.length-1)];}
  function pickN(list,n){return CR.shuffle(list.slice()).slice(0,n);}
  function r1(v){return Math.round(v*10)/10;}
  /* 干擾選項：先用常見錯誤算法的候選值，去重、排除答案與非正數，不足再補偏移值。 */
  function wrongNums(answer,candidates){
    var out=[],seen={};
    CR.shuffle(candidates.slice()).forEach(function(v){
      v=Math.round(v);
      if(v>0&&v!==answer&&!seen[v]&&out.length<3){seen[v]=1;out.push(v);}
    });
    var offsets=[1,2,3,5,10,4,6,8,12,20,15,7,9];
    for(var i=0;out.length<3&&i<offsets.length;i++){
      var v=answer+offsets[i];
      if(!seen[v]){seen[v]=1;out.push(v);}
    }
    return out;
  }
  function numQ2(prompt,visual,answer,unit,candidates,feedback,wrong){
    return numQ(prompt,visual,answer,wrongNums(answer,candidates),feedback,unit,wrong);
  }
  /* 同一輪內不重複的參數組合（長寬、邊長、方格、L 形、三邊長）。 */
  function freshPair(used,make){
    for(var t=0;t<80;t++){
      var v=make(),k=v.join(',');
      if(!used[k]){used[k]=1;return v;}
    }
    return make();
  }
  function rectPair(used){return freshPair(used,function(){var l=ri(5,12),w=ri(Math.max(3,Math.ceil(l/3)),9);if(l<=w){var tmp=l;l=w;w=tmp;}if(l===w)l+=1;return[l,w];});}
  function squareSide(used){return freshPair(used,function(){return[ri(3,12)];})[0];}
  function gridPair(used){return freshPair(used,function(){return[ri(3,6),ri(2,5)];});}
  function lConfig(used){
    return freshPair(used,function(){
      var w=ri(5,8),h=ri(5,8),cw=ri(2,w-2),ch=ri(2,h-2);
      return[w,h,cw,ch];
    });
  }
  function eqTriple(){var a=ri(3,9);return[a,a,a];}
  function isoTriple(){
    var a=ri(4,9),b;
    do{b=ri(3,Math.min(12,2*a-1));}while(b===a);
    return CR.shuffle([a,a,b]);
  }
  function scaleneTriple(){
    for(var t=0;t<80;t++){
      var a=ri(3,8),b=ri(3,10),c=ri(3,12);
      if(a!==b&&b!==c&&a!==c&&a+b>c&&a+c>b&&b+c>a)return CR.shuffle([a,b,c]);
    }
    return[4,6,7];
  }
  function freshTriple(used,make){return freshPair(used,make);}

  /* 直角標記：正方形／長方形四個角都標，座標由圖形角落計算。 */
  function rightMarks(x1,y1,x2,y2){
    var m=Math.min(8,(x2-x1)/3,(y2-y1)/3);
    return '<path d="M'+x1+' '+r1(y1+m)+' L'+r1(x1+m)+' '+r1(y1+m)+' L'+r1(x1+m)+' '+y1
      +' M'+r1(x2-m)+' '+y1+' L'+r1(x2-m)+' '+r1(y1+m)+' L'+x2+' '+r1(y1+m)
      +' M'+x2+' '+r1(y2-m)+' L'+r1(x2-m)+' '+r1(y2-m)+' L'+r1(x2-m)+' '+y2
      +' M'+r1(x1+m)+' '+y2+' L'+r1(x1+m)+' '+r1(y2-m)+' L'+x1+' '+r1(y2-m)+'" class="geo-mark"/>';
  }
  /* 邊上記號（與示範一致）：短線記號相同＝一樣長，箭頭記號相同＝互相平行。
     ticks/arrows 依 points 邊序給記號個數，0 表示該邊不標。 */
  function edgeMarks(points,ticks,arrows){
    var marks='';
    points.forEach(function(a,idx){
      var b=points[(idx+1)%points.length];
      var mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;
      var dx=b[0]-a[0],dy=b[1]-a[1],len=Math.sqrt(dx*dx+dy*dy);
      var ux=dx/len,uy=dy/len,nx=-uy,ny=ux,k,off,px,py;
      var t=ticks?ticks[idx]:0,ar=arrows?arrows[idx]:0;
      for(k=0;k<t;k++){
        off=(k-(t-1)/2)*7;px=mx+ux*off;py=my+uy*off;
        marks+='<path d="M'+r1(px-nx*5)+' '+r1(py-ny*5)+' L'+r1(px+nx*5)+' '+r1(py+ny*5)+'" class="geo-edge-mark"/>';
      }
      /* 平行邊的箭頭朝同一方向，比較容易看出是同一組。 */
      var ax=ux,ay=uy,anx=nx,any=ny;
      if(ax<0||(ax===0&&ay<0)){ax=-ax;ay=-ay;anx=-anx;any=-any;}
      for(k=0;k<ar;k++){
        off=(k-(ar-1)/2)*13;px=mx+ax*off;py=my+ay*off;
        marks+='<path d="M'+r1(px-ax*4+anx*5)+' '+r1(py-ay*4+any*5)+' L'+r1(px+ax*6)+' '+r1(py+ay*6)+' L'+r1(px-ax*4-anx*5)+' '+r1(py-ay*4-any*5)+'" class="geo-edge-mark"/>';
      }
    });
    return marks;
  }
  /* 參數化圖形：同題型換大小／胖瘦／斜度；正方形永遠擺正，長方形不旋轉。
     練習圖與示範用同一套記號：等長邊短線相同、平行邊箭頭相同。 */
  function varShape(id,rotate,label){
    var p,marks='';
    if(id==='square'){
      var s=pick([52,60,68,76]),h=s/2;
      p=[[60-h,60-h],[60+h,60-h],[60+h,60+h],[60-h,60+h]];
      marks=rightMarks(60-h,60-h,60+h,60+h)+'<text x="60" y="64" text-anchor="middle" class="geo-text geo-right-label">直角</text>';
      rotate=0;
    }else if(id==='rectangle'){
      var w=pick([78,86,94]),hh=pick([42,50,58]);
      if(w-hh<26)hh=w-34;
      p=[[60-w/2,60-hh/2],[60+w/2,60-hh/2],[60+w/2,60+hh/2],[60-w/2,60+hh/2]];
      marks=rightMarks(60-w/2,60-hh/2,60+w/2,60+hh/2)+'<text x="60" y="64" text-anchor="middle" class="geo-text geo-right-label">直角</text>';
      rotate=0;
    }else if(id==='rhombus'){
      /* 兩條對角線長短明顯不同，角明顯不是直角，不會像斜放的近正方形。 */
      var diag=pick([[34,52],[52,34],[38,54],[54,38],[32,48],[48,32]]),dx=diag[0],dy=diag[1];
      p=[[60,60-dy],[60+dx,60],[60,60+dy],[60-dx,60]];
    }else if(id==='parallelogram'){
      /* 一般平行四邊形：上下邊明顯比斜邊長，不是近正方形也不是菱形，所以沒有對稱軸。 */
      var slant=pick([24,28,30]),pw=pick([72,76,80]),ph=pick([42,46,50]);
      var x0=60-(pw+slant)/2,y0=60-ph/2;
      p=[[x0+slant,y0],[x0+slant+pw,y0],[x0+pw,y0+ph],[x0,y0+ph]];
    }else if(id==='trapezoid'){
      var tw=pick([40,50,60]),bw=pick([84,92,100]),th=pick([56,64,72]);
      p=[[60-tw/2,60-th/2],[60+tw/2,60-th/2],[60+bw/2,60+th/2],[60-bw/2,60+th/2]];
    }else if(id==='quadrilateral'){
      /* 明顯不規則：最長邊約為最短邊 1.6～1.8 倍、沒有平行邊，
         不會看起來像斜放的正方形或菱形。 */
      p=pick([[[15,35],[110,25],[82,72],[28,100]],[[105,35],[10,25],[38,72],[92,100]],
              [[10,28],[104,18],[76,84],[22,106]],[[110,28],[16,18],[44,84],[98,106]]]);
    }else if(id==='equilateral'){
      var es=pick([72,84,96]),eh=es*0.866;
      p=[[60,r1(60-eh/2)],[60+es/2,r1(60+eh/2)],[60-es/2,r1(60+eh/2)]];
    }else if(id==='isosceles'){
      var iw=pick([76,88,100]),ih=pick([68,78,88]);
      p=[[60,60-ih/2],[60+iw/2,60+ih/2],[60-iw/2,60+ih/2]];
    }else if(id==='scalene'){
      p=pick([[[35,15],[110,90],[12,98]],[[28,22],[105,98],[15,88]],
              [[45,12],[112,84],[18,102]],[[22,30],[98,105],[12,80]]]);
    }else if(id==='skinny'){
      var sw=pick([30,38,46]),sh=pick([84,94]);
      p=[[60,60-sh/2],[60+sw/2,60+sh/2],[60-sw/2,60+sh/2]];
    }else{
      var ax=pick([42,52,60,70,78]),bw2=pick([84,94,104]),th2=pick([72,82,92]);
      p=[[ax,60-th2/2],[60+bw2/2,60+th2/2],[60-bw2/2,60+th2/2]];
    }
    var points=p.map(function(pt){return r1(pt[0])+','+r1(pt[1]);}).join(' ');
    var edgeTicks={equilateral:[1,1,1],isosceles:[1,0,1],square:[1,1,1,1],rhombus:[1,1,1,1]}[id];
    var edgeArrows={rectangle:[1,2,1,2],parallelogram:[1,2,1,2],trapezoid:[1,0,1,0]}[id];
    if(edgeTicks||edgeArrows)marks+=edgeMarks(p,edgeTicks,edgeArrows);
    var extra=label?'<text x="10" y="17" text-anchor="middle" class="geo-letter">'+label+'</text>':'';
    return '<svg class="geo-svg" viewBox="0 0 120 120" role="img" aria-label="圖形"><g transform="rotate('+(rotate||0)+' 60 60)"><polygon points="'+points+'" class="geo-shape"/>'+marks+'</g>'+extra+'</svg>';
  }
  /* 非三角形干擾圖：未閉合／曲邊／平行／相交，參數變化但性質不變。 */
  function customVar(kind){
    var inner='';
    if(kind==='open'){
      var ax=pick([50,60,70]);
      inner='<path d="M'+ax+' 15 L110 95 L82 95 M44 95 L10 95 L'+ax+' 15" class="geo-line"/><circle cx="63" cy="95" r="4" class="geo-gap"/>';
    }else if(kind==='curved'){
      inner=pick(['<path d="M60 15 Q112 60 105 95 L15 95 Q8 55 60 15 Z" class="geo-shape"/>',
                  '<path d="M50 12 Q105 55 100 98 L20 98 Q12 50 50 12 Z" class="geo-shape"/>',
                  '<path d="M70 18 Q115 65 108 92 L12 92 Q20 45 70 18 Z" class="geo-shape"/>']);
    }else if(kind==='curvedQuad'){
      inner=pick(['<path d="M25 30 Q60 10 95 30 Q110 60 95 90 Q60 110 25 90 Q10 60 25 30 Z" class="geo-shape"/>',
                  '<path d="M30 22 Q62 6 92 24 Q108 58 90 94 Q58 108 28 92 Q12 56 30 22 Z" class="geo-shape"/>']);
    }else if(kind==='oneCurve'){
      inner=pick(['<path d="M20 95 L100 95 L100 35 Q60 5 20 35 Z" class="geo-shape"/>',
                  '<path d="M15 92 L105 92 L105 42 Q60 10 15 42 Z" class="geo-shape"/>']);
    }else if(kind==='parallel'){
      /* 平行線也標相同箭頭記號，與示範的平行記號一致。 */
      var ori=pick(['h','h','v','d']),segs;
      if(ori==='h'){var y1=pick([30,38]),gap=pick([36,44]);segs=[[15,y1,105,y1],[15,y1+gap,105,y1+gap]];}
      else if(ori==='v'){var x1=pick([32,40]),gap2=pick([36,44]);segs=[[x1,15,x1,105],[x1+gap2,15,x1+gap2,105]];}
      else segs=pick([[[15,85,75,25],[45,95,105,35]],[[20,95,85,30],[40,105,105,40]]]);
      inner=segs.map(function(sg){
        var mx=(sg[0]+sg[2])/2,my=(sg[1]+sg[3])/2;
        var dx=sg[2]-sg[0],dy=sg[3]-sg[1],len=Math.sqrt(dx*dx+dy*dy),ux=dx/len,uy=dy/len,nx=-uy,ny=ux;
        return '<path d="M'+sg[0]+' '+sg[1]+' L'+sg[2]+' '+sg[3]+'" class="geo-line"/>'
          +'<path d="M'+r1(mx-ux*5+nx*6)+' '+r1(my-uy*5+ny*6)+' L'+r1(mx+ux*7)+' '+r1(my+uy*7)+' L'+r1(mx-ux*5-nx*6)+' '+r1(my-uy*5-ny*6)+'" class="geo-edge-mark"/>';
      }).join('');
    }else if(kind==='cross'){
      inner=pick(['<path d="M15 20 L105 100 M15 100 L105 20" class="geo-line"/>',
                  '<path d="M25 15 L95 105 M15 85 L105 25" class="geo-line"/>']);
    }else{
      var uy=pick([28,36]),drop=pick([22,30]);
      inner='<path d="M15 95 L105 95 M20 '+uy+' L100 '+(uy+drop)+'" class="geo-line"/>';
    }
    return '<svg class="geo-svg" viewBox="0 0 120 120" role="img" aria-label="圖形">'+inner+'</svg>';
  }
  /* 周長／面積圖：長寬只標在圖形邊上，圖形大小依數字比例縮放。 */
  function labeledRect(l,w,opts){
    opts=opts||{};
    var scale=Math.min(92/l,66/w),W=r1(l*scale),H=r1(w*scale);
    var x=r1(70-W/2),y=r1(60-H/2);
    var top=opts.topLabel!==undefined?opts.topLabel:l;
    var side=opts.sideLabel!==undefined?opts.sideLabel:w;
    var inner='<rect x="'+x+'" y="'+y+'" width="'+W+'" height="'+H+'" class="geo-shape"/>'
      +rightMarks(x,y,r1(x+W),r1(y+H));
    if(opts.diagonal)inner+='<path d="M'+x+' '+y+' L'+r1(x+W)+' '+r1(y+H)+'" class="geo-dash"/>';
    inner+='<text x="70" y="64" text-anchor="middle" class="geo-text geo-right-label">直角</text>';
    inner+='<text x="70" y="'+r1(y-5)+'" text-anchor="middle" class="geo-text">'+top+'</text>'
      +'<text x="70" y="'+r1(y+H+14)+'" text-anchor="middle" class="geo-text">'+top+'</text>'
      +'<text x="'+r1(x-9)+'" y="64" text-anchor="middle" class="geo-text">'+side+'</text>'
      +'<text x="'+r1(x+W+9)+'" y="64" text-anchor="middle" class="geo-text">'+side+'</text>';
    return svg(inner);
  }
  function labeledSquare(s,unknown){
    var px=Math.min(78,42+s*3),x=r1(70-px/2),y=r1(62-px/2);
    var lab=unknown?'?':s;
    return svg('<rect x="'+x+'" y="'+y+'" width="'+px+'" height="'+px+'" class="geo-shape"/>'
      +rightMarks(x,y,r1(x+px),r1(y+px))
      +'<text x="70" y="66" text-anchor="middle" class="geo-text geo-right-label">直角</text>'
      +'<text x="70" y="'+r1(y-5)+'" text-anchor="middle" class="geo-text">'+lab+'</text>'
      +'<text x="70" y="'+r1(y+px+14)+'" text-anchor="middle" class="geo-text">'+lab+'</text>'
      +'<text x="'+r1(x-9)+'" y="66" text-anchor="middle" class="geo-text">'+lab+'</text>'
      +'<text x="'+r1(x+px+9)+'" y="66" text-anchor="middle" class="geo-text">'+lab+'</text>');
  }
  /* 三角形依三邊標示長度等比例繪製：標示較長的邊，畫出來也較長。
     sides = [左邊, 右邊, 底邊]，頂點座標由三邊長度算出。 */
  function labeledTriangle(sides,baseOnly,letter){
    var left=sides[0],right=sides[1],base=sides[2];
    var ax=(left*left-right*right+base*base)/(2*base);
    var h=Math.sqrt(Math.max(0.01,left*left-ax*ax));
    var minU=Math.min(0,ax),maxU=Math.max(base,ax);
    var scale=Math.min(92/(maxU-minU),78/h);
    function X(u){return r1(70+(u-(minU+maxU)/2)*scale);}
    var apexX=X(ax),apexY=r1(94-h*scale),baseL=X(0),baseR=X(base);
    var inner='<polygon points="'+apexX+','+apexY+' '+baseR+',94 '+baseL+',94" class="geo-shape"/>'
      +'<text x="70" y="112" text-anchor="middle" class="geo-text">'+base+'</text>';
    if(letter)inner+='<text x="10" y="17" text-anchor="middle" class="geo-letter">'+letter+'</text>';
    /* 一樣長的邊標相同短線記號，與示範一致（數字仍標在每邊旁邊）。 */
    var dupVals=[];
    sides.forEach(function(v){if(sides.indexOf(v)!==sides.lastIndexOf(v)&&dupVals.indexOf(v)<0)dupVals.push(v);});
    if(dupVals.length){
      var triPts=[[baseL,94],[apexX,apexY],[baseR,94]];
      var sideTicks=sides.map(function(v){var i=dupVals.indexOf(v);return i<0?0:i+1;});
      inner+=edgeMarks(triPts,[sideTicks[0],sideTicks[1],sideTicks[2]],null);
    }
    if(!baseOnly){
      var labelY=r1((apexY+94)/2+4);
      inner+='<text x="'+r1(Math.max(8,(apexX+baseL)/2-13))+'" y="'+labelY+'" text-anchor="middle" class="geo-text">'+left+'</text>'
        +'<text x="'+r1(Math.min(132,(apexX+baseR)/2+13))+'" y="'+labelY+'" text-anchor="middle" class="geo-text">'+right+'</text>';
    }
    return svg(inner);
  }
  /* 長方形與正方形並排比較圖，尺寸標在各自圖上，兩圖共用同一比例尺，
     圖形大小與標示長度一致，不會標示較小卻畫得較大。 */
  function compareFigure(l,w,s){
    var k=Math.min(56/l,52/w,50/s);
    var rw=r1(l*k),rh=r1(w*k),rx=r1(37-rw/2),ry=r1(62-rh/2);
    var ss=r1(s*k),sx=r1(110-ss/2),sy=r1(62-ss/2);
    var rectFont=rh<18?' style="font-size:'+Math.max(7,Math.floor(rh-2))+'px"':'';
    return svg('<rect x="'+rx+'" y="'+ry+'" width="'+rw+'" height="'+rh+'" class="geo-shape"/>'
      +rightMarks(rx,ry,r1(rx+rw),r1(ry+rh))
      +'<text x="37" y="66" text-anchor="middle" class="geo-text"'+rectFont+'>直角</text>'
      +'<text x="37" y="'+r1(ry-5)+'" text-anchor="middle" class="geo-text">'+l+'</text>'
      +'<text x="'+r1(rx+rw+8)+'" y="66" text-anchor="middle" class="geo-text">'+w+'</text>'
      +'<rect x="'+sx+'" y="'+sy+'" width="'+ss+'" height="'+ss+'" class="geo-shape"/>'
      +rightMarks(sx,sy,r1(sx+ss),r1(sy+ss))
      +'<text x="110" y="66" text-anchor="middle" class="geo-text geo-right-label">直角</text>'
      +'<text x="110" y="'+r1(sy-5)+'" text-anchor="middle" class="geo-text">'+s+'</text>');
  }
  /* 對稱一半圖：右邊選項與左邊同高同寬才是鏡像，錯誤選項尺寸或位置不同。 */
  function halfVar(kind,W,H){
    var top=r1(60-H/2),bottom=r1(60+H/2);
    if(kind==='leftTriangle')return svg('<polygon points="70,'+top+' 70,'+bottom+' '+(70-W)+','+bottom+'" class="geo-shape"/><path d="M70 5 L70 115" class="geo-axis"/>');
    if(kind==='rightTriangle')return svg('<polygon points="70,'+top+' '+(70+W)+','+bottom+' 70,'+bottom+'" class="geo-shape"/>');
    if(kind==='wrongTriangle')return svg('<polygon points="'+(70+Math.round(W*0.6))+','+top+' '+(70+W)+','+bottom+' 70,'+bottom+'" class="geo-shape"/>');
    if(kind==='leftRect')return svg('<rect x="'+(70-W)+'" y="'+top+'" width="'+W+'" height="'+H+'" class="geo-shape"/>'
      +rightMarks(70-W,top,70,bottom)+'<text x="'+(70-W/2)+'" y="64" text-anchor="middle" class="geo-text geo-right-label">直角</text>'
      +'<path d="M70 5 L70 115" class="geo-axis"/>');
    if(kind==='rightRect')return svg('<rect x="70" y="'+top+'" width="'+W+'" height="'+H+'" class="geo-shape"/>'
      +rightMarks(70,top,70+W,bottom)+'<text x="'+(70+W/2)+'" y="64" text-anchor="middle" class="geo-text geo-right-label">直角</text>');
    return svg('<rect x="70" y="'+r1(top+H*0.3)+'" width="'+W+'" height="'+r1(H*0.7)+'" class="geo-shape"/>'
      +rightMarks(70,r1(top+H*0.3),70+W,bottom)+'<text x="'+(70+W/2)+'" y="'+r1(top+H*0.65+4)+'" text-anchor="middle" class="geo-text geo-right-label">直角</text>');
  }
  function emojiFigure(e){
    var inner='';
    if(e==='butterfly')inner='<ellipse cx="42" cy="42" rx="26" ry="20" class="geo-shape"/><ellipse cx="98" cy="42" rx="26" ry="20" class="geo-shape"/><ellipse cx="46" cy="82" rx="20" ry="16" class="geo-shape-alt"/><ellipse cx="94" cy="82" rx="20" ry="16" class="geo-shape-alt"/><rect x="66" y="26" width="8" height="68" rx="4" class="geo-body"/><path d="M68 28 Q54 10 42 12 M72 28 Q86 10 98 12" class="geo-line"/>';
    else if(e==='leaf')inner='<path d="M36 96 Q30 40 104 22 Q108 88 48 102 Q40 102 36 96 Z" class="geo-shape"/><path d="M40 98 Q70 62 100 28" class="geo-line"/>';
    else if(e==='shoe')inner='<path d="M24 84 L24 52 Q52 52 72 70 L116 78 L116 92 L24 92 Z" class="geo-shape"/><path d="M24 84 L116 84" class="geo-line"/>';
    else if(e==='key')inner='<circle cx="44" cy="60" r="24" class="geo-shape"/><path d="M64 60 L118 60 M102 60 L102 80 M118 60 L118 86" class="geo-line"/>';
    else if(e==='car')inner='<path d="M18 82 L26 56 L52 52 L66 34 L96 34 L108 52 L122 58 L122 82 Z" class="geo-shape"/><circle cx="42" cy="86" r="11" class="geo-body"/><circle cx="100" cy="86" r="11" class="geo-body"/>';
    else inner='<path d="M30 92 Q18 60 44 48 Q40 24 66 20 Q92 24 88 48 Q114 60 102 92 Q66 106 30 92 Z" class="geo-shape"/><circle cx="66" cy="62" r="14" class="geo-cell"/>';
    return svg(inner);
  }
  function letterFigure(letter){
    return svg('<text x="70" y="88" text-anchor="middle" class="geo-big-letter">'+letter+'</text>');
  }
  /* 示範圖：邊長數字標在邊外側；等長記號（短線）／平行記號（箭頭）標在邊上，
     記號相同表示一樣長／互相平行。正方形／長方形另標四個直角記號與「直角」。
     圖形大小依標示數字等比例繪製（座標已逐邊核對）。 */
  function demoFigure(points,labels,ticks,arrows,opts){
    opts=opts||{};
    var cx=0,cy=0;
    points.forEach(function(p){cx+=p[0];cy+=p[1];});
    cx/=points.length;cy/=points.length;
    var inner='<polygon points="'+points.map(function(p){return p[0]+','+p[1];}).join(' ')+'" class="geo-shape"/>';
    var marks='';
    points.forEach(function(a,idx){
      var b=points[(idx+1)%points.length];
      var mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;
      var dx=b[0]-a[0],dy=b[1]-a[1],len=Math.sqrt(dx*dx+dy*dy);
      var ux=dx/len,uy=dy/len,nx=-uy,ny=ux;
      if((mx-cx)*nx+(my-cy)*ny<0){nx=-nx;ny=-ny;}
      if(labels&&labels[idx]!=='')inner+='<text x="'+r1(mx+nx*11)+'" y="'+r1(my+ny*11+4)+'" text-anchor="middle" class="geo-text">'+labels[idx]+'</text>';
      var t=ticks?ticks[idx]:0,k,off,px,py;
      for(k=0;k<t;k++){
        off=(k-(t-1)/2)*7;px=mx+ux*off;py=my+uy*off;
        marks+='<path d="M'+r1(px-nx*5)+' '+r1(py-ny*5)+' L'+r1(px+nx*5)+' '+r1(py+ny*5)+'" style="stroke:#5b21b6;stroke-width:2.5;fill:none"/>';
      }
      var ar=arrows?arrows[idx]:0;
      /* 平行邊的箭頭朝同一方向，比較容易看出是同一組。 */
      var ax=ux,ay=uy,anx=nx,any=ny;
      if(ax<0||(ax===0&&ay<0)){ax=-ax;ay=-ay;anx=-anx;any=-any;}
      for(k=0;k<ar;k++){
        off=(k-(ar-1)/2)*13;px=mx+ax*off;py=my+ay*off;
        marks+='<path d="M'+r1(px-ax*4+anx*5)+' '+r1(py-ay*4+any*5)+' L'+r1(px+ax*6)+' '+r1(py+ay*6)+' L'+r1(px-ax*4-anx*5)+' '+r1(py-ay*4-any*5)+'" style="stroke:#5b21b6;stroke-width:2.5;fill:none"/>';
      }
    });
    if(opts.rightAngles){
      var xs=points.map(function(p){return p[0];}),ys=points.map(function(p){return p[1];});
      inner+=rightMarks(Math.min.apply(null,xs),Math.min.apply(null,ys),Math.max.apply(null,xs),Math.max.apply(null,ys));
      inner+='<text x="'+r1(cx)+'" y="'+r1(cy+4)+'" text-anchor="middle" class="geo-text geo-right-label">直角</text>';
    }
    return svg(inner+marks);
  }
  /* 示範卡：[按鈕名稱, 圖, 圖下說明（看圖判斷）, 下方說明（定義＋一步計算）]，
     圖下與下方不再重複同一句；長寬只標在圖上，算式寫在說明裡。 */
  function demosFor(level){
    var data={
      1:[
        ['三條直線',shape('triangle'),'數一數：有 3 條直直的邊。','三角形由三條直直的邊組成。'],
        ['三個尖點',svg('<polygon points="70,14 114,98 26,98" class="geo-shape"/><circle cx="70" cy="14" r="6" class="geo-vertex"/><circle cx="114" cy="98" r="6" class="geo-vertex"/><circle cx="26" cy="98" r="6" class="geo-vertex"/>'),'紫色圓點是尖點，數一數有 3 個。','邊相遇的尖點叫做頂點。三角形有 3 個頂點，胖瘦不同還是三角形。'],
        ['邊連起來',shape('triangle'),'三邊頭尾連起來，沒有缺口。','邊全部連起來的圖形叫做閉合圖形。三角形是閉合圖形。'],
        ['不是三角形',svg('<path d="M38 18 L66 78 L52 78 M34 78 L12 78 L38 18" class="geo-line"/><text x="38" y="104" text-anchor="middle" class="geo-cross">✕ 有缺口</text><path d="M102 18 Q128 52 122 78 L84 78 Q78 48 102 18 Z" class="geo-shape"/><text x="103" y="104" text-anchor="middle" class="geo-cross">✕ 邊是彎的</text>'),'左邊有缺口，右邊邊是彎的。','這兩個都不是三角形：三角形要三條直直的邊，全部連起來。']
      ],
      2:[
        ['等邊三角形',demoFigure([[70,20],[112,93],[28,93]],[6,6,6],[1,1,1],null),
          '三邊都是 6，短線記號都一樣。','判斷：三邊一樣長 → 等邊三角形。'],
        ['等腰三角形',demoFigure([[70,18],[106,94],[34,94]],[7,6,7],[1,0,1],null),
          '兩邊都是 7（記號相同），底邊 6 不一樣。','判斷：有兩邊一樣長 → 等腰三角形。'],
        ['不等邊三角形',labeledTriangle([6,8,9]),
          '三邊是 6、8、9，都不一樣長。','判斷：三邊都不一樣長 → 不等邊三角形。'],
        ['不是等腰',labeledTriangle([7,8,6]),
          '看起來差不多，但三邊是 7、8、6。','判斷要看邊長數字：沒有兩邊一樣長 → 不是等腰三角形。']
      ],
      3:[
        ['什麼是平行',customVar('parallel'),'兩條線距離一直一樣，怎麼延長都不會相交。','這叫做平行。箭頭記號相同，表示互相平行。'],
        ['四條邊',shape('quadrilateral'),'數一數：4 條邊、4 個尖點。','四邊形有四條邊、四個頂點；面對面的邊叫做對邊。'],
        ['平行四邊形',demoFigure([[48,36],[120,36],[93,72],[21,72]],[8,5,8,5],null,[1,2,1,2]),
          '箭頭記號相同的是平行邊：上下一組、左右一組。','兩組對邊都平行 → 平行四邊形；對邊一樣長，8 和 8、5 和 5。'],
        ['梯形',demoFigure([[48,32],[88,32],[124,80],[34,80]],[4,6,9,5],null,[1,0,1,0]),
          '只有上下兩邊有相同箭頭，左右兩邊不平行。','只有一組對邊平行 → 梯形。'],
        ['長方形',demoFigure([[30,35],[110,35],[110,85],[30,85]],[8,5,8,5],null,[1,2,1,2],{rightAngles:true}),
          '對邊一樣長（8 和 8、5 和 5），四個角都是直角。','兩組對邊平行又一樣長、四角直角 → 長方形。'],
        ['菱形',demoFigure([[70,14],[106,62],[70,110],[34,62]],[6,6,6,6],[1,1,1,1],null),
          '四邊都是 6，短線記號都一樣，角上沒有紅色直角記號。','四邊一樣長、沒有直角 → 菱形；它也是兩組對邊平行的四邊形。']
      ],
      4:[
        ['正方形',demoFigure([[40,30],[100,30],[100,90],[40,90]],[6,6,6,6],[1,1,1,1],null,{rightAngles:true}),
          '四邊都是 6，四個角都是直角。','四邊一樣長、四角直角 → 正方形。'],
        ['長方形',demoFigure([[29.5,42],[110.5,42],[110.5,78],[29.5,78]],[9,4,9,4],null,[1,2,1,2],{rightAngles:true}),
          '對邊一樣長、四角直角，但 9 和 4 不一樣長。','符合長方形條件 → 長方形；四邊不全一樣長，所以不是正方形。'],
        ['正方形也是長方形',demoFigure([[45,35],[95,35],[95,85],[45,85]],[5,5,5,5],null,[1,2,1,2],{rightAngles:true}),
          '長方形的條件：對邊一樣長 ✓ 四角直角 ✓ 正方形全符合。','像大盒子也是盒子：正方形符合長方形全部條件，所以正方形也是長方形。但長方形不一定是正方形。'],
        ['菱形',demoFigure([[70,16],[103,60],[70,104],[37,60]],[5,5,5,5],[1,1,1,1],null),
          '四邊都是 5，角上沒有紅色直角記號。','四邊一樣長、沒有直角 → 菱形，不是正方形。'],
        ['平行四邊形',demoFigure([[50,30],[120,30],[84,78],[14,78]],[7,6,7,6],null,[1,2,1,2]),
          '箭頭記號相同的是平行邊，共有兩組。','兩組對邊都平行 → 平行四邊形；對邊一樣長，7 和 7、6 和 6。'],
        ['梯形',demoFigure([[45,32],[95,32],[125,80],[15,80]],[5,6,11,6],null,[1,0,1,0]),
          '只有上下兩邊有相同箭頭，左右兩邊不平行。','只有一組對邊平行 → 梯形，不是平行四邊形。']
      ],
      5:[
        ['周長',labeledRect(7,4),'沿著外框繞一圈，把四邊加起來。','7＋4＋7＋4＝22，周長是 22 公分。'],
        ['長方形',labeledRect(8,5),'長方形對邊一樣長，長和寬各有兩條。','周長＝（長＋寬）×2＝（8＋5）×2＝26 公分。'],
        ['正方形',labeledSquare(7),'正方形四邊一樣長。','周長＝邊長×4＝7×4＝28 公分。'],
        ['三角形',labeledTriangle([5,6,8]),'三角形的三邊都加起來。','周長＝5＋6＋8＝19 公分。'],
        ['等邊三角形',labeledTriangle([6,6,6]),'等邊三角形三邊一樣長。','周長＝6×3＝18 公分。']
      ],
      6:[
        ['面積',gridShape(4,3),'一排 4 格，有 3 排。','面積＝4×3＝12 平方公分。'],
        ['長方形',labeledRect(8,5),'面積是圖形占多大地方。','長方形面積＝長×寬＝8×5＝40 平方公分。'],
        ['正方形',labeledSquare(6),'正方形四邊一樣長。','面積＝邊長×邊長＝6×6＝36 平方公分。'],
        ['三角形一半',labeledRect(8,6,{diagonal:true}),'斜線把長方形分成兩個一樣大的三角形。','長方形面積 8×6＝48，一個三角形是 48÷2＝24 平方公分。']
      ],
      7:[
        ['L形面積',lShape(6,6,3,3),'沿虛線切成上下兩塊，兩塊面積相加。','面積＝6×3＋3×3＝18＋9＝27 平方公分。'],
        ['拼合面積',svg('<polygon points="40,32 120,32 90,72" class="geo-shape"/><polygon points="40,32 90,72 10,72" class="geo-shape-alt"/><path d="M40 32 L90 72" class="geo-dash"/><text x="83" y="49" text-anchor="middle" class="geo-text">15</text><text x="47" y="63" text-anchor="middle" class="geo-text">15</text>'),
          '虛線兩邊是兩個一樣大的三角形，各 15 平方公分。','拼合後面積＝15＋15＝30 平方公分，面積相加不會消失。'],
        ['三角形面積',labeledRect(9,6,{diagonal:true}),'沿斜線切成兩個一樣大的三角形。','一個三角形面積＝9×6÷2＝27 平方公分。'],
        ['拼起來算周長',svg('<rect x="25" y="35" width="90" height="45" class="geo-shape"/>'+rightMarks(25,35,70,80)+rightMarks(70,35,115,80)+'<text x="47" y="62" text-anchor="middle" class="geo-text geo-right-label">直角</text><text x="92" y="62" text-anchor="middle" class="geo-text geo-right-label">直角</text><path d="M70 35 L70 80" class="geo-dash"/><text x="70" y="28" text-anchor="middle" class="geo-text">8</text><text x="124" y="62" text-anchor="middle" class="geo-text">4</text>'),
          '兩個正方形拼合，中間虛線在裡面，不算外框。','周長只算外框：（8＋4）×2＝24 公分。'],
        ['L形周長',lShape(7,6,3,2),'沿外框繞一圈，六條邊都加起來。','7＋4＋3＋2＋4＋6＝26，周長是 26 公分。']
      ],
      8:[
        ['對稱',svg('<polygon points="70,16 112,100 28,100" class="geo-shape"/><path d="M70 6 L70 110" class="geo-axis"/>'),'等腰三角形沿虛線對摺，兩邊完全重合。','虛線叫做對稱軸，這是線對稱圖形。'],
        ['正方形',axisShape('square','vhd'),'上下、左右和兩條斜線都能對摺重合。','數虛線有 4 條，正方形有 4 條對稱軸。'],
        ['長方形',axisShape('rectangle','vh'),'上下、左右對摺能重合，斜線對摺不行。','長方形有 2 條對稱軸。'],
        ['等邊三角形',axisShape('equilateral','e'),'每個頂點到對邊中點都能對摺重合。','等邊三角形有 3 條對稱軸。'],
        ['不是對稱',svg('<polygon points="40,32 130,32 100,88 10,88" class="geo-shape"/>'),'圖中這種一般平行四邊形，不管沿哪條線對摺，兩邊都不能完全重合。','一般平行四邊形沒有對稱軸，不是線對稱圖形；長方形、正方形、菱形是特別的平行四邊形，它們有對稱軸。'],
        ['補另一半',svg('<polygon points="70,16 70,100 28,100" class="geo-shape"/><polygon points="70,16 112,100 70,100" class="geo-dash"/><path d="M70 6 L70 110" class="geo-axis"/>'),'左邊是半個等腰三角形，右邊虛線是照鏡子補上的另一半。','補另一半時，離對稱軸多遠，另一邊也要多遠，大小一樣。']
      ]
    };
    return data[level].map(function(d){
      return {label:d[0],visual:stage(d[1],d[2],'先看看'),text:d[3]};
    });
  }
  function generateLevel1(){
    var triKinds=['triangle','skinny','isosceles','equilateral','scalene'];
    var quadKinds=['quadrilateral','rectangle','trapezoid','parallelogram'];
    return [
      q('三角形由幾條直線組成？',stage(varShape(pick(triKinds),pick([0,0,30,150])),'數一數直直的邊。'),'3 條',
        options('3 條',pickN(['2 條','4 條','5 條','6 條'],3)),'對了！三角形由三條直線組成。','沿著圖形外框數直直的邊，一條一條數。'),
      q('這個圖形有幾條邊？',stage(varShape(pick(triKinds),pick([25,80,120,200])),'轉一個方向，還是同一個圖形。'),'3 條',
        options('3 條',pickN(['2 條','4 條','5 條','6 條'],3)),'對了！它有三條邊。','轉方向不會多一條邊，沿外框慢慢數。'),
      q('哪一個圖形的邊全是直線？',promptStage('看邊是直的還是彎的。'),'triangle',
        pictureOptions([['triangle',varShape(pick(triKinds),pick([0,40,180]))],['curved',customVar('curved')],['curvedQuad',customVar('curvedQuad')],['oneCurve',customVar('oneCurve')]]),
        '對了！三角形的邊全是直線。','逐邊看：有一邊彎彎的就不算全是直線。'),
      q('三角形有幾個尖點（頂點）？',stage(varShape(pick(triKinds),pick([0,0,60])),'頂點是邊相遇的尖點。'),'3 個',
        options('3 個',pickN(['2 個','4 個','5 個','6 個'],3)),'對了！三角形有三個頂點。','頂點是邊相遇的尖點，數尖點不是數邊。'),
      q('這個圖形有幾個尖點（頂點）？',stage(varShape(pick(triKinds),pick([90,120,210,300])),'慢慢數尖點。'),'3 個',
        options('3 個',pickN(['1 個','4 個','5 個','6 個'],3)),'對了！它有三個頂點。','慢慢數每個尖點，轉方向尖點不會變多。'),
      q('哪一個是閉合圖形（邊全部連起來）？',promptStage('邊要全部連起來。'),'triangle',
        pictureOptions([['triangle',varShape(pick(triKinds),pick([0,70,180]))],['open',customVar('open')],['cross',customVar('cross')],['lines',customVar('parallel')]]),
        '對了！三角形是閉合圖形。','找邊全部連起來、沒有缺口的圖。'),
      q('這個圖形為什麼不是三角形？',stage(customVar('open'),'看邊有沒有連起來。'),'它沒有閉合',
        options('它沒有閉合',pickN(['它太大了','它轉了方向','它有三條邊','它太小了'],3),true),'對了！沒有閉合就不是三角形。','看邊的頭尾有沒有連起來，中間有缺口就不閉合。'),
      q('哪一個是真正的三角形？',promptStage('要三條直線、邊連起來。'),'skinny',
        pictureOptions([['skinny',varShape('skinny',pick([0,40,130]))],['open',customVar('open')],['curved',customVar('curved')],['quad',varShape(pick(quadKinds))]]),
        '對了！這是真正的三角形。','三角形要三條直線、全部連起來，缺一不可。'),
      q('這個圖形不能叫三角形，是因為什麼？',stage(customVar('curved'),'看一看它的邊。'),'它的邊是彎的，不是直線',
        options('它的邊是彎的，不是直線',pickN(['它太大了','它轉了方向','它沒有閉合','它有四條邊'],3),true),
        '對了！三角形的邊要是直線，彎的邊不行。','看它的邊是直的還是彎的，彎邊不是三角形。'),
      q('哪一個不是三角形？',promptStage('找違反條件的圖形。'),'quad',
        pictureOptions([['quad',varShape(pick(quadKinds))]].concat(pickN(triKinds,3).map(function(id){return[id,varShape(id,pick([0,50,160]))];}))),
        '對了！四邊形不是三角形。','數每個圖的邊：不是三條邊的就不是三角形。'),
      q('三角形是什麼樣的圖形？',promptStage('想一想三個條件。'),'三條直線組成的閉合圖形',
        options('三條直線組成的閉合圖形',pickN(['三條曲線組成的圖形','四條直線組成的圖形','沒有閉合的圖形','兩條直線組成的圖形'],3),true),
        '對了！三角形由三條直線組成，是閉合圖形。','記住三個條件：三條、直線、閉合。'),
      q('哪一句是對的？',promptStage('想一想三角形的特性。'),'三角形有三條邊和三個頂點',
        options('三角形有三條邊和三個頂點',pickN(['三角形有四條邊','三角形可以不閉合','三角形的邊可以是曲線','三角形有兩個頂點'],3),true),
        '對了！三角形有三條邊和三個頂點。','三角形邊和頂點一樣多，都是三個。')
    ];
  }
  /* G2 分類題：數字標在三邊旁邊、等長邊短線記號相同，圖下不寫洩答標籤。 */
  function classifyQ(id,triple,wrongs){
    var hint=id==='equilateral'?'數一數：三邊數字都一樣，才是等邊三角形。'
      :id==='isosceles'?'找兩邊數字一樣、第三邊不一樣的圖。'
      :'三邊數字要全部不一樣，才是不等邊三角形。';
    return q('這個三角形是什麼三角形？',
      stage(labeledTriangle(triple),'看三邊上的數字，有幾邊一樣長？'),SHAPES[id].name,
      options(SHAPES[id].name,wrongs),'對了！這是'+SHAPES[id].name+'。',hint);
  }
  function sideTextQ(triple,answer,wrongs,feedback){
    var hint=answer==='等邊三角形'?'把三邊數字兩兩比：都一樣才是等邊。'
      :answer==='等腰三角形'?'找兩邊數字一樣、第三邊不一樣的圖。'
      :'三邊數字全部不一樣，才是不等邊三角形。';
    return q('看圖上三邊的數字，這是什麼三角形？',
      stage(labeledTriangle(triple),'短線記號相同表示一樣長，再對照數字。'),answer,
      options(answer,wrongs),feedback,hint);
  }
  /* G2 三個三角形並排圖：每圖數字標邊上，只用 A、B、C 分辨是哪一個。 */
  function triRow(items){
    return '<div class="geo-row">'+items.map(function(item){
      return labeledTriangle(item[0],false,item[1]||'');
    }).join('')+'</div>';
  }
  function generateLevel2(){
    var used={};
    function tripleFor(name){
      return name==='等邊'?freshTriple(used,eqTriple)
        :name==='等腰'?freshTriple(used,isoTriple):freshTriple(used,scaleneTriple);
    }
    var types=[{name:'等邊',desc:'三邊一樣長'},{name:'等腰',desc:'兩邊一樣長'},{name:'不等邊',desc:'三邊都不同'}];
    var order=CR.shuffle(types.slice());
    function permText(list){return 'A '+list[0].desc+'，B '+list[1].desc+'，C '+list[2].desc;}
    var allPerms=[];
    [0,1,2].forEach(function(i){[0,1,2].forEach(function(j){[0,1,2].forEach(function(k){
      if(i!==j&&j!==k&&i!==k)allPerms.push(permText([types[i],types[j],types[k]]));
    });});});
    var correctPerm=permText(order);
    var rowTriples=order.map(function(t){return tripleFor(t.name);});
    var stmtTriples=[tripleFor('等邊'),tripleFor('等腰'),tripleFor('不等邊')];
    var target=pick(['equilateral','isosceles','scalene']);
    var targetName={equilateral:'等邊',isosceles:'等腰',scalene:'不等邊'}[target];
    /* 等腰題不放等邊圖：等邊也符合「兩邊一樣長」，會雙重正確。 */
    var distractorIds=target==='isosceles'?['scalene']
      :['equilateral','isosceles','scalene'].filter(function(id){return id!==target;});
    var targetWrong=distractorIds.map(function(id){
      return [id,labeledTriangle(tripleFor({equilateral:'等邊',isosceles:'等腰',scalene:'不等邊'}[id]))];
    }).concat(target==='isosceles'
      ?[['quad',varShape('quadrilateral')],['trap',varShape('trapezoid')]]
      :[['quad',varShape(pick(['quadrilateral','trapezoid']))]]);
    var statement=pick([
      ['等邊三角形三邊一樣長',['不等邊三角形三邊一樣長','等腰三角形三邊都不同','三角形只有一種']],
      ['等腰三角形有兩邊一樣長',['等邊三角形三邊都不同','不等邊三角形兩邊一樣長','三角形只有一種']],
      ['不等邊三角形三邊都不同',['等邊三角形三邊都不同','等腰三角形三邊一樣長','三角形只有一種']]
    ]);
    return [
      classifyQ('equilateral',tripleFor('等邊'),['不等邊三角形','梯形','四邊形']),
      classifyQ('equilateral',tripleFor('等邊'),['不等邊三角形','菱形','梯形']),
      classifyQ('isosceles',tripleFor('等腰'),['不等邊三角形','等邊三角形','梯形']),
      classifyQ('isosceles',tripleFor('等腰'),['不等邊三角形','等邊三角形','梯形']),
      classifyQ('scalene',tripleFor('不等邊'),['等邊三角形','等腰三角形','梯形']),
      classifyQ('scalene',tripleFor('不等邊'),['等邊三角形','等腰三角形','梯形']),
      sideTextQ(tripleFor('等邊'),'等邊三角形',['不等邊三角形','梯形','四邊形'],'對了！三邊一樣長是等邊三角形。'),
      sideTextQ(tripleFor('等腰'),'等腰三角形',['不等邊三角形','等邊三角形','梯形'],'對了！兩邊一樣長是等腰三角形。'),
      sideTextQ(tripleFor('不等邊'),'不等邊三角形',['等邊三角形','等腰三角形','梯形'],'對了！三邊都不一樣長是不等邊三角形。'),
      q('A 是'+order[0].name+'、B 是'+order[1].name+'、C 是'+order[2].name+'，哪一個順序對？',
        stage(triRow(rowTriples.map(function(tr,i){return [tr,'ABC'[i]];})),
          '看 A、B、C 每邊上的數字，數有幾邊一樣長。'),correctPerm,
        options(correctPerm,pickN(allPerms.filter(function(t){return t!==correctPerm;}),3),true),
        '對了！等邊三邊一樣長，等腰兩邊一樣長，不等邊三邊都不同。',
        '先看 A 的三邊數字，再看 B、C，一個一個對。'),
      q('哪一個是'+SHAPES[target].name+'？',promptStage('看選項每邊上的數字，有幾邊一樣長。'),target,
        pictureOptions([[target,labeledTriangle(tripleFor(targetName))]].concat(targetWrong)),
        '對了！這是'+SHAPES[target].name+'。',
        target==='equilateral'?'找三邊數字都一樣的三角形。'
          :target==='isosceles'?'找兩邊數字一樣、第三邊不一樣的三角形。'
          :'找三邊數字全部不一樣的三角形。'),
      q('哪一句是對的？',
        stage(triRow(stmtTriples.map(function(tr,i){return [tr,'ABC'[i]];})),
          '三種三角形看邊上數字分類。'),statement[0],
        options(statement[0],statement[1],true),'對了！'+statement[0]+'。',
        '對照圖上數字：等邊三邊一樣，等腰兩邊一樣，不等邊全不同。')
    ];
  }
  function generateLevel3(){
    var quadKinds=['quadrilateral','parallelogram','trapezoid','rectangle','rhombus','square'];
    var twoGroups=pick(['parallelogram','rectangle','square','rhombus']);
    var statement=pick([
      ['平行線不會相交',['平行線一定相交','對邊就是鄰邊','四邊形有三條邊'],'parallel'],
      ['四邊形有四條邊和四個頂點',['四邊形有三條邊','平行線一定相交','對邊就是鄰邊'],'quadrilateral'],
      ['梯形只有一組對邊平行',['梯形有兩組對邊平行','四邊形有三條邊','平行線一定相交'],'trapezoid']
    ]);
    var statementFig=statement[2]==='parallel'
      ?stage(customVar('parallel'),'箭頭記號相同的兩條線互相平行。')
      :stage(varShape(statement[2]),'箭頭記號相同的是平行邊。');
    return [
      q('四邊形有幾條邊？',stage(varShape(pick(quadKinds)),'沿著外框慢慢數邊。'),'4 條',
        options('4 條',pickN(['3 條','5 條','6 條','8 條'],3)),'對了！四邊形有四條邊。',
        '從一個頂點開始，沿外框數到回到起點。'),
      q('四邊形有幾個尖點（頂點）？',stage(varShape(pick(quadKinds)),'數邊相遇的尖點。'),'4 個',
        options('4 個',pickN(['3 個','5 個','6 個','8 個'],3)),'對了！四邊形有四個頂點。',
        '頂點是兩條邊相遇的尖點，一個一個數。'),
      q('面對面的邊叫做什麼？（對邊）',stage(varShape(pick(['parallelogram','rectangle','trapezoid'])),'上下兩邊面對面，箭頭記號相同。'),'對邊',
        options('對邊',pickN(['鄰邊','斜邊','底邊','直線'],3)),'對了！面對面的邊叫做對邊。',
        '不相連、隔著圖形面對面的兩邊，叫做對邊。'),
      q('這兩條線是什麼關係？',stage(customVar('parallel'),'看兩條線的距離有沒有改變，箭頭記號相同。'),'互相平行',
        options('互相平行',pickN(['相交','重疊','彎曲','交叉'],3)),'對了！這兩條線互相平行。',
        '兩條線一直保持一樣距離、不會相交，就是平行。'),
      q('哪一個是互相平行的線？',promptStage('找箭頭記號相同、距離不變的兩條線。'),'parallel',
        pictureOptions([['parallel',customVar('parallel')],['cross',customVar('cross')],['uneven',customVar('uneven')],['open',customVar('open')]]),
        '對了！這兩條線互相平行。',
        '平行線不會相交，兩條線的距離一直一樣。'),
      q('平行四邊形有幾組對邊平行？',stage(varShape('parallelogram'),'數一數有幾組相同箭頭的對邊。'),'2 組',
        options('2 組',pickN(['1 組','3 組','0 組','4 組'],3)),'對了！平行四邊形兩組對邊都平行。',
        '箭頭記號相同的是一組平行邊，上下、左右都數。'),
      q('梯形有幾組對邊平行？',stage(varShape('trapezoid'),'數一數有幾組相同箭頭的對邊。'),'1 組',
        options('1 組',pickN(['2 組','3 組','0 組','4 組'],3)),'對了！梯形只有一組對邊平行。',
        '只有上下兩邊有相同箭頭，左右兩邊沒有。'),
      q('長方形的對邊有什麼關係？',stage(varShape('rectangle'),'看相同箭頭的對邊，也看紅色直角記號。'),'互相平行而且一樣長',
        options('互相平行而且一樣長',pickN(['相交','不一樣長','彎曲','只有一組平行'],3),true),
        '對了！長方形對邊互相平行而且一樣長。',
        '上下一組、左右一組，箭頭相同表示互相平行。'),
      q('正方形四邊有什麼關係？',stage(varShape('square'),'短線記號相同表示邊一樣長。'),'四邊一樣長',
        options('四邊一樣長',pickN(['只有兩邊一樣長','四邊都不同','沒有邊','只有三邊一樣長'],3),true),
        '對了！正方形四邊一樣長。',
        '看四邊的短線記號是不是都一樣。'),
      q('菱形四邊有什麼關係？',stage(varShape('rhombus'),'短線記號相同表示邊一樣長。'),'四邊一樣長',
        options('四邊一樣長',pickN(['只有一邊最長','四邊都不同','只有三邊','只有兩邊一樣長'],3),true),
        '對了！菱形四邊一樣長。',
        '看四邊的短線記號是不是都一樣，角上沒有直角記號。'),
      q('哪一個圖形有兩組對邊平行？',promptStage('數選項裡相同箭頭的對邊有幾組。'),twoGroups,
        pictureOptions([[twoGroups,varShape(twoGroups)]].concat(
          pickN(['trapezoid','triangle','quadrilateral','scalene'],3).map(function(id){return[id,varShape(id)];}))),
        '對了！這個圖形有兩組對邊平行。',
        '找上下、左右兩組對邊都有相同箭頭的圖。'),
      q('哪一句是對的？',statementFig,statement[0],
        options(statement[0],statement[1],true),'對了！'+statement[0]+'。',
        '想一想：平行線不相交，四邊形有四邊，梯形只有一組平行。')
    ];
  }
  function nameQuad(id,wrongs){
    var hint={square:'四邊短線記號都一樣、又有紅色直角記號，才是正方形。',
      rectangle:'對邊箭頭相同、四角直角，但相鄰兩邊不一樣長。',
      rhombus:'四邊短線記號都一樣，但角上沒有直角記號。',
      parallelogram:'兩組對邊都有相同箭頭，角上沒有直角記號。',
      trapezoid:'只有上下兩邊有相同箭頭，左右兩邊不平行。'}[id];
    return q('這個四邊形是什麼？',
      stage(varShape(id),'短線一樣長、箭頭平行、紅色是直角。'),SHAPES[id].name,
      options(SHAPES[id].name,pickN(wrongs,3)),'對了！這是'+SHAPES[id].name+'。',hint);
  }
  /* G4 三個四邊形並排圖：只用 A、B、C 分辨，記號與示範一致。 */
  function quadRow(items){
    return '<div class="geo-row">'+items.map(function(item){
      return varShape(item[0],0,item[1]||'');
    }).join('')+'</div>';
  }
  function generateLevel4(){
    var types=[{id:'square',name:'正方形',desc:'四邊一樣長'},{id:'trapezoid',name:'梯形',desc:'一組對邊平行'},{id:'parallelogram',name:'平行四邊形',desc:'兩組對邊平行'}];
    var order=CR.shuffle(types.slice());
    function permText(list){return 'A '+list[0].desc+'，B '+list[1].desc+'，C '+list[2].desc;}
    var allPerms=[];
    [0,1,2].forEach(function(i){[0,1,2].forEach(function(j){[0,1,2].forEach(function(k){
      if(i!==j&&j!==k&&i!==k)allPerms.push(permText([types[i],types[j],types[k]]));
    });});});
    var correctPerm=permText(order);
    var statement=pick([
      ['長方形不一定是正方形',['長方形一定是正方形','正方形不是四邊形','梯形有三條邊'],'rectangle'],
      ['正方形也是長方形',['長方形一定是正方形','正方形不是四邊形','梯形有三條邊'],'square'],
      ['梯形只有一組對邊平行',['梯形有兩組對邊平行','正方形不是四邊形','長方形一定是正方形'],'trapezoid']
    ]);
    return [
      nameQuad('square',['梯形','三角形','不等邊三角形','等腰三角形']),
      nameQuad('rectangle',['梯形','正方形','菱形','三角形']),
      nameQuad('rhombus',['梯形','正方形','長方形','三角形']),
      nameQuad('parallelogram',['梯形','正方形','長方形','菱形']),
      nameQuad('trapezoid',['平行四邊形','長方形','正方形','三角形']),
      q('哪一個是梯形？',promptStage('找只有一組相同箭頭對邊的圖。'),'trapezoid',
        pictureOptions([['trapezoid',varShape('trapezoid')]].concat(
          pickN(['parallelogram','triangle','quadrilateral','scalene'],3).map(function(id){return[id,varShape(id)];}))),
        '對了！這是梯形。',
        '梯形只有上下兩邊平行，左右兩邊不平行。'),
      q('哪一個是平行四邊形？',promptStage('找兩組對邊都有相同箭頭的圖。'),'parallelogram',
        pictureOptions([['parallelogram',varShape('parallelogram')]].concat(
          pickN(['trapezoid','triangle','skinny','quadrilateral'],3).map(function(id){return[id,varShape(id)];}))),
        '對了！這是平行四邊形。',
        '平行四邊形上下、左右兩組對邊都平行。'),
      q('依條件選圖：四邊一樣長、沒有直角。',promptStage('同時看短線記號和紅色直角記號。'),'rhombus',
        pictureOptions([['rhombus',varShape('rhombus')]].concat(
          pickN(['rectangle','trapezoid','triangle','square'],3).map(function(id){return[id,varShape(id)];}))),
        '對了！這是菱形。',
        '先找四邊短線記號都一樣的圖，再確認沒有直角記號。'),
      q('A '+order[0].name+'、B '+order[1].name+'、C '+order[2].name+'，哪一個說法對？',
        stage(quadRow(order.map(function(t,i){return [t.id,'ABC'[i]];})),
          '看 A、B、C 的記號：短線一樣長、箭頭平行、紅色是直角。'),correctPerm,
        options(correctPerm,pickN(allPerms.filter(function(t){return t!==correctPerm;}),3),true),
        '對了！正方形四邊一樣長，梯形一組對邊平行，平行四邊形兩組對邊平行。',
        '先看 A 的記號，再看 B、C，一個一個對。'),
      q('正方形是不是長方形？',stage(varShape('square'),'正方形對邊一樣長、四角都是直角。'),'是，正方形也是長方形',
        options('是，正方形也是長方形',pickN(['不是，完全不同','只有轉正才是','只有放大才是','只有縮小才是'],3),true),
        '對了！正方形符合長方形的條件，所以正方形也是長方形。',
        '長方形的條件是對邊平行一樣長、四角直角，正方形全符合。'),
      q('哪一句是對的？',
        stage(varShape(statement[2]),'短線一樣長、箭頭平行、紅色是直角。'),statement[0],
        options(statement[0],statement[1],true),'對了！'+statement[0]+'。',
        '想一想：正方形符合長方形條件，梯形只有一組平行。'),
      q('哪一個是正方形？',promptStage('找四邊短線記號一樣、又有直角記號的圖。'),'square',
        pictureOptions([['square',varShape('square')]].concat(
          pickN(['trapezoid','triangle','quadrilateral','rectangle','rhombus'],3).map(function(id){return[id,varShape(id)];}))),
        '對了！這是正方形。',
        '正方形擺得正正的，四邊一樣長、四角都是直角。')
    ];
  }

  function generateLevel5(){
    var usedRect={},usedSquare={},usedGrid={};
    var g1=gridPair(usedGrid),g2s=ri(2,5);
    var tri=scaleneTriple(),eqSide=ri(3,10);
    var r1=rectPair(usedRect),r2=rectPair(usedRect),r3=rectPair(usedRect),r4=rectPair(usedRect);
    var s1=squareSide(usedSquare),s2=squareSide(usedSquare),s3=squareSide(usedSquare);
    var outcome=pick(['equal','rect','square']),cs=ri(4,8),cl,cw;
    if(outcome==='equal'){var d=ri(1,Math.min(3,cs-2));cl=cs+d;cw=cs-d;}
    else if(outcome==='rect'){do{cl=cs+ri(1,4);cw=ri(2,cs);}while(cl+cw<=2*cs);}
    else{do{cl=ri(3,cs);cw=ri(2,Math.max(2,cl-1));}while(cl+cw>=2*cs||cw>=cl);}
    var rectPer=2*(cl+cw),squarePer=4*cs;
    var compareAnswer=rectPer===squarePer?'一樣長':rectPer>squarePer?'長方形比較長':'正方形比較長';
    var ctx=pick([['花圃','籬笆'],['菜園','圍欄'],['草地','繩子']]);
    function rectPerQ(pair,prompt,caption){
      var l=pair[0],w=pair[1],ans=2*(l+w);
      return numQ2(prompt,stage(labeledRect(l,w),caption),ans,'公分',
        [l+w,l*w,l+2*w,2*l+w,ans-2,ans+2],'對了！（'+l+'＋'+w+'）×2＝'+ans+' 公分。',
        '周長繞外框一圈：長和寬各有兩條，（長＋寬）要乘 2。');
    }
    function squarePerQ(s){
      var ans=4*s;
      return numQ2('圖中正方形的周長是多少？',stage(labeledSquare(s),'四邊一樣長。'),ans,'公分',
        [2*s,3*s,s*s,ans-4,ans+4],'對了！'+s+'×4＝'+ans+' 公分。',
        '正方形四邊一樣長，周長是邊長乘 4，不是乘邊長。');
    }
    return [
      numQ2('方格紙上長方形的周長是幾格？',stage(gridShape(g1[0],g1[1]),'沿著外框數一圈。'),2*(g1[0]+g1[1]),'格',
        [g1[0]*g1[1],g1[0]+g1[1],2*g1[0]+g1[1],g1[0]+2*g1[1]],
        '對了！（'+g1[0]+'＋'+g1[1]+'）×2＝'+(2*(g1[0]+g1[1]))+' 格。',
        '周長是沿外框繞一圈，不是數裡面的格子。'),
      numQ2('方格紙上正方形的周長是幾格？',stage(gridShape(g2s,g2s),'四邊都要數。'),4*g2s,'格',
        [g2s*g2s,2*g2s,3*g2s,5*g2s],'對了！'+g2s+'×4＝'+(4*g2s)+' 格。',
        '正方形四邊一樣長，沿外框四邊都要數。'),
      numQ2('圖中三角形的周長是多少？',stage(labeledTriangle(tri),'三邊都加起來。'),tri[0]+tri[1]+tri[2],'公分',
        [tri[0]+tri[1],tri[1]+tri[2],tri[0]+tri[2],tri[0]+tri[1]+tri[2]-2,tri[0]+tri[1]+tri[2]+2],
        '對了！'+tri.join('＋')+'＝'+(tri[0]+tri[1]+tri[2])+' 公分。',
        '三角形周長把圖上三邊數字全部加起來。'),
      numQ2('圖中等邊三角形的周長是多少？',stage(labeledTriangle([eqSide,eqSide,eqSide],true),'三邊一樣長。'),3*eqSide,'公分',
        [2*eqSide,4*eqSide,eqSide*eqSide],'對了！'+eqSide+'×3＝'+(3*eqSide)+' 公分。',
        '等邊三角形三邊一樣長，邊長要乘 3。'),
      rectPerQ(r1,'圖中長方形的周長是多少？','對邊一樣長。'),
      rectPerQ(r2,'圖中長方形的周長是多少？','長和寬各有兩條。'),
      squarePerQ(s1),
      squarePerQ(s2),
      numQ2('圖中長方形周長 '+(2*(r3[0]+r3[1]))+' 公分，寬是多少？',
        stage(labeledRect(r3[0],r3[1],{sideLabel:'?'}),'第一步：周長 ÷ 2 = 長＋寬。第二步：再減掉圖上的長。'),r3[1],'公分',
        [r3[0]+r3[1],2*r3[1],r3[0],r3[1]+2,r3[1]-1],
        '對了！'+(2*(r3[0]+r3[1]))+'÷2－'+r3[0]+'＝'+r3[1]+' 公分。',
        '先把周長除以 2 得到長加寬，再減掉圖上的長。'),
      numQ2('圖中正方形周長 '+(4*s3)+' 公分，邊長是多少？',
        stage(labeledSquare(s3,true),'第一步：想四邊一樣長。第二步：周長 ÷ 4 就是邊長。'),s3,'公分',
        [2*s3,Math.max(1,s3-2),s3+2,4*s3-s3],
        '對了！'+(4*s3)+'÷4＝'+s3+' 公分。',
        '正方形周長是四邊相加，邊長是周長除以 4。'),
      q('圖中長方形和正方形，哪一個周長比較長？',stage(compareFigure(cl,cw,cs),'分別算周長再比較。'),compareAnswer,
        options(compareAnswer,['一樣長','長方形比較長','正方形比較長','無法比較'].filter(function(t){return t!==compareAnswer;}),true),
        '對了！長方形周長 '+rectPer+' 公分，正方形周長 '+squarePer+' 公分。',
        '兩個周長分別算：長方形（長＋寬）×2，正方形邊長×4，再比。'),
      numQ2('圖中長方形'+ctx[0]+'圍一圈'+ctx[1]+'，要幾公尺？',stage(labeledRect(r4[0],r4[1]),ctx[1]+'繞'+ctx[0]+'一圈。'),
        2*(r4[0]+r4[1]),'公尺',[r4[0]+r4[1],r4[0]*r4[1],r4[0]+2*r4[1],2*r4[0]+r4[1]],
        '對了！（'+r4[0]+'＋'+r4[1]+'）×2＝'+(2*(r4[0]+r4[1]))+' 公尺。',
        '圍一圈就是周長：長和寬各兩條，（長＋寬）乘 2。')
    ];
  }
  function generateLevel6(){
    var usedRect={},usedSquare={},usedGrid={};
    var g1=gridPair(usedGrid),g2=gridPair(usedGrid),g3=gridPair(usedGrid);
    var r1=rectPair(usedRect),r2=rectPair(usedRect),r3=rectPair(usedRect),r4=rectPair(usedRect);
    var s1=squareSide(usedSquare),s2=squareSide(usedSquare);
    var halfCols,halfRows;
    do{halfCols=ri(4,7);halfRows=ri(3,5);}while((halfCols*halfRows)%2!==0);
    var halfRect;
    do{halfRect=rectPair(usedRect);}while((halfRect[0]*halfRect[1])%2!==0);
    var cs=ri(4,7),d=ri(1,cs-2),cl=cs+d,cw=cs-d;
    var ctx=pick(['地磚區','菜園','教室地板','草地']);
    function gridQ(g){
      var ans=g[0]*g[1];
      return numQ2('圖中有幾個 1 平方公分的方格？',stage(gridShape(g[0],g[1]),'一排一排數。'),ans,'平方公分',
        [2*(g[0]+g[1]),g[0]+g[1],ans-g[0],ans+g[0],ans-1,ans+1],
        '對了！'+g[0]+'×'+g[1]+'＝'+ans+' 平方公分。',
        '面積數裡面的格子：一排幾格、有幾排，相乘。');
    }
    function rectAreaQ(pair,prompt,unit){
      var l=pair[0],w=pair[1],ans=l*w;
      return numQ2(prompt,stage(labeledRect(l,w),'長乘寬。'),ans,unit,
        [2*(l+w),l+w,ans-l,ans-w,ans+l],'對了！'+l+'×'+w+'＝'+ans+' '+unit+'。',
        '面積是長乘寬，不是繞外框的周長。');
    }
    function squareAreaQ(s){
      var ans=s*s;
      return numQ2('圖中正方形的面積是多少？',stage(labeledSquare(s),'邊長乘邊長。'),ans,'平方公分',
        [4*s,2*s,ans-s,ans+s],'對了！'+s+'×'+s+'＝'+ans+' 平方公分。',
        '正方形面積是邊長乘邊長，周長才是邊長乘 4。');
    }
    return [
      gridQ(g1),gridQ(g2),gridQ(g3),
      rectAreaQ(r1,'圖中長方形的面積是多少？','平方公分'),
      rectAreaQ(r2,'圖中長方形的面積是多少？','平方公分'),
      rectAreaQ(r3,'圖中長方形的面積是多少？','平方公分'),
      squareAreaQ(s1),squareAreaQ(s2),
      numQ2('圖中長方形被斜線分成兩個一樣大的三角形，一個三角形占幾格？',
        stage((function(){var g=gridGeom(halfCols,halfRows),rr=function(v){return Math.round(v*10)/10;};
          return '<svg class="geo-svg" viewBox="0 0 140 120" role="img" aria-label="方格圖">'
          +gridShape(halfCols,halfRows).replace(/<\/?svg[^>]*>/g,'')
          +'<polygon points="'+rr(g.x)+','+rr(g.y)+' '+rr(g.x+halfCols*g.cell)+','+rr(g.y)+' '+rr(g.x)+','+rr(g.y+halfRows*g.cell)+'" class="geo-shape-alt"/></svg>';})(),
          '斜線把長方形分成兩個一樣大的三角形。'),
        halfCols*halfRows/2,'格',
        [halfCols*halfRows,halfCols+halfRows,halfCols*halfRows/2+halfCols,halfCols*halfRows/2+2],
        '對了！長方形 '+(halfCols*halfRows)+' 格，一半是 '+(halfCols*halfRows/2)+' 格。',
        '先算整個長方形幾格，三角形只占一半，要除以 2。'),
      numQ2('圖中長方形的一半是多少平方公分？',
        stage(labeledRect(halfRect[0],halfRect[1],{diagonal:true}),'斜線把長方形分成一樣大的兩半，先算長方形面積。'),
        halfRect[0]*halfRect[1]/2,'平方公分',
        [halfRect[0]*halfRect[1],halfRect[0]+halfRect[1],2*(halfRect[0]+halfRect[1]),halfRect[0]*halfRect[1]/2+halfRect[0]],
        '對了！'+halfRect[0]+'×'+halfRect[1]+'÷2＝'+(halfRect[0]*halfRect[1]/2)+' 平方公分。',
        '先算長方形面積長乘寬，斜線分一半再除以 2。'),
      q('圖中長方形和正方形周長一樣，哪一個面積比較大？',stage(compareFigure(cl,cw,cs),'分別算面積。'),'正方形比較大',
        options('正方形比較大',['長方形比較大','一樣大','無法比較'],true),
        '對了！長方形面積 '+(cl*cw)+' 平方公分，正方形面積 '+(cs*cs)+' 平方公分。',
        '周長一樣不代表面積一樣，兩個面積分別乘出來比。'),
      rectAreaQ(r4,'圖中長方形'+ctx+'的面積是多少？注意單位是平方公尺。','平方公尺')
    ];
  }

  function generateLevel7(){
    var usedRect={},usedL={};
    var rp1,rp2=rectPair(usedRect);
    do{rp1=rectPair(usedRect);}while((rp1[0]*rp1[1])%2!==0);
    var l1=lConfig(usedL),l2=lConfig(usedL),l3=lConfig(usedL),l4=lConfig(usedL);
    var tw=pick([36,44,52]),th=pick([48,56,64]);
    var slant=pick([16,22,28]),pw=pick([58,66,74]),ph=pick([52,60,68]);
    var px0=70-(pw+slant)/2,py0=60-ph/2;
    var joinSide=ri(3,7);
    var combL=ri(9,15),combH=ri(3,6),combCut=pick([34,48,62]);
    /* 組合圖依標示長寬等比例繪製，虛線位置維持原比例。 */
    var combK=Math.min(104/combL,54/combH),combW=r1(combL*combK),combHH=r1(combH*combK);
    var combX=r1(70-combW/2),combY=r1(60-combHH/2),combDashX=r1(combX+combW*combCut/104);
    var a1w=pick([34,42,50]),a2w=pick([34,42,50]),ah=pick([40,48,56]);
    var sqPx=pick([38,45,52]);
    function lAreaQ(cfg){
      var w=cfg[0],h=cfg[1],cw=cfg[2],ch=cfg[3],ans=w*h-cw*ch;
      var top=w*(h-ch),bottom=(w-cw)*ch;
      return numQ2('圖中 L 形的面積是多少？',stage(lShape(w,h,cw,ch),'兩塊面積相加。'),ans,'平方公分',
        [w*h,(w-cw)*(h-ch),ans-cw,ans+ch,top,bottom],
        '對了！'+top+'＋'+bottom+'＝'+ans+' 平方公分。',
        '沿虛線切成兩塊長方形，兩塊面積算完再相加。');
    }
    return [
      q('兩個一樣大的三角形沿斜邊拼起來，會拼成什麼？',
        stage(svg('<polygon points="18,28 '+(18+tw)+',28 18,'+(28+th)+'" class="geo-shape"/>'
          +'<polygon points="'+(122-tw)+',28 122,'+(28+th)+' '+(122-tw)+','+(28+th)+'" class="geo-shape-alt"/>'
          +'<text x="70" y="112" text-anchor="middle" class="geo-text">兩個一樣大的三角形</text>'),'沿斜邊拼起來。'),
        '長方形',options('長方形',pickN(['梯形','等邊三角形','菱形','正方形'],3)),
        '對了！兩個一樣大的三角形可以拼成長方形。',
        '想一想兩個直角三角形沿斜邊拼，外框有四個直角。'),
      q('兩個一樣大的三角形拼成圖中的圖形，它是什麼？',
        stage(svg('<polygon points="'+r1(px0+slant)+','+py0+' '+r1(px0+slant+pw)+','+py0+' '+r1(px0+pw)+','+(py0+ph)+' '+r1(px0)+','+(py0+ph)+'" class="geo-shape"/>'
          +'<path d="M'+r1(px0+slant)+' '+py0+' L'+r1(px0+pw)+' '+(py0+ph)+'" class="geo-dash"/>'),'虛線是兩個三角形拼合的邊。'),
        '平行四邊形',options('平行四邊形',pickN(['梯形','正方形','等腰三角形','長方形'],3)),
        '對了！兩個一樣大的三角形可以拼成平行四邊形。',
        '看拼好圖的外框：兩組對邊平行、沒有直角。'),
      numQ2('圖中長方形沿斜線切成兩個一樣大的三角形，一個面積是多少？',
        stage(labeledRect(rp1[0],rp1[1],{diagonal:true}),'三角形是長方形的一半。'),
        rp1[0]*rp1[1]/2,'平方公分',
        [rp1[0]*rp1[1],rp1[0]+rp1[1],2*(rp1[0]+rp1[1]),rp1[0]*rp1[1]/2+rp1[0]],
        '對了！'+rp1[0]+'×'+rp1[1]+'÷2＝'+(rp1[0]*rp1[1]/2)+' 平方公分。',
        '一個三角形是長方形的一半：長乘寬再除以 2。'),
      numQ2('圖中長方形切成兩個一樣大的三角形，兩個三角形面積合起來是多少？',
        stage(labeledRect(rp2[0],rp2[1],{diagonal:true}),'合起來就是原來長方形。'),
        rp2[0]*rp2[1],'平方公分',
        [rp2[0]*rp2[1]/2,2*(rp2[0]+rp2[1]),rp2[0]+rp2[1],rp2[0]*rp2[1]-rp2[0]],
        '對了！'+rp2[0]+'×'+rp2[1]+'＝'+(rp2[0]*rp2[1])+' 平方公分。',
        '兩個三角形合起來就是整個長方形，不用除以 2。'),
      lAreaQ(l1),lAreaQ(l2),lAreaQ(l3),
      numQ2('圖中兩個正方形拼成長方形，周長是多少？',
        stage(svg('<rect x="25" y="35" width="90" height="45" class="geo-shape"/>'
          +rightMarks(25,35,70,80)+rightMarks(70,35,115,80)
          +'<text x="47" y="62" text-anchor="middle" class="geo-text geo-right-label">直角</text>'
          +'<text x="92" y="62" text-anchor="middle" class="geo-text geo-right-label">直角</text>'
          +'<path d="M70 35 L70 80" class="geo-dash"/>'
          +'<text x="70" y="28" text-anchor="middle" class="geo-text">'+(2*joinSide)+'</text>'
          +'<text x="124" y="62" text-anchor="middle" class="geo-text">'+joinSide+'</text>'),'只算外框。'),
        6*joinSide,'公分',[8*joinSide,4*joinSide,5*joinSide,7*joinSide],
        '對了！（'+(2*joinSide)+'＋'+joinSide+'）×2＝'+(6*joinSide)+' 公分。',
        '只算外框：中間拼合的虛線在裡面，不算周長。'),
      numQ2('圖中 L 形的周長是多少？',stage(lShape(l4[0],l4[1],l4[2],l4[3]),'沿外框繞一圈。'),
        2*(l4[0]+l4[1]),'公分',
        [l4[0]*l4[1],l4[0]+l4[1],2*(l4[0]+l4[1])-l4[2],2*(l4[0]+l4[1])+l4[3]],
        '對了！L 形周長和外框長方形一樣，是（'+l4[0]+'＋'+l4[1]+'）×2＝'+(2*(l4[0]+l4[1]))+' 公分。',
        '沿 L 形外框繞一圈，凹進去的邊也要算。'),
      numQ2('圖中拼起來的圖形，周長是多少？',
        stage(svg('<rect x="'+combX+'" y="'+combY+'" width="'+combW+'" height="'+combHH+'" class="geo-shape"/>'
          +rightMarks(combX,combY,r1(combX+combW),r1(combY+combHH))
          +'<text x="70" y="64" text-anchor="middle" class="geo-text geo-right-label">直角</text>'
          +'<path d="M'+combDashX+' '+combY+' L'+combDashX+' '+r1(combY+combHH)+'" class="geo-dash"/>'
          +'<text x="70" y="'+r1(combY-6)+'" text-anchor="middle" class="geo-text">'+combL+'</text>'
          +'<text x="'+r1(Math.min(132,combX+combW+11))+'" y="64" text-anchor="middle" class="geo-text">'+combH+'</text>'),'拼合邊不算。'),
        2*(combL+combH),'公分',
        [2*(combL+combH)+2*combH,combL+combH,combL*combH,2*(combL+combH)-2],
        '對了！（'+combL+'＋'+combH+'）×2＝'+(2*(combL+combH))+' 公分。',
        '周長只算外框，中間虛線是拼合邊，不算。'),
      q('兩個圖形拼在一起，面積會怎樣？',
        stage(svg('<rect x="'+(70-a1w)+'" y="'+r1(60-ah/2)+'" width="'+a1w+'" height="'+ah+'" class="geo-shape"/>'
          +'<rect x="70" y="'+r1(60-ah/2)+'" width="'+a2w+'" height="'+ah+'" class="geo-shape-alt"/>'
          +rightMarks(70-a1w,r1(60-ah/2),70,r1(60+ah/2))+rightMarks(70,r1(60-ah/2),70+a2w,r1(60+ah/2))
          +'<text x="'+r1(70-a1w/2)+'" y="64" text-anchor="middle" class="geo-text geo-right-label">直角</text>'
          +'<text x="'+r1(70+a2w/2)+'" y="64" text-anchor="middle" class="geo-text geo-right-label">直角</text>'
          +'<path d="M70 '+r1(60-ah/2)+' L70 '+r1(60+ah/2)+'" class="geo-dash"/>'
          +'<text x="70" y="104" text-anchor="middle" class="geo-text">兩塊拼在一起</text>'),'想一想占的地方。'),
        '面積相加，不會消失',
        options('面積相加，不會消失',pickN(['面積變成一半','面積變成兩倍多','面積不見了','面積變小'],3),true),
        '對了！拼合後總面積是兩塊相加。',
        '拼在一起占的地方沒有變少，面積是兩塊相加。'),
      q('兩個正方形拼成長方形，周長和原來兩個正方形周長合起來比，怎樣？',
        stage(svg('<rect x="'+(70-sqPx)+'" y="'+r1(58-sqPx/2)+'" width="'+sqPx+'" height="'+sqPx+'" class="geo-shape"/>'
          +'<rect x="70" y="'+r1(58-sqPx/2)+'" width="'+sqPx+'" height="'+sqPx+'" class="geo-shape-alt"/>'
          +rightMarks(70-sqPx,r1(58-sqPx/2),70,r1(58+sqPx/2))+rightMarks(70,r1(58-sqPx/2),70+sqPx,r1(58+sqPx/2))
          +'<text x="'+r1(70-sqPx/2)+'" y="62" text-anchor="middle" class="geo-text geo-right-label">直角</text>'
          +'<text x="'+r1(70+sqPx/2)+'" y="62" text-anchor="middle" class="geo-text geo-right-label">直角</text>'
          +'<path d="M70 '+r1(58-sqPx/2)+' L70 '+r1(58+sqPx/2)+'" class="geo-dash"/>'
          +'<text x="70" y="104" text-anchor="middle" class="geo-text">兩個正方形拼合</text>'),'拼合的邊在裡面。'),
        '周長變短',options('周長變短',pickN(['周長變長','周長一樣','周長變成兩倍','周長不見了'],3),true),
        '對了！拼合的邊不算外框，所以周長變短。',
        '拼合的邊藏在裡面，外框比原來兩個正方形少了兩條邊。')
    ];
  }
  function generateLevel8(){
    var examples=CR.shuffle(['heart','house','tree','arrow']);
    var symKinds=['isosceles','trapezoid','square','rectangle','equilateral'];
    var nonSymKinds=['parallelogram','scalene','quadrilateral'];
    var sym1=pick(symKinds);
    var sym3=pick(symKinds.filter(function(id){return id!==sym1;}));
    var nonSym=pick(nonSymKinds);
    var triW=pick([38,45,52]),triH=pick([76,86,96]);
    var rectW=pick([38,45,52]),rectH=pick([62,70,78]);
    var letters=pickN(['A','H','T','U','V','W','Y','M'],2);
    var wrongLetters=['B','F','G','J','L','P','Q','R','S','Z'];
    var statement=pick([
      ['對摺後兩邊完全重合的線叫對稱軸',['所有圖形都有對稱軸','平行四邊形有 4 條對稱軸','對稱軸只能是直的橫線']],
      ['線對稱圖形沿對稱軸對摺，兩邊會完全重合',['所有圖形都有對稱軸','對稱軸只能是直的橫線','平行四邊形有 4 條對稱軸']]
    ]);
    function symPictureQ(example,correct){
      return q('哪一個是線對稱圖形？',stage('<div class="geo-example">'+symExample(example)+'</div>','上圖是對稱的例子，再從選項中選。'),correct,
        pictureOptions([[correct,varShape(correct)]].concat(nonSymKinds.map(function(id){return[id,varShape(id)];}))),
        '對了！'+SHAPES[correct].name+'是線對稱圖形。',
        '想像沿中間對摺，找左右兩邊能完全重合的圖。');
    }
    return [
      symPictureQ(examples[0],sym1),
      q('哪一個不是線對稱圖形？',stage('<div class="geo-example">'+symExample(examples[1])+'</div>','上圖是對稱的例子，再從選項中找不能重合的。'),nonSym,
        pictureOptions([[nonSym,varShape(nonSym)]].concat(
          pickN(symKinds,3).map(function(id){return[id,varShape(id)];}))),
        '對了！這個圖形沒有對稱軸。',
        '逐個想像對摺：怎麼摺兩邊都不能重合的就是它。'),
      symPictureQ(examples[2],sym3),
      numQ2('正方形有幾條對稱軸？',stage(axisShape('square','vhd'),'上下、左右、斜線都可以對摺。'),4,'條',
        [2,1,8],'對了！正方形有 4 條對稱軸。',
        '數圖上虛線：上下、左右和兩條斜線都能對摺。'),
      numQ2('長方形有幾條對稱軸？',stage(axisShape('rectangle','vh'),'上下、左右對摺。'),2,'條',
        [4,1,0,3],'對了！長方形有 2 條對稱軸。',
        '長方形只有上下、左右能對摺，斜線對摺不行。'),
      numQ2('等邊三角形有幾條對稱軸？',stage(axisShape('equilateral','e'),'每個頂點到對邊中點都可以對摺。'),3,'條',
        [1,2,6],'對了！等邊三角形有 3 條對稱軸。',
        '每個頂點到對邊中點都有一條，數圖上虛線。'),
      q('左邊是等腰三角形的一半，右邊應該選哪一個？',stage(halfVar('leftTriangle',triW,triH),'沿虛線對摺要重合。'),'rightTriangle',
        pictureOptions([['rightTriangle',halfVar('rightTriangle',triW,triH)],
          ['wrongTriangle',halfVar('wrongTriangle',triW,triH)],
          ['rightRect',halfVar('rightRect',triW,triH)],
          ['wrongRect',halfVar('wrongRect',triW,triH)]]),
        '對了！右邊要和左邊鏡像一樣。',
        '沿虛線對摺要重合：右邊尖點位置和大小要和左邊鏡像。'),
      q('左邊是長方形的一半，右邊應該選哪一個？',stage(halfVar('leftRect',rectW,rectH),'沿虛線對摺要重合。'),'rightRect',
        pictureOptions([['rightRect',halfVar('rightRect',rectW,rectH)],
          ['wrongRect',halfVar('wrongRect',rectW,rectH)],
          ['rightTriangle',halfVar('rightTriangle',rectW,rectH)],
          ['wrongTriangle',halfVar('wrongTriangle',rectW,rectH)]]),
        '對了！右邊要和左邊一樣大。',
        '沿虛線對摺要重合：右邊高度要和左邊一樣。'),
      q('哪一個圖案左右對稱？',stage('<div class="geo-example">'+symExample(examples[3])+'</div>','上圖是對稱的例子，再從選項中選。'),'butterfly',
        pictureOptions([['butterfly',emojiFigure('butterfly')]].concat(
          pickN(['leaf','shoe','key','car','guitar'],3).map(function(e){return[e,emojiFigure(e)];}))),
        '對了！蝴蝶左右對稱。',
        '沿中間對摺，找左右兩邊一模一樣的圖案。'),
      q('哪一個字母左右對稱？',stage('<div class="geo-example">'+symExample(examples[0])+'</div>','上圖是對稱的例子，字母沿中間對摺。'),letters[0],
        pictureOptions([[letters[0],letterFigure(letters[0])]].concat(pickN(wrongLetters,3).map(function(x){return[x,letterFigure(x)];}))),'對了！字母 '+letters[0]+' 左右對稱。',
        '把字母沿中間直線對摺，找左右重合的字母。'),
      q('哪一個字母左右對稱？',stage('<div class="geo-example">'+symExample(examples[1])+'</div>','上圖是對稱的例子，字母沿中間對摺。'),letters[1],
        pictureOptions([[letters[1],letterFigure(letters[1])]].concat(pickN(wrongLetters,3).map(function(x){return[x,letterFigure(x)];}))),'對了！字母 '+letters[1]+' 左右對稱。',
        '把字母沿中間直線對摺，找左右重合的字母。'),
      q('哪一句是對的？',stage('<div class="geo-example">'+symExample(examples[2])+'</div>','上圖虛線是對稱軸。'),statement[0],
        options(statement[0],statement[1],true),'對了！'+statement[0]+'。',
        '對稱軸是對摺後兩邊完全重合的那條線。')
    ];
  }
  var rawGenerators={1:generateLevel1,2:generateLevel2,3:generateLevel3,4:generateLevel4,5:generateLevel5,6:generateLevel6,7:generateLevel7,8:generateLevel8};
  /* 同一輪不完全重複：題幹＋圖＋答案相同就整組重抽（seed 下仍可重現）。 */
  function generate(level){
    var last=null;
    for(var attempt=0;attempt<40;attempt++){
      last=rawGenerators[level]();
      var seen={},ok=true;
      last.forEach(function(item){
        var sig=item.prompt+'|'+item.visual+'|'+item.steps[0].answer;
        if(seen[sig])ok=false;
        seen[sig]=1;
      });
      if(ok)return last;
    }
    return last;
  }
  function init(level){
    var learn=document.getElementById('learn'),play=document.getElementById('play');
    var demos=demosFor(level),demoIndex=0,Q=[],qi=0,busy=false;
    function renderLearn(){
      var demo=demos[demoIndex],html='<h2>先看看，點一點</h2><div class="demo-btns">';
      demos.forEach(function(item,index){html+='<button type="button" data-demo="'+index+'" aria-pressed="'+(index===demoIndex)+'">'+item.label+'</button>';});
      html+='</div>'+demo.visual+'<div class="info">'+demo.text+'</div>';
      html+='<div class="fraction-line"><button type="button" class="btn main" id="go">我看懂了，開始練習</button></div>';
      learn.innerHTML=html;
    }
    function newRound(){Q=CR.shuffle(generate(level));qi=0;busy=false;CR.reset(newRound);renderQ();}
    function renderQ(){
      if(qi>=Q.length)return renderEnd();
      var item=Q[qi],current=item.steps[0],html=CR.dots(Q.length,qi);
      html+='<h2>'+item.prompt+'</h2>'+item.visual;
      var symbolRow=current.options.every(function(opt){var t=String(opt.label).replace(/<[^>]*>/g,'').trim();return /^[<>=]+$/.test(t)||/^[A-D]$/.test(t);});
      html+='<p class="choice-hint">點一個答案</p>';
      html+='<div class="fraction-options'+(symbolRow?' symbols symbols-'+current.options.length:'')+'">'+current.options.map(function(opt){
        return '<button type="button" class="fraction-card'+(opt.wide&&!symbolRow?' wide':'')+(opt.pic?' pic':'')+'" data-choice="'+opt.value+'">'+opt.label+'</button>';
      }).join('')+'</div><p class="msg" id="msg" aria-live="polite"></p>';
      play.innerHTML=html;
    }
    function renderEnd(){
      var stars=CR.stars(),starText='';
      for(var i=0;i<3;i++)starText+=i<stars?'★':'☆';
      play.innerHTML='<div class="res"><h2>完成幾何關卡 G'+level+'！</h2><div class="stars" aria-label="'+stars+' 顆星">'+starText+'</div><p>你完成了這一關，真棒！</p><div class="fraction-line" style="justify-content:center"><button type="button" class="btn main" id="again">再玩一次</button><a class="btn" href="index.html" style="text-decoration:none;display:inline-flex;align-items:center">回首頁</a></div></div>';
    }
    function choose(value,element){
      if(busy)return;
      var item=Q[qi],current=item.steps[0];
      if(String(value)===current.answer){
        busy=true;element.classList.add('selected');
        say(current.feedback,'ok');
        var msg=document.getElementById('msg');
        if(msg){
          var btn=document.createElement('button');
          btn.type='button';btn.id='nextBtn';btn.className='btn main next-btn';
          btn.textContent=qi+1<Q.length?'下一題':'看結果';
          msg.appendChild(document.createElement('br'));msg.appendChild(btn);btn.focus();
        }
      }else{
        item.miss=1;element.classList.add('wrong');element.disabled=true;
        if(CR.miss(current.wrong,element))busy=true;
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
  return{init:init,generateQuestions:function(level){return generate(level);},demosFor:demosFor};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=GeometryActivity;
