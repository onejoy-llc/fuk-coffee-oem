/* =========================================================
   FUK COFFEE — OEM料金の設定ファイル（初期値）
   ふだんの変更は「管理画面（admin.html）」から行えます。
   管理画面で書き出した published.js を assets/ に置くと、
   そちらの内容がこの初期値より優先されます。
   ========================================================= */

const D_IMG = 'assets/img/dripbag/';

/* ---------- ドリップバッグのラインナップ（現行サイト fuk-coffee.com/dripbag の内容） ---------- */
const DRIPBAGS = [
  { gate: '01', name: 'TRANSIT BLEND', roast: 'City Roast', img: D_IMG + 'gate01.png', tags: ['ナッツ', '柑橘', 'ブドウの甘み'],
    desc: 'エルサルバドルとコスタリカの豆を使ったオリジナルブレンド。バランスの取れた味わいと、心地よい余韻。' },
  { gate: '02', name: '3 LETTER BLEND', roast: 'Fullcity Roast', img: D_IMG + 'gate02.png', tags: ['深煎り'], soon: true,
    desc: '現在準備中です。' },
  { gate: '03', name: 'EL SALVADOR', roast: 'City Roast', img: D_IMG + 'gate03.png', tags: ['アーモンド', '柑橘'],
    desc: '4世代続くカフェノルの豆。香ばしいアーモンドの風味と、やわらかく広がる柑橘の香り。' },
  { gate: '04', name: 'COSTA RICA', roast: 'Cinnamon Roast', img: D_IMG + 'gate04.png', tags: ['ブドウ', 'マカダミアナッツ'],
    desc: 'ヴォルカン・アズールの豆。フレッシュなブドウのような香りと、ほんのりマカダミアナッツ。' }
];

/* ---------- OEMの設定（金額・納期はすべて仮の数字） ---------- */
const DEFAULT_OEM = {
  minLot: 100,                                   // 最小ロット（袋）
  leadTime: 'デザイン確定から約3〜4週間',          // 納期の目安
  beans: [
    { id: 'fuk-blend', label: 'FUKのブレンドを使う', note: '店で出している TRANSIT BLEND などから選ぶ' },
    { id: 'fuk-single', label: 'FUKのシングルオリジンを使う', note: 'エルサルバドル／コスタリカなど' },
    { id: 'bring', label: '自店の焙煎豆を持ち込む', note: 'ロースター様向け。充填と包装だけお任せ' },
    { id: 'original', label: 'オリジナルブレンドを開発する', note: '味の方向を伺い、試作して決める' }
  ],
  colors: [
    { id: 'white', label: 'ホワイト' },
    { id: 'black', label: 'ブラック' },
    { id: 'kraft', label: 'クラフト' }
  ],
  packs: [
    { id: 'plain', label: '無地の袋', note: 'そのまま、または自店でシール貼り' },
    { id: 'label', label: 'ラベルシール貼り', note: 'データ入稿でOK。小ロット向き' },
    { id: 'print', label: 'オリジナル印刷の袋', note: '袋そのものに印刷' }
  ],
  // お見積り例（トップページに表示）
  examples: [
    { title: 'コーヒーショップの物販用', bean: '自店の焙煎豆を持ち込み', pack: 'ラベルシール貼り', qty: '300袋', total: 32100, unit: 107, extra: '' },
    { title: '企業のノベルティ用', bean: 'FUKのブレンド', pack: 'ラベルシール貼り', qty: '1,000袋', total: 104000, unit: 104, extra: '' },
    { title: 'ホテルの客室用', bean: 'FUKのブレンド', pack: 'オリジナル印刷の袋', qty: '3,000袋', total: 330000, unit: 110, extra: '初期費用（版代など）¥30,000 を含む' }
  ],
  guideNote: '上の金額は、だいたいの目安です。ロールごとのご購入や、より大きな数量など、掲載している以外の条件にも対応できます。内容に合わせて個別にお見積りしますので、お気軽にご相談ください。'
};

/* ---------- 実際に使う値を決める ----------
   優先順位： ①管理画面で編集中の内容（このブラウザ内） → ②published.js → ③上の初期値 */
const FUK_SAVED = (() => { try { return JSON.parse(localStorage.getItem('fuk_admin_data_v2')); } catch { return null; } })();
const FUK_PUB = window.FUK_PUBLISHED && window.FUK_PUBLISHED.oem && window.FUK_PUBLISHED.oem.examples ? window.FUK_PUBLISHED : null;
const OEM = (FUK_SAVED && FUK_SAVED.oem) || (FUK_PUB && FUK_PUB.oem) || DEFAULT_OEM;

/* ---------- 相談・見積の送信先 ----------
   空のままだと「デモモード」（送信内容をブラウザ内に保存するだけ）で動きます。
   本番では、依頼を受け取るAPIやフォームサービスのURLを入れてください。 */
const ENDPOINT = { oem: '' };
