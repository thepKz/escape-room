export const questions = [
  ['lối đến tháp', 'Từ bậc đến tháp bao xa?', 'Chạm S rồi T, ghi độ rồi mét.'],
  ['hướng tàu đi', 'La bàn chỉ đúng không?', 'Chỉnh la bàn rồi ghi số Thật.'],
  ['giờ trên tháp', 'Tàu im lúc mấy giờ?', 'Lấy giờ đỏ trừ 4 phút.'],
  ['chỗ phao trôi', 'Lối mới đi qua đá nào?', 'Đo hướng từ T đến B1. Mở Chỉnh để chọn mốc theo tên.'],
  ['mực nước', 'Bão làm nước dâng bao nhiêu?', 'Lấy mực đo trừ số trên bảng lúc 21:44.'],
  ['tàu lúc 23:40', 'Sáo Nâu có thể ở đâu?', 'Tìm độ sâu 28,6 m.'],
  ['giờ gặp đá', 'Kịp tránh không?', 'Vẽ từ F40.'],
  ['tàu lúc 23:54', 'Hai tia gặp nhau ở đâu?', 'Ngắm đèn A rồi B.'],
  ['điểm gặp tàu', 'Chèo ra có kịp không?', 'Theo tàu từ F54.'],
  ['vũng trú', 'Tàu gọi từ đâu?', 'Vẽ từ M.'],
  ['lối đủ sâu', 'Tàu qua được đá nào?', 'Chọn đá có ít nhất 3,1 m nước.'],
  ['đá gần nhất', 'Tàu cách đá bao xa?', 'So từng đoạn đường tàu.'],
];

export const fieldGuide = {
  tooth: 'Kéo dài đường từ T qua B1. Răng đá nào nằm trên đường này?',
  dist_B0B1: 'Trong Đo hướng, mở Chỉnh. Chọn từ B0 đến B1 rồi ghi mét.',
  bearing_B0B1: 'Giữ thứ tự B0 đến B1. Ghi số đứng trước dấu độ.',
  table_2144: 'Đọc số Bảng lúc 21:44, chưa cộng nước dâng.',
  surge: 'Sương đo được 2,68 m. Trừ số Bảng lúc 21:44.',
  table_2347: 'Chỉnh Giờ tháp thành 23:47. Đọc số Bảng.',
  real_2347: 'Chỉnh Dâng theo số vừa tính. Ghi số Nước thực.',
  chart_depth: 'Chọn Xem mực nước lúc 23:40. Lấy 28,6 m trừ Nước thực.',
  profile_dist: 'Chọn Ngắm phao. Mở Cách đo (i), tra độ sâu giữa hai dòng mặt cắt.',
  eta_s: 'Đọc số giây sau khoảng cách R5, ở tốc độ cuối.',
  dist_to_R5: 'Đọc khoảng cách tới R5 sau cả hai chặng.',
  water_over_R5: 'Xem mực nước lúc tới đá. Cộng Nước thực với độ sâu R5 trong Cách đo (i).',
  grounds: 'Nước trên đá ít hơn mớn tàu thì tàu mắc cạn.',
  light_A: 'A chớp 3–1–2. Mở Cách đo (i) để tra nhịp đèn.',
  light_B: 'B chớp đơn. Đèn kho sáng liên tục.',
  bearing_A: 'A ở 098°. La bàn cầm tay chỉ cộng 2° Đông.',
  bearing_B: 'B ở 074°. Cũng cộng 2° Đông, không cộng lệch tàu.',
  drift_m: 'Đọc số mét sau chữ Trôi ở Nối hai tia.',
};

export const fixGuide = {
  6: 'Ngắm phao, Chỉnh hướng 285° và tầm vừa tính. Đặt tàu rồi Ghim vị trí.',
  7: 'Đổi hướng C102° rồi Vẽ đường từ F40. Đi 4 nút trong 3 phút, rồi 2 nút trong 4 phút.',
  8: 'Mở Chỉnh ở Nối hai tia. Nhập hai hướng thật, kiểm mốc A và B rồi Dựng giao điểm.',
};

export const shortGuide = {
  chart_depth:'28,6 m trừ nước thực.',
  profile_dist:'Tra mặt cắt (i).',
  dist_to_R5:'Đọc mét ở R5.',
  eta_s:'Đọc giây ở R5.',
  water_over_R5:'Xem mực nước và đá (i).',
  grounds:'So với mớn 2,60 m.',
  light_A:'Tra nhịp đèn (i).',
  light_B:'Tìm đèn chớp đơn.',
  bearing_A:'098° cộng 2° Đông.',
  bearing_B:'074° cộng 2° Đông.',
  drift_m:'Đọc số Trôi.',
};

