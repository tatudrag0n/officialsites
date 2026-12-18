/* motion.js — 部品そのものが生きて動くUI（2026-12-18 再設計）
   参考: 本人の参考動画（Orbit / Segmented / Text Reveal / Tilt / Magnetic /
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
  var cards = brandCards.length ? brandCards : projectCards;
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
    if (!reduced) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
      }, { threshold: 0.25 }).observe(grid);
      timer = setInterval(function () {
        if (!visible || Date.now() < pausedUntil || document.hidden) return;
        select((current + 1) % items.length, false);
      }, 3200);
      seg.addEventListener("pointerenter", function () { pausedUntil = Date.now() + 6000; });
      grid.addEventListener("pointerenter", function () { pausedUntil = Date.now() + 6000; });
    }
  }
  buildSegmented(document.querySelector(".brand-grid, .project-grid"), cards, names);

  /* ---------- Orbit（ヒーロー映像の上） ---------- */
  (function orbit() {
    var media = document.querySelector(".hero-media");
    if (!media || names.length < 2) return;
    var box = document.createElement("div");
    box.className = "orbit";
    box.setAttribute("aria-hidden", "true");
    var ring = document.createElement("div");
    ring.className = "orbit-ring";
    names.slice(0, 3).forEach(function (n, i) {
      var chip = document.createElement("span");
      chip.className = "orbit-chip orbit-chip-" + i;
      chip.innerHTML = "<i>" + n + "</i>";
      ring.appendChild(chip);
    });
    var core = document.createElement("span");
    core.className = "orbit-core";
    core.textContent = isMCT ? "MCT" : "M";
    box.appendChild(ring);
    box.appendChild(core);
    media.appendChild(box);
  })();

  /* ---------- Text Reveal（ブランド名の入れ替わり） ---------- */
  (function rotator() {
    var copy = document.querySelector(".hero-copy");
    if (!copy || names.length < 2) return;
    var el = document.createElement("p");
    el.className = "rotator";
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = '<span class="rotator-word">' + names[0] + "</span>";
    var lead = copy.querySelector(".lead");
    copy.insertBefore(el, lead || null);
    if (reduced) return;
    var i = 0, word = el.querySelector(".rotator-word");
    setInterval(function () {
      if (document.hidden) return;
      word.classList.add("is-out");
      setTimeout(function () {
        i = (i + 1) % names.length;
        word.textContent = names[i];
        word.classList.remove("is-out");
        word.classList.add("is-in");
        setTimeout(function () { word.classList.remove("is-in"); }, 60);
      }, 320);
    }, 2600);
  })();

  /* ---------- Wave Bars＋Heartbeat（状態表示） ---------- */
  (function statusLife() {
    var line = document.querySelector(".status-line");
    if (line) {
      var wave = document.createElement("span");
      wave.className = "wave";
      wave.setAttribute("aria-hidden", "true");
      wave.innerHTML = "<i></i><i></i><i></i><i></i><i></i>";
      line.appendChild(wave);
    }
    var status = document.querySelector(".hero-status");
    if (status) {
      var hb = document.createElement("div");
      hb.className = "heartbeat";
      hb.setAttribute("aria-hidden", "true");
      hb.innerHTML = '<svg viewBox="0 0 220 36" preserveAspectRatio="none"><path d="M0 18 H52 L62 6 L74 30 L84 18 H128 L138 6 L150 30 L160 18 H220"/></svg>';
      status.appendChild(hb);
    }
  })();

  /* ---------- マーキー（ブランド/プロジェクト名の帯） ---------- */
  (function marquee() {
    var hero = document.querySelector(".hero");
    if (!hero || !names.length) return;
    var strip = document.createElement("div");
    strip.className = "marquee";
    strip.setAttribute("aria-hidden", "true");
    var seq = names.concat(names).map(function (n) {
      return "<span>" + n + "</span><b>●</b>";
    }).join("");
    strip.innerHTML = '<div class="marquee-track">' + seq + seq + "</div>";
    hero.parentNode.insertBefore(strip, hero.nextSibling);
  })();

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
      if (video && !reduced && scrollY < innerHeight) {
        video.style.transform = "translateY(" + (scrollY * 0.12).toFixed(1) + "px) scale(1.08)";
      }
    }
    addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  })();

/* Scrolltide的な触覚: カーソル追従グロー＋ナビの滑るピル（2026-12-18） */
(function cursorLife() {
  if (reduced) return;
  var hero = document.querySelector(".hero");
  if (hero && fine) {
    var glow = document.createElement("div");
    glow.className = "cursor-glow";
    glow.setAttribute("aria-hidden", "true");
    hero.appendChild(glow);
    var tx = -400, ty = -400, x = tx, y = ty, raf = null;
    function loop() {
      x += (tx - x) * 0.14; y += (ty - y) * 0.14;
      glow.style.transform = "translate(" + (x - 190) + "px," + (y - 190) + "px)";
      if (Math.abs(tx - x) > 0.5 || Math.abs(ty - y) > 0.5) raf = requestAnimationFrame(loop);
      else raf = null;
    }
    hero.addEventListener("pointermove", function (ev) {
      var r = hero.getBoundingClientRect();
      tx = ev.clientX - r.left; ty = ev.clientY - r.top;
      glow.style.opacity = "1";
      if (!raf) raf = requestAnimationFrame(loop);
    });
    hero.addEventListener("pointerleave", function () { glow.style.opacity = "0"; });
  }
  var nav = document.querySelector(".nav-links");
  if (nav && fine) {
    var pill = document.createElement("span");
    pill.className = "nav-pill";
    pill.setAttribute("aria-hidden", "true");
    nav.appendChild(pill);
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("pointerenter", function () {
        pill.style.width = a.offsetWidth + "px";
        pill.style.transform = "translateX(" + a.offsetLeft + "px)";
        pill.style.opacity = "1";
      });
    });
    nav.addEventListener("pointerleave", function () { pill.style.opacity = "0"; });
  }
})();
})();
