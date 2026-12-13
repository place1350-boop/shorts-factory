const $ = id => document.getElementById(id);
let saved = [], current = null, imageData = null, videoBlob = null, renderTimer = null, narrationFile = null, wakeLock = null, batchRendering = false;
try { saved = JSON.parse(localStorage.getItem("sf_products") || "[]"); } catch { saved = []; }
const W = 1080, H = 1920, FPS = 24, DURATION = 30, SCENE_SECONDS = 5;
const sceneText = [];
function persist(){ localStorage.setItem("sf_products", JSON.stringify(saved)); drawProducts(); }
function esc(s){ return String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function drawProducts(){
  const box=$("products"); if(!box) return; box.innerHTML="";
  if(!saved.length){ box.innerHTML='<p class="hint">저장된 상품 후보가 없습니다.</p>'; return; }
  saved.forEach((p,i)=>{
    const d=document.createElement("div"); d.className="product";
    d.innerHTML=`<strong>${esc(p.name)}</strong><small>${p.price?Number(p.price).toLocaleString()+"원 · ":""}${esc(p.url||"링크 미등록")}</small><div class="actions"><button class="secondary" data-use="${i}">이 상품으로 제작</button><button class="secondary" data-del="${i}">삭제</button></div>`;
    box.appendChild(d);
  });
  box.querySelectorAll("[data-use]").forEach(b=>b.onclick=()=>{ current=saved[+b.dataset.use]; imageData=current.image||null; $("name").value=current.name; $("price").value=current.price||""; $("rating").value=current.rating||""; $("url").value=current.url||""; makeScript(); });
  box.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{ saved.splice(+b.dataset.del,1); persist(); });
}


