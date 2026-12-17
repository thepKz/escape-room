# Kết quả vòng 1 · Hồ Sơ Lam Đảo

**Nhánh:** `lane/astra-egg-2` · **Phạm vi:** `docs/astra2/` và `data/game1/`. Gói bàn giao là thiết kế, nội dung và kiểm định dữ liệu; không thay giao diện, không sửa làn 1, không đẩy nhánh lên máy chủ.

## Bàn giao

- [Bối cảnh Việt Nam 1999](viet-context.md): địa dư và chức danh, bảy mẫu giấy, cách dùng điện thoại và đài, chợ bến, đồ vật, tín ngưỡng, 12 lỗi thời đại có mốc đối chứng. Giá quầy và phôi giấy là đạo cụ hư cấu. Bài soi lỗi tách khỏi bộ 14 tờ, không đòi người chơi biết lịch sử ngoài bàn.
- [Thiết kế bàn](game1-design.md): 14 tài liệu gồm năm lời khai, năm trọng điểm, 15 gợi ý, năm bẫy, ba khoảnh khắc rợn. Hai nhãn 23:47 mở ra hai cách đọc; người chơi tự căn giờ bằng hai mốc trước khi sửa biên bản. Mỗi phiếu cần bốn nhóm dây; chỉ đoán đáp án không có điểm.
- [Dữ liệu bàn](../../data/game1/case.json): 38 vị trí có bản chữ và thao tác mở, sáu phép chồng, 20 nhóm bằng chứng với 21 cách nối cụ thể (một nhóm có hai cách), các ô đáp án và điều kiện ký. Không để lộ phần kết của đài.
- [Đối chiếu](conflicts.md): ghi những chỗ cần thống nhất với làn 1, đặc biệt phân biệt giờ dập nhận 22:16 với lệnh viết lúc 22:17 và phân biệt ảnh thử giày với ảnh trong cuộc tìm kiếm.

## Khớp cốt truyện

Đã đọc lại `../escape-room-astra/docs/astra/bible.md` khi có bản nhân vật, khi có bảng phút và sau các bước dữ liệu, kiểm định. Bản so cuối có SHA-256 `1D3BF6178334E8F7814005D0C3B6D82EAD5C3818255DAEF7F26DC68F029E4A88`. Đã kiểm 361 nhãn phút liên tục từ 20:00 ngày 14 đến 02:00 ngày 15/11/1999, sáu câu của ba cặp dưới đây khớp nguyên văn. Đã đối chiếu thêm `game2-phong-den.md` N1–N4 và `game3-tin-hieu-cuoi.md` T6.

| Cặp | Phép bác trên bàn | Giới hạn |
| --- | --- | --- |
| Viễn ↔ Mộc | D04/D06 + than D10 soi sang D09. Phiếu đã điền đến tay Viễn 22:16, chưa qua nửa đêm. | Không điền tên người đồng ký vật tư. |
| Kha ↔ Sương | D05/D07 + ảnh D08 lúc 23:51 đỏ = 23:47 tháp. D11 vẫn 8 khi màn khép. | Tàu đã im từ 23:43, không đổ cho mất điện. |
| Yên ↔ Mộc | D03/D06 + 23:49 đỏ ở D12 = 23:45 bên lề D01. | Gọi xuống bậc, không sai cha ra biển. |

## Lệnh kiểm và đầu ra

Brief vừa giới hạn hai thư mục vừa nêu `scripts/validate-game1.mjs`. Đặt [script Node thuần](../../data/game1/scripts/validate-game1.mjs) **tương đối với `data/game1/`** để không sửa `scripts/` ở gốc. Không cần cài gói. Đã chạy bằng Node v24.18.0 từ gốc repo:

```sh
node --check data/game1/scripts/validate-game1.mjs
node data/game1/scripts/validate-game1.mjs
```

Cả hai trả mã 0. Lệnh đầu không in gì. Đầu ra lệnh sau:

```text
Hồ Sơ Lam Đảo · 14 tài liệu, 38 vị trí, 6 phép chồng
F1: 4 nhóm, 4 tài liệu, 3 gợi ý · Bùi Viễn / 22:16 / GIỮ TIN
F2: 4 nhóm, 3 tài liệu, 3 gợi ý · -4 / 23:43 / Trước
F3: 4 nhóm, 4 tài liệu, 3 gợi ý · Không / 8 / Màn sắt
F4: 4 nhóm, 5 tài liệu, 3 gợi ý · Tạ Thu Yên / 23:45 / Tháp / Xuống Bậc Tây
F5: 4 nhóm, 5 tài liệu, 3 gợi ý · Tạ Quang Minh / Đá Răng Lược / Thang ngoài xuống Bậc Tây
ĐẠT: 5/5 đáp án đủ chứng cứ; 3 khoảnh khắc; tối đa 100 điểm.
```

Chạy `node scripts/validate-game1.mjs` từ `data/game1/` cho cùng kết quả. Có thể đưa tệp khác làm đối số, hoặc dùng `-` để đọc JSON từ đầu vào chuẩn.

**Thử phản chứng:** chạy lại trên các bản sao trong bộ nhớ, không sửa tệp gốc. Cả 11/11 mẫu lỗi đều trả mã 1: tài liệu không có, vị trí sai ở dây thay thế, nhóm rỗng, thiếu đáp án, sai giờ, đảo thứ tự thời gian, trùng dây khớp, vòng phụ thuộc, ngược chiều bác, dùng nhầm câu đối chất, thiếu chuông khi chồng. Đảo hai đầu mọi dây `khớp` vẫn đạt. Đã so riêng toàn bộ 38 mã vị trí và 21 dây trong JSON với bảng thiết kế.

Chưa chạy thử với người chơi hay đo trên giao diện. Thời lượng 60–90 phút và các tình huống nghiệm thu cảm ứng, bàn phím trong thiết kế là mục tiêu cho bước dựng bàn, không phải kết quả đo.
