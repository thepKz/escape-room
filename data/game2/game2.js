const image = (id) => `/img/g2-${id}.jpg`;
const rect = (left, top, width, height) => ({ x: left, y: top, w: width, h: height });
const flag = (name) => ({ flag: name });
const done = (id) => flag(`done:${id}`);
const say = (text) => ({ say: text });
const give = (giveItem) => ({ giveItem });
const take = (takeItem) => ({ takeItem });
const digits = (answer) => ({ kind: 'digits', digits: answer.length, answer });
const dial = (answer, ...wheels) => ({
  kind: 'dial', answer, rings: wheels.map((chars) => ({ chars: [...chars] })),
});

const scenes = {
  'ham-may': { name: 'Hầm máy', image: image('ham-may'), hotspots: [] },
  'ham-nuoc': { name: 'Hầm nước', image: '/img/g2s-ham-nuoc-a.webp', hotspots: [], optional: true },
  'thang-xoan': { name: 'Thang xoắn', image: image('thang-xoan'), hotspots: [] },
  'phong-nhat-ky': { name: 'Phòng nhật ký', image: image('phong-nhat-ky'), hotspots: [] },
  'buong-den': { name: 'Buồng đèn', image: image('buong-den'), hotspots: [] },
};

const pressure = {
  hardFail: false,
  phases: [
    { minute: 0, name: 'Trời chuyển', cue: 'Một dải ráng mỡ gà sát mặt nước.' },
    { minute: 15, name: 'Biển động', cue: 'Ngọn đèn dầu nghiêng hẳn sang một bên.' },
    { minute: 30, name: 'Gió mạnh', cue: 'Khung cửa rung. Bụi vôi rơi trên vai áo.' },
    { minute: 50, name: 'Bão lớn', cue: 'Chân tường dưới hầm sẫm lại.' },
    { minute: 62, name: 'Cực điểm', cue: 'Cửa sắt giằng trong chốt.' },
    { minute: 80, name: 'Mắt bão', cue: 'Lặng. Nghe rõ cả tiếng bút cào lên giấy.' },
    { minute: 90, name: 'Triều đã lên', cue: 'Nước qua vạch tràn, vỗ đều vào bậc đầu. Thang vẫn đi được.' },
  ],
};

const items = {
  'ong-cong': { name: 'Ống cong', desc: 'Đầu loe thiếu vòng đệm.', optional: true },
  'vong-da': { name: 'Vòng da', desc: 'Bịt kín miệng ống.', optional: true },
  'ong-kin': { name: 'Ống kín', desc: 'Rút nước giữa ba bình.', optional: true },
  'bau-noi': { name: 'Bầu nổi', desc: 'Cài dưới dãy van.', optional: true },
  'sap-ong': { name: 'Sáp ong', desc: 'Miết lên giấy mỏng.', optional: true },
  'giay-dau': { name: 'Giấy dầu', desc: 'Thấm sáp để lấy dấu.', optional: true },
  'to-sap': { name: 'Tờ sáp', desc: 'Áp vào đáy hòm gỗ.', optional: true },
  'dau-but': { name: 'Đầu bút', desc: 'Ngòi trống sao. Ren nhỏ, thiếu thân.' },
  'dai-do': { name: 'Dải đo bậc', desc: 'Một đầu có khuy gài vào chân thang. Đếm từ dưới lên.' },
  'moc-7': { name: 'Móc bảy khấc', desc: 'Đầu móc có ngàm kẹp ngang.' },
  'nam-cham': { name: 'Nam châm', desc: 'Miếng sắt vụn trên máng bám cả vào hai mặt.' },
  'can-hut': { name: 'Cần hút', desc: 'Nam châm đã nằm ngang. Hạ vào khe trên máng.' },
  'than-but': { name: 'Thân bút thép', desc: 'Dưới lớp dầu còn đọc được tên Kha. Đầu ren bỏ trống.' },
  but: { name: 'Bút trống sao', desc: 'Chỉ hạ ngòi trên bản sao. Đừng chạm vào giấy gốc.' },
  'dai-dong': { name: 'Dải dòng', desc: 'Giờ tháp: chuông 23:30, màn 23:47. Nét liền ở 8 cả trước lẫn sau.' },
  'qua-go': { name: 'Quả gõ', desc: 'Đồng thau, đúng cỡ lòng chuông ống.' },
  'nua-rang': { name: 'Nửa chìa có răng', desc: 'Răng cao 2, 1, 3. Lật được cả thanh, không tháo rời từng răng.' },
  guong: { name: 'Gương', desc: 'Soi chữ than. Giữ mép trên ở trên.' },
  'nua-song': { name: 'Nửa chìa có sống', desc: 'Giữ mũi tên hướng lên. Sống cao 1, 3, 2.' },
  'ban-dap': { name: 'Bản dập răng trống', desc: 'Theo mũi tên: • − • • − • • • −. Chấm là chớp, gạch là nghỉ.' },
  'rang-lat': { name: 'Thanh răng đã lật', desc: 'Mặt ăn khớp đã quay lên. Ghép với sống chìa.' },
  chia: { name: 'Chìa ba rãnh', desc: 'Xoay ở cửa phòng nhật ký, mũi tên lên trên.' },
  'can-phao': { name: 'Giấy can phao', desc: 'Lỗ kim ở chân tháp. Phao mới ở (3,2). Bìa ghi số lô xích phao.' },
  'dau-nhan': { name: 'Dấu nhận', desc: 'N · Viễn nhận phiếu lúc 22:16, giờ tháp.' },
  'dau-im': { name: 'Dấu tàu im', desc: 'I · Kênh chính của Sáo Nâu im lúc 23:43, giờ tháp.' },
  'dau-man': { name: 'Dấu màn', desc: 'M · Tiếp điểm màn khép lúc 23:47, giờ tháp. Kim vẫn 8.' },
  'la-che': { name: 'Lá che hình đá', desc: 'Đường qua phao trôi dẫn vào Răng Lược. Phải phá cặp chấm trắng.' },
  'dau-troi': { name: 'Dấu trôi', desc: 'T · Sương thấy phao lệch trên lưới ngắm lúc 22:03, giờ tháp.' },
  'tay-keo': { name: 'Tay kéo', desc: 'Bốn nấc từ 0 đến 3, cùng một hành trình của màn sắt.' },
  'chot-dau': { name: 'Chốt đầu chu kỳ', desc: 'Vạch gài ở ô thứ sáu, tính từ trái sang, ô đầu mang số 1.' },
  'lay-man': { name: 'Lẫy màn', desc: 'Giữ đúng nấc đã thử, không cắt nguồn.' },
  'lay-nhip': { name: 'Lẫy nhịp', desc: 'Giữ thứ tự cam từ đầu chu kỳ. Ghép với lẫy màn trên bàn thử.' },
  'cap-lay': { name: 'Cặp lẫy', desc: 'Đã ghép màn sắt với trống đèn thấp. Vừa hai rãnh bàn thử.' },
};

