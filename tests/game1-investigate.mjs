import assert from 'node:assert/strict';
import sharp from 'sharp';

const minutes = time => Number(time.slice(0,2))*60 + Number(time.slice(-2));
const clock = value => new Date(value*60000).toISOString().slice(11,16);
const stamp = line => line.match(/\d\d:\d\d/)?.[0];

function relationship(first, second, offset) {
  if (/nửa đêm/.test(second) && /đưa tận tay|NHẬN/.test(first)) return 'trái nhau';
  if (/mất điện/.test(second) && /đọc được|nét liền/.test(first)) return 'trái nhau';
  if (/kênh chính im/i.test(first) && /màn sắt/i.test(second) && minutes(stamp(first)) + offset() < minutes(stamp(second))) return 'dòng đầu xảy ra trước';
  return 'giống nhau';
}

export async function investigate(page, touch, trace, goal) {
  page.setDefaultTimeout(4500);
  const signed = [], journal = new Map();
  const button = name => page.getByRole('button', { name, exact:typeof name === 'string' });
  const tile = label => page.getByRole('option', { name:new RegExp(`^${label}:`) });
  const field = name => page.getByRole('combobox', { name, exact:true }).or(page.getByRole('textbox', { name, exact:true }));
  const sheet = page.getByRole('article');
  const dialog = page.getByRole('dialog');
  const note = label => {
    if (process.env.TRACE) console.log(page.viewportSize().width, label);
    trace.push(String(label));
    assert.ok(trace.length < 260, 'Lặp thao tác');
  };
  async function tap(target, label = target) {
    note(label);
    const node = typeof target === 'string' || target instanceof RegExp ? button(target) : target;
    await node[touch ? 'tap' : 'click']();
  }
  async function choose(label, value) {
    note(`${label}: ${value}`);
    const menu = field(label);
    await menu.click();
    await page.keyboard.press('Escape');
    await menu.selectOption({ label:String(value) });
  }
  async function write(label, value) {
    note(`${label}: ${value}`);
    const box = field(label);
    await box.fill(value);
    assert.equal(await box.inputValue(),value);
    await box.press('Tab');
  }
  async function photo(name) {
    if (!touch || !process.env.R16) return;
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].filter(image => image.offsetWidth && image.getBoundingClientRect().top < innerHeight).map(image => image.decode()));
    });
    await sharp(await page.screenshot()).png({ palette:true, colours:240 }).toFile(`docs/astra/r16-${name}.png`);
  }
  async function drag(first, second, capture) {
    note(`Kéo ${first} lên ${second}`);
    const center = async label => {
      const box = await tile(label).boundingBox();
      return [box.x + box.width/2, box.y + box.height/2];
    };
    const start = await center(first), end = await center(second);
    const session = touch && await page.context().newCDPSession(page);
    const move = (type, [x,y]) => session.send('Input.dispatchTouchEvent', { type, touchPoints:type === 'touchEnd' ? [] : [{ x,y }] });
    if (touch) await move('touchStart', start);
    else { await page.mouse.move(...start); await page.mouse.down(); }
    for (let index = 1; index <= 10; index++) {
      const position = start.map((value, axis) => value + (end[axis]-value)*index/10);
      if (touch) await move('touchMove', position);
      else await page.mouse.move(...position);
      if (capture && index === 8) await photo('04-keo');
    }
    if (touch) { await move('touchEnd',end); await session.detach(); }
    else await page.mouse.up();
  }
  async function ask() {
    await tap('Làm gì tiếp?');
    for (const level of [2,3]) await tap(`Gợi ý ${level}`);
    const clue = await dialog.innerText();
    assert.doesNotMatch(clue,/Xem mẫu|Xem cách nối/);
    const lines = [...clue.matchAll(/(D\d+\.\w): ([^\n]+)/g)].map(([,id,label]) => ({ id,label:label.trim() }));
    await tap('Để sau');
    return { lines, clue };
  }
  async function read({ id, label }, clue, first, checkBack = false) {
    await tap(tile(label), label);
    if (checkBack) {
      await tap('Trở lại');
      assert.ok(await sheet.getByRole('button', { name:/^Bỏ ghim dòng/ }).isVisible());
      await tap('Đóng bảng');
      await tap(tile(label), label);
    }
    if (await dialog.isVisible()) await tap('Tiếp tục');
    await sheet.waitFor();
    if (first) {
      await photo('02-moc');
      await tap('Phóng to');
      await tap('Đóng bảng');
      await tap(/^Tờ trước:/);
      assert.ok(await button('Thu nhỏ').isVisible(), 'Mất phóng to khi quay lại');
      await tap('Thu nhỏ');
    }
    const magnify = /Phóng to ở/.test(clue) && (await sheet.innerText()).includes('vết lõm');
    if (magnify) await tap('Phóng to');
    const title = sheet.getByRole('heading', { name:new RegExp(`^${id}`) });
    await title.scrollIntoViewIfNeeded();
    const lines = sheet.getByRole('button', { name:/^(Ghim|Nối với|Bỏ ghim) .*D\d+\./ });
    const steps = sheet.getByRole('button', { name:/, bước \d+$/ });
    for (let tries = 0; tries < 8 && await steps.count(); tries++) {
      await tap(steps.first(), await steps.first().innerText());
    }
    for (const line of await lines.all()) {
      await line.scrollIntoViewIfNeeded();
      const copy = (await line.innerText()).trim();
      journal.set(copy, label);
    }
    const target = sheet.getByRole('button', { name:new RegExp(` dòng ${id}\\.`) });
    const copy = await target.innerText();
    if (magnify) {
      await target.evaluate(line => line.scrollIntoView({ block:'center' }));
      await photo('06-kinh');
    }
    await tap(target, id);
    return copy;
  }
  const find = pattern => {
    const result = [...journal.keys()].find(line => pattern.test(line));
    assert.ok(result, `Không thấy ${pattern} trên giấy`);
    return result;
  };
  const offset = () => minutes(stamp(find(/Chuông thử đồng bộ/))) - minutes(stamp(find(/Thử đồng bộ/)));
  async function compare(clue) {
    const carbon = /giấy than/i.test(clue), photoPair = /phim và trống/i.test(clue);
    const left = find(carbon ? /Mặt than/ : photoPair ? /Cờ chuông/ : /Thử đồng bộ/);
    const right = find(carbon ? /Lưới tám cột/ : /Chuông thử đồng bộ/);
    await drag(journal.get(left),journal.get(right),carbon);
    if (carbon) {
      const holes = left.match(/lỗ cột (\d+) và (\d+)/).slice(1).map(Number);
      if (/sứt phía trái/.test(left) && /sứt sát mép phải/.test(right)) {
        const axis = Number(left.match(/bằng (\d+) trừ/)[1]);
        await choose('Cách đặt','Lật ngang');
        holes.reverse().forEach((value,index) => { holes[index] = axis - value; });
      }
      await choose('Lỗ bên trái',holes[0]);
      await choose('Lỗ bên phải',holes[1]);
      await photo('05-giay-than');
    } else if (photoPair) {
      await write('Giờ tháp của ảnh sau',clock(minutes(stamp(find(/song cửa kho/))) + offset()));
    } else {
      await tap('Chuông');
      await tap(/^Chuông \d/);
      const shift = offset();
      for (let minute = 0; minute < Math.abs(shift); minute++) await tap(shift < 0 ? 'Lùi một phút' : 'Tiến một phút');
      await photo('07-hai-dai');
    }
    await tap('Kiểm hai tờ');
    if (await button('Kiểm hai tờ').isVisible()) throw Error(await page.locator('body').innerText());
  }
  async function conclude() {
    await tap(page.getByText('Trả lời', { exact:true }).filter({ visible:true }).last(), 'Trả lời');
    if (await field('Người nhận').isVisible()) {
      const [,time,recipient] = find(/NHẬN/).match(/NHẬN .*?(\d\d:\d\d)\. ([^.]+)/);
      const order = find(/Than ngược/).match(/… ([^….]+)\./)[1];
      assert.ok(find(/NHẬN/).includes(order));
      await choose('Người nhận', recipient);
      await write('Giờ nhận', time);
      await choose('Lệnh', order);
    } else if (await field('Giờ im trên kênh chính').isVisible()) {
      const lost = minutes(stamp(find(/Kênh chính im/))) + offset();
      const shutter = minutes(stamp(find(/Màn sắt chắn/)));
      await choose('Số phút cộng vào giờ đỏ',offset());
      await write('Giờ im trên kênh chính',clock(lost));
      await choose('So với màn khép', lost < shutter ? 'Trước' : lost === shutter ? 'Cùng lúc' : 'Sau');
    } else {
      const reading = find(/Kim nhánh bóng cao/);
      const current = Number(reading.match(/giữ (\d+)/)[1]);
      await choose('Mất điện cả đảo', current > 0 && /nét liền/.test(reading) ? 'Không' : 'Có');
      await choose('Số chỉ nhánh bóng cao',current);
      await choose('Vật chắn',find(/chắn riêng/).match(/(\p{Lu}\p{Ll}+ \p{Ll}+) chắn riêng/u)[1]);
    }
    await tap('Kiểm tra');
    const signature = await dialog.getByRole('heading', { name:/Đã ký/ }).innerText();
    signed.push(signature.split(' /')[0]);
  }
  await photo('01-ban');
  while (signed.length < goal) {
    for (let wire = 0; wire < 4; wire++) {
      const { lines, clue } = await ask();
      assert.equal(lines.length, 2, clue);
      if (wire) await tap('Đóng bảng');
      const first = await read(lines[0],clue,!wire && !signed.length);
      await tap('Đóng bảng');
      const second = await read(lines[1],clue,false,!wire && !signed.length);
      await choose('Hai dòng này',relationship(first,second,offset));
      if (!wire && !signed.length) await photo('03-noi');
      await tap('Nối hai dòng');
    }
    const { clue } = await ask();
    assert.match(clue, /So hai tờ:/);
    await tap('Đóng bảng');
    await compare(clue);
    await conclude();
    if (signed.length < goal) await tap('Câu tiếp theo');
  }
  assert.equal(new Set(signed).size, goal);
  await photo('08-da-ky');
  return signed;
}