// Public-search candidate suggestions (not a live Coupang API feed).
const candidateSets = {
 "생활용품": [
  {name:"라이프썸 자동 거품 손세정기 (LFS-HA11)",price:19900,rating:"4.7",reviews:"1,035",source:"오늘의집 검색 결과",url:"https://ohou.se/productions/feed?query=%EC%82%B6%EC%9D%98%EC%A7%88%EC%83%81%EC%8A%B9%ED%85%9C",search:"라이프썸 자동 거품 손세정기"},
  {name:"OLLY 충전식 스텐 센서 디스펜서",price:45800,rating:"4.8",reviews:"83",source:"오늘의집 검색 결과",url:"https://ohou.se/productions/feed?query=%EC%86%90",search:"OLLY 충전식 스텐 센서 디스펜서"},
  {name:"기본에 두툼한 물걸레 청소포",price:12900,rating:"4.8",reviews:"853",source:"오늘의집 검색 결과",url:"https://ohou.se/productions/feed?query=%EC%86%90",search:"기본에 물걸레 청소포"}
 ],
 "주방 정리": [
  {name:"드림홀리데이 싱크롤",price:10900,rating:"4.8",reviews:"119",source:"오늘의집 검색 결과",url:"https://ohou.se/productions/feed?query=%EC%82%B6%EC%9D%98%EC%A7%88%EC%83%81%EC%8A%B9%ED%85%9C",search:"드림홀리데이 싱크롤"},
  {name:"리빙해피 주방수납 모음",price:6800,rating:"4.5",reviews:"1,291",source:"오늘의집 검색 결과",url:"https://ohou.se/productions/feed?query=%EC%82%B6%EC%9D%98%EC%A7%88%EC%83%81%EC%8A%B9%ED%85%9C",search:"리빙해피 주방수납"},
  {name:"HICKIES 주방 회전 트레이",price:2150,rating:"4.7",reviews:"3,079",source:"오늘의집 검색 결과",url:"https://ohou.se/productions/feed?query=%EC%82%B6%EC%9D%98%EC%A7%88%EC%83%81%EC%8A%B9%ED%85%9C",search:"HICKIES 주방 회전 트레이"}
 ],
 "청소용품": [
  {name:"기본에 두툼한 물걸레 청소포",price:12900,rating:"4.8",reviews:"853",source:"오늘의집 검색 결과",url:"https://ohou.se/productions/feed?query=%EC%86%90",search:"기본에 물걸레 청소포"},
  {name:"디어커스 원데이 수세미 에코컷",price:15900,rating:"정보 미확인",reviews:"정보 미확인",source:"랭킹박스 토스쇼핑 주방용품 랭킹",url:"https://rankingbox.kr/toss/best/29967",search:"디어커스 원데이 수세미 에코컷"},
  {name:"한예지 클린터치 위생장갑",price:7900,rating:"정보 미확인",reviews:"정보 미확인",source:"랭킹박스 토스쇼핑 주방용품 랭킹",url:"https://rankingbox.kr/toss/best/29967",search:"한예지 클린터치 위생장갑"}
 ],
 "욕실용품": [
  {name:"라이프썸 자동 거품 손세정기 (LFS-HA11)",price:19900,rating:"4.7",reviews:"1,035",source:"오늘의집 검색 결과",url:"https://ohou.se/productions/feed?query=%EC%82%B6%EC%9D%98%EC%A7%88%EC%83%81%EC%8A%B9%ED%85%9C",search:"라이프썸 자동 거품 손세정기"},
  {name:"무아스 퓨어앤클린 소프트버블 메탈 자동 손세정기",price:44800,rating:"4.9",reviews:"2,320",source:"오늘의집 검색 결과",url:"https://ohou.se/productions/feed?query=%EC%86%90",search:"무아스 자동 손세정기"},
  {name:"오르미 클린덕 자동 거품비누 디스펜서",price:23900,rating:"4.9",reviews:"349",source:"오늘의집 검색 결과",url:"https://ohou.se/productions/feed?query=%EC%86%90",search:"오르미 클린덕 디스펜서"}
 ],
 "수납 정리": [
  {name:"리빙해피 주방수납 모음",price:6800,rating:"4.5",reviews:"1,291",source:"오늘의집 검색 결과",url:"https://ohou.se/productions/feed?query=%EC%82%B6%EC%9D%98%EC%A7%88%EC%83%81%EC%8A%B9%ED%85%9C",search:"리빙해피 주방수납"},
  {name:"홈비 화장대 수납 정리함",price:27900,rating:"4.7",reviews:"829",source:"오늘의집 검색 결과",url:"https://ohou.se/productions/feed?query=%EC%82%B6%EC%9D%98%EC%A7%88%EC%83%81%EC%8A%B9%ED%85%9C",search:"홈비 화장대 수납 정리함"},
  {name:"HICKIES 주방 회전 트레이",price:2150,rating:"4.7",reviews:"3,079",source:"오늘의집 검색 결과",url:"https://ohou.se/productions/feed?query=%EC%82%B6%EC%9D%98%EC%A7%88%EC%83%81%EC%8A%B9%ED%85%9C",search:"HICKIES 주방 회전 트레이"}
 ]
};
function renderCandidates(){
 const box=$("candidateList"), status=$("candidateStatus"), categoryEl=$("candidateCategory");
 if(!box || !status || !categoryEl){
   if(status) status.textContent="오류: 후보 표시 영역을 찾지 못했습니다. 페이지를 새로고침해 주세요.";
   return;
 }
 try{
   const category=categoryEl.value || "생활용품";
   const items=candidateSets[category] || candidateSets["생활용품"];
   if(!Array.isArray(items) || items.length===0) throw new Error("이 분야의 후보가 준비되지 않았습니다.");
   box.innerHTML = items.map((p,i)=>`
    <article class="candidate">
      <strong>${esc(p.name)}</strong>
      <small>참고 가격: ${Number(p.price).toLocaleString("ko-KR")}원 · 평점: ${esc(p.rating)} · 리뷰: ${esc(p.reviews)}<br>
      출처: ${esc(p.source)}<br>이미지: 판매 페이지에서 직접 확인 필요</small>
      <div class="actions">
       <button type="button" class="secondary" data-cand-search="${i}">쿠팡에서 검색</button>
       <button type="button" data-cand-save="${i}">후보 저장</button>
      </div>
    </article>`).join("");
   box.querySelectorAll("[data-cand-search]").forEach(b=>b.addEventListener("click",()=>{
     const p=items[Number(b.dataset.candSearch)];
     window.open("https://www.coupang.com/np/search?q="+encodeURIComponent(p.search),"_blank","noopener");
   }));
   box.querySelectorAll("[data-cand-save]").forEach(b=>b.addEventListener("click",()=>{
     const p=items[Number(b.dataset.candSave)];
     const item={name:p.name,price:String(p.price),rating:p.rating==="정보 미확인"?"":p.rating,url:p.url,image:"",source:p.source,reviews:p.reviews};
     saved.unshift(item); current=item; persist();
     $("name").value=item.name; $("price").value=item.price; $("rating").value=item.rating; $("url").value="";
     status.textContent="저장 완료: "+item.name+" · 판매 페이지에서 최신 가격·평점·이미지를 확인해 주세요.";
   }));
   status.textContent="후보 "+items.length+"개를 표시했어요. 참고 정보이며 쿠팡 판매 정보와 다를 수 있습니다.";
   box.scrollIntoView({behavior:"smooth",block:"nearest"});
 }catch(err){
   box.innerHTML='<p class="hint">후보를 표시하지 못했습니다. 페이지를 새로고침한 뒤 다시 시도해 주세요.</p>';
   status.textContent="후보 표시 오류: "+(err.message || "알 수 없는 오류");
 }
}
window.renderCandidates = renderCandidates;
const candidateButton=$("collectCandidates");
if(candidateButton){
 candidateButton.addEventListener("click", renderCandidates);
 candidateButton.disabled=false;
}
$("candidateCategory").addEventListener("change",()=>{
 const box=$("candidateList");
 if(box && box.innerHTML.trim()) renderCandidates();
});
$("searchBtn").onclick=()=>{ const q=$("query").value.trim(); if(!q)return alert("검색어를 입력해 주세요."); window.open("https://www.coupang.com/np/search?q="+encodeURIComponent(q),"_blank","noopener"); };
$("webSearchBtn").onclick=()=>{ const q=$("query").value.trim(); if(!q)return alert("검색어를 입력해 주세요."); window.open("https://www.google.com/search?q="+encodeURIComponent(q+" 상품 리뷰"),"_blank","noopener"); };
$("photo").onchange=e=>{
  const f=e.target.files[0]; if(!f)return;
  const r=new FileReader(); r.onload=()=>{ imageData=r.result; if(current)current.image=imageData; drawCanvas(buildScenes()); }; r.readAsDataURL(f);
};
$("addProduct").onclick=()=>{
  const name=$("name").value.trim(); if(!name)return alert("상품명을 입력해 주세요.");
  const p={name,price:$("price").value,rating:$("rating").value,url:$("url").value.trim(),image:imageData||""};
  saved.unshift(p); current=p; persist(); alert("상품 후보를 저장했어요.");
};