const combine = [
  { a: 'ong-cong', b: 'vong-da', result: 'ong-kin', consume: true },
  { a: 'sap-ong', b: 'giay-dau', result: 'to-sap', consume: true },
  { a: 'moc-7', b: 'nam-cham', result: 'can-hut', consume: true },
  { a: 'than-but', b: 'dau-but', result: 'but', consume: true },
  { a: 'rang-lat', b: 'nua-song', result: 'chia', consume: true },
  { a: 'lay-man', b: 'lay-nhip', result: 'cap-lay', consume: true },
];

const numberWheel = '0123456789';
const nodes = {
  H1: {
    scene: 'ham-may', label: 'Tủ ba bánh số', rect: rect(73, 16, 21, 36), after: [],
    text: 'Mở tủ theo vệt muối', mechanism: 'số', lock: digits('315'),
    prompt: 'Ống giọt: muối cũ 2, nước mới 7. Neo: 4 → 7. Cá: 5 → 6. Trên nắp: “Chỉ phần dâng. Neo – cá – giọt.”',
    give: ['dau-but', 'dai-do'],
    reveal: 'Tủ nhả một đầu bút và dải vải dài có đánh số bậc. Thân bút đâu rồi?',
    hints: [
      'Có những vòng muối khô nằm dưới mặt nước.',
      'Mỗi ống chỉ cần một số: phần nước cao hơn vệt cũ.',
      'Lấy mức mới trừ mức cũ trên từng ống, rồi đọc theo hình khắc trên nắp.',
    ],
  },
  H2: {
    scene: 'ham-may', label: 'Máng dầu và giá móc', rect: rect(27, 69, 35, 22), after: [],
    text: 'Vớt vật sáng dưới máng', mechanism: 'cơ khí', lock: dial('7', '247'),
    prompt: 'Vật sáng ở khấc 6 tính từ mép. Vành chặn giữ lại một khấc. Nam châm kẹp ngang không nối dài móc. Chọn móc vừa chạm đáy khe: 2, 4 hay 7 khấc?',
    fit: { parts: ['moc-7', 'nam-cham'], result: 'can-hut', instruction: 'Ghép móc với nam châm trong túi, rồi hạ cần hút xuống máng.' },
    give: ['than-but'],
    reveal: 'Một cái tách rất khẽ. Thân bút thép dính vào cần hút. Kha giấu nó dưới dầu.',
    hints: [
      'Vật sáng vẫn ở nguyên đó. Nhìn vành chặn trên mép máng.',
      'Thử tính phần móc thực sự lọt xuống dưới vành.',
      'Bớt một khấc ở mỗi móc. Chọn cái vừa tới vệt sáng, kẹp nam châm rồi hạ vào khe.',
    ],
  },
  H3: {
    scene: 'ham-may', label: 'Trống sao giấy', rect: rect(6, 24, 29, 34), after: ['H1', 'H2'],
    text: 'Sao lại vệt dòng điện', mechanism: 'hình', lock: digits('0409'),
    tools: ['but'], consume: ['but'], zoom: 'tu-dien',
    missing: 'Giá trống có chỗ kẹp một cây bút nguyên vẹn. Chỉ thử trên phôi trắng.',
    prompt: 'Hai dấu nối trên phôi ở răng 2 và 7. Đế có lỗ 1, 4, 9, 11. Trượt thẳng cả phôi để hai dấu cùng trùng lỗ, rồi hạ bút trên bản sao.',
    give: ['dai-dong'],
    reveal: 'Bản sao: chuông 23:30, màn 23:47. Nét ở 8 liền. Giấy gốc nguyên vẹn.',
    hints: [
      'Đầu và thân bút dùng chung một cỡ ren.',
      'Trượt tờ giấy không làm hai dấu xa nhau hơn.',
      'Tìm hai lỗ cách nhau đúng bằng khoảng giữa hai dấu. Đưa dấu bên trái đến lỗ đầu của cặp ấy.',
    ],
  },
  H4: {
    scene: 'ham-may', label: 'Hai đĩa trên cửa sắt', rect: rect(43, 10, 21, 35), after: ['H3'],
    text: 'Cân tải để mở thang', mechanism: 'cơ khí', lock: dial('BC', 'ABCD', 'ABCD'),
    tools: ['dai-dong'], missing: 'Khe trên cân vừa một dải giấy ghi dòng điện.',
    prompt: 'Nét bút chỉ 8. Hai đĩa phải có tổng bằng nét bút, chênh nhau đúng 2. Đặt hai quả khác nhau, nhẹ bên trái.',
    give: ['qua-go'],
    reveal: 'Chốt cửa rút vào. Một quả gõ lăn ra. Sau lưng, máy vẫn gõ đều.',
    hints: [
      'Cân có cả vạch tổng lẫn vạch lệch.',
      'Dùng dải dòng để tìm tổng. Còn hơn một cặp đạt tổng ấy.',
      'Loại cặp có hai quả cách nhau quá xa, đặt quả nhẹ bên trái.',
    ],
  },
  S1: {
    scene: 'thang-xoan', label: 'Chốt dưới bậc', rect: rect(34, 60, 37, 31), after: ['H4'],
    text: 'Tìm bậc dính cả dầu lẫn vôi', mechanism: 'hình', lock: digits('17'),
    tools: ['dai-do'], missing: 'Có một khuy ở chân thang. Gài dải đo vào đó để duỗi thẳng các bậc.',
    prompt: 'Dải đo duỗi từ 1 đến 24, bậc 1 ở dưới. Vôi bắt đầu ở bậc 2, cứ thêm 5 bậc lại có vôi. Dầu bắt đầu ở bậc 5, cứ thêm 6 bậc lại có dầu. Bẩy bậc có cả hai vết.',
    give: ['nua-rang', 'guong'],
    reveal: 'Tấm gang nhấc lên. Một nửa chìa có răng nằm úp trên chiếc gương con.',
    hints: [
      'Dải vải từ hầm vừa với khuy dưới chân thang.',
      'Đếm riêng hai hàng dấu, cùng bắt đầu từ chân thang.',
      'Liệt kê các bậc có vôi, rồi lần từ vết dầu đầu tiên cho đến khi chạm một bậc đã ghi.',
    ],
  },
  S2: {
    scene: 'thang-xoan', label: 'Chuông ống', rect: rect(6, 24, 22, 36), after: ['H4'],
    text: 'Gõ lại những tiếng gốc', mechanism: 'âm thanh', lock: dial('CTVT', 'CTV', 'CTV', 'CTV', 'CTV'),
    tools: ['qua-go'], consume: ['qua-go'], missing: 'Miệng chuông rỗng, chỉ còn sợi dây buộc quả gõ.',
    prompt: 'Mỗi tiếng gốc dội cùng cao độ đúng một lần sau hai ô. Không có dội của dội. Bản thu đủ từ đầu. Không tính tốc độ.',
    give: ['nua-song', 'ban-dap'],
    reveal: 'Chuông vừa dứt thì đáy ống bật ra. Có sống chìa và một bản dập răng trống đèn.',
    hints: [
      'Ở một ô có thể nghe cả tiếng mới và tiếng dội.',
      'Không có gì trước đầu bản thu. Hai ô đầu hẳn là tiếng gốc.',
      'Đọc từ trái qua. Với mỗi tiếng chưa gạch, ghi nó rồi gạch đúng một tiếng cùng cao độ cách hai ô.',
    ],
  },
  S3: {
    scene: 'thang-xoan', label: 'Ổ nổi ba rãnh', rect: rect(47, 9, 22, 29), after: ['S1', 'S2'],
    text: 'Ghép chìa và mở cửa phòng nhật ký', mechanism: 'cơ khí', lock: digits('312'),
    tools: ['nua-rang'], consume: ['nua-rang'], missing: 'Đặt nửa chìa có răng lên miệng ổ, chưa ép vào sống.',
    prompt: 'Mũi tên sống hướng lên: 1, 3, 2. Thanh răng: 2, 1, 3. Có thể lật cả thanh trước khi ép. Ba tổng phải đều bằng 4.',
    fit: { parts: ['rang-lat'], result: 'chia', instruction: 'Thanh răng đã khớp. Ghép với sống chìa rồi xoay chìa ba rãnh theo mũi tên.' },
    give: [], reveal: 'Ba tiếng khấc, rồi cửa nhả. Sau cánh cửa là mùi giấy ướt.',
    hints: [
      'Xem mặt khắc của cả hai nửa chìa trước khi ghép.',
      'Mũi tên giữ cố định phần sống. Chỉ phần răng đổi chiều được.',
      'Thử cộng từng cột khi để thẳng và khi đảo đầu thanh răng. Ghép phần đã căn với sống, đưa chìa vào ổ.',
    ],
  },
  N1: {
    scene: 'phong-nhat-ky', label: 'Hộc hoá đơn', rect: rect(5, 25, 23, 29), after: ['S3'],
    text: 'Tìm liên khớp với dấu kẹp', mechanism: 'hình', lock: digits('06'),
    tools: ['guong'], missing: 'Tờ than in ngược. Phải có mặt phản chiếu để soi cả chữ lẫn lỗ.',
    prompt: 'Tờ than chữ ngược, góc rách trên phải, lỗ ở cột 1 và 4. Soi trái phải, mép trên vẫn ở trên. Chọn liên vừa cả hai lỗ kẹp.',
    give: ['can-phao', 'dau-nhan'],
    reveal: '“GIỮ TIN.” Dưới kẹp là tờ can phao và dấu nhận 22:16 của Viễn. Bìa hoá đơn còn ghi số lô xích.',
    hints: [
      'Tìm thứ có thể soi chữ ngược trong túi.',
      'Đừng xoay tờ giấy. Mép trên phải ở nguyên phía trên.',
      'Đếm lại từng lỗ từ mép đối diện, rồi tìm liên trùng cả hai vị trí. Giữ số không ở đầu.',
    ],
  },
  N2: {
    scene: 'phong-nhat-ky', label: 'Đồng hồ đôi', rect: rect(40, 9, 22, 27), after: ['S3'],
    text: 'Đưa hai thời điểm về giờ tháp', mechanism: 'số', lock: digits('23432347'),
    tools: ['dai-dong'], missing: 'Giấy đỏ chỉ thiếu một dải giờ tháp ở bên dưới. Dải nào có tiếng chuông?',
    prompt: 'Giấy đỏ: chuông 23:34, tàu im 23:47, màn 23:51. Dải dòng: chuông 23:30, màn 23:47. Hai máy đi cùng tốc độ. Chỉnh cả hai mặt về giờ tháp.',
    give: ['dau-im', 'dau-man'],
    reveal: 'Tàu im lúc 23:43. Màn xuống lúc 23:47. Hai dấu rơi vào lòng bàn tay, kèm tấm thẻ “Kim vẫn 8”.',
    hints: [
      'Hai nhãn giống nhau có thể thuộc hai đồng hồ khác nhau.',
      'Ghép dải dòng với giấy đỏ tại tiếng chuông. Thử lại ở tiếp điểm màn.',
      'Lùi từng giờ đỏ đúng bằng độ lệch của chuông. Điền tàu trước, màn sau.',
    ],
  },
  N3: {
    scene: 'phong-nhat-ky', label: 'Bàn hải đồ', rect: rect(30, 56, 38, 28), after: ['N1'],
    text: 'Dóng luồng qua hai vị trí phao', mechanism: 'hình', lock: dial('BR', 'BCR', 'BCR'),
    tools: ['can-phao'], zoom: 'ban-hai-do', missing: 'Thước xoay quanh chân tháp. Thiếu giấy can có lỗ kim của phao mới.',
    prompt: 'Gốc trái dưới. Tháp (0,0), phao cũ (1,2), phao mới (3,2). Trên hàng y = 4: B là Bến Trong (2,4), C là Bãi Cạn (4,4), R là Răng Lược (6,4). Kéo dài tia từ tháp qua từng phao. Chọn nơi tia gặp hàng ấy, cũ trước, mới sau.',
    give: ['la-che', 'dau-troi'],
    reveal: 'Cặp trắng cũ dẫn vào bến, cặp mới vào Răng Lược. Sương đánh dấu phao trôi lúc 22:03. Dưới thước có lá che hình đá.',
    hints: [
      'Lỗ kim giữ một đầu thước ở chân tháp.',
      'Mỗi lần chỉ đi qua một phao. Đừng nối hai phao với nhau.',
      'Từ hàng phao lên hàng đích, độ cao tăng gấp đôi. Khoảng ngang từ trục tháp cũng vậy.',
    ],
  },
  N4: {
    scene: 'phong-nhat-ky', label: 'Ổ dấu bên gáy sổ', rect: rect(72, 33, 21, 28), after: ['N2', 'N3'],
    text: 'Đóng dấu theo giờ thật và mở buồng đèn', mechanism: 'số',
    lock: dial('TNIM138704', 'IMNT', 'IMNT', 'IMNT', 'IMNT', ...Array(6).fill(numberWheel)),
    tools: ['dau-nhan', 'dau-im', 'dau-man', 'dau-troi'],
    missing: 'Bốn khuôn dấu quanh gáy sổ đều phải có mặt. Hãy đặt từng dấu lên bàn, chưa cần xếp thứ tự.',
    prompt: 'I là tàu im, M là màn, N là nhận, T là trôi. Đặt dấu sớm nhất sát gáy bên trái. Điền số phút giữa từng cặp dấu liền nhau.',
    give: ['tay-keo', 'chot-dau'],
    reveal: 'Ngăn sau bật ra, lộ tay kéo và chốt đầu chu kỳ. Nét Minh: “Đừng cho họ nhìn thấy hai chấm cùng một lúc.” Cửa buồng đèn đã mở.',
    hints: [
      'Đừng bỏ sót dấu trên tờ Viễn nhận.',
      'Đặt đủ các khuôn lên bàn. Lúc xoay vòng chữ chỉ đọc giờ tháp.',
      'Đổi mỗi giờ thành phút tính từ cùng một mốc. Trừ từng cặp kề nhau theo thứ tự từ gáy ra.',
    ],
  },
  D1: {
    scene: 'buong-den', label: 'Màn sắt', rect: rect(5, 19, 23, 39), after: ['N4'],
    text: 'Phá cặp trắng mà không tắt kho và bậc', mechanism: 'ánh sáng', lock: dial('2', '0123'),
    tools: ['la-che', 'tay-keo'], consume: ['la-che', 'tay-keo'], zoom: 'man-sat',
    missing: 'Màn cần tay kéo và lá che hình đá để thử đường sáng từ phía tàu.',
    prompt: 'Nhìn từ tàu, phao trắng không dời được. Tia cao ghép với phao thành cặp sai. Kho phải còn sáng, bậc phải dùng được. Nấc 0 không chắn; 1 chắn cao và kho; 2 chắn cao; 3 chắn cao và bậc. Chọn nấc.',
    give: ['lay-man'],
    reveal: 'Khung nhìn từ tàu chỉ còn một chấm trắng. Kho còn sáng, đường ra bậc vẫn thông. Lẫy màn đã giữ đúng nấc.',
    hints: [
      'Đứng về phía người trên tàu, không đứng sau bóng đèn.',
      'Không thể dời chấm ở ngoài biển. Hãy thử tay kéo với lá che.',
      'Loại mọi nấc làm tối kho hoặc che đường bậc. Trong phần còn lại, tìm nấc phá được cặp trắng.',
    ],
  },
  D2: {
    scene: 'buong-den', label: 'Trống đèn thấp', rect: rect(68, 53, 27, 24), after: ['N4'],
    text: 'Dựng lại nhịp đèn Bậc Tây', mechanism: 'ánh sáng', lock: dial('312', '123', '123', '123'),
    tools: ['ban-dap', 'chot-dau'], consume: ['chot-dau'], zoom: 'ban-den-tin-hieu',
    missing: 'Rãnh trống vừa bản dập ở chuông. Cần thêm chốt để biết vòng bắt đầu tại đâu.',
    prompt: 'Bản dập tĩnh, trái sang phải: • − • • − • • • −. Chấm là chớp, gạch là nghỉ. Đếm ô từ 1. Bắt đầu ở ô 6 theo chốt, đọc đúng một vòng. Mỗi cam ghi số chớp giữa hai lần nghỉ. Dùng mỗi cam 1, 2, 3 đúng một lần.',
    give: ['lay-nhip'],
    reveal: 'Từ tàu nhìn vào: ba chớp, nghỉ, một chớp, nghỉ, hai chớp, nghỉ. Lẫy nhịp tuột khỏi trống.',
    hints: [
      'Mép tờ dập chưa chắc là đầu vòng.',
      'Đặt chốt vào đúng ô rồi theo mũi tên, qua mép thì về ô đầu tờ.',
      'Ghi số chấm mỗi lần gặp gạch. Giữ nguyên nhóm vừa đọc đầu tiên khi lắp cam.',
    ],
  },
  D3: {
    scene: 'buong-den', label: 'Bàn thử ba thời điểm', rect: rect(32, 46, 30, 30), after: ['D1', 'D2'],
    text: 'Chạy thử rồi xoay chìa ở cửa thang ngoài', mechanism: 'ánh sáng',
    lock: dial('1M01K01K1', ...Array(3).fill(['01', 'MK', '01']).flat()),
    tools: ['cap-lay'], consume: ['cap-lay'],
    missing: 'Bàn chỉ nhận một cặp lẫy đã ghép. Qua cửa kính là Bậc Tây.', zoom: 'bac-tay',
    prompt: 'Gạt cần cho từng ảnh nhìn từ tàu. Kim luôn ở 8. Kéo màn đúng một lần lúc 23:47, không trả. Đèn thấp ban đầu tắt, chạy sau màn đúng một phút.',
    give: [],
    reveal: 'Chạy thử từ tàu: hai chấm trắng. 23:47, một chấm mất. 23:48, Bậc Tây chớp đúng nhịp. Kim vẫn 8. Chìa đã cắm trong cửa thang ngoài. Xoay rồi nhìn xuống bậc hoặc dọc tay vịn.',
    hints: [
      'Ghép hai lẫy. Đọc ba ảnh từ phía tàu, nhưng nhớ cả vệt bút dưới hầm.',
      'Nếu cắt nguồn, kim sẽ về không. Trên giấy có đoạn nào như vậy không?',
      'Chỉ đổi màn ở ảnh giữa, chỉ đổi đèn thấp ở ảnh cuối. Chạy thử rồi dùng chìa có sẵn ở cửa.',
    ],
  },
};

