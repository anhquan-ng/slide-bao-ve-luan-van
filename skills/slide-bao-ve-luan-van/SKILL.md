---
name: slide-bao-ve-luan-van
description: Làm slide PowerPoint (.pptx) thuyết trình hoặc bảo vệ từ luận văn, đồ án, báo cáo kỹ thuật hay bài báo có sẵn (LaTeX, Word, PDF), kèm lời nói trong ghi chú, trang dự phòng cho hỏi đáp và bước đối chiếu số liệu với bản gốc. Dùng khi người dùng nói "làm slide bảo vệ", "viết powerpoint từ luận văn", "slide báo cáo đồ án", "thuyết trình trước hội đồng", "thesis defense slides", hoặc nhờ sửa bộ slide như vậy (thiếu nội dung, nhìn giống AI, chưa đúng form, chưa xuyên suốt), kể cả khi họ không nhắc tên skill. Không dùng cho slide bán hàng, pitch deck hay slide không dựa trên một tài liệu kỹ thuật có sẵn.
---

# Slide bảo vệ luận văn

Skill này đúc kết từ một bộ slide bảo vệ thạc sĩ phải làm lại nhiều lần. Mỗi lần làm lại do một góp ý mà lẽ ra nên làm đúng ngay từ đầu:

| Góp ý của người dùng | Làm đúng ngay từ đầu |
|---|---|
| "quan trọng phải đầy đủ" | Mỗi chương đều có mặt, kèm công thức, thuật toán, tham số, bảng kết quả, hạn chế |
| "trình bày form đúng tiêu chuẩn nhất" | Tìm mẫu slide và quy định nhận diện của trường trước khi dựng |
| "làm cơ bản thôi, nhiều hiệu ứng nhìn giống AI" | Nền trắng, gạch đầu dòng, hình, bảng kẻ ngang. Không trang trí |
| "đừng ghi thừa kế X, hãy trình bày những gì cần thiết" | Giải thích phương pháp nền hoạt động ra sao, không chỉ ghi là dùng lại |
| "bỏ hầu như hết thông tin quan trọng" | Đơn giản là về hình thức. Nội dung chính vẫn nằm trên slide, không đẩy hết sang ghi chú hay trang dự phòng |
| "báo cáo phải xuyên suốt" | Câu hỏi nêu ở đầu bài phải được trả lời ở kết luận, dùng cùng tên gọi, cùng số thứ tự, cùng màu |

Nếu người dùng cho yêu cầu khác với bảng này thì theo người dùng.

## Quy trình

1. **Đọc hết tài liệu gốc** và các file hướng dẫn của dự án (CLAUDE.md, README). Ghi lại những điều dự án không cho nhắc tới, và vai trò của từng nguồn dữ liệu (ví dụ dữ liệu tham chiếu chỉ để đánh giá). Nói sai vai trò dữ liệu trước hội đồng là lỗi nặng.
2. **Tìm chuẩn hình thức**: mẫu slide của trường hoặc khoa, thời gian cho phép. Hỏi người dùng nếu không tìm được, nhưng vẫn làm tiếp với khung mặc định. Khi tìm trên mạng không đưa tên hay nội dung riêng của dự án vào câu tìm kiếm.
3. **Lập dàn ý** theo [references/noi-dung.md](references/noi-dung.md). Xác định mạch xuyên suốt trước khi viết trang nào. Sửa mạch khi đã có 40 trang tốn công hơn nhiều.
4. **Dựng slide** từ `assets/mau_bai.js` và thư viện `scripts/khung.js`. Hình thức và cách dùng thư viện ở [references/hinh-thuc.md](references/hinh-thuc.md).
5. **Kiểm tra** bằng `scripts/dung.py`, rồi xem ảnh của từng trang. Sửa hết lỗi mới gửi.
6. **Gửi file** kèm vài dòng: số trang, thời gian nói theo ghi chú, trang nên ẩn nếu thiếu giờ, điều chưa kiểm tra được (ví dụ chỉ xem bằng LibreOffice).

