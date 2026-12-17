# Tín Hiệu Cuối · nối chín câu vào bàn đài

Đối chiếu [dữ liệu](../../data/game3/puzzles.json) với [main.js](../../src/game3/main.js), [shell.js](../../src/game3/shell.js) và các tệp trong `src/game3/puzzles/` tại `8abc787`. Đây là hợp đồng đề xuất, không phải chín màn đã chạy. Các giá trị sau dấu **→** là mẫu kiểm nội bộ, không điền vào giao diện. Cát Lam và quy ước của trạm đều hư cấu.

## Những gì nạp được

| Thành phần | Hiện trạng và việc cần làm |
|---|---|
| `main.js`, `dial.js` | **Thiếu `dial.js`** nên import tĩnh `createDial` chặn cả trang trước khi dựng `Shell`. Hai trạm `tan-so` (6240 kHz), `giai-ma` (273 Hz) chỉ là mẫu. Thay cả mảng mẫu, không nối thêm T1–T9 vào cuối. |
| `morse.js` | **Chưa có**. `audio.morse(code)` nhận dấu chấm, gạch và khoảng trắng; không giữ được cực im và độ dài các đoạn trong T2. |
| `logic.js` | **Chưa có**. `cipher.js` cần `caesar`, `shiftChar`; `circuit.js` cần `validateCircuit`. Cả hai tệp giao diện có mặt nhưng đều lỗi import. Trình kiểm Node không phải thư viện giao diện. |
| `reverse.js` | Nạp được `createReverseTape({script, transcript, answer, onSolve})`. Nó đảo một dãy âm `{tone,dur,noise?}`, tô chữ và chấm một ô `___`. Không tự ghép mảnh, đảo mép hay đảo từng dãy từ. Khi phát còn tự bật lại âm thanh. |
| Phần mới | Cần bộ chọn hai bờ T1, đọc xung theo cực T2, mở rộng mạch T3 và bánh mã T4, bàn ráp băng T5, **bốn mô-đun chưa có** `clocks`, `discs`, `frames`, `mix` cho T6–T9 và màn quyết định. Các tên hàm mới bên dưới là đề xuất. |

## Hợp đồng với Shell

- Duyệt `data.puzzles`, giữ `id`, `title`, `requires`, `hints`; gán `brief = [prompt, rules].join(' ')`, `room = '/img/g3-' + ảnh + '.jpg'` theo bảng. Hiện `data.intro` một lần, không dùng nó làm lời giải. `requires` là **và**, không ép chơi theo số thứ tự. T2/T3 có thể đổi chỗ, T7 không phải chờ T5 hoặc T6.
- `mount(box, ctx)` trả `{el, destroy(), reset?()}`. `Shell.select()` tự gắn `el` nếu cần và `unmount()` gọi `destroy()` khi đổi trạm. Dừng bộ hẹn giờ, âm, thao tác kéo và bỏ callback cũ. `ctx` hiện chỉ có `solve(text)`, `hint()`, `audio`.
- Quy ước cho hàm mới: `createX({ ...thamSố, onSubmit })`. `onSubmit(candidate)` trả `{ok, reason?}`; kiểm đủ cấu trúc, thứ tự và ràng buộc, suy ra các trường dẫn xuất từ thao tác thật. Chỉ khi đúng mới lưu kết quả rồi gọi **một lần** `ctx.solve(puzzle.reveal)`. Không truyền cả `answer` vào DOM hoặc truyền object cho `solve`: nhật ký chỉ giữ chuỗi. `onLock` của núm hay `onSolve()` không đối số của mô-đun cũ chưa đủ để thu bài làm.
- `Shell` chỉ lưu `solved`, `hints`, `log`, `current`. Có thể dựng lại `results[id]` từ `puzzle.answer` **chỉ cho id đã giải** vì cả chín câu có nghiệm duy nhất. Không suy từ văn bản `log`. Nếu lưu riêng bài làm, thêm `results` vào bước khôi phục, `persist()` và `restart()`. Tách phiên bản lưu của hai trạm mẫu để không sót nhật ký cũ. Khi quay lại trạm đã xong, cho đọc thẻ kết quả thay vì bắt giải lại.
- `solve()` hiện không kiểm tra khoá hoặc trạm đang mở. Bỏ callback từ lần gắn cũ, từ id bị khoá hoặc đã xong. Chỉ một lớp phát tiếng thành công (cả `Shell` và các mô-đun cũ đang gọi `audio.success()`).

## Bản đồ giao diện