function updateKoreanVideoSearch(){
 const link=$("findProductVideo");
 const productName=(current?.name || $("name").value || "생활용품").trim();
 if(!link)return;
 const q=productName+" 사용법 리뷰 제품 영상";
 link.href="https://www.youtube.com/results?search_query="+encodeURIComponent(q);
 link.textContent="한국어 상품 영상 검색: "+(productName.length>18?productName.slice(0,18)+"…":productName);
}

function buildScenes(){
  const name=current?.name||$("name").value.trim()||"오늘의 생활 아이템";
  const price=current?.price||$("price").value;
  const benefits=$("benefits").value.split(",").map(x=>x.trim()).filter(Boolean);
  const extra=$("extra").value.trim();
  const style=$("style").value;
  const hook=style==="problem"?"매일 반복되는 작은 불편, 겪고 계신가요?":style==="review"?"구매 전에 살펴볼 만한 생활 아이템, 핵심만 정리했습니다.":"이런 아이템, 알고 계셨나요?";
  return [
    {head:"오늘의 생활 아이템",body:hook,voice:hook},
    {head:name,body:"오늘 살펴볼 제품은 바로 이 상품입니다.",voice:"오늘 살펴볼 제품은 바로 "+name+"입니다."},
    {head:"핵심 체크 포인트",body:benefits.join(" · ")||"제품의 크기와 재질, 작동 방식은 판매 페이지에서 확인하세요.",voice:benefits.length?"입력한 핵심 특징은 "+benefits.join(", ")+"입니다.":"제품의 크기와 재질, 작동 방식은 판매 페이지에서 확인하는 것이 좋겠습니다."},
    {head:"구매 전 체크",body:extra||"실제 크기와 재질, 구성품, 배송 조건을 확인하세요.",voice:extra||"구매 전에는 실제 크기와 재질, 구성품, 배송 조건을 확인해 주세요."},
    {head:price?"등록 당시 가격":"가격·재고 확인",body:price?Number(price).toLocaleString()+"원":"판매 페이지에서 최신 정보 확인",voice:price?"등록 당시 입력한 가격은 "+Number(price).toLocaleString()+"원입니다. 실제 판매 가격은 달라질 수 있습니다.":"가격과 재고는 판매 페이지에서 확인해 주세요."},
    {head:"마무리",body:"실제 구매자 후기와 최신 상품 정보를 확인하세요.",voice:"정리하면, 상품 상세 정보와 실제 구매자 후기를 확인한 뒤 본인에게 필요한 제품인지 판단해 보세요. 이 영상은 확인된 정보 중심의 상품 소개이며 직접 사용 후기는 아닙니다."}
  ];
}
function makeScript(){
  if(!current){
    const n=$("name").value.trim(); if(!n)return alert("먼저 상품을 등록하거나 상품명을 입력해 주세요.");
    current={name:n,price:$("price").value,url:$("url").value};
  }
  const scenes=buildScenes(); sceneText.splice(0,sceneText.length,...scenes);
  const disclosure="이 게시물에는 제휴 링크가 포함될 수 있습니다.";
  $("script").textContent=scenes.map((s,i)=>`[장면 ${i+1}]\n${s.head}\n${s.voice}`).join("\n\n")+"\n\n"+disclosure;
  drawCanvas(scenes);
}
$("makeScript").onclick=makeScript;
$("channel").onchange=()=>{ if(current)makeScript(); };
$("copyScript").onclick=async()=>{ try{ await navigator.clipboard.writeText($("script").textContent); alert("대본을 복사했어요."); }catch{ alert("복사 권한이 없어요. 대본을 길게 눌러 복사해 주세요."); } };
function fitLines(ctx,text,maxWidth,maxLines=4){
  const words=String(text||"").split(/\s+/); const lines=[]; let line="";
  for(const word of words){
    const test=line?line+" "+word:word;
    if(ctx.measureText(test).width>maxWidth && line){ lines.push(line); line=word; } else line=test;
  }
  if(line)lines.push(line);
  if(lines.length>maxLines){ lines.length=maxLines; lines[maxLines-1]=lines[maxLines-1].replace(/[.…]*$/,"")+"…"; }
  return lines;
}
function rounded(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
function drawImageCover(ctx,img,x,y,w,h,zoom=1){
  const scale=Math.max(w/img.width,h/img.height)*zoom, sw=w/scale, sh=h/scale;
  const sx=(img.width-sw)/2, sy=(img.height-sh)/2;
  ctx.drawImage(img,sx,sy,sw,sh,x,y,w,h);
}
function drawScene(ctx,scenes,index,progress){
  const s=scenes[index]||scenes[0]; const title=current?.name||$("name").value||"오늘의 발견";
  ctx.clearRect(0,0,W,H);
  const grad=ctx.createLinearGradient(0,0,W,H);grad.addColorStop(0,"#111d34");grad.addColorStop(1,"#07101e");ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
  if(!batchRendering && productVideoElement && productVideoElement.readyState>=2 && !productVideoElement.paused){
    ctx.save();
    ctx.globalAlpha=.88;
    drawImageCover(ctx,productVideoElement,0,0,W,H,1.04+progress*.05);
    ctx.restore();
    const shade=ctx.createLinearGradient(0,0,0,H);
    shade.addColorStop(0,"rgba(4,10,20,.12)");
    shade.addColorStop(1,"rgba(4,10,20,.82)");
    ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
  }else if(drawScene.cachedImage && drawScene.cachedImage.complete){
    ctx.save();
    ctx.globalAlpha=.76;
    const zoom=1.02+progress*.10;
    drawImageCover(ctx,drawScene.cachedImage,0,0,W,H,zoom);
    ctx.restore();
    const shade=ctx.createLinearGradient(0,0,0,H);
    shade.addColorStop(0,"rgba(4,10,20,.18)");
    shade.addColorStop(1,"rgba(4,10,20,.88)");
    ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
  }
  ctx.fillStyle="#a9cbff";ctx.font="bold 38px system-ui";ctx.fillText("SHORTS FACTORY  •  생활 아이템",68,120);
  ctx.fillStyle="#fff";ctx.font="bold 70px system-ui";
  const headline=fitLines(ctx,s.head,850,3);let y=700-(headline.length-1)*48;
  headline.forEach(line=>{ctx.fillText(line,68,y);y+=100;});
  ctx.fillStyle="#dce7f7";ctx.font="46px system-ui";
  const body=fitLines(ctx,s.body,850,4);y+=70;
  body.forEach(line=>{ctx.fillText(line,68,y);y+=68;});
  ctx.fillStyle="#75d6ae";rounded(ctx,68,1580,944,118,28);
  ctx.fillStyle="#071a16";ctx.font="bold 38px system-ui";ctx.fillText("상세 정보와 최신 가격 확인하기",105,1652);
  ctx.fillStyle="rgba(255,255,255,.72)";ctx.font="28px system-ui";ctx.fillText(`${index+1} / ${scenes.length}  ·  ${title}`,68,1810);
  ctx.save();
  const fade=Math.min(1,progress/.16,(1-progress)/.12);
  ctx.fillStyle=`rgba(5,10,18,${Math.max(0,1-fade)*.72})`;
  ctx.fillRect(0,0,W,H);
  ctx.restore();
  ctx.fillStyle="rgba(255,255,255,.24)";rounded(ctx,68,1850,944,12,6);
  ctx.fillStyle="#75d6ae";rounded(ctx,68,1850,944*((index+progress)/scenes.length),12,6);
}
function drawCanvas(scenes){
  const c=$("preview");if(!c)return;const ctx=c.getContext("2d");
  drawScene(ctx, scenes && scenes.length ? scenes : (sceneText.length ? sceneText : buildScenes()), 0, 0);
}
function download(name,blob){
  const a=document.createElement("a"),u=URL.createObjectURL(blob);a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),5000);
}
$("downloadSrt").onclick=()=>{
  const scenes=sceneText.length?sceneText:buildScenes();const s=scenes.map((s,i)=>{
    const start=i*SCENE_SECONDS,end=(i+1)*SCENE_SECONDS;
    const stamp=t=>`00:00:${String(t).padStart(2,"0")},000`;
    return `${i+1}\n${stamp(start)} --> ${stamp(end)}\n${s.voice}\n`;
  }).join("\n");
  download("shorts-captions.srt",new Blob([s],{type:"text/plain;charset=utf-8"}));
};
function speakAllScenes(){
  if(!("speechSynthesis" in window)){ alert("이 브라우저는 한국어 음성 읽기를 지원하지 않습니다."); return; }
  speechSynthesis.cancel();
  const scenes=sceneText.length?sceneText:buildScenes();
  const fullText=scenes.map(s=>s.voice).join(" ");
  const utterance=new SpeechSynthesisUtterance(fullText);
  utterance.lang="ko-KR"; utterance.rate=1.02; utterance.pitch=1;
  const voices=speechSynthesis.getVoices();
  const koreanVoice=voices.find(v=>v.lang && v.lang.toLowerCase().startsWith("ko"));
  if(koreanVoice) utterance.voice=koreanVoice;
  speechSynthesis.speak(utterance);
  $("voicePreviewStatus").textContent="한국어 음성 미리 듣기 재생 중입니다. 브라우저 음성은 다운로드 영상에 자동 포함되지 않습니다.";
}
$("speakScript").onclick=speakAllScenes;
$("autoPrepare").onclick=()=>{ makeScript(); speakAllScenes(); };

