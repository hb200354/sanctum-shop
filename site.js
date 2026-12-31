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
let toastTimer;
function toast(text) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = text;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 3200);
}

function setupBuy() {
  document.querySelectorAll("[data-buy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      toast(`「${btn.dataset.buy}」 결제는 곧 열려요. 디스코드 로그인과 결제 연결을 준비하고 있어요.`);
    });
  });
}

// 탭: 주소의 #이름에 맞는 장면 하나만 보인다
const SCENES = ["home", "cash", "shop", "member", "help"];
function route() {
  const id = SCENES.includes(location.hash.slice(1)) ? location.hash.slice(1) : "home";
  document.querySelectorAll(".scene").forEach((s) => { s.hidden = s.id !== id; });
  document.querySelectorAll(".tab").forEach((a) => {
    if (a.getAttribute("href") === `#${id}`) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  document.querySelector(".stage")?.scrollTo(0, 0);
  window.scrollTo(0, 0);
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
  pickOne(".slot", (it) => {
    if (it.dataset.art) $("pv-banner").className = `pv-banner ${it.dataset.art}`;
    if (it.dataset.name) $("pv-name").className = `pv-name ${it.dataset.name}`;
    $("item-name").textContent = it.dataset.item;
    $("item-price").textContent = it.dataset.price;
    $("item-grade").textContent = it.dataset.grade;
    $("item-grade").dataset.grade = it.dataset.grade;
    $("item-buy").dataset.buy = it.dataset.item;
  });
  // 진열대 종류 거르기
  const chips = [...document.querySelectorAll(".chip")];
  chips.forEach((c) => c.addEventListener("click", () => {
    chips.forEach((x) => x.setAttribute("aria-pressed", String(x === c)));
    document.querySelectorAll(".slot").forEach((s) => {
      s.hidden = c.dataset.filter !== "all" && s.dataset.kind !== c.dataset.filter;
    });
  }));
}

// ── 디스코드 로그인 (Supabase Auth) ──
// publishable 키는 원래 공개용. 표는 전부 잠겨 있고, 로그인한 사람은 shop_me() 로 자기 정보만 읽는다.
const SUPABASE_URL = "https://lovdijtvdsiatiuwoeuq.supabase.co";
const SUPABASE_KEY = "sb_publishable_8Qz-ZlhK8xXL3zeNKDGYJQ_eyRBcI2V";
// 봇 포인트상점 배경 코드 → 이름 (dingdang/features/shop.py ITEMS)
const ITEM_NAMES = {
  f_purple: "보라 수정", f_blue: "푸른 달", f_gold: "황금 성", f_red: "붉은 달",
  lavender: "라벤더 정원", sakura: "벚꽃 정원", ocean: "심해 궁전", green: "초록 숲",
  ice: "오로라 얼음성", crimson: "핏빛 가시",
};

function setupAuth() {
  const $ = (id) => document.getElementById(id);
  if (!window.supabase || !$("login")) return;
  const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { flowType: "pkce" } });

  $("login").addEventListener("click", () => {
    sb.auth.signInWithOAuth({ provider: "discord", options: { redirectTo: location.origin + location.pathname } });
  });
  $("logout").addEventListener("click", () => sb.auth.signOut());
  $("me-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    const open = $("me-menu").hidden;
    $("me-menu").hidden = !open;
    $("me-btn").setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", (e) => {
    if (!$("me").contains(e.target)) { $("me-menu").hidden = true; $("me-btn").setAttribute("aria-expanded", "false"); }
  });

  let shownFor = null;
  async function render(session) {
    const user = session?.user;
    $("login").hidden = !!user;
    $("me").hidden = !user;
    $("wallet").classList.toggle("out", !user);
    $("wallet-p").hidden = !user;
    if (!user) {
      shownFor = null;
      $("wallet-amt").textContent = "로그인하면 보여요";
      return;
    }
    if (shownFor === user.id) return;
    shownFor = user.id;
    const meta = user.user_metadata || {};
    const name = meta.custom_claims?.global_name || meta.full_name || meta.name || "여행자";
    const avatar = String(meta.avatar_url || "");
    $("me-name").textContent = name;
    $("me-menu-name").textContent = name;
    $("pv-name").textContent = name;
    if (avatar.startsWith("https://cdn.discordapp.com/")) {
      $("me-img").src = avatar;
      $("pv-avatar").style.backgroundImage = `url("${avatar}")`;
    }
    const { data, error } = await sb.rpc("shop_me");
    if (error || !data) {
      $("wallet-amt").textContent = "불러오지 못했어요";
      return;
    }
    $("wallet-amt").textContent = `${Number(data.cash).toLocaleString("ko-KR")}캐시`;
    const pts = `${Number(data.points).toLocaleString("ko-KR")}P`;
    $("wallet-pts").textContent = pts;
    $("me-pts").textContent = pts;
    $("me-cash").textContent = `${Number(data.cash).toLocaleString("ko-KR")}캐시`;
    $("me-title").textContent = data.title || "없음";
    $("pv-title").textContent = data.title || "생텀 여행자";
    const items = (data.items || []).map((c) => ITEM_NAMES[c] || c);
    $("me-items").textContent = items.length ? items.join(", ") : "아직 없어요";
    $("me-warn").hidden = data.member;
  }

  sb.auth.onAuthStateChange((_event, session) => { setTimeout(() => render(session), 0); });
  sb.auth.getSession().then(({ data }) => {
    if (new URLSearchParams(location.search).has("code")) history.replaceState(null, "", location.pathname + location.hash);
    render(data.session);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderFooter();
  fillBusiness();
  if (document.querySelector(".scene")) {
    setupPicks();
    route();
    window.addEventListener("hashchange", route);
  }
  setupBuy();
  setupAuth();
});