| Câu và `type` | Cần | Mô-đun | Ảnh đề xuất |
|---|---|---|---|
| T1 · `tune` · Giữa hai bờ nhiễu | — | `dial` + ghim hai bờ | `may-thu` |
| T2 · `morse` · Chữ nằm ở chỗ im | T1 | `morse` theo dải im/rè | `dai-vo-tuyen` |
| T3 · `patch` · Vết dây trên nỉ | T1 | `circuit` + luật hoán vị | `bang-noi-mach` |
| T4 · `wheel` · Liên giấy không được đi | T2 | `cipher` hai bánh và chọn liên | `so-tay-ma` |
| T5 · `tape` · Dán từ mặt lưng | T3 | `splice` mới, `reverse` chỉ nghe thử | `may-ghi-am` |
| T6 · `clocks` · Hai lần 23:47 | T4, T5 | `clocks` mới | `so-tay-ma` |
| T7 · `discs` · Nhịp dưới chân tháp | T3, T4 | `discs` mới | `cua-so-bao` |
| T8 · `frames` · Sáu giây bên kia phút | T6, T7 | `frames` mới | `may-ghi-am` |
| T9 · `mix` · Phần trắng | T8 | `mix` mới | `dai-vo-tuyen` |

## Tham số và kết quả

Trong mỗi mục, `input` là **toàn bộ** `puzzle.input` của chính câu ấy. `Tn` trong biểu thức là `results.Tn` đã mở. Luôn có cách chạm chọn thay kéo, đọc số hoặc chữ thay nghe. Giữ ba gợi ý trong JSON theo đúng thứ tự, không trộn gợi ý của hai màn mẫu.

### T1 · `createTuner({input, onSubmit})`

`dialRange:[600,660]`, `unit:'kHz'`, `reference:{dial:604,actual:600}`, tám cặp `[vị trí,số răng]` trong `peaks`, `width:12`, `teeth:[2,3]`, `channels:[612,618,624,630,642]`. Núm `createDial` cần `min:600, max:660, step:1, label:'kHz'`; nếu dùng `target:622, tolerance:0` chỉ để thử kim thì **không** gọi `solve` khi giữ đúng mức. Thêm hai ghim, ô chọn kênh thật và nút xác nhận. Kiểm răng theo trái/phải, độ rộng, trung điểm, rồi trừ sai lệch máy trước khi tra kênh. → `{edges:[616,628],dial:622,actual:618}`.

### T2 · `createMorseStrip({input, onSubmit})`

Vẽ nguyên `runs` (37 độ dài) xen kẽ từ `first:'im'`. `unit:2` là **ô mỗi nhịp**, không phải giây. Cho chọn cực, ngắt chữ và ngắt cụm, tra đúng `alphabet` cục bộ. Chia thời lượng cho `unit`: cực mang tin dùng `marks` (1 chấm, 3 gạch); cực kia dùng `gaps` (1 trong chữ, 3 hết chữ, 7 hết cụm). Nếu nghe, phát âm ở vùng rè, giữ đúng khoảng im; không phát lại chuỗi đã giải. → `{polarity:'im',groups:['P6','32']}`.

### T3 · `createCircuit({nodes, rules, onSolve})` mở rộng

`nodes` gồm `inputs` A–E theo thứ tự `{id,kind:'source'}` và `outputs` 1–5 dạng `{id:String(port),kind:'target'}`. `rules` lấy `input` kèm `maxWires:5`. `toWire` hiện tạo `{from,to,p1,p2}`; chuẩn hoá dây kéo ngược, đổi id đích về số, cấm nối cùng cột và dùng một đầu hai lần. `validateCircuit(wires,rules)` trả `{ok,reason?,mapping?}`. Khi đủ dây, kiểm `below` (C = A + 2), `adjacent` (B, D), `above` (E < D) và `crossings:4` bằng **số cặp nghịch thế**, không đếm điểm cắt trên hình hoặc bật `forbidCross`. Chuyển `mapping` qua `onSubmit` thay cho callback rỗng. → `{A:1,B:4,C:3,D:5,E:2}`.

### T4 · `createSlipWheels({input, groups:T2.groups, onSubmit})`

`createCipherWheel({alphabet,cipherText,expectedPlain,onSolve})` hiện chỉ dịch đều một nấc chung. Cần chọn `slip` trong `input.slips` (`'05'`, `'06'`, `'09'`), giữ số không đầu; dùng `alphabet` A–Z. Đối chiếu liên với số sau P, rồi đặt hai bánh theo từng chữ số của cụm sau. Lùi luân phiên lẻ/chẵn, chỉ tăng chỉ số khi gặp chữ cái; giữ khoảng trắng và `/`. Nộp cả liên, nấc và lời chép. → `{slip:'06',steps:[3,2],plain:'PHAO TROI / GIU TIN'}`.

