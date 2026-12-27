# Hình thức và thư viện dựng slide

## Mục lục
1. Kiểu trình bày
2. Khung theo trường
3. Dùng khung.js
4. Hình và công thức
5. Lỗi hay gặp

## 1. Kiểu trình bày

Kiểu mặc định là kiểu slide học thuật thông thường:

- Khổ 16:9, nền trắng, một font (Arial), tiêu đề 28 pt một màu đậm của trường.
- Chữ thân 18 pt, bảng 16 đến 18 pt (thấp nhất 14 pt cho bảng số dài), chú thích 14 pt. Trang dự phòng có thể nhỏ hơn 2 pt.
- Bảng chỉ có đường kẻ ngang, hàng đầu in đậm, số canh phải.
- Chữ đậm để đánh dấu giá trị tốt nhất trong bảng và đề mục nhỏ trong trang.
- Chân trang ghi tên chương và số trang.

Không dùng: ô màu bo góc, số to nổi bật giữa trang, số trong hình tròn, biểu tượng, dải màu, bóng đổ, nền chuyển màu, hiệu ứng chuyển trang, trang chỉ có tên chương. Người dùng gọi những thứ này là "nhìn giống AI". Hướng dẫn thiết kế chung của skill `pptx` khuyên dùng một số thứ trong đó; với slide bảo vệ thì bỏ qua phần ấy.

Biểu đồ dùng biểu đồ thật của PowerPoint để người dùng sửa được. Hai biểu đồ cạnh nhau khác thang thì ghi rõ trong chú thích.

## 2. Khung theo trường

Tìm bộ nhận diện hoặc mẫu PowerPoint của trường, lấy màu, vị trí logo, thứ tự tên trường và khoa. Điền vào `caiDat` ở đầu `bai.js`. Ví dụ đã dùng cho Trường Đại học Bách khoa, ĐHQG-HCM: màu `032B91` và `1488DB`, logo ở giữa phía trên trang mở đầu, họa tiết tam giác chỉ ở trang mở đầu và trang cảm ơn (`python3 $SK/scripts/nen_tam_giac.py slide_baove/img/nen.png`). Kiểm tra lại bản mới nhất của trường, và nói với người dùng nếu chưa xác nhận được mẫu riêng của khoa.

## 3. Dùng khung.js

`bai.js` gọi `require(process.env.SK + '/scripts/khung.js')(caiDat)` và nhận các hàm sau. Đơn vị là inch, trang 13,33 × 7,5. Vùng nội dung từ `X0 = 0.5` đến `X1 = 12.83`, từ y khoảng 1,35 đến 6,85.

| Hàm | Việc |
|---|---|
| `moDau({ loai, ten: [dòng], thongtin: [dòng], ghichu })` | Trang mở đầu |
| `phan(ten, chuong)` | Mở phần mới; `chuong` hiện ở chân trang |
| `S(tieude, ghichu)` | Trang nội dung, trả về `s` |
| `hd(s, chữ, x, y, w)` | Đề mục nhỏ trong trang |
| `bl(s, [ý], x, y, w, h, { num, sau })` | Gạch đầu dòng hoặc đánh số |
| `txt(s, chữ, x, y, w, h, o)` | Khối chữ thường |
| `cap(s, chữ, x, y, w)` | Chú thích, nguồn |
| `table(s, hàng, x, y, w, [độ rộng cột], { rowH, fontSize, leftCols })` | Bảng, hàng đầu là tiêu đề |
| `B(chữ)` | Ô in đậm |
| `fit(s, file, x, y, w, moTa)` | Hình theo chiều rộng, tự giữ tỉ lệ; trả về chiều cao |
| `ctg(s, file, x, y, h, moTa)` | Công thức theo chiều cao; trả về chiều rộng |
| `cot(s, nhãn, [{ name, values, mau }], x, y, w, h, { dec, moTa })` | Biểu đồ cột; một dãy có thể cho `mau` là danh sách màu theo cột |
| `duong(s, nhãn, [{ name, values, mau }], x, y, w, h, o)` | Biểu đồ đường |
| `box`, `seg` | Ô và mũi tên cho sơ đồ khối |
| `camOn({ ten, thongtin, ghichu })` | Trang cảm ơn |
| `duPhong(tieude)` | Bắt đầu phần dự phòng, tạo trang mục lục |
| `D(nhóm, tên, tiêu đề, ghi chú)` | Trang dự phòng, tự vào mục lục |
| `xong()` | Điền mục lục, ghi file |

Màu của từng phương pháp khai báo một lần trong `caiDat.mau` rồi dùng `mau.ten` ở mọi biểu đồ.

## 4. Hình và công thức

- Lấy hình gốc trong thư mục hình của tài liệu. Hình chỉ có trong PDF thì dùng `pdftoppm -r 300`. Cắt bằng Pillow, chỉ ghi vào `img/` của slide.
- Hình nhiều ô thì cắt lấy ô cần nói. Chữ trong hình phải đọc được khi chiếu. Nếu quá nhỏ, cắt bỏ nhãn và viết lại bằng chữ trên slide.
- Nén ảnh rộng quá 2000 px, lưu ảnh chụp dạng JPG, để file dưới khoảng 25 MB.
- Mỗi hình có mô tả (`moTa`).
- Công thức xuất từ LaTeX bằng `cong_thuc.py`, chép đúng ký hiệu trong tài liệu gốc. Giải thích ký hiệu ngay trên trang.

## 5. Lỗi hay gặp

- Câu dài hơn khoảng 110 ký tự ở cỡ 18 sẽ xuống dòng khi rộng hết trang. Thêm một ý vào danh sách thường làm chữ chạm chân trang.
- Bảng cao hơn dự kiến khi chữ trong ô xuống dòng, đè lên chú thích bên dưới. Tính chiều cao theo số dòng: khoảng 0,27 inch mỗi dòng ở cỡ 16, 0,30 ở cỡ 18.
- Nhãn số trên biểu đồ theo ngôn ngữ của máy chiếu. `nhan_phay.py` (gọi trong `dung.py`) ghi cứng dấu phẩy.
- Màu trong pptxgenjs viết không có dấu `#`.
- LibreOffice hiển thị gần giống nhưng không hệt PowerPoint. Nhắc người dùng mở thử bằng PowerPoint trước buổi bảo vệ.
