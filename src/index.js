const PREPARING = {
  "crewmate.mct-official.com": "CREWMATE",
  "texroot.mct-official.com": "TEXROOT",
};

function preparationResponse(name) {
  const isCrewmate = name === "CREWMATE";
  const description = isCrewmate
    ? "CREWMATEはMCTのクリエイター向けコミュニティです。準備中で、公開日は決まっていません。"
    : "TEXROOTはPCや電化製品を扱うMCTのブランドです。準備中で、公開日は決まっていません。";
  const accent = isCrewmate ? "#03624c" : "#c25e00";
  const accentSoft = isCrewmate ? "#e4f4ee" : "#fdeee0";
  const lead = isCrewmate
    ? "MCTのクリエイター向けコミュニティです。"
    : "PCや電化製品を扱う、MCTのブランドです。";
  const copy = "準備中で、公開日は決まっていません。いま公開しているMCTの活動は、ゲームスタジオのMifronです。";
  // 公式Xアカウントは CREWMATE のみ。未開設のブランドはリンクを出さない。
  const xAccount = isCrewmate ? { url: "https://x.com/mct_crewmate", label: "@mct_crewmate" } : null;
  // CREWMATE のロゴ（ワードマーク）。このホストは全パスを準備中ページで返すため、
  // 画像は MCT 本体の assets から絶対URLで読む。
  const heading = isCrewmate
    ? `<img class="logo" src="https://mct-official.com/assets/crewmate-wordmark.png" alt="CREWMATE" width="1434" height="316">`
    : name;
  // Astra案: CREWMATE「つながる」/ TEXROOT「組み上がる」。図は装飾（aria-hidden）で、
  // 静止画としても完成形に見える。動きは初回のみ（合計800ms以内）で止まる。
  const ease = isCrewmate ? "cubic-bezier(.22,1,.36,1)" : "cubic-bezier(.4,0,.2,1)";
  const figure = isCrewmate
    ? `<div class="figure figure-crewmate" aria-hidden="true"><canvas class="fig3d" title="ドラッグで回転"></canvas><svg viewBox="0 0 320 196" focusable="false" role="presentation">
<path class="fig-link" pathLength="100" d="M58 54L128 40M128 40L205 58M205 58L262 46M58 54L88 128M128 40L168 118M205 58L168 118M205 58L239 133M88 128L168 118M168 118L239 133M239 133L292 112M262 46L292 112"/>
<g class="node"><g class="node-in" style="--dx:-30px;--dy:-18px;--d:0s"><circle class="shape" cx="58" cy="54" r="18"/></g></g>
<g class="node"><g class="node-in" style="--dx:-10px;--dy:-26px;--d:.04s"><rect class="shape shape-soft" x="112" y="24" width="32" height="32" rx="3"/></g></g>
<g class="node"><g class="node-in" style="--dx:14px;--dy:-24px;--d:.08s"><polygon class="shape" points="229,58 217,79 193,79 181,58 193,37 217,37"/></g></g>
<g class="node"><g class="node-in" style="--dx:30px;--dy:-18px;--d:.1s"><circle class="shape shape-solid" cx="262" cy="46" r="13"/></g></g>
<g class="node"><g class="node-in" style="--dx:-28px;--dy:22px;--d:.06s"><polygon class="shape shape-soft" points="88,106 110,128 88,150 66,128"/></g></g>
<g class="node"><g class="node-in" style="--dx:-6px;--dy:28px;--d:.1s"><polygon class="shape" points="168,96 189,111 181,136 155,136 147,111"/></g></g>
<g class="node"><g class="node-in" style="--dx:24px;--dy:22px;--d:.12s"><rect class="shape" x="222" y="116" width="34" height="34" rx="3"/></g></g>
<g class="node"><g class="node-in" style="--dx:34px;--dy:8px;--d:.12s"><circle class="shape shape-ink" cx="292" cy="112" r="8"/></g></g>
</svg></div>`
    : `<div class="figure figure-texroot" aria-hidden="true"><canvas class="fig3d" title="ドラッグで回転"></canvas><svg viewBox="0 0 320 196" focusable="false" role="presentation">
<g class="guides">
<path class="guide-line" d="M160 12V184M34 90H286"/>
<path class="dim-line" d="M92 24H228M92 18V30M228 18V30M40 46V154M34 46H46M34 154H46"/>
<path class="guide-line" d="M120 64V140M200 64V140M85 90H108M212 90H235"/>
</g>
<g class="part part-top"><g class="part-in" style="--dy:-20px;--d:0s"><rect class="part-shape part-soft" x="92" y="46" width="136" height="18"/><circle class="hole" cx="112" cy="55" r="4"/><circle class="hole" cx="208" cy="55" r="4"/></g></g>
<g class="part part-upper"><g class="part-in" style="--dy:-10px;--d:.05s"><rect class="part-shape" x="108" y="72" width="104" height="36"/><circle class="part-shape part-soft" cx="160" cy="90" r="13"/><path class="thin" d="M160 77V103M147 90H173M118 82H138M118 90H136M118 98H138M182 82H202M184 90H202M182 98H202"/></g></g>
<g class="part part-lower"><g class="part-in" style="--dy:10px;--d:.05s"><rect class="part-shape" x="100" y="116" width="120" height="16"/><path class="thin" d="M116 124H148M172 124H204"/></g></g>
<g class="part part-base"><g class="part-in" style="--dy:20px;--d:0s"><rect class="part-shape part-soft" x="84" y="140" width="152" height="14"/><circle class="hole" cx="98" cy="147" r="3.5"/><circle class="hole" cx="222" cy="147" r="3.5"/><path class="thin" d="M104 154V164M216 154V164"/></g></g>
<g class="part part-side"><g class="part-in" style="--dx:-16px;--d:.08s"><circle class="part-shape" cx="76" cy="90" r="9"/><path class="thin" d="M76 84V96M70 90H82"/></g></g>
<g class="part part-side"><g class="part-in" style="--dx:16px;--d:.08s"><circle class="part-shape" cx="244" cy="90" r="9"/><path class="thin" d="M244 84V96M238 90H250"/></g></g>
</svg></div>`;

  const html = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="https://mct-official.com/assets/mct-icon.png">
<meta name="description" content="${description}">
<title>${name} | MCT Official</title>
<style>
@font-face{font-family:"Chakra Petch";font-style:normal;font-weight:600;font-display:swap;src:url("https://mct-official.com/assets/fonts/chakra-petch-600.woff2") format("woff2")}
@font-face{font-family:"Chakra Petch";font-style:normal;font-weight:700;font-display:swap;src:url("https://mct-official.com/assets/fonts/chakra-petch-700.woff2") format("woff2")}
:root{--accent:${accent};--accent-soft:${accentSoft};--ease:${ease};--paper:#ffffff;--card:#fff;--ink:#16181d;--muted:#4b515b;--line:#e2e4e8;--line-strong:#c6c9d1;--mist:#f4f5f7}
*{box-sizing:border-box}
html{background:var(--paper)}
body{margin:0;min-height:100vh;color:var(--ink);background:var(--paper);font-family:"Chakra Petch","Helvetica Neue",Arial,"Hiragino Kaku Gothic ProN","Hiragino Sans","Noto Sans JP",Meiryo,system-ui,sans-serif;font-size:16px;line-height:1.8}
a{color:inherit}
:where(a):focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.page{min-height:100vh;display:flex;flex-direction:column}
.page::before{content:"";height:4px;background:var(--accent)}
.nav{width:min(1140px,calc(100% - 40px));margin:0 auto;padding:6px 0;min-height:56px;display:flex;justify-content:space-between;align-items:center;gap:16px;border-bottom:1px solid var(--line)}
.brand{display:flex;align-items:center;gap:10px;font-size:13px;font-weight:700}
.brand-logo{height:24px;width:auto;display:block}
.brand-name{font-size:16px;font-weight:700;letter-spacing:.06em}
.nav-link{text-decoration:none;color:var(--muted);font-size:13px;font-weight:600;min-height:44px;display:inline-flex;align-items:center}
.nav-link:hover{color:var(--ink);text-decoration:underline;text-underline-offset:4px}
main{width:min(1140px,calc(100% - 40px));margin:0 auto;flex:1;display:grid;align-items:start;padding:56px 0 64px}
.hero{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(280px,.7fr);gap:clamp(36px,7vw,88px);align-items:center}
h1{font-size:clamp(52px,9vw,100px);line-height:1.05;letter-spacing:.01em;margin:0 0 22px;font-weight:700}
h1 .logo{display:block;width:min(560px,100%);height:auto}
.lead{font-size:clamp(18px,2.2vw,24px);line-height:1.6;margin:0;font-weight:600}
.copy{color:var(--muted);line-height:1.8;max-width:620px;margin:16px 0 0;font-size:15px}
.panel{border:1px solid var(--line);background:var(--accent-soft);border-radius:12px;padding:24px}
.status{display:inline-flex;align-items:center;gap:10px;padding:6px 14px;border-radius:999px;background:var(--card);font-weight:700;font-size:13px}
.mark-sq{width:9px;height:9px;border-radius:50%;background:var(--accent);flex:none}
.meta{display:grid;gap:12px;padding-top:18px;margin-top:18px;border-top:1px solid var(--line)}
.meta-row{display:flex;justify-content:space-between;gap:20px;font-size:13px}
.meta-row span:first-child{color:var(--muted)}
.meta-row span:last-child{text-align:right;font-weight:600}
.actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:28px}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:0 20px;border-radius:10px;border:1.5px solid var(--ink);background:var(--card);color:var(--ink);text-decoration:none;font-size:14px;font-weight:700;transition:transform .18s cubic-bezier(.22,.61,.24,1),background .18s ease,color .18s ease,border-color .18s ease,box-shadow .18s ease}
.btn.primary{background:var(--ink);color:#fff}
.btn:hover{transform:translateY(-2px);border-color:var(--accent);color:var(--accent);box-shadow:0 12px 24px -14px rgba(22,24,29,.45)}
.btn.primary:hover{background:var(--accent);border-color:var(--accent);color:#fff}
.btn:active{transform:translateY(0) scale(.98);box-shadow:none}
footer{width:min(1140px,calc(100% - 40px));margin:0 auto;padding:20px 0 26px;color:var(--muted);font-size:12px;display:flex;justify-content:space-between;gap:20px;border-top:1px solid var(--line)}
footer a{text-decoration:none;min-height:44px;display:inline-flex;align-items:center}
footer a:hover{color:var(--ink);text-decoration:underline;text-underline-offset:4px}
.btn{min-height:48px;padding:0 20px;font-size:15px}
.nav-link{display:inline-flex;align-items:center;min-height:44px}
.lead{line-height:1.7}
.copy{font-size:15.5px}
:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
::selection{background:color-mix(in srgb,var(--accent) 18%,transparent)}
@media (prefers-reduced-motion:no-preference){
.hero>div,.panel{animation:rise .6s cubic-bezier(.22,.61,.24,1) both}
.panel{animation-delay:.14s}
@keyframes rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.btn{transition:transform .18s cubic-bezier(.22,.61,.24,1),background .18s ease,color .18s ease,border-color .18s ease}
.btn:hover{transform:translateY(-2px)}
.btn:active{transform:translateY(0) scale(.98)}
}
@media (prefers-reduced-motion:reduce){.hero>div,.panel{animation:none}.btn:hover,.btn:active{transform:none}}
@media(max-width:760px){
.nav{width:calc(100% - 40px);padding:6px 0}
main{width:calc(100% - 40px);padding:36px 0 48px}
.hero{grid-template-columns:1fr;gap:28px}
h1{font-size:clamp(38px,11vw,54px);margin-bottom:16px}
.lead{font-size:18px}
.actions{margin-top:22px}
.panel{padding:20px}
.actions .btn{flex:1 1 auto}
footer{width:calc(100% - 40px);flex-direction:column;gap:6px}
}
@media(prefers-reduced-motion:reduce){
.btn{transition:none}
.btn:hover,.btn:active{transform:none}
}

/* 生きて動くUI（2026-12-18）: Orbit装飾 / Breath / Wave / Magnetic */
.hero{position:relative}
@keyframes breath{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}
h1{animation:logo-in .55s cubic-bezier(.22,.61,.24,1) both}
@keyframes logo-in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none;filter:blur(0)}}
.lead{animation:logo-in .55s cubic-bezier(.22,.61,.24,1) .1s both}
.copy{animation:logo-in .55s cubic-bezier(.22,.61,.24,1) .18s both}
.actions{animation:logo-in .55s cubic-bezier(.22,.61,.24,1) .26s both}
.panel{animation:panel-in .55s cubic-bezier(.22,.61,.24,1) .2s both}
@keyframes panel-in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.mark-sq{position:relative;animation:breath 2.2s ease-in-out infinite}
.mark-sq::before,.mark-sq::after{content:"";position:absolute;inset:-5px;border-radius:50%;border:1.5px solid color-mix(in srgb,var(--accent) 55%,transparent);animation:ring-pulse 2.4s ease-out infinite}
.mark-sq::after{animation-delay:1.2s}
@keyframes ring-pulse{from{transform:scale(.45);opacity:1}to{transform:scale(1.6);opacity:0}}
.btn{transition:transform .45s cubic-bezier(.34,1.56,.64,1),background .2s ease,color .2s ease,border-color .2s ease,box-shadow .2s ease}
.btn:active{transform:scale(.93)}
@media(prefers-reduced-motion:reduce){
.btn{transition:none}
}

