/* 테스트 화면(battle.html·stage.html)이 index.html 에 실린 js/core 목록을 그대로 싣는다. 새 손님 파일을 여기 또 적지 않게. */
(function(){ var x=new XMLHttpRequest(); x.open("GET","../index.html",false); x.send();
  (x.responseText.match(/<script src="js\/core\/[^"]+"><\/script>/g)||[]).forEach(function(t){ document.write(t.replace('src="','src="../')); }); })();
