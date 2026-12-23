/* FUK COFFEE — 管理画面（デモ版：データはこのブラウザ内に保存） */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const yen = n => '¥' + Math.round(n || 0).toLocaleString('ja-JP');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clone = o => JSON.parse(JSON.stringify(o));
  const day = iso => { const d = new Date(iso); return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const ls = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
  };

  /* ---------- データ ---------- */
  let data = clone({ oem: OEM });
  const saveData = msg => { ls.set('fuk_admin_data_v2', data); toast(msg || '保存しました'); };
  const reqs = () => ls.get('fuk_oem_requests', []);
  const KIND = { consult: '相談', estimate: '見積', sample: 'サンプル', order: '注文' };
  const ST = ['新規', '対応中', '見積送付済み', 'サンプル確認中', '製造中', '納品済み', '見送り'];

  let tT;
  function toast(m) { const t = $('.toast'); $('span', t).textContent = m; t.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('on'), 2600); }

  /* ---------- 画面の切り替え ---------- */
  let tab = location.hash.slice(1) || 'dash';
  const open = {};
  $('#tabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) go(b.dataset.tab); };
  function go(t) { tab = t; history.replaceState(null, '', '#' + t); render(); scrollTo(0, 0); }
  function render() {
    if (!views[tab]) tab = 'dash';
    $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    $('#nOem').textContent = reqs().filter(o => (o.status || '新規') === '新規').length || '';
    $('#view').innerHTML = views[tab]();
  }
  const specText = s => [s.bean, s.pack, s.color && s.color !== '未定・相談したい' ? '袋の色：' + s.color : '', s.qty].filter(Boolean).join('／');
  const pill = st => `<span class="pill ${(st || '新規') === '新規' ? 'soon' : ''}">${st || '新規'}</span>`;

  const views = {
    dash() {
      const e = reqs(), n = k => e.filter(x => x.customer.kind === k).length;
      return `<h1>Dashboard</h1><p class="h-sub">ご相談・お見積りの状況をまとめて確認できます。</p>
      <dl class="stats">
        <div class="stat"><dt>未対応（新規）</dt><dd>${e.filter(x => (x.status || '新規') === '新規').length}<small>件</small></dd></div>
        <div class="stat"><dt>ご相談</dt><dd>${n('consult')}<small>件</small></dd></div>
        <div class="stat"><dt>お見積り依頼</dt><dd>${n('estimate')}<small>件</small></dd></div>
        <div class="stat"><dt>サンプル注文</dt><dd>${n('sample')}<small>件</small></dd></div>
      </dl>
      ${!e.length ? `<div class="none" style="margin-top:28px">まだ依頼はありません。<br>画面の動きを確かめるために、サンプルのデータを入れることができます。<br><button class="btn sm" data-act="seed">サンプルデータを入れる</button></div>` : `
      <h2>最近の依頼 <a class="lnk" data-go="oem">すべて見る</a></h2>
      <div class="scroll-x"><table class="tbl"><tbody>${e.slice(-6).reverse().map(x => `<tr><td class="ref">${x.ref}</td><td>${esc(x.customer.company)}<small>${esc(x.customer.biz || '')}</small></td><td>${KIND[x.customer.kind] || '見積'}</td><td>${esc(x.spec.qty || '')}</td><td>${pill(x.status)}</td></tr>`).join('')}</tbody></table></div>`}`;
    },

    oem() {
      const list = reqs().slice().reverse();
      return `<h1>Requests</h1><p class="h-sub">フォームから届いたご相談・お見積り・サンプル注文です。状況を選ぶとすぐ保存されます。</p>
      ${list.length ? `<div class="scroll-x"><table class="tbl"><thead><tr><th>受付番号</th><th>日時</th><th>会社・店舗</th><th>種類</th><th>数量の目安</th><th>状況</th><th></th></tr></thead><tbody>
      ${list.map(x => `<tr><td class="ref">${x.ref}</td><td>${day(x.at)}</td><td>${esc(x.customer.company)}<small>${esc(x.customer.name)}</small></td>
        <td>${KIND[x.customer.kind] || '見積'}</td><td>${esc(x.spec.qty || '—')}</td>
        <td><select data-st data-ref="${x.ref}">${ST.map(s => `<option ${s === (x.status || '新規') ? 'selected' : ''}>${s}</option>`).join('')}</select></td>
        <td><a class="lnk" data-open="${x.ref}">${open[x.ref] ? '閉じる' : '詳細'}</a></td></tr>
        ${open[x.ref] ? `<tr class="detail"><td colspan="7"><dl>
          <dt>コーヒー豆</dt><dd>${esc(x.spec.bean) || '—'}</dd>
          <dt>パッケージ</dt><dd>${esc(x.spec.pack) || '—'}${x.spec.color ? '（袋の色：' + esc(x.spec.color) + '）' : ''}</dd>
          <dt>数量の目安</dt><dd>${esc(x.spec.qty) || '—'}</dd>
          <dt>用途</dt><dd>${esc(x.customer.biz) || '—'}</dd>
          <dt>希望納期</dt><dd>${esc(x.customer.due) || '—'}</dd>
          <dt>連絡先</dt><dd>${esc(x.customer.email)}${x.customer.tel ? '／' + esc(x.customer.tel) : ''}</dd>
          <dt>ご相談内容</dt><dd>${esc(x.customer.note) || '—'}</dd></dl>
          <p style="margin-top:8px"><a class="lnk del" data-del="${x.ref}">この依頼を削除</a></p></td></tr>` : ''}`).join('')}
      </tbody></table></div>` : '<div class="none">まだ依頼はありません。</div>'}`;
    },

    examples() {
      const o = data.oem, t = (i, k, w = 180) => `<input type="text" style="width:${w}px" value="${esc(o.examples[i][k])}" data-ex="${i}" data-k="${k}">`;
      const n = (i, k) => `<input class="w-s" type="number" min="0" step="100" value="${o.examples[i][k]}" data-ex="${i}" data-k="${k}">`;
      return `<h1>Examples</h1><p class="h-sub">トップページに載せる「お見積り例」と、基本の設定です。変えたら「保存する」を押してください。</p>
      ${o.examples.map((x, i) => `<h2>お見積り例 ${i + 1} ${o.examples.length > 1 ? `<a class="lnk del" data-exdel="${i}">この例を削除</a>` : ''}</h2>
      <table class="tbl"><tbody>
        <tr><td style="width:190px">タイトル（用途）</td><td>${t(i, 'title', 320)}</td></tr>
        <tr><td>コーヒー豆</td><td>${t(i, 'bean', 320)}</td></tr>
        <tr><td>パッケージ</td><td>${t(i, 'pack', 320)}</td></tr>
        <tr><td>数量</td><td>${t(i, 'qty')}</td></tr>
        <tr><td>合計の目安（円・税別）</td><td>${n(i, 'total')}</td></tr>
        <tr><td>1袋あたり（円）</td><td>${n(i, 'unit')}</td></tr>
        <tr><td>補足（なければ空欄）</td><td>${t(i, 'extra', 420)}</td></tr>
      </tbody></table>`).join('')}
      <div class="btn-row"><button class="btn sm ghost" data-act="exadd">＋ お見積り例を追加</button></div>
      <h2>基本の設定</h2>
      <table class="tbl"><tbody>
        <tr><td style="width:190px">最小ロット（袋）</td><td><input class="w-s" type="number" min="1" value="${o.minLot}" data-set="minLot"></td></tr>
        <tr><td>納期の目安（文章）</td><td><input type="text" style="width:320px" value="${esc(o.leadTime)}" data-set="leadTime"></td></tr>
        <tr><td>お見積り例の下の説明文</td><td><textarea style="width:100%;min-height:96px;padding:8px;border:1px solid #1212114d" data-set="guideNote">${esc(o.guideNote)}</textarea></td></tr>
      </tbody></table>
      <div class="btn-row"><button class="btn" data-act="exsave">保存する</button></div>`;
    },

    publish() {
      return `<h1>Publish</h1><p class="h-sub">管理画面で変えた内容を、みんなが見るサイトに反映する手順です。</p>
      <div class="card-box"><h3>公開用ファイルを書き出す</h3>
        <p>この管理画面での変更（お見積り例・最小ロット・納期・説明文）は、いまは<b>このブラウザの中だけ</b>に反映されています。全員に見えるようにするには、下の手順で反映します。</p>
        <ol class="steps"><li>下のボタンで <code>published.js</code> をダウンロードする</li><li>サイトの <code>assets/published.js</code> に上書きする</li><li>GitHubに push する（1〜2分で反映）</li></ol>
        <div class="btn-row"><button class="btn" data-act="export">published.js を書き出す</button></div></div>
      <div class="card-box"><h3>初期状態に戻す</h3>
        <p>このブラウザ内の編集内容を消して、公開中の内容に戻します。依頼のデータは消えません。</p>
        <div class="btn-row"><button class="btn sm ghost" data-act="reset">編集内容を消して元に戻す</button></div></div>
      <div class="card-box"><h3>サンプルデータ</h3>
        <p>画面確認用に、架空の依頼を追加・削除できます。</p>
        <div class="btn-row"><button class="btn sm ghost" data-act="seed">サンプルデータを入れる</button><button class="btn sm ghost" data-act="wipe">依頼をすべて削除</button></div></div>`;
    }
  };

  /* ---------- 操作 ---------- */
  function readExamples() {
    $$('[data-ex]').forEach(i => { const k = i.dataset.k; data.oem.examples[i.dataset.ex][k] = (k === 'total' || k === 'unit') ? Math.max(0, Number(i.value) || 0) : i.value.trim(); });
    $$('[data-set]').forEach(i => { const k = i.dataset.set; data.oem[k] = k === 'minLot' ? Math.max(1, Number(i.value) || 1) : i.value.trim(); });
  }
  const acts = {
    seed() {
      const now = Date.now(), ago = h => new Date(now - h * 36e5).toISOString();
      const mk = (ref, h, status, company, biz, kind, spec, note) => ({ ref, at: ago(h), status, customer: { company, name: 'サンプル担当', email: 'sample@example.com', tel: '', biz, due: '', kind, note }, spec });
      ls.set('fuk_oem_requests', [...reqs(),
        mk('OEM-SAMPLE1', 70, '製造中', 'サンプル珈琲焙煎所', 'コーヒーショップ・ロースター', 'estimate', { bean: '自店の焙煎豆を持ち込む', pack: 'ラベルシール貼り', color: 'クラフト', qty: '300〜500袋' }, '自店のブレンドを持ち込みたいです。'),
        mk('OEM-SAMPLE2', 26, '見積送付済み', 'ホテルサンプル福岡', 'ホテル・旅館', 'estimate', { bean: 'FUKのブレンドを使う', pack: 'オリジナル印刷の袋', color: 'ブラック', qty: '3,000〜5,000袋' }, '客室用に検討しています。'),
        mk('OEM-SAMPLE3', 8, '対応中', '株式会社サンプル', '企業・オフィス', 'sample', { bean: '未定・相談したい', pack: 'ラベルシール貼り', color: 'ホワイト', qty: '500〜1,000袋' }, '周年記念のノベルティ用です。'),
        mk('OEM-SAMPLE4', 2, '新規', 'サンプルロースターズ', 'コーヒーショップ・ロースター', 'consult', { bean: '自店の焙煎豆を持ち込む', pack: '未定・相談したい', color: '未定・相談したい', qty: 'ロールごとの購入を希望' }, 'ロールでの購入が可能か相談したいです。')]);
      toast('サンプルデータを入れました'); render();
    },
    wipe() { if (confirm('依頼をすべて削除しますか？')) { ls.set('fuk_oem_requests', []); toast('削除しました'); render(); } },
    exadd() { readExamples(); data.oem.examples.push({ title: '新しいお見積り例', bean: '', pack: '', qty: '', total: 0, unit: 0, extra: '' }); render(); },
    exsave() { readExamples(); saveData('保存しました'); render(); },
    export() {
      const body = '/* 管理画面から書き出した公開用の設定（' + new Date().toLocaleString('ja-JP') + '） */\nwindow.FUK_PUBLISHED = ' + JSON.stringify(data, null, 1) + ';\n';
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/javascript' })); a.download = 'published.js'; a.click();
      toast('published.js を書き出しました');
    },
    reset() { if (confirm('このブラウザ内の編集内容を消して、元に戻しますか？')) { localStorage.removeItem('fuk_admin_data_v2'); location.reload(); } }
  };

  $('#view').addEventListener('click', e => {
    const q = s => e.target.closest(s);
    let b;
    if ((b = q('[data-act]'))) acts[b.dataset.act]();
    else if ((b = q('[data-go]'))) go(b.dataset.go);
    else if ((b = q('[data-open]'))) { open[b.dataset.open] = !open[b.dataset.open]; render(); }
    else if ((b = q('[data-del]'))) { if (confirm('削除しますか？')) { ls.set('fuk_oem_requests', reqs().filter(x => x.ref !== b.dataset.del)); toast('削除しました'); render(); } }
    else if ((b = q('[data-exdel]'))) { readExamples(); data.oem.examples.splice(Number(b.dataset.exdel), 1); render(); }
  });
  $('#view').addEventListener('change', e => {
    const t = e.target;
    if (t.hasAttribute('data-st')) { ls.set('fuk_oem_requests', reqs().map(x => x.ref === t.dataset.ref ? { ...x, status: t.value } : x)); toast('状況を「' + t.value + '」にしました'); render(); }
  });

  render();
})();