/* 目視確認の修正（2026-12-18）: 下半分の大きな白い空白で間延びして見えたため、
   コンテンツを縦中央に置き、淡色の枠でまとめる。入場は短く濃く。 */
main{align-items:center;padding:40px 0 48px}
.hero{background:var(--mist);border:1px solid var(--line);border-radius:20px;padding:clamp(28px,5vw,56px);width:100%}
.panel{background:var(--card)}
@media(max-width:760px){main{padding:24px 0 36px}.hero{padding:28px 22px;border-radius:16px}}
@media(prefers-reduced-motion:no-preference){
.hero>div,.panel,h1,.lead,.copy,.actions{animation:rise .38s cubic-bezier(.22,.61,.24,1) both}
.lead{animation-delay:.05s}.copy{animation-delay:.09s}.actions{animation-delay:.13s}.panel{animation-delay:.08s}
@keyframes rise{from{opacity:.3;transform:translateY(8px)}to{opacity:1;transform:none}}
}
/* 訪問者視点（2026-12-18）: 答えは「準備中・公開日未定・次に押すもの」。
   左に名前と説明、右に状態。動きは読む順の入場と触覚反応だけ。 */
body{background:radial-gradient(640px 420px at 85% -80px,color-mix(in srgb,var(--accent) 12%,transparent),transparent 65%),radial-gradient(rgba(22,24,29,.10) 1px,transparent 1.4px);background-size:auto,22px 22px}
.hero{background:#fff;border:1px solid var(--line);border-top:5px solid var(--accent);border-radius:22px;padding:clamp(32px,5vw,60px);box-shadow:0 34px 64px -38px rgba(22,24,29,.45)}
.panel{background:var(--accent-soft);border-radius:16px;box-shadow:0 20px 40px -30px rgba(22,24,29,.45)}
.btn.primary{background:var(--accent);border-color:var(--accent);box-shadow:0 14px 28px -14px color-mix(in srgb,var(--accent) 70%,transparent)}
.btn.primary:hover{background:var(--ink);border-color:var(--ink)}
.meta-row{padding:4px 0}
@media(prefers-reduced-motion:no-preference){
.hero{animation:rise .62s cubic-bezier(.22,.61,.24,1) both}
h1{animation-delay:.06s}.lead{animation-delay:.16s}.copy{animation-delay:.24s}.actions{animation-delay:.34s}.panel{animation-delay:.2s}
@keyframes rise{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
}

/* 実ブラウザ目視の修正（2026-12-18）: ロゴが切り取られて/見えなくなる瞬間をなくす */
@media(prefers-reduced-motion:no-preference){
.hero,h1,.lead,.copy,.actions,.panel{animation:rise .42s cubic-bezier(.22,.61,.24,1) both}
h1{animation-delay:.02s}.lead{animation-delay:.06s}.copy{animation-delay:.09s}.actions{animation-delay:.12s}.panel{animation-delay:.08s}
@keyframes rise{from{opacity:.55;transform:translateY(6px)}to{opacity:1;transform:none}}
}

/* 磨き上げ（2026-12-19）: 精錬＋インタラクティブ＋モーショングラフィックス。
   答えは「準備中・公開日未定・次に押すもの」。その順に視線が進む動きだけ。 */
.page::before{transform-origin:left;animation:accent-draw .7s cubic-bezier(.22,.61,.24,1) both}
@keyframes accent-draw{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.hero{position:relative;overflow:hidden}
.hero::after{content:"";position:absolute;inset:0;pointer-events:none;
  background:radial-gradient(420px circle at var(--mx,85%) var(--my,0%),
  color-mix(in srgb,var(--accent) 9%,transparent),transparent 65%);
  opacity:0;transition:opacity .35s ease}
.hero:hover::after{opacity:1}
.hero>*{position:relative;z-index:1}
.meta-row{animation:meta-in .45s cubic-bezier(.22,.61,.24,1) both}
.meta-row:nth-child(1){animation-delay:.3s}
.meta-row:nth-child(2){animation-delay:.4s}
.meta-row:nth-child(3){animation-delay:.5s}
@keyframes meta-in{from{opacity:0;transform:translateX(8px)}to{opacity:1;transform:none}}
.status{transition:transform .4s cubic-bezier(.34,1.4,.64,1),box-shadow .3s ease}
.panel:hover .status{transform:translateY(-2px);box-shadow:0 10px 22px -14px rgba(22,24,29,.5)}
.btn{position:relative;overflow:hidden}
.btn::after{content:"";position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(105deg,transparent 40%,rgba(255,255,255,.35) 50%,transparent 60%);
  transform:translateX(-120%);transition:transform .6s cubic-bezier(.22,.61,.24,1)}
.btn:hover::after{transform:translateX(120%)}
.nav-link,.brand{transition:transform .35s cubic-bezier(.34,1.4,.64,1)}
.brand:hover{transform:translateY(-1px)}
@media(prefers-reduced-motion:reduce){
.page::before,.meta-row{animation:none!important}
.hero::after,.btn::after{display:none}
.status,.btn,.nav-link,.brand{transition:none}
}

/* Astra案（2026-12-19）: CREWMATE「つながる」/ TEXROOT「組み上がる」。
   白85/文字10/ブランド5、角丸と影とグローは抑え、1px境界線と左端揃えで精錬する。
   図の動きは初回800msで静止し、常時動き続けない。 */
body{background:#fff}
.hero{border:1px solid var(--line);border-radius:8px;box-shadow:none}
.hero::after{display:none}
.panel{background:#fff;border:1px solid var(--line);border-radius:8px;box-shadow:none;text-align:left;padding:16px}
.btn{border-width:1px;border-radius:6px;box-shadow:none;transition:transform .3s var(--ease),background .2s ease,color .2s ease,border-color .2s ease}
.btn.primary{box-shadow:none}
.btn:hover{box-shadow:none}
.btn::after{display:none}
.figure{margin:0 0 14px;padding:4px;border:1px solid var(--line);border-radius:6px;background:#fff}
/* 3D図: canvasが描けるときだけSVGと差し替える（描けない環境ではSVGの完成形が残る）。
   描画物の広がりはほぼ正方形なので、canvasは320/300と縦に余裕を持たせる
   （320/232では回転・分解の途中で上下が切れた）。投影スケールとズームは
   分解量・傾きに応じて引くよう下のdrawCrew/drawTexで調整している。 */
.fig3d{display:none;width:100%;height:auto;aspect-ratio:320/300;cursor:grab;touch-action:none}
.fig3d:active{cursor:grabbing}
.figure.has-3d svg{display:none}
.figure.has-3d .fig3d{display:block}
.figure svg{display:block;width:100%;height:auto}
.status-line{display:flex;align-items:flex-start;gap:10px;margin:0;font-size:14px;font-weight:600;line-height:1.7}
.status-dot{flex:none;width:8px;height:8px;margin-top:9px;border-radius:50%;background:var(--accent)}
.panel-cta{width:100%;margin-top:18px}
/* CREWMATE: 主CTA（X）は左の主導線に置き、右パネルは図と状態だけにする。
   上下の余白も締めて、視線が左から主CTAへ一拍で届くようにする */
main:has(.hero-crew){padding:28px 0 36px}
.hero-crew{padding:clamp(28px,4vw,44px)}
.hero-crew .actions{margin-top:24px}
@media(max-width:760px){main:has(.hero-crew){padding:20px 0 28px}.hero-crew{padding:24px 20px}}
/* CREWMATE: 図形が集まり、接続線が引かれて止まる。外側.nodeはカーソル反応用。 */
.fig-link{fill:none;stroke:var(--accent);stroke-width:1.5;opacity:.45}
.shape{fill:#fff;stroke:var(--accent);stroke-width:2}
.shape-soft{fill:var(--accent-soft)}
.shape-solid{fill:var(--accent)}
.shape-ink{stroke:var(--ink)}
.node{transition:transform .3s cubic-bezier(.22,1,.36,1)}
/* TEXROOT: 設計図のパーツ。外側.partはhover分解用、内側.part-inは初回組立用。 */
.part-shape{fill:#fff;stroke:var(--accent);stroke-width:1.5}
.part-soft{fill:var(--accent-soft)}
.hole{fill:#fff;stroke:var(--accent);stroke-width:1.2}
.thin{fill:none;stroke:var(--accent);stroke-width:1;opacity:.65}
.guide-line{fill:none;stroke:#9aa0aa;stroke-width:1;stroke-dasharray:4 4}
.dim-line{fill:none;stroke:#9aa0aa;stroke-width:1}
.guides{opacity:.45;transition:opacity .45s var(--ease)}
.part{transition:transform .45s var(--ease)}
@media(prefers-reduced-motion:no-preference){
.node-in{animation:gather .68s var(--ease) both;animation-delay:var(--d,0s)}
@keyframes gather{from{opacity:0;transform:translate(var(--dx,0),var(--dy,0))}to{opacity:1;transform:none}}
.fig-link{stroke-dasharray:100;animation:draw .55s var(--ease) .2s both}
@keyframes draw{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
.part-in{animation:assemble .72s var(--ease) both;animation-delay:var(--d,0s)}
@keyframes assemble{from{opacity:.25;transform:translate(var(--dx,0),var(--dy,0))}to{opacity:1;transform:none}}
}
@media(hover:hover) and (prefers-reduced-motion:no-preference){
.panel:hover .part-top{transform:translateY(-10px)}
.panel:hover .part-upper{transform:translateY(-5px)}
.panel:hover .part-lower{transform:translateY(5px)}
.panel:hover .part-base{transform:translateY(10px)}
.panel:hover .guides{opacity:.9}
}
@media(prefers-reduced-motion:reduce){
*,*::before,*::after{animation:none!important;transition:none!important}
}
</style>
</head>
<body>
<div class="page">
<header class="nav">
  <div class="brand">${isCrewmate ? `<img class="brand-logo" src="https://mct-official.com/assets/crewmate-wordmark.png" alt="CREWMATE" width="1434" height="316">` : `<span class="brand-name">TEXROOT</span>`}</div>
  <a class="nav-link" href="https://mct-official.com/">MCT公式サイト</a>
</header>
<main>
<section class="hero${isCrewmate ? " hero-crew" : ""}">
  <div>
    <h1>${heading}</h1>
    <p class="lead">${lead}</p>
    <p class="copy">${copy}</p>
    <div class="actions">
      ${xAccount ? `<a class="btn primary" href="${xAccount.url}" target="_blank" rel="noopener noreferrer">X ${xAccount.label}</a><a class="btn" href="https://mifron.mct-official.com/">Mifronを見る</a><a class="btn" href="https://mct-official.com/">MCT公式サイト</a>` : `<a class="btn primary" href="https://mifron.mct-official.com/">Mifronを見る</a><a class="btn" href="https://mct-official.com/">MCT公式サイト</a>`}
    </div>
  </div>
  <aside class="panel">
    ${figure}
    <p class="status-line"><span class="status-dot" aria-hidden="true"></span>準備中で、公開日は決まっていません。</p>
  </aside>
</section>
</main>
<footer><span>© 2026 MCT. All rights reserved.</span><a href="https://mct-official.com/">mct-official.com</a></footer>
</div>
<script>

// 3D図（ライブラリなし自前投影）: CREWMATE=3D空間の接続ノード、
// TEXROOT=軸方向に分解する3Dパーツ。ドラッグで回転、省モーション時は静止。
(function(){
var fig=document.querySelector(".figure");
if(!fig)return;
var canvas=fig.querySelector(".fig3d");
if(!canvas||!canvas.getContext)return;
var ctx=canvas.getContext("2d");
if(!ctx)return;
var isCrew=fig.classList.contains("figure-crewmate");
var accent=getComputedStyle(document.documentElement).getPropertyValue("--accent").trim()||"#03624c";
var soft=getComputedStyle(document.documentElement).getPropertyValue("--accent-soft").trim()||"#e4f4ee";
var reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
var rotY=isCrew?0.5:0.65,rotX=isCrew?-0.40:0.52,targetY=rotY,targetX=rotX;
var dragging=false,lastX=0,lastY=0,zoom=1,explode=0.35,explodeTarget=0.35,raf=0,visible=true,lastT=0;
function resize(){var r=canvas.getBoundingClientRect();var dpr=Math.min(2,window.devicePixelRatio||1);
canvas.width=Math.max(2,Math.round(r.width*dpr));canvas.height=Math.max(2,Math.round(r.height*dpr));}
function project(p,w,h){var cy=Math.cos(rotY),sy=Math.sin(rotY),cx=Math.cos(rotX),sx=Math.sin(rotX);
var x=p[0]*cy+p[2]*sy;var z=-p[0]*sy+p[2]*cy;var y=p[1]*cx-z*sx;z=p[1]*sx+z*cx;
var s=Math.min(w*0.40,h*0.50)*(3.6/(3.6-z))*zoom;return[w/2+x*s,h/2+y*s,z,s];}
// CREWMATE: ノードと接続（3D座標）
var nodes=[[-0.88,-0.38,0.18],[-0.36,-0.66,-0.45],[0.26,-0.48,0.55],[0.82,-0.58,-0.2],
[-0.62,0.38,-0.55],[0,0.16,0.62],[0.56,0.42,-0.45],[0.96,0.1,0.35],[-0.1,0.68,-0.1],[0.36,-0.06,-0.85]];
var edges=[[0,1],[1,2],[2,3],[0,4],[1,5],[2,5],[2,6],[3,7],[4,5],[5,6],[6,7],[5,8],[6,8],[1,9],[5,9],[9,6]];
var shapes=[0,1,2,0,2,1,1,0,2,1]; // 0=円 1=四角 2=ひし形
function drawCrew(w,h){zoom=1-0.10*Math.min(1,Math.abs(rotX+0.40)/0.8);
var pts=nodes.map(function(p){return project(p,w,h);});
edges.forEach(function(e){var a=pts[e[0]],b=pts[e[1]];
var dn=Math.max(0,Math.min(1,((a[2]+b[2])/2+0.85)/1.7));
ctx.globalAlpha=0.14+dn*0.82;ctx.lineWidth=Math.max(0.8,w/420)*(0.6+dn*1.5);
ctx.strokeStyle=accent;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();});
ctx.globalAlpha=1;
pts.map(function(p,i){return[p,i];}).sort(function(a,b){return a[0][2]-b[0][2];}).forEach(function(pair){
var p=pair[0],i=pair[1];var dn=Math.max(0,Math.min(1,(p[2]+0.85)/1.7));
var r=p[3]*(0.055+dn*0.105);ctx.globalAlpha=0.42+dn*0.58;
ctx.beginPath();
if(shapes[i]===0){ctx.arc(p[0],p[1],r,0,Math.PI*2);}
else if(shapes[i]===1){ctx.rect(p[0]-r,p[1]-r,r*2,r*2);}
else{ctx.moveTo(p[0],p[1]-r*1.25);ctx.lineTo(p[0]+r*1.25,p[1]);ctx.lineTo(p[0],p[1]+r*1.25);ctx.lineTo(p[0]-r*1.25,p[1]);ctx.closePath();}
ctx.fillStyle=i%3===0?accent:(i%3===1?"#fff":soft);ctx.fill();
ctx.strokeStyle=accent;ctx.lineWidth=Math.max(1,w/300)*(0.7+dn*0.9);ctx.stroke();});
ctx.globalAlpha=1;
}
// TEXROOT: パーツ（中心Y, 幅, 高さ, 奥行き, 色種別）。explodeで軸方向に離れる
var parts=[[-0.74,1.34,0.22,0.92,1],[-0.24,1.02,0.46,0.74,0],[0.34,1.2,0.24,0.84,0],[0.78,1.5,0.2,0.98,1]];
function drawTex(w,h){zoom=(1/(0.98+explode*0.56))*(1-0.10*Math.min(1,Math.abs(rotX-0.52)/0.8));
var faces=[];
parts.forEach(function(part,pi){
var cy0=part[0]*(0.48+explode*1.15),hw=part[1]/2,hh=part[2]/2,hd=part[3]/2;
var c=[[-hw,-hh,-hd],[hw,-hh,-hd],[hw,-hh,hd],[-hw,-hh,hd],[-hw,hh,-hd],[hw,hh,-hd],[hw,hh,hd],[-hw,hh,hd]]
.map(function(p){return project([p[0],p[1]+cy0,p[2]],w,h);});
var quads=[[0,1,2,3,1],[4,7,6,5,0.55],[3,2,6,7,0.8],[1,0,4,5,0.62],[2,1,5,6,0.7],[0,3,7,4,0.5]];
quads.forEach(function(q){var pts=[c[q[0]],c[q[1]],c[q[2]],c[q[3]]];
faces.push({pts:pts,z:pts.reduce(function(s,p){return s+p[2];},0)/4,shade:q[4],soft:part[4]});});
});
faces.sort(function(a,b){return a.z-b.z;}).forEach(function(f){
ctx.beginPath();f.pts.forEach(function(p,i){i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]);});ctx.closePath();
ctx.globalAlpha=0.25+f.shade*0.75;ctx.fillStyle=f.soft?soft:"#fff";ctx.fill();
ctx.globalAlpha=1;ctx.strokeStyle=accent;ctx.lineWidth=Math.max(1.6,w/220);ctx.stroke();});
// 中心軸の補助線
var ax=0.82+explode*0.52;var a=project([0,-ax,0],w,h),b=project([0,ax,0],w,h);
ctx.globalAlpha=0.35;ctx.strokeStyle="#9aa0aa";ctx.setLineDash([4,4]);
ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;
}
function draw(){var w=canvas.width,h=canvas.height;if(!w||!h)return;
ctx.clearRect(0,0,w,h);if(isCrew)drawCrew(w,h);else drawTex(w,h);}
function tick(t){raf=0;if(!visible)return;var dt=Math.min(50,t-(lastT||t));lastT=t;
if(!dragging){if(!reduced)targetY+=dt*(isCrew?0.00026:0.00012);
rotY+=(targetY-rotY)*0.06;rotX+=(targetX-rotX)*0.06;
explode+=(explodeTarget-explode)*0.08;draw();raf=requestAnimationFrame(tick);}}
function kick(){if(!raf&&visible&&!reduced){lastT=0;raf=requestAnimationFrame(tick);}}
canvas.addEventListener("pointerdown",function(e){dragging=true;lastX=e.clientX;lastY=e.clientY;
canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener("pointermove",function(e){if(!dragging)return;
rotY+=(e.clientX-lastX)*0.014;targetY=rotY;
rotX=Math.max(-1.1,Math.min(1.1,rotX+(e.clientY-lastY)*0.01));targetX=rotX;
lastX=e.clientX;lastY=e.clientY;draw();});
function endDrag(){dragging=false;kick();}
canvas.addEventListener("pointerup",endDrag);
canvas.addEventListener("pointercancel",endDrag);
fig.addEventListener("pointerenter",function(){explodeTarget=1;if(reduced){explode=1;draw();}else kick();});
fig.addEventListener("pointerleave",function(){explodeTarget=0.35;if(reduced){explode=0.35;draw();}else kick();});
if("IntersectionObserver" in window){new IntersectionObserver(function(es){
visible=es[0].isIntersecting;if(visible){resize();draw();kick();}}).observe(canvas);}
window.addEventListener("resize",function(){resize();draw();});
fig.classList.add("has-3d");resize();draw();kick();
})();
(function(){if(matchMedia("(prefers-reduced-motion: reduce)").matches||!matchMedia("(hover: hover) and (pointer: fine)").matches)return;
document.querySelectorAll(".btn").forEach(function(b){
b.addEventListener("pointermove",function(e){var r=b.getBoundingClientRect();b.style.transform="translate("+((e.clientX-r.left-r.width/2)*.16).toFixed(1)+"px,"+((e.clientY-r.top-r.height/2)*.28).toFixed(1)+"px)";});
b.addEventListener("pointerleave",function(){b.style.transform="";});});
var hero=document.querySelector(".hero");
if(hero){hero.addEventListener("pointermove",function(e){var r=hero.getBoundingClientRect();hero.style.setProperty("--mx",((e.clientX-r.left)/r.width*100)+"%");hero.style.setProperty("--my",((e.clientY-r.top)/r.height*100)+"%");});}
var panel=document.querySelector(".panel");
if(panel){panel.addEventListener("pointermove",function(e){var r=panel.getBoundingClientRect();var x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;panel.style.transform="perspective(800px) rotateX("+(-y*6).toFixed(2)+"deg) rotateY("+(x*8).toFixed(2)+"deg)";});
panel.addEventListener("pointerleave",function(){panel.style.transform="";});}
// CREWMATE「つながる」: カーソル近くの図形だけ最大5px寄る（このIIFE自体が
// hover可能な精密ポインタかつreduced-motionでない場合のみ動く＝デスクトップのみ）。
var fig=document.querySelector(".figure-crewmate svg");
if(fig&&hero){var nodes=Array.prototype.slice.call(fig.querySelectorAll(".node"));
hero.addEventListener("pointermove",function(e){nodes.forEach(function(n){
var r=n.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),dist=Math.hypot(dx,dy);
if(dist>0&&dist<96){var pull=(1-dist/96)*5;n.style.transform="translate("+(dx/dist*pull).toFixed(1)+"px,"+(dy/dist*pull).toFixed(1)+"px)";}
else{n.style.transform="";}});});
hero.addEventListener("pointerleave",function(){nodes.forEach(function(n){n.style.transform="";});});}
})();
</script>
</body>
</html>`;
  return new Response(html, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=UTF-8",
      "cache-control": "no-store",
    },
  });
}

function assetUrl(pathname) {
  return new URL(`https://assets.local${pathname}`);
}

async function fetchAsset(env, pathname) {
  return env.ASSETS.fetch(assetUrl(pathname));
}

// Custom domains that serve a site directory: hostname -> directory in assets.
const SITE_ROOTS = {
  "mifron.mct-official.com": "/mifron",
};

// The URL parser collapses plain dot segments, but percent-encoded ones
// (%2e%2e) survive it. Reject those so a request cannot escape its site
// directory, and reject malformed encodings instead of passing them through.
function isUnsafePath(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return true;
  }
  if (decoded.includes("\0") || decoded.includes("\\")) return true;
  return decoded.split("/").some((segment) => segment === "..");
}

// Serves one site directory. Resolves "/", "/page.html", extension-less
// "/dir" to "/dir/index.html", and falls back to the site's own 404 page.
async function serveSite(env, siteRoot, pathname) {
  if (isUnsafePath(pathname)) {
    return new Response("Not Found", { status: 404 });
  }

  const publicPath = pathname === "/" ? "/index.html" : pathname;
  let response = await fetchAsset(env, `${siteRoot}${publicPath}`);

  if (
    response.status === 404 &&
    !publicPath.endsWith("/") &&
    !publicPath.includes(".")
  ) {
    response = await fetchAsset(env, `${siteRoot}${publicPath}/index.html`);
  }

  if (response.status !== 404) {
    return response;
  }

  const notFound = await fetchAsset(env, `${siteRoot}/404.html`);
  if (notFound.status === 404) {
    return new Response("Not Found", { status: 404 });
  }

  // The branded 404 body must still be sent with a 404 status, otherwise
  // search engines index every missing URL as a real page.
  return new Response(notFound.body, {
    status: 404,
    headers: {
      "content-type":
        notFound.headers.get("content-type") || "text/html; charset=UTF-8",
      "cache-control": "no-store",
    },
  });
}

const JSON_CONTENT_TYPE = "application/json; charset=UTF-8";
const API_CACHE_SECONDS = 300;
const INDEX_REFRESH_MS = 60 * 60 * 1000;
// Cloudflare Workers allows 1,000 KV operations per invocation. Keeping the
// legacy scan at 900 keys leaves room for the index get/put and avoids
// silently truncating records as the site grows.
const LEGACY_LIST_LIMIT = 900;
const QUEST_INDEX_KEY = "__index:quests";
const PROPOSAL_INDEX_KEY = "__index:proposals";
const QUEST_TALLY_KEY = "__tally:quests";
const PROPOSAL_TALLY_KEY = "__tally:proposals";
const VOTER_KEY_PREFIX = "__votes:";
const PROPOSAL_AUDIT_KEY = "__audit:proposals";
const PROPOSAL_AUDIT_LIMIT = 200;
const VOTER_COOKIE = "mf_voter";
const VOTER_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;
const PROPOSAL_DECISIONS = ["approve", "forceapprove", "reject", "reopen"];
const DEFAULT_APPROVE_MIN_UP = 5;
const DEFAULT_APPROVE_MIN_RATIO = 0.6;
const SITE_ORIGIN = "https://mct-official.com";

function jsonResponse(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": JSON_CONTENT_TYPE,
      "cache-control": "no-store",
      ...headers,
    },
  });
}

function hashString(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
}

function cachedJsonResponse(request, body, maxAge = API_CACHE_SECONDS) {
  const json = JSON.stringify(body);
  const etag = `"${hashString(json)}"`;
  const cacheControl = `public, max-age=60, s-maxage=${maxAge}`;
  if (request.headers.get("If-None-Match") === etag) {
    return new Response(null, {
      status: 304,
      headers: { etag, "cache-control": cacheControl },
    });
  }
  return new Response(json, {
    status: 200,
    headers: {
      "content-type": JSON_CONTENT_TYPE,
      "cache-control": cacheControl,
      etag,
    },
  });
}

// Serves public GET responses from the local Cloudflare cache. A cache hit
// never touches KV. The body is built lazily so a hit skips KV entirely.
async function cachedJson(request, ctx, build, maxAge = API_CACHE_SECONDS) {
  const cache = typeof caches === "undefined" ? null : caches.default;
  const cacheKey = cache ? new Request(request.url, { method: "GET" }) : null;
  if (cache) {
    try {
      const hit = await cache.match(cacheKey);
      if (hit) {
        const etag = hit.headers.get("etag");
        if (etag && request.headers.get("If-None-Match") === etag) {
          return new Response(null, {
            status: 304,
            headers: {
              etag,
              "cache-control":
                hit.headers.get("cache-control") || `public, max-age=${maxAge}`,
            },
          });
        }
        return hit;
      }
    } catch (error) {
      console.warn("Cache read failed:", error);
    }
  }

  const body = await build();
  if (body instanceof Response) return body;

  const response = cachedJsonResponse(request, body, maxAge);
  if (cache && ctx && typeof ctx.waitUntil === "function") {
    const cacheResponse = new Response(response.clone().body, {
      status: response.status,
      headers: response.headers,
    });
    cacheResponse.headers.set("cache-control", `public, max-age=${maxAge}`);
    ctx.waitUntil(cache.put(cacheKey, cacheResponse).catch(() => {}));
  }
  return response;
}

function purgeApiCache(ctx, request, paths) {
  const cache = typeof caches === "undefined" ? null : caches.default;
  if (!cache) return;
  const origin = new URL(request.url).origin;
  const work = Promise.all(
    paths.map((path) =>
      cache.delete(new Request(`${origin}${path}`, { method: "GET" })).catch(() => {})
    )
  );
  if (ctx && typeof ctx.waitUntil === "function") ctx.waitUntil(work);
}

function storageError(scope, error) {
  console.error(
    `KV ${scope} API failed:`,
    (error && (error.code || error.message)) || error
  );
  return jsonResponse({ error: "Storage temporarily unavailable" }, 503, {
    "retry-after": "60",
  });
}

function cleanText(value, maxLength) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

function cleanList(value, allowed, maxItems = 12) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item) => typeof item === "string" && allowed.includes(item))
    .slice(0, maxItems);
}

function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// Legacy namespaces store each record under its own key. This scan only runs
// when the index is missing or older than INDEX_REFRESH_MS.
async function readLegacyList(namespace, prefix, limit = LEGACY_LIST_LIMIT) {
  const list = await namespace.list({ prefix, limit });
  const records = await Promise.all(
    list.keys.map(async (key) => {
      const data = await namespace.get(key.name);
      if (!data) return null;
      try {
        return JSON.parse(data);
      } catch {
        return null;
      }
    })
  );
  return records.filter((record) => record !== null);
}

async function readJson(namespace, key, fallback) {
  const raw = await namespace.get(key);
  if (raw === null || raw === undefined) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed === null ? fallback : parsed;
  } catch {
    return fallback;
  }
}

// The index is a read model for list endpoints. It is refreshed from the
// per-record keys once per hour so manual KV edits and the operator's sync
// tools are picked up. If the refresh fails (for example, the daily list
// quota is exhausted), a stale index is still served instead of a 500.
async function readIndex(namespace, indexKey, prefix) {
  let staleRecords = null;
  const raw = await namespace.get(indexKey);
  if (raw !== null && raw !== undefined) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.records)) {
        staleRecords = parsed.records;
        if (Number(parsed.updatedAt) > Date.now() - INDEX_REFRESH_MS) {
          return staleRecords;
        }
      }
    } catch {
      // Fall through to the legacy scan.
    }
  }

  try {
    const records = await readLegacyList(namespace, prefix);
    await namespace.put(
      indexKey,
      JSON.stringify({ updatedAt: Date.now(), records })
    );
    return records;
  } catch (error) {
    if (staleRecords) {
      console.warn(
        `KV index refresh failed for ${indexKey}; serving stale index.`,
        error
      );
      return staleRecords;
    }
    throw error;
  }
}

