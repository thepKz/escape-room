# Điều phối làn (cập nhật 17/12 17:55)
| Làn | Mô hình | Worktree / nhánh | Sở hữu | Trạng thái |
|---|---|---|---|---|
| main (Claude) | claude | escape-room / main | hạ tầng, hub, tích hợp, gate, đo hotspot, ảnh | đang chạy |
| astra-egg | gpt-6.3-astra ultra (egg_gw) | escape-room-astra / lane/astra-egg | vòng 2: data game 2; vòng 3: Game 3 chơi trọn | vòng 2 chạy, vòng 3 tự nối |
| astra-egg-2 | gpt-6.3-astra ultra (egg_gw) | escape-room-astra2 / lane/astra-egg-2 | vòng 2: board, lịch rợn, onboarding; vòng 3: Game 1 chơi trọn | vòng 2 chạy, vòng 3 tự nối |
| Sonnet 9router (cc/claude-sonnet-5-5) | qua scripts/llm-files.mjs | main (không worktree) | mã nền nhanh: engine game 2, UI game 2, module game 3, tài liệu | chạy theo yêu cầu |
| gen ảnh | cx/gpt-6-sol-image qua 9router | main (public/img) | manifest.json + manifest.d/*.json | đang gen |

Luật: không hỏi chờ người cho việc hoàn tác được; cấm rm -rf worktree; mỗi commit nêu lệnh kiểm đã chạy; không ghi khoá API vào tệp; tối đa 2 làn Astra cùng lúc; Sonnet viết nhanh thì phải qua gate (node scripts/gate.mjs) và xem bằng trình duyệt trước khi tin.
Bài học (luật 8): Sonnet bọc ``` quanh tệp và bị cắt khi hết max_tokens -> scripts/llm-files.mjs đã tự bóc ```, ghi cảnh báo 'finish length'; mọi tệp sinh ra phải qua `node --check` hoặc build.
