// Thư viện dựng slide bảo vệ kiểu cơ bản. Cách dùng: references/hinh-thuc.md
const fs = require('fs'), path = require('path');
const pptxgen = require('pptxgenjs');
const { applyTheme } = require(process.env.PPTX_SKILL + '/scripts/apply_theme.js');

function kichThuoc(f) { // [rộng, cao] của PNG hoặc JPEG
  const b = fs.readFileSync(f);
  if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b[0] === 0xff && b[1] === 0xd8) for (let i = 2; i < b.length;) {
    if (b[i] !== 0xff) { i++; continue; }
    const m = b[i + 1]; if (m === 0xff) { i++; continue; }
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + b.readUInt16BE(i + 2);
  }
  throw new Error('Chỉ nhận PNG hoặc JPEG: ' + f);
}

module.exports = (cd) => {
  const OUT = process.argv[2], DIR = path.dirname(path.resolve(process.argv[1])), IMG = path.join(DIR, 'img');
  const chinh = cd.mauChinh || '1F3864', phu = cd.mauPhu || '2E75B6', font = cd.font || 'Arial';
  const THEME = { name: cd.tenTheme || 'Bao ve', headFontFace: font, bodyFontFace: font, colors: { dk1: '1A1A1A', lt1: 'FFFFFF', dk2: chinh, lt2: 'F2F2F2',
    accent1: chinh, accent2: phu, accent3: '4F8058', accent4: 'A07C3A', accent5: '6B6F76', accent6: '2F6FA8', hlink: '2F6FA8', folHlink: '6B7587' } };
  const pres = new pptxgen(); pres.layout = 'LAYOUT_WIDE'; pres.theme = { headFontFace: font, bodyFontFace: font };
  pres.title = cd.tieuDe; pres.author = cd.tacGia; pres.subject = cd.loai || 'Luận văn'; pres.lang = cd.ngonNgu || 'vi-VN';
  const C = pres.SchemeColor, T = C.text1, NAVY = C.text2, W = C.background1, GREY = C.accent5, X0 = 0.5, X1 = 12.83, CW = X1 - X0;
  const mau = cd.mau || {}, H = f => path.join(IMG, f), tiLe = f => { const [w, h] = kichThuoc(H(f)); return w / h; };
  let nid = 0, sec, chuong = '', master = 'Nội dung', nSlide = 0, IDX = null, sMuc = null;
  let co = { chu: 18, chuThich: 14, truc: 16, nhan: 18, bang: 16, ...(cd.co || {}) }; const DP = [];

  // ---------- khung trang ----------
  const ph = (name, type, o) => ({ placeholder: { options: { name, type, margin: 0, ...o }, text: '' } });
  const truong = (cd.truong || []).map((t, i, a) => ({ text: { text: t, options: { x: 2.17, y: 7.19 - 0.28 * (a.length - i), w: 9.0, h: 0.28, margin: 0, fontSize: 14, bold: i < a.length - 1, color: NAVY, align: 'center', valign: 'middle' } } }));
  const nen = cd.nen ? { path: H(cd.nen) } : { color: 'FFFFFF' };
  const logo = (x, y, h) => cd.logo ? [{ image: { path: H(cd.logo), x: x === 'giua' ? 6.667 - h * tiLe(cd.logo) / 2 : x - h * tiLe(cd.logo), y, w: h * tiLe(cd.logo), h } }] : [];
  pres.defineSlideMaster({ title: 'Trang mở đầu', background: nen, objects: [...logo('giua', 0.35, 1.0),
    ph('loai', 'body', { x: 3.0, y: 1.62, w: 7.33, h: 0.4, fontSize: 20, bold: true, color: NAVY, align: 'center', valign: 'middle' }),
    ph('title', 'title', { x: 2.45, y: 2.15, w: 8.43, h: 1.75, fontSize: 27, bold: true, color: NAVY, align: 'center', valign: 'middle' }),
    ph('thongtin', 'body', { x: 3.0, y: 4.2, w: 7.33, h: 1.7, fontSize: 18, color: T, align: 'center', valign: 'top' }), ...truong] });
  for (const title of ['Nội dung', 'Dự phòng']) pres.defineSlideMaster({ title, background: { color: 'FFFFFF' }, objects: [
    ph('title', 'title', { x: X0, y: 0.32, w: 11.35, h: 0.95, fontSize: 28, bold: true, color: NAVY, align: 'left', valign: 'top' }), ...logo(X1, 0.33, 0.7),
    ph('chuong', 'body', { x: X0, y: 6.98, w: 9, h: 0.3, fontSize: 12, color: GREY, align: 'left', valign: 'middle' })], slideNumber: { x: 12.03, y: 6.98, w: 0.8, h: 0.3, fontSize: 14, color: GREY, align: 'right', margin: 0 } });
  pres.defineSlideMaster({ title: 'Trang kết thúc', background: nen, objects: [...logo('giua', 0.35, 1.0),
    ph('title', 'title', { x: 2.4, y: 2.3, w: 8.53, h: 1.5, fontSize: 36, bold: true, color: NAVY, align: 'center', valign: 'middle' }),
    ph('thongtin', 'body', { x: 3.0, y: 4.2, w: 7.33, h: 1.0, fontSize: 20, color: T, align: 'center', valign: 'top' }), ...truong] });

  // ---------- không tách số khỏi đơn vị khi xuống dòng ----------
  const DV = cd.donVi || 'rad²|m²|km|cm|mm|m|s|ms|Hz|kHz|GB|MB|phút|giây|nhân|%';
  const reDV = new RegExp('(\\d) (' + DV + ')(?![\\wÀ-ỹ])', 'g');
  const NB = t => typeof t === 'string' ? t.replace(reDV, '$1\u00A0$2').replace(/ ([=<>×≈]) (?=[\d−])/g, '\u00A0$1\u00A0') : Array.isArray(t) ? t.map(NB) : t && typeof t === 'object' && 'text' in t ? { ...t, text: NB(t.text) } : t;
  const trang = masterName => { nSlide++; const s = pres.addSlide({ masterName, sectionTitle: sec }), a = s.addText.bind(s), b = s.addTable.bind(s); s.addText = (t, p) => a(NB(t), p); s.addTable = (r, p) => b(r.map(NB), p); return s; };
  const dong = L => L.map((text, i) => ({ text, options: i ? { softBreakBefore: true } : {} }));
  const doan = L => L.map((text, i) => ({ text, options: { breakLine: i < L.length - 1 } }));

  // ---------- phần và trang ----------
  const phan = (ten, ch) => { sec = ten; chuong = ch || ten; pres.addSection({ title: ten }); };
  const moDau = o => { phan('Mở đầu'); const s = trang('Trang mở đầu'); s.addText(dong(o.ten), { placeholder: 'title' }); s.addText(o.loai, { placeholder: 'loai' }); s.addText(doan(o.thongtin), { placeholder: 'thongtin', paraSpaceAfter: 4 }); s.addNotes(o.ghichu.trim()); return s; };
  const camOn = o => { const s = trang('Trang kết thúc'); s.addText(dong(o.ten), { placeholder: 'title' }); s.addText(doan(o.thongtin || [' ']), { placeholder: 'thongtin' }); s.addNotes(o.ghichu.trim()); return s; };
  const S = (title, notes) => { const s = trang(master); s.addText(title, { placeholder: 'title' });
    s.addText(IDX && s !== sMuc && nSlide > IDX ? [{ text: chuong + '. ' }, { text: 'Về mục lục', options: { hyperlink: { slide: IDX, tooltip: 'Về mục lục trang dự phòng' } } }] : chuong, { placeholder: 'chuong' }); s.addNotes((notes || '').trim()); return s; };

  // ---------- thành phần ----------
  const txt = (s, t, x, y, w, h, o = {}) => s.addText(t, { isTextBox: true, x, y, w, h, margin: 0, fontSize: co.chu, color: T, valign: 'top', align: 'left', objectName: 'Chữ ' + (++nid), ...o });
  const hd = (s, t, x, y, w = 6, o = {}) => txt(s, t, x, y, w, 0.36, { bold: true, ...o });
  const cap = (s, t, x, y, w, o = {}) => txt(s, t, x, y, w, 0.32, { fontSize: co.chuThich, color: GREY, ...o });
  const bl = (s, L, x, y, w, h, o = {}) => s.addText(L.map((t, i) => ({ text: t, options: { bullet: o.num ? { type: 'number', indent: 26 } : { indent: 18 }, breakLine: i < L.length - 1 } })),
    { isTextBox: true, x, y, w, h, margin: 0, fontSize: o.fontSize || co.chu, color: T, align: 'left', valign: 'top', paraSpaceAfter: o.sau ?? 6, objectName: 'Danh sách ' + (++nid) });
  const box = (s, t, x, y, w, h, o = {}) => s.addText(t, { shape: pres.ShapeType.rect, x, y, w, h, margin: 5, fontSize: co.bang, color: T, align: 'center', valign: 'middle', fill: { color: o.xam ? C.background2 : W }, line: { color: T, width: o.dam ? 2 : 1 }, objectName: 'Khối ' + (++nid) });
  const seg = (s, x1, y1, x2, y2, o = {}) => s.addShape(pres.ShapeType.line, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1), flipH: x2 < x1, flipV: y2 < y1,
    line: { color: T, width: o.width || 1.25, dashType: o.dash ? 'dash' : 'solid', endArrowType: o.arrow === false ? undefined : 'triangle' }, objectName: 'Mũi tên ' + (++nid) });
  const img = (s, f, x, y, w, h, moTa) => s.addImage({ path: H(f), x, y, w, h, altText: moTa, objectName: 'Hình ' + f.replace(/\..*/, '') });
  const fit = (s, f, x, y, w, moTa) => { const h = w / tiLe(f); img(s, f, x, y, w, h, moTa); return h; };
  const ctg = (s, f, x, y, h, moTa) => { const w = h * tiLe(f); img(s, f, x, y, w, h, moTa); return w; };
  const B = (text, o = {}) => ({ text, options: { bold: true, ...o } });
  const table = (s, rows, x, y, w, colW, o = {}) => { const last = rows.length - 1, rh = o.rowH || 0.42, ke = (color, pt) => ({ type: 'solid', color, pt }), ko = { type: 'none' };
    if (Math.abs(colW.reduce((a, b) => a + b, 0) - w) > 0.02) throw new Error('Tổng độ rộng cột khác ' + w + ': ' + rows[0].map(c => c.text || c).join(' | '));
    s.addTable(rows.map((r, i) => r.map((c, j) => { const cell = typeof c === 'object' ? c : { text: c }, dau = i === 0;
      return { text: cell.text, options: { fontSize: o.fontSize || co.bang, color: T, bold: dau, align: j < (o.leftCols ?? 1) ? 'left' : (o.align || 'right'), valign: 'middle', margin: [0.03, 0.1, 0.03, 0.1],
        border: [dau ? ke('1A1A1A', 1.25) : ko, ko, ke(dau || i === last ? '1A1A1A' : 'D0D0D0', i === last ? 1.25 : 0.75), ko], ...(cell.options || {}) } }; })),
      { x, y, w, colW, rowH: Array.isArray(rh) ? rh : rows.map(() => rh), objectName: 'Bảng ' + (++nid) }); };
  const F = '+mn-lt', bieuDo = o => ({ catAxisLabelFontFace: F, valAxisLabelFontFace: F, dataLabelFontFace: F, legendFontFace: F, catAxisLabelColor: T, valAxisLabelColor: T, dataLabelColor: T, legendColor: T,
    catAxisLabelFontSize: co.truc, valAxisLabelFontSize: co.truc, dataLabelFontSize: co.nhan, legendFontSize: co.truc, catAxisLineColor: GREY, catGridLine: { style: 'none' }, valAxisMinVal: 0, altText: o.moTa || '', objectName: 'Biểu đồ ' + (++nid) });
  const cot = (s, nhan, D, x, y, w, h, o = {}) => { const { dec = 2, moTa, ...r } = o;
    s.addChart(pres.ChartType.bar, D.map(d => ({ name: d.name, labels: nhan, values: d.values })), { ...bieuDo(o), x, y, w, h, barDir: 'col', barGrouping: 'clustered', barGapWidthPct: 70, valAxisHidden: true, valGridLine: { style: 'none' }, showValue: true, dataLabelPosition: 'outEnd', dataLabelFormatCode: dec ? '0.' + '0'.repeat(dec) : '0',
      chartColors: D.length === 1 ? [].concat(D[0].mau || phu) : D.map(d => d.mau), showLegend: D.length > 1, legendPos: 'b', ...r }); };
  const duong = (s, nhan, D, x, y, w, h, o = {}) => { const { moTa, ...r } = o;
    s.addChart(pres.ChartType.line, D.map(d => ({ name: d.name, labels: nhan, values: d.values })), { ...bieuDo(o), x, y, w, h, lineSize: 2.5, lineDataSymbol: 'none', valGridLine: { color: 'D9D9D9', size: 0.75 }, chartColors: D.map(d => d.mau), showLegend: true, legendPos: 'b', ...r }); };

  // ---------- phần dự phòng ----------
  const duPhong = (tieuDe = 'Mục lục trang dự phòng cho phần hỏi đáp') => { phan('Dự phòng', 'Trang dự phòng'); master = 'Dự phòng'; IDX = nSlide + 1;
    sMuc = S(tieuDe, 'Bấm vào tên trang để mở, bấm "Về mục lục" ở cuối trang để quay lại. Khi trình chiếu có thể gõ số trang rồi nhấn Enter.');
    co = { chu: 16, chuThich: 12, truc: 13, nhan: 14, bang: 14, ...(cd.coDuPhong || {}) }; };
  const D = (nhom, ten, tieuDe, ghiChu) => { if (!IDX) throw new Error('Gọi duPhong() trước D()'); DP.push([nhom, ten, nSlide + 1]); return S(tieuDe, ghiChu); };
  const xong = () => { if (!OUT) throw new Error('Thiếu đường dẫn file .pptx');
    if (sMuc) { const nhom = [...new Set(DP.map(d => d[0]))], cao = g => 0.56 + 0.31 * DP.filter(d => d[0] === g).length, tong = nhom.reduce((a, g) => a + cao(g), 0), cw = 3.977; let k = 0, y = 1.35;
      for (const g of nhom) { if (y > 1.35 && (y + cao(g) > 6.85 || y - 1.35 >= tong / 3) && k < 2) { k++; y = 1.35; } if (y + cao(g) > 6.95) console.error('CẢNH BÁO: mục lục dự phòng quá dài ở nhóm ' + g);
        const x = X0 + k * 4.177; txt(sMuc, g, x, y, cw, 0.35, { bold: true, color: NAVY }); y += 0.38;
        for (const [, t, n] of DP.filter(d => d[0] === g)) { txt(sMuc, String(n), x, y, 0.42, 0.3, { fontSize: 14, color: GREY }); txt(sMuc, [{ text: t, options: { hyperlink: { slide: n, tooltip: 'Trang ' + n } } }], x + 0.42, y, cw - 0.42, 0.3, { fontSize: 14 }); y += 0.31; } y += 0.18; } }
    return pres.writeFile({ fileName: OUT }).then(() => applyTheme(OUT, THEME)).then(() => console.log('đã ghi', OUT, nSlide, 'trang')).catch(e => { console.error(e); process.exit(1); }); };
  return { pres, C, T, NAVY, GREY, W, X0, X1, CW, mau, tiLe, phan, moDau, camOn, S, txt, hd, cap, bl, box, seg, img, fit, ctg, B, table, cot, duong, duPhong, D, xong };
};