async function appendToIndex(namespace, indexKey, prefix, record) {
  const records = await readIndex(namespace, indexKey, prefix);
  const existing = records.findIndex((item) => item && item.id === record.id);
  if (existing >= 0) records[existing] = record;
  else records.push(record);
  await namespace.put(
    indexKey,
    JSON.stringify({ updatedAt: Date.now(), records })
  );
}

const RATE_LIMIT_WINDOW_SECONDS = 600;
const RATE_LIMIT_MAX_REQUESTS = 5;

// KVベースのレート制限は投稿系のみに使う。投票は1票あたりのKV操作を
// 抑えるため、ここではカウントしない（乱用対策はWAF/Turnstileへ移す）。

async function enforceRateLimit(
  request,
  namespace,
  bucket,
  maxRequests = RATE_LIMIT_MAX_REQUESTS
) {
  if (!namespace) return false;
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const window = Math.floor(Date.now() / (RATE_LIMIT_WINDOW_SECONDS * 1000));
  const key = `__rl:${bucket}:${window}:${ip.slice(0, 100)}`;
  const current = Number.parseInt((await namespace.get(key)) || "0", 10);
  if (current >= maxRequests) return true;
  await namespace.put(key, String(current + 1), {
    expirationTtl: RATE_LIMIT_WINDOW_SECONDS + 60,
  });
  return false;
}

