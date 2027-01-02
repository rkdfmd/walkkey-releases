(function(){
 var API='https://walkinoutlock-beta.adh52.workers.dev/';
 // 이름, UWB가 있는지, 모델 번호. Z 플립7과 8은 국내판(N)에만 있다.
 var PHONES=[
  ['S 시리즈',['S26 울트라',1,'SM-S948'],['S26+',1,'SM-S947'],['S26',0,'SM-S942'],['S25 울트라',1,'SM-S938'],['S25+',1,'SM-S936'],['S25 엣지',1,'SM-S937'],['S25',0,'SM-S931'],['S25 FE',0,'SM-S731'],['S24 울트라',1,'SM-S928'],['S24+',1,'SM-S926'],['S24',0,'SM-S921'],['S24 FE',0,'SM-S721'],['S23 울트라',1,'SM-S918'],['S23+',1,'SM-S916'],['S23',0,'SM-S911'],['S23 FE',0,'SM-S711'],['S22 울트라',1,'SM-S908'],['S22+',1,'SM-S906'],['S22',0,'SM-S901'],['S21 울트라',1,'SM-G998'],['S21+',1,'SM-G996'],['S21',0,'SM-G991'],['S21 FE',0,'SM-G990'],['S20 시리즈와 그 이전',0,'SM-G9']],
  ['Z 폴드',['Z 폴드8',1,'SM-F971'],['Z 폴드8 울트라',1,'SM-F976'],['Z 트라이폴드',1,'SM-F968'],['Z 폴드7',1,'SM-F966'],['Z 폴드 스페셜 에디션',1,'SM-F958'],['Z 폴드6',1,'SM-F956'],['Z 폴드5',1,'SM-F946'],['Z 폴드4',1,'SM-F936'],['Z 폴드3',1,'SM-F926'],['Z 폴드2',1,'SM-F916']],
  ['Z 플립',['Z 플립8 (국내판)',1,'SM-F776N'],['Z 플립7 (국내판)',1,'SM-F766N'],['Z 플립7 FE',0,'SM-F761'],['Z 플립6과 그 이전',0,'SM-F741|SM-F731|SM-F721|SM-F711|SM-F707|SM-F700']],
  ['노트와 그 밖',['노트20 울트라',1,'SM-N985|SM-N986'],['노트20과 그 이전',0,'SM-N9'],['A, M 시리즈와 태블릿',0,'SM-A|SM-M|SM-E|SM-X|SM-T']]
 ],LIST=[];
 PHONES.forEach(function(g){g.slice(1).forEach(function(p){LIST.push({name:'갤럭시 '+p[0],ok:!!p[1],codes:p[2].split('|')})})});
 var $=function(i){return document.getElementById(i)},show=function(i,on){$(i).hidden=!on},S={mode:'load'},phone='',ticket='',cancelTicket='',done=false;
 function say(id,kind,a,b){var e=$(id);e.hidden=!a;e.className='r '+kind;e.children[0].textContent=a||'';e.children[1].textContent=b||''}
 function opt(to,v,t){var o=document.createElement('option');o.value=v;o.textContent=t;to.appendChild(o)}
 function checked(n){var e=document.querySelector('[name='+n+']:checked');return e?e.value:''}
 function fail(id,t){$(id).textContent=t;show(id,!!t)}
 function busy(b,t){if(t){b.dataset.t=b.textContent;b.textContent=t;b.disabled=true}else{b.textContent=b.dataset.t;b.disabled=false}}
 function post(path,d){return fetch(API+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}).catch(function(){throw{error:'인터넷 연결을 확인해 주세요.'}}).then(function(r){return r.json().catch(function(){return{}}).then(function(j){if(!r.ok)throw{error:j.error||'잠시 뒤에 다시 해 주세요.',why:j.why};return j})})}
 var vehicles=[];
 var source='';try{source=(new URLSearchParams(location.search).get('utm_source')||sessionStorage.getItem('src')||'').slice(0,40);sessionStorage.setItem('src',source)}catch(e){}

 function seats(){
  if(S.vehicles&&!vehicles.length){
   vehicles=S.vehicles;
   Array.from(new Set(vehicles.map(function(v){return v.car}))).forEach(function(c){opt($('car'),c,c)});
   opt($('car'),'x','목록에 없어요');$('car').disabled=false;
  }
  $('seat').textContent={load:'자리를 확인하고 있어요',open:S.cap+'명 중 '+S.left+'자리 남았어요',wait:'자리가 찼어요. 대기 신청을 받아요',soon:'곧 신청을 받아요',closed:'지금은 모집하지 않아요',down:'신청 서버에 연결하지 못했어요'}[S.mode];
  show('bar',S.mode==='open'&&S.cap>0);if(S.cap)$('bar').firstChild.style.width=(S.cap-S.left)/S.cap*100+'%';
  $('notice').textContent=S.notice||'';show('notice',!!S.notice);
  $('shutT').textContent=S.mode==='down'?'잠시 뒤에 다시 열어 주세요':S.mode==='soon'?'신청은 준비 중이에요':'다음 모집을 기다려 주세요';
  $('shutP').textContent=S.mode==='down'?'신청 서버에 연결하지 못했어요. 인터넷 연결도 확인해 주세요.':S.mode==='soon'?'신청이 열리면 이 페이지에서 바로 신청할 수 있어요. 지금은 휴대폰과 차량 조건을 확인할 수 있어요.':'모집을 다시 시작하면 이 페이지에서 신청할 수 있어요.';
  $('mailP').textContent=S.mode==='wait'?'지금은 대기 신청이에요. 자리가 나면 이 주소로 앱 받는 링크를 보내요.':'이 주소로 확인 번호와 앱 받는 링크를 보내요.';steps()}
 function load(){return fetch(API+'state').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){S=j},function(){S={mode:'down'}}).then(seats)}

 function setPhone(p,box){phone=p&&p.ok?p.name:'';
  if(!p)say(box);else say(box,p.ok?'ok':'no2',p.ok?p.name+', 휴대폰 조건을 충족해요':p.name+'에서는 쓸 수 없어요',p.ok?'UWB가 있는 휴대폰이에요.':'UWB가 없어서 폰을 꺼내지 않고는 문을 여닫을 수 없어요.');steps()}
 function currentModel(){
  return vehicles.find(function(v){return v.car===$('car').value&&v.code===$('variant').value});
 }
 function setModel(){
  var v=currentModel(),other=$('car').value==='x',legacy=v&&v.lock==='legacy';
  show('optionChecks',!!other||!!v&&!legacy);
  $('year').length=1;$('keyType').value='';
  var first=v?Number(v.start.slice(0,4)):2020,last=new Date().getFullYear()+1;
  for(var y=Math.min(last,v&&v.end||last);y>=first;y--)opt($('year'),y,y+'년식');
  if(other)say('modelR','','목록에 없는 차는 별도로 검토해요','차종 코드와 페이스리프트 여부를 함께 적어 주세요. 순정 자동 잠금을 쓰면 앱의 자동 잠금은 꺼 두세요.');
  else if(!v)say('modelR');
  else {
   var title=v.name+' ('+v.code+')';
   if(legacy)say('modelR','no2',title+' · 이번 베타 대상 제외','디지털 키 2(UWB)가 필요한 앱이에요. 차량명과 세대가 맞는지 확인해 주세요.');
   else if(v.lock==='factory')say('modelR','factory',title+' · 순정 워크어웨이 락 기본','차량의 순정 잠금을 쓰면 앱의 ‘멀어지면 잠금’은 꺼 두세요. 디지털 키 2는 별도 사양이므로 아래에서 확인하세요.');
   else say('modelR','',title+' · 옵션 확인','디지털 키 2(UWB)를 장착했는지 확인하세요. 차에 워크어웨이 락이 있으면 순정 잠금과 앱 잠금 중 하나만 사용하세요.');
  }
  vehicleChanged();
 }
 function steps(){
  var on=S.mode==='open'||S.mode==='wait',typed=$('car').value==='x',car=typed?$('typed').value.trim():$('car').value,h=checked('hands');
  show('typedL',typed);if(done)return;
  show('shut',!on&&S.mode!=='load');
  var v=currentModel(),key=$('keyType').value,w=checked('wallet'),ok=(typed||v&&v.lock!=='legacy')&&car&&$('year').value&&key==='dk2'&&h==='y'&&w==='y';
  show('keyChecks',key==='dk2');
  if(key==='dk1')say('carR','no2','디지털 키 1은 지원하지 않아요','이번 베타는 디지털 키 2 차량만 신청할 수 있어요.');
  else if(key==='touch')say('carR','no2','디지털 키 2 터치는 지원하지 않아요','차에 폰을 대야 하는 방식은 이번 베타에 참여할 수 없어요.');
  else if(key==='none')say('carR','no2','디지털 키 2가 필요해요','스마트키만으로는 앱을 쓸 수 없어요.');
  else if(key==='unknown')say('carR','','차량 옵션을 먼저 확인해 주세요','제조사에 디지털 키 2(UWB) 장착 여부를 문의하세요.');
  else if(key==='dk2'&&h==='n')say('carR','no2','주머니에 넣은 채 열려야 해요','휴대폰의 UWB 설정과 디지털 키 등록을 확인해 주세요.');
  else if(key==='dk2'&&w==='n')say('carR','no2','삼성월렛 알림 버튼이 필요해요','차 키 등록과 알림 설정을 확인한 뒤 다시 시도하세요.');
  else if(ok&&typed)say('carR','','차량 검토가 필요해요','목록에 없는 차는 대기로 접수하고 개발자가 확인해요.');
  else if(ok&&v.lock==='factory')say('carR','factory','차량 조건 충족 · 순정 잠금 기본',phone?'순정 잠금을 유지할 경우 앱의 자동 잠금은 꺼 두세요.':'위에서 휴대폰도 확인해 주세요.');
  else if(ok)say('carR','ok','차량 신청 조건을 충족해요',phone?'실제 동작은 차량 옵션에 따라 달라질 수 있어요.':'위에서 휴대폰도 확인해 주세요.');
  else if(key==='dk2'&&h==='y'&&w==='y')say('carR','','차종과 연식을 선택해 주세요','');
  else say('carR');
  show('c3',on&&!!phone&&!!ok&&!ticket);show('c4',on&&!!phone&&!!ok&&!!ticket)}
 function detect(){
  var ua=navigator.userAgent,d=navigator.userAgentData;
  (d&&d.getHighEntropyValues?d.getHighEntropyValues(['model','platformVersion']):Promise.resolve({})).catch(function(){return{}}).then(function(h){
   var m=(/SM-[A-Z]\d{3,4}[A-Z]?/.exec((h.model||'')+' '+ua)||[''])[0],v=h.platform==='Android'?parseInt(h.platformVersion,10)||0:0,p=null;
   if(m)LIST.some(function(x){return x.codes.some(function(c){if(m.indexOf(c)===0)p=x;return p})});
   if(/iPhone|iPad/.test(ua))say('auto','','아이폰에서는 쓸 수 없어요','차 키를 등록한 갤럭시가 따로 있으면 아래에서 골라 주세요.');
   else if(p&&v&&v<12)say('auto','no2','안드로이드 12 이상이어야 해요','지금은 안드로이드 '+v+'이에요. 휴대폰을 업데이트한 뒤 다시 열어 주세요.');
   else if(p){show('pickBox',false);show('other',true);setPhone(p,'auto')}
   else if(/Android/.test(ua))say('auto','','휴대폰을 자동으로 알아내지 못했어요','아래에서 기종을 골라 주세요.')})}

 PHONES.forEach(function(g){var o=document.createElement('optgroup');o.label=g[0];g.slice(1).forEach(function(p){opt(o,'갤럭시 '+p[0],p[0])});$('phone').appendChild(o)});opt($('phone'),'x','목록에 없어요');

 function choose(){var v=$('phone').value,u=checked('uwb');show('uwbBox',v==='x');
  setPhone(v==='x'?(u?{name:'목록에 없는 기종',ok:u==='y'}:null):LIST.filter(function(p){return p.name===v})[0],'phoneR');
  if(v==='x'&&u)say('phoneR',u==='y'?'ok':'no2',u==='y'?'휴대폰 조건을 충족해요':'이 휴대폰에서는 쓸 수 없어요',u==='y'?'UWB가 있는 휴대폰이에요.':'UWB가 없어서 폰을 꺼내지 않고는 문을 여닫을 수 없어요.')}
 $('phone').onchange=choose;document.querySelectorAll('[name=uwb]').forEach(function(r){r.onchange=choose});
 $('other').onclick=function(){show('other',false);show('pickBox',true);say('auto');choose();$('phone').focus()};
 function vehicleChanged(){
  document.querySelectorAll('[name=hands],[name=wallet]').forEach(function(r){r.checked=false});
  steps();
 }
 $('car').onchange=function(){
  var c=$('car').value,variants=$('variant');
  variants.length=1;
  vehicles.filter(function(v){return v.car===c}).forEach(function(v){
   var label=v.code+' · '+v.name+(v.code.endsWith(' PE')?' 페이스리프트':v.code==='NX5'?' 풀체인지':'');
   opt(variants,v.code,label+' ('+v.start+')');
  });
  show('variantBox',variants.length>1);setModel();
 };
 $('variant').onchange=setModel;
 $('year').onchange=$('typed').oninput=$('keyType').onchange=vehicleChanged;
 document.querySelectorAll('[name=hands],[name=wallet]').forEach(function(r){r.onchange=steps});
 function freeze(on){
  document.querySelectorAll('#c1 input,#c1 select,#other,#c2 input,#c2 select').forEach(function(el){el.disabled=on});
 }

 $('go').onsubmit=function(ev){ev.preventDefault();fail('e3');var m=$('email').value.trim();
  if(!m||!$('email').checkValidity()){fail('e3','메일 주소를 다시 확인해 주세요.');return $('email').focus()}
  if(!$('safety').checked||!$('consent').checked)return fail('e3','두 가지 모두 읽고 표시해 주세요.');
  freeze(true);busy($('send'),'보내고 있어요');
  post('apply',{phone:phone,variant:$('car').value==='x'?'other':$('variant').value,car:$('car').value==='x'?$('typed').value:$('car').value,year:+$('year').value,hands:checked('hands')==='y',keyType:$('keyType').value,wallet:checked('wallet')==='y',email:m,safety:true,consent:true,website:$('website').value,source:source}).then(function(r){ticket=r.ticket;$('to').textContent=m;$('code').value='';fail('e4');steps();$('code').focus()},function(e){freeze(false);fail('e3',e.error);if(e.why==='closed')load()}).then(function(){busy($('send'))})};
 $('again').onclick=function(){freeze(false);ticket='';steps();$('email').focus()};
 $('conf').onsubmit=function(ev){ev.preventDefault();fail('e4');var c=$('code').value.replace(/\D/g,'');if(c.length!==6)return fail('e4','6자리 숫자를 적어 주세요.');
  busy($('done'),'확인하고 있어요');
  post('confirm',{ticket:ticket,code:c}).then(function(r){done=true;['c1','c2','c3','c4'].forEach(function(i){show(i,false)});
   $('endT').textContent=r.result==='tester'?'베타 테스터로 확정됐어요':'대기 신청이 됐어요';
   $('endP').textContent=r.result==='tester'?'신청 이메일과 확정 코드 6자리로 앱을 내려받고 설정에서 같은 정보로 등록하세요. 메일이 안 보이면 스팸함을 확인하세요.':r.review?'차를 확인한 뒤 메일로 알려 드려요.':'자리가 나면 신청한 순서대로 메일로 알려 드려요.';
   $('end').querySelector('a').hidden=r.result!=='tester';show('end',true);$('end').focus();$('end').scrollIntoView({block:'center'});load()},function(e){fail('e4',e.error);if(e.why==='closed')load()}).then(function(){busy($('done'))})};

 $('cancelGo').onsubmit=function(ev){ev.preventDefault();fail('e5');var m=$('cancelEmail').value.trim();if(!m||!$('cancelEmail').checkValidity())return fail('e5','메일 주소를 다시 확인해 주세요.');
  busy($('cancelSend'),'보내고 있어요');post('cancel-request',{email:m}).then(function(r){cancelTicket=r.ticket;show('cancelGo',false);show('cancelConf',true);$('cancelP').textContent=m+'로 신청한 적이 있으면 확인 번호가 가요. 30분 안에 적어 주세요.';$('cancelCode').focus()},function(e){fail('e5',e.error)}).then(function(){busy($('cancelSend'))})};
 $('cancelConf').onsubmit=function(ev){ev.preventDefault();fail('e5');var c=$('cancelCode').value.replace(/\D/g,'');if(c.length!==6)return fail('e5','6자리 숫자를 적어 주세요.');
  busy($('cancelDone'),'취소하고 있어요');post('cancel',{ticket:cancelTicket,code:c}).then(function(){show('cancelConf',false);$('cancelP').textContent='신청을 취소하고 정보를 지웠어요. 관심 가져 주셔서 고맙습니다.';load()},function(e){fail('e5',e.error)}).then(function(){busy($('cancelDone'))})};
 function hash(){if(location.hash==='#cancel'){$('cancel').open=true;$('cancel').scrollIntoView()}}addEventListener('hashchange',hash);
 detect();load().then(hash);
})();