$("stopSpeech").onclick=()=>{if("speechSynthesis"in window)speechSynthesis.cancel();$("voicePreviewStatus").textContent="음성을 정지했습니다.";};
let productVideoElement=null, productVideoObjectUrl=null;
$("productVideoFile").onchange=e=>{
 const file=e.target.files?.[0];
 if(!file)return;
 if(productVideoObjectUrl)URL.revokeObjectURL(productVideoObjectUrl);
 productVideoObjectUrl=URL.createObjectURL(file);
 productVideoElement=document.createElement("video");
 productVideoElement.src=productVideoObjectUrl;
 productVideoElement.muted=true;
 productVideoElement.loop=true;
 productVideoElement.playsInline=true;
 productVideoElement.preload="auto";
 productVideoElement.onloadeddata=()=>{
   $("clipStatus").textContent="영상 준비 완료: "+file.name+" · "+Math.round((file.size/1024/1024)*10)/10+"MB";
   productVideoElement.play().then(()=>productVideoElement.pause()).catch(()=>{});
   drawCanvas(sceneText.length?sceneText:buildScenes());
 };
 productVideoElement.onerror=()=>{$("clipStatus").textContent="이 영상 파일을 읽을 수 없습니다. MP4(H.264) 파일을 사용해 주세요.";productVideoElement=null;};
};
$("voiceFile").onchange=e=>{
  narrationFile=e.target.files && e.target.files[0] ? e.target.files[0] : null;
  $("videoStatus").textContent=narrationFile ? `내레이션 파일 선택됨: ${narrationFile.name}` : "내레이션 파일이 선택되지 않았습니다.";
};
async function preloadProductImage(){
  drawScene.cachedImage=null;
  if(!imageData) return null;
  const img=new Image();
  img.src=imageData;
  await new Promise((resolve,reject)=>{
    img.onload=resolve;
    img.onerror=()=>reject(new Error("상품 이미지 파일을 읽지 못했습니다."));
  });
  drawScene.cachedImage=img;
  return img;
}
$("renderVideo").onclick=async()=>{
  const scenes=sceneText.length?sceneText:buildScenes();
  if(!scenes.length)return alert("먼저 대본을 만들어 주세요.");
  const c=$("preview"),ctx=c.getContext("2d");
  if(!c.captureStream||!window.MediaRecorder)return alert("Chrome 최신 버전에서 다시 시도해 주세요.");
  if(renderTimer)cancelAnimationFrame(renderTimer);
  $("renderVideo").disabled=true;
  $("downloadVideo").disabled=true;
  videoBlob=null;
  try{
    await preloadProductImage();
    if(navigator.wakeLock && navigator.wakeLock.request){
      try{ wakeLock=await navigator.wakeLock.request("screen"); }catch(e){}
    }
    const canvasStream=c.captureStream(FPS);
    if(productVideoElement){
      try{productVideoElement.currentTime=0;await productVideoElement.play();}catch(e){}
    }
    let mixedStream=canvasStream;
    let audioContext=null, audioSource=null, audioDestination=null;
    if(narrationFile){
      audioContext=new (window.AudioContext||window.webkitAudioContext)();
      await audioContext.resume();
      const buffer=await audioContext.decodeAudioData(await narrationFile.arrayBuffer());
      audioSource=audioContext.createBufferSource();
      audioSource.buffer=buffer;
      audioDestination=audioContext.createMediaStreamDestination();
      const gain=audioContext.createGain();
      gain.gain.value=1;
      audioSource.connect(gain);
      gain.connect(audioDestination);
      mixedStream=new MediaStream([
        ...canvasStream.getVideoTracks(),
        ...audioDestination.stream.getAudioTracks()
      ]);
    }
    const chunks=[];
    const mime=["video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm;codecs=vp9","video/webm"].find(t=>MediaRecorder.isTypeSupported(t))||"";
    const rec=new MediaRecorder(mixedStream,mime?{mimeType:mime,videoBitsPerSecond:5000000}: {videoBitsPerSecond:5000000});
    rec.ondataavailable=e=>{if(e.data && e.data.size)chunks.push(e.data);};
    rec.onerror=()=>{
      $("videoStatus").textContent="영상 생성 중 오류가 발생했습니다. Chrome에서 다시 시도해 주세요.";
      $("renderVideo").disabled=false;
    };
    rec.onstop=async()=>{
      videoBlob=new Blob(chunks,{type:rec.mimeType||"video/webm"});
      $("downloadVideo").disabled=!videoBlob.size;
      $("videoStatus").textContent=`완료: 약 30초 · 1080×1920 · ${narrationFile?"내레이션 포함":"무음"} · ${Math.round(videoBlob.size/1024/1024*10)/10}MB · WebM`;
      mixedStream.getTracks().forEach(t=>t.stop());
      if(productVideoElement)productVideoElement.pause();
      if(audioContext){try{await audioContext.close();}catch(e){}}
      if(wakeLock){try{await wakeLock.release();}catch(e){} wakeLock=null;}
      $("renderVideo").disabled=false;
    };
    rec.start(1000);
    if(audioSource) audioSource.start(0);
    const started=performance.now();
    const drawFrame=now=>{
      const elapsed=Math.min(DURATION,(now-started)/1000);
      const index=Math.min(scenes.length-1,Math.floor(elapsed/SCENE_SECONDS));
      const progress=(elapsed-index*SCENE_SECONDS)/SCENE_SECONDS;
      drawScene(ctx,scenes,index,Math.min(1,progress));
      $("videoStatus").textContent=`영상 생성 중… ${Math.floor(elapsed)} / ${DURATION}초 · 페이지를 닫지 마세요.`;
      if(elapsed>=DURATION){
        drawScene(ctx,scenes,scenes.length-1,1);
        setTimeout(()=>{if(rec.state!=="inactive")rec.stop();},250);
      }else{
        renderTimer=requestAnimationFrame(drawFrame);
      }
    };
    renderTimer=requestAnimationFrame(drawFrame);
  }catch(err){
    $("videoStatus").textContent="영상 생성 실패: "+(err && err.message ? err.message : "파일을 확인해 주세요.");
    $("renderVideo").disabled=false;
    if(wakeLock){try{await wakeLock.release();}catch(e){} wakeLock=null;}
  }
};
$("downloadVideo").onclick=()=>{if(videoBlob)download("shorts-factory-30s.webm",videoBlob);};