export const corrections = [
  ['Đo từ S đến T, lấy số có dấu độ.', 'Đọc số mét sau dấu gạch.'],
  Array(3).fill('Chỉnh la bàn theo ô này rồi lấy số Thật.'),
  [...Array(5).fill('Lùi 4 phút, giữ nguyên giây.'), 'Đổi số phút giữa hai mốc ra giây.'],
  ['Đo từ T tới B1, không phải B0.', 'Kéo dài đường qua B1 tới dãy đá.', 'Đo mét giữa hai phao.', 'Đo từ phao cũ sang phao mới.'],
  ['Bảng bắt đầu ở phút 20.', 'Trừ mực trong bảng khỏi mực đo.', 'Xem đúng 23:47, chưa cộng nước dâng.', 'Cộng thêm nước dâng.'],
  ['Trừ cả triều và nước dâng.', 'Đo từ tháp, không phải từ phao.', 'Đặt tàu phía ngoài rồi định vị lại.'],
  ['Vẽ đủ hai chặng từ F40.', 'Đo từ F47, không phải F40.', 'Dùng tốc độ cuối và đổi ra giây.', 'Cộng triều và nước dâng vào độ sâu R5.', 'So nước trên đá với mớn tàu.'],
  ['Tìm đèn chớp theo nhóm.', 'So nhịp đơn với đèn sáng liên tục.', 'Đổi về hướng thật của A.', 'Đổi về hướng thật của B.', 'Lấy giao điểm hai tia ngắm.', 'Đo từ F47 đến F54.'],
  ['Đo từ S, không phải từ tàu.', 'Đo đường thuyền chèo.', 'Dùng thời gian chèo 5 phút.', 'So với tốc độ chèo bền.'],
  ['Chia số giây cho 60 rồi cộng vào phút.', 'Dùng số phút chưa làm tròn.', 'Vẽ từ M theo hướng thật.'],
  [...Array(5).fill('Tính cả nước dâng và khoảng dự phòng.'), 'Tìm phút đầu tiên đủ sâu.'],
  ['So khoảng cách từ từng đoạn tới đá.', 'Dựa vào đường tàu thực, không dùng đường giả định.'],
];

export const readings = [
  ['#reading', '90° / 80 m: ghi 90 rồi 80.'],
  ['#reading', 'Thật 80° thì ghi 80.'],
  ['#sheet label', 'Đỏ 23:10 là 23:06:00 ở tháp.'],
  ['[data-mark="T"], [data-mark="B1"]', 'Từ A tới B đo được 30° thì chiều về là 210°.'],
  ['#reading', 'Đo 3 m, bảng 2 m thì dâng 1 m.'],
  ['#reading', 'Sâu 10 m ở 500 m, sâu 12 m ở 600 m thì 11 m ứng với 550 m.'],
  ['[data-mark="R5"]', 'Nước thực 3 m, đá ghi −1 m thì trên đá còn 2 m.'],
  ['#reading', 'La bàn cầm tay 060° cộng 2° Đông thì ghi 62.'],
  ['[data-mark="S"], [data-mark="M"]', '1 nút đi khoảng 31 m mỗi phút.'],
  ['[data-mark="M"]', '30 giây là 0,5 phút.'],
  ['#sheet label', 'Đá −1 m thì bớt 1 m nước.'],
  ['#reading', 'So 12 m và 8 m thì giữ 8 m.'],
];

export const offshoreTasks = [
  ['Cộng hai độ lệch.', '362° về 2°.'],
  ['Dời A theo máy và dòng.', '2 m/phút trong 3 phút là 6 m.'],
  ['Đo từ B tới giao điểm.', 'Đảo 90° thành 270°.'],
  ['Trừ sức máy.', 'Trôi 12 m trong 3 phút là 4 m/phút.'],
  ['Chọn ngả tránh lưới.', 'Chạm góc cũng vướng.'],
  ['Tìm phút R1 đủ sâu.', '0,5 m là 50 cm.'],
  ['Chọn ngả đủ rộng.', 'So khe hẹp nhất, không lấy trung bình.'],
  ['Bù dòng để đi Nam.', 'Dòng sang Đông thì lái chếch Tây.'],
  ['Đổi ngày.', '23:59 thêm 2 phút là 00:01 hôm sau.'],
  ['Đo đường vòng qua S.', 'Cộng hai đoạn rồi mới làm tròn.'],
];
