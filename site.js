// 사업자 정보는 여기 한 곳만 고치면 모든 페이지 아래쪽에 들어간다.
const BUSINESS = {
  name: "생텀 (SANCTUM)",        // 상호
  owner: "대표자명",              // 대표자
  regNo: "108-25-52372",          // 사업자등록번호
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
      toast(`「${btn.dataset.buy}」 결제는 아직 준비 중이에요. 결제 심사가 끝나면 열려요.`);
    });
  });
}

// 탭: 주소의 #이름에 맞는 장면 하나만 보인다
const SCENES = ["home", "cash", "shop", "member", "stars", "matches", "help", "admin"];
function route() {
  let id = SCENES.includes(location.hash.slice(1)) ? location.hash.slice(1) : "home";
  if (id === "admin" && document.getElementById("tab-admin")?.hidden) id = "home";  // 운영진만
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
    $("sel-buy").textContent = `${p.dataset.price} · 준비 중`;
    $("sel-buy").dataset.buy = `${p.dataset.amount} 캐시`;
  });
}

// ── 꾸미기 진열대: 봇 포인트상점 배경 (dingdang/features/shop.py ITEMS · config [shop] prices 와 같게) ──
// 화면은 보여 주기만. 실제 가격 · 보유 · 포인트 확인은 봇이 주문을 처리할 때 한다.
const PRICES = { "일반": 300, "고급": 800, "희귀": 1500 };
const CATALOG = [
  ["f_purple", "보라 수정", "일반"], ["f_blue", "푸른 달", "일반"], ["f_gold", "황금 성", "일반"], ["f_red", "붉은 달", "일반"],
  ["lavender", "라벤더 정원", "고급"], ["sakura", "벚꽃 정원", "고급"], ["ocean", "심해 궁전", "고급"], ["green", "초록 숲", "고급"],
  ["ice", "오로라 얼음성", "희귀"], ["crimson", "핏빛 가시", "희귀"],
];
const ITEM_NAMES = Object.fromEntries(CATALOG.map(([k, n]) => [k, n]));
const shop = { me: null, picked: "ice", order: null };  // me: 로그인하면 shop_me() 결과

function renderShelf() {
  const $ = (id) => document.getElementById(id);
  const box = $("slots");
  if (!box) return;
  const owned = new Set(shop.me?.items || []);
  const using = shop.me?.background;
  const filter = document.querySelector("#shop .chip[aria-pressed='true']")?.dataset.filter || "all";
  box.replaceChildren(...CATALOG.map(([key, name, grade]) => {
    const b = document.createElement("button");
    b.className = "slot";
    b.setAttribute("role", "radio");
    b.setAttribute("aria-checked", String(key === shop.picked));
    b.dataset.grade = grade;
    b.hidden = filter === "mine" ? !owned.has(key) : filter !== "all" && filter !== grade;
    const img = document.createElement("img");
    img.className = "sw";
    img.src = `assets/bg/${key}.jpg`;
    img.alt = "";
    img.loading = "lazy";
    const title = document.createElement("b");
    title.textContent = name;
    const price = document.createElement("span");
    price.className = "slot-price";
    price.textContent = using === `item:${key}` ? "쓰는 중" : owned.has(key) ? "가진 배경" : `${PRICES[grade].toLocaleString("ko-KR")}P`;
    if (owned.has(key)) b.classList.add("owned");
    b.append(img, title, price);
    b.addEventListener("click", () => { shop.picked = key; renderShelf(); });
    return b;
  }));
  const [key, name, grade] = CATALOG.find(([k]) => k === shop.picked);
  $("pv-card").src = `assets/card/${key}.jpg`;
  $("item-name").textContent = name;
  $("item-grade").textContent = grade;
  $("item-grade").dataset.grade = grade;
  const act = $("item-act");
  act.disabled = !!shop.order;
  act.dataset.state = !shop.me ? "login" : using === `item:${key}` ? "using" : owned.has(key) ? "equip" : "buy";
  $("item-act-text").textContent = shop.order ? "처리하고 있어요…" : {
    login: `${PRICES[grade].toLocaleString("ko-KR")}P로 사기`,
    buy: `${PRICES[grade].toLocaleString("ko-KR")}P로 사기`,
    equip: "이 배경 쓰기",
    using: "지금 쓰는 중",
  }[act.dataset.state];
}

function setupShelf() {
  const chips = [...document.querySelectorAll("#shop .chip")];
  chips.forEach((c) => c.addEventListener("click", () => {
    chips.forEach((x) => x.setAttribute("aria-pressed", String(x === c)));
    renderShelf();
  }));
  renderShelf();
}

