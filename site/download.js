async function downloadApp(data){
   var r=await fetch('https://walkinoutlock-beta.adh52.workers.dev/download',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
   if(!r.ok)throw {status:r.status,userMessage:(await r.json()).error};
   var file=await r.blob(),digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());
   var sum=Array.from(new Uint8Array(digest),function(b){return b.toString(16).padStart(2,'0')}).join('');
   if(sum!==r.headers.get('x-apk-sha256'))throw {userMessage:'파일 검증에 실패해 저장하지 않았어요. 다시 시도해 주세요.'};
   var a=document.createElement('a'),name=/walkinoutlock-\d+\.\d+\.\d+\.apk/.exec(r.headers.get('content-disposition')||'');
   a.href=URL.createObjectURL(file);a.download=name?name[0]:'walkinoutlock.apk';
   document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},60000);
}
