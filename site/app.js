(function(){
 var $=function(i){return document.getElementById(i)},hero=$('top'),pos=$('pos'),arc=$('arc'),me=$('me'),len=arc.getTotalLength(),locked=false,wait=0,going=0,target=null;
 function say(a,b){$('s1').textContent=a;$('s2').textContent=b}
 function sky(){hero.classList.toggle('lk',locked);hero.style.setProperty('--n',locked?1:0)}
 function flash(){hero.classList.remove('blink');void hero.offsetWidth;hero.classList.add('blink')}
 function ask(lock){if(target===lock)return;target=lock;clearTimeout(wait);say(lock?'잠금 요청':'해제 요청','월렛의 답을 기다려요');
  wait=setTimeout(function(){locked=lock;target=null;sky();flash();say(lock?'문이 잠겼어요':'문이 열렸어요',lock?'이제 차로 돌아와 보세요':'타면 돼요');step()},900)}
 function step(){var v=+pos.value,m=(100-v)*.12,p=12+v*.66,at=arc.getPointAtLength(len*p/100);
  me.setAttribute('transform','translate('+at.x+' '+at.y+')');arc.style.strokeDasharray=p+' 200';
  var d=m<.6?'차 앞':m.toFixed(0)+'m쯤';pos.setAttribute('aria-valuetext',d+(locked?', 잠김':', 열림'));
  if(target!==null)return;
  if(!locked&&m>=5.5)ask(true);else if(locked&&m<=4)ask(false);
  else if(!locked)say(m<.6?'차 앞이에요':'걸어가는 중',m<.6?'왼쪽으로 걸어가 보세요':'신호와 걸음을 함께 봐요')}
 function stop(){going=0}
 pos.addEventListener('input',function(){stop();step()});pos.addEventListener('pointerdown',stop);pos.addEventListener('keydown',stop);
 // 처음 한 번만 저절로 걸어갔다가 돌아온다
 function auto(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;going=1;var t0=null;
  requestAnimationFrame(function f(t){if(!going)return;t0=t0===null?t:t0;var s=(t-t0)/1000-1.2,v=s<0?100:s<4?100-s*22:s<6.5?12:s<10.5?12+(s-6.5)*22:100;
   if(+pos.value!==Math.round(v)){pos.value=v;step()}if(s<10.6)requestAnimationFrame(f);else going=0})}
 sky();step();auto();

 var bar=$('bar'),links=[].slice.call(document.querySelectorAll('nav a')),nav=document.querySelector('nav .w'),cur=null,busy=0;
 function mark(){busy=0;var y=scrollY,h=document.documentElement.scrollHeight-innerHeight;bar.style.transform='scaleX('+(h>0?Math.min(1,y/h):0)+')';
  var on=null;links.forEach(function(a){if(document.querySelector(a.hash).getBoundingClientRect().top<innerHeight*.35)on=a});
  if(on!==cur){if(cur){cur.classList.remove('on');cur.removeAttribute('aria-current')}cur=on;if(on){on.classList.add('on');on.setAttribute('aria-current','true');nav.scrollLeft=on.offsetLeft-nav.offsetLeft-nav.clientWidth/2+on.offsetWidth/2}}}
 addEventListener('scroll',function(){if(!busy)busy=requestAnimationFrame(mark)},{passive:true});mark();

 var K='walkinoutlock-setup',s={},boxes=[].slice.call(document.querySelectorAll('[data-k]'));try{s=JSON.parse(localStorage.getItem(K))||{}}catch(e){}
 function left(){var n=boxes.filter(function(b){return b.checked}).length;$('left').textContent=['다섯 가지 남았어요','네 가지 남았어요','세 가지 남았어요','두 가지 남았어요','하나 남았어요','준비가 끝났어요'][n];$('mv').style.left='calc((100% - min(32%,190px) - 10px)*'+n/5+')'}
 boxes.forEach(function(b){b.checked=!!s[b.dataset.k];b.addEventListener('change',function(){s[b.dataset.k]=b.checked;left();try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}})});left();

 var B='https://walkinoutlock-beta.adh52.workers.dev/';
 fetch(B+'release').then(function(r){return r.json()}).then(function(u){
  if(!/^\d+\.\d+\.\d+$/.test(u.versionName))return;
  $('dlTitle').textContent='앱 내려받기 · '+u.versionName;
  $('apk').textContent='앱 내려받기 ('+u.versionName+')';
  var h=$('newsT');h.textContent=u.versionName+'에서 바뀐 것';
  var l=$('news');String(u.notes||'').split('\n').forEach(function(x){x=x.replace(/^•\s*/,'').trim();if(x){var i=document.createElement('li');i.textContent=x;l.appendChild(i)}});h.hidden=l.hidden=!l.children.length;
 }).catch(function(){});
 var ticket='',admin=false;
 function mode(t,info){
  ticket=t;
  $('dlTester').hidden=admin;
  $('dlGet').hidden=!admin||!t;$('dlAsk').hidden=!admin||!!t;
  $('dlSwitch').textContent=admin?'테스터 코드로 내려받기':'관리자 메일로 인증하기';
  $('dlInfo').textContent=info;$('dlError').textContent='';
 }
 $('dlSwitch').onclick=function(){
  admin=!admin;mode('','');
  $('dlCode').value=$('testerCode').value='';
  $(admin?'dlEmail':'testerCode').focus();
 };
 $('dlReset').onclick=function(){mode('','');$('dlEmail').focus()};
 async function submit(ev){
  ev.preventDefault();
  var tester=ev.target.id==='dlTester',ask=ev.target.id==='dlAsk';
  var button=$(tester?'testerStart':ask?'dlSend':'dlStart'),title=button.textContent;
  if(button.disabled||ev.target.hidden)return;
  $('dlError').textContent='';$('dlInfo').textContent='';
  var code=$('testerCode').value.trim();
  if(tester&&!/^[a-zA-Z0-9]{6}$/.test(code)){
   $('dlError').textContent='확정 메일의 테스터 코드 6자리를 입력해 주세요.';return;
  }
  button.disabled=$('dlSwitch').disabled=$('dlReset').disabled=true;button.textContent=ask?'요청 중…':'파일 확인 중…';
  try{
   var data=tester?{testerCode:code}:ask?{email:$('dlEmail').value.trim()}:{ticket:ticket,code:$('dlCode').value};
   var r=await fetch(B+(ask?'download-request':'download'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
   if(!r.ok){
    var e=await r.json();
    if(!tester&&(e.why==='expired'||r.status>=500||r.status===403))mode('','');
    $('dlError').textContent=e.error||'잠시 뒤 다시 시도해 주세요.';return;
   }
   if(ask){
    mode((await r.json()).ticket,'관리자 주소로 발송한 코드는 30분 안에 한 번만 쓸 수 있어요.');
    $('dlCode').value='';$('dlCode').focus();return;
   }
   var file=await r.blob(),digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());
   var sum=Array.from(new Uint8Array(digest),function(b){return b.toString(16).padStart(2,'0')}).join('');
   if(sum!==r.headers.get('x-apk-sha256')){mode('','');$('dlError').textContent='파일 검증에 실패해 저장하지 않았어요. 다시 시도해 주세요.';return}
   var a=document.createElement('a'),name=/walkinoutlock-\d+\.\d+\.\d+\.apk/.exec(r.headers.get('content-disposition')||'');
   a.href=URL.createObjectURL(file);a.download=name?name[0]:'walkinoutlock.apk';
   document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},60000);
   $('testerCode').value=$('dlCode').value='';
   mode('','다운로드를 시작했어요. 내 파일 → 다운로드에서 확인하세요.');
  }catch(e){mode('','');$('dlError').textContent='연결을 확인한 뒤 다시 시도해 주세요.'}
  finally{button.disabled=$('dlSwitch').disabled=$('dlReset').disabled=false;button.textContent=title}
 }
 $('dlTester').onsubmit=$('dlAsk').onsubmit=$('dlGet').onsubmit=submit;
})();
