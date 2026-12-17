# Vòng 2 · Bàn hồ sơ, lịch rợn và phút đầu

Nhánh `lane/astra-egg-2`. Bước 0: `git merge main` → `Already up to date.` Đã hoàn tất ba phần dữ liệu và kiểm tra. Các địa danh, nhân vật, tín hiệu và tập tục trong trò chơi đều hư cấu.

## 1. Bàn hồ sơ

`data/game1/board.json` đặt 14 tài liệu trên bàn 3200 × 2000. Vệt nước đi từ cửa kho sáng trên D08 qua lời ghi mất điện ở D02 tới nét bút trên D11. Câu mở lấy từ `case.json`: “Cùng một phút không?”. Năm lời khai nằm phía trên; bản luồng và giấy nhận ở trái, sổ trực và ảnh bậc thang ở phải. D12 nằm dưới D11 để tiện so hai thước giờ. Không khoá các tờ ngoài vệt nước.

- `x,y` tính từ góc trái trên của bàn đến góc trái trên tờ **trước khi xoay**. `rotation` tính bằng độ quanh tâm, chiều dương theo chiều kim đồng hồ. `z` lớn hơn nằm trên. `waterTrail[].path` là các điểm trên bàn sau xoay; hai đoạn kề dùng chung đầu mút.
- `faces[0]` là mặt bày ra. `pointIds` định vị điểm, không thay chuỗi `actions` trong hồ sơ. D14 bày ảnh có thước, phải lật mới đọc được hướng. `imageId` tra theo `id → out` ở `assets-src/manifest.json` và `assets-src/manifest.d/*.json`; cả 13 ảnh đã có trong `public/img`.
- Kiểm tra cắt hai hình chữ nhật đã xoay, lấy diện tích giao chia cho diện tích tờ nhỏ hơn. Quá 15% cần mục `{above, below, reason}` trong `intentionalOverlaps`. Không có ngoại lệ; cặp chồng nhiều nhất là D08 trên D02 (7,98%).

## 2. Lịch rợn

`data/shared/scares.json` theo mục 3–4 của `docs/council/02-horror-viet.md`. `trigger.event` và các điều kiện đi kèm xác định cơ hội phát, `minPlayMin` là ngưỡng phút chơi thực trong từng game, không phải giờ trên chứng cứ. Dừng `playClock` khi tạm dừng hoặc ẩn trang. Chỉ phát một lần mỗi mã. Khi bật yên tĩnh, dùng `quiet`; nếu chỉ tắt cú giật, thay riêng M10 và M13 bằng `quiet`.

- M14 từ L1 lên L2 nên tính nhịp ở mức cao hơn. M15 giữ `sourceLevel: L4` của tài liệu gốc, dùng `level: L2` để giữ khoảng cách trong thang L1–L3 của brief. Đây là khoảng lặng 7 giây (bản êm 4 giây), không có cú giật thứ ba.
- Ba dấu `[M]` là chữ ở mép điện báo, võng đay và Morse vọng. Ảnh M02 thuộc chuyến thay ca cũ, không đổi số người trên Sáo Nâu. Bản tin M14 là bản thu riêng, không dùng tần số này làm đáp án T1. Không cộng ba `chills` của hồ sơ vào lịch 15 mã.
- Mỗi ván mô phỏng đi đủ ba game, đổi tốc độ và thời điểm thao tác, thử yêu cầu đến sớm, bận quá 90 giây, thả tay và nạp lại trạng thái. Kiểm riêng cả mốc gốc lẫn thời điểm đã xếp lịch. Yêu cầu trước phút 8 không phải lượt phát. Hạt giống cố định để tái hiện lỗi.

## 3. Phút đầu

`data/shared/onboarding.json` theo `docs/user-flow.md` §2.3. S05 tập trên giấy, S06 mở cửa bằng chìa tập, S07 bắt sóng và gõ chấm–gạch. Không dùng đáp án thật. `durationSec` là ngân sách, không tự vượt bước khi hết giờ. Chỉ chuyển khi nhận `successEvent` khớp `trigger` kế tiếp. S05 có năm thao tác và nút bắt đầu; S06 chỉ cho thấy ba bấc, không tiêu gợi ý; S07 tự mở bản chép nếu tắt tiếng.

`text` dùng cho cảm ứng và làm mặc định; chuột ưu tiên `mouseText`, nút thay thế dùng `buttonText` sau 8 giây nếu chưa nhận cử chỉ. Mỗi lần chỉ hiện một câu. Luôn cho bỏ qua tới `nextScreen` và nhắc một lần khi dùng công cụ lần đầu.

