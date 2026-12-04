/* FUK COFFEE — 共通スクリプト（ヘッダー・フッター・トップページの描画） */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const yen = n => '¥' + Math.round(n).toLocaleString('ja-JP');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const page = document.body.dataset.page;

/* ---------- 保存（ブラウザ内） ---------- */
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};

/* ---------- 見た目の部品 ---------- */
function bagHTML({ tone = 'white', gate = '01', name = 'FUK COFFEE', sub = 'DRIP BAG COFFEE' } = {}) {
  const len = [...name].length;
  const cls = len > 12 ? 'xlong' : len > 6 ? 'long' : '';
  return `<div class="bag ${tone}">
    <div class="bag-top"><span>FUK ✈<br>FUKUOKA<br>JAPAN</span><span style="text-align:right">GATE<br><b>${esc(gate)}</b></span></div>
    <div class="bag-name ${cls}">${esc(name)}</div>
    <div class="bag-sub">${esc(sub)}</div>
    <div class="bag-bar"></div>
    <div class="bag-foot"><span>HAVE A GOOD FLIGHT</span><span>10G</span></div>
  </div>`;
}
function lineupHTML(d) {
  return `<article class="card rv">
    <div class="card-img cut">
      <span class="gate">GATE ${d.gate}</span>
      ${d.soon ? '<span class="badge">準備中</span>' : ''}
      <img src="${d.img}" alt="${esc(d.name)}" loading="lazy">
    </div>
    <div class="card-body">
      <h3>${esc(d.name)}</h3>
      <p class="jp">${esc(d.roast)}</p>
      <p class="lead">${esc(d.desc)}</p>
      <div class="tags">${d.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>
    </div>
  </article>`;
}

/* ---------- ヘッダー・フッター ---------- */
function chrome() {
  const on = k => page === k ? 'class="on"' : '';
  document.body.insertAdjacentHTML('afterbegin', `
  <header class="hd"><div class="hd-in">
    <a class="logo" href="index.html">FUK COFFEE<small>DRIP BAG OEM</small></a>
    <button class="menu-btn" aria-label="メニュー"><span></span><span></span></button>
    <nav class="nav">
      <a href="index.html#oem" ${on('home')}>OEM製造</a>
      <a href="index.html#choose">選べる内容</a>
      <a href="index.html#price">料金</a>
      <a href="index.html#cases">活用事例</a>
      <a href="index.html#flow">ご注文の流れ</a>
      <a href="index.html#faq">よくあるご質問</a>
      <a class="btn sm" href="oem-order.html">お見積り・ご注文</a>
    </nav>
  </div></header>`);
  document.body.insertAdjacentHTML('beforeend', `
  <footer class="ft"><div class="wrap">
    <div class="ft-in">
      <div><a class="logo" href="index.html">FUK COFFEE</a>
        <p>ドリップバッグOEM製造<br>FUK COFFEE ROASTERY（福岡）</p>
        <p>運営会社　3レター株式会社<br>代表取締役社長　古館 伸二</p></div>
      <div><h4>OEM製造</h4><ul>
        <li><a href="index.html#oem">ドリップバッグOEMについて</a></li>
        <li><a href="index.html#choose">選べる内容</a></li>
        <li><a href="index.html#price">料金の目安</a></li>
        <li><a href="index.html#cases">活用事例</a></li></ul></div>
      <div><h4>ご依頼</h4><ul>
        <li><a href="index.html#flow">ご注文の流れ</a></li>
        <li><a href="index.html#faq">よくあるご質問</a></li>
        <li><a href="oem-order.html">お見積り・ご注文フォーム</a></li></ul></div>
      <div><h4>店舗</h4><ul>
        <li>FUK COFFEE／Parks／Seaside</li><li>FUK COFFEE BASE／ROASTERY</li>
        <li>NGS COFFEE</li><li>OSA COFFEE／Minami／Parks</li><li>CAFE HAPJE</li></ul></div>
    </div>
    <p class="ft-note">※ 掲載している写真の一部は、仮のイメージ画像です。</p>
    <div class="ft-bottom"><span>© 3LETTER Co.,Ltd.</span><span>FUK ✈ NGS ✈ OSA　<a href="admin.html" style="text-decoration:underline">ADMIN</a></span></div>
  </div></footer>`);
  // スマホ用：画面の下に常に出すボタン（見積フォームのページでは出さない）
  if (page !== 'oem') {
    document.body.insertAdjacentHTML('beforeend', `
    <div class="sp-bar" role="navigation" aria-label="お見積り・サンプル注文">
      <a class="sp-btn main" href="oem-order.html?kind=estimate"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>お見積り</a>
      <a class="sp-btn" href="oem-order.html?kind=sample"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3v3M12 3v3"/></svg>サンプル注文</a>
    </div>`);
    document.body.classList.add('has-sp-bar');
  }
  $('.menu-btn').onclick = () => $('.nav').classList.toggle('open');
  $('.nav').addEventListener('click', e => { if (e.target.closest('a')) $('.nav').classList.remove('open'); });
}
function reveal() {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  $$('.rv:not(.in)').forEach(el => io.observe(el));
}