/* ---------- 評価（高評価 / 低評価） ----------
   1人1票。集計は __tally:* に、投票者ごとの選択は __votes:<section>:<voter> に
   保持する。以前は list + 全件get で集計していたが、票数に比例してKV読み取りが
   増えるため、O(1)で読める集計キー方式に変更した。
   KVには原子的な更新がないため、同時投票では稀に集計がずれる可能性がある。
   厳密な整合性が必要になったらD1へ移行する。 */

function cleanIdentifier(value, maxLength = 80) {
  if (typeof value !== "string") return "";
  return value.replace(/[^A-Za-z0-9_.:-]/g, "").slice(0, maxLength);
}

function cleanVoter(value) {
  if (typeof value !== "string") return "";
  return value.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64);
}

function adjustTally(tally, id, previous, next) {
  const current = isPlainObject(tally[id]) ? tally[id] : { up: 0, down: 0 };
  const count = {
    up: Math.max(0, Number(current.up) || 0),
    down: Math.max(0, Number(current.down) || 0),
  };
  if (previous === "up") count.up = Math.max(0, count.up - 1);
  if (previous === "down") count.down = Math.max(0, count.down - 1);
  if (next === "up") count.up += 1;
  if (next === "down") count.down += 1;
  if (count.up === 0 && count.down === 0) delete tally[id];
  else tally[id] = count;
  return count;
}

