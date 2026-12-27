// Mẫu bài bảo vệ: mỗi loại trang một ví dụ. Sao thành bai.js, thay toàn bộ nội dung trong ngoặc vuông và các số giả.
// Đề tài giả định: "Phương pháp A" cải tiến "Nền B". Số trong mẫu là số giả, chỉ để thấy bố cục.
const K = require(process.env.SK + '/scripts/khung.js')({
  tieuDe: '[Tên đề tài]', tacGia: '[Họ tên]', loai: 'Luận văn thạc sĩ',
  truong: ['[ĐẠI HỌC ...]', '[TRƯỜNG ...]', '[KHOA ...]'], // dòng cuối là khoa
  mauChinh: '1F3864', mauPhu: '2E75B6', // màu của trường
  // logo: 'logo.png', nen: 'nen.png',  // file trong img/
  mau: { nen: '2F6FA8', doiChung: '8A8F98', deXuat: 'C23B22' } }); // màu từng phương pháp, khớp hình của tài liệu gốc
const { X0, CW, mau, phan, moDau, camOn, S, txt, hd, cap, bl, box, seg, B, table, cot, duPhong, D, xong } = K;

moDau({ loai: 'LUẬN VĂN THẠC SĨ', ten: ['[Tên đề tài, dòng một]', '[dòng hai]'], thongtin: ['Học viên: [Họ tên]', 'Ngành: [Ngành]', 'Cán bộ hướng dẫn: [Học vị, họ tên]', '[Nơi, tháng năm]'],
  ghichu: `Kính thưa quý thầy cô trong Hội đồng, em là [họ tên]. Em xin trình bày luận văn [tên đề tài], do thầy [họ tên] hướng dẫn.

[Khoảng 20 giây.]` });

phan('Tổng quan', 'Chương 1. Tổng quan');
{ const s = S('Hiện tượng mở đầu và hai câu hỏi nghiên cứu', `
Trên chuỗi dài, sai số giảm rõ khi thêm khối đối chứng. Trên chuỗi ngắn, sai số lại tăng. Từ đó luận văn đặt ra hai câu hỏi.

[Khoảng 20 giây. Nguồn: Mục 1.1, Bảng 4.5.]`);
  [[X0, 'Chuỗi dài: nền B sai nhiều', [8.9, 0.4]], [6.83, 'Chuỗi ngắn: nền B đã chính xác', [0.04, 0.27]]].forEach(([x, t, v]) => { hd(s, t, x, 1.3);
    cot(s, ['Nền B', 'Đối chứng'], [{ name: 'Sai số (m)', values: v, mau: [mau.nen, mau.doiChung] }], x, 1.65, 6.0, 2.3, { moTa: t }); });
  cap(s, 'Sai số (m), hai biểu đồ dùng thang khác nhau. Bảng 4.5.', X0, 3.98, CW);
  [['Câu hỏi 1. [Câu hỏi thứ nhất]?', '[Vì sao khó: quá ít thì sao, quá nhiều thì sao.]'], ['Câu hỏi 2. [Câu hỏi thứ hai]?', '[Vì sao khó.]']].forEach(([a, b], i) => txt(s, [{ text: a, options: { bold: true, breakLine: true } }, { text: b }], X0 + i * 6.33, 4.8, 6.0, 1.3)); }

{ const s = S('Khoảng trống nghiên cứu và cách giải quyết', `
Luận văn xử lý các vấn đề này bằng ba nhóm thay đổi, đánh số 1, 2, 3. Em giữ cách đánh số này đến hết bài. Cột cuối là chỗ kiểm chứng trong phần thực nghiệm.

[Khoảng 20 giây. Nguồn: Mục 1.2.]`);
  table(s, [['Nhóm', 'Vấn đề', 'Cách xử lý', 'Kiểm chứng'], ['(1) [Tên nhóm]', '[Vấn đề]', '[Cách xử lý]', '[Phép thử]'], ['(2) [Tên nhóm]', '[Vấn đề]', '[Cách xử lý]', '[Phép thử]'], ['(3) [Tên nhóm]', '[Vấn đề]', '[Cách xử lý]', '[Phép thử]']], X0, 1.4, CW, [2.4, 3.9, 3.63, 2.4], { rowH: [0.45, 0.9, 0.9, 0.9], leftCols: 4 });
  bl(s, ['Nhóm (1) trả lời câu hỏi 1, nhóm (2) và (3) trả lời câu hỏi 2'], X0, 5.2, CW, 0.5); cap(s, 'Mục 1.2.', X0, 6.45, 8); }