/* ---------- OEMの金額計算（見積フォームとトップで共用） ---------- */
function oemCalc({ bean, gram, pack, lot }) {
  const b = OEM.beans.find(x => x.id === bean), g = OEM.grams.find(x => x.id === gram);
  const k = OEM.packs.find(x => x.id === pack), l = OEM.lots.find(x => x.qty === lot);
  const unit = l.unit + b.add + g.add + k.add;
  const setup = b.setup + k.setup;
  const goods = unit * lot;
  return { unit, setup, goods, total: goods + setup, b, g, k, l };
}

/* ---------- 送信（デモモード対応） ---------- */
async function submitData(kind, data) {
  const ref = 'OEM-' + Date.now().toString(36).toUpperCase().slice(-6);
  const record = { ref, at: new Date().toISOString(), status: '新規', ...data };
  const url = ENDPOINT[kind];
  if (url) {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(record) });
    if (!res.ok) throw new Error('送信に失敗しました');
  } else {
    store.set('fuk_oem_requests', [...store.get('fuk_oem_requests', []), record]);
  }
  return { ref, demo: !url };
}
function doneHTML({ ref, demo, title, msg, back = 'index.html', backLabel = 'トップへ戻る' }) {
  return `<div class="wrap"><div class="done">
    <div class="done-body">
      <h1>${title}</h1><p>${msg}</p>
      <div class="ref">${ref}</div><p style="margin-top:4px;font-size:12px;color:var(--mute)">受付番号（お問い合わせの際にお伝えください）</p>
      <a class="btn" href="${back}">${backLabel} <span class="arr">→</span></a>
      ${demo ? '<p class="demo-note">※ いまはデモモードです。内容はこのブラウザ内に保存されただけで、メール送信は行われていません。</p>' : ''}
    </div></div></div>`;
}

/* =================== ページごとの処理 =================== */
chrome();

if (page === 'home') {
  // ヒーロー動画：読み込めたらふわっと表示し、ループの切れ目もフェードでつなぐ
  const hv = $('.hero-video');
  if (hv) {
    const show = () => hv.classList.add('on');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { hv.removeAttribute('autoplay'); hv.pause(); hv.addEventListener('loadeddata', show); }
    else { hv.addEventListener('playing', show, { once: true }); hv.play().catch(() => hv.addEventListener('loadeddata', show)); }
    hv.addEventListener('timeupdate', () => {
      if (!hv.duration) return;
      hv.classList.toggle('out', hv.currentTime > hv.duration - 0.7 || hv.currentTime < 0.08);
    });
    $('.hero').classList.add('ready');
    // 念のための保険：演出が進まない環境でも、文字と動画は必ず表示する
    setTimeout(() => $('.hero').classList.add('shown'), 2600);
    setTimeout(() => { if (hv.classList.contains('on') && getComputedStyle(hv).opacity < 0.5) hv.classList.add('instant'); }, 4200);
  }
  const sign = n => n === 0 ? '基本料金' : (n > 0 ? '+' : '−') + '¥' + Math.abs(n) + '／袋';
  const tones = ['linear-gradient(135deg,#d2a874,#b98552)', 'linear-gradient(135deg,#a9744a,#8a5633)', 'linear-gradient(135deg,#7a4b2c,#5c3620)', 'linear-gradient(135deg,#472a1b,#2a1810)'];   // 浅煎り→深煎り
  const short = { 'fuk-blend': 'FUKのブレンド', 'fuk-single': 'シングルオリジン', bring: '豆の持ち込み', original: 'オリジナル開発' };
  const swatch = { white: '#fafaf7', black: '#151514', kraft: '#c9a97c' };
  $('#pickBeans').innerHTML = OEM.beans.map((b, i) => `<div class="pick">
    <div class="tile" style="background:${tones[i % tones.length]}">${short[b.id] || esc(b.label)}</div>
    <h3>${esc(b.label)}</h3><p>${esc(b.note)}</p>
    <span class="p">${sign(b.add)}${b.setup ? '・初期費用 ' + yen(b.setup) : ''}</span></div>`).join('');
  $('#pickPacks').innerHTML = OEM.packs.map(k => `<div class="pick">
    <img src="assets/img/pack-${k.id}.jpg" alt="${esc(k.label)}" loading="lazy" onerror="this.remove()">
    <h3>${esc(k.label)}</h3><p>${esc(k.note)}</p>
    <span class="p">${sign(k.add)}${k.setup ? '・初期費用 ' + yen(k.setup) : ''}</span></div>`).join('');
  $('#pickColors').innerHTML = '<b>袋の色：</b>' + OEM.colors.map(c => `<span><i class="sw" style="background:${swatch[c.id] || '#ddd'}"></i>${esc(c.label)}</span>`).join('');
  $('#boardRows').innerHTML = OEM.lots.map((l, i) => `<tr>
    <td class="big">${l.qty.toLocaleString()}<small>袋</small></td>
    <td class="big">${yen(l.unit)}<small>〜</small></td>
    <td class="hide-sp">${yen(l.unit * l.qty)}〜</td>
    <td>${i === 0 ? '<span class="st">小ロット</span>' : i === OEM.lots.length - 1 ? '<span class="st">いちばんお得</span>' : ''}</td></tr>`).join('');
  $$('[data-min-lot]').forEach(e => e.textContent = OEM.lots[0].qty);
  $$('[data-min-unit]').forEach(e => e.textContent = OEM.lots.at(-1).unit);
  $$('[data-lead]').forEach(e => e.textContent = OEM.leadTime);
  $('#lineupGrid').innerHTML = DRIPBAGS.map(lineupHTML).join('');
}

reveal();
