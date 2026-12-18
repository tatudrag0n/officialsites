/* motion.js — 部品そのものが生きて動くUI（2026-12-18 再設計）
   参考: 本人の参考動画（Segmented / Tilt / Magnetic /
   Breath Rings / Wave Bars / Heartbeat が同時に呼吸するUI集）。
   丸コピーはせず、白基調のまま実コンテンツ（ブランド/プロジェクト/状態）に結びつける。
   - Segmented: ブランド/プロジェクトのセレクタ。ピルが滑り、選ばれたカードが前に出る。
     見えている間だけ自動で巡回し、触ったら止まる。
   - Orbit: ヒーロー映像の上でブランド/プロジェクト名が中心の周りを回る。
   - Text Reveal: ブランド名が1語ずつ入れ替わる。
   - Tilt / Magnetic: カードとボタンが指・マウスに吸い付く（springで戻る）。
   - Breath / Wave / Heartbeat: 状態表示が呼吸する。
   prefers-reduced-motion では自動巡回・常時アニメーションを止める。 */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  document.documentElement.classList.add("motion-on");

  function namesFromCards(cards) {
    return cards.map(function (c) {
      var img = c.querySelector("h3 img");
      if (img && img.alt) return img.alt;
      var h = c.querySelector("h3");
      return h ? h.textContent.trim() : "";
    }).filter(Boolean);
  }

  var brandCards = Array.prototype.slice.call(document.querySelectorAll(".brand-card"));
  var projectCards = Array.prototype.slice.call(document.querySelectorAll(".project-card"));
  var cards = brandCards;
  var names = namesFromCards(cards);
  var isMCT = brandCards.length > 0;

  /* ---------- Segmented セレクタ＋カードの巡回ハイライト ---------- */
  function buildSegmented(grid, items, labels) {
    if (!grid || items.length < 2) return;
    var seg = document.createElement("div");
    seg.className = "seg";
    seg.setAttribute("role", "tablist");
    seg.setAttribute("aria-label", isMCT ? "ブランドを選ぶ" : "プロジェクトを選ぶ");
    var pill = document.createElement("span");
    pill.className = "seg-pill";
    pill.setAttribute("aria-hidden", "true");
    seg.appendChild(pill);
    seg.style.setProperty("--seg-n", items.length);
    var btns = labels.map(function (label, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "seg-btn";
      b.textContent = label;
      b.setAttribute("role", "tab");
      b.addEventListener("click", function () { select(i, true); });
      seg.appendChild(b);
      return b;
    });
    grid.parentNode.insertBefore(seg, grid);

    var current = 0, timer = null, pausedUntil = 0, visible = false;
    function select(i, manual) {
      current = i;
      pill.style.transform = "translateX(" + i * 100 + "%)";
      btns.forEach(function (b, j) {
        b.classList.toggle("is-on", j === i);
        b.setAttribute("aria-selected", j === i ? "true" : "false");
      });
      items.forEach(function (c, j) {
        c.classList.toggle("is-focus", j === i);
        c.classList.toggle("is-dim", j !== i);
      });
      if (manual) pausedUntil = Date.now() + 14000;
    }
    select(0, false);
    /* 自動巡回はしない（2026-12-19 磨き上げ）。触れた・選んだブランドだけが前に出る。 */
    btns.forEach(function (b, i) {
      b.addEventListener("pointerenter", function () { select(i, false); });
      b.addEventListener("focus", function () { select(i, false); });
    });
    items.forEach(function (c, i) {
      c.addEventListener("pointerenter", function () { select(i, false); });
      c.addEventListener("focus", function () { select(i, false); });
    });
  }
  buildSegmented(document.querySelector(".brand-grid, .project-grid"), cards, names);

  /* ---------- スクロール出現（IntersectionObserver） ---------- */
  (function reveal() {
    var els = document.querySelectorAll(".reveal");
    if (reduced || !("IntersectionObserver" in window)) {
      els.forEach(function (e) { e.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (e) { io.observe(e); });
  })();

  /* ---------- Tilt（カード）＋Magnetic（ボタン） ---------- */
  if (fine && !reduced) {
    document.querySelectorAll(".brand-card, .project-card, .value-card, .quick-card").forEach(function (card) {
      var glare = document.createElement("span");
      glare.className = "tilt-glare";
      glare.setAttribute("aria-hidden", "true");
      card.appendChild(glare);
      card.addEventListener("pointermove", function (ev) {
        var r = card.getBoundingClientRect();
        var x = (ev.clientX - r.left) / r.width - 0.5;
        var y = (ev.clientY - r.top) / r.height - 0.5;
        card.style.transform = "perspective(900px) rotateX(" + (-y * 7).toFixed(2) + "deg) rotateY(" + (x * 9).toFixed(2) + "deg) translateY(-4px)";
        glare.style.background = "radial-gradient(420px circle at " + ((x + 0.5) * 100) + "% " + ((y + 0.5) * 100) + "%, rgba(255,255,255,.55), transparent 60%)";
        glare.style.opacity = "1";
        card.style.setProperty("--mx", ((x + 0.5) * 100) + "%");
        card.style.setProperty("--my", ((y + 0.5) * 100) + "%");
      });
      card.addEventListener("pointerleave", function () {
        card.style.transform = "";
        glare.style.opacity = "0";
      });
    });
    document.querySelectorAll(".btn, .copy-button").forEach(function (btn) {
      btn.addEventListener("pointermove", function (ev) {
        var r = btn.getBoundingClientRect();
        var x = ev.clientX - r.left - r.width / 2;
        var y = ev.clientY - r.top - r.height / 2;
        btn.style.transform = "translate(" + (x * 0.16).toFixed(1) + "px," + (y * 0.28).toFixed(1) + "px)";
      });
      btn.addEventListener("pointerleave", function () { btn.style.transform = ""; });
    });
  }

  /* ---------- スクロール進行バー＋ヒーローパララックス ---------- */
  (function scrollFx() {
    var bar = document.createElement("div");
    bar.className = "motion-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    var video = document.querySelector(".hero-video");
    var ticking = false;
    function update() {
      ticking = false;
      var max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, scrollY / max) : 0) + ")";
      /* 映像の動きはCSSのゆっくりしたズームに任せる（配置を壊さない） */
    }
    addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  })();

})();

