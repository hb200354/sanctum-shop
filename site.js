// 사업자 정보는 여기 한 곳만 고치면 모든 페이지 아래쪽에 들어간다.
const BUSINESS = {
  name: "생텀 (SANCTUM)",        // 상호
  owner: "대표자명",              // 대표자
  regNo: "000-00-00000",          // 사업자등록번호
  mailOrderNo: "신고 진행 중",     // 통신판매업 신고번호
  address: "사업장 주소",
  email: "contact@example.com",
  phone: "000-0000-0000",
  privacyOfficer: "대표자명",      // 개인정보 보호책임자
};

function renderFooter() {
  const el = document.getElementById("footer");
  if (!el) return;
  const b = BUSINESS;
  el.innerHTML = `
    <div class="foot-links">
      <a href="terms.html">이용약관</a>
      <a href="privacy.html"><b>개인정보처리방침</b></a>
      <a href="refund.html">환불정책</a>
    </div>
    <p>상호 ${b.name} · 대표자 ${b.owner} · 사업자등록번호 ${b.regNo}<br>
    통신판매업 신고번호 ${b.mailOrderNo} · 주소 ${b.address}<br>
    이메일 ${b.email} · 전화 ${b.phone} · 개인정보 보호책임자 ${b.privacyOfficer}</p>
    <p class="muted">생텀은 Riot Games와 관련이 없는 팬 커뮤니티예요. 리그 오브 레전드: 와일드 리프트는 Riot Games의 상표예요.</p>
    <p class="muted">© SANCTUM</p>`;
}

function fillBusiness() {
  document.querySelectorAll("[data-biz]").forEach((n) => {
    n.textContent = BUSINESS[n.dataset.biz] ?? "";
  });
}

// 결제는 결제대행 심사가 끝나면 연결한다. 지금은 안내만.
function setupBuy() {
  const note = document.getElementById("buy-note");
  document.querySelectorAll("[data-buy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (note) {
        note.textContent = `「${btn.dataset.buy}」 결제는 곧 열려요. 디스코드 로그인과 결제 연결을 준비하고 있어요.`;
        note.hidden = false;
        note.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  });
}

// 한 무리에서 하나만 고르는 버튼 (충전 행성 · 꾸미기 아이템)
function pickOne(selector, onPick) {
  const all = [...document.querySelectorAll(selector)];
  all.forEach((btn) => btn.addEventListener("click", () => {
    all.forEach((b) => b.setAttribute("aria-checked", String(b === btn)));
    onPick(btn);
  }));
}

function setupPicks() {
  const $ = (id) => document.getElementById(id);
  pickOne(".pack", (p) => {
    $("sel-amount").textContent = `${p.dataset.amount}캐시`;
    $("sel-bonus").textContent = p.dataset.bonus;
    $("sel-buy").textContent = `${p.dataset.price} 결제하기`;
    $("sel-buy").dataset.buy = `${p.dataset.amount} 캐시`;
  });
  pickOne(".item", (it) => {
    if (it.dataset.art) $("pv-banner").className = `pv-banner ${it.dataset.art}`;
    $("pv-name").classList.toggle("glow", it.dataset.name === "glow");
    $("item-buy").textContent = `${it.dataset.item} 사기`;
    $("item-buy").dataset.buy = it.dataset.item;
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderFooter();
  fillBusiness();
  setupPicks();
  setupBuy();
});