phan('Phương pháp đề xuất', 'Chương 3. Phương pháp đề xuất');
{ const s = S('Sơ đồ hệ thống', `
Sang phần chính. Trên sơ đồ, ba khối viền đậm là ba nhóm đã nêu ở phần tổng quan.

[Khoảng 15 giây. Nguồn: Hình 3.1.]`);
  const k = (a, b) => [{ text: a, options: { bold: true, breakLine: true } }, { text: b }];
  box(s, k('Đầu vào', '[cảm biến, tần số]'), X0, 1.6, 2.6, 1.2); seg(s, 3.1, 2.2, 3.9, 2.2); box(s, k('Nền B', '[các bước chính]'), 3.9, 1.6, 3.6, 1.2, { xam: true }); seg(s, 7.5, 2.2, 8.4, 2.2); box(s, k('(1) [Tên nhóm]', '[việc chính]'), 8.4, 1.6, 4.43, 1.2, { dam: true });
  seg(s, 10.6, 2.8, 10.6, 3.8); box(s, k('(2) [Tên nhóm]', '[việc chính]'), 8.4, 3.8, 4.43, 1.2, { dam: true }); seg(s, 8.4, 4.4, 7.5, 4.4); box(s, k('(3) [Tên nhóm]', '[việc chính]'), 3.9, 3.8, 3.6, 1.2, { dam: true }); seg(s, 3.9, 4.4, 3.1, 4.4); box(s, k('Kết quả', '[đầu ra]'), X0, 3.8, 2.6, 1.2);
  cap(s, 'Hình 3.1.', X0, 6.45, 8); }

phan('Thực nghiệm', 'Chương 4. Thực nghiệm và đánh giá');
{ const s = S('Kết quả trên từng chuỗi', `
Đây là kết quả chính. Phương pháp A có sai số thấp nhất trên chuỗi dài. Trên chuỗi ngắn, sai số tăng nhẹ so với nền B.

[Khoảng 20 giây. Nguồn: Bảng 4.5.]`);
  table(s, [['Phương pháp', 'Chuỗi dài', 'Chuỗi ngắn', 'Trung bình'], ['Nền B', '8,90', B('0,04'), '4,47'], ['Đối chứng', '0,40', '0,27', '0,34'], ['Phương pháp A', B('0,21'), '0,05', B('0,13')]], X0, 1.4, 8.1, [3.0, 1.7, 1.7, 1.7], { fontSize: 18, rowH: 0.5 });
  cap(s, 'Sai số (m). Chữ đậm: giá trị nhỏ nhất của cột. Bảng 4.5.', X0, 3.55, 8.1);
  bl(s, ['Chuỗi dài: [nhận xét có số]', 'Câu hỏi 2, chuỗi ngắn: [nói thẳng chỗ phương pháp không có lợi]', '[Giới hạn của phép đánh giá]'], X0, 4.1, CW, 1.6); }

phan('Kết luận', 'Chương 5. Kết luận và hướng phát triển');
{ const s = S('Kết luận: trả lời các vấn đề đặt ra', `
Em quay lại các câu hỏi đặt ra ở đầu bài và trả lời từng câu bằng kết quả đo được.

[Khoảng 10 giây. Nguồn: Mục 5.1.]`);
  table(s, [['Đặt ra ở đầu bài', 'Cách xử lý', 'Kết quả'], ['Câu hỏi 1. [Câu hỏi thứ nhất]?', '(1) [Cách xử lý]', '[Số đo được, phạm vi kiểm tra]'], ['Câu hỏi 2. [Câu hỏi thứ hai]?', '(2) [Cách xử lý]', '[Số đo được]'], ['[Vấn đề còn lại]', '(3) [Cách xử lý]', '[Số đo được]']], X0, 1.4, CW, [4.0, 4.2, 4.13], { rowH: [0.45, 0.65, 0.65, 0.65], leftCols: 3 });
  bl(s, ['[Kết quả trung bình trên từng bộ dữ liệu]', '[Khi nào phương pháp có lợi, khi nào không]'], X0, 4.4, CW, 1.2); }

camOn({ ten: ['Em xin chân thành cảm ơn', 'quý thầy cô đã lắng nghe'], ghichu: `Phần trình bày của em đến đây là hết. Em xin cảm ơn quý thầy cô và mong nhận được câu hỏi, góp ý của Hội đồng.

[Khoảng 10 giây. Các trang sau dùng cho phần hỏi đáp.]` });

duPhong();
{ const s = D('Phương pháp', 'Bảng tham số đầy đủ', 'Tham số của phương pháp A', `
Dùng khi Hội đồng hỏi về cách chọn tham số.

[Nguồn: Bảng 3.5.]`);
  table(s, [['Tham số', 'Giá trị', 'Cách chọn'], ['[Tham số]', '[giá trị, đơn vị]', '[lý do]']], X0, 1.4, CW, [4.0, 3.0, 5.33], { leftCols: 3 }); }
{ const s = D('Tài liệu', 'Tài liệu tham khảo', 'Tài liệu tham khảo chính', `
Số thứ tự giữ theo luận văn để tiện tra cứu.`);
  txt(s, '[1] [Tác giả, tên bài, nơi đăng, năm.]', X0, 1.4, CW, 0.5); }
xong();
