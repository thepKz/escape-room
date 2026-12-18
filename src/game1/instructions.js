export const lessons = {
  layers: {
    task:'Chọn thứ bạn muốn so. Mở từng dòng còn thiếu rồi kiểm tra hai tờ.',
    example:'Muốn so giờ, tìm cùng một tiếng chuông trên hai tờ.',
  },
  pair: {
    task:'Chạm một dòng trên mỗi tờ rồi chọn xem hai dòng có khớp nhau không.',
    example:'Hai vé cùng ghi ghế 9 thì số ghế khớp nhau.',
  },
  thread: {
    task:'Chọn hai dòng. Chúng nói giống nhau, trái nhau hay việc nào xảy ra trước?',
    example:'Một người bảo cửa mở, người kia bảo cửa đóng cùng lúc. Chọn “trái nhau”.',
  },
  uv: {
    task:'Bật đèn UV để đọc chữ viết bằng mực vô hình.',
    example:'Một ô trắng có thể hiện chữ ký khi bật đèn.',
  },
  trail: {
    task:'Bạn còn thấy dấu giày ở đâu trong bức ảnh cuối?',
    example:'Thấy dấu ngoài sân chưa có nghĩa là người đó đã vào nhà.',
  },
  read: {
    task:'Đọc một tờ rồi tìm thêm một tờ kể về cùng sự việc.',
    example:'So ngày trên vé với ngày ghi trong sổ.',
  },
};

export function lessonFor(game, view) {
  if (view.page === 'overlay') {
    const { instruction, example } = game.dossier.overlays[view.name];
    return { task:instruction, example };
  }
  if (view.page === 'reader') {
    if (view.other) return lessons.pair;
    if (game.documents.get(view.doc)?.points.some(point => point.actions.includes('uv'))) return lessons.uv;
  }
  return lessons[view.page];
}
