const $ = id => document.getElementById(id);
let saved = [], current = null, imageData = null, videoBlob = null, renderTimer = null, narrationFile = null, wakeLock = null, batchRendering = false;
try { saved = JSON.parse(localStorage.getItem("sf_products") || "[]"); } catch { saved = []; }
const W = 1080, H = 1920, FPS = 24, DURATION = 30, SCENE_SECONDS = 5;
const getSceneSeconds=()=>2.5;
const sceneText = [];

let contentMode="knowledge";
let sourceAttribution="";
let sourceVideoUrl="";
let sourceVideos=[];
const knowledgeBank = {
 "우주":[
  {title:"우주에서는 소리가 들리지 않을까?",hook:"우주에서 폭발이 일어나도 소리가 들리지 않는 이유, 알고 있나요?",facts:["소리는 공기나 물 같은 매질의 진동으로 전달됩니다.","우주 공간은 대부분 진공에 가까워 소리를 전달할 매질이 거의 없습니다.","그래서 우주 공간을 직접 지나가는 소리는 들을 수 없습니다."],payoff:"영화 속 우주 전투 장면의 큰 폭발음은 관객을 위한 연출입니다.",source:"NASA의 진공·소리 설명 자료를 참고해 추가 확인하세요."},
  {title:"태양빛이 지구에 도착하는 시간",hook:"지금 보는 태양은 약 8분 전 모습이라는 사실, 알고 있었나요?",facts:["빛은 진공에서 초속 약 30만 km로 이동합니다.","태양과 지구 사이의 평균 거리는 약 1억 5천만 km입니다.","그래서 태양빛이 지구까지 오는 데 약 8분 20초가 걸립니다."],payoff:"즉 지금 태양을 본다는 건 아주 조금 과거의 태양을 보는 것입니다.",source:"NASA 태양·지구 거리와 빛의 속도 자료 기준."},
  {title:"달은 왜 항상 같은 면만 보일까?",hook:"달은 지구를 돌면서도 왜 늘 비슷한 얼굴만 보여줄까요?",facts:["달은 지구 주위를 한 바퀴 도는 시간과 스스로 한 바퀴 도는 시간이 거의 같습니다.","이 현상을 조석 고정이라고 부릅니다.","그래서 지구에서는 달의 거의 같은 면을 계속 보게 됩니다."],payoff:"달의 뒷면도 햇빛을 받습니다. 단지 지구에서 잘 보이지 않을 뿐입니다.",source:"NASA 달 관측 자료 기준."}
 ],
 "인체":[
  {title:"피부가 물에 오래 닿으면 쭈글해지는 이유",hook:"목욕을 오래 하면 손가락 끝이 쭈글쭈글해지는 이유는 뭘까요?",facts:["손가락과 발가락의 주름은 물을 단순히 흡수해서 생기는 현상만은 아닙니다.","자율신경계가 혈관을 수축시키는 반응이 관여합니다.","그 결과 손끝 피부 표면에 주름이 더 뚜렷해집니다."],payoff:"몸이 물속 환경에 반응하는 생리 현상인 셈입니다.",source:"신경계와 피부 주름 반응에 관한 생리학 연구 기준."},
  {title:"하품은 왜 전염될까?",hook:"옆 사람이 하품하면 나도 하품하고 싶어지는 이유가 있습니다.",facts:["다른 사람의 하품을 보거나 듣고 하품이 나오는 현상을 전염성 하품이라고 합니다.","사람뿐 아니라 일부 사회적 동물에서도 관찰됩니다.","공감이나 사회적 주의와 관련 있다는 연구가 있지만 정확한 원인은 아직 완전히 밝혀지지 않았습니다."],payoff:"하품의 전염은 익숙한 현상이지만 과학적으로는 아직 연구가 진행 중입니다.",source:"전염성 하품 관련 행동과학 연구 기준."},
  {title:"뇌는 잠자는 동안에도 바쁠까?",hook:"잠들면 뇌도 완전히 쉬는 걸까요? 사실은 그렇지 않습니다.",facts:["수면 중에도 뇌는 여러 활동을 계속합니다.","수면은 기억을 정리하고 학습한 정보를 처리하는 데 중요한 역할을 합니다.","수면 단계에 따라 뇌 활동 양상도 달라집니다."],payoff:"잠은 뇌를 끄는 시간이 아니라 다른 방식으로 작동하는 시간입니다.",source:"NIH 수면 연구 자료 기준."}
 ],
 "동물":[
  {title:"문어의 심장은 몇 개일까?",hook:"문어는 심장이 하나가 아니라는 사실, 알고 있었나요?",facts:["문어는 심장이 세 개 있습니다.","두 개는 아가미로 혈액을 보내고, 나머지 하나는 몸 전체로 혈액을 보냅니다.","문어의 혈액은 산소 운반에 구리를 포함한 헤모시아닌을 사용해 푸른빛을 띱니다."],payoff:"심장 세 개와 푸른 혈액. 문어는 정말 독특한 동물입니다.",source:"해양생물학의 문어 순환계 설명 기준."},
  {title:"꿀벌은 춤으로 길을 알려줄까?",hook:"꿀벌은 먹이가 있는 방향을 동료에게 춤으로 알려줍니다.",facts:["꿀벌은 먹이를 찾으면 벌집으로 돌아와 춤을 춥니다.","춤의 방향과 움직임은 먹이의 방향과 거리에 관한 정보를 전달합니다.","이 행동을 와글댄스 또는 꼬리춤이라고 부릅니다."],payoff:"작은 벌의 춤이 동료에게 보내는 길 안내인 셈입니다.",source:"꿀벌의 와글댄스 행동 연구 기준."},
  {title:"수달은 왜 손을 잡고 잘까?",hook:"수달이 물 위에서 손을 잡고 있는 사진, 본 적 있나요?",facts:["일부 해달은 쉬거나 잠잘 때 서로 떨어져 떠내려가지 않도록 몸을 맞대기도 합니다.","해조류에 몸을 감아 위치를 유지하는 행동도 관찰됩니다.","모든 수달이 항상 손을 잡고 자는 것은 아닙니다."],payoff:"귀여운 장면 뒤에는 물살에 떠내려가지 않으려는 행동이 숨어 있습니다.",source:"해달의 휴식 행동에 관한 동물행동학 자료 기준."}
 ],
 "과학":[
  {title:"뜨거운 물이 더 빨리 얼 수 있을까?",hook:"뜨거운 물이 차가운 물보다 먼저 얼 수 있다는 이야기가 있습니다.",facts:["이 현상은 음펨바 효과라고 불립니다.","특정 조건에서 뜨거운 물이 더 빨리 얼었다는 관찰이 보고됐습니다.","하지만 용기, 증발, 대류, 냉각 조건 등에 따라 결과가 달라져 항상 성립하는 법칙은 아닙니다."],payoff:"핵심은 뜨거운 물이 언제나 먼저 언다는 뜻은 아니라는 점입니다.",source:"음펨바 효과 관련 물리학 연구 기준."},
  {title:"금속은 왜 차갑게 느껴질까?",hook:"같은 방에 둔 나무와 금속, 왜 금속이 더 차갑게 느껴질까요?",facts:["두 물체의 실제 온도가 같아도 손에서 열을 빼앗는 속도는 다릅니다.","금속은 나무보다 열전도율이 높아 손의 열을 빠르게 이동시킵니다.","그래서 금속이 더 차갑게 느껴집니다."],payoff:"금속이 꼭 더 낮은 온도라서가 아니라 열이 이동하는 속도 차이 때문입니다.",source:"열전도와 열평형의 기초 물리학 기준."},
  {title:"하늘은 왜 파랗게 보일까?",hook:"하늘이 파란 건 바다가 비쳐서가 아닙니다.",facts:["햇빛은 여러 색의 빛이 섞여 있습니다.","대기 분자는 짧은 파장의 빛을 긴 파장보다 더 많이 산란시킵니다.","파란빛이 우리 눈에 여러 방향에서 들어오기 때문에 하늘이 파랗게 보입니다."],payoff:"이 현상을 레일리 산란이라고 부릅니다.",source:"대기광학의 레일리 산란 설명 기준."}
 ],
 "생활상식":[
  {title:"전자레인지 안에서 음식이 데워지는 원리",hook:"전자레인지는 음식 바깥부터 불로 굽는 기계가 아닙니다.",facts:["전자레인지는 마이크로파를 이용합니다.","마이크로파는 음식 속 극성 분자 등에 에너지를 전달합니다.","음식 내부에서도 열이 발생할 수 있지만, 두께와 수분 분포에 따라 데워지는 정도는 고르지 않을 수 있습니다."],payoff:"그래서 중간에 음식을 저어 주거나 잠시 두면 열이 더 고르게 퍼질 수 있습니다.",source:"전자레인지 가열의 기초 원리 기준."},
  {title:"비 온 뒤 흙냄새의 정체",hook:"비가 내린 뒤 땅에서 나는 특유의 냄새에는 이름이 있습니다.",facts:["비 온 뒤 흙냄새를 페트리코라고 부릅니다.","흙 속 미생물이 만드는 지오스민이라는 물질이 냄새에 기여합니다.","빗방울이 땅에 부딪힐 때 작은 에어로졸이 퍼지며 냄새가 공기 중으로 전달될 수 있습니다."],payoff:"익숙한 비 냄새에도 미생물과 물리 현상이 함께 작용합니다.",source:"지오스민과 페트리코 관련 화학·대기 연구 기준."},
  {title:"비행기 창문은 왜 둥글까?",hook:"비행기 창문이 네모가 아닌 데에는 안전과 관련된 이유가 있습니다.",facts:["초기 제트 여객기에서 각진 창문 주변에 응력이 집중되는 문제가 드러났습니다.","둥근 모서리는 응력을 더 고르게 분산시키는 데 도움이 됩니다.","그래서 현대 여객기 창문은 둥근 형태를 사용합니다."],payoff:"작은 모서리 모양도 항공기 안전 설계에서는 중요합니다.",source:"항공기 구조·피로 균열 관련 기술 자료 기준."}
 ]
};
const mysteryBank = {"자연현상":[{"title":"하늘에서 물고기가 떨어진다?","hook":"정말 하늘에서 물고기가 떨어지는 일이 있을까요?","facts":["강한 회오리바람이나 물기둥이 얕은 물에서 작은 생물을 끌어올릴 가능성이 있습니다.","이후 바람을 타고 이동한 생물이 다른 곳에 떨어질 수 있다는 설명이 제시됩니다.","다만 모든 목격 사례가 이 과정으로 확인된 것은 아닙니다."],"payoff":"희귀한 현상이지만, 목격담만으로 원인을 단정할 수는 없습니다."},{"title":"바다는 왜 밤에 파랗게 빛날까?","hook":"깜깜한 바다가 파란 별빛처럼 반짝이는 장면, 실제로 존재합니다.","facts":["일부 바다에서는 발광 플랑크톤이 자극을 받으면 빛을 냅니다.","이 빛은 생물 발광이라는 화학 반응으로 만들어집니다.","지역과 계절, 수온 등 조건에 따라 관찰 가능성이 달라집니다."],"payoff":"마법처럼 보이는 푸른 바다빛은 작은 생물의 빛일 수 있습니다."}],"역사 속 수수께끼":[{"title":"고대 로마 콘크리트는 왜 오래갈까?","hook":"수천 년 된 로마 건축물이 지금까지 남아 있는 비밀은 뭘까요?","facts":["고대 로마인들은 화산재를 포함한 재료로 콘크리트를 만들었습니다.","일부 연구는 석회 덩어리와 물의 반응이 균열을 메우는 데 기여했을 가능성을 제시합니다.","모든 로마 구조물이 같은 방식으로 만들어진 것은 아니며 재료와 환경에 따라 차이가 있습니다."],"payoff":"고대 건축의 내구성은 하나의 비밀이 아니라 재료와 기술의 조합입니다."},{"title":"스톤헨지는 어떻게 세워졌을까?","hook":"거대한 돌들이 어떻게 선사시대 평원에 세워졌을까요?","facts":["스톤헨지는 여러 시기에 걸쳐 단계적으로 만들어졌습니다.","일부 돌은 수십 킬로미터 이상 떨어진 곳에서 옮겨온 것으로 알려져 있습니다.","정확한 운반 방식과 건설 과정의 세부 사항은 여전히 연구 대상입니다."],"payoff":"확실한 사실과 아직 풀리지 않은 세부 사항을 구분하는 것이 중요합니다."}],"심리·착시":[{"title":"움직이지 않는 그림이 움직이는 것처럼 보이는 이유","hook":"가만히 있는 그림인데 움직이는 것처럼 느껴진 적 있나요?","facts":["반복되는 패턴과 명암의 배치는 시각계가 움직임을 해석하는 방식에 영향을 줍니다.","주변 시야와 작은 눈 움직임도 착시 경험에 관여할 수 있습니다.","그림 자체가 실제로 움직이는 것은 아닙니다."],"payoff":"눈이 카메라처럼 그대로 기록하는 것이 아니라 뇌가 정보를 해석한다는 증거입니다."},{"title":"같은 길이인데 왜 다르게 보일까?","hook":"두 선의 길이가 같아도 하나가 더 길어 보일 수 있습니다.","facts":["뮐러-라이어 착시는 선 끝의 화살표 모양 때문에 길이 판단이 달라지는 현상입니다.","주변 맥락이 길이 지각에 영향을 주기 때문입니다.","자를 대고 재면 두 선의 길이가 같다는 것을 확인할 수 있습니다."],"payoff":"눈으로 본 느낌과 실제 측정값은 다를 수 있습니다."}],"우주의 미스터리":[{"title":"우주에는 소리가 없는 걸까?","hook":"우주 영화의 폭발음, 실제 우주에서도 들릴까요?","facts":["소리는 공기나 물 같은 매질의 진동으로 전달됩니다.","우주 공간은 대부분 진공에 가까워 소리를 전달할 매질이 거의 없습니다.","다만 가스나 플라스마처럼 물질이 있는 곳에서는 압력파가 생길 수 있습니다."],"payoff":"우주가 완전히 조용하다는 표현은 진공 공간에 한정해 이해해야 합니다."},{"title":"블랙홀 안쪽은 무엇이 있을까?","hook":"빛조차 빠져나오지 못하는 블랙홀 안쪽은 어떤 모습일까요?","facts":["블랙홀은 중력이 매우 강해 사건의 지평선 안에서는 빛도 밖으로 나오지 못합니다.","사건의 지평선 안쪽에서 무슨 일이 일어나는지는 외부 관측으로 직접 확인하기 어렵습니다.","일반상대성이론은 중심부에서 특이점을 예측하지만, 양자중력 이론은 아직 완성되지 않았습니다."],"payoff":"블랙홀은 과학이 많이 설명했지만, 내부의 궁극적인 모습은 여전히 연구 중입니다."}]};
function chooseMysteryFact(){
 const category=$("mysteryCategory").value || "자연현상";
 const pool=mysteryBank[category] || mysteryBank["자연현상"];
 const item=pool[Math.floor(Math.random()*pool.length)];
 return {category,...item};
}
function chooseKnowledgeFact(){
 const category=$("knowledgeCategory").value || "생활상식";
 const pool=knowledgeBank[category] || knowledgeBank["생활상식"];
 const item=pool[Math.floor(Math.random()*pool.length)];
 return {category,...item};
}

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