async function readVoteState(namespace, tallyKey, voterSection, voter = "") {
  const voterKey = voter ? `${VOTER_KEY_PREFIX}${voterSection}:${voter}` : "";
  const [tallyRaw, voterRaw] = await Promise.all([
    readJson(namespace, tallyKey, {}),
    voterKey ? readJson(namespace, voterKey, {}) : Promise.resolve({}),
  ]);
  return {
    counts: isPlainObject(tallyRaw) ? tallyRaw : {},
    mine: voterKey && isPlainObject(voterRaw) ? voterRaw : {},
  };
}

async function applyVote(namespace, tallyKey, voterSection, voter, id, vote) {
  const next = vote === "none" ? null : vote;
  const voterKey = `${VOTER_KEY_PREFIX}${voterSection}:${voter}`;
  const [tallyRaw, voterRaw] = await Promise.all([
    readJson(namespace, tallyKey, {}),
    readJson(namespace, voterKey, {}),
  ]);
  const tally = isPlainObject(tallyRaw) ? tallyRaw : {};
  const sectionVotes = isPlainObject(voterRaw) ? { ...voterRaw } : {};
  const previous = sectionVotes[id] || null;

  if (previous === next) {
    return {
      count: isPlainObject(tally[id]) ? tally[id] : { up: 0, down: 0 },
      myVote: previous,
    };
  }

  const count = adjustTally(tally, id, previous, next);
  if (next === null) delete sectionVotes[id];
  else sectionVotes[id] = next;

  await Promise.all([
    namespace.put(tallyKey, JSON.stringify(tally)),
    namespace.put(voterKey, JSON.stringify(sectionVotes)),
  ]);

  return { count, myVote: next };
}

