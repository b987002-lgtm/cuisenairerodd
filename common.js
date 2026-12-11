/* 積木玩數學：學生端本機進度與共用互動工具。資料只保存在目前裝置的瀏覽器。 */
var CR=(function(){
  var MAX=3,miss=0,restart=null,pending=false;
  var STORE='blocks-math-student-progress-v1';
  function rnd(a,b){return a+Math.floor(Math.random()*(b-a+1))}
  function shuffle(a){for(var i=a.length-1;i>0;i--){var j=rnd(0,i),t=a[i];a[i]=a[j];a[j]=t}return a}
  function say(t,k){var m=document.getElementById('msg');if(m){m.textContent=t;m.className='msg'+(k?' '+k:'')}}
  function zoneAt(x,y){var t=document.elementFromPoint(x,y);return t&&t.closest?t.closest('[data-drop]'):null}
  function shake(el){if(el){el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake')}}
  function hearts(){var h='';for(var k=0;k<MAX;k++)h+=k<MAX-miss?'❤️':'🤍';return h}
  function read(){try{return JSON.parse(localStorage.getItem(STORE)||'{}')}catch(e){return {}}}
  function save(level,stars){try{var p=read();p.completed=p.completed||{};p.completed[level]={stars:stars,at:Date.now()};localStorage.setItem(STORE,JSON.stringify(p))}catch(e){}}
  return {
    rnd:rnd,shuffle:shuffle,say:say,zoneAt:zoneAt,shake:shake,
    reset:function(fn){miss=0;pending=false;if(fn)restart=fn},
    dots:function(total,cur){
      var h='<div class="dots" aria-label="第 '+(cur+1)+' 題，共 '+total+' 題">';
      for(var k=0;k<total;k++)h+='<i class="'+(k<cur?'on':'')+(k===cur?' cur':'')+'"></i>';
      return h+'</div><p class="lives" aria-label="還有 '+(MAX-miss)+' 顆愛心">'+hearts()+'</p>';
    },
    miss:function(txt,el){
      if(pending)return true;
      miss++;shake(el);
      var lv=document.querySelector('#play .lives');if(lv)lv.textContent=hearts();
      if(miss>=MAX){pending=true;say('愛心用完了！我們重新挑戰這一關吧。','bad');setTimeout(function(){pending=false;if(restart)restart()},1800);return true}
      say(txt+'（還有 '+(MAX-miss)+' 顆愛心）','bad');return false;
    },
    stars:function(){
      var stars=miss===0?3:miss===1?2:1;
      var file=(location.pathname.split('/').pop()||'').replace(/\.html$/,'');
      if(file)save(file,stars);
      return stars;
    },
    progress:function(){return read()}
  };
})();
var rnd=CR.rnd,shuffle=CR.shuffle,say=CR.say,zoneAt=CR.zoneAt;
