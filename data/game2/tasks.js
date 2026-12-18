export const gauges = [
  { label:'Neo', salt:4, water:7 },
  { label:'Cá', salt:5, water:6 },
  { label:'Giọt', salt:2, water:7 },
];

export const tasks = {
  H1: ['Ở mỗi ống, lấy số Nước trừ số Muối rồi chỉnh núm bên dưới.', 'Nước 8, Muối 2 thì chỉnh về 6.', '.glass'],
  H2: ['Chọn móc chạm số 6 nhé. Vành chặn giữ mất 1 đoạn.', 'Móc dài 3 đoạn chỉ tới số 2.', '.well'],
  H3: ['Trượt giấy cho hai chấm tròn nằm ngay dưới hai số được khoanh.', 'Một chấm ở số 1 thì chấm kia ở số 6.', '.teeth, .paper'],
  H4: ['Chọn hai quả nặng tổng cộng 8. Đặt quả nhẹ hơn 2 lên đĩa trái.', 'Nếu hai quả nặng 1 và 3, đặt 1 bên trái.', '.balance, .weight'],
  S1: ['Bật Dấu vôi và Vệt dầu. Chạm bậc có cả hai dấu nhé.', 'Có nét trắng mà thiếu chấm xanh thì chưa đúng.', '.stairs'],
  S2: ['Bỏ tiếng lặp lại sau 2 ô. Gõ lại 4 tiếng gốc theo thứ tự.', 'Ô 1 có tiếng Cao thì bỏ tiếng Cao ở ô 3.', '.tape'],
  S3: ['Lật thanh răng để hai số trong mỗi cột cộng lại được 4.', 'Số 1 ghép với số 3 thì vừa đủ.', '.keyway', 'Thanh răng là miếng có các răng nhô lên.'],
  N1: ['Soi gương rồi chọn tờ giấy có hai lỗ đúng như ảnh trong gương.', 'Lỗ ở số 1 hiện thành số 8 trong gương.', '.carbon, .trace + output'],
  N2: ['Lùi cả hai giờ theo chuông tháp. Chuông reo lúc 23:30, giấy ghi 23:34.', 'Giấy ghi 23:40 thì tháp chỉ 23:36.', '.clocks output'],
  N3: ['Nối tháp qua từng phao đến chữ trên bờ. Thử phao cũ trước nhé.', 'Nếu đường tới C không qua chấm vừa chọn, thử chữ khác.', '.chart', 'Phao là mốc nổi ghi Cũ hoặc Mới.'],
  N4: ['Xếp dấu theo giờ rồi điền số phút giữa hai dấu liền nhau.', 'Từ 22:55 đến 23:05 là 10 phút.', '.stamps'],
  D1: ['Kéo màn che Đèn cao nhưng đừng che Kho và Bậc nhé.', 'Nếu Kho báo Chắn thì kéo sang chỗ khác.', '.shutter'],
  D2: ['Gài chốt ở ô 6. Đếm chấm đến mỗi gạch rồi chọn số tương ứng.', 'Bốn chấm rồi một gạch thì cần miếng số 4.', '.rubbing'],
  D3: ['Giữ kim ở 8. Khép màn từ 23:47, bật đèn thấp từ 23:48.', 'Tắt nguồn ở cột giữa thì riêng kim đó về 0.', '.trial output', 'Kim báo điện ở mỗi cột.'],
  W3: ['Chia đều nước cho bình Lớn và Vừa. Chạm bình cho rồi chạm bình nhận.', 'Bình còn chỗ cho 1 thì rót 3 sẽ dư 2.', '.water-jars'],
  W4: ['Chạm từng van để nước lên đúng đường màu đồng ở mỗi cột.', 'Hai van liền nhau cùng ở 1 thì cột bên phải có 3.', '.water-jars .glass', 'Van là núm tròn trên cột.'],
  W6: ['Chạm từng hàng để dịch dấu sang phải. Đếm đủ dấu cho mỗi cột nhé.', 'Có 2 mà cần 1 thì thừa một dấu.', '.wax-print output'],
};
