export const guides = {
  2: {
    title: 'Phòng Đèn', enter: 'Xuống hầm',
    frames: [
      ['g2-bac-tay.jpg', 'Bạn theo đội tìm kiếm lên đảo sau bão. Minh, người gác đèn, chưa về.'],
      ['g2-buong-den.jpg', 'Kha bảo cả đảo mất điện. Nhưng người dưới bến vẫn thấy ánh sáng hắt ra từ cửa kho.'],
      ['g2-tu-dien.jpg', 'Cây kim nhỏ trên mặt đồng hồ cho biết đèn còn ăn điện không. Sao nó vẫn chỉ số tám?'],
      ['g2h-ham-may-a.webp', 'Muốn kiểm tra đường điện, bạn phải vào hầm máy. Thử nhìn dưới gầm bàn xem có gì nhé.'],
    ],
    terms: ['Kim là cây chỉ số trên đồng hồ đo điện.', 'Phao là vật nổi đánh dấu lối đi cho tàu.', 'Màn sắt kéo qua đèn để che ánh sáng.', 'Liên là một bản của cùng tờ giấy.', 'Cam là miếng điều khiển số lần đèn chớp.'],
    traces: {
      'ham-may': {
        blood: true, image: 'g2s-trace-gauze.webp', title: 'Mảnh gạc',
        observation: 'Vệt máu nằm giữa miếng gạc đã mở.', question: 'Bạn biết chắc điều gì?',
        options: ['Minh bị thương', 'Có người băng bó'], answer: 1,
        inference: 'Gạc đã dùng, nhưng bạn chưa biết ai bị thương. Tìm xem dấu còn ở đâu nhé.',
      },
      'thang-xoan': {
        blood: true, image: 'g2s-trace-stair.webp', title: 'Bậc đá',
        observation: 'Các vệt máu cách nhau đúng một bậc.', question: 'Bạn sẽ lần theo lối nào?',
        options: ['Theo cầu thang', 'Quay xuống hầm'], answer: 0,
        inference: 'Vệt nối nhau trên thang. Có người vẫn đi được sau khi bị thương.',
      },
      'phong-nhat-ky': {
        blood: true, image: 'g2s-trace-glass.webp', title: 'Mảnh kính',
        observation: 'Máu chỉ dính ở cạnh sắc của mảnh kính.', question: 'Chuyện gì có thể đã xảy ra?',
        options: ['Đứt tay', 'Mất điện'], answer: 0,
        inference: 'Cạnh kính có thể làm đứt tay. Chừng ấy chưa đủ để nói đã có người xô xát.',
      },
      'buong-den': {
        blood: true, image: 'g2s-trace-iron.webp', title: 'Màn sắt',
        observation: 'Dấu tay dính máu kéo ngang chỗ cuốn màn.', question: 'Bạn nên kiểm tra gì trước?',
        options: ['Cầu chì', 'Tay kéo màn'], answer: 1,
        inference: 'Có người đã chạm vào màn. Thử che đèn cao mà vẫn giữ đèn kho sáng nhé.',
      },
    },
  },
  3: {
    title: 'Tín Hiệu Cuối', enter: 'Mở máy',
    frames: [
      ['g3-dai-vo-tuyen.jpg', 'Bạn sửa máy cho đài Cát Lam. Sau bão, Yên mang đến một hộp băng còn ướt.'],
      ['g3-cua-so-bao.jpg', 'Đêm qua, tàu Sáo Nâu bỗng im tiếng. Cha của Yên cũng biến mất khỏi tháp đèn.'],
      ['g3-may-ghi-am.jpg', '“Bạn nghe hết cả chỗ tưởng như trống nhé.” Yên đặt cuộn băng xuống rồi lùi ra cửa.'],
      ['g3-may-thu.jpg', 'Muốn nghe được tàu, bạn phải tìm đúng sóng. Bắt đầu bằng hai cụm vạch trên màn hình nhé.'],
    ],
    terms: ['Tần số là số bạn vặn tới để bắt sóng.', 'Kim là vạch chỉ số bạn đang chọn.', 'kHz là đơn vị đo tần số.', 'Mỗi mẫu băng là một đoạn ghi âm ngắn.', 'Mã Morse dùng tiếng ngắn và dài thay cho chữ.'],
    traces: {
      tape: {
        blood: true, image: 'g3-bang-trace-tape.webp', title: 'Góc băng',
        observation: 'Máu khô ở vỏ ngoài. Dải băng bên trong vẫn sạch.', question: 'Có nên bỏ đoạn im không?',
        options: ['Bỏ đoạn im', 'Nghe tiếp'], answer: 1,
        inference: 'Vỏ bẩn không có nghĩa là bản ghi bị hỏng. Cứ giữ cả khoảng im khi ghép băng nhé.',
      },
    },
  },
  5: {
    title: 'Hải Đồ Đêm Bão', enter: 'Mở bản đồ',
    frames: [
      ['g5-cover.webp', 'Bạn trực ở bến đêm bão. Tàu Sáo Nâu vừa gọi về thì bặt tiếng.'],
      ['g5-l04-twodots.webp', 'Bình thường, hai đốm sáng chồng lên nhau chỉ lối vào bến. Một đốm nằm trên phao, vật nổi làm dấu cho tàu.'],
      ['g5-l11-teeth.webp', 'Nếu phao trôi, liệu hai đốm ấy còn dẫn về bến? Bạn cần tìm xem tàu có thể đã đi qua đâu.'],
      ['g5-l01-table.webp', 'Trước mặt bạn là hải đồ, tức bản đồ đi biển. Thử nối Bậc Tây với tháp đèn trước nhé.'],
    ],
    terms: ['Hải đồ là bản đồ đi biển. Phía trên là Bắc.', 'Phao là vật nổi đánh dấu lối đi cho tàu.', 'Phiếu là chỗ bạn ghi kết quả đo.', 'Độ lệch là phần chênh giữa hai số đo.', 'Kim la bàn chỉ hướng Bắc từ, có thể khác Bắc trên bản đồ.', 'Đo hướng từ Bắc theo chiều kim đồng hồ.'],
    traces: {
      chart: {
        blood: true, image: 'g5-moment-trace-chart.webp', title: 'Mép bản đồ',
        observation: 'Dấu tay dính máu che một phần đầu thước.', question: 'Bạn còn cách nào đo không?',
        options: ['Đếm ô lưới', 'Đoán đầu thước'], answer: 0,
        inference: 'Dùng lưới để kiểm tra số đo. Trên bản đồ này, cạnh mỗi ô dài 100 m.',
      },
    },
  },
};

export const frameMs = 11000;
