/* =========================================================
   써치 (SEARCH) — 화면 로직 (백엔드 없음 · 순수 프론트)
   articles.js 의 ARTICLES / CATEGORIES 를 읽어 화면을 그립니다.
   ========================================================= */

const state = { query: "", cat: "전체", tag: null, open: null };

const $ = (id) => document.getElementById(id);
const navEl = $("nav");
const chipsEl = $("chips");
const resultLine = $("resultLine");
const clearBtn = $("clear");
const searchInput = $("search");
const featuredEl = $("featured");
const mainEl = $("main");
const overlayEl = $("overlay");

/* HTML 이스케이프 (콘텐츠 안전 처리) */
function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
}

/* 검색어를 원문에서 찾아 마커(<mark>)로 강조하면서 이스케이프 */
function highlight(text, q) {
  if (!q) return esc(text);
  const lower = text.toLowerCase();
  const ql = q.toLowerCase();
  let out = "";
  let i = 0;
  while (i < text.length) {
    const idx = lower.indexOf(ql, i);
    if (idx === -1) {
      out += esc(text.slice(i));
      break;
    }
    out += esc(text.slice(i, idx));
    out += '<mark class="mk">' + esc(text.slice(idx, idx + ql.length)) + "</mark>";
    i = idx + ql.length;
  }
  return out;
}

function thumb(a, big) {
  const c2 = (a.hue + 40) % 360;
  return (
    `<div class="thumb${big ? " thumb-big" : ""}" style="background:linear-gradient(135deg,hsl(${a.hue} 70% 52%),hsl(${c2} 72% 38%))">` +
    `<span class="thumb-cat">${esc(a.category)}</span><span class="thumb-grain"></span></div>`
  );
}

function cardHtml(a, q) {
  return (
    `<article class="card" data-open="${a.id}">` +
    thumb(a, false) +
    `<div class="card-body">` +
    `<p class="card-cat">${esc(a.category)}</p>` +
    `<h3 class="card-title">${highlight(a.title, q)}</h3>` +
    `<p class="card-ex">${highlight(a.excerpt, q)}</p>` +
    `<div class="card-tags">${a.tags
      .map((t) => `<button class="tag" data-tag="${esc(t)}">#${esc(t)}</button>`)
      .join("")}</div>` +
    `<p class="byline">${esc(a.author)} · ${esc(a.date)}</p>` +
    `</div></article>`
  );
}

function featuredHtml(a) {
  return (
    thumb(a, true) +
    `<div class="featured-body">` +
    `<p class="card-cat">${esc(a.category)} · 머리기사</p>` +
    `<h2 class="featured-title">${esc(a.title)}</h2>` +
    `<p class="featured-ex">${esc(a.excerpt)}</p>` +
    `<p class="byline">${esc(a.author)} · ${esc(a.date)} · ${a.read}분</p>` +
    `</div>`
  );
}

function emptyHtml(q) {
  return (
    `<div class="empty">` +
    `<p class="empty-q">‘${esc(q)}’에 대한 기사를 찾지 못했어요</p>` +
    `<p class="empty-sub">다른 키워드로 다시 써치해 보세요.</p>` +
    `<button class="empty-btn" data-clear>전체 기사 보기</button></div>`
  );
}

function render() {
  const q = state.query.trim();
  const ql = q.toLowerCase();
  const isDefault = !q && state.cat === "전체" && !state.tag;

  const filtered = ARTICLES.filter((a) => {
    if (state.cat !== "전체" && a.category !== state.cat) return false;
    if (state.tag && !a.tags.includes(state.tag)) return false;
    if (!ql) return true;
    return [a.title, a.excerpt, a.author, a.category, ...a.tags]
      .join(" ")
      .toLowerCase()
      .includes(ql);
  });

  const featured = ARTICLES[0];
  const grid = isDefault ? filtered.filter((a) => a.id !== featured.id) : filtered;

  // nav
  navEl.innerHTML = CATEGORIES.slice(1)
    .map(
      (c) =>
        `<button class="nav-link${state.cat === c ? " on" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`
    )
    .join("");

  // chips
  let chipHtml = CATEGORIES.map(
    (c) =>
      `<button class="chip${state.cat === c ? " on" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`
  ).join("");
  if (state.tag)
    chipHtml += `<button class="chip tag-chip on" data-tag-clear>#${esc(state.tag)} ×</button>`;
  chipsEl.innerHTML = chipHtml;

  // result line
  resultLine.innerHTML = q
    ? `‘<b>${esc(q)}</b>’ 검색 결과 <b>${filtered.length}</b>건`
    : `전체 기사 <b>${ARTICLES.length}</b>건 · 카테고리로 골라 보세요`;

  clearBtn.style.display = state.query ? "" : "none";

  // featured
  if (isDefault) {
    featuredEl.style.display = "grid";
    featuredEl.dataset.open = featured.id;
    featuredEl.innerHTML = featuredHtml(featured);
  } else {
    featuredEl.style.display = "none";
    featuredEl.removeAttribute("data-open");
    featuredEl.innerHTML = "";
  }

  // grid
  mainEl.innerHTML =
    grid.length === 0
      ? emptyHtml(q)
      : `<div class="grid">${grid.map((a) => cardHtml(a, q)).join("")}</div>`;
}

