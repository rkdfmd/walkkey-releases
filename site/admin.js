(function(){
 const $=id=>document.getElementById(id);
 let ticket='',session=null,timer,hideTimer;
 function page(name){
  ['ask','login','panel'].forEach(id=>$(id).hidden=id!==name);
  $('title').textContent=name==='panel'?'관리자 전용':'관리자 로그인';
  $('status').textContent='';$('otp').value='';
 }
 function clear(){
  clearTimeout(timer);clearTimeout(hideTimer);session=null;ticket='';$('pair').textContent='';page('ask');
 }
 async function post(path,data){
  const r=await fetch('https://walkinoutlock-beta.adh52.workers.dev/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  const body=await r.json();
  if(!r.ok)throw {status:r.status,userMessage:body.error,expired:body.why==='expired'};
  return body;
 }
 async function run(work){
  const buttons=document.querySelectorAll('button');
  if(buttons[0].disabled)return;
  buttons.forEach(b=>b.disabled=true);$('status').textContent='처리 중…';
  try{await work()}catch(e){
   if(e.status===401||e.expired)clear();
   $('status').textContent=e.userMessage||'연결을 확인해 주세요.';
  }finally{buttons.forEach(b=>b.disabled=false)}
 }
 $('ask').onsubmit=e=>{e.preventDefault();run(async()=>{
  ticket=(await post('download-request',{email:$('email').value.trim()})).ticket;page('login');$('otp').focus();
 })};
 $('reset').onclick=clear;
 $('login').onsubmit=e=>{e.preventDefault();run(async()=>{
  session=await post('admin-login',{ticket,code:$('otp').value});
  ticket='';page('panel');$('pair').textContent=session.pairing;
  hideTimer=setTimeout(()=>$('pair').textContent='만료됨',600000);
  timer=setTimeout(clear,1800000);
 })};
 $('apk').onclick=()=>run(async()=>{await downloadApp({adminToken:session.token});$('status').textContent='다운로드를 시작했어요.'});
 $('logout').onclick=()=>run(async()=>{await post('admin-logout',{adminToken:session.token,pairing:session.pairing});clear()});
 addEventListener('pagehide',clear);
})();
