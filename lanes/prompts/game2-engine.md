Viết LÕI LOGIC thuần (không DOM) cho engine thoát phòng point-and-click của Game 2 "Phòng Đèn". Viết 3 tệp:

1) src/game2/engine.js - export class Game2Engine { constructor(data, {storage}={}); get state(); dispatch(event); canUse(itemId, hotspotId); progress(); reset(); } và export const STATE_VERSION = 1. Import { load, save } từ '../shared/storage.js' (có sẵn: load(key,fallback), save(key,value)).
Dữ liệu data = { start, scenes:{id:{name,image,hotspots:[id]}}, hotspots:{id:{scene, rect:{x,y,w,h theo %}, label, requires:[cond], actions:[act], useWith:{itemId:[act]}}}, items:{id:{name,desc}}, combine:[{a,b,result,consume}], locks:{id:{kind,answer,onOpen:[act]}}, goals:[{id,text,done:cond,hints:[3 chuỗi]}], win:cond }.
cond: {flag}|{notFlag}|{item}|{notItem}|{counter,gte}|{all:[]}|{any:[]}|{scene}.
act: {giveItem}|{takeItem}|{setFlag}|{clearFlag}|{inc,by}|{goto}|{say}|{openLock}|{zoom}|{sound}|{when,then,else}.
dispatch event: tap, use, combine, submitLock, hint, goto. Trả về mảng hiệu ứng {kind:'say'|'gotoScene'|'giveItem'|'takeItem'|'openLock'|'zoom'|'sound'|'lockResult'|'hint'|'win'|'locked'}. Tap vào hotspot không thoả requires trả [{kind:'locked'}]. submitLock đúng thì chạy onOpen và setFlag 'lock:<id>'; sai tăng counter 'wrong:<id>'. hint trả bậc kế tiếp (0..2) và lưu state.hints. state = {v, scene, inventory, flags, counters, hints, seen}. Lưu 'game2:state' sau mỗi dispatch, khôi phục nếu v khớp; cũng save('game2:progress',{done,total}). Hiệu ứng win đúng một lần (cờ 'won'). Cho truyền storage giả để test.

2) src/game2/data/demo.js - dữ liệu mẫu: cảnh 'ham-may' và 'thang' (ảnh /img/g2-ham-may.jpg, /img/g2-thang-xoan.jpg), 4 hotspot, vật wrench và valve, ổ số '427' mở tủ, dùng valve lên ống để setFlag 'water-off', goals và win (flag water-off và scene thang).

3) src/game2/engine.test.mjs - node:test, storage giả; chứng minh demo giải được tới win, requires chặn đúng, combine, lưu/khôi phục, đáp án sai tăng counter, hint tiến 0..2.

ĐỊNH DẠNG: mỗi tệp `=== FILE: đường/dẫn ===` rồi nội dung đầy đủ, không bọc ```; kết bằng `=== END ===`.
