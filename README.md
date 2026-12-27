# Skill làm slide bảo vệ luận văn

Skill cho Claude Code để làm slide PowerPoint bảo vệ từ luận văn, đồ án hoặc báo cáo có sẵn (LaTeX, Word, PDF). Kết quả là file .pptx sửa được, có lời nói trong ghi chú và trang dự phòng cho phần hỏi đáp.

## Có gì trong kho
- `SKILL.md`: quy trình làm việc và danh sách kiểm tra trước khi gửi
- `references/`: cách dựng nội dung xuyên suốt, hình thức slide và cách dùng thư viện
- `scripts/`: thư viện dựng slide, xuất công thức LaTeX, dựng và kiểm tra
- `assets/mau_bai.js`: bài mẫu, số trong đó là số giả

Tất cả nằm trong `skills/slide-bao-ve-luan-van/`.

## Cài đặt
Cần Claude Code có skill `pptx`, Node.js với `pptxgenjs`, LibreOffice, `poppler-utils`, Python 3 với `lxml` và `Pillow`. Công thức cần thêm TeX Live.

```bash
mkdir -p ~/.claude/skills
cp -r skills/slide-bao-ve-luan-van ~/.claude/skills/
```

## Sử dụng
Mở Claude Code ở dự án có luận văn rồi yêu cầu, ví dụ "làm slide bảo vệ từ luận văn trong thư mục luanvan".

Skill chưa được thử trọn vẹn trên một luận văn khác. Slide mới được xem bằng LibreOffice, nên hãy mở lại bằng PowerPoint trước buổi bảo vệ.
