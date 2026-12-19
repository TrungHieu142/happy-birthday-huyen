# 🎂 Trang chúc mừng sinh nhật

Trang web tĩnh (HTML/CSS/JS thuần), chạy trên GitHub Pages.

## Sửa nội dung
Mọi chữ trên trang nằm trong `config.js`, chia theo từng màn (mở quà, màn chào, thổi nến, kỷ niệm, lá thư, thẻ lật, phần kết).
Viết `{name}`, `{age}`, `{birthday}`, `{sender}` ở bất kỳ đâu để tự điền. Riêng mục `linkPreview` cần chép sang thẻ `og:` trong `index.html`.

## Thêm ảnh
1. Nén ảnh sang WebP, mỗi ảnh dưới 300KB (ví dụ dùng https://squoosh.app, chọn WebP, chất lượng 75, chiều rộng 1000px).
2. Đặt vào thư mục `images/` với tên `1.webp`, `2.webp`, ...
3. Khai báo trong mảng `photos` của `config.js`, kèm chú thích. Ảnh dọc tỉ lệ 4:5 là đẹp nhất.

## Bài hát khi thổi nến
Khi em bấm "Thổi nến" (hoặc chạm tắt hết nến), trang phát ẩn bài hát YouTube trong mục `song` của `config.js`,
nhỏ dần rồi tự tắt sau `duration` giây (mặc định 30). Đổi bài: thay `youtubeId` bằng mã sau `watch?v=` trong link YouTube.
Nếu video chặn nhúng thì trang bỏ qua nhạc.

## Thêm nhạc nền
Đặt file mp3 vào thư mục `music/` và ghi đường dẫn vào `music` trong `config.js`, ví dụ `"music/birthday.mp3"`.

## Ảnh xem trước khi gửi link
`og-cover.png` (1200×630) là ảnh hiện khi gửi link qua Messenger/Zalo.

## Nguồn hình
Đám mây `images/cloud-pink.svg` lấy từ [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) của Microsoft
(giấy phép MIT, xem `images/LICENSE-cloud.txt`), đã đổi màu sang hồng.

## Xem thử trên máy
```
python -m http.server 5500
```
Rồi mở http://localhost:5500