/* プロジェクトのタブ切り替え＋横スクロール（2026-12-18 本人指示） */
(function () {
  "use strict";
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".project-tab"));
  if (!tabs.length) return;
  var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
  function select(i, focus) {
    tabs.forEach(function (t, j) {
      t.classList.toggle("is-on", j === i);
      t.setAttribute("aria-selected", j === i ? "true" : "false");
      t.tabIndex = j === i ? 0 : -1;
      if (panels[j]) panels[j].hidden = j !== i;
    });
    if (focus) tabs[i].focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { select(i, false); });
    t.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") select((i + 1) % tabs.length, true);
      if (e.key === "ArrowLeft") select((i - 1 + tabs.length) % tabs.length, true);
    });
  });
  select(0, false);
  function visibleRow() {
    var panel = panels.filter(function (p) { return p && !p.hidden; })[0];
    return panel ? panel.querySelector("[data-row]") : null;
  }
  var prev = document.querySelector("[data-row-prev]");
  var next = document.querySelector("[data-row-next]");
  function step(dir) {
    var row = visibleRow(); if (!row) return;
    var card = row.querySelector(".row-card");
    var w = card ? card.getBoundingClientRect().width + 16 : 320;
    row.scrollBy({ left: dir * w, behavior: "smooth" });
  }
  if (prev) prev.addEventListener("click", function () { step(-1); });
  if (next) next.addEventListener("click", function () { step(1); });
  /* デスクトップでもドラッグで横スクロール */
  document.querySelectorAll("[data-row]").forEach(function (row) {
    var down = false, startX = 0, startLeft = 0, moved = false;
    row.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse") return;
      down = true; moved = false; startX = e.clientX; startLeft = row.scrollLeft;
    });
    row.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 6) { moved = true; row.classList.add("is-dragging"); }
      if (moved) row.scrollLeft = startLeft - dx;
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) {
      row.addEventListener(ev, function () { down = false; row.classList.remove("is-dragging"); });
    });
    row.addEventListener("click", function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
  });
})();

