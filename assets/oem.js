/* ご相談・お見積りフォーム */
(() => {
  const radio = (name, value, inner, checked) =>
    `<label class="opt"><input type="radio" name="${name}" value="${value}" ${checked ? 'checked' : ''}><div>${inner}</div></label>`;
  const TBD = '未定・相談したい';
  $('#optBeans').innerHTML = OEM.beans.map(b => radio('bean', esc(b.label), `<b>${esc(b.label)}</b><small>${esc(b.note)}</small>`)).join('')
    + radio('bean', TBD, `<b>${TBD}</b><small>おすすめを聞きたい</small>`, true);
  $('#optPacks').innerHTML = OEM.packs.map(k => radio('pack', esc(k.label), `<b>${esc(k.label)}</b><small>${esc(k.note)}</small>`)).join('')
    + radio('pack', TBD, `<b>${TBD}</b><small>作り方から相談したい</small>`, true);
  $('#selColor').innerHTML = `<option>${TBD}</option>` + OEM.colors.map(c => `<option>${esc(c.label)}</option>`).join('');

  // ?kind=consult / estimate / sample で来たときは、依頼の内容を選んでおく
  const HEAD = {
    consult: ['CONSULTATION', 'ご相談', '内容が決まっていなくても大丈夫です。わかる範囲でご記入ください。<br>担当者より、個別にご案内します。'],
    estimate: ['ESTIMATE', 'お見積りのご依頼', 'ご希望の内容をわかる範囲でご記入ください。<br>内容に合わせて、個別にお見積りします。'],
    sample: ['SAMPLE ORDER', 'サンプルのご注文', 'ご希望の豆やパッケージをわかる範囲でお選びください。<br>サンプルの内容と費用を、担当者よりご案内します。']
  };
  const BTN = { consult: 'この内容で相談する', estimate: 'この内容で見積を依頼する', sample: 'この内容でサンプルを注文する' };
  const apply = v => {
    $('#oemBtn').firstChild.textContent = (BTN[v] || 'この内容で送信する') + ' ';
    const h = HEAD[v]; if (!h) return;
    $('.ph .crumb').textContent = h[0]; $('.ph h1').textContent = h[1]; $('.ph p:not(.crumb)').innerHTML = h[2];
  };
  const kind = new URLSearchParams(location.search).get('kind');
  const kindInput = kind && $(`#oemForm input[name=kind][value="${CSS.escape(kind)}"]`);
  if (kindInput) { kindInput.checked = true; apply(kind); }
  else $('#oemBtn').firstChild.textContent = BTN.estimate + ' ';
  $('#oemForm').addEventListener('change', e => { if (e.target.name === 'kind') apply(e.target.value); });

  $('#oemForm').addEventListener('submit', async e => {
    e.preventDefault();
    const form = e.target, err = $('#oemErr');
    if (!form.checkValidity()) {
      err.textContent = '「必須」の項目をご記入ください。'; err.classList.add('on');
      form.querySelector(':invalid').focus();
      return;
    }
    err.classList.remove('on');
    const f = Object.fromEntries(new FormData(form));
    $('#oemBtn').disabled = true;
    try {
      const r = await submitData('oem', {
        customer: { company: f.company, name: f.name, email: f.email, tel: f.tel, biz: f.biz, due: f.due, kind: f.kind, note: f.note },
        spec: { bean: f.bean, pack: f.pack, color: f.color, qty: f.qty }
      });
      $('main').innerHTML = doneHTML({
        ...r, title: '受け付けました',
        msg: `${{ consult: 'ご相談', sample: 'サンプルのご注文' }[f.kind] || 'お見積りのご依頼'}を受け付けました。内容を確認のうえ、担当者よりメールでご連絡します。`
      });
      scrollTo(0, 0);
    } catch (ex) { $('#oemBtn').disabled = false; err.textContent = ex.message; err.classList.add('on'); }
  });
})();
