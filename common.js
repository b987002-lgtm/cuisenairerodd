/* 古氏數棒・所有關卡共用的程式
   改這裡就會套用到每一關。更新後記得把各關 <script src="common.js?v=1"> 的數字加 1。 */
var CR=(function(){
  var MAX=3;            // 每關最多可以錯幾次
  var miss=0,restart=null,pending=false;

  function rnd(a,b){return a+Math.floor(Math.random()*(b-a+1))}
  function shuffle(a){for(var i=a.length-1;i>0;i--){var j=rnd(0,i),t=a[i];a[i]=a[j];a[j]=t}return a}
  function say(t,k){var m=document.getElementById('msg');if(m){m.textContent=t;m.className='msg'+(k?' '+k:'')}}
  function zoneAt(x,y){var t=document.elementFromPoint(x,y);return t&&t.closest?t.closest('[data-drop]'):null}
  function shake(el){if(el){el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake')}}
  function hearts(){var h='';for(var k=0;k<MAX;k++)h+=k<MAX-miss?'❤️':'🤍';return h}

  return {
    rnd:rnd,shuffle:shuffle,say:say,zoneAt:zoneAt,shake:shake,
    /* 新的一輪開始時呼叫，fn 是「重新開始這一關」的函式 */
    reset:function(fn){miss=0;pending=false;if(fn)restart=fn},
    /* 題目進度點＋愛心 */
    dots:function(total,cur){
      var h='<div class="dots">';
      for(var i=0;i<total;i++)h+='<i class="'+(i<cur?'on':'')+(i===cur?' cur':'')+'"></i>';
      return h+'</div><p class="lives" aria-label="還可以錯 '+(MAX-miss)+' 次">'+hearts()+'</p>';
    },
    /* 答錯時呼叫：扣愛心、顯示提示；錯滿 MAX 次會自動重來並回傳 true */
    miss:function(txt,el){
      if(pending)return true;
      miss++;shake(el);
      var lv=document.querySelector('#play .lives');if(lv)lv.textContent=hearts();
      if(miss>=MAX){
        pending=true;
        say('答錯三次了，這一關要重新開始喔！（Three mistakes. Let’s start this level again!）','bad');
        setTimeout(function(){pending=false;if(restart)restart()},2200);
        return true;
      }
      say(txt+'（還可以錯 '+(MAX-miss)+' 次）','bad');
      return false;
    },
    /* 星星：0 錯 3 顆、1 錯 2 顆、2 錯 1 顆 */
    stars:function(){return miss===0?3:miss===1?2:1}
  };
})();
var rnd=CR.rnd,shuffle=CR.shuffle,say=CR.say,zoneAt=CR.zoneAt;