async function renderSavedProductsBatch(){
  const items=saved.slice(0,3);
  if(items.length<3){
    alert("일괄 제작하려면 상품 후보를 최소 3개 저장해 주세요.");
    return;
  }
  if($("renderVideo").disabled)return;
  const batchButton=$("batchRender");
  batchButton.disabled=true;
  batchRendering=true;
  if(productVideoElement)productVideoElement.pause();
  const previous={current,imageData,name:$("name").value,price:$("price").value,rating:$("rating").value,url:$("url").value};
  const results=[];
  try{
    for(let i=0;i<items.length;i++){
      const p=items[i];
      current=p;
      imageData=p.image||null;
      $("name").value=p.name||"";
      $("price").value=p.price||"";
      $("rating").value=p.rating||"";
      $("url").value=p.url||"";
      const scenes=buildScenes();
      sceneText.splice(0,sceneText.length,...scenes);
      $("script").textContent=scenes.map((s,n)=>"[장면 "+(n+1)+"]\\n"+s.head+"\\n"+s.voice).join("\\n\\n")+"\\n\\n이 게시물에는 제휴 링크가 포함될 수 있습니다.";
      drawCanvas(scenes);
      $("batchStatus").textContent=(i+1)+" / 3 제작 중: "+p.name+" · 약 30초가 걸립니다.";
      $("renderVideo").click();
      const started=Date.now();
      while($("renderVideo").disabled || !videoBlob){
        if(Date.now()-started>60000)throw new Error(p.name+" 영상 제작 시간이 초과됐습니다.");
        await new Promise(resolve=>setTimeout(resolve,400));
      }
      if(!videoBlob || !videoBlob.size)throw new Error(p.name+" 영상 파일을 만들지 못했습니다.");
      const safeName=(p.name||"상품").replace(/[\\/:*?"<>|]/g,"_").slice(0,40);
      download("shorts-"+(i+1)+"-"+safeName+".webm",videoBlob);
      results.push(p.name);
      await new Promise(resolve=>setTimeout(resolve,900));
    }
    $("batchStatus").textContent="완료! 3개 영상 저장을 요청했습니다. 브라우저에서 여러 파일 다운로드를 허용해 주세요.";
  }catch(err){
    $("batchStatus").textContent="일괄 제작 중단: "+(err.message||"오류가 발생했습니다.")+" · 완료된 영상 "+results.length+"개";
  }finally{
    batchRendering=false;
    current=previous.current;
    imageData=previous.imageData;
    $("name").value=previous.name;
    $("price").value=previous.price;
    $("rating").value=previous.rating;
    $("url").value=previous.url;
    drawCanvas(sceneText.length?sceneText:buildScenes());
    updateKoreanVideoSearch();
    batchButton.disabled=false;
  }
}
$("batchRender").addEventListener("click",renderSavedProductsBatch);

drawProducts();updateKoreanVideoSearch();drawCanvas(buildScenes());
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