const water = {
  W1: {
    label: 'Giá ống', rect: rect(6, 13, 21, 25), after: ['H4'], give: ['ong-cong'],
    reveal: 'Ống cong còn tốt. Miệng loe hở đúng một vòng da.',
    hints: ['Nhìn lên tường trái.', 'Tìm ống đồng trên giá.', 'Chạm giá để lấy ống.'],
  },
  W2: {
    label: 'Túi da', rect: rect(30, 12, 11, 23), after: ['H4'], give: ['vong-da'],
    reveal: 'Vòng da còn mềm. Vừa khít miệng ống.',
    hints: ['Tìm đồ vá ống.', 'Túi treo cạnh giá.', 'Lấy vòng da trong túi.'],
  },
  W3: {
    label: 'Ba bình thông', rect: rect(24, 49, 28, 33), after: ['W1', 'W2'], give: ['bau-noi'],
    lock: digits('440'), mechanism: 'pour', tools: ['ong-kin'], consume: ['ong-kin'],
    missing: 'Ống phải kín mới rút được nước.',
    prompt: 'Chia đôi nước cho bình lớn và vừa. Chạm bình cho rồi bình nhận. Nước tự chảy đến khi nguồn cạn hoặc đích đầy. Không được đổ ra ngoài.',
    reveal: 'Nước vừa ngang khía, bầu nổi tuột khỏi chốt. Mang nó sang dãy van.',
    hints: ['Dùng bình bé đong bớt.', 'Đổ đầy bình vừa, sang bé rồi trả bé về lớn.', 'Dồn phần dư sang bé. Lặp lại ba bước trên.'],
  },
  W4: {
    label: 'Dãy van', rect: rect(53, 19, 28, 23), after: ['W3'], give: ['sap-ong'],
    lock: digits('2132'), mechanism: 'valves', tools: ['bau-noi'], consume: ['bau-noi'],
    missing: 'Ổ dưới dãy van vừa một bầu nổi.',
    prompt: 'Mỗi nấc cấp một phần cho cột dưới van, hai phần cho cột kế bên phải. Van cuối vòng về cột đầu. Sau nấc ba là không. Khớp cả bốn mực.',
    reveal: 'Bốn mực cùng khớp. Chốt bật ra một thỏi sáp ong. Ngăn lưới dưới chân đã mở.',
    hints: ['Xét từ cột cao nhất.', 'Muốn được tám thì van bên trái phải kịch.', 'Van cuối còn bù hai phần. Tính tiếp từ cột đầu.'],
  },
  W5: {
    label: 'Ngăn lưới', rect: rect(55, 61, 15, 18), after: ['W4'], give: ['giay-dau'],
    reveal: 'Giấy dầu vẫn khô. Miết sáp lên rồi áp vào đáy hòm.',
    hints: ['Tìm giấy khô.', 'Nhìn dưới dãy van.', 'Mở ngăn lưới sát nền.'],
  },
  W6: {
    label: 'Hòm đồ nghề', rect: rect(73, 62, 24, 27), after: ['W5'], give: [],
    lock: digits('1242'), mechanism: 'rubbing', tools: ['to-sap'], consume: ['to-sap'],
    missing: 'Miết sáp lên giấy mới lấy được dấu trong gỗ.',
    prompt: 'Chạm một thanh để dịch cả hàng sang phải một ô. Dấu cuối vòng về đầu. Đếm dấu nổi theo cột cho khớp hàng số dưới cùng.',
    reveal: 'Dưới đáy hòm, Minh vẽ tay trái của Yên. Ba nét chì thử độ cao tay vịn. Nét cuối vừa tầm tay con.',
    hints: ['Bắt đầu từ cột đầy.', 'Cột ba có dấu ở cả bốn hàng.', 'Bốn hàng lần lượt dịch một, hai, bốn rồi hai ô.'],
  },
};

