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
  name: "Na",                       // tên em gái
  age: 18,                          // tuổi mới (chỉ ghi số)
  birthday: "20/12/2026",           // ngày sinh nhật
  sender: "Anh/Chị của em",         // người gửi
  pageTitle: "Chúc mừng sinh nhật {name} 🎂",   // chữ trên tab trình duyệt

  /* ---------- 2. MÀN MỞ QUÀ ---------- */
  gift: {
    eyebrow: "Một món quà nhỏ dành cho",
    hint: "Chạm để mở quà 🎁",
    opened: "Món quà là… 💝",
  },

  /* ---------- 3. MÀN CHÀO ---------- */
  greeting: {
    title: "Happy Birthday",
    ribbon: "Chúc mừng sinh nhật em!",
    ageChip: "🎂 Tròn {age} tuổi · {birthday}",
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
    title: "Những ngày đã qua",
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
    title: "Có thư cho em 💌",
    hint: "Chạm để mở thư",
    skipButton: "Hiện hết",
    signature: "– {sender} –",
    // Nội dung thư: xuống dòng bằng Enter bình thường.
    body: `Gửi {name} – cô em gái đáng yêu nhất (và cũng ăn vặt nhiều nhất) nhà mình,

Mới ngày nào em còn giành remote TV với anh/chị, vậy mà hôm nay đã tròn {age} tuổi rồi. Nhanh thật đấy!

Cảm ơn em vì đã luôn là đứa em lém lỉnh, hay cười và thỉnh thoảng hơi "khó ở" – nhưng lúc nào cũng làm cả nhà vui. Cảm ơn em vì những ly trà sữa đi mua chung, những bức tranh vẽ mèo dán đầy góc phòng và cả những lần em kể chuyện trên trời dưới biển đến nửa đêm.

Tuổi mới, anh/chị chúc em luôn khỏe mạnh, học hành suôn sẻ, gặp toàn người tốt và đủ dũng cảm để theo đuổi những điều em thích. Nếu có lúc mệt mỏi, nhớ rằng nhà mình luôn ở đây, và anh/chị luôn đứng về phía em.

Thương em nhiều lắm. Sinh nhật vui vẻ nhé! 🎂`,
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
    signature: "Thương em, {sender} 💖",
    thanksButton: "Gửi lời cảm ơn 💌",
    replayButton: "Xem lại từ đầu ↺",
    // Tin nhắn em gửi lại khi bấm "Gửi lời cảm ơn", và thông báo sau khi chép
    thankYouMessage: "Em cảm ơn anh/chị nhiều lắm! Trang web xinh quá, em thương anh/chị 💖",
    copiedToast: "Đã sao chép lời cảm ơn, dán vào tin nhắn nhé 💌",
    // (Tùy chọn) link Messenger/Zalo của bạn, ví dụ "https://m.me/ten.cua.ban"
    contactLink: "",
  },

  /* ---------- 9. XEM TRƯỚC KHI GỬI LINK (Messenger/Zalo) ----------
     Phần này không tự đổi trên trang: khi bạn sửa, báo Claude để cập nhật vào index.html. */
  linkPreview: {
    title: "🎁 Có một món quà sinh nhật dành cho em!",
    description: "Chạm để mở quà nhé 💖",
  },

  /* ---------- 10. NHẠC NỀN (tùy chọn) ----------
     Bỏ file mp3 vào thư mục music/ rồi ghi đường dẫn, ví dụ "music/birthday.mp3". */
  music: "",
};