## Chuẩn bị thư mục

Để slide ở thư mục riêng, bên ngoài thư mục tài liệu gốc. Tài liệu gốc chỉ đọc. Hình cắt, công thức, mã nguồn đều nằm trong thư mục slide:

```
slide_baove/
├── bai.js            # nội dung và lời nói, sao từ assets/mau_bai.js
├── cong_thuc.txt     # tên<TAB>mã LaTeX, mỗi dòng một công thức
├── lenh.tex          # lệnh LaTeX riêng của tài liệu gốc (nếu có)
├── img/              # hình cắt từ tài liệu, logo, công thức
└── ten_file.pptx     # kết quả
```

Trong các lệnh dưới, `SK` là thư mục chứa file SKILL.md này.

```bash
python3 $SK/scripts/cong_thuc.py slide_baove          # công thức thành PNG trong suốt
python3 $SK/scripts/dung.py slide_baove --goc luanvan # dựng, kiểm tra, xuất ảnh vào slide_baove/xem/
```

`dung.py` dừng lại nếu file .pptx đã thay đổi kể từ lần dựng trước, vì có thể người dùng đã sửa tay trong PowerPoint. Khi đó đọc bản sửa, đưa thay đổi vào `bai.js`, rồi mới chạy lại với `--ghi-de`. Trước mỗi lần làm lại lớn theo góp ý, chạy `--luu ten_ban` để giữ bản cũ, vì người dùng có thể muốn quay lại.

Cần có: `node` với `pptxgenjs`, skill `pptx` (dùng `apply_theme.js`, `validate.py`, `soffice.py`), LibreOffice, `pdftoppm`, Python với `lxml` và `Pillow`. `dung.py` tự tìm và báo rõ phần nào thiếu.

## Kiểm tra trước khi gửi

`dung.py` in ra các mục sau. Đọc từng dòng, không chỉ nhìn dòng cuối:

- **Hợp lệ**: `validate.py` phải báo đạt.
- **Chữ chồng nhau, chữ chạm chân trang**: phải bằng 0.
- **Số không có trong tài liệu gốc**: mỗi số phải giải thích được (năm, số trang, số tự tính từ bảng). Số tự tính phải ghi rõ trên slide là tính từ bảng nào.
- **Số hình, bảng, mục**: được tra trong file `.aux` nếu thư mục gốc có bản LaTeX đã biên dịch. Không có `.aux` thì tự tra trong PDF. Script chỉ biết số có tồn tại, không biết số có đúng chỗ, nên vẫn phải đối chiếu các bảng chính bằng mắt.
- **Từ ngữ**: dấu hiệu văn AI, tên gọi không thống nhất.
- **Thời gian**: tốc độ nói từng trang và tổng thời gian.
- **Liên kết mục lục**: mỗi tên trỏ đúng trang.

Sau đó mở các ảnh `xem/tam_*.jpg` và xem hết. Máy không thấy được hình bị cắt sai, bảng xuống dòng xấu hay công thức quá nhỏ.

Rồi đọc lại riêng phần ghi chú từ đầu đến cuối như đang nghe nói. Chỗ nào chuyển ý đột ngột hoặc nhắc lại điều vừa nói thì sửa. Đọc thêm một lần, bỏ qua các trang đề nghị ẩn, để chắc rằng bài vẫn liền.

## Khi nhận góp ý

Góp ý thường rất ngắn. Nói lại cách hiểu trong một câu rồi làm luôn. Sửa toàn bộ bài theo góp ý đó, không chỉ trang được nhắc. Giữ các góp ý trước còn hiệu lực: khi được yêu cầu "đơn giản", lỗi dễ mắc là cắt luôn nội dung mà lần trước người dùng đã đòi phải đủ. Giữ nguyên số trang nếu có thể, vì người dùng có thể đã tập nói theo số trang cũ.
