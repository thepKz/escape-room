Viết main.js và trang cho Game 2 "Phòng Đèn". Đã có: src/game2/engine.js (class Game2Engine(data,{storage}) với dispatch, reset, state, progress), src/game2/ui.js (export class GameUI(engine,data,root) có start()), src/game2/data/demo.js (export default data mẫu), src/shared/audio.js (audio.ambience(name), audio.setOn). KHÔNG emoji.
Tệp:
1) src/game2/main.js: import Game2Engine, GameUI, data (thử import động '../../data/game2/game2.js' nếu tồn tại bằng import.meta.glob('../../data/game2/game2.js') ; không có thì dùng demo), khởi tạo vào #app, import '/src/game2/game2.css' và '../shared/theme.css'; sau lần chạm đầu tiên của người chơi gọi audio.ambience('tower') (chỉ khi audio.on).
2) game2.html: bản đầy đủ (lang vi, viewport-fit=cover, theme-color #050d1c, tiêu đề 'Phòng Đèn · Mật Thất Lam', div#app, script module /src/game2/main.js).
ĐỊNH DẠNG: mỗi tệp `=== FILE: đường/dẫn ===` rồi nội dung, kết bằng `=== END ===`.