const hotspots = {};
const locks = {};
const goals = [];

function addSpot(id, scene, label, area, requires, actions, useWith = {}) {
  scenes[scene].hotspots.push(id);
  hotspots[id] = { scene, label, rect: area, rectStatus: scenes[scene].optional ? 'measured' : 'provisional', requires, actions, useWith };
}

for (const [id, node] of Object.entries({ ...nodes, ...water })) {
  const { scene = 'ham-nuoc', after, tools = [], consume = [], fit, reveal } = node;
  const requires = after.map(done);
  const opened = flag(`lock:${id}`);
  const trying = `trying:${id}`;
  const placed = (tool) => `placed:${id}:${tool}`;
  const ready = tools.map((tool) => flag(placed(tool)));
  const open = [{ setFlag: trying }, say(node.prompt), { openLock: id }];
  const finish = [...node.give.map(give), { setFlag: `done:${id}` }, say(reveal)];
  goals.push({ id, text: node.text ?? node.label, after, done: done(id), hints: node.hints, optional: !!scenes[scene].optional });
  if (!node.lock) {
    addSpot(id, scene, node.label, node.rect, requires, [{ when: done(id), then: [say(reveal)], else: finish }]);
    hotspots[id].pickup = true;
    continue;
  }
  let reward = finish;
  if (fit) reward = [...fit.parts.map(give), say(fit.instruction)];
  if (id === 'D3') reward = [say(reveal)];
  const onOpen = [{
    when: { all: [{ scene }, ...requires, ...ready, flag(trying)] },
    then: [
      { clearFlag: trying }, ...consume.map(take),
      ...tools.map((tool) => ({ clearFlag: placed(tool) })), ...reward,
    ],
    else: [{ clearFlag: opened.flag }, say('Phải thử tại đúng ổ trước.')],
  }];
  locks[id] = { ...node.lock, mechanism: node.mechanism, prompt: node.prompt, onOpen };

  const inspect = node.missing ? [say(node.missing)] : [];
  if (node.zoom) inspect.unshift({ zoom: image(node.zoom) });
  const revisit = fit
    ? [{ when: done(id), then: [say(reveal)], else: [say(fit.instruction)] }]
    : [say(reveal)];
  const actions = [{
    when: opened, then: revisit,
    else: tools.length ? [{ when: { all: ready }, then: open, else: inspect }] : open,
  }];
  const useWith = {};
  const next = tools.reduceRight((thenReady, tool) => [{
    when: flag(placed(tool)), then: thenReady, else: [say(`Còn thiếu: ${items[tool].name}.`)],
  }], open);
  for (const tool of tools) {
    useWith[tool] = [{
      when: opened, then: revisit,
      else: [{ setFlag: placed(tool) }, ...next],
    }];
  }
  if (fit) useWith[fit.result] = [{ when: opened, then: [take(fit.result), ...finish] }];
  addSpot(id, scene, node.label, node.rect, requires, actions, useWith);
  Object.assign(hotspots[id], { tools, fit: fit?.result, detail: node.zoom && image(node.zoom) });
}

