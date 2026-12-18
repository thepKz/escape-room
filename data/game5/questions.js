export const questions = [
  ['lối đến tháp', 'Từ bậc đến tháp bao xa?', 'Chạm Bậc Tây S rồi Tháp T để đo đường đi.'],
  ['hướng tàu đi', 'La bàn chỉ đúng không?', 'Mở Chỉnh, nhập số la bàn rồi ghi hướng Thật đã sửa.'],
  ['giờ trên tháp', 'Tàu im lúc mấy giờ?', 'Lấy giờ đỏ trừ 4 phút để ra giờ tháp.'],
  ['đường qua đá', 'Lối mới đi qua đá nào?', 'Đo từ T đến B1. T là tháp, B1 là phao trôi.'],
  ['mực nước', 'Bão làm nước dâng bao nhiêu?', 'Xem mực nước trong bảng lúc 21:44 nhé.'],
  ['tàu lúc 23:40', 'Sáo Nâu có thể ở đâu?', 'Lấy độ sâu đo được trừ mực nước lúc tàu đến.'],
  ['giờ gặp đá', 'Kịp tránh không?', 'Vẽ đường từ F40, chỗ tàu lúc 23:40.'],
  ['tàu lúc 23:54', 'Hai đường ngắm gặp nhau ở đâu?', 'So nhịp chớp để nhận ra từng đèn.'],
  ['điểm gặp tàu', 'Chèo ra có kịp không?', 'Đo từ Bậc Tây đến chỗ gặp thuyền rồi tính tốc độ chèo.'],
  ['vũng trú', 'Tàu gọi từ đâu?', 'Tính số phút từ lúc gặp thuyền rồi vẽ đường đến vũng trú.'],
  ['lối đủ sâu', 'Tàu qua được đá nào?', 'Kiểm tra trên mỗi tảng đá có đủ 3,1 mét nước không.'],
  ['đá gần nhất', 'Tàu cách đá bao xa?', 'Đo từng đoạn đường tàu rồi chọn khoảng cách ngắn nhất tới đá.'],
];

export const firstMeasure = {
  next: 'Giờ chạm Tháp T nhé.',
  retry: 'Thử lại từ Bậc Tây S rồi đến Tháp T nhé.',
  measured: 'Ghi hướng theo độ rồi ghi khoảng cách theo mét.',
};

export const chartSteps = {
  1: { dist_m:'Giờ ghi số mét trên đường vừa đo nhé.' },
  3: { gap_silent_to_shutter_s:'Lấy giờ kéo màn trừ giờ tàu im rồi đổi ra giây.' },
  4: {
    tooth:'Nhìn theo đường vừa đo. Đường đó đi qua tảng đá nào?',
    dist_B0B1:'Đo từ B0 đến B1, tức từ vị trí cũ của phao tới chỗ mới.',
    bearing_B0B1:'Giữ nguyên hai điểm rồi ghi hướng phao trôi theo độ.',
  },
  5: {
    surge:'Lấy 2,68 mét đo được trừ số vừa đọc trong bảng.',
    table_2347:'Đổi giờ tháp thành 23:47 rồi đọc số trong bảng.',
    real_2347:'Nhập số mét nước dâng rồi đọc mực nước thực.',
  },
  6: {
    chart_depth:'Lấy 28,6 mét trừ mực nước thực.',
    profile_dist:'Mở Cách đo để tìm chỗ có độ sâu đó.',
    fix:'Ngắm từ tháp, đặt tàu rồi ghim vị trí.',
  },
  7: {
    dist_to_R5:'Đọc số mét còn lại tới đá R5.',
    eta_s:'Đọc số giây để đi nốt quãng đó.',
    water_over_R5:'Cộng mực nước khi đến với độ sâu của đá.',
    grounds:'Thân tàu chìm 2,6 mét. Có đủ nước không?',
  },
  8: {
    light_A:'Mở Cách đo, so nhịp chớp của đèn A.',
    light_B:'Tìm đèn chớp từng lần một.',
    bearing_A:'Lấy 98 độ cộng thêm 2 độ.',
    bearing_B:'Lấy 74 độ cộng thêm 2 độ.',
    fix:'Nối hai đường ngắm để tìm chỗ tàu.',
    drift_m:'Đọc số mét tàu trôi từ lần đo trước.',
  },
  9: {
    speed_kn:'Tính tốc độ để chèo hết quãng đường trong năm phút.',
    needs_sprint:'So với tốc độ chèo đều. Có cần chèo nhanh hơn không?',
  },
  10: {
    dist_m:'Tính xem tàu đi được bao xa trong từng ấy phút.',
    fix:'Vẽ từ chỗ gặp thuyền rồi đánh dấu vũng trú.',
  },
  11: { first_ok_R1:'Tìm phút đầu tiên có đủ nước trên đá R1.' },
  12: { choice:'Đối chiếu đường tàu vừa đo rồi chọn lời kể phù hợp.' },
};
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

export const offshoreTasks = [
  ['Cộng hai số cần bù vào hướng la bàn chỉ.', 'Nếu được 362 độ, bớt một vòng còn 2 độ.'],
  ['Từ điểm đi A, cộng quãng tàu tự đi với quãng nước đẩy.', 'Mỗi phút trôi 2 mét thì 3 phút trôi 6 mét.'],
  ['Đo từ mốc B đến chỗ hai đường ngắm gặp nhau.', 'Nhìn ngược hướng 90 độ thì được 270 độ.'],
  ['Trừ phần tàu tự đi để biết nước đẩy tàu bao xa.', 'Trôi 12 mét trong 3 phút là 4 mét mỗi phút.'],
  ['Chọn đường ngắn nhất không chạm lưới.', 'Đi qua góc lưới vẫn tính là chạm.'],
  ['Tìm phút đầu tiên nước đủ sâu trên đá R1.', 'Nửa mét nước là 50 phân.'],
  ['So chỗ hẹp nhất rồi chọn đường ngắn nhất đủ rộng.', 'Hai khe rộng 7 và 10 mét thì xét khe 7 mét.'],
  ['Lái ngược sức đẩy của nước để tàu đi đúng hướng Nam.', 'Nước đẩy sang Đông thì lái chếch Tây.'],
  ['Cộng thời gian đi rồi đổi ngày nếu qua nửa đêm.', '23:59 thêm 2 phút là 00:01 hôm sau.'],
  ['Cộng hai đoạn qua Bậc Tây S rồi so với quãng tàu đi được.', 'Đi 12 mét rồi 9 mét là 21 mét.'],
];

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
  ['#reading', 'Đo được 90 độ và 80 mét thì ghi 90 rồi 80.'],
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
