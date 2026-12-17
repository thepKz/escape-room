# Kết quả vòng 1 · lane/astra-egg

Hoàn tất các đầu việc của [BRIEF-1](BRIEF-1.md). **Mốc cần giữ khi ghép ba game:** tàu im lúc 23:43 giờ tháp, tức 23:47 trên dải đỏ. Đèn tắt ngoài biển lúc 23:47 giờ tháp, tức 23:51 trên dải đỏ. Không gom hai sự kiện vào một phút.

## Bàn giao

| Tệp | Nội dung |
|---|---|
| [Phản biện](critique.md) | 8 điểm yếu của concept, thay đổi cụ thể và cách thử từng điểm. |
| [Sổ dựng cảnh](bible.md) | 6 người, 3 cặp đối chất, 14 tài liệu gợi ý cho bàn hồ sơ, sự thật cuối cùng và 361 mốc phút từ 20:00 ngày 14/11 đến 02:00 ngày 15/11/1999. |
| [Phòng Đèn](game2-phong-den.md) | 4 phòng, 14 nút, vật phẩm, cách ghép, khoá, lời giải và điều kiện thoát. Dự kiến 67 phút, không thua ở phút 90. |
| [Tín Hiệu Cuối](game3-tin-hieu-cuoi.md) | 9 câu, hai nhánh điều tra đan nhau, 27 gợi ý, thao tác cảm ứng 390×844 và chuột, phụ đề, phím, lưu lượt và 2 cách phát đoạn kết. Dự kiến 58 phút giải. |
| [Dữ liệu đài](../../data/game3/puzzles.json) | Đầu vào, quy tắc, phụ thuộc, đáp án, gợi ý, lời lộ sau chốt và hai bản kết. |
| [Trình kiểm](../../data/game3/scripts/validate-game3.mjs) | Node thuần, không cài gói. Đặt `scripts/` trong `data/game3/` để không ghi ngoài hai thư mục được phép. |

## Kiểm nghiệm

Chạy từ gốc repo với Node v24.18.0. `node --check data/game3/scripts/validate-game3.mjs` đạt. Lệnh `node data/game3/scripts/validate-game3.mjs` tính nghiệm từ đầu vào và kết quả các nút trước, yêu cầu đúng một nghiệm rồi mới đối chiếu `answer`. Đầu ra nguyên văn:

```text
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

Lần chạy đầu bắt được **hai đường ghép hợp lệ ở T8**. Đã đổi lỗ của hai khung nhiễu H và K để đường phụ vẫn đi đúng giờ nhưng kết thúc sai lỗ. Đã cập nhật cả bảng khung trong tài liệu. Không dùng lời giải T9 để loại trừ ngược ở T8.

Kiểm bổ sung bằng Node chạy tại chỗ, không tạo tệp thử:

- Truyền bản sao JSON qua `node data/game3/scripts/validate-game3.mjs -`. Trình kiểm bác đúng **19/19** ca, gồm sửa lần lượt đáp án của cả 9 câu, tạo nhiều nghiệm hoặc mất nghiệm, làm hỏng xung, cạnh, gợi ý và nhánh kết.
- So từng dòng thời gian qua nửa đêm, kiểm 8 mốc cốt truyện. Đối chiếu 9 màn, 27 gợi ý, 9 đoạn sau chốt, dải Morse và 10 khung băng với JSON; kiểm liên kết nội bộ. Đạt.
- Kiểm thứ tự phụ thuộc của tháp và thử riêng các quy tắc của 14 nút bằng dữ kiện trong đặc tả. Mỗi nút cho một cấu hình đích, không tính thứ tự thực hiện các thao tác độc lập.

Vòng này bàn giao **thiết kế và dữ liệu**, không có giao diện chạy trong nhánh để chụp màn hình. Thời lượng là ước tính; khi có bản dựng cần thử thực tế hai kích thước, đặc biệt lúc đổi chiều băng T5 và khi tải lại giữa T8.
