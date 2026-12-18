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