function renderOverlay() {
  if (state.open == null) {
    overlayEl.innerHTML = "";
    document.body.style.overflow = "";
    return;
  }
  const a = ARTICLES.find((x) => x.id === state.open);
  if (!a) {
    overlayEl.innerHTML = "";
    return;
  }
  overlayEl.innerHTML =
    `<div class="overlay"><article class="reader">` +
    `<button class="reader-close" aria-label="닫기">×</button>` +
    thumb(a, true) +
    `<div class="reader-body">` +
    `<p class="card-cat">${esc(a.category)}</p>` +
    `<h2 class="reader-title">${esc(a.title)}</h2>` +
    `<p class="byline">${esc(a.author)} · ${esc(a.date)} · 읽는 시간 ${a.read}분</p>` +
    `<div class="reader-tags">${a.tags.map((t) => `<span class="tag">#${esc(t)}</span>`).join("")}</div>` +
    a.body.map((p) => `<p class="reader-p">${esc(p)}</p>`).join("") +
    `</div></article></div>`;
  document.body.style.overflow = "hidden";
}

/* ---- 이벤트 (위임) ---- */
searchInput.addEventListener("input", (e) => {
  state.query = e.target.value;
  state.open = null;
  render();
});

document.addEventListener("click", (e) => {
  // 오버레이 바깥/닫기
  if (e.target.classList.contains("overlay")) {
    state.open = null;
    renderOverlay();
    return;
  }
  if (e.target.closest(".reader-close")) {
    state.open = null;
    renderOverlay();
    return;
  }
  // 태그 해제 칩
  if (e.target.closest("[data-tag-clear]")) {
    state.tag = null;
    render();
    return;
  }
  // 태그 클릭 (카드 열기보다 먼저)
  const tagEl = e.target.closest("[data-tag]");
  if (tagEl) {
    state.tag = tagEl.dataset.tag;
    state.cat = "전체";
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  // 카테고리
  const catEl = e.target.closest("[data-cat]");
  if (catEl) {
    state.cat = catEl.dataset.cat;
    state.tag = null;
    render();
    return;
  }
  // 전체 초기화 (로고 / 빈 화면 버튼)
  if (e.target.closest("[data-clear]")) {
    state.query = "";
    state.cat = "전체";
    state.tag = null;
    searchInput.value = "";
    render();
    return;
  }
  // 기사 열기
  const openEl = e.target.closest("[data-open]");
  if (openEl) {
    state.open = Number(openEl.dataset.open);
    renderOverlay();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && state.open != null) {
    state.open = null;
    renderOverlay();
  }
});

render();