function timingSafeEqual(a, b) {
  const encoder = new TextEncoder();
  const left = encoder.encode(String(a));
  const right = encoder.encode(String(b));
  let diff = left.length ^ right.length;
  const length = Math.max(left.length, right.length);
  for (let index = 0; index < length; index += 1) {
    diff |= (left[index] || 0) ^ (right[index] || 0);
  }
  return diff === 0;
}

function randomVoterId() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function parseCookies(request) {
  const header = request.headers.get("Cookie") || "";
  const cookies = {};
  for (const part of header.split(";")) {
    const separator = part.indexOf("=");
    if (separator <= 0) continue;
    const name = part.slice(0, separator).trim();
    if (!name) continue;
    cookies[name] = decodeURIComponent(part.slice(separator + 1).trim());
  }
  return cookies;
}

function voterCookieHeader(voter) {
  return `${VOTER_COOKIE}=${voter}; Path=/; Max-Age=${VOTER_COOKIE_MAX_AGE}; HttpOnly; Secure; SameSite=Lax`;
}

/* 投票者IDはサーバーが発行する Cookie を正とする。ゲームサーバーからの代理投票だけは
   X-Mifron-Key が一致したときに限り、クライアント指定のIDを受理する。 */
function resolveVoter(request, env, requested) {
  const gameKey = env.INGAME_KEY || "";
  const provided = request.headers.get("X-Mifron-Key") || "";
  if (gameKey && provided && timingSafeEqual(gameKey, provided)) {
    const claimed = cleanVoter(requested);
    if (claimed) return { voter: claimed, issue: false };
  }
  const existing = cleanVoter(parseCookies(request)[VOTER_COOKIE] || "");
  if (existing) return { voter: existing, issue: false };
  return { voter: randomVoterId(), issue: true };
}

function requireAdmin(request, env) {
  const token = env.ADMIN_TOKEN || "";
  if (!token) return jsonResponse({ error: "admin disabled" }, 503);
  const header = request.headers.get("Authorization") || "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match || !timingSafeEqual(token, match[1].trim())) {
    return jsonResponse({ error: "unauthorized" }, 401);
  }
  return null;
}

function proposalPublicUrl(id) {
  return `${SITE_ORIGIN}/mifron/proposals/detail.html?id=${encodeURIComponent(id)}`;
}

/* 提案者ごとの票（__votes:proposals:<voter>）を走査して集計を引き直す。
   投票時は集計キーを差分更新しているため、管理判断の前にはこの再集計を通す。 */
async function recountProposalVotes(namespace) {
  const counts = {};
  let cursor;
  let scanned = 0;
  do {
    const page = await namespace.list({
      prefix: `${VOTER_KEY_PREFIX}proposals:`,
      cursor,
      limit: 1000,
    });
    for (const key of page.keys) {
      if (scanned >= LEGACY_LIST_LIMIT) break;
      scanned += 1;
      const record = await readJson(namespace, key.name, null);
      if (!isPlainObject(record)) continue;
      for (const [id, vote] of Object.entries(record)) {
        if (vote !== "up" && vote !== "down") continue;
        const entry = counts[id] || { up: 0, down: 0 };
        entry[vote] += 1;
        counts[id] = entry;
      }
    }
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor && scanned < LEGACY_LIST_LIMIT);
  await namespace.put(PROPOSAL_TALLY_KEY, JSON.stringify(counts));
  return counts;
}

async function appendProposalAudit(namespace, entry) {
  const raw = await readJson(namespace, PROPOSAL_AUDIT_KEY, []);
  const list = Array.isArray(raw) ? raw : [];
  list.unshift(entry);
  await namespace.put(
    PROPOSAL_AUDIT_KEY,
    JSON.stringify(list.slice(0, PROPOSAL_AUDIT_LIMIT))
  );
  return list.slice(0, PROPOSAL_AUDIT_LIMIT);
}

async function notifyDiscord(env, payload) {
  const url = env.DISCORD_WEBHOOK_URL || "";
  if (!url) return false;
  // リンクボタン（components）を添付するには with_components が必要。
  const endpoint = url.includes("?")
    ? `${url}&with_components=true`
    : `${url}?with_components=true`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!response.ok) {
      console.warn("discord webhook responded", response.status);
      return false;
    }
    return true;
  } catch (error) {
    console.warn("discord webhook failed", error && error.message);
    return false;
  } finally {
    clearTimeout(timer);
  }
}

const PROPOSAL_TYPE_LABELS = {
  feature: "機能提案",
  bug: "バグ報告",
  quest: "クエスト提案",
  deletion: "削除提案",
  other: "その他",
};

function proposalDiscordCard(proposal) {
  const url = proposalPublicUrl(proposal.id);
  return {
    username: "Mifron 提案",
    embeds: [
      {
        title: `📝 ${proposal.title}`,
        description: (proposal.description || "").slice(0, 200),
        url,
        color: 0x5865f2,
        fields: [
          { name: "種別", value: PROPOSAL_TYPE_LABELS[proposal.type] || proposal.type, inline: true },
          { name: "優先度", value: proposal.priority || "medium", inline: true },
          { name: "提案者", value: proposal.author || "匿名", inline: true },
        ],
        footer: { text: "正式な票はサイトで1人1票。Discord は議論の場です。" },
        timestamp: proposal.createdAt,
      },
    ],
    components: [
      {
        type: 1,
        components: [
          { type: 2, style: 5, label: "サイトで投票する", url },
        ],
      },
    ],
  };
}

const DECISION_STYLES = {
  approve: { label: "承認", color: 0x2ecc71 },
  forceapprove: { label: "管理者による強制承認", color: 0xe67e22 },
  reject: { label: "却下", color: 0xe74c3c },
  reopen: { label: "審査に戻す", color: 0x95a5a6 },
};

function decisionDiscordCard(proposal, decision) {
  const style = DECISION_STYLES[decision.action] || DECISION_STYLES.reopen;
  const total = decision.up + decision.down;
  const ratio = total ? Math.round((decision.up / total) * 100) : 0;
  const url = proposalPublicUrl(proposal.id);
  return {
    username: "Mifron 提案",
    embeds: [
      {
        title: `【${style.label}】${proposal.title}`,
        url,
        color: style.color,
        fields: [
          { name: "賛成 / 反対", value: `${decision.up} / ${decision.down}（賛成率 ${ratio}%）`, inline: true },
          { name: "判断", value: decision.actor || "管理者", inline: true },
          { name: "理由", value: (decision.note || "（記載なし）").slice(0, 500) },
        ],
        footer: { text: "サイトの提案ページから詳細を確認できます。" },
        timestamp: decision.decidedAt,
      },
    ],
    components: [
      {
        type: 1,
        components: [{ type: 2, style: 5, label: "提案を見る", url }],
      },
    ],
  };
}

