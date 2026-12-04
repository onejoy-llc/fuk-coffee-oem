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
  const saveData = msg => { ls.set('fuk_admin_data', data); toast(msg || '保存しました'); };
  const oems = () => ls.get('fuk_oem_requests', []);
  const KIND = { estimate: '見積', sample: 'サンプル', order: '注文' };
  const OEM_ST = ['新規', '見積送付済み', 'サンプル確認中', '製造中', '納品済み', '見送り'];

  let tT;
  function toast(m) { const t = $('.toast'); $('span', t).textContent = m; t.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('on'), 2600); }

  /* ---------- 画面の切り替え ---------- */
  let tab = location.hash.slice(1) || 'dash';
  const open = {};   // 開いている詳細行
  $('#tabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) go(b.dataset.tab); };
  function go(t) { tab = t; history.replaceState(null, '', '#' + t); render(); scrollTo(0, 0); }
  function render() {
    if (!views[tab]) tab = 'dash';
    $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    $('#nOem').textContent = oems().filter(o => (o.status || '新規') === '新規').length || '';
    $('#view').innerHTML = views[tab]();
  }
  const stSelect = (kind, ref, cur, list) =>
    `<select data-st="${kind}" data-ref="${ref}">${list.map(s => `<option ${s === (cur || '新規') ? 'selected' : ''}>${s}</option>`).join('')}</select>`;

  /* ---------- 各画面 ---------- */
  const oemSpec = s => {
    const b = data.oem.beans.find(x => x.id === s.bean), k = data.oem.packs.find(x => x.id === s.pack);
    const c = data.oem.colors.find(x => x.id === s.color), g = data.oem.grams.find(x => x.id === s.gram);
    return `${b ? b.label : s.bean}／${c ? c.label : ''}・${k ? k.label : s.pack}・${g ? g.label : ''}`;
  };
  const views = {
    dash() {
      const e = oems();
      const live = e.filter(x => x.status !== '見送り');
      const pipe = live.reduce((s, x) => s + (x.estimate?.total || 0), 0);
      const bags = live.reduce((s, x) => s + (x.spec?.lot || 0), 0);
      return `<h1>Dashboard</h1><p class="h-sub">OEMのご依頼の状況をまとめて確認できます。</p>
      <dl class="stats">
        <div class="stat"><dt>OEMの依頼</dt><dd>${e.length}<small>件</small></dd></div>
        <div class="stat"><dt>未対応（新規）</dt><dd>${e.filter(x => (x.status || '新規') === '新規').length}<small>件</small></dd></div>
        <div class="stat"><dt>概算の合計（税別）</dt><dd>${yen(pipe)}</dd></div>
        <div class="stat"><dt>袋数の合計</dt><dd>${bags.toLocaleString()}<small>袋</small></dd></div>
      </dl>
      ${!e.length ? `<div class="none" style="margin-top:28px">まだ依頼はありません。<br>画面の動きを確かめるために、サンプルのデータを入れることができます。<br><button class="btn sm" data-act="seed">サンプルデータを入れる</button></div>` : `
      <h2>最近のOEM依頼 <a class="lnk" data-go="oem">すべて見る</a></h2>
      <div class="scroll-x"><table class="tbl"><tbody>${e.slice(-6).reverse().map(x => `<tr><td class="ref">${x.ref}</td><td>${esc(x.customer.company)}<small>${esc(x.customer.biz || '')}</small></td><td>${KIND[x.customer.kind] || '見積'}</td><td>${(x.spec.lot || 0).toLocaleString()}袋</td><td class="num">${yen(x.estimate?.total)}</td><td><span class="pill ${(x.status || '新規') === '新規' ? 'soon' : ''}">${x.status || '新規'}</span></td></tr>`).join('')}</tbody></table></div>`}`;
    },

    oem() {
      const list = oems().slice().reverse();
      return `<h1>OEM requests</h1><p class="h-sub">OEMの見積・注文の依頼です。</p>
      ${list.length ? `<div class="scroll-x"><table class="tbl"><thead><tr><th>受付番号</th><th>日時</th><th>会社・店舗</th><th>種類</th><th>ロット</th><th>概算</th><th>状況</th><th></th></tr></thead><tbody>
      ${list.map(x => `<tr><td class="ref">${x.ref}</td><td>${day(x.at)}</td><td>${esc(x.customer.company)}<small>${esc(x.customer.name)}</small></td>
        <td>${KIND[x.customer.kind] || '見積'}</td><td>${(x.spec.lot || 0).toLocaleString()}袋</td><td class="num">${yen(x.estimate?.total)}</td>
        <td>${stSelect('fuk_oem_requests', x.ref, x.status, OEM_ST)}</td><td><a class="lnk" data-open="${x.ref}">${open[x.ref] ? '閉じる' : '詳細'}</a></td></tr>
        ${open[x.ref] ? `<tr class="detail"><td colspan="8"><dl>
          <dt>内容</dt><dd>${esc(oemSpec(x.spec))}</dd>
          <dt>袋に入れる名前</dt><dd>${esc(x.spec.brand) || '—'}</dd>
          <dt>概算</dt><dd>単価 ${yen(x.estimate.unit)} × ${(x.spec.lot || 0).toLocaleString()}袋${x.estimate.setup ? ' ＋ 初期費用 ' + yen(x.estimate.setup) : ''} ＝ ${yen(x.estimate.total)}（税別）</dd>
          <dt>業種</dt><dd>${esc(x.customer.biz) || '—'}</dd>
          <dt>希望納期</dt><dd>${esc(x.customer.due) || '—'}</dd>
          <dt>連絡先</dt><dd>${esc(x.customer.email)}${x.customer.tel ? '／' + esc(x.customer.tel) : ''}</dd>
          <dt>備考</dt><dd>${esc(x.customer.note) || '—'}</dd></dl>
          <p style="margin-top:8px"><a class="lnk del" data-del="fuk_oem_requests" data-ref="${x.ref}">この依頼を削除</a></p></td></tr>` : ''}`).join('')}
      </tbody></table></div>` : '<div class="none">まだ依頼はありません。</div>'}`;
    },

    pricing() {
      const o = data.oem, num = (path, v, w = '') => `<input class="w-s" type="number" step="1" value="${v}" data-path="${path}" ${w}>`;
      return `<h1>Pricing</h1><p class="h-sub">OEMの料金表です。数字を変えて「保存する」を押すと、見積フォームと料金表に反映されます。</p>
      <h2>ロットごとの基本単価（税別）</h2>
      <table class="tbl"><thead><tr><th>ロット（袋）</th><th>1袋あたり（円）</th><th></th></tr></thead><tbody>
        ${o.lots.map((l, i) => `<tr><td>${num(`lots.${i}.qty`, l.qty)}</td><td>${num(`lots.${i}.unit`, l.unit)}</td><td>${o.lots.length > 1 ? `<a class="lnk del" data-lotdel="${i}">削除</a>` : ''}</td></tr>`).join('')}
      </tbody></table><div class="btn-row"><button class="btn sm ghost" data-act="lotadd">＋ ロットを追加</button></div>
      <h2>豆の選び方</h2>
      <table class="tbl"><thead><tr><th>項目</th><th>1袋あたりの加算（円）</th><th>初期費用（円）</th></tr></thead><tbody>
        ${o.beans.map((b, i) => `<tr><td>${esc(b.label)}<small>${esc(b.note)}</small></td><td>${num(`beans.${i}.add`, b.add)}</td><td>${num(`beans.${i}.setup`, b.setup)}</td></tr>`).join('')}
      </tbody></table>
      <h2>袋のデザイン</h2>
      <table class="tbl"><thead><tr><th>項目</th><th>1袋あたりの加算（円）</th><th>初期費用（円）</th><th>最小ロット（袋）</th></tr></thead><tbody>
        ${o.packs.map((k, i) => `<tr><td>${esc(k.label)}<small>${esc(k.note)}</small></td><td>${num(`packs.${i}.add`, k.add)}</td><td>${num(`packs.${i}.setup`, k.setup)}</td><td>${num(`packs.${i}.min`, k.min)}</td></tr>`).join('')}
      </tbody></table>
      <h2>内容量</h2>
      <table class="tbl"><thead><tr><th>項目</th><th>1袋あたりの加算（円）</th></tr></thead><tbody>
        ${o.grams.map((g, i) => `<tr><td>${esc(g.label)}<small>${esc(g.note)}</small></td><td>${num(`grams.${i}.add`, g.add)}</td></tr>`).join('')}
      </tbody></table>
      <h2>納期の目安</h2>
      <table class="tbl"><tbody>
        <tr><td>OEMの納期の目安（文章）</td><td><input type="text" style="width:320px" value="${esc(o.leadTime)}" data-lead></td></tr>
      </tbody></table>
      <div class="btn-row"><button class="btn" data-act="pricesave">保存する</button></div>`;
    },

    publish() {
      return `<h1>Publish</h1><p class="h-sub">管理画面で変えた内容を、みんなが見るサイトに反映する手順です。</p>
      <div class="card-box"><h3>公開用ファイルを書き出す</h3>
        <p>この管理画面での変更（OEM料金・納期）は、いまは<b>このブラウザの中だけ</b>に反映されています。全員に見えるようにするには、下の手順で反映します。</p>
        <ol class="steps"><li>下のボタンで <code>published.js</code> をダウンロードする</li><li>サイトの <code>assets/published.js</code> に上書きする</li><li>GitHubに push する（1〜2分で反映）</li></ol>
        <div class="btn-row"><button class="btn" data-act="export">published.js を書き出す</button></div></div>
      <div class="card-box"><h3>初期状態に戻す</h3>
        <p>このブラウザ内の編集内容を消して、公開中の内容に戻します。依頼のデータは消えません。</p>
        <div class="btn-row"><button class="btn sm ghost" data-act="reset">編集内容を消して元に戻す</button></div></div>
      <div class="card-box"><h3>サンプルデータ</h3>
        <p>画面確認用に、架空のOEM依頼を追加・削除できます。</p>
        <div class="btn-row"><button class="btn sm ghost" data-act="seed">サンプルデータを入れる</button><button class="btn sm ghost" data-act="wipe">依頼をすべて削除</button></div></div>`;
    }
  };

  /* ---------- 操作 ---------- */
  const setPath = (obj, path, v) => { const ks = path.split('.'); const last = ks.pop(); ks.reduce((o, k) => o[k], obj)[last] = v; };
  function readPricing() {
    $$('[data-path]').forEach(i => setPath(data.oem, i.dataset.path, Number(i.value) || 0));
    data.oem.lots = data.oem.lots.filter(l => l.qty > 0).sort((a, b) => a.qty - b.qty);
    const lead = $('[data-lead]'); if (lead) data.oem.leadTime = lead.value.trim();
  }
  const acts = {
    seed() {
      const now = Date.now(), ago = h => new Date(now - h * 36e5).toISOString();
      const o = data.oem, oe = (ref, h, status, company, biz, kind, spec, note) => {
        const l = o.lots.find(x => x.qty === spec.lot) || o.lots[0], b = o.beans.find(x => x.id === spec.bean), k = o.packs.find(x => x.id === spec.pack), g = o.grams.find(x => x.id === spec.gram);
        const unit = l.unit + b.add + k.add + g.add, setup = b.setup + k.setup;
        return { ref, at: ago(h), status, customer: { company, name: 'サンプル担当', email: 'sample@example.com', tel: '', biz, due: '', kind, note }, spec: { ...spec, lot: l.qty }, estimate: { unit, setup, total: unit * l.qty + setup } };
      };
      ls.set('fuk_oem_requests', [...oems(),
        oe('OEM-SAMPLE1', 70, '製造中', 'サンプル珈琲焙煎所', 'コーヒーショップ・ロースター', 'order', { bean: 'bring', gram: 'g10', color: 'kraft', pack: 'label', lot: 500, brand: 'SAMPLE ROASTERS' }, '自店のブレンドを持ち込みたいです。'),
        oe('OEM-SAMPLE2', 26, '見積送付済み', 'ホテルサンプル福岡', 'ホテル・旅館', 'estimate', { bean: 'fuk-blend', gram: 'g10', color: 'black', pack: 'print', lot: 3000, brand: 'HOTEL SAMPLE' }, '客室用に検討しています。'),
        oe('OEM-SAMPLE3', 3, '新規', '株式会社サンプル', '企業・オフィス', 'sample', { bean: 'fuk-single', gram: 'g12', color: 'white', pack: 'label', lot: 300, brand: 'SAMPLE Inc.' }, '周年記念のノベルティ用です。')]);
      toast('サンプルデータを入れました'); render();
    },
    wipe() { if (confirm('OEM依頼をすべて削除しますか？')) { ls.set('fuk_oem_requests', []); toast('削除しました'); render(); } },
    lotadd() { readPricing(); const last = data.oem.lots.at(-1); data.oem.lots.push({ qty: last.qty * 2, unit: Math.max(1, last.unit - 5) }); render(); },
    pricesave() { readPricing(); saveData('料金を保存しました'); render(); },
    export() {
      const body = '/* 管理画面から書き出した公開用の設定（' + new Date().toLocaleString('ja-JP') + '） */\nwindow.FUK_PUBLISHED = ' + JSON.stringify(data, null, 1) + ';\n';
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/javascript' })); a.download = 'published.js'; a.click();
      toast('published.js を書き出しました');
    },
    reset() { if (confirm('このブラウザ内の編集内容を消して、元に戻しますか？')) { localStorage.removeItem('fuk_admin_data'); location.reload(); } }
  };

  $('#view').addEventListener('click', e => {
    const t = e.target, q = s => t.closest(s);
    let b;
    if ((b = q('[data-act]'))) acts[b.dataset.act]();
    else if ((b = q('[data-go]'))) go(b.dataset.go);
    else if ((b = q('[data-open]'))) { open[b.dataset.open] = !open[b.dataset.open]; render(); }
    else if ((b = q('[data-del]'))) { if (confirm('削除しますか？')) { ls.set(b.dataset.del, ls.get(b.dataset.del, []).filter(x => x.ref !== b.dataset.ref)); toast('削除しました'); render(); } }
    else if ((b = q('[data-lotdel]'))) { readPricing(); data.oem.lots.splice(Number(b.dataset.lotdel), 1); render(); }
  });
  $('#view').addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.st) { ls.set(t.dataset.st, ls.get(t.dataset.st, []).map(x => x.ref === t.dataset.ref ? { ...x, status: t.value } : x)); toast('状況を「' + t.value + '」にしました'); render(); }
  });

  render();
})();