### T5 · `createSplice({input, start:T3[input.startPort], end:T3[input.endPort], onSubmit})`

`startPort:'C'`, `endPort:'D'` cho hai mép 3 và 5, **không** bắt đầu bằng mảnh C. Chọn đủ năm `pieces:{id,edges:[vào,ra],words:string[]}[]`, mỗi mảnh một lần. `forward:'B'` cố định dấu `+`. Dấu `-` đảo cả hai mép và thứ tự từ trên bản sao của mảnh. Kiểm hai biên cùng từng mối nối; chữ đọc được là `words` nối bằng khoảng trắng. → `{order:['D-','B+','A-','C+','E-'],text:'Sáo Nâu. Chúng tôi thấy hai chấm trắng. Giàn phát gãy.'}`. Không lấy một từ điền khuyết làm điều kiện qua màn.

### T6 · `createClocks({input, onSubmit})`

`offsetRange:[-10,10]` bước một phút, `tower:{bell:'23:30',curtain:'23:47'}`, `red:{bell:'23:34',silence:'23:47',call:'23:49',curtain:'23:51'}`, `current:[8,8,8]`. Trượt dải đỏ so với tháp, khớp **cả hai** mốc. Độ lệch = đỏ trừ tháp. Nhập ba giờ `HH:mm`, trừ độ lệch để đổi về tháp; tính khoảng xuôi theo vòng ngày. Vệt dòng phải liền, không có nút cắt điện. → `{offset:4,silence:'23:43',call:'23:45',curtain:'23:47',gap:4}`.

### T7 · `createDiscs({input, required:[T3[input.litPort], Number(T4.slip)], onSubmit})`

`size:12`, `sectorSize:4`, hai dãy lỗ `brass`, `mica`, `litPort:'E'`, `dark:[0,7]`, `counts:[1,2,3]`. Hai núm xoay độc lập cộng nấc theo modulo 12. Sáng ở giao hai tập lỗ, bắt buộc có 2 và 6, không có 0 và 7. Đếm theo cung từ ô 0, kiểm mỗi số dùng một lần; **không sắp lại nhịp**. → `{brass:5,mica:8,lit:[1,2,3,6,9,11],pulse:[3,1,2]}`.

### T8 · `createFrames({input, offsetMinutes:T6.offset, pulseSeconds:T7.pulse, onSubmit})`

`startTower:'00:12:56'`, `firstHole:1`, `lastHole:5`, mười `frames:{id,red,holes:[vào,ra],sample}[]`. Chọn bốn khung có thứ tự. Đổi sang giờ đỏ bằng **cộng** độ lệch phút, sau đó cộng dồn giây: 00:16:56, 00:16:59, 00:17:00, 00:17:02. Nhiều khung trùng giây; so cả hai biên và cả ba mối nối. Trích mẫu có dấu, kể cả số không. → `{frames:['R','M','S','V'],noise:[3,-1,0,5]}`.

### T9 · `createMixer({input, noise:T8.noise, onSubmit})`

Ba cần số nguyên trong `range:[-2,2]`, mỗi cần một hàng `tracks` A `[1,1,0,1]`, B `[0,1,1,-1]`, C `[1,0,1,1]`. Hiện bốn tổng `noise[index] + Σ(mức × hàng[index])`. Không lấy trị tuyệt đối hay cắt mẫu. So đồng thời với `target:[0,0,0,0]`. → `{A:-1,B:2,C:-2}`.

## Quyết định sau T9

`showFinale()` hiện chỉ liệt kê nhật ký với câu báo đã phát. Thay phần này bằng `createDecision({prompt, publicReport, endings, selectedId, onChoose})` từ `data.decision` khi đã giải `decision.after` và đủ chín câu. Đây không phải T10. Luôn phát `publicReport`; `onChoose(id)` nhận `air` (công khai phần sau tiếng gõ) hoặc `seal` (chỉ Yên). Hiện `text` của đúng nhánh, lưu id, khôi phục khi tải lại và xoá khi chơi lại. Nhật ký người phục dựng có thể chứa `T9.reveal`; **không** dùng `fillLog` làm bản phát công khai của nhánh `seal`.

Kiểm dữ liệu bằng `node data/game3/scripts/validate-game3.mjs`. Khi có giao diện, thử cả T2 trước T3 lẫn T3 trước T2; tải lại sau T4 và T8, chơi tắt âm; thử T8 đúng giây nhưng sai lỗ và thử khôi phục riêng từng kết.
