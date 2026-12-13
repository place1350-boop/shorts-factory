const $=id=>document.getElementById(id);
let saved=[], current=null, imageData=null, videoBlob=null;
try{saved=JSON.parse(localStorage.getItem("sf_products")||"[]")}catch(e){saved=[]}
function persist(){localStorage.setItem("sf_products",JSON.stringify(saved));drawProducts()}
function drawProducts(){
 const box=$("products");box.innerHTML="";
 if(!saved.length){box.innerHTML='<p class="hint">저장된 상품 후보가 없습니다.</p>';return}
 saved.forEach((p,i)=>{const d=document.createElement("div");d.className="product";d.innerHTML=`<strong>${esc(p.name)}</strong><small>${p.price?Number(p.price).toLocaleString()+"원 · ":""}${esc(p.url||"링크 미등록")}</small><div class="actions"><button class="secondary" data-use="${i}">이 상품으로 제작</button><button class="secondary" data-del="${i}">삭제</button></div>`;box.appendChild(d)});
 box.querySelectorAll("[data-use]").forEach(b=>b.onclick=()=>{current=saved[+b.dataset.use];imageData=current.image||null;$("name").value=current.name;$("price").value=current.price||"";$("rating").value=current.rating||"";$("url").value=current.url||"";makeScript()});
 box.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{saved.splice(+b.dataset.del,1);persist()})
}
function esc(s){return String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
$("searchBtn").onclick=()=>{let q=$("query").value.trim();if(!q)return alert("검색어를 입력해 주세요.");open("https://www.coupang.com/np/search?q="+encodeURIComponent(q),"_blank","noopener")};
$("webSearchBtn").onclick=()=>{let q=$("query").value.trim();if(!q)return alert("검색어를 입력해 주세요.");open("https://www.google.com/search?q="+encodeURIComponent(q+" 상품 리뷰"),"_blank","noopener")};
$("photo").onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{imageData=r.result};r.readAsDataURL(f)};
$("addProduct").onclick=()=>{const name=$("name").value.trim();if(!name)return alert("상품명을 입력해 주세요.");const p={name,price:$("price").value,rating:$("rating").value,url:$("url").value.trim(),image:imageData||""};saved.unshift(p);current=p;persist();alert("상품 후보를 저장했어요.")};
function makeScript(){
 if(!current){const n=$("name").value.trim();if(!n)return alert("먼저 상품을 등록하거나 상품명을 입력해 주세요.");current={name:n,price:$("price").value,url:$("url").value}}
 const jp=$("channel").value==="jp_ig", style=$("style").value, name=current.name, price=current.price?Number(current.price).toLocaleString()+(jp?"ウォン":"원"):"";
 const benefits=$("benefits").value.split(",").map(x=>x.trim()).filter(Boolean);
 let lines;
 if(jp){
  const intro=style==="problem"?"こんな不便、ありませんか？":style==="review"?"気になる便利アイテムを紹介！":"これ、知っていましたか？";
  lines=[intro, name+"をチェックしてみました。", benefits.length?"注目ポイント："+benefits.join("・")+"。":"商品の特徴を確認してから選びましょう。",price?"価格の目安は"+price+"です。":"価格や在庫は販売ページで確認してください。","気になったら商品ページをチェック！","※価格・在庫・仕様は変更される場合があります。"];
 }else{
  const intro=style==="problem"?"이런 불편함, 한 번쯤 겪어보셨죠?":style==="review"?"요즘 눈여겨볼 실용 아이템!":"이 제품, 알고 계셨나요?";
  lines=[intro,name+"을(를) 살펴봤습니다.",benefits.length?"눈여겨볼 특징은 "+benefits.join(", ")+"입니다.":"구매 전 실제 상품 설명과 후기를 확인해 보세요.",price?"가격은 등록 당시 "+price+"입니다.":"가격과 재고는 판매 페이지에서 확인하세요.","궁금하다면 상품 정보를 확인해 보세요.","※ 가격·재고·구성은 변경될 수 있습니다."];
 }
 const disclosure=jp?"広告・アフィリエイトリンクを含む場合があります。":"이 게시물에는 제휴 링크가 포함될 수 있습니다.";
 $("script").textContent=lines.join("\n\n")+"\n\n"+disclosure;
 drawCanvas(lines);
}
$("makeScript").onclick=makeScript;
$("channel").onchange=()=>{if(current)makeScript()};
$("copyScript").onclick=async()=>{try{await navigator.clipboard.writeText($("script").textContent);alert("대본을 복사했어요.")}catch(e){alert("복사 권한이 없어요. 대본을 길게 눌러 복사해 주세요.")}};
function drawCanvas(lines){
 const c=$("preview"),ctx=c.getContext("2d"),title=current?.name||$("name").value||"추천 아이템";
 ctx.fillStyle="#101827";ctx.fillRect(0,0,c.width,c.height);
 if(imageData){const img=new Image();img.onload=()=>{ctx.globalAlpha=.28;ctx.drawImage(img,0,0,c.width,c.height);ctx.globalAlpha=1;paint()};img.src=imageData}else paint();
 function paint(){
  ctx.fillStyle="#7db4ff";ctx.font="bold 34px sans-serif";ctx.fillText("오늘의 발견",54,105);
  ctx.fillStyle="#fff";ctx.font="bold 62px sans-serif";wrap(ctx,title,54,330,610,78);
  ctx.fillStyle="#d6e4f8";ctx.font="36px sans-serif";let txt=lines[0]||"궁금한 상품";wrap(ctx,txt,54,650,610,54);
  ctx.fillStyle="#91e4bf";ctx.font="bold 30px sans-serif";ctx.fillText("상품 정보는 링크에서 확인",54,1120);
  ctx.fillStyle="#9baac0";ctx.font="22px sans-serif";ctx.fillText("가격·재고는 판매처 기준",54,1180);
 }
}
function wrap(ctx,text,x,y,maxW,lineH){let words=String(text).split(" "),line="";for(const w of words){let test=line?line+" "+w:w;if(ctx.measureText(test).width>maxW&&line){ctx.fillText(line,x,y);line=w;y+=lineH}else line=test}ctx.fillText(line,x,y)}
function download(name,blob){const a=document.createElement("a"),u=URL.createObjectURL(blob);a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),3000)}
$("downloadSrt").onclick=()=>{const lines=$("script").textContent.split(/\n+/).filter(Boolean);if(!lines.length)return;let s=lines.map((t,i)=>`${i+1}\n00:00:${String(i*3).padStart(2,"0")},000 --> 00:00:${String(i*3+3).padStart(2,"0")},000\n${t}\n`).join("\n");download("shorts-captions.srt",new Blob([s],{type:"text/plain;charset=utf-8"}))};
$("renderVideo").onclick=async()=>{
 const c=$("preview");if(!$("script").textContent||$("script").textContent.startsWith("상품을 저장"))return alert("먼저 대본을 만들어 주세요.");
 if(!c.captureStream||!window.MediaRecorder)return alert("이 브라우저는 영상 녹화를 지원하지 않습니다. Chrome 최신 버전에서 다시 시도해 주세요.");
 const ctx=c.getContext("2d"),stream=c.captureStream(24),chunks=[];
 const mime=MediaRecorder.isTypeSupported("video/webm;codecs=vp9")?"video/webm;codecs=vp9":"video/webm";
 const rec=new MediaRecorder(stream,{mimeType:mime});rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
 rec.onstop=()=>{videoBlob=new Blob(chunks,{type:"video/webm"});$("downloadVideo").disabled=false;$("videoStatus").textContent="영상 생성 완료! 저장 버튼을 눌러 기기에 저장하세요."};
 rec.start();$("videoStatus").textContent="영상 생성 중…";
 const original=ctx.getImageData(0,0,c.width,c.height);
 let frame=0;const timer=setInterval(()=>{frame++;ctx.putImageData(original,0,0);ctx.fillStyle="rgba(0,0,0,.28)";ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle="#fff";ctx.font="bold 38px sans-serif";ctx.fillText("SHORTS FACTORY",48,1240);if(frame>=120){clearInterval(timer);rec.stop();stream.getTracks().forEach(t=>t.stop());ctx.putImageData(original,0,0)}},1000/24);
};
$("downloadVideo").onclick=()=>{if(videoBlob)download("shorts-factory.webm",videoBlob)};
drawProducts();drawCanvas(["상품 후보를 선택하고 대본을 만들어 주세요."]);
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