function expandDocumentaryShots(scenes){
 if(contentMode==="product")return scenes;
 const shots=[];
 scenes.forEach(s=>{shots.push({...s,shotIndex:0});shots.push({...s,voice:"",shotIndex:1,cutaway:true});});
 return shots;
}
function buildScenes(){
  if(contentMode==="mystery"){
    const fact=chooseMysteryFact();
    return expandDocumentaryShots([
      {head:fact.title,body:fact.hook,voice:fact.hook},
      {head:"첫 번째 단서",body:fact.facts[0],voice:fact.facts[0]},
      {head:"두 번째 단서",body:fact.facts[1],voice:fact.facts[1]},
      {head:"아직 남은 의문",body:fact.facts[2],voice:fact.facts[2]},
      {head:"진짜 핵심",body:fact.payoff,voice:fact.payoff},
      {head:"마지막 질문",body:"이 현상에서 가장 놀라운 점은 무엇일까요?",voice:"이 현상에서 가장 놀라운 점은 무엇일까요?"}
    ]);
  }
  if(contentMode==="knowledge"){
    const fact=chooseKnowledgeFact();
    return expandDocumentaryShots([
      {head:fact.title,body:fact.hook,voice:fact.hook},
      {head:"첫 번째 사실",body:fact.facts[0],voice:fact.facts[0]},
      {head:"여기서 중요한 점",body:fact.facts[1],voice:fact.facts[1]},
      {head:"과학적으로 보면",body:fact.facts[2],voice:fact.facts[2]},
      {head:"핵심 정리",body:fact.payoff,voice:fact.payoff},
      {head:"마지막으로",body:"다음에 이 현상을 보면 오늘의 원리를 떠올려 보세요.",voice:"다음에 이 현상을 보면 오늘의 원리를 떠올려 보세요."}
    ]);
  }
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
  if(contentMode==="knowledge" || contentMode==="mystery"){
    const scenes=buildScenes(); sceneText.splice(0,sceneText.length,...scenes);
    const title=scenes[0].head;
    $("script").textContent=scenes.map((s,i)=>({s,i})).filter(x=>x.s.voice).map(({s,i},n)=>`[내레이션 ${n+1}]\n${s.head}\n${s.voice}`).join("\n\n")+(contentMode==="mystery"?"\n\n호기심·미스터리 콘텐츠입니다. 게시 전 사실과 출처를 확인하세요.":"\n\n정보형 콘텐츠입니다. 게시 전 사실과 출처를 확인하세요.");
    drawCanvas(scenes); return;
  }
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
$("contentMode").addEventListener("change",e=>{
 contentMode=e.target.value;
 $("productFields").hidden=contentMode!=="product";
 $("knowledgeFields").hidden=contentMode!=="knowledge";
 $("mysteryFields").hidden=contentMode!=="mystery";
 $("makeScript").textContent=contentMode==="knowledge"?"상식·지식 대본 만들기":contentMode==="mystery"?"미스터리 대본 만들기":"리뷰형 대본 만들기";
 $("autoPrepare").textContent=contentMode==="knowledge"?"지식 대본 만들고 음성 듣기":contentMode==="mystery"?"미스터리 대본 만들고 음성 듣기":"대본 만들고 한국어 음성 듣기";
 sceneText.length=0; drawCanvas(buildScenes());
});
$("newKnowledge").onclick=()=>{if(contentMode!=="knowledge")return; makeScript();};
$("newMystery").onclick=()=>{if(contentMode!=="mystery")return; makeScript();};
$("channel").onchange=()=>{ if(current)makeScript(); };
$("copyScript").onclick=async()=>{ try{ await navigator.clipboard.writeText($("script").textContent); alert("대본을 복사했어요."); }catch{ alert("복사 권한이 없어요. 대본을 길게 눌러 복사해 주세요."); } };

/* Originality checklist and lightweight performance log (stored on this device). */
let shortsLog=[];
try{shortsLog=JSON.parse(localStorage.getItem("sf_shorts_log")||"[]");}catch{shortsLog=[];}
function renderShortsLog(){
 const box=$("shortsLog");if(!box)return;
 if(!shortsLog.length){box.innerHTML='<p class="hint">아직 기록이 없습니다. 게시한 뒤 실제 조회수와 반응을 기록해 보세요.</p>';return;}
 box.innerHTML=shortsLog.slice().reverse().map((x,i)=>'<div class="product"><strong>'+esc(x.title)+'</strong><small>'+esc(x.date)+' · 조회수 '+Number(x.views||0).toLocaleString()+' · 좋아요 '+Number(x.likes||0).toLocaleString()+' · 구독자 변화 '+Number(x.subs||0).toLocaleString()+'</small><div class="actions"><button class="secondary" data-logdel="'+(shortsLog.length-1-i)+'">기록 삭제</button></div></div>').join("");
 box.querySelectorAll("[data-logdel]").forEach(b=>b.onclick=()=>{shortsLog.splice(+b.dataset.logdel,1);localStorage.setItem("sf_shorts_log",JSON.stringify(shortsLog));renderShortsLog();});
}
$("saveShortsLog")?.addEventListener("click",()=>{
 const title=$("logTitle").value.trim();if(!title){alert("영상 제목을 입력해 주세요.");return;}
 shortsLog.push({title,date:new Date().toLocaleDateString("ko-KR"),views:Number($("logViews").value||0),likes:Number($("logLikes").value||0),subs:Number($("logSubs").value||0)});
 localStorage.setItem("sf_shorts_log",JSON.stringify(shortsLog));
 ["logTitle","logViews","logLikes","logSubs"].forEach(id=>$(id).value="");renderShortsLog();
});
$("copyPublishChecklist")?.addEventListener("click",async()=>{
 const checks=[...document.querySelectorAll(".publish-check:checked")].map(x=>"✓ "+x.value);
 const report="쇼츠 게시 전 점검\n"+checks.join("\n")+"\n\n출처와 이용 권한을 확인하고 독창적인 해설·구성을 더했는지 확인하세요.";
 try{await navigator.clipboard.writeText(report);alert("점검 결과를 복사했어요.");}catch{alert(report);}
});
renderShortsLog();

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
function drawAutoVisual(ctx,scene,index,progress){
 const text=(scene.head+" "+scene.body).toLowerCase(), t=performance.now()/1000;
 const cx=W*.72, cy=H*.43, pulse=1+Math.sin(t*1.5+index)*.035;
 ctx.save();
 // cinematic illustrated backdrop
 const halo=ctx.createRadialGradient(cx,cy,20,cx,cy,470);
 halo.addColorStop(0,"rgba(65,135,220,.28)");halo.addColorStop(1,"rgba(15,30,55,0)");
 ctx.fillStyle=halo;ctx.fillRect(cx-480,cy-480,960,960);
 for(let n=0;n<22;n++){
  const ang=t*.16+n*Math.PI*2/22, r=310+(n%3)*55;
  ctx.beginPath();ctx.arc(cx+Math.cos(ang)*r,cy+Math.sin(ang)*r,4+(n%3)*2,0,Math.PI*2);
  ctx.fillStyle="rgba(160,210,255,.55)";ctx.fill();
 }
 ctx.translate(cx,cy);ctx.scale(pulse,pulse);
 const stroke=(w=12)=>{ctx.lineWidth=w;ctx.lineCap="round";ctx.lineJoin="round";ctx.strokeStyle="#9bcaff";ctx.stroke();};
 const fill=(c="#284e7b")=>{ctx.fillStyle=c;ctx.fill();};

 // Subject-specific motion graphics to avoid unrelated placeholder backgrounds.
 if(/전자레인지|마이크로파|극성 분자|음식.*데워/.test(text)){
  const glow=ctx.createRadialGradient(0,0,20,0,0,300);glow.addColorStop(0,"rgba(91,194,255,.38)");glow.addColorStop(1,"rgba(20,45,75,0)");ctx.fillStyle=glow;ctx.fillRect(-330,-330,660,660);
  ctx.fillStyle="#172b42";ctx.strokeStyle="#9ac9ef";ctx.lineWidth=14;ctx.beginPath();ctx.roundRect(-270,-205,540,410,38);ctx.fill();ctx.stroke();
  ctx.fillStyle="#07111f";ctx.beginPath();ctx.roundRect(-225,-155,450,310,24);ctx.fill();
  ctx.strokeStyle="rgba(94,207,255,.9)";ctx.lineWidth=7;for(let k=0;k<4;k++){ctx.beginPath();ctx.ellipse(-10,0,90+k*32,48+k*24,t*.5+k*.3,0,Math.PI*2);ctx.stroke();}
  ctx.fillStyle="#d7a85d";ctx.beginPath();ctx.ellipse(0,35,112,66,0,0,Math.PI*2);ctx.fill();ctx.fillStyle="#f4d28b";ctx.beginPath();ctx.ellipse(0,15,80,46,0,0,Math.PI*2);ctx.fill();
  for(let k=0;k<18;k++){const a=k*2.4+t*2,r=135+(k%4)*18;ctx.fillStyle="rgba(120,220,255,.9)";ctx.beginPath();ctx.arc(Math.cos(a)*r,Math.sin(a)*r,4+(k%3)*2,0,Math.PI*2);ctx.fill();}
 }else if(/비 온 뒤|흙냄새|페트리코|지오스민/.test(text)){
  ctx.fillStyle="#263b4c";ctx.beginPath();ctx.ellipse(0,150,300,95,0,0,Math.PI*2);ctx.fill();
  for(let k=0;k<14;k++){const x=-240+k*37,fall=((t*170+k*61)%360)-180;ctx.strokeStyle="rgba(135,207,255,.8)";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x,fall-25);ctx.lineTo(x-8,fall+5);ctx.stroke();}
  for(let k=0;k<28;k++){const x=Math.sin(k*4+t*.7)*220,y=90-((t*45+k*29)%260);ctx.fillStyle="rgba(120,222,190,.75)";ctx.beginPath();ctx.arc(x,y,4+(k%3)*2,0,Math.PI*2);ctx.fill();}
 }else if(/비행기|창문|항공기/.test(text)){
  ctx.fillStyle="#243c58";ctx.beginPath();ctx.roundRect(-185,-250,370,500,175);ctx.fill();ctx.strokeStyle="#b8d9f6";ctx.lineWidth=18;ctx.stroke();
  const sky=ctx.createLinearGradient(0,-210,0,210);sky.addColorStop(0,"#5e9bc9");sky.addColorStop(1,"#d3e9f5");ctx.fillStyle=sky;ctx.beginPath();ctx.roundRect(-145,-210,290,420,135);ctx.fill();
  ctx.fillStyle="rgba(255,255,255,.8)";ctx.beginPath();ctx.ellipse(45,-70,85,28,-.15,0,Math.PI*2);ctx.fill();
 }else if(/피부|손가락|쭈글|하품|뇌|잠|수면/.test(text)){
  ctx.fillStyle="#c98c79";ctx.beginPath();ctx.roundRect(-230,-120,460,250,80);ctx.fill();ctx.strokeStyle="#f1c3a9";ctx.lineWidth=12;ctx.stroke();
  ctx.fillStyle="#e8b7a0";for(let k=0;k<8;k++){ctx.beginPath();ctx.arc(-190+k*55,20+Math.sin(t*2+k)*12,17,0,Math.PI*2);ctx.fill();}
  ctx.strokeStyle="#8bd7ff";ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(-190,185);ctx.bezierCurveTo(-80,80,80,280,205,125);ctx.stroke();
 }else if(/금속|열전도|차갑게|열이동/.test(text)){
  ctx.fillStyle="#a9c6dc";ctx.beginPath();ctx.roundRect(-200,-170,150,340,24);ctx.fill();ctx.strokeStyle="#e7f4ff";ctx.lineWidth=10;ctx.stroke();
  ctx.fillStyle="#9b7959";ctx.beginPath();ctx.roundRect(50,-170,150,340,24);ctx.fill();ctx.stroke();
  for(let k=0;k<9;k++){const y=-145+k*36,x=-20+Math.sin(t*4+k)*20;ctx.strokeStyle="rgba(255,180,104,.9)";ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+38,y);ctx.stroke();}
 }else if(/하늘|파랗|산란|빛의 속도|태양빛/.test(text)){
  ctx.fillStyle="#f4c36a";ctx.beginPath();ctx.arc(-175,-115,65,0,Math.PI*2);ctx.fill();
  const sky=ctx.createLinearGradient(-100,-200,180,220);sky.addColorStop(0,"#174e87");sky.addColorStop(1,"#79b9e8");ctx.fillStyle=sky;ctx.beginPath();ctx.arc(45,35,175,0,Math.PI*2);ctx.fill();
  for(let k=0;k<9;k++){ctx.strokeStyle="rgba(170,225,255,.7)";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-90+k*24,-90);ctx.lineTo(30+k*19,120);ctx.stroke();}
 }else if(/고대 로마|콘크리트|스톤헨지|돌기둥|역사|건축/.test(text)){
  ctx.fillStyle="#a7b4c4";ctx.strokeStyle="#e1e8ee";ctx.lineWidth=12;
  for(let k=0;k<5;k++){const x=-230+k*115,h=170+(k%2)*55;ctx.beginPath();ctx.roundRect(x-38,-h,76,h+230,12);ctx.fill();ctx.stroke();}
  ctx.beginPath();ctx.roundRect(-275,-245,550,72,12);ctx.fill();ctx.stroke();
 }else if(/문어|해달|수달|벌|동물|물고기/.test(text)){
  if(/문어/.test(text)){
   // octopus body and eight curling tentacles
   for(let k=0;k<8;k++){const a=k*Math.PI/4+Math.sin(t+k)*.12;ctx.beginPath();ctx.moveTo(Math.cos(a)*55,Math.sin(a)*55+70);ctx.bezierCurveTo(Math.cos(a)*150-35,Math.sin(a)*150+110,Math.cos(a)*220+Math.sin(t*1.4+k)*25,Math.sin(a)*210+130,Math.cos(a)*250+Math.sin(t+k)*20,Math.sin(a)*230+100);stroke(20);}
   ctx.beginPath();ctx.ellipse(0,15,115,145,0,0,Math.PI*2);fill("#b65b83");stroke(12);
   ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(-42,35,23,0,Math.PI*2);ctx.arc(42,35,23,0,Math.PI*2);ctx.fill();
   ctx.fillStyle="#15243a";ctx.beginPath();ctx.arc(-37,35,10,0,Math.PI*2);ctx.arc(47,35,10,0,Math.PI*2);ctx.fill();
  }else if(/벌/.test(text)){
   ctx.beginPath();ctx.ellipse(-45,-45,55,85,-.6,0,Math.PI*2);fill("rgba(170,220,255,.55)");stroke(8);
   ctx.beginPath();ctx.ellipse(45,-45,55,85,.6,0,Math.PI*2);fill("rgba(170,220,255,.55)");stroke(8);
   ctx.beginPath();ctx.ellipse(0,30,75,110,0,0,Math.PI*2);fill("#e8b94f");stroke(12);
   for(let y=-30;y<100;y+=48){ctx.beginPath();ctx.moveTo(-55,y);ctx.lineTo(55,y);stroke(18);}
   ctx.beginPath();ctx.arc(-25,-100,12,0,Math.PI*2);ctx.arc(25,-100,12,0,Math.PI*2);fill("#fff");
  }else{
   ctx.beginPath();ctx.ellipse(0,20,145,95,0,0,Math.PI*2);fill("#b9d5e8");stroke(12);
   ctx.beginPath();ctx.arc(-50,0,18,0,Math.PI*2);ctx.arc(50,0,18,0,Math.PI*2);fill("#172b46");
   ctx.beginPath();ctx.arc(0,55,34,0,Math.PI);stroke(8);
   for(let k=0;k<5;k++){ctx.beginPath();ctx.arc(-100+k*50,115,13,0,Math.PI*2);fill("#d5e8fa");}
  }
 }else if(/바다|파랗게 빛|플랑크톤|물기둥/.test(text)){
  for(let k=0;k<5;k++){ctx.beginPath();ctx.moveTo(-280,90+k*70);for(let x=-280;x<=280;x+=20)ctx.lineTo(x,90+k*70+Math.sin(x/45+t*2+k)*18);stroke(8);}
  for(let k=0;k<34;k++){const x=Math.sin(k*8.1+t*.3)*245,y=Math.cos(k*3.7+t*.5)*180;ctx.beginPath();ctx.arc(x,y,4+(k%4)*2,0,Math.PI*2);fill("#82f4ff");}
 }else if(/우주|블랙홀|태양|달|별|빛/.test(text)){
  if(/블랙홀/.test(text)){
   ctx.beginPath();ctx.ellipse(0,0,230,85,-.2,0,Math.PI*2);ctx.strokeStyle="#f4a66b";ctx.lineWidth=30;ctx.stroke();
   ctx.beginPath();ctx.arc(0,0,100,0,Math.PI*2);fill("#03060c");
   ctx.beginPath();ctx.arc(-28,-34,155,Math.PI*1.1,Math.PI*1.8);ctx.strokeStyle="#9f8bff";ctx.lineWidth=10;ctx.stroke();
  }else{
   const planet=/달/.test(text)?100:145;
   ctx.beginPath();ctx.arc(0,0,planet,0,Math.PI*2);fill(/태양/.test(text)?"#f4b75d":/달/.test(text)?"#cbd7e8":"#397ec0");stroke(8);
   if(/토성|행성/.test(text)){ctx.beginPath();ctx.ellipse(0,0,230,60,-.25,0,Math.PI*2);stroke(18);}
   for(let k=0;k<16;k++){const x=Math.sin(k*7.3)*290,y=Math.cos(k*4.1)*230;ctx.beginPath();ctx.arc(x,y,3+(k%3)*2,0,Math.PI*2);fill("#fff");}
  }
 }else if(/돌|스톤헨지|로마|역사|건축/.test(text)){
  for(let k=0;k<5;k++){const x=-220+k*110,h=170+(k%2)*75;ctx.beginPath();ctx.roundRect(x-35,-h,70,h+220,12);fill("#8999ad");stroke(9);}
  ctx.beginPath();ctx.roundRect(-260,-230,520,65,12);fill("#aebdce");stroke(8);
 }else if(/눈|착시|그림|심리/.test(text)){
  ctx.beginPath();ctx.ellipse(0,0,245,140,0,0,Math.PI*2);fill("#d9e9f7");stroke(14);
  ctx.beginPath();ctx.arc(0,0,95,0,Math.PI*2);fill("#4a90c9");stroke(10);
  ctx.beginPath();ctx.arc(0,0,42,0,Math.PI*2);fill("#101a2b");
  for(let k=0;k<12;k++){ctx.beginPath();ctx.arc(Math.cos(k*Math.PI/6)*120,Math.sin(k*Math.PI/6)*120,7,0,Math.PI*2);fill("#8cc7ff");}
 }else{
  // mountain + mysterious moon landscape
  ctx.beginPath();ctx.arc(135,-165,82,0,Math.PI*2);fill("#d9e9ff");
  ctx.beginPath();ctx.moveTo(-300,220);ctx.lineTo(-80,-90);ctx.lineTo(20,50);ctx.lineTo(150,-130);ctx.lineTo(300,220);ctx.closePath();fill("#345b83");stroke(10);
 }
 ctx.restore();
}
function drawScene(ctx,scenes,index,progress){
  const s=scenes[index]||scenes[0]; const title=sceneText[0]?.head||"오늘의 발견";
  ctx.clearRect(0,0,W,H);
  const grad=ctx.createLinearGradient(0,0,W,H);grad.addColorStop(0,"#111d34");grad.addColorStop(1,"#07101e");ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
  const footage=sourceVideos.length?sourceVideos[Math.min(sourceVideos.length-1,Math.floor(index/(scenes.length/sourceVideos.length)))].video:productVideoElement;
  if(contentMode!=="product" && (!footage || footage.paused)) drawAutoVisual(ctx,s,index,progress);
  if(!batchRendering && footage && footage.readyState>=2 && !footage.paused){
    ctx.save();
    ctx.globalAlpha=.88;
    drawImageCover(ctx,footage,0,0,W,H,1.04+progress*.05);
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
  if(!s.cutaway){
   ctx.fillStyle="rgba(4,12,24,.62)";rounded(ctx,48,58,984,92,22);
   ctx.fillStyle="#8fd6ff";ctx.font="bold 34px system-ui";ctx.fillText(contentMode==="mystery"?"미스터리 다큐멘터리":contentMode==="knowledge"?"과학·지식 다큐멘터리":"생활 아이템",78,118);
   ctx.fillStyle="#fff";ctx.font="900 82px system-ui";
   const headline=fitLines(ctx,s.head,900,2);let y=770-(headline.length-1)*54;
   headline.forEach(line=>{ctx.shadowColor="rgba(0,0,0,.8)";ctx.shadowBlur=22;ctx.fillStyle="#fff";ctx.fillText(line,66,y);ctx.shadowBlur=0;y+=108;});
   ctx.fillStyle="rgba(5,14,27,.78)";rounded(ctx,52,1110,976,360,28);
   ctx.fillStyle="#79d8ff";ctx.fillRect(78,1142,10,280);
   ctx.fillStyle="#f2f7ff";ctx.font="bold 48px system-ui";
   const body=fitLines(ctx,s.body,850,4);y=1205;
   body.forEach(line=>{ctx.fillText(line,112,y);y+=70;});
  }
  if(index===scenes.length-1){ctx.fillStyle="rgba(5,14,27,.82)";rounded(ctx,68,1580,944,112,24);ctx.fillStyle="#8fd6ff";ctx.font="bold 42px system-ui";ctx.fillText(contentMode==="mystery"?"당신의 생각은?":contentMode==="knowledge"?"새로운 사실을 기억해 주세요":"구매 전 상세 정보를 확인하세요",104,1650);}
  ctx.fillStyle="rgba(255,255,255,.72)";ctx.font="28px system-ui";ctx.fillText(`${index+1} / ${scenes.length}  ·  ${title}`,68,1810);
  if(sourceAttribution && index===scenes.length-1){ctx.font="20px system-ui";ctx.fillStyle="rgba(255,255,255,.86)";ctx.fillText("출처: "+sourceAttribution.slice(0,75),68,1760);}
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
  const scenes=sceneText.length?sceneText:buildScenes();const s=scenes.map((scene,i)=>({scene,i})).filter(x=>x.scene.voice).map(({scene,i},n)=>{
    const shotSeconds=2.5;const start=i*shotSeconds,end=(i+1)*shotSeconds;
    const stamp=t=>{const m=Math.floor(t/60),ss=Math.floor(t%60),ms=Math.round((t-Math.floor(t))*1000);return "00:"+String(m).padStart(2,"0")+":"+String(ss).padStart(2,"0")+","+String(ms).padStart(3,"0");};
    return `${n+1}\n${stamp(start)} --> ${stamp(end)}\n${scene.voice}\n`;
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
let micStream=null, micRecorder=null, micChunks=[];
$("startVoiceRecord").onclick=async()=>{
 try{
  if(!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)throw new Error("이 브라우저에서 마이크 녹음을 지원하지 않습니다.");
  micStream=await navigator.mediaDevices.getUserMedia({audio:true});
  micChunks=[];
  micRecorder=new MediaRecorder(micStream);
  micRecorder.ondataavailable=e=>{if(e.data&&e.data.size)micChunks.push(e.data);};
  micRecorder.onstop=()=>{
   narrationFile=new Blob(micChunks,{type:micRecorder.mimeType||"audio/webm"});
   $("voiceRecordStatus").textContent="녹음 완료 · 영상 생성 시 음성이 함께 들어갑니다.";
   $("videoStatus").textContent="직접 녹음한 내레이션이 영상에 포함됩니다.";
   micStream.getTracks().forEach(t=>t.stop());micStream=null;
  };
  micRecorder.start();
  $("startVoiceRecord").disabled=true;$("stopVoiceRecord").disabled=false;
  $("voiceRecordStatus").textContent="녹음 중… 대본을 읽어 주세요.";
 }catch(err){$("voiceRecordStatus").textContent="마이크를 시작하지 못했습니다: "+err.message;}
};
$("stopVoiceRecord").onclick=()=>{
 if(micRecorder&&micRecorder.state!=="inactive"){micRecorder.stop();}
 $("startVoiceRecord").disabled=false;$("stopVoiceRecord").disabled=true;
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
      if(productVideoElement)productVideoElement.pause();sourceVideos.forEach(x=>x.video.pause());
      if(audioContext){try{await audioContext.close();}catch(e){}}
      if(wakeLock){try{await wakeLock.release();}catch(e){} wakeLock=null;}
      $("renderVideo").disabled=false;
    };
    rec.start(1000);
    if(audioSource) audioSource.start(0);
    const started=performance.now();
    const drawFrame=now=>{
      const elapsed=Math.min(DURATION,(now-started)/1000);
      const shotSeconds=getSceneSeconds();
      const index=Math.min(scenes.length-1,Math.floor(elapsed/shotSeconds));
      const progress=(elapsed-index*shotSeconds)/shotSeconds;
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
function englishTopicQuery(topic){
 const t=(topic||"").toLowerCase();
 const map=[
  [/비행기|항공기|창문/,"airplane aircraft cabin window"],
  [/바다|해양|파도|해달/,"ocean sea waves marine wildlife"],
  [/비|빗물|무지개|번개|구름/,"rain storm clouds weather"],
  [/문어|오징어/,"octopus underwater marine animal"],
  [/벌|꿀벌/,"honey bee pollination"],
  [/수달/,"otter wildlife water"],
  [/달|행성|우주|태양|별/,"moon planets outer space astronomy"],
  [/뇌|잠|수면|하품|피부|인체|손가락/,"human body brain sleep anatomy"],
  [/돌|유적|로마|역사|건축|스톤헨지/,"ancient ruins archaeology historical architecture"],
  [/눈|착시|심리/,"optical illusion eye psychology"],
  [/전자레인지|파동|빛|하늘|하늘색/,"science physics light waves experiment"]
 ];
 for(const [re,q] of map)if(re.test(t))return q;
 const category=contentMode==="knowledge"?$("knowledgeCategory").value:$("mysteryCategory").value;
 const fallback={"우주":"space astronomy planets stars","인체":"human body anatomy biology","동물":"wildlife animals nature","과학":"science physics experiment","생활상식":"everyday science nature","자연현상":"natural phenomenon weather","역사 속 수수께끼":"ancient history archaeology","심리·착시":"optical illusion psychology","우주의 미스터리":"space astronomy nebula"};
 return fallback[category]||"science nature documentary";
}
async function captureBrowserNarration(scenes){
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder||!("speechSynthesis" in window))throw new Error("이 기기에서는 음성 자동 녹음을 지원하지 않습니다.");
 const text=scenes.map(s=>s.voice||s.body||s.head).filter(Boolean);
 if(!text.length)throw new Error("읽을 대본이 없습니다.");
 const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
 const mime=["audio/webm;codecs=opus","audio/webm"].find(t=>MediaRecorder.isTypeSupported(t))||"";
 const rec=new MediaRecorder(stream,mime?{mimeType:mime}:{});
 const chunks=[];
 rec.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data);};
 const finished=new Promise((resolve,reject)=>{rec.onerror=()=>reject(new Error("음성 녹음 중 오류가 발생했습니다."));rec.onstop=()=>resolve(new Blob(chunks,{type:rec.mimeType||"audio/webm"}));});
 const voices=await new Promise(resolve=>{
  const list=speechSynthesis.getVoices();if(list.length)return resolve(list);
  let done=false;const timer=setTimeout(()=>{if(!done){done=true;resolve(speechSynthesis.getVoices());}},900);
  speechSynthesis.onvoiceschanged=()=>{if(!done){done=true;clearTimeout(timer);resolve(speechSynthesis.getVoices());}};
 });
 const ko=voices.find(v=>/^ko([-_]|$)/i.test(v.lang))||null;
 rec.start(250);
 try{
  for(const line of text){
   await new Promise((resolve,reject)=>{
    const u=new SpeechSynthesisUtterance(line);
    u.lang="ko-KR";u.rate=1.0;u.pitch=1;u.volume=1;if(ko)u.voice=ko;
    u.onend=resolve;u.onerror=()=>reject(new Error("한국어 음성 재생에 실패했습니다."));
    speechSynthesis.speak(u);
   });
   await new Promise(resolve=>setTimeout(resolve,180));
  }
  await new Promise(resolve=>setTimeout(resolve,350));
  speechSynthesis.cancel();
  rec.stop();
  const blob=await finished;
  if(blob.size<1500)throw new Error("녹음된 음성이 너무 짧습니다. 휴대폰 스피커 음량을 높이고 다시 시도해 주세요.");
  narrationFile=blob;
  $("videoStatus").textContent="한국어 음성 녹음 완료 · 영상에 음성을 포함합니다.";
  return blob;
 }catch(err){
  speechSynthesis.cancel();if(rec.state!=="inactive")rec.stop();await finished.catch(()=>{});
  throw err;
 }finally{stream.getTracks().forEach(t=>t.stop());}
}
async function findLicensedCommonsVideos(topic){
 const q="filetype:video "+englishTopicQuery(topic);
 const params=new URLSearchParams({action:"query",generator:"search",gsrsearch:q,gsrnamespace:"6",gsrlimit:"40",prop:"imageinfo",iiprop:"url|mime|size|duration|extmetadata",iiextmetadatafilter:"LicenseShortName|LicenseUrl|Artist|ObjectName|Credit",format:"json",origin:"*"});
 const response=await fetch("https://commons.wikimedia.org/w/api.php?"+params.toString());
 if(!response.ok)throw new Error("Wikimedia Commons 검색에 실패했습니다.");
 const data=await response.json();
 const candidates=[];
 for(const page of Object.values(data.query?.pages||{})){
  const info=page.imageinfo?.[0];if(!info?.url)continue;
  const mime=(info.mime||"").toLowerCase();
  if(!mime.startsWith("video/")||!["video/webm","video/ogg","video/mp4"].includes(mime))continue;
  if(info.size && info.size>120*1024*1024)continue;
  const meta=info.extmetadata||{};
  const license=(meta.LicenseShortName?.value||"").replace(/<[^>]*>/g,"").trim();
  if(!/^(CC0|CC BY(?:-SA)?(?:\s|$)|Public domain)/i.test(license))continue;
  if(/NC|ND|Non.?commercial|No.?Derivatives/i.test(license))continue;
  const artist=(meta.Artist?.value||meta.Credit?.value||"Unknown creator").replace(/<[^>]*>/g,"").replace(/&quot;/g,'"').replace(/&#39;/g,"'");
  const title=(meta.ObjectName?.value||page.title.replace(/^File:/,"")).replace(/<[^>]*>/g,"");
  const filePage=info.descriptionurl||"https://commons.wikimedia.org/wiki/"+encodeURIComponent(page.title.replace(/ /g,"_"));
  candidates.push({url:info.url,title,artist,license,licenseUrl:meta.LicenseUrl?.value||"",filePage,mime,size:info.size||0});
 }
 return candidates;
}
async function prepareLicensedFootage(topic){
 sourceVideos=[];sourceAttribution="";sourceVideoUrl="";
 const candidates=await findLicensedCommonsVideos(topic);
 const unique=candidates.filter((v,i)=>candidates.findIndex(x=>x.url===v.url)===i).slice(0,16);
 for(const source of unique){
  if(sourceVideos.length>=3)break;
  const video=document.createElement("video");
  video.crossOrigin="anonymous";video.src=source.url;video.muted=true;video.loop=true;video.playsInline=true;video.preload="auto";
  try{
   await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(new Error("video load timeout")),10000);
    video.oncanplay=()=>{clearTimeout(timer);resolve();};
    video.onerror=()=>{clearTimeout(timer);reject(new Error("unsupported media or CORS"));};
    video.load();
   });
   await video.play();
   const test=document.createElement("canvas");test.width=2;test.height=2;
   const tc=test.getContext("2d");tc.drawImage(video,0,0,2,2);tc.getImageData(0,0,1,1);
   sourceVideos.push({video,source});
  }catch(e){video.pause();video.removeAttribute("src");video.load();}
 }
 if(!sourceVideos.length)throw new Error("브라우저에서 재생·합성할 수 있는 적합한 공개 영상이 없습니다.");
 sourceAttribution=sourceVideos.map(x=>x.source.title+" · "+x.source.artist+" · "+x.source.license).join(" / ");
 sourceVideoUrl=sourceVideos.map(x=>x.source.filePage).join("\n");
 productVideoElement=sourceVideos[0].video;
 sourceVideos.forEach(x=>{x.video.play().catch(()=>{});});
 if($("sourceTitle"))$("sourceTitle").value=sourceVideos.map(x=>x.source.title).join(" | ");
 if($("sourceUrl"))$("sourceUrl").value=sourceVideoUrl;
 if($("rightsStatus"))$("rightsStatus").value="licensed";
 if($("originalAngle"))$("originalAngle").value="해외 원본은 참고 영상으로만 사용하고 한국어 해설·자막·장면 편집을 새로 구성했습니다.";
 $("script").textContent+="\n\n[해외 영상 출처 및 라이선스]\n"+sourceVideos.map((x,i)=>(i+1)+". "+x.source.title+"\n제작자: "+x.source.artist+"\n라이선스: "+x.source.license+"\n원본: "+x.source.filePage).join("\n\n");
 drawCanvas(sceneText);
 return sourceVideos.length;
}
$("autoCreateVideo").onclick=async()=>{

 const btn=$("autoCreateVideo");
 btn.disabled=true;
 try{
  makeScript();
  const scenes=sceneText.slice();
  if(!scenes.length)throw new Error("대본을 만들지 못했습니다.");
  $("autoSourceStatus").textContent="공개 라이선스 해외 영상을 검색하고 있습니다.";
  sourceAttribution="";sourceVideoUrl="";
  $("autoSourceStatus").textContent="한국어 음성을 만들고 있습니다. 마이크 권한을 허용하고 휴대폰 스피커 음량을 높여 주세요.";
  try{await captureBrowserNarration(scenes);$("autoSourceStatus").textContent="한국어 음성 생성 완료 · 해외 공개 영상 검색 중…";}catch(voiceErr){narrationFile=null;$("autoSourceStatus").textContent="음성 생성 실패: "+voiceErr.message+" · 무음 영상으로 계속 진행합니다."}
  try{const count=await prepareLicensedFootage(scenes[0].head);$("autoSourceStatus").textContent=count+"개의 공개 라이선스 영상 확보 · 장면별로 나눠 삽입합니다.";}catch(sourceErr){sourceVideos=[];productVideoElement=null;$("autoSourceStatus").textContent="해외 영상 사용 불가: "+sourceErr.message+" · 자체 그래픽으로 제작합니다.";}
  $("videoStatus").textContent="영상과 한국어 자막을 합성합니다.";
  $("downloadVideo").disabled=true;
  $("renderVideo").click();
  await new Promise((resolve,reject)=>{
   const started=Date.now();
   const poll=()=>{
    if(!$("renderVideo").disabled && videoBlob){resolve();return;}
    if(!$("renderVideo").disabled && !videoBlob && Date.now()-started>4000){reject(new Error($("videoStatus").textContent||"영상 생성 실패"));return;}
    if(Date.now()-started>55000){reject(new Error("영상 생성 시간이 초과됐습니다. 페이지를 유지하고 다시 시도해 주세요."));return;}
    setTimeout(poll,350);
   };
   setTimeout(poll,350);
  });
  $("videoStatus").textContent="영상 생성 완료. 자막과 영상을 저장합니다.";
  const srt=scenes.map((s,i)=>({s,i})).filter(x=>x.s.voice).map(({s,i},n)=>{
   const sec=getSceneSeconds(),stamp=t=>{const m=Math.floor(t/60),ss=Math.floor(t%60),ms=Math.round((t-Math.floor(t))*1000);return "00:"+String(m).padStart(2,"0")+":"+String(ss).padStart(2,"0")+","+String(ms).padStart(3,"0");};
   return (n+1)+"\n"+stamp(i*sec)+" --> "+stamp((i+1)*sec)+"\n"+s.voice+"\n";
  }).join("\n")+(sourceAttribution?"\n\n[영상 출처 및 라이선스]\n"+sourceAttribution+"\n"+sourceVideoUrl:"");
  download("shorts-captions.srt",new Blob([srt],{type:"text/plain;charset=utf-8"}));
  $("downloadVideo").click();
  $("videoStatus").textContent="완료! 영상(WebM)과 한국어 자막(SRT)을 저장했습니다. "+(sourceVideos.length?sourceVideos.length+"개 공개 라이선스 영상 사용.":"자체 그래픽 사용.")+(narrationFile?" 한국어 음성 포함.":" 음성 미포함.");
 }catch(err){$("videoStatus").textContent="자동 제작 중단: "+err.message;}
 finally{btn.disabled=false;}
};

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
      $("script").textContent=scenes.map((s,n)=>"[장면 "+(n+1)+"]\n"+s.head+"\n"+s.voice).join("\n\n")+"\n\n이 게시물에는 제휴 링크가 포함될 수 있습니다.";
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

if($("products"))drawProducts();if($("findProductVideo"))updateKoreanVideoSearch();drawCanvas(buildScenes());
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
