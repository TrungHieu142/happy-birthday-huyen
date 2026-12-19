# 🎂 Trang chúc mừng sinh nhật

Trang web tĩnh (HTML/CSS/JS thuần), chạy trên GitHub Pages.

## Sửa nội dung
Mở file `config.js`, sửa tên, tuổi, ngày sinh, lời chúc, các thẻ "điều muốn nói", ảnh và nhạc.
Trong lá thư có thể viết `{name}` và `{age}` để tự điền tên và tuổi.

## Thêm ảnh
1. Nén ảnh sang WebP, mỗi ảnh dưới 300KB (ví dụ dùng https://squoosh.app, chọn WebP, chất lượng 75, chiều rộng 1000px).
2. Đặt vào thư mục `images/` với tên `1.webp`, `2.webp`, ...
3. Khai báo trong mảng `photos` của `config.js`, kèm chú thích. Ảnh dọc tỉ lệ 4:5 là đẹp nhất.

## Bài hát khi thổi nến
Khi em bấm "Thổi nến" (hoặc chạm tắt hết nến), trang phát bài hát YouTube khai báo trong mục `song` của `config.js`
qua trình phát nhúng của YouTube. Đổi bài: thay `youtubeId` bằng mã sau `watch?v=` trong link YouTube.
Nếu video chặn nhúng, trang sẽ báo và mở YouTube để nghe.

## Thêm nhạc nền
Đặt file mp3 vào thư mục `music/` và ghi đường dẫn vào `music` trong `config.js`, ví dụ `"music/birthday.mp3"`.

## Ảnh xem trước khi gửi link
`og-cover.png` (1200×630) là ảnh hiện khi gửi link qua Messenger/Zalo.

## Xem thử trên máy
```
python -m http.server 5500
```
Rồi mở http://localhost:5500