Phạm vi là dữ liệu và validator. Các sự kiện cùng đích `[data-practice='…']` là quy ước cho cảnh tập; chưa nối vào `src/`, chưa kiểm tra thao tác trong trình duyệt hay phát âm thanh thật.

## Kiểm tra

Node.js v24.18.0. Cả 5 validator trả mã 0. Đầu ra dưới đây có lời giải nội bộ.

```text
> node data/game1/scripts/validate-board.mjs
Bàn 3200×2000: 14 tờ, 31 mặt, 38 điểm, 13 ảnh có trong manifest và public/img.
Vệt nước liền D08 → D02 → D11. Chồng trên/dưới: D10/D09 2.74%; D14/D01 5.95%; D02/D11 3.26%; D08/D02 7.98%. Ngoại lệ: 0.

> node data/shared/scripts/validate-scares.mjs
15 khoảnh khắc (5/6/4). L3: M10 (game 2), M13 (game 3). [M]: M03, M08, M13.
1000 ván × 3 game, hạt giống 2347, tốc độ 0,5–3×: 1774 yêu cầu trước phút 8, 310 lượt giãn nhịp.
Đạt: 8 phút đầu yên, L2+ cách ≥ 6 phút, L3 cách ≥ 10 phút, trước/sau L3 ≥ 10/8 phút. Không phát lặp.

> node data/shared/scripts/validate-onboarding.mjs
Game 1 (S05): 6 bước, 60 giây, dài nhất 10 từ. Đạt cả cảm ứng, chuột và nút thay thế.
Game 2 (S06): 5 bước, 60 giây, dài nhất 9 từ. Đạt cả cảm ứng, chuột và nút thay thế.
Game 3 (S07): 4 bước, 60 giây, dài nhất 10 từ. Đạt cả cảm ứng, chuột và nút thay thế.

> node data/game1/scripts/validate-game1.mjs
Hồ Sơ Lam Đảo · 14 tài liệu, 38 vị trí, 6 phép chồng
F1: 4 nhóm, 4 tài liệu, 3 gợi ý · Bùi Viễn / 22:16 / GIỮ TIN
F2: 4 nhóm, 3 tài liệu, 3 gợi ý · -4 / 23:43 / Trước
F3: 4 nhóm, 4 tài liệu, 3 gợi ý · Không / 8 / Màn sắt
F4: 4 nhóm, 5 tài liệu, 3 gợi ý · Tạ Thu Yên / 23:45 / Tháp / Xuống Bậc Tây
F5: 4 nhóm, 5 tài liệu, 3 gợi ý · Tạ Quang Minh / Đá Răng Lược / Thang ngoài xuống Bậc Tây
ĐẠT: 5/5 đáp án đủ chứng cứ; 3 khoảnh khắc; tối đa 100 điểm.

> node data/game3/scripts/validate-game3.mjs
T1 OK · 1 nghiệm · {"edges":[616,628],"dial":622,"actual":618}
T2 OK · 1 nghiệm · {"polarity":"im","groups":["P6","32"]}
T3 OK · 1 nghiệm · {"A":1,"B":4,"C":3,"D":5,"E":2}
T4 OK · 1 nghiệm · {"slip":"06","steps":[3,2],"plain":"PHAO TROI / GIU TIN"}
T5 OK · 1 nghiệm · {"order":["D-","B+","A-","C+","E-"],"text":"Sáo Nâu. Chúng tôi thấy hai chấm trắng. Giàn phát gãy."}
T6 OK · 1 nghiệm · {"offset":4,"silence":"23:43","call":"23:45","curtain":"23:47","gap":4}
T7 OK · 1 nghiệm · {"brass":5,"mica":8,"lit":[1,2,3,6,9,11],"pulse":[3,1,2]}
T8 OK · 1 nghiệm · {"frames":["R","M","S","V"],"noise":[3,-1,0,5]}
T9 OK · 1 nghiệm · {"A":-1,"B":2,"C":-2}
ĐẠT · 9 câu · 58 phút dự kiến · 3 gợi ý/câu · 2 nhánh kết
```

Ngoài validator, `node --test tests/game1-case.test.mjs tests/game1-clocks.test.mjs src/game2/engine.test.mjs` đạt 18/18. Dùng tên tệp cụ thể vì Node ở đây không nhận đối số thư mục `tests/`. Thử thêm 18 biến thể dữ liệu trong bộ nhớ: nhận đúng biên 15% và ngoại lệ có lý do; chặn các ca sai diện tích, điểm, ảnh, đường nước, nhịp, cấp độ, dấu mơ hồ và bước hướng dẫn. Không sửa dữ liệu gốc để thử.