/* 磨き上げ（2026-12-19）: タブの滑るピル / 横スクロール進捗 / 数字カウントアップ */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".project-tab"));
  var bar = document.querySelector(".project-tabs");
  if (tabs.length && bar) {
    var pill = document.createElement("span");
    pill.className = "tab-pill";
    pill.setAttribute("aria-hidden", "true");
    bar.insertBefore(pill, bar.firstChild);
    bar.classList.add("has-pill");
    function place() {
      var on = bar.querySelector(".project-tab.is-on") || tabs[0];
      pill.style.width = on.offsetWidth + "px";
      pill.style.height = on.offsetHeight + "px";
      pill.style.transform = "translate(" + on.offsetLeft + "px," + on.offsetTop + "px)";
    }
    tabs.forEach(function (t) { t.addEventListener("click", function () { requestAnimationFrame(place); }); });
    addEventListener("resize", place);
    place();
    setTimeout(place, 350); /* フォント読込後の幅ずれを直す */
  }
  /* 横スクロール: 進み具合バーと矢印の有効/無効 */
  document.querySelectorAll("[data-row]").forEach(function (row) {
    var track = document.createElement("div");
    track.className = "row-progress";
    track.setAttribute("aria-hidden", "true");
    track.innerHTML = "<i></i>";
    row.parentNode.insertBefore(track, row.nextSibling);
    var fill = track.querySelector("i");
    function sync() {
      var max = row.scrollWidth - row.clientWidth;
      var ratio = max > 4 ? Math.min(1, Math.max(0, row.scrollLeft / max)) : 1;
      fill.style.transform = "scaleX(" + (max > 4 ? 0.12 + ratio * 0.88 : 1) + ")";
      track.style.display = max > 4 ? "" : "none";
    }
    row.addEventListener("scroll", sync, { passive: true });
    addEventListener("resize", sync);
    sync();
  });
  var prev = document.querySelector("[data-row-prev]");
  var next = document.querySelector("[data-row-next]");
  function syncArrows() {
    var panel = document.querySelector(".project-panel:not([hidden])");
    var row = panel ? panel.querySelector("[data-row]") : null;
    if (!row) return;
    var max = row.scrollWidth - row.clientWidth;
    if (prev) prev.disabled = row.scrollLeft <= 4;
    if (next) next.disabled = row.scrollLeft >= max - 4;
  }
  document.querySelectorAll("[data-row]").forEach(function (row) {
    row.addEventListener("scroll", syncArrows, { passive: true });
  });
  tabs.forEach(function (t) { t.addEventListener("click", function () { setTimeout(syncArrows, 60); }); });
  syncArrows();
  /* 数字カウントアップ: 実数値（data-spec）だけ。見えたときに一度だけ数える */
  var nums = document.querySelectorAll(".summary-card b[data-spec]");
  if (nums.length && !reduced && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var m = e.target.textContent.match(/^(\d+)(.*)$/);
        if (!m) return;
        var target = parseInt(m[1], 10), suffix = m[2], t0 = null;
        var idx = Array.prototype.indexOf.call(nums, e.target);
        var delay = idx * 180, dur = 1300;
        e.target.textContent = "0" + suffix;
        function tick(ts) {
          if (!t0) t0 = ts;
          var k = Math.min(1, Math.max(0, (ts - t0 - delay) / dur));
          var eased = 1 - Math.pow(1 - k, 2);
          e.target.textContent = Math.round(target * eased) + suffix;
          if (k < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { io.observe(n); });
  }
})();