function connect(from, to, gate, up, down) {
  addSpot(`len-${to}`, from, `Lên ${scenes[to].name}`, up, [done(gate)], [{ goto: to }]);
  addSpot(`ve-${from}`, to, `Về ${scenes[from].name}`, down, [done(gate)], [{ goto: from }]);
}

connect('ham-may', 'thang-xoan', 'H4', rect(44, 47, 21, 18), rect(5, 78, 22, 18));
addSpot('len-ham-nuoc', 'ham-may', 'Hầm nước · tùy chọn', rect(26, 3, 19, 18), [done('H4')], [{ goto: 'ham-nuoc' }]);
addSpot('ve-may', 'ham-nuoc', 'Về Hầm máy', rect(4, 41, 18, 47), [], [{ goto: 'ham-may' }]);
connect('thang-xoan', 'phong-nhat-ky', 'S3', rect(75, 8, 20, 26), rect(4, 75, 21, 19));
connect('phong-nhat-ky', 'buong-den', 'N4', rect(76, 5, 20, 25), rect(4, 78, 22, 18));

addSpot('kim', 'ham-may', 'Kim đồng hồ và lời Kha', rect(7, 68, 16, 18), [], [
  say('Mùi dầu. Một tiếng gõ đều. Kha bảo cả đảo mất điện lúc đèn tắt. Làm sao cho biển tối mà kim vẫn chỉ tám?'),
]);
addSpot('lan-can', 'thang-xoan', 'Lan can thang xoắn', rect(75, 41, 19, 39), [done('H4')], [
  say('Một nét phấn đi lên. Duỗi thẳng thang từ chân đến đỉnh: 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24.'),
]);
addSpot('bat-up', 'phong-nhat-ky', 'Bát úp bên sổ giao ca', rect(73, 68, 20, 22), [done('S3')], [
  say('Sáu chiếc bát. Một cái úp. Lời giao ca của Minh: “Bậc trơn. Xuống thì bám tay vịn. Nhớ nghe con gọi.”'),
]);

