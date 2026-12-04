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

/* ---------- OEMの料金設定（すべて仮の金額・税別） ---------- */
const DEFAULT_OEM = {
  lots: [
    { qty: 100, unit: 140 },
    { qty: 300, unit: 120 },
    { qty: 500, unit: 105 },
    { qty: 1000, unit: 92 },
    { qty: 3000, unit: 82 }
  ],
  beans: [
    { id: 'fuk-blend', code: 'FUK', label: 'FUKのブレンドを使う', note: '店で出している TRANSIT BLEND などから選ぶ', add: 0, setup: 0 },
    { id: 'fuk-single', code: 'SGL', label: 'FUKのシングルオリジンを使う', note: 'エルサルバドル／コスタリカなど', add: 10, setup: 0 },
    { id: 'bring', code: 'BYO', label: '自店の焙煎豆を持ち込む', note: 'ロースター様向け。充填と包装だけお任せ', add: -25, setup: 0 },
    { id: 'original', code: 'NEW', label: 'オリジナルブレンドを開発する', note: '味の方向を伺い、試作して決める', add: 15, setup: 30000 }
  ],
  grams: [
    { id: 'g10', label: '10g', note: '標準', add: 0 },
    { id: 'g12', label: '12g', note: 'しっかり濃いめ', add: 8 }
  ],
  colors: [
    { id: 'white', label: 'ホワイト' },
    { id: 'black', label: 'ブラック' },
    { id: 'kraft', label: 'クラフト' }
  ],
  packs: [
    { id: 'plain', label: '無地の袋', note: 'そのまま、または自店でシール貼り', add: 0, setup: 0, min: 100 },
    { id: 'label', label: 'ラベルシール貼り', note: 'データ入稿でOK。小ロット向き', add: 12, setup: 0, min: 100 },
    { id: 'print', label: 'オリジナル印刷の袋', note: '袋そのものに印刷。1,000袋から', add: 18, setup: 30000, min: 1000 }
  ],
  leadTime: 'デザイン確定から約3〜4週間'
};

/* ---------- 実際に使う値を決める ----------
   優先順位： ①管理画面で編集中の内容（このブラウザ内） → ②published.js → ③上の初期値 */
const FUK_SAVED = (() => { try { return JSON.parse(localStorage.getItem('fuk_admin_data')); } catch { return null; } })();
const OEM = (FUK_SAVED && FUK_SAVED.oem) || (window.FUK_PUBLISHED && window.FUK_PUBLISHED.oem) || DEFAULT_OEM;

/* ---------- 見積・注文の送信先 ----------
   空のままだと「デモモード」（送信内容をブラウザ内に保存するだけ）で動きます。
   本番では、依頼を受け取るAPIやフォームサービスのURLを入れてください。 */
const ENDPOINT = { oem: '' };