async function handleVoteApi(request, env, ctx, options) {
  const { namespace, tallyKey, voterSection, idField } = options;
  const url = new URL(request.url);
  const requestedVoter = cleanVoter(url.searchParams.get("voter"));
  const cookieVoter = cleanVoter(parseCookies(request)[VOTER_COOKIE] || "");

  if (request.method === "GET") {
    const keyed = Boolean(env.INGAME_KEY) &&
      timingSafeEqual(env.INGAME_KEY, request.headers.get("X-Mifron-Key") || "");
    const who = keyed ? requestedVoter : cookieVoter;
    if (who) {
      return jsonResponse(
        await readVoteState(namespace, tallyKey, voterSection, who)
      );
    }
    if (requestedVoter) {
      // 旧クライアント（?voter=）には集計だけを返す。以後の票はサーバー発行IDで扱う。
      return jsonResponse(
        await readVoteState(namespace, tallyKey, voterSection)
      );
    }
    return cachedJson(request, ctx, () =>
      readVoteState(namespace, tallyKey, voterSection)
    );
  }

  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON body" }, 400);
  }
  if (!isPlainObject(body)) return jsonResponse({ error: "Invalid body" }, 400);

  const id = cleanIdentifier(body[idField]);
  if (!id) return jsonResponse({ error: `Missing required field: ${idField}` }, 400);

  const vote = ["up", "down", "none"].includes(body.vote) ? body.vote : "";
  if (!vote) return jsonResponse({ error: "Invalid vote" }, 400);

  // 1人1票を担保するため、投票者IDはサーバー発行の Cookie を正とする。
  // ゲームサーバーが代理投票する場合だけ X-Mifron-Key で上書きを許可する。
  const resolved = resolveVoter(request, env, body.voter || requestedVoter);

  if (await enforceRateLimit(request, namespace, `${voterSection}-votes`, 60)) {
    return jsonResponse({ error: "Too many requests. Try again later." }, 429);
  }

  const result = await applyVote(
    namespace,
    tallyKey,
    voterSection,
    resolved.voter,
    id,
    vote
  );

  purgeApiCache(
    ctx,
    request,
    voterSection === "quests"
      ? ["/api/quests/votes"]
      : ["/api/proposals", "/api/proposals/votes"]
  );

  const headers = resolved.issue
    ? { "set-cookie": voterCookieHeader(resolved.voter) }
    : {};
  return jsonResponse(
    {
      success: true,
      id,
      count: result.count,
      myVote: result.myVote,
      score: Math.max(0, Number(result.count.up) || 0) - Math.max(0, Number(result.count.down) || 0),
    },
    200,
    headers
  );
}

// Proposal notifications are emailed to the Mifron operations inbox.
// Override with the PROPOSAL_NOTIFY_TO / PROPOSAL_NOTIFY_FROM environment
// variables if the receiving or sending address changes.
const NOTIFY_TO = "mifron@mct-official.com";
const NOTIFY_FROM_EMAIL = "noreply@mct-official.com";
const NOTIFY_FROM_NAME = "Mifron 提案通知";

function escapeHtml(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, (character) => {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[character];
  });
}

function buildNotificationBody(rows) {
  const text = rows.map(([label, value]) => `${label}: ${value || "-"}`).join("\n");
  const html = rows
    .map(
      ([label, value]) =>
        `<tr><th align="left" style="padding:4px 12px 4px 0;vertical-align:top">${escapeHtml(
          label
        )}</th><td style="padding:4px 0">${escapeHtml(value || "-").replace(
          /\n/g,
          "<br>"
        )}</td></tr>`
    )
    .join("");
  return { text, html: `<table>${html}</table>` };
}

// Sends the notification and never throws: a saved proposal must still be
// reported as successful even if the email service is unavailable.
async function sendProposalNotification(env, subject, rows) {
  if (!env.EMAIL || typeof env.EMAIL.send !== "function") {
    console.warn("EMAIL binding is not configured; skipping proposal notification.");
    return false;
  }

  const { text, html } = buildNotificationBody(rows);
  try {
    await env.EMAIL.send({
      to: env.PROPOSAL_NOTIFY_TO || NOTIFY_TO,
      from: {
        email: env.PROPOSAL_NOTIFY_FROM || NOTIFY_FROM_EMAIL,
        name: NOTIFY_FROM_NAME,
      },
      subject,
      text,
      html: `<h2>${escapeHtml(subject)}</h2>${html}`,
    });
    return true;
  } catch (error) {
    console.error(
      "Proposal notification email failed:",
      (error && (error.code || error.message)) || error
    );
    return false;
  }
}

async function handleQuestsApi(request, env, ctx) {
  if (!env.QUESTS) return jsonResponse({ error: "Storage unavailable" }, 503);
  const pathname = new URL(request.url).pathname;

  if (pathname === "/api/quests/votes" || pathname === "/api/quests/vote") {
    return handleVoteApi(request, env, ctx, {
      namespace: env.QUESTS,
      tallyKey: QUEST_TALLY_KEY,
      voterSection: "quests",
      idField: "questId",
    });
  }

  if (request.method === "GET") {
    return cachedJson(request, ctx, () =>
      readIndex(env.QUESTS, QUEST_INDEX_KEY, "quest_")
    );
  }

  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  if (await enforceRateLimit(request, env.QUESTS, "quests")) {
    return jsonResponse({ error: "Too many requests. Try again later." }, 429);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON body" }, 400);
  }
  if (!isPlainObject(body)) return jsonResponse({ error: "Invalid body" }, 400);

  const quest = {
    id: `quest_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`,
    name: cleanText(body.name, 120),
    description: cleanText(body.description, 2000),
    condition: cleanText(body.condition, 500),
    reward: cleanText(body.reward, 300),
    type: ["daily", "weekly", "single", "hidden"].includes(body.type) ? body.type : "single",
    difficulty: ["easy", "normal", "hard", "very_hard", "extreme"].includes(body.difficulty)
      ? body.difficulty
      : "normal",
    conditionTypes: cleanList(body.conditionTypes, [
      "item_obtain",
      "mob_kill",
      "block_break",
      "move",
      "mp_gain",
      "advancement",
      "login",
    ]),
    rewardTypes: cleanList(body.rewardTypes, ["mp", "item", "title", "exp"]),
    dependencies: Array.isArray(body.dependencies)
      ? body.dependencies
          .filter((dep) => typeof dep === "string")
          .map((dep) => dep.trim().slice(0, 80))
          .filter(Boolean)
          .slice(0, 12)
      : [],
    unlockCondition: cleanText(body.unlockCondition, 500),
    proposedTitle: cleanText(body.proposedTitle, 120),
    author: cleanText(body.author, 60) || "匿名",
    notes: cleanText(body.notes, 1000),
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  if (!quest.name || !quest.condition || !quest.reward) {
    return jsonResponse(
      { error: "Missing required fields: name, condition, reward" },
      400
    );
  }

  await env.QUESTS.put(quest.id, JSON.stringify(quest));
  await appendToIndex(env.QUESTS, QUEST_INDEX_KEY, "quest_", quest);
  purgeApiCache(ctx, request, ["/api/quests"]);

  const notified = await sendProposalNotification(
    env,
    `[Mifron クエスト提案] ${quest.name}`,
    [
      ["種別", "クエスト提案"],
      ["クエスト名", quest.name],
      ["種類", quest.type],
      ["難易度", quest.difficulty],
      ["成功条件", quest.condition],
      ["報酬", quest.reward],
      ["提案者", quest.author],
      ["説明", quest.description],
      ["前提クエスト", quest.dependencies.join(", ")],
      ["解放条件", quest.unlockCondition],
      ["提案称号", quest.proposedTitle],
      ["備考", quest.notes],
      ["ID", quest.id],
      ["受信日時", quest.createdAt],
      ["詳細", `https://mifron.mct-official.com/quests/detail.html?id=${quest.id}`],
    ]
  );

  return jsonResponse({ success: true, id: quest.id, notified }, 201);
}

async function readProposals(namespace) {
  const [records, tallyRaw] = await Promise.all([
    readIndex(namespace, PROPOSAL_INDEX_KEY, "prop_"),
    readJson(namespace, PROPOSAL_TALLY_KEY, {}),
  ]);
  const tally = isPlainObject(tallyRaw) ? tallyRaw : {};
  return records.map((record) => {
    if (!isPlainObject(record)) return record;
    const counts = isPlainObject(tally[record.id]) ? tally[record.id] : null;
    // 集計キーに載っていない提案は、レコード側の値（旧データ）をそのまま使う。
    const up = counts
      ? Math.max(0, Number(counts.up) || 0)
      : Math.max(0, Number(record.upvotes) || 0);
    const down = counts
      ? Math.max(0, Number(counts.down) || 0)
      : Math.max(0, Number(record.downvotes) || 0);
    return { ...record, upvotes: up, downvotes: down, score: up - down };
  });
}

async function handleAdminProposalsApi(request, env, ctx) {
  if (!env.PROPOSALS) return jsonResponse({ error: "Storage unavailable" }, 503);
  const denied = requireAdmin(request, env);
  if (denied) return denied;

  const pathname = new URL(request.url).pathname;
  const decisionMatch = pathname.match(
    /^\/api\/admin\/proposals\/([A-Za-z0-9_.:-]{1,80})\/decision$/
  );

  if (request.method === "GET" && pathname === "/api/admin/proposals") {
    const [proposals, auditRaw] = await Promise.all([
      readProposals(env.PROPOSALS),
      readJson(env.PROPOSALS, PROPOSAL_AUDIT_KEY, []),
    ]);
    return jsonResponse({
      proposals,
      audit: Array.isArray(auditRaw) ? auditRaw : [],
      thresholds: {
        minUp: Number(env.APPROVE_MIN_UP || DEFAULT_APPROVE_MIN_UP),
        minRatio: Number(env.APPROVE_MIN_RATIO || DEFAULT_APPROVE_MIN_RATIO),
      },
    });
  }

  if (request.method === "POST" && decisionMatch) {
    const id = decisionMatch[1];
    let body;
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ error: "Invalid JSON body" }, 400);
    }
    if (!isPlainObject(body)) return jsonResponse({ error: "Invalid body" }, 400);

    const action = typeof body.action === "string" ? body.action.trim().toLowerCase() : "";
    if (!PROPOSAL_DECISIONS.includes(action)) {
      return jsonResponse({ error: "Invalid action" }, 400);
    }
    const actor = cleanText(body.actor, 64) || "管理者";
    const note = cleanText(body.note, 500);

    const record = await readJson(env.PROPOSALS, id, null);
    if (!isPlainObject(record)) return jsonResponse({ error: "Not found" }, 404);

    // 判断の前に票を引き直し、差分更新のずれを持ち込まない。
    const tally = await recountProposalVotes(env.PROPOSALS);
    const counts = isPlainObject(tally[id]) ? tally[id] : { up: 0, down: 0 };
    const up = Math.max(0, Number(counts.up) || 0);
    const down = Math.max(0, Number(counts.down) || 0);
    const total = up + down;
    const ratio = total ? up / total : 0;
    const minUp = Number(env.APPROVE_MIN_UP || DEFAULT_APPROVE_MIN_UP);
    const minRatio = Number(env.APPROVE_MIN_RATIO || DEFAULT_APPROVE_MIN_RATIO);

    if (action === "approve" && (up < minUp || ratio < minRatio)) {
      return jsonResponse(
        {
          error: "approval threshold not met",
          up,
          down,
          ratio,
          required: { minUp, minRatio },
        },
        409
      );
    }

    const status =
      action === "reject" ? "rejected" : action === "reopen" ? "open" : "approved";
    const decidedAt = new Date().toISOString();
    const decision = {
      status,
      action,
      actor,
      note,
      forced: action === "forceapprove",
      up,
      down,
      ratio,
      decidedAt,
    };
    const updated = {
      ...record,
      status,
      upvotes: up,
      downvotes: down,
      score: up - down,
      decision,
    };

    await env.PROPOSALS.put(id, JSON.stringify(updated));
    const audit = await appendProposalAudit(env.PROPOSALS, {
      id,
      title: record.title,
      action,
      actor,
      note,
      up,
      down,
      forced: decision.forced,
      at: decidedAt,
    });
    purgeApiCache(ctx, request, ["/api/proposals", "/api/proposals/votes"]);
    await notifyDiscord(env, decisionDiscordCard(record, decision));

    return jsonResponse({ success: true, proposal: updated, audit });
  }

  return jsonResponse({ error: "Method not allowed" }, 405);
}