const endings = {
  'got-khuyet': {
    image: '/img/end-ben-sang.jpg', alt: 'Bậc bến ướt trong ánh bình minh',
    label: 'Xoay chìa, nhìn xuống bậc vôi', rect: rect(42, 11, 22, 27),
    text: 'Cửa mở. Máy vẫn gõ đều dưới hầm. Dấu gót khuyết của Minh in trên vôi, chỉ có chiều đi xuống. Khăn trên tay vịn vừa xổ, để lộ số lô xích phao trên hoá đơn. Ông xuống bằng thứ đáng lẽ phải giữ phao.',
  },
  'khan-xo': {
    image: '/img/end-giong-noi.jpg', alt: 'Máy thu và cuộn băng bên cửa sổ nhìn ra tháp',
    label: 'Xoay chìa, nhìn dọc tay vịn', rect: rect(70, 12, 23, 29),
    text: 'Cửa mở. Nhìn xuống cuối thang, thấy một đầu khăn đang bay trên tay vịn. Dưới khăn, số lô trên mắt xích trùng với lô xích phao ở hoá đơn. Ông xuống bằng thứ đáng lẽ phải giữ phao. Máy vẫn gõ. Trên bậc vôi, gót khuyết của Minh không có dấu trở lên.',
  },
};

for (const [id, ending] of Object.entries(endings)) {
  addSpot(id, 'buong-den', ending.label, ending.rect, [flag('lock:D3'), { notFlag: 'won' }], [
    { setFlag: `ending:${id}` }, { setFlag: 'done:D3' }, say(ending.text),
  ]);
}

