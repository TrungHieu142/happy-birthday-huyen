/*
 * ================================================================
 *  NỘI DUNG TRANG – mọi chữ hiện trên trang đều nằm trong file này.
 *
 *  Cách sửa: chỉ đổi chữ bên trong dấu "..." hoặc `...`.
 *  Giữ nguyên tên mục bên trái dấu hai chấm và dấu phẩy cuối dòng.
 *
 *  Chữ tự thay: viết {name}, {age}, {birthday}, {sender} ở bất kỳ đâu,
 *  trang sẽ thay bằng tên, tuổi, ngày sinh, người gửi ở mục 1.
 * ================================================================
 */
window.BIRTHDAY_CONFIG = {
  /* ---------- 1. THÔNG TIN CHÍNH ---------- */
  name: "Huyền",                    // tên em gái
  age: 20,                          // tuổi mới (chỉ ghi số)
  birthday: "19/12/2006",           // ngày sinh nhật
  sender: "Anh/Chị của em",         // người gửi
  pageTitle: "Chúc mừng sinh nhật Em Toi 🎂",   // chữ trên tab trình duyệt

  /* ---------- 2. MÀN MỞ QUÀ ---------- */
  gift: {
    eyebrow: "Chúc mừng xinh nhật",
    hint: "Chạm để mở quà 🎁",
    opened: "Món quà là… 💝",
  },

  /* ---------- 3. MÀN CHÀO ---------- */
  greeting: {
    title: "Happy Birthday",
    ribbon: "Chúc mừng sinh nhật!",
    ageChip: "🎂  Tuổi {age} nổ bùm ",
    scrollCue: "Cuộn xuống ↓",
  },

  /* ---------- 4. THỔI NẾN ---------- */
  cake: {
    title: "Ước một điều đi nào",
    subtitle: "Nhắm mắt, ước thầm, rồi chạm vào từng ngọn nến để thổi tắt.",
    blowButton: "Thổi nến 🌬️",
    micButton: "🎤 Thổi thật",
    micListening: "🎤 Đang nghe… thổi mạnh vào micro",
    micError: "Không mở được micro, em chạm vào nến cũng được nhé!",
    done: "Điều ước đã được gửi đi ✨",
    afterSubtitle: "Giờ thì cùng xem lại vài kỷ niệm nhé!",
  },

  // Bài hát phát khi thổi nến (YouTube). youtubeId là đoạn sau "watch?v=" trong link.
  // start: giây bắt đầu; duration: phát bao nhiêu giây rồi tự tắt. youtubeId: "" để tắt nhạc.
  song: {
    youtubeId: "Wu8NeFXaoOc",
    start: 0,
    duration: 30,
  },

  /* ---------- 5. KỶ NIỆM ---------- */
  memories: {
    title: "Em của của quá khứ",
    subtitle: "Vuốt sang để xem, chạm để phóng to.",
  },
  // Ảnh: bỏ vào thư mục images/. Chưa có ảnh thì trang hiện biểu tượng emoji thay thế.
  photos: [
    { src: "images/1.webp", caption: "Ngày đầu tiên đi học 🎒", emoji: "🎒" },
    { src: "images/2.webp", caption: "Chuyến đi biển năm ấy 🌊", emoji: "🌊" },
    { src: "images/3.webp", caption: "Bé mèo đầu tiên của em 🐱", emoji: "🐱" },
    { src: "images/4.webp", caption: "Sinh nhật năm ngoái 🎂", emoji: "🎂" },
  ],

  /* ---------- 6. LÁ THƯ ---------- */
  letter: {
    title: "Đôi lời muốn nói hẹ hẹ 💌",
    hint: "Chạm để mở thư",
    skipButton: "Hiện hết",
    signature: "– {sender} –",
    // Nội dung thư: xuống dòng bằng Enter bình thường.
    body: `Chúc chúc –
Chúc sinh nhật vui vẻ nghen
Chúc em tuổi mới thêm nhiều niềm vui mới và ngày càng học giỏi xinh đẹp nhen :)))
 Sinh nhật vui vẻ ! 🎂`,
  },

  /* ---------- 7. THẺ LẬT "ĐIỀU MUỐN NÓI" ---------- */
  wishesTitle: "Điều anh/chị muốn nói với em",
  flipHint: "👆 Chạm để lật",
  // front: mặt trước (ngắn) – back: mặt sau (tối đa ~25 chữ)
  wishes: [
    { icon: "🌷", front: "Em là niềm vui", back: "Nhà mình ồn ào và vui hơn hẳn từ khi có em. Cảm ơn em đã đến." },
    { icon: "💪", front: "Cứ mạnh dạn", back: "Thích gì thì cứ thử. Sai thì làm lại, đã có anh/chị chống lưng." },
    { icon: "🐱", front: "Đừng quên nghỉ ngơi", back: "Học vừa thôi, ngủ đủ giấc, ôm mèo nhiều vào. Sức khỏe là số một nha." },
    { icon: "🧋", front: "Một lời hứa", back: "Năm nay anh/chị bao trà sữa mỗi khi em được điểm cao. Thật đấy!" },
  ],

  /* ---------- 8. PHẦN KẾT ---------- */
  ending: {
    title: "Sinh nhật vui vẻ nhé!",
    // signature: dòng chữ ký dưới "Sinh nhật vui vẻ nhé!" – để trống thì không hiện
    signature: "",
    thanksButton: "Gửi lời cảm ơn 💌",
    replayButton: "Xem lại từ đầu ↺",
    // Tin nhắn em gửi lại khi bấm "Gửi lời cảm ơn", và thông báo sau khi chép
    thankYouMessage: "Thén kiu💖",
    copiedToast: "Đã sao chép lời cảm ơn, dán vào tin nhắn nhé 💌",
    // (Tùy chọn) link Messenger/Zalo của bạn, ví dụ "https://m.me/ten.cua.ban"
    contactLink: "",
  },

  /* ---------- 9. XEM TRƯỚC KHI GỬI LINK (Messenger/Zalo) ----------
     Phần này không tự đổi trên trang: khi bạn sửa, báo Claude để cập nhật vào index.html. */
  linkPreview: {
    title: "🎁 Quà!",
    description: "Chạm để mở quà nhé 💖",
  },

  /* ---------- 10. NHẠC NỀN (tùy chọn) ----------
     Bỏ file mp3 vào thư mục music/ rồi ghi đường dẫn, ví dụ "music/birthday.mp3". */
  music: "",
};