async function handleProposalsApi(request, env, ctx) {
  if (!env.PROPOSALS) return jsonResponse({ error: "Storage unavailable" }, 503);
  const pathname = new URL(request.url).pathname;

  if (pathname === "/api/proposals/votes" || pathname === "/api/proposals/vote") {
    return handleVoteApi(request, env, ctx, {
      namespace: env.PROPOSALS,
      tallyKey: PROPOSAL_TALLY_KEY,
      voterSection: "proposals",
      idField: "proposalId",
    });
  }

  const detailMatch = pathname.match(/^\/api\/proposals\/([A-Za-z0-9_.:-]{1,80})$/);
  if (detailMatch && request.method === "GET") {
    const record = await readJson(env.PROPOSALS, detailMatch[1], null);
    if (!isPlainObject(record)) {
      return jsonResponse({ error: "Not found" }, 404);
    }
    const voter = cleanVoter(parseCookies(request)[VOTER_COOKIE] || "");
    const state = await readVoteState(
      env.PROPOSALS,
      PROPOSAL_TALLY_KEY,
      "proposals",
      voter
    );
    const counts = isPlainObject(state.counts[record.id]) ? state.counts[record.id] : null;
    const up = Math.max(0, Number(counts && counts.up) || 0);
    const down = Math.max(0, Number(counts && counts.down) || 0);
    return jsonResponse({
      ...record,
      upvotes: up,
      downvotes: down,
      score: up - down,
      myVote: state.mine[record.id] || null,
    });
  }

  if (request.method === "GET") {
    return cachedJson(request, ctx, () => readProposals(env.PROPOSALS));
  }

  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  if (await enforceRateLimit(request, env.PROPOSALS, "proposals")) {
    return jsonResponse({ error: "Too many requests. Try again later." }, 429);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON body" }, 400);
  }
  if (!isPlainObject(body)) return jsonResponse({ error: "Invalid body" }, 400);

  const proposal = {
    id: `prop_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`,
    title: cleanText(body.title, 160),
    description: cleanText(body.description, 3000),
    type: ["feature", "bug", "quest", "deletion", "other"].includes(body.type)
      ? body.type
      : "feature",
    priority: ["low", "medium", "high", "critical"].includes(body.priority)
      ? body.priority
      : "medium",
    tags: Array.isArray(body.tags)
      ? body.tags
          .filter((tag) => typeof tag === "string")
          .map((tag) => tag.trim().slice(0, 30))
          .filter(Boolean)
          .slice(0, 8)
      : [],
    author: cleanText(body.author, 60) || "匿名",
    notes: cleanText(body.notes, 1000),
    // 削除提案は対象クエストを参照する。
    targetId: cleanIdentifier(body.targetId),
    targetName: cleanText(body.targetName, 120),
    status: "open",
    upvotes: 0,
    createdAt: new Date().toISOString(),
  };

  if (!proposal.title || !proposal.description) {
    return jsonResponse(
      { error: "Missing required fields: title, description" },
      400
    );
  }

  if (proposal.type === "deletion" && (!proposal.targetId || !proposal.targetName)) {
    return jsonResponse(
      { error: "Missing required fields: targetId, targetName" },
      400
    );
  }

  await env.PROPOSALS.put(proposal.id, JSON.stringify(proposal));
  await appendToIndex(env.PROPOSALS, PROPOSAL_INDEX_KEY, "prop_", proposal);
  purgeApiCache(ctx, request, ["/api/proposals", "/api/proposals/votes"]);

  const notified = await sendProposalNotification(
    env,
    `[Mifron 提案] ${proposal.title}`,
    [
      ["種別", "提案"],
      ["タイトル", proposal.title],
      ["種類", proposal.type],
      ["対象クエスト", proposal.targetName ? `${proposal.targetName} (${proposal.targetId})` : ""],
      ["優先度", proposal.priority],
      ["提案者", proposal.author],
      ["タグ", proposal.tags.join(", ")],
      ["説明", proposal.description],
      ["備考", proposal.notes],
      ["ID", proposal.id],
      ["受信日時", proposal.createdAt],
      ["詳細", proposalPublicUrl(proposal.id)],
    ]
  );

  const discordPosted = await notifyDiscord(env, proposalDiscordCard(proposal));
  if (discordPosted) {
    proposal.discordPostedAt = new Date().toISOString();
    await env.PROPOSALS.put(proposal.id, JSON.stringify(proposal));
  }

  return jsonResponse(
    { success: true, id: proposal.id, notified, discord: discordPosted },
    201
  );
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const host = url.hostname.toLowerCase();

    if (url.pathname === "/api/quests" || url.pathname.startsWith("/api/quests/")) {
      try {
        return await handleQuestsApi(request, env, ctx);
      } catch (error) {
        return storageError("quests", error);
      }
    }

    if (
      url.pathname === "/api/admin/proposals" ||
      url.pathname.startsWith("/api/admin/proposals/")
    ) {
      try {
        return await handleAdminProposalsApi(request, env, ctx);
      } catch (error) {
        return storageError("admin-proposals", error);
      }
    }

    if (
      url.pathname === "/api/proposals" ||
      url.pathname.startsWith("/api/proposals/")
    ) {
      try {
        return await handleProposalsApi(request, env, ctx);
      } catch (error) {
        return storageError("proposals", error);
      }
    }

    if (PREPARING[host]) {
      return preparationResponse(PREPARING[host]);
    }

    if (host === "mct-official.com" || host === "www.mct-official.com") {
      const pathname = url.pathname === "/" ? "/index.html" : url.pathname;
      return fetchAsset(env, pathname);
    }

    const siteRoot = SITE_ROOTS[host];
    if (siteRoot) {
      return serveSite(env, siteRoot, url.pathname);
    }

    return new Response("Not Found", { status: 404 });
  },
};
