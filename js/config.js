/* =========================================================
 *  CHỈNH NỘI DUNG Ở FILE NÀY
 *  - Mọi chữ trong game và lá thư đều lấy từ đây.
 *  - Xuống dòng trong một đoạn: dùng \n
 *  - Xem nhanh lá thư (bỏ qua phần game): mở index.html?skip=letter
 * ========================================================= */
window.GIFT_CONFIG = {
  // Tên hiện trên khung hội thoại
  boyName: "Tớ",
  girlName: "Cậu",

  // Màn hình mở đầu
  year: "2027",
  subtitle: "Một món quà nhỏ gửi cậu",
  startHint: "▶ Chạm để bắt đầu",

  // Hội thoại. who: "boy" | "girl"
  dialogue: {
    // Bạn nữ đứng một mình, trước khi bạn nam xuất hiện
    opening: [
      { who: "girl", text: "Sắp giao thừa rồi..." },
      { who: "girl", text: "Không biết năm mới sẽ có gì vui nhỉ?" },
    ],
    // Khi bạn nam đi tới nơi
    arrive: [
      { who: "boy", text: "Ơ... chào cậu!" },
      { who: "girl", text: "Ủa, sao cậu lại ở đây?" },
      { who: "boy", text: "Tớ... có cái này muốn đưa cậu từ lâu rồi." },
    ],
    // Sau khi đưa thư
    afterGive: [
      { who: "girl", text: "Thư... cho tớ hả?" },
      { who: "boy", text: "Ừ. Cậu mở ra xem đi nhé!" },
    ],
  },

  // Màn hình lá thư
  openHint: "Chạm vào lá thư để mở",
  letter: {
    greeting: "Gửi cậu,",
    // Mỗi phần tử là một đoạn văn. Thêm/bớt thoải mái.
    paragraphs: [
      "(Viết nội dung lá thư của bạn ở đây...)",
      "Đây là đoạn thứ hai. Bạn có thể viết bao nhiêu đoạn tùy thích.",
      "Chúc cậu một năm mới thật nhiều niềm vui!",
    ],
    closing: "Thương,",
    signature: "Tên của bạn",
    date: "01.01.2027",
  },

  replayText: "↺ Xem lại",
};