const win = { all: [
  { scene: 'buong-den' }, ...goals.filter(goal => !goal.optional).map((goal) => goal.done),
  { any: Object.keys(endings).map((id) => flag(`ending:${id}`)) },
] };

export const withWater = {
  extension: { version: 1, scene: 'ham-nuoc', entrance: 'ham-may' },
  start: 'ham-may', rectStatus: 'provisional', scenes, hotspots, items, combine, locks, goals, pressure, endings, win,
};

const core = (table, keep) => Object.fromEntries(Object.entries(table).filter(([id, entry]) => keep(entry, id)));
const mainSpots = core(hotspots, (spot, id) => !scenes[spot.scene].optional && id !== 'len-ham-nuoc');
const mainScenes = core(scenes, scene => !scene.optional);
mainScenes['ham-may'] = { ...scenes['ham-may'], hotspots: scenes['ham-may'].hotspots.filter(id => mainSpots[id]) };

export default {
  start: withWater.start, rectStatus: withWater.rectStatus, scenes: mainScenes, hotspots: mainSpots,
  items: core(items, item => !item.optional), combine: combine.filter(recipe => !items[recipe.result].optional),
  locks: core(locks, (_, id) => mainSpots[id]), goals: goals.filter(goal => !goal.optional), pressure, endings, win,
};
