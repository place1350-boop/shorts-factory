const $ = id => document.getElementById(id);
let saved = [], current = null, imageData = null, videoBlob = null, renderTimer = null;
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
function buildScenes(){
  const name=current?.name||$("name").value.trim()||"오늘의 생활 아이템";
  const price=current?.price||$("price").value;
  const benefits=$("benefits").value.split(",").map(x=>x.trim()).filter(Boolean);
  const extra=$("extra").value.trim();
  const jp=$("channel").value==="jp_ig", style=$("style").value;
  if(jp){
    const hook=style==="problem"?"こんな小さな不便、ありませんか？":style==="review"?"毎日に役立つアイテムを紹介！":"これ、知っていましたか？";
    return [
      {head:"今日の便利アイテム",body:hook,voice:hook},
      {head:name,body:"今回チェックするのはこちら。",voice:name+"。今回チェックするのはこちらです。"},
      {head:"注目ポイント",body:benefits.join("・")||"商品の特徴を販売ページで確認しましょう。",voice:benefits.length?"注目ポイントは"+benefits.join("、")+"です。":"商品の特徴を販売ページで確認しましょう。"},
      {head:"使い方をチェック",body:extra||"サイズや使い方を商品ページで確認。",voice:extra||"サイズや使い方を商品ページで確認しましょう。"},
      {head:price?"価格の目安":"購入前に確認",body:price?Number(price).toLocaleString()+"ウォン":"価格・在庫・仕様は販売ページへ",voice:price?"登録時の価格は"+Number(price).toLocaleString()+"ウォンです。":"価格、在庫、仕様は販売ページで確認してください。"},
      {head:"気になったらチェック",body:"商品情報は販売ページで確認！",voice:"気になったら商品情報をチェックしてみてください。価格や在庫は変更される場合があります。"}
    ];
  }
  const hook=style==="problem"?"毎일 반복되는 작은 불편, 겪고 계신가요?":style==="review"?"생활을 조금 편하게 해줄 아이템을 소개합니다.":"이런 아이템, 알고 계셨나요?";
  return [
    {head:"오늘의 생활 아이템",body:hook,voice:hook},
    {head:name,body:"오늘 살펴볼 제품은 바로 이 상품입니다.",voice:"오늘 살펴볼 제품은 바로 "+name+"입니다."},
    {head:"눈여겨볼 특징",body:benefits.join(" · ")||"상품 상세 설명에서 주요 특징을 확인해 보세요.",voice:benefits.length?"눈여겨볼 특징은 "+benefits.join(", ")+"입니다.":"상품 상세 설명에서 주요 특징을 확인해 보세요."},
    {head:"사용 전 확인할 점",body:extra||"크기와 사용 방법, 구성품을 구매 전에 확인하세요.",voice:extra||"크기와 사용 방법, 구성품을 구매 전에 확인하는 것이 좋습니다."},
    {head:price?"등록 당시 가격":"가격·재고 확인",body:price?Number(price).toLocaleString()+"원":"판매 페이지에서 최신 정보 확인",voice:price?"등록 당시 입력한 가격은 "+Number(price).toLocaleString()+"원입니다. 실제 판매 가격은 달라질 수 있습니다.":"가격과 재고는 판매 페이지에서 확인해 주세요."},
    {head:"구매 전 마지막 체크",body:"후기와 상세 정보를 확인해 보세요.",voice:"관심이 있다면 구매 전에 최신 후기와 상세 정보를 확인해 보세요. 가격과 구성은 변경될 수 있습니다."}
  ];
}
function makeScript(){
  if(!current){
    const n=$("name").value.trim(); if(!n)return alert("먼저 상품을 등록하거나 상품명을 입력해 주세요.");
    current={name:n,price:$("price").value,url:$("url").value};
  }
  const scenes=buildScenes(); sceneText.splice(0,sceneText.length,...scenes);
  const jp=$("channel").value==="jp_ig";
  const disclosure=jp?"広告・アフィリエイトリンクを含む場合があります。":"이 게시물에는 제휴 링크가 포함될 수 있습니다.";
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
  if(imageData){
    const img=new Image();
    if(drawScene.cachedImage?.src===imageData && drawScene.cachedImage.complete){
      ctx.save();ctx.globalAlpha=.68;drawImageCover(ctx,drawScene.cachedImage,0,0,W,H,1+progress*.07);ctx.restore();
      const shade=ctx.createLinearGradient(0,0,0,H);shade.addColorStop(0,"rgba(4,10,20,.25)");shade.addColorStop(1,"rgba(4,10,20,.92)");ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
    } else {
      img.onload=()=>{drawScene.cachedImage=img;};img.src=imageData;
    }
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
$("speakScript").onclick=()=>{
  if(!("speechSynthesis" in window))return alert("이 브라우저는 음성 읽기를 지원하지 않습니다.");
  speechSynthesis.cancel();const scenes=sceneText.length?sceneText:buildScenes();
  const jp=$("channel").value==="jp_ig";
  scenes.forEach((s,i)=>{const u=new SpeechSynthesisUtterance(s.voice);u.lang=jp?"ja-JP":"ko-KR";u.rate=1.02;u.pitch=1;setTimeout(()=>speechSynthesis.speak(u),i*5000);});
};
$("stopSpeech").onclick=()=>{if("speechSynthesis"in window)speechSynthesis.cancel();};
$("renderVideo").onclick=async()=>{
  const scenes=sceneText.length?sceneText:buildScenes();if(!scenes.length)return alert("먼저 대본을 만들어 주세요.");
  const c=$("preview"),ctx=c.getContext("2d");
  if(!c.captureStream||!window.MediaRecorder)return alert("Chrome 최신 버전에서 다시 시도해 주세요.");
  if(renderTimer)clearInterval(renderTimer);
  const stream=c.captureStream(FPS),chunks=[];
  const mime=["video/webm;codecs=vp9","video/webm;codecs=vp8","video/webm"].find(t=>MediaRecorder.isTypeSupported(t))||"";
  const rec=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);
  rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};
  rec.onerror=()=>{$("videoStatus").textContent="영상 생성 중 오류가 발생했습니다.";};
  rec.onstop=()=>{
    videoBlob=new Blob(chunks,{type:"video/webm"});$("downloadVideo").disabled=!videoBlob.size;
    $("videoStatus").textContent=`완료: ${DURATION}초 · 9:16 · ${Math.round(videoBlob.size/1024/1024*10)/10}MB · WebM`;
    stream.getTracks().forEach(t=>t.stop());
  };
  $("renderVideo").disabled=true;$("videoStatus").textContent="30초 영상 생성 중… 화면을 닫지 마세요.";
  rec.start(250);
  const start=performance.now();
  renderTimer=setInterval(()=>{
    const elapsed=(performance.now()-start)/1000;
    const index=Math.min(scenes.length-1,Math.floor(elapsed/SCENE_SECONDS));
    const progress=(elapsed%SCENE_SECONDS)/SCENE_SECONDS;
    drawScene(ctx,scenes,index,progress);
    if(elapsed>=DURATION){
      clearInterval(renderTimer);renderTimer=null;rec.stop();$("renderVideo").disabled=false;
      drawScene(ctx,scenes,scenes.length-1,1);
    }
  },1000/FPS);
};
$("downloadVideo").onclick=()=>{if(videoBlob)download("shorts-factory-30s.webm",videoBlob);};
drawProducts();drawCanvas(buildScenes());
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