// ── 별빛 상점 미리보기 (config [stars] items 와 같게 · 실제 확인은 봇이) ──
const STAR_ITEMS = [
  ["cafe", "카페 아메리카노 쿠폰", 300, 4500],
  ["store", "편의점 모바일 상품권 3천 원", 200, 3000],
  ["store5", "편의점 모바일 상품권 5천 원", 330, 5000],
];
function renderStarItems() {
  const box = document.getElementById("s-items");
  if (!box) return;
  box.replaceChildren(...STAR_ITEMS.map(([code, name, cost, won]) => {
    const c = document.createElement("div");
    c.className = `star-item si-${code.replace(/\d+$/, "")}`;
    const art = document.createElement("span");
    art.className = "si-art";
    art.setAttribute("aria-hidden", "true");
    const b = document.createElement("b");
    b.textContent = name;
    const p = document.createElement("span");
    p.className = "si-cost";
    p.textContent = `별빛 ${cost.toLocaleString("ko-KR")}`;
    const w = document.createElement("em");
    w.textContent = `${won.toLocaleString("ko-KR")}원 상당`;
    c.append(art, b, p, w);
    return c;
  }));
}

// ── 대시보드 · 내전 기록 · 운영진 (로그인한 서버 멤버만 · 읽기 전용) ──
function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined && text !== null) n.textContent = text;
  return n;
}
const num = (v) => Number(v || 0).toLocaleString("ko-KR");
function when(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleString("ko-KR", { timeZone: "Asia/Seoul", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
}
const POS = ["탑", "정글", "미드", "원딜", "서폿"];

function renderDash(d) {
  const $ = (id) => document.getElementById(id);
  $("dash").hidden = !d;
  if (!d) return;
  $("d-att").textContent = `${num(d.today_attendance)}명`;
  $("d-pts").textContent = `${num(d.my.points)}P`;
  $("d-days").textContent = `${num(d.my.days)}일`;
  $("d-score").textContent = d.my.games ? `${num(d.my.score)}점` : "-";
  $("d-note").textContent = d.my.attended_today ? "오늘 출석했어요." : "오늘 아직 출석 안 했어요. 디스코드 출석체크 채널에서 눌러 주세요.";
  const rank = $("d-rank");
  rank.replaceChildren(...(d.ranking.length ? d.ranking.map((r) => {
    const li = el("li");
    li.append(el("span", "rk", r.rank), el("span", "nm", r.name), el("span", "sc", `${num(r.score)}점`), el("span", "gm", `${r.wins}승 ${r.games - r.wins}패`));
    return li;
  }) : [el("li", "empty", "이번 시즌 내전이 아직 없어요. 첫 판을 열어 보세요.")]));
  const live = [
    ...d.inhouse.map((m) => [`${m.high_tier ? "고티어 " : ""}내전 #${m.id}`, `${m.game_mode} · ${m.joined}/${m.size}명`,
      m.scheduled_at ? `${when(m.scheduled_at)} 시작` : ({ open: "모집 중", teams: "팀 정하는 중", locked: "경기 중" }[m.status] || "")]),
    ...d.parties.map((p) => [`${p.mode} 파티`, `${p.host} · ${p.joined}/${p.size}명`, "모집 중"]),
  ];
  $("d-live").replaceChildren(...(live.length ? live.map(([a, b, c]) => {
    const li = el("li");
    li.append(el("b", "", a), el("span", "", b), el("em", "", c));
    return li;
  }) : [el("li", "empty", "지금 열린 파티나 내전이 없어요.")]));
}

function renderMatches(list) {
  const box = document.getElementById("m-list");
  document.getElementById("m-empty").hidden = !!(list && list.length);
  if (list && !list.length) document.getElementById("m-empty").textContent = "아직 끝난 내전이 없어요.";
  box.replaceChildren(...(list || []).map((m) => {
    const card = el("article", "match" + (m.mine ? " mine" : ""));
    const head = el("div", "match-head");
    head.append(el("b", "", `#${m.id}`), el("span", "", [m.official_label || (m.official ? "공식 대회" : ""), m.high_tier ? "고티어" : "", m.game_mode, when(m.decided_at)].filter(Boolean).join(" · ")));
    if (m.unranked) head.append(el("em", "", "랭킹 미반영"));
    const teams = el("div", "teams");
    for (const side of ["blue", "red"]) {
      const t = el("div", `team ${side}` + (m.winner === side ? " win" : ""));
      t.append(el("p", "team-name", `${side === "blue" ? "블루" : "레드"}${m.winner === side ? " · 승리" : ""}`));
      const ul = el("ul");
      (m.players || []).filter((x) => x.team === side)
        .sort((a, b) => POS.indexOf(a.position) - POS.indexOf(b.position))
        .forEach((x) => { const li = el("li", x.me ? "me" : ""); li.append(el("span", "pos", x.position || "-"), el("span", "", x.name)); ul.append(li); });
      t.append(ul);
      teams.append(t);
    }
    card.append(head, teams);
    return card;
  }));
}

function renderAdmin(a) {
  const $ = (id) => document.getElementById(id);
  $("tab-admin").hidden = !a;
  if (!a) { if (location.hash === "#admin") route(); return; }
  const ret = a.retention.joined ? `${Math.round((a.retention.stayed * 100) / a.retention.joined)}%` : "-";
  $("a-tiles").replaceChildren(...[
    ["서버 멤버", `${num(a.members)}명`], ["오늘 출석", `${num(a.today_attendance)}명`], ["7일 안에 활동", `${num(a.active_7d)}명`],
    ["7일 안에 입장", `${num(a.joined_7d)}명`], ["2주 차까지 남음", ret, `${a.retention.stayed}/${a.retention.joined}명`],
    ["여행 도장 완료", `${num(a.quests_done)}명`],
  ].map(([k, v, sub]) => { const d = el("div", "tile-stat"); d.append(el("span", "", k), el("b", "", v)); if (sub) d.append(el("em", "", sub)); return d; }));
  const max = Math.max(1, ...a.daily.map((x) => x.attendance));
  $("a-bars").replaceChildren(...a.daily.map((x) => {
    const col = el("div", "day-bar");
    const fill = el("i");
    fill.style.height = `${Math.round((x.attendance / max) * 100)}%`;
    fill.title = `출석 ${x.attendance}명`;
    col.append(el("em", "", x.joined ? `+${x.joined}` : ""), fill, el("span", "", x.day.slice(5).replace("-", "/")));
    return col;
  }));
  const rows = (id, items, fn, none) => $(id).replaceChildren(...(items.length ? items.map((it) => {
    const li = el("li"); fn(it).forEach(([c, t]) => li.append(el("span", c, t))); return li;
  }) : [el("li", "empty", none)]));
  rows("a-ver", a.verifications, (v) => [["nm", v.name], ["", `${v.tier} · ${v.ingame_nick}`], ["tm", when(v.created_at)]], "기다리는 인증이 없어요.");
  rows("a-tix", a.tickets, (t) => [["nm", t.name], ["", `${{ report: "신고", suggest: "건의", ask: "문의" }[t.kind] || t.kind} · ${t.title}`], ["tm", t.claimed ? `${t.claimed} 맡음` : when(t.created_at)]], "열린 티켓이 없어요.");
  rows("a-warn", a.warnings, (w) => [["nm", w.name], ["", w.reason], ["tm", `${w.moderator} · ${when(w.created_at)}`]], "경고 기록이 없어요.");
  rows("a-res", a.restrictions, (r) => [["nm", r.name], ["", r.reason], ["tm", `${r.moderator} · ${when(r.created_at)}`]], "이용 제한된 사람이 없어요.");
  rows("a-ord", a.orders, (o) => [["nm", o.name], ["", `${o.kind === "buy" ? "사기" : "쓰기"} ${ITEM_NAMES[String(o.item).replace("item:", "")] || o.item || "자동"} · ${o.status === "done" ? "완료" : o.status === "fail" ? "실패" : "처리 중"}`], ["tm", when(o.created_at)]], "웹 주문이 없어요.");
}

// ── 디스코드 로그인 (Supabase Auth) ──
// publishable 키는 원래 공개용. 표는 전부 잠겨 있고, 로그인한 사람은 shop_me() 로 자기 정보만 읽는다.
const SUPABASE_URL = "https://lovdijtvdsiatiuwoeuq.supabase.co";
const SUPABASE_KEY = "sb_publishable_8Qz-ZlhK8xXL3zeNKDGYJQ_eyRBcI2V";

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

  async function loadMe() {
    const { data, error } = await sb.rpc("shop_me");
    if (error || !data) {
      $("wallet-amt").textContent = "불러오지 못했어요";
      return;
    }
    shop.me = data;
    const pts = `${Number(data.points).toLocaleString("ko-KR")}P`;
    const cash = `${Number(data.cash).toLocaleString("ko-KR")}캐시`;
    $("wallet-pts").textContent = pts;
    $("me-pts").textContent = pts;
    $("wallet-amt").textContent = cash;
    $("me-cash").textContent = cash;
    $("me-title").textContent = data.title || "없음";
    const items = (data.items || []).map((c) => ITEM_NAMES[c] || c);
    $("me-items").textContent = items.length ? items.join(", ") : "아직 없어요";
    $("me-warn").hidden = data.member;
    renderShelf();
    loadInterest();
    const [dash, admin] = await Promise.all([sb.rpc("web_dashboard"), sb.rpc("web_admin")]);
    renderDash(dash.data);
    renderAdmin(admin.data);
    loadMatches();
  }

  async function loadInterest(on) {
    const { data } = await sb.rpc("web_interest", { p_topic: "stars", p_on: on ?? null });
    if (!data) return;
    $("s-count").textContent = `${Number(data.count).toLocaleString("ko-KR")}명`;
    $("s-count-text").textContent = "이 별빛 상점을 기다리고 있어요";
    $("s-want").textContent = data.mine ? "알림 신청했어요" : "열리면 알려 주세요";
    $("s-want").dataset.mine = data.mine ? "1" : "0";
  }
  $("s-want").addEventListener("click", async () => {
    if (!shop.me) { toast("디스코드로 로그인하면 알림을 신청할 수 있어요."); return; }
    const mine = $("s-want").dataset.mine === "1";
    await loadInterest(!mine);
    toast(mine ? "알림 신청을 취소했어요." : "별빛 상점이 열리면 공지로 알려 드릴게요.");
  });

  async function loadMatches() {
    const mine = document.querySelector("#matches .chip[aria-pressed='true']")?.dataset.mine === "1";
    const { data } = await sb.rpc("web_matches", { p_limit: 30, p_mine: mine });
    renderMatches(data);
  }
  const mchips = [...document.querySelectorAll("#matches .chip")];
  mchips.forEach((c) => c.addEventListener("click", () => {
    mchips.forEach((x) => x.setAttribute("aria-pressed", String(x === c)));
    if (shop.me) loadMatches();
  }));

  let shownFor = null;
  async function render(session) {
    const user = session?.user;
    $("login").hidden = !!user;
    $("me").hidden = !user;
    $("wallet").classList.toggle("out", !user);
    $("wallet-p").hidden = !user;
    if (!user) {
      shownFor = null;
      shop.me = null;
      $("wallet-amt").textContent = "로그인하면 보여요";
      renderShelf();
      renderDash(null);
      renderAdmin(null);
      renderMatches(null);
      $("m-empty").textContent = "디스코드로 로그인하면 내전 기록이 보여요.";
      return;
    }
    if (shownFor === user.id) return;
    shownFor = user.id;
    const meta = user.user_metadata || {};
    const name = meta.custom_claims?.global_name || meta.full_name || meta.name || "여행자";
    const avatar = String(meta.avatar_url || "");
    $("me-name").textContent = name;
    $("me-menu-name").textContent = name;
    if (avatar.startsWith("https://cdn.discordapp.com/")) $("me-img").src = avatar;
    await loadMe();
  }

  // 사기 · 쓰기: 주문만 넣고, 봇이 처리한 결과를 몇 초 동안 확인한다
  $("item-act").addEventListener("click", async () => {
    const state = $("item-act").dataset.state;
    if (state === "login") { toast("디스코드로 로그인하면 살 수 있어요."); return; }
    if (state === "using" || shop.order) return;
    const kind = state === "buy" ? "buy" : "equip";
    const item = kind === "buy" ? shop.picked : `item:${shop.picked}`;
    const { data: id, error } = await sb.rpc("shop_order", { p_kind: kind, p_item: item });
    if (error) { toast("요청을 보내지 못했어요. 잠시 뒤에 다시 해 주세요."); return; }
    shop.order = id;
    renderShelf();
    let result = null;
    for (let i = 0; i < 15 && !result; i++) {
      await new Promise((r) => setTimeout(r, 1500));
      const { data } = await sb.rpc("shop_order_status", { p_id: id });
      if (data && data.status !== "pending") result = data;
    }
    shop.order = null;
    renderShelf();
    toast(result ? result.message : "처리가 늦어지고 있어요. 잠시 뒤에 내 정보에서 확인해 주세요.");
    await loadMe();
  });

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
    setupShelf();
    renderStarItems();
    route();
    window.addEventListener("hashchange", route);
  }
  setupBuy();
  setupAuth();
});
