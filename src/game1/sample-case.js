// Dữ liệu mẫu để dựng engine. Sẽ thay bằng data/game1/case.json do làn astra-egg-2 viết.
export default {
  id: 'LD-1999-01', title: 'Hồ Sơ Lam Đảo', mission: 'Tìm ra điều đã xảy ra với người gác đèn Tạ Quang Minh.',
  docs: [
    { id: 'D01', title: 'Sổ nhật ký đèn', x: 0, y: 0, w: 340, h: 440,
      html: '<h3>SỔ NHẬT KÝ ĐÈN</h3><p>14/11/1999. Gió cấp 9. Đèn bật 17:52.</p><p>22:10 Có tiếng máy phát điện chạy thử.</p><p>23:47 Đèn tắt.</p>',
      uv: '<p style="margin-top:210px">Hai người lên tháp lúc 23:15</p>' },
    { id: 'D02', title: 'Lời khai ông Bảy', x: 400, y: 20, w: 340, h: 420,
      html: '<h3>BIÊN BẢN LẤY LỜI KHAI</h3><p>Tôi ngủ ở nhà kho từ 22:00, không nghe gì cả.</p>' },
    { id: 'D03', title: 'Điện tín', x: 800, y: -10, w: 300, h: 260,
      html: '<h3>ĐIỆN TÍN</h3><p>23:20 Trạm đèn gọi bờ: máy phát hỏng, cần thợ.</p>' },
  ],
  goals: [
    { id: 'G1', q: 'Lúc đèn tắt có mấy người trên tháp?', type: 'single', options: ['Một người', 'Hai người', 'Không ai'], answer: [1],
      hints: ['Hãy dùng đèn UV trên sổ nhật ký.', 'Dòng chữ ẩn ghi giờ lên tháp.', 'Có hai người lên tháp lúc 23:15.'] },
  ],
};
