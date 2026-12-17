# Điều phối làn
| Làn | Mô hình | Worktree / nhánh | Sở hữu | Trạng thái |
|---|---|---|---|---|
| main (Claude) | claude | escape-room / main | engine, UI game 1, hạ tầng, tích hợp | đang chạy |
| astra-egg | gpt-6.3-astra ultra (egg_gw) | escape-room-astra / lane/astra-egg | docs/astra/, bible, game 2, game 3 (thiết kế, data/game3) | brief 1 chạy từ 16:10 |
| astra-egg-2 | gpt-6.3-astra ultra (egg_gw) | escape-room-astra2 / lane/astra-egg-2 | docs/astra2/, game 1 (nội dung, data/game1), bối cảnh Việt | brief 1 chạy từ 16:17 |
| hội đồng (Workflow) | subagent Claude | main (chỉ docs/council/) | nghiên cứu 6 mảng, kế hoạch tổng, phản biện | chạy nền |

Luật: không hỏi chờ người cho việc hoàn tác được; cấm rm -rf worktree; mỗi commit nêu lệnh kiểm đã chạy và kết quả; không ghi khoá API vào tệp; tối đa 2 làn Astra cùng lúc.
Kiểm làn: `git -C <worktree> log --oneline` và `git status`, không tin báo cáo suông.
