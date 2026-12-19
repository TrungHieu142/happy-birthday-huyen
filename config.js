/*
 * ============================================================
 *  FILE CẤU HÌNH – chỉ cần sửa file này để đổi nội dung trang.
 *  Lưu ý: giữ nguyên dấu ngoặc kép "..." và dấu phẩy cuối dòng.
 * ============================================================
 */
window.BIRTHDAY_CONFIG = {
  // Tên em gái (hiện ở lời chào và tiêu đề trang)
  name: "Na",

  // Tuổi mới (số). Từ 1–10: vẽ đúng số nến; trên 10: dùng nến hình chữ số.
  age: 18,

  // Ngày sinh nhật (chỉ để hiển thị)
  birthday: "20/12/2026",

  // Dòng chữ lớn ở màn hình chào và dòng chữ trên dải ruy băng
  title: "Happy Birthday",
  ribbon: "Chúc mừng sinh nhật em!",

  // Người gửi – hiện ở chữ ký cuối thư
  sender: "Anh/Chị của em",

  // Cách xưng hô dùng trong tiêu đề "Điều ... muốn nói với em"
  senderPronoun: "anh/chị",

  // Lá thư tay (khoảng 120–180 từ). Xuống dòng bằng cách Enter bình thường.
  // Có thể viết {name} và {age}, trang sẽ tự thay bằng tên và tuổi ở trên.
  letter: `Gửi {name} – cô em gái đáng yêu nhất (và cũng ăn vặt nhiều nhất) nhà mình,

Mới ngày nào em còn giành remote TV với anh/chị, vậy mà hôm nay đã tròn {age} tuổi rồi. Nhanh thật đấy!

Cảm ơn em vì đã luôn là đứa em lém lỉnh, hay cười và thỉnh thoảng hơi "khó ở" – nhưng lúc nào cũng làm cả nhà vui. Cảm ơn em vì những ly trà sữa đi mua chung, những bức tranh vẽ mèo dán đầy góc phòng và cả những lần em kể chuyện trên trời dưới biển đến nửa đêm.

Tuổi mới, anh/chị chúc em luôn khỏe mạnh, học hành suôn sẻ, gặp toàn người tốt và đủ dũng cảm để theo đuổi những điều em thích. Nếu có lúc mệt mỏi, nhớ rằng nhà mình luôn ở đây, và anh/chị luôn đứng về phía em.

Thương em nhiều lắm. Sinh nhật vui vẻ nhé! 🎂`,

  // 3–5 điều muốn nói (mặt trước: tiêu đề ngắn, mặt sau: tối đa ~25 từ)
  wishes: [
    { icon: "🌷", front: "Em là niềm vui", back: "Nhà mình ồn ào và vui hơn hẳn từ khi có em. Cảm ơn em đã đến." },
    { icon: "💪", front: "Cứ mạnh dạn", back: "Thích gì thì cứ thử. Sai thì làm lại, đã có anh/chị chống lưng." },
    { icon: "🐱", front: "Đừng quên nghỉ ngơi", back: "Học vừa thôi, ngủ đủ giấc, ôm mèo nhiều vào. Sức khỏe là số một nha." },
    { icon: "🧋", front: "Một lời hứa", back: "Năm nay anh/chị bao trà sữa mỗi khi em được điểm cao. Thật đấy!" },
  ],

  // Ảnh kỷ niệm: bỏ ảnh vào thư mục images/ rồi khai báo ở đây.
  // Nếu chưa có ảnh, trang sẽ hiện khung minh họa thay thế.
  photos: [
    { src: "images/1.webp", caption: "Ngày đầu tiên đi học 🎒", emoji: "🎒" },
    { src: "images/2.webp", caption: "Chuyến đi biển năm ấy 🌊", emoji: "🌊" },
    { src: "images/3.webp", caption: "Bé mèo đầu tiên của em 🐱", emoji: "🐱" },
    { src: "images/4.webp", caption: "Sinh nhật năm ngoái 🎂", emoji: "🎂" },
  ],

  // Bài hát phát khi em thổi nến (video YouTube). Lấy mã video trong link:
  // youtube.com/watch?v=MÃ_Ở_ĐÂY. Để youtubeId: "" nếu không muốn phát nhạc.
  // start: giây bắt đầu phát (0 = từ đầu).
  song: {
    youtubeId: "Wu8NeFXaoOc",
    title: "Khúc hát mừng sinh nhật – Phan Đinh Tùng",
    start: 0,
  },

  // Nhạc nền: bỏ file mp3 vào thư mục music/ rồi ghi đường dẫn, ví dụ "music/birthday.mp3".
  // Để trống "" thì trang không có nhạc và nút nhạc tự ẩn.
  music: "",

  // Tin nhắn mẫu khi em bấm "Gửi lời cảm ơn"
  thankYouMessage: "Em cảm ơn anh/chị nhiều lắm! Trang web xinh quá, em thương anh/chị 💖",

  // (Tùy chọn) Link Messenger/Zalo của bạn, ví dụ "https://m.me/ten.cua.ban"
  // hoặc "https://zalo.me/0123456789". Để trống "" nếu không dùng.
  contactLink: "",
};
